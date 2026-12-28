// Sherwood Exclusive Lara (the former Sherwood Breezes): a curved ten-storey slab with a round crowned tower and a square one, the yellow-towered
// aquapark at the road, the chain of pools stepping down under a raised swimming deck, the white theatre, the turreted kids' castle and the white
// pavilions on the beach. Layout read off satellite images of 2026; looks from the hotel's and booking sites' photographs (mostly undated).
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf1efe9, CREAM = 0xe6dcc8, TRAVERTINE = 0xc9ab86, SAGE = 0xb6c5ae, TEAL = 0x8fbab4, SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53];
/** The curved slab: its balconies look into the round court, towards the sea. */
const INNER: P[] = [[15270, 5194], [15282, 5196], [15294, 5195.4], [15303, 5193], [15310, 5189], [15318, 5182.5], [15325.2, 5175]];
const OUTER: P[] = [[15335, 5185], [15325, 5193], [15316, 5200], [15306, 5206], [15295, 5210], [15283, 5211], [15272, 5208]];
const WEST: P[] = ccw([[15230.6, 5177.8], [15258.3, 5137.4], [15273.6, 5147.9], [15261, 5166.2], [15251, 5168.3], [15240.1, 5184.3]]);
const FRONT: P[] = ccw([[15264.7, 5223.6], [15271.7, 5213.5], [15230.7, 5185.3], [15223.8, 5195.4]]);
const ROUND: P = [15261.3, 5192.3], PLAZA: P = [15300, 5166], THEATRE: P = [15412.4, 5111.4], CASTLE: P[] = ccw([[15410, 5008.3], [15422.7, 4989.4], [15402.8, 4976.2], [15390.3, 4995.1]]);
// ---- water
const WAVY = curve([[15278.8, 5164.4], [15282, 5162], [15286, 5158.8], [15283.4, 5155], [15289, 5153.6], [15288.4, 5149.4], [15294, 5151.8], [15297.8, 5149.6], [15297, 5146.6], [15302.6, 5148], [15307, 5152.6], [15311, 5149.6], [15306, 5144], [15301, 5142.6], [15295.6, 5138.6], [15290, 5143], [15283.5, 5146], [15279.5, 5152], [15278, 5158.5]], 3);
const SQUARE: P[] = [[15294.6, 5135.2], [15306.4, 5142], [15312.4, 5138.6], [15308.4, 5129], [15301.4, 5125.4]];
const UPPER = curve([[15319.5, 5103.5], [15325.5, 5105.2], [15332, 5107.6], [15341.5, 5115.2], [15346.8, 5115.6], [15350.2, 5108.6], [15345, 5104], [15340, 5100], [15334, 5096.5], [15330, 5092.8], [15325, 5093.5], [15319.5, 5097.5]], 3);
const LOWER = curve([[15349.6, 5103.4], [15355, 5106], [15359.4, 5103.6], [15361, 5099.6], [15366.4, 5097], [15369.6, 5092.4], [15369.8, 5086.6], [15366.4, 5081.4], [15362.4, 5081.6], [15359, 5087.2], [15354.8, 5089.4], [15351.4, 5086.6], [15349.6, 5080], [15345.4, 5080.2], [15341.4, 5082], [15337.6, 5079.8], [15333.4, 5082.8], [15333.6, 5087], [15338, 5089.6], [15343.4, 5094], [15345.8, 5099]], 3);
const FAN = curve([[15410.6, 5063], [15420, 5064.4], [15430.6, 5066.8], [15436, 5061], [15439, 5056.6], [15431, 5051.4], [15420, 5049.6], [15409.2, 5050], [15409.8, 5056]], 3);
const KIDS = curve([[15364.5, 5055], [15369.5, 5053.6], [15375.5, 5055.6], [15375, 5050.5], [15372.2, 5049], [15370.4, 5045.4], [15364, 5047.8], [15363.2, 5050.4]], 4);
const LAGOON = curve([[15222, 5255.6], [15223.5, 5268.5], [15233, 5270.5], [15242, 5272.5], [15248, 5275.5], [15257, 5267], [15250, 5263], [15244.5, 5260], [15245, 5256.4], [15252, 5254], [15255.4, 5248.5], [15252, 5242.6], [15243, 5241.2], [15236, 5243.4], [15235, 5249], [15240, 5254.4], [15238, 5256.4], [15230, 5257]], 3);
const TRIANGLE: P[] = [[15207, 5247.4], [15212.6, 5252.6], [15218, 5247], [15217, 5243.2], [15212.8, 5241.4]];
const SPLASH = curve([[15196.8, 5227], [15201, 5231.6], [15206, 5230.8], [15212, 5227], [15217, 5218.6], [15214, 5213.4], [15208, 5211], [15202.6, 5214], [15198, 5220.6]], 4);
// ---- where the parasols stand, as they are read off the satellite picture
const POOLS = plan(15275, 5165, 12), FANS = plan(15370, 5145, 10), KIDDY = plan(15330, 5070, 10), AQUA = plan(15170, 5330, 10);
const SUN = [...POOLS.line(920, 560, 940, 580, 955, 610, 970, 636, 1005, 682, 1030, 694, 1048, 712, 1062, 736, 1085, 752, 1102, 772, 1122, 792, 1142, 812, 1162, 832, 1188, 882, 1196, 906, 1196, 932, 962, 946, 988, 964, 958, 978, 1166, 1022, 1150, 1048, 560, 872, 598, 906, 628, 952, 646, 978, 642, 1004, 678, 1042, 716, 1078, 150, 318, 172, 334, 196, 352, 214, 370, 232, 392, 252, 430, 262, 138),
  ...FANS.line(370, 815, 364, 840, 362, 862, 360, 886, 350, 910, 425, 986, 445, 1000, 470, 1006, 495, 1005, 517, 1000, 732, 872, 736, 894, 682, 790),
  ...KIDDY.line(332, 112, 304, 150, 294, 194, 405, 310, 445, 325, 470, 316, 545, 224, 562, 204),
  ...AQUA.line(355, 718, 377, 708, 425, 712, 356, 746, 390, 912, 372, 930, 386, 946, 410, 940, 408, 966, 426, 956, 432, 986, 447, 976, 452, 1004, 482, 1066, 496, 1086, 532, 1062, 736, 916, 757, 915, 778, 912, 800, 906, 915, 686, 920, 712, 892, 772, 772, 692, 795, 702, 840, 692)];
