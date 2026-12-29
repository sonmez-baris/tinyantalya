// Kempinski Hotel The Dome Belek: a palace of ivory stone in the Seljuk manner (pointed arches, two lead domes, terracotta hip roofs) with
// its arcaded courts, the great mosaic pool, the timber villas round a golf green, clay courts, gardens, a white beach restaurant and a
// pier with cross-wise cabins. Plan measured off satellite images of autumn 2026; looks from the hotel's and tour operators' photographs.
//
// The hotel stands square to its shore, not to our grid, so everything here is in its own metres: u along the shore (east-north-east),
// v inland. Tall things lean in the satellite picture by almost half their height in u and in v: feet are where the walls meet the ground.
import type { P } from "../geo.ts";
import { disc, hash, inside } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex } from "../shapes.ts";
import { curve, left, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const CO = Math.cos((32.5 * Math.PI) / 180), SI = Math.sin((32.5 * Math.PI) / 180), U: P = [CO, SI], V: P = [-SI, CO];
const at = (u: number, v: number): P => [23900 + u * CO - v * SI, 10600 + u * SI + v * CO];
const uv = (x: number, y: number): P => [(x - 23900) * CO + (y - 10600) * SI, -(x - 23900) * SI + (y - 10600) * CO];
/** A rectangle of the hotel's own, and any outline written in its metres. */
const box4 = (u0: number, u1: number, v0: number, v1: number): P[] => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const poly = (...q: number[]): P[] => Array.from({ length: q.length / 2 }, (_, i) => at(q[i * 2], q[i * 2 + 1]));

const IVORY = 0xf1e7d2, PALE = 0xfbf5e6, STONE = 0xd9c8a8, BROWN = 0x93503a, TILE = 0xae6a55, LEAD = 0x7d808c, GLASS = 0x3d4b58, DARK = 0x4a3a34,
  WHITE = 0xf8f7f3, TIMBER = 0xae7447, SHINGLE = 0x856457, WOOD = 0x7a5238, WARM = 0xffd48a;
/** Levels of the terraces: the pools and the palace's sea side, its courts and entrance behind it, the villas round the green. */
const SEA_FLOOR = 5.6, COURT_FLOOR = 8, VILLA_FLOOR = 9.8, EAST_FLOOR = 5.4;

// ---- water ---------------------------------------------------------------------------------------------------------------------------------
/** The three basins of the great pool, west to east, and the stepped channel that comes down to it from the palace. */
const WEST_POOL = poly(22.9, 5.2, 37.4, 5.2, 37.6, -8, 38.3, -9.5, 37.5, -17, 37.8, -35, 23.3, -35, 23.2, -17, 20, -15.7, 17.5, -17, 16, -19.5, 17.5, -23.5, 18.8, -29, 17.5, -31.5, 12, -32.3, 6.5, -29.5, 3.5, -27, 1.8, -24, 1.3, -20, 1.3, -15, 3.3, -10, 9.3, -9.5, 9.3, -6, 6.8, -5.5, 6.8, -3.5, 8.5, -0.5, 11, 1, 13.5, 1, 16, -0.5, 17.5, -3, 17.8, -5.5, 15.5, -6, 15.5, -8.5, 21, -9, 22.8, -7);
const MIDDLE_POOL = poly(41.3, -8, 45, -3, 47, -2.3, 50.5, -4.5, 53.5, -10, 56, -12.5, 57.5, -15, 57.5, -19.5, 53, -21, 52, -23, 52.5, -26, 50, -30, 49.5, -32.7, 43.5, -33, 43, -30, 45, -28, 45, -27, 42, -26.5, 42, -25, 44.5, -24, 42, -23, 41.5, -20, 42.3, -17.5, 42, -15, 40.8, -9);
const EAST_POOL = poly(75.8, 8.3, 78.8, 8.3, 78.8, 2.5, 82, 2.5, 82, 0.5, 84, 0.3, 84, -3.5, 82.3, -4.3, 82.3, -5.5, 84.5, -5.5, 85, -7.5, 87, -8.5, 87.5, -11, 89, -16.5, 90.8, -17.3, 90.8, -19.5, 85.5, -20.5, 83.5, -22.5, 82, -26, 80.5, -28.5, 74.5, -32.5, 71, -33.3, 68.5, -32.5, 67.3, -30, 66.8, -26, 67.5, -23, 69.5, -20, 72, -17, 72, -14.5, 70, -13.5, 67.5, -14.5, 63, -19.5, 58, -20, 57.5, -15, 58, -13, 61, -12.5, 62.5, -10.5, 63, -7, 62.3, -4.5, 63.5, -3, 66, -2.3, 69, -3.8, 71.5, -3, 74.8, 0, 75.5, 3);
const CHANNEL = box4(26.4, 33.6, 6.2, 17);
const KIDS = curve([at(87.2, -22.6), at(90.2, -25), at(89.6, -28.6), at(86, -29.6), at(84.2, -26.5), at(84.8, -23.6)], 4);
/** The children's oval pool in the eastern palm garden. */
const OVAL = disc(0, 0, 1, 26).map(([a, b]) => at(134.6 + a * 4.6, -36 + b * 7));
/** The lagoon that runs along the villas' fronts, under their terraces. */
const CANAL = poly(28, 251.5, 31.5, 249, 32.2, 243, 36.2, 234.2, 34.5, 224, 32.3, 213.4, 36.5, 205.5, 34.3, 199, 40.3, 193.3, 45.6, 191.2, 57, 189.6, 63, 186, 70, 184.8, 80.6, 188.3, 86, 185.5, 98, 189, 100.2, 192.5, 99.5, 199.5, 101.6, 203.7, 101.2, 209.4, 99.8, 213.6, 101.9, 216.4, 101.2, 220.6, 103.3, 224.1, 102.6, 229.7, 108.9, 235.3, 113.1, 234.6,
  113, 228, 110, 222, 110, 172, 105, 176, 100, 176.5, 41, 176.5, 34, 176, 29, 181, 27, 188, 24, 195, 22.5, 207, 24, 216, 24, 231, 24.5, 244, 23, 249);

/** The mosaic of the pool floors: dark squares on the pale water, as a chequer in the hotel's own lines. */
function mosaic(paint: (p: P[], c: number, only?: (o: number) => boolean) => void, pool: P[]) {
  const q = pool.map(p => uv(...p)), us = q.map(p => p[0]), vs = q.map(p => p[1]);
  for (let u = Math.floor(Math.min(...us)); u < Math.max(...us); u += 0.95) for (let v = Math.floor(Math.min(...vs)), k = 0; v < Math.max(...vs); v += 0.95, k++) {
    if ((Math.round((u - Math.floor(Math.min(...us))) / 0.95) + k) & 1) continue;
    paint(box4(u, u + 0.95, v, v + 0.95), C.COBALT, o => o === C.WATER);
  }
}

// ---- what a wall shows ----------------------------------------------------------------------------------------------------------------------
/** The face of a wall from a to b (the hotel's metres), open air on its right: thin things fixed to it, at `t` metres along, heights above `z`. */
function face(s: Stage, a: P, b: P, z: number) {
  const p = at(...a), q = at(...b), d = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P = [d[1], -d[0]];
  const put = (t: number, w: number, z0: number, z1: number, c: number, out = 0.1, neon?: number) => s.box(p[0] + d[0] * t + n[0] * out, p[1] + d[1] * t + n[1] * out, d, w, 0.14, z + z0, z + z1, s.plain(c, c, { airy: true, neon }));
  /** A pointed arch: straight up to the spring, then two curves to the apex. */
  const arch = (t: number, w: number, z0: number, spring: number, apex: number, c: number, out = 0.1, neon?: number) => {
    put(t, w, z0, spring, c, out, neon);
    const h = (apex - spring) / 4;
    [0.95, 0.82, 0.6, 0.3].forEach((m, k) => put(t, w * m, spring + h * k, spring + h * (k + 1), c, out, neon));
  };
  return { len, put, arch };
}
const lamplit = (k: number, share: number) => (hash(k, 3301) < share ? WARM : undefined);

/** The palace's storeys, 17 m to the eaves: a tall arcade, a floor of small windows, two floors behind one row of pointed arches with brown
 * stone between them. `ends`: the end bays are stacks of square balconies under little tiled hoods. */
function front(s: Stage, a: P, b: P, ends = false, seed = 0) {
  const f = face(s, a, b, SEA_FLOOR), n = Math.max(1, Math.round(f.len / 4.3)), bw = f.len / n;
  for (const z of [1.3, 2.6, 3.9]) f.put(f.len / 2, f.len, z, z + 0.14, STONE, 0.04);
  f.put(f.len / 2, f.len, 4.9, 5.25, STONE, 0.12); f.put(f.len / 2, f.len, 8.25, 8.6, BROWN, 0.12);
  f.put(f.len / 2, f.len, 15.95, 16.2, STONE, 0.14, 0x6a4c22); f.put(f.len / 2, f.len, 16.5, 17, PALE, 0.22);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * bw, k = seed * 97 + i, w = Math.min(3.3, bw - 0.8);
    f.arch(t, w, 0, 2.9, 4.5, PALE, 0.06, 0x8a6428); f.arch(t, w - 0.7, 0, 2.7, 4.1, DARK, 0.12, lamplit(k, 0.85));
    for (const e of [-0.9, 0.9]) { f.put(t + e, 1.25, 5.9, 7.7, PALE, 0.08); f.put(t + e, 0.85, 6.1, 7.5, GLASS, 0.14, lamplit(k * 7 + (e > 0 ? 1 : 0), 0.35)); }
    if (ends && (i === 0 || i === n - 1)) {
      for (const z of [8.8, 12.2]) { f.put(t, 2.1, z, z + 2.5, GLASS, 0.1, lamplit(k + z, 0.5)); f.put(t, 2.7, z - 0.25, z, PALE, 0.5); f.put(t, 2.7, z, z + 1, DARK, 0.62); }
      f.put(t, 3, 14.95, 15.3, TILE, 0.7); f.put(t, 2.3, 15.3, 15.55, TILE, 0.4);
    } else {
      f.arch(t, w + 0.5, 8.6, 13, 15.75, PALE, 0.06); f.arch(t, w - 0.1, 8.75, 12.9, 15.3, GLASS, 0.11, lamplit(k + 11, 0.55));
      f.put(t, 0.28, 8.75, 14.6, PALE, 0.16); f.put(t, w, 11.75, 12.15, PALE, 0.17); f.put(t, w, 9.55, 9.75, DARK, 0.2);
    }
  }
  for (let i = 0; i <= n; i++) { const t = Math.min(f.len - 0.45, Math.max(0.45, i * bw)); f.put(t, Math.min(0.95, bw - 3.1), 8.6, 11.75, BROWN, 0.09); f.put(t, 0.4, 0.3, 1.8, STONE, 0.1, 0xffb850); f.put(t, 0.35, 8.65, 9.25, 0xe8d4a8, 0.2, 0xffc468); }
  if (ends) for (const t of [0.2, f.len - 0.2]) f.put(t, 0.4, 0, 16.5, PALE, 0.18);
}

/** Plain storeys of windows on a wall that looks into a court or onto the side. */
function windows(s: Stage, a: P, b: P, z: number, rows: [number, number][], bay = 3.4, w = 1.3, seed = 1) {
  const f = face(s, a, b, z), n = Math.max(1, Math.round(f.len / bay));
  for (let i = 0; i < n; i++) for (const [j, [z0, z1]] of rows.entries()) { const t = ((i + 0.5) * f.len) / n; f.arch(t, w + 0.4, z0 - 0.15, z1 - 0.5, z1 + 0.35, PALE, 0.06); f.arch(t, w, z0, z1 - 0.55, z1 + 0.1, GLASS, 0.11, lamplit(seed * 53 + i * 7 + j, 0.4)); }
}

