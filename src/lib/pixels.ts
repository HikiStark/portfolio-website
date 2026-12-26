// The pixel language of the site: palette, sprites, letters and noise.
// Everything drawn on a canvas and every icon comes from here.

export const PALETTE = {
  k: "#14142b", // ink
  b: "#3a2ee6", // cobalt
  s: "#8fa6ff", // sky
  o: "#ff5a1f", // safety orange
  y: "#ffc23d", // hot
  w: "#ffffff",
  // Official logo colours, only used by the logo sprites
  n: "#0047ba", // Notiva
  m: "#0033a1", // Multroid
  t: "#148a96", // InvestAZ
  p: "#6638b6", // RWU purple
  c: "#00a9ce", // RWU cyan
  r: "#d5180f", // Spectrum
  q: "#fb7268", // Soluware coral
  u: "#007db8", // Soluware blue
  // Skin and its shade, only used by the small people
  f: "#f2b48c",
  d: "#c98a66",
} as const;

export type PixelColor = keyof typeof PALETTE;

// One character is one pixel, "." is empty.
const ART = {
  part: ["bbbbb", "bssbb", "bsbbb", "bbbbo", "bbboo"],
  arrow: ["..bbbbbb", "..bbbbbb", "......bb", ".....bbb", "....bbbb", "...bbbbb", "..bbb.bb", ".bbb..bb", "bbb.....", "bb......"],
  back: ["...bb...", "..bb....", ".bb.....", "bbbbbbbb", "bbbbbbbb", ".bb.....", "..bb....", "...bb..."],
  down: ["...bb...", "...bb...", "...bb...", "bb.bb.bb", ".bbbbbb.", "..bbbb..", "...bb...", "........", "oooooooo", "oooooooo"],
  mail: ["kkkkkkkkkkkk", "kksssssssskk", "kskssssssksk", "kssksssskssk", "kssskssksssk", "kssssoossssk", "kssssssssssk", "kssssssssssk", "kkkkkkkkkkkk"],
  phone: ["bb........", "bbb.......", "bbb.......", "bb........", ".bb.......", ".bbb..bb..", "..bbbbbbb.", "...bbbbbb.", ".....bbb.."],
  smile: ["..yyyyyy..", ".yyyyyyyy.", "yyyyyyyyyy", "yykyyyykyy", "yykyyyykyy", "yyyyyyyyyy", "yykyyyykyy", "yyykkkkyyy", ".yyyyyyyy.", "..yyyyyy.."],
  now: ["...oooo...", ".oooooooo.", ".oooyyooo.", "oooyyyyooo", "ooyyyyyyoo", "ooyyyyyyoo", "oooyyyyooo", ".oooyyooo.", ".oooooooo.", "...oooo..."],
  clock: ["...kkkk...", ".kkwwwwkk.", ".kwwowwwk.", "kwwwowwwwk", "kwwwowwwwk", "kwwwooowwk", "kwwwwwwwwk", ".kwwwwwwk.", ".kkwwwwkk.", "...kkkk..."],
  speech: ["bbbbbbbbbbbb", "bbbbbbbbbbbb", "bbwwbwwbwwbb", "bbwwbwwbwwbb", "bbbbbbbbbbbb", "bbbbbbbbbbbb", "..bbb.......", "..bb........", "..b........."],
  // Roles and projects without a logo
  bolt: ["......yyyy", ".....yyyy.", "....yyyy..", "...yyyy...", "..yyyyyyyy", ".ooyyyyyy.", ".....yyy..", "....yyy...", "...ooy....", "..oo......", "..o......."],
  check: ["bbbbbbbbbbbb", "bwwwwwwwwwwb", "bwwwwwwwwowb", "bwwwwwwwoowb", "bwowwwwoowwb", "bwoowwoowwwb", "bwwoooowwwwb", "bwwwoowwwwwb", "bwwwwwwwwwwb", "bbbbbbbbbbbb"],
  rover: ["..bbb.......", "..bsb.......", "...k........", "...k...yyyy.", "...k..yyyy..", ".ssssssssss.", ".soooooooos.", ".ssssssssss.", "..k..kk..k..", ".kkk.kk.kkk.", ".kwkkwwkkwk.", ".kkk.kk.kkk."],
  terminal: ["kkkkkkkkkkkk", "kokykskkkkkk", "kkkkkkkkkkkk", "kkskkkkkkkkk", "kkkskkkkkkkk", "kkkkskkkkkkk", "kkkskkkkkkkk", "kkskkyyyykkk", "kkkkkkkkkkkk", "kkkkkkkkkkkk"],
  // Logos, redrawn as pixels: Notiva, Multroid, InvestAZ, RWU, Spectrum, Soluware
  notiva: [
    "..nnnnnnnnnnnnnn..",
    ".nnnnnnnnnnnnnnnn.",
    "nnnnnnnnnnnnnnnnnn",
    "nnnnnnwnnnwwwwwnnn",
    "nnnnwwwwwnnnwwwnnn",
    "nnnwwwwwwwwnnnwnnn",
    "nnnwwwwwwwwwwwnnnn",
    "nnnwwwwwwwwwwwwnnn",
    "nnnwwwwwwwwwwwwnnn",
    "nnnwwwwwwwwwwwwnnn",
    "nnnwwwwwwwwwwwwnnn",
    "nnnwwwwwwwwwwwwnnn",
    "nnnwwwnnnwwwwwwnnn",
    "nnnwwnnnnnnwwwwnnn",
    "nnnnnnnnnnnnnwwnnn",
    "nnnnnnnnnnnnnnnnnn",
    ".nnnnnnnnnnnnnnnn.",
    "..nnnnnnnnnnnnnn..",
  ],
  multroid: [
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmwwmmmmmwwmmmmm",
    "mmmwwwwwmmmwwwwwmmm",
    "mmwwwwwwwmwwwwwwwmm",
    "mmwwwwwwwmwwwwwwwmm",
    "mmwwwwwwwmwwwwwwwmm",
    "mmwwwwwwwmwwwwwwwmm",
    "mmwwwwwwwmwwwwwwwmm",
    "mmwwwmwwwmwwwmwwwmm",
    "mmwmmmmwwmwwmmmmwmm",
    "mmmmmmmmwmwmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmmmmm",
  ],
  investaz: [
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "tttttwttttwwwwwwwtt",
    "ttttwwwttttttttwwtt",
    "ttttwtwtttttttwwttt",
    "tttwwtwwtttttwwtttt",
    "tttwtttwttttwwttttt",
    "ttwwtttwwttwwtttttt",
    "ttwwtttwwttwwwwwwtt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
    "ttttttttttttttttttt",
  ],
  rwu: [
    "pppppp...pp..p..pp",
    "ppppppp..pp.ppp.pp",
    "ppp.ppp..ppppppppp",
    "ppp.ppp..ppppppppp",
    "pppppp...ppppppppp",
    "ppppp....pppp.pppp",
    "ppp.pp....ppp.ppp.",
    "ppp.ppp...pp...pp.",
    "..................",
    "....cccc...ccc.ccc",
    "cc..cc.cc..ccc.ccc",
    "c...cccc...ccc.ccc",
    "c..ccc..cc.ccc.ccc",
    "cc.cccccc..ccc.ccc",
    ".c.ccc.....ccc.ccc",
    ".cccccc.cc.ccc.ccc",
    "...cccccc..ccc.ccc",
    "..ccccc....ccc.ccc",
    "..cc..cc...ccccccc",
    ".ccc..ccc...ccccc.",
  ],
  spectrum: [
    "r.................r",
    "r.r.............r.r",
    "r.r.r.r.....r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "r.r.r.r.r.r.r.r.r.r",
    "...................",
    "kkkkkkkkkkkkkkkkkkk",
    "kwkwkwwwkwwkwkwwkwk",
    "kkkkkkkkkkkkkkkkkkk",
  ],
  soluware: [
    ".......qqqqqq....",
    "......qqqqqq.....",
    "....qqqqqqq......",
    "...qqqqqqq.......",
    "..qqqqqqq........",
    ".qqqqqqq.........",
    ".qqqqqq....u.....",
    "qqqqqqq....uuuu..",
    "qqqqqq.....uuuuu.",
    "qqqqqq.....uuuuuu",
    "qqqqqq.....uuuuuu",
    ".qqqqq.....uuuuuu",
    "..qqqq....uuuuuuu",
    ".....q...uuuuuuu.",
    ".........uuuuuu..",
    "........uuuuuuu..",
    ".......uuuuuuu...",
    "......uuuuuuu....",
    ".....uuuuuu......",
    "....uuuuuu.......",
  ],
} satisfies Record<string, string[]>;

