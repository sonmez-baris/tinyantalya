// Varyant, the road that winds from the top of the cliffs down to Konyaaltı's beach. Its plan is measured on satellite
// images, its heights on an aerial photograph whose camera was worked out from the map (local metres).
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { clamp, disc, fbm, hash, inside, noise, smooth, thick, walk } from "./grid.ts";
import { car, PAINT, pick } from "./props.ts";
import { C, Roof, Wall } from "./shapes.ts";

/** OpenStreetMap ways: the bends, and the street they come out on behind the beach. */
export const VARYANT = 431570954, FOOT = 614849306;
/** Metres of road between the kerbs, and of pavement on each side. */
export const ROADWAY = 10.4, PAVEMENT = 5;
const HALF = ROADWAY / 2 + PAVEMENT;
/** Where the middle stretch really runs: OpenStreetMap has it along the northern kerb. */
const NUDGED = new Map<string, P>([["-2040,-1137", [-2040, -1140]], ["-2045,-1135", [-2045, -1138.6]], ["-2057,-1132", [-2057, -1135.6]], ["-2090,-1130", [-2090, -1134.7]], ["-2106,-1134", [-2106, -1138]], ["-2123,-1143", [-2123, -1147]], ["-2146,-1156", [-2146, -1158.3]]]);
/** The road's line with its corners rounded off. */
export function bends(line: P[]): P[] {
  let p = line.map(q => NUDGED.get(`${Math.round(q[0])},${Math.round(q[1])}`) ?? q);
  for (let n = 0; n < 3; n++) p = [p[0], ...p.slice(1).flatMap((b, i): P[] => { const a = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(0.25, 7 / l); return [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [b[0] - (b[0] - a[0]) * t, b[1] - (b[1] - a[1]) * t]]; }), p.at(-1)!];
  return p;
}

/** [metres along the road from where the bends begin, height]. */
const CLIMB: P[] = [[-245, 13.1], [-200, 12.6], [-100, 10.4], [0, 8.8], [79, 9], [113, 9.8], [141, 11], [220, 15.4], [247, 17], [294, 19], [336, 20.6], [412, 25], [463, 28.6], [494, 30.6], [510, 31.6], [575, 34], [672, 35.6], [710, 35.8]];
/** The ground at the foot of the retaining walls: right of the road going up, below the big bend, and left of it, below the upper one. */
const BELOW_RIGHT: P[] = [[113, 9], [141, 9], [180, 9], [220, 8.4], [247, 8], [294, 8.4], [322, 10], [336, 13], [350, 19]];
const BELOW_LEFT: P[] = [[350, 19.4], [380, 20], [412, 20.4], [463, 20], [480, 20.4], [494, 22.5], [504, 28]];
/** The upper cliff, east of the bends: its edge, and the ledge of earth and fallen rock at its foot [x, y, height]. */
const EDGE = [[-2042, -1119, 35.2], [-2030, -1123, 35.6], [-2014, -1129, 36], [-1996, -1123, 36], [-1967, -1103, 36], [-1936, -1089, 35.6], [-1914, -1094, 35.4], [-1903, -1088, 35.4], [-1880, -1086, 35]];
const LEDGE = [[-2020, -1138, 21], [-2012, -1137.5, 20.6], [-1994, -1131, 20], [-1965, -1111, 19.4], [-1936, -1097, 19], [-1914, -1102, 18.6], [-1902, -1096, 18.4], [-1878, -1094, 18]];
/** Where the slope below the cliff comes down to the beach. */
const SCREE: P[] = [[-2055, -1198], [-2010, -1184], [-1981, -1154], [-1946, -1150]];
/** Inside this outline the ground is made anew; along it, it meets the rest. */
const REGION: P[] = [[-2425, -1520], [-2440, -1397], [-2366, -1378], [-2335, -1347], [-2274, -1299], [-2205, -1209], [-2212, -1172], [-2200, -1138], [-2180, -1107], [-2140, -1090], [-2090, -1079], [-2010, -1069], [-1976, -1046], [-1940, -1050], [-1905, -1055], [-1872, -1070], [-1872, -1200], [-2060, -1420], [-2330, -1660]];
/** Blocks that came down from the cliff, three on the beach and one in the sea [x, y, radius, height, bushes on top]. */
const ROCKS = [[-1984, -1177, 10, 8, 0], [-1999, -1172, 5, 3.6, 0], [-1940.5, -1179, 8, 6.5, 0], [-2030, -1203, 8.5, 6, 8]];
/** Where the way down to the beach clubs leaves the road: the wall opens for it. */
const SIDE_ROAD: P = [-2141.4, -1254.4];
const TERRACE: P[] = [[-2004, -1105], [-1990, -1095], [-1978, -1112], [-1992, -1121]];