/** A row of pointed arches along a wall, lit from within at night. */
function arcade(s: Stage, a: P, b: P, z: number, bay: number, spring: number, apex: number, seed = 0) {
  const f = face(s, a, b, z), n = Math.max(1, Math.round(f.len / bay));
  for (let i = 0; i < n; i++) { const t = ((i + 0.5) * f.len) / n, w = f.len / n - 0.9; f.arch(t, w + 0.45, 0, spring, apex + 0.3, PALE, 0.06); f.arch(t, w, 0, spring - 0.1, apex, DARK, 0.11, lamplit(seed + i, 0.85)); }
}

/** A wing under its own hip roof of tiles. */
function wing(s: Stage, u0: number, u1: number, v0: number, v1: number, eaves: number, z = SEA_FLOOR, slope = 0.36) {
  s.prism(box4(u0, u1, v0, v1), z - 1, z + eaves, { wc: IVORY, rc: TILE, roof: Roof.HIP, slope });
}
/** A flat roof with a pale parapet. */
function flat(s: Stage, p: P[], b: number, t: number, rc = 0xd9d2c2, wc = IVORY) { s.prism(p, b, t, { wc, rc, roof: Roof.FLAT }); }
/** The little stone domes that line the arcades' roofs. */
function cupola(s: Stage, u: number, v: number, z: number, r = 1.25) {
  s.turn(...at(u, v), [[z, r * 1.12], [z + 0.3, r * 1.08], [z + 0.3 + r * 0.45, r * 0.9], [z + 0.3 + r * 0.75, r * 0.55], [z + 0.3 + r * 0.9, 0.12]], 0x9b9a9c, Tex.LEAD);
}
/** A great dome of lead on a square drum, with its finial. */
function great(s: Stage, u: number, v: number) {
  const z = SEA_FLOOR, [x, y] = at(u, v);
  flat(s, box4(u - 5.6, u + 5.6, v - 5.6, v + 5.6), z - 1, z + 19.8, 0xb9b4aa);
  for (const [a, b] of [[[u - 5.6, v - 5.6], [u + 5.6, v - 5.6]], [[u - 5.6, v + 5.6], [u - 5.6, v - 5.6]]] as [P, P][]) { const f = face(s, a, b, z); f.put(f.len / 2, f.len, 19, 19.5, PALE, 0.2); }
  s.turn(x, y, [[z + 19.8, 5.3], [z + 21.4, 5.3]], STONE);
  for (let k = 0; k < 8; k++) { const a = k * 0.785; s.box(x + Math.cos(a) * 5.35, y + Math.sin(a) * 5.35, [-Math.sin(a), Math.cos(a)], 0.7, 0.2, z + 20, z + 20.6, s.plain(0xf0e0b8, 0xf0e0b8, { airy: true, neon: 0xffc050 })); }
  s.turn(x, y, [[z + 21.4, 5.25], [z + 22.8, 5.05], [z + 24.1, 4.45], [z + 25.2, 3.45], [z + 26, 2.2], [z + 26.5, 0.9], [z + 26.7, 0.2]], LEAD, Tex.LEAD);
  s.turn(x, y, [[z + 26.6, 0.45], [z + 27.3, 0.16], [z + 29.2, 0.07]], 0xd8b45a);
}
/** A square pavilion that stands above the roofs, a small hip on it. */
function turret(s: Stage, u0: number, u1: number, v0: number, v1: number) {
  wing(s, u0, u1, v0, v1, 20.5, SEA_FLOOR, 0.5);
  windows(s, [u0, v0], [u1, v0], SEA_FLOOR, [[17.6, 19.4]], 2.8, 1, 9);
  windows(s, [u0, v1], [u0, v0], SEA_FLOOR, [[17.6, 19.4]], 2.8, 1, 10);
}

// ---- the palace ----------------------------------------------------------------------------------------------------------------------------
function palace(s: Stage) {
  const z = SEA_FLOOR;
  // the western block round its court, the middle one, the eastern one with the pavilion towards the sea
  wing(s, 3.4, 19.8, 40.6, 74.4, 17); wing(s, 6.7, 52.6, 27.7, 45, 17); wing(s, 46.5, 57.3, 40, 66, 17);
  wing(s, 57, 99, 61, 74.6, 17.2); wing(s, 62.7, 91.5, 46.8, 70, 17.4);
  wing(s, 111, 124.6, 30, 73.4, 17); wing(s, 99, 124.6, 25.4, 45.6, 17);
  turret(s, 43.8, 53.8, 64.6, 74.6); turret(s, 102.4, 112.4, 64.6, 75);
  flat(s, box4(91, 111.4, 45, 66), z - 1, z + 17); flat(s, box4(96, 103, 62, 74), z - 1, z + 17);
  great(s, 54.6, 52.8); great(s, 102.6, 52.6);
  // the sides towards the sea and the west
  front(s, [8, 27.7], [52.6, 27.7], false, 1);
  front(s, [62.7, 46.8], [91.5, 46.8], false, 2);
  front(s, [99, 25.4], [124.6, 25.4], true, 3);
  front(s, [6.7, 45], [6.7, 27.7], true, 4);
  front(s, [3.4, 74.4], [3.4, 45], false, 5);
  front(s, [99, 45.6], [99, 25.4], false, 6);
  windows(s, [62.7, 61], [62.7, 46.8], z, [[5.8, 7.6], [9.2, 11.2], [12.6, 14.8]], 3.4, 1.3, 7);
  // the glazed stairwell that stands between the western block and the middle one, the dome over it
  flat(s, box4(52.6, 62.7, 43.6, 62), z - 1, z + 19.8, 0xc4bcae);
  { const f = face(s, [53.4, 43.6], [60.8, 43.6], z); f.put(f.len / 2, f.len, 0, 18.4, 0x2f4a5c, 0.1, 0x9fc4d8); for (let k = 0; k <= 4; k++) f.put((k * f.len) / 4, 0.18, 0, 18.4, 0x8fa4ae, 0.18); for (let h = 3.4; h < 19; h += 3.4) f.put(f.len / 2, f.len, h, h + 0.25, 0x8fa4ae, 0.2); f.put(f.len / 2, f.len + 0.6, 18.4, 19, PALE, 0.25); }

  // the western court: its walls, the atrium's roof with a lantern of glass and iron in the middle
  windows(s, [19.8, 66.2], [46.5, 66.2], z, [[6.2, 8], [9.4, 11.4]], 3.3, 1.4, 11);
  windows(s, [46.5, 66], [46.5, 45], z, [[6.2, 8], [9.4, 11.4], [12.8, 15.2]], 3, 1.4, 12);
  flat(s, box4(19.6, 46.6, 44.8, 66.4), z - 1, z + 4.6, 0xd8ccb4);
  { const [x, y] = at(31.5, 57.5), b = z + 5.4;
    s.turn(x, y, [[z + 4.6, 6.6], [b, 6.6]], STONE); s.turn(x, y, [[b, 6.2], [b + 1.3, 5.4], [b + 2.2, 3.8], [b + 2.7, 1.8]], 0x52626c, Tex.LEAD); s.turn(x, y, [[b + 2.7, 1.8], [b + 3.6, 1.6], [b + 4, 0.2]], 0x8a98a0, Tex.LEAD);
    for (let k = 0; k < 16; k++) { const a = k * 0.3927; s.rod([x + Math.cos(a) * 6.3, y + Math.sin(a) * 6.3], b, [x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8], b + 2.75, 0.1, 0xc9c4b8); } }
  for (const [u, v] of [[23, 46.5], [27, 46.5], [39, 46.5], [43, 46.5], [23, 50], [43, 62]]) s.bush(...at(u, v), 0.9, u + v, z + 4.6);
  // the gallery of little domes on its north side
  flat(s, box4(19.6, 45, 66, 72), z - 1, z + 12, 0xc4bcae);
  for (let k = 0; k < 7; k++) cupola(s, 22.4 + k * 3.4, 68.4, z + 12, 1.15);
  windows(s, [19.6, 72], [19.6, 66.4], z, [[7, 9.6]], 2.8, 1.2, 13);

  // the portal of carved honey-coloured stone on the entrance side, taller than the roofs
  s.prism(box4(26.4, 37, 70.4, 74.4), z - 1, z + 20, { wc: 0xe4c988, rc: 0xe8dcc0, neon: 0xa8781c });
  { const f = face(s, [26.4, 70.4], [37, 70.4], z); f.put(f.len / 2, f.len, 19.2, 19.8, 0xf6dfa0, 0.2, 0xffc85a); f.put(f.len / 2, f.len - 1.4, 17.4, 17.8, 0xc99c50, 0.16); for (const t of [0.6, f.len - 0.6]) f.put(t, 0.7, 12, 19.2, 0xc99c50, 0.14); }
  { const f = face(s, [26.4, 74.4], [26.4, 70.4], z); f.put(f.len / 2, f.len, 19.2, 19.8, 0xf6dfa0, 0.2, 0xffc85a); f.arch(f.len / 2, 2.2, 12.5, 16, 18, 0xc99c50, 0.14); }
  for (const u of [29.4, 34]) cupola(s, u, 72.4, z + 20, 1.2);

  // the middle court behind the gallery: paving, palms, tables under parasols
  for (const [u, v] of [[66, 41], [70.5, 33], [77, 40], [84.5, 34], [92, 42], [95, 33], [68, 45], [88, 45]]) s.palm(at(u, v), 6.5 + hash(u, 3310) * 2, u * 7 + v, 2.4);
  for (let u = 64; u < 98; u += 5) for (const v of [31, 37, 43]) { const q = at(u + hash(u, v, 3311) * 1.6, v + hash(u, v, 3312)); if (hash(u, v, 3313) < 0.7) s.table(q, PALE, u + v, WOOD); if (hash(u, v, 3314) < 0.3) s.parasol(q, pick([0x6d5a48, 0xf2ece0], hash(u, v, 3315)), 1.5); }
  s.fountain(at(80, 37), 1.6);
  // white awnings over the sofas under the middle block
  for (const u of [73.5, 81.5, 89.5]) { for (const e of [-2.4, 2.4]) s.rod(at(u + e, 42.4), z, at(u + e, 42.4), z + 3, 0.11, WHITE); s.prism(box4(u - 2.8, u + 2.8, 42.2, 45.8), z + 3, z + 3.2, { wc: WHITE, rc: WHITE, roof: Roof.TENT, slope: 0.25 }); }

  // the gallery of great arches that closes that court towards the pool, a terrace on its roof
  { const Z = z + 9, n = 9, step = (99 - 57.3) / n;
    for (let i = 0; i <= n; i++) { const u = 57.3 + i * step; for (const v of [23.4, 27.6]) flat(s, box4(u - 0.6, u + 0.6, v - 0.6, v + 0.6), z - 0.5, z + 7, PALE, IVORY); }
    for (let i = 0; i < n; i++) { const u = 57.3 + i * step;
      for (const [e, w, h] of [[0.6, 0.45, 4.6], [1.05, 0.5, 5.6], [1.55, 0.55, 6.3]]) for (const q of [u + e, u + step - e]) s.box(...at(q, 23.4), U, w + 0.05, 1.2, z + h, z + 7, s.plain(IVORY, PALE, { airy: true }));
      s.box(...at(u + step / 2, 23.4), U, 0.5, 1.2, z + 6.8, z + 7, s.plain(IVORY, PALE, { airy: true })); }
    flat(s, box4(56.8, 99.4, 22.8, 28.2), z + 6.9, Z, 0xe6d8c0);
    const f = face(s, [56.8, 22.8], [99.4, 22.8], z); f.put(f.len / 2, f.len, 7.3, 7.6, BROWN, 0.1); f.put(f.len / 2, f.len, 9.6, 10.1, PALE, 0.06);
    for (let t = 1.5; t < f.len; t += 3) f.put(t, 0.9, 7.9, 8.7, GLASS, 0.1, lamplit(t * 3, 0.5));
    for (let i = 0; i <= n; i++) s.box(...at(57.3 + i * step, 22.75), U, 0.7, 0.14, z + 0.2, z + 4.4, s.plain(0xf6ead0, 0xf6ead0, { airy: true, neon: 0xb88838 }));
    for (let i = 0; i < n; i++) f.put((i + 0.5) * step + 0.5, 0.5, 6.5, 7.2, 0xffe3a8, 0.16, 0xffc060);
    for (let u = 59; u < 98; u += 3.6) s.bush(...at(u, 25.5), 0.7, u, Z); }

  // the low terrace before the western block: one storey of arches towards the pool, the water stair between its halves
  for (const [u0, u1] of [[1, 26.4], [33.6, 57]]) {
    flat(s, box4(u0, u1, 15, 28), z - 1, z + 4.4, 0xe9d8c2);
    arcade(s, [u0, 15], [u1, 15], z, 3.6, 2.2, 3.6, u0);
    const f = face(s, [u0, 15], [u1, 15], z); f.put(f.len / 2, f.len, 4.3, 4.7, PALE, 0.15); f.put(f.len / 2, f.len, 5.3, 5.45, DARK, 0.05);
    for (let t = 0.4; t < f.len; t += 2) f.put(t, 0.16, 4.7, 5.3, DARK, 0.05);
    for (let u = u0 + 3; u < u1 - 2; u += 4.4) { s.box(...at(u, 20.5), U, 2, 0.8, z + 4.4, z + 4.8, s.plain(STONE, WHITE)); s.box(...at(u + 1.2, 24), U, 1.4, 1.4, z + 4.4, z + 5.1, s.plain(0x8a6a50, 0x6b5038)); }
  }
  arcade(s, [1, 28], [1, 15], z, 3.2, 2.2, 3.6, 90);
  for (let k = 0; k < 7; k++) { const v = 24 - k * 1.55, h = z + 4.2 - k * 0.68; flat(s, box4(27.4, 32.6, v - 1.55, v), z - 1, h, 0x57c4da, PALE); for (const u of [26.8, 33.2]) flat(s, box4(u - 0.45, u + 0.45, v - 1.55, v), z - 1, h + 0.7, PALE, IVORY); }

  // the platform on the east: a sunken court, the long pergola of dark timber at its brim, a striped wall down to the gardens
  for (const [u0, u1, v0, v1] of [[92, 102.5, -8, 25.4], [119, 128, -8, 25.4], [102.5, 119, -8, 3], [102.5, 119, 19, 25.4]]) flat(s, box4(u0, u1, v0, v1), z - 1, z + 4.2, 0xead9c3);
  { const f = face(s, [92, -8], [128, -8], z), g = face(s, [92, 25], [92, -8], z);
    for (const w of [f, g]) { for (const h of [0.9, 2, 3.1]) w.put(w.len / 2, w.len, h, h + 0.35, BROWN, 0.08); w.put(w.len / 2, w.len, 4.1, 4.5, PALE, 0.15); }
    for (let t = 3; t < f.len - 2; t += 6) f.arch(t, 1.6, 0, 1.6, 2.6, DARK, 0.14, lamplit(t, 0.7)); }
  for (const [a, b] of [[[102.5, 19], [119, 19]], [[119, 19], [119, 3]]] as [P, P][]) arcade(s, a, b, z, 3.2, 2.2, 3.4, 130);
  s.slats(box4(103, 118.5, 3.5, 11), 3.2, 0x6a5444, 1.1);
  for (const u of [106, 110.5, 115]) { s.palm(at(u, 15), 5, u * 3, 2); s.table(at(u, 7), PALE, u, WOOD); }
  s.slats(box4(93, 126, -8.5, 2.4), 7, 0x6e5a4a, 1.15);
  for (let u = 95; u < 126; u += 3.6) for (const v of [-5.5, -0.5]) s.table(at(u, v), PALE, u, WOOD);
  for (let u = 95; u < 126; u += 5) { s.box(...at(u, 22.5), U, 2.4, 0.9, z + 4.2, z + 4.7, s.plain(STONE, WHITE)); }
  // the wall along the courts, a long striped rampart
  flat(s, box4(125.4, 127.4, 25.4, 104), z - 1, z + 3.6, 0xe6dccb);
  { const f = face(s, [125.4, 104], [125.4, 73.4], z); for (const h of [0.8, 1.9, 3]) f.put(f.len / 2, f.len, h, h + 0.3, STONE, 0.06); }
}

