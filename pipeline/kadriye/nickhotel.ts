// Nickelodeon Hotels & Resorts Antalya (2025) at The Land of Legends: the white Y of many storeys with its wavy balconies, gold and coloured
// lattice drops and pierced white skin, the pool deck with Aqua Nick in its shade, the sun terrace on the park side, the arcade that sweeps round
// the amphitheatre, the amphitheatre with its musical fountain, and the entrance with SpongeBob on his jellyfish.
// Ground plan read off the satellite pictures of 2026 (tall things lean there: a roof 30 m up stands 10 m up the picture and 2.5 m to the left of
// its foot, and is set back here); looks and heights from photographs of 2025 and the park's own.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, curve, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ee, IVORY = 0xece7dc, ROOF = 0xe4e2dc, GREY = 0xbfc3c6, WOOD = 0xb0855a, GOLD = 0xc9a24a, BRIGHT_GOLD = 0xe6bd55, ORANGE = 0xef7a22, PINK = 0xd8418f, WARM = 0xffc36a;

// ---- the hotel's plan -----------------------------------------------------------------------------------------------------------------------
/** The Y, counter-clockwise from the south-west corner of its south-west wing: SE face, south face of the east wing, its end, the concave glass front, the north wing's end and west face, the pool face. */
const BODY: P[] = [[23224, 12663], [23249, 12650], [23285, 12703], [23327, 12700], [23328, 12715], [23318, 12728], [23303, 12733], [23292, 12739], [23283, 12749], [23275, 12764], [23266, 12773], [23253, 12778], [23238, 12772], [23246, 12759], [23263, 12724], [23262, 12719], [23236, 12679]];
/** The top storey, set back from the balconies, flush with the glass front. */
const ATTIC: P[] = [[23231, 12672], [23251, 12662], [23283, 12708], [23324, 12704], [23325, 12715], [23318, 12727], [23303, 12732], [23292, 12738], [23283, 12748], [23276, 12762], [23266, 12771], [23253, 12775], [23241, 12771], [23249, 12759], [23266, 12723], [23263, 12718], [23240, 12684]];
/** The two-storey glass restaurant round the foot of the south-west end and along the park side. */
const PODIUM: P[] = [[23216, 12651], [23222, 12645], [23244, 12636], [23254, 12642], [23262, 12657], [23270, 12669], [23281, 12680], [23295, 12689], [23310, 12691], [23323, 12692], [23325, 12701], [23285, 12704], [23249, 12652], [23230, 12668]];
/** The curved sun terrace over the park, one floor up, outside the restaurant. */
const TERRACE: P[] = [[23246, 12636], [23258, 12638], [23267, 12655], [23275, 12665], [23285, 12676], [23298, 12684], [23312, 12688], [23323, 12692], [23310, 12692], [23295, 12690], [23281, 12681], [23270, 12670], [23262, 12658], [23254, 12643]];

// ---- the arcade round the amphitheatre ------------------------------------------------------------------------------------------------------
/** The western arm: two storeys of shops under a white roof, curving north from the hotel's fin. */
const WEST_ARM: P[] = [[23266, 12778], [23269, 12769], [23275, 12761], [23282, 12760], [23280, 12769], [23279, 12779], [23280, 12790], [23282, 12800], [23286, 12812], [23289, 12819], [23282, 12823], [23277, 12824], [23270, 12813], [23266, 12800], [23264, 12789]];
/** Its upper terrace of restaurant tables, towards the lawn. */
const UPPER: P[] = [[23280, 12761], [23286, 12754], [23291, 12763], [23292, 12776], [23291, 12795], [23294, 12809], [23297, 12817], [23289, 12819], [23286, 12812], [23282, 12800], [23280, 12790], [23279, 12779], [23280, 12769]];
/** The southern arm: one storey of stone shops with a flat white roof, from the glass front's east end. */
const SOUTH_ARM: P[] = [[23322, 12712], [23330, 12710], [23342, 12711], [23354, 12705], [23360, 12710], [23346, 12723], [23336, 12731], [23326, 12735], [23320, 12729]];

// ---- the amphitheatre -----------------------------------------------------------------------------------------------------------------------
/** The round side of the half-moon lawn, from its north-west corner to its south-east one; the straight side runs along the basin. */
const LAWN: P[] = [[23293, 12788], [23294, 12779], [23296, 12771], [23300, 12762], [23306, 12755], [23314, 12750], [23324, 12748], [23334, 12749], [23344, 12751]];
const BASIN: P[] = [[23293, 12789], [23345, 12750], [23357, 12743], [23365, 12732], [23374, 12721], [23369, 12715], [23372, 12712], [23381, 12710], [23384, 12720], [23383, 12732], [23385, 12741], [23374, 12754], [23362, 12764], [23352, 12776], [23346, 12783], [23340, 12790], [23332, 12801], [23325, 12813], [23321, 12820], [23314, 12817], [23306, 12812], [23300, 12806], [23296, 12798]];
/** The lawn's curve pushed out by `d` metres. */
const out = (d: number): P[] => LAWN.map((q, i): P => { const u = unit(LAWN[Math.max(0, i - 1)], LAWN[Math.min(LAWN.length - 1, i + 1)]); return [q[0] + u[1] * d, q[1] - u[0] * d]; });

// ---- the pool deck along the west side ------------------------------------------------------------------------------------------------------
const DECK: P[] = [[23208, 12665], [23216, 12651], [23230, 12668], [23237, 12679], [23263, 12718], [23264, 12724], [23247, 12759], [23238, 12772], [23235, 12766], [23225, 12764], [23215, 12740], [23205, 12700]];
const POOL = curve([[23219, 12704], [23225, 12700], [23232, 12703], [23233, 12710], [23239, 12718], [23245, 12728], [23243, 12737], [23237, 12742], [23233, 12737], [23230, 12728], [23223, 12720], [23219, 12713]], 5);
/** The raised sun terrace with its curved white wall on the deck's west side: its outer and inner edge, from the south. */
const WEST_OUTER: P[] = [[23211, 12668], [23208, 12684], [23208, 12701], [23212, 12716], [23218, 12730], [23226, 12748], [23232, 12757]], WEST_INNER: P[] = [[23217, 12668], [23214, 12684], [23214, 12700], [23217, 12713], [23224, 12728], [23232, 12744], [23238, 12754]];

// ---- the entrance ---------------------------------------------------------------------------------------------------------------------------
/** The loop of the drive round the fountain, and the road that leaves it to the north. */
const LOOP: P[] = [[23228, 12839], [23220, 12831], [23213, 12821], [23211, 12811], [23213, 12802], [23219, 12797], [23227, 12795], [23236, 12796], [23244, 12800], [23248, 12808], [23248, 12818], [23245, 12827], [23240, 12837], [23234, 12843]];
const ROAD: P[] = [[23240, 12863], [23238, 12850], [23234, 12843], [23228, 12839]];
const FOUNTAIN: P[] = curve([[23227, 12815], [23229, 12809], [23236, 12809], [23241, 12814], [23242, 12822], [23238, 12829], [23232, 12833], [23227, 12829], [23226, 12822]], 4);
const PARKING: P[] = [[23188, 12844], [23195, 12853], [23207, 12862], [23219, 12861], [23228, 12850], [23224, 12843], [23211, 12831], [23199, 12827], [23191, 12835]];
const CANOPY: P[] = [[23223, 12812], [23229, 12817], [23234, 12810], [23238, 12807], [23243, 12804], [23247, 12797], [23242, 12792], [23233, 12789]];
const GARDEN: P[] = [[23246, 12795], [23251, 12806], [23252, 12821], [23247, 12835], [23238, 12853], [23243, 12851], [23254, 12836], [23258, 12822], [23266, 12825], [23264, 12800], [23263, 12786], [23250, 12786]];
const WEST_STRIP: P[] = [[23165, 12858], [23180, 12835], [23195, 12815], [23203, 12808], [23207, 12818], [23203, 12826], [23191, 12836], [23188, 12845], [23195, 12856], [23204, 12862], [23180, 12862]];

/** A wavy balcony slab along a face that has the open air on its right, `reach` metres out and swinging by `swing`; a warm strip of light under its lip. */
function balcony(s: Stage, a: P, b: P, z: number, reach: number, swing: number, phase: number) {
  const u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(len / 1.5)), at = (t: number, o: number): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o];
  const lip = Array.from({ length: n + 1 }, (_, i) => at((len * i) / n, reach + swing * Math.sin(((len * i) / n) * 0.52 + phase)));
  s.prism([...lip, at(len, -0.3), at(0, -0.3)], z, z + 0.42, { roof: Roof.PLAIN, wc: WHITE, rc: IVORY, airy: true });
  for (let i = 0; i < n; i++) { const p = lip[i], q = lip[i + 1], v = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]); s.box((p[0] + q[0]) / 2 + v[1] * 0.08, (p[1] + q[1]) / 2 - v[0] * 0.08, v, l + 0.06, 0.12, z - 0.14, z + 0.04, plain(0xf1e6cc, 0xf1e6cc, { airy: true, neon: WARM })); }
}
/** A point `t` metres along a face from `a` to `b` and `o` metres out to its right. */
const on = (a: P, b: P, t: number, o: number): P => { const u = unit(a, b); return [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o]; };

