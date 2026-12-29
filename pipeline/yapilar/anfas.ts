// ANFAS, the Antalya Expo Center between Ataturk Bulvari and Serik Caddesi: halls run into one another. A white one at the north under
// ribbed gables, a broad sand-coloured one in the middle, white hipped roofs at the south and beside the doors; white stair towers
// standing out of the roofs; to the fair ground brown walls with orange-red piers, a glazed stretch in orange frames and the great white
// porch of the entrance. Plan off satellite pictures of 2026, walls off Street View of September 2024 and photographs, drone ones too.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { area, hash, inside, slice } from "../grid.ts";
import { pick } from "../props.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const WHITE = 0xf3f2ee, TIN = 0xe4e3df, SAND = 0xc9bda9, BROWN = 0xa08c79, ORANGE = 0xe4542c, GREY = 0x8e8780, DARK = 0x2b3036, FRAME = 0xc9867c;
/** The axes of the halls: u across them to the east-south-east, v along them to the north-north-east. */
const U: P = [0.915, -0.404], V: P = [0.404, 0.915];

const NORTH = ccw([[5547.1, 10511.1], [5656.6, 10468], [5691.2, 10542.2], [5684.3, 10544.6], [5695.8, 10569], [5644.8, 10590.3], [5637, 10574.9], [5620.7, 10582.9], [5605.3, 10549.4], [5589.2, 10555.4], [5578.9, 10531.8], [5569.5, 10535.5], [5560.7, 10517], [5555.1, 10516]]);
const MIDDLE = ccw([[5547.1, 10511.1], [5614, 10485], [5599, 10446], [5591, 10420], [5561, 10359], [5547, 10333], [5528.4, 10295], [5467.7, 10321.7], [5487.3, 10364], [5463.2, 10377.5], [5475, 10402.1], [5458.9, 10409.7], [5465.7, 10423.9], [5460.9, 10426.2], [5469.9, 10435.4], [5466.2, 10437.2], [5485, 10467.2], [5500.2, 10460.1], [5510.6, 10482], [5536.5, 10475.4], [5545.4, 10495.2]]);
const SOUTH: P[] = [[5519, 10271.5], [5557.8, 10254.1], [5586, 10316], [5547, 10333]];
const SMALL: P[] = [[5599, 10446], [5640, 10432], [5656.6, 10468], [5614, 10485]];
const LINK = ccw([[5547, 10333], [5586, 10316], [5598, 10343], [5561, 10359]]);
const HOUSE = ccw([[5561, 10359], [5598, 10343], [5626, 10402], [5591, 10420]]);
const WORKS = ccw([[5591, 10420], [5626, 10402], [5640, 10432], [5599, 10446]]);
const HALLS = [NORTH, MIDDLE, SOUTH, SMALL, LINK, HOUSE, WORKS];
const PORCH: [P, P] = [[5604.3, 10340.3], [5633, 10399.1]];

const zone = ccw([[5543, 10202], [5588, 10172], [5640, 10150], [5720, 10160], [5752, 10244], [5790, 10330], [5826, 10446], [5722, 10495], [5690, 10520], [5699, 10594], [5640, 10602], [5612, 10581], [5568, 10535], [5520, 10500], [5486, 10477], [5464, 10452], [5444, 10422], [5416, 10372], [5477, 10296]]);

/** A row of parking from `a`, `l` metres east-south-east. */
const row = ([x, y]: P, l: number, full: number) => ({ l: [[x, y], [x + U[0] * l, y + U[1] * l]] as P[], full });

