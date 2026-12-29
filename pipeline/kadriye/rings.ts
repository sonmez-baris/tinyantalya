// The round buildings between the water park and the avenue, and the Turtle Coaster: the entrance hall (a ring of white pergola panels on columns round a
// grey court with a swirl and a blue mosaic round), the Poseidon food court (a ring roof with coloured glass panes round a blue pool with a star island and
// Poseidon's fountain), the lawn roofs between them, the long building with white arches, and ProSlide's Turtle Coaster (opened 2023, 434–457 m, four
// flying saucers) with its station under a giant painted turtle. Plans and outlines from the satellite picture of 2026; heights and the coaster's line from
// photographs (the drone view over the Poseidon ring was solved as a camera and its track points projected back onto the ground), the park map.
import type { P } from "../geo.ts";
import { area, hash, inside, lengthOf, slice, walk } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { arc, rect, unit } from "../kundu/resort.ts";
import { ccw } from "../craft.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex } from "../shapes.ts";
import { IVORY, parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

const HALL: P = [23548.6, 12335.5], FOUNTAIN: P = [23548.2, 12333], RING: P = [23469.8, 12374.6], TURTLE: P = [23547.5, 12281];
const pol = ([x, y]: P, r: number, deg: number): P => { const a = (deg * Math.PI) / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
const sector = (c: P, r0: number, r1: number, a0: number, a1: number): P[] => ccw([pol(c, r0, a0), pol(c, r1, a0), pol(c, r1, a1), pol(c, r0, a1)]);
const round = (c: P, r: number, n = 48): P[] => arc(c, r, 0, 360 - 360 / n, n - 1);

/** The lawn-roofed house between the two rings: concentric with both, seen from above on the satellite picture. */
const LAWN: P[] = ccw([[23478.5, 12346.5], [23486.6, 12318.5], [23506.6, 12322], ...arc(HALL, 43.7, 198, 108, 16), [23530.4, 12389], [23503, 12403.5], [23499, 12397.5], ...arc(RING, 31.8, 47, -52, 16), [23490.4, 12350.9]] as P[]);
/** The long house: its green roof, the white terrace along its south-east side, the row of white arches along the north-west. */
const LONG: P[] = [[23491.4, 12413.6], [23509, 12407.2], [23532.4, 12451.6], [23514.6, 12459.4]];
const TERRACE: P[] = [[23509, 12407.2], [23516.5, 12402.3], [23542.6, 12447.6], [23532.4, 12451.6]];
const ARCHED: P[] = [[23491.4, 12413.6], [23495.7, 12413.5], [23518.7, 12457.9], [23514.6, 12459.4]];

/** The south end of the curved sod-roofed house north of us (the butterfly beach draws it): nothing green of ours under its roof. */
const SOD_HOUSE: P[] = [[23493, 12461], [23501, 12461], [23509, 12464], [23514, 12470], [23516, 12478], [23546, 12486], [23537, 12458], [23528, 12464], [23520, 12469], [23514, 12462], [23505, 12457], [23494, 12457]];

// ---- the coaster's line: x, y, height, the colour from here on, 1 where the trough is open with windows -------------------
const R = 0xe5383b, O = 0xf6801f, Y = 0xfdd022, G = 0x4cb93a, T = 0x12a892, B = 0x2375d8, V = 0x7c40bd, K = 0xe4408f, A = 0x29aee0;
type Way = [number, number, number, number, 1?];
/** From the western saucer by the Poseidon ring: down, up the long green and blue chute, round the saucer over the lazy river, back and on to the turtle. */
const OUTER: Way[] = [[23436.1, 12376.2, 5.4, V], [23435.3, 12374.3, 5.4, K], [23434.9, 12372.2, 5.4, R], [23435, 12369.8, 5.6, O], [23435.6, 12367.3, 5.8, Y], [23436.2, 12364.2, 6.1, G, 1], [23436.2, 12362.3, 6.8, G, 1], [23437, 12359.7, 7.6, G, 1], [23437.7, 12356.7, 8.5, T, 1], [23438.6, 12353.6, 9.1, B, 1], [23438.2, 12351.8, 9.7, V], [23437.1, 12349.7, 10, K], [23435.1, 12347.2, 10, R], [23433.6, 12343.6, 9.6, O], [23431.1, 12342, 9.3, Y], [23428, 12340.6, 8.8, G], [23424.6, 12341.4, 8.2, G], [23421.6, 12344, 7.8, Y], [23421, 12347.6, 7.4, O], [23422.4, 12351, 7.2, R], [23425, 12353, 7, K], [23428, 12353.6, 6.7, V], [23431.4, 12353.6, 6.4, B], [23434.8, 12352.4, 6.2, B], [23440, 12350.9, 6, G], [23444.3, 12348, 6, G], [23448.2, 12346.2, 6.8, T, 1], [23455.7, 12340.5, 8, K, 1], [23461.6, 12337, 8.5, V, 1], [23466, 12334.5, 9, B, 1], [23468.4, 12334.9, 9, T, 1], [23471.4, 12334.7, 9, G], [23474.7, 12329.5, 9, Y], [23480, 12320, 8.6, O], [23486, 12312, 8.2, R], [23492, 12306, 7.6, Y], [23496.6, 12302.8, 6.4, O], [23501, 12305.2, 5.6, R], [23505.6, 12302.6, 5.3, K], [23505.6, 12297.6, 5.2, V], [23502, 12295, 5.1, B, 1], [23507, 12293, 5.2, B, 1], [23512, 12292, 4.9, T, 1], [23516, 12290, 4.6, G, 1], [23520, 12288.4, 4.2, G, 1], [23525, 12287.4, 3.9, Y, 1], [23530, 12286.4, 3.6, Y], [23538, 12286, 3.3, B]];
/** From the turtle the other way: over the windowed dip by the Poseidon ring into the western saucer. */
const INNER: Way[] = [[23445.6, 12378.2, 5.6, G], [23449.2, 12376.1, 6.1, Y], [23448.6, 12373.6, 7, O], [23448.1, 12370.4, 8, R], [23448.4, 12367.6, 8.5, R], [23450.4, 12364.8, 8.5, K], [23451.4, 12362, 8, V, 1], [23451.9, 12359.8, 7.4, B, 1], [23451.3, 12357.9, 6.6, G, 1], [23449.7, 12356.2, 6, Y, 1], [23447.6, 12354.9, 6, R, 1], [23447.5, 12352.8, 6.4, K, 1], [23449.1, 12349.4, 7.2, B, 1], [23450.3, 12346.3, 8.2, A, 1], [23450.4, 12344.3, 8.9, G, 1], [23450.8, 12342, 9.4, G, 1], [23452.9, 12337.4, 9.6, Y], [23454.2, 12335.2, 9.6, O], [23458, 12332, 9.6, R], [23462.2, 12328.7, 9.5, K], [23465.6, 12326.9, 9.5, V], [23465.8, 12329.8, 9.3, B, 1], [23464.4, 12332.2, 9.1, T, 1], [23461.8, 12332.6, 9, T, 1], [23460.6, 12329.8, 8.9, G, 1], [23462.6, 12326, 8.8, G, 1], [23467, 12322.6, 8.5, Y], [23472.6, 12320.4, 8.2, O], [23478, 12317, 7.8, R], [23483.6, 12310.4, 7.2, K], [23489.4, 12299.2, 6.2, G], [23488, 12294.6, 6, G], [23489.6, 12290.8, 5.9, Y], [23493.4, 12289.2, 5.8, O], [23497.6, 12290, 5.6, R, 1], [23504, 12287.6, 5, K, 1], [23511, 12285.6, 4.6, V, 1], [23518, 12284.4, 4.2, B, 1], [23525, 12283.4, 3.8, B, 1], [23530.6, 12282.8, 3.5, B], [23538, 12283, 3.2, G]];
/** The rainbow turn-round east of the station. */
const EAST: Way[] = [[23556, 12286.4, 3.3, R], [23560, 12290.2, 3.9, O], [23565, 12290.8, 4.4, Y], [23568.6, 12287.4, 4.9, G], [23568, 12282.4, 5, T], [23564.4, 12278.6, 4.6, B], [23560, 12277.6, 3.9, V], [23556, 12278.8, 3.3, K]];
/** The four flying saucers: centre, height, the colours of their twelve sectors from the west round, their rim tube from one angle to another where the runs
 * above do not already go round them, and how high the back of an overturned one stands. */
const SAUCERS: { c: P; z: number; gores: number[]; from: number; to: number; rim: number[]; back?: number }[] = [
  { c: [23440.7, 12376.2], z: 5.3, gores: [K, R, O, 0xffac1c, Y, 0xa8d62c, G, 0x1f9e55, T, A, B, V], from: 38, to: 200, rim: [G, G, 0x1f9e55, T, B, B, V] },
  { c: [23427, 12347.2], z: 7, gores: [Y, 0xa8d62c, G, 0x1f9e55, T, 0x19c0d0, A, B, V, K, R, O], from: -70, to: 190, rim: [V, B, T, G, G] },
  // the pair back to back west of the station: the overturned one and the low one
  { c: [23493.2, 12294.6], z: 5.6, gores: [G, 0xa8d62c, Y, 0xffac1c, O, R, O, Y, 0xa8d62c, G, T, A], from: 0, to: 0, rim: [], back: 2.8 },
  { c: [23501, 12300.2], z: 4.7, gores: [R, O, R, O, 0xffac1c, O, R, K, R, O, 0xffac1c, O], from: 0, to: 0, rim: [] },
];
const TRACKS = [OUTER, INNER, EAST];
/** Is there nothing of ours within `r` metres of this point? For what satellites took for trees. */
const clearOfRides = (x: number, y: number, r: number) => TRACKS.every(t => t.every(([a, b]) => Math.hypot(a - x, b - y) > r)) && SAUCERS.every(({ c }) => Math.hypot(c[0] - x, c[1] - y) > 6 + r);

/** White walls of a house with pilasters, two rows of dark windows and a cornice, on the sides one sees. */
function facade(s: Stage, p: P[], h: number, o: { gap?: number; lit?: number } = {}) {
  const g = s.heightAt(...p[0]), gap = o.gap ?? 3.4, q = ccw(p);
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[0] - a[0] < 0.3 || l < 0.4) return;
    const u = unit(a, b), n: P = [u[1], -u[0]], at = (t: number, out: number): P => [a[0] + u[0] * t + n[0] * out, a[1] + u[1] * t + n[1] * out];
    s.box(...at(l / 2, 0.18), u, l, 0.36, g + h - 0.9, g + h - 0.35, s.plain(IVORY, 0xfaf6ec, { airy: true }));
    const k = Math.max(1, Math.round(l / gap)), w = l / k;
    for (let j = 0; j < k; j++) {
      s.box(...at(j * w + 0.2, 0.18), u, 0.45, 0.4, g, g + h - 0.9, s.plain(0xfbf8f0, IVORY, { airy: true }));
      if (w < 2) continue;
      const lit = hash(Math.round(a[0] * 3) + j, Math.round(a[1]), 71) < (o.lit ?? 0.5);
      s.box(...at((j + 0.55) * w, 0.04), u, w * 0.45, 0.14, g + 0.3, g + h * 0.52, s.plain(0x46525c, 0x46525c, { airy: true, neon: lit ? 0xffca74 : undefined }));
      s.box(...at((j + 0.55) * w, 0.04), u, w * 0.4, 0.14, g + h * 0.62, g + h - 1.4, s.plain(0x56646f, 0x56646f, { airy: true, neon: lit ? 0xe8b060 : undefined }));
    }
  });
}