/** A drop of pierced metal in a white rim hanging from the eaves: `t` along the face, `w` wide, from `top` down to a round foot at `low`. */
function drop(s: Stage, g: number, a: P, b: P, t: number, w: number, top: number, low: number, fill: number) {
  const u = unit(a, b), r = w / 2, foot = (d: number) => low + r * 1.5 * (1 - Math.sqrt(Math.max(0, 1 - (d / r) ** 2)));
  for (let d = -r + 0.3; d < r; d += 0.6) { const [x, y] = on(a, b, t + d, 2.1), k = Math.round((d + r) / 0.6); s.box(x, y, u, 0.62, 0.3, g + foot(d), g + top, plain(k % 2 ? fill : BRIGHT_GOLD, fill, { airy: true, neon: k % 2 ? 0xc98a2a : WARM })); for (let z = g + foot(d) + 0.6 + (k % 2) * 0.7; z < g + top - 0.5; z += 1.5) s.box(x + u[1] * 0.2, y - u[0] * 0.2, u, 0.3, 0.1, z, z + 0.4, plain(0xf1e2b0, 0xf1e2b0, { airy: true })); }
  const rim = Array.from({ length: 17 }, (_, i) => { const d = -r + (w * i) / 16, [x, y] = on(a, b, t + d, 2.3); return [x, y, g + foot(d)] as [number, number, number]; });
  const all: [number, number, number][] = [[rim[0][0], rim[0][1], g + top], ...rim, [rim[16][0], rim[16][1], g + top]];
  for (let i = 0; i + 1 < all.length; i++) s.add({ k: "limb", from: all[i], to: all[i + 1], r0: 0.42, r1: 0.42, c: WHITE, neon: 0xfff0c8 });
}
/** A square bay of coloured lattice in a white frame on a face. */
function panel(s: Stage, g: number, a: P, b: P, t: number, w: number, low: number, top: number, c: number) {
  const u = unit(a, b), [x, y] = on(a, b, t, 2);
  s.box(x, y, u, w, 0.4, g + low, g + top, plain(WHITE, WHITE, { airy: true }));
  const n = Math.round((w - 1) / 0.6), m = Math.round((top - low - 1) / 0.6);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [px, py] = on(a, b, t - w / 2 + 0.8 + i * 0.6, 2.25); s.box(px, py, u, 0.58, 0.14, g + low + 0.5 + j * 0.6, g + low + 1.1 + j * 0.6, plain((i + j) % 2 ? c : (i * j) % 3 ? 0x3b4a52 : WHITE, c, { airy: true, neon: (i + j) % 2 ? c : undefined })); }
}
/** The white pierced skin that stands before the pool face: broad arches and scoops cut out of an eleven-metre wall, raised wavy ribs on it, a line of light along its top. */
function skin(s: Stage, g: number, a: P, b: P) {
  const u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), ARCH = 9;
  const open = (t: number) => { const k = Math.floor(t / ARCH), d = t - (k + 0.5) * ARCH, [w, h] = k % 2 ? [4, 5.2] : [6.6, 9]; return Math.abs(d) < w / 2 ? h * Math.sqrt(1 - ((2 * d) / w) ** 2) ** 0.8 : 0; };
  const crest = (t: number) => { const d = ((t + ARCH / 2) % ARCH) - ARCH / 2, k = Math.round(t / ARCH); return 11 - (k % 2 === 0 && Math.abs(d) < 2.6 ? 3.4 * Math.sqrt(1 - (d / 2.6) ** 2) : 0) + Math.sin(t * 0.35) * 0.4; };
  for (let t = 0.3; t < len; t += 0.55) {
    const [x, y] = on(a, b, t, 0), lo = open(t), hi = crest(t); if (lo >= hi - 0.4) continue;
    s.box(x, y, u, 0.6, 0.8, g + lo, g + hi, plain(WHITE, WHITE, { airy: true }));
    s.box(x, y, u, 0.6, 0.85, g + hi, g + hi + 0.14, plain(0xe9f0fa, 0xe9f0fa, { airy: true, neon: 0xbfd8ff }));
    for (const [z0, f] of [[2.6, 0.9], [5.4, -1.3], [8.2, 0.7]]) { const z = z0 + Math.sin(t * f + z0) * 0.8; if (z > lo + 0.3 && z < hi - 0.4) { const [px, py] = on(a, b, t, 0.45); s.box(px, py, u, 0.56, 0.1, g + z, g + z + 0.26, plain(0xc9ccd0, 0xc9ccd0, { airy: true })); } }
  }
}
/** A tall white blade: a wall along a line, its top following `h` of the distance from its start; wavy ribs and round holes on the side to the right. */
function blade(s: Stage, g: number, a: P, b: P, thick: number, h: (t: number) => number, seed: number) {
  const u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let t = 0.2; t < len; t += 0.4) { const [x, y] = on(a, b, t, 0); s.box(x, y, u, 0.46, thick, g - 0.3, g + h(t), plain(WHITE, IVORY)); }
  // a smooth rounded coping over the top
  for (let t = 0; t < len; t += 1) { const [x0, y0] = on(a, b, t, thick / 2), [x1, y1] = on(a, b, Math.min(len, t + 1), thick / 2); s.add({ k: "limb", from: [x0, y0, g + h(t)], to: [x1, y1, g + h(Math.min(len, t + 1))], r0: 0.3, r1: 0.3, c: 0xc3c8ce }); }
  for (let t = 0.5; t < len - 0.5; t += 0.5) for (const [z0, f] of [[10, 0.9], [18, -0.8], [26, 0.7]]) { const z = z0 + Math.sin(t * f + z0) * 1.6; if (z < h(t) - 1.5) { const [x, y] = on(a, b, t, thick / 2 + 0.06); s.box(x, y, u, 0.52, 0.1, g + z, g + z + 0.4, plain(0xc9cdd2, 0xc9cdd2, { airy: true })); } }
  // lamps in the ground wash the blade with light at night
  for (let t = 1; t < len; t += 2.2) { const [x, y] = on(a, b, t, thick / 2 + 0.15); s.box(x, y, u, 0.7, 0.2, g, g + 0.5, plain(0xd9dcdf, 0xd9dcdf, { airy: true, neon: 0xcfe0ff })); }
  for (let k = 0; k < len * 1.6; k++) { const t = 1 + hash(seed, k, 1) * (len - 2), z = 3 + hash(seed, k, 2) * (h(t) - 6), [x, y] = on(a, b, t, thick / 2 + 0.02), r = 0.4 + hash(seed, k, 3) * 0.6; s.box(x, y, u, r, 0.08, g + z, g + z + r * 1.6, plain(0xaab0b8, 0xaab0b8, { airy: true })); }
}

