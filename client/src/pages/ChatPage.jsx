import { useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import ChatHeader from "../components/ChatHeader.jsx";
import MessageList from "../components/MessageList.jsx";
import ChatInput from "../components/ChatInput.jsx";
import {
  createSession,
  deleteSession,
  fetchSessionMessages,
  fetchSessions,
} from "../services/chatApi.js";
import {
  connectSocket,
  disconnectSocket,
  emitChatMessage,
  joinChatSession,
  leaveChatSession,
  socket,
} from "../socket/socketClient.js";

export default function ChatPage() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [streamingText, setStreamingText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeSessionRef = useRef(activeSessionId);
  activeSessionRef.current = activeSessionId;

  // 1. Load initial chat sessions
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const sessionsData = await fetchSessions();
        if (cancelled) return;

        if (sessionsData.sessions.length > 0) {
          setSessions(sessionsData.sessions);
          setActiveSessionId(sessionsData.sessions[0]._id);
        } else {
          const created = await createSession("New Chat");
          if (cancelled) return;
          setSessions([created.session]);
          setActiveSessionId(created.session._id);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorBanner(
            err.message || "Could not reach backend server. Make sure server is running."
          );
        }
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Manage Socket.IO lifecycle and real-time event listeners
  useEffect(() => {
    connectSocket();

    const onMessageReceived = ({ sessionId, message, sessionTitle }) => {
      if (sessionId === activeSessionRef.current) {
        setMessages((prev) =>
          prev.some((m) => m._id === message._id) ? prev : [...prev, message]
        );
      }
      if (sessionTitle) {
        setSessions((prev) =>
          prev.map((s) => (s._id === sessionId ? { ...s, title: sessionTitle } : s))
        );
      }
    };

    const onBotTyping = ({ sessionId, isTyping: typing }) => {
      if (sessionId === activeSessionRef.current) {
        setIsTyping(typing);
      }
    };

    const onStreamStart = ({ sessionId }) => {
      if (sessionId === activeSessionRef.current) {
        setStreamingText("");
      }
    };

    const onStreamChunk = ({ sessionId, chunk }) => {
      if (sessionId === activeSessionRef.current) {
        setStreamingText((prev) => prev + chunk);
      }
    };

    const onStreamEnd = ({ sessionId, message }) => {
      if (sessionId === activeSessionRef.current) {
        setStreamingText("");
        setIsTyping(false);
        setMessages((prev) =>
          prev.some((m) => m._id === message._id) ? prev : [...prev, message]
        );
      }
    };

    const onChatError = ({ message }) => {
      setErrorBanner(message);
      setIsTyping(false);
      setStreamingText("");
    };

    socket.on("message_received", onMessageReceived);
    socket.on("bot_typing", onBotTyping);
    socket.on("bot_stream_start", onStreamStart);
    socket.on("bot_stream_chunk", onStreamChunk);
    socket.on("bot_stream_end", onStreamEnd);
    socket.on("chat_error", onChatError);

    return () => {
      socket.off("message_received", onMessageReceived);
      socket.off("bot_typing", onBotTyping);
      socket.off("bot_stream_start", onStreamStart);
      socket.off("bot_stream_chunk", onStreamChunk);
      socket.off("bot_stream_end", onStreamEnd);
      socket.off("chat_error", onChatError);
      disconnectSocket();
    };
  }, []);

  // 3. Load messages and join Socket.IO room whenever activeSessionId changes
  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setStreamingText("");
    setIsTyping(false);
    setErrorBanner("");
    joinChatSession(activeSessionId);

    fetchSessionMessages(activeSessionId)
      .then((data) => {
        if (!cancelled) {
          setMessages(data.messages || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorBanner(err.message || "Failed to load conversation.");
        }
      });

    return () => {
      cancelled = true;
      leaveChatSession(activeSessionId);
    };
  }, [activeSessionId]);

  async function handleCreateSession() {
    try {
      setErrorBanner("");
      const data = await createSession("New Chat");
      setSessions((prev) => [data.session, ...prev]);
      setActiveSessionId(data.session._id);
    } catch (err) {
      setErrorBanner(err.message || "Failed to create chat.");
    }
  }

  async function handleDeleteSession(sessionId) {
    try {
      setErrorBanner("");
      await deleteSession(sessionId);
      setSessions((prev) => {
        const remaining = prev.filter((s) => s._id !== sessionId);
        if (sessionId === activeSessionId) {
          setActiveSessionId(remaining[0]?._id || null);
        }
        return remaining;
      });
    } catch (err) {
      setErrorBanner(err.message || "Failed to delete chat.");
    }
  }

  async function handleSendMessage(text) {
    setErrorBanner("");
    let targetSessionId = activeSessionId;

    if (!targetSessionId) {
      try {
        const data = await createSession("New Chat");
        setSessions((prev) => [data.session, ...prev]);
        targetSessionId = data.session._id;
        setActiveSessionId(targetSessionId);
      } catch (err) {
        setErrorBanner(err.message || "Could not start chat session.");
        return;
      }
    }

    emitChatMessage(targetSessionId, text);
  }

  const activeSession = sessions.find((s) => s._id === activeSessionId);

  return (
    <div className="app-shell">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onCreateSession={handleCreateSession}
        onDeleteSession={handleDeleteSession}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="chat-main">
        <ChatHeader
          title={activeSession?.title}
          onToggleSidebar={() => setSidebarOpen(true)}
        />

        {errorBanner && (
          <div className="error-banner">
            <span>{errorBanner}</span>
            <button type="button" onClick={() => setErrorBanner("")}>
              ×
            </button>
          </div>
        )}

        <MessageList
          messages={messages}
          streamingText={streamingText}
          isTyping={isTyping}
        />

        <ChatInput onSend={handleSendMessage} disabled={isTyping} />
      </main>
    </div>
  );
}
