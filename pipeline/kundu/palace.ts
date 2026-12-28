// Delphin Palace, Lara, as repainted in 2025: two bent wings in pale sage and copper whose ends step down in round balconies, mint domes over
// two glass drums, the white round hall, the striped pools, the amphitheatre, the slides, the Aqua Serenity children's park across the lane,
// the white awnings on blue walks and the pier. Read off satellite images of 2026; looks from photographs of 2025 (entrance, facades, pools).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, slice, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const SAGE = 0xcbd8b8, COPPER = 0xb4663c, OCHRE = 0xc0703f, GREEN = 0x5e7c5c, MINT = 0x8fc4a2, PALE = 0xbcdfc6, WHITE = 0xf4f2ea;
/** Towards the sea, and along the shore. */
const SEA: P = [0.572, -0.82], SHORE: P = [0.82, 0.572];
/** The two wings of the house, back to back. */
const WEST = ccw([[14746, 4871], [14763, 4866], [14779, 4860], [14788, 4856], [14796, 4847], [14801, 4838], [14807, 4825], [14810, 4816], [14809, 4804], [14810, 4788], [14812, 4780], [14830, 4776], [14836, 4797], [14834, 4810], [14831, 4823], [14826, 4835], [14815, 4850], [14806, 4862], [14797, 4872], [14786, 4878], [14779, 4883], [14767, 4884], [14754, 4886], [14746, 4887]]);
const EAST = ccw([[14831, 4823], [14838, 4825], [14848, 4819], [14859, 4818], [14876, 4818], [14884, 4819], [14884, 4835], [14864, 4837], [14850, 4841], [14838, 4848], [14830, 4857], [14820, 4871], [14815, 4880], [14813, 4888], [14813, 4898], [14816, 4912], [14819, 4921], [14799, 4929], [14793, 4908], [14793, 4899], [14797, 4886], [14797, 4872], [14806, 4862], [14815, 4850], [14826, 4835]]);
/** An end that steps down: towards `u`, the lowest floor reaching `from`, the highest `to` (both measured along `u`); `span`: how the end wall runs across. */
interface End { u: P; from: number; to: number; span: [number, number] }
const WEST_ENDS: End[] = [{ u: [-1, 0], from: -14746, to: -14771, span: [4872, 4885] }, { u: [0, -1], from: -4777, to: -4800, span: [14812, 14830] }];
const EAST_ENDS: End[] = [{ u: [0, 1], from: 4928, to: 4901, span: [14797, 14814] }, { u: [1, 0], from: 14884, to: 14857, span: [4820, 4834] }];
/** The white hall with its chequered roof. */
const HALL = ccw([[14873.8, 4818.8], [14882.5, 4826], [14900, 4822.5], [14903.8, 4820], [14903.8, 4814], [14917.5, 4796], [14912.5, 4791], [14907.5, 4787.5], [14900, 4787], [14889, 4790], [14880, 4795], [14874, 4802.5], [14872, 4809]]);
/** The pools: the long relax pool behind the house, the round-armed one under the hall, the great one, the narrow one among the palms. */
const RELAX: P[] = [[14761, 4845], [14767, 4850], [14771, 4854], [14776, 4857], [14778, 4850], [14776, 4847], [14783, 4842], [14790, 4838], [14794, 4832], [14793, 4826], [14798, 4822], [14800, 4818], [14795, 4816], [14793, 4811], [14801, 4808], [14797, 4797], [14796, 4792], [14790, 4794], [14789, 4799], [14785, 4802], [14786, 4808], [14784, 4811], [14785, 4820], [14782, 4824], [14780, 4831], [14775, 4831], [14773, 4838], [14766, 4844]];
const CRESCENT: P[] = [[14868.8, 4798.8], [14873.8, 4798.5], [14878.1, 4793.8], [14880, 4788.1], [14879.6, 4781], [14877.2, 4777], [14872.5, 4774.4], [14863.8, 4772.5], [14862.8, 4768.5], [14863.1, 4764.4], [14858.8, 4763.8], [14852.5, 4766.8], [14850.2, 4770], [14851.2, 4773.1], [14846.2, 4777.2], [14844.2, 4781.9], [14845, 4785.6], [14850, 4788.1], [14861.2, 4787.5], [14862.8, 4785.2], [14863.2, 4782.5], [14866.5, 4781.2], [14870.2, 4781.8], [14872.5, 4784], [14872.5, 4788.8], [14870.2, 4790.8], [14868.2, 4792.5]];
const GREAT: P[] = [[14867.5, 4766.5], [14880, 4765.5], [14892.5, 4762.9], [14893, 4759], [14889.8, 4758.1], [14889.8, 4753.8], [14895.6, 4753.1], [14898.1, 4750], [14900.2, 4753.8], [14900.8, 4758.1], [14905, 4759.5], [14907.8, 4757.5], [14908.2, 4752.5], [14913.5, 4749.4], [14910, 4747.2], [14910, 4737.5], [14919, 4736.5], [14919.4, 4724], [14913.1, 4723.8], [14911.5, 4720.6], [14905.8, 4715], [14906.9, 4711.2], [14902, 4709.2], [14900, 4715.6], [14896.9, 4715], [14898.2, 4708.1], [14896.2, 4704], [14891.5, 4702.5], [14887.8, 4704.8], [14885.6, 4711.2], [14884.8, 4715], [14880, 4716], [14877.5, 4718.8], [14872.5, 4719.4], [14873.2, 4721.5], [14875.8, 4722.5], [14876.2, 4728.8], [14881.5, 4729.4], [14882.5, 4732.5], [14881.2, 4736.2], [14882.5, 4739.4], [14882, 4747.5], [14879.8, 4748.1], [14879.2, 4751.2], [14875, 4755], [14870, 4754.4], [14869, 4750], [14863.8, 4750], [14860.6, 4751.9], [14860, 4755], [14860, 4758.1], [14862.5, 4760], [14867, 4760.6]];
const LAP: P[][] = [rect([14959, 4760.2], unit([14951, 4771], [14967, 4750]), 26, 4.2), rect([14980.5, 4729.5], unit([14974, 4737], [14988, 4722]), 21, 4.2)];
/** The house's slides: the tower, the way down to the pool, and a point so far along it and so far to its left. */
const TOWER: P = [14883, 4678], DOWN: P = [0.695, -0.719], at = (d: number, e: number, h: number): [number, number, number] => [TOWER[0] + DOWN[0] * d + 0.719 * e, TOWER[1] + DOWN[1] * d + 0.695 * e, h];
const SPLASH_DOWN = rect([at(41, -3, 0)[0], at(41, -3, 0)[1]], DOWN, 13, 21);
/** The children's park: its splash floor, the pool with the slide castle, the pool that shelves like a beach. */
const PAD: P[] = [[14771.6, 4682], [14791, 4695.7], [14798, 4687], [14778.5, 4672.6]];
const KIDS: P[] = [[14800.5, 4700], [14820.5, 4713.6], [14823.5, 4713.4], [14842, 4688], [14842, 4681], [14825.8, 4668.4], [14821, 4668.4], [14800.5, 4696.5]];
const LAGOON: P[] = [[14787.4, 4666.5], [14801.6, 4676.8], [14811, 4666.8], [14812.8, 4666.8], [14817.4, 4660.7], [14825.5, 4657.6], [14825, 4654], [14823.5, 4648.8], [14820.5, 4644], [14815, 4639.5], [14809.7, 4637], [14805, 4636.8], [14799.3, 4637.6], [14800, 4644], [14798, 4648.8], [14795, 4654]];
/** The pier's deck in the sea, corner by corner. */
const DECK: P[] = ccw([[14985, 4569.4], [15015, 4590.6], [15028.7, 4572.5], [14998.7, 4549.8]]);
/** A point of the beach: `t` along the shore, `d` towards the water, from where the first blue walk starts. */
const beach = (t: number, d: number): P => [14913.75 + SHORE[0] * t + SEA[0] * d, 4616 + SHORE[1] * t + SEA[1] * d];
const THEATRE: P = [14840, 4725];

