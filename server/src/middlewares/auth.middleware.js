const ApiError = require("../utils/ApiError");
const verifyToken = require("../utils/jwt").verifyToken;
const Admin = require("../models/Admin.model");

// Verifies the Bearer token and attaches req.admin.
// Must be mounted before any protected route.
const authMiddleware = async (req, res, next) => {
  try {
    let token = req.cookies && req.cookies.jh_token;

    // Fallback to Authorization header if no cookie exists
    if (!token) {
      const header = req.headers.authorization || "";
      if (header.startsWith("Bearer ")) {
        token = header.split(" ")[1];
      }
    }

    if (!token) throw new ApiError(401, "Authentication required", "NO_TOKEN");

    const decoded = verifyToken(token);

    const admin = await Admin.findById(decoded.id || decoded.sub);
    if (!admin) throw new ApiError(401, "Admin no longer exists", "INVALID_TOKEN");

    req.admin = admin;
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    // jwt.verify throws JsonWebTokenError / TokenExpiredError — handled by errorHandler
    next(err);
  }
};

module.exports = authMiddleware;