// ---- the entrance side -------------------------------------------------------------------------------------------------------------------------
function entrance(s: Stage) {
  const z = COURT_FLOOR;
  // the pool court before the portal: an arcade with little domes down either side, a gatehouse of arches at its far end
  for (const [u0, u1, v0, v1] of [[18, 23.8, 74, 110], [39.4, 44.8, 78, 110]]) {
    flat(s, box4(u0, u1, v0, v1), z - 1, z + 5.6, 0xd6cdbb);
    for (let v = v0 + 6.5; v < v1 - 1; v += 4.1) cupola(s, (u0 + u1) / 2, v, z + 5.6, 1.35);
    arcade(s, [u0, v1], [u0, v0], z, 4.1, 2.8, 4.6, v0);
  }
  flat(s, box4(23.8, 39.4, 104.5, 109.6), z + 4.8, z + 6.4, 0xd6cdbb);
  for (const u of [24.6, 27.8, 35.2, 38.6]) flat(s, box4(u - 0.55, u + 0.55, 104.5, 105.7), z - 0.5, z + 4.8, PALE, IVORY);
  for (const u of [26.2, 36.9]) cupola(s, u, 107, z + 6.4, 1.3);
  { const f = face(s, [23.8, 104.5], [39.4, 104.5], z); for (const e of [-1, 1]) for (const [d, h] of [[0.6, 4], [1.5, 4.4]]) f.put(f.len / 2 + e * (4.4 - d), 0.9, h, 4.9, IVORY, 0); f.put(f.len / 2, f.len, 6.2, 6.6, PALE, 0.15); }
  for (const u of [26.3, 36.8]) for (let v = 81; v < 103; v += 5.4) { s.turn(...at(u, v), [[z, 0.55], [z + 0.7, 0.62]], WHITE); s.bush(...at(u, v), 0.75, u * v, z + 0.7); s.turn(...at(u - (u < 31 ? 1 : -1), v + 2.7), [[z, 0.14], [z + 0.5, 0.18]], 0xffe6b0); }

  // the domed kiosk beside it
  flat(s, box4(4.8, 15.8, 88.4, 99.8), z - 1.5, z + 6.6, 0xc6bdae);
  arcade(s, [4.8, 88.4], [15.8, 88.4], z, 3.6, 2.6, 4.4, 40); arcade(s, [4.8, 99.8], [4.8, 88.4], z, 3.8, 2.6, 4.4, 45);
  s.turn(...at(10.3, 94.1), [[z + 6.6, 3.9], [z + 7.5, 3.9], [z + 8.6, 3.5], [z + 9.6, 2.6], [z + 10.2, 1.4], [z + 10.5, 0.2]], LEAD, Tex.LEAD);
  s.turn(...at(10.3, 94.1), [[z + 10.4, 0.25], [z + 11.8, 0.07]], 0xd8b45a);

  // the square house of the conference halls: four wings under one tiled ring round a flat-roofed middle
  wing(s, 9.6, 49.6, 109.2, 122, 12, z, 0.42); wing(s, 9.6, 49.6, 133.8, 143.8, 12, z, 0.42); wing(s, 9.6, 23, 109.2, 143.8, 12, z, 0.42); wing(s, 39.6, 49.6, 109.2, 143.8, 12, z, 0.42);
  flat(s, box4(22.6, 40, 121, 134.8), z + 9, z + 11.6, 0xb7a592);
  windows(s, [9.6, 109.2], [23.8, 109.2], z, [[7, 10]], 3.6, 1.8, 21); windows(s, [39.4, 109.2], [49.6, 109.2], z, [[7, 10]], 3.4, 1.8, 22);
  windows(s, [23.8, 109.2], [39.4, 109.2], z, [[7.2, 9.6]], 3.1, 1.6, 23);
  windows(s, [9.6, 143.8], [9.6, 109.2], z, [[6.6, 9.8]], 4.3, 2, 24);
  for (const [a, b] of [[[9.6, 109.2], [49.6, 109.2]], [[9.6, 143.8], [9.6, 109.2]]] as [P, P][]) { const f = face(s, a, b, z); f.put(f.len / 2, f.len, 11.3, 11.9, PALE, 0.2); f.put(f.len / 2, f.len, 5.9, 6.2, BROWN, 0.08); }
  // the low galleries with little domes along its two sides
  for (const [u0, u1, v0, v1] of [[6.6, 10, 112.5, 142], [49.2, 53, 113, 140]]) { flat(s, box4(u0, u1, v0, v1), z - 1, z + 5.4, 0xcfc4b2); for (let k = 0; k < 5; k++) cupola(s, (u0 + u1) / 2, 121 + k * 4.3, z + 5.4, 1.3); }
  arcade(s, [6.6, 142], [6.6, 112.5], z, 4.2, 2.6, 4.4, 60);

  // the eastern court house: a ring of white arcade under rows of little domes, a tiled house in its midst
  const Z = COURT_FLOOR - 0.4;
  for (const [u0, u1, v0, v1] of [[104.6, 109.2, 79, 132], [121.4, 126, 76, 132], [104.6, 126, 127.4, 132]]) flat(s, box4(u0, u1, v0, v1), Z - 1, Z + 6, 0xcfc6b4, PALE);
  for (let v = 82; v < 129; v += 4.2) for (const u of [106.9, 123.7]) cupola(s, u, v, Z + 6, 1.3);
  for (let u = 106.9; u < 124; u += 4.2) cupola(s, u, 129.7, Z + 6, 1.3);
  arcade(s, [104.6, 132], [104.6, 79], Z, 4.2, 2.8, 4.8, 70); arcade(s, [104.6, 79], [109.2, 79], Z, 4.4, 2.8, 4.8, 80); arcade(s, [109.2, 127.4], [121.4, 127.4], Z, 4.1, 2.6, 4.4, 83);
  wing(s, 108.4, 121.8, 86.6, 111.4, 8.2, Z, 0.42);
  windows(s, [108.4, 86.6], [121.8, 86.6], Z, [[1, 3.6], [4.8, 7]], 3.3, 1.5, 31); windows(s, [108.4, 111.4], [108.4, 86.6], Z, [[1, 3.6], [4.8, 7]], 3.6, 1.5, 32);
  s.prism(box4(111.6, 119, 121, 127), Z - 1, Z + 3.2, { wc: IVORY, rc: 0xd9b79a, roof: Roof.HIP, slope: 0.2 });
}

