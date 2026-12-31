"use client";

import { useEffect, useRef } from "react";
import type { NoviAct } from "@/lib/novi";
import { clamp } from "@/lib/pixels";
import { cn } from "@/lib/utils";

/** Sent when other perches became available without scrolling. */
export const LOOK = "novi:look";

/** Novi's canvas in world units. Novi is 1.17 tall with the antenna, the rest is room for arms and jumps. */
const TALL = 1.17;
const SPAN = 1.79;
const WIDE = 2.7;
const FLOOR = 0.1;

const POKES: NoviAct[] = ["poke1", "poke2", "poke3", "dizzy"];
const FIDGETS: NoviAct[] = ["fidget1", "fidget2", "fidget3"];
const FIDGET_MS = 6000;
const SLEEPY_MS = 30_000;

/** A place where Novi can stand, with something to say there. `--novi` sets the size. */
export function NoviPerch({
  act,
  say,
  reverse = false,
  off = false,
  className,
}: {
  act: NoviAct;
  say?: string;
  /** Puts the speech bubble on the left. */
  reverse?: boolean;
  /** Novi can not come here at the moment. */
  off?: boolean;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("flex items-end gap-7 [--novi:130px] md:[--novi:150px]", reverse && "flex-row-reverse gap-10", className)}>
      <div data-novi-perch={act} data-off={off || undefined} className="peer relative h-(--novi) w-[calc(var(--novi)*0.95)] shrink-0" />
      {say && (
        <p
          className={cn(
            // Above Novi, so nothing that flies around covers the words.
            "pixel-corners relative z-25 mb-10 max-w-[215px] translate-y-2 bg-brand px-4 py-3 text-[15px] leading-snug text-white opacity-0 transition-[opacity,translate] duration-200 ease-[steps(4)] peer-data-here:translate-y-0 peer-data-here:opacity-100",
            reverse && "max-md:hidden",
          )}
        >
          {say}
        </p>
      )}
    </div>
  );
}

/** Novi walks along with the reader: hops to the perch closest to where they are looking and acts there. */
export function NoviGuide() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = mark.current?.parentElement;
    if (!page) return;
    const stop = new AbortController();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const host = document.createElement("div");
    host.className = "pointer-events-none absolute left-1/2 z-20 origin-bottom";
    host.style.cssText = `height:${(SPAN / TALL) * 100}%;aspect-ratio:${WIDE / SPAN};bottom:${(-FLOOR / TALL) * 100}%;translate:-50% 0`;
    const body = document.createElement("button");
    body.type = "button";
    body.tabIndex = -1;
    body.dataset.cursor = "none";
    body.dataset.cursorLabel = "Poke Novi";
    body.className = "pointer-events-auto absolute bottom-0 left-1/2 z-10 h-[62%] w-[44%] -translate-x-1/2";
    host.append(body);

    guide(page, host, body, still, stop.signal).catch((error) => console.warn("Novi could not load:", error));
    return () => {
      stop.abort();
      host.remove();
    };
  }, []);

  return <span ref={mark} hidden />;
}

async function guide(page: HTMLElement, host: HTMLElement, body: HTMLElement, still: boolean, signal: AbortSignal) {
  const { Novi, CROUCH_MS } = await import("@/lib/novi");
  const novi = await Novi.create(host, { span: SPAN, floor: FLOOR, follow: 0.8, still }, signal);
  if (!novi) return;

  let perch: HTMLElement | null = null;
  let flight: Animation | null = null;
  let timer = 0;
  let touched = performance.now();
  let asleep = false;
  let count = 0;

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(fn, ms);
  };
  /** What Novi does between acts, until the reader moves on. */
  const rest = () =>
    later(() => {
      if (performance.now() - touched > SLEEPY_MS) {
        asleep = true;
        novi.play("sleep");
      } else novi.play(FIDGETS[count++ % FIDGETS.length], rest);
    }, FIDGET_MS);
  const act = () => perch?.dataset.noviPerch as NoviAct;
  const perform = () => {
    asleep = false;
    window.clearTimeout(timer);
    novi.play(act(), rest);
  };

  const look = () => {
    const line = window.innerHeight * 0.62;
    let best: HTMLElement | null = null;
    let least = Infinity;
    for (const el of page.querySelectorAll<HTMLElement>("[data-novi-perch]:not([data-off])")) {
      if (!el.offsetParent) continue;
      // Staying is a little easier than leaving, so Novi does not jump back and forth.
      const far = Math.abs(el.getBoundingClientRect().bottom - line) - (el === perch ? 50 : 0);
      if (far < least) [best, least] = [el, far];
    }
    if (best && best !== perch) hop(best);
  };

  const hop = (to: HTMLElement) => {
    const from = perch && host.getBoundingClientRect();
    // Already in the air there is nothing to push off from.
    const crouch = !!from && flight?.playState !== "running";
    asleep = false;
    window.clearTimeout(timer);
    if (perch) delete perch.dataset.here;
    flight?.cancel();
    perch = to;
    to.append(host);
    novi.measure();
    if (still) {
      to.dataset.here = "";
      perform();
      return;
    }

    const at = host.getBoundingClientRect();
    const high = window.innerHeight;
    const dx = from ? from.left + from.width / 2 - at.left - at.width / 2 : 0;
    // From far away Novi comes in from the edge of the screen.
    const dy = from ? clamp(from.bottom - at.bottom, -high, high) : -at.bottom;
    const size = from ? from.height / at.height : 1;
    const far = Math.hypot(dx, dy);
    const ms = clamp(450 + far * 0.47, 520, 820);
    const arc = from ? clamp(far * 0.22, 40, 120) : 0;
    const frames = Array.from({ length: 21 }, (_, i): Keyframe => {
      const p = i / 20;
      const left = 1 - p * p * (3 - 2 * p);
      const scale = 1 + (size - 1) * left;
      return { transform: `translate(${dx * left}px, ${dy * left - Math.sin(Math.PI * p) * arc}px) scale(${scale})`, offset: p };
    });
    novi.travel(clamp(-dx / 160, -1, 1) * 0.9, ms, crouch);
    flight = host.animate(frames, { duration: ms, delay: crouch ? CROUCH_MS : 0, fill: "backwards" });
    flight.onfinish = () => {
      to.dataset.here = "";
      novi.land(act(), rest);
    };
  };

  let pokes = 0;
  const poke = () => {
    touched = performance.now();
    if (asleep) return perform();
    window.clearTimeout(timer);
    novi.play(POKES[pokes++ % POKES.length], rest);
  };
  const touch = () => {
    touched = performance.now();
    if (!asleep) return;
    asleep = false;
    novi.play("wake", rest);
  };
  let queued = 0;
  const onScroll = () => {
    touch();
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(look);
  };

  if (!still) {
    body.addEventListener("click", poke, { signal });
    window.addEventListener("pointermove", touch, { passive: true, signal });
  }
  window.addEventListener("scroll", onScroll, { passive: true, signal });
  window.addEventListener("resize", onScroll, { signal });
  window.addEventListener(LOOK, look, { signal });
  signal.addEventListener("abort", () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(queued);
    flight?.cancel();
    if (perch) delete perch.dataset.here;
    novi.dispose();
  });
  look();
}
