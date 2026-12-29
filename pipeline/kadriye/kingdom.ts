// The Kingdom Hotel of The Land of Legends: the white palace with its concave colonnade towards the road, two high pavilions with quadrigas,
// domed end wings, two wings running back to the canal, the golden wheel gate in the court between them, the drives and lawns in front.
// Measured off the satellite pictures of 2026 (roofs there stand 0.68 m up and 0.12 m right per metre of height), OpenStreetMap's fountain and
// footprint, and the photographs in web/{kingdom,aerial,avenue,entrance}. The building is symmetric about one axis, so it is laid out in its
// own metres: u along the front towards the south-east end, v out towards the road; (0, 0) is the middle of the front cornice.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { arc, curve, type Ground, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const O: P = [23624, 12597.2], T: P = [0.492, -0.87], N: P = [0.87, 0.492];
const at = (u: number, v: number): P => [O[0] + T[0] * u + N[0] * v, O[1] + T[1] * u + N[1] * v];
const rect = (u0: number, u1: number, v0: number, v1: number): P[] => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
/** A rectangle on one side of the axis: u from a to b counted outwards, s = 1 south-east, -1 north-west. */
const side = (s: number, a: number, b: number, v0: number, v1: number) => (s > 0 ? rect(a, b, v0, v1) : rect(-b, -a, v0, v1));
/** The curved front: rings round a centre on the axis, 139 m out; `a` in degrees from the middle. */
const R = 139, bend = (a: number, r: number): P => at(r * Math.sin((a * Math.PI) / 180), R - r * Math.cos((a * Math.PI) / 180));
const sweep = (r: number, a0: number, a1: number, n = 16) => Array.from({ length: n + 1 }, (_, k) => bend(a0 + ((a1 - a0) * k) / n, r));
const ringed = (r0: number, r1: number, a: number) => ccw([...sweep(r0, -a, a, 22), ...sweep(r1, a, -a, 22)]);

const WHITE = 0xfcf6e9, CREAM = 0xfbefd8, TRIM = 0xfffcf4, ROOF = 0xa89c90, ROOF2 = 0x968a80, DARK = 0x8d8278;
const BRONZE = 0x4f8f7c, GOLD = 0xd8aa45, GOLD2 = 0xefcd74, WARM = 0xffdca6, SOFTLIT = 0xbfae90, DOMELIT = 0x868ca0;
const FLOOR = 3.2;

/** The front road's two kerbs, south-west (our lawns) and north-east (the median), from north to south. */
const KERB_SW: P[] = [[23613.5, 12736], [23631.5, 12706], [23645, 12682], [23663, 12652], [23680, 12624], [23698, 12592], [23716, 12558], [23736, 12521], [23750, 12494]];
const KERB_NE: P[] = [[23624.5, 12736], [23641, 12709], [23654.5, 12687], [23672.5, 12657], [23689, 12630], [23707, 12598], [23725, 12564], [23745, 12527], [23758, 12499]];
/** The car parks beside the drive. */
const LOT_NW: P[] = [[23595, 12721], [23610.5, 12730], [23642, 12679], [23630.5, 12671.5]], LOT_SE: P[] = [[23694.5, 12577], [23706, 12579], [23738.5, 12519], [23720, 12509], [23693.5, 12556]];
/** The drive with its loops, and the lawns inside it. */
const DRIVE: P[] = [[23630, 12680], [23634, 12668], [23640, 12659], [23638, 12653], [23630, 12652.5], [23622, 12651], [23617, 12646], [23615, 12639], [23615.5, 12630], [23619, 12620], [23624, 12610], [23630, 12601], [23638, 12593], [23648, 12583], [23657, 12576], [23664, 12579], [23670, 12588], [23676, 12592], [23683, 12590], [23689, 12584], [23695.5, 12575], [23703, 12579.5], [23697, 12590], [23689, 12596], [23678, 12597], [23670, 12601], [23667.5, 12608], [23670, 12615], [23678, 12620], [23684, 12625], [23676, 12639], [23667, 12639], [23660, 12632], [23652, 12634], [23647, 12642], [23648, 12652], [23646.5, 12661], [23649, 12668], [23643, 12682], [23637, 12688]];
const OVALS: P[][] = [
  [[23622.5, 12640], [23624, 12645], [23630, 12646.5], [23637, 12640], [23644, 12632], [23648.5, 12624.5], [23646.5, 12618.5], [23640, 12617], [23634, 12621], [23630.5, 12628], [23624.5, 12633]],
  [[23642.5, 12610], [23647, 12614], [23654, 12612.5], [23659, 12605], [23662, 12595], [23664.5, 12587.5], [23662.5, 12583], [23657, 12582], [23652, 12587], [23649, 12596], [23644, 12603]],
  [[23645, 12650], [23647.5, 12658], [23655, 12661], [23662, 12651], [23666.5, 12642], [23665, 12637], [23660, 12634], [23655, 12633], [23650.5, 12637], [23648.5, 12642]],
  [[23667.5, 12614], [23670, 12618], [23679, 12619], [23684, 12614], [23689.5, 12604], [23696, 12592.5], [23690, 12592.5], [23681, 12594], [23674, 12598], [23668, 12605]],
];

