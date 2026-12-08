export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand-card">
            <div className="brand-row">
              <div className="brand">
                <div className="brand-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 3l1.9 4.5L18.5 9l-4.6 1.5L12 15l-1.9-4.5L5.5 9l4.6-1.5L12 3z" />
                    <path d="M5 17l1 2.2L8.2 20 6 20.8 5 23l-1-2.2L1.8 20 4 19.2 5 17z" />
                  </svg>
                </div>
                <div className="brand-text">
                  <span className="brand-name">Lowkey ChatBot</span>
                  <span className="brand-tag">Gemini + Socket.IO</span>
                </div>
              </div>

              <button
                type="button"
                className="mobile-close-btn"
                onClick={onClose}
                aria-label="Close sidebar"
              >
                ×
              </button>
            </div>

            <div className="brand-author-pill">
              <span className="author-dot" />
              <span>By Vishal Lodhi</span>
            </div>
          </div>

          <button className="new-chat-btn" onClick={onCreateSession} type="button">
            <span>+</span>
            <span>New Conversation</span>
          </button>
        </div>

        <div className="sidebar-section-label">Recent Chats</div>

        <div className="session-list">
          {sessions.length === 0 ? (
            <p className="empty-sessions">No conversations yet.</p>
          ) : (
            sessions.map((session) => {
              const isActive = session._id === activeSessionId;
              return (
                <div
                  key={session._id}
                  className={`session-item ${isActive ? "active" : ""}`}
                  onClick={() => {
                    onSelectSession(session._id);
                    onClose?.();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      onSelectSession(session._id);
                      onClose?.();
                    }
                  }}
                >
                  <div className="session-left">
                    <span className="session-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </span>
                    <span className="session-title">{session.title}</span>
                  </div>
                  <button
                    type="button"
                    className="delete-session-btn"
                    title="Delete chat"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session._id);
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
