const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");
const { validationResult } = require("express-validator");
const Admin = require("../models/Admin.model");
const { signToken } = require("../utils/jwt");

// POST /api/v1/auth/register
const register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }

  const { name, email, password, role } = req.body;

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "Email already registered", "EMAIL_EXISTS");
  }

  const admin = await Admin.create({
    name,
    email,
    password,
    role: role === "superadmin" ? "superadmin" : "admin",
  });

  const token = signToken({ id: admin._id, role: admin.role });

  res.cookie("jh_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  new ApiResponse(201, "Admin registered successfully", {
    admin,
    token, // keep for backward compatibility during transition if needed
  }).send(res);
});

// POST /api/v1/auth/login
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }

  const { email, password } = req.body;

  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin) {
    throw new ApiError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const token = signToken({ id: admin._id, role: admin.role });

  res.cookie("jh_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  new ApiResponse(200, "Login successful", { admin, token }).send(res);
});

// GET /api/v1/auth/me
const me = asyncHandler(async (req, res) => {
  new ApiResponse(200, "Admin profile", { admin: req.admin }).send(res);
});

// POST /api/v1/auth/logout
const logout = asyncHandler(async (req, res) => {
  res.clearCookie("jh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  new ApiResponse(200, "Logged out successfully").send(res);
});

module.exports = { register, login, me, logout };