// ---- the villas ----------------------------------------------------------------------------------------------------------------------------
/** A timber house with a steep roof, its glass gable to the water: `u`, `v` the middle of its front, (du, dv) the way it looks, `l` long. */
function villa(s: Stage, u: number, v: number, du: number, dv: number, l: number, seed: number) {
  const F = at(u, v), d: P = [du * CO - dv * SI, du * SI + dv * CO], n = left(d), B: P = [F[0] - d[0] * l, F[1] - d[1] * l], z = VILLA_FLOOR, w = 2.75, ridge = z + 6.2, slope = 3.7 / w;
  const tone = pick([SHINGLE, 0x80665a, 0x8b7060, 0x786055], hash(seed, 3320));
  const off = (p: P, e: number, f = 0): P => [p[0] + n[0] * e + d[0] * f, p[1] + n[1] * e + d[1] * f];
  for (const e of [1, -1]) {
    const gx = -e * slope * n[0], gy = -e * slope * n[1];
    s.prism(e > 0 ? [B, F, off(F, w), off(B, w)] : [off(B, -w), off(F, -w), F, B], z - 0.4, ridge, { wc: TIMBER, rc: tone, roof: Roof.SEAM, plane: [gx, gy, ridge - gx * B[0] - gy * B[1]] });
  }
  s.rod(B, ridge + 0.1, F, ridge + 0.1, 0.16, 0x5e4434);
  s.box(...off(B, 0, l * 0.42), d, 0.9, 0.9, z + 4.6, ridge + 0.5, s.plain(0x3f3a38, 0x2e2a28));
  // the gable that faces us is the glass one or the back one with its door
  const front = -d[1] > 0.05, G = front ? F : B, o = front ? 0.12 : -0.12, pane = (e: number, w2: number, z0: number, z1: number, c: number, neon?: number) => s.box(...off(G, e, o), n, w2, 0.14, z + z0, z + z1, s.plain(c, c, { airy: true, neon }));
  if (front || d[1] > 0.05) {
    if (front) { const lit = lamplit(seed, 0.75); pane(0, 3.9, 0.2, 2.6, 0x35505c, lit); pane(0, 2.6, 2.75, 3.8, 0x35505c, lit); pane(0, 1.2, 3.95, 4.9, 0x35505c, lit); pane(0, 0.2, 0, 5, WOOD); }
    else { pane(0, 3.8, 0, 2.5, 0x5d5a57); pane(-0.6, 1, 0, 2.2, 0x3a2a20, lamplit(seed + 5, 0.4)); pane(1, 1.1, 1, 2.1, GLASS, lamplit(seed + 6, 0.5)); }
  }
  // its deck over the water with two loungers
  for (const q of [off(F, -1.1, 1.3), off(F, 1.1, 1.3)]) s.box(...q, d, 1.8, 0.7, z + 0.2, z + 0.6, s.plain(0xc9bca6, WHITE));
  s.box(...off(F, 0, 1.3), d, 2.8, 5, z - 0.4, z + 0.2, s.plain(0x8a6a4c, 0xb98f66));
  s.box(...off(F, w + 0.25, -1), d, 5.5, 0.3, z - 0.4, z + 1.9, s.plain(0x6e655c, 0x8a8178));
  s.box(...off(F, -w + 0.3, 2.4), d, 0.4, 0.4, z + 0.2, z + 0.8, s.plain(0x8a7a60, 0xe8d8b0, { neon: 0xffa838 }));
}
/** An island of plants in the lagoon, white round the rim. */
function planter(s: Stage, u: number, v: number, du: number, dv: number, l: number, seed: number) {
  const q = at(u, v), d: P = [du * CO - dv * SI, du * SI + dv * CO], z = VILLA_FLOOR;
  s.box(...q, d, l, 1.3, z - 0.4, z + 0.45, s.plain(0xb9b4aa, 0xe9e6de));
  for (let t = -l / 2 + 0.7; t < l / 2 - 0.4; t += 1.2) s.bush(q[0] + d[0] * t, q[1] + d[1] * t, 0.55 + hash(seed, t, 3322) * 0.25, seed * 13 + t, z + 0.45);
}
function villas(s: Stage) {
  // the western row, looking east-north-east onto the green
  const west: P[] = [[25.6, 243.2], [25.6, 236.5], [25, 229.1], [25.3, 222.4], [25.3, 215.7], [23.3, 207.3], [25.3, 201.3], [24.3, 193.9], [26, 187.9], [27.6, 182.2], [31.6, 177.6]];
  west.forEach(([u, v], i) => { villa(s, u, v, 0.866, 0.5, 16.5, 400 + i); if (i < 10) planter(s, u + 2.6, v - 2.2, 0.866, 0.5, 5.6, 500 + i); });
  // the middle row, backs towards the palace
  for (let i = 0; i < 11; i++) { const u = 42 + i * 5.98; villa(s, u, 178, 0, 1, 18, 420 + i); if (i < 10) planter(s, u + 3, 183, 0, 1, 4.4, 520 + i); }
  // the eastern row, its glass gables to the west
  for (const [i, v] of [228, 220.6, 213.6, 206.6, 199.6, 192, 185, 177.9, 170.6].entries()) { villa(s, 111.3, v - 2.1, -0.857, 0.515, 18, 440 + i); planter(s, 107, v - 4.4, -0.857, 0.515, 5.4, 540 + i); }
  // the paths behind them, the service house at the western row's foot, the long shed by the eastern trees
  flat(s, box4(23, 38, 159.5, 168.5), VILLA_FLOOR - 2.4, VILLA_FLOOR + 3, 0xcfc4b2, 0xd8d0c0);
  wing(s, 134.6, 140.4, 180.5, 208, 2.8, VILLA_FLOOR - 0.6, 0.4);
  // the clipped hedge along the lagoon's outer bank, towards the golf green
  const rim = CANAL.slice(0, 26);
  s.hedge(rim, 0.55, 0.8, 610);
}

// ---- pools and gardens -------------------------------------------------------------------------------------------------------------------------
/** A square white tent on four posts, a bed in it, curtains tied at the corners. */
function cabana(s: Stage, u: number, v: number, size = 4) {
  const q = at(u, v), z = s.heightAt(...q);
  s.prism(box4(u - size / 2, u + size / 2, v - size / 2, v + size / 2), z + 2.6, z + 2.9, { roof: Roof.HIP, slope: 0.55, wc: WHITE, rc: WHITE });
  for (const e of [-1, 1]) for (const f of [-1, 1]) s.box(...at(u + e * (size / 2 - 0.25), v + f * (size / 2 - 0.25)), U, 0.36, 0.36, z, z + 2.6, s.plain(0xf4f1ea));
  s.box(...q, V, 2.1, 1.9, z, z + 0.65, s.plain(0xb99a74, WHITE));
}
/** A wooden bridge that arches over the water, iron lattice for a rail. */
const bridge = (s: Stage, a: P, b: P) => s.footbridge(at(...a), at(...b), 2.4, 0.9, 0x8a5a3c, 0x3a2a24);

