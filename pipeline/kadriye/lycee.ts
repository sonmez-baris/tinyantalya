// Kadriye's school of tourism and catering (Serik Borsa İstanbul Turizm Mesleki ve Teknik Anadolu Lisesi), Demokrasi Caddesi. Plans off the satellite picture of 2026
// and OpenStreetMap's outlines; looks off Street View along Demokrasi and Celal Bayar Caddesi: four salmon pink blocks of four storeys under red tiled hipped
// roofs with broad eaves, grey stair towers, the front with the great flag and Atatürk's portrait over a raised paved yard with its flight of steps, a cream sports
// hall with orange pilasters, a practice pool, fenced courts, a grass pitch, lawns, palms and the green and white wall along the road.
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, curve, type Ground, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const PINK = 0xf4a3a4, FASCIA = 0xdc6a6a, TILE = 0xcf9078, STONE = 0xc4b4a8, WHITE = 0xf4f1ea;
/** The four blocks, counter-clockwise: the west one, the north one, the one with the great front, the south-east one. */
const WEST: P[] = [[22479.6, 13483.9], [22495.9, 13456.3], [22523.1, 13472.3], [22506.8, 13499.9]];
const NORTH: P[] = [[22512.3, 13507.5], [22530.7, 13477.8], [22548.2, 13488.7], [22530.1, 13517.9], [22528.3, 13520.8], [22517.4, 13514], [22518.9, 13511.6]];
const FRONT: P[] = [[22526.3, 13466.7], [22543.2, 13438.8], [22567, 13452.6], [22550, 13480.7]];
const EAST: P[] = [[22555.4, 13436.1], [22573.7, 13405.6], [22591.3, 13416.2], [22573, 13446.7]];
/** The paved yard, a storey above the drive; its west edge carries the steps. */
const YARD: P[] = [[22499.6, 13452], [22516, 13422], [22542.7, 13437], [22526.3, 13466.7]];
/** The sports hall: south, east, north and west corners. */
const HALL: P[] = [[22564, 13513.7], [22594.7, 13530], [22577.6, 13563], [22549, 13547]];
const DECK: P[] = [[22537.6, 13346], [22549.6, 13328], [22570.9, 13337], [22559.8, 13358]], POOL: P[] = [[22550, 13346.6], [22555, 13337], [22561, 13340], [22555.8, 13349.6]];
const FIELD_AT: P = [22613.5, 13362], SLANT: P = [0.51, -0.86];
/** Demokrasi Caddesi along the west and the north, and the drive inside the fence. */
const STREET: P[] = [[22558, 13300], [22523, 13352], [22491, 13409], [22474, 13438], [22456, 13488], [22453, 13503], [22466, 13514], [22520, 13545], [22580, 13581]];
const DRIVE: P[] = [[22490, 13428], [22478, 13448], [22466, 13478], [22464, 13488], [22472, 13494], [22525, 13526], [22534, 13526], [22541, 13517], [22596, 13420], [22595, 13413], [22588, 13408]];
const SOUTH_DRIVE: P[] = [[22490, 13428], [22498, 13420], [22524, 13378], [22533, 13375], [22548, 13383], [22564, 13390]];
const FENCE: P[] = [[22557, 13312], [22540, 13332], [22521, 13366], [22505, 13392], [22491, 13420]], FENCE_NORTH: P[] = [[22484, 13433], [22474, 13451], [22460, 13489], [22459, 13499], [22468, 13509], [22524, 13537], [22548, 13550]];