function hotel(s: Stage) {
  const g = s.heightAt(23270, 12720);
  // the body: two floors of glass, five of rooms (wooden soffits, green glass and wood by turns under the white balconies), the attic set back
  s.prism(BODY, g - 1, g + 9, { wall: Wall.CURTAIN, floor: 0, wc: WHITE, rc: ROOF });
  s.prism(BODY, g + 8, g + 27, { wall: Wall.LOUVRES, floor: 3.6, wc: WOOD, rc: 0xdedbd3 });
  s.prism(ATTIC, g + 27, g + 30.4, { wall: Wall.LOUVRES, floor: 3.4, wc: WHITE, rc: ROOF });
  // balconies on every face that looks into the park: the south-west end between its white cheeks, the SE face, the east wing's south, the north wing's pool face
  const faces: [P, P, number, number][] = [[on(BODY[0], BODY[1], 3.6, 0), on(BODY[0], BODY[1], 24.8, 0), 1.5, 0.55], [BODY[1], on(BODY[1], BODY[2], 62, 0), 0.85, 0.45], [on(BODY[2], BODY[3], 1.5, 0), on(BODY[2], BODY[3], 39, 0), 0.9, 0.5], [BODY[13], BODY[14], 0.85, 0.45]];
  for (const [i, [a, b, reach, swing]] of faces.entries()) for (let f = 0; f < 6; f++) balcony(s, a, b, g + 9 + f * 3.6, reach + (f === 0 ? 0.3 : 0), swing, f * 1.9 + i);
  // the white cheeks at the two corners of the south-west end, and the wall at the meeting of the south-west and east wings
  for (const t of [1.7, 26.4]) { const [x, y] = on(BODY[0], BODY[1], t, 0.9); s.box(x, y, unit(BODY[0], BODY[1]), 3.5, 3.4, g + 8.5, g + 31, plain(WHITE, IVORY)); }
  { const [x, y] = on(BODY[1], BODY[2], 63.4, 0.6); s.box(x, y, unit(BODY[1], BODY[2]), 2.4, 3, g + 8.5, g + 31, plain(WHITE, IVORY)); }
  // gold lattice drops and bays of coloured lattice
  drop(s, g, BODY[2], BODY[3], 25, 8, 30.6, 12.5, GOLD);
  drop(s, g, BODY[13], BODY[14], 9, 7.6, 30.6, 13, GOLD);
  panel(s, g, BODY[13], BODY[14], 28, 8, 14, 22, PINK);
  panel(s, g, BODY[1], BODY[2], 44, 7.6, 15.6, 23.4, 0x56a83f);
  panel(s, g, BODY[1], BODY[2], 17, 6.6, 12, 19, 0x3f8fd0);
  // the partitions of the top-floor terraces on the ledge
  for (const [a, b, t0, t1] of [[BODY[16], BODY[15], 8, 50], [BODY[1], BODY[2], 7, 60], [BODY[2], BODY[3], 6, 38], [BODY[13], BODY[14], 2, 36]] as const) for (let t = t0; t < t1; t += 3.4) { const right = a !== BODY[16], [x, y] = on(a, b, t, right ? -1.4 : 1.4); s.box(x, y, unit(a, b), 0.6, 2.6, g + 27, g + 28.7, plain(WHITE)); }
  // the pale metal roofs along the pool side of the wings, and the plant in long rows down their middles
  for (const [a, b, w] of [[[23240, 12682], [23261, 12713], 4.6], [[23248, 12764], [23262, 12736], 4], [[23292, 12706], [23321, 12705], 3.4]] as [P, P, number][]) { const u = unit(a, b); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, Math.hypot(b[0] - a[0], b[1] - a[1]), w, g + 30.4, g + 31.3, { roof: Roof.METAL, wc: GREY, rc: GREY }); }
  for (const [i, [a, b, w, n]] of ([[[23246, 12674], [23272, 12712], 7, 60], [[23258, 12762], [23276, 12725], 5, 34], [[23292, 12714], [23321, 12713], 5, 26], [[23270, 12716], [23283, 12722], 7, 14]] as [P, P, number, number][]).entries()) {
    const u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // a dark well under the row, the machines and ducts standing in it
    s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, len, w * 0.72, g + 30.4, g + 30.5, plain(0xa7a9a8, 0xb2b3b0));
    for (let k = 0; k < n; k++) { const [x, y] = on(a, b, hash(i, k, 11) * len, (hash(i, k, 12) - 0.5) * w), big = hash(i, k, 13), l = big > 0.85 ? 4.5 : 0.8 + big * 1.8; s.box(x, y, u, l, 0.7 + hash(i, k, 14) * 1.2, g + 30.4, g + 31.1 + hash(i, k, 15) * 1.2, plain(0x737a80, hash(i, k, 16) < 0.4 ? 0x6d767d : hash(i, k, 17) < 0.5 ? 0xd9dbda : 0xa9afb2)); }
    for (let k = 0; k < n / 4; k++) { const [x, y] = on(a, b, hash(i, k, 18) * len, (hash(i, k, 19) - 0.5) * w); s.box(x, y, u, 3 + hash(i, k, 20) * 4, 0.45, g + 31, g + 31.5, plain(0x8f979d, 0xc3c8ca, { airy: true })); }
  }
  // the raised white edge that runs along the glass front, rising and falling
  const front: P[] = [BODY[9], BODY[8], BODY[7], BODY[6], BODY[5]]; let run = 0;
  for (let i = 0; i + 1 < front.length; i++) { const a = front[i], b = front[i + 1], u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0.5; t < len; t += 1, run += 1) { const [x, y] = on(a, b, t, 0.4); s.box(x, y, u, 1.1, 2.2, g + 29.4, g + 31.4 + Math.sin(run * 0.21) * 0.9, plain(WHITE)); } }
  // the glass front itself: white blades from the terrace to the eaves, two of them bowing round the golden ball
  for (let i = 0; i + 1 < front.length; i++) { const [x, y] = on(front[i], front[i + 1], 1, 0.5); s.box(x, y, unit(front[i], front[i + 1]), 0.9, 0.9, g + 3, g + 29.4, plain(WHITE)); }
  const mouth: P = [23297, 12738.5], n: P = [0.62, 0.78];
  for (const e of [-1, 1]) for (let k = 0; k < 12; k++) { const p = (j: number): [number, number, number] => { const z = 3.5 + j * 2.16, w = e * (3.4 + Math.sin((j / 12) * Math.PI) ** 4 * 3); return [mouth[0] + n[1] * w, mouth[1] - n[0] * w, g + z]; }; s.add({ k: "limb", from: p(k), to: p(k + 1), r0: 0.5, r1: 0.5, c: WHITE, neon: 0xe8f0ff }); }
  { const x = mouth[0] + n[0] * 3, y = mouth[1] + n[1] * 3, r = 4.4; s.turn(x, y, Array.from({ length: 9 }, (_, i): P => { const a = -1.5708 + (i / 8) * 3.1416; return [g + 19 + Math.sin(a) * r, Math.max(0.2, Math.cos(a) * r)]; }), GOLD); s.turn(x, y, [[g + 12.5, 1.6], [g + 14.8, 2]], GOLD); for (const h of [-2, 0, 2]) s.turn(x, y, [[g + 19 + h, Math.sqrt(r * r - h * h) + 0.14], [g + 19.3 + h, Math.sqrt(r * r - h * h) + 0.14]], 0xf0d27a); }
  // the pointed lip of the roof over the doors
  s.prism([[23277.5, 12737], [23290.5, 12739.6], [23287, 12744.5]], g + 30.4, g + 31.5, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe4cfc4, airy: true });
  // the tall white blades at the two ends of the front: the pointed one by the north wing, the rounded one at the end of the east wing
  blade(s, g, [23262, 12782], [23276, 12763], 2.4, t => (t < 5 ? 17 + t * 5.4 : t < 10 ? 44 - (t - 5) * 2.4 : 32 - (t - 10) * 0.1), 41);
  blade(s, g, [23258.5, 12787], [23263, 12781], 1.6, t => 3 + t * 1.4, 42);
  blade(s, g, [23326, 12699], [23329.5, 12716], 1.8, t => 28 + Math.sin((t / 17.4) * 2.6) * 6.5, 43);
  blade(s, g, [23329.5, 12716], [23319, 12729], 1.8, t => 34.5 - t * 0.32 - (t > 11 ? (t - 11) * 1.2 : 0), 44);
  // the pierced skin before the pool face
  skin(s, g, [23233.5, 12681.5], [23260.5, 12721]);
  skin(s, g, [23243, 12759], [23259.6, 12724]);
}

function podium(s: Stage) {
  const g = s.heightAt(23270, 12690);
  s.prism(PODIUM, g - 1, g + 8.2, { wall: Wall.CURTAIN, floor: 0, wc: WHITE, rc: ROOF });
  s.prism(offset(ccw(PODIUM), 0.9), g + 8.2, g + 9, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe6d8cc, airy: true });
  // the glass rail round the edge of that roof, and its lit soffit
  walk([...PODIUM.slice(0, 10), [23323, 12692]], 1.8, 0.9, (x, y, dx, dy) => { s.box(x + dy * 0.6, y - dx * 0.6, [dx, dy], 1.82, 0.1, g + 9, g + 9.9, plain(0xbcd3d8, 0xf1eee6, { airy: true })); s.box(x + dy * 0.95, y - dx * 0.95, [dx, dy], 1.82, 0.1, g + 8.15, g + 8.35, plain(0xf1e6cc, 0xf1e6cc, { airy: true, neon: WARM })); });
  s.prism(TERRACE, g - 0.5, g + 4.2, { wall: Wall.STONE, wc: WHITE, rc: 0xd9d2c6, roof: Roof.PLAIN });
  walk(TERRACE.slice(0, 8), 2, 1, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 2.05, 0.14, g + 4.2, g + 5.2, plain(0xbfd9de, 0xf4f2ec, { airy: true })); });
  walk(TERRACE.slice(0, 8), 4.6, 2.5, (x, y, dx, dy, at) => {
    const q: P = [x - dy * 2.1, y + dx * 2.1], k = Math.round(at);
    s.turn(...q, [[g + 4.2, 0.08], [g + 6.4, 0.08]], IVORY); s.turn(...q, [[g + 6.3, 1.35], [g + 6.55, 1.25], [g + 7, 0.1]], k % 3 ? 0xd8452f : 0xf1eee6);
    for (const e of [-1.3, 1.3]) { s.box(q[0] + dx * e, q[1] + dy * e, [dx, dy], 0.7, 0.7, g + 4.2, g + 4.9, plain(0x8a5c40, 0xd8452f)); s.person(q[0] + dx * e, q[1] + dy * e - 0.4, k * 7 + (e > 0 ? 1 : 0)); }
    s.box(x, y, [dx, dy], 0.5, 0.5, g + 5.2, g + 5.45, plain(0xf6e2b0, 0xf6e2b0, { airy: true, neon: WARM }));
  });
  // the tables before the restaurant's glass at the south-west end
  walk([[23218, 12648], [23242, 12637]], 8, 2, (x, y) => s.lamp([x, y], 3.2));
  walk([[23217, 12647.5], [23243, 12636]], 3.3, 1, (x, y, dx, dy, at) => { s.table([x, y], at % 2 < 1 ? 0xf1eee6 : 0xd8622f, Math.atan2(dy, dx), 0x6d5a48); if (hash(Math.round(at), 5, 61) < 0.5) s.person(x + dy * 1.1, y - dx * 1.1, Math.round(at) + 500); });
}

