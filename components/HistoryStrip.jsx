"use client";

function pillStyle(item) {
  if (item.out) {
    return "bg-rose-500/12 border-rose-400/35 text-cpu font-bold dark:bg-cpu/20 dark:border-cpu/35 dark:text-cpu-soft";
  }
  if (item.runs === 6) {
    return "bg-indigo-500/12 border-indigo-400/35 text-you font-bold dark:bg-you/22 dark:border-you/40 dark:text-you-soft";
  }
  if (item.runs === 4) {
    return "bg-emerald-500/12 border-emerald-400/35 text-emerald-700 font-bold dark:bg-emerald-500/18 dark:border-emerald-400/35 dark:text-emerald-300";
  }
  if (item.runs === 0) {
    return "glass-pill text-slate-400 dark:text-slate-500";
  }
  return "bg-white/90 border-slate-200/90 text-slate-600 font-semibold shadow-2xs dark:bg-ink-800 dark:border-white/10 dark:text-slate-300";
}

export default function HistoryStrip({ history }) {
  return (
    <div
      aria-label="Recent balls"
      className="rounded-2xl glass-card px-4 py-2.5 flex items-center justify-between gap-3 min-h-[46px]"
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 shrink-0">
        Timeline
      </span>

      {history.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-1" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((d) => (
              <span
                key={d}
                className="w-1.5 h-1.5 rounded-full bg-slate-300/70 dark:bg-white/10"
              />
            ))}
          </div>
          <span className="text-[11px]">Awaiting first delivery</span>
        </div>
      ) : (
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          {history.map((h, idx) => {
            const isLatest = idx === history.length - 1;
            return (
              <span
                key={h.id ?? idx}
                className={`inline-flex items-center justify-center text-xs tabular-nums rounded-full px-2.5 py-0.5 border animate-pop-in transition-transform ${pillStyle(
                  h
                )} ${isLatest ? "ring-1 ring-current/25" : ""}`}
              >
                {h.out ? "W" : h.runs === 0 ? "•" : `+${h.runs}`}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
