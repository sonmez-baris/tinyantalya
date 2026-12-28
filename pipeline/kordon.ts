// Konyaaltı's shore from Olbia Meydanı to the port, metre by metre. Everything here is measured on satellite images that
// were straightened along the cycle path: `s` runs from Beach Park's end to the river and, from 5000 on, from the
// river to the port; `d` runs from the cycle path to the sea.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, clamp, disc, hash, smooth, thick } from "./grid.ts";
import * as WEST from "./halkplaji.ts";
import { pick } from "./props.ts";
import { C, Roof, Tex, Wall } from "./shapes.ts";

type Row = number[];
/** OpenStreetMap ways: the cycle path in two pieces, laid head to tail. */
export const CYCLE = [732953408, 675668450];
/** The boulevard's pieces: two-way ones, and the sides that part round a car park. */
const BOTH = new Set([598497213, 552973146, 598497212, 598497211, 598497210, 599126134, 599126131, 598497207, 598497208, 599126123, 598497206, 598497209, WEST.ROAD_WAY]), LANDWARD = new Set([599126130, 599126124]), SEAWARD = new Set([968503052, 599126125]);
/** Turns between two sides, drawn with the car parks. */
export const TURNS = new Set([599126126, 599126127, 1435797258, 1435797259]);
export const isBoulevard = (id: number) => BOTH.has(id) || LANDWARD.has(id) || SEAWARD.has(id);
const FROM = 205, TO = 4423, LEGS: P[] = [[FROM, TO], [5000, WEST.PORT]];
/** Whether `s` lies beyond the river, where the roadway is asphalt with yellow lines and the running track touches the cycle path. */
const west = (s: number) => s >= 5000;
/** Every `step` metres through each stretch [from, to, step]. */
function* every(...runs: Row[]) { for (const [a, b, step] of runs) for (let s = a; s < b; s += step) yield s; }

/** [s, landward kerb, seaward kerb] of the carriageway. */
const ROAD: Row[] = [[345, -10.5, -2.8], [500, -11, -3.2], [540, -12.3, -5.6], [575, -14, -7], [660, -12.5, -4.5], [700, -12.5, -5.5], [760, -12.5, -5.5], [820, -11, -4], [860, -13, -6], [920, -12.8, -6], [1120, -13, -4.7], [1250, -12.5, -4.5], [1338, -13, -6], [1560, -13, -5.5], [1650, -12.5, -6], [1760, -12, -6], [1800, -10.5, -2], [1890, -9.7, -1.3], [1930, -10, -2], [1960, -11.5, -5.3], [2100, -12.5, -6], [2150, -13, -5.5], [2190, -14.4, -5], [2220, -13.5, -6.5], [2285, -14, -7], [2320, -15.3, -7.6], [2355, -12.3, -5.5], [2520, -12.5, -5.6], [2620, -13.3, -6.6], [2720, -15, -8], [2745, -15, -7.5], [2938, -14, -7], [3000, -13, -7], [3060, -14, -7], [3120, -15, -8.6], [3160, -14, -7.5], [3280, -14.5, -8], [3370, -13.4, -7.3], [3519, -14, -7], [3710, -14.3, -7.3], [3920, -14, -7], [4060, -14.5, -7.5], [4090, -16, -9], [4125, -14.3, -7], [4200, -14, -7.5], [4290, -14.5, -7.5], [4325, -16, -7.5], [4350, -17, -9.5], [4375, -18.5, -11.5], [4390, -17, -10.5], [4405, -12.5, -6.2], [4423, -8.5, -2], ...WEST.ROAD];
/** Where it parts: [s, landward side's kerbs, seaward side's kerbs]; the car park between, the cars in it, the beds before and after. */
const SPLITS = [
  { rows: [[1338, -13, -9.5, -9.5, -6], [1390, -15.5, -12, -7, -3], [1429, -18, -13.5, -4, -0.3], [1510, -18, -13.5, -4, -0.3], [1530, -15.5, -12, -6.5, -2.5], [1560, -13, -9.3, -9.3, -5.5]], island: [1429, 1510], cars: [1438, 1499], beds: [[1386, 1417], [1521, 1550]] },
  { rows: [[2745, -15, -11.3, -11.3, -7.5], [2786, -20.5, -16.5, -6.5, -2.2], [2890, -20.5, -16.5, -6.5, -2.2], [2925, -16.5, -12.5, -9.5, -6], [2938, -14, -10.5, -10.5, -7]], island: [2788, 2888], cars: [2798, 2877], beds: [[2755, 2783], [2893, 2926]] },
  { rows: [[3519, -14, -10.5, -10.5, -7], [3562, -20.8, -16.8, -5, -0.8], [3662, -20.8, -16.8, -5, -0.8], [3700, -15, -11.5, -9, -5.2], [3710, -14.3, -11, -11, -7.3]], island: [3560, 3662], cars: [3572, 3649], beds: [[3529, 3556], [3666, 3701]] },
];
/** Cars nose to kerb on the sea side, and one behind the other; the same on the land side [from, to] or [from, to, d, d]. */
const BAYS: Row[] = [[886, 906], [984, 1022], [1030, 1042], [1048, 1064], [1074, 1092], [1132, 1152], [1160, 1184], [1271, 1290], [1302, 1314], [1599, 1624], [1642, 1657], [1737, 1767], [1989, 2003], [2013, 2036], [2043, 2065], [2209, 2222], [2229, 2246], [2256, 2270], [2372, 2397], [2403, 2428], [2435, 2453], [2457, 2474], [2552, 2572], [2590, 2605], [2616, 2631], [2643, 2658], [2672, 2692], [2958, 2973], [3036, 3047], [3063, 3081], [3126, 3140], [3158, 3176], [3206, 3226], [3266, 3290], [3296, 3317], [3325, 3350], [3379, 3396], [3409, 3426], [3726, 3742], [3777, 3792], [3806, 3826], [3882, 3899], [3920, 3946], [3965, 3982], [4129, 4148], [4179, 4199], [4246, 4264], [4270, 4297], [4337, 4347], [4358, 4375], ...WEST.BAYS];
const BAYS_LAND: Row[] = [[778, 803], [880, 905], [1920, 1974], [4186, 4199], [4207, 4228], [4238, 4258]];
const KERB: Row[] = [[936, 972], [1215, 1236], [3440, 3444], [3454, 3466], [3856, 3868], ...WEST.KERB];
const KERB_LAND: Row[] = [[985, 1003], [1024, 1042], [1072, 1094], [1130, 1156], [1160, 1193], [1587, 1625], [1643, 1668], [2076, 2120], [2366, 2412], [2583, 2596], [2610, 2627], [3121, 3150], [3207, 3227], [3383, 3400], [3425, 3470], [3720, 3745], [3769, 3782], [3854, 3985], ...WEST.KERB_LAND];
const CROSSINGS = [427, 502, 757, 806, 823, 1009, 1124, 1248, 1262, 1322, 1335, 1420, 1572, 1667, 1679, 1771, 1894, 1910, 2008, 2126, 2146, 2277, 2296, 2436, 2450, 2525, 2538, 2609, 2707, 2979, 3182, 3197, 3239, 3258, 3369, 3479, 3495, 3750, 3765, 3837, 3992, 4010, 4063, 4080, 4201, 4337, 4354, ...WEST.CROSSINGS];
const STOPS = [555, 1213, 1704, 2096, 2492, 3002, 3449, 3851, 4221, ...WEST.STOPS], STOPS_LAND = [478, 1298, 2037, 2421, 2948, 3412, 3790, 4167, ...WEST.STOPS_LAND];

/** [s, inner edge, outer edge] of the concrete promenade. */
const KORDON: Row[] = [[400, 103, 108], [437, 92, 97], [461, 84, 89], [517, 65, 70], [529, 60, 65], [604, 31, 36], [625, 22, 27], [641, 19.5, 24.5], [662, 19.5, 24.5], [690, 15.5, 20], [712, 11.5, 15.5], [760, 10, 14.5], [768, 16, 20.5], [776, 27, 31.5], [788, 38, 42.5], [805, 38.5, 45.5], [920, 39.5, 46.5], [1120, 38.5, 47], [1122, 38.5, 54], [1202, 38.5, 54], [1204, 39.5, 47], [1320, 39, 47], [1360, 36, 44.5], [1400, 34, 42], [1440, 32.5, 41], [1520, 34, 43], [1560, 36, 43.5], [1590, 37, 44], [1650, 37, 44], [1652, 12.5, 16], [1720, 12.5, 16.5], [1920, 13.5, 17], [1950, 11.5, 15], [2120, 12, 16.5], [2144, 16, 28], [2181, 16, 28], [2183, 18, 22.5], [2215, 17.5, 23], [2300, 17.5, 24], [2433, 18.5, 24], [2443, 18, 26], [2480, 18, 26], [2520, 21, 28.5], [2565, 24, 31], [2640, 23, 31], [2680, 22, 30], [2720, 18.5, 27.5], [2750, 15, 25], [2785, 12.5, 19.5], [2830, 12.5, 18], [2870, 12.5, 18], [2900, 15, 20.5], [2920, 19, 27], [2945, 22, 29], [2972, 22, 29], [3000, 24.5, 36], [3070, 26, 37], [3120, 29, 37.5], [3122, 29.5, 35], [3168, 28, 35], [3200, 27, 32], [3250, 24, 30], [3300, 20.5, 28], [3400, 19.5, 28], [3470, 19.5, 27], [3520, 18, 24.5], [3560, 14.5, 20.5], [3600, 12.8, 18], [3640, 11.8, 17.3], [3700, 14.5, 20.5], [3720, 18, 25], [3920, 18, 24], [4000, 16, 23.5], [4060, 14.5, 22.5], [4100, 12.8, 19], [4120, 14, 22], [4160, 13.5, 20], [4200, 11.5, 17], [4250, 10.5, 16], [4300, 10, 15.5], [4320, 10, 17], [4332, 10, 18.5], [4361, 12, 19.5], [4376, 9, 12.5], [4402, 3, 10.5], [4423, 3, 9], [4999, 3, 9], ...WEST.KORDON];
/** Lawns that run on past the promenade and out into the pebbles, without a wall [from, to, d]. */
const OPEN: Row[] = [[604, 742, 34], [1652, 1706, 39], [1744, 1866, 28], [1888, 2012, 25], [2012, 2070, 38], [2070, 2181, 30], [2216, 2300, 37], [2300, 2341, 36], [2341, 2363, 37], [2363, 2402, 37]];
/** Terraces of dark planks or paving that stand out over the beach, most with a row of palms [from, to, d, d]. */
const DECKS: Row[] = [[1617, 1631, 43, 50.5], [1638, 1649, 43, 46], [1730, 1741, 16, 22.5], [2443, 2478, 26, 38], [2494, 2512, 26, 33], [2606, 2641, 31, 39], [2690, 2704, 30, 40], [2755, 2790, 20, 28.5], [2805, 2853, 18, 40], [2874, 2909, 18.5, 28.5], [2946, 2971, 29, 37], [3120, 3171, 35, 42], [3255, 3292, 29, 37], ...WEST.DECKS];
/** The garden with a ramp down its middle, white walls round it. */
const GARDEN = [2404, 2441, 24, 34];
/** Broad pale steps down to the pebbles, and concrete huts below the wall: changing rooms, showers, lifeguards' stores. */
const STANDS: Row[] = [[1600, 1615, 44, 48.5], [2444, 2478, 38, 42.5], [2972, 2996, 29, 34.5], [3018, 3034, 36.5, 40], [3685, 3700, 20.5, 23.5], ...WEST.STANDS];
const HUTS: Row[] = [[838, 847, 46.5, 51], [849, 859, 46.5, 51.5], [916, 926, 47.5, 51.5], [1205, 1213, 48.5, 53], [1588, 1597, 45, 51], [1731, 1740, 17, 21.5], [2935, 2944, 30, 34.5], ...WEST.HUTS];

