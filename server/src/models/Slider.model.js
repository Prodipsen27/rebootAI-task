const mongoose = require("mongoose");

const sliderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true }, // stored file path / URL
    status: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

sliderSchema.index({ status: 1 });

module.exports = mongoose.model("Slider", sliderSchema);
