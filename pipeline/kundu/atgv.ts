// ATGV's training and social facility (the judges' house of Antalya) between the Aksu's last bend and the sea: curving white houses under
// tiles, the restaurant's wide red roof, the two new grey-roofed hotels by the river, a round pool ringed in red awnings, the courts, the
// initials clipped out of the lawn, the amphitheatre and the green pier. Read off satellite images of 2026; looks from photographs of 2014-2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f0e8, TILE = 0xd5825a, RED = 0xa64a46, SLATE = 0x646b74, SEAWARD: P = [0.5, -0.866], ALONG: P = [0.866, 0.5];
/** The promenade that crosses the whole garden behind the sea lawns. */
const PROMENADE: P[] = [[16710, 5894], [16716, 5897.5], [16785, 5930.6], [16840, 5958.8], [16890, 5985], [16940, 6010], [16977, 6029.5], [17006, 6043], [17012, 6048]];
/** The brick wall above the sand, with its jogs where the gates are. */
const WALL_SEA: P[] = [[16700.6, 5795], [16719, 5790], [16732, 5785.6], [16741, 5784], [16750, 5788], [16760.5, 5793], [16762, 5791], [16778, 5801], [16810, 5815.5], [16834, 5829], [16836.5, 5827], [16863, 5843.5], [16864.5, 5846.5], [16882.5, 5857], [16902, 5869.5], [16901, 5872], [16930, 5887.5], [16965, 5905.5], [16962.8, 5908], [16994, 5924.5], [17022, 5941], [17038, 5950], [17063, 5964]];
const AMPHI: P = [17000, 6008], POOL: P = [16935.6, 5961], PADDLE: P = [16923.4, 5949.4];
const ROUND_POOL: P[] = [...arc(POOL, 13.75, 238.5, 568.7, 40), ...arc(PADDLE, 5, 88.4, 358.8, 16)];
const POOL_DECK = curve([[16927.5, 5985], [16935, 5987], [16944, 5986], [16952.5, 5981], [16956, 5978], [16965, 5981], [16971, 5975], [16970, 5969], [16964, 5965], [16963.5, 5959], [16956, 5958], [16949, 5946], [16944, 5942], [16935, 5941], [16928, 5937], [16919, 5938], [16914, 5943], [16910, 5950], [16911, 5958], [16912.5, 5965], [16918, 5975]], 4);
const BATHS: P[] = [[16762.5, 5849], [16775.5, 5855], [16780, 5842], [16767.5, 5837]], SW_DECK: P[] = [[16724, 5838], [16732.5, 5841], [16745, 5840], [16752, 5836], [16757.5, 5829], [16758.5, 5821], [16760.5, 5811], [16755, 5807], [16732.5, 5795.5], [16725.6, 5798.5], [16720, 5808], [16715.5, 5820], [16717.5, 5830]];
/** The houses: north row of three floors, the smaller ones of two. */
const HOUSES: [number, number][] = [[1326519550, 3], [1326519551, 3], [1326519552, 3], [1326519553, 3], [1326519554, 3], [1326519555, 3], [1326519556, 2], [1326519557, 2], [1326519558, 2], [1326519559, 2]];
const KAMELYAS: P[] = [[16781, 5886], [16784.5, 5879], [16788, 5872], [16792, 5864], [16796, 5856], [16806, 5886], [16810, 5878.5], [16814, 5871]];
/** The trees of the sea garden, one by one: it is open lawn, and satellites see a crown in every hedge and shadow there. Palms first. */
const GARDEN_PALMS: P[] = [
  [16732.5, 5927.5], [16765, 5930], [16792.5, 5944], [16790, 5952], [16769, 5900], [16772.5, 5892.5], [16777.5, 5882.5], [16782.5, 5872.5], [16790, 5855], [16795, 5850], [16801, 5841], [16745, 5872.5], [16747.5, 5865], [16746, 5878], [16750, 5883], [16754, 5895], [16755, 5904],
  [16739, 5892.5], [16725, 5886], [16716, 5875], [16726, 5870], [16737.5, 5862.5], [16720, 5860], [16743, 5856], [16892, 5905], [16895, 5899], [16902, 5891], [16887.5, 5917], [16890, 5913], [16921, 5921], [16956, 5916], [16958, 5912], [16949, 5937.5], [16911, 5893], [16869, 5872], [16852, 5895],
  [16720, 5902.5], [16734, 5909.5], [16748, 5916], [16762, 5923], [16776, 5920], [16790, 5927], [16820, 5942], [16852, 5958], [16878, 5972], [16905, 5987], [16919, 5994], [16948, 6008], [16962, 6026], [16991, 6030], [16728, 5898], [16756, 5912], [16798, 5932], [16828, 5958], [16866, 5978], [16930, 6010], [16975, 6022],
];
const GARDEN_TREES: [number, number, number][] = [
  [16709, 5933, 3.6], [16713, 5924, 4.2], [16716, 5917, 3.4], [16715, 5908, 4], [16722, 5904, 3.2], [16709, 5850, 3], [16710, 5868, 2.8], [16739, 5945, 4.4], [16746, 5940, 3.8], [16742, 5935, 3.2], [16751, 5944, 4], [16755, 5929, 3.6], [16758, 5922, 3],
  [16782.5, 5912, 3.6], [16789, 5909, 3], [16795, 5922, 4.2], [16798, 5928, 3], [16802, 5897, 4.4], [16799, 5901, 3], [16806, 5894, 3.2], [16807, 5944, 3], [16814, 5937, 2.6], [16786, 5891, 2], [16801, 5866, 4], [16804.5, 5861.5, 3], [16844, 5970, 3], [16854, 5957, 3.8], [16856, 5953, 3],
  [16868, 5992, 5], [16950.6, 5999, 4.4], [16959, 6015, 3.8], [16969, 6016, 3.4], [16970, 6006, 3.8], [16984, 5997, 3.6], [16990, 5992, 3.4], [16981, 5935, 3.6], [16985, 5932, 3], [16971, 5960, 2.6], [16994, 5957.5, 2.4], [17009, 5981, 2.4], [16914, 5931, 2.2], [16917, 5928, 2],
  [16971, 6043, 5.4], [16975, 6037, 4], [17004, 6062, 5], [17010, 6058, 4.2], [17022, 6024, 3.6], [17027, 6019, 3], [16987, 5994, 3], [17022, 5981, 2.6], [17018, 5986, 2.2], [16978, 5936, 2.6], [16964, 6015, 3], [17024, 6041, 4], [17030, 6036, 3], [17012, 6036, 3],
];
/** Where the initials stand in the lawns: first letter's foot, direction of the line of letters. */
const INITIALS: [P, P, number][] = [[[16847.5, 5975], [0.87, 0.49], 1], [[16899.5, 5941.5], [0.83, -0.56], 0.82]];
const LETTERS: P[][][] = [
  [[[0, 0], [1.6, 7], [3.2, 0]], [[0.7, 2.8], [2.5, 2.8]]], [[[0, 7], [3.4, 7]], [[1.7, 7], [1.7, 0]]],
  [[[3.2, 6], [2.2, 7], [0.8, 7], [0, 5.6], [0, 1.4], [0.8, 0], [2.4, 0], [3.2, 1.2], [3.2, 3.4], [1.8, 3.4]]], [[[0, 7], [1.6, 0], [3.2, 7]]],
];

