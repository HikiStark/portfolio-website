"use client";

import { useEffect, useRef } from "react";

export type Stage = {
  ctx: CanvasRenderingContext2D;
  cell: number;
  cols: number;
  rows: number;
  /** Seconds since the first frame. */
  t: number;
  dt: number;
  /** Pointer in cells, null when it is not over the canvas. */
  pointer: { x: number; y: number } | null;
  /** True for one frame after a press. */
  pressed: boolean;
  /** The visitor asked for less motion: draw the finished state. */
  still: boolean;
  width: number;
};

type Scene = (stage: Stage) => void;

type Props = {
  /** Called again whenever the grid changes size. */
  scene: (grid: { cols: number; rows: number; cell: number; width: number }) => Scene;
  /** Cell size in CSS pixels for a given canvas size. */
  cell: (width: number, height: number) => number;
  /** Frames per second. Low on purpose: pixels should tick, not glide. */
  fps?: number;
  className?: string;
};

/** Runs a pixel scene only while it is on screen. `scene` and `cell` must be stable references. */
export function PixelCanvas({ scene, cell: cellFor, fps = 30, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let frame = 0;
    let visible = false;
    let last = 0;
    let t = 0;
    let pressed = false;
    let pointer: Stage["pointer"] = null;
    let grid = { cols: 0, rows: 0, cell: 1, width: 0 };
    let draw: Scene | null = null;

    const render = (dt: number) => {
      if (!draw) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      draw({ ctx, ...grid, t, dt, pointer, pressed, still });
      pressed = false;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < 1000 / fps - 2) return;
      last = now;
      const dt = Math.min(elapsed / 1000, 0.1);
      t += dt;
      render(dt);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !still) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const size = cellFor(width, height);
      grid = { cols: Math.ceil(width / size), rows: Math.floor(height / size), cell: size, width };
      draw = scene(grid);
      render(0);
    };

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = (e.clientX - box.left) / grid.cell;
      const y = (e.clientY - box.top) / grid.cell;
      pointer = x >= 0 && y >= 0 && x < grid.cols && y < grid.rows ? { x, y } : null;
    };
    const press = (e: PointerEvent) => {
      move(e);
      pressed = pointer !== null && e.target === canvas;
    };

    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    watcher.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
    };
  }, [scene, cellFor, fps]);

  return <canvas ref={ref} aria-hidden className={className} />;
}

/** Fills one grid cell, leaving the thin gap that makes it read as a pixel. */
export function fillCell(ctx: CanvasRenderingContext2D, x: number, y: number, cell: number, size = 1) {
  const gap = cell > 7 ? 1 : 0.6;
  ctx.fillRect(x * cell, y * cell, size * cell - gap, size * cell - gap);
}
