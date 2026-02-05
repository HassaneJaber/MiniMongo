const mongoose = require("mongoose");

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [80, "Title must be at most 80 characters"],
    },

    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
      minlength: [2, "Destination must be at least 2 characters"],
      maxlength: [60, "Destination must be at most 60 characters"],
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    days: {
      type: Number,
      required: [true, "Days is required"],
      min: [1, "Days must be at least 1"],
      max: [60, "Days is too large (max 60)"],
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Description must be at most 500 characters"],
    },

    // =========================
    // NoSQL FLEXIBLE FIELDS
    // =========================
    tags: {
      type: [String], // optional
      default: undefined,
    },

    extras: {
      type: Object, // completely flexible object
      default: undefined,
    },

    seasonalOffer: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Package", packageSchema);
