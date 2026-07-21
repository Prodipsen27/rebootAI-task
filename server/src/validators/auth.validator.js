const { body } = require("express-validator");

const registerValidator = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .optional()
    .isIn(["superadmin", "admin"])
    .withMessage("Role must be superadmin or admin"),
];

const loginValidator = [
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

module.exports = { registerValidator, loginValidator };
