// The Typhoon Coaster and what stands round its lake: Intamin's water coaster (43 m, 525 m of white track; a boat of ten goes up a lift tower of two
// lattice shafts, drops into the lake, climbs into a high turn, winds down a 540° helix round palms, hops over the water and splashes down), the blue
// lake with its jetty, the hexagonal pale pavilion, the cream station halls under grey-green roofs, the half-round brown pavilion and the service road.
// Measured from the satellite pictures of 2026 (roofs and track set back down by their lean), OpenStreetMap's track, lake and hall, photographs of the
// ride (the aerials from the north-west, views from the jetty and the west bank) and the park's drawn map.
import type { P } from "../geo.ts";
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { arc, curve, type Resort, type Stage } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { parkKit, type P3, type Rail } from "./kit.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf2f4f5, SPINE = 0xd8dee2, STEEL = 0xd5dbde, CREAM = 0xf0e9d8, TRIM = 0xfbf7ea, SAGE = 0xabb19c, TEAL = 0x1b8292;
/** The lake: OpenStreetMap's outline, which lies on the satellite's water. */
const LAKE: P[] = [[23265, 12458], [23272, 12469], [23265, 12473], [23260, 12475], [23260, 12482], [23261, 12485], [23267, 12501], [23270, 12506], [23276, 12516], [23282, 12528], [23284, 12537], [23287, 12543], [23291, 12545], [23296, 12545], [23300, 12542], [23305, 12538], [23312, 12535], [23321, 12536], [23329, 12538], [23336, 12539], [23341, 12538], [23343, 12535], [23345, 12527], [23340, 12514], [23334, 12502], [23328, 12493], [23324, 12488], [23318, 12486], [23314, 12488], [23311, 12490], [23309, 12486], [23307, 12484], [23303, 12483], [23299, 12483], [23295, 12485], [23290, 12482], [23288, 12479], [23287, 12474], [23286, 12463], [23291, 12460], [23287, 12450], [23283, 12459], [23279, 12464], [23275, 12464]];
/** The concrete apron the tower stands on, round-shouldered into the lake. */
const APRON: P[] = [[23286, 12461], [23297, 12453], [23304, 12456], [23311, 12470], [23312, 12488], [23307, 12485], [23300, 12483], [23295, 12485], [23290, 12482], [23287, 12477]];
/** The west edge of the service road; east of it the zone's own border runs down the road. */
const KERB: P[] = [[23254, 12341], [23271, 12374], [23285, 12399], [23297, 12420], [23308, 12442], [23322, 12465], [23340, 12500], [23345.5, 12511]];
const ROAD: P[] = [...KERB, [23351.5, 12512], [23307, 12412], [23258, 12338.5]];
/** Where things grow thickly: both banks of the lake, the north-east corner, the court between the halls, the ground inside the helix. */
const GREEN: P[][] = [
  [[23307, 12471], [23318, 12459], [23338, 12499], [23344, 12512], [23352, 12514], [23367, 12546], [23379, 12571], [23374, 12573], [23362, 12549], [23353, 12532], [23345, 12527], [23340, 12514], [23328, 12493], [23318, 12487], [23312, 12489]],
  [[23347, 12529], [23355, 12533], [23364, 12550], [23374, 12572], [23367, 12570], [23358, 12566], [23352, 12556], [23345, 12540]],
  [[23326, 12540], [23342, 12540], [23350, 12555], [23355, 12567], [23348, 12566], [23338, 12558], [23328, 12555]],
  [[23240, 12488], [23258, 12486], [23264, 12500], [23275, 12518], [23283, 12534], [23284, 12541], [23270, 12520], [23258, 12499], [23240, 12497]],
  [[23285, 12536], [23294, 12547], [23303, 12545], [23305, 12554], [23298, 12561], [23291, 12560]],
  [[23261, 12454], [23280, 12443], [23287, 12458], [23279, 12463], [23272, 12463], [23266, 12457]],
  [[23209, 12470], [23219, 12452], [23225, 12458], [23218, 12473], [23225, 12487], [23238, 12490], [23230, 12493], [23216, 12485]],
];
const HELIX: P = [23333, 12572];
const HEX: P[] = [[23309, 12555], [23321, 12556.5], [23326, 12547.5], [23323.5, 12536], [23311, 12534.5], [23304.5, 12544.5]];
const HOUSES: [P, number, number, number, number][] = [[[23307, 12584.5], 14, 8.4, 0xbfa488, 0xefe2cc], [[23299.5, 12571], 9.5, 7.6, 0xa98d76, 0xd8a890], [[23294.5, 12563], 5.5, 5, 0xb59a80, 0xe9dcc4]];

/** The lift tower's foot and the way the first drop leaves it: `u` along the drop, `n` across it. */
const FOOT: P = [23303, 12464], U: P = [0.43, 0.903], N: P = [-0.903, 0.43];
const at = (s: number, o = 0): P => [FOOT[0] + U[0] * s + N[0] * o, FOOT[1] + U[1] * s + N[1] * o];

// The course, on the ground (x, y, height): out of the station onto the elevator; the drop from the tower, low over the water, up the east bank into the
// high turn, a whole circle round the palms, down and out to the south-west, over the hump and into the lake; the channel back under the hall.
const drop = (s: number, h: number): Rail => [...at(s), h];
const ring = (deg: number, h: number, r = 13.5): Rail => { const a = (deg * Math.PI) / 180; return [HELIX[0] + Math.cos(a) * r, HELIX[1] + Math.sin(a) * r, h]; };
const COURSE: Rail[] = [
  drop(0, 40.4), drop(2.5, 41), drop(5, 40.2), drop(10, 35.6), drop(20, 25), drop(30, 14.6), drop(40, 6.2), drop(47, 2.4), drop(55, 1.2),
  [23331, 12522, 1.5], [23335.5, 12533, 3.8], [23340.8, 12543, 9], [23346.2, 12553, 15], [23351.3, 12563, 19.6], [23354.2, 12572, 20.2],
  [23353.6, 12581, 18.6], [23348, 12589, 17], [23339.5, 12592.5, 16], [23330.5, 12590.5, 15.4], [23323, 12584.5, 14.8], [23319.6, 12578, 14.4],
  ring(182, 14), ring(225, 13.7), ring(270, 13.5), ring(315, 13.2), ring(360, 13), ring(405, 12.8), ring(450, 12.4), ring(495, 9.6, 13.8),
  [23319.6, 12571, 7], [23315.8, 12564, 5], [23310.2, 12555, 5], [23304.5, 12546.5, 7.4], [23299.6, 12538.5, 9.6], [23295, 12529.5, 7], [23290.8, 12520.5, 2.8], [23287.6, 12513.5, 0.7], [23285.5, 12509, 0.4],
];
/** The railed trough in the water that takes the boat from the splash back to the station. */
const CHANNEL: P[] = [[23290.5, 12519], [23285.5, 12509], [23279, 12499], [23272.5, 12487], [23267, 12476], [23265, 12472.5]];
const TRACK_LOW: P[] = COURSE.filter(q => q[2] < 10).map((q): P => [q[0], q[1]]);