/** Lawns everywhere; the street's pavers and its footway; drives, paths, the yards, the pool's deck, the flower bed with crescent and star. */
function ground(g: Ground) {
  const Z = ZONES.lycee;
  g.paint(Z, C.LAWN);
  for (const [x, y, r] of [[22520, 13395, 9], [22535, 13360, 7], [22530, 13404, 6], [22600, 13500, 10], [22470, 13470, 5]]) g.paint(curve([[x - r, y], [x - r * 0.3, y + r * 0.7], [x + r, y + r * 0.2], [x + r * 0.2, y - r * 0.6]]), C.MOWN);
  // the dry ground behind the hall and east of the north blocks
  g.paint([[22590, 13452], [22604, 13455], [22605, 13535], [22575, 13560], [22592, 13530]], C.FIELD);
  g.way(STREET, 11, C.PAVE);
  g.way(STREET, 7.4, C.PAVERS);
  g.way(DRIVE, 4.6, C.CONCRETE);
  g.way(SOUTH_DRIVE, 4.2, C.CONCRETE);
  // the yard behind the north drive, round the sports hall
  g.paint([[22527, 13521], [22544, 13492], [22552, 13486], [22562, 13507], [22597, 13525], [22590, 13540], [22578, 13560], [22548, 13546], [22534, 13532]], C.CONCRETE);
  g.paint(YARD, C.PLAZA);
  // between the blocks, the car park under the south-east one
  g.paint([[22522, 13470], [22552, 13440], [22558, 13434], [22574, 13448], [22552, 13486], [22530, 13522], [22505, 13505]], C.CONCRETE);
  g.paint([[22546, 13432], [22553, 13436], [22574, 13402], [22590, 13398], [22578, 13392], [22562, 13394]], C.CONCRETE);
  g.way([[22549, 13428], [22562, 13401], [22569, 13390], [22577, 13376], [22580, 13368], [22596, 13343], [22604, 13324]], 3.4, C.PATH);
  g.paint(DECK, C.PAVE);
  g.ring(POOL, 1.1, C.RIM);
  g.paint(rect(FIELD_AT, SLANT, 54, 31), C.MOWN);
  // the Turkish flag planted in red flowers on the bank below the yard
  g.paint(curve([[22491, 13445], [22496, 13452], [22503, 13456], [22500, 13447], [22496, 13440]]), C.ROSE);
  g.paint(arc([22497.6, 13448], 2.6, 0, 340, 17), C.MARBLE); g.paint(arc([22498.4, 13448.5], 2.1, 0, 340, 17), C.ROSE); g.paint(arc([22500.6, 13449.8], 0.8, 0, 300, 5), C.MARBLE);
}

/** One of the pink blocks: a grey-pink basement, three storeys of windows with little railings, struts under broad eaves, a tiled hipped roof with a red fascia. */
function block(s: Stage, p: P[], slope: number) {
  const { prism, box, rod } = s, g = s.heightAt(p[0][0], p[0][1]), eave = 11.4;
  prism(offset(p, 0.12), g - 1, g + 1.5, plain(0xc3a29c, 0xb99a94));
  prism(p, g + 0.5, g + eave, { wall: Wall.SCHOOL, floor: 3.3, wc: PINK, rc: PINK });
  prism(offset(p, 0.9), g + eave, g + eave + 0.45, { roof: Roof.HIP, slope, wc: FASCIA, rc: TILE });
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), out: P = [u[1], -u[0]];
    if (u[0] <= 0.02 || len < 5) continue;
    const n = Math.round(len / 3.1), bw = len / n;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) * bw, x = a[0] + u[0] * t, y = a[1] + u[1] * t;
      for (let f = 0; f < 3; f++) box(x + out[0] * 0.2, y + out[1] * 0.2, u, bw * 0.72, 0.16, g + 1.5 + f * 3.3 + 0.75, g + 1.5 + f * 3.3 + 1.35, plain(0xf2efea, 0xe2dcd4, { airy: true }));
      box(x + out[0] * 0.14, y + out[1] * 0.14, u, 1.2, 0.1, g + 0.45, g + 1.15, plain(0x5a6470));
      if (hash(Math.round(x), Math.round(y), 701) < 0.22) box(x + u[0] * bw * 0.5 + out[0] * 0.3, y + u[1] * bw * 0.5 + out[1] * 0.3, u, 0.9, 0.45, g + 4.2 + Math.floor(hash(Math.round(y), 702) * 3) * 3.3, g + 4.8 + Math.floor(hash(Math.round(y), 702) * 3) * 3.3, plain(0xe9e9e6, 0xd8d8d4));
    }
    for (let k = 0; k <= n; k++) { const x = a[0] + u[0] * k * bw, y = a[1] + u[1] * k * bw; rod([x, y], g + eave - 1.1, [x + out[0] * 0.85, y + out[1] * 0.85], g + eave, 0.09, 0xc85a5c); }
  }
  s.rooms([p[0], p[1], p[2]], g + 1.5, 3, 3.3, 3.1, 0.28);
}
/** A grey stair tower standing out from a wall: `at` its middle on the wall, `u` along the wall with the open air on its right. */
function tower(s: Stage, at: P, u: P) {
  const { prism, box } = s, g = s.heightAt(...at), out: P = [u[1], -u[0]], c: P = [at[0] + out[0] * 0.7, at[1] + out[1] * 0.7];
  box(...c, u, 4.6, 1.8, g - 1, g + 12.7, plain(STONE, 0xb9a89c));
  for (let f = 0; f < 3; f++) box(c[0] + out[0] * 0.95, c[1] + out[1] * 0.95, u, 2, 0.14, g + 2.6 + f * 3.3, g + 4.3 + f * 3.3, plain(0x4a4040, 0x4a4040, { neon: f === 1 ? 0xb89060 : undefined }));
  box(c[0] + out[0] * 0.95, c[1] + out[1] * 0.95, u, 1.3, 0.14, g, g + 2.2, plain(WHITE));
  prism(rect(c, u, 5.8, 3.2), g + 12.7, g + 13.1, { roof: Roof.HIP, slope: 0.4, wc: FASCIA, rc: TILE });
}

