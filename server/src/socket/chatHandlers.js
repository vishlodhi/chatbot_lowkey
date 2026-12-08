import mongoose from "mongoose";
import { ChatSession } from "../models/ChatSession.js";
import { Message } from "../models/Message.js";
import { streamBotReply } from "../services/geminiService.js";

function makeSessionTitle(text) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  return cleaned.length > 40 ? `${cleaned.slice(0, 40)}...` : cleaned || "New Chat";
}

/**
 * Registers all chat-related Socket.IO event handlers for a connected client.
 */
export function registerChatHandlers(io, socket) {
  socket.on("join_session", (sessionId) => {
    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) return;
    socket.join(sessionId);
  });

  socket.on("leave_session", (sessionId) => {
    if (!sessionId) return;
    socket.leave(sessionId);
  });

  socket.on("send_message", async ({ sessionId, content }) => {
    const trimmed = typeof content === "string" ? content.trim() : "";
    if (!trimmed) return;

    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
      socket.emit("chat_error", { message: "Invalid chat session ID." });
      return;
    }

    try {
      const session = await ChatSession.findById(sessionId);
      if (!session) {
        socket.emit("chat_error", { message: "Chat session not found." });
        return;
      }

      socket.join(sessionId);

      // 1. Save and broadcast the user's message immediately
      const userMessage = await Message.create({
        sessionId,
        role: "user",
        content: trimmed,
      });

      if (session.title === "New Chat") {
        session.title = makeSessionTitle(trimmed);
      }
      session.lastMessageAt = new Date();
      await session.save();

      io.to(sessionId).emit("message_received", {
        sessionId,
        message: userMessage,
        sessionTitle: session.title,
      });

      // 2. Notify client that the bot is typing
      io.to(sessionId).emit("bot_typing", { sessionId, isTyping: true });

      // 3. Load recent conversation context for Gemini
      const history = await Message.find({ sessionId })
        .sort({ createdAt: 1 })
        .limit(30)
        .lean();

      const streamId = `stream_${Date.now()}`;
      io.to(sessionId).emit("bot_stream_start", { sessionId, streamId });

      // 4. Stream AI response chunks in real time
      const replyText = await streamBotReply(history, (chunk) => {
        io.to(sessionId).emit("bot_stream_chunk", {
          sessionId,
          streamId,
          chunk,
        });
      });

      // 5. Persist final assistant message and notify client
      const assistantMessage = await Message.create({
        sessionId,
        role: "assistant",
        content: replyText,
      });

      session.lastMessageAt = new Date();
      await session.save();

      io.to(sessionId).emit("bot_stream_end", {
        sessionId,
        streamId,
        message: assistantMessage,
      });
    } catch (error) {
      console.error("[Socket] Error processing message:", error);
      io.to(sessionId).emit("chat_error", {
        message: error.message || "Failed to generate reply.",
      });
    } finally {
      io.to(sessionId).emit("bot_typing", { sessionId, isTyping: false });
    }
  });
}
