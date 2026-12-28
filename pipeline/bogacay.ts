// Boğaçayı's last kilometre: the bed of gravel above the weir, the basin between its quays, the parks on both banks with their
// terraces of flower beds and the decks that reach over the water, the bridges, and the bar of pebbles that closes the mouth.
// Measured on satellite images straightened along each bank: `s` runs downstream from Atatürk Bulvarı's bridge, `d` inland from
// the water. How it looks was read off photographs taken from drones, from the bridges and on the promenades.
import { builder, type Kit } from "./build.ts";
import type { Course } from "./currents.ts";
import type { Deck } from "./flyover.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, clamp, disc, fbm, hash, inside, noise, smooth, thick, walk } from "./grid.ts";
import { mul } from "./paint.ts";
import { pick } from "./props.ts";
import { C, type Prism, Roof, Tex, Wall } from "./shapes.ts";

type Row = number[];
interface Bank { o: P; u: P; n: P; at(s: number, d: number): P; sd(x: number, y: number): P }
const bank = (o: P, to: P, side: 1 | -1): Bank => {
  const l = Math.hypot(to[0] - o[0], to[1] - o[1]), u: P = [(to[0] - o[0]) / l, (to[1] - o[1]) / l], n: P = [-u[1] * side, u[0] * side];
  return { o, u, n, at: (s, d) => [o[0] + u[0] * s + n[0] * d, o[1] + u[1] * s + n[1] * d], sd: (x, y) => [(x - o[0]) * u[0] + (y - o[1]) * u[1], (x - o[0]) * n[0] + (y - o[1]) * n[1]] };
};
const NORTH = bank([-4824.4, -6298.5], [-4341.7, -6402.6], 1), SOUTH = bank([-4853.1, -6499.1], [-4433.1, -6587.5], -1);
/** The unfinished quays between the avenue and the weir. */
const NW = bank([-4954, -6252], [-4861, -6285.5], 1), SW = bank([-5026, -6437], [-4899, -6484], -1);
/** The restaurants by the avenue lie a little askew to the park. */
const HALL = bank([-4805, -6247], [-4744, -6258.2], 1);
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
const rect = (b: Bank, s0: number, s1: number, d0: number, d1: number): P[] => ccw([b.at(s0, d0), b.at(s1, d0), b.at(s1, d1), b.at(s0, d1)]);
const along = (t: Row[], s: number) => { let i = 1; while (i < t.length - 1 && t[i][0] < s) i++; const [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1); };

const HERE = GX < -4180 && GX + TW > -5700 && GY < -6180 && GY + TH > -6700;
const LONG = { n: 493, s: 470 };
/** South of the river the terraces narrow towards the bridge: the water's edge, the low wall, the promenade's wall. */
const EDGE: Row[] = [[0, -2.4], [428, -2.4], [470, 9.4]], LOW: Row[] = [[0, 7.3], [400, 7.3], [455, 9], [470, 10.2]], HIGH: Row[] = [[0, 17], [425, 17], [470, 10.8]];
const QUAY = 1.2, BEDS = 2.1, SEATS = 2.7, TOP_N = 4.3, TOP_S = 4.6, WATER = 0.3;
/** Boarded decks from the promenade out over the water, and paved terraces a few steps below it with a landing at the water's edge [from, to]. */
const DECKS_N: Row[] = [[60, 80], [222.4, 242.4], [383.6, 403.6]], DECKS_S: Row[] = [[44.4, 64.4], [205.4, 225.4]];
const SEATS_N: Row[] = [[138.4, 169.4], [300.6, 331.6]], SEATS_S: Row[] = [[123, 154], [284, 315]];
/** Clipped beds on the upper terrace [from, to, d, d, colour]: hedge, dark, bright, bronze, and the seasons' flowers. */
const HEDGES = [0x4f8a36, 0x2f6230, 0x8fc93f, 0x7d5a4a, 0xd8b23a, 0xb5485a, 0x9a6fb0];
const BEDS_N: Row[] = [[2, 23, 16.6, 19.6, 2], [24, 30, 16.6, 19.6, 1], [31, 47, 16.6, 19.4, 0], [49, 59, 16.4, 19.6, 1], [1, 12, 12, 15, 3], [13, 23, 11.6, 14.6, 1], [24, 30, 11.8, 14.6, 5], [31, 41, 11.6, 14.4, 0], [42, 52, 13, 15.4, 0], [82, 93, 16.6, 19.6, 1], [94, 106, 16.6, 19.6, 0], [112, 118, 17, 19.6, 1], [82, 88, 11.6, 14, 3], [89, 104, 11.6, 14, 0], [105, 118, 11.4, 14.6, 1],
  [175, 180, 13, 17.4, 1], [183, 194, 16.6, 19.6, 0], [188, 193, 15, 16.2, 1], [182, 186, 12, 14, 0], [194, 221, 17.2, 19.6, 4], [209, 221, 14.4, 16.8, 1], [244, 254, 16.4, 19.6, 1], [255, 265, 16.4, 19.6, 0], [266, 282, 17, 19.6, 0], [244, 249, 13.4, 16, 1], [250, 262, 12, 15.6, 6], [268, 277, 14.4, 16.8, 1], [278, 284, 12, 15, 0], [352, 368, 14.4, 17.4, 3], [373, 379, 17.6, 19.6, 1], [406, 418, 15.2, 19.4, 0], [420, 430, 15, 17.4, 6], [430, 434, 12, 14.8, 1], [434.6, 444, 12, 14.8, 0], [445, 454, 12, 14.8, 1], [421, 434, 18, 19.6, 0], [436, 452, 18, 19.6, 5], [456, 470, 17.6, 19.6, 4], [472, 486, 17.6, 19.6, 0]];
const BEDS_S: Row[] = [[2, 14, 9, 11.4, 3], [2, 11, 14, 16.4, 0], [15, 42, 14, 16.4, 0], [15, 42, 11.4, 13.4, 1], [18, 42, 8.6, 10.6, 5], [66, 78, 14, 16.4, 1], [79, 92, 14, 16.4, 0], [93, 106, 14, 16.4, 1], [107, 121, 14, 16.4, 0], [66, 74, 11, 13.4, 0], [74.6, 88, 11, 13.4, 1], [89, 105, 11, 13.4, 0], [106, 121, 11, 13.4, 1], [66, 121, 8.4, 10.4, 4], [181, 203, 13.4, 16.4, 1], [181, 190, 10.6, 12.8, 0], [191, 203, 8.6, 12.8, 1], [227, 238, 13.6, 16.4, 1], [239, 249, 13.6, 16.4, 0], [227, 249, 10.8, 13, 0], [227, 249, 8.4, 10.2, 6], [344, 364, 14, 16.4, 1], [366, 424, 12.8, 16.4, 0], [346, 398, 8.4, 11, 0], [400, 440, 9.6, 12.4, 1]];
/** The cycle path along the northern park, and the ways from it to the promenade. */
const CYCLE: P[] = [[19, 34.6], [60, 35], [110, 35.6], [165, 37], [230, 38.4], [295, 39.2], [335, 40], [402, 40.6], [411, 41.6], [424, 45], [446, 45.4], [454, 43.6], [470, 38.6], [482, 34.6], [492, 31]];
const PERGOLAS: Row[] = [[145, 157, 30.6, 34, 0, 1], [183, 190, 31, 34, 0], [196, 203, 31, 34, 0], [226, 233, 31, 34, 0], [370, 377, 31.4, 34, 0], [84, 90.5, 26.8, 29.4, 1], [111, 115, 27, 29.4, 1], [161, 175, 27.2, 30, 1]];
const KERBS_N = [117, 131, 169, 179, 207, 220, 247.6, 260, 279.6, 289.6], KERBS_S: P[] = [[61, 28.4], [74, 28.8], [89, 33.4], [88.6, 43]];
/** Playground and pads [bank, s, s, d, d]; the round ones [s, d, r]. */
const PLAY: Row = [302, 331, 31, 38.4], PAD: Row = [346, 365, 30.6, 38], COURT: Row = [53.6, 81.8, 31, 45.8], JETS: Row = [120.6, 152, 26.6, 39], GREEN: Row = [27.6, 40, 7.4], SLIDES: Row = [102, 38.4, 12];
/** Trees seen from above [x, y, r]. */
const TREES: Row[] = [[-4729, -6249, 5], [-4727, -6264, 4.4], [-4650, -6257, 4.6], [-4652, -6274, 4.8], [-4588, -6259, 5], [-4577, -6264, 4.4], [-4583, -6275, 5], [-4593, -6287, 5.6], [-4583, -6297, 4.4], [-4541, -6270, 4.4], [-4536, -6278, 5], [-4524, -6281, 3.6], [-4513, -6311, 4.6], [-4502, -6318, 3.4], [-4690, -6228, 3.6], [-4667, -6239, 4], [-4640, -6236, 3.4], [-4664, -6227, 4.8], [-4653, -6229, 4.2], [-4686, -6241, 3], [-4668, -6251, 3.4], [-4626, -6239, 2.8], [-4612, -6244, 3.4], [-4599, -6246, 2.8], [-4560, -6262, 3], [-4528, -6290, 3], [-4509, -6296, 2.8], [-4490, -6302, 3], [-4472, -6322, 2.6], [-4462, -6332, 2.6], [-4452, -6326, 2.8], [-4444, -6336, 2.8], [-4428, -6334, 3], [-4418, -6338, 2.8], [-4404, -6338, 3], [-4390, -6343, 2.8], [-4378, -6348, 3], [-4364, -6354, 3.2], [-4352, -6362, 3.4], [-4342, -6370, 3]];
/** The wood round the old brook in the southern park, the brook itself, and the banks of loose stones by it. */
const WOOD: P[] = [[-4882, -6566], [-4858, -6572], [-4826, -6574], [-4800, -6582], [-4770, -6588], [-4738, -6592], [-4712, -6582], [-4688, -6574], [-4666, -6590], [-4664, -6604], [-4700, -6610], [-4742, -6628], [-4772, -6640], [-4786, -6646], [-4812, -6640], [-4836, -6646], [-4862, -6644], [-4882, -6620]];
const BROOK: P[] = [[-4880, -6601], [-4860.6, -6605.1], [-4839.8, -6612.6], [-4825, -6621.3], [-4811.7, -6630.3], [-4800.5, -6632.4], [-4776.9, -6622.9], [-4744.1, -6610.6], [-4706, -6594], [-4669.4, -6579.4]];
const STONES: [P[], number][] = [[[[-4711, -6578], [-4699, -6576], [-4683, -6568]], 5], [[[-4675, -6566], [-4667, -6570], [-4663.4, -6577]], 4.4], [[[-4752, -6619], [-4722, -6605], [-4694, -6592], [-4672, -6585]], 4.6]];
const WALKS: [P[], number][] = [[[[-4655.6, -6565.4], [-4660.2, -6588.9], [-4669.8, -6628.6]], 3.4], [[[-4669.8, -6628.6], [-4720, -6633.4], [-4768.8, -6637.8]], 2.4], [[[-4857, -6558], [-4819.4, -6563], [-4766.4, -6572.6], [-4740.8, -6573], [-4714, -6572]], 3.6]];

