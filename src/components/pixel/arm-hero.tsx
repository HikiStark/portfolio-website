"use client";

import { clamp, hash, heatColor, noise, PALETTE, streaks, word, type HeatColor, type PixelColor } from "@/lib/pixels";
import { fillCell, PixelCanvas, type Stage } from "./pixel-canvas";

// A robot arm takes loose pixels out of the field and builds a name with them.
// It is my job in one picture: messy work in, finished work out.

type Point = { x: number; y: number };
type Slot = Point & { filled: boolean; heat: number };

const LINK = 0.46; // link length as a share of the canvas height
const WRIST = 4;

const cellFor = (width: number) => (width < 640 ? 8 : 12);

function distanceToSegment(px: number, py: number, a: Point, b: Point) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const k = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(px - a.x - k * dx, py - a.y - k * dy);
}

/** Elbow position for a two-link arm, bent upwards. */
function solveElbow(shoulder: Point, wrist: Point, length: number, bend: number): Point {
  const dx = wrist.x - shoulder.x;
  const dy = wrist.y - shoulder.y;
  const d = clamp(Math.hypot(dx, dy), 0.1, length * 2 - 0.01);
  const h = Math.sqrt(length * length - (d / 2) ** 2);
  return { x: shoulder.x + dx / 2 + (-dy / d) * h * bend, y: shoulder.y + dy / 2 + (dx / d) * h * bend };
}

