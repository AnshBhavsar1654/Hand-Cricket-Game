"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Lumen-Glide style segmented pill control with a shared gliding active thumb
 * and a soft hover highlight that follows the pointer across options.
 */
export function GlidingTabs({ options, value, onChange, ariaLabel, className = "" }) {
  const trackRef = useRef(null);
  const btnRefs = useRef({});
  const [thumb, setThumb] = useState(null);
  const [hoverBox, setHoverBox] = useState(null);
  const [hoveredVal, setHoveredVal] = useState(null);

  const measure = useCallback(() => {
    const activeEl = btnRefs.current[value];
    if (activeEl) {
      setThumb({
        x: activeEl.offsetLeft,
        y: activeEl.offsetTop,
        w: activeEl.offsetWidth,
        h: activeEl.offsetHeight,
      });
    }
    if (hoveredVal !== null && btnRefs.current[hoveredVal]) {
      const hEl = btnRefs.current[hoveredVal];
      setHoverBox({
        x: hEl.offsetLeft,
        y: hEl.offsetTop,
        w: hEl.offsetWidth,
        h: hEl.offsetHeight,
      });
    }
  }, [value, hoveredVal]);

  useIsomorphicLayoutEffect(() => {
    measure();
  }, [measure, options]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const handleEnter = (val) => {
    setHoveredVal(val);
    const hEl = btnRefs.current[val];
    if (hEl) {
      setHoverBox({
        x: hEl.offsetLeft,
        y: hEl.offsetTop,
        w: hEl.offsetWidth,
        h: hEl.offsetHeight,
      });
    }
  };

  const handleLeave = () => {
    setHoveredVal(null);
  };

  return (
    <div
      ref={trackRef}
      role="group"
      aria-label={ariaLabel}
      onPointerLeave={handleLeave}
      className={`glide-track glass-pill rounded-full p-1 grid ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {hoverBox && (
        <span
          aria-hidden="true"
          className="glide-hover"
          style={{
            width: `${hoverBox.w}px`,
            height: `${hoverBox.h}px`,
            transform: `translate3d(${hoverBox.x}px, ${hoverBox.y}px, 0)`,
            opacity: hoveredVal !== null && hoveredVal !== value ? 1 : 0,
          }}
        />
      )}
      {thumb && (
        <span
          aria-hidden="true"
          className="glide-thumb"
          style={{
            width: `${thumb.w}px`,
            height: `${thumb.h}px`,
            transform: `translate3d(${thumb.x}px, ${thumb.y}px, 0)`,
          }}
        />
      )}
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            ref={(el) => {
              if (el) btnRefs.current[opt.value] = el;
            }}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            onPointerEnter={() => handleEnter(opt.value)}
            className={`relative z-10 py-1.5 px-3 rounded-full text-sm font-semibold cursor-pointer select-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-you/50 active:scale-95 ${
              active
                ? "text-you dark:text-you-soft"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Character-by-character rolling numeric/stat display (inspired by Lumen #price & d3motion rollLabel).
 * Only changed characters roll vertically inside a clipped mask while unchanged digits stay anchored.
 */
function RollingChar({ char }) {
  const spanRef = useRef(null);
  const prevCharRef = useRef(char);

  useEffect(() => {
    if (prevCharRef.current !== char && spanRef.current) {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && spanRef.current.animate) {
        spanRef.current.animate(
          [
            { transform: "translateY(55%)", opacity: 0.15 },
            { transform: "translateY(0%)", opacity: 1 },
          ],
          {
            duration: 260,
            easing: "cubic-bezier(0.22, 0.8, 0.2, 1)",
          }
        );
      }
      prevCharRef.current = char;
    }
  }, [char]);

  const isPunct = char === "." || char === "/" || char === "·";

  return (
    <span className="inline-flex overflow-hidden align-bottom leading-tight">
      <span
        ref={spanRef}
        className={`inline-block tabular-nums ${isPunct ? "px-[0.5px]" : ""}`}
      >
        {char === " " ? "\u00A0" : char}
      </span>
    </span>
  );
}

export function RollingValue({ value, className = "" }) {
  const str = String(value ?? "");
  const chars = Array.from(str);
  // Anchor from right so ones/tens places align naturally as score grows from 9 -> 10 -> 100
  return (
    <span className={`inline-flex items-baseline justify-center tabular-nums ${className}`}>
      {chars.map((ch, idx) => {
        const placeFromRight = chars.length - 1 - idx;
        return <RollingChar key={placeFromRight} char={ch} />;
      })}
    </span>
  );
}

/**
 * Local rolling line replacement for short status phrases, descriptions, and badges.
 * Keeps surrounding card bounds steady while the new line settles up smoothly.
 */
export function RollingText({ text, className = "", as: Tag = "span", ...rest }) {
  const elRef = useRef(null);
  const prevRef = useRef(text);

  useEffect(() => {
    if (prevRef.current !== text && elRef.current) {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && elRef.current.animate) {
        elRef.current.animate(
          [
            { transform: "translateY(7px)", opacity: 0.2 },
            { transform: "translateY(0px)", opacity: 1 },
          ],
          {
            duration: 260,
            easing: "cubic-bezier(0.22, 0.8, 0.2, 1)",
          }
        );
      }
      prevRef.current = text;
    }
  }, [text]);

  return (
    <Tag ref={elRef} className={className} {...rest}>
      {text}
    </Tag>
  );
}