/** A white column on a square base with its capital. */
function column(s: Stage, q: P, g: number, h: number, r = 0.36) {
  s.box(...q, [1, 0], r * 3, r * 3, g, g + 0.75, s.plain(IVORY, 0xfaf6ec, { airy: true }));
  s.add({ k: "lathe", x: q[0], y: q[1], prof: [[g + 0.75, r], [g + h - 0.5, r * 0.84], [g + h - 0.2, r * 1.5], [g + h, r * 1.5]], tex: Tex.FLUTES, c: IVORY, seed: Math.round(q[0] + q[1]), neon: 0x6e5c40 });
}

/** The entrance hall: two rings of columns, three white ring beams and between them hundreds of white panels; open to the south-east, where the way comes in. */
function hall(s: Stage) {
  const { bar, ledge } = parkKit(s);
  const g = s.heightAt(...HALL), H = 7.6, open = (a: number) => a > -43 && a < -15;
  for (const [r, n, off] of [[31.3, 44, 3], [38.7, 52, 1]]) for (let k = 0; k < n; k++) { const a = ((k * 360) / n + off) % 360, t = a > 180 ? a - 360 : a; if (!open(t)) column(s, pol(HALL, r, t), g, H - 0.55); }
  for (let a = -180; a < 180; a += 4) {
    if (open(a + 2)) continue;
    for (const [r, w, top] of [[30.6, 1, H], [35, 0.55, H - 0.1], [39.1, 1.1, H]]) s.prism(sector(HALL, r, r + w, a, a + 4.05), g + top - 0.6, g + top, s.plain(IVORY, 0xfbf8f1, { neon: r !== 35 ? 0xe6c795 : undefined }));
  }
  for (let a = -180, k = 0; a < 180; a += 2.4, k++) if (!open(a)) for (const [r, l] of [[33.3, 3.5], [37.35, 3.6]]) s.box(...pol(HALL, r, a), unit(HALL, pol(HALL, 1, a)), l, 1.08, g + H - 0.45, g + H - 0.2, s.plain(0xe4dccb, k % 7 === 3 ? 0xe2d6c2 : k & 1 ? 0xf3e9da : 0xede2d2, { airy: true }));
  // the ends of the ring by the way in: a pier each
  for (const a of [-43, -15]) for (const r of [31.2, 38.8]) s.box(...pol(HALL, r, a), [1, 0], 1.4, 1.4, g, g + H, s.plain(IVORY, 0xfbf8f1));
  // round bay trees in stone tubs along the inner edge of the court
  for (const [x, y] of [[23534, 12360.4], [23537.4, 12362], [23541, 12362.6], [23543.8, 12361], [23551.6, 12361.4], [23554.8, 12360.6], [23558.2, 12358.6], [23561.2, 12357.4], [23564.8, 12353.2], [23565.8, 12350.6], [23530.6, 12356.4], [23527.8, 12353.8], [23526.2, 12350.6], [23523.8, 12348.2], [23522.8, 12343.6], [23520.8, 12341.6], [23520.8, 12335], [23518.9, 12334], [23521.2, 12327.8], [23522.3, 12324.8], [23568.6, 12346], [23570.6, 12340.6]] as P[]) {
    s.turn(x, y, [[g, 0.75], [g + 0.55, 0.9]], 0xd8ccb4, Tex.STONE); s.tree([x, y], 1.25, "leaf", Math.round(x * 3 + y), 2.6);
  }
  // the fountain: a ring of pale stone, a mosaic basin, jets and a white shell in the middle
  const [fx, fy] = FOUNTAIN;
  for (let a = 0; a < 360; a += 12) s.prism(sector(FOUNTAIN, 5.3, 6, a, a + 12.1), g, g + 0.55, s.plain(0xe9dfca, 0xf6f0e2));
  s.turn(fx, fy, [[g, 0.9], [g + 0.5, 0.7], [g + 1.3, 1.1], [g + 1.6, 1.15]], IVORY, Tex.STONE);
  s.turn(fx, fy, [[g + 1.6, 0.4], [g + 2.6, 0.25], [g + 3.4, 0.1]], 0xe2f7fb);
  for (let k = 0; k < 10; k++) { const q = pol(FOUNTAIN, 3.9, k * 36); bar([q[0], q[1], g], [q[0], q[1], g + 1.2], 0.17, 0xe2f7fb, k & 1 ? 0x4fd0ff : 0x9a6cff); }
  for (let k = 0; k < 8; k++) s.lamp(pol(FOUNTAIN, 17, k * 45 + 10), 3.6);
  for (let k = 0; k < 8; k++) { const q = pol(FOUNTAIN, 7.6, k * 45 + 20); s.turn(...q, [[g, 0.22], [g + 0.5, 0.18], [g + 0.62, 0.3]], 0x4a4f55); }
  // a low rock garden with the wall of red rock that keeps the turtle's station apart
  ledge(arc(HALL, 41.4, -126, -66, 12), 3, 2.4, 771);
  for (let a = 215; a < 320; a += 6) { const q = pol(HALL, 28.4 + hash(a, 3) * 1.2, a); if (hash(a, 5) < 0.8) s.bush(q[0], q[1], 0.8 + hash(a, 7) * 0.6, a); }
  s.crowd(round(HALL, 24, 24), 38, 41);
}

