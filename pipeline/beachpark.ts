// Beach Park, from the cafés beside Olbia Meydanı to the foot of the cliffs: the white row of shops and cafés behind its
// slatted arcade, their gardens under awnings, the lawns with the blue cycle path, playgrounds, tennis courts, the field where
// stages go up, the car parks under the pines and the beach clubs. Measured on satellite images straightened along the shore:
// `s` runs north from the first cafés, `d` towards the sea. The crowns of the trees were found on the same images.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, clamp, disc, hash, inside, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof, type Prism, Wall } from "./shapes.ts";
import { measured } from "./measured.ts";

type Row = number[];
const AXIS: P[] = [[-2868, -2603], [-2744, -2338], [-2690, -2200], [-2600, -1970], [-2530, -1820], [-2440, -1640], [-2330, -1470], [-2200, -1320], [-2130, -1235], [-2060, -1175], [-1990, -1140]];
const frames = (() => {
  const sums = [0]; for (let i = 1; i < AXIS.length; i++) sums.push(sums[i - 1] + Math.hypot(AXIS[i][0] - AXIS[i - 1][0], AXIS[i][1] - AXIS[i - 1][1]));
  const long = sums.at(-1)!, raw = (s: number): P => { const v = clamp(s, 0, long); let i = 1; while (i < sums.length - 1 && sums[i] < v) i++; const t = (v - sums[i - 1]) / (sums[i] - sums[i - 1]), [a, b] = [AXIS[i - 1], AXIS[i]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const mean = (s: number): P => { const r = Math.min(40, s, long - s); let x = 0, y = 0; for (let k = -10; k <= 10; k++) { const q = raw(s + (k * r) / 10); x += q[0] / 21; y += q[1] / 21; } return [x, y]; };
  return Array.from({ length: Math.floor(long) + 1 }, (_, s) => { const p = mean(s), a = mean(Math.max(0, s - 1)), b = mean(Math.min(long, s + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: p[0], y: p[1], dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }; });
})();
/** The strip's own coordinates on the map, and the way it runs. */
const at = (s: number, d: number): P => { const v = clamp(s, 0, frames.length - 1.001), i = v | 0, t = v - i, a = frames[i], b = frames[i + 1], e = s - v, dx = a.dx + (b.dx - a.dx) * t, dy = a.dy + (b.dy - a.dy) * t; return [a.x + (b.x - a.x) * t + dy * d + dx * e, a.y + (b.y - a.y) * t - dx * d + dy * e]; };
const way = (s: number): P => { const f = frames[clamp(Math.round(s), 0, frames.length - 1)]; return [f.dx, f.dy]; };
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p), lay = (p: Row[]) => ccw(p.map(([s, d]) => at(s, d)));
/** An outline whose long sides follow the bend of the strip. */
const patch = (s0: number, s1: number, d0: number, d1: number) => { const n = Math.max(1, Math.ceil((s1 - s0) / 25)), side = (d: number) => Array.from({ length: n + 1 }, (_, i): Row => [s0 + ((s1 - s0) * i) / n, d]); return lay([...side(d0), ...side(d1).reverse()]); };
const along = (t: Row[], s: number) => { let i = 1; while (i < t.length - 1 && t[i][0] < s) i++; const [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1); };

const HERE = () => GX < -2050 && GX + TW > -2960 && GY < -1140 && GY + TH > -2640;
/** Where the gardens end on the pebbles, and what lies behind the strip: the hotel, the wood, the slope under the cliff. */
const SHORE: Row[] = [[27, 33], [150, 33.5], [250, 35.5], [300, 37], [350, 39], [385, 46], [450, 51], [500, 58], [550, 64], [600, 68], [650, 76], [750, 79], [800, 86], [850, 89], [950, 92], [1000, 96], [1050, 100], [1150, 100], [1250, 97], [1290, 89], [1345, 82], [1400, 74], [1414, 66], [1426, 50], [1490, 46], [1520, 42], [1552, 38], [1600, 27], [1642, 18]];
const BACK: Row[] = [[8, -72], [30, -76], [47.4, -52], [48, -47.6], [121, -47.6], [123, -85], [207, -85], [207, -92], [293, -92], [295, -88], [321, -88], [323, -60], [326, -58], [378, -64], [386, -96], [1132, -96], [1160, -67], [1300, -43], [1366, -37], [1372, -9], [1432, -9], [1437, -45], [1473, -45], [1476, -7], [1535, -8], [1548, 3], [1640, 3]];
const ZONE: P[] = [...BACK, ...SHORE.toReversed(), [24, 12], [26, -4], [18, -24], [10, -31], [28, -40]].map(([s, d]) => at(s, d));
const BEACH: P[] = [...SHORE, [1662, 30], [1720, 26], [1720, 50], [1642, 88], [1512, 111], [1340, 141], [1130, 155], [814, 145], [577, 122], [412, 104], [27, 90]].map(([s, d]) => at(s, d));
const boxOf = (p: P[]) => [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))], [X0, X1, Y0, Y1] = boxOf(ZONE);
/** Whatever grows or stands here is drawn below. */
export const beachpark = (x: number, y: number) => x > X0 && x < X1 && y > Y0 && y < Y1 && HERE() && inside(ZONE, x, y);
export const beachparkSand = (x: number, y: number) => x > X0 && x < X1 + 160 && y > Y0 - 60 && y < Y1 && HERE() && inside(BEACH, x, y);
/** Footprints of roofs and tents that are drawn here instead, and OpenStreetMap's outlines of the same. */
export const CLEARED_BEACHPARK: P[][] = [ZONE, BEACH, ...[[58, 82, -84, -70], [1380, 1404, -28, -13], [1442, 1461, -63, -47]].map(r => patch(r[0], r[1], r[2], r[3]))];
export const REPLACED_BEACHPARK = [956237830, 956237833, 956237834, 956237835, 956237838, 956237839, 956237840, 956237841, 956237842, 956237843, 1548873237, 1167087785, 1167087786, 997764298];

/** The cycle path, carried on from Olbia; the grey walk keeps to its seaward side. A second one runs by the road in the north. */
const CYCLE: Row[] = [[-19, -58], [-4, -44], [10, -33], [18, -26], [23, -17], [27, -3], [31, 8], [34, 18], [40, 21.6], [159, 18.4], [193, 8.4], [210, 3.6], [337, 5.4], [349, 4], [388, -9.6], [402, -11.6], [409, -12], [426, -7.4], [452, -0.4], [472, 6.6], [486, 13.6], [504, 20.4], [518, 23.6], [534, 23], [556, 19], [574, 16], [590, 17], [620, 29], [639, 34], [658, 32.4], [693, 27], [719, 25.6], [740, 30], [762, 34], [785, 37], [831, 35], [884, 31], [904, 37], [928, 46], [959, 58], [966, 60], [1020, 58], [1088, 54], [1141, 49], [1183, 44], [1195, 45], [1224, 52], [1256, 59], [1274, 61], [1341, 52.4]];
const UPPER: Row[] = [[1084, -46.5], [1107, -35.4], [1138, -28.6], [1161, -23.6], [1346, 4.6]];
/** The covered walk along the fronts of the shops: how far out it starts. */
const FRONT: Row[] = [[388, -40.6], [497, -33], [521, -31], [615, -25], [661, -21], [700, -20], [760, -18.6], [850, -18], [937, -18.8], [1018, -20], [1062, -22.6], [1083, -24]];
/** Blocks of shops [from, to, d, d], one storey under flat roofs; the wide ones reach back to the car park. */
const SHOPS: Row[] = [[44.6, 103, -10.4, -1.2], [111, 152, -10.4, -1.2], [158, 236, -10.4, -1.2], [241.5, 296.5, -10.2, -0.8], [328, 341, -57.5, -47], [340.5, 364, -64, -43.4], [364, 371, -55, -43]];
const BLOCKS: Row[][] = [[[388, -50], [409, -48.7], [409, -39.2], [388, -40.6]], [[409, -48.7], [453, -45.6], [453, -36.2], [409, -39.2]], [[453, -45.6], [497, -42.6], [497, -33.2], [453, -36.2]], ...[[498, 507, -48, -33], [521, 537, -53, -31], [537, 560, -38, -29.6], [560, 583.5, -37, -28.2], [583.5, 590.5, -44.4, -27.4], [590.5, 615, -35, -26], [615, 627.5, -46, -24.6], [627.5, 641, -37, -23.4], [641, 661.5, -49, -21.4], [678.5, 694, -41, -20.4], [694, 710.5, -31.5, -20], [710.5, 725, -38, -19.6], [725, 740, -32, -19.2], [740, 753, -39.5, -19], [753, 773.5, -31, -18.6], [773.5, 787, -37, -18.5], [787, 799.5, -29.5, -18.4], [799.5, 816.5, -37, -18], [816.5, 833, -29, -18], [843, 858, -35, -18], [858, 877, -29, -18.4], [877, 893.5, -37, -18.4], [893.5, 905, -29.4, -18.4], [905, 917.5, -41, -18], [917.5, 937, -29, -19.4], [937, 960, -38, -19], [964, 968.5, -33, -19.4], [968.5, 985.5, -27, -19.6], [985.5, 998, -37, -20], [998, 1005.5, -32, -20], [1005.5, 1018, -42, -20], [1025, 1033, -36, -20.4], [1033, 1053.5, -32, -21.2], [1053.5, 1062.5, -37.5, -22.6], [1062.5, 1072, -33, -23.2], [1072, 1083, -44.5, -24]].map(([a, b, c, e]) => [[a, c], [b, c], [b, e], [a, e]])];
/** Courts and light wells in those roofs. */
const WELLS: Row[] = [[429, 433.4, -44, -40.4], [475.5, 481, -41, -37], [628.6, 633.6, -31.4, -24.6], [735, 739.6, -25.4, -21], [766, 771, -28, -20.4], [1018.4, 1025, -28.6, -20.4]];
const BEIGE = 0xe3d3b6, CREAM = 0xf0ebdf, ASH = 0x8d8a88, LILAC = 0x97939c, SNOW = 0xf6f4ee, CRIMSON = 0xb9383a;
/** Awnings over the cafés' tables [from, to, d, d, colour]. */
const AWNINGS: Row[] = [[383, 389, -30, -16, BEIGE], [390, 395.5, -30, -16, BEIGE], [343, 357, -41, -31, BEIGE], [358, 373, -41, -31, BEIGE], [408, 423, -34, -22, CREAM], [423.5, 441, -33, -20, BEIGE], [441.5, 451, -32, -20, SNOW], [462.5, 467.5, -29, -10, BEIGE], [468, 473, -29, -10, BEIGE], [475, 482, -29, -17, SNOW], [482.5, 487, -28, -12, BEIGE], [487.5, 492, -28, -16, SNOW], [492.5, 497, -28, -12, BEIGE], [488, 494, -15.6, -11, CRIMSON],
  [509, 520, -20, -9, BEIGE], [520.5, 536, -20, -8, BEIGE], [541, 546, -24, -17, BEIGE], [546.5, 553.5, -23.5, -9, SNOW], [554.5, 564, -18, -6, BEIGE], [564.5, 573.5, -18, -6, BEIGE], [582.5, 592, -20, -4, BEIGE], [601, 609.6, -19.6, -10, SNOW], [612.5, 618, -18, -6, BEIGE], [618.5, 624.5, -18, -6, BEIGE], [628, 637, -17, -5, BEIGE], [641, 647, -16, -5, BEIGE], [647.5, 653, -16, -5, BEIGE], [653.5, 660, -16, 1.6, BEIGE],
  [670, 689.6, -13, 4.6, ASH], [690, 698, -13, 6.4, BEIGE], [701.4, 709, -14.6, 7, BEIGE], [724, 729.6, -11, 9, SNOW], [740.4, 752, -13, -5, ASH], [762, 769.6, -13, 0, SNOW], [770, 785.4, -12, 3, SNOW], [792, 800, -13, -7, SNOW], [801, 805, 0, 20, BEIGE], [808, 816, -13, 1, SNOW], [817, 833, -7, 1, BEIGE], [843.4, 858, -13, -7, SNOW], [844, 857.6, -6.6, 6, LILAC], [858.6, 867.6, -13, -4, BEIGE], [871, 877, -13, 4, BEIGE], [878.4, 885.4, -13, 6, BEIGE], [886.2, 892, -13, 3, CREAM],
  [893.4, 899.6, -8, 9, BEIGE], [900.4, 904.8, -9, 9, BEIGE], [905.4, 913.6, -9, 15, LILAC], [937.4, 950, -14, -9, ASH], [941, 951.4, -7, 2, SNOW], [972.4, 977.6, -9, -5, SNOW], [985.4, 993.4, -15, -7, CRIMSON], [997.4, 1006, -15, -7, SNOW], [1053.6, 1064.6, -11, -4, BEIGE], [1067, 1072.6, -14, -5, SNOW], [1074.2, 1082.4, -15, 9, BEIGE], [89, 93.4, 2, 12, BEIGE], [100, 105.4, 2, 12, BEIGE]];
