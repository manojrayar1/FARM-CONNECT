const mongoose = require("mongoose");

const ownerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  equipment: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  village: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  ratePerHour: { type: Number, required: true, min: 0 },
  availableFor: { type: [String], default: ["Rent"] },

  // Compressed machinery photo stored in MongoDB
  photoDataUrl: { type: String, default: "" },

  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("Owner", ownerSchema);