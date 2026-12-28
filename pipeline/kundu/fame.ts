// Fame Residence Lara & Spa: a beige stone crescent under a brown mansard round its entrance court, the glass drum with its ringed cap, the
// straight wing stepping down to a lawn roof, the chain of blue pools with its red footbridges and straw huts, the steel tower of slides, the
// orange-tiled pergolas, tennis, gardens and the long awnings on the beach. Read off satellite images of 2026; looks from photographs of 2023-2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const STONE = 0xe4cda6, PALE = 0xefdfbf, TAUPE = 0xbda683, BROWN = 0x8d5f4a, ORANGE = 0xd4895a, WOOD = 0x8a5638, WHITE = 0xf6f4ee;
/** Along the shore and towards the sea; along the straight wing and across it. */
const SHORE: P = [0.82, 0.572], SEA: P = [0.572, -0.82], U: P = [0.707, -0.707], N: P = [0.707, 0.707];
/** A point of the straight wing: `t` metres along it, `w` across from its south-western face. */
const wing = (t: number, w: number): P => [14871 + U[0] * t + N[0] * w, 4876 + U[1] * t + N[1] * w];
const slab = (t0: number, t1: number, w0: number, w1: number): P[] => ccw([wing(t0, w0), wing(t1, w0), wing(t1, w1), wing(t0, w1)]);
const CRESCENT = ccw([[14873, 4921], [14878, 4927], [14881, 4938], [14882, 4945], [14880, 4955], [14876, 4965], [14871, 4972], [14887, 4984], [14893, 4976], [14899, 4963], [14903, 4948], [14902, 4933], [14898, 4919], [14891, 4908]]);
const DRUM: P = [14867.5, 4913.5], COURT: P = [14844, 4940];
/** The pools from the house down to the slides. */
const UPPER: P[] = [[14931.5, 4921.2], [14938, 4921.2], [14941, 4920], [14945.8, 4921.5], [14950, 4924.6], [14951.8, 4926.5], [14950, 4929.6], [14952, 4931], [14957, 4925.8], [14958.8, 4924], [14957, 4920.4], [14956.5, 4916], [14955, 4915.4], [14955, 4911], [14933.5, 4910], [14933.5, 4916.5], [14931.5, 4918.5]];
const BAYS: P[] = [[14933.5, 4905.8], [14954.6, 4905.8], [14954.6, 4889.6], [14933.5, 4889.6], [14933.5, 4892.5], [14941, 4893.5], [14942, 4895.5], [14938, 4896], [14934, 4895], [14934, 4899], [14940, 4900], [14942, 4901.5], [14940, 4903], [14933.5, 4902]];
const LANES: P[] = [[14956.2, 4903.6], [14980.2, 4903.6], [14980.2, 4891.5], [14956.2, 4891.5]];
const RIVER: P[] = [[14933.3, 4885.8], [14940.8, 4886.7], [14950, 4886], [14955, 4885.8], [14958.3, 4883], [14960.8, 4880], [14964, 4879], [14970, 4877.5], [14980, 4877.5], [14980.4, 4873], [14982.5, 4869], [14979, 4868], [14977, 4865], [14975, 4861], [14975, 4857.5], [14978, 4854], [14983, 4852.5], [14982.5, 4851], [14968, 4851], [14967.7, 4855], [14968.5, 4858], [14967, 4861.7], [14965, 4866.7], [14960.8, 4871], [14956.7, 4875], [14952.5, 4876.7], [14946.7, 4876.7], [14940, 4877], [14935.8, 4879], [14933, 4882.5]];
const KIDNEY: P[] = [[14987.5, 4879], [14990.8, 4880], [14994, 4878], [14995, 4875], [14991.7, 4873], [14988, 4871], [14985, 4869], [14983, 4871], [14984, 4875], [14986, 4877.5]];
const MIDDLE: P[] = [[14988.8, 4867.9], [14995, 4868.8], [14998, 4866.7], [14999, 4863], [15001.7, 4861.7], [15006.7, 4862.5], [15008, 4860], [15006, 4855], [15001.7, 4853], [14996.7, 4853], [14991.7, 4855], [14987.5, 4855], [14986.7, 4858], [14988.8, 4862.5]];
const EASTERN: P[] = [[15011.7, 4867.5], [15013.8, 4871.3], [15017.5, 4871.8], [15019.6, 4869.6], [15020.8, 4866], [15024, 4865], [15025.8, 4861.7], [15024, 4858], [15020, 4855.8], [15015.8, 4855], [15016.7, 4857], [15018.3, 4860.8], [15018, 4864], [15015.8, 4864], [15013, 4863.3], [15011.7, 4861.7], [15009, 4860.8], [15007.5, 4862.5], [15008.3, 4865]];
const LAGOON: P[] = [[14985, 4850], [14991.7, 4852], [14997.5, 4850.8], [15004, 4850], [15008, 4852.5], [15011.7, 4853.3], [15016, 4852.5], [15017, 4849], [15016, 4845], [15013, 4840], [15008, 4835.8], [15000, 4834.3], [14994, 4835], [14989, 4836], [14982.5, 4835.8], [14979, 4839], [14979, 4841.7], [14983, 4843], [14985, 4846.7]];
const ROUND = arc([15000.2, 4878.3], 4.8, 0, 345, 22);
/** Where the slides land, with a star in its tiles; the small children's pools beside it. */
const STAR: P[] = [[15029, 4830.5], [15044, 4830], [15044, 4817.3], [15029, 4817.3], [15029, 4821], [15027.5, 4824], [15029, 4827]];
const SPLASH: P[][] = [[[15031, 4853], [15037.5, 4853], [15037.5, 4838], [15031, 4838]], [[15039, 4847.5], [15045, 4847.5], [15045, 4838], [15039, 4838]]];
/** The restaurant under its many orange roofs. */
const TILED = ccw([[14974, 4816], [14981, 4816], [14981, 4809], [14987, 4809], [14987, 4806], [14992, 4806], [14992, 4801], [15001, 4800], [15001, 4772], [14993, 4773], [14985, 4783], [14978, 4787], [14975, 4793], [14969, 4797], [14969, 4806], [14974, 4806]]);

