// Aydinbey Queen's Palace & Spa across the dirt road south-west of the park, measured off the satellite pictures of 2026 (roofs shifted back to their feet),
// OpenStreetMap's outline of the hotel (924709088), the hotel's own and guests' photographs and Street View of Camlik Caddesi (2024) for the road front: a long wing and a wing at right angles to it at the south,
// both under a steep grey roof with white dormers (long wing: an arcade with a planted terrace, then two white and two orange floors of balconies; south wing: a tall
// glazed ground floor and two floors), the porte-cochere with the gold name, three pools with dark blue whirls, the glazed indoor pool, the water park with its
// concrete tower and slides at the north, loungers, the garden of red gravel and pots, the yard, the wall and sign by the road, the shop and the house at the south.
import type { P } from "../geo.ts";
import { area, hash, inside, thick, walk } from "../grid.ts";
import { curve, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { CP, PPM } from "../geo.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

// the hotel's own axes: `a` north-north-west up the long wing, `b` east across it, from the south-west corner
const O: P = [23245, 12046], U: P = [-0.3563, 0.9344], V: P = [0.9344, 0.3563], S_: P = [-U[0], -U[1]];
const at = (a: number, b: number): P => [O[0] + U[0] * a + V[0] * b, O[1] + U[1] * a + V[1] * b];
const span = (a0: number, a1: number, b0: number, b1: number): P[] => [at(a0, b0), at(a0, b1), at(a1, b1), at(a1, b0)];
const ab = (x: number, y: number): [number, number] => [(x - O[0]) * U[0] + (y - O[1]) * U[1], (x - O[0]) * V[0] + (y - O[1]) * V[1]];

const WHITE = 0xf1efe8, CREAM = 0xd9cfbd, TAUPE = 0xb9ab98, ORANGE = 0xd08a3a, TILE = 0x4b4e57, GLASS = 0x33434f, RAIL = 0x6d8592;
const CORNICE = 14.6, EAVE = 15.2, RIDGE = 18.4;

// pools: the long one in three reaches, the slide pool, the children's octagon
const POOL: P[] = [[23262, 12098], [23278.2, 12104.2], [23268.6, 12131], [23258, 12127.2], [23250, 12149.6], [23253, 12150.8], [23246, 12167.7], [23235.8, 12164.7], [23241.3, 12149], [23248.6, 12134]];
const SLIDEPOOL: P[] = [[23233, 12198.3], [23237.7, 12186], [23248.8, 12189.9], [23244, 12202]];
const OCTAGON: P[] = Array.from({ length: 8 }, (_, k): P => [23263.7 + Math.cos(0.39 + k * 0.785) * 4.1, 12170.7 + Math.sin(0.39 + k * 0.785) * 4.1]);

// the front: the yard of grey setts, the bed of red gravel with its pots, the lawn behind the south wall
const YARD: P[] = [[23246, 12046], [23243, 12020], [23282, 12020], [23300, 12020], [23312, 12019], [23312, 12030], [23298, 12065], [23294, 12064]];
const GRAVEL: P[] = [[23273, 12054], [23294.5, 12061.5], [23299.5, 12027], [23282.5, 12027], [23284.5, 12036], [23281, 12048]];

function ground(g: Parameters<NonNullable<Resort["ground"]>>[0]) {
  g.paint(ZONES.queens, C.TERRACE);
  // the planted strip between the hotel's wall and the dirt road, and the lawn behind the north end
  g.paint([[23276, 12200], [23262, 12262], [23251, 12256], [23262, 12215], [23272, 12185], [23283, 12150], [23294, 12110], [23303, 12066], [23312, 12020], [23316, 12020], [23300, 12085], [23280, 12150]], C.WOODS);
  g.paint([[23190, 12232], [23186, 12210], [23194, 12212], [23206, 12218], [23213, 12234], [23206, 12246]], C.LAWN);
  // the pale walk under the palms along the arcade
  g.paint(span(41, 134, 26, 33), C.SIDEWALK);
  g.paint(YARD, C.PAVERS);
  g.paint(GRAVEL, C.BARK);
  g.way([...GRAVEL, GRAVEL[0]], 1.7, C.PAVERS);
  g.ring(GRAVEL, 0.35, C.PLAZA);
  g.paint([[23222, 11998], [23250, 11985], [23300, 12000], [23312, 12018], [23258, 12018], [23240, 12040]], C.PAVERS);
  g.paint([[23277, 12001], [23299, 12003], [23301, 12015], [23279, 12016]], C.LAWN);
  g.paint([[23223, 11999], [23233, 12004], [23246, 12032], [23242, 12045], [23231, 12028]], C.GARDEN);
}

/** A tapering band of dark tiles in a pool's floor. */
function whirl(s: Stage, l: P[], w0: number, w1: number, colour = 0x1d4f86) {
  const q: P[] = [];
  for (let i = 0; i + 1 < l.length; i++) for (let k = 0; k < 6; k++) { const t = k / 6, a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(l.length - 1, i + 2)], f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); q.push([f(0), f(1)]); }
  q.push(l.at(-1)!);
  const z = s.heightAt(...q[0]);
  for (let i = 0; i + 1 < q.length; i++) for (const p of thick([q[i], q[i + 1]], w0 + (w1 - w0) * (i / (q.length - 1)), true)) s.prism(p, z - 0.2, z + 0.06, s.plain(colour, colour));
}
const spiral = ([x, y]: P, r0: number, r1: number, from: number, turns: number): P[] => Array.from({ length: Math.ceil(Math.abs(turns) * 10) + 1 }, (_, k, ) => { const t = k / Math.ceil(Math.abs(turns) * 10), a = from + turns * 6.2832 * t, r = r0 + (r1 - r0) * t; return [x + Math.cos(a) * r, y + Math.sin(a) * r] as P; });

/** A steep roof of tiles round a flat top: four slopes over a plan in the hotel's axes, each rising `inset` inwards from its eave. `ends`: which of south and north are hipped. */
function mansard(s: Stage, a0: number, a1: number, b0: number, b1: number, ends: [boolean, boolean], inset = 3.2) {
  const g = s.heightAt(...at(a0, b0)), eave = g + EAVE, k = (RIDGE - EAVE) / inset, o = O[0] * V[0] + O[1] * V[1], o2 = O[0] * U[0] + O[1] * U[1];
  const slope = (p: P[], plane: [number, number, number], rc = TILE) => s.prism(p, eave - 0.15, g + RIDGE, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: TILE, rc, plane });
  const s0 = ends[0] ? inset : 0, s1 = ends[1] ? inset : 0;
  slope([at(a0, b0), at(a0 + s0, b0 + inset), at(a1 - s1, b0 + inset), at(a1, b0)], [k * V[0], k * V[1], eave - k * (o + b0)]);
  slope([at(a0, b1), at(a1, b1), at(a1 - s1, b1 - inset), at(a0 + s0, b1 - inset)], [-k * V[0], -k * V[1], eave + k * (o + b1)], 0x5a5e68);
  if (ends[0]) slope([at(a0, b0), at(a0, b1), at(a0 + inset, b1 - inset), at(a0 + inset, b0 + inset)], [k * U[0], k * U[1], eave - k * (o2 + a0)], 0x44474f);
  if (ends[1]) slope([at(a1, b1), at(a1, b0), at(a1 - inset, b0 + inset), at(a1 - inset, b1 - inset)], [-k * U[0], -k * U[1], eave + k * (o2 + a1)], 0x5a5e68);
}

