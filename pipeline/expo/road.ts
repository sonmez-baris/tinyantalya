// The way to Expo: the D400 along its southern fence with two footbridges over it, one from the tram's last stop, one built for COP31 beside the
// great car park; the interchange in the east under its palms, and the old arched bridge over the Aksu. Satellite of summer 2026, aerial photograph of November 2026.
import type { Kit } from "../build.ts";
import type { P } from "../geo.ts";
import { inside, thick } from "../grid.ts";
import { C, Wall } from "../shapes.ts";
import { here, left, rect, type Stage, unit } from "../kundu/resort.ts";

/** Footbridges: from the south to the north, where a tower stands between, and which way the stairs run down from either end. */
const BRIDGES: { a: P; b: P; mid?: P; stairs: [P, P] }[] = [
  { a: [9899, 13500], b: [9869, 13573], mid: [9883.4, 13538], stairs: [[-0.906, -0.423], [-0.906, -0.423]] },
  { a: [10006, 13555], b: [9978, 13612], stairs: [[0.906, 0.423], [-0.906, -0.423]] },
];
/** Paved ground on both sides of the bridges: where people wait for the shuttles. */
const SQUARES: P[][] = [
  [[9874, 13486], [9912, 13497], [9960, 13520], [10010, 13541], [10023, 13552], [10019, 13566], [9998, 13566], [9962, 13540], [9905, 13514], [9872, 13500]],
  [[9862, 13571], [9882, 13571], [9893, 13578], [9984, 13612], [9983, 13620], [9966, 13622], [9889, 13588], [9858, 13582]],
];
const ARCH: [P, P] = [[11466, 14253], [11573, 14283]];
/** The pale drive of concrete round the grounds, and how wide it is: along the highway, up the eastern side, and behind the tower. */
const DRIVE: [P[], number][] = [
  [[[9950, 13609], [10031, 13646], [10288, 13766], [10591, 13906], [10615, 13916], [10982, 14085]], 13],
  [[[10982, 14085], [11248, 14189], [11269, 14205], [11282, 14220], [11290, 14239], [11292, 14262], [11291, 14289], [11269, 14438], [11260, 14500], [11228, 14579], [11198, 14634], [11151, 14693], [11140, 14703]], 11],
  [[[10534, 14497], [10651, 14541], [10705, 14563]], 9],
];
/** The white horn by the north-eastern gate, from its tip to its mouth. */
const HORN: [P, P] = [[11162, 14729], [11149, 14757]];
/** Everything between the slip roads of the interchange. */
const JUNCTION: P[] = [[11030, 14062], [11330, 13870], [11352, 13880], [11445, 14090], [11470, 14206], [11415, 14250], [11330, 14330], [11300, 14400], [11268, 14200], [11150, 14145]];
/** Signs over the carriageways: where, and over which of them. */
const SIGNS: [number, number, 1 | -1][] = [[11196, 14128, -1], [11160, 14136, 1], [9770, 13462, -1], [10640, 13902, 1], [8890, 13092, -1]];
const ALONG: P = [0.906, 0.423];

export const inJunction = (x: number, y: number) => inside(JUNCTION, x, y);
const D400: P[] = [[8191, 12790], [9552, 13385], [10376, 13762], [11467, 14217], [13660, 15110]];
/** On the bare strips beside the highway? */
export const onVerge = (x: number, y: number) => D400.some((b, i) => { if (!i) return false; const a = D400[i - 1], u = unit(a, b), d = (x - a[0]) * u[0] + (y - a[1]) * u[1]; return d > 0 && d < Math.hypot(b[0] - a[0], b[1] - a[1]) && Math.abs((y - a[1]) * u[0] - (x - a[0]) * u[1]) < 50; });

export function roadGround(paint: Kit["paint"]) {
  const paved = (o: number) => o !== C.BALLAST && o !== C.RAIL && o !== C.TARMAC; for (const [l, w] of DRIVE) if (here(l)) for (const q of thick(l, w)) paint(q, C.CONCRETE, paved);
  const soft = (o: number) => o !== C.ASPHALT && o !== C.LINE && o !== C.TARMAC && o !== C.BALLAST && o !== C.RAIL;
  if (here(SQUARES[0], 300)) for (const p of SQUARES) paint(p, C.KORDON, soft);
}

