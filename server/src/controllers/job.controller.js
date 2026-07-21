const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");
const { validationResult } = require("express-validator");
const Job = require("../models/Job.model");
const paginate = require("../utils/paginate");
const { deleteFile } = require("../middlewares/upload.middleware");

// Parse a comma/space-separated skills input into a clean array.
function parseSkills(input) {
  if (Array.isArray(input)) {
    return input.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

// POST /api/v1/jobs  (multipart: Add Job Details form)
const createJob = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }

  const {
    title,
    designation,
    salary,
    jobType,
    category,
    location,
    deadline,
    description,
  } = req.body;

  const job = await Job.create({
    title,
    designation,
    salary,
    jobType,
    category,
    location,
    deadline,
    description,
    skills: parseSkills(req.body.skills),
    image: req.file ? req.file.path : "",
    status: req.body.status === undefined ? true : req.body.status === "true" || req.body.status === true,
  });

  new ApiResponse(201, "Job created successfully", { job }).send(res);
});

// GET /api/v1/jobs?page=&limit=&category=&jobType=&status=
const listJobs = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR");
  }

  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.jobType) filter.jobType = req.query.jobType;
  if (req.query.status !== undefined) {
    filter.status = req.query.status === "true" || req.query.status === true;
  }

  const { data, pagination } = await paginate(Job, {
    page: req.query.page || 1,
    limit: req.query.limit || 8,
    filter,
    sort: { createdAt: -1 },
  });

  new ApiResponse(200, "Jobs fetched successfully", data, pagination).send(res);
});

// GET /api/v1/jobs/:id
const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found", "JOB_NOT_FOUND");
  new ApiResponse(200, "Job fetched successfully", { job }).send(res);
});

// PUT /api/v1/jobs/:id  (Edit, optional new image)
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found", "JOB_NOT_FOUND");

  const fields = [
    "title",
    "designation",
    "salary",
    "jobType",
    "category",
    "location",
    "deadline",
    "description",
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) job[f] = req.body[f];
  });

  if (req.body.skills !== undefined) job.skills = parseSkills(req.body.skills);

  if (req.file) {
    deleteFile(job.image);
    job.image = req.file.path;
  }

  await job.save();
  new ApiResponse(200, "Job updated successfully", { job }).send(res);
});

// PATCH /api/v1/jobs/:id/status
const toggleStatus = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found", "JOB_NOT_FOUND");

  if (req.body && req.body.status !== undefined) {
    job.status = req.body.status === true || req.body.status === "true";
  } else {
    job.status = !job.status;
  }
  await job.save();

  new ApiResponse(200, "Job status updated", { job }).send(res);
});

// DELETE /api/v1/jobs/:id
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found", "JOB_NOT_FOUND");

  deleteFile(job.image);
  await job.deleteOne();

  new ApiResponse(200, "Job deleted successfully").send(res);
});

// DELETE /api/v1/jobs  (body: { ids: [] })
const bulkDelete = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, "ids must be a non-empty array", "INVALID_IDS");
  }

  const result = await Job.find({ _id: { $in: ids } });
  result.forEach((j) => deleteFile(j.image));
  const del = await Job.deleteMany({ _id: { $in: ids } });

  new ApiResponse(200, "Jobs deleted successfully", {
    deletedCount: del.deletedCount,
  }).send(res);
});

module.exports = {
  createJob,
  listJobs,
  getJob,
  updateJob,
  toggleStatus,
  deleteJob,
  bulkDelete,
};
