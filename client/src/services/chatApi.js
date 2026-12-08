const API_BASE = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export function fetchHealth() {
  return request("/api/health");
}

export function fetchSessions() {
  return request("/api/chat/sessions");
}

export function createSession(title = "New Chat") {
  return request("/api/chat/sessions", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export function fetchSessionMessages(sessionId) {
  return request(`/api/chat/sessions/${sessionId}/messages`);
}

export function deleteSession(sessionId) {
  return request(`/api/chat/sessions/${sessionId}`, {
    method: "DELETE",
  });
}
