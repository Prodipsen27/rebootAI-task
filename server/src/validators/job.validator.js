const { body, param, query } = require("express-validator");

const JOB_TYPES = ["Full-Time", "Part-Time", "Contract", "Internship", "Remote"];

const createJobValidator = [
  body("title").trim().notEmpty().withMessage("Job title is required"),
  body("designation").trim().notEmpty().withMessage("Designation is required"),
  body("salary").trim().notEmpty().withMessage("Salary is required"),
  body("jobType").isIn(JOB_TYPES).withMessage(`jobType must be one of: ${JOB_TYPES.join(", ")}`),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("location").trim().notEmpty().withMessage("Location is required"),
  body("deadline").isISO8601().withMessage("Valid deadline date is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
];

const updateJobValidator = [
  body("title").optional().trim().notEmpty().withMessage("Job title cannot be empty"),
  body("designation").optional().trim().notEmpty().withMessage("Designation cannot be empty"),
  body("salary").optional().trim().notEmpty().withMessage("Salary cannot be empty"),
  body("jobType").optional().isIn(JOB_TYPES).withMessage(`jobType must be one of: ${JOB_TYPES.join(", ")}`),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
  body("location").optional().trim().notEmpty().withMessage("Location cannot be empty"),
  body("deadline").optional().isISO8601().withMessage("Valid deadline date is required"),
  body("description").optional().trim().notEmpty().withMessage("Description cannot be empty"),
];

const idParamValidator = [
  param("id").isMongoId().withMessage("Valid job id is required"),
];

const bulkDeleteValidator = [
  body("ids").isArray({ min: 1 }).withMessage("ids must be a non-empty array"),
];

const listQueryValidator = [
  query("jobType").optional().isIn(JOB_TYPES).withMessage(`jobType must be one of: ${JOB_TYPES.join(", ")}`),
];

module.exports = {
  createJobValidator,
  updateJobValidator,
  idParamValidator,
  bulkDeleteValidator,
  listQueryValidator,
};
