"use client";

import { useRef } from "react";

export default function ThemeToggle() {
  const btnRef = useRef(null);

  const toggle = () => {
    const root = document.documentElement;
    root.classList.toggle("dark");
    localStorage.setItem("hc-theme", root.classList.contains("dark") ? "dark" : "light");

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && btnRef.current?.animate) {
      btnRef.current.animate(
        [
          { transform: "scale(0.86) rotate(-18deg)" },
          { transform: "scale(1.06) rotate(6deg)" },
          { transform: "scale(1) rotate(0deg)" },
        ],
        { duration: 340, easing: "cubic-bezier(0.22, 0.8, 0.2, 1)" }
      );
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={toggle}
      title="Toggle theme (T)"
      aria-label="Toggle dark mode"
      className="fixed top-4 right-4 z-40 p-2.5 rounded-full glass-card text-slate-600 cursor-pointer transition-colors duration-200 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 dark:text-slate-300 dark:hover:text-white"
    >
      {/* Moon shows in light mode (click for dark), sun in dark mode */}
      <svg className="w-4 h-4 block dark:hidden" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <svg className="w-4 h-4 hidden dark:block" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </button>
  );
}
