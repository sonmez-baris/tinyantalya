// Eski Lara Yolu, from the crossing at the Barut hotel along the cliffs to the falls of the Düden: the road with its blue cycle path and red walk, the parks
// over the sea, and the streets that run into it. Measured on satellite images straightened along the road, checked with Street View (2024 and 2025).
// `s` runs from its western end, `d` to the left of it: inland is positive, the sea negative.
import { builder, type Kit } from "./build.ts";
import type { Wide } from "./bulvar.ts";
import { type Court, tennis } from "./courts.ts";
import { along, follow, type Step } from "./follow.ts";
import { G, GH, GW, GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, clamp, disc, fillPoly, hash, inside, thick, walk } from "./grid.ts";
import { CLOTH, HALL, HOUSES, NAMES, PARASOLS, PORT, SHEET, SUN, TENTS, TERRACES } from "./laracafes.ts";
import { pick } from "./props.ts";
import { C, type Known, type Prism, Roof, Wall } from "./shapes.ts";
import { wide as breadth } from "./signs.ts";
import { seen, seenSoil } from "./soil.ts";
import { measured } from "./measured.ts";

type Row = number[];
/** Its pieces in OpenStreetMap, west to east. */
const WAYS = [32238683, 32238705, 24288773, 1324357510, 138805944];
export const isLara = (id: number) => WAYS.includes(id);
/** Where nobody parks at the kerb: its bays are drawn one by one, and by the mosque two narrow lanes run side by side. */
export const noParking = (id: number) => isLara(id) || id === 442675810 || id === 1435589486;

/** How far inland it is drawn here: up to Metin Kasapoğlu Caddesi in the west, then two or three houses deep. */
const REACH: Row[] = [[100, 118], [400, 118], [430, 104], [500, 94], [600, 98], [700, 96], [800, 100], [850, 106], [900, 103], [950, 93], [1000, 85], [1050, 95], [1100, 106], [1150, 117], [5731, 117]];
/** The rest of that line: round the first park, and back from the falls out at sea. */
const START: P[] = [[2820, -846], [2872, -849], [2893, -866], [2958, -880]], REST: P[] = [[7650, 290], [7700, 322], [7722, 330], [7680, 392], [7640, 436], [7660, 470], [7700, 494], [7740, 486], [7790, 470], [7836, 440], [7866, 400], [7892, 352], [7890, 240], [7897, 190], [7910, 40], [7700, -90], [7560, -280], [7300, -500], [7000, -680], [6700, -880], [6560, -1040], [6430, -1260], [6200, -1450], [5900, -1450], [5300, -1500], [4800, -1260], [4500, -1380], [4200, -1420], [3800, -1440], [3300, -1420], [2900, -1240], [2842, -1070], [2818, -960]];
const HERE = GX < 7920 && GX + SPAN_X > 2800 && GY < 500 && GY + SPAN_Y > -1450;

