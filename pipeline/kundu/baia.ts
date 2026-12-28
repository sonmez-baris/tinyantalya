// Baia Lara: two pairs of white-banded petals of blue glass round their lift drums, joined by a terracotta rotunda, on white terraces; below
// them the figure-of-eight pool with its lap lanes, the lake houses on their winding pool, the white aquapark across the drive, a solar
// carport by the tennis courts, pergolas under white canvas, the thatch beach and a square pier. Satellite images of 2026; looks from the hotel's and tour operators' photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xfaf9f6, CANVAS = 0xf3eee2, TIMBER = 0x8a4f36, TERRA = 0xb0603a, GLASS = 0xa9d8ea, DECK = 0xe9e3d6;
/** The four petals, each from the lift drum it hangs on. */
const PETALS: P[][] = ([
  [[15686.4, 5467.6], [15681.7, 5466.6], [15676.9, 5466.3], [15672.1, 5466.9], [15667.8, 5468.1], [15663.8, 5470], [15660.1, 5472.4], [15656.9, 5475.3], [15654.2, 5478.8], [15656.8, 5481.3], [15659.7, 5483.5], [15662.9, 5485.2], [15666.3, 5486.7], [15670, 5487.6], [15673.7, 5488.1], [15678.3, 5487.9], [15682.8, 5487], [15687, 5485.4], [15694.3, 5481.9], [15697, 5473]],
  [[15706.5, 5469.9], [15709.1, 5466.1], [15711, 5462], [15712.1, 5457.6], [15712.5, 5453.8], [15712.4, 5450.1], [15711.8, 5446.4], [15710.8, 5442.9], [15709.3, 5439.6], [15707.5, 5436.5], [15703.5, 5438.3], [15699.9, 5440.8], [15696.7, 5443.9], [15694, 5447.4], [15691.8, 5451.2], [15690.2, 5455.7], [15689.4, 5460.5], [15689.3, 5465.3], [15697, 5473]],
  [[15728.6, 5508.2], [15728.2, 5514.3], [15728.2, 5518.9], [15729, 5523.4], [15730.5, 5527.7], [15732.3, 5531], [15734.6, 5534], [15737.2, 5536.8], [15740, 5539], [15743, 5541], [15746.3, 5542.5], [15748.5, 5538.7], [15750.1, 5534.6], [15751.1, 5530.3], [15751.3, 5525.9], [15750.9, 5521.5], [15749.6, 5516.8], [15747.7, 5512.5], [15745, 5508.4], [15737, 5503]],
  [[15745, 5505], [15750.6, 5503.1], [15754.7, 5500.6], [15758.3, 5497.4], [15761.1, 5494], [15763.4, 5490.2], [15765.1, 5486.1], [15766, 5481.8], [15766.3, 5477.5], [15762.7, 5476.9], [15759.1, 5476.7], [15755.5, 5477], [15751.8, 5477.8], [15748.3, 5479.1], [15744.9, 5480.8], [15741.3, 5483.5], [15738.1, 5486.8], [15735.5, 5490.6], [15731.5, 5497.5], [15737, 5503]],
] as P[][]).map(ccw);
const DRUM: P = [15712.8, 5493], LIFTS: P[] = [[15695.5, 5471.8], [15739.5, 5501.5]];
/** The white terraces at the foot of the building: south-west of the drive, north-west, between drive and north petal, and the eastern one. */
const DECKS: P[][] = ([
  [[15654, 5481], [15665, 5468], [15700, 5422], [15710, 5416], [15722, 5428], [15727, 5446], [15723, 5462], [15714, 5473], [15699, 5479], [15686, 5488], [15665, 5489]],
  [[15647, 5503], [15655, 5489], [15672, 5490], [15692, 5486], [15696, 5503], [15689, 5509], [15683, 5516], [15678, 5529], [15668, 5521]],
  [[15702, 5553], [15728, 5563], [15743, 5556], [15749, 5544], [15733, 5530], [15732, 5512], [15722, 5512], [15715, 5521], [15714, 5533], [15705, 5542]],
  [[15734, 5546], [15750, 5547], [15767, 5525], [15790, 5493], [15800, 5479], [15811, 5461], [15800, 5458], [15780, 5459], [15765, 5462], [15753, 5472], [15736, 5486], [15734, 5512]],
] as P[][]).map(ccw);
/** The main pool: a bulb, a waist round the lap basin and a second bulb. */
const MAIN: P[] = [[15776, 5415], [15777, 5421], [15781, 5426], [15787, 5428], [15794, 5426], [15799, 5421], [15801, 5414], [15805, 5409], [15811, 5403], [15819, 5397], [15823, 5390], [15823, 5381], [15825, 5372], [15827, 5360], [15831, 5353], [15836, 5348], [15837, 5342], [15835, 5338], [15829, 5336], [15823, 5338], [15821, 5343], [15822, 5348], [15819, 5353], [15815, 5352], [15810, 5359], [15809, 5368], [15807, 5377], [15802, 5381], [15796, 5380], [15792, 5379], [15787, 5389], [15793, 5389], [15797, 5393], [15797, 5397], [15793, 5401], [15786, 5403], [15780, 5405], [15777, 5409]];
const INNER: P[] = [[15780, 5415], [15782, 5422], [15788, 5424.5], [15794, 5422], [15797, 5416], [15799, 5409], [15806, 5402], [15815, 5396], [15819, 5389], [15819.5, 5379], [15822, 5365], [15824, 5356], [15829, 5350], [15833, 5345], [15832, 5341], [15827, 5340], [15824.5, 5344], [15826, 5349], [15822, 5355], [15816, 5357], [15813, 5362], [15813, 5372], [15810, 5380], [15804, 5385], [15797, 5384], [15794, 5387], [15799, 5391], [15800.5, 5398], [15796, 5404], [15788, 5407], [15783, 5409]];
/** The deeper blue shapes painted on its floor. */
const DEEPS: P[][] = [[[15785, 5415], [15789, 5416], [15792, 5411], [15794, 5405], [15789, 5409], [15785, 5411]], [[15802, 5392], [15807, 5394], [15812, 5389], [15815, 5380], [15814, 5371], [15818, 5364], [15815, 5360], [15811, 5365], [15810, 5374], [15808, 5381], [15804, 5386]], [[15828, 5345], [15831, 5346], [15831.5, 5342], [15829, 5340.5]]];
const LAP: P[] = [[15779, 5382], [15788, 5388.5], [15815.5, 5347.5], [15807, 5342]], CURVED: P[] = [[15710, 5411], [15716, 5417], [15721, 5423], [15726, 5429], [15732, 5427.5], [15729, 5420], [15723, 5413], [15715, 5406]];
/** The pool that winds under the lake houses' terraces. */
const LAKE: P[] = [[15810.3, 5290.3], [15816.1, 5294.5], [15818.2, 5299.1], [15817.6, 5305.1], [15814.2, 5308.8], [15809.2, 5312.1], [15805.8, 5317], [15804.7, 5323.4], [15801.9, 5326.3], [15795.9, 5329.5], [15793.8, 5332.2], [15790.5, 5336.1], [15787.5, 5337.1], [15782.8, 5341.6], [15780.7, 5347.2], [15781, 5355.5], [15779.6, 5360.2], [15777.3, 5363], [15772.2, 5366.3], [15765.2, 5370.5], [15760.3, 5376.3], [15757.5, 5383.2], [15756.8, 5385.7], [15755.1, 5389], [15751.6, 5390], [15745.6, 5393.6], [15740.1, 5391.1], [15752.9, 5372.2], [15756.2, 5374.2], [15777.3, 5344.4], [15774.3, 5341.4], [15789.4, 5319.6], [15793.6, 5321.6], [15807.7, 5300.8], [15804.8, 5299.2]];
const SPLASH: P[] = [[15615, 5572], [15623, 5580.5], [15639, 5578.5], [15654.5, 5560], [15640, 5545], [15628, 5557]];
/** The beach boardwalk on to the pier, and its square platform. */
const BOARDWALK: P[] = [[15853, 5307], [15868, 5290], [15884, 5274], [15908, 5234]], GANGWAY: P[] = ccw([[15906, 5233], [15909.5, 5235.5], [15941.5, 5183], [15938, 5181]]), PLATFORM: P[] = ccw([[15934, 5163.5], [15941, 5183.5], [15961, 5180], [15957, 5159]]);
/** Where paths run through the gardens. */
const PATHS: P[][] = [[[15738, 5462], [15752, 5445], [15766, 5434], [15770, 5428]], [[15766, 5434], [15777, 5439], [15790, 5439], [15806, 5432], [15818, 5417], [15828, 5400]], [[15766, 5434], [15768, 5415], [15771, 5402]], [[15832, 5385], [15836, 5370], [15844, 5357], [15851, 5344], [15854, 5330], [15853, 5316], [15853, 5308]], [[15853, 5308], [15840, 5309], [15827, 5307], [15818, 5300]], [[15853, 5309], [15870, 5308], [15887, 5311]], [[15887, 5311], [15889, 5285]]];

