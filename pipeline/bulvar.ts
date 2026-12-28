// Atatürk Bulvarı from the harbour to Dumlupınar and on along 100. Yıl Bulvarı to the tunnels in the centre, ten kilometres
// measured on satellite images straightened along the median and checked street by street. `s` runs from the harbour
// to the centre along the middle; `d` is how far to the left of it: the side that drives back is positive.
import type { Kit } from "./build.ts";
import type { Bed } from "./cells.ts";
import { along, between, follow, parallel, rounded } from "./follow.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { clamp, disc, hash, smooth, walk } from "./grid.ts";
import { C, Tex } from "./shapes.ts";
import { measured } from "./measured.ts";

type Row = number[];
/** OpenStreetMap ways, head to tail: out along the right, and back. */
const OUT = [90066065, 1089537382, 1089537380, 90066169, 514524248, 669986019, 514811332, 973717912, 973717923, 973717924, 514811481, 514524247, 524408094, 524408091, 90066063, 637243300, 637243301, 614849333, 987706568, 1565329408, 987706567, 691283048, 119237296, 119237298, 675662284, 985631326, 220099731, 887469246, 661348676, 985617474, 91735626, 661235563, 985617472, 985617470, 91711469, 91711503, 91711507, 91711480, 28280148, 1033324483];
const BACK = [651883833, 661235559, 1184994830, 28280150, 220938570, 985617471, 661235561, 91735633, 985617473, 661235565, 887469243, 220099371, 1062265385, 661348679, 675662285, 119237297, 887469240, 119237295, 1184994834, 637243302, 637243299, 637240860, 1159373710, 1159373711, 973717914, 973717926, 90066120, 1089537378, 1184994841, 1089537384, 1320817113, 90066194];
/** In the centre the way back is the lower road; the chain above follows the street beside it. */
const BESIDE = new Set([661235559, 1184994830, 28280150, 220938570]), LOWER = new Set([985617502, 91711495, 91711520, 91711459, 985617469]);
/** Where there aren't three lanes to drive in: two past MarkAntalya, four where the streets beside have joined in. */
const TRACKS = new Map([...[985617470, 91711469, 91711503, 91711507, 91711480, ...LOWER].map((id): P => [id, 2]), [28280148, 4], [651883833, 4]]);
const isOut = new Set(OUT), isBack = new Set([...BACK.filter(id => !BESIDE.has(id)), ...LOWER]);