/** Where the city's own rules for trees, lamps and cars keep out. */
const PARK_N: P[] = [[-4815.4, -6262], [-4806, -6207.4], [-4796, -6204.6], [-4720, -6218], [-4648.7, -6228], [-4588, -6238.6], [-4573, -6244], [-4505.6, -6283], [-4444.6, -6318], [-4431, -6323], [-4338, -6373], [-4332.6, -6411], [-4338, -6433], [-4344.5, -6460], [-4824, -6330]];
const PARK_S: P[] = [[-4871, -6538], [-4858, -6490], [-4390, -6590], [-4386, -6613], [-4395.1, -6613.4], ...[470, 380, 290, 286].map(s => SOUTH.at(s, 21.6)), SOUTH.at(282, 30), SOUTH.at(228, 31), [-4631.5, -6590], [-4640, -6632], [-4765, -6640.6], [-4773, -6676], [-4830, -6664], [-4889, -6664]];
const BASIN: P[] = [[-4954, -6252], [-4861, -6285.5], [-4824.4, -6298.5], [-4341.5, -6402.6], [-4336, -6404], [-4340.6, -6432.4], [-4354.4, -6437], [-4356.4, -6441.4], [-4344, -6459], [-4315, -6465], [-4361.6, -6620], [-4388, -6613], [-4395.1, -6605.2], [-4433.8, -6584.9], [-4852.6, -6496.8], [-4899, -6484], [-5015.1, -6443], [-4994.3, -6379.1]];
/** The bar: the strip of pebbles in front of the bridge, the pool behind it and the creek that is left of the old mouth. */
const BAR: P[] = [[-4313, -6464.4], [-4302, -6457.6], [-4300.8, -6451], [-4303.4, -6440], [-4304.8, -6428], [-4303.4, -6418], [-4292, -6404], [-4250, -6392], [-4238, -6440], [-4250, -6495], [-4258, -6556], [-4300, -6600], [-4340, -6552], [-4326, -6500]];
const POOL: P[] = [[-4330, -6462], [-4313, -6463.6], [-4301, -6459], [-4295, -6466], [-4290, -6476], [-4289, -6487], [-4293, -6495.4], [-4300, -6502.4], [-4312, -6511], [-4324, -6523], [-4331, -6534.6], [-4337, -6543], [-4350, -6545]];
const CREEK: P[] = [[-4300, -6433], [-4292, -6433.6], [-4280, -6432], [-4271, -6421.4], [-4265, -6407.6], [-4260, -6403], [-4252.6, -6402], [-4254.4, -6416], [-4258, -6432], [-4261.6, -6448], [-4261.4, -6460], [-4266, -6473], [-4270, -6484], [-4276.6, -6494], [-4281, -6500], [-4283.4, -6508], [-4287.6, -6511], [-4286, -6503], [-4281.6, -6491], [-4281, -6478], [-4285.4, -6466], [-4288, -6451], [-4292, -6446.4], [-4297, -6449], [-4300.6, -6444]];
/** Sand left lying behind the promenade's wall. */
const SPIT: P[] = [[-4345.6, -6402], [-4336, -6404], [-4340.6, -6432.4], [-4354.4, -6437], [-4353, -6426]];
/** The seaward edge of the paving north of the road's bridge. */
const APRON: P[] = [[-4304, -6418], [-4305.4, -6428], [-4304, -6440], [-4301.4, -6451], [-4302.6, -6457], [-4313.4, -6463.6]];
/** Reeds: an island below the avenue, a thicket above it. */
const ISLAND: P[] = [[-4843, -6373], [-4822, -6369], [-4800, -6392], [-4770, -6408], [-4730, -6418], [-4690, -6416], [-4640, -6420], [-4596, -6434], [-4570, -6450], [-4572, -6474], [-4600, -6487], [-4640, -6482], [-4690, -6484], [-4740, -6478], [-4790, -6466], [-4830, -6454], [-4852, -6436], [-4854, -6404]];
const THICKET: P[] = [[-4958, -6292], [-4940, -6282], [-4915, -6294], [-4884, -6302], [-4874, -6320], [-4882, -6400], [-4896, -6452], [-4908, -6466], [-4930, -6460], [-4950, -6446], [-4970, -6424], [-4983, -6414], [-4970, -6400], [-4968, -6360], [-4962, -6340], [-4960, -6318]];
/** The weir's concrete sill and the gaps the floods broke into it, as metres along it. */
const WEIR: P[] = [[-4953.4, -6253], [-4994.3, -6379.1], [-5015.1, -6443.1]], GAPS: Row[] = [[55, 61], [66, 69], [80, 83.6], [101, 107], [117, 129], [137, 141], [146, 152]];

/** Above the weir: the stream in the gravel, braided, as [x, y, how wide]; thickets and bars read off the same image. */
const BRAIDS: Row[][] = [
  [[-5530, -5770, 27], [-5515, -5800, 28], [-5493, -5850, 30], [-5480, -5900, 38], [-5477, -5945, 42], [-5481, -5975, 34], [-5475, -6000, 24], [-5464, -6025, 17], [-5450, -6050, 13], [-5425, -6078, 14], [-5388, -6120, 18], [-5347, -6145, 20], [-5309, -6165, 18], [-5272, -6188, 17], [-5235, -6215, 25], [-5205, -6234, 26], [-5185, -6269, 21], [-5161, -6302, 18], [-5128, -6331, 16], [-5095, -6345, 15], [-5045, -6364, 19], [-5010, -6372, 18], [-4990, -6378, 14]],
  [[-5208, -6226, 14], [-5185, -6217, 10], [-5152, -6244, 13], [-5119, -6273, 13], [-5090, -6308, 15], [-5057, -6327, 15], [-5030, -6338, 10], [-5008, -6350, 9], [-4990, -6354, 8], [-4978, -6356, 7]],
];
const D1 = (...p: P[]): P[] => p.map(([a, b]) => [-5450 + a / 2.419, -6000 - b / 2.419]);
const THICKETS: P[][] = [D1([700, 430], [760, 410], [850, 430], [940, 480], [1080, 560], [1190, 600], [1175, 640], [1080, 660], [1000, 610], [900, 565], [820, 535], [720, 475]), D1([610, 870], [700, 825], [740, 790], [860, 850], [1000, 812], [1070, 760], [1120, 740], [1150, 770], [1060, 1048], [850, 1045], [840, 1000], [770, 1010], [700, 960], [620, 900]), D1([330, 460], [420, 555], [520, 640], [640, 740], [730, 800], [700, 830], [600, 745], [480, 610], [350, 500]), D1([370, 215], [430, 260], [500, 350], [450, 360], [370, 290]), D1([110, 270], [230, 370], [330, 470], [280, 470], [180, 370], [90, 290])];
const BARS: P[][] = [D1([0, 0], [210, 0], [260, 110], [340, 210], [330, 290], [250, 270], [120, 190], [0, 90]), D1([730, 520], [800, 545], [920, 590], [1040, 660], [1060, 740], [1010, 780], [900, 700], [800, 640]), D1([620, 570], [700, 640], [740, 710], [690, 700], [640, 640]), D1([540, 690], [620, 760], [700, 800], [715, 855], [650, 830], [560, 740])];
/** Broad tracks of bare earth on both sides of the bed [course, how wide]. */
const TRACKS: [P[], number][] = [[D1([390, 0], [430, 60], [480, 130], [540, 190], [620, 250], [720, 310], [830, 370], [940, 430], [1050, 490], [1130, 550], [1190, 575]), 9], [D1([0, 590], [60, 650], [180, 720], [300, 810], [400, 880], [470, 950], [560, 1020], [680, 1080], [740, 1120], [850, 1115], [1010, 1055]), 11], [D1([500, 985], [430, 1060], [395, 1200]), 6], [D1([740, 1120], [830, 1240], [1000, 1290], [1230, 1260]), 7]];
const SLOPES = 14;   // metres over which banks run down to the water

const boxOf = (p: P[]) => [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))];
const within = (p: P[]) => { const [x0, x1, y0, y1] = boxOf(p); return (x: number, y: number) => HERE && x > x0 && x < x1 && y > y0 && y < y1 && inside(p, x, y); };
const inNorth = within(PARK_N), inSouth = within(PARK_S), onDecks = within([[-4344, -6458], [-4310.6, -6466], [-4358, -6623], [-4390, -6614]]);
export const bogacay = (x: number, y: number) => inNorth(x, y) || inSouth(x, y) || onDecks(x, y);
/** Clubs and bathers keep off the bar. */
export const bogacayBar = within(BAR);
export const CLEARED_BOGACAY: P[][] = [PARK_N, PARK_S];
export const MOUTH_BRIDGE = 205369442;

/** Down the two bridges at the mouth, and east across them: the road's, and the old one beside it, which walkers have to themselves. */
const V: P = [-0.2944, -0.9557], E: P = [0.9557, -0.2944];
const over = (a: P, l: number, o: number, t: number): P => [a[0] + V[0] * t * l + E[0] * o, a[1] + V[1] * t * l + E[1] * o];
const ROAD_FROM: P = [-4321.4, -6463], ROAD_LONG = 162.7, OLD_FROM: P = [-4338.6, -6459.6], OLD_LONG = 161.4, DECK = 4.4;
const roadway = (o: number, t: number) => over(ROAD_FROM, ROAD_LONG, o, t), old = (o: number, t: number) => over(OLD_FROM, OLD_LONG, o, t);
export const mouthDecks = (): Deck[] => (HERE ? [{ p: [roadway(1.5, 0), roadway(1.5, 1)], half: 7.1, high: () => DECK }, { p: [old(0, 0), old(0, 1)], half: 4.7, high: () => DECK }] : []);

