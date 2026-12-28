// Güllük Caddesi, on the maps Anafartalar Caddesi: from Konyaaltı Caddesi above the old town up to Vatan Bulvarı, eighteen hundred metres
// measured on satellite images straightened along the road and checked with Street View (2024). `s` runs inland from the sea's end; `d` is how far
// to the left of it: cars drive back down to the sea on the positive side, and the houses there turn their backs on the viewer.
import type { Wide } from "./bulvar.ts";
import { at1, blocks, flats, furnishing, type Home, laying, lanesOf, nearby, type Row, type Shop, soft, tarmac } from "./cadde.ts";
import { type Hand, inKit, plain } from "./dumlupinar.ts";
import { along, follow, steps } from "./follow.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, disc, hash } from "./grid.ts";
import { C, type Known, Roof, Wall } from "./shapes.ts";
import { measured } from "./measured.ts";

const HERE = GX < -500 && GX + SPAN_X > -2200 && GY < 960 && GY + SPAN_Y > -240;
const AXIS: P[] = [[-587, -147], [-590.8, -143.7], [-611.8, -130.2], [-644.5, -107.2], [-715.9, -61.1], [-766, -28.1], [-903, 63.9], [-915.6, 72], [-949.8, 92.8], [-962.3, 101.1], [-1006.8, 133.4], [-1046.8, 163.4], [-1059.2, 171.8], [-1126.6, 214.9], [-1199.2, 268], [-1251.9, 306.1], [-1284.8, 328.9], [-1342.9, 368], [-1486.7, 467.6], [-1511.2, 485], [-1544.5, 507.1], [-1590, 538.1], [-1694.1, 607.3], [-1898.6, 742.2], [-1968.5, 790.5], [-2018.1, 824.3], [-2030.3, 833], [-2042.1, 842.3], [-2079.8, 875.1]];
export const gulluk = follow(steps(AXIS), 90);
/** OpenStreetMap's ways: down to the sea, and up from it. */
const DOWN = new Set([1060501815, 1345965373, 1345965376, 1345965379, 91740129]), UP = new Set([1060501816, 1060501818, 1390903483, 1345965378, 1565320441, 1345965375, 436114889]);
export const isGulluk = (id: number) => DOWN.has(id) || UP.has(id);

/** [s, outer kerb of the way down, its inner edge, inner edge of the way up, its outer kerb]. Where the inner edges lie a hand apart there is only a line. */
const ROAD: Row[] = [
  [14, 11.2, 4.4, -1.2, -9.2], [20, 11.2, 4.5, -1.3, -7.6], [30, 11, 4.4, -1.1, -7.3], [40, 10.4, 4.2, -0.2, -6.6], [50, 9.9, 3.9, 0.7, -5.9], [60, 9.1, 3.2, 1.6, -5], [66, 8.9, 2.6, 2.3, -4.7], [75, 8.7, 2.5, 2.3, -4.4], [88, 8.4, 2.5, 2.3, -4], [110, 8.3, 2.5, 2.3, -3.3], [140, 8.2, 2.4, 2.2, -3.1], [190, 8.1, 2.4, 2.2, -3.2], [258, 7.9, 2.4, 2.2, -3.3], [300, 7.5, 2.4, 2.2, -3.4],
  [340, 7.2, 2.1, 1.9, -4], [360, 7.1, 1.8, 1.6, -4.6], [390, 6.9, 1.2, 1, -5], [425, 6.5, -0.7, -0.9, -5.8], [455, 5.9, -1.1, -1.3, -7], [470, 5.2, -1.3, -1.5, -7.2], [490, 4.6, -1.5, -1.7, -7.3], [520, 5.4, -0.6, -0.8, -6.2], [550, 5.7, -0.9, -1.1, -6.5], [580, 4.9, -1.5, -1.7, -7.6], [600, 4.3, -2, -2.7, -8.8], [612, 5.2, -1.8, -2.8, -9.8], [624, 5.6, -2.4, -3.6, -11.2], [636, 5.6, -4, -5, -12.5],
  [669, 6, -0.2, -4, -9], [688, 6.2, -0.4, -3.8, -7.6], [715, 6.2, -0.4, -3.4, -7.2], [730, 6.3, 0.7, -0.8, -6.4], [770, 6.8, 0.5, -0.9, -6.2], [777, 6.2, 0.6, 0.4, -6.4], [800, 6.6, 0.6, 0.4, -6.4], [830, 6.5, 0.6, 0.4, -6], [860, 6.6, 0.3, 0.1, -6.1], [900, 6.5, 0.2, 0, -6.2], [940, 6.2, 0, -0.2, -6.1], [980, 5.9, -0.7, -0.9, -5.8], [1010, 5.8, -0.7, -0.9, -5.6], [1040, 6, -0.6, -0.8, -5.6], [1068, 6.5, -0.1, -0.3, -5.9], [1074, 6.6, 0.5, -0.9, -6.1], [1096, 7, 0.9, -0.3, -9],
  [1122, 8, 2.4, 0.9, -7.2], [1132, 7.5, 2, 0.6, -6.8], [1145, 6.7, 1.2, -0.2, -6.4], [1158, 6.2, 0.2, -1, -6.2], [1166, 5.9, -0.1, -0.3, -6.2], [1200, 5.6, -0.2, -0.4, -6.3], [1230, 5.3, -0.3, -0.5, -6.1], [1260, 5, -0.4, -0.6, -6.1], [1285, 4.4, -1.1, -1.3, -6.3], [1300, 4.6, -1.3, -1.5, -6.4], [1340, 3.7, -1.6, -1.8, -6.8], [1365, 3.3, -1.8, -2, -7.8], [1390, 3.3, -2.3, -2.5, -7.6], [1400, 3.4, -2.2, -3.1, -7.8], [1430, 3.6, -2.5, -3.5, -9.2], [1446, 3.2, -3.1, -4.1, -9.6], [1478, 1.8, -3.4, -4.4, -9.2], [1484, 1.6, -3.9, -4.1, -9.1],
  [1515, 0.9, -4.2, -4.4, -9.3], [1545, 0.4, -4.5, -4.7, -10.4], [1565, 0.3, -5.1, -5.3, -11.4], [1590, 0.3, -5.2, -5.4, -11.6], [1650, -0.4, -5.2, -5.4, -11.7], [1680, -0.7, -5.2, -5.4, -11], [1715, -0.6, -5, -5.2, -10.2], [1725, -0.6, -4.5, -4.7, -10.8], [1750, -0.4, -4.2, -4.4, -11.6], [1765, 0.4, -3, -3.2, -9.4], [1785, 1.9, -1.8, -2, -9], [1793, 3.2, -0.3, -1.2, -8.8], [1806, 6.6, 1.4, 0.2, -7.2], [1820, 9, 2.7, 1.3, -6.4], [1833, 11, 2.4, 1, -7],
];
const FIRST = ROAD[0][0], LONG = ROAD.at(-1)![0];
const eo = (s: number) => along(ROAD, s, 1), ei = (s: number) => along(ROAD, s, 2), wi = (s: number) => along(ROAD, s, 3), wo = (s: number) => along(ROAD, s, 4);
/** Where the lanes run on through a crossing: with 100. Yıl Bulvarı and with Tonguç Caddesi. */
const CROSSING: P[] = [[634, 669], [1097, 1122]], within = (s: number) => CROSSING.some(([a, b]) => s > a && s < b);
/** What divides the two ways: [from, to, planted with]. Everywhere else it is a white line. */
const MEDIANS: Row[] = [[16.6, 64, 0], [602, 636, 1], [670, 727, 2], [727, 774, 1], [1073, 1096, 1], [1124, 1159, 1], [1395, 1429, 1], [1447, 1480, 1], [1792, 1833, 1]];
/** Bays beside the lanes: [from, to, side, how far they reach, how: 0 red for buses, 1 for cars along the kerb, 2 for taxis]. */
const BAYS: Row[] = [[76, 103, 1, 11.2, 2], [231, 258, 1, 10.3, 0], [494, 508, 1, 7.4, 0], [833, 851, 1, 8.4, 0], [1226, 1262, 1, 7.7, 1], [1504, 1524, 1, 3.6, 0], [1700, 1722, 1, 1.8, 1], [1732, 1757, 1, 2, 1], [1766, 1784, 1, 3.8, 1], [262, 285, -1, -6, 0], [467, 491, -1, -9.7, 1], [784, 806, -1, -8.7, 0], [1213, 1243, -1, -8.8, 0], [1512, 1541, -1, -11.9, 0]];
/** How far the pavements reach, to the houses or the gardens: on the side of the way down, and on the other. */
const DOWNSIDE = at1([[14, 21], [60, 19], [100, 19.4], [146, 19], [156, 17], [250, 16.4], [290, 17.6], [320, 16.4], [356, 14.4], [390, 12.4], [416, 11.4], [454, 11.4], [500, 13], [560, 11], [600, 12], [636, 12.4], [669, 10.6], [800, 10.6], [815, 11.4], [900, 12.4], [940, 13.2], [1040, 13.2], [1096, 12.6], [1122, 14.2], [1170, 13.4], [1244, 13.4], [1290, 11.4], [1308, 10.4], [1400, 9.6], [1450, 8.6], [1540, 8], [1600, 7.4], [1690, 7.4], [1720, 7.6], [1770, 6.6], [1800, 12], [1833, 15]]);
const UPSIDE = at1([[8, -14.4], [95, -14.4], [110, -16.6], [165, -14.6], [245, -14], [320, -14.4], [430, -13.4], [450, -15.4], [500, -15.4], [530, -13], [566, -13], [630, -18], [664, -17.6], [700, -17], [724, -15.6], [740, -11.4], [816, -11.4], [866, -20.6], [912, -20.6], [945, -14], [1000, -12.4], [1095, -14], [1122, -14.4], [1175, -12.8], [1250, -14], [1340, -12.4], [1352, -22.8], [1384, -22.8], [1396, -13], [1560, -15.4], [1690, -15.4], [1760, -13.6], [1800, -13]]);
/** To this point the pavements are of the new pale and dark stone, beyond it of red brick. */
const NEW = 634;