/** [s, left kerb, left outer line, median's left edge, its right edge, right outer line, right kerb]. */
const ROAD: Row[] = [
  [30, 15.6, 14.6, 4, -7.6, -16.8, -18.3], [60, 15.6, 14.8, 4.5, -6.7, -15.4, -16], [100, 14.9, 14.3, 4.2, -6, -15.4, -16.4], [180, 14.9, 14.3, 4, -5.5, -15.2, -16], [260, 15.2, 14.7, 4.2, -4.7, -14.8, -15.8], [340, 14.9, 14.7, 4.2, -4.3, -14.5, -14.8], [420, 14.1, 13.4, 3.7, -4.9, -15.2, -16.2], [500, 13.8, 13.3, 3.2, -5.3, -15.4, -16.2], [540, 13.5, 13, 2.6, -1.9, -15.8, -16.4], [600, 14.9, 13.9, 2.7, -1.3, -15.8, -16.4], [625, 14.7, 13.9, 3.6, -1.4, -15.8, -16.7], [668, 14.8, 14.3, 0.8, -3.2, -14.3, -14.6], [700, 14.8, 14.3, 0.8, -3.4, -14.3, -15.4], [735, 14.7, 14.3, 1, -3.7, -14.3, -15.3], [760, 14.8, 14.3, 4.2, -3.9, -14.3, -15.2], [800, 15.1, 14.6, 5, -3.2, -13.5, -14], [900, 15.6, 15.1, 5.3, -3, -13.2, -13.9], [1000, 16, 15.6, 5.6, -2.7, -12.9, -13.5], [1100, 16.1, 15.7, 5.8, -2.4, -12.6, -13], [1300, 16.1, 15.8, 6.1, -2.5, -12.2, -12.6], [1400, 16.1, 15.8, 6.4, -2.4, -12.1, -12.5], [1500, 16.4, 16, 6.4, -2.1, -12.1, -12.6], [1600, 16.6, 16.1, 6.3, -2.1, -12, -12.3], [1700, 16, 15.6, 5.6, -2.3, -12.2, -12.7], [1800, 14.9, 14.4, 4.5, -3.3, -13.5, -14], [1840, 14.2, 13.7, 3.5, -4.7, -14.8, -15.4], [1866, 14.1, 13.5, 3.3, -4.7, -15, -15.4], [1905, 13.9, 13.4, 3.3, 1.7, -15.4, -15.9], [2033, 13.9, 13.4, 3.3, 1.7, -15.4, -15.9], [2060, 13.4, 13, 3.2, -5.2, -15.2, -15.8], [2100, 13.7, 13.2, 3.5, -4.7, -15.2, -15.8], [2160, 14.2, 13.7, 4.6, -3.9, -14.9, -15.4], [2200, 15.3, 14.9, 5.4, -3.3, -13.9, -14.6], [2260, 16.4, 16, 6, -2.4, -13, -13.6], [2340, 16.6, 16.1, 6.1, -2.4, -12.7, -13.4], [2420, 16.5, 16, 6, -2.3, -12.3, -13], [2500, 16.4, 15.8, 6, -2.1, -12.3, -12.9], [2600, 16.2, 15.7, 5.6, -2.3, -12.5, -13.1], [2650, 16.1, 15.6, 5.5, -2.3, -12.7, -13.2], [2690, 16.1, 15.6, 5.5, 3.7, -12.9, -13.4], [2765, 16.2, 15.6, 5.6, 3.9, -12.9, -13.4], [2810, 18.6, 16.9, 0.7, -1.3, -12, -12.6], [2886, 18.4, 16.7, 1.2, -1.3, -12, -12.6], [2918, 18.3, 16.7, 6.4, -1.3, -11.8, -12.5], [3000, 17.8, 16.4, 6.4, -1.9, -11.7, -12.3], [3100, 18, 16.5, 6.4, -1.9, -11.5, -12.2], [3160, 18, 16.7, 7, -1.3, -10.8, -11.3], [3240, 18.6, 17.2, 7.6, -0.7, -10.2, -10.9], [3330, 17.9, 17.5, 7.7, -0.7, -10.2, -10.8], [3420, 17.5, 17.1, 7.8, -0.6, -10.2, -10.7], [3500, 17.2, 16.7, 7.3, -1.1, -10.7, -11.1], [3600, 16.7, 16.2, 6.7, -1.5, -11.1, -11.6], [3700, 16.7, 16.4, 6.7, -1.4, -11.1, -11.6], [3800, 16.7, 16.4, 6.7, -1.1, -10.8, -11.3], [3900, 17.1, 16.6, 6.5, -0.9, -10.7, -11.2], [3960, 16.7, 16.2, 6.1, -1.3, -10.9, -11.5], [4000, 15.5, 14.6, 4.6, -1.4, -11.7, -12.2], [4040, 15.2, 14.4, 4.5, -1.5, -11.7, -12.2], [4075, 15.3, 14.6, 4.5, 1.2, -11.8, -12.3], [4150, 15.5, 14.7, 4.4, 1.3, -11.8, -12.3], [4190, 16.7, 15.1, 1.2, -0.6, -10.2, -10.9], [4210, 15.8, 15.1, 1.4, -0.5, -10.2, -10.9], [4290, 17.9, 15.7, 2.4, -0.4, -10.2, -10.8], [4335, 17.8, 16, 5.1, -0.2, -10.2, -10.8], [4400, 17.1, 15.5, 4.7, -1.1, -10.4, -11.3], [4500, 16.5, 15.3, 4.6, -1.4, -10.6, -11.3], [4600, 15.8, 15.2, 4.9, -0.2, -10.2, -10.8], [4700, 18, 16, 5.3, 0, -10.1, -10.6], [4790, 18.1, 15.7, 4.7, 0.5, -9.8, -10.8], [4850, 18.5, 15.8, 4.1, 0.7, -11.3, -12.3], [4950, 15.8, 15.6, 3.9, 0.7, -11.3, -12.3], [5025, 18, 16.7, 3.7, 0.9, -11.8, -12.9], [5065, 18, 17, 3.6, 0.4, -9.4, -10.3], [5120, 17.5, 16.9, 3.6, 1.2, -9.4, -10.3], [5200, 17.5, 16.9, 3.5, 0.5, -9.8, -12], [5260, 18.4, 17.1, 3.9, -0.4, -11.3, -12.2], [5340, 18.1, 17.1, 4.1, -0.6, -11.5, -12.6], [5450, 17.2, 16.7, 6.4, -1, -11.8, -12.6], [5600, 17.8, 17.1, 6.4, -1, -10.3, -11.5], [5700, 17.5, 16.9, 6.3, -0.9, -10.3, -11.1], [5780, 17.8, 17.1, 6.3, -0.7, -10.2, -10.8],
  [5850, 21.8, 21.6, 6.9, -0.6, -13.2, -13.9], [5930, 22.8, 22.6, 6, 2.1, -12.8, -13], [5960, 17.4, 17, 5.7, 2.6, -12.8, -14.6], [6008, 14.2, 13.7, 5, 2.1, -8.2, -9], [6045, 14.7, 14.2, 4.5, 1.3, -9, -10.1],
  [6150, 14.7, 14.2, 4.5, 1.2, -9.4, -10.3], [6267, 14.6, 14.1, 4.5, 1.2, -9.4, -10.3], [6423, 13.4, 12.9, 3.3, 0, -10, -10.6], [6600, 13.3, 12.8, 3, 0, -9.4, -10.2], [6683, 13.4, 12.9, 3, 0.2, -10.3, -10.9], [6712, 21.6, 14, 3.2, 0.3, -11.6, -13.6], [6745, 20.3, 15, 3.4, 0.4, -12.4, -13.6],
  [6800, 17.1, 16, 4.6, -0.9, -12.9, -13.5], [6840, 17.4, 16, 4.9, -1.8, -12.9, -13.5], [6950, 16.9, 16.2, 4.3, -2.4, -13.2, -13.9], [7050, 17.3, 16.4, 6.1, -2.5, -13.2, -14], [7100, 19.3, 17.2, 6.4, -2.4, -13.4, -14.3], [7160, 19.3, 18, 7.5, -1.9, -12.5, -13], [7195, 18.8, 18.2, 7.7, -0.8, -11.2, -11.6],
  [7240, 19, 17, 7, 0, -11, -11.4], [7300, 14, 13.6, 5.3, 1.2, -10.4, -11.4], [7345, 13.4, 13, 4.7, 2.7, -9, -9.6], [7400, 12.3, 11.8, 3.5, 2.3, -7.6, -8.2], [7480, 11.4, 10.9, 2.6, 1.2, -7.5, -8.2], [7510, 10.1, 9.6, 1.6, 0.3, -7.7, -8.4], [7618, 10.1, 9.6, 1.6, 0.3, -8, -8.6],
  [7679, 12.2, 11.7, 3.6, 2.4, -6.1, -6.7], [7780, 11.6, 11.1, 3.5, 2.4, -5.6, -6.3], [7807, 12, 11.4, 3.3, 2.3, -5.6, -6.3], [7870, 13.4, 12.6, 2.9, 1.9, -7.2, -7.8], [7900, 17.5, 13.6, 2.6, 0.6, -10, -16.6], [7935, 18, 14.4, 3.9, -2.7, -12.2, -16.5],
  [8000, 18, 14.5, 3.6, -2.9, -12.3, -16.5], [8100, 18.5, 14.5, 4.9, -3.8, -13.5, -17.4], [8200, 18, 14.5, 4.7, -3.7, -13.4, -16.9], [8300, 17.5, 14.5, 3.8, -3.2, -12.8, -16], [8400, 18, 14.8, 4.6, -2.8, -12.8, -15.6], [8500, 19.2, 15.4, 5.6, -2.5, -12.8, -15.2], [8568, 19.4, 15.4, 5.3, -2.5, -13, -15.2],
  [8592, 19, 15.2, 5.2, 2.7, -14.3, -15.5], [8650, 18, 14.6, 5.1, 2.7, -14.3, -15.5], [8722, 18, 14.5, 5.2, 2.7, -14.2, -15.5], [8748, 17.5, 14.4, 4, -3.1, -12.9, -16], [8800, 17.5, 14, 3.9, -3.4, -13.1, -16], [8895, 15.6, 12.8, 2.5, -2.7, -12.6, -15.8], [8960, 13.6, 12.2, 1.8, -1.9, -12.2, -16], [9012, 14.4, 9, 0.4, -0.6, -8.6, -15.4],
  [9045, 8.8, 8.3, 0.1, -0.6, -8, -8.6], [9209, 8.8, 8.3, 0.1, -0.6, -8, -8.6], [9289, 8.5, 8, 0.3, -0.5, -8, -8.6], [9425, 8.7, 8.2, 0.4, -0.5, -8.1, -8.8], [9450, 16.4, 11.6, 0.8, -0.3, -8.9, -14.2], [9500, 16.7, 13.2, 2.2, 0, -9.6, -14.4], [9690, 16.6, 13.2, 2.7, 0, -9.6, -14], [9760, 15, 9, 0.8, -0.9, -8, -9],
  [9803, 7.9, 7.4, -0.8, -1.7, -8.6, -9.2], [9850, 7.7, 7.2, -1, -2, -9.4, -10], [9906, 6.9, 6.4, -1.8, -2.8, -10.4, -11], [9994, 6.4, 5.9, -1.4, -2.6, -10.4, -10.9], [10130, 6.1, 5.6, -1.8, -2.9, -10.6, -11.1], [10187, 5.9, 5.4, -2.1, -3, -10.7, -11.2],
  [10241, 5.2, 4.8, -3.5, -4.7, -11.2, -11.7], [10300, 5, 4.5, -3.7, -4.7, -12.4, -12.9], [10372, 4.7, 4.2, -4.2, -5, -12.8, -13.3], [10378, 4.4, 4, -4.3, -5.1, -21.5, -22], [10400, 4.2, 3.9, -4.2, -5, -21.6, -22.1], [10440, 5, 4.6, -3.4, -4.3, -21.8, -22.5], [10468, 6.3, 5.9, -2.6, -3.6, -22.4, -23.2], [10474, 13.4, 13, -2.5, -3.5, -22.2, -23.4],
  [10492, 13.9, 13.5, -1.8, -2.8, -20, -20.8], [10510, 14.6, 14.2, -0.6, -1.4, -17.6, -18.4], [10530, 15.2, 14.6, -0.3, -1.1, -14.8, -15.6], [10550, 16.5, 15.4, 0, -0.7, -12.8, -13.6], [10560, 16.6, 15.6, 0.3, -0.4, -11.4, -12.8], [10600, 15.2, 14.6, 0.6, -0.2, -11.2, -12.1], [10640, 16.9, 15.8, 0.3, -0.4, -11.3, -12], [10700, 15, 14.4, 0.2, -0.6, -12.5, -14.3], [10745, 14.7, 14.2, 0.1, -0.6, -12.5, -15]];
/** Where a side has more than its three lanes, or only two: [from, to, which side, lanes]. The extra ones lie along the median. */
const MORE: Row[] = [[520, 662, -1, 4], [662, 758, 1, 4], [1885, 2057, -1, 5], [2672, 2805, -1, 5], [2806, 2905, 1, 5], [4055, 4186, -1, 4], [4187, 4312, 1, 4], [4830, 5425, 1, 4], [4830, 5062, -1, 4], [5800, 5950, 1, 4], [5900, 5970, -1, 4], [8580, 8722, -1, 4], [9765, 10470, 1, 2], [9765, 10376, -1, 2], [10377, 10495, -1, 5], [10495, 10620, -1, 4], [10472, 10745, 1, 4]];
const lanesAt = (s: number, side: number) => MORE.find(r => r[2] === side && s >= r[0] && s <= r[1])?.[3] ?? 3;
/** Junctions the median and the lines stop for, and those with lights: there cars stop on both sides. */
const OPEN: Row[] = [[0, 5], [628, 662], [2035, 2057], [2770, 2805], [4152, 4186], [5028, 5062], [8723, 8747]];
/** Down under a crossing: [tunnel from, to, metres the way down takes, and the way up, the rail's colour]. */
const DIPS: Row[] = [[6267, 6423, 158, 170, 0x4d565c], [7618, 7679, 78, 100, 0xf1f1ec], [9209, 9289, 92, 120, 0x5f4236], [9906, 9994, 98, 96.5, 0x5f4236], [10187, 10241, 96.5, 131, 0x5f4236]];
const DEEP = 5.6;
/** In front of MarkAntalya it stays down from one tunnel to the next. */
const LOW = [9994, 10187];
/** A narrow way down beside the cemetery, into a tunnel at its first end: [s, d] of its middle. */
const SLIPWAY: P[] = [[10309, -26], [10337, -23.8]], SLIP_HALF = 2.3, SLIP_DEEP = 4.4;
/** The bridge over Boğaçayı: two decks with the river between them. */
const RIVER = [1164, 1442];

