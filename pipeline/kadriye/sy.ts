// The hotels across Kadriye Yolu (Atatürk Caddesi) from the avenue: Mercure Antalya Belek in front and SY Hotels Luxury Belek behind it, which
// runs on to the north-east with its second block, the lagoon pool and the pirate water park; a dark-roofed block and building ground at the
// north-west. Measured from the satellite picture of 2026 (roofs of the tall houses brought back down by 0.6 m per metre of height, checked
// against Google's outline of Mercure's entrance hall) and from photographs of 2025 and 2026 (web/mercure, sy_hotels, sy_drone, sy_holiday).
import type { P } from "../geo.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { arc } from "../kundu/resort.ts";
import { hash, walk } from "../grid.ts";
import { letterAt, wide } from "../signs.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { plain } from "../dumlupinar.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

/** Along the long sides of the SY and Mercure houses (18.5 degrees), and square to them towards the back. */
const U: P = [0.948, 0.317], N: P = [-0.317, 0.948];
const at = (o: P, a: number, b: number): P => [o[0] + U[0] * a + N[0] * b, o[1] + U[1] * a + N[1] * b];
const quad = (o: P, a0: number, a1: number, b0: number, b1: number): P[] => [at(o, a0, b0), at(o, a1, b0), at(o, a1, b1), at(o, a0, b1)];
const dir = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

/** The river garden between SY's long wing (b = 18) and its south wall (b = 0). */
const RIVER: P = [23953, 12424];
/** The two pools of the river garden, the shallow one with day beds by the thatched bar, the second block's pool, the lagoon, the splash pool. */
const RIVER_MAIN: P[] = ([[1, 4], [13, 4], [13, 5.5], [29, 5.5], [29, 3.5], [45, 3.5], [45, 5], [61, 5], [61, 10], [42, 10], [42, 11.5], [26, 11.5], [26, 9.5], [11, 9.5], [11, 11], [1, 11]] as P[]).map(([a, b]) => at(RIVER, a, b));
const RIVER_BEDS = quad(RIVER, 2, 42, 13.8, 17);
const SHALLOW: P[] = [[24030, 12456.5], [24047, 12462], [24043.5, 12470], [24027, 12464.5]];
const POOL_B: P[] = [[24074, 12477], [24113.5, 12490], [24111, 12496.5], [24072, 12483]];
const LAGOON: P[] = [[24031.8, 12528], [24035, 12534.5], [24039, 12535.6], [24043, 12535.5], [24050, 12540], [24057, 12538.5], [24061, 12532], [24060, 12526], [24056, 12522], [24046, 12517], [24040, 12515], [24036, 12520]];
const SPLASH: P[] = [[24056, 12545], [24063, 12549.5], [24073, 12551], [24085, 12560], [24096, 12566], [24102, 12569.5], [24110, 12569], [24117, 12562], [24122, 12553], [24119, 12546], [24110, 12540], [24095, 12536], [24080, 12529.5], [24069, 12529], [24062.5, 12533], [24059.5, 12540]];
const MERCURE_POOL: P[] = [[23991.5, 12385.5], [24017.5, 12394.3], [24015.5, 12400.9], [23989.8, 12392]];
const MERCURE_SMALL: P[] = [[24033, 12401], [24038.3, 12403.3], [24035.8, 12412.5], [24030, 12410.7]];

const WHITE = 0xf4f1ea, ORANGE = 0xd56a35, CREAM = 0xeadfc9, SLATE = 0x3d434c, DARK = 0x2e3136, RUST = 0x99572f, STRAW = 0xc4a469;

interface Front { z0: number; floors: number; rise: number; bay: number; deep?: number; pane?: number; slab?: number; rail?: number; fin?: number; accent?: number; every?: number; lit?: number; glow?: number; glazed?: number; broad?: number }

