// The short loading screens between pages. A wall of blocks closes over the old page, the symbol
// of the next page builds itself in a way that fits it, and the wall opens again. The page changes
// while nothing of it can be seen. The long loading screen of a first visit is in `site/intro.tsx`.

import { clamp, hash, PALETTE, SPRITES, word, type Pixel, type PixelColor, type Sprite } from "./pixels";

/** Seconds. Together about two, when the next page is ready in time. */
const CLOSE = 0.36;
const BUILD = 1.15;
const HOLD = 0.25;
const OPEN = 0.5;
/** Opens faster for a visitor who clicked or pressed a key. */
const HURRY = 0.25;
/** A page that needs longer than this is shown as it is. */
const LONGEST = 6;

/** Where a pixel is while the symbol builds (`u` 0 to 1) and the wall opens (`out` 0 to 1). Null is not there. */
type Motion = (pixel: Pixel, u: number, sprite: Sprite, out: number) => { dx?: number; dy?: number; c?: PixelColor } | null;

export type Look = {
  sprite: Sprite;
  back: PixelColor;
  /** Other colours for the symbol, so it can be seen on `back`. */
  paint?: Partial<Record<PixelColor, PixelColor>>;
  motion: Motion;
};

const ease = (n: number) => 1 - (1 - clamp(n)) ** 2;

/** Pixels fall into place, the lowest ones first. */
const fall: Motion = ({ x, y }, u, { h }) => {
  const f = (u - (1 - y / h) * 0.35 - hash(x, y) * 0.2) / 0.45;
  if (f <= 0) return null;
  return { dy: -Math.round((1 - ease(f)) * 9), c: f < 1 && hash(y, x) < 0.25 ? "y" : undefined };
};

/** Two parts come from opposite sides and lock into each other. */
const lock =
  (isFirst: (p: Pixel, s: Sprite) => boolean, dx: number, dy: number): Motion =>
  (p, u, s) => {
    const way = (isFirst(p, s) ? 1 : -1) * (1 - ease(u / 0.8));
    // The parts bounce off each other once.
    const kick = u > 0.8 && u < 0.92 ? (isFirst(p, s) ? 1 : -1) : 0;
    return u < 0.04 ? null : { dx: Math.round(dx * way) + kick * Math.sign(dx), dy: Math.round(dy * way) + kick * Math.sign(dy) };
  };

/** Milled out of the block line by line, with sparks at the tool. */
const mill: Motion = ({ x, y }, u, { w, h }) => {
  const along = y % 2 ? 1 - x / w : x / w;
  const behind = u * 1.08 - (y + along) / h;
  if (behind < 0) return null;
  return { c: behind < 0.03 ? "y" : behind < 0.07 ? "o" : undefined };
};

/** A window opens, then someone types. */
const type: Motion = ({ x, y, c }, u, { w, h }) => {
  if (Math.abs(y + 0.5 - h / 2) > (u / 0.3) * (h / 2)) return null;
  const typed = (u - 0.3) / 0.6 > (y + x / w) / h;
  return { c: c === "k" || typed ? undefined : "k" };
};

/** Columns grow like a chart. */
const grow: Motion = ({ x, y }, u, { w, h }) => {
  const f = ease((u - (x / w) * 0.5) / 0.45);
  const top = (h - 1 - y) / h;
  if (top >= f) return null;
  return { c: f < 1 && f - top < 0.12 ? "y" : undefined };
};

/** The bars of the logo swing like a signal before they settle. The plate below them stands still. */
const swing: Motion = ({ x, y, c }, u) => {
  if (c !== "r") return {};
  const height = 11 * (ease(u) + 0.5 * (1 - u) * Math.sin(u * 16 + x * 1.3));
  return 11 - y <= height ? {} : null;
};

/** Drives in over rough ground, waits, and leaves on the other side. */
const drive: Motion = ({ y }, u, { h }, out) => {
  const moving = u < 0.8 || out > 0;
  const bump = moving && y < h - 3 && Math.floor((u + out) * 16) % 3 === 0 ? -1 : 0;
  return { dx: Math.round(-44 * (1 - ease(u / 0.8)) + out * out * 260), dy: bump };
};

/** A sheet unrolls, then gets its tick. */
const tick: Motion = ({ x, y, c }, u, { w, h }) => {
  if (y / h > u / 0.4) return null;
  return { c: c === "o" && (u - 0.45) / 0.4 < x / w ? "w" : undefined };
};

function name(): Sprite {
  const { w, blocks } = word("HIKI");
  return { w, h: 5, pixels: blocks.map(({ x, y }) => ({ x, y, c: x === w - 1 && y === 0 ? "o" : "w" })) };
}

