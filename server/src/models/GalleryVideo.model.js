const mongoose = require("mongoose");

const galleryVideoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    videoLink: { type: String, default: "" },
    videoFile: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryVideoSchema.index({ status: 1 });

module.exports = mongoose.model("GalleryVideo", galleryVideoSchema);
