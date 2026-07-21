const mongoose = require("mongoose");

const galleryImageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true }, // file path / URL
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryImageSchema.index({ status: 1 });

module.exports = mongoose.model("GalleryImage", galleryImageSchema);
