import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required.");

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log("[Database] MongoDB connected.");
    return conn;
  } catch (error) {
    console.error("[Database] MongoDB connection unavailable.");
    return null;
  }
};

export const getDbStatus = () => mongoose.connection.readyState === 1;