// ---- houses ----------------------------------------------------------------------------------------------------------------
const WHITE = 0xf5f3ed, SKY = 0x7fb0e0, CREAM = 0xeadfca, SAND = 0xe3cba4, PEACH = 0xe8c39c, RUST = 0xb8644a, PALE = 0xdfe0dc, SLATE = 0x4f5b69;
/** On the side whose fronts are turned away houses are drawn no taller than this, or they would hide the road. */
const LOW = 5, low = (floors: number, wc: number, accent: number, o: Partial<Known> = {}) => flats(Math.min(LOW, floors), wc, accent, o);
const LOOKS: Record<number, Known> = {
  // the way down, from the sea
  1345821168: low(8, WHITE, SKY), 1345821167: low(6, WHITE, SKY), 657506688: { floors: 5, wall: Wall.CURTAIN, wc: 0x42516c, rc: 0xcfc9be, roof: Roof.FLAT, floor: 3.4 }, 657506687: { floors: 5, wall: Wall.GLASS, wc: 0xeef0ee, rc: 0xc9cdcf, roof: Roof.SOLAR, floor: 3.05 }, 657506693: low(8, WHITE, SKY), 657506692: low(8, WHITE, SKY), 657506690: low(8, WHITE, SKY), 657506691: { floors: 5, wall: Wall.CURTAIN, wc: 0x3f78b8, rc: 0xcfd6d8, roof: Roof.FLAT, floor: 3.2 }, 657506694: low(8, WHITE, SKY),
  675624635: low(8, WHITE, SKY), 675624633: low(8, WHITE, SKY), 675624692: low(8, WHITE, SKY), 675624691: low(8, WHITE, SKY), 675624694: low(8, WHITE, SKY), 675624697: low(8, WHITE, SKY), 675624699: low(8, WHITE, SKY), 668450931: low(8, WHITE, SKY), 543962243: low(8, 0xd8c8b0, 0xa98f72), 675624703: low(8, WHITE, SKY), 630751161: low(10, 0x8f7c6d, 0x5d5048), 630751162: low(8, CREAM, 0xb98f5a), 675624709: { floors: 2, wall: Wall.RIBBON, wc: CREAM, rc: 0xa9aaa4, roof: Roof.METAL, floor: 3.4 },
  543545305: low(8, WHITE, SKY), 543545307: low(8, 0xefe9dd, SKY), 543962238: low(8, WHITE, 0x9fb4c4), 692978642: low(7, CREAM, RUST), 692978643: low(7, 0xefe9dd, RUST), 354693225: low(5, CREAM, 0xc98a5a, { roof: Roof.HIP, rc: 0xc4704c, slope: 0.3 }), 354693749: low(5, 0xe9e2d4, 0xb98a5e, { roof: Roof.HIP, rc: 0xb9684a, slope: 0.3 }), 692978645: low(8, WHITE, 0x9fb4c4), 692978648: low(8, 0xe9e8e2, 0xa9b0b4), 692978647: low(8, 0xe9e8e2, 0xa9b0b4), 630751166: low(8, WHITE, 0xb9b2a4), 692978646: low(8, WHITE, 0xb9b2a4), 354693550: low(8, SAND, 0xc49a68), 354693491: low(8, SAND, 0xc49a68),
  354693561: low(8, PEACH, 0xb98a5e), 354693741: low(8, 0xbcc8d0, 0x7f95a6), 354693215: low(8, WHITE, 0x8fb0cc), 354693278: low(9, 0xeef1f2, 0x9fb4c4), 354693733: low(6, WHITE, 0x7f9fbc), 354693322: low(9, CREAM, 0xc4684c), 354693253: low(8, PALE, 0xaeb2b6), 354693769: { floors: 5, wall: Wall.RIBBON, wc: 0xf4f4f0, rc: 0xe3e6e6, roof: Roof.SOLAR, floor: 3.1 }, 354693693: low(9, PALE, 0x8d8f92), 368286657: low(9, 0xe9bcae, 0xc98a7c), 354693226: low(9, 0xe9dcd8, 0xb59aa8), 354693750: low(9, 0x938a8e, 0xe9e6e0), 354693685: low(9, 0xa6b8a2, 0xa8564a), 354693137: low(9, 0xdcd3c7, 0xb9a58c), 354693013: low(9, 0xe9bd72, 0xb5553f), 354693288: low(8, 0xf1f2f0, 0x6f7f95), 354693504: low(8, SAND, 0xcf9f62), 354693328: low(8, 0xe9d3ca, 0xb8776a), 354692613: low(6, CREAM, 0xb8776a),
  368398147: low(8, 0xf2f1ea, 0xb9bf8f), 368398148: low(8, 0xe6e7e4, 0xc98f86), 368288860: low(8, 0xf0ca9f, 0xd98a3f), 368398149: low(8, 0xe6aca1, 0xc9b9a6), 368398150: low(8, WHITE, SLATE), 368398151: low(8, 0xecd9b8, 0xc99a62), 368398152: low(8, WHITE, 0x9fb4c4),
  // the way up: the fronts one sees
  630748498: flats(9, WHITE, SKY, { floor: 3.2 }), 630748496: flats(8, WHITE, SKY), 668450854: { floors: 8, wall: Wall.CUBES, wc: 0xe6e5df, rc: 0xd3d0c8, roof: Roof.FLAT, floor: 3.2 }, 668450853: flats(8, WHITE, SKY), 663465460: flats(8, WHITE, SKY), 663465459: flats(8, 0xf8f6f1, SKY), 663465457: flats(8, WHITE, SKY), 657506698: flats(8, WHITE, 0x4a7fc8), 543962244: flats(8, 0xf6f1e8, SKY), 657506697: flats(8, WHITE, SKY), 1335369705: flats(8, 0xf0ece2, 0x4f86b8),
  647457103: flats(8, CREAM, RUST), 647457105: flats(8, 0xcddbd6, 0x7f8f94), 647457104: flats(8, WHITE, SKY), 354693573: flats(9, 0xefe4da, 0xc4553f), 354693136: flats(9, WHITE, 0xd9a583), 908202: { floors: 1, wall: Wall.GLASS, wc: 0xd9dcdb, rc: 0xc9cdcf, roof: Roof.METAL, floor: 4.6 }, 908198: { floors: 2, wall: Wall.SCHOOL, wc: 0xf0e6d2, rc: 0xb8705a, roof: Roof.HIP, slope: 0.4, floor: 3.4 },
  543962236: { floors: 10, wall: Wall.RIBBON, wc: 0xf4f2ec, rc: 0xd9d4c8, roof: Roof.FLAT, floor: 3.05 }, 354693347: { floors: 3, wall: Wall.SCHOOL, wc: 0xd9826c, rc: 0xc4785a, roof: Roof.HIP, slope: 0.36, floor: 3.5 }, 354693186: flats(6, 0xe6bd8c, 0xc98f5c), 354693633: flats(5, 0xe9e2bc, 0xc9bd84), 354693068: flats(6, 0xe0b8a8, 0xb98474), 431829501: { floors: 3, wall: Wall.SCHOOL, wc: 0xf2f1ec, rc: 0x9a938c, roof: Roof.HIP, slope: 0.26, floor: 3.4 }, 431829518: { floors: 5, wall: Wall.BANDS, wc: 0xe3a598, rc: 0x8fa79a, roof: Roof.METAL, floor: 3.5 }, 431829510: { floors: 2, wall: Wall.SCHOOL, wc: 0xf0ece2, rc: 0x9d9288, roof: Roof.HIP, slope: 0.24, floor: 3.4 }, 907831: { floors: 2, wall: Wall.SCHOOL, wc: 0xf6f4ee, rc: 0xb9604a, roof: Roof.HIP, slope: 0.4, floor: 3.2 },
};
const FIRST_ID = 20_000_020_000;
/** Blocks the map lacks: [from, to, front, back, storeys, walls, second colour, how the back leans]. */
const BLOCKS: Row[] = [
  [197.6, 202.6, 17, 31, 5, WHITE, SKY], [288.6, 303, 17.6, 36, 7, 0x3c444d, 0x596572], [304, 313.4, 17.6, 33, 4, WHITE, SKY], [316, 330, 17, 35, 6, 0x4f93cf, 0x3f7fb8], [331, 341, 16.6, 35, 8, 0xdcb6a4, 0xb0806f], [342, 354, 16, 34, 8, WHITE, SKY], [402, 413, 13.4, 30, 6, WHITE, SKY], [1251, 1268, 13.6, 33, 3, WHITE, 0x8f2f3a], [1423, 1429, 11, 32, 6, CREAM, RUST],
  [324, 338.6, -14.6, -35, 9, 0x3a4552, 0x59636c], [339.6, 346, -14.4, -34, 8, WHITE, SKY], [346.6, 365, -14, -36, 8, WHITE, SKY], [365.6, 380, -13.6, -37, 8, 0xf6f0e6, 0x8fb4d8], [498, 516, -15.4, -40, 8, WHITE, SKY], [537, 557, -13, -38, 8, 0xf0ede5, SKY], [569, 594, -13.4, -45, 8, 0xe0e0da, 0x9fb0bc], [596, 608, -14.6, -44, 7, WHITE, SKY], [609.6, 630, -18, -54, 8, 0xe9ddbc, 0x9a8f84, -4], [867, 884, -38, -54, 10, 0xf4f2ec, 0], [866, 913, -21, -56, 2, 0xf4f2ec, 0], [1350, 1381, -23, -42, 2, 0xf6f5f1, 0], [1351, 1363.6, -38, -60, 10, 0xf6f5f1, 0xa9bccb], [1367.4, 1380, -38, -60, 10, 0xf6f5f1, 0xa9bccb],
];
const SPECIAL: Record<number, Partial<Known>> = { 3: { wall: Wall.PLAIN }, 9: { wall: Wall.CURTAIN, roof: Roof.SOLAR, floor: 3.2 }, 18: { wall: Wall.RIBBON, floor: 3.05 }, 19: { wall: Wall.RIBBON, floor: 4 }, 20: { wall: Wall.RIBBON, floor: 4.2 }, 1: { wall: Wall.FINS } };
export const gullukHouses = () => (HERE ? blocks(gulluk, BLOCKS, FIRST_ID) : []);
export const knownGulluk = (id: number): Known | undefined => { const k = id - FIRST_ID, b = BLOCKS[k]; return LOOKS[id] ?? (b && k >= 0 && k < BLOCKS.length ? (b[2] > 0 ? low : flats)(b[4], b[5], b[6], SPECIAL[k]) : undefined); };
/** Outlines a few metres off, or of what is drawn below; the social security's old house was pulled down in 2025. */
export const REPLACED_GULLUK = [675624634, 675624636, 988685, 988686, 908165, 900423, 543545310, 543962237, 220938567, 900428, 900426, 900427, 668450930, 908192, 368286656];

