const mongoose = require("mongoose");

async function connectDB() {
  mongoose.set("strictQuery", true);

  const connection = await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000
  });

  console.log(`MongoDB connected: ${connection.connection.host}`);
  console.log(`Database: ${connection.connection.name}`);
}

module.exports = connectDB;
