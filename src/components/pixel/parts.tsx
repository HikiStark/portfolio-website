"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import type { SpriteName } from "@/lib/pixels";
import { cn } from "@/lib/utils";
import { Sprite } from "./sprite";

// Every role and project page is a part. Reading a page collects it.
// Kept in memory only, nothing is stored on the visitor's device.

let found: readonly string[] = [];
const listeners = new Set<() => void>();
const NONE: readonly string[] = [];

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function CollectPart({ slug }: { slug: string }) {
  useEffect(() => {
    if (found.includes(slug)) return;
    found = [...found, slug];
    listeners.forEach((l) => l());
  }, [slug]);
  return null;
}

type Part = { slug: string; name: string; href: string; sprite: SpriteName };

export function PartsTray({ parts }: { parts: Part[] }) {
  const collected = useSyncExternalStore(subscribe, () => found, () => NONE);
  const done = collected.length === parts.length;
  return (
    <div>
      <p className="text-[15px] text-white/75" aria-live="polite">
        {done
          ? "All parts found. You have read everything I put here, thank you."
          : `${collected.length} of ${parts.length} parts found. Each page you open adds one.`}
      </p>
      <ul className="mt-4 grid grid-cols-4 gap-px bg-white/15 p-px sm:grid-cols-8">
        {parts.map((p) => {
          const has = collected.includes(p.slug);
          return (
            <li key={p.slug} className="bg-ink">
              <Link
                href={p.href}
                aria-label={`${p.name}${has ? ", found" : ""}`}
                data-cursor={p.sprite}
                data-cursor-label={p.name}
                className={cn(
                  "flex aspect-square items-center justify-center transition-colors",
                  has ? "bg-white" : "bg-white/15 hover:bg-white/30",
                )}
              >
                <Sprite name={p.sprite} className={cn("size-3/5", !has && "opacity-45 grayscale")} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