/** The shops whose fronts one sees, as the street showed them in September 2024. */
const SHOPS: Shop[] = [
  [168, 175, "İş Bankası", 0x1f4fa8, 0xffffff], [175.6, 181.2, "Note", 0x23282c, 0xf0d9a8], [181.6, 186.4, "Kadınca", 0x7a4fa0, 0xffffff, 0xd9d2c8], [187, 191.6, "N1 Cafe", 0x5a4033, 0xf0e6d2, 0x2f7f5a, "food"], [196, 203, "Simit Sarayı", 0xc8372d, 0xffffff, 0xc8372d, "food"], [203.4, 206.4, "Limon", 0x2d3338, 0xf0c33c, 0xf0dc9a], [206.8, 213.6, "Acaroğulları", 0xc8372d, 0xffffff, 0xd23b2e],
  [218, 223, "Tuğba", 0xa82a34, 0xf4e6c8, 0xb8323a, "food"], [223.4, 229.6, "Escales", 0x23262a, 0xe0c08a, 0x3a3f45], [232, 237.6, "Markabiye", 0x1f2226, 0xffffff], [238, 242.6, "Akbaş", 0xe6ddcc, 0x9a7a3e, 0xb8404a], [246, 251.4, "Cafe", 0x5a3f5a, 0xf0e6d2, 0x7a3f55, "food"], [251.8, 255.8, "Gen Silver", 0x2f343a, 0xd9dcdb], [256.2, 260.4, "Uzunlar", 0xf4f0e6, 0x2f7f5a, 0x5f5fa8], [260.8, 264, "Talyatur", 0xe07a2c, 0xffffff, 0xe9964a], [264.4, 267.4, "Adar", 0xb8323a, 0xffffff, 0xb8323a], [267.8, 271.2, "MCR", 0x1f2226, 0xffffff, 0xc9cdcf],
  [271.6, 276, "Güllük Abiye", 0x2a2d32, 0xffffff, 0xb82f3a], [276.4, 279.6, "Black Tiger", 0xb8323a, 0xf0c33c, 0xc03a40], [280, 284.6, "Moda Abiye", 0x3a3f45, 0xf0c33c, 0xe9e4da], [285, 292, "Klas Men", 0x26292e, 0xffffff, 0xa82f3a], [297.6, 301, "Laka", 0xf0ece2, 0xc8372d, 0xd9d2c8], [301.4, 305, "Burak", 0x2f3f55, 0xffffff, 0xe6dccb], [305.4, 309.8, "Eczane", 0xf6f5f1, 0xd23b2e], [310.2, 317.6, "Tudors", 0xb8232f, 0xffffff],
  [339.8, 345.8, "Fast Food", 0xc8372d, 0xffffff, 0xe0763a, "food"], [346.8, 351.6, "B&E Parfum", 0x23262a, 0xffffff], [352, 357, "Merle", 0xe9e4da, 0x2f6fae, 0xd05a78], [357.4, 361.6, "Zeynep", 0x5f4636, 0xffffff], [362, 366, "Tantuni", 0x2f7fae, 0xffffff, undefined, "food"], [366.4, 371, "Plaka", 0x1f2226, 0xffffff], [371.4, 379, "Güllük Döner", 0x3a2f2a, 0xf0c33c, 0xc85a8a, "food"], [390.4, 396.6, "Blue Adal", 0xe6e4f0, 0x2f4fa0], [397, 402, "Hazal", 0x2a2d32, 0xe0c08a], [402.4, 409, "Timur Kurs", 0xe9ebea, 0xc8372d], [409.4, 413.4, "Dilek Foto", 0x6b4a33, 0xf4ecdc], [413.8, 420, "Turkcell", 0x1f4fa8, 0xf0c33c], [420.4, 428.4, "Calista", 0xf4ecdc, 0x9a7a3e, undefined, "clothes"],
  [450, 456, "Yeşil", 0x3a2f2a, 0xf0e6d2, 0x3a3f45], [456.6, 462, "Erol Döviz", 0x7a4a33, 0xf4ecdc, 0x5f4636], [462.6, 471, "", 0x5b6167, 0xffffff, 0xa82f3a], [475, 484, "", 0x3f5f86, 0xffffff, 0xc8372d], [485, 495, "", 0x7a3b2a, 0xffffff, 0xa8323a], [499, 507, "", 0x2f6f5a, 0xffffff], [508, 515, "", 0xc8372d, 0xffffff, 0xd9d2c8], [520, 533, "Blue Marina", 0x2f5f8f, 0xffffff], [538, 547, "", 0x2f343a, 0xffffff, 0xe0763a], [548, 556, "", 0x9a3040, 0xffffff], [570, 581, "", 0xc8372d, 0xffffff, 0xb8323a], [582, 593, "", 0x2f5f9e, 0xffffff], [597, 607, "", 0x4a4f55, 0xffffff, 0xc8372d], [611, 628, "", 0xb8323a, 0xffffff, 0x3a3f45],
  [663, 673, "", 0x2f3f55, 0xffffff, 0xc8372d], [676, 687, "Ant Royal", 0x3f4f55, 0xf0e0b8], [696, 709, "", 0xd05a5a, 0xffffff, 0xd98a8a, "food"], [710, 723, "", 0x7a4a33, 0xf4ecdc, 0xe0b0a8, "food"], [870, 884, "İş Bankası", 0x1f4fa8, 0xffffff], [886, 900, "Kuveyt Türk", 0x2f6f4a, 0xffffff], [926, 942, "Migros", 0xe07a2c, 0xffffff], [952, 965, "", 0x2f6f8f, 0xffffff], [1230, 1240, "Eczane", 0xe9b83c, 0xb8232f], [1352, 1364, "Eczane", 0xe3e6e6, 0x2f7f8f, 0xc9cdcf], [1365, 1379, "ŞOK", 0xf0c033, 0xd23b2e, 0xd9482f, "food"],
];
/** On the other side one sees only their awnings: [from, to, colour]. */
const AWNINGS: Row[] = [[24, 40, 0x4a2f2a], [47, 56, 0xe9b83c], [157, 165, 0xb8323a], [168, 180, 0xe6e6e0], [184, 196, 0x23262a], [198, 203, 0x7a2430], [228, 249, 0x3a4450], [250, 262, 0xe3ddd0], [264, 280, 0xd9d2c8], [289, 303, 0xe0763a], [304, 313, 0xb82f6a], [332, 341, 0xd9482f], [342, 356, 0xb82f7a], [357, 366, 0x3a3f45], [368, 381, 0xe6dccb], [389, 400, 0xf0ece2], [403, 413, 0xb8323a], [417, 430, 0xd23b2e], [431, 444, 0xe9e4da], [456, 470, 0x3a3f45], [472, 492, 0xe9e4da], [512, 529, 0x5a4033], [563, 590, 0xb8323a], [817, 833, 0xc8372d], [840, 858, 0xe9e4da], [890, 908, 0x2f7f5a], [998, 1014, 0xf0c033], [1021, 1039, 0xc8372d], [1045, 1063, 0xd23b2e], [1069, 1090, 0xe9e4da], [1133, 1147, 0x7a4a33], [1155, 1170, 0xe0763a], [1204, 1220, 0x2f5f9e], [1230, 1243, 0xb8323a], [1310, 1325, 0x5fa83a], [1333, 1348, 0xf0c33c], [1380, 1398, 0xf0c033], [1406, 1420, 0xe07a2c], [1451, 1459, 0xe0662c], [1466, 1484, 0xd23b2e], [1491, 1509, 0xc8372d], [1512, 1533, 0x2d3338], [1540, 1559, 0x7fc04a], [1566, 1584, 0xd23b2e], [1606, 1626, 0xd23b2e], [1638, 1658, 0xc8372d], [1698, 1719, 0xe3e6e6], [1727, 1748, 0x2f4f86], [1752, 1774, 0x9aa0a4], [1787, 1800, 0xf0c033]];

