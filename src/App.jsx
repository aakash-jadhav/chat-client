import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api/client.js';
import ChatsAccordion from './components/ChatsAccordion.jsx';
import ChatPane from './components/ChatPane.jsx';
import Header from './components/Header.jsx';
import IncomingRequestModal from './components/IncomingRequestModal.jsx';
import SidebarAccordion from './components/SidebarAccordion.jsx';
import { useIsMobile } from './hooks/useIsMobile.js';
import { useSocket } from './hooks/useSocket.js';
import { mergeConnections } from './utils/mergeConnections.js';

export default function App() {
  const queryClient = useQueryClient();

  const [connections, setConnections] = useState([]);
  const [activePeerId, setActivePeerId] = useState(null);
  const [messagesByPeer, setMessagesByPeer] = useState({});
  const [incomingQueue, setIncomingQueue] = useState([]);
  const [connectError, setConnectError] = useState('');
  const [connectLoading, setConnectLoading] = useState(false);
  const [responding, setResponding] = useState(false);
  const [sending, setSending] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [unreadByPeer, setUnreadByPeer] = useState({});
  const [profileOpen, setProfileOpen] = useState(true);
  const [chatsOpen, setChatsOpen] = useState(true);

  const isMobile = useIsMobile();
  const activePeerIdRef = useRef(activePeerId);
  activePeerIdRef.current = activePeerId;

  const sessionQuery = useQuery({
    queryKey: ['session'],
    queryFn: api.init,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
  });

  const session = sessionQuery.data?.session;

  const connectionsQuery = useQuery({
    queryKey: ['connections'],
    queryFn: api.getConnections,
    enabled: Boolean(session?.id),
    select: (data) => data.connections,
  });

  const { socket, connected, connectError: socketConnectError } = useSocket(session?.id);

  const applyConnections = useCallback((incoming) => {
    setConnections((prev) => mergeConnections(prev, incoming));
  }, []);

  useEffect(() => {
    if (connectionsQuery.data) {
      applyConnections(connectionsQuery.data);
    }
  }, [connectionsQuery.data, applyConnections]);

  useEffect(() => {
    if (session?.name) {
      setDisplayName(session.name);
    }
  }, [session?.name]);

  const incomingRequest = incomingQueue[0] ?? null;

  const activePeer = useMemo(
    () => connections.find((c) => c.peerId === activePeerId) ?? null,
    [connections, activePeerId]
  );

  const activeMessages = activePeerId ? messagesByPeer[activePeerId] ?? [] : [];

  const totalUnread = useMemo(
    () => Object.values(unreadByPeer).reduce((sum, n) => sum + n, 0),
    [unreadByPeer]
  );

  useEffect(() => {
    if (!isMobile) {
      setProfileOpen(true);
      setChatsOpen(true);
      return;
    }
    if (activePeerId) {
      setProfileOpen(false);
      setChatsOpen(false);
    } else {
      setChatsOpen(true);
    }
  }, [isMobile, activePeerId]);

  const handleSelectPeer = useCallback(
    (peerId) => {
      setActivePeerId(peerId);
      if (isMobile) {
        setProfileOpen(false);
        setChatsOpen(false);
      }
    },
    [isMobile]
  );

  const loadMessages = useCallback(async (peerId) => {
    try {
      const data = await api.getMessages(peerId);
      setMessagesByPeer((prev) => ({ ...prev, [peerId]: data.messages }));
    } catch {
      // Empty history is fine
    }
  }, []);

  const refreshConnections = useCallback(async () => {
    try {
      const data = await api.getConnections();
      applyConnections(data.connections);
      queryClient.setQueryData(['connections'], data.connections);
    } catch {
      // Session may not be ready
    }
  }, [applyConnections, queryClient]);

  useEffect(() => {
    if (activePeerId) {
      loadMessages(activePeerId);
      setUnreadByPeer((prev) => {
        if (!prev[activePeerId]) return prev;
        const next = { ...prev };
        delete next[activePeerId];
        return next;
      });
    }
  }, [activePeerId, loadMessages]);

  const appendMessage = useCallback((message) => {
    const peerId =
      message.senderId === session?.id ? message.receiverId : message.senderId;

    setMessagesByPeer((prev) => {
      const list = prev[peerId] ?? [];
      if (message.id && list.some((m) => m.id === message.id)) return prev;
      return { ...prev, [peerId]: [...list, message] };
    });

    if (peerId !== activePeerIdRef.current) {
      setUnreadByPeer((prev) => ({
        ...prev,
        [peerId]: (prev[peerId] ?? 0) + 1,
      }));
    }
  }, [session?.id]);

  useEffect(() => {
    if (!socket) return undefined;

    const onConnectionsSync = ({ connections: synced }) => {
      setConnections(mergeConnections(synced));
    };

    const onConnectionsUpdated = ({ connections: updated }) => {
      setConnections(mergeConnections(updated));
      queryClient.setQueryData(['connections'], mergeConnections(updated));
    };

    const onConnectionSuccess = ({ peer }) => {
      applyConnections([peer]);
      setConnectError('');
      setActivePeerId((current) => current ?? peer.peerId);
      refreshConnections();
    };

    const onIncomingRequest = (request) => {
      setIncomingQueue((prev) => {
        if (prev.some((r) => r.requestId === request.requestId)) return prev;
        return [...prev, request];
      });
    };

    const onRequestRejected = () => {
      setConnectError('Your connection request was rejected.');
      setConnectLoading(false);
    };

    const onPeerNameUpdated = ({ peerId, name }) => {
      setConnections((prev) =>
        prev.map((p) => (p.peerId === peerId ? { ...p, name } : p))
      );
    };

    const onMessageReceived = (message) => appendMessage(message);
    const onMessageSent = (message) => appendMessage(message);

    socket.on('connections-sync', onConnectionsSync);
    socket.on('connections-updated', onConnectionsUpdated);
    socket.on('connection-success', onConnectionSuccess);
    socket.on('incoming-request', onIncomingRequest);
    socket.on('request-rejected', onRequestRejected);
    socket.on('peer-name-updated', onPeerNameUpdated);
    socket.on('message-received', onMessageReceived);
    socket.on('message-sent', onMessageSent);

    return () => {
      socket.off('connections-sync', onConnectionsSync);
      socket.off('connections-updated', onConnectionsUpdated);
      socket.off('connection-success', onConnectionSuccess);
      socket.off('incoming-request', onIncomingRequest);
      socket.off('request-rejected', onRequestRejected);
      socket.off('peer-name-updated', onPeerNameUpdated);
      socket.off('message-received', onMessageReceived);
      socket.off('message-sent', onMessageSent);
    };
  }, [socket, applyConnections, appendMessage, refreshConnections, queryClient]);

  const clearSessionMutation = useMutation({
    mutationFn: api.clearSession,
    onSuccess: (data) => {
      setConnections([]);
      setActivePeerId(null);
      setMessagesByPeer({});
      setIncomingQueue([]);
      setUnreadByPeer({});
      setConnectError('');
      setDisplayName(data.session.name);
      queryClient.setQueryData(['session'], data);
      queryClient.setQueryData(['connections'], []);
    },
  });

  const handleClearSession = () => {
    clearSessionMutation.mutate();
  };

  const handleNameChange = (name) => {
    if (!socket) return;
    socket.emit('update-name', { name }, (res) => {
      if (res?.ok) {
        setDisplayName(res.name);
        queryClient.setQueryData(['session'], (old) =>
          old ? { ...old, session: { ...old.session, name: res.name } } : old
        );
      }
    });
  };

  const handleConnect = (targetCode, onSent) => {
    if (!socket?.connected) {
      setConnectError(
        socketConnectError ||
          'Real-time not connected. Redeploy the client with VITE_API_URL and VITE_SOCKET_URL set to your Render URL (https).'
      );
      return;
    }
    setConnectError('');
    setConnectLoading(true);

    const timeout = setTimeout(() => {
      setConnectLoading(false);
      setConnectError('Request timed out — server may be waking up or socket URL is wrong.');
    }, 15000);

    socket.emit('connect-request', { targetCode }, (res) => {
      clearTimeout(timeout);
      setConnectLoading(false);
      if (!res?.ok) {
        setConnectError(res?.error || 'Failed to send request');
        return;
      }
      onSent?.();
    });
  };

  const dequeueIncoming = (requestId) => {
    setIncomingQueue((prev) => prev.filter((r) => r.requestId !== requestId));
  };

  const handleRespond = (status) => {
    if (!socket || !incomingRequest) return;
    setResponding(true);
    const { requestId } = incomingRequest;

    socket.emit('respond-request', { requestId, status }, (res) => {
      setResponding(false);
      dequeueIncoming(requestId);

      if (res?.ok) {
        if (status === 'accepted') {
          if (res.connections) {
            setConnections(mergeConnections(res.connections));
          } else if (res.peer) {
            applyConnections([res.peer]);
          }
          setActivePeerId((current) => current ?? res.peer?.peerId ?? null);
          refreshConnections();
        }
      }
    });
  };

  const handleSendMessage = (messageText) => {
    if (!socket?.connected || !activePeerId) return;
    setSending(true);

    const timeout = setTimeout(() => setSending(false), 15000);

    socket.emit('send-message', { receiverId: activePeerId, messageText }, () => {
      clearTimeout(timeout);
      setSending(false);
    });
  };

  if (sessionQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/50 text-sm">Initializing secure session…</p>
        </div>
      </div>
    );
  }

  if (sessionQuery.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] p-6">
        <div className="glass-card p-8 max-w-md text-center">
          <p className="text-red-400 mb-4">Failed to initialize session.</p>
          <button
            type="button"
            onClick={() => sessionQuery.refetch()}
            className="btn-primary px-6 py-2 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-fuchsia-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header onClearSession={handleClearSession} clearing={clearSessionMutation.isPending} />

        <div className="flex flex-col gap-0.5 px-6 py-1">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400 shadow-emerald-400/50 shadow-sm' : 'bg-amber-400'}`}
            />
            <span className="text-xs text-white/40">
              {connected ? 'Real-time connected' : 'Connecting…'}
              {connections.length > 0 && ` · ${connections.length} chat${connections.length === 1 ? '' : 's'}`}
            </span>
          </div>
          {!connected && socketConnectError && (
            <p className="text-xs text-amber-400/90 pl-4" title={socketConnectError}>
              Socket: {socketConnectError}
            </p>
          )}
        </div>

        <main
          className={`flex-1 grid min-h-0 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6 grid-cols-1 ${
            !isMobile || !activePeerId ? 'lg:grid-cols-[minmax(0,340px)_1fr]' : ''
          }`}
        >
          <aside
            className={`flex flex-col gap-3 sm:gap-4 min-h-0 shrink-0 lg:max-h-[calc(100vh-8rem)] ${
              isMobile && activePeerId && !chatsOpen && !profileOpen ? 'hidden' : ''
            } ${isMobile && activePeerId ? 'order-2' : ''}`}
          >
            <SidebarAccordion
              code={session.sixDigitCode}
              name={displayName || session.name}
              onNameChange={handleNameChange}
              onConnect={handleConnect}
              connectError={connectError}
              connectLoading={connectLoading}
              open={profileOpen}
              onOpenChange={setProfileOpen}
            />
            <ChatsAccordion
              connections={connections}
              activePeerId={activePeerId}
              onSelectPeer={handleSelectPeer}
              unreadByPeer={unreadByPeer}
              open={chatsOpen}
              onOpenChange={setChatsOpen}
              totalUnread={totalUnread}
            />
          </aside>

          <section
            className={`flex flex-col min-h-0 order-1 ${
              isMobile && activePeerId && !chatsOpen && !profileOpen
                ? 'min-h-[calc(100dvh-10rem)]'
                : 'min-h-[min(360px,45dvh)] lg:max-h-[calc(100vh-8rem)]'
            }`}
          >
            <ChatPane
              activePeer={activePeer}
              messages={activeMessages}
              currentUserId={session.id}
              onSendMessage={handleSendMessage}
              sending={sending}
              onBack={isMobile && activePeerId ? () => setActivePeerId(null) : undefined}
              onOpenChats={
                isMobile && activePeerId
                  ? () => {
                      setProfileOpen(false);
                      setChatsOpen(true);
                      requestAnimationFrame(() => {
                        document.getElementById('sidebar-chats')?.scrollIntoView({ behavior: 'smooth' });
                      });
                    }
                  : undefined
              }
            />
          </section>
        </main>
      </div>

      <IncomingRequestModal
        request={incomingRequest}
        queueCount={incomingQueue.length}
        onAccept={() => handleRespond('accepted')}
        onReject={() => handleRespond('rejected')}
        responding={responding}
      />
    </div>
  );
}