export const palace: Resort = {
  name: "Delphin Palace", zone: ZONES.palace,
  decks: [{ p: ccw([[14826, 4772], [14866, 4812], [14912, 4790], [14928, 4752], [14924, 4712], [14894, 4698], [14862, 4712], [14842, 4752]]) }, { p: ccw([[14742, 4852], [14776, 4862], [14802, 4830], [14808, 4788], [14790, 4784], [14756, 4828]]) }, { p: ccw([[14760, 4682], [14820, 4722], [14848, 4686], [14828, 4650], [14812, 4630], [14794, 4634], [14782, 4664]]) }],
  pools: [
    { p: RELAX }, { p: CRESCENT }, { p: GREAT }, ...LAP.map(p => ({ p })), { p: SPLASH_DOWN }, { p: KIDS, c: C.AZURE }, { p: LAGOON, c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [14833.5, 4892], u: [0.49, -0.87], l: 33, w: 15.5, round: C.PITCH, inner: C.CLAY }, { kind: "tennis", at: [14854.5, 4864.5], u: [0.55, -0.835], l: 33, w: 15.5, round: C.PITCH, inner: C.CLAY },
    { kind: "volley", at: [14906, 4598], u: SHORE, l: 22, w: 13 },
  ],
  lots: [{ l: [[14769, 4944], [14786, 4956]], full: 0.8 }, { l: [[14817, 4930], [14826, 4913]], full: 0.4 }],
  edges: [
    { l: [[14709, 4885], [14744, 4910]], kind: "wall", h: 1.8, c: 0xe9e2d4, cap: COPPER }, { l: [[14770, 4929], [14807, 4955]], kind: "wall", h: 1.8, c: 0xe9e2d4, cap: COPPER },
    { l: [[14808, 4955], [14858.5, 4879.5], [14938, 4793], [15016, 4708.5]], kind: "fence", h: 2 }, { l: [[14807, 4954], [14857.5, 4879], [14937, 4792], [15015, 4707.5]], kind: "hedge", h: 1.7, w: 1.4 },
    { l: [[14708, 4883], [14744, 4838], [14789, 4778], [14810, 4750], [14824, 4730], [14846, 4700], [14868, 4664], [14878, 4642]], kind: "wall", h: 2.2, c: 0xded6c6 },
    { l: [[14756, 4689], [14795, 4721], [14815, 4723], [14830, 4712], [14847, 4687], [14839, 4668], [14834, 4650], [14820, 4630], [14800, 4628], [14790, 4644]], kind: "fence", h: 1.8, c: 0x2f5a3a },
    { l: [[14879, 4640], [14905, 4622], [14912, 4620]], kind: "hedge", h: 1.6 },
  ],
  rows: [
    // round the pools under the house: rows of white loungers, a sunshade to each pair
    { l: [[14845, 4772], [14852, 4764], [14861, 4761]], side: -1, step: 3 }, { l: [[14860, 4749], [14871, 4748]], side: -1, step: 2.8 }, { l: [[14878, 4798], [14882, 4790], [14882, 4780]], step: 3 }, { l: [[14866, 4768], [14892, 4766]], step: 2.8 },
    { l: [[14913, 4763], [14917, 4752]], side: 1, step: 3, rows: 2 }, { l: [[14923, 4737], [14923, 4722], [14915, 4712]], step: 3, rows: 2 }, { l: [[14909, 4706], [14896, 4698], [14884, 4699]], step: 3 },
    { l: [[14879, 4708], [14869, 4716], [14868, 4728]], step: 2.8, rows: 2 }, { l: [[14875, 4738], [14874, 4746]], step: 2.8 }, { l: [[14844, 4757], [14855, 4746]], step: 3, rows: 2 },
    // the children's park
    { l: [[14808, 4712], [14821, 4719], [14828, 4712]], step: 2.6, kind: "bare" }, { l: [[14832, 4706], [14846, 4688]], step: 3 }, { l: [[14844, 4677], [14828, 4665]], step: 3 }, { l: [[14777, 4671], [14790, 4652]], side: -1, step: 2.6, kind: "bare" }, { l: [[14766, 4686], [14792, 4705]], step: 2.6, kind: "bare" },
    { l: [[14798, 4700], [14813, 4711]], step: 3, c: WHITE }, { l: [[14830, 4659], [14826, 4643], [14815, 4634], [14803, 4632]], step: 2.6, kind: "bare" }, { l: [[14792, 4652], [14797, 4640]], side: -1, step: 3 },
    { l: [[14803, 4683], [14822, 4664]], side: -1, step: 3 },
    // cabanas at the foot of the awnings
    { l: [beach(2, 29.5), beach(12, 29.5)], step: 4.6, kind: "cabana", c: WHITE }, { l: [beach(18, 29.5), beach(28, 29.5)], step: 4.6, kind: "cabana", c: WHITE }, { l: [beach(54, 29.5), beach(62, 29.5)], step: 4.6, kind: "cabana", c: WHITE },
  ],
  fields: [
    // loungers all over the paving of the two great pools
    { p: ccw([[14824, 4770], [14866, 4811], [14874, 4797], [14886, 4788], [14909, 4786], [14917, 4772], [14926, 4752], [14927, 4730], [14919, 4714], [14906, 4702], [14892, 4699], [14879, 4703], [14870, 4713], [14860, 4741], [14847, 4751], [14829, 4750], [14820, 4766]]), u: SHORE, dx: 2.7, dy: 4.4, kind: "bare", full: 0.75 },
    { p: ccw([[14746, 4846], [14756, 4857], [14768, 4845], [14781, 4819], [14786, 4801], [14778, 4795], [14766, 4812], [14752, 4834]]), u: [0.5, -0.866], dx: 3.2, dy: 3.6, kind: "bare" },
    { p: ccw([beach(66, 30), beach(112, 30), beach(112, 43), beach(66, 43)]), u: SHORE, dx: 2.6, dy: 4.2, kind: "bare", full: 0.85 },
    // the western beach: loungers in tight rows below its awnings, then loose ones down to the water
    { p: ccw([[14846, 4566], [14861, 4562], [14877, 4576], [14895, 4589], [14913, 4566], [14890, 4540], [14866, 4535]]), u: SHORE, dx: 2.4, dy: 3.3, kind: "bare" },
    { p: ccw([[14866, 4533], [14912, 4563], [14928, 4556], [14890, 4526]]), u: SHORE, dx: 3.4, dy: 4, kind: "bare", full: 0.45 },
  ],
  piers: [{ p: ccw(thick([[14971, 4621], [15002, 4576]], 4.2, false)[0]), rail: true }, { p: DECK, rail: true }],
  lamps: [[[14808, 4952], [14822, 4924], [14822, 4896], [14834, 4866]], [[14912, 4783], [14920, 4762], [14942, 4733], [14962, 4682]], [[14797, 4790], [14820, 4768], [14840, 4752]], [[14862, 4730], [14872, 4712], [14890, 4692]]],
  palmRows: [
    [[14790, 4783], [14808, 4764], [14822, 4750], [14834, 4746]], [[14741, 4853], [14752, 4861], [14766, 4868]], [[14915, 4778], [14925, 4757], [14928, 4736], [14926, 4718]], [[14906, 4697], [14890, 4694], [14878, 4702], [14866, 4716]],
    [[14808, 4944], [14816, 4918], [14828, 4894]], [[14842, 4878], [14872, 4852], [14906, 4822]], [beach(4, -5), beach(40, -5)], [beach(52, -5), beach(108, -5)], [beach(8, -12), beach(100, -12)], [[14918, 4628], [14950, 4650], [14985, 4668]],
  ],
  palms: [[14846, 4756], [14842, 4762], [14861, 4744], [14877, 4761], [14887, 4772], [14897, 4778], [14921, 4745], [14916, 4706], [14876, 4712], [14866, 4735], [14856, 4752], [14896, 4757], [14874, 4787], [14764, 4830], [14756, 4842], [14777, 4806], [14938, 4722], [14946, 4730], [14955, 4737], [14962, 4716], [14970, 4706], [14928, 4700], [14906, 4689], [14920, 4658], [14932, 4650], [14942, 4640], [14975, 4678], [14988, 4684]],
  tree: (x, y, r, k) => (x < 14800 && y > 4730 ? (k < 0.7 ? "pine" : "leaf") : k < 0.68 && r < 4 ? "palm" : k < 0.85 ? "leaf" : "pine"),

  ground({ paint, way, ring }) {
    // ---- the forecourt: the drive round the fountain, the lane in from the road
    paint(ccw([[14747, 4908], [14772, 4930], [14792, 4946], [14808, 4952], [14806, 4936], [14797, 4922], [14794, 4896], [14782, 4880], [14764, 4886], [14752, 4896]]), C.PAVERS);
    way([[14757, 4911], [14760, 4898], [14770, 4890], [14782, 4892], [14790, 4903], [14790, 4917], [14781, 4926], [14767, 4924], [14757, 4911]], 5.5, C.TARMAC); way([[14746, 4933], [14757, 4919], [14757, 4911]], 5.5, C.TARMAC); way([[14790, 4917], [14803, 4935], [14808, 4958]], 5, C.TARMAC);
    paint(ccw([[14764, 4899], [14776, 4896], [14785, 4908], [14782, 4920], [14773, 4924], [14765, 4918], [14761, 4908]]), C.BEDS);
    paint(ccw([[14709, 4888], [14745, 4895], [14747, 4904], [14726, 4896]]), C.CONCRETE);
    // ---- the paving round the pools
    paint(ccw([[14822, 4771], [14866, 4813], [14874, 4798], [14886, 4789], [14910, 4787], [14919, 4772], [14928, 4753], [14929, 4730], [14921, 4713], [14907, 4700], [14892, 4697], [14878, 4701], [14868, 4712], [14858, 4740], [14846, 4752], [14828, 4752], [14818, 4766]]), C.PLAZA);
    way([[14868, 4735], [14846, 4757]], 1.2, C.SLATE); way([[14874, 4733], [14853, 4757]], 1.2, C.SLATE);
    paint(ccw([[14742, 4850], [14752, 4862], [14768, 4866], [14778, 4861], [14794, 4845], [14804, 4826], [14810, 4800], [14808, 4786], [14790, 4783], [14774, 4802], [14756, 4828]]), C.KORDON);
    // ---- the red paths through the gardens
    const red: P[][] = [
      [[14801, 4938], [14811, 4933], [14821, 4921], [14823, 4896], [14833, 4865], [14843, 4850], [14851, 4842], [14875, 4839], [14894, 4836], [14909, 4826], [14914, 4810], [14914, 4792], [14908, 4782], [14924, 4757], [14941, 4734], [14951, 4721], [14963, 4681]],
      [[14797, 4789], [14810, 4781], [14821, 4768], [14832, 4754], [14844, 4752], [14862, 4746], [14862, 4730], [14872, 4713], [14889, 4692], [14907, 4707], [14941, 4734]],
      [[14889, 4692], [14915, 4694], [14940, 4713], [14963, 4681], [14945, 4670], [14936, 4663], [14915, 4694]], [[14923, 4651], [14914, 4664], [14897, 4686], [14876, 4677], [14896, 4650]],
    ];
    for (const l of red) way(l, 3.6, C.BRICKS);
    way([[14936, 4663], [14941, 4655], [14962, 4634]], 3.4, C.BOARDS);
    way([[14728, 4859], [14760, 4813], [14806, 4746], [14838, 4699], [14866, 4655], [14878, 4638]], 5.4, C.CONCRETE);
    // ---- beds along the walks, the play park of red rubber, the yards of the old slides
    for (const q of [[14902, 4781], [14918, 4744], [14946, 4724], [14868, 4696]] as P[]) paint(arc(q, 3.4, 0, 330, 12), C.BEDS);
    paint(ccw([[14922, 4762], [14934, 4778], [14950, 4772], [14949, 4762], [14936, 4748], [14927, 4750]]), C.TERRACE); paint(arc([14946, 4771], 6, 0, 345, 20), C.PAVERS);
    paint(ccw([[14875, 4688], [14890, 4694], [14926, 4650], [14909, 4636], [14890, 4650], [14874, 4672]]), C.KORDON);
    ring(rect([at(41, -3, 0)[0], at(41, -3, 0)[1]], DOWN, 16, 24), 1.6, C.TERRACE);
    // ---- the children's park: paving round the pools, the lawn above them, its path
    paint(ccw([[14764, 4684], [14790, 4704], [14821, 4722], [14846, 4689], [14845, 4680], [14832, 4668], [14834, 4650], [14820, 4632], [14798, 4630], [14790, 4648], [14792, 4660], [14776, 4672]]), C.PLAZA);
    paint(ccw([[14754, 4694], [14795, 4724], [14818, 4722], [14794, 4705], [14766, 4683]]), C.LAWN); way([[14797, 4729], [14754, 4694], [14768, 4671], [14797, 4632]], 3.2, C.KORDON);
    paint(ccw(PAD), C.AZURE); for (const [x, y, c] of [[14780, 4683, C.OCHRE], [14786, 4688, C.PITCH], [14777, 4678, C.OCHRE], [14791, 4688, C.ACRYLIC], [14783, 4680, C.ROSE]]) paint(arc([x, y], 3.2, 0, 330, 12), c);
    // ---- the beach: blue walks between the awnings, plank paths down to the water
    for (const [a, b] of [[beach(16, 52), beach(16, 26)], [beach(36, 50), beach(36, 26)], [beach(70, 52), beach(70, 26)], [beach(94, 46), beach(94, 26)], [beach(0, 46), beach(0, 26)]]) way([a, b], 1.6, C.BOARDS);
    way([[14856, 4608], [14897, 4549]], 3, C.BOARDS); way([[14897, 4549], [14880, 4536], [14852, 4570]], 1.4, C.BOARDS);
    paint(ccw([[14838, 4614], [14856, 4638], [14884, 4624], [14866, 4602]]), C.DUNE);
  },

  shapes(s) {
    const { add, prism, turn, box, rod, block, canopy, slats, plain, heightAt, on, seats, slide, coil, tower, cabin, table, shade, lounger, plant, board, flags, playground, crowd, coach, bend, clear, palm } = s;
    // ---- the dark stripes on the floors of the pools
    for (const [p, u, gap, w] of [[GREAT, [0.53, -0.848], 7, 1.3], [CRESCENT, [0.53, -0.848], 6, 1.2], [RELAX, [0.6, 0.8], 7.5, 2], [SPLASH_DOWN, DOWN, 4, 0.7]] as [P[], P, number, number][]) {
      const along = (q: P) => q[0] * u[0] + q[1] * u[1], across = (q: P) => q[1] * u[0] - q[0] * u[1], mid = across(p[0]);
      for (let k = -gap * 8; k <= gap * 8; k += gap) {
        const c = mid + k, cuts: number[] = [];
        p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = across(a) - c, db = across(b) - c; if (da * db < 0) cuts.push(along(a) + ((along(b) - along(a)) * da) / (da - db)); });
        cuts.sort((a, b) => a - b);
        for (let i = 0; i + 1 < cuts.length; i += 2) { const l = cuts[i + 1] - cuts[i] - 1.6, t = (cuts[i] + cuts[i + 1]) / 2, x = u[0] * t - u[1] * c, y = u[1] * t + u[0] * c; if (l > 1) box(x, y, u, l, w, heightAt(x, y) - 0.2, heightAt(x, y) + 0.03, plain(0x3f74c4, 0x3f74c4, { airy: true })); }
      }
    }
    const g = heightAt(14826, 4830), FLOOR = 3.1, base = g + 7, eaves = base + 7 * FLOOR;
    const ball = (x: number, y: number, z: number, r: number, c: number) => turn(x, y, [[z, r * 0.5], [z + r * 0.4, r], [z + r * 1.3, r], [z + r * 1.8, r * 0.4]], c);
    /** A pointed, fluted dome of radius r on the height z. */
    const dome = (x: number, y: number, z: number, r: number) => { if (on([x, y])) add({ k: "lathe", x, y, prof: [[0, 1.04], [0.14, 1.06], [0.4, 1], [0.66, 0.84], [0.9, 0.56], [1.08, 0.28], [1.2, 0.1], [1.28, 0.13], [1.36, 0.05], [1.66, 0.02]].map(([h, q]): P => [z + h * r, q * r]), tex: Tex.PLAIN, c: MINT, seed: Math.round(x), gores: Array.from({ length: 24 }, (_, k) => (k % 2 ? PALE : MINT)) }); };
    // ---- the house: two floors of ochre below, seven of pale sage balconies stepping down at every end, a green mansard
    for (const [p, ends, sunny] of [[WEST, WEST_ENDS, [] as P[]], [EAST, EAST_ENDS, [[14797, 4872], [14806, 4862], [14815, 4850], [14826, 4835], [14831, 4823], [14848, 4819], [14862, 4818], [14882, 4819]] as P[]]] as [P[], End[], P[]][]) {
      const lim = (e: End, f: number) => e.from + ((e.to - e.from) * f) / 6, cut = (f: number) => ends.reduce((q, e) => slice(q, e.u, -1e6, lim(e, f)), p);
      const floors = (q: P) => { let n = 0; while (n < 7 && ends.every(e => q[0] * e.u[0] + q[1] * e.u[1] <= lim(e, n) + 0.3)) n++; return n; };
      prism(p, g - 2, base, { wall: Wall.FLATS, wc: OCHRE, rc: 0xdfdbcc, floor: 3.5 });
      for (let f = 0; f < 7; f++) {
        prism(cut(f), base + f * FLOOR, base + (f + 1) * FLOOR, { wall: Wall.RIBBON, wc: SAGE, rc: 0xe4e3d6, floor: FLOOR, seed: 3 });
        // round balconies at both corners of every step, a parapet between them
        if (f < 6) for (const e of ends) { const v = e.u[0] + e.u[1], q = v * lim(e, f) - v * 0.7, a: P = e.u[0] ? [q, e.span[0]] : [e.span[0], q], b: P = e.u[0] ? [q, e.span[1]] : [e.span[1], q], h = base + (f + 1) * FLOOR;
          for (const c of [a, b]) { prism(ccw(arc(c, 2.4, 0, 330, 12)), h - 0.55, h + 0.15, plain(0xe4e8d6, 0xc9c8b8)); prism(ccw(arc(c, 2.4, 0, 330, 12)), h + 0.15, h + 0.75, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xeeede0, rc: 0xb9bcae, airy: true }); }
          for (const w of thick([a, b], 0.7, false)) prism(w, h - 0.2, h + 0.8, plain(0xeeede0, 0xf4f2ea)); }
      }
      const top = cut(6);
      prism(offset(top, 0.5), eaves, eaves + 0.5, plain(SAGE, 0xdfe2cf)); prism(offset(top, -0.5), eaves + 0.5, eaves + 2.8, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: GREEN, rc: 0x6f8c6a }); prism(offset(top, -4.2), eaves + 2.8, eaves + 3.6, plain(GREEN, 0x759270));
      walk([...p, p[0]], 5.4, 2, (x, y, dx, dy) => { if (floors([x, y]) === 7) box(x - dy * 0.7, y + dx * 0.7, [dx, dy], 1.6, 0.6, eaves + 0.9, eaves + 2.1, plain(0x2e4448, 0xcfd8c4)); });
      walk(sunny, 5.6, 2.6, (x, y, dx, dy) => { const n = floors([x, y]); if (n) box(x + dy * 0.35, y - dx * 0.35, [dx, dy], 0.8, 0.8, base, base + n * FLOOR + 0.4, plain(COPPER, 0xc98256)); });
    }
    // the broad copper bands along the outer face of the west wing
    { const face: P[] = [[14746, 4871], [14763, 4866], [14779, 4860], [14788, 4856], [14796, 4847], [14801, 4838], [14807, 4825], [14810, 4816], [14809, 4804], [14810, 4788]];
      walk(face, 3, 1.5, (x, y, dx, dy, d) => { for (const [f, from, to] of [[0, 0, 95], [2, 6, 72], [4, 14, 52]]) if (d >= from && d < to && x >= 14746 + (25 * f) / 6 && y >= 4777 + (23 * f) / 6) box(x + dy * 0.25, y - dx * 0.25, [dx, dy], 3.1, 0.6, base + f * FLOOR, base + f * FLOOR + 1.5, plain(COPPER, 0xc98256)); }); }
    // ---- the two glass drums between the wings with their copper collars and great domes, the small domes at the shoulders
    for (const [x, y, r] of [[14830, 4823.5, 9.2], [14797.5, 4868.5, 9]]) { prism(ccw(arc([x, y], r - 0.4, 0, 345, 22)), g - 1, eaves + 4, { wall: Wall.CURTAIN, wc: 0x5f9ca6, rc: 0x9fc4c4 }); turn(x, y, [[eaves + 4, r + 0.3], [eaves + 5, r + 0.3]], 0xe9e6d8); turn(x, y, [[eaves + 5, r - 0.6], [eaves + 6.8, r - 0.6]], COPPER); dome(x, y, eaves + 6.8, r); }
    { const p = ccw([[14798, 4853], [14806, 4844], [14818, 4854], [14809, 4863]]); prism(p, eaves, eaves + 4.2, plain(WHITE, 0xe9e6da)); box(14808, 4853.5, [0.74, -0.67], 9, 7, eaves + 4.2, eaves + 4.8, { roof: Roof.GLASSHOUSE, wc: 0x6d8d96, rc: 0x9fc4c4 }); }
    for (const [x, y] of [[14772.5, 4877.5], [14827, 4799.5], [14856, 4827], [14806, 4900]]) { turn(x, y, [[eaves, 3.1], [eaves + 4.4, 3.1]], SAGE); turn(x, y, [[eaves + 4.4, 3.7], [eaves + 4.9, 3.7]], 0xe9e6d8); dome(x, y, eaves + 4.9, 3.4); }
    // ---- the roof terrace of the lower floors, green, between the wings and the long glazed awnings over the restaurant terrace
    prism(ccw([[14831, 4796], [14833, 4821], [14842, 4824], [14868, 4816], [14860, 4808], [14837, 4790]]), g - 1, g + 7.2, { wall: Wall.FLATS, wc: OCHRE, rc: 0x55755a, floor: 3.5 });
    { const u = unit([14822, 4778], [14866, 4812]);
      for (const [x, y, l, w, h] of [[14848, 4791.5, 58, 7.4, 6.4], [14845.5, 4802, 40, 7, 7.2]]) for (let k = 0; k < Math.floor(l / 4.2); k++) { const d = -l / 2 + 2.1 + k * 4.2, q: P = [x + u[0] * d, y + u[1] * d]; box(q[0], q[1], u, 3.9, w, g + h, g + h + 0.4, { roof: Roof.METAL, wc: 0xd9d0bc, rc: k % 2 ? 0xf0e8d4 : 0xe6ddc6, airy: true }); for (const e of [-w / 2 + 0.3, w / 2 - 0.3]) rod([q[0] - u[1] * e, q[1] + u[0] * e], g - 0.3, [q[0] - u[1] * e, q[1] + u[0] * e], g + h, 0.14, 0x8a7a64); if (h < 7) table([q[0] + u[1] * 1.2, q[1] - u[0] * 1.2], WHITE, 0.66 + k); } }
    // ---- the white hall: glass below a terrace ring, the upper floor set back, the white roof with its chequered square
    { const z = heightAt(14892, 4806);
      prism(offset(HALL, -2), z - 1, z + 4, { wall: Wall.CURTAIN, wc: 0x7d98a0, rc: WHITE }); prism(HALL, z + 4, z + 4.6, plain(0xefeadd, 0xd9d2c2));
      prism(offset(HALL, -2.6), z + 4.6, z + 8, { wall: Wall.GLASS, wc: OCHRE, rc: WHITE }); prism(offset(HALL, 0.2), z + 8, z + 9, plain(0xf6f4ee, 0xf7f5f0));
      walk([[14872, 4809], [14874, 4802.5], [14880, 4795], [14889, 4790], [14900, 4787], [14907.5, 4787.5], [14912.5, 4791]], 3.4, 1, (x, y, dx, dy) => { rod([x, y], z - 0.3, [x, y], z + 4, 0.22, WHITE); box(x - dy * 1.4, y + dx * 1.4, [dx, dy], 1, 1, z + 4.6, z + 5.3, plain(0x6d5a48, WHITE)); rod([x, y], z + 4.6, [x, y], z + 5.6, 0.06, 0xd9dcdb); });
      const A: P = [14880, 4810], B: P = [14894, 4822], D: P = [14893, 4795], u = unit(A, B);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2 === 0) box(A[0] + ((B[0] - A[0]) * (i + 0.5)) / 10 + ((D[0] - A[0]) * (j + 0.5)) / 10, A[1] + ((B[1] - A[1]) * (i + 0.5)) / 10 + ((D[1] - A[1]) * (j + 0.5)) / 10, u, 1.8, 1.8, z + 9, z + 9.1, plain(0xc9c4bc)); }
    // ---- the entrance: the little striped dome on its columns, the stepped fountain with white balls, the gate and its flags
    { const [x, y]: P = [14785, 4889], z = heightAt(x, y); for (let k = 0; k < 8; k++) { const q: P = [x + Math.cos(k * 0.785) * 5.6, y + Math.sin(k * 0.785) * 5.6]; rod(q, z - 0.3, q, z + 6.4, 0.3, 0xf0e8d4); } prism(ccw(arc([x, y], 7, 0, 345, 20)), z + 6.4, z + 7.2, plain(COPPER, 0xf0e8d4)); add({ k: "lathe", x, y, prof: [[z + 7.2, 6], [z + 8.4, 5.6], [z + 10.4, 4], [z + 11.8, 1.8], [z + 12.6, 0.5], [z + 14, 0.1]], tex: Tex.PLAIN, c: 0xd9c48a, seed: 1, gores: Array.from({ length: 20 }, (_, k) => (k % 2 ? 0xf0e8d4 : 0xc9a860)) }); }
    { const u: P = [-0.57, 0.82];
      for (const [k, [x, y]] of ([[14777.5, 4902], [14773.5, 4909], [14769.5, 4916]] as P[]).entries()) { const z = heightAt(x, y) + k * 0.5; prism(ccw(rect([x, y], u, 6.4, 9 - k)), z - 1, z + 0.6, plain(0xb7ada0, 0x9fd8e0)); for (let e = -3; e <= 3; e += 2) turn(x + 0.82 * e, y + 0.57 * e, [[z + 0.6, 0.14], [z + 1.8, 0.1]], 0xe2f7fb); }
      for (const [x, y] of [[14766, 4906], [14781, 4912], [14771, 4920], [14779, 4897], [14783, 4918], [14764, 4913]]) ball(x, y, heightAt(x, y), 0.8, 0xfaf9f6);
      for (const [x, y] of [[14782, 4903], [14778, 4916], [14766, 4901], [14763, 4918]]) palm([x, y], 6.5); }
    { const u: P = [0.82, 0.573], [x, y]: P = [14758.5, 4917.5], z = heightAt(x, y);
      for (const e of [-12, 12]) box(x + u[0] * e, y + u[1] * e, u, 3.2, 3.6, z - 0.5, z + 5.2, { wall: Wall.GLASS, wc: 0xf0e8d4, rc: COPPER });
      box(x, y, u, 28, 4.6, z + 5.2, z + 6.6, plain(0xf0e8d4, COPPER)); board(x, y - 2.8, z + 6.6, "DELPHIN PALACE", 1.3, 0x8a4a28, 0xf6f0e0); flags([[14737, 4901], [14746, 4908]], 5); }
    // ---- the yard behind the house: machines, a green-roofed shed by the lane, vans at the kerb
    plant(ccw([[14786, 4926], [14798, 4931], [14806, 4922], [14794, 4912]]), heightAt(14795, 4922), 7, 31);
    block(ccw([[14713, 4880], [14722, 4894], [14742, 4880], [14733, 4866]]), 5, 0xe9e2d4, GREEN, { roof: Roof.METAL }); block(ccw([[14733, 4866], [14740, 4875], [14750, 4866], [14743, 4857]]), 3.6, 0xe9e2d4, 0x6f8c6a);
    coach(14839, 4904, unit([14836, 4912], [14845, 4895]), 7, 0xf4f5f3); coach(14846, 4890, unit([14836, 4912], [14845, 4895]), 6, 0xe9ebea);
    // ---- the relax pool: its closed parasols, the bar under slats at its end, the pool kiosk
    block(rect([14797, 4788], [0.55, -0.83], 9, 7), 3.4, 0xe9e2d4, GREEN, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 }); slats(ccw([[14798, 4800], [14806, 4795], [14802, 4788], [14794, 4793]]), 3.2, 0xc69a6a, 1.1);
    for (const [x, y] of [[14749, 4846], [14753, 4853], [14757, 4838], [14762, 4829], [14768, 4824], [14766, 4838], [14773, 4815], [14778, 4804], [14783, 4797], [14771, 4830], [14759, 4859], [14766, 4863]]) { const z = heightAt(x, y); turn(x, y, [[z, 0.08], [z + 1, 0.08]], 0xd9d4ca); turn(x, y, [[z + 1, 0.2], [z + 1.3, 0.38], [z + 2.8, 0.04]], 0xfaf8f2); }
    // ---- thatched platforms that stand out into the pools, the slatted pool bar, shade cloths
    for (const [x, y] of [[14897, 4763.5], [14912, 4744], [14912, 4729], [14873, 4757], [14867, 4724], [14891.5, 4698], [14904, 4705.5]]) cabin([x, y], [0.53, -0.848], 3.8, 0x9a8466, false);
    canopy(ccw([[14893, 4771], [14903, 4769], [14901, 4762], [14892, 4764]]), 3.2, 0x8a7a66, { roof: Roof.HIP, slope: 0.3 });
    // ---- the amphitheatre: pale seats in a half round, the stage under its grey shell against the lane, green roofs beside it
    { const z = heightAt(...THEATRE), u = unit([14829, 4740], [14851, 4710]);
      seats(THEATRE, 7.2, 19.6, -54, 126, 8, 0xdde3da, 0.4); prism(ccw(arc(THEATRE, 6.8, 0, 345, 24)), z - 1, z + 0.5, plain(0x6d6862, 0x7d7870));
      for (const q of thick([[14828, 4740], [14850.5, 4708.5]], 1.4, false)) prism(q, z - 1, z + 4.6, plain(0xe4ded0, GREEN));
      prism(ccw(arc(THEATRE, 7, 126, 306, 16)), z + 5.4, z + 6.2, { roof: Roof.PANEL, wc: 0x9aa0a2, rc: 0x8d9496 }); for (const a of [2.2, 3.3, 4.4, 5.34]) { const q: P = [THEATRE[0] + Math.cos(a) * 6.6, THEATRE[1] + Math.sin(a) * 6.6]; rod(q, z, q, z + 5.5, 0.16, 0xd9dcdb); }
      for (const [x, y, l, w] of [[14846.5, 4707.5, 11, 7], [14830, 4735.5, 9, 6]]) block(rect([x, y], u, l, w), 4.6, 0xe9e2d4, 0x5d8068, { roof: Roof.HIP, slope: 0.25 });
      for (const [a, b] of [[-14, -13], [24, 25], [63, 64]]) for (const q of thick([[THEATRE[0] + Math.cos(a / 57.3) * 7.2, THEATRE[1] + Math.sin(a / 57.3) * 7.2], [THEATRE[0] + Math.cos(b / 57.3) * 20, THEATRE[1] + Math.sin(b / 57.3) * 20]], 1.2, false)) prism(q, z - 0.5, z + 3.6, plain(0xc9c4b8, 0xb9b4aa)); }
    // ---- the slides: a white-sailed tower, a fan of racing lanes, looping flumes in two colours, the blue funnel
    { const z = heightAt(...TOWER), striped = (p: [number, number, number][], a: number, b: number, w = 1.3) => { const l = bend(p, 7), end = heightAt(l.at(-1)![0], l.at(-1)![1]); for (let i = 0; i + 1 < l.length; i++) add({ k: "limb", from: [l[i][0], l[i][1], end + l[i][2] + w / 2], to: [l[i + 1][0], l[i + 1][1], end + l[i + 1][2] + w / 2], r0: w / 2, r1: w / 2, c: (i >> 2) % 2 ? b : a, dark: true }); for (let i = 4; i < l.length; i += 9) if (l[i][2] > 1.5) turn(l[i][0], l[i][1], [[heightAt(l[i][0], l[i][1]), 0.16], [end + l[i][2], 0.16]], 0xdfe3e4); };
      const spot = (d: number, e: number): P => [at(d, e, 0)[0], at(d, e, 0)[1]];
      tower(TOWER, DOWN, 6.5, 13, 0, 0xe9ebea); tower(spot(-0.5, -9), DOWN, 4, 11, 0, 0xc9ced1);
      for (const e of [3.5, -3.5, -9]) box(...spot(0, e), DOWN, 5.4, 4.6, z + 15.4, z + 15.8, { roof: Roof.TENT, slope: 0.35, wc: WHITE, rc: 0xfaf9f6 });
      for (const [e, c] of [[2.8, 0xf2d33a], [1.2, 0x35b8e0], [-5.6, 0x8fd060]]) slide([at(2, e, 11), at(12, e, 8), at(24, e, 3.4), at(32, e, 1.2), at(36, e, 0.3)], c, 1.2);
      for (const [e, c] of [[-0.3, 0xf4f4f0], [-1.45, 0xe8508f], [-2.6, 0x3a6fd0], [-3.75, 0xf29a3a]]) slide([at(2, e, 9), at(11, e, 6.6), at(16, e, 6), at(25, e, 2.8), at(31, e, 1.4), at(36, e, 0.3)], c, 0.95);
      striped([at(1, 4.5, 13), ...coil(spot(13, 6.8), 3.4, 160, -1.15, 12, 8.6), ...coil(spot(22, 7), 3.4, 200, 1.1, 7.8, 4), at(30, 5.4, 1.6), at(35.5, 4.8, 0.3)], 0x4fc46a, 0xe8508f);
      striped([at(2, 0.6, 12), ...coil(spot(15.5, 2), 3.8, 140, -0.95, 11.6, 8.6), ...coil(spot(20, -3), 3.8, 80, 0.95, 8.2, 5), at(29, -4.6, 2.4), at(35.5, -4.4, 0.3)], 0xc4e86c, 0xd8f090, 1.5);
      striped([at(1, -4, 10.5), ...coil(spot(11, -9), 3.7, 90, -1.25, 10, 4.4), at(22, -7.4, 1.8), at(35, -7, 0.3)], 0x4fc46a, 0xe8508f);
      striped([at(0, -8.5, 10), ...coil(spot(9, -12.5), 3.2, 90, 1.2, 9.4, 3), at(19, -10.5, 1.4), at(33, -9.4, 0.3)], 0xf29a3a, 0xf4f4f0);
      { const q = spot(23, -14), h = heightAt(...q); turn(...q, [[h, 0.3], [h + 3.4, 0.3]], 0xdfe3e4); add({ k: "lathe", x: q[0], y: q[1], prof: [[h + 3.2, 0.8], [h + 5, 3.6], [h + 6.2, 4.6], [h + 6.5, 4.7]], tex: Tex.PLAIN, c: 0x2f62c4, seed: 9, gores: Array.from({ length: 12 }, (_, k) => (k % 3 ? 0x2f62c4 : 0xf4f4f0)) });
        striped([at(1, -10, 11), at(10, -15, 9), at(18, -15.5, 6.8), at(22, -14, 6)], 0x2f62c4, 0xf4f4f0, 1.5); striped([at(24, -13.5, 3.4), ...coil(spot(30.5, -11.6), 2.8, 230, 1, 3, 1.6), at(40, -12.6, 0.6), at(46, -12.6, 0.3)], 0x35b8e0, 0xf4f4f0); }
      slide([at(26, -15.6, 2.4), at(34, -15.6, 1.2), at(43, -15.6, 0.3)], 0xf29a3a, 1.1); }
    // the slide house and its long roof, the pool loungers beside the catch pool
    block(ccw([[14855, 4701], [14869, 4712], [14885, 4692], [14871, 4681]]), 5, 0xd9c8b0, 0x967c6c, { roof: Roof.METAL, wall: Wall.FLATS }); block(rect([14866, 4690], [0.62, 0.78], 3.4, 17), 5.4, COPPER, 0xc98256);
    canopy(ccw([[14868, 4678], [14876, 4684], [14882, 4668], [14874, 4664]]), 3.4, 0xc8a878, { roof: Roof.PANEL });
    for (let k = 0; k < 9; k++) lounger([14896 + k * 1.95, 4637 + k * 1.3], DOWN);
    // ---- the long roofed restaurants among the palms
    block(ccw([[14932, 4697.5], [14945.4, 4705.8], [14960, 4685], [14948.3, 4675.4]]), 4.4, 0xd9c8b0, 0x9a8072, { roof: Roof.METAL, wall: Wall.GLASS });
    { const p = ccw([[14942.5, 4713.3], [14950, 4718.3], [14971.7, 4690.8], [14961.7, 4685], [14945.4, 4708]]), z = block(p, 4.8, 0xd9d4c4, 0x6f716c, { wall: Wall.PLAIN }); plant(p, z + 4.8, 9, 32); }
    block(ccw([[14977.5, 4700], [14990, 4708], [14990, 4698], [14982, 4692.5]]), 4, 0xd9c8b0, 0x8f7a68, { roof: Roof.METAL }); block(ccw([[14962, 4699], [14968, 4703], [14977, 4691], [14971, 4687]]), 3.4, 0xe9e2d4, 0x7d7a70);
    block(ccw([[14940, 4665], [14950, 4671.7], [14953, 4668], [14943, 4661.7]]), 3.2, 0xd9c8b0, 0x8d877c, { roof: Roof.METAL }); block(ccw([[14947.5, 4658], [14955, 4662.5], [14957.5, 4656.7], [14949, 4655]]), 3, 0xd9c8b0, 0x8d877c);
    // thatched and boarded pavilions along the red paths
    for (const [x, y] of [[14915, 4689], [14919.5, 4683.5], [14925, 4677], [14930.5, 4668.5], [14902.5, 4685], [14968, 4665], [14976, 4670], [14954, 4643.5], [14916, 4758.5]]) cabin([x, y], [0.82, 0.573], 4.2, 0xc4a472);
    for (const [x, y] of [[14921, 4775], [14927, 4783]]) block(rect([x, y], [0.69, -0.73], 9, 6), 3.2, 0xe9e2d4, 0x8d8a80, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 });
    // the pointed arch of the walk to the sea
    { const [x, y]: P = [14946, 4651], z = heightAt(x, y), u: P = [0.82, 0.573]; for (const e of [-1, 1]) { let from: [number, number, number] = [x + u[0] * e * 4, y + u[1] * e * 4, z]; for (let k = 1; k <= 8; k++) { const t = k / 8, w = 4 * Math.cos(t * 1.571), to: [number, number, number] = [x + u[0] * e * w, y + u[1] * e * w, z + 8.4 * Math.sin(t * 1.571)]; add({ k: "limb", from, to, r0: 0.55, r1: 0.45, c: 0xd9c49a }); from = to; } } }
    // ---- the play park: a striped roundabout, the orange whirl, a little train, swings and slides
    { const [x, y]: P = [14946, 4771], z = heightAt(x, y); turn(x, y, [[z, 3.8], [z + 0.6, 3.8]], 0xc9ced1); for (let k = 0; k < 8; k++) rod([x + Math.cos(k * 0.785) * 3.4, y + Math.sin(k * 0.785) * 3.4], z, [x + Math.cos(k * 0.785) * 3.4, y + Math.sin(k * 0.785) * 3.4], z + 3.4, 0.12, 0xd9c48a); add({ k: "lathe", x, y, prof: [[z + 3.4, 4.4], [z + 4, 4], [z + 6, 0.3], [z + 6.8, 0.1]], tex: Tex.PLAIN, c: 0x3f86c4, seed: 3, gores: Array.from({ length: 16 }, (_, k) => (k % 2 ? 0xf4f4f0 : 0x3f86c4)) }); }
    { const [x, y]: P = [14933, 4762], z = heightAt(x, y); turn(x, y, [[z, 0.7], [z + 3.6, 0.4]], 0xe8842c); for (let k = 0; k < 6; k++) { const q: P = [x + Math.cos(k * 1.047) * 4.2, y + Math.sin(k * 1.047) * 4.2]; rod([x, y], z + 3.4, q, z + 1.6, 0.16, 0xf29a3a); ball(q[0], q[1], z + 0.7, 0.6, k % 2 ? 0xd9482f : 0xf0c33c); } }
    for (let k = 0; k < 6; k++) box(14926 + k * 1.5, 4752.5 + k * 1.75, [0.65, 0.76], 1.8, 1.3, heightAt(14929, 4756), heightAt(14929, 4756) + (k ? 1.2 : 2), plain([0xd23b2e, 0xf0c33c, 0x3f86c4][k % 3]));
    playground([14930, 4777], 6, 61); playground([14942, 4760], 5, 62);
    slide([[14951, 4772, 2.6], [14953, 4769, 1.4], [14955, 4766, 0.3]], 0xd9482f, 1.1);
    // ---- the children's park: the castle of slides with its ice-cream towers, the splash toys, the yellow huts
    { const TOWERS: [number, number, number, number][] = [[14815, 4697, 9, 0xd9342f], [14821, 4701, 11, 0xd8408c], [14824, 4694, 9, 0xf0b92c], [14830, 4690, 7.6, 0x3faa4a], [14820, 4688, 6.4, 0x3a6fd0]];
      for (const [k, [x, y, h, c]] of TOWERS.entries()) { const z = heightAt(x, y); for (const e of [-1.5, 1.5]) for (const f of [-1.5, 1.5]) rod([x + e, y + f], z - 0.2, [x + e, y + f], z + h - 1.6, 0.18, c); prism(ccw(rect([x, y], [0.82, 0.57], 3.6, 3.6)), z + h * 0.45, z + h * 0.45 + 0.4, plain(c, 0xf0c33c)); turn(x, y, [[z + h - 1.6, 2.6], [z + h - 1, 2.2], [z + h - 0.4, 0.3]], k % 2 ? 0x3faa4a : 0xe8842c); if (k < 3) turn(x, y, [[z + h - 0.4, 0.5], [z + h, 1.1], [z + h + 0.5, 0.6], [z + h + 0.9, 0.85], [z + h + 1.4, 0.45], [z + h + 1.8, 0.55], [z + h + 2.8, 0.06]], [0xfaf4e4, 0xf6d6e0, 0xfaf4e4][k]); }
      const spiral = (x: number, y: number, h: number, a: number, turns: number, c: number) => slide([[x, y, h], ...coil([x + 3 * Math.cos(a), y + 3 * Math.sin(a)], 3, (a * 180) / Math.PI + 180, turns, h - 0.4, 0.8), [x + 7 * Math.cos(a), y + 7 * Math.sin(a), 0.2]], c, 1.3, true);
      spiral(14815, 4697, 4.6, 3.9, 1.2, 0xe8408c); spiral(14821, 4701, 5.6, 2.4, -1.1, 0x4fc46a); spiral(14830, 4690, 4, 5.6, 1, 0x9a4fc4);
      for (const [e, c] of [[0, 0xf4f4f0], [1.2, 0x35b8e0], [2.4, 0x3faa4a]]) slide([[14822 + e, 4693 + e * 0.7, 3], [14826 + e, 4687 + e * 0.7, 1.4], [14829 + e, 4682 + e * 0.7, 0.2]], c, 1);
      slide([[14818, 4694, 3], [14813, 4688, 1.2], [14811, 4683, 0.2]], 0xe8408c, 1.2);
      { const z = heightAt(14828, 4698); for (const e of [-1.4, 1.4]) rod([14827 + e, 4699], z, [14827 + e, 4699], z + 11, 0.16, 0x2f8fc0); rod([14825.6, 4699], z + 11, [14828.4, 4699], z + 11, 0.16, 0x2f8fc0); turn(14827, 4699, [[z + 8.8, 0.7], [z + 10.4, 1.2]], 0x24506a); } }
    for (let k = 0; k < 16; k++) { const x = 14776 + (k % 4) * 4.4 + Math.floor(k / 4) * 2.2 + hash(k, 71) * 1.4, y = 4682 + (k % 4) * 3.1 - Math.floor(k / 4) * 3.1, z = heightAt(x, y), c = [0xe8408c, 0x9a4fc4, 0xf29a3a, 0x4fc46a, 0x35b8e0, 0xd9342f][k % 6]; if (!on([x, y])) continue; rod([x, y], z, [x, y], z + 1.4 + hash(k, 72) * 1.6, 0.14, c); turn(x, y, [[z + 1.4 + hash(k, 72) * 1.6, 0.9], [z + 1.8 + hash(k, 72) * 1.6, 0.2]], k % 3 ? c : 0xf0c33c); }
    for (const [x, y] of [[14773.5, 4700], [14786, 4669.5], [14782, 4664], [14798.5, 4670]]) cabin([x, y], [0.82, 0.573], 4, 0xe0b458, false);
    block(rect([14790, 4724], [0.82, 0.573], 5, 4), 3, 0xf0ead8, GREEN, { roof: Roof.HIP, slope: 0.4 });
    // ---- the eastern beach: white awnings in blocks of four lines, blue walks between and before them
    const walkway = (a: P, b: P) => walk([a, b], 2, 1, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 2.05, 2.3, heightAt(x, y) - 0.2, heightAt(x, y) + 0.12, plain(0x8fb8cc, 0xa9cfe0)); });
    for (const t of [0, 14.6, 30, 46.5, 65, 80, 98, 113]) walkway(beach(t, -1), beach(t, 26)); walkway(beach(-1, 26), beach(114, 26)); walkway(beach(46.5, 26), [14972, 4620]);
    for (const [from, to] of [[1.6, 13], [16.2, 28.4], [31.6, 44.8], [48.2, 63.2], [66.8, 78.2], [81.8, 96], [100, 111.2]]) for (const d of [2.6, 8.4, 14.2, 20]) {
      const n = Math.round((to - from) / 3.4), w = (to - from) / n;
      for (let k = 0; k < n; k++) { const q = beach(from + w * (k + 0.5), d), z = heightAt(...q) + 2.5; if (!on(q)) continue; box(q[0], q[1], SHORE, w - 0.25, 4.4, z, z + 0.3, { roof: Roof.HIP, slope: 0.12, wc: 0xd9d2c0, rc: (k + d) % 2 ? 0xf3efe2 : 0xe9e4d4 }); for (const e of [-2.1, 2.1]) rod([q[0] + SEA[0] * e, q[1] + SEA[1] * e], z - 2.7, [q[0] + SEA[0] * e, q[1] + SEA[1] * e], z, 0.09, 0xc9b9a0); }
      for (let t = from + 1.2; t < to; t += 2.6) lounger(beach(t, d + 2.9), SEA);
    }
    // ---- the western beach: two long banks of awnings, the open steel pergola above them, the beach bar
    for (const [x, y] of [[14859, 4582], [14877.5, 4597]]) for (let j = -2; j <= 2; j++) {
      const q: P = [x + SEA[0] * j * 4.7, y + SEA[1] * j * 4.7], z = heightAt(...q) + 2.6; if (!on(q)) continue;
      box(q[0], q[1], SHORE, 20, 3.9, z, z + 0.3, { roof: Roof.VAULT, slope: 0.16, wc: 0xd9d2c0, rc: j % 2 ? 0xf6f3e8 : 0xeeeadc });
      for (let t = -9.6; t <= 9.6; t += 4.8) rod([q[0] + SHORE[0] * t, q[1] + SHORE[1] * t], z - 2.8, [q[0] + SHORE[0] * t, q[1] + SHORE[1] * t], z, 0.1, 0xc9b9a0);
    }
    { const A: P = [14841, 4598], B: P = [14869, 4619], c: P = [14856, 4634], D: P = [14840, 4616], lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], z = heightAt(14852, 4616) + 3.6, beam = (p: P, q: P) => rod(p, z, q, z, 0.16, 0xc9ced1);
      for (let k = 0; k <= 8; k++) beam(lerp(A, B, k / 8), lerp(D, c, k / 8)); for (let k = 0; k <= 5; k++) beam(lerp(A, D, k / 5), lerp(B, c, k / 5)); for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) { const q = lerp(lerp(A, B, i / 4), lerp(D, c, i / 4), j / 2); rod(q, heightAt(...q), q, z, 0.14, 0xb9bec1); } }
    block(rect([14872, 4628], SHORE, 16, 8), 3.2, 0xf0ece2, 0xf4f1ea); block(rect([14884, 4634], SHORE, 6, 5), 3, 0xf0ece2, 0xe3ddd0);
    canopy(rect([14938.5, 4590.5], SHORE, 13, 10), 2.8, 0xf6f3ea);
    for (const [x, y] of [[14961, 4596], [15005, 4632], [14897, 4545]]) { if (!on([x, y])) continue; const z = heightAt(x, y); for (const e of [-1.3, 1.3]) for (const f of [-1.3, 1.3]) rod([x + e, y + f], z, [x + e * 0.5, y + f * 0.5], z + 4, 0.12, 0x9a6a42); box(x, y, SHORE, 2, 2, z + 4, z + 4.3, plain(0x9a6a42)); box(x, y, SHORE, 2.4, 2.4, z + 5.8, z + 6.1, { roof: Roof.HIP, slope: 0.6, wc: 0xd9342f, rc: 0xd9342f }); }
    // ---- the pier: the boarded walk, the deck with its bar, white tents, yellow cabanas and sunbathers
    walk([[14971, 4621], [15002, 4576]], 2.4, 1.2, (x, y, dx, dy) => { for (const e of [-2, 2]) if (on([x, y])) rod([x - dy * e, y + dx * e], 0.9, [x - dy * e, y + dx * e], 2, 0.07, 0xf4f1ea); });
    { const u = unit(DECK[0], DECK[1]), n: P = [-u[1], u[0]], m: P = [15006.5, 4570.3], p = (a: number, b: number): P => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b], Z = 0.9;
      const put = (q: P) => on(q);
      if (put(m)) { box(...p(-2, 1), u, 9, 7, Z, Z + 3, { wall: Wall.GLASS, wc: 0x9a6a42, rc: 0x5a4238, roof: Roof.HIP, slope: 0.35 });
        for (const [a, b] of [[-10, 6], [-6.5, -6.5], [-2, -7], [2.5, -7], [7, -6]]) { const q = p(a, b); rod(q, Z, q, Z + 3, 0.1, 0xd9d4ca); box(q[0], q[1], u, 3.8, 3.8, Z + 2.8, Z + 3, { roof: Roof.TENT, slope: 0.6, wc: 0xfaf9f6, rc: 0xfaf9f6 }); }
        for (const b of [-7, -1, 5]) { const q = p(-15.5, b); cabin(q, u, 3.4, 0xd9a84a); }
        for (let a = 6; a <= 15; a += 3.6) { box(...p(a, 0), u, 3, 17, Z + 2.6, Z + 2.8, { roof: Roof.PANEL, wc: 0x9aa0a2, rc: 0xb9bec1, airy: true }); for (const b of [-8, 8]) rod(p(a, b), Z, p(a, b), Z + 2.6, 0.1, 0x8d8880); for (let b = -6; b <= 6; b += 3) box(...p(a, b), u, 2, 0.7, Z, Z + 0.4, plain(0xcfc8ba, 0xf8f6f0)); }
        for (let a = -10; a <= 4; a += 2.2) for (const b of [-10.6, 9.6]) box(...p(a, b), n, 1.9, 0.7, Z, Z + 0.4, plain(0xcfc8ba, 0xf8f6f0));
        for (const [a, b] of [[-12, -10], [-5, -11], [2, -11], [-9, 9], [0, 9], [8, 10.5], [14, -10.5], [17, 4], [-12, 9]]) { const q = p(a, b); turn(...q, [[Z, 0.09], [Z + 2.2, 0.09]], 0xe9e2d4); turn(...q, [[Z + 2.1, 1.5], [Z + 2.3, 1.45], [Z + 2.8, 0.1]], 0xfaf9f6); }
        rod(p(-17, -10), Z, p(-17, -10), Z + 9, 0.1, 0xd9dcdb); { const q = p(-17, -10); add({ k: "flag", x: q[0], y: q[1], t: Z + 8.8, g: 1.6 }); }
        for (let k = 0; k < 16; k++) s.person(...p(hash(k, 81) * 30 - 15, hash(k, 82) * 18 - 9), 8100 + k); } }
    // ---- the other pier: a bare steel grid on piles, waiting for its planks, a square of boards in the middle
    { const steel = 0xc3cacd, lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], beam = (p: P, q: P) => { if (on(p) && on(q)) rod(p, 1.3, q, 1.3, 0.2, steel); }, post = (q: P) => { if (on(q)) rod(q, -0.5, q, 1.3, 0.22, 0x8d877c); };
      for (const e of [-2, 0, 2]) beam([14861.5 + 0.84 * e, 4519 + 0.545 * e], [14894 + 0.84 * e, 4469 + 0.545 * e]);
      for (let k = 0; k <= 24; k++) { const q = lerp([14861.5, 4519], [14894, 4469], k / 24); beam([q[0] - 1.68, q[1] - 1.09], [q[0] + 1.68, q[1] + 1.09]); if (k % 4 === 0) post(q); }
      const A: P = [14880, 4464], B: P = [14905, 4479.7], c: P = [14920, 4457], D: P = [14895, 4440.5];
      for (let k = 0; k <= 10; k++) { beam(lerp(A, B, k / 10), lerp(D, c, k / 10)); beam(lerp(A, D, k / 10), lerp(B, c, k / 10)); if (k % 2 === 0) for (let j = 0; j <= 4; j++) post(lerp(lerp(A, B, k / 10), lerp(D, c, k / 10), j / 4)); }
      if (on([14900, 4460])) box(14901, 4459, [0.84, 0.545], 6, 6, 1.3, 1.6, plain(0x8f7a64)); }
    // ---- clipped balls along the pool walks, people
    for (const [x, y] of [[14842, 4767], [14852, 4757], [14884, 4799], [14893, 4781], [14919, 4766], [14925, 4745], [14927, 4725], [14918, 4708], [14868, 4706], [14862, 4742], [14852, 4750]]) ball(x, y, heightAt(x, y), 0.9, 0x5f8f4a);
    crowd(ccw([[14846, 4762], [14886, 4798], [14910, 4784], [14926, 4750], [14922, 4716], [14874, 4712], [14860, 4740]]), 45, 91); crowd(ccw([[14798, 4700], [14821, 4716], [14844, 4686], [14822, 4668]]), 14, 92); crowd(ccw([beach(2, 30), beach(100, 30), beach(100, 56), beach(2, 56)]), 30, 93); crowd(ccw([[14760, 4835], [14780, 4845], [14798, 4800], [14780, 4798]]), 10, 94);
    for (const q of [[14863, 4760], [14905, 4765], [14916, 4716], [14879, 4700], [14770, 4861], [14794, 4781]] as P[]) if (clear(...q, 1)) palm(q, 9);
    shade([14958, 4640], SEA, "thatch", 0xc4a472, 5); shade([14965, 4645], SEA, "thatch", 0xc4a472, 6);
  },
};
