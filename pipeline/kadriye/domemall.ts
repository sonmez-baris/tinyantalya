// The southern middle of the Land of Legends shopping centre: the many-cornered cream block under the great ribbed silver dome (34 m across)
// with three barrel vaults running out of it, the big block north of it, the dark glass vault of the entrance from the road, the red-brown
// pavilion beside it, the walk along the canal, lawns, taxi bay and road. Measured off the satellite pictures of 2026 and photographs of the
// Chimera basin, the avenue and the drone views. Tall things lean in the satellite picture: a roof h metres up is seen 0.1 h to the right of
// and 0.65 h above the place where it stands, so roofs are read off and brought down to their feet by `up`. The facade with the park's name
// looks north-west over the basin; from the south only its top is seen, its twin of three tall arches faces the canal.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, thick } from "../grid.ts";
import { rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

/** Stone of the walls, white of the mouldings, the flat roofs, the dark lattice in the arches, shop glass, silver of the vaults. */
const CREAM = 0xeaddc4, WHITE = 0xf6f3ea, ROOF = 0xa89c97, ROOF2 = 0xb6aba3, LATTICE = 0x2f2a2c, GLASS = 0x40525e, SILVER = 0xbcc0c6, WARM = 0xffc878;
const up = (h: number, p: P[]): P[] => p.map(([x, y]): P => [x - 0.1 * h, y - 0.65 * h]);

// The south face of the dome block along the canal: s metres from its western corner.
const SOUTH: P = [23667, 12335.5], SU: P = [0.894, -0.447];
const south = (s: number, back = 0): P => [SOUTH[0] + SU[0] * s - SU[1] * back, SOUTH[1] + SU[1] * s + SU[0] * back];

const DOMEBLOCK: P[] = [[23649, 12354], [23657, 12341.5], south(0), south(15), south(15, 3), south(23, 3), south(23), south(48), south(48, 3), south(55, 3), south(55), south(63.5),
  [23726, 12304.5], [23750, 12313], [23770, 12321.5], [23777, 12333.5], [23771, 12342.5], [23763, 12356.5], [23761, 12368], [23755, 12376], [23749, 12390.5],
  [23743.7, 12393], [23735.7, 12406.5], [23725.7, 12400.2], [23723.7, 12405.5], [23732.7, 12412.2], [23729.7, 12416.2], [23716.7, 12420.5], [23701.4, 12412.2], [23702.7, 12406.5], [23697.7, 12404.5], [23696, 12408.5], [23687.4, 12404.2],
  [23669.7, 12397.5], [23667, 12391], [23653, 12363]];
const NORTHBLOCK: P[] = [[23640.9, 12413.8], [23661.1, 12404.2], [23719.4, 12437.1], [23722.8, 12431.9], [23727.8, 12430.9], [23735.8, 12433.6], [23752.4, 12396.9], [23756.8, 12390.9], [23761.8, 12395.4],
  [23755.8, 12409.9], [23762.8, 12415.9], [23767.6, 12421.4], [23754.5, 12441.7], [23748.7, 12452.9], [23741.7, 12455.4], [23753.4, 12461.4], [23744.3, 12478.2],
  [23684, 12443.7], [23683.5, 12448.3], [23674.4, 12444.2], [23666.3, 12457.4], [23660.2, 12454.3], [23656.2, 12461.4], [23626.8, 12447.3]];

/** What stands on a face of a building seen from the south: arched windows, bands, balconies. The face runs from `a` to `b`, its outside on the right. */
function front(s: Stage, a: P, b: P) {
  const { box, heightAt, plain } = s, u = unit(a, b), n: P = [u[1], -u[0]], g = heightAt(...a), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (d: number, off: number): P => [a[0] + u[0] * d + n[0] * off, a[1] + u[1] * d + n[1] * off];
  /** A slab lying on the face from d0 to d1, between two heights, standing `off` metres out. */
  const slab = (d0: number, d1: number, h0: number, h1: number, off: number, c: number, neon?: number, thick = 0.18) => box(...at((d0 + d1) / 2, off), u, d1 - d0, thick, g + h0, g + h1, plain(c, c, { airy: true, neon }));
  /** An opening with a round head: from `from` to the spring of the arch at `spring`, then `rise` higher in the middle. */
  const arch = (d: number, w: number, from: number, spring: number, rise: number, off: number, c: number, neon?: number) => { for (let x = -w / 2; x < w / 2 - 0.01; x += 0.34) { const m = Math.min(w / 2, x + 0.17); slab(d + x, d + Math.min(w / 2, x + 0.36), from, spring + rise * Math.sqrt(Math.max(0, 1 - (m / (w / 2)) ** 2)), off, c, neon); } };
  /** A tall arched window of the avenue: white moulding, dark lattice, a shop below with its awning. */
  const window = (d: number, w: number, top: number, awning?: number, shop = true) => {
    const spring = top - w / 2;
    arch(d, w + 1.1, 0, spring, w / 2 + 0.55, 0.12, WHITE, 0x9a7a58);
    arch(d, w, 0, spring, w / 2, 0.26, LATTICE);
    for (const e of w > 3 ? [-w / 4, 0, w / 4] : [0]) slab(d + e - 0.08, d + e + 0.08, 3.6, spring + Math.sqrt(Math.max(0, 1 - (e / (w / 2)) ** 2)) * w / 2 - 0.15, 0.36, 0x6a625c);
    slab(d - w / 2, d + w / 2, spring - 0.08, spring + 0.1, 0.38, 0x6a625c);
    if (!shop) return;
    slab(d - w / 2 + 0.2, d + w / 2 - 0.2, 0, 3.1, 0.4, GLASS, WARM);
    for (let x = -w / 2 + 0.2; x <= w / 2 - 0.2; x += (w - 0.4) / Math.max(1, Math.round(w / 1.6))) slab(d + x - 0.06, d + x + 0.06, 0, 3.1, 0.52, 0xd9d2c4);
    slab(d - w / 2, d + w / 2, 3.1, 3.7, 0.44, 0x2a2628);
    if (awning !== undefined) slab(d - w / 2 + 0.2, d + w / 2 - 0.2, 3, 3.45, 1, awning, undefined, 1.3);
  };
  /** String courses and the cornice with its posts, for a face `h` metres high. */
  const mouldings = (h: number, from = 0, to = len) => {
    slab(from, to, h - 0.35, h + 0.15, 0.3, WHITE, 0xc8a878);
    slab(from, to, h - 1.5, h - 1.3, 0.12, WHITE);
    slab(from, to, 0, 0.5, 0.1, 0xc9bda8);
    for (let d = from + 0.4; d < to; d += 3.2) slab(d, d + 0.5, h + 0.8, h + 1.25, -0.1, WHITE);
  };
  const lantern = (d: number, h = 3.9) => slab(d - 0.22, d + 0.22, h, h + 0.75, 0.45, 0x2b2a2e, 0xffd890);
  /** A balcony on the upper floor under a wooden pergola, with columns and plants. */
  const loggia = (d0: number, d1: number, floor: number, top: number, deep = 2.6) => {
    box(...at((d0 + d1) / 2, -deep / 2), u, d1 - d0, deep, g + floor - 0.5, g + floor, plain(WHITE, 0xc9bda8));
    slab(d0, d1, floor, floor + 1, 0, 0x4a4446);
    slab(d0, d1, floor + 1, floor + 1.15, 0.05, WHITE);
    for (const d of [d0 + 0.3, (d0 + d1) / 2, d1 - 0.3]) box(...at(d, -0.25), u, 0.5, 0.5, g + floor, g + top, plain(WHITE, WHITE, { airy: true }));
    box(...at((d0 + d1) / 2, -0.2), u, d1 - d0, 0.45, g + top, g + top + 0.4, plain(0x8a5f46, 0x9a6f52, { airy: true }));
    for (let d = d0 + 0.4; d < d1; d += 0.9) box(...at(d, -deep / 2), n, deep + 0.5, 0.25, g + top + 0.4, g + top + 0.6, plain(0x8a5f46, 0x9a6f52, { airy: true }));
    for (let d = d0 + 1.2; d < d1 - 0.8; d += 2.1) s.add({ k: "tree", x: at(d, -0.8)[0], y: at(d, -0.8)[1], b: g + floor, r: 0.65, h: 1.1, kind: "bush", seed: Math.round(d * 9 + a[0]) });
  };
  return { at, slab, arch, window, mouldings, lantern, loggia, len, u, n };
}

/** A flat roof's thin patch: another membrane, gravel, a painted line. */
const patch = (s: Stage, p: P[], z: number, c: number) => s.prism(ccw(p), s.heightAt(...p[0]) + z - 0.2, s.heightAt(...p[0]) + z + 0.06, s.plain(c, c, { airy: true }));
const line = (s: Stage, a: P, b: P, z: number, c = WHITE, w = 0.45) => { const u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s.box(...m, u, Math.hypot(b[0] - a[0], b[1] - a[1]), w, s.heightAt(...m) + z, s.heightAt(...m) + z + 0.3, s.plain(c, c, { airy: true })); };
/** An air handler or a duct, given where the satellite sees its top. */
const unitOnRoof = (s: Stage, seen: P, l: number, w: number, roof: number, h: number, c = 0xdfe0de, u: P = [0.894, -0.447]) => { const [q] = up(roof + h, [seen]), g = s.heightAt(...q); s.box(...q, u, l * 1.2, w * 1.2, g + roof, g + roof + h * 1.15, s.plain(0x9aa0a4, c)); };
/** A raised glazed skylight. */
const skylight = (s: Stage, seen: P, l: number, w: number, roof: number, u: P) => { const [q] = up(roof + 2, [seen]), g = s.heightAt(...q); s.box(...q, u, l, w, g + roof, g + roof + 1.8, s.plain(WHITE, WHITE)); s.box(...q, u, l - 1, w - 1, g + roof + 1.8, g + roof + 2, s.plain(0x8fa0a4, 0x8fa6ac)); };
/** A light well or a roof terrace: white walls round a dark floor, open towards no side. */
const well = (s: Stage, seen: P, l: number, w: number, roof: number, u: P) => {
  const [q] = up(roof, [seen]), g = s.heightAt(...q), v: P = [-u[1], u[0]];
  s.box(...q, u, l, w, g + roof - 0.2, g + roof + 0.12, s.plain(0x56535a, 0x58565f, { airy: true }));
  for (const e of [-1, 1]) { s.box(q[0] + v[0] * e * w / 2, q[1] + v[1] * e * w / 2, u, l + 1.1, 1.1, g + roof - 0.2, g + roof + 1.6, s.plain(WHITE, WHITE)); s.box(q[0] + u[0] * e * l / 2, q[1] + u[1] * e * l / 2, v, w, 1.1, g + roof - 0.2, g + roof + 1.6, s.plain(WHITE, WHITE)); }
};

/** The three barrel vaults, out of the dome to the facade of the name, to the canal and to the lane in the east. */
function vaults(s: Stage, C0: P) {
  const g = s.heightAt(...C0);
  for (const [end, half, from] of [[[23661.5, 12376.5], 5.8, 15], [[23702.5, 12322], 5.2, 15], [[23751, 12371.5], 5.6, 15]] as [P, number, number][]) {
    const u = unit(C0, end), d = Math.hypot(end[0] - C0[0], end[1] - C0[1]), v: P = [-u[1], u[0]], at = (a: number, b: number): P => [C0[0] + u[0] * a + v[0] * b, C0[1] + u[1] * a + v[1] * b];
    const m = (from + d) / 2, l = d - from;
    s.prism(rect(at(m, 0), u, l, half * 2 - 0.5), g + 13, g + 16.2, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x3b4854, rc: 0x3b4854 });
    for (let a = from + 1; a < d; a += 1.9) for (const e of [-half + 0.2, half - 0.2]) s.box(...at(a, e), u, 0.22, 0.15, g + 13, g + 16.2, s.plain(0xc9ccd0, 0xc9ccd0, { airy: true }));
    for (const e of [-half + 0.18, half - 0.18]) s.box(...at(m, e), u, l, 0.1, g + 14.5, g + 14.7, s.plain(0x8d99a4, 0x8d99a4, { airy: true }));
    s.prism(rect(at(m, 0), u, l, half * 2), g + 16, g + 16.5, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.52, wc: 0xd9dbdd, rc: SILVER });
    for (const e of [-half, half]) s.box(...at(m, e), u, l, 0.4, g + 16.2, g + 16.65, s.plain(WHITE, WHITE, { airy: true }));
  }
}

