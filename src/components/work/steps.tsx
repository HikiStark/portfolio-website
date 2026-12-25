import { WorkScene } from "@/components/pixel/work-scenes";
import type { Section } from "@/content/cv";
import { hash, PALETTE, type PixelColor } from "@/lib/pixels";
import { cn } from "@/lib/utils";

const COLS = 22;
const ROWS = 9;

/** Loose pixels that get tidier with every step: scattered at the start, a solid block at the end. */
function Order({ step, of }: { step: number; of: number }) {
  const k = of > 1 ? step / (of - 1) : 1;
  const colors: PixelColor[] = ["o", "y", "s", "b"];
  const cells = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const r = hash(x, y, step + 3);
      // Rows fill from the bottom up as order grows.
      const settled = ROWS - y <= Math.round(k * 5);
      if (!settled && r > 0.2 * (1 - k)) continue;
      const c = settled ? "b" : colors[Math.floor(hash(y, x, step) * colors.length)];
      cells.push(<rect key={`${x}-${y}`} x={x + 0.06} y={y + 0.06} width={0.88} height={0.88} fill={PALETTE[c]} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${COLS} ${ROWS}`} aria-hidden className="w-full">
      {cells}
    </svg>
  );
}

export function Steps({ steps }: { steps: NonNullable<Section["steps"]> }) {
  return (
    <ol
      className={cn("grid gap-x-3 gap-y-9 sm:grid-cols-2", steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}
    >
      {steps.map((step, i) => (
        <li key={step.title}>
          {step.scene ? (
            <div className="border border-ink bg-white p-3">
              <WorkScene name={step.scene} className="block aspect-[34/22] w-full" />
            </div>
          ) : (
            <Order step={i} of={steps.length} />
          )}
          <p className="mt-4 text-[18px] leading-tight font-medium text-ink">
            {i + 1}. {step.title}
          </p>
          {step.text && <p className="mt-2 text-[15.5px] leading-snug text-body">{step.text}</p>}
        </li>
      ))}
    </ol>
  );
}
