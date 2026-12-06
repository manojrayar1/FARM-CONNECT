const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../.env")
});

const mongoose = require("mongoose");
const Crop = require("./models/Crop");
const cropData = require("./data/crops");

async function seedCrops() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected.");

    for (const crop of cropData) {
      const shortName =
        crop.shortName || crop.name.replace(/\s*\(.*\)/, "");

      await Crop.updateOne(
        { name: crop.name },
        {
          $set: {
            ...crop,
            shortName
          }
        },
        { upsert: true }
      );
    }

    console.log(`${cropData.length} crop guides inserted or updated.`);
  } catch (error) {
    console.error("Crop insertion failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedCrops();