/** A boat of five rows along `u` at (x, y), its keel at `z` above the sea, climbing `slope` metres per metre. */
function boat(s: Stage, [x, y]: P, u: P, z: number, slope: number, seed: number) {
  const { box, turn } = s, n: P = [-u[1], u[0]];
  for (let k = -2; k <= 2; k++) {
    const q: P = [x + u[0] * k * 1.12, y + u[1] * k * 1.12], h = z + slope * k * 1.12;
    box(...q, u, 1.2, 2.3, h, h + 0.35, plain(0x0f4f5c)); box(...q, u, 1.2, 2.5, h + 0.35, h + 1.05, plain(TEAL, 0x2596a6));
    for (const e of [-0.55, 0.55]) {
      const w: P = [q[0] + n[0] * e, q[1] + n[1] * e];
      box(w[0] - u[0] * 0.3, w[1] - u[1] * 0.3, u, 0.3, 0.8, h + 1.05, h + 1.9, plain(0x161c22));
      turn(w[0] + u[0] * 0.12, w[1] + u[1] * 0.12, [[h + 1.05, 0.26], [h + 1.55, 0.24]], pick([0xd23b2e, 0xf0c33c, 0x2f5f9e, 0xf4f4f0], hash(seed, k + 3, e > 0 ? 1 : 2)));
      turn(w[0] + u[0] * 0.12, w[1] + u[1] * 0.12, [[h + 1.55, 0.2], [h + 1.95, 0.17]], pick([0xd9a07a, 0x8a5a40, 0xc4875a], hash(seed, k + 7, e > 0 ? 1 : 2)));
    }
  }
  box(x + u[0] * 3.15, y + u[1] * 3.15, u, 0.7, 1.9, z + slope * 3.15 + 0.2, z + slope * 3.15 + 0.85, plain(TEAL, 0x2596a6));
  box(x - u[0] * 3.05, y - u[1] * 3.05, u, 0.5, 2.3, z - slope * 3.05 + 0.3, z - slope * 3.05 + 1.3, plain(0x156a78));
}