/** The courses the water takes, for the viewer's currents: quick over the gravel, slow in the basin. */
export const bogacayCourses = (): Course[] => (HERE ? [
  ...BRAIDS.map((l, i): Course => ({ line: l.map((q): P => [q[0], q[1]]), half: 24, speed: i ? 1.5 : 1.7 })),
  { line: [[-4990, -6350], [-4930, -6372], [-4839, -6399], [-4600, -6450], [-4387, -6496], [-4300, -6512]], half: 118, speed: 0.8 },
  { line: [[-4256, -6396], [-4285, -6514]], half: 42, speed: 0.4 },
] : []);

/** The bed above the weir, before roads are laid; `ring` is its outline. */
export function bogacayBed(paint: Kit["paint"], ring: P[]) {
  if (!HERE) return;
  const dry = (o: number) => o === C.GRAVEL || o === C.DUNE;
  paint(ring, C.DUNE);
  for (let y = Math.max(GY, -6480); y < Math.min(GY + TH, -5560); y++) for (let x = Math.max(GX, -5760); x < Math.min(GX + TW, -4950); x++) { const px = x + (noise(x / 6, y / 6, 968) - 0.5) * 8, py = y + (noise(x / 6, y / 6, 969) - 0.5) * 8; if (fbm(x / 26, y / 20, 970) > 0.6 || BARS.some(p => inside(p, px, py))) paint([[x, y], [x + 1.02, y], [x + 1.02, y + 1.02], [x, y + 1.02]], C.GRAVEL, dry); }
  for (const p of THICKETS) reedy(paint, p, dry, 971);
  for (const l of BRAIDS) {
    const margin = (w: number, c: number, only: (o: number) => boolean) => l.slice(1).forEach((q, i) => { const p = l[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6)); for (let k = 0; k < n; k++) { const t = k / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; paint(disc(x + (noise(x / 9, y / 9, 972) - 0.5) * 5, y + (noise(x / 9, y / 9, 973) - 0.5) * 5, (p[2] + (q[2] - p[2]) * t) / 2 + w + (noise(x / 5, y / 5, 974) - 0.5) * 3, 14), c, only); } });
    const land = (o: number) => dry(o) || o === C.REEDS || o === C.GROVE || o === C.GRASS || o === C.PLOT || o === C.FIELD; margin(1.6, C.REEDS, land); margin(0, C.RIVER, land);
  }
}
/** Reeds with a ragged edge and holes in them. */
function reedy(paint: Kit["paint"], p: P[], only: (o: number) => boolean, seed: number) {
  const [x0, x1, y0, y1] = boxOf(p);
  for (let y = Math.max(GY, Math.floor(y0)); y < Math.min(GY + TH, y1); y += 0.5) for (let x = Math.max(GX, Math.floor(x0)); x < Math.min(GX + TW, x1); x += 0.5) if (inside(p, x + (noise(x / 5, y / 5, seed) - 0.5) * 9, y + (noise(x / 5, y / 5, seed + 1) - 0.5) * 9) && fbm(x / 12, y / 9, seed + 2) < 0.66) paint([[x, y], [x + 0.51, y], [x + 0.51, y + 0.51], [x, y + 0.51]], C.REEDS, only);
}

