import { useState } from "react";
import { FormattedContent } from "../utils/formatMessage.jsx";

export default function MessageBubble({ message, isStreaming = false }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  async function handleCopy(textToCopy) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <div className={`message-row ${isUser ? "user-row" : "bot-row"}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : "bot-avatar"}`}>
        {isUser ? (
          "You"
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3l1.9 4.5L18.5 9l-4.6 1.5L12 15l-1.9-4.5L5.5 9l4.6-1.5L12 3z" />
          </svg>
        )}
      </div>

      <div className={`message-bubble ${isUser ? "user-bubble" : "bot-bubble"}`}>
        <div className="message-meta">
          <span className="sender-label">{isUser ? "You" : "Lowkey ChatBot"}</span>
          {!isUser && !isStreaming && message.content && (
            <button
              type="button"
              className="copy-msg-btn"
              onClick={() => handleCopy(message.content)}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          )}
        </div>

        <div className="message-content">
          {isUser ? (
            message.content
          ) : (
            <FormattedContent text={message.content} onCopyCode={handleCopy} />
          )}
          {isStreaming && <span className="stream-cursor" />}
        </div>

        {time && <span className="message-time">{time}</span>}
      </div>
    </div>
  );
}
