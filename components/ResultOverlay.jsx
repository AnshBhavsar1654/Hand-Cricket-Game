"use client";

function OutcomeBadge({ outcome }) {
  if (outcome === "win") {
    return (
      <div className="mx-auto mb-4 inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-indigo-500/12 text-you ring-1 ring-indigo-500/25 dark:bg-you/20 dark:text-you-soft dark:ring-you/35">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 5h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22m7-7.34V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M9 2v6a3 3 0 0 0 6 0V2" />
        </svg>
      </div>
    );
  }
  if (outcome === "loss") {
    return (
      <div className="mx-auto mb-4 inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-rose-500/12 text-cpu ring-1 ring-rose-500/25 dark:bg-cpu/20 dark:text-cpu-soft dark:ring-cpu/35">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m15 9-6 6M9 9l6 6" />
        </svg>
      </div>
    );
  }
  return (
    <div className="mx-auto mb-4 inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 ring-1 ring-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30">
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 12h8M12 3v18" />
      </svg>
    </div>
  );
}

export default function ResultOverlay({ visible, result, score, cpuScore, onRematch, onMenu }) {
  if (!visible || !result) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/45 dark:bg-black/68 backdrop-blur-md px-4 animate-rise"
      role="dialog"
      aria-modal="true"
      aria-label="Match result"
    >
      <div className="w-full max-w-sm rounded-3xl glass-card p-7 sm:p-8 text-center animate-pop-in">
        <OutcomeBadge outcome={result.outcome} />

        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {result.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {result.sub}
        </p>

        {/* Match Scorecard Summary */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl glass-pill px-3 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-you dark:text-you-soft">
              You
            </div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {score}
            </div>
          </div>
          <div className="rounded-2xl glass-pill px-3 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-cpu dark:text-cpu-soft">
              CPU
            </div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {cpuScore}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onRematch}
            className="rounded-full px-4 py-2.5 text-sm font-semibold cursor-pointer btn-primary-lumen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50"
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="rounded-full glass-pill px-4 py-2.5 text-sm font-semibold text-slate-600 cursor-pointer transition-all duration-200 hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 dark:text-slate-300 dark:hover:text-white"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