/** The deck over the bar, with the long pool that spills into the lagoon. */
const DECK: P[] = ccw([[15316.7, 5140], [15328, 5140.4], [15335, 5136], [15345, 5127], [15348, 5121.6], [15342, 5116], [15331, 5107.6], [15325, 5105.2], [15319, 5105.4], [15312.6, 5118], [15310.8, 5126], [15312.4, 5133]]);
const ON_DECK = POOLS.line(470, 382, 466, 408, 480, 432, 505, 355, 466, 516, 476, 546, 524, 548, 546, 572, 582, 616, 522, 660, 560, 668, 616, 686, 528, 708, 582, 704, 695, 318, 732, 398, 752, 428, 770, 396, 815, 455, 826, 478, 832, 500);
/** White canvas pavilions in two blocks, and the little curtained cabins south-west of them. */
const AWNINGS: P[] = [...[0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map((j): P => [15416 + i * 6.65 + j * 4.2, 4960 + i * 4 - j * 6.35])), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => [0, 1, 2, 3].filter(j => i < 5 || j > 0).map((j): P => [15448.8 + i * 6.5 + j * 4, 4979.3 + i * 4.05 - j * 6.35]))];
const CABANAS: P[] = [[15395.5, 4946], [15403.5, 4951], [15411.2, 4955.5], [15403, 4943.2], [15410.8, 4948.2], [15401.5, 4935.5], [15409.5, 4941], [15418, 4944], [15410, 4932], [15417.5, 4936.5], [15410, 4924], [15417.5, 4928], [15424.8, 4932.5]];
const PLATFORM: P[] = ccw([[15479.2, 4887.7], [15498.5, 4899], [15507, 4888.5], [15487.4, 4875.4]]), JETTY: P[] = ccw([[15461.8, 4938.6], [15465.8, 4941.4], [15495, 4898.8], [15491, 4896]]);
/** The path through the garden, from the court by the pools to the beach. */
const PATH: P[] = [[15318, 5152], [15333, 5143], [15347, 5133], [15355, 5122], [15366, 5112], [15379, 5092], [15395, 5082], [15406, 5074], [15404, 5058], [15397, 5031], [15405, 5016], [15419, 5007], [15432, 4991], [15441.5, 4977]];
/** How far a point is from the line of dark conifers behind the south-west wall. */
const conifers = (x: number, y: number) => Math.min(...[[15235, 5175, 15296, 5080], [15296, 5080, 15368, 4969]].map(([ax, ay, bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t); }));

