"use client";

import { useState } from "react";
import { IMAGE_MAP } from "@/lib/images";
import { DIFFICULTIES, DIFFICULTY_INFO } from "@/lib/cpu";
import { GlidingTabs, RollingText } from "@/components/MotionPrimitives";

function ZapIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 5h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22m7-7.34V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M9 2v6a3 3 0 0 0 6 0V2" />
    </svg>
  );
}

const STEPS = [
  { n: "1", title: "Throw a number", desc: "Pick 0–6 via keypad or keys. The CPU reads patterns to guess yours." },
  { n: "2", title: "Hands clash", desc: "Both hands throw on a two-beat rhythm and snap open together." },
  { n: "3", title: "Match means out", desc: "Same number takes a wicket. Different numbers add to the batter's total." },
];

const DIFFICULTY_OPTIONS = DIFFICULTIES.map((d) => ({
  value: d,
  label: DIFFICULTY_INFO[d].label,
}));

const OVERS_OPTIONS = [
  { value: 2, label: "2" },
  { value: 5, label: "5" },
  { value: 10, label: "10" },
  { value: "unlimited", label: "∞" },
];

const OVERS_INFO = {
  2: "12 balls per side · quick sprint",
  5: "30 balls per side · balanced duel",
  10: "60 balls per side · tactical test",
  unlimited: "No ball limit · play until bowled out",
};

