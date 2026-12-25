"use client";

import { useRef } from "react";
import type { Novi, NoviAct } from "@/lib/novi";
import { NoviCanvas } from "./novi-canvas";

const POKES: NoviAct[] = ["poke1", "poke2", "poke3", "dizzy"];
const SLEEPY_MS = 20_000;

/** Novi at the top of the Notiva page: waves, watches the pointer, reacts to pokes and dozes off when left alone. */
export function NoviHeader({ className }: { className?: string }) {
  const poke = useRef<() => void>(() => {});

  function onReady(novi: Novi, still: boolean) {
    if (still) return;
    let pokes = 0;
    let asleep = false;
    let timer = 0;
    const rest = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        asleep = true;
        novi.play("sleep");
      }, SLEEPY_MS);
    };
    const wake = () => {
      rest();
      if (!asleep) return;
      asleep = false;
      novi.play("wake");
    };
    poke.current = () => {
      if (asleep) return wake();
      rest();
      novi.play(POKES[pokes++ % POKES.length]);
    };
    novi.play("hello");
    rest();
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      window.clearTimeout(timer);
      poke.current = () => {};
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("scroll", wake);
    };
  }

  return (
    <button
      type="button"
      aria-label="Poke Novi"
      data-cursor="none"
      data-cursor-label="Poke Novi"
      onClick={() => poke.current()}
      className={className}
    >
      <NoviCanvas onReady={onReady} span={1.6} floor={0} loadingAt="50%" className="size-full" />
    </button>
  );
}