export const anfas: Resort = {
  name: "ANFAS Antalya Expo Center", zone,
  lots: [
    // the visitors' park east of the drive
    ...[10286, 10297, 10302.4, 10314, 10319.4, 10331, 10336.4, 10348, 10353.4, 10365].map((y, i) => row([5640 + (y - 10286) * 0.45, y], 84 - (i % 3) * 8, i < 6 ? 0.62 : 0.4)),
    ...[10384, 10389.4, 10401, 10406.4, 10418].map((y, i) => row([5684 + (y - 10384) * 0.45, y + 2], 62 - (i % 2) * 10, 0.25)),
    // south of the halls
    ...[10196, 10207, 10212.4, 10224, 10229.4].map(y => row([5588 + (y - 10196) * 0.45, y], 70, 0.6)),
    ...[10245, 10250.4].map(y => row([5640 + (y - 10245) * 0.45, y], 60, 0.45)),
    // lorries and coaches' yard behind, to the west
    row([5479, 10298], 34, 0.5), row([5441, 10385], 14, 0.6),
  ],
  edges: [
    { l: [[5545, 10205], [5480, 10298], [5419, 10372]], kind: "wall", h: 1.2, c: 0xc9c4ba }, { l: [[5445, 10420], [5486, 10474], [5520, 10497], [5567, 10531], [5611, 10578]], kind: "fence", h: 1.8 },
    { l: [[5594, 10262], [5612, 10300]], kind: "hedge", h: 3, w: 4 }, { l: [[5578, 10226], [5591, 10255]], kind: "hedge", h: 3, w: 4 },
    { l: [[5752, 10246], [5789, 10330], [5823, 10444]], kind: "fence", h: 1.4 },
  ],
  lamps: [[[5575, 10262], [5622, 10362], [5657, 10433], [5686, 10510]], [[5660, 10290], [5744, 10252]], [[5690, 10370], [5790, 10340]]],
  tree: (x, y, r, k) => (HALLS.some(p => inside(p, x, y)) ? null : x > 5650 && y > 10260 && y < 10430 && r < 2.5 ? null : r < 1.4 ? "bush" : k < 0.25 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.CONCRETE);
    // the bare field beyond the park, the drive before the halls, the black strip across, the yard behind
    paint(ccw([[5668, 10300], [5744, 10262], [5806, 10438], [5722, 10478], [5700, 10420]]), C.YARD);
    way([[5545, 10188], [5577, 10253], [5626, 10358], [5659, 10423], [5689, 10508], [5728, 10582]], 9, C.ASPHALT);
    way([[5636, 10316], [5668, 10296], [5752, 10258]], 9, C.ASPHALT); way([[5554, 10170], [5586, 10233], [5604, 10240]], 6, C.ASPHALT);
    paint(ccw([[5470, 10300], [5524, 10277], [5528.4, 10294], [5467.7, 10321], [5455, 10318]]), C.PARKING);
    paint(ccw([[5420, 10374], [5460, 10360], [5474, 10402], [5458, 10410], [5446, 10420]]), C.PARKING);
    // the green bed along the front, with its walk
    for (const [a, b, w] of [[[5562, 10253], [5601, 10339], 6], [[5640, 10399], [5700, 10530], 5]] as [P, P, number][]) { const u = unit(a, b); way([a, b], w, C.LAWN); way([[a[0] + u[1] * (w / 2 + 1.4), a[1] - u[0] * (w / 2 + 1.4)], [b[0] + u[1] * (w / 2 + 1.4), b[1] - u[0] * (w / 2 + 1.4)]], 2.6, C.PAVERS); }
    way([[5604, 10336], [5640, 10412]], 8, C.PLAZA);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, plant, board, car, coach, crowd, flags, bush, palm, turn } = s, g = heightAt(5590, 10400);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A face of a roof of ribbed tin: flat from the eave along p–q up to `ridge` at `run` metres in from it. */
    const slope = (pts: P[], p: P, q: P, run: number, eave: number, ridge: number, wc: number, rc: number) => {
      const e = unit(p, q), n: P = [-e[1], e[0]], k = (ridge - eave) / run;
      prism(pts, g - 1, g + ridge, { wall: Wall.PLAIN, roof: Roof.SEAM, wc, rc, plane: [n[0] * k, n[1] * k, g + eave - k * (n[0] * p[0] + n[1] * p[1])] });
    };
    /** A hipped roof over four corners, counter-clockwise, the first two at an end. */
    const hip = ([a, b, c, d]: P[], eave: number, ridge: number, wc: number, rc: number) => {
      const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], near = mid(a, b), far = mid(c, d), e = unit(near, far);
      const r0: P = [near[0] + e[0] * half, near[1] + e[1] * half], r1: P = [far[0] - e[0] * half, far[1] - e[1] * half];
      slope([a, b, r0], a, b, half, eave, ridge, wc, rc); slope([b, c, r1, r0], b, c, half, eave, ridge, wc, rc); slope([c, d, r1], c, d, half, eave, ridge, wc, rc); slope([d, a, r0, r1], d, a, half, eave, ridge, wc, rc);
    };

    // ---- the northern hall: gables side by side, their ridges along it
    { const across = NORTH.map(p => p[0] * U[0] + p[1] * U[1]), from = Math.min(...across), to = Math.max(...across), n = Math.round((to - from) / 21), w = (to - from) / n;
      for (let i = 0; i < n; i++) for (const side of [0, 1]) {
        const s0 = from + i * w + (side * w) / 2, strip = slice(NORTH, U, s0, s0 + w / 2); if (strip.length < 3 || area(strip) < 4) continue;
        const k = 1.4 / (w / 2), sign = side ? -1 : 1, foot = from + i * w + side * w;
        prism(strip, g - 1, g + 15.4, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: BROWN, rc: TIN, plane: [sign * k * U[0], sign * k * U[1], g + 14 - sign * k * foot] });
      }
      for (let i = 1; i < n; i++) { const c = from + i * w, strip = slice(NORTH, U, c - 0.35, c + 0.35); if (strip.length > 2) prism(strip, g + 14, g + 14.3, plain(0xb4b6b6)); }
      for (let i = 0; i < n; i++) { const c = from + (i + 0.5) * w, strip = slice(NORTH, U, c - 0.3, c + 0.3); if (strip.length > 2) prism(strip, g + 15.4, g + 15.7, plain(WHITE)); } }
    hip(SOUTH, 12, 17, GREY, TIN); hip(SMALL, 12.6, 16.4, BROWN, TIN);

    // ---- the middle hall: a broad low roof of sand-coloured sheet, a white coping, two long creases
    prism(MIDDLE, g - 1, g + 13.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xd8d4cc, rc: SAND });
    MIDDLE.forEach((a, i) => { const b = MIDDLE[(i + 1) % MIDDLE.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l, 0.7, g + 13.4, g + 14.4, plain(0xe9e7e1)); });
    for (const [a, b] of [[[5545, 10318], [5592, 10470]], [[5478, 10340], [5575, 10490]]] as [P, P][]) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) - 10, 0.5, g + 13.4, g + 13.7, plain(0xb3a793));

    // ---- the flat roofs between, with their machines
    prism(LINK, g - 1, g + 11.4, { wall: Wall.GLASS, wc: 0x415a68, rc: 0xbdb6a8, roof: Roof.FLAT });
    prism(HOUSE, g - 1, g + 15, { wall: Wall.PLAIN, wc: WHITE, rc: 0xc6bba8, roof: Roof.FLAT });
    prism(WORKS, g - 1, g + 11, { wall: Wall.PLAIN, wc: 0xd3d0c9, rc: 0x8f8a82, roof: Roof.FLAT });
    plant(LINK, g + 11.4, 26, 1001); plant(WORKS, g + 11, 26, 1002); plant(HOUSE, g + 15, 8, 1003);
    for (const [x, y, l] of [[5556, 10344, 24], [5566, 10350, 20], [5606, 10421, 26], [5610, 10431, 22]]) box(x, y, U, l, 1.6, g + 12.2, g + 13.4, plain(0x9aa2a6, 0xc9ced0));
    // the long rooflight of the house by the doors
    box(5597, 10374, V, 24, 5, g + 15, g + 15.7, { wall: Wall.PLAIN, roof: Roof.GLASSHOUSE, wc: 0xf4f4f0, rc: 0xcfd8da });

    // ---- the white stair towers that stand out of the roofs, slit windows on the side that shows
    const tower = (x: number, y: number, l: number, w: number, h: number) => {
      box(x, y, U, l, w, g + 9, g + h, plain(WHITE, 0xfaf9f6, { bright: true })); box(x, y, U, l + 0.5, w + 0.5, g + h, g + h + 0.5, plain(WHITE, WHITE));
      for (let a = -l / 2 + 1; a < l / 2 - 0.6; a += 2.2) box(x + U[0] * a - V[0] * (w / 2 + 0.06), y + U[1] * a - V[1] * (w / 2 + 0.06), U, 0.7, 0.15, g + h - 3.6, g + h - 1, plain(0x4a5660));
    };
    for (const [x, y, parts] of [[5510, 10470, [[0, 0, 7, 6, 21], [-8, -4, 5, 5, 18.5], [6, -6, 4, 4, 23]]], [5478, 10386, [[0, 0, 8, 6, 20], [9, 7, 5, 6, 22.5], [6, -8, 5, 5, 18]]], [5556, 10347, [[-6, 0, 6, 7, 21], [2, -4, 5, 5, 23.5], [10, 2, 7, 6, 20]]], [5604, 10428, [[-8, 0, 6, 7, 20.5], [1, 5, 5, 5, 23], [9, -2, 7, 6, 19.5]]], [5592, 10566, [[0, 0, 6, 8, 19]]]] as [number, number, number[][]][])
      for (const [du, dv, l, w, h] of parts) tower(x + U[0] * du + V[0] * dv, y + U[1] * du + V[1] * dv, l, w, h);
    // silver ducts coiling down to the yard behind
    for (const [x, y] of [[5503, 10462], [5520, 10466], [5476, 10397], [5470, 10379]]) { const q: P = [x - 8, y - 2]; rod([x, y], g + 16, q, g + 14.5, 0.9, 0xc9ced0); rod(q, g + 14.5, q, g + 4, 0.9, 0xc9ced0); box(x, y, U, 4, 3, g + 13.4, g + 16.4, plain(0xb9bec1, 0xd9dcdb)); }

    front(s, g); porch(s, g);

    // ---- the doors behind for the lorries, framed in faded red
    for (let k = 0; k < 4; k++) { const a: P = [5467.7, 10321.7], e = unit(a, [5528.4, 10295]), d = 8 + k * 15, x = a[0] + e[0] * d + e[1] * 0.2, y = a[1] + e[1] * d - e[0] * 0.2; box(x, y, e, 11, 0.5, g - 0.5, g + 9.6, plain(FRAME, FRAME, { bright: true })); box(x + e[1] * 0.2, y - e[0] * 0.2, e, 9, 0.5, g - 0.5, g + 8.6, plain(0xeeece6, 0xeeece6, { bright: true })); }
    // ---- flags, palms and clipped trees before the front; chargers; coaches and lorries
    const out: P = [0.906, -0.423];
    flags([[5601.5, 10318], [5612, 10340]], 9, [0x2f6fae, 0xf4f4f0, 0x2f6fae, 0xf4f4f0]);
    for (const [x, y] of [[5604, 10326], [5607, 10333], [5611, 10342], [5642, 10403], [5645, 10410], [5648, 10417]]) palm([x, y], 9, Math.round(x + y), 2.4);
    for (let k = 0; k < 22; k++) { const t = k / 22, q: P = t < 0.34 ? [5560 + t * 118, 10250 + t * 262] : [5644 + (t - 0.34) * 80, 10406 + (t - 0.34) * 180]; bush(q[0] + out[0] * (k % 2), q[1] + out[1] * (k % 2), 1.3 + hash(k, 1004) * 0.7, k + 1005); }
    for (let k = 0; k < 3; k++) box(5615 + k * 1.6, 10333 + k * 3.4, V, 0.7, 0.9, g, g + 1.8, plain(0xf4f4f0, 0x3f9a4f));
    for (let k = 0; k < 4; k++) coach(5448 + k * 5, 10424 + k * 7.5, U, 11, k % 2 ? 0xf4f4f2 : 0xb83a34);
    for (let k = 0; k < 5; k++) coach(5492 + k * 7, 10296 - k * 3.1, V, 7.5, pick([0xf4f4f2, 0x2f5f9e, 0xf4f4f2], hash(k, 1006)));
    for (const [x, y] of [[5652, 10452], [5642, 10380], [5628, 10350], [5690, 10404]]) car(x, y, V, x);
    crowd(ccw([[5612, 10346], [5622, 10342], [5646, 10394], [5636, 10400]]), 22, 1007);
    // guard huts and kiosks at the edges of the ground
    for (const [x, y, l, w] of [[5458.6, 10327.5, 5, 5], [5602.8, 10332.2, 5, 4], [5710.7, 10256, 8, 6], [5724, 10268, 6, 4]]) box(x, y, U, l, w, g - 0.5, g + 3, plain(0xd9d6cf, 0xbfc4c6));
    // the blue board on the field, the hoarding by the road
    for (const e of [-3, 3]) rod([5757 + e, 10300], g, [5757 + e, 10300], g + 5, 0.2, 0x8d979c); box(5757, 10300.3, [1, 0], 11, 0.4, g + 3.4, g + 8.4, plain(0x1f4f9a)); board(5757, 10300, g + 3.8, "ANFAS", 2, 0xffffff, 0x1f4f9a);
    for (const [a, t] of [[5640, 10275], [5700, 10330], [5735, 10420]]) { turn(a, t, [[g, 0.3], [g + 14, 0.18]], 0xb9c1c5); box(a, t, [1, 0], 3, 0.6, g + 13.6, g + 14.3, plain(0x8d979c, 0xf4f4f0, { neon: 0xfff2d0 })); }
  },
};