/** The front to the yard: a red panel with the white crescent and star, a loggia of white piers and balconies, Atatürk's portrait on the right. */
function front(s: Stage) {
  const { box } = s, a = FRONT[0], u = unit(a, FRONT[1]), out: P = [u[1], -u[0]], g = s.heightAt(...a), L = Math.hypot(FRONT[1][0] - a[0], FRONT[1][1] - a[1]), base = g + 1.8;
  const at = (t: number, d: number): P => [a[0] + u[0] * t + out[0] * d, a[1] + u[1] * t + out[1] * d];
  const panel = (t0: number, t1: number, d: number, from: number, to: number, c: number) => box(...at((t0 + t1) / 2, d), u, t1 - t0, 0.14, from, to, plain(c, c));
  panel(0.3, 7.4, 0.2, base, g + 11.3, 0xd23a36);
  // crescent and star, painted flat on the red
  for (let i = -6; i <= 8; i++) for (let j = -6; j <= 6; j++) {
    const x = i * 0.36, z = j * 0.36, moon = x * x + z * z < 4.4 && (x - 0.55) ** 2 + z * z > 2.6, star = Math.hypot(x - 1.9, z) < 0.55;
    if (moon || star) box(...at(3.2 + x, 0.3), u, 0.37, 0.14, g + 7.2 + z, g + 7.56 + z, plain(0xfaf8f4));
  }
  panel(7.4, 25.4, 0.18, base, g + 11.3, 0xd7605e);
  for (let f = 0; f < 3; f++) for (let t = 8.8; t < 25; t += 2.4) box(...at(t, 0.28), u, 1.3, 0.14, base + 0.9 + f * 3.2, base + 2.7 + f * 3.2, plain(0x556676, 0x556676, { neon: hash(f, Math.round(t), 703) < 0.3 ? 0xd0a868 : undefined }));
  for (const z of [base + 3.1, base + 6.3]) { box(...at(16.4, 1), u, 18.2, 1.8, z, z + 0.25, plain(WHITE, 0xe6e0d8)); box(...at(16.4, 1.85), u, 18.2, 0.1, z + 0.25, z + 1.2, plain(0xfaf8f4, 0xfaf8f4, { airy: true })); }
  for (let t = 7.7; t <= 25.2; t += 3.5) box(...at(t, 1.8), u, 0.4, 0.4, base, g + 9.4, plain(0xfaf8f4));
  box(...at(16.4, 2.3), u, 5, 2.8, base + 2.9, base + 3.3, plain(FASCIA, 0xe6e0d8));
  box(...at(16.4, 0.4), u, 3.4, 0.14, base, base + 2.6, plain(0x3c4650, 0x3c4650, { neon: 0xd8b070 }));
  // the portrait: a pale panel, his head and shoulders in dark lines
  panel(25.4, L - 0.3, 0.2, base, g + 11.3, 0xf1e8dc);
  const rows = ["..###..", ".#####.", ".##..#.", ".#.#.#.", "..###..", "...##..", "..###..", ".#####.", "###.###", "###.###"];
  for (const [j, row] of rows.entries()) for (const [i, ch] of [...row].entries()) if (ch === "#") box(...at(27.3 + i * 0.5, 0.3), u, 0.52, 0.14, g + 9.4 - j * 0.6, g + 10 - j * 0.6, plain(0x5a4a44));
  // a great flag on its mast at the top of the steps
  s.flags([[22507.5, 13444], [22511, 13437]], 2, [WHITE, 0x2f5f9e]);
}