export default function MenuScreen({
  bestScore,
  difficulty,
  onDifficultyChange,
  oversLimit,
  onOversChange,
  onStart,
}) {
  const [leftHand, setLeftHand] = useState(6);
  const [rightHand, setRightHand] = useState(4);

  const cycleLeft = () => setLeftHand((v) => (v + 1) % 7);
  const cycleRight = () => setRightHand((v) => (v + 5) % 7);

  const oversBadge =
    oversLimit === "unlimited" ? "Unlimited Overs" : `${oversLimit} Overs`;
  const diffBadge = DIFFICULTY_INFO[difficulty]?.label ?? "Medium";

  const modes = [
    {
      id: "quick",
      title: "Quick Bat",
      tag: `Endless · ${diffBadge}`,
      desc: "One solo batting innings with no ball limit. Pile on runs and chase a new personal best before the CPU reads your hand.",
      icon: <ZapIcon />,
      accentBorder: "hover:border-you/45 dark:hover:border-you/50",
      iconWrap: "bg-indigo-500/10 text-you dark:bg-you/20 dark:text-you-soft",
      ctaCls: "btn-primary-lumen",
      cta: "Start Batting",
    },
    {
      id: "match",
      title: "Full Match",
      tag: `Toss · ${oversBadge}`,
      desc: "Call the coin toss, bat or bowl across two full innings, and outthink the CPU to set or chase down the target.",
      icon: <TrophyIcon />,
      accentBorder: "hover:border-cpu/45 dark:hover:border-cpu/50",
      iconWrap: "bg-rose-500/10 text-cpu dark:bg-cpu/20 dark:text-cpu-soft",
      ctaCls: "btn-rose-lumen",
      cta: "Play The Toss",
    },
  ];

  return (
    <div className="flex flex-col gap-4 animate-stage-in">
      {/* Hero */}
      <section className="relative w-full rounded-3xl glass-card px-6 py-9 sm:px-10 sm:py-10 overflow-hidden text-center">
        {/* Soft ambient blobs */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-20 -left-16 h-60 w-60 rounded-full bg-indigo-500/12 blur-3xl dark:bg-you/15" />
          <div className="absolute -bottom-20 -right-16 h-60 w-60 rounded-full bg-rose-500/12 blur-3xl dark:bg-cpu/15" />
        </div>

        {/* Interactive Hand Duel Preview */}
        <div className="relative flex items-center justify-center gap-4 sm:gap-7 mb-6">
          <button
            type="button"
            onClick={cycleLeft}
            title="Tap to cycle hand sign"
            aria-label={`Preview player hand showing ${leftHand}. Click to change.`}
            className="group relative floaty-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 rounded-2xl active:scale-95 transition-transform"
          >
            <div className="w-20 h-20 sm:w-26 sm:h-26 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-indigo-500/25 overflow-hidden transition-shadow group-hover:ring-indigo-500/50 dark:ring-you/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMAGE_MAP[leftHand]}
                alt=""
                draggable="false"
                className="w-full h-full object-cover rounded-xl select-none"
              />
            </div>
            <span className="absolute -bottom-2 -right-1.5 inline-flex items-center justify-center h-6 min-w-6 px-1.5 rounded-full bg-you text-[11px] font-bold text-white tabular-nums shadow-sm">
              {leftHand}
            </span>
          </button>

          <div className="flex flex-col items-center gap-1 select-none" aria-hidden="true">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 glass-pill rounded-full px-3 py-1 dark:text-slate-300">
              VS
            </span>
          </div>

          <button
            type="button"
            onClick={cycleRight}
            title="Tap to cycle hand sign"
            aria-label={`Preview CPU hand showing ${rightHand}. Click to change.`}
            className="group relative floaty-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cpu/50 rounded-2xl active:scale-95 transition-transform"
          >
            <div className="w-20 h-20 sm:w-26 sm:h-26 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-rose-500/25 overflow-hidden transition-shadow group-hover:ring-rose-500/50 dark:ring-cpu/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMAGE_MAP[rightHand]}
                alt=""
                draggable="false"
                className="w-full h-full object-cover rounded-xl scale-x-[-1] select-none"
              />
            </div>
            <span className="absolute -bottom-2 -left-1.5 inline-flex items-center justify-center h-6 min-w-6 px-1.5 rounded-full bg-cpu text-[11px] font-bold text-white tabular-nums shadow-sm">
              {rightHand}
            </span>
          </button>
        </div>

        <h2 className="relative text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Beat the CPU at its own game
        </h2>
        <p className="relative mt-2 max-w-md mx-auto text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          The classic hand-cricket duel, refined. Outsmart the computer ball by ball &mdash; just don&apos;t let it read your palm.
        </p>

        {bestScore > 0 && (
          <div className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-amber-50/90 border border-amber-200/90 px-4 py-1.5 text-xs font-semibold text-amber-700 shadow-xs dark:bg-amber-500/12 dark:border-amber-400/25 dark:text-amber-300">
            <svg className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 14.24l-4.8 2.52.92-5.34L4.24 7.64l5.36-.78L12 2z" />
            </svg>
            <span className="tabular-nums">Personal best: {bestScore} runs</span>
          </div>
        )}
      </section>

      {/* Match Settings Grid: CPU Difficulty + Match Overs with Lumen Gliding Tracks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <section
          aria-label="CPU difficulty"
          className="flex flex-col justify-between gap-2.5 rounded-2xl glass-card px-5 py-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              CPU Difficulty
            </span>
            <span className="text-[11px] font-semibold text-you dark:text-you-soft capitalize">
              {DIFFICULTY_INFO[difficulty].label}
            </span>
          </div>
          <GlidingTabs
            ariaLabel="Select CPU difficulty"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={onDifficultyChange}
          />
          <RollingText
            as="p"
            text={DIFFICULTY_INFO[difficulty].desc}
            className="text-xs text-slate-500 dark:text-slate-400 min-h-[2rem] leading-snug flex items-center"
          />
        </section>

        <section
          aria-label="Match overs"
          className="flex flex-col justify-between gap-2.5 rounded-2xl glass-card px-5 py-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Match Overs
            </span>
            <span className="text-[11px] font-semibold text-you dark:text-you-soft tabular-nums">
              {oversLimit === "unlimited" ? "Endless" : `${oversLimit * 6} balls`}
            </span>
          </div>
          <GlidingTabs
            ariaLabel="Select match overs"
            options={OVERS_OPTIONS}
            value={oversLimit}
            onChange={onOversChange}
          />
          <RollingText
            as="p"
            text={OVERS_INFO[oversLimit]}
            className="text-xs text-slate-500 dark:text-slate-400 min-h-[2rem] leading-snug flex items-center"
          />
        </section>
      </div>

      {/* Game Modes */}
      <section aria-label="Choose a game mode" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onStart(m.id)}
            className={`group text-left flex flex-col rounded-2xl glass-card p-5 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,0.8,0.2,1)] hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 active:scale-[0.975] ${m.accentBorder}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex items-center justify-center h-10 w-10 rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.22,0.8,0.2,1)] group-hover:scale-105 ${m.iconWrap}`}>
                {m.icon}
              </span>
              <RollingText
                text={m.tag}
                className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 glass-pill rounded-full px-2.5 py-1 dark:text-slate-300"
              />
            </div>

            <div className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {m.title}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400 flex-1">
              {m.desc}
            </p>

            <div className="mt-5">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${m.ctaCls}`}>
                {m.cta}
                <svg
                  className="w-3.5 h-3.5 transition-transform duration-250 ease-[cubic-bezier(0.22,0.8,0.2,1)] group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </span>
            </div>
          </button>
        ))}
      </section>

      {/* How to play */}
      <section aria-label="How to play" className="rounded-2xl glass-card p-5">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3.5">
          How to play
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STEPS.map((s) => (
            <li key={s.n} className="flex sm:flex-col gap-3">
              <span className="shrink-0 inline-flex items-center justify-center h-7 w-7 rounded-full glass-pill text-xs font-bold text-you dark:text-you-soft">
                {s.n}
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{s.title}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
