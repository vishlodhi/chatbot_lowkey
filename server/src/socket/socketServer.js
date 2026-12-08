import { Server } from "socket.io";
import { corsOriginHandler } from "../config/env.js";
import { registerChatHandlers } from "./chatHandlers.js";

/**
 * Initializes Socket.IO on top of the Node HTTP server.
 */
export function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: corsOriginHandler,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);
    registerChatHandlers(io, socket);

    socket.on("disconnect", (reason) => {
      console.log(`[Socket] Client disconnected (${socket.id}): ${reason}`);
    });
  });

  return io;
}
