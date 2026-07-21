const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const sliderRoutes = require("./slider.routes");
const jobRoutes = require("./job.routes");
const mediaRoutes = require("./media.routes");

router.use("/auth", authRoutes);
router.use("/sliders", sliderRoutes);
router.use("/jobs", jobRoutes);
router.use("/media", mediaRoutes);

module.exports = router;