function coaster(s: Stage) {
  const { box, turn, heightAt, clear, rod, add, classAt } = s, kit = parkKit(s), { bar } = kit, g = heightAt(...FOOT), lake = inside.bind(null, LAKE);
  const track = kit.coaster(COURSE, { rail: WHITE, beam: "tube", spine: SPINE, gauge: 1.7, deep: 0.75, r: 0.17, neon: 0x8fb4e8 });
  // the run out of the station to the elevator
  kit.coaster([[23292.5, 12453, 0.7], [23297, 12457.5, 0.7], [23303, 12464, 0.7]], { rail: WHITE, beam: "none", gauge: 1.7, r: 0.15 });

  /** A white tube from a foot on the ground or in the water up to the track; in the lake it stands on a blue block. */
  const post = (foot: P, top: P3, r = 0.34) => {
    const z = heightAt(...foot);
    if (lake(...foot)) box(...foot, U, 1.7, 1.7, z - 0.4, z + 0.55, plain(0x26418f)); else box(...foot, U, 1.3, 1.3, z - 0.3, z + 0.3, plain(0xc9c4ba));
    bar([foot[0], foot[1], z], top, r, WHITE, undefined, r * 0.85);
  };
  /** The track's spine near a spot on the plan, at about the height `h`. */
  const spot = (q: P, h: number): P3 => { let best = track[0], d = 1e9; for (const p of track) { const e = Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.abs(p[2] - g - h) * 0.8; if (e < d) { d = e; best = p; } } return [best[0], best[1], best[2] - 0.75]; };
  // under the first drop: two raking struts and an upright from the apron, then short columns down to the water
  post(at(11.5, 0.3), spot(at(25), 19.8), 0.55); post(at(14, -0.2), spot(at(14), 31), 0.5); post(at(12.5, -0.6), spot(at(3), 40.6), 0.55);
  for (const t of [33, 43, 55]) post(at(t), spot(at(t), t === 33 ? 12 : t === 43 ? 4.6 : 1.2), 0.38);
  // the climb on the east bank and the high turn: columns, raked outwards on the bend
  post([23337.5, 12537], spot([23337, 12536], 5.5)); post([23343.5, 12548.5], spot([23343.5, 12548], 11.6)); post([23350.5, 12559], spot([23350, 12560], 18));
  for (const [q, h] of [[[23354, 12573], 20], [[23351, 12586], 17.6], [[23341, 12592], 16.1], [[23329, 12590], 15.3], [[23320, 12581], 14.6]] as [P, number][]) {
    const a = Math.atan2(q[1] - HELIX[1], q[0] - HELIX[0]), top = spot(q, h); post([q[0] + Math.cos(a) * 2.6, q[1] + Math.sin(a) * 2.6], top);
    bar(top, [...ring((a * 180) / Math.PI, 0).slice(0, 2), g + 12.2] as P3, 0.18, WHITE);   // the arm across to the circle inside
  }
  // round the palms: a column each eighth of a turn, its foot a little outside
  for (let k = 0; k < 7; k++) { const deg = 205 + k * 40, a = (deg * Math.PI) / 180, top = spot([HELIX[0] + Math.cos(a) * 13.5, HELIX[1] + Math.sin(a) * 13.5], 13.2); post([HELIX[0] + Math.cos(a) * 15.3, HELIX[1] + Math.sin(a) * 15.3], top, 0.3); }
  post([23318, 12561], spot([23315.8, 12564], 5), 0.3); post([23307.5, 12550.5], spot([23307.5, 12550.5], 6), 0.3); post([23300.8, 12539], spot([23299.6, 12538.5], 9.4), 0.36); post([23294, 12528], spot([23295, 12529.5], 6.8), 0.32); post([23290.5, 12519.5], spot([23290.8, 12520.5], 2.6), 0.3);
  // the walkway with its handrail up the side of the drop
  for (let t = 3; t < 47; t += 1.5) {
    const a = spot(at(t), t < 5 ? 40.6 : t < 10 ? 37 : 40 - (t - 5.5)), b = spot(at(t + 1.5), t + 1.5 < 10 ? 37 : 40 - (t - 4)), o = 1.55;
    const p: P3 = [a[0] + N[0] * o, a[1] + N[1] * o, a[2] + 0.55], q: P3 = [b[0] + N[0] * o, b[1] + N[1] * o, b[2] + 0.55];
    bar(p, q, 0.13, 0xaab2b7); bar(p, [p[0], p[1], p[2] + 1.15], 0.05, STEEL); bar([p[0], p[1], p[2] + 1.15], [q[0], q[1], q[2] + 1.15], 0.05, STEEL);
  }
  // the white stair down beside the foot of the drop
  for (let k = 0; k < 8; k++) box(...at(45 + k * 0.7, -3.2), U, 0.75, 1.6, g - 0.2, g + 2.6 - k * 0.32, plain(0xf6f6f2, 0xd9dcdb));
  for (const o of [-2.4, -4]) rod(at(45, o), g + 3.7, at(50.5, o), g + 1.2, 0.06, WHITE);
  // the splash run beside the low track, and the trough home: dark railed guides standing out of the water
  const guides = (l: P[], half: number) => walk(l, 1.6, 0.4, (x, y, dx, dy) => {
    const z = heightAt(x, y);
    for (const e of [-half, half]) {
      const q: P = [x - dy * e, y + dx * e]; if (!lake(...q)) continue;
      box(...q, [dx, dy], 0.22, 0.22, z - 0.1, z + 0.85, plain(0x2b3a4c)); box(...q, [dx, dy], 1.64, 0.16, z + 0.55, z + 0.75, plain(0x39495e, 0x8a9aa8)); box(...q, [dx, dy], 1.64, 0.3, z, z + 0.18, plain(0x24344c, 0x3d4f68));
    }
  });
  guides(CHANNEL, 1.45); guides([at(49), [23331, 12522], [23335, 12532]], 1.7);
  // a boat on the drop, one going up in the elevator, one throwing up the lake where it lands
  boat(s, at(27), U, g + 17.9, -1.03, 41);
  boat(s, at(0), U, g + 19.2, 0, 43);
  box(...at(0), U, 7, 2.9, g + 18.4, g + 18.9, plain(0x8f989e, 0xaab2b7));
  const land: P = [23287.8, 12514.2], w: P = [-0.42, -0.908];
  boat(s, land, w, g + 0.25, 0, 47);
  for (let k = 0; k < 90; k++) {
    const e = k % 2 ? 1 : -1, t = hash(k, 1, 77) * 7 - 2.6, o = 1.3 + hash(k, 2, 77) ** 1.6 * 2.8, q: P = [land[0] + w[0] * t - w[1] * e * o, land[1] + w[1] * t + w[0] * e * o];
    if (!lake(...q)) continue;
    const top = (3.1 - o * 0.7) * (0.4 + hash(k, 3, 77));
    if (top > 0.2) turn(...q, [[g, 0.2 + hash(k, 4, 77) * 0.25], [g + top, 0.1]], hash(k, 5, 77) < 0.6 ? 0xf6fdfe : 0xcdeef6);
  }

  // the lift tower: two lattice shafts that bend as they rise, the elevator between them, a caged head with the flag
  const bendAt = (h: number, m: [number, number][]) => { let i = 0; while (i < m.length - 2 && h > m[i + 1][0]) i++; const [h0, a] = m[i], [h1, b] = m[i + 1], t = (h - h0) / (h1 - h0); return a + (b - a) * t * t * (3 - 2 * t); };
  const shafts: [number, number][][] = [[[0, 3.3], [10, 2.7], [24, 4.3], [39, 2.3], [45, 2.3]], [[0, -3.3], [13, -4.2], [27, -2.3], [39, -2.3], [45, -2.3]]];
  for (const m of shafts) {
    const corners = (h: number): P3[] => { const o = bendAt(h, m); return [[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]].map(([a, b]): P3 => { const q = at(a, o + b); return [q[0], q[1], g + h]; }); };
    for (let k = 0; k < 26; k++) {
      const a = corners(k * 1.7), b = corners((k + 1) * 1.7);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; bar(a[i], b[i], 0.17, STEEL, 0x7a6ad8); bar(a[i], a[j], 0.09, STEEL); bar(k % 2 ? a[i] : a[j], k % 2 ? b[j] : b[i], 0.09, 0xbcc4c9); }
    }
    box(...at(0, bendAt(0, m)), U, 2.6, 2.6, g - 0.3, g + 0.6, plain(0xc9c4ba));
  }
  for (const h of [11.5, 29]) { bar([...at(-0.9, bendAt(h, shafts[0])), g + h], [...at(-0.9, bendAt(h, shafts[1])), g + h], 0.16, STEEL); box(...at(1.2, bendAt(h, shafts[0])), U, 1.8, 2.4, g + h, g + h + 0.25, plain(0xaab2b7)); rod(at(2, bendAt(h, shafts[0])), g + h + 0.25, at(2, bendAt(h, shafts[0])), g + h + 1.5, 0.08, WHITE); }
  for (const o of [-1.3, 1.3]) bar([...at(-1.2, o), g], [...at(-1.2, o), g + 40], 0.14, 0x59646c);   // the guides the carriage runs on
  box(...at(0), U, 6.4, 6.6, g + 39, g + 39.45, plain(0xb4bcc1, 0x9aa3a9));
  const head = (a: number, o: number, h: number): P3 => [...at(a, o), g + h];
  for (const a of [-2.6, 2.6]) for (const o of [-3.3, 3.3]) bar(head(a, o, 39.4), head(a, o, 44), 0.19, STEEL);
  for (const h of [41.6, 44]) { for (const a of [-2.6, 2.6]) bar(head(a, -3.3, h), head(a, 3.3, h), 0.13, STEEL); for (const o of [-3.3, 3.3]) bar(head(-2.6, o, h), head(2.6, o, h), 0.13, STEEL); }
  for (const a of [-2.6, 0, 2.6]) for (let k = 0; k < 6; k++) { const p = (i: number) => head(a, Math.cos((i / 6) * Math.PI) * 3.3, 44 + Math.sin((i / 6) * Math.PI) * 2.4); bar(p(k), p(k + 1), 0.15, STEEL); }
  bar(head(0, -3.3, 39.4), head(0, 3.3, 44), 0.08, STEEL); box(...at(-1.4), U, 1.8, 3, g + 44, g + 45.3, plain(0x9aa3a9, 0xc3cacd));
  box(...at(2.75), U, 0.25, 0.25, g + 43.6, g + 44, plain(0xd23b2e, 0xd23b2e, { neon: 0xff4a3a }));
  bar(head(0, 0, 46.3), head(0, 0, 49.4), 0.08, STEEL); add({ k: "flag", x: at(0)[0], y: at(0)[1], t: g + 49.3, g: 1.5 });

  // what rides on the lake besides: the two green dragon boats, jet frames and nozzles
  for (const [i, q] of ([[23297, 12510.5], [23311.3, 12504.5]] as P[]).entries()) {
    const u: P = i ? [0.93, 0.37] : [0.99, -0.12], z = heightAt(...q), put = (t: number, l: number, wide: number, z0: number, z1: number, c: number, rc = c) => box(q[0] + u[0] * t, q[1] + u[1] * t, u, l, wide, z + z0, z + z1, plain(c, rc));
    put(0, 3.2, 1.5, 0, 0.6, 0x2b9c5c, 0x1e7a48); put(0, 2.6, 0.9, 0.6, 0.66, 0xe8f2e6); put(1.8, 0.8, 1.1, 0.15, 0.9, 0x34b36a); put(2.25, 0.5, 0.6, 0.6, 1.6, 0x34b36a); put(2.55, 0.6, 0.4, 1.35, 1.75, 0xf0c33c); put(-1.8, 0.6, 1.1, 0.2, 1.1, 0x34b36a); put(-2.1, 0.35, 0.5, 0.9, 1.5, 0x34b36a);
  }
  for (const [x, y] of [[23283, 12497], [23301, 12497], [23318, 12516], [23303, 12527]] as P[]) if (classAt(x, y) === C.CYCLE && clear(x, y, 0.4)) box(x, y, [1, 0], 0.9, 0.9, g - 0.1, g + 0.22, plain(0x243a66, 0x9aa8b6));
  for (const [a, b] of [[[23314, 12497], [23319, 12499]], [[23276, 12471], [23280, 12468]]] as [P, P][]) { for (const h of [0.5, 1]) rod(a, g + h, b, g + h, 0.07, 0x22389a); for (const q of [a, b]) rod(q, g - 0.1, q, g + 1.05, 0.08, 0x22389a); }
  // the navy coping round the water, and the green mesh fence on the west bank
  walk([...LAKE, LAKE[0]], 1.5, 0.7, (x, y, dx, dy, t) => box(x, y, [dx, dy], 1.56, 0.6, g - 0.3, g + 0.35, plain(0x1f2f72, 0x2c409a, Math.round(t / 1.5) % 6 ? {} : { neon: 0x4fd8ff })));
  walk([[23259, 12485], [23258.5, 12493], [23263, 12508], [23272, 12520], [23281, 12536], [23286, 12546]], 2, 0, (x, y, dx, dy) => { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 1.9, 0.07, 0x2f6b4a); for (const f of [1, 1.8]) rod([x, y], z + f, [x + dx * 2, y + dy * 2], z + f, 0.045, 0x2f6b4a); });
}