/** The raised yard: white walls, the wide flight of steps down to the drive with its handrails, clipped conifers beside it. */
function yard(s: Stage) {
  const { prism, box, rod, turn } = s, g = s.heightAt(22520, 13445), a = YARD[0], u = unit(a, YARD[1]), out: P = [u[1], -u[0]];
  prism(YARD, g - 0.6, g + 1.8, plain(WHITE, 0xa89f96));
  const at = (t: number, d: number): P => [a[0] + u[0] * t + out[0] * d, a[1] + u[1] * t + out[1] * d];
  for (let k = 0; k < 8; k++) box(...at(19, 0.3 + k * 0.55), u, 10, 0.6, g - 0.6, g + 1.8 - (k + 1) * 0.2, plain(0x9a8276, k % 2 ? 0xa8857a : 0x957368));
  for (const t of [13.8, 24.2]) { rod(at(t, 0), g + 2.8, at(t, 4.8), g + 1.1, 0.1, 0x6a747c); for (const d of [0, 2.4, 4.8]) rod(at(t, d), g, at(t, d), g + 2.8 - d * 0.35, 0.08, 0x6a747c); box(...at(t + (t < 19 ? -0.6 : 0.6), 2.2), out, 4.8, 0.5, g - 0.5, g + 1.4, plain(WHITE)); }
  // the railing round the rest of the yard
  s.rail([at(0.5, -0.4), at(13, -0.4)], 0xd9d6cf, 0.06); s.rail([at(25, -0.4), at(33.5, -0.4)], 0xd9d6cf, 0.06);
  for (const t of [3, 6.5, 10, 28, 31.5]) turn(...at(t, 1.6), [[g, 0.5], [g + 0.4, 0.8], [g + 2.4, 0.1]], 0x3f7a3c);
  s.lamp(at(1, 3), 5); s.lamp(at(33, 3), 5);
}

/** The pink gate lodge with its brown roof, stone gate piers and the white iron arch. */
function gate(s: Stage) {
  const { prism, box, rod } = s, u: P = [0.877, 0.48], q: P = [22490.5, 13436.5], g = s.heightAt(...q);
  prism(rect(q, u, 7, 5), g - 0.5, g + 3.1, plain(0xe58a8c));
  prism(rect(q, u, 8.4, 6.2), g + 3.1, g + 3.45, { roof: Roof.HIP, slope: 0.3, wc: 0x9a5a48, rc: 0x8f6456 });
  box(q[0] + 0.3, q[1] - 2.55, u, 4, 0.14, g + 1, g + 2.3, plain(0x3c4650, 0x3c4650, { neon: 0xd8b070 }));
  for (const p of [[22489.5, 13421.5], [22484.5, 13431]] as P[]) box(...p, [0.48, -0.877], 1, 1, g - 0.5, g + 2.4, plain(0xb0a596, 0xd9d3c8));
  for (let k = 0; k <= 8; k++) { const t = k / 8, x = 22489.5 - 5 * t, y = 13421.5 + 9.5 * t; rod([x, y], g, [x, y], g + 2.1 + Math.sin(t * Math.PI) * 0.9, 0.07, WHITE); }
}

