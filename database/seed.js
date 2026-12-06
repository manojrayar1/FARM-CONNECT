// Run with: node database/seed.js
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const Crop = require("./models/Crop");
const Owner = require("./models/Owner");
const cropData = require("./data/crops");
const ownerData = require("./data/owners");

async function seedDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in your .env file.");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  // Refresh the initial crop and demo-owner collections.
  await Crop.deleteMany({});
  await Owner.deleteMany({});

  await Crop.insertMany(
    cropData.map(crop => ({
      ...crop,
      shortName: crop.shortName || crop.name.replace(/\s*\(.*\)/, "")
    }))
  );

  await Owner.insertMany(ownerData);

  console.log(`Inserted ${cropData.length} crop guides.`);
  console.log(`Inserted ${ownerData.length} sample machinery owners.`);
  console.log("Database seeding completed.");

  await mongoose.disconnect();
}

seedDatabase().catch(async error => {
  console.error("Database seeding failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