function gardens(s: Stage) {
  const z = SEA_FLOOR;
  // the island with the white pavilion where the bar is, its bridge; the two bridges between the basins
  flat(s, box4(27.6, 31.6, -3.6, 2.6), z - 0.5, z + 0.45, WHITE, 0xd9d4ca);
  for (const [u, v] of [[28, -3.2], [31.2, -3.2], [28, 2.2], [31.2, 2.2]]) s.rod(at(u, v), z, at(u, v), z + 3, 0.12, 0xe9e4da);
  s.prism(box4(27.2, 32, -4, 3), z + 3, z + 3.25, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: WHITE });
  bridge(s, [31.6, -1.6], [39.5, -1.6]); bridge(s, [36.8, -14], [43.4, -14]); bridge(s, [53.6, -17.5], [61.5, -16]);
  // the round bar in the eastern basin under its white umbrella of a roof
  { const q = at(76.2, -23); s.turn(...q, [[z - 0.2, 3.4], [z + 0.5, 3.4]], 0xd9c7a8); s.turn(...q, [[z + 0.5, 1.6], [z + 1.6, 1.6]], 0x7a5a40); s.turn(...q, [[z + 0.5, 0.18], [z + 4.6, 0.18]], 0xf4f1ea);
    s.turn(...q, [[z + 3.1, 4.5], [z + 3.4, 4.35], [z + 5, 0.15]], WHITE); for (let k = 0; k < 8; k++) { const a = k * 0.785; s.rod([q[0] + Math.cos(a) * 3, q[1] + Math.sin(a) * 3], z + 0.4, [q[0] + Math.cos(a) * 4.2, q[1] + Math.sin(a) * 4.2], z + 3.15, 0.08, 0xd9d3c6); } }

  // loungers and sunshades on the pale paving round the basins
  const bed = (u: number, v: number, to: P, k: number) => { const q = at(u, v); if (s.classAt(...q) === C.WATER || s.classAt(...q) === C.COBALT) return; const g = s.heightAt(...q); s.box(...q, to, 1.9, 0.68, g, g + 0.42, s.plain(0xe3ddd0, hash(k, 3330) < 0.7 ? WHITE : 0x3f7fb0)); };
  const shade = (u: number, v: number) => { const q = at(u, v), g = s.heightAt(...q); if (s.classAt(...q) === C.WATER) return; s.turn(...q, [[g, 0.09], [g + 2.3, 0.09]], 0xe9e2d4); s.turn(...q, [[g + 2.2, 1.5], [g + 2.4, 1.45], [g + 2.95, 0.1]], WHITE); };
  const line = (a: P, b: P, step: number, to: P, shades = true) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / step); for (let i = 0; i <= n; i++) { const u = a[0] + ((b[0] - a[0]) * i) / (n || 1), v = a[1] + ((b[1] - a[1]) * i) / (n || 1); bed(u, v, to, u * 31 + v); if (shades && i % 3 === 1) shade(u + 0.2, v + 1.2); } };
  line([1, 11.5], [20, 11.5], 1.7, V); line([39, 11.5], [52, 11.5], 1.7, V);
  line([0, 2], [-0.6, -24], 1.7, U); line([1, -28], [8, -34], 1.6, V, false); line([11, -35.5], [21, -36], 1.7, V);
  line([20.5, -5], [20.5, -12], 1.5, U, false); line([39.5, -20], [39.5, -34], 1.7, U, false);
  line([70, -36], [80, -34], 1.6, V, false); line([91.5, -8], [92.5, -18], 1.7, U); line([84, -31], [90, -31], 1.7, V, false);
  line([65.5, -35], [59, -28], 1.8, V); line([54, -36], [46, -36], 1.8, V);
  line([43, 4], [58, 4], 2.2, V); line([86, 6], [86, 14], 1.8, U);
  for (const [u, v] of [[3, 3], [3, -6], [13, 7], [45, 1.5], [56, -3], [68, 5], [89, -2], [88.5, -33], [63, -30]]) shade(u, v);

  // the white cabanas in the garden south of the pool
  for (const [u, v] of [[26, -49.5], [35, -51], [44.5, -45.5], [51.5, -45.5]]) cabana(s, u, v, 3.6);
  for (const [u, v] of [[-11.6, -13.5], [-11.6, -20.6]]) cabana(s, u, v, 4.2);
  cabana(s, 8.6, -86.6, 4.2);
  // a dark shingled summer house and two day beds under the palms west of the cabanas
  { const g = s.heightAt(...at(5.5, -46.5)); for (const [a, b] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) s.rod(at(5.5 + a, -46.5 + b), g - 0.3, at(5.5 + a, -46.5 + b), g + 2.5, 0.13, WOOD); s.prism(box4(3.2, 7.8, -48.8, -44.2), g + 2.5, g + 2.7, { roof: Roof.HIP, slope: 0.55, wc: 0x5f5a58, rc: 0x5f5a58 }); }
  for (const [u, v] of [[10.5, -47], [12.5, -51.5]]) { const q = at(u, v), g = s.heightAt(...q); s.box(...q, U, 2.6, 1.5, g, g + 0.55, s.plain(0xd9cdb8, WHITE)); s.box(...q, U, 0.5, 1.5, g + 0.55, g + 1.1, s.plain(0xd9cdb8, WHITE)); }
  // the row of little shingled roofs by the western path, and the tiled hut at the beach's edge
  for (let k = 0; k < 4; k++) { const v = -53.5 - k * 4, g = s.heightAt(...at(-11.6, v)); s.prism(box4(-13.6, -9.6, v - 2, v + 2), g - 1, g + 2.7, { wc: IVORY, rc: 0x8f8078, roof: Roof.HIP, slope: 0.6 }); }
  { const g = s.heightAt(...at(-8, -99)); flat(s, box4(-12, -4, -103, -95), g - 1.5, g + 3, TILE); for (const u of [-10, -6]) for (const v of [-101, -97]) s.prism(box4(u - 2.1, u + 2.1, v - 2.1, v + 2.1), g + 3, g + 3.2, { roof: Roof.HIP, slope: 0.65, wc: TILE, rc: TILE }); }
  // two small white kiosks in the western garden
  for (const [u, v] of [[-12.5, 43.5], [-13.5, 27.5]]) { const q = at(u, v), g = s.heightAt(...q); s.box(...q, U, 3.2, 3.2, g - 0.5, g + 2.4, s.plain(0xf1ece0, WHITE)); s.prism(box4(u - 2.2, u + 2.2, v - 2.2, v + 2.2), g + 2.4, g + 2.6, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: 0xe6ddca }); }

  // the four little domes on their open pavilion in the eastern garden, a pergola all round
  { const g = s.heightAt(...at(117, -47));
    for (let u = 111; u <= 123.2; u += 3) for (const v of [-54, -41]) flat(s, box4(u - 0.45, u + 0.45, v - 0.45, v + 0.45), g - 1, g + 3.4, STONE, STONE);
    for (let v = -54; v <= -40.8; v += 3.25) for (const u of [111, 123]) flat(s, box4(u - 0.45, u + 0.45, v - 0.45, v + 0.45), g - 1, g + 3.4, STONE, STONE);
    for (let t = 111; t <= 123.1; t += 1.2) s.box(...at(t, -47.5), V, 14.4, 0.3, g + 3.9, g + 4.15, s.plain(0x8a7058, 0x8a7058, { airy: true }));
    flat(s, box4(113, 121, -52, -43), g + 3.3, g + 4.3, WHITE);
    for (const u of [115, 119]) for (const v of [-49.7, -45.3]) cupola(s, u, v, g + 4.3, 1.55);
    for (const [a, b] of [[[111, -54], [123, -54]], [[111, -41], [111, -54]]] as [P, P][]) { const f = face(s, a, b, g); f.put(f.len / 2, f.len, 3.3, 3.8, PALE, 0.35); for (let t = 2; t < f.len; t += 3) f.put(t, 0.3, 2.6, 3.3, 0xffe3a8, 0.4, 0xffc060); } }
  // palms round the oval pool
  for (const [a, b] of [[127.5, -31], [129, -23], [140.5, -28]]) s.palm(at(a, b), 7, a * b, 2.2);

  // palms: the avenues by the pool, the grove east of it, the rows down to the beach
  const PALMS = [
    [55, 9], [59, 3], [56, -6], [60, -9], [63, 8], [68, 11], [72, 7], [57, 14], [86.5, 13], [88, 7], [90.5, 2], [88, -5], [92, -6], [94, -12], [93, -22], [92, -30], [95, 4], [95, 12],
    [98, -13], [105, -12], [112, -13], [119, -12], [125, -12], [101, -19], [109, -20], [116, -19], [124, -21], [99, -27], [106, -28], [113, -29], [121, -28], [104, -35], [97, -41], [100, -50], [108, -58], [106, -63], [115, -62], [123, -63], [131, -61], [138, -57], [95, -58],
    [57.5, -41], [59, -50], [60, -58], [58, -66], [94, -40], [93.5, -50], [95.5, -66], [8, -50], [13, -47], [3, -43], [20, -38], [26, -58], [31, -63], [36, -57], [31, -54], [22, -63], [41, -40], [40, -58], [47, -56], [-3, -34], [5, -37], [13, -40],
    [66, -84], [83, -87], [61, -76], [92, -78], [88, -98], [63, -99], [-4, 12], [-5, -3], [-6, -30], [-4, -48],
  ];
  for (const [i, [u, v]] of PALMS.entries()) {
    s.palm(at(u, v), 6.6 + hash(i, 3340) * 2.6, 700 + i, 2.3 + hash(i, 3341) * 0.6);
    if (i % 2 === 0) { const q = at(u + 0.3, v - 0.5), g = s.heightAt(...q); s.box(...q, U, 0.4, 0.4, g, g + 0.5, s.plain(0x6a6050, 0xc9b890, { neon: 0xffc04a })); }
  }
  // shrubs clipped along the walks, and the hedge and wall on the western boundary
  s.hedge(poly(-19.5, 108, -21, 60, -21.5, 20, -20.5, -30, -19.5, -90), 1.2, 2.4, 770);
  s.hedge(poly(-22, 10, -23, -30, -22.5, -70, -21.5, -100), 1.1, 3.2, 790);
  for (const l of [poly(-17, -108, -16.8, 8), poly(128.6, 24, 129.2, 104)]) for (let i = 0; i + 1 < l.length; i++) { const u = unit(l[i], l[i + 1]), d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); for (let t = 0; t < d; t += 3) { const x = l[i][0] + u[0] * (t + 1.5), y = l[i][1] + u[1] * (t + 1.5), g = s.heightAt(x, y); s.box(x, y, u, 3.05, 0.35, g - 0.6, g + 1.7, s.plain(0xd9d2c4, 0xe9e2d4)); } }
  // the emblem clipped out of hedge on the forecourt's lawn
  for (const [a, b] of [[[-12, 91], [-5, 91]], [[-5, 91], [-5, 99]], [[-5, 99], [-12, 99]], [[-12, 99], [-12, 91]], [[-10.5, 93], [-10.5, 97]], [[-10.5, 95], [-7.5, 97]], [[-10.5, 95], [-7.5, 93]]] as [P, P][]) s.hedge([at(...a), at(...b)], 0.32, 0.55, 800 + a[0] + b[1]);
  s.bush(...at(-8, 120), 1.5, 815);
  // the goal on the children's lawn
  { const a = at(111, -101), b = at(115, -101), g = s.heightAt(...a); s.rod(a, g, a, g + 1.8, 0.11, WHITE); s.rod(b, g, b, g + 1.8, 0.11, WHITE); s.rod(a, g + 1.8, b, g + 1.8, 0.11, WHITE); }
  // lamps along the walks
  for (const [a, b] of [[[-14, -71.5], [58, -72]], [[95, -71], [138, -68]], [[45, -73], [55, -106]], [[98, -74], [93, -104]], [[-16.5, 10], [-16.5, 130]]] as [P, P][]) for (let t = 0.05; t < 1; t += 0.14) s.lamp(at(a[0] + (b[0] - a[0]) * t + 1.6, a[1] + (b[1] - a[1]) * t + 1.4));
}

// ---- courts, forecourt, the service side -------------------------------------------------------------------------------------------------------
function grounds(s: Stage) {
  // the buggies in their yard, cars along the drive, a van at the door
  for (const [v, n] of [[65.5, 6], [76, 5]] as P[]) for (let i = 0; i < n; i++) { const u = -13.5 + i * 2.2, q = at(u, v), g = s.heightAt(...q); s.box(...q, V, 2.4, 1.3, g + 0.3, g + 1, s.plain(WHITE, 0xe9e6de)); s.box(...q, V, 1.6, 1.3, g + 1.8, g + 2, s.plain(0x5b6167, WHITE)); for (const e of [-0.6, 0.6]) s.rod(at(u + e, v), g + 1, at(u + e, v), g + 1.8, 0.06, 0x3a3f44); }
  for (const [i, [u, v]] of [[-21, 90], [-21, 96], [-21, 103], [-20.8, 110]].entries()) s.car(...at(u, v), V, 910 + i);
  s.car(...at(-5, 108), U, 920); s.car(...at(-12, 81), U, 923); s.car(...at(-6, 81), U, 926);
  // the small buildings east of the courts' north end and the gardeners' hut below them
  for (const [u0, u1, v0, v1, h] of [[131, 144, 84, 90, 3], [131, 147, 94, 101, 3.4]]) { const g = s.heightAt(...at(u0, v0)); flat(s, box4(u0, u1, v0, v1), g - 1, g + h, 0xb9ada0, 0xe4ddd0); }
  { const g = s.heightAt(...at(138, 8)); wing(s, 135, 141, 4, 11, 3, g, 0.45); }
  { const g = s.heightAt(...at(138, -55)); flat(s, box4(135, 141.5, -57.5, -52), g - 1, g + 2.4, 0x6a6a6e, 0xd9d2c4); }
  // the wooden walk that swings down from the villas' yard through the garden, the three skylights of the cellars
  const walk = curve([at(80.5, 147), at(79.6, 136), at(77, 129), at(73, 123), at(72.2, 122.6), at(75.5, 128), at(77.4, 136), at(77.6, 147)], 5);
  s.prism(walk, COURT_FLOOR - 1, COURT_FLOOR + 1.1, { wc: 0x8a5c38, rc: 0xbd8a5c, roof: Roof.PLAIN });
  for (const u of [70.5, 85.5, 94]) { const g = s.heightAt(...at(u, 139)); s.box(...at(u, 139), V, 6, 1.6, g - 0.5, g + 1.1, s.plain(0xe9e4da, 0x3a3f44)); }
  flat(s, box4(62, 127, 147.2, 148.2), COURT_FLOOR - 1, COURT_FLOOR + 2, 0xe9e4da, 0xd9d2c4);
  // tall floodlights beside the clay courts
  for (const v of [12, 48, 84]) for (const u of [130, 148.5]) { const q = at(u, v), g = s.heightAt(...q); if (inside(ZONES.dome, ...q)) { s.rod(q, g, q, g + 7, 0.1, 0x5b6167); s.box(...q, U, 0.9, 0.3, g + 6.8, g + 7.1, s.plain(0xe9ebea, 0xe9ebea, { airy: true, neon: 0xfff4d8 })); } }
}