/** The streets beside: [s, d] of their middle, and how wide. What lies outside their rows stays as the map has it. */
const SIDES: Record<number, { w: number; rows: P[] }> = {
  973717911: { w: 6.6, rows: [[1884, -7], [1914, -1.9], [2033, -1.7]] }, 1201388115: { w: 6.6, rows: [[2655, -6], [2692, 0.2], [2767, 0.4]] },   // where two lanes turn left
  1184994833: { w: 9.6, rows: [[5925, 17], [5945, 18.6], [5975, 19], [6010, 19.6], [6050, 21.4], [6115, 21.4]] }, 119237293: { w: 9, rows: [[6115, 21.4], [6205, 21]] },
  119237294: { w: 9.6, rows: [[6007, -14], [6043, -16.2]] }, 1565329409: { w: 11, rows: [[6043, -17], [6090, -17.8], [6222, -18.2]] }, 675662298: { w: 9.8, rows: [[6425, -17.6], [6530, -18]] }, 675662288: { w: 8.8, rows: [[6530, -18], [6660, -17.6], [6700, -15.8], [6735, -11]] },
  1564901809: { w: 9.4, rows: [[6456, 21.2], [6528, 20.6]] }, 119237291: { w: 9.6, rows: [[6528, 20.6], [6600, 19.8], [6655, 20], [6690, 18], [6735, 13]] },
  89373835: { w: 6.4, rows: [[7217, 12.5], [7255, 18.6], [7300, 22], [7400, 23.8], [7500, 23.2], [7540, 20.6], [7605, 19.4]] }, 661348678: { w: 6.2, rows: [[7340, -9], [7400, -11.4], [7480, -13], [7560, -13.5], [7618, -13.6]] }, 220099589: { w: 5.6, rows: [[7233, 12], [7300, 16], [7400, 15.9], [7482, 15.5]] },
  89373836: { w: 6, rows: [[7690, -15.8], [7760, -17.4], [7850, -17.6], [7885, -14.5], [7935, -10]] }, 661348677: { w: 6, rows: [[7690, 17], [7790, 16.6], [7860, 15.6], [7905, 11.5]] }, 220100354: { w: 5.6, rows: [[7800, -10.4], [7862, -10.6], [7905, -8]] },
  1060501832: { w: 6, rows: [[9003, 7.4], [9040, 11.8], [9060, 13.1], [9200, 13.1]] }, 1060501814: { w: 6.2, rows: [[9003, -6.5], [9040, -11.4], [9060, -12.8], [9205, -12.8]] }, 661235562: { w: 6, rows: [[9290, 13.2], [9410, 13.2], [9460, 10]] }, 661235564: { w: 6.6, rows: [[9290, -13.3], [9405, -13.3], [9465, -8]] },
  661235560: { w: 7, rows: [[9692, -8], [9750, -11.8], [9803, -14.9], [9880, -16], [9940, -16.4]] }, 220938570: { w: 6.4, rows: [[9695, 11], [9750, 11.8], [9800, 12.9], [9900, 12], [9945, 11]] }, 28280150: { w: 5.8, rows: [[9985, 11.2], [10187, 11.2]] }, 220938560: { w: 6.8, rows: [[9985, -16.6], [10005, -16.2], [10060, -16.4], [10187, -16.6]] },
  661235559: { w: 5.6, rows: [[10250, 9.8], [10345, 9.6], [10372, 9.4], [10390, 8.2], [10440, 8.6], [10468, 9.8], [10500, 11]] }, 1033324484: { w: 6, rows: [[10246, -16.8], [10300, -17.8], [10372, -18.2], [10440, -18.6]] },
};
/** Two of them go down on their own and pass under the boulevard. */
const RAMPS = [220099589, 220100354];
/** Streets that part from the boulevard, striped where they do: [s, d, d] from one end to the other. */
const GORES: Row[][] = [[[5962, 16.2, 15.6], [6042, 15.9, 14.8]], [[5975, -8.4, -9], [6008, -9.2, -9.8]], [[6684, 14.9, 13.4], [6713, 14.4, 13.8]], [[6684, -11, -13], [6716, -12.2, -12.8]], [[9014, 8.8, 9.2], [9044, 8.8, 9.8]], [[9016, -8.4, -8.8], [9044, -8.7, -9.2]], [[9425, 8.8, 9.7], [9447, 9.2, 9.6]], [[9425, -8.9, -9.8], [9447, -9.2, -9.6]], [[9762, 8.4, 8.9], [9802, 8, 9]], [[9758, -8.6, -9], [9802, -9.3, -10.2]]];

/** Zebra crossings, some with a brick path across the median; and thin white lines that shake a car awake. */
const CROSS: P[] = [[282, 1], [625, 0], [665, 0], [931, 1], [1007, 1], [1625, 1], [1851, 1], [2031.5, 0], [2060.5, 0], [2468, 1], [2767, 0], [2808.5, 0], [3081, 1], [3951, 1], [4149, 0], [4189, 0], [4436, 1], [4824, 1], [5024.5, 0], [5065.5, 0], [8719, 0], [8751, 0]];
const RUMBLE: Row[] = [[1, 3604, 3619, 3633, 3655, 3681, 3698, 3719, 3741, 3777, 6012, 6040, 6070, 6105, 6150, 6188], [-1, 3303, 3367, 3391, 3412, 3432, 3452, 3472, 3487, 3497, 3505, 3516, 3529, 3545]];
/** A line of evergreen hedge along the median, and wire fences on it: [from, to]. */
const HEDGES: Row[] = [[5432, 5940], [7890, 8568], [8752, 8890]], FENCES: Row[] = [[4592, 4820], [4832, 5020], [5072, 5420], [5434, 5945], [7045, 7300], [7888, 8566], [8584, 8718], [8756, 9000], [9455, 9750]];
/** Footbridges: [s, from d, to d, towers' d, how far the far half stands along]. */
const BRIDGES: Row[] = [[5426, 23.5, -20, 2.4], [5862, 25.5, -18, 3], [6804, 21, -17.5, 1.6], [7951, 21, -19.5, 0.5], [8348, 21.4, -18.6, 0.8], [8884, 19, -18, 0.2], [9609, 18.6, -16.6, 1.4, 11]];
/** The statue in the middle of the crossing at Dumlupınar. */
const MONUMENT: P = [6345, -10];
const STOPS: P[] = [[181, -1], [213, 1], [520, 1], [521, -1], [767, -1], [884, 1], [962, -1], [1593, -1], [1595, 1], [1792, -1], [1889, 1], [2153, 1], [2245, -1], [2531, 1], [2637, -1], [2887, -1], [2997, 1], [3258, 1], [3284, -1], [3917, 1], [3999, -1], [4278, 1], [4380, -1], [4607, 1], [4780, -1], [4842, 1], [5210, 1], [5306, -1], [5874, 1], [5899, -1], [6891, 1], [6925, -1], [8012, 1], [8025, -1], [8281, -1], [8383, 1], [8853, -1], [8924, 1], [9627, 1], [9635, -1]];
/** Cars left along the kerb: [from, to, side]. */
const PARKED: Row[] = [[7912, 8300, 1], [8312, 8716, 1], [8752, 8872, 1], [7925, 8300, -1], [8312, 8500, -1], [8752, 8878, -1], [9462, 9596, 1], [9620, 9690, 1], [9462, 9596, -1], [9640, 9690, -1]];
/** Palms on the median by their s, and rows of them elsewhere: [from, to, step, d]. */
const PALMS = [1497, 1512, 1532, 1553, 1573, 1605, 1630, 1648, 1666, 1700, 1719, 1739, 1759, 1804, 1825, 1843, 1867, 1888, 2420, 2465, 2483, 2520, 2560, 2580, 2628, 2640, 2662, 2920, 2940, 2966, 3010, 3033, 3048, 3056, 3065, 3076, 3093, 3102, 3118, 3132, 3163, 3180, 3186, 3209, 3224, 3233, 3250, 3257, 3282, 3305, 3321, 3358, 3390, 3425, 3498, 3527, 3556, 3619, 3636, 3678, 3708, 3722, 3738, 3750, 3768, 3797, 3837, 3868, 3928, 3947, 3978, 3990, 4333, 4353, 4465, 4487, 4622, 4652, 5441, 5452, 5474, 5484, 5517, 5540, 5615, 5637, 5648, 7114, 7125, 7137, 7257, 7281, 7292, 7302, 7325, 7958, 8057, 8860, 8898, 9540, 9550, 9560, 9571, 9582, 9593, 9626, 9637, 9648, 9660, 9671, 9682, 9692, 9705, 9716, 9727, 9738, 10496, 10505, 10521, 10532, 10542, 10552, 10562, 10658, 10668, 10680, 10694, 10717];
const PALM_ROWS: Row[] = [[408, 538, 5.2, 17.6], [912, 988, 7, -16.4], [7512, 7612, 10.4, 12.2], [7506, 7612, 5, -18.6], [7684, 7790, 10.6, -9.4], [10247, 10272, 11.5, -22]];
/** Every other tree, as it stands on the satellite image: [s, d, radius]. */
const TREES = measured<Row[]>("boulevard-trees.json", []);
/** How far the pavements reach on either side: [s, d, d]. */
const PAVED: Row[] = [[0, 22, -20.5], [540, 21, -20], [1000, 20.5, -19], [1160, 19, -16], [1445, 21, -19], [1870, 20.5, -20], [2400, 24, -19.5], [3200, 24, -19], [3400, 22.5, -17.8], [3880, 22, -18.5], [4150, 24, -20], [4400, 23, -18.6], [4800, 22, -18.5], [5050, 24, -19], [5650, 24, -17.5], [5850, 25.5, -19], [5990, 27, -21], [6100, 27.5, -25], [6640, 27, -24.5], [6740, 24, -18.5], [6800, 22, -18.5], [7000, 23, -18], [7200, 24, -17.5], [7300, 28, -17], [7500, 29, -21], [7680, 24, -23], [7860, 23, -22], [7900, 25, -20.5], [8900, 24, -20.5], [9000, 20, -17], [9280, 19, -17.5], [9440, 21, -18], [9700, 20.5, -18], [9800, 18, -19.5], [9990, 19.5, -23.5], [10187, 19.5, -24], [10241, 17, -24], [10290, 17, -30], [10345, 17, -30], [10372, 16, -27], [10440, 17, -26], [10500, 18, -23], [10550, 20, -17], [10640, 20, -15.5], [10745, 18, -19]];

