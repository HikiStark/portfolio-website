"use client";

import { useCallback } from "react";
import { clamp, hash, heatColor, noise, PALETTE, SPRITES, streaks, type PixelColor, type SpriteName } from "@/lib/pixels";
import { fillCell, PixelCanvas, type Stage } from "./pixel-canvas";

const SCALE = 2;
/** Logos have more pixels than the small symbols, so their covers get a finer grid. */
const cellFor = Object.fromEntries(
  Object.entries(SPRITES).map(([name, s]) => {
    const rows = Math.max(30, s.h * SCALE + 14);
    return [name, (_width: number, height: number) => height / rows];
  }),
) as Record<SpriteName, (width: number, height: number) => number>;

/** A pixel picture for one role or project: its symbol standing in a drifting field. */
export function PixelCover({
  name,
  seed = 1,
  shift = 0,
  className,
}: {
  name: SpriteName;
  seed?: number;
  /** Moves the symbol sideways, as a share of the cover's height, to make room next to it. */
  shift?: number;
  className?: string;
}) {
  const scene = useCallback(
    ({ cols, rows, cell }: { cols: number; rows: number; cell: number }) => {
      const sprite = SPRITES[name];
      const scale = SCALE;
      const left = Math.round((cols - sprite.w * scale) / 2 + shift * rows);
      const top = Math.round((rows - sprite.h * scale) / 2);
      const solid = new Set<number>();
      for (const p of sprite.pixels)
        for (let i = -1; i <= scale; i++)
          for (let j = -1; j <= scale; j++) solid.add((top + p.y * scale + j) * cols + left + p.x * scale + i);
      const heat = new Float32Array(cols * rows);

      return ({ ctx, t, dt, pointer, still }: Stage) => {
        const time = still ? 0 : t;
        for (let i = 0; i < heat.length; i++) heat[i] *= Math.exp(-dt * 2.4);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            if (pointer) {
              const d = Math.hypot(x + 0.5 - pointer.x, y + 0.5 - pointer.y) / 6;
              if (d < 1) heat[i] = Math.max(heat[i], 1.05 - d * d * 0.85);
            }
            if (solid.has(i)) continue;
            // Clear air around the symbol, dense towards the sides.
            const reach = Math.abs(x - cols / 2) / (cols / 2);
            const fade = clamp((reach - 0.16 - 0.2 * noise(y / 6, 2, seed)) * 2.1);
            const s = streaks(x + seed * 40, y, time, seed + 3);
            const grain = hash(x, y, seed);
            if (clamp((s - 0.36) * 4) * fade < grain * 0.94 + 0.04 && heat[i] < 0.18 + grain * 0.3) continue;
            ctx.fillStyle = PALETTE[heatColor(Math.max((s - 0.3) * 1.75, heat[i]), hash(x, y, 8))];
            fillCell(ctx, x, y, cell);
          }
        }
        for (const p of sprite.pixels) {
          // Pixels light up one by one as the pointer passes over them.
          const h = heat[(top + p.y * scale) * cols + left + p.x * scale] ?? 0;
          const flip = h > 0.35 + hash(p.x, p.y, 4) * 0.5;
          const c: PixelColor = flip ? (p.c === "o" ? "y" : "o") : p.c;
          ctx.fillStyle = PALETTE[c];
          for (let i = 0; i < scale; i++)
            for (let j = 0; j < scale; j++) fillCell(ctx, left + p.x * scale + i, top + p.y * scale + j, cell);
        }
      };
    },
    [name, seed, shift],
  );
  return <PixelCanvas scene={scene} cell={cellFor[name]} fps={20} className={className} />;
}