/** Square parasols with four slopes [s, d, size]. */
const SHADES: Row[] = [...[341, 346.6, 352.2, 357.8, 363.4, 369].flatMap(s => [[s, -26, 4.4], [s, -21, 4.4]]), [337, -15.4, 3.6], [341, -13.6, 3.6], [346, -13.4, 3.6], [356, -11.6, 3.4], [360, -11.6, 3.4], [596.8, -18, 4.6], [596.8, -12, 4.6], ...[804, 808.6, 812.6].flatMap(s => [[s, 4.6, 3.6], [s + 0.6, 9.4, 3.6], [s, 14.6, 3.6]]), [925, -10, 4.2], [930, -9, 4.2], [934, -11, 3.6], [927, -4.6, 3.6], [1007.4, -11, 3.6], [1007.6, -5.6, 3.6], [1044, -14, 3.6], [1048.4, -13.6, 3.6], [1044.4, -7.4, 3.4], [1085.4, -13.6, 4.2], [1085.6, -8.4, 4.2], [1090.8, -8.8, 4.2], [1086.6, 0.6, 4.2], [1091.6, 0.2, 4.2], [1091.4, -4.4, 3.4], [270, 14, 3], [270, 10.6, 3]];
/** Beach houses on the lawns [from, to, d, d, roof]. */
const HOUSES: Row[] = [[370, 388, 21.5, 32, 0xe3ded2], [494.8, 511, 38, 48.4, 0xf0ece2], [649.6, 667, 50, 60, 0xe9e0cf], [825.6, 844, 58, 79, 0xf0efec], [936.6, 953.4, 70.4, 80.6, 0xd6cab6], [1077.6, 1097, 73, 83.6, 0xefe9dc], [1219.6, 1238.6, 74, 86, 0xf4f3f0], [1534.6, 1551, 9.6, 33, 0xe9e0cf], [1536, 1547.6, 38, 51, 0xded2bc], [1577, 1589.4, 8, 21.4, 0xe9e4da], [1590.4, 1595.6, 8, 15, 0xf0efeb], [1590.4, 1596, 16, 22, 0xcfd2d2], [1622.6, 1629, 4.4, 16, 0xf0efeb]];
const HUTS: Row[] = [[43, 51.4, -46.4, -42, 0xa08478], [61, 79.4, -82, -71.4, 0xf0ebdf], [965.4, 967.8, 34, 40, 0xe9dcd0], [428.6, 437, -76, -70, 0xb99c84], [315, 321.6, 56.4, 61.6, 0xf6f4ee], [323, 330, 54, 60, 0xf0e6dc], [321, 328, 62, 67.4, 0x7d8386], [322, 328, 68, 73.4, 0xe3d6bf], [657, 664, 84, 91, 0xe3dccf], [512.4, 517.4, 67, 72, 0x9fc0dc], [838.4, 844, 102, 110, 0xf0e9e0], [932.4, 941, 104, 113, 0xe0d0b8], [1064, 1070.4, 110.6, 114.6, 0xe6dccb], [1081.4, 1085, 109.4, 113, 0xdfe0dc], [1090.6, 1094, 109.4, 113, 0xdfe0dc], [1262, 1270, 115, 122, 0xfafafa], [1270.4, 1277, 114.6, 119.4, 0xf0efeb], [1282.6, 1288.6, 94.6, 98.6, 0x7a5f54], [1494.4, 1499.4, 50, 54, 0x6e4038], [1501.6, 1507, 50, 54, 0x6e4038], [1387.6, 1396.6, -22.6, -18, 0xf6f4ee], [880.6, 889, -67, -60.4, 0xc99a7c]];
/** Fields of sunbeds under shades [from, to, first row, last row, rows apart, gap, look]: 0 square, 1 round, 2 by turns, 3 pink, 4 yellow and red. */
const CLUBS: Row[] = [[356, 398, 60, 94, 4.2, 376, 2], [480, 513, 76, 101, 4.2, 501, 0], [630, 677, 89, 117, 4.4, 654, 0], [804, 843, 111, 130, 4, 833, 3], [919, 957, 109, 130, 4.1, 944, 1], [1061, 1108, 120, 141, 4.1, 1090, 1], [1202, 1246, 109, 130, 4.1, 1228.5, 1], [1514, 1554, 76, 92, 4, 1530, 4]];
/** Boards out to the water, and walks across the lawns [s, d, s, d, width, what]. */
const BOARDS: Row[] = [[376.4, 43, 376.4, 58, 2.4], [318, 62, 317, 90, 1.6], [331.6, 46, 329.6, 90, 1.2], [501.4, 56, 500.6, 101, 1.8], [489.6, 69.6, 501, 70, 1.6], [489.8, 70, 489.6, 88, 1.4], [654, 72, 654, 88, 5], [834, 79, 834, 90, 12], [833, 90, 832.6, 123, 3.4], [822.6, 92, 832, 92.4, 1.8], [946, 81, 946, 97, 2.6], [1090, 84, 1090, 118, 3], [1231.6, 86, 1231.4, 131, 2.6], [1529, 53, 1529, 92, 1.8], [1549, 41, 1553, 91, 1.8], [1554, 78, 1564, 77, 1.2], [1637, 18, 1645.6, 47, 3.2], [1502, 55, 1502, 64, 1.4]];
const WALKS: Row[] = [[107, -13, 107, 18, 2.4], [155, -13, 155, 18, 2.2], [238.6, -14, 238.6, 4, 2.4], [349, 4, 357, -42, 2], [404, -36, 399, 8, 5], [477, -32, 471, 8, 3], [509, -21, 503, 21, 4], [504, 23, 503, 38, 5], [549, 23, 551.6, 62, 1.6], [581, -24, 577, 18, 2.6], [600.6, 26, 595, 66, 1.6], [624.6, -20, 620, 30, 2.4], [663, -17, 658, 35, 4], [697, 6, 693, 28, 2.4], [718, -12, 717, 6, 6], [733, 8, 727, 25, 1.8], [699, 6, 699, 22, 1.6], [718, 28, 716, 76, 1.6], [757, -16, 757, 34, 3], [754, 36, 748, 78, 2.4], [832, -2, 831, 36, 3], [829, 36, 838, 57, 14], [889, -8, 891, 32, 2.4], [889, 36, 889, 88, 1.4], [911.6, 15, 912, 22, 2], [960, -18, 959, 59, 3], [948, 58, 948, 70, 2.4], [1020.4, -12, 1021, 58, 2.4], [1082.4, 9, 1087.6, 55, 2.4], [1090, 56, 1090, 72, 3.4], [1167, -5, 1160, 32, 1], [1129, 70, 1126, 96, 1.6], [1243, 72, 1244, 98, 1.2], [1240, 4, 1238, 24, 1.4], [1342, 8, 1339, 60, 7], [1375, 26, 1345, 56, 4], [1395, 16, 1418, 40, 2], [1418, 40, 1422, 64, 1.6]];
/** Lifeguards' huts on legs. */
const TOWERS: P[] = [[21, 43], [245.5, 54.6], [432.6, 59.6], [573, 70], [608.6, 75], [727.4, 84], [780.6, 94.6], [889, 97.6], [994.6, 104], [1034.6, 104.6], [1139, 106], [1167, 103.4], [1313.6, 88.6], [1622.4, 43.4]];
/** Bare earth on the lawns [s, d, along, across]. */
const WORN: Row[] = [[1043, 27, 15, 15], [1033, 38, 9, 9], [1056, 9.6, 6.6, 3.4], [1117, -4, 13, 6], [1114, 30, 16, 6], [1105, 40, 13, 5], [1156, 13, 5, 9], [1173, 22, 4, 7.4], [1187, 6, 8, 4], [1204, 12, 12, 9], [1216, 30, 14, 6], [1262, 10, 14, 5], [55, 12, 18.4, 8], [410, 40, 15, 6], [520, 34, 7, 5], [730, 45, 9, 5], [813, 44, 9, 5], [1060, 80, 12, 7], [1120, 86, 12, 5], [1190, 88, 14, 5], [1290, 76, 14, 5], [1482, 26, 7, 6], [1512, 26, 9, 5], [1440, 30, 8, 9], [390, -62, 8, 12], [520, -56, 6, 9], [712, -28, 5, 5], [928, -34, 8, 5]];
const STONES: Row = [1455, -27, 15.4], PAD: Row = [1136.6, 9, 10];
/** Rows of parked cars [s, d, s, d]: they stand across it. */
const PARKED: Row[] = [[72, -43.4, 284, -43.4], [72, -31.8, 100, -31.8], [101, -31.8, 212, -31.8], [213, -31.8, 235, -31.8], [245, -31.8, 283, -31.8], [462, -62, 500, -61.4], [690, -96, 735, -91], [738, -92, 891, -66], [893, -65.4, 958, -52], [740, -79.6, 888, -54.4], [1045, -83, 1070, -75.6], [1054, -89.6, 1086, -79.4], [1077, -70.4, 1110, -61], [1161, -63, 1262, -45.4], [1264, -45, 1364, -34.4], [1160, -52.4, 1171, -50], [1194, -45, 1262, -32], [1284, -29, 1326, -23.6], [1331, -23, 1362, -19], [1188, -22.8, 1201, -20.6]];
/** Palms by the walks; elsewhere one crown in six is one. */
const palmy = (s: number, d: number) => (Math.abs(d - along(CYCLE, s) - 2) < 8 && ((s > 300 && s < 460) || (s > 590 && s < 860) || (s > 1090 && s < 1190))) || (s > 326 && s < 380 && d < -8);
const FOUND = measured<Row[]>("beachpark-trees.json", []);

