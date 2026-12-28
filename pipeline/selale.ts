// Where the Düden goes over the cliffs into the sea: Aşağı Düden Şelalesi, or Karpuzkaldıran. The map's coast follows the top of the
// cliff here, so the foot, the brow, the pool behind the lips and the way every strand of water takes were read off satellite images;
// what it looks like off photographs taken from boats, from drones and from the railing.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { clamp, fbm, hash, inside, noise, smooth, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Fall, Roof } from "./shapes.ts";

const HERE = GX < 8010 && GX + TW > 7860 && GY < 380 && GY + TH > 220;
const FOOT: P[] = [[7908.6, 240], [7911, 250], [7916.5, 262], [7920.5, 268.5], [7926, 269], [7931, 272.5], [7932.5, 278], [7931.5, 283], [7935, 287.5], [7938.5, 292], [7942.5, 297.5], [7944, 301.5], [7947, 304], [7952, 306], [7956, 309.6], [7961, 309], [7967, 310.5], [7971, 316], [7971.5, 324], [7975, 331], [7981, 337]];
const BROW: P[] = [[7890, 200], [7890, 226], [7892.5, 250], [7894, 266], [7896, 280], [7899.5, 291], [7903.5, 300], [7904.4, 303.2], [7907, 302.4], [7909, 305], [7911.6, 307.6], [7914.6, 307], [7917, 303.5], [7922, 302.5], [7928, 304], [7931.5, 309], [7931, 315], [7932, 318.6], [7935, 320], [7939.5, 322.6], [7944, 324.4], [7948, 326], [7954, 329.5], [7960, 334.5], [7966, 341], [7971, 349], [7978, 360], [7988, 376]];
const TOP: P[] = [...BROW, [7988, 420], [7840, 420], [7840, 200]], SIDE: P[] = [[7908.6, 200], ...FOOT, [7987.8, 343.7], [7997.5, 360], [8004, 376]];
const POOL: P[] = [[7905, 340], [7918, 342], [7924, 335], [7931, 331.5], [7939, 331], [7947, 329], [7947.6, 326], [7944, 324.4], [7939.5, 322.6], [7935, 320], [7932, 318.6], [7930, 321.5], [7924, 323.5], [7918.5, 321], [7915.5, 314], [7914.6, 307], [7911.6, 307.6], [7910.4, 308.6], [7907, 302.4], [7904.4, 303.2], [7907.6, 311], [7907, 320], [7904, 332]];
/** The pool's level, and the lawns above it. */
const LEVEL = 37.7, plateau = (x: number, y: number) => 41.4 - Math.max(0, 335 - y) * 0.052 - Math.max(0, x - 7872) * 0.02;

/** Every strand from its lip to the sea: x, y, height, how wide. Two thin ones, the cascade in the west, the curtain in the east. */
const STRANDS: { w: number; wash?: number; path: [number, number, number, number][] }[] = [
  { w: 3, path: [[7905.7, 302.9, LEVEL, 1.9], [7907.3, 300.6, 30, 2], [7909, 298.4, 20.5, 2.6], [7913.4, 294, 12.5, 5], [7921.4, 287.6, 3.4, 7.4], [7925.4, 284.4, 0, 8]] },
  { w: 9, wash: 13, path: [[7913, 307.4, LEVEL, 3], [7914.7, 305.2, 31, 3], [7916.6, 302.6, 24.5, 4.6], [7919.4, 299.2, 18, 10], [7925.6, 291.5, 8, 12.6], [7932.4, 284.4, 0, 14]] },
  { w: 1.6, path: [[7931, 314.4, LEVEL, 0.9], [7932.8, 311.4, 28, 1.2], [7938.4, 305.6, 8, 1.7], [7943.8, 301.4, 0, 2.2]] },
  { w: 5, path: [[7933.5, 319.2, LEVEL, 2.4], [7935.4, 316.4, 30, 3.2], [7938.6, 312, 20, 7], [7943.2, 306.4, 6, 8], [7946.2, 303.2, 0, 9]] },
  { w: 6, wash: 16, path: [[7937.4, 321.2, LEVEL, 3], [7939.4, 318.2, 30, 3.8], [7942.4, 314, 20, 7.4], [7946.6, 308.2, 6, 8.4], [7949.4, 304.6, 0, 9]] },
  { w: 6, path: [[7942.2, 323.4, LEVEL, 4.2], [7944.1, 320.2, 30, 5], [7946.6, 316, 20, 7.6], [7950.6, 310.2, 6, 8.4], [7953.2, 306.4, 0, 9]] },
  { w: 1.4, path: [[7947.2, 325.4, LEVEL, 0.8], [7949.2, 321.6, 28, 0.9], [7952.4, 316.2, 12, 1.1], [7956.6, 309.4, 0, 1.5]] },
];
/** The terrace across the river, on beams, and which of its sides look down on water. */
const TERRACE: P[] = [[7895.9, 344.1], [7898.9, 340.2], [7902.4, 335.8], [7906.3, 339], [7911.3, 338.5], [7919, 344.7], [7918.8, 347.1], [7922.5, 349.9], [7918.3, 355.4], [7915.7, 358.9], [7912.8, 356.7], [7907.3, 356.9], [7901, 351.7], [7899.8, 346.8]], OPEN = [[2, 7], [9, 13]];
/** Which way the foam drifts. */
const DRIFT: P = [0.968, -0.251];
const FALLS: Fall[] = STRANDS.map(({ w, wash = 0, path }, i) => { const [a, z] = [path[0], path.at(-1)!], out = Math.hypot(z[0] - a[0], z[1] - a[1]); return { k: "fall", x: a[0], y: a[1], dx: (z[0] - a[0]) / out, dy: (z[1] - a[1]) / out, w, t: a[2], out, seed: 7900 + i * 37, path, wash, drift: DRIFT }; });