function hotels(s: Stage) {
  const { box, prism, turn, heightAt, rod, palm, lamp, person, car, add, solar, on } = s;
  const g = heightAt(23990, 12440);
  const block = (p: P[], h: number, o: Parameters<typeof prism>[3], from = 0) => prism(p, g + from, g + h, o);
  /** A thin panel on the wall from p0 to p1 (seen from the south or west): `t` metres along it, `o` out of it. */
  const panel = (p0: P, p1: P, t: number, o: number, l: number, w: number, z0: number, z1: number, c: number, extra: Parameters<typeof plain>[2] = {}) => { const d = dir(p0, p1); box(p0[0] + d[0] * t + d[1] * o, p0[1] + d[1] * t - d[0] * o, d, l, w, g + z0, g + z1, plain(c, c, extra)); };
  /** Storeys of rooms on a front: panes, balcony slabs, rails, partitions, and an accent pilaster every few bays. */
  const front = (p0: P, p1: P, f: Front) => {
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.max(1, Math.round(len / f.bay)), bw = len / n, deep = f.deep ?? 0.6, top = f.z0 + f.floors * f.rise;
    for (let j = 0; j < f.floors; j++) {
      const z = f.z0 + j * f.rise;
      for (let i = 0; i < n; i++) {
        const w = hash(Math.round(p0[0]) + i, j, 4001), lit = w < (f.lit ?? 0.4);
        panel(p0, p1, (i + 0.5) * bw, 0.07, bw * (f.glazed ?? 0.68), 0.12, z + 0.2, z + f.rise - 0.65, f.pane ?? 0x46586a, lit ? { neon: w < 0.2 ? 0xffd48a : 0xf0b45a } : {});
      }
      if (deep > 0.2) { panel(p0, p1, len / 2, deep / 2, len, deep, z - 0.14, z + 0.08, f.slab ?? WHITE); if (f.rail !== undefined) panel(p0, p1, len / 2, deep, len, 0.1, z + 0.85, z + 1.02, f.rail, { airy: true }); }
    }
    for (let i = 0; i <= n; i++) {
      const accent = f.accent !== undefined && i % (f.every ?? 3) === Math.min(1, (f.every ?? 3) - 1);
      if (accent) panel(p0, p1, i * bw, deep / 2 + 0.12, f.broad ?? 0.75, deep + 0.24, f.z0 - 0.4, top, f.accent!, f.glow ? { neon: f.glow } : {});
      else if (f.fin !== undefined) panel(p0, p1, i * bw, deep / 2 + 0.02, 0.22, deep + 0.04, f.z0, top, f.fin, f.glow && i % 2 === 0 ? { neon: f.glow } : {});
    }
    panel(p0, p1, len / 2, deep / 2, len + 0.3, deep, top - 0.14, top + 0.16, f.slab ?? WHITE);
  };
  /** Words on a wall, on a panel of their own; the letters shine at night. */
  const words = (p0: P, p1: P, t: number, z: number, text: string, cell: number, c: number, back: number) => panel(p0, p1, t, 0.2, wide(text) * cell + 0.6, 0.14, z, z + cell * 7.3, back, { sign: { text, colours: [c], cell, rise: cell * 1.25, left: 0.3, up: cell * 0.5 } });
  /** Dormers along the eaves: little dark gables over the top windows. */
  const dormers = (p0: P, p1: P, z: number, step: number) => { const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), d = dir(p0, p1); for (let t = step / 2; t < len; t += step) { const x = p0[0] + d[0] * t - d[1] * 1.1, y = p0[1] + d[1] * t + d[0] * 1.1; box(x, y, d, step * 0.66, 2.4, g + z, g + z + 1.7, { wall: Wall.PLAIN, wc: WHITE, rc: SLATE, roof: Roof.HIP, slope: 0.75 }); panel(p0, p1, t, -0.05, step * 0.34, 0.12, z + 0.3, z + 1.4, 0x46586a, hash(Math.round(t), Math.round(z), 4002) < 0.35 ? { neon: 0xffd48a } : {}); } };
  /** A closed sunshade standing by a lounger. */
  const furled = (q: P, c = 0xeee3c6) => { if (on(q)) turn(q[0], q[1], [[g, 0.05], [g + 1.1, 0.07], [g + 1.2, 0.4], [g + 2.1, 0.22], [g + 2.6, 0.04]], c); };
  const lounger = (q: P, u: P, c = 0xf2efe8) => { if (!on(q)) return; box(q[0], q[1], u, 1.9, 0.66, g, g + 0.42, plain(0xbdb9b0, c)); box(q[0] + u[0] * 0.8, q[1] + u[1] * 0.8, u, 0.4, 0.66, g + 0.42, g + 0.8, plain(c)); };
  /** A white wall with a dark railing on it, as round all three plots. */
  const boundary = (l: P[], h = 1.7, rail = true) => walk(l, 2, 1, (x, y, dx, dy, a) => { if (!on([x, y])) return; box(x, y, [dx, dy], 2.04, 0.34, g - 0.3, g + h, plain(0xece8df, 0xfaf7f0)); if (rail) { box(x, y, [dx, dy], 2.04, 0.12, g + h + 0.7, g + h + 0.82, plain(DARK, DARK, { airy: true })); box(x, y, [dx, dy], 0.14, 0.14, g + h, g + h + 0.8, plain(DARK, DARK, { airy: true })); if (a % 8 < 2) box(x, y, [dx, dy], 0.5, 0.5, g + h, g + h + 1.1, { ...plain(0xf6f2e8), neon: 0xffcf7a }); } });

  // ---- Mercure: the slab of ground floor and five storeys along the south, a white tower at either end, the stone hall at the west --------
  const M0: P = [23957, 12392.5], MLEN = 68.5, mslab = quad(M0, 0, MLEN, 0, 14.5), meave = 20.2;
  block(mslab, meave, { wall: Wall.PLAIN, wc: 0xead9b6, rc: 0x55585c });
  // the arcade of the ground floor, standing out three metres
  block(quad(M0, 8, 62, -3, 0.2), 3.9, { wall: Wall.PLAIN, wc: 0xd9ccb2, rc: 0xd8cfbc });
  for (let i = 0; i < 14; i++) { const a = 8.6 + i * 3.85; panel(at(M0, 0, -3), at(M0, MLEN, -3), a + 1.9, 0.08, 2.7, 0.12, 0.2, 3, 0x5b4a38, { neon: 0xffcf7a }); panel(at(M0, 0, -3), at(M0, MLEN, -3), a, 0.2, 0.7, 0.45, 0, 3.4, CREAM, { neon: i % 2 ? 0xffd48a : undefined }); }
  // storeys 1 and 2 in a deep stone frame, 3 and 4 between thin white fins, the fifth all glass under the roof
  front(at(M0, 1, 0), at(M0, 66, 0), { z0: 3.9, floors: 2, rise: 3.25, bay: 4.1, deep: 0.35, pane: 0x7a684e, slab: 0xf0dfba, accent: 0xf2e2bd, every: 1, broad: 1.5, glazed: 0.5, lit: 0.6 });
  panel(at(M0, 1, 0), at(M0, 66, 0), 32.5, 0.45, 65.4, 0.9, 10.4, 11.1, 0xf6e8c8);
  front(at(M0, 1, 0), at(M0, 66, 0), { z0: 11.1, floors: 2, rise: 2.95, bay: 4.1, deep: 0.45, pane: 0x7a6c5a, slab: 0xc9bca4, fin: 0xfaf4e6, glazed: 0.62, lit: 0.6, glow: 0xffd48a });
  panel(at(M0, 1, 0), at(M0, 66, 0), 32.5, 0.45, 65.4, 0.9, 17, 17.5, 0xf6efdf);
  front(at(M0, 2, 0), at(M0, 64, 0), { z0: 17.4, floors: 1, rise: 2.8, bay: 3.6, deep: 0, pane: 0x6d7f8c, slab: DARK, fin: 0xd9d2c4, glazed: 0.85, lit: 0.75 });
  // its dark curved roof, a little over the front
  prism(quad(M0, 0, MLEN, -0.9, 14.9), g + meave - 0.1, g + meave + 0.35, { roof: Roof.VAULT, slope: 0.38, wc: 0x2c3037, rc: 0x3a404a });
  for (let i = 0; i < 9; i++) { const q = at(M0, 6 + i * 6.8, 10); box(q[0], q[1], U, 1.3, 1, g + meave + 1, g + meave + 3.2, plain(0x6a6f76, 0x8d9298)); }
  // the lamps at the foot of every pier, which light the stone at night
  for (let i = 0; i <= 16; i++) for (const [z, o] of [[4, 0.75], [11.2, 0.65]]) panel(at(M0, 1, 0), at(M0, 66, 0), i * (65 / 16), o, 0.34, 0.2, z, z + 0.55, 0xf2e2bd, { neon: 0xffd48a });
  // the west side of the slab: windows in cream stone
  front(at(M0, 0, 14.5), M0, { z0: 3.9, floors: 4, rise: 3.25, bay: 3.6, deep: 0, pane: 0x4b5560, fin: CREAM, lit: 0.35 });
  // the two towers, white with dark louvred crowns; the east one carries the name down its south face
  const tower = (o: P, w: number, d: number) => {
    block(quad(o, 0, w, 0, d), 22.4, { wall: Wall.PLAIN, wc: 0xf1ece0, rc: 0x6a6e73 });
    block(quad(o, -0.2, w + 0.2, -0.2, d + 0.2), 26.6, { wall: Wall.LOUVRES, wc: 0x34373d, rc: 0x4a4e55, floor: 4.4 }, 22.4);
    for (const b of [0.6, d - 0.6]) for (let a = 0.6; a < w; a += 1.4) { const q = at(o, a, b); box(q[0], q[1], U, 0.14, 0.14, g + 26.6, g + 27.6, plain(DARK, DARK, { airy: true })); }
  };
  const east = at(M0, MLEN - 1, -1.2), west = at(M0, -0.5, 4);
  tower(east, 7.6, 8.5); tower(west, 8, 8.5);
  panel(east, at(east, 7.6, 0), 3.8, 0.1, 7.6, 0.2, 0, 6, CREAM);
  { // MERCURE, read from the bottom up
    const text = "MERCURE", w = wide(text), art = Array.from({ length: w }, (_, r) => Array.from({ length: 5 }, (_, c) => (letterAt({ text, colours: [1], cell: 1, rise: 1, left: 0, up: 0 }, w - 1 - r + 0.5, 4 - c + 0.5) === undefined ? "." : "#")).join(""));
    const q = at(east, 3.8, -0.16); box(q[0], q[1], U, 3, 0.2, g + 3.8, g + 22.2, { ...plain(0xf1ece0), sign: { text: "", colours: [0x3c4048], cell: 0.52, rise: 0.62, left: 0.2, up: 0.2, art } });
  }
  words(west, at(west, 8, 0), 4, 23.4, "MERCURE", 0.25, 0xffffff, 0x34373d);
  // the curled M on the crowns
  { const q = at(east, 3.8, -0.42); box(q[0], q[1], U, 4.8, 0.16, g + 22.6, g + 26.6, { ...plain(0x34373d), sign: { text: "", colours: [0xffffff], cell: 0.55, rise: 0.9, left: 0.2, up: 0.2, art: ["##...##", "###.###", "#.###.#", "#..#..#"] } }); }
  // the white glass pyramid over the west tower's crown, as seen from above
  prism(quad(west, 1.2, 6.8, 1.4, 7), g + 26.6, g + 27, { roof: Roof.HIP, slope: 0.45, wc: 0xf2f3f1, rc: 0xf2f3f1 });

  // ---- Mercure's entrance hall: pale stone, a dark band, a stone block on its roof, the glazed restaurant behind, the canopy over the doors
  const hall: P[] = [[23938.6, 12363.9], [23967.9, 12373.9], [23956.2, 12406], [23932.8, 12397.8], [23934.9, 12391.3], [23938.4, 12392.4], [23942.2, 12382.5], [23932.1, 12378.6]];
  block(hall, 8.6, { wall: Wall.TRAVERTINE, wc: 0xddd0b6, rc: 0xe6d4c2 });
  const Wa: P = [23932.1, 12378.6], Wb: P = [23938.6, 12363.9];
  panel(Wa, Wb, 8, 0.12, 16.2, 0.2, 6.4, 7.7, DARK);
  words(Wa, Wb, 8, 2.4, "MERCURE", 0.36, 0x5a564e, 0xddd0b6);
  words(Wa, Wb, 8, 0.6, "HOTEL", 0.24, 0x5a564e, 0xddd0b6);
  box(23939, 12362.5, U, 4.6, 3.2, g, g + 4.4, { wall: Wall.TRAVERTINE, wc: 0xe2d6bd, rc: 0xcfc8bb, roof: Roof.FLAT });
  panel([23936.3, 12360.3], [23940.8, 12361.8], 2.4, 0.1, 3, 0.16, 1, 2.7, 0x4b5560, { neon: 0xffe0a8 });
  // the restaurant's tall windows along the south front
  for (let i = 0; i < 6; i++) panel([23941, 12364.7], [23967.9, 12373.9], 4.5 + i * 3.7, 0.08, 1.5, 0.14, 1, 6, 0x3f4a55, { neon: i % 3 ? 0xffcf7a : 0xffd48a });
  block([[23939, 12392], [23950.5, 12396], [23947.3, 12405], [23936, 12401]], 12.8, { wall: Wall.TRAVERTINE, wc: 0xd8ccb3, rc: 0xbfb8aa });
  walk([[23934, 12397.3], [23949, 12379.5], [23966, 12375]], 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.02, 0.08, g + 9.4, g + 10.2, plain(0xbfe0e2, 0xe9ebea, { airy: true })));
  s.plant([[23946, 12376], [23964, 12382], [23958, 12397], [23942, 12390]], g + 8.6, 5, 4003);
  const resto: P[] = [[23957, 12374.5], [23972, 12379.6], [23967.5, 12393], [23952.8, 12388]];
  block(resto, 7, { wall: Wall.GLASS, wc: 0xd8c9a8, rc: SLATE });
  block([[23957.4, 12372.6], [23974, 12378.4], [23972.6, 12382.4], [23956, 12376.6]], 7.6, { wall: Wall.PLAIN, wc: DARK, rc: 0x4a4e55 }, 7);
  panel(resto[0], resto[1], 7.9, 0.1, 15.4, 0.2, 0.4, 3.2, 0xb99a68, { neon: 0xffcf7a });
  panel(resto[0], resto[1], 7.9, 0.5, 15.8, 1, 3.4, 3.7, WHITE);
  // the canopy before the doors on the north-west, the steps, the olive in its stone bed
  const canopy: P[] = [[23920, 12388.5], [23934.5, 12393.5], [23931, 12404], [23916.5, 12399]];
  block(canopy, 6.2, { wall: Wall.PLAIN, wc: 0x24262b, rc: 0xd6d3cc }, 5);
  for (const q of [[23921, 12390], [23918, 12398.3]] as P[]) box(q[0], q[1], U, 0.6, 0.6, g, g + 5, plain(0xd8ccb3));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q = at([23920.5, 12390], 2 + i * 3.2, 1.5 + j * 3); box(q[0], q[1], U, 0.3, 0.3, g + 4.8, g + 5, { ...plain(0xfff3d0), neon: 0xffe0a8 }); }
  box(23926, 12392.5, U, 4.4, 2.4, g, g + 0.8, plain(0xd8ccb3, 0x6d8f46)); s.tree([23926, 12392.5], 1.6, "leaf", 4004, 3.6);
  // the west forecourt: a tear-drop bed with a flagpole, young trees between the parking bays, the sun-roofed charger at the south
  const drop: P[] = [[23912.8, 12382.6], [23912.9, 12376], [23915, 12366.5], [23917.6, 12362.3], [23920.8, 12362.8], [23920.2, 12369], [23916, 12378]];
  prism(drop, g - 0.2, g + 0.5, plain(0xe4e0d8, 0x5f8a3c));
  for (let i = 0; i < 7; i++) s.bush(23918.4 - i * 0.65, 12364.5 + i * 2.4, 0.8, 4010 + i);
  rod([23913.4, 12382], g, [23913.4, 12382], g + 13, 0.12, 0xd9dcdb); add({ k: "flag", x: 23913.4, y: 12382, t: g + 12.8, g: 2 });
  for (const [a, b] of [[[23884, 12385], [23903.5, 12347.5]], [[23896, 12387], [23913.5, 12354]]] as [P, P][]) walk([a, b], 3.6, 1, (x, y, _dx, _dy, t) => s.tree([x, y], 0.9 + hash(Math.round(t), 4020) * 0.4, "leaf", 4020 + Math.round(t), 3.4));
  for (const e of [-1.6, 1.6]) for (const f of [-3, 3]) box(23903 + e * U[0] + f * N[0], 12350.5 + e * U[1] + f * N[1], U, 0.18, 0.18, g, g + 2.7, plain(0x8d979c));
  solar([[23901.5, 12347], [23908.5, 12349.5], [23906, 12356], [23899.5, 12353.5]], g + 2.5, U, 1.5);
  // the garden: the pools, loungers under red shades, the small pool in its palms, the white wall with lamps, the engine shed at the east
  boundary([[23915.5, 12350.5], [23940, 12360.5], [23975, 12373], [24041.5, 12397.8], [24037, 12416]], 1.2);
  for (let i = 0; i < 16; i++) { const q = at([23990, 12396.4], i * 1.7, 0); lounger(q, N, 0xa4483c); lounger(at(q, 0, 2.4), N, 0xa4483c); if (i % 3 === 1) furled([q[0] + 0.85 * U[0], q[1] + 0.85 * U[1]], 0x9c2f2a); }
  for (let i = 0; i < 4; i++) { lounger([24027.4 - i * 0.2, 12400.4 + i * 2], U, 0xd8d2c6); lounger([24040.6 - i * 0.5, 12403 + i * 2], U, 0xd8d2c6); lounger(at([23983, 12384], i * 1.3, 0), N, 0xd8d2c6); }
  for (let i = 0; i < 4; i++) furled([24027.8 + i * 3, 12414.2 + i * 1], 0x9c2f2a);
  walk([[23966, 12372], [24040, 12399.5]], 3.1, 1, (x, y, _dx, _dy, t) => { palm([x + N[0] * 1.6, y + N[1] * 1.6], 3.4 + hash(Math.round(t), 4030) * 2.4, 4030 + Math.round(t), 1.5); s.bush(x + N[0] * 0.9, y + N[1] * 0.9, 0.8, 4100 + Math.round(t)); });
  for (const [q, h] of [[[23982, 12385], 4.5], [[23986.5, 12383], 5], [[24021, 12397], 6], [[24024, 12402], 5], [[24022, 12406], 4], [[24027, 12397], 5.5], [[24042, 12408], 5], [[24029, 12415], 4.5], [[23971, 12396], 4]] as [P, number][]) palm(q, h, undefined, 1.8);
  for (let i = 0; i < 26; i++) s.bush(24019 + hash(i, 4040) * 8, 12396 + hash(i, 4041) * 12, 0.7 + hash(i, 4042) * 0.6, 4200 + i);
  box(24029.5, 12407.6, U, 2.4, 2.4, g, g + 2.6, plain(0xf1ece0, 0xbfc2c4));
  block(quad([24031, 12421], 0, 10, 0, 6), 4, { wall: Wall.PLAIN, wc: 0x59666e, rc: 0x34424a });
  for (const i of [0, 1]) { const q = at([24033.2 - i * 0.6, 12416 + i * 3], 2, -1.5); box(q[0], q[1], U, 5.6, 2, g, g + 2.5, plain(0xc4332b, 0xd9493a)); }

  // ---- SY, the first block: the long wing over the river garden, the wing to the road with its round gable, the white entrance hall ------
  const seave = 23.6;
  const WN: P = [23921.5, 12463.5], WS: P = [23937, 12417], wing: P[] = [WS, [23951, 12421.7], [23936, 12468], WN];
  const long: P[] = [[23941, 12444.4], [23979, 12457], [23973.6, 12473], [23935.6, 12460.4]];
  block(long, seave, { wall: Wall.PLAIN, wc: WHITE, rc: 0x8d9095 });
  block(wing, seave, { wall: Wall.PLAIN, wc: WHITE, rc: 0x8d9095 });
  // the barrel roofs, their white ends showing
  prism([[23941, 12446], [23979.5, 12458.8], [23973.9, 12472.4], [23936, 12459.8]], g + seave, g + seave + 0.5, { roof: Roof.VAULT, slope: 0.5, wc: WHITE, rc: SLATE });
  prism([[23937.2, 12416.6], [23951.2, 12421.3], [23936.2, 12467.6], [23922, 12463]], g + seave, g + seave + 0.5, { roof: Roof.VAULT, slope: 0.6, wc: WHITE, rc: SLATE });
  // the long wing's front: five storeys of balconies with orange piers, dormers on top; below, the tall glass and the terrace before it
  front([23947, 12446.4], [23978.4, 12456.8], { z0: 8.2, floors: 5, rise: 3.08, bay: 3.6, deep: 0.7, pane: 0x40515f, rail: DARK, fin: WHITE, accent: ORANGE, every: 3, glow: 0xffc25a, lit: 0.45 });
  dormers([23947, 12446.4], [23979, 12457], seave - 0.1, 3.6);
  dormers([23922.6, 12460.2], [23937.4, 12415.8], seave - 0.1, 3.9);
  const terr: P[] = [[23944, 12440], [23982.5, 12452.8], [23980, 12460], [23942, 12446.5]];
  block(terr, 4.4, { wall: Wall.GLASS, wc: 0xe9e4d8, rc: 0xd9d2c4 });
  panel(terr[0], terr[1], 20.3, 0.5, 40.8, 1, 4.1, 4.7, WHITE);
  panel(terr[0], terr[1], 20.3, 0.9, 40.8, 0.1, 5.5, 5.65, DARK, { airy: true });
  for (let t = 2; t < 40; t += 4.2) { const q = at([23944, 12440], t, 1.4); rod(q, g + 4.4, q, g + 6.8, 0.07, 0xd9cfb4); turn(q[0], q[1], [[g + 5.4, 0.36], [g + 6.4, 0.22], [g + 7, 0.04]], 0xe6d6b0); panel(terr[0], terr[1], t + 2.1, 0.12, 0.5, 0.24, 0, 4.2, WHITE, { neon: 0xffc25a }); }
  front([23948, 12449.4], [23978.4, 12459.6], { z0: 4.6, floors: 1, rise: 3.6, bay: 3.2, deep: 0, pane: 0x52687a, fin: WHITE, lit: 0.7 });
  // air plant along the back of the long wing's roof and on the west wing's
  for (let i = 0; i < 13; i++) { const q = at([23941.5, 12458], 3 + i * 2.6 + hash(i, 4051), hash(i, 4052)), z = g + seave + 3 + hash(i, 4053); box(q[0], q[1], U, 1.2 + hash(i, 4054) * 1.4, 1, z, z + 1.1, plain(0xaeb4b8, 0xd3d8da)); }
  for (const [i, [x, y]] of ([[23938, 12434], [23936.5, 12436.2], [23937.4, 12438.4], [23932.8, 12447.5], [23933.6, 12450.4], [23931, 12449]] as P[]).entries()) box(x, y, U, 1 + hash(i, 4055) * 1.6, 0.9, g + seave + 3.4, g + seave + 4.6 + hash(i, 4056), plain(0x7d858a, i % 3 ? 0x9aa2a7 : 0xc3c9cc));
  // the round gable to the south: one column of windows, an orange strip by its corner
  for (let j = 0; j < 6; j++) panel(wing[0], wing[1], 6.6, 0.08, 1.3, 0.14, 4.6 + j * 3.1, 6.6 + j * 3.1, 0x46586a, hash(j, 4050) < 0.5 ? { neon: 0xffd48a } : {});
  panel(wing[0], wing[1], 13.6, 0.2, 1.2, 0.4, 0, seave, ORANGE);
  panel(wing[0], wing[1], 7.4, 0.1, 14.8, 0.2, seave - 0.4, seave + 0.1, WHITE);
  // the face to the road: balconies between two white fields with the arms of the house
  front(at(WN, 9.6 * U[1], -9.6 * U[0]), at(WN, 36.5 * U[1], -36.5 * U[0]), { z0: 8.4, floors: 5, rise: 3.04, bay: 3.8, deep: 0.6, pane: 0x40515f, rail: DARK, fin: WHITE, accent: ORANGE, every: 2, lit: 0.45 });
  for (const t of [4.8, 42.8]) {
    words(WN, WS, t, 15, "SY", 0.62, 0x1f2a44, WHITE);
    for (let i = 0; i < 5; i++) panel(WN, WS, t - 2 + i, 0.3, 0.55, 0.1, 19.4 + (i === 2 ? 0.6 : i % 4 === 0 ? 0 : 0.4), 20 + (i === 2 ? 0.6 : i % 4 === 0 ? 0 : 0.4), 0x1f2a44);
  }
  // the entrance hall before it: white walls with the name, a glass front two storeys high, the orange frame of the doors
  const HN: P = [23911.6, 12459], HS: P = [23927, 12413], lobby: P[] = [HS, [23937.1, 12416.4], [23921.6, 12462.4], HN];
  block(lobby, 8.4, { wall: Wall.PLAIN, wc: 0xf8f6f0, rc: 0xdedbd3 });
  panel(HN, HS, 24.2, 0.08, 18, 0.14, 0.2, 7.2, 0x4e6b7e, { neon: 0xe8c98c });
  for (let t = 15.2; t <= 33.2; t += 2) panel(HN, HS, t, 0.18, 0.12, 0.1, 0.2, 7.2, 0x2f3a44);
  panel(HN, HS, 24.2, 0.19, 18, 0.1, 3.7, 3.95, 0x2f3a44);
  for (const t of [16, 32.4]) panel(HN, HS, t, 5.8, 1.1, 1.1, 0, 6.8, ORANGE);
  panel(HN, HS, 24.2, 3.3, 18, 6.6, 6.8, 8.6, ORANGE);
  panel(HN, HS, 24.2, 3.3, 17, 5.8, 8.6, 8.75, 0xe2d8c6);
  for (let t = 18; t < 32; t += 3.5) panel(HN, HS, t, 4, 0.5, 0.5, 6.6, 6.8, 0xfff3d0, { neon: 0xffe0a8 });
  words(HN, HS, 8, 3, "SY HOTELS", 0.3, 0x2b2f3a, 0xf8f6f0);
  words(HN, HS, 8, 1.2, "BELEK", 0.2, 0x2b2f3a, 0xf8f6f0);
  words(HN, HS, 40.5, 3, "SY HOTELS", 0.3, 0x2b2f3a, 0xf8f6f0);
  words(HN, HS, 40.5, 1.2, "BELEK", 0.2, 0x2b2f3a, 0xf8f6f0);
  for (const t of [2, 4.5, 7, 9.5, 12, 37, 39.5, 42, 44.5]) panel(HN, HS, t, 1, 1.8, 0.6, 0, 0.6, 0xeeeae0), panel(HN, HS, t, 1, 1.6, 0.4, 0.6, 1.4, 0x7a9c45);
  // the lower house at the east end of the long wing, its roof terrace with loungers and a dark-roofed pavilion
  const podium: P[] = [[23977, 12456], [23999.5, 12463.5], [23992, 12486], [23969.5, 12478.5]];
  block(podium, 7.4, { wall: Wall.GLASS, wc: 0xece7da, rc: 0xd9c9ae });
  panel(podium[0], podium[1], 11.8, 0.4, 24, 0.8, 7.1, 7.7, WHITE); panel(podium[0], podium[1], 11.8, 0.3, 24, 0.6, 3.6, 4, WHITE);
  panel(podium[0], podium[1], 11.8, 0.7, 24, 0.1, 8.5, 8.65, DARK, { airy: true });
  block([[23978.5, 12463], [23991, 12467.2], [23986, 12483], [23973.5, 12479]], 10.8, { wall: Wall.PLAIN, wc: WHITE, rc: 0x4c5057 }, 7.4);
  for (let i = 0; i < 6; i++) { const q: P = [23995.5 - i * 1.02, 12466 + i * 3]; turn(q[0], q[1], [[g + 7.4, 0.08], [g + 9.6, 0.08]], 0xd9d5cc); turn(q[0], q[1], [[g + 9.3, 1.2], [g + 9.5, 1.15], [g + 9.9, 0.08]], 0xf4ecd8); box(q[0] - 1.6, q[1] - 0.5, U, 1.7, 0.6, g + 7.4, g + 7.9, plain(0xb5ab98, 0xe8ddc6)); }

  // ---- the north-west block: four storeys under a long dark roof, its west end a slatted terrace ----------------------------------------
  const nb: P[] = [[23931, 12480], [23968, 12492.4], [23964, 12504.4], [23927, 12492]];
  block(nb, 12.4, { wall: Wall.PLAIN, wc: 0xece3d0, rc: 0x8d9095 });
  front(nb[0], nb[1], { z0: 0.4, floors: 4, rise: 3, bay: 3.9, deep: 0.5, pane: 0x40515f, rail: DARK, fin: 0xece3d0, lit: 0.3 });
  front(nb[3], nb[0], { z0: 0.4, floors: 4, rise: 3, bay: 4, deep: 0, pane: 0x40515f, lit: 0.25 });
  prism([nb[1], nb[2], at(nb[3], 11, 0), at(nb[0], 11, 0)], g + 12.4, g + 12.8, { roof: Roof.HIP, slope: 0.32, wc: SLATE, rc: SLATE });
  for (let t = 1; t < 10; t += 1.6) box(...at(nb[0], t, 6.4), N, 12.6, 0.4, g + 14.4, g + 14.7, plain(0xd9d6cf));
  for (const t of [0.6, 10]) for (const b of [0.6, 12]) box(...at(nb[0], t, b), U, 0.4, 0.4, g + 12.4, g + 14.4, plain(0xd9d6cf));

  // ---- the second block: ground floor and three storeys under barrel roofs, the arched end to the south, the white terraces round it ----
  const U2: P = [0.943, 0.333], B0: P = [24063, 12490.5], B1: P = [24125, 12512.4], beave = 14;
  const bslab: P[] = [B0, B1, [24119.3, 12528.5], [24057.3, 12506.6]];
  block(bslab, beave, { wall: Wall.PLAIN, wc: WHITE, rc: 0x8d9095 });
  prism([[24062.6, 12489.6], [24126.4, 12512.1], [24120.2, 12529.4], [24056.6, 12506.9]], g + beave, g + beave + 0.4, { roof: Roof.VAULT, slope: 0.3, wc: WHITE, rc: SLATE });
  front([24064, 12490.9], [24122.5, 12511.5], { z0: 4.3, floors: 3, rise: 3.2, bay: 3.9, deep: 0.8, pane: 0x40515f, rail: DARK, fin: WHITE, accent: ORANGE, every: 4, glow: 0xffc25a, lit: 0.45 });
  front([24064, 12490.9], [24122.5, 12511.5], { z0: 0.4, floors: 1, rise: 3.6, bay: 3.9, deep: 1.1, pane: 0x4e6b7e, fin: WHITE, lit: 0.65 });
  dormers([24067, 12492], [24120, 12510.7], beave - 0.1, 5.8);
  front(bslab[3], B0, { z0: 4.3, floors: 3, rise: 3.2, bay: 5.5, deep: 0, pane: 0x46586a, lit: 0.35 });
  for (let i = 0; i < 16; i++) { const q = at(bslab[3], 3 + i * 3.9, 2.5); box(q[0], q[1] + i * 0.05, U2, 3, 0.7, g + beave + 0.6, g + beave + 1.4, plain(0xdfe3e6, 0xf4f6f6)); }
  for (let i = 0; i < 12; i++) { const q: P = [24066 + i * 4.6 + hash(i, 4060) * 1.5, 12503 + i * 1.6]; turn(q[0], q[1], [[g + beave + 1, 0.3], [g + beave + 3.4, 0.3]], 0xd5d9dc); }
  const wingB: P[] = [[24124, 12497], [24141, 12503], [24131.8, 12530], [24115, 12524]];
  block(wingB, beave, { wall: Wall.PLAIN, wc: WHITE, rc: 0x8d9095 });
  prism([[24123.6, 12496.7], [24141.4, 12503.1], [24132.2, 12530.3], [24114.6, 12524.3]], g + beave, g + beave + 0.4, { roof: Roof.VAULT, slope: 0.55, wc: WHITE, rc: SLATE });
  front(wingB[0], wingB[1], { z0: 4.6, floors: 3, rise: 3.2, bay: 3.6, deep: 0, pane: 0x40515f, slab: WHITE, fin: WHITE, lit: 0.45 });
  for (const z of [7.6, 10.8, beave - 0.2]) panel(wingB[0], wingB[1], 9, 0.25, 18.2, 0.5, z, z + 0.35, WHITE);
  // the stair head on the roof
  block(quad([24117.5, 12517], 0, 7, 0, 6), 20.4, { wall: Wall.PLAIN, wc: 0xf1ece0, rc: 0xd6cfc0 }, 14);
  // the terraces round its foot: white roofs over the ground floor, at the south and east
  const terrS: P[] = [[24121, 12490.5], [24150.5, 12501], [24148, 12507], [24119, 12496.5]], terrE: P[] = [[24141, 12503], [24150, 12503], [24139.5, 12529], [24132.5, 12527]];
  block(terrS, 3.9, { wall: Wall.GLASS, wc: 0xf1ece0, rc: 0xede6d6 }); block(terrE, 3.9, { wall: Wall.PLAIN, wc: 0xf1ece0, rc: 0xede6d6 });
  panel(terrS[0], terrS[1], 15.6, 0.3, 31.4, 0.6, 3.7, 4.3, WHITE);
  for (let t = 2; t < 30; t += 5) panel(terrS[0], terrS[1], t, 0.2, 0.6, 0.4, 0, 3.8, WHITE);
  // the second block's pool: sun beds on white islands, shades, palms
  for (const [a, b] of [[24078.5, 12481.6], [24094, 12485.4]] as P[]) { box(a, b, U2, 4.6, 3.4, g - 0.2, g + 0.3, plain(0xe4e0d8, 0xf1ece0)); lounger([a - 0.8, b - 0.2], N); lounger([a + 0.8, b + 0.3], N); }
  for (let i = 0; i < 11; i++) { const q = at([24073.5, 12485], i * 3.4, 0); if (i % 2) lounger(q, N); else furled(q); palm(at([24069.5, 12471], i * 4, 0), 4 + hash(i, 4070) * 3, 4070 + i, 1.7); palm(at([24072, 12486.6], i * 3.9 + 1.5, 0.4), 3 + hash(i, 4071) * 2, 4090 + i, 1.4); }
  for (let i = 0; i < 40; i++) s.bush(...at([24064, 12465], i * 2.2, hash(i, 4072) * 2), 0.7 + hash(i, 4073) * 0.6, 4300 + i);

  // ---- the river garden ----------------------------------------------------------------------------------------------------------------
  boundary([[23940, 12419.6], [23960, 12426.2], [24008, 12442], [24062, 12462], [24150, 12497.8]], 2.2);
  for (let a = 4.5; a < 41; a += 3.6) { const q = at(RIVER, a, 15.4); box(q[0], q[1], U, 2.3, 2.1, g - 0.1, g + 0.35, plain(0xcfc9bb, 0xf3eee2)); box(...at(RIVER, a + 0.7, 15.4), U, 0.6, 1.8, g + 0.35, g + 0.6, plain(0xfaf7ef)); }
  for (const [a, b] of [[7, 10.6], [19, 4.8], [33, 10.8], [51, 4.4], [25, 6], [46, 9.2]] as P[]) { const q = at(RIVER, a, b); box(q[0], q[1], U, 2.6, 2, g - 0.2, g + 0.55, plain(0x7fa39a, 0x5f8a3c)); palm(q, 5.4 + hash(Math.round(a), 4080) * 2, 4080 + Math.round(a), 1.9); }
  // thin palms over low planting, sun beds and closed cream shades between them
  for (let a = 1; a < 62; a += 2.2) {
    const i = Math.round(a * 5);
    if (i % 3 === 0) palm(at(RIVER, a + hash(i, 4081), 0.9), 6 + hash(i, 4082) * 3, 4400 + i, 1.3); else s.bush(...at(RIVER, a, 0.8), 0.55, 4500 + i);
    if (a < 56) { if (i % 2) lounger(at(RIVER, a, 2.6), N); else furled(at(RIVER, a, 2.5)); }
    if (i % 4 === 1) palm(at(RIVER, a, 12.6), 5 + hash(i, 4083) * 2.6, 4600 + i, 1.2); else if (i % 2) s.bush(...at(RIVER, a, 12.8), 0.45, 4700 + i);
    lounger(at(RIVER, a + 0.6, 11.9), N, 0xd8d3c8); if (i % 3 === 2) furled(at(RIVER, a + 1.4, 12));
  }
  // the pool bar under its roof of straw, the long straw roof beside the shallow pool, its day beds
  const bar: P = [24017.5, 12450];
  for (const q of quad(bar, -5, 5, -3.6, 3.6)) rod(q, g, q, g + 3, 0.16, 0x8a6242);
  block(quad(bar, -4, 4, -0.5, 2.8), 1.2, plain(0x9a6a44, 0xc8a070));
  prism(quad(bar, -6.6, 6.6, -5, 4.6), g + 2.8, g + 3.1, { roof: Roof.HIP, slope: 0.55, wc: STRAW, rc: STRAW });
  const reed: P[] = [[24027.5, 12466.6], [24046, 12473], [24044.6, 12477], [24026, 12470.6]];
  for (let t = 0.5; t < 19.5; t += 4.6) { const q = at(reed[0], t, 0); rod(q, g, q, g + 3, 0.18, 0xf4f1ea); }
  prism(reed, g + 3, g + 3.5, { roof: Roof.HIP, slope: 0.4, wc: STRAW, rc: 0xb99560 });
  for (const q of [[24032, 12461], [24037.5, 12465], [24042.5, 12465.5], [24036, 12460.4]] as P[]) { box(q[0], q[1], U, 3, 2.2, g - 0.1, g + 0.35, plain(0xcfc9bb, 0xf3eee2)); }
  for (let i = 0; i < 8; i++) { lounger([24046 + i * 0.1 + (i % 2) * 2.4, 12458 + i * 1.7], U); if (i % 2) palm([24050, 12458 + i * 1.9], 4.5, 4800 + i, 1.6); }
  for (let i = 0; i < 70; i++) { const q: P = [23996 + hash(i, 4084) * 24, 12445 + hash(i, 4085) * 11 + hash(i, 4084) * 6]; if (s.classAt(...q) === C.WATER || Math.hypot(q[0] - bar[0], q[1] - bar[1]) < 7.5) continue; if (i % 3 === 0) palm(q, 4 + hash(i, 4086) * 3, 4900 + i, 1.8); else s.bush(q[0], q[1], 0.9 + hash(i, 4087), 5000 + i); }

  // ---- the low white houses between the blocks: flat roofs crowded with air plant, a dark pitched strip on the south one ----------------
  const L1: P = [24019, 12475.6];
  block(quad(L1, 0, 31, -5.5, 2), 6, { wall: Wall.PLAIN, wc: WHITE, rc: 0x5a5e66 });
  prism(quad(L1, -0.3, 31.3, -5.8, 2), g + 6, g + 6.4, { roof: Roof.HIP, slope: 0.36, wc: 0x4f535b, rc: 0x4f535b });
  block(quad(L1, 0, 31, 2, 12), 7.2, { wall: Wall.PLAIN, wc: WHITE, rc: 0xe3d2b8 });
  s.plant(quad(L1, 0, 31, 2, 12), g + 7.2, 16, 4090);
  front(at(L1, 0.5, -5.5), at(L1, 30.5, -5.5), { z0: 0.3, floors: 2, rise: 2.8, bay: 3.4, deep: 0.3, pane: 0x40515f, fin: WHITE, lit: 0.5 });
  const L2: P = [24013.5, 12489];
  block(quad(L2, 0, 27, 0, 9), 5.2, { wall: Wall.PLAIN, wc: WHITE, rc: 0xe3d2b8 });
  s.plant(quad(L2, 0, 27, 0, 9), g + 5.2, 10, 4091);
  front(L2, at(L2, 27, 0), { z0: 0.3, floors: 1, rise: 3.6, bay: 3, deep: 0.2, pane: 0x4e6b7e, fin: WHITE, lit: 0.5 });
  block(quad([23996.5, 12480], 0, 9, 0, 7.5), 4.2, { wall: Wall.PLAIN, wc: WHITE, rc: 0x4c5057 });
  prism(quad([23996.5, 12480], -0.4, 9.4, -0.4, 7.9), g + 4.2, g + 4.5, { roof: Roof.HIP, slope: 0.5, wc: 0x4c5057, rc: 0x4c5057 });
  front([23996.5, 12480], at([23996.5, 12480], 9, 0), { z0: 0.3, floors: 1, rise: 3.6, bay: 2.8, deep: 0, pane: 0x40515f, lit: 0.6 });
  // trees between these houses and the second block, palms and low planting round the shallow pool
  for (let i = 0; i < 22; i++) { const q: P = [24056.5 - i * 0.42 + hash(i, 4096) * 3, 12468 + i * 1.6]; if (i % 3 === 0) palm(q, 4.5 + hash(i, 4097) * 2.5, 6100 + i, 1.6); else s.bush(q[0], q[1], 0.7 + hash(i, 4098) * 0.8, 6200 + i); }
  for (let i = 0; i < 34; i++) { const q = at([24022, 12452.5], i * 1.1 + hash(i, 4180), hash(i, 4181) * 2.6 - 1); if (i % 4 === 0) palm(q, 4 + hash(i, 4182) * 2.5, 6300 + i, 1.6); else s.bush(q[0], q[1], 0.6 + hash(i, 4183) * 0.6, 6400 + i); }
  // the garden path between them and the terrace, dense with young trees
  for (let i = 0; i < 46; i++) { const t = i / 46, side = i % 2 ? 1 : -1, q: P = [24012.5 - t * 14 + side * (2 + hash(i, 4092) * 1.6), 12463 + t * 44]; if (i % 4 === 0) palm(q, 4.5 + hash(i, 4093) * 3, 5100 + i, 1.8); else s.tree(q, 1.1 + hash(i, 4094) * 0.8, "leaf", 5200 + i, 3 + hash(i, 4095) * 1.6); }
  walk([[24008, 12500], [24006, 12510], [24000, 12522]], 2.4, 1, (x, y, _dx, _dy, t) => s.tree([x - 2.6, y], 1.2, "leaf", 5300 + Math.round(t), 3.6));

  // ---- the stage house by the lagoon: a white box open to the south, rows of tables with furled shades before it ------------------------
  const S0: P = [23999, 12518];
  block(quad(S0, 0, 16, 0, 10), 8.8, { wall: Wall.PLAIN, wc: 0xf8f7f3, rc: 0x4a4e55 });
  prism(quad(S0, 0.8, 15.2, 0.8, 9.2), g + 8.8, g + 9, { roof: Roof.HIP, slope: 0.18, wc: 0x474b53, rc: 0x474b53 });
  panel(S0, at(S0, 16, 0), 8, 0.1, 12.6, 0.16, 0.9, 7.4, 0x17181c);
  panel(S0, at(S0, 16, 0), 8, 1, 13, 2, 0, 0.9, 0x34353a);
  for (let t = 2.6; t < 14; t += 1.9) panel(S0, at(S0, 16, 0), t, 0.24, 0.34, 0.2, 6.6, 7, 0xd9dcdb, { neon: hash(Math.round(t), 4096) < 0.5 ? 0xc77dff : 0xffd48a });
  block(quad([23992.5, 12526], 0, 15, 0, 11), 6.6, { wall: Wall.PLAIN, wc: 0xf1efe9, rc: 0x4a4e55 });
  prism(quad([23992.5, 12526], -0.3, 15.3, -0.3, 11.3), g + 6.6, g + 6.9, { roof: Roof.HIP, slope: 0.22, wc: 0x474b53, rc: 0x474b53 });
  for (const l of [[[23978.5, 12521], [23992, 12525.6]], [[23992, 12541], [23977.5, 12536]], [[23977.5, 12536], [23983, 12520]]] as P[][]) boundary(l, 2.8, false);
  for (let j = 0; j < 6; j++) { box(...at([24002.5, 12503.6], 10, j * 2.1), U, 19, 0.55, g, g + 0.75, plain(0x6a5a4a, 0x8a7660)); for (let i = 0; i < 6; i++) if ((i + j) % 3 === 0) furled(at([24002.5, 12503.6], i * 3.9, j * 2.1 + 1), 0xd9d6cf); }
  // north of the long wing: a lawn behind a white wall, a white open frame with a flat canopy along its far side
  boundary([[23967, 12517.5], [23980, 12491.5]], 2.4, false);
  const frame: P = [23972, 12504];
  for (let a = 0; a <= 16; a += 3.2) { for (const b of [0, 9]) { const q = at(frame, a, b); box(q[0], q[1], U, 0.3, 0.3, g, g + 3.4, plain(0xf4f2ec)); } box(...at(frame, a, 4.5), N, 9.2, 0.24, g + 3.2, g + 3.45, plain(0xf4f2ec, 0xf4f2ec, { airy: true })); }
  for (const b of [0, 9]) box(...at(frame, 8, b), U, 16.3, 0.3, g + 3.2, g + 3.5, plain(0xf4f2ec, 0xf4f2ec, { airy: true }));
  box(...at(frame, 8, 10.2), U, 16.6, 2.6, g + 3.4, g + 3.7, plain(0xe6e1d6, 0xeadfd2));
  for (let i = 0; i < 16; i++) box(...at(frame, 1 + hash(i, 4190) * 14, 1 + hash(i, 4191) * 7), U, 0.8 + hash(i, 4192) * 1.6, 0.9, g, g + 0.4 + hash(i, 4193), plain([0xb9a583, 0xd9d2c4, 0x8f7a5c][i % 3]));
  block(quad([23964.5, 12488], 0, 10, 0, 7), 3.6, { wall: Wall.PLAIN, wc: 0xe9dcc4, rc: 0xd9c4a8 });

  // ---- the lagoon's shores: white parasols, loungers, planted beds, the sprays for small children, orange lockers along the north wall
  for (let i = 0; i < 9; i++) { const q: P = [24030 - i * 0.55, 12517 + i * 2.15]; lounger([q[0] - 1.2, q[1]], U, 0xcfcac0); if (i % 3 === 0) s.parasol([q[0] - 2.4, q[1]], 0xf6f2e6, 1.3); }
  for (const q of [[24039, 12512], [24044, 12513.5], [24049, 12516], [24029, 12511], [24033.5, 12511], [24056, 12519.5], [24036, 12540], [24046, 12544], [24051, 12545.5]] as P[]) { s.parasol(q, 0xf6f2e6, 1.5); lounger([q[0] - 1.4, q[1] - 0.6], N, 0xcfcac0); lounger([q[0] + 1.4, q[1] - 0.2], N, 0xcfcac0); }
  for (let i = 0; i < 30; i++) { const q = at([24025, 12541.5], hash(i, 4097) * 26, hash(i, 4098) * 3); if (i % 5 === 0) palm(q, 4 + hash(i, 4099) * 2, 5400 + i, 1.7); else s.bush(q[0], q[1], 0.7 + hash(i, 4100) * 0.6, 5500 + i); }
  for (const q of [[24029, 12537], [24033, 12538.5], [24063, 12524], [24061.5, 12521]] as P[]) { s.bush(q[0], q[1], 1.1, Math.round(q[0])); palm(q, 4.6, Math.round(q[1]), 1.6); }
  block(quad([24027, 12545.2], 0, 29, 0, 2.6), 3, { wall: Wall.PLAIN, wc: 0xc9752f, rc: 0x6a6e73 });
  for (let t = 0.8; t < 29; t += 1.7) panel([24027, 12545.2], at([24027, 12545.2], 29, 0), t, 0.06, 0.14, 0.08, 0.1, 2.7, 0x8a4a1c);
  for (const [i, q] of ([[24048, 12546.5], [24052, 12549], [24044, 12547]] as P[]).entries()) { rod(q, g, q, g + 2.2, 0.14, 0xe9ebea); turn(q[0], q[1], [[g + 2, 0.95], [g + 2.4, 0.75], [g + 2.8, 0.1]], [0xd9482f, 0x2f6fae, 0xf0b23c][i]); }
  for (const [i, c] of [0x2f6fae, 0xd9482f, 0xf0b23c].entries()) turn(24045 + i * 0.7, 12549.5, [[g + 2.4, 0.15], [g + 2.8 + i * 0.2, 0.5], [g + 3.3 + i * 0.2, 0.15]], c);
  // the long low shed with a dark roof against the screen behind the water park
  block(quad([24087, 12570.6], 0, 16, 0, 4.2), 3.2, { wall: Wall.PLAIN, wc: 0xece8df, rc: 0x55575e });
  // the tall beige screen along the north and east, the white wall below it
  const NORTH: P[] = [[23993, 12537.6], [24035, 12554], [24106, 12583], [24117, 12570.5]];
  boundary(NORTH, 2.2, false);
  walk(NORTH, 2.5, 0, (x, y, dx, dy) => { if (!on([x, y])) return; rod([x, y], g + 2.2, [x, y], g + 5, 0.09, 0xf4f1ea); box(x + dx * 1.25, y + dy * 1.25, [dx, dy], 2.42, 0.08, g + 2.4, g + 4.9, plain(0xd2bd98, 0xe0d0b0)); });
  boundary([[24117, 12570.5], [24130, 12548.5], [24139.5, 12526], [24156.5, 12503], [24150, 12497.8]], 2.2);
  for (let i = 0; i < 26; i++) { const q: P = [24110 + hash(i, 4101) * 4 + i * 0.75, 12566 - i * 1.45 + hash(i, 4102) * 2]; if (i < 16) { if (i % 4 === 0) palm(q, 4.5, 5600 + i, 1.7); else s.bush(q[0], q[1], 0.8 + hash(i, 4103) * 0.6, 5700 + i); } }
  for (let i = 0; i < 9; i++) s.bush(24107 + hash(i, 4104) * 7, 12571 + hash(i, 4105) * 5 - 3, 1.1, 5800 + i);

  aquapark(s, g);
  // the lights under water round every pool's edge
  for (const p of [MERCURE_POOL, MERCURE_SMALL, RIVER_MAIN, RIVER_BEDS, SHALLOW, POOL_B, SPLASH, LAGOON]) walk([...p, p[0]], 2.6, 1, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 0.7, 0.22, g + 0.02, g + 0.1, { ...plain(0xe4efe8), neon: 0x5fe0f0 }); });

  // ---- SY's front: the lawn with its tall clipped palms and flags, the car park round it ------------------------------------------------
  for (const [q, h] of [[[23903.5, 12438], 10], [[23905, 12433], 11], [[23906.5, 12427.5], 10.5], [[23905.5, 12420.5], 11.5], [[23894, 12431], 8], [[23892, 12423], 8.5], [[23885, 12419], 7.5], [[23883.5, 12429], 7]] as [P, number][]) palm(q, h, undefined, 2);
  s.flags([[23909, 12419], [23902.5, 12439]], 8, [0xc8342b, 0xf4f4f0, 0x2f5f9e, 0xf0c33c, 0x2f8a4a]);
  s.tree([23860.5, 12435], 2.2, "leaf", 4110, 4.6); s.tree([23871, 12427], 1.8, "leaf", 4111, 4);
  walk([[23858.5, 12443], [23877, 12402], [23881.5, 12391]], 3, 0, (x, y, _dx, _dy, t) => s.bush(x + 1, y, 0.9, 5900 + Math.round(t)));
  walk([[23881.5, 12391], [23904, 12347]], 3, 1, (x, y, _dx, _dy, t) => s.bush(x, y, 0.8, 5950 + Math.round(t)));
  s.hedge([[23861, 12443], [23902, 12457]], 0.7, 1.3, 4112);
  boundary([[23859, 12447], [23903, 12461.5], [23910, 12459.5]], 1.4, false);
  s.hedge([[23884, 12398.5], [23917, 12410]], 0.6, 1.1, 4113);
  for (const [i, q] of ([[23858.5, 12432], [23864.5, 12419.5], [23871, 12408], [23866, 12446], [23883, 12451.5], [23892, 12454], [23893.5, 12397.5], [23899, 12399.5], [23893, 12405]] as P[]).entries()) car(q[0], q[1], i < 3 ? [0.45, -0.89] : U, 4120 + i);
  for (const [i, q] of ([[23880, 12400], [23915, 12412], [23935, 12353]] as P[]).entries()) car(q[0], q[1], U, 4140 + i, 0xf4f4f0);

  // ---- people ---------------------------------------------------------------------------------------------------------------------------
  s.crowd(quad(RIVER, 2, 56, 1.8, 3.2), 9, 4150); s.crowd(quad(RIVER, 2, 56, 11.8, 13.2), 8, 4151);
  s.crowd([[24030, 12509], [24056, 12515], [24052, 12519], [24030, 12514]], 8, 4152); s.crowd([[24030, 12539], [24055, 12545], [24050, 12549], [24027, 12542]], 8, 4153);
  s.crowd([[23992, 12395], [24016, 12403], [24014, 12406], [23990, 12398]], 6, 4154); s.crowd([[23904, 12425], [23912, 12428], [23906, 12448], [23899, 12445]], 6, 4155);
  for (let i = 0; i < 7; i++) person(23975 + i * 3.1, 12444 + i * 1.02, 4160 + i);
  for (const [a, b] of [[24045, 12527], [24039, 12523], [24051, 12531]] as P[]) turn(a, b, [[g, 0.75], [g + 0.25, 0.7]], 0xf0c33c);

  // ---- the building ground at the north-west: site cabins, spoil and stacks ------------------------------------------------------------
  block(quad([23894.5, 12464], 0, 12, 0, 5), 3, { wall: Wall.PLAIN, wc: 0xece8df, rc: 0xd3b9a0 });
  front([23894.5, 12464], at([23894.5, 12464], 12, 0), { z0: 0.2, floors: 1, rise: 2.8, bay: 2.4, deep: 0, pane: 0x46586a, lit: 0.1 });
  car(23921, 12503, [-0.45, 0.89], 4170, 0xf4f4f0); car(23940, 12515, U, 4171, 0x3a3f49);
  for (let i = 0; i < 90; i++) {
    const a = hash(i, 4172), b = hash(i, 4173), q: P = [23856 + a * 68 + b * 10, 12452 + b * 44 + a * 22]; if (!on(q) || (q[0] > 23910 && q[1] < 12480 + (q[0] - 23930) * 0.33) || (q[0] < 23906 && q[1] < 12466)) continue;
    const w = 0.4 + hash(i, 4174) * 1.8, c = [0xb9a583, 0xa8a49c, 0x8f7a5c, 0xc9bfae, 0x9a4a30, 0x7d8488][Math.floor(hash(i, 4175) * (i % 7 ? 4 : 6))];
    box(q[0], q[1], [Math.cos(i), Math.sin(i)], w * (i % 9 ? 1 : 3), w * 0.6, g - 0.2, g + 0.2 + hash(i, 4176) * 0.7, plain(c, c));
  }
  for (let i = 0; i < 34; i++) s.bush(...at([23856, 12456], hash(i, 4177) * 50, hash(i, 4178) * 3), 0.6 + hash(i, 4179) * 0.6, 6000 + i);

  // ---- Deniz Caddesi's pavement at the east: brick, big trees, lamps, parked cars --------------------------------------------------------
  for (const [i, q] of ([[24115, 12578.5], [24134, 12549], [24137.5, 12543.5], [24143.5, 12528], [24147, 12522.5], [24157, 12497.5]] as P[]).entries()) s.tree(q, 2.6 + hash(i, 4180) * 1.2, "leaf", 4180 + i, 7);
  for (const [i, q] of ([[24119.5, 12574], [24124, 12565.5], [24130, 12555]] as P[]).entries()) car(q[0], q[1], [0.44, -0.9], 4190 + i, i < 2 ? 0xf4f4f0 : undefined);
  for (const q of [[24123, 12571], [24139, 12541], [24151, 12516]] as P[]) lamp(q, 7);
  for (const q of [[23870, 12431], [23897, 12446], [23884, 12411], [23905, 12412], [23890, 12377], [23909, 12358], [23975, 12458], [24005, 12500], [24030, 12506]] as P[]) lamp(q, 4.4);
}