/** Squares and paved patches [from, to, d, d, what]. */
const PAVED: Row[] = [
  ...[[1002, 1022, 6, 40], [958, 1002, 23, 40], [1114, 1134, 6, 39], [1243, 1256.5, 7, 16.5], [1320, 1339, 7, 38], [1590, 1650, 6.5, 40], [1977, 1989, 6.5, 12], [2079, 2093, 6, 16], [2161, 2181, 6, 17], [2433, 2479, 6, 19], [2480, 2492, 6, 19], [2538, 2565, 6, 25], [2520, 2538, 6, 22], [2706, 2729.5, 6, 20], [2788, 2810, 6, 20], [2946, 2978, 6, 24], [2998, 3071, 6, 26], [3165, 3204, 6, 29], [3233, 3260, 6, 26], [3749, 3768, 6, 19], [4208, 4230, 6, 13], [4332, 4361, 6, 16], [2978, 2998, 6, 25]].map(r => [...r, C.PLAZA]),
  ...[[910, 926, 6, 40], [1341, 1364, 9, 36], [1423, 1438, 7, 19], [1500, 1512, 6, 35], [2093, 2120, 6, 12.5], [2273, 2279, 6, 18], [2292, 2299, 6, 18], [2640, 2650, 6, 24], [3084, 3120, 6, 29], [3352, 3376, 6, 20], [3385, 3390.5, 6, 20], [3474, 3500, 6, 20], [3564, 3592, 6, 14], [3627, 3659, 6, 12.5], [3934, 3945, 6, 18], [3986, 3989.5, 6, 17], [4002, 4013, 6, 16], [4125, 4130, 6, 15], [1826, 1874, 6, 13], [1751, 1762, 6, 12.5], [1603, 1623, 19.5, 32.5], [1170, 1179, 31, 37], [2923, 2946, 6, 20]].map(r => [...r, C.SLATE]),
  ...[[1007, 1018, 10, 31], [1324, 1334, 12, 30], [2526, 2538, 8, 18], [3182, 3193, 7, 21], [3047, 3063, 9, 21], [1626, 1635.5, 20, 31], [3003, 3018, 7.5, 21]].map(r => [...r, C.LAWN]),
  [969, 997, 26, 36, C.BRICKS], [1476, 1498, 12, 30, C.SAND], [4174, 4183, 6.3, 11.5, C.CLAY], [1893, 1898, 5.5, 12, C.CLAY], [1908, 1914, 5.5, 12, C.CLAY], [2183, 2197, 37, 47, C.LAWN], [2200, 2214, 37, 47, C.LAWN], [2197, 2200, 30, 76, C.WOOD],
  ...WEST.PAVED,
];
/** Round grounds [s, d, radius, what]; children play on those that are not sand. */
const ROUNDS: Row[] = [[847, 27, 6.3, C.CLAY], [1060, 26, 8.3, C.CLAY], [1300.5, 23, 9, C.CLAY], [1545, 20, 8.7, C.RUBBER], [2252, 12, 6.4, C.ACRYLIC], [2246, 12.5, 4, C.ACRYLIC], [2552.5, 14, 7, C.CLAY], [2589, 16, 4.5, C.AZURE], [2597.5, 14, 6, C.AZURE], [2904, 11.5, 5.4, C.CLAY], [3490, 14, 5, C.RUBBER], [3835.5, 12, 5, C.CLAY], [4145, 10.4, 3.9, C.RUBBER], [4196.5, 9.6, 3.4, C.CLAY], [4203, 9.6, 2.6, C.SAND], [3731, 12, 5, C.SAND], [3738, 13, 3.8, C.SAND], [2155, 10.5, 4.2, C.CLAY], [1677, 9.8, 2.6, C.SAND], [1903.5, 9.5, 3.6, C.CLAY]];
const BASKET: Row[] = [[880, 907.5, 23.5, 38.5], [2300, 2327, 6, 19.5], [2677, 2704, 6, 19], [3205, 3232.5, 8, 23]], SOCCER = [1137, 1152, 7, 35.5];
/** Walks across the lawns [s, d, d], and along them [s, s, d]. */
const ACROSS: Row[] = [[740, 6, 13], [837, 6, 40], [863, 6, 40], [1049, 6, 40], [1187, 6, 41], [1207.7, 6, 41], [1224.6, 6, 41], [1296, 30, 40], [1744, 16, 29], [1771, 16, 33], [1830.5, 16, 30], [1938.5, 15, 27], [1968, 14, 26], [2010.5, 14, 26], [2064, 14, 28], [2111, 14, 31], [2144, 24, 34], [2243, 23, 37], [2295, 23, 36], [2329, 23, 36], [3420.5, 6, 20], [3438, 6, 20], [3797, 6, 19], [3813, 6, 19], [3848, 6, 19], [3863.5, 6, 19], [3881, 6, 19], [3901, 6, 19]];
const ALONG: Row[] = [[876, 908, 21], [1049, 1077, 13], [1187, 1243, 29.5], [1258, 1292, 16]];
const PERGOLAS: Row[] = [[866, 870, 9, 14], [888, 892, 9, 18], [903.5, 907, 9, 18], [1034, 1039, 16.5, 21.5], [1042, 1047, 16, 20.5], [1029, 1033.5, 32.5, 36.5], [1161, 1164, 7, 26.5], [1165.3, 1168.3, 7, 26.5], [1368, 1371, 7, 18], [1372.5, 1375.5, 7, 18], [1371, 1376, 28, 33], [1562, 1569, 11, 20.5], [1572, 1579, 11, 20.5], [1582, 1588.5, 11, 20.5], [1744, 1750.5, 6.5, 12], [1763, 1768.5, 6.5, 12], [1786.5, 1794, 6.5, 12], [1697, 1704, 6.5, 11.5], [2011, 2030, 7, 9.5], [2217.5, 2224.5, 12.5, 17], [2333, 2346, 7, 10], [2333, 2346, 11.5, 14.5], [2422, 2428, 9, 15.5], [2614, 2619, 14.5, 22], [2628, 2634.5, 14, 18], [2861, 2868, 6.5, 12], [3090, 3112, 7, 10], [3089, 3099, 18, 21.5], [3102, 3112, 18, 21.5], [3154, 3160.5, 10, 14], [3154, 3160.5, 19.5, 23.5], [4018, 4030, 7, 13], [4100, 4104, 6.5, 12], [745, 752, 24, 26.5]];
/** Beds with a pale rim to sit on [s, d, half its length, half its width]. */
const OVALS: Row[] = [[1379, 24, 9, 2.4], [1687, 8.6, 2.4, 1.9], [2051, 8.4, 2.2, 1.7], [2061, 8.4, 2.4, 1.7], [2074, 8.4, 2.5, 1.7], [3423, 14, 1.9, 4], [3434.5, 15, 1.9, 3.4], [3817, 13, 3, 1.9], [2741, 8.4, 2.6, 1.7], [2735, 13, 2.2, 1.7], [2758, 9.8, 2.2, 1.7], [2766, 8.6, 2.4, 1.7], [2783, 9, 2.4, 1.7], [4041, 10, 2.9, 1.9], [4053, 11, 2.7, 2.2]];
const HOUSE = 0, TENT = 1, SHADES = 2, HIP = 3;
/** Cafés and what stands before them [from, to, d, d, kind, colour]. */
const CAFES: Row[] = [
  [773, 783, 18, 31, HOUSE, 0xf2f2ee], [785, 790, 27, 36, HOUSE, 0xc23b36], [779, 784.5, 32, 35.5, HOUSE, 0xe9e4da],
  [928.5, 932, 34, 38.5, HOUSE, 0xf4f4f0], [934, 944, 25, 38, HOUSE, 0xf4f4f0], [944, 955, 25, 38, TENT, 0x5a6670],
  [1090, 1100, 12, 24, HOUSE, 0xc3cacd], [1089, 1103, 25, 38, TENT, 0xf2ead8], [1243, 1256, 22, 36, HOUSE, 0xf4f4f0], [1256, 1268, 22, 38, TENT, 0xe6ddd0],
  [1402, 1408.5, 23, 33, TENT, 0xf2ead8], [1409, 1420, 20, 33, HOUSE, 0xe9e2d4], [1421, 1431, 19.5, 31, TENT, 0xefe6d4], [1381.5, 1389, 10, 15, HOUSE, 0xf4f4f0],
  [1561, 1573, 25.5, 35.5, HOUSE, 0xddd0bc], [1573, 1585.5, 25, 35.5, TENT, 0xfaf8f2], [1713, 1727, 6.5, 12.3, HOUSE, 0xb98a76], [1859, 1874, 6.5, 12.5, TENT, 0xf0d9ae], [1874, 1886, 6.5, 12.6, HOUSE, 0xf0e6da],
  [1847, 1855.5, 18.5, 24, HIP, 0x8393ab], [1858, 1866, 22, 27.5, HIP, 0x8a96ae], [1840, 1857, 25, 34, SHADES, 0x2f3a6e], [2032, 2044, 6.3, 11.3, HOUSE, 0xf6f6f2], [2028, 2051, 16, 25, TENT, 0x39427a], [2022, 2058, 28, 37, SHADES, 0xf2ead8],
  [2181.5, 2194, 6.5, 17.5, TENT, 0xefe2d0], [2196, 2207, 6.5, 17.5, HOUSE, 0x8d6f63], [2184, 2214, 24, 36, TENT, 0xfaf8f2], [2354, 2366, 8, 18, HOUSE, 0xd9c4ae], [2366, 2375, 7, 18, TENT, 0xefe6d6], [2342, 2362, 25, 36, TENT, 0xd9c9ae], [2405, 2409.5, 8, 16, HOUSE, 0xf4f4f0],
  [2412, 2433, 53, 71, TENT, 0xfaf8f2], [2499, 2510, 6.5, 17.5, HOUSE, 0x9aa3a0], [2510.5, 2519.5, 6.5, 17, HOUSE, 0xe6d9c3], [2495, 2511, 27, 32.5, TENT, 0xd9d4ca], [2651, 2660, 6.5, 22, HOUSE, 0xf0ebe0], [2662, 2675, 6.5, 21.5, HOUSE, 0xf6f6f2], [2651, 2657, 32, 36.5, HOUSE, 0xe9e4da], [2666, 2677, 32, 36.5, HOUSE, 0xf0e9dc],
  [2814, 2820, 6.5, 12, TENT, 0xf4f0e6], [2821, 2831, 6.3, 12, HOUSE, 0xf6f6f2], [2831.5, 2853, 6.5, 12, TENT, 0x6d7478], [2936, 2943, 9, 17, HOUSE, 0x7d8a88], [2925, 2935, 9, 18, SHADES, 0xefe6d4], [2953, 2960, 6.5, 11.5, HOUSE, 0xf6f6f2],
  [2978.5, 2987, 8, 20, HOUSE, 0xe9dcc8], [2987.5, 2997, 8, 20, TENT, 0x8a6a55], [3118, 3134, 17, 28.5, TENT, 0xd6cad9], [3135, 3147, 20, 28.5, HOUSE, 0x4b5056], [3285, 3295, 7, 19.5, HOUSE, 0xe3d3bb], [3296, 3306, 9.5, 19.5, HOUSE, 0xf6f6f2],
  [3450, 3462, 8, 19, HOUSE, 0xe6dccb], [3462.5, 3474, 8, 19, TENT, 0xd9a99a], [3501.5, 3507, 10, 18.8, HOUSE, 0xf4f4f0], [3430, 3439, 29, 35, HOUSE, 0xe0d8c8], [3592, 3600, 6.5, 12.3, SHADES, 0x4a4a78], [3600, 3608, 6.5, 12, HOUSE, 0xf6f6f2], [3608, 3619, 6.5, 12.3, HOUSE, 0xe6dccb],
  [3769, 3779, 6.5, 17.6, HOUSE, 0xd9cdbb], [3779.5, 3794, 6.5, 17.6, TENT, 0x3a3f70], [3907, 3919.5, 6.5, 17, TENT, 0xe6b8ae], [3920, 3930, 6.5, 17.6, HOUSE, 0xe0d3c2], [3931, 3935, 9, 17, HOUSE, 0xefe6da], [3946, 3950, 8, 16.5, HOUSE, 0xf4f4f0], [4066, 4079, 6.5, 13.6, TENT, 0xe0553f], [4084, 4093, 6.3, 12.8, HOUSE, 0xe6d9c6], [4094, 4098, 8, 12.4, HOUSE, 0xf4f4f0],
  [4228, 4234.5, 6.5, 10.8, TENT, 0xf3e9dd], [4235, 4246, 6.3, 10.6, HOUSE, 0xe9dcc9], [4250, 4257, 6.5, 10, TENT, 0xf4f4f0], [4258, 4264, 6.5, 10, HOUSE, 0xf4f4f0],
  ...WEST.CAFES,
];
/** Beach clubs [from, to, d, d, colour, colour, 1 if its shades are square]. */
const CLUBS: Row[] = [[785, 835, 54, 72, 0xe0685a, 0xf0b0a0, 0], [930, 962, 54, 74, 0x39427a, 0xf4f4f0, 0], [1069, 1108, 54, 74, 0xf0d060, 0xf4ecd0, 1], [1228, 1274, 52, 74, 0xf6f6f2, 0x7f95b8, 1], [1398, 1438, 46, 74, 0xf6f2e8, 0xf6f2e8, 0], [1706, 1730, 32, 66, 0xf6f6f2, 0xe59a94, 0], [2183, 2215, 50, 76, 0xf6f6f2, 0x39427a, 0], [2347, 2378, 56, 78, 0xefe4cc, 0xefe4cc, 1], [2492, 2534, 36, 76, 0xf8f8f4, 0xf8f8f4, 0], [2650, 2689, 40, 72, 0xf8f8f4, 0xf2ece0, 0], [2805, 2856, 43, 64, 0xefe4cc, 0xf4ecd8, 1], [2946, 2990, 42, 66, 0xf2ead8, 0xf2ead8, 1], [3120, 3171, 45, 66, 0xf8f8f4, 0xf8f8f4, 0], [3282, 3332, 40, 58, 0xefe6d4, 0xefe6d4, 1], [3410, 3429, 31, 46, 0xec6a60, 0xec6a60, 0], [3441, 3474, 31, 44, 0xec6a60, 0xec6a60, 0], [3897, 3929, 31, 41, 0xf8f8f4, 0xf8f8f4, 0], [3930, 3982, 27, 42, 0xf8f8f4, 0xf0e6d0, 1], [4066, 4108, 28, 44, 0xe8604c, 0xe8604c, 1], [4217, 4250, 32, 51, 0xf8f8f4, 0x39427a, 0], ...WEST.CLUBS];
/** Lifeguards' towers, and clumps of trees [from, to, d, d, how many]. */
const TOWERS: Row[] = [[554, 79], [618, 47], [855, 57], [895, 57], [1021, 55], [1135, 62], [1211, 58], [1335, 57], [1463, 51], [1772, 37], [1820, 35], [1986, 33], [2091, 34], [2138, 36], [2284, 42], [2467, 54], [2573, 48], [2618, 50], [2715, 47], [2769, 41], [2913, 37], [3036, 46], [3106, 47], [3178, 38], [3243, 36], [3354, 33], [3535, 26], [3756, 29], [3833, 30], [3992, 27], [4160, 25], [4288, 21], ...WEST.TOWERS];
const GROVES: Row[] = [
  [645, 740, 7, 33, 22], [530, 590, 9, 50, 9], [560, 590, 24, 36, 7], [540, 556, 26, 40, 6], [640, 722, 9, 18, 18], [650, 722, 25, 32, 14], [766, 835, 8, 24, 26], [792, 835, 26, 37, 16], [838, 862, 7, 38, 8], [866, 879, 14, 38, 9], [892, 903, 7, 19, 5], [929, 1000, 8, 21, 20], [1019, 1048, 7, 37, 20], [1050, 1088, 7, 37, 8], [1104, 1113, 8, 37, 5], [1153, 1160, 8, 36, 5], [1172, 1186, 9, 29, 7], [1189, 1206, 8, 28, 12], [1209, 1242, 8, 37, 16], [1257, 1292, 18, 37, 16], [1305, 1319, 8, 37, 9], [1323, 1336, 12, 34, 10], [1400, 1420, 8, 19, 7], [1440, 1475, 8, 30, 10], [1513, 1536, 8, 32, 10], [1553, 1561, 9, 34, 4], [1590, 1650, 8, 18, 14], [1720, 1743, 6, 11, 7], [1769, 1786, 6, 11, 7], [1795, 1822, 6, 11, 9], [2120, 2150, 7, 15, 10], [2168, 2180, 8, 15, 3], [2216, 2245, 7, 16, 8], [2260, 2272, 7, 16, 3], [2281, 2291, 7, 16, 4], [2310, 2328, 21, 23, 0], [2376, 2432, 7, 17, 13], [2434, 2478, 8, 18, 14], [2526, 2538, 9, 17, 3], [2567, 2585, 8, 21, 7], [2604, 2640, 8, 13, 6], [2708, 2728, 8, 18, 7], [2855, 2898, 8, 12, 4], [2905, 2922, 8, 18, 9], [2999, 3044, 8, 24, 16], [3073, 3084, 8, 26, 3], [3122, 3164, 8, 16, 10], [3167, 3181, 8, 26, 4], [3236, 3259, 9, 23, 6], [3261, 3284, 8, 21, 12], [3307, 3351, 8, 18, 14], [3376, 3385, 8, 18, 3], [3508, 3562, 9, 15, 5], [3660, 3725, 9, 14, 6], [3752, 3766, 8, 17, 4], [3796, 3830, 9, 17, 6], [3850, 3906, 9, 17, 8], [3951, 4000, 9, 15, 6], [4014, 4064, 8, 13, 5], [4131, 4172, 8, 12, 4], [4265, 4331, 7, 9.5, 10], [4362, 4379, 5, 8, 4], ...WEST.GROVES];
