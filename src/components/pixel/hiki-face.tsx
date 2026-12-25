"use client";

import { useCallback, useEffect, useRef } from "react";
import { clamp, hash, PALETTE, parse, type PixelColor } from "@/lib/pixels";
import { cn } from "@/lib/utils";
import { PixelCanvas, type Stage } from "./pixel-canvas";

export type Mood = "idle" | "reading" | "thinking" | "talking";

const COLS = 16;
const cellFor = (width: number) => width / COLS;

// Eyes, brows and mouth are drawn on top, because they move.
const HEAD = parse([
  "....kkkkkkkk....",
  "..kkkkkkkkkkkk..",
  ".kkkkkkkkkkkkkk.",
  ".kkkkkkkkkkkkkk.",
  ".kkkfffkkffffkk.",
  ".kkffffffffffkk.",
  ".kffffffffffffk.",
  "ffffffffffffffff",
  "ffffffffffffffff",
  ".ffffffddffffff.",
  ".ffffffffffffff.",
  ".ffffffffffffff.",
  "..ffffffffffff..",
  "...ffffffffff...",
]);
const BODY = parse(["......dddd......", "..wwwwffffwwww..", ".wwwwwwffwwwwww."]);
const BODY_TOP = 14;

// Drawn from column 5, row 11.
const MOUTHS = {
  rest: ["d....d", ".kkkk."],
  smile: ["k....k", ".kkkk."],
  smirk: [".....k", ".kkkk."],
  grin: ["kwwwwk", ".kkkk."],
  whistle: ["......", "..kk..", "..kk.."],
  hum: ["......", "..kkkk"],
  wide: ["kwwwwk", "kooook", ".kkkk."],
  half: [".kkkk.", ".kook.", "..kk.."],
  round: ["..kk..", ".koook", "..kkk."],
} satisfies Record<string, string[]>;
type Mouth = keyof typeof MOUTHS;
const SPEECH: Mouth[] = ["wide", "half", "round", "rest", "half", "wide", "grin", "round"];

type Pose = { x?: number; y?: number; brow?: [number, number]; mouth?: Mouth; lean?: number };
/** Small things to do while nothing happens. Each lasts a moment, with rest in between. */
const FIDGETS: Pose[] = [
  { x: -1 },
  { mouth: "smile" },
  { x: 1, brow: [0, 1], mouth: "smirk" },
  { lean: 1, x: 1 },
  { mouth: "whistle", brow: [1, 1], y: -1 },
  { y: -1, x: 1 },
  { mouth: "grin", brow: [1, 1] },
  { lean: -1, x: -1, mouth: "smirk" },
  { mouth: "hum", brow: [1, 0] },
];
const SLOT = 3.2;
const HOP = 0.45;

/**
 * A pixel Hiki. Breathes, blinks and fidgets when idle, looks at the pointer, reads along while the
 * visitor types, looks around while thinking, talks while answering, and hops when clicked. Purely decorative.
 */
export function HikiFace({ mood, progress = 0, className }: { mood: Mood; progress?: number; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const now = useRef({ mood, progress });
  const gaze = useRef({ x: 0, y: 0, at: -Infinity });

  useEffect(() => {
    now.current = { mood, progress };
  }, [mood, progress]);

  useEffect(() => {
    const look = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const far = 90;
      gaze.current = {
        x: Math.round(clamp((e.clientX - r.left - r.width / 2) / far, -1, 1)),
        y: e.clientY > r.top + r.height * 0.9 ? 1 : 0,
        at: performance.now(),
      };
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => window.removeEventListener("pointermove", look);
  }, []);

  const scene = useCallback(() => {
    let hop = -1;
    return ({ ctx, cell, t, pressed, still }: Stage) => {
      const { mood, progress } = now.current;
      if (pressed && !still) hop = t;
      const inAir = hop >= 0 && t - hop < HOP;
      const lift = inAir ? Math.round(Math.sin(((t - hop) / HOP) * Math.PI) * 2) : 0;

      const pose: Required<Pose> = { x: 0, y: 0, brow: [0, 0], mouth: "rest", lean: 0 };
      let nod = 0;
      if (inAir) {
        Object.assign(pose, { brow: [1, 1], mouth: "wide" });
      } else if (mood === "reading") {
        Object.assign(pose, { x: Math.round(clamp(progress) * 2) - 1, y: 1 });
      } else if (mood === "thinking") {
        const side = Math.floor(t * 1.1) % 2 ? 1 : -1;
        Object.assign(pose, { x: side, y: -1, brow: side > 0 ? [0, 1] : [1, 0], mouth: "hum" });
      } else if (mood === "talking" && !still) {
        const word = Math.floor(t * 1.6);
        pose.mouth = SPEECH[Math.floor(hash(Math.floor(t * 8), 3) * SPEECH.length)];
        pose.brow = hash(word, 5) > 0.6 ? [1, 1] : [0, 0];
        pose.lean = hash(word, 9) > 0.75 ? 1 : hash(word, 9) < 0.25 ? -1 : 0;
        nod = Math.floor(t * 3.2) % 3 === 0 ? 1 : 0;
      } else if (!still) {
        // Breathing: the head sinks a little and comes back.
        nod = t % 3 > 1.9 ? 1 : 0;
        const slot = Math.floor(t / SLOT);
        const into = t - slot * SLOT;
        if (performance.now() - gaze.current.at < 1500) {
          Object.assign(pose, { x: gaze.current.x, y: gaze.current.y });
        } else if (slot > 0 && into > 0.8 && into < 2.4) {
          // Three steps ahead each time, so the same fidget never comes twice in a row.
          Object.assign(pose, FIDGETS[(slot * 3) % FIDGETS.length]);
        }
      }

      const put = (x: number, y: number, c: PixelColor) => {
        // No gaps between these pixels, so the face reads at any size and on any colour.
        ctx.fillStyle = PALETTE[c];
        ctx.fillRect(x * cell, y * cell, cell, cell);
      };
      const dot = (x: number, y: number, c: PixelColor) => put(x + pose.lean, y - lift + nod, c);
      for (const p of BODY.pixels) put(p.x, p.y + BODY_TOP - lift, p.c);
      for (const p of HEAD.pixels) dot(p.x, p.y, p.c);

      const beat = Math.floor(t / 2.7);
      const since = t - beat * 2.7 - hash(beat, 1);
      const twice = hash(beat, 2) > 0.7;
      const blink = !still && ((since > 0 && since < 0.13) || (twice && since > 0.28 && since < 0.41));
      // Looking up moves the whole eye, two rows are too few for the pupil alone.
      const top = pose.y < 0 ? 6 : 7;
      [3, 10].forEach((left, eye) => {
        for (let i = 0; i < 3; i++) {
          dot(left + i, Math.max(4, top - 2 - pose.brow[eye]), "k");
          dot(left + i, top, blink ? "f" : "w");
          dot(left + i, top + 1, blink ? "k" : "w");
        }
        if (!blink) dot(left + 1 + pose.x, top + Math.max(0, pose.y), "k");
      });
      MOUTHS[pose.mouth].forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (c !== ".") dot(5 + x, 11 + y, c as PixelColor);
        }),
      );
    };
  }, []);

  return (
    <span ref={box} aria-hidden className={cn("block", className)}>
      <PixelCanvas scene={scene} cell={cellFor} fps={14} className="block size-full" />
    </span>
  );
}