const PANES = [0x3f78c4, 0x3f78c4, 0xc9503f, 0xf0c53c, 0x8a8f95, 0x4a9a8c, 0x9c6a52, 0xe39a44, 0xa7c8e8, 0xd9d2c2];

/** The Poseidon ring: columns, a ring roof of white ribs with three rows of coloured glass between two white cornices, tables under it. */
function foodCourt(s: Stage) {
  const g = s.heightAt(...RING), H = 5.8;
  for (const [r, n] of [[19, 24], [24.2, 28]]) for (let k = 0; k < n; k++) column(s, pol(RING, r, (k * 360) / n + 4), g, H - 0.5, 0.33);
  for (let a = 0; a < 360; a += 5) for (const [r, w, top] of [[18.3, 0.9, H], [21.1, 0.25, H - 0.1], [22.85, 0.25, H - 0.1], [24.5, 0.9, H]]) s.prism(sector(RING, r, r + w, a, a + 5.05), g + top - (w > 0.5 ? 0.65 : 0.2), g + top, s.plain(IVORY, 0xfbf8f1, { airy: w < 0.5, neon: w > 0.5 ? 0xf0d8b0 : undefined }));
  for (let a = 0, k = 0; a < 360; a += 6, k++) {
    s.box(...pol(RING, 21.9, a), unit(RING, pol(RING, 1, a)), 5.4, 0.3, g + H - 0.3, g + H - 0.05, s.plain(IVORY, 0xfbf8f1, { airy: true }));
    for (const [j, r] of [20.15, 21.98, 23.68].entries()) {
      const h = hash(k, j, 811); if (h < 0.14) continue;
      const c = pick(PANES, hash(k, j, 812));
      s.prism(sector(RING, r - 0.68, r + 0.68, a + 0.75, a + 5.25), g + H - 0.3, g + H - 0.18, s.plain(c, c, { airy: true, neon: h > 0.6 ? c : undefined }));
    }
  }
  // tables and yellow chairs in the shade, people among them
  for (let a = 8; a < 360; a += 14) { if (hash(a, 815) < 0.25) continue; const q = pol(RING, 21.6 + (hash(a, 816) - 0.5) * 1.6, a); s.table(q, 0xf4f1ea, a, hash(a, 817) < 0.6 ? 0xf0b23c : 0x3f6f8a); s.person(...pol(RING, 20.2, a + 5), 8200 + a); }
  // the food counters behind the columns on the north-west: CHEF POINT with its striped awning
  for (const [x, y, c] of [[23453.6, 12398.6, 0xd9482f], [23446.4, 12391.4, 0xe58fa8]] as [number, number, number][]) {
    const u = unit(RING, [x, y]), n: P = [-u[1], u[0]];
    s.box(x, y, n, 4.4, 3, g, g + 3, s.plain(0xe9dfca, 0xf1ece0));
    for (let k = -3; k <= 3; k++) s.box(x - u[0] * 1.9 + n[0] * k * 0.6, y - u[1] * 1.9 + n[1] * k * 0.6, n, 0.62, 1, g + 2.4, g + 2.65, s.plain(k & 1 ? c : 0xf8f4ec, k & 1 ? c : 0xf8f4ec, { airy: true }));
  }
  s.board(23453.6, 12396.6, g + 3, "CHEF POINT", 1, 0xf8f4ec, 0xb5532e);
}

/** A standing or sitting sea god: legs, chest, head with white hair and beard, a trident. */
function god(s: Stage, [x, y]: P, z: number, k: number, sitting: boolean) {
  const { bar } = parkKit(s), skin = 0x3b86b8, gold = 0xd9a62a, green = 0x2f8a5c, h = k;
  if (sitting) for (const e of [-0.55, 0.55]) { bar([x + e * h, y - 0.2, z + 0.9 * h], [x + e * h * 1.2, y - 1.3 * h, z + 0.8 * h], 0.34 * h, skin); bar([x + e * h * 1.2, y - 1.3 * h, z + 0.8 * h], [x + e * h * 1.2, y - 1.5 * h, z - 0.6 * h], 0.28 * h, gold); }
  else for (const e of [-0.3, 0.3]) bar([x + e * h, y, z], [x + e * h * 0.8, y, z + 1.5 * h], 0.3 * h, skin);
  const hip = z + (sitting ? 0.9 : 1.5) * h;
  bar([x, y - 0.25, hip], [x, y, hip + 0.35 * h], 0.62 * h, green);
  bar([x, y, hip + 0.3 * h], [x, y, hip + 1.5 * h], 0.5 * h, skin, undefined, 0.6 * h);
  bar([x - 0.45 * h, y - 0.3 * h, hip + 1.45 * h], [x + 0.45 * h, y - 0.3 * h, hip + 1.45 * h], 0.3 * h, green);
  bar([x, y, hip + 2.2 * h], [x, y, hip + 2.3 * h], 0.44 * h, 0xf4f1ea);
  bar([x, y - 0.35 * h, hip + 2.1 * h], [x, y - 0.4 * h, hip + 1.65 * h], 0.3 * h, 0xf4f1ea);
  bar([x - 0.5 * h, y, hip + 1.4 * h], [x - 1.2 * h, y - 0.4 * h, hip + 1.1 * h], 0.2 * h, skin);
  bar([x + 0.5 * h, y, hip + 1.4 * h], [x + 1.1 * h, y - 0.2 * h, hip + 0.8 * h], 0.2 * h, skin);
  s.rod([x - 1.25 * h, y - 0.4 * h], z - 0.3, [x - 1.35 * h, y - 0.4 * h], hip + 3.9 * h, 0.09, 0xd9dcdb);
  for (const e of [-0.35, 0, 0.35]) s.rod([x - 1.35 * h + e, y - 0.4 * h], hip + 3.9 * h, [x - 1.35 * h + e, y - 0.4 * h], hip + 4.5 * h + (e ? 0 : 0.3), 0.07, 0xd9dcdb);
  s.rod([x - 1.7 * h, y - 0.4 * h], hip + 3.9 * h, [x - 1 * h, y - 0.4 * h], hip + 3.9 * h, 0.07, 0xd9dcdb);
}

/** The pool's island like a star of eight points, and on it Poseidon's fountain: four steps of tan stone, a wave of blue, the god and his company. */
function poseidon(s: Stage) {
  const { bar, sail } = parkKit(s), g = s.heightAt(...RING), tan = 0xd9b684, pale = 0xe8cda0;
  s.prism(round(RING, 7.4, 40), g - 0.3, g + 0.3, s.plain(0xc9a672, tan));
  for (let k = 0; k < 8; k++) {
    const a = 15 + k * 45, q = (r: number, w: number): P => { const c = pol(RING, r, a), n = pol([0, 0], w, a + 90); return [c[0] + n[0], c[1] + n[1]]; };
    s.prism(ccw([q(6.6, 1.5), q(6.6, -1.5), q(10.4, -0.6), q(10.4, 0.6)]), g - 0.3, g + 0.28, s.plain(0xc9a672, tan));
    const end = pol(RING, 10.9, a), c = pick([0xf0c33c, 0x2f8fd0, 0xd9482f], (k % 3) / 3);
    s.turn(...end, [[g, 1], [g + 0.35, 1]], pale); s.turn(...end, [[g + 0.35, 0.25], [g + 1, 0.2], [g + 1.1, 0.75], [g + 1.35, 0.8]], c);
  }
  const at: P = [23468.6, 12375.4];
  for (const [i, r] of [5.6, 4.9, 4.2, 3.5].entries()) s.turn(...at, [[g + 0.3 + i * 0.5, r], [g + 0.8 + i * 0.5, r]], i & 1 ? 0xc9a270 : tan, Tex.STONE);
  s.board(at[0], at[1] - 5.8, g + 0.35, "LEGENDS", 1, 0xf8f6f0, 0xc9a270, true);
  const top = g + 2.3;
  for (let k = 0; k < 16; k++) { const a = k * 137.5, d = Math.sqrt(k / 16) * 1.9, q = pol(at, d, a), h = 3.2 * (1 - (d / 2.8) ** 2) * (0.75 + hash(k, 821) * 0.4); bar([q[0], q[1], top], [q[0], q[1], top + h * 0.7], 0.75, pick([0x2375d8, 0x2f8fd0, 0x45a8e4, 0x1c5fb4], hash(k, 822)), k & 1 ? 0x2a6fd0 : 0x6a4ac8, 0.45); if (k % 3 === 0) bar([q[0], q[1] - 0.5, top + h * 0.3], [q[0] + 0.3, q[1] - 0.9, top + 0.2], 0.3, 0xe8f7fb); }
  god(s, [at[0], at[1] - 0.2], top + 2.6, 1.45, true);
  god(s, [at[0] - 3.5, at[1] + 0.3], top, 1, false);
  god(s, [at[0] + 3.2, at[1] + 1.4], top, 0.95, false);
  // the lilac dolphin leaping on the west, the winged beast on the east, the rearing pink sea horse
  bar([at[0] - 2.4, at[1] - 2.4, top + 0.5], [at[0] - 1.7, at[1] - 1.6, top + 2.6], 0.75, 0xa48ccc, undefined, 0.4); bar([at[0] - 1.7, at[1] - 1.6, top + 2.6], [at[0] - 1.2, at[1] - 1.2, top + 3.4], 0.25, 0x6fb8d8); bar([at[0] - 2.4, at[1] - 2.4, top + 0.5], [at[0] - 3.5, at[1] - 3, top + 0.7], 0.45, 0xb9a4d8, undefined, 0.2);
  sail([[at[0] + 1.3, at[1] - 1.6, top + 0.8], [at[0] + 1, at[1] - 1.2, top + 4.2], [at[0] + 3.4, at[1] - 1.8, top + 2.6], [at[0] + 2.6, at[1] - 2.2, top + 0.6]], 0xc8342b, { thick: 0.4 });
  bar([at[0] + 2.2, at[1] - 2.1, top + 2.3], [at[0] + 2.3, at[1] - 2.2, top + 2.3], 0.55, 0xf0a02c);
  bar([at[0] + 3.2, at[1] - 0.8, top + 0.5], [at[0] + 3.8, at[1] - 1.4, top + 1.8], 0.65, 0xe68fb0); bar([at[0] + 3.8, at[1] - 1.4, top + 1.8], [at[0] + 4.4, at[1] - 1.9, top + 2.7], 0.3, 0xe68fb0, undefined, 0.4); bar([at[0] + 3.8, at[1] - 1.3, top + 2.3], [at[0] + 3.9, at[1] - 1.3, top + 3], 0.25, 0xf0c33c);
  for (let k = 0; k < 28; k++) { const q = pol(RING, k & 1 ? 12.9 : 11.9, k * 12.9 + 9); bar([q[0], q[1], g], [q[0], q[1], g + (k & 1 ? 0.3 : 0.8)], 0.15, 0xe2f7fb, k & 1 ? 0x3f8fff : 0xb070ff); }
  for (let k = 0; k < 8; k++) s.lamp(pol(RING, 15.4, k * 45 + 30), 3);
}

