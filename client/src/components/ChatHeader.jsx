export default function ChatHeader({ title, onToggleSidebar }) {
  return (
    <header className="chat-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Open sidebar"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <div>
          <h1 className="header-title">{title || "New Conversation"}</h1>
          <p className="header-subtitle">Real-time streaming via Socket.IO</p>
        </div>
      </div>
    </header>
  );
}
