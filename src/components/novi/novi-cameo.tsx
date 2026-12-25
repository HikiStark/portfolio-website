"use client";

import type { Novi } from "@/lib/novi";
import { useRef } from "react";
import { NoviCanvas } from "./novi-canvas";

/** How much of Novi stays hidden while waiting: only the antenna shows. */
const WAITING = 0.8;

/** Novi hides behind the lower edge of a card and comes up when the card is hovered, focused or, on touch, seen. */
export function NoviCameo({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  function onReady(novi: Novi) {
    const card = box.current?.closest("a");
    if (!card) return;
    let up = false;
    const show = () => {
      if (up) return;
      up = true;
      novi.rise(0);
      novi.play("peek");
    };
    const hide = () => {
      up = false;
      novi.rise(WAITING);
    };
    hide();

    if (window.matchMedia("(hover: hover)").matches) {
      card.addEventListener("pointerenter", show);
      card.addEventListener("pointerleave", hide);
      card.addEventListener("focus", show);
      card.addEventListener("blur", hide);
      if (card.matches(":hover")) show();
      return () => {
        card.removeEventListener("pointerenter", show);
        card.removeEventListener("pointerleave", hide);
        card.removeEventListener("focus", show);
        card.removeEventListener("blur", hide);
      };
    }
    const watcher = new IntersectionObserver(([entry]) => (entry.isIntersecting ? show() : hide()), { threshold: 0.7 });
    if (box.current) watcher.observe(box.current);
    return () => watcher.disconnect();
  }

  return (
    <div ref={box} className={className}>
      <NoviCanvas onReady={onReady} span={1.6} floor={0} hidden className="size-full" />
    </div>
  );
}
