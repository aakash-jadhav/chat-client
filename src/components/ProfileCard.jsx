import { useEffect, useRef, useState } from 'react';

export default function ProfileCard({ code, name, onNameChange, embedded = false }) {
  const [localName, setLocalName] = useState(name);
  const [copied, setCopied] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    setLocalName(name);
  }, [name]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scheduleNameUpdate = (value) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      const trimmed = value.trim();
      if (trimmed && trimmed !== name) {
        onNameChange(trimmed);
      }
    }, 500);
  };

  const handleBlur = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    const trimmed = localName.trim();
    if (trimmed && trimmed !== name) {
      onNameChange(trimmed);
    }
  };

  return (
    <div className={embedded ? 'space-y-4' : 'glass-card p-5 space-y-4'}>
      {!embedded && (
        <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-400/80">
          My Profile
        </h2>
      )}

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-white/40 mb-1">Your Code</p>
          <p className="text-2xl font-mono font-bold tracking-[0.25em] text-cyan-300">{code}</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          title="Copy code"
          className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-sm"
        >
          {copied ? '✓' : '⎘'}
        </button>
      </div>

      <div>
        <label htmlFor="display-name" className="text-xs text-white/40 block mb-1.5">
          Display Name
        </label>
        <input
          id="display-name"
          type="text"
          value={localName}
          onChange={(e) => {
            setLocalName(e.target.value);
            scheduleNameUpdate(e.target.value);
          }}
          onBlur={handleBlur}
          maxLength={64}
          className="glass-input w-full px-3 py-2.5 text-sm"
          placeholder="Anonymous User"
        />
      </div>
    </div>
  );
}
