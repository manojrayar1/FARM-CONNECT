// MongoDB Atlas connection for FarmConnect
const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add your MongoDB Atlas URI to the .env file.");
  }

  await mongoose.connect(uri);
  console.log("FarmConnect MongoDB database connected.");
}

module.exports = connectDatabase;