/** A hall of the station: cream walls with flat piers and a white cornice, a grey-green roof. */
function hall(s: Stage, p: P[], h: number) {
  const { prism, box, heightAt } = s, q = ccw(p), g = heightAt(...q[0]);
  prism(q, g - 0.4, g + h, { roof: Roof.FLAT, wall: Wall.PLAIN, wc: CREAM, rc: SAGE });
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    box(...m, u, l + 0.2, 0.5, g + h - 0.45, g + h + 0.45, plain(TRIM));
    if (u[0] <= 0.05) continue;
    for (let t = 0.5; t < l; t += 4.6) box(a[0] + u[0] * t + u[1] * 0.12, a[1] + u[1] * t - u[0] * 0.12, u, 0.6, 0.35, g - 0.2, g + h - 0.4, plain(TRIM, TRIM, { neon: 0xb89668 }));
    box(m[0] + u[1] * 0.14, m[1] - u[0] * 0.14, u, l, 0.3, g - 0.2, g + 0.7, plain(0xd9cfb9));
  }
}

function buildings(s: Stage) {
  const { prism, box, turn, rod, heightAt, lamp } = s, { sail, colonnade } = parkKit(s), g = heightAt(23250, 12440);
  // the station halls round the little court (roofs as seen, set down by their lean)
  hall(s, [[23231.5, 12440.8], [23265, 12398.3], [23279.8, 12408.5], [23289, 12429.5], [23281, 12434.5], [23258, 12446], [23246, 12451.6]], 11);
  hall(s, [[23235, 12453.5], [23243.2, 12450.8], [23257.6, 12478.2], [23250, 12482.6]], 9.2);
  hall(s, [[23247, 12451.4], [23258, 12446], [23271, 12472.6], [23259, 12478.6]], 11);
  hall(s, [[23281, 12434.5], [23289, 12429.5], [23300, 12450.8], [23291, 12455.4]], 10.4);
  hall(s, [[23228, 12446.5], [23232, 12443], [23243.5, 12450.8], [23240, 12454.5]], 5);
  for (const [a, b, h] of [[[23246, 12451.6], [23289, 12429.6], 11.05], [[23236.5, 12453], [23251.5, 12481.6], 9.25], [[23249, 12450.6], [23261, 12477.6], 11.05]] as [P, P, number][]) rod(a, g + h + 0.05, b, g + h + 0.05, 0.26, 0x8a917f);
  // the pale kerb and its posts along the walkway, a few metres out from the station's long back
  walk([[23228.5, 12435], [23259.5, 12395.5]], 2, 0, (x, y, dx, dy, t) => { const zz = heightAt(x, y); box(x, y, [dx, dy], 2.06, 0.7, zz - 0.2, zz + 0.3, plain(0xd8cfbd, 0xeee6d4)); if (Math.round(t / 2) % 5 === 0) box(x, y, [dx, dy], 0.5, 0.5, zz + 0.3, zz + 1.2, plain(0x5b6167)); });
  // the low pale house by the tower's foot, and the small roofed huts towards the Hyper Coaster
  prism(ccw([[23308, 12455], [23313.5, 12457], [23312.5, 12467.5], [23307.5, 12466]]), g - 0.3, g + 3.2, { roof: Roof.FLAT, wall: Wall.PLAIN, wc: 0xf4efe2, rc: 0xe2cdbb });
  for (const [x, y, l, w] of [[23218.5, 12464.5, 8, 4.6], [23225.5, 12455, 4.4, 3.6]]) box(x, y, [0.86, 0.5], l, w, g - 0.3, g + 3, { roof: Roof.HIP, slope: 0.4, wall: Wall.PLAIN, wc: 0xd9c4a6, rc: 0xa8907c });
  // the lit sign boards and doors of the station's back, to the walkway
  for (const [x, y] of [[23240, 12429.6], [23252, 12414.4]] as P[]) { const u: P = [0.62, -0.785]; box(x + u[1] * 0.1, y - u[0] * 0.1, u, 2.4, 0.35, g, g + 2.6, plain(0x7a6a58)); box(x + u[1] * 0.2, y - u[0] * 0.2, u, 2.9, 0.5, g + 2.6, g + 2.95, plain(TRIM)); lamp([x + u[1] * 2.2, y - u[0] * 2.2], 3.6); }

  // the half-round brown pavilion: a fan of roof pitched up to the middle of its straight side, the low wing along that side
  const C0: P = [23232.6, 12471], rim = arc(C0, 11.6, 62, 242, 12), apex: P3 = [C0[0], C0[1], g + 7.4];
  prism(ccw(rim), g - 0.4, g + 4.3, { roof: Roof.FLAT, wall: Wall.ARCHES, wc: 0xe6d6bc, rc: 0x9c8474, floor: 4.2 });
  const eave = arc(C0, 12.2, 62, 242, 12);
  for (let i = 0; i < 12; i++) sail([[eave[i][0], eave[i][1], g + 4.6], [eave[i + 1][0], eave[i + 1][1], g + 4.6], apex], i % 2 ? 0x9d8270 : 0xaa8f7b, { thick: 0.3 });
  for (let i = 0; i <= 12; i += 2) rod(eave[i], g + 4.75, C0, g + 7.55, 0.11, 0x7f685a);
  turn(...C0, [[g + 7.2, 0.6], [g + 8.2, 0.12]], 0x6f5a4e);
  prism(ccw([[23238.4, 12481.9], [23241.8, 12480.1], [23230.6, 12458.2], [23227.2, 12460]]), g - 0.4, g + 5.1, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: 0xe6d6bc, rc: 0x9a8272 });
  for (const [a, b] of [[[23238.4, 12481.9], [23227.2, 12460]], [[23241.8, 12480.1], [23230.6, 12458.2]]] as [P, P][]) rod(a, g + 5.2, b, g + 5.2, 0.22, 0xeadfcc);
  box(23227, 12458.5, [0.46, 0.89], 6, 1.2, g - 0.3, g + 3.2, plain(0xe6d6bc, 0xf2e9d8));

  // the pale six-sided pavilion on the north shore: a low hipped canvas roof with its white ribs on posts over a boarded floor
  const z = heightAt(23315, 12546), hex = ccw(HEX), mid: P = [23314.8, 12545.5];
  prism(hex, z - 0.4, z + 0.5, plain(0xd9c9ae, 0xcbb491));
  for (const q of hex) for (const f of [0.92, 0.45]) { const w: P = [mid[0] + (q[0] - mid[0]) * f, mid[1] + (q[1] - mid[1]) * f]; box(...w, [1, 0], 0.4, 0.4, z + 0.5, z + 4.1, plain(TRIM)); }
  prism(hex, z + 3.9, z + 4.25, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: 0xf4eee0, rc: 0xf1e7d5 });
  const corner = (i: number, f: number): P => { const a = hex[i % 6], b = hex[(i + 1) % 6]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  // the triangle net of ribs over it, the dark fittings where they cross
  for (let i = 0; i < 6; i++) { rod(hex[i], z + 4.35, mid, z + 4.35, 0.12, 0xb8a58a); rod(corner(i, 0), z + 4.35, corner(i + 1, 0), z + 4.35, 0.1, 0xc9b89e); }
  for (let i = 0; i < 3; i++) for (const f of [0.33, 0.67]) rod(corner(i, f), z + 4.33, corner(i + 3, 1 - f), z + 4.33, 0.08, 0xc6b498);
  for (let i = 0; i < 6; i++) { const q = corner(i, 0.5); for (const f of [0.42, 0.8]) box(mid[0] + (q[0] - mid[0]) * f, mid[1] + (q[1] - mid[1]) * f, [1, 0], 0.6, 0.6, z + 4.25, z + 4.7, plain(0x6e6254)); }
  // a white trellis between it and the houses
  for (let k = 0; k <= 5; k++) { const a: P = [23300.5 + k * 1.1, 12556.5 + k * 1.7], b: P = [a[0] + 4.2, a[1] - 2.7]; for (const q of [a, b]) rod(q, z, q, z + 2.8, 0.09, TRIM); rod(a, z + 2.8, b, z + 2.8, 0.09, TRIM); }
  for (const t of [0, 0.5, 1]) rod([23300.5 + t * 4.2, 12556.5 - t * 2.7], z + 2.85, [23306 + t * 4.2, 12565 - t * 2.7], z + 2.85, 0.08, TRIM);

  // the village houses west of the helix, steep tiled roofs
  for (const [q, l, w, roof, wall] of HOUSES) {
    const u: P = [0.55, 0.835], n: P = [-u[1], u[0]], zz = heightAt(...q), rect = (a: number, b: number): P[] => [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]].map(([i, j]): P => [q[0] + u[0] * i + n[0] * j, q[1] + u[1] * i + n[1] * j]);
    prism(rect(l, w), zz - 0.4, zz + 4, { roof: Roof.FLAT, wall: Wall.OLD, wc: wall, rc: roof, floor: 2.9 });
    prism(rect(l + 0.8, w + 0.8), zz + 4, zz + 4.25, { roof: Roof.HIP, slope: 0.75, wall: Wall.PLAIN, wc: roof, rc: roof });
    box(q[0] + u[0] * l * 0.22, q[1] + u[1] * l * 0.22, u, 0.8, 0.8, zz + 4.5, zz + 7.2, plain(wall, 0x8a6a58));
    prism(rect(2.2, 2), zz + 6, zz + 6.2, { roof: Roof.PYRAMID, slope: 0.9, wc: roof, rc: roof });
  }
  // by the north edge: a kiosk and stacked things on the bare ground, the brown shed among the trees
  box(23369, 12581, [0.45, 0.89], 4.6, 3.4, g, g + 3, { roof: Roof.FLAT, wall: Wall.PLAIN, wc: 0xf4f1e8, rc: 0xf8f6f0 });
  box(23359.5, 12560, [0.45, 0.89], 7, 4.6, g, g + 3.2, { roof: Roof.HIP, slope: 0.5, wall: Wall.PLAIN, wc: 0x8a6a52, rc: 0x93564a });
  for (let k = 0; k < 9; k++) box(23354 + hash(k, 91) * 11, 12575 + hash(k, 92) * 12, [1, hash(k, 93) - 0.5], 1.2 + hash(k, 94) * 1.4, 1, g, g + 0.5 + hash(k, 95), plain(pick([0x8a6a48, 0x6f7a80, 0xd9d2c4, 0x3f6f8a], hash(k, 96))));

  // the boarded jetty out from the west bank with its pale post-and-mesh railing, a ride's hand in yellow on it
  const jetty: P[] = [[23259.5, 12486], [23266, 12488], [23270.5, 12504], [23264, 12506]];
  prism(ccw(jetty), g - 0.3, g + 0.75, plain(0x6a4a36, 0xdcb884));
  for (let i = 0; i < 3; i++) { const a = jetty[i], b = jetty[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.2); for (let k = 0; k <= n; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; rod(q, g + 0.7, q, g + 2.05, 0.11, 0xe6e4dc); } for (const h of [1.45, 2]) rod(a, g + h, b, g + h, h > 1.5 ? 0.09 : 0.04, 0xcdd0cc); }
  // the little copper-capped barrel tower beside the pavilion
  turn(23304, 12540, [[g, 1], [g + 3.2, 1.1], [g + 3.3, 1.3], [g + 3.5, 1.3]], 0x8a5236); turn(23304, 12540, [[g + 5, 1.2], [g + 6.6, 0.1]], 0xb8743f); for (const e of [-0.8, 0.8]) rod([23304 + e, 12540], g + 3.4, [23304 + e, 12540], g + 5.1, 0.1, 0x6a4030);
  turn(23266.5, 12501, [[g + 0.75, 0.26], [g + 1.4, 0.3], [g + 2, 0.24]], 0xf0c33c); turn(23266.5, 12501, [[g + 2, 0.2], [g + 2.45, 0.16]], 0xd9a07a);
  // the white roof over the jetty's landward half, on slim posts, as the satellite has it
  const shelter: P[] = [[23259, 12486], [23263.5, 12487], [23267, 12504.5], [23262.5, 12505.5]];
  for (const [x, y] of [[23259.4, 12486.6], [23263.1, 12487.4], [23261.2, 12496], [23264.9, 12496], [23263, 12505], [23266.6, 12504.2]]) rod([x, y], g + 0.7, [x, y], g + 3.9, 0.11, 0xe6e4dc);
  prism(ccw(shelter), g + 3.8, g + 4.15, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: 0xf4f2ea, rc: 0xf6f3ea });
  // the low pale house behind the jetty with its raised top, and the striped awning beside it
  prism(ccw([[23244.5, 12488], [23249, 12486.5], [23253.5, 12499], [23247, 12501.5]]), g - 0.3, g + 3.8, { roof: Roof.FLAT, wall: Wall.PLAIN, wc: 0xefe4cf, rc: 0xd6c2aa });
  prism(ccw([[23246.3, 12494], [23250.3, 12492.7], [23252.6, 12498.8], [23248.4, 12500.4]]), g + 3.8, g + 4.7, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: 0xf4ecdc, rc: 0xdccbb2 });
  for (let k = 0; k < 9; k++) { const a: P = [23250.3 + k * 0.5, 12488 + k * 1.45], b: P = [a[0] + 3.4, a[1] - 1.1]; rod(a, g + 3, b, g + 3, 0.22, k % 2 ? 0xb9978a : 0xe9dccb); if (k % 4 === 0) rod(b, g, b, g + 3, 0.1, 0xe9dccb); }

  // the service road's side: the long low store, the dark booth, long pale sheds under the north wall, plant and booths on the pink terrace behind the hall
  prism(ccw([[23274.3, 12394.5], [23280.5, 12391.8], [23292.6, 12415], [23286.3, 12418]]), g - 0.4, g + 3.6, { roof: Roof.FLAT, wall: Wall.PLAIN, wc: CREAM, rc: 0xab9a88 });
  box(23276, 12386.5, [0.45, 0.89], 8.6, 3.8, g - 0.3, g + 2.8, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: 0xcfc8ba, rc: 0x6b7074 });
  for (const [a, b] of [[[23334.5, 12497], [23340.5, 12509]], [[23312, 12454.5], [23322, 12473]]] as [P, P][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    box(...m, u, l, 3.2, g - 0.3, g + 2.9, plain(0xe3dccd, 0xe3dccd)); box(...m, u, l + 0.6, 3.8, g + 2.9, g + 3.15, plain(0xb9a795, 0xcdbba8));
  }
  for (const [x, y, w, d, h, c] of [[23298.6, 12438.8, 3.4, 2.6, 1.8, 0x5c6266], [23295.6, 12432.4, 2.4, 3.6, 1.4, 0x565c62], [23297.4, 12431, 2, 2, 2.4, 0xf4f1e8], [23292.3, 12428.6, 1.8, 1.8, 1.2, 0x6a7076], [23293, 12424.4, 2.6, 1.6, 0.9, 0xcfd3d4], [23301.5, 12446, 2.2, 3.4, 2.5, 0xf4f1e8], [23290.4, 12421.6, 1.2, 2.2, 1, 0x8a9298]] as number[][]) box(x, y, [0.45, 0.89], d, w, heightAt(x, y) - 0.2, heightAt(x, y) + h, plain(c, c === 0xf4f1e8 ? 0xd9dcdb : 0x9aa0a4));
  for (const l of [[[23290.5, 12419], [23304, 12447]], [[23292.8, 12418], [23306.3, 12445.8]]] as [P, P][]) walk(l, 2, 0, (x, y, dx, dy) => { const zz = heightAt(x, y); rod([x, y], zz, [x, y], zz + 1.2, 0.06, 0xb9a27c); rod([x, y], zz + 1.1, [x + dx * 2, y + dy * 2], zz + 1.1, 0.06, 0xc9b592); });
  // the wall that parts the road from the lake and the halls, with its pale coping
  walk(KERB.slice(3), 2, 1, (x, y, dx, dy) => { const zz = heightAt(x, y); box(x, y, [dx, dy], 2.06, 0.45, zz - 0.3, zz + 2.1, plain(0xe6dfcf, 0xf4efe2)); });
  walk([[23352.5, 12516], [23367, 12546], [23390, 12594], [23396, 12606]], 2, 1, (x, y, dx, dy) => { const zz = heightAt(x, y); box(x, y, [dx, dy], 2.06, 0.45, zz - 0.3, zz + 2.1, plain(0xe6dfcf, 0xf4efe2)); });
  s.hedge([[23374, 12568], [23387, 12595]], 1.3, 1.9, 61);
  // where the road dives under the garden: a portal and the planted deck over it
  const deck: P[] = [[23343.6, 12511], [23351.4, 12511.5], [23359, 12528], [23351.5, 12531]];
  box(23345.6, 12513.4, [0.45, 0.89], 4, 1.2, g - 0.3, g + 3.6, plain(0xd9d2c2));
  box(23348.6, 12511.8, [1, 0.05], 5.8, 0.5, g, g + 3.6, plain(0x171c22, 0x171c22));
  prism(ccw(deck), g + 3.6, g + 4.5, { roof: Roof.FLAT, wall: Wall.STONE, wc: 0xd9d2c2, rc: 0x5b9636 });
  for (const [x, y, r] of [[23348, 12515.5, 2], [23351, 12521, 1.6], [23353.5, 12527, 1.8]]) s.add({ k: "tree", x, y, b: g + 4.4, r, h: r * 1.7, kind: "leaf", seed: Math.round(x * 3 + y) });

  // white vans and a few cars along the road
  for (const [i, [x, y, c, van]] of ([[23276.8, 12371.5, 0xf4f4f0, 0], [23284.6, 12385.5, 0xf4f4f0, 1], [23311.4, 12440, 0xf4f4f0, 1], [23317.3, 12450.3, 0xeef0f0, 1], [23326.6, 12466.8, 0xf4f4f0, 1], [23344, 12503.6, 0xdfe3e4, 0]] as number[][]).entries()) {
    const u: P = [0.45, 0.89], zz = heightAt(x, y);
    if (!van) { s.car(x, y, u, 300 + i, c); continue; }
    box(x, y, u, 4.2, 2.1, zz + 0.45, zz + 2.4, plain(c, 0xe3e6e6)); box(x + u[0] * 2.6, y + u[1] * 2.6, u, 1.3, 2.05, zz + 0.45, zz + 1.6, plain(c)); box(x + u[0] * 2.25, y + u[1] * 2.25, u, 0.4, 1.95, zz + 1.6, zz + 2.1, plain(0x34434f));
    for (const t of [-1.4, 2.2]) for (const e of [-0.95, 0.95]) box(x + u[0] * t + u[1] * e, y + u[1] * t - u[0] * e, u, 0.75, 0.3, zz, zz + 0.75, plain(0x1c2024));
  }
  for (const [x, y] of [[23259, 12356], [23276, 12389.5], [23291.5, 12417], [23310, 12452], [23329.5, 12486], [23366, 12552], [23381.5, 12584]]) lamp([x, y], 5.2, false);
  // lamps round the walkway behind the halls, the pavilion and the path north of the helix
  for (const [x, y] of [[23238.5, 12423], [23247.5, 12410], [23258, 12398], [23216.5, 12470], [23222, 12484.5], [23304, 12558], [23326, 12595], [23355, 12592]]) lamp([x, y]);
  // the park's evening light: standards round the lake's banks, under the helix, about the pavilion and the tower
  for (const [x, y] of [[23263, 12483], [23270, 12508], [23281, 12531], [23295, 12550], [23309, 12558.5], [23326, 12547], [23342, 12538], [23352, 12556], [23333, 12572], [23322, 12563], [23345, 12582], [23316, 12590], [23364, 12573], [23334, 12506], [23320, 12482], [23310.5, 12471], [23296, 12456], [23266, 12463], [23300, 12436], [23296, 12421]]) lamp([x, y], 4.4);
  // the colonnade-like white rail at the station's mouth on the court
  colonnade([[23260.5, 12473.5], [23267, 12470.2]], 3.4, { gap: 2.2, r: 0.3, deep: 1, beam: 0.6 });
}