export function bogacayGround(paint: Kit["paint"], ter: Float32Array, classAt: (x: number, y: number) => number) {
  if (!HERE) return;
  const decked = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.SEA]), off = (o: number) => !decked.has(o), lay = (b: Bank, s0: number, s1: number, d0: number, d1: number, c: number, only: (o: number) => boolean = off) => paint(rect(b, s0, s1, d0, d1), c, only);
  const band = (l: P[], w: number, c: number, only: (o: number) => boolean = off, caps = true) => { for (const q of thick(l, w, caps)) paint(q, c, only); };
  const strip = (from: (s: number) => number, to: (s: number) => number, c: number) => { for (let s = 0; s < LONG.s; s += 5) paint(ccw([SOUTH.at(s, from(s)), SOUTH.at(s + 5.05, from(s + 5)), SOUTH.at(s + 5.05, to(s + 5)), SOUTH.at(s, to(s))]), c, off); };

  // ---- the water --------------------------------------------------------------------------------------------------
  paint(BASIN, C.POND, off);
  for (let y = Math.max(GY, -6600); y < Math.min(GY + TH, -6240); y++) for (let x = Math.max(GX, -5010); x < Math.min(GX + TW, -4340); x++) if (fbm(x / 30, y / 17, 975) > 0.6) paint([[x, y], [x + 1.02, y], [x + 1.02, y + 1.02], [x, y + 1.02]], C.WEED, o => o === C.POND);
  for (const p of [ISLAND, THICKET]) reedy(paint, p, o => o === C.POND || o === C.WEED, 976);
  paint(SPIT, C.LOOSE, off); reedy(paint, [[-4353, -6404], [-4343, -6404], [-4349, -6428], [-4356, -6434]], o => o === C.POND || o === C.WEED || o === C.LOOSE, 979);
  paint(BAR, C.SHINGLE, o => o !== C.SEA && off(o) && o !== C.CYCLE && o !== C.KORDON && o !== C.PAVE); for (const p of [POOL, CREEK]) paint(p, C.POND, o => o === C.SHINGLE);

  // ---- the northern park --------------------------------------------------------------------------------------------
  paint(PARK_N, C.LAWN, o => off(o) && o !== C.POND && o !== C.WEED && o !== C.REEDS && o !== C.LOOSE);
  lay(NORTH, 0.6, LONG.n, 0, 1.5, C.PLAZA); lay(NORTH, 0.6, LONG.n - 4, 1.5, 10.2, C.LAWN); lay(NORTH, 0.6, LONG.n - 4, 10.2, 20.4, C.LAWN); lay(NORTH, 0.6, 491, 20.4, 30, C.BASALT); lay(NORTH, 404, 454, 30, 39, C.BASALT);
  for (const [a, b] of SEATS_N) { lay(NORTH, a, b, 11.4, 20.4, C.PLAZA); lay(NORTH, a, b, 0, 3.8, C.PLAZA); lay(NORTH, (a + b) / 2 - 1.6, (a + b) / 2 + 1.6, 3.8, 11.4, C.PLAZA); }
  for (const [a, b, c, e, k] of BEDS_N) lay(NORTH, a, b, c, e, k > 3 ? C.BARK : C.BEDS);
  band(CYCLE.map(([s, d]) => NORTH.at(s, d)), 3, C.PLAZA); band(CYCLE.map(([s, d]) => NORTH.at(s, d)), 2.6, C.CYCLE); lay(NORTH, 18, 26, 30, 35.6, C.CYCLE); for (const s of [59.6, 139, 298.4]) lay(NORTH, s - 1.3, s + 1.3, 30, along(CYCLE, s), C.CYCLE);
  walk(CYCLE.map(([s, d]) => NORTH.at(s, d)), 4, 2, (x, y, dx, dy) => { for (const q of thick([[x, y], [x + dx * 1.5, y + dy * 1.5]], 0.2, false)) paint(q, C.LINE, o => o === C.CYCLE); });
  lay(NORTH, PLAY[0], PLAY[1], PLAY[2], PLAY[3], C.BARK); lay(NORTH, PAD[0] - 0.4, PAD[1] + 0.4, PAD[2] - 0.4, PAD[3] + 0.4, C.RIM); lay(NORTH, PAD[0], PAD[1], PAD[2], PAD[3], C.HARD);
  paint([NORTH.at(491, 20.4), [-4337.6, -6398], [-4332.6, -6411], [-4327, -6411], [-4316.3, -6379], [-4331, -6374], NORTH.at(486, 33), NORTH.at(486, 20.4)], C.BASALT, o => off(o) && o !== C.PAVERS && o !== C.SETTS);
  // the way down from the avenue, and the restaurants with their yard and their garden of ponds
  band([[-4818.6, -6263.4], [-4806, -6268.6], [-4798, -6275]], 2.6, C.PLAZA); lay(HALL, -5, 69, -20.6, 30, C.PLAZA); lay(HALL, 0, 70, 27, 41, C.CONCRETE); lay(HALL, -5, 69, -21, -8, C.LAWN); lay(HALL, 43, 68, -21, -7.4, C.TERRACE); lay(HALL, 14, 17, -21, -6, C.TERRACE);
  for (const [a, b, r] of [[22.4, -13, 2.7], [42.6, -13.6, 3.1], [58, -9.6, 2.2]]) { paint(disc(...HALL.at(a, b), r + 0.5, 20), C.RIM, off); paint(disc(...HALL.at(a, b), r, 20), C.WATER, off); }
  band(Array.from({ length: 30 }, (_, i) => HALL.at(8 + i * 1.7, -16.6 + Math.sin(i * 0.75) * 1.3)), 0.9, C.PLAZA);

  // ---- the southern park --------------------------------------------------------------------------------------------
  paint(PARK_S, C.LAWN, o => off(o) && o !== C.POND && o !== C.WEED && o !== C.REEDS && o !== C.PATH);
  strip(s => along(EDGE, s), s => along(EDGE, s) + 1.4, C.PLAZA); strip(s => along(EDGE, s) + 1.4, s => along(LOW, s), C.LAWN); strip(s => along(LOW, s), s => along(HIGH, s) + 0.4, C.LAWN);
  strip(s => along(HIGH, s) + 0.4, s => (s < 286 ? 26.6 : 22.6), C.BASALT); paint([SOUTH.at(465, 11.4), SOUTH.at(482, 11), SOUTH.at(486, 23), SOUTH.at(465, 23)], C.BASALT, off); band([SOUTH.at(471, 21), SOUTH.at(470, 52)], 7, C.BASALT);
  for (const [a, b] of SEATS_S) { lay(SOUTH, a, b, 7.6, 17.4, C.PLAZA); lay(SOUTH, a, b, -2.4, 0.6, C.PLAZA); lay(SOUTH, (a + b) / 2 - 1.5, (a + b) / 2 + 1.5, 0.6, 7.6, C.PLAZA); }
  for (const [a, b, c, e, k] of BEDS_S) lay(SOUTH, a, b, c, e, k > 3 ? C.BARK : C.BEDS);
  for (const [s, w] of [[8, 2.4], [47, 5]]) lay(SOUTH, s - w / 2, s + w / 2, 26.4, 52, C.BASALT); for (const [l, w] of WALKS) band(l, w, C.BASALT);
  paint(disc(...SOUTH.at(GREEN[0], GREEN[1]), GREEN[2], 28), C.SLATE, off); paint(disc(...SOUTH.at(SLIDES[0], SLIDES[1]), SLIDES[2] + 0.4, 36), C.RIM, off); paint(disc(...SOUTH.at(SLIDES[0], SLIDES[1]), SLIDES[2], 36), C.CLAY, off);
  lay(SOUTH, JETS[0], JETS[1], JETS[2], JETS[3], C.PLAZA); for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) lay(SOUTH, 123 + i * 1.72, 123.4 + i * 1.72, 28.6 + j * 1.6, 29 + j * 1.6, C.PAVERS);
  {   // the basketball court
    const [a, b, c, e] = COURT, m = (a + b) / 2, w = (c + e) / 2, line = (p: P[]) => { for (const q of thick(p.map(([s, d]) => SOUTH.at(s, d)), 0.2, false)) paint(q, C.LINE, off); }, arc = (s: number, d: number, r: number, from: number, to: number) => Array.from({ length: 17 }, (_, i): P => [s + Math.cos(from + ((to - from) * i) / 16) * r, d + Math.sin(from + ((to - from) * i) / 16) * r]);
    lay(SOUTH, a - 0.8, b + 0.8, c - 0.8, e + 0.8, C.RIM); lay(SOUTH, a, b, c, e, C.COBALT); paint(disc(...SOUTH.at(m, w), 1.8, 20), C.CLAY, off);
    for (const [s, o] of [[a, 1], [b, -1]]) { paint(ccw(arc(s + o * 1.4, w, 6.2, o > 0 ? -1.5 : 1.64, o > 0 ? 1.5 : 4.64).map(([p, q]) => SOUTH.at(p, q))), C.ACRYLIC, off); lay(SOUTH, Math.min(s + o * 0.8, s + o * 6), Math.max(s + o * 0.8, s + o * 6), w - 2.4, w + 2.4, C.CLAY); line(arc(s + o * 1.4, w, 6.2, o > 0 ? -1.5 : 1.64, o > 0 ? 1.5 : 4.64)); }
    line([[a + 0.8, c + 0.8], [b - 0.8, c + 0.8], [b - 0.8, e - 0.8], [a + 0.8, e - 0.8], [a + 0.8, c + 0.8]]); line([[m, c + 0.8], [m, e - 0.8]]); line(arc(m, w, 1.8, 0, 6.2832));
  }
  band(BROOK, 4.4, C.RUBBLE, o => o === C.LAWN || o === C.RIVER || o === C.PATH); for (const [l, w] of STONES) band(l, w, C.RUBBLE, o => o === C.LAWN); band(BROOK, 1.8, C.RIVER, o => o === C.RUBBLE);
  lay(SOUTH, 213, 223.6, 26.6, 38, C.PAVERS);

  // ---- the banks above the avenue: a drive of bare earth on the quay, rough ground between low walls ---------------------
  for (const [b, l] of [[NW, 97], [SW, 133]] as [Bank, number][]) { lay(b, 0, l, 0, 1.3, C.PLAZA); lay(b, 0, l, 1.3, 8.6, C.LOOSE); lay(b, 0, l, 8.6, 17.6, C.DUNE); }
  const bare = (o: number) => o === C.DUNE || o === C.GRAVEL || o === C.PATH || o === C.GROVE || o === C.GRASS || o === C.WOODS || o === C.FIELD || o === C.PLOT || o === C.MAQUIS;
  paint([[-5230, -6440], [-5110, -6462], [-5030, -6458], [-4906, -6507], [-4912, -6556], [-4958, -6602], [-5012, -6592], [-5042, -6545], [-5120, -6530], [-5190, -6500]], C.LOOSE, bare); paint(D1([300, 960], [370, 1040], [410, 1060], [370, 1200], [250, 1150]), C.LOOSE, bare);
  for (const [l, w] of TRACKS) band(l, w, C.LOOSE, bare); paint(D1([322, 905], [470, 990], [405, 1050], [368, 1036], [315, 960]), C.LAWN, bare);
  for (const p of [D1([822, 190], [905, 185], [880, 280], [850, 285]), D1([915, 190], [990, 195], [985, 320], [880, 285]), D1([1018, 200], [1076, 200], [1076, 350], [1018, 330]), D1([1082, 200], [1140, 200], [1135, 380], [1082, 355])]) paint(p, C.BEDS, bare);

  // ---- the bridges at the mouth ---------------------------------------------------------------------------------------
  const deck = (at: typeof old, o0: number, o1: number, c: number) => paint(ccw([at(o0, -0.004), at(o1, -0.004), at(o1, 1.004), at(o0, 1.004)]), c);
  deck(roadway, -5.6, -3.6, C.PLAZA); deck(roadway, -3.6, 3.6, C.ASPHALT); deck(roadway, 3.6, 6.2, C.CYCLE); deck(roadway, 6.2, 8.6, C.PLAZA); for (const o of [-3.4, 3.35]) deck(roadway, o - 0.12, o + 0.12, C.AMBER); deck(roadway, 3.6, 3.8, C.LINE);
  for (let k = 0; k < 40; k++) paint(ccw([roadway(-0.14, k / 40), roadway(0.14, k / 40), roadway(0.14, k / 40 + 0.012), roadway(-0.14, k / 40 + 0.012)]), C.AMBER); for (let k = 0; k < 40; k++) paint(ccw([roadway(4.8, k / 40), roadway(5, k / 40), roadway(5, k / 40 + 0.009), roadway(4.8, k / 40 + 0.009)]), C.LINE);
  deck(old, -4.6, 4.6, C.KORDON); deck(old, -4.6, -2.2, C.BRICKS); deck(old, 3.8, 4.6, C.PLAZA); for (let k = 0; k < 80; k++) paint(ccw([old(-2.2, k / 80), old(-1.9, k / 80), old(-1.9, (k + 1) / 80), old(-2.2, (k + 1) / 80)]), k & 1 ? C.AMBER : C.LINE);
  // the old road's end on land, the walk beside it and the platform with its stone seats
  paint([[-4334, -6414], [-4329.6, -6415], [-4334.4, -6460], [-4343.2, -6460]], C.KORDON); paint([[-4338.4, -6414], [-4333.6, -6414], [-4338.8, -6460], [-4343.4, -6460]], C.BRICKS); paint([[-4354.4, -6437], [-4340.6, -6432.4], [-4344, -6459], [-4356.4, -6441.4]], C.BASALT);
  band([[-4325.4, -6434], [-4322.8, -6449.9], [-4321.3, -6456.4], [-4321.4, -6464]], 7.2, C.ASPHALT, o => o !== C.LINE && o !== C.CYCLE, false);
  paint([[-4329, -6438], [-4326.4, -6459], [-4333.6, -6459]], C.LOOSE, off); paint([...APRON, [-4318, -6464], [-4318, -6419]], C.KORDON, o => o === C.SAND || o === C.LAWN || o === C.SHINGLE);

  // ---- levels ---------------------------------------------------------------------------------------------------------
  const wet = new Set<number>([C.POND, C.WEED, C.REEDS, C.RIVER]), ours = new Uint8Array(TW * TH);
  const sheet = (x: number, y: number, was: number): number | null => {
    const c = classAt(x, y);
    if (decked.has(c) || c === C.CYCLE || c === 255) return null;
    if (x > -4346 && x < -4296 && y < -6458) { const o = (x - ROAD_FROM[0]) * E[0] + (y - ROAD_FROM[1]) * E[1], t = (x - ROAD_FROM[0]) * V[0] + (y - ROAD_FROM[1]) * V[1]; if (o > -6 && o < 9 && t > 0 && t < ROAD_LONG) return null; }
    if (wet.has(c) && x > -5012 && !(c === C.RIVER && x > -4900)) return WATER;
    const [ns, nd] = NORTH.sd(x, y), [ss, sd] = SOUTH.sd(x, y);
    if (ns > 0 && ns < 491 && nd >= -0.5 && nd < 46) return nd < 0.9 ? WATER : nd < 10.8 || (nd < 12.4 && SEATS_N.some(([a, b]) => ns > a - 1 && ns < b + 1)) ? QUAY : nd < 20.7 ? (SEATS_N.some(([a, b]) => ns > a && ns < b) ? SEATS : BEDS) : TOP_N + (was - TOP_N) * smooth(30, 46, nd);
    if (ss > 0 && ss < LONG.s && sd >= along(EDGE, ss) - 0.5 && sd < 46) return sd < along(LOW, ss) ? QUAY : sd < along(HIGH, ss) ? (SEATS_S.some(([a, b]) => ss > a && ss < b) ? SEATS : BEDS) : TOP_S + (was - TOP_S) * (ss > 286 ? smooth(18, 24, sd) : smooth(27, 45, sd));
    for (const [b, l] of [[NW, 97], [SW, 133]] as [Bank, number][]) { const [s, d] = b.sd(x, y); if (s > 0 && s < l && d >= -2 && d < 18.2) return d < 1.5 ? WATER : d < 9.3 ? 1.6 : 2.4; }
    if (inside(SPIT, x, y)) return 0.9;
    if (x > -4306 && x < -4290 && y > -6466 && y < -6416 && !inside([...APRON, [-4330, -6464], [-4330, -6418]], x - 0.9, y) && c !== C.POND) return 1.9;
    return null;
  };
  const [bx0, bx1, by0, by1] = [Math.max(GX, -5760), Math.min(GX + TW - 1, -4236), Math.max(GY, -6690), Math.min(GY + TH - 1, -5560)];
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    const i = (y - GY) * TW + x - GX, h = sheet(x, y, ter[i]);
    if (h !== null) { ter[i] = h; ours[i] = 1; continue; }
    const c = classAt(x, y);
    if (x < -4960 && (c === C.GRAVEL || c === C.RIVER || c === C.REEDS || c === C.DUNE) && y < -5560) {   // the bed falls to the weir's sill; the stream lies a little lower
      const up = Math.max(0, (-4990 - x) * 0.82 + (y + 6350) * 0.57), low = 0.95 + up * 0.0062 + (c === C.RIVER ? -0.35 : c === C.REEDS ? 0 : 0.35 + fbm(x / 22, y / 18, 980) * 0.7), k = 1 - smooth(420, 620, up);
      if (c !== C.DUNE || BRAIDS.some(l => l.some((q, j) => j > 0 && Math.hypot(q[0] - x, q[1] - y) < 90))) { ter[i] = Math.min(ter[i], ter[i] + (low - ter[i]) * k); ours[i] = 2; }
    }
  }
  const brook = new Map<number, number>();   // metres from the brook, which lies a little lower than the lawns
  walk(BROOK, 0.7, 0, (x, y) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const px = Math.round(x) + i, py = Math.round(y) + j, d = Math.hypot(px - x, py - y), k = (py - GY) * TW + px - GX; if (px > GX && py > GY && px < GX + TW - 1 && py < GY + TH - 1 && d < (brook.get(k) ?? 4)) brook.set(k, d); } });
  for (const [k, d] of brook) ter[k] -= 0.8 * (1 - smooth(0.8, 4, d));
  // banks of earth, sand and pebbles run down to the water instead of breaking off
  const edge = new Uint8Array(ours.length), loose = new Set<number>([C.SHINGLE, C.GRAVEL, C.DUNE, C.LOOSE, C.GROVE, C.WOODS, C.LAWN, C.GRASS, C.REEDS, C.PATH]);
  for (let pass = 0; pass < SLOPES; pass++) for (let y = by0 + 1; y < by1; y++) for (let x = bx0 + 1; x < bx1; x++) {
    const i = (y - GY) * TW + x - GX;
    if (ours[i] === 1 && pass) continue;
    if (!pass && ours[i] !== 1 && [i - 1, i + 1, i - TW, i + TW].some(k => ours[k])) edge[i] = 1;
    if (pass && !edge[i]) { if ([i - 1, i + 1, i - TW, i + TW].some(k => edge[k] && edge[k] <= pass)) edge[i] = pass + 1; else if (ours[i] !== 2) continue; }
    const c = classAt(x, y);
    if (!loose.has(c) || (ours[i] === 1 && !wet.has(c)) || bogacay(x, y) || (x > -5026 && x < -4860)) continue;
    const step = c === C.SHINGLE ? 0.16 : 0.42, low = Math.min(ter[i - 1], ter[i + 1], ter[i - TW], ter[i + TW]) + step;
    if (ter[i] > low) ter[i] = low;
  }
}

