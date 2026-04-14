const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    color: {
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

tagSchema.index({ name: 1, createdBy: 1 }, { unique: true });

module.exports = mongoose.model("Tag", tagSchema);
