"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Novi, NoviOptions } from "@/lib/novi";
import { cn } from "@/lib/utils";

type Props = Omit<NoviOptions, "still"> & {
  /** Runs once Novi is on stage. The returned function runs before Novi leaves. */
  onReady: (novi: Novi, still: boolean) => void | (() => void);
  /** Where the loading picture stands, as a CSS `left` value. Without it nothing shows while loading. */
  loadingAt?: string;
  className?: string;
};

/** Loads Novi shortly before the canvas scrolls into view. */
export function NoviCanvas({ onReady, loadingAt, className, span, floor = 0.06, follow, hidden }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  const start = useEffectEvent(async (el: HTMLDivElement, signal: AbortSignal) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { Novi } = await import("@/lib/novi");
    const novi = await Novi.create(el, { span, floor, follow, hidden, still }, signal);
    if (!novi) return;
    setReady(true);
    const leave = onReady(novi, still);
    signal.addEventListener("abort", () => {
      leave?.();
      novi.dispose();
    });
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const stop = new AbortController();
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        // Without WebGL the loading picture simply stays.
        start(el, stop.signal).catch((error) => console.warn("Novi could not load:", error));
      },
      { rootMargin: "400px" },
    );
    watcher.observe(el);
    return () => {
      watcher.disconnect();
      stop.abort();
    };
  }, []);

  return (
    <div ref={host} aria-hidden className={cn("relative", className)}>
      {loadingAt && !ready && (
        <LoadingNovi
          className="absolute -translate-x-1/2"
          style={{ left: loadingAt, bottom: `${(floor / span) * 100}%`, height: `${(1 / span) * 100}%` }}
        />
      )}
    </div>
  );
}

const FACE = [
  "..bbbbbbbbbb..",
  ".bbbbbbbbbbbb.",
  "bbbbbbbbbbbbbb",
  "bbkkkkkkkkkkbb",
  "bbkkkkkkkkkkbb",
  "bbkkwkkkkwkkbb",
  "bbkkwkkkkwkkbb",
  "bbkkkkkkkkkkbb",
  "bbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbb",
  ".bbbbbbbbbbbb.",
  "..bbbbbbbbbb..",
];
const FILL: Record<string, string> = { b: "#1f86ff", k: "#14142b", w: "#ffffff" };

/** Novi in pixels, blinking until the 3D model arrives. */
function LoadingNovi({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 14 12" className={className} style={style}>
      {FACE.flatMap((row, y) =>
        [...row].map(
          (c, x) =>
            c !== "." && (
              <rect
                key={`${x}-${y}`}
                x={x + 0.04}
                y={y + 0.04}
                width={0.92}
                height={0.92}
                fill={FILL[c]}
                className={c === "w" ? "animate-[novi-blink_1s_steps(1)_infinite] motion-reduce:animate-none" : undefined}
              />
            ),
        ),
      )}
    </svg>
  );
}