/** One dormer: a white frame standing out of the slope, its window facing `out` (the unit vector), `u` along its front. */
function dormer(s: Stage, q: P, u: P, out: P, z: number, k: number) {
  s.box(q[0], q[1], u, 2.5, 1.9, z + 0.5, z + 2.25, s.plain(WHITE, 0xd6d4cf));
  const lit = hash(k, 5101) < 0.55;
  s.box(q[0] + out[0] * 0.98, q[1] + out[1] * 0.98, u, 1.95, 0.1, z + 0.75, z + 2, s.plain(GLASS, GLASS, lit ? { neon: 0xffd48a } : {}));
}

function hotel(s: Stage) {
  const { prism, box, plain, heightAt, turn, rooms } = s, { bar } = parkKit(s);
  const g = heightAt(...at(60, 10)), flat = (p: P[], z0: number, z1: number, wc: number, rc = wc, o: object = {}) => prism(p, g + z0, g + z1, plain(wc, rc, o));
  /** A long thin thing along the long wing (`along` U) or across it. */
  const bit = (a: number, b: number, la: number, lb: number, z0: number, z1: number, wc: number, o: object = {}) => box(...at(a, b), U, la, lb, g + z0, g + z1, plain(wc, wc, o));

  // ---- the long wing ----
  // the arcade with its terrace: the ground floor stands out towards the pools, a hedge along its edge
  flat(span(20, 171, 0.6, 26), -0.5, 4.2, CREAM, 0xcfc6b6);
  bit(95.5, 25.5, 151, 0.9, 4.2, 4.95, 0x4f7f38);
  for (let a = 24; a < 170; a += 9.5) turn(...at(a, 24), [[g + 4.2, 0.4], [g + 4.75, 0.75], [g + 4.9, 0.7]], 0x8a6a52);
  // the ground floor to the gardens in the west: tall dark windows between pale piers
  for (let a = 22.5, k = 0; a < 170; a += 3.7, k++) bit(a, 0.55, 2.5, 0.12, 0.3, 3.4, GLASS, hash(k, 5102) < 0.35 ? { neon: 0xffc878 } : {});
  // rooms: four floors behind balconies; the two upper ones between orange fins
  flat(span(20, 171, 1.15, 21.4), 4.2, CORNICE, 0xc9bfae);
  for (let f = 0; f < 4; f++) {
    const z = 4.2 + f * 2.6;
    if (f) { flat(span(20, 171.1, -0.05, 22.55), z - 0.14, z + 0.14, WHITE); if (f === 2) flat(span(20, 171.3, -0.35, 22.85), z - 0.32, z + 0.14, WHITE); }
    bit(95.5, 0.06, 151, 0.1, z + 0.14, z + 1.12, RAIL, { airy: true });
    for (let a = 21.9, k = 0; a < 170; a += 3.7, k++) { bit(a, 1.08, 2.3, 0.1, z + 0.2, z + 2.2, GLASS); if (f < 2) bit(a + 1.85, 0.55, 0.16, 1.05, z + 0.1, z + 2.45, WHITE, { airy: true }); }
  }
  for (let a = 23.75; a < 171; a += 3.7) bit(a, 0.45, 0.55, 1.2, 9.4, CORNICE, ORANGE);
  rooms([at(170, 1), at(20, 1)], g + 4.3, 4, 2.6, 3.7, 0.36);
  // the white cornice and the roof over it
  flat(span(20, 171.4, -0.45, 22.95), CORNICE, EAVE, WHITE, 0xdedbd2);
  mansard(s, 20, 167, -0.1, 22.6, [false, false]);
  // the north end of the roof rounds down to its eave
  prism(span(163, 171.4, -0.1, 22.6), g + EAVE - 0.15, g + EAVE, { roof: Roof.VAULT, slope: (RIDGE - EAVE) / 4.2, wall: Wall.PLAIN, wc: 0xc9bfae, rc: TILE });
  flat(span(20, 167, 3, 19.5), EAVE, RIDGE, 0xc4c0b8, 0x646872);
  // ---- the south wing ----
  flat(span(0.9, 20, 0, 53.5), -0.5, 8.1, CREAM, 0xcfc6b6);
  flat(span(1.15, 20, 0, 53.5), 8.1, CORNICE, TAUPE);
  flat(span(-0.2, 20.2, -0.2, 53.8), 7.75, 8.2, WHITE, 0xdedbd2);
  // ground floor: glazed bays between stone piers to the east of the entrance, a narrow window in the western corner
  for (let b = 29, k = 0; b < 53; b += 6.1, k++) { bit(0.85, b + 3.05, 0.12, 5.2, 0.35, 5.8, 0x2f3d47, { neon: 0xc99452 }); for (let e = 1.3; e < 5.2; e += 1.3) bit(0.76, b + 0.45 + e, 0.1, 0.14, 0.35, 5.8, 0x8d918f); }
  for (let b = 29; b <= 53.5; b += 6.1) bit(0.55, b, 0.8, 0.9, 0, 7.8, CREAM);
  bit(0.85, 5.5, 0.12, 1.6, 0.3, 5.2, GLASS);
  // the entrance: glass doors under the porch, above them a glazed hall two floors high
  bit(0.82, 20.2, 0.14, 14.5, 0.2, 4.9, 0x26333c, { neon: 0xd9a860 });
  for (let b = 13.6; b <= 27; b += 2.2) bit(0.72, b, 0.1, 0.16, 0.2, 4.9, 0x9a9488);
  turn(...at(0.2, 20.2), [[g, 1.5], [g + 3.2, 1.5], [g + 3.35, 1.65], [g + 3.6, 1.6]], 0x4c5b66);
  bit(0.95, 20.3, 0.14, 15.4, 8.3, CORNICE - 0.2, 0x2b3a46, { neon: 0x8a6a3c });
  for (let b = 12.6; b <= 28; b += 2.2) bit(0.8, b, 0.1, 0.18, 8.3, CORNICE - 0.2, 0x76827f);
  for (const z of [10.6, 12.7]) bit(0.82, 20.3, 0.1, 15.4, z, z + 0.16, 0x76827f);
  for (const b of [12, 28.6]) bit(0.6, b, 0.9, 0.9, 8.1, CORNICE, CREAM);
  // the rooms: white balconies with glass before them, orange fins between
  for (const [f, z] of [8.2, 11.4].entries()) {
    for (const [k, b] of [2.2, 6.4, 30.7, 34.1, 37.6, 41, 44.4, 47.9, 51.3].entries()) {
      flat(span(-0.55, 1.2, b - 1.35, b + 1.35), z - 0.1, z + 0.18, WHITE);
      bit(-0.5, b, 0.1, 2.7, z + 0.18, z + 1.15, RAIL, { airy: true });
      for (const e of [-1.3, 1.3]) bit(0.1, b + e, 1.2, 0.08, z + 0.18, z + 1.15, RAIL, { airy: true });
      bit(1.08, b, 0.1, 2.1, z + 0.2, z + 2.45, GLASS, hash(k, f, 5103) < 0.6 ? { neon: 0xffcf7a } : {});
      bit(-0.52, b, 0.06, 2.6, z - 0.06, z + 0.1, WHITE, { airy: true, neon: 0xffc06a });   // the lamps under every balcony
    }
  }
  for (const b of [0.25, 4.3, 29, 32.4, 35.85, 39.3, 42.7, 46.15, 49.6, 53.2]) bit(0.35, b, 1.3, 0.6, 8.2, CORNICE, b < 10 ? CREAM : 0xe59a3e);
  // roof: cornice, slopes, seven dormers over the rooms, the western end rounded
  flat(span(-0.7, 20.4, -0.45, 54), CORNICE, EAVE, WHITE, 0xdedbd2);
  mansard(s, -0.3, 20, 4.4, 53.6, [true, false]);
  { const b0 = 53.6, k = (RIDGE - EAVE) / 3.2; prism([at(-0.3, b0), at(20, b0), at(16.8, b0 - 3.2), at(2.9, b0 - 3.2)], g + EAVE - 0.15, g + RIDGE, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: TILE, rc: 0x5a5e68, plane: [-k * V[0], -k * V[1], g + EAVE + k * (O[0] * V[0] + O[1] * V[1] + b0)] }); }
  prism(span(-0.3, 22, -0.3, 9), g + EAVE - 0.15, g + EAVE, { roof: Roof.VAULT, slope: (RIDGE - EAVE) / 4.65, wall: Wall.PLAIN, wc: WHITE, rc: TILE });
  flat(span(2.9, 20, 8, 50.4), EAVE, RIDGE, 0xc4c0b8, 0x646872);
  // west dormers down the long wing, east ones too (their tops are seen), south ones over the rooms
  for (let a = 24, k = 0; a < 163; a += 3.7, k++) { dormer(s, at(a, 1.65), U, [-V[0], -V[1]], g + EAVE, k); dormer(s, at(a, 20.85), U, V, g + EAVE, k + 90); }
  for (let k = 0; k < 7; k++) dormer(s, at(1.45, 30.4 + k * 3.45), V, S_, g + EAVE, k + 200);
  // light strips that run round at night
  for (const [z, b] of [[CORNICE, -0.5], [9.4, -0.42]]) bit(95.5, b, 151, 0.08, z - 0.04, z + 0.1, 0xe9dcc4, { airy: true, neon: 0xffa648 });
  for (const [z, a] of [[CORNICE, -0.76], [7.95, -0.28]]) bit(a, 27, 0.08, 53.6, z - 0.02, z + 0.12, 0xe9dcc4, { airy: true, neon: 0xffa648 });
  // the roof's furniture: two rows of panels down the middle, plant rooms, a rail round the top
  const room = (a: number, b: number) => (a > 59 && a < 71 && b < 16) || (a > 114 && a < 127 && b < 16);
  for (let a = 25, k = 0; a < 162; a += 3.4, k++) for (const b of [8.6, 13.4]) if (!room(a, b)) { bit(a, b, 2.5, 3.4, RIDGE + 0.3, RIDGE + 0.55, 0xd3d8dc); bit(a, b, 0.16, 3.4, RIDGE + 0.55, RIDGE + 0.6, 0x8d979f); if (hash(k, b, 5104) < 0.18) bit(a + 1.6, b + 2.4, 0.9, 0.9, RIDGE, RIDGE + 0.9, 0xb9bec1); }
  for (let b = 8; b < 49; b += 3.4) for (const a of [7.4, 12.6]) if (!(a > 10 && b < 32)) { bit(a, b, 3.4, 2.5, RIDGE + 0.3, RIDGE + 0.55, 0xd3d8dc); bit(a, b, 3.4, 0.16, RIDGE + 0.55, RIDGE + 0.6, 0x8d979f); }
  for (const b of [3.3, 19.2]) bit(93.5, b, 147, 0.07, RIDGE + 0.6, RIDGE + 0.7, 0x9aa0a2, { airy: true });
  for (const [a0, a1] of [[61, 69], [116, 125]]) { flat(span(a0, a1, 6, 15), RIDGE, RIDGE + 2.4, 0xe4ded3, 0xe9e2da); flat(span(a0 + 1.5, a0 + 4.5, 8, 11), RIDGE + 2.4, RIDGE + 3.2, 0xb9bec1, 0xc9ced1); }
  // the white stair tower where the wings meet
  flat(span(11, 23.5, 16, 31), -0.5, 20.6, 0xe9e4da, 0xead9cc);
  for (const z of [9.2, 12.4]) bit(17.3, 23.5, 12.7, 15.2, z, z + 1.3, 0x4a5a66);
  flat(span(13, 21, 19, 30), 20.6, 21.5, WHITE, 0xead9cc);

  // ---- the porch ----
  flat(span(-11.5, 1.1, 10.8, 31.2), 5.3, 6.9, 0x8f806b, 0xdcc4b0);
  flat(span(-8, -2.5, 16, 24.5), 6.9, 6.98, 0xcfb29c);
  for (const b of [15.5, 26.5]) { bit(-9, b, 1.1, 1.1, 0, 5.3, 0xa29480); bit(-9, b, 1.5, 1.5, 0, 0.25, 0xc8453a); }
  { const text = "AYDINBEY QUEEN'S PALACE & SPA", cell = 1 / (PPM * V[0]), q = at(-11.6, 21);   // one letter dot to a column of the picture
    box(q[0], q[1], V, wide(text) * cell + 0.6, 0.12, g + 5.3, g + 6.9, plain(0x4f4538, 0x8f806b, { bright: true, sign: { text, colours: [0xffd873], cell, rise: 1 / PPM / CP, left: 0.3, up: 0.3 } })); }
  // the gold leaves over the name
  { const foot: P3 = [...at(-11.5, 19), g + 6.9]; for (const [db, h] of [[-2.6, 0.9], [-1.1, 2.3], [0.5, 2.8], [2.3, 1.8]]) { const q = at(-11.5, 19 + db); bar(foot, [q[0], q[1], g + 6.9 + h], 0.12, 0xe8c35a, 0xffd873, 0.34); } }
  for (let b = 14; b < 29; b += 3.4) for (let a = -9.5; a < 0; a += 3.2) bit(a, b, 0.25, 0.25, 5.24, 5.3, 0xfff0c4, { airy: true, neon: 0xffe6a8 });
}