// ---- the beach and the pier --------------------------------------------------------------------------------------------------------------------
const DECK = 0xc19a70, DECK_SIDE = 0x8a6a4a, FRAME = 0xf7f5f0;
/** A white frame of posts and beams over the deck, lattice across the top; `l` along the unit (du, dv), `w` across. */
function frame(s: Stage, u: number, v: number, du: number, dv: number, l: number, w: number, h: number, seed: number, upper = false) {
  const d: P = [du * CO - dv * SI, du * SI + dv * CO], n = left(d), c = at(u, v), Z = 1.3, q = (a: number, b: number): P => [c[0] + d[0] * a + n[0] * b, c[1] + d[1] * a + n[1] * b];
  const nl = Math.max(1, Math.round(l / 3.2)), nw = Math.max(1, Math.round(w / 3.2));
  const post = (p: P, top: number) => s.box(...p, d, 0.34, 0.34, Z, top, s.plain(FRAME));
  for (let i = 0; i <= nl; i++) for (const b of [-w / 2, w / 2]) post(q((i * l) / nl - l / 2, b), Z + h);
  for (let j = 1; j < nw; j++) for (const a of [-l / 2, l / 2]) post(q(a, (j * w) / nw - w / 2), Z + h);
  for (const b of [-w / 2, w / 2]) s.box(...q(0, b), d, l + 0.3, 0.3, Z + h, Z + h + 0.35, s.plain(FRAME, FRAME, { airy: true }));
  for (let i = 0; i <= nl; i++) s.box(...q((i * l) / nl - l / 2, 0), n, w + 0.3, 0.3, Z + h, Z + h + 0.35, s.plain(FRAME, FRAME, { airy: true }));
  for (let a = -l / 2 + 0.6; a < l / 2 - 0.3; a += 0.75) s.box(...q(a, 0), n, w * 0.86, 0.4, Z + h + 0.35, Z + h + 0.5, s.plain(FRAME, FRAME, { airy: true }));
  s.box(...q(-l * 0.16, 0), d, l * 0.5, w * 0.62, Z + h + 0.5, Z + h + 0.62, s.plain(FRAME, 0xfbfaf6, { airy: true, neon: 0x8a7458 }));
  for (let a = -l / 2 + 1.3; a < l / 2 - 1; a += 2.1) for (const b of [-w / 4, w / 4]) s.box(...q(a, b), d, 1.8, 0.75, Z, Z + 0.45, s.plain(0xd9cdb8, WHITE));
  if (hash(seed, 3350) < 0.8) for (const b of [-w / 2, w / 2]) s.box(...q(-l / 2 + 0.45, b), d, 0.55, 0.25, Z, Z + h, s.plain(0xece4d4, 0xece4d4, { airy: true }));
  if (upper) {
    for (const b of [-w / 2 + 0.7, w / 2 - 0.7]) { s.box(...q(0, b), d, l - 1.2, 0.14, Z + h + 1.1, Z + h + 1.3, s.plain(FRAME, FRAME, { airy: true })); for (let a = -l / 2 + 0.8; a < l / 2 - 0.6; a += 0.8) s.box(...q(a, b), d, 0.14, 0.14, Z + h + 0.35, Z + h + 1.2, s.plain(FRAME, FRAME, { airy: true })); }
    for (const a of [-l / 2 + 0.7, l / 2 - 0.7]) s.box(...q(a, 0), n, w - 1.2, 0.14, Z + h + 1.1, Z + h + 1.3, s.plain(FRAME, FRAME, { airy: true }));
  }
  s.box(...q(0, 0), d, 0.5, 0.5, Z + h - 0.35, Z + h - 0.1, s.plain(0xffe8b8, 0xffe8b8, { airy: true, neon: 0xffc878 }));
}
/** A deck on piles: a rectangle from the middle of one end to the middle of the other. */
function deck(s: Stage, a: P, b: P, w: number) {
  const p = at(...a), q = at(...b), d = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  s.box(...m, d, l, w, 0.9, 1.3, s.plain(DECK_SIDE, DECK));
  for (let t = 1; t < l; t += 3.4) for (const e of [-w / 2 + 0.3, w / 2 - 0.3]) { const x = p[0] + d[0] * t - d[1] * e, y = p[1] + d[1] * t + d[0] * e; s.turn(x, y, [[-0.6, 0.2], [0.95, 0.2]], 0x6a4c34); }
}
/** The pale squares of a pool's chequer, lit from below at night. */
function glow(s: Stage, pool: P[]) {
  const q = pool.map(p => uv(...p)), u0 = Math.floor(Math.min(...q.map(p => p[0]))), v0 = Math.floor(Math.min(...q.map(p => p[1])));
  for (let u = u0, i = 0; u < Math.max(...q.map(p => p[0])); u += 0.95, i++) for (let v = v0, k = 0; v < Math.max(...q.map(p => p[1])); v += 0.95, k++) {
    if (!((i + k) & 1) || ![[0.05, 0.05], [0.9, 0.05], [0.05, 0.9], [0.9, 0.9]].every(([a, b]) => inside(q, u + a, v + b))) continue;
    const c = at(u + 0.475, v + 0.475), g = s.heightAt(...c); s.box(...c, U, 0.95, 0.95, g - 0.3, g + 0.02, s.plain(0x56c8dc, 0x56c8dc, { airy: true, neon: 0x2aa8d8 }));
  }
}