/** The sports hall: cream walls between orange pilasters, high windows, two slopes of grey sheet; a low porch along its south-east side. */
function hall(s: Stage) {
  const { prism, box } = s, [a, b, c, d] = HALL, g = s.heightAt(22572, 13537), w = unit(a, d), depth = Math.hypot(d[0] - a[0], d[1] - a[1]), mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const m = mix(a, d, 0.55), n = mix(b, c, 0.55);
  prism(HALL, g - 1, g + 7.8, plain(0xf0dfae, 0xe9d8a8, { bright: true }));
  for (const [outline, edge, sign, half] of [[[a, b, n, m], a, 1, depth * 0.55], [[m, n, c, d], d, -1, depth * 0.45]] as [P[], P, number, number][]) {
    const kx = (sign * w[0] * 2.6) / half, ky = (sign * w[1] * 2.6) / half;
    prism(offset(outline, 0.3), g + 7.6, g + 10.6, { roof: Roof.SEAM, wc: 0xc9c6c0, rc: sign > 0 ? 0xf1f0ec : 0xd2d0cc, plane: [kx, ky, g + 7.9 - kx * edge[0] - ky * edge[1]], bright: true });
  }
  for (const [p, q] of [[d, a], [a, b]] as [P, P][]) {
    const u = unit(p, q), out: P = [u[1], -u[0]], len = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.round(len / 5.6);
    for (let i = 0; i <= k; i++) { const t = (i / k) * len, x = p[0] + u[0] * t, y = p[1] + u[1] * t; box(x + out[0] * 0.2, y + out[1] * 0.2, u, 1, 0.5, g - 0.5, g + 7.8, plain(0xdc9458)); if (i < k) box(x + u[0] * (len / k / 2) + out[0] * 0.08, y + u[1] * (len / k / 2) + out[1] * 0.08, u, 3, 0.16, g + 4.6, g + 6.6, plain(0x4c5c6a, 0x4c5c6a, { neon: hash(i, Math.round(x), 711) < 0.4 ? 0xd0a868 : undefined })); }
    box(p[0] + u[0] * len * 0.45 + out[0] * 0.1, p[1] + u[1] * len * 0.45 + out[1] * 0.1, u, 1.6, 0.2, g, g + 2.4, plain(0x59483c));
  }
  const u = unit(a, b);
  prism(rect([(a[0] + b[0]) / 2 + u[1] * 2.6, (a[1] + b[1]) / 2 - u[0] * 2.6], u, 30, 4.4), g - 0.5, g + 0.5, plain(0xc9c3b8, 0xd9d3c8));
  box(22590.5, 13538.5, u, 4.4, 1.6, g + 10.4, g + 10.9, plain(0x8f979c, 0x6a7680));
  box(22542.5, 13540, u, 4.6, 3.2, g - 0.3, g + 2.6, plain(0xe9e4da, 0xc9c3b8));
  s.car(22553, 13537, [0.48, -0.877], 712);
}

