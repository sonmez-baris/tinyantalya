// The country behind Konyaaltı: orange groves and glasshouses on the plain round Çakırlar,
// pine forest on the slopes, and bare summer pastures over 1300 m. What satellites saw growing says which is where; how it
// looks was read off satellite images of Çakırlar, Aşağıkaraman, Geyikbayırı, Feslikan and Saklıkent.
import { Cover } from "./cover.ts";
import { G, GW, GX, GY, type P, TH, TW } from "./geo.ts";
import { fbm, hash, inside, noise } from "./grid.ts";
import { C } from "./shapes.ts";

/** Where the town ends: the villages, the plain and the mountains lie west and south of this line. */
const COUNTRY: P[] = [[-8300, 8000], [-8250, 4700], [-8900, 4000], [-8800, 2100], [-8700, 900], [-8000, 250], [-7750, -400], [-7750, -1500], [-7950, -2600], [-8350, -3650], [-7350, -4000], [-6800, -4750], [-6050, -5300], [-6150, -6250], [-7250, -6350], [-7350, -8300], [-7300, -10000], [-6600, -10700], [-4000, -10700], [-3000, -12000], [-3000, -60000], [-60000, -60000], [-60000, 8000]];
export const rural = (x: number, y: number) => x < -3000 && inside(COUNTRY, x, y);
/** Above this the trees give up and the ground is stones and thin grass. */
export const alpine = (x: number, y: number, h: number) => h > 1300 + (noise(x / 420, y / 420, 710) - 0.5) * 360;

/** A plot of the plain: fields lie in a slightly crooked net. */
const U: P = [0.94, 0.342];
const plot = (x: number, y: number) => {
  const a = x * U[0] + y * U[1] + (noise(x / 160, y / 160, 711) - 0.5) * 46, b = -x * U[1] + y * U[0] + (noise(x / 160, y / 160, 712) - 0.5) * 46;
  return hash(Math.floor(a / 72), Math.floor(b / 54), 713);
};

/** Turns the open ground of the country into what grows there. Runs after the land cover has had its say. */
export function country(cls: Uint8Array, ter: Float32Array, code: Uint8Array) {
  const open = new Uint8Array(256);
  for (const c of [C.FIELD, C.PLOT, C.DUNE, C.GRASS, C.WOODS, C.CROPS, C.GROVE, C.MAQUIS]) open[c] = 1;
  for (let y = 1; y < TH - 2; y++) for (let x = 1; x < TW - 2; x++) {
    const i = y * TW + x, wx = GX + x, wy = GY + y;
    if (wx > -5900 || !rural(wx, wy)) continue;
    const h = ter[i], slope = Math.hypot(ter[i + 1] - ter[i - 1], ter[i + TW] - ter[i - TW]) / 2, k = code[i], trees = k === Cover.TREES;
    let to: number;
    if (alpine(wx, wy, h)) {   // few walls up here: most yards run out into the stones
      if (hash(Math.floor(wx / 46), Math.floor(wy / 46), 745) < 0.86) for (let j = 0; j < G; j++) for (let o = (y * G + j) * GW + x * G, e = o + G; o < e; o++) if (cls[o] === C.FENCE) cls[o] = C.SCREE;
      to = trees ? C.WOODS : slope > 0.5 && fbm(wx / 26, wy / 26, 714) > 0.46 ? C.ROCK : C.SCREE;
    }
    else if (h < 190 && slope < 0.085 + noise(wx / 60, wy / 60, 715) * 0.05 && !(wx < -9300 && wy > -2700 + (fbm(wx / 520, wy / 520, 746) - 0.5) * 1900)) {
      const v = plot(wx, wy);
      to = trees ? (v < 0.78 ? C.ORCHARD : v < 0.9 ? C.WOODS : C.LAWN) : k === Cover.BUILT ? (v < 0.4 ? C.GROVE : v < 0.7 ? C.LAWN : C.SOIL) : v < 0.34 ? C.ORCHARD : v < 0.56 ? C.CROPS : v < 0.72 ? C.SOIL : v < 0.88 ? C.DUNE : C.LAWN;
    } else to = trees ? C.WOODS : slope > 0.75 && fbm(wx / 22, wy / 22, 716) > 0.5 ? C.ROCK : fbm(wx / 34, wy / 34, 717) > 0.63 ? C.GROVE : C.MAQUIS;
    for (let j = 0; j < G; j++) for (let o = (y * G + j) * GW + x * G, e = o + G; o < e; o++) if (open[cls[o]]) cls[o] = to;
  }
}

/** Rows of trees in every plot that is an orchard: oranges mostly, here and there olives, or saplings not yet grown. */
export function groves(area: { x0: number; y0: number; x1: number; y1: number }, classAt: (x: number, y: number) => number, planted: (x: number, y: number) => boolean, tree: (x: number, y: number, r: number, kind: "leaf" | "citrus", seed: number) => void) {
  const { x0, y0, x1, y1 } = area, at = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]): P => [x * U[0] + y * U[1], -x * U[1] + y * U[0]]), A = 5.4, B = 6.2;
  const [a0, a1] = [Math.min(...at.map(q => q[0])), Math.max(...at.map(q => q[0]))], [b0, b1] = [Math.min(...at.map(q => q[1])), Math.max(...at.map(q => q[1]))];
  for (let j = Math.ceil(b0 / B); j * B < b1; j++) for (let i = Math.ceil(a0 / A); i * A < a1; i++) {
    const x = i * A * U[0] - j * B * U[1], y = i * A * U[1] + j * B * U[0];
    if (x < x0 || x > x1 || y < y0 || y > y1 || classAt(x, y) !== C.ORCHARD || !rural(x, y) || planted(x, y)) continue;
    const s = i * 7919 + j, v = plot(x, y) * 53 % 1;
    if (hash(s, 722) < 0.95) tree(x, y, v < 0.18 ? 1.15 : 1.9 + hash(s, 723) * 0.45, v > 0.82 ? "leaf" : "citrus", s);
  }
}