/** [s, northern kerb, southern kerb with the bays along it, middle between the two lanes]. */
const ROAD: Row[] = [
  [0, 3.6, -8.2, 0], [62, 3.6, -8.2, 0], [112, 3.8, -6.4, 0], [130, 4, -3.9, 0], [212, 4.4, -4.1, 0.2], [226, 4.4, -5.9, 0.4], [312, 4.3, -5.9, 0.5], [318, 4.3, -7.4, 0.5], [362, 4.3, -7.4, 0.5], [372, 4.3, -4, 0.4], [420, 4.6, -4, 0.4], [432, 4.7, -7.3, 0.5], [712, 4, -7.4, 0.2], [718, 4, -3.6, 0.2], [900, 3.5, -3.6, 0], [1000, 3.3, -3.7, -0.2],
  [1200, 4, -3.6, 0.2], [1400, 3.8, -3.6, 0.1], [1600, 3.6, -3.6, 0], [1750, 3.7, -3.4, 0.2], [1762, 3.9, -2.7, 0.6], [1800, 4.3, -2.9, 0.7], [1960, 4.2, -3.4, 0.4], [2000, 4, -4, 0], [2200, 3.7, -3.8, 0], [2400, 4.6, -3.7, 0.4], [2600, 4, -3.5, 0.2], [2800, 3.9, -3, 0.4], [3000, 3.2, -4, -0.4], [3200, 2.8, -4.2, -0.7],
  [3400, 3.6, -2.9, 0.4], [3600, 3.7, -2.6, 0.5], [3700, 3.7, -3.2, 0.2], [3800, 4, -3.6, 0.2], [3960, 4, -3.8, 0.1], [4045, 3.5, -4.4, -0.4], [4200, 3.7, -3.8, 0], [4300, 3.6, -3.5, 0], [4400, 4, -4.4, -0.2], [4500, 4, -1.9, 1], [4560, 3.9, -2.4, 0.8], [4610, 3.7, -2.5, 0.6], [4700, 3.8, -3, 0.4], [4800, 3.5, -3.3, 0.1],
  [5000, 4.2, -4, 0.1], [5200, 4.5, -3.6, 0.4], [5410, 5.5, -3.9, 0.2], [5440, 5.8, -3.6, 0], [5500, 5.8, -3.1, 0.2], [5731, 6.3, -3.2, 0.3],
];
/** The cycle path: [s, its northern edge, its southern]. */
const CYCLE: Row[] = [
  [0, -8.4, -10.4], [60, -8.4, -10.4], [95, -7.4, -9.6], [112, -6.6, -8.8], [130, -4.2, -6.3], [205, -4.3, -6.2], [222, -6, -7.9], [312, -6, -7.9], [320, -7.5, -9.4], [362, -7.5, -9.4], [380, -6.2, -8.2], [420, -6, -8], [432, -7.4, -9.5], [712, -7.5, -9.5], [725, -6.2, -8.3], [860, -6.2, -8.3], [885, -4.7, -6.8], [1060, -4.9, -7.1], [1200, -4.9, -6.9], [1400, -4.3, -6],
  [1600, -4.7, -6.4], [1746, -4.8, -6.5], [1762, -2.8, -5], [1800, -3, -5.6], [1960, -3.6, -6.1], [2010, -4.1, -7.1], [2200, -3.9, -6.7], [2410, -3.8, -6.3], [2600, -3.6, -5.9], [2800, -3.2, -5.6], [3000, -4.2, -6.4], [3210, -4.3, -6.3], [3400, -3.7, -6], [3600, -3.9, -6.2], [3650, -4.8, -6.8], [3800, -5.2, -7.4], [3960, -5.3, -7.6], [4000, -7.8, -9.9], [4043, -7.9, -10],
  [4058, -4.5, -6.8], [4200, -4, -6], [4300, -3.6, -5.5], [4400, -4.5, -6.7], [4500, -2, -4.3], [4580, -2.7, -5], [4680, -2.8, -5], [4716, -3.1, -5.6], [4880, -3.4, -5.9], [5000, -4.1, -6.4], [5115, -4.1, -6.5], [5200, -3.7, -6], [5400, -4.1, -6.3], [5500, -4.2, -6.2], [5731, -4.7, -6.7], [5746, -4.7, -6.7],
];
/** The walk beside it. It is red, and leaves the cycle path where a strip of soil with oleanders lies between them. */
const WALK: Row[] = [
  [122, -6.4, -8.6], [130, -6.3, -9.2], [205, -6.2, -9.3], [222, -9.4, -12], [312, -9.4, -11.6], [320, -9.4, -11], [362, -9.4, -11], [380, -8.2, -10], [420, -8, -10], [432, -9.5, -11.5], [712, -9.5, -11.2], [725, -8.3, -10], [860, -8.3, -10], [885, -6.8, -9.2], [1060, -7.1, -9.2], [1200, -6.9, -8.7], [1400, -6, -8], [1600, -6.4, -8.9], [1746, -6.5, -9.2], [1762, -5, -7.6], [1800, -5.6, -7.4],
  [1960, -6.1, -7], [2010, -7.1, -8.5], [2200, -6.7, -8], [2410, -6.3, -7.8], [2600, -5.9, -7.8], [2800, -5.6, -7.6], [3000, -6.4, -8.2], [3210, -6.3, -7.8], [3400, -6, -8.3], [3600, -6.2, -8.4], [3650, -6.8, -8.8], [3800, -7.4, -9.4], [3960, -7.6, -9.6], [4000, -9.9, -11.6], [4043, -10, -11.8], [4058, -7.4, -9.3], [4200, -7, -9], [4300, -5.9, -7.5], [4400, -7.3, -9.2], [4500, -5.5, -7.3],
  [4580, -6.3, -8.3], [4680, -6.3, -8.4], [4716, -9.3, -11.3], [4800, -9.4, -11.4], [4890, -9.4, -12], [4905, -9.6, -12], [4930, -8, -10.6], [4945, -6.6, -9.2], [5112, -6.8, -9.2],
];
/** In the last stretch it is of pale slabs, a grey one let in every eight metres. */
const SLABS: Row[] = [[5222, -6.1, -9.5], [5400, -6.4, -9.6], [5500, -6.5, -9.9], [5731, -6.9, -10], [5746, -6.9, -10]];
/** How far the northern pavement goes: red brick, wide enough for a row of cars where the restaurants are; pale slabs at the end. */
const NORTH: Row[] = [
  [0, 9], [112, 8.6], [140, 7.5], [215, 8], [600, 8], [612, 5.8], [672, 5.8], [684, 9.4], [800, 9], [830, 7.6], [1000, 7.4], [1010, 5.6], [1080, 5.8], [1190, 7], [1210, 8], [1400, 8.2], [1600, 8.4], [1750, 8], [1800, 5.6], [2000, 5.2], [2235, 5.6], [2262, 7], [2340, 7.4], [2440, 8.2], [2600, 8.2], [2640, 4.2], [3066, 4.2], [3076, 8.4], [3205, 7.4], [3230, 5],
  [3420, 4.4], [3650, 4.4], [3730, 4.9], [3815, 5.4], [3830, 8.6], [3935, 7.4], [3965, 7], [4045, 5.6], [4056, 11.6], [4700, 11.4], [4710, 9], [4745, 8], [4880, 7], [4935, 6], [5015, 6.4], [5120, 6.4], [5200, 5.2], [5330, 5.2], [5342, 8], [5415, 8.4], [5480, 8.6], [5731, 9.4],
];
/** Gates and side streets the paths cross, painted yellow; and two zebras of red and white. */
const GATES: Row[] = [[62, 94], [106, 113], [417, 425], [542, 549], [818, 826], [880, 888], [1249, 1260], [1308, 1316], [1345, 1354], [1463, 1472], [1480, 1485], [1547, 1562], [1634, 1644], [1669, 1678], [1748, 1755], [1893, 1912], [2012, 2031], [2346, 2355], [2400, 2412], [4600, 4607], [5190, 5195]], ZEBRAS: Row[] = [[3655, 3668], [3767, 3777]];
/** Zebra crossings, those with lights last. */
const CROSS = [424, 1545, 1809, 1967, 2265, 2549, 3074, 3782, 4061, 4274, 4674, 5099, 5524], LIGHTS = [6, 3941];
/** Bays along the kerb: [from, to, d of a car's middle, how it stands: 0 along the road, 1 aslant, 2 across, how many of them are taken]. */
const BAYS: Row[] = [
  [228, 312, -4.8, 0, 0.95], [319, 361, -5.6, 1, 0.9], [433, 541, -5.5, 1, 0.9], [551, 615, -5.5, 1, 0.8], [622, 710, -5.5, 1, 0.75], [2478, 2507, 7, 1, 0.6], [2521, 2592, 7, 1, 0.6], [4205, 4262, 6.5, 0, 0.6], [4328, 4392, 6.6, 1, 0.75], [4452, 4566, 6.8, 1, 0.85], [4580, 4676, 6.2, 0, 0.6], [5042, 5066, 6.6, 2, 0.6], [5424, 5462, 4.7, 0, 0.9], [5532, 5576, 4.6, 0, 0.8], [5582, 5660, 4.8, 0, 0.8], [5686, 5740, 5.2, 0, 0.7], [2275, 2300, 12, 2, 0.25],
];
/** Clipped hedge on the strip between road and cycle path. */
const HEDGES: Row[] = [[868, 879], [930, 1058], [1068, 1145], [1205, 1244], [1262, 1306], [1318, 1343], [1358, 1460], [1487, 1544], [1566, 1632], [1646, 1667], [1680, 1746]];
/** Young oleanders, every four or five metres: [from, to, step, d]. */
const OLEANDERS: Row[] = [[3500, 3650, 4.6, -3.2], [3676, 3764, 4.6, -4], [3796, 3936, 4.6, -4.4], [3946, 3998, 4.6, -4.6], [4058, 4300, 4.2, -7.1], [4366, 4460, 4.4, -7], [4460, 4500, 4.4, -5.8], [4510, 4598, 4.4, -5.2], [4608, 4672, 4.4, -5.6], [4950, 5108, 4.6, -6.6]];
/** Fan palms in rows, and by their s along the red walk. */
const PALM_ROWS: Row[] = [[2, 60, 5, -12.2], [284, 374, 5.6, 5.9], [426, 506, 5.8, 6], [553, 602, 6, 6], [1684, 1746, 4.8, -10.4], [3731, 3816, 7, 6.4], [5320, 5322, 5, -20]], PALMS: P[] = [
  ...[2745, 2772, 2815, 2872, 2905, 2960, 3018, 3030, 3070, 3076, 3084, 3090, 3131, 3140, 3146, 3153, 3161, 3170, 3179].map((s): P => [s, -9.2]), ...[3214, 3225, 3243, 3247, 3252, 3257, 3262, 3270, 3276, 3283, 3290, 3345, 3363, 3371, 3377, 3440, 3462].map((s): P => [s, -8.9]),
  ...[4684, 4692, 4701, 4721, 4731, 4739, 4749, 4757, 4763, 4770, 4778, 4785, 4793, 4800, 4807, 4816, 4823, 4829, 4835, 4840, 4845, 4850, 4855, 4860, 4866, 4872, 4878, 4898, 4916].map((s): P => [s, -7.4]), [1236, 9.6], [1893, 7.4], [1899, 7.4], [3166, 12], [3203, 11], [4006, 25], [4014, 24], [4022, 25], [4030, 24], [4085, 13], [4112, 12], [4432, 14.6], [4440, 14.4], [4868, 11.6], [4888, 12], [5298, 11], [5314, -19], [5367, -18], [5082, 8.6], [5376, -32],
];
/** Bare ground: the car park above the cove, plots where a house has come down. */
const BARE: P[][] = [[[1964, 6.4], [1994, 6.4], [1996, 23.6], [1964, 23.6]], [[2113, -13.6], [2190, -15], [2206, -26], [2204, -38], [2113, -38]], [[2100, -40], [2132, -42], [2132, -60], [2108, -62]], [[5343, 8.6], [5412, 9], [5426, 18], [5420, 34], [5380, 40], [5346, 34]], [[2012, 38], [2030, 38], [2030, 55], [2012, 55]], [[1826, 38], [1844, 38], [1844, 56], [1826, 56]], [[960, -16], [1056, -12], [1128, -20], [1128, -76], [960, -76]], [[978, 8], [998, 8], [1000, 84], [982, 84]], [[1862, 78], [1890, 80], [1894, 100], [1864, 100]], [[511, 9], [550, 9], [550, 42], [511, 42]]];
/** Square and court [class, corners s, d …]. */
const LAID: [number, P[]][] = [
  [C.CONCRETE, [[4152, 9.6], [4196, 11], [4198, 44], [4156, 42]]], [C.PAVE, [[4152.6, 13], [4167, 13], [4169, 30], [4155, 31]]],
  [C.PAVERS, [[1184.9, -82.2], [1197.6, -83.9], [1200.6, -105.6], [1187.2, -107.7]]], [C.ROSE, [[1186, -88], [1198, -90], [1198.6, -94], [1186.4, -93]]], [C.CLAY, [[1160, -88], [1172, -89.6], [1172, -92], [1160, -90.6]]],
  [C.ROSE, [[216, -20.8], [290, -20.8], [290, -9.8], [216, -9.8]]], [C.CLAY, [[150, -62], [166, -68], [176, -50], [160, -40], [150, -46]]], [C.CLAY, [[1517, -70], [1557, -70], [1557, -51], [1521, -51]]], [C.HARD, [[1328, -66], [1346, -62], [1342, -29], [1324, -31]]], [C.CLAY, [[1319.6, -28], [1327, -28], [1327, -17.6], [1319.6, -17.6]]], [C.BRICKS, [[2273, 4], [2312, 4.4], [2310, 22], [2274, 20]]],
  [C.COBALT, [[3673, 4.6], [3698, 4.4], [3698, 18], [3673, 18.6]]], [C.BRICKS, [[3079, 9.6], [3120, 10.4], [3120, 26], [3081, 34]]], [C.ACRYLIC, [[3989.4, 10], [4003.6, 10], [4003, 39], [3988, 39]]], [C.PAVERS, [[4981.6, -28], [4996, -28], [4996, -16], [4981.6, -16]]], [C.SAND, [[3882, -28.6], [3890, -28.6], [3890, -17], [3882, -17]]], [C.SAND, [[5505, -31], [5516, -31], [5517, -18.6], [5505, -18.6]]], [C.SAND, [[428, -42], [446, -40], [449, -25], [430, -24]]],
  [C.KORDON, [[5605, -42.6], [5668, -37], [5664, -27.6], [5609, -29]]], [C.TERRACE, [[4424, 5], [4468, 5], [4468, 13.6], [4424, 13.6]]], [C.PAVE, [[888.6, -36], [894, -42], [910, -42], [917, -33], [913, -20], [903, -16.4], [893, -21]]],
];
/** Pools the map doesn't have. */
const POOLS: P[][] = [[[898.5, -20.3], [901.2, -37.7], [907.9, -36.5], [906, -19.4]], [[786.4, 32.4], [792.1, 16.8], [799.7, 18], [799.7, 30.2], [795.5, 37]], [[1886, -23.6], [1892, -23], [1892.6, -11.6], [1887, -11]], [[1605, -165], [1609, -170], [1632, -172], [1636, -167], [1632, -161], [1620, -163.4], [1609, -160]], [[1731, -178], [1735, -181], [1740, -177], [1736, -173.4]], [[2181.6, 40], [2194.6, 40], [2194.6, 44.4], [2181.6, 44.4]]];
/** Round things on the ground: [class, s, d, radius]. */
const ROUNDS: Row[] = [[C.PAVE, 3148.5, 21, 8.4], [C.PAVE, 3142, 14.4, 5.6], [C.WATER, 3148.5, 21, 6.3], [C.WATER, 3142, 14.4, 3.6], [C.RIM, 3148.5, 21, 2.4], [C.LAWN, 3148.5, 21, 1.9], [C.CLAY, 1176.7, -94.5, 6.4], [C.PAVE, 1176.7, -94.5, 2.6]];
/** Tennis courts the map doesn't have, drawn like the one with the number before them. */
const COURTS: [number, P[]][] = [[425183516, [[684.6, -80.6], [688, -66], [706.8, -70], [706, -82.6]]], [425183516, [[687.4, -98], [687.4, -86.6], [709, -84.4], [709.8, -97.4]]], [0, [[496.3, 66], [507.6, 83.5], [499.6, 88.8], [488.3, 71.3]]], [0, [[5657.9, 89.7], [5653.9, 47.2], [5669, 47.2], [5670.7, 88.8]]], [0, [[5747.5,55.6],[5758.9,54.4],[5755.2,30.8],[5743.5,32.2]]], [0, [[5249, 148.2], [5231.3, 149.4], [5229.2, 129.7], [5246.8, 128.5]]]];
/** Tennis courts mapped as pitches for other games. */
export const LARA_COURTS = new Set([425183516, 425183347]);
/** Rows of parked cars, in metres of the map: [from, to, how many are taken]. */
const ROWS: [P, P, number][] = [[[6300, -1171.6], [6365, -1098.4], 0.85], [[6310, -1176], [6323, -1167], 0.9], [[6356, -1132], [6374, -1109], 0.85], [[6415, -1018], [6455, -970], 0.85], [[6419.4, -1019.8], [6452, -982.8], 0.7], [[7522.6, 36.4], [7538.4, 76], 0.9], [[7527.4, 29], [7544, 50], 0.8], [[7547, 58], [7539.6, 73], 0.8], [[7478, 8], [7484.4, 26], 0.7], [[2955, -874.4], [2944, -927], 0.95]];
/** Nothing grows on the steps in the lawns: [x, y, radius], in metres of the map. */
const OPEN: Row[] = [[3902, -1148, 3], [6193, -1312, 14], [7555, -65, 17]];
/** The big white sunshades on the terrace of a hotel over the sea. */
const SHADES: Row[] = [[1907.1, -132.5, 5], [1904.4, -143.4, 5.8], [1899.6, -155.2, 6.4], [1892.9, -163, 5], [1887.5, -169.7, 3.4]];
/** A ditch in the Marmara's garden that is a sandy path by now, the garden between the ponds of Gezi Parkı, and the café under a round tent. */
export const DRY = 556617983;
const GARDEN = 560369238, TENTED = 556617982;
/** Climbing frames in the parks over the sea, picnic tables, and stones round the little gardens. */
const FRAMES: P[] = [[441, -34], [132, 32], [333, -57], [1194.6, -98.6], [1190.4, -87.6], [3886, -23], [4988.6, -22], [5510, -24], [2446, 90], [5189, 83], [1323.4, -23]], TABLES: P[] = [[2955, -22], [2974, -22.4], [2994, -25], [3053, -16], [3068, -32], [3071, -41], [3113, -27], [3142, -28], [3187, -24], [3229, -41], [3365, -24], [3396, -23], [3548, -14], [3580, -16], [3694, -38], [4080, -15], [4200, -28], [4416, -14], [4432, -17], [4458, -15], [4488, -16], [4532, -13], [4640, -28], [4660, -33], [4672, -27], [4760, -14], [4836, -15], [4870, -16], [4976, -16], [5030, -16], [5070, -25], [5110, -26], [5150, -28], [5330, -28], [5400, -30], [5560, -26], [5680, -24], [5590, -20]];
const STOPS = [48, 4100, 4474, 4858, 5241];
/** A theatre of four rows looking out to sea, at Düden Parkı. */
const STAGE: P = [5356, -67];
const SAFE = new Set<number>([C.ASPHALT, C.LINE, C.PARKING, C.WATER, C.RIM, C.POND, C.RIVER, C.SEA, C.STEPS]), free = (o: number) => !SAFE.has(o);

