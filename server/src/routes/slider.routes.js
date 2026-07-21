const express = require("express");
const router = express.Router();
const sliderController = require("../controllers/slider.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { uploadSlider } = require("../middlewares/upload.middleware");
const {
  createSliderValidator,
  updateSliderValidator,
  idParamValidator,
  bulkDeleteValidator,
} = require("../validators/slider.validator");

// All slider routes require auth.
router.use(authMiddleware);

router.post("/", uploadSlider, createSliderValidator, sliderController.createSlider);
router.get("/", sliderController.listSliders);
router.get("/:id", idParamValidator, sliderController.getSlider);
router.patch("/:id/status", idParamValidator, sliderController.toggleStatus);
router.put("/:id", uploadSlider, updateSliderValidator, sliderController.updateSlider);
router.delete("/:id", idParamValidator, sliderController.deleteSlider);
router.delete("/", bulkDeleteValidator, sliderController.bulkDelete);

module.exports = router;