const along = (t: P[], at: number) => { let i = 1; while (i < t.length - 1 && t[i][0] < at) i++; const [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * clamp((at - a[0]) / (b[0] - a[0]), 0, 1); };
const heightOf = (at: number) => along(CLIMB, at);
/** 1 where the cliffs' limestone is stained red. */
export const rusty = (x: number, y: number) => (y < -950 && y > -1420 ? smooth(-2330, -2230, x) * (1 - smooth(-1720, -1560, x)) : 0);

/** The ground round the bends: a skin stretched between the road, the walls' feet, the cliff's edges and the land around. */
export function varyantTerrain(ter: Float32Array, coastD: Float32Array, foot: P[], road: P[]) {
  const x0 = Math.max(0, -2442 - GX), x1 = Math.min(TW - 1, -1870 - GX), y0 = Math.max(0, -1662 - GY), y1 = Math.min(TH - 1, -1040 - GY), w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (w < 3 || h < 3) return;
  const fixed = new Uint8Array(w * h).fill(1), v = new Float32Array(w * h), near = new Float32Array(w * h).fill(99);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j + y0) * TW + i + x0, x = GX + i + x0, y = GY + j + y0, d = coastD[k], o = j * w + i;
    v[o] = ter[k];
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1 || d <= 0 || !inside(REGION, x, y)) continue;
    const beach = inside([[-2600, -1720], [-2300, -1420], [-2100, -1240], ...SCREE, [-1930, -1165], [-1930, -1720]], x, y);
    if (beach && (d < 45 || x > -2075)) { v[o] = 0.25 + Math.min(d, 60) * 0.05; continue; }
    if (x > -1940 && d >= 8 && d <= 11) { v[o] = 13 + noise(x / 9, y / 9, 151) * 5; continue; }
    if (d > 2) fixed[o] = 0; else v[o] = 1.6;
  }
  const pin = (x: number, y: number, z: number, d: number) => {
    const i = Math.round(x - GX) - x0, j = Math.round(y - GY) - y0, o = j * w + i;
    if (i < 1 || j < 1 || i > w - 2 || j > h - 2 || near[o] <= d || (d > HALF && near[o] < HALF)) return;
    near[o] = d; v[o] = z; fixed[o] = 1;
  };
  for (const [line, from] of [[foot, -245], [road, 0]] as [P[], number][]) walk(line, 0.5, 0, (x, y, dx, dy, at) => {
    const s = from + at;
    for (let o = -HALF; o <= HALF; o += 0.5) pin(x - dy * o, y + dx * o, heightOf(s), Math.abs(o));
  });
  walk(road, 0.5, 0, (x, y, dx, dy, at) => {
    for (const [side, table] of [[-1, BELOW_RIGHT], [1, BELOW_LEFT]] as [number, P[]][]) if (at > table[0][0] && at < table.at(-1)![0]) for (const o of [HALF + 1.4, HALF + 2]) pin(x - dy * o * side, y + dx * o * side, along(table, at), o);
  });
  for (const [line, side] of [[EDGE, 1], [LEDGE, -1]] as [number[][], number][]) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < l; k += 0.4) { const t = k / l, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = (noise(x / 5, y / 5, 152) - 0.5) * 5; pin(x, y + r + side * 0.4, a[2] + (b[2] - a[2]) * t, HALF + 3); }
  }
  for (let n = 0; n < 700; n++) for (let j = 1; j < h - 1; j++) for (let i = 1, o = j * w + 1; i < w - 1; i++, o++) if (!fixed[o]) v[o] += ((v[o - 1] + v[o + 1] + v[o - w] + v[o + w]) / 4 - v[o]) * 1.88;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const o = j * w + i, x = GX + i + x0, y = GY + j + y0, k = (j + y0) * TW + i + x0;
    if (coastD[k] <= 0 || (fixed[o] && ter[k] === v[o])) continue;
    const slope = Math.hypot(v[o + 1] - v[o - 1], v[o + w] - v[o - w]) / 2;
    ter[k] = Math.max(1.2, v[o] + (fixed[o] ? 0 : (fbm(x / 6, y / 6, 153) - 0.5) * 5 * smooth(0.35, 1.1, slope)));   // a steep face is broken, a gentle one smooth
  }
  for (const [x, y, r, tall] of ROCKS) for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
    const px = Math.round(x + i), py = Math.round(y + j), ix = px - GX, iy = py - GY, e = Math.hypot(px - x, (py - y) * 1.15) / (r * (0.8 + noise(px / 4, py / 4, 156) * 0.35));
    if (e < 1 && ix >= 0 && iy >= 0 && ix < TW && iy < TH) ter[iy * TW + ix] += tall * (1 - e ** 3.2) * (0.62 + noise(px / 2.6, py / 2.6, 157) * 0.6);
  }
}