export interface Lara extends ReturnType<typeof follow> {
  /** Whether a point is in what is drawn here. */
  zone(x: number, y: number): boolean;
  outline: P[];
  here(s: number): boolean;
}

export function layLara(line: (id: number) => P[]): Lara {
  const axis: P[] = [];
  for (const id of WAYS) { let p = line(id); if (p[0][0] > p.at(-1)![0]) p = p.toReversed(); axis.push(...(axis.length ? p.slice(1) : p)); }
  const far = [0]; for (let i = 1; i < axis.length; i++) far.push(far[i - 1] + Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1]));
  const raw = (s: number): P => { const v = clamp(s, 0, far.at(-1)!); let i = 1; while (i < axis.length - 1 && far[i] < v) i++; const t = (v - far[i - 1]) / (far[i] - far[i - 1]); return [axis[i - 1][0] + (axis[i][0] - axis[i - 1][0]) * t, axis[i - 1][1] + (axis[i][1] - axis[i - 1][1]) * t]; };
  // the map's line has corners: the mean of 24 metres of it hasn't
  const steps = Array.from({ length: Math.floor(far.at(-1)!) + 1 }, (_, s): Step => {
    let x = 0, y = 0, ux = 0, uy = 0;
    for (let j = -12; j <= 12; j += 3) { const q = raw(s + j), a = raw(s + j - 4), b = raw(s + j + 4); x += q[0] / 9; y += q[1] / 9; ux += b[0] - a[0]; uy += b[1] - a[1]; }
    const l = Math.hypot(ux, uy); return { x, y, dx: ux / l, dy: uy / l };
  });
  const road = follow(steps), outline = [...START]; for (let s = 170; s <= 5700; s += 20) outline.push(road.at(s, along(REACH, s, 1)));
  outline.push(...REST);
  return { ...road, outline, zone: (x, y) => HERE && x > 2818 && x < 7912 && y > -1500 && y < 496 && inside(outline, x, y), here: s => { const [x, y] = road.at(s, 0); return x > GX - 90 && x < GX + SPAN_X + 90 && y > GY - 90 && y < GY + SPAN_Y + 90; } };
}

