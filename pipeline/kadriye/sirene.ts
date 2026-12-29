// Sirene Belek Hotel: the pink-white palace with its terracotta roofs and turrets round the two-armed pool and its bridge, five square court
// houses, the olympic pool with its slide tower and children's pools, the restaurant of eight-sided roofs, the flat white Bohemia suites on
// their dark swim-up pools in the east, clay and padel courts, garden villas, the beach with its cabanas and the pier with the round platform.
// Measured from the satellite pictures of 2026; shapes and colours from the hotel's and tour operators' photographs and its own site map.
// Roofs are traced as the satellite shows them and set down where their walls stand: 0.7 m up the picture and 0.1 m to the left per metre.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { disc, hash, inside, lengthOf, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { curve, left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { plain } from "../dumlupinar.ts";
import { pick } from "../props.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xfffaf0, CREAM = 0xffecc8, BLUSH = 0xf6c9b4, TRIM = 0x8a4a3a, TILE = 0xbd5f44, TILE_C = 0xd9845a, TILE_D = 0xb05c48, TAN = 0xc6a283, THATCH = 0x9a825e, GREY = 0xb6b1a9, WOODEN = 0xa9794e, DARK = 0x4a4650;

/** A point of a roof traced in the picture, `h` metres up: where its foot is. */
const at = (h: number, x: number, y: number): P => [x + 0.1 * h, y - 0.7 * h];
/** A roof's outline traced in the picture: the walls under it. */
const down = (h: number, ...p: P[]): P[] => ccw(p.map(([x, y]) => at(h, x, y)));
/** Points of a plan given along `u` and to its left from `o`. */
const frame = (o: P, u: P) => { const n = left(u); return (a: number, b: number): P => [o[0] + u[0] * a + n[0] * b, o[1] + u[1] * a + n[1] * b]; };
/** A rectangle from a0 to a1 along the frame, b0 to b1 across it. */
const span = (f: (a: number, b: number) => P, a0: number, a1: number, b0: number, b1: number): P[] => ccw([f(a0, b0), f(a1, b0), f(a1, b1), f(a0, b1)]);

// ---- water (traced at ground level) ------------------------------------------------------------------------------------------------------------
/** The two arms of the great pool, under the bridge: the western one by the glazed annex, the eastern one round the island of the big tree. */
const POOL_W: P[] = [[23698.5, 10667], [23705, 10676.5], [23714, 10677.5], [23718.5, 10675], [23720.5, 10664], [23721.5, 10654], [23716, 10653.5], [23709, 10657.5], [23702, 10663]];
const POOL_E: P[] = [[23725, 10677.5], [23739, 10681], [23747, 10678], [23757, 10662], [23768.5, 10645.5], [23761, 10640.5], [23750, 10638.5], [23741, 10640.5], [23736, 10646.5], [23735.5, 10654], [23739.5, 10658.5], [23741, 10662], [23739, 10665], [23734, 10666], [23729, 10662], [23726, 10660.5], [23724.5, 10668]];
/** The olympic pool, ten lanes, and the slides' landing pool. */
const OLYMPIC: P[] = [[23610.5, 10535], [23661, 10526], [23665.5, 10550.5], [23615, 10559.5]];
const LANDING: P[] = [[23581.5, 10547.5], [23591, 10554], [23597, 10543.8], [23587, 10537]];
/** The octopus pool of the little ones. */
const OCTOPUS: P[] = curve([[23597.5, 10521.5], [23599.5, 10525.5], [23605, 10527], [23608, 10525], [23612, 10526], [23614.5, 10522], [23613, 10517.5], [23609, 10518.5], [23605, 10517.5], [23601, 10516.5]], 4);
/** The dark pools the Bohemia suites step into. */
const SUITE_POOLS: P[][] = [
  [[23797, 10631], [23802, 10630], [23834, 10586], [23825, 10581], [23815, 10590.5], [23816.5, 10595], [23797, 10601]],
  [[23831.5, 10572], [23838.5, 10575.5], [23855, 10550], [23847, 10545.5]],
  [[23852.5, 10521], [23878.5, 10537], [23881.5, 10533], [23855.5, 10517]],
  [[23866, 10501.5], [23890.5, 10517], [23896, 10509.5], [23871.5, 10494.5]],
];
/** The villas' pools: the oval one and the round one with the chequered floor. */
const OVAL: P[] = disc(0, 0, 1, 26).map(([x, y]): P => [23814.4 + x * 5.6 * 0.88 + y * 7.2 * 0.47, 10468.6 - x * 5.6 * 0.47 + y * 7.2 * 0.88]);
const CHEQUER: P[] = disc(23781, 10505.5, 5.6, 26);
/** The narrow water channels along the palm walk. */
const RILLS: P[][] = [[[23710, 10630], [23705.5, 10610]], [[23703.5, 10600], [23701.5, 10578]], [[23700.5, 10568], [23698.5, 10545]], [[23696.5, 10515], [23692.5, 10500]]];

// ---- the ground --------------------------------------------------------------------------------------------------------------------------------
/** Sand, from the gardens' low wall down to the water. */
const BEACH: P[] = [[23600, 10322], [23642, 10321], [23655, 10334], [23668, 10352], [23676, 10366], [23692, 10371], [23712, 10374], [23728, 10381], [23745, 10392], [23764, 10402], [23785, 10401], [23796, 10408], [23822, 10424], [23838, 10434], [23850, 10445], [23860, 10456], [23866, 10466], [23876, 10480], [23888, 10492], [23902, 10498], [23924, 10499], [23935, 10470], [23870, 10268], [23700, 10220], [23650, 10290]];
const MAIN_DECK: P[] = [[23695, 10668], [23702, 10680], [23708, 10684], [23740, 10686], [23750, 10680], [23773, 10647], [23776, 10630], [23769, 10608], [23745, 10606], [23736, 10610], [23737, 10634], [23720, 10638], [23708, 10644], [23700, 10655]];
const OLY_DECK: P[] = [[23603, 10527], [23667, 10515.5], [23673, 10552], [23662, 10556], [23630, 10563], [23628, 10576], [23616, 10579], [23609, 10572], [23605, 10556]];
const SLIDE_DECK: P[] = [[23567, 10578], [23579, 10578], [23594, 10563], [23606, 10548], [23611, 10532], [23600, 10522], [23588, 10532], [23578, 10548], [23566, 10566]];
/** The clay courts north-west, west of the great pool: middle and the way of their length. */
const WEST_U: P = [0.65, -0.76], EAST_U: P = [0.5, -0.866];
/** Long ways through the gardens, and their widths. */
const WALKS: [P[], number][] = [
  [[[23722, 10640], [23711, 10628], [23705, 10604], [23701, 10570], [23698, 10540], [23697, 10524], [23691, 10498], [23685, 10480], [23688, 10466]], 6],
  [[[23697, 10524], [23683, 10522], [23672, 10522], [23668, 10505], [23668, 10480], [23676, 10466]], 3.6],
  [[[23697, 10524], [23712, 10530], [23727, 10531], [23752, 10533], [23764, 10527]], 3],
  [[[23701, 10577], [23690, 10576], [23676, 10572], [23662, 10571], [23650, 10568], [23636, 10575], [23632, 10590], [23636, 10612], [23633, 10636], [23622, 10648], [23600, 10655], [23584, 10657]], 2.6],
  [[[23706, 10612], [23716, 10604], [23728, 10599], [23762, 10592], [23766, 10575], [23774, 10574]], 2.6],
  [[[23688, 10466], [23700, 10474], [23716, 10474], [23730, 10468], [23744, 10455], [23752, 10447], [23756, 10428], [23755, 10410], [23752, 10397]], 3],
  [[[23752, 10447], [23764, 10447], [23770, 10456], [23779, 10483], [23788, 10490], [23786, 10500]], 2.4],
  [[[23823, 10470], [23826, 10489], [23838, 10494], [23845, 10505], [23838, 10522], [23826, 10530], [23822, 10541], [23820, 10560], [23824, 10576]], 2.6],
  [[[23796, 10704], [23800, 10688], [23806, 10668], [23808, 10650], [23815, 10644]], 3],
  [[[23624, 10375], [23632, 10357], [23641, 10340], [23652, 10322], [23658, 10313]], 3.2],
  [[[23636, 10376], [23645, 10388], [23662, 10392], [23690, 10385], [23712, 10387], [23728, 10392]], 2.4],
];
const DRIVES: [P[], number][] = [
  [[[23552, 10582], [23563, 10555], [23575, 10541], [23587, 10525], [23592, 10508], [23604, 10488], [23608, 10462], [23598, 10444], [23582, 10420], [23573, 10398]], 5],
  [[[23600, 10768], [23630, 10778], [23662, 10784], [23686, 10791], [23700, 10786], [23703, 10774], [23698, 10766]], 6],
];

/** The clay of the western and the eastern courts, where no crown may stand. */
const PENS: P[][] = [[[23520.5, 10662], [23546, 10684], [23570, 10655.5], [23544.5, 10633]], [[23517.5, 10638], [23532, 10650], [23553, 10625], [23538, 10613]], [[23600, 10697], [23613, 10727], [23631, 10712], [23626, 10682]], [[23815, 10647], [23835, 10657], [23876, 10590], [23856, 10580]]];

// ---- what the courts and fields are --------------------------------------------------------------------------------------------------------------
/** A court house: three floors of arched balconies, a hipped pavilion at each corner, a gabled wing on each side, a garden in the middle. `c`: the middle of its roofs in the picture. */
function courtHouse(s: Stage, c: P, turnBy: number, a: number, b: number, w: number, seed: number) {
  const { prism, box, turn, heightAt } = s, H = 9.6, m = at(H, ...c), u: P = [Math.cos(turnBy), Math.sin(turnBy)], n = left(u), f = frame(m, u), z = heightAt(...m), wc = seed % 2 ? CREAM : 0xfff1d4;
  const mass = (p: P[], h: number, rc: number, slope: number) => {
    prism(p, z - 2.5, z + h, { wall: Wall.PALACE, wc, rc, floor: h / 3, seed });
    for (const k of [1, 2]) prism(offset(p, 0.28), z + (h / 3) * k - 0.12, z + (h / 3) * k + 0.12, plain(WHITE, WHITE));
    prism(offset(p, 0.55), z + h, z + h + 0.25, { roof: Roof.HIP, slope, wc: WHITE, rc });
  };
  /** The curved white gable of the middle bays, on a face that looks south. */
  const gable = (q: P, l: number, h: number) => { for (const [k, dh] of [[0.92, 0.9], [0.62, 1.9], [0.34, 2.7]]) box(...q, u, l * k, 0.5, z + h - 0.2, z + h + dh, plain(wc, WHITE)); box(q[0] - n[0] * 0.3, q[1] - n[1] * 0.3, u, 1.5, 0.12, z + h + 0.3, z + h + 1.6, plain(TRIM, TRIM)); };
  const wl = 2 * a - w + 0.6, hl = 2 * b - w + 0.6;
  for (const e of [1, -1]) {
    const v = e * (b - 0.5), across = e * (a - 0.5);
    mass(span(f, -wl / 2, wl / 2, v - w * 0.42, v + w * 0.42), H - 0.5, TILE_C, 0.4);
    gable(f(0, v - w * 0.42 - 0.15), wl * 0.82, H - 0.5);
    mass(span(f, across - w * 0.4, across + w * 0.4, -hl / 2, hl / 2), H - 0.5, TILE_C, 0.4);
  }
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const q = f(x * a, y * b), p = rect(q, u, w, w);
    mass(p, H, TILE_C, 0.38);
    box(q[0] + n[0] * 1.6, q[1] + n[1] * 1.6, u, 0.9, 0.9, z + H + 2, z + H + 3.5, plain(TRIM, DARK));
    // the balconies stacked on the face towards the sea, their glass doors behind them
    const bay = f(x * a, y * b - w / 2 - 0.55);
    for (const k of [0, 1, 2]) box(bay[0] + n[0] * 0.5, bay[1] + n[1] * 0.5, u, w * 0.36, 0.12, z + (H / 3) * k + 0.3, z + (H / 3) * k + 2.3, plain(0x44535f, 0x44535f, { neon: hash(seed, x * 3 + y, k) < 0.6 ? 0xffc97a : undefined }));
    for (const k of [1, 2]) { box(...bay, u, w * 0.5, 1.1, z + (H / 3) * k - 0.1, z + (H / 3) * k + 0.14, plain(WHITE, WHITE)); box(bay[0] - n[0] * 0.5, bay[1] - n[1] * 0.5, u, w * 0.5, 0.1, z + (H / 3) * k + 0.14, z + (H / 3) * k + 0.95, plain(WHITE, WHITE, { airy: true })); }
    turn(...f(x * (a + w / 2 - 1), y * (b + w / 2 - 1)), [[z, 0.5], [z + 0.6, 0.6], [z + 1.3, 0.2]], 0x4f7a3a);
  }
}

