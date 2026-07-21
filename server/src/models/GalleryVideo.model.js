const mongoose = require("mongoose");

const galleryVideoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    videoLink: { type: String, default: "" }, // external link
    videoFile: { type: String, default: "" }, // uploaded file path
    thumbnail: { type: String, default: "" }, // poster image
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryVideoSchema.index({ status: 1 });

module.exports = mongoose.model("GalleryVideo", galleryVideoSchema);
