const express = require("express");
const router = express.Router();
const mediaController = require("../controllers/media.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const {
  uploadGalleryImage,
  uploadGalleryVideo,
} = require("../middlewares/upload.middleware");
const {
  imageNameValidator,
  imageReplaceValidator,
  videoNameValidator,
  videoReplaceValidator,
  idParamValidator,
  bulkDeleteValidator,
} = require("../validators/media.validator");

// All media routes require auth.
router.use(authMiddleware);

// --- Images ---
router.post("/images", uploadGalleryImage, imageNameValidator, mediaController.uploadImage);
router.get("/images", mediaController.listImages);
router.put("/images/:id", uploadGalleryImage, imageReplaceValidator, mediaController.replaceImage);
router.delete("/images/:id", idParamValidator, mediaController.deleteImage);
router.delete("/images", bulkDeleteValidator, mediaController.bulkDeleteImages);

// --- Videos ---
router.post("/videos", uploadGalleryVideo, videoNameValidator, mediaController.addVideo);
router.get("/videos", mediaController.listVideos);
router.put("/videos/:id", uploadGalleryVideo, videoReplaceValidator, mediaController.replaceVideo);
router.delete("/videos/:id", idParamValidator, mediaController.deleteVideo);
router.delete("/videos", bulkDeleteValidator, mediaController.bulkDeleteVideos);

module.exports = router;
