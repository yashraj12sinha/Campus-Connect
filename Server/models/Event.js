
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    category: {
      type: String,
      trim: true,
      default: "General"
    },

    venue: {
      type: String,
      required: true,
      trim: true
    },

    startsAt: {
      type: Date,
      required: true
    },

    endsAt: {
      type: Date
    },

    capacity: {
      type: Number,
      min: 1,
      default: 100
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    registrations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    }
  },
  { timestamps: true }
);

eventSchema.index({ startsAt: 1 });
eventSchema.index({ status: 1 });

module.exports = mongoose.model("Event", eventSchema);