/** ROAD at every metre: it is asked for a lot. */
const LONG = ROAD.at(-1)![0], EDGES = Array.from({ length: LONG + 1 }, (_, s) => [0, 1, 2, 3, 4, 5, 6].map(k => (k ? along(ROAD, s, k) : s)));
const edge = (s: number, k: number) => { const v = clamp(s, 0, LONG - 0.001), i = v | 0; return EDGES[i][k] + (EDGES[i + 1][k] - EDGES[i][k]) * (v - i); };
/** How wide the lanes are at each metre, on the left and on the right; it changes little by little. */
const LANES = [1, -1].map(side => ROAD.map(r => [r[0], (side > 0 ? r[2] - r[3] : r[4] - r[5]) / lanesAt(r[0], side)]));
/** The middle of a side's lane, counted from the outside. */
const lane = (s: number, side: number, k: number) => side > 0 ? edge(s, 2) - (k + 0.5) * along(LANES[0], s, 1) : edge(s, 5) + (k + 0.5) * along(LANES[1], s, 1);
/** Where cars drive in it: the outermost lanes, but the ways under at Dumlupınar and past MarkAntalya are reached from those along the median. */
const track = (s: number, side: number, k: number, of: number) => {
  const inner = s > DIPS.at(-1)![1] ? 1 : smooth(5795, 5860, s) * (1 - smooth(6060, 6120, s)), w = along(LANES[side > 0 ? 0 : 1], s, 1);
  return lane(s, side, k) * (1 - inner) + (edge(s, side > 0 ? 3 : 4) + side * (of - 0.5 - k) * w) * inner;
};
const within = (t: Row[], s: number, by = 0) => t.some(r => s > r[0] - by && s < r[1] + by);
/** How far below the street the boulevard runs. */
const depth = (s: number) => s >= LOW[0] && s <= LOW[1] ? DEEP : Math.max(0, ...DIPS.map(([a, b, down, up]) => DEEP * (1 - smooth(0, 1, s < a ? (a - s) / down : s > b ? (s - b) / up : 0))));
const sunk = (s: number) => depth(s) > 0.75;

export interface Avenue {
  at(s: number, d: number): P;
  way(s: number): P;
  sd(x: number, y: number): P | undefined;
  /** Whether a point is on the boulevard or its pavements, which are drawn here. */
  zone(x: number, y: number): boolean;
  /** Whether `s` is near the section being drawn. */
  here(s: number): boolean;
}

export function layAvenue(line: (id: number) => P[]): Avenue {
  const chain = (ids: number[]) => ids.flatMap((id, i) => line(id).slice(i ? 1 : 0)), { at, sd, way } = follow(between(chain(OUT), chain(BACK)));
  return {
    at, sd, way,
    zone: (x, y) => { const p = sd(x, y); return !!p && p[0] > 2 && p[0] < LONG && p[1] < along(PAVED, p[0], 1) && p[1] > along(PAVED, p[0], 2) && !DIPS.some(r => p[0] > r[0] && p[0] < r[1]); },
    here: s => { const [x, y] = at(s, 0); return x > GX - 70 && x < GX + SPAN_X + 70 && y > GY - 70 && y < GY + SPAN_Y + 70; },
  };
}

export interface Wide { p: P[]; width: number; lanes?: [(at: number) => number, (at: number) => number]; tracks?: P[][]; half?: number; depth?(at: number): number }
export const isAvenue = (id: number) => isOut.has(id) || isBack.has(id);

/** One of the boulevard's ways on its real line, with the lanes cars keep to on it. */
export function avenueRoad(id: number, p: P[], av: Avenue): Wide {
  const side = isOut.has(id) ? -1 : 1, a = av.sd(...p[0])?.[0] ?? LONG, b = av.sd(...p.at(-1)!)?.[0] ?? LONG, n = Math.max(2, Math.ceil(Math.abs(b - a) / 4));
  const every = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), [o, i] = side > 0 ? [2, 3] : [5, 4], wide = every.map(s => Math.abs(edge(s, o) - edge(s, i))), low = every.filter(sunk);
  return {
    p: every.map(s => av.at(s, (edge(s, o) + edge(s, i)) / 2)), width: Math.min(...wide), half: (low.length ? Math.max(...low.map(s => Math.abs(edge(s, o) - edge(s, i)))) : Math.min(...wide)) / 2 + 0.3,
    tracks: Array.from({ length: TRACKS.get(id) ?? 3 }, (_, k) => every.map(s => av.at(s, track(s, side, k, TRACKS.get(id) ?? 3)))), depth: at => depth(a + (Math.sign(b - a) * at)),
  };
}

/** A street beside the boulevard on its real line, and a slip road with its corners rounded. */
export function besideAvenue(id: number, p: P[], link: boolean, av: Avenue): { p: P[]; width?: number } | undefined {
  const side = SIDES[id];
  if (side) {
    return { p: rounded(parallel(p, side.rows, av, 34), 1), width: side.w };
  }
  return link && p.length > 2 && p.some(q => { const v = av.sd(...q); return v && Math.abs(v[1]) < 30; }) ? { p: rounded(p, 2) } : undefined;
}
/** Where its tunnels begin and end, looking away from them. */
export const avenueMouths = (av: Avenue) => DIPS.flatMap(([a, b]) => [a, b].flatMap(s => [[2, 3], [5, 4]].map(([o, i]) => { const [x, y] = av.at(s, (edge(s, o) + edge(s, i)) / 2), [dx, dy] = av.way(s), k = s === a ? -1 : 1; return { x, y, dx: dx * k, dy: dy * k, width: Math.abs(edge(s, o) - edge(s, i)) }; }))).concat([slip(av)].map(({ line: [a], u }) => ({ x: a[0], y: a[1], dx: u[0], dy: u[1], width: SLIP_HALF * 2 })));
/** The narrow way down on the map, and the direction it climbs in. */
const slip = (av: Avenue) => { const line = SLIPWAY.map(q => av.at(...q)), [a, b] = line, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { line, long: l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P }; };

