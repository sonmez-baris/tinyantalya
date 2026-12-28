// Swandor Topkapı Palace (once WOW Topkapı): Istanbul's palace rebuilt as a resort. The two-towered gate, the Tower of Justice, the kitchens'
// domes and chimneys, red-tiled wings round courtyards, pools under a white walk, Hagia Irene's twin and the Sadabad pier of two crosses.
// Read off satellite images of 2026; looks from photographs of 2018 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf8ecd2, TILE = 0xbb6c52, TIMBER = 0x72503e, STONE = 0xdfd1b4, LEAD = 0x9ea8ae, ZINC = 0xe4e4df, BRICK = 0xb76a4c, CREAM = 0xf4dfaa, DARK = 0x45525a;
/** Along the shore, and towards the sea. */
const ALONG: P = [0.87, 0.493], SEA: P = [0.493, -0.87];

/** A plan's own coordinates: `a` metres along u and `b` along v from o. */
const frame = (o: P, u: P, v: P) => (a: number, b: number): P => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
/** The room blocks (a along the shore, b towards the sea), the block by the road, the kitchens, the two piers. */
const ROOM = frame([17700, 6800], ALONG, SEA), NORTH = frame([17752, 6867], [0.985, 0.17], [-0.17, 0.985]), KITCHEN = frame([17899, 6845.5], [0.866, 0.5], [0.48, -0.877]);
const PIER = frame([17992, 6494], [0.483, -0.875], [0.875, 0.483]), JETTY = frame([18081, 6520], [0.447, -0.894], [0.894, 0.447]);
const box4 = (f: (a: number, b: number) => P, a0: number, a1: number, b0: number, b1: number) => ccw([f(a0, b0), f(a1, b0), f(a1, b1), f(a0, b1)]);

/** The room wings: [along from, along to, seaward from, seaward to] in ROOM, and in NORTH for the block by the road. */
const WINGS = [
  // the long western block with its two courtyards
  [-3, 12, 8, 122], [28, 42, 14, 68], [23, 37, 66, 122], [10, 30, 6, 20],   [-3, 36, 108, 123], [10, 30, 64, 76],
  // the bridge across to the block round the eastern courtyard
  [38, 78, 64, 89], [75, 90, 37, 89], [104, 119, 27, 88], [77, 112, 26, 40], [75, 114, 73, 90],
  // the southern block
  [-8, 7, 141, 218], [18, 33, 143, 210], [-2, 27, 137, 152], [-4, 30, 204, 219], [5, 21, 175, 185],
], NORTH_WINGS = [[-31, 31, -21, -7], [-33, 29, 8, 21], [-35, -22, -17, 19], [20, 34, -17, 23]];
/** White stair towers under green pyramids in the courtyards. */
const TURRETS: P[] = [ROOM(20, 70), ROOM(22, 102), ROOM(92, 74), ROOM(105, 47), ROOM(14, 180), NORTH(-10, 6), NORTH(5, -7), ROOM(7, 202)];
/** The great lawn, where football is played. */
const PITCH: P[] = ccw([[17843, 6548], [17853, 6516], [17867, 6496], [17884, 6505], [17901, 6522], [17897, 6548], [17884, 6584], [17861, 6589], [17847, 6573]]);

/** Pools: the small one in the western garden, the triangle for children, the landing lanes under the slides, the suites' own. */
const ASUDE: P[] = curve([[17771, 6809.5], [17766, 6806], [17765.5, 6801], [17770, 6797], [17772.5, 6792], [17772, 6786], [17776, 6784.3], [17780, 6788], [17779.5, 6794], [17776, 6799], [17777.5, 6805]], 4);
const TRIANGLE: P[] = ccw([[17811, 6711], [17813.5, 6713.5], [17826.5, 6714], [17829, 6711.5], [17822.5, 6695], [17819.5, 6695]]);
const LANES: P[][] = [[[17946.8, 6770], [17948.6, 6773.6], [17958.9, 6771], [17957, 6765]], [[17941.8, 6761], [17944.6, 6766.4], [17954, 6761.3], [17951.4, 6756]], [[17926.8, 6762], [17931.4, 6765], [17940.7, 6753.6], [17936.8, 6750.7]]];
const SUITE_POOLS = [1080653184, 1080653185, 1080653186, 1080653187, 1080653188, 1080653189, 1080653190];
/** The walk on the bridge between the two big pools. */
const BRIDGE: [P, P] = [[17874.5, 6702], [17852.5, 6742]];

/** The white sails of the beach in their rows, then those in front of the beach restaurant. */
const SAILS: P[] = [
  [17891.4, 6502.9], [17896.4, 6506.1], [17893.7, 6498.9], [17899.3, 6502.1], [17898.6, 6491.8], [17904, 6494.7], [17901.1, 6486], [17901.8, 6480.6],
  [17905, 6510.7], [17910, 6513.6], [17907, 6506.4], [17912, 6509.6], [17909.3, 6502.1], [17914.3, 6505.7], [17911.4, 6497.9], [17917.1, 6502.1], [17914.3, 6493.2], [17919.6, 6496.4],
  [17921.4, 6520], [17926.4, 6522.1], [17932.1, 6525.7], [17936.8, 6528.2], [17924.3, 6515.7], [17929.3, 6518.6], [17934.3, 6521.4], [17939.3, 6524.3], [17927.1, 6506.4], [17932.1, 6510], [17936.8, 6511.8], [17942.1, 6516.4], [17946.4, 6527.9], [17951.4, 6530], [17956.4, 6533.9], [17961.4, 6536.4], [17942.1, 6507.9], [17949, 6509.5],
];
const TERRACE_SAILS: P[] = [[17977, 6553], [17982.3, 6556.9], [17987.3, 6560], [17992.7, 6563], [17997.7, 6566], [18002.7, 6569.2], [18007.7, 6573], [18012, 6576.2]];
/** Three rows of striped awnings over the sand, each from one end to the other. */
const AWNINGS: [P, P][] = [[[17980.4, 6544.6], [18038.8, 6576.9]], [[17982.7, 6539.2], [18041.9, 6570.8]], [[17984.2, 6533.8], [18044.2, 6567.7]]];

const at = (s: Stage, q: P) => s.heightAt(...q);

/** A wing of four floors: white with arched windows, the top floor's dark balconies, a tiled hip roof with dormers and tall chimneys. */
function wing(s: Stage, f: (a: number, b: number) => P, [a0, a1, b0, b1]: number[], k: number) {
  const { prism, box, turn, plain } = s, p = box4(f, a0, a1, b0, b1), g = at(s, f((a0 + a1) / 2, (b0 + b1) / 2)), eave = g + 13;
  prism(p, g - 2, g + 9.9, { wall: Wall.PALACE, wc: WHITE, rc: TILE, floor: 3.3 });
  prism(p, g + 9.9, eave, { wall: Wall.BALCONY, wc: 0xb89478, rc: TILE, floor: 3.1 });
  prism(offset(p, 0.7), eave, eave + 0.3, { roof: Roof.HIP, slope: 0.52, wc: TIMBER, rc: TILE });
  const lengthwise = a1 - a0 > b1 - b0, len = lengthwise ? a1 - a0 : b1 - b0, half = (lengthwise ? b1 - b0 : a1 - a0) / 2 + 0.7, u = unit(f(0, 0), lengthwise ? f(1, 0) : f(0, 1));
  const spot = (t: number, off: number) => (lengthwise ? f(a0 + t, (b0 + b1) / 2 + off) : f((a0 + a1) / 2 + off, b0 + t));
  const ridge = eave + 0.3 + half * 0.52;
  for (let t = half + 1, i = 0; t < len - half; t += 9.5, i++) {   // chimneys like little minarets, red with grey caps
    const [x, y] = spot(t, (hash(k, i, 41) - 0.5) * 2.4), top = ridge + 1.8 + hash(k, i, 42) * 1.2;
    turn(x, y, [[ridge - 1.2, 0.5], [top, 0.45]], BRICK); turn(x, y, [[top, 0.66], [top + 0.45, 0.66]], WHITE); turn(x, y, [[top + 0.45, 0.6], [top + 2.3, 0.08]], 0x8d969c, Tex.LEAD);
  }
  for (let t = half + 4.6; t < len - half - 1; t += 7.6) for (const e of [-1, 1]) {   // dormers
    const q = spot(t, e * (half - 2.6));
    box(...q, u, 1.5, 1.4, eave + 1, eave + 2.5, plain(WHITE)); box(...q, u, 2, 1.8, eave + 2.5, eave + 2.7, { roof: Roof.HIP, slope: 0.8, wc: TIMBER, rc: 0xaa5640 });
  }
}

