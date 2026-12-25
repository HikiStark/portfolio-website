"use client";

import { clamp, hash, PALETTE, parse, type PixelColor, type Sprite } from "@/lib/pixels";
import { fillCell, PixelCanvas, type Stage } from "./pixel-canvas";

// One small looping film per step of "How I work". Each one plays out the sentence below it.

export const SCENES = ["listen", "prototype", "build", "improve"] as const;
export type SceneName = (typeof SCENES)[number];

const COLS = 34;
const cellFor = (width: number) => width / COLS;

type Pen = {
  dot: (x: number, y: number, c: PixelColor) => void;
  box: (x: number, y: number, w: number, h: number, c: PixelColor) => void;
  frame: (x: number, y: number, w: number, h: number, c: PixelColor) => void;
  art: (sprite: Sprite, x: number, y: number, swap?: Partial<Record<PixelColor, PixelColor>>) => void;
};

function penFor({ ctx, cell }: Stage): Pen {
  const dot: Pen["dot"] = (x, y, c) => {
    ctx.fillStyle = PALETTE[c];
    fillCell(ctx, Math.round(x), Math.round(y), cell);
  };
  const box: Pen["box"] = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  };
  return {
    dot,
    box,
    frame: (x, y, w, h, c) => {
      box(x, y, w, 1, c);
      box(x, y + h - 1, w, 1, c);
      box(x, y, 1, h, c);
      box(x + w - 1, y, 1, h, c);
    },
    art: (sprite, x, y, swap) => {
      for (const p of sprite.pixels) dot(x + p.x, y + p.y, swap?.[p.c] ?? p.c);
    },
  };
}

