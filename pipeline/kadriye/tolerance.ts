// Hoşgörü Bahçesi, the Garden of Tolerance (Dinler Bahçesi, 2004), in the pine wood by the road to Belek: a mosque, a church and a synagogue
// round one paved court with its two exhibition halls, a lawn to the west with a white crescent, an eight-pointed star and a walk in the shape
// of a cross, the car parks, the management's house to the east, and south-west of the garden a service yard with concrete bays and a greenhouse.
// The mosque is a white octagon under a low pointed roof with blue and turquoise bands, triangles in relief on its walls and a minaret of
// white slabs; the church an ochre cross with white arches, red tiles and a little bell turret on its square tower; the synagogue a square
// house with a broad white cornice and a lantern on its tiled roof. Measured from the satellite pictures of 2026 and OpenStreetMap; the court,
// the roofs and the garden from drone photographs (straight down and oblique), the walls from photographs taken on the spot.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const TILE = 0xb45a42, HALL_TILE = 0xa45040, IVORY = 0xf1ede2, STONE_WHITE = 0xe9e5db, OCHRE = 0xe2b886, SALMON = 0xdcae8a, BEIGE = 0xe0c4a0, DARK = 0x33414e;

/** A frame about a centre: `a` along the unit vector u, `b` to the left of it. */
const frame = ([x, y]: P, u: P) => (a: number, b: number): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b];
const poly = (c: P, r: number, from: number, n = 8): P[] => Array.from({ length: n }, (_, k): P => { const a = ((from + (k * 360) / n) * Math.PI) / 180; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });

// the synagogue: a square, its sides turned 35° from the grid
const SYN: P = [24435.5, 12230.4], SU: P = [0.822, -0.57];
// the church: a cross, its arms turned 14°
const CHURCH: P = [24425, 12215.6], CU: P = [0.97, 0.242];
const MOSQUE: P = [24439.4, 12204.6], MINARET: P = [24431.2, 12201.4];
const FOUNTAIN: P = [24442.6, 12218.6];
// the two halls: their outlines and the middles of their three tiled pyramids
const HALL_N: P[] = [[24443.1, 12226.6], [24447.9, 12233.6], [24451.2, 12231.7], [24453, 12234.6], [24456.4, 12232.7], [24458.6, 12235.8], [24465, 12230.5], [24460.6, 12224.6], [24457, 12226.4], [24455.3, 12223.2], [24452.1, 12224.9], [24450.1, 12222.3]];
const HALL_S: P[] = [[24446.2, 12211.4], [24450.7, 12218], [24454.1, 12216.1], [24456.1, 12219.2], [24459.6, 12217], [24461.7, 12220], [24464.4, 12217.4], [24459, 12208], [24455.5, 12209.8], [24453.4, 12206.6]];
const PYRAMIDS: P[] = [[24447.8, 12228.2], [24454.2, 12229], [24460.4, 12229.8], [24450.6, 12212.2], [24455.6, 12213.6], [24460.4, 12215]];
// the house of the management, east of the car park
const HOUSE: P[] = [[24475.5, 12220], [24481.5, 12220.6], [24482, 12217.4], [24493.6, 12219], [24494.4, 12228], [24496.2, 12235.6], [24490, 12240.6], [24481.6, 12240], [24481, 12236.4], [24475.5, 12233]];

// ground: the court with the halls, the lawn, the service yard and what is paved for cars
const COURT: P[] = [[24416.5, 12213], [24418, 12206], [24428, 12205], [24433.5, 12197], [24443, 12194.8], [24447, 12198.5], [24450, 12205], [24466, 12212], [24467.5, 12222], [24463, 12226], [24466, 12232], [24455, 12237], [24447, 12234], [24437, 12239.5], [24427, 12229], [24420, 12225]];
const LAWN: P[] = curve([[24382, 12211], [24385, 12228], [24393, 12241], [24408, 12246], [24420, 12243], [24427, 12237], [24426, 12229], [24419, 12224], [24416, 12214], [24418, 12205], [24426, 12197], [24434, 12191], [24430, 12187], [24420, 12194], [24408, 12197], [24395, 12199], [24386, 12202]], 4);
const YARD: P[] = [[24325, 12243], [24342, 12240.5], [24345.5, 12232], [24350, 12219], [24362, 12206], [24377, 12191], [24381, 12183], [24386, 12180], [24397, 12172], [24401, 12163], [24414, 12165], [24420, 12161], [24437, 12162], [24437, 12150], [24414, 12148], [24400, 12142], [24388, 12135], [24372, 12136], [24362, 12144], [24357, 12166], [24350, 12180], [24342, 12200], [24331, 12224]];
const PARK_N: P[] = [[24437.5, 12239.5], [24443, 12245.5], [24456, 12246.5], [24457, 12259], [24465, 12261], [24466, 12253], [24496, 12251], [24497, 12243.5], [24470, 12241.5], [24464, 12234], [24453, 12236.5], [24447, 12233.8]];
const PARK_S: P[] = [[24446.5, 12196], [24450.5, 12204.5], [24461, 12207.5], [24470, 12203], [24470.5, 12192], [24458, 12188], [24448, 12190]];
/** What must be seen from above: no pine of the wood may stand in front of it. */
const OPEN: P[][] = [COURT, LAWN, YARD, PARK_N, PARK_S, HOUSE, [[24325, 12250], [24500, 12262], [24500, 12250], [24325, 12240]]];