function ground(g: Ground) {
  g.paint(ZONES.kingdom, C.PLAZA);
  // the lawns in front of the building, down to the road
  g.paint([at(-117, -10), at(-60, -10), ...sweep(141, -20, 20, 12), at(60, -10), at(117, -10), [23690, 12490], [23720, 12488], ...KERB_SW.slice().reverse(), [23598, 12732], [23575, 12726]], C.MOWN);
  for (const l of [LOT_NW, LOT_SE]) { g.paint(l, C.PAVERS); g.ring(l, 0.7, C.PLAZA); }
  g.paint(DRIVE, C.PAVERS); g.ring(DRIVE, 1.3, C.PLAZA);
  for (const o of OVALS) { const q = curve(o, 4); g.paint(q, C.MOWN); g.ring(q, 1.1, C.PLAZA); }
  // the walk from the doors to the statue, between the ovals
  g.way([bend(0, 141), [23646, 12613], [23662, 12620]], 7, C.PLAZA); g.way([bend(0, 141), [23646, 12613], [23660, 12619]], 3.4, C.SIDEWALK);
  g.paint([bend(-6, 142), bend(6, 142), at(7, 13), at(-7, 13)], C.PLAZA);
  // bays and painted rings of the two car parks
  for (const [a, b, from, to] of [[[23612.5, 12727], [23641, 12680.5], 0, 17], [[23707, 12574], [23736, 12520.5], 0, 19]] as [P, P, number, number][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let k = from; k <= to; k++) { const d = (k * l) / to, q: P = [a[0] + u[0] * d, a[1] + u[1] * d]; g.way([q, [q[0] - 0.86 * 4.6, q[1] - 0.51 * 4.6]], 0.2, C.LINE); g.way([[q[0] - 0.86 * 9.4, q[1] - 0.51 * 9.4], [q[0] - 0.86 * 13.4, q[1] - 0.51 * 13.4]], 0.2, C.LINE); }
  }
  for (const [q, r] of [[[23714, 12541], 3.8], [[23608, 12717], 2.6], [[23658, 12618], 2.2], [[23672, 12591], 1.8], [[23642, 12654], 1.8]] as [P, number][]) { g.ring(arc(q, r, 0, 360, 20), 0.45, C.LINE); g.ring(arc(q, r * 0.35, 0, 360, 10), 0.4, C.LINE); }
  // flower borders along the lawns' edges
  for (const l of [[[23628, 12667], [23634, 12662], [23636, 12656]], [[23652, 12655], [23660, 12650], [23663, 12642]], [[23636.5, 12642], [23643, 12633], [23646, 12626]], [[23643, 12606], [23646, 12598], [23648, 12590]], [[23663, 12610], [23665, 12604], [23667, 12600]], [[23681, 12617], [23686, 12608], [23690, 12601]], [[23678, 12588], [23686, 12580], [23690, 12574]], [[23698, 12532], [23703, 12522], [23708, 12514]]] as P[][]) g.way(l, 0.8, C.ROSE);
  // the service road in front, its pale kerbs, the crossing at its north end and the raised table by the gate
  g.paint([...KERB_SW.slice().reverse(), ...KERB_NE, [23764, 12500], [23752, 12492]], C.ASPHALT);
  g.way(KERB_SW.map(([x, y]): P => [x - 0.5, y - 0.3]), 0.9, C.PLAZA); g.way(KERB_NE.map(([x, y]): P => [x + 0.5, y + 0.3]), 0.9, C.PLAZA);
  for (let k = 0; k < 6; k++) { const x = 23614.5 + k * 1.9, y = 12730.5 + k * 1.15; g.paint([[x, y], [x + 0.9, y + 0.55], [x - 1.3, y + 4], [x - 2.2, y + 3.45]], C.LINE, () => true); }
  g.paint([[23678, 12627], [23687.5, 12611], [23697, 12616.5], [23687.5, 12632.5]], C.PAVE, () => true);
  // the median beside it, grass with a black fence
  g.paint([...KERB_NE.map(([x, y]): P => [x + 1, y + 0.6]), [23761, 12500.5], [23712.5, 12598], [23655.5, 12699], [23628.5, 12743]], C.MOWN);
  // the court between the two back wings: parterres of red flowers, pale walks, and the mosaic walk to the wheel
  g.paint(rect(-37, 37, -56, -20), C.MOWN);
  for (const [u, v, r] of [[-22, -36, 7], [-12, -46, 6], [-27, -50, 5], [16, -40, 6]]) { g.paint(arc(at(u, v), r, 0, 360, 14), C.ROSE); g.ring(arc(at(u, v), r * 0.62, 0, 360, 12), 1.2, C.MOWN); g.ring(arc(at(u, v), r + 0.6, 0, 360, 14), 1, C.PLAZA); }
  g.way([at(-36, -30), at(-20, -44), at(-2, -46), at(14, -30), at(36, -28)], 2.6, C.PLAZA);
  g.paint(rect(-5, 5, -60, -31), C.PLAZA); g.way([at(0, -59), at(0, -34)], 4.4, C.MARBLE);
  g.paint(rect(5, 36, -62, -44), C.PLAZA);
  // the round court with the white pavilions beyond the north-west wing, and the trees behind it
  const q: P = [23525.5, 12664];
  g.paint(arc(q, 13.5, 0, 360, 28), C.PLAZA); for (const r of [10.5, 8, 5.5]) g.ring(arc(q, r, 0, 360, 24), 0.55, C.PAVERS);
  g.paint([[23503, 12683], [23512, 12697], [23530, 12697], [23534, 12690], [23528, 12682], [23514, 12679]], C.LAWN);
  // a paved yard behind the north-west end
  g.paint([[23566, 12722], [23581, 12737], [23590, 12748], [23608, 12736], [23596, 12724], [23582, 12714]], C.PAVERS);
}

