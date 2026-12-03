const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    resumeId: {
      type: String,
      trim: true,
      default: "",
    },
    guestId: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ resumeId: 1, email: 1 }, { unique: true, partialFilterExpression: { resumeId: { $gt: "" } } });

module.exports = mongoose.model("Feedback", feedbackSchema);