/** The coast with the foot of the cliff in it, instead of its brow. */
export function trueFoot(coast: P[]): P[] {
  const mine = coast.map(([x, y]) => x > 7895 && x < 7985 && y > 236 && y < 341), a = mine.indexOf(true), b = mine.lastIndexOf(true);
  return a < 0 ? coast : [...coast.slice(0, a), ...FOOT, ...coast.slice(b + 1)];
}

const toLine = (l: P[], x: number, y: number) => { let d = 1e9; for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], ex = l[i][0] - ax, ey = l[i][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); } return d; };
/** Metres from the edge of the nearest strand: spray keeps the rock there green. */
const toWater = (x: number, y: number) => Math.min(...STRANDS.flatMap(s => s.path.slice(1).map((q, i) => toLine([[s.path[i][0], s.path[i][1]], [q[0], q[1]]], x, y) - Math.max(q[3], s.path[i][3]) / 2)));
/** The cliff round the falls, where only what is placed here grows. */
export const selale = (x: number, y: number) => HERE && x > 7888 && x < 7986 && y > 244 && y < 345 && (!inside(TOP, x, y) || inside(TERRACE, x, y));
/** How green the cliff is: 1 mossy beside the water, 0 bare where the sun dries it, undefined away from here. */
export const damp = (x: number, y: number) => (x > 7880 && x < 8000 && y > 236 && y < 376 ? 1 - smooth(3, 9, toWater(x, y)) : undefined);

