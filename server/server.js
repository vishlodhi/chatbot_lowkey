import http from "node:http";
import { env } from "./src/config/env.js";
import { connectDatabase } from "./src/config/db.js";
import { createApp } from "./src/app.js";
import { createSocketServer } from "./src/socket/socketServer.js";

async function startServer() {
  await connectDatabase();

  const app = createApp();
  const httpServer = http.createServer(app);
  createSocketServer(httpServer);

  httpServer.listen(env.port, "0.0.0.0", () => {
    console.log(`[Server] Listening on http://0.0.0.0:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error("[Server] Startup failed:", err.message);
  process.exit(1);
});