/** The walls to the fair ground: brown, piers of orange-red standing before them, a white beam at the eaves; the glazed stretch in orange frames. */
function front({ box, heightAt }: Stage, g: number) {
  const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
  /** A wall from a to b, the open air on its right: a box on it, from d0 to d1 along it, standing `proud`. */
  const on = (a: P, b: P, d0: number, d1: number, proud: number, z0: number, z1: number, wc: number, o: Partial<Prism> = {}) => { const e = unit(a, b), d = (d0 + d1) / 2; box(a[0] + e[0] * d + (e[1] * proud) / 2, a[1] + e[1] * d - (e[0] * proud) / 2, e, d1 - d0, proud, g + z0, g + z1, plain(wc, wc, o)); };
  for (const [a, b, eave] of [[[5557.8, 10254.1], [5586, 10316], 12], [[5640, 10432], [5656.6, 10468], 12.6], [[5656.6, 10468], [5691.2, 10542.2], 14]] as [P, P, number][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 7.4);
    on(a, b, 0, l, 0.3, -0.5, eave, BROWN, { bright: true });
    for (let k = 0; k <= n; k++) { const d = 0.2 + (k / n) * (l - 2.8); on(a, b, d, d + 2.4, 1.4, -0.5, eave - 0.8, ORANGE, { bright: true, neon: 0x4a1c12 }); }
    on(a, b, -0.4, l + 0.4, 1.8, eave - 0.8, eave + 0.5, WHITE, { bright: true });
  }
  { // the south end of the southern hall: dark bays between grey piers
    const a: P = [5519, 10271.5], b: P = [5557.8, 10254.1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    on(a, b, 0, l, 0.3, -0.5, 11.2, 0x6f6660); for (let k = 0; k <= 5; k++) { const d = (k / 5) * (l - 1); on(a, b, d, d + 1, 0.9, -0.5, 11.2, 0xc4c0b8, { bright: true }); } on(a, b, -0.3, l + 0.3, 1.2, 11.2, 12.4, WHITE, { bright: true });
  }
  { // the glazed stretch: tall panes in frames of orange, a canopy of tin vents over it
    const a: P = [5586, 10316], b: P = [5598, 10343], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d <= l - 1.4; d += (l - 1.4) / 4) on(a, b, d, d + 1.4, 0.8, -0.5, 11.4, ORANGE, { bright: true });
    for (const z of [5.4, 10.6]) on(a, b, 0, l, 0.6, z, z + 1, ORANGE, { bright: true });
    on(a, b, -0.3, l + 0.3, 1.4, 11.6, 12.3, WHITE, { bright: true });
  }
  for (const [x, y] of [[5548, 10327], [5572, 10320], [5590, 10332]]) box(x, y, V, 3, 3, heightAt(x, y) + 11.4, g + 13.2, plain(0x8d979c, 0xc9ced0));
}