/** Setts between the kerbs, a rough strip down the middle, planted verges, and what grows round the bends. */
export function varyantGround(paint: Kit["paint"], road: P[]) {
  const soft = new Set<number>([C.GRASS, C.LAWN, C.PLOT, C.WOODS, C.FIELD]), on = (o: number) => soft.has(o);
  for (const r of [[[-2162, -1128], [-2148, -1150], [-2120, -1138], [-2090, -1125], [-2040, -1130], [-2030, -1108], [-2100, -1118]], [[-2205, -1209], [-2179, -1140], [-2150, -1168], [-2118, -1170], [-2150, -1235], [-2205, -1310], [-2274, -1299]], [[-2150, -1175], [-2090, -1140], [-2035, -1145], [-2035, -1166], [-2110, -1166]], [[-2150, -1250], [-2118, -1196], [-2095, -1172], [-2016, -1166], [-2014, -1184], [-2010, -1184], [-2060, -1202], [-2085, -1232], [-2115, -1244]]] as P[][]) paint(r, C.WOODS, on);
  // scrub, rock and dry earth below the upper cliff
  for (let x = -2024; x < -1872; x += 0.5) for (let y = -1190; y < -1084; y += 0.5) {
    const n = fbm(x / 11, y / 11, 154) + (hash(x * 2, y * 2, 155) - 0.5) * 0.05 + smooth(-2000, -2024, x) * 0.4;
    if (n < 0.52) paint([[x, y], [x + 0.5, y], [x + 0.5, y + 0.5], [x, y + 0.5]], n < 0.43 ? C.ROCK : C.DUNE, on);
    else paint([[x, y], [x + 0.5, y], [x + 0.5, y + 0.5], [x, y + 0.5]], C.WOODS, on);
  }
  for (const [x, y, r] of ROCKS) paint(disc(x, y, r, 20), C.ROCK, o => o === C.SHINGLE || o === C.SAND || on(o));
  paint([[-2030, -1108], [-1985, -1090], [-1968, -1096], [-1996, -1124], [-2014, -1130], [-2036, -1120]], C.DUNE, on);
  for (const q of thick([[-2034, -1111], [-2004, -1106], [-1984, -1090]], 5)) paint(q, C.PAVE, o => o === C.DUNE);
  for (const q of thick(road, ROADWAY)) paint(q, C.SETTS, o => o === C.ASPHALT || o === C.SIDEWALK);
  walk(road, 1, 0, (x, y, dx, dy, at) => {
    const strip = (a: number, b: number, c: number) => paint([[x - dx * 0.6 - dy * a, y - dy * 0.6 + dx * a], [x + dx * 0.6 - dy * a, y + dy * 0.6 + dx * a], [x + dx * 0.6 - dy * b, y + dy * 0.6 + dx * b], [x - dx * 0.6 - dy * b, y - dy * 0.6 + dx * b]], c, o => o === C.SETTS || o === C.SIDEWALK);
    if (at < 130) return;
    if (at < 660) { const r = 0.55 + smooth(290, 320, at) * (1 - smooth(340, 380, at)) * 0.8; strip(-r, r, C.COBBLE); }
    if (at > 520 && at < 690) { strip(-7.5, -5.1, C.SETTS); return; }   // cars park along the sea side at the top
    for (const s of [-1, 1]) strip(s * 5.2, s * 6.2, C.BEDS);
  });
}

