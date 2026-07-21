const cloudinary = require("cloudinary").v2;

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
} else {
  console.warn(
    "[cloudinary] Missing CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET — file uploads will fail until set in .env"
  );
}

// Extract the Cloudinary public_id from a stored secure URL.
// e.g. https://res.cloudinary.com/<cloud>/image/upload/v123/folder/name.jpg -> "folder/name"
function publicIdFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const u = new URL(url);
    // path looks like /<cloud>/image|video/upload/.../public_id.ext
    const parts = u.pathname.split("/");
    const uploadIdx = parts.indexOf("upload");
    if (uploadIdx === -1) return null;
    // drop any version segment (v123...) and rejoin the rest
    const idParts = parts.slice(uploadIdx + 1).filter((p) => !/^v\d+$/.test(p));
    const joined = idParts.join("/");
    // strip extension
    return joined.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

module.exports = { cloudinary, publicIdFromUrl };