/** The paving round the main pool, and everything else of the gardens that no tree stands on. */
const PAVING: P[] = [[15767, 5412], [15772, 5431], [15789, 5436], [15803, 5429], [15810, 5414], [15822, 5403], [15831, 5392], [15832, 5370], [15837, 5358], [15844, 5348], [15844, 5334], [15832, 5328], [15818, 5329], [15806, 5338], [15798, 5340], [15783, 5362], [15773, 5381], [15772, 5390], [15786, 5399], [15772, 5399]];
const OPEN: P[][] = [PAVING, arc([15766, 5434], 7.5, 0, 340, 16), arc([15853, 5308], 6, 0, 340, 16), ...PATHS.flatMap(l => thick(l, 5.6, true))];

export const baia: Resort = {
  name: "baia", zone: ZONES.baia,
  decks: [{ p: ccw([[15768, 5436], [15815, 5432], [15845, 5345], [15830, 5325], [15800, 5332], [15768, 5382]]) }],
  pools: [
    { p: MAIN, c: C.AZURE, rim: 1.1 }, { p: INNER, rim: 0, bathers: false }, { p: LAP, rim: 0.8 }, { p: CURVED }, { p: LAKE, rim: 0.8 },
    { p: [[15803.6, 5271], [15808, 5275], [15817, 5273], [15809.5, 5262], [15804.5, 5265.5]], c: C.AZURE }, { p: [[15853, 5392], [15861, 5397], [15868, 5388], [15860, 5382]] }, { p: arc([15840, 5405], 6.2, 0, 340, 18), c: C.AZURE }, { p: SPLASH },
  ],
  courts: [
    { kind: "tennis", at: [15680.5, 5578.5], u: [0.55, -0.835], l: 32, w: 13.6, fence: 3.2 }, { kind: "tennis", at: [15693, 5589], u: [0.55, -0.835], l: 32, w: 13.6, fence: 3.2 },
    { kind: "basket", at: [15707.5, 5596.5], u: [0.55, -0.835], l: 20, w: 12, round: C.HARD, inner: C.HARD }, { kind: "football", at: [15833, 5292], u: [0.87, 0.5], l: 34, w: 17, round: C.LAWN },
  ],
  lots: [{ l: [[15651.5, 5612], [15675, 5636]], full: 0.8 }, { l: [[15662, 5606], [15685, 5629]], full: 0.55 }],
  edges: [
    { l: [[15820, 5236], [15672, 5445], [15653, 5470], [15606, 5524.5], [15577, 5548]], kind: "wall", h: 2, c: 0xe9e4da }, { l: [[15821, 5239], [15674, 5446], [15655, 5472], [15608, 5526], [15581, 5548]], kind: "hedge", h: 2.6, w: 2 },
    { l: [[15577, 5549], [15633, 5596.5], [15687, 5644], [15704, 5621]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[15707, 5619], [15935, 5304], [15945, 5290]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[15708, 5615], [15934, 5302]], kind: "hedge", h: 2.4, w: 1.8 },
    { l: [[15611, 5578], [15621, 5589], [15646, 5584], [15670, 5553], [15675, 5540]], kind: "fence", h: 1.4, c: 0xe9e4da }, { l: [[15886, 5273], [15860, 5250], [15838, 5236], [15822, 5236]], kind: "hedge", h: 1.2 },
  ],
  rows: [
    { l: [...MAIN.slice(0, 15)], side: 1, step: 3.4, kind: "bare" }, { l: [...MAIN.slice(15, 24)], side: 1, step: 3.2, c: WHITE }, { l: [...MAIN.slice(30), MAIN[0]], side: 1, step: 3, c: WHITE },
    { l: [[15793.5, 5375], [15805, 5375.5], [15806, 5364]], side: 1, step: 3.2, kind: "bare" }, { l: [[15738.5, 5392], [15750, 5391], [15759, 5379], [15763, 5372], [15776, 5367], [15781, 5358], [15782, 5348], [15795, 5332]], side: 1, step: 4.4, c: WHITE },
    { l: [[15819, 5306], [15820, 5297], [15812, 5289]], side: 1, step: 3, c: WHITE }, { l: [[15853, 5399], [15860, 5403]], side: 1, step: 2.6, kind: "bare" }, { l: [[15851, 5389], [15859, 5378]], side: -1, step: 2.6, kind: "bare" },
    { l: [[15709, 5410], [15720, 5424], [15727, 5433]], side: -1, step: 3, kind: "bare" },
  ],
  fields: [
    { p: ccw([[15861, 5226], [15884, 5258], [15899, 5236], [15876, 5212]]), u: [0.85, 0.53], dx: 3.5, dy: 5, kind: "thatch", c: 0x95897a },
    { p: ccw([[15886, 5268], [15908, 5288], [15937, 5254], [15910, 5237]]), u: [0.85, 0.53], dx: 3.5, dy: 5, kind: "thatch", c: 0x95897a },
  ],
  piers: [{ p: GANGWAY }, { p: PLATFORM, rail: true }],
  lamps: [...PATHS.slice(0, 6), BOARDWALK, [[15909, 5231], [15939, 5184]]],
  palmRows: [[[15640, 5590], [15657, 5564], [15669, 5550], [15680, 5542]], [[15650, 5598], [15666, 5572], [15678, 5559], [15689, 5548]], [[15756, 5436], [15771, 5422]], [[15846, 5318], [15847, 5306], [15862, 5290], [15878, 5272]], [[15860, 5318], [15860, 5307], [15873, 5292], [15886, 5279]], [[15772, 5434], [15766, 5418], [15767, 5402]], [[15816, 5326], [15828, 5318], [15840, 5312]]],
  tree: (x, y, r, k) => (OPEN.some(q => inside(q, x, y)) || (x > 15720 && y > 5290 && y < 5460 && k > 0.72) ? null : x > 15848 && x < 15880 && y > 5296 && y < 5368 ? null : y < 5300 && y > 5235 ? "palm" : x < 15660 && y > 5500 ? (k < 0.5 ? "palm" : "pine") : k < 0.3 ? "palm" : k < 0.38 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // the drive from the junction to the circle before the door, its red kerbs, the court round it
    paint(ccw([[15672, 5527], [15683, 5550], [15699, 5553], [15714, 5538], [15715, 5520], [15708, 5511], [15694, 5507], [15683, 5514]]), C.PAVERS);
    const drive: P[] = [[15642, 5598], [15658, 5568], [15670, 5555], [15684, 5546], [15692, 5540]]; way(drive, 11.4, C.TERRACE); way(drive, 9, C.PAVERS); way(arc([15695, 5529], 13, 0, 360, 36), 6.4, C.PAVERS); paint(arc([15695, 5529], 10, 0, 340, 30), C.LAWN); paint(arc([15695, 5529], 6, 0, 340, 24), C.BEDS); ring(arc([15695, 5529], 3, 0, 340, 16), 1.2, C.MARBLE);
    // the service lanes inside both walls
    way([[15612, 5524], [15652, 5475], [15692, 5424], [15732, 5373], [15776, 5314], [15815, 5262], [15824, 5250]], 4.5, C.CONCRETE); way([[15712, 5606], [15750, 5554], [15800, 5484], [15824, 5446], [15868, 5386], [15920, 5313], [15928, 5300]], 4.5, C.CONCRETE);
    // lawns
    for (const p of [[[15724, 5418], [15738, 5460], [15752, 5448], [15766, 5430], [15772, 5412], [15770, 5390], [15752, 5396], [15734, 5396]], [[15799, 5332], [15828, 5332], [15846, 5346], [15851, 5328], [15851, 5308], [15820, 5304], [15796, 5316]], [[15812, 5272], [15822, 5300], [15848, 5305], [15884, 5272], [15874, 5258], [15846, 5246], [15826, 5254]], [[15856, 5305], [15887, 5305], [15886, 5276], [15880, 5278]], [[15892, 5300], [15908, 5300], [15920, 5298], [15902, 5286], [15892, 5286]], [[15808, 5424], [15826, 5424], [15846, 5400], [15836, 5386], [15825, 5396]]] as P[][]) paint(ccw(p), C.LAWN);
    // paving round the pools, the aquapark's sun deck, the event floor, the club's red path
    paint(ccw(PAVING), C.PAVE);
    paint(ccw([[15736, 5392], [15752, 5397], [15764, 5376], [15784, 5366], [15786, 5345], [15800, 5330], [15814, 5309], [15818, 5292], [15808, 5289], [15770, 5345]]), C.KORDON);
    paint(ccw([[15608, 5577], [15621, 5590], [15647, 5584], [15672, 5549], [15652, 5520], [15628, 5541], [15612, 5560]]), C.PLAZA);
    paint(ccw([[15605, 5528], [15626, 5548], [15650, 5522], [15632, 5509]]), C.PLAZA);
    paint(ccw([[15849, 5379], [15857, 5403], [15872, 5391], [15862, 5376]]), C.KORDON);
    way([[15832, 5413], [15840, 5413], [15848, 5418]], 2.6, C.TERRACE);
    for (const p of PATHS) way(p, 3.4, C.KORDON);
    way([[15738, 5464], [15756, 5436]], 5, C.KORDON);
    for (const [q, r] of [[[15766, 5434], 7], [[15853, 5308], 5.5]] as [P, number][]) { paint(arc(q, r, 0, 340, 24), C.KORDON); paint(arc(q, 2.4, 0, 340, 14), C.LAWN); }
    // the courts' red ground, the sand and the boards over it
    paint(ccw([[15664, 5587], [15689, 5608], [15708, 5586], [15686, 5560]]), C.CLAY);
    paint(ccw([[15826, 5232], [15843, 5250], [15876, 5258], [15892, 5278], [15920, 5300], [15945, 5292], [15978, 5250], [16020, 5165], [15935, 5096], [15850, 5200]]), C.SAND);
    way(BOARDWALK, 3, C.WOOD); way([[15884, 5274], [15893, 5286], [15925, 5300]], 1.6, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, heightAt, on, clear, slide, coil, footbridge, fountain, flags, playground, crowd, plain, palm, lounger, shade, cabin, solar, car, coach, rail, rooms } = s;
    const g = heightAt(DRUM[0], DRUM[1]), F = 3.3, BRIM = 24.2, TOP = 30.8;
    const band = (p: P[], z0: number, z1: number, o = plain(WHITE)) => { for (const q of thick([...p, p[0]], 0.7, false)) prism(q, z0, z1, o); };
    // ---- the petals: blue glass, a white slab at every floor, pale rails, the wide brim under the two top floors, a crown of white roof
    for (const [i, p] of PETALS.entries()) {
      const upper = offset(p, -1.3), wide = offset(p, 0.9);
      prism(p, g - 2, g + BRIM, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: GLASS, rc: WHITE, floor: F, bright: true });
      for (let f = 0; f < 6; f++) { const z = g + 4.4 + f * F; prism(wide, z - 0.34, z + 0.34, plain(WHITE, WHITE, { bright: true })); if (f < 5) for (const q of thick([...wide, wide[0]], 0.14, false)) prism(q, z + 0.6, z + 1.15, plain(0x9fc4d4, 0xd4e8ee, { airy: true })); }
      walk([...p, p[0]], 4.2, 2, (x, y, dx, dy) => { if (on([x, y])) box(x + dy * 0.2, y - dx * 0.2, [dx, dy], 0.45, 0.5, g, g + BRIM, plain(0xdfe6e8)); });
      prism(offset(p, 2), g + BRIM - 0.3, g + BRIM + 0.6, plain(WHITE, CANVAS, { bright: true }));
      prism(upper, g + BRIM, g + TOP, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: GLASS, rc: WHITE, floor: F, bright: true });
      prism(offset(upper, 0.8), g + BRIM + F - 0.2, g + BRIM + F + 0.2, plain(WHITE, WHITE, { bright: true }));
      walk([...upper, upper[0]], 4.2, 1, (x, y, dx, dy) => { if (on([x, y])) box(x + dy * 0.15, y - dx * 0.15, [dx, dy], 0.4, 0.4, g + BRIM, g + TOP, plain(0xdfe6e8)); });
      prism(offset(p, -0.2), g + TOP, g + TOP + 0.8, plain(WHITE, WHITE, { bright: true })); prism(offset(p, -1.8), g + TOP + 0.8, g + TOP + 0.95, plain(0xc4c0b6));
      // the lit rooms behind the balconies and in the two floors above the brim
      rooms([...p, p[0]], g + 4.74, 5, F); rooms([...upper, upper[0]], g + BRIM + 0.6, 2, F - 0.4);
      // the machines on the roof
      const [a, u] = ([[[15671, 5477.5], [0.98, -0.2]], [[15701, 5453], [0.1, 1]], [[15741, 5525], [0.2, 1]], [[15755, 5489], [0.82, -0.57]]] as [P, P][])[i];
      box(...a, u, 9, 4.6, g + TOP + 0.95, g + TOP + 1.4, plain(0x9aa0a4, 0xc9ced0)); for (let k = 0; k < 6; k++) box(a[0] + u[0] * (k % 3 - 1) * 2.6 - u[1] * ((k / 3 | 0) - 0.5) * 2.2, a[1] + u[1] * (k % 3 - 1) * 2.6 + u[0] * ((k / 3 | 0) - 0.5) * 2.2, u, 1.8, 1.4, g + TOP + 1.4, g + TOP + 2.3, plain(0xbfc4c6, k % 2 ? 0xe9ebea : 0xaab0b3));
    }
    // terracotta walls where the petals meet the middle
    for (const l of [[[15687, 5485.6], [15694.5, 5482]], [[15706.4, 5470], [15710.4, 5463.5]], [[15728.6, 5508.2], [15728.2, 5517]], [[15731.5, 5497.5], [15736.5, 5489.5]]] as P[][]) for (const q of thick(l, 1.2, false)) prism(q, g, g + BRIM - 0.3, plain(TERRA));
    // the lift drums, each crowned with an open white ring
    for (const c of LIFTS) { const p = ccw(arc(c, 6.4, 0, 342, 19)); prism(p, g - 1, g + 35, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xf1efe8, rc: 0xd9d6cc }); band(arc(c, 6.6, 0, 342, 19), g + 33.4, g + 34.2); for (let a = 200; a <= 340; a += 28) { const r = (a * Math.PI) / 180; box(c[0] + Math.cos(r) * 6.4, c[1] + Math.sin(r) * 6.4, [-Math.sin(r), Math.cos(r)], 1.4, 0.3, g + 31.6, g + 33, plain(GLASS)); } for (let a = 0; a < 360; a += 45) { const q: P = [c[0] + Math.cos((a * Math.PI) / 180) * 5.6, c[1] + Math.sin((a * Math.PI) / 180) * 5.6]; rod(q, g + 35, q, g + 37.4, 0.24, WHITE); } for (const q of thick(arc(c, 6, 0, 360, 24), 1.3, false)) prism(q, g + 37.4, g + 38.2, plain(WHITE, WHITE, { airy: true })); }
    // the glazed links between drums and rotunda
    for (const [c, i] of [[LIFTS[0], 0], [LIFTS[1], 1]] as [P, number][]) { const u = unit(c, DRUM), q = thick([c, [c[0] + u[0] * 13, c[1] + u[1] * 13]], 9, false)[0]; prism(q, g - 1, g + 20 + i, { wall: Wall.CURTAIN, roof: Roof.PANEL, wc: 0x6c9fbc, rc: 0xc9ced0 }); }
    // ---- the rotunda: glass and terracotta fins, a colonnade at the top under the broad terracotta cornice, a flat white roof with its ribs
    { const circle = (r: number, n = 40) => ccw(arc(DRUM, r, 0, 360 - 360 / n, n - 1)), at = (a: number, r: number): P => [DRUM[0] + Math.cos((a * Math.PI) / 180) * r, DRUM[1] + Math.sin((a * Math.PI) / 180) * r];
      prism(circle(17), g - 2, g + 15.4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x70a6c4, rc: DECK });
      for (let a = 0; a < 360; a += 24) box(...at(a, 17.1), [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 3.4, 0.8, g + 4.6, g + 15.4, plain(TERRA)); for (let a = 12; a < 360; a += 12) rod(at(a, 17.2), g, at(a, 17.2), g + 15.4, 0.14, 0xdfe6e8);
      for (const z of [g + 4.4, g + 8.1, g + 11.8]) band(circle(17.2), z - 0.25, z + 0.25, plain(z < g + 5 ? WHITE : 0xdfe8ea, WHITE, { bright: true }));
      prism(circle(18.2), g + 15.4, g + 16, plain(WHITE, WHITE, { bright: true })); prism(circle(15.4), g + 16, g + 19.6, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: 0x9cc8dc, rc: DECK, floor: 3.6 });
      for (let a = 0; a < 360; a += 10) rod(at(a, 17.4), g + 16, at(a, 17.4), g + 19.6, 0.28, WHITE); band(circle(17.7), g + 16.9, g + 17.1, plain(0xdfe6e8, 0xdfe6e8, { airy: true }));
      prism(circle(19), g + 19.6, g + 20.4, plain(TERRA, TERRA)); prism(circle(19.6), g + 20.4, g + 21.4, plain(TERRA, 0xc98a5c)); prism(circle(16), g + 21.4, g + 23, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xf1efe8, rc: CANVAS });
      for (let a = 10; a < 360; a += 36) box(...at(a, 9), [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], 11, 0.5, g + 23, g + 23.2, plain(0x8d8a84)); }
    // the pointed glass porch over the door
    { const p = ccw([[15699, 5508], [15700.5, 5517], [15705, 5524], [15710, 5517], [15711, 5510]]); prism(p, g + 7.2, g + 7.8, plain(WHITE)); prism(offset(p, -0.9), g + 7.8, g + 9, { roof: Roof.PYRAMID, wc: 0xbfd6de, rc: 0x8fb4c4 }); for (const q of p) rod(q, g, q, g + 7.2, 0.3, TERRA); board(15708, 5510, g + 3, "BAIA", 1.4, 0x6a4a34, WHITE); }
    // ---- the white terraces, their parapets, planted skylights
    for (const p of DECKS) { const z = block(p, 4.6, 0xf1ede3, DECK, { wall: Wall.PLAIN }); band(p, z + 4.6, z + 5.3); }
    for (const [x, y] of [[15668, 5478], [15680, 5458], [15692, 5438], [15705, 5424], [15719, 5443], [15652, 5499], [15664, 5512], [15678, 5498], [15710, 5548], [15724, 5555], [15737, 5546], [15757, 5530], [15768, 5513], [15778, 5498], [15787, 5484], [15800, 5468], [15772, 5468], [15760, 5471], [15752, 5480], [15774, 5483], [15746, 5551]] as P[]) if (![...PETALS].some(p => p.some(q => Math.hypot(q[0] - x, q[1] - y) < 4))) { const z = heightAt(x, y) + 4.6; box(x, y, [0.8, 0.6], 2.6, 2.6, z, z + 0.45, plain(0x5b6167, 0x4a5a48)); turn(x, y, [[z + 0.45, 0.8], [z + 1.3, 1], [z + 1.9, 0.2]], 0x4f8a48); }
    // the terrace of the restaurant behind the rotunda, under it the white awning with its palms
    for (let k = 0; k < 14; k++) { const q: P = [15718 + (k % 5) * 3 + Math.floor(k / 5) * 1.6, 5469 + (k % 5) * 2.2 - Math.floor(k / 5) * 4]; const z = heightAt(...q) + 4.6; if (on(q)) { turn(...q, [[z, 0.1], [z + 0.8, 0.1]], 0x6d5a48); turn(...q, [[z + 0.8, 0.8], [z + 0.9, 0.8]], WHITE); } }
    { const p = ccw([[15721, 5466], [15743, 5478], [15751, 5468], [15728, 5455]]); prism(p, heightAt(15735, 5467) + 4.2, heightAt(15735, 5467) + 4.8, plain(WHITE, 0xfbfaf7)); for (const q of p) rod(q, heightAt(...q), q, heightAt(...q) + 4.2, 0.2, WHITE); for (const q of [[15731, 5465], [15739, 5468]] as P[]) palm(q, 8.5); }
    // ---- the long curved pergola below the eastern terrace, white louvres on dark frames
    { const o: P[] = [[15748, 5464], [15756, 5455.5], [15766, 5449.5], [15778, 5445.5], [15791, 5444.5], [15804, 5446.5], [15816, 5451]], i: P[] = [[15754, 5470], [15763, 5463], [15772, 5459], [15781, 5457], [15791, 5456.5], [15803, 5458], [15813, 5461.5]];
      for (let k = 0; k + 1 < o.length; k++) { const m: P = [(o[k][0] + o[k + 1][0]) / 2, (o[k][1] + o[k + 1][1]) / 2], n: P = [(i[k][0] + i[k + 1][0]) / 2, (i[k][1] + i[k + 1][1]) / 2]; for (const [a, b, c, d] of [[o[k], m, n, i[k]], [m, o[k + 1], i[k + 1], n]]) { const z = heightAt(...a) + 3.6; prism(ccw([[a[0] * 0.96 + b[0] * 0.04, a[1] * 0.96 + b[1] * 0.04], [b[0] * 0.92 + a[0] * 0.08, b[1] * 0.92 + a[1] * 0.08], [c[0] * 0.92 + d[0] * 0.08, c[1] * 0.92 + d[1] * 0.08], [d[0] * 0.96 + c[0] * 0.04, d[1] * 0.96 + c[1] * 0.04]]), z, z + 0.3, plain(CANVAS, CANVAS, { airy: true })); rod(a, heightAt(...a), a, z, 0.16, 0x6d6258); rod(a, z + 0.3, d, z + 0.3, 0.14, 0x6d6258); } } }
    // ---- the lake houses: three two-storey blocks on the winding pool, their terraces, the two wooden bridges
    for (const p of [[[15724, 5384], [15736, 5391], [15752, 5371], [15740, 5362.5]], [[15744, 5361], [15756, 5369], [15774.5, 5343.5], [15763, 5335.5]], [[15760, 5336], [15773, 5344.5], [15790, 5319], [15777.5, 5311]], [[15780.5, 5308.5], [15793, 5317], [15808.5, 5295.5], [15796.5, 5287]]] as P[][]) {
      const q = ccw(p), z = block(q, 6.8, 0xf1ece0, 0xe6ded0, { wall: Wall.FLATS, floor: 3.4 }); band(q, z + 6.8, z + 7.4); const [a, b, c, d] = p, u = unit(b, c), l = Math.hypot(c[0] - b[0], c[1] - b[1]), n: P = [-u[1], u[0]];
      for (let t = 1.6; t < l - 1; t += 2.6) { const w: P = [b[0] + u[0] * t + n[0] * 1.3, b[1] + u[1] * t + n[1] * 1.3]; if (on(w)) box(...w, n, 2.4, 2.3, z + 3.2, z + 3.45, plain(WHITE)); box(w[0] + u[0] * 1.3, w[1] + u[1] * 1.3, n, 2.5, 0.18, z, z + 4.2, plain(WHITE)); lounger(w, n); }
      for (const w of [[(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2]] as P[]) box(...w, u, 3, 2, z + 6.8, z + 7.8, plain(0xbfc4c6, 0xd9dcdb)); }
    footbridge([15750, 5370.5], [15761, 5377.5], 3, 0.5, 0x8a5a3c, TIMBER); footbridge([15788, 5317.5], [15801.5, 5326.5], 3, 0.5, 0x8a5a3c, TIMBER);
    // ---- the main pool: the painted deeps, the lane lines, the white footbridge, the loungers on its tongue of paving
    for (const p of DEEPS) { const q = curve(p, 4), z = heightAt(...p[0]); if (on(p[0])) prism(q, z, z + 0.04, plain(0x2f86bd)); }
    for (let k = 1; k < 5; k++) { const a: P = [15780.6 + k * 1.75, 5380.6 + k * 1.3], b: P = [15806.6 + k * 1.7, 5342 + k * 1.15]; for (const q of thick([a, b], 0.45, false)) if (on(a)) prism(q, heightAt(...a), heightAt(...a) + 0.05, plain(0x2f6f9e)); }
    footbridge([15806.5, 5357.5], [15815, 5350.5], 2.4, 0.5, WHITE, WHITE); for (const q of [[15798, 5376.5], [15801.5, 5374], [15804, 5370]] as P[]) shade(q, [0.87, 0.5], "round", WHITE, 810 + q[0]);
    for (const q of [[15771, 5416], [15773, 5426], [15780, 5432], [15792, 5432], [15803, 5423], [15808, 5415], [15775, 5396], [15782, 5396.5], [15775, 5388], [15786, 5371], [15792, 5361], [15839, 5339], [15834, 5332], [15826, 5332], [15814, 5334], [15808, 5338]] as P[]) shade(q, unit(q, [15805, 5380]), "round", WHITE, 830 + q[0]);
    // ---- the rows of white canvas on timber bows: between lap pool and lake houses, along the far side of the main pool
    const bow = (q: P, u: P, l: number, w: number, h = 2.9) => { if (!on(q)) return; const n: P = [-u[1], u[0]], z = heightAt(...q) + h; canopy(rect(q, u, l, w - 0.5), h, CANVAS, {}, TIMBER); for (const e of [-w / 2, w / 2]) box(q[0] + n[0] * (e - Math.sign(e) * 0.15), q[1] + n[1] * (e - Math.sign(e) * 0.15), u, l + 0.5, 0.28, z, z + 0.55, plain(TIMBER)); };
    const bows = (a: P, b: P, l: number, n: number) => { const u = unit(a, b), d = Math.hypot(b[0] - a[0], b[1] - a[1]) / n; for (let k = 0; k < n; k++) { const q: P = [a[0] + u[0] * d * (k + 0.5), a[1] + u[1] * d * (k + 0.5)]; bow(q, [-u[1], u[0]], l, d - 0.35); for (const e of [-1.2, 1.2]) lounger([q[0] + u[0] * e, q[1] + u[1] * e], [-u[1], u[0]]); } };
    bows([15771.5, 5377], [15800, 5334], 8, 13); bows([15806.5, 5427], [15812, 5408], 5.4, 4); bows([15828, 5388], [15831.5, 5362], 5.4, 7); bows([15833, 5358], [15840.5, 5349], 5.4, 3);
    // ---- the wooden pergola restaurants east of the pool, their white rooflights
    for (let k = 0; k < 8; k++) bow([15853.5 + k * 1.95, 5366 - k * 2.95], [0.83, 0.56], 9, 3.2, 3.4);
    for (let k = 0; k < 4; k++) bow([15864.5 + k * 1.9, 5368 - k * 2.9], [0.83, 0.56], 5, 3.1, 3.4);
    for (let k = 0; k < 9; k++) bow([15865.5, 5338 - k * 3.3], [1, 0], 9, 3.1, 3.4);
    for (let k = 0; k < 8; k++) bow([15876, 5340 - k * 3.3], [1, 0], 5.4, 3.1, 3.4);
    for (const q of [[15857, 5357.5], [15861.5, 5351], [15867, 5344.5], [15869.5, 5337.5], [15870.5, 5330], [15871, 5322.5]] as P[]) { if (!on(q)) continue; const z = heightAt(...q); box(...q, [0.9, 0.44], 3.4, 3.4, z + 3.6, z + 5, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: WHITE, rc: 0xd4e6ea }); }
    for (let k = 0; k < 24; k++) table([15850 + (k % 4) * 3.6 + Math.floor(k / 4) * 2.4, 5360 - Math.floor(k / 4) * 7.4 - (k % 4)], 0xf4f1ea, k, TIMBER);
    // the pointed white dome by the pool, the round white sail, the little pavilion in the round pool
    { const p = curve([[15840.5, 5378], [15845, 5382.5], [15852, 5378], [15856.5, 5364], [15847, 5368], [15841, 5373]], 5), z = heightAt(15848, 5373); if (on([15848, 5373])) { prism(p, z - 0.5, z + 3, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: WHITE, rc: WHITE }); prism(offset(p, -1.4), z + 3, z + 3.6, plain(0xbcd8e2, 0xa9ccdb)); prism(offset(p, -3.4), z + 3.6, z + 4.3, plain(0xbcd8e2, 0xc4e0e8)); } }
    { const q: P = [15883, 5340.5], z = heightAt(...q), p = curve([[15879, 5345], [15884, 5347], [15886, 5341], [15888.5, 5336], [15881, 5335], [15878.5, 5340]], 4); if (on(q)) { for (const w of [[15880, 5337], [15886, 5338], [15883, 5345]] as P[]) rod(w, z, w, z + 3.6, 0.16, WHITE); prism(p, z + 3.6, z + 4, plain(CANVAS, CANVAS, { airy: true })); turn(...q, [[z + 4, 3.2], [z + 5.4, 1.4], [z + 6.6, 0.15]], CANVAS); } }
    { const q: P = [15840, 5405], z = heightAt(...q); if (on(q)) { turn(...q, [[z, 0.3], [z + 2.8, 0.3]], WHITE); turn(...q, [[z + 2.8, 3.4], [z + 3.4, 2.4], [z + 4.2, 0.15]], WHITE); } }
    // ---- the children's club: white with an orange face, its striped shade, the playground on the lawn
    { const p = ccw([[15832.5, 5422], [15839, 5428], [15856, 5408], [15849.5, 5402.5]]), z = block(p, 4.2, 0xf4f1ea, WHITE, { wall: Wall.GLASS }); for (const q of thick([[15832.5, 5422], [15849.5, 5402.5]], 0.5, false)) prism(q, z + 2.8, z + 4.2, plain(0xe8883a)); board(15845, 5409, z + 4.3, "MINI CLUB", 1.3, 0xc8572a, WHITE); }
    block(ccw([[15826, 5432], [15833, 5438], [15841, 5429], [15834, 5423.5]]), 3.6, WHITE, 0xf4f1ea);
    for (let k = 0; k < 6; k++) canopy(rect([15816 + k * 1.5, 5438 - k * 1.75], [0.77, 0.64], 9, 1.6), 2.9, k % 2 ? CANVAS : 0xd9d4ca);
    playground([15828, 5416], 5, 850); playground([15819, 5424], 4, 851);
    // ---- the service houses north of the club: two white pavilions, the long grey roof, the kitchen's white wing
    block(ccw([[15889.5, 5312], [15899.5, 5312], [15899.5, 5323], [15889.5, 5323]]), 4.6, WHITE, 0xf4f2ec); block(ccw([[15900.5, 5312], [15910, 5312], [15910, 5323], [15900.5, 5323]]), 4.6, WHITE, 0xf4f2ec);
    block(ccw([[15890, 5301], [15911, 5301], [15911, 5312], [15890, 5312]]), 3.6, 0xe9e4da, 0xaaa6a0, { roof: Roof.METAL }); block(ccw([[15911, 5309], [15918, 5303], [15924, 5310], [15917, 5316]]), 3.4, WHITE, 0xefece4);
    block(ccw([[15890, 5325], [15905, 5324], [15908, 5329], [15899, 5347], [15890, 5345]]), 3.6, 0xeee9de, 0xe3ddd0); block(ccw([[15895, 5345], [15899.5, 5346], [15899.5, 5329], [15896, 5329]]), 4.6, WHITE, WHITE);
    // ---- across the drive: the white aquapark with its deeper lap basin, two towers under umbrellas and windmills, white and striped flumes
    { const z = heightAt(15632, 5565), lane: P[] = [[15634, 5551], [15640.5, 5545.5], [15654.5, 5560], [15648, 5566]]; if (on(lane[0])) { prism(ccw(lane), heightAt(...lane[0]), heightAt(...lane[0]) + 0.04, plain(0x3f9fcf)); for (let k = 1; k < 5; k++) { const t = k / 5; for (const q of thick([[15634 + 14 * t, 5551 + 15 * t], [15640.5 + 14 * t, 5545.5 + 14.5 * t]], 0.35, false)) prism(q, heightAt(...lane[0]) + 0.04, heightAt(...lane[0]) + 0.07, plain(0xcfeef2)); } }
      const crown = (q: P, h: number) => { if (!on(q)) return; for (const [dx, dy] of [[-1.9, -1.9], [1.9, -1.9], [1.9, 1.9], [-1.9, 1.9]]) rod([q[0] + dx, q[1] + dy], z, [q[0] + dx, q[1] + dy], z + h + 3, 0.18, WHITE); box(...q, [0.8, 0.6], 4.6, 4.6, z + h, z + h + 0.35, plain(0x3f7fb8, WHITE)); turn(...q, [[z + h + 3, 3], [z + h + 3.8, 2], [z + h + 4.4, 0.3]], 0xf4efe2); rod(q, z + h + 4, q, z + h + 6, 0.2, WHITE); const hub = z + h + 6.6; for (let k = 0; k < 8; k++) rod(q, hub, [q[0] + Math.cos(k * 0.785) * 1.7, q[1]], hub + Math.sin(k * 0.785) * 1.7, 0.32, k % 2 ? WHITE : 0xd9dcdb); };
      crown([15632, 5567], 7.4); crown([15625.5, 5563], 5.4); footbridge([15626, 5563], [15632, 5567], 1.6, 0.2, WHITE, 0x3f7fb8);
      const striped = (p: [number, number, number][], w: number) => { for (let k = 0; k + 1 < p.length; k += 2) { const piece = p.slice(k, k + 3); slide(piece, (k / 2) % 2 ? 0x2f5f9e : WHITE, w, true); } };
      striped(coil([15626, 5571], 3.6, -60, 1.5, 7, 1.4), 1.4);
      slide([[15632, 5567, 7.8], ...coil([15637, 5571], 3.4, 200, 1.3, 6.6, 1), [15641, 5566, 0.3]], 0xf2ecd8, 1.5);
      slide([[15631, 5565, 7.8], ...coil([15633, 5557.5], 3.6, 110, -1.2, 5.6, 1), [15640, 5555.5, 0.3]], WHITE, 1.4);
      slide([[15625, 5561, 5.6], ...coil([15624, 5556], 2.6, 90, 1.2, 4, 0.6)], 0xf2ecd8, 1.2);
      slide([[15634, 5569, 7.4], [15642, 5572, 3.6], [15647, 5568.5, 0.4]], WHITE, 1.3); slide([[15635, 5567, 7.4], [15643, 5570, 3.6], [15648.5, 5566, 0.4]], 0x8fcf5a, 1.3);
      for (const q of [[15620, 5569], [15618, 5572.5]] as P[]) { rod(q, z, q, z + 2.6, 0.14, 0xb9a47a); turn(...q, [[z + 2.4, 1.6], [z + 2.6, 1.5], [z + 3.5, 0.1]], 0xb9a47a); } }
    // turquoise parasols and loungers round it and over the sun deck
    for (const [a, b, n] of [[[15611, 5569], [15627, 5553], 6], [[15626, 5585.5], [15640, 5583], 4], [[15644, 5580], [15663, 5556], 7]] as [P, P, number][]) for (let k = 0; k < n; k++) shade([a[0] + ((b[0] - a[0]) * k) / (n - 1), a[1] + ((b[1] - a[1]) * k) / (n - 1)], unit([a[0], a[1]], [15635, 5562]), "round", 0x35b0bc, 860 + k);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) shade([15645 + i * 4.6 + j * 3.6, 5542 + i * 4.8 - j * 4.6], [-0.7, 0.71], (i + j) % 2 ? "bare" : "round", 0x35b0bc, 870 + i * 4 + j);
    // ---- the open-air show ground: rows of white chairs before a stage with its lighting truss
    for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { const q: P = [15611.5 + i * 2.1 + j * 1.45, 5537 + i * 1.9 - j * 1.6]; if (on(q) && j !== 4) box(...q, [0.67, 0.74], 1.5, 0.6, heightAt(...q), heightAt(...q) + 0.7, plain(0xd9dcdb, WHITE)); }
    { const u: P = [0.74, -0.67], m: P = [15630, 5519.5], z = heightAt(...m), at = (a: number, b: number): P => [m[0] + u[0] * a - u[1] * b, m[1] + u[1] * a + u[0] * b]; prism(rect(m, u, 16, 8), z - 0.5, z + 1.1, plain(0x4b5056, 0x6d6862)); for (const a of [-7.6, 7.6]) for (const b of [-3.6, 3.6]) rod(at(a, b), z, at(a, b), z + 6.4, 0.18, 0x9aa0a4); for (const b of [-3.6, 3.6]) rod(at(-7.6, b), z + 6.4, at(7.6, b), z + 6.4, 0.18, 0x9aa0a4); for (const a of [-7.6, -2.5, 2.5, 7.6]) rod(at(a, -3.6), z + 6.4, at(a, 3.6), z + 6.4, 0.14, 0x9aa0a4); }
    block(ccw([[15591.5, 5557], [15603, 5570], [15610, 5563], [15599, 5551]]), 4, WHITE, 0xf4f3ee, { roof: Roof.METAL }); block(ccw([[15579, 5548], [15590, 5559], [15598, 5551], [15587, 5540]]), 3.6, 0xd9d4ca, 0x8d9498, { roof: Roof.METAL }); block(ccw([[15601, 5546], [15610, 5556], [15618, 5549], [15609, 5540]]), 3.4, WHITE, 0xaeb4b6, { roof: Roof.METAL });
    block(ccw([[15621, 5512], [15629, 5503], [15637, 5510], [15629, 5518]]), 3.2, 0xe9e4da, 0x6d7378);
    // ---- the drive: the flower garden in the circle, flags, the gatehouse; the kiosks along the south wall
    fountain([15695, 5529], 2.2); for (let k = 0; k < 6; k++) palm([15695 + Math.cos(k * 1.05) * 8, 5529 + Math.sin(k * 1.05) * 8], 7 + (k % 3), 880 + k, 2.2); for (let k = 0; k < 18; k++) { const q: P = [15695 + Math.cos(k * 0.35) * 4.6, 5529 + Math.sin(k * 0.35) * 4.6]; if (on(q)) turn(...q, [[heightAt(...q), 0.8], [heightAt(...q) + 0.5, 0.6]], [0xd9482f, 0xf0c33c, 0xfaf9f6][k % 3]); }
    flags([[15652, 5584], [15662, 5570]], 5, [0xf4f4f0, 0x2f5f9e, 0x8a4f36]);
    block(rect([15653, 5600.5], [0.55, -0.835], 6, 4), 3, WHITE, TERRA, { roof: Roof.HIP, slope: 0.4 });
    for (const q of [[15668, 5464], [15678, 5451], [15688, 5437.5]] as P[]) cabin(q, [0.6, -0.8], 4.6, 0x7a5a48, false);
    car(15650, 5579, [0.55, -0.835], 885, 0xf4f4f2); coach(15724, 5592, [0.58, -0.81], 9, 0xf4f5f3);
    // ---- by the courts: the white sports house, the solar carport with its rows of panels
    block(ccw([[15684, 5612], [15697, 5622], [15713.5, 5603.5], [15702, 5593]]), 4.4, WHITE, 0xf4f2ec, { wall: Wall.GLASS });
    { const p = ccw([[15649, 5610.5], [15678.5, 5638.5], [15696.5, 5624], [15659.5, 5591.5]]), z = heightAt(15672, 5615); if (on([15672, 5615])) { prism(p, z + 3.4, z + 3.6, plain(0xaeb4b6, 0xc3c8ca, { airy: true })); solar(p, z + 3.6, [0.75, 0.66], 3.4); for (const q of [...p, [15664, 5624.5], [15687, 5631.5], [15678, 5608], [15654.5, 5601]] as P[]) rod(q, heightAt(...q), q, z + 3.4, 0.18, 0xd9dcdb); } }
    // ---- the beach restaurant: white walls, two rows of slatted roofs, the awning on its sea side
    { const u: P = [0.84, 0.54], n: P = [-0.54, 0.84], m: P = [15855, 5268], at = (a: number, b: number): P => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b], p = rect(m, u, 34, 22), z = heightAt(...m); if (on(m)) { block(rect(at(-9, 3), u, 14, 12), 4, WHITE, 0xf4f2ec, { wall: Wall.GLASS }); for (const q of p) rod(q, z, q, z + 4, 0.16, WHITE); for (let k = 0; k < 9; k++) for (const [b, h] of [[-5.6, 3.6], [5.6, 4.4]]) prism(rect(at(-15.1 + k * 3.78, b), u, 3.4, 10.4), z + h, z + h + 0.3, { roof: Roof.PANEL, wc: WHITE, rc: k % 2 ? 0xb9bcc0 : 0xc6c9cc }); for (let k = 0; k < 12; k++) table(at(-14 + k * 2.6, -8 + (k % 2) * 3.4), 0xf4f1ea, k); canopy(rect(at(4, -13.5), u, 20, 3.4), 2.8, WHITE); } }
    // ---- the beach: water sports huts and boats to the west, brown pavilions to the east, buoys and the lifeguard's chair
    canopy(ccw([[15849, 5216], [15855, 5222], [15866, 5207], [15859.5, 5202]]), 2.8, 0xb9bcae); block(ccw([[15854, 5222], [15859, 5227], [15864.5, 5220], [15860, 5216]]), 2.6, WHITE, 0xf4f3ee);
    for (const [x, y, c] of [[15846, 5209, 0xc8372d], [15853, 5199, 0xf4f4f2]] as [number, number, number][]) { const u: P = [0.55, -0.83]; if (on([x, y])) { const z = heightAt(x, y); box(x, y, u, 7.4, 2.4, z, z + 0.9, plain(WHITE, c)); box(x + u[0] * 4.4, y + u[1] * 4.4, u, 1.6, 1.4, z + 0.1, z + 0.8, plain(WHITE, c)); box(x - u[0] * 1.2, y - u[1] * 1.2, u, 2.4, 1.6, z + 0.9, z + 1.5, plain(0x5b6167, WHITE)); } }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) cabin([15927 + j * 4.7 + i * 6.4, 5266 + j * 4.2 - i * 6.2], [0.85, 0.53], 4.2, 0x8a6a4c);
    { const q: P = [15903, 5226], z = heightAt(...q); if (on(q)) { for (const e of [-0.8, 0.8]) rod([q[0] + e, q[1]], z, [q[0], q[1]], z + 2.6, 0.1, 0x8a5a3c); box(...q, [1, 0], 1.6, 1.6, z + 2.6, z + 2.9, plain(0xc8372d)); box(...q, [1, 0], 1.9, 1.9, z + 4, z + 4.2, plain(0xc8372d)); } }
    // ---- the pier: a post-and-rope walkway to the square deck, four straw pyramids along its east side, parasols and loungers
    rail([[15906, 5233], [15938, 5181]], 0xf4f1ea, 0.05); rail([[15909.5, 5235.5], [15941.5, 5183]], 0xf4f1ea, 0.05);
    { const u: P = [0.33, -0.944], v: P = [0.985, 0.17], o: P = [15938, 5182], at = (a: number, b: number): P => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
      for (let k = 0; k < 4; k++) { const q = at(3.2 + k * 5, 17.5); prism(rect(q, u, 3.4, 3.4), 3.1, 3.3, { roof: Roof.HIP, slope: 0.75, wc: 0x9a7a52, rc: 0x9a7a52 }); for (const e of [-1.5, 1.5]) for (const f of [-1.5, 1.5]) rod([q[0] + e, q[1] + f], 0.9, [q[0] + e, q[1] + f], 3.1, 0.1, 0x7a5a3c); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q = at(3.6 + i * 4.6, 2.8 + j * 4.6); rod(q, 0.9, q, 2.9, 0.08, 0xe9e2d4); turn(...q, [[2.9, 1.5], [3.1, 1.45], [3.6, 0.1]], WHITE); for (const e of [-1, 1]) lounger([q[0] + v[0] * 0.3 + u[0] * e, q[1] + v[1] * 0.3 + u[1] * e], v); }
      for (const [a, b] of [[20.2, 4], [20.2, 10], [-0.6, 6], [-0.6, 12]]) box(...at(a, b), v, 2, 0.7, 0.9, 1.3, plain(0x2f6fae)); }
    // people in the pools' surroundings, on the terraces, the beach and the pier
    crowd(ccw([[15772, 5430], [15806, 5432], [15830, 5396], [15812, 5404], [15790, 5432]]), 10, 91); crowd(ccw([[15777, 5374], [15784, 5380], [15806, 5345], [15798, 5340]]), 14, 92); crowd(ccw([[15864, 5224], [15886, 5256], [15898, 5238], [15878, 5214]]), 16, 93); crowd(PLATFORM, 10, 94); crowd(ccw([[15676, 5540], [15700, 5552], [15712, 5536], [15690, 5520]]), 8, 95); crowd(ccw([[15640, 5540], [15652, 5552], [15668, 5536], [15655, 5524]]), 10, 96);
    for (const q of [[15820, 5290], [15826, 5272], [15868, 5298], [15876, 5290]] as P[]) if (clear(...q, 1)) palm(q, 9);
  },
};
