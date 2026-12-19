const mongoose = require("mongoose");

const ownerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  equipment: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  village: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true, match: /^[0-9]{10}$/, index: true },
  passwordHash: { type: String, default: null, select: false },
  passwordSetAt: { type: Date, default: null },
  resetCodeHash: { type: String, default: "", select: false },
  resetCodeExpiresAt: { type: Date, default: null, select: false },
  resetAttempts: { type: Number, default: 0, select: false },
  ratePerHour: { type: Number, required: true, min: 0 },
  availableFor: { type: [String], default: ["Rent"] },
  photoDataUrl: { type: String, default: "" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.Owner || mongoose.model("Owner", ownerSchema);
