import { useEffect, useRef, useState } from 'react';

export default function ChatPane({
  activePeer,
  messages,
  currentUserId,
  onSendMessage,
  sending,
  onBack,
  onOpenChats,
}) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!activePeer) {
    return (
      <div className="glass-card flex-1 flex flex-col items-center justify-center p-12 text-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/20 flex items-center justify-center text-4xl mb-6 border border-white/10">
          💬
        </div>
        <h2 className="text-xl font-semibold text-white/80 mb-2">Select a conversation</h2>
        <p className="text-sm text-white/40 max-w-xs">
          Connect with multiple people using their codes. Each accepted chat appears in Active
          Chats — tap one to switch conversations.
        </p>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft('');
  };

  return (
    <div className="glass-card flex-1 flex flex-col min-h-0 overflow-hidden">
      <div className="px-3 sm:px-5 py-3 sm:py-4 border-b border-white/5 flex items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="shrink-0 p-2 rounded-lg hover:bg-white/10 text-white/70 touch-manipulation"
            aria-label="Back to chat list"
          >
            ←
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-white truncate">{activePeer.name}</h2>
          <p className="text-xs text-white/40 font-mono">{activePeer.sixDigitCode}</p>
        </div>
        {onOpenChats && (
          <button
            type="button"
            onClick={onOpenChats}
            className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-violet-300 touch-manipulation"
          >
            Chats
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll px-5 py-4 space-y-3">
        {messages.map((msg) => {
          const isMine = msg.senderId === currentUserId;
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                  isMine
                    ? 'bg-gradient-to-br from-violet-600 to-violet-800 text-white rounded-br-md'
                    : 'bg-white/8 border border-white/10 text-white/90 rounded-bl-md'
                }`}
              >
                <p className="break-words">{msg.messageText}</p>
                <p className={`text-[10px] mt-1 ${isMine ? 'text-violet-200/60' : 'text-white/30'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-white/5 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message…"
          maxLength={4096}
          className="glass-input flex-1 px-4 py-2.5 text-sm"
        />
        <button type="submit" disabled={!draft.trim() || sending} className="btn-primary px-5 py-2.5 text-sm">
          Send
        </button>
      </form>
    </div>
  );
}