/** A house with a roof of lawn (or gravel): walls with windows, a white parapet. */
function lawnHouse(s: Stage, p: P[], h: number, roof: number) {
  const g = s.heightAt(...p[0]), q = ccw(p);
  s.prism(q, g - 1, g + h - 0.35, s.plain(0xf1ebdd, roof));
  facade(s, q, h);
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) return; const u = unit(a, b); s.box((a[0] + b[0]) / 2 - u[1] * 0.3, (a[1] + b[1]) / 2 + u[0] * 0.3, u, l + 0.3, 0.7, g + h - 0.4, g + h + 0.15, s.plain(0xf6f2e8, 0xfdfaf3, { neon: b[0] > a[0] ? 0xbf9a70 : undefined })); });
}

/** The two houses with lawn roofs, the long one's arches, the white dome, the small house with a terrace behind. */
function houses(s: Stage) {
  const { bar } = parkKit(s), g = s.heightAt(23505, 12370);
  lawnHouse(s, LAWN, 6.6, 0x4d7f58);
  // the drier stretch of the lawn, the hatches and pipes at its south end
  s.prism(ccw([[23496.5, 12349], [23503, 12347], [23507, 12354], [23514.5, 12365], [23507, 12370], [23502.6, 12372], [23499.5, 12362]]), g + 6.1, g + 6.3, s.plain(0x66805c, 0x688464));
  s.box(23495.5, 12322.8, [0.97, 0.24], 9, 1.1, g + 6.2, g + 7, s.plain(0xe9e4da, 0xf4f1ea)); s.box(23487.6, 12322.6, [1, 0], 2.4, 2, g + 6.2, g + 7.4, s.plain(0x9aa0a4, 0xb9bec1)); s.turn(23498.4, 12323.6, [[g + 6.2, 0.9], [g + 7.2, 0.9]], 0xd9dcdb);
  // the white dome on its drum where the two houses meet
  s.turn(23499.2, 12399, [[g + 6, 3], [g + 7, 3]], IVORY, Tex.STONE); s.dome(23499.2, 12399, g + 7, 2.8, 0xf2f0ea);
  // the long house: lawn between a row of arches (north-west) and a white roof terrace on a ridge of ribs (south-east)
  lawnHouse(s, LONG, 7, 0x4d7f58);
  s.prism(TERRACE, g - 1, g + 8.6, s.plain(0xeee7d8, 0xf4efe4));
  facade(s, TERRACE, 8.6, { gap: 3 });
  const u = unit(TERRACE[1], TERRACE[2]), n: P = [-u[1], u[0]], len = Math.hypot(TERRACE[2][0] - TERRACE[1][0], TERRACE[2][1] - TERRACE[1][1]);
  for (let t = 0.8; t < len; t += 1.5) s.box(TERRACE[1][0] + u[0] * t + n[0] * 5.4, TERRACE[1][1] + u[1] * t + n[1] * 5.4, n, 4.4, 0.7, g + 8.6, g + 8.95, s.plain(0xf6f2ea, 0xfdfbf6, { airy: true }));
  for (let t = 4; t < len - 3; t += 2.3) { const x = TERRACE[1][0] + u[0] * t + n[0] * 0.9, y = TERRACE[1][1] + u[1] * t + n[1] * 0.9; s.box(x, y, u, 1.5, 0.8, g + 8.6, g + 9.4, s.plain(pick([0x7d868b, 0xc9c4ba, 0x8a6a52], hash(Math.round(t), 823)), 0xb9bec1)); }
  const w = unit(ARCHED[1], ARCHED[2]), m: P = [-w[1], w[0]], run = Math.hypot(ARCHED[2][0] - ARCHED[1][0], ARCHED[2][1] - ARCHED[1][1]), bay = run / 9;
  for (let k = 0; k < 9; k++) {
    const t = (k + 0.5) * bay, c: P = [ARCHED[1][0] + w[0] * t + m[0] * 2.1, ARCHED[1][1] + w[1] * t + m[1] * 2.1], q = (a: number, b: number): P => [c[0] + w[0] * a + m[0] * b, c[1] + w[1] * a + m[1] * b];
    s.box(...c, w, bay * 0.62, 3, g + 7, g + 7.2, s.plain(0x3f4a52, 0x4a555c));
    for (const e of [-1, 1]) s.box(...q(e * bay * 0.4, 0), m, 3.9, bay * 0.2, g + 6.8, g + 8.4, s.plain(IVORY, 0xfbf8f1));
    for (const b of [-1.75, 1.75]) s.box(...q(0, b), w, bay, 0.5, g + 6.8, g + 8.4, s.plain(IVORY, 0xfbf8f1));
    // the arch itself over the far side of each bay
    for (let i = 0; i < 6; i++) { const a = q(-bay * 0.4 * Math.cos((i / 6) * Math.PI), 1.75), b = q(-bay * 0.4 * Math.cos(((i + 1) / 6) * Math.PI), 1.75); bar([a[0], a[1], g + 8.4 + Math.sin((i / 6) * Math.PI) * 1.5], [b[0], b[1], g + 8.4 + Math.sin(((i + 1) / 6) * Math.PI) * 1.5], 0.3, 0xfbf8f1); }
  }
  // behind it: the small white house with a gravel roof, its terrace and stairs
  lawnHouse(s, [[23552, 12452], [23561, 12448], [23566, 12458], [23557, 12463]], 6, 0xb9aea0);
  lawnHouse(s, [[23543.5, 12444.5], [23550.5, 12441], [23554.5, 12452.5], [23548, 12456]], 4, 0xd9cdb8);
  s.box(23553.6, 12445.6, [0.88, 0.47], 14, 0.7, g, g + 4.6, s.plain(0xf4f0e6, 0xfbf8f1));
  for (let k = 0; k < 8; k++) s.box(23542 + k * 0.45, 12443 - k * 0.9, [0.88, 0.47], 3, 0.95, g, g + 3.6 - k * 0.42, s.plain(0xd9d0be, 0xe9e2d2));
  // the curved white wall of the ramp that goes down to the service yard, chairs along the long house
  const ramp: P[] = [[23530.6, 12403.6], [23532.2, 12397], [23536, 12391.4], [23541.4, 12388.6], [23545.6, 12388]];
  walk(ramp, 1.6, 0.8, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.75, 0.7, g, g + 1.3, s.plain(0xe9e4da, 0xf8f5ee)));
  walk([[23519, 12406], [23542, 12446]], 2.4, 1, (x, y, dx, dy) => s.box(x + dy * 1.4, y - dx * 1.4, [dx, dy], 0.8, 0.7, g, g + 0.8, s.plain(pick([0x8a6a52, 0x5b6167, 0xb9a48a], hash(Math.round(x), 824)))));
  // the plant cabinets down in the yard
  s.box(23537.2, 12430.4, [0.5, 0.87], 7, 3.2, g, g + 2.4, s.plain(0x8d969b, 0xa9b1b4));
  for (const t of [-2, 0.4, 2.6]) s.box(23537.2 + t * 0.5, 12430.4 + t * 0.87, [0.5, 0.87], 1.4, 2, g + 2.4, g + 3, s.plain(0x7d868b, 0xc3cacd));
  // the white house north of the Poseidon ring
  lawnHouse(s, rect([23470.8, 12408.4], [1, 0.05], 10, 5), 4.2, 0xf2eee4);
  s.prism(rect([23471, 12413.2], [1, 0.05], 8, 4.4), g, g + 3, { roof: Roof.HIP, slope: 0.2, wc: 0xe9dcc6, rc: 0xf0e6d6 });
}