function arcade(s: Stage) {
  const g = s.heightAt(23290, 12780), shop = { wall: Wall.MALL, wc: 0xe2d8c6, rc: WHITE };
  // the western arm: its white roof with the long row of skylights down the back and a gutter line along the middle
  s.prism(WEST_ARM, g - 1, g + 9, { ...shop, roof: Roof.PLAIN });
  s.prism(offset(ccw(WEST_ARM), 0.7), g + 9, g + 9.6, { roof: Roof.PLAIN, wc: WHITE, rc: 0xf1efe9, airy: true });
  walk([[23269, 12778], [23267.6, 12791], [23269.4, 12801], [23273, 12811], [23279, 12821]], 2.1, 0.8, (x, y, dx, dy) => { s.box(x - dy * -1.2, y + dx * -1.2, [dx, dy], 1.4, 3, g + 9.6, g + 9.9, plain(0x66767f, 0x4f636d, { neon: 0x8a7048 })); });
  walk([[23273, 12764], [23275, 12779], [23275.5, 12791], [23278.5, 12802], [23283, 12815], [23285, 12820]], 1.2, 0, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 1.25, 0.35, g + 9.6, g + 9.75, plain(0xc9c7c1, 0xc9c7c1)); });
  // the upper terrace over the lower shops: glass railing, white square umbrellas, tables
  s.prism(UPPER, g - 0.5, g + 4.4, { wall: Wall.MALL, wc: 0xd9cfbc, rc: 0xc9c1b2, roof: Roof.PLAIN });
  const rim: P[] = [[23286, 12754], [23291, 12763], [23292, 12776], [23291, 12795], [23294, 12809], [23297, 12817]];
  walk(rim, 2, 1, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 2.05, 0.14, g + 4.4, g + 5.4, plain(0x9fb6bc, 0x6a6f73, { airy: true })); });
  for (let k = 0; k < 190; k++) { const x = 23279 + hash(k, 71) * 18, y = 12754 + hash(k, 72) * 64; if (!inside(offset(ccw(UPPER), -0.9), x, y)) continue; s.box(x, y, [0.8, 0.6], 1.1, 0.9, g + 4.4, g + 5.15, plain(0x5b4a3c, k % 3 ? 0x8a6a4c : 0xf1eee6)); if (k % 2) s.person(x + 0.9, y - 0.5, k + 700); }
  for (const [x, y] of [[23286.5, 12762], [23288, 12771], [23287, 12783], [23284, 12791], [23288.5, 12801], [23290.5, 12811]] as P[]) { s.turn(x, y, [[g + 4.4, 0.09], [g + 7.4, 0.09]], 0xd9dcdb); s.box(x, y, [0.95, 0.3], 3.2, 3.2, g + 6.9, g + 7.05, { roof: Roof.PLAIN, wc: 0xd9d5cb, rc: 0xf6f4ee, airy: true }); s.box(x, y, [0.95, 0.3], 0.5, 0.5, g + 7.05, g + 7.3, plain(0xd9d5cb, 0xcfcabd, { airy: true })); }
  // the southern arm: flat white roof over stone shops, white tensile sails at its east end
  s.prism(SOUTH_ARM, g - 1, g + 5.6, shop);
  s.prism(offset(ccw(SOUTH_ARM), 1), g + 5.6, g + 6.1, { roof: Roof.PLAIN, wc: WHITE, rc: 0xefece5, airy: true });
  for (const [x, y, r] of [[23342.5, 12731.5, 4], [23349, 12727.5, 4.4], [23354, 12721, 3.4]]) { s.turn(x, y, [[g, 0.14], [g + 6.2, 0.14]], IVORY); s.box(x, y, [0.83, -0.56], r * 1.5, r * 1.5, g + 4, g + 4.25, { roof: Roof.HIP, slope: 0.5, wc: 0xeadfc8, rc: 0xf0e6d2, airy: true }); }
  // and the tables of its terrace beside the water
  walk([[23354, 12738], [23358, 12729], [23364, 12721], [23369, 12715]], 3, 1, (x, y, dx, dy, at) => { s.table([x + dy * 1.2, y - dx * 1.2], 0xf1eee6, Math.atan2(dy, dx)); s.person(x + dy * 2.3, y - dx * 2.3, Math.round(at) + 1700); });
}

function amphitheatre(s: Stage) {
  const g = s.heightAt(23310, 12760);
  // the clipped turf, one even dark green, and black posts round its rim and along its straight side by the water
  s.prism(ccw(LAWN), g - 0.4, g + 0.04, { roof: Roof.PLAIN, wc: 0x4f8a3a, rc: 0x559440 });
  walk(out(2.6), 2.4, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.5, 0.7, g, g + 0.45, plain(0xbdb8ae, 0xe6e2d8)));
  walk([[23294.8, 12789.3], [23346, 12751.2]], 2, 1, (x, y) => s.turn(x, y, [[g, 0.14], [g + 1.1, 0.14]], 0x2b2f33));
  // six broad steps of seats, rising away from the water, two stairs cut through them, and the terrace of tables before the glass
  const rings = Array.from({ length: 7 }, (_, k) => out(3.4 + k * 1.15));
  for (let k = 0; k < 6; k++) for (let i = 2; i < 6; i++) { const a = rings[k][i], b = rings[k][i + 1], c = rings[k + 1][i + 1], d = rings[k + 1][i]; s.prism(ccw([a, b, c, d]), g - 0.5, g + 0.55 * (k + 1), { roof: Roof.PLAIN, wc: 0xc9c4ba, rc: k % 2 ? 0xd4d0c6 : 0xe9e6de }); }
  for (const i of [3, 5]) walk([rings[0][i], rings[6][i]], 1.15, 0.6, (x, y, dx, dy, at) => s.box(x, y, [dx, dy], 1.1, 1.6, g, g + 0.6 + 0.55 * Math.floor(at / 1.15), plain(0xaaa59c, 0xb4b0a8)));
  // warm strips under the lips of the steps, lamps round the lawn
  for (let k = 0; k < 6; k += 2) for (let i = 2; i < 6; i++) { const a = rings[k][i], b = rings[k][i + 1], v = unit(a, b); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, v, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.14, g + 0.55 * (k + 1) - 0.1, g + 0.55 * (k + 1) + 0.04, plain(0xe9e2cc, 0xe9e2cc, { airy: true, neon: WARM })); }
  walk(out(1.4), 8, 3, (x, y) => s.lamp([x, y], 3.4));
  const terrace: P[] = [...rings[6].slice(2, 7), [23318, 12728], [23303, 12733], [23292, 12739], [23283, 12749], [23279, 12759]];
  s.prism(ccw(terrace), g - 0.5, g + 3.5, { roof: Roof.PLAIN, wc: IVORY, rc: 0xcfc9bd });
  for (let k = 0, put = 0; k < 200 && put < 30; k++) { const x = 23279 + hash(k, 81) * 45, y = 12729 + hash(k, 82) * 38; if (!inside(offset(ccw(terrace), -1), x, y)) continue; put++; if (put % 6 === 0) { s.box(x, y, [0.8, -0.6], 2.8, 1.2, g + 3.5, g + 4.3, plain(0xd9d4c8, 0x5f8f3c)); continue; } s.box(x, y, [0.8, -0.6], 1, 0.9, g + 3.5, g + 4.25, plain(0x5b4a3c, put % 2 ? 0xf1eee6 : 0xd8b890)); if (put % 2) s.person(x + 0.9, y - 0.3, k + 900); if (put % 5 === 0) s.turn(x, y, [[g + 5.6, 1.4], [g + 5.8, 1.3], [g + 6.3, 0.1]], 0xf4f2ec); }
  // at the south-east end a square of lawn and the winding ramps with their clipped hedges
  s.prism([[23325, 12736], [23332, 12734], [23334, 12743], [23327, 12744]], g - 0.5, g + 1.4, { roof: Roof.PLAIN, wc: 0xcfc9bd, rc: 0x679d3a });
  for (const [i, l] of ([[[23334, 12731], [23338, 12738], [23336, 12744]], [[23338, 12730], [23343, 12737], [23341, 12744], [23345, 12747]]] as P[][]).entries()) walk(l, 0.9, 0, (x, y) => s.bush(x, y, 0.75, i * 90 + Math.round(x * 3), g));
  // people on the steps and a few on the lawn
  for (let k = 0; k < 26; k++) { const i = 2 + (k % 4), t = hash(k, 85), r = Math.floor(hash(k, 86) * 6), a = rings[r][i], b = rings[r][i + 1]; s.person(a[0] + (b[0] - a[0]) * t - 0.3, a[1] + (b[1] - a[1]) * t - 0.3, k + 1100); }
  for (const [i, q] of ([[23305, 12770], [23306.5, 12771], [23319, 12757], [23330, 12755], [23312, 12765]] as P[]).entries()) s.person(...q, i + 1200);
}