/** The sides of a counter-clockwise outline that the map's reader sees, each with its direction. */
const fronts = (p: P[], f: (a: P, u: P, l: number) => void) => ccw(p).forEach((a, i, q) => { const b = q[(i + 1) % q.length]; if (b[0] - a[0] > 0.6) f(a, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1])); });

/** A window on a front that runs along `u`, `q` its middle: a pale frame, the pane, lit at night; `head`: round above. */
function window_(s: Stage, q: P, u: P, w: number, h0: number, h1: number, o: { frame?: number; head?: boolean; lit?: boolean } = {}) {
  const z = s.heightAt(...q), out = (d: number): P => [q[0] + u[1] * d, q[1] - u[0] * d], f = o.frame ?? IVORY, pane = o.lit === false ? undefined : 0xffd48a;
  s.box(...out(0.06), u, w + 0.3, 0.1, z + h0 - 0.15, z + h1 + 0.1, plain(f, f, { airy: true }));
  s.box(...out(0.13), u, w, 0.08, z + h0, z + h1, plain(DARK, DARK, { airy: true, neon: pane }));
  if (!o.head) return;
  for (const [k, hw, hh] of [[0, 0.82, 0.2], [1, 0.45, 0.38]]) { s.box(...out(0.06), u, w * hw + 0.3, 0.1, z + h1, z + h1 + hh * w + 0.12, plain(f, f, { airy: true })); s.box(...out(0.13 + k * 0.01), u, w * hw, 0.08, z + h1, z + h1 + hh * w, plain(DARK, DARK, { airy: true, neon: pane })); }
}

/** A hall: pale walls under a broad white cornice, its doors and windows, and pyramids of red tiles. */
function hall(s: Stage, p: P[], seed: number) {
  const z = s.heightAt(...p[0]), q = ccw(p);
  s.prism(q, z - 0.5, z + 3.3, plain(BEIGE, 0xd8d2c6));
  s.prism(q, z + 3.3, z + 4, plain(IVORY, 0xe4e0d6));
  walk([...q, q[0]], 0.6, 0, (x, y, dx, dy) => s.box(x, y, [dx, dy], 0.64, 0.7, z + 3.55, z + 3.98, plain(IVORY, 0xf1ede2)));
  fronts(q, (a, u, l) => { for (let k = 0; k < Math.floor(l / 2.6); k++) { const d = (k + 0.5) * (l / Math.floor(l / 2.6)), w: P = [a[0] + u[0] * d, a[1] + u[1] * d], door = hash(seed, k, Math.round(a[0])) < 0.3; window_(s, w, u, 1.1, door ? 0 : 0.9, 2.5, { frame: 0xf4f1ea }); } });
}

function synagogue(s: Stage) {
  const at = frame(SYN, SU), z = s.heightAt(...SYN);
  s.box(...SYN, SU, 12, 12, z - 0.5, z + 3.4, plain(SALMON, 0xd9cdb8));
  // the broad white cornice, the low tiled roof and the lantern with its own
  s.box(...SYN, SU, 13.2, 13.2, z + 3.4, z + 4.15, plain(IVORY, 0xe4e0d6));
  s.box(...SYN, SU, 11.3, 11.3, z + 4.15, z + 4.3, { roof: Roof.HIP, slope: 0.3, wc: 0xf4f1ea, rc: TILE });
  s.box(...SYN, SU, 5, 5, z + 5.2, z + 6.35, plain(IVORY, 0xf1ede2));
  s.box(...SYN, SU, 4.3, 4.3, z + 6.35, z + 6.5, { roof: Roof.HIP, slope: 0.46, wc: 0xf4f1ea, rc: TILE });
  // the front to the church: the door under two lanterns, tall windows with white points above and below
  const tall = (a: number, b: number, u: P) => {
    const w = at(a, b); window_(s, w, u, 0.6, 0.9, 2.7, { frame: 0x9a6a48 });
    for (const [h, r] of [[0.55, 0.28], [0.3, 0.12], [2.95, 0.28], [3.2, 0.12]]) s.box(w[0] + u[1] * 0.12, w[1] - u[0] * 0.12, u, r * 2, 0.08, z + h - 0.12, z + h + 0.12, plain(0xf6f2e8, 0xf6f2e8, { airy: true }));
  };
  for (const a of [-4.4, -1.6]) tall(a, -6, SU);
  const door = at(2.6, -6);
  window_(s, door, SU, 1.6, 0, 2.8, { frame: 0x7a4a34 });
  for (const e of [-1.5, 1.5]) s.box(door[0] + SU[0] * e + SU[1] * 0.2, door[1] + SU[1] * e - SU[0] * 0.2, SU, 0.35, 0.3, z + 2.5, z + 3, plain(0x2c3034, 0x2c3034, { airy: true, neon: 0xffd48a }));
  // the side to the court
  const east: P = [-SU[1], SU[0]];
  for (const b of [-3.6, 0, 3.6]) tall(6, b, east);
}