/** Troughs of grey stone along the kerbs of the lower half, some with fountains: [from, to, side, water]. */
const TROUGHS: Row[] = [
  [22, 34, -1, 0], [38, 64, -1, 0], [66, 81, -1, 0], [82, 87.4, -1, 1], [88, 93, -1, 0], [119, 144, -1, 0], [171, 180.4, -1, 0], [181, 192.4, -1, 1], [193, 195, -1, 0], [195.4, 208, -1, 1], [208.6, 219, -1, 0], [221, 234, -1, 1], [234.6, 243, -1, 0], [288, 294, -1, 0], [297, 309, -1, 0], [309.6, 321, -1, 1], [331, 342, -1, 1], [343, 354, -1, 1], [355, 365, -1, 1], [365.6, 378, -1, 0], [394, 407, -1, 0], [407.6, 419, -1, 1], [419.6, 428, -1, 0], [566, 590, -1, 0], [593, 612, -1, 0],
  [106, 144, 1, 0], [171, 192, 1, 0], [193, 198, 1, 0], [198.6, 203, 1, 1], [203.6, 220, 1, 0], [262, 272, 1, 0], [272.6, 285, 1, 1], [298, 308, 1, 0], [320, 338, 1, 0], [339, 357, 1, 0], [357.6, 371, 1, 1], [371.6, 379, 1, 0], [396, 432, 1, 0], [512, 530, 1, 0], [536, 550, 1, 0], [568, 594, 1, 0], [597, 612, 1, 0],
];
/** Orange trees every eight metres: [from, to, side], in those troughs and beyond them in the red pavement. */
const ORANGES: Row[] = [[24, 92, -1], [121, 143, -1], [173, 243, -1], [290, 320, -1], [333, 378, -1], [396, 428, -1], [498, 550, -1], [568, 610, -1], [817, 818, -1], [869, 962, -1], [1010, 1070, -1], [1128, 1330, -1], [1356, 1425, -1], [1450, 1690, -1], [298, 380, 1], [418, 432, 1], [470, 492, 1], [512, 610, 1], [776, 800, 1], [818, 832, 1], [856, 950, 1], [1070, 1092, 1], [1180, 1250, 1], [1330, 1424, 1], [1462, 1500, 1], [1530, 1590, 1], [1612, 1660, 1], [1684, 1830, 1]];
/** Zebras with lights, [s, stop line before it on the way down, and on the way up]; and those over the mouths of side streets: [s, d, along]. */
const ZEBRAS: Row[] = [[30.4, 3.6, -3.4], [296.4, 3.2, -3.2], [627, 3.4, -3.4], [671, 0, 3.4], [935.5, 3.4, -3.2], [1261.4, 3.4, -3.4], [1427.6, -3.2, -3.4], [1447.6, 3.2, 3.4], [1556, 3.2, -3.4], [1644.4, 3.2, -3.4], [1812, 3.4, -3.4]];
const MOUTHS: Row[] = [[155.6, -7.4, 9], [443, -12, 13], [446, 11.6, 11], [1439.6, -12.4, 9], [1275, 10, 10], [1108, -14, 18], [1111, 12, 18]];
const SIGNALS: Row[] = [[27.6, 12, -5], [33.4, -8.4, 5], [30.4, 0.4], [152, -4.6, 5], [166, -4.4], [299.4, 8.6, -5], [293.4, -4.4, 5], [430, -6.8, 5], [430, 7.6], [455.4, 7, -5.4], [457, -8.4], [631, 6.8, -5], [623, -12.4, 6], [630, -4.2], [667.6, -2], [674, 7.4], [667, -10], [932, -7.2, 5], [938.6, 7.2, -5], [1094, -8.6, 6], [1096.6, 0.4], [1124.6, 9.2, -5.6], [1123.6, 1.6], [1258, -7, 5], [1265, 6, -5], [1424.4, -10, 6], [1450.4, 4, -5.4], [1431, -3.2], [1552.8, -11.6, 6], [1559.4, 1.2, -5.4], [1641, -12.6, 6], [1647.8, 0.6, -5.4], [1808, -8, 5.4], [1816, 9.8, -5.6]];
/** Bus stops, their shelters behind the bays: [s, side]. */
const STOPS: Row[] = [[243, 1], [274, -1], [501, 1], [795, -1], [842, 1], [1228, -1], [1236, 1], [1514, 1], [1528, -1]];
/** Low walls of red brick with a railing, before the hospital's and the engineers' gardens: [from, to]. */
const WALLS: P[] = [[1448, 1479], [1492, 1562], [1572, 1626], [1638, 1664], [1676, 1690]];
const PLANES: [number, number, number][] = [[104, 10.6, 4.6], [116, 10.8, 5], [128, 10.6, 5], [142, 10.8, 4.2], [208, 10, 4.4], [212, 10.4, 4], [403, 9, 5], [411, 8.8, 4.6], [424, 8.6, 3.6]];
const TREES = HERE ? measured<Row[]>("gulluk-trees.json", []) : [];

