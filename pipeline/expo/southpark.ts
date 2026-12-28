// The great public car park across the D400, laid on farmland for the summit: three fields of new asphalt between canopied walks and bus
// platforms, and on its north side the security tents and gates before the two footbridges. Read off the aerial photograph and satellite pictures of November 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { rect, type Resort, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const U: P = [0.906, 0.423], N: P = [-0.423, 0.906], S: P = [-0.906, -0.423], WHITE = 0xf4f3ee, BLUE = 0x2f9ad8, COACH = 0x2c5fb8;
/** Metres along the highway and towards it from the car park's south-west corner. */
const at = (s: number, t: number): P => [9745 + U[0] * s + N[0] * t, 13134 + U[1] * s + N[1] * t];
const quad = (s0: number, t0: number, s1: number, t1: number): P[] => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
/** The new asphalt: the stepped west end, the square south edge, the rounded corner in the north-east, the lane along the top. */
const PARK: P[] = [at(0, 0), [10456, 13474], [10466, 13487], [10397, 13638], [10388, 13668], [10376, 13682], [10354, 13688], [10292, 13658], [10262, 13649], [10187, 13593], at(575, 236), at(300, 236), at(292, 212), at(53, 212), at(20, 199), at(-6, 127), at(17, 123)];
/** Where the fields begin in the west, at `t`. */
const westEnd = (t: number) => (t < 123 ? (t * 17) / 123 : t < 127 ? 17 - (t - 123) * 5.75 : -6 + ((t - 127) * 26) / 71);
/** The rows of bays, 12 m apart, with the cross lane through the middle left open: the near line of each. */
const ROWS = [14, 26, 38, 50, 62, 74, 86, 98, 128, 140, 152, 164, 176, 188, 200, 212];
/** The three fields' bays along the highway's direction, from and to, and how far north their rows go. */
const FIELDS: { s: (t: number) => number; to: number; north: number }[] = [{ s: t => westEnd(t) + 9, to: 272, north: 206 }, { s: () => 324, to: 492, north: 206 }, { s: () => 606, to: 754, north: 224 }];
/** The coaches among the cars of the eastern field: their row, from where, how many, their colour. */
const GUESTS: [number, number, number, number][] = [[100.5, 650, 3, COACH], [88.5, 645, 3, 0x86c440], [76.5, 648, 3, 0xf4f5f3], [64.5, 628, 2, 0xf4f5f3]];
/** Lamp masts in two lines, as the satellite saw them go up. */
const MASTS: P[] = [53, 122, 191, 262, 343, 412, 482, 556, 626, 695, 745].flatMap(s => [at(s, 65), at(s, 174)]);
export const southpark: Resort = {
  name: "southpark", zone: ZONES.southpark,
  tree: () => null,

  ground({ paint, way, ring }) {
    // bare earth all round, darker where it was heaped along the asphalt, a drain between the park and the highway
    paint(ZONES.southpark, C.LOOSE);
    way([at(-12, -8), at(806, -8)], 9, C.SOIL); way([at(-14, -6), at(3, 122), at(-18, 128), at(8, 200), at(48, 222), at(288, 222)], 8, C.SOIL); way([[10475, 13492], [10408, 13645], [10388, 13690], [10360, 13700]], 9, C.SOIL);
    way([at(445, 263), at(530, 258), at(640, 262)], 6, C.SOIL); way([at(447, 263), at(530, 259), at(638, 262)], 1.6, C.RUSSET);
    // lanes: up to the highway in the north-east, west to the old bridge and on to the river road, out to the south road
    way([[10268, 13646], [10282, 13668], [10296, 13690], [10310, 13712]], 9, C.TARMAC);
    way([at(304, 228), at(270, 236), [9880, 13470], [9866, 13471], [9858, 13484], [9853, 13503]], 7, C.TARMAC);
    way([at(56, 205), at(20, 214), [9668, 13362], [9650, 13374]], 7, C.TARMAC);
    way([[10452, 13479], [10468, 13484], [10478, 13488]], 7, C.TARMAC);
    paint(ccw(PARK), C.TARTAN);
    ring(PARK, 0.5, C.CONCRETE);
    // the walks: pale paving under the white roofs, the platform and the planting beside each
    for (const [a, b] of [[296, 320], [583, 602]]) for (const [t0, t1] of [[2, 112], [126, 222]]) paint(quad(a, t0, b, t1), C.KORDON);
    for (const [t0, t1] of [[8, 110], [126, 208]]) {
      paint(quad(274, t0, 296, t1), C.KORDON); paint(quad(538, t0, 549, t1), C.KORDON);
      paint(quad(558, t0 + 2, 580, t1), C.CONCRETE); paint(quad(560, t0 + 4, 578, t1 - 2), C.GROVE); paint(quad(568.6, t0 + 4, 569.4, t1 - 2), C.PLAZA);
    }
    // the stand for shuttles along the middle field, the zebra crossings and paths to where the two bridges come down
    paint(quad(334, 204, 522, 217), C.KORDON);
    for (const s of [296, 404]) { way([at(s, 236), at(s, 266)], 6, C.PAVERS); for (let t = 218.5; t < 235; t += 1.5) paint(quad(s - 3, t, s + 3, t + 0.7), C.LINE); }
    way([at(266, 252), at(420, 252)], 5, C.PAVERS);
    // the bays: a line at the front and the back of every row, a stroke between car and car
    for (const f of FIELDS) for (const t of ROWS) if (t <= f.north) {
      const a = f.s(t), b = f.to;
      paint(quad(a, t, b, t + 0.2), C.LINE); paint(quad(a, t + 5, b, t + 5.2), C.LINE);
      for (let s = a; s <= b + 0.1; s += 2.7) paint(quad(s - 0.08, t, s + 0.08, t + 5.2), C.LINE);
    }
    // bays end-on: beside the east platform for coaches, down the eastern end and along the south edge of the east field for cars
    for (const [t0, t1] of [[12, 108], [128, 204]]) for (let t = t0; t <= t1; t += 3.8) paint(quad(510, t, 534, t + 0.18), C.LINE);
    for (let t = 34; t <= 222; t += 2.7) { paint(quad(762, t, 773, t + 0.16), C.LINE); if (t > 120) paint(quad(786, t, 794, t + 0.16), C.LINE); }
    for (const s of [762, 773]) paint(quad(s, 34, s + 0.2, 222), C.LINE);
    for (let s = 612; s < 762; s += 3) paint(quad(s, 3, s + 0.16, 11), C.LINE);
  },

  shapes(s) {
    const { box, rod, canopy, turn, boulder, coach, car, lamp, board, crowd, person, heightAt, on, plain } = s;
    const along = (q: P, l: number, w: number, z0: number, z1: number, wc: number, rc = wc, o = {}, u = U) => { if (on(q)) box(...q, u, l, w, z0, z1, plain(wc, rc, o)); };
    /** A white pagoda tent. */
    const tent = (q: P, w = 6, c = WHITE) => { if (on(q)) canopy(rect(q, U, w, w), 2.6, c, { roof: Roof.TENT, slope: 0.6 }); };
    const g0 = (q: P) => heightAt(...q);

    // ---- the two walks between the fields: white roofs, bay after bay, with a gap where the cross lane runs
    for (const [mid, w] of [[308, 15], [592, 15]]) for (const [t0, t1] of [[4, 111], [127, 220]]) {
      const n = Math.round((t1 - t0) / 11.6), d = (t1 - t0) / n;
      for (let k = 0; k < n; k++) canopy(quad(mid - w / 2, t0 + d * k + 0.35, mid + w / 2, t0 + d * (k + 1) - 0.35), 3.6, k % 2 ? 0xf1f0eb : 0xfaf9f6, { roof: Roof.METAL });
      for (let t = t0 + 4; t < t1; t += 13) lamp(at(mid - w / 2 - 2, t), 4);
      crowd(quad(mid - 6, t0, mid + 6, t1), 14, 4600 + mid + t0);
    }
    // ---- the bus platforms' blue roofs, west of each walk
    for (const mid of [281, 543]) for (const [t0, t1] of [[10, 109], [127, 207]]) {
      canopy(quad(mid - 4, t0, mid + 4, t1), 3.3, BLUE, { roof: Roof.PLAIN }, 0xc9ced1);
      for (let t = t0 + 6; t < t1; t += 8) { const q = at(mid, t); rod(q, g0(q), q, g0(q) + 3.3, 0.12, 0xc9ced1); along(at(mid + 2.4, t + 3), 3.2, 0.6, g0(q) + 0.45, g0(q) + 0.6, 0x9aa0a4, 0xd9dcdb, {}, N); }
      crowd(quad(mid - 3, t0 + 2, mid + 3, t1 - 2), 10, 4900 + mid + t0);
      for (let t = t0 + 8; t < t1; t += 16) lamp(at(mid - 6, t), 4);
    }
    // white wardens' huts at the head of each platform, clipped shrubs down the planting strips
    for (const [a, b] of [[281, 215], [543, 214], [281, 4], [543, 3]]) along(at(a, b), 5, 3, g0(at(a, b)) - 0.3, g0(at(a, b)) + 2.6, WHITE, 0xd9dcdb, { wall: Wall.GLASS });
    for (const [t0, t1] of [[8, 110], [126, 208]]) for (let k = 0, t = t0 + 8; t < t1 - 4; t += 4.5, k++) for (const a of [564, 574]) { const q = at(a, t + (a > 570 ? 2 : 0)); if (on(q)) s.tree(q, 0.8 + hash(k, a, 4910) * 0.5, "bush", 4910 + k + a); }

    // ---- the shuttle stand along the middle field: one long white roof, minibuses and coaches drawn up beside it
    for (let a = 337; a < 516; a += 12.8) { canopy(quad(a, 207, a + 12.4, 215), 3.1, 0xf7f6f1, { roof: Roof.METAL }); if (hash(Math.round(a), 1, 4701) < 0.7) crowd(quad(a, 207, a + 12, 215), 3, 4700 + Math.round(a)); }
    for (let k = 0, a = 346; a < 540; a += 15, k++) if (hash(k, 4702) < 0.62) { const q = at(a, 222); coach(...q, S, k % 4 === 1 ? 12 : 7, k % 5 === 2 ? COACH : 0xf4f5f3); }
    { const q = at(372, 213), z = g0(q); for (const e of [-3, 3]) rod(at(372 + e, 212), z, at(372 + e, 212), z + 4.2, 0.12, 0xd9dcdb); board(...q, z + 4.2, "OTOPARK", 1.4, WHITE, COACH); }

    // ---- security: tents at the head of the east walk, before the two footbridges, at the west end
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) tent(at(555 + i * 9, 211 + j * 9 + (i % 2)), 6.4);
    for (const a of [268, 277, 285, 362, 371, 380, 389]) tent(at(a, 245), 5.6);
    for (let t = 130; t < 196; t += 8.4) tent(at(westEnd(t) + 16, t), 6.6, t % 3 < 1.5 ? 0xe9ebea : WHITE);
    for (const t of [140, 165, 188]) along(at(westEnd(t) + 25, t), 6, 2.4, g0(at(westEnd(t) + 25, t)), g0(at(westEnd(t) + 25, t)) + 2.6, 0xf4f5f3, 0xc9ced1, {}, N);
    // walk-through gates on the way to the bridges, the rails that line people up to them, the queue
    for (const a of [293.4, 296, 298.6, 399.6, 402.4, 405.2, 408]) {
      const q = at(a, 257), z = g0(q); for (const e of [-0.7, 0.7]) along(at(a + e, 257), 0.22, 0.8, z, z + 2.3, 0x56606a, 0x8d979c); along(q, 1.7, 0.8, z + 2.3, z + 2.55, 0x2c56a6);
      along(at(a + 1.3, 253.6), 0.1, 4.6, z + 0.9, z + 1.05, 0xc9ced1, 0xe9ebea, { airy: true }, N);
      person(...at(a, 252 - hash(Math.round(a), 4920) * 5), Math.round(a * 3));
    }
    for (const [i, a] of [296, 404].entries()) { crowd(quad(a - 9, 237, a + 9, 250), 12, 5100 + i); for (const e of [-7, 7]) lamp(at(a + e, 262), 6); }
    crowd(quad(548, 204, 584, 232), 16, 5200);

    // ---- masts with their heads of floodlights
    for (const q of MASTS) { if (!on(q)) continue; const z = g0(q); lamp(q, 18.2); lamp([q[0] + 0.2, q[1] - 0.2], 14); rod(q, z, q, z + 17.6, 0.2, 0xd9dcdb); along(q, 2.6, 0.7, z + 17, z + 17.7, 0x5b6167, 0xe9ebea); }

    // ---- the eastern field, full of cars, with its three rows of coaches
    for (const [t, from, n, c] of GUESTS) for (let k = 0; k < n; k++) coach(...at(from + k * 13.4, t), k % 2 ? U : S, k === n - 1 && c !== COACH ? 7.5 : 12, c);
    const busy = (a: number, t: number) => GUESTS.some(([row, from, n]) => Math.abs(row - t) < 4 && a > from - 9 && a < from + (n - 1) * 13.4 + 9);
    for (const [r, t] of ROWS.entries()) for (let k = 0, a = 606 + 1.35; a < 754; a += 2.7, k++) if (!busy(a, t + 2.5) && hash(r, k, 4301) < 0.93) car(...at(a, t + 2.6), hash(r, k, 4302) < 0.5 ? N : [-N[0], -N[1]], 4300 + r * 80 + k);
    for (let k = 0, t = 35.35; t < 221; t += 2.7, k++) { if (hash(k, 4311) < 0.86) car(...at(767.5, t), hash(k, 4312) < 0.5 ? U : S, 4400 + k); if (t > 121 && hash(k, 4313) < 0.5) car(...at(790, t), U, 4500 + k); }
    for (let k = 0, a = 613.5; a < 760; a += 3, k++) if (hash(k, 4321) < 0.7) car(...at(a, 7), N, 4560 + k);
    // the white containers and tents along its eastern edge, coaches waiting by the south gate
    for (let t = 56; t < 108; t += 13) along(at(800, t), 12, 3, g0(at(800, t)) - 0.2, g0(at(800, t)) + 2.8, 0xf6f6f3, 0xd9dcdb, { wall: Wall.GLASS }, N);
    tent(at(799, 150), 6); tent(at(799, 159), 6);
    for (let k = 0; k < 6; k++) coach(...at(664 + k * 17, 20), k % 3 ? U : S, k % 3 === 2 ? 7.5 : 12, 0xf4f5f3);

    // ---- the western field: rows of blue and white coaches in its eastern half, the far end empty but for a line of white vans
    for (const [r, t] of ROWS.entries()) for (const [j, d] of [0.7, 4.4].entries()) {
      if (t > 206) continue;
      const colour = (r * 2 + j) % 5 < 3 ? COACH : 0xf4f5f3;
      for (let k = 0, a = 265; a > 158 + (r % 3) * 14; a -= 13.4, k++) if (hash(r * 2 + j, k, 4801) < 0.82) coach(...at(a, t + d), hash(r, 4802 + j) < 0.5 ? U : S, 12, colour);
    }
    for (let k = 0, a = 96; a < 146; a += 3.3, k++) coach(...at(a, 101), N, 5.6, 0xf4f5f3);
    // ---- the middle field: coaches drawn up end-on to the blue platform, a few more in the south, the rest empty
    for (const [t0, t1] of [[13.9, 108], [129.9, 204]]) for (let k = 0, t = t0; t < t1; t += 3.8, k++) if (hash(k, Math.round(t0), 4810) < (t0 < 100 ? 0.72 : 0.56)) coach(...at(522, t), hash(k, 4811) < 0.8 ? S : U, 12, hash(k, Math.round(t0), 4812) < 0.55 ? COACH : 0xf4f5f3);
    for (const [r, t] of [16.5, 28.5, 40.5, 52.5, 64.5].entries()) for (let k = 0, a = 482; a > 420; a -= 13.4, k++) if (hash(r, k, 4820) < 0.42 - r * 0.04) coach(...at(a, t), k % 2 ? U : S, 12, hash(r, k, 4821) < 0.5 ? COACH : 0xf4f5f3);
    for (const [r, t] of ROWS.entries()) for (let k = 0, a = 325.35; a < 420; a += 2.7, k++) if (t < 50 && hash(r, k, 4830) < 0.3) car(...at(a, t + 2.6), N, 4830 + r * 40 + k);

    // ---- gates: a barrier and a booth where the lanes come in, the sign over them, marshals about
    for (const [q, u] of [[[10283, 13668], unit([10268, 13646], [10296, 13690])], [[10458, 13481], [1, 0.4]], [[9872, 13471], [-1, 0]], [[9664, 13364], [-0.9, 0.4]]] as [P, P][]) {
      if (!on(q)) continue; const z = g0(q), v: P = [-u[1], u[0]], post: P = [q[0] + v[0] * 5, q[1] + v[1] * 5];
      along(post, 3, 3, z - 0.2, z + 2.8, WHITE, COACH, { wall: Wall.GLASS }, u);
      rod([q[0] + v[0] * 3.4, q[1] + v[1] * 3.4], z + 1.1, [q[0] - v[0] * 2.6, q[1] - v[1] * 2.6], z + 1.1, 0.12, 0xd9482f);
      person(post[0] - v[0] * 2.4, post[1] - v[1] * 2.4 - 1.6, Math.round(q[0]));
      lamp([post[0] + u[0] * 3, post[1] + u[1] * 3], 7);
    }
    { const q = at(770, 236), z = g0(q); for (const e of [-4, 4]) rod(at(770 + e, 236), z - 0.2, at(770 + e, 236), z + 3.7, 0.13, 0xd9dcdb); board(...q, z + 3.6, "OTOPARK", 2, WHITE, COACH); }
    // ---- the heaps of earth the works left round the asphalt, and weeds on them
    for (const l of [[at(-9, 8), at(6, 120), at(-15, 130), at(10, 196)], [[10474, 13488], [10410, 13640], [10392, 13686]], [at(470, 264), at(640, 264)]] as P[][]) walk(l, 4, 2, (x, y, _dx, _dy, d) => { const k = Math.round(d + x), q: P = [x + hash(k, 5401) * 2 - 1, y + hash(k, 5402) * 2 - 1]; if (on(q) && inside(ZONES.southpark, ...q)) boulder(...q, 0.7 + hash(k, 5403) * 1.1, 5430 + k, [0xb08c62, 0xc2a074, 0xcfb58c]); });
    for (let k = 0; k < 70; k++) { const a = hash(k, 5411) * 200, q = k % 3 ? at(-20 + hash(k, 5412) * 14, a) : at(440 + a, 262 + hash(k, 5413) * 10); if (inside(ZONES.southpark, ...q)) s.tree(q, 0.5 + hash(k, 5414) * 0.6, "bush", 5420 + k); }
    for (const [a, t, r] of [[452, 254, 3.2], [465, 251, 2.4], [-8, 212, 3], [807, 122, 3.4], [812, 132, 2.4]]) { const q = at(a, t); if (on(q)) turn(...q, [[g0(q) - 0.2, r], [g0(q) + r * 0.6, 0.2]], 0xcfc4ae); }
  },
};
