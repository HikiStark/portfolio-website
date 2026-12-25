"use client";

import { useEffect, useRef, useState } from "react";
import type { Section } from "@/content/cv";
import type { Novi } from "@/lib/novi";
import { cn } from "@/lib/utils";
import { NoviCanvas } from "./novi-canvas";

/** A process that Novi acts out, step by step. Picking a step keeps Novi on it. */
export function NoviSteps({ steps }: { steps: NonNullable<Section["steps"]> }) {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);
  const [novi, setNovi] = useState<Novi | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const act = steps[active].act;
    if (!novi || !act) return;

    const stand = (instantly: boolean) => {
      const box = stage.current?.getBoundingClientRect();
      const item = list.current?.children[active]?.getBoundingClientRect();
      if (!box || !item) return;
      // Next to each other Novi stands above the step, otherwise in the middle.
      const inRow = item.width < box.width / 3;
      const x = inRow ? item.left + item.width / 2 - box.left : box.width / 2;
      // Both arms need room.
      const arm = box.height * 0.8;
      novi.moveTo(Math.min(Math.max(x, arm), box.width - arm), instantly);
    };
    stand(false);
    const resize = () => stand(true);
    window.addEventListener("resize", resize);

    let left = false;
    const perform = () =>
      novi.play(act, () => {
        if (left) return;
        if (picked) perform();
        else setActive((active + 1) % steps.length);
      });
    perform();
    return () => {
      left = true;
      window.removeEventListener("resize", resize);
    };
  }, [novi, active, picked, steps]);

  return (
    <div>
      <div ref={stage} className="pixel-paper overflow-hidden border border-ink bg-hover" data-cursor="none">
        <NoviCanvas
          onReady={(n) => {
            setNovi(n);
            return () => setNovi(null);
          }}
          span={1.62}
          floor={0.1}
          follow={0.4}
          loadingAt="50%"
          className="h-[190px] w-full md:h-[270px]"
        />
      </div>
      <ol ref={list} className="grid grid-cols-2 gap-x-3 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => {
                setActive(i);
                setPicked(true);
              }}
              className="group flex h-full w-full flex-col items-start pt-5 pb-4 text-left focus-visible:outline-none"
            >
              <span
                aria-hidden
                className={cn(
                  "pixel-bar mb-4 h-[7px] transition-[width,background-color] duration-300 ease-[steps(8)]",
                  i === active ? "w-full bg-signal" : "w-[28px] bg-line group-hover:w-[56px] group-hover:bg-brand group-focus-visible:w-[56px] group-focus-visible:bg-brand",
                )}
              />
              <span className="text-[18px] leading-tight font-medium text-ink group-hover:text-brand">
                {i + 1}. {step.title}
              </span>
              {step.text && <span className="mt-2 text-[15.5px] leading-snug text-body">{step.text}</span>}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