/** The ground under both sides goes down as one, from wall to wall. */
export const avenueTrenches = (av: Avenue): Bed[] => DIPS.flatMap(([a, b, down, up]) => [[a, a - down], [b, b + up]]).filter(([s]) => av.here(s) || av.here(s - 100) || av.here(s + 100)).map(([s, end]) => {
  const e = clamp(end, 0, LONG), n = Math.ceil(Math.abs(e - s) / 4), long = Math.abs(e - s);
  return { line: Array.from({ length: n + 1 }, (_, i) => { const t = s + ((e - s) * i) / n; return av.at(t, (edge(t, 1) + edge(t, 6)) / 2); }), half: (edge(s, 1) - edge(s, 6)) / 2 + 1.75, long, depth: (at: number) => depth(s + Math.sign(e - s) * at) };
}).concat([slip(av)].map(({ line, long }) => ({ line, half: SLIP_HALF + 0.6, long, depth: (at: number) => SLIP_DEEP * (1 - at / long) })));
/** Whether nothing the map has may stand here: on the road, over a tunnel's mouth, round the statue. */
export const avenueClears = (av: Avenue, x: number, y: number) => {
  const p = av.sd(x, y); if (!p || p[0] < 5 || p[0] > LONG) return false;
  const [s, d] = p, over = DIPS.some(([a, b]) => (s > a && s < a + 13) || (s < b && s > b - 13));
  return Math.hypot(s - MONUMENT[0], d - MONUMENT[1]) < 6 || (d < edge(s, 1) && d > edge(s, 6) && (over || !inTunnel(s)));
};
/** The great crossing at Dumlupınar and the one past MarkAntalya, which have a few trees on their lawns and none along their streets. */
export const bareSquare = (av: Avenue, x: number, y: number) => [[6345, 135], [10214, 62]].some(([s, r]) => { const [ax, ay] = av.at(s, 0); return Math.hypot(x - ax, y - ay) < r; });

const inTunnel = (s: number) => within(DIPS, s);
const HARD = new Set<number>([C.ASPHALT, C.LINE, C.BALLAST, C.RAIL, C.PARKING, C.SEA, C.RIVER, C.POND, C.WATER, C.PORTAL, C.GRANITE, C.MARBLE, C.SQUARE, C.SAND, C.SHINGLE]);
const soft = (o: number) => !HARD.has(o);