/** The pool's house of white stone under red tiles, the pavilion on the lawn, the courts' hoops, the parked cars. */
function grounds(s: Stage) {
  const { prism, box, rod, turn } = s;
  const g = s.heightAt(22554, 13325), u: P = [0.877, 0.48];
  prism(rect([22552, 13325.5], u, 7.5, 6), g - 0.5, g + 3.2, { wall: Wall.STONE, wc: 0xe4ddd0, rc: 0xc9c1b4 });
  prism(rect([22552, 13325.5], u, 8.6, 7), g + 3.2, g + 3.5, { roof: Roof.HIP, slope: 0.55, wc: 0x9a5a48, rc: 0xb4604a });
  prism(rect([22558, 13326.5], u, 5.4, 4.6), g - 0.5, g + 2.8, { wall: Wall.STONE, wc: 0xe4ddd0, rc: 0xc9c1b4 });
  prism(rect([22558, 13326.5], u, 6.4, 5.6), g + 2.8, g + 3.1, { roof: Roof.HIP, slope: 0.55, wc: 0x9a5a48, rc: 0xb4604a });
  box(22551.5, 13322.4, u, 1.1, 0.2, g, g + 2.2, plain(0x6a4a38));
  // the practice pool, its water standing green; ladders, loungers on the deck
  prism(POOL, g - 0.3, g + 0.06, plain(0x2f6b56, 0x3d7d62));
  for (const [x, y] of [[22555.6, 13348.6], [22555.4, 13338.2]]) for (const e of [-0.35, 0.35]) rod([x + e, y], g, [x + e, y], g + 1, 0.06, 0xd9dde0);
  for (let k = 0; k < 4; k++) s.lounger([22543.5 + k * 1.7, 13341.5 - k * 2.4], [0.87, 0.5]);
  // the pavilion on the lawn: a low wall, white posts, a hipped roof of dark red tiles
  const q: P = [22543, 13410.5], v: P = [0.88, 0.47], z = s.heightAt(...q);
  prism(rect(q, v, 8.6, 8), z - 0.5, z + 0.5, plain(0xe4ddd0, 0xcfc6b6));
  for (const e of [-3.8, 0, 3.8]) for (const f of [-3.5, 3.5]) rod([q[0] + v[0] * e - v[1] * f, q[1] + v[1] * e + v[0] * f], z, [q[0] + v[0] * e - v[1] * f, q[1] + v[1] * e + v[0] * f], z + 3.2, 0.14, WHITE);
  prism(rect(q, v, 10, 9.4), z + 3.2, z + 3.5, { roof: Roof.HIP, slope: 0.45, wc: 0x8a3c38, rc: 0xa8504a });
  for (const e of [-2, 2]) s.table([q[0] + v[0] * e, q[1] + v[1] * e], 0xe9e2d4, 0.5, 0x7a5a3c);
  // hoops on the upper court
  for (const e of [-1, 1]) { const at: P = [22576 + 0.5 * e * 10.5, 13355 - 0.866 * e * 10.5], h = s.heightAt(...at); rod(at, h, at, h + 3, 0.12, 0x3a4350); box(at[0] - 0.25 * e, at[1] + 0.43 * e, [0.866, 0.5], 1.8, 0.14, h + 2.8, h + 3.9, plain(WHITE)); }
  // cars by the south-east block and along the drive inside the west fence
  for (let k = 0; k < 5; k++) s.car(22557 + k * 2.2, 13425 - k * 4.4, [0.87, 0.5], 720 + k);
  s.car(22471.5, 13461, [0.38, -0.92], 731); s.car(22525, 13524, [0.87, 0.5], 732); s.car(22498, 13416, [0.53, -0.85], 733);
  // the walk under white posts between the west block and the yard, the round entrance in the middle of it
  const w = unit(WEST[1], WEST[2]), out: P = [w[1], -w[0]], o = (t: number, d: number): P => [WEST[1][0] + w[0] * t + out[0] * d, WEST[1][1] + w[1] * t + out[1] * d], h = s.heightAt(22510, 13462);
  prism([o(1.5, 0.1), o(1.5, 4.4), o(31, 4.4), o(31, 0.1)], h + 4.8, h + 5.2, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe6e0d6 });
  for (let t = 2; t <= 31; t += 3.6) turn(...o(t, 4), [[h + 1.4, 0.22], [h + 4.8, 0.22]], WHITE);
  prism(arc(o(15, 2), 2.7, 0, 340, 17), h + 1, h + 6.6, plain(0xf6f2ea, 0xe9e4da));
  // the little covered link between the two eastern blocks
  prism(rect([22562.5, 13447.5], [0.87, 0.5], 6, 4.5), h - 0.5, h + 4.4, plain(PINK, 0xe9e0d4));
}

/** The wall along the street, painted green and white by turns, chain link on posts above it. */
function fence(s: Stage) {
  const { box, rod } = s;
  for (const l of [FENCE, FENCE_NORTH]) walk(l, 3, 0, (x, y, dx, dy, at) => {
    const g = s.heightAt(x, y), c = Math.floor(at / 3) % 2 ? 0x46b592 : WHITE;
    box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.05, 0.3, g - 0.5, g + 0.75, plain(c, 0xe9e5dc));
    rod([x, y], g + 0.7, [x, y], g + 2, 0.07, 0x4a4c52);
    for (const h of [1.2, 1.9]) rod([x, y], g + h, [x + dx * 3, y + dy * 3], g + h, 0.04, 0x5c5f66);
  });
}

