const Busboy = require("busboy");
const { cloudinary, publicIdFromUrl } = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");

const MAX_IMAGE = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO = 50 * 1024 * 1024; // 50 MB

// Stream a single file directly to Cloudinary (no local disk).
// resourceType "auto" lets Cloudinary pick image/video/raw.
function streamToCloudinary(buffer, { folder, resourceType }) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error);
        resolve(result); // { secure_url, public_id, ... }
      }
    );
    uploadStream.end(buffer);
  });
}

// Generic body parser: text fields + one file field streamed to Cloudinary.
// `fileField` is the multipart field name carrying the file.
// `resourceType` "image" | "video" | "auto". `folder` names the Cloudinary folder.
function makeUploader({ fileField, folder, resourceType, maxSize, allowedPrefix }) {
  return (req, res, next) => {
    const ct = req.headers["content-type"] || "";
    if (!ct.includes("multipart/form-data")) {
      // No file upload on this request — just normalize an empty body and continue.
      req.body = req.body || {};
      req.file = null;
      return next();
    }

    const busboy = Busboy({ headers: req.headers, limits: { files: 1, fileSize: maxSize } });

    req.body = req.body || {};
    let fileHandled = false;
    let nextCalled = false;
    const safeNext = (err) => {
      if (nextCalled) return;
      nextCalled = true;
      next(err);
    };

    busboy.on("field", (name, value) => {
      req.body[name] = value;
    });

    busboy.on("file", (name, fileStream, info) => {
      if (name !== fileField) {
        fileStream.resume(); // discard unexpected fields
        return;
      }
      if (!cloudinary.config().cloud_name) {
        fileStream.resume();
        return safeNext(new ApiError(500, "Cloudinary is not configured", "CLOUDINARY_NOT_CONFIGURED"));
      }
      if (allowedPrefix && !info.mimeType.startsWith(allowedPrefix)) {
        fileStream.resume();
        return safeNext(new ApiError(400, `Invalid file type for ${fileField}`, "INVALID_FILE_TYPE"));
      }

      const chunks = [];
      let size = 0;
      fileStream.on("data", (c) => {
        size += c.length;
        if (size > maxSize) {
          fileStream.resume();
          return safeNext(new ApiError(400, "File too large", "FILE_TOO_LARGE"));
        }
        chunks.push(c);
      });
      fileStream.on("end", async () => {
        if (fileHandled) return;
        fileHandled = true;
        try {
          const buffer = Buffer.concat(chunks);
          const result = await streamToCloudinary(buffer, { folder, resourceType });
          req.file = { path: result.secure_url, publicId: result.public_id, url: result.secure_url };
          safeNext();
        } catch (err) {
          safeNext(new ApiError(500, err.message || "Cloudinary upload failed", "UPLOAD_FAILED"));
        }
      });
      fileStream.on("error", () => safeNext(new ApiError(400, "File stream error", "FILE_STREAM_ERROR")));
    });

    busboy.on("close", () => {
      // If no file field arrived (e.g. optional upload on update), continue.
      if (!fileHandled) {
        req.file = null;
        safeNext();
      }
    });

    busboy.on("error", (err) => next(new ApiError(400, err.message || "Upload parse error", "UPLOAD_PARSE_ERROR")));

    req.pipe(busboy);
  };
}

// Named uploaders per module — reuse across routes.
const uploadSlider = makeUploader({
  fileField: "image",
  folder: "jobhunt/sliders",
  resourceType: "image",
  maxSize: MAX_IMAGE,
  allowedPrefix: "image/",
});

const uploadJob = makeUploader({
  fileField: "image",
  folder: "jobhunt/jobs",
  resourceType: "image",
  maxSize: MAX_IMAGE,
  allowedPrefix: "image/",
});

const uploadGalleryImage = makeUploader({
  fileField: "image",
  folder: "jobhunt/media",
  resourceType: "image",
  maxSize: MAX_IMAGE,
  allowedPrefix: "image/",
});

const uploadGalleryVideo = makeUploader({
  fileField: "videoFile",
  folder: "jobhunt/media",
  resourceType: "video",
  maxSize: MAX_VIDEO,
  allowedPrefix: "video/",
});

// Delete a previously stored Cloudinary asset (used on update/delete).
// `urlOrPath` is the stored secure_url; we parse its public_id.
async function deleteFile(urlOrPath) {
  if (!urlOrPath) return;
  const publicId = publicIdFromUrl(urlOrPath);
  if (!publicId) return;
  try {
    // Try image first
    const imgResult = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    // If Cloudinary says it wasn't found as an image, try video
    if (imgResult.result === 'not found') {
      await cloudinary.uploader.destroy(publicId, { resource_type: "video" });
    }
  } catch (err) {
    console.error("Cloudinary delete failed:", publicId, err.message);
  }
}

module.exports = {
  uploadSlider,
  uploadJob,
  uploadGalleryImage,
  uploadGalleryVideo,
  deleteFile,
};
