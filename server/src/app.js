import express from "express";
import cors from "cors";
import { corsOriginHandler, env } from "./config/env.js";
import { isDatabaseConnected } from "./config/db.js";
import { isGeminiConfigured } from "./services/geminiService.js";
import chatRoutes from "./routes/chatRoutes.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: corsOriginHandler,
    })
  );
  app.use(express.json());

  // Health & mode inspection endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      database: isDatabaseConnected() ? "connected" : "disconnected",
      aiMode: isGeminiConfigured() ? "gemini" : "demo",
      model: env.geminiModel,
    });
  });

  app.use("/api/chat", chatRoutes);

  // Centralized error handler
  app.use((err, _req, res, _next) => {
    console.error("[API] Error:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  });

  return app;
}
