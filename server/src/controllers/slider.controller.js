const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");
const { validationResult } = require("express-validator");
const Slider = require("../models/Slider.model");
const paginate = require("../utils/paginate");
const { deleteFile } = require("../middlewares/upload.middleware");

// POST /api/v1/sliders  (multipart: name, image)
const createSlider = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }

  if (!req.file) {
    throw new ApiError(400, "Image file is required", "IMAGE_REQUIRED");
  }

  const slider = await Slider.create({
    name: req.body.name,
    image: req.file.path,
    status: req.body.status === undefined ? true : req.body.status === "true" || req.body.status === true,
  });

  new ApiResponse(201, "Slider created successfully", { slider }).send(res);
});

// GET /api/v1/sliders?page=&limit=
const listSliders = asyncHandler(async (req, res) => {
  const { data, pagination } = await paginate(Slider, {
    page: req.query.page || 1,
    limit: req.query.limit || 8,
    sort: { order: 1, createdAt: -1 },
  });
  new ApiResponse(200, "Sliders fetched successfully", data, pagination).send(res);
});

// GET /api/v1/sliders/:id
const getSlider = asyncHandler(async (req, res) => {
  const slider = await Slider.findById(req.params.id);
  if (!slider) throw new ApiError(404, "Slider not found", "SLIDER_NOT_FOUND");
  new ApiResponse(200, "Slider fetched successfully", { slider }).send(res);
});

// PATCH /api/v1/sliders/:id/status
const toggleStatus = asyncHandler(async (req, res) => {
  const slider = await Slider.findById(req.params.id);
  if (!slider) throw new ApiError(404, "Slider not found", "SLIDER_NOT_FOUND");

  // Accept explicit value or flip current
  if (req.body && req.body.status !== undefined) {
    slider.status = req.body.status === true || req.body.status === "true";
  } else {
    slider.status = !slider.status;
  }
  await slider.save();

  new ApiResponse(200, "Slider status updated", { slider }).send(res);
});

// PUT /api/v1/sliders/:id  (optional new image)
const updateSlider = asyncHandler(async (req, res) => {
  const slider = await Slider.findById(req.params.id);
  if (!slider) throw new ApiError(404, "Slider not found", "SLIDER_NOT_FOUND");

  if (req.body.name !== undefined) slider.name = req.body.name;

  if (req.file) {
    await deleteFile(slider.image); // remove old file from disk
    slider.image = req.file.path;
  }

  await slider.save();
  new ApiResponse(200, "Slider updated successfully", { slider }).send(res);
});

// DELETE /api/v1/sliders/:id
const deleteSlider = asyncHandler(async (req, res) => {
  const slider = await Slider.findById(req.params.id);
  if (!slider) throw new ApiError(404, "Slider not found", "SLIDER_NOT_FOUND");

  await deleteFile(slider.image);
  await slider.deleteOne();

  new ApiResponse(200, "Slider deleted successfully").send(res);
});

// DELETE /api/v1/sliders  (body: { ids: [] })
const bulkDelete = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, "ids must be a non-empty array", "INVALID_IDS");
  }

  const result = await Slider.find({ _id: { $in: ids } });
  await Promise.all(result.map((s) => deleteFile(s.image)));
  const del = await Slider.deleteMany({ _id: { $in: ids } });

  new ApiResponse(200, "Sliders deleted successfully", {
    deletedCount: del.deletedCount,
  }).send(res);
});

module.exports = {
  createSlider,
  listSliders,
  getSlider,
  toggleStatus,
  updateSlider,
  deleteSlider,
  bulkDelete,
};