function basin(s: Stage) {
  const g = s.heightAt(23330, 12775);
  s.prism(BASIN, g - 0.6, g + 0.05, { roof: Roof.PLAIN, wc: 0x172c55, rc: 0x203c70 });
  // the dark rim of the long oval fountain, lying a little over the water
  const c: P = [23325.6, 12775.6], u: P = [0.83, -0.56], oval = (a: number, l = 17.5, w = 6): [number, number, number] => [c[0] + u[0] * Math.cos(a) * l - u[1] * Math.sin(a) * w, c[1] + u[1] * Math.cos(a) * l + u[0] * Math.sin(a) * w, g + 0.3];
  for (let k = 0; k < 48; k++) s.add({ k: "limb", from: oval((k / 48) * 6.2832), to: oval(((k + 1) / 48) * 6.2832), r0: 0.4, r1: 0.4, c: 0x45639c, neon: k % 3 ? undefined : 0x7a4aff });
  // the jets: a tall row on the far side that sways in height, a low one on the near side, nozzles between them
  for (let k = 0; k < 19; k++) { const t = -12 + k * 1.33, x = c[0] + u[0] * t - u[1] * 2.2, y = c[1] + u[1] * t + u[0] * 2.2, h = 3.6 + Math.sin(k * 0.42) * 1.8; s.add({ k: "lathe", x, y, prof: [[g, 0.22], [g + h * 0.7, 0.16], [g + h, 0.3], [g + h + 0.35, 0.06]], tex: 0, c: 0xe6f6ff, seed: k, neon: k % 2 ? 0xff7ac8 : 0xc97aff }); }
  for (let k = 0; k < 22; k++) { const t = -12.5 + k * 1.19, x = c[0] + u[0] * t + u[1] * 2.8, y = c[1] + u[1] * t - u[0] * 2.8; s.turn(x, y, [[g, 0.24], [g + 0.9, 0.12], [g + 1.1, 0.05]], 0xd6eefa); }
  for (let k = 0; k < 14; k++) { const t = -11 + hash(k, 91) * 22, o = (hash(k, 92) - 0.5) * 2.4; s.turn(c[0] + u[0] * t - u[1] * o, c[1] + u[1] * t + u[0] * o, [[g, 0.4], [g + 0.35, 0.25]], 0x8ea6b4); }
  // the plank jetties along the north-western bank, gilded boats moored beside them
  for (const [a, b] of [[[23297, 12793.5], [23303.5, 12791.4]], [[23300.6, 12802], [23307, 12797.8]], [[23306, 12808.6], [23311.4, 12803]], [[23312.4, 12813], [23316.8, 12806.2]], [[23319, 12816.6], [23322.6, 12809]]] as [P, P][]) { const v = unit(a, b); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, v, Math.hypot(b[0] - a[0], b[1] - a[1]), 2.2, g - 0.3, g + 0.45, plain(0x6d4d38, 0xc59a72)); }
  for (const [q, v] of [[[23305, 12795], [0.92, -0.38]], [[23310, 12800.6], [0.78, -0.62]], [[23318.5, 12805.5], [0.5, -0.87]]] as [P, P][]) {
    s.box(...q, v, 6, 1.9, g, g + 0.7, plain(0x8a5a20, BRIGHT_GOLD, { neon: 0xffb847 })); s.box(...q, v, 4.2, 1.1, g + 0.7, g + 0.78, plain(0x6a3a28, 0x7a3a2a));
    for (const e of [-3.2, 3.2]) s.add({ k: "limb", from: [q[0] + v[0] * e * 0.9, q[1] + v[1] * e * 0.9, g + 0.5], to: [q[0] + v[0] * e * 1.14, q[1] + v[1] * e * 1.14, g + 2], r0: 0.34, r1: 0.14, c: BRIGHT_GOLD, neon: 0xffb847 });
  }
  // the white boardwalk along the southern arm's bank
  s.box(23365.6, 12731.6, unit([23357, 12743], [23374, 12721]), 27.5, 1.6, g - 0.3, g + 0.5, plain(IVORY, 0xf1eee6));
  // lamps along both banks
  for (const q of [[23295, 12800], [23303, 12815], [23319, 12822], [23331, 12806], [23341, 12793], [23354, 12778], [23366, 12765], [23379, 12752], [23357, 12740], [23369, 12722], [23303, 12786], [23318, 12775], [23334, 12762]] as P[]) s.lamp(q, 4);
  // the bank: posts and chains on the promenade's side
  walk([[23321, 12820], [23325, 12813], [23332, 12801], [23340, 12790], [23346, 12783], [23352, 12776], [23362, 12764], [23374, 12754], [23385, 12741]], 2.4, 1, (x, y) => s.turn(x + 0.5, y + 0.4, [[g, 0.16], [g + 1, 0.16]], 0x26292d));
}

function promenade(s: Stage) {
  const g = s.heightAt(23330, 12810);
  // white café tables in rows before the kiosks, and round the north-western bank by the jetties
  for (const [i, l] of ([[[23323, 12820], [23329, 12809], [23337, 12796], [23347, 12784], [23358, 12772], [23370, 12761]], [[23295, 12792], [23295.5, 12801], [23299.5, 12809], [23306, 12815.5], [23314, 12820]]] as P[][]).entries()) walk(l, 2.6, 1, (x, y, dx, dy, at) => {
    const e = i ? -1.2 : 1.6, q: P = [x - dy * e, y + dx * e]; if (!inside(ZONES.nickhotel, ...q)) return;
    s.turn(...q, [[g, 0.1], [g + 0.72, 0.1], [g + 0.74, 0.5], [g + 0.82, 0.5]], 0xf4f2ec); s.box(q[0] + dx * 0.85, q[1] + dy * 0.85, [dx, dy], 0.45, 0.45, g, g + 0.6, plain(0x3b3f44)); if (hash(i, Math.round(at), 93) < 0.3) s.person(q[0] - dx * 0.8, q[1] - dy * 0.8, Math.round(at) + i * 300 + 1800);
  });
  // wooden kiosks and clipped round trees along the eastern bank
  for (const [x, y] of [[23324, 12823.5], [23333.6, 12809.6], [23343, 12797], [23355.5, 12779]] as P[]) { s.box(x, y, [0.56, -0.83], 4.2, 3.6, g, g + 2.8, { wall: Wall.MALL, wc: 0x9a7a58, rc: 0xd9c4a4 }); s.box(x, y, [0.56, -0.83], 5.2, 4.6, g + 2.8, g + 3.1, { roof: Roof.HIP, slope: 0.36, wc: 0xd2b48e, rc: 0xe0c8a6 }); }
  for (const [i, q] of ([[23327.5, 12817.5], [23330, 12813], [23337.5, 12803], [23340, 12800], [23347, 12791], [23350, 12786], [23360, 12773], [23367, 12766], [23378, 12757], [23387, 12748]] as P[]).entries()) { s.turn(...q, [[g, 0.2], [g + 2, 0.2]], 0x6d5a48); s.add({ k: "tree", x: q[0], y: q[1], b: g + 1.4, r: 1.6, h: 3, kind: "citrus", seed: i + 300 }); }
  // café tables on the gridded terrace north of the water
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = 23298 + i * 3.8 + j * 0.9, y = 12817 + j * 3.8 + i * 0.6; if (!inside(ZONES.nickhotel, x, y) || hash(i, j, 95) < 0.25 || (x > 23310 && y < 12821)) continue; s.turn(x, y, [[g, 0.12], [g + 0.72, 0.12], [g + 0.74, 0.55], [g + 0.82, 0.55]], 0xf1eee6); for (const e of [-0.9, 0.9]) s.box(x + e, y, [1, 0], 0.5, 0.5, g, g + 0.6, plain(0x3b3f44)); if (hash(i, j, 96) < 0.4) s.person(x + 0.9, y - 0.3, i * 10 + j + 1300); }
  for (const [i, [x, y]] of ([[23293.5, 12824], [23297, 12829.5], [23305, 12833], [23317, 12829], [23320.5, 12833]] as P[]).entries()) s.tree([x, y], 1.9 + (i % 2) * 0.6, "leaf", i + 760);
  for (const [x, y] of [[23301, 12824.5], [23312.5, 12829.5]] as P[]) { s.turn(x, y, [[g, 0.1], [g + 2.6, 0.1]], IVORY); s.box(x, y, [0.95, 0.3], 3, 3, g + 2.6, g + 2.75, { roof: Roof.HIP, slope: 0.18, wc: 0xf4f2ec, rc: 0xe6d8c4, airy: true }); }
  s.crowd([[23322, 12822], [23336, 12802], [23352, 12780], [23370, 12762], [23384, 12752], [23374, 12768], [23350, 12794], [23332, 12817]], 34, 97);
  s.crowd([[23286, 12824], [23318, 12822], [23318, 12836], [23290, 12832]], 12, 98);
}