interface Hand extends Kit { clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number): void }
export function bogacayShapes(kit: Hand) {
  if (!HERE) return;
  const { add, box, heightAt, clear, classAt, person, car } = kit, { prism, turn } = builder(kit);
  const here = ([x, y]: P, m = 6) => x > GX + m && y > GY + m && x < GX + TW - m && y < GY + TH - m;
  const flat = (o: Partial<Prism>): Partial<Prism> => ({ roof: Roof.PLAIN, ...o }), WHITE = 0xf3f1ea, DARK = 0x3a3d42, RAIL = 0x6b4a3a, STONE = 0xcfc8ba, PALE = 0xe9e3d6;
  const rod = (a: P, h0: number, b: P, h1: number, r: number, c: number) => { if (here(a) && here(b)) add({ k: "limb", from: [...a, h0], to: [...b, h1], r0: r, r1: r, c, airy: true, dark: true }); };
  /** A block square to a bank: `l` along it, `w` across, at (s, d). */
  const block = (b: Bank, s: number, d: number, l: number, w: number, low: number, top: number, wc: number, rc: number, o: Partial<Prism> = {}) => { const p = b.at(s, d); if (here(p, 30)) box(...p, b.u, l, w, low, top, flat({ wc, rc, ...o })); };
  const tree = (x: number, y: number, r: number, kind: "leaf" | "pine" | "bush", k: number, h = kind === "bush" ? r * 1.1 : 2.4 + r * 1.2) => { if (here([x, y])) add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind, seed: k }); };
  const lamp = ([x, y]: P, h = 5, b = heightAt(x, y)) => { if (here([x, y])) add({ k: "lamp", x, y, b, h, warm: true }); };
  /** Posts that lean out, a wooden rail on them and wires between. */
  const railing = (a: P, b: P, g: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (!here(a, 30) || l < 0.5) return; walk([a, b], 2, 0, (x, y) => rod([x, y], g, [x, y], g + 1, 0.07, DARK)); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 0.16, g + 0.96, g + 1.06, flat({ wc: RAIL, rc: 0x94705a, airy: true })); rod(a, g + 0.5, b, g + 0.5, 0.04, 0x7d8386); };
  const bench = (b: Bank, s: number, d: number, g: number, across = false) => { const p = b.at(s, d); if (here(p)) { box(...p, across ? b.n : b.u, 2.4, 0.7, g + 0.2, g + 0.48, flat({ wc: 0x3a2f2a, rc: 0x7c5a48, airy: true })); } };
  const spans = (long: number, holes: Row[], from = 0): Row[] => { const out: Row[] = []; let s = from; for (const [a, b] of holes) { if (a > s) out.push([s, a]); s = b; } out.push([s, long]); return out; };
  const every = (a: number, b: number, step: number, call: (s: number, l: number, k: number) => void) => { const n = Math.max(1, Math.round((b - a) / step)), l = (b - a) / n; for (let k = 0; k < n; k++) call(a + (k + 0.5) * l, l, k); };

  // ---- quays, walls and beds ---------------------------------------------------------------------------------------------
  for (const [a, b] of spans(LONG.n, DECKS_N, 0.6)) every(a, b, 6, (s, l) => { block(NORTH, s, 0.75, l + 0.04, 1.5, -0.6, QUAY + 0.18, STONE, PALE); });
  for (const [a, b] of spans(489, [...DECKS_N, ...SEATS_N].sort((p, q) => p[0] - q[0]), 0.6)) every(a, b, 6, (s, l) => { block(NORTH, s, 10.5, l + 0.04, 0.5, QUAY - 0.4, BEDS + 0.3, STONE, 0xddd6c8); block(NORTH, s, 20.2, l + 0.04, 0.5, BEDS - 0.6, TOP_N + 0.14, 0xb5b1a8, 0xcfcac0); });
  for (const [a, b] of spans(LONG.s, DECKS_S, 0)) every(a, b, 6, (s, l) => { const p = SOUTH.at(s - l / 2, along(EDGE, s - l / 2) + 0.7), q = SOUTH.at(s + l / 2, along(EDGE, s + l / 2) + 0.7); for (const r of thick([p, q], 1.4, false)) if (here(p, 30)) prism(ccw(r), -0.6, QUAY + 0.18, flat({ wc: STONE, rc: PALE })); });
  for (const [a, b] of spans(LONG.s - 4, [...DECKS_S, ...SEATS_S].sort((p, q) => p[0] - q[0]), 0)) every(a, b, 6, (s, l) => { for (const [t, top, low, wc, rc] of [[LOW, BEDS + 0.3, QUAY - 0.4, STONE, 0xddd6c8], [HIGH, TOP_S + 0.14, BEDS - 0.6, 0xb5b1a8, 0xcfcac0]] as [Row[], number, number, number, number][]) for (const r of thick([SOUTH.at(s - l / 2, along(t, s - l / 2)), SOUTH.at(s + l / 2, along(t, s + l / 2))], 0.5, false)) if (here(r[0], 30)) prism(ccw(r), low, top, flat({ wc, rc })); });
  for (const [b, rows] of [[NORTH, BEDS_N], [SOUTH, BEDS_S]] as [Bank, Row[]][]) for (const [i, [a, z, c, e, k]] of rows.entries()) every(a, z, 1.7, (s, l, j) => { const n = Math.max(1, Math.round((e - c) / 1.5)), w = (e - c) / n; for (let m = 0; m < n; m++) { const q = i * 997 + j * 31 + m, h = 0.45 + hash(q, 981) * 0.4, tone = HEDGES[k > 3 && hash(q, 982) < 0.35 ? 0 : k]; block(b, s, c + (m + 0.5) * w, l + 0.03, w + 0.03, BEDS - 0.2, BEDS + h, mul(tone, 0.72), mul(tone, 0.92 + hash(q, 983) * 0.2)); } });

  block(NORTH, 490.7, 11, 1.8, 19.4, -0.4, TOP_N + 0.2, 0xb5b1a8, 0xcfcac0);

  // ---- decks over the water, terraces to sit on ----------------------------------------------------------------------------
  for (const [b, list, out, top] of [[NORTH, DECKS_N, -0.9, TOP_N], [SOUTH, DECKS_S, -3.6, TOP_S]] as [Bank, Row[], number, number][]) for (const [a, z] of list) {
    const back = b === NORTH ? 20.6 : 17.4, t = top + 0.05;
    for (let k = 0; k < 20; k++) block(b, a + k + 0.5, (out + back) / 2, 1.01, back - out, t - 0.5, t, 0x4b3a34, [0x8d7468, 0x846b60, 0x967d70, 0x89705f][Math.floor(hash(k, Math.round(a), 984) * 4)]);
    for (let s = a + 1; s < z; s += 4.5) for (const d of [out + 0.6, (out + back) / 2]) rod(b.at(s, d), 0, b.at(s, d), t - 0.4, 0.28, 0x59534c);
    railing(b.at(a, back - 1), b.at(a, out + 0.1), t); railing(b.at(a, out + 0.1), b.at(z, out + 0.1), t); railing(b.at(z, out + 0.1), b.at(z, back - 1), t);
    for (const [s, d, across] of [[4.4, 14.6, 1], [15.8, 14.6, 1], [4.4, 8.4, 1], [15.8, 8.4, 1], [4.6, 3.2, 0], [15.4, 3.2, 0]]) bench(b, a + s, out + 0.9 + d, t, across === 1);
    for (const s of [2, 18]) lamp(b.at(a + s, out + 1), 5, t);
    for (let k = 0; k < 7; k++) { const p = b.at(a + 2 + hash(k, Math.round(a), 985) * 16, out + 1.5 + hash(k, Math.round(a), 986) * 15); if (here(p)) standing(p, t, 30000 + Math.round(a) * 10 + k); }
  }
  for (const [b, list, foot, front, back, top] of [[NORTH, SEATS_N, 3.8, 11.4, 20.4, TOP_N], [SOUTH, SEATS_S, 0.6, 7.6, 17.2, TOP_S]] as [Bank, Row[], number, number, number, number][]) for (const [a, z] of list) {
    const m = (a + z) / 2, l = z - a;
    for (let k = 0; k < 4; k++) block(b, m, back - 0.4 - k * 0.7, l - (k ? 7 : 0), 0.74, SEATS - 0.5, top - 0.05 - k * 0.38, 0xc4bcab, k & 1 ? 0xe3dccd : 0xefe9dc);
    block(b, m, front + 0.3, l, 0.6, QUAY - 0.4, SEATS + 0.2, STONE, PALE); for (const s of [a + 0.3, z - 0.3]) block(b, s, (front + back) / 2, 0.6, back - front, BEDS - 0.4, SEATS + 0.25, STONE, PALE);
    for (let k = 0; k < 5; k++) block(b, m, front - 0.4 - k * 0.6, 3, 0.62, QUAY - 0.3, SEATS - 0.2 - k * 0.27, 0xc4bcab, k & 1 ? 0xddd6c6 : 0xefe9dc);
    block(b, m, foot / 2 + (b === NORTH ? 0 : -1.2), l, b === NORTH ? foot : 3, -0.5, QUAY + 0.16, STONE, 0xe3dccd);
    for (const s of [a + 9, z - 9]) { bench(b, s, front + 2, SEATS); lamp(b.at(s + 1.6, front + 1.6), 5); }
    for (const s of [m - 4.4, m + 4]) for (let k = 0; k < 3; k++) tree(...b.at(s + (k - 1) * 0.9, front - 2 - k * 1.2), 0.7, "bush", Math.round(s) * 3 + k);
  }
  for (const [b, top, holes, long, t] of [[NORTH, TOP_N, [...DECKS_N, ...SEATS_N], 489, null], [SOUTH, TOP_S, [...DECKS_S, ...SEATS_S], 462, HIGH]] as [Bank, number, Row[], number, Row[] | null][]) for (const [a, z] of spans(long, holes.sort((p, q) => p[0] - q[0]), 1)) every(a, z, 12, (s, l) => { const d = (q: number) => (t ? along(t, q) : 20.2); railing(b.at(s - l / 2, d(s - l / 2)), b.at(s + l / 2, d(s + l / 2)), top + 0.14); });

  // ---- along the promenades: two rows of round-headed trees, lamps, pergolas, white seats -----------------------------------
  const grown = (b: Bank, s: number, d: number, k: number) => { const p = b.at(s, d); if (!here(p) || classAt(...p) !== C.BASALT || !clear(...p, 0.9)) return; const g = heightAt(...p); box(...p, b.u, 1.7, 1.7, g, g + 0.05, flat({ wc: 0xdcd8cc, rc: 0xdcd8cc, airy: true })); box(...p, b.u, 0.9, 0.9, g + 0.04, g + 0.08, flat({ wc: 0x5a463a, rc: 0x5a463a, airy: true })); tree(...p, 1.35 + hash(k, 987) * 0.5, "leaf", k, 4 + hash(k, 988) * 0.8); };
  for (let s = 4, k = 0; s < 486; s += 6.1, k++) { if (![...DECKS_N].some(([a, z]) => s > a - 1 && s < z + 1)) grown(NORTH, s, 24, k); grown(NORTH, s + 3, 29.2, k + 100); if (s > 404 && s < 452) grown(NORTH, s, 35, k + 200); }
  for (let s = 6, k = 0; s < 456; s += 6.1, k++) { grown(SOUTH, s, 19, k + 300); if (s < 282) grown(SOUTH, s + 3, 24.4, k + 400); }
  for (const s of [10, 24, 38, 52]) for (const o of [8, 47]) if (s > 26) grown(SOUTH, o + (o > 20 ? 1.6 : 0), s, s + o + 500);
  for (let s = 12; s < 486; s += 20) { const p = NORTH.at(s, 21.6); if (clear(...p, 0.3)) lamp(p); } for (let s = 10; s < 456; s += 20) { const p = SOUTH.at(s, 18.2); if (clear(...p, 0.3)) lamp(p); }
  for (const [b, list] of [[NORTH, KERBS_N.map((s): P => [s, 32.4])], [SOUTH, KERBS_S]] as [Bank, P[]][]) for (const [s, d] of list) { const g = heightAt(...b.at(s, d)); block(b, s, d, 2, 0.95, g, g + 0.5, 0xd9d8d2, 0xffffff, { airy: true }); }
  for (const [a, z, c, e, south, roofed] of PERGOLAS) {
    const b = south ? SOUTH : NORTH, m = (a + z) / 2, d = (c + e) / 2, g = heightAt(...b.at(m, d)); if (!here(b.at(m, d))) continue;
    for (const s of [a, m, z]) for (const q of [c, e]) block(b, s, q, 0.28, 0.28, g - 0.3, g + 2.7, WHITE, WHITE, { airy: true }); for (const q of [c, e]) block(b, m, q, z - a + 0.3, 0.26, g + 2.6, g + 2.85, 0xdedbd2, 0xffffff, { airy: true });
    if (roofed) block(b, m, d, z - a + 0.6, e - c + 0.6, g + 2.7, g + 2.95, 0xdedbd2, 0xe9dcc0); else for (let s = a; s <= z + 0.01; s += 0.9) block(b, s, d, 0.2, e - c, g + 2.7, g + 2.86, 0xdedbd2, 0xffffff, { airy: true }); block(b, m, d + 0.6, z - a - 1.2, 0.7, g, g + 0.5, 0x4f352c, 0x7c594b, { airy: true });
    for (const s of [a, z]) tree(...b.at(s, e + 0.4), 0.8, "bush", Math.round(s), 2);
  }
  // shrubs between the promenade and the cycle path
  for (let s = 28; s < 400; s += 3.4) { const k = Math.round(s * 7), p = NORTH.at(s + hash(k, 989) * 2, 32.8 + hash(k, 990) * 1.6); if (classAt(...p) === C.LAWN && clear(...p, 1)) { if (hash(k, 991) < 0.42) tree(...p, 1.4 + hash(k, 992) * 1.1, "leaf", k); else if (hash(k, 991) < 0.7) tree(...p, 0.7 + hash(k, 993) * 0.4, "bush", k); } const q = NORTH.at(s, along(CYCLE, s) + 2.6 + hash(k, 994) * 1.5); if (classAt(...q) === C.LAWN && clear(...q, 1.1) && hash(k, 995) < 0.55) tree(...q, 1.5 + hash(k, 996) * 1, "leaf", k + 1); }

  // ---- play, sport and water in the parks -----------------------------------------------------------------------------------
  const swing = (b: Bank, s: number, d: number, c: number) => { const g = heightAt(...b.at(s, d)); for (const o of [-2, 2]) rod(b.at(s + o, d), g, b.at(s + o, d), g + 2.4, 0.09, c); rod(b.at(s - 2, d), g + 2.4, b.at(s + 2, d), g + 2.4, 0.09, c); for (const o of [-0.8, 0.8]) block(b, s + o, d, 0.55, 0.35, g + 0.5, g + 0.62, 0xd9482f, 0xd9482f, { airy: true }); };
  {   // a checkered sail over the northern playground
    const g = heightAt(...NORTH.at(311.6, 34.6)); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) block(NORTH, 309.6 + i, 32.6 + j, 1.02, 1.02, g + 3, g + 3.1, 0xc8372d, (i + j) & 1 ? 0xf6f4ee : 0xc8372d); for (const i of [0, 5]) for (const j of [0, 5]) rod(NORTH.at(309.1 + i, 32.1 + j), g, NORTH.at(309.1 + i, 32.1 + j), g + 3, 0.1, WHITE);
    swing(NORTH, 322, 33.4, 0x2f6fae); for (const [s, d, r, c] of [[326.6, 35.4, 1.1, 0xf4f4f0], [328.6, 32.8, 0.8, 0xf0c33c], [319, 36.6, 0.7, 0x4f9a4f]]) if (here(NORTH.at(s, d))) turn(...NORTH.at(s, d), [[g, r], [g + 0.5, r * 0.9], [g + 0.8, r * 0.3]], c);
    const q = heightAt(...NORTH.at(355, 34)); for (const [s, d] of [[349, 33], [353, 36], [358, 32.6], [361.6, 35.6]]) { for (const o of [-0.8, 0.8]) rod(NORTH.at(s + o, d), q, NORTH.at(s + o, d), q + 1.9, 0.09, 0x2f6fae); rod(NORTH.at(s - 0.8, d), q + 1.9, NORTH.at(s + 0.8, d), q + 1.9, 0.08, 0xf0b92c); block(NORTH, s, d - 0.8, 0.9, 0.5, q + 0.3, q + 0.5, 0x2d3238, 0x4b5258, { airy: true }); }
  }
  {   // the southern one: towers under pointed roofs, slides, a net
    const [cs, cd] = SLIDES, g = heightAt(...SOUTH.at(cs, cd));
    if (here(SOUTH.at(cs, cd))) for (const [i, [s, d, z]] of [[-2, -4, 1.6], [2, -2.4, 2.1], [4.6, 1.4, 1.6]].entries()) {
      for (const o of [-0.9, 0.9]) for (const q of [-0.9, 0.9]) rod(SOUTH.at(cs + s + o, cd + d + q), g, SOUTH.at(cs + s + o, cd + d + q), g + z + 2, 0.1, 0x4b5258);
      block(SOUTH, cs + s, cd + d, 2, 2, g + z - 0.14, g + z, 0x7a5236, 0xc99a68); block(SOUTH, cs + s, cd + d, 2.6, 2.6, g + z + 2, g + z + 2.1, [0x3f9a4f, 0xd9482f, 0xf0b92c][i], [0x4fae5a, 0xe2553f, 0xf6c63c][i], { roof: Roof.HIP, slope: 0.7 });
      for (let k = 0; k < 7; k++) block(SOUTH, cs + s - 1.3 - k * 0.5, cd + d + (i - 1) * 0.3 * k, 0.6, 0.85, g, g + z - k * z * 0.14, [0xf0b92c, 0x3f9a4f, 0x2f8fc0][i], [0xf6c63c, 0x5ab868, 0x4fa9d8][i], { airy: true });
    }
    swing(SOUTH, cs - 4, cd + 6, 0x2f6fae); for (const [s, d, r, c] of [[-7, 1, 1.3, 0xd9482f], [6, 7, 1, 0x2f6fae], [1, 7.6, 0.8, 0xf0b92c]]) if (here(SOUTH.at(cs + s, cd + d))) turn(...SOUTH.at(cs + s, cd + d), [[g, r], [g + 0.4, r], [g + 0.5, r * 0.3], [g + 1, 0.1]], c);
    for (let k = 0; k < 14; k++) { const p = SOUTH.at(cs - 9 + hash(k, 997) * 18, cd - 8 + hash(k, 998) * 16); if (here(p) && classAt(...p) === C.CLAY && clear(...p, 0.5)) person(...p, 31000 + k); }
  }
  {   // the court behind its fence, hoops at both ends; the round pad with its machines; the jets
    const [a, z, c, e] = COURT, g = heightAt(...SOUTH.at((a + z) / 2, (c + e) / 2)), w = (c + e) / 2;
    for (const [s0, d0, s1, d1] of [[a - 0.6, c - 0.6, z + 0.6, c - 0.6], [a - 0.6, e + 0.6, z + 0.6, e + 0.6], [a - 0.6, c - 0.6, a - 0.6, e + 0.6], [z + 0.6, c - 0.6, z + 0.6, e + 0.6]]) { const p = SOUTH.at(s0, d0), q = SOUTH.at(s1, d1); for (const h of [1.3, 2.6, 3.9]) rod(p, g + h, q, g + h, 0.05, 0xe3e6e6); walk([p, q], 3.4, 0, (x, y) => rod([x, y], g, [x, y], g + 4, 0.07, 0xe9ebea)); }
    for (const [s, o] of [[a + 0.4, 1], [z - 0.4, -1]]) { rod(SOUTH.at(s, w), g, SOUTH.at(s + o * 0.9, w), g + 3, 0.13, 0x2f5f9e); block(SOUTH, s + o * 1.1, w, 0.1, 1.8, g + 2.7, g + 3.8, WHITE, 0xffffff, { bright: true }); if (here(SOUTH.at(s, w))) turn(...SOUTH.at(s + o * 1.5, w), [[g + 2.9, 0.3], [g + 2.98, 0.3]], 0xe0662c); }
    for (const s of [a + 5, z - 5]) lamp(SOUTH.at(s, c - 1.4), 8); for (let k = 0; k < 8; k++) { const p = SOUTH.at(a + 2 + hash(k, 999) * 24, c + 2 + hash(k, 1000) * 11); if (here(p)) person(...p, 31100 + k); }
    for (let k = 0; k < 6; k++) { const q = (k / 6) * 6.283, p = SOUTH.at(GREEN[0] + Math.cos(q) * 4.6, GREEN[1] + Math.sin(q) * 4.6), h = heightAt(...p); if (!here(p)) continue; box(...p, [Math.cos(q), Math.sin(q)], 1.5, 0.4, h, h + 0.6, flat({ wc: 0x2d3238, rc: 0x4b5258 })); rod(p, h, [p[0] + 0.5, p[1]], h + 1.7, 0.09, 0xf0b92c); }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const p = SOUTH.at(125 + i * 2.8, 29.4 + j * 2.4), h = heightAt(...p); if (here(p)) add({ k: "limb", from: [...p, h], to: [...p, h + 0.7 + hash(i, j, 1001) * 1.3], r0: 0.09, r1: 0.17, c: 0xeefafc, airy: true, dark: true }); }
    for (let k = 0; k < 9; k++) { const p = SOUTH.at(JETS[0] + 1 + hash(k, 1002) * 29, JETS[2] + 1 + hash(k, 1003) * 10); if (here(p)) person(...p, 31200 + k); }
  }
  if (here([-4676, -6243.6])) { const g = heightAt(-4676, -6243.6); box(-4676, -6243.6, NORTH.u, 9.4, 12.6, g - 0.6, g + 3.4, { wc: 0xe3d6c0, rc: 0xa08c78, roof: Roof.FLAT }); box(-4676, -6251, NORTH.u, 9.4, 2.4, g + 2.6, g + 2.8, flat({ wc: WHITE, rc: 0xd9c6a4 })); }
  {   // lavatories under white slats in the north, a round-cornered white hut in the south, a kiosk by the wood
    const g = heightAt(...NORTH.at(398, 35.8)); block(NORTH, 398, 35.8, 7, 5, g - 0.3, g + 2.8, 0x8f8b82, 0xd9d2c0); for (let s = 394.4; s < 402; s += 0.75) block(NORTH, s, 35.8, 0.3, 6.2, g + 2.8, g + 3.1, 0xe3dfd4, 0xffffff, { airy: true });
    const q = heightAt(...SOUTH.at(218, 32)); block(SOUTH, 218, 32, 6, 7, q - 0.3, q + 3, 0xf0ede6, 0xfafaf6, { roof: Roof.FLAT }); block(SOUTH, 218, 32, 3.4, 4.6, q + 3, q + 3.3, 0x9aa3a6, 0xaab2b2);
    if (here([-4791.4, -6658.6])) { const [x, y] = [-4791.4, -6658.6], h = heightAt(x, y); box(x, y, [0.52, -0.854], 17, 10.4, h - 1, h + 4, flat({ wall: Wall.GLASS, wc: 0xd9d2c4, rc: 0xe3dcc6, roof: Roof.METAL })); box(x + 6.4, y + 1.6, [0.52, -0.854], 9, 3, h + 2.7, h + 2.9, flat({ wc: WHITE, rc: 0xf6f4ee })); }
  }
  if (here([-4775, -6245], 40)) {   // the restaurants: two white wings with a court between them, towers at the corners, sails over the terrace
    const g = heightAt(-4775, -6245), t = g + 5, wing = (a: number, z: number, c: number, e: number, top: number, rc = 0xefe7d6) => block(HALL, (a + z) / 2, (c + e) / 2, z - a, e - c, g - 1, top, 0xf0ebe0, rc, { wall: Wall.GLASS, floor: 5, roof: Roof.METAL });
    wing(0, 63, 0, 9, t); wing(4, 60, 15, 26.4, t); wing(0, 6, 9, 15, t); wing(58, 63.4, 9, 15, t); block(HALL, 32, 12, 52, 6, g - 1, g + 0.4, 0x8f8b84, 0x9a978f); for (let k = 0; k < 9; k++) block(HALL, 43 + k * 1.5, 12, 0.3, 5.6, t - 0.5, t - 0.2, 0xe3dcc6, 0xf6f1e4, { airy: true });
    for (const [a, c, l, w] of [[3.6, 22.6, 6, 6.4], [59, 27.4, 7.4, 9]]) { block(HALL, a, c, l, w, g - 1, t + 2.4, 0xefe9dc, 0xa9a59c, { roof: Roof.FLAT }); }
    for (const [a, z, n, c] of [[-4.6, 18, 4, 0xf0e6cf], [21, 41, 3, 0xd8423a], [43, 67, 4, 0xd9c6a4]]) for (let k = 0; k < n; k++) { const l = (z - a) / n; block(HALL, a + (k + 0.5) * l, -3.2, l - 0.1, 6.2, g + 3, g + 3.2, c, c, { roof: Roof.HIP, slope: 0.5 }); for (const e of [-6, -0.6]) rod(HALL.at(a + k * l + 0.3, e), g, HALL.at(a + k * l + 0.3, e), g + 3, 0.1, DARK); }
    for (let k = 0; k < 44; k++) { const p = HALL.at(-3 + hash(k, 1004) * 70, -19 + hash(k, 1005) * 11); if (!clear(...p, 1.2) || classAt(...p) === C.WATER || classAt(...p) === C.RIM) continue; const h = heightAt(...p); if (classAt(...p) === C.LAWN && hash(k, 1006) < 0.6) tree(...p, 0.8 + hash(k, 1007) * 0.9, "leaf", k); else { box(...p, HALL.u, 0.9, 0.9, h, h + 0.72, flat({ wc: 0x6e4a3a, rc: 0xf4f1ea, airy: true })); for (const o of [-0.9, 0.9]) box(p[0] + HALL.u[0] * o, p[1] + HALL.u[1] * o, HALL.u, 0.5, 0.5, h, h + 0.45, flat({ wc: 0x8a6a50, rc: 0xe9e2d2, airy: true })); } }
    for (let k = 0; k < 15; k++) if (hash(k, 1008) < 0.7) car(...HALL.at(5 + k * 4.2, k % 2 ? 31 : 38), HALL.n, 1008 + k); for (let s = 2; s < 66; s += 3.2) tree(...HALL.at(s, 42), 1 + hash(s, 1009) * 0.5, "leaf", Math.round(s)); for (const [a, c, z, e] of [[-6, -20, -6, 40], [70.4, -20, 70.4, 40]]) every(c, e, 6, (d, l) => block(HALL, (a + z) / 2, d, 0.3, l, g - 0.6, g + 1.5, 0xe3dfd6, 0xf4f1ea));
  }

  // ---- green ------------------------------------------------------------------------------------------------------------------
  for (const [k, [x, y, r]] of TREES.entries()) if (clear(x, y, 0.8)) tree(x, y, r, "leaf", k * 17);
  for (let j = 0; j < 26; j++) for (let i = 0; i < 60; i++) { const k = j * 61 + i, x = -4886 + i * 3.9 + (hash(k, 1010) - 0.5) * 3, y = -6660 + j * 3.9 + (hash(k, 1011) - 0.5) * 3; if (!here([x, y]) || !inSouth(x, y)) continue; const c = classAt(x, y); if (c === C.LAWN && inside(WOOD, x, y)) { if (clear(x, y, 1) && hash(k, 1012) < 0.86) tree(x, y, 2 + hash(k, 1013) * 1.7, "leaf", k); } else if (c === C.LAWN && y < -6545 && clear(x, y, 1.2) && hash(k, 1012) < 0.09) tree(x, y, 1.5 + hash(k, 1013) * 1.4, hash(k, 1014) < 0.2 ? "pine" : "leaf", k); }
  for (let k = 0; k < 40; k++) { const p: P = [-4798 + hash(k, 1015) * 440, -6372 + hash(k, 1016) * 150]; if (inNorth(...p) && classAt(...p) === C.LAWN && clear(...p, 1.6) && NORTH.sd(...p)[1] > 42) tree(...p, k % 4 ? 0.8 + hash(k, 1017) * 0.4 : 1.6 + hash(k, 1017), k % 4 ? "bush" : "leaf", 700 + k); }
  for (let k = 0; k < 26; k++) { const p: P = [-4452 + hash(k, 1018) * 100, -6362 + hash(k, 1019) * 44]; if (inNorth(...p) && classAt(...p) === C.LAWN && clear(...p, 1.4) && here(p)) add({ k: "palm", x: p[0], y: p[1], b: heightAt(...p), h: 4.4 + hash(k, 1020) * 3, r: 2.2, seed: k }); }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const p = SOUTH.at(476 + i * 3.4 + j * 0.4, 25 + j * 3.6); if (classAt(...p) === C.LAWN && clear(...p, 0.8)) tree(...p, 0.9, "pine", i * 9 + j); }
  // reeds stand in the water, taller than a man
  for (let y = Math.max(GY + 6, -6500); y < Math.min(GY + TH - 6, -5900); y += 1) for (let x = Math.max(GX + 6, -5640); x < Math.min(GX + TW - 6, -4340); x += 1) {
    if (classAt(x, y) !== C.REEDS) continue;
    const k = Math.round(x) * 7919 + Math.round(y), tall = x > -5015, px = x + hash(k, 1021), py = y + hash(k, 1022); if (hash(k, 1023) > (tall ? 0.62 : 0.3) || classAt(px, py) !== C.REEDS) continue;
    const g = heightAt(px, py), a = hash(k, 1024) * 6.283, h = 1.1 + hash(k, 1025) * 1.1, dry = noise(x / 17, y / 13, 1026) > 0.7;
    add({ k: "limb", from: [px, py, g], to: [px + Math.cos(a) * 0.4, py + Math.sin(a) * 0.4, g + h], r0: 0.16, r1: 0.07, c: pick(dry ? [0xb9a566, 0xa3924f, 0xc9b67a, 0x8f8a48] : [0x6f9a3c, 0x82ab46, 0x568030, 0x94b254], hash(k, 1027)), airy: true, dark: true });
  }

  // ---- the weir, the rough banks, anglers ---------------------------------------------------------------------------------------
  walk(WEIR, 2, 1, (x, y, dx, dy, s) => { if (GAPS.some(([a, z]) => s > a && s < z) || !here([x, y])) return; box(x, y, [dx, dy], 2.04, 1.1, -0.4, 1.25, flat({ wc: STONE, rc: hash(Math.round(s), 1028) < 0.2 ? 0xc9c2b2 : PALE })); });
  for (const [b, l] of [[NW, 97], [SW, 133]] as [Bank, number][]) {
    every(0, l, 6, (s, w, k) => { block(b, s, 1.3, w + 0.04, 2.6, -0.5, 1.75, STONE, 0xddd5c4); if (b !== NW || s < 92) { block(b, s, 8.9, w + 0.04, 0.55, 1.2, 2.75, [0xc9c2b2, 0xb9cbd6, 0xd9b8a8, 0xc9c2b2, 0xb8c9a8][k % 5], 0xddd6c8); block(b, s, 17.7, w + 0.04, 0.55, 2, 3.6, STONE, 0xddd6c8); } });
    for (let k = 0; k < l * 1.4; k++) { const p = b.at(hash(k, 1029) * l, 9.8 + hash(k, 1030) * 7); if (here(p) && clear(...p, 0.5)) { if (hash(k, 1031) < 0.5) tree(...p, 0.5 + hash(k, 1032) * 0.8, "bush", k); else { const g = heightAt(...p), r = 0.25 + hash(k, 1033) * 0.4; turn(...p, [[g - 0.1, r], [g + r, r * 0.5]], pick([0xcfc6b4, 0xb9ae9a, 0xe3dccd], hash(k, 1034))); } } }
  }
  for (const [k, [b, s, d]] of ([[SW, 62, 4.6], [SW, 56, 4.4], [SW, 50, 4.8], [SW, 98, 4.4], [NW, 60, 4.6]] as [Bank, number, number][]).entries()) car(...b.at(s, d), b.u, 1040 + k);
  for (const [k, [x, y]] of ([[-4992, -6516], [-4968, -6524], [-5012, -6502], [-4938, -6528], [-5046, -6496], [-4926, -6508]] as P[]).entries()) if (clear(x, y, 2)) car(x, y, [Math.cos(k * 1.3), Math.sin(k * 1.3)], 1050 + k);
  const angler = (b: Bank, s: number, d: number, k: number) => { const p = b.at(s, d); if (!here(p)) return; const g = heightAt(...p) + 0.18, u = b.n; standing(p, g, k); rod(p, g + 1.1, [p[0] - u[0] * 2.8, p[1] - u[1] * 2.8], g + 2.6, 0.04, 0x2d3238); box(p[0] + b.u[0], p[1] + b.u[1], b.u, 0.5, 0.35, g, g + 0.35, flat({ wc: 0x2f6fae, rc: 0xf4f4f0, airy: true })); };
  for (const [k, s] of [92, 101, 187, 204, 268, 341, 422, 431, 463].entries()) angler(NORTH, s, 1, 32000 + k); for (const [k, s] of [18, 27, 84, 112, 176, 262, 270, 351, 392].entries()) angler(SOUTH, s, -1.6, 32100 + k); for (const [k, s] of [40, 74, 82].entries()) angler(SW, s, 1, 32200 + k);

  // ---- the bridges --------------------------------------------------------------------------------------------------------------
  for (let t = 0.06; t < 1; t += 0.2) { lamp(roadway(-5, t), 9, DECK); lamp(old(4.2, t + 0.1), 6, DECK); } for (let k = 0; k < 8; k++) { const t = 0.05 + k * 0.128; lamp([-4820.6 - 51 * t, -6268 - 270 * t], 9); lamp([-4854 - 52.6 * t, -6258 - 284 * t], 9); }
  for (let t = 0.01; t < 1; t += 0.018) { const p = roadway(3.3, t); if (here(p)) turn(...p, [[DECK, 0.16], [DECK + 0.9, 0.09]], 0xf08a2c); }   // the posts that keep cars off the cycle path
  for (let k = 0; k < 20; k++) { const p = k < 11 ? old(-3.6 + hash(k, 1035) * 6.6, hash(k, 1036)) : roadway(6.9 + hash(k, 1035) * 1, hash(k, 1036)); if (here(p)) standing(p, DECK, 32300 + k); }
  // railings on the platform and where the park's walk meets the water; seats of white stone; the box of switches
  for (const l of [[[-4338.6, -6400], [-4336.6, -6409], [-4340.6, -6432.4], [-4354.4, -6437], [-4356.4, -6441.4], [-4344, -6459]], APRON.toReversed()] as P[][]) l.slice(1).forEach((q, i) => { const p = l[i], n = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / n, (q[1] - p[1]) / n], m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], g = heightAt(m[0] - u[1] * 2.4, m[1] + u[0] * 2.4); if (!here(p, 12)) return; box(m[0] + u[1] * 0.45, m[1] - u[0] * 0.45, u, n + 1.6, 1.7, -0.4, g + 0.25, flat({ wc: 0xb9b2a4, rc: 0xddd6c8 })); box(...m, u, n, 0.14, g + 1.05, g + 1.17, flat({ wc: 0xe3e6e6, rc: 0xf6f6f2, airy: true })); walk([p, q], 0.7, 0.3, (x, y) => rod([x, y], g + 0.2, [x, y], g + 1.1, 0.045, 0xe3e6e6)); });
  for (const [x, y] of [[-4343, -6449], [-4346, -6444.6], [-4343, -6439.6]] as P[]) { const g = heightAt(x, y); if (here([x, y])) box(x, y, V, 2.2, 1, g, g + 0.55, flat({ wc: 0xd9d8d2, rc: 0xffffff })); } for (const [x, y] of [[-4349, -6446], [-4341.6, -6453.4]] as P[]) tree(x, y, 1.9, "leaf", Math.round(-x));
  if (here([-4330, -6456])) { const g = heightAt(-4330, -6456); box(-4330, -6456, E, 3.4, 4.2, g - 0.4, g + 2.1, { wc: 0xe9e3d6, rc: 0xf4f1ea }); }

  // walkers and riders
  for (const [b, long, d0, d1] of [[NORTH, 488, 21.6, 28.6], [SOUTH, 455, 18.4, 25]] as [Bank, number, number, number][]) for (let s = 3; s < long; s += 5) { const k = Math.round(s * 3) + (b === NORTH ? 0 : 5000); if (hash(k, 1037) < 0.5) { const p = b.at(s + hash(k, 1038) * 4, d0 + hash(k, 1039) * (d1 - d0)); if (here(p) && classAt(...p) === C.BASALT && clear(...p, 0.5)) person(...p, 33000 + k); } }
  for (let s = 30; s < 480; s += 23) { const p = NORTH.at(s + hash(s, 1040) * 12, along(CYCLE, s)), g = heightAt(...p); if (here(p)) { box(...p, NORTH.u, 1.6, 0.12, g + 0.25, g + 0.8, flat({ wc: 0x2d3238, rc: 0x2d3238, airy: true })); person(...p, 34000 + Math.round(s)); } }
  for (let k = 0; k < 30; k++) { const p: P = [-4800 + hash(k, 1041) * 400, -6350 + hash(k, 1042) * 120]; if (inNorth(...p) && classAt(...p) === C.LAWN && clear(...p, 0.7)) person(...p, 34500 + k); }

  /** Someone standing on something the terrain knows nothing of. */
  function standing([x, y]: P, g: number, k: number) {
    turn(x, y, [[g, 0.2], [g + 0.8, 0.22]], pick([0x2d3a4f, 0x4a5a78, 0x3a3230, 0xd9cbb0], hash(k, 46)), Tex.PLAIN); turn(x, y, [[g + 0.8, 0.28], [g + 1.4, 0.24]], pick([0xf4f2ea, 0xd9482f, 0x2f7fb0, 0xf0c33c, 0x4f9a6a, 0xe58fa8, 0x3a4350], hash(k, 47)), Tex.PLAIN); turn(x, y, [[g + 1.4, 0.18], [g + 1.75, 0.16]], 0x5a3f2e, Tex.PLAIN);
  }
}