/** One of its pieces with a lane each way. */
export function laraRoad(p: P[], lara: Lara): Wide {
  const a = lara.sd(...p[0])?.[0] ?? 0, b = lara.sd(...p.at(-1)!)?.[0] ?? lara.long, n = Math.max(2, Math.ceil(Math.abs(b - a) / 4));
  return { p: Array.from({ length: n + 1 }, (_, i) => { const s = a + ((b - a) * i) / n; return lara.at(s, along(ROAD, s, 3)); }), width: 6.6, half: 9, lanes: [() => 1.72, () => 1.72] };
}

/** Streets drawn in OpenStreetMap along the house fronts on one side: how far they lie to the left of that. */
const STREETS: Record<number, number> = { 120217254: 2.5, 120217239: 1.2, 426551171: 1.6 };
export const isLaraStreet = (id: number) => id in STREETS;
/** Such a street where it is, still meeting the others at its ends. */
export function laraStreet(id: number, p: P[]): P[] {
  const far = [0], q: P[] = []; for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const long = far.at(-1)!, n = Math.max(2, Math.ceil(long / 6));
  for (let k = 0, i = 1; k <= n; k++) {
    const s = (long * k) / n; while (i < p.length - 1 && far[i] < s) i++;
    const [a, b] = [p[i - 1], p[i]], l = far[i] - far[i - 1], t = (s - far[i - 1]) / l, o = STREETS[id] * Math.min(1, s / 12, (long - s) / 12);
    q.push([a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * o, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * o]);
  }
  return q;
}

// ---- its houses ---------------------------------------------------------------------------------------------
/** Footprints of houses that are gone or were traced metres away: HOUSES has what stands there. */
export const REPLACED_LARA = [901139, 901143, 901298, 901241, 901303, 901348, 901356, 901351, 901349, 901398, 901395, 901457, 901399, 901446, 901448, 901513, 901519, 901518, 901516, 901611, 901779, 902153, 902085, 901096, 901101, 901141, 901237, 426766017, 426752896, 554753961, 554753963, 902527, 1433519749, 554753965, 902797, 902798, 902800, 902874, 441769564, 814148757, 903288, 903289, 903361, 903147, 903892, 904208, 904207, 693737080, 442230301, 905038, 905044, 905045, 905133, 905132, 905172, 905175, 905207, 905169, 905212, 901664, 1073367416];
/** Of the others: storeys, and what covers them: ten more where the roof is a pitched one. */
const TOLD = measured<Record<string, [number, number]>>("lara-houses.json", {});
/** White, sand, grey, slate, brown, old tiles, new tiles, sheets. */
const ROOFS = [0xf3efe7, 0xdccfbc, 0x9b9ea2, 0x686c72, 0x9d827a, 0xb5705c, 0xcb8462, 0xc3c8ca], WALLS = [0xf4f1ea, 0xf6f4ee, 0xefe6d6, 0xf3e8cc, 0xe9e4da, 0xf1e2c4, 0xe3ddd2, 0xf4efe2, 0xd9d6d0, 0xf0dcc0];
/** Those that aren't pale. */
const PAINTED: Record<number, number> = { 1433519765: 0xb5402f, 1433519766: 0xb5402f, 1376976220: 0x9db8d8, 1376976219: 0x9db8d8, 426766018: 0x4b4f55, 1354968885: 0x8fa86a, 1354968884: 0xe3c46a, 426766043: 0xe3b866, 669771650: 0x4f8f92, 648255495: 0x7f8b94, 1433519983: 0x6f7f8c, 669771634: 0xb9bdbe, 1376976221: 0xd9a583, 669771675: 0x5f86a8, 901189: 0x8a7a6a, 904475: 0xe9e4da };
export const look = (id: number, floors: number, roof: number): Known => {
  const s = id % 1000003, low = floors < 2, hip = roof > 9;
  if (id === TENTED) return { floors: 1, wall: Wall.GLASS, wc: 0xe6dccb, rc: 0xcdbb9f, roof: Roof.HIP, floor: 3.6 };
  return { floors, wall: low ? (hash(s, 1300) < 0.6 ? Wall.GLASS : Wall.PLAIN) : Wall.FLATS, wc: PAINTED[id] ?? pick(WALLS, hash(s, 1301)), rc: ROOFS[roof % 10], roof: hip ? Roof.HIP : (roof === 7 && floors < 6) || (low && roof > 1) ? Roof.METAL : Roof.FLAT, floor: low ? 4 : 3.05 };
};
const FIRST = 995000;   // numbers for the ones of HOUSES
export const knownLara = (id: number): Known | undefined => {
  const mine = HOUSES[id - FIRST]; if (mine) return look(id, mine[0], mine[1]);
  const t = TOLD[id]; return t && look(id, ...t);
};
export const laraHouses = (lara: Lara) => HERE ? HOUSES.map((h, i) => { const p: P[] = []; for (let k = 2; k < h.length; k += 2) p.push(lara.at(h[k], h[k + 1])); return { id: FIRST + i, p: area(p) < 0 ? p.reverse() : p, t: { building: "yes" } as Record<string, string> }; }) : [];