/** How far a moment has come between two points in time, eased, 0 to 1. */
const span = (t: number, from: number, to: number) => {
  const k = clamp((t - from) / (to - from));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// "b" is the shirt and gets swapped per person.
const PERSON = parse([".kkkk.", ".kffk.", ".ffff.", "..ff..", ".bbbb.", "bbbbbb", "bbbbbb"]);
const BOSS = parse([".kkkk.", ".kffk.", ".ffff.", "..ff..", ".wwww.", "kkwokk", "kkkokk"]);
const POINTER = parse(["k....", "kk...", "kwk..", "kwwk.", "kwwwk", "kkkk."]);
const TICK = parse(["....b", "...bb", "b.bb.", "bbb..", ".b..."]);
const SMALL_TICK = parse(["...o", "o.o.", ".o.."]);
const CROSS = parse(["o.o", ".o.", "o.o"]);

/** Three people talk, the last one is the CEO. What they say becomes notes. */
function listen(pen: Pen, t: number) {
  pen.box(0, 21, COLS, 1, "k");
  pen.box(24, 6, 10, 14, "w");
  pen.frame(24, 6, 10, 14, "k");
  pen.box(27, 5, 4, 2, "o");

  const people = [
    { x: 0, art: PERSON, shirt: "s" },
    { x: 8, art: PERSON, shirt: "b" },
    { x: 16, art: BOSS, shirt: "b" },
  ] as const;
  people.forEach(({ x, art, shirt }, i) => {
    const s = t - i * 1.9;
    const talking = s > 0.1 && s < 1.5;
    pen.art(art, x, 14 - (talking && Math.floor(s * 6) % 2 ? 1 : 0), { b: shirt });
    if (talking) {
      const up = s < 0.2 ? 1 : 0;
      pen.box(x, 5 + up, 7, 5, "b");
      pen.box(x + 2, 10 + up, 2, 1, "b");
      pen.dot(x + 2, 11 + up, "b");
      const said = Math.floor((s - 0.2) / 0.22);
      if (s < 1.05) for (let d = 0; d < 3; d++) if (said >= d) pen.dot(x + 1 + d * 2, 7 + up, "w");
    }
    const y = 9 + i * 4;
    for (let d = 0; d < 6; d++) {
      const k = span(s, 1.0 + d * 0.06, 1.6 + d * 0.06);
      if (k <= 0) continue;
      const fromX = x + 1 + (d % 3) * 2;
      pen.dot(mix(fromX, 26 + d, k), mix(7, y, k) - Math.sin(k * Math.PI) * 4, k < 1 ? "o" : "k");
      if (k === 1 && d < 4) pen.dot(26 + d, y + 1, "s");
    }
  });
}

/** A quick interface puts itself together, with example data, and someone can already click it. */
function prototype(pen: Pen, t: number, still: boolean) {
  const dashed = t < 0.7;
  for (let x = 0; x < 30; x++)
    for (let y = 0; y < 20; y++) {
      const edge = x === 0 || y === 0 || x === 29 || y === 19;
      if (edge && (!dashed || (x + y + Math.floor(t * 8)) % 3)) pen.dot(2 + x, 1 + y, dashed ? "s" : "k");
      else if (!edge && !dashed) pen.dot(2 + x, 1 + y, "w");
    }
  if (dashed) return;

  const drop = (at: number, y: number) => mix(y - 6, y, span(t, at, at + 0.3));
  // Title bar
  if (t > 0.7) {
    pen.box(3, 2, 28, 2, "k");
    pen.dot(4, 2, "o");
    pen.dot(6, 2, "y");
  }
  // Menu
  for (let i = 0; i < 4; i++) if (t > 1 + i * 0.15) pen.box(4, drop(1 + i * 0.15, 6 + i * 3), 5, 2, i === 0 ? "b" : "s");
  // Example data: a chart that changes when the button is clicked
  const clicked = t > 4.1;
  const before = [3, 5, 2, 4, 3];
  const after = [3, 4, 5, 6, 8];
  if (t > 1.7) pen.box(12, 14, 17, 1, "k");
  before.forEach((h, i) => {
    const grow = span(t, 1.8 + i * 0.12, 2.2 + i * 0.12);
    const high = Math.round(clicked ? mix(h, after[i], span(t, 4.2 + i * 0.08, 4.6 + i * 0.08)) : h * grow);
    if (high > 0) pen.box(13 + i * 3, 14 - high, 2, high, clicked && i === 4 ? "o" : "b");
  });
  // Button
  if (t > 2.7) {
    const pressed = t > 4 && t < 4.3;
    pen.box(21, drop(2.7, 16) + (pressed ? 1 : 0), 8, pressed ? 2 : 3, clicked ? "b" : "o");
    if (t > 3) pen.box(23, 17, 4, 1, "w");
    pen.box(12, 16, 6, 1, "s");
    pen.box(12, 18, 4, 1, "s");
  }
  if (t > 3.1 && !still) {
    const k = span(t, 3.1, 3.9);
    pen.art(POINTER, mix(27, 25, k), mix(5, 15, k));
  }
}

/** Tests turn green one by one, the gate stays shut until a person presses the button. */
function build(pen: Pen, t: number) {
  const approved = t > 3.9;
  // Tests
  for (let i = 0; i < 3; i++) {
    const at = 0.3 + i * 0.8;
    const done = t > at + 0.6;
    const y = i * 4;
    pen.box(0, y, 11, 3, "s");
    pen.box(0, y, Math.round(11 * span(t, at, at + 0.6)), 3, "b");
    if (done) pen.art(SMALL_TICK, 12, y);
  }
  // The person who decides
  const reach = span(t, 3.2, 3.8) - span(t, 4.3, 4.8);
  pen.art(PERSON, 27, 4, { b: "o" });
  pen.box(mix(25, 23, reach), mix(9, 7, reach), Math.round(mix(2, 5, reach)), 1, "f");
  // The button
  const waiting = t > 2.6 && !approved;
  const glow = waiting && Math.floor(t * 5) % 2 === 0;
  pen.box(19, 9, 5, 2, "k");
  pen.box(20, approved && t < 4.3 ? 8 : 7, 3, approved && t < 4.3 ? 1 : 2, approved ? "b" : glow ? "y" : "o");
  // The line behind the gate
  pen.box(0, 20, COLS, 2, "k");
  for (let x = 0; x < COLS; x += 3) pen.dot((x + (approved ? Math.floor(t * 9) : 0)) % COLS, 21, "s");
  const run = approved ? (t - 4.2) * 9 : 0;
  for (let i = 0; i < 4; i++) {
    const x = 12 - i * 5 + Math.max(0, run);
    if (x > COLS || x < -4) continue;
    pen.box(x, 16, 4, 4, i % 2 ? "s" : "b");
    pen.dot(x + 1, 17, "w");
  }
  const lift = Math.round(span(t, 3.95, 4.3) * 4);
  pen.box(18, 13, 2, 2, approved ? "b" : "o");
  pen.box(18, 15, 2, 5 - lift, "k");
}

const LANES = [3, 10, 17];
const GUARD = 17;

/** A mistake gets through, a person corrects it, the correction becomes a guard, the next mistake is caught. */
function improve(pen: Pen, t: number, still: boolean) {
  const learned = t > 4;
  LANES.forEach((y, i) => {
    for (let x = 0; x < COLS; x += 2) pen.dot(x, y + 3, "s");
    // Good results always pass.
    if (i !== 1)
      for (let n = 0; n < 2; n++) {
        const x = ((t * 6 + n * 18 + i * 7) % (COLS + 4)) - 4;
        pen.box(x, y - 1, 3, 3, "b");
        pen.dot(x + 1, y, "w");
      }
    if (i !== 1 || learned) {
      const fresh = i === 1 && t < 4.5;
      pen.box(GUARD, y - 3, 2, 6, fresh ? "y" : "k");
      pen.dot(GUARD, y - 1, "y");
      pen.dot(GUARD + 1, y - 1, "y");
    }
  });
  const y = LANES[1];

  // 1. The mistake gets through and is noticed, 2. corrected, 3. sent back as a guard.
  if (t < 3.1) {
    const x = mix(-4, 27, clamp(t / 1.5));
    const fixed = t > 2.5;
    pen.box(x, y - 1, 3, 3, fixed ? "b" : "o");
    if (fixed) pen.dot(x + 1, y, "w");
    else if (t > 1.5 && Math.floor(t * 6) % 2) pen.art(CROSS, 27, y - 5);
  } else if (!learned) {
    const k = span(t, 3.1, 4);
    pen.box(mix(27, GUARD, k), y - 1 - Math.sin(k * Math.PI) * 5, 2, 2, "y");
  }
  if (t > 1.6 && t < 3.6 && !still) {
    const k = span(t, 1.6, 2.4);
    pen.art(POINTER, mix(33, 28, k), mix(20, y + 1, k));
  }

  // 4. The next mistake stops at the guard and falls apart.
  if (t > 4.6 && t < 5.7) pen.box(mix(-4, GUARD - 3, clamp((t - 4.6) / 1.1)), y - 1, 3, 3, "o");
  if (t >= 5.7 && t < 6.5)
    for (let i = 0; i < 9; i++) {
      const age = t - 5.7;
      const px = GUARD - 2 - hash(i, 1) * 14 * age - (i % 3);
      const py = y - hash(i, 2) * 8 * age + 14 * age * age;
      if (py < y + 3) pen.dot(px, py, i % 3 ? "o" : "y");
    }
  if (t > 5.7) pen.art(TICK, 27, y - 3);
}

/** Length of a loop in seconds, and the moment shown when the visitor asked for less motion. */
const FILMS: Record<SceneName, { play: (pen: Pen, t: number, still: boolean) => void; length: number; poster: number }> = {
  listen: { play: listen, length: 8, poster: 4.9 },
  prototype: { play: prototype, length: 7.5, poster: 6 },
  build: { play: build, length: 8, poster: 3.1 },
  improve: { play: improve, length: 8, poster: 6.8 },
};

const PAINTERS = Object.fromEntries(
  SCENES.map((name) => {
    const { play, length, poster } = FILMS[name];
    return [name, () => (stage: Stage) => play(penFor(stage), stage.still ? poster : stage.t % length, stage.still)];
  }),
) as Record<SceneName, () => (stage: Stage) => void>;

export function WorkScene({ name, className }: { name: SceneName; className?: string }) {
  return <PixelCanvas scene={PAINTERS[name]} cell={cellFor} fps={16} className={className} />;
}