function lounger(s: Stage, q: P, u: P, z: number) { s.box(q[0], q[1], u, 2, 0.8, z, z + 0.42, plain(0x9a6a44, ORANGE)); s.box(q[0] - u[0] * 0.8, q[1] - u[1] * 0.8, u, 0.4, 0.8, z + 0.42, z + 0.95, plain(0xd8641c, ORANGE)); }
/** A cantilever sunshade: a white mast behind, the canvas on an arm over two loungers that look along `u`. */
function sunshade(s: Stage, q: P, u: P, z: number, c: number, i: number) {
  const back: P = [q[0] - u[0] * 1.7, q[1] - u[1] * 1.7];
  s.rod(back, z, back, z + 2.8, 0.09, 0xf4f4f0); s.rod(back, z + 2.8, q, z + 2.6, 0.07, 0xf4f4f0); s.turn(back[0] + u[0] * 0.9, back[1] + u[1] * 0.9, [[z + 2.3, 1.3], [z + 2.45, 1.2], [z + 2.75, 0.15]], c);
  for (const e of [-0.85, 0.85]) lounger(s, [q[0] - u[1] * e + u[0] * 0.6, q[1] + u[0] * e + u[1] * 0.6], u, z);
  if (hash(i, 99) < 0.3) s.person(q[0] + u[0] * 1.6, q[1] + u[1] * 1.6, i + 1400);
}

/** Aqua Nick: the lattice tower with its orange airship, a purple tube coiling down, a green one, two orange chutes. */
function aquanick(s: Stage, g: number) {
  const q: P = [23220.5, 12682];
  for (const [dx, dy, h] of [[-3, -2.5, 8], [3, -2.5, 8], [-3, 2.5, 8], [3, 2.5, 8], [0, 0, 11]]) s.turn(q[0] + dx, q[1] + dy, [[g, 0.2], [g + h, 0.2]], 0x4f9a5c);
  for (const h of [4, 7.6]) { s.box(...q, [1, 0], 6.8, 5.8, g + h, g + h + 0.25, plain(0x3f7a68, 0xe8b23c, { airy: true })); for (const e of [-2.8, 2.8]) s.box(q[0], q[1] + e, [1, 0], 6.8, 0.14, g + h + 0.25, g + h + 1.1, plain(0x58a866, 0x58a866, { airy: true })); }
  // the airship on top, its name towards the pool
  const z = g + 12.6; s.add({ k: "limb", from: [q[0] - 2.6, q[1], z], to: [q[0] + 2.6, q[1], z], r0: 1.6, r1: 1.6, c: ORANGE, neon: 0xff6a1a });
  for (const e of [-1, 1]) s.add({ k: "limb", from: [q[0] + e * 2.6, q[1], z], to: [q[0] + e * 4.2, q[1], z], r0: 1.5, r1: 0.5, c: ORANGE, neon: 0xff6a1a });
  s.box(q[0], q[1] - 1.75, [1, 0], 6.4, 0.2, z - 0.9, z + 0.95, plain(ORANGE, ORANGE, { sign: { text: "NICK", colours: [0xfff8ee], cell: 0.38, rise: 0.33, left: 0.3, up: 0.1 }, airy: true, bright: true }));
  s.turn(...q, [[g + 9.4, 1], [g + 11.2, 0.5]], ORANGE);
  // slides
  const tube = (l: [number, number, number][], c: number) => { for (let i = 0; i + 1 < l.length; i++) s.add({ k: "limb", from: [l[i][0], l[i][1], g + l[i][2]], to: [l[i + 1][0], l[i + 1][1], g + l[i + 1][2]], r0: 0.75, r1: 0.75, c, dark: true }); };
  tube(s.bend([[23219, 12684, 7.8], [23215.5, 12687, 7], [23215, 12692, 6], [23218, 12695, 4.8], [23221, 12692, 3.8], [23219, 12688, 3], [23215.5, 12690, 2], [23216, 12697, 0.9]], 5), 0x9a3fb0);
  tube(s.bend([[23224, 12683, 8], [23228, 12681, 6.6], [23229, 12676, 5.4], [23224, 12672, 4.4], [23218, 12673, 3.4], [23216, 12678, 2.4], [23220, 12679, 1], [23224, 12687, 0.6]], 5), 0x3fae54);
  for (const e of [0, 1.4]) s.slide([[23222 + e, 12685, 4.2], [23223 + e, 12689, 2], [23224 + e, 12692, 0.5]], ORANGE, 1.2);
  // the second, round lattice basket on its green legs
  for (const [dx, dy] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) s.turn(23230 + dx, 12670.5 + dy, [[g, 0.16], [g + 7.6, 0.16]], 0x4f9a5c);
  s.turn(23230, 12670.5, [[g + 7.6, 2], [g + 7.9, 2.3], [g + 9.6, 2.3], [g + 9.9, 2]], 0x9fb8c8);
}

function poolDeck(s: Stage) {
  const g = s.heightAt(23225, 12700);
  // the splash ground: dark blue rubber with paler swirls, jellyfish, weeds that spray, SpongeBob at play
  const disc = (c: P, r: number, rc: number, z: number) => s.prism(arc(c, r, 0, 342, 19), g - 0.3, g + z, { roof: Roof.PLAIN, wc: rc, rc, airy: true });
  disc([23224.5, 12691.5], 7.6, 0x1d4f8c, 0.06); disc([23228, 12695], 4.4, 0x1d4f8c, 0.07); disc([23223, 12690], 3.4, 0x2f86bd, 0.1); disc([23228.5, 12695.5], 2.2, 0x2f86bd, 0.11);
  for (const [x, y] of [[23225, 12694], [23228, 12692.6], [23221.5, 12695]] as P[]) { s.turn(x, y, [[g, 0.5], [g + 0.5, 0.56], [g + 0.9, 0.95], [g + 1.4, 0.75], [g + 1.7, 0.1]], PINK); s.turn(x, y, [[g + 0.95, 1], [g + 1.1, 0.95]], 0x8a2f86); }
  for (const [x, y, c, h] of [[23219.6, 12691, 0x2b3fa0, 3.6], [23222, 12687.6, 0x2f8f6a, 3], [23227.5, 12688.5, 0x2b3fa0, 4], [23231, 12696.4, 0x6a3fa0, 3], [23219, 12697, 0x2f8f9a, 2.6]] as const) {
    const l = s.bend([[x, y, 0], [x + 0.7, y, h * 0.4], [x - 0.4, y + 0.2, h * 0.75], [x + 0.6, y, h], [x + 1.4, y - 0.3, h * 0.82]], 4); for (let i = 0; i + 1 < l.length; i++) s.add({ k: "limb", from: [l[i][0], l[i][1], g + l[i][2]], to: [l[i + 1][0], l[i + 1][1], g + l[i + 1][2]], r0: 0.2, r1: 0.2, c, dark: true });
  }
  s.box(23221, 12685.5, [1, 0], 1, 0.6, g + 0.6, g + 1.9, plain(0xf5d531)); s.box(23221, 12685.5, [1, 0], 1.05, 0.65, g + 0.3, g + 0.6, plain(0x8a5a2a)); s.turn(23216.5, 12696, [[g, 0.5], [g + 1.6, 0.9], [g + 2.6, 0.6], [g + 3, 0.1]], 0xf0838f); s.turn(23216.5, 12696, [[g + 2.5, 0.8], [g + 3.2, 0.5]], 0x8fbf3a);
  for (let k = 0; k < 12; k++) s.person(23219 + hash(k, 101) * 12, 12686 + hash(k, 102) * 11, k + 1500);
  aquanick(s, g);
  // the lifeguard's white chair by the pool, the red flag
  s.box(23233.5, 12699, [1, 0], 0.9, 0.9, g, g + 1.7, plain(0xf4f4f0, 0xd8452f, { airy: true })); s.rod([23234.4, 12699], g, [23234.4, 12699], g + 3.4, 0.07, 0xd9dcdb); s.box(23234.9, 12699, [1, 0], 0.9, 0.08, g + 2.7, g + 3.3, plain(0xd8352b, 0xd8352b, { airy: true }));
  // white sunshades and orange loungers along the arches
  walk([[23230.6, 12685], [23243, 12703], [23255, 12721], [23249, 12735], [23242, 12750]], 4.4, 2, (x, y, dx, dy, at) => { if (!inside(POOL, x, y)) sunshade(s, [x, y], [-dy, dx], g, 0xf4f4f0, Math.round(at)); });
  // the raised terrace with the curved white wall: grey cantilever shades, orange loungers, a white railing over the pool
  const deck: P[] = [...WEST_OUTER, ...[...WEST_INNER].reverse()];
  s.prism(ccw(deck), g - 0.5, g + 2.2, { roof: Roof.PLAIN, wc: WHITE, rc: 0xd9d6ce });
  walk(WEST_OUTER, 1.6, 0.8, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.65, 0.5, g + 2.2, g + 3.3, plain(WHITE)));
  walk(WEST_INNER, 1.6, 0.8, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.65, 0.12, g + 2.2, g + 3.15, plain(0xd9dde0, 0xf4f4f0, { airy: true })));
  walk(WEST_OUTER, 4.6, 2.4, (x, y, dx, dy, at) => sunshade(s, [x + dy * 3.1, y - dx * 3.1], [dy, -dx], g + 2.2, 0xb9bcc0, Math.round(at) + 40));
  // the stair from the splash ground up to it
  for (let k = 0; k < 6; k++) s.box(23217.6 - k * 0.7, 12676 + k * 0.1, [1, -0.14], 0.72, 4, g, g + 2.2 - k * 0.36 + 0.02, plain(0xd9d6ce, 0xe9e6de));
  // oleanders and the boundary fence behind the terrace
  walk([[23209, 12667], [23205.8, 12684], [23205.8, 12701], [23210, 12718], [23216, 12733], [23224, 12751], [23228, 12762]], 1.7, 0.5, (x, y, _dx, _dy, at) => s.bush(x, y, 0.9 + hash(Math.round(at), 105) * 0.5, Math.round(at) + 2000));
  // lamps of the deck
  for (const q of [[23232, 12687], [23238, 12699], [23246, 12716], [23232, 12748], [23216, 12697], [23220, 12716], [23229, 12736]] as P[]) s.lamp(q, 3.6);
  // the pool lit from within (a plate of the water's own colour just at its surface), its bright rim, the coloured spots in the splash ground
  s.prism(offset(POOL, -0.35), g - 0.2, g + 0.02, plain(0x4fc9dc, 0x4fc9dc, { airy: true, neon: 0x1a9cb8 }));
  for (let i = 0; i < POOL.length; i++) { const a = POOL[i], b = POOL[(i + 1) % POOL.length], v = unit(a, b); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, v, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.22, g - 0.05, g + 0.08, plain(0x8fe6ee, 0x8fe6ee, { airy: true, neon: 0x35d8ee })); }
  for (let k = 0; k < 16; k++) { const a = k * 2.4, d = Math.sqrt(k / 16) * 6.6, x = 23224.5 + Math.cos(a) * d, y = 12691.5 + Math.sin(a) * d; s.box(x, y, [1, 0], 0.4, 0.4, g, g + 0.14, plain(0x9fd8ee, 0x9fd8ee, { airy: true, neon: k % 3 ? 0x3fa8ff : 0xd060ff })); }
}

