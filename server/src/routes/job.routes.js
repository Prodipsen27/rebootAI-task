const express = require("express");
const router = express.Router();
const jobController = require("../controllers/job.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { uploadJob } = require("../middlewares/upload.middleware");
const {
  createJobValidator,
  updateJobValidator,
  idParamValidator,
  bulkDeleteValidator,
  listQueryValidator,
} = require("../validators/job.validator");

// All job routes require auth.
router.use(authMiddleware);

router.post("/", uploadJob, createJobValidator, jobController.createJob);
router.get("/", listQueryValidator, jobController.listJobs);
router.get("/:id", idParamValidator, jobController.getJob);
router.put("/:id", uploadJob, updateJobValidator, jobController.updateJob);
router.patch("/:id/status", idParamValidator, jobController.toggleStatus);
router.delete("/:id", idParamValidator, jobController.deleteJob);
router.delete("/", bulkDeleteValidator, jobController.bulkDelete);

module.exports = router;