/** The great dome: a white drum, a low silver cap sewn of ribs with its ring of dark slots, and the lantern's eye on top. */
function dome(s: Stage, [x, y]: P) {
  const g = s.heightAt(x, y), R = 16.6, H = 10, RS = (R * R + H * H) / (2 * H), r = (h: number) => Math.sqrt(Math.max(0, RS * RS - (RS - H + h) ** 2));
  // by night the cap is floodlit blue-grey like the small domes of the avenue, its ring of slots darker
  const band = (h0: number, h1: number, gores: number[], neon = 0x3a486a) => s.add({ k: "lathe", x, y, prof: Array.from({ length: 9 }, (_, k): P => { const h = h0 + ((h1 - h0) * k) / 8; return [g + 19 + h, r(h)]; }), tex: Tex.PLAIN, c: gores[0], gores, seed: 7, neon });
  s.add({ k: "lathe", x, y, prof: [[g + 12, 17.4], [g + 17.4, 17.4], [g + 17.5, 17.9], [g + 18.1, 17.9], [g + 18.2, 17], [g + 19, 17], [g + 19.05, 16.6]], tex: Tex.PLAIN, c: 0xf2eee2, seed: 3, lit: true });
  for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.2832, q: P = [x + Math.cos(a) * 17.45, y + Math.sin(a) * 17.45]; if (Math.sin(a) < 0.3) s.box(...q, [-Math.sin(a), Math.cos(a)], 0.7, 0.25, g + 13, g + 17.4, s.plain(WHITE, WHITE, { airy: true, neon: 0xc8a878 })); }
  const ribs = (slot: number) => Array.from({ length: 96 }, (_, i) => (i % 6 === 0 ? slot : i % 6 === 3 ? 0xd4d6da : SILVER));
  band(0, 1.6, ribs(0xb0b4bb)); band(1.6, 5.4, ribs(0x4a525e), 0x2a344e); band(5.4, 9.55, ribs(0xb6bac1));
  s.turn(x, y, [[g + 28.4, 3.1], [g + 29.1, 3.05], [g + 29.15, 2.6]], 0x444b55);
  s.turn(x, y, [[g + 29.15, 1.7], [g + 29.7, 1.55], [g + 30.3, 0.9], [g + 30.6, 0.15]], 0xe3e5e8);
}

