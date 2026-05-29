import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { getAuthToken } from '../api/client.js';

// Same host as API unless overridden. Vite bakes these in at build time for production.
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL?.trim() ||
  import.meta.env.VITE_API_URL?.trim() ||
  'http://localhost:5000';

export function useSocket(enabled) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [connectError, setConnectError] = useState(null);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const token = getAuthToken();
    const instance = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      auth: token ? { token } : undefined,
    });

    setSocket(instance);
    setConnectError(null);

    instance.on('connect', () => {
      setConnected(true);
      setConnectError(null);
    });
    instance.on('disconnect', () => setConnected(false));
    instance.on('connect_error', (err) => {
      setConnected(false);
      setConnectError(err.message || 'Could not connect to real-time server');
      console.error('[socket] connect_error:', err.message, 'url:', SOCKET_URL);
    });

    return () => {
      instance.disconnect();
      setSocket(null);
      setConnected(false);
      setConnectError(null);
    };
  }, [enabled]);

  return { socket, connected, connectError, socketUrl: SOCKET_URL };
}
