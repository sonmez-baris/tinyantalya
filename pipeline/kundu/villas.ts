// IC Hotels Villas (the "IC Residence" of IC Green Palace): tiled villas with pools of their own on red paths through a pine park, a clubhouse
// over a pool planted with palms, the great villa whose garden steps down to a long pool, four timber villas round a turquoise lake and white
// beach pavilions. Read off satellite images of 2026; looks from the hotel's photographs of 2020-2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xeee4d0, SAGE = 0xb4ba9c, TILE = 0xc8704a, TIMBER = 0x9a6644, BROWN = 0x7a5444, WHITE = 0xf6f4ee, SEAWARD: P = [0.5, -0.866], ALONG: P = [0.866, 0.5];
/** The red drives: in from the north gate past the row of small villas, round the fountain, round the villas and on to the clubhouse's pool. */
const DRIVE: P[] = [[16866, 6523], [16871, 6509], [16885, 6503.5], [16901, 6503], [16914, 6500], [16922.5, 6493.5], [16927, 6486], [16931.5, 6475], [16936, 6462], [16940.5, 6450], [16945.5, 6436], [16945.5, 6420], [16942, 6409], [16937.5, 6398], [16936, 6388]];
const LOOPS: P[][] = [
  [[16929, 6381], [16920, 6367], [16912, 6379], [16905, 6386], [16893, 6391.5], [16883.5, 6393], [16869, 6389], [16857.6, 6382], [16849.5, 6377], [16847.6, 6369], [16850.6, 6359], [16853.5, 6346], [16857.6, 6334], [16863.5, 6320], [16869, 6304], [16875.5, 6290], [16883.5, 6275], [16889, 6264], [16896, 6249], [16903, 6241.5], [16912, 6240], [16925, 6244], [16936, 6250]],
  [[16930, 6380], [16921, 6364.7], [16931, 6349], [16943, 6337], [16952, 6326], [16961, 6305], [16968, 6292], [16982, 6297], [16999, 6301]],
  [[16944, 6394], [16958, 6389], [16974, 6380], [16982, 6368], [16987, 6349], [16993, 6335], [16999.5, 6320], [17000, 6301]],
  [[16875.5, 6290], [16887, 6296], [16897, 6305], [16913, 6314]], [[16920, 6292], [16929, 6276], [16939.4, 6257], [16940, 6246], [16936, 6240]], [[16929, 6276], [16918, 6283], [16908, 6290], [16897, 6305]],
  // outside the great villa's wall, down to the foot of the grounds
  [[16916, 6243], [16908, 6232], [16909.5, 6222], [16908, 6200], [16906, 6178], [16906.5, 6158]],
  // the branch to the little turnaround
  [[16940.5, 6450], [16955, 6446.5], [16966, 6449.5], [16976, 6446], [16978, 6438], [16972, 6434], [16966, 6440], [16964, 6448]],
];
const LAKE_PATH: P[] = [[17084.5, 6175], [17096, 6170], [17106.5, 6161], [17113, 6152], [17120, 6141], [17127, 6127], [17133, 6118], [17142, 6111], [17145.5, 6102], [17143, 6095], [17137, 6088], [17127, 6081], [17115, 6074], [17101, 6073], [17089, 6078], [17079, 6088], [17072, 6099], [17072.5, 6109], [17076, 6120], [17082, 6132], [17087, 6145], [17090, 6158], [17084.5, 6175]];
/** The roofs of the villas that have a court with a pool: wings as they stand, and the pool between them. */
const COURTS: { wings: P[][]; pool: P[] }[] = [
  { wings: [[[16873.5, 6382.4], [16885.3, 6390], [16890.8, 6381], [16879.4, 6374]], [[16885.3, 6390], [16897, 6368], [16891.8, 6364.7], [16883.6, 6379.6]], [[16878, 6369.4], [16885.3, 6372.4], [16892.4, 6361], [16885.3, 6358]]], pool: [[16879.6, 6377.6], [16883.2, 6379.8], [16887.6, 6372.4], [16883.6, 6370.4]] },
  { wings: [[[16886.5, 6334], [16898.8, 6340.5], [16902.4, 6334], [16890, 6327.6]], [[16893.5, 6324.7], [16910.6, 6333.4], [16913.4, 6327.2], [16896.5, 6318.6]], [[16906, 6340], [16912, 6343], [16921, 6330.4], [16913.4, 6325.8]]], pool: [[16901, 6333.6], [16908.6, 6337.4], [16911.6, 6332.6], [16904, 6328.6]] },
  { wings: [[[16879, 6293], [16886, 6295.4], [16896.8, 6271], [16890, 6268]], [[16889, 6300], [16895, 6302.6], [16901.6, 6288], [16895.4, 6285]], [[16890, 6275.9], [16899, 6280.2], [16903.4, 6273.5], [16893, 6268]]], pool: [[16890.6, 6285.6], [16894.8, 6287], [16899.2, 6280.6], [16893.6, 6278.6]] },
  { wings: [[[16895.3, 6263], [16910, 6268.4], [16913.6, 6261], [16897, 6256.3]], [[16902, 6252], [16918, 6259], [16922.3, 6253.4], [16904.7, 6246.5]], [[16916.5, 6268.8], [16923.4, 6270.4], [16929.4, 6256], [16922.3, 6253.4]]], pool: [[16909.8, 6262], [16917.6, 6265], [16919.8, 6260], [16912, 6256.6]] },
];
/** The row of four small villas by the drive, a pool behind each, and the two houses at its end. */
const SMALL: P[][] = [
  [[16929, 6505.5], [16938, 6510], [16944.5, 6497.5], [16935.5, 6493]], [[16936, 6492.5], [16945.5, 6497], [16951.8, 6483.6], [16942.5, 6479.6]], [[16942, 6477.6], [16951.6, 6482], [16957.8, 6469.4], [16948.4, 6465]], [[16948.4, 6463.6], [16957.6, 6468], [16964.2, 6455.4], [16955, 6450.6]],
];
const SMALL_POOLS: P[][] = [[[16941, 6509], [16946.5, 6511.2], [16949.2, 6505], [16943.8, 6502.8]], [[16949, 6495.6], [16954, 6497.4], [16956.6, 6491], [16951.6, 6489.2]], [[16954.4, 6480.6], [16959.4, 6482.4], [16961.6, 6476], [16956.6, 6474.2]], [[16960.4, 6468.6], [16965.8, 6470.4], [16968.4, 6464.6], [16963, 6462.6]]];
const CLUB_POOL: P[] = [[16960, 6339], [16973, 6343.8], [16981.4, 6321], [16968.4, 6316.4]], CLUB_DECK: P[] = [[16954.6, 6342], [16975.4, 6349], [16990, 6316], [16980, 6308], [16975, 6303.4], [16966.6, 6308]];
const LONG_POOL: P[] = [[16980, 6170.4], [16992, 6177.6], [17008.4, 6152], [17006.6, 6148], [17003, 6145], [16999, 6143.4], [16995.2, 6143.2]];
const LAKE = curve([[17092, 6148], [17096.5, 6149.6], [17100.5, 6147], [17102.6, 6141.5], [17103.4, 6134], [17105.6, 6124.5], [17109, 6121], [17113.4, 6117], [17117.8, 6109], [17119.6, 6104], [17119.4, 6096], [17117.6, 6090], [17114, 6087], [17109, 6084], [17102, 6085], [17095, 6086], [17090, 6087.4], [17086.6, 6090], [17083.4, 6094.4], [17081.2, 6099], [17081.8, 6105], [17083.4, 6110], [17086.8, 6115], [17088.8, 6119], [17089.4, 6125.6], [17089.6, 6133], [17090, 6140]], 3);
const ISLAND: P[] = arc([17100.4, 6103.4], 10.4, 0, 345, 24);
/** The four timber villas on the lake's east bank: the house, and its own small pool if it has one. */
const TIMBER_VILLAS: { at: P; u: P; pool?: P[] }[] = [
  { at: [17102.6, 6150.4], u: [0.83, -0.56], pool: [[17106.4, 6143.6], [17110.6, 6147], [17113, 6144], [17108.8, 6140.8]] }, { at: [17110, 6129.6], u: [0.87, -0.5] }, { at: [17120.4, 6118.6], u: [0.87, -0.5] },
  { at: [17123.6, 6096.4], u: [0.98, -0.2], pool: [[17121.6, 6107], [17128.4, 6106], [17128, 6102.6], [17121.2, 6103.6]] },
];
/** White cabanas on the lawn above the beach, and the straw sunshades before it in blocks. */
const CABANAS: P[] = [[17099, 6034], [17094, 6024], [17098.5, 6015], [17103.4, 6008], [17111.4, 6033], [17115.6, 6025], [17120, 6017.6], [17138.6, 6057], [17150, 6055], [17135, 6047], [17155, 6048], [17139, 6038.4], [17160, 6040], [17143.6, 6030]];
const SHADES: P[][] = [[[17108, 6001], [17125, 6010], [17133.6, 5995.6], [17115, 5983.6]], [[17143.6, 6020.6], [17162, 6030.6], [17171.4, 6013], [17154.6, 6004]]];
const SHORE_WALL: P[] = [[17099, 5998.6], [17104.4, 6000.8], [17125.4, 6011.8], [17134, 6010], [17142, 6021], [17164, 6033.4], [17174, 6040]];