/** A steel column of the ride on its plate of concrete, up to `z` above the ground, with a short arm on either side. */
function post(s: Stage, [x, y]: P, z: number, r = 0.34) {
  const { bar } = parkKit(s), g = s.heightAt(x, y), steel = 0xaab3b8;
  s.box(x, y, [1, 0], 1.3, 1.3, g, g + 0.3, s.plain(0xd3cfc5));
  bar([x, y, g], [x, y, g + z], r, steel);
  for (const e of [-1.3, 1.3]) bar([x, y, g + z - 1.4], [x + e, y - e * 0.4, g + z], 0.17, steel);
}

const dim = (c: number, f: number) => ((((c >> 16) * f) | 0) << 16) | (((((c >> 8) & 255) * f) | 0) << 8) | (((c & 255) * f) | 0);

/** The coaster's trough: closed round tube with a flange at every joint, or open chute with high walls and a row of windows in them. */
function track(s: Stage, way: Way[]) {
  const { bar } = parkKit(s), g = s.heightAt(way[0][0], way[0][1]), n = 8, p = s.bend(way.map(([x, y, z]): P3 => [x, y, z]), n);
  let run = 0;
  for (let i = 0; i + 1 < p.length; i++) {
    const [x0, y0, z0] = p[i], [x1, y1, z1] = p[i + 1], at = way[Math.min(way.length - 1, Math.floor(i / n))], c = at[3], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.02) continue;
    const u: P = [(x1 - x0) / d, (y1 - y0) / d], nx = -u[1], ny = u[0], x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = g + (z0 + z1) / 2;
    run += d;
    if (!at[4]) {
      bar([x0, y0, g + z0], [x1, y1, g + z1], 1, c, dim(c, 0.55));
      if (run > 2.6) { run = 0; bar([x, y, z], [x + u[0] * 0.18, y + u[1] * 0.18, z], 1.05, dim(c, 0.82), dim(c, 0.45)); }
    } else {
      s.box(x, y, u, d + 0.3, 2.2, z - 0.85, z - 0.55, s.plain(dim(c, 0.82), c, { airy: true }));
      for (const e of [-1, 1]) { s.box(x + nx * e, y + ny * e, u, d + 0.3, 0.45, z - 0.6, z + 0.6, s.plain(c, c, { neon: dim(c, 0.55) })); if (run > 0.9) s.box(x + nx * e * 1.22, y + ny * e * 1.22, u, 0.6, 0.1, z - 0.2, z + 0.25, s.plain(0xd8eef2, 0xd8eef2, { airy: true })); }
      s.box(x, y, u, d + 0.2, 0.55, z - 0.55, z - 0.5, s.plain(0xbfe8f0, 0xd4f2f6, { airy: true }));
      if (run > 1.7) run = 0;
    }
  }
}

/** A flying saucer: a shallow dish painted in twelve sectors, the tube running round its rim, a column under it. */
function saucer(s: Stage, o: (typeof SAUCERS)[number]) {
  const { bar } = parkKit(s), [x, y] = o.c, g = s.heightAt(x, y), z = g + o.z;
  s.add({ k: "lathe", x, y, prof: [[z - 2, 1], [z - 1.1, 3], [z - 0.35, 4.55]], tex: Tex.PLAIN, c: o.gores[8], gores: o.gores, seed: 1 });
  s.turn(x, y, [[z - 0.35, 0.62], [z - 0.25, 0.55]], 0xf4f1ea);
  const n = Math.ceil((o.to - o.from) / 5);
  for (let i = 0; i < n; i++) {
    const a = o.from + ((o.to - o.from) * i) / n, b = o.from + ((o.to - o.from) * (i + 1)) / n, p = pol(o.c, 5.1, a), q = pol(o.c, 5.1, b), c = o.rim[Math.floor((i / n) * o.rim.length)];
    bar([p[0], p[1], z + 0.05], [q[0], q[1], z + 0.05], 0.95, c, dim(c, 0.55));
    if (i % 4 === 0) bar([p[0], p[1], z + 0.05], [p[0] + (q[0] - p[0]) * 0.25, p[1] + (q[1] - p[1]) * 0.25, z + 0.05], 1.08, dim(c, 0.8));
  }
  // the back of an overturned one stands up in bands on its far side
  if (o.back) for (let a = 15; a < 135; a += 6) {
    const h = o.back * Math.sin((((a - 15 + 3) / 120) * Math.PI)), c = o.gores[Math.floor((a - 15) / 20) % 3];
    s.prism(sector(o.c, 4.25, 4.75, a, a + 6.1), z - 0.6, z + h, s.plain(c, dim(c, 0.9)));
  }
  post(s, [x - 0.8, y + 0.6], o.z - 1.7, 0.5);
}

/** The blue octopus that looks over the ride from a column: a great head, round eyes, curling arms. */
function octopus(s: Stage, [x, y]: P) {
  const { bar } = parkKit(s), g = s.heightAt(x, y), blue = 0x1f56c4;
  post(s, [x, y], 6.4, 0.5);
  bar([x, y, g + 8], [x, y + 0.6, g + 9.4], 1.9, blue, undefined, 1.6);
  bar([x, y + 0.5, g + 10.4], [x + 0.2, y + 0.9, g + 10.7], 0.9, 0xc8342b);
  for (const e of [-1.1, 1.1]) { bar([x + e, y - 0.9, g + 9.8], [x + e, y - 1, g + 9.85], 0.62, 0x2bb0d0); bar([x + e, y - 1.4, g + 9.9], [x + e, y - 1.45, g + 9.92], 0.3, 0x14307a); }
  for (const e of [-0.95, 0.95]) { bar([x + e, y - 1.5, g + 8.5], [x + e, y - 1.6, g + 8.55], 0.62, 0xf6f2ea); bar([x + e, y - 2.05, g + 8.45], [x + e, y - 2.1, g + 8.5], 0.3, 0x1c1c24); }
  for (let k = 0; k < 7; k++) {
    const a = k * 51 + 12, p = pol([x, y], 1.6, a), q = pol([x, y], 3.3, a + 14), r = pol([x, y], 4, a + 42), c = [K, blue, V, R, blue, A, K][k];
    bar([p[0], p[1], g + 7.4], [q[0], q[1], g + 5.8], 0.52, c, undefined, 0.36); bar([q[0], q[1], g + 5.8], [r[0], r[1], g + 6.8], 0.36, c, undefined, 0.15);
  }
}