export function varyantShapes(kit: Kit & { road: P[]; palm(x: number, y: number, seed: number): void; clear(x: number, y: number, r: number): boolean }) {
  const { add, box, heightAt, road, palm, clear } = kit, { turn, prism } = builder(kit), STONE = { wall: Wall.STONE, wc: 0xe8d8b8, rc: 0xf6ecd6 };
  // the masonry, in lengths of three stones between points beside the road, so that it runs on round the bends
  for (const side of [-1, 1]) {
    let from: { near: P; far: P; drop: number; out: number } | undefined;
    walk(road, 3.45, 100, (x, y, dx, dy, at) => {
      const beside = (o: number): P => [x - dy * side * o, y + dx * side * o], out = heightAt(...beside(HALF + 2)), to = { near: beside(HALF - 0.1), far: beside(HALF + 0.8), drop: heightOf(at) - out, out }, was = from;
      from = to;
      if (!was || at > 690 || Math.hypot(to.far[0] - SIDE_ROAD[0], to.far[1] - SIDE_ROAD[1]) < 6) return;
      const drop = (to.drop + was.drop) / 2, top = heightOf(at), low = Math.min(to.out, was.out), pts = side < 0 ? [was.near, was.far, to.far, to.near] : [was.far, was.near, to.near, to.far];
      if (drop > 0.7) prism(pts, Math.floor((low - 1.5) / 0.62) * 0.62, top + 0.95, { ...STONE, roof: Roof.PLAIN, seed: Math.round(at) });
      else if (drop < -0.7 && drop > -5) prism(pts, top - 0.5, top + 1.1, { ...STONE, roof: Roof.PLAIN, seed: Math.round(at) });
    });
  }
  walk(road, 3, 1.5, (x, y, dx, dy, at) => {
    const top = heightOf(at), bend = (at > 285 && at < 365) || (at > 452 && at < 522);
    if (at < 120) return;
    for (const side of [-1, 1]) {
      if (at < 520 || side > 0) { const o = side * 6.6; box(x - dy * o, y + dx * o, [dx, dy], 0.4, 0.4, top, top + 0.75, { wc: 0xf6f3ea, rc: 0xffffff, airy: true }); }
      if (bend) { const o = side * 1.6; turn(x - dy * o, y + dx * o, [[top, 0.17], [top + 0.95, 0.13]], 0xe2502c); }
    }
    if (bend) { const o = at < 400 ? -4.9 : 4.9; turn(x - dy * o, y + dx * o, [[top, 0.17], [top + 0.95, 0.13]], 0xe2502c); }
  });
  // the doorway and the slits in the wall under the big bend
  walk(road, 1, 0, (x, y, dx, dy, at) => {
    if (at !== 262 && at !== 290 && at !== 306) return;
    const o = -(HALF + 0.95), px = x - dy * o, py = y + dx * o, b = heightAt(x + dy * (HALF + 2), y - dx * (HALF + 2)) + (at === 290 ? 0.8 : 3), wide = at === 290 ? 4.2 : 1.1, tall = at === 290 ? 4.8 : 2.4;
    for (const [w, t] of [[wide, tall], [wide * 0.72, tall + wide * 0.18], [wide * 0.4, tall + wide * 0.28]]) box(px, py, [dx, dy], w, 0.12, b, b + t, { wc: 0x4a3f36, rc: 0x4a3f36 });
  });
  // parked along the top, facing up
  walk(road, 5.6, 524, (x, y, dx, dy, at) => {
    const s = Math.round(at) * 11 + 4001;
    if (at < 686 && hash(s, 161) < 0.86) for (const q of car(x + dy * 6.3, y - dx * 6.3, [dx, dy], heightOf(at), pick(PAINT, hash(s, 162) ** 1.8), hash(s, 163) < 0.12, s)) add(q);
  });
  walk(road, 11, 530, (x, y, dx, dy, at) => { if (at < 700) palm(x + dy * 9.6, y - dx * 9.6, Math.round(at)); });
  // the viewing terrace: dark tiles with a pale rim, and a frame to be photographed in
  const b = Math.max(...TERRACE.map(q => heightAt(...q))) + 0.35;
  prism(TERRACE, b - 6, b, { wall: Wall.PLAIN, wc: 0xd6cdbd, rc: 0xf6f3ec });
  const m: P = [-1991, -1108.2], u: P = [0.82, 0.57], n: P = [-0.57, 0.82];
  prism(TERRACE.map((q): P => [m[0] + (q[0] - m[0]) * 0.93, m[1] + (q[1] - m[1]) * 0.93]), b, b + 0.06, { wc: 0x6d7175, rc: 0x6d7175 });
  for (const e of [-3, 3]) box(m[0] + u[0] * e - n[0] * 7, m[1] + u[1] * e - n[1] * 7, u, 0.5, 0.5, b, b + 4.4, { wc: 0xffffff, rc: 0xffffff });
  box(m[0] - n[0] * 7, m[1] - n[1] * 7, u, 6.5, 0.5, b + 4, b + 4.5, { wc: 0xffffff, rc: 0xffffff });
  for (const [x, y, , , bushes] of ROCKS) for (let k = 0; k < bushes; k++) {
    const a = k * 2.4, q = Math.sqrt(k) * 1.9, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q;
    add({ k: "tree", x: px, y: py, b: heightAt(px, py) - 0.4, r: 1.2 + hash(k, 168) * 1.1, h: 2, kind: "bush", seed: 300 + k });
  }
  // scrub hanging over the walls and out of the rock face above the middle stretch
  walk(road, 3.2, 350, (x, y, dx, dy, at) => {
    const s = Math.round(at) + 6200, o = -(HALF + 2.5 + hash(s, 169) * 4), px = x - dy * o, py = y + dx * o;
    if (at < 450 && hash(s, 170) < 0.5 && clear(px, py, 0.8)) add({ k: "tree", x: px, y: py, b: heightAt(px, py) - 0.3, r: 1 + hash(s, 171) * 1.1, h: 1.9, kind: "bush", seed: s });
  });
}