/** One arm of the church under its two tiled slopes: from the crossing out to `end` along u, `half` as wide on either side; its ridge along u. */
function arm(s: Stage, u: P, from: number, end: number, half: number, eave: number, ridge: number, over = 0.3) {
  const n: P = [-u[1], u[0]], z = s.heightAt(...CHURCH), at = frame(CHURCH, u), c0 = CHURCH[0] * n[0] + CHURCH[1] * n[1], slope = (ridge - eave) / half;
  s.prism(ccw([at(from, -half), at(end, -half), at(end, half), at(from, half)]), z - 0.5, z + eave, plain(OCHRE, OCHRE));
  for (const e of [-1, 1]) s.prism(ccw([at(from, 0), at(end + over, 0), at(end + over, e * (half + 0.45)), at(from, e * (half + 0.45))]), z + eave - 0.12, z + ridge, { roof: Roof.SEAM, wall: Wall.PLAIN, wc: OCHRE, rc: TILE, plane: [-e * slope * n[0], -e * slope * n[1], z + ridge + e * slope * c0] });
  // the ridge and the white edge of the gable
  s.box(...at((from + end + over) / 2, 0), u, end - from + over, 0.45, z + ridge - 0.05, z + ridge + 0.18, plain(0x9a4632, 0xc8674c, { airy: true }));
}
/** The white arch that fills a gable end: jambs, a half round, the darker wall inside it and two round-headed windows. */
function archFront(s: Stage, q: P, u: P, half: number) {
  const z = s.heightAt(...q), at = (a: number, d: number): P => [q[0] + u[0] * a + u[1] * d, q[1] + u[1] * a - u[0] * d], r = half - 0.5, spring = 2.4;
  const white = plain(0xfaf7ee, 0xfaf7ee, { airy: true, bright: true }), inner = plain(0xd29a62, 0xd29a62, { airy: true });
  for (const e of [-1, 1]) s.box(...at(e * (half - 0.28), 0.1), u, 0.56, 0.24, z, z + spring + 0.2, white);
  s.box(...at(0, 0.03), u, r * 2, 0.1, z, z + spring, inner);
  for (let k = 0; k < 11; k++) { const x = -r + ((k + 0.5) * 2 * r) / 11, h = Math.sqrt(Math.max(0, r * r - x * x)); s.box(...at(x, 0.03), u, (2 * r) / 11 + 0.02, 0.1, z + spring, z + spring + h, inner); }
  for (let k = 0; k <= 22; k++) { const a = (k / 22) * Math.PI, x = -Math.cos(a) * (r + 0.1), h = spring + Math.sin(a) * (r + 0.1); s.box(...at(x, 0.14), u, 0.55, 0.18, z + h - 0.3, z + h + 0.3, white); }
  for (const e of [-1, 1]) window_(s, at(e * r * 0.44, 0.06), u, 0.75, 0.9, 2.2, { head: true, frame: 0xfaf7ee });
}

function church(s: Stage) {
  const north: P = [-CU[1], CU[0]], south: P = [CU[1], -CU[0]], west: P = [-CU[0], -CU[1]], at = frame(CHURCH, CU), z = s.heightAt(...CHURCH);
  arm(s, CU, 0, 6.6, 2.8, 4.2, 5.6); arm(s, west, 0, 6.8, 2.8, 4.2, 5.6); arm(s, north, 0, 6.5, 2.8, 4.2, 5.6); arm(s, south, 0, 7.2, 2.8, 4.2, 5.6, 0);
  // the low roofs in the corners of the cross
  for (const [a, b] of [[4, 3.8], [-4, 3.8], [-4, -3.8]]) s.box(...at(a, b), CU, 2.6, 2.2, z - 0.5, z + 3.4, { roof: Roof.HIP, slope: 0.42, wc: OCHRE, rc: TILE });
  // the end that faces the reader, and the arches of the other ends as far as they show
  archFront(s, at(0, -7.25), CU, 2.8);
  for (const e of [-1, 1]) s.box(...at(6.65, e * 2.55), CU, 0.3, 0.55, z, z + 4.3, plain(IVORY, IVORY));
  for (const a of [-4.7, 4.7]) { window_(s, at(a, -2.82), CU, 0.8, 1.2, 2.6, { head: true }); s.box(...at(a * 1.37, -2.82), CU, 0.4, 0.2, z, z + 4.2, plain(IVORY, IVORY, { airy: true })); }
  s.box(...at(0, -5), north, 4.5, 5.75, z + 3.55, z + 3.8, plain(IVORY, IVORY, { airy: true }));
  // the porch before the court, under its own arch
  s.box(...at(7.4, 0), CU, 1.6, 4.6, z + 3.5, z + 4.1, { roof: Roof.HIP, slope: 0.4, wc: IVORY, rc: TILE });
  for (const e of [-2.1, 2.1]) s.box(...at(8, e), CU, 0.45, 0.45, z, z + 3.6, plain(IVORY));
  // the tower over the crossing, the white bell turret on it and the cross
  s.box(...CHURCH, CU, 3.7, 3.7, z + 4.6, z + 8.3, plain(SALMON, SALMON));
  window_(s, at(0, -1.88), CU, 0.8, 6.2, 7.2, { head: true });
  s.box(...CHURCH, CU, 3.3, 3.3, z + 8.3, z + 8.45, { roof: Roof.HIP, slope: 0.34, wc: 0xf4f1ea, rc: TILE });
  s.box(...CHURCH, CU, 1.9, 1.9, z + 8.6, z + 11.2, plain(0xfaf7ee, 0xfaf7ee, { bright: true, neon: 0xf2d49a }));
  window_(s, at(0, -0.96), CU, 0.6, 9.7, 10.5, { head: true, lit: false });
  s.box(...CHURCH, CU, 1.3, 1.3, z + 11.2, z + 11.35, { roof: Roof.HIP, slope: 0.7, wc: 0xf4f1ea, rc: TILE });
  s.rod(CHURCH, z + 11.9, CHURCH, z + 14, 0.19, 0x26262a); s.rod([CHURCH[0] - 0.7, CHURCH[1]], z + 13.3, [CHURCH[0] + 0.7, CHURCH[1]], z + 13.3, 0.18, 0x26262a);
  // the row of small white figures behind it
  for (let k = 0; k < 5; k++) { const x = 24418.6 + k * 0.75, y = 12222.7 + k * 0.65; s.turn(x, y, [[z, 0.32], [z + 0.9, 0.22], [z + 1.2, 0.26], [z + 1.55, 0.06]], 0xf2f0ea); }
}