/** The parrot with spread wings that stands in the planting by the Poseidon ring. */
function parrot(s: Stage, [x, y]: P) {
  const { bar, sail } = parkKit(s), g = s.heightAt(x, y);
  s.rod([x, y], g, [x, y], g + 2.4, 0.16, 0x6b5138);
  bar([x, y, g + 2.6], [x - 0.2, y - 0.3, g + 4], 0.62, 0xf0b23c, undefined, 0.5);
  bar([x - 0.25, y - 0.4, g + 4.6], [x - 0.3, y - 0.5, g + 4.7], 0.55, 0xd9342b); bar([x - 0.5, y - 0.9, g + 4.55], [x - 0.6, y - 1.2, g + 4.3], 0.22, 0xf4f1ea);
  bar([x, y + 0.2, g + 2.8], [x + 0.6, y + 1, g + 1.3], 0.35, B, undefined, 0.15);
  sail([[x - 0.3, y, g + 3.8], [x - 3.8, y + 1.2, g + 5.6], [x - 3, y + 0.2, g + 4.4], [x - 0.3, y - 0.2, g + 3]], 0x2f9a4a);
  sail([[x + 0.3, y, g + 3.8], [x + 4, y + 0.6, g + 5.4], [x + 3.2, y - 0.2, g + 4.2], [x + 0.3, y - 0.2, g + 3]], 0xd9342b);
}

/** The maintenance stairs of galvanised steel: treads and two rails, from the ground up to `h`. */
function stair(s: Stage, a: P, b: P, h: number) {
  const g = s.heightAt(...a), u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.5);
  for (let k = 0; k < n; k++) s.box(a[0] + u[0] * k * 0.5, a[1] + u[1] * k * 0.5, u, 0.42, 1.5, g + (h * k) / n, g + (h * k) / n + 0.18, s.plain(0xc4cacd, 0xd9dee0, { airy: true }));
  for (const e of [-0.8, 0.8]) s.rod([a[0] - u[1] * e, a[1] + u[0] * e], g + 1.1, [b[0] - u[1] * e, b[1] + u[0] * e], g + h + 1.1, 0.07, 0xe3e7e9);
  for (const t of [0.5, 1]) s.rod([a[0] + u[0] * l * t, a[1] + u[1] * l * t], g, [a[0] + u[0] * l * t, a[1] + u[1] * l * t], g + h * t, 0.12, 0xaab3b8);
  s.box(b[0] + u[0] * 0.8, b[1] + u[1] * 0.8, u, 1.8, 1.8, g + h - 0.1, g + h + 0.15, s.plain(0xc4cacd, 0xd9dee0));
}

const SHELL = [0xe5383b, 0xf6801f, 0xfdd022, 0x9ccc3c, 0x2bb0a0, 0x2f8fe0, 0xe4408f];

/** The giant turtle over the station: a domed shell of painted hexagons on white legs, a long neck with the orange head to the west, four paddles. */
function turtle(s: Stage) {
  const { bar } = parkKit(s), [tx, ty] = TURTLE, g = s.heightAt(tx, ty), RX = 9.6, RY = 7.8, eave = 8.2, rise = 3.2;
  const on = (a: number, k = 1): P => { const r = (a * Math.PI) / 180; return [tx + Math.cos(r) * RX * k, ty + Math.sin(r) * RY * k]; };
  const oval = (k: number) => Array.from({ length: 32 }, (_, i) => on(i * 11.25, k));
  // the shell from below: white frame; above, rings of the dome
  s.prism(oval(1), g + eave - 0.2, g + eave + 0.35, s.plain(0xdfe3e4, 0xf2f2ee, { airy: true }));
  for (const [k, z] of [[0.86, 1.15], [0.66, 2.05], [0.42, 2.75]]) s.prism(oval(k), g + eave + 0.2, g + eave + z, s.plain(0xe9ebe6, 0xf4f2ea, { airy: true }));
  // the painted plates: hexagons with a flower in each, laid on the dome
  const size = 1.5;
  for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
    const x = tx + i * size * 1.74 + (j & 1) * size * 0.87, y = ty + j * size * 1.5, m = Math.hypot((x - tx) / RX, (y - ty) / RY); if (m > 0.9) continue;
    const z = g + eave + 0.45 + rise * (1 - m * m), hex = (r: number): P[] => Array.from({ length: 6 }, (_, k) => pol([x, y], r, k * 60 + 30)), ring = m < 0.25 ? 0 : m < 0.62 ? 1 : 2;
    const h = hash(i, j, 831), c = [0xf6801f, SHELL[(i + j + 14) % 5], h < 0.5 ? 0x9ccc3c : h < 0.75 ? 0x2bb0a0 : 0x7c6ad0][ring];
    s.prism(hex(size * 0.9), z - 0.8, z, s.plain(dim(c, 0.85), c, { airy: true, neon: dim(c, 0.6) }));
    s.prism(hex(size * 0.5), z - 0.1, z + 0.12, s.plain(SHELL[(i * 3 + j + 21) % 7], SHELL[(i * 3 + j + 21) % 7], { airy: true }));
    s.turn(x, y, [[z, 0.3], [z + 0.3, 0.14]], ring ? 0xfdd022 : 0xe5383b);
  }
  // the rim: a band of pale panes between white posts
  for (let a = 0; a < 360; a += 10) {
    const p = on(a, 1.02), q = on(a + 10, 1.02), u = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    s.box(...m, u, l + 0.15, 0.3, g + eave - 0.35, g + eave + 0.75, s.plain(a % 30 === 0 ? 0x2bb0a0 : a % 20 === 0 ? 0xbfe0d0 : 0xa8d8e8, 0xf4f2ea, { airy: true, neon: a % 20 === 0 ? 0x7fd8ff : undefined }));
    bar([p[0], p[1], g + eave - 0.5], [p[0], p[1], g + eave + 0.95], 0.18, 0xf4f2ea);
  }
  // white legs in pairs from the station floor to the rim
  for (const a of [35, 145, 215, 325]) { const f = on(a, 0.55); for (const da of [-24, 24]) { const q = on(a + da, 0.95); bar([f[0], f[1], g + 2.4], [q[0], q[1], g + eave - 0.2], 0.3, 0xf4f2ea); } }
  for (const a of [0, 90, 180, 270]) { const q = on(a, 0.5); bar([q[0], q[1], g + 2.4], [q[0], q[1], g + eave], 0.22, 0xf4f2ea); }
  // neck and head: blue with darker plates on top, orange face, a great eye on each side
  const skin = 0x2a8fdc, navy = 0x2f3fa8, face = 0xf57c1c, z = g + eave + 0.4;
  bar([tx - RX + 0.4, ty - 0.4, z], [23534.6, 12279.3, z + 0.55], 1.6, skin, dim(skin, 0.45), 2.1);
  bar([23534.6, 12279.3, z + 0.55], [23533, 12278.8, z + 0.6], 2.45, skin, dim(skin, 0.45));
  bar([23532.6, 12278.6, z + 0.6], [23530.2, 12277.9, z + 0.4], 2.75, face, dim(face, 0.5), 2.2);
  bar([23530.2, 12277.9, z + 0.4], [23527.6, 12277.3, z - 0.2], 2.05, face, dim(face, 0.5), 0.9);
  for (let k = 0; k < 16; k++) { const t = (k + 0.5) / 16, x = 23532.6 + t * 5.6 + (hash(k, 832) - 0.5), y = 12278.6 + (hash(k, 833) - 0.5) * 2.6; bar([x, y, z + 0.6 + 2.1 * (1 - t * 0.35) - ((y - 12279) ** 2) * 0.3], [x + 0.25, y, z + 0.65 + 2.1 * (1 - t * 0.35) - ((y - 12279) ** 2) * 0.3], 0.42, k % 3 ? navy : 0x7c40bd); }
  // the spots along the top of the face, the purple cheek, the great eyes with their pink lids
  for (let k = 0; k < 7; k++) bar([23528.6 + k * 0.6, 12277.6 + (k % 2) * 0.5, z + 1.4 + Math.min(k, 3) * 0.45], [23528.65 + k * 0.6, 12277.6 + (k % 2) * 0.5, z + 1.45 + Math.min(k, 3) * 0.45], 0.36, k % 2 ? 0x4cb93a : 0x7c40bd);
  for (const e of [-1, 1]) {
    const y = 12278.2 + e * 1.75;
    bar([23530.8, y, z + 1.4], [23530.85, y, z + 1.4], 1.3, 0xe4408f); bar([23530.7, y + e * 0.4, z + 1.55], [23530.7, y + e * 0.42, z + 1.55], 1.05, 0xf6f2ea); bar([23530.6, y + e * 0.8, z + 1.6], [23530.6, y + e * 0.82, z + 1.6], 0.76, 0x1f4fd0); bar([23530.45, y + e * 1.22, z + 1.65], [23530.45, y + e * 1.24, z + 1.65], 0.43, 0x14121c); bar([23530.2, y + e * 1.5, z + 1.9], [23530.2, y + e * 1.51, z + 1.9], 0.17, 0xffffff);
    bar([23527.6, 12277.3 + e * 0.8, z - 0.55], [23532, y - e * 0.2, z - 0.75], 0.22, 0x8a2f6c);
    for (let k = 0; k < 4; k++) bar([23529.6 + k * 1.1, y - e * 0.05, z - 0.45 + k * 0.05], [23529.7 + k * 1.1, y - e * 0.05, z - 0.45 + k * 0.05], 0.36, k & 1 ? 0xfdd022 : 0x4cb93a);
  }
  // the paddles: purple blue blades with yellow and green eyes on them; long ones forward, short ones behind
  const paddle = (line: P3[], w: number[]) => {
    const p = s.bend(line, 5);
    for (let i = 0; i + 1 < p.length; i++) {
      const t = i / (p.length - 2), k = Math.min(w.length - 2, Math.floor(t * (w.length - 1))), f = t * (w.length - 1) - k, r = (w[k] + (w[k + 1] - w[k]) * f) / 2, u = unit([p[i][0], p[i][1]], [p[i + 1][0], p[i + 1][1]]), x = (p[i][0] + p[i + 1][0]) / 2, y = (p[i][1] + p[i + 1][1]) / 2, h = g + p[i][2], d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
      s.box(x, y, u, d + 0.35, r * 2, h - 0.35, h, s.plain(i % 6 < 3 ? 0x6a4ac8 : 0x2f6fd8, i % 6 < 3 ? 0x6f52cc : 0x3279dc, { neon: i % 6 < 3 ? 0x362868 : 0x183870 }));
      if (i % 3 === 1 && r > 0.8) { s.turn(x, y, [[h, r * 0.62], [h + 0.14, r * 0.62]], i % 2 ? 0xfdd022 : 0x6fd040); s.turn(x, y, [[h + 0.14, r * 0.28], [h + 0.22, r * 0.28]], i % 2 ? 0x2bb0a0 : 0x6a4ac8); }
      for (const e of [-r, r]) bar([x - u[1] * e, y + u[0] * e, h - 0.1], [x - u[1] * e + u[0] * d, y + u[0] * e + u[1] * d, g + p[i + 1][2] - 0.1], 0.22, 0xf0e8d8);
    }
  };
  paddle([[...on(128, 0.95), eave], [23541.6, 12292, eave + 0.5], [23545, 12295.4, eave + 0.8], [23550.4, 12296.6, eave + 0.9]], [2.2, 4.2, 3.6, 1.2]);
  paddle([[...on(232, 0.95), eave], [23541.2, 12269.8, eave + 0.2], [23545, 12266.4, eave], [23551, 12265, eave - 0.2]], [2.2, 4.2, 3.6, 1.2]);
  paddle([[...on(35, 0.95), eave - 0.1], [23557.6, 12288, eave - 0.3], [23559.8, 12291.4, eave - 0.5]], [1.8, 2.8, 1]);
  paddle([[...on(325, 0.95), eave - 0.1], [23557.6, 12274.4, eave - 0.3], [23560, 12271.6, eave - 0.5]], [1.8, 2.8, 1]);
}

