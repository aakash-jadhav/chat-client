export default function Header({ onClearSession, clearing }) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-sm font-bold shadow-lg shadow-violet-500/20">
          ◈
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">Secure Chat</h1>
          <p className="text-xs text-white/40">Temporary · Encrypted sessions</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClearSession}
        disabled={clearing}
        className="btn-danger px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {clearing ? 'Clearing…' : 'Clear Session & Data'}
      </button>
    </header>
  );
}
