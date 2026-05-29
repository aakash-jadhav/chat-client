export default function Sidebar({
  connections,
  activePeerId,
  onSelectPeer,
  unreadByPeer = {},
  embedded = false,
}) {
  const list = (
    <>
      {connections.length === 0 ? (
        <p className="text-sm text-white/30 italic">
          No connections yet. Send requests to multiple codes — each accepted chat appears here.
        </p>
      ) : (
        <ul className="space-y-1 overflow-y-auto chat-scroll flex-1 min-h-0 max-h-[min(45vh,280px)] lg:max-h-none">
          {connections.map((peer) => {
            const unread = unreadByPeer[peer.peerId] ?? 0;
            const isActive = activePeerId === peer.peerId;

            return (
              <li key={peer.peerId}>
                <button
                  type="button"
                  onClick={() => onSelectPeer(peer.peerId)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-all text-sm flex items-center gap-2 touch-manipulation ${
                    isActive
                      ? 'bg-violet-500/20 border border-violet-500/40 text-white'
                      : 'hover:bg-white/5 text-white/70 border border-transparent'
                  }`}
                >
                  <span className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-violet-500/40 to-cyan-500/30 flex items-center justify-center text-xs font-bold border border-white/10">
                    {peer.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="font-medium block truncate">{peer.name}</span>
                    <span className="text-xs text-white/30 font-mono">{peer.sixDigitCode}</span>
                  </span>
                  {unread > 0 && !isActive && (
                    <span className="shrink-0 min-w-[1.25rem] h-5 px-1.5 rounded-full bg-cyan-500 text-[10px] font-bold text-black flex items-center justify-center">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );

  if (embedded) {
    return <div className="flex flex-col min-h-0 flex-1">{list}</div>;
  }

  return (
    <div className="glass-card p-5 flex-1 min-h-0 flex flex-col">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-400/80">
          Active Chats
        </h2>
        {connections.length > 0 && (
          <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded-full">
            {connections.length}
          </span>
        )}
      </div>
      {list}
    </div>
  );
}
