const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Fetch chat history from the REST API.
 * Used on initial load / refresh so previous messages are visible
 * even before the socket connection is established.
 */
export async function fetchChatHistory({ limit = 50 } = {}) {
  const res = await fetch(`${API_URL}/api/messages?limit=${limit}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch chat history (status ${res.status})`);
  }
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch chat history');
  }
  return data.messages;
}

/**
 * Send a message via REST (fallback path). The primary send path is the
 * socket 'send_message' event; this is kept available for non-socket
 * clients and as a safety net if the socket is temporarily disconnected.
 */
export async function sendMessageRest({ username, text }) {
  const res = await fetch(`${API_URL}/api/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, text }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to send message (status ${res.status})`);
  }
  return data.message;
}

export { API_URL };
