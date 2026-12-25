import { PALETTE, SPRITES, type SpriteName } from "@/lib/pixels";
import { cn } from "@/lib/utils";

/** A static pixel icon. The same art the cursor turns into. */
export function Sprite({ name, className }: { name: SpriteName; className?: string }) {
  const { w, h, pixels } = SPRITES[name];
  const size = Math.max(w, h);
  return (
    <svg
      viewBox={`${(w - size) / 2} ${(h - size) / 2} ${size} ${size}`}
      aria-hidden
      className={cn("size-12 shrink-0", className)}
    >
      {pixels.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x + 0.05} y={p.y + 0.05} width={0.9} height={0.9} fill={PALETTE[p.c]} />
      ))}
    </svg>
  );
}