/** Water that crosses the beach, as outlines. */
const STREAMS: Row[][] = [
  [[743, 16], [758, 16], [757, 27], [753, 34], [757, 46], [763, 60], [770, 80], [774, 93], [762, 93], [752, 72], [746, 52], [742, 38], [744, 27]],
  [[1867, 18], [1888, 18], [1897, 24], [1908, 31], [1930, 34], [1958, 41], [1958, 43], [1928, 41], [1905, 39], [1888, 34], [1874, 27]],
];
/** [s, d] of the water's edge; OpenStreetMap has it up to twelve metres further out. */
const WATER: P[] = [[560, 121.5], [620, 96.5], [680, 93], [740, 91], [800, 94], [860, 95], [920, 94], [980, 93], [1040, 91.5], [1100, 90], [1160, 90], [1220, 90.5], [1280, 90.5], [1340, 89.5], [1400, 86], [1460, 85], [1520, 87.5], [1580, 90.5], [1640, 90], [1700, 89.5], [1760, 90], [1820, 90], [1880, 91], [1940, 91], [2000, 89.5], [2060, 89.5], [2120, 89], [2180, 94.5], [2240, 96], [2300, 93.5], [2360, 90], [2420, 89], [2480, 86], [2540, 83.5], [2600, 81.5], [2660, 80], [2720, 77.5], [2780, 72.5], [2840, 70], [2900, 72], [2960, 75], [3020, 73.5], [3080, 73.5], [3140, 74.5], [3200, 73.5], [3260, 70], [3320, 64], [3380, 58], [3440, 50.5], [3500, 44.5], [3560, 34.5], [3620, 30], [3680, 33.5], [3740, 39], [3800, 41.5], [3860, 43.5], [3920, 45.5], [3980, 49], [4040, 51.5], [4160, 52], [4280, 61.5], [4340, 64.5], [4999, 64.5], ...WEST.WATER];