/** The grass pitch: a high fence on posts round it, two goals. */
function pitch(s: Stage) {
  const { rod } = s, u = SLANT, n: P = [-u[1], u[0]], q = (a: number, b: number): P => [FIELD_AT[0] + u[0] * a + n[0] * b, FIELD_AT[1] + u[1] * a + n[1] * b], g = s.heightAt(...FIELD_AT);
  walk([q(-27, -15.5), q(27, -15.5), q(27, 15.5), q(-27, 15.5), q(-27, -15.5)], 3.6, 0, (x, y, dx, dy) => {
    rod([x, y], g, [x, y], g + 4, 0.08, 0x8f969c);
    for (const h of [1, 4]) rod([x, y], g + h, [x + dx * 3.6, y + dy * 3.6], g + h, 0.04, 0x8f969c);
  });
  for (const e of [-24, 24]) { for (const f of [-3.6, 3.6]) { rod(q(e, f), g, q(e, f), g + 2.3, 0.09, 0xf8f8f6); rod(q(e, f), g + 2.3, q(e * 1.07, f), g + 1.6, 0.05, 0xf8f8f6); } rod(q(e, -3.6), g + 2.3, q(e, 3.6), g + 2.3, 0.09, 0xf8f8f6); }
}

/** Big trees behind the fence, palms before the blocks, rows of young trees by the courts, pupils. */
function planting(s: Stage) {
  // plane trees and pines inside the fence, every few steps
  for (const [l, side] of [[FENCE, 1], [FENCE_NORTH, 1]] as [P[], number][]) walk(l, 8.5, 4, (x, y, dx, dy, at) => { const k = Math.round(at), q: P = [x + dy * 2.4 * side, y - dx * 2.4 * side]; if (inside(ZONES.lycee, ...q) && s.clear(...q, 1.5) && Math.hypot(q[0] - 22490, q[1] - 13427) > 10) s.tree(q, 2.4 + hash(k, 741) * 1.2, "leaf", 742 + k, 6 + hash(k, 743) * 2.5); });
  for (const [i, q] of ([[22473, 13468], [22482, 13448], [22494, 13414], [22510, 13388], [22470, 13482], [22526, 13357], [22532, 13364], [22597, 13353], [22601, 13346], [22605, 13338], [22593.5, 13361], [22588, 13374], [22584, 13381], [22549, 13394], [22554, 13390], [22578, 13398]] as P[]).entries()) s.palm(q, 7 + hash(i, 744) * 3, 745 + i);
  // the row of dark firs inside the drive, by the west block
  walk([[22476, 13479], [22486, 13460], [22493, 13448]], 3.6, 0.5, (x, y, _dx, _dy, at) => s.tree([x, y], 1.3, "cypress", 770 + Math.round(at), 5.5));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const q: P = [22587 + i * 4.4 + j * 1.8, 13386 + i * 2.6 - j * 4]; if (inside(ZONES.lycee, ...q)) s.tree(q, 0.9, "cypress", 760 + i * 3 + j, 3.2); }
  for (const [x, y, r] of [[22527, 13425, 4.6], [22534, 13420, 3.6], [22520, 13416, 2.8], [22519, 13383, 3], [22527, 13376, 3.4], [22515, 13392, 3.2], [22532, 13367, 2.8], [22596, 13416, 3], [22590, 13398, 3.4], [22580, 13399, 3], [22568, 13395, 2.6], [22571, 13491, 3], [22558, 13482, 2.6], [22545, 13519, 2.4], [22561, 13510, 2.6], [22584, 13499, 3.6], [22590, 13492, 3.2], [22580, 13507, 3]]) s.tree([x, y], r, hash(x, 746) < 0.35 ? "pine" : "leaf", x, r * 1.8 + 1);
  s.hedge([[22545, 13430], [22551, 13419]], 0.6, 1, 747);
  s.crowd(YARD, 30, 751); s.crowd([[22545, 13430], [22558, 13420], [22568, 13400], [22552, 13404]], 5, 752); s.crowd([[22568, 13348], [22578, 13368], [22588, 13358], [22576, 13345]], 6, 753); s.crowd([[22600, 13378], [22612, 13388], [22634, 13348], [22622, 13338]], 9, 754);
}