/** The station under the turtle: a raised floor behind white walls painted with stripes, coloured railings, rafts and people waiting; a white round roof east of it. */
function station(s: Stage) {
  const { bar } = parkKit(s), [tx, ty] = TURTLE, g = s.heightAt(tx, ty), floor = 2.6;
  const deck: P[] = [[23537.5, 12274.5], [23556.5, 12275], [23558, 12287.6], [23537.5, 12288.4]];
  s.prism(deck, g - 0.6, g + floor, s.plain(0xf2eee6, 0xb9a892));
  for (const [k, c] of [0xe5383b, 0x7c40bd, 0xfdd022, 0x2f8fe0].entries()) s.box(23541 + k * 4.2, 12274.6, [1, 0.03], 3.4, 0.2, g + 0.5 + (k % 2) * 0.5, g + 0.9 + (k % 2) * 0.5, s.plain(c, c, { airy: true }));
  walk([...deck, deck[0]], 1.2, 0, (x, y, dx, dy, at) => { if (x < 23539 && y > 12280 && y < 12288) return; s.rod([x, y], g + floor, [x, y], g + floor + 1.15, 0.09, pick([0x3fae4a, 0xe4408f, 0x2bb0a0, 0xfdd022], hash(Math.round(at), 841))); s.rod([x, y], g + floor + 1.1, [x + dx * 1.2, y + dy * 1.2], g + floor + 1.1, 0.07, at < lengthOf(deck) / 2 ? 0x3fae4a : 0xe4408f); });
  // the two channels of the station with their yellow rafts, the queue
  for (const y of [12283, 12286]) { s.box(23546, y, [1, 0], 16, 2, g + floor, g + floor + 0.25, s.plain(0x2375d8, 0x46b4e8)); for (const x of [23541, 23549.5]) { s.box(x, y, [1, 0], 3, 1.2, g + floor + 0.25, g + floor + 0.75, s.plain(0xfdd022, 0xfde25a)); for (const e of [-0.9, 0, 0.9]) bar([x + e, y, g + floor + 0.8], [x + e, y, g + floor + 1.3], 0.28, pick([0x8a5a40, 0xd9a07a], hash(Math.round(x + e * 7), 842))); } }
  for (let k = 0; k < 46; k++) { const x = 23541 + hash(k, 843) * 14, y = 12276 + hash(k, 844) * 5; bar([x, y, g + floor], [x, y, g + floor + 1.2], 0.26, pick([0xf2f0ea, 0x2f3a48, 0xd9482f, 0x2f6fae, 0xf0c33c, 0x3fae8a], hash(k, 845))); bar([x, y, g + floor + 1.55], [x, y, g + floor + 1.6], 0.22, pick([0x5a3a2a, 0xd9a07a, 0x2a2622], hash(k, 846))); }
  s.parasol([23552.5, 12277.6], 0xf2eee2, 1.9);
  // stairs down the south side, the striped cone by the neck, the white round roof on the east with the rainbow turn round it
  stair(s, [23553.6, 12268.6], [23553.2, 12273.6], floor);
  for (let k = 0; k < 7; k++) s.turn(23536.4, 12272.4, [[g + k * 0.6, 1.9 - k * 0.25], [g + k * 0.6 + 0.6, 1.65 - k * 0.25]], k & 1 ? 0xf4f1ea : 0x2f6fd8);
  for (const a of [40, 160, 280]) { const q = pol([23561.6, 12284.2], 2.8, a); s.rod(q, g, q, g + 3.6, 0.14, 0xf4f1ea); }
  s.turn(23561.6, 12284.2, [[g + 3.5, 3.9], [g + 3.75, 3.85], [g + 4.9, 0.3]], 0xf6f4ee);
}

/** The Turtle Coaster: its three runs of trough, two saucers, columns, stairs and the figures that stand along it. */
function coaster(s: Stage) {
  for (const way of TRACKS) {
    track(s, way);
    // columns under the runs, every ten metres or so, where no saucer holds them
    let gone = 6;
    for (let i = 0; i + 1 < way.length; i++) {
      gone += Math.hypot(way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1]);
      const [x, y, z] = way[i + 1];
      if (gone > 9.5 && SAUCERS.every(o => Math.hypot(o.c[0] - x, o.c[1] - y) > 7) && x < 23536) { gone = 0; post(s, [x + 0.3, y], z - 0.9, 0.3); }
    }
  }
  for (const o of SAUCERS) saucer(s, o);
  // the tall columns by the western saucer and over the river, read off the drone view
  for (const [x, y, h] of [[23444.6, 12370.1, 7.4], [23446.3, 12357.3, 6], [23438.1, 12358.1, 9.4], [23430.9, 12345.4, 6.2], [23435.1, 12350.4, 6], [23447.9, 12348.3, 6]]) post(s, [x, y], h, 0.42);
  // their lattice arms: each pair of columns tied by steel
  for (const [a, b, z] of [[[23444.6, 12370.1], [23448.3, 12369], 7.2], [[23430.9, 12345.4], [23435.1, 12350.4], 5.6], [[23438.1, 12358.1], [23446.3, 12357.3], 5.6], [[23440, 12376.8], [23444.6, 12370.1], 3.4]] as [P, P, number][]) s.rod(a, s.heightAt(...a) + z, b, s.heightAt(...b) + z, 0.2, 0xaab3b8);
  stair(s, [23456.4, 12352.6], [23449.6, 12353.4], 5);
  stair(s, [23432.6, 12364], [23436.4, 12355.4], 6.6);
  octopus(s, [23496.4, 12311.4]);
  parrot(s, [23465, 12345.4]);
  station(s);
  turtle(s);
}