/** The indoor pool in front of the south wing: a house of glass under a dark vault, a terrace behind it at the height of the arcade's. */
function indoor(s: Stage) {
  const { prism, box, plain, heightAt } = s, g = heightAt(...at(32, 40));
  prism(span(20, 26.5, 26, 53.5), g - 0.5, g + 4.2, plain(CREAM, 0xcfc6b6));
  box(...at(26.3, 39.75), V, 27.5, 0.12, g + 4.2, g + 5.2, plain(RAIL, RAIL, { airy: true }));
  prism(span(26.5, 40.5, 31, 53), g - 0.5, g + 3, { roof: Roof.FLAT, wall: Wall.GLASS, wc: 0x56616a, rc: 0x3a4450 });
  prism(span(26.3, 40.8, 30.7, 53.3), g + 3.4, g + 3.5, { roof: Roof.VAULT, slope: 0.24, wall: Wall.PLAIN, wc: 0x46505a, rc: 0x2f3a46 });
  for (let b = 31; b <= 53; b += 2.75) { let q: P3 | null = null; for (let k = 0; k <= 8; k++) { const t = k / 8, w: P3 = [...at(26.4 + t * 14.3, b), g + 3.6 + Math.sqrt(1 - (2 * t - 1) ** 2) * 1.72]; if (q) s.add({ k: "limb", from: q, to: w, r0: 0.09, r1: 0.09, c: 0x8b98a3, airy: true, dark: true }); q = w; } }
  for (let k = 0; k < 7; k++) { const q = at(23, 29 + k * 3.6); s.turn(q[0], q[1], [[g + 4.2, 0.4], [g + 4.9, 0.4], [g + 5, 0.1]], 0x8a5a4a); }
}

