"use client";

import { useEffect, useRef, useState } from "react";
import type { Section } from "@/content/cv";
import { clamp } from "@/lib/pixels";
import { cn } from "@/lib/utils";
import { LOOK, NoviPerch } from "./novi-guide";

/** A process that Novi acts out. It stays on screen while scrolling, and scrolling moves through the steps. */
export function NoviSteps({ heading, steps }: { heading: string; steps: NonNullable<Section["steps"]> }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const track = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  /** How far the section can scroll while it is held, 0 when the window is too low for that. */
  const room = () => (track.current?.offsetHeight ?? 0) - (screen.current?.offsetHeight ?? 0);
  const top = () => parseFloat(screen.current ? getComputedStyle(screen.current).top : "0") || 0;

  useEffect(() => {
    const read = () => {
      const free = room();
      if (!track.current || free < 200) return;
      const at = clamp((top() - track.current.getBoundingClientRect().top) / free) * steps.length;
      const step = Math.min(Math.floor(at), steps.length - 1);
      setActive(step);
      setProgress(clamp(at - step));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [steps.length]);

  // Novi looks for a new place once the perch of this step is in the page.
  useEffect(() => {
    window.dispatchEvent(new Event(LOOK));
  }, [active]);

  function go(step: number) {
    const free = room();
    if (!track.current || free < 200) {
      setActive(step);
      setProgress(1);
      return;
    }
    const start = track.current.getBoundingClientRect().top + window.scrollY - top();
    window.scrollTo({ top: start + ((step + 0.4) / steps.length) * free });
  }

  return (
    <section
      ref={track}
      style={{ "--steps": steps.length } as React.CSSProperties}
      className="border-t border-line [@media(height>=560px)]:h-[calc(100svh+var(--steps)*50svh)]"
    >
      <div
        ref={screen}
        className="flex flex-col justify-center py-8 [@media(height>=560px)]:sticky [@media(height>=560px)]:top-[92px] [@media(height>=560px)]:h-[calc(100svh-92px)] md:[@media(height>=560px)]:top-[64px] md:[@media(height>=560px)]:h-[calc(100svh-64px)]"
      >
        <h2 className="text-[27px] leading-[1.08] tracking-[-0.03em] text-ink md:text-[34px]">{heading}</h2>
        <div className="pixel-paper mt-6 grid border border-ink bg-hover md:mt-8 md:grid-cols-4 md:gap-x-3">
          {steps.map(
            (step, i) =>
              step.act && (
                <NoviPerch
                  key={step.title}
                  act={step.act}
                  off={i !== active}
                  className="row-start-1 h-[200px] justify-center pb-3 max-md:col-start-1 md:h-[min(290px,36svh)] md:[--novi:min(190px,24svh)]"
                />
              ),
          )}
        </div>
        <ol className="grid grid-cols-4 gap-x-2 md:gap-x-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <button
                type="button"
                aria-current={i === active ? "step" : undefined}
                onClick={() => go(i)}
                className="group flex h-full w-full flex-col items-start pt-5 pb-4 text-left focus-visible:outline-none"
              >
                <span aria-hidden className="mb-4 block h-[7px] w-full bg-line pixel-bar group-hover:bg-sky group-focus-visible:bg-sky">
                  <span
                    className="block h-full bg-signal"
                    style={{ width: `${i < active ? 100 : i === active ? Math.max(12, progress * 100) : 0}%` }}
                  />
                </span>
                <span
                  className={cn(
                    "text-[13.5px] leading-tight font-medium group-hover:text-brand md:text-[18px]",
                    i === active ? "text-brand" : "text-ink",
                  )}
                >
                  {i + 1}. {step.title}
                </span>
                {step.text && <span className="mt-2 hidden text-[15.5px] leading-snug text-body md:block">{step.text}</span>}
              </button>
            </li>
          ))}
        </ol>
        <p className="min-h-[4.2em] text-[17px] leading-snug text-body md:hidden">{steps[active].text}</p>
      </div>
    </section>
  );
}
