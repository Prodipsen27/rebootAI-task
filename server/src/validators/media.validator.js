const { body, param } = require("express-validator");

const imageNameValidator = [
  body("name").trim().notEmpty().withMessage("Image name is required"),
];

const imageReplaceValidator = [
  body("name").optional().trim().notEmpty().withMessage("Image name cannot be empty"),
];

const videoNameValidator = [
  body("name").trim().notEmpty().withMessage("Video name is required"),
  body("videoLink").optional().isURL().withMessage("videoLink must be a valid URL"),
];

const videoReplaceValidator = [
  body("name").optional().trim().notEmpty().withMessage("Video name cannot be empty"),
  body("videoLink").optional().isURL().withMessage("videoLink must be a valid URL"),
];

const idParamValidator = [
  param("id").isMongoId().withMessage("Valid id is required"),
];

const bulkDeleteValidator = [
  body("ids").isArray({ min: 1 }).withMessage("ids must be a non-empty array"),
];

module.exports = {
  imageNameValidator,
  imageReplaceValidator,
  videoNameValidator,
  videoReplaceValidator,
  idParamValidator,
  bulkDeleteValidator,
};