function domeBlock(s: Stage) {
  const { prism, box, heightAt, plain } = s, g = heightAt(23716, 12354), flat = { wall: Wall.PLAIN, roof: Roof.FLAT, wc: CREAM, rc: ROOF };
  prism(ccw(DOMEBLOCK), g - 0.6, g + 13, flat);
  // membranes of the roof: the pale one north-west of the dome, lighter ones in the south-east, the gravel left lying
  patch(s, up(13, [[23670, 12395], [23675, 12404], [23698, 12404], [23700, 12397], [23696, 12382], [23690, 12379.5], [23675, 12386.5]]), 13, 0xeee6d0);
  patch(s, up(13, [[23691, 12412], [23697, 12415.5], [23703, 12404], [23702, 12395], [23696, 12391], [23690, 12400]]), 13.02, 0xcfc4b2);
  patch(s, up(13, [[23709, 12409], [23720, 12416], [23724, 12412], [23713, 12405]]), 13.02, 0xe6dccb);
  patch(s, up(13, [[23728, 12345], [23752, 12356], [23765, 12352], [23769, 12338], [23762, 12322], [23745, 12315], [23724, 12320], [23716, 12340]]), 13, ROOF2);
  for (let k = 0; k < 70; k++) unitOnRoof(s, [23691 + hash(k, 41) * 11, 12397 + hash(k, 42) * 15 - hash(k, 41) * 5], 0.4 + hash(k, 43), 0.5, 13, 0.25, hash(k, 44) < 0.5 ? 0x8d8684 : hash(k, 44) < 0.8 ? 0xbdb2a6 : 0xeeeae0);
  // ducts that run between the units of the south-eastern cluster
  for (const [a, b] of [[[23742.5, 12345], [23752, 12334]], [[23745, 12338], [23756, 12344]], [[23727, 12330], [23738, 12321]]] as [P, P][]) line(s, ...(up(13.6, [a, b]) as [P, P]), 13.1, 0xc4c8ca, 0.7);
  // the white ridges that part the roofs
  for (const [a, b] of [[[23716, 12383], [23737, 12394]], [[23731, 12358], [23740, 12340]], [[23740, 12352], [23757, 12361]], [[23683, 12368], [23674, 12351]], [[23707, 12341], [23721, 12335]], [[23729, 12343], [23716, 12318]]] as [P, P][]) line(s, ...(up(13, [a, b]) as [P, P]), 13);
  // roof plant: the clusters as the satellite has them
  for (const [x, y, l, w, h] of [[23665, 12375.5, 2.6, 1.6, 1.4], [23667, 12373, 2, 2, 1.6], [23664.5, 12372, 2.2, 1.2, 1.2], [23669, 12366, 2.4, 1.8, 1.3], [23668, 12363, 1.6, 1.6, 2], [23673, 12361.5, 4.6, 2.8, 1.5], [23660, 12354.5, 2.8, 2.4, 1.6], [23662.5, 12352, 1.4, 1.4, 1],
    [23689, 12349, 3, 1.8, 1.1], [23688, 12345, 2.2, 1.6, 1.4], [23686, 12343.5, 1.4, 1.4, 1], [23744.5, 12343, 2.4, 1.8, 1.5], [23747.5, 12340.5, 2.6, 2, 1.7], [23750, 12344, 2, 1.6, 1.2], [23752, 12337.5, 2.2, 1.8, 1.6], [23755, 12335, 2.6, 1.8, 1.4], [23743, 12336.5, 2, 1.4, 1.1],
    [23748, 12335, 2.4, 2.4, 2], [23753, 12341, 1.6, 1.4, 1.1], [23728, 12327, 2.2, 1.6, 1.2], [23731.5, 12324.5, 2, 2, 1.5], [23734, 12322.5, 2.6, 1.6, 1.2], [23735, 12328, 0.8, 4, 0.7], [23737, 12324, 3.6, 0.8, 0.9], [23733, 12331, 1.2, 1.2, 1], [23737.5, 12332, 1.6, 1, 0.9],
    [23712, 12402, 2.2, 1.8, 1.4], [23714.5, 12400, 1.6, 1.6, 1.2], [23708, 12399, 1.4, 1.2, 1], [23756, 12367, 1.4, 1.2, 1], [23738, 12348, 1.4, 1.4, 1.1],
    [23746, 12346, 1.4, 1.2, 0.9], [23754, 12338.5, 1.2, 1.6, 1], [23741, 12339.5, 1.2, 1.2, 0.8], [23757, 12332.5, 1.4, 1.2, 1.2], [23730, 12330, 1.4, 1, 0.9], [23725.5, 12325, 1.2, 1.2, 1], [23671, 12372, 1.2, 1, 0.8], [23665.5, 12369, 1, 1.6, 1]]) unitOnRoof(s, [x, y], l, w, 13, h);
  for (const [x, y, l, w, u] of [[23705.5, 12405, 4.4, 3.4, [0.894, 0.447]], [23739, 12350.5, 6, 4.4, [0.894, 0.447]], [23673.5, 12362, 3.6, 2.6, [0.894, -0.447]]] as [number, number, number, number, P][]) skylight(s, [x, y], l, w, 13, u);
  for (const [x, y, l, w, u] of [[23729.5, 12418, 8, 5, [0.894, 0.447]], [23740.5, 12397, 9, 6, [0.45, -0.89]], [23759.5, 12365, 7, 5.4, [0.45, -0.89]], [23765.5, 12352.5, 7, 5.4, [0.45, -0.89]], [23762, 12329.5, 7, 6.2, [0.45, -0.89]], [23747.5, 12322.5, 7, 5, [0.45, -0.89]], [23666, 12349, 9, 4.8, [0.45, 0.89]], [23658.5, 12377.5, 5, 3.4, [0.45, 0.89]]] as [number, number, number, number, P][]) well(s, [x, y], l, w, 13, u);
  // the white head wall where the eastern vault ends, and the raised white block north of it
  { const u: P = [0.447, -0.894]; box(23752.4, 12371.6, u, 13, 1.6, g + 13, g + 19.4, plain(CREAM, WHITE)); box(23752.4, 12371.6, u, 13.6, 2.2, g + 19.4, g + 19.9, plain(WHITE, WHITE)); const [q] = up(16.5, [[23750.5, 12393.5]]); box(...q, u, 7, 4.5, g + 13, g + 16.5, plain(CREAM, WHITE)); box(...q, u, 7.6, 5.1, g + 16.5, g + 17, plain(WHITE, 0xe2ded2)); }

  const C0: P = [23716, 12354];
  vaults(s, C0);
  dome(s, C0);
  // the white curved walls that shoulder the drum between the vaults
  for (const [p, h] of [[[[23696.5, 12352], [23697.5, 12347], [23700.5, 12343], [23701.8, 12344], [23699, 12348], [23698, 12352]], 16.5], [[[23727.5, 12343], [23731.5, 12347], [23733.5, 12352], [23732, 12352.5], [23730, 12348], [23726.5, 12344.5]], 16]] as [P[], number][]) prism(ccw(up(13, p)), g + 12.8, g + h, plain(WHITE, WHITE));

  // the block of the name: a tall screen over the basin with an attic piece at either end
  const nu: P = [0.447, 0.894], na: P = [23653, 12363], nb: P = [23667, 12391], back = (q: P, d: number): P => [q[0] + nu[1] * d, q[1] - nu[0] * d];
  prism(ccw([na, back(na, 6), back(nb, 6), nb]), g - 0.6, g + 19, { ...flat, rc: ROOF2 });
  for (const q of [[23655.4, 12366.4], [23664.6, 12386.6]] as P[]) { const m = back(q, 3); box(...m, nu, 9.5, 6.4, g + 19.8, g + 21.6, plain(WHITE, WHITE)); box(...m, nu, 10, 6.9, g + 21.6, g + 21.95, plain(WHITE, 0xe2ded2)); for (let d = -4.2; d <= 4.3; d += 1.4) box(m[0] - nu[1] * 3.25 + nu[0] * d, m[1] + nu[0] * 3.25 + nu[1] * d, nu, 0.35, 0.12, g + 20.1, g + 21.3, plain(0xb9b4a8, 0xb9b4a8, { airy: true })); }
  { const f = front(s, na, back(na, 6)); f.mouldings(19); f.window(3.2, 3, 15.5, undefined, false); f.lantern(0.6, 7); }

  // its twin over the canal: one broad arch between two tall narrow ones
  const ca = south(22.5, -0.6), cb = south(47.5, -0.6);
  prism(ccw([ca, cb, south(47.5, 5.5), south(22.5, 5.5)]), g - 0.6, g + 17.5, flat);
  for (const d of [26.5, 43.5]) { const m = south(d, 2.4); box(...m, SU, 8, 5.8, g + 18.3, g + 19.2, plain(WHITE, 0xe2ded2)); }
  {
    const f = front(s, ca, cb); f.mouldings(17.5); f.slab(0, f.len, 10.6, 10.9, 0.1, WHITE);
    f.window(3.9, 3.4, 15.6, 0xe9e2d4); f.window(12.4, 8, 14.6); f.window(20.9, 3.4, 15.6, 0xa8252c);
    for (const d of [0.7, 6.8, 18, 24.2]) f.lantern(d);
    for (const d of [0, 7.2, 17.6, 24.6]) f.slab(d, d + 0.45, 0.5, 16, 0.18, WHITE, 0x9a7ad8);
  }
  { const f = front(s, south(0), south(15)); f.mouldings(13); f.window(4, 5.4, 10.2, 0xe9e2d4); f.window(11, 5, 10.2); f.lantern(0.5); f.lantern(7.6); f.lantern(14.4); }
  { const f = front(s, south(15, 3), south(23, 3)); f.window(4, 5.6, 5.6, 0xa8252c); front(s, south(15), south(23)).loggia(0, 8, 6.4, 10.6, 3); front(s, south(15), south(23)).slab(0, 8, 5.7, 6.4, 0.1, WHITE); }
  { const f = front(s, south(48, 3), south(55, 3)); f.window(3.5, 4.8, 5.4); const o = front(s, south(48), south(55)); o.loggia(0, 7, 6.4, 10.4, 3); o.slab(0, 7, 5.7, 6.4, 0.1, WHITE); }
  { const f = front(s, south(55), south(63.5)); f.mouldings(13); f.window(3.2, 4.6, 10.2); f.window(7.2, 1.9, 8.6, undefined, false); f.lantern(0.5); }
  // the faces round the corners: the basin's side, the south-east end over the water, the east lane
  for (const [a, b, at, w, top] of [[[23649, 12354], [23657, 12341.5], [7.4], 5.6, 10.2], [[23657, 12341.5], south(0), [5.8], 5.2, 10.2], [[23726, 12304.5], [23750, 12313], [4.5, 12.5, 20.5], 4.6, 8.6], [[23750, 12313], [23770, 12321.5], [4, 11, 17.5], 4, 8.6], [[23770, 12321.5], [23777, 12333.5], [4, 10], 3.6, 9]] as [P, P, number[], number, number][]) {
    const f = front(s, a, b); f.mouldings(13);
    for (const d of at) { f.window(d, w, top, undefined, top > 9); f.lantern(d + w / 2 + 0.9); }
    if (top < 9) for (const d of at) f.slab(d - 1.4, d + 1.4, 10, 11.4, 0.2, GLASS, WARM);
  }
  // the red parasols of the cafe by the basin and the pergola over its terrace
  for (const q of [[23649.6, 12349.6], [23647.8, 12353.4], [23652.6, 12345.4]] as P[]) s.parasol(q, 0xb4232c, 1.5);
}

