const { body, param } = require("express-validator");

const createSliderValidator = [
  body("name").trim().notEmpty().withMessage("Slider name is required"),
];

const updateSliderValidator = [
  body("name").optional().trim().notEmpty().withMessage("Slider name cannot be empty"),
];

const idParamValidator = [
  param("id").isMongoId().withMessage("Valid slider id is required"),
];

const bulkDeleteValidator = [
  body("ids").isArray({ min: 1 }).withMessage("ids must be a non-empty array"),
];

module.exports = {
  createSliderValidator,
  updateSliderValidator,
  idParamValidator,
  bulkDeleteValidator,
};
