// The wild corner at the mouth of the Aksu: a concrete car park beside Adalya, grey-green scrub crossed by dirt tracks, the walled garden
// beach club with its white pavilions in two rows round a round terrace, and the still lagoon behind its sand bar. Satellite images of 2026;
// the river mouth also from aerial photographs on the web.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f3ec, ROW: P = [0.58, -0.815], SEAWARD: P = [0.5, -0.866];
const LAGOON: P[] = [
  [16493.3, 5700], [16503, 5708], [16512, 5716.5], [16520, 5720], [16530, 5726], [16540, 5733], [16557, 5743], [16572, 5753], [16583, 5760], [16594, 5767], [16605, 5772], [16609.5, 5773], [16609.5, 5749],
  [16607, 5747], [16593, 5740], [16583, 5730], [16570, 5718], [16560, 5708], [16548, 5700], [16537, 5693], [16528, 5688], [16522, 5683], [16520, 5678], [16523, 5673], [16529, 5668], [16532, 5665], [16528, 5662], [16514, 5663], [16505, 5668], [16499.5, 5675], [16497, 5683], [16493.5, 5692],
];
/** Where Adalya's rows of white beach roofs reach over its eastern line. */
const ADALYA: [P, P][] = [[[16463.6, 5614.3], [16479, 5620.5]], [[16469, 5608.6], [16482.5, 5614.8]], [[16475, 5602], [16485.5, 5608]], [[16478, 5597], [16488, 5602]], [[16481, 5594], [16492.5, 5599]], [[16484.5, 5589], [16493.5, 5595]]];
// ---- the beach club: its walled garden, the yard by the water, the white pavilions in two rows
const GARDEN: P[] = [[16366.5, 5804], [16397, 5825], [16416, 5831], [16423, 5824], [16471, 5736], [16444, 5721], [16425, 5699.5], [16418, 5705], [16413.5, 5715], [16386, 5764], [16381, 5778], [16372, 5793]];
const YARD: P[] = [[16425, 5699], [16444, 5721], [16465, 5736], [16475, 5729], [16481, 5712], [16482, 5700], [16478, 5690], [16488, 5667], [16483, 5655], [16466, 5641], [16444, 5667], [16431, 5683]];
const EAST_ROW: P[] = [[16418, 5806.5], [16423, 5798], [16427.6, 5790], [16432.4, 5782], [16437.6, 5773.6], [16442.4, 5766], [16447, 5758], [16452, 5749.5]];
const WEST_ROW: P[] = [[16424.6, 5766.5], [16429, 5758.5], [16433.6, 5750.6], [16438.4, 5742.5], [16443.6, 5735.4]];
const PARK: P[] = [[16262, 5968], [16342, 5971], [16345, 5956], [16340, 5946], [16335, 5934], [16315, 5922], [16297, 5915], [16292, 5921], [16279, 5941]];
/** Cars left along the lagoon and by the club: where, and which way they stand. */
const CARS: [number, number, number][] = [[16487, 5727, 0.6], [16493.5, 5721, 2.2], [16501.5, 5725, 2.1], [16517, 5736, 2], [16531, 5743, 2.2], [16541, 5750, 0.5], [16551, 5755.5, 0.4], [16563, 5762, 2.3], [16572, 5766.5, 2.2], [16583, 5771, 0.5], [16589, 5776, 0.5], [16595.5, 5780, 0.5], [16527, 5798, 2], [16531.5, 5802, 2], [16536, 5805, 2], [16595, 5819, 2.2], [16471, 5743, 2.5]];