export function beachparkGround(paint: Kit["paint"], ter: Float32Array) {
  if (!HERE()) return;
  const driven = (o: number) => o === C.ASPHALT || o === C.LINE || o === C.SETTS, off = (o: number) => !driven(o), soft = (o: number) => o === C.LAWN || o === C.WOODS || o === C.LOOSE;
  const band = (l: Row[], w: number, c: number, only: (o: number) => boolean = off, caps = false) => { const line = l.slice(1).flatMap((q, i): P[] => { const p = l[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 12)); return Array.from({ length: n }, (_, k) => at(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n)); }).concat([at(l.at(-1)![0], l.at(-1)![1])]); for (const q of thick(line, w, caps)) paint(q, c, only); };
  const oval = (r: Row, c: number, only: (o: number) => boolean = soft) => paint(ccw(Array.from({ length: 22 }, (_, i): P => { const a = (i / 22) * 6.2832, k = 0.82 + hash(i, Math.round(r[0]), 911) * 0.36; return at(r[0] + Math.cos(a) * r[2] * k, r[1] + Math.sin(a) * r[3] * k); })), c, only);
  // the stone theatre is cut level into the slope
  { const [cx, cy] = at(STONES[0], STONES[1]); for (let y = Math.floor(cy - 18); y < cy + 18; y++) for (let x = Math.floor(cx - 18); x < cx + 18; x++) { const i = (y - GY) * TW + x - GX; if (x > GX && y > GY && x < GX + TW - 1 && y < GY + TH - 1 && Math.hypot(x - cx, y - cy) < STONES[2]) ter[i] = 10.4; } }

  paint(BEACH, C.SHINGLE, o => o !== C.SEA); const kept = (o: number) => off(o) && o !== C.WATER && o !== C.RIM; paint(ZONE, C.LAWN, kept);
  // the hotel's garden behind the car park: a deck of brick round its pool, one for children, paths over the lawn
  paint(patch(207, 269, -92, -69.6), C.BRICKS, kept); paint(patch(303, 320, -88, -73), C.HARD, off); paint(patch(305, 317.6, -86.6, -74.8), C.RIM, off); paint(patch(305.6, 317, -86, -75.4), C.WATER, off); band([[190, -65], [203, -60.4], [214, -62], [226, -69]], 1.6, C.PLAZA, soft); band([[126, -58], [138, -61], [156, -70]], 1.6, C.PLAZA, soft);
  paint(patch(969, 1009.6, 7, 42.6), C.HARD, off); for (const s of [973.7, 993.4]) paint(patch(s, s + 11.6, 13.2, 37), C.CLAY, off); paint(patch(386, 1072, -96, -42), C.WOODS, o => o === C.LAWN); paint([...lay([[372, -66], [386, -66], [386, -42], [372, -42]])], C.LOOSE, o => o === C.LAWN || o === C.WOODS);
  for (const r of WORN) oval(r, C.LOOSE);
  // roads and car parks: at the hotel, among the pines, under the cliff
  paint(patch(56, 287, -47, -24.4), C.ASPHALT); paint(patch(56, 296, -24.4, -14), C.ASPHALT); for (const d of [-22.9, -14.2]) band([[60, d], [100, d]], 0.2, C.LINE, o => o === C.ASPHALT); for (const [a, b] of [[60, 118], [140, 284]]) { for (let s = a; s < b; s += 7) band([[s, -18.4], [s + 3, -18.4]], 0.2, C.LINE, o => o === C.ASPHALT); } band([[156, -23.4], [284, -23.4]], 1.8, C.PAVERS, o => o === C.ASPHALT); paint(patch(44, 300, -13.6, -10), C.PAVERS, off);
  for (const [a, b] of [[62, 99], [157, 234], [244, 286]]) { paint(patch(a, b, -28.8, -24.6), C.LAWN); band([[a, -28.7], [b, -28.7]], 0.4, C.RIM, () => true); band([[a, -24.6], [b, -24.6]], 0.4, C.RIM, () => true); }
  paint(lay([[8, -70], [17, -76], [30, -76], [32, -74], [47, -66], [47, -52], [36, -52.6], [28, -56], [12, -50]]), C.ASPHALT, o => o !== C.LINE); paint(lay([[12, -66], [30, -61], [28, -52], [16, -53]]), C.PLAZA, o => o !== C.LINE);
  paint(lay([[300, -18], [309, -24], [320, -33], [321, -30], [312, -20.4]]), C.BEDS);
  band([[438, -76], [444, -68], [456, -61], [476, -57], [500, -57], [526, -65]], 6, C.ASPHALT, o => o !== C.LINE); for (const l of [[[690, -91], [735, -86], [891, -60], [930, -50]], [[931, -51], [980, -46]]]) band(l, 17, C.ASPHALT, o => o !== C.LINE);
  band([[697, -46], [760, -43], [840, -37.4], [881, -38.6], [909, -45]], 6.4, C.ASPHALT, o => o !== C.LINE);
  for (const l of [[[1040, -84], [1086, -73], [1113, -66]], [[1163, -56], [1262, -38.6], [1364, -26]], [[1188, -26], [1233, -16]]]) band(l, l[0][0] < 1100 ? 19 : l[0][0] < 1180 ? 21 : 9, C.ASPHALT, o => o !== C.LINE);
  paint(disc(...at(1137.4, -51), 14.6, 36), C.ASPHALT); paint(disc(...at(1137.4, -51), 9, 30), C.RIM); paint(disc(...at(1137.4, -51), 8.6, 30), C.LAWN);
  for (const [a, c, b, e] of PARKED) { const l = Math.hypot(b - a, e - c), n = Math.round(l / 2.65), u = [(b - a) / l, (e - c) / l]; for (let k = 0; k <= n; k++) { const s = a + (u[0] * l * k) / n, d = c + (u[1] * l * k) / n; band([[s + u[1] * 2.5, d - u[0] * 2.5], [s - u[1] * 2.5, d + u[0] * 2.5]], 0.17, C.LINE, o => o === C.ASPHALT); } }

  // the paved walk: grey slabs before the shops, under the arcade and out to the cliff road
  for (const [a, b, c, e] of SHOPS.slice(0, 4)) paint(patch(a - 5, b + 5, c, e + 4.4), C.OLBIA, off); paint(patch(103, 111, -11, 3), C.LAWN, off); paint(patch(298, 306, -14, 3), C.OLBIA, off);
  paint(patch(329, 376, -47, -10), C.OLBIA, off); for (let s = 388; s < 1083; s += 8) paint(lay([[s, along(FRONT, s) - 0.6], [s + 8.1, along(FRONT, s + 8.1) - 0.6], [s + 8.1, along(FRONT, s + 8.1) + 7], [s, along(FRONT, s) + 7]]), C.OLBIA, off);
  for (const [a, b, c, e] of [[507, 521, -48, -21], [662, 678.5, -46, -14], [833, 843, -36, -12], [960, 964, -40, -12], [1018, 1025, -30, -10], [404, 408, -38, -12], [1083, 1095, -24, 5], [499, 509, -30, -8], [787, 801, -13, 1], [817, 834, -12, 10], [921, 936, -14, 0], [941, 952, -9, 8], [1005, 1011, -15, 0], [983, 996, -15, 2], [1058, 1070, -16, 0], [740, 753, -14, 2], [760, 787, -14, 4], [612, 640, -18, 2], [844, 859, -14, 7]]) paint(patch(a, b, c, e), C.OLBIA, off);
  for (const r of AWNINGS) paint(patch(r[0] - 1.4, r[1] + 1.4, r[2] - 1, r[3] + 1.8), C.OLBIA, off);
  paint(lay([[1083, -24], [1083, -33], [1109, -32.6], [1131, -26.6], [1200, -14.6], [1300, 0.6], [1343, 6], [1354, -3], [1398, 4], [1396, 16], [1362, 24], [1352, 36], [1346, 62], [1335, 62], [1336, 15], [1300, 9], [1200, -6], [1131, -18], [1104, -21]]), C.OLBIA, off);
  paint(lay([[1350, 18], [1382, 18], [1350, 52]]), C.OLBIA, off); paint(lay([[1395, -3], [1540, 0], [1540, 7], [1470, 9], [1396, 8]]), C.PAVERS, off); paint(lay([[1530, -4], [1560, 3], [1640, 3], [1640, 6], [1600, 7], [1530, 8]]), C.ASPHALT, o => o !== C.LINE);
  for (const [a, c, b, e, w] of WALKS) band([[a, c], [b, e]], w, w > 3.8 ? C.OLBIA : w > 1.7 ? C.PLAZA : C.PATH, soft); paint(patch(499, 508, 23, 37), C.BRICKS, soft);
  // the promenade above the pebbles in the south: pale paving between rows of trees, low walls and boarded steps
  paint(patch(37, 252, 23.6, 31), C.KORDON, off); paint(patch(37, 252, 30.6, 34), C.BARK, off); paint(patch(60, 104, 30.8, 33.4), C.RUSSET); paint(patch(113, 151, 28.4, 31), C.RUSSET); paint(patch(309, 331, 25, 29), C.KORDON, off);
  for (const [a, b, c, e] of [[367, 393, 32, 46], [492, 514, 48, 59], [646, 671, 60, 74], [823, 846, 79, 90], [934, 956, 80.6, 90], [1076, 1100, 83.6, 95], [1218, 1242, 86, 94.6]]) paint(patch(a, b, c, e), a === 823 ? C.RUSSET : C.PLAZA); paint(patch(504, 516, 60, 72), C.BOARDS); paint(patch(366, 398, 46, 58.6), C.KORDON);
  for (const [a, b, c, e] of [[1077, 1087, 95, 100], [1093, 1101, 95, 100], [1219, 1229.6, 94.6, 97.6], [1233.6, 1242, 94.6, 97.6]]) paint(patch(a, b, c, e), C.LAWN);
  // playgrounds and rings
  paint(lay([[369.6, -1.6], [389.6, -7.4], [391.4, -1], [386, 4]]), C.ROSE); paint(lay([[207, 14], [215.6, 13.4], [214, 24.6], [208, 25]]), C.BARK); oval([776, 16.4, 9.6, 10.6], C.PLAZA, off); oval([776, 16.4, 8.6, 9.6], C.BARK, () => true); oval([635, 9, 9.4, 10], C.TARTAN, off); band([[897, 28.6], [913, 23.4], [921.4, 24], [925.6, 41]], 2, C.PLAZA); paint(lay([[909, 27], [920, 25.6], [923, 38], [911, 33]]), C.BARK);
  paint(lay([[1138.6, 40], [1140.6, 33.4], [1146, 31.6], [1166, 38.6], [1164, 42.4], [1143, 45.4]]), C.PLAZA, off); paint(lay([[1140.4, 40], [1145.6, 33.6], [1163, 38.6], [1162, 41], [1144, 43.6]]), C.ROSE); band([[1299, 18], [1307, 25], [1304, 34], [1307, 44], [1303, 55]], 6, C.ROSE, off, true); oval([1307, 24, 7, 7], C.ROSE, off);
  paint(disc(...at(PAD[0], PAD[1]), PAD[2] + 0.4, 36), C.PAVERS); paint(disc(...at(PAD[0], PAD[1]), PAD[2], 36), C.CONCRETE);
  paint(disc(...at(STONES[0], STONES[1]), STONES[2], 40), C.KORDON); band([[1452, -80], [1455, -48]], 5, C.PAVERS, soft); band([[1440, -20], [1424, -8]], 3, C.PLAZA, soft);
  paint(patch(1510, 1527.4, 45, 52.6), C.PLAZA); paint(disc(...at(1514.4, 48.6), 2.6, 16), C.BRICKS); paint(disc(...at(1521, 48.6), 2.6, 16), C.BRICKS); paint(patch(1550, 1576, 4, 36), C.PLAZA, off); paint(patch(1576, 1602, 4, 26), C.PLAZA, off);
  for (const p of [[[455, 55], [477.5, 59.6], [475.6, 71], [453, 66.6]]]) { const q = lay(p); paint(q, C.SAND); for (const e of thick([...q, q[0]], 0.24, false)) paint(e, C.COBALT); }
  for (const [a, c, b, e, w] of BOARDS) band([[a, c], [b, e]], w, w > 4 ? C.RUSSET : C.WOOD, () => true);
  // the blue path with its white lines, a border of white pebbles and bark, the grey walk
  const shift = (l: Row[], o: number) => l.map((p, i): Row => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - ((b[1] - a[1]) / m) * o, p[1] + ((b[0] - a[0]) / m) * o]; }), on = (o: number) => o === C.CYCLE;
  const late = CYCLE.filter(q => q[0] >= 40), anywhere = (o: number) => off(o) && o !== C.CYCLE;
  band(shift(late, 3), 3.4, C.PARKING, anywhere, true); band(shift(late, -1.9), 1, C.BARK, soft, true); band(shift(late.filter(q => q[0] > 590), -2.7), 0.6, C.RIM, soft, true);
  for (const l of [CYCLE.slice(2), UPPER]) { band(l, 2.6, C.CYCLE, off, true); for (const o of [-1.16, 1.16]) band(shift(l, o), 0.18, C.LINE, on); const p = l.map(([s, d]) => at(s, d)); walk(p, 4, 1, (x, y, dx, dy) => { for (const q of thick([[x, y], [x + dx * 1.8, y + dy * 1.8]], 0.18, false)) paint(q, C.LINE, on); }); }
  // water before the last shop: a long basin with jets; a dark one among the tables
  paint(lay([[1084.6, -20.4], [1103, -23.4], [1103.4, -20.8], [1085, -17.8]]), C.RIM); paint(lay([[1085, -19.8], [1102.6, -22.8], [1102.8, -21.4], [1085.2, -18.4]]), C.WATER); paint(patch(760, 767, -13, -3), C.RIM); paint(patch(760.6, 766.4, -12.4, -3.6), C.POND);
}