export const sherwood: Resort = {
  name: "Sherwood Exclusive Lara", zone: ZONES.sherwood,
  pools: [
    { p: WAVY }, { p: SQUARE }, { p: UPPER }, { p: LOWER }, { p: FAN }, { p: KIDS, c: C.AZURE, rim: 1 },
    { p: LAGOON }, { p: TRIANGLE }, { p: SPLASH, c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [15352.3, 5023], u: [0.575, -0.818], l: 30, w: 14, round: C.LAWN, inner: C.CLAY },
    { kind: "basket", at: [15367.2, 5001], u: [0.5, -0.866], l: 19, w: 12, round: C.CLAY, inner: C.CLAY },
    { kind: "football", at: [15376, 4987.6], u: [0.58, -0.815], l: 15, w: 12, round: C.LAWN },
    { kind: "volley", at: [15483.5, 5004.5], u: ALONG, l: 17, w: 9 },
  ],
  lots: [{ l: [[15194, 5214], [15215, 5183]] }, { l: [[15247, 5291], [15270, 5268]], full: 0.6 }, { l: [[15257, 5300], [15279, 5278]], full: 0.55 }],
  edges: [
    { l: [[15181, 5244], [15204, 5266], [15237, 5303], [15247, 5313]], kind: "wall", h: 2, c: 0xf2efe8 }, { l: [[15185, 5245], [15204, 5263], [15236, 5299]], kind: "hedge", h: 1.6 },
    { l: [[15205, 5188], [15214, 5175], [15260, 5111], [15312, 5038], [15375, 4951]], kind: "wall", h: 1.8, c: 0xe9e4da },
    { l: [[15390, 4951.5], [15445, 4989], [15447, 4992.5], [15473, 5011.5]], kind: "wall", h: 0.9, c: 0xd9cdb8 }, { l: [[15389, 4953], [15444, 4990.5], [15446, 4994], [15471, 5012.5]], kind: "hedge", h: 1.3 },
    { l: [[15446, 5074], [15470, 5039], [15490, 5018]], kind: "hedge", h: 2.2, w: 1.8 },
  ],
  piers: [{ p: PLATFORM, rail: true }, { p: JETTY }],
  lamps: [PATH, [[15284, 5260], [15268, 5244], [15260, 5232]], [[15325, 5065], [15345, 5040], [15352, 5035]]],
  palmRows: [
    [[15219, 5207], [15240, 5224]], [[15224, 5214], [15246, 5231]], [[15285, 5254], [15292, 5243], [15287, 5232]], [[15184, 5251], [15199, 5266]],
    [[15372, 5104], [15378, 5080], [15388, 5066]], [[15330, 5070], [15352, 5064]], [[15400, 5040], [15412, 5026], [15428, 5012], [15442, 4996]], [[15448, 5070], [15468, 5042]],
  ],
  tree: (x, y, r, k) => (conifers(x, y) < 7 || (x > 15440 && y < 4935) || (x > 15232 && x < 15262 && y > 5288 && y < 5314) ? null : y > 5200 ? "palm" : y < 5075 && k > 0.78 ? null : k < 0.3 && r < 3 ? "palm" : k < 0.62 ? "leaf" : "pine"),

  ground({ paint, way, ring }) {
    // the aquapark's brick-pink paving with its grid of darker joints
    const park: P[] = ccw([[15198, 5262], [15213, 5276], [15236, 5300], [15248, 5291], [15264, 5270], [15266, 5250], [15258, 5236], [15242, 5222], [15222, 5206], [15210, 5200], [15194, 5218], [15204, 5238]]);
    paint(park, C.TERRACE);
    for (let k = -3; k < 8; k++) { way([[15196 + k * 4.6, 5232 - k * 4.6], [15228 + k * 4.6, 5268 - k * 4.6]].map(([x, y]): P => [x, y]), 0.3, C.KORDON); way([[15212 + k * 6, 5200 + k * 6], [15192 + k * 6, 5222 + k * 6]], 0.3, C.KORDON); }
    paint(curve([[15196, 5258], [15208, 5270], [15212, 5262], [15201, 5250]], 4), C.LAWN);
    // the drive in from the side road, the loop before the door, the car park under its roofs
    paint(ccw([[15240, 5300], [15250, 5316], [15262, 5304], [15292, 5272], [15298, 5262], [15290, 5250], [15296, 5236], [15284, 5222], [15272, 5214], [15258, 5226], [15260, 5240], [15268, 5250], [15266, 5268]]), C.PAVERS);
    way([[15288, 5254], [15274, 5247], [15264, 5236], [15264, 5228], [15272, 5222], [15281, 5226], [15288, 5238], [15289, 5250], [15296, 5262]], 6, C.TARMAC);
    paint(arc([15276, 5236], 7.5, 0, 345, 22), C.LAWN); ring(arc([15276, 5236], 7.8, 0, 345, 22), 0.6, C.RIM); paint(arc([15276, 5236], 3, 0, 345, 14), C.BEDS);
    paint(ccw([[15242, 5286], [15257, 5305], [15283, 5281], [15268, 5262]]), C.PARKING);
    // under the front building's terrace
    paint(ccw([[15223, 5200], [15230, 5212], [15260, 5234], [15266, 5224], [15230, 5193]]), C.KORDON);
    // the round court with its sun of joints and the planter in the middle
    paint(arc(PLAZA, 18, 0, 350, 36), C.PLAZA); const hub: P = [15300, 5161.4];
    for (let k = 0; k < 16; k++) { const a = k * 0.3927; way([[hub[0] + Math.cos(a) * 3, hub[1] + Math.sin(a) * 3], [hub[0] + Math.cos(a) * 14, hub[1] + Math.sin(a) * 14]], 0.4, C.PAVERS); }
    paint(arc(hub, 3.2, 0, 345, 18), C.RIM); paint(arc(hub, 2.3, 0, 345, 14), C.BEDS);
    // pale terraces round the chain of pools
    paint(ccw([[15272, 5176], [15282, 5170], [15292, 5158], [15306, 5156], [15316, 5148], [15314, 5134], [15304, 5120], [15292, 5122], [15278, 5142], [15270, 5162]]), C.KORDON);
    paint(ccw([[15306, 5142], [15322, 5148], [15338, 5140], [15354, 5124], [15352, 5110], [15366, 5108], [15376, 5094], [15375, 5080], [15368, 5070], [15352, 5070], [15336, 5070], [15326, 5080], [15314, 5094], [15311, 5104], [15306, 5112], [15310, 5120]]), C.KORDON);
    for (const p of [UPPER, LOWER]) ring(p, 3.2, C.PLAZA);
    paint(curve([[15331, 5096], [15336, 5094], [15341, 5096], [15346, 5101], [15342, 5103], [15336, 5098]], 4), C.LAWN);
    paint(curve([[15405, 5068], [15424, 5071], [15441, 5062], [15444, 5052], [15430, 5044], [15408, 5044], [15404, 5054]], 4), C.KORDON);
    paint(curve([[15358, 5052], [15364, 5062], [15376, 5061], [15386, 5052], [15382, 5042], [15372, 5039], [15362, 5042]], 4), C.KORDON); ring(KIDS, 1.4, C.SLATE);
    paint(curve([[15374, 5060], [15377, 5069], [15385, 5070], [15389, 5063], [15384, 5058]], 4), C.OCHRE);
    paint(ccw([[15346, 5060], [15351, 5062], [15361, 5045], [15356, 5042]]), C.PITCH);
    // the garden path, side walks, the theatre's apron, the long lawn
    paint(ccw([[15283, 5128], [15298, 5120], [15311, 5104], [15326, 5080], [15346, 5068], [15358, 5058], [15352, 5040], [15340, 5034], [15310, 5076], [15292, 5108]]), C.LAWN);
    way(PATH, 3.4, C.PLAZA); way([[15406, 5074], [15430, 5045], [15446, 5030], [15462, 5016]], 2.4, C.PLAZA); way([[15366, 5112], [15380, 5130], [15390, 5142]], 2, C.PLAZA); way([[15379, 5092], [15384, 5072], [15380, 5064], [15384, 5058], [15396, 5054]], 2, C.KORDON); way([[15352, 5070], [15366, 5042], [15372, 5036], [15397, 5031]], 2.2, C.KORDON); way([[15282, 5124], [15322, 5066], [15340, 5040]], 1.8, C.BRICKS);
    paint(arc(THEATRE, 26, 100, 312, 30).concat([THEATRE]), C.PLAZA);
    paint(ccw([[15341, 5139], [15352, 5150], [15376, 5148], [15378, 5136], [15362, 5132]]), C.KORDON);
    paint(ccw([[15386, 5004], [15400, 5024], [15404, 5020], [15412, 5010], [15424, 4990], [15404, 4974], [15388, 4994]]), C.KORDON);
    // boards from the garden gate over the sand to the pier
    way([[15441.5, 4977], [15464, 4940]], 2.8, C.BOARDS);
  },

  shapes(s) {
    const { add, prism, turn, box, rod, block, canopy, table, board, heightAt, seats, slide, bend, shade, lounger, footbridge, plant, fountain, flags, playground, crowd, plain, cabin, floor, palm, tree, on, rooms } = s;
    const g = heightAt(15285, 5190), H = g + 33, hotel = { wall: Wall.RIBBON, wc: WHITE, rc: CREAM, floor: 3.2 }, green = { wall: Wall.CURTAIN, wc: 0x3d716e, rc: SAGE, floor: 0 }, stone = { wall: Wall.STONE, wc: TRAVERTINE, rc: CREAM, floor: 3 };
    /** A band on a face of a tower: from `t0` to `t1` along it, standing `d` metres out. */
    const band = (a: P, b: P, t0: number, t1: number, d: number, top: number, o: typeof green | typeof stone) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t: number, e: number): P => [a[0] + u[0] * l * t + u[1] * e, a[1] + u[1] * l * t - u[0] * e]; prism(ccw([q(t0, -0.3), q(t0, d), q(t1, d), q(t1, -0.3)]), g - 1, top, o); };
    // ---- the curved slab: balconies of teal glass floor upon floor over the round court, a sage metal roof
    const slab = ccw([...INNER, ...OUTER]);
    prism(slab, g - 1, H, hotel);
    for (let f = 1; f < 10; f++) for (let i = 0; i + 1 < INNER.length; i++) { const a = INNER[i], b = INNER[i + 1], u = unit(a, b), x = (a[0] + b[0]) / 2 + u[1] * 0.6, y = (a[1] + b[1]) / 2 - u[0] * 0.6, l = Math.hypot(b[0] - a[0], b[1] - a[1]); box(x, y, u, l + 0.3, 1.5, g + f * 3.2 - 0.15, g + f * 3.2 + 0.15, plain(WHITE, 0xfaf9f6, { airy: true })); box(x + u[1] * 0.7, y - u[0] * 0.7, u, l - 0.6, 0.12, g + f * 3.2 + 0.15, g + f * 3.2 + 1.05, plain(TEAL, TEAL, { airy: true })); }
    prism(offset(slab, -1), H, H + 0.9, plain(WHITE, SAGE)); prism(offset(slab, -3.4), H + 0.9, H + 1.5, { roof: Roof.METAL, wc: WHITE, rc: SAGE });
    rooms(INNER, g + 3.2, 9, 3.2);
    // the broad end towards the road, with the porch before the door
    { const p = ccw([[15266, 5203], [15280, 5219], [15296, 5234], [15308, 5222], [15295, 5209], [15280, 5208]]); prism(p, g - 1, H + 1, { ...hotel, wall: Wall.TERRACED }); prism(offset(p, -1.5), H + 1, H + 2.4, plain(WHITE, 0xd9d4ca)); plant(p, H + 2.4, 8, 3101); }
    band([15266, 5203], [15295.8, 5234.5], 0.3, 0.56, -1, H + 4, stone);
    canopy(ccw([[15266, 5222], [15274, 5231], [15281, 5224], [15273, 5216]]), 5.4, TRAVERTINE);
    // the far end: green glass either side of a tall slab of travertine
    { const p = ccw([[15325.2, 5174.9], [15341.1, 5191.6], [15333, 5199], [15317, 5182.5]]); prism(p, g - 1, H + 1.6, hotel); band([15325.2, 5174.9], [15341.1, 5191.6], 0.04, 0.36, 0.5, H + 1.6, green); band([15325.2, 5174.9], [15341.1, 5191.6], 0.38, 0.68, 1.2, H + 3.6, stone); band([15325.2, 5174.9], [15341.1, 5191.6], 0.7, 0.96, 0.5, H + 1.6, green); prism(offset(p, 0.8), H + 1.6, H + 2.1, plain(WHITE, SAGE)); }
    // ---- the square tower on the south-west side
    prism(WEST, g - 1, H + 1, hotel); band([15258.3, 5137.4], [15273.6, 5147.9], 0.02, 0.36, 0.5, H + 1, green); band([15258.3, 5137.4], [15273.6, 5147.9], 0.38, 0.66, 1.1, H + 3.6, stone); band([15258.3, 5137.4], [15273.6, 5147.9], 0.68, 0.98, 0.5, H + 1, green);
    prism(offset(WEST, 0.7), H + 1, H + 1.5, plain(WHITE, 0xd9d4ca)); prism(ccw([[15236, 5178], [15256, 5149], [15266, 5156], [15247, 5184]]), H + 1.5, H + 2.6, { roof: Roof.METAL, wc: WHITE, rc: SAGE }); plant(WEST, H + 1.5, 10, 3102);
    for (let k = 0; k < 4; k++) box(15262 - k * 3.4, 5148 + k * 5, [0.56, -0.83], 3, 6, H + 2.6, H + 2.9, plain(0x8a6a4c, 0xb99a74, { airy: true }));
    // ---- the round tower: pale rings, a glazed top floor under a wide brim, the crown
    { const p = ccw(arc(ROUND, 9.3, 0, 345, 24)), T = H + 2.6; prism(p, g - 1, T, { ...hotel, wc: 0xdfe0de }); for (let f = 1; f <= 10; f++) prism(ccw(arc(ROUND, 9.8, 0, 345, 24)), g + f * 3.2 - 0.15, g + f * 3.2 + 0.2, plain(WHITE, WHITE, { airy: true }));
      prism(ccw(arc(ROUND, 8.4, 0, 345, 24)), T, T + 3, { ...green, floor: 0 }); prism(ccw(arc(ROUND, 10.4, 0, 345, 24)), T + 3, T + 3.7, plain(WHITE, 0xd9d4ca));
      prism(ccw(arc(ROUND, 5, 0, 330, 11)), T + 3.7, T + 6, plain(0xe9e6de, CREAM)); for (let k = 0; k < 8; k++) box(ROUND[0] + Math.cos(k * 0.785) * 4.6, ROUND[1] + Math.sin(k * 0.785) * 4.6, [Math.cos(k * 0.785), Math.sin(k * 0.785)], 2.2, 0.7, T + 3.7, T + 7.4, plain(WHITE)); prism(ccw(arc(ROUND, 2.6, 0, 320, 8)), T + 6, T + 8, plain(0xd9dcdb, 0x9aa0a4)); }
    // ---- the three-storey house before the towers, its long sage roof, the stair front of travertine, a terrace with square parasols
    block(FRONT, 10.4, WHITE, SAGE, { wall: Wall.SCHOOL, floor: 3.4, roof: Roof.HIP, slope: 0.22 });
    block(ccw([[15256.5, 5219], [15262.5, 5223.2], [15266, 5218.4], [15260, 5214]]), 11.6, TRAVERTINE, CREAM, { wall: Wall.STONE });
    { const p = ccw([[15229, 5200], [15255, 5218], [15252, 5223], [15226, 5205]]); block(p, 3.8, WHITE, CREAM, { wall: Wall.GLASS }); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) shade([15228.5 + i * 3.9 - j * 2.2, 5209 + i * 2.7 + j * 3.2], [-0.57, 0.82], "square", 0xcdb89a, 3110 + i * 2 + j);
    // ---- the low wing along the side road, red and white awnings on its terrace, the roof garden, the white arcade
    { const p = ccw([[15296, 5210], [15306, 5206], [15316, 5200], [15325, 5193], [15335, 5185], [15341.6, 5191.6], [15312, 5221], [15306, 5219]]); block(p, 11, WHITE, SAGE, { wall: Wall.SCHOOL, floor: 3.6 }); prism(ccw([[15303, 5212], [15310, 5218], [15336, 5192], [15331, 5187]]), g + 11, g + 12, { roof: Roof.METAL, wc: WHITE, rc: SAGE }); }
    for (let k = 0; k < 11; k++) box(15314.6 + k * 2.1, 5203.4 - k * 1.75, [0.7, -0.714], 1.5, 4.6, g + 13, g + 13.3, plain(k % 2 ? 0xf4f1ea : 0xc0463a, k % 2 ? 0xf8f6f0 : 0xc94f40, { airy: true }));
    canopy(rect([15300.6, 5207.6], [1, 0], 6, 8), 14, 0xf4f1ea);
    { const p = ccw([[15299.5, 5237], [15303.5, 5242], [15360, 5186], [15368, 5176], [15352, 5170], [15340, 5172], [15340, 5180], [15350, 5186]]), z = block(p, 5.4, WHITE, 0x7f9c5c, { wall: Wall.GLASS }); for (let k = 0; k < 15; k++) box(15305.5 + k * 3.3, 5236.6 - k * 3.3, [0.7, 0.71], 0.7, 1.9, z + 5.4, z + 5.8, plain(0xcfc8ba, 0xf8f6f0)); for (const q of [[15352, 5184], [15356, 5180.6], [15360, 5177.4], [15353, 5176.6], [15357, 5173.6], [15348, 5180]] as P[]) turn(...q, [[z + 5.4, 0.2], [z + 6.2, 0.2], [z + 6.3, 1.1]], 0xf4f1ea);
      prism(rect([15345.5, 5176.5], [0.71, -0.7], 8, 5), z + 5.4, z + 5.55, plain(WHITE, 0x5d9048)); }
    for (const q of thick([[15299.6, 5248.6], [15336, 5212], [15374.5, 5173.5]], 4.6, false)) { prism(q, g - 1, g + 3.6, { wall: Wall.GLASS, wc: WHITE, rc: 0xf6f4ee }); prism(offset(q, 0.3), g + 3.6, g + 3.9, plain(WHITE, 0xf8f6f0)); }
    // ---- the crescent podium under the balconies, and the two-storey restaurant with its curving white brims
    prism(ccw([[15262, 5183], [15270, 5193], [15282, 5196], [15294, 5195], [15303, 5193], [15310, 5189], [15325, 5175], [15329, 5163], [15326, 5153], [15319.5, 5153.5], [15321, 5163], [15316, 5173], [15305, 5182], [15293, 5186], [15278, 5185.5], [15270, 5178]]), g - 1, g + 4.4, { wall: Wall.GLASS, wc: WHITE, rc: CREAM });
    { const p = ccw([[15328.8, 5169.5], [15369.5, 5179.5], [15374, 5171], [15369.5, 5168.7], [15378.8, 5162.5], [15369.5, 5157], [15358.8, 5153], [15345, 5150.4], [15336.5, 5149.4], [15332.6, 5156]]); block(p, 8.6, WHITE, 0xf6f4ee, { wall: Wall.GLASS }); prism(offset(p, -2.5), g + 8.6, g + 9.2, plain(WHITE, 0xf0ede6));
      const brim: P[] = [[15332, 5150], [15340, 5146.8], [15350, 5148], [15362, 5151.6], [15372, 5157], [15380.6, 5161.6]]; for (const h of [4.2, 8.2]) for (const q of thick(brim, 3, false)) prism(q, g + h, g + h + 0.5, plain(WHITE, 0xfaf9f6, { airy: true })); }
    for (let i = 0; i < 9; i++) { table([15349 + i * 3.2, 5141.5 + (i % 3) * 1.4 + i * 0.5], 0xf8f6f0, i); if (i % 2) table([15351 + i * 2.8, 5137 + i * 0.4], 0xf8f6f0, i + 1); }
    // ---- the deck over the bar with sunbeds, south of the square tower
    { const p = ccw([[15266.5, 5136], [15282, 5142], [15297, 5130.5], [15285, 5117.5], [15274.5, 5123]]), z = block(p, 3.6, 0x8a6a4c, 0xd9cdb8, { wall: Wall.ARCHES, floor: 3.6 }) + 3.6;
      for (const [a, b] of p.map((q, i) => [q, p[(i + 1) % p.length]])) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.12, z, z + 1.1, plain(0xbfe0e2, 0xe9ebea, { airy: true }));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = 15276 + i * 5.6 - j * 0.6, y = 5125 + j * 5.4 + i * 1.6; turn(x, y, [[z, 0.1], [z + 2.2, 0.1]], 0xe9e2d4); turn(x, y, [[z + 2.1, 1.6], [z + 2.3, 1.55], [z + 2.9, 0.1]], 0xf8f6f0); for (const e of [-1.2, 1.2]) box(x + e, y - 0.3, [0.5, -0.87], 1.8, 0.7, z, z + 0.4, plain(0x6d5a48, 0x8fae9c)); } }
    // ---- the raised swimming deck: bar windows below, stone and a fall of water towards the lagoon, the long dark pool on top
    { const z = heightAt(15328, 5122), top = z + 3.7; prism(DECK, z - 1, top, { wall: Wall.GLASS, wc: 0xd9ccb4, rc: 0xe3d8c6 }); prism(offset(DECK, 0.7), top, top + 0.25, plain(CREAM, 0xe6dccb));
      for (const q of thick([[15325, 5104.6], [15332, 5107.6], [15342.6, 5115.6], [15348.4, 5121.4]], 1.6, false)) prism(q, z - 1, top + 0.2, { wall: Wall.STONE, wc: 0x9a9288, rc: 0xb9b2a8 });
      prism(ccw([[15331.6, 5107.8], [15340.8, 5115], [15341.6, 5114], [15332.4, 5106.8]]), z, top + 0.3, plain(0xbfe6ee, 0x8fd0e0, { airy: true }));
      const pool = ccw([[15318.4, 5129], [15328, 5135.6], [15341, 5115.8], [15331.4, 5109]]); prism(offset(pool, 0.7), top + 0.25, top + 0.4, plain(0xf4f1ea, 0xf8f6f0)); prism(pool, top + 0.4, top + 0.5, plain(0x2262a0, 0x2567a8)); turn(15320.4, 5134, [[top + 0.25, 1.9], [top + 0.55, 1.9]], 0x8fd0e0);
      for (const [i, q] of ON_DECK.entries()) { turn(...q, [[top, 0.09], [top + 2.2, 0.09]], 0xe9e2d4); turn(...q, [[top + 2.1, 1.35], [top + 2.3, 1.3], [top + 2.8, 0.1]], 0xf8f6f0); for (const e of [-1.1, 1.1]) box(q[0] + e * 0.55, q[1] + e * 0.83, [0.85, 0.53], 1.8, 0.65, top + 0.25, top + 0.65, plain(0x6d5a48, i % 3 ? 0xf4f1ea : 0xc97b52)); }
      for (const [a, b] of DECK.map((q, i) => [q, DECK[(i + 1) % DECK.length]])) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.12, top + 0.25, top + 1.25, plain(0xbfe0e2, 0xe9ebea, { airy: true }));
      // the glazed bridge of steps that curves down from the deck towards the court
      const way_: P[] = [[15314, 5131], [15309, 5134], [15305.6, 5138.6], [15305, 5144.4], [15307.6, 5149.6]]; let k = 0; walk(way_, 1.2, 0.6, (x, y, dx, dy) => { const h = top - 0.1 - k++ * 0.24; box(x, y, [dx, dy], 1.3, 3, h - 0.5, h, plain(CREAM, 0xe3d8c6)); for (const e of [-1.45, 1.45]) box(x - dy * e, y + dx * e, [dx, dy], 1.3, 0.12, h, h + 1, plain(0xbfe0e2, 0xe9ebea, { airy: true })); }); }
    // ---- the lagoon's arched bridge, the crescent pergola on its far shore
    footbridge([15339.6, 5098.4], [15348, 5103.8], 3, 1, 0x6a4a34, 0x4a3324);
    { const c: P = [15347, 5098], o = arc(c, 27, 235, 305, 10), i = arc(c, 23, 235, 305, 10), z = heightAt(15347, 5074); for (let k = 0; k < 10; k++) { prism(ccw([o[k], o[k + 1], i[k + 1], i[k]]), z + 3, z + 3.3, plain(0xd3b894, k % 2 ? 0xdcc4a0 : 0xcfb28c, { airy: true })); rod(o[k], z, o[k], z + 3.1, 0.14, 0x8a6a4c); if (k % 2) rod(i[k], z, i[k], z + 3.1, 0.14, 0x8a6a4c); } }
    // ---- the theatre: cream tiers in a horseshoe, the stage under its grey shell, the long wall of red roof behind
    seats(THEATRE, 8.4, 23.4, 127, 298, 11, 0xe6dac6, 0.34);
    { const z = heightAt(...THEATRE), o = arc(THEATRE, 24.6, 127, 298, 18), i = arc(THEATRE, 23.4, 127, 298, 18); for (let k = 0; k < 18; k++) prism(ccw([i[k], i[k + 1], o[k + 1], o[k]]), z - 0.6, z + 5, plain(k % 3 ? 0xd9d6ce : 0xc9c5bc, 0xf4f2ec));
      for (let k = 0; k < 9; k++) box(15395.6 + k * 1.2, 5101 + k * 0.85, [0.82, 0.57], 1.3, 2.4, z, z + 3.9 - k * 0.4, plain(0x9aa0a4, 0xb9b2a8));
      prism(ccw(arc(THEATRE, 8.2, 127, 307, 16)), z - 0.6, z + 0.9, plain(0x5a3a34, 0x7a4038));
      const shell = ccw(arc([15412.6, 5111.2], 7.4, 140, 295, 12)); for (const q of [shell[0], shell[4], shell[8], shell[12]]) rod(q, z, q, z + 6, 0.16, 0xc9ced0); prism(shell, z + 6, z + 6.5, { roof: Roof.PLAIN, wc: 0x8a8e92, rc: 0x8f9396, airy: true });
      block(ccw([[15392.6, 5140], [15398, 5144], [15442, 5083], [15436.4, 5079.4]]), 5.4, CREAM, 0x9a5a48, { roof: Roof.METAL });
      box(15411.8, 5113.6, [0.59, -0.81], 9, 0.5, z + 0.9, z + 5.2, plain(0xa8302c)); }
    // the slatted roof fanning out below the theatre, and the canvas one over the loungers by the last pool
    { const z = heightAt(15412, 5081); for (let k = 0; k < 9; k++) { const a = ((249 + k * 5) * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)]; box(THEATRE[0] + u[0] * 31, THEATRE[1] + u[1] * 31, u, 12, 1.4, z + 3, z + 3.3, plain(0xd3c4ac, k % 2 ? 0xcfc0a8 : 0xe0d4be, { airy: true })); rod([THEATRE[0] + u[0] * 36.6, THEATRE[1] + u[1] * 36.6], z, [THEATRE[0] + u[0] * 36.6, THEATRE[1] + u[1] * 36.6], z + 3, 0.12, 0x8a6a4c); } }
    canopy(ccw([[15410, 5069], [15428.6, 5074.4], [15431, 5070], [15411.4, 5064.8]]), 3.2, 0xd9cdb0);
    // ---- the children's water corner: mushrooms that shower, a little red slide
    { const z = heightAt(15381, 5064); for (const [x, y, h, c] of [[15380, 5065, 2.8, 0xf0c33c], [15384.4, 5063, 2, 0xd9482f], [15378, 5061.6, 1.8, 0x2f8fc0]]) { turn(x, y, [[z, 0.16], [z + h, 0.16]], WHITE); turn(x, y, [[z + h, 1.6], [z + h + 0.3, 1.3], [z + h + 0.8, 0.1]], c); } slide([[15368.4, 5054, 2], [15369.6, 5051, 1], [15370, 5048, 0.3]], 0xd9482f, 1); turn(15368.4, 5054.6, [[z, 0.9], [z + 2, 0.9], [z + 3, 0.1]], 0xf0c33c); }
    playground([15436, 5024], 5, 3120);
    // ---- goals on the long lawn
    for (const [x, y] of [[15319, 5071], [15332, 5054]] as P[]) { const z = heightAt(x, y), a: P = [x - 1.5, y - 1], b: P = [x + 1.5, y + 1]; rod(a, z, a, z + 2, 0.08, 0xf8f8f6); rod(b, z, b, z + 2, 0.08, 0xf8f8f6); rod(a, z + 2, b, z + 2, 0.08, 0xf8f8f6); }
    // ---- the conifers that screen the side road
    { let k = 0; for (const l of [[[15233, 5175], [15294, 5081], [15366, 4968]], [[15237.6, 5172.6], [15298.6, 5079.6], [15369, 4972]]] as P[][]) walk(l, 4.2, 1 + (k % 2) * 2, (x, y) => { k++; tree([x, y], 2.3 + (k % 3) * 0.3, k % 4 ? "cypress" : "pine", 3200 + k, 6.5 + (k % 5) * 0.5); }); walk([[15385, 5001], [15403, 5013], [15424, 4988]], 4, 0, (x, y) => tree([x, y], 2.2, "pine", 3300 + Math.round(x), 6)); }
    // ---- the kids' club as a little castle: ochre tiles, four round turrets under cones
    { const z = block(CASTLE, 5, 0xd9c7a8, 0xc4773f, { wall: Wall.PALACE, floor: 3, roof: Roof.HIP, slope: 0.42 }); for (const [x, y] of [[15405.4, 5004.6], [15417.6, 4989.6], [15400, 4979.6], [15390.6, 4994.4]]) { turn(x, y, [[z - 0.5, 2.7], [z + 7, 2.7]], 0xd9c7a8); turn(x, y, [[z + 7, 3.1], [z + 7.6, 3.1]], 0xbfae92); turn(x, y, [[z + 7.6, 2.8], [z + 8.4, 2.3], [z + 10.6, 0.15]], 0xc8673a); } canopy(ccw([[15417, 4984], [15427, 4991], [15430, 4987], [15420, 4980]]), 3, 0xf4f1ea); playground([15426, 4996], 4, 3121); }
    // the dark and red-roofed huts beside it
    block(rect([15372, 5020], [0.6, -0.8], 13, 9), 3.6, 0xc9a98a, 0x7a3e34, { roof: Roof.HIP, slope: 0.4 }); block(rect([15379, 5011.6], [0.8, 0.6], 11, 8), 3.4, 0xe3d3ba, 0xb5653f, { roof: Roof.HIP, slope: 0.45 });
    block(ccw([[15380.6, 5023], [15392, 5030], [15398.4, 5021.4], [15387, 5014]]), 4.2, 0xd9c7a8, 0x6e4a46, { roof: Roof.HIP, slope: 0.4 }); block(ccw([[15386.6, 5013.4], [15394.6, 5018.6], [15399.4, 5011.4], [15391.4, 5006.2]]), 3.4, 0xc9ced0, 0x8a9096, { roof: Roof.METAL });
    // shingled pavilions for pancakes and tea in the lower garden
    for (const [x, y, l, w] of [[15456.6, 5038, 13, 9], [15462.6, 5052, 9, 6]]) { const z = block(rect([x, y], [0.55, 0.835], l, w), 3, 0x9a7452, 0x7d6450, { roof: Roof.HIP, slope: 0.55 }); box(x + 4, y - 5, [0.84, -0.55], 4, 3, z, z + 0.3, plain(0xb98a5c, 0xc6a075)); }
    canopy(rect([15447, 5031], ALONG, 7, 5), 3, 0xd9cdb8);
    // ---- the aquapark: two yellow steel towers, a chequered bowl, the striped boomerang, twisting tubes and open flumes
    const scaffold = (q: P, w: number, h: number) => { if (!on(q)) return; const z = heightAt(...q), u: P = [0.72, 0.7], at = (a: number, b: number): P => [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b], C4: P[] = [at(-w / 2, -w / 2), at(w / 2, -w / 2), at(w / 2, w / 2), at(-w / 2, w / 2)];
      for (let f = 0; f <= h - 2.5; f += 2.5) { for (let i = 0; i < 4; i++) { const a = C4[i], b = C4[(i + 1) % 4]; rod(a, z + f, a, z + f + 2.5, 0.16, 0xf0b92c); rod(a, z + f, b, z + f + 2.5, 0.09, 0xf0b92c); rod(a, z + f + 1, b, z + f + 1, 0.07, 0xf0b92c); } box(...q, u, w, w, z + f + 2.3, z + f + 2.5, plain(0xd9a020, 0xf0b92c, { airy: true })); } };
    scaffold([15237, 5292], 6, 10); scaffold([15227.6, 5286.6], 5, 7.5);
    /** A flume or tube in two colours by turns, on a post now and then. */
    const striped = (p: [number, number, number][], a: number, b: number, w: number, tube = false) => {
      const l = bend(p, 12), z = heightAt(l.at(-1)![0], l.at(-1)![1]);
      for (let i = 0; i + 1 < l.length; i++) {
        const [x0, y0, z0] = l[i], [x1, y1, z1] = l[i + 1], d = Math.hypot(x1 - x0, y1 - y0), c = Math.floor(i / 3) % 2 ? b : a; if (d < 0.05 || !on([x0, y0])) continue;
        if (tube) add({ k: "limb", from: [x0, y0, z + z0 + w / 2], to: [x1, y1, z + z1 + w / 2], r0: w / 2, r1: w / 2, c, dark: true });
        else { const u: P = [(x1 - x0) / d, (y1 - y0) / d], x = (x0 + x1) / 2, y = (y0 + y1) / 2, h = z + (z0 + z1) / 2; box(x, y, u, d + 0.35, w, h, h + 0.3, plain(c)); for (const e of [-w / 2, w / 2]) box(x - u[1] * e, y + u[0] * e, u, d + 0.35, 0.3, h + 0.2, h + 0.9, plain(c)); }
        if (i % 16 === 8 && z0 > 1.4) turn(x0, y0, [[heightAt(x0, y0), 0.18], [z + z0, 0.18]], 0xdfe3e4);
      }
    };
    striped([[15236, 5291, 9], [15226, 5291, 6], [15219, 5284, 2.6], [15213, 5277, 1.6], [15208, 5271, 3.4], [15205.6, 5266.6, 8]], 0x3f9a4f, 0xf8f8f4, 3);
    { const [x, y] = [15212.6, 5265.6], z = heightAt(x, y); for (let k = 0; k < 14; k++) { const a = k * 0.4488, b = a + 0.45, p = (r: number, t: number): P => [x + Math.cos(t) * r, y + Math.sin(t) * r]; prism(ccw([p(1.6, a), p(3, a), p(3, b), p(1.6, b)]), z + 2.6, z + 2.9, plain(k % 2 ? 0xf8f8f4 : 0xe0662c)); prism(ccw([p(3, a), p(4.6, a), p(4.6, b), p(3, b)]), z + 3.2, z + 4.3, plain(k % 2 ? 0xe0662c : 0xf8f8f4)); } turn(x, y, [[z, 0.5], [z + 2.6, 0.5]], 0xdfe3e4); }
    striped([[15237, 5291, 10], [15229, 5281, 7.6], [15219, 5274, 6], [15211, 5270, 4.6], [15212, 5265, 3]], 0xe0662c, 0xf8f8f4, 1.6, true);
    striped([[15237, 5290, 10], ...s.coil([15232.6, 5275.6], 4.6, 80, 1.5, 9, 1.6), [15236, 5268, 0.4]], 0xc8342b, 0xf8f8f4, 1.6, true);
    striped([[15227.6, 5286, 7.5], ...s.coil([15224.6, 5277.6], 4.2, 100, -1.3, 6.6, 1), [15227, 5268, 0.4]], 0x2f6fae, 0xf8f8f4, 1.5, true);
    for (const [e, c] of [[0, 0xf0b92c], [2.6, 0xf2d24a]]) slide([[15237 + e, 5292 - e * 0.4, 10], [15240 + e, 5287 - e, 7], [15242.6 + e, 5281 - e, 3], [15244.6 + e, 5276 - e, 0.4]], c, 1.7);
    slide([[15228, 5286, 7.5], [15224, 5290, 5.6], [15221, 5286, 3.4], [15226, 5279, 1.6], [15229, 5271, 0.4]], 0x4f9a4f, 1.5);
    // palms of the round pool, green ridges in the lagoon
    { const z = heightAt(15244.6, 5248); turn(15244.6, 5248, [[z, 2], [z + 0.5, 2]], 0xf4f1ea); palm([15243.8, 5248.4], 7.5, 3130); palm([15245.6, 5247.4], 6.5, 3131); }
    for (const x of [15235.4, 15241.6]) box(x + 0.4, 5266.4, [0.16, -0.987], 7.4, 1.2, heightAt(x, 5266), heightAt(x, 5266) + 0.35, plain(0x4a7a3a, 0x5d9048));
    // the toddlers' pool: a ship of coloured pipes and small slides
    { const x = 15207, y = 5221.4, z = heightAt(x, y); box(x, y, [0.7, -0.71], 6, 3, z, z + 1.4, plain(0x2f8fc0, 0xf0c33c)); for (const [dx, dy, c] of [[-2, 2, 0xd9482f], [2.4, -2, 0x4f9a4f], [0, 0, 0xf0c33c]]) { turn(x + dx, y + dy, [[z, 0.18], [z + 3.4, 0.18]], 0xe9ebea); turn(x + dx, y + dy, [[z + 3.4, 1.3], [z + 4.2, 0.1]], c); } slide([[15206, 5223, 2.2], [15203, 5224, 1], [15201.6, 5222, 0.3]], 0xf0c33c, 1.1); slide([[15208, 5220, 2.2], [15209, 5217, 1], [15211, 5216.4, 0.3]], 0x4f9a4f, 1.1); }
    // the red-brown roof on columns at the road corner, the entrance sign, the gatehouse and its bar
    { const p = ccw([[15176, 5240], [15188, 5254], [15204, 5238.6], [15191, 5225]]), z = heightAt(15190, 5240); prism(p, z + 4.2, z + 5, { roof: Roof.HIP, slope: 0.12, wc: 0xc9a98a, rc: 0x93463a }); walk([...p, p[0]], 5.5, 0, (x, y) => rod([x, y], z - 0.3, [x, y], z + 4.3, 0.28, WHITE)); block(offset(p, -3.6), 3.4, CREAM, CREAM, { wall: Wall.GLASS }); }
    board(15245, 5310, heightAt(15245, 5310) + 1.6, "SHERWOOD", 1.4, 0x1f4f3a, 0xf4f1ea);
    block(ccw([[15285.8, 5274.2], [15281.1, 5270.5], [15286.1, 5264.4], [15290.7, 5268.2]]), 3.2, WHITE, 0xf6f4ee, { wall: Wall.GLASS });
    { const z = heightAt(15291, 5270); turn(15290.6, 5269.6, [[z, 0.25], [z + 1.1, 0.25]], 0xd9dcdb); for (let k = 0; k < 6; k++) box(15291.4 + k * 0.72, 5270.3 + k * 0.62, [0.75, 0.66], 0.95, 0.18, z + 1, z + 1.2, plain(k % 2 ? 0xf8f8f4 : 0xc8342b, k % 2 ? 0xf8f8f4 : 0xc8342b, { airy: true })); }
    for (const l of [[[15181, 5244], [15204, 5266], [15237, 5303], [15247, 5313]]] as P[][]) walk(l, 4, 1, (x, y) => { if (on([x, y])) box(x, y, [0.67, 0.74], 0.6, 0.6, heightAt(x, y), heightAt(x, y) + 2.6, plain(WHITE, 0xe9e4da)); });
    // the roofed car bays beside the aquapark
    for (const p of [[[15243, 5287], [15248.6, 5292.6], [15274.6, 5266.6], [15269, 5261]], [[15253, 5298], [15258, 5303], [15280.6, 5280.6], [15275.6, 5275.6]]] as P[][]) canopy(ccw(p), 2.8, 0xd8ccb4, { roof: Roof.METAL });
    fountain([15300, 5161.4], 2);
    // ---- parasols round the pools
    { const hubs: P[] = [[15295, 5150], [15335, 5097], [15355, 5092], [15422, 5057], [15370, 5050], [15236, 5256], [15206, 5222], [15213, 5247]]; for (const [i, q] of SUN.entries()) { const h = hubs.reduce((a, b) => (Math.hypot(a[0] - q[0], a[1] - q[1]) < Math.hypot(b[0] - q[0], b[1] - q[1]) ? a : b)); shade(q, unit(q, h), "round", WHITE, 3400 + i); } }
    for (const q of FANS.line(592, 976, 620, 962)) shade(q, [0, 1], "round", 0x7a2f3a, Math.round(q[0]));
    for (let i = 0; i < 12; i++) { const q: P = [15345 + i * 2.6 + (i % 2), 5143.6 - (i % 3)]; if (i % 2) lounger(q, [0, -1]); }
    // ---- the beach: white canvas on four posts with beds under it, curtained cabins, rows of loungers at the water
    for (const [i, q] of AWNINGS.entries()) { const z = floor(q), p = rect(q, ALONG, 6.2, 5.2); for (const c of p) rod(c, z, c, z + 2.6, 0.09, 0xd9cdb8); prism(p, z + 2.6, z + 2.85, { roof: Roof.PLAIN, wc: 0xf4f1ea, rc: i % 2 ? 0xf6f3ec : 0xfaf9f6, airy: true }); box(...q, SEAWARD, 5.2, 0.3, z + 2.85, z + 2.95, plain(0xd9d4ca, 0xd9d4ca, { airy: true })); for (const e of [-1.5, 1.5]) lounger([q[0] + ALONG[0] * e + 1.2, q[1] + ALONG[1] * e - 2], SEAWARD); }
    for (const q of CABANAS) { cabin(q, ALONG, 3.2, 0x7d9b90); const z = floor(q); for (const e of [-1.5, 1.5]) box(q[0] + ALONG[0] * e, q[1] + ALONG[1] * e, SEAWARD, 2.8, 0.14, z + 0.3, z + 2.5, plain(0xf8f6f0, 0xf8f6f0, { airy: true })); }
    for (const [a, b, n] of [[[15431, 4929.6], [15456, 4944.6], 11], [[15433, 4934.6], [15444, 4941.4], 5], [[15466, 4950], [15508, 4975], 14], [[15464, 4955.6], [15492, 4972], 8]] as [P, P, number][]) for (let k = 0; k < n; k++) lounger([a[0] + ((b[0] - a[0]) * k) / (n - 1), a[1] + ((b[1] - a[1]) * k) / (n - 1)], SEAWARD);
    { const z = block(rect([15507, 4992.6], [0.6, -0.8], 12, 8), 3.2, WHITE, 0xf4f2ec, { wall: Wall.GLASS }); box(15503.6, 4999.4, [0.8, 0.6], 8, 4, z + 3.2, z + 3.5, plain(0x46586a, 0x3d4d5e, { airy: true })); }
    { const q: P = [15433, 4912], z = heightAt(...q); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.4, 0.09, 0x8a6a4c); box(...q, SEAWARD, 2, 2, z + 2.4, z + 2.55, plain(0xc6a075)); box(...q, SEAWARD, 2.2, 2.2, z + 3.6, z + 3.8, plain(0xc8342b, 0xd9482f, { airy: true })); }
    // ---- the pier: white parasols along the walk and in three rows on its square head, the flag mast
    for (let k = 0; k < 7; k++) shade([15472 + k * 3.55 + 1.6, 4929.6 - k * 5.15 + 1.1], [0.83, 0.56], "bare", WHITE, 3500 + k);
    for (let k = 0; k < 7; k++) { const q: P = [15471 + k * 3.7, 4929 - k * 5.35]; turn(...q, [[0.9, 0.09], [3, 0.09]], 0xe9e2d4); turn(...q, [[2.9, 1.25], [3.1, 1.2], [3.6, 0.1]], 0xf8f6f0); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { if (i === 3 && j === 0) continue; shade([15482.6 + i * 4.1 + j * 2.6, 4885 + i * 2.4 - j * 3.9], SEAWARD, "round", WHITE, 3520 + i * 3 + j); }
    { const q: P = [15488, 4877.6]; rod(q, 0.9, q, 11, 0.14, 0xd9dcdb); rod([q[0] - 2.4, q[1] - 1.4], 8.6, [q[0] + 2.4, q[1] + 1.4], 8.6, 0.09, 0xd9dcdb); box(q[0] + 1, q[1], [1, 0], 2, 0.08, 9.4, 10.8, plain(0xc8342b, 0xc8342b, { airy: true })); box(q[0] - 1.6, q[1] - 1, [1, 0], 1.4, 0.08, 7.2, 8.4, plain(0x2f5f9e, 0x2f5f9e, { airy: true })); }
    flags([[15443, 4974], [15448, 4977]], 2);
    crowd(ccw([[15320, 5076], [15378, 5084], [15372, 5108], [15318, 5100]]), 22, 3601); crowd(ccw([[15405, 5044], [15444, 5048], [15440, 5070], [15405, 5068]]), 8, 3602); crowd(ccw([[15200, 5236], [15262, 5236], [15250, 5264], [15206, 5262]]), 20, 3603); crowd(ccw([[15420, 4930], [15500, 4975], [15510, 4965], [15430, 4918]]), 22, 3604); crowd(PLATFORM, 10, 3605); crowd(ccw([[15280, 5150], [15318, 5150], [15318, 5180], [15280, 5180]]), 8, 3606);
  },
};
