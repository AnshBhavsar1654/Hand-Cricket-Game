"use client";

const CHOICE_BTN =
  "group inline-flex items-center justify-center gap-2.5 rounded-full glass-card px-5 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer transition-all duration-250 ease-[cubic-bezier(0.22,0.8,0.2,1)] hover:-translate-y-0.5 hover:text-you focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 active:scale-95 dark:text-slate-200 dark:hover:text-you-soft";

export default function Toss({ stage, coin, calledSide, flipKey, onCall, onChoose }) {
  const isIdle = stage === "call";
  const landClass = !isIdle && coin ? `coin-land-${coin}` : "";
  const shadowClass = stage === "flipping" ? "shadow-flip" : "";

  return (
    <section
      className="flex flex-col items-center gap-6 rounded-3xl glass-card p-8 sm:p-10 overflow-hidden relative animate-stage-in"
      aria-label="The toss"
    >
      {/* Soft ambient glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-14 left-1/2 -translate-x-1/2 h-56 w-56 rounded-full bg-amber-400/12 blur-3xl dark:bg-amber-400/15" />
      </div>

      {/* Coin */}
      <div className="relative flex flex-col items-center pt-1">
        <div className="coin-scene">
          <div
            key={isIdle ? "idle" : `flip-${flipKey}`}
            className={`coin ${isIdle ? "coin-idle" : landClass}`}
          >
            <div className="coin-face coin-heads">H</div>
            <div className="coin-face coin-tails">T</div>
          </div>
        </div>
        <div className="coin-shadow-wrap">
          <div className={`coin-shadow ${shadowClass}`} />
        </div>
      </div>

      {/* Call phase */}
      {stage === "call" && (
        <div className="flex flex-col items-center gap-3.5 w-full animate-rise">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Call it in the air
          </p>
          <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
            <button type="button" onClick={() => onCall("heads")} className={CHOICE_BTN}>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-400/25 border border-amber-500/40 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
                H
              </span>
              Heads
            </button>
            <button type="button" onClick={() => onCall("tails")} className={CHOICE_BTN}>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-400/20 border border-slate-400/40 text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                T
              </span>
              Tails
            </button>
          </div>
        </div>
      )}

      {/* Spinning */}
      {stage === "flipping" && (
        <div className="flex flex-col items-center gap-1.5 min-h-[4.25rem] justify-center animate-rise">
          {calledSide && (
            <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
              Called {calledSide}
            </span>
          )}
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Spinning in the air&hellip;
          </p>
        </div>
      )}

      {/* Won the toss — choose */}
      {stage === "choice" && (
        <div className="flex flex-col items-center gap-3.5 w-full animate-pop-in">
          <p className="text-sm font-semibold text-you dark:text-you-soft capitalize">
            {coin}! You won the toss &mdash; choose your role:
          </p>
          <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
            <button
              type="button"
              onClick={() => onChoose("bat")}
              className="rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer btn-primary-lumen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50"
            >
              Bat First
            </button>
            <button
              type="button"
              onClick={() => onChoose("bowl")}
              className={CHOICE_BTN}
            >
              Bowl First
            </button>
          </div>
        </div>
      )}

      {/* CPU decides */}
      {stage === "done" && (
        <div className="flex flex-col items-center justify-center min-h-[4.25rem] animate-pop-in">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize">
            Landed on <span className="text-amber-600 dark:text-amber-400">{coin}</span> &mdash; preparing innings&hellip;
          </p>
        </div>
      )}
    </section>
  );
}