export function avenueGround(paint: Kit["paint"], av: Avenue, classAt: (x: number, y: number) => number, roads: { id: number; p: P[]; width: number }[]) {
  /** A strip between two lines along the boulevard. */
  const strip = (a: number, b: number, from: (s: number) => number, to: (s: number) => number, c: number, only?: (o: number) => boolean, step = 4) => {
    for (let s = a; s < b - 0.01; s += step) if (av.here(s)) { const e = Math.min(b, s + step); paint([av.at(s, from(s)), av.at(e, from(e)), av.at(e, to(e)), av.at(s, to(s))], c, only); }
  };
  const stroke = (s0: number, d0: number, s1: number, d1: number, w: number, c: number, only?: (o: number) => boolean) => {
    if (!av.here(s0)) return;
    const l = Math.hypot(s1 - s0, d1 - d0), u = ((d1 - d0) / l) * (w / 2), v = ((s1 - s0) / l) * (w / 2);
    paint([av.at(s0 - u, d0 + v), av.at(s1 - u, d1 + v), av.at(s1 + u, d1 - v), av.at(s0 + u, d0 - v)], c, only);
  };
  const runs = (skip: Row[]) => { const out: Row[] = []; let s = 0; for (const [a, b] of [...skip].sort((p, q) => p[0] - q[0])) { if (a > s) out.push([s, a]); s = Math.max(s, b); } out.push([s, LONG]); return out; };
  const above = runs(DIPS), kerbs = runs([...DIPS, ...OPEN]), dry = kerbs.flatMap(([a, b]) => a < RIVER[0] && b > RIVER[1] ? [[a, RIVER[0]], [RIVER[1], b]] : [[a, b]]);
  // pavements, bare concrete beside the ways down; the streets beside them stay
  for (const [a, b] of above.flatMap(([p, q]) => p < RIVER[0] && q > RIVER[1] ? [[p, RIVER[0]], [RIVER[1], q]] : [[p, q]])) for (const [k, out] of [[1, 1], [6, 2]]) strip(a, b, s => edge(s, k), s => along(PAVED, s, out), C.BRICKS, soft);
  for (const [a, b] of above) for (let s = a; s < b; s += 4) if (sunk(s)) for (const k of [1, 6]) strip(s, Math.min(b, s + 4), t => edge(t, k), t => edge(t, k) + (k === 1 ? 2.6 : -2.6), C.PAVERS, soft);
  // the two carriageways, the junctions between them; streets that join them have round corners
  for (const [a, b] of above) for (const [o, i] of [[1, 3], [6, 4]]) strip(a, b, s => edge(s, o), s => edge(s, i), C.ASPHALT);
  for (const [a, b] of OPEN) strip(a, b, s => edge(s, 3), s => edge(s, 4), C.ASPHALT);
  for (const r of roads) {
    const cuts: { s: number; k: number; u: P; x: number; y: number }[] = [];
    let was: P | undefined;
    walk(r.p, 0.5, 0, (x, y, dx, dy) => {
      const q = av.sd(x, y);
      if (q && was && q[0] > 8 && q[0] < LONG - 8 && !inTunnel(q[0]) && !sunk(q[0])) for (const k of [1, 6]) { const e = edge(q[0], k); if ((q[1] - e) * (was[1] - e) < 0) { const f = av.way(q[0]), out = (k === 1 ? 1 : -1) * Math.sign(-dx * f[1] + dy * f[0]) || 1; cuts.push({ s: q[0], k, u: [dx * out, dy * out], x, y }); } }
      was = q;
    });
    for (const { s, k, u, x, y } of cuts) {
      const f = av.way(s), away = Math.abs(-u[0] * f[1] + u[1] * f[0]);
      if (away < 0.5) continue;   // it slips in alongside
      for (const e of [-1, 1]) {
        const reach = Math.min(6, r.width), g = r.width / 2 / away, a: P = [x + f[0] * e * (g - 0.4), y + f[1] * e * (g - 0.4)], b: P = [a[0] + f[0] * e * reach, a[1] + f[1] * e * reach], c: P = [a[0] + u[0] * reach, a[1] + u[1] * reach], arc: P[] = [];
        for (let t = 0; t <= 1.001; t += 0.125) arc.push([b[0] * (1 - t) ** 2 + a[0] * 2 * t * (1 - t) + c[0] * t * t, b[1] * (1 - t) ** 2 + a[1] * 2 * t * (1 - t) + c[1] * t * t]);
        const inwards = k === 1 ? -0.6 : 0.6;
        paint([[a[0] - f[1] * inwards, a[1] + f[0] * inwards], [b[0] - f[1] * inwards, b[1] + f[0] * inwards], ...arc], C.ASPHALT, soft);
      }
    }
  }
  // the median: lawn, concrete where it is narrow or goes down with the road
  for (const [a, b] of dry) for (let s = a; s < b; s += 4) strip(s, Math.min(b, s + 4), t => edge(t, 3), t => edge(t, 4), sunk(s) || edge(s, 3) - edge(s, 4) < 1.7 ? C.PAVERS : C.LAWN);
  for (const [a, b] of dry) for (const s of [a, b]) if (s > 5 && s < LONG && !inTunnel(s - 1) && !inTunnel(s + 1)) strip(s === a ? s : s - 5, s === a ? s + 5 : s, t => edge(t, 3), t => edge(t, 4), C.BRICKS);
  for (const [a, b] of HEDGES) for (let s = a; s < b; s += 4) strip(s, s + 4, t => hedge(t) + 0.8, t => hedge(t) - 0.8, C.SOIL, o => o === C.LAWN);
  // kerb stones by turns red and white
  for (const [a, b] of kerbs) for (const [k, w] of [[1, 0.34], [3, -0.34], [4, 0.34], [6, -0.34]]) {
    if (b <= RIVER[0] || a >= RIVER[1] || k === 1 || k === 6) for (let s = a; s < b; s++) strip(s, Math.min(b, s + 1), t => edge(t, k), t => edge(t, k) + w, Math.floor(s) & 1 ? C.KERB : C.RIM, o => o !== C.ASPHALT && o !== C.LINE, 1);
    else for (const [p, q] of [[a, RIVER[0]], [RIVER[1], b]]) for (let s = p; s < q; s++) strip(s, Math.min(q, s + 1), t => edge(t, k), t => edge(t, k) + w, Math.floor(s) & 1 ? C.KERB : C.RIM, o => o !== C.ASPHALT && o !== C.LINE, 1);
  }
  for (const r of roads) if (SIDES[r.id]) {
    let k = 0;
    walk(r.p, 1, 0, (x, y, dx, dy) => { k++; const q = av.sd(x, y); if (!q || q[0] < SIDES[r.id].rows[0][0] || q[0] > SIDES[r.id].rows.at(-1)![0] || inTunnel(q[0])) return; for (const e of [-1, 1]) { const o = e * (r.width / 2 + 0.17), px = x - dy * o, py = y + dx * o; paint([[px - dx * 0.5 - dy * 0.17, py - dy * 0.5 + dx * 0.17], [px + dx * 0.5 - dy * 0.17, py + dy * 0.5 + dx * 0.17], [px + dx * 0.5 + dy * 0.17, py + dy * 0.5 - dx * 0.17], [px - dx * 0.5 + dy * 0.17, py - dy * 0.5 - dx * 0.17]], k & 1 ? C.KERB : C.RIM, soft); } });
  }
  // beside the ways down that turn off
  for (const id of RAMPS) for (const r of roads) if (r.id === id) walk(r.p, 1, 0, (x, y, dx, dy) => { for (const e of [-1, 1]) { const o = e * (r.width / 2 + 1), px = x - dy * o, py = y + dx * o; paint([[px - dx - dy, py - dy + dx], [px + dx - dy, py + dy + dx], [px + dx + dy, py + dy - dx], [px - dx + dy, py - dy - dx]], C.PAVERS, soft); } });
  // lines: solid along the edges, broken between lanes
  const road = (o: number) => o === C.ASPHALT;
  for (const [a, b] of kerbs) for (const side of [1, -1]) {
    const [o, i] = side > 0 ? [2, 3] : [5, 4];
    for (let s = a + (within(OPEN, a, 1) ? 4 : 0); s < b - (within(OPEN, b, 1) ? 4 : 0); s += 1) {
      if (Math.abs(edge(s, o) - edge(s, side > 0 ? 1 : 6)) > 0.35) { const p = av.at(s, edge(s, side > 0 ? 1 : 6) + side * 1.2); if (av.here(s) && classAt(...p) !== C.ASPHALT) strip(s, s + 1, t => edge(t, o) + 0.14, t => edge(t, o) - 0.14, C.LINE, road); }
      strip(s, s + 1, t => edge(t, i) + side * 0.35, t => edge(t, i) + side * 0.62, C.LINE, road, 1);
    }
    for (let s = Math.ceil(a / 12) * 12; s < b - 4; s += 12) for (let k = 1; k < lanesAt(s + 2, side); k++) { const d = (t: number) => (lane(t, side, k) + lane(t, side, k - 1)) / 2; if (Math.abs(d(s) - edge(s, i)) > 2 && !CROSS.some(c => Math.abs(c[0] - s - 2) < 5)) strip(s, s + 4.6, t => d(t) + 0.16, t => d(t) - 0.16, C.LINE, road, 4.6); }
  }
  for (const [s, brick] of CROSS) if (av.here(s)) for (const [o, i] of [[1, 3], [4, 6]]) {
    strip(s - 2.4, s + 2.4, t => edge(t, o), t => edge(t, i), C.ASPHALT, c => c === C.LINE);
    if (brick) { strip(s - 2, s + 2, t => edge(t, 3) + 0.2, t => edge(t, 4) - 0.2, C.BRICKS); }
    for (let d = edge(s, o) - 0.6; d > edge(s, i) + 0.4; d -= 1.05) stroke(s - 1.7, d, s + 1.7, d, 0.55, C.LINE, road);
  }
  // before the lights: where to stop, and which way each lane goes
  for (const { s, side } of LIGHTS) {
    const [o, i] = side > 0 ? [2, 3] : [5, 4], k = side;   // k: the way back to where they come from
    stroke(s + k * 5.2, edge(s, o), s + k * 5.2, edge(s, i), 0.5, C.LINE, road);
    const n = lanesAt(s + k * 20, side);
    for (const back of [13, 34]) for (let j = 0; j < n; j++) {
      const t = s + k * back, d = lane(t, side, j), left = -side, tip = t - k * 1.6;
      stroke(t + k * 1.8, d, tip, d, 0.3, C.LINE, road);
      if (j >= 3) { stroke(tip, d, tip, d + left, 0.3, C.LINE, road); arrow(tip, d + left, 0, left); } else arrow(tip, d, -k, 0);
    }
  }
  function arrow(s: number, d: number, us: number, ud: number) { if (av.here(s)) paint([av.at(s + us * 1.3, d + ud * 0.9), av.at(s + ud * 0.6, d - us * 0.55), av.at(s - ud * 0.6, d + us * 0.55)], C.LINE, road); }
  for (const [side, ...at] of RUMBLE) for (const s of at) for (const e of [0, 0.8]) stroke(s + e, edge(s, side > 0 ? 2 : 5), s + e, edge(s, side > 0 ? 3 : 4), 0.24, C.LINE, road);
  for (const g of GORES) {
    const [[a, p0, p1], [b, q0, q1]] = g, d = (t: number, x: number, y: number) => x + ((y - x) * (t - a)) / (b - a);
    strip(a, b, t => d(t, p0, q0), t => d(t, p1, q1), C.ASPHALT);
    strip(a, b, t => d(t, p0, q0) + 0.13, t => d(t, p0, q0) - 0.13, C.LINE, road); strip(a, b, t => d(t, p1, q1) + 0.13, t => d(t, p1, q1) - 0.13, C.LINE, road);
    for (let s = a + 2; s < b - 1; s += 2.2) stroke(s, d(s, p0, q0), s + 1.4, d(s + 1.4, p1, q1), 0.34, C.LINE, road);
  }
  // the narrow way down, on its own beside the street
  { const { line: [a, b], u: [dx, dy] } = slip(av), w = SLIP_HALF; paint([[a[0] - dy * w, a[1] + dx * w], [b[0] - dy * w, b[1] + dx * w], [b[0] + dy * w, b[1] - dx * w], [a[0] + dy * w, a[1] - dx * w]], C.PAVERS, soft); }
  // planters before MarkAntalya
  strip(10006, 10058, () => -20.4, () => -22.6, C.RIM, soft); strip(10006.4, 10057.6, () => -20.8, () => -22.2, C.LAWN);
  // aprons over the tunnels' mouths, those round the crossing at MarkAntalya planted
  for (const [a, b] of DIPS) for (const [s, k] of [[a, 1], [b, -1]]) { const top = edge(s, 1), low = edge(s, 6), r = (top - low) / 2, m = (top + low) / 2, half: P[] = []; for (let t = -1; t <= 1.001; t += 0.1) half.push(av.at(s + k * Math.sqrt(Math.max(0, 1 - t * t)) * (s < 6500 ? 15 : 8), m + t * r)); if (av.here(s)) paint(half, a === DIPS.at(-1)![0] ? C.LAWN : C.PAVERS, soft); }
  if (av.here(MONUMENT[0])) for (const [r, c] of [[6.4, C.RIM], [6, C.PAVERS], [4.4, C.RIM]]) paint(disc(...av.at(...MONUMENT), r, 28), c);
}
/** Along which line of the median the hedge stands. */
const hedge = (s: number) => edge(s, 3) - 2.4;
/** Every approach to a junction with lights. */
const LIGHTS = [625, 2031.5, 2767, 4149, 5024.5, 8719].map(s => ({ s, side: -1 })).concat([665, 2060.5, 2808.5, 4189, 5065.5, 8751].map(s => ({ s, side: 1 })));

