const API_BASE = import.meta.env.VITE_API_URL || '';

/** In-memory only (tab lifetime). Used when cross-site cookies are blocked (incognito). */
let bearerToken = null;

export function setAuthToken(token) {
  bearerToken = token || null;
}

export function clearAuthToken() {
  bearerToken = null;
}

export function getAuthToken() {
  return bearerToken;
}

async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers,
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

function applyTokenFromResponse(data) {
  if (data?.token) {
    setAuthToken(data.token);
  }
}

export const api = {
  init: async () => {
    const data = await apiFetch('/api/init');
    applyTokenFromResponse(data);
    return data;
  },
  logout: async () => {
    try {
      return await apiFetch('/api/logout', { method: 'POST' });
    } finally {
      clearAuthToken();
    }
  },
  clearSession: async () => {
    const data = await apiFetch('/api/clear-session', { method: 'POST' });
    applyTokenFromResponse(data);
    return data;
  },
  getConnections: () => apiFetch('/api/connections'),
  getMessages: (peerId) => apiFetch(`/api/messages/${peerId}`),
};