export function roadShapes(s: Stage) {
  const { box, rod, prism, heightAt, on, plain, add, board, person, lamp } = s, white = plain(0xe9ebea, 0xf6f6f2);
  for (const { a, b, mid, stairs } of BRIDGES) {
    if (!here([a, b])) continue;
    const u = unit(a, b), long = Math.hypot(b[0] - a[0], b[1] - a[1]), c: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = left(u), z = Math.max(heightAt(...a), heightAt(...b)) + 6.4, at = (t: number, o = 0): P => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o];
    prism(rect(c, u, long, 4.4), z - 0.7, z, plain(0xb9bec1, 0xcfd3d4));
    for (const e of [-2.1, 2.1]) for (let t = 2; t < long; t += 4) box(...at(t, e), u, 4.05, 0.2, z, z + 1.3, white);
    for (const [end, down] of [[a, stairs[0]], [b, stairs[1]]] as const) {   // the lift in its white shaft, the stairs beside it
      const g = heightAt(...end); box(end[0], end[1], ALONG, 5, 5, g, z + 4.4, { wall: Wall.GLASS, wc: 0xe9ebea, rc: 0xf6f6f2, floor: 4 });
      for (let k = 0; k < 14; k++) { const d = 3 + k * 0.95; box(end[0] + down[0] * d, end[1] + down[1] * d, ALONG, 1, 3.4, g, z - ((z - g) * (k + 1)) / 14.5, plain(0xdfe1df, 0xeeefeb)); }
      for (const e of [-1.7, 1.7]) rod([end[0] + down[0] * 3 - down[1] * e, end[1] + down[1] * 3 + down[0] * e], z + 1, [end[0] + down[0] * 16 - down[1] * e, end[1] + down[1] * 16 + down[0] * e], g + 1.3, 0.09, 0x9aa1a5);
    }
    if (mid) { const g = heightAt(...mid); box(mid[0], mid[1], ALONG, 12, 4, g, z - 0.6, { wall: Wall.GLASS, wc: 0xe3e5e4, rc: 0xf6f6f2, floor: 6 }); box(mid[0], mid[1], ALONG, 5, 5, z, z + 4.2, { wall: Wall.GLASS, wc: 0xe9ebea, rc: 0xf6f6f2, floor: 4 }); board(mid[0] - 2, mid[1] - 2.8, z + 2.1, "EXPO", 1.5, 0xc8202f, 0xf6f6f2); }
    else for (const t of [long * 0.34, long * 0.66]) box(...at(t), u, 1.1, 2.6, heightAt(...at(t)), z - 0.6, plain(0xc9cccb));
    for (let k = 0; k < 6; k++) person(...at(4 + k * 9, (k % 3) - 1), 7300 + k);
  }
  for (const p of SQUARES) if (here(p)) for (const q of p) if (on(q)) lamp(q, 6);
  if (here(ARCH)) {   // concrete, painted white: a deck hung from two arches
    const [a, b] = ARCH, u = unit(a, b), n = left(u), long = Math.hypot(b[0] - a[0], b[1] - a[1]), z = Math.max(heightAt(...a), heightAt(...b)) + 1.6, at = (t: number, o = 0): P => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o], T0 = 26, T1 = 74, high = (t: number) => Math.sin((Math.PI * (t - T0)) / (T1 - T0)) * 6.4;
    prism(rect(at(long / 2), u, long, 5), z - 0.8, z, plain(0xd9d2c0, 0xe9e2d2));
    for (const e of [-2.4, 2.4]) {
      for (let t = 2; t < long; t += 4) if (t < T0 || t > T1) box(...at(t, e), u, 4.05, 0.3, z, z + 1, plain(0xf0ece2));
      for (let t = T0; t < T1; t += 3) { const q = at(t, e), w = at(t + 3, e); add({ k: "limb", from: [...q, z + 0.3 + high(t)], to: [...w, z + 0.3 + high(t + 3)], r0: 0.55, r1: 0.55, c: 0xf0ece2, dark: true }); if (t > T0) rod(q, z, q, z + high(t), 0.16, 0xe3ddcf); box(...at(t + 1.5, e), u, 3.05, 0.25, z, z + 0.8, plain(0xf0ece2)); }
    }
    for (const t of [T0, T1, 12, 90]) box(...at(t), u, 1.6, 5.4, heightAt(...at(t)) - 3, z - 0.7, plain(0xd6c48f));
  }
  if (on(HORN[0])) { const z = heightAt(...HORN[0]); add({ k: "limb", from: [...HORN[0], z + 0.9], to: [...HORN[1], z + 6.2], r0: 0.7, r1: 5.6, c: 0xf4f3ee, dark: true }); }
  for (const [x, y, side] of SIGNS) if (on([x, y])) {   // a mast beside the road, an arm over it, blue and green boards
    const z = heightAt(x, y), n: P = [-ALONG[1] * side, ALONG[0] * side], end: P = [x - n[0] * 13, y - n[1] * 13]; rod([x, y], z, [x, y], z + 7.8, 0.28, 0x9aa1a5); rod([x, y], z + 7.2, end, z + 7.2, 0.2, 0x9aa1a5); rod([x, y], z + 6, end, z + 6, 0.16, 0x9aa1a5);
    for (const [k, colour] of [[4.5, 0x1f5fa8], [9.6, 0x2f7f4f]] as const) box(x - n[0] * k, y - n[1] * k, n, 4.4, 0.25, z + 5.2, z + 8, plain(colour));
  }
}
