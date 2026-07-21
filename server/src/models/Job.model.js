const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    salary: { type: String, required: true },
    jobType: {
      type: String,
      enum: ["Full-Time", "Part-Time", "Contract", "Internship", "Remote"],
      required: true,
    },
    category: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    deadline: { type: Date, required: true },
    image: { type: String, default: "" },
    skills: [{ type: String }],
    description: { type: String, required: true },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ deadline: 1 });

module.exports = mongoose.model("Job", jobSchema);