export const inGulluk = (x: number, y: number) => { if (!HERE) return false; const q = gulluk.sd(x, y); return !!q && q[0] > 2 && q[0] < 1840 && q[1] < 62 && q[1] > -66 && !(q[0] > 640 && q[0] < 662 && Math.abs(q[1]) > 14); };
/** Whether what the map has stands on the road. */
export const gullukClears = (x: number, y: number) => { if (!HERE) return false; const q = gulluk.sd(x, y); return !!q && q[0] > 8 && q[0] < LONG && q[1] < eo(q[0]) + 1.5 && q[1] > wo(q[0]) - 1.5; };
export const gullukRoad = (id: number, p: P[]): Wide => (DOWN.has(id) ? lanesOf(gulluk, p, FIRST, LONG, eo, ei, 2) : lanesOf(gulluk, p, FIRST, LONG, wo, wi, 2));

export function gullukGround(paint: Hand["paint"]) {
  if (!HERE) return;
  const { at } = gulluk, { strip, line, zebra, broken } = laying(paint, gulluk), here = (s: number) => nearby(gulluk, s), poly = (p: P[], c: number, only?: (o: number) => boolean) => { if (here(p[0][0])) paint(p.map(q => at(...q)), c, only); };
  // ---- pavements: new stone below 100. Yıl Bulvarı, red brick above it, and what lies behind them here and there
  poly([[2, -14], [2, -40], [30, -44], [36, -26], [96, -30], [96, -14]], C.STRIPES, soft);
  for (const [a, b, c] of [[14, NEW, C.STRIPES], [666, LONG, C.BRICKS]]) { strip(a, b, eo, DOWNSIDE, c, soft); strip(a, b, wo, UPSIDE, c, soft); }
  poly([[10, 11.6], [22, 11], [44, 14], [30, 24], [12, 26]], C.LAWN, soft);
  strip(817, 866, s => wo(s) - 1, () => -38, C.CONCRETE, soft); strip(1096, 1122, () => -7, () => -16, C.ASPHALT, soft);
  poly([[1020, -14], [1088, -15], [1090, -66], [1018, -66]], C.SOIL, soft); poly([[1030, -26], [1080, -24], [1082, -58], [1034, -60]], C.EARTH, soft);
  strip(1176, 1222, () => -13, () => -27, C.TARTAN, soft); strip(1186, 1216, () => -14.6, () => -25.6, C.ACRYLIC, soft); for (const d of [-14.6, -20.1, -25.6]) line(1186, 1216, () => d, 0.3, C.LINE, o => o === C.ACRYLIC || o === C.TARTAN); for (const s of [1186, 1201, 1216]) strip(s - 0.15, s + 0.15, () => -14.6, () => -25.6, C.LINE, o => o === C.ACRYLIC || o === C.TARTAN);
  // ---- the road
  for (const [a, b, side, reach, how] of BAYS) strip(a, b, side > 0 ? eo : wo, s => { const t = Math.min(1, (s - a) / 5, (b - s) / 5), e = side > 0 ? eo(s) : wo(s); return e + (reach - e) * Math.max(0.05, t); }, how ? C.PARKING : C.ROSE, soft);
  strip(FIRST, 636, eo, wo, C.ASPHALT); strip(636, 669, eo, wo, C.ASPHALT, soft); strip(669, LONG, eo, wo, C.ASPHALT);
  for (const [a, b, what] of MEDIANS) { strip(a, b, ei, wi, C.RIM); strip(a + 0.4, b - 0.4, s => ei(s) - 0.28, s => wi(s) + 0.28, what === 2 ? C.LAWN : C.BARK); }
  if (here(16)) { paint(disc(...at(18.4, 1.6), 2.9, 20), C.RIM); paint(disc(...at(18.4, 1.6), 2.6, 20), C.BARK); strip(28.6, 32.2, ei, wi, C.PAVERS); }
  const bare = (o: number) => o !== C.ASPHALT && o !== C.LINE && o !== C.PARKING && o !== C.ROSE;
  for (const [a, b] of [[14, 634], [669, LONG]]) { strip(a, b, eo, s => eo(s) + 0.32, C.RIM, bare); strip(a, b, wo, s => wo(s) - 0.32, C.RIM, bare); }
  for (const [a, b, side, reach] of BAYS) strip(a + 4, b - 4, () => reach, () => reach + side * 0.32, C.RIM, bare);
  // ---- lines
  const middle = (a: number, b: number) => { let s = a; for (const [p, q] of [...MEDIANS.map(([p, q]): P => [p, q]), ...CROSSING, [1430, 1446] as P].sort((u, v) => u[0] - v[0])) { if (q <= a || p >= b) continue; if (p > s) line(s, p, t => (ei(t) + wi(t)) / 2, 0.32, C.LINE, tarmac); s = Math.max(s, q); } if (s < b) line(s, b, t => (ei(t) + wi(t)) / 2, 0.32, C.LINE, tarmac); };
  middle(64, 1830);
  for (const [a, b] of [[34, 294], [299, 432], [456, 622], [675, 932], [939, 1094], [1125, 1258], [1265, 1424], [1451, 1552], [1560, 1641], [1648, 1806]]) { broken(a, b, eo, ei, 2); broken(a, b, wo, wi, 2); }
  for (let s = 66; s < 84; s += 2.4) strip(s, s + 1, t => ei(t) + 1.2, t => ei(t) + 0.2, C.LINE, tarmac);   // the hatching at the island's end
  for (const [s, up, down] of ZEBRAS) { zebra(s, ei(s), eo(s), [up]); zebra(s, wo(s), wi(s), [down]); }
  for (const [s, d, long] of MOUTHS) if (here(s)) for (let o = -long / 2 + 0.6; o < long / 2; o += 1.15) strip(s + o - 0.3, s + o + 0.3, () => d + 1.5, () => d - 1.5, C.LINE, tarmac);
  // the round basin with the city's name at the lower end
  { const oval = (r: number, w: number): P[] => Array.from({ length: 30 }, (_, i) => { const a = i * 0.2094; return at(12.4 + Math.cos(a) * w + Math.sin(a) * 2, -13 + Math.sin(a) * r); }); if (here(12)) { paint(oval(6.4, 5.2), C.RIM); paint(oval(5.8, 4.6), C.WATER); } }
}

