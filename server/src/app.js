import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { corsOriginHandler, env } from "./config/env.js";
import { isDatabaseConnected } from "./config/db.js";
import { isGeminiConfigured } from "./services/geminiService.js";
import chatRoutes from "./routes/chatRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDistDir = path.resolve(__dirname, "../../client/dist");
const clientIndexHtml = path.join(clientDistDir, "index.html");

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

  if (fs.existsSync(clientIndexHtml)) {
    app.use(express.static(clientDistDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) {
        return next();
      }
      return res.sendFile(clientIndexHtml);
    });
  } else {
    app.get("/", (_req, res) => {
      res.json({
        status: "ok",
        service: "Lowkey ChatBot API",
        health: "/api/health",
      });
    });
  }

  // Centralized error handler
  app.use((err, _req, res, _next) => {
    console.error("[API] Error:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  });

  return app;
}