/** The entrance: a white frame as high as the halls on square columns, the doors deep in its shade, banners, the name. */
function porch({ box, board, flags }: Stage, g: number) {
  const [a, b] = PORCH, e = unit(a, b), out: P = [e[1], -e[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (d: number, f: number): P => [a[0] + e[0] * d + out[0] * f, a[1] + e[1] * d + out[1] * f];
  const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
  const on = (d0: number, d1: number, f0: number, f1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => box(...at((d0 + d1) / 2, (f0 + f1) / 2), e, d1 - d0, f1 - f0, g + z0, g + z1, plain(wc, rc, o));
  // the doors: dark glass from end to end, lit at night
  on(1.5, l - 1.5, -0.2, 0.4, -0.5, 11, DARK, DARK); for (let d = 3; d < l - 4; d += 4.2) on(d, d + 3, 0.4, 0.6, 0.2, 3.8, 0x41525c, 0x41525c, { neon: 0xffd48a });
  // columns, the beam they carry and its roof, a railing of slats along the top
  for (const [d, w] of [[0, 3], [16, 2.2], [l / 2 - 1, 2.2], [l - 18, 2.2], [l - 3, 3]]) on(d, d + w, 7, 9.6, -0.5, 11, d === 0 || d > l - 4 ? WHITE : 0xb9b4ac, WHITE, { bright: true });
  on(0, l, -0.5, 10, 11, 14.6, WHITE, 0xd9d5cc, { bright: true, neon: 0x6a6a78 }); on(-0.4, l + 0.4, -0.5, 10.6, 14.6, 15.4, WHITE, WHITE, { bright: true }); on(0.6, l - 0.6, 0.5, 9.4, 15.4, 15.55, 0xdcd9d1);
  for (let d = 1; d < l; d += 1.4) on(d, d + 0.3, 9.9, 10.2, 15.4, 16.7, 0xc9ced0, 0xc9ced0, { airy: true }); on(0, l, 9.9, 10.2, 16.7, 16.9, 0xd9dcdb, 0xd9dcdb, { airy: true });
  // the banners of a fair: the flag, the company's blue one, the founder; hoardings low between the columns
  for (const [d, c] of [[9, 0xd1262c], [l / 2 - 8, 0x1f5f9e], [l - 12, 0xc03a30]]) on(d, d + 6.5, 9.4, 9.6, 5, 11, c, c, { airy: true, bright: true, neon: c });
  on(10.6, 13.6, 9.6, 9.75, 7.4, 9.6, WHITE, WHITE, { airy: true }); on(l / 2 - 6.8, l / 2 - 3, 9.6, 9.75, 7.4, 8.6, WHITE, WHITE, { airy: true, neon: 0xf4f8ff });
  for (const [d0, d1, c] of [[4, 15.5, 0x1f5f9e], [19, l / 2 - 2, 0x2a4f8a], [l / 2 + 3, l - 19, 0xc8342c], [l - 15, l - 4, 0xb82a28]]) on(d0, d1, 8.6, 8.9, 0, 2.2, c, c, { bright: true, neon: c });
  { const q = at(l / 2, 2); board(q[0], q[1], g + 15.4, "ANTALYA EXPO CENTER", 2, 0x4b5058, WHITE); }
  flags([at(4, 16), at(14, 16)], 3, [0xf4f4f0, 0x2f6fae]);
}
