// Royal Wings Hotel: two curved ten-storey wings under swept metal roofs that meet in a glass tower, a round three-storey house to either side,
// the wandering lagoon with its footbridges and thatched pavilions, the brown theatre, the lagoon villas along the south-west wall, the cobra and
// the funfair by the road, white pavilions and an arrow-headed pier. Layout read off satellite images of 2026; looks from web photographs taken
// since the renovation of 2019 (mostly undated).
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf0eee8, ROOF = 0x877f77, CREAM = 0xe6dcc8, WOOD = 0xcdb48e, SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53];
const DRUM_W: P = [15345.2, 5258.8], DRUM_E: P = [15467.6, 5246.4], THEATRE: P = [15404, 5176.4];
/** The two wings: the balcony fronts bulge towards the sea, the roofs run out in points beyond both outer ends. */
const WINGS: { front: P[]; back: P[]; tip: P }[] = [
  { front: [[15348, 5286], [15355.4, 5283.4], [15365.6, 5281.3], [15374.3, 5281.2], [15385.8, 5283.2], [15397.2, 5288.1], [15406, 5293.6]], back: [[15404.2, 5314], [15399, 5323], [15377.5, 5311], [15360.5, 5298]], tip: [15338, 5288.6] },
  { front: [[15416.6, 5291], [15426.5, 5279.8], [15439.4, 5272.2], [15451.5, 5268.1], [15460.8, 5266.9], [15468, 5267.6]], back: [[15460.6, 5279], [15450.2, 5296], [15435.8, 5313], [15427, 5320], [15420, 5314]], tip: [15478, 5267.4] },
];
// ---- water
/** The lobe between the west drum and the gazebos. */
const KIDNEY = curve([[15370, 5266], [15374, 5267.4], [15377.6, 5264.6], [15381, 5260], [15383, 5263], [15386, 5266], [15390.6, 5265.6], [15393.4, 5262], [15394.2, 5254], [15396.6, 5247], [15401, 5242], [15406.6, 5241], [15407.4, 5236], [15404, 5232], [15396, 5231.4], [15390.4, 5232], [15389.6, 5235.6], [15385, 5236], [15380, 5234.4], [15376.4, 5238], [15377, 5243.6], [15379.4, 5247], [15378.4, 5253], [15374.6, 5258], [15370.4, 5263]], 3);
const BEAN = curve([[15410.4, 5236.4], [15415.6, 5239.6], [15420, 5245], [15426, 5248], [15431, 5245.6], [15433.4, 5239], [15431.4, 5232], [15433, 5225], [15426, 5224.6], [15416, 5226.6], [15414.6, 5231], [15410, 5233]], 4);
/** The long lagoon down to the lap pool, as it winds under the bridges. */
const LAGOON: P[] = [[15423, 5220.6], [15430, 5221.6], [15440, 5219.6], [15450, 5216.8], [15460, 5214.4], [15470, 5213.4], [15479, 5211.8], [15486, 5209], [15489, 5204.4], [15490, 5199.6], [15488.6, 5194.6], [15484.4, 5189.4], [15482.6, 5185.4], [15483.8, 5181.4], [15488.6, 5180], [15494.6, 5180], [15497.4, 5189], [15510.6, 5187.4], [15507.4, 5162.4], [15494.2, 5164.6], [15492, 5167.4], [15486, 5169.4], [15480.6, 5171], [15478.6, 5165], [15480, 5161], [15476, 5158.6], [15471.6, 5159], [15468.4, 5163], [15468, 5170], [15470, 5174.4], [15465.4, 5176.2], [15459, 5177.4], [15453.6, 5180.6], [15450, 5188], [15445.6, 5193.6], [15440.4, 5198], [15443.6, 5202.6], [15440.6, 5206], [15437, 5201.4], [15434.6, 5207.6], [15431.6, 5215.4], [15426, 5216.4]];
const LAP: P[] = [[15497.5, 5188.2], [15509.8, 5186.8], [15506.8, 5163.2], [15494.8, 5165]];
const ROUND: P = [15470.6, 5145], VILLA_POOLS: P[][] = [
  [[15443.8, 5135.2], [15450, 5137.2], [15454, 5135], [15460.4, 5123.6], [15461, 5118.8], [15457, 5116], [15453.6, 5120], [15446, 5129]],
  [[15458.6, 5112.6], [15464, 5116.4], [15469, 5114], [15482.6, 5093.8], [15483.8, 5089], [15479, 5086], [15475.6, 5089], [15473.6, 5095.4], [15461, 5107.6]],
  [[15478.8, 5084], [15485, 5087.6], [15489.4, 5086], [15504, 5064], [15504, 5060], [15497.6, 5056], [15494.6, 5061], [15491, 5070], [15480, 5080]],
];
/** The darker shapes set in the mosaic. */
const DEEPS: P[][] = [
  [[15385, 5255], [15388.6, 5256], [15391, 5250], [15394, 5244], [15393, 5240.4], [15389, 5241], [15386, 5247]], [[15396, 5239], [15401, 5238.4], [15403.6, 5235.6], [15399, 5233.4], [15395.6, 5235]], [[15418, 5236], [15423, 5239], [15428, 5238], [15428.6, 5231], [15423, 5228.6], [15421, 5232]],
  [[15473, 5209], [15479, 5208.4], [15482, 5204.4], [15477, 5203.4], [15473.4, 5205.6]], [[15454.6, 5187], [15459, 5188], [15463.6, 5183], [15459, 5180.6], [15455, 5182]], [[15476, 5187.6], [15480, 5186], [15479.6, 5180], [15476.6, 5182]],
  [[15483, 5177], [15489, 5176.4], [15492, 5173], [15486, 5171.6], [15483.4, 5173.6]], [[15440, 5214.6], [15444.6, 5212], [15446, 5207], [15441.6, 5208.6]],
];
const LANDS: P[][] = [[[15455.6, 5207], [15463, 5210], [15469, 5206], [15470, 5201], [15466.6, 5197.6], [15463, 5195], [15458, 5198], [15455, 5203]], [[15472, 5195.6], [15475.6, 5196.4], [15476.4, 5193], [15473, 5191.6]], [[15480, 5197.6], [15484.6, 5196], [15483.6, 5192.4], [15480.6, 5193.6]], [[15385.6, 5263], [15388.6, 5263.4], [15389.4, 5260.6], [15386.4, 5259.6]]];
// ---- parasols round the water, as they are read off the satellite picture
const BY_A = plan(15420, 5240, 10), BY_B = plan(15330, 5270, 10);
const SUN = [...BY_A.line(140, 76, 142, 116, 136, 346, 214, 460, 292, 540, 298, 576, 300, 656, 346, 712, 292, 706, 386, 716, 336, 750, 440, 660, 690, 300, 716, 300, 720, 450, 732, 490, 796, 490, 874, 504, 930, 554, 936, 616, 906, 690, 910, 722, 766, 790, 742, 830, 780, 830, 820, 842, 860, 850, 896, 850, 934, 820, 656, 740, 710, 724, 690, 770, 545, 860, 510, 856, 576, 830, 592, 850, 476, 896, 410, 912, 420, 950, 370, 1036, 500, 1040, 656, 1046, 670, 1004, 440, 230, 480, 252, 614, 258),
  ...BY_B.line(412, 150, 446, 214, 420, 246, 430, 300, 386, 228, 578, 372, 976, 140, 1036, 160, 1062, 186, 1030, 376, 1042, 410, 1062, 440, 1000, 540, 890, 522, 670, 232, 712, 232, 832, 252, 862, 270)];
