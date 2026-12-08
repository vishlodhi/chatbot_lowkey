import dotenv from "dotenv";

dotenv.config();

/**
 * Centralized environment configuration so no file reads process.env directly.
 */
export const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mern_chatbot",
  geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
};

const PRIVATE_ORIGIN_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1|100\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/;

/**
 * Allows configured client URL plus localhost, LAN, and Tailscale device origins.
 */
export function corsOriginHandler(origin, callback) {
  if (!origin || origin === env.clientUrl || PRIVATE_ORIGIN_PATTERN.test(origin)) {
    return callback(null, true);
  }
  return callback(new Error(`Origin not allowed by CORS: ${origin}`));
}
