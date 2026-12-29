"use client";

import { useState } from "react";
import { IMAGE_MAP } from "@/lib/images";
import { DIFFICULTIES, DIFFICULTY_INFO } from "@/lib/cpu";
import { GlidingTabs, RollingText, RollingValue } from "@/components/MotionPrimitives";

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
  { n: "1", title: "Throw 0–6", desc: "Pick via keypad or number keys while the CPU locks its secret sign." },
  { n: "2", title: "Two-beat clash", desc: "Both hands throw on rhythm and snap open simultaneously." },
  { n: "3", title: "Match = Wicket", desc: "Equal numbers take a wicket; different numbers score runs." },
];

const DIFFICULTY_OPTIONS = DIFFICULTIES.map((d) => ({
  value: d,
  label: DIFFICULTY_INFO[d].label,
}));

const DIFFICULTY_LEVEL = { easy: 1, medium: 2, hard: 3 };

const OVERS_OPTIONS = [
  { value: 2, label: "2 Ov" },
  { value: 5, label: "5 Ov" },
  { value: 10, label: "10 Ov" },
  { value: "unlimited", label: "∞" },
];

const OVERS_INFO = {
  2: "12 balls per innings · high-tempo sprint",
  5: "30 balls per innings · balanced duel",
  10: "60 balls per innings · deep tactical battle",
  unlimited: "No ball cap · play until bowled out",
};