function planting(s: Stage) {
  const { heightAt, clear, palm, tree, crowd, person } = s;
  // thickets on the banks: a crown every few metres, away from what stands or runs there
  for (const [k, p] of GREEN.entries()) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.min(...ys), j = 0; y < Math.max(...ys); y += 3.4, j++) for (let x = Math.min(...xs) + (j % 2) * 1.8; x < Math.max(...xs); x += 3.6) {
      const h = Math.round(x * 7 + y * 13) + k * 977, px = x + (hash(h, 1) - 0.5) * 2, py = y + (hash(h, 2) - 0.5) * 2;
      if (!inside(p, px, py) || !clear(px, py, 1.1) || TRACK_LOW.some(q => Math.hypot(q[0] - px, q[1] - py) < 3.2)) continue;
      const w = hash(h, 3);
      if (w < 0.1) palm([px, py], 6 + hash(h, 4) * 4, h);
      else tree([px, py], w < 0.3 ? 1.1 + hash(h, 5) * 0.5 : 1.8 + hash(h, 5) * 1.3, w < 0.3 ? "bush" : w < 0.55 ? "pine" : "leaf", h);
    }
  }
  // the thick growth inside the helix and round its feet, palms standing out of it
  for (let k = 0; k < 52; k++) {
    const a = k * 2.4, d = Math.sqrt(k / 52) * 17, q: P = [HELIX[0] + Math.cos(a) * d, HELIX[1] + Math.sin(a) * d * 0.95 - 1];
    if (!clear(...q, 0.9) || inside(HEX, ...q) || TRACK_LOW.some(w => Math.hypot(w[0] - q[0], w[1] - q[1]) < 3)) continue;
    if (k % 4 === 2) palm(q, 5 + hash(k, 62) * 3, 800 + k, 2 + hash(k, 63) * 0.6); else tree(q, 1.2 + hash(k, 61) * 1.3, k % 4 === 0 ? "bush" : k % 8 === 1 ? "pine" : "leaf", 700 + k);
  }
  for (const [x, y] of [[23314, 12599], [23322, 12599.5], [23330, 12598.5], [23337, 12598], [23351, 12596.5]]) if (clear(x, y, 1)) tree([x, y], 1.9, "leaf", x + y * 3);
  // palms along the road's green edge and the lake's east side
  for (const [x, y] of [[23314, 12477], [23323, 12488], [23331, 12500], [23338, 12511], [23355, 12541], [23366, 12563], [23374, 12578], [23377, 12586], [23381, 12594], [23255, 12392], [23262, 12386], [23221, 12447.5]]) if (clear(x, y, 0.6)) palm([x, y], 7 + hash(x, y, 64) * 3, x + y);
  for (const [x, y, r] of [[23259.5, 12392, 1.8], [23267, 12394, 1.5], [23214, 12475, 2.6], [23217.5, 12482, 2.2], [23224, 12489, 2.4], [23237, 12488, 2], [23243, 12492, 2.3], [23287, 12555, 2.4], [23290, 12549, 2], [23318, 12598, 1.6], [23344, 12596, 1.5]]) if (clear(x, y, 1)) tree([x, y], r, "leaf", x * 3 + y);
  crowd([[23234, 12436], [23262, 12399], [23258, 12395], [23232, 12428]], 7, 51);
  crowd([[23306, 12590], [23344, 12594], [23345, 12597], [23310, 12595]], 9, 52);
  crowd([[23214, 12462], [23222, 12455], [23224, 12488], [23217, 12480]], 5, 53);
  crowd([[23308, 12537], [23322, 12539], [23322, 12553], [23310, 12553]], 6, 54);
  const z = heightAt(23330, 12596); if (z > 0) for (let k = 0; k < 5; k++) person(23310 + k * 7.5, 12594.5 + (k % 2) * 1.2, 900 + k);
}