/** SpongeBob riding a pink jellyfish over the fountain, facing the road (his back to us). */
function statue(s: Stage, g: number) {
  const x = 23233.4, y = 12820.5, f: P = [0.34, 0.94], u: P = [f[1], -f[0]], at = (a: number, o: number, z: number): [number, number, number] => [x + u[0] * a + f[0] * o, y + u[1] * a + f[1] * o, g + z];
  const limb = (p: [number, number, number], q: [number, number, number], r0: number, r1: number, c: number) => s.add({ k: "limb", from: p, to: q, r0, r1, c });
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3, cx = Math.cos(a), cy = Math.sin(a), p = (r: number, z: number): [number, number, number] => [x + cx * r, y + cy * r, g + z]; limb(p(1.5, 5.4), p(1.3, 3), 0.55, 0.5, PINK); limb(p(1.3, 3), p(2.2, 0.8), 0.5, 0.46, PINK); limb(p(2.2, 0.8), p(3.4, 0.6), 0.46, 0.4, 0xe25aa4); limb(p(3.4, 0.6), p(3.9, 2), 0.4, 0.25, 0xe25aa4); }
  s.turn(x, y, [[g + 4.6, 2], [g + 5, 3], [g + 6, 3.25], [g + 7.2, 2.9], [g + 8.2, 1.9], [g + 8.7, 0.4]], 0xe6509f);
  for (let k = 0; k < 9; k++) { const a = 3.4 + k * 0.34, z = 6 + (k % 3) * 0.75, r = z > 7 ? 2.85 : 3.2; s.turn(x + Math.cos(a) * r, y + Math.sin(a) * r, [[g + z, 0.34], [g + z + 0.55, 0.3]], 0xf49ac6); }
  // trousers, shirt and the square sponge with its holes
  s.box(x, y, u, 4.1, 1.9, g + 8.3, g + 9.3, plain(0x8a5626, 0x8a5626));
  s.box(x, y, u, 4.2, 2, g + 9.3, g + 9.9, plain(0xf6f4ee));
  s.box(x, y, u, 4.5, 2, g + 9.9, g + 13.8, plain(0xf5d531, 0xf9de45, { neon: 0xd9b81e }));
  for (const [a, z, r] of [[-1.6, 10.4, 0.7], [0.3, 11.2, 0.5], [1.4, 10.3, 0.55], [-0.8, 12.4, 0.55], [1.2, 12.6, 0.75], [-1.7, 13, 0.4], [0.2, 13.2, 0.35]]) { const [px, py] = at(a, -1.05, 0); s.box(px, py, u, r, 0.1, g + z, g + z + r * 0.9, plain(0xbfa524, 0xbfa524, { airy: true })); }
  // big eyes over the brow, arms up, hands, and the legs with their black shoes over the jellyfish's sides
  for (const e of [-0.95, 0.95]) s.turn(at(e, 0.7, 0)[0], at(e, 0.7, 0)[1], [[g + 13.2, 0.7], [g + 14.1, 0.75], [g + 14.55, 0.2]], 0xf8f8f4);
  for (const e of [-1, 1]) { limb(at(e * 2.2, 0, 11), at(e * 3.4, 0.2, 10.4), 0.36, 0.3, 0xf5d531); limb(at(e * 3.4, 0.2, 10.4), at(e * (e > 0 ? 4.4 : 3.9), 0.4, e > 0 ? 12.6 : 9), 0.3, 0.3, 0xf5d531); s.turn(at(e * (e > 0 ? 4.4 : 3.9), 0.4, 0)[0], at(e * (e > 0 ? 4.4 : 3.9), 0.4, 0)[1], [[g + (e > 0 ? 12.4 : 8.6), 0.5], [g + (e > 0 ? 13.2 : 9.4), 0.35]], 0xf9de45); limb(at(e * 1.2, 0.6, 8.6), at(e * 3.3, 1.2, 7.8), 0.3, 0.26, 0xf5d531); limb(at(e * 3.3, 1.2, 7.8), at(e * 4, 1.3, 7.2), 0.55, 0.55, 0x222224); }
}