/** Loungers side by side from one point to another, their heads to `head`; `shade`: a white parasol behind every so many, open or folded. */
function loungers(s: Stage, p: P, q: P, head: P, shade = 0, seed = 1) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.35));
  for (let k = 0; k <= n; k++) {
    const x = p[0] + ((q[0] - p[0]) * k) / n, y = p[1] + ((q[1] - p[1]) * k) / n;
    s.lounger([x, y], head, hash(seed, k, 5105) < 0.85 ? 0xf8f6f0 : 0x8fc0dc);
    if (shade && k % shade === 1) { const w: P = [x + head[0] * 1.3, y + head[1] * 1.3], z = s.heightAt(...w); if (hash(seed, k, 5106) < 0.55) s.parasol(w, 0xf4f1e8, 1.45); else { s.turn(...w, [[z, 0.08], [z + 2.4, 0.08]], 0xd9d3c6); s.turn(...w, [[z + 1, 0.16], [z + 1.5, 0.34], [z + 2.6, 0.05]], 0xf4f1e8); } }
  }
}

/** A kiosk or bar by the eastern wall: cream walls, a hipped roof of dark tiles. */
function house(s: Stage, [x, y]: P, l: number, w: number, h = 3.3) {
  const z = s.heightAt(x, y), [a, b] = ab(x, y);
  s.prism(span(a - l / 2, a + l / 2, b - w / 2, b + w / 2), z - 0.4, z + h, { wall: Wall.PLAIN, wc: 0xe4d9c4, rc: 0xd9d2c4 });
  s.prism(span(a - l / 2 - 0.6, a + l / 2 + 0.6, b - w / 2 - 0.6, b + w / 2 + 0.6), z + h, z + h + 0.3, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: 0x464a54 });
  for (let e = -l / 2 + 1.4; e < l / 2 - 0.8; e += 2.4) s.box(...at(a + e, b - w / 2 - 0.05), U, 1.3, 0.1, z + 0.9, z + 2.4, s.plain(GLASS, GLASS, { neon: 0xd9a860 }));
}