const HOME: Look = { sprite: name(), back: "b", motion: fall };
const LEGAL: Look = { sprite: SPRITES.check, back: "s", motion: tick };
const LOOKS: Record<string, Look> = {
  "/projects/notiva": { sprite: SPRITES.notiva, back: "n", motion: lock((p, s) => p.x < s.w / 2, 0, 12) },
  "/projects/agentic-engineering": { sprite: SPRITES.terminal, back: "y", motion: type },
  "/projects/multroid-robotics": { sprite: SPRITES.multroid, back: "m", motion: mill },
  "/experience/spectrum": { sprite: SPRITES.spectrum, back: "r", paint: { r: "w" }, motion: swing },
  "/experience/algoritma-investaz": { sprite: SPRITES.investaz, back: "t", motion: grow },
  "/experience/soluware": { sprite: SPRITES.soluware, back: "k", motion: lock((p) => p.c === "u", 14, 6) },
  "/experience/rwu": { sprite: SPRITES.rwu, back: "p", paint: { p: "w" }, motion: lock((p) => p.c === "c", 16, 0) },
  "/experience/rover-to-mars": { sprite: SPRITES.rover, back: "o", paint: { s: "w", b: "k" }, motion: drive },
  "/impressum": LEGAL,
  "/privacy": LEGAL,
};

/** Pages without a screen of their own get the one of the home page. */
export const lookOf = (path: string): Look => LOOKS[path] ?? HOME;

export type Cover = {
  /** The next page is there, so the wall may open. */
  arrive(): void;
  remove(): void;
};

/** Covers the page, calls `onClosed` once nothing of it can be seen, and opens after `arrive`. */
export function coverPage({ sprite, back, paint, motion }: Look, onClosed: () => void): Cover {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;z-index:100;width:100%;height:100%;cursor:none";
  const W = window.innerWidth;
  const H = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx?.scale(ratio, ratio);
  document.documentElement.append(canvas);

  const wall = PALETTE[back];
  const block = Math.max(28, Math.round(Math.max(W, H) / 26));
  const cell = Math.floor(Math.min(Math.min(W * 0.6, 440) / sprite.w, Math.min(H * 0.38, 320) / sprite.h));
  const left = Math.round((W - sprite.w * cell) / 2);
  const top = Math.round((H - sprite.h * cell) / 2 - cell);
  const dots = 16;
  const dot = Math.max(5, Math.round(Math.min(W * 0.4, 200) / dots));
  const dark = back === "y" || back === "o" || back === "s";

  const start = performance.now();
  let closed = false;
  let arrived = false;
  let hurry = false;
  let opening = 0;
  let frame = 0;

  const close = () => {
    if (closed) return;
    closed = true;
    onClosed();
  };
  const skip = () => (hurry = true);
  const remove = () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(late);
    window.clearTimeout(end);
    window.removeEventListener("pointerdown", skip);
    window.removeEventListener("keydown", skip);
    canvas.remove();
  };

  const draw = (now: number) => {
    if (!ctx) return;
    const time = (now - start) / 1000;
    const shut = time / CLOSE;
    const u = clamp((time - CLOSE * 0.4) / BUILD);
    const built = time > CLOSE * 0.4 + BUILD + HOLD;
    if (!opening && closed && arrived && (built || hurry)) opening = now;
    const out = opening ? (now - opening) / 1000 / (hurry ? HURRY : OPEN) : 0;
    if (out >= 1) return remove();

    // Both ways the wall runs along the diagonal of my logo, from bottom left to top right.
    ctx.clearRect(0, 0, W, H);
    for (let x = 0; x * block < W; x++) {
      for (let y = 0; y * block < H; y++) {
        const at = (((x * block) / W + (1 - (y * block) / H) * 0.7) / 1.7) * 0.7 + hash(x, y) * 0.3;
        const edge = opening ? out < at + 0.1 && out >= at : shut >= at && shut < at + 0.12;
        if (opening ? out >= at + 0.1 : shut < at) continue;
        ctx.fillStyle = edge ? PALETTE[hash(y, x) < 0.5 ? "y" : "k"] : wall;
        const gap = edge ? 1 : -0.5;
        ctx.fillRect(x * block, y * block, block - gap, block - gap);
      }
    }

    if (shut >= 0.6 && out < 0.35) {
      for (const p of sprite.pixels) {
        const at = motion(p, u, sprite, out);
        if (!at) continue;
        const c = at.c ?? paint?.[p.c] ?? p.c;
        if (c === back) continue;
        ctx.fillStyle = PALETTE[c];
        ctx.fillRect(left + (p.x + (at.dx ?? 0)) * cell, top + (p.y + (at.dy ?? 0)) * cell, cell - 1, cell - 1);
      }
      // The last piece of the bar waits for the page.
      const done = Math.round((arrived ? u : u * 0.9) * dots);
      for (let i = 0; i < dots; i++) {
        ctx.fillStyle = PALETTE[dark ? "k" : "y"];
        ctx.globalAlpha = i < done ? 1 : 0.22;
        ctx.fillRect((W - dots * dot) / 2 + i * dot, top + sprite.h * cell + cell * 2 + 8, dot - 1, dot - 1);
      }
      ctx.globalAlpha = 1;
    }

    if (shut >= 1) close();
    frame = requestAnimationFrame(draw);
  };

  // Frames stop in a tab that is not visible, the page still has to change and the wall to go.
  const late = window.setTimeout(close, CLOSE * 1000 + 250);
  const end = window.setTimeout(remove, LONGEST * 1000);
  window.addEventListener("pointerdown", skip, { passive: true });
  window.addEventListener("keydown", skip, { passive: true });
  frame = requestAnimationFrame(draw);

  return {
    arrive() {
      arrived = true;
    },
    remove,
  };
}
