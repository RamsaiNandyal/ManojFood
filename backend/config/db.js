const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI environment variable is missing");
    }
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.warn(`\n⚠️  MongoDB Atlas connection failed: ${err.message}`);
    console.warn(`🔄 Falling back to In-Memory MongoDB Server...\n`);
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`✅ MongoDB connected (In-Memory Instance): ${mongoUri}`);
    } catch (fallbackErr) {
      console.error("🚨 In-Memory MongoDB fallback failed:", fallbackErr.message);
      process.exit(1);
    }
  }

  // Auto seed default data if database is empty
  try {
    const seed = require("../scripts/seed");
    if (typeof seed === "function") {
      await seed();
    }
  } catch (seedErr) {
    console.error("Auto-seeding error:", seedErr.message);
  }
};

module.exports = connectDB;