/** A block of the Bohemia suites: white walls, a flat grey roof behind a white kerb, plant on it. */
function suite(s: Stage, p: P[], h: number, seed: number) {
  const { prism, plant, heightAt, box } = s, q = ccw(p), z = heightAt(...q[0]);
  prism(q, z - 2.5, z + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: GREY, seed });
  plant(offset(q, -2), z + h, 5, seed);
  for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u[0] < 0.25 || l < 9) continue;
    for (let d = 2.3; d < l - 1.4; d += 4.4) box(a[0] + u[0] * d + u[1] * 0.06, a[1] + u[1] * d - u[0] * 0.06, u, 1.1, 0.14, z + 0.3, z + h - 0.7, plain(0x3d4a55, 0x3d4a55, { neon: hash(seed, i, Math.round(d)) < 0.45 ? 0xffcf8a : undefined })); }
}

/** The wooden boxes before the ground-floor suites: a deck over the water, a slatted roof and screens, two loungers, a glass door lit at night. From `a` to `b`, the water on the right. */
function pergolas(s: Stage, a: P, b: P, seed: number) {
  const { box, heightAt, rod, lounger, bush } = s, u = unit(a, b), n: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.floor(l / 5);
  for (let i = 0; i < k; i++) {
    const d = (i + 0.5) * (l / k), q: P = [a[0] + u[0] * d, a[1] + u[1] * d], z = heightAt(...q), o = (e: number, f: number): P => [q[0] + u[0] * e + n[0] * f, q[1] + u[1] * e + n[1] * f];
    box(...o(0, 1.6), u, 4.7, 3.2, z - 0.3, z + 0.25, plain(0x8a6a4a, 0xbf9a6c));
    box(...o(0, 0.12), u, 3, 0.14, z + 0.25, z + 2.9, plain(0x33424c, 0x33424c, { neon: hash(seed, i) < 0.6 ? 0xffc97a : undefined }));
    for (const e of [-1.9, 1.9]) { rod(o(e, 2.6), z, o(e, 2.6), z + 3.1, 0.11, WOODEN); for (let f = 0.4; f < 1.6; f += 0.55) rod(o(e, f), z, o(e, f), z + 3.1, 0.08, WOODEN); box(...o(e, 1.35), n, 2.8, 0.22, z + 3, z + 3.22, plain(WOODEN, 0xc08a58)); }
    for (let f = 0.4; f < 2.8; f += 0.75) box(...o(0, f), u, 4, 0.18, z + 3.05, z + 3.2, plain(WOODEN, 0xc08a58, { airy: true }));
    lounger(o(-0.8, 2.2), n, WHITE); lounger(o(0.8, 2.2), n, WHITE);
    if (i) { box(...o(-l / k / 2, 2), n, 3.6, 0.5, z - 0.4, z + 1.2, plain(0x8d918f, 0xa9ada9)); bush(...o(-l / k / 2, 1), 0.8, seed + i, z + 0.2); }
  }
}

/** A white cabana of the beach: a boarded floor, four posts hung with curtains, a railing, a bed, a pointed roof of black reed or of straw. */
function beachCabana(s: Stage, q: P, straw: boolean) {
  const { box, prism, rod, turn, heightAt } = s, u: P = [0.87, 0.5], f = frame(q, u), z = heightAt(...q), c = straw ? THATCH : 0x514d52;
  box(...q, u, 4.2, 4.2, z - 0.3, z + 0.3, plain(0xb99a74, 0xd9c6a4));
  box(...q, u, 2.4, 2.2, z + 0.3, z + 0.85, plain(0xd9cdb8, WHITE));
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { box(...f(x * 1.75, y * 1.75), u, 0.55, 0.55, z + 0.3, z + 2.7, plain(WHITE, WHITE)); }
  box(...f(0, 1.8), u, 3.6, 0.14, z + 0.3, z + 2.4, plain(WHITE, WHITE)); for (const e of [-1.8, 1.8]) box(...f(e, 0), left(u), 3.6, 0.1, z + 0.3, z + 1.1, plain(WHITE, WHITE, { airy: true }));
  prism(rect(q, u, 4.6, 4.6), z + 2.7, z + 2.95, { roof: Roof.HIP, slope: straw ? 0.75 : 0.55, wc: c, rc: c });
  turn(...q, [[z + 4, 0.35], [z + 4.6, 0.08]], straw ? 0x8a7048 : DARK);
  for (const e of [-0.9, 0.9]) { const w = f(e, -3); box(...w, left(u), 1.9, 0.7, z, z + 0.4, plain(0xe3ddd0, WHITE)); }
  rod(f(-2.4, -2.4), z, f(-2.4, -2.4), z + 0.9, 0.08, 0x4f7a3a);
}

/** A long low house under a hipped roof of straw on posts, open to the sand or the pool. */
function thatched(s: Stage, p: P[], h: number, seed: number, walls = 0, straw = THATCH) {
  const { prism, rod, heightAt, table, clear } = s, q = ccw(p), z = heightAt(...q[0]), m: P = [q.reduce((a, v) => a + v[0], 0) / q.length, q.reduce((a, v) => a + v[1], 0) / q.length];
  if (walls) prism(offset(q, -2), z - 1, z + h, { wall: Wall.ARCHES, wc: walls, rc: walls, floor: h, seed });
  // lanterns under the eaves
  walk([...q, q[0]], 2.8, 1.4, (x, y) => s.add({ k: "limb", from: [x, y, z + h - 0.75], to: [x, y, z + h - 0.3], r0: 0.2, r1: 0.14, c: 0xf2d9ac, neon: 0xffa040 }));
  walk([...q, q[0]], 3.6, 0.6, (x, y) => { const d = Math.hypot(m[0] - x, m[1] - y) || 1, w: P = [x + ((m[0] - x) / d) * 0.6, y + ((m[1] - y) / d) * 0.6]; rod(w, heightAt(...w) - 0.3, w, z + h + 0.2, 0.14, 0x7a5a3c); });
  prism(offset(q, 0.9), z + h, z + h + 0.35, { roof: Roof.HIP, slope: 0.42, wc: 0x8a6f4a, rc: straw });
  for (let i = 0, k = 0; i < 60 && k < 12; i++) { const x = m[0] + (hash(seed, i, 41) - 0.5) * 22, y = m[1] + (hash(seed, i, 42) - 0.5) * 16; if (!walls && inside(q, x, y) && clear(x, y, 1)) { table([x, y], WHITE, i); k++; } }
}

/** A villa: two floors under a deep hipped roof; `p` its walls. */
function villa(s: Stage, p: P[], h: number, rc: number, seed: number) {
  const { prism, box, heightAt } = s, q = ccw(p), z = heightAt(...q[0]), m: P = [q.reduce((a, v) => a + v[0], 0) / q.length, q.reduce((a, v) => a + v[1], 0) / q.length];
  prism(q, z - 2, z + h, { wall: Wall.PALACE, wc: CREAM, rc, floor: h > 5 ? h / 2 : h, seed });
  if (h > 5) prism(offset(q, 0.35), z + h / 2 - 0.1, z + h / 2 + 0.15, plain(WHITE, WHITE));
  prism(offset(q, 0.8), z + h, z + h + 0.25, { roof: Roof.HIP, slope: 0.4, wc: WHITE, rc });
  box(m[0] + 1.5, m[1] + 1, [0.98, -0.17], 0.9, 0.9, z + h + 1.4, z + h + 3, plain(WHITE, TRIM));
}