/** The pirate water park between the second block and the north screen: the boomerang wall, the tower with its domed look-outs and figures,
 * the striped funnel, brown, cream and rust-coloured tubes, the hoops of whale ribs over the little slides, a shark and a parrot. */
function aquapark(s: Stage, g: number) {
  const { box, turn, rod, person, on } = s, k = parkKit(s);
  const bar = (a: P3, b: P3, r: number, c: number, r1 = r) => k.bar([a[0], a[1], g + a[2]], [b[0], b[1], g + b[2]], r, c, undefined, r1);
  /** A rust-brown lattice mast on four legs. */
  const lattice = ([x, y]: P, w: number, h: number, c = RUST) => {
    const p: P[] = [[x - w / 2, y - w / 2], [x + w / 2, y - w / 2], [x + w / 2, y + w / 2], [x - w / 2, y + w / 2]];
    for (const [i, q] of p.entries()) { const r = p[(i + 1) % 4]; bar([q[0], q[1], 0], [q[0], q[1], h], 0.17, c); for (let z = 0; z + 3 <= h; z += 3) { bar([q[0], q[1], z], [r[0], r[1], z + 3], 0.08, c); bar([q[0], q[1], z + 3], [r[0], r[1], z + 3], 0.08, c); } }
  };
  // the boomerang: a broad half-pipe from the start deck at the east, down and up a wall on a mast at the west
  const run = s.bend([[24069, 12560, 17], [24070.6, 12560.6, 10], [24073.6, 12562, 3.6], [24078, 12564, 1.4], [24083, 12567, 2.6], [24088, 12570, 7], [24094, 12573.4, 10.5]], 7);
  for (let i = 0; i + 1 < run.length; i++) {
    const [x0, y0, z0] = run[i], [x1, y1, z1] = run[i + 1], u = dir([x0, y0], [x1, y1]), d = Math.hypot(x1 - x0, y1 - y0), lo = g + Math.min(z0, z1), hi = g + Math.max(z0, z1), x = (x0 + x1) / 2, y = (y0 + y1) / 2;
    box(x, y, u, d + 0.3, 4, lo - 0.1, hi + 0.35, plain(0xcfd4d8, i % 4 < 2 ? 0xf6f7f5 : 0xe6e9ea));
    for (const e of [-2.2, 2.2]) box(x - u[1] * e, y + u[0] * e, u, d + 0.3, 0.6, lo - 0.1, hi + 1.7, plain(e > 0 ? 0xf2f3f1 : 0xc3c8cd, 0xfbfbf9));
  }
  { // the rounded top of the wall
    const u = dir([24070.6, 12560.6], [24069, 12560]);
    for (const [w, z0, z1] of [[4.9, 16, 17.8], [4.1, 17.8, 18.6], [2.8, 18.6, 19.2], [1.4, 19.2, 19.5]]) box(24068.8, 12559.9, u, 0.7, w, g + z0, g + z1, plain(0xd7dce0, 0xfbfbf9));
  }
  lattice([24071, 12561], 3.2, 14); lattice([24090, 12571], 4, 8);
  // its start deck with a steel frame
  box(24094.5, 12573.6, U, 5, 5, g + 10.2, g + 10.6, plain(RUST, 0xb98a5c));
  lattice([24095, 12574], 4, 10);
  for (const [a, b] of [[-2.4, -2.4], [2.4, -2.4], [2.4, 2.4], [-2.4, 2.4]] as P[]) bar([24094.5 + a, 12573.6 + b, 10.6], [24094.5 + a, 12573.6 + b, 14], 0.1, DARK);
  box(24094.5, 12573.6, U, 5.4, 5.4, g + 14, g + 14.25, plain(0x6a6e73, 0x8d9298, { airy: true }));
  // two straight grey slides from it down into the splash pool, a humped mouth at the foot of each
  for (const e of [0, 2.3]) {
    const from: P3 = [24090 - e * 0.45, 12567.6 + e, 9.6], to: P3 = [24057.5 - e * 0.45, 12546.6 + e, 0.3];
    k.flume([from, [24079, 12560.4 + e * 0.95, 4.2], [24069, 12554 + e, 1.2], to], 1.3, [0xeef0f1, 0xc3cbd1], { tube: true, each: 5, legs: RUST, post: 6 });
    turn(to[0] + 0.3, to[1] + 0.2, [[g, 0.95], [g + 0.8, 0.85], [g + 1.3, 0.2]], 0x8d9aa4);
  }
  /** A look-out on a trunk under a domed roof of brown palm thatch, a figure and palm leaves on some. */
  const lookout = ([x, y]: P, h: number, r: number, o: { palms?: boolean; figure?: number; octopus?: boolean; deck?: boolean } = {}) => {
    if (!on([x, y])) return;
    bar([x, y, 0], [x, y, h], 0.34, 0x7a4a2a);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as P[]) { bar([x + a * r * 0.72, y + b * r * 0.72, o.deck ? 0 : h - 4], [x + a * r * 0.72, y + b * r * 0.72, h], 0.11, RUST); }
    for (const z of o.deck ? [h - 3.4, h - 7] : [h - 3.4]) { turn(x, y, [[g + z, r * 0.95], [g + z + 0.35, r]], 0xc48c3c); for (let i = 0; i < 10; i++) { const t = i * 0.628; box(x + Math.cos(t) * r, y + Math.sin(t) * r, [-Math.sin(t), Math.cos(t)], r * 0.56, 0.14, g + z + 0.35, g + z + 1.4, plain(i % 2 ? 0xd9a43a : 0xb5762e)); } }
    turn(x, y, [[g + h, r * 1.18], [g + h + 0.35, r * 1.14], [g + h + 1, r * 0.78], [g + h + 1.5, 0.12]], 0xa5663a);
    if (o.palms) for (const e of [-1, 1]) { const q: P3 = [x + e * r * 1.05, y + 0.3, h + 2.6]; bar([x + e * r * 0.9, y, h - 0.4], q, 0.12, 0x7a4a2a); for (let i = 0; i < 6; i++) { const t = i * 1.047; bar(q, [q[0] + Math.cos(t) * 1.7, q[1] + Math.sin(t) * 1.3, q[2] - 0.5], 0.2, 0x3f8a3a, 0.05); } }
    if (o.figure !== undefined) { turn(x, y, [[g + h + 1.5, 0.3], [g + h + 2.2, 0.36], [g + h + 2.3, 0.62], [g + h + 3.3, 0.34]], o.figure); turn(x, y, [[g + h + 3.3, 0.3], [g + h + 3.8, 0.3], [g + h + 3.95, 0.55], [g + h + 4.3, 0.12]], 0xd9a07a); bar([x + 0.4, y, h + 3], [x + 1.5, y, h + 4], 0.09, 0xd9dcdb); }
    if (o.octopus) { turn(x, y, [[g + h + 1.4, 0.4], [g + h + 2, 0.9], [g + h + 2.8, 0.7], [g + h + 3.1, 0.1]], 0x2f6f8f); for (let i = 0; i < 8; i++) { const t = i * 0.785, m: P3 = [x + Math.cos(t) * 1.6, y + Math.sin(t) * 1.3, h + 1.7]; bar([x, y, h + 2], m, 0.22, 0x2f6f8f); bar(m, [x + Math.cos(t + 0.4) * 2.4, y + Math.sin(t + 0.4) * 1.9, h + 3], 0.18, 0x2f6f8f, 0.05); } }
  };
  // the pirate tower and its neighbours, joined by plank bridges and stairs
  lookout([24084.5, 12552], 12.5, 2.5, { palms: true, figure: 0x2f5fbf, deck: true });
  lookout([24078.5, 12550.5], 9.5, 1.8, { figure: 0x3f8a3a, deck: true });
  lookout([24092, 12558.5], 11.5, 2, { deck: true });
  lookout([24097.5, 12550], 9, 1.8, { figure: 0xc4332b });
  lookout([24078, 12558], 8, 1.6);
  lookout([24090, 12546.5], 11, 2.2, { octopus: true, deck: true });
  lookout([24087, 12562.5], 10, 1.5, { palms: true });
  for (const [a, b, z] of [[[24078.5, 12550.5], [24084.5, 12552], 6], [[24084.5, 12552], [24092, 12558.5], 8], [[24084.5, 12552], [24090, 12546.5], 7.6], [[24092, 12558.5], [24097.5, 12550], 5.8], [[24078.5, 12550.5], [24078, 12558], 4.8], [[24092, 12558.5], [24094, 12571], 9.8]] as [P, P, number][]) {
    const u = dir(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    box(x, y, u, l, 1.6, g + z, g + z + 0.3, plain(0xb5762e, 0xc9964c));
    for (const e of [-0.8, 0.8]) box(x - u[1] * e, y + u[0] * e, u, l, 0.12, g + z + 0.3, g + z + 1.3, plain(0x8a5228, 0x8a5228, { airy: true }));
  }
  for (let i = 0; i < 9; i++) box(24074.5 + i * 0.7, 12549.4 + i * 0.12, U, 0.8, 1.8, g, g + 0.6 + i * 0.66, plain(0xc48c3c, 0xd9a85a));
  for (const q of [[24081, 12555], [24088, 12555], [24082.5, 12547], [24094, 12554]] as P[]) lattice(q, 2.2, 6);
  // the funnel: a great cone on its side, brown and cream gores, opening to the west
  const neck: P3 = [24089, 12541.5, 10.6], mouth: P3 = [24080.5, 12539.5, 10.6];
  for (let i = 0; i < 16; i++) { const t = (i / 16) * 6.2832, c = i % 4 < 2 ? 0xefe4c8 : 0x6a4028; bar([neck[0], neck[1] + Math.cos(t) * 1, neck[2] + Math.sin(t) * 1], [mouth[0], mouth[1] + Math.cos(t) * 3.9, mouth[2] + Math.sin(t) * 3.9], 0.45, c, 0.9); }
  lattice([24086, 12541], 3, 6.4);
  // the tubes
  const tube = (l: P3[], colours: number[], w = 1.5, each = 3) => k.flume(l, w, colours, { tube: true, each, post: 7, legs: RUST });
  const spiral = (q: P, r: number, from: number, turns: number, z0: number, z1: number) => s.coil(q, r, from, turns, z0, z1);
  // brown and cream from the funnel's mouth in a wide sweep, and the striped coil under it
  tube([mouth, ...spiral([24077, 12538], 4, 60, 0.8, 8, 4.6), [24073, 12533.5, 2.4], [24067, 12537, 0.6]], [0xefe4c8, 0x6a4028], 1.8, 2.6);
  tube([[24090, 12546, 8.5], ...spiral([24092, 12539.5], 3.6, 110, 1.6, 7.6, 2), [24087, 12535, 1], [24082, 12534, 0.5]], [0xefe4c8, 0x6a4028], 1.5, 2.6);
  // orange and cream coils at the east
  tube([[24097.5, 12550, 8.6], ...spiral([24101, 12544.5], 3.6, 100, 2.2, 8.4, 1.2), [24108, 12546, 0.5]], [0xefe4c8, 0xd9962f]);
  tube([[24092, 12558.5, 11], [24097, 12564, 10.6], ...spiral([24104, 12564.5], 3.3, 180, 2.3, 10, 1.4), [24112, 12561, 0.5]], [0xf4ecd6, 0xc9862a]);
  // the rusty corkscrews round the middle of the park
  tube([[24078.5, 12550.5, 7], ...spiral([24073.5, 12546], 3, 40, 2, 6.6, 1.2), [24068, 12545, 0.4]], [0x9a5a2c, 0xb5702f, 0x8a4a24], 1.6, 1.8);
  tube([[24078, 12558, 6], ...spiral([24081, 12556], 2.8, 140, -1.8, 5.8, 1.4), [24076, 12551, 0.6], [24071, 12550.5, 0.3]], [0x9a5a2c, 0xb5702f, 0x8a4a24], 1.5, 1.8);
  tube([[24090, 12546.5, 7.4], [24096, 12541, 6.2], ...spiral([24098, 12538.5], 2.4, 90, 1.4, 5.6, 1.6), [24104, 12538, 0.6]], [0x8a5232, 0xefe4c8], 1.4, 2);
  // the little straight slides into the shallow water, the whale's ribs arched over them
  for (const [i, [a, b]] of ([[[24070, 12541.5], [24063, 12538.5]], [[24069, 12546], [24062, 12543.5]], [[24071.5, 12537], [24065.5, 12533.5]]] as [P, P][]).entries()) k.flume([[a[0], a[1], 2], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.9], [b[0], b[1], 0.15]], 1.3, [i === 2 ? 0x9a5a2c : 0xf4efdc], { post: 3, legs: RUST, smooth: 4 });
  for (const [x, y] of [[24063.5, 12540], [24066.5, 12541.5], [24062, 12544.5]] as P[]) for (const e of [-1, 1]) { const m: P3 = [x + e * 0.6, y + e * 1.9, 2.4]; bar([x + e * 0.9, y + e * 2.4, 0], m, 0.34, 0x8fa3b3, 0.26); bar(m, [x, y, 3.4], 0.26, 0x8fa3b3, 0.18); }
  // the shark leaping out of its splash, the parrot on its barrel post, the little yellow house
  turn(24072, 12532.5, [[g, 1.6], [g + 0.7, 1.1], [g + 1.2, 0.5]], 0x2f6fd0);
  turn(24072, 12532.5, [[g + 0.9, 0.55], [g + 2.2, 0.8], [g + 3.4, 0.62], [g + 4.4, 0.1]], 0x9fb2c0);
  for (const e of [-1, 1]) bar([24072 + e * 0.6, 12532.5, 2.4], [24072 + e * 1.7, 12532, 1.6], 0.22, 0x9fb2c0, 0.06);
  turn(24072, 12531.8, [[g + 2.8, 0.34], [g + 3.5, 0.34]], 0xd05a6a);
  bar([24070, 12550, 0], [24070, 12550, 4.4], 0.3, RUST);
  turn(24070, 12550, [[g + 4.4, 0.7], [g + 4.9, 0.9], [g + 5.6, 0.7]], 0x8a5a30);
  turn(24070, 12550, [[g + 5.6, 0.45], [g + 6.6, 0.55], [g + 7.3, 0.4], [g + 7.6, 0.1]], 0x3f9a3a); turn(24070, 12549.6, [[g + 7, 0.3], [g + 7.6, 0.24]], 0xc4332b);
  box(24082, 12533.5, U, 2.8, 2.4, g, g + 3.4, { wall: Wall.PLAIN, wc: 0xd9a43a, rc: 0x7a4a2a, roof: Roof.HIP, slope: 0.7 });
  for (const e of [-0.6, 0.6]) box(24082.4 + e * U[0], 12532.2 + e * U[1], U, 0.6, 0.14, g + 1.6, g + 2.4, plain(0x4a3a2a));
  // white kids' slides in the eastern shallows
  for (const [a, b] of [[[24110, 12559], [24114.5, 12556]], [[24112.5, 12553], [24117, 12551.5]], [[24109, 12550], [24113.5, 12547]]] as [P, P][]) { k.flume([[a[0], a[1], 1.8], [b[0], b[1], 0.2]], 1.1, [0xf4f5f2], { post: 2, smooth: 3 }); rod(a, g, a, g + 1.8, 0.2, 0x8fa3b3); }
  for (let i = 0; i < 18; i++) { const q: P = [24060 + hash(i, 4200) * 50, 12534 + hash(i, 4201) * 26]; if (s.classAt(...q) === C.AZURE && s.clear(q[0], q[1], 0.6)) person(q[0], q[1], 4200 + i); }
  for (const c of [[24066, 12553.5], [24062, 12551.5]] as P[]) turn(c[0], c[1], [[g, 0.9], [g + 0.35, 0.85]], 0x4f9a4a);
}