function northBlock(s: Stage) {
  const { prism, box, heightAt, plain, turn } = s, g = heightAt(23700, 12440), flat = { wall: Wall.PLAIN, roof: Roof.FLAT, wc: CREAM, rc: ROOF };
  prism(ccw(NORTHBLOCK), g - 0.6, g + 12.5, flat);
  // the low white annex on its north side in two steps, and the open stair up to it
  prism(ccw([[23670.5, 12459.4], [23676.5, 12453.6], [23685, 12458.1], [23681.5, 12464.4]]), g - 0.6, g + 5.5, { ...flat, wc: WHITE, rc: 0xeaded3 });
  prism(ccw([[23669.2, 12468.4], [23673.3, 12461.4], [23681.3, 12465.4], [23676.8, 12471.4]]), g - 0.6, g + 7.2, { ...flat, wc: WHITE, rc: 0xf6f3ea });
  for (let k = 0; k < 9; k++) box(23660.6 + k * 0.95, 12463 + k * 0.5, [0.874, 0.485], 1, 3, g, g + 0.6 + k * 0.55, plain(0xd9d2c4, 0xece8dc));
  // the walled yard of plant in the north-eastern corner of the roof
  well(s, [23744, 12469], 11, 7.5, 12.5, [0.874, 0.485]);
  patch(s, up(12.5, [[23736, 12446], [23752, 12455], [23770, 12424], [23766, 12412], [23757, 12416], [23752, 12401], [23740, 12436]]), 12.5, ROOF2);
  for (const [a, b] of [[[23663, 12460], [23683.5, 12424]], [[23705, 12463.5], [23713.5, 12445]], [[23757, 12424], [23770, 12431]], [[23647, 12434], [23664.5, 12443.5]], [[23664.5, 12443.5], [23668.5, 12437]], [[23664, 12431], [23680, 12440]]] as [P, P][]) line(s, ...(up(12.5, [a, b]) as [P, P]), 12.5);
  for (const [x, y, l, w, h, c] of [[23649, 12449, 3, 3.4, 2.2, 0xeceeee], [23652, 12446.5, 2.4, 2.4, 1.6, 0xdfe0de], [23657, 12452.5, 3.6, 4, 2.4, 0xeceeee], [23660, 12446, 3.4, 3, 2, 0xf0f1f0], [23665, 12442, 3.4, 3.2, 2.2, 0xeceeee], [23655, 12449.5, 2, 2, 1.2, 0xc9cdd0], [23651, 12452, 1.6, 2.6, 1.4, 0x9a9ea2],
    [23663.5, 12448.5, 1.2, 5.5, 0.9, 0xc9cdd0], [23671, 12440.5, 9, 1, 0.8, 0xd8d5cc], [23701, 12457.5, 1.8, 2, 1.1, 0xdfe0de], [23704, 12459, 1.6, 1.8, 1.1, 0xdfe0de], [23702.5, 12452, 1.6, 1.6, 1.2, 0xdfe0de], [23705, 12447.5, 1.6, 1.8, 1.3, 0xdfe0de],
    [23740, 12468, 3, 2.4, 1.4, 0xdfe0de], [23744, 12470, 2.4, 2, 1.2, 0xc9cdd0], [23747.5, 12473, 2.6, 2.2, 1.4, 0xeceeee], [23731.5, 12477, 1.8, 1.8, 1.2, 0xeceeee], [23766, 12424, 1.8, 1.4, 1, 0xc9cdd0], [23752, 12446.5, 4.4, 1.2, 1, 0xd8d5cc]] as [number, number, number, number, number, number][]) unitOnRoof(s, [x, y], l, w, 12.5, h, c, [0.894, 0.447]);
  for (const [x, y, l, w] of [[23687, 12443.5, 5.6, 3.6], [23743.5, 12443, 4.6, 4.2]]) skylight(s, [x, y], l, w, 12.5, [0.894, 0.447]);
  // the square hatch with its frame, and the step in the north-east roof
  patch(s, up(12.5, [[23712.5, 12459], [23718.5, 12462.5], [23721, 12458.5], [23715, 12455]]), 12.6, 0xd8d0c4);
  patch(s, up(12.5, [[23714.5, 12458.8], [23718, 12460.8], [23719.2, 12458.8], [23715.8, 12456.8]]), 12.65, ROOF);
  line(s, ...(up(13.5, [[23737, 12465], [23747, 12470.5]]) as [P, P]), 12.5, CREAM, 1.4);
  // pipe runs between the units of the western cluster
  for (const [a, b] of [[[23649, 12448], [23660, 12453.5]], [[23657, 12443], [23668, 12448.5]], [[23660, 12454], [23667, 12441]]] as [P, P][]) line(s, ...(up(13.4, [a, b]) as [P, P]), 12.9, 0xc4c8ca, 0.7);

  // the arcade along the lane to the south-east, four great arches and the rest of the face
  { const f = front(s, [23661.1, 12404.2], [23719.4, 12437.1]); f.mouldings(12.5); for (const d of [7, 16, 25, 34]) { f.window(d, 6, 9.8, 0xe9e2d4); f.lantern(d + 4.5); } f.window(44, 3.6, 8.4); f.window(52, 3.6, 8.4); f.window(61, 4.6, 9.4); f.lantern(2); f.lantern(56.5); }
  // the west corner with three arches, and the face over the basin with its loggia between the shops
  { const f = front(s, [23640.9, 12413.8], [23661.1, 12404.2]); f.mouldings(12.5); for (const d of [4.2, 11.2, 18.2]) f.window(d, 4.8, 9.8); for (const d of [0.7, 7.7, 14.7, 21.7]) f.lantern(d); }
  { const f = front(s, [23626.8, 12447.3], [23640.9, 12413.8]); f.mouldings(12.5); for (const d of [5, 13, 31.5]) { f.window(d, 6, 9.8, d === 13 ? 0xe9e2d4 : undefined); f.lantern(d + 3.9); } f.window(22.5, 6.4, 5.4); f.slab(18.4, 26.6, 6, 11, 0.1, 0x6a5a50); f.loggia(18.4, 26.6, 6.4, 10.2, 1.2); }
  // the eastern wing down to the entrance
  { const f = front(s, [23735.8, 12433.6], [23752.4, 12396.9]); f.mouldings(12.5); for (const d of [4.5, 12.5, 20.5, 28.5, 36]) { f.window(d, 4.8, 9.2); f.lantern(d + 3.9, 3.6); } }
  { const f = front(s, [23756.8, 12390.9], [23761.8, 12395.4]); f.mouldings(12.5); f.window(3.4, 3.4, 8.6, undefined, false); }
  { const f = front(s, [23741.7, 12455.4], [23753.4, 12461.4]); f.mouldings(12.5); f.window(6.6, 5, 9.6); }
  { const f = front(s, [23762.8, 12415.9], [23767.6, 12421.4]); f.mouldings(12.5); }
  // the bowed wall of dark glass where the lane ends, its floors drawn in white
  for (const [a, b] of [[[23719.4, 12437.1], [23722.8, 12431.9]], [[23722.8, 12431.9], [23727.8, 12430.9]], [[23727.8, 12430.9], [23735.8, 12433.6]]] as [P, P][]) {
    const f = front(s, a, b); f.slab(0, f.len, 0, 12.6, 0.12, 0x2d3b48); f.slab(0, f.len, 0, 3.2, 0.24, GLASS, WARM);
    for (const h of [3.4, 7.2, 11, 12.6]) f.slab(0, f.len, h, h + 0.3, 0.26, 0xd9d6cc);
    for (let d = 0.6; d < f.len; d += 1.3) f.slab(d, d + 0.14, 0, 12.4, 0.28, 0x8c98a0);
  }
  // the round steps and the little curved wall below the north-east corner
  for (let k = 0; k < 4; k++) turn(23757.5, 12454.5, [[g, 5.4 - k * 1.1], [g + 0.25 + k * 0.25, 5.4 - k * 1.1]], k % 2 ? 0xd9d2c0 : 0xebe5d4);
}

