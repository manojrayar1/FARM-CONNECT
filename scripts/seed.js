require("dotenv").config();
const mongoose = require("mongoose");
const Crop = require("../models/Crop");
const Owner = require("../models/Owner");
const crops = require("../data/crops");
const owners = require("../data/owners");

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing in .env");
  await mongoose.connect(process.env.MONGODB_URI);
  await Crop.deleteMany({});
  await Owner.deleteMany({});
  await Crop.insertMany(crops.map(c => ({ ...c, shortName: c.shortName || c.name.replace(/\s*\(.*\)/, "") })));
  await Owner.insertMany(owners);
  console.log(`Seeded ${crops.length} crop guides and ${owners.length} demo machinery owners.`);
  console.log("Note: owner entries are demo data copied from the frontend; verify/replace before public launch.");
  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