export const sy: Resort = {
  name: "sy", zone: ZONES.sy,
  decks: [{ p: ZONES.sy, out: 8 }],
  // the garden and drive lamps: the river garden, the lagoon, the water park's rim, the second pool, Mercure's garden
  lamps: [
    [[23958, 12431], [24006, 12447]], [[23962, 12440], [24000, 12452.5]], [[24030, 12508], [24056, 12517], [24120, 12535]],
    [[24036, 12548], [24106, 12577], [24127, 12550]], [[24066, 12467], [24142, 12495]], [[23970, 12380], [24038, 12403]],
    [[24014, 12462], [23998, 12505], [23990, 12530]],
  ],
  pools: [
    { p: MERCURE_POOL, rim: 0.6 }, { p: MERCURE_SMALL, rim: 0.5 },
    { p: RIVER_MAIN, rim: 0.6 }, { p: RIVER_BEDS, rim: 0.4 }, { p: SHALLOW, c: C.AZURE, rim: 0.5 }, { p: POOL_B, rim: 0.6 },
    { p: SPLASH, c: C.AZURE, rim: 0.6 }, { p: LAGOON, rim: 0.8 },
  ],
  lots: [
    { l: [[23886.5, 12383], [23903.5, 12350]], full: 0.25 }, { l: [[23894, 12386], [23911, 12354]], full: 0.3 },
    { l: [[23866.5, 12434], [23898, 12444.6]], full: 0.6 }, { l: [[23878, 12406], [23904, 12415]], full: 0.6 },
  ],
  ground(g) {
    g.paint(ZONES.sy, C.LOOSE);
    // the building ground: patches of turned earth among the rolled
    for (let i = 0; i < 46; i++) { const x = 23856 + hash(i, 4200) * 116, y = 12456 + hash(i, 4201) * 56, r = 1.2 + hash(i, 4202) * 3.6; g.paint(Array.from({ length: 7 }, (_, j): P => [x + Math.cos(j * 0.9) * r * (0.6 + hash(i, j, 4203) * 0.7), y + Math.sin(j * 0.9) * r * 0.6 * (0.6 + hash(i, j, 4204) * 0.7)]), i % 3 ? C.SOIL : C.GROVE, old => old === C.LOOSE); }
    // the lane north of the screen, rolled earth
    g.way([[23862, 12500], [23910, 12517.5], [23978, 12543], [24050, 12573], [24112, 12592]], 8, C.SHOULDER);
    // Deniz Caddesi's pavement
    g.paint([[24106, 12583], [24117, 12570.5], [24130, 12548.5], [24139.5, 12526], [24156.5, 12503], [24150, 12497.8], [24156, 12491], [24170, 12495], [24122, 12590]], C.SIDEWALK);
    // SY's ground and Mercure's
    g.paint([[23909, 12411], [23940, 12419.6], [23960, 12426.2], [24008, 12442], [24062, 12462], [24150, 12497.8], [24156.5, 12503], [24139.5, 12526], [24130, 12548.5], [24117, 12570.5], [24106, 12583], [24035, 12554], [23993, 12537.6], [23983, 12520], [23974, 12492], [23925, 12474], [23906, 12459]], C.PLAZA);
    // the warm pale paving round the lagoon and the water park
    g.paint([[24017, 12510], [24055, 12516], [24078, 12519], [24120, 12531], [24131, 12547], [24117, 12570.5], [24106, 12583], [24035, 12554], [23993, 12537.6], [24012, 12540]], C.KORDON);
    // the lawn behind the wall north of the long wing
    g.paint([[23975, 12495], [23988, 12499.5], [23983.5, 12507], [23972, 12503]], C.LAWN);
    g.paint([[23915.5, 12350.5], [23940, 12360.5], [23975, 12373], [24041.5, 12397.8], [24036, 12419], [24042, 12433], [24008, 12440], [23960, 12424], [23936, 12416], [23913, 12408], [23895, 12390], [23884, 12386], [23904, 12346.5]], C.PLAZA);
    // the service road between the two hotels and the drives of the car parks
    g.way([[23866, 12396], [23912, 12403], [23945, 12413], [24000, 12429.5], [24037, 12441]], 8.5, C.PAVERS);
    g.paint([[23855, 12449], [23875, 12398], [23915, 12408], [23927, 12413], [23909, 12460], [23903, 12461]], C.PAVERS);
    g.paint([[23875, 12398], [23884, 12386], [23904, 12346.5], [23916, 12351], [23939, 12360], [23932, 12378], [23918, 12388], [23914, 12402]], C.PAVERS);
    // SY's front lawn, its forecourt of grey stone
    g.paint([[23865, 12425.5], [23880, 12434], [23902, 12440.5], [23909.5, 12418], [23876, 12408]], C.LAWN);
    g.paint([[23926, 12413], [23910.5, 12458], [23904.5, 12456], [23920.5, 12411]], C.PAVERS);
    // Mercure's lawns by the restaurant, its garden beds
    for (const p of [quad([23973, 12380], 0, 11, 0, 5.5), quad([23969.5, 12390], 0, 12, 0, 6), quad([24019.5, 12394], 0, 8, 0, 16), [[23966, 12372], [24041, 12399], [24040, 12402], [23965, 12375]] as P[]]) g.paint(p, C.LAWN);
    // the river garden's planted edges, the path through the trees, the lawn beside the lagoon, the second block's beds
    g.paint(quad(RIVER, 0, 63, 0.2, 1.7), C.LAWN); g.paint(quad(RIVER, 0, 63, 11.6, 13.2), C.LAWN);
    g.paint([[23994, 12446], [24014, 12448], [24019, 12460], [24013, 12476], [24004, 12503], [23996.5, 12501], [24003, 12470]], C.LAWN);
    g.way([[24014, 12458], [24007, 12478], [24001, 12500], [23996, 12514]], 2.6, C.PLAZA);
    g.paint([[24030, 12502], [24056, 12509], [24058, 12516], [24046, 12513.5], [24030, 12508]], C.LAWN);
    g.paint([[24012, 12498], [24029, 12503.5], [24026, 12512], [24010, 12507]], C.LAWN);
    g.paint([[24062, 12463], [24118, 12485], [24116.5, 12488.5], [24060.5, 12467]], C.LAWN);
    g.way(arc([24046, 12528], 20, 70, 130, 8), 1.6, C.LAWN);
    // the yard behind the stage house
    g.paint([[23978.5, 12521], [23992, 12525.6], [23992, 12541], [23977.5, 12536]], C.LAWN);
  },
  shapes: hotels,
  tree: () => null,
};