export const fame: Resort = {
  name: "Fame Residence", zone: ZONES.fame,
  decks: [{ p: ccw([[14925, 4934], [14962, 4934], [14990, 4902], [15027, 4868], [15047, 4845], [15048, 4812], [15010, 4820], [14980, 4832], [14962, 4850], [14925, 4886]]) }],
  pools: [
    { p: UPPER }, { p: BAYS }, { p: LANES }, { p: RIVER }, { p: KIDNEY }, { p: MIDDLE }, { p: EASTERN }, { p: LAGOON }, { p: ROUND }, { p: STAR }, ...SPLASH.map(p => ({ p, c: C.AZURE })),
  ],
  courts: [
    { kind: "tennis", at: [14953.6, 4791], u: [0.69, -0.724], l: 31, w: 16, round: C.PITCH, inner: C.CLAY }, { kind: "tennis", at: [14978.8, 4765.3], u: [0.69, -0.724], l: 31, w: 16, round: C.PITCH, inner: C.CLAY },
    { kind: "volley", at: [15117, 4729], u: SHORE, l: 22, w: 13 },
  ],
  edges: [
    // the wall to the road with its gap for the drive, the fence to the north-east, the hedge towards Delphin
    { l: [[14839, 4979], [14890, 5017]], kind: "wall", h: 1.8, c: 0xe6d8bc, cap: TAUPE }, { l: [[14898, 5012], [14938, 4956], [15071, 4822], [15104, 4785]], kind: "fence", h: 2 }, { l: [[14897, 5008], [14936, 4955], [15069, 4821], [15102, 4784]], kind: "hedge", h: 1.8, w: 1.4 },
    { l: [[14861, 4880], [14940, 4795], [15019, 4710]], kind: "hedge", h: 1.5, w: 1.1 }, { l: [[15098, 4783], [15112, 4768]], kind: "hedge", h: 1.4 },
    { l: [[14921, 4919], [14921, 4943], [14933, 4943], [14933, 4919], [14921, 4919]], kind: "fence", h: 2.4, c: 0x2f5a4a },
  ],
  rows: [
    // white parasols follow every shore of the water
    { l: [[14932, 4933], [14946, 4934]], step: 3 }, { l: [[14960, 4909], [14979, 4908]], step: 3, c: WHITE }, { l: [[14956, 4886.5], [14978, 4886.5]], side: -1, step: 3 }, { l: [[14982, 4904], [14983, 4890]], step: 3 },
    { l: [[14984, 4884], [14995, 4884], [15004, 4886]], step: 3 }, { l: [[15007, 4881], [15014, 4875], [15022, 4872]], step: 2.8 }, { l: [[15029, 4866], [15028, 4857], [15022, 4850]], side: 1, step: 2.8 },
    { l: [[15021, 4846], [15015, 4835], [15004, 4830], [14990, 4830], [14978, 4834]], side: 1, step: 2.8, rows: 2 }, { l: [[14931, 4874], [14945, 4874], [14955, 4872]], side: -1, step: 3 },
    { l: [[15027, 4815], [15043, 4813]], side: -1, step: 3 }, { l: [[14930, 4906], [14930, 4890]], side: -1, step: 3 },
  ],
  fields: [
    { p: ccw([[15000, 4832], [15020, 4828], [15026, 4836], [15026, 4850], [15018, 4846], [15014, 4836]]), u: SHORE, dx: 3, dy: 3.2 },
    { p: ccw([[14962, 4912], [14975, 4914], [14985, 4901], [14981, 4896], [14981, 4907]]), u: SHORE, dx: 3, dy: 3.2 },
    // the beach: loungers under and in front of the awnings, loose ones towards the water
    { p: ccw([[15033, 4688], [15060, 4709], [15076, 4686], [15050, 4668]]), u: SHORE, dx: 2.3, dy: 3.6, kind: "bare" },
    { p: ccw([[15068, 4714], [15098, 4736], [15112, 4721], [15080, 4699]]), u: SHORE, dx: 2.3, dy: 3.6, kind: "bare", full: 0.85 },
    { p: ccw([[15052, 4666], [15078, 4683], [15112, 4710], [15126, 4694], [15064, 4650]]), u: SHORE, dx: 4, dy: 5, kind: "bare", full: 0.3 },
  ],
  lamps: [[[14916, 4896], [14946, 4864], [14976, 4829], [15002, 4798], [15030, 4764]], [[14908, 4984], [14950, 4940], [14995, 4896], [15056, 4838]], [[15036, 4762], [15070, 4788], [15090, 4792]], [[14820, 4968], [14832, 4950]]],
  palmRows: [
    [[14913, 4896], [14925, 4881], [14936, 4868]], [[14900, 4975], [14925, 4950], [14948, 4938]], [[14966, 4924], [15000, 4892], [15024, 4868]], [[15046, 4840], [15068, 4817], [15088, 4798]],
    [[15018, 4799], [15014, 4785], [15018, 4773]], [[15025, 4740], [15042, 4750], [15046, 4742]], [[15058, 4735], [15078, 4749], [15100, 4765]], [[15040, 4731], [15054, 4718]], [[15056, 4736], [15068, 4722]],
    [[14946, 4820], [14966, 4797], [14990, 4770], [15003, 4757]],
  ],
  palms: [[14983, 4857], [14981, 4859], [14986, 4855], [14945, 4894], [14963, 4886], [14971, 4885], [14986, 4886], [14995, 4871], [15005, 4873], [15022, 4852], [14962, 4845], [14958, 4840], [14926, 4896], [14929, 4925], [14946, 4925], [14973, 4912], [14905, 4884], [15012, 4808], [15022, 4812]],
  // pines and broad crowns along the north-eastern fence, palms elsewhere; the cabin lawn is left open in places
  tree: (x, y, r, k) => (y > 4961 - (x - 14938) * 1.007 - 14 && x > 14920 ? (k < 0.6 ? "pine" : "leaf") : x > 15030 && x < 15100 && y < 4778 && y > 4720 && k < 0.62 ? null : k < 0.65 && r < 4 ? "palm" : k < 0.88 ? "leaf" : "pine"),

  ground({ paint, way }) {
    // ---- the entrance court: paving, the drive round the fountain's island
    paint(ccw([[14810, 4956], [14828, 4974], [14846, 4966], [14866, 4950], [14872, 4930], [14862, 4920], [14848, 4912], [14834, 4918], [14822, 4940]]), C.PAVERS);
    way([[14817, 4979], [14832, 4960], [14839, 4953]], 6, C.TARMAC); way([[14804, 4974], [14818, 4961], [14831, 4946]], 5, C.TARMAC); way(arc(COURT, 13.6, 0, 360, 28), 6.4, C.TARMAC); paint(arc(COURT, 10.4, 0, 345, 24), C.BEDS);
    // ---- the gardens and lawns, the long stone walk from the house to the sea, the red paths
    paint(ccw([[14906, 4902], [14922, 4944], [14908, 4972], [14894, 4990], [14916, 4966], [14933, 4944], [14930, 4886]]), C.LAWN);
    paint(ccw([[14926, 4868], [14940, 4880], [14970, 4845], [15008, 4815], [15046, 4806], [15090, 4792], [15108, 4778], [15060, 4730], [15038, 4744], [15022, 4738], [15008, 4752], [14975, 4790], [14944, 4826]]), C.LAWN);
    way([[14914, 4901], [14927, 4885], [14946, 4862], [14975, 4828], [15000, 4798], [15018, 4773], [15032, 4757], [15046, 4740]], 4.4, C.SLABS); way([[14975, 4828], [14992, 4832]], 2.6, C.SLABS); way([[14946, 4862], [14960, 4872]], 2.6, C.SLABS);
    way([[14882, 4858], [14906, 4832], [14926, 4813], [14941, 4814], [14968, 4785], [14992, 4759], [15006, 4744], [15018, 4726]], 3.4, C.BRICKS);
    way([[14906, 4989], [14925, 4968], [14953, 4940], [14990, 4902], [15025, 4868], [15058, 4834], [15080, 4808], [15092, 4793]], 3.4, C.BRICKS);
    way([[15000, 4808], [15014, 4810], [15028, 4805], [15038, 4795], [15041, 4784], [15037, 4772], [15028, 4766]], 3, C.BRICKS); way([[15040, 4760], [15056, 4772], [15072, 4786], [15088, 4795]], 3, C.BRICKS);
    // ---- the pale paving round the water, the beds between
    paint(ccw([[14927, 4936], [14958, 4938], [14972, 4922], [14988, 4906], [15006, 4890], [15030, 4866], [15044, 4852], [15048, 4836], [15050, 4808], [15040, 4806], [15024, 4812], [15022, 4826], [15000, 4828], [14978, 4832], [14964, 4836], [14950, 4850], [14936, 4866], [14926, 4878]]), C.PLAZA);
    for (const [x, y, r] of [[14983, 4857, 4.2], [14962, 4910, 3], [14970, 4886, 2.4], [14986, 4886, 2.4], [14999, 4889, 2.2], [15015, 4853, 2.6], [14921, 4895, 2.6]]) paint(arc([x, y], r, 0, 345, 16), C.BEDS);
    paint(ccw([[14921, 4919], [14921, 4943], [14933, 4943], [14933, 4919]]), C.PITCH);
    // ---- under the slides and the show ground, the crescent's terrace
    paint(ccw([[15042, 4842], [15066, 4818], [15072, 4806], [15052, 4792], [15036, 4808], [15044, 4815]]), C.KORDON);
    paint(ccw([[14998, 4746], [15002, 4764], [15018, 4782], [15030, 4772], [15022, 4750], [15008, 4737]]), C.KORDON); paint(arc([15005, 4747], 8, 90, 270, 12), C.DUNE);
    paint(ccw([[14890, 4910], [14900, 4920], [14906, 4940], [14903, 4962], [14892, 4982], [14900, 4988], [14914, 4968], [14918, 4942], [14912, 4916], [14900, 4904]]), C.PLAZA);
    // ---- the beach: the green carpet between the palms, the boards going on over the sand
    way([[15046, 4740], [15060, 4722], [15074, 4706]], 2.8, C.PITCH); way([[15074, 4706], [15092, 4683]], 2.6, C.BOARDS);
  },

  shapes(s) {
    const { add, prism, turn, box, rod, block, canopy, slats, plain, heightAt, on, seats, slide, coil, cabin, board, flags, footbridge, solar, plant, fountain, crowd, table, coach, bend, clear } = s;
    const g = heightAt(14880, 4940), base = g + 7;
    const ball = (x: number, y: number, z: number, r: number, c: number) => turn(x, y, [[z, r * 0.5], [z + r * 0.4, r], [z + r * 1.3, r], [z + r * 1.8, r * 0.4]], c);
    /** A flat shape lying on a pool's floor: waves and stars in darker tiles. */
    const tile = (p: P[], c: number) => { const z = heightAt(...p[0]); prism(ccw(p), z - 0.2, z + 0.03, plain(c, c, { airy: true })); };
    // ---- the crescent: two floors of arcade below, six of rooms, one set back, the brown mansard with its dormers and sun panels
    prism(CRESCENT, g - 2, base, { wall: Wall.MALL, wc: STONE, rc: PALE, floor: 3.5 }); prism(offset(CRESCENT, 0.9), base - 0.3, base + 0.3, plain(PALE));
    prism(CRESCENT, base, base + 19.2, { wall: Wall.FLATS, wc: STONE, rc: PALE, floor: 3.2 }); prism(offset(CRESCENT, 0.7), base + 19.2, base + 19.8, plain(PALE));
    prism(offset(CRESCENT, -1.6), base + 19.8, base + 22.6, { wall: Wall.RIBBON, wc: PALE, rc: PALE, floor: 2.8 });
    prism(offset(CRESCENT, -0.8), base + 22.6, base + 23.2, plain(PALE)); prism(offset(CRESCENT, -1.4), base + 23.2, base + 26, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: BROWN, rc: 0xa06e56 }); prism(offset(CRESCENT, -5), base + 26, base + 26.8, plain(BROWN, 0x9a7260));
    for (const l of [[[14891, 4908], [14898, 4919], [14902, 4933], [14903, 4948], [14899, 4963], [14893, 4976], [14887, 4984]], [[14871, 4972], [14876, 4965], [14880, 4955], [14882, 4945], [14881, 4938], [14878, 4927], [14873, 4921]]] as P[][])
      walk(l, 4.4, 2, (x, y, dx, dy) => box(x - dy * 1.2, y + dx * 1.2, [dx, dy], 1.8, 1, base + 23.8, base + 25.4, plain(0x3c5262, PALE)));
    solar([[14885, 4925], [14896, 4925], [14895, 4960], [14885, 4968]], base + 26.8, [0.2, 0.98], 2.6); solar([[14880, 4970], [14890, 4962], [14888, 4976]], base + 26.8, [0.6, 0.8], 2.6);
    // the tall strip of glass down the curve, and the lift box on the roof
    { const u = unit([14903, 4948], [14902, 4933]); box(14902.8, 4940, u, 6.5, 1.4, base, base + 20, { wall: Wall.CURTAIN, wc: 0x8a8474, rc: PALE }); box(14892, 4968, [0.55, 0.83], 7, 7, base + 26, base + 31, plain(STONE, PALE)); }
    // the low rooms curving along the crescent's foot, pergolas of orange squares over its terrace
    for (let k = 0; k < 9; k++) { const a = -0.66 + k * 0.155, q: P = [14850 + Math.cos(a) * 60, 4945 + Math.sin(a) * 60], u: P = [-Math.sin(a), Math.cos(a)]; if (k % 4 === 3) continue; canopy(rect(q, u, 7.6, 5), 3.6, ORANGE, { roof: Roof.HIP, slope: 0.18 }, 0x8a6a52); table([q[0] + 1, q[1] - 1], WHITE, a); }
    // the fan of striped canvas where the two wings meet, white tents by it
    prism(ccw(arc([14900, 4903], 10, -55, 75, 12).concat([[14900, 4903]])), g + 4.4, g + 5, { roof: Roof.FAN, wc: 0x8d8478, rc: 0xb9ab9a }); for (const [x, y] of [[14911, 4904], [14910, 4894]]) { canopy(rect([x, y], [0.8, 0.6], 5, 5), 3, WHITE, { roof: Roof.TENT, slope: 0.55 }); }
    // ---- the north end stepping up to the road
    for (const [x, y, l, w, h, rc] of [[14855, 4973, 17, 13, 20, 0xe9e2d2], [14868.5, 4986, 17, 17, 23.5, 0x8b9096], [14882, 4999, 17, 12, 20, 0xeee8d8]]) { const p = ccw(rect([x, y], N, l, w)); prism(p, g - 2, g + h, { wall: Wall.RIBBON, wc: STONE, rc, roof: Roof.FLAT, floor: 3.2 }); prism(offset(p, 0.4), g + h, g + h + 0.6, plain(PALE, rc)); plant(p, g + h + 0.6, 3, Math.round(x)); }
    // ---- the glass drum, its ring of columns and the cap of stacked rings
    { const [x, y] = DRUM; prism(ccw(arc(DRUM, 9, 0, 348, 28)), g - 1, base + 22, { wall: Wall.CURTAIN, wc: 0x76808a, rc: PALE, floor: 3.2 });
      for (const z of [base + 1, base + 12]) turn(x, y, [[z, 9.3], [z + 0.6, 9.3]], PALE);
      turn(x, y, [[base + 22, 9.8], [base + 23, 9.8]], STONE); turn(x, y, [[base + 23, 7.4], [base + 29, 7.4]], 0x54606a);
      for (let k = 0; k < 18; k++) { const q: P = [x + Math.cos(k * 0.349) * 9, y + Math.sin(k * 0.349) * 9]; rod(q, base + 23, q, base + 29, 0.36, PALE); }
      for (const [k, [h, r]] of [[29, 10.3], [30.2, 9.4], [30.8, 10], [32, 9], [32.6, 9.6], [33.8, 8.2]].entries()) turn(x, y, [[base + h, r], [base + [30.2, 30.8, 32, 32.6, 33.8, 34.4][k], r - 0.2]], k % 2 ? 0x7a6650 : TAUPE);
      turn(x, y, [[base + 34.4, 6], [base + 34.9, 5.6]], 0xcbb894); turn(x, y, [[base + 34.9, 1.2], [base + 36.2, 0.3]], 0x7a6650); }
    // ---- the square lift tower set on its corner, its cage of louvres on top
    { const x = 14850.5, y = 4914, p = ccw(rect([x, y], N, 11.5, 11.5)); prism(p, g - 2, g + 35, { wall: Wall.PLAIN, wc: PALE, rc: 0xcfc6b4 }); prism(offset(p, 0.9), g + 28, g + 30, plain(STONE, PALE));
      for (let k = 1; k < 9; k++) box(x - 4.1, y - 4.1 - 0.15, [0.707, -0.707], 1.6, 0.4, g + k * 3.2, g + k * 3.2 + 1.3, plain(0x3c5262));
      for (const q of p) rod(q, g + 35, q, g + 39.5, 0.22, 0x4a4238); for (const h of [36.2, 37.4, 38.6, 39.5]) p.forEach((q, i) => rod(q, g + h, p[(i + 1) % 4], g + h, 0.12, 0x6a5e50)); plant(p, g + 35, 3, 57); }
    // ---- the porch: a gabled canopy on a gilded pillar, the name on the pylon; the stepped fountain with its blue and white balls
    { const u: P = [-0.707, 0.707]; box(14853, 4929, u, 3.2, 3.2, g - 1, g + 9, plain(0xd9b66a)); for (const q of rect([14854, 4928], u, 12, 8)) rod(q, g - 0.5, q, g + 7.6, 0.3, PALE);
      prism(ccw(rect([14854, 4928], u, 15, 10)), g + 7.6, g + 8.4, { roof: Roof.HIP, slope: 0.55, wc: TAUPE, rc: 0xcbb894 }); box(14851, 4932, [1, 0], 3.6, 1, g + 8.4, g + 17, plain(0xd9b66a, TAUPE)); board(14851, 4931.2, g + 13, "FAME", 1, 0x5a4020, 0xf0e2c0); }
    { const [x, y] = COURT, z = heightAt(x, y); for (const [r, h, dx] of [[7.6, 0.7, 0], [5, 1.5, 1.2], [2.8, 2.4, 2.4]]) { turn(x + dx, y - dx, [[z, r], [z + h, r]], 0x3e464e); turn(x + dx, y - dx, [[z + h, r - 0.5], [z + h + 0.12, r - 0.5]], 0x6fc6d8); }
      fountain([x + 2.4, y - 2.4], 1.6); for (let k = 0; k < 12; k++) ball(x + Math.cos(k * 0.524) * 8.8, y + Math.sin(k * 0.524) * 8.8, z, 0.7, k % 3 ? 0xf6f8fa : 0x7fc0e8); }
    // the gate on the road
    { const u: P = [0.82, 0.572], z = heightAt(14825, 4966);
      for (const e of [-9.5, 9.5]) box(14825 + u[0] * e, 4966 + u[1] * e, u, 3, 3, z - 0.5, z + 5, plain(STONE, TAUPE));
      box(14825, 4966, u, 22, 4, z + 5, z + 6.2, plain(TAUPE, BROWN)); board(14825, 4964, z + 6.2, "FAME RESIDENCE", 1.3, 0x5a4020, 0xf0e2c0); flags([[14838, 4974], [14845, 4979]], 4); coach(14832, 4951, [0.7, 0.714], 7, 0xf4f5f3); }
    // ---- the straight wing: a two-floor foot of terraces, the tall block with its dark glass end, the lower block under lawns
    prism(slab(-22, 76, 0, 37), g - 2, base, { wall: Wall.MALL, wc: STONE, rc: 0xd9cdb6, floor: 3.5 }); prism(offset(slab(-22, 76, 0, 37), 0.6), base - 0.2, base + 0.4, plain(PALE, 0xd9cdb6));
    { const p = slab(-22, 37, 3, 27); prism(p, base, base + 19.2, { wall: Wall.FLATS, wc: STONE, rc: PALE, floor: 3.2 }); prism(offset(p, 0.5), base + 19.2, base + 19.8, plain(PALE));
      for (const q of [slab(-20, 35, 4.5, 13), slab(-20, 35, 17, 25.5)]) prism(q, base + 19.8, base + 22.4, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.3, wc: BROWN, rc: 0x9a6a54 });
      for (let t = -18; t < 34; t += 4.4) for (const w of [4.4, 25.6]) box(...wing(t, w), U, 1.8, 0.7, base + 20.4, base + 21.8, plain(0x3c5262, PALE));
      prism(slab(-14, 32, 13.5, 16.5), base + 19.8, base + 20.6, { roof: Roof.GLASSHOUSE, wc: 0x6d8d96, rc: 0x9fc4c4 }); plant(slab(10, 34, 8, 22), base + 22.4, 5, 41);
      prism(slab(37, 39.4, 4, 26), base, base + 23, plain(TAUPE, PALE)); for (const w of [8, 15, 22]) box(...wing(39.6, w), N, 3, 0.6, base + 1, base + 20, { wall: Wall.CURTAIN, wc: 0x4a5258, rc: PALE });
      prism(slab(37.5, 39, 10, 20), base + 23, base + 25, plain(TAUPE, BROWN)); }
    { const p = slab(40, 70, 4, 33); prism(p, base, base + 3.2, { wall: Wall.RIBBON, wc: STONE, rc: PALE, floor: 3.2 }); prism(offset(p, 0.4), base + 3.2, base + 3.7, plain(PALE));
      for (const q of [slab(48, 68, 6, 30), slab(41, 47, 6, 15), slab(41, 47, 22, 31)]) prism(q, base + 3.7, base + 3.85, plain(0x6f9a50, 0x78a456));
      slats(slab(68.5, 74, 5, 32), 8.6, 0x9c5a44, 1.3); slats(slab(42, 50, 16, 21), base + 5.6 - heightAt(...wing(46, 18)), ORANGE, 0.9);
      for (let t = 50; t < 68; t += 5) for (const w of [9, 27]) ball(...wing(t, w), base + 3.85, 0.6, 0x4f8040); }
    // terraces with their white sails along the wing towards the pools, the red lean-to on the other side
    for (let t = 2; t < 72; t += 4.6) { const q = wing(t, 39.4); canopy(rect(q, U, 3.6, 3.6), 3.4, t % 9.2 < 4.6 ? WHITE : 0xe9dcc2, { roof: Roof.TENT, slope: 0.25 }); table(wing(t, 42.4), WHITE, t); }
    prism(slab(8, 62, -5.5, -0.2), g - 1, g + 4, { wall: Wall.GLASS, roof: Roof.METAL, wc: STONE, rc: 0xab6450 });
    // ---- the orange roofs of the garden restaurant, its little neighbours and the white tents
    { const z = block(TILED, 3.4, PALE, BROWN, { wall: Wall.GLASS }); for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { const q: P = [14971.6 + i * 5 + (j % 2) * 1.6, 4774.5 + j * 4.9]; if (inside(TILED, ...q)) box(q[0], q[1], [1, 0], 5.4, 5.2, z + 3.4, z + 3.8 + ((i + j) % 3) * 0.3, { roof: Roof.HIP, slope: 0.3, wc: (i + j) % 2 ? ORANGE : 0xc4724a, rc: (i + j) % 2 ? ORANGE : 0xc4724a }); }
      block(rect([14978.5, 4785], [0.64, -0.77], 17, 7), 3.8, PALE, 0x9a6a5a); }
    block(rect([14963, 4811.5], [1, 0], 7.5, 12), 3.2, PALE, ORANGE, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 }); canopy(rect([14957.5, 4813], [1, 0], 3, 10), 2.8, 0x5f9a5a);
    for (const [x, y] of [[14950, 4834], [14953, 4829], [14948, 4827]]) canopy(rect([x, y], [0.8, 0.6], 4.6, 4.6), 2.8, WHITE, { roof: Roof.TENT, slope: 0.55 });
    canopy(rect([14957, 4820], [1, 0], 8, 6), 3, ORANGE, { roof: Roof.HIP, slope: 0.3 });
    // ---- the water: waves and stars in the tiles
    for (const [x, y, a, l] of [[14942, 4881.5, 0.1, 13], [14957, 4878, 0.5, 11], [14968, 4868, -0.9, 14], [14973, 4856, -1.2, 9], [14990, 4845, -0.5, 13], [15003, 4842, 0.2, 14], [14996, 4860, 0.3, 11], [15018, 4865, 1.1, 8], [14946, 4917, -0.2, 13], [14944, 4897, -0.6, 10]]) { const u: P = [Math.cos(a), Math.sin(a)], n: P = [-u[1], u[0]], edge = (e: number) => Array.from({ length: 9 }, (_, k): P => { const t = k / 8 - 0.5, o = Math.sin(t * 6.283) * 1.4 + e * Math.cos(t * 3.1416); return [x + u[0] * t * l + n[0] * o, y + u[1] * t * l + n[1] * o]; }); tile([...edge(-1), ...edge(1).reverse()], 0x3a84cc); }
    for (const [x, y, r, c] of [[14938, 4882, 1.6, 0xd8f4f6], [14962, 4874, 2, 0x2f66b4], [14999, 4841, 2.2, 0xd8f4f6], [14952, 4894, 1.6, 0x2f66b4], [14942, 4915, 1.5, 0xd8f4f6], [15032.5, 4826.5, 2, 0xf4f4f0], [15034, 4846, 1.2, 0xf0a8c0], [15042, 4842, 1.1, 0xf0a8c0]]) tile(Array.from({ length: 10 }, (_, k): P => [x + Math.cos(k * 0.6283 + 1.571) * r * (k % 2 ? 0.42 : 1), y + Math.sin(k * 0.6283 + 1.571) * r * (k % 2 ? 0.42 : 1)]), c);
    for (const e of [-1, 1]) tile([[15033, 4824 + e * 0.6], [15043.5, 4822 + e * 5.6], [15043.5, 4822 + e * 3.2]], 0x2a58a8);
    for (let k = 0; k < 4; k++) box(14961 + k * 5.4, 4897.5, [1, 0], 0.5, 10, heightAt(14970, 4897) - 0.2, heightAt(14970, 4897) + 0.03, plain(0x3a84cc, 0x3a84cc, { airy: true }));
    fountain([14995, 4878], 1); turn(15000.2, 4878.3, [[heightAt(15000, 4878), 0.8], [heightAt(15000, 4878) + 0.8, 0.5]], PALE);
    // ---- on the water's edges: red footbridges, the two long ones across, the island's rocks, straw huts, wooden pavilions
    for (const [a, b] of [[[14981, 4866], [14998, 4870]], [[14983, 4872.5], [14995, 4877]], [[15001, 4866], [15009, 4855]], [[15008, 4856], [15017, 4842]], [[14974, 4860], [14986, 4852]]] as [P, P][]) footbridge(a, b, 2.4, 0.9, 0xc4623a, 0xb4452a);
    for (const y of [4907.8, 4887.6]) footbridge([14929, y], [14957, y], 2.6, 0.25, 0xd9cdb6, 0xb4452a);
    for (let k = 0; k < 14; k++) s.boulder(14983 + Math.cos(k * 0.45) * 4.4, 4857 + Math.sin(k * 0.45) * 4.4, 0.8 + (k % 3) * 0.25, 700 + k, [0xd9b98e, 0xc9a47c, 0xe3cfa8]);
    for (const [x, y, w] of [[14971, 4843, 8], [14979.5, 4846, 6.6]]) cabin([x, y], [0.83, -0.55], w, 0xa8865a, false);
    for (const [x, y] of [[14925, 4911], [14944.5, 4911], [14925, 4884], [14944.5, 4884], [14983.5, 4864.5], [14998, 4869.5]]) cabin([x, y], [0.707, -0.707], 4.8, 0x7a4636, false);
    for (const [x, y] of [[14968, 4866], [14990, 4850]]) canopy(rect([x, y], [0.707, -0.707], 3, 3), 2.6, ORANGE, { roof: Roof.TENT, slope: 0.5 });
    // the two great lattice roofs over the pool restaurant
    for (const [x, y] of [[14946.5, 4865.5], [14956.5, 4854.5]]) { slats(ccw(rect([x, y], U, 11.5, 11.5)), 3.6, 0xc98a5c, 1.25); slats(ccw(rect([x, y], N, 11.5, 11.5)), 3.5, 0xa96c48, 2.9); for (const e of [-3, 3]) for (const f of [-3, 3]) table([x + e, y + f], WHITE, 0.8); }
    // the pool bar by the fence, the curved sun steps above the first pool
    block(rect([14993, 4894], [0.707, -0.707], 12, 6), 3.2, PALE, 0x8a5040, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.35 }); slats(ccw(rect([14989, 4890], [0.707, -0.707], 11, 4.4)), 3, WHITE, 1.1);
    seats([14955, 4914], 6, 15, -5, 80, 4, 0xe9e6dc, 0.3);
    // ---- the slides: a steel tower on teal legs, flumes in green and orange, orange and white, teal, white, and the straight ones
    { const x = 15056, y = 4820, z = heightAt(x, y), steel = 0x3f8fa8, striped = (p: [number, number, number][], a: number, b: number, w = 1.4) => { const l = bend(p, 7), end = heightAt(l.at(-1)![0], l.at(-1)![1]); for (let i = 0; i + 1 < l.length; i++) add({ k: "limb", from: [l[i][0], l[i][1], end + l[i][2] + w / 2], to: [l[i + 1][0], l[i + 1][1], end + l[i + 1][2] + w / 2], r0: w / 2, r1: w / 2, c: (i >> 2) % 2 ? b : a, dark: true }); for (let i = 3; i < l.length; i += 8) if (l[i][2] > 1.5) turn(l[i][0], l[i][1], [[heightAt(l[i][0], l[i][1]), 0.2], [end + l[i][2], 0.2]], steel); };
      if (on([x, y])) { for (const e of [-3.4, 0, 3.4]) for (const f of [-3.4, 3.4]) rod([x + e, y + f], z - 0.3, [x + e, y + f], z + 16.5, 0.24, steel);
        for (const h of [8, 11.5, 15]) box(x, y, [1, 0], 8, 8, z + h, z + h + 0.3, plain(0x9aa6ac, 0xc3cacd));
        for (let k = 0; k < 15; k++) box(x + 4.6 + k * 0.5, y + 4.4, [1, 0], 0.55, 1.8, z + 15 - k, z + 15.25 - k, plain(0xb9bec1));
        for (const e of [-4, 4]) { rod([x + e, y - 4], z + 15.3, [x + e, y + 4], z + 16.3, 0.08, 0xd9dcdb); rod([x - 4, y + e], z + 16.3, [x + 4, y + e], z + 16.3, 0.08, 0xd9dcdb); }
        rod([x, y], z + 15, [x, y], z + 20, 0.1, 0xd9dcdb); add({ k: "flag", x, y, t: z + 19.8, g: 1.2 }); }
      striped([[15053, 4824, 15], ...coil([15048, 4828.5], 4.2, -30, 1.35, 12.5, 6.5), [15046, 4824, 3], [15040.5, 4825.5, 0.4]], 0x3f9a4f, 0xe8883a);
      striped([[15056, 4816, 12], ...coil([15055, 4808], 4.6, 90, -1.3, 10, 4.5), [15048, 4813, 2.4], [15042, 4820, 0.4]], 0xe8883a, 0xf4f0e2);
      slide([[15058, 4822, 15], ...coil([15064, 4820], 4.8, 160, 1.6, 13, 4.5), [15055, 4824, 2.6], [15048, 4822.5, 1], [15042.5, 4822, 0.3]], 0x4ac4c8, 1.7, true);
      striped([[15058, 4814, 11.5], ...coil([15066, 4808], 5, 120, -1.5, 9.5, 2.4), ...coil([15060, 4802], 3.6, 40, -0.8, 2.2, 1), [15050, 4807, 0.6], [15046, 4815, 0.3]], 0xf4f4f0, 0xc3cacd);
      for (const [e, c, h] of [[-4, 0x4ac4c8, 8], [-1.4, 0xf4f4f0, 8], [1.2, 0x3f9a4f, 6]] as [number, number, number][]) slide([[15054, 4823 + e, h], [15049, 4823 + e, h * 0.55], [15046, 4823 + e, 1.2], [15042.5, 4823 + e, 0.3]], c, 1.2); }
    // the curved white pergola under the slides, the long tiled bar beyond
    { const c: P = [15060, 4815], z = heightAt(15052, 4800) + 3.2, a = arc(c, 15, 220, 292, 8), b = arc(c, 22, 220, 292, 8); for (let k = 0; k <= 8; k++) { rod(a[k], z, b[k], z, 0.2, WHITE); for (const q of [a[k], b[k]]) rod(q, heightAt(...q), q, z, 0.18, WHITE); if (k) { rod(a[k - 1], z, a[k], z, 0.2, WHITE); rod(b[k - 1], z, b[k], z, 0.2, WHITE); } } }
    slats(ccw(rect([15072, 4798], SHORE, 21, 10)), 3.6, 0xc4744a, 1.1);
    // the children's club behind its painted wall, sails over the small pools
    for (let k = 0; k < 7; k++) box(15031.5 + k * 2.1, 4857.5 - k * 0.5, [0.97, -0.23], 2.1, 1, heightAt(15038, 4856), heightAt(15038, 4856) + 2.8 + (k % 3) * 0.4, plain([0x3f8fd0, 0xf0c33c, 0xe8603a, 0x4fb4c8][k % 4]));
    for (const [x, y] of [[15034, 4850], [15042, 4850]]) canopy(rect([x, y], [1, 0], 7.4, 5), 3.4, WHITE, { roof: Roof.TENT, slope: 0.35 });
    for (const [x, y] of [[15029, 4835], [15046, 4835], [15027, 4843]]) cabin([x, y], [1, 0], 3.6, 0x9a6440, false);
    // ---- the show ground: rows of benches under slats, the stage with its dark roof
    slats(ccw(rect([15012.5, 4771], [0.83, -0.56], 20, 14)), 3.4, 0xd9c49a, 2.2);
    for (let k = 0; k < 6; k++) box(15008 + k * 1.6, 4764 + k * 2.6, [0.83, -0.56], 17 - k, 0.8, heightAt(15012, 4771), heightAt(15012, 4771) + 0.5, plain(0x9a6a42));
    { const p = ccw(rect([15012, 4754], [0.83, -0.56], 12, 9)), z = heightAt(15012, 4754); prism(p, z - 0.5, z + 0.9, plain(0x6d5a48, 0xa98a66)); for (const q of p) rod(q, z, q, z + 5, 0.2, 0x4a4238); prism(p, z + 5, z + 5.5, { roof: Roof.PANEL, wc: 0x4b5258, rc: 0x5a6268 }); }
    // ---- clipped round trees down the walks
    for (const [x, y] of [[14921, 4898], [14927, 4891], [14940, 4874], [14953, 4860], [14966, 4845], [14969, 4828], [14978, 4830], [14985, 4815], [14992, 4813], [15000, 4806], [14999, 4790], [15006, 4794], [15008, 4781], [15014, 4766], [15027, 4761], [15027, 4752], [15040, 4752]]) { if (!clear(x, y, 1)) continue; const z = heightAt(x, y); rod([x, y], z, [x, y], z + 1.6, 0.18, 0x7a5a3c); ball(x, y, z + 1.3, 1.5, 0x5f9444); }
    // ---- the lawn's wooden cabins with their tiled hats, the summer house among them
    for (const [x, y] of [[15055, 4752], [15061.5, 4757.5], [15068, 4763], [15079.5, 4771]]) { block(rect([x, y], SHORE, 3.6, 3.6), 2.6, 0xb4704a, 0x7a4636, { roof: Roof.HIP, slope: 0.6 }); canopy(rect([x + 1.4, y - 2.6], SHORE, 2.6, 2), 2.2, WHITE, { roof: Roof.TENT, slope: 0.3 }); }
    block(rect([15057.5, 4766], SHORE, 11, 7), 3.2, 0xf0e8d4, 0xd9c8a8, { roof: Roof.HIP, slope: 0.3 }); canopy(rect([15049, 4770], SHORE, 4, 4), 3, WHITE, { roof: Roof.TENT, slope: 0.55 }); block(rect([15033, 4747], SHORE, 6, 4), 2.8, 0xf0ece2, 0xe3ddd0);
    for (const [x, y] of [[15072, 4748], [15078, 4753], [15088, 4760], [15094, 4757], [15066, 4742], [15043, 4735]]) if (on([x, y])) { s.lounger([x, y], SEA); s.lounger([x + 1.6, y + 1.1], SEA); }
    // ---- the beach: two lines of long pale canvas on either side of the walk, a slatted pavilion at each end
    for (const [from, to] of [[-37, -3], [6.5, 72]]) for (const d of [13, 20]) { const n = Math.round((to - from) / 4.3), w = (to - from) / n;
      for (let k = 0; k < n; k++) { const t = from + w * (k + 0.5), q: P = [15048 + SHORE[0] * t + SEA[0] * d, 4736 + SHORE[1] * t + SEA[1] * d]; if (!on(q)) continue; const z = heightAt(...q) + 2.6; box(q[0], q[1], SHORE, w - 0.15, 5.4, z, z + 0.3, { roof: Roof.VAULT, slope: 0.14, wc: 0xc9c8ae, rc: k % 2 ? 0xe4e6d0 : 0xd6d9c0 }); for (const e of [-2.6, 2.6]) rod([q[0] + SEA[0] * e, q[1] + SEA[1] * e], z - 2.8, [q[0] + SEA[0] * e, q[1] + SEA[1] * e], z + 0.8, 0.09, 0x9a7a5c); for (const e of [-1, 1]) s.lounger([q[0] + SHORE[0] * e, q[1] + SHORE[1] * e], SEA); } }
    slats(ccw(rect([15031.5, 4718], SHORE, 27, 10)), 3.4, 0xd9c49a, 1.3); slats(ccw(rect([15108, 4770.5], SHORE, 21, 12)), 3.4, 0xe3d4b0, 1.4);
    block(rect([15041, 4727], SHORE, 5.5, 4.5), 2.8, 0xb4704a, 0x7a4636, { roof: Roof.HIP, slope: 0.5 }); block(rect([15103, 4779], SHORE, 5, 4), 2.8, 0xb4704a, 0x8a5040, { roof: Roof.HIP, slope: 0.4 });
    // the lifeguard's orange chair, flags at the end of the walk, the goal frame on the sand
    { const x = 15090, y = 4703, z = heightAt(x, y); for (const e of [-1.3, 1.3]) for (const f of [-1.3, 1.3]) rod([x + e, y + f], z, [x + e * 0.5, y + f * 0.5], z + 4.4, 0.14, 0xe8702a); box(x, y, SHORE, 2.2, 2.2, z + 4.4, z + 4.8, plain(0xe8702a)); box(x, y, SHORE, 2.4, 2.4, z + 6.2, z + 6.5, { roof: Roof.HIP, slope: 0.6, wc: WOOD, rc: WOOD }); }
    flags([[15068, 4703], [15074, 4707]], 3);
    { const a: P = [15137, 4733], b: P = [15143, 4725]; if (on(a) && on(b)) { const z = heightAt(...a); for (const q of [a, b]) rod(q, z, q, z + 2.4, 0.14, 0x9a6a42); rod(a, z + 2.4, b, z + 2.4, 0.14, 0x9a6a42); } }
    // ---- people
    crowd(ccw([[14930, 4936], [14970, 4930], [15000, 4895], [14970, 4885], [14930, 4890]]), 24, 101); crowd(ccw([[14975, 4832], [15022, 4828], [15028, 4848], [15010, 4860], [14978, 4850]]), 20, 102); crowd(ccw([[15040, 4690], [15070, 4670], [15140, 4720], [15120, 4750]]), 22, 103); crowd(ccw([[14930, 4884], [14948, 4880], [14964, 4860], [14940, 4862]]), 8, 104);
    for (const q of [[14950, 4905], [14977, 4906], [15022, 4838]] as P[]) if (clear(...q, 1)) s.palm(q, 9);
  },
};