export type SpriteName = keyof typeof ART;
export type Pixel = { x: number; y: number; c: PixelColor };
export type Sprite = { w: number; h: number; pixels: Pixel[] };

/** Turns rows of characters into pixels. */
export function parse(rows: string[]): Sprite {
  const pixels: Pixel[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c !== ".") pixels.push({ x, y, c: c as PixelColor });
    }),
  );
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length, pixels };
}

export const SPRITES = Object.fromEntries(
  Object.entries(ART).map(([name, rows]) => [name, parse(rows)]),
) as Record<SpriteName, Sprite>;

export const isSprite = (name: string | null | undefined): name is SpriteName => !!name && name in SPRITES;

const LETTERS: Record<string, string[]> = {
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  I: ["#", "#", "#", "#", "#"],
  K: ["#..#", "#.#.", "##..", "#.#.", "#..#"],
  S: ["#####", "#....", "#####", "....#", "#####"],
  Y: ["#...#", ".#.#.", "..#..", "..#..", "..#.."],
  " ": ["..", "..", "..", "..", ".."],
};

/** Positions of every filled block of a word, five blocks tall. */
export function word(text: string): { w: number; blocks: { x: number; y: number }[] } {
  const blocks: { x: number; y: number }[] = [];
  let left = 0;
  for (const letter of text) {
    const rows = LETTERS[letter];
    rows.forEach((row, y) => [...row].forEach((c, x) => c === "#" && blocks.push({ x: left + x, y })));
    left += rows[0].length + 1;
  }
  return { w: left - 1, blocks };
}

export function hash(x: number, y: number, seed = 0) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 144269504)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function noise(x: number, y: number, seed = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** Diagonal streaks of loose work drifting past, 0 to 1. */
export function streaks(x: number, y: number, t: number, seed = 3) {
  const along = x * 0.8 - y * 1.25;
  const across = x * 0.42 + y * 0.9;
  return 0.62 * noise(across / 13 + t * 0.05, along / 46 - t * 0.09, seed) + 0.38 * noise(across / 4.5, along / 17 - t * 0.16, seed + 9);
}

export type HeatColor = "k" | "b" | "s" | "o" | "y";

/** Heat to colour, with a little grain so the edges between colours dither. */
export function heatColor(heat: number, grain: number): HeatColor {
  const h = heat + (grain - 0.5) * 0.13;
  if (h > 0.9) return "y";
  if (h > 0.76) return "o";
  if (h > 0.63) return "s";
  if (h > 0.42) return "b";
  return "k";
}