// ---- its ground ---------------------------------------------------------------------------------------------
export function laraGround(paint: Kit["paint"], lara: Lara, line: (id: number) => P[]): Court[] {
  if (!HERE) return [];
  const quad = (s0: number, s1: number, a0: number, a1: number, b0: number, b1: number, c: number, only?: (o: number) => boolean) => { if (lara.here(s0)) paint([lara.at(s0, b0), lara.at(s1, b1), lara.at(s1, a1), lara.at(s0, a0)], c, only); };
  /** A strip between two lines along the road, the first one further inland. */
  const strip = (a: number, b: number, from: (s: number) => number, to: (s: number) => number, c: number, only?: (o: number) => boolean, step = 3) => { for (let s = a; s < b - 0.01; s += step) { const e = Math.min(b, s + step); if (from(s) - to(s) > 0.05 || from(e) - to(e) > 0.05) quad(s, e, from(s), from(e), to(s), to(e), c, only); } };
  const col = (t: Row[], k: number) => (s: number) => along(t, s, k), n = col(ROAD, 1), k = col(ROAD, 2), mid = col(ROAD, 3), top = col(CYCLE, 1), low = col(CYCLE, 2), END = 5746;
  for (const p of BARE) paint(p.map(q => lara.at(...q)), C.DUNE, free);
  // pavements, the strip that is planted between road and cycle path, both paths
  strip(0, 5204, col(NORTH, 1), n, C.BRICKS, free); strip(5204, END, col(NORTH, 1), n, C.KORDON, free);
  strip(0, END, k, top, C.LAWN);
  strip(2, 122, low, s => low(s) - 0.5, C.RIM, free); strip(122, 5112, col(WALK, 1), col(WALK, 2), C.ROSE); strip(4056, 5112, low, col(WALK, 1), C.LAWN); strip(5112, 5222, low, s => low(s) - 0.4, C.RIM);
  strip(5222, END, low, col(SLABS, 1), C.RIM); strip(5222, END, col(SLABS, 1), col(SLABS, 2), C.KORDON); for (let s = 5226; s < END; s += 8.1) strip(s, s + 1.1, col(SLABS, 1), col(SLABS, 2), C.PAVERS); for (let s = 5208; s < END; s += 8.1) strip(s, s + 1.1, col(NORTH, 1), n, C.PAVERS, o => o === C.KORDON);
  strip(-3, END, n, k, C.ASPHALT); strip(-3, END, top, low, C.CYCLE);
  for (const [c, p] of LAID) paint(p.map(q => lara.at(...q)), c, free);
  for (const q of thick(line(DRY), 2.6)) paint(q, C.PATH, o => free(o) || o === C.POND || o === C.RIVER);
  { const p = line(GARDEN), low = Math.min(...p.map(q => q[1])), high = Math.max(...p.map(q => q[1])), left = Math.min(...p.map(q => q[0])), right = Math.max(...p.map(q => q[0])); paint(p, C.LAWN); for (let y = low + 5; y < high - 8; y += 1.7) for (const q of thick([[left + 5, y], [(left + right) / 2, y - 0.8], [right - 6, y]], 0.5)) paint(q, C.CLAY, o => o === C.LAWN); for (const q of thick([[left + 3, high - 7], [right - 3, high - 8]], 1.8)) paint(q, C.CLAY, o => o === C.LAWN); }
  for (const [s, r] of [[3082, 9.4], [5189, 7]]) { const [x, y] = lara.at(s, s > 5000 ? 83 : -28); paint(disc(x, y, r, 28), C.LAWN, free); for (const q of thick([...disc(x, y, r, 28), disc(x, y, r, 28)[0]], 0.7)) paint(q, C.RIM, free); }
  { const [x, y] = lara.at(2670, 6); for (const [r, c] of [[6.2, C.CLAY], [4.4, C.LAWN], [2.4, C.CLAY]]) paint(disc(x, y, r, 24), c, free); }
  for (const p of POOLS) { const q = p.map(v => lara.at(...v)); for (const e of thick([...q, q[0]], 2.4)) paint(e, C.PAVE, free); paint(q, C.WATER); }
  for (const [c, s, d, r] of ROUNDS) paint(disc(...lara.at(s, d), r, 28), c, o => free(o) || o === C.WATER);
  const courts = COURTS.flatMap(([id, p]) => tennis(paint, id, p.map(q => lara.at(...q))));
  // low steps in the lawn of Fener Parkı, looking inland; and those of the theatre
  for (const r of [7.6, 11, 13.6, 16]) for (let a = 2.9; a < 4.5; a += 0.12) { const at = (q: number, v: number): P => [6199.6 + Math.cos(v) * q, -1306.6 + Math.sin(v) * q]; paint([at(r - 0.8, a), at(r, a), at(r, a + 0.13), at(r - 0.8, a + 0.13)], C.PLAZA, o => free(o) && o !== C.PATH); }
  paint(disc(6199.6, -1306.6, 1.7, 16), C.RIM, free); paint(disc(6199.6, -1306.6, 1.1, 14), C.WATER, o => o === C.RIM);
  for (let r = 14; r > 5; r -= 3) for (let a = 0.35; a < 2.8; a += 0.16) { const at = (q: number, v: number): P => lara.at(STAGE[0] + Math.cos(v) * q, STAGE[1] + Math.sin(v) * q * 1.15); paint([at(r - 1.3, a), at(r, a), at(r, a + 0.17), at(r - 1.3, a + 0.17)], C.PLAZA, free); }
  paint(disc(...lara.at(...STAGE), 4.4, 20), C.PAVE, free);
  // where gates and streets go through
  for (const [a, b] of GATES) { strip(a, b, k, top, C.ASPHALT); strip(a, b, s => top(s) + 0.2, s => (s > 122 && s < 5112 ? along(WALK, s, 2) : low(s)) - 0.2, C.OCHRE); strip(a, b, s => (s > 122 && s < 5112 ? along(WALK, s, 2) : low(s)) - 0.2, s => low(s) - 6, C.ASPHALT, free); }
  for (const [a, b] of ZEBRAS) { strip(a, b, k, s => along(WALK, s, 2), C.SIGNAL); strip(a, b, s => along(WALK, s, 2), s => low(s) - 7, C.ASPHALT, free); for (let s = a + 0.6; s < b - 0.6; s += 1.7) strip(s, s + 0.8, s => k(s) - 0.4, s => along(WALK, s, 2) + 0.4, C.LINE); }
  // kerb stones by turns red and white; the gates have none
  const gate = (s: number) => [...GATES, ...ZEBRAS].some(g => s > g[0] - 1 && s < g[1]), stone = (o: number) => o !== C.ASPHALT && o !== C.PARKING && o !== C.LINE;
  for (let s = 0; s < 5200; s++) { const c = s & 1 ? C.SIGNAL : C.RIM; strip(s, s + 1, t => n(t) + 0.36, n, c, stone, 1); if (!gate(s)) { strip(s, s + 1, k, t => k(t) - 0.36, c, undefined, 1); if (s > 122 && s < 5112) strip(s, s + 1, t => along(WALK, t, 2), t => along(WALK, t, 2) - 0.3, c, free, 1); } }
  strip(5200, END, t => n(t) + 0.3, n, C.RIM, stone); strip(5200, END, k, t => k(t) - 0.3, C.RIM);
  // lines: broken in the middle, solid along the edge; white edges and dashes on the cycle path
  const road = (o: number) => o === C.ASPHALT, blue = (o: number) => o === C.CYCLE, near = (s: number) => [...CROSS, ...LIGHTS].some(c => Math.abs(c - s) < 5);
  for (let s = 14; s < 5728; s += 9) if (!near(s + 1.5)) strip(s, s + 3.4, t => mid(t) + 0.15, t => mid(t) - 0.15, C.LINE, road, 3.4);
  strip(0, 104, () => -3.55, () => -3.8, C.LINE, road); strip(2780, 3655, t => k(t) + 0.55, t => k(t) + 0.32, C.AMBER, road);
  for (let s = 0; s < END; s += 4.5) if (!gate(s)) { strip(s, s + 1.7, t => (top(t) + low(t)) / 2 + 0.1, t => (top(t) + low(t)) / 2 - 0.1, C.LINE, blue, 1.7); }
  strip(0, END, top, t => top(t) - 0.2, C.LINE, blue); strip(0, END, t => low(t) + 0.2, low, C.LINE, blue);
  for (const s of [...CROSS, ...LIGHTS]) { const a = n(s) - 0.7, b = Math.max(k(s), mid(s) - 3.9) + 0.4; strip(s - 2.2, s + 2.2, () => a + 0.5, () => b - 0.3, C.ASPHALT, o => o === C.LINE); for (let d = a; d > b; d -= 1.05) quad(s - 1.7, s + 1.7, d + 0.28, d + 0.28, d - 0.28, d - 0.28, C.LINE, road); }
  for (const [a, b, d, way] of BAYS) if (way) { const lean = way === 1 ? 1.5 : 0, inland = d > 0, soft = (o: number) => o === C.ASPHALT || o === C.BRICKS || o === C.TERRACE; for (let s = a; s <= b; s += way === 1 ? 3.1 : 2.6) if (lara.here(s)) for (const q of thick([lara.at(s - lean, d + 2.2), lara.at(s + lean, d - 2.2)], 0.2, false)) paint(q, inland && s > 4000 ? C.LINE : C.AMBER, soft); }
  return courts;
}
/** The way for bicycles through Düden Parkı: OpenStreetMap ways. */
export const CYCLEWAYS = [431562304, 1330565335, 830085701];

/** Mown lawns between the towers, inland of what satellite images were read for; land cover maps have them as dry grass or as a field. */
const MEADOWS: [number, P[]][] = [[C.LAWN, [[7258, 88], [7320, 120], [7377, 43], [7313, 3]]], [C.LAWN, [[7200, 36], [7256, 56], [7312, 0], [7232, -66]]], [C.GRASS, [[7588, 300], [7650, 400], [7704, 372], [7704, 300], [7640, 284]]]];

