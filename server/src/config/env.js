import dotenv from "dotenv";

dotenv.config();

function normalizeOrigin(url) {
  return (url || "").trim().replace(/\/+$/, "");
}

/**
 * Centralized environment configuration so no file reads process.env directly.
 */
export const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: normalizeOrigin(process.env.CLIENT_URL) || "http://localhost:5173",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mern_chatbot",
  geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
};

const PRIVATE_ORIGIN_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1|100\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/;

const CLOUD_HOST_PATTERN =
  /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(vercel\.app|onrender\.com)$/i;

/**
 * Allows configured client URLs plus localhost, LAN, Tailscale, Vercel, and Render origins.
 */
export function corsOriginHandler(origin, callback) {
  if (!origin) {
    return callback(null, true);
  }

  const normalized = normalizeOrigin(origin);
  const configuredOrigins = env.clientUrl
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  if (
    configuredOrigins.includes(normalized) ||
    PRIVATE_ORIGIN_PATTERN.test(normalized) ||
    CLOUD_HOST_PATTERN.test(normalized)
  ) {
    return callback(null, true);
  }

  return callback(new Error(`Origin not allowed by CORS: ${origin}`));
}