/** The entrance from the road: a barrel of dark glass on white ribs, a flared glass porch over the taxis, a pavilion with a red-brown roof beside it. */
function entrance(s: Stage) {
  const { prism, box, heightAt, plain } = s, { bar } = parkKit(s);
  const a: P = [23766.5, 12381.5], b: P = [23789.5, 12394.2], u = unit(a, b), v: P = [-u[1], u[0]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = 7.8, g = heightAt(...a);
  const at = (d: number, e: number): P => [a[0] + u[0] * d + v[0] * e, a[1] + u[1] * d + v[1] * e];
  prism(rect(at(L / 2, 0), u, L, W * 2), g - 0.4, g + 5.5, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.8, wc: 0x2f3f4e, rc: 0x40566c });
  for (let d = 0.6; d < L; d += 1.6) for (const e of [-W, W]) box(...at(d, e * 1.01), u, 0.18, 0.12, g, g + 5.4, plain(0x8a98a4, 0x8a98a4, { airy: true }));
  // ribs over the barrel, and its open western end with the arched screen
  const arc = (d: number, w: number, h0: number, rise: number, c: number, r: number) => { for (let k = 0; k < 14; k++) { const p = (i: number): [number, number, number] => { const t = -1 + i / 7, q = at(d, t * w); return [q[0], q[1], g + h0 + rise * Math.sqrt(Math.max(0, 1 - t * t))]; }; bar(p(k), p(k + 1), r, c, 0x7a94c8); } };
  for (const d of [0, L / 3, (2 * L) / 3, L]) arc(d, W + 0.15, 5.7, W * 0.8, 0xd6dade, 0.34);
  // the glazing bars that run the length of the barrel
  for (let k = -0.85; k < 0.9; k += 0.17) { const h = g + 5.55 + W * 0.8 * Math.sqrt(1 - k * k), p = at(0, k * W), q = at(L, k * W); bar([p[0], p[1], h], [q[0], q[1], h], 0.11, 0x76889a); }
  for (const d of [-0.15]) { for (let e = -W + 0.6; e < W; e += 1.5) box(...at(d, e), v, 0.16, 0.14, g + 4.2, g + 5.4 + W * 0.8 * Math.sqrt(Math.max(0, 1 - (e / W) ** 2)), plain(0xc3c9ce, 0xc3c9ce, { airy: true })); box(...at(d, 0), v, W * 2, 0.2, g + 4.1, g + 4.5, plain(0xc3c9ce, 0xd9dcdb, { airy: true })); }
  // the porch: a shallower vault of glass that widens towards the road, on thin posts
  const porch = [at(L, -6.4), at(L + 9.5, -8.6), at(L + 9.5, 8.6), at(L, 6.4)];
  prism(ccw(porch), g + 6.8, g + 7.1, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.4, wc: 0x2f3f4e, rc: 0x33424f, airy: true });
  for (const d of [L + 3.2, L + 6.4, L + 9.5]) arc(d, 6.4 + ((d - L) / 9.5) * 2.2, 7.2, 2.9, 0x8a98a4, 0.16);
  for (const e of [-8.2, 8.2]) box(...at(L + 9, e), u, 0.45, 0.45, g, g + 7, plain(0xd9dcdb));
  s.box(...at(L + 0.3, 0), v, W * 2, 0.5, g, g + 4.6, plain(0x35444f, 0x35444f, { neon: 0x8ab8e8 }));
  // the northern pavilion: a low house with a roof of two tones, its ridge across
  const [q] = up(8, [[23769.7, 12411]]), pu: P = [0.899, 0.437];
  prism(rect(q, pu, 10.2, 10.6), g - 0.4, g + 7.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0x6a5052, rc: 0x8d7276 });
  patch(s, rect([q[0] - pu[0] * 2.4, q[1] - pu[1] * 2.4], pu, 4.6, 9.8), 8, 0xbdb2a8);
  { const f = front(s, [q[0] - pu[0] * 5.1 + pu[1] * 5.3, q[1] - pu[1] * 5.1 - pu[0] * 5.3], [q[0] + pu[0] * 5.1 + pu[1] * 5.3, q[1] + pu[1] * 5.1 - pu[0] * 5.3]); f.slab(0.8, f.len - 0.8, 0, 3.6, 0.12, GLASS, WARM); f.slab(0, f.len, 7, 7.5, 0.2, 0x8a6a6c); for (let d = 0.8; d < f.len; d += 2) f.slab(d, d + 0.2, 0, 3.6, 0.24, 0x8a6a6c); }
}

