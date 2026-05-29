import { useState } from 'react';

export default function ConnectCard({ onConnect, error, loading, embedded = false }) {
  const [code, setCode] = useState('');
  const [sentHint, setSentHint] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = code.replace(/\D/g, '').slice(0, 6);
    if (trimmed.length === 6) {
      onConnect(trimmed, () => {
        setCode('');
        setSentHint('Request sent — you can connect to more people.');
        setTimeout(() => setSentHint(''), 4000);
      });
    }
  };

  return (
    <div className={embedded ? 'space-y-4' : 'glass-card p-5 space-y-4'}>
      {!embedded && (
        <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-400/80">
          Connect
        </h2>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="Enter 6-digit code"
          className="glass-input w-full px-3 py-2.5 text-sm font-mono tracking-widest text-center"
        />
        <button type="submit" disabled={code.length !== 6 || loading} className="btn-primary w-full py-2.5 text-sm">
          {loading ? 'Sending…' : 'Send Request'}
        </button>
      </form>

      {sentHint && !error && (
        <p className="text-sm text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
          {sentHint}
        </p>
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
