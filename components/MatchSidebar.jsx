"use client";

import { RollingValue } from "@/components/MotionPrimitives";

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

export default function MatchSidebar({
  mode,
  role,
  innings,
  ball,
  score,
  cpuScore,
  target,
  bestScore,
  oversLimit,
  difficulty,
  history,
  ballFeed,
  playerPicks,
}) {
  const activeRuns = role === "bat" ? score : cpuScore;
  const runRate = ball > 0 ? ((activeRuns / ball) * 6).toFixed(1) : "0.0";

  // Count boundaries and dots from full innings feed
  let fours = 0;
  let sixes = 0;
  let dots = 0;
  for (const b of ballFeed) {
    if (!b.out) {
      if (b.runs === 4) fours++;
      else if (b.runs === 6) sixes++;
      else if (b.runs === 0) dots++;
    }
  }

  // Fourth tactical metric
  let fourthLabel = "Balls Faced";
  let fourthVal = String(ball);
  if (innings === 2 && target > 0 && oversLimit !== "unlimited") {
    const ballsLeft = Math.max(0, oversLimit * 6 - ball);
    const runsNeeded = Math.max(0, target - activeRuns);
    fourthLabel = "Req. Rate";
    fourthVal =
      runsNeeded === 0
        ? "0.0"
        : ballsLeft > 0
          ? ((runsNeeded / ballsLeft) * 6).toFixed(1)
          : "∞";
  } else if (mode === "quick") {
    fourthLabel = "To Best";
    const diff = bestScore - score;
    fourthVal = score > 0 && diff <= 0 ? "PB!" : diff > 0 ? `${diff}` : "0";
  }

  // Hand distribution radar (0-6) from playerPicks
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const p of playerPicks) {
    if (p >= 0 && p <= 6) counts[p]++;
  }
  const maxCount = Math.max(1, ...counts);
  const topCount = Math.max(...counts);
  const mostUsed =
    playerPicks.length >= 3 && topCount >= 2 ? counts.indexOf(topCount) : null;

  return (
    <aside
      aria-label="Match telemetry and analytics"
      className="flex flex-col gap-4"
    >
      {/* 1. Live Innings Analytics + Recent Balls Ticker */}
      <section className="rounded-3xl glass-card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            Innings Telemetry
          </h2>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {role === "bat" ? "You Batting" : "CPU Batting"}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <div className="rounded-2xl glass-pill px-2.5 py-2 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Run Rate
            </div>
            <div className="mt-0.5 text-base sm:text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              <RollingValue value={runRate} />
            </div>
          </div>

          <div className="rounded-2xl glass-pill px-2.5 py-2 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              4s / 6s
            </div>
            <div className="mt-0.5 text-base sm:text-lg font-bold tabular-nums text-you dark:text-you-soft">
              <RollingValue value={`${fours}/${sixes}`} />
            </div>
          </div>

          <div className="rounded-2xl glass-pill px-2.5 py-2 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Dots
            </div>
            <div className="mt-0.5 text-base sm:text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              <RollingValue value={dots} />
            </div>
          </div>

          <div className="rounded-2xl glass-pill px-2.5 py-2 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate">
              {fourthLabel}
            </div>
            <div className="mt-0.5 text-base sm:text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              <RollingValue value={fourthVal} />
            </div>
          </div>
        </div>

        {/* Recent Balls Timeline */}
        <div className="pt-3 border-t border-slate-200/80 dark:border-white/8 flex items-center justify-between gap-2 min-h-[34px]">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 shrink-0">
            Last 8
          </span>
          {history.length === 0 ? (
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((d) => (
                <span
                  key={d}
                  className="w-1.5 h-1.5 rounded-full bg-slate-300/70 dark:bg-white/10"
                />
              ))}
              <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-1">
                No deliveries yet
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-end gap-1.5 flex-wrap">
              {history.map((h, idx) => {
                const isLatest = idx === history.length - 1;
                return (
                  <span
                    key={h.id ?? idx}
                    className={`inline-flex items-center justify-center text-xs tabular-nums rounded-full px-2.5 py-0.5 border animate-pop-in ${pillStyle(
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
      </section>

      {/* 2. CPU Pattern Radar (Your Throw Distribution 0-6) */}
      <section className="rounded-3xl glass-card p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Your Hand Tendency
            </h2>
          </div>
          {mostUsed !== null && difficulty !== "easy" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/12 border border-rose-400/30 px-2.5 py-0.5 text-[10px] font-bold text-cpu dark:text-cpu-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-cpu animate-pulse" />
              CPU tracking #{mostUsed}
            </span>
          ) : (
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
              {difficulty === "easy" ? "CPU plays random" : "Pattern memory"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-20 pt-2">
          {counts.map((cnt, num) => {
            const pct = playerPicks.length === 0 ? 0 : Math.round((cnt / maxCount) * 100);
            const isHot = mostUsed === num && difficulty !== "easy";
            return (
              <div key={num} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                  {cnt > 0 ? cnt : ""}
                </span>
                <div className="w-full h-11 rounded-lg bg-slate-200/70 dark:bg-ink-800 overflow-hidden flex items-end p-0.5">
                  <div
                    className={`w-full rounded-md transition-all duration-400 ease-[cubic-bezier(0.22,0.8,0.2,1)] ${
                      isHot
                        ? "bg-gradient-to-t from-rose-500 to-amber-400"
                        : "bg-gradient-to-t from-indigo-500 to-indigo-400"
                    }`}
                    style={{ height: `${cnt > 0 ? Math.max(18, pct) : 0}%` }}
                  />
                </div>
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    isHot
                      ? "text-cpu dark:text-cpu-soft"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {num}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Ball-by-Ball Match Feed */}
      <section className="rounded-3xl glass-card p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            Ball-by-Ball Log
          </h2>
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
            {ballFeed.length} {ballFeed.length === 1 ? "ball" : "balls"}
          </span>
        </div>

        {ballFeed.length === 0 ? (
          <div className="py-5 text-center text-xs text-slate-400 dark:text-slate-500">
            Throw your first number (0–6) to start the commentary feed.
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
            {ballFeed
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-xl glass-pill px-3 py-1.5 text-xs animate-rise"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-bold tabular-nums text-slate-400 dark:text-slate-500 w-7 shrink-0">
                      {entry.overTag}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300 truncate tabular-nums">
                      You <strong className="text-you dark:text-you-soft">{entry.userChoice}</strong>{" "}
                      &middot; CPU{" "}
                      <strong className="text-cpu dark:text-cpu-soft">{entry.cpuChoice}</strong>
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider tabular-nums ${
                      entry.out
                        ? "bg-rose-500/15 text-cpu dark:text-cpu-soft"
                        : entry.runs === 6
                          ? "bg-indigo-500/15 text-you dark:text-you-soft"
                          : entry.runs === 4
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {entry.out
                      ? "WICKET"
                      : entry.runs === 0
                        ? "DOT"
                        : `${entry.role === "bowl" ? "CPU " : ""}+${entry.runs}`}
                  </span>
                </div>
              ))}
          </div>
        )}
      </section>
    </aside>
  );
}