const SEEN = await seen("lara-ground.png", 2790, 530, 5160, HERE);
/** Lawns and bare ground as they are, round the houses and in the parks. After the yards are laid out. */
export function laraSoil(cls: Uint8Array, lara: Lara, coastAt: (x: number, y: number) => number) {
  if (!HERE) return;
  const wild = new Set<number>([C.FIELD, C.CROPS, C.GRASS, C.DUNE, C.MAQUIS, C.WOODS, C.GROVE]), grid = { x0: GX, y0: GY, res: G, w: GW, h: GH };
  for (const [c, p] of MEADOWS) fillPoly(grid, p, (iy, a, b) => { for (let i = iy * GW + a; i <= iy * GW + b; i++) if (wild.has(cls[i])) cls[i] = c; });
  seenSoil(cls, lara.outline, SEEN, coastAt);
}

// ---- what stands on it --------------------------------------------------------------------------------------
type Hand = Kit & { classAt(x: number, y: number): number; coastAt(x: number, y: number): number; clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void };
/** Every crown wider than two metres: [x, y, radius]. */
const TREES = HERE ? measured<Row[]>("lara-trees.json", []) : [];

const AROUND = Array.from({ length: 8 }, (_, k): P => [Math.cos(k * 0.785), Math.sin(k * 0.785)]);

