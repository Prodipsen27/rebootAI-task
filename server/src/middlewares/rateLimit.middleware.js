const rateLimit = require("express-rate-limit");

// Brute-force protection on admin login.
// Keyed by IP. Tune window/limit via env if needed.
const loginRateLimiter = rateLimit({
  windowMs: parseInt(process.env.LOGIN_RATE_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 min
  max: parseInt(process.env.LOGIN_RATE_MAX, 10) || 10, // 10 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts, please try again later",
    error: "RATE_LIMITED",
  },
});

module.exports = { loginRateLimiter };