export const delta: Resort = {
  name: "delta", zone: ZONES.delta,
  lots: [{ l: [[16268, 5964.5], [16303, 5964.5]], full: 0.7 }, { l: [[16323, 5964.5], [16334, 5964.5]], full: 0.6 }],
  edges: [
    { l: [...GARDEN, GARDEN[0]], kind: "fence", h: 2.2, c: 0x4a5650 }, { l: [[16344.5, 5955], [16335, 5935], [16316, 5923], [16298, 5915]], kind: "fence", h: 1.6 },
    { l: [[16466, 5700], [16474, 5688], [16481, 5672]], kind: "hedge", h: 0.9 },
  ],
  fields: [
    { p: [[16488, 5655], [16500, 5659], [16523, 5617], [16511, 5610]], u: SEAWARD, dx: 3.4, dy: 3.8, c: 0xfaf9f4 },
    { p: [[16497, 5598], [16528, 5622], [16541, 5608], [16508, 5576], [16496, 5585]], u: [0.87, 0.5], dx: 4.6, dy: 5.4, kind: "bare", full: 0.35 },
  ],
  palmRows: [[[16460, 5700], [16470, 5683], [16478, 5667]]],
  palms: [[16449, 5722], [16477, 5698], [16484, 5690], [16478, 5682], [16390, 5797], [16399, 5806], [16381, 5786], [16396, 5752], [16420, 5720], [16410, 5728], [16450, 5728]],
  tree: (x, y, r, k) => (inside(GARDEN, x, y) || inside(YARD, x, y) ? (k < 0.14 ? "palm" : null) : y < 5790 && x > 16470 ? "bush" : r > 2.4 && k < 0.45 ? "pine" : k < 0.7 ? "bush" : "leaf"),

  ground({ paint, way, level, heightAt }) {
    const land = (o: number) => o !== C.SEA && o !== C.ASPHALT && o !== C.LINE && o !== C.SIDEWALK;   // the old river course is land again
    level([[16496, 5632], [16512, 5614], [16560, 5624], [16590, 5640], [16594, 5700], [16586, 5716], [16556, 5698], [16540, 5683], [16540, 5668], [16532, 5659], [16505, 5657]], heightAt(16490, 5640), 5);   // the old bank, smoothed into the sand bar
    paint(ZONES.delta, C.MAQUIS);
    // ---- bare and grassed-over patches in the scrub
    for (const p of [
      [[16300, 5920], [16345, 5948], [16366, 5932], [16386, 5890], [16400, 5852], [16398, 5830], [16368, 5826], [16345, 5850], [16330, 5878]],
      [[16383, 5913], [16400, 5916], [16418, 5888], [16434, 5855], [16452, 5820], [16425, 5825], [16408, 5856], [16393, 5884]],
      [[16418, 6000], [16446, 6012], [16470, 6000], [16500, 6006], [16546, 5988], [16552, 5958], [16520, 5950], [16490, 5968], [16450, 5958], [16420, 5974]],
      [[16500, 5900], [16528, 5915], [16560, 5902], [16552, 5876], [16520, 5870]],
    ] as P[][]) paint(curve(p, 4), C.DUNE);
    paint([[16440, 5838], [16461, 5817], [16483, 5795], [16499, 5781], [16527, 5783], [16557, 5808], [16590, 5817], [16609, 5830], [16609, 5774], [16590, 5772], [16557, 5755], [16527, 5739], [16495, 5716], [16484, 5710], [16473, 5730], [16465, 5742], [16430, 5802], [16420, 5828]], C.DUNE);
    way([[16468, 5744], [16500, 5762], [16540, 5773], [16589, 5792], [16605, 5806]], 7, C.SAND);
    // ---- the dirt tracks: in from the road, along the river's bank, down from the car park
    for (const [l, w] of [
      [[[16383, 6196], [16410, 6192], [16428, 6188], [16452, 6178], [16480, 6163]], 5],
      [[[16421, 6276], [16437, 6227], [16457, 6197], [16492, 6161], [16522, 6139], [16552, 6102], [16576, 6062]], 4.6],
      [[[16420, 6186], [16431, 6160], [16429, 6120], [16416, 6095], [16409, 6058], [16405, 6020], [16390, 6006], [16372, 5990]], 3.6],
      [[[16360, 5979], [16367, 5960], [16378, 5942], [16388, 5913], [16400, 5900], [16412, 5878], [16426, 5850], [16442, 5828]], 4],
      [[[16336, 5938], [16347, 5913], [16360, 5888], [16375, 5863], [16387, 5847], [16400, 5830], [16421, 5828]], 3.4],
      [[[16390, 5996], [16430, 5991], [16466, 5996], [16500, 5990]], 2.2], [[[16556, 6040], [16575, 5990], [16588, 5940], [16602, 5880], [16604, 5830]], 3],
    ] as [P[], number][]) way(l, w, C.SAND);
    // ---- the lagoon in its reeds, the sand bar and the beach
    way([...LAGOON.slice(12), ...LAGOON.slice(0, 12)], 7, C.REEDS); paint(LAGOON, C.POND, land);
    paint([[16461.5, 5618], [16468, 5652], [16481, 5666], [16495, 5664], [16505, 5661], [16520, 5659], [16533, 5662], [16536, 5668], [16531, 5678], [16535, 5688], [16548, 5696], [16570, 5713], [16593, 5736], [16610, 5745], [16610, 5757], [16638, 5641], [16560, 5481]], C.SAND, land);
    // ---- the car park, its way in, the lane along Adalya's wall
    paint(PARK, C.CONCRETE);
    way([[16312, 5984], [16314, 5968], [16316, 5947], [16310, 5932], [16292.5, 5918]], 6, C.CONCRETE);
    way([[16292.5, 5918], [16340, 5836], [16367, 5793], [16391, 5747], [16417, 5704], [16431, 5683], [16445, 5660], [16456, 5640]], 6.4, C.CONCRETE);
    // ---- the club's garden: lawns, pale walks, sand courts, the round terrace, the paved yard
    paint(GARDEN, C.LAWN); paint(YARD, C.LAWN);
    paint([[16380, 5781], [16386, 5799], [16399, 5803], [16396, 5785], [16389, 5774]], C.SOIL); paint([[16396, 5750], [16410, 5728], [16424, 5724], [16418, 5746], [16406, 5760]], C.GRASS);
    for (const l of [[[16398.5, 5812], [16411, 5797], [16452, 5734]], [[16371, 5797], [16384, 5795], [16401, 5769], [16421, 5740], [16438.6, 5718]], [[16366, 5798], [16398.5, 5812]], [[16438.6, 5718], [16452, 5734]], [[16401, 5769], [16409, 5774]]] as P[][]) way(l, 2.2, C.KORDON);
    for (const q of [...EAST_ROW, ...WEST_ROW]) paint(rect(q, ROW, 7.4, 8), C.KORDON);
    paint(arc([16416, 5779], 11.2, 0, 350, 32), C.PLAZA);
    paint(rect([16430, 5728.5], ROW, 13, 11), C.SAND); paint(rect([16426.5, 5711], ROW, 12, 11), C.SAND);
    paint([[16437, 5719], [16463, 5739], [16473, 5731], [16469, 5721], [16449, 5708]], C.CONCRETE);
    paint([[16430, 5683], [16445, 5663], [16461, 5672], [16451, 5694]], C.BOARDS);
    way([[16466, 5701], [16473, 5690], [16482, 5672], [16493, 5655], [16503, 5640], [16516, 5618]], 2.4, C.KORDON);
    paint(arc([16473, 5689.5], 3.4, 0, 350, 18), C.KORDON); paint(arc([16473, 5689.5], 1.8, 0, 350, 14), C.BEDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, boulder, heightAt, on, plain, coach, lorry, car, person, shade, cabin, bush, clear, lounger } = s;
    // ---- the pavilions: white canvas roofs on posts over their beds, the round terrace with its tables
    for (const [i, q] of [...EAST_ROW, ...WEST_ROW].entries()) cabin(q, ROW, 6, i % 5 === 3 ? 0xece4d2 : WHITE);
    { const [x, y] = [16416, 5779], z = heightAt(x, y); prism(ccw(arc([x, y], 9.4, 0, 340, 18)), z, z + 0.35, plain(0xd9cdb8, 0xe9e2d4)); for (let k = 0; k < 10; k++) { const a = k * 0.628; table([x + Math.cos(a) * 6.6, y + Math.sin(a) * 6.6], 0xf8f6f0, a); } turn(x, y, [[z, 1.4], [z + 1.4, 1.4]], 0x8a6242); }
    for (const [x, y] of [[16385.5, 5777], [16388, 5770], [16404.5, 5745.5], [16406.8, 5739.5], [16411.6, 5733.5]]) cabin([x, y], ROW, 4, WHITE);
    // ---- the long white bar, the reception at the garden's head, the stores
    block(ccw([[16386.5, 5762], [16393.8, 5763.5], [16403.5, 5745.5], [16396, 5741.5]]), 3.4, WHITE, 0xf0ede4, { wall: Wall.GLASS });
    block(ccw([[16402, 5822.5], [16413.5, 5829.5], [16417.5, 5823], [16406, 5816]]), 3.6, WHITE, 0xf2efe8); block(ccw([[16396.5, 5815], [16400.5, 5820.5], [16405, 5817.5], [16401, 5812]]), 3, WHITE, 0xf4f1ea);
    block(ccw([[16390, 5814], [16393, 5819], [16398, 5815.5], [16395, 5810.5]]), 2.6, WHITE, 0xd9d4ca); block(ccw(rect([16369, 5802], ROW, 9, 5)), 3, 0xcbb89a, 0x6a5e58, { roof: Roof.HIP, slope: 0.3 });
    canopy(ccw(rect([16409, 5812.5], ROW, 7, 5)), 2.6, 0x8a6242, { roof: Roof.HIP, slope: 0.3 });
    // ---- the restaurant by the water: two dark red roofs, the pergola between them, dark grey halls with white stripes
    block(ccw([[16449, 5707], [16457.5, 5710.5], [16463.5, 5698], [16455, 5693.5]]), 3.8, 0xe9dcc2, 0x9a4a46, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 });
    block(ccw([[16465, 5715.5], [16472.5, 5719], [16479.5, 5705.5], [16472, 5701.5]]), 3.8, 0xe9dcc2, 0x9a4a46, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 });
    slats(ccw([[16456.8, 5711.5], [16466.5, 5716.5], [16473.5, 5703], [16464, 5697.5]]), 3.2, 0xf0ece2, 1.3);
    for (const [p, h] of [[[[16430, 5697], [16438.6, 5701], [16449, 5683], [16440.6, 5678.6]], 3.6], [[[16440, 5704], [16449.5, 5706], [16455.5, 5690], [16446, 5686]], 3.4]] as [P[], number][]) { const q = ccw(p), z = block(q, h, 0xe9e4da, 0x5f6266); slats(q, z + h - heightAt(...q[0]) + 0.5, 0xf4f1ea, 3); }
    // ---- the fountain in the garden, the white square umbrellas, loungers
    { const [x, y] = [16473, 5689.5], z = heightAt(x, y); turn(x, y, [[z, 0.5], [z + 1.2, 0.3], [z + 1.4, 0.9], [z + 1.6, 0.1]], 0xe9e2d4); }
    for (const [x, y] of [[16445.6, 5678.5], [16452.6, 5683.5], [16449, 5672.5], [16457, 5677], [16453, 5665.5], [16461.5, 5671], [16456.5, 5660.5], [16466, 5665], [16461, 5654.5], [16470, 5659], [16465.5, 5648.5]] as [number, number][]) if (on([x, y])) { const q: P = [x, y]; canopy(ccw(rect(q, ROW, 5, 5)), 2.3, 0xf2eee2, { roof: Roof.TENT, slope: 0.42 }); for (const e of [-1, 1]) lounger([x + e, y - 0.4], SEAWARD); }
    // ---- the long white awnings down the beach
    { const a: P = [16474, 5660], b: P = [16503.5, 5601], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 0; k < 11; k++) { const t = (k + 0.5) * (l / 11), m: P = [a[0] + u[0] * t, a[1] + u[1] * t]; canopy(ccw(rect(m, u, l / 11 - 0.4, 11)), 2.7, k % 4 === 2 ? 0xe6dfce : 0xf4f1e8, { roof: Roof.VAULT, slope: 0.24 }); for (const e of [-3.4, 0, 3.4]) lounger([m[0] - u[1] * e, m[1] + u[0] * e], SEAWARD); } }
    for (const [a, b] of ADALYA) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 4.4); for (let k = 0; k < n; k++) { const t = (k + 0.5) * (l / n); canopy(ccw(rect([a[0] + u[0] * t, a[1] + u[1] * t], u, l / n - 0.3, 4)), 2.6, 0xf4f1e8, { roof: Roof.VAULT, slope: 0.24 }); } }
    // ---- the big canvas roof on the bar, small boats pulled up by the lagoon
    canopy(ccw([[16605, 5693], [16619.5, 5700], [16625, 5689.5], [16610.5, 5682]]), 3.2, 0xece2c8, { roof: Roof.VAULT, slope: 0.2 });
    for (let k = 0; k < 8; k++) table([16611 + (k % 4) * 3.4 + Math.floor(k / 4) * 2, 5690.5 + (k % 4) * 1.6 - Math.floor(k / 4) * 4], 0xf8f6f0, 0.45);
    for (const [x, y, a, c] of [[16536, 5682, 0.3, 0xf4f4f0], [16539.5, 5685.5, 0.5, 0xc8372d], [16544, 5683.5, 0.2, 0xf4f4f0], [16533, 5677.5, 1.2, 0x2f6fae]]) { const z = heightAt(x, y), u: P = [Math.cos(a), Math.sin(a)]; box(x, y, u, 4.4, 1.5, z, z + 0.55, plain(c, 0xe9ebea)); box(x + u[0] * 2.6, y + u[1] * 2.6, u, 1, 0.8, z, z + 0.55, plain(c)); }
    for (const [x, y] of [[16520, 5612], [16556, 5655], [16580, 5690], [16486, 5640]]) shade([x, y], SEAWARD, "round", 0xf8f6f0, x);
    for (let k = 0; k < 24; k++) { const t = hash(k, 3301), x = 16495 + t * 105 + hash(k, 3302) * 22, y = 5590 + t * 100 + hash(k, 3303) * 18; if (clear(x, y, 1)) person(x, y, 3310 + k); }
    // ---- reeds and bushes round the water, the cars on the sand
    walk([...LAGOON.slice(12), ...LAGOON.slice(0, 12)], 3.2, 1, (x, y, dx, dy, at) => { const k = Math.round(at), o = 1.2 + hash(k, 3321) * 2.6, q: P = [x + dy * o, y - dx * o], w: P = [x - dy * o, y + dx * o]; for (const p of [q, w]) if (on(p) && s.classAt(...p) === C.REEDS && hash(k, 3322 + Math.round(p[0])) < 0.55) bush(p[0], p[1], 0.8 + hash(k, 3323) * 0.9, 3324 + k); });
    for (const [x, y, a] of CARS) if (on([x, y])) car(x, y, [Math.cos(a), Math.sin(a)], Math.round(x + y));
    // ---- the car park: coaches, a lorry, the guard's red-roofed hut, the pipe frames for shade
    for (const [x, y] of [[16286, 5929], [16289, 5924.5]]) coach(x, y, [0.92, 0.4], 9.5, 0xf4f5f3);
    lorry(16338, 5952, [0.4, -0.92], 6, 0xc8372d);
    block(ccw([[16338.5, 5962], [16343, 5963], [16345.5, 5955], [16341, 5953.5]]), 3, 0xf0ece2, 0x9a4a46, { roof: Roof.HIP, slope: 0.35 });
    for (let k = 0; k <= 8; k++) { const a: P = [16299 + k * 3.6, 5921 + k * 2.6], b: P = [a[0] - 3, a[1] + 5]; if (!on(a)) continue; for (const q of [a, b]) rod(q, heightAt(...q), q, heightAt(...q) + 2.6, 0.08, 0x8d979c); rod(a, heightAt(...a) + 2.6, b, heightAt(...b) + 2.6, 0.06, 0x8d979c); if (k < 8) rod(b, heightAt(...b) + 2.6, [b[0] + 3.6, b[1] + 2.6], heightAt(b[0] + 3.6, b[1] + 2.6) + 2.6, 0.06, 0x8d979c); }
    // ---- the lone white shed in the scrub, heaps of rubble and low brush
    block(ccw([[16421, 5938.5], [16429.5, 5945], [16433.5, 5940.5], [16425, 5934]]), 3, 0xe9e4da, 0xe9ebea, { roof: Roof.METAL });
    for (let k = 0; k < 34; k++) { const x = 16330 + hash(k, 3341) * 130, y = 5830 + hash(k, 3342) * 110; if (on([x, y]) && s.classAt(x, y) === C.DUNE) boulder(x, y, 0.5 + hash(k, 3343) * 0.9, 3344 + k, [0xc9b08a, 0xb39a74, 0xd9c8a4]); }
    for (let k = 0; k < 900; k++) { const x = 16360 + hash(k, 3351) * 250, y = 5840 + hash(k, 3352) * 360; if (on([x, y]) && s.classAt(x, y) === C.MAQUIS && clear(x, y, 1)) bush(x, y, 0.45 + hash(k, 3353) * 0.8, 3354 + k); }
  },
};