/** A square white sunshade, two loungers before it that look to the sea. */
function parasol(s: Stage, u: number, v: number) {
  const z = s.heightAt(...at(u, v));
  for (const e of [-0.75, 0.75]) s.box(...at(u + e, v - 0.9), V, 2, 0.72, z, z + 0.42, s.plain(0xe3ddd0, 0xf8f6f0));
  s.turn(...at(u, v), [[z, 0.09], [z + 2.2, 0.09]], 0xe9e2d4);
  s.box(...at(u, v + 0.3), U, 1.8, 1.8, z + 2.2, z + 2.4, { roof: Roof.HIP, slope: 0.25, wc: WHITE, rc: WHITE });
}
function beach(s: Stage) {
  // white cabanas in two staggered rows west of the gangway
  for (const u of [11.6, 18.9, 26.2, 33.8, 41.1, 48.6, 56]) cabana(s, u, -115.2);
  for (const u of [7.4, 14.6, 21.6, 29.2, 36.5, 44.1, 51.2, 58.3]) cabana(s, u, -123.7);
  // square white sunshades with two loungers, six rows east of it; further east they are furled
  const COLS = [67.5, 72.2, 76.6, 82, 86.5, 91.2, 96, 100.5, 105.1, 110.2, 114.9, 119.7], ROWS = [-111.4, -115.8, -120.2, -125.3, -130, -134.8];
  for (const [i, u] of COLS.entries()) for (const [j, v] of ROWS.entries()) {
    const q = at(u, v); if (!inside(ZONES.dome, ...q)) continue;
    if (i < 10 || (i === 10 && j === 5)) { parasol(s, u, v); if (hash(i, j, 3360) < 0.14) s.person(...at(u + 2.2, v - 1.4), i * 17 + j); }
    else { const g = s.heightAt(...q); s.turn(...q, [[g, 0.08], [g + 1.2, 0.08], [g + 1.4, 0.36], [g + 2.7, 0.14], [g + 3, 0.04]], WHITE); }
  }
  // the two shaded platforms and the water sports' deck at the western end, pedal boats drawn up
  for (const v of [-114.5, -123.5]) { const g = s.heightAt(...at(-26.5, v)); flat(s, box4(-30.5, -23, v - 3.2, v + 3.2), g - 1, g + 0.35, 0xb98f66, 0x8a6a4a); for (const [u, w] of [[-29, -2.4], [-24.5, -2.4], [-29, 2.4], [-24.5, 2.4]]) s.rod(at(u, v + w), g, at(u, v + w), g + 2.7, 0.12, WOOD); s.prism(box4(-29.6, -23.8, v - 2.8, v + 2.8), g + 2.7, g + 2.9, { roof: Roof.HIP, slope: 0.3, wc: 0x6a5446, rc: 0x6a5446 }); }
  { const g = s.heightAt(...at(-10.5, -128)); flat(s, box4(-13.8, -7.2, -136, -122), g - 1.5, g + 0.5, 0xae8a64, 0x8a6a4a); flat(s, box4(-12.6, -9, -126.5, -123), g + 0.5, g + 2.8, 0xd9d2c4, 0xc9a882); for (const v of [-129, -132, -135]) s.rod(at(-13.4, v), g + 1.4, at(-7.6, v), g + 1.4, 0.1, WOOD); }
  for (const [i, [u, v, c]] of [[-6, -105, WHITE], [-3.2, -106.4, 0xf0c33c], [-1, -104.6, WHITE], [-16.5, -112, WHITE], [-16, -117, 0x2f8fc0], [66.8, -143, WHITE]].entries()) { const g = s.heightAt(...at(u, v)); s.box(...at(u, v), V, 2.8, 1.1, g + 0.1, g + 0.55, s.plain(c, c)); s.box(...at(u, v - 0.3), V, 1, 0.8, g + 0.55, g + 0.95, s.plain(i % 2 ? 0x2f8f9a : 0xd9482f)); }

  // boards laid on the sand: the walk to the pier, the aisles among the sunshades
  for (const [a, b, w] of [[[63.6, -104], [63.6, -145], 3.8], [[90.2, -106], [90.2, -136], 1.2], [[66, -117.7], [112, -117.7], 0.9], [[66, -127.4], [112, -127.4], 0.9], [[66, -132.4], [112, -132.4], 0.9]] as [P, P, number][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 2.5), d: P = a[0] === b[0] ? V : U;
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, q = at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), g = s.heightAt(...q); s.box(...q, d, l / n + 0.05, w, g - 0.3, g + 0.14, s.plain(0x8a6a4a, k % 2 ? 0xbe9868 : 0xc6a072, { airy: true })); }
  }
  // the gangway: boards over the sand, then over the sea on piles, rope rails on short posts
  deck(s, [63.6, -144], [63.6, -189], 4);
  for (let v = -146; v > -188; v -= 3) for (const u of [61.8, 65.4]) { s.rod(at(u, v), 1.3, at(u, v), 2.3, 0.08, WOOD); s.rod(at(u, v), 2.2, at(u, v - 3), 2.2, 0.045, 0xd9cdb8); }
  // the platform at its end, a star of decks: the middle one, two loungers' wings, four framed wings and the great two-storeyed head
  s.prism(poly(62.6, -186.8, 75.4, -198.6, 64.6, -209.4, 54.4, -196.4), 0.9, 1.3, { wc: DECK_SIDE, rc: DECK, roof: Roof.PLAIN });
  for (const [u, v] of [[60, -192], [69, -192], [59, -201], [70, -200], [64.5, -188.5], [64.5, -207]]) s.turn(...at(u, v), [[-0.6, 0.22], [0.95, 0.22]], 0x6a4c34);
  for (const [a, b] of [[[52.8, -180.8], [61, -189.4]], [[76.2, -181.4], [67.4, -189]]] as [P, P][]) {
    deck(s, a, b, 4.2);
    const d = unit(at(...a), at(...b)); for (let t = 0.14; t < 0.85; t += 0.12) { const q = at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); for (const e of [-1, 1]) s.box(q[0] - d[1] * e, q[1] + d[0] * e, left(d), 1.7, 0.66, 1.3, 1.75, s.plain(0xd9cdb8, WHITE)); }
  }
  // western pair
  deck(s, [57, -193.6], [45.4, -187.2], 6.2); frame(s, 50, -189.9, -0.82, 0.573, 10, 5.6, 3, 1);
  deck(s, [46.8, -186.4], [42, -194.2], 4.4); frame(s, 44.3, -190.4, -0.52, -0.854, 6.4, 4, 3, 2);
  deck(s, [57.4, -198.6], [44.6, -207.6], 4.8); frame(s, 49.6, -204, -0.82, -0.573, 11.6, 4.4, 3, 3);
  // eastern pair
  deck(s, [72, -194], [82.8, -187.2], 6); frame(s, 79, -189.5, 0.85, 0.53, 9, 5.6, 3, 4);
  deck(s, [80.6, -188], [85.4, -195.4], 4.4); frame(s, 83, -191.8, 0.544, -0.839, 6.4, 4, 3, 5);
  deck(s, [72, -199.4], [83.2, -208.2], 5.4); frame(s, 77.8, -204, 0.786, -0.618, 11, 5, 3, 6);
  // the head towards the open sea
  s.prism(poly(50.4, -213.6, 61, -203, 70, -203.6, 78.6, -211.6, 63.8, -225.4), 0.9, 1.3, { wc: DECK_SIDE, rc: DECK, roof: Roof.PLAIN });
  for (const [u, v] of [[54, -213.5], [58.5, -218], [63.8, -223], [69, -218.5], [74, -213.5], [61, -208], [68, -208], [64, -215]]) s.turn(...at(u, v), [[-0.6, 0.22], [0.95, 0.22]], 0x6a4c34);
  frame(s, 57.6, -213, 0.707, 0.707, 10, 8, 3.3, 7, true); frame(s, 70, -212.6, 0.707, -0.707, 10, 8, 3.3, 8, true); frame(s, 63.9, -219.4, 0.707, 0.707, 7, 8, 3.3, 9, true);
  // the white pavilion in the middle, parasols and the flag
  { const q = at(65, -196.8); s.box(...q, U, 4.6, 4.6, 1.3, 1.9, s.plain(FRAME, WHITE)); for (const [a, b] of [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]]) s.rod(at(65 + a, -196.8 + b), 1.9, at(65 + a, -196.8 + b), 4.4, 0.14, FRAME); s.prism(box4(62.2, 67.8, -199.6, -194), 4.4, 4.7, { roof: Roof.PLAIN, wc: FRAME, rc: WHITE, neon: 0xd8a868 }); s.prism(box4(63.6, 66.4, -198.2, -195.4), 4.7, 5.2, { roof: Roof.HIP, slope: 0.3, wc: FRAME, rc: 0xefe9da }); s.box(...q, U, 4.8, 4.8, 4.15, 4.4, s.plain(0xffe8b8, 0xffe8b8, { airy: true, neon: 0xffc878 })); }
  for (let v = -146; v > -188; v -= 6) for (const u of [61.8, 65.4]) s.box(...at(u, v), U, 0.3, 0.3, 2.3, 2.6, s.plain(0xf4ecd0, 0xf4ecd0, { airy: true, neon: 0xffc060 }));
  for (const [u, v] of [[59.6, -196], [70.2, -197], [61, -203], [68.6, -204], [58, -207], [72, -208]]) { const q = at(u, v); s.turn(...q, [[1.3, 0.08], [3, 0.08], [3.1, 0.35], [4.4, 0.1]], 0xf2eee4); }
  { const q = at(66.6, -188.2); s.rod(q, 1.3, q, 7.4, 0.11, 0xd9dcdb); s.add({ k: "flag", x: q[0], y: q[1], t: 7.3, g: 1.6 }); }
  // the trampoline nets hung off the ends, ladders into the water
  for (const [u, v] of [[42.2, -195], [44.4, -208], [51.2, -214.4], [53.8, -217.4], [58.6, -222.4], [69, -222.4], [73.6, -217.6], [76.8, -214.6], [82.6, -209.6], [85.8, -196.6]]) {
    for (const [a, b, l, t] of [[0, -1.1, 2.4, 0], [0, 1.1, 2.4, 0], [-1.1, 0, 2.4, 1], [1.1, 0, 2.4, 1]]) s.box(...at(u + a * 0.707 - b * 0.707, v + a * 0.707 + b * 0.707), t ? [(-CO - SI) * 0.707, (CO - SI) * 0.707] as P : [(CO - SI) * 0.707, (SI + CO) * 0.707] as P, l, 0.26, 0.95, 1.2, s.plain(FRAME, FRAME, { airy: true }));
    for (const e of [-0.45, 0.45]) s.rod(at(u + 1.3 + e, v), 1.3, at(u + 1.6 + e, v - 0.4), 0, 0.06, 0xd9dcdb);
  }
  for (const [i, [u, v]] of [[60.5, -199], [68, -193], [57, -190], [76, -204], [66, -209], [59, -215], [71, -216], [48, -204], [63.6, -165], [63, -150]].entries()) s.person(...at(u, v), 1100 + i);

  // the white restaurant in the garden: an open pavilion under a white roof, grey louvres along its sea side
  { const g = s.heightAt(...at(75, -55));
    for (let u = 62.8; u <= 86; u += 4.6) for (const v of [-60.4, -44.4]) s.box(...at(u, v), U, 0.4, 0.4, g - 1, g + 4, s.plain(WHITE));
    flat(s, box4(63, 86, -60, -46), g - 1.5, g + 0.5, 0xd9d2c4, 0xcfc4b2);
    s.prism(box4(62, 87, -61, -44), g + 4, g + 4.35, { wc: 0xe9e6de, rc: 0xfbfaf6, roof: Roof.PLAIN });
    for (const v of [-59.6, -45]) s.box(...at(74.5, v), U, 23, 0.3, g + 3.75, g + 4, s.plain(0xfff0d0, 0xfff0d0, { airy: true, neon: 0xffc068 }));
    for (let u = 64.6; u < 85; u += 3.4) { s.table(at(u, -57), PALE, u, WHITE); s.box(...at(u, -59.6), U, 1.6, 0.3, g + 0.5, g + 3.6, s.plain(0x6a8a94, 0x6a8a94, { airy: true, neon: 0xffd48a })); }
    flat(s, box4(82, 91, -52.6, -45), g - 1.5, g + 3.4, 0x8a7a6e, 0xe4ddd0); flat(s, box4(86, 89, -57, -50), g - 1.5, g + 2.8, 0x6a5a50, 0xd9d2c4);
    for (let u = 63.4; u <= 91; u += 0.95) s.box(...at(u, -64.4), V, 7.4, 0.3, g + 3.3, g + 3.55, s.plain(0x8f8880, 0x9a938a, { airy: true }));
    for (let u = 63.4; u <= 91; u += 4.6) for (const v of [-68, -61]) s.rod(at(u, v), g - 0.5, at(u, v), g + 3.3, 0.14, 0xd9d3c6);
    for (let u = 66; u < 89; u += 3.3) s.table(at(u, -65), PALE, u, WHITE); }
  // its white terrace on the sand: three white pergolas, a great sail, day beds under frames
  for (const u of [65.8, 75.8, 85.8]) { const g = s.heightAt(...at(u, -75)); for (const e of [-3.2, 3.2]) for (const f of [-2.4, 2.4]) s.rod(at(u + e, -75.6 + f), g - 0.4, at(u + e, -75.6 + f), g + 2.9, 0.14, WHITE); for (let a = -3.4; a <= 3.4; a += 0.85) s.box(...at(u + a, -75.6), V, 5.2, 0.28, g + 2.9, g + 3.1, s.plain(WHITE, WHITE, { airy: true })); s.table(at(u - 1.4, -75.6), PALE, u, WOOD); s.table(at(u + 1.6, -75.6), PALE, u, WOOD); }
  { const g = s.heightAt(...at(78, -84)); for (const [u, v, h] of [[70, -80.5, 3.6], [86.5, -80.5, 5], [84, -88, 3.4], [72, -87, 4.6]]) s.rod(at(u, v), g - 0.5, at(u, v), g + h, 0.14, 0xd9d3c6);
    s.prism(poly(70, -80.5, 86.5, -80.5, 84, -88, 72, -87), g + 3.7, g + 3.9, { roof: Roof.TENT, slope: 0.3, wc: WHITE, rc: WHITE }); }
  for (const u of [66, 72, 78.2, 84.2]) for (const v of [-94.4, -101]) { const q = at(u, v), g = s.heightAt(...q); s.box(...q, V, 3.6, 3, g - 0.3, g + 0.3, s.plain(0x8a6a50, 0xa98a68)); s.box(...q, V, 2.8, 2.2, g + 0.3, g + 0.75, s.plain(0xcfc4b2, WHITE)); for (const e of [-1.4, 1.4]) for (const f of [-1.7, 1.7]) s.rod(at(u + e, v + f), g, at(u + e, v + f), g + 2.3, 0.08, 0x5a4434); for (const e of [-1.4, 1.4]) s.rod(at(u + e, v - 1.7), g + 2.3, at(u + e, v + 1.7), g + 2.3, 0.07, 0x5a4434); }
  for (const [u, v] of [[66, -87], [87, -90], [69, -70.5], [88, -72]]) s.parasol(at(u, v), WHITE, 1.4);
  for (let u = 63.5; u <= 89; u += 2.6) for (const v of [-69.8, -104.6]) { const q = at(u, v), g = s.heightAt(...q); s.box(...q, U, 0.35, 0.35, g, g + 0.6, s.plain(0xb8a888, 0xf0e6cc, { neon: 0xffc060 })); }
  for (const [u, v] of [[98.5, -77.5], [58.5, -80]]) { const g = s.heightAt(...at(u, v)); wing(s, u - 2.4, u + 2.4, v - 2.4, v + 2.4, 2.8, g, 0.55); s.box(...at(u + 0.4, v - 4), U, 3.4, 1.2, g - 0.3, g + 1.1, s.plain(0xf4f1ea, WHITE)); }
  s.crowd(box4(64, 89, -104, -70), 22, 1201); s.crowd(box4(0, 55, -148, -128), 16, 1202); s.crowd(box4(70, 115, -150, -137), 12, 1203);
}

// ---- the ground ------------------------------------------------------------------------------------------------------------------------------
/** What lies of an outline (the hotel's metres) below the line v. */
function cut(p: P[], v: number): P[] {
  const out: P[] = [], in_ = (q: P) => q[1] <= v;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (in_(a)) out.push(a); if (in_(a) !== in_(b)) out.push([a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]), v]); });
  return out;
}

/** Where crowns that satellites saw would be shadows, roofs, water or bare ground, and what grows elsewhere. */
function treeAt(x: number, y: number, r: number, k: number) {
  const [u, v] = uv(x, y), in_ = (u0: number, u1: number, v0: number, v1: number) => u > u0 && u < u1 && v > v0 && v < v1;
  if (v < -104 || in_(-2, 130, -9, 78) || in_(2, 57, 74, 148) || in_(102, 130, 74, 136) || in_(10, 135, 155, 252) || in_(58, 96, -106, -38) || in_(128, 150, 8, 130) || in_(96, 130, -56, -38) || in_(126, 144, -48, -22) || in_(-18, -1, 60, 132) || in_(60, 100, 133, 150) || in_(-24, -16, -108, 135)) return null;
  if (in_(-2, 100, -42, 16) || in_(96, 108, -52, -40)) return null;
  if (in_(93, 132, -68, -5)) return "palm";
  if (v < -38 && u > -16) return k < 0.6 ? "palm" : "leaf";
  if (v > 74 && v < 134 && u > 55) return r > 2 ? "pine" : "leaf";
  return u > 130 || k < 0.5 ? "pine" : "leaf";
}