/** A clipped tree in its stone box, as they stand along the canal. */
const potted = (s: Stage, q: P, k: number) => { const g = s.heightAt(...q); s.box(...q, [0.894, -0.447], 1.7, 1.7, g, g + 0.55, s.plain(0xd9d2c4, 0x8a6a48)); s.turn(...q, [[g + 0.5, 0.16], [g + 1.9, 0.14]], 0x7a5a3c); s.tree(q, 1.55, "leaf", 700 + k, 2.9); };
const bench = (s: Stage, q: P, u: P) => { const g = s.heightAt(...q); s.box(...q, u, 2, 0.6, g + 0.3, g + 0.55, s.plain(0x4a3a2c, 0x8a6242)); s.box(q[0] - u[1] * 0.3, q[1] + u[0] * 0.3, u, 2, 0.15, g + 0.55, g + 1, s.plain(0x3a3a40)); };

/** The walk along the canal under the southern face, the lane between the blocks, the taxi bay and the lawns by the road. */
function outdoors(s: Stage) {
  const { heightAt, plain, box, rod, lamp, tree, palm, person, crowd, car } = s;
  // the canal walk: trees in boxes, low shrubs between them, black posts with chains on the water's edge, lamps
  for (let k = 0; k < 9; k++) { const q: P = [23652 + k * 8, 12333.6 - k * 4]; potted(s, q, k); if (k < 8) for (const t of [0.42, 0.6]) s.bush(q[0] + 8 * t, q[1] - 4 * t, 0.6, 710 + k * 3 + Math.round(t * 9)); }
  const edge: P[] = [[23646, 12333.6], [23668, 12322], [23690, 12308.8], [23720, 12298]];
  for (let i = 0; i + 1 < edge.length; i++) { const a = edge[i], b = edge[i + 1], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4); for (let k = 0; k < n; k++) { const p: P = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], q: P = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n], g = heightAt(...p); rod(p, g, p, g + 1.05, 0.14, 0x26282c); rod(p, g + 0.9, q, g + 0.9, 0.06, 0x2e3034); } }
  for (let k = 0; k < 6; k++) lamp([23656 + k * 12, 12329 - k * 6], 4.6);
  for (let k = 0; k < 5; k++) bench(s, [23660 + k * 12, 12329.6 - k * 6], [0.894, -0.447]);
  // the kiosk with the square white roof on the water's edge
  { const q: P = [23693.4, 12309.4], g = heightAt(...q); box(...q, [0.894, -0.447], 3.2, 3.2, g, g + 2.6, plain(0x6a5040, 0x6a5040)); box(...q, [0.894, -0.447], 4.6, 4.6, g + 2.6, g + 3.3, { roof: Roof.TENT, slope: 0.5, wc: WHITE, rc: 0xf4f1ea }); }
  crowd([[23650, 12338], [23720, 12303], [23716, 12299], [23690, 12311], [23650, 12332]], 46, 11);
  // the lane between the two blocks: lamps and benches, shrubs in pots, the red popcorn cart, people
  for (const [x, y] of [[23668, 12404.5], [23681, 12411.8], [23694, 12419], [23707, 12426.4]] as P[]) { lamp([x, y], 4.4); bench(s, [x + 5, y + 2.8], [0.87, 0.49]); const g = heightAt(x + 9, y + 5); box(x + 9, y + 5, [0.87, 0.49], 0.9, 0.9, g, g + 0.8, plain(0x6d6460, 0x8a6a48)); s.bush(x + 9, y + 5, 0.75, Math.round(x), g + 0.6); }
  { const q: P = [23690, 12411.5], g = heightAt(...q), u: P = [0.87, 0.49]; box(...q, u, 2.4, 1.3, g + 0.4, g + 1.4, plain(0xb4232c, 0xc9362c)); box(...q, u, 2.8, 1.7, g + 2.4, g + 2.65, plain(0xb4232c, 0xc9362c)); for (const e of [-1.1, 1.1]) box(q[0] + u[0] * e, q[1] + u[1] * e, u, 0.14, 0.14, g + 1.4, g + 2.4, plain(0xe8d9a8)); }
  crowd([[23663, 12401], [23719, 12432], [23716, 12423], [23687, 12406], [23670, 12399]], 26, 12);
  crowd([[23730, 12429], [23750, 12391], [23763, 12374], [23757, 12374], [23724, 12427]], 14, 13);
  // the apron, the lawns and what grows by the road
  for (let k = 0; k < 4; k++) lamp([23764 + k * 3.6, 12424 + k * 5.6], 4.4);
  for (const [x, y, h] of [[23769.5, 12446.5, 8.5], [23773.5, 12442, 9.5], [23778.5, 12436.5, 8], [23766, 12446, 7], [23774, 12448, 7.5]]) palm([x, y], h, Math.round(x * 3 + y), 2.6);
  for (const [i, [x, y, r, kind]] of ([[23755.8, 12487, 2.6, "leaf"], [23758.6, 12480, 2.4, "pine"], [23762, 12473, 2.8, "leaf"], [23766, 12467, 2.2, "leaf"], [23763.6, 12461, 2, "leaf"], [23769.5, 12453.5, 2.6, "leaf"], [23722, 12480.5, 3.4, "pine"], [23736, 12481, 3.2, "pine"], [23711, 12474, 2.8, "pine"],
    [23790.5, 12419.5, 2.6, "leaf"], [23793, 12414.5, 3, "leaf"], [23797.5, 12409.5, 3.4, "leaf"], [23800, 12403.5, 3, "pine"], [23803.5, 12398.5, 3.2, "leaf"], [23806, 12393.5, 2.6, "leaf"], [23810, 12389, 2.2, "leaf"], [23796, 12417, 2, "leaf"]] as [number, number, number, "leaf" | "pine"][]).entries()) tree([x, y], r, kind, 760 + i);
  for (let k = 0; k < 14; k++) s.bush(23791.5 + hash(k, 51) * 4 + k * 1.1, 12418 - k * 2.1 + hash(k, 52) * 2, 0.8, 780 + k);
  // yellow taxis waiting in the bay, their sign on top; a shuttle at the kerb
  for (const [i, [x, y]] of ([[23786.6, 12426], [23785.4, 12418.6], [23806, 12385]] as P[]).entries()) { const u: P = i < 2 ? [0.16, -0.99] : [0.93, -0.37]; car(x, y, u, 790 + i, 0xf0c020); const g = heightAt(x, y); box(x, y, u, 0.45, 0.9, g + 1.55, g + 1.85, plain(0xf6e9a0, 0xfff2b0, { neon: 0xfff2b0 })); }
  for (const q of [[23766, 12436], [23772, 12428], [23778, 12424], [23769, 12417], [23781, 12431], [23772, 12458], [23794, 12427]] as P[]) person(...q, Math.round(q[0] * 7 + q[1]));
  // posts that keep the cars off the apron
  for (let k = 0; k < 10; k++) { const q: P = [23781.5 + (k > 5 ? (k - 5) * 1.1 : 0) - (k < 6 ? k * 0.25 : 1.2), 12433 - k * 2.6], g = heightAt(...q); rod(q, g, q, g + 0.9, 0.14, 0x2e3034); }
}