/** The paths across the water. */
const BRIDGES: [P, P, number][] = [[[15349, 5236], [15390, 5229.4], 2.6], [[15390, 5229.4], [15424, 5224], 2.6], [[15424, 5224], [15451, 5218.6], 2.6], [[15407, 5232], [15410, 5244], 2.2], [[15442, 5219.6], [15466, 5188], 3], [[15466, 5188], [15490, 5155], 3], [[15437.4, 5199], [15449.6, 5206], 2.4], [[15468.6, 5200.4], [15492, 5196.4], 2.4]];
const BEACH_BLOCKS: P[] = [
  ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => [0, 1, 2, 3, 4].filter(j => i < 4 || j > 1).map((j): P => [15517 + i * 6.7 + j * 4.5, 5030.5 + i * 3.7 - j * 6.2])),
  ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => [0, 1, 2, 3, 4].map((j): P => [15565.6 + i * 6.6 + j * 4.6, 5059 + i * 3.6 - j * 6.1])),
];
const CABANAS: P[] = [[15504.6, 5026], [15508, 5022], [15511.6, 5016], [15516, 5010.6], [15520.4, 5004.6], [15525.6, 4998.6], [15514, 5026], [15517.4, 5020], [15522, 5014.4], [15525.8, 5008], [15531, 5002.2], [15537.6, 4997.6], ...Array.from({ length: 8 }, (_, k): P => [15541.4 + k * 3.8, 5000 + k * 2.4])];
const HEAD: P[] = ccw([[15605.7, 4971.7], [15608, 4977], [15610.4, 4975.2], [15617.4, 4976.4], [15621, 4980], [15624.6, 4981.2], [15624, 4989], [15630, 4989.6], [15631.8, 4973.6], [15620, 4965.4], [15610, 4969.6]]), JETTY: P[] = ccw([[15591.4, 5013.6], [15595.2, 5016.4], [15622, 4979.6], [15618.2, 4976.8]]);

