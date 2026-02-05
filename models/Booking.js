const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // NoSQL embedded history
    statusHistory: [
      {
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    travelDate: {
      type: Date,
      required: true,
    },

    peopleCount: {
      type: Number,
      default: 1,
      min: 1,
      max: 20,
    },
  },
  { timestamps: true }
);

// ✅ FIXED: NO next(), NO crash
bookingSchema.pre("save", function () {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: this.status });
  }
});

module.exports = mongoose.model("Booking", bookingSchema);