export const lycee: Resort = {
  name: "lycee",
  zone: ZONES.lycee,
  ground,
  courts: [
    { kind: "volley", at: [22576, 13355], u: SLANT, l: 23, w: 14, round: C.CONCRETE, fence: 4 },
    { kind: "volley", at: [22589, 13332], u: SLANT, l: 24, w: 14, round: C.CONCRETE, fence: 4 },
  ],
  lamps: [[[22468, 13481], [22525, 13524]], [[22540, 13515], [22594, 13421]], [[22496, 13421], [22530, 13376]]],
  shapes(s) {
    yard(s);
    block(s, WEST, 0.27); block(s, NORTH, 0.42); block(s, FRONT, 0.34); block(s, EAST, 0.4);
    front(s);
    const { prism, box } = s, g = s.heightAt(22505, 13480);
    // the west block's wings stand higher than the middle of its roof, white chimneys all over it
    prism([[22506.4, 13477.8], [22513.1, 13465.8], [22518.4, 13471], [22508.5, 13486.4]], g + 11.4, g + 14.3, { roof: Roof.HIP, slope: 0.42, wc: TILE, rc: TILE });
    prism([[22487, 13480], [22497, 13469], [22508, 13489], [22500, 13494]], g + 11.4, g + 13.8, { roof: Roof.HIP, slope: 0.34, wc: TILE, rc: TILE });
    for (const [x, y] of [[22488, 13483.5], [22491.2, 13483], [22496.8, 13486.6], [22502.7, 13490.3], [22505.9, 13494.4], [22507.4, 13485.3], [22501.2, 13481.4], [22510.8, 13479.3], [22495, 13477.5], [22498.1, 13472], [22514.2, 13473.4], [22501.4, 13465.6]]) box(x, y, [0.87, 0.5], 1.1, 0.9, g + 12, g + 16.2, plain(0xf2efe8, 0xd9d2c8));
    // the north block: solar panels on the south part of its roof, a small raised hip; chimneys on the others
    prism([[22527.5, 13489], [22532.5, 13481.5], [22540, 13486], [22535, 13493.5]], g + 11.4, g + 16, { roof: Roof.HIP, slope: 0.4, wc: PINK, rc: TILE });
    for (let j = 0; j < 2; j++) for (let k = 0; k < 9; k++) { const x = 22530.5 + k * 1.75 + j * 2.1, y = 13480.2 + k * 1.05 + j * 3.6 - 0.4; box(x, y, [0.87, 0.5], 1.6, 2.9, g + 15 - j * 0.1, g + 15.4 - j * 0.1, plain(0x8d979c, 0x3b4a66)); }
    box(22551, 13465, [0.52, -0.854], 4.4, 1.4, g + 14.5, g + 17, plain(0x9a8074, 0x6a5a54)); box(22573.5, 13428, [0.87, 0.5], 1.6, 1.2, g + 13.5, g + 16, plain(0xf2efe8, 0xd9d2c8));
    // the stair towers: at the north end of the west block's street side, at the south end of the eastern blocks
    tower(s, [22483.4, 13477.4], unit(WEST[0], WEST[1]));
    tower(s, [22582.5, 13410.9], unit(EAST[1], EAST[2]));
    tower(s, [22539, 13483], unit(NORTH[1], NORTH[2]));
    gate(s); hall(s); grounds(s); fence(s); pitch(s); planting(s);
  },
  tree(x, y, _r, k) {
    if ([WEST, NORTH, FRONT, EAST, YARD, HALL.slice()].some(p => inside(offset(p, 3), x, y)) || inside(offset(DECK, 4), x, y) || inside(rect(FIELD_AT, SLANT, 56, 33), x, y) || inside(rect([22582, 13344], SLANT, 52, 18), x, y) || inside(rect([22543, 13411], [0.88, 0.47], 13, 12), x, y)) return null;
    if (STREET.some(q => Math.hypot(x - q[0], y - q[1]) < 6) || DRIVE.some(q => Math.hypot(x - q[0], y - q[1]) < 4)) return null;
    return k < 0.15 ? "palm" : k < 0.45 ? "pine" : "leaf";
  },
};
