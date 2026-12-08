import { Router } from "express";
import {
  createSession,
  deleteSession,
  getSessionMessages,
  getSessions,
} from "../controllers/chatController.js";

const router = Router();

router.get("/sessions", getSessions);
router.post("/sessions", createSession);
router.get("/sessions/:sessionId/messages", getSessionMessages);
router.delete("/sessions/:sessionId", deleteSession);

export default router;
