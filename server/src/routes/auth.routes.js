const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { loginRateLimiter } = require("../middlewares/rateLimit.middleware");
const { registerValidator, loginValidator } = require("../validators/auth.validator");

router.post("/register", registerValidator, authController.register);
router.post("/login", loginRateLimiter, loginValidator, authController.login);
router.get("/me", authMiddleware, authController.me);
router.post("/logout", authMiddleware, authController.logout);

module.exports = router;
