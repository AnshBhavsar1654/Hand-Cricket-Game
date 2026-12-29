"use client";

import { RollingText, RollingValue } from "@/components/MotionPrimitives";

const CHIP_STYLES = {
  idle: "glass-pill text-slate-500 dark:text-slate-400",
  playing:
    "bg-indigo-50/95 border-indigo-200/90 text-you dark:bg-you/15 dark:border-you/30 dark:text-you-soft",
  out: "bg-rose-50/95 border-rose-200/90 text-cpu dark:bg-cpu/15 dark:border-cpu/30 dark:text-cpu-soft",
};

const DOT_STYLES = {
  idle: "bg-slate-400",
  playing: "bg-you dark:bg-you-bright animate-pulse",
  out: "bg-cpu",
};

function OutcomeBadge({ animating, outcome, revealKey }) {
  if (animating) {
    return (
      <div className="pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 z-20">
        <span className="inline-flex items-center gap-1 rounded-full glass-card px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-300 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-you animate-ping" />
          Clash
        </span>
      </div>
    );
  }

  if (!outcome) {
    return (
      <div className="pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 z-10">
        <span className="inline-flex items-center justify-center rounded-full glass-pill px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          VS
        </span>
      </div>
    );
  }

  let badgeCls =
    "glass-card text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/15";
  if (outcome.type === "out") {
    badgeCls =
      "bg-gradient-to-b from-rose-500 to-rose-600 text-white border-rose-400/50 shadow-lg shadow-rose-500/25";
  } else if (outcome.runs === 6) {
    badgeCls =
      "bg-gradient-to-b from-indigo-500 to-violet-600 text-white border-indigo-300/40 shadow-lg shadow-indigo-500/25";
  } else if (outcome.runs === 4) {
    badgeCls =
      "bg-gradient-to-b from-emerald-500 to-teal-600 text-white border-emerald-300/40 shadow-lg shadow-emerald-500/25";
  }

  return (
    <div
      key={`callout-${revealKey}`}
      className="pointer-events-none absolute left-1/2 top-[46%] -translate-y-1/2 z-20 arena-callout"
    >
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap ${badgeCls}`}
      >
        {outcome.label}
      </span>
    </div>
  );
}

function HandSide({
  label,
  side,
  src,
  alt,
  num,
  animating,
  bobKey,
  revealKey,
  mirror,
  isMatchedOut,
  isScoringSide,
  runsScored,
}) {
  const isYou = side === "you";
  const labelCls = isYou ? "text-you dark:text-you-soft" : "text-cpu dark:text-cpu-soft";

  let ringCls = isYou
    ? "ring-1 ring-indigo-500/25 dark:ring-you/35"
    : "ring-1 ring-rose-500/25 dark:ring-cpu/35";

  if (!animating && isMatchedOut) {
    ringCls = "ring-2 ring-rose-500 shadow-lg shadow-rose-500/20";
  } else if (!animating && isScoringSide && runsScored >= 4) {
    ringCls = isYou
      ? "ring-2 ring-indigo-500 shadow-lg shadow-indigo-500/20"
      : "ring-2 ring-rose-500 shadow-lg shadow-rose-500/20";
  }

  return (
    <div className="relative z-10 flex flex-col items-center gap-3">
      <RollingText
        as="div"
        text={label}
        className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-center ${labelCls}`}
      />

      <div className="h-36 sm:h-44 flex flex-col items-center justify-end">
        <div className={mirror ? "-scale-x-100" : ""}>
          <div
            key={animating ? `throw-${bobKey}` : `reveal-${revealKey}`}
            className={animating ? "hand-throw" : "hand-reveal"}
          >
            <div
              className={`w-26 h-26 sm:w-33 sm:h-33 rounded-2xl bg-white p-1.5 shadow-card overflow-hidden transition-shadow duration-300 ${ringCls} ${
                mirror ? "rotate-2" : "-rotate-2"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                draggable="false"
                className="w-full h-full object-cover rounded-xl pointer-events-none select-none"
              />
            </div>
          </div>
        </div>

        {/* Ground shadow synced to hand throw */}
        <div
          key={animating ? `sh-${bobKey}` : `sh-idle-${revealKey}`}
          aria-hidden="true"
          className={`mt-2.5 h-2 w-16 sm:w-20 rounded-full bg-slate-900/12 blur-[3px] dark:bg-black/45 transition-opacity ${
            animating ? "hand-shadow-bob" : "opacity-75"
          }`}
        />
      </div>

      {/* Number readout badge */}
      <div
        className={`inline-flex items-center justify-center min-w-11 h-8 px-3 rounded-full glass-pill text-lg sm:text-xl font-bold tabular-nums transition-colors duration-200 ${labelCls}`}
      >
        {animating ? (
          <span className="text-sm tracking-widest opacity-65 animate-pulse">&bull;&bull;</span>
        ) : (
          <RollingValue value={num} />
        )}
      </div>
    </div>
  );
}

export default function Arena({
  playerLabel,
  cpuLabel,
  playerHandSrc,
  cpuHandSrc,
  playerNum,
  cpuNum,
  animating,
  bobKey,
  revealKey,
  chip,
  outcome,
  role,
  msg,
}) {
  const isMatchedOut = outcome?.type === "out";
  const runsScored = outcome?.type === "runs" ? outcome.runs : 0;

  return (
    <section
      className={`relative rounded-3xl glass-card pt-12 pb-4 px-5 sm:px-8 overflow-hidden transition-all duration-300 ${
        !animating && isMatchedOut ? "ring-1 ring-rose-500/40" : ""
      }`}
      aria-label="Arena"
    >
      {/* Subtle dual-court ambient lighting */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-16 -left-16 h-48 w-48 rounded-full bg-indigo-500/8 blur-3xl dark:bg-you/12" />
        <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-rose-500/8 blur-3xl dark:bg-cpu/12" />
      </div>

      {/* Top Status Chip */}
      <div className="absolute left-1/2 top-3.5 -translate-x-1/2 z-20">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest rounded-full px-3 py-1 border transition-colors duration-300 whitespace-nowrap ${
            CHIP_STYLES[chip.style] || CHIP_STYLES.idle
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${DOT_STYLES[chip.style] || DOT_STYLES.idle}`} />
          <RollingText text={chip.text} />
        </span>
      </div>

      {/* Center divider line */}
      <div
        className="absolute left-1/2 top-12 bottom-16 w-px bg-gradient-to-b from-transparent via-slate-200/90 to-transparent pointer-events-none dark:via-white/10"
        aria-hidden="true"
      />

      {/* Center Clash / Outcome Callout */}
      <OutcomeBadge animating={animating} outcome={outcome} revealKey={revealKey} />

      <div className="grid grid-cols-2 gap-4 sm:gap-6 items-end">
        <HandSide
          label={playerLabel}
          side="you"
          src={playerHandSrc}
          alt="Your hand"
          num={playerNum}
          animating={animating}
          bobKey={bobKey}
          revealKey={revealKey}
          mirror={false}
          isMatchedOut={isMatchedOut}
          isScoringSide={role === "bat"}
          runsScored={runsScored}
        />

        <HandSide
          label={cpuLabel}
          side="cpu"
          src={cpuHandSrc}
          alt="Computer's hand"
          num={cpuNum}
          animating={animating}
          bobKey={bobKey}
          revealKey={revealKey}
          mirror
          isMatchedOut={isMatchedOut}
          isScoringSide={role === "bowl"}
          runsScored={runsScored}
        />
      </div>

      {/* Integrated Lower-Third Commentary Ticker */}
      {msg && (
        <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-200/80 dark:border-white/8 flex items-center justify-center">
          <RollingText
            as="p"
            role="status"
            aria-live="polite"
            text={msg}
            className="text-center text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 min-h-[1.35rem]"
          />
        </div>
      )}
    </section>
  );
}
