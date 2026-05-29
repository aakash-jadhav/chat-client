export default function IncomingRequestModal({
  request,
  queueCount = 1,
  onAccept,
  onReject,
  responding,
}) {
  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="glass-card w-full max-w-md p-8 shadow-2xl shadow-violet-900/30 border-violet-500/20"
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-title"
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-2xl mx-auto mb-5">
          👋
        </div>

        <h2 id="request-title" className="text-xl font-semibold text-center text-white mb-2">
          Connection Request
        </h2>

        <p className="text-center text-white/60 text-sm mb-2">
          <span className="text-white font-medium">{request.senderName}</span> wants to chat with
          you.
        </p>
        {queueCount > 1 && (
          <p className="text-center text-white/40 text-xs mb-6">
            {queueCount - 1} more request{queueCount > 2 ? 's' : ''} waiting
          </p>
        )}
        {queueCount <= 1 && <div className="mb-6" />}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onReject}
            disabled={responding}
            className="flex-1 py-3 rounded-xl border border-white/15 text-white/70 hover:bg-white/5 transition-colors disabled:opacity-50"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={onAccept}
            disabled={responding}
            className="flex-1 btn-primary py-3 disabled:opacity-50"
          >
            {responding ? '…' : 'Accept'}
          </button>
        </div>
      </div>
    </div>
  );
}