export const royalwings: Resort = {
  name: "Royal Wings", zone: ZONES.royalwings,
  pools: [
    { p: KIDNEY }, { p: BEAN }, { p: LAGOON }, { p: LAP, rim: 0 }, { p: arc(ROUND, 5.4, 0, 345, 24), c: C.AZURE, rim: 1 },
    ...VILLA_POOLS.map(p => ({ p, rim: 0.9, bathers: false })),
    // the aquapark's pools and the kids' splash pool
    { p: [[15302.4, 5352.6], [15319, 5349.6], [15316.8, 5338.8], [15301.4, 5340.4]] }, { p: [[15329, 5344.4], [15337.8, 5353], [15342, 5348], [15334, 5339]] }, { p: [[15359, 5360.6], [15370, 5360], [15373.4, 5355], [15372, 5352], [15351, 5336.8], [15348.4, 5338.2]] },
    { p: [[15343.4, 5386], [15358.6, 5388], [15363.6, 5382], [15366, 5372], [15364.4, 5369.4], [15352, 5369.4], [15347.6, 5374.6], [15345.4, 5380]], c: C.AZURE }, { p: [[15282, 5334.6], [15290, 5339.6], [15295.6, 5331], [15287, 5327], [15283, 5330], [15279, 5331]] },
  ],
  courts: [{ kind: "tennis", at: [15561.6, 5135], u: [0.59, -0.807], l: 34, w: 17, round: C.PITCH, inner: C.PITCH }],
  edges: [
    { l: [[15258, 5329], [15296, 5371], [15336, 5416]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[15261.6, 5328.4], [15296, 5366], [15332, 5406]], kind: "hedge", h: 2 },
    { l: [[15262, 5321], [15297, 5283], [15320, 5256], [15338, 5236], [15373, 5198], [15400, 5163.4], [15428, 5123], [15468, 5066], [15491, 5036], [15500, 5025]], kind: "wall", h: 1.8, c: 0xd9cdb8 },
    { l: [[15374, 5427], [15398, 5393], [15440, 5334], [15505, 5242], [15607, 5099]], kind: "wall", h: 1.8, c: 0x9a5a48 },
    { l: [[15497, 5034], [15520, 5047], [15545, 5063]], kind: "hedge", h: 2.4, w: 3 }, { l: [[15557, 5069], [15580, 5080], [15610, 5093]], kind: "hedge", h: 2.4, w: 3 },
    { l: [[15434, 5128], [15446, 5111], [15466, 5084], [15489, 5052]], kind: "hedge", h: 1.8, w: 1.6 },
  ],
  piers: [{ p: HEAD, rail: true }, { p: JETTY }],
  lamps: [[[15512, 5127], [15532, 5099], [15551, 5071]], [[15355, 5410], [15382, 5372], [15404, 5344]], [[15420, 5120], [15455, 5140], [15495, 5150]]],
  palmRows: [
    [[15350, 5412], [15368, 5388], [15388, 5362], [15404, 5342]], [[15343, 5402], [15362, 5376], [15378, 5356], [15392, 5338]], [[15364, 5425], [15386, 5395], [15406, 5368], [15420, 5348]],
    [[15446, 5326], [15472, 5290], [15500, 5248]], [[15512, 5232], [15545, 5185], [15575, 5142], [15600, 5106]], [[15505, 5124], [15525, 5096], [15546, 5068]], [[15436, 5126], [15446, 5116]],
  ],
  tree: (x, y, _r, k) => ((y < 5066 && x > 15540) || (x > 15316 && x < 15346 && y > 5396 && y < 5416) || Math.hypot(x - 15309, y - 5288) < 14 || (x > 15314 && x < 15347 && y > 5288 && y < 5316) ? null : y > 5120 ? (k < 0.8 ? "palm" : "leaf") : y < 5064 ? (k < 0.45 ? "palm" : k < 0.75 ? "pine" : "leaf") : k < 0.45 ? "palm" : k < 0.62 ? "leaf" : null),

  ground({ paint, way, ring }) {
    // the drive: in under the wing-shaped gate, two lanes with a green median, the turn before the door
    paint(ccw([[15340, 5412], [15356, 5434], [15372, 5430], [15398, 5394], [15438, 5336], [15424, 5330], [15404, 5332], [15372, 5372]]), C.KORDON);
    way([[15346, 5416], [15364, 5391], [15384, 5364], [15399, 5345], [15409, 5339]], 5.4, C.TARMAC); way([[15359, 5428], [15380, 5400], [15398, 5376], [15412, 5355], [15420, 5344]], 5.4, C.TARMAC); paint(arc([15413, 5342], 9, 0, 345, 24), C.TARMAC);
    way([[15358, 5413], [15374, 5391], [15392, 5367], [15404, 5351]], 4.6, C.LAWN);
    // the funfair's coloured rounds, the aquapark's pale paving, lawn between the park and the house
    paint(ccw([[15272, 5332], [15284, 5350], [15312, 5386], [15330, 5408], [15346, 5402], [15368, 5386], [15378, 5362], [15372, 5340], [15352, 5326], [15330, 5316], [15300, 5314], [15286, 5320]]), C.PLAZA);
    paint(ccw([[15290, 5300], [15296, 5284], [15318, 5274], [15344, 5286], [15368, 5316], [15366, 5336], [15352, 5328], [15330, 5316], [15300, 5314]]), C.LAWN);
    for (const [q, r, c] of [[[15308, 5292], 8.6, C.TERRACE], [[15321, 5298], 6, C.COBALT], [[15330.6, 5306], 5.4, C.OCHRE], [[15339.6, 5312.6], 5.4, C.OCHRE]] as [P, number, number][]) paint(arc(q, r, 0, 345, 24), c);
    way([[15295, 5311], [15312, 5305], [15326, 5316], [15348, 5327], [15358, 5340], [15372, 5340]], 2.4, C.KORDON);
    // pale terraces round the chain of pools, brick-red crescents along its shores
    paint(ccw([[15362, 5268], [15372, 5278], [15398, 5284], [15412, 5292], [15428, 5280], [15448, 5270], [15452, 5232], [15478, 5222], [15494, 5214], [15500, 5196], [15516, 5192], [15514, 5158], [15498, 5150], [15486, 5134], [15466, 5132], [15452, 5146], [15442, 5160], [15438, 5200], [15428, 5214], [15404, 5212], [15380, 5214], [15368, 5232], [15372, 5238], [15362, 5250]]), C.KORDON);
    way([[15368, 5268], [15374, 5270], [15381, 5265], [15386, 5269], [15393, 5268], [15397, 5262]], 3, C.TERRACE); way([[15397, 5261], [15399, 5251], [15404, 5245], [15410, 5243]], 3.4, C.TERRACE); way([[15453, 5173], [15447, 5184], [15440, 5194]], 7, C.TERRACE); way([[15414, 5250], [15422, 5251], [15432, 5249]], 3, C.TERRACE);
    for (const p of [KIDNEY, BEAN, LAGOON]) ring(p, 3, C.PLAZA);
    paint(arc([15413, 5270], 11, 0, 345, 28), C.PLAZA); for (const [r, c] of [[5.6, C.TERRACE], [4.4, C.PLAZA], [3.2, C.SETTS], [1.8, C.PLAZA], [0.8, C.TERRACE]] as [number, number][]) paint(arc([15413, 5270], r, 0, 345, 24), c);
    for (const p of [[[15392, 5268], [15396, 5276], [15406, 5272], [15402, 5262], [15398, 5248], [15406, 5244], [15412, 5250], [15416, 5262], [15424, 5266], [15430, 5256], [15424, 5248], [15416, 5244], [15412, 5238], [15404, 5244]], [[15434, 5250], [15444, 5262], [15450, 5250], [15446, 5228], [15438, 5232]]] as P[][]) paint(ccw(p), C.LAWN);
    for (const p of LANDS) { paint(ccw(p), C.LAWN); ring(p, 0.6, C.RIM); }
    paint(arc(ROUND, 13, 0, 350, 36), C.KORDON); ring(arc(ROUND, 6.8, 0, 345, 24), 0.4, C.TERRACE);
    // theatre apron, the walk down to the villas, the lap pool's sun floor
    paint(arc(THEATRE, 33, -58, 128, 30).concat([THEATRE]), C.KORDON);
    paint(ccw([[15506, 5192], [15520, 5190], [15514, 5152], [15498, 5152]]), C.KORDON);
    way([[15438, 5142], [15464, 5134], [15478, 5124], [15490, 5108], [15508, 5084], [15512, 5066]], 2.4, C.PLAZA);
    // the lagoon villas' decks, the dry ground and lawns of the lower garden, its paths
    paint(ccw([[15432, 5128], [15446, 5140], [15458, 5134], [15510, 5060], [15496, 5048], [15488, 5048]]), C.KORDON);
    paint(ccw([[15482, 5118], [15504, 5122], [15536, 5108], [15548, 5076], [15530, 5060], [15508, 5060], [15506, 5072], [15488, 5100]]), C.DUNE);
    paint(ccw([[15566, 5122], [15580, 5124], [15598, 5106], [15590, 5092], [15576, 5086]]), C.LAWN); paint(ccw([[15516, 5148], [15544, 5140], [15562, 5112], [15536, 5110], [15518, 5124]]), C.SOIL);
    way([[15506, 5134], [15520, 5116], [15538, 5094], [15551, 5074], [15551, 5066]], 4, C.PLAZA); way([[15500, 5040], [15522, 5052], [15546, 5066], [15575, 5082], [15596, 5090]], 3, C.PLAZA); way([[15494, 5154], [15512, 5140], [15532, 5150], [15540, 5162]], 2.4, C.KORDON);
    paint(arc([15551.6, 5067], 4.6, 0, 345, 20), C.PLAZA);
    // the walk along the north-east wall, the boards to the pier
    way([[15444, 5320], [15476, 5276], [15502, 5240], [15540, 5186], [15574, 5138], [15602, 5102]], 4, C.PAVERS);
    way([[15551.6, 5064], [15569, 5043], [15592, 5015]], 3.6, C.BOARDS);
  },

  shapes(s) {
    const { add, prism, turn, box, rod, block, canopy, table, board, heightAt, slide, bend, coil, shade, lounger, footbridge, plant, fountain, flags, playground, crowd, plain, cabin, floor, palm, tree, on, rooms } = s;
    const g = heightAt(15412, 5290), H = g + 33, T = H + 4.6;
    // ---- the two wings: ten floors of white balconies, then the grey metal roof with its row of little windows and its swept points
    for (const [w, { front, back, tip }] of WINGS.entries()) {
      const p = ccw([...front, ...back]);
      prism(p, g - 1, H, { wall: Wall.RIBBON, wc: WHITE, rc: CREAM, floor: 3.3 });
      for (let i = 0; i + 1 < front.length; i++) {
        const a = front[i], b = front[i + 1], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2 + u[1] * 0.6, y = (a[1] + b[1]) / 2 - u[0] * 0.6;
        for (let f = 1; f <= 9; f++) { const z = g + f * 3.3; box(x, y, u, l + 0.3, 1.5, z - 0.12, z + 0.16, plain(WHITE, 0xfaf9f6, { airy: true })); box(x + u[1] * 0.55, y - u[0] * 0.55, u, l - 0.3, 0.4, z + 0.16, z + 1.3, plain(0xf6f4ee, 0xd9e4e6, { bright: true, airy: true })); }
        for (let k = 0; k < Math.round(l / 4.2); k++) { const t = (k + 0.5) / Math.round(l / 4.2); box(a[0] + u[0] * l * t + u[1] * 0.8, a[1] + u[1] * l * t - u[0] * 0.8, u, 0.35, 1.7, g + 3.3, H - 0.2, plain(WHITE, WHITE, { bright: true })); }
      }
      rooms(front, g + 3.3, 9, 3.3, 4.2);
      // the roof overhangs all round, sloping in, its crown a little higher
      const eave = offset(p, 1.6); prism(eave, H - 0.3, H + 0.5, plain(0xf4f2ec, ROOF)); prism(offset(p, 0.4), H + 0.5, T, { wall: Wall.PLAIN, roof: Roof.METAL, wc: ROOF, rc: 0x8f877f }); prism(offset(p, -3), T, T + 1.2, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0x7c746d, rc: 0x968e86 });
      walk(front, 3.4, 1.7, (x, y, dx, dy) => box(x + dy * 0.75, y - dx * 0.75, [dx, dy], 1.5, 0.7, H + 1.6, H + 3, plain(WHITE, 0xd9d4ca)));
      const end = w ? front.at(-1)! : front[0], near: P = w ? back[0] : back.at(-1)!;
      prism(ccw([tip, [end[0], end[1] - 1.4], [(end[0] + near[0]) / 2, (end[1] + near[1]) / 2 + 2]]), H + 0.2, H + 1.4, plain(0xe9e6de, ROOF));
      // the end wall: white and grey stripes with a slot of dark glass
      for (let f = 0; f < 10; f++) box((end[0] + near[0]) / 2, (end[1] + near[1]) / 2, unit(end, near), Math.hypot(near[0] - end[0], near[1] - end[1]) - 1, 0.5, g + f * 3.3 + 2, g + f * 3.3 + 2.9, plain(0x9a9ea2));
      box(end[0] * 0.45 + near[0] * 0.55, end[1] * 0.45 + near[1] * 0.55, unit(end, near), 3, 0.9, g, H - 1, { wall: Wall.CURTAIN, floor: 0 });
    }
    for (const p of [[[15374, 5294.4], [15388, 5298], [15403, 5311], [15398, 5313], [15385, 5306]], [[15421, 5308], [15434, 5294], [15447, 5283], [15443, 5293], [15429, 5309]]] as P[][]) { prism(offset(ccw(p), 0.6), T + 0.9, T + 1.4, plain(0xf4f2ec, 0xeceae4)); prism(ccw(p), T + 1.4, T + 1.7, { roof: Roof.SOLAR, wc: 0x8d979c, rc: 0x46586a }); }
    // ---- the glass tower between them and the long glazed eye on top of it
    { const oval = (rx: number, ry: number, cy = 5304): P[] => Array.from({ length: 24 }, (_, k): P => [15411.4 + Math.cos(k * 0.2618) * rx, cy + Math.sin(k * 0.2618) * ry]);
      prism(oval(6.6, 14), g - 1, T + 3.6, { wall: Wall.CURTAIN, wc: 0x3d716e, rc: 0xd9dcdb, floor: 0 });
      for (let k = 1; k < 4; k++) prism(oval(6.9, 14.3), g + k * 11, g + k * 11 + 0.3, plain(0xc9d4d4, 0xc9d4d4, { airy: true }));
      prism(oval(7.8, 16), T + 3.6, T + 4.8, plain(0xf4f2ec, 0xeceae4)); prism(oval(4.4, 10.4, 5305), T + 4.8, T + 5.6, { roof: Roof.SOLAR, wc: 0xd9dcdb, rc: 0x46586a }); }
    // ---- at their feet: cream awnings over the terrace restaurants, the low house along the back, the curved porch over the door
    for (const { front } of WINGS) { const low = front.map(([x, y]): P => [x, y - 3.4]); for (const [i, q] of thick(low, 5, false).entries()) prism(q, g + 4.2, g + 4.5, plain(0xf4eee2, i % 2 ? 0xefe6d6 : 0xf6f0e4, { airy: true })); for (const [x, y] of low) rod([x, y - 2.4], g, [x, y - 2.4], g + 4.3, 0.12, WHITE); for (const [x, y] of low) table([x + 1.5, y - 1.6], 0xf8f6f0, x); }
    block(ccw([[15396, 5273], [15406, 5284], [15418, 5282], [15428, 5272], [15424, 5268], [15416, 5277], [15408, 5278], [15399, 5270]]), 3.6, CREAM, 0xe3d8c6, { wall: Wall.GLASS });
    for (let i = 0; i < 6; i++) { const q: P = [15401 + i * 4.6, 5280.4 - (i % 2) * 1.8]; turn(...q, [[g + 3.6, 0.08], [g + 5.6, 0.08]], 0xe9e2d4); turn(...q, [[g + 5.5, 1.2], [g + 6.2, 0.1]], 0xf8f6f0); }
    block(ccw([[15345, 5297], [15363, 5314], [15395, 5333], [15401, 5324], [15372, 5307], [15352, 5291]]), 4.6, 0xd9d4ca, 0x7d7873, { wall: Wall.GLASS, roof: Roof.METAL });
    { const c: P = [15415, 5332], p = ccw([...arc(c, 13, 20, 160, 12), ...arc(c, 4, 160, 20, 6)]); prism(p, g + 5, g + 6, { roof: Roof.METAL, wc: 0xd9d4ca, rc: 0x8a857f }); for (const q of arc(c, 11, 40, 140, 3)) rod(q, g, q, g + 5.2, 0.3, WHITE); }
    // ---- the two round houses: three floors of bands and port-holes under a broad flat disc with a glazed middle
    for (const [c, rc] of [[DRUM_W, 0xc6c8c8], [DRUM_E, 0xaeb0b3]] as [P, number][]) {
      const z = heightAt(...c), ring = (r: number) => ccw(arc(c, r, 0, 351, 40));
      prism(ring(18.4), z - 1, z + 4.4, { wall: Wall.GLASS, wc: WHITE, rc: CREAM }); prism(ring(19.6), z + 4.4, z + 5, plain(WHITE, 0xd9d4ca));
      prism(ring(18.8), z + 5, z + 10, { wall: Wall.PLAIN, wc: 0xd6d2cd, rc });
      for (let k = 0; k < 44; k++) { const a = k * 0.1428, u: P = [-Math.sin(a), Math.cos(a)], x = c[0] + Math.cos(a) * 18.85, y = c[1] + Math.sin(a) * 18.85; box(x, y, u, 2.2, 0.25, z + 5.8, z + 7.2, plain(0x46586a)); if (k % 2) box(x, y, u, 1, 0.25, z + 8, z + 9, plain(0x46586a)); }
      prism(ring(20.3), z + 10, z + 10.9, plain(0xeceae4, rc)); prism(ring(8.4), z + 10.9, z + 11.7, plain(0xd9dcdb, 0xe8e9e6)); turn(...c, [[z + 11.7, 7.6], [z + 13.2, 0.3]], 0xdfe2e2);
      for (let k = 0; k < 12; k++) rod([c[0] + Math.cos(k * 0.5236) * 7.6, c[1] + Math.sin(k * 0.5236) * 7.6], z + 11.8, c, z + 13.3, 0.08, 0x8d9aa0);
    }
    // the awnings and terraces round the drums on the pool side
    for (const [c, from, to] of [[DRUM_E, 232, 318], [DRUM_W, 300, 352]] as [P, number, number][]) { const z = heightAt(...c); for (let a = from; a < to; a += 14) { const o = arc(c, 27, a, a + 12, 2), i = arc(c, 21.4, a, a + 12, 2); prism(ccw([...o, ...i.reverse()]), z + 4.2, z + 4.5, plain(0xd9d4ca, 0xcfc8bc, { airy: true })); rod(o[0], z, o[0], z + 4.3, 0.12, WHITE); } }
    for (const [x, y, w, d] of [[15485, 5232, 9, 13], [15492, 5222, 8, 14]]) canopy(rect([x, y], [0.62, 0.785], d, w), 3.4, 0xd6cfc2, { roof: Roof.HIP, slope: 0.2 });
    // ---- the theatre: brown tiers round the stage under its grey half-moon, the long dark house behind, a ring of little roofs outside
    { const z = heightAt(...THEATRE), d = 16.6 / 12; for (let k = 0; k < 12; k++) { const a = arc(THEATRE, 10 + d * k, -52, 122, 18), o = arc(THEATRE, 10 + d * (k + 1), -52, 122, 18); for (let i = 0; i < 18; i++) prism(ccw([a[i], a[i + 1], o[i + 1], o[i]]), z - 0.5, z + 0.36 * (k + 1), plain(0x9a6a4c, i % 6 === 3 ? 0xd9c3a4 : k % 2 ? 0xa9764f : 0xc08e63)); } }
    { const z = heightAt(...THEATRE), o = arc(THEATRE, 27.8, -52, 122, 18), i = arc(THEATRE, 26.6, -52, 122, 18); for (let k = 0; k < 18; k++) prism(ccw([i[k], i[k + 1], o[k + 1], o[k]]), z - 0.6, z + 5.2, plain(0xc9a47e, 0xe3d3ba));
      for (let a = -46; a < 118; a += 11) { const q = arc(THEATRE, 30.4, a, a + 9, 1), p = arc(THEATRE, 28, a, a + 9, 1); prism(ccw([q[0], q[1], p[1], p[0]]), z + 3.4, z + 3.8, plain(0x8a8782, 0x9b9893, { airy: true })); rod(q[0], z, q[0], z + 3.5, 0.1, 0x8a8782); }
      for (let k = 0; k < 14; k++) box(15413.6 + k * 0.9, 5185 + k * 0.75, [0.77, 0.64], 1.2, 2, z, z + 0.4 + k * 0.33, plain(0x8a6a4c, 0xd9c3a4));
      prism(ccw(arc(THEATRE, 9.6, -55, 125, 16)), z - 0.6, z + 1, plain(0x4b4648, 0x6a6260));
      const shell = ccw(arc([15403.4, 5175.8], 8.8, -55, 125, 14)); for (const q of [shell[0], shell[5], shell[9], shell.at(-1)!]) rod(q, z, q, z + 7, 0.18, 0x9aa0a4); prism(shell, z + 7, z + 7.6, { roof: Roof.PLAIN, wc: 0x8a8e92, rc: 0xa3a7aa, airy: true });
      block(ccw([[15381, 5193], [15388.6, 5198.4], [15416, 5159], [15408.6, 5154]]), 5.6, 0xb9a890, 0x6f6963); plant([[15382, 5193], [15388, 5197], [15414, 5160], [15408, 5156]], z + 5.6, 6, 3701); }
    // ---- the darker shapes of the mosaic and the lanes of the lap pool
    const inlay = (p: P[]) => { const z = Math.max(...p.map(q => heightAt(...q))); prism(ccw(p), z - 0.3, z + 0.05, plain(0x2586bd, 0x2586bd, { airy: true })); };
    for (const p of DEEPS) inlay(curve(p, 4));
    for (const t of [0.2, 0.4, 0.6, 0.8]) inlay(thick([[15497.6 + t * 12, 5186.4 - t * 1.4], [15495 + t * 12, 5165.6 - t * 1.6]], 0.3, false)[0]);
    // ---- footbridges with white rails, the four pavilions on their deck in the middle of the water, islands
    for (const [a, b, w] of BRIDGES) footbridge(a, b, w, 0.5, WOOD, 0xf4f1ea);
    { const z = heightAt(15407, 5226); prism(rect([15407, 5225.6], [0.98, -0.17], 16, 14), z + 0.2, z + 0.7, plain(0x8a6a4c, WOOD)); for (const [x, y] of [[15402, 5229.6], [15410.6, 5230.4], [15403.4, 5221], [15412, 5221.8]]) cabin([x, y], [0.98, -0.17], 6.4, 0x6e625a, false); for (const x of [15399.6, 15407, 15414.4]) for (const y of [5219, 5232]) turn(x, y, [[z - 0.4, 0.2], [z + 0.3, 0.2]], 0x6a5a48); }
    for (const [x, y, w] of [[15391.4, 5219, 7], [15396, 5212.6, 5]]) cabin([x, y], [0.87, -0.5], w, 0x6e625a);
    for (const [x, y] of [[15459.4, 5202], [15464, 5205], [15466.6, 5199.6], [15460, 5207.6], [15473.8, 5193.8], [15482, 5195], [15387.6, 5261.6]]) palm([x, y], 5.5 + hash(Math.round(x), Math.round(y), 3702) * 3);
    for (const [x, y] of [[15461, 5199], [15457, 5204.4], [15467, 5203.6]]) tree([x, y], 2, "leaf", 3703 + Math.round(x), 3);
    fountain([15441.6, 5229.6], 1.8);
    // the curving stair round the children's whirl, the starting blocks of the lap pool
    { const c: P = [15473.6, 5167], o = arc(c, 8.6, 70, 250, 14), i = arc(c, 7, 70, 250, 14), z = heightAt(...c); for (let k = 0; k < 14; k++) prism(ccw([i[k], i[k + 1], o[k + 1], o[k]]), z - 0.4, z + 0.4 + k * 0.05, plain(0xd9cdb8, 0xcdb48e)); turn(...c, [[z, 0.5], [z + 2, 0.5], [z + 2.3, 1.7], [z + 2.6, 0.2]], 0xf8f6f0); }
    for (let k = 0; k < 4; k++) box(15499.6 + k * 2.4, 5187.6 - k * 0.28, [0.99, -0.11], 0.8, 0.8, heightAt(15502, 5187), heightAt(15502, 5187) + 0.5, plain(0x2f6fae));
    // ---- parasols and loungers round the water
    { const hubs: P[] = [[15387, 5250], [15423, 5236], [15460, 5205], [15460, 5185], [15480, 5175], [15502, 5176], [15470, 5146]]; for (const [i, q] of SUN.entries()) { const h = hubs.reduce((a, b) => (Math.hypot(a[0] - q[0], a[1] - q[1]) < Math.hypot(b[0] - q[0], b[1] - q[1]) ? a : b)); shade(q, unit(q, h), "round", 0xf8f6f0, 3710 + i); } }
    for (let k = 0; k < 10; k++) { const a = 0.3 + k * 0.62, q: P = [ROUND[0] + Math.cos(a) * 10.4, ROUND[1] + Math.sin(a) * 10.4]; lounger(q, unit(q, ROUND)); }
    // ---- bars and restaurants of dark shingle among the palms, the canvas cabins behind the theatre
    for (const [x, y, l, w, h, c] of [[15372, 5222.6, 13, 10, 3.4, 0x6a5e58], [15367, 5214.4, 16, 9, 3.4, 0x756760], [15510, 5205, 15, 10, 4, 0x6e564a], [15517.6, 5208.6, 9, 14, 4.6, 0x624c42], [15508, 5196, 9, 8, 3.6, 0x6e564a], [15507, 5220, 8, 7, 3.4, 0x574e4a]])
      block(rect([x, y], y > 5190 && x > 15500 ? [0.62, -0.785] : [0.99, -0.14], l, w), h, 0xb99a74, c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.45 });
    for (let k = 0; k < 4; k++) canopy(rect([15357.6 + k * 4, 5227.4 - k * 0.6], [0.99, -0.14], 3.4, 5.4), 2.7, 0xd9c3a4);
    for (const [x, y, l, w, c] of [[15526, 5184, 14, 9, 0x6e625a], [15530, 5167, 22, 13, 0x8a7a6e], [15523, 5155, 15, 10, 0x6e625a], [15491, 5158.6, 6, 6, 0x6e625a], [15495, 5146, 8, 8, 0x6e625a], [15448, 5157, 9, 12, 0x5f5652], [15443, 5146, 9, 8, 0x5f5652], [15436.6, 5138, 9, 10, 0x6e625a]])
      { const z = block(rect([x, y], [0.62, -0.785], l, w), 3.4, 0xc9b9a0, c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.4 }); if (l > 13) box(x, y, [0.62, -0.785], l * 0.7, w * 0.4, z + 3.4, z + 4, { wc: 0xd9cdb8, rc: 0xcfc0a8, roof: Roof.HIP, slope: 0.3 }); }
    for (const [x, y, w] of [[15497.6, 5123.6, 8], [15495, 5115.4, 10], [15503, 5112, 8], [15487.6, 5108.6, 11], [15494.4, 5104, 7], [15547.6, 5127.6, 9]]) cabin([x, y], [0.81, -0.59], w, 0x574e4a);
    // ---- the lagoon villas: reed roofs over pale walls, each a deck and a slice of the private water
    { const u: P = [0.59, -0.807]; for (let k = 0; k < 9; k++) { const q: P = [15438.4 + k * 6.35, 5127.2 - k * 8.9], w = k % 3 === 1 ? 10.6 : 12.4;
        block(rect(q, u, 10, w), 3.2, 0xe9e4da, 0x9c8466, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.5 }); const z = heightAt(...q); box(q[0], q[1], u, 7, w - 6, z + 4.6, z + 5.6, { wc: 0x8a7458, rc: 0xa89070, roof: Roof.HIP, slope: 0.6 });
        const d: P = [q[0] + 0.807 * (w / 2 + 0.3), q[1] + 0.59 * (w / 2 + 0.3)]; box(d[0], d[1], u, 6.4, 0.2, z, z + 2.4, plain(0x46586a)); for (const e of [-1.6, 1.6]) lounger([d[0] + 0.807 * 1.8 + u[0] * e, d[1] + 0.59 * 1.8 + u[1] * e], [0.807, 0.59]);
        box(d[0] + u[0] * 4.6 + 1.4, d[1] + u[1] * 4.6 + 1, [0.807, 0.59], 4, 0.5, z, z + 1.4, plain(0x4a7a3a, 0x5d9048)); } }
    // ---- the lower garden: the round reed hall, the broad dark-roofed one beside it, huts
    { const c: P = [15526.4, 5078.8], z = heightAt(...c); for (const q of arc(c, 9.6, 0, 330, 11)) rod(q, z, q, z + 3.4, 0.2, 0x7a5a3c); turn(...c, [[z, 5], [z + 2.6, 5]], 0xb99a74); turn(...c, [[z + 3, 11.4], [z + 3.6, 11], [z + 6.4, 5.6], [z + 8.2, 0.3]], 0x665a54); }
    { const p = ccw([[15552.6, 5110], [15578, 5106], [15574, 5080.6], [15551, 5083], [15546, 5095]]), z = heightAt(15562, 5095); block(offset(p, -3), 3.6, 0xb99a74, 0x574e4a, { wall: Wall.GLASS }); for (const q of p) rod(q, z, q, z + 3.8, 0.2, 0x6a5a48); prism(p, z + 3.6, z + 4, { roof: Roof.HIP, slope: 0.3, wc: 0x5a5250, rc: 0x5a5250 }); box(15563, 5095, [0.99, -0.14], 12, 10, z + 6.6, z + 7, { roof: Roof.HIP, slope: 0.5, wc: 0x4e4644, rc: 0x4e4644 }); }
    playground([15520, 5136], 6, 3720);
    // ---- the gate: two white wings of canvas on masts over the two lanes, a guard house
    { const z = heightAt(15350, 5418); for (const [p, tip] of [[[[15337, 5412], [15346, 5421], [15351, 5417], [15345.4, 5405]], [15336, 5411]], [[[15349.6, 5422], [15356, 5433], [15365, 5427.6], [15356.6, 5416.6]], [15366, 5433]]] as [P[], P][]) { prism(ccw(p), z + 7.4, z + 7.9, { roof: Roof.PLAIN, wc: 0xf8f6f0, rc: 0xf4f2ee, airy: true }); prism(ccw([tip, p[1], p[2]]), z + 8.6, z + 8.9, plain(0xf8f6f0, 0xfaf9f6, { airy: true })); for (const q of p) rod([15351, 5419], z + 11, q, z + 7.9, 0.07, 0xb9bec1); }
      rod([15351, 5419], z, [15351, 5419], z + 11.4, 0.35, WHITE); }
    block(rect([15341.6, 5407], [0.6, -0.8], 5, 4), 3, WHITE, 0x8a857f, { wall: Wall.GLASS });
    board(15331, 5411, heightAt(15331, 5411) + 2.6, "ROYAL WINGS", 1.4, 0xf4f1ea, 0x3d5a78);
    // the long row of grey car roofs beside the drive
    for (let k = 0; k < 9; k++) { const q: P = [15368.6 + k * 3.55, 5429 - k * 5.6]; canopy(rect(q, [0.54, -0.84], 5.6, 4.6), 2.7, k % 2 ? 0x8d9194 : 0x9a9ea1, { roof: Roof.METAL }); if (hash(k, 3725) < 0.7) s.car(q[0], q[1], [0.84, 0.54], 3725 + k); }
    // ---- the funfair: the big wheel, the carousel, the swinging ship, the chair ride, bumper cars under stripes, a castle of air
    { const c: P = [15308, 5292], z = heightAt(...c), R = 9, hub = z + 11, at = (a: number, e = 0): P => [c[0] + ALONG[0] * R * Math.cos(a) - ALONG[1] * e, c[1] + ALONG[1] * R * Math.cos(a) + ALONG[0] * e];
      for (let k = 0; k < 16; k++) { const a = k * 0.3927, b = a + 0.3927, h = hub + R * Math.sin(a); rod(c, hub, at(a), h, 0.09, 0xe9ebea); rod(at(a), h, at(b), hub + R * Math.sin(b), 0.2, 0xd9dcdb); box(...at(a, -0.3), ALONG, 1.3, 1.3, h - 1.5, h - 0.2, plain([0x2f8fc0, 0xf0c33c, 0x2f8fc0, 0xd9482f][k % 4], 0xf4f1ea)); }
      for (const e of [-2.4, 2.4]) for (const f of [-4.6, 4.6]) rod([c[0] + ALONG[0] * f - ALONG[1] * e, c[1] + ALONG[1] * f + ALONG[0] * e], z, [c[0] - ALONG[1] * e * 0.3, c[1] + ALONG[0] * e * 0.3], hub, 0.28, 0xd9a020); }
    { const c: P = [15321, 5298], z = heightAt(...c); turn(...c, [[z, 4.6], [z + 0.6, 4.6]], 0xd9482f); turn(...c, [[z, 0.5], [z + 4.4, 0.5]], 0xf0c33c); for (let k = 0; k < 8; k++) { const q: P = [c[0] + Math.cos(k * 0.785) * 3.4, c[1] + Math.sin(k * 0.785) * 3.4]; rod(q, z + 0.6, q, z + 3.6, 0.07, 0xe9ebea); box(...q, [-Math.sin(k * 0.785), Math.cos(k * 0.785)], 1.2, 0.5, z + 1.4, z + 2.2, plain(k % 2 ? 0x8a5a40 : 0xf4f1ea)); }
      for (let k = 0; k < 12; k++) { const a = k * 0.5236; prism(ccw([c, [c[0] + Math.cos(a) * 4.8, c[1] + Math.sin(a) * 4.8], [c[0] + Math.cos(a + 0.5236) * 4.8, c[1] + Math.sin(a + 0.5236) * 4.8]]), z + 3.6, z + 4.2, plain(k % 2 ? 0xc8342b : 0xf8f6f0)); } turn(...c, [[z + 4.2, 2.6], [z + 5.8, 0.1]], 0xc8342b); }
    for (const [c, frame, body] of [[[15330.6, 5306], 0xf0c33c, 0xe58fa8], [[15339.6, 5312.6], 0xd9a020, 0xc8342b]] as [P, number, number][]) { const z = heightAt(...c); for (const e of [-3.4, 3.4]) for (const f of [-2, 2]) rod([c[0] + ALONG[0] * e - ALONG[1] * f, c[1] + ALONG[1] * e + ALONG[0] * f], z, [c[0] - ALONG[1] * f * 0.2, c[1] + ALONG[0] * f * 0.2], z + 8, 0.22, frame); rod(c, z + 8, c, z + 2.6, 0.18, 0xd9dcdb); box(...c, ALONG, 6, 2, z + 1.6, z + 2.8, plain(body, 0xf4f1ea)); for (const e of [-3, 3]) box(c[0] + ALONG[0] * e, c[1] + ALONG[1] * e, ALONG, 1, 1.6, z + 2.4, z + 3.8, plain(body)); }
    { const u: P = [0.72, 0.69], c: P = [15352.4, 5322], z = heightAt(...c); for (let k = 0; k < 8; k++) prism(rect([c[0] + u[0] * (k - 3.5) * 1.8, c[1] + u[1] * (k - 3.5) * 1.8], u, 1.8, 10), z + 3.4, z + 3.8, plain(k % 2 ? 0xc8342b : 0xf4f1ea, k % 2 ? 0xd9482f : 0xf8f6f0, { airy: true })); for (const e of [-6.8, 6.8]) for (const f of [-4.6, 4.6]) rod([c[0] + u[0] * e - u[1] * f, c[1] + u[1] * e + u[0] * f], z, [c[0] + u[0] * e - u[1] * f, c[1] + u[1] * e + u[0] * f], z + 3.5, 0.12, 0x9aa0a4); for (let k = 0; k < 5; k++) box(c[0] - 4 + k * 2.2, c[1] - 8 + (k % 2) * 1.6, u, 1.4, 1, z, z + 0.8, plain([0x2f6fae, 0xf0c33c, 0xd9482f][k % 3])); }
    { const c: P = [15366, 5334], z = block(rect(c, [0.72, 0.69], 8, 7), 2.6, 0xc8342b, 0x2f6fae, { wall: Wall.PLAIN }); for (const e of [-3.4, 3.4]) for (const f of [-2.9, 2.9]) turn(c[0] + 0.72 * e - 0.69 * f, c[1] + 0.69 * e + 0.72 * f, [[z + 2.6, 0.8], [z + 3.8, 0.7], [z + 4.6, 0.1]], 0x2f6fae); box(...c, [0.72, 0.69], 8.4, 3, z + 3.8, z + 4.2, plain(0x3f9a4f, 0x4aa05a, { airy: true })); }
    // ---- the aquapark: the cobra's bowl, two steel towers, the striped racers, loops of every colour
    { const c: P = [15334, 5395], z = heightAt(...c); for (let r = 0; r < 4; r++) for (let k = 0; k < 26; k++) { const a = k * 0.2417, b = a + 0.245, q = (rad: number, t: number): P => [c[0] + Math.cos(t) * rad * 1.1, c[1] + Math.sin(t) * rad], lift = 0.6 + (r + 1) * (r + 1) * (0.2 + 0.16 * Math.max(0, Math.cos(a - 0.7))), col = hash(r >> 1, (k + r) >> 1, 3730) < 0.5 ? 0xc8342b : (k + r) % 3 ? 0xf4efe4 : 0xd9b48c;
        prism(ccw([q(1.6 + r * 2.1, a), q(3.7 + r * 2.1, a), q(3.7 + r * 2.1, b), q(1.6 + r * 2.1, b)]), z + lift - 0.4, z + lift + 0.4, plain(col)); }
      // the snake's neck rises over the rim; its spread hood, yellow eyes and forked tongue look down into the bowl
      rod([15346, 5403], z, [15345, 5402], z + 8, 1.2, 0xc8342b); prism(ccw([[15340, 5402.6], [15343, 5405.4], [15348, 5403], [15349.6, 5399], [15345, 5399.6]]), z + 8, z + 9.4, plain(0xf4efe4, 0xc8342b)); prism(ccw([[15341.6, 5400.6], [15344.6, 5402], [15346, 5399], [15342.6, 5397.4]]), z + 9, z + 10.6, plain(0xc8342b, 0xb02c24));
      for (const e of [-1, 1]) turn(15343 + e * 1.1, 5398.6 + e * 0.6, [[z + 10.6, 0.45], [z + 11.2, 0.35]], 0xf0c33c); for (const e of [-0.7, 0.7]) rod([15342.6, 5397.4], z + 9.4, [15340.4 + e, 5394.8 - e * 0.5], z + 8.4, 0.16, 0x8f1d25);
      for (let k = 0; k < 6; k++) turn(c[0] - 6 + k * 2.6, c[1] - 8 + k * 0.4, [[z, 0.18], [z + 1.4 + k * 0.3, 0.18]], 0x9aa0a4); }
    const scaffold = (q: P, w: number, h: number) => { if (!on(q)) return; const z = heightAt(...q), u: P = [0.74, 0.67], at = (a: number, b: number): P => [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b], c4: P[] = [at(-w / 2, -w / 2), at(w / 2, -w / 2), at(w / 2, w / 2), at(-w / 2, w / 2)];
      for (let f = 0; f <= h - 2.5; f += 2.5) { for (let i = 0; i < 4; i++) { const a = c4[i], b = c4[(i + 1) % 4]; rod(a, z + f, a, z + f + 2.5, 0.16, 0xb9bec1); rod(a, z + f, b, z + f + 2.5, 0.09, 0xb9bec1); } box(...q, u, w, w, z + f + 2.3, z + f + 2.5, plain(0x9aa0a4, 0xc9ced0, { airy: true })); } box(...q, u, w + 0.8, w * 0.8, z + h + 2, z + h + 2.3, plain(0xc9a36a, 0xd9b98a)); for (const e of c4) rod(e, z + h, e, z + h + 2, 0.1, 0xb9bec1); };
    scaffold([15319.6, 5380], 7, 10); scaffold([15337.6, 5370], 5, 7.5);
    const striped = (p: [number, number, number][], a: number, b: number, w: number) => {
      const l = bend(p, 12), z = heightAt(l.at(-1)![0], l.at(-1)![1]);
      for (let i = 0; i + 1 < l.length; i++) {
        const [x0, y0, z0] = l[i], [x1, y1, z1] = l[i + 1]; if (Math.hypot(x1 - x0, y1 - y0) < 0.05 || !on([x0, y0])) continue;
        add({ k: "limb", from: [x0, y0, z + z0 + w / 2], to: [x1, y1, z + z1 + w / 2], r0: w / 2, r1: w / 2, c: Math.floor(i / 3) % 2 ? b : a, dark: true });
        if (i % 16 === 8 && z0 > 1.4) turn(x0, y0, [[heightAt(x0, y0), 0.18], [z + z0, 0.18]], 0xdfe3e4);
      }
    };
    // out of the orange ball, down past the bowl; the white loops; the chequered figure of eight
    { const c: P = [15320.6, 5389.6], z = heightAt(...c); turn(...c, [[z + 6, 1], [z + 6.8, 2.8], [z + 8.6, 3.6], [z + 10.4, 2.8], [z + 11.2, 0.6]], 0xe0662c); rod(c, z, c, z + 6.4, 0.5, 0xb9bec1); }
    striped([[15320, 5383, 10], [15320.6, 5389.6, 8], ...coil([15326, 5394], 4.2, 200, -1.1, 6.6, 1.6), [15330, 5396, 1]], 0xe0662c, 0xf8f8f4, 1.8);
    striped([[15317, 5381, 10], ...coil([15310, 5376], 3.8, 30, 1.25, 8.6, 4), ...coil([15304, 5361], 4, 70, -1.2, 3.4, 1.2), [15300, 5354, 0.4]], 0xf8f8f4, 0xe3e6e6, 1.8);
    striped([[15321, 5378, 10], ...coil([15325.6, 5370], 4.6, 120, -1, 8.6, 5), ...coil([15331, 5362.6], 4.8, 120, 1.1, 4.6, 1.6), [15326, 5356, 1], [15317, 5349, 0.4]], 0xc8342b, 0xf8f8f4, 1.9);
    for (const [k, c] of [0x2f6fae, 0xf0c33c, 0xc8342b, 0xf8f8f4, 0x2f6fae, 0xf0c33c].entries()) slide([[15314.6 + k * 1.1, 5379 - k * 0.4, 10], [15312 + k * 1.25, 5368 - k * 0.4, 5.6], [15309.6 + k * 1.3, 5359 - k * 0.3, 2.4], [15308 + k * 1.35, 5351.6 - k * 0.2, 0.3]], c, 1.1);
    slide([[15323, 5379, 10], [15322.6, 5366, 6], [15318.4, 5358, 2.4], [15316.6, 5349, 0.3]], 0xf0c33c, 1.6);
    slide([[15300, 5373, 4], [15295, 5364, 3], [15292.6, 5355, 1], [15298, 5350, 0.3]], 0xf4f1ea, 2);
    // the green and yellow coils from the second tower
    slide([[15337, 5372, 7.5], ...coil([15349.6, 5371.4], 3.6, 180, -1.1, 6.6, 3.6), ...coil([15343, 5361], 3.8, 70, 1.15, 3, 0.6), [15338, 5353, 0.3]], 0x3f9a6f, 1.7, true);
    slide([[15338, 5368, 7.5], ...coil([15350.4, 5360.4], 3.8, 120, -1.1, 6, 3.4), ...coil([15345.6, 5351], 4, 60, -1.15, 2.8, 0.6), [15339, 5348, 0.3]], 0xf2d24a, 1.7, true);
    // the children's splash pool with its painted tower, the small pool with slides of its own
    { const c: P = [15355, 5378], z = heightAt(...c); box(...c, [0.9, -0.43], 5, 4, z, z + 2.4, plain(0x2f8fc0, 0xf0c33c)); for (const e of [-1.8, 1.8]) for (const f of [-1.4, 1.4]) rod([c[0] + e, c[1] + f], z + 2.4, [c[0] + e, c[1] + f], z + 4.6, 0.14, 0xd9482f); box(...c, [0.9, -0.43], 5.4, 4.4, z + 4.6, z + 5, { roof: Roof.HIP, slope: 0.6, wc: 0xe0662c, rc: 0xe0662c }); turn(c[0] - 4, c[1] + 4, [[z, 0.16], [z + 3.4, 0.16], [z + 3.6, 1.6], [z + 4.2, 0.1]], 0xf8f6f0); turn(c[0] + 6, c[1] + 2, [[z, 0.16], [z + 2.4, 0.16], [z + 2.6, 1.2], [z + 3, 0.1]], 0xd9482f);
      slide([[15354, 5376, 2.6], [15350.6, 5375, 1.2], [15348, 5377, 0.3]], 0xf0c33c, 1.2); slide([[15357, 5377, 2.6], [15360, 5374, 1.2], [15363, 5374, 0.3]], 0x3f9a4f, 1.2); slide([[15355, 5380, 2.6], [15354, 5383.6, 1], [15351, 5385, 0.3]], 0xd9482f, 1.2); }
    scaffold([15282.4, 5346], 3.6, 5); slide([[15282, 5345, 5], ...coil([15278.6, 5340.6], 3, 90, 1.1, 4, 1.4), [15284, 5336, 0.3]], 0xf0a02c, 1.3, true); for (const [e, c] of [[0, 0xd9482f], [1.5, 0xf0c33c], [3, 0x2f6fae]]) slide([[15283.6 + e, 5345.4 + e * 0.4, 5], [15285.6 + e, 5341 + e * 0.4, 2.4], [15287.4 + e, 5336.6 + e * 0.4, 0.3]], c, 1.2);
    // bars under brown roofs, a fountain ring, parasols round the park's pools
    for (const [x, y, l, w] of [[15297, 5321, 11, 9], [15308, 5316.4, 13, 9], [15328, 5327, 10, 8], [15290.6, 5313, 8, 7]]) block(rect([x, y], [0.82, -0.57], l, w), 3.2, 0xc9a98a, 0x7a564a, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.45 });
    fountain([15343.6, 5325], 1.6);
    for (const [i, q] of ([[15296, 5351], [15298, 5345], [15300.6, 5335.4], [15306.6, 5334], [15312.6, 5333], [15318.6, 5334], [15324, 5341], [15330, 5335.4], [15338, 5334], [15344, 5334.6], [15354, 5335], [15362, 5345], [15368, 5349], [15376, 5356], [15375, 5363], [15368, 5366], [15341, 5378], [15340, 5385], [15350, 5392], [15357, 5392], [15366, 5386], [15276, 5327], [15281, 5323], [15288, 5322], [15296, 5336]] as P[]).entries()) shade(q, unit(q, [15320, 5350]), "round", 0xf8f6f0, 3740 + i);
    // ---- the beach: the pergola restaurant behind its dark-roofed bar, the canvas pavilions, curtained cabins, loungers at the water
    { const z = block(ccw([[15544.6, 5054], [15555, 5058.6], [15556.4, 5052], [15547, 5048.6]]), 3.6, 0xc9a98a, 0x5a504c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.4 }), p = ccw([[15544, 5049], [15556.6, 5057], [15565, 5046.6], [15551.4, 5039]]); for (const q of p) rod(q, z, q, z + 3.2, 0.14, 0xd9cdb8); s.slats(p, 3.2, 0xe3d6bc, 1.1); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) table([15549 + i * 3.4 + j * 3.6, 5048.6 + i * 1.6 - j * 4.4], 0xf8f6f0, i + j); }
    for (const [i, q] of BEACH_BLOCKS.entries()) { if (!on(q)) continue; const z = floor(q), p = rect(q, ALONG, 6.2, 5); for (const c of p) rod(c, z, c, z + 2.6, 0.09, 0xd9cdb8); prism(p, z + 2.6, z + 2.85, { roof: Roof.PLAIN, wc: 0xf4f1ea, rc: i % 2 ? 0xf6f3ec : 0xfaf9f6, airy: true }); box(...q, SEAWARD, 5, 0.3, z + 2.85, z + 2.95, plain(0xd9d4ca, 0xd9d4ca, { airy: true })); for (const e of [-1.5, 1.5]) lounger([q[0] + ALONG[0] * e + 1.1, q[1] + ALONG[1] * e - 1.8], SEAWARD); }
    for (const q of CABANAS) { cabin(q, ALONG, 3.2, 0xf4f1ea); const z = floor(q); for (const e of [-1.5, 1.5]) box(q[0] + ALONG[0] * e, q[1] + ALONG[1] * e, SEAWARD, 2.8, 0.14, z + 0.3, z + 2.5, plain(0xf8f6f0, 0xf8f6f0, { airy: true })); }
    for (const [a, b, n] of [[[15588, 5030], [15630, 5054], 12], [[15596, 5024], [15624, 5040], 7], [[15510, 4999], [15536, 4990], 6]] as [P, P, number][]) for (let k = 0; k < n; k++) lounger([a[0] + ((b[0] - a[0]) * k) / (n - 1), a[1] + ((b[1] - a[1]) * k) / (n - 1)], SEAWARD);
    // ---- the pier: an arrow's head with parasols along its barbs, the flag mast
    for (const [i, q] of ([[15608, 4974], [15611.4, 4971.6], [15615, 4970], [15618.6, 4968.4], [15613.6, 4974.4], [15626.6, 4986.6], [15627.6, 4982.4], [15628.4, 4978], [15629, 4973.6], [15624, 4975.6], [15620, 4973]] as P[]).entries()) shade(q, SEAWARD, "round", 0xf8f6f0, 3750 + i);
    { const q: P = [15622, 4967.4]; rod(q, 0.9, q, 10.6, 0.14, 0xd9dcdb); box(q[0] + 1.1, q[1], [1, 0], 2, 0.08, 9, 10.4, plain(0xc8342b, 0xc8342b, { airy: true })); }
    flags([[15549, 5071], [15556, 5074.6]], 3);
    crowd(KIDNEY, 8, 3761); crowd(ccw([[15438, 5150], [15466, 5156], [15452, 5176], [15440, 5180]]), 10, 3762); crowd(ccw([[15296, 5334], [15372, 5340], [15366, 5366], [15300, 5352]]), 22, 3763); crowd(ccw([[15292, 5296], [15362, 5320], [15354, 5334], [15290, 5312]]), 14, 3764); crowd(ccw([[15390, 5262], [15434, 5262], [15430, 5280], [15396, 5280]]), 10, 3765); crowd(ccw([[15512, 5000], [15610, 5052], [15600, 5066], [15506, 5030]]), 26, 3766); crowd(HEAD, 10, 3767);
  },
};
