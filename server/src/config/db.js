import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connects to MongoDB using Mongoose and logs clear connection status.
 */
export async function connectDatabase() {
  try {
    await mongoose.connect(env.mongoUri);
    console.log(`[DB] Connected to MongoDB: ${env.mongoUri}`);
  } catch (error) {
    console.error("[DB] MongoDB connection failed:", error.message);
    console.error("[DB] Make sure MongoDB is running or update MONGO_URI in server/.env");
    throw error;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
