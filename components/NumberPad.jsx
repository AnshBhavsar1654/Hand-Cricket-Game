"use client";

import { useState } from "react";

const VALUES = [0, 1, 2, 3, 4, 5, 6];

export default function NumberPad({ onPick, disabled, activeChoice, role }) {
  const [hovered, setHovered] = useState(null);

  return (
    <section
      aria-label="Choose a number"
      className="rounded-3xl glass-card p-3 sm:p-4"
    >
      <div className="flex items-center justify-between px-1.5 mb-2.5">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          {role === "bowl" ? "Bowl a Delivery (0–6)" : "Play a Shot (0–6)"}
        </span>
        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 hidden sm:inline">
          Press keys 0 &ndash; 6
        </span>
      </div>

      <div
        onPointerLeave={() => setHovered(null)}
        className="grid grid-cols-7 gap-1.5 sm:gap-2.5 max-w-lg mx-auto"
      >
        {VALUES.map((v) => {
          const isSelected = disabled && activeChoice === v;
          const isNeighbor = hovered !== null && Math.abs(hovered - v) === 1;
          const isHovered = hovered === v;

          let stateCls =
            "bg-white/95 border-slate-200/90 text-slate-700 shadow-xs hover:border-you/50 hover:text-you dark:bg-ink-800/95 dark:border-white/10 dark:text-slate-200 dark:hover:border-you/55 dark:hover:text-you-soft";

          if (isSelected) {
            stateCls = "btn-primary-lumen scale-95 font-bold";
          } else if (disabled) {
            stateCls =
              "bg-slate-100/70 border-slate-200/50 text-slate-400 opacity-45 pointer-events-none dark:bg-ink-800/50 dark:border-white/5 dark:text-slate-500";
          }

          const liftStyle =
            !disabled && isHovered
              ? { transform: "translateY(-4px) scale(1.06)" }
              : !disabled && isNeighbor
                ? { transform: "translateY(-1.5px) scale(1.02)" }
                : undefined;

          return (
            <button
              key={v}
              type="button"
              data-value={v}
              disabled={disabled}
              aria-label={`Play ${v}`}
              aria-pressed={isSelected}
              onPointerEnter={() => !disabled && setHovered(v)}
              onClick={() => onPick(v)}
              style={liftStyle}
              className={`num-btn relative aspect-square rounded-2xl border text-base sm:text-lg font-semibold tabular-nums cursor-pointer select-none transition-all duration-220 ease-[cubic-bezier(0.22,0.8,0.2,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 active:scale-90 flex flex-col items-center justify-center ${stateCls}`}
            >
              <span>{v}</span>
              {/* Subtle boundary / dot indicator dot */}
              {(v === 4 || v === 6) && !isSelected && (
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-1 h-1 rounded-full ${
                    v === 6 ? "bg-you/70 dark:bg-you-soft/70" : "bg-emerald-500/70"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