function mosque(s: Stage) {
  const [cx, cy] = MOSQUE, z = s.heightAt(cx, cy), walls = poly(MOSQUE, 5.9, 30), edge = (k: number) => [walls[k], walls[(k + 1) % 8]] as const;
  s.prism(walls, z - 0.5, z + 6.8, plain(STONE_WHITE, STONE_WHITE, { bright: true }));
  // the bands of the eave, showing all round the white roof with its seams, the gilt finial
  for (const [h0, h1, r, c] of [[6.8, 7.1, 6.55, 0x2d6795], [7.1, 7.28, 6.45, 0xf4f4f0], [7.28, 7.5, 6.4, 0x42a6a8]]) s.prism(poly(MOSQUE, r, 30), z + h0, z + h1, plain(c, c, { bright: true, neon: h1 > 7.4 ? 0x58c8d0 : undefined }));
  s.prism(poly(MOSQUE, 5.45, 30), z + 7.5, z + 7.6, { roof: Roof.HIP, slope: 0.5, wc: 0xf4f4f0, rc: 0xe6e8e4 });
  s.turn(cx, cy, [[z + 10.1, 0.25], [z + 10.5, 0.12], [z + 10.8, 0.28], [z + 11.1, 0.1], [z + 11.8, 0.06]], 0xd8ac3c);
  // the south face: a tall window of dark wood lattice in a frame carved like a star pattern
  const face = (k: number, f: (at: (t: number, d: number) => P, u: P, w: number) => void) => { const [a, b] = edge(k), u = unit(a, b), w = Math.hypot(b[0] - a[0], b[1] - a[1]); f((t, d) => [a[0] + u[0] * t * w + u[1] * d, a[1] + u[1] * t * w - u[0] * d], u, w); };
  face(5, (at, u) => {
    s.box(...at(0.5, 0.07), u, 3.6, 0.12, z, z + 5.8, plain(0xc6c8c2, 0xc6c8c2, { airy: true }));
    for (let k = 0; k < 7; k++) for (let j = 0; j < 12; j++) if ((k + j) % 2) s.box(...at(0.5 + (k - 3) * 0.11, 0.15), u, 0.24, 0.06, z + 0.3 + j * 0.45, z + 0.52 + j * 0.45, plain(0x6d7478, 0x6d7478, { airy: true }));
    s.box(...at(0.5, 0.2), u, 2.3, 0.08, z + 0.4, z + 5.2, plain(0x3c342e, 0x3c342e, { airy: true, neon: 0xe8b468 }));
    for (const t of [-0.77, -0.25, 0.25, 0.77]) s.box(...at(0.5 + t / 4.5, 0.26), u, 0.1, 0.06, z + 0.4, z + 5.2, plain(0x8a7a64, 0x8a7a64, { airy: true }));
    for (let j = 1; j < 6; j++) s.box(...at(0.5, 0.27), u, 2.3, 0.06, z + j * 0.82, z + j * 0.82 + 0.1, plain(0x8a7a64, 0x8a7a64, { airy: true }));
  });
  // the faces beside it: triangles in relief, row under row, catching the sun on one flank
  for (const k of [4, 6]) face(k, (at, u) => {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 3 + (row % 2 ? 0 : 1); i++) for (let t = 0; t < 4; t++) {
      const m = 0.14 + i * 0.24 + (row % 2) * 0.12, h = 6.5 - row * 1.1 - t * 0.26, w = 1.1 - t * 0.27;
      s.box(...at(m - 0.035, 0.1 + t * 0.07), u, w / 2, 0.12, z + h - 0.26, z + h, plain(0xfdfbf4, 0xfdfbf4, { airy: true, bright: true })); s.box(...at(m + 0.035, 0.1 + t * 0.07), u, w / 2, 0.12, z + h - 0.26, z + h, plain(0x9ea0a0, 0xc9c9c4, { airy: true }));
    }
  });
  // the door to the west, in its panel of lattice
  face(3, (at, u) => { s.box(...at(0.5, 0.07), u, 2.8, 0.1, z, z + 5.2, plain(0x8d949a, 0x8d949a, { airy: true })); s.box(...at(0.5, 0.14), u, 2, 0.08, z, z + 4.4, plain(IVORY, IVORY, { airy: true })); s.box(...at(0.5, 0.2), u, 1.4, 0.08, z, z + 2.6, plain(0x4a3628, 0x4a3628, { airy: true, neon: 0xffd48a })); });
  // the stepped walls that run out from the corners
  for (const [deg, n] of [[30, 6], [120, 5]]) { const a = (deg * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)]; for (let k = 0; k < n; k++) s.box(cx + u[0] * (5.9 + k * 0.5), cy + u[1] * (5.9 + k * 0.5), u, 0.52, 0.9, z, z + 6.6 - k * 0.95, plain(STONE_WHITE, 0xf4f1ea)); }
  // the minaret: three blades of white stone side by side, slit, each cut off aslant at its own height
  const u: P = [0.82, -0.57], at = frame(MINARET, u);
  const blade = plain(0xf6f4ec, 0xfbfaf4, { bright: true, neon: 0xcfd8ee });
  for (const [a, b, h, w] of [[-1.05, 0.2, 15.4, 0.75], [0.05, -0.2, 19.5, 0.85], [1.15, 0.25, 17.2, 0.7]]) {
    s.box(...at(a, b), u, w, 0.65, z - 0.3, z + h - 1.4, blade);
    s.box(...at(a - w * 0.2, b), u, w * 0.6, 0.65, z + h - 1.4, z + h - 0.6, blade); s.box(...at(a - w * 0.34, b), u, w * 0.32, 0.65, z + h - 0.6, z + h, blade);
    s.box(...at(a, b - 0.36), u, 0.18, 0.08, z + h * 0.34, z + h * 0.8, plain(0x55606a, 0x55606a, { airy: true }));
  }
  for (const h of [2.2, 11]) s.box(...at(0.1, 0), u, 2.9, 0.4, z + h, z + h + 0.4, plain(0xe4e2da, 0xf6f4ee, { neon: 0xd8e8ff }));
  s.box(...at(0.1, 0), u, 3, 1.6, z - 0.3, z + 1.2, plain(STONE_WHITE, 0xf4f1ea));
}