/** A table's column `k` at `s`, straight between its rows. */
function along(t: Row[], s: number, k: number): number {
  let i = 1; while (i < t.length - 1 && t[i][0] < s) i++;
  const [a, b] = [t[i - 1], t[i]];
  return a[k] + (b[k] - a[k]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
}
const parted = (s: number) => SPLITS.find(p => s >= p.rows[0][0] && s <= p.rows.at(-1)![0]);
/** The outer kerbs of the boulevard at `s`, its sides taken together where it parts. */
const kerbs = (s: number): P => { const p = parted(s); return p ? [along(p.rows, s, 1), along(p.rows, s, 4)] : [along(ROAD, s, 1), along(ROAD, s, 2)]; };
/** Where the first gardens end on the beach. */
const EARLY: Row[] = [[205, 112], [215, 113], [256, 115], [280, 118], [400, 118], [405, 112], [430, 108], [470, 99], [495, 89], [550, 73], [580, 64], [602, 49], [617, 38], [640, 34], [742, 33], [765, 34], [775, 41], [790, 47], [805, 47]];
/** How far out the built or planted ground goes, and whether it ends in a wall. */
function rim(s: number): { d: number; wall: boolean } {
  if (s >= WEST.ROCKS) return { d: along(KORDON, s, 2), wall: false };
  const decks = DECKS.filter(r => s >= r[0] && s <= r[1]).map(r => r[3]);
  if (s < 805) return { d: along(EARLY, s, 1), wall: false };
  if (s >= GARDEN[0] && s <= GARDEN[1]) return { d: GARDEN[3], wall: true };
  if (decks.length) return { d: Math.max(...decks), wall: true };
  const open = OPEN.find(r => s >= r[0] && s < r[1]);
  return open ? { d: open[2] + Math.sin(s / 7) * 1.3 + Math.sin(s / 2.9) * 0.8, wall: false } : { d: along(KORDON, s, 2) + 0.3, wall: true };
}
/** The shore in pieces no longer than `step`, cut wherever its edge jumps. */
function pieces(from: number, to: number, step: number): P[] {
  const cuts = [...DECKS, ...OPEN, ...STANDS, GARDEN].flatMap(r => [r[0], r[1]]).filter(s => s > from && s < to);
  KORDON.forEach((r, i) => { if (i && r[0] - KORDON[i - 1][0] < 0.2 && r[0] > from && r[0] < to) cuts.push(r[0] - 0.05); });
  for (let s = from; s < to; s += step) cuts.push(s);
  cuts.push(to); cuts.sort((a, b) => a - b);
  return cuts.slice(1).map((s, i): P => [cuts[i], s]).filter(([a, b]) => b - a > 0.05);
}
const free = (s: number, spots: number[], gap: number) => spots.every(q => Math.abs(q - s) > gap);

/** The shore's own coordinates, and what of the map they cover. */
export interface Shore {
  at(s: number, d: number): P;
  /** The way the shore runs at `s`. */
  way(s: number): P;
  /** How far the cycle path is from its smoothed line. */
  path(s: number): number;
  sd(x: number, y: number): P | undefined;
  /** 1 on the boulevard's side of the cycle path, 2 in the gardens and on the promenade, 3 on the pebbles, 0 elsewhere. */
  zone(x: number, y: number): number;
  cells: Map<number, P>;
}

export function layShore(line: (id: number) => P[]): Shore {
  const lay = (axis: P[]) => {
    const sums = [0]; for (let i = 1; i < axis.length; i++) sums.push(sums[i - 1] + Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1]));
    const long = sums.at(-1)!, raw = (s: number): P => { const v = clamp(s, 0, long); let i = 1; while (i < sums.length - 1 && sums[i] < v) i++; const t = (v - sums[i - 1]) / (sums[i] - sums[i - 1]), [a, b] = [axis[i - 1], axis[i]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const mean = (s: number): P => { const c = clamp(s, 0, long), r = Math.min(30, c, long - c); let x = 0, y = 0; for (let k = -10; k <= 10; k++) { const q = raw(c + (k * r) / 10); x += q[0] / 21; y += q[1] / 21; } return [x, y]; };
    const frames = Array.from({ length: Math.floor(long) + 1 }, (_, s) => {
      const p = mean(s), a = mean(s - 1), b = mean(s + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, q = raw(s);
      return { x: p[0], y: p[1], dx, dy, path: -(q[0] - p[0]) * dy + (q[1] - p[1]) * dx };
    });
    return frames;
  };
  const beyond = line(WEST.CYCLE[1]).reverse(), legs = [lay([...line(CYCLE[0]).filter(q => q[1] < -2380).reverse(), ...line(CYCLE[1]).reverse().slice(1)]), lay([...line(WEST.CYCLE[0]).reverse(), ...beyond.slice(1, beyond.findIndex(q => q[1] < -7239) + 1), ...WEST.AXIS])];
  legs[1].forEach((f, s) => { f.path = along(WEST.PATH, 5000 + s, 1); });
  const leg = (s: number): [typeof legs[0], number] => s < 4700 ? [legs[0], s] : [legs[1], s - 5000];
  const frame = (s: number) => { const [frames, v] = leg(s); return frames[clamp(Math.round(v), 0, frames.length - 1)]; };
  const at = (s: number, d: number): P => {
    const [frames, u] = leg(s), v = clamp(u, 0, frames.length - 1.001), a = frames[v | 0], b = frames[(v | 0) + 1], t = v - (v | 0), dx = a.dx + (b.dx - a.dx) * t, dy = a.dy + (b.dy - a.dy) * t;
    return [a.x + (b.x - a.x) * t - dy * d, a.y + (b.y - a.y) * t + dx * d];
  };
  const cells = new Map<number, P>(), kind = new Map<number, number>(), key = (x: number, y: number) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix < 0 || iy < 0 || ix >= TW || iy >= TH ? -1 : iy * TW + ix; };
  for (const s of every(...LEGS.map(([a, b]) => [a, b, 0.7]))) {
    const far = s < 560 ? along(EARLY, s, 1) + 24 : along(WATER, s, 1) + 6, out = rim(s).d, [near] = at(s, 0);
    if (near < GX - 160 || near > GX + TW + 160) continue;
    for (let d = s < 345 ? frame(s).path : west(s) ? (s < 5795 ? kerbs(s)[0] - 12 : frame(s).path) : -30; d < far; d += 0.7) {
      const k = key(...at(s, d)), was = k < 0 ? undefined : cells.get(k);
      if (k < 0 || (was && Math.abs(was[1]) <= Math.abs(d))) continue;
      cells.set(k, [s, d]); kind.set(k, d < frame(s).path ? (d > kerbs(s)[0] - (west(s) ? 4.2 : 5.5) && s < 5765 ? 1 : 0) : d < out ? 2 : 3);
    }
  }
  return {
    at, cells, way: s => { const f = frame(s); return [f.dx, f.dy]; }, path: s => frame(s).path, zone: (x, y) => kind.get(key(x, y)) ?? 0,
    sd: (x, y) => { let best = 1e9, r: P | undefined; legs.forEach((frames, i) => frames.forEach((f, s) => { const ex = x - f.x, ey = y - f.y, a = ex * f.dx + ey * f.dy, d = -ex * f.dy + ey * f.dx; if (Math.abs(a) < 0.8 && Math.abs(d) < best) { best = Math.abs(d); r = [i * 5000 + s + a, d]; } })); return r; },
  };
}

/** The coastline with this stretch moved to where the water really is. It runs from west to east, against `s`. */
export function trueCoast(coast: P[], shore: Shore): P[] {
  const mine = coast.map(q => { if (q[0] < -4500 || q[0] > -2700 || q[1] > -2600 || q[1] < -6600) return false; const p = shore.sd(...q); return !!p && p[0] > 565 && p[0] < 4335 && p[1] > 20; }), a = mine.indexOf(true), b = mine.lastIndexOf(true);
  // where the water lies nearer than the map has it, the shore beyond the last row comes back out little by little
  const east = WATER.filter(r => r[0] < 4900), far = WATER.filter(r => west(r[0])), moved = (rows: P[]) => rows.toReversed().map(([s, d]) => shore.at(s, d));
  let line = coast;
  if (a >= 0) {
    const [x, y] = shore.at(...east.at(-1)!), off = [x - coast[a][0], y - coast[a][1]], back = (q: P): P => { const k = 1 - smooth(0, 220, Math.hypot(q[0] - coast[a][0], q[1] - coast[a][1])); return [q[0] + off[0] * k, q[1] + off[1] * k]; };
    line = [...coast.slice(0, a).map(back), ...moved(east), ...coast.slice(b + 1)];
  }
  const theirs = line.map(q => { if (q[0] < -4700 || q[0] > -4300 || q[1] > -6625 || q[1] < -8110) return false; const p = shore.sd(...q); return !!p && p[0] > 5004 && p[0] < WEST.PORT - 2 && p[1] > 20; }), c = theirs.indexOf(true), e = theirs.lastIndexOf(true);
  return c < 0 ? line : [...line.slice(0, c), ...moved(far), ...line.slice(e + 1)];
}

/** A piece of the boulevard on its real line, and the lanes cars keep to on it: metres to the right, there and back. */
export function boulevard(id: number, p: P[], shore: Shore): { p: P[]; width: number; lanes?: [(at: number) => number, (at: number) => number] } {
  const ours = id === WEST.ROAD_WAY, a = ours ? 5000 : shore.sd(...p[0])?.[0] ?? 0, b = ours ? 5764 : shore.sd(...p.at(-1)!)?.[0] ?? 0, n = Math.max(2, Math.ceil(Math.abs(b - a) / 6)), side = LANDWARD.has(id) ? 1 : SEAWARD.has(id) ? 3 : 0;
  const mid = (s: number) => { const q = parted(s); if (side && q) return (along(q.rows, s, side) + along(q.rows, s, side + 1)) / 2; const [l, r] = kerbs(s); return (l + r) / 2; };
  const line = Array.from({ length: n + 1 }, (_, i) => { const s = a + ((b - a) * i) / n; return shore.at(s, mid(s)); });
  if (ours) { line[0] = p[0]; line.push(p.at(-1)!); }
  if (side) return { p: line, width: 3.9 };
  if (ours) return { p: line, width: 7 };
  const lane = (k: number) => (at: number) => { const s = a + at, q = parted(s), [l, r] = kerbs(s); return Math.abs((q ? (along(q.rows, s, k) + along(q.rows, s, k + 1)) / 2 : k === 1 ? l + (r - l) * 0.27 : l + (r - l) * 0.73) - (l + r) / 2); };
  return { p: line, width: 7, lanes: [lane(1), lane(3)] };
}

/** The promenade stands above the beach: level from the boulevard to its wall, then down to the pebbles. */
export function shoreTerrain(ter: Float32Array, shore: Shore) {
  if (!shore.cells.size) return;
  const was = ter.slice(), look = (s: number, d: number) => { const [x, y] = shore.at(s, d), ix = clamp(Math.round(x - GX), 0, TW - 1), iy = clamp(Math.round(y - GY), 0, TH - 1); return was[iy * TW + ix]; };
  const legs = LEGS.map(([a, b], i) => { const levels: number[] = []; for (let s = i * 5000; s <= b + 10; s += 10) { let h = 0; for (let k = -60; k <= 60; k += 10) { const q = clamp(s + k, a + i * 30, b - 20); h += look(q, q > 5740 ? along(KORDON, q, 2) - 10 : -10) / 13; } levels.push(clamp(h, i ? 3.2 : 3.6, 7)); } return levels; });
  const level = (s: number) => { const levels = legs[west(s) ? 1 : 0], v = (s % 5000) / 10, i = Math.min(levels.length - 2, v | 0), t = v - i; return levels[i] + (levels[i + 1] - levels[i]) * t; };
  /** Level from the boulevard on; past its bend the gardens rise or fall to it from the car park's own height. */
  const besidePort = (s: number, d: number) => { const p = Math.max(shore.path(s), -33.1 + 7.7 * smooth(5790, 5816, s)), bend = smooth(5735, 5790, s), road = smooth(kerbs(s)[0] - 12, kerbs(s)[0] - 4.5, d), park = smooth(p, p + Math.min(25, (rim(s).d - p) * 0.8), d); return road + (park - road) * bend; };
  const streams = STREAMS.map(p => p.map(([s, d]) => shore.at(s, d)));
  const wet = new Set<number>(); for (const p of streams) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) if (x >= GX && y >= GY && x < GX + TW && y < GY + TH && within(p, x, y)) wet.add((y - GY) * TW + (x - GX)); }
  for (const [k, [s, d]] of shore.cells) {
    const h = level(s), { d: out, wall } = rim(s), low = s < 560 ? was[k] : clamp(0.25 + (along(WATER, s, 1) - d) * 0.05, 0.25, h - 1.7);
    let v = d <= out ? h : wall ? low : h + (low - h) * smooth(0, 13, d - out);
    v = was[k] + (v - was[k]) * (s < 345 ? smooth(0, 14, d) * smooth(205, 235, s) * (1 - smooth(45, 75, d) * (1 - smooth(255, 300, s))) : !west(s) ? smooth(-28, -18, d) * (1 - smooth(4392, 4420, s)) : smooth(5000, 5030, s) * (1 - smooth(6440, WEST.PORT, s)) * besidePort(s, d));
    ter[k] = v;
  }
  for (const k of wet) ter[k] = Math.min(ter[k], 0.5);
}
const within = (p: P[], x: number, y: number) => { let c = false; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };


