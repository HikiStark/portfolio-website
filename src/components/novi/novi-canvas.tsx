"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { Novi, NoviOptions } from "@/lib/novi";
import { cn } from "@/lib/utils";

type Props = Omit<NoviOptions, "still"> & {
  /** Runs once Novi is on stage. The returned function runs before Novi leaves. */
  onReady: (novi: Novi, still: boolean) => void | (() => void);
  className?: string;
};

/** Loads Novi shortly before the canvas scrolls into view. */
export function NoviCanvas({ onReady, className, span, floor, follow, hidden }: Props) {
  const host = useRef<HTMLDivElement>(null);

  const start = useEffectEvent(async (el: HTMLDivElement, signal: AbortSignal) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { Novi } = await import("@/lib/novi");
    const novi = await Novi.create(el, { span, floor, follow, hidden, still }, signal);
    if (!novi) return;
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
        // Without WebGL the place simply stays empty.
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

  return <div ref={host} aria-hidden className={cn("relative", className)} />;
}
