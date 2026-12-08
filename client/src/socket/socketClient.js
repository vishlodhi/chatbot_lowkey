import { io } from "socket.io-client";

// Undefined connects to the current page origin so Vite proxies /socket.io
// automatically across localhost, LAN, and Tailscale IPs.
const SOCKET_URL =
  (import.meta.env.VITE_SOCKET_URL || "").trim().replace(/\/+$/, "") || undefined;

/**
 * Single shared Socket.IO client instance kept separate from UI components.
 */
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket", "polling"],
});

export function connectSocket() {
  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket() {
  if (socket.connected) {
    socket.disconnect();
  }
}

export function joinChatSession(sessionId) {
  if (sessionId) {
    socket.emit("join_session", sessionId);
  }
}

export function leaveChatSession(sessionId) {
  if (sessionId) {
    socket.emit("leave_session", sessionId);
  }
}

export function emitChatMessage(sessionId, content) {
  socket.emit("send_message", { sessionId, content });
}
