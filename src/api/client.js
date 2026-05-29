const API_BASE = import.meta.env.VITE_API_URL || '';

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

export const api = {
  init: () => apiFetch('/api/init'),
  logout: () => apiFetch('/api/logout', { method: 'POST' }),
  clearSession: () => apiFetch('/api/clear-session', { method: 'POST' }),
  getConnections: () => apiFetch('/api/connections'),
  getMessages: (peerId) => apiFetch(`/api/messages/${peerId}`),
};