export const topkapi: Resort = {
  name: "Topkapi", zone: ZONES.topkapi,
  pools: [{ p: ASUDE }, { p: TRIANGLE }, ...LANES.map(p => ({ p: ccw(p), c: C.AZURE, rim: 0.5, bathers: false }))],
  courts: [[18006.5, 6668.4], [18022.5, 6677], [18023.8, 6636.8], [18039.8, 6645.8]].map(q => ({ kind: "tennis" as const, at: q as P, u: SEA, l: 36, w: 18, round: C.CLAY, inner: C.CLAY })),
  lots: [
    { l: [[17828, 6901.5], [17861.5, 6877.5]] }, { l: [[17809.5, 6888], [17814.5, 6857]] }, { l: [[17792.5, 6888], [17793.5, 6873]] }, { l: [[17743, 6900.5], [17769, 6908]], full: 0.6 },
    { l: [[17922.5, 6900], [17919.5, 6933]], full: 0.4 },
  ],
  edges: [
    { l: [[17663, 6865], [17806, 6581], [17814, 6567], [17861, 6480]], kind: "wall", h: 2.2, c: 0xd9cfbc }, { l: [[17667, 6863], [17805, 6590]], kind: "hedge", h: 2.6, w: 2 },
    { l: [[17932, 6988], [17940, 6846], [17989, 6755], [18072, 6605], [18098, 6564]], kind: "wall", h: 2.4, c: 0xd9cfbc },
    { l: [[17935, 6846], [17984, 6755], [18002, 6722]], kind: "hedge", h: 2.2, w: 2 },
  ],
  fields: [{ p: ccw([[18015, 6596], [18030, 6579], [18056, 6593], [18060, 6603], [18040, 6614], [18021, 6610]]), u: ALONG, dx: 5.6, dy: 5.6, kind: "square" }],
  piers: [
    { p: ccw([PIER(0, -9.5), PIER(26, -9.5), PIER(26, -25), PIER(48, -25), PIER(48, -8), PIER(65, -8), PIER(65, -24), PIER(87, -24), PIER(87, -9), PIER(108, -8.5), PIER(108, 11.5), PIER(87, 11), PIER(87, 27), PIER(65, 27), PIER(65, 10), PIER(48, 10), PIER(48, 26), PIER(26, 26), PIER(26, 10), PIER(0, 10)]), rail: true },
    { p: ccw([[17975.5, 6522], [17990.5, 6493], [17994, 6495], [17979, 6524]]) },
    { p: ccw([[18056.5, 6584], [18079.5, 6519], JETTY(0, -5.8), JETTY(31, -5.8), JETTY(31, -8), JETTY(39.5, -8), JETTY(39.5, 8.5), JETTY(31, 8.5), JETTY(31, 5.8), JETTY(0, 5.8), [18082.5, 6520.5], [18059.5, 6585]]) },
  ],
  lamps: [[[17978, 6521], [17953, 6574], [17928, 6622], [17907, 6656], [17875, 6700]], [[17797, 6601], [17838, 6612], [17870, 6598], [17906, 6547]], [[17848, 6770], [17853, 6790], [17833, 6824]]],
  palmRows: [
    [[17787, 6786], [17776, 6813]], [[17783, 6752], [17846, 6777]], [[17805, 6695], [17824, 6664], [17845, 6655]], [[17857, 6660], [17862, 6673]], [[17866, 6815], [17884, 6800], [17905, 6770]],
    [[17900, 6524], [17884, 6552], [17874, 6580]], [[17912, 6528], [17893, 6560]], [[17918, 6580], [17902, 6608]], [[17948, 6566], [17927, 6607]], [[17958, 6570], [17940, 6606]], [[17845, 6600], [17866, 6592]],
    [[17809, 6893], [17813, 6857]], [[17836, 6949], [17856, 6957]],
  ],
  tree: (x, y, r, k) => {
    if (inside(PITCH, x, y) || Math.hypot(x - 17830, y - 6877) < 11) return null;
    if (x > 17890 && y < 6592 && y > 6470) return y > 6560 && x < 17915 ? "palm" : null;   // the beach's sails were taken for crowns
    if (x > 18012 && y < 6615) return null;
    if (x > 17928 && x < 17984 && y > 6732 && y < 6780 && k < 0.6) return null;   // flumes and rocks
    if (y > 6840 && x > 17870) return null;   // tanks and domes on the service yard's roofs
    if ((x > 17826 && x < 17935 && y > 6665 && y < 6800) || (x > 17915 && x < 17985 && y > 6728)) return r < 2.2 ? "palm" : k < 0.5 ? "cypress" : "pine";
    return r < 2.4 && k < 0.45 ? "palm" : k < 0.68 ? "pine" : "leaf";
  },

  ground({ paint, way, ring, outline }) {
    // gardens: the lawns under everything that isn't paved
    paint(ccw([[17662, 6866], [17802, 6590], [17862, 6478], [17884, 6492], [17990, 6566], [18012, 6582], [18056, 6606], [18078, 6590], [17989, 6755], [17940, 6846], [17932, 6986], [17830, 6942], [17790, 6912]]), C.LAWN, o => o === C.RESORT || o === C.PATH);
    // the forecourt behind the gate, its oval garden, the drive in from the road
    paint(ccw([[17790, 6916], [17818, 6930], [17830, 6910], [17862, 6884], [17866, 6868], [17830, 6846], [17818, 6856], [17808, 6890], [17788, 6894]]), C.KORDON); way([[17799, 6931], [17810, 6906], [17819, 6893]], 7, C.KORDON);
    const oval: P[] = [[17822.5, 6888], [17825, 6889.5], [17840.5, 6877.5], [17840.5, 6874], [17830, 6866.5], [17825.5, 6867], [17822, 6884]];
    ring(oval, 1.6, C.RIM); paint(ccw(oval), C.LAWN); ring(arc([17829.5, 6877.5], 4.6, 0, 340, 18), 1.3, C.BEDS); ring(arc([17829.5, 6877.5], 2.6, 0, 340, 14), 0.7, C.OCHRE);
    way([[17790, 6903], [17776, 6912], [17762, 6906]], 5, C.KORDON); way([[17792, 6897], [17785, 6890], [17790, 6845]], 3, C.KORDON);
    // service yards behind the kitchens, along the road and round the doctor's house
    paint(ccw([[17866, 6893], [17899, 6972], [17931, 6986], [17936, 6846], [17918, 6846], [17896, 6882]]), C.CONCRETE); paint(ccw([[17666, 6862], [17678, 6848], [17690, 6822], [17714, 6828], [17712, 6870], [17700, 6880], [17682, 6872]]), C.CONCRETE);
    way([[17708, 6866], [17710, 6838], [17700, 6820], [17735, 6752], [17752, 6700], [17763, 6672]], 4, C.TARMAC);
    // the pool terraces in grey-brown setts, the paving under the halls, the walk between the kitchens and the slides
    paint(ccw([[17797, 6700], [17806, 6692], [17826, 6662], [17847, 6668], [17866, 6680], [17874, 6700], [17890, 6676], [17912, 6692], [17916, 6722], [17931, 6730], [17934, 6748], [17920, 6772], [17906, 6772], [17884, 6806], [17864, 6820], [17854, 6804], [17847, 6776], [17826, 6762], [17797, 6750]]), C.PAVERS);
    paint(ccw([[17830, 6840], [17852, 6802], [17886, 6806], [17884, 6846], [17862, 6866]]), C.KORDON);
    paint(ccw([[17918, 6748], [17924, 6776], [17946, 6784], [17960, 6776], [17984, 6760], [17990, 6740], [17958, 6724], [17934, 6736]]), C.PAVE);
    paint(curve([[17934, 6757], [17950, 6778], [17964, 6774], [17978, 6754], [17984, 6742], [17972, 6728], [17948, 6728]], 4), C.LAWN);
    // the children's lawn of turf and the deck beside it
    paint(ccw([[17810.5, 6722], [17830, 6723.5], [17828, 6743.5], [17809, 6742]]), C.PITCH); paint(ccw([[17799, 6718], [17811, 6717], [17809, 6743], [17797, 6742]]), C.DECK);
    // Sultanahmet Square: curved terraces for tables with strips of grass between
    paint(ccw([[17888, 6686], [17904, 6688], [17926, 6690], [17944, 6656], [17936, 6636], [17918, 6630], [17904, 6648], [17884, 6676]]), C.KORDON);
    for (const l of [[[17908, 6682], [17918, 6676], [17928, 6662], [17934, 6646]], [[17906, 6669], [17918, 6661], [17924, 6650], [17926, 6641]], [[17901, 6659], [17911, 6652], [17917, 6644]]] as P[][]) way(l, 2.2, C.LAWN);
    // the walk from the pools to the pier, the paths of the garden
    way([[17853, 6742], [17856, 6756], [17850, 6770], [17852, 6789], [17844, 6802]], 3.4, C.KORDON); way([[17875, 6701], [17882, 6686], [17897, 6665], [17915, 6646], [17928, 6622], [17940, 6606], [17952, 6578], [17960, 6560], [17968, 6543], [17978, 6521]], 6, C.KORDON);
    way([[17795, 6713], [17813, 6680], [17833, 6650], [17856, 6648], [17896, 6646], [17906, 6636], [17911, 6620], [17890, 6608], [17870, 6598], [17838, 6613], [17806, 6601], [17799, 6597]], 3, C.KORDON);
    way([[17870, 6598], [17888, 6566], [17900, 6544], [17909, 6530]], 3, C.KORDON); way([[17953, 6574], [17920, 6555], [17906, 6547]], 2.6, C.KORDON); way([[17953, 6574], [18009, 6606], [18018, 6588]], 2.6, C.KORDON);
    way([[17918, 6624], [17938, 6636], [17968, 6655], [17976, 6672], [17989, 6673], [18014, 6628]], 2.4, C.KORDON); way([[17957, 6722], [17944, 6730], [17931, 6744], [17919, 6761], [17913, 6768]], 3, C.KORDON);
    ring([[17951, 6689], [17949, 6709], [17957, 6722], [17976, 6732], [17996, 6732], [18005, 6712], [18003, 6693], [17988, 6684], [17965, 6686]], 3, C.KORDON);
    way([[17797, 6782], [17782, 6796], [17779, 6808], [17771, 6816], [17752, 6814], [17736, 6834], [17726, 6834]], 2.4, C.KORDON); way([[17718, 6835], [17767, 6841], [17800, 6845], [17812, 6852]], 2.6, C.KORDON);
    // the rubber floor of the Rino garden and the round beds
    paint(curve([[17970, 6668], [17984, 6666], [17997, 6648], [18008, 6630], [17998, 6614], [17986, 6630], [17972, 6648], [17966, 6660]], 4), C.SLATE);
    // the beach and its boards
    paint(ccw([[17856, 6480], [17868, 6498], [17884, 6505], [17902, 6522], [17924, 6536], [17952, 6548], [17972, 6552], [17990, 6560], [18014, 6577], [18044, 6591], [18066, 6598], [18076, 6603], [18112, 6562], [18140, 6500], [18050, 6330], [17890, 6420]]), C.SAND);
    way([[17960, 6562], [17978, 6521]], 4.2, C.BOARDS); way([[18044, 6591], [18058, 6584]], 3, C.BOARDS); way([[17866, 6496], [17906, 6521], [17956, 6545]], 1.6, C.BOARDS);
    paint(ccw([[17903.5, 6541], [17918, 6552], [17931, 6536], [17917, 6524]]), C.SAND);
    paint(outline(1080299361), C.LAWN); paint(PITCH, C.LAWN);
  },

  shapes(s) {
    const { prism, turn, box, rod, plain, outline, dome, canopy, board, table, parasol, palm, tree, shade, cabin, slide, coil, tower, footbridge, plant, flags, playground, crowd, person, clear, boulder, lounger, fountain } = s;
    /** Still water with a pale rim, painted by its own outline. */
    const water = (p: P[], c: number = C.WATER, rim = 0.8) => { const q = ccw(p); walk([...q, q[0]], 1, 0, (x, y, dx, dy) => s.paint([[x - dy * rim, y + dx * rim], [x + dy * rim, y - dx * rim], [x + dx * 1.2 + dy * rim, y + dy * 1.2 - dx * rim], [x + dx * 1.2 - dy * rim, y + dy * 1.2 + dx * rim]], C.RIM)); s.paint(q, c); };

    // ---- the big pools, traced exactly; the white walk over them between cypresses
    const big = outline(1023909130), splash = outline(1023909129);
    water(big); water(splash, C.AZURE);
    for (const id of SUITE_POOLS) water(outline(id), C.WATER, 0.5);
    water(rect([17849.5, 6627.5], ALONG, 6, 3.4), C.WATER, 0.5);
    { const [a, b] = BRIDGE, u = unit(a, b), n: P = [-u[1], u[0]];
      footbridge(a, b, 5, 1.1, 0xd8cdb8);
      for (let t = 2; t < 45; t += 6.4) for (const e of [-4, 4]) tree([a[0] + u[0] * t + n[0] * e, a[1] + u[1] * t + n[1] * e], 1.1, "cypress", Math.round(t * 3 + e), 7.4); }
    for (const [x, y] of [[17857, 6765], [17861, 6757], [17852, 6781], [17848, 6795], [17893, 6665], [17884, 6678], [17824, 6757], [17934, 6736], [17926, 6744], [17916, 6753], [17864, 6708], [17878, 6697]] as P[]) tree([x, y], 1.1, "cypress", Math.round(x), 7);
    // the children's red sea monster in the triangle, the mushroom in the round pool
    { const g = at(s, [17820, 6706]); turn(17820.5, 6705.5, [[g, 1.6], [g + 0.8, 1.2], [g + 1.6, 0.3]], 0xd8524a); turn(17823, 6704, [[g, 0.6], [g + 1.3, 0.3]], 0xf0b23c); }
    { const g = at(s, [17907, 6741]); turn(17906, 6741, [[g, 0.25], [g + 2.2, 0.25]], 0xf4f4f0); turn(17906, 6741, [[g + 1.9, 1.7], [g + 2.5, 1.1], [g + 2.8, 0.1]], 0xe0662c); turn(17911, 6737, [[g, 0.9], [g + 0.8, 0.5]], 0x4f9a4f); }
    // white parasols ringing every pool, two loungers under each
    const ringed = (p: P[], out: number, step: number, k: number) => { const q = ccw(p); walk([...q, q[0]], step, step / 2, (x, y, dx, dy, d) => { const w: P = [x + dy * out, y - dx * out]; if (s.classAt(...w) === C.PAVERS && clear(...w, 1.2)) shade(w, [-dy, dx], "round", 0xf9f7f1, k + Math.round(d)); }); };
    ringed(big, 3.2, 4.1, 100); ringed(big, 7.2, 4.6, 500); ringed(splash, 3, 3.6, 900); ringed(TRIANGLE, 3, 3.8, 1300);
    for (const [x, y] of ASUDE.filter((_, i) => i % 3 === 0)) { const q: P = [17772 + (x - 17772) * 1.75, 6797 + (y - 6797) * 1.3]; if (s.classAt(...q) !== C.WATER) shade(q, unit(q, [17772, 6797]), "round", 0xf9f7f1, Math.round(x * 3 + y)); }
    crowd(ccw([[17830, 6670], [17870, 6690], [17912, 6725], [17890, 6790], [17860, 6790], [17836, 6730]]), 120, 71);

    // ---- the room blocks
    WINGS.forEach((w, i) => wing(s, ROOM, w, 100 + i)); NORTH_WINGS.forEach((w, i) => wing(s, NORTH, w, 140 + i));
    // the dark timber bays on the wings' ends and flanks, jettied out over the ground floor
    const bay = (q: P, u: P, w: number) => { const g = at(s, q); box(...q, u, w, 1.6, g + 3.4, g + 13, { wall: Wall.PALACE, wc: TIMBER, rc: TILE, floor: 3.2 }); box(...q, u, w + 0.8, 2.4, g + 13, g + 13.3, { roof: Roof.HIP, slope: 0.6, wc: TIMBER, rc: TILE }); };
    for (const [a, b, w] of [[4.5, 122.6, 7], [30, 123.2, 7], [35, 14, 6], [4.5, 8, 6], [82, 90.4, 6], [108, 90.4, 6], [97, 26, 5], [-0.5, 218.6, 6], [26, 219.4, 6], [112, 88.6, 5]]) bay(ROOM(a, b), ALONG, w);
    for (const [a, b] of [[-3.4, 40], [-3.4, 90], [42.4, 44], [-8.4, 164], [-8.4, 196], [33.4, 176], [119.4, 58], [75, 56]]) bay(ROOM(a, b), SEA, 5.5);
    for (const [a, b, w] of [[-20, -21.4, 6], [14, -21.4, 6]]) bay(NORTH(a, b), [0.985, 0.17], w);
    for (const [i, q] of TURRETS.entries()) {
      const g = at(s, q), round = i === 4;
      if (round) { turn(...q, [[g, 4.2], [g + 15, 4.2]], WHITE); turn(...q, [[g + 15, 4.8], [g + 15.5, 4.8], [g + 17, 3.6], [g + 18.3, 1.5], [g + 18.8, 0.2]], 0xc7d6c9, Tex.LEAD); }
      else { box(...q, ALONG, 6, 6, g - 1, g + 16, { wall: Wall.PALACE, wc: WHITE, rc: ZINC, floor: 3.3 }); box(...q, ALONG, 7.2, 7.2, g + 16, g + 16.3, { roof: Roof.HIP, slope: 1.25, wc: TIMBER, rc: 0xa9bfb0 }); turn(...q, [[g + 20.6, 0.16], [g + 22.4, 0.1]], 0xf0c33c); }
    }
    // courtyard gardens: lawns, a basin, palms
    for (const [q, n] of [[ROOM(20, 36), 5], [ROOM(19, 92), 5], [ROOM(97, 56), 4], [ROOM(12, 165), 3], [ROOM(12, 195), 2], [NORTH(-15, -1), 2], [NORTH(12, 2), 3]] as [P, number][]) for (let k = 0; k < n; k++) palm([q[0] + (hash(k, n, 51) - 0.5) * 9, q[1] + (hash(k, n, 52) - 0.5) * 14], 8 + hash(k, n, 53) * 4, k + n * 13);
    fountain(ROOM(20, 46), 2.4); fountain(NORTH(-1, 0), 2);

    // ---- the little domed tents of white along the walks, and the pavilions under grey pyramids
    const domed = (q: P, size = 3.4) => { const g = at(s, q); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e * size * 0.4, q[1] + f * size * 0.4], g, [q[0] + e * size * 0.4, q[1] + f * size * 0.4], g + 2.6, 0.12, 0xf4f1ea); box(...q, ALONG, size, size, g + 2.6, g + 3, plain(0xf2eee2, 0xf7f4ec)); turn(...q, [[g + 3, size * 0.42], [g + 3.7, size * 0.36], [g + 4.2, size * 0.18], [g + 4.5, 0.08]], 0xf4f2ea, Tex.LEAD); turn(...q, [[g + 4.5, 0.09], [g + 5.2, 0.05]], 0xe0b23c); };
    for (const [a, b, n] of [[[17822.5, 6756], [17845.5, 6767.5], 6], [[17842, 6805], [17853, 6790], 4], [[17801, 6697], [17812, 6679], 5], [[17819, 6668], [17828.5, 6660.5], 3], [[17804, 6749.5], [17812, 6752.5], 3], [[17793, 6733], [17805, 6704], 6]] as [P, P, number][]) for (let k = 0; k < n; k++) domed([a[0] + ((b[0] - a[0]) * k) / (n - 1), a[1] + ((b[1] - a[1]) * k) / (n - 1)]);
    const pavilion = (q: P, r: number) => { const g = at(s, q); for (let k = 0; k < 8; k++) { const a = k * 0.785; rod([q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82], g, [q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82], g + 3.2, 0.16, 0xf4f1ea); } turn(...q, [[g + 3.2, r], [g + 3.5, r], [g + 5, r * 0.4], [g + 5.8, 0.15]], 0xcfd2cc, Tex.LEAD); };
    for (const [x, y, r] of [[17799, 6746, 4], [17799, 6704, 4], [17845.5, 6755.5, 4.6], [17826, 6662, 3.6]]) pavilion([x, y], r);

    // ---- the Lalezar kiosk: tiled walls, wide eaves, five little domes; maroon umbrellas before it
    { const p = outline(1080299475), g = at(s, [17899, 6701]);
      prism(p, g - 1, g + 5, { wall: Wall.OGIVE, wc: 0xf2ecdd, rc: ZINC, floor: 4.6 }); prism(offset(p, 1), g + 5, g + 5.3, { roof: Roof.HIP, slope: 0.22, wc: 0x6f8c7c, rc: 0xd3d6d4 });
      for (const [x, y, r] of [[17894.8, 6705.2, 1.7], [17903.2, 6708.4, 1.7], [17900, 6701.6, 2.2], [17906, 6699.8, 1.7], [17897, 6696.6, 1.7]]) { turn(x, y, [[g + 5.3, r], [g + 7.4, r]], 0xf4f1e6); turn(x, y, [[g + 7.4, r * 1.14], [g + 8.2, r * 0.9], [g + 8.9, r * 0.4], [g + 9.3, 0.12]], 0xdfe2e0, Tex.LEAD); turn(x, y, [[g + 9.3, 0.1], [g + 10.2, 0.05]], 0xe0b23c); } }
    for (const q of [[17895.5, 6690], [17902, 6687], [17904, 6681], [17882.5, 6701.5], [17925.5, 6678.5]] as P[]) { const g = at(s, q); rod(q, g, q, g + 2.7, 0.1, 0x4b4b4b); box(...q, ALONG, 4, 4, g + 2.6, g + 2.9, { roof: Roof.HIP, slope: 0.4, wc: 0x8e2f33, rc: 0x9c343a }); }
    // the Şerbet bar by the pool, the long white bar roof, the white house of cupolas in the garden
    pavilion([17845.5, 6754.5], 3.4);
    { const p = ccw([[17868, 6685], [17873.5, 6689.5], [17884, 6675.5], [17879, 6672]]), g = at(s, [17876, 6680]); canopy(p, 3, ZINC, { roof: Roof.HIP, slope: 0.35 }); prism(offset(p, -1.6), g, g + 2.4, plain(0xd9cdb8)); }
    { const g = at(s, [17866, 6658]); prism(ccw([[17861, 6651], [17874, 6652], [17873, 6663], [17862, 6661]]), g - 1, g + 4.4, { wall: Wall.OGIVE, wc: WHITE, rc: ZINC, floor: 4 }); for (const q of [[17858.5, 6660.5], [17861.5, 6662.5], [17866, 6662.5], [17870.5, 6663]] as P[]) domed(q, 3); turn(17866, 6656, [[g + 4.4, 3], [g + 6, 2.6], [g + 7.4, 0.9], [g + 8, 0.15]], 0xe9e9e4, Tex.LEAD); }
    // the little stage and hut at the foot of the square
    { const g = at(s, [17907, 6645]); box(17908, 6644.5, ALONG, 9, 7, g - 1, g + 3.6, { wc: 0xf4f1ea, rc: 0xf7f5ef }); box(17903, 6652.5, SEA, 9, 5, g + 2.8, g + 3.1, plain(0x3d4650)); }

    // ---- Sultanahmet Square: curved lines of white tables with their chairs
    let k = 0;
    for (const l of [[[17904.5, 6674.5], [17911, 6672], [17917.5, 6668], [17922.5, 6661], [17926, 6654], [17929, 6645]], [[17902.5, 6664], [17911, 6660], [17918.5, 6654.5], [17923, 6649], [17924.5, 6644]], [[17919, 6684], [17926, 6676], [17933, 6667], [17937.5, 6657], [17938.5, 6650]], [[17914.5, 6649], [17919, 6644.5], [17922.5, 6636]], [[17939, 6650], [17945, 6655]]] as P[][]) walk(l, 3, 1, (x, y, dx, dy) => { for (const e of [-1.2, 1.2]) { const q: P = [x - dy * e, y + dx * e]; table(q, 0xf6f3ea, Math.atan2(dy, dx), 0xc9bda8); if (hash(++k, 61) < 0.08) person(q[0] + 1, q[1], 6100 + k); } });

    // ---- the Gülizar bar's tiled terrace roof and the stone church beside it: Hagia Irene's twin, the Safir restaurant
    { const p = outline(1080299430), g = at(s, [17932, 6689]); prism(p, g - 1, g + 6.4, { wall: Wall.ARCHES, wc: 0xd8b894, rc: 0xb4684c, floor: 4 }); prism(ccw([[17927, 6689.5], [17935, 6695.5], [17942.5, 6685], [17934.5, 6679.5]]), g + 6.4, g + 7.4, plain(0xe9e2d4, 0xece8de)); plant(ccw([[17927, 6689.5], [17935, 6695.5], [17942.5, 6685], [17934.5, 6679.5]]), g + 7.4, 6, 33); }
    { const g = at(s, [17949, 6666]), stone = 0xddb58e, p = ccw([[17933.5, 6673], [17949, 6684.5], [17965, 6663], [17950, 6650.5]]), u = unit([17949, 6684.5], [17933.5, 6673]);
      prism(p, g - 1, g + 11, { wall: Wall.OGIVE, wc: stone, rc: LEAD, floor: 4.4 }); prism(offset(p, 0.4), g + 11, g + 11.4, { roof: Roof.HIP, slope: 0.16, wc: stone, rc: 0xb4bcc0 });
      for (const [a, b] of [[17938, 6668], [17957, 6658], [17950, 6677]] as P[]) box(a, b, u, 8, 7, g + 11, g + 13.6, { wall: Wall.OGIVE, wc: stone, rc: LEAD, floor: 2.6, roof: Roof.HIP, slope: 0.3 });
      turn(17945.5, 6672, [[g + 11, 5.2], [g + 13.8, 5.2]], stone); turn(17945.5, 6672, [[g + 13.8, 5.6], [g + 14.4, 5.4], [g + 17.6, 0.3]], LEAD, Tex.LEAD);
      turn(17953, 6663, [[g + 11, 6.4], [g + 16, 6.4]], stone, Tex.FLUTES); for (let i = 0; i < 16; i++) { const a = i * 0.3927; box(17953 + Math.cos(a) * 6.4, 6663 + Math.sin(a) * 6.4, [Math.cos(a), Math.sin(a)], 0.5, 1.1, g + 13.2, g + 15.6, plain(DARK)); }
      dome(17953, 6663, g + 16, 6.2, 0xc3cacd); }

    // ---- Bergüzar bar: a wide white roof with an eight-sided drum, a dome and a tall white finial
    { const p = outline(1080299449), g = at(s, [17962, 6614]);
      prism(p, g - 1, g + 6.6, { wall: Wall.OGIVE, wc: 0xf3ead6, rc: ZINC, floor: 5.6 }); prism(offset(p, 1.1), g + 6.6, g + 6.9, { roof: Roof.HIP, slope: 0.17, wc: 0xd8d0bc, rc: 0xecebe5 });
      turn(17965.8, 6613.8, [[g + 8.5, 5.2], [g + 11.6, 5.2]], 0xf4f1e8, Tex.FLUTES); turn(17965.8, 6613.8, [[g + 11.6, 5.6], [g + 12, 5.5], [g + 14, 4], [g + 15.3, 1.8], [g + 15.8, 0.3]], 0xcfd4d6, Tex.LEAD); turn(17965.8, 6613.8, [[g + 15.8, 0.14], [g + 18, 0.08]], 0xe0b23c);
      turn(17971.5, 6618.5, [[g + 8, 0.95], [g + 18, 0.7]], 0xf7f5ee); turn(17971.5, 6618.5, [[g + 18, 0.95], [g + 18.4, 0.95], [g + 21, 0.08]], 0xe9e9e4); }

    // ---- Xone: an open-air club behind red walls, its stage at the north end, retractable awnings over the floor
    { const f = frame([17923, 6611], unit([17923, 6611], [17944.5, 6577]), unit([17923, 6611], [17901, 6599.5])), g = at(s, [17922, 6590]), u = unit(f(0, 0), f(1, 0)), n: P = [-u[1], u[0]];
      for (const [a0, a1, b0, b1, h] of [[-2, 40, 0, 5, 6.6], [-2, 40, 20, 24, 6.6], [31, 40, 5, 20, 5.6], [-2, 7, 5, 20, 7.6]]) prism(box4(f, a0, a1, b0, b1), g - 1, g + h, { wall: Wall.PLAIN, wc: 0xa8453c, rc: 0xeceae4 });
      s.paint(box4(f, 7, 31, 5, 20), C.BARK); prism(box4(f, 7, 10, 7, 18), g, g + 1.4, plain(0x35303a, 0x57505c));
      for (let a = 11.5; a < 31; a += 3.3) box(...f(a, 12.5), n, 14.6, 2.3, g + 7.2, g + 7.4, plain(0xb59e80, 0xc2ab8c, { airy: true }));
      for (const b of [5.4, 19.6]) box(...f(19, b), u, 24, 0.3, g + 7, g + 7.3, plain(0x4b5258, 0x4b5258, { airy: true }));
      for (let i = 0; i < 26; i++) table(f(13 + (i % 7) * 2.8, 7.5 + Math.floor(i / 7) * 3), 0xf4f1ea, i, 0x7a2f34);
      board(17913, 6602, g + 7.6, "SWANDOR", 3, 0xf4e7c4, 0x8e2f33); }

    // ---- the beach restaurant under a flat roof, its terrace of sails and the pergola beside it
    { const p = outline(1080299441), g = at(s, [17986, 6572]);
      prism(p, g - 1, g + 5, { wall: Wall.GLASS, wc: 0xe9ddc6, rc: 0xd9cdb6 }); prism(offset(p, 0.5), g + 5, g + 5.4, plain(0xf2eee2, 0xf2eee2)); prism(offset(p, -0.8), g + 5.4, g + 5.5, plain(0xd8cab0, 0xd8cab0)); plant(p, g + 5.5, 14, 77);
      box(17965.5, 6566, unit([17959, 6574], [17974, 6549]), 27, 1.4, g - 1, g + 5.6, plain(0xa85a48));
      for (let i = 0; i < 6; i++) { const q: P = [18000 + i * 2.5, 6596.5 - i * 3.6]; canopy(rect(q, ALONG, 6, 3), 3.2, 0xf2ecdc); } }

    // ---- Derya bar: eight white sides under a low roof and a lead dome
    { const c: P = [17944, 6552], p = ccw(arc(c, 12.6, 12, 327, 7)), g = at(s, c);
      prism(p, g - 1, g + 4.2, { wall: Wall.ARCHES, wc: WHITE, rc: ZINC, floor: 4.2 }); prism(offset(p, 0.8), g + 4.2, g + 4.5, { roof: Roof.HIP, slope: 0.24, wc: 0xd8d0bc, rc: 0xeeede8 });
      turn(...c, [[g + 6.6, 5.2], [g + 8, 5.2]], 0xf4f1e8); turn(...c, [[g + 8, 5], [g + 9.6, 4.4], [g + 11, 2.9], [g + 11.8, 1.2], [g + 12.1, 0.2]], 0x8f8890, Tex.LEAD); turn(...c, [[g + 12.1, 0.15], [g + 13.6, 0.08]], 0xe0b23c); }
    // the massage kiosk beside the sand court
    { const g = at(s, [17901, 6558]); prism(ccw([[17895, 6563.5], [17908.5, 6561.5], [17907, 6553], [17895.5, 6554]]), g - 1, g + 4, { wall: Wall.ARCHES, wc: WHITE, rc: 0xe6ddc8, floor: 4 }); for (const q of [[17898.5, 6560], [17904, 6556]] as P[]) turn(...q, [[g + 4, 2], [g + 5.4, 1.6], [g + 6.2, 0.3]], 0xf0efe8, Tex.LEAD); }

    // ---- the two suite houses: cream boards, white balconies, many-gabled pale roofs, each pool behind its own hedge
    const house = (p: P[], h: number, q: P) => { const g = at(s, q); prism(p, g - 1, g + h, { wall: Wall.SCHOOL, wc: CREAM, rc: 0xdcd8ce, floor: 3.2 }); for (let z = 3.2; z < h; z += 3.2) prism(offset(p, 0.45), g + z, g + z + 0.25, plain(0xfbf9f2)); prism(offset(p, 0.5), g + h, g + h + 0.3, { roof: Roof.HIP, slope: 0.46, wc: 0xf7f4ec, rc: 0xd6d3ca }); };
    house(outline(1080299481), 9.6, [17872, 6625]); house(outline(1080299396), 9.6, [17822, 6590]);
    house(box4(frame([17853.5, 6638], ALONG, SEA), -7, 7, -8, 6), 6.4, [17853.5, 6638]);
    for (const q of [[17871, 6624], [17822, 6589]] as P[]) { const g = at(s, q); box(q[0] - 2, q[1] + 2, ALONG, 1.4, 1.4, g + 11, g + 15, plain(0xe9ddc0, DARK)); }
    for (const l of [[[17845, 6651], [17893, 6644], [17899, 6616], [17888, 6611]], [[17844, 6650], [17843, 6622], [17855, 6612]], [[17809, 6566], [17824, 6544], [17846, 6551], [17836, 6572], [17855, 6589], [17845, 6606], [17835, 6604]]] as P[][]) walk(l, 1.6, 0.8, (x, y, dx, dy) => box(x, y, [dx, dy], 1.7, 0.9, at(s, [x, y]) - 0.3, at(s, [x, y]) + 1.5, plain(0x4f6b3c, 0x5d7d45)));
    for (const q of [[17848, 6632], [17862, 6640.5], [17878, 6640], [17887, 6613], [17818, 6566], [17836, 6577], [17846, 6600]] as P[]) if (s.classAt(...q) !== C.WATER) parasol(q, 0x8c7a66, 1.7);

    // ---- the amphitheatre: the stage house under tiles, two tiers of seats with a red aisle
    { const c: P = [17964.4, 6706], g = at(s, c);
      const tier = (r0: number, r1: number, from: number, to: number, rows: number, z0: number, rise: number, tones: number[]) => { const d = (r1 - r0) / rows; for (let n = 0; n < rows; n++) { const a = arc(c, r0 + d * n, from, to, 16), o = arc(c, r0 + d * (n + 1), from, to, 16); for (let i = 0; i < 16; i++) prism(ccw([a[i], a[i + 1], o[i + 1], o[i]]), g - 0.5, g + z0 + rise * n, plain(0xcfc4ae, tones[n % tones.length])); } };
      tier(12, 25.4, -32, 64, 9, 0.4, 0.34, [0x8d9a88, 0xa9b3a2]); tier(25.4, 28, -27, 57, 1, 3.5, 0, [0xb8675c]); tier(28, 37.6, -21, 50, 8, 3.7, 0.45, [0x8d9a88, 0xa9b3a2]);
      for (const a of [-4, 20, 42]) walk([arc(c, 12.5, a, a + 1, 1)[0], arc(c, 37, a, a + 1, 1)[0]], 2, 1, (x, y, dx, dy, d) => box(x, y, [dx, dy], 2, 1, g, g + 0.7 + d * 0.27, plain(0xb8675c, 0xc47a6c)));
      walk(arc(c, 38, -20, 50, 14), 2.4, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.5, 0.9, g - 1, g + 5.4, plain(0xd9c4a4, 0xe9dcc4)));
      s.paint(arc(c, 12, 0, 340, 24), C.CONCRETE); prism(ccw([...arc(c, 9.2, -42, 62, 10), [17964.5, 6714], [17965.5, 6697]]), g - 0.5, g + 1.2, plain(0xd9d2c4, 0xece6d8));
      const house = ccw([[17962.6, 6721], [17967.6, 6717], [17969.8, 6707], [17971, 6699.5], [17969.5, 6693], [17964.4, 6695.6], [17961, 6701.5], [17957.5, 6704], [17957.5, 6710], [17959.8, 6715.6]]);
      prism(house, g - 1, g + 6.4, { wall: Wall.ARCHES, wc: 0xd8bc9a, rc: TILE, floor: 4 }); prism(offset(house, 0.6), g + 6.4, g + 6.7, { roof: Roof.HIP, slope: 0.4, wc: TIMBER, rc: 0xbb6a50 });
      box(17963.5, 6706, ALONG, 4, 4, g + 6.4, g + 11, { wc: 0xf4f1e6, rc: ZINC }); turn(17963.5, 6706, [[g + 11, 1.8], [g + 12.6, 1], [g + 13.2, 0.1]], LEAD, Tex.LEAD);
      box(18000.5, 6716.5, ALONG, 3.4, 4, g - 1, g + 6.4, plain(0xe9e2d4, 0x6a7076)); }

    // ---- the aquapark: rocks, two towers, white flumes into the lanes, the funnel
    for (const [i, [x, y, r]] of [[17947, 6751, 5], [17951, 6745, 4], [17955, 6750, 3], [17943, 6747, 3.4], [17963, 6766, 5], [17968, 6771, 3.6], [17966, 6760, 3], [17959, 6741, 2.6]].entries()) boulder(x, y, r, 900 + i, [0xb09a7c, 0xc2ab8a, 0x9d8a70]);
    { const white = 0xf1f2ee;
      tower([17978, 6744], ALONG, 5.4, 10, 0, 0xd9dcdb); { const g = at(s, [17978, 6744]); for (const e of [-2, 2]) for (const f of [-2, 2]) rod([17978 + e, 6744 + f], g + 10, [17978 + e, 6744 + f], g + 12.6, 0.1, 0xf4f4f0); turn(17978, 6744, [[g + 12.4, 4], [g + 13, 3.6], [g + 14.2, 0.1]], 0xc8413a); }
      tower([17964.4, 6792], ALONG, 4.4, 9, 0xf4f1ea, 0xd9dcdb);
      slide([[17976, 6742, 10], [17971, 6737, 9], [17965.5, 6732.5, 8.2], [17963, 6735.5, 7.6], [17964, 6742, 6.8], [17961.5, 6744.5, 6.2], [17959, 6741, 5.6], [17958.5, 6735, 5], [17955, 6731, 4.4], [17952, 6733.5, 3.8], [17953, 6738.5, 3.2], [17957, 6741, 2.7], [17956, 6744, 2.2], [17950, 6741, 1.8], [17945, 6740.5, 1.3], [17941, 6747, 0.9], [17938.5, 6752, 0.4]], white, 1.7);
      slide([[17979, 6746, 10], [17983, 6751, 8.8], [17985.5, 6755, 7.8], [17983.5, 6757, 7], [17979.5, 6756.5, 6.2], [17975, 6752.5, 5.4], [17971, 6752, 4.6], [17969.6, 6756, 3.8], [17972.5, 6757.8, 3], [17975.5, 6756, 2.2], [17971, 6760.5, 1.4], [17962, 6764, 0.8], [17956, 6768, 0.3]], white, 1.5, true);
      for (const e of [-1.3, 0, 1.3]) slide([[17975.5 + e * 0.45, 6745.5 + e * 0.89, 8.6], [17967 + e * 0.45, 6750 + e * 0.89, 4.2], [17958 + e * 0.45, 6755 + e * 0.89, 1.4], [17951 + e * 0.45, 6759 + e * 0.89, 0.3]], e ? 0xdfe9f4 : 0x8cc6e8, 1.2);
      slide([[17964.4, 6790, 9], [17964, 6786, 8], [17966, 6782, 7], ...coil([17968.8, 6780], 2.9, 160, 0.9, 6.6, 3.8), [17970, 6774, 3], [17968, 6768, 1.6], [17960, 6769, 0.5]], white, 1.1, true);
      slide([[17962.6, 6791, 9], [17958, 6790, 8], ...coil([17960.4, 6784.4], 3.2, 100, -0.9, 7.6, 5.4), [17958, 6781, 5]], 0xdfe3e4, 1.2, true);
      // the funnel
      const g = at(s, [17953.7, 6781.8]); turn(17953.7, 6781.8, [[g, 0.6], [g + 1.6, 0.6]], 0xd9dcdb); turn(17953.7, 6781.8, [[g + 1.6, 0.9], [g + 2.6, 2.4], [g + 4.2, 3.9], [g + 4.5, 3.9]], 0xf6f6f2); turn(17953.7, 6781.8, [[g + 4.5, 2.4], [g + 4.6, 0.5]], 0x9fb4bc);
      for (const [x, y] of [[17918.5, 6740], [17919, 6744]]) slide([[x + ALONG[0] * 5, y + ALONG[1] * 5, 2.6], [x, y, 1.4], [x - ALONG[0] * 5, y - ALONG[1] * 5, 0.3]], 0xe9e9e4, 1.4); }
    crowd(ccw([[17920, 6764], [17936, 6774], [17948, 6760], [17932, 6748]]), 14, 91);

    // ---- the Rino garden: the white house, climbing frames and a train of colours
    { const g = at(s, [18008, 6622]), p = ccw([[18002, 6627], [18009, 6630], [18015, 6618], [18007, 6615]]); prism(p, g - 1, g + 4, { wall: Wall.ARCHES, wc: WHITE, rc: 0xe6ddc8, floor: 4 }); for (const q of [[18006.5, 6627], [18006, 6621]] as P[]) turn(...q, [[g + 4, 1.8], [g + 5.2, 1.4], [g + 6, 0.2]], 0xc9ced0, Tex.LEAD); }
    playground([17981, 6652], 8, 3); playground([17992, 6636], 6, 5); playground([17972, 6664], 4, 7);
    { const g = at(s, [17978, 6668]); box(17978, 6668, ALONG, 4, 3, g, g + 3, plain(0xe9ebea, 0xb9bec1)); }

    // ---- the white hall north of the pools: a colonnade under a wide pale roof with a long skylight
    { const p = ccw([[17835.5, 6832], [17851.5, 6805.5], [17881, 6822], [17864.5, 6850.5]]), g = at(s, [17858, 6828]);
      prism(p, g - 2, g + 7.4, { wall: Wall.OGIVE, wc: WHITE, rc: ZINC, floor: 6.4 }); prism(offset(p, 1.6), g + 7.4, g + 7.7, { roof: Roof.HIP, slope: 0.27, wc: 0x7d9486, rc: 0xe9e8e3 });
      const u = unit([17851.5, 6805.5], [17835.5, 6832]);
      box(17855.5, 6831.5, u, 13, 6, g + 10, g + 12.4, { wall: Wall.GLASS, wc: 0xbfd0cc, rc: 0x9fb8b0, roof: Roof.GLASSHOUSE });
      walk([[17835.5, 6832], [17851.5, 6805.5], [17881, 6822]], 3.4, 1.7, (x, y, dx, dy) => box(x + dy * 0.9, y - dx * 0.9, [dx, dy], 0.5, 0.5, g - 0.5, g + 7.4, plain(0xf7f5ee))); }
    // the arcade across the forecourt and its domed porch
    { const g = at(s, [17848, 6854]), p = ccw([[17831, 6846.5], [17864.5, 6868], [17871, 6858], [17838, 6836.5]]), u = unit([17831, 6846.5], [17864.5, 6868]);
      prism(p, g - 1, g + 5.2, { wall: Wall.ARCHES, wc: CREAM, rc: ZINC, floor: 4.6 }); prism(offset(p, 1.2), g + 5.2, g + 5.5, { roof: Roof.HIP, slope: 0.26, wc: 0xd8cdb2, rc: 0xdfe0da });
      const c: P = [17843.5, 6858.5];
      for (const e of [-4, -1.4, 1.4, 4]) rod([c[0] + u[0] * e - u[1] * 2.4, c[1] + u[1] * e + u[0] * 2.4], g, [c[0] + u[0] * e - u[1] * 2.4, c[1] + u[1] * e + u[0] * 2.4], g + 5.8, 0.28, 0xf4f1e6);
      box(...c, u, 10, 6.4, g + 5.8, g + 6.2, { roof: Roof.HIP, slope: 0.3, wc: 0xd8cdb2, rc: 0xdadcd6 }); turn(...c, [[g + 6.6, 3], [g + 8.6, 3]], CREAM, Tex.FLUTES); dome(...c, g + 8.6, 2.9, 0xc3cacd); }

    // ---- the service halls behind: flat grey roofs, the lower lead domes of the hammam and the baths
    { const p = ccw([[17835.5, 6832], [17825, 6826], [17816, 6840], [17835, 6851], [17833, 6857], [17849, 6860], [17864, 6869], [17852, 6892], [17845, 6899], [17838, 6906], [17848, 6920], [17841, 6931], [17864, 6944], [17899, 6964], [17912, 6924], [17919, 6928], [17933, 6906], [17940, 6887], [17939, 6876], [17922, 6865], KITCHEN(27.5, -8), KITCHEN(-8, -8), [17876, 6855], [17864.5, 6850.5]]), g = at(s, [17893, 6850]);
      prism(p, g - 3, g + 5.6, { wall: Wall.PALACE, wc: 0xeee6d4, rc: 0xd2d0ca, floor: 4.4 }); }
    const hall = (p: P[], h: number, rc: number, wc = 0xeee6d4, o: Parameters<typeof prism>[3] = {}) => { const q = ccw(p), g = at(s, q[0]); prism(q, g - 2, g + h, { wall: Wall.PALACE, wc, rc, floor: 3.6, ...o }); return g + h; };
    { const top = hall([[17871, 6942], [17896.5, 6961.5], [17911.5, 6938], [17886.5, 6922]], 7.6, ZINC); prism(ccw([[17871, 6942], [17896.5, 6961.5], [17911.5, 6938], [17886.5, 6922]]), top, top + 0.3, { roof: Roof.HIP, slope: 0.3, wc: 0xd8d0bc, rc: 0xe9e7e0 }); }
    { const top = hall([[17886, 6932], [17907, 6938], [17910, 6920], [17893, 6913]], 9, 0xc3c6c6); dome(17899, 6929.5, top, 3.6, 0xd5dadc); }
    { const p: P[] = [[17883, 6901.5], [17915.5, 6920.5], [17928, 6904], [17893, 6884.5]], top = hall(p, 8.6, 0xaeb2b2); prism(offset(ccw(p), -1), top + 0.8, top + 1, plain(0xa4a8a8, 0xb6b9b8)); prism(ccw([[17881, 6904], [17913.5, 6923], [17915.5, 6920.5], [17883, 6901.5]]), top, top + 1.4, { wall: Wall.GLASS, wc: 0x6f9a98, rc: 0x8fb4b0, roof: Roof.GLASSHOUSE }); }
    { const top = hall([[17857.5, 6924], [17869, 6934], [17879, 6922], [17867, 6913]], 7.4, ZINC); turn(17865.5, 6924.5, [[top, 6.2], [top + 0.8, 6.2]], STONE); turn(17865.5, 6924.5, [[top + 0.8, 5.8], [top + 2.8, 5], [top + 4.4, 3.2], [top + 5.4, 0.3]], LEAD, Tex.LEAD); }
    { const top = hall([[17864, 6901], [17874, 6908.5], [17880, 6899], [17870.5, 6892.5]], 8.4, ZINC); dome(17872, 6900, top, 2.8, LEAD); }
    for (let i = 0; i < 8; i++) { const q: P = [17879.5 + i * 2, 6902 - i * 4], top = hall(rect(q, unit([17879, 6902], [17893, 6874]), 4.4, 4), 8, 0xdedbd2); turn(...q, [[top, 1.8], [top + 0.9, 1.7], [top + 1.8, 1], [top + 2.1, 0.15]], 0xcfd4d6, Tex.LEAD); }
    for (const [x, y, l, w, h] of [[17847, 6896, 14, 13, 7.2], [17853, 6911, 10, 9, 6.6]]) { const top = hall(rect([x, y], ALONG, l, w), h, 0xc6c4be); box(x, y, ALONG, l * 0.5, w * 0.5, top, top + 1, plain(0xb4b2ac, 0xbab8b2)); }
    plant(ccw([[17884, 6866], [17910, 6890], [17932, 6872], [17914, 6852]]), at(s, [17893, 6850]) + 5.6, 26, 81);
    // the houses of the boiler yard with their tanks, the long white shed
    { const top = hall([[17909, 6974], [17915, 6977], [17928, 6957], [17922, 6953]], 4.6, 0xd2d0ca); for (let i = 0; i < 4; i++) turn(17914 + i * 2.4, 6971 - i * 4, [[top, 1.3], [top + 2, 1.3], [top + 2.6, 0.2]], 0xe9ebea); }
    hall([[17921, 6974], [17928, 6979], [17933, 6969], [17927, 6966]], 4.4, 0xc9a98c, 0xe9e2d4, { roof: Roof.HIP, slope: 0.3 });
    hall([[17919.5, 6946], [17929, 6950], [17936, 6928], [17927, 6925]], 5, 0xeeede8, 0xdfe0dc, { wall: Wall.PLAIN });

    // ---- the Hünkar buffet: the kitchens' hall of fifteen domes, each on a brick drum with a tall chimney
    { const p = box4(KITCHEN, -8, 27.5, -8, 47), g = at(s, KITCHEN(10, 20));
      prism(p, g - 2, g + 9, { wall: Wall.PIERS, wc: 0xead9c0, rc: 0xcdccc6 }); prism(offset(p, 0.5), g + 9, g + 9.3, plain(0xd9d8d2, 0xc9c9c4));
      for (let c = 0; c < 3; c++) for (let r = 0; r < 5; r++) {
        const q = KITCHEN(c * 10.15, r * 10.15), z = g + 9.3;
        turn(...q, [[z, 4.6], [z + 2.3, 4.6]], BRICK, Tex.STONE); turn(...q, [[z + 2.3, 4.85], [z + 2.6, 4.8]], 0xd9cdb8);
        turn(...q, [[z + 2.6, 4.5], [z + 3.7, 4.3], [z + 4.9, 3.5], [z + 5.8, 2.3], [z + 6.3, 1.2]], 0xc2c6c8, Tex.LEAD);
        turn(...q, [[z + 6, 1.05], [z + 10.6, 0.9]], 0xbb6e4c, Tex.STONE); turn(...q, [[z + 10.6, 1.25], [z + 11.2, 1.25]], 0xa65a40); turn(...q, [[z + 11.2, 0.6], [z + 11.3, 0.1]], DARK);
        box(q[0] + 0.3, q[1] - 4.5, [1, 0], 1.2, 0.8, z + 2.2, z + 3.8, { roof: Roof.HIP, slope: 0.8, wc: 0xf4f1ea, rc: 0xbfc4c6 });
      } }
    // the restaurant in front: two floors of glass under white pointed arches on brick, little glazed pyramids on the roof
    { const p = ccw([KITCHEN(-21, 28), KITCHEN(-21, 71), KITCHEN(31, 71), KITCHEN(31, 47), KITCHEN(-8, 47), KITCHEN(-8, 28)]), g = at(s, KITCHEN(0, 60));
      prism(p, g - 2, g + 5, { wall: Wall.PIERS, wc: 0xf2ece0, rc: ZINC }); prism(p, g + 5, g + 9.6, { wc: 0xb05a44, rc: 0xd6d5cf }); prism(offset(p, 0.4), g + 9.6, g + 9.9, plain(0xf2eee2, 0xd8d7d1));
      for (let c = -1.5; c < 3; c++) for (let r = 3.5; r < 7; r++) if (r > 5 || c < -1) {
        const q = KITCHEN(c * 10.15, r * 10.15), u: P = [0.866, 0.5];
        box(...q, u, 9.4, 9.4, g + 9.9, g + 10.6, { roof: Roof.HIP, slope: 0.46, wc: 0xf4f2ec, rc: 0xe4e6e4 }); turn(...q, [[g + 12.8, 1], [g + 13.6, 0.7], [g + 14.1, 0.1]], 0xf7f6f2);
      }
      for (const [a, b] of [[KITCHEN(-21, 71), KITCHEN(31, 71)], [KITCHEN(-21, 28), KITCHEN(-21, 71)]]) {
        const u = unit(a, b), n: P = [u[1], -u[0]];
        walk([a, b], 5.1, 2.55, (x, y) => {
          for (const [w, z0, z1] of [[4.2, 5, 6.8], [3.3, 6.8, 7.7], [2.1, 7.7, 8.5], [0.9, 8.5, 9.2]]) box(x + n[0] * 0.25, y + n[1] * 0.25, u, w, 0.3, g + z0, g + z1, plain(0xf8f5ec));
          for (const [w, z0, z1] of [[2.6, 5.3, 6.9], [1.6, 6.9, 7.6], [0.7, 7.6, 8.1]]) box(x + n[0] * 0.45, y + n[1] * 0.45, u, w, 0.2, g + z0, g + z1, plain(0x4a6470));
        });
      }
      // the white colonnade round its foot
      for (const q of [box4(KITCHEN, -25.5, -21, 28, 75), box4(KITCHEN, -21, 31, 71, 75)]) prism(q, g + 4.2, g + 4.6, plain(0xf4f1e8, 0xeceae2));
      walk([KITCHEN(-25, 29), KITCHEN(-25, 74.5), KITCHEN(31, 74.5)], 5.1, 0, (x, y) => rod([x, y], g - 0.4, [x, y], g + 4.3, 0.22, 0xf4f1ea)); }

    // ---- the Tower of Justice: a tall shaft of stone, the belvedere with arched windows and four round gables, a lead spire
    { const q: P = [17877, 6871], g = at(s, q), u = ALONG, back: P = [-u[0], -u[1]], north: P = [-SEA[0], -SEA[1]], stone = 0xecdcb9;
      box(...q, u, 9.6, 9.6, g - 2, g + 29, plain(stone, STONE));
      for (let z = 8; z < 29; z += 4.2) box(...q, u, 9.8, 9.8, g + z, g + z + 0.25, plain(0xd8c49e));
      for (const z of [13, 18, 23]) for (const e of [-2.2, 0, 2.2]) box(q[0] + u[0] * e + SEA[0] * 4.8, q[1] + u[1] * e + SEA[1] * 4.8, u, 1, 0.2, g + z, g + z + 1.9, plain(DARK));
      box(...q, u, 10.8, 10.8, g + 29, g + 30, plain(0xf3e7cb, 0xe3d3b0)); box(...q, u, 11.8, 11.8, g + 30, g + 30.6, plain(0xf3e7cb, 0xd9c8a6));
      const ledge = box4(frame(q, u, SEA), -5.6, 5.6, -5.6, 5.6);
      walk([...ledge, ledge[0]], 1.4, 0.7, (x, y) => rod([x, y], g + 30.6, [x, y], g + 32, 0.07, 0x2f3438));
      box(...q, u, 7.6, 7.6, g + 30.6, g + 38.6, plain(stone, STONE));
      for (const [d, v] of [[SEA, u], [back, SEA], [u, SEA]] as [P, P][]) {
        const w: P = [q[0] + d[0] * 3.85, q[1] + d[1] * 3.85];
        for (const [l, z0, z1] of [[3, 31.2, 36], [2.3, 36, 36.8], [1.3, 36.8, 37.4]]) box(...w, v, l, 0.2, g + z0, g + z1, plain(0x3c4650));
        for (const e of [-2.8, 2.8]) rod([w[0] + v[0] * e + d[0] * 0.3, w[1] + v[1] * e + d[1] * 0.3], g + 30.6, [w[0] + v[0] * e + d[0] * 0.3, w[1] + v[1] * e + d[1] * 0.3], g + 38.6, 0.38, 0xf7eed6);
      }
      box(...q, u, 9.2, 9.2, g + 38.6, g + 39.3, plain(0xf3e7cb, LEAD));
      for (const [d, v] of [[SEA, u], [back, SEA], [u, SEA], [north, u]] as [P, P][]) for (const [l, z0, z1] of [[7.2, 39.3, 40.2], [5.4, 40.2, 41.1], [3, 41.1, 41.7]]) box(q[0] + d[0] * 4.1, q[1] + d[1] * 4.1, v, l, 0.8, g + z0, g + z1, plain(stone, LEAD));
      turn(...q, [[g + 39.3, 4.6], [g + 41.5, 4.3], [g + 57, 0.25]], 0xc7ced2, Tex.LEAD); turn(...q, [[g + 57, 0.18], [g + 60.5, 0.09]], 0xe0b23c); turn(...q, [[g + 58, 0.45], [g + 58.6, 0.1]], 0xe0b23c); }

    // ---- Bâb-ü's Selâm: the gate between two eight-sided towers with pointed lead caps, the crenellated wall either side
    const merlons = (l: P[], h: number, t: number, c: number) => { walk(l, 1.5, 0.75, (x, y, dx, dy) => { const g = at(s, [x, y]); box(x, y, [dx, dy], 1.56, t, g - 1, g + h, { wall: Wall.STONE, wc: c, rc: 0xcbbb9c }); }); walk(l, 2.3, 1, (x, y, dx, dy) => { const g = at(s, [x, y]); box(x, y, [dx, dy], 1.1, t, g + h, g + h + 1, plain(c, 0xe3d6bc)); }); };
    merlons([[17668, 6871], [17700, 6885.5], [17740, 6900], [17755, 6905.5]], 4.6, 1.2, 0xd2bd98); merlons([[17776, 6912.5], [17792, 6915]], 6, 1.4, 0xd2bd98);
    merlons([[17816, 6927], [17826, 6933], [17829.5, 6945], [17858, 6957], [17895, 6972], [17931, 6988]], 5.4, 1.2, 0xd2bd98);
    { const west: P = [17795, 6915.2], east: P = [17813.6, 6925.4], u = unit(west, east), n: P = [-u[1], u[0]], m: P = [(west[0] + east[0]) / 2, (west[1] + east[1]) / 2], g = at(s, m);
      for (const e of [-1, 1]) box(m[0] + u[0] * e * 6.4, m[1] + u[1] * e * 6.4, u, 8.4, 4.4, g - 1, g + 12, { wall: Wall.STONE, wc: 0xeadfc4, rc: 0xcbbb9c });
      box(...m, u, 4.6, 4.4, g + 7.4, g + 12, { wall: Wall.STONE, wc: 0xeadfc4, rc: 0xcbbb9c });
      for (const [l, z] of [[4, 8.3], [2.6, 9]]) box(m[0] - n[0] * 2.25, m[1] - n[1] * 2.25, u, l, 0.2, g + 7.4, g + z, plain(0x514a48));
      for (const f of [-1.9, 1.9]) walk([[west[0] + n[0] * f, west[1] + n[1] * f], [east[0] + n[0] * f, east[1] + n[1] * f]], 2, 3.4, (x, y) => box(x, y, u, 1, 0.6, g + 12, g + 13.4, plain(STONE, 0xece1c8)));
      for (const q of [west, east]) {
        turn(...q, [[g - 1, 4.4], [g + 18, 4.1]], 0xefe4ca); turn(...q, [[g + 4.8, 4.5], [g + 5.1, 4.5]], 0xcdbd9c); turn(...q, [[g + 10.6, 4.6], [g + 11.2, 4.6]], 0xece1c8);
        turn(...q, [[g + 17.2, 4.1], [g + 18.6, 4.9], [g + 19.2, 4.9]], 0xece1c8); turn(...q, [[g + 19.2, 4.1], [g + 22.6, 4.1]], 0xefe4ca);
        for (let i = 0; i < 8; i++) { const a = i * 0.785; box(q[0] + Math.cos(a) * 4.1, q[1] + Math.sin(a) * 4.1, [-Math.sin(a), Math.cos(a)], 1, 0.25, g + 19.8, g + 21.7, plain(0x4a4444)); }
        turn(...q, [[g + 22.6, 4.8], [g + 23.1, 4.5], [g + 34.5, 0.2]], 0x929da4, Tex.LEAD); turn(...q, [[g + 34.5, 0.16], [g + 37, 0.09]], 0xe0b23c);
      }
      // the passage behind it, under its own pale roof on columns
      const p = ccw([[17791, 6903], [17821, 6919.5], [17825.5, 6912], [17795.5, 6895.5]]);
      for (const q of p) rod(q, g, q, g + 4.4, 0.45, STONE);
      walk([p[0], p[1]], 5.5, 0, (x, y) => rod([x, y], g, [x, y], g + 4.4, 0.3, STONE));
      prism(p, g + 4.4, g + 4.9, { roof: Roof.HIP, slope: 0.2, wc: 0xd9ccb0, rc: 0xd8d6cd }); }
    flags([[17818, 6934], [17825, 6938]], 3); flags([[17786, 6915.5], [17780, 6912.5]], 2, [0xf4f4f0, 0xc8413a]);
    { const g = at(s, [17831.5, 6877]); for (let i = 0; i < 10; i++) turn(17829.5 + Math.cos(i * 0.628) * 3.6, 6877.5 + Math.sin(i * 0.628) * 3.6, [[g, 0.45], [g + 0.7, 0.2]], 0xf0c33c); }
    box(17806, 6893.5, unit([17790, 6916], [17818, 6930]), 2.2, 1.4, at(s, [17806, 6893]), at(s, [17806, 6893]) + 2.6, plain(0xe9e2d4, DARK));

    // ---- the doctor's house by the road, the red-roofed café in the western garden, sheds of the yard
    { const p = outline(1080299320), g = at(s, [17690, 6859]); prism(p, g - 1, g + 6.4, { wall: Wall.PALACE, wc: WHITE, rc: TILE, floor: 3.2 }); prism(offset(p, 0.4), g + 6.4, g + 6.7, { roof: Roof.HIP, slope: 0.5, wc: TIMBER, rc: TILE }); }
    { const p = outline(1080299377), g = at(s, [17756, 6822]); prism(p, g - 1, g + 4, { wall: Wall.ARCHES, wc: WHITE, rc: TILE, floor: 4 }); prism(offset(p, 0.9), g + 4, g + 4.3, { roof: Roof.HIP, slope: 0.55, wc: TIMBER, rc: TILE }); }
    for (const q of [[17744, 6820], [17746, 6813.5], [17751, 6808]] as P[]) parasol(q, 0x9c343a, 1.6);
    for (const [x, y, l, w, h] of [[17697, 6831, 14, 9, 3.4], [17685, 6840, 8, 6, 3], [17682, 6851, 6, 8, 2.8]]) box(x, y, [0.88, 0.47], l, w, at(s, [x, y]) - 1, at(s, [x, y]) + h, plain(0xdfe0dc, 0xc9ccca));

    // ---- the turf lawn's deck with its table-tennis tables, the football goals on the great lawn, the sand court's players
    for (const q of [[17803, 6731], [17804, 6722]] as P[]) { const g = at(s, q); box(...q, ALONG, 2.7, 1.5, g + 0.5, g + 0.8, plain(0x2f5f8e)); }
    for (const [x, y] of [[17849, 6540], [17886, 6561]]) { const a: P = [x - ALONG[0] * 3.6, y - ALONG[1] * 3.6], b: P = [x + ALONG[0] * 3.6, y + ALONG[1] * 3.6], g = at(s, [x, y]); for (const q of [a, b]) rod(q, g, q, g + 2.4, 0.12, 0xf8f8f6); rod(a, g + 2.4, b, g + 2.4, 0.12, 0xf8f8f6); }
    { const g = at(s, [17917, 6538]), a: P = [17912, 6531], b: P = [17922, 6545]; for (const q of [a, b]) rod(q, g, q, g + 2.6, 0.1, 0xf0c33c); for (const z of [1.7, 2.1, 2.5]) rod(a, g + z, b, g + z, 0.05, 0xf4f4f0); for (let i = 0; i < 6; i++) person(17911 + hash(i, 81) * 13, 6532 + hash(i, 82) * 13, 8100 + i); }

    // ---- the beach: white sails over the loungers, awnings in striped rows, bare beds by the water
    const sail = (q: P, size: number, seed: number) => {
      const g = at(s, q), f = frame(q, ALONG, SEA), h = size / 2;
      for (const a of [-h + 0.2, h - 0.2]) for (const b of [-h + 0.2, h - 0.2]) rod(f(a, b), g, f(a, b), g + 2.6, 0.1, 0xf4f1ea);
      box(...q, ALONG, size, size, g + 2.6, g + 2.75, { roof: Roof.HIP, slope: 0.3, wc: 0xf4f2ea, rc: 0xfaf9f4, airy: true });
      for (const a of [-1.1, 0.2, 1.4]) lounger(f(a, h + 0.6 - (seed % 2) * 0.4), SEA);
      if (hash(seed, 91) < 0.15) person(...f(2.6, 2.4), 9100 + seed);
    };
    SAILS.forEach((q, i) => sail(q, 4.3, i)); TERRACE_SAILS.forEach((q, i) => sail(q, 5, 60 + i));
    for (let i = 0; i < 9; i++) shade([17979.5 + i * 4.7, 6547.3 + i * 2.75], SEA, "square", 0xfaf9f4, 9300 + i);
    for (const [i, l] of AWNINGS.entries()) { const u = unit(...l); walk(l, 4.4, 2.2, (x, y, _dx, _dy, d) => { const g = at(s, [x, y]); for (const e of [-1.9, 1.9]) rod([x + u[0] * e, y + u[1] * e], g, [x + u[0] * e, y + u[1] * e], g + 2.3, 0.08, 0xe9e2d4); box(x, y, u, 3.6, 2.6, g + 2.3, g + 2.45, { roof: Roof.HIP, slope: 0.25, wc: 0xeeeae0, rc: (Math.round(d / 4.4) + i) % 2 ? 0xf7f5ee : 0xe7e2d4, airy: true }); for (const e of [-1.2, 0, 1.2]) lounger([x + u[0] * e + SEA[0] * 1.9, y + u[1] * e + SEA[1] * 1.9], SEA); }); }
    for (const l of [[[17893, 6478], [17930, 6500]], [[17934, 6501], [17968, 6520]], [[17984, 6527], [18036, 6556]], [[18048, 6565], [18090, 6590]]] as [P, P][]) walk(l, 3.6, 1.2, (x, y, dx, dy, d) => { if (hash(Math.round(x), Math.round(d), 92) < 0.66) for (const e of [-0.5, 0.5]) lounger([x + dx * e * 1.3, y + dy * e * 1.3], [dy, -dx]); });
    // the white changing huts along the sand, the lifeguard's chair
    for (const q of [[18020.5, 6547.5], [17990.5, 6530.5], [17964.5, 6516], [17934.5, 6499.5], [17901.5, 6480.5]] as P[]) { const g = at(s, q); box(...q, ALONG, 3, 2.6, g - 0.5, g + 2.5, plain(0xf4f2ea)); box(...q, ALONG, 3.4, 3, g + 2.5, g + 2.7, { roof: Roof.HIP, slope: 0.45, wc: 0xf4f2ea, rc: 0xdfe4e6 }); }
    for (const q of [[18006, 6541], [17915, 6482]] as P[]) { const g = at(s, q); for (const e of [-0.7, 0.7]) rod([q[0] + e, q[1]], g, [q[0] + e * 0.5, q[1]], g + 3, 0.1, 0x9a7454); box(...q, ALONG, 1.8, 1.8, g + 3, g + 3.3, plain(0xc8413a, 0xf4f2ea)); }
    // the shaded playground at the west end, boats and water toys drawn up beside it
    playground([17882, 6492], 5, 11);
    for (const q of [[17878, 6498], [17887, 6488]] as P[]) canopy(rect(q, ALONG, 5, 4), 3, 0xa8453c);
    for (const [x, y, c] of [[17877, 6473, 0xf4f4f0], [17884, 6466, 0xd9482f], [17874, 6466, 0x2f6fae], [17888, 6471, 0xf0c33c]]) { const g = at(s, [x, y]); box(x, y, SEA, 3.4, 1.4, g, g + 0.7, plain(c, 0xf4f4f0)); }

    // ---- the lawn behind the sand: the four pavilions to let, and one more for the guard
    for (const q of [[18051.3, 6572], [18058.2, 6576.2], [18065.2, 6580.4], [18072.2, 6584.8], [18074.5, 6597]] as P[]) { cabin(q, ALONG, 5.2, 0xf4f2ea); const f = frame(q, ALONG, SEA); for (const a of [-2.4, 2.4]) box(...f(a, 0), SEA, 4.8, 0.15, at(s, q) + 0.3, at(s, q) + 1.2, plain(0xf4f2ea, 0xf7f5ee, { airy: true })); palm(f(3.6, 2.4), 4.6, Math.round(q[0]), 1.7); }

    // ---- Sadabad beach club on the pier: two crosses of chequered boards, white parasols over all of it, the thatched bar in the middle
    { const deck = 0.92, u: P = [0.483, -0.875], v: P = [0.875, 0.483];
      for (let t = 1.5; t < 108; t += 3) for (let w = -24; w < 27; w += 3) {
        const cross = (t > 26 && t < 48) || (t > 65 && t < 87), lo = cross ? -25 : t > 87 ? -8.5 : t > 48 && t < 65 ? -8 : -9.5, hi = cross ? (t > 65 ? 27 : 26) : t > 87 ? 11.5 : 10;
        if (w - 1.4 < lo || w + 1.4 > hi) continue;
        const q = PIER(t, w), h = hash(Math.round(t), Math.round(w), 95);
        if ((Math.round(t / 3) + Math.round(w / 3)) % 2) box(...q, u, 3, 3, deck, deck + 0.04, plain(0x9a6c4c));
        if (t > 30 && t < 43 && Math.abs(w + 1) < 6) continue;
        if (t > 48 && t < 65) { box(...q, u, 2.9, 2.9, deck + 2.6, deck + 2.75, { roof: Roof.HIP, slope: 0.34, wc: 0xf4f2ea, rc: 0xfaf9f4, airy: true }); if (w > -7 && w < 8 && h < 0.5) table(q, 0xf4f1ea, t); continue; }
        if (h < 0.26) { box(...q, u, 2, 1.8, deck, deck + 0.5, plain(0xe3ddd0, h < 0.12 ? 0x7a2f48 : h < 0.18 ? 0x6d7a48 : 0xf6f4ee)); continue; }
        turn(...q, [[deck, 0.08], [deck + 2.2, 0.08]], 0xe9e2d4); box(...q, u, 2, 2, deck + 2.2, deck + 2.36, { roof: Roof.HIP, slope: 0.28, wc: 0xf4f2ea, rc: 0xfaf9f4 });
        box(q[0] + 0.9, q[1] - 0.8, ALONG, 1.8, 0.65, deck, deck + 0.4, plain(0xe3ddd0, h < 0.34 ? 0x7a2f48 : 0xf6f4ee));
        if (h > 0.92) person(q[0] + 1.4, q[1] - 1.3, 9500 + Math.round(t * 30 + w));
      }
      for (const a of [-3.2, 3.2]) for (const b of [-6.5, 4.5]) rod(PIER(36.5 + a, b), deck, PIER(36.5 + a, b), deck + 3.2, 0.2, 0x7a5a3c);
      box(...PIER(36.5, -1), v, 13, 8, deck, deck + 0.2, plain(0xf4f2ea, 0xeeece4)); box(...PIER(36.5, -1), v, 11.4, 6.6, deck + 3.2, deck + 3.5, { roof: Roof.HIP, slope: 0.55, wc: 0x8a6a48, rc: 0xa98a62 }); box(...PIER(36.5, -1), v, 6, 1.4, deck, deck + 1.3, plain(0x72503e, 0xc9a98c));
      // the tent at its head, the steps and platforms round its sides, the white frame of the piles
      cabin(PIER(2, 0.5), u, 4.4, 0xf4f2ea, false);
      for (const [t, w] of [[10, -11], [15, 11.6], [37, -26.6], [37, 27.6], [56, -9.6], [56, 11.6], [76, -25.6], [76, 28.6], [97, -10.2], [97, 13], [109.6, 1.5]]) { const q = PIER(t, w); box(...q, u, 3, 3, 0.5, 1, plain(0xb98a5c, 0xc9a273)); for (const e of [-1.2, 1.2]) rod([q[0] + e, q[1]], -0.5, [q[0] + e, q[1]], 1.7, 0.08, 0xd9dcdb); } }
    // ---- the eastern pier: twelve gazebos in two files, sunbeds over the water, three more platforms at its end
    { const u: P = [0.447, -0.894], hut = (q: P) => { for (const a of [-1.8, 1.8]) for (const b of [-1.8, 1.8]) rod([q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b], 0.9, [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b], 3.4, 0.11, 0xf4f1ea); box(...q, u, 4.3, 4.3, 3.4, 3.65, { roof: Roof.HIP, slope: 0.5, wc: 0xf4f1ea, rc: 0xcdb397 }); box(...q, u, 2.2, 2, 0.95, 1.5, plain(0xd9cdb8, 0xf8f6f0)); };
      for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { hut(JETTY(3.4 + i * 5, e * 3.3)); const q = JETTY(3 + i * 5, e * 7.4); box(...q, u, 3, 3, 0.6, 0.95, plain(0xe3ddd0, 0xeeece4)); lounger(q, [u[1] * -e, u[0] * e]); }
      for (const w of [-5.2, 0.4, 6]) { hut(JETTY(34.8, w)); box(...JETTY(40.8, w), u, 2.6, 2.6, 0.6, 0.95, plain(0xe3ddd0, 0xf7f5ee)); } }
    // the stone jetty at the hotel's eastern end
    { const u = unit([18103, 6562], [18116, 6541]); box(18109.5, 6551.5, u, 25, 3.6, -0.8, 1, plain(0xb9b3a6, 0xcbc6b8)); }
  },
};
