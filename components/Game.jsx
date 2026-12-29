"use client";

import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import StatsBar from "@/components/StatsBar";
import Arena from "@/components/Arena";
import HistoryStrip from "@/components/HistoryStrip";
import MenuScreen from "@/components/MenuScreen";
import NumberPad from "@/components/NumberPad";
import ResultOverlay from "@/components/ResultOverlay";
import Confetti from "@/components/Confetti";
import Toss from "@/components/Toss";
import { RollingText } from "@/components/MotionPrimitives";
import { IMAGE_MAP } from "@/lib/images";
import { getCpuChoice, DIFFICULTIES } from "@/lib/cpu";

const initialState = {
  mode: null, // 'quick' | 'match'
  phase: "menu", // menu | toss | playing | break | over
  role: "bat", // bat | bowl
  nextRole: "bowl", // used during innings break
  innings: 1,
  score: 0,
  cpuScore: 0,
  target: 0,
  ball: 0,
  ballSeq: 0,
  history: [],
  bestScore: 0,
  lastBall: { text: "\u2013", cls: "text-slate-400 dark:text-slate-500" },
  msg: "Choose a game mode to get started.",
  subtitle: "Match the computer's number and you're out.",
  chip: { text: "Ready", style: "idle" },
  playerLabel: "You \u00b7 Batting",
  cpuLabel: "CPU \u00b7 Bowling",
  playerHandValue: 0,
  cpuHandValue: 0,
  playerNumShown: "\u2013",
  cpuNumShown: "\u2013",
  activeChoice: null,
  outcome: null,
  bobKey: 0,
  revealKey: 0,
  isAnimating: false,
  shaking: false,
  result: null, // { outcome, title, sub }
  confettiKey: 0,
  tossStage: "call", // call | flipping | choice | done
  tossCoin: null, // null | 'heads' | 'tails'
  tossCalledSide: null,
  tossFlipKey: 0,
  difficulty: "medium", // easy | medium | hard
  oversLimit: "unlimited", // 'unlimited' | 2 | 5 | 10
  playerPicks: [], // every number the human has played (CPU pattern memory)
};

