const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");
const { validationResult } = require("express-validator");
const GalleryImage = require("../models/GalleryImage.model");
const GalleryVideo = require("../models/GalleryVideo.model");
const paginate = require("../utils/paginate");
const { deleteFile } = require("../middlewares/upload.middleware");

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

// POST /api/v1/media/images  (name, image file)
const uploadImage = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }
  if (!req.file) {
    throw new ApiError(400, "Image file is required", "IMAGE_REQUIRED");
  }

  const image = await GalleryImage.create({
    name: req.body.name,
    image: req.file.path,
    status: req.body.status === undefined ? true : req.body.status === "true" || req.body.status === true,
  });

  new ApiResponse(201, "Image uploaded successfully", { image }).send(res);
});

// GET /api/v1/media/images?page=&limit=
const listImages = asyncHandler(async (req, res) => {
  const { data, pagination } = await paginate(GalleryImage, {
    page: req.query.page || 1,
    limit: req.query.limit || 4,
    sort: { createdAt: -1 },
  });
  new ApiResponse(200, "Images fetched successfully", data, pagination).send(res);
});

// PUT /api/v1/media/images/:id  (replace file/name)
const replaceImage = asyncHandler(async (req, res) => {
  const image = await GalleryImage.findById(req.params.id);
  if (!image) throw new ApiError(404, "Image not found", "IMAGE_NOT_FOUND");

  if (req.body.name !== undefined) image.name = req.body.name;
  if (req.file) {
    await deleteFile(image.image);
    image.image = req.file.path;
  }
  await image.save();

  new ApiResponse(200, "Image replaced successfully", { image }).send(res);
});

// DELETE /api/v1/media/images/:id
const deleteImage = asyncHandler(async (req, res) => {
  const image = await GalleryImage.findById(req.params.id);
  if (!image) throw new ApiError(404, "Image not found", "IMAGE_NOT_FOUND");

  await deleteFile(image.image);
  await image.deleteOne();

  new ApiResponse(200, "Image deleted successfully").send(res);
});

// DELETE /api/v1/media/images  (body: { ids: [] })
const bulkDeleteImages = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, "ids must be a non-empty array", "INVALID_IDS");
  }

  const result = await GalleryImage.find({ _id: { $in: ids } });
  await Promise.all(result.map((i) => deleteFile(i.image)));
  const del = await GalleryImage.deleteMany({ _id: { $in: ids } });

  new ApiResponse(200, "Images deleted successfully", { deletedCount: del.deletedCount }).send(res);
});

// ---------------------------------------------------------------------------
// Videos
// ---------------------------------------------------------------------------

// POST /api/v1/media/videos  (name + videoLink OR videoFile)
const addVideo = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }

  const hasLink = !!req.body.videoLink;
  const hasFile = !!req.file;

  if (!hasLink && !hasFile) {
    throw new ApiError(400, "Provide either a videoLink or upload a videoFile", "VIDEO_SOURCE_REQUIRED");
  }

  const video = await GalleryVideo.create({
    name: req.body.name,
    videoLink: hasLink ? req.body.videoLink : "",
    videoFile: hasFile ? req.file.path : "",
    thumbnail: req.body.thumbnail || "",
    status: req.body.status === undefined ? true : req.body.status === "true" || req.body.status === true,
  });

  new ApiResponse(201, "Video added successfully", { video }).send(res);
});

// GET /api/v1/media/videos?page=&limit=
const listVideos = asyncHandler(async (req, res) => {
  const { data, pagination } = await paginate(GalleryVideo, {
    page: req.query.page || 1,
    limit: req.query.limit || 4,
    sort: { createdAt: -1 },
  });
  new ApiResponse(200, "Videos fetched successfully", data, pagination).send(res);
});

// PUT /api/v1/media/videos/:id  (replace)
const replaceVideo = asyncHandler(async (req, res) => {
  const video = await GalleryVideo.findById(req.params.id);
  if (!video) throw new ApiError(404, "Video not found", "VIDEO_NOT_FOUND");

  if (req.body.name !== undefined) video.name = req.body.name;
  if (req.body.videoLink !== undefined) video.videoLink = req.body.videoLink;
  if (req.body.thumbnail !== undefined) video.thumbnail = req.body.thumbnail;

  if (req.file) {
    // Replacing an uploaded file: remove the old one.
    if (video.videoFile) await deleteFile(video.videoFile);
    video.videoFile = req.file.path;
    // If a file is uploaded, it supersedes any prior link.
    video.videoLink = "";
  }

  await video.save();
  new ApiResponse(200, "Video replaced successfully", { video }).send(res);
});

// DELETE /api/v1/media/videos/:id
const deleteVideo = asyncHandler(async (req, res) => {
  const video = await GalleryVideo.findById(req.params.id);
  if (!video) throw new ApiError(404, "Video not found", "VIDEO_NOT_FOUND");

  if (video.videoFile) await deleteFile(video.videoFile);
  await video.deleteOne();

  new ApiResponse(200, "Video deleted successfully").send(res);
});

// DELETE /api/v1/media/videos  (body: { ids: [] })
const bulkDeleteVideos = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, "ids must be a non-empty array", "INVALID_IDS");
  }

  const result = await GalleryVideo.find({ _id: { $in: ids } });
  await Promise.all(result.map((v) => deleteFile(v.videoFile)));
  const del = await GalleryVideo.deleteMany({ _id: { $in: ids } });

  new ApiResponse(200, "Videos deleted successfully", { deletedCount: del.deletedCount }).send(res);
});

module.exports = {
  uploadImage,
  listImages,
  replaceImage,
  deleteImage,
  bulkDeleteImages,
  addVideo,
  listVideos,
  replaceVideo,
  deleteVideo,
  bulkDeleteVideos,
};