interface Hand extends Kit {
  classAt(x: number, y: number): number;
  clear(x: number, y: number, r: number): boolean;
  person(x: number, y: number, k: number): void;
  car(x: number, y: number, u: P, seed: number): void;
}
export function avenueShapes(kit: Hand, av: Avenue, inKit: (x: number, y: number) => boolean) {
  const { add, box, heightAt, classAt, clear, person, car } = kit;
  const seen = (s: number, d = 0) => av.here(s) && inKit(...av.at(s, d)), way = (s: number, side = 1): P => { const [x, y] = av.way(s); return [x * side, y * side]; }, across = (s: number): P => { const [x, y] = av.way(s); return [-y, x]; };
  const rod = (s0: number, d0: number, h0: number, s1: number, d1: number, h1: number, r: number, c: number) => { const a = av.at(s0, d0), b = av.at(s1, d1); add({ k: "limb", from: [...a, h0], to: [...b, h1], r0: r, r1: r, c, airy: true, dark: true }); };
  const block = (s: number, d: number, l: number, w: number, b: number, t: number, wc: number, rc: number, airy = false) => box(...av.at(s, d), way(s), l, w, b, t, { wc, rc, airy });
  const mid = (s: number) => (edge(s, 3) + edge(s, 4)) / 2, ground = (s: number, d: number) => heightAt(...av.at(s, d));
  // walls down both sides of the ways under, a rail on top of them and over the mouths
  for (const [a, b, down, up, rail] of DIPS) for (let s = a - down; s < b + up; s += 2.5) {
    if (!seen(s) || (s > a - 0.1 && s < b + 0.1) || !sunk(s)) continue;
    for (const [k, e] of [[1, 1], [6, -1]]) {
      const d = edge(s, k) + e * 0.9, street = Math.max(ground(s, d + e * 1.6), ground(s, d + e * 2.4)), base = ground(s, edge(s, k) - e * 1.5);
      if (street - base < 0.4) continue;
      block(s, d, 2.8, 1.9, base - 1, street + 0.7, 0xe2d5bd, 0xf1e8d6);
      block(s, d, 0.18, 0.18, street + 0.7, street + 1.7, rail, rail, true);
      for (const h of [1.2, 1.65]) rod(s - 1.25, d, street + h, s + 1.25, edge(s + 2.5, k) + e * 0.9, street + h, 0.07, rail);
    }
  }
  for (const [a, b, , , rail] of DIPS) for (const [s, e] of [[a, 1], [b, -1]]) if (seen(s)) { const h = ground(s + e * 5, mid(s)) + 1; for (const v of [0.6, 1.05]) rod(s + e * 0.7, edge(s, 1) + 1, h + v, s + e * 0.7, edge(s, 6) - 1, h + v, 0.07, rail); for (let d = edge(s, 6) - 1; d < edge(s, 1) + 1; d += 2.2) rod(s + e * 0.7, d, h, s + e * 0.7, d, h + 1.05, 0.08, rail); }
  if (av.here(SLIPWAY[0][0])) {   // the narrow way down between its own walls
    const { line: [a], long, u: [dx, dy] } = slip(av);
    for (let t = 1.2; t < long; t += 2.4) for (const e of [-1, 1]) {
      const o = e * (SLIP_HALF + 0.55), x = a[0] + dx * t - dy * o, y = a[1] + dy * t + dx * o, street = heightAt(x - dy * e * 1.8, y + dx * e * 1.8);
      box(x, y, [dx, dy], 2.6, 1.1, street - SLIP_DEEP - 1, street + 0.9, { wc: 0xe2d5bd, rc: 0xf1e8d6 });
    }
  }
  const bush = (s: number, d: number, r: number, h: number) => { const [x, y] = av.at(s, d); if (seen(s, d) && classAt(x, y) !== C.ASPHALT) add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind: "bush", seed: Math.round(s * 9) }); };
  for (let s = 9998; s < 10466; s += 3.4) if (!inTunnel(s)) bush(s, mid(s), 0.45, 0.8);   // tubs along the middle
  for (let s = 10478; s < 10742; s += 2.1) if (hash(Math.round(s), 822) < 0.8) bush(s, mid(s), 0.8 + hash(Math.round(s), 823) * 0.6, 1.3 + hash(Math.round(s), 824));
  for (let s = 10007; s < 10057; s += 1.4) bush(s, -21.5, 0.7, 1.2);
  for (const [from, to] of [[10188.5, 10195], [10233, 10240]]) for (let s = from; s < to; s += 1.7) for (let d = -10; d < 5; d += 1.9) if (hash(Math.round(s * 7), Math.round(d * 7), 825) < 0.6) bush(s, d, 0.6 + hash(Math.round(s * 7), Math.round(d), 826) * 0.5, 1 + hash(Math.round(s), Math.round(d * 7), 827) * 0.8);
  // green wire fences, and the hedge
  for (const [a, b] of FENCES) for (let s = a; s < b; s += 2.6) if (seen(s) && !OPEN.some(r => s > r[0] - 6 && s < r[1] + 6) && !CROSS.some(c => Math.abs(c[0] - s) < 4) && !sunk(s)) {
    const wide = edge(s, 3) - edge(s, 4) > 1.8, at = (t: number) => wide ? edge(t, 3) - 0.7 : mid(t), d = at(s), g = ground(s, d), c = s > 9000 ? 0x4c4f4c : 0x5d7f5c;
    rod(s, d, g, s, d, g + 1.7, 0.12, c); for (const h of [0.5, 1, 1.5]) rod(s, d, g + h, s + 2.6, at(s + 2.6), g + h, 0.07, c);
  }
  for (const [a, b] of HEDGES) for (let s = a; s < b; s += 1.5) { const [x, y] = av.at(s, hedge(s)); if (seen(s) && classAt(x, y) === C.SOIL) add({ k: "tree", x, y, b: heightAt(x, y), r: 0.7 + hash(s, 811) * 0.2, h: 0.7 + hash(s, 812) * 0.3, kind: "bush", seed: Math.round(s * 7) }); }
  // trees: a trunk never stands in the road, though the crown may hang over it
  const bridged = (s: number) => BRIDGES.some(r => Math.abs(r[0] - s) < 5) || (s > RIVER[0] - 2 && s < RIVER[1] + 2), palms = PALMS.map((s, i): P => [s, mid(s) + (hash(i, 813) - 0.5) * 1.6]);
  for (const [a, b, step, d] of PALM_ROWS) for (let s = a; s < b; s += step) palms.push([s, d]);
  for (const [s, d] of palms) { const [x, y] = av.at(s, d), k = Math.round(s * 3); if (seen(s) && !bridged(s) && classAt(x, y) !== C.ASPHALT && clear(x, y, 0.8)) add({ k: "palm", x, y, b: heightAt(x, y), h: (Math.abs(d) > 9 ? 4.5 : 7) + hash(k, 814) * 3.5, r: 2.5 + hash(k, 815) * 0.6, seed: k }); }
  for (const [s, was, r] of TREES) {
    if (!seen(s) || inTunnel(s) || bridged(s)) continue;
    const [uk, , ui, li, , lk] = [1, 2, 3, 4, 5, 6].map(k => edge(s, k)), d = was > (uk + ui) / 2 ? Math.max(was, uk + 1) : was < (lk + li) / 2 ? Math.min(was, lk - 1) : clamp(was, li + 0.7, Math.max(li + 0.7, ui - 0.7));
    if (d < ui && d > li && (ui - li < 2.4 || sunk(s) || palms.some(p => Math.abs(p[0] - s) < 3.2 && Math.abs(p[1] - d) < 6))) continue;
    const [x, y] = av.at(s, d), c = classAt(x, y), k = Math.round(s * 10);
    if (c === C.ASPHALT || c === C.LINE || !clear(x, y, 0.5)) continue;
    add({ k: "tree", x, y, b: heightAt(x, y), r: Math.min(r, 5), h: Math.min(r, 5) * 1.35 + 2.2, kind: "leaf", seed: k });
  }
  // lamps: an arm over the road from the pavements, two arms where they stand on the median
  const lamp = (from: number, line: (s: number) => number, arms: number[], h: number) => {
    const s = [0, 3, -3, 6, -6].map(o => from + o).find(t => { const q = av.at(t, line(t)); return seen(t) && clear(...q, 0.3) && classAt(...q) !== C.ASPHALT; });
    if (s === undefined) return;
    const d = line(s), [x, y] = av.at(s, d);
    const b = heightAt(x, y);
    add({ k: "lamp", x, y, b, h, warm: false });
    for (const e of arms) rod(s, d, b + h - 0.5, s, d + e, b + h + 0.1, 0.09, 0xb9bfc2);
  };
  for (let s = 13; s < LONG; s += 31.4) {
    if (inTunnel(s) || OPEN.some(r => s > r[0] - 3 && s < r[1] + 3)) continue;
    if ((s > 6030 && s < 7560) || (s > 7680 && s < 7880) || s > 8990) lamp(s, mid, [-2.2, 2.2], sunk(s) ? 9 + depth(s) * 0.6 : 9.5);
    else for (const [k, e] of [[1, 1], [6, -1]]) lamp(s + (e < 0 ? 15 : 0), t => edge(t, k) + e * 0.9, [-e * 2.4], 8.5);
  }
  for (const [a, b] of OPEN.slice(1)) for (const s of [a - 1.5, b + 1.5]) for (const [k, e] of [[1, 1], [6, -1]]) lamp(s, t => edge(t, k) + e * 1.6, [-e * 2.4], 9.5);
  // traffic lights: a mast by the kerb with an arm over the lanes, a post on the median
  const head = (s: number, d: number, h: number, green: boolean) => { block(s, d, 0.4, 0.5, h, h + 1.35, 0x23282c, 0x2d3338, true); const [x, y] = av.at(s, d); [0x39d06a, 0xf2b632, 0xe5392f].forEach((c, i) => { if (i !== 1) box(x, y - 0.3, [1, 0], 0.34, 0.12, h + 0.12 + i * 0.42, h + 0.4 + i * 0.42, { wc: (i === 0) === green ? c : 0x3b3f42, rc: 0x23282c, airy: true }); }); };
  for (const { s, side } of LIGHTS) if (seen(s)) {
    const e = side, at = s + side * 4.6, out = edge(at, side > 0 ? 1 : 6) + e * 0.8, inner = edge(at, side > 0 ? 3 : 4) - e * 0.7, b = ground(at, out), green = side < 0;
    rod(at, out, b, at, out, b + 6.2, 0.14, 0x4c555b); rod(at, out, b + 6, at, out - e * 5.4, b + 6.2, 0.1, 0x4c555b);
    head(at, out - e * 5.2, b + 4.9, green); head(at, out, b + 2.6, green);
    if (Math.abs(edge(at, 3) - edge(at, 4)) > 1) { rod(at, inner, ground(at, inner), at, inner, ground(at, inner) + 3.8, 0.1, 0x4c555b); head(at, inner, ground(at, inner) + 2.4, green); }
    // the lane that turns left waits its turn; where there are two of them, cars drive in them
    const n = Math.min(4, lanesAt(s + side * 20, side)) - (lanesAt(s + side * 20, side) > 4 && side < 0 ? 1 : 0);
    for (let k = 3; k < n; k++) for (let j = 0; j < 4; j++) { const t = s + side * (8.6 + j * 6.1 + hash(j, k, s) * 1.2), d = lane(t, side, k), v = hash(Math.round(t), 816); if (v < 0.72 && j < 4 - (k & 1)) { const [x, y] = av.at(t, d); car(x, y, way(t, -side), Math.round(t)); } }
  }
  // cars along the kerb
  for (const [a, b, side] of PARKED) for (let s = a + 3; s < b - 3; s += 5.7) {
    const k = side > 0 ? 1 : 6, d = edge(s, k) - side * 1.15, beyond = av.at(s, edge(s, k) + side * 1.4), v = hash(Math.round(s), side + 818), c = classAt(...beyond);
    if (!seen(s) || v < 0.16 || bridged(s) || c === C.ASPHALT || c === C.LINE || STOPS.some(q => q[1] === side && Math.abs(q[0] - s) < 11) || CROSS.some(q => Math.abs(q[0] - s) < 8)) continue;
    const [x, y] = av.at(s, d); car(x, y, way(s, -side), Math.round(s) * 3 + side);
  }
  // bus shelters
  for (const [s, side] of STOPS) {
    const d = edge(s, side > 0 ? 1 : 6) + side * 2.3; if (!seen(s) || !clear(...av.at(s, d), 1.2)) continue;
    const g = ground(s, d); block(s, d + side * 0.8, 5, 0.14, g, g + 2.3, 0x9fc3cf, 0x7d99a4); for (const e of [-2.4, 2.4]) block(s + e, d, 0.14, 1.6, g, g + 2.3, 0x8fb4c2, 0x7d99a4); block(s, d - side * 0.05, 5.6, 2, g + 2.4, g + 2.65, 0x2f6f9f, 0xe9eef0, true); block(s, d + side * 0.4, 3.6, 0.45, g + 0.35, g + 0.5, 0xb0763f, 0xc98b4e, true);
    person(...av.at(s - 1, d - side * 0.4), s); person(...av.at(s + 1.4, d - side * 0.3), s + 1);
  }
  // people on the pavements
  for (let s = 8; s < LONG; s += 6.5) for (const side of [1, -1]) {
    const v = hash(Math.round(s * 2), side + 820); if (v > (s > 7880 ? 0.5 : 0.2) || !seen(s) || inTunnel(s)) continue;
    const near = edge(s, side > 0 ? 1 : 6), far = along(PAVED, s, side > 0 ? 1 : 2), [x, y] = av.at(s, near + (far - near) * (0.35 + hash(Math.round(s * 2), side + 821) * 0.5));
    if (classAt(x, y) === C.BRICKS && clear(x, y, 0.6)) person(x, y, Math.round(s * 2) + side);
  }
  if (seen(...MONUMENT)) {
    const [x, y] = av.at(...MONUMENT), b = heightAt(x, y), stone = (prof: P[], c: number) => add({ k: "lathe", x, y, prof, tex: Tex.STONE, c, seed: 6345 });
    stone([[b, 4.2], [b + 0.5, 4.2], [b + 0.5, 3], [b + 1, 3], [b + 1, 1.5], [b + 4.2, 1.1]], 0xe6ddca); stone([[b + 4.2, 0.55], [b + 5.6, 0.7], [b + 6.6, 0.45], [b + 6.7, 0.3], [b + 7.3, 0.28], [b + 7.5, 0.05]], 0x4e5a50);
  }
  // footbridges: brown trusses between pairs of stone towers, moving stairs at both ends
  for (const [s, top, low, tower, apart = 0] of BRIDGES) if (av.here(s)) {
    const halves = apart ? [[s + apart / 2, top, tower], [s - apart / 2, tower, low]] : [[s, top, tower], [s, tower, low]], g = Math.max(ground(s, top), ground(s, low), ground(s, tower)), deck = g + 5.6, STONE = 0xd9ccb2, CAP = 0x9a5a3c, STEEL = 0x8b4a32;
    for (const [t, a, b] of halves) {
      const u = across(t), l = a - b, [x, y] = av.at(t, (a + b) / 2);
      box(x, y, u, l, 2.7, deck - 0.75, deck, { wc: STEEL, rc: 0xb7a48f, airy: true });
      for (const e of [-1.35, 1.35]) { rod(t + e, a, deck + 1.35, t + e, b, deck + 1.35, 0.13, STEEL); for (let d = b; d < a - 0.5; d += 1.7) { rod(t + e, d, deck, t + e, d + 1.7, deck + 1.3, 0.07, STEEL); rod(t + e, d + 1.7, deck, t + e, d, deck + 1.3, 0.07, STEEL); } }
    }
    for (const [d, at] of [[tower, s], [top, s + apart / 2], [low, s - apart / 2]]) {
      const b = ground(at, d), half = d === tower ? 2.9 + apart / 2 : 2.9;
      for (const e of [-half, half]) { block(at + e, d, 2, 2.3, b - 0.5, deck + 2.5, STONE, CAP); block(at + e, d, 2.1, 2.4, deck + 1.6, deck + 1.95, CAP, CAP); }
      if (d === tower) { if (apart) block(at, d, apart + 2, 2.4, deck - 0.6, deck, STONE, 0xb7a48f); continue; }
      const out = d === top ? 1 : -1, e = d + out * 0.2;
      block(at, e, 4, 2.6, deck - 0.6, deck, STONE, 0xb7a48f, true);
      for (const w of [-1, 1]) for (let i = 0; i < 13; i++) { const h = deck - 0.42 * (i + 1); block(at + w * (4.6 + i * 0.8), e + out * 0.4, 0.85, 2, Math.max(b - 0.3, h - 1), h, 0x7f878c, i & 1 ? 0xaeb4b7 : 0x979ea2, true); block(at + w * (4.6 + i * 0.8), e + out * 1.5, 0.85, 0.2, h, h + 1, 0xb9c0c4, 0xd3d8da, true); }
    }
  }
}