function waterpark(s: Stage) {
  const { box, prism, plain, heightAt, turn, canopy } = s, { flume } = parkKit(s);
  const g = heightAt(23236, 12200), RED = 0xc9302a, W = 0xf4f4f0, BLUE = 0x1f74c4, SKY = 0x8fd0e8, GREEN = 0x2faa4a, ORANGE_ = 0xe8702a, YELLOW = 0xf2c230, GREY = 0xc4cbce;
  // the tower: a frame of concrete with three decks and rails
  const c: P = [23232, 12212.5], u: P = [0.94, 0.34], n: P = [-0.34, 0.94], corner = (e: number, f: number): P => [c[0] + u[0] * e + n[0] * f, c[1] + u[1] * e + n[1] * f];
  for (const e of [-3.2, 0, 3.2]) for (const f of [-2.6, 2.6]) box(...corner(e, f), u, 0.55, 0.55, g, g + 11.2, plain(0xcbbfa8));
  for (const z of [3.8, 7.4, 11]) { box(...c, u, 7.6, 6.4, g + z, g + z + 0.35, plain(0xd9cfbc, 0xbdb6a8)); for (const f of [-3.1, 3.1]) box(...corner(0, f), u, 7.6, 0.08, g + z + 0.35, g + z + 1.35, plain(0x8d979c, 0x8d979c, { airy: true })); for (const e of [-3.75, 3.75]) box(...corner(e, 0), n, 6.2, 0.08, g + z + 0.35, g + z + 1.35, plain(0x8d979c, 0x8d979c, { airy: true })); }
  for (let k = 0; k < 16; k++) box(...corner(-4.6, -2.6 + k * 0.33), u, 1.5, 0.36, g, g + 0.45 + k * 0.68, plain(0xb4ada0, 0xc9c3b6));
  const mast = (q: P, h: number) => turn(...q, [[g, 0.24], [g + h, 0.2]], GREY);
  // the wide blue chute with the name down its white middle, the green one beside it: straight into the pool
  const AYD: P3[] = [[23230.6, 12210, 7.4], [23232.6, 12205.6, 4.4], [23234.7, 12201.2, 1], [23235.3, 12199.6, 0.45]];
  flume(AYD, 2.7, [BLUE], { water: false, post: 4 });
  flume(AYD.map(([x, y, z]): P3 => [x, y, z + 0.32]), 1.35, [W], { water: false, post: 99 });
  for (let k = 1; k < 8; k++) { const t = k / 9; box(23230.8 + 4.2 * t, 12209.6 - 9 * t, [0.42, -0.9], 0.5, 0.9, g + 7.4 - 6.4 * t + 0.72, g + 7.4 - 6.4 * t + 0.82, plain(0xd99a2c)); }
  flume([[23234, 12212, 11], [23235.6, 12207.4, 6.4], [23237.4, 12202.2, 1.3], [23238, 12200.7, 0.5]], 1.45, [GREEN], { post: 4 });
  // the striped tube beside it and the yellow and orange trough that winds round behind
  flume([[23235.2, 12213, 7.6], [23238.4, 12210.6, 5], [23239.8, 12206.6, 2.6], [23240.6, 12202.6, 0.9], [23241, 12201.3, 0.6]], 1.35, [RED, W], { tube: true, each: 1.6 });
  flume([[23235, 12215, 7.5], [23238.5, 12219.5, 6.6], [23244, 12220.5, 6], [23247, 12217, 5.2], [23244, 12214, 4.4], [23240.5, 12216, 3.6], [23238.6, 12212, 2.8], [23242.4, 12208.6, 1.8], [23243.2, 12204, 0.7], [23243.4, 12202.2, 0.5]], 1.5, [YELLOW, ORANGE_], { each: 2.6, post: 5 });
  // the red and white coil west of the tower, down to the end of the pool
  flume([[23229.5, 12214, 11.2], ...s.coil([23222.5, 12214], 4.4, 40, 1.9, 10.6, 4).map(q => q as P3), [23223, 12208, 3], [23227.6, 12204.4, 1.6], [23232.2, 12200.4, 0.7], [23233.6, 12198.8, 0.5]], 1.35, [RED, W], { tube: true, each: 2.3, post: 6 });
  for (const q of [[23218.2, 12214], [23222.5, 12218.3], [23224, 12209.8]] as P[]) mast(q, 9);
  // the blue and white tube into the great bowl, and out of it into the run-out lane
  const bowl: P = [23247, 12209.5];
  flume([[23235.4, 12214.4, 11.2], [23239.5, 12219, 10.4], [23245.5, 12219.6, 9.4], [23249.5, 12216.5, 8.4], [23245.5, 12214, 7.4], [23243.6, 12211.6, 6.2], [23244.4, 12208.4, 5]], 1.45, [BLUE, W, SKY, W], { tube: true, each: 2.4, post: 6 });
  for (let k = 0; k < 12; k++) { const from = k * 0.5236, col = k % 2 ? BLUE : SKY, ring = (r: number, a: number): P => [bowl[0] + Math.cos(a) * r, bowl[1] + Math.sin(a) * r];
    prism([ring(3.2, from), ring(4.7, from), ring(4.7, from + 0.53), ring(3.2, from + 0.53)], g + 3.6, g + 5.6, plain(col, W));
    prism([ring(0.9, from), ring(3.2, from), ring(3.2, from + 0.53), ring(0.9, from + 0.53)], g + 3.6, g + 4.1, plain(col, k % 2 ? W : SKY)); }
  for (const [dx, dy] of [[-2.8, -1.4], [2.8, -1.4], [0, 3]]) mast([bowl[0] + dx, bowl[1] + dy], 3.7);
  flume([[23247.4, 12208, 3.6], [23250.4, 12206, 2.4], [23249.4, 12202.6, 1], [23248, 12201, 0.35]], 1.6, [SKY], { tube: true });
  flume([[23248, 12201, 0.2], [23249.6, 12196, 0.2], [23251.6, 12190.4, 0.2]], 1.9, [BLUE, W, SKY], { each: 2.6, post: 99 });
  turn(23251.8, 12189.8, [[g, 1.3], [g + 0.6, 1.2], [g + 1, 0.5]], BLUE);
  // a yellow chute at the back
  flume([[23232, 12216, 7.6], [23233, 12221.5, 5.6], [23239.6, 12224, 3.6], [23246, 12222.4, 2.2], [23248, 12217.6, 1], [23250.6, 12213, 0.4]], 1.3, [0xf3dc7a], { post: 5 });
  // the children's blue slide into the octagon, a white spray mushroom
  flume([[23262.2, 12176.6, 2.2], [23263.6, 12174.4, 1.1], [23263.8, 12172.6, 0.35]], 1.4, [BLUE], { post: 1 });
  box(23261.8, 12177.6, [0.94, 0.34], 1.8, 1.8, g, g + 2.2, plain(0x3b4f8a, 0x2a86c8));
  turn(23265.4, 12170, [[g, 0.16], [g + 1.8, 0.16], [g + 1.9, 1.1], [g + 2.3, 0.2]], 0xf4f4f0);

  // the bar with the dark roof north-east of the slides, the timber pergola beside it, the half-round stage at the north end
  house(s, [23248.4, 12229], 14, 5.4, 3.4);
  s.slats([[23238.6, 12236.6], [23243.6, 12225], [23240, 12223.4], [23235, 12235]], 3, 0x8a6a4a, 1.1);
  { const z = heightAt(23221, 12248), arc_: P[] = Array.from({ length: 13 }, (_, k): P => { const a = Math.PI * (1 + k / 12) + 0.36; return [23221 + Math.cos(a) * 7.4, 12250 + Math.sin(a) * 7.4]; });
    const p: P[] = [...arc_, [23225.6, 12256.4], [23214.8, 12252.4]];
    prism(p, z - 0.3, z + 0.5, plain(0xd9d2c4, 0xb49a7c));
    prism([p[0], p[3], [23224.4, 12251], [23217.6, 12248.6]], z + 0.5, z + 0.55, plain(0x8a5a40, 0x8a5a40));
    prism(p, z + 4, z + 4.5, { roof: Roof.PLAIN, wc: WHITE, rc: 0x454955, airy: true });
    for (const q of [p[0], p[3], p[6], p[9], p[12]]) turn(...q, [[z, 0.22], [z + 4, 0.22]], WHITE);
    box(23219, 12253.4, [0.94, 0.34], 10, 0.4, z, z + 4, plain(0x55586a, 0x454955)); }
  // wooden deck chairs and tables on the north terrace
  for (let k = 0; k < 22; k++) { const x = 23226 + hash(k, 5107) * 15, y = 12233 + hash(k, 5108) * 24; if (inside(ZONES.queens, x, y) && s.clear(x, y, 1.2) && !(x > 23233 && y < 12238)) s.table([x, y], 0xd9c3a0, k, 0x8a6242); }
  for (const q of [[23214, 12236], [23221, 12236], [23206, 12232], [23233, 12250]] as P[]) s.parasol(q, 0xf4f1e8, 1.6);

  // the long light roof over the restaurant's terrace beside the arcade: pale bays, a blue edge
  { const z = heightAt(...at(150, 31)); canopy(span(134, 169, 26.5, 37), 3.4, 0xd8d0c0, {}, 0xb9bec1); for (let a = 136.4; a < 169; a += 3.3) box(...at(a, 31.75), V, 10.5, 0.45, z + 3.75, z + 3.9, plain(0x9a968c, 0x9a968c, { airy: true })); box(...at(151.5, 26.9), U, 35, 0.5, z + 3.75, z + 3.95, plain(0x3f6f9f, 0x4f7fae, { airy: true }));
    for (let a = 137; a < 168; a += 4.4) for (const b of [29, 33.5]) s.table(at(a, b), 0xeee6d8, 1.93, 0x4a3a30); }
}

