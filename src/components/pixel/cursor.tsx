"use client";

import { useEffect, useRef } from "react";
import { hash, isSprite, PALETTE, SPRITES, type PixelColor, type SpriteName } from "@/lib/pixels";

// A small pixel companion next to the pointer. It rebuilds itself into a symbol
// of whatever is underneath: the logo of a company or project, an envelope on an
// email link. Set `data-cursor` and `data-cursor-label` on any element;
// `data-cursor="none"` shows the label only.
// The real pointer stays visible, so nothing gets harder to hit or read.

const SIZE = 240; // canvas, CSS pixels
const CELL = 6;
/** Logos have more pixels, so each one is smaller. */
const cellOf = (name: SpriteName) => (SPRITES[name].h > 13 ? 4 : CELL);
const REST = 2200; // ms without movement before it steps aside, so it never blocks reading
const COUNT = Math.max(...Object.values(SPRITES).map((s) => s.pixels.length));

type Look = { sprite: SpriteName; label: string; dark: boolean; hidden: boolean };

function lookAt(el: Element | null): Look {
  const dark = !!el?.closest("[data-dark]");
  const base: Look = { sprite: "part", label: "", dark, hidden: !el };
  if (!el || el.closest("input, textarea")) return { ...base, hidden: true };

  const control = el.closest("a, button");
  const marked = el.closest("[data-cursor]");
  // The innermost element wins: a link inside a marked section keeps its own symbol.
  const source = marked && (!control || control.contains(marked) || !marked.contains(control)) ? marked : control;
  if (!source) return base;
  const label = source.getAttribute("data-cursor-label") ?? "";
  if (source.hasAttribute("data-cursor"))
    return { ...base, sprite: toSprite(source), label, hidden: source.getAttribute("data-cursor") === "none" };

  const href = source.getAttribute("href") ?? "";
  if (source.hasAttribute("download")) return { ...base, sprite: "down", label };
  if (href.startsWith("mailto:")) return { ...base, sprite: "mail", label };
  if (href.startsWith("tel:")) return { ...base, sprite: "phone", label };
  return { ...base, sprite: href ? "arrow" : "part", label };
}

function toSprite(el: Element): SpriteName {
  const name = el.getAttribute("data-cursor");
  return isSprite(name) ? name : "part";
}

export function PixelCursor() {
  const box = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = box.current;
    const canvas = canvasRef.current;
    const label = labelRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !label || !ctx) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = SIZE * dpr;
    const bits = Array.from({ length: COUNT }, (_, i) => ({
      x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,
      on: false,
      size: 0,
      c: "b" as PixelColor,
      next: "b" as PixelColor,
      r: hash(i, 7, 3),
    }));

    let look: Look = { sprite: "part", label: "", dark: false, hidden: true };
    let key = "";
    const pointer = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;
    let seen = false;
    let resting = false;
    let timer: ReturnType<typeof setTimeout>;

    const become = (next: Look) => {
      const nextKey = `${next.sprite}|${next.label}|${next.dark}|${next.hidden}|${resting}`;
      if (nextKey === key) return;
      key = nextKey;
      look = next;
      const { pixels } = SPRITES[next.sprite];
      bits.forEach((bit, i) => {
        // Spread the source pixels over the new shape so it reshuffles instead of growing from a corner.
        const p = pixels[(i * 7) % pixels.length];
        const used = i < pixels.length;
        const q = used ? pixels[i] : p;
        bit.tx = q.x;
        bit.ty = q.y;
        bit.on = used && !next.hidden && !resting;
        bit.next = q.c;
      });
      label.textContent = next.label;
      label.style.opacity = next.label && !resting ? "1" : "0";
      const room = next.hidden ? 0 : SPRITES[next.sprite].w * cellOf(next.sprite) + 8;
      // Flip to the left near the right edge of the window.
      label.style.transform = `translate(${pointer.x > window.innerWidth - 300 ? "calc(-100% - 8px)" : `${16 + room}px`}, 24px)`;
      wake();
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const dx = pointer.x - at.x;
      const dy = pointer.y - at.y;
      const k = 1 - Math.exp(-dt * 18);
      at.x += dx * k;
      at.y += dy * k;
      root.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cell = cellOf(look.sprite);
      let energy = Math.abs(dx) + Math.abs(dy);
      for (const bit of bits) {
        // Loose pixels trail behind when the hand moves fast.
        const pull = 130 + bit.r * 190;
        bit.vx += ((bit.tx - bit.x) * pull - dx * bit.r * 26) * dt;
        bit.vy += ((bit.ty - bit.y) * pull - dy * bit.r * 26) * dt;
        const damp = Math.exp(-dt * 17);
        bit.vx *= damp;
        bit.vy *= damp;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        bit.size += ((bit.on ? 1 : 0) - bit.size) * (1 - Math.exp(-dt * (9 + bit.r * 14)));
        const off = Math.abs(bit.tx - bit.x) + Math.abs(bit.ty - bit.y);
        if (off < 1.5 || !bit.on) bit.c = bit.next;
        energy += off + Math.abs((bit.on ? 1 : 0) - bit.size);
        if (bit.size < 0.4) continue;
        ctx.fillStyle = look.dark && bit.c === "k" ? PALETTE.w : PALETTE[bit.c];
        // 60 is where the sprite sits inside the canvas, leaving room for stray pixels.
        ctx.fillRect(60 + Math.round(bit.x) * cell, 60 + Math.round(bit.y) * cell, cell - 0.6, cell - 0.6);
      }
      frame = energy > 1.2 ? requestAnimationFrame(draw) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const awake = () => {
      resting = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        resting = true;
        become(look);
      }, REST);
    };

    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!seen) {
        seen = true;
        at.x = pointer.x;
        at.y = pointer.y;
      }
      awake();
      become(lookAt(e.target as Element));
      wake();
    };
    const scroll = () => seen && become(lookAt(document.elementFromPoint(pointer.x, pointer.y)));
    const leave = () => become({ ...look, label: "", hidden: true });
    const press = () => {
      // A click shakes the pixels loose for a moment.
      for (const bit of bits) {
        bit.vx += (hash(bit.tx, bit.ty, 1) - 0.5) * 190;
        bit.vy += (hash(bit.tx, bit.ty, 2) - 0.5) * 190;
      }
      wake();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={box} aria-hidden className="pointer-events-none fixed top-0 left-0 z-50 will-change-transform">
      {/* The sprite starts 14px right and 16px below the pointer. */}
      <canvas ref={canvasRef} className="absolute" style={{ left: 14 - 60, top: 16 - 60, width: SIZE, height: SIZE }} />
      <span
        ref={labelRef}
        className="absolute top-0 left-0 bg-ink px-2 py-1 text-[12.5px] leading-none font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-150"
      />
    </div>
  );
}