export const typhoon: Resort = {
  name: "typhoon", zone: ZONES.typhoon,
  ground(g) {
    const over = () => true;
    g.paint(ZONES.typhoon, C.LAWN);
    for (const p of GREEN) g.paint(p, C.GROVE);
    // the walkway behind the halls and the yard south of them, pink paving
    g.paint([[23248, 12392.5], [23241, 12362.5], [23258, 12339], [23284, 12400], [23292, 12417], [23309, 12449], [23304, 12457], [23290, 12456], [23279, 12410], [23265, 12397], [23232, 12441], [23230, 12448], [23243, 12456], [23252, 12486], [23232, 12494], [23225, 12494], [23206, 12470]], C.PAVE);
    g.paint([[23285, 12399], [23297, 12420], [23312, 12450], [23322, 12465], [23313, 12470], [23305, 12454], [23286, 12417]], C.PAVE);
    g.paint([[23256, 12397], [23264, 12386], [23270, 12392], [23264, 12398]], C.GROVE);
    // the service road: asphalt from its kerb to the border, a pale edge along the kerb and a broken line down the middle
    g.paint(ROAD, C.ASPHALT);
    g.way(KERB, 0.9, C.SIDEWALK);
    for (let y = 12346; y < 12504; y += 7) { const i = KERB.findIndex(q => q[1] > y), a = KERB[i - 1], b = KERB[i], x = a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); for (const q of thick([[x + 5.4, y], [x + 7, y + 3]], 0.26, false)) g.paint(q, C.LINE, over); }
    // the pavement west of the road's northern stretch, its hedged verge
    g.paint([[23352, 12513], [23366, 12544], [23399, 12611], [23391, 12603], [23362, 12546], [23349, 12516]], C.SIDEWALK);
    g.paint([[23374, 12573], [23378.5, 12572], [23392, 12600], [23387, 12599]], C.GROVE);
    // bare sandy ground north-east of the helix, earth under it, the paths round the north edge
    g.paint([[23351, 12568], [23367, 12572], [23374, 12585], [23384, 12592], [23360, 12590], [23348, 12599], [23346, 12593], [23357, 12584]], C.SOIL);
    g.paint(curve([[23318, 12566], [23332, 12555], [23346, 12560], [23351, 12574], [23347, 12590], [23332, 12595], [23320, 12588]], 4), C.EARTH);
    g.way([[23355, 12534], [23356, 12545], [23362, 12562], [23361, 12578], [23353, 12589], [23339, 12595], [23324, 12597], [23309, 12593]], 2.4, C.PAVE);
    g.way([[23308, 12593], [23300, 12584], [23294, 12573], [23290, 12561]], 2.6, C.PATH);
    // round the village houses, the hex pavilion's landing, the tower's apron with its joints fanning from the tower
    g.paint([[23291, 12558], [23303, 12556], [23318, 12590], [23314, 12595], [23300, 12584]], C.FLAGS);
    g.paint([[23303, 12543], [23309, 12558], [23323, 12560], [23328, 12547], [23326, 12537], [23310, 12533]], C.PAVE);
    g.paint(APRON, C.CONCRETE);
    for (const q of APRON.slice(4)) g.way([[23301, 12466], q], 0.2, C.PARKING);
    // the lake: its floor painted a clear blue, deeper under the trough, pale glints on the ripples
    g.paint(LAKE, C.CYCLE, over);
    for (const q of thick(CHANNEL, 6, false)) g.paint(q, C.COBALT, o => o === C.CYCLE);
    for (let k = 0; k < 260; k++) {
      const x = 23260 + hash(k, 41) * 86, y = 12458 + hash(k, 42) * 88, l = 0.8 + hash(k, 43) * 1.6;
      if (inside(LAKE, x, y) && inside(LAKE, x + l, y + 0.3)) for (const q of thick([[x, y], [x + l, y + 0.3]], 0.24, false)) g.paint(q, C.AZURE, o => o === C.CYCLE || o === C.COBALT);
    }
  },
  shapes(s) { coaster(s); buildings(s); planting(s); },
  tree: (x, y, _r, k) => GREEN.some(p => inside(p, x, y)) && !TRACK_LOW.some(q => Math.hypot(q[0] - x, q[1] - y) < 3.5) ? (k < 0.3 ? "pine" : "leaf") : null,
};