function yard(s: Stage) {
  const { box, prism, plain, heightAt, turn, car, coach, palm, canopy, tree } = s, g = heightAt(23275, 12035);
  // the round bed before the porch, the flower beds with cycads either side of it
  turn(23269.6, 12038.8, [[g, 2.9], [g + 0.45, 2.9], [g + 0.5, 2.5]], 0xd9d2c4);
  palm([23269.6, 12038.8], 3.6, 7, 2.4); turn(23269.6, 12038.8, [[g + 0.4, 2.5], [g + 0.9, 2], [g + 1.4, 0.6]], 0x3f6f30);
  for (const [a, b] of [[-9, 8.5], [-6, 10], [-10.5, 11.5]]) { const q = at(a, b); turn(...q, [[heightAt(...q), 1.7], [heightAt(...q) + 0.35, 1.5]], 0x5f8a34); s.bush(q[0] + 0.3, q[1], 0.8, b); palm([q[0] - 0.6, q[1] + 0.4], 2.4, a * 7 + b, 1.5); }
  // the pots on the gravel, in their slanting rows, and the olive trees at the corners
  for (let j = 0, k = 0; j < 9; j++) for (let i = 0; i < 8; i++, k++) { const q: P = [23274 + i * 3.5 + (j % 2) * 1.7 + j * 0.25, 12053 - j * 3.2 + i * 0.9]; if (!inside(GRAVEL, ...q) || ![[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]].every(([x, y]) => inside(GRAVEL, q[0] + x, q[1] + y))) continue;
    const z = heightAt(...q); turn(...q, [[z, 0.45], [z + 0.5, 0.82], [z + 0.62, 0.78]], 0xd4b894); turn(...q, [[z + 0.6, 0.6], [z + 0.9 + hash(k, 5109) * 0.5, 0.35], [z + 1.5 + hash(k, 5110) * 0.6, 0.08]], hash(k, 5111) < 0.3 ? 0x7f9a4a : 0x46702f); }
  for (const q of [[23301, 12058], [23301.5, 12047], [23295.6, 12019], [23272, 12058.6]] as P[]) tree(q, 1.9, "leaf", Math.round(q[1]), 3.4);
  // cars aslant in the two rows either side of the porch's yard
  for (let k = 0; k < 8; k++) car(23251.6 + k * 1.16, 12043.6 - k * 2.85, [0.95, 0.31], 8100 + k, hash(k, 5112) < 0.75 ? 0xf4f4f2 : undefined);
  for (let k = 0; k < 6; k++) car(23277.2 + k * 1.25, 12045.6 - k * 3.05, [0.87, 0.5], 8200 + k, hash(k, 5113) < 0.75 ? 0xf4f4f2 : 0x23282c);
  // the white coaches and vans parked nose to tail along the east side
  for (const [x, y, long] of [[23299.6, 12085.6, 8], [23302.2, 12073.5, 10], [23305.4, 12059, 9], [23308.3, 12042, 11], [23310, 12028.5, 6]]) coach(x, y, [0.22, -0.975], long, 0xf4f4f2);
  // the striped awning, the white annex and the gate by the road
  canopy([[23300.2, 12027], [23304.6, 12026.2], [23303.4, 12050], [23299, 12050.6]], 3, 0xd9c9a8);
  for (let y = 12028.5; y < 12049; y += 3.4) box(23302.3 - (y - 12027) * 0.052, y, [0.999, -0.05], 4.3, 0.45, g + 3.35, g + 3.45, plain(0xa89878, 0xa89878, { airy: true }));
  { const p: P[] = [[23296.8, 12052.4], [23301.4, 12053.2], [23299.8, 12064.6], [23295.2, 12063.8]]; prism(p, g - 0.4, g + 3.4, { wall: Wall.PLAIN, wc: 0xf1efe8, rc: 0xe9e9e6 }); box(23297.9, 12056, [0.14, 0.99], 1.2, 4.6, g + 0.9, g + 2.2, plain(GLASS)); }
  s.rail([[23283, 12024], [23306, 12023]], 0xf1efe8, 0.1);
  s.block([[23282.6, 12023.4], [23306, 12022.4], [23306, 12023.2], [23282.6, 12024.2]], 1, 0xf1efe8, 0xf4f1ea);
  canopy([[23261, 12019.5], [23270, 12020.6], [23269, 12027], [23260, 12025.8]], 2.8, 0xc9bfa8);
  coach(23281, 12021.4, [0.99, 0.14], 12, 0xf4f4f2);
  s.block([[23258, 12016.2], [23289.5, 12018], [23289.4, 12019], [23257.9, 12017.2]], 1.6, 0xf1efe8, 0xf4f1ea);
  for (const x of [23261.6, 23267]) s.block([[x, 12012], [x + 4.6, 12012.5], [x + 4.3, 12016], [x - 0.3, 12015.5]], 2.6, 0xe9dfa0, 0xe4d88a);
  for (const [x, y, u] of [[23266.6, 12010, [0.1, 1]], [23269.6, 12009.6, [0.1, 1]], [23288.4, 11995.6, [0.15, 1]], [23292.4, 11995.8, [0.15, 1]], [23296, 11997, [0.2, 1]], [23303, 12007, [1, 0.4]], [23282, 11993.6, [0.2, 1]]] as [number, number, P][]) car(x, y, u, Math.round(x * 7), x > 23290 ? 0x8a2f2c : 0xf4f4f2);
  for (const [x, y] of [[23279, 12013], [23285, 12011], [23292, 12013], [23298, 12010], [23283, 12004]]) palm([x, y], 6.5);
  // the dark tiled house behind the trees at the south-west and the white metal hall below it
  { const p: P[] = [[23232.5, 12013], [23243.5, 12016.5], [23240, 12027.5], [23229, 12024]], z = heightAt(23236, 12020); prism(p, z - 1.5, z + 3.4, { wall: Wall.SCHOOL, wc: 0xd9d2c4, rc: 0xd9d2c4 }); prism([[23231.8, 12012], [23244.6, 12016], [23240.4, 12028.6], [23228, 12024.6]], z + 3.4, z + 3.7, { roof: Roof.HIP, slope: 0.62, wc: 0xe9e2d4, rc: 0x3f434d }); }
  // that hall is the Antik Shopping Center (Street View): its open front to the road, a blue fascia with the name. The ground rises again south of the park's level
  { const p: P[] = [[23235.6, 11984], [23253, 11990], [23247.5, 12006], [23230, 11999.6]], z = heightAt(23244.3, 11987), u: P = [0.945, 0.326], q = (t: number, out: number): P => [23235.6 + u[0] * t + u[1] * out, 11984 + u[1] * t - u[0] * out], text = "ANTIK SHOPPING CENTER", cell = 1 / (PPM * u[0]);
    prism(p, z - 2.5, z + 5, { wall: Wall.PLAIN, wc: 0xc9c4ba, rc: 0xf1f0ea }); prism(p, z + 5, z + 5.2, { roof: Roof.METAL, wc: 0xf4f4f0, rc: 0xeeeee8 });
    box(...q(9.2, 0.08), u, 17.6, 0.12, z, z + 2.9, plain(0x2f3338, 0x2f3338, { neon: 0xb98a50 }));
    for (let t = 1.2; t < 18; t += 1.6) box(...q(t, 0.5), u, 0.7, 0.6, z, z + 0.7 + hash(t, 5122), plain([0xd9482f, 0xf0c33c, 0x2f8fc0, 0xf4f4f0][Math.round(t) % 4]));
    box(...q(9.2, 0.25), u, 18.4, 0.3, z + 3, z + 4.6, plain(0x1f3f8a, 0x2a52a8, { bright: true, sign: { text, colours: [0xf4f4f0], cell, rise: 1 / PPM / CP, left: (18.4 - wide(text) * cell) / 2, up: 0.35 } })); }
  // cypresses between the shop and the drive
  for (let k = 0; k < 8; k++) tree([23251.6 + k * 1.05, 11989 + k * 3.1], 1.3, "cypress", 5200 + k, 8 + hash(k, 5123) * 3);
  // the road front: a wall of rough tan stone with pale pillars and lamps, the gold-framed sign on its tall pole, flags by the car park, fan palms on the lawn
  { const a: P = [23271, 11975.5], b: P = [23312, 11981], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let t = 0; t <= l; t += 2.28) { const x = a[0] + u[0] * t, y = a[1] + u[1] * t, z = heightAt(x, y), post = Math.round(t / 2.28) % 3 === 0;
      box(x, y, u, 2.34, 0.45, z - 0.6, z + 1.6, { wall: Wall.STONE, wc: 0xb4946c, rc: 0xf1ede2 });
      if (post) { box(x, y, u, 0.8, 0.8, z - 0.6, z + 2.4, { wall: Wall.STONE, wc: 0xece5d4, rc: 0xf6f3ea }); box(x, y, u, 0.35, 0.35, z + 2.4, z + 2.9, plain(0x3a3f44, 0x2d3238, { neon: 0xffd48a })); } } }
  { const q: P = [23303, 11983], u: P = [0.99, 0.13], z = heightAt(...q), cell = 1 / (PPM * u[0]), name = (text: string, up: number): void => box(q[0] + 0.13 * 0.3, q[1] - 0.99 * 0.3, u, 4.2, 0.1, z + up, z + up + 1.2, plain(0x23282c, 0x23282c, { bright: true, sign: { text, colours: [0xe8c35a], cell, rise: 1 / PPM / CP, left: (4.2 - wide(text) * cell) / 2, up: 0.1 } }));
    turn(...q, [[z, 0.28], [z + 6.4, 0.24]], 0xc9a45a);
    box(...q, u, 4.8, 0.45, z + 6.4, z + 10.4, plain(0xc9a45a, 0xc9a45a)); box(q[0], q[1] - 0.06, u, 4.4, 0.5, z + 6.6, z + 10.2, plain(0x23282c, 0x3a3f44));
    name("AYDINBEY", 7.9); name("QUEEN'S", 6.7);
    for (const [e, h] of [[-0.9, 9.6], [-0.3, 10.1], [0.3, 10.1], [0.9, 9.6]]) s.add({ k: "limb", from: [q[0], q[1] - 0.36, z + 9.1], to: [q[0] + e, q[1] - 0.36, z + h], r0: 0.08, r1: 0.18, c: 0xe8c35a, neon: 0xffd873 }); }
  s.flags([[23295.6, 11991], [23300.4, 11992]], 4, [0xe30a17, 0x1f3f8a, 0xf4f4f0, 0xd8b65a]);
  for (const [x, y] of [[23273.5, 11982], [23279, 11984.5], [23290, 11980.5], [23298, 11984], [23307, 11987], [23284, 11996]]) palm([x, y], 8 + hash(x, 5124) * 2.5);
}

