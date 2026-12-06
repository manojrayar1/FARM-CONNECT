const mongoose = require("mongoose");

const machineryRequestSchema = new mongoose.Schema({
  farmerName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, match: /^[0-9+\-\s]{7,15}$/ },
  equipment: {
    type: String,
    required: true,
    enum: ["Tractor", "Harvester", "Rotavator", "Seed Drill", "Sprayer", "Other"]
  },
  rentalType: {
    type: String,
    required: true,
    enum: ["Hourly Rental", "Daily Rental", "Lease"]
  },
  requestDate: { type: Date, required: true },
  location: { type: String, required: true, trim: true, maxlength: 150 },
  details: { type: String, trim: true, maxlength: 2000, default: "" },

  // The owner selected by the backend. Existing requests remain valid because this is optional.
  assignedOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Owner",
    default: null
  },
  assignedAt: { type: Date, default: null },
  dispatchStatus: {
    type: String,
    enum: ["unassigned", "assigned"],
    default: "unassigned"
  },
  status: {
    type: String,
    enum: ["pending", "assigned", "contacted", "fulfilled", "cancelled"],
    default: "pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("MachineryRequest", machineryRequestSchema);