export const dome: Resort = {
  name: "dome", zone: ZONES.dome,
  decks: [
    { p: box4(-12, 126, -37, 74), z: SEA_FLOOR, out: 5 },
    { p: box4(4, 56, 76, 146), z: COURT_FLOOR, out: 4 },
    { p: box4(58, 127, 80, 146), z: COURT_FLOOR - 0.4, out: 4 },
    { p: box4(2, 142, 160, 252), z: VILLA_FLOOR, out: 6 },
    { p: box4(130, 150, 10, 128), z: EAST_FLOOR, out: 3 },
  ],
  courts: [
    { kind: "tennis", at: at(139, 30), u: V, l: 34.5, w: 17, inner: C.CLAY, fence: 3 }, { kind: "tennis", at: at(139, 66.5), u: V, l: 34.5, w: 17, inner: C.CLAY, fence: 3 },
    { kind: "tennis", at: at(137.6, 115), u: V, l: 25, w: 11.6, round: C.COBALT, inner: C.COBALT, fence: 3 },
  ],
  ground(g) {
    const paint = g.paint, way = (w: number, c: number, ...q: number[]) => g.way(curve3(q), w, c), own = ZONES.dome.map(q => uv(...q));
    paint(ZONES.dome, C.LAWN);
    // the beach: sand up to the kerb of the lawns, darker and damp by itself near the water
    paint(cut(own, -106.5).map(q => at(...q)), C.SAND);
    paint(poly(-12, -106, 0, -104, 12, -107.5, 30, -108.5, 45, -108, 55, -106, 60, -110, -12, -112), C.SAND);
    g.way(poly(0, -104.5, 12, -107.3, 30, -108.5, 45, -108, 57, -105.5), 0.5, C.FLAGS);
    paint(box4(-17.6, -14.6, -112, -70), C.PATH);

    // the western drive, forecourt, buggy yard and their lawns
    paint(poly(-19, 132, -2, 132, 4, 110, 4, 76, -1, 62, -15, 58, -17.5, 40, -19, 20), C.CONCRETE);
    paint(box4(-22.6, -16.8, 8, 150), C.ASPHALT);
    paint(curve([at(-16, 101), at(-13, 104), at(-4, 103.5), at(-2, 100), at(-2, 89), at(-5, 86), at(-14, 86), at(-16.5, 90)], 4), C.MOWN);
    paint(curve([at(-16, 130), at(-6, 130), at(0, 124), at(1, 114), at(-3, 111), at(-14, 111.5), at(-16.5, 116)], 4), C.MOWN);
    // the garden west of the palace: its wavy walk
    way(2.6, C.FLAGS, -18, 58, -18.5, 42, -19.5, 36, -17, 28, -15, 18, -14.5, 6);
    way(1.4, C.PATH, -6, 58, -9, 45, -7, 36, -11, 28, -8, 14, -4, 6);
    paint(box4(-16, -1, 58, 62), C.FLAGS);

    // the courts round the palace: entrance court and its pool, the conference house, the eastern court house
    paint(box4(1, 56, 70, 111), C.MARBLE);
    paint(box4(28.6, 35.4, 80, 103), C.RIM); paint(box4(29.2, 34.8, 80.6, 102.4), C.WATER);
    paint(box4(30.2, 33.8, 84, 99), C.AZURE);
    paint(box4(4, 56, 141, 148), C.CONCRETE);
    paint(box4(102, 129, 74, 137), C.FLAGS);
    // the middle court's stone floor, and the sunken one's
    paint(box4(56.5, 99.5, 15, 47), C.FLAGS); paint(box4(102, 119.5, 2.5, 19.5), C.MARBLE);
    for (const u of [64, 75, 86, 95]) paint(disc(...at(u, 42), 1.6, 12), C.BEDS);
    // the garden between them under its pines, the villas' yard with its walk
    paint(box4(56, 103, 76, 133), C.GARDEN);
    paint(poly(70, 112, 88, 108, 102, 116, 102, 134, 72, 134), C.LAWN);
    paint(box4(57, 128, 133, 148), C.GRAVEL);
    way(3.4, C.FLAGS, 128, 98, 130, 122, 128.5, 134, 127, 150, 130, 160);

    // the villas: earth and lawn round them, the walks behind, the lagoon
    paint(curve([at(3, 252), at(24, 253), at(24, 180), at(38, 158), at(8, 156), at(2, 180)], 3), C.MOWN);
    paint(box4(38, 108, 150, 161), C.MOWN);
    paint(box4(108, 134, 158, 236), C.MOWN);
    for (let i = 0; i < 11; i++) paint(box4(42 + i * 5.98 - 1, 42 + i * 5.98 + 1, 150, 161), C.FLAGS);
    way(2.4, C.FLAGS, 6, 252, 4.5, 225, 5, 195, 9, 175, 20, 162, 34, 154, 44, 150);
    way(2.6, C.FLAGS, 112, 241, 128, 235, 133, 225, 133, 190, 132, 170, 127, 158, 126, 150);
    g.ring(CANAL, 1.1, C.RIM); paint(CANAL, C.WATER); mosaic(paint, CANAL);
    g.way(CANAL.slice(0, 26), 0.7, C.FLAGS);

    // the pool terrace of pale stone, the basins with their mosaic
    paint(poly(-2, 17, 92, 17, 92, -20, 97, -30, 92, -38, 60, -40, 40, -40, 22, -38.5, 6, -38, -1, -26, -2, -8), C.FLAGS);
    paint(box4(26, 38, -55, -36), C.FLAGS);
    for (const p of [WEST_POOL, MIDDLE_POOL, EAST_POOL, CHANNEL]) g.ring(p, 1.9, C.RIM);
    for (const p of [WEST_POOL, MIDDLE_POOL, EAST_POOL, CHANNEL]) paint(p, C.WATER);
    // the shallow square of the western basin is paler, with its round of mosaic
    paint(box4(23.6, 37.4, -34.6, -18), C.AZURE);
    for (let u = 24; u < 37; u += 0.95) for (let v = -33.5, k = 0; v < -19; v += 0.95, k++) if (((Math.round((u - 24) / 0.95) + k) & 1) === 0 && (u + 0.5 - 30.4) ** 2 + (v + 0.5 + 27) ** 2 < 40) paint(box4(u, u + 0.95, v, v + 0.95), C.COBALT);
    mosaic(paint, WEST_POOL); mosaic(paint, MIDDLE_POOL); mosaic(paint, EAST_POOL); mosaic(paint, CHANNEL);
    g.ring(KIDS, 1.4, C.RIM); paint(KIDS, C.AZURE);
    // the shallow spill below the western basin
    paint(box4(25.6, 35.4, -39.2, -36.4), C.RIM); paint(box4(26.4, 34.6, -38.6, -36.4), C.AZURE);
    // planted beds that run into the terrace
    paint(curve([at(19, -18), at(22, -18.5), at(22, -34), at(19.5, -36), at(20, -26), at(17.5, -20)], 4), C.BEDS);
    for (const [u, v, a, b] of [[57.5, -1, 3, 8], [52, 8, 3, 4], [89, 10, 3, 5], [59, -26, 2.2, 7], [94, -30, 3, 9]]) paint(disc(0, 0, 1, 16).map(([x, y]) => at(u + x * a, v + y * b)), C.BEDS);

    // the oval pool of the eastern garden and its paving
    paint(curve([at(128, -30), at(132, -27), at(138, -30), at(141, -37), at(138, -45), at(133, -49.5), at(129.5, -47), at(130.5, -42), at(128, -37)], 4), C.FLAGS);
    g.ring(OVAL, 1, C.RIM); paint(OVAL, C.WATER); mosaic(paint, OVAL);

    // the garden walks down to the sea
    way(2.8, C.FLAGS, -16, -71, 10, -71.8, 30, -72, 57, -72, 62, -72);
    way(2.8, C.FLAGS, 90, -72, 110, -72, 128, -70.5, 141, -62);
    way(1.8, C.FLAGS, 45, -72, 46, -83, 50, -94, 56, -106);
    way(1.8, C.FLAGS, 97, -74, 101, -90, 95, -104);
    way(1.6, C.PATH, 22, -38, 23, -55, 28, -65, 31, -71, 36, -65, 41, -55, 42, -40);
    way(1.6, C.PATH, 1, -34, 8, -40, 14, -47, 22, -49);
    way(1.6, C.PATH, 93, -26, 99, -32, 102, -40, 111, -37, 114, -33, 118, -24, 123, -18, 124, -10);
    way(1.6, C.PATH, 99, -52, 105, -54, 111, -53);
    way(1.6, C.PATH, 56, -40, 57, -55, 57.5, -72);
    way(2, C.PATH, 93, -38, 93, -55, 92.5, -72);
    way(1.4, C.PATH, -16, -4, -7, -6, 0, -10);
    paint(box4(127.5, 141, -66, -42), C.MOWN, o => o === C.LAWN);
    paint(poly(128, -76, 137, -78, 141, -90, 134, -93, 129, -86), C.SOIL);
    // the restaurant's white terrace, its beds of palms
    paint(poly(62, -69, 90, -69, 90, -106, 63, -105), C.PLAZA);
    for (const [u, v] of [[66.5, -84], [83, -87], [88, -96]]) paint(disc(...at(u, v), 1.2, 12), C.BEDS);
    paint(box4(-12, -3, -105, -93), C.FLAGS);
    // the soft floor of the playground by the pavilion
    paint(disc(...at(101, -46), 4.6, 16), C.RUBBER);
  },
  shapes(s) {
    palace(s); entrance(s); villas(s); gardens(s); grounds(s); beach(s);
    s.playground(at(101, -46), 4, 61);
    // the pines of the garden behind the palace, and the belt of them along the eastern boundary
    for (const [u, v, r] of [[62, 86, 4.6], [69, 90, 5], [78, 87, 4.4], [86, 92, 5.2], [95, 88, 4.6], [99, 96, 4], [64, 98, 4.8], [73, 101, 5.2], [83, 104, 4.4], [91, 101, 3.8], [99, 108, 4.2], [61, 110, 4], [68, 112, 3.6], [59, 122, 4.4], [64, 130, 3.8]])
      s.tree(at(u, v), r, "pine", u * 3 + v);
    for (let v = 12; v < 200; v += 6.5) for (const u of [152, 158.5]) { const q = at(u + hash(v, u, 3370) * 3, v + hash(v, u, 3371) * 3); if (inside(ZONES.dome, ...q)) s.tree(q, 3 + hash(v, u, 3372) * 1.4, "pine", v * 7 + u); }
    for (const [u, v, r] of [[-8, 56, 3.4], [-12, 52, 3], [-6, 50, 2.6], [-10, 38, 2.6], [-5, 22, 2.4], [3, 58, 2.2], [-3, 68, 1.6], [2, -92, 3.4], [8, -96, 4], [15, -93, 4.2], [20, -99, 3.6], [12, -101, 3.6], [-4, -90, 2.8], [120, -92, 3.6], [126, -97, 4], [124, -86, 3], [134, -102, 3], [-4, -62, 3], [2, -58, 3.4], [-6, -74, 2.6], [-2, -40, 2.6]])
      s.tree(at(u, v), r, "leaf", u * 11 + v);
    for (const [i, [u, v]] of [[10, 100], [33, 76.6], [5, 70], [-9, 106], [45, -68], [20, -72], [118, -71], [50, -100], [12, -36], [70, -30], [50, 8], [8, 9], [75, 20], [110, -3], [40, 20], [80, 26]].entries()) s.person(...at(u, v), 1300 + i);
    for (const p of [WEST_POOL, MIDDLE_POOL, EAST_POOL]) s.crowd(p, 9, p.length);
    // the basins and the villas' lagoon shine at night
    for (const p of [WEST_POOL, MIDDLE_POOL, EAST_POOL, CHANNEL, KIDS, OVAL, CANAL]) glow(s, p);
    for (let i = 0; i < 27; i++) { const a = CANAL[i], b = CANAL[i + 1], d = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = s.heightAt(...m); s.box(...m, d, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.3, g - 0.2, g + 0.06, s.plain(0xf3ead8, 0xf3ead8, { airy: true, neon: 0x2ac0e0 })); }
  },
  tree: treeAt,
};

/** A smooth open line through points given in pairs of the hotel's metres. */
function curve3(q: number[]): P[] {
  const p: P[] = Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2], q[i * 2 + 1]]), g = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))], out: P[] = [];
  for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < 5; k++) { const t = k / 5, f = (j: 0 | 1) => 0.5 * (2 * g(i)[j] + (g(i + 1)[j] - g(i - 1)[j]) * t + (2 * g(i - 1)[j] - 5 * g(i)[j] + 4 * g(i + 1)[j] - g(i + 2)[j]) * t * t + (3 * g(i)[j] - g(i - 1)[j] - 3 * g(i + 1)[j] + g(i + 2)[j]) * t ** 3); out.push(at(f(0), f(1))); }
  out.push(at(...p.at(-1)!));
  return out;
}
