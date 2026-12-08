import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble.jsx";

export default function MessageList({
  messages,
  streamingText,
  isTyping,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText, isTyping]);

  if (messages.length === 0 && !streamingText && !isTyping) {
    return (
      <div className="empty-chat">
        <div className="empty-chat-card">
          <div className="hero-orb" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 3l1.9 4.5L18.5 9l-4.6 1.5L12 15l-1.9-4.5L5.5 9l4.6-1.5L12 3z" />
              <path d="M5 17l1 2.2L8.2 20 6 20.8 5 23l-1-2.2L1.8 20 4 19.2 5 17z" />
            </svg>
          </div>
          <h2>What would you like to explore?</h2>
          <p>
            Built by Vishal Lodhi, Powered by Gemini AI and Socket.IO streaming.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      <div className="message-container">
        {messages.map((msg) => (
          <MessageBubble key={msg._id} message={msg} />
        ))}

        {streamingText && (
          <MessageBubble
            message={{ role: "assistant", content: streamingText }}
            isStreaming
          />
        )}

        {isTyping && !streamingText && (
          <div className="message-row bot-row">
            <div className="message-avatar bot-avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3l1.9 4.5L18.5 9l-4.6 1.5L12 15l-1.9-4.5L5.5 9l4.6-1.5L12 3z" />
              </svg>
            </div>
            <div className="typing-bubble">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
              <span className="typing-label">Lowkey ChatBot is thinking...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