/** The court: its borders of blue tiles, the star-shaped basin with the white cone in it and three bronze peacocks. */
function court(s: Stage) {
  const [x, y] = FOUNTAIN, z = s.heightAt(x, y);
  for (const [w, h] of [[1.5, 0.55], [1.05, 0.95], [0.6, 1.3]]) s.box(x, y, [0.97, 0.242], w, w, z, z + h, plain(0xf2f0ea, 0xfaf8f2));
  s.turn(x, y, [[z + 1.3, 0.14], [z + 1.9, 0.2], [z + 2.2, 0.05]], 0xe2f7fb);
  for (const deg of [60, 180, 305]) {
    const a = (deg * Math.PI) / 180, p: P = [x + Math.cos(a) * 3.7, y + Math.sin(a) * 3.7], out: P = [Math.cos(a), Math.sin(a)], bronze = 0x9a7438;
    const limb = (d0: number, h0: number, d1: number, h1: number, r0: number, r1: number) => s.add({ k: "limb", from: [p[0] + out[0] * d0, p[1] + out[1] * d0, z + h0], to: [p[0] + out[0] * d1, p[1] + out[1] * d1, z + h1], r0, r1, c: bronze, dark: true });
    limb(0, 0, 0, 0.6, 0.07, 0.07); limb(0.25, 0.75, -0.25, 0.85, 0.28, 0.22); limb(-0.2, 0.9, -0.45, 1.6, 0.11, 0.09); limb(0.2, 0.8, 1.1, 0.45, 0.2, 0.05);
  }
}