function shapes(s: Stage) {
  const { add, box, prism, turn, rod, car, person, palm, lamp, heightAt } = s, z = heightAt(...at(0, 0));
  const up = (h: number) => z + h;
  type P3 = [number, number, number];
  const p3 = (u: number, v: number, h: number): P3 => [...at(u, v), up(h)];
  const limb = (a: P3, b: P3, r: number, c: number, neon?: number, r1 = r) => add({ k: "limb", from: a, to: b, r0: r, r1, c, airy: r < 0.3, neon });
  const block = (p: P[], h0: number, h1: number, wc: number, rc: number, o: Parameters<typeof prism>[3] = {}) => prism(p, up(h0), up(h1), { wc, rc, ...o });
  /** Rooms: storeys of arched windows between pale mouldings. */
  const rooms = (p: P[], h: number, o: Parameters<typeof prism>[3] = {}) => block(p, -0.5, h, CREAM, ROOF, { wall: Wall.PALACE, floor: FLOOR, ...o });
  /** A lit moulding along the edges of an outline, from `h0` to `h1`, its middle on the edge. */
  const band = (p: P[], h0: number, h1: number, w: number, c = TRIM, neon = WARM) => {
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 0.5) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l + w, w, up(h0), up(h1), plain(c, c, { neon })); }
  };
  /** A white cornice that juts out, lit at night, and a parapet round the roof behind it. */
  const cornice = (p: P[], h: number, parapet = true, rc = TRIM) => {
    block(p, h - 0.9, h, TRIM, rc);
    band(p, h - 0.9, h - 0.4, 0.3);
    if (parapet) band(p, h, h + 0.8, 0.5, TRIM, SOFTLIT);
  };
  /** A giant column: plinth, fluted shaft, capital. */
  const column = (q: P, h0: number, h: number, r = 0.7) => add({ k: "lathe", x: q[0], y: q[1], prof: [[up(h0), r * 1.45], [up(h0 + 0.7), r * 1.45], [up(h0 + 0.9), r], [up(h - 1.3), r * 0.84], [up(h - 0.8), r * 1.3], [up(h), r * 1.45]], tex: Tex.FLUTES, c: WHITE, seed: Math.round(q[0] * 3), neon: SOFTLIT });
  /** A standing figure, `h` tall, on its pedestal. */
  const statue = (q: P, h0: number, h = 3.4, c = WHITE) => {
    turn(...q, [[up(h0), 0.8], [up(h0 + 1.2), 0.7]], CREAM);
    add({ k: "lathe", x: q[0], y: q[1], prof: [[up(h0 + 1.2), h * 0.17], [up(h0 + 1.2 + h * 0.45), h * 0.12], [up(h0 + 1.2 + h * 0.72), h * 0.17], [up(h0 + 1.2 + h * 0.8), h * 0.05], [up(h0 + 1.2 + h * 0.86), h * 0.09], [up(h0 + 1.2 + h), h * 0.03]], tex: Tex.PLAIN, c, seed: 3, neon: c === WHITE ? SOFTLIT : undefined });
  };
  /** A niche on a wall that faces south-east (towards +u): a dark arched hollow with a figure before it. */
  const niche = (u: number, v: number, h0: number) => {
    for (const [dv, h1] of [[0, 7.6], [-0.9, 7], [0.9, 7]]) box(...at(u + 0.12, v + dv), N, 0.95, 0.24, up(h0), up(h0 + h1), plain(0xc6bba6, 0xc6bba6));
    box(...at(u + 0.3, v), N, 3.6, 0.6, up(h0 + 7.8), up(h0 + 8.4), plain(TRIM, TRIM));
    statue(at(u + 1.1, v), h0, 3.6);
  };
  /** A small white dome on a lantern of little columns, on a square tower of `half` metres that rises to `h`. */
  const turret = (u: number, v: number, half: number, h: number, r: number, from = -0.5) => {
    const q = rect(u - half, u + half, v - half, v + half);
    block(q, from, h, WHITE, TRIM, { wall: Wall.PALACE, floor: FLOOR });
    cornice(rect(u - half - 0.45, u + half + 0.45, v - half - 0.45, v + half + 0.45), h, false);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) turn(...at(u + a * half, v + b * half), [[up(h), 0.35], [up(h + 0.8), 0.45], [up(h + 1.1), 0.18], [up(h + 1.8), 0.05]], WHITE);
    turn(...at(u, v), [[up(h), r * 0.82], [up(h + 0.5), r * 0.82]], CREAM);
    for (let k = 0; k < 8; k++) { const [x, y] = at(u, v), a = k * 0.785 + 0.39; turn(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, [[up(h + 0.5), 0.22], [up(h + 2.3), 0.2]], TRIM); }
    turn(...at(u, v), [[up(h + 0.5), r * 0.55], [up(h + 2.3), r * 0.55]], DARK);
    add({ k: "lathe", x: at(u, v)[0], y: at(u, v)[1], prof: [[up(h + 2.3), r * 1.14], [up(h + 2.8), r * 1.14]], tex: Tex.PLAIN, c: TRIM, seed: 1, neon: WARM });
    const b = up(h + 2.8), prof: P[] = [];
    for (let k = 0; k <= 9; k++) { const a = (k / 9) * 1.5; prof.push([b + Math.sin(a) * r * 1.05, Math.cos(a) * r]); }
    add({ k: "lathe", x: at(u, v)[0], y: at(u, v)[1], prof: [...prof, [b + r * 1.08, 0.3], [b + r * 1.45, 0.5], [b + r * 1.7, 0.12], [b + r * 1.7 + 2.2, 0.08]], tex: Tex.LEAD, c: 0xf2f1ee, seed: 2, neon: DOMELIT });
  };
  /** A gabled roof whose ridge runs along v (towards the road), with its triangle closed at both ends. */
  const gable = (u: number, half: number, v0: number, v1: number, eave: number, peak: number, along: "u" | "v" = "v") => {
    const q = (a: number, b: number): P => (along === "v" ? at(u + a, b) : at(b, u + a)), k = (peak - eave) / half;
    for (const e of [-1, 1]) {
      const p = [q(0, v0), q(e * half, v0), q(e * half, v1), q(0, v1)], [ax, ay] = q(0, v0), [bx, by] = q(e * half, v0), dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, fall = -(k * half) / l2;
      prism(ccw(p), up(eave - 0.2), up(peak), { roof: Roof.SLAB, wc: TRIM, rc: e > 0 ? 0xd9d2c4 : 0xcfc7b8, plane: [dx * fall, dy * fall, up(peak) - (ax * dx + ay * dy) * fall], bright: true });
    }
    for (const vv of [v0, v1]) for (let i = 0; i < 5; i++) { const h = eave + ((peak - eave) * i) / 5, w = half * (1 - (i + 0.5) / 5); limb([...q(-w, vv), up(h + 0.2)], [...q(w, vv), up(h + 0.2)], 0.32, WHITE); }
  };
  /** Air handlers, ducts and cable trays that crowd the roofs. */
  const plant = (u0: number, u1: number, v0: number, v1: number, h: number, n: number, seed: number) => {
    for (let k = 0; k < n; k++) {
      const u = u0 + hash(seed, k, 1) * (u1 - u0), v = v0 + hash(seed, k, 2) * (v1 - v0), w = 0.8 + hash(seed, k, 3) * 1.8;
      box(...at(u, v), hash(seed, k, 4) < 0.5 ? N : T, w, w * 0.6, up(h), up(h + 0.5 + hash(seed, k, 5)), plain(0xaeb2b4, [0xd9dcdb, 0xefefec, 0xb9bec1, 0x7d8488][Math.floor(hash(seed, k, 6) * 4)]));
    }
  };

  /** Tall windows in rows, each behind a low white balcony rail, along a face that has the open air on its right; lit ones at night.
   * `from`, `to`: the lowest storey and the one above the highest. */
  const windows = (a: P, b: P, from: number, to: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.max(1, Math.round(l / 3.1));
    for (let k = 0; k < n; k++) for (let f = from; f < to; f++) {
      const t = ((k + 0.5) * l) / n, x = a[0] + d[0] * t + d[1] * 0.14, y = a[1] + d[1] * t - d[0] * 0.14, lit = hash(Math.round(x * 3), Math.round(y * 3), f);
      box(x, y, d, 1.5, 0.22, up(f * FLOOR + 0.45), up(f * FLOOR + 2.75), plain(0x3f4f60, 0x3f4f60, { airy: true, neon: lit < 0.42 ? 0xffd48a : undefined }));
      box(x + d[1] * 0.3, y - d[0] * 0.3, d, 2.1, 0.45, up(f * FLOOR + 0.3), up(f * FLOOR + 0.95), plain(TRIM, f % 2 ? TRIM : 0xd9d2c2, { airy: true }));
    }
    for (let f = 1; f <= to; f++) box((a[0] + b[0]) / 2 + d[1] * 0.2, (a[1] + b[1]) / 2 - d[0] * 0.2, d, l, 0.42, up(f * FLOOR - 0.05), up(f * FLOOR + 0.25), plain(TRIM, TRIM, { airy: true, neon: f === to ? WARM : undefined }));
  };

  // ---- the curved front: rooms behind a wall of glass, eighteen giant columns, their entablature ------------------------------------------
  block(ringed(143.5, 161, 16.6), -0.5, 20, CREAM, ROOF);
  block(ringed(141.8, 143.6, 16.6), 0, 18, 0x33475a, ROOF, { wall: Wall.CURTAIN, floor: 0 });
  for (let k = 0; k < 18; k++) column(bend(-15.6 + (k * 31.2) / 17, 139.6), 0, 17.4, 0.75);
  block(ringed(138.6, 143.6, 16.6), 17.4, 20, TRIM, TRIM);
  band(ringed(138.6, 143.6, 16.6), 17.5, 18.2, 0.3);
  for (let k = 0; k < 40; k++) turn(...bend(-16 + (k * 32) / 39, 139.2), [[up(20), 0.25], [up(20.9), 0.18]], TRIM);
  block(ringed(138.8, 139.8, 16.6), 20.8, 21.2, TRIM, TRIM);
  // the court side of the roof: parapet, piers down the wall, roof plant, the two long white housings the satellite shows
  for (const [a, b] of sweep(161, -15, 15, 20).map((q, i, l) => [q, l[i + 1]]).slice(0, -1)) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])], Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 0.6, up(20), up(21), plain(TRIM, TRIM));
  for (const [i, q] of sweep(161, -14.4, 14.4, 6).entries()) { if (i < 6) windows(q, bend(-14.4 + (i + 1) * 4.8, 161), 1, 6); box(q[0], q[1], N, 0.55, 0.9, up(0), up(19.6), plain(TRIM, TRIM, { neon: SOFTLIT })); }
  band(ringed(160.8, 162, 14.5), 18.8, 19.6, 0.5);
  block(ringed(146, 156, 13.5), 20, 20.35, DARK, ROOF2);
  for (let k = 0; k < 90; k++) { const a = -13 + hash(k, 41) * 26, r = 145 + hash(k, 42) * 11, q = bend(a, r), w = 0.8 + hash(k, 43) * 2; box(q[0], q[1], hash(k, 44) < 0.6 ? T : N, w, 0.7 + hash(k, 45), up(20.3), up(20.9 + hash(k, 46)), plain(0x8d9295, [0x6d747a, 0xc3cacd, 0xe9ebea, 0x55595e][Math.floor(hash(k, 47) * 4)])); }
  box(...at(-29, -8), T, 13, 5, up(20), up(22.6), plain(0xe6e8e8, 0xf7f7f4)); box(...at(22, -10), T, 9, 5, up(20), up(22.6), plain(0xe6e8e8, 0xf7f7f4));
  for (const v of [-6, -15]) for (let k = 0; k < 12; k++) limb([...bend(-12 + k * 2, R - v), up(20.9)], [...bend(-10 + k * 2, R - v), up(20.9)], 0.35, 0xc3cacd);
  // the doors under their flat white roof
  block(rect(-8.5, 8.5, 0, 11.5), 5.2, 6.2, TRIM, 0xfaf8f2);
  band(rect(-8.5, 8.5, 0, 11.5), 5.2, 5.8, 0.3);
  for (const u of [-7.8, -2.6, 2.6, 7.8]) rod(at(u, 10.8), up(0), at(u, 10.8), up(5.2), 0.18, TRIM);

  // ---- the two high pavilions: a block with niches, four columns under a pediment towards the road, a stepped attic with a quadriga -----
  for (const e of [-1, 1]) {
    const c = 51.5 * e;
    rooms(rect(c - 11.3, c + 11.3, -16, 6), 21.6);
    cornice(rect(c - 12, c + 12, -16.7, 6.7), 22);
    for (const u of [-11, -4.5, 4.5, 11]) box(...at(c + u, -16.2), T, 0.8, 0.45, up(3), up(20.6), plain(TRIM, TRIM));
    // the porch: columns in front, pediment above
    block(rect(c - 8.6, c + 8.6, 6, 8), -0.5, 17, WHITE, TRIM);
    for (const u of [-7, -2.6, 2.6, 7]) column(at(c + u, 10.2), 0, 17, 0.85);
    block(rect(c - 8.4, c + 8.4, 6, 11.4), 17, 19.6, TRIM, TRIM);
    band(rect(c - 8.4, c + 8.4, 6, 11.4), 17, 17.7, 0.3);
    gable(c, 8.6, 6, 11.6, 19.6, 23.4);
    // niches with figures on the faces that look south-east
    niche(c + 11.3, -9, 2); niche(c + 11.3, 1, 2);
    // the attic in steps
    for (const [i, h] of [22, 23.4, 24.8, 26.2, 27.6].entries()) { const hu = 10.4 - i * 1.05, back = -14.6 + i * 1.3, front = 4.6 - i * 1.3; block(rect(c - hu, c + hu, back, front), h, h + 1.4, i % 2 ? WHITE : TRIM, i % 2 ? 0xf7f4ec : 0xefeadf); band(rect(c - hu, c + hu, back, front), h + 1.1, h + 1.4, 0.2, TRIM, SOFTLIT); }
    block(rect(c - 4.6, c + 4.6, -8, -2), 29, 30.6, WHITE, TRIM);
    // the quadriga in green bronze, four horses abreast towards the road, the winged driver behind them
    for (const [j, du] of [-3, -1, 1, 3].entries()) {
      const u = c + du, rear = j % 2 ? 0.35 : 0, lean = du * 0.16;
      limb(p3(u, -5.2, 32.2), p3(u + lean, -3, 32.7 + rear), 0.62, BRONZE);
      for (const [dv, w] of [[-5.3, -0.3], [-5.0, 0.3]]) limb(p3(u + w, dv, 32), p3(u + w, dv - 0.2, 30.6), 0.18, BRONZE);
      limb(p3(u + lean - 0.25, -3.1, 32.5), p3(u + lean - 0.25, -2.4, 30.8 + rear * 3), 0.18, BRONZE); limb(p3(u + lean + 0.25, -3.1, 32.5), p3(u + lean + 0.3, -2.2, 31.8), 0.18, BRONZE);
      limb(p3(u + lean, -3.1, 32.9 + rear), p3(u + lean * 1.6, -2.3, 34.3 + rear), 0.34, BRONZE, undefined, 0.24);
      limb(p3(u + lean * 1.6, -2.3, 34.3 + rear), p3(u + lean * 1.8, -1.4, 33.8 + rear), 0.28, BRONZE, undefined, 0.14);
      limb(p3(u, -5.5, 32.4), p3(u, -6.2, 31.2), 0.14, BRONZE);
    }
    box(...at(c, -6.6), T, 3.4, 1.4, up(30.9), up(32.2), plain(BRONZE, BRONZE));
    for (const du of [-1.8, 1.8]) limb(p3(c + du, -6.6, 30.6), p3(c + du, -6.6, 32.2), 0.22, BRONZE);
    limb(p3(c, -6.6, 32.2), p3(c, -6.5, 34.6), 0.45, BRONZE, undefined, 0.3); limb(p3(c, -6.5, 35), p3(c, -6.5, 35.3), 0.36, BRONZE);
    for (const w of [-1, 1]) { limb(p3(c + w * 0.3, -6.6, 34.2), p3(c + w * 2.2, -7.2, 35.9), 0.32, BRONZE, undefined, 0.1); limb(p3(c + w * 0.3, -6.6, 33.8), p3(c + w * 1.9, -7.2, 34.6), 0.26, BRONZE, undefined, 0.1); }
    limb(p3(c, -6.3, 34.4), p3(c + 0.7, -5.2, 35.6), 0.14, GOLD);
    // eight little pinnacles round the attic
    for (const [du, v] of [[-10.6, -15], [10.6, -15], [-10.6, 5], [10.6, 5]]) turn(...at(c + du, v), [[up(22), 0.55], [up(23.6), 0.4], [up(24), 0.55], [up(25.6), 0.06]], WHITE);
  }

  // ---- the end wings: domed pavilion, giant colonnade before glass, domed pavilion; the roofs full of plant ---------------------------
  for (const e of [-1, 1]) {
    // between the high pavilion and the far end
    block(side(e, 62.5, 104, -16, 0), -0.5, 18.6, CREAM, ROOF);
    block(side(e, 80, 100, -0.3, 0.6), 0, 16, 0x33475a, ROOF, { wall: Wall.CURTAIN, floor: 0 });
    for (let k = 0; k < 5; k++) column(at(e * (82 + k * 4), 3.6), 0, 16.2, 0.72);
    block(side(e, 79.5, 100.5, -0.5, 4.8), 16.2, 19, TRIM, TRIM);
    band(side(e, 79.5, 100.5, -0.5, 4.8), 16.2, 16.9, 0.3);
    cornice(side(e, 62.5, 104, -16.6, 0.6), 19.2);
    block(side(e, 80, 100, -14.5, -7.5), 19.2, 19.9, DARK, ROOF);
    plant(e * 81, e * 99, -6, 2.5, 19.2, 46, 600 + e);
    for (let k = 0; k < 9; k++) limb(p3(e * (82 + k * 2), -3.5, 20.2), p3(e * (82 + k * 2), 1.5, 20.2), 0.14, 0xe9ebea);
    // the piers that divide the court side into windows
    const court = [at(e * 63, -17), at(e * 80.5, -17), at(e * 99.5, -16), at(e * 115, -17)];
    for (const [a, b, top] of [[0, 1, 6], [1, 2, 5], [2, 3, 6]]) { const [p, q] = e > 0 ? [court[a], court[b]] : [court[b], court[a]]; windows(a === 1 ? at(e > 0 ? 80.5 : -99.5, -16) : p, a === 1 ? at(e > 0 ? 99.5 : -80.5, -16) : q, 1, top); }
    for (let u = 80.5; u <= 99.5; u += 3.1) box(...at(e * u, -16.3), T, 0.55, 0.6, up(0), up(17.8), plain(TRIM, TRIM, { neon: SOFTLIT }));
    // the two domed pavilions: a big dome towards the road, a small one towards the court
    for (const [u0, u1, big, small] of [[63, 80.5, 75.5, 68], [99.5, 115, 107.5, 112]]) {
      block(side(e, u0, u1, -17, 4), -0.5, 21, CREAM, ROOF);
      for (const u of [u0 + 0.5, u1 - 0.5]) box(...at(e * u, -17.3), T, 0.9, 0.6, up(0), up(20.4), plain(TRIM, TRIM, { neon: SOFTLIT }));
      cornice(side(e, u0 - 0.5, u1 + 0.5, -17.6, 4.6), 21.4);
      for (const du of [-4.6, 4.6]) column(at(e * (big + du), 5.2), 0, 20.5, 0.6);
      turret(e * big, -0.8, 4.3, 24.6, 4.1, 21);
      turret(e * small, -12.2, 2.7, 24, 2.5, 21);
      if (e > 0) { niche(u1, -13, 1.5); niche(u1, -6, 1.5); windows(at(u1, -3), at(u1, 3.5), 1, 6); }
    }
    // the very end: a temple front of four columns under a gable
    block(side(e, 115, 116, -13.5, 0.5), -0.5, 17, WHITE, TRIM);
    for (const v of [-12.4, -8.4, -4.6, -0.6]) column(at(e * 118, v), 0, 17, 0.7);
    block(side(e, 115, 119, -13.5, 0.5), 17, 19.2, TRIM, TRIM);
    band(side(e, 115, 119, -13.5, 0.5), 17, 17.7, 0.3);
    gable(-6.5, 7.2, e > 0 ? 115 : -119.2, e > 0 ? 119.2 : -115, 19.2, 22.6, "u");
  }

  // ---- the two wings back to the canal: seven storeys, a domed turret at each corner, terraces at the canal end ------------------------
  for (const e of [-1, 1]) {
    const u0 = e > 0 ? 38 : -62, u1 = u0 + 24, mid = (u0 + u1) / 2;
    block(rect(u0, u1, -63, -14), -0.5, 22.6, CREAM, ROOF);
    cornice(rect(u0 - 0.6, u1 + 0.6, -63.6, -14), 23);
    // the two faces one sees: rows of windows and balconies between white piers
    windows(at(u1, -60.5), at(u1, -17), 2, 7); windows(at(u0 + 1.5, -63), at(u1 - 1.5, -63), 4, 7);
    for (let v = -60.5; v <= -17; v += 3.1) box(...at(u1 + 0.3, v), N, 0.45, 0.6, up(FLOOR), up(21.8), plain(TRIM, TRIM, { neon: SOFTLIT }));
    for (const u of [u0 + 0.5, u0 + 7.7, u1 - 7.7, u1 - 0.5]) box(...at(u, -63.3), T, 0.9, 0.6, up(FLOOR), up(21.8), plain(TRIM, TRIM, { neon: SOFTLIT }));
    // the roof: two brown slopes of felt, the line of plant along the middle
    block(rect(u0 + 2.2, mid - 1.8, -59, -18), 23, 23.4, DARK, ROOF);
    block(rect(mid + 1.8, u1 - 2.2, -59, -18), 23, 23.4, DARK, ROOF);
    plant(mid - 1.4, mid + 1.4, -57, -20, 23, 34, 700 + e);
    for (const du of [-0.9, 0.9]) limb(p3(mid + du, -56, 24.1), p3(mid + du, -20, 24.1), 0.22, 0x9aa0a2);
    for (const u of [u0 + 2.6, u1 - 2.6]) for (const v of [-61, -26]) turret(u, v, 2.6, 26.4, 2.4, 23);
    // the steps of the canal end
    rooms(rect(u0 + 3, u1 - 3, -67.5, -63), 13.2);
    cornice(rect(u0 + 2.5, u1 - 2.5, -68, -63), 13.6);
    rooms(rect(u0 + 6, u1 - 6, -70.5, -67.5), 6.6);
    cornice(rect(u0 + 5.6, u1 - 5.6, -71, -67.5), 7);
    // the arcade along the south-east face, under a lattice of white
    block(rect(u1, u1 + 4.6, -60, -23), -0.5, 5.6, CREAM, 0xb9ab98, { wall: Wall.ARCHES });
    cornice(rect(u1, u1 + 5, -60, -23), 5.8, false);
    for (let v = -58; v <= -26; v += 1.7) box(...at(u1 + 2.4, v), T, 4.6, 0.4, up(5.8), up(6.2), plain(TRIM, TRIM));
    // the eight-sided pavilions beside the canal end, one to each side of the wing, with their small domes
    for (const du of [-26, 26]) {
      const q = at(mid + du, -65.5), eight = (r: number) => Array.from({ length: 8 }, (_, k): P => [q[0] + Math.cos(k * 0.785 + 0.12) * r, q[1] + Math.sin(k * 0.785 + 0.12) * r]);
      rooms(eight(5.6), 10.4, { floor: 5 });
      // the lower roof round the one that looks to the shops, striped brown
      if (e > 0 && du > 0) { block(eight(8.6), 0, 5.6, CREAM, 0x8d6a54, { wall: Wall.ARCHES }); for (let k = -3; k <= 3; k++) box(...at(mid + du + k * 1.9, -65.5), N, 15 - Math.abs(k) * 2, 0.6, up(5.6), up(5.9), plain(0xc9b49a, 0xc9b49a)); }
      cornice(eight(6.2), 10.8, false);
      for (let k = 0; k < 8; k++) { const [x, y] = eight(5.9)[k]; turn(x, y, [[up(10.8), 0.3], [up(11.6), 0.4], [up(12.3), 0.06]], WHITE); }
      turret(mid + du, -65.5, 2.5, 12.6, 3, 10.4);
      statue(at(mid + du + 6.4, -65.5), 0, 2.8);
    }
  }
  // the link from each wing to the front, behind the high pavilions
  for (const e of [-1, 1]) { rooms(side(e, 34, 48, -22, -13), 21); cornice(side(e, 34, 48, -22.5, -13), 21.4); }

  // ---- the round white podium in the court, with the golden swirls on its roof ---------------------------------------------------------
  const q = at(-2.5, -23.5), half = (r: number) => { const a = (Math.atan2(N[1], N[0]) * 180) / Math.PI; return arc(q, r, a + 88, a + 272, 18); };
  block(half(10.6), -0.3, 4, WHITE, 0xf4efe2, { wall: Wall.ARCHES, neon: 0xc9a060 });
  cornice(half(11), 4.4, false);
  block(half(8.6), 4.4, 8.2, WHITE, 0xfbf7ee, { wall: Wall.PALACE, floor: 3.8 });
  cornice(half(9.2), 8.6, false);
  // three scrolls wound out of one point, dark on the white roof
  for (let j = 0; j < 3; j++) { const l = Array.from({ length: 22 }, (_, i): P => { const t = i / 21, a = j * 2.094 + t * 8.2, r = 1.9 * (1 - t * 0.75), [x, y] = at(-4, -27.8); return [x + Math.cos(j * 2.094) * 2.1 - Math.cos(a) * r * (j % 2 ? -1 : 1), y + Math.sin(j * 2.094) * 2.1 - Math.sin(a) * r]; }); for (let i = 0; i + 1 < l.length; i++) limb([...l[i], up(8.75)], [...l[i + 1], up(8.75)], 0.16, 0x6a6e70); }
  // the little white bridge from the podium towards the wheel
  box(...at(-2, -38), N, 9, 2.4, up(0.6), up(1.1), plain(TRIM, TRIM)); for (const du of [-1.2, 1.2]) box(...at(-2 + du, -38), N, 9, 0.18, up(1.1), up(2), plain(TRIM, TRIM, { airy: true }));

  // ---- the golden wheel gate over its fountain basin, facing the court -----------------------------------------------------------------
  const W = -66, hub = 8.6, rad = 6.2;
  const wheel = (a: number, r: number, dv = 0): P3 => p3(Math.cos(a) * r, W + dv, hub + Math.sin(a) * r);
  block(rect(-6.5, 6.5, W - 2.6, W + 2.6), 0, 1.2, TRIM, 0xfaf8f2);
  block(rect(-4.5, 4.5, W - 1.6, W + 1.6), 1.2, 2.2, TRIM, 0xfaf8f2);
  band(rect(-4.5, 4.5, W - 1.6, W + 1.6), 1.3, 1.8, 0.2);
  for (let k = 0; k < 5; k++) box(...at(0, W + 2.9 + k * 0.7), T, 4.2, 0.72, up(0), up(2 - k * 0.4), plain(CREAM, TRIM));
  for (const [r, t, c] of [[rad, 0.55, GOLD], [rad - 0.9, 0.24, GOLD2], [3.5, 0.3, GOLD], [1.6, 0.26, GOLD2], [0.6, 0.5, GOLD]]) for (let k = 0; k < 40; k++) limb(wheel((k / 40) * 6.2832, r), wheel(((k + 1) / 40) * 6.2832, r), t, c, 0xc99a3a);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832; limb(wheel(a, 0.6), wheel(a + (k % 2 ? 0.14 : -0.14), rad - 0.9), 0.1, k % 2 ? GOLD2 : GOLD, 0xc99a3a); }
  for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832; limb(wheel(a, 3.5), wheel(a + 0.2, rad - 0.9), 0.1, GOLD2, 0xc99a3a); }
  // the two curling creatures on top, and the name between them
  for (const d of [-1, 1]) {
    const l = [[1.6, hub + rad], [3.6, hub + rad + 1.4], [5.4, hub + rad + 0.9], [6, hub + rad - 0.6], [5, hub + rad - 1.5], [4.2, hub + rad - 0.7], [4.8, hub + rad - 0.3]];
    for (let i = 0; i + 1 < l.length; i++) limb(p3(d * l[i][0], W, l[i][1]), p3(d * l[i + 1][0], W, l[i + 1][1]), 0.4 - i * 0.04, GOLD, 0xc99a3a);
    limb(p3(d * 3.6, W, hub + rad + 1.4), p3(d * 2.2, W, hub + rad + 2.8), 0.3, GOLD2, 0xc99a3a, 0.08);
    limb(p3(d * 4.6, W, hub - rad + 1), p3(d * 5.8, W, 2.2), 0.5, GOLD, 0xc99a3a);
  }
  s.board(at(0, W)[0], at(0, W)[1] - 0.3, up(hub + rad + 0.6), "LEGENDS", 1, 0xfff4d0, 0xb98a2e, true);
  for (let k = 0; k < 14; k++) { const u = -8 + (k * 16) / 13; for (const dv of [-4, 4.2]) if (Math.abs(u) > 2.6 || dv < 0) turn(...at(u, W + dv), [[up(0), 0.14], [up(1.2 + 0.5 * (k % 2)), 0.1]], 0xe2f7fb); }

  for (const [u, v] of [[-30, -44], [-19, -57], [-8, -52], [8, -52], [20, -42], [30, -58], [-6, -35], [12, -32], [-28, -24], [28, -24]]) lamp(at(u, v), 3, true);
  for (const [x, y] of [[23630, 12510], [23642, 12493], [23652, 12482], [23622, 12478]]) lamp([x, y], 1.2);

  // ---- cafés under red parasols by the wheel, cypresses and clipped trees along the walks ----------------------------------------------
  for (const [u, v] of [[-17, -59], [-17, -54], [-12, -57], [-21, -56], [12, -59], [17, -55], [13, -53], [18, -60], [-30, -58], [30, -52], [27, -57]]) { const p = at(u, v); s.table([p[0] + 0.8, p[1] - 0.4], 0xf4efe4, u + v); s.parasol(p, 0xa8263e, 2.3); person(p[0] - 1.4, p[1] + 0.4, Math.round(u * 7 + v)); }
  for (const u of [-7.5, 7.5]) for (const v of [-56, -50, -44, -38]) s.tree(at(u, v), 0.75, "cypress", Math.round(u + v * 3), 5.2);
  for (const [u, v, r] of [[-9.5, -59, 1.7], [9.5, -59, 1.7], [-10, -38, 2.4], [-15, -34, 3], [-21, -46, 3.4], [-27, -41, 3], [-31, -48, 2.6], [-24, -30, 2.8], [-18, -53, 2.6], [-32, -34, 2.4], [-12, -25, 2], [-30, -26, 2.2], [21, -48, 2.2], [27, -35, 1.8], [10, -34, 1.6]]) s.tree(at(u, v), r, r > 2.1 ? "pine" : "leaf", Math.round(u * 11 + v));   // the dark trees of the court
  palm(at(-26, -55), 7); palm(at(24, -28), 6.5);

  // ---- the paving towards the canal (its bank and its trees are the avenue's): young clipped trees in rows before the pavilions --------
  for (const [u0, v0] of [[-36, -71], [13, -71], [86, -55]]) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) s.tree(at(u0 + i * 4.6, v0 - j * 3.6), 0.85, "bush", i * 7 + j + u0, 2.3);
  // the little pool between the eight-sided pavilion and the shops
  s.paint([[23601, 12497.5], [23605.5, 12500], [23608, 12495], [23603.5, 12492.5]], C.WATER);

  // ---- the low houses beside the end wings: the pergola garden to the south-east, the planted roof to the north-west -------------------
  const flat = (p: P[], h: number): P[] => p.map(([x, y]): P => [x - 0.12 * h, y - 0.68 * h]);
  const frame = flat([[23615, 12521], [23637, 12531], [23642, 12524], [23673, 12488], [23667, 12479.5], [23644, 12468.5]], 6);
  block(frame, -0.5, 5.6, CREAM, 0x8d6e5c, { wall: Wall.PALACE, floor: 5.4 });
  for (const l of [[[23615, 12521], [23637, 12531], [23642, 12524], [23629, 12516.5], [23648.7, 12479.5], [23664, 12486.5], [23667, 12479.5], [23644, 12468.5]]] as P[][]) block(ccw(flat(l, 6)), 5.6, 6.3, TRIM, 0xfbf8ef);
  const cross = (a: P, b: P, w: number) => { const [p, q] = flat([a, b], 6), l = Math.hypot(q[0] - p[0], q[1] - p[1]); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, [(q[0] - p[0]) / l, (q[1] - p[1]) / l], l, w, up(5.6), up(5.85), plain(0xcdbba6, 0xcdbba6)); };
  cross([23633, 12516], [23668, 12488], 1.8);
  for (const [a, b] of [[[23637, 12506], [23645, 12517]], [[23642, 12501], [23650, 12512]], [[23647, 12493], [23656, 12506]], [[23653, 12489], [23661, 12498]]] as [P, P][]) cross(a, b, 1.3);
  for (const [i, q] of flat([[23636, 12511], [23642, 12497], [23647, 12509], [23655, 12494], [23650, 12486], [23661, 12492], [23640, 12519], [23645, 12503]], 6).entries()) s.bush(q[0], q[1], 0.8, i + 800, up(5.6));
  for (const [i, q] of flat([[23638, 12500], [23652, 12501]], 6).entries()) box(q[0], q[1], N, 3.6, 3.6, up(7.8), up(8), plain(i ? 0xf4f1ea : 0xe6d9c2, i ? 0xf4f1ea : 0xe6d9c2, { airy: true }));
  // the mirrored house beyond the north-west wing: brown roof with beds of green
  const nw = flat([[23534, 12695], [23552, 12659], [23558, 12652], [23567, 12655.5], [23562, 12663], [23543.5, 12699.5]], 6);
  block(ccw(nw), -0.5, 5.6, CREAM, 0x94786a, { wall: Wall.PALACE, floor: 5.4 });
  for (const [a, b] of nw.map((p, i) => [p, nw[(i + 1) % nw.length]])) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l, 0.8, up(5.6), up(6.3), plain(TRIM, TRIM)); }
  for (const [i, q] of flat([[23541, 12694], [23544, 12689], [23547, 12684], [23552, 12674], [23554, 12670]], 6).entries()) s.bush(q[0], q[1], 1.3, i + 820, up(5.6));
  for (const q of flat([[23549, 12679], [23559, 12660]], 6)) box(q[0], q[1], T, 4, 3, up(5.6), up(7), plain(0xe9e4da, 0xf4f1ea));

  // beyond the north-west end, up to the mall: a second green roof in a white frame, a flat dark roof below it
  const court2 = flat([[23550.5, 12726.5], [23565.5, 12734.5], [23575, 12718], [23560, 12710]], 6), annex = flat([[23538, 12719], [23550.5, 12726], [23560, 12710], [23546, 12702.5]], 5);
  block(ccw(court2), -0.5, 6, CREAM, 0x6f8a58, { wall: Wall.PALACE, floor: 5.8 });
  block(ccw(annex), -0.5, 5, CREAM, 0x6f6c6a, { wall: Wall.PALACE, floor: 5.2 });
  for (const [r, top] of [[court2, 6], [annex, 5]] as [P[], number][]) for (const [i, a] of r.entries()) { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l + 0.5, 0.9, up(top), up(top + 0.6), plain(TRIM, TRIM)); }

  // ---- the shops with their terrace of chairs at the south-east corner ------------------------------------------------------------------
  const shop: P[] = [[23602.8, 12485.2], [23618.8, 12456], [23628.8, 12461.5], [23611, 12493]];
  block(ccw(shop), -0.5, 9.4, 0xeadfc8, 0x9a8c82, { wall: Wall.PALACE, floor: 4.6 });
  cornice(ccw(shop), 9.8, true, 0x9a8c82);
  for (const [x, y] of [[23614, 12476], [23617, 12471], [23621, 12463]]) box(x, y, T, 2, 1.6, up(9.8), up(10.8), plain(0xc3cacd, 0xe9ebea));
  const deck: P[] = [[23611, 12503], [23615, 12505], [23633.5, 12466], [23628.8, 12461.5]];
  block(ccw(deck), -0.5, 4.4, CREAM, 0xc9b9a0, { wall: Wall.ARCHES });
  for (let k = 0; k < 13; k++) for (const [j, w] of [0.28, 0.72].entries()) { const t = (k + 0.5) / 13, x = 23612.5 + (23630 - 23612.5) * t + 4 * w * 0.85, y = 12501 - 37 * t + 4 * w * 0.45; box(x, y, T, 1, 1, up(4.4), up(5.2), plain(0x6d5a48, (k + j) % 3 ? 0xe9e2d4 : 0x8a6a58)); if ((k * 3 + j) % 7 === 0) turn(x + 1, y, [[up(4.4), 0.34], [up(5.5), 0.22]], 0x8a5a40); }

  // ---- the white-framed court with the green roof at the south-east end ----------------------------------------------------------------
  const green = flat([[23685, 12495], [23698, 12472.5], [23716.5, 12481.5], [23703.5, 12505]], 6);
  block(ccw(green), -0.5, 6, CREAM, 0x6f8a58, { wall: Wall.PALACE, floor: 5.8 });
  for (const [a, b] of green.map((p, i) => [p, green[(i + 1) % green.length]])) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l + 0.6, 1.3, up(6), up(6.7), plain(TRIM, TRIM)); }
  block(ccw(flat([[23680.5, 12492.5], [23685, 12495], [23698, 12472.5], [23693.5, 12470]], 6)), -0.5, 6.4, TRIM, 0xfbf8ef);
  const tan = flat([[23703.5, 12505], [23716.5, 12481.5], [23724, 12485], [23711, 12508]], 6);
  block(ccw(tan), -0.5, 4.4, CREAM, 0xb7a48e);
  for (const [x, y] of [[23722, 12488], [23726.5, 12483], [23719.5, 12493]]) s.parasol([x, y], 0xf7f4ec, 2.4);

  // ---- the round court with its white pavilions ------------------------------------------------------------------------------------------
  const c0: P = [23525.5, 12664];
  for (const [x, y, l, w] of [[23514.5, 12672.5, 7, 4.6], [23522.5, 12676.5, 7.4, 4.6], [23532.5, 12675.5, 6, 5.6], [23539, 12667, 5, 9], [23507.5, 12662, 3.4, 3.4]]) {
    const d = Math.hypot(c0[0] - x, c0[1] - y), u: P = [-(c0[1] - y) / d, (c0[0] - x) / d], p: P[] = [[x + u[0] * l / 2, y + u[1] * l / 2], [x - u[0] * l / 2, y - u[1] * l / 2]];
    box(x, y, u, l, w, up(0), up(3.4), { wall: Wall.ARCHES, wc: WHITE, rc: 0xfaf8f2 });
    box(x, y, u, l + 0.8, w + 0.8, up(3.4), up(4), plain(TRIM, TRIM));
    band(ccw([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): P => [x + u[0] * a * (l / 2 + 0.4) - u[1] * b * (w / 2 + 0.4), y + u[1] * a * (l / 2 + 0.4) + u[0] * b * (w / 2 + 0.4)])), 3.4, 3.9, 0.25);
    box(x, y, u, l * 0.5, w * 0.5, up(4), up(4.6), plain(TRIM, 0xf2f0ea));
    for (const q of p) turn(...q, [[up(4), 0.4], [up(4.9), 0.3], [up(5.6), 0.05]], WHITE);
  }
  turn(23539, 12655.5, [[up(0), 3.4], [up(3), 3.4], [up(3.4), 3.7], [up(4.4), 2.4], [up(5), 0.1]], 0xf7f6f2);
  turn(...c0, [[up(0), 2.2], [up(0.8), 2.2], [up(0.9), 0.9], [up(2.6), 0.7], [up(3), 1.3], [up(3.3), 0.4]], CREAM); statue(c0, 2.2, 2.6, BRONZE);
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3; box(c0[0] + Math.cos(a) * 6.8, c0[1] + Math.sin(a) * 6.8, [-Math.sin(a), Math.cos(a)], 2.2, 0.7, up(0), up(0.7), plain(0x8a6a48, 0xb98a5c)); }
  for (const [i, [x, y, r]] of ([[23506, 12684, 3.4], [23511, 12690, 4], [23517, 12686, 3.6], [23516, 12693, 3], [23522, 12690, 4.2], [23528, 12686, 3.4], [23525, 12694, 2.8], [23511, 12682, 2.8], [23531, 12692, 2.6]] as [number, number, number][]).entries()) s.tree([x, y], r, i % 3 ? "pine" : "leaf", i + 860);

  // small clipped bushes and flowers along the lawns' edges
  for (const l of [[[23628, 12667], [23634, 12662], [23636, 12656]], [[23652, 12655], [23660, 12650], [23663, 12642]], [[23636.5, 12642], [23643, 12633], [23646, 12626]], [[23643, 12606], [23646, 12598], [23648, 12590]], [[23663, 12610], [23665, 12604], [23667, 12600]], [[23681, 12617], [23686, 12608], [23690, 12601]], [[23678, 12588], [23686, 12580], [23690, 12574]]] as P[][]) walk(l, 2.3, 0.5, (x, y, _dx, _dy, k) => s.tree([x, y], 0.75, "bush", Math.round(k * 3 + x), 1.1));

  // ---- in front: the horseman on his pedestal, gate posts, flags, the lamps along the drive ------------------------------------------
  const mon: P = [23665.8, 12620.5];
  box(...mon, T, 7, 5.6, up(0), up(1), plain(CREAM, TRIM)); box(...mon, T, 4.8, 3.6, up(1), up(4.8), plain(WHITE, TRIM, { neon: SOFTLIT })); box(...mon, T, 5.6, 4.4, up(4.8), up(5.6), plain(TRIM, TRIM, { neon: WARM }));
  const hp = (f: number, h: number, sideways = 0): P3 => [mon[0] + N[0] * f + T[0] * sideways, mon[1] + N[1] * f + T[1] * sideways, up(h)];
  limb(hp(-1.2, 7.4), hp(1, 7.7), 0.65, BRONZE);
  for (const [f, w] of [[-1.2, -0.3], [-0.9, 0.3], [0.9, -0.3]]) limb(hp(f, 7.2, w), hp(f, 5.6, w), 0.18, BRONZE);
  limb(hp(1, 7.3, 0.3), hp(1.9, 6.5, 0.3), 0.18, BRONZE); limb(hp(0.9, 7.9), hp(1.7, 9.2), 0.34, BRONZE); limb(hp(1.7, 9.2), hp(2.4, 8.6), 0.26, BRONZE); limb(hp(-1.4, 7.6), hp(-2.2, 6.4), 0.16, BRONZE);
  limb(hp(-0.1, 8), hp(-0.1, 9.8), 0.34, BRONZE); limb(hp(-0.1, 10.2), hp(-0.1, 10.4), 0.3, BRONZE); limb(hp(0, 9.4), hp(1.2, 10.6, 0.4), 0.12, BRONZE);
  for (const [x, y] of [[23684.5, 12633], [23696.5, 12613], [23690.5, 12636], [23702.5, 12616]]) { box(x, y, T, 1.3, 1.3, up(0), up(3.2), plain(WHITE, TRIM)); turn(x, y, [[up(3.2), 0.5], [up(3.8), 0.55], [up(4.2), 0.1]], WHITE); }
  for (const [x, y] of [[23679.5, 12622], [23686.5, 12610]]) rod([x, y], up(1), [x - 3.4, y + 5.6], up(1.1), 0.12, 0xc23a34);
  s.flags([[23655, 12665], [23671, 12637]], 6); s.flags([[23695, 12596], [23712, 12565]], 6, [0xf4f4f0, 0x2f5f9e, 0xd23b2e]);
  for (const l of [...OVALS, DRIVE]) walk([...l, l[0]], 7.5, 2, (x, y) => lamp([x, y], 1.1));
  walk(KERB_NE.map(([x, y]): P => [x + 3.2, y + 2]), 26, 9, (x, y) => lamp([x, y], 7, false));
  // small white posts along the median, and the black fence
  walk(KERB_NE.map(([x, y]): P => [x + 3, y + 1.9]), 9, 4, (x, y) => turn(x, y, [[heightAt(x, y), 0.3], [heightAt(x, y) + 1.1, 0.24], [heightAt(x, y) + 1.35, 0.08]], WHITE));
  walk(KERB_NE.map(([x, y]): P => [x + 2.2, y + 1.4]), 2.4, 0, (x, y, dx, dy) => { const g = heightAt(x, y); rod([x, y], g, [x, y], g + 1.4, 0.07, 0x2b2f33); rod([x, y], g + 1.3, [x + dx * 2.4, y + dy * 2.4], g + 1.3, 0.05, 0x2b2f33); });

  // ---- trees and planting of the front ------------------------------------------------------------------------------------------------
  for (const [i, [x, y, r, k]] of ([[23624, 12678, 5.6, 0], [23620, 12672, 3, 0], [23583.5, 12727, 4.4, 1], [23591, 12734, 4.6, 1], [23686, 12565, 6, 0], [23714, 12512, 8.4, 0], [23728, 12505, 8, 0], [23735, 12515, 6.2, 0], [23721, 12494, 5.6, 0], [23740, 12501, 5, 0], [23690, 12508, 4.6, 1], [23740, 12490, 2.6, 1]] as [number, number, number, number][]).entries()) s.tree([x, y], r, k ? "leaf" : "pine", i + 900, r * 1.5 + 1.5);
  // rows of round clipped shrubs on the lawns, a little out from the end wings; the zigzag border of the south-east car park
  for (const [i, u] of [66, 71, 79, 84, 89, 94, 99, 104, 112].entries()) for (const e of [-1, 1]) s.tree(at(e * u, 15.5 + (i % 2)), 1.25, "bush", i + 940 + e, 2.4);
  walk([[23694.5, 12551], [23699, 12539], [23698.5, 12532], [23704, 12524], [23706, 12517], [23711, 12512]], 2.1, 0, (x, y, _dx, _dy, k) => s.tree([x + (Math.round(k / 2.1) % 2) * 1.6, y], 0.8, "bush", Math.round(k) + 920, 1.3));
  for (const [i, [x, y]] of [[23622, 12668], [23627, 12660], [23631, 12656], [23658, 12652], [23664, 12646], [23680, 12611], [23682, 12607], [23700, 12526], [23704, 12519], [23694, 12584], [23690, 12588]].entries()) s.tree([x, y], 0.9, "cypress", i + 960, 3.6);
  for (const [i, [u, v]] of [[-30, 13], [-23, 14], [23, 14], [30, 13]].entries()) s.tree(at(u, v), 1.6, "bush", i + 980, 2.6);
  // cars: in the two car parks, and drawn up before the doors
  for (const [i, [x, y]] of [[23608, 12724], [23613.5, 12716], [23617, 12718.5], [23627, 12698.5], [23631.5, 12690.5], [23705, 12573.5], [23708, 12567.5], [23710.5, 12561], [23716, 12551.5], [23703.5, 12548.5], [23705.5, 12540], [23708.5, 12537.5], [23722.5, 12541.5], [23713.5, 12527.5]].entries()) car(x, y, i % 3 ? N : [-N[0], -N[1]], 1000 + i);
  for (const [i, [x, y]] of [[23629, 12617.5], [23634, 12609.5], [23637.5, 12604], [23645.5, 12594.5], [23650, 12589.5]].entries()) car(x, y, T, 1100 + i);
  // people: at the doors, in the court, on the paving behind
  s.crowd([at(-7, 4), at(7, 4), at(7, 16), at(-7, 16)], 10, 61); s.crowd(rect(-8, 8, -58, -40), 16, 62); s.crowd(rect(8, 34, -62, -46), 14, 63); s.crowd(rect(68, 100, -52, -40), 4, 64); s.crowd(arc(c0, 12, 0, 360, 12), 10, 65);
}

export const kingdom: Resort = {
  name: "kingdom", zone: ZONES.kingdom,
  pools: [
    // the canal where it crosses this zone's corner, between the castle's basin and the avenue's head (OpenStreetMap 924709082)
    { p: [[23499.8, 12643], [23504.5, 12628], [23511, 12621], [23519, 12625.5], [23508.5, 12645]], bathers: false },
    { p: [[23573, 12552], [23571, 12555], [23569, 12554], [23565, 12558], [23563, 12563], [23560, 12571], [23569, 12576], [23574, 12570], [23578, 12567], [23580, 12560], [23580, 12556]], rim: 1, bathers: false },
  ],
  ground, shapes,
  // every tree is set out by hand: the crowns found from above here are mostly the building's own shadows and domes
  tree: () => null,
};