function entrance(s: Stage) {
  const g = s.heightAt(23233, 12815);
  // the fountain: white rim, a bed of magenta flowers and spiky green round it, jets
  walk([...FOUNTAIN, FOUNTAIN[0]], 1, 0.5, (x, y, dx, dy, at) => { s.box(x, y, [dx, dy], 1.05, 0.55, g, g + 0.8, plain(WHITE)); const k = Math.round(at); s.bush(x + dy * 1.1, y - dx * 1.1, 0.55, k + 2400, g - 0.1); if (k % 3) s.turn(x + dy * 1.1, y - dx * 1.1, [[g + 0.45, 0.55], [g + 0.8, 0.3]], 0xc0348f); });
  for (const [i, q] of ([[23228.6, 12813], [23238, 12815], [23239.5, 12823], [23235, 12829], [23228.5, 12826], [23233, 12812.5]] as P[]).entries()) { s.turn(...q, [[g, 0.18], [g + 1.6 + (i % 2), 0.26], [g + 2.2 + (i % 2), 0.08]], 0xe4f6fc); s.add({ k: "limb", from: [q[0], q[1], g], to: [q[0], q[1], g + 2], r0: 0.08, r1: 0.08, c: 0xf4fbff, neon: [0x4ac8ff, 0xff6ac8, 0x6affa8][i % 3] }); }
  statue(s, g);
  for (const q of [[23225.5, 12833], [23244, 12806], [23222.5, 12810], [23244, 12831]] as P[]) s.palm(q, 4.5, Math.round(q[0]), 1.8);
  // the porte-cochere: a white slab of soft outline on flared columns, round skylights of many colours in it
  for (const q of [[23225.5, 12812], [23230, 12814.5], [23235.5, 12807], [23244.5, 12800], [23232.5, 12793.5], [23241.5, 12794]] as P[]) s.turn(...q, [[g, 0.75], [g + 0.6, 0.45], [g + 5.6, 0.4], [g + 7.2, 0.75], [g + 7.6, 1.2]], WHITE);
  s.prism(ccw(CANOPY), g + 7.4, g + 8.6, { roof: Roof.PLAIN, wc: WHITE, rc: WHITE, airy: true });
  s.prism(offset(ccw(CANOPY), -0.8), g + 8.6, g + 8.66, { roof: Roof.PLAIN, wc: 0x968a94, rc: 0x968a94, airy: true });
  const along = unit([23228, 12813.5], [23241.5, 12794.5]), tints = [0xd9e05a, 0xbfe07a, 0x7fd8c0, 0x8fd0ea, 0xc88ad8, 0x9a62b8];
  for (let j = 0; j < 7; j++) for (let e = -1; e <= 1; e++) { const x = 23228 + along[0] * (0.6 + j * 2.9) - along[1] * e * 2.7, y = 12813.5 + along[1] * (0.6 + j * 2.9) + along[0] * e * 2.7; if (!inside(offset(ccw(CANOPY), -1.2), x, y)) continue; const c = tints[Math.min(5, Math.max(0, j + (e > 0 ? 0 : -1)))]; s.turn(x, y, [[g + 8.6, 0.95], [g + 8.8, 0.9]], WHITE); s.turn(x, y, [[g + 8.75, 0.68], [g + 9, 0.5]], c); s.add({ k: "limb", from: [x, y, g + 8.9], to: [x, y, g + 9.05], r0: 0.35, r1: 0.3, c, neon: c }); }
  // the lower canopy from it to the doors under the north end
  for (const q of [[23238.5, 12788], [23246.5, 12786], [23243, 12780]] as P[]) s.turn(...q, [[g, 0.36], [g + 4.4, 0.3], [g + 4.9, 0.8]], WHITE);
  s.prism([[23237, 12789], [23243, 12778], [23251, 12779], [23247, 12787], [23244, 12793]], g + 4.8, g + 5.6, { roof: Roof.PLAIN, wc: WHITE, rc: 0xf1efe9, airy: true });
  // the white walls with their line drawings, the orange name on the western one
  const doodle = (l: P[], h: number) => { walk(l, 1.2, 0.6, (x, y, dx, dy, at) => { s.box(x, y, [dx, dy], 1.25, 0.45, g - 0.3, g + h, plain(WHITE)); for (let k = 0; k < 3; k++) if (hash(Math.round(at * 3), k, 111) < 0.6) s.box(x + dy * 0.26, y - dx * 0.26, [dx, dy], 0.4 + hash(Math.round(at), k, 112) * 0.5, 0.06, g + 0.5 + k * (h - 1) / 3 + hash(Math.round(at), k, 113) * 0.5, g + 0.75 + k * (h - 1) / 3 + hash(Math.round(at), k, 113) * 0.5, plain(0x9aa0a8, 0x9aa0a8, { airy: true })); }); };
  s.box(23209.6, 12800.6, unit([23202.8, 12808], [23216.4, 12793.2]), 20, 0.5, g - 0.3, g + 3.6, plain(WHITE, WHITE, { sign: { text: "NICKELODEON", colours: [ORANGE], cell: 0.34, rise: 0.46, left: 2.2, up: 0.8 }, bright: true }));
  doodle([[23216.4, 12793.2], [23224, 12790.5], [23233, 12786.5], [23237, 12779]], 3.8);
  doodle([[23195, 12815.5], [23202.8, 12808]], 3.4);
  doodle([[23256, 12786], [23260.5, 12797], [23260, 12812], [23256, 12821]], 3.2);
  walk([[23250, 12797], [23253.6, 12806], [23254, 12820], [23249, 12834], [23243, 12846]], 3, 1, (x, y) => { s.turn(x, y, [[g, 0.14], [g + 0.8, 0.14], [g + 1, 0.24]], ORANGE); });
  for (const q of [[23209, 12806], [23207.5, 12822], [23219, 12838], [23250.5, 12813], [23246, 12834], [23243, 12857]] as P[]) s.lamp(q, 6);
  // the trees of the gardens east of the drive and behind the arcade, and the rows of young shrubs on the bank west of the car park
  for (const [i, [x, y, r]] of ([[23252, 12800, 2.2], [23257, 12806, 2.6], [23262, 12813, 2], [23256, 12818, 2.4], [23261, 12823, 2.8], [23251.5, 12828, 2.6], [23258, 12831, 2.2], [23254, 12840, 3], [23247, 12843, 2.4], [23260, 12841, 2.4], [23251, 12849, 3], [23244, 12852, 2.6], [23236, 12856, 2.2], [23258, 12793, 1.8], [23248, 12855, 2], [23264, 12829, 2.4], [23270, 12826, 2], [23287, 12828, 2.2], [23292, 12832, 2.4], [23283, 12829, 2]] as const).entries()) s.tree([x, y], r, i % 3 ? "pine" : "leaf", i + 700);
  for (let j = 0; j < 4; j++) walk([[23168 + j * 3.6, 12858 - j * 1.6], [23183 + j * 3.6, 12835.5 - j * 1.6], [23194 + j * 3.2, 12818 - j]], 3.1, 1 + j, (x, y, _dx, _dy, at) => { if (inside(WEST_STRIP, x, y)) s.bush(x, y, 0.8 + hash(j, Math.round(at), 117) * 0.6, j * 100 + Math.round(at) + 2800); });
  // the car park and the drive's cars
  for (const [i, [x, y, a, b]] of ([[23200.4, 12854.5, 0.6, -0.8], [23194, 12847, 0.6, -0.8], [23205.5, 12846, 0.8, 0.6], [23222, 12849, 0.9, -0.44], [23224.4, 12846.6, 0.9, -0.44], [23215.5, 12841, 0.75, -0.66], [23217.6, 12838.8, 0.75, -0.66], [23213.6, 12843.2, 0.75, -0.66], [23196, 12832, 0.66, 0.75], [23214.6, 12800.4, 0.82, -0.57], [23247, 12804, 0.45, 0.89]] as const).entries()) s.car(x, y, [a, b], i * 13 + 5);
  s.tree([23212.8, 12845.5], 1.5, "pine", 790);
  walk(PARKING.slice(3, 8), 1.4, 0.5, (x, y, _dx, _dy, at) => s.bush(x, y, 0.75, Math.round(at) + 2600));
  s.crowd([[23236, 12785], [23249, 12781], [23247, 12797], [23238, 12795]], 9, 115);
}

export const nickhotel: Resort = {
  name: "nickhotel", zone: ZONES.nickhotel,
  pools: [{ p: POOL, rim: 0.6 }],
  ground(g) {
    g.paint(ZONES.nickhotel, C.PLAZA);
    // the amphitheatre: the lawn with its ring of pale paving, the grey-striped promenade east of the water
    g.way(out(1.8), 4.4, C.PAVERS);
    g.paint(LAWN, C.LAWN);
    const bank: P[] = [[23318, 12825], [23328, 12810], [23340, 12793], [23352, 12779], [23364, 12767], [23376, 12756], [23388, 12744]];
    g.way(bank, 7, C.SIDEWALK); walk(bank, 2.4, 0.5, (x, y, dx, dy) => g.way([[x + dy * 3.5, y - dx * 3.5], [x - dy * 3.5, y + dx * 3.5]], 1, C.PAVERS));
    // the chequered paving of the café terrace north of the water
    for (let k = 0; k < 9; k++) { g.way([[23297 + k * 2.6, 12812], [23303 + k * 2.6, 12833]], 0.5, C.PAVERS); g.way([[23296, 12815 + k * 2.2], [23320, 12808 + k * 2.2]], 0.5, C.PAVERS); }
    // the north-western garden between the arcade and the café terrace, and the strip behind the sun terraces
    g.paint([[23279, 12825], [23290, 12820], [23297, 12822], [23295, 12836], [23285, 12832]], C.LAWN);
    g.paint([[23205, 12699], [23208, 12666], [23211, 12668], [23208, 12701], [23212, 12716], [23226, 12748], [23234, 12760], [23230, 12764], [23225, 12764], [23215, 12740]], C.GARDEN);
    // the pool deck's pale floor
    g.paint(DECK, C.PLAZA);
    // the entrance: planting, the car park, the light concrete drive with its pale kerbs
    g.paint(WEST_STRIP, C.GARDEN); g.paint(GARDEN, C.LAWN);
    g.paint([[23204, 12809], [23214, 12796], [23226, 12791], [23233, 12789], [23226, 12796], [23214, 12801], [23209, 12811], [23212, 12824], [23222, 12836], [23215, 12833], [23206, 12822]], C.LAWN);
    g.paint(PARKING, C.CONCRETE);
    for (const [l, w] of [[[...LOOP, LOOP[0]], 7], [ROAD, 8.4]] as [P[], number][]) g.way(l, w + 0.9, C.PLAZA);
    for (const [l, w] of [[[...LOOP, LOOP[0]], 7], [ROAD, 8.4]] as [P[], number][]) g.way(l, w, C.PAVERS);
    g.way([[23228, 12847], [23220, 12845], [23212, 12850]], 7, C.PAVERS);
    g.paint(FOUNTAIN, C.WATER);
  },
  shapes(s) {
    hotel(s); podium(s); arcade(s); amphitheatre(s); basin(s); promenade(s); poolDeck(s); entrance(s);
  },
  // the gardens are planted by hand
  tree: () => null,
};