/** Rock on the cliff, lawn above it, the pool; and the ground's shape. After the river's bed is dug. */
export function selaleGround(paint: Kit["paint"], ter: Float32Array, classAt: (x: number, y: number) => number, coastAt: (x: number, y: number) => number) {
  if (!HERE) return;
  const cell = (x: number, y: number, c: number, only: (o: number) => boolean) => paint([[x, y], [x + 0.51, y], [x + 0.51, y + 0.51], [x, y + 0.51]], c, only);
  for (let y = 240; y < 372; y += 0.5) for (let x = 7886; x < 7990; x += 0.5) {
    if (x < GX || y < GY || x > GX + TW || y > GY + TH || coastAt(x, y) <= 0) continue;
    const px = x + (noise(x / 4, y / 4, 1170) - 0.5) * 3, py = y + (noise(x / 4, y / 4, 1171) - 0.5) * 3;
    if (!inside(TOP, px, py)) cell(x, y, C.ROCK, () => true); else if (y < 344 && x > 7900 && !inside(POOL, x + 0.25, y + 0.25)) cell(x, y, C.LAWN, o => o === C.RIVER || o === C.REEDS);
  }
  paint(POOL, C.RIVER); paint(TERRACE, C.PAVE);
  for (let y = Math.max(GY, 226); y < Math.min(GY + TH, 384); y++) for (let x = Math.max(GX, 7864); x < Math.min(GX + TW, 8004); x++) {
    const k = (Math.round(y) - GY) * TW + Math.round(x) - GX, c = classAt(x, y); if (coastAt(x, y) <= 0) continue;
    const hold = smooth(226, 244, y) * (1 - smooth(362, 384, y)) * smooth(7864, 7880, x) * (1 - smooth(7984, 8004, x)), up = plateau(x, y);
    if (inside(POOL, x, y)) { ter[k] = LEVEL; continue; }
    if (c === C.RIVER) continue;
    const foot = toLine(SIDE, x, y), brow = toLine(BROW, x, y);
    let h: number;
    if (inside(TOP, x, y)) h = up - 1.2 * (1 - smooth(0, 5, brow)); else {
      const raw = foot / (foot + brow + 0.01), t = clamp(raw + (fbm(x / 6, y / 6, 1172) - 0.5) * 0.5 * raw * (1 - raw) * 4 * 0.6, 0, 1);
      // boulders at the foot, a slope of rubble, then the wall
      h = up * (0.05 * smooth(0, 0.08, t) + 0.11 * smooth(0.08, 0.3, t) + 0.24 * smooth(0.25, 0.6, t) + 0.2 * smooth(0.6, 0.72, t) + 0.38 * smooth(0.76, 0.96, t)) + (noise(x / 2.6, y / 2.6, 1173) - 0.5) * 3.4 * smooth(0.05, 0.3, t) * (1 - smooth(0.85, 1, t));
    }
    ter[k] += (Math.max(0.6, h) - ter[k]) * hold;
  }
  // the rock stands back behind the water
  for (const f of FALLS) for (const [i, q] of f.path!.entries()) if (i) {
    const p = f.path![i - 1], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 3);
    for (let j = 0; j <= n; j++) { const t = j / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, z = p[2] + (q[2] - p[2]) * t, w = (p[3] + (q[3] - p[3]) * t) / 2 + 0.8; for (let v = -w; v <= w; v += 0.5) { const ix = Math.round(x - f.dy * v - GX), iy = Math.round(y + f.dx * v - GY); if (ix < 0 || iy < 0 || ix >= TW || iy >= TH || inside(TOP, ix + GX, iy + GY)) continue; const k = iy * TW + ix; if (ter[k] > 0) ter[k] = Math.max(0.3, Math.min(ter[k], z - 0.9)); } }
  }
}

