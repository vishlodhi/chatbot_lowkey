import mongoose from "mongoose";
import { ChatSession } from "../models/ChatSession.js";
import { Message } from "../models/Message.js";

/**
 * Lists all chat sessions ordered by most recent activity.
 */
export async function getSessions(_req, res, next) {
  try {
    const sessions = await ChatSession.find().sort({ lastMessageAt: -1 }).lean();
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
}

/**
 * Creates a brand-new empty chat session.
 */
export async function createSession(req, res, next) {
  try {
    const title = req.body?.title?.trim() || "New Chat";
    const session = await ChatSession.create({ title });
    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetches all messages belonging to a specific chat session.
 */
export async function getSessionMessages(req, res, next) {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ error: "Invalid sessionId" });
    }

    const session = await ChatSession.findById(sessionId).lean();
    if (!session) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    const messages = await Message.find({ sessionId })
      .sort({ createdAt: 1 })
      .lean();

    res.json({ session, messages });
  } catch (error) {
    next(error);
  }
}

/**
 * Deletes a chat session and all of its stored messages.
 */
export async function deleteSession(req, res, next) {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ error: "Invalid sessionId" });
    }

    const deleted = await ChatSession.findByIdAndDelete(sessionId);
    if (!deleted) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    await Message.deleteMany({ sessionId });
    res.json({ deletedId: sessionId });
  } catch (error) {
    next(error);
  }
}
