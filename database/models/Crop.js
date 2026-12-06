const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  shortName: { type: String, default: "" },
  aliases: { type: [String], default: [] },
  facts: { type: [[String]], default: [] },
  stages: { type: [String], default: [] },
  diseases: { type: [[String]], default: [] },
  pests: { type: [[String]], default: [] },
  management: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model("Crop", cropSchema);