export function gullukShapes(kit: Hand, homes: Home[], planted: (x: number, y: number) => boolean) {
  if (!HERE) return;
  const { add, box, heightAt, person, car } = kit, { at, way } = gulluk, f = furnishing(kit, gulluk, homes), { turn, shown, high, block, bush } = f;
  for (const s of SHOPS) f.shop(-1, s);
  for (const [a, b, c] of AWNINGS) f.shop(1, [a, b, "", 0, 0, c]);
  for (const [a, b, side, water] of TROUGHS) f.trough(a, b, side > 0 ? eo((a + b) / 2) + 1.5 : wo((a + b) / 2) - 1.5, water === 1);
  for (const [a, b, side] of ORANGES) f.row(Array.from({ length: Math.max(1, Math.round((b - a) / 7.6)) }, (_, i) => a + 1 + i * 7.6), side > 0 ? s => eo(s) + (s < NEW ? 1.5 : 1.9) : s => wo(s) - (s < NEW ? 1.5 : 1.9), 1.55, "citrus", b < NEW ? 0.4 : 0);
  for (const [s, d, r] of PLANES) { const [x, y] = at(s, d); if (inKit(x, y)) add({ k: "tree", x, y, b: heightAt(x, y), r: Math.min(r, 3.4), h: 10.4, kind: "leaf", seed: Math.round(s) }); }
  for (const [s, d, arm] of SIGNALS) f.signal(s, d, arm);
  for (const [s, side] of STOPS) { const b = BAYS.find(t => t[2] === side && s > t[0] && s < t[1])!; f.shelter(s, b[3] + side * 1.7, side); }
  // ---- the medians: clipped balls on the first island, then privet, and a row of plane trees by the park
  for (const s of [22, 25, 37, 40, 46, 50, 55]) { const [x, y] = at(s, (ei(s) + wi(s)) / 2); if (inKit(x, y)) bush(x, y, 0.85, 1.1, Math.round(s)); }
  if (shown(43, 1.8)) { const g = high(43, 1.8); block(43, 1.8, 0.3, 1.5, g, g + 3.4, plain(0x4c555b, 0x4c555b)); block(43, 1.8, 0.36, 1.3, g + 0.9, g + 3.2, plain(0xd23b2e, 0x4c555b, { neon: 0xe9e4da })); }
  for (const [a, b, what] of MEDIANS) if (what) for (let s = a + 1; s < b - 0.6; s += 1.05) { const d = (ei(s) + wi(s)) / 2, k = Math.round(s * 5), [x, y] = at(s, d); if (inKit(x, y)) bush(x, y, 0.55 + hash(k, 1501) * 0.16, 0.8 + hash(k, 1502) * 0.35, k); }
  for (let s = 673; s < 727; s += 6.4) { const [x, y] = at(s, (ei(s) + wi(s)) / 2); if (inKit(x, y)) add({ k: "tree", x, y, b: heightAt(x, y), r: 1.9, h: 5.4, kind: "leaf", seed: Math.round(s) }); }
  // ---- lamps down both sides, posts along the new pavement, whoever walks there
  for (let s = 20; s < LONG; s += 30) { if (within(s)) continue; f.lamp(s, wo(s) - 0.9, 9.4, 2.6); f.lamp(s + 15, eo(s + 15) + 0.9, 9.4, -2.6); }
  for (const [a, b] of [[144, 170], [243, 296], [430, 520], [550, 566]]) f.bollards(a, b, s => { const bay = BAYS.find(t => t[2] < 0 && s > t[0] && s < t[1]); return (bay ? bay[3] : wo(s)) - 0.6; }); for (const [a, b] of [[154, 170], [220, 262], [286, 298], [434, 510]]) f.bollards(a, b, s => { const bay = BAYS.find(t => t[2] > 0 && s > t[0] && s < t[1]); return (bay ? bay[3] : eo(s)) + 0.6; });
  f.walkers(16, NEW, s => wo(s) - 3.2, s => UPSIDE(s) + 1.6, 0.62, 100); f.walkers(16, NEW, s => eo(s) + 3.2, s => DOWNSIDE(s) - 1, 0.4, 300); f.walkers(668, LONG, s => wo(s) - 1, s => Math.max(wo(s) - 5, UPSIDE(s) + 0.6), 0.34, 500); f.walkers(668, LONG, s => eo(s) + 3, s => DOWNSIDE(s) - 0.6, 0.3, 700);
  f.tables(188, 192, -11.4, 0x2f7f5a); f.tables(197, 203, -11.2); f.tables(247, 251, -11, 0x7a3f55); f.tables(372, 379, -11.2); f.tables(697, 709, -14, 0xd98a8a); f.tables(711, 722, -13.4, 0xf0e6d2); f.tables(1046, 1062, 9.8, 0xd23b2e); f.tables(1022, 1036, 10); f.tables(1492, 1508, 5.2);
  for (const [s, d] of [[50, -9], [72, -9.4], [130, -10], [560, -9.8], [785, 9], [1180, -10], [1240, -11], [1300, -10], [1520, -13.6], [1600, -14], [1215, 9.6]]) f.bench(s, d);
  // ---- cars in the bays
  for (const [a, b, side, reach, how] of BAYS) if (how) for (let s = a + 4.6; s < b - 3; s += 5.6) { const k = Math.round(s * 3), e = side > 0 ? eo(s) : wo(s), [x, y] = at(s, e + (reach - e) * 0.52), u = way(s); if (inKit(x, y) && hash(k, 1503) < 0.9) car(x, y, side > 0 ? [-u[0], -u[1]] : u, k, how === 2 ? 0xf0c033 : undefined); }
  for (const [i, s] of [785, 791, 1514, 1521].entries()) { const side = i < 2 ? -1 : 1, d = i < 2 ? -7.6 : 2.4, u = way(s); if (shown(s, d) && i % 2 === 0) bus(s, d, side < 0 ? u : [-u[0], -u[1]]); }
  for (const [s, d, up] of [[250, 9.2, 0], [276, -4.7, 1], [502, 6, 0]] as Row[]) { const u = way(s); if (shown(s, d)) bus(s, d, up ? u : [-u[0], -u[1]]); }
  function bus(s: number, d: number, u: P) { const [x, y] = at(s, d), b = heightAt(x, y), c = hash(Math.round(s), 1504) < 0.6 ? 0x5fb8d0 : 0xd23b2e; box(x, y, u, 11.4, 2.5, b + 0.3, b + 1.35, plain(c, c)); box(x, y, u, 11.3, 2.46, b + 1.35, b + 2.6, plain(0x26323d, 0x26323d)); box(x, y, u, 11.4, 2.5, b + 2.6, b + 3.1, plain(0xf4f5f3, 0xf4f5f3)); box(x, y, u, 5, 1.4, b + 3.1, b + 3.35, plain(0xc3cacd, 0xd9dedf)); }

  // ---- the lower end: the city's name in the basin, date palms, the cafés' long white pavilion, the red kiosk
  if (shown(12, -13)) { const g = high(12, -20), text = f.written("ANTALYA", 0xffffff, 13, 0.62, 0.1); box(...at(12.4, -13), [0.9, -0.44], 13, 0.7, g + 0.5, g + 4.2, plain(0xdfe3e4, 0xffffff, { airy: true, ...text, wc: 0x8fc4d0 })); for (let k = 0; k < 9; k++) turn(...at(9 + (k % 3) * 3.4, -17 + Math.floor(k / 3) * 3.6), [[g, 0.24], [g + 1.5, 0.16], [g + 1.8, 0.05]], 0xe9fbfd); }
  for (const [s, d] of [[26, -16], [35, -14], [44, -13.4], [53, -13.6], [150, 14.4], [160, 13.6], [84, 17], [30, 18.4]]) { const [x, y] = at(s, d); if (inKit(x, y)) add({ k: "palm", x, y, b: heightAt(x, y), h: 10.4, r: 2.7, seed: Math.round(s) }); }
  if (shown(58, -19)) { const g = high(58, -14); for (const [s, l, c] of [[47, 19, 0x2c3238], [67.4, 21, 0x343b42]]) { block(s, -19, l, 7.4, g - 1, g + 3.6, plain(c, 0xf1f0ea)); block(s, -14.9, l, 1.6, g + 3.1, g + 3.5, plain(0xe9e6de, 0xf6f4ee)); for (let o = -l / 2 + 1; o < l / 2; o += 2.6) block(s + o, -15.2, 1.7, 0.14, g + 0.2, g + 2.9, plain(0x7f97a4, 0x7f97a4, { neon: 0xe9c27a })); } f.tables(39, 76, -11.6, 0xe9e4da); }
  if (shown(114, -10)) { const g = high(114, -10); block(114, -10.8, 7, 4.4, g, g + 2.9, plain(0xc8372d, 0xe05a4c)); for (const o of [-5.6, 5.4]) turn(...at(114 + o, -10), [[g + 2.2, 2], [g + 2.4, 1.95], [g + 3.2, 0.1]], 0xe0564a); block(114, -7.8, 7.4, 2, g + 2.6, g + 2.8, plain(0xe0564a, 0xe0564a)); }
  // posters on the car park, a banner on the flats beyond the school
  const poster = (s: number, w: number, z0: number, z1: number, c: number, o = 0.3) => { const q = f.front(s, -1); if (!q || !shown(s, q.d)) return; const [x, y] = at(s, q.d + o), g = heightAt(x, y); box(x, y, q.u, w, 0.3, g + z0, g + z1, plain(c, c)); };
  for (const [s, c] of [[119, 0x4f7fd0], [140, 0x4f7fd0]]) poster(s, 6.4, 0, 9.6, c); for (const [s, c] of [[118.4, 0x2f5f8f], [140.4, 0xd96a6a]]) poster(s, 3, 2, 8.4, c, 0.5); for (const [s, c] of [[125, 0x3a3f45], [134, 0x2f6f66]]) poster(s, 6, 9.4, 12.4, c); for (const s of [122, 127, 132, 137]) poster(s, 2.6, 0.4, 3.4, 0x33424f, 0.4);
  poster(1235, 12.6, 6.4, 18.4, 0x5f9fd6, 0.4); poster(1235, 7, 9, 13, 0xe9f1f6, 0.55); poster(1238, 2.6, 7, 14, 0x2d3a55, 0.7);
  for (const s of [1452, 1458, 1464, 1500, 1506]) if (shown(s, -12.4)) { const g = high(s, -12.4); block(s, -12.4, 5, 0.3, g + 0.7, g + 3.5, plain([0x3a4f9a, 0x2f5fae, 0xf4f1ea, 0xe9e4f0, 0x3f8f5a][Math.round(s) % 5], 0x4c555b)); }

  // ---- Petrol Ofisi: a white canopy edged in red over its pumps, a tall sign with the prices
  if (shown(852, -25)) {
    const g = high(850, -20); block(851, -25, 19, 21, g + 5.2, g + 6.2, plain(0xf4f3ee, 0xb4bdc0)); block(851, -25, 19.4, 21.4, g + 5.5, g + 5.8, plain(0xd23b2e, 0xd23b2e));
    for (const o of [-6, 6]) for (const d of [-19, -31]) { block(851 + o, d, 0.6, 0.6, g, g + 5.2, plain(0xe3e6e6)); block(851 + o, d + 2.4, 1.1, 1.8, g, g + 1.9, plain(0xd23b2e, 0xf4f3ee)); block(851 + o, d - 2.4, 1.1, 1.8, g, g + 1.9, plain(0xd23b2e, 0xf4f3ee)); }
    block(864, -36, 12, 10, g, g + 4, { wall: Wall.GLASS, wc: 0xe9ebea, rc: 0xe3e6e6, roof: Roof.FLAT }); block(863, -10.6, 2.2, 0.6, g, g + 7.4, plain(0xf4f3ee, 0xf4f3ee)); block(863, -10.6, 2.24, 0.7, g + 5, g + 7.4, plain(0xd23b2e, 0xd23b2e, { neon: 0xe05a4c })); block(863, -10.6, 1.8, 0.7, g + 1.6, g + 4.6, plain(0x23282c, 0x23282c, { neon: 0xe9ebea }));
    for (const [i, [s, d]] of [[846, -23], [857, -29], [838, -30], [830, -20], [826, -33]].entries()) { const [x, y] = at(s, d); car(x, y, i % 2 ? way(s) : [way(s)[1], -way(s)[0]], i * 7 + 3); }
  }
  // ---- Antalya Bilim Üniversitesi: a curved front of blue glass that climbs in steps between white walls, over a supermarket
  if (shown(1146, -38)) {
    const g = high(1140, -14), p = (l: P[]) => { const q = l.map(v => at(...v)); return area(q) < 0 ? q.reverse() : q; }, solid = (l: P[], b: number, t: number, wall: number, wc: number, rc: number, floor = 3.6) => add({ k: "prism", pts: p(l), b: g + b, t: g + t, wall, roof: Roof.PLAIN, wc, rc, seed: 5, slope: 0, floor, shop: false });
    solid([[1122, -16], [1173, -13.4], [1171, -31], [1168, -60], [1121, -58]], -1, 6, Wall.PLAIN, 0xf0efea, 0xdfddd6); solid([[1122.4, -15.8], [1172.6, -13.2], [1172.6, -14.2], [1122.4, -16.8]], 0, 3.4, Wall.PLAIN, 0x2f3a44, 0x2f3a44); solid([[1122, -15.7], [1173, -13.1], [1173, -13.9], [1122, -16.5]], 5, 5.6, Wall.PLAIN, 0xd23b2e, 0xd23b2e);
    const arc = (r: number, a0: number, a1: number, n = 14): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [1147 + Math.cos(a) * r, -46 + Math.sin(a) * r]; });
    for (const [a0, a1, t] of [[0.55, 1.05, 27], [1.05, 1.5, 31], [1.5, 1.95, 35], [1.95, 2.5, 39]]) { solid([...arc(25, a0, a1, 5), ...arc(11, a1, a0, 5)], 5.6, t, Wall.CURTAIN, 0x2f8fb4, 0xe3e6e6); solid([...arc(25.2, a0, a1, 5), ...arc(23.6, a1, a0, 5)], t, t + 1.4, Wall.PLAIN, 0xf4f3ee, 0xf4f3ee); }
    solid([...arc(25.4, 0.42, 0.55, 2), ...arc(9, 0.55, 0.42, 2)], 5.6, 26, Wall.PLAIN, 0xf0ede6, 0xe3ddd0); solid([...arc(25.4, 2.5, 2.64, 2), ...arc(9, 2.64, 2.5, 2)], 5.6, 41.4, Wall.PLAIN, 0xf0ede6, 0xe3ddd0); solid([[1130, -47], [1164, -46], [1162, -58], [1132, -58]], 5.6, 30, Wall.SCHOOL, 0xf0ede6, 0xd9d4c8);
    const face = (s: number, d: number, name: string, board: number, ink: number, l: number, z: number, h: number, most: number) => { const [x, y] = at(s, d), u = way(s); box(x, y, [-u[0], -u[1]], l, 0.5, g + z, g + z + h, plain(board, board, { ...f.written(name, ink, l, most, (h - most * 5) / 2), neon: undefined })); };
    face(1147, -20.6, "ANTALYA BİLİM", 0x2a7088, 0xf4fbff, 24, 21, 4.4, 0.66); face(1147, -20.6, "ÜNİVERSİTESİ", 0x2a7088, 0xf4fbff, 24, 16.4, 4, 0.62); face(1133, -15.2, "BİRİM", 0xf4f3ee, 0xc8232f, 15, 6, 4, 0.66); face(1162, -13.2, "UYGUN HOME", 0x4a4e52, 0xffffff, 16, 3.4, 3.2, 0.5);
    for (const [s, d] of [[1130, -10.4], [1141, -11], [1152, -10.6], [1164, -10.4]]) { const [x, y] = at(s, d); add({ k: "palm", x, y, b: heightAt(x, y), h: 7.4, r: 2.8, seed: s }); }
  }
  // ---- the name of Günaydın Sitesi: two towers over a long white house
  if (shown(1365, -40)) { const q = f.front(1365, -1); if (q) { const [x, y] = at(1366, q.d + 0.4), g = heightAt(x, y); box(x, y, q.u, 26, 0.5, g + 6.4, g + 9.4, plain(0xf6f5f1, 0xf6f5f1, f.written("GÜNAYDIN SİTESİ", 0x2d3338, 26, 0.46, 0.3))); } }
  // ---- walls with railings before the hospital, benches full of people that wait, a flower-seller's cart
  for (const [a, b] of WALLS) for (let s = a; s < b; s += 3) { const d = UPSIDE(s) + 0.2, [x, y] = at(s + 1.5, d); if (!inKit(x, y) || f.paved(x, y)) continue; const g = heightAt(x, y); block(s + 1.5, d, 3.04, 0.35, g - 0.5, g + 1, plain(0xb9563f, 0xc96a52)); block(s + 1.5, d, 3.04, 0.08, g + 1.9, g + 2, plain(0x5f8f86, 0x7fa8a0, { airy: true })); for (const o of [-1, 0, 1]) block(s + 1.5 + o, d, 0.09, 0.09, g + 1, g + 2, plain(0x5f8f86, 0x7fa8a0, { airy: true })); }
  for (let s = 1180; s < 1224; s += 3) if (shown(s, -13)) { const g = high(s, -13); block(s + 1.5, -13, 3.04, 0.3, g, g + 0.8, plain(0xe0c9a4, 0xead7b8)); block(s + 1.5, -13, 3.04, 0.07, g + 2.3, g + 2.4, plain(0x9aa05a, 0xb4ba7a, { airy: true })); block(s, -13, 0.1, 0.1, g + 0.8, g + 2.4, plain(0x9aa05a, 0xb4ba7a, { airy: true })); }
  for (let k = 0; k < 16; k++) { const [x, y] = at(1500 + k * 3.6, UPSIDE(1500 + k * 3.6) + 1.2 + hash(k, 1505) * 0.8); if (inKit(x, y) && !f.paved(x, y)) person(x, y, k + 57000); }
  if (shown(1552, -12.6)) { const g = high(1552, -12.6); block(1552, -13, 5.4, 3, g, g + 2.8, plain(0xe9e6de, 0xe0763a)); block(1552, -11.4, 5.6, 0.5, g + 2.4, g + 3.2, plain(0xe0662c, 0xe0662c)); }
  if (shown(1284, -13)) { const g = high(1284, -13); block(1284, -13, 4, 3, g, g + 2.5, plain(0xc8372d, 0x3f86c4)); block(1284, -11, 4.6, 1.8, g + 2.4, g + 2.6, plain(0x5f9fd6, 0x5f9fd6)); }
  // ---- the pool in Aydın Kanza Parkı, its jets and the clay figures round it
  { const c: P = [697, 24]; if (shown(...c)) { const [x, y] = at(...c), g = heightAt(x, y); for (let k = 0; k < 12; k++) { const a = k * 0.5236, r = k % 2 ? 5 : 2.6; turn(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r, [[g, 0.3], [g + 3 + (k % 3), 0.3], [g + 4 + (k % 3), 0.1]], 0xe2f7fb); } for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.4, px = x + Math.cos(a) * 9, py = y + Math.sin(a) * 11; turn(px, py, [[heightAt(px, py), 0.6], [heightAt(px, py) + 0.5, 0.6], [heightAt(px, py) + 0.6, 0.34], [heightAt(px, py) + 1.7, 0.46], [heightAt(px, py) + 2.1, 0.24]], 0xb8745a); } } }

  f.grow(TREES.map(([x, y, r]) => { const q = gulluk.sd(x, y); return q && q[0] > 1440 && q[1] < -12 ? [x, y, r * 1.6] : [x, y, r]; }), s => [eo(s), wo(s)], (s, d, r, z) => {
    if (within(s) || (d < ei(s) + 0.6 && d > wi(s) - 0.6)) return;
    if (s < NEW ? d < eo(s) + 4 && d > wo(s) - 4 : (d > 0 ? d < eo(s) + 3 : d > wo(s) - 3) && r < 2.6) return;   // the streets' own oranges
    if (s > 1440 && d < -12) return z < 0.62 ? "pine" : z < 0.7 ? "cypress" : z < 0.76 ? "palm" : "leaf";
    if (s > 1250 && s < 1345 && d < -12) return z < 0.45 ? "pine" : z < 0.55 ? "palm" : "leaf";
    if (s > 666 && s < 830) return z < 0.24 ? "pine" : z < 0.34 ? "palm" : z < 0.4 ? "cypress" : "leaf";
    return z < 0.14 ? "pine" : z < 0.2 ? "palm" : r < 2 ? "citrus" : "leaf";
  }, planted);
}
