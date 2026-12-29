"use client";

import { RollingText, RollingValue } from "@/components/MotionPrimitives";

export default function StatsBar({ stats, chase }) {
  return (
    <section className="flex flex-col gap-2.5" aria-label="Stats">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {stats.map((s, idx) => (
          <div
            key={idx}
            className={`rounded-2xl glass-card px-3.5 py-3.5 text-center transition-all duration-300 ${
              s.accent === "you"
                ? "ring-1 ring-indigo-500/20 dark:ring-you/30"
                : s.accent === "cpu"
                  ? "ring-1 ring-rose-500/20 dark:ring-cpu/30"
                  : ""
            }`}
          >
            <RollingText
              as="div"
              text={s.label}
              className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate"
            />
            <div className={`mt-1 text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight ${s.cls}`}>
              <RollingValue value={s.value} />
            </div>
          </div>
        ))}
      </div>

      {chase && chase.target > 0 && (
        <div className="rounded-2xl glass-card px-4 py-2.5 flex flex-col gap-1.5 animate-rise">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {chase.chaser === "you" ? "Your Chase" : "CPU Chase"}
            </span>
            <span className="tabular-nums font-medium text-slate-500 dark:text-slate-400">
              {chase.remaining > 0 ? (
                <>
                  <strong className={chase.chaser === "you" ? "text-you dark:text-you-soft" : "text-cpu dark:text-cpu-soft"}>
                    {chase.remaining}
                  </strong>{" "}
                  needed{chase.ballsLeft !== null ? ` in ${chase.ballsLeft} ball${chase.ballsLeft === 1 ? "" : "s"}` : ""}
                </>
              ) : (
                <strong className="text-emerald-600 dark:text-emerald-400">Target reached!</strong>
              )}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-ink-800 overflow-hidden">
            <div
              className={`h-full rounded-full smooth-bar ${
                chase.chaser === "you"
                  ? "bg-gradient-to-r from-indigo-500 to-violet-500"
                  : "bg-gradient-to-r from-rose-500 to-orange-500"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, (chase.current / chase.target) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