export const atgv: Resort = {
  name: "ATGV", zone: ZONES.atgv,
  pools: [{ p: ROUND_POOL, rim: 0.6 }, { p: BATHS, c: C.AZURE }, { p: [[16724, 5820], [16745.6, 5830.3], [16751, 5820.8], [16730, 5809]] }, { p: arc([16740.5, 5817], 9, 212, 385, 16), c: C.AZURE, rim: 0.4 }, { p: arc([16734.8, 5825.2], 3.4, 0, 340, 18), c: C.AZURE }, { p: arc([16743, 5829.5], 3.8, 20, 200, 12), c: C.AZURE, rim: 0.3 }],
  courts: [
    { kind: "tennis", at: [16822, 5894], u: [0.38, -0.925], l: 33, w: 15.5, round: C.HARD, inner: C.CLAY, fence: 4 }, { kind: "football", at: [16839, 5901], u: [0.42, -0.907], l: 39, w: 20, round: C.HARD, fence: 4 },
    { kind: "volley", at: [16871.5, 5929], u: [0.43, -0.9], l: 24, w: 11.5, round: C.SLATE },
  ],
  lots: [{ l: [[16681, 6069], [16707, 6081]], full: 0.85 }, { l: [[16877, 6124], [16916, 6132.5]], full: 0.7 }, { l: [[16927, 6134], [16951, 6139]], full: 0.55 }],
  edges: [
    { l: WALL_SEA, kind: "wall", h: 1.2, c: 0xa9624f, cap: 0xc9846a, w: 0.5 },
    { l: [[16700.6, 5795], [16709, 5812], [16711, 5840], [16711.5, 5886], [16707, 5903], [16699, 5924], [16682, 5966], [16674, 5988], [16662, 6030], [16650, 6070], [16650, 6090]], kind: "wall", h: 1.6, c: 0xd9d3c6 },
    { l: [[17063, 5964], [17050, 5974], [17040, 5995], [17028, 6030], [17012, 6056], [17000, 6084], [16994, 6101], [16982, 6153]], kind: "wall", h: 1.5, c: 0x8a5a4a, cap: 0xb9806a },
    { l: [[16742, 6114], [16775, 6133], [16811, 6140], [16820, 6110], [16980, 6154]], kind: "fence", h: 2 },
    // clipped hedges inside the sea wall and between the lawns
    { l: [[16776, 5804.5], [16830, 5831]], kind: "hedge", h: 1.5, w: 2.2 }, { l: [[16840, 5836], [16861, 5847]], kind: "hedge", h: 1.5, w: 2.2 }, { l: [[16867, 5854], [16880, 5861.5]], kind: "hedge", h: 1.5, w: 2.2 },
    { l: [[16887, 5864.5], [16900, 5873]], kind: "hedge", h: 1.5, w: 2.2 }, { l: [[16926.5, 5890], [16958, 5906.5]], kind: "hedge", h: 1.6, w: 2.6 }, { l: [[16968, 5913], [16991, 5925.5]], kind: "hedge", h: 1.6, w: 2.6 }, { l: [[16998, 5931], [17017, 5942]], kind: "hedge", h: 1.5, w: 2.2 },
    { l: [[16857, 5906], [16886, 5920.5]], kind: "hedge", h: 1.4, w: 2 }, { l: [[16843, 5934], [16873, 5947]], kind: "hedge", h: 1.4, w: 2 }, { l: [[16804, 5913], [16834, 5927]], kind: "hedge", h: 1.4, w: 2 }, { l: [[16808, 5961], [16840, 5978]], kind: "hedge", h: 1, w: 1 },
    { l: arc(AMPHI, 21.5, -38, 38, 10), kind: "hedge", h: 1.3, w: 1.8 }, { l: arc(AMPHI, 21.5, 52, 205, 20), kind: "hedge", h: 1.3, w: 1.8 }, { l: arc(AMPHI, 21.5, 232, 292, 8), kind: "hedge", h: 1.1, w: 1.4 },
  ],
  // green parasols on the sand, straw ones under the wall, split where the pier's boards cross
  rows: [
    { l: [[16764, 5789], [16878, 5852]], side: -1, step: 8.5, kind: "thatch", c: 0x9a8260 }, { l: [[16896, 5862], [17054, 5949.5]], side: -1, step: 8.5, kind: "thatch", c: 0x9a8260 },
    { l: [[16769, 5780], [16884, 5844]], side: -1, step: 6.4, kind: "square", c: 0x2f7d68 }, { l: [[16902, 5854], [17056, 5939]], side: -1, step: 6.4, kind: "square", c: 0x2f7d68 },
    { l: [[16776, 5772], [16889, 5835]], side: -1, step: 6.4, kind: "square", c: 0x2f7d68 }, { l: [[16908, 5846], [17059, 5929]], side: -1, step: 6.4, kind: "square", c: 0x2f7d68 },
  ],
  piers: [{ p: ccw([[16897.5, 5827], [16901.5, 5829.5], [16932.5, 5776], [16928.5, 5773.5]]), rail: true }, { p: ccw([[16924.3, 5771], [16936.5, 5778], [16943.5, 5766], [16931.2, 5759]]), rail: true }],
  lamps: [PROMENADE.map(([x, y]): P => [x - 1.8, y + 3.2]), [[16772, 5804], [16880, 5864]], [[16900, 5878], [17055, 5966]], [[16735, 6075], [16783, 5985]], [[16752, 6093], [16950, 6128]]],
  tree: (x, y, r, k) => {
    const seaward = y < 5894 + (x - 16710) * 0.51, initials = x > 16844 && x < 16868 && y > 5970 && y < 5996, k2 = hash(Math.round(x), Math.round(y), 3300);
    return seaward || initials || k2 < 0.42 ? null : k < 0.34 && r < 3.2 ? "palm" : k < 0.62 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    const brick = (l: P[], w: number) => { way(l, w + 1, C.BRICKS); way(l, w, C.PAVE); }, gravel = (l: P[], w = 2) => { way(l, w + 0.8, C.BRICKS); way(l, w, C.PLAZA); };
    // the sand under the sea wall; lawns: the sea garden, and the one the houses stand in
    paint(ccw([...WALL_SEA, [17110, 5870], [16780, 5680], [16700, 5700]]), C.SAND, old => old === C.GARDEN);
    paint(ccw([...PROMENADE, [17028, 6030], [17040, 5995], [17063, 5964], ...[...WALL_SEA].reverse(), [16709, 5812], [16711.5, 5886]]), C.LAWN); paint(ccw([...PROMENADE.slice(1), [16990, 6068], [16972, 6118], [16948, 6116], [16870, 6105], [16800, 6090], [16770, 6076], [16790, 5990], [16800, 5952], [16785, 5940]]), C.LAWN);
    // the drives: in from the gate, down between the hotels and the houses, along the north wall
    paint(ccw([[16676, 6086], [16718, 6103], [16742, 6112], [16746, 6085], [16733, 6070], [16710, 6066], [16680, 6062], [16668, 6076]]), C.TARMAC); way([[16733, 6106], [16731, 6088], [16736, 6072]], 10, C.TARMAC);
    paint(ccw([[16724, 6072], [16740, 6079], [16754, 6045], [16768, 6017], [16786, 5983], [16792, 5960], [16781, 5951], [16763, 6000], [16744, 6036]]), C.PLAZA);
    paint(ccw([[16678, 6078], [16700, 6050], [16674, 6030], [16688, 5996], [16681, 5972], [16668, 6000], [16657, 6040], [16655, 6070]]), C.PAVERS); paint(ccw([[16700, 6052], [16724, 6066], [16734, 6056], [16714, 6040]]), C.PAVERS);
    paint(ccw([[16690, 6042], [16698, 6046], [16724, 5990], [16737, 5984], [16748, 5960], [16740, 5952], [16728, 5964], [16712, 6002]]), C.PAVERS);
    way([[16738, 6085], [16800, 6100], [16870, 6113], [16920, 6122], [16952, 6128]], 8, C.PAVERS); paint(ccw([[16873, 6114], [16951, 6128], [16949, 6144], [16873, 6130]]), C.PAVERS); paint(ccw([[16893, 6102], [16946, 6114], [16951, 6127], [16896, 6117]]), C.PAVERS);
    way([[16869, 6112], [16879, 6094], [16884, 6074], [16880, 6064]], 4.5, C.PLAZA); way([[16770, 6090], [16775, 6078], [16796, 6070]], 4, C.PLAZA);
    // the garden gate's little round, the grass car park with its painted bays
    paint(arc([16712, 6089], 6, 0, 350, 24), C.LAWN); ring(arc([16712, 6089], 6.2, 0, 350, 24), 0.6, C.KORDON);
    paint(ccw([[16750, 6102], [16743, 6112], [16774, 6131], [16809, 6138], [16819, 6108], [16780, 6096]]), C.LAWN);
    for (const [a, b] of [[[16764, 6108], [16808, 6120]], [[16772, 6124.5], [16803, 6133]]] as [P, P][]) { way([a, b], 0.3, C.LINE); walk([a, b], 2.6, 1, (x, y, dx, dy) => way([[x + dy * 2.4, y - dx * 2.4], [x - dy * 2.4, y + dx * 2.4]], 0.2, C.LINE)); }
    // forecourts of the hotels and the restaurant's terraces
    paint(ccw([[16853, 6037], [16860, 6050], [16874, 6060], [16912, 6072], [16928, 6062], [16941, 6032], [16922, 6000], [16884, 5992], [16873, 5996]]), C.KORDON);
    paint(ccw([[16871, 6000], [16882, 6005], [16892, 5986], [16880, 5980]]), C.STEPS); paint(ccw([[16930, 6030], [16938, 6034], [16949, 6016], [16940, 6011]]), C.PLAZA);
    way([[16844, 6036], [16852, 6046], [16866, 6060]], 4, C.PLAZA);
    // the round garden walk between the houses, with its two little circles
    const roundel = (q: P, r: number) => { paint(arc(q, r, 0, 350, 20), C.PLAZA); paint(arc(q, r - 1.4, 0, 350, 20), C.LAWN); paint(arc(q, 0.8, 0, 340, 10), C.TERRACE); };
    gravel([[16844, 6044], [16847, 6032], [16851, 6024], [16853, 6014], [16857, 6007], [16862, 5999], [16866, 5988]], 1.8); roundel([16847, 6030], 3.8); roundel([16854.5, 6014.5], 3);
    gravel([[16800, 6035], [16822, 6046], [16838, 6052], [16856, 6062]]); gravel([[16798, 6008], [16812, 6012], [16830, 6024], [16845, 6028]], 1.6); gravel([[16815, 6004], [16822, 6010], [16830, 6010], [16842, 6008], [16852, 6012]], 1.4);
    gravel([[16780, 6046], [16800, 6037], [16810, 6026]], 1.4);
    brick(PROMENADE, 4.6);
    // paths across the sea lawns
    gravel([[16784, 5952], [16788, 5936], [16786, 5930]]); gravel([[16756, 5907], [16752, 5884], [16746, 5855], [16750, 5848], [16763, 5840]]); gravel([[16765, 5906], [16774, 5888], [16783, 5870], [16801, 5841], [16806, 5826]]);
    gravel([[16726, 5860], [16744, 5853], [16756, 5850], [16777, 5861], [16791, 5853]], 1.6); gravel([[16830, 5952], [16840, 5928], [16853, 5904], [16866, 5880], [16874, 5868], [16883, 5857]], 2.6);
    gravel([[16862.5, 5968], [16877.5, 5940], [16886, 5920], [16897.5, 5900], [16907.5, 5879]], 2.2); gravel([[16880.6, 5976], [16889, 5955], [16897.5, 5940], [16907.5, 5932.5], [16920, 5922.5], [16931, 5921], [16951, 5926]], 2.2);
    gravel([[16944, 5942.5], [16951, 5926], [16960, 5909], [16964, 5906]], 2.6); gravel([[16951, 5926], [16972, 5940], [16983, 5955], [16984, 5974], [16976, 5992], [16969, 6001], [16960, 6018]]);
    gravel([[16969, 5969], [16985, 5968], [17008, 5966], [17024, 5945], [17028, 5940]]); gravel([[16955, 5991], [16972, 5988], [16984, 5996]], 1.4); gravel([[16844, 5944], [16884, 5968], [16894, 5982]], 1.6);
    way([[16897.5, 5987], [16910, 5980], [16920, 5984], [16928, 5988]], 2.2, C.PLAZA); way([[16955, 5982], [16965, 5992], [16977, 6006], [16983, 6010]], 2, C.PLAZA);
    // the courts' pale surround and the red basketball ground, its lines by hand: it is smaller than a full one
    paint(ccw([[16838, 5931], [16866, 5945], [16884, 5918], [16865, 5906]]), C.KORDON);
    { const c: P = [16855.5, 5920.5], u: P = [0.42, -0.908], n: P = [-u[1], u[0]], q = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], line = (l: P[]) => way(l, 0.3, C.LINE);
      paint(rect(c, u, 24, 12.6), C.CLAY); line([q(-11, -5.6), q(11, -5.6), q(11, 5.6), q(-11, 5.6), q(-11, -5.6)]); line([q(0, -5.6), q(0, 5.6)]); line(arc(c, 1.8, 0, 360, 20));
      for (const e of [-1, 1]) { line([q(e * 11, -2.2), q(e * 6, -2.2), q(e * 6, 2.2), q(e * 11, 2.2)]); line(arc(q(e * 6, 0), 2.2, 0, 360, 20)); } }
    // the playground's dark floor, the yard of the ice-cream kiosk, the round bed in the middle lawn
    paint(ccw([[16878, 5951], [16888.5, 5954], [16899, 5927.5], [16888, 5922]]), C.BARK); paint(arc([16878.5, 5961], 6, 0, 350, 20), C.PLAZA);
    paint(arc([16881.7, 5892.5], 5, 0, 350, 20), C.BEDS);
    // the pool's deck, its stairs on the north side, flower banks round it
    paint(POOL_DECK, C.PLAZA); ring(POOL_DECK, 1.4, C.KORDON); paint(rect([16931, 5989], [0.1, 1], 9, 5), C.STEPS);
    for (const [a, b] of [[112, 150], [62, 80], [156, 178]]) way(arc([16934, 5962], 28, a, b, 10), 3.6, C.BEDS);
    // the two water gardens of the south-west corner: decks, the slides' tiled apron, the cafe's floor
    paint(SW_DECK, C.PLAZA); paint(ccw([[16756, 5851], [16777.5, 5860], [16786, 5842], [16783, 5836], [16767.5, 5829], [16763, 5831]]), C.PLAZA);
    paint(ccw([[16765, 5838], [16786, 5838], [16790, 5812], [16773, 5808]]), C.PLAZA); paint(ccw([[16785, 5840], [16800, 5846], [16806, 5826], [16791, 5815]]), C.KORDON);
    paint(ccw([[16799, 5842], [16826, 5856], [16838, 5832], [16812, 5819]]), C.KORDON);
    // the amphitheatre's bowl
    paint(arc(AMPHI, 14, 0, 350, 30), C.KORDON);
    // the river bank's track, the sheds' yard, the north pavilion
    way([[16664, 6030], [16668, 6008], [16677, 5970], [16686, 5942], [16693, 5912], [16699, 5890], [16703, 5850], [16702, 5810]], 4, C.SOIL);
    paint(ccw([[16680, 5986], [16696, 5990], [16708, 5948], [16698, 5936], [16688, 5944]]), C.CONCRETE); paint(ccw([[16708, 5962], [16730, 5970], [16738, 5948], [16714, 5940]]), C.KORDON);
    paint(arc([16967.5, 6117], 11, 0, 350, 24), C.PLAZA); paint(ccw([[16968, 6136], [16981, 6140], [16979, 6153], [16966, 6149]]), C.CONCRETE);
    // boards over the sand to the pier and to the gates
    way([[16883.5, 5856], [16900, 5828]], 2.6, C.BOARDS);
    for (const q of [[16763, 5794], [16836, 5830], [16965, 5906]] as P[]) way([q, [q[0] + 4, q[1] - 7]], 2, C.BOARDS);
  },

  shapes(s) {
    const { outline, block, canopy, slats, prism, turn, box, rod, board, table, rail, seats, slide, coil, solar, plant, playground, crowd, flags, lounger, parasol, palm, bush, person, plain, on, clear, heightAt } = s;
    const hip = (p: P[], b: number, rc: number, slope = 0.42) => prism(ccw(p), b, b + 0.2, { roof: Roof.HIP, slope, wc: rc, rc });
    // ---- the houses: balconies on white walls, tiled hips, white chimneys
    for (const [id, floors] of HOUSES) { const p = outline(id); if (p.length < 3) continue; const h = floors * 3.05 + 0.3, b = block(p, h, WHITE, TILE, { wall: Wall.FLATS, floor: 3.05 }); prism(offset(p, 0.55), b + h, b + h + 0.25, plain(WHITE, TILE)); hip(offset(p, 0.55), b + h + 0.25, TILE, 0.46);
      for (const [k, [x, y]] of offset(p, -3.4).entries()) if (k % 2) box(x, y, [0.87, 0.49], 0.9, 0.9, b + h, b + h + 2.9, plain(0xfaf8f2, 0xb8685a)); }
    // ---- the restaurant: two floors of green glass between cream piers, the bowed front to the sea, a red roof round a deck full of machines
    { const p = outline(1326519560), g = heightAt(16898, 6020), H = 8.2;
      if (p.length > 2) { prism(p, g - 2, g + H, { wall: Wall.PIERS, wc: 0xded0b6, rc: RED, floor: 4.1 }); prism(offset(p, 1.1), g + H, g + H + 0.6, plain(0x8c3f3c, RED)); }
      const top = g + H + 0.6;
      hip([[16857.5, 6035], [16871, 6043], [16883, 6016], [16872, 6002.5]], top, RED, 0.36); hip([[16911, 6050], [16922.5, 6056], [16935.5, 6032], [16920, 6033]], top, RED, 0.36);
      hip([[16872, 6002.5], [16883, 5999], [16890, 5999.5], [16901, 6001.5], [16914, 6004.5], [16924, 6016], [16935.5, 6032], [16920, 6033], [16882, 6016.5]], top, RED, 0.3);
      hip([[16906.5, 6060.5], [16920.5, 6066], [16925.5, 6056], [16911, 6050]], top, RED, 0.4); hip([[16877, 6052.5], [16895, 6061], [16899, 6054.5], [16880.5, 6046]], top, RED, 0.4);
      const flat = ccw([[16871.5, 6044], [16911, 6051], [16920, 6033.5], [16882, 6016.5]]); prism(flat, top, top + 2.3, plain(0xe6e2da, 0xd2d0ca)); plant(flat, top + 2.3, 34, 3301);
      for (const t of [0.25, 0.5, 0.75]) box(16872 + 40 * t, 6030 + 14 * t, [0.9, 0.44], 2.4, 1.4, top + 2.3, top + 4.2, plain(0xc3cacd, 0xeef0f0));
      const front: P[] = [[16873, 6001], [16880, 5997.6], [16888, 5997], [16896, 5998], [16903, 5999.6], [16910, 6001.8], [16916, 6006]];
      for (const q of front) { rod(q, heightAt(...q), q, g + H, 0.45, 0xd9ccb4); palm([q[0] + 1.5, q[1] - 5.5], 6 + hash(q[0], 3302) * 2); }
      for (const q of thick(front, 1.6, false)) prism(q, g + 4, g + 4.45, plain(0xe6dccb, 0xc9bba3)); rail(front, 0xf4f1ea, 0.05);
      for (let i = 0; i + 1 < front.length; i++) rod(front[i], g + 5.5, front[i + 1], g + 5.5, 0.07, 0xe9ecee);
      // the crescent and star above the bowed front
      { const c: P = [16897, 6000], z = top + 4.6; for (let a = 40; a < 320; a += 20) { const t = (k: number): [P, number] => [[c[0] + Math.cos((k * Math.PI) / 180) * 2.3, c[1]], z + Math.sin((k * Math.PI) / 180) * 2.3]; rod(...t(a), ...t(a + 20), a > 100 && a < 240 ? 0.42 : 0.28, 0xf4f4f0); }
        for (let a = 0; a < 5; a++) { const t = a * 1.2566 + 1.5708; rod([c[0] + 2.6, c[1]], z, [c[0] + 2.6 + Math.cos(t) * 0.9, c[1]], z + Math.sin(t) * 0.9, 0.2, 0xf4f4f0); } rod(c, top, c, z - 2.3, 0.12, 0x8d979c); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const q: P = [16920 + i * 3.6 - j * 1.5, 6001 + i * 3.4 + j * 3.6 - 4]; if (clear(...q, 1) && on(q)) table(q, 0xf4eee4, 0.5); } }
    // ---- the two new hotels by the river under grey roofs, the red-roofed hall between them
    // white frames round balconies of brown wood: the wooden piers stand proud of the sides one sees
    const hotel = (p: P[], wc: number, b: number) => { prism(p, b - 2, b + 4.2, { wall: Wall.FINS, wc: 0x9a6f50, rc: WHITE, floor: 4.2 }); prism(p, b + 4.2, b + 16.6, { wall: Wall.BALCONY, wc, rc: SLATE, floor: 3.1 }); prism(offset(p, 1.3), b + 16.6, b + 17, plain(0x4a5058, SLATE)); hip(offset(p, 1.3), b + 17, SLATE, 0.22);
      for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], u = unit(a, c); if (u[0] > 0.3 && Math.hypot(c[0] - a[0], c[1] - a[1]) > 8) walk([a, c], 3.4, 1.7, (x, y) => rod([x + u[1] * 0.4, y - u[0] * 0.4], b + 4.2, [x + u[1] * 0.4, y - u[0] * 0.4], b + 16.6, 0.22, 0xa8714c)); } };
    { const p = outline(956614691), g = heightAt(16720, 6040);
      if (p.length > 2) hotel(p, 0xeae3d6, g);
      for (const [a, b] of [[[16700, 6047], [16713, 6017]], [[16712, 6054], [16731, 6063]], [[16735.5, 6056], [16746, 6035]], [[16718, 6016], [16740, 6026]]] as [P, P][]) walk([a, b], 5.2, 2, (x, y, dx, dy) => box(x, y, [dx, dy], 1.7, 1.5, g + 17.6, g + 19.2, plain(0xf4f1ea, 0x4a5058)));
      const core = ccw([[16711, 6043], [16729, 6051.5], [16736.5, 6036.5], [16719, 6028]]); prism(core, g + 17, g + 22.6, plain(0xf4f1ea, 0xf4f1ea)); prism(offset(core, 0.5), g + 22.6, g + 23.1, plain(0xf4f1ea, 0xb9695a)); plant(core, g + 23.1, 4, 3313);
      board(16727, 6031.2, g + 20.4, "ATGV", 2, 0x2f3338, 0xf4f1ea); }
    { const p = outline(956614694), g = heightAt(16756, 5970);
      const tower = ccw([[16737, 5983.5], [16750, 5957], [16774, 5969], [16761, 5996.5]]); if (p.length > 2) hotel(tower, 0xf4f0e8, g);
      const top = ccw([[16755, 5970], [16761, 5958.5], [16770, 5963], [16764, 5975]]); prism(top, g + 17, g + 21, plain(0xd6d9d8, 0x8d979c)); box(16763, 5962, [0.87, 0.49], 7, 0.3, g + 19.2, g + 21.6, plain(0xb4332e, 0xb4332e));
      // its dining hall of dark glass, one storey out towards the garden
      const hall = ccw([[16750, 5957], [16759.5, 5933], [16780.5, 5942.5], [16772, 5961], [16774, 5969]]); block(hall, 4.6, 0x3f464e, 0x525861, { wall: Wall.CURTAIN }); prism(offset(hall, 0.5), g + 4.6, g + 5.1, plain(0x454b53, 0x5d646d)); plant(hall, g + 5.1, 4, 3303); }
    { const p = outline(956614695); if (p.length > 2) { const b = block(p, 8, WHITE, RED, { wall: Wall.PIERS, floor: 4 }); prism(offset(p, 0.7), b + 8, b + 8.4, plain(0x8c3f3c, RED)); hip(offset(p, 0.7), b + 8.4, RED, 0.34); }
      const gable = rect([16757, 6009], [0.87, 0.49], 6, 8); const b = block(gable, 6.4, WHITE, RED, { wall: Wall.GLASS }); hip(gable, b + 6.4, RED, 0.5); }
    { const p = outline(956614692); if (p.length > 2) { const b = block(p, 6.6, WHITE, 0xa8605a, { wall: Wall.FLATS, floor: 3.2 }); hip(offset(p, 0.5), b + 6.6, 0xa8605a, 0.22); } }
    { const p = outline(956614693), g = heightAt(16706, 5980); if (p.length > 2) { prism(p, g - 1, g + 9.4, { wall: Wall.RIBBON, wc: WHITE, rc: 0xc9ccc9, floor: 3.1 }); solar(p, g + 9.4, [0.82, 0.57], 2.8); prism(ccw([[16686, 5995], [16707, 6004], [16710, 5997], [16690, 5989]]), g + 9.4, g + 10.2, plain(0xd9dcd6, 0x8fa596)); } }
    for (const q of [[16683, 6004], [16687, 5997]] as P[]) box(...q, [0.87, 0.49], 2.6, 2, heightAt(...q), heightAt(...q) + 1.4, plain(0xd9dcdb, 0xc3cacd));
    // ---- the gatehouse: a dark flat roof over both lanes, the white lodge between them, the flag; the red shed by the river
    { const g = heightAt(16730, 6090); canopy(ccw([[16722.5, 6089], [16737.5, 6094.5], [16740, 6088], [16725, 6082.5]]), 5.2, 0x3f454c, { roof: Roof.HIP, slope: 0.18 }, 0xf4f1ea); block(rect([16730.5, 6088.5], [0.94, 0.34], 4.4, 3.4), 3, 0xf4f1ea, 0xd6d2ca, { wall: Wall.GLASS });
      for (const q of [[16724, 6085.5], [16738.5, 6091]] as P[]) box(...q, [0.94, 0.34], 1.4, 1.4, g, g + 5.2, plain(0xf4f1ea)); board(16729.5, 6085, g + 3.2, "ATGV", 1, 0x2f3338, 0xf4f1ea);
      flags([[16742, 6074], [16745, 6068]], 2); box(16738, 6082, [0.34, -0.94], 5, 0.2, g + 0.9, g + 1.1, plain(0xd9482f, 0xf4f4f0, { airy: true })); }
    { const p = rect([16663, 6085.5], [0.99, -0.1], 22, 9), b = block(p, 3.6, WHITE, 0xa8605a); hip(p, b + 3.6, 0xa8605a, 0.24); block(rect([16678.5, 6090], [0.9, 0.44], 5, 3), 2.6, 0xf4f4f0, 0xf4f4f0); }
    turn(16712, 6089, [[heightAt(16712, 6089), 2], [heightAt(16712, 6089) + 0.7, 1.8]], 0xc9bba3); turn(16712, 6089, [[heightAt(16712, 6089) + 0.7, 0.5], [heightAt(16712, 6089) + 2.4, 0.2]], 0xd9d3c6);
    s.coach(16664, 6072, [0.99, 0.1], 7, 0xf4f5f3);
    // ---- the carports by the north drive, the round tea pavilion, the water tanks
    for (const [a, b] of [[[16876, 6124.5], [16916, 6133]], [[16927, 6134.5], [16951, 6139.5]]] as P[][]) { const u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = rect(m, u, Math.hypot(b[0] - a[0], b[1] - a[1]), 5.6); canopy(p, 2.6, 0x9aa0a4, { roof: Roof.METAL }, 0x8d979c); }
    { const q: P = [16967.5, 6117], g = heightAt(...q); if (on(q)) { turn(...q, [[g + 3, 7.6], [g + 3.3, 7.4], [g + 5.4, 0.3]], 0x6d5a58); for (let a = 0; a < 6; a++) { const w: P = [q[0] + Math.cos(a) * 6.6, q[1] + Math.sin(a) * 6.6]; rod(w, g, w, g + 3.1, 0.16, 0xf4f1ea); table([q[0] + Math.cos(a + 0.5) * 4, q[1] + Math.sin(a + 0.5) * 4], 0xf4f1ea, a); } }
      for (const w of thick(arc(q, 9.6, 105, 215, 8), 0.8, false)) prism(w, g - 0.5, g + 1.6, plain(0xf4f1ea, 0xfaf9f5)); }
    for (let i = 0; i < 6; i++) { const q: P = [16971 + (i % 3) * 4, 6143.5 + Math.floor(i / 3) * 5 + (i % 3) * 1.1], g = heightAt(...q); turn(...q, [[g, 1.7], [g + 2.6, 1.7], [g + 3.1, 0.3]], 0xf4f4f0); }
    // ---- the river side: white sheds and awnings, the little mosque, the landing stage
    for (const [x, y, l, w] of [[16686, 5975, 14, 4.4], [16689, 5961, 12, 5], [16692, 5950, 7, 6]]) canopy(rect([x, y], [0.34, -0.94], l, w), 2.8, 0xf1ece2, { roof: Roof.HIP, slope: 0.25 }, 0x8a7a68);
    block(rect([16692, 5944], [0.34, -0.94], 4, 3), 2.6, 0xe9e2d4, RED, { roof: Roof.HIP, slope: 0.4 });
    { const p = ccw([[16712.5, 5950], [16722.5, 5943.5], [16728.5, 5950.5], [16718, 5958]]), b = block(p, 4, WHITE, 0x8f9498); prism(offset(p, 0.4), b + 4, b + 4.3, plain(0x8f9498, 0xa8aca8)); hip(offset(p, -1.6), b + 4.3, 0x7d8f88, 0.4); block(rect([16713, 5959], [0.86, 0.5], 6, 4.4), 3, WHITE, 0xa8aca8); }
    { const z = heightAt(16694, 5887); box(16689, 5887.5, [0.97, -0.24], 7, 5, 0.1, 0.6, plain(0x8a6a4a, 0xb9936a)); for (const e of [-3, 0, 3]) rod([16686, 5888 + e], 0, [16686, 5888 + e], 1.4, 0.15, 0x6d5a48); rod([16692, 5887], 0.6, [16698, 5885.5], z, 0.2, 0x8a6a4a); }
    // ---- the round pool: starfish and two swimming ropes on its floor, the red awnings round the rim, the bar under its dark roof
    { const g = heightAt(...POOL); for (const q of [[16930.5, 5967], [16938, 5964.5], [16940, 5957]] as P[]) for (let a = 0; a < 5; a++) { const t = a * 1.2566 + 0.5; box(q[0] + Math.cos(t) * 0.9, q[1] + Math.sin(t) * 0.9, [Math.cos(t), Math.sin(t)], 1.8, 0.45, g + 0.02, g + 0.06, plain(0x3f6f9a, 0x3f6f9a, { airy: true })); }
      for (const r of [16.6, 19]) walk(arc([16920.5, 5944.5], r, 18, 78, 14), 1.4, 0.7, (x, y, dx, dy) => { if (Math.hypot(x - POOL[0], y - POOL[1]) < 13) box(x, y, [dx, dy], 1.45, 0.35, g + 0.02, g + 0.06, plain(0x3f6f9a, 0x3f6f9a, { airy: true })); });
      rail(arc(PADDLE, 5.4, 300, 450, 10), 0xf4f4f0, 0.05);
      for (const q of [[16925, 5978], [16948, 5969], [16944, 5948], [16918, 5962]] as P[]) { rod(q, g, q, g + 4.6, 0.1, 0x2f3338); box(...q, [1, 0], 1.3, 0.3, g + 4.5, g + 4.9, plain(0x2f3338, 0xf0e8c8)); } }
    { const ring: P[] = [[16922, 5982.5], [16914.5, 5974], [16912, 5964], [16913, 5952], [16918, 5943.5], [16928, 5939.5], [16938, 5942.5], [16947, 5947.5], [16955, 5959.5], [16959, 5964]];
      walk(ring, 5.4, 2.7, (x, y, dx, dy) => { const q: P = [x, y], to: P = [-dy, dx]; if (!on(q)) return; const g = heightAt(...q), p = rect(q, [dx, dy], 3.5, 3); for (const w of p) rod(w, g, w, g + 2.5, 0.08, 0xf4f4f0); prism(ccw(p), g + 2.5, g + 2.75, { roof: Roof.HIP, slope: 0.22, wc: 0xf4f1ea, rc: 0xcc4654, airy: true }); for (const e of [-0.95, 0.15, 1.2]) lounger([q[0] + dx * e, q[1] + dy * e], to, 0xcc4654); });
      walk([[16931, 5984.5], [16943, 5983.5], [16950, 5979.5]], 2.2, 1, (x, y, dx, dy) => { lounger([x, y - 1], [dy, -dx], 0xf8f6f0); if (hash(Math.round(x), 3304) < 0.4) parasol([x + 1, y], 0x2f6fae, 1.3); }); }
    { const q: P = [16963.5, 5973], g = heightAt(...q); prism(ccw(arc(q, 3.4, 0, 300, 6)), g - 0.5, g + 1.1, plain(0x8a5a44, 0xd9b98a)); prism(ccw(arc(q, 6.6, 15, 315, 6)), g + 3.3, g + 3.6, { roof: Roof.HIP, slope: 0.42, wc: 0x7a3f3a, rc: 0x87504a, airy: true }); for (const w of arc(q, 6, 15, 315, 5)) rod(w, g, w, g + 3.3, 0.14, 0xf4f1ea);
      walk(arc(q, 9, -75, 105, 12), 3.4, 1.2, (x, y, _dx, _dy, at) => { if (clear(x, y, 0.9)) table([x, y], 0xf4eee4, at); });
      const k: P = [16965.5, 5951], h = heightAt(...k); slats(rect(k, [0.87, 0.49], 5.4, 4), 2.7, 0x8a6a4a, 0.9); box(...k, [0.87, 0.49], 3, 1, h, h + 1.1, plain(0x8a5a44, 0xd9b98a)); }
    crowd(POOL_DECK, 26, 3305);
    // ---- between the pool and the courts: the ice-cream pavilion, its kiosk, the playground, four little red-roofed stalls
    { const q: P = [16878.5, 5961], g = heightAt(...q); turn(...q, [[g + 2.9, 5.6], [g + 3.2, 5.4], [g + 4.9, 0.25]], 0xeee2c8); for (const w of arc(q, 5, 0, 315, 7)) rod(w, g, w, g + 3, 0.12, 0xd9d3c6); for (let a = 0; a < 5; a++) table([q[0] + Math.cos(a * 1.26) * 2.8, q[1] + Math.sin(a * 1.26) * 2.8], 0xf4f1ea, a); }
    { const p = outline(1453189777); if (p.length > 2) { const b = block(p, 3, WHITE, RED, { wall: Wall.GLASS }); hip(offset(p, 0.4), b + 3, RED, 0.45); } }
    playground([16888, 5939], 9, 3306); playground([16884, 5947], 4, 3307);
    for (const q of [[16942, 5921], [16961, 5929], [16923.5, 5920.5], [16920, 6003]] as P[]) if (on(q)) { block(rect(q, ALONG, 2.6, 2.6), 1.1, 0x9a7352, 0xd9b98a); canopy(rect(q, ALONG, 3.4, 3.4), 2.8, 0xc0564a, { roof: Roof.HIP, slope: 0.55 }, 0x8a6a4a); }
    turn(16881.7, 5892.5, [[heightAt(16881.7, 5892.5), 1.6], [heightAt(16881.7, 5892.5) + 0.8, 1.2]], 0x4a7a34); for (const w of arc([16881.7, 5892.5], 4.6, 0, 330, 11)) bush(...w, 0.7, Math.round(w[0]));
    for (const w of [...arc([16934, 5962], 30, 58, 118, 20), ...arc([16934, 5962], 30, 190, 232, 12)]) if (clear(...w, 0.8)) bush(...w, 0.9, Math.round(w[0] * 3 + w[1]));
    // ---- the garden's trees, planted after everything built
    for (const [i, q] of GARDEN_PALMS.entries()) palm(q, 7 + hash(i, 3312) * 4.5, 3320 + i);
    for (const [i, [x, y, r]] of GARDEN_TREES.entries()) s.tree([x, y], r, i % 4 ? "pine" : "leaf", 3500 + i);
    // ---- the initials clipped out of the lawn
    for (const [[x, y], u, k] of INITIALS) { let a = 0; for (const [i, letter] of LETTERS.entries()) { for (const l of letter) s.hedge(l.map(([p, q]): P => [x + (u[0] * (a + p) - u[1] * q) * k, y + (u[1] * (a + p) + u[0] * q) * k]), 0.55 * k, 0.55, 3400 + i * 40); a += 4.6; } }
    // ---- the amphitheatre: tiers round three sides, a round stage with a small red roof on the south
    { const g = heightAt(...AMPHI); seats(AMPHI, 6.4, 12.8, -40, 220, 5, 0xe3d8c4, 0.4); turn(...AMPHI, [[g, 4.6], [g + 0.35, 4.5]], 0xb9a58c);
      const p = rect([17000, 6000], [1, 0], 8, 4.4); canopy(p, 3.6, 0xa9564a, { roof: Roof.HIP, slope: 0.4 }, 0x8a6a4a); box(17000, 5998, [1, 0], 7, 0.5, g, g + 3, plain(0xe9e2d4)); }
    // ---- the south lawns: eight wooden arbours, the green-roofed pavilion with white curtains, swings along the paths
    for (const q of KAMELYAS) if (on(q)) { const g = heightAt(...q); box(...q, ALONG, 2.6, 2.6, g, g + 0.25, plain(0x8a6a4a, 0xb9936a)); canopy(rect(q, ALONG, 3.2, 3.2), 2.6, 0xd6c4a0, { roof: Roof.HIP, slope: 0.4 }, 0x6d4f36); box(...q, ALONG, 1.4, 0.8, g + 0.25, g + 0.9, plain(0x7a5a3c, 0x9a7352)); }
    { const q: P = [16771.5, 5875.5], g = heightAt(...q), p = rect(q, ALONG, 7, 6); canopy(p, 3, 0x586e60, { roof: Roof.HIP, slope: 0.45 }, 0x7a5a3c); for (const w of p) box(...w, ALONG, 0.7, 0.7, g + 0.3, g + 2.8, plain(0xf8f6f0)); table(q, 0xf4f1ea, 0.5); }
    for (const [x, y] of [[16797, 5943], [16868, 5973], [16912, 5998], [16755, 5920]]) { const g = heightAt(x, y); for (const e of [-1.3, 1.3]) rod([x + e, y], g, [x + e, y], g + 2.2, 0.09, 0x6d4f36); box(x, y, [1, 0], 3, 1.4, g + 2.2, g + 2.4, plain(0x4f7a5a, 0x5a8a66)); box(x, y, [1, 0], 2, 0.6, g + 0.5, g + 0.75, plain(0x7a5a3c, 0x9a7352)); }
    // ---- the slides: a white stair tower under a red cap, an orange and white tube, a blue bowl and four straight lanes into the pool
    { const q: P = [16779, 5814.5], g = heightAt(...q);
      prism(rect(q, [0.95, 0.31], 6.6, 5), g - 1, g + 7.6, { wall: Wall.BALCONY, wc: WHITE, rc: 0xd9d4ca, floor: 2.6 }); prism(rect([16773.5, 5820], [0.95, 0.31], 8, 3.4), g - 1, g + 5.8, { wall: Wall.BALCONY, wc: WHITE, rc: 0xd9d4ca, floor: 2.6 });
      for (const w of rect(q, [0.95, 0.31], 3.4, 3)) rod(w, g + 7.6, w, g + 10.2, 0.11, 0xf4f4f0); prism(rect(q, [0.95, 0.31], 4.4, 4), g + 10.2, g + 10.4, { roof: Roof.HIP, slope: 0.6, wc: 0xb9534a, rc: 0xb9534a });
      rail(rect([16773.5, 5820], [0.95, 0.31], 8, 3.4), 0xd9d4ca, 0.05);
      const tube = [[16781, 5816, 9.6] as [number, number, number], ...coil([16785.5, 5826], 4.6, -100, 1.45, 8.4, 2.4), [16781, 5836, 1.4] as [number, number, number], [16776.5, 5843, 0.4] as [number, number, number]];
      for (let i = 0, k = 0; i + 1 < tube.length; i += 3, k++) slide(tube.slice(i, i + 4), k % 2 ? 0xf4f1ea : 0xe2642e, 1.8, true);
      slide([[16778, 5818, 9], ...coil([16782, 5833], 3.6, 215, 1.2, 7.4, 2), [16776, 5836, 1], [16773.5, 5842, 0.3]], 0x9fd8e0, 1.8);
      for (const [a, c] of [[0, 0x8fd0e6], [1, 0xf0c33c], [2, 0x2f7fc8], [3, 0x4fae5a]]) { const x = 16776.4 - a * 2.1, y = 5820.4 - a * 0.7; slide([[x, y, 5.8], [x - 1.7, y + 5.4, 3.8], [x - 2.5, y + 8, 3.3], [x - 4.2, y + 13.4, 1.4], [x - 5.6, y + 18, 0.3]], c, 1.8); } }
    slats(ccw([[16787, 5836], [16800, 5841], [16807, 5822], [16794, 5816]]), 3, 0xb9ab98, 2.2);
    walk([[16757, 5851.5], [16777, 5859.5], [16785, 5842]], 3.6, 1.5, (x, y, dx, dy) => { const w: P = [x + dy * 0.6, y - dx * 0.6], g = heightAt(...w); rod(w, g, w, g + 2.4, 0.07, 0xf4f4f0); box(...w, [dx, dy], 3, 2.4, g + 2.4, g + 2.55, plain(0xefe6d2, 0xefe6d2, { airy: true })); lounger([w[0] - dy * 0.4, w[1] + dx * 0.4], [dy, -dx]); });
    crowd(BATHS, 6, 3308);
    // ---- the beach cafe: a tiled cabin and two rows of white awnings
    for (const p of [[[16804, 5842.5], [16815, 5847.5], [16821, 5827], [16816.5, 5824.5], [16812, 5836], [16807.5, 5834]], [[16818, 5850], [16825.5, 5853.5], [16834.5, 5836], [16827, 5833]]] as P[][]) { const q = ccw(p); canopy(q, 3, 0xf4f0e6, { roof: Roof.METAL }, 0xd9d3c6); }
    { const p = outline(1452804588); if (p.length > 2) { const b = block(p, 3.2, 0xc9a878, 0x8a5a4a, { wall: Wall.GLASS }); hip(offset(p, 0.5), b + 3.2, 0x8a5a4a, 0.4); } }
    for (const q of [[16809, 5840], [16813, 5832], [16816, 5842], [16823, 5846], [16828, 5838], [16822, 5839]] as P[]) if (on(q)) table(q, 0xf8f6f0, q[0]);
    // ---- the south-west pool: a curved wall behind its deck, the changing kiosk, red parasols, the white elephant in the shallows
    { const back = arc([16737, 5819], 24.5, 62, 205, 24); for (const w of thick(back, 1, false)) prism(w, heightAt(16716, 5822) - 1, heightAt(16716, 5822) + 2.2, plain(0x6f5a58, 0xc9bba3));
      const p = rect([16727.5, 5837], [0.9, 0.44], 6, 5), b = block(p, 3.2, WHITE, 0xd9d4ca, { wall: Wall.PLAIN }); hip(offset(p, 0.4), b + 3.2, 0x87504a, 0.3);
      walk([[16724, 5799.5], [16733, 5797.5], [16753, 5807.5], [16758, 5813]], 3.4, 1.2, (x, y, dx, dy, at) => { const w: P = [x - dy * 1.4, y + dx * 1.4]; lounger(w, [-dy, dx], 0xf8f6f0); if (Math.round(at / 3.4) % 2 === 0) parasol([w[0] + dx * 1.6, w[1] + dy * 1.6], 0xcc4654, 1.5); });
      walk([[16737, 5838.5], [16749, 5835], [16756, 5826]], 3.6, 1, (x, y, dx, dy) => { parasol([x, y], 0xcc4654, 1.5); lounger([x + dx * 1.3, y + dy * 1.3], [dy, -dx]); });
      const e: P = [16742.5, 5829.5], g = heightAt(...e); box(...e, [0.9, 0.44], 2.6, 1.5, g + 0.6, g + 2.2, plain(0xf4f1ea)); box(e[0] + 1.6, e[1] + 0.7, [0.9, 0.44], 1.2, 1.2, g + 1.4, g + 2.8, plain(0xf4f1ea)); rod([e[0] + 2.2, e[1] + 1], g + 2, [e[0] + 3, e[1] + 1.4], g + 0.4, 0.22, 0xf4f1ea); for (const d of [-0.8, 0.8]) rod([e[0] + d, e[1]], g, [e[0] + d, e[1]], g + 0.7, 0.3, 0xe3ddd0);
      rail(SW_DECK.slice(5, 11), 0xf4f4f0, 0.05); }
    // ---- the beach: stepped gates in the wall, the straw-roofed gallery beside the pier, the lifeguard's tower, the pier's green boards and canopy
    for (const [x, y] of [[16743, 5778.5], [16761, 5791], [16836, 5827.5], [16902, 5868.5], [16964, 5903.5]]) { const g = heightAt(x, y); box(x, y, ALONG, 4.6, 3.4, g - 0.5, g + 0.5, plain(0x8a5a4a, 0xc9bba3)); for (const e of [-2.1, 2.1]) box(x + e * ALONG[0], y + e * ALONG[1], ALONG, 0.5, 0.5, g, g + 1.8, plain(0xa9624f, 0xd9d3c6)); }
    { const g = heightAt(16743, 5777); block(rect([16743.5, 5776.5], ALONG, 2.6, 2.6), 2.4, 0xf4f1ea, 0xf4f4f0); box(16742, 5779, ALONG, 0.5, 4, g, g + 0.4, plain(0x6d5a48)); }
    { const p = rect([16866, 5842.8], ALONG, 24, 4.6); for (let t = -12; t <= 12; t += 4) for (const d of [-2.1, 2.1]) { const w: P = [16866 + ALONG[0] * t - ALONG[1] * d, 5842.8 + ALONG[1] * t + ALONG[0] * d], g = heightAt(...w); rod(w, g, w, g + 2.6, 0.14, 0x6d4f36); } const g = heightAt(16866, 5842.8); prism(p, g + 2.6, g + 2.95, { roof: Roof.HIP, slope: 0.3, wc: 0x8a6a48, rc: 0xa08660, airy: true }); walk([[16857, 5837.8], [16876, 5848.8]], 2.4, 0.5, (x, y) => lounger([x, y], SEAWARD, 0x2f7d68)); }
    { const q: P = [16879, 5842], g = heightAt(...q); for (const w of rect(q, ALONG, 2.2, 2.2)) rod(w, g, w, g + 3.4, 0.14, 0x8a5a3c); box(...q, ALONG, 2.6, 2.6, g + 3.4, g + 3.7, plain(0x8a5a3c, 0xb9936a)); canopy(rect(q, ALONG, 2.8, 2.8), 5.6, 0x2f7d68, { roof: Roof.HIP, slope: 0.5 }, 0x8a5a3c); rod(q, g + 5.6, q, g + 8, 0.07, 0xd9dcdb); box(q[0] + 0.7, q[1], [1, 0], 1.3, 0.08, g + 7, g + 8, plain(0xd9482f, 0xf0c33c, { airy: true })); }
    { const deck = (a: P, b: P, w: number) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, w, 0.9, 1.02, plain(0x4f9a6e, 0x5aa877)); };
      deck([16899.5, 5828], [16930.5, 5774.8], 3.6); deck([16927.8, 5764.9], [16939.9, 5771.9], 13);
      canopy(rect([16931.5, 5771], ALONG, 9, 6.4), 3.6, 0xf4f1ea, { roof: Roof.HIP, slope: 0.25 }); for (let k = 0; k < 5; k++) box(16937.6 + k * 1.3, 5776.4 - k * 2.2, SEAWARD, 0.5, 4.4, 0.8, 1.05, plain(0xd9dcdb, 0xf4f4f0));
      for (const t of [0.12, 0.3, 0.48, 0.66, 0.84]) { const q: P = [16899.5 + 31 * t + 1.6, 5828 - 53.2 * t + 0.9]; rod(q, 1, q, 3.2, 0.07, 0xf4f4f0); turn(...q, [[3.2, 0.3], [3.6, 0.22]], 0x2f3338); }
      flags([[16942, 5765], [16938.5, 5763]], 2); for (const [x, y] of [[16927, 5766], [16933, 5763], [16939, 5769]]) lounger([x, y], SEAWARD); person(16913, 5806, 3309); person(16930, 5766, 3310); }
    for (let k = 0; k < 14; k++) lounger([16873 + k * 1.15, 5839.5 + k * 0.6], SEAWARD, 0xf8f6f0);
    crowd([[16770, 5785], [16880, 5848], [16895, 5820], [16790, 5762]], 16, 3311);
  },
};