/** The ground, from the kerb to the pebbles. `sides` are the streets that come out on the boulevard. */
export function shoreGround(paint: Kit["paint"], shore: Shore, sides: { p: P[]; width: number }[]) {
  if (!shore.cells.size) return;
  const { at, path } = shore, inside = (s: number) => { const [x] = at(s, 0); return x > GX - 170 && x < GX + TW + 170; };
  const band = (a: number, b: number, d0: number | ((s: number) => number), d1: number | ((s: number) => number), c: number, only?: (o: number) => boolean) => {
    const f = (d: number | ((s: number) => number), s: number) => (typeof d === "number" ? d : d(s));
    for (let s = a; s < b - 0.01; s += 4) { const e = Math.min(b, s + 4); if (inside(s) && f(d1, s) - f(d0, s) + f(d1, e) - f(d0, e) > 0.05) paint([at(s, f(d0, s)), at(e, f(d0, e)), at(e, f(d1, e)), at(s, f(d1, s))], c, only); }
  };
  const round = (s: number, d: number, r: number, c: number, only?: (o: number) => boolean) => { if (inside(s)) paint(disc(...at(s, d), r, 32), c, only); };
  const cut = (a: number, b: number, d: number, w: number, c: number) => band(a, b, d - w / 2, d + w / 2, c), across = (s: number, d0: number, d1: number, w: number, c: number, only?: (o: number) => boolean) => { if (inside(s)) paint([at(s - w / 2, d0), at(s + w / 2, d0), at(s + w / 2, d1), at(s - w / 2, d1)], c, only); };
  const outline = (p: P[], c: number, only?: (o: number) => boolean) => { if (p.some(q => inside(q[0]))) { const q = p.map(([s, d]) => at(s, d)); paint(area(q) < 0 ? q.reverse() : q, c, only); } };
  const L = (s: number) => kerbs(s)[0], R = (s: number) => kerbs(s)[1];

  for (const [a, b] of LEGS.flatMap(([from, to]) => pieces(from, to, 2))) if (inside(a)) {
    const e = west(a) ? 0.06 : 0.02, d0 = rim(a + e).d, d1 = rim(b - e).d, far = a < 560 ? d0 + 30 : along(WATER, a, 1) + 8;
    paint([at(a, path(a)), at(b, path(b)), at(b, d1), at(a, d0)], C.LAWN); paint([at(a, d0), at(b, d1), at(b, far), at(a, far)], C.SHINGLE);
    if (a >= WEST.ROCKS) paint([at(a, d0), at(b, d1), at(b, d1 + 10.5), at(a, d0 + 10.5)], C.RUBBLE);
  }
  // the boulevard: setts between pale kerb lines, paving on both sides; beyond the river asphalt between yellow ones
  const lane = (s: number) => west(s) ? C.ASPHALT : C.SETTS, mark = (s: number) => west(s) ? C.AMBER : C.LINE, driven = (o: number) => o === C.SETTS || o === C.ASPHALT;
  for (const [a, b] of [[345, 588], [657, TO], [5000, 5765]]) {
    band(a, b, s => L(s) - (west(s) ? 4.2 : 5.5), L, C.PAVERS); for (const r of sides) for (const q of thick(r.p, r.width)) paint(q, lane(a), o => o === C.PAVERS);
    band(a, b, R, path, C.PAVERS); band(a, b, L, R, lane(a));
    for (const p of SPLITS) if (p.rows[0][0] >= a) {
      const u = (s: number) => along(p.rows, s, 2), l = (s: number) => along(p.rows, s, 3), [i0, i1] = p.island;
      for (const [q, e] of p.beds) band(q, e, s => u(s) + 0.4, s => l(s) - 0.4, C.CLAY);
      for (const q of [i0 + 4.6, i1 - 4.6]) round(q, (u(q) + l(q)) / 2, 4.5, C.CLAY);
      for (let s = p.cars[0]; s < p.cars[1]; s += 3.5) for (const d of [u(s) + 2.7, l(s) - 2.7]) { const q = thick([at(s - 1.8, d - 2.3), at(s + 1.8, d + 2.3)], 0.15, false); if (inside(s)) for (const e of q) paint(e, C.LINE); }
    }
    if (west(a)) {
      const bays = [...BAYS, ...KERB].filter(r => west(r[0])), land = KERB_LAND.filter(r => west(r[0]));
      for (const [f, o, gaps] of [[L, 0.35, land], [R, -0.35, bays]] as [(s: number) => number, number, Row[]][]) for (const s of every([a, b, 1])) if (gaps.every(r => s < r[0] - 1 || s > r[1]) || s % 4 < 2) band(s, s + 1, q => f(q) + o - 0.13, q => f(q) + o + 0.13, C.AMBER);
      band(a, b, s => (L(s) + R(s)) / 2 - 0.13, s => (L(s) + R(s)) / 2 + 0.13, C.AMBER);
      continue;
    }
    for (const f of [L, R]) band(a, b, s => f(s) - 0.12, s => f(s) + 0.12, C.LINE);
    for (let s = a; s < b; s += 7) if (!parted(s)) cut(s, s + 3, (L(s) + R(s)) / 2, 0.2, C.LINE);
  }
  for (const [list, land] of [[BAYS, false], [BAYS_LAND, true]] as [Row[], boolean][]) for (const [a, b] of list) {
    const d0 = (s: number) => (land ? L(s) - 5.4 : R(s) + 0.12), d1 = (s: number) => (land ? L(s) - 0.12 : Math.min(R(s) + 5.6, path(s) - 0.35));
    band(a, b, d0, d1, lane(a)); for (let s = a; s <= b + 0.1; s += 2.7) across(s, d0(s), d1(s), 0.17, mark(a));
  }
  for (const [a, b] of KERB) band(a, b, s => R(s) + 0.12, s => R(s) + 2.5, lane(a)); for (const [a, b] of KERB_LAND) band(a, b, s => L(s) - 2.5, s => L(s) - 0.12, lane(a));
  for (const s of STOPS) band(s - 13, s + 13, R, q => R(q) + 2.7 * smooth(0, 5, 13 - Math.abs(q - s)), lane(s)); for (const s of STOPS_LAND) band(s - 15, s + 15, q => L(q) - 3.3 * smooth(0, 6, 15 - Math.abs(q - s)), L, lane(s));
  for (const s of CROSSINGS) for (let d = L(s) + 0.6; d < R(s) - 0.4; d += 1.15) if (inside(s)) paint([at(s - 1.6, d), at(s + 1.6, d), at(s + 1.6, d + 0.6), at(s - 1.6, d + 0.6)], C.LINE, driven);
  if (inside(625)) { round(626, -15.3, 13.4, C.LINE); round(626, -15.3, 13.1, C.BEDS); round(626, -15.3, 6, C.SOIL); }

  // the blue cycle path with its white lines, and the dark running track beside it
  const palms = (s: number) => s < 592 ? 2.6 : 0;
  band(FROM + 8, TO, path, s => path(s) + 2.5, C.CYCLE); for (const o of [0.06, 2.44]) band(FROM + 8, TO, s => path(s) + o - 0.09, s => path(s) + o + 0.09, C.LINE);
  for (let s = FROM + 10; s < TO; s += 4) band(s, s + 1.8, q => path(q) + 1.16, q => path(q) + 1.34, C.LINE);
  band(368, 592, s => path(s) + 2.5, s => path(s) + 5.1, C.PAVERS); band(368, 4379, s => path(s) + 3.5 + palms(s), s => path(s) + 5.7 + palms(s), C.TARTAN);
  {   // beyond the river the two run side by side with a thin hedge between, as wide as the slant of the path makes them
    const slant = (s: number) => Math.hypot(4, path(s + 2) - path(s - 2)) / 4;
    band(5000, 5812, path, s => path(s) + 2.5 * slant(s), C.CYCLE); for (const o of [0.06, 2.44]) band(5000, 5812, s => path(s) + (o - 0.09) * slant(s), s => path(s) + (o + 0.09) * slant(s), C.LINE);
    for (const s of every([5002, 5810, 4])) band(s, s + 1.8, q => path(q) + 1.16 * slant(q), q => path(q) + 1.34 * slant(q), C.LINE);
    band(5011, 5724, s => path(s) + 3.1 * slant(s), s => path(s) + 5.4 * slant(s), C.TARTAN);
  }
  band(4379, TO, -7, path, C.SAND); band(4379, TO, s => path(s) + 2.5, s => rim(s).d, C.SAND); band(4378, 4401, s => along(ROAD, s, 2) + 0.5, -6.5, C.LAWN);

  outline([[588, 7], [591, 7], [607, 33], [604, 34]], C.PATH);

  for (const [a, b] of [[526, TO - 44], ...pieces(5000, WEST.GATE, 4)]) band(a, b, s => along(KORDON, clamp(s, a + 0.06, b - 0.06), 1), s => along(KORDON, clamp(s, a + 0.06, b - 0.06), 2), C.KORDON);
  for (const s of every([820, TO - 50, 10], [5009, WEST.GATE, 10])) across(s, along(KORDON, s, 1), along(KORDON, s, 2), 0.2, C.PAVERS, o => o === C.KORDON);
  for (const [a, b, d0, d1] of DECKS) band(a, b, d0, d1, C.DECK);
  for (const [s, d0, d1] of ACROSS) across(s, d0, d1, 1.9, C.PATH, o => o === C.LAWN || o === C.SHINGLE); for (const [a, b, d] of ALONG) band(a, b, d - 0.9, d + 0.9, C.PATH, o => o === C.LAWN);
  for (const [a, b, d0, d1, c] of PAVED) band(a, b, s => (d0 === 6 ? path(s) + 5.8 : d0), d1, c);
  band(GARDEN[0], GARDEN[1], GARDEN[2], GARDEN[3], C.LAWN); band(2419.4, 2422.6, 18.5, 52, C.CONCRETE);
  for (const [a, b, d0, d1] of BASKET) {
    const m = (a + b) / 2, w = (d0 + d1) / 2, line = (p: P[]) => { if (inside(m)) for (const q of thick(p.map(([s, d]) => at(s, d)), 0.2, false)) paint(q, C.LINE); }, arc = (s: number, d: number, r: number, from: number, to: number) => line(Array.from({ length: 13 }, (_, i) => { const t = from + ((to - from) * i) / 12; return [s + Math.cos(t) * r, d + Math.sin(t) * r] as P; }));
    band(a, b, d0, d1, C.COBALT); round(m, w, 1.8, C.CLAY);
    for (const [e, o] of [[a, 1], [b, -1]]) { band(Math.min(e + o * 0.7, e + o * 6.3), Math.max(e + o * 0.7, e + o * 6.3), w - 2.4, w + 2.4, C.CLAY); line([[e + o * 0.7, w - 2.4], [e + o * 6.3, w - 2.4], [e + o * 6.3, w + 2.4], [e + o * 0.7, w + 2.4]]); arc(e + o * 1.6, w, 6, o > 0 ? -1.5 : 1.64, o > 0 ? 1.5 : 4.64); }
    line([[a + 0.7, d0 + 0.7], [b - 0.7, d0 + 0.7], [b - 0.7, d1 - 0.7], [a + 0.7, d1 - 0.7], [a + 0.7, d0 + 0.7]]); line([[m, d0 + 0.7], [m, d1 - 0.7]]); arc(m, w, 1.8, 0, 6.2832);
  }
  { const [a, b, d0, d1] = SOCCER; band(a, b, d0, d1, C.HARD); if (inside(a)) for (const p of [[[a + 1, d0 + 1], [b - 1, d0 + 1], [b - 1, d1 - 1], [a + 1, d1 - 1], [a + 1, d0 + 1]], [[a + 1, (d0 + d1) / 2], [b - 1, (d0 + d1) / 2]], Array.from({ length: 17 }, (_, i) => [(a + b) / 2 + Math.cos(i * 0.3927) * 2.4, (d0 + d1) / 2 + Math.sin(i * 0.3927) * 2.4])]) for (const q of thick(p.map(([s, d]) => at(s, d)), 0.2, false)) paint(q, C.LINE); }
  for (const [s, d, r, c] of ROUNDS) { round(s, d, r + 0.35, C.RIM); round(s, d, r, c); }
  for (const [s, d, l, w] of OVALS) for (const [o, c] of [[0, C.RIM], [0.55, C.GRASS]]) outline(Array.from({ length: 20 }, (_, i): P => [s + Math.cos(i * 0.314) * (l / (l > 4 ? 2 : 1) - o), d + Math.sin(i * 0.314) * (w - o)]), c);
  for (const p of STREAMS) outline(p.map((q): P => [q[0], q[1]]), C.POND, o => o === C.SHINGLE || o === C.LAWN);
  WEST.halkGround({ at, inside, paint, outline, round });
}