export const villas: Resort = {
  name: "IC Hotels Villas", zone: ZONES.villas,
  pools: [
    ...COURTS.map(({ pool }) => ({ p: pool, rim: 0.5, bathers: false })), ...SMALL_POOLS.map(p => ({ p, rim: 0.7, bathers: false })), { p: CLUB_POOL, rim: 0.8 },
    { p: LONG_POOL, c: C.AZURE, rim: 0.8 }, { p: [[16985, 6174], [16988.4, 6176], [17004.6, 6150], [17001, 6147.6]], rim: 0, bathers: false }, { p: rect([17017.4, 6121.8], [0.55, -0.835], 17.6, 4.2), c: C.AZURE, rim: 0.5, bathers: false },
    { p: LAKE, c: C.AZURE, rim: 1 }, { p: ISLAND, c: C.LAWN, rim: 0.8, bathers: false }, ...TIMBER_VILLAS.flatMap(({ pool }) => (pool ? [{ p: pool, rim: 0.5, bathers: false }] : [])),
  ],
  edges: [
    // the park's walls: along the road with its gate, down the side of the track, round the great villa
    { l: [[16772, 6521], [16860, 6523.6]], kind: "wall", h: 1.8, c: 0xd9d3c6 }, { l: [[16874, 6524], [16944, 6523]], kind: "wall", h: 1.8, c: 0xd9d3c6 },
    { l: [[16776, 6516], [16796, 6470], [16809, 6438], [16823, 6402], [16845, 6339], [16873.5, 6268], [16888, 6244], [16901, 6218], [16902.6, 6190], [16903, 6156]], kind: "wall", h: 1.8, c: 0xcfc6b4 },
    { l: [[16912, 6162], [16912.6, 6192], [16913.6, 6214], [16922, 6226], [16942, 6239.6], [16956, 6247]], kind: "wall", h: 2, c: WHITE, cap: 0xc9bba3 },
    { l: [[16944, 6520], [16976.5, 6456]], kind: "wall", h: 1.8, c: 0xe9e2d4 },
    // white wall along the beach, a clipped hedge round the pavilions, hedges of the long garden
    { l: SHORE_WALL, kind: "wall", h: 1, c: WHITE, w: 0.4 }, { l: [[17087, 6031], [17090, 6016], [17099, 6001]], kind: "hedge", h: 1.3, w: 1.6 },
    { l: [[17020, 6168], [17027, 6156], [17033, 6145], [17036, 6134]], kind: "hedge", h: 1, w: 1.6 }, { l: [[16956, 6247.6], [16975, 6249], [17000, 6247]], kind: "hedge", h: 1.6, w: 2 },
    { l: [[16955, 6346], [16976, 6353], [16993, 6316]], kind: "hedge", h: 0.9, w: 1 },
  ],
  fields: SHADES.map(p => ({ p, u: ALONG, dx: 3.6, dy: 3.9, kind: "thatch" as const, c: 0x8a755a, full: 0.96 })),
  lamps: [DRIVE, ...LOOPS.slice(0, 3), LAKE_PATH, [[17100, 6072], [17118, 6033], [17127, 6015]]],
  palmRows: [
    [[16933, 6446], [16940, 6428], [16940, 6410]], [[17037, 6084], [17043, 6062], [17055, 6042], [17064, 6024], [17066, 6014]], [[17031, 6086], [17035, 6062], [17047, 6040], [17057, 6022], [17060, 6010]],
    [[17068, 6110], [17078, 6136], [17083, 6160]], [[17072, 6090], [17090, 6070], [17108, 6068]], [[17096, 6064], [17106, 6044], [17112, 6034]], [[16994, 6346], [17002, 6320], [17008, 6306]], [[16955, 6300], [16966, 6282]],
  ],
  // old pines in the park and young trees on open lawns (satellites see far more crowns than stand there), palms round the lake, none on the cabanas' lawn
  tree: (x, y, r, k) => (hash(Math.round(x), Math.round(y), 4100) < (r < 2 ? 0.82 : r < 3 ? 0.66 : 0.4) || (y < 6046 && x > 17066) ? null : x > 17055 && y < 6170 && y > 6060 && k < 0.55 ? "palm" : k < 0.16 && r < 3 ? "palm" : k < 0.62 || y > 6390 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    const soft = (old: number) => old === C.GARDEN, red = (l: P[], w: number) => way(l, w, C.ROSE), pale = (l: P[], w: number) => way(l, w, C.KORDON);
    paint(ccw([[17060, 5966], [17070, 5996], [17087, 6004], [17104, 6001], [17125, 6011.6], [17142, 6021], [17174, 6040], [17232, 5930], [17110, 5868]]), C.SAND, soft);
    paint(ccw(ZONES.villas), C.LAWN, soft);
    // the red drives and their fountain round, the little paths to the doors
    red(DRIVE, 6); for (const l of LOOPS) red(l, 3); paint(arc([16935.5, 6386], 11.5, 0, 350, 30), C.ROSE); red([[16930, 6386], [16920, 6390], [16912, 6399], [16902, 6400]], 3);
    for (const l of [[[16927, 6507], [16922, 6503]], [[16932, 6485], [16937, 6488]], [[16938, 6470], [16944, 6473]], [[16944, 6453.5], [16949, 6457]], [[16906, 6385], [16896, 6380]], [[16868, 6303], [16881, 6296]], [[16892, 6261], [16900, 6266]], [[16875, 6321], [16888, 6329]]] as P[][]) red(l, 1.6);
    red(LAKE_PATH, 3.2); red([[17100, 6073], [17099, 6060], [17107, 6057], [17113, 6046], [17118.6, 6033], [17124, 6021], [17127.4, 6014]], 3.6); red([[17104, 6070], [17112, 6056], [17113, 6046]], 2.4); red([[17084.5, 6175], [17082, 6188], [17076, 6196]], 3); red([[17162, 6040], [17171, 6046]], 3.6);
    for (const [a, b] of [[[17112, 6149], [17106, 6144]], [[17118, 6134], [17110, 6128]], [[17126, 6123], [17118, 6118]], [[17143.5, 6096], [17128, 6097]]] as P[][]) red([a, b], 1.6);
    // the great villa's own drive of grey stone, its island, the white terraces at its ends
    way([[16905, 6158], [16917, 6162], [16928, 6169], [16935, 6178], [16934.6, 6188], [16928, 6199], [16926, 6208], [16929, 6217], [16937, 6224], [16947, 6231], [16951, 6238], [16957, 6235], [16955, 6228], [16948, 6222]], 6.4, C.PAVERS); paint(arc([16949, 6232.6], 2, 0, 340, 12), C.LAWN);
    paint(ccw([[16930, 6190], [16940, 6196], [16945, 6188], [16936, 6182]]), C.PLAZA); paint(ccw([[16944, 6181], [16955, 6188], [16961, 6176], [16951, 6170]]), C.PLAZA); paint(ccw([[16940, 6209], [16962, 6233], [16970, 6228], [16950, 6205]]), C.PLAZA);
    pale([[16935.6, 6176], [16956, 6173], [16978, 6171.6]], 1.6); pale([[16935, 6166], [16953, 6161], [16975, 6158], [16993, 6149]], 1.4); pale([[16986, 6185], [17008, 6190], [17030, 6195], [17048, 6200]], 2);
    // the clubhouse's pool terrace with its boards, the courts of the villas, the decks round the small pools
    paint(CLUB_DECK, C.KORDON); ring(CLUB_DECK, 1, C.ROSE); paint(ccw([[16975.6, 6343], [16981, 6345], [16989, 6318], [16983, 6315]]), C.BOARDS); pale([[16970, 6312], [16975, 6296]], 2.4); pale([[16950, 6303], [16963, 6308]], 1.6);
    for (const { wings, pool } of COURTS) { const [x, y] = pool.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]); paint(rect([x, y], unit(wings[0][0], wings[0][1]), 13, 9), C.PLAZA); ring(pool, 2.4, C.BOARDS); }
    for (const p of SMALL_POOLS) ring(p, 2.6, C.PLAZA);
    paint(ccw([[16912, 6312], [16921.6, 6317], [16934, 6293], [16925, 6288]]), C.PLAZA);
    // the long pool's terrace, the walk past the basin, the round garden and the winding way to the sea
    paint(ccw([[16975, 6172], [16991, 6182], [16999, 6178], [17013, 6154], [17019, 6146], [17014.6, 6139], [17006, 6133.6], [16999, 6135], [16993, 6141]]), C.PAVE);
    pale([[17003, 6136], [17012, 6122], [17020, 6110]], 2.2); pale([[17010, 6138], [17022, 6121], [17029, 6110]], 2.2);
    const circle: P = [17029.4, 6099.4]; paint(arc(circle, 11, 0, 350, 32), C.KORDON); paint(arc(circle, 8.4, 0, 350, 28), C.LAWN); pale([[17020, 6110], [17029, 6099], [17035, 6096]], 2); pale([[17022, 6093], [17029, 6096]], 1.8); ring(arc(circle, 4, 0, 340, 16), 1.4, C.KORDON); paint(arc([17034.6, 6103.6], 3.4, 0, 340, 12), C.BEDS);
    pale([[17033, 6090], [17037.4, 6074], [17042, 6060], [17050.6, 6044.6], [17058, 6033.6], [17062.4, 6024], [17065, 6013]], 3);
    const small: P = [17068, 6006.6]; paint(arc(small, 5.6, 0, 350, 20), C.KORDON); paint(arc(small, 2.8, 0, 340, 14), C.LAWN);
    // boards on the sand, the paths between the cabanas
    way([[17070, 6001.6], [17079.6, 5989]], 2.2, C.BOARDS); way([[17090, 5987.6], [17099.6, 5969]], 1.8, C.BOARDS); way([[17118, 5999], [17131, 5978]], 1.8, C.BOARDS);
    for (const [a, b] of [[[17097, 6021], [17115, 6031]], [[17101, 6012], [17120, 6022]], [[17137, 6043], [17153, 6052]], [[17141, 6034], [17158, 6044]]] as P[][]) pale([a, b], 1.4);
    way([[17088, 6030], [17099, 6046], [17107, 6052]], 1.4, C.KORDON);
    // the yard behind the north gate
    paint(ccw([[16832, 6507], [16862, 6508], [16864, 6522], [16833, 6521]]), C.PARKING);
  },

  shapes(s) {
    const { outline, block, canopy, slats, prism, turn, box, rod, table, board, lounger, parasol, palm, bush, fountain, solar, plant, car, person, cabin, plain, on, clear, heightAt } = s;
    const hip = (p: P[], b: number, rc: number, slope = 0.42) => prism(ccw(p), b, b + 0.2, { roof: Roof.HIP, slope, wc: rc, rc });
    /** Walls, a pale cornice and a tiled hip over a plan, the eaves `out` metres beyond the walls; returns their height. */
    const house = (p: P[], h: number, wc: number, rc = TILE, slope = 0.45, wall: number = Wall.FLATS, out = 0.7) => { const q = ccw(p), b = block(q, h, wc, rc, { wall, floor: 3.3 }) + h; prism(offset(q, out), b, b + 0.22, plain(0xf0ebdf, rc)); hip(offset(q, out), b + 0.22, rc, slope); return b; };
    // ---- the villas with courts: low sage wings, pools between them, loungers and a white sunshade beside each
    for (const [i, { wings, pool }] of COURTS.entries()) { for (const w of wings) house(w, 2.9, SAGE, TILE, 0.34, Wall.FLATS, 0.15);
      const [a, , , d] = pool, u = unit(a, d); for (const [k, t] of [0.2, 0.75].entries()) { const q: P = [a[0] + (d[0] - a[0]) * t - u[1] * (k ? -2.6 : -2.4), a[1] + (d[1] - a[1]) * t + u[0] * (k ? -2.6 : -2.4)]; if (clear(...q, 0.8)) lounger(q, u); }
      const w: P = [pool[2][0] + 2, pool[2][1] - 1.4]; if (clear(...w, 1.2)) parasol(w, WHITE, 1.3); person(pool[1][0] + 1.4, pool[1][1] - 1.4, 4200 + i); }
    // ---- the two large villas over the clubhouse pool, one with its terrace of loungers and dark panels on the roof
    { house([[16926, 6319.2], [16938.8, 6326.4], [16950.4, 6304.6], [16938, 6297.6]], 6.4, CREAM); const west = ccw([[16919.6, 6315.6], [16926, 6319.2], [16938, 6297.6], [16931.6, 6293.8]]), b = block(west, 6.4, CREAM, 0xd6d0c4, { wall: Wall.FLATS, floor: 3.3 }) + 6.4; solar(offset(west, -0.6), b, [0.49, -0.87], 2.4);
      for (let k = 0; k < 6; k++) { const q: P = [16915.2 + k * 2.1, 6311.5 - k * 3.5]; if (k % 2) lounger(q, [-0.87, -0.49]); else parasol([q[0] + 1.4, q[1] + 0.8], WHITE, 1.3); } }
    house([[16929, 6286], [16954, 6297.4], [16959.4, 6286], [16933.4, 6275]], 3.8, CREAM); house([[16946, 6294.6], [16953, 6297.6], [16956, 6292], [16949, 6289]], 4.6, SAGE);
    // ---- the clubhouse: three tiled pavilions, a walk of wooden slats between them, the tall lattice tower, the pergola to the drive
    for (const id of [1326519570, 1326519568, 1326519569]) { const p = outline(id); if (p.length > 2) house(p, 4.2, CREAM, TILE, 0.46, Wall.PIERS); }
    slats(ccw([[16941, 6366], [16947, 6368], [16955, 6346], [16949, 6344]]), 4.6, 0x8a5a40, 1.2); slats(ccw([[16948, 6367.6], [16970, 6375.6], [16973, 6369], [16951, 6361.6]]), 6.4, 0xb4705a, 1.3);
    { const q: P = [16945.6, 6360.4], g = heightAt(...q), u: P = [0.9, 0.436]; if (on(q)) { for (const w of rect(q, u, 3.2, 3.2)) rod(w, g, w, g + 11, 0.2, 0x6d4a34); for (let z = 4.8; z < 10.8; z += 1) box(...q, u, 3.4, 3.4, g + z, g + z + 0.4, plain(0x9a6a48, 0xa87a54, { airy: true })); box(...q, u, 4, 4, g + 11, g + 11.5, plain(WHITE)); box(...q, u, 2, 2, g + 11.5, g + 12.4, plain(0xc9bba3, WHITE)); } }
    for (let i = 0; i < 6; i++) { const q: P = [16951 + i * 4.6, 6347.6 + i * 1.6]; if (clear(...q, 1)) table(q, 0xf8f6f0, 0.35); }
    // ---- its pool: palms in square stone planters, white loungers and furled sunshades along both sides
    { const [a, b, c, d] = CLUB_POOL, at = (t: number, v: number): P => [a[0] + (d[0] - a[0]) * t + (b[0] - a[0]) * v, a[1] + (d[1] - a[1]) * t + (b[1] - a[1]) * v], u = unit(a, d), g = heightAt(16971, 6330);
      for (const [t, v] of [[0.14, 0.08], [0.5, 0.08], [0.86, 0.08], [0.14, 0.92], [0.5, 0.92], [0.86, 0.92], [0.34, 0.5], [0.72, 0.5]]) { const q = at(t, v); palm(q, 7 + hash(Math.round(t * 50), Math.round(v * 10), 4201) * 2, 4300 + Math.round(t * 100 + v * 7), 1.8); box(...q, u, 1.6, 1.6, g - 0.3, g + 0.4, plain(0x6f7a80, 0x7a9a4a)); }
      for (let k = 0; k < 7; k++) for (const v of [-0.33, 1.33]) { const q = at(0.04 + k * 0.15, v), to: P = v < 0 ? unit(a, b) : unit(b, a); lounger(q, to); if (k % 2) { rod([q[0] + u[0] * 1.3, q[1] + u[1] * 1.3], g, [q[0] + u[0] * 1.3, q[1] + u[1] * 1.3], g + 2.4, 0.09, 0x6d5a48); turn(q[0] + u[0] * 1.3, q[1] + u[1] * 1.3, [[g + 1.2, 0.3], [g + 2.6, 0.14]], WHITE); } } void c; }
    // ---- the white fountain in the middle of the red round, cars waiting by it
    { const q: P = [16937.6, 6386], g = heightAt(...q); for (const [r, z] of [[4, 0.5], [2.6, 1], [1.3, 1.8]]) turn(...q, [[g, r], [g + z, r * 0.95]], WHITE); fountain(q, 1.6); }
    for (const [x, y] of [[16918.6, 6395], [16914.6, 6398], [16910.6, 6399.6]]) car(x, y, [0.5, 0.86], Math.round(x), 0xf4f4f2);
    // ---- the long hall with sun panels over its roof and the white dome at its west end
    { const p = outline(1326519562); if (p.length > 2) { const b = block(p, 4.6, CREAM, 0xb4745c, { wall: Wall.FLATS }) + 4.6; prism(offset(p, 0.5), b, b + 0.3, plain(0xe9dfcc, 0xb4745c)); solar(offset(p, -1), b + 0.3, [0.87, 0.49], 2.4); } }
    { const q: P = [16946.6, 6257.6], g = heightAt(...q); block(rect(q, [0.87, 0.49], 11.5, 11.5), 4.8, CREAM, 0xb4745c, { wall: Wall.FLATS }); turn(...q, [[g + 4.6, 4.4], [g + 6.4, 4.2], [g + 8, 3.2], [g + 9, 1.8], [g + 9.4, 0.2], [g + 10.4, 0.1]], 0xfaf9f6); }
    // ---- the great villa: two floors of cream under many roofs, two little lantern roofs in dark wells, its lodge and garden house
    { const p = outline(1326519561); if (p.length > 2) { const b = house(p, 6.6, CREAM, TILE, 0.34);
        for (const q of [[16948, 6212.6], [16967.6, 6223.4]] as P[]) { box(...q, [0.87, 0.5], 9, 9, b, b + 2.8, plain(0x6a625e, 0x57524f)); hip(rect(q, [0.87, 0.5], 5, 5), b + 2.8, TILE, 0.5); } }
      house(rect([16934.5, 6194.5], [0.87, 0.5], 7, 6), 4, CREAM); for (const q of [[16948, 6172.5], [16957, 6177.6]] as P[]) rod(q, heightAt(...q), q, heightAt(...q) + 3.4, 0.3, WHITE);
      for (const [x, y] of [[16953, 6176], [16950, 6181], [16962, 6232], [16967, 6229]]) parasol([x, y], WHITE, 1.4); }
    house(rect([16922.4, 6182], [0.87, 0.5], 9, 10), 3.4, CREAM); house(rect([16929.6, 6156], [0.87, 0.5], 9, 8), 3.4, CREAM);
    // ---- the long pool: loungers and a table on the dark strip down its middle, two brown-roofed kiosks at its round end, lamps along the basin
    { const u = unit([16986.6, 6175], [17002.8, 6148.8]), g = heightAt(16995, 6162); for (const t of [3, 6, 12.6, 15.4]) { const q: P = [16986.6 + u[0] * t, 6175 + u[1] * t]; box(...q, u, 2.6, 3.4, g - 0.1, g + 0.25, plain(0x8d979c, 0xc9bba3)); for (const e of [-0.9, 0.9]) box(q[0] - u[1] * e, q[1] + u[0] * e, u, 1.8, 0.7, g + 0.25, g + 0.6, plain(0xe3ddd0, WHITE)); if (t > 10 && t < 14) table(q, WHITE, 0.6); }
      for (const q of [[16994.6, 6137.6], [17014.4, 6148]] as P[]) { canopy(rect(q, [0.85, 0.53], 7, 5.4), 3, 0x6d564a, { roof: Roof.HIP, slope: 0.42 }, 0x5a463a); box(...q, [0.85, 0.53], 4, 1.6, heightAt(...q), heightAt(...q) + 1, plain(0x6d5a48, 0xc9a878)); }
      for (const [x, y] of [[16976.6, 6168], [16982, 6159], [16987, 6151], [16993, 6180], [17002, 6172], [17008, 6163], [17014, 6153]]) lounger([x, y], [0.53, -0.85]); }
    for (const [x, y] of [[17009.6, 6129.6], [17015.6, 6119], [17021.6, 6108.6]]) { palm([x - 3.4, y - 2], 7.4); palm([x + 7, y + 4], 7); }
    { const g = heightAt(17036, 6103); for (const q of thick(arc([17029.4, 6099.4], 9.6, -10, 70, 8), 1.2, false)) prism(q, g - 0.3, g + 0.9, plain(WHITE, 0xfaf9f6)); for (let a = 0; a < 6; a++) bush(17029.4 + Math.cos(a + 0.4) * 6.6, 6099.4 + Math.sin(a + 0.4) * 6.6, 0.9, 4400 + a); }
    // ---- the lake: stones round the island, plumes of pampas grass, jets, the landing of planks on the west bank
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3, q: P = [17100.4 + Math.cos(a) * 8.6, 6103.4 + Math.sin(a) * 8.6], g = heightAt(...q); if (!on(q)) continue; bush(q[0], q[1], 1.3, 4500 + k); turn(...q, [[g + 1.2, 0.7], [g + 2.2, 0.9], [g + 3.1, 0.15]], 0xf0e6cc); }
    bush(17100.4, 6103.4, 2.6, 4510); bush(17103, 6105, 2, 4511); bush(17097.6, 6101.6, 2, 4512);
    for (const [x, y] of [[17096, 6141], [17096.6, 6121], [17114.6, 6099], [17092, 6096]]) fountain([x, y], 0.9);
    { const g = heightAt(17088, 6118); for (const q of thick([[17089, 6133], [17083, 6112]], 3.4, false)) prism(q, g - 0.4, g + 0.15, plain(0xc9bba3, 0xe3d6bc)); box(17089.6, 6120, [0.97, -0.24], 5, 4, g + 0.05, g + 0.2, plain(0x9a7352, 0xb9936a)); }
    // ---- the timber villas: brown walls and roofs, a deck down to the water with two loungers, dark fences between the gardens
    for (const [i, { at, u }] of TIMBER_VILLAS.entries()) { const q: P = [at[0] - u[0] * 6.4, at[1] - u[1] * 6.4], g = heightAt(...at); house(rect(at, u, 9.6, 9), 3.4, TIMBER, BROWN, 0.5, Wall.GLASS);
      box(...q, u, 3.6, 8, g - 0.3, g + 0.35, plain(0x8a6a4a, 0xb9936a)); for (const e of [-1.6, 1.6]) box(q[0] - u[1] * e, q[1] + u[0] * e, u, 1.9, 0.7, g + 0.35, g + 0.75, plain(0xe3ddd0, WHITE)); if (i % 2 === 0) parasol([q[0] - u[1] * 3, q[1] + u[0] * 3], 0x3f7a52, 1.5); }
    for (const l of [[[17105, 6136.6], [17120, 6143]], [[17111, 6124], [17126, 6129.4]], [[17120, 6108.6], [17133, 6116]], [[17117, 6085.6], [17131, 6089]], [[17129.6, 6090], [17134.6, 6107]]] as P[][]) walk(l, 1.6, 0.8, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 1.5, 0.35, heightAt(x, y) - 0.3, heightAt(x, y) + 1.5, plain(0x5f463a, 0x6d5244)); });
    // ---- the row of small villas and their pools, the house at the turnaround, the gatehouse and the cars inside the gate
    for (const [i, p] of SMALL.entries()) { house(p, 3.4, SAGE); const q = SMALL_POOLS[i]; lounger([q[2][0] + 1.6, q[2][1] - 0.6], [-0.92, 0.4]); parasol([q[1][0] + 1.8, q[1][1] + 0.6], WHITE, 1.2); }
    for (const l of [[[16945.6, 6499], [16956, 6503]], [[16952.4, 6484.6], [16962, 6488.4]], [[16958.6, 6470], [16969, 6474]]] as P[][]) for (const q of thick(l, 0.5, false)) prism(q, heightAt(...l[0]) - 0.3, heightAt(...l[0]) + 1.7, plain(0xd9c9ae, 0xe9dcc4));
    { const p = outline(1326519583); if (p.length > 2) house(p, 3.6, SAGE); }
    house(rect([16893.6, 6520], [1, 0], 7, 6), 3, CREAM); for (let k = 0; k < 5; k++) car(16838 + k * 4.6, 6515, [0.05, 1], 4600 + k); box(16867, 6521.6, [1, 0.1], 11, 0.2, heightAt(16867, 6521) + 0.9, heightAt(16867, 6521) + 1.1, plain(0xd9482f, WHITE, { airy: true })); board(16872.5, 6516, heightAt(16872.5, 6516) + 0.8, "IC", 2, 0x3a2f5a, WHITE);
    // ---- the beach: white cabanas roofed with panels, their curtains drawn back, the pavilions' own bar, the kiosk
    for (const [i, q] of CABANAS.entries()) { if (!on(q)) continue; const g = heightAt(...q), u: P = i < 7 ? [0.87, 0.5] : [0.82, 0.57], n: P = [-u[1], u[0]]; box(...q, u, 5, 3.8, g - 0.2, g + 0.3, plain(0xd9cdb8, 0xe9e0cc)); for (const w of rect(q, u, 4.6, 3.4)) rod(w, g, w, g + 2.9, 0.14, 0xfaf9f6);
      prism(ccw(rect(q, u, 5, 3.8)), g + 2.9, g + 3.15, { roof: Roof.SOLAR, wc: 0xfaf9f6, rc: 0xf4f4f0, airy: true }); box(q[0] + n[0] * 1.6, q[1] + n[1] * 1.6, u, 4.6, 0.2, g + 0.3, g + 2.9, plain(0xfaf9f6)); for (const e of [-2.3, 2.3]) box(q[0] + u[0] * e, q[1] + u[1] * e, n, 1, 0.4, g + 0.3, g + 2.9, plain(0xf4f1ea)); box(q[0] + n[0] * 0.3, q[1] + n[1] * 0.3, u, 2.2, 1.8, g + 0.3, g + 0.85, plain(0xc9bba3, i % 3 ? 0xf8f6f0 : 0x8fc0dc)); }
    for (const [x, y] of [[17096.4, 6026.6], [17100.6, 6018], [17113.6, 6036], [17124, 6013.6]]) parasol([x, y], WHITE, 1.5);
    { const p = ccw([[17121.6, 6038.4], [17132, 6042.4], [17141.4, 6024], [17127, 6018.6], [17122.4, 6029.6]]), b = block(p, 3.4, WHITE, 0x9aa8a0, { wall: Wall.GLASS }); prism(offset(p, 0.8), b + 3.4, b + 3.65, plain(WHITE, 0x9aa8a0)); hip(offset(p, 0.8), b + 3.65, 0x8d9c96, 0.16); slats(ccw([[17127, 6018], [17140.6, 6023.6], [17143.6, 6018], [17130, 6012.6]]), 3, 0xf4f1ea, 1.1); for (let i = 0; i < 5; i++) { const q: P = [17129 + i * 2.8, 6014 + i * 1.3]; if (clear(...q, 0.8)) table(q, 0xf8f6f0, 0.45); } }
    { const p = rect([17163, 6049], [0.87, 0.5], 9, 8), b = block(p, 3, TIMBER, BROWN, { wall: Wall.GLASS }); hip(offset(p, 0.6), b + 3, 0x8a5a4a, 0.42); }
    // ---- the private pavilion out on the sand, the white lifeboat post, the gate in the beach wall
    { const q: P = [17086.4, 5993.6], u: P = [0.82, -0.57], g = heightAt(...q); box(...q, u, 16, 9.6, g - 0.4, g + 0.45, plain(0x8a6a4a, 0xb9936a)); const w: P = [17083.6, 5995.6]; house(rect(w, u, 8, 7.4), 3.2, TIMBER, BROWN, 0.5, Wall.GLASS); for (const e of [-1.2, 1.4]) lounger([17091.4 + e, 5989.6 - e], SEAWARD); parasol([17092.6, 5993], WHITE, 1.3); }
    cabin([17162, 5996], SEAWARD, 2.6, 0xf4f4f0, false); canopy(rect([17134.6, 6012], ALONG, 6, 3), 2.6, 0xf4f1ea, {}, WHITE);
    for (const [x, y] of [[17118, 5974], [17147, 5993], [17165, 6000], [17091, 5968], [17130, 5980]]) person(x, y, Math.round(x * 3));
    for (const [x, y] of [[16962, 6330], [17066, 6016], [17120, 6050], [16938, 6330], [16885, 6345], [17029, 6086], [16990, 6160]]) person(x, y, Math.round(x + y));
    plant(rect([16975, 6271], [0.87, 0.49], 30, 6), heightAt(16975, 6271) + 5.4, 5, 4700);
  },
};