export function laraShapes(kit: Hand, lara: Lara, paths: P[][]) {
  if (!HERE) return;
  const { add, box, heightAt, classAt, coastAt, clear, person, car } = kit, { turn, prism } = builder(kit), at = lara.at;
  const inKit = (x: number, y: number) => x > GX + 8 && x < GX + SPAN_X - 8 && y > GY + 8 && y < GY + SPAN_Y - 8, seen = (s: number, d = 0) => lara.here(s) && inKit(...at(s, d)), across = (s: number): P => { const [x, y] = lara.way(s); return [-y, x]; }, high = (s: number, d: number) => heightAt(...at(s, d));
  const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ roof: Roof.PLAIN, wc, rc, ...o });
  const block = (s: number, d: number, l: number, w: number, b: number, t: number, o: Partial<Prism>) => box(...at(s, d), lara.way(s), l, w, b, t, o);
  const bush = (x: number, y: number, r: number, h: number, seed: number) => add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind: "bush", seed });
  const paved = (x: number, y: number) => { const c = classAt(x, y); return c === C.ASPHALT || c === C.LINE || c === C.CYCLE || c === C.WATER || c === C.POND || c === C.SEA || c === C.PARKING; };

  // ---- cafés and restaurants
  for (const [a, b, d0, d1, kind, c, h] of TERRACES) {
    const s = (a + b) / 2, d = (d0 + d1) / 2; if (!seen(s, d)) continue;
    const g = Math.max(high(a, d), high(b, d), high(s, d0), high(s, d1)), u = lara.way(s), v = across(s), l = b - a, w = d1 - d0, seed = Math.round(a * 3 + d0);
    const spot = (t: number, o: number): P => at(a + l * t, d0 + w * o), tables = (n: number) => { for (let k = 0; k < n; k++) { const [x, y] = spot(0.08 + hash(seed, k, 1302) * 0.84, 0.14 + hash(seed, k, 1303) * 0.72), q = heightAt(x, y); box(x, y, u, 1.1, 0.8, q, q + 0.75, plain(0x7a5a42, pick([0xf4efe4, 0xc99a6a, 0xe9dcc2], hash(seed, k, 1304)), { airy: true })); if (hash(seed, k, 1305) < 0.6) person(x + u[0] * 0.9, y + u[1] * 0.9, seed + k); } };
    if (kind === CLOTH) {   // strips of canvas side by side, on thin posts
      const n = Math.max(1, Math.round(l / 2.7)); tables(Math.round((l * w) / 14));
      for (let k = 0; k < n; k++) box(...spot((k + 0.5) / n, 0.5), u, l / n - 0.14, w, g + h - 0.22, g + h + (k & 1 ? 0 : 0.1), plain(c, k & 1 ? c : c - (c & 0xf0f0f0 ? 0x080808 : 0)));
      for (let k = 0; k <= n; k += 2) for (const o of [0.03, 0.97]) turn(...spot(clamp(k / n, 0.01, 0.99), o), [[g - 0.6, 0.09], [g + h - 0.2, 0.09]], 0x4b4f54);
    } else if (kind === HALL) { const [x, y] = at(s, d); box(x, y, u, l, w, g - 1, g + h, { wall: Wall.GLASS, wc: 0x6f7c84, rc: c, roof: Roof.FLAT, floor: h }); }
    else if (kind === SHEET) { const [x, y] = at(s, d); box(x, y, u, l, w, g - 1, g + h, { wall: hash(seed, 1306) < 0.5 ? Wall.GLASS : Wall.PLAIN, wc: 0xcfc9bd, rc: c, roof: Roof.METAL, floor: h }); }
    else if (kind === SUN || kind === PORT) { const [x, y] = at(s, d), side = l > w; box(x, y, u, l, w, g + h - 0.2, g + h, { roof: kind === SUN ? Roof.SOLAR : Roof.PLAIN, wc: c, rc: kind === SUN ? 0xb9c0c4 : c, airy: true }); if (kind === PORT) for (let t = 1.6; t < Math.max(l, w) - 1; t += 2.7) if (hash(seed, Math.round(t * 10), 1330) < 0.75) car(...spot(side ? t / l : 0.5, side ? 0.5 : t / w), side ? v : u, seed + Math.round(t * 10)); for (let t = Math.min(2, l / 2); t < l; t += 5.4) for (const o of [0.12, 0.88]) turn(...spot(t / l, o), [[g - 0.4, 0.11], [g + h - 0.2, 0.11]], 0x8a9296); }
    else if (kind === TENTS) {   // little pyramids, about four metres a side
      const n = Math.max(1, Math.round(l / 4.4)), m = Math.max(1, Math.round(w / 4.4)); tables(n * m);
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [x, y] = spot((i + 0.5) / n, (j + 0.5) / m); box(x, y, u, l / n - 0.2, w / m - 0.2, g + h - 0.6, g + h - 0.35, { roof: Roof.HIP, slope: 0.5, wc: c, rc: c }); box(x, y, u, 0.16, 0.16, g - 0.5, g + h, plain(0x6b4a33)); }
    } else if (kind === PARASOLS) for (let k = 0, n = Math.max(1, Math.round((l * w) / 11)), row = Math.max(1, Math.round(Math.sqrt((n * w) / l))); k < n; k++) {
      const [x, y] = spot((Math.floor(k / row) + 0.5) / Math.ceil(n / row), ((k % row) + 0.5) / row), q = heightAt(x, y); if (paved(x, y)) continue;
      turn(x, y, [[q, 0.08], [q + 2.2, 0.08]], 0x6b4a33); turn(x, y, [[q + 2.2, 1.5], [q + 2.4, 1.44], [q + 2.9, 0.1]], c); for (const e of [-0.8, 0.8]) box(x + v[0] * e, y + v[1] * e, u, 0.6, 0.6, q, q + 0.7, plain(0x7a5a42, 0xe9dcc2, { airy: true })); if (hash(seed, k, 1307) < 0.45) person(x + u[0], y + u[1], seed + 90 + k);
    }
  }
  for (const [s, d, up, text, ink, board] of NAMES) if (seen(s, d)) {
    const cell = 0.36, l = breadth(text) * cell + 1, g = high(s, d); block(s, d, l, 0.3, g + up, g + up + 2.3, plain(board, board, { sign: { text, colours: [ink], cell, rise: 0.36, left: 0.5, up: 0.24 }, bright: true })); for (const e of [-0.4, 0.4]) block(s + l * e, d + 0.2, 0.2, 0.2, g - 0.4, g + up, plain(0x4b4f54));
  }

  // ---- green: hedges, oleanders in flower, palms, and every tree where it grows
  for (const [a, b] of HEDGES) for (let s = a; s < b; s += 1.1) { const [x, y] = at(s, (along(ROAD, s, 2) + along(CYCLE, s, 1)) / 2); if (seen(s) && !paved(x, y)) bush(x, y, 0.62 + hash(Math.round(s * 9), 1308) * 0.16, 0.8, Math.round(s * 9)); }
  for (const [a, b, step, d] of OLEANDERS) for (let s = a; s < b; s += step) { const [x, y] = at(s, d), k = Math.round(s * 7); if (!seen(s) || paved(x, y)) continue; bush(x, y, 0.8 + hash(k, 1309) * 0.4, 1.5 + hash(k, 1310) * 1.1, k); if (hash(k, 1311) < 0.6) for (let i = 0; i < 4; i++) { const h = heightAt(x, y) + 1.4 + hash(k, i, 1312) * 0.9; turn(x + (hash(k, i, 1313) - 0.5) * 1.3, y - 0.35 - hash(k, i, 1314) * 0.4, [[h, 0.22], [h + 0.3, 0.12]], i & 1 ? 0xe58fa8 : 0xd96a8c); } }
  const palms = [...PALMS]; for (const [a, b, step, d] of PALM_ROWS) for (let s = a; s < b; s += step) palms.push([s, d]);
  for (const [s, d] of palms) { const [x, y] = at(s, d), k = Math.round(s * 3 + d); if (seen(s, d) && !paved(x, y) && clear(x, y, 0.5)) add({ k: "palm", x, y, b: heightAt(x, y), h: (Math.abs(d - 6) < 0.6 ? 4 : 6.4) + hash(k, 1315) * 2.6, r: 2.3 + hash(k, 1316) * 0.5, seed: k }); }
  for (const [x, y, was] of TREES) {
    if (!inKit(x, y) || OPEN.some(o => Math.hypot(o[0] - x, o[1] - y) < o[2])) continue;
    const q = lara.sd(x, y), k = Math.round(x * 10 + y * 3), c = classAt(x, y), z = hash(k, 1317);
    if (paved(x, y) && !(c === C.ASPHALT && was > 2.2 && q && Math.abs(q[1]) > 12)) { if (!q || was < 1.6 || c === C.SEA || c === C.WATER || c === C.POND) continue; }
    // a trunk never stands on the road or the paths, though its crown may hang over them
    let px = x, py = y, r = Math.min(was, 4.6);
    if (q && q[1] < along(ROAD, clamp(q[0], 0, 5731), 1) + 0.8 && q[1] > along(CYCLE, clamp(q[0], 0, 5731), 2) - 0.4) { const s = clamp(q[0], 0, 5731), top = along(ROAD, s, 1), gap = (along(ROAD, s, 2) + along(CYCLE, s, 1)) / 2, planted = along(ROAD, s, 2) - along(CYCLE, s, 1) > 0.7, d = q[1] > 0 ? top + 1.4 : planted && r < 1.8 ? gap : along(s > 122 && s < 5112 ? WALK : SLABS, s, 2) - 1.5; if (d === gap) r = Math.min(r, 1.3); [px, py] = at(s, d); if (paved(px, py)) continue; }
    if (!clear(px, py, 0.5) || (r < 1.7 && !clear(px, py, 1))) continue;
    while (r > 1.7 && !clear(px, py, r * 0.55)) r *= 0.86;
    // a street is seen between the crowns: they reach no further than a parked car over it
    while (r > 1.2 && AROUND.some(([u, v]) => classAt(px + u * (r - 0.8), py + v * (r - 0.8)) === C.ASPHALT)) r *= 0.88;
    if (r < 1.3 && AROUND.some(([u, v]) => classAt(px + u * 0.9, py + v * 0.9) === C.ASPHALT)) continue;
    if (r < 1.3) { bush(px, py, r, r * 1.3, k); continue; }
    const s = q?.[0] ?? 0, pines = !!q && q[1] < -9 && ((s > 880 && s < 1180) || (s > 2440 && s < 3020) || (s > 3640 && s < 3680)), kind = pines && z < 0.7 ? "pine" : z < 0.03 && r < 2.4 ? "cypress" : z < 0.3 ? "citrus" : "leaf";
    if (kind === "cypress") r = Math.min(r, 1.3);
    add({ k: "tree", x: px, y: py, b: heightAt(px, py), r, h: r * (kind === "pine" ? 2.1 : kind === "cypress" ? 5 : 1.5) + (r > 2 ? 1.6 : 0.6), kind, seed: k });
  }

  // ---- along the road: cars in the bays, lamps, stops, lights, people
  for (const [a, b, d, way, taken] of BAYS) for (let s = a + 1.5; s < b - 1; s += way === 0 ? 5.6 : way === 1 ? 3.1 : 2.6) {
    const k = Math.round(s * 5), u = lara.way(s), n = across(s), [x, y] = at(s, d); if (!seen(s, d) || hash(k, 1318) > taken || CROSS.some(c => Math.abs(c - s) < 5)) continue;
    const e = d > 0 ? 1 : -1; car(x, y, way === 0 ? (e < 0 ? u : [-u[0], -u[1]]) : way === 2 ? n : [u[0] * 0.56 * -e + n[0] * 0.83 * e, u[1] * 0.56 * -e + n[1] * 0.83 * e], k, hash(k, 1319) < 0.4 ? 0xf4f4f2 : undefined);
  }
  for (const [i, [a, b, taken]] of ROWS.entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = 0; t < l; t += 2.65) { const k = i * 100 + Math.round(t * 3), x = a[0] + u[0] * t, y = a[1] + u[1] * t; if (inKit(x, y) && hash(k, 1331) < taken) car(x, y, [u[0] * 0.3 - u[1] * 0.95, u[1] * 0.3 + u[0] * 0.95], k, hash(k, 1332) < 0.4 ? 0xf4f4f2 : undefined); } }
  for (const [s, d, r] of SHADES) if (seen(s, d)) { const [x, y] = at(s, d), b = heightAt(x, y); turn(x, y, [[b, 0.16], [b + 3.2, 0.16]], 0xb9bfc2); turn(x, y, [[b + 3.2, r], [b + 3.4, r * 0.96], [b + 4.7, 0.2]], 0xf6f4ee); for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.6; box(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, [1, 0], 1, 1, b, b + 0.7, plain(0x7a5a42, 0xf4efe4, { airy: true })); } }
  const lamp = (s: number, d: number, h: number, arm: number) => { const q = [0, 2.5, -2.5, 5, -5].map(o => s + o).find(t => seen(t, d) && clear(...at(t, d), 0.3) && !paved(...at(t, d))); if (q === undefined) return; const [x, y] = at(q, d), b = heightAt(x, y); add({ k: "lamp", x, y, b, h, warm: true }); if (arm) add({ k: "limb", from: [x, y, b + h - 0.4], to: [...at(q, d + arm), b + h + 0.1], r0: 0.09, r1: 0.07, c: 0xb9bfc2, dark: true, airy: true }); };
  for (let s = 16; s < 5740; s += 33) lamp(s, along(ROAD, s, 1) + 0.9, 8.6, -2.4);
  for (let s = 2700; s < 5740; s += 27) lamp(s + 12, along(s < 5112 ? WALK : SLABS, s, 2) - 0.9, 4.2, 0);
  for (const s of STOPS) { const d = s < 100 ? 6 : (s < 5112 ? along(WALK, s, 2) : along(SLABS, s, 2)) - 1.4, e = d > 0 ? 1 : -1; if (!seen(s, d)) continue; const g = high(s, d); block(s, d + e * 0.7, 5, 0.14, g, g + 2.3, plain(0x9fc3cf, 0x7d99a4)); for (const o of [-2.4, 2.4]) block(s + o, d, 0.14, 1.5, g, g + 2.3, plain(0x8fb4c2, 0x7d99a4)); block(s, d, 5.6, 2, g + 2.4, g + 2.65, plain(0x2f6f9f, 0xe9eef0)); block(s, d + e * 0.3, 3.6, 0.45, g + 0.35, g + 0.5, plain(0xb0763f, 0xc98b4e, { airy: true })); person(...at(s - 1, d - e * 0.5), s); person(...at(s + 1.3, d - e * 0.4), s + 1); }
  for (const s of LIGHTS) for (const [o, d] of [[4.6, along(ROAD, s, 1) + 0.8], [-4.6, along(ROAD, s, 2) - 0.7]]) if (seen(s)) { const [x, y] = at(s + o, d), b = heightAt(x, y); turn(x, y, [[b, 0.1], [b + 3.4, 0.1]], 0x4c555b); box(x, y, [1, 0], 0.42, 0.42, b + 2.6, b + 3.9, plain(0x23282c, 0x2d3338)); for (const [i, c] of [0x39d06a, 0xe5392f].entries()) box(x, y - 0.25, [1, 0], 0.3, 0.1, b + 2.75 + i * 0.7, b + 3.05 + i * 0.7, plain(c, c, { neon: i ? undefined : c })); }
  // a steel rail between cycle path and walk
  for (const [a, b] of [[4504, 4598], [4702, 4894]]) for (let s = a; s < b; s += 3) if (seen(s)) { const d = along(CYCLE, s, 2) - 0.35, g = high(s, d); block(s + 1.5, d, 3.04, 0.16, g + 0.4, g + 0.78, plain(0xaab1b4, 0xd3d8da)); block(s, d, 0.16, 0.16, g, g + 0.6, plain(0x8a9296)); }
  for (let s = 10; s < 5740; s += 5.5) for (const side of [1, -1]) {
    const k = Math.round(s * 2) + side, [d0, d1] = side > 0 ? [along(ROAD, s, 1) + 0.8, along(NORTH, s, 1) - 0.4] : s < 122 ? [1, 0] : s < 5112 ? [along(WALK, s, 1) - 0.3, along(WALK, s, 2) + 0.3] : s < 5222 ? [1, 0] : [along(SLABS, s, 1) - 0.4, along(SLABS, s, 2) + 0.4]; if (d0 > d1 && side > 0) continue; if (d0 === 1 && d1 === 0) continue;
    const [x, y] = at(s + hash(k, 1320) * 4, d0 + (d1 - d0) * hash(k, 1321)); if (seen(s) && hash(k, 1322) < (side > 0 ? 0.34 : 0.42) && clear(x, y, 0.5) && !paved(x, y)) person(x, y, k + 40000);
  }
  for (let s = 60; s < 5700; s += 74) { const d = (along(CYCLE, s, 1) + along(CYCLE, s, 2)) / 2, [x, y] = at(s, d), u = lara.way(s), b = heightAt(x, y); if (!seen(s) || hash(s, 1323) > 0.75) continue; box(x, y, u, 1.7, 0.14, b + 0.3, b + 0.75, plain(pick([0x2d3238, 0xc8372d, 0xf0c33c], hash(s, 1324)))); person(x, y, s + 41000); }

  // ---- the parks over the sea
  for (const [i, q] of FRAMES.entries()) if (seen(...q)) {   // a tower with a red roof and a slide, swings beside it
    const [x, y] = at(...q), b = heightAt(x, y), u = lara.way(q[0]), n = across(q[0]); box(x, y, u, 2, 2, b, b + 1.8, plain(0x2f6fae, 0xe0b880)); box(x, y, u, 2.4, 2.4, b + 3.2, b + 3.4, { roof: Roof.HIP, slope: 0.8, wc: 0xd23b2e, rc: 0xd9482f }); for (const e of [-0.9, 0.9]) for (const f of [-0.9, 0.9]) turn(x + e, y + f, [[b, 0.1], [b + 3.2, 0.1]], 0xf0b23c);
    for (let k = 0; k < 6; k++) box(x + u[0] * (1.3 + k * 0.55), y + u[1] * (1.3 + k * 0.55), u, 0.7, 0.9, b, b + 1.7 - k * 0.28, plain(i & 1 ? 0xf0c33c : 0xe5502f)); const sx = x - u[0] * 4 + n[0], sy = y - u[1] * 4 + n[1]; box(sx, sy, u, 3.4, 0.18, b + 2.2, b + 2.42, plain(0x3f9a4f)); for (const e of [-1.7, 1.7]) box(sx + u[0] * e, sy + u[1] * e, n, 1, 0.16, b, b + 2.3, plain(0x3f9a4f)); for (const e of [-0.8, 0.8]) box(sx + u[0] * e, sy + u[1] * e, u, 0.6, 0.3, b + 0.5, b + 0.64, plain(0x2d3238)); person(x + 2.4, y - 2, i + 42000); person(sx - 1, sy - 1.6, i + 42100);
  }
  const bench = (x: number, y: number, u: P, k: number) => { const b = heightAt(x, y); box(x, y, u, 1.9, 0.5, b + 0.36, b + 0.5, plain(0x9a5f34, 0xb9773f)); box(x - u[1] * 0.24, y + u[0] * 0.24, u, 1.9, 0.1, b + 0.5, b + 0.95, plain(0x9a5f34, 0xb9773f)); for (const e of [-0.75, 0.75]) box(x + u[0] * e, y + u[1] * e, u, 0.12, 0.5, b, b + 0.4, plain(0x3a3f44)); if (hash(k, 1325) < 0.35) person(x + u[0] * 0.3, y + u[1] * 0.3 - 0.4, k); };
  for (const [i, q] of TABLES.entries()) { const [x, y] = at(...q); if (!seen(...q) || !clear(x, y, 1.4) || paved(x, y)) continue; const u = lara.way(q[0]), b = heightAt(x, y); box(x, y, u, 2, 0.8, b + 0.62, b + 0.76, plain(0x9a6a3e, 0xc99a5e)); box(x, y, u, 0.3, 0.6, b, b + 0.62, plain(0x7a5236)); for (const e of [-0.85, 0.85]) box(x - u[1] * e, y + u[0] * e, u, 2, 0.34, b + 0.32, b + 0.44, plain(0x8a5a34, 0xb98a52)); if (i % 3 === 0) person(x - u[1] * 1.2, y + u[0] * 1.2, i + 43000); }
  for (let s = 3444; s < 5740; s += 37) { if (s > 5112 && s < 5222) continue; const d = along(s < 5112 ? WALK : SLABS, s, 2) - 0.7, [x, y] = at(s, d); if (seen(s, d) && clear(x, y, 1) && !paved(x, y)) bench(x, y, lara.way(s), s + 44000); }
  // paths: benches beside them, and a wooden rail where the cliff begins
  for (const l of paths) {
    walk(l, 26, 9, (x, y, dx, dy, t) => { const px = x - dy * 1.7, py = y + dx * 1.7, k = Math.round(x * 3 + t); if (inKit(px, py) && lara.zone(px, py) && coastAt(px, py) < 190 && clear(px, py, 1) && (classAt(px, py) === C.LAWN || classAt(px, py) === C.DUNE)) bench(px, py, dy > 0 ? [-dx, -dy] : [dx, dy], k + 45000); });
    walk(l, 2.4, 1.2, (x, y, dx, dy) => {
      if (!inKit(x, y) || !lara.zone(x, y)) return;
      const near = coastAt(x, y), side = coastAt(x - dy * 5, y + dx * 5) < coastAt(x + dy * 5, y - dx * 5) ? 1 : -1, px = x - dy * side * 1.5, py = y + dx * side * 1.5; if (near > 27 || near < 8 || coastAt(px, py) > near - 0.7 || paved(px, py) || classAt(px, py) === C.PATH || !clear(px, py, 0.2)) return;
      const b = heightAt(px, py); if (b < 14) return; for (const h of [0.5, 0.95]) box(px, py, [dx, dy], 2.42, 0.1, b + h, b + h + 0.12, plain(0x7a4a30, 0x9a6240)); box(px, py, [dx, dy], 0.16, 0.16, b - 0.4, b + 1.15, plain(0x6b4028, 0x8a5636));
    });
  }
  { const [x, y] = at(5189.6, -11.4), b = heightAt(x, y); if (seen(5189)) { box(x, y, [0.7, 0.7], 1.7, 1.2, b, b + 4, { wall: Wall.STONE, wc: 0xc9ac84, rc: 0xdcc39c }); for (let k = 0; k < 7; k++) { const a = k * 0.9; prism(disc(x + Math.cos(a) * 3, y + Math.sin(a) * 1.6 - 1, 0.7 + hash(k, 1326) * 0.5, 7), b - 0.3, b + 0.5 + hash(k, 1327) * 0.5, plain(0xd9ccb4, 0xe9dfcc)); } } }
}