export const sirene: Resort = {
  name: "sirene", zone: ZONES.sirene,
  decks: [
    { p: MAIN_DECK, z: 11.2 }, { p: OLY_DECK, z: 8.9 }, { p: SLIDE_DECK, z: 9.3 }, { p: OCTOPUS, z: 8.4 },
    ...SUITE_POOLS.map(p => ({ p, out: 2 })), { p: OVAL }, { p: CHEQUER },
  ],
  pools: [
    { p: POOL_W, rim: 0.9 }, { p: POOL_E, rim: 0.9 }, { p: OLYMPIC, rim: 0.9 }, { p: LANDING }, { p: OCTOPUS, c: C.AZURE, rim: 0.6 }, { p: disc(23621.8, 10567.3, 4.4, 24), c: C.AZURE },
    ...SUITE_POOLS.map(p => ({ p, c: C.POND, rim: 0.45, bathers: false })), { p: OVAL, c: C.AZURE, rim: 0.8 }, { p: CHEQUER, c: C.AZURE, rim: 0.7 },
    ...RILLS.flatMap(l => thick(l, 1.5, false).map(p => ({ p, c: C.AZURE, rim: 0.35, bathers: false }))),
    { p: rect([23665.5, 10455], [0.63, -0.78], 15, 4), c: C.POND, rim: 0.4, bathers: false },
  ],
  courts: [
    { kind: "tennis", at: [23539, 10653], u: WEST_U, l: 33, w: 15.6, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [23551, 10663.5], u: WEST_U, l: 33, w: 15.6, round: C.CLAY, inner: C.CLAY },
    { kind: "tennis", at: [23535, 10631.5], u: WEST_U, l: 30, w: 16, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [23615, 10702.5], u: [0.62, -0.78], l: 36, w: 19, round: C.CLAY, inner: C.CLAY },
    { kind: "tennis", at: [23834.5, 10636], u: EAST_U, l: 34, w: 16.5, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [23854.5, 10605], u: EAST_U, l: 34, w: 16.5, round: C.CLAY, inner: C.CLAY },
    { kind: "padel", at: [23872.5, 10580], u: [0.53, -0.85], round: C.HARD }, { kind: "padel", at: [23884, 10561.5], u: [0.53, -0.85], round: C.HARD },
    { kind: "volley", at: [23710, 10347.5], u: [0.87, 0.5], l: 17, w: 10 },
  ],
  fields: [
    // white parasols between the great pool and the walk
    { p: [[23744, 10611], [23762, 10610], [23771, 10627], [23764, 10637], [23748, 10636]], u: [0.9, -0.44], dx: 3.1, dy: 3.3, kind: "bare" },
    // the white loungers of the beach east of the pier, in pairs under the long frames
    { p: [[23789, 10398], [23800, 10391], [23846, 10418], [23838, 10434], [23810, 10419]], u: [0.87, 0.5], dx: 3.6, dy: 4.6, kind: "bare" },
    { p: [[23829, 10406], [23848, 10416], [23876, 10447], [23861, 10455], [23840, 10434]], u: [0.87, 0.5], dx: 3.8, dy: 4.6, kind: "bare" },
  ],
  rows: [
    // loungers round the olympic pool
    { l: [[23609, 10533], [23663, 10523.5]], side: -1, step: 4.4, kind: "bare" }, { l: [[23617, 10561.5], [23666, 10553]], side: 1, step: 4.6, kind: "bare" },
    { l: [[23607, 10537], [23611.5, 10561]], side: 1, step: 2.3, kind: "bare" }, { l: [[23664, 10527], [23668, 10550]], side: -1, step: 4, kind: "bare" },
    // by the slides' pool
    { l: [[23590, 10532], [23604, 10541]], side: 1, step: 3.4, kind: "bare" },
    // round the great pool: the island, the western terrace, the foot of the thatched restaurant
    { l: [[23727, 10658], [23734, 10652], [23735, 10645]], side: 1, step: 2.6 }, { l: [[23700, 10657], [23715, 10649]], side: -1, step: 2.8 }, { l: [[23739, 10637], [23757, 10635]], side: -1, step: 3 },
  ],
  lots: [{ l: [[23640, 10776], [23660, 10780]], full: 0.6 }, { l: [[23553, 10727], [23575, 10741]], full: 0.4 }],
  edges: [
    // the planted boundary to the eastern neighbour, the garden wall above the sand, the fence of the slides along the lane
    { l: [[23854, 10643], [23871, 10608], [23888, 10566], [23910, 10524]], kind: "hedge", h: 2.6, w: 2.2 },
    { l: BEACH.slice(1, 9), kind: "wall", h: 0.9, c: 0xe4dccb }, { l: BEACH.slice(9, 20), kind: "wall", h: 0.8, c: 0xe4dccb },
    { l: [[23558, 10583], [23569, 10558], [23580, 10545], [23592, 10527], [23598, 10507], [23610, 10488], [23614, 10464], [23604, 10441]], kind: "hedge", h: 1.6, w: 1.6 },
    { l: [[23596, 10515], [23602, 10530], [23616, 10529], [23617, 10515], [23603, 10511], [23596, 10515]], kind: "fence", h: 1.1, c: WHITE },
    { l: [[23600.5, 10578], [23606, 10560], [23601, 10549]], kind: "hedge", h: 0.9 },
    // the clipped hedges of the walks
    { l: [[23714, 10628], [23709, 10606], [23705, 10572]], kind: "hedge", h: 0.9 }, { l: [[23700, 10626], [23697, 10590], [23693, 10548]], kind: "hedge", h: 0.9 },
    { l: [[23838, 10643], [23866, 10590]], kind: "fence", h: 3 }, { l: [[23846, 10500], [23866, 10493], [23897, 10512]], kind: "hedge", h: 1.3 },
  ],
  palms: [
    // the avenue of the palm walk
    ...Array.from({ length: 26 }, (_, i): P => { const k = i >> 1, e = i % 2 ? 4.4 : -4.4, y = 10630 - k * 11.6; return [(y > 10600 ? 23705 + (y - 10600) * 0.34 : y > 10524 ? 23697 + (y - 10524) * 0.105 : 23697 - (10524 - y) * 0.27) + e, y]; }),
    // the three tall ones under the eastern wing, the courts' and villas'
    [23739, 10684], [23743.5, 10677], [23748, 10670], [23713, 10636], [23770, 10627], [23679, 10476], [23681, 10456], [23712, 10468], [23716, 10458],
    [23796, 10457], [23800, 10451], [23822, 10463], [23825, 10474], [23808, 10449], [23776, 10490], [23759, 10520], [23845, 10508], [23800, 10520],
    // tall palms before the beach restaurant and along the sand
    ...[[23862, 10467], [23868, 10460], [23875, 10456], [23884, 10478], [23889, 10470], [23896, 10483], [23902, 10472], [23908, 10490], [23913, 10479], [23919, 10494], [23879, 10488], [23894, 10491]] as P[],
  ],
  lamps: [
    [[23708, 10626], [23701, 10590], [23696, 10520], [23686, 10484]], [[23720, 10636], [23700, 10655]], [[23774, 10643], [23770, 10608]], [[23605, 10768], [23660, 10782], [23694, 10789]],
    [[23607, 10558], [23612, 10532], [23664, 10521], [23671, 10550], [23618, 10567]], [[23672, 10468], [23700, 10434], [23712, 10438]], [[23624, 10576], [23640, 10570], [23660, 10570], [23690, 10576]],
    [[23862, 10457], [23886, 10484], [23900, 10496]], [[23636, 10376], [23690, 10385], [23728, 10392]], [[23792, 10392], [23830, 10332]],
    [[23690, 10468], [23728, 10468], [23752, 10447], [23755, 10400]], [[23823, 10478], [23844, 10503], [23824, 10530], [23822, 10570]], [[23858, 10585], [23880, 10548], [23897, 10522]],
    [[23556, 10576], [23590, 10520], [23607, 10480]], [[23622, 10376], [23650, 10324]],
  ],
  tree: (x, y, r, k) => {
    if (inside(BEACH, x, y) || inside(MAIN_DECK, x, y) || inside(OLY_DECK, x, y) || inside(SLIDE_DECK, x, y)) return null;
    // the courts and the lawns of the suites
    if (PENS.some(p => inside(p, x, y)) || (x > 23822 && y > 10500 && y < 10645 && x < 23902)) return null;
    if (x > 23700 && x < 23713 && y > 10480 && y < 10630) return null;   // the walk itself: its palms are planted by hand
    if (y > 10730 || x < 23570 || (x < 23660 && y > 10655)) return k < 0.8 ? "pine" : "leaf";
    if (y < 10460) return k < 0.08 ? "palm" : k < 0.55 ? "pine" : "leaf";
    return k < 0.05 ? "palm" : k < 0.55 ? "pine" : r < 1.2 ? "bush" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.sirene), C.LAWN, o => o !== C.SEA && o !== C.ASPHALT && o !== C.LINE);
    paint(ccw(BEACH), C.SAND);
    for (const [l, w] of WALKS) way(l, w, C.KORDON);
    for (const [l, w] of DRIVES) way(l, w, C.PAVERS);
    way([[23600, 10768], [23630, 10778], [23662, 10784], [23686, 10791]], 4.5, C.TARMAC);
    // ---- the palace: its terraces, the forecourt inside the curved portico, the paving behind
    paint(ccw(MAIN_DECK), C.KORDON);
    paint(ccw([[23690, 10715], [23700, 10757], [23690, 10778], [23712, 10792], [23730, 10776], [23726, 10752], [23740, 10730], [23735, 10712]]), C.PAVERS);
    paint(ccw([[23752, 10644], [23772, 10622], [23797, 10644], [23808, 10664], [23800, 10678], [23786, 10662]]), C.PLAZA);   // the dining terrace beyond the eastern wing
    way([[23788, 10745], [23796, 10722], [23794, 10700], [23802, 10682]], 4, C.PAVERS);
    paint(ccw([[23806, 10700], [23824, 10668], [23842, 10650], [23826, 10650], [23814, 10668], [23802, 10690]]), C.PAVERS);
    // ---- the pools' decks
    paint(ccw(OLY_DECK), C.BRICKS); paint(ccw(SLIDE_DECK), C.BRICKS); paint(ccw(LANDING), C.PLAZA); ring(LANDING, 4, C.PLAZA);
    ring(OCTOPUS, 4.6, C.PAVE); ring(OVAL, 7, C.KORDON); ring(CHEQUER, 5, C.KORDON);
    // ---- the restaurants' patios by the walk, the terrace before the red house, its lawn and gravel
    paint(ccw([[23646, 10468], [23668, 10466], [23667, 10479], [23647, 10481]]), C.PAVE);
    paint(ccw([[23671, 10470], [23679, 10464], [23708, 10431], [23716, 10434], [23714, 10443], [23688, 10474]]), C.KORDON);
    paint(ccw([[23662, 10458], [23676, 10467], [23695, 10434], [23681, 10427]]), C.TERRACE);
    // ---- the suites: stone walks and lawns between the dark pools
    paint(ccw([[23796, 10643], [23812, 10648], [23870, 10557], [23901, 10520], [23890, 10494], [23846, 10500], [23822, 10578], [23770, 10590], [23768, 10612]]), C.LAWN);
    way([[23813, 10646], [23848, 10592], [23856, 10584], [23882, 10543], [23897, 10522], [23893, 10514]], 3, C.PLAZA); way([[23884, 10537], [23899, 10548]], 3, C.PLAZA);
    way([[23856, 10589], [23842, 10578], [23836, 10578]], 2.4, C.PLAZA); way([[23771, 10606], [23797, 10601], [23815, 10590], [23826, 10578], [23845, 10545], [23852, 10521], [23866, 10500]], 2.2, C.PLAZA);
    for (const p of SUITE_POOLS) ring(p, 1.2, C.PLAZA);
    // ---- the north: service yards
    paint(ccw([[23682, 10792], [23700, 10828], [23716, 10818], [23714, 10794]]), C.CONCRETE); paint(ccw([[23636, 10772], [23664, 10778], [23662, 10788], [23634, 10782]]), C.CONCRETE);
    // ---- the beach: boards to the pier, the paved court of the beach restaurant and its planting beds, boards over the sand
    way([[23768, 10405], [23786, 10401], [23799, 10380]], 2.8, C.WOOD);
    paint(ccw([[23862, 10458], [23874, 10474], [23888, 10490], [23899, 10478], [23884, 10456], [23872, 10447]]), C.PLAZA);
    for (const l of [[[23873, 10462], [23892, 10443]], [[23885, 10475], [23905, 10454]], [[23898, 10486], [23918, 10466]], [[23863, 10455], [23873, 10447]], [[23876, 10470], [23928, 10496]]] as P[][]) way(l, 1.5, C.WOOD);
    for (const l of [[[23860, 10468], [23871, 10484]], [[23866, 10463], [23877, 10479]]] as P[][]) way(l, 3.2, C.SOIL);
    // the mown panels of the lawns before the sand
    for (const p of [[[23690, 10378], [23712, 10380], [23722, 10396], [23699, 10400]], [[23716, 10381], [23744, 10397], [23734, 10412], [23712, 10398]]] as P[][]) ring(p, 1.1, C.KORDON);
    paint(ccw([[23624, 10378], [23632, 10376], [23642, 10352], [23633, 10348]]), C.KORDON);
  },

  shapes(s) {
    const { prism, box, turn, rod, spire, add, heightAt, canopy, slats, table, parasol, lounger, shade, tree, palm, bush, person, crowd, car, footbridge, slide, coil, playground } = s;
    const flat = (p: P[], h: number, rc: number, wc = WHITE, o = {}) => { const z = heightAt(...p[0]); prism(ccw(p), z - 2, z + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc, rc, ...o }); return z; };
    const hip = (p: P[], z: number, rc: number, slope: number, over = 0.6) => prism(offset(ccw(p), over), z, z + 0.25, { roof: Roof.HIP, slope, wc: WHITE, rc });
    /** A little turret on a roof: an eight-sided drum with a window, a steep red cap. */
    const turret = (q: P, z: number, r: number, h: number, wc = CREAM, rc = TILE) => { prism(disc(...q, r, 8), z - 3, z + h, { wall: Wall.PALACE, wc, rc, floor: h + 3 }); turn(...q, [[z + h, r * 1.22], [z + h + 0.25, r * 1.22], [z + h + r * 2.5, 0.12], [z + h + r * 2.5 + 1, 0.06]], rc); };
    /** A pair of white chimneys on a ridge. */
    const chimneys = (q: P, u: P, z: number) => { for (const e of [-0.8, 0.8]) { box(q[0] + u[0] * e, q[1] + u[1] * e, u, 0.9, 0.9, z - 1.6, z + 1.2, plain(WHITE, WHITE)); box(q[0] + u[0] * e, q[1] + u[1] * e, u, 1.1, 1.1, z + 1.2, z + 1.4, plain(TRIM, TILE)); } };

    // ---- the palace ------------------------------------------------------------------------------------------------------------------------
    const G = 11.2;
    /** A storied mass with arched windows, pale mouldings and, if `slope`, its tiled roof. */
    const house = (p: P[], h: number, slope: number, wc = WHITE, rc = TILE, seed = 7) => {
      prism(ccw(p), G - 3, G + h, { wall: Wall.PALACE, wc, rc: slope ? rc : 0xd9d2c4, floor: 3.2, seed });
      prism(offset(ccw(p), 0.3), G + h - 3.3, G + h - 3.05, plain(WHITE, WHITE));
      if (slope) hip(p, G + h, rc, slope, 0.8);
    };
    /** The arched loggias of a wing's long face: tall openings with round heads, a white slab and rail before each, floor over floor. `b`: just outside the wall; from floor `k0`. */
    const loggias = (f: (a: number, b: number) => P, u: P, a0: number, a1: number, k0: number, floors: number) => {
      for (let k = k0; k < floors; k++) for (let a = a0 + 2.2; a < a1 - 1.6; a += 4.1) {
        const z = G + k * 3.2, lit = hash(Math.round(a * 3), k, 141) < 0.66 ? (k % 2 ? 0xffc46a : 0xffd48a) : undefined, pane = plain(0x44535f, 0x44535f, { neon: lit });
        box(...f(a, -0.1), u, 2.5, 0.16, z + 0.3, z + 2.3, pane); box(...f(a, -0.1), u, 1.5, 0.16, z + 2.3, z + 2.75, pane);
        box(...f(a, -0.55), u, 3.1, 1, z + 0.1, z + 0.34, plain(WHITE, WHITE)); box(...f(a, -1), u, 3.1, 0.1, z + 0.34, z + 1.2, plain(WHITE, WHITE, { airy: k % 2 === 0 }));
      }
    };
    // the eastern wing: from the middle block down to the pool, its end stepping back in terraces
    { const u: P = [0.583, -0.813], f = frame([23740, 10696], u), n = left(u);
      house(span(f, 0, 41, 0, 26), 20.6, 0.4);
      loggias(f, u, 0, 41, 1, 6);
      for (const [b0, b1] of [[0, 9.5], [16.5, 26]]) {
        house(span(f, 41, 45, b0, b1), 17.4, 0); house(span(f, 45, 48, b0 + 0.8, b1 - 0.8), 14.2, 0);
        for (const [a, h] of [[43, 17.4], [46.6, 14.2]]) { hip(span(f, a - 1.6, a + 0.4, b0 + 0.4, b1 - 0.4), G + h + 1.1, TILE, 0.3, 0.5); for (const e of [b0 + 1, b1 - 1]) rod(f(a + 0.3, e), G + h, f(a + 0.3, e), G + h + 1.2, 0.1, WHITE); }
        // the stacks of balconies on the end, each floor under a strip of tiles
        for (let k = 1; k < 5; k++) { const c = f(48.4, (b0 + b1) / 2), z = G + k * 3.2; box(...c, n, b1 - b0 - 2.6, 1.3, z - 0.12, z + 0.16, plain(WHITE, WHITE)); box(c[0] + u[0] * 0.6, c[1] + u[1] * 0.6, n, b1 - b0 - 2.6, 0.1, z + 0.16, z + 1, plain(TRIM, TRIM, { airy: true })); }
      }
      house(span(f, 41, 43, 9.5, 16.5), 19, 0.3);
      for (const [a, b] of [[7, 4.5], [24, 4], [39, 4.5], [8, 21.5], [25, 22]] as P[]) turret(f(a, b), G + 22.4, 2.3, 1.4);
      for (const a of [9, 17, 26, 34]) chimneys(f(a, 13.6), u, G + 26.2);
    }
    // the western wing, and its low glazed hall under a pale roof with arched windows to the pool
    { const u: P = [0.564, 0.826], f = frame([23678, 10657], u);
      house(span(f, 6, 49, 0, 18.5), 19.6, 0.45);
      loggias(f, u, 6, 49, 2, 6);
      for (const [a0, h] of [[0, 14.4], [2.2, 17], [4.4, 19]]) { house(span(f, a0, a0 + 2.6, 0.5, 18), h - a0 * 0.05, 0); hip(span(f, a0 - 0.2, a0 + 1.4, 1, 17.5), G + h + 0.2, TILE, 0.34, 0.4); }
      house(span(f, 30, 40, 17, 23), 17.5, 0.5, WHITE, TILE, 9);
      for (const [a, b] of [[25, 4.5], [46, 15]] as P[]) turret(f(a, b), G + 21.6, 2.4, 1.4);
      for (const a of [12, 22, 34, 42]) chimneys(f(a, 9.4), u, G + 24.6);
    }
    { const annex: P[] = [[23675, 10662], [23700, 10694.5], [23705.8, 10685.5], [23687, 10657.5]], z = G;
      prism(ccw(annex), z - 2, z + 4.3, { wall: Wall.ARCHES, wc: WHITE, rc: 0xcfccc4, floor: 4.3 });
      prism(offset(ccw(annex), 0.4), z + 4.3, z + 4.55, plain(WHITE, 0xc9c6be));
      const u = unit(annex[3], annex[2]); for (let d = 3; d < 33; d += 4.6) { const q: P = [annex[3][0] + u[0] * d + u[1] * 0.2, annex[3][1] + u[1] * d - u[0] * 0.2]; box(...q, u, 2.8, 0.2, z + 0.4, z + 3.4, plain(0x2f6f86, 0x2f6f86, { neon: 0x7fd8e8 })); box(...q, u, 3.4, 0.3, z + 3.4, z + 3.8, plain(WHITE, WHITE)); }
      for (let d = 2; d < 33; d += 3.2) { const a: P = [annex[3][0] + u[0] * d, annex[3][1] + u[1] * d]; rod(a, z + 4.62, [a[0] - u[1] * 9.6, a[1] + u[0] * 9.6], z + 4.62, 0.09, 0xb9b6ae); } }
    // the block in the middle: three tall storeys of arches, a glass bay over the bridge, a dark pergola on its roof terrace, a barrel skylight behind
    { const front: P[] = [[23703, 10681.8], [23739.5, 10684.6], [23741, 10693], [23730, 10709], [23712, 10708], [23702, 10692]], z = G;
      prism(ccw(front), z - 2, z + 12.8, { wall: Wall.PALACE, wc: WHITE, rc: 0xd5cabb, floor: 4.2, seed: 11 });
      for (const h of [4.2, 8.4, 12.8]) box(23721, 10683.1, [0.997, 0.076], 33.4, 0.5, z + h - 0.15, z + h + 0.15, plain(WHITE, WHITE));
      // the great round-headed bays beside the glass one, three storeys of them in white frames
      for (const e of [-13.4, -10, -6.6, 6.6, 10, 13.4]) for (const [b, t] of [[0.3, 3.2], [4.7, 7.6], [9.1, 11.5]]) {
        const x = 23721 + e, y = 10682.95 + e * 0.076, dir: P = [0.997, 0.076];
        box(x, y, dir, 2.9, 0.14, z + b, z + t + 0.5, plain(WHITE, WHITE));
        box(x, y - 0.1, dir, 2.1, 0.14, z + b, z + t - 0.5, plain(0x46586a, 0x46586a, { neon: 0xffc46a })); box(x, y - 0.1, dir, 1.3, 0.14, z + t - 0.5, z + t, plain(0x46586a, 0x46586a, { neon: 0xffc46a }));
      }
      const bay = disc(23721.3, 10682.5, 3.6, 16).map(([x, y]): P => [x, Math.min(y, 10683.2)]);
      prism(ccw(bay), z, z + 12.6, { wall: Wall.GLASS, wc: 0x6fa7bd, rc: 0x7fb0c0, floor: 3 }); turn(23721.3, 10681.6, [[z + 12.6, 3.4], [z + 13, 3], [z + 14.2, 0.4]], 0x6f8c96);
      for (const x of [23710, 23714.5, 23728, 23732.5]) { const y = 10683 + (x - 23705) * 0.076; rod([x, y], z + 12.8, [x, y], z + 15.6, 0.12, DARK); rod([x, y + 7.5], z + 12.8, [x, y + 7.5], z + 15.6, 0.12, DARK); }
      for (let k = 0; k <= 4; k++) rod([23709, 10683.6 + k * 1.9], z + 15.6, [23734, 10685.5 + k * 1.9], z + 15.6, 0.1, DARK);
      for (let x = 23709; x <= 23734; x += 3.1) rod([x, 10683.6 + (x - 23709) * 0.076], z + 15.65, [x, 10691.2 + (x - 23709) * 0.076], z + 15.65, 0.09, DARK);
      prism(rect([23721, 10701], [0.997, 0.076], 24, 10), z + 12.8, z + 13.4, plain(CREAM, 0xc9c0b0));
      prism(rect([23721.5, 10707.5], [0.997, 0.076], 11, 8), z + 13.4, z + 14, { roof: Roof.VAULT, slope: 0.5, wc: 0xb9bcb4, rc: 0xaeb2aa }); }
    // the pastel gatehouse at the back with its arch, turrets and gables
    { house([[23705, 10712], [23736, 10714], [23735.5, 10725], [23705, 10723]], 19.5, 0.55, BLUSH, TILE, 13);
      box(23720.5, 10712.4, [0.998, 0.065], 9.5, 0.3, G + 13, G + 17.4, plain(0x5a4a52, 0x5a4a52, { neon: 0xffb46a })); box(23720.5, 10712.3, [0.998, 0.065], 6.5, 0.3, G + 17.4, G + 18.4, plain(0x5a4a52, 0x5a4a52));
      for (const [x, y, h, wc] of [[23712, 10711.5, 24, BLUSH], [23729, 10712.5, 24, 0xd9e2cf], [23706, 10720, 23, CREAM], [23737, 10720, 25, WHITE]] as [number, number, number, number][]) { prism(disc(x, y, 2.3, 8), G, G + h, { wall: Wall.PALACE, wc, rc: TILE, floor: 3.2 }); spire(x, y, G + h - 0.3, G + h, 2.3, wc, TILE, 3.1); }
      for (const [x, y, h] of [[23709, 10717, 22.5], [23716.5, 10719, 23.5], [23724.5, 10718, 22.8], [23733, 10719, 22]] as [number, number, number][]) { prism(rect([x, y], [1, 0.06], 4.6, 4.6), G + 19, G + h, { wall: Wall.PALACE, wc: CREAM, rc: TILE, floor: 3 }); prism(rect([x, y], [1, 0.06], 5.4, 5.4), G + h, G + h + 0.2, { roof: Roof.HIP, slope: 1.25, wc: WHITE, rc: TILE }); } }
    // the rear wings towards the road
    house([[23691, 10701], [23707, 10704], [23704, 10722], [23688, 10716]], 18.6, 0.5, CREAM, TILE, 15);
    house([[23735, 10711], [23752, 10716], [23746, 10733], [23729, 10728]], 19, 0.5, WHITE, TILE, 17);
    house([[23724, 10726], [23737, 10727], [23740, 10752], [23727, 10753]], 17.5, 0.5, WHITE, TILE, 19);
    for (const [x, y] of [[23699, 10712], [23741, 10722], [23744, 10711], [23695, 10704]]) turret([x, y], G + 22, 2, 1.2);
    for (const [x, y] of [[23731, 10734], [23734, 10746]]) chimneys([x, y], [0.2, 0.98], G + 21.6);
    for (const [x, y] of [[23691, 10720], [23697, 10727]]) { house(rect([x, y], [0.82, 0.57], 7, 7), 13, 0.9, CREAM, TILE, 21); }
    // the curved portico of the entrance, red tiles over columns, and the roof that joins it to the house
    { const out: P[] = [[23691, 10783], [23700, 10778], [23706, 10770], [23708.5, 10762], [23707, 10755], [23702, 10749], [23695, 10745], [23687.5, 10744]].map(([x, y]) => at(5.6, x, y));
      const inn: P[] = [[23690, 10775], [23696.5, 10770], [23700.5, 10762], [23700, 10757], [23696, 10753], [23691, 10751], [23688, 10751], [23687, 10751]].map(([x, y]) => at(5.6, x, y));
      const ring = ccw([...out, ...[...inn].reverse()]);
      prism(ring, G + 4.6, G + 5.2, plain(WHITE, WHITE)); prism(ring, G + 5.2, G + 5.45, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: TILE });
      for (const l of [out, inn]) walk(l, 4, 0.5, (x, y) => turn(x, y, [[G - 1, 0.45], [G + 4.6, 0.36]], WHITE));
      house([[23699, 10742], [23712, 10744], [23712, 10750], [23699, 10749]], 5, 0.35, CREAM);
      for (const [x, y] of [[23712, 10766], [23716, 10757], [23716, 10779]]) palm([x, y], 9); }
    // the long glazed restaurant round the eastern wing's end, a flat roof behind a red fascia, and the grey pavilion beside it
    { const p: P[] = [[23753.5, 10667], [23771.5, 10643], [23778.5, 10649.5], [23785.5, 10655.5], [23800.5, 10667.5], [23791.5, 10678], [23779, 10668], [23768, 10658]];
      prism(ccw(p), G - 3, G + 4.4, { wall: Wall.GLASS, wc: 0xd9d2c4, rc: 0x8f8c88, floor: 4.6 });
      for (const q of thick([...p.slice(0, 6)], 0.9, false)) prism(q, G + 3.6, G + 4.9, plain(TILE_D, TILE_D));
      prism(rect([23804, 10671], [0.8, -0.6], 11, 9), G - 2, G + 3.6, { wall: Wall.ARCHES, wc: CREAM, rc: 0x9a8068, floor: 3.6 }); hip(rect([23804, 10671], [0.8, -0.6], 11, 9), G + 3.6, 0x9a8068, 0.3);
      for (const [i, q] of ([[23777, 10638], [23782, 10643], [23788, 10648], [23794, 10655], [23783, 10634], [23790, 10639], [23796, 10646], [23801, 10655], [23776, 10630], [23803, 10662]] as P[]).entries()) { table(q, WHITE, i); if (i % 2) parasol([q[0] + 1.6, q[1] + 1], CREAM, 1.7); }
      slats([[23770, 10632], [23774, 10628], [23796, 10650], [23792, 10654]], 3, WHITE, 1.6); }
    // the pool bar's little red house, the thatched open restaurant south of the pool
    villa(s, rect([23710.5, 10643], [0.9, -0.3], 6.5, 5), 2.8, TILE_D, 31);
    thatched(s, [[23725.5, 10633.5], [23741, 10627.5], [23737, 10603], [23721, 10605]], 3.6, 33, 0, 0x8a7a68);
    // the bridge over the pool: a wooden deck between white lattice, a tall bent mast at each end, blue light at night
    { const a: P = [23720.6, 10681.5], b: P = [23724.2, 10643.5], u = unit(a, b), n = left(u);
      footbridge(a, b, 3.6, 0.9, 0xa9896c, WHITE);
      for (const e of [-2, 2]) { walk([a, b], 2.2, 1, (x, y, _dx, _dy, d) => { const t = d / lengthOf([a, b]), h = heightAt(x, y) + 0.45 + Math.sin(t * Math.PI) * 0.9; box(x + n[0] * e, y + n[1] * e, u, 2.2, 0.16, h - 0.4, h, plain(0x6f86b8, 0x6f86b8, { neon: 0x3a6cff })); });
        for (const [q, d] of [[a, 1], [b, -1]] as [P, number][]) { const w: P = [q[0] + u[0] * d * 6 + n[0] * e, q[1] + u[1] * d * 6 + n[1] * e], z = heightAt(...w); rod(w, z, [w[0] - u[0] * d * 1.2, w[1] - u[1] * d * 1.2], z + 6.4, 0.2, 0x5a6c9a); rod([w[0] - u[0] * d * 1.2, w[1] - u[1] * d * 1.2], z + 6.4, [w[0] + u[0] * d * 6, w[1] + u[1] * d * 6], z + 1.6, 0.07, WHITE); } } }
    // the island's big tree, the pool's rails and the night light under the water's edges
    tree([23733.5, 10660], 4.6, "leaf", 901, 8.6);
    // the lit water: a pale band inside the walls of the pools, turquoise light at night
    for (const [p, wide] of [[POOL_W, 2.4], [POOL_E, 2.8], [OLYMPIC, 1], [LANDING, 1.4]] as [P[], number][]) { const z = heightAt(...p[0]), q = offset(ccw(p), -wide / 2 - 0.3); for (const g of thick([...q, q[0]], wide, false)) prism(g, z - 0.2, z + 0.02, { roof: Roof.PLAIN, wc: 0x62cfe0, rc: 0x62cfe0, airy: true, neon: 0x14829e }); }
    // the underwater lamps: pale beams from the walls into the water, turquoise at night
    for (const [p, len] of [[POOL_E, 6], [POOL_W, 4], [OLYMPIC, 3]] as [P[], number][]) { const q = ccw(p); walk([...q, q[0]], len === 3 ? 6 : 4.4, 2, (x, y, dx, dy) => { const z = heightAt(x, y) + 0.05; add({ k: "limb", from: [x - dy * 0.6, y + dx * 0.6, z], to: [x - dy * len, y + dx * len, z], r0: 0.28, r1: 0.1, c: 0x74d3e6, neon: 0x6fe6ff }); }); }
    // closed parasols among the loungers of the pool terraces
    for (const [i, q] of ([[23746, 10615], [23752, 10613], [23758, 10612], [23762, 10618], [23756, 10621], [23750, 10623], [23754, 10629], [23760, 10627], [23764, 10633], [23757, 10635], [23750, 10632], [23609, 10541], [23610, 10549], [23612, 10557], [23622, 10531], [23636, 10529], [23650, 10526.5], [23628, 10561], [23644, 10558], [23658, 10555]] as P[]).entries()) { const z = heightAt(...q); turn(...q, [[z, 0.09], [z + 1, 0.09], [z + 1.05, 0.4], [z + 2.5, 0.12]], i < 11 ? CREAM : WHITE); }
    for (const [i, q] of ([[23701, 10650], [23708, 10646], [23752, 10633], [23764, 10640], [23772, 10632]] as P[]).entries()) shade(q, [0.3, 0.95], "round", CREAM, 910 + i);
    // warm lamps along the foot of the facades round the water
    for (const l of [[[23706, 10681], [23717, 10681.5]], [[23725, 10682.5], [23738, 10683.5]], [[23742, 10683], [23766, 10650]], [[23700, 10668], [23691, 10658]]] as P[][]) walk(l, 3, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 1.2, 0.3, heightAt(x, y), heightAt(x, y) + 0.3, plain(WHITE, WHITE, { neon: 0xffb860 })));

    // ---- the five court houses (their roofs' middles in the picture) -----------------------------------------------------------------------
    courtHouse(s, [23596, 10622], -0.17, 15, 16, 15.5, 41);
    courtHouse(s, [23665, 10606.5], -0.155, 15.6, 16, 15.5, 42);
    courtHouse(s, [23739, 10569], -0.15, 16.2, 16.3, 15.8, 43);
    courtHouse(s, [23800, 10551], -0.16, 12.6, 13, 13, 44);
    courtHouse(s, [23731.5, 10504], -0.16, 12.4, 13, 13, 45);
    for (const [x, y] of [[23597, 10616], [23663, 10600], [23669, 10604], [23737, 10564], [23742, 10559], [23803, 10547]]) tree([x, y], 3.6, "pine", Math.round(x + y), 8.5);

    // ---- the Bohemia suites: two floors at the back, one floor with wooden porches towards the sea --------------------------------------------
    suite(s, [[23802.8, 10632], [23808, 10635.5], [23810.5, 10632], [23812.8, 10638.7], [23849, 10588], [23836, 10581], [23831.5, 10587.5], [23828.5, 10586], [23825, 10591.5], [23827, 10593], [23820, 10603], [23817, 10601], [23813.5, 10606], [23815.5, 10608], [23809, 10617], [23806, 10615.5]], 7.6, 51);
    suite(s, [[23772, 10589.7], [23814, 10580], [23817, 10591], [23806, 10594], [23805.5, 10597], [23796, 10599], [23795, 10596.5], [23786, 10598.5], [23785.5, 10602], [23776, 10604]], 7.2, 52);
    suite(s, [[23773, 10612.7], [23794, 10608.7], [23796.8, 10622.7], [23784, 10626], [23782.5, 10621], [23779, 10621.7], [23778, 10617], [23774, 10618]], 7.2, 53);
    suite(s, [[23855.5, 10549.5], [23867.8, 10557], [23850.8, 10583.2], [23838.8, 10575.6], [23842.5, 10570], [23844.8, 10571.4], [23849, 10565], [23846.8, 10563.5]], 4.4, 54);
    suite(s, [[23852.8, 10522], [23879.8, 10538.2], [23871.6, 10550], [23866, 10546.6], [23864, 10549], [23856, 10544.2], [23857.5, 10541.5], [23845, 10534]], 4.4, 55);
    suite(s, [[23864.5, 10505.8], [23890.2, 10521.8], [23881.8, 10532.8], [23857, 10517.8]], 4.4, 56);
    // the hatches and sunken patios seen on the low blocks' roofs
    for (const [x, y, l, w, h] of [[23848.5, 10574.5, 4, 2.6, 4.4], [23856.5, 10562.5, 4, 2.6, 4.4], [23853, 10533.5, 4, 2.4, 4.4], [23866, 10541, 4, 2.4, 4.4], [23870.5, 10521, 9, 4.5, 4.4], [23806, 10612, 2.6, 1.8, 7.6], [23820, 10592, 2.6, 1.8, 7.6]]) { const z = heightAt(x, y), u: P = y > 10545 ? [0.55, -0.835] : [0.854, 0.52]; box(x, y, u, l, w, z + h, z + h + 0.1, plain(0x5d6468, 0x6d7478)); }
    pergolas(s, [23839.5, 10574.5], [23855.8, 10549.5], 540);
    pergolas(s, [23853.5, 10521.7], [23879.5, 10537.2], 550);
    pergolas(s, [23865, 10505.2], [23890.5, 10521.2], 560);
    pergolas(s, [23806, 10627], [23834, 10584], 510);
    // balconies of the upper floor over the porches of the long block
    { const a: P = [23806, 10627], b: P = [23834, 10584], u = unit(a, b); for (let d = 3; d < 50; d += 5.1) { const q: P = [a[0] + u[0] * d, a[1] + u[1] * d], z = heightAt(...q); box(...q, u, 3.6, 1.6, z + 3.9, z + 4.2, plain(WHITE, 0xbf9a6c)); box(q[0] + u[1] * 0.8, q[1] - u[0] * 0.8, u, 3.6, 0.1, z + 4.2, z + 5.1, plain(0xbfd8de, WHITE, { airy: true })); } }
    // loungers in the water, the thatched hut of the courts
    { const q: P = [23893, 10551.5], z = heightAt(...q), p = rect(q, [0.83, 0.55], 9.5, 6); prism(p, z - 1, z + 2.6, { wall: Wall.PLAIN, wc: WOODEN, rc: WOODEN }); prism(offset(p, 0.8), z + 2.6, z + 3, { roof: Roof.HIP, slope: 0.45, wc: THATCH, rc: 0xb99a68 }); }
    for (const [x, y] of [[23866, 10574], [23874, 10560], [23862, 10566]]) bush(x, y, 0.9, Math.round(x));

    // ---- the olympic pool: lane lines, blocks, the little round pool with its rainbow ----------------------------------------------------------
    { const z = heightAt(23637, 10543), mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let k = 1; k < 10; k++) { const a = mix(OLYMPIC[0], OLYMPIC[3], k / 10), b = mix(OLYMPIC[1], OLYMPIC[2], k / 10), u = unit(a, b), l = lengthOf([a, b]); box(...mix(a, b, 0.5), u, l - 4, 0.3, z - 0.3, z + 0.09, plain(0x1f5f9a, 0x1f5f9a)); }
      for (let k = 0; k < 10; k++) box(...mix(mix(OLYMPIC[0], OLYMPIC[3], (k + 0.5) / 10), [23609.5, 10547], 0.3), [0.98, -0.17], 0.8, 0.7, z, z + 0.6, plain(WHITE, 0x3a78b8)); }
    for (const [i, c] of [0xd8423a, 0xf0b23c, 0x4f9a4f, 0x2f6fae].entries()) { const z = heightAt(23616, 10569), r = 2.2 - i * 0.34; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI, b = ((k + 1) / 8) * Math.PI; rod([23616.6, 10569 + Math.cos(a) * r], z + Math.sin(a) * r, [23616.6, 10569 + Math.cos(b) * r], z + Math.sin(b) * r, 0.18, c); } }
    // the slide tower: a steel frame with its platform, the wide yellow chute, the red and orange racers, the blue looping pipe and the teal coil
    { const c: P = [23570.5, 10567], z = heightAt(...c), u: P = [0.72, -0.69], f = frame(c, u);
      for (const a of [-3.5, 0, 3.5]) for (const b of [-4, 4]) rod(f(a, b), z, f(a, b), z + 10, 0.2, 0x5f86b0);
      for (const h of [3.4, 6.8]) for (const b of [-4, 4]) { rod(f(-3.5, b), z + h, f(3.5, b), z + h, 0.12, 0x5f86b0); rod(f(-3.5, b), z + h - 3.4, f(3.5, b), z + h, 0.1, 0x5f86b0); }
      prism(span(f, -4, 4, -4.5, 4.5), z + 10, z + 10.3, plain(0x8fa9c0, 0xc9d6de));
      for (const a of [-4, 4]) for (const b of [-4.5, 4.5]) rod(f(a, b), z + 10.3, f(a, b), z + 11.4, 0.08, 0x2f6fae);
      parasol(f(-2, 2), WHITE, 1.2); for (let k = 0; k < 5; k++) add({ k: "limb", from: [...f(-3 + k * 1.4, -3), z + 10.45], to: [...f(-2.4 + k * 1.4, -3), z + 10.45], r0: 0.5, r1: 0.5, c: 0xe0508a });
      slide([[23572, 10566, 9.6], [23574.5, 10561, 7.6], [23576, 10554, 4], [23578, 10548.5, 1.6], [23582, 10545.5, 0.5], [23585, 10545, 0.5]], 0xf2d63c, 3.2);
      slide([[23573.5, 10570, 9.6], [23578, 10565, 7.4], [23583, 10558, 4.2], [23588, 10551, 1.4], [23591, 10547.5, 0.4]], 0xd8362e, 1.5);
      slide([[23575, 10571.5, 9.6], [23580, 10566.5, 7.4], [23585, 10559.5, 4.2], [23590, 10552.5, 1.4], [23593, 10549, 0.4]], 0xf07a28, 1.5);
      slide([[23574, 10572, 10], ...coil([23584.5, 10567.5], 3.8, 120, -1.25, 9, 5.5), [23587, 10560, 3.6], [23591, 10553, 1.4], [23594.5, 10546.5, 0.4]], 0x2f7fd0, 1.6, true);
      slide([[23570, 10563, 9.8], ...coil([23575.5, 10557.5], 3.6, 110, 1.4, 8.6, 2.4), [23581, 10551, 1], [23585, 10548, 0.4]], 0x35b0a8, 1.4, true); }
    // the octopus, the spotted mushroom, a toy slide, the playground beside them
    { const c: P = [23603, 10521.5], z = heightAt(...c), BLUE = 0x2f6fd0;
      turn(...c, [[z, 1.3], [z + 1.3, 1.6], [z + 2.4, 1.3], [z + 3, 0.4]], BLUE);
      for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3, e: P = [c[0] + Math.cos(a) * 3.4, c[1] + Math.sin(a) * 3.4]; add({ k: "limb", from: [...c, z + 1.3], to: [...e, z + 0.15], r0: 0.55, r1: 0.18, c: k % 2 ? BLUE : 0x3f8fe0 }); }
      for (const e of [-0.5, 0.5]) box(c[0] + e, c[1] - 1.55, [1, 0], 0.45, 0.1, z + 1.7, z + 2.2, plain(WHITE, WHITE));
      const m: P = [23610, 10523]; turn(...m, [[z, 0.22], [z + 2.8, 0.2]], WHITE); turn(...m, [[z + 2.6, 1.5], [z + 3.1, 1.35], [z + 3.7, 0.2]], WHITE); for (let k = 0; k < 6; k++) box(m[0] + Math.cos(k) * 0.9, m[1] + Math.sin(k) * 0.9, [1, 0], 0.35, 0.35, z + 3.3, z + 3.45, plain(0xd8362e, 0xd8362e));
      slide([[23612, 10516, 2], [23610.5, 10519, 0.9], [23609.5, 10521, 0.3]], 0x2f6fd0, 1.1); box(23612.4, 10515.6, [1, 0], 1.3, 1, z, z + 1.8, plain(0xf2d63c, 0xf2d63c)); }
    villa(s, rect([23608, 10507], [0.98, -0.17], 11, 8), 3, TILE_D, 57);
    playground([23595, 10494], 7, 58); playground([23602, 10484], 5, 59);
    { const z = heightAt(23588, 10508); rod([23588, 10508], z, [23588, 10508], z + 5.4, 0.14, WHITE); prism(ccw([[23582, 10513], [23594, 10509], [23587, 10501]]), z + 3.4, z + 3.6, { roof: Roof.TENT, slope: 0.3, wc: WHITE, rc: WHITE }); }
    // ---- the restaurant of eight-sided roofs south of the olympic pool, its turrets and terrace
    { const z = 8.2, H = 7.4, mass = (q: P, r: number, h: number, slope: number) => { const p = disc(...q, r, 8); prism(p, z - 2.5, z + h, { wall: Wall.PALACE, wc: WHITE, rc: TILE_D, floor: h / 2 }); hip(p, z + h, TILE_D, slope, 0.7); turn(...q, [[z + h + r * slope, 0.35], [z + h + r * slope + 1.2, 0.1]], CREAM); };
      mass(at(H, 633.5 + 23000, 10504), 8.4, H, 0.52); mass(at(H, 23652.3, 10515.5), 8.2, H, 0.52); mass(at(H, 23663.5, 10499.5), 8.2, H, 0.52); mass(at(H, 23645.5, 10487.5), 8.2, H, 0.52); mass(at(H, 23649.5, 10501.5), 6.5, H + 1.6, 0.6);
      for (const [q, r, h] of [[at(H, 23636.5, 10514.5), 3.3, 8.4], [at(H, 23634.5, 10490), 3.3, 8.4], [at(H, 23661, 10510), 3, 8.8]] as [P, number, number][]) turret(q, z + h, r, 0.8, WHITE, TILE_D);
      // the terrace over the arches, its little pillared pavilion, the lower wing to the walk
      const terr = down(4, [23650, 10481], [23664, 10478], [23666, 10492], [23652, 10494]); prism(terr, z - 2, z + 4, { wall: Wall.ARCHES, wc: WHITE, rc: 0x8a7a74, floor: 4 });
      walk([terr[0], terr[1], terr[2]], 1.6, 0.4, (x, y) => rod([x, y], z + 4, [x, y], z + 5, 0.09, WHITE));
      for (const [i, q] of ([[23652, 10475], [23655, 10473.5], [23662, 10475], [23663, 10480]] as P[]).entries()) box(...q, [1, 0], 1, 1, z + 4, z + 4.7, plain(0x5b4a44, i % 2 ? WHITE : 0x6d5a48));
      const pav = at(H, 23655.5, 10486.5); for (const q of disc(...pav, 2.6, 8)) rod(q, z + 4, q, z + 7, 0.2, WHITE); turn(...pav, [[z + 7, 3.5], [z + 7.3, 3.4], [z + 9.8, 0.15], [z + 10.8, 0.06]], TILE_D);
      const wing = down(5, [23655, 10495], [23672, 10494], [23672, 10520], [23657, 10521]); prism(wing, z - 2, z + 5, { wall: Wall.ARCHES, wc: WHITE, rc: TILE_D, floor: 5 }); hip(wing, z + 5, TILE_D, 0.28);
      box(...at(4, 23646, 10478), [0.98, -0.17], 1.6, 0.2, z + 1, z + 4, plain(0x2f7fb0, 0x2f7fb0, { neon: 0x6fd0ff }));
      for (const [i, q] of ([[23652, 10470], [23656, 10470], [23660, 10469], [23664, 10468], [23654, 10466], [23658, 10466]] as P[]).entries()) table(q, WHITE, i, 0x3a5a7a); }
    // the two long white pavilions with red roofs along the walk
    villa(s, rect(at(4.2, 23683.8, 10493), [0.17, 0.985], 22, 7.6), 4.2, TILE_D, 61);
    villa(s, rect(at(4.2, 23685.2, 10509), [0.17, 0.985], 9, 10.5), 4.2, TILE_D, 62);
    // the bar's four little grey roofs and its fan of pergolas
    for (const [i, [x, y]] of ([[23675.5, 10530.5], [23681.5, 10533], [23676, 10523.5], [23683, 10525]] as P[]).entries()) { const q = at(3, x, y); for (const p of rect(q, [0.98, -0.17], 3, 3.6)) rod(p, heightAt(...p), p, heightAt(...q) + 2.8, 0.13, 0x7a5a3c); prism(rect(q, [0.98, -0.17], 3.8, 4.6), heightAt(...q) + 2.8, heightAt(...q) + 3, { roof: Roof.HIP, slope: 0.35, wc: 0x8d7a66, rc: i % 2 ? 0x8d8478 : 0x9a8a74 }); }
    slats([[23687, 10536], [23695, 10534], [23697, 10545], [23689, 10547]], 3, 0xcdbfa4, 1.3);
    for (const [i, q] of ([[23688, 10531], [23692, 10530], [23688, 10527], [23679, 10537], [23671, 10528]] as P[]).entries()) table(q, WHITE, i);

    // ---- the garden villas near the sea ------------------------------------------------------------------------------------------------------
    // the big red house with its dining terrace, and the courtyard house with its white chequered awnings
    { const main = down(7.4, [23685, 10462], [23701.5, 10473], [23704.5, 10468.5], [23712, 10467], [23716.5, 10450], [23699, 10440]); villa(s, main, 7.4, TILE_D, 71);
      for (const [i, q] of ([[23681, 10455], [23684, 10450], [23687, 10445], [23690, 10440], [23693, 10435], [23677, 10458], [23680, 10452], [23683, 10446], [23687, 10439], [23696, 10430], [23699, 10433], [23694, 10427], [23671, 10462], [23674, 10466]] as P[]).entries()) table(q, i % 3 ? WHITE : CREAM, i, 0x8a5a40); }
    { const outer: P[] = [[23714.7, 10439], [23736.7, 10447.5], [23748, 10430], [23728.7, 10418]], inner: P[] = [[23722.5, 10437], [23734, 10441], [23739.5, 10432], [23728.5, 10426]];
      for (let i = 0; i < 4; i++) villa(s, down(4.4, outer[i], outer[(i + 1) % 4], inner[(i + 1) % 4], inner[i]), 4.4, TILE_D, 72 + i);
      const z = flat(down(0.4, ...inner), 0.4, 0xc9bfb0, CREAM); box(...at(0.4, 23732, 10432.5), [0.87, 0.5], 3.4, 3.4, z + 0.4, z + 2.6, plain(DARK, 0x46586a));
      /** A white awning with a chequer of dark squares. */
      const chequer = (p: P[], h: number) => { const z = heightAt(...p[0]), q = ccw(p); for (const c of q) rod(c, z - 0.2, c, z + h, 0.1, WHITE); prism(q, z + h, z + h + 0.15, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe9e2d4 }); const xs = q.map(v => v[0]), ys = q.map(v => v[1]); for (let y = Math.min(...ys), j = 0; y < Math.max(...ys); y += 0.9, j++) for (let x = Math.min(...xs) + (j % 2) * 0.9; x < Math.max(...xs); x += 1.8) if (inside(offset(q, -0.5), x, y)) box(x, y, [0.87, 0.5], 0.75, 0.75, z + h + 0.1, z + h + 0.2, plain(0xbfae98, 0xbfae98)); };
      chequer(down(3, [23710.5, 10434], [23714.7, 10439], [23728.7, 10418.5], [23724, 10415]), 3); chequer(down(3, [23728.7, 10418.5], [23748, 10430.5], [23753.5, 10421], [23737, 10408], [23727, 10408], [23723, 10414]), 3);
      chequer(down(3, [23700.3, 10421], [23708, 10426], [23712, 10419], [23704, 10413.5]), 3);
      chequer(down(3, [23746, 10420], [23750, 10423], [23754, 10419], [23750, 10415.5]), 3.2); }
    // the white tent and the small red pyramid-roofed house before the lily pond; the white dome by the lawn
    { const t = down(4, [23665.5, 10439], [23674.5, 10446], [23681.5, 10434.5], [23672.5, 10429.5]), z = heightAt(...t[0]); for (const q of t) rod(q, z, q, z + 3.4, 0.14, WHITE); prism(t, z + 3.2, z + 3.45, { roof: Roof.TENT, slope: 0.34, wc: WHITE, rc: WHITE }); }
    villa(s, down(3.6, [23652.5, 10437], [23660.5, 10442.5], [23670, 10431.5], [23662, 10424.5]), 3.6, TILE_D, 76);
    { const q = at(5, 23689.3, 10406.5), z = heightAt(...q); for (const p of disc(...q, 4, 8)) rod(p, z, p, z + 2.6, 0.16, WHITE); turn(...q, [[z + 2.6, 4.3], [z + 3.6, 4.1], [z + 5, 3.2], [z + 6, 1.8], [z + 6.4, 0.3]], 0xfdfcf8); villa(s, down(3, [23688.5, 10401], [23693, 10404], [23696, 10399], [23691.5, 10396]), 3, TILE_D, 77); }
    // the dark-roofed house among the trees, the red villas with their pools
    villa(s, down(5, [23764.5, 10486], [23776, 10485], [23773.5, 10478], [23773, 10462], [23760.5, 10459], [23762, 10472]), 5, 0x7a5c56, 81);
    villa(s, down(6.6, [23788, 10499], [23807, 10496.5], [23807.5, 10491], [23796, 10490], [23796, 10483], [23786, 10483]), 6.6, TILE_D, 82);
    villa(s, down(7, [23796, 10491], [23809.5, 10489], [23808, 10475.5], [23794, 10478]), 7, TILE_D, 83);
    villa(s, down(5.8, [23805, 10508], [23814, 10515.5], [23823, 10515], [23834.5, 10511], [23831, 10496], [23819, 10497.5], [23816, 10503]), 5.8, TILE_C, 84);
    for (const [i, q] of ([[23806, 10473], [23806.5, 10466], [23808.5, 10460], [23822, 10470], [23821, 10477], [23815, 10479], [23774, 10509], [23785, 10512]] as P[]).entries()) lounger(q, unit(q, i < 6 ? [23814, 10469] : [23781, 10505]), WHITE);
    for (const q of [[23824, 10461], [23790, 10508]] as P[]) parasol(q, WHITE, 1.8);
    // the chequered tiles of the round pool
    for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = 23781 + (i + j) * 0.72, y = 10505.5 + (j - i) * 0.72; if ((i + j) % 2 === 0 && Math.hypot(x - 23781, y - 10505.5) < 5) { const z = heightAt(x, y); box(x, y, [0.707, 0.707], 0.95, 0.95, z - 0.2, z + 0.03, plain(0x2a6f86, 0x2a6f86)); } }

    // ---- the tan-roofed hall on the western side, its wedge of flat roof and the netted garden before it -----------------------------------
    { const hall = down(8, [23592.5, 10423], [23623, 10440.5], [23634, 10424.6], [23603.5, 10407]), z = heightAt(...hall[0]);
      prism(hall, z - 2, z + 8, { wall: Wall.PALACE, wc: CREAM, rc: TAN, floor: 4 }); hip(hall, z + 8, TAN, 0.34, 1);
      for (const [x, y] of [[23612, 10419], [23619, 10423], [23605, 10421]]) box(x, y, [0.87, 0.5], 1, 1, z + 10.4, z + 12, plain(CREAM, DARK));
      flat(down(4.5, [23587, 10426], [23596, 10446.7], [23615.5, 10445.4]), 4.5, 0xa9a49a, CREAM);
      const porch = down(3.4, [23603.5, 10407], [23634, 10424.6], [23637, 10420], [23607, 10402]); canopy(porch, 3.2, 0xcbb89a, { roof: Roof.PLAIN }, CREAM);
      slats(down(2.6, [23609, 10400], [23630, 10413], [23637, 10404], [23616, 10392]), 2.6, 0x8a9a88, 0.9);
      flat(down(1.4, [23621, 10391], [23640, 10403], [23642, 10400], [23623, 10388]), 1.4, WHITE); }

    // ---- the west: the lodge with the glass pyramid, the white kiosks, the long grey vaulted hall ---------------------------------------------
    // four wings round a hall under a glass pyramid, a little pavilion at each corner
    { const u: P = [0.85, 0.53], q = at(6.4, 23520, 10711), f = frame(q, u), z = heightAt(...q);
      for (const [i, p] of [span(f, -15, 15, 5, 11), span(f, -15, 15, -11, -5), span(f, -14, -6, -5, 5), span(f, 6, 14, -5, 5)].entries()) villa(s, p, 6.4, TILE_C, 86 + i);
      for (const [i, [a, b]] of [[-14, 9], [13, 10], [-9, -11], [14, -9]].entries()) villa(s, rect(f(a, b), u, 7.6, 7.6), 7.4, TILE_C, 90 + i);
      prism(rect(q, u, 12, 10), z - 1, z + 6.6, { wall: Wall.PALACE, wc: CREAM, rc: 0x9aa4ac, floor: 3.3 }); prism(rect(q, u, 10, 8.6), z + 6.6, z + 6.9, { roof: Roof.PYRAMID, slope: 0.75, wc: 0x9fb4c4, rc: 0x8fb0c8 }); }
    flat(down(3.4, [23551, 10713], [23559, 10719], [23564, 10711], [23562, 10708], [23564, 10705], [23556, 10699]), 3.4, 0xf4f2ec);
    { const outer: P[] = [[23583, 10741], [23579, 10731], [23574, 10719], [23569, 10707]], inner: P[] = [[23601.5, 10739], [23598.5, 10726], [23593, 10710], [23583, 10694]], z = heightAt(23585, 10713);
      for (let i = 0; i < 3; i++) { const q = down(6, outer[i], outer[i + 1], inner[i + 1], inner[i]); prism(q, z - 3, z + 6, { wall: Wall.RIBBON, wc: 0xe9e7e0, rc: 0x8a8f96, floor: 3 }); prism(offset(q, 0.3), z + 6, z + 7, { roof: Roof.VAULT, slope: 0.3, wc: 0x9aa0a8, rc: i === 1 ? 0x848a92 : 0x969ca4 }); }
      const w = at(6, 23574, 10699); box(...w, [0.77, -0.64], 3.4, 3.4, z, z + 8, plain(WHITE, 0xe9e7e0)); }
    for (const [x, y, l, w, c] of [[23521, 10672, 7, 6, 0xf4f2ec], [23509, 10662, 9, 5, 0xb9ac98], [23507, 10530, 0, 0, 0], [23531, 10612, 12, 4, 0xa9a298]] as number[][]) if (l) flat(rect([x, y], [0.65, -0.76], l, w), 2.8, c);
    // the red-roofed cluster round its court, and the cottages at the western edge
    for (const [i, p] of [[[23561, 10494], [23579, 10498], [23581, 10490], [23563, 10486]], [[23559.5, 10486], [23567, 10488], [23569, 10467], [23561, 10469]], [[23577, 10490], [23587, 10489], [23587.5, 10476], [23578, 10476]], [[23569, 10475], [23583, 10475], [23583.5, 10462], [23570, 10463]]].entries()) { const q = down(6, ...(p as P[])); villa(s, q, 6, TILE_D, 91 + i); }
    for (const [x, y] of [[23565, 10493], [23572, 10495], [23578, 10494], [23574, 10468], [23580, 10468]]) turret(at(6, x, y), heightAt(x, y) + 7, 1.6, 0.6, WHITE, TILE_D);
    villa(s, down(5, [23528, 10546], [23543, 10541], [23541, 10533], [23527, 10535]), 5, TILE_D, 96);
    villa(s, down(4, [23524, 10530], [23531, 10530], [23531, 10520], [23525, 10520]), 4, TILE_D, 97);
    slats([[23546, 10494], [23566, 10505], [23569, 10501], [23549, 10490]], 2.8, WHITE, 1.2);   // the white pergola by the cottages' lane
    // ---- the north: service halls with pale metal roofs, trucks in the yard, cars under the trees
    for (const [p, h, rc] of [[[[23685.5, 10814], [23704, 10820], [23711, 10797], [23693, 10793]], 6, 0xf2eee6], [[[23682.5, 10808], [23687.5, 10809.5], [23692, 10796], [23687, 10794.5]], 3.4, 0xe9e7e2], [[[23681, 10819], [23693, 10826], [23696, 10821], [23684, 10814]], 3, 0xf4f2ee], [[[23652, 10800], [23672, 10816], [23679, 10807], [23660, 10793]], 5, 0xf2f0ea]] as [P[], number, number][]) { const z = heightAt(...p[0]), q = ccw(p); prism(q, z - 2, z + h, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xd9d6cc, rc }); }
    for (const [i, [x, y]] of ([[23641, 10784], [23647, 10785.5], [23653, 10787], [23708, 10800], [23707, 10808]] as P[]).entries()) car(x, y, i < 3 ? [0.98, 0.2] : [0.3, -0.95], 880 + i);
    flat(rect([23728, 10778], [0.9, -0.42], 13, 5), 2.6, 0xe9e7e2); flat(rect([23731, 10770], [0.9, -0.42], 9, 6), 3, 0x8a8f94);

    // ---- the beach ----------------------------------------------------------------------------------------------------------------------------
    // the great white tent of the beach theatre, three peaks and a tall mast, the red-roofed house behind it
    { const t = down(4.6, [23600, 10350], [23611, 10360], [23621.5, 10372], [23634.5, 10370], [23636, 10361], [23630, 10358], [23636.5, 10343], [23622, 10336.5], [23608, 10339], [23600, 10346]), z = heightAt(...at(4.6, 23618, 10352));
      walk([...t, t[0]], 4.2, 0, (x, y) => rod([x, y], heightAt(x, y) - 0.2, [x, y], z + 4.4, 0.12, WHITE));
      prism(t, z + 4.4, z + 4.65, { roof: Roof.TENT, slope: 0.3, wc: WHITE, rc: 0xfdfcf8 });
      for (const [x, y, h, r] of [[23607, 10353, 12, 3.8], [23616, 10351, 12, 3.8], [23624.5, 10350, 12, 3.8], [23621, 10370, 16, 4.4]]) { const q = at(6, x, y); turn(...q, [[z + 5.4, r], [z + 7.4, r * 0.45], [z + h - 1.6, 0.4], [z + h, 0.1]], 0xf4f2ec); rod(q, z + h, q, z + h + 1.6, 0.1, DARK); }
      villa(s, down(4, [23615.5, 10378], [23627, 10376], [23627, 10369], [23616, 10369]), 4, TILE_D, 98); }
    // the dark-roofed boat house and the little kiosk
    villa(s, down(3.4, [23652, 10346], [23665.5, 10358.5], [23669.5, 10353.5], [23656, 10341]), 3.4, 0x6a5c58, 99);
    { const q = at(3, 23655.5, 10327), z = heightAt(...q); box(...q, [0.55, -0.83], 6, 5, z, z + 2.8, plain(WHITE, WHITE)); prism(rect(q, [0.55, -0.83], 6.6, 5.6), z + 2.8, z + 3, { roof: Roof.HIP, slope: 0.3, wc: 0x55505a, rc: 0x5d5862 }); }
    // white square sunshades of the western beach, the dark blue shade roofs of the neighbour's rows that cross the line
    for (const [i, q] of ([[23666, 10331], [23671, 10334], [23668, 10322], [23673, 10325.5], [23678, 10328.5], [23684.5, 10337.5], [23686.5, 10333.5], [23684, 10328]] as P[]).entries()) shade(at(2, ...q), [0.5, -0.87], "square", WHITE, 920 + i);
    for (const [a, b] of [[[23636.5, 10314], [23648, 10319.5]], [[23639.5, 10310], [23651, 10315.5]], [[23640, 10306], [23653, 10312]], [[23633, 10303.5], [23637.5, 10305.5]]] as [P, P][]) { const u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.6], z = heightAt(...m), l = lengthOf([a, b]); for (const e of [-l / 2 + 0.4, 0, l / 2 - 0.4]) { const q: P = [m[0] + u[0] * e, m[1] + u[1] * e]; rod(q, z, q, z + 2.3, 0.09, WHITE); } box(...m, u, l, 2.3, z + 2.3, z + 2.5, plain(0x23395f, 0x2b446e)); box(...m, u, l, 0.4, z + 2.5, z + 2.56, plain(0x3f5a88, 0x4f6a98)); lounger([m[0] - u[1] * -0.6, m[1] - 2], [0.45, -0.89], WHITE); }
    // the lifeguard's chair, the upturned white boat, the volleyball posts stand by themselves
    { const q: P = at(2, 23697, 10332), z = heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.4, 0.11, WHITE); box(...q, [1, 0], 1.6, 1.6, z + 2.4, z + 2.6, plain(WHITE, WHITE)); box(...q, [1, 0], 1.9, 1.9, z + 3.9, z + 4.1, plain(0xd8362e, 0xd8362e)); for (const e of [-0.7, 0.7]) rod([q[0] + e, q[1]], z + 2.6, [q[0] + e, q[1]], z + 3.9, 0.07, WHITE); }
    add({ k: "limb", from: [23696, 10358, heightAt(23696, 10358) + 0.5], to: [23697.5, 10354, heightAt(23697, 10354) + 0.5], r0: 0.9, r1: 0.7, c: 0xf4f4f0 });
    // the fifteen cabanas east of the volleyball court: black reed roofs behind, straw ones in front
    for (const [x, y] of [[23730, 10370], [23736.5, 10374], [23743, 10377.5], [23750, 10381.5], [23756.5, 10385.5], [23763.5, 10389], [23770, 10393], [23777, 10396.5]]) beachCabana(s, at(3, x, y), false);
    for (const [x, y] of [[23739, 10361], [23746, 10365], [23752.5, 10369], [23759.5, 10372.5], [23766.5, 10376.5], [23773, 10380], [23779.5, 10383.5]]) beachCabana(s, at(3, x, y), true);
    for (const l of [[[23731, 10364], [23779, 10391]], [[23741, 10356], [23783, 10379]]] as P[][]) walk(l, 1.6, 0.8, (x, y, dx, dy) => box(x, y - 1.2, [dx, dy], 1.62, 1.2, heightAt(x, y - 1.2) - 0.3, heightAt(x, y - 1.2) + 0.12, plain(0x8a6a48, 0xa9825a)));
    // the white frames over the sunshades east of the pier
    for (const [a, b] of [[[23790, 10397], [23845, 10429]], [[23797, 10392], [23850, 10423]], [[23803, 10406], [23836, 10426]], [[23830, 10405], [23872, 10446]], [[23836, 10429], [23866, 10453]], [[23843, 10420], [23870, 10448]]] as [P, P][]) walk([a, b], 4.6, 0.5, (x, y, dx, dy) => { const z = heightAt(x, y); rod([x, y], z - 0.2, [x, y], z + 2.7, 0.08, WHITE); if (hash(Math.round(x), Math.round(y)) < 0.9) rod([x, y], z + 2.7, [x + dx * 4.6, y + dy * 4.6], heightAt(x + dx * 4.6, y + dy * 4.6) + 2.7, 0.07, 0xd9d2c4); box(x + dx * 2.3, y + dy * 2.3, [dx, dy], 1.7, 1.7, z + 2.55, z + 2.7, plain(WHITE, WHITE)); });
    // the thatched restaurant of the eastern beach: green walls, two tiers of straw; its hut, the pink tanks, the lattice gazebos, hammocks
    { const p = down(5.6, [23897, 10495], [23920, 10508], [23930, 10495], [23906, 10481]), z = heightAt(...p[0]);
      thatched(s, p, 3.2, 101, 0x2f6a58);
      prism(offset(p, -3.2), z + 3.4, z + 5.2, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0x2f4a42, rc: 0x2f4a42 }); prism(offset(p, -2.4), z + 5.2, z + 5.45, { roof: Roof.HIP, slope: 0.45, wc: 0x8a6f4a, rc: 0x8f7a58 });
      thatched(s, down(4.4, [23872, 10474], [23878, 10478], [23883, 10469], [23877, 10465]), 2.8, 102, 0xf1ece2);
      for (const q of [[23885.5, 10474], [23887.5, 10477.5]] as P[]) { const g = heightAt(...q); turn(...q, [[g, 1.1], [g + 2.6, 1.1], [g + 3.1, 0.4]], 0xc4706a); }
      for (const q of [[23893, 10461], [23897, 10455], [23901, 10449]] as P[]) { const w = at(3, ...q), g = heightAt(...w), c = rect(w, [0.87, 0.5], 3.4, 3.4); box(...w, [0.87, 0.5], 3.6, 3.6, g - 0.3, g + 0.35, plain(0xb99a74, 0xd9c6a4)); for (const v of c) rod(v, g, v, g + 2.8, 0.14, WOODEN); box(...w, [0.87, 0.5], 2.2, 1.9, g + 0.35, g + 0.8, plain(0xd9cdb8, WHITE)); for (const k of [-1.5, -0.75, 0, 0.75, 1.5]) box(w[0] - 0.5 * k, w[1] + 0.87 * k, [0.87, 0.5], 3.6, 0.22, g + 2.8, g + 2.98, plain(WOODEN, 0xc08a58, { airy: true })); }
      for (const [a, b] of [[[23879, 10466], [23885, 10463]], [[23886, 10471], [23892, 10474]]] as [P, P][]) { const g = heightAt(...a); add({ k: "limb", from: [...a, g + 1.6], to: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g + 0.8], r0: 0.12, r1: 0.55, c: 0xf2ece0 }); add({ k: "limb", from: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g + 0.8], to: [...b, g + 1.6], r0: 0.55, r1: 0.12, c: 0xf2ece0 }); }
      // white planter walls with their little palms along the sand, the parasols between them and the water
      for (const [a, b] of [[[23899, 10463], [23915, 10476]], [[23919, 10479], [23928, 10486]], [[23882, 10447], [23888, 10453]]] as [P, P][]) walk([a, b], 2, 1, (x, y, dx, dy, d) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.05, 1.1, g - 0.2, g + 0.9, plain(WHITE, WHITE)); if (d % 4 < 2) bush(x, y, 0.55, Math.round(d), g + 0.9); }); }

    // ---- the pier: boards on piles, three crossing jetties with white curtained cabanas, the eight-sided head under its white frames --------------
    { const Z = 1.5, plank = (p: P[]) => { const q = ccw(p); prism(q, Z - 0.3, Z, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x6d5442, rc: 0xb99670 }); walk([...q, q[0]], 3.4, 0.4, (x, y) => rod([x, y], -0.5, [x, y], Z - 0.2, 0.2, 0x4a3a30)); };
      const rails = (l: P[]) => walk(l, 2.2, 0, (x, y, dx, dy, d) => { rod([x, y], Z, [x, y], Z + 1.05, 0.09, WOODEN); if (d + 2.2 < lengthOf(l)) rod([x, y], Z + 0.95, [x + dx * 2.2, y + dy * 2.2], Z + 0.95, 0.045, WHITE); });
      const a: P = [23798.5, 10381], b: P = [23833, 10325], u = unit(a, b), n = left(u);
      plank(thick([a, b], 4.2, false)[0]);
      walk([a, b], 2.6, 1.3, (x, y) => box(x, y, n, 4.2, 0.18, Z, Z + 0.04, plain(0x9c7a56, 0x9c7a56)));
      for (const e of [-2.1, 2.1]) rails([[a[0] + n[0] * e, a[1] + n[1] * e], [a[0] + u[0] * 24 + n[0] * e, a[1] + u[1] * 24 + n[1] * e]]);
      const E: P = [0.86, 0.51];
      for (const [x, y, d] of [[23812.3, 10349, -1], [23823.8, 10356, 1], [23818.3, 10340, -1], [23829.8, 10346.3, 1], [23824.6, 10330, -1], [23836.2, 10336.8, 1]]) {
        const q: P = [x, y], f = frame(q, E);
        plank(rect(q, E, 11, 4.2)); rails([f(-5.5, 2), f(5.5, 2)]); rails([f(-5.5, -2), f(5.5, -2)]);
        const w = f(-d * 2.6, 0), g = f(-d * 2.6, 0); box(...g, E, 3.4, 3, Z, Z + 0.55, plain(WHITE, WHITE));
        for (const v of rect(w, E, 3.6, 3.2)) box(...v, E, 0.4, 0.4, Z, Z + 2.7, plain(WHITE, WHITE));
        box(w[0] - E[1] * 1.55, w[1] + E[0] * 1.55, E, 3.6, 0.14, Z + 0.4, Z + 2.5, plain(0xf2ede2, WHITE));
        prism(rect(w, E, 3.9, 3.5), Z + 2.7, Z + 2.95, plain(WHITE, WHITE));
        for (const e of [-1, 1]) lounger(f(d * 3, e), [d * E[0], d * E[1]], WHITE);
      }
      // the head
      const head: P[] = [[23828.5, 10320.5], [23842.8, 10330.6], [23845, 10327.8], [23854, 10326], [23864.6, 10312], [23863, 10300], [23860.6, 10297], [23849, 10288.6], [23843, 10289.6], [23832.5, 10294.5], [23826, 10307.5], [23826.8, 10317]];
      plank(head); rails([...head.slice(1), head[0]]);
      const axis: P = [0.52, -0.854], f = frame([23837.5, 10325], axis);
      // the pergola: four rows of posts, beams and slats, white cloth over its middle, a green runner of planters
      for (const b of [-8, -3, 3, 8]) for (let k = 0; k <= 6; k++) rod(f(1 + k * 5, b), Z, f(1 + k * 5, b), Z + 3.6, 0.16, WHITE);
      for (const b of [-8, -3, 3, 8]) rod(f(1, b), Z + 3.6, f(31, b), Z + 3.6, 0.16, WHITE);
      for (let k = 0; k <= 12; k++) rod(f(1 + k * 2.5, -8), Z + 3.72, f(1 + k * 2.5, 8), Z + 3.72, 0.13, k % 2 ? 0xe9e2d4 : WHITE);
      for (const [a0, a1] of [[3.5, 6], [13.5, 16], [23.5, 26]]) for (const [b0, b1] of [[-7.6, -3.4], [3.4, 7.6]]) prism(span(f, a0, a1, b0, b1), Z + 3.8, Z + 3.9, plain(0xf4f1ea, WHITE, { airy: true }));
      for (let k = 0; k < 9; k++) box(...f(3 + k * 3.2, 0), axis, 2.2, 1.4, Z, Z + 0.7, plain(0xe9e2d4, 0x5f8c46));
      for (let k = 0; k < 6; k++) for (const b of [-5.6, 5.6]) table(f(4 + k * 5, b), WHITE, k, 0x8a6a48);
      // day beds with white canopies round the rim
      for (const [x, y] of [[23850, 10324.5], [23854, 10323.6], [23856, 10320.4], [23858, 10317], [23860, 10314.4], [23862, 10311], [23861.5, 10306.6], [23829, 10311], [23828.2, 10306.6], [23830.5, 10303.6], [23832.4, 10300.6], [23834, 10297.4], [23836.2, 10294.4], [23840.2, 10293.4]]) { const q: P = [x, y]; box(x, y, axis, 2.2, 2.4, Z, Z + 0.6, plain(0xd9cdb8, WHITE)); for (const v of rect(q, axis, 2.4, 2.6)) rod(v, Z, v, Z + 2.2, 0.07, WHITE); prism(rect(q, axis, 2.6, 2.8), Z + 2.2, Z + 2.35, plain(WHITE, WHITE)); }
      // the white lounge at the seaward end, a flag, steps into the sea
      { const q: P = [23854.5, 10295.5], v: P = [0.86, 0.51]; for (const w of rect(q, v, 14, 6)) box(...w, v, 0.5, 0.5, Z, Z + 3.2, plain(WHITE, WHITE)); prism(rect(q, v, 14.6, 6.6), Z + 3.2, Z + 3.45, { roof: Roof.FLAT, wc: WHITE, rc: 0xf2efe8 }); box(...q, v, 10, 3, Z, Z + 0.9, plain(0x3f6f8a, WHITE)); }
      rod([23861, 10299], Z, [23861, 10299], Z + 8, 0.1, WHITE); add({ k: "flag", x: 23861, y: 10299, t: Z + 7.8, g: Z });
      for (const [x, y] of [[23864.5, 10310], [23826.5, 10312]]) for (let k = 0; k < 3; k++) rod([x, y - 0.6 + k * 0.6], Z + 0.8, [x + (x > 23845 ? 1.4 : -1.4), y - 0.6 + k * 0.6], -0.4, 0.07, 0xd9dcdb);
      for (let k = 0; k < 24; k++) { const q = f(2 + hash(k, 611) * 34, (hash(k, 612) - 0.5) * 17); person(q[0], q[1], 6100 + k); } }
    // the steel jetty off the western beach, without its boards but for the walk: piles, cross beams and rails
    { const a: P = [23667.5, 10300], b: P = [23685, 10275], u = unit(a, b), n = left(u), steel = 0x5f6a72;
      walk([a, b], 2.6, 0.2, (x, y) => { for (const e of [-1.5, 1.5]) { const q: P = [x + n[0] * e, y + n[1] * e]; rod(q, -0.5, q, 1.9, 0.11, steel); } rod([x + n[0] * -1.5, y + n[1] * -1.5], 1.2, [x + n[0] * 1.5, y + n[1] * 1.5], 1.2, 0.09, steel); });
      for (const e of [-1.5, 1.5]) rod([a[0] + n[0] * e, a[1] + n[1] * e], 1.9, [b[0] + n[0] * e, b[1] + n[1] * e], 1.9, 0.09, steel);
      const head = rect([23688, 10271], [0.86, 0.51], 15, 8); for (const v of head) rod(v, -0.5, v, 1.9, 0.14, steel); for (let i = 0; i < 4; i++) rod(head[i], 1.2, head[(i + 1) % 4], 1.2, 0.11, steel); for (let k = -6; k <= 6; k += 3) rod([23688 + 0.86 * k + 2, 10271 + 0.51 * k - 3.4], 1.2, [23688 + 0.86 * k - 2, 10271 + 0.51 * k + 3.4], 1.2, 0.08, steel); }

    // ---- people ------------------------------------------------------------------------------------------------------------------------------
    crowd(ccw(MAIN_DECK), 40, 601); crowd(ccw(OLY_DECK), 30, 602); crowd(ccw([[23700, 10620], [23708, 10600], [23698, 10500], [23690, 10500], [23695, 10590]]), 14, 603);
    crowd(ccw([[23646, 10316], [23700, 10350], [23722, 10356], [23700, 10316], [23670, 10300]]), 14, 604); crowd(ccw([[23788, 10390], [23870, 10444], [23890, 10430], [23810, 10380]]), 30, 605);
    crowd(ccw([[23864, 10454], [23886, 10480], [23900, 10468], [23878, 10446]]), 8, 606); crowd(ccw([[23668, 10462], [23690, 10440], [23700, 10450], [23680, 10474]]), 8, 607);
    for (const [i, q] of ([[23690, 10768], [23694, 10762], [23706, 10737], [23812, 10655], [23879, 10546]] as P[]).entries()) person(q[0], q[1], 6200 + i);
    for (const [i, q] of ([[23696, 10608], [23693, 10560], [23698, 10490]] as P[]).entries()) turn(...q, [[heightAt(...q), 0.9], [heightAt(...q) + 0.8, 0.7], [heightAt(...q) + 1.2, 0.2]], pick([0x4f7a3a, 0x5f8c46], hash(i, 620)));
  },
};