/** Everything green that was planted by hand: the beds by the ride, palms, trees between the houses and the rides. */
function planting(s: Stage) {
  const scatter = (p: P[], n: number, seed: number, palms = 0.18) => {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), q = ccw(p);
    for (let k = 0, put = 0; k < n * 8 && put < n; k++) {
      const x = Math.min(...xs) + hash(seed, k, 1) * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + hash(seed, k, 2) * (Math.max(...ys) - Math.min(...ys)); if (!inside(q, x, y)) continue; put++;
      if (inside(SOD_HOUSE, x, y) || Math.hypot(x - 23452, y - 12396) < 6.5) continue;
      const h = hash(seed, k, 3);
      if (h < palms) s.palm([x, y], 6 + hash(seed, k, 4) * 4, k + seed); else s.tree([x, y], 1.2 + hash(seed, k, 5) * 1.4, h > 0.85 ? "pine" : "leaf", k + seed);
    }
  };
  // round the Poseidon ring's north and west, behind the long house, south and east of the hall
  scatter([[23440, 12386], [23452, 12404], [23468, 12410], [23464, 12404], [23448, 12396]], 16, 851);
  scatter([[23475, 12403], [23490, 12400.5], [23492, 12412], [23480, 12411]], 12, 860);
  scatter([[23477, 12402], [23490, 12404], [23492, 12414], [23508, 12452], [23514, 12466], [23500, 12468], [23488, 12412]], 46, 852);
  scatter([[23516, 12462], [23534, 12454], [23543, 12448], [23548, 12462], [23520, 12470]], 22, 853);
  scatter([[23566, 12281], [23578, 12279], [23588, 12287], [23598, 12300], [23590, 12308], [23578, 12314], [23568, 12306], [23560, 12297], [23570, 12290]], 40, 854, 0.3);
  scatter([[23502, 12312], [23510, 12318], [23515, 12306], [23525, 12297], [23520, 12299], [23508, 12308]], 9, 855, 0.4);
  // shrubs of the beds under the ride
  for (const [c, r, n] of [[[23458, 12350], 4, 14], [[23445, 12356], 4, 12], [[23449, 12360], 3.4, 8], [[23466, 12345], 3.6, 9], [[23496, 12320], 3, 6]] as [P, number, number][]) for (let k = 0; k < n; k++) { const q = pol(c, Math.sqrt(hash(k, n, 856)) * r, hash(k, n, 857) * 360); s.bush(q[0], q[1], 0.6 + hash(k, n, 858) * 0.7, k * 13 + n); }
  for (const [x, y] of [[23461, 12349], [23442, 12362], [23474, 12340], [23441.5, 12392], [23463, 12400], [23478, 12399.5], [23562, 12296], [23573, 12302]] as P[]) s.palm([x, y], 6.5 + hash(Math.round(x), 859) * 3, Math.round(x));
}

export const rings: Resort = {
  name: "rings", zone: ZONES.rings,
  pools: [{ p: round(RING, 13.3, 56), c: C.COBALT, rim: 0.8, bathers: false }],
  ground(g) {
    const fill = (p: P[], c: number) => g.paint(area(p) < 0 ? [...p].reverse() : p, c);
    // the hall's floor ends where the dome mall's zone begins, on the north-east
    const floor = (r: number, n: number, c: number) => fill(slice(round(HALL, r, n), [28, 43], -1e12, 28 * 23590 + 43 * 12352), c);
    // cream paving of the park everywhere, tan setts in the south by the slides
    fill(ZONES.rings, C.PAVE);
    fill([[23478, 12330], [23490, 12322], [23508, 12305], [23523, 12298], [23520, 12314], [23508, 12322], [23494, 12330]], C.TERRACE);
    // the ground under the ride west of the lawn house: a winding path between beds
    for (const [c, r] of [[[23458, 12350.4], 4], [[23445, 12356], 4.4], [[23466, 12345], 4], [[23449, 12361], 3.4], [[23478, 12334.6], 4], [[23498, 12320], 3], [[23445.6, 12392], 3.6]] as [P, number][]) fill(round(c, r, 20), C.BEDS);
    g.way([[23441, 12386], [23446, 12366], [23456, 12356], [23466, 12352], [23476, 12343], [23482, 12330], [23497, 12318], [23512, 12306]], 3.2, C.PATH);
    // green behind the long house, north and west of the Poseidon ring, south-east of the hall
    fill([[23440, 12388], [23448, 12402], [23470, 12408], [23462, 12400], [23450, 12394]], C.GROVE);
    fill([[23476, 12404], [23490, 12400], [23492, 12413], [23514, 12460], [23520, 12470], [23508, 12468], [23488, 12412]], C.GROVE);
    fill([[23515, 12462], [23543, 12448], [23550, 12458], [23560, 12466], [23520, 12470]], C.LAWN);
    fill([[23560, 12298], [23566, 12279.4], [23585, 12290], [23600, 12300], [23590, 12312], [23578, 12316], [23570, 12307]], C.LAWN);
    // the service yard with its ramp behind the hall
    fill([[23529, 12404], [23536, 12390], [23547, 12381], [23545, 12400], [23548, 12440], [23543, 12443], [23522, 12406]], C.PARKING);
    g.way([[23531, 12399], [23533.5, 12411], [23537, 12418], [23541, 12421]], 4.2, C.TARTAN);
    g.way([[23533.5, 12398], [23536, 12409], [23540, 12415], [23543.5, 12418]], 0.9, C.RIM);
    // round the Poseidon pool: a band of grey stone, the floor under the roof
    fill(round(RING, 26.4, 56), C.PLAZA);
    fill(round(RING, 17.6, 56), C.SQUARE);
    // the hall: cream floor under the ring, the grey court with its eight dark sweeps turning round the fountain
    floor(40.4, 72, C.PLAZA);
    floor(30.4, 72, C.PAVE);
    floor(26.4, 64, C.PARKING);
    for (let k = 0; k < 8; k++) g.way(Array.from({ length: 13 }, (_, i): P => { const r = 9.4 + i * 1.35, q = pol(FOUNTAIN, r, k * 45 + 250 - i * 10.5); return Math.hypot(q[0] - HALL[0], q[1] - HALL[1]) < 26 ? q : pol(HALL, 26, (Math.atan2(q[1] - HALL[1], q[0] - HALL[0]) * 180) / Math.PI); }), 1.9, C.SETTS);
    fill(round(FOUNTAIN, 9.2, 48), C.PLAZA);
    g.ring(round(FOUNTAIN, 7.6, 40), 0.3, C.SETTS);
    fill(round(FOUNTAIN, 5.3, 32), C.COBALT);
    // the yellow way from the court out through the gap to the lane
    g.way([[23556.5, 12356.5], [23564, 12350], [23569.6, 12343], [23573, 12335], [23574.6, 12328], [23579, 12321.6], [23586, 12315.4], [23592, 12310], [23595.4, 12307.4]], 3.4, C.OCHRE);
  },
  shapes(s) {
    hall(s);
    foodCourt(s);
    poseidon(s);
    houses(s);
    coaster(s);
    planting(s);
    for (const q of [[23458, 12403.6], [23516, 12305.6], [23584, 12306], [23585, 12323.6], [23535, 12398]] as P[]) s.lamp(q, 4.2);
    s.crowd([[23442, 12362], [23460, 12346], [23474, 12338], [23466, 12352], [23448, 12372]], 14, 43);
    s.crowd([[23504, 12309], [23520, 12302], [23518, 12314], [23508, 12316]], 8, 47);
    s.crowd([[23570, 12318], [23580, 12312], [23592, 12306], [23584, 12322]], 8, 53);
  },
  tree(x, y, r, k) {
    if (Math.hypot(x - RING[0], y - RING[1]) < 27 + r * 0.5 || Math.hypot(x - HALL[0], y - HALL[1]) < 41 + r * 0.5 || !clearOfRides(x, y, 2.5) || Math.hypot(x - TURTLE[0], y - TURTLE[1]) < 19 || Math.hypot(x - 23452, y - 12396) < 7) return null;
    if ([LAWN, LONG, TERRACE, SOD_HOUSE].some(p => inside(p, x, y)) || (x > 23520 && x < 23568 && y > 12378 && y < 12466)) return null;
    return k < 0.2 ? "palm" : k < 0.35 ? "pine" : "leaf";
  },
};