type ShoreKit = Kit & { tree(x: number, y: number, r: number, kind: "leaf" | "pine" | "bush", seed: number): void; car(x: number, y: number, u: P, seed: number): void; person(x: number, y: number, k: number): void; clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number };

export function shoreShapes(kit: ShoreKit, shore: Shore, steps: P[][]) {
  if (!shore.cells.size) return;
  const { add, heightAt, tree, car, person, clear, classAt } = kit, { turn } = builder(kit), { at, way, path } = shore;
  const inside = (s: number) => { const [x, y] = at(s, 0); return x > GX + 6 && x < GX + TW - 6 && y > GY + 6 && y < GY + TH - 6; };
  const h = (s: number, d: number) => heightAt(...at(s, d));
  /** A box `l` metres along the shore and `w` across it. */
  const block = (s: number, d: number, l: number, w: number, b: number, t: number, wc: number, rc: number, o = {}) => { if (inside(s)) kit.box(...at(s, d), way(s), l, w, b, t, { wc, rc, ...o }); };
  const rect = (r: Row) => ({ s: (r[0] + r[1]) / 2, d: (r[2] + r[3]) / 2, l: r[1] - r[0], w: r[3] - r[2] });
  const out = (s: number): P => { const [x, y] = way(s); return [-y, x]; }, turned = (s: number, a: number): P => { const [x, y] = way(s), n = out(s); return [x * Math.cos(a) + n[0] * Math.sin(a), y * Math.cos(a) + n[1] * Math.sin(a)]; };
  const L = (s: number) => kerbs(s)[0], R = (s: number) => kerbs(s)[1];
  const gaps = [...CROSSINGS, ...ACROSS.filter(r => r[1] < 9).map(r => r[0])];

  // the wall above the pebbles with its white railing, and the stairs through it
  const stairs = steps.map(p => p.map(q => shore.sd(...q))).filter((p): p is P[] => p.every(q => !!q)).map(p => (p[0][0] + p.at(-1)![0]) / 2).filter(s => s > 805 && !west(s) && rim(s).wall).concat(WEST.STAIRS);
  const rail = (s: number, d: number, l: number, w: number, t: number) => {
    const rust = s > 5558 && s < 5666, side = rust ? 0xa8502f : 0xf4f5f3, top = rust ? 0xc4683f : 0xffffff;
    for (const [y, k] of [[1.02, 0.16], [0.52, 0.1]]) block(s, d, l || 0.1, w || 0.1, t + y - k / 2, t + y + k / 2, side, top, { airy: true });
    for (let k = 0.5; k < l + w; k++) block(l ? s - l / 2 + k : s, l ? d : d - w / 2 + k, 0.12, 0.12, t, t + 1.05, rust ? side : 0xe9ebea, top, { airy: true });
  };
  for (const [a, b] of [...pieces(805, 4376, 3), ...pieces(5000, WEST.ROCKS, 3)]) {
    const s = (a + b) / 2, { d, wall } = rim(s), next = rim(b + 0.05), t = h(s, d - 1.2);
    if (!inside(s)) continue;
    if (Math.abs(next.d - rim(b - 0.05).d) > 1.5 && (wall || next.wall)) {   // the side of a terrace that stands out over the beach
      const lo = Math.min(next.d, d), hi = Math.max(next.d, d), up = Math.max(t, h(b + 1.2, next.d - 1.2));
      block(b, (lo + hi) / 2, 0.5, hi - lo + 0.5, Math.min(h(b - 2, hi - 1), h(b + 2, hi - 1)) - 0.8, up + 0.12, 0xc9c2b4, 0xe3dccd); rail(b, (lo + hi) / 2, 0, hi - lo, up);
    }
    if (!wall || STANDS.some(r => s > r[0] && s < r[1] && r[2] < d + 1)) continue;
    block(s, d, b - a + 0.1, 0.5, h(s, d + 1.6) - 0.6, t + 0.12, 0xc9c2b4, 0xe3dccd);
    if (free(s, stairs, 1.9) && s < WEST.GATE) rail(s, d - 0.1, b - a, 0, t);
  }
  for (const s of stairs) { const { d } = rim(s), t = h(s, d - 1.2), b = h(s, d + 5), n = Math.max(4, Math.round((t - b) / 0.32)); for (let i = 0; i < n; i++) block(s, d + 0.4 + i * 0.62, 1.7, 0.64, b - 0.3, t - ((t - b) * (i + 0.6)) / n, 0x8f9599, i & 1 ? 0xb9bfc2 : 0xa7adb1); for (const e of [-0.9, 0.9]) block(s + e, d + 0.4 + n * 0.31, 0.1, n * 0.62, t - (t - b) * 0.5 + 0.7, t - (t - b) * 0.5 + 0.85, 0xf4f5f3, 0xffffff, { airy: true }); }
  for (const r of STANDS) {
    const { s, w } = rect(r), t = Math.max(h(s, r[2] - 2), h(s, r[3] + 2) + 1.6), b = h(s, r[3] + 1.5), n = Math.max(4, Math.round(w / 0.9));
    for (let q = r[0]; q < r[1] - 0.1; q += 8) for (let i = 0; i < n; i++) { const l = Math.min(8, r[1] - q); block(q + l / 2, r[2] + ((i + 0.5) * w) / n, l + 0.1, w / n + 0.05, b - 0.6, t - ((t - b) * (i + 0.4)) / n, 0xd9d0bf, i & 1 ? 0xf1eadc : 0xe6ddcc); }
  }
  for (const r of HUTS) { const { s, d, l, w } = rect(r), b = h(s, d); block(s, d, l, w, b - 0.6, b + 2.7, 0xb4b0a8, 0xd6d2c8); block(s, d + w / 2, l * 0.7, 0.12, b + 0.2, b + 2.1, 0x59616a, 0x59616a); }
  if (inside(2421)) {   // the garden's white walls, and the ramp down between its lawns
    const b = h(2410, 30), low = h(2410, 40);
    for (const o of [-1, 1]) { for (let k = 0; k < 6; k++) block(2422.5 + o * (3.2 + k * 2.9), 37.2 - k * 0.75, 3.1, 0.8, low - 0.5, b + 0.7, 0xf0eee8, 0xffffff); block(2421 + o * 6, 40.5, 5.5, 3, low - 0.3, low + 2.8, 0xe9e6de, 0xfaf9f5); }
    for (let k = 0; k < 14; k++) block(2421, 25 + k * 2, 2.6, 2.05, low - 0.4, b - ((b - low) * k) / 14 + 0.12, 0xc9c4ba, 0xe0dbd0);
  }

  // hedges: one between the cycle path and the track, one where the lawns begin
  for (let s = 660; s < 4376; s += 3.05) {
    if (!inside(s) || !free(s + 1.5, gaps, 3.4)) continue;
    const c = [0x4f8a36, 0x5b9a3d, 0x47802f][Math.round(s) % 3], b = h(s, path(s) + 3);
    block(s + 1.5, path(s) + 3, 3.1, 0.75, b, b + 0.75, 0x3c6e2a, c);
    const e = at(s + 1.5, path(s) + 6.2); if (classAt(...e) === C.LAWN && clear(...e, 0.5)) block(s + 1.5, path(s) + 6.2, 3.1, 0.7, b, b + 0.6, 0x3c6e2a, c);
  }
  for (const s of every([5012, 5688, 3.05])) if (inside(s) && free(s + 1.5, WEST.CROSSINGS, 7.5) && Math.abs(s - 5074) > 5) { const b = h(s, path(s) + 2.8); block(s + 1.5, path(s) + 2.82, 3.1, 0.5, b, b + 0.6, 0x3c6e2a, [0x4f8a36, 0x5b9a3d, 0x47802f][Math.round(s) % 3]); }
  // cars: in the bays, along the kerbs, and aslant in the car parks between the boulevard's sides
  const seed = (s: number, k: number) => Math.round(s * 10) + k * 7919;
  for (const [list, land] of [[BAYS, 0], [BAYS_LAND, 1]] as [Row[], number][]) for (const [a, b] of list) for (let s = a + 1.35; s < b; s += 2.7) { const k = seed(s, land), n = out(s), v = hash(k, 401); if (inside(s) && v < 0.84) car(...at(s, land ? L(s) - 2.8 : R(s) + 2.7), v < 0.42 ? n : [-n[0], -n[1]], k); }
  for (const [list, land] of [[KERB, 0], [KERB_LAND, 1]] as [Row[], number][]) for (const [a, b] of list) for (let s = a + 2.6; s < b - 1.5; s += 5.8) { const k = seed(s, 2 + land); if (inside(s) && hash(k, 402) < 0.86) car(...at(s, land ? L(s) - 1.3 : R(s) + 1.35), land ? way(s) : turned(s, Math.PI), k); }
  for (const p of SPLITS) for (let s = p.cars[0] + 1.75; s < p.cars[1]; s += 3.5) for (const [k, d] of [along(p.rows, s, 2) + 2.7, along(p.rows, s, 3) - 2.7].entries()) if (inside(s) && hash(seed(s, 5 + k), 403) < 0.9) car(...at(s, d), turned(s, 0.9 + (hash(seed(s, k), 404) < 0.5 ? Math.PI : 0)), seed(s, 5 + k));
  for (const p of SPLITS) for (const [a, b] of p.beds) for (let s = a + 3; s < b; s += 6) { const d = (along(p.rows, s, 2) + along(p.rows, s, 3)) / 2; if (inside(s)) tree(...at(s, d), 1.9 + hash(s, 405), "leaf", seed(s, 9)); }

  // bus stops: a white roof on a glass back
  for (const [s, d] of [...STOPS.map(s => [s, R(s) + 4]), ...STOPS_LAND.map(s => [s, L(s) - 5])]) {
    if (!inside(s)) continue;
    const b = h(s, d), back = d < -9 ? -1 : 1;
    block(s, d, 5.6, 2.2, b + 2.5, b + 2.75, 0xe3e6e6, 0xfafafa); block(s, d + back * 0.95, 5.2, 0.1, b + 0.3, b + 2.4, 0x9fb9c4, 0xc9dde4); block(s, d + back * 0.5, 4, 0.5, b, b + 0.5, 0x6e4a30, 0xa9764c);
    for (const e of [-2.6, 2.6]) block(s + e, d + back * 0.9, 0.16, 0.16, b, b + 2.6, 0x4b5258, 0x4b5258);
    block(s + 4.4, d, 0.14, 0.14, b, b + 2.9, 0x4b5258, 0x4b5258); block(s + 4.4, d, 0.9, 0.12, b + 2.1, b + 2.9, 0x2f6fae, 0x2f6fae);
    for (let k = 0; k < 3; k++) if (hash(seed(s, k), 406) < 0.7) person(...at(s - 1.6 + k * 1.5, d - back * 0.3), seed(s, 30 + k));
  }
  // white bollards along the land side, young trees on the sea side where nobody parks, lamps by the pebbles
  for (const s of every([665, 4330, 3.2], [5004, 5760, 3.2])) if (inside(s) && ![...BAYS_LAND, ...KERB_LAND].some(r => s > r[0] - 1 && s < r[1] + 1) && free(s, STOPS_LAND, 15) && free(s, CROSSINGS, 2.4) && classAt(...at(s, L(s) - 0.8)) === C.PAVERS) { const b = h(s, L(s) - 0.8); block(s, L(s) - 0.8, 0.4, 0.4, b, b + 0.7, 0xf2efe6, 0xffffff, { airy: true }); }
  for (const s of every([5064, 5745, 3.2])) if (inside(s) && ![...WEST.BAYS, ...WEST.KERB].some(r => s > r[0] - 1 && s < r[1] + 1) && free(s, WEST.CROSSINGS, 2.4) && classAt(...at(s, R(s) + 0.8)) === C.PAVERS) { const b = h(s, R(s) + 0.8); block(s, R(s) + 0.8, 0.4, 0.4, b, b + 0.7, 0xf2efe6, 0xffffff, { airy: true }); }
  for (const s of every([672, 4330, 9], [5278, 5290, 6], [5526, 5760, 7])) if (inside(s) && ![...BAYS, ...KERB].some(r => s > r[0] - 2 && s < r[1] + 2) && free(s, STOPS, 14) && free(s, CROSSINGS, 4) && path(s) - R(s) > 3.4) tree(...at(s, path(s) - 1.4), 1.5 + hash(s, 407) * 0.7, "leaf", seed(s, 11));
  for (const s of every([815, 4370, 25], [5005, WEST.GATE, 20])) { const d = along(KORDON, s, 2) - 0.9, q = at(s, d); if (inside(s) && clear(...q, 0.5)) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h: 5.4, warm: true }); }
  for (let s = 530; s < 805; s += 24) { const q = at(s, along(KORDON, s, 1) - 0.6); if (inside(s)) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h: 4.4, warm: true }); }

  // what children climb on
  const play = (s: number, d: number, r: number, k: number) => {
    const b = h(s, d), c = [0xd9482f, 0x2f6fae, 0xf0b23c, 0x4f9a4f][k % 4], e = [0xf0c33c, 0x2f8f9a, 0xd23b2e, 0x8a4fa8][(k >> 1) % 4], x = s - r * 0.35;
    block(x, d, 1.9, 1.9, b, b + 1.9, c, 0xe0b880); block(x, d, 2.3, 2.3, b + 3.2, b + 3.4, e, e, { roof: Roof.HIP, slope: 0.7 }); for (const i of [-0.85, 0.85]) for (const j of [-0.85, 0.85]) block(x + i, d + j, 0.16, 0.16, b + 1.9, b + 3.2, 0x8a6242, 0x8a6242);
    for (let i = 0; i < 6; i++) block(x + 1.2 + i * 0.5, d, 0.55, 0.8, b, b + 1.8 - i * 0.3, e, e);
    if (r > 4.5) { const q = d + r * 0.5; block(s + r * 0.2, q, 3.4, 0.2, b + 2.2, b + 2.4, c, c); for (const i of [-1.7, 1.7]) block(s + r * 0.2 + i, q, 0.2, 0.9, b, b + 2.3, c, c); for (const i of [-0.8, 0.8]) block(s + r * 0.2 + i, q, 0.5, 0.35, b + 0.5, b + 0.65, 0x3a3230, 0x3a3230); turn(...at(s + r * 0.3, d - r * 0.55), [[b, 1.1], [b + 0.45, 1.1]], e, Tex.SWIRL); }
  };
  for (const [k, [s, d, r, c]] of ROUNDS.entries()) if (c !== C.SAND && inside(s)) play(s, d, r, k);
  if (inside(1352)) { const b = h(1352, 20); for (const [s, d, l, w, t] of [[1351, 14, 8, 1.4, 2.6], [1355, 21, 1.4, 13, 2.2], [1348, 24, 3, 4, 1.6]]) block(s, d, l, w, b, b + t, 0x3a4048, 0x565d66); for (let i = 0; i < 6; i++) block(1351, 18 + i * 0.9, 2.2, 0.95, b, b + 2.4 - i * 0.38, 0x2f8f5a, 0x3fae6e); }
  for (const [a, b, d0, d1] of BASKET) for (const [s, o] of [[a, 1], [b, -1]]) if (inside(s)) { const d = (d0 + d1) / 2, g = h(s, d); block(s, d, 0.25, 0.25, g, g + 3.2, 0x4b5258, 0x4b5258); block(s + o * 0.9, d, 0.12, 1.8, g + 2.8, g + 3.9, 0xf4f4f0, 0xffffff); turn(...at(s + o * 1.3, d), [[g + 3, 0.3], [g + 3.1, 0.3]], 0xe0662c); }
  for (const [a, b, d0, d1] of [SOCCER, [1476, 1498, 12, 30]]) for (const [s0, s1, e0, e1] of [[a, b, d0, d0], [a, b, d1, d1], [a, a, d0, d1], [b, b, d0, d1]]) for (let t = 0; t < 1; t += 1 / Math.ceil((s1 - s0 + e1 - e0) / 3)) if (inside(a)) { const s = s0 + (s1 - s0) * t, d = e0 + (e1 - e0) * t, g = h(s, d); block(s, d, 0.14, 0.14, g, g + 2.8, 0x5b6167, 0x8a9094, { airy: true }); const n = Math.ceil((s1 - s0 + e1 - e0) / 3), l = (s1 - s0 + e1 - e0) / n; for (const y of [1.4, 2.7]) block(s + (s1 > s0 ? l / 2 : 0), d + (e1 > e0 ? l / 2 : 0), s1 > s0 ? l : 0.08, e1 > e0 ? l : 0.08, g + y, g + y + 0.1, 0x8a9094, 0x9aa0a4, { airy: true }); }


  // pergolas of brown slats, beds with rims to sit on, benches along the promenade
  for (const r of PERGOLAS) {
    const { s, d, l, w } = rect(r), b = h(s, d);
    for (const i of [-1, 1]) for (const j of [-1, 1]) block(s + (i * (l - 0.3)) / 2, d + (j * (w - 0.3)) / 2, 0.24, 0.24, b, b + 2.7, 0x7a5a44, 0x7a5a44);
    for (const j of [-1, 1]) { block(s, d + (j * (w - 0.2)) / 2, l, 0.22, b + 2.6, b + 2.85, 0x8a6650, 0xf0e8dc, { airy: true }); block(s + (j * (l - 0.2)) / 2, d, 0.22, w, b + 2.6, b + 2.85, 0x8a6650, 0xf0e8dc, { airy: true }); }
    if (l > w) for (let x = r[0] + 0.7; x < r[1] - 0.4; x += 0.9) block(x, d, 0.3, w, b + 2.75, b + 2.95, 0x6e5040, 0x94705a, { airy: true }); else for (let y = r[2] + 0.7; y < r[3] - 0.4; y += 0.9) block(s, y, l, 0.3, b + 2.75, b + 2.95, 0x6e5040, 0x94705a, { airy: true });
    block(s, d, Math.min(2.4, l * 0.5), Math.min(2.4, w * 0.5), b, b + 0.5, 0x6e4a30, 0xb98a5c);
  }
  for (const [s, d] of [[1630.5, 25.5], [3010, 14]]) if (inside(s)) for (const [x, y, a] of [[-2.6, -1.6, 0.4], [2, 2.2, 2.7], [2.4, -3, 1.4]]) {   // white sails over a lawn
    const b = h(s, d), p = [0, 2.3, 4.1].map((t): P => at(s + x + Math.cos(a + t) * 2.6, d + y + Math.sin(a + t) * 2.6));
    add({ k: "prism", pts: area(p) < 0 ? p.reverse() : p, b: b + 3, t: b + 3.15, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xf4f4f0, rc: 0xffffff, seed: 1, slope: 0, floor: 3, shop: false }); for (const q of p) turn(...q, [[b, 0.09], [b + 3.1, 0.09]], 0xd9dcdb);
  }
  for (const [s, d, l] of OVALS) if (inside(s)) for (let k = 0; k < (l > 4 ? 7 : 3); k++) { const q = at(s + (k - (l > 4 ? 3 : 1)) * 1.1, d); add({ k: "tree", x: q[0], y: q[1], b: heightAt(...q), r: 0.75, h: 0.9, kind: "bush", seed: seed(s, 15 + k) }); }
  for (const s of every([822, 4320, 13], [5008, 5900, 10.5])) for (const d of [along(KORDON, s, 1) + 0.9, along(KORDON, s, 2) - 2.3]) { const q = at(s, d); if (inside(s) && classAt(...q) === C.KORDON && clear(...q, 1.2) && hash(seed(s, 16), Math.round(d)) < 0.75) { const b = heightAt(...q); block(s, d, 2.2, 0.6, b, b + 0.48, 0x4b4038, 0x8a6a50); } }
  for (const [a, b, d0, d1, c] of PAVED) if ((c === C.PLAZA || c === C.SLATE) && b - a > 12) for (let k = 0; k < ((b - a) * (d1 - d0)) / 34; k++) { const s = a + 2 + hash(a, k, 412) * (b - a - 4), d = d0 + 3 + hash(a, k, 413) * (d1 - d0 - 5), q = at(s, d); if (!inside(s) || classAt(...q) !== c || !clear(...q, 1.6)) continue; const g = heightAt(...q); if (k % 4 === 3) { person(...q, seed(s, 24)); continue; } if (k % 4 === 0) block(s, d, 2.6, 0.8, g, g + 0.5, 0x3f3a36, 0x5b544e); else if (k % 4 === 1) { block(s, d, 1.7, 1.7, g, g + 0.55, 0xd6cdbd, 0x6b8a3a); tree(...q, 1.7 + hash(k, a, 414) * 0.6, "leaf", seed(s, 17)); } }

  // cafés, their awnings, and shades over the tables
  const shade = (s: number, d: number, c: number, r = 1.35) => { const q = at(s, d), b = heightAt(...q); turn(...q, [[b, 0.09], [b + 2.1, 0.09]], 0xe9e2d4); turn(...q, [[b + 2.05, r], [b + 2.25, r * 0.96], [b + 2.8, 0.1]], c); };
  for (const r of CAFES) {
    const [s0, s1, d0, d1, kind, c] = r, { s, d, l, w } = rect(r), b = h(s, d);
    if (!inside(s)) continue;
    if (kind === HOUSE) {
      block(s, d, l, w, b - 0.6, b + 3.6, 0xe9e4da, c, { wall: Wall.GLASS, wc: 0xdfe3e2 }); block(s, d, l + 0.7, w + 0.7, b + 3.5, b + 3.95, 0xf4f1ea, c, { roof: Roof.FLAT });
      if (l * w > 60) { block(s - l * 0.22, d, 1.8, 1.3, b + 3.9, b + 4.9, 0xc9cdcd, 0xdfe3e4); block(s + l * 0.2, d - w * 0.2, 1.3, 1.1, b + 3.9, b + 4.6, 0xb9bec1, 0xd3d7d8); }
    } else if (kind === HIP) { block(s, d, l, w, b + 2.4, b + 2.6, 0xe9e4da, c, { roof: Roof.HIP, slope: 0.5 }); for (const i of [-1, 1]) for (const j of [-1, 1]) block(s + i * (l / 2 - 0.3), d + j * (w / 2 - 0.3), 0.2, 0.2, b, b + 2.4, 0x7a5a44, 0x7a5a44); }
    else if (kind === TENT) {
      const n = Math.max(1, Math.round(l / 5.4)), m = Math.max(1, Math.round(w / 5.4));
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = s0 + ((i + 0.5) * l) / n, y = d0 + ((j + 0.5) * w) / m; block(x, y, l / n - 0.12, w / m - 0.12, b + 2.6, b + 2.8, c, c, { roof: Roof.HIP, slope: 0.34 }); block(x - l / n / 2 + 0.2, y + w / m / 2 - 0.2, 0.14, 0.14, b, b + 2.6, 0xe3e0d8, 0xe3e0d8); if (j === m - 1) block(x, y + w / m / 2 - 0.8, 1.2, 0.8, b, b + 0.75, 0x7a5a44, 0xd9c4a4); }
    } else for (let x = s0 + 1.6; x < s1; x += 3.2) for (let y = d0 + 1.5; y < d1; y += 3.2) { shade(x, y, c); const g = h(x, y); block(x + 0.5, y + 0.8, 0.8, 0.8, g, g + 0.72, 0x7a5a44, 0xe0cba8); }
  }
  for (const [s0, s1, d0, d1, c, e, square] of CLUBS) for (let y = d0, j = 0; y < d1; y += 4.3, j++) for (let x = s0 + 1.4, i = 0; x < s1 - 1; x += 3.5, i++) {
    const q = at(x, y);
    if (!inside(x) || y > along(WATER, x, 1) - 6 || classAt(...q) !== C.SHINGLE || !clear(...q, 1) || Math.abs(i - Math.round((s1 - s0) / 7)) < 0.5) continue;
    const b = heightAt(...q), k = (i >> 2) + (j >> 1) & 1 ? c : e;
    if (square) { kit.box(...q, turned(x, (hash(seed(x, j), 428) - 0.5) * 0.5), 2.2, 2.2, b + 2.1, b + 2.25, { wc: k, rc: k, roof: Roof.HIP, slope: 0.3 }); block(x, y, 0.12, 0.12, b, b + 2.1, 0xe9e2d4, 0xe9e2d4); } else shade(x, y, k);
    for (const o of [-1, 1]) block(x + o * 0.85, y + 1.5, 0.66, 1.9, b, b + 0.4, 0xe3ddd0, hash(seed(x, j), 415) < 0.3 ? 0x8fc0dc : 0xf6f4ee);
  }
  for (const [s, d] of TOWERS) if (inside(s)) { const b = h(s, d); for (const i of [-1, 1]) for (const j of [-1, 1]) block(s + i, d + j, 0.2, 0.2, b, b + 2.4, 0xf4f4f0, 0xf4f4f0); block(s, d, 2.7, 2.7, b + 2.3, b + 2.5, 0xf4f4f0, 0xf4f4f0); block(s, d - 0.2, 2.2, 1.9, b + 2.5, b + 4.3, 0xf4f4f0, 0xd9dcdb); block(s, d - 0.2, 2.8, 2.5, b + 4.3, b + 4.5, 0xc8372d, 0xfafafa); for (let i = 0; i < 5; i++) block(s, d + 1.6 + i * 0.5, 1, 0.5, b, b + 2 - i * 0.4, 0xe9e4da, 0xf4f1ea); }
  for (let k = 0; k < 16; k++) { const s = 1870 + k * 2.4, d = 31.5 + k * 0.95 + hash(k, 416) * 2, b = h(s, d); if (inside(s)) turn(...at(s, d), [[b - 0.3, 1.1 + hash(k, 417) * 0.7], [b + 0.5, 0.9], [b + 0.95, 0.3]], pick([0xc3b499, 0xb09f84, 0xd3c4a8], hash(k, 418))); }

  // palms in rows along the promenade, on its terraces and between the paths at Olbia; groves on the lawns
  const row = (a: number, b: number, d: (s: number) => number, step: number) => { for (let s = a; s < b; s += step) { const q = at(s, d(s)); if (inside(s) && free(s, stairs, 1.6) && clear(...q, 0.9)) add({ k: "palm", x: q[0], y: q[1], b: heightAt(...q), h: 4.8 + hash(seed(s, 19), 30) * 2, r: 2.1 + hash(seed(s, 19), 31) * 0.5, seed: seed(s, 19) }); } };
  row(368, 590, s => path(s) + 3.8, 6.3); row(528, 640, s => along(KORDON, s, 1) - 1.2, 7.5); row(532, 640, s => along(KORDON, s, 2) + 1.4, 7.5); row(642, 742, s => along(KORDON, s, 2) + 1.2, 7);
  row(810, 1650, s => along(KORDON, s, 1) + 0.9, 9.8); row(815, 1650, s => along(KORDON, s, 2) - 1.7, 9.8); row(1655, 2142, s => along(KORDON, s, 1) - 0.8, 8.5); row(1659, 2142, s => along(KORDON, s, 2) + 0.9, 8.5);
  row(2146, 4330, s => along(KORDON, s, 1) + 0.8, 7.4); row(2440, 2760, s => along(KORDON, s, 2) - 1.6, 8.2); row(3002, 3120, s => 31.5 + (s - 3002) * 0.02, 6.2);
  for (const [a, b, d0, d1] of DECKS) if (b - a > 25 && d1 < 41 && !west(a)) row(a + 2.5, b - 1, () => (d0 + d1) / 2 + 0.5, 5.6);
  for (let s = 528; s < 645; s += 4.6) { const d = rim(s).d - 2.5 - hash(s, 434) * 3, q = at(s, d); if (inside(s) && hash(s, 435) < 0.7 && classAt(...q) === C.LAWN && clear(...q, 1.6)) tree(...q, 1.7 + hash(s, 436) * 1.2, "leaf", seed(s, 27)); }
  row(5009, 5084, s => along(KORDON, s, 2) - 1.5, 10.4); row(5186, 5330, s => along(KORDON, s, 2) - 1.8, 10.4); row(5367, 5400, s => along(KORDON, s, 2) - 1.6, 10.4); row(5418, 5462, s => along(KORDON, s, 2) - 1.6, 10.4);
  row(4335, 4361, () => 7.5, 5.4); row(4335, 4361, () => 11.5, 5.4); row(4335, 4361, () => 15.5, 5.4);
  for (const [a, b, d0, d1, n] of GROVES) for (let k = 0; k < n * 1.5; k++) { const s = a + hash(a, k, 420) * (b - a), d = d0 + hash(a, k, 421) * (d1 - d0), q = at(s, d), c = inside(s) ? classAt(...q) : -1; if (c === C.LAWN && clear(...q, 1.4)) tree(...q, 1.9 + hash(a, k, 422) * 1.5, hash(a, k, 423) < 0.22 ? "pine" : "leaf", seed(s, 21)); }
  for (let s = 215; s < 4376; s += 3.7) { const q = at(s, 7 + hash(s, 424) * 26); if (inside(s) && hash(s, 425) < 0.22 && classAt(...q) === C.LAWN && clear(...q, 0.8)) tree(...q, 0.8, "bush", seed(s, 22)); }
  // a crowd by the water, strollers on the promenade
  for (const s of every([820, 4330, 2.1], [5004, 5290, 2.1], [5291, 5490, 0.9], [5538, 5650, 0.8], [5700, 5822, 0.9], [5885, 6060, 2.1])) { const d = along(WATER, s, 1) - 4 - hash(s, 429) * 12, q = at(s, d), v = hash(s, 430); if (inside(s) && v < 0.36 && d > rim(s).d + 6 && classAt(...q) === C.SHINGLE && clear(...q, 1.7)) { if (v < 0.24) shade(s, d, pick([0xffffff, 0xf4efe2, 0xd8452f, 0x2f7fc4, 0xf0c23c, 0xe58a86, 0x2f8f6a], hash(s, 431)), 1.1); person(...at(s + 1.2, d + 0.6), seed(s, 25)); } }
  for (const s of every([530, 4340, 5], [5003, WEST.GATE, 3])) { const u = hash(s, 432), k0 = along(KORDON, s, 1), k1 = along(KORDON, s, 2), q = at(s, k0 + 1.4 + (k1 - k0 - 2.6) * hash(s, 433)); if (inside(s) && u < 0.6 && classAt(...q) === C.KORDON) person(...q, seed(s, 26)); }
  // riders on the blue path, runners on the track
  for (const s of every([380, 4376, 17], [5015, 5720, 17])) { const v = hash(s, 426), k = seed(s, 23); if (!inside(s)) continue; if (v < 0.42) { const o = v < 0.21 ? 0.7 : 1.8, b = h(s, path(s) + o); block(s, path(s) + o, 1.5, 0.12, b + 0.25, b + 0.8, 0x2d3238, 0x2d3238); person(...at(s, path(s) + o), k); } if (hash(s, 427) < 0.45) person(...at(s + 6, path(s) + 4.3), k + 1); }
  WEST.halkShapes({ kit, at, h, inside, block, play, palm: (s, d) => row(s, s + 0.5, () => d, 1), tree, person });
}