/** The garden to the west: hedges of the star, round shrubs, the low figure in its ring of hedge, palms. */
function garden(s: Stage) {
  const c: P = [24397.3, 12216.4], z = s.heightAt(...c);
  const star = Array.from({ length: 16 }, (_, k): P => { const a = (k / 16) * 6.2832, r = k % 2 ? 3.9 : 5.2; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  walk([...star, star[0]], 0.7, 0, (x, y) => s.bush(x, y, 0.55, Math.round(x * 7 + y)));
  for (const [dx, dy] of [[1.3, 0], [-0.9, 1.1], [-0.9, -1.1]]) s.tree([c[0] + dx, c[1] + dy], 1.15, "citrus", Math.round(c[0] + dx * 9 + dy), 2.3);
  // clipped hedges: along the road, beside the mosque's court, in the ring behind the church
  s.hedge([[24398, 12238.8], [24404, 12242], [24410, 12242.4], [24416, 12243], [24420, 12241], [24422.5, 12237.6], [24426, 12236.4]], 0.75, 1.1, 301);
  s.hedge([[24424, 12205.6], [24429, 12201.6], [24434, 12196], [24439, 12194.2]], 0.7, 1.1, 302);
  s.hedge([[24419.6, 12224.2], [24417.6, 12220.4], [24417.6, 12212], [24419.6, 12208.8]], 0.55, 0.8, 303);
  s.hedge([[24465.5, 12232.6], [24470, 12226]], 0.8, 1.2, 304);
  for (const [i, [x, y, r]] of [[24419.4, 12210.4, 0.9], [24421.4, 12224.4, 1.1], [24392.6, 12229, 1.2], [24411.5, 12209, 0.9], [24433.5, 12240.8, 1.3], [24466.5, 12224.5, 1.4], [24467, 12216, 1.5]].entries()) s.bush(x, y, r, 310 + i);
  // the tall clipped conifers before the church's lawn
  for (const [i, [x, y, h]] of [[24413.5, 12207.6, 5.4], [24414, 12223, 4.6], [24416.5, 12203.5, 4.2]].entries()) s.tree([x, y], h * 0.22, "cypress", 320 + i, h);
  // the big round clipped tree north of the walk
  s.tree([24409.2, 12238], 4, "leaf", 330, 6.4);
  // the white figure in its ring of hedge, south of the minaret
  const f: P = [24427.6, 12193.6];
  walk(arc(f, 2.6, 0, 360, 20), 0.8, 0, (x, y) => s.bush(x, y, 0.55, Math.round(x * 5 + y * 3)));
  for (const [dx, h] of [[-0.6, 1.6], [0.5, 2.1]]) { s.box(f[0] + dx, f[1], [0.9, 0.44], 0.45, 0.45, z, z + h, plain(0xf2f0ea)); s.box(f[0] + dx + 0.35, f[1], [0.9, 0.44], 0.7, 0.4, z + h - 0.4, z + h, plain(0xf2f0ea)); }
  for (const [i, [x, y]] of [[24445.4, 12193.4], [24449.6, 12196.4], [24437.6, 12193]].entries()) s.palm([x, y], 6 + i, 340 + i, 2.6);
}

/** The house of the management: two floors with a tiled roof, columns, and a lantern room on top. */
function house(s: Stage) {
  const p = ccw(HOUSE), z = s.heightAt(24485, 12228);
  s.prism(p, z - 0.5, z + 6.2, plain(0xece7da, 0xd8d2c6));
  s.prism(p, z + 6.2, z + 6.45, { roof: Roof.HIP, slope: 0.34, wc: 0xf4f1ea, rc: TILE });
  fronts(p, (a, u, l) => {
    const n = Math.max(1, Math.floor(l / 2.7));
    for (let k = 0; k < n; k++) { const d = (k + 0.5) * (l / n), w: P = [a[0] + u[0] * d, a[1] + u[1] * d]; for (const h of [0.7, 3.8]) window_(s, w, u, 1.2, h, h + 1.6); }
    for (let k = 0; k <= n; k++) { const d = (k * l) / n; s.box(a[0] + u[0] * d + u[1] * 0.35, a[1] + u[1] * d - u[0] * 0.35, u, 0.4, 0.4, z, z + 6.1, plain(IVORY)); }
  });
  const q: P = [24485.6, 12231], u: P = [0.985, 0.17];
  s.box(...q, u, 6.4, 6, z + 7, z + 10, plain(0xece7da, 0xd8d2c6));
  for (const a of [-1.8, 0, 1.8]) window_(s, [q[0] + u[0] * a + u[1] * 3.02, q[1] + u[1] * a - u[0] * 3.02], u, 1, 8.3, 9.5);
  s.box(...q, u, 7.4, 7, z + 10, z + 10.2, { roof: Roof.HIP, slope: 0.4, wc: 0xf4f1ea, rc: TILE });
}

/** The service yard behind the garden: bays of concrete walls with heaps in them, sheds, a greenhouse, white containers. */
function yard(s: Stage) {
  const z = s.heightAt(24350, 12200);
  const walls: [P, P][] = [[[24329, 12227.8], [24334.8, 12231]], [[24331.5, 12222.2], [24340.2, 12226.4]], [[24334.8, 12217.2], [24343, 12220.8]], [[24339.5, 12213], [24345.5, 12215.8]], [[24340.6, 12206.8], [24347.8, 12210]], [[24342.6, 12200.5], [24350, 12203.3]], [[24344, 12194.8], [24352.3, 12197.8]], [[24346.8, 12189.5], [24353, 12191.8]], [[24351, 12184.6], [24355.4, 12186.3]]];
  for (const [i, [a, b]] of walls.entries()) {
    const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 1, z - 0.3, z + 1.7, plain(0xcfccc4, 0xe9e6de));
    if (i + 1 < walls.length && hash(i, 61) < 0.75) { const c = [0x9a7a5c, 0x8a8d86, 0xb09a78, 0x6d5844][Math.floor(hash(i, 62) * 4)], x = (a[0] + b[0]) / 2 - 0.6, y = (a[1] + b[1]) / 2 - 2.6; for (const [r, h] of [[1.5, 0.5], [0.9, 0.95]]) s.prism(poly([x + hash(i, 63) * 1.4, y], r, i * 40, 6), z - 0.2, z + h, plain(c, c, { roof: Roof.PLAIN })); }
  }
  // the long shed with a tin roof at the foot of the bays, the back wall along the road
  s.box(24369.2, 12178.6, [0.89, 0.455], 26, 4.2, z - 0.3, z + 2.7, { roof: Roof.METAL, wc: 0xc9c2b4, rc: 0xd9d6cc });
  walk([[24325, 12243], [24342.5, 12240.4]], 1.5, 0, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.54, 0.4, z - 0.3, z + 1.9, plain(0x7c7a76, 0x9a9892)));
  // the greenhouse, its curved roof in dark netting
  s.prism(ccw([[24384.8, 12138], [24398.3, 12144], [24385.7, 12172.5], [24372.2, 12166.5]]), z - 0.3, z + 2.8, { roof: Roof.VAULT, slope: 0.26, wall: Wall.GLASS, wc: 0x9aa8aa, rc: 0x646f78 });
  // containers, a white store, a dark seed bed
  for (const [x, y, ux, uy, l, w, h, c] of [[24367.4, 12164, 0.91, 0.41, 5.6, 6.2, 2.8, 0xf2f2ee], [24373, 12170.6, 0.91, 0.41, 3, 2.4, 2.4, 0xe4e8e8], [24409.4, 12160, 0.41, -0.91, 12.5, 9, 2.9, 0xe9e6dc], [24429.5, 12158.6, 0.96, -0.28, 10, 3.6, 2.7, 0xd9d4c8]] as const) s.box(x, y, [ux, uy], l, w, z - 0.3, z + h, plain(c === 0xf2f2ee ? 0xd9dcdb : 0xc9c4b8, c));
  s.box(24367.3, 12150.6, [0.41, -0.91], 11, 2.2, z - 0.2, z + 0.35, plain(0x5a4a3c, 0x4a5a3a));
  for (let k = 0; k < 14; k++) { const x = 24398 + hash(k, 71) * 15, y = 12146 + hash(k, 72) * 9; if (k % 2) s.box(x, y, [hash(k, 73), 0.6], 0.9, 0.7, z, z + 0.5, plain(0xc9c2b2, 0xdcd6c6)); else s.turn(x, y, [[z, 0.5], [z + 0.7, 0.45], [z + 0.9, 0.2]], k % 4 ? 0x8a8d86 : 0x9a6a4a); }
}

