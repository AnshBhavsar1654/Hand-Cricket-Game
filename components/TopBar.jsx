"use client";

import ThemeToggle from "@/components/ThemeToggle";
import { RollingText, RollingValue } from "@/components/MotionPrimitives";
import { DIFFICULTY_INFO } from "@/lib/cpu";

export default function TopBar({
  phase,
  mode,
  difficulty,
  oversLimit,
  innings,
  bestScore,
  wins,
  onMenu,
  onRestart,
}) {
  const inMatch = phase !== "menu";

  let contextBadge = "Game Lobby";
  if (inMatch) {
    const diffLabel = DIFFICULTY_INFO[difficulty]?.label ?? "Medium";
    if (mode === "quick") {
      contextBadge = `Quick Bat · ${diffLabel}`;
    } else {
      const ovLabel = oversLimit === "unlimited" ? "∞ Overs" : `${oversLimit} Ov`;
      contextBadge =
        phase === "toss"
          ? `Full Match · Coin Toss`
          : `Match · Inn ${innings}/2 · ${ovLabel}`;
    }
  }

  return (
    <header className="w-full max-w-6xl mb-5 sm:mb-6">
      <div className="rounded-2xl sm:rounded-full glass-card px-4 py-2.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand + Active Context */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={inMatch ? onMenu : undefined}
            className={`inline-flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 rounded-full ${
              inMatch ? "cursor-pointer group" : "cursor-default"
            }`}
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl btn-primary-lumen text-xs font-extrabold tracking-tight shadow-xs">
              HC
            </span>
            <span className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white group-hover:text-you dark:group-hover:text-you-soft transition-colors">
              Hand Cricket
            </span>
          </button>

          <span className="hidden xs:inline-block h-4 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />

          <span className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                inMatch ? "bg-you dark:bg-you-bright animate-pulse" : "bg-emerald-500"
              }`}
            />
            <RollingText text={contextBadge} />
          </span>
        </div>

        {/* Right Telemetry & Actions */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Persistent Career Stats Pills */}
          <div className="hidden md:flex items-center gap-1.5 mr-1">
            <div
              title="Quick Bat Personal Best"
              className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <svg className="w-3.5 h-3.5 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 14.24l-4.8 2.52.92-5.34L4.24 7.64l5.36-.78L12 2z" />
              </svg>
              <span className="text-slate-400 dark:text-slate-500 font-medium">Best</span>
              <RollingValue value={bestScore} className="text-slate-900 dark:text-white font-bold" />
            </div>

            <div
              title="Full Matches Won"
              className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <svg className="w-3.5 h-3.5 text-you dark:text-you-soft" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 5h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22m7-7.34V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M9 2v6a3 3 0 0 0 6 0V2" />
              </svg>
              <span className="text-slate-400 dark:text-slate-500 font-medium">Wins</span>
              <RollingValue value={wins} className="text-slate-900 dark:text-white font-bold" />
            </div>
          </div>

          {inMatch && (
            <>
              <button
                type="button"
                onClick={onRestart}
                title="Restart current mode"
                className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer transition-all duration-200 hover:text-you active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 dark:text-slate-300 dark:hover:text-you-soft"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                <span className="hidden sm:inline">Restart</span>
              </button>

              <button
                type="button"
                onClick={onMenu}
                title="Return to Lobby (R)"
                className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer transition-all duration-200 hover:text-cpu active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cpu/40 dark:text-slate-300 dark:hover:text-cpu-soft"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
                <span>Lobby</span>
              </button>
            </>
          )}

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