export const domemall: Resort = {
  name: "domemall",
  zone: ZONES.domemall,
  ground(g) {
    // paving of the walks and lanes; the lawn strips, the road, the taxi bay with its yellow kerbs and the crossings
    g.paint(ZONES.domemall, C.GRANITE);
    g.paint([[23763, 12374], [23777, 12376], [23768, 12397], [23752, 12392], [23748, 12386]], C.PAVERS);
    g.paint([[23768, 12397], [23788, 12411], [23794, 12422], [23789, 12436], [23783, 12449], [23773, 12463], [23768, 12475], [23756, 12496], [23750, 12488], [23758, 12458], [23770, 12430], [23760, 12408]], C.PLAZA);
    for (const p of [[[23757, 12492], [23763, 12492.5], [23774, 12464], [23766, 12459], [23759, 12463], [23754.5, 12478]], [[23763, 12449.5], [23768, 12450.5], [23783.5, 12438.5], [23781.5, 12432], [23768, 12436], [23763.5, 12443]], [[23790, 12420], [23794.5, 12427], [23800, 12419], [23809, 12403], [23817, 12388], [23809, 12384], [23803, 12390], [23796.5, 12400], [23790, 12409]]] as P[][]) g.paint(p, C.LAWN);
    g.paint([[23754.5, 12499], [23769, 12474.7], [23785, 12459.5], [23792.5, 12444], [23801, 12425.7], [23819.6, 12386.8], [23825, 12386.5], [23818, 12400], [23764, 12500]], C.ASPHALT);
    g.way([[23754, 12498], [23768.5, 12474.5], [23784.5, 12459], [23792, 12443.6], [23800.4, 12425.4], [23818.5, 12387.5]], 0.6, C.PLAZA);
    g.way([[23798, 12433.5], [23792, 12431], [23787.5, 12425], [23786, 12415], [23789, 12405], [23796, 12394], [23803, 12386], [23814, 12383]], 6, C.ASPHALT);
    /** Paint that lies on the asphalt itself. */
    const mark = (l: P[], w: number, c: number) => { for (const q of thick(l, w, false)) g.paint(q, c, () => true); };
    for (const l of [[[23797.6, 12426], [23806, 12410.5], [23820.5, 12387.5]], [[23786.4, 12421.5], [23787.6, 12413]], [[23798.5, 12394.5], [23803, 12385.5], [23809, 12382]]] as P[][]) mark(l, 1.6, C.OCHRE);
    // the crossings: stripes along the way the cars go
    for (const [c, l] of [[[23783.5, 12456.5], 11], [[23791.6, 12428], 5]] as [P, number][]) for (let d = -l / 2; d <= l / 2; d += 1.1) { const m: P = [c[0] + d * 0.9, c[1] + d * 0.43]; mark([[m[0] - 0.9, m[1] + 1.95], [m[0] + 0.9, m[1] - 1.95]], 0.5, C.LINE); }
    // the drain grille and the darker course before the porch, the lane's middle course
    g.paint([[23794, 12383], [23799, 12386], [23797.5, 12388], [23792.5, 12385]], C.TARTAN, () => true);
    g.way([[23662, 12400], [23716, 12430]], 1.2, C.PAVERS);
    g.way([[23650, 12336.5], [23690, 12313.5], [23720, 12301]], 1, C.PAVERS);
  },
  shapes(s) {
    domeBlock(s);
    northBlock(s);
    entrance(s);
    outdoors(s);
  },
  tree: () => null,
};
