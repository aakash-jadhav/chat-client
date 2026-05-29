import { useState } from 'react';

export default function CollapsiblePanel({
  id,
  title,
  badge,
  badgeHighlight = false,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  children,
  className = '',
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = (value) => {
    if (!isControlled) setInternalOpen(value);
    onOpenChange?.(value);
  };

  return (
    <div id={id} className={`glass-card overflow-hidden shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 text-left hover:bg-white/5 transition-colors touch-manipulation"
        aria-expanded={open}
      >
        <span className="text-xs font-semibold uppercase tracking-widest text-violet-400/80">
          {title}
        </span>
        <span className="flex items-center gap-2 shrink-0">
          {badge != null && badge !== '' && (
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                badgeHighlight
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'text-white/40 bg-white/5'
              }`}
            >
              {badge}
            </span>
          )}
          <span
            className={`text-white/50 text-xs transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden
          >
            ▼
          </span>
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden min-h-0">
          <div className="border-t border-white/5">{children}</div>
        </div>
      </div>
    </div>
  );
}