interface Hand extends Kit { clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void }
export function beachparkShapes(kit: Hand) {
  if (!HERE()) return;
  const { add, heightAt, clear, classAt, person, car } = kit, { prism, turn } = builder(kit);
  const here = (s: number, d: number) => { const [x, y] = at(s, d); return x > GX + 8 && y > GY + 8 && x < GX + TW - 8 && y < GY + TH - 8; }, h = (s: number, d: number) => heightAt(...at(s, d));
  const flat = (o: Partial<Prism>): Partial<Prism> => ({ roof: Roof.PLAIN, ...o });
  /** A box `l` metres along the strip and `w` across it. */
  const box = (s: number, d: number, l: number, w: number, b: number, t: number, wc: number, rc: number, o: Partial<Prism> = {}) => { if (here(s, d)) kit.box(...at(s, d), way(s), l, w, b, t, { wc, rc, roof: Roof.PLAIN, ...o }); };
  const rod = (s0: number, d0: number, z0: number, s1: number, d1: number, z1: number, r: number, c: number) => { if (here(s0, d0)) add({ k: "limb", from: [...at(s0, d0), z0], to: [...at(s1, d1), z1], r0: r, r1: r, c, airy: true, dark: true }); };
  const seed = (s: number, d: number) => Math.round(s * 13 + d * 7) + 40000, WHITE = 0xf4f1ea, DARK = 0x3a4046, SLAT = 0x8f5f43;
  /** A table with its chairs. */
  const table = (s: number, d: number, k: number) => { if (!here(s, d) || !clear(...at(s, d), 0.4)) return; const g = h(s, d), c = pick([0x7a4f38, 0xb08a62, 0xe9e2d4, 0x4a4f54], hash(k, 912)); box(s, d, 1, 1, g + 0.3, g + 0.76, c, c, { airy: true }); for (const e of [-1, 1]) box(s + e * 0.95, d, 0.5, 0.6, g, g + 0.5, pick([0x33383d, 0xd9a03a, 0xb5483a, 0xe9e4da], hash(k, 913)), pick([0x4b5258, 0xf0c048, 0xc9584a, 0xfafaf6], hash(k, 913)), { airy: true }); if (hash(k, 914) < 0.3) person(...at(s + 1, d + 0.5), 9500 + k); };

  // ---- shops ---------------------------------------------------------------------------------------------------
  const clutter = (s0: number, s1: number, d0: number, d1: number, t: number) => { for (let k = 0; k < ((s1 - s0) * (d1 - d0)) / 46; k++) { const a = seed(s0, k), s = s0 + 1.6 + hash(a, 915) * (s1 - s0 - 3.2), d = d0 + 1.4 + hash(a, 916) * (d1 - d0 - 2.8); box(s, d, 0.9 + hash(a, 917), 0.8 + hash(a, 918) * 0.6, t, t + 0.6 + hash(a, 919) * 0.6, 0xb9bec1, 0xd9dcdb); } };
  for (const [a, b, c, e] of SHOPS) for (let s = a; s < b - 0.1; s += 20) {   // white boxes under one long roof with a boarded soffit
    const z = Math.min(b, s + 20), m = (s + z) / 2, g = h(m, (c + e) / 2), t = g + 4, w = e - c; if (!here(m, e)) continue;
    box(m, (c + e) / 2, z - s, w, g - 2.4, t, 0xf0ede6, 0xd9cdb8, { wall: Wall.GLASS, floor: 4 }); box(m, (c + e) / 2 + 0.7, z - s + 0.06, w + 1.8, t, t + 0.42, 0xf8f6f1, 0xdccfb8); box(m, e + 1.3, z - s, 0.5, t - 0.14, t, SLAT, SLAT, { airy: true }); clutter(s, z, c, e, t + 0.42);
  }
  for (const [s0, s1] of [[125, 131.4], [146.6, 152], [187, 190.6]]) for (let s = s0; s < s1; s += 1.3) box(s, -5, 0.4, 7, h(s, -5) + 4.42, h(s, -5) + 4.6, 0x59616a, 0x4b5258, { airy: true });
  if (here(52, -5)) box(52, -5.4, 9, 8.6, h(52, -5) + 4.4, h(52, -5) + 4.9, 0xf8f6f1, 0xfafaf6);
  for (const [i, q] of BLOCKS.entries()) {
    const [a, b] = [q[0][0], q[1][0]], m = (a + b) / 2, deep = (q[2][1] + q[3][1] - q[0][1] - q[1][1]) / 2, mid = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, big = deep > 13; if (!here(m, mid)) continue;
    const g = h(m, mid + deep * 0.25), t = g + (big ? 5 : 4.1), p = lay(q); prism(p, g - 3, t, { wall: Wall.GLASS, floor: big ? 5 : 4.1, wc: 0xf0ede6, rc: i === 0 ? 0x8a6460 : 0xd9ccb6, roof: Roof.FLAT }); clutter(a, b, mid - deep / 2 + 1, mid + deep / 2 - 1, t + 0.05);
    box(m, (q[2][1] + q[3][1]) / 2 + 0.25, b - a - 0.8, 0.3, t - 1.5, t - 0.4, pick([0x2f3f4a, 0xd9643a, 0x2f7f5a, 0xe9e4da, 0xb5322f, 0x3f8f86, 0xf0c048, 0x5a3f36], hash(i, 920)), WHITE, { airy: true, bright: true });   // the shop's sign
  }
  for (const [a, b, c, e] of WELLS) { const s = (a + b) / 2, d = (c + e) / 2, t = h(s, d) + 5.1; box(s, d, b - a, e - c, t - 2, t, 0xf0ede6, 0xf4f1ea); box(s, d, b - a - 1, e - c - 1, t, t + 0.05, 0x3f464c, 0x3f464c, { airy: true }); }
  // the arcade: dark posts, a roof of brown slats, close and open by turns
  for (let s = 389; s < 1082; s += 4) {
    const f = along(FRONT, s + 2), a = f + 0.5, w = 4.6, m = s + 2, g = h(m, a + w / 2), t = g + 3.5; if (!here(m, a)) continue;
    rod(s, a + w, g - 0.4, s, a + w, t, 0.12, DARK); box(m, a + w, 4.1, 0.22, t - 0.2, t + 0.1, DARK, 0x59616a, { airy: true });
    if ((s >> 2) % 2) { box(m, a + w / 2, 3.7, w - 0.3, t, t + 0.12, SLAT, 0xc4a386); for (let k = 0; k < 4; k++) box(s + 0.5 + k, a + w / 2, 0.24, w - 0.4, t + 0.12, t + 0.2, SLAT, 0xa07c60, { airy: true }); } else for (let k = 0; k < 6; k++) box(s + 0.4 + k * 0.66, a + w / 2, 0.24, w - 0.3, t, t + 0.12, SLAT, 0xd0b496, { airy: true });
    if (hash(s, 921) < 0.42) person(...at(m, a + 1 + hash(s, 922) * 3), 9700 + s);
  }
  for (const [s0, s1, d0, d1, c] of [[509, 520, -47, -31, 0x8a5a50], [833.6, 842.6, -34, -20, 0xd0c5b2], [833.6, 842.6, -12, -4, 0x9a948a], [911.4, 917.4, -12.6, -2, 0x4b5054], [1018.4, 1024.6, -13, -2, 0x4b5054], [664, 677, -42, -22, 0x4b5054]]) for (let s = s0; s < s1; s += 1.2) { const d = (d0 + d1) / 2, t = h(s, d) + 3.6; box(s, d, c === 0x8a5a50 ? 1.1 : 0.5, d1 - d0, t, t + 0.14, c, c, { airy: c !== 0x8a5a50 }); }

  // ---- gardens under awnings -------------------------------------------------------------------------------------
  for (const [a, b, c, e, colour] of AWNINGS) {
    const n = Math.max(1, Math.round((b - a) / 5)), l = (b - a) / n, w = e - c, d = (c + e) / 2; if (!here((a + b) / 2, d)) continue;
    for (let i = 0; i < n; i++) {
      const s = a + (i + 0.5) * l, m = Math.max(1, Math.round(w / 6)); for (let j = 0; j < m; j++) { const y = c + ((j + 0.5) * w) / m, t = Math.max(h(s, y), h(s, c + 1) - 0.6) + 3; box(s, y, l - 0.18, w / m - 0.06, t, t + 0.16, colour, colour); for (let k = 1; k < 4; k++) box(s, y - w / m / 2 + (k * w) / m / 4, l - 0.3, 0.14, t + 0.16, t + 0.22, WHITE, colour === ASH || colour === LILAC ? 0x7d7a7e : 0xcdbb9a, { airy: true }); }
      for (const y of [c + 0.2, e - 0.2]) for (const o of [-1, 1]) rod(s + (o * l) / 2, y, h(s, y) - 0.2, s + (o * l) / 2, y, h(s, y) + 3, 0.09, DARK);
      for (let j = 0; j < 3; j++) table(s + (j - 1) * 1.9 * (l > 5 ? 1 : 0.8), e + 1.2, seed(s, e + j));
    }
    for (let y = c + 1.5; y < e; y += 2.6) for (const s of [a - 1, b + 1]) if (hash(seed(s, y), 923) < 0.5) table(s, y, seed(s, y));
    for (let s = a + 0.6; s < b; s += 1.7) if (hash(seed(s, e), 924) < 0.4) { const g = h(s, e + 2.4), p = at(s, e + 2.6); if (clear(...p, 0.3)) { box(s, e + 2.6, 1.5, 0.6, g, g + 0.55, 0x8a5f48, 0x9a6a50, { airy: true }); add({ k: "tree", x: p[0], y: p[1], b: g + 0.4, r: 0.6, h: 0.7, kind: "bush", seed: seed(s, e) }); } }
  }
  const shade = (s: number, d: number, w: number, c = 0xf4efe2) => { if (!here(s, d)) return; const g = h(s, d); box(s, d, w, w, g + 2.5, g + 2.66, c, c, { roof: Roof.HIP, slope: 0.5 }); rod(s, d, g, s, d, g + 2.5, 0.08, 0xe9e2d4); };
  for (const [s, d, w] of SHADES) { shade(s, d, w); for (const e of [-1, 1]) table(s + e * w * 0.42, d + w * 0.5, seed(s + e, d)); }
  for (let s = 787; s < 800; s += 2.3) for (const d of [-5, -2.4]) table(s, d, seed(s, d)); for (let s = 499.6; s < 508; s += 2.4) for (let d = -26; d < -10; d += 2.6) table(s, d, seed(s, d)); for (let s = 1006; s < 1011; s += 2.4) for (let d = -14; d < 0; d += 2.8) table(s, d, seed(s, d)); for (let s = 942; s < 951; s += 2.3) for (const d of [4, 6.6]) table(s, d, seed(s, d));
  if (here(117, 2)) for (const [s, d] of [[117, 2.8], [112.6, 2]]) { const p = at(s, d), g = heightAt(...p); turn(...p, [[g + 2.4, 2.3], [g + 2.6, 2.2], [g + 3.3, 0.2]], 0xe0605c); turn(...p, [[g, 0.08], [g + 2.5, 0.08]], 0xe9e2d4); }
  if (here(97, 7)) { box(97, 7, 6, 8, h(97, 7) + 2.8, h(97, 7) + 2.95, 0x5a463a, 0x6b5142); for (let k = 0; k < 5; k++) table(92 + k * 2.6, 13.6, k); }

  // ---- the beach houses and their fields --------------------------------------------------------------------------
  for (const [i, [a, b, c, e, rc]] of HOUSES.entries()) {
    const s = (a + b) / 2, d = (c + e) / 2, g = h(s, c + 1); if (!here(s, d)) continue;
    box(s, d, b - a, e - c, h(s, e) - 1, g + 3.6, 0xf0ede6, rc, { wall: b - a > 8 ? Wall.GLASS : Wall.PLAIN, floor: 3.6 }); box(s, d + 0.4, b - a + 1, e - c + 1.4, g + 3.5, g + 3.9, 0xf8f6f1, rc); clutter(a, b, c, e, g + 3.9);
    if (i === 4) for (let k = 0; k < 6; k++) box(a + 2 + k * 2.3, c + 3, 1.5, 4, g + 3.9, g + 4.05, 0x59616a, 0x4b5258, { airy: true }); if (i === 6 || i === 3) for (let x = a + 1; x < b; x += 2.2) box(x, d, 0.2, e - c, g + 3.9, g + 4.1, 0xb9bec1, 0xcfd3d3, { airy: true });
  }
  for (const [a, b, c, e, rc] of HUTS) { const s = (a + b) / 2, d = (c + e) / 2, g = h(s, d); box(s, d, b - a, e - c, g - 1, g + 2.9, 0xe9e4da, rc); box(s, d, b - a + 0.5, e - c + 0.5, g + 2.8, g + 3.05, 0xf4f1ea, rc); }
  for (const [n, a, b, c, e] of [[9, 368, 391, 34.6, 42.4], [8, 494, 511.6, 50, 56.4], [18, 648, 670, 62.4, 72], [9, 1077.6, 1099, 87, 94], [6, 370, 392, 48, 57]]) for (let k = 0; k < n; k++) { const s = a + 1.6 + hash(k, a, 925) * (b - a - 3.2), d = c + 1.4 + hash(k, a, 926) * (e - c - 2.4); if (here(s, d) && clear(...at(s, d), 1.1)) { shade(s, d, 3.1); table(s + 1.4, d + 1.7, seed(s, d)); } }
  for (const [a, b, c, e] of [[935, 943.6, 83, 88], [948.6, 954, 83, 88], [1220, 1229, 87, 94], [1234, 1241.4, 87, 94]]) { const g = h((a + b) / 2, c); box((a + b) / 2, (c + e) / 2, b - a, e - c, g + 2.7, g + 2.85, SNOW, SNOW); for (const s of [a, b]) for (const d of [c, e]) rod(s, d, h(s, d) - 0.3, s, d, g + 2.7, 0.09, WHITE); for (let s = a + 1; s < b; s += 2.4) table(s, e + 1.2, seed(s, e)); }
  for (const [a, b, c, e, step, gap, look] of CLUBS) for (let d = c, j = 0; d <= e; d += step, j++) for (let s = a + 1.6, i = 0; s < b; s += 3.7, i++) {
    if (Math.abs(s - gap) < 2 || !here(s, d) || !clear(...at(s, d), 1)) continue;
    const g = h(s, d), k = seed(s, d), pink = look === 3 && j % 5 !== 2 && j % 5 !== 4, gay = look === 4 && s > gap, bed = pink ? 0xe0928a : gay ? 0xf4e3a0 : 0xf8f6f0;
    if (look === 4 ? gay || hash(k, 927) < 0.14 : look !== 3 || j % 5 === 2 || j % 5 === 4) {
      if (look === 0 || (look === 2 && [0, 1, 2, 4, 7].includes(j))) shade(s, d, 2.3, 0xf4ecda);
      else { const p = at(s, d), tone = gay ? [0xf0c43c, 0xd8553f][(i + j) % 3 ? 0 : 1] : 0xf4eee0; turn(...p, [[g, 0.08], [g + 2.1, 0.08]], 0xe9e2d4); turn(...p, [[g + 2.1, 1.5], [g + 2.25, 1.45], [g + 2.8, 0.1]], tone); }
    }
    for (const o of [-0.8, 0.8]) box(s + o, d + 1.6, 0.66, 1.9, g, g + 0.4, 0xd9d2c4, bed);
    if (hash(k, 928) < 0.18) person(...at(s + 0.2, d + 1.4), 9900 + k % 5000);
  }
  for (const [s, d] of TOWERS) if (here(s, d)) { const g = h(s, d); for (const i of [-1, 1]) for (const j of [-1, 1]) rod(s + i, d + j, g, s + i, d + j, g + 1.8, 0.11, WHITE); box(s, d, 2.8, 3, g + 1.7, g + 1.9, WHITE, 0x9a7468); box(s, d - 0.3, 2.3, 2, g + 1.9, g + 3.9, 0xf4f4f0, 0xfafafa); box(s, d, 3, 2.9, g + 3.9, g + 4.1, 0xc8372d, 0xffffff); for (let i = 0; i < 4; i++) box(s, d + 1.8 + i * 0.5, 0.9, 0.5, g, g + 1.6 - i * 0.4, WHITE, 0xe9e4da); }
  // boats and boards by the surfing club
  for (let k = 0; k < 16; k++) { const s = 1554 + (k % 8) * 2, d = k < 8 ? 26.6 : 32.4, g = h(s, d); if (here(s, d)) { box(s, d, 1.1, 4.4, g, g + 0.7, pick([0xf4f4f0, 0xe9e4da, 0x4f9ac0], hash(k, 929)), 0xffffff); if (hash(k, 930) < 0.4) rod(s, d, g + 0.6, s, d, g + 5, 0.06, 0xd9dcdb); } }
  for (let k = 0; k < 18; k++) { const s = 1582.6 + k, g = h(s, 27); box(s, 27, 0.6, 3.4, g, g + 0.45, 0xf4f4f0, pick([0xe0533f, 0xf0c43c, 0x2f8fc0, 0xf4f4f0, 0x5aae7a, 0xf08a3c], hash(k, 931))); } for (let k = 0; k < 7; k++) box(1590.6 + k * 1.1, 60, 0.45, 8, h(1594, 60) + 2.4, h(1594, 60) + 2.55, 0xf4f1ea, 0xfafaf6, { airy: true });
  if (here(466, 63)) { for (const [s, d] of [[464, 57], [462.4, 69]]) rod(s, d, h(s, d), s, d, h(s, d) + 2.6, 0.09, DARK); for (const z of [1.5, 2, 2.5]) rod(464, 57, h(464, 57) + z, 462.4, 69, h(462, 69) + z, 0.04, 0xf4f4f0); }

  // ---- playgrounds, exercise, the skaters' corner ------------------------------------------------------------------
  const play = (s: number, d: number, c: number, e: number) => {   // towers with pitched roofs, a slide, swings, something on a spring
    if (!here(s, d)) return; const g = h(s, d);
    for (const [o, q, z] of [[0, 0, 1.5], [3.4, -0.8, 1.9]]) { for (const i of [-0.9, 0.9]) for (const j of [-0.9, 0.9]) rod(s + o + i, d + q + j, g, s + o + i, d + q + j, g + z + 1.9, 0.1, 0x7a5236); box(s + o, d + q, 2, 2, g + z - 0.14, g + z, 0x7a5236, 0xc99a68); box(s + o, d + q, 2.5, 2.5, g + z + 1.9, g + z + 2, c, c, { roof: Roof.HIP, slope: 0.7 }); }
    box(s + 1.7, d - 0.4, 1.8, 0.9, g + 1.4, g + 1.55, 0x7a5236, 0xe0b880, { airy: true }); for (let i = 0; i < 6; i++) box(s - 1.2 - i * 0.5, d, 0.6, 0.85, g, g + 1.5 - i * 0.24, e, e, { airy: true }); for (let i = 0; i < 5; i++) box(s + 3.4, d + 0.6 + i * 0.45, 0.8, 0.5, g, g + 1.8 - i * 0.34, 0x5aae4a, 0x67c45c, { airy: true });
    for (const o of [-2, 2]) rod(s + o, d + 4.6, g - 0.2, s + o, d + 4.6, g + 2.4, 0.09, 0x7a5236); rod(s - 2, d + 4.6, g + 2.4, s + 2, d + 4.6, g + 2.4, 0.08, 0x7a5236); for (const o of [-0.8, 0.8]) box(s + o, d + 4.6, 0.5, 0.35, g + 0.5, g + 0.62, 0xd9482f, 0xd9482f, { airy: true });
    for (let k = 0; k < 4; k++) person(...at(s - 3 + hash(k, s, 932) * 7, d - 2 + hash(k, s, 933) * 6), 9600 + Math.round(s) + k);
  };
  play(378, -3.4, 0xb5483a, 0xe58a3c); play(774, 14, 0xc9764a, 0xd9482f); play(914, 29.6, 0xe08a3a, 0xd9482f); play(1148, 37.6, 0xb5483a, 0xe58a3c); play(1303, 24, 0x5a7f4a, 0xe58a3c); play(1096, -13, 0xe08a3a, 0xe2703a); play(210, 18, 0x7a5a44, 0xd9482f);
  if (here(1136, 9)) { const g = h(...(PAD as [number, number])); box(1135, 3.6, 1.4, 0.5, g, g + 0.5, 0x59616a, 0x7d8386); }
  for (const [s, d] of [[1301, 40], [1305, 47], [1303, 52], [632, 6], [637, 12]]) if (here(s, d)) { const g = h(s, d); for (const o of [-1, 1]) rod(s + o, d, g, s + o, d, g + 2.2, 0.08, 0x2f6fae); rod(s - 1, d, g + 2.2, s + 1, d, g + 2.2, 0.07, 0x2f6fae); box(s, d + 1.6, 1.6, 0.5, g, g + 0.5, 0x59616a, 0x7d8386); }
  for (const s of [48, 64]) for (let k = 0; k < 5; k++) box(s + (s < 56 ? k : -k) * 0.6, 14, 0.62, 4, h(s, 14), h(s, 14) + 1.6 - k * 0.32, 0xcfcabf, 0xe9e6de); for (const [s, d] of [[53, 12], [57, 16], [60, 11]]) box(s, d, 2.6, 0.7, h(s, d), h(s, d) + 0.4, 0xcfcabf, 0xe9e6de);
  // jets in the long basin
  for (let k = 0; k < 12; k++) { const s = 1086 + k * 1.45, d = -19.2 - k * 0.25, g = h(s, d); if (here(s, d)) add({ k: "limb", from: [...at(s, d), g], to: [...at(s, d), g + 1.1 + hash(k, 934) * 0.4], r0: 0.1, r1: 0.17, c: 0xeefafc, airy: true, dark: true }); }

  // ---- the field where stages go up, by the tennis courts ----------------------------------------------------------
  if (here(1066, 28)) {
    const S = 1069, D = 27, g = h(S - 5, D - 9), t = g + 1.5, W = 20, NIGHT = 0x23283a;   // the festival's main stage: navy roof on black towers, a wall of light, loudspeakers hung on both sides
    box(S, D, 11, W, g - 2, t, 0x1f2226, 0x2d3136); for (const e of [-1, 1]) { box(S - 1, D + e * (W / 2 + 2.6), 7, 5, g - 2, t, 0x1f2226, 0x2d3136); for (const o of [-5, 5]) { box(S + o, D + e * (W / 2), 0.9, 0.9, t, t + 9, 0x59616a, 0x7d8386); for (let z = 0.6; z < 9; z += 1.2) box(S + o, D + e * (W / 2), 1.05, 1.05, t + z, t + z + 0.16, 0x2d3136, 0x2d3136, { airy: true }); } for (let k = 0; k < 5; k++) box(S - 3 + k * 0.12, D + e * (W / 2 - 1.2), 0.9, 1.4, t + 3 + k * 0.9, t + 3.8 + k * 0.9, 0x16181b, 0x2d3136); }
    box(S + 4.6, D, 0.4, W - 3, t + 0.6, t + 7.2, 0x2f7fe0, 0x2d3136, { bright: true, airy: true }); for (let k = 0; k < 7; k++) box(S + 4.3, D - 7.4 + k * 2.4, 0.2, 1.3, t + 1.6 + hash(k, 935) * 2, t + 3.4 + hash(k, 936) * 3, pick([0x67c8f0, 0xf4f4f0, 0xb05ae0, 0x3fd0c0], hash(k, 937)), 0xffffff, { bright: true, airy: true });
    box(S - 6.6, D, 4.4, W - 1, t - 0.2, t + 0.05, 0x1f2226, 0x4a3f8f, { airy: true }); for (let k = 0; k < 9; k++) box(S - 6 + (k % 3), D - 8 + k * 2, 1.3, 1.1, t + 0.05, t + 0.09, 0x8a5ae0, [0x67c8f0, 0xb05ae0, 0xf08ac0][k % 3], { airy: true });
    for (const e of [-1, 1]) { box(S - 4.8, D + e * (W / 2 + 2.6), 0.4, 4.8, t + 0.8, t + 6.6, 0x2f7fe0, 0x2d3136, { bright: true, airy: true }); box(S - 5.05, D + e * (W / 2 + 2.6), 0.1, 2, t + 1, t + 5.6, 0xf0b0d0, 0xf0b0d0, { bright: true, airy: true }); box(S - 5.05, D + e * (W / 2 + 2.6) + 1.5, 0.1, 0.8, t + 2, t + 4.4, 0x67c8f0, 0x67c8f0, { bright: true, airy: true }); }
    box(S + 2, D, 8.4, W + 1.6, t + 9, t + 9.5, NIGHT, 0x2f3650); box(S - 2.4, D, 0.4, W + 1.6, t + 7.6, t + 9.8, 0x2b3a78, 0x3a4a90, { bright: true }); for (let k = 0; k < 11; k++) box(S - 2.65, D - 6 + k * 1.2, 0.12, k === 4 ? 0.3 : 0.8, t + 8.4, t + 9.1, 0xf4f4f0, 0xffffff, { bright: true, airy: true }); for (let k = 0; k < 8; k++) box(S - 1.4, D - 8 + k * 2.3, 0.4, 0.4, t + 8.2, t + 8.7, 0xf0e08a, 0xf0e08a, { airy: true });
    for (let d = D - 14; d < D + 14; d += 2) box(S - 11, d, 0.12, 1.9, h(S - 11, d), h(S - 11, d) + 1.1, 0x9aa3a6, 0xcfd3d3, { airy: true }); box(S - 32, D, 4.4, 4.4, h(S - 32, D) + 3, h(S - 32, D) + 3.2, 0x2d3136, 0xf4f4f0, { roof: Roof.HIP, slope: 0.5 }); box(S - 32, D, 3.4, 3.4, h(S - 32, D), h(S - 32, D) + 1.2, 0x2d3136, 0x4b5258);
    for (let k = 0; k < 90; k++) { const s = S - 13 - hash(k, 938) ** 1.5 * 24, d = D - 13 + hash(k, 939) * 26; if (clear(...at(s, d), 0.5)) person(...at(s, d), 12000 + k); } for (let k = 0; k < 4; k++) person(...at(S - 2, D - 3 + k * 2), 12200 + k);
  }

  // ---- the stone theatre --------------------------------------------------------------------------------
  if (here(STONES[0], STONES[1])) {
    const [cs, cd, r] = STONES, g = h(cs, cd), e: P = [0.743, -0.669], n: P = [0.669, 0.743];   // steps lie across the half towards the sea
    for (let k = 0; k < 12; k++) { const o = 1.4 + k * 1.08, half = Math.sqrt(Math.max(0.5, (r - 0.8) ** 2 - o * o)), q = ([[-half, o - 0.5], [half, o - 0.5], [half, o + 0.6], [-half, o + 0.6]] as P[]).map(([a, b]): Row => [cs + e[0] * a + n[0] * b, cd + e[1] * a + n[1] * b]); prism(lay(q), g - 2, g + 0.22 + k * 0.24, flat({ wc: 0x5f5852, rc: k & 1 ? 0x6f6761 : 0x827972 })); }
    const [cx, cy] = at(cs, cd); for (let k = 0; k < 40; k++) { const p = disc(cx, cy, r + 0.7, 40), q = disc(cx, cy, r, 40), j = (k + 1) % 40; prism(ccw([p[k], p[j], q[j], q[k]]), g - 2, Math.max(g + 0.5, Math.min(g + 3.4, heightAt(...p[k]) + 0.3)), flat({ wc: 0xcfc6b4, rc: 0xe6dfd0, airy: true })); }
  }

  // ---- cars ----------------------------------------------------------------------------------------------------------
  for (const [a, c, b, e] of PARKED) { const l = Math.hypot(b - a, e - c), n = Math.round(l / 2.65); for (let k = 0; k < n; k++) { const s = a + ((b - a) * (k + 0.5)) / n, d = c + ((e - c) * (k + 0.5)) / n, q = seed(s, d), [x, y] = way(s), f = (b - a) / l, m = (e - c) / l; if (!here(s, d) || hash(q, 940) > 0.86) continue; const t: P = [y * f - x * m * -1, -x * f - y * m * -1], v = hash(q, 941) < 0.5 ? 1 : -1; car(...at(s, d), [t[0] * v, t[1] * v], q); } }
  for (const [k, [s, d, a]] of ([[23, -66, 1.2], [29.6, -64, 1.2], [34, -59.6, 1.4], [38, -58.4, 1.4], [42, -57.4, 1.4], [45, -56.6, 1.4], [23.6, -55, 1], [27, -54, 1]] as Row[]).entries()) if (here(s, d)) { const [x, y] = way(s); car(...at(s, d), [x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a)], 300 + k); }
  for (const [k, [s, d]] of [[10.6, -61], [10, -57.4], [12, -53.8], [14.6, -52.4]].entries()) if (here(s, d)) { const [x, y] = way(s); car(...at(s, d), [x * 0.5 + y * 0.86, y * 0.5 - x * 0.86], 330 + k, 0xf2c230); } if (here(18, -61)) { const g = h(18, -61); box(18, -61.6, 4, 3.4, g, g + 2.7, 0xd9783a, 0xe08a4a); box(18, -61, 8.6, 7.6, g + 3, g + 3.2, SNOW, SNOW); }
  for (let k = 0; k < 170; k++) { const s = 392 + hash(k, 942) * 660, d = -94 + hash(k, 943) * 46, p = at(s, d); if (!here(s, d) || d > along(FRONT, s) - 25 || [[0, 0], [3.4, 0], [-3.4, 0], [0, 3.4], [0, -3.4]].some(([i, j]) => classAt(p[0] + i, p[1] + j) !== C.WOODS) || !clear(...p, 2)) continue; const a = hash(k, 944) < 0.8 ? 1.571 : 0.4, [x, y] = way(s); car(...p, [x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a)], 600 + k); }   // wherever the pines leave room
  // the hotel's garden: a white hall, parasols round the pool, tables, rocks with water between them
  if (here(281, -80)) { const g = h(281, -72); box(281, -92, 23.6, 50, g - 3, g + 5.4, 0xf0ede6, 0xe6dccb); box(281, -92, 24.6, 51, g + 5.4, g + 5.8, 0xf8f6f1, 0xe6dccb); box(308.6, -51, 15, 5.4, h(308, -51) + 2.8, h(308, -51) + 3, SNOW, SNOW); box(312, -70, 1, 9, h(312, -70), h(312, -70) + 1.6, 0xf0c43c, 0xe0533f, { airy: true }); }
  for (let s = 223; s < 268; s += 5.6) for (const d of [-74.4, -70.6]) { if (!here(s, d)) continue; shade(s, d, 2.6); for (const o of [-1, 1]) box(s + o * 1.1, d + 1.7, 0.7, 1.9, h(s, d), h(s, d) + 0.4, 0xd9d2c4, 0xf8f6f0); } for (const s of [255, 258, 261, 264]) shade(s, -64.4, 2.7);
  for (const [s, d, l, w] of [[285, -58, 3.6, 6], [269, -51.6, 6, 2.6], [246, -51.6, 2.4, 2.4], [262, -51.4, 2.2, 2.4]]) box(s, d, l, w, h(s, d) - 0.4, h(s, d) + 2.6, 0xf0ede6, 0xf8f6f1);
  for (let k = 0; k < 30; k++) { const [s0, d0, l, w] = [[206, -66, 8, 5], [233, -60, 7, 6], [138, -67, 8, 5], [147, -58, 5, 4]][k % 4], s = s0 + (hash(k, 960) - 0.5) * 2 * l * 0.8, d = d0 + (hash(k, 961) - 0.5) * 2 * w * 0.8, g = h(s, d), r = 1 + hash(k, 962) * 1.3; if (here(s, d)) turn(...at(s, d), [[g - 0.4, r], [g + r * 0.7, r * 0.8], [g + r * 1.1, r * 0.3]], pick([0xc3b08e, 0xb09c7c, 0xd3c4a4], hash(k, 963))); }

  // ---- trees, hedges, lamps, benches ----------------------------------------------------------------------------------
  const green = new Set<number>([C.LAWN, C.WOODS, C.LOOSE, C.BARK, C.BEDS, C.KORDON]), paved = (s: number, d: number) => s > 1300 || d > along(FRONT, s) + 7;   // trees stand on the paving too, but not in the arcade
  // the row along the shops' landward side
  for (let s = 199; s < 292; s += 5.8) { const p = at(s, -12); if (here(s, -12) && clear(...p, 0.5)) add({ k: "tree", x: p[0], y: p[1], b: heightAt(...p), r: 1.9, h: 4.6, kind: "leaf", seed: Math.round(s) }); }
  const tree = (s: number, d: number, r: number, kind: "leaf" | "pine" | "bush", k: number) => { const p = at(s, d); add({ k: "tree", x: p[0], y: p[1], b: heightAt(...p), r, h: kind === "bush" ? 0.9 : 2.6 + r * 1.15, kind, seed: k }); };
  const palm = (s: number, d: number, k: number) => { const p = at(s, d); add({ k: "palm", x: p[0], y: p[1], b: heightAt(...p), h: 6.4 + hash(k, 945) * 4, r: 2.4, seed: k }); };
  const planted: P[] = [];
  for (const [s, d, r] of FOUND) {
    const p = at(s, d), k = seed(s, d); if (!here(s, d) || !inside(ZONE, ...p) || !(green.has(classAt(...p)) || (classAt(...p) === C.OLBIA && paved(s, d) && clear(...p, 1.4))) || !clear(...p, 0.7)) continue;
    planted.push([s, d]); if (palmy(s, d) ? hash(k, 946) < 0.5 : hash(k, 946) < 0.08 && d > -10) palm(s, d, k); else tree(s, d, r, d < -42 || hash(k, 947) < 0.16 ? "pine" : "leaf", k);
  }
  for (let s = 388; s < 1074; s += 5.6) for (let d = -95; d < -43; d += 5.6) { const k = seed(s, d), a = s + (hash(k, 948) - 0.5) * 3.6, c = d + (hash(k, 949) - 0.5) * 3.6, p = at(a, c); if (here(a, c) && hash(k, 950) < 0.72 && classAt(...p) === C.WOODS && clear(...p, 1.2) && planted.every(q => Math.hypot(q[0] - a, q[1] - c) > 3.4)) tree(a, c, 2.1 + hash(k, 951) * 1.2, "pine", k); }   // pines the camera sees only as grey
  for (const l of [[[40, 26.4], [251, 26.4]], [[48, 32.4], [251, 33.4]]] as Row[][]) for (let s = l[0][0], k = 0; s < l[1][0]; s += 5.4, k++) { const d = l[0][1] + ((l[1][1] - l[0][1]) * (s - l[0][0])) / (l[1][0] - l[0][0]), p = at(s, d); if (here(s, d) && clear(...p, 0.6)) tree(s, d, 1.35 + hash(k, 952) * 0.5, "leaf", k + 700); }
  for (let k = 0; k < 7; k++) palm(1137.4 + Math.cos(k * 0.9) * 5.4, -51 + Math.sin(k * 0.9) * 5.4, 800 + k); for (let s = 334; s < 372; s += 6) for (const d of [-44.6, -9]) if (here(s, d) && clear(...at(s, d), 0.7)) palm(s, d, 820 + s);
  const hedge = (a: number, c: number, b: number, e: number) => { const n = Math.round(Math.hypot(b - a, e - c) / 2.6); for (let k = 0; k < n; k++) { const s = a + ((b - a) * (k + 0.5)) / n, d = c + ((e - c) * (k + 0.5)) / n, p = at(s, d); if (!here(s, d) || !clear(...p, 0.4) || !green.has(classAt(...p))) continue; const g = heightAt(...p); box(s, d, 2.7, 0.8, g, g + 0.75, 0x3c6e2a, [0x4f8a36, 0x5b9a3d, 0x47802f][k % 3]); } };
  for (const [a, c, b, e] of [[44, 4.2, 102, 4.2], [158, 4.2, 236, 1.6], [242, 1.6, 296, 1.8], [1106, -38.6, 1160, -26.6], [1162, -26.2, 1344, 1.6], [1110, -31.6, 1160, -20.4], [1200, -17, 1340, 4.2], [60, -27, 98, -27], [158, -27, 233, -27], [246, -27, 285, -27], [48, -48.4, 286, -48.4]]) hedge(a, c, b, e);
  const walkAt = (s: number) => along(CYCLE, s) + 5.4;
  for (let s = 60; s < 1340; s += 24) { const p = at(s, walkAt(s)); if (here(s, walkAt(s)) && clear(...p, 0.4)) add({ k: "lamp", x: p[0], y: p[1], b: heightAt(...p), h: 5, warm: true }); } for (let s = 1100; s < 1540; s += 26) { const d = s < 1345 ? along(UPPER, s) + 9 : 8, p = at(s, d); if (here(s, d) && clear(...p, 0.4)) add({ k: "lamp", x: p[0], y: p[1], b: heightAt(...p), h: 5, warm: true }); } for (let s = 70; s < 290; s += 30) { const p = at(s, -26.6); if (here(s, -26.6)) add({ k: "lamp", x: p[0], y: p[1], b: heightAt(...p), h: 7, warm: true }); }
  for (let s = 72; s < 1330; s += 17) { const d = walkAt(s) + 0.2, g = h(s, d); if (clear(...at(s, d), 0.8)) box(s, d, 2.2, 0.6, g, g + 0.48, 0x4b4038, 0x8a6a50); } for (let s = 62; s < 250; s += 11) { const g = h(s, 29); if (clear(...at(s, 29.4), 0.8)) box(s, 29.4, 2.4, 0.7, g, g + 0.5, 0x4f352c, 0x8a5f48); }
  // low walls and steps where the southern promenade meets the pebbles
  for (const [a, b, d] of [[34, 56, 33.6], [57, 104, 34.4], [104, 150, 33.6], [150, 196, 36], [205, 212, 37], [218, 224, 37], [232, 251, 36.6]]) for (let s = a; s < b; s += 4) { const l = Math.min(4, b - s), g = h(s, d - 2); box(s + l / 2, d, l + 0.06, 0.6, g - 2.4, g + 0.25, 0xcfc6b4, 0xefe8da, { airy: true }); if (d < 35) box(s + l / 2, d + 1, l + 0.06, 1.3, g - 2.6, g - 0.35, 0xcfc6b4, 0xe3dccd, { airy: true }); }
  if (here(300, 40)) for (let k = 0; k < 3; k++) box(551.6, 62.6 + k * 0.8, 7, 0.8, h(551, 66) - 1, h(551, 61) - 0.2 - k * 0.25, 0xcfc6b4, 0xe3dccd);

  // people: walkers and riders, more of them where the cafés are
  for (let s = 46; s < 1340; s += 5) { const k = Math.round(s * 7), d = along(CYCLE, s); if (hash(k, 953) < 0.42) person(...at(s + hash(k, 954) * 3, d + 1.9 + hash(k, 955) * 2.4), 13000 + k); if (hash(k, 956) < 0.1 && here(s, d)) { const g = h(s, d + 0.6); box(s, d + 0.6, 1.5, 0.12, g + 0.25, g + 0.8, 0x2d3238, 0x2d3238, { airy: true }); person(...at(s, d + 0.6), 14000 + k); } }
  for (let k = 0; k < 420; k++) { const s = 60 + hash(k, 957) * 1360, d = -8 + hash(k, 958) * 90, p = at(s, d), c = here(s, d) ? classAt(...p) : -1; if ((c === C.OLBIA || (c === C.LAWN && hash(k, 959) < 0.4)) && clear(...p, 0.6)) person(...p, 15000 + k); }
}