export default function MenuScreen({
  bestScore,
  wins,
  matchesPlayed,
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
  const aiBars = DIFFICULTY_LEVEL[difficulty] ?? 2;

  const modes = [
    {
      id: "quick",
      title: "Quick Bat",
      tag: `Endless · ${diffBadge}`,
      desc: "One solo batting innings with no ball limit. Pile on boundaries and set a new high score before the CPU reads your palm.",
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
      desc: "Call the coin toss, bat and bowl across two innings, and outthink the CPU's pattern memory to win the match.",
      icon: <TrophyIcon />,
      accentBorder: "hover:border-cpu/45 dark:hover:border-cpu/50",
      iconWrap: "bg-rose-500/10 text-cpu dark:bg-cpu/20 dark:text-cpu-soft",
      ctaCls: "btn-rose-lumen",
      cta: "Play The Toss",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch animate-stage-in">
      {/* LEFT BENTO REALM (7 cols): Hero Banner + Primary Mode Cards */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Horizontal Widescreen Hero Tile */}
        <section className="relative rounded-3xl glass-card p-6 sm:p-7 overflow-hidden">
          {/* Ambient lighting */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-20 -left-16 h-60 w-60 rounded-full bg-indigo-500/12 blur-3xl dark:bg-you/15" />
            <div className="absolute -bottom-20 -right-16 h-60 w-60 rounded-full bg-rose-500/12 blur-3xl dark:bg-cpu/15" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
            {/* Copy + Career Pods */}
            <div className="flex-1 text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-you dark:text-you-soft">
                Tactical Hand Duel
              </span>
              <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
                Beat the CPU at its own game
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400 max-w-md">
                Outsmart the computer ball by ball. Mix up your throws so its pattern engine never reads your hand.
              </p>

              {/* Career Telemetry Strip */}
              <div className="mt-5 grid grid-cols-3 gap-2 max-w-sm mx-auto sm:mx-0">
                <div className="rounded-2xl glass-pill px-3 py-2 text-left">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Best Run
                  </div>
                  <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                    <RollingValue value={bestScore} />
                  </div>
                </div>
                <div className="rounded-2xl glass-pill px-3 py-2 text-left">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Wins
                  </div>
                  <div className="mt-0.5 text-lg font-bold tabular-nums text-you dark:text-you-soft">
                    <RollingValue value={wins} />
                  </div>
                </div>
                <div className="rounded-2xl glass-pill px-3 py-2 text-left">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Played
                  </div>
                  <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                    <RollingValue value={matchesPlayed} />
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Hand Duel Toy */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={cycleLeft}
                  title="Tap to cycle hand sign"
                  aria-label={`Preview player hand showing ${leftHand}. Click to change.`}
                  className="group relative floaty-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 rounded-2xl active:scale-95 transition-transform"
                >
                  <div className="w-20 h-20 sm:w-23 sm:h-23 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-indigo-500/25 overflow-hidden transition-shadow group-hover:ring-indigo-500/55 dark:ring-you/40">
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

                <span
                  aria-hidden="true"
                  className="text-[10px] font-bold uppercase tracking-widest text-slate-400 glass-pill rounded-full px-2.5 py-1 dark:text-slate-300 select-none"
                >
                  VS
                </span>

                <button
                  type="button"
                  onClick={cycleRight}
                  title="Tap to cycle hand sign"
                  aria-label={`Preview CPU hand showing ${rightHand}. Click to change.`}
                  className="group relative floaty-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cpu/50 rounded-2xl active:scale-95 transition-transform"
                >
                  <div className="w-20 h-20 sm:w-23 sm:h-23 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-rose-500/25 overflow-hidden transition-shadow group-hover:ring-rose-500/55 dark:ring-cpu/40">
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
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                Tap hands to preview signs
              </span>
            </div>
          </div>
        </section>

        {/* Primary Action Tiles: Quick Bat & Full Match */}
        <section
          aria-label="Choose a game mode"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1"
        >
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onStart(m.id)}
              className={`group text-left flex flex-col justify-between rounded-3xl glass-card p-6 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,0.8,0.2,1)] hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 active:scale-[0.98] ${m.accentBorder}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center justify-center h-11 w-11 rounded-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,0.8,0.2,1)] group-hover:scale-105 ${m.iconWrap}`}
                  >
                    {m.icon}
                  </span>
                  <RollingText
                    text={m.tag}
                    className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 glass-pill rounded-full px-2.5 py-1 dark:text-slate-300"
                  />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  {m.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {m.desc}
                </p>
              </div>

              <div className="mt-6">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${m.ctaCls}`}
                >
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
      </div>

      {/* RIGHT BENTO REALM (5 cols): Unified Match Setup Deck + Tactical Rules */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Unified Match Setup Card */}
        <section
          aria-label="Match configuration"
          className="rounded-3xl glass-card p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Match Setup
            </h2>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Auto-saved
            </span>
          </div>

          {/* CPU Difficulty */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                CPU Pattern AI
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-you dark:text-you-soft">
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                  {[1, 2, 3].map((lvl) => (
                    <span
                      key={lvl}
                      style={{ height: `${lvl * 4}px` }}
                      className={`w-1 rounded-full transition-colors duration-300 ${
                        lvl <= aiBars
                          ? "bg-you dark:bg-you-soft"
                          : "bg-slate-300 dark:bg-white/15"
                      }`}
                    />
                  ))}
                </span>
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
              className="text-xs text-slate-500 dark:text-slate-400 min-h-[1.25rem]"
            />
          </div>

          <div className="h-px bg-slate-200/80 dark:bg-white/8" aria-hidden="true" />

          {/* Match Overs */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Full Match Length
              </span>
              <span className="text-[11px] font-semibold text-you dark:text-you-soft tabular-nums">
                {oversLimit === "unlimited" ? "Unlimited" : `${oversLimit * 6} balls / side`}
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
              className="text-xs text-slate-500 dark:text-slate-400 min-h-[1.25rem]"
            />
          </div>
        </section>

        {/* Field Guide & Keyboard Controls */}
        <section
          aria-label="How to play"
          className="rounded-3xl glass-card p-6 flex flex-col justify-between gap-5 flex-1"
        >
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3.5">
              How It Works
            </h2>
            <ol className="flex flex-col gap-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex items-start gap-3">
                  <span className="shrink-0 mt-0.5 inline-flex items-center justify-center h-6 w-6 rounded-full glass-pill text-[11px] font-bold text-you dark:text-you-soft">
                    {s.n}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {s.title}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {s.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Keyboard Shortcut Legend */}
          <div className="pt-3.5 border-t border-slate-200/80 dark:border-white/8 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-md glass-pill px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                0–6
              </kbd>
              Throw
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-md glass-pill px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                R
              </kbd>
              Lobby
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-md glass-pill px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                T
              </kbd>
              Theme
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