export const tolerance: Resort = {
  name: "tolerance", zone: ZONES.tolerance,
  pools: [{
    // the basin of four points in the court, turned as the church is
    p: [15, 105, 195, 285].flatMap(deg => ([[-45, 1.15], [-14, 3.2], [0, 4], [14, 3.2]] as const).map(([d, r]): P => { const a = ((deg + d) * Math.PI) / 180; return [FOUNTAIN[0] + Math.cos(a) * r, FOUNTAIN[1] + Math.sin(a) * r]; })),
    c: C.AZURE, rim: 0.45, bathers: false,
  }],
  ground(g) {
    const paint = (p: P[], c: number) => g.paint(ccw(p), c);
    paint(ZONES.tolerance, C.GROVE);
    // the garden's green between the wood and its lawns
    paint([[24360, 12233], [24366, 12247], [24464, 12259], [24503, 12248], [24498, 12212], [24478, 12190], [24450, 12183], [24415, 12188], [24390, 12190], [24368, 12215]], C.WOODS);
    paint(YARD, C.LOOSE);
    g.way([[24414, 12150], [24424, 12140], [24440, 12133], [24462, 12127]], 4, C.LOOSE);
    paint(LAWN, C.MOWN);
    paint(COURT, C.KORDON);
    g.ring(COURT, 0.5, C.RIM);
    // the car parks in grey setts, red brick edging round the southern one
    paint(PARK_N, C.SETTS); g.ring(PARK_N, 0.4, C.FENCE);
    g.way([...PARK_S, PARK_S[0]], 1.4, C.BRICKS); paint(PARK_S, C.PAVERS);
    // blue tiles: a square frame round the basin, a small patterned square, the patterned carpet between the halls
    const line = (l: P[], w: number) => { g.way(l, w, C.COBALT); walk(l, 0.9, 0.45, (x, y) => paint(rect([x, y], [0.707, 0.707], 0.32, 0.32), C.RIM)); };
    line([[24436.9, 12217.3], [24442, 12224.4], [24450, 12219.1], [24444.5, 12212.1], [24436.9, 12217.3]], 0.55);
    for (const [w, c] of [[2.4, C.COBALT], [1.7, C.RIM], [1.1, C.SLATE], [0.5, C.COBALT]]) paint(rect([24435.6, 12217], [0.82, -0.57], w, w), c);
    paint([[24449.8, 12218.6], [24462.6, 12220.6], [24466, 12222], [24464.6, 12224.6], [24449.8, 12221.4]], C.SLATE);
    for (let k = 0; k < 11; k++) { const q: P = [24450.8 + k * 1.3, 12220 + k * 0.19]; paint(rect(q, [0.707, 0.707], 0.9, 0.9), C.COBALT); paint(rect(q, [0.707, 0.707], 0.36, 0.36), C.RIM); }
    line([[24449.8, 12218.4], [24464.6, 12220.8]], 0.4); line([[24449.8, 12221.6], [24464, 12224.4]], 0.4);
    // the white crescent, the star and the walk in the shape of a cross, the white edge behind the church
    g.way(arc([24398.6, 12216.6], 11.2, 78, 282, 30), 1.4, C.RIM);
    const star = (r0: number, r1: number) => Array.from({ length: 16 }, (_, k): P => { const a = (k / 16) * 6.2832, r = k % 2 ? r0 : r1; return [24397.3 + Math.cos(a) * r, 12216.4 + Math.sin(a) * r]; });
    paint(star(3.3, 4.5), C.RIM);
    g.way([[24402.4, 12216.4], [24416.6, 12215.6]], 1.6, C.RIM);
    g.way([[24408.6, 12211.6], [24409.2, 12220.8]], 1.2, C.RIM);
    g.way(curve([[24423.4, 12207.4], [24419.6, 12206.4], [24416.6, 12209], [24416, 12216], [24417.6, 12220], [24420.6, 12225.6], [24423.6, 12228.4], [24424.2, 12227], [24421, 12220], [24420.4, 12215], [24421, 12209]], 4).slice(0, 29), 1, C.RIM);
  },
  shapes(s) {
    court(s); church(s); mosque(s); synagogue(s); hall(s, HALL_N, 21); hall(s, HALL_S, 22); house(s); garden(s); yard(s);
    for (const [x, y] of PYRAMIDS) s.box(x, y, [0.822, -0.57], 7.5, 7.5, s.heightAt(x, y) + 3.98, s.heightAt(x, y) + 4.1, { roof: Roof.HIP, slope: 0.3, wc: 0xf4f1ea, rc: HALL_TILE });
    // the two shaded porches of the southern hall, towards the court's carpet
    for (const q of [[24454, 12218.4], [24459.3, 12219.4]] as P[]) s.box(...q, [0.82, -0.57], 2.6, 2.6, s.heightAt(...q) + 3.6, s.heightAt(...q) + 3.85, plain(0x2f3438, 0x3a4046));
    // cars in the three car parks
    for (const [i, [x, y, ux, uy]] of ([[24471.5, 12245.6, 0, 1], [24474.3, 12246, 0, 1], [24479.9, 12246.6, 0.1, 1], [24485.5, 12247, 0, 1], [24491, 12246.6, 0, 1], [24457.5, 12240.5, 0.97, -0.24], [24462, 12197.5, 0.3, 0.95], [24465, 12196.5, 0.3, 0.95], [24452, 12194, 0.4, 0.9]] as const).entries()) s.car(x, y, [ux, uy], 4100 + i * 11);
    // lamps at the court, the walk, the lawn and the car parks, benches on the lawn
    for (const [x, y] of [[24418.5, 12217.4], [24412, 12215], [24404, 12219.5], [24397.5, 12216.5], [24389, 12216], [24415, 12240], [24430.5, 12199], [24436, 12214], [24446, 12224], [24449.5, 12207], [24433, 12225], [24466, 12219], [24448, 12243], [24462, 12243], [24480, 12244], [24492, 12244], [24458, 12196], [24470, 12226]]) s.add({ k: "lamp", x, y, b: s.heightAt(x, y), h: 3.6, warm: true });
    for (const [x, y, ux, uy] of [[24406, 12212.8, 1, 0], [24412, 12219.4, 1, 0], [24392, 12209, 0.6, -0.8], [24391.6, 12224, 0.6, 0.8]]) { const z = s.heightAt(x, y); s.box(x, y, [ux, uy], 1.8, 0.6, z + 0.35, z + 0.55, plain(0x8a6a4a, 0xa8845c)); s.box(x, y, [ux, uy], 1.4, 0.4, z, z + 0.35, plain(0x5a5e62)); }
    // visitors
    s.crowd([[24436, 12214], [24444, 12212], [24450, 12219], [24443, 12226], [24436, 12222]], 7, 51);
    s.crowd([[24403, 12213], [24415, 12212], [24415, 12219], [24403, 12220]], 3, 52);
    s.crowd([[24368, 12158], [24412, 12165], [24398, 12175], [24360, 12205]], 3, 53);
    // the big stone pines round the garden that stand out in the pictures
    for (const [i, [x, y, r]] of [[24428, 12249, 4.6], [24420.5, 12250, 4.2], [24436, 12250.5, 3.8], [24413.5, 12247.4, 3.6], [24380, 12233, 4.4], [24377, 12221, 4], [24378.5, 12208, 4.2], [24381, 12243, 4], [24371, 12244, 4.2], [24469, 12233.5, 2.6], [24442, 12251, 4.2], [24449.5, 12253, 3.8]].entries()) s.tree([x, y], r, "pine", 400 + i, r * 2 + 2.5);
    // the rest of the wood: tall pines wherever nothing is to be seen behind them
    const xs = ZONES.tolerance.map(q => q[0]), ys = ZONES.tolerance.map(q => q[1]);
    for (let y = Math.max(...ys), j = 0; y > Math.min(...ys); y -= 4.6, j++) for (let x = Math.min(...xs) + (j % 2) * 2.7; x < Math.max(...xs); x += 5.4) {
      const k = Math.round(x * 3) + Math.round(y) * 977, px = x + (hash(k, 1) - 0.5) * 3, py = y + (hash(k, 2) - 0.5) * 2.6, r = 2.7 + hash(k, 3) * 1.6, h = r * 2 + 1.5 + hash(k, 4) * 2;
      if (!inside(ZONES.tolerance, px, py)) continue;
      if (OPEN.some(p => [0, 0.45, 0.9].some(f => [-0.8, 0, 0.8].some(e => inside(p, px + e * r, py + f * h))))) { if (!OPEN.some(p => [-1.2, 0, 1.2].some(e => inside(p, px + e, py) || inside(p, px, py + e)))) s.bush(px, py, 1.1 + hash(k, 6) * 0.8, k & 0xffff); continue; }
      s.tree([px, py], r, hash(k, 5) < 0.88 ? "pine" : "leaf", k & 0xffff, h);
    }
  },
  tree: () => null,
};