export function selaleShapes(kit: Kit & { classAt(x: number, y: number): number; tree(x: number, y: number, r: number, kind: "leaf" | "bush", seed: number): void }) {
  if (!HERE) return;
  const { add, heightAt, tree, classAt } = kit, { prism, boulder } = builder(kit), plain = { roof: Roof.PLAIN, bright: true };
  for (const f of FALLS) add(f);
  const blade = (x: number, y: number, h: number, tall: number, lean: number, k: number, tones: number[]) => { const a = hash(k, 1174) * 6.283; add({ k: "limb", from: [x, y, h], to: [x + Math.cos(a) * lean, y + Math.sin(a) * lean, h + tall], r0: 0.2, r1: 0.07, c: pick(tones, hash(k, 1175)), airy: true, dark: true }); };
  const GREEN = [0x6f9a3c, 0x82ab46, 0x568030, 0x94b254, 0x3f7030];
  // the rock between the arms carries a thicket of trees and reeds, and there is one by the western lip
  for (const [x, y, r] of [[7919, 313, 3.4], [7924, 318, 3.6], [7927.5, 311.5, 3.3], [7921.5, 307, 2.8], [7917.6, 317.6, 2.4], [7929, 318, 2.2], [7908.8, 307.4, 1.9], [7903.2, 307, 2], [7902, 311.6, 2.2]] as [number, number, number][]) tree(x, y, r, "leaf", Math.round(x * 7 + y));
  for (let k = 0; k < 240; k++) { const x = 7915.5 + hash(k, 1176) * 16, y = 303.5 + hash(k, 1177) * 18; if (inside(TOP, x, y) && !inside(POOL, x, y)) blade(x, y, heightAt(x, y), 1.8 + hash(k, 1178) * 2.2, 0.9, k, GREEN); }
  // moss hangs down the noses that part the curtain
  for (const [x, y, w, long] of [[7935.6, 319.8, 2.4, 13], [7940, 321.9, 1.4, 10], [7932.2, 316.8, 1.6, 12], [7945.6, 324.2, 1.3, 14], [7909.6, 304.6, 2.6, 12], [7950, 326.6, 3, 9], [7927, 303.4, 5, 10], [7919.6, 302.6, 2.4, 9]] as [number, number, number, number][]) for (let k = 0; k < w * long * 1.1; k++) {
    const s = Math.round(x * 13) + k * 7, down = hash(s, 1180) ** 1.3, o = (hash(s, 1179) - 0.5) * w * (1 - down * 0.6), z = LEVEL + 0.4 - down * long, r = (0.55 + hash(s, 1181) * 0.6) * (1 - down * 0.35);
    add({ k: "tree", x: x + o * 0.86 + 0.4 + down * long * 0.12, y: y + o * 0.5 - 0.6 - down * long * 0.2, b: z - 1, r, h: 1, kind: "bush", seed: s });
  }
  // cushions of moss and shrubs down both sides, tamarisks on the western slope
  for (let k = 0; k < 420; k++) {
    const x = 7892 + hash(k, 1183) * 84, y = 246 + hash(k, 1184) * 96, c = classAt(x, y); if (c !== C.ROCK) continue;
    const d = toWater(x, y), h = heightAt(x, y), wet = 1 - smooth(2, 8, d); if (d < 1.2 || h < 2) continue;
    const thicket = Math.max(0, 1 - Math.hypot((x - 7909) / 9, (y - 287) / 9)); if (hash(k, 1185) < wet * 0.75 + thicket * 0.8 + 0.035) tree(x, y, 0.8 + hash(k, 1186) * (thicket > 0.2 ? 1.5 : 1), "bush", k);
  }
  // boulders: a heap of mossy ones by each arm, grey and tan ones along the foot, two in the foam
  const WETROCK = [0x8a8a3c, 0xa39a45, 0x6f7f38, 0xb39f52, 0x7d7440], DRY = [0xb7ab98, 0xc9b594, 0xa89a86, 0xd3c2a2, 0x9b9184];
  ([[7925, 272, 2.8], [7929, 275, 3.2], [7930.6, 279.4, 2.6], [7927, 278.6, 2.4], [7923, 269.6, 2], [7932.6, 274.4, 1.7], [7961, 312.6, 2.8], [7965.6, 313.4, 3.1], [7968.6, 317.6, 2.7], [7963.4, 317.4, 2.6], [7969.6, 312.6, 1.8], [7972.4, 319.6, 1.9], [7959, 309.6, 1.6]] as [number, number, number][]).forEach(([x, y, r], k) => boulder(x, y, r, 900 + k, WETROCK));
  for (const [i, [x, y, r]] of ([[7941.6, 292.6, 1.9], [7955, 300.6, 2.4], [7951.4, 299.6, 1.2]] as [number, number, number][]).entries()) boulder(x, y, r, 940 + i, [0x6b6a5c, 0x57594f]);
  let n = 0; walk(FOOT, 2.6, 1, (x, y, dx, dy) => { const k = 960 + n++, d = toWater(x, y); if (d < 5 || hash(k, 1193) < 0.2) return; const o = (hash(k, 1194) - 0.45) * 4; boulder(x + dy * o, y - dx * o, 1 + hash(k, 1195) ** 2 * 2.4, k, DRY); });
  // a railing of brown wood along the edge, and round the terrace over the river
  const deck = Math.max(...TERRACE.map(q => heightAt(...q))) + 0.1, bar = (a: P, b: P, h: number, r: number) => add({ k: "limb", from: [...a, h], to: [...b, h], r0: r, r1: r, c: 0x8a5a3a, airy: true, dark: true });
  prism(TERRACE, deck - 0.4, deck + 0.12, { ...plain, wc: 0x7a5a44, rc: 0xd8c3ac });
  for (const [a, b] of OPEN) for (let i = a; i < b; i++) { const p = TERRACE[i], q = TERRACE[i + 1]; for (const h of [0.6, 1.2]) bar(p, q, deck + h, 0.1); walk([p, q], 1.6, 0, (x, y) => add({ k: "limb", from: [x, y, deck - 0.3], to: [x, y, deck + 1.35], r0: 0.14, r1: 0.14, c: 0x6f452c, airy: true, dark: true })); }
  const rail = (l: P[]) => walk(l, 2, 0, (x, y, dx, dy) => { const g = heightAt(x, y), q: P = [x + dx * 2, y + dy * 2], z = heightAt(...q); if (classAt(x, y) === C.RIVER) return; for (const t of [0.55, 1.1]) add({ k: "limb", from: [x, y, g + t], to: [...q, z + t], r0: 0.09, r1: 0.09, c: 0x8a5a3a, airy: true, dark: true }); add({ k: "limb", from: [x, y, g - 0.2], to: [x, y, g + 1.25], r0: 0.13, r1: 0.13, c: 0x6f452c, airy: true, dark: true }); });
  rail([[7906.4, 331], [7904.6, 324], [7908.4, 318.6], [7902, 311.4]]); rail([[7900.4, 308], [7903, 297], [7893, 286], [7888.4, 279], [7890.6, 250], [7889, 226]]); rail([[7927, 341.5], [7933.4, 333.6], [7943, 337.6], [7946, 352]]);
}
