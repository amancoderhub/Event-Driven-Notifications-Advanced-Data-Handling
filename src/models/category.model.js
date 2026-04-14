const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    createdBy: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true
  }
);

categorySchema.index({ name: 1, createdBy: 1 }, { unique: true });

module.exports = mongoose.model("Category", categorySchema);