export default function Game() {
  const [state, setState] = useState(initialState);
  const ref = useRef(state);
  const timerRef = useRef(null);

  const patch = (p) => {
    ref.current = { ...ref.current, ...p };
    setState(ref.current);
  };

  const later = (fn, ms) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(fn, ms);
  };

  useEffect(() => {
    const savedDiff = localStorage.getItem("hc-difficulty");
    const savedOvers = localStorage.getItem("hc-overs");
    const validOvers = ["unlimited", 2, 5, 10];
    patch({
      bestScore: Number(localStorage.getItem("bestScore") || 0),
      ...(DIFFICULTIES.includes(savedDiff) ? { difficulty: savedDiff } : {}),
      ...(validOvers.includes(Number(savedOvers)) || savedOvers === "unlimited"
        ? { oversLimit: savedOvers === "unlimited" ? "unlimited" : Number(savedOvers) }
        : {}),
    });
    return () => clearTimeout(timerRef.current);
  }, []);

  const setDifficulty = (difficulty) => {
    localStorage.setItem("hc-difficulty", difficulty);
    patch({ difficulty });
  };

  const setOvers = (oversLimit) => {
    localStorage.setItem("hc-overs", String(oversLimit));
    patch({ oversLimit });
  };

  /* ---------- Flow ---------- */

  const goToMenu = () => {
    clearTimeout(timerRef.current);
    patch({
      mode: null,
      phase: "menu",
      innings: 1,
      score: 0,
      cpuScore: 0,
      target: 0,
      ball: 0,
      history: [],
      isAnimating: false,
      shaking: false,
      result: null,
      activeChoice: null,
      outcome: null,
      playerPicks: [],
      lastBall: { text: "\u2013", cls: "text-slate-400 dark:text-slate-500" },
      msg: "Choose a game mode to get started.",
      subtitle: "Match the computer's number and you're out.",
      chip: { text: "Ready", style: "idle" },
      playerLabel: "You \u00b7 Batting",
      cpuLabel: "CPU \u00b7 Bowling",
      playerHandValue: 0,
      cpuHandValue: 0,
      playerNumShown: "\u2013",
      cpuNumShown: "\u2013",
      revealKey: ref.current.revealKey + 1,
    });
  };

  const beginInnings = (role) => {
    clearTimeout(timerRef.current);
    const s = ref.current;
    patch({
      phase: "playing",
      role,
      ball: 0,
      history: [],
      score: role === "bat" ? 0 : s.score,
      cpuScore: role === "bowl" ? 0 : s.cpuScore,
      isAnimating: false,
      shaking: false,
      result: null,
      activeChoice: null,
      outcome: null,
      lastBall: { text: "\u2013", cls: "text-slate-400 dark:text-slate-500" },
      playerHandValue: 0,
      cpuHandValue: 0,
      playerNumShown: "\u2013",
      cpuNumShown: "\u2013",
      revealKey: ref.current.revealKey + 1,
      playerLabel:
        s.mode === "match"
          ? role === "bat"
            ? "You \u00b7 Batting"
            : "You \u00b7 Bowling"
          : "You \u00b7 Batting",
      cpuLabel:
        s.mode === "match"
          ? role === "bat"
            ? "CPU \u00b7 Bowling"
            : "CPU \u00b7 Batting"
          : "CPU \u00b7 Bowling",
    });

    if (ref.current.innings === 2) {
      if (role === "bowl") {
        patch({
          msg: `Defend your total! Bowl the CPU out before it reaches ${ref.current.target}.`,
          subtitle: `Innings 2 \u2014 CPU needs ${ref.current.target} to win.`,
          chip: { text: "Bowling \u00b7 Ball 1", style: "playing" },
        });
      } else {
        patch({
          msg: `Chase is on! Score ${ref.current.target} runs before getting out.`,
          subtitle: `Innings 2 \u2014 You need ${ref.current.target} to win.`,
          chip: { text: "Batting \u00b7 Ball 1", style: "playing" },
        });
      }
    } else if (role === "bat") {
      const oversHint =
        s.oversLimit !== "unlimited"
          ? ` You have ${s.oversLimit * 6} balls (${s.oversLimit} overs).`
          : "";
      patch({
        msg: `Pick a number to begin your innings.${oversHint}`,
        subtitle:
          s.mode === "match"
            ? "Innings 1 \u2014 you're batting first."
            : "Match the computer's number and you're out.",
        chip: { text: "Batting \u00b7 Ball 1", style: "playing" },
      });
    } else {
      const oversHint =
        s.oversLimit !== "unlimited"
          ? ` CPU has ${s.oversLimit * 6} balls (${s.oversLimit} overs).`
          : "";
      patch({
        msg: `You're bowling first. Match the CPU's number to take a wicket!${oversHint}`,
        subtitle: "Innings 1 \u2014 the CPU is batting.",
        chip: { text: "Bowling \u00b7 Ball 1", style: "playing" },
      });
    }
  };

  const enterInningsBreak = ({ target, nextRole, msg, subtitle }) => {
    patch({
      phase: "break",
      target,
      nextRole,
      chip: { text: "Innings Break", style: "idle" },
      msg,
      subtitle,
    });
    later(() => {
      patch({ innings: 2, shaking: false });
      beginInnings(nextRole);
    }, 2600);
  };

  const skipInningsBreak = () => {
    if (ref.current.phase !== "break") return;
    clearTimeout(timerRef.current);
    const nextRole = ref.current.nextRole;
    patch({ innings: 2, shaking: false });
    beginInnings(nextRole);
  };

  const startGame = (mode) => {
    clearTimeout(timerRef.current);
    if (mode === "match") {
      startToss();
    } else {
      patch({ mode, innings: 1, playerPicks: [] });
      beginInnings("bat");
    }
  };

  /* ---------- Toss ---------- */

  const startToss = () => {
    patch({
      mode: "match",
      phase: "toss",
      innings: 1,
      score: 0,
      cpuScore: 0,
      target: 0,
      ball: 0,
      history: [],
      result: null,
      isAnimating: false,
      shaking: false,
      activeChoice: null,
      outcome: null,
      playerPicks: [],
      lastBall: { text: "\u2013", cls: "text-slate-400 dark:text-slate-500" },
      tossStage: "call",
      tossCoin: null,
      tossCalledSide: null,
      playerHandValue: 0,
      cpuHandValue: 0,
      playerNumShown: "\u2013",
      cpuNumShown: "\u2013",
      revealKey: ref.current.revealKey + 1,
      playerLabel: "You",
      cpuLabel: "CPU",
      msg: "Call it in the air!",
      subtitle: "Full Match \u2014 the toss decides who bats or bowls first.",
      chip: { text: "The Toss", style: "idle" },
    });
  };

  const callToss = (side) => {
    const coin = Math.random() < 0.5 ? "heads" : "tails";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    patch({
      tossCoin: coin,
      tossCalledSide: side,
      tossStage: "flipping",
      tossFlipKey: ref.current.tossFlipKey + 1,
      chip: { text: "Flipping\u2026", style: "idle" },
      msg: `You called ${side}. The coin is in the air\u2026`,
    });

    later(() => {
      if (coin === side) {
        patch({
          tossStage: "choice",
          chip: { text: "You Won The Toss", style: "playing" },
          msg: `${coin === "heads" ? "Heads" : "Tails"}! You won the toss.`,
        });
      } else {
        const cpuChoice = Math.random() < 0.5 ? "bat" : "bowl";
        patch({
          tossStage: "done",
          msg: `${coin === "heads" ? "Heads" : "Tails"}. CPU won the toss and chose to ${cpuChoice} first.`,
        });
        later(() => {
          ref.current.innings = 1;
          beginInnings(cpuChoice === "bat" ? "bowl" : "bat");
        }, reduced ? 700 : 1850);
      }
    }, reduced ? 250 : 1950);
  };

  const chooseToss = (choice) => {
    patch({
      tossStage: "done",
      msg: `You won the toss and chose to ${choice} first.`,
    });
    later(() => {
      ref.current.innings = 1;
      beginInnings(choice);
    }, 650);
  };

  /* ---------- Out handling ---------- */

  const handleOutBatting = () => {
    const s = ref.current;
    patch({
      chip: { text: "Out", style: "out" },
      shaking: true,
      lastBall: { text: "OUT", cls: "text-cpu" },
      outcome: { type: "out", label: "Matched \u00b7 OUT!" },
    });

    if (s.mode === "quick") {
      patch({
        msg: `Out! You scored ${s.score}. Resetting pitch for a new run\u2026`,
      });
      later(() => {
        patch({ shaking: false, playerPicks: [] });
        beginInnings("bat");
      }, 2000);
      return;
    }

    if (s.innings === 1) {
      const target = s.score + 1;
      const oversMsg =
        s.oversLimit !== "unlimited" ? ` (${s.oversLimit} overs)` : "";
      enterInningsBreak({
        target,
        nextRole: "bowl",
        msg: `Innings over! You scored ${s.score}${oversMsg}. The CPU needs ${target} to win.`,
        subtitle: "Innings break \u2014 you're bowling next.",
      });
      return;
    }

    /* Innings 2 chase ended with a wicket */
    if (s.score === s.cpuScore) {
      later(() => showResult("tie"), 900);
    } else {
      patch({ msg: `All out! You fell ${ref.current.target - s.score} short.` });
      later(() => showResult("loss"), 950);
    }
  };

  const finishMatchAfterCpuOut = () => {
    const s = ref.current;
    if (s.cpuScore > s.score) showResult("loss");
    else if (s.cpuScore === s.score) showResult("tie");
    else showResult("win");
  };

  const showResult = (outcome) => {
    const s = ref.current;
    let title, sub;
    if (outcome === "win") {
      title = "Victory!";
      if (s.role === "bowl") {
        const margin = s.score - s.cpuScore;
        sub = `The CPU was held to ${s.cpuScore} \u2014 you win by ${margin} run${margin === 1 ? "" : "s"}.`;
      } else {
        sub = `You chased down ${s.target} in ${s.ball} ball${s.ball === 1 ? "" : "s"}. Clinical finish!`;
      }
    } else if (outcome === "loss") {
      title = "Defeat";
      if (s.role === "bat" && s.innings === 2) {
        sub = `You fell ${s.target - s.score} short \u2014 the CPU defended ${s.cpuScore}.`;
      } else if (s.oversLimit !== "unlimited") {
        const ballsLeft = Math.max(0, s.oversLimit * 6 - s.ball);
        sub =
          ballsLeft > 0
            ? `The CPU chased ${s.target} with ${ballsLeft} ball${ballsLeft === 1 ? "" : "s"} to spare.`
            : `The CPU chased ${s.target} on the final ball.`;
      } else {
        sub = `The CPU chased down ${s.target} in ${s.ball} ball${s.ball === 1 ? "" : "s"}.`;
      }
    } else {
      title = "It's a Tie!";
      sub = `Both sides finished deadlocked on ${s.score}. What are the odds?`;
    }

    patch({
      phase: "over",
      isAnimating: false,
      shaking: false,
      activeChoice: null,
      result: { outcome, title, sub },
      chip: {
        text: outcome === "win" ? "Victory" : outcome === "loss" ? "Defeat" : "Tie",
        style: outcome === "win" ? "playing" : "out",
      },
    });

    if (outcome === "win") {
      patch({ confettiKey: ref.current.confettiKey + 1 });
    }
  };

  /* ---------- Ball resolution ---------- */

  const buildRunLabel = (runs) => {
    if (runs === 6) return "SIX! +6";
    if (runs === 4) return "FOUR! +4";
    if (runs === 0) return "DOT \u00b7 0";
    return `+${runs} RUN${runs > 1 ? "S" : ""}`;
  };

  const resolveBall = (userChoice, cpuChoice) => {
    const s = ref.current;
    const out = userChoice === cpuChoice;
    const nextSeq = s.ballSeq + 1;
    const runsThisBall = s.role === "bat" ? userChoice : cpuChoice;

    const history = [...s.history, { id: nextSeq, runs: runsThisBall, out }];
    if (history.length > 8) history.shift();
    patch({ ball: s.ball + 1, ballSeq: nextSeq, history, activeChoice: null });

    const chipText = `${s.role === "bat" ? "Batting" : "Bowling"} \u00b7 Ball ${s.ball + 1}`;

    if (out && s.role === "bat") {
      handleOutBatting();
      return;
    }

    if (out && s.role === "bowl") {
      patch({
        chip: { text: "Wicket!", style: "out" },
        shaking: true,
        msg: "Howzat! You read the CPU and took the wicket.",
        outcome: { type: "out", label: "HOWZAT \u00b7 WICKET!" },
      });

      later(() => patch({ shaking: false }), 480);

      if (s.innings === 1) {
        const target = s.cpuScore + 1;
        enterInningsBreak({
          target,
          nextRole: "bat",
          msg: `CPU bowled out for ${s.cpuScore}. You need ${target} to win!`,
          subtitle: "Innings break \u2014 you're batting next.",
        });
      } else {
        later(finishMatchAfterCpuOut, 1350);
      }
      return;
    }

    if (s.role === "bat") {
      const outcomeObj = {
        type: "runs",
        runs: userChoice,
        label: buildRunLabel(userChoice),
      };
      if (userChoice > 0) {
        const score = s.score + userChoice;
        patch({
          score,
          outcome: outcomeObj,
          chip: { text: chipText, style: "playing" },
          msg:
            userChoice === 6
              ? `Massive Six! Score climbs to ${score}.`
              : userChoice === 4
                ? `Cracking Four! Score moves to ${score}.`
                : `${userChoice} run${userChoice > 1 ? "s" : ""} added. Score: ${score}`,
          lastBall: {
            text: `+${userChoice}`,
            cls:
              userChoice === 6
                ? "text-you dark:text-you-soft"
                : userChoice === 4
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-900 dark:text-white",
          },
        });
        updateBest(score);

        const prevScore = s.score;
        const hitMilestone =
          Math.floor(prevScore / 50) < Math.floor(score / 50);
        const hitBest = s.mode === "quick" && s.bestScore > 0 && prevScore <= s.bestScore && score > s.bestScore;
        if (hitMilestone || hitBest) {
          patch({ confettiKey: ref.current.confettiKey + 1 });
        }

        if (s.innings === 2 && score >= ref.current.target) {
          later(() => showResult("win"), 1050);
          return;
        }
      } else {
        patch({
          outcome: outcomeObj,
          chip: { text: chipText, style: "playing" },
          msg: "Dot ball \u2014 defended safely.",
          lastBall: { text: "0", cls: "text-slate-400 dark:text-slate-500" },
        });
      }
    } else {
      const cpuScore = s.cpuScore + cpuChoice;
      const hasTarget = s.innings === 2;
      patch({
        cpuScore,
        outcome: {
          type: "runs",
          runs: cpuChoice,
          label: cpuChoice > 0 ? `CPU +${cpuChoice}` : "DOT \u00b7 0",
        },
        chip: { text: chipText, style: "playing" },
        msg:
          cpuChoice > 0
            ? `The CPU takes ${cpuChoice} run${cpuChoice > 1 ? "s" : ""}. CPU: ${cpuScore}${hasTarget ? `/${ref.current.target}` : ""}`
            : `Tight delivery! Dot ball. CPU: ${cpuScore}${hasTarget ? `/${ref.current.target}` : ""}`,
      });

      if (hasTarget && cpuScore >= ref.current.target) {
        later(() => showResult("loss"), 1150);
        return;
      }
    }

    /* --- Overs exhaustion check (limited-overs matches only) --- */
    if (s.oversLimit !== "unlimited") {
      const maxBalls = s.oversLimit * 6;
      if (ref.current.ball >= maxBalls) {
        later(() => {
          const cur = ref.current;
          if (cur.phase !== "playing") return;

          if (cur.innings === 1) {
            if (cur.role === "bat") {
              const target = cur.score + 1;
              enterInningsBreak({
                target,
                nextRole: "bowl",
                msg: `Overs complete! You posted ${cur.score}. The CPU needs ${target} to win.`,
                subtitle: "Innings break \u2014 you're bowling next.",
              });
            } else {
              const target = cur.cpuScore + 1;
              enterInningsBreak({
                target,
                nextRole: "bat",
                msg: `Overs complete! CPU posted ${cur.cpuScore}. You need ${target} to win!`,
                subtitle: "Innings break \u2014 you're batting next.",
              });
            }
          } else {
            if (cur.role === "bat") {
              if (cur.score === cur.cpuScore) showResult("tie");
              else if (cur.score > cur.cpuScore) showResult("win");
              else {
                patch({ msg: `Overs up! You fell ${cur.target - cur.score} short.` });
                showResult("loss");
              }
            } else {
              if (cur.cpuScore === cur.score) showResult("tie");
              else if (cur.cpuScore > cur.score) showResult("loss");
              else showResult("win");
            }
          }
        }, 1200);
      }
    }
  };

  const updateBest = (score) => {
    const s = ref.current;
    if (s.mode === "quick" && score > s.bestScore) {
      localStorage.setItem("bestScore", String(score));
      patch({ bestScore: score });
    }
  };

  /* ---------- Play a ball ---------- */

  const playBall = (userChoice) => {
    const s = ref.current;
    if (s.phase !== "playing" || s.isAnimating) return;

    const cpuChoice = getCpuChoice(s.playerPicks, s.difficulty);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    patch({
      isAnimating: true,
      activeChoice: userChoice,
      bobKey: ref.current.bobKey + 1,
      playerHandValue: 0,
      cpuHandValue: 0,
      playerNumShown: "?",
      cpuNumShown: "?",
      playerPicks: [...s.playerPicks, userChoice],
      msg: "Hands up\u2026",
    });

    later(() => {
      patch({
        isAnimating: false,
        revealKey: ref.current.revealKey + 1,
        playerHandValue: userChoice,
        cpuHandValue: cpuChoice,
        playerNumShown: userChoice,
        cpuNumShown: cpuChoice,
      });
      resolveBall(userChoice, cpuChoice);
    }, reduced ? 120 : 800);
  };

  /* ---------- Keyboard ---------- */

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key >= "0" && e.key <= "6") {
        playBall(Number(e.key));
      } else if (e.key === "Enter" && ref.current.phase === "break") {
        skipInningsBreak();
      } else if (e.key.toLowerCase() === "r") {
        goToMenu();
      } else if (e.key.toLowerCase() === "t") {
        HC_toggleTheme();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function HC_toggleTheme() {
    document.documentElement.classList.toggle("dark");
    localStorage.setItem(
      "hc-theme",
      document.documentElement.classList.contains("dark") ? "dark" : "light"
    );
  }

  /* ---------- Derived HUD ---------- */

  const controlsEnabled = state.phase === "playing" && !state.isAnimating;

  let stats;
  let chase = null;

  if (state.phase === "menu" || state.phase === "toss" || state.phase === "over") {
    stats = [
      {
        label: "Score",
        value: state.phase === "over" ? state.score : 0,
        cls: "text-slate-900 dark:text-white",
        accent: "you",
      },
      {
        label: state.mode === "match" && state.phase === "over" ? "CPU" : "Last Ball",
        value: state.mode === "match" && state.phase === "over" ? state.cpuScore : "\u2013",
        cls:
          state.mode === "match" && state.phase === "over"
            ? "text-cpu dark:text-cpu-soft"
            : "text-slate-400 dark:text-slate-500",
      },
      {
        label: "Best",
        value: state.bestScore,
        cls: "text-slate-900 dark:text-white",
      },
    ];
  } else if (state.role === "bat") {
    const overDisplay =
      state.oversLimit !== "unlimited"
        ? `${Math.floor(state.ball / 6)}.${state.ball % 6}/${state.oversLimit}`
        : `${state.ball + 1}`;
    const overLabel =
      state.oversLimit !== "unlimited" ? `Overs ${overDisplay}` : `Ball ${state.ball + 1}`;
    stats = [
      {
        label: "Your Score",
        value: state.score,
        cls: "text-slate-900 dark:text-white",
        accent: "you",
      },
      {
        label: overLabel,
        value: state.lastBall.text,
        cls: state.lastBall.cls,
      },
      {
        label: state.innings === 2 ? "Target" : "Best",
        value: state.innings === 2 ? state.target : state.bestScore,
        cls: "text-slate-900 dark:text-white",
      },
    ];

    if (state.innings === 2 && state.target > 0) {
      chase = {
        chaser: "you",
        current: state.score,
        target: state.target,
        remaining: Math.max(0, state.target - state.score),
        ballsLeft:
          state.oversLimit !== "unlimited"
            ? Math.max(0, state.oversLimit * 6 - state.ball)
            : null,
      };
    }
  } else {
    const overDisplay =
      state.oversLimit !== "unlimited"
        ? `${Math.floor(state.ball / 6)}.${state.ball % 6}/${state.oversLimit}`
        : `${state.ball + 1}`;
    const overLabel =
      state.oversLimit !== "unlimited" ? `Overs ${overDisplay}` : `Ball ${state.ball + 1}`;
    stats = [
      {
        label: state.innings === 2 ? "Defending" : "Your Score",
        value: state.score,
        cls: "text-slate-900 dark:text-white",
      },
      {
        label: "CPU Score",
        value: state.cpuScore,
        cls: "text-cpu dark:text-cpu-soft",
        accent: "cpu",
      },
      {
        label: state.innings === 2 ? "Target" : overLabel,
        value: state.innings === 2 ? state.target : overDisplay,
        cls: "text-slate-900 dark:text-white",
      },
    ];

    if (state.innings === 2 && state.target > 0) {
      chase = {
        chaser: "cpu",
        current: state.cpuScore,
        target: state.target,
        remaining: Math.max(0, state.target - state.cpuScore),
        ballsLeft:
          state.oversLimit !== "unlimited"
            ? Math.max(0, state.oversLimit * 6 - state.ball)
            : null,
      };
    }
  }

  return (
    <div
      className={`min-h-screen flex flex-col items-center px-4 py-8 sm:py-12 bg-[#f5f6f9] text-slate-700 dark:bg-ink-950 dark:text-slate-200 selection:bg-you/20 dark:selection:bg-you/30 transition-colors duration-300 ${
        state.shaking ? "animate-shake" : ""
      }`}
    >
      <ThemeToggle />

      {/* Header */}
      <header className="text-center mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Hand Cricket
          </h1>
        </div>
        <RollingText
          as="p"
          text={state.subtitle}
          className="mt-1 text-sm text-slate-500 dark:text-slate-400"
        />
      </header>

      <main className="w-full max-w-2xl flex flex-col gap-4">
        {state.phase === "menu" ? (
          <MenuScreen
            bestScore={state.bestScore}
            difficulty={state.difficulty}
            onDifficultyChange={setDifficulty}
            oversLimit={state.oversLimit}
            onOversChange={setOvers}
            onStart={startGame}
          />
        ) : (
          <div className="flex flex-col gap-4 animate-stage-in">
            <StatsBar stats={stats} chase={chase} />

            {state.phase === "toss" ? (
              <Toss
                stage={state.tossStage}
                coin={state.tossCoin}
                calledSide={state.tossCalledSide}
                flipKey={state.tossFlipKey}
                onCall={callToss}
                onChoose={chooseToss}
              />
            ) : (
              <>
                <Arena
                  playerLabel={state.playerLabel}
                  cpuLabel={state.cpuLabel}
                  playerHandSrc={IMAGE_MAP[state.playerHandValue]}
                  cpuHandSrc={IMAGE_MAP[state.cpuHandValue]}
                  playerNum={state.isAnimating ? "?" : state.playerNumShown ?? "\u2013"}
                  cpuNum={state.isAnimating ? "?" : state.cpuNumShown ?? "\u2013"}
                  animating={state.isAnimating}
                  bobKey={state.bobKey}
                  revealKey={state.revealKey}
                  chip={state.chip}
                  outcome={state.outcome}
                  role={state.role}
                />

                {/* Status Message Pill */}
                <div className="flex justify-center">
                  <RollingText
                    as="p"
                    role="status"
                    aria-live="polite"
                    text={state.msg}
                    className="text-center text-sm font-medium text-slate-600 dark:text-slate-300 min-h-[1.5em] px-3"
                  />
                </div>

                <HistoryStrip history={state.history} />

                {state.phase === "break" ? (
                  <section
                    aria-label="Innings break"
                    className="rounded-3xl glass-card p-5 text-center flex flex-col items-center gap-3 animate-pop-in overflow-hidden relative"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-you dark:text-you-soft">
                      Switching Sides
                    </span>
                    <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                      Target set at <span className="text-you dark:text-you-soft">{state.target}</span> runs
                    </div>
                    <button
                      type="button"
                      onClick={skipInningsBreak}
                      className="rounded-full px-5 py-2 text-xs font-semibold cursor-pointer btn-primary-lumen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50"
                    >
                      Start 2nd Innings &rarr;
                    </button>
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-1 bg-slate-200/70 dark:bg-ink-800"
                    >
                      <div className="h-full bg-you dark:bg-you-bright break-progress" />
                    </div>
                  </section>
                ) : (
                  <NumberPad
                    onPick={playBall}
                    disabled={!controlsEnabled}
                    activeChoice={state.activeChoice}
                    role={state.role}
                  />
                )}
              </>
            )}

            <div className="mt-1 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={goToMenu}
                className="inline-flex items-center gap-2 rounded-full glass-card px-4 py-2 text-xs sm:text-sm font-semibold text-slate-500 cursor-pointer transition-all duration-200 hover:text-cpu focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cpu/40 active:scale-95 dark:text-slate-400 dark:hover:text-cpu-soft"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                Quit to Menu
              </button>
              <footer className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
                Keys 0 &ndash; 6 to play &middot; R to quit &middot; T to toggle theme
              </footer>
            </div>
          </div>
        )}
      </main>

      <ResultOverlay
        visible={!!state.result}
        result={state.result}
        score={state.score}
        cpuScore={state.cpuScore}
        onRematch={() => startGame(state.mode)}
        onMenu={goToMenu}
      />

      <Confetti trigger={state.confettiKey} />
    </div>
  );
}