export const queens: Resort = {
  name: "queens", zone: ZONES.queens,
  ground,
  lamps: [
    // the walk under the arcade, the eastern promenade, the water park, the yard and the drive
    [at(48, 31.5), at(132, 31.5)], [[23290, 12098], [23281, 12131], [23272, 12160], [23264, 12192], [23258, 12215], [23249, 12244]],
    [[23226, 12178], [23250, 12187]], [[23227, 12204], [23219, 12228], [23230, 12248]], [[23247, 12030], [23256, 12020], [23294, 12019]], [[23272, 12057], [23295, 12064]],
    [[23282, 12106], [23272, 12131], [23258, 12128]], [[23266, 12146], [23256, 12166], [23248, 12178]], [[23258, 12182], [23254, 12197], [23258, 12210]], [[23262, 12041], [23276, 12038]],
  ],
  pools: [{ p: POOL, rim: 0.8 }, { p: SLIDEPOOL, rim: 0.8 }, { p: OCTAGON, rim: 0.7, c: C.AZURE, bathers: false }],
  edges: [
    // the wall along the dirt road, pale with a rail
    { l: [[23303, 12066], [23296, 12092], [23288, 12122], [23282, 12150], [23275, 12180], [23268, 12205], [23262, 12230], [23257, 12252]], kind: "wall", h: 1.3, c: 0xe4dccb },
    { l: [[23221, 12258], [23206, 12244], [23193, 12231], [23191, 12212]], kind: "wall", h: 1.4, c: 0xe4dccb },
    { l: [[23243, 12050], [23233, 12030], [23224, 12000]], kind: "hedge", h: 2, w: 2 },
  ],
  shapes(s: Stage) {
    const { palm, crowd, heightAt, table, turn, footbridge, tree } = s;
    // the lamps under water along the pools' edges, which make them shine at night
    for (const p of [POOL, SLIDEPOOL, OCTAGON]) walk([...p, p[0]], 2.6, 1.3, (x, y, dx, dy) => { const z = heightAt(x, y), n = area(p) > 0 ? 1 : -1; s.box(x - dy * n * 0.45, y + dx * n * 0.45, [dx, dy], 1.5, 0.3, z - 0.1, z + 0.04, s.plain(0x7fdcea, 0x7fdcea, { neon: 0x4fd8f0 })); });
    // the whirls: a ring and a crescent in the northern reach, the long S and the curled wave in the southern one
    whirl(s, [[23238.6, 12162], [23245, 12161], [23249, 12156], [23249.6, 12150], [23247, 12145.6], [23244, 12143.4]], 0.2, 1.6);
    whirl(s, spiral([23243.6, 12154], 0.4, 3, 4.4, -1.25), 0.45, 1);
    whirl(s, [[23249.4, 12136], [23252, 12129.6], [23256, 12124.6], [23262.4, 12122.6], [23265.6, 12118.6], [23264.6, 12114.6]], 1.3, 1.9);
    whirl(s, [[23264.6, 12114.6], [23261, 12110], [23260.6, 12105], [23263.4, 12101.2], [23268.4, 12101.4], [23272.6, 12105]], 1.9, 0.4);
    whirl(s, spiral([23267.6, 12108.6], 0.4, 3.5, 0.4, 1.3), 0.45, 1.1);
    whirl(s, [[23253.6, 12124], [23258.6, 12117.6], [23265, 12114.6], [23271, 12111.6]], 0.3, 1.1, 0x3f86b8);
    for (const e of [0, 2.6]) whirl(s, [[23239.4 + e, 12188.2 + e * 0.35], [23242.6 + e, 12191], [23242.8 + e, 12196.4]], 1, 0.3);
    for (let k = -2; k <= 2; k++) whirl(s, [[23262.4, 12169.4], [23263.6 + k * 1.3, 12173 - Math.abs(k) * 0.4]], 0.25, 0.6, 0x3f6f9a);
    footbridge([23243.4, 12135.8], [23255.2, 12140.4], 2.4, 1.3, 0x4a3a32, 0x2c2a2c);
    { const q: P = [23249.3, 12137]; turn(...q, [[heightAt(...q) + 2, 0.5], [heightAt(...q) + 2.2, 0.55]], 0xe8602a); }
    hotel(s);
    indoor(s);
    waterpark(s);
    yard(s);

    // palms down the walk under the arcade, café tables between them
    for (let a = 46; a < 134; a += 11.4) palm(at(a, 30.6), 7.6 + hash(Math.round(a), 5114), Math.round(a), 2.3);
    for (let a = 98; a < 130; a += 3.6) table(at(a, 28.4), 0x5a4a40, 1.9, 0x2d2a28);
    for (let a = 44; a < 90; a += 3.4) if (hash(Math.round(a), 5115) < 0.6) s.lounger(at(a, 29), V);
    // the red tables under their square parasol, east of the long pool
    for (let y = 12144; y < 12163; y += 2.9) for (let x = 23258.6 + (12163 - y) * 0.3; x < 23267.6 + (12163 - y) * 0.3; x += 2.9) table([x, y], 0xc23b32, 1.2, 0x9a2a24);
    { const q: P = [23268.6, 12150], z = heightAt(...q); turn(...q, [[z, 0.12], [z + 2.6, 0.12]], 0xd9d3c6); s.box(...q, [0.94, 0.36], 4.2, 4.2, z + 2.6, z + 2.85, { roof: Roof.HIP, slope: 0.4, wc: 0xd9c9a8, rc: 0xd9c9a8 }); }
    house(s, [23262, 12195], 8, 8.5);
    house(s, [23269, 12177.5], 9, 7);
    house(s, [23275, 12158], 5.5, 5);
    s.canopy([[23258, 12183], [23264, 12185], [23262.6, 12190], [23256.6, 12188]], 2.8, 0x2a62c0);
    for (let k = 0; k < 14; k++) turn(23256 + k * 0.62, 12183 + k * 0.21, [[heightAt(23260, 12185), 0.1], [heightAt(23260, 12185) + 1, 0.1]], [0xd9482f, 0xf0c33c, 0x2f8fc0, 0x3f9a4f][k % 4]);

    // loungers and parasols as they stand in the satellite picture: rows that face the pools
    const E: P = V, W: P = [-V[0], -V[1]];
    loungers(s, [23272.6, 12128.4], [23280.6, 12105.6], E, 4, 11);
    loungers(s, [23276, 12129.6], [23284, 12107], E, 4, 12);
    loungers(s, [23259.6, 12131], [23267.2, 12134], U, 3, 13);
    loungers(s, [23257.8, 12135.4], [23265.6, 12138.4], U, 3, 14);
    loungers(s, [23256.4, 12139.6], [23262.4, 12142], U, 3, 15);
    loungers(s, [23254.6, 12150.6], [23248.6, 12166], E, 5, 16);
    loungers(s, [23259.6, 12151], [23253.6, 12167], E, 0, 17);
    loungers(s, [23230.6, 12179], [23243.8, 12183.6], U, 0, 18);
    loungers(s, [23231.8, 12175.4], [23245, 12180], U, 0, 19);
    loungers(s, at(132, 39.6), at(159, 39.6), W, 5, 20);
    loungers(s, at(36 + 7, 55), at(70, 55), E, 3, 21);
    loungers(s, [23260.4, 12183], [23255, 12197], E, 3, 22);
    loungers(s, [23256, 12213], [23261.4, 12199], E, 4, 23);
    for (const q of [[23281, 12117], [23278, 12124], [23256, 12160], [23247, 12176], [23233, 12170], [23240, 12172], [23253, 12182], [23249, 12213]] as P[]) s.parasol(q, 0xf4f1e8, 1.5);

    for (const [x, y, h] of [[23268.6, 12141.6, 7.4], [23280, 12133, 6.8], [23285.4, 12104, 7], [23251.6, 12172, 6], [23256, 12207, 6.4], [23229, 12223, 6], [23214, 12224, 7], [23245.4, 12183, 5.6], [23230, 12231, 6], [23221, 12231, 6.6], [23285, 12088, 6]]) palm([x, y], h, Math.round(x * 3 + y));
    // the trees east of the long pool that lean over the loungers
    for (const [x, y, r] of [[23278, 12148, 3.6], [23281.6, 12139, 3], [23276, 12165, 2.6], [23289, 12095, 3.2], [23293, 12084, 3.4], [23287, 12117, 2.6], [23261, 12222, 2.8], [23259, 12236, 2.6], [23193, 12220, 3], [23199, 12227, 2.4],
      [23283, 12156, 3.2], [23280, 12161, 2.8], [23276, 12173, 3], [23274, 12183, 2.6], [23271, 12190, 3], [23269, 12199, 2.6], [23266, 12209, 2.8], [23285, 12143, 2.6], [23287, 12131, 3], [23290, 12124, 2.8], [23292, 12108, 3.4], [23296, 12096, 2.8], [23298, 12074, 2.2]]) tree([x, y], r, hash(x, 5116) < 0.45 ? "pine" : "leaf", Math.round(x + y));

    crowd(POOL, 10, 5117);
    crowd([[23230, 12170], [23252, 12176], [23246, 12185], [23228, 12180]], 7, 5118);
    crowd([[23262, 12102], [23284, 12106], [23272, 12134], [23256, 12128]], 9, 5119);
    crowd([[23256, 12024], [23282, 12028], [23276, 12044], [23258, 12040]], 6, 5120);
    crowd(curve([[23224, 12236], [23240, 12240], [23232, 12256]]), 5, 5121);
  },
  // the trees of the strip along the dirt road and by the gardens; none on the hotel, its pools or yards
  tree(x: number, y: number) {
    const [a, b] = ab(x, y);
    if (b > 57 && a > 45) return x > 23262 && y < 12162 ? "pine" : x > 23280 - (y - 12150) * 0.3 ? "leaf" : null;
    return a < 40 && (b < -4 || y < 12005) ? "leaf" : null;
  },
};
