"use client";

import { useCallback, useMemo } from "react";
import { hash, PALETTE, word, type PixelColor } from "@/lib/pixels";
import { fillCell, PixelCanvas, type Stage } from "./pixel-canvas";

const COLORS: PixelColor[] = ["o", "o", "y", "s", "b"];
const DENSITY = 4; // cells per block

/** A word made of loose pixels. They fall into place, and scatter when you touch them. */
export function PixelWord({ text, className }: { text: string; className?: string }) {
  const { w, blocks } = useMemo(() => word(text), [text]);
  const cellFor = useCallback((width: number) => width / (w * DENSITY), [w]);

  const scene = useCallback(
    ({ rows }: { cols: number; rows: number }) => {
      const top = Math.floor((rows - 5 * DENSITY) / 2);
      const bits = blocks.flatMap((b) =>
        Array.from({ length: DENSITY * DENSITY }, (_, i) => {
          const hx = b.x * DENSITY + (i % DENSITY);
          const hy = top + b.y * DENSITY + Math.floor(i / DENSITY);
          const r = hash(hx, hy, 2);
          return { hx, hy, x: hx + (r - 0.5) * 30, y: -4 - r * 26, vx: 0, vy: 0, r };
        }),
      );
      return ({ ctx, cell, dt, t, pointer, pressed, still }: Stage) => {
        for (const p of bits) {
          if (still) {
            p.x = p.hx;
            p.y = p.hy;
          } else if (t > p.r * 0.7) {
            if (pointer) {
              const dx = p.x - pointer.x;
              const dy = p.y - pointer.y;
              const d = Math.hypot(dx, dy) || 1;
              const reach = pressed ? 40 : 7;
              if (d < reach) {
                const push = (1 - d / reach) * (pressed ? 150 : 420 * dt);
                p.vx += (dx / d) * push;
                p.vy += (dy / d) * push;
              }
            }
            p.vx += (p.hx - p.x) * (30 + p.r * 40) * dt;
            p.vy += (p.hy - p.y) * (30 + p.r * 40) * dt;
            p.vx *= Math.exp(-dt * 7);
            p.vy *= Math.exp(-dt * 7);
            p.x += p.vx * dt;
            p.y += p.vy * dt;
          }
          const c = COLORS[Math.floor(hash(p.hx, p.hy, 6) * COLORS.length)];
          ctx.fillStyle = PALETTE[c];
          fillCell(ctx, Math.round(p.x), Math.round(p.y), cell);
        }
      };
    },
    [blocks],
  );
  return <PixelCanvas scene={scene} cell={cellFor} className={className} />;
}
