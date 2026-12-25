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

const GLYPHS = {
  close: ["##...##", "###.###", ".#####.", "..###..", ".#####.", "###.###", "##...##"],
  send: ["...##...", "..####..", ".######.", "##.##.##", "#..##..#", "...##...", "...##...", "...##..."],
  mic: ["...##...", "..####..", "..####..", "..####..", "#.####.#", "#..##..#", ".#....#.", "..####..", "...##..."],
  stop: ["######", "######", "######", "######", "######", "######"],
};

/** One-colour interface symbol, takes the text colour. */
export function Glyph({ name, className }: { name: keyof typeof GLYPHS; className?: string }) {
  const rows = GLYPHS[name];
  const size = Math.max(rows.length, rows[0].length);
  return (
    <svg
      viewBox={`${(rows[0].length - size) / 2} ${(rows.length - size) / 2} ${size} ${size}`}
      aria-hidden
      shapeRendering="crispEdges"
      fill="currentColor"
      className={cn("size-5 shrink-0", className)}
    >
      {rows.flatMap((row, y) => [...row].map((c, x) => c === "#" && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />))}
    </svg>
  );
}
