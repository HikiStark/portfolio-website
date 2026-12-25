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
  ".dffffffffffffd.",
  ".ddffffffffffdd.",
  "..dddffffffddd..",
  "...dddddddddd...",
  ".....ffffff.....",
  "..wwwwffffwwww..",
  ".wwwwwwffwwwwww.",
]);
const HOP = 0.45;

/**
 * A pixel Hiki. Looks at the pointer, reads along while the visitor types, looks up while
 * thinking, moves its mouth while answering, and hops when clicked. Purely decorative.
 */
export function HikiFace({ mood, progress = 0, className }: { mood: Mood; progress?: number; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const now = useRef({ mood, progress });
  const gaze = useRef({ x: 0, y: 0 });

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
      const nod = !still && mood === "talking" && Math.floor(t * 4) % 4 === 0 ? 1 : 0;
      const dot = (x: number, y: number, c: PixelColor) => {
        // No gaps between these pixels, so the face reads at any size and on any colour.
        ctx.fillStyle = PALETTE[c];
        ctx.fillRect(x * cell, (y - lift + nod) * cell, cell, cell);
      };
      for (const p of HEAD.pixels) dot(p.x, p.y, p.c);

      let { x, y } = gaze.current;
      if (mood === "reading") {
        x = Math.round(clamp(progress) * 2) - 1;
        y = 1;
      }
      if (mood === "thinking") {
        x = Math.floor(t * 1.5) % 2 ? 1 : -1;
        y = 0;
      }
      const beat = Math.floor(t / 3.4);
      const blink = !still && t - beat * 3.4 < 0.14 && beat > 0;
      for (const left of [3, 10]) {
        for (let i = 0; i < 3; i++) {
          dot(left + i, inAir ? 4 : 5, "k");
          dot(left + i, 7, blink ? "f" : "w");
          dot(left + i, 8, blink ? "k" : "w");
        }
        if (!blink) dot(left + 1 + x, 7 + y, "k");
      }

      const open = mood === "talking" && !still && hash(Math.floor(t * 9), 3) > 0.45;
      if (mood === "thinking") {
        for (let i = 6; i < 10; i++) dot(i, 11, "k");
      } else {
        for (let i = 5; i < 11; i++) dot(i, 11, open || inAir ? "k" : "w");
        for (let i = 6; i < 10; i++) dot(i, 12, open || inAir ? "o" : "w");
        dot(4, 10, "k");
        dot(11, 10, "k");
      }
    };
  }, []);

  return (
    <span ref={box} aria-hidden className={cn("block", className)}>
      <PixelCanvas scene={scene} cell={cellFor} fps={14} className="block size-full" />
    </span>
  );
}
