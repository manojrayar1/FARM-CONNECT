const mongoose = require("mongoose");
const machineryRequestSchema = new mongoose.Schema({
  farmerName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, match: /^[0-9+\-\s]{7,15}$/ },
  equipment: { type: String, required: true, enum: ["Tractor", "Harvester", "Rotavator", "Seed Drill", "Sprayer", "Other"] },
  rentalType: { type: String, required: true, enum: ["Hourly Rental", "Daily Rental", "Lease"] },
  requestDate: { type: Date, required: true },
  location: { type: String, required: true, trim: true, maxlength: 150 },
  details: { type: String, trim: true, maxlength: 2000, default: "" },
  assignedOwner: { type: mongoose.Schema.Types.ObjectId, ref: "Owner", default: null, index: true },
  assignedAt: { type: Date, default: null },
  dispatchStatus: { type: String, enum: ["unassigned", "assigned"], default: "unassigned" },
  ownerDecision: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending", index: true },
  ownerDecisionAt: { type: Date, default: null },
  status: { type: String, enum: ["pending", "assigned", "pending_owner_approval", "owner_approved", "rejected", "contacted", "fulfilled", "cancelled"], default: "pending", index: true }
}, { timestamps: true });
module.exports = mongoose.models.MachineryRequest || mongoose.model("MachineryRequest", machineryRequestSchema);
