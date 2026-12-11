const mongoose = require("mongoose");

const lostFoundSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  type: { type: String, enum: ["lost", "found"], required: true },
  location: { type: String, required: true, trim: true },
  eventDate: { type: Date },
  contactInfo: { type: String, required: true, trim: true },
  status: { type: String, enum: ["open", "resolved"], default: "open" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

module.exports = mongoose.model("LostFound", lostFoundSchema);