function scene({ cols, rows, cell, width }: { cols: number; rows: number; cell: number; width: number }) {
  const block = width < 640 ? 2 : 3;
  const name = word("HIKI");
  const floor = rows - 2;
  const wrap = Math.min(1120, width) - (width < 768 ? 40 : 80);
  const left = Math.round((width - wrap) / 2 / cell);
  const slots: Slot[] = name.blocks.map((b) => ({
    x: left + b.x * block,
    y: floor - (5 - b.y) * block,
    filled: true,
    heat: 0,
  }));

  const depth = rows * 0.5;
  const linkLength = rows * LINK;
  const heat = new Float32Array(cols * rows);

  const start = { x: left + name.w * block + 12, y: rows * 0.42 };
  const tip = { ...start };
  let baseX = clamp(tip.x + 12, 8, cols - 7);
  let angle = -Math.PI / 2; // up
  let carrying: PixelColor | null = null;
  let slot: Slot | null = null;
  let pick: Point | null = null;
  let dwell = 0;
  let finished = 0;
  let round = 0;
  let lastPointer: Point | null = null;
  let idle = 99;

  /** Take a few blocks out again, so there is always work to do and the name stays readable. */
  const loosen = () => {
    round += 1;
    [...slots]
      .sort((a, b) => hash(a.x, a.y, round) - hash(b.x, b.y, round))
      .slice(0, 6)
      .forEach((s) => (s.filled = false));
  };
  loosen();

  const drawField = ({ ctx, t }: Stage) => {
    const batches: Record<HeatColor, number[]> = { k: [], b: [], s: [], o: [], y: [] };
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const extra = heat[y * cols + x];
        const edge = depth * (0.72 + 0.62 * noise(x / 15 + t * 0.03, 4, 21));
        const fade = 1 - clamp((y - edge * 0.55) / (edge * 0.45));
        if (fade === 0 && extra < 0.12) continue;
        const grain = hash(x, y, 5);
        const s = streaks(x, y, t);
        const density = clamp((s - 0.32) * 4.4) * fade;
        if (density < grain * 0.94 + 0.04 && extra < 0.18 + grain * 0.3) continue;
        const warmth = clamp((s - 0.3) * 1.9) * (0.55 + 0.45 * fade);
        batches[heatColor(Math.max(warmth, extra), hash(x, y, 8))].push(x, y);
      }
    }
    for (const c of Object.keys(batches) as HeatColor[]) {
      ctx.fillStyle = PALETTE[c];
      const list = batches[c];
      for (let i = 0; i < list.length; i += 2) fillCell(ctx, list[i], list[i + 1], cell);
    }
  };

  const drawArm = ({ ctx }: Stage) => {
    const dir = { x: Math.cos(angle), y: Math.sin(angle) };
    const side = { x: -dir.y, y: dir.x };
    const wrist = { x: tip.x - dir.x * WRIST, y: tip.y - dir.y * WRIST };
    const shoulder = { x: baseX, y: floor - 5 };
    const elbow = solveElbow(shoulder, wrist, linkLength, baseX > tip.x ? 1 : -1);
    const thick = width < 640 ? 0.75 : 1;

    const colorAt = (x: number, y: number): PixelColor | "halo" | null => {
      const joints: [Point, number][] = [[shoulder, 2.7], [elbow, 2.4], [wrist, 1.7]];
      let near = 99;
      for (const [joint, r] of joints) {
        const d = Math.hypot(x - joint.x, y - joint.y);
        if (d < r * thick * 0.42) return "w";
        if (d < r * thick) return "k";
        near = Math.min(near, d - r * thick);
      }
      const lower = distanceToSegment(x, y, shoulder, elbow) - 1.75 * thick;
      const upper = distanceToSegment(x, y, elbow, wrist) - 1.35 * thick;
      if (lower < 0 || upper < 0) return "o";
      const grip = carrying ? block / 2 + 0.6 : block / 2 + 1.3;
      const along = (x - wrist.x) * dir.x + (y - wrist.y) * dir.y;
      const across = Math.abs((x - wrist.x) * side.x + (y - wrist.y) * side.y);
      if (along > 0 && along < 2 && across < grip + 0.5) return "k";
      if (along >= 2 && along < WRIST + 1.2 && Math.abs(across - grip) < 0.55) return "k";
      return Math.min(near, lower, upper) < 1.1 ? "halo" : null;
    };

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (Math.abs(x - baseX) > linkLength * 2 + 8) continue;
        const c = colorAt(x + 0.5, y + 0.5);
        if (!c) continue;
        if (c === "halo") ctx.clearRect(x * cell, y * cell, cell, cell);
        else {
          ctx.fillStyle = PALETTE[c];
          fillCell(ctx, x, y, cell);
        }
      }
    }

    // The carriage and the rail it drives on.
    ctx.fillStyle = PALETTE.k;
    const bx = Math.round(baseX);
    for (let x = bx - 4; x < bx + 4; x++) for (let y = floor - 3; y < floor; y++) fillCell(ctx, x, y, cell);
    for (let x = 0; x < cols; x++) fillCell(ctx, x, floor, cell);
    ctx.fillStyle = PALETTE.y;
    for (let x = bx - 3; x < bx + 3; x += 2) fillCell(ctx, x, floor - 2, cell);

    if (carrying) {
      ctx.fillStyle = PALETTE[carrying];
      fillCell(ctx, Math.round(tip.x - block / 2), Math.round(tip.y - block / 2), cell, block);
    }
  };

  const drawName = ({ ctx, t }: Stage) => {
    for (const s of slots) {
      if (s.filled) {
        ctx.clearRect(s.x * cell, s.y * cell, block * cell, block * cell);
        ctx.fillStyle = PALETTE[s.heat > 0.66 ? "y" : s.heat > 0.33 ? "o" : "b"];
        fillCell(ctx, s.x, s.y, cell, block);
      } else {
        // Empty place: a small mark, brighter where the arm is about to build.
        ctx.fillStyle = s === slot && Math.floor(t * 4) % 2 ? PALETTE.o : "#c4c8e6";
        const m = Math.floor(block / 2);
        fillCell(ctx, s.x + m, s.y + m, cell);
      }
    }
  };

  const step = ({ dt, t, pointer, pressed }: Stage) => {
    const moved = pointer && (!lastPointer || Math.hypot(pointer.x - lastPointer.x, pointer.y - lastPointer.y) > 0.3);
    idle = moved || pressed ? 0 : idle + dt;
    lastPointer = pointer;

    // The pointer warms the field and leaves a trail.
    for (let i = 0; i < heat.length; i++) heat[i] *= Math.exp(-dt * 2.6);
    if (pointer && idle < 4) {
      const r = width < 640 ? 5 : 6;
      for (let y = Math.max(0, Math.floor(pointer.y - r)); y < Math.min(rows, pointer.y + r); y++) {
        for (let x = Math.max(0, Math.floor(pointer.x - r)); x < Math.min(cols, pointer.x + r); x++) {
          const d = Math.hypot(x + 0.5 - pointer.x, y + 0.5 - pointer.y) / r;
          if (d < 1) heat[y * cols + x] = Math.max(heat[y * cols + x], 1.08 - d * d * 0.85);
        }
      }
    }
    for (const s of slots) s.heat = Math.max(0, s.heat - dt * 0.55);

    if (finished > 0) {
      finished -= dt;
      const sweep = (3.2 - finished) * 22;
      for (const s of slots) if (Math.abs(s.x - left - sweep) < 2) s.heat = 1;
      if (finished <= 0) loosen();
    }

    if (!slot && finished <= 0) {
      slot = [...slots].filter((s) => !s.filled).sort((a, b) => b.y - a.y || a.x - b.x)[0] ?? null;
      if (!slot) finished = 3.2;
    }

    let target: Point;
    let wanted: number;
    if (carrying && slot) {
      target = { x: slot.x + block / 2, y: slot.y + block / 2 };
      wanted = Math.PI / 2;
    } else {
      if (!pick) pick = { x: (slot?.x ?? left) + 6 + hash(round, Math.floor(t * 7)) * 22, y: depth * (0.35 + 0.3 * hash(3, Math.floor(t * 9))) };
      target = pointer && idle < 3 ? { x: pointer.x, y: clamp(pointer.y, 3, rows - 6) } : pick;
      if (finished > 0 && !(pointer && idle < 3)) target = { x: start.x, y: rows * 0.4 + Math.sin(t * 2) * 1.5 };
      wanted = target.y > rows * 0.6 ? Math.PI / 2 : -Math.PI / 2;
    }

    const dx = target.x - tip.x;
    const dy = target.y - tip.y;
    const d = Math.hypot(dx, dy);
    const speed = Math.min(d * 6.5, 95) * dt;
    if (d > 0.01) {
      tip.x += (dx / d) * Math.min(speed, d);
      tip.y += (dy / d) * Math.min(speed, d);
    }
    angle += (wanted - angle) * (1 - Math.exp(-dt * 7));
    // Park next to the name, and only drive in front of it when the arm would not reach.
    const clear = Math.min(left + name.w * block + 7, target.x + linkLength * 1.45);
    const rail = clamp(Math.max(target.x + (target.x + 13 > cols - 7 ? -13 : 13), clear), 7, cols - 7);
    baseX += (rail - baseX) * (1 - Math.exp(-dt * 4.5));

    if (d < 1) dwell += dt;
    else dwell = 0;

    if (carrying && slot && d < 0.7 && Math.abs(wanted - angle) < 0.25) {
      slot.filled = true;
      slot.heat = 1;
      slot = null;
      carrying = null;
      pick = null;
      dwell = 0;
    } else if (!carrying && slot && (dwell > (idle < 3 ? 0.55 : 0.12) || (pressed && d < 14))) {
      carrying = (["o", "y", "s"] as const)[Math.floor(hash(slot.x, slot.y, round) * 3)];
      dwell = 0;
    }
  };

  return (stage: Stage) => {
    if (stage.still) slots.forEach((s) => (s.filled = true));
    else if (stage.dt) step(stage);
    drawField(stage);
    drawName(stage);
    drawArm(stage);
  };
}

export function ArmHero({ className }: { className?: string }) {
  return <PixelCanvas scene={scene} cell={cellFor} className={className} />;
}
