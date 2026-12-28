// Inland of the tourism road: Wind of Lara's crescent with its slide roof in the river bend, the wave of Sirius Town round its green dome and lagoon,
// Wyndham Garden Lara (once Lara Family Club) and Ramada Resort Lara with four blocks each, and the flats, shops and petrol station around them.
// Read off satellite images of 2026; looks from photographs of 2017 to 2026 and Google Street View of September 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf5f3ee, SE: P = [0.6, -0.8], SOUTH: P = [0.3, -0.954];

/** Wind of Lara: the crescent's outline, its concave side towards the pools. */
const WIND: P[] = [[13986, 4894], [14017, 4904], [14018, 4930], [14020, 4946], [14027, 4958], [14037, 4968], [14050, 4979], [14058, 4988], [14052, 5000], [14040, 5003], [14008, 4975], [14002, 4978], [13993, 4985], [13981, 4981], [13976, 4973], [13981, 4964], [13978, 4950], [13979, 4936], [13983, 4920]];
const WPOOL_S: P[] = [[14034, 4935], [14045, 4931], [14043, 4927], [14043, 4921], [14051, 4919], [14052, 4925], [14053, 4929], [14060, 4926], [14058, 4921], [14057, 4915], [14057, 4912], [14030, 4907], [14031, 4911], [14034, 4912], [14035, 4927], [14032, 4928]];
const WPOOL_N: P[] = [[14041, 4939], [14046, 4936], [14049, 4942], [14053, 4948], [14057, 4953], [14062, 4957], [14067, 4950], [14062, 4946], [14059, 4941], [14056, 4936], [14055, 4933], [14061, 4930], [14064, 4936], [14068, 4941], [14075, 4946], [14066, 4966], [14060, 4963], [14054, 4958], [14049, 4952], [14044, 4946]];
/** The raised slide deck north of the street, the white house beside it, and the pools on the deck. */
const DECK: P[] = [[13984, 5012], [14000, 5018], [14035, 5028], [14046, 5033], [14046, 5040], [14035, 5043], [14010, 5052], [13978, 5059], [13973, 5050]];
const LAP: P[] = [[13981, 5053], [13985, 5040], [13995, 5036], [13997, 5043], [13993, 5044], [13996, 5052], [13986, 5056]];

/** Sirius Town: the snake, from the round head in the north-west to the round tail in the south-east. */
const SNAKE: P[] = [[14148, 4955], [14149, 4961], [14147, 4967], [14142, 4971], [14136, 4972], [14131, 4971], [14126, 4968], [14123, 4962], [14123, 4956], [14126, 4951], [14130, 4948], [14136, 4946], [14160, 4941], [14170, 4930], [14178, 4913], [14190, 4902], [14200, 4899], [14214, 4897], [14225, 4891], [14233, 4881], [14238, 4866], [14242, 4860], [14249, 4858], [14256, 4859], [14261, 4865], [14263, 4872], [14260, 4879], [14254, 4883], [14250, 4884], [14238, 4894], [14230, 4903], [14231, 4917], [14227, 4931], [14218, 4942], [14206, 4949], [14193, 4952], [14179, 4951], [14172, 4948], [14163, 4952]];
const SPOOL_W: P[] = [[14154, 4923], [14156, 4917], [14162, 4908], [14167, 4901], [14153, 4886], [14151, 4890], [14157, 4897], [14154, 4905], [14146, 4901], [14142, 4908], [14139, 4909], [14145, 4914], [14145, 4922], [14149, 4925]];
const LAGOON: P[] = [[14161, 4871], [14176, 4894], [14185, 4889], [14198, 4887], [14209, 4883], [14217, 4873], [14221, 4859], [14213, 4853], [14210, 4857], [14207, 4871], [14204, 4875], [14200, 4874], [14199, 4868], [14196, 4866], [14192, 4868], [14189, 4873], [14195, 4874], [14198, 4876], [14197, 4879], [14191, 4882], [14188, 4878], [14180, 4884], [14176, 4884], [14176, 4879], [14184, 4872], [14180, 4866], [14170, 4864], [14164, 4868]];

/** Wyndham Garden's long pool and Ramada's three. */
const LONG: P[] = [[14271, 4926], [14259, 4969], [14263, 4971], [14261, 4976], [14255, 4979], [14248, 4976], [14246, 4972], [14247, 4966], [14251, 4967], [14263, 4924], [14260, 4922], [14265, 4914], [14271, 4914], [14275, 4921], [14274, 4927]];
const ZIG: P[] = [[14399.5, 4962], [14402, 4952], [14420, 4956.5], [14414, 4968]], SQ1: P[] = [[14405, 4951.5], [14410, 4934.5], [14420.5, 4935.5], [14416.5, 4953]], SQ2: P[] = [[14409.5, 4933], [14413, 4918], [14424, 4920], [14420.5, 4934]];
const WALLW: P[] = [[14112, 4946], [14121, 4918], [14131, 4890], [14141, 4866], [14150, 4846]];
/** Turizmciler Hayat Sitesi's six blocks, ten floors each. */
const HAYAT = [528121201, 528121203, 528121204, 528121205, 528121206, 528121207];

/** A point of the shopping street's mall: `a` along it from the west, `b` back from the road. */
const mall = (a: number, b: number): P => { const l = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a], f = l([14038, 4764], [14130, 4786]), r = l([14029, 4801], [14122, 4822]); return [f[0] + (r[0] - f[0]) * b, f[1] + (r[1] - f[1]) * b]; };
const patch = (a0: number, a1: number, b0: number, b1: number) => ccw([mall(a0, b0), mall(a1, b0), mall(a1, b1), mall(a0, b1)]);

/** A tall block of rooms or flats: its outline, a parapet, what stands on its roof. Returns the roof's height. */
function highrise(s: Stage, p: P[], floors: number, wc: number, rc: number, seed: number, wall: number = Wall.CUBES) {
  const g = s.block(p, floors * 3.1 + 1.2, wc, rc, { wall, floor: 3.1 }), z = g + floors * 3.1 + 1.2, m = p.reduce((a, q): P => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0] as P);
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1.5) s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l + 0.3, 0.5, z, z + 0.7, s.plain(WHITE)); }
  s.box(m[0], m[1] + 2, [0.97, 0.25], 6.4, 9, z, z + 2.6, s.plain(0xe3ded2, 0xcfc9bd)); s.box(m[0] - 1, m[1] - 5, [0.97, 0.25], 9, 4, z, z + 1.1, s.plain(0x9aa0a2, 0x3f4a58));
  s.plant(p, z, 7, seed);
  return z;
}
/** The longest wall of an outline that looks south: where a hotel hangs its coloured end panel. */
function face(p: P[]) {
  let best: [P, P] = [p[0], p[1]], score = -1e9;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], v = dx - Math.abs(dy) * 0.6 - (a[1] + b[1]) * 0.25 + 1230; if (dx > 2 && v > score) { score = v; best = [a, b]; } });
  return best;
}
/** A raised walkway between two buildings, railed, on thin legs. */
function skywalk(s: Stage, a: P, b: P, h: number) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = s.heightAt(...m) + h;
  s.box(...m, u, l, 3, z - 0.5, z, s.plain(0xd9d4ca, 0xc9c2b4));
  for (const e of [-1.5, 1.5]) { s.box(m[0] - u[1] * e, m[1] + u[0] * e, u, l, 0.15, z + 0.9, z + 1.05, s.plain(0x5b6167, 0x5b6167, { airy: true })); for (let t = 0; t <= l; t += 3) s.box(a[0] + u[0] * t - u[1] * e, a[1] + u[1] * t + u[0] * e, u, 0.14, 0.14, z, z + 1, s.plain(0x5b6167, 0x5b6167, { airy: true })); }
  s.rod(m, z - h, m, z - 0.5, 0.25, 0xc3cacd);
}
/** A pylon or totem with a name on it. */
function sign(s: Stage, q: P, h: number, text: string, ink: number, back: number, size = 1) {
  const z = s.heightAt(...q); s.box(...q, [1, 0], 1.2, 0.5, z - 0.3, z + h, s.plain(0x8d8880, back)); s.board(q[0], q[1] - 0.4, z + h, text, size, ink, back);
}

export const sirius: Resort = {
  name: "Sirius Town", zone: ZONES.sirius,
  pools: [
    { p: WPOOL_S }, { p: WPOOL_N },
    { p: SPOOL_W }, { p: LAGOON }, { p: arc([14171, 4868.5], 4.4, 0, 340, 18), c: C.AZURE },
    { p: rect([14154, 4860], [0.6, 0.8], 5, 4), c: C.AZURE },
    { p: [[14181, 4993], [14196, 4993], [14196, 4984], [14180, 4984], [14178, 4989]] },
    { p: [[14068, 4864], [14089, 4868], [14086, 4882], [14066, 4877]] },
    { p: LONG }, { p: [[14242, 4989], [14253, 4988], [14253, 4996], [14252, 5000], [14242, 4997]], c: C.AZURE }, { p: [[14236, 4984], [14248, 4983], [14249, 4989], [14237, 4990]], c: C.AZURE },
    { p: ZIG }, { p: SQ1 }, { p: SQ2 }, { p: arc([14408, 4965], 5.4, 0, 340, 20), c: C.AZURE },
    { p: curve([[14378, 4968], [14385, 4971], [14389, 4963], [14387, 4955], [14380, 4955], [14377, 4961]], 4), c: C.AZURE }, { p: [[14360, 4968], [14362, 4956], [14375, 4956], [14371, 4968]] },
  ],
  courts: [{ kind: "tennis", at: [14105.5, 5001], u: [0.27, -0.963], l: 23, w: 13.5, fence: 3.4 }, { kind: "basket", at: [14127.5, 5002], u: [0.27, -0.963], l: 14, w: 9.5, round: C.CLAY, fence: 3 }],
  lots: [
    // Wind of Lara's car parks by the canal and under the slide deck
    { l: [[13950, 4996], [13945, 5030]], full: 0.7 }, { l: [[13992, 5001], [14022, 5012]], full: 0.9 }, { l: [[13966, 4930], [13968, 4958]], full: 0.6 },
    // Hayat Sitesi
    { l: [[14030, 4827], [14058, 4833]] }, { l: [[14062, 4857], [14090, 4861]], full: 0.6 }, { l: [[14022, 4886], [14060, 4899]], full: 0.5 }, { l: [[14100, 4864], [14095, 4894]], full: 0.6 },
    // the mall: by the road at its west end, behind it
    { l: [[14002, 4764], [14022, 4768]], full: 0.9 }, { l: [[14004, 4778], [14022, 4782]] }, { l: [[14044, 4810], [14100, 4823]], full: 0.7 },
    // Sirius Town's own, east and north of the snake; Palm Residence's
    { l: [[14231, 4948], [14231, 4905]], full: 0.75 }, { l: [[14222, 4962], [14224, 4975]] }, { l: [[14150, 4975], [14190, 4976]], full: 0.45 }, { l: [[14216, 4880], [14226, 4872]], full: 0.3 },
    { l: [[14214, 5012], [14228, 5012]] },
    // between the flats in the east
    { l: [[14436, 4899], [14432, 4935]], full: 0.8 }, { l: [[14443, 4897], [14440, 4940]], full: 0.85 }, { l: [[14456, 4910], [14453, 4944]], full: 0.6 }, { l: [[14434, 4968], [14466, 4972]], full: 0.8 }, { l: [[14462, 4980], [14490, 4983]], full: 0.6 },
    // the hotels' own lanes
    { l: [[14316, 4904], [14321, 4884]], full: 0.9 }, { l: [[14318, 4935], [14322, 4916]], full: 0.9 },
  ],
  edges: [
    // Sirius Town's white wall towards the lane, Palm Residence's under its ivy
    { l: WALLW, kind: "wall", h: 1.5, c: 0xf4f2ee }, { l: [[14112, 4946], [14116, 4964], [14116, 4971]], kind: "wall", h: 1.5, c: 0xf4f2ee }, { l: [[14150, 4846], [14200, 4846]], kind: "wall", h: 1.6, c: 0xf4f2ee },
    { l: [[14146, 4981], [14146, 5018], [14230, 5019], [14232, 4981], [14146, 4981]], kind: "hedge", h: 2.6 },
    // the flats' walls and railings
    { l: [[13998, 4903], [13999, 4852]], kind: "wall", h: 1.1, c: 0xf4f2ee }, { l: [[13998, 4903], [13999, 4852]], kind: "fence", h: 2.1, c: 0x2b3238 }, { l: [[13999, 4840], [14000, 4822], [14112, 4847], [14100, 4904], [14040, 4901]], kind: "fence", h: 1.8, c: 0x2b3238 },
    { l: [[14000, 4821], [14112, 4846]], kind: "hedge", h: 1.8 },
    // Wyndham Garden: hedges to Sirius' car park and to the lane, Ramada the same
    { l: [[14231, 4976], [14248, 4932], [14262, 4890], [14264, 4858]], kind: "hedge", h: 2.6, w: 2 }, { l: [[14232, 4978], [14249, 4932], [14263, 4890]], kind: "wall", h: 1.6, c: 0xe9e4da },
    { l: [[14232, 5019], [14306, 5019]], kind: "wall", h: 2.4, c: 0xc9a488 }, { l: [[14310, 5005], [14323, 4952], [14330, 4915]], kind: "hedge", h: 2.6 }, { l: [[14342, 4978], [14336, 5012]], kind: "hedge", h: 2.6 },
    { l: [[14430, 4975], [14434, 4932], [14440, 4890]], kind: "hedge", h: 2.4, w: 2 }, { l: [[14428, 4975], [14438, 4888]], kind: "fence", h: 2, c: 0x2f4a3a }, { l: [[14330, 5024], [14420, 5030]], kind: "hedge", h: 2 },
    { l: [[13960, 4904], [13952, 4940], [13955, 4975]], kind: "fence", h: 1.4 },
  ],
  rows: [
    { l: [[14022, 4935], [14028, 4952], [14046, 4970]], side: -1, kind: "square", step: 3.8 }, { l: [[14062, 4968], [14073, 4952]], side: 1, kind: "square" }, { l: [[14030, 4904], [14054, 4909]], side: -1, kind: "square" },
    { l: [[14047, 4938], [14052, 4946], [14060, 4954]], side: -1, kind: "square", step: 3.4 },
    { l: [[14150, 4897], [14143, 4890]], side: 1 }, { l: [[14166, 4896], [14178, 4898]], side: -1 }, { l: [[14182, 4862], [14196, 4860]], side: 1, c: 0xe9e2d4 },
    { l: [[14246, 4962], [14256, 4924]], side: -1, kind: "square", step: 3.8 }, { l: [[14266, 4968], [14276, 4932]], side: 1, step: 3.4 },
    { l: [[14398, 4950], [14410, 4902]], side: 1, step: 3.3, rows: 2 }, { l: [[14376, 4975], [14396, 4977]], side: -1 }, { l: [[14420, 4977], [14430, 4975]], side: -1 }, { l: [[14378, 4950], [14398, 4950]], side: -1 },
  ],
  lamps: [[[13978, 4992], [14030, 5016]], [[14116, 4970], [14150, 4979], [14210, 4978]], [[14234, 4955], [14250, 4892]], [[14318, 5000], [14332, 4930], [14340, 4870]], [[14344, 4980], [14334, 4900], [14352, 4838]]],
  palmRows: [
    [[14058, 4904], [14068, 4922], [14078, 4944]], [[14116, 4940], [14126, 4913], [14134, 4894]], [[14222, 4872], [14226, 4856]], [[14241, 4966], [14250, 4936], [14262, 4900]],
    [[14316, 4962], [14325, 4925]], [[14318, 4888], [14330, 4868], [14338, 4846]], [[14345, 4965], [14338, 4930], [14340, 4895], [14350, 4860], [14360, 4838]], [[14394, 4948], [14406, 4896]],
  ],
  palms: [[14024, 4940], [14030, 4954], [14040, 4966], [14056, 4968], [14048, 4944], [14058, 4956], [14046, 4923], [14038, 4901], [14150, 4912], [14156, 4930], [14168, 4858], [14188, 4857], [14250, 4911], [14276, 4966], [14258, 4982], [14378, 4978], [14398, 4975], [14423, 4972], [14428, 4948], [14366, 4976], [14268, 4804], [14258, 4798], [14236, 4796]],
  tree(x, y, r, k) {
    if (x < 13975) return k < 0.6 ? "pine" : "leaf";
    if (x > 14312 && x < 14344 && y < 4834) return null;   // before Wyndham's name stone
    if (x > 14015 && x < 14072 && y > 4896 && y < 4975) return null;   // Wind of Lara's parasols
    if (x > 14240 && x < 14430 && y > 4860 && y < 4984) return k < 0.45 ? "palm" : r < 2.4 ? null : "leaf";
    if (x > 14112 && x < 14200 && y > 4838 && y < 4946) return k < 0.35 ? "palm" : k < 0.7 ? "pine" : "leaf";
    return k < 0.2 && r < 3 ? "palm" : k < 0.55 ? "pine" : "leaf";
  },

  ground({ paint, way, outline }) {
    // ---- Wind of Lara: the white stone round its pools, boards across them, asphalt behind
    paint(ccw([[14017, 4902], [14032, 4898], [14062, 4901], [14078, 4940], [14082, 4950], [14067, 4990], [14058, 4988], [14050, 4979], [14027, 4958], [14019, 4940]]), C.PLAZA);
    paint(ccw([[14020, 4938], [14036, 4930], [14044, 4948], [14040, 4962], [14028, 4956]]), C.KORDON); way([[14024, 4944], [14046, 4934], [14066, 4927]], 2.6, C.BOARDS); way([[14034, 4931], [14036, 4909]], 2, C.KORDON);
    paint(ccw([[13961, 4985], [13975, 4975], [13988, 4982], [14008, 4978], [14040, 5006], [14036, 5016], [13978, 5004], [13947, 4998]]), C.TARMAC); way([[13970, 4896], [13970, 4970], [13980, 4990]], 6, C.TARMAC); paint(ccw([[13940, 4992], [13958, 4996], [13950, 5040], [13940, 5040]]), C.CONCRETE);
    paint(ccw([[14046, 5004], [14062, 4996], [14070, 5018], [14052, 5020]]), C.PAVE);
    // ---- Hayat Sitesi: grey setts, the garden in the middle, the pool's terrace
    paint(ccw([[13999, 4825], [14110, 4849], [14098, 4903], [14000, 4901]]), C.PAVERS);
    paint(ccw([[14004, 4846], [14020, 4866], [14050, 4868], [14058, 4850], [14040, 4844], [14016, 4844]]), C.LAWN); paint(ccw([[14062, 4861], [14093, 4866], [14089, 4885], [14060, 4880]]), C.PLAZA);
    way([[13998, 4846], [14014, 4846], [14030, 4838], [14066, 4846], [14100, 4860]], 5, C.CONCRETE);
    way([[14010, 4738], [14170, 4777], [14350, 4820], [14478, 4850]], 6, C.LAWN); way([[14008, 4744], [14168, 4783], [14348, 4826], [14476, 4856]], 3.4, C.BRICKS);
    // ---- the mall's forecourt and back lane; the filling station; the checked paving before LC Waikiki
    paint(ccw([mall(-0.04, -0.3), mall(1.02, -0.2), mall(1.0, 0), mall(-0.03, 0)]), C.KORDON); paint(ccw([mall(-0.02, 1), mall(1.02, 1), mall(1.02, 1.5), mall(-0.02, 1.5)]), C.CONCRETE);
    paint(ccw([[13996, 4756], [14034, 4762], [14028, 4792], [14000, 4788]]), C.PAVERS);
    paint(ccw([[14146, 4786], [14214, 4796], [14206, 4838], [14140, 4830]]), C.CONCRETE); way([[14160, 4787], [14212, 4798]], 3, C.PAVE);
    paint(ccw([[14214, 4790], [14276, 4802], [14272, 4816], [14226, 4808], [14222, 4824], [14214, 4822]]), C.PAVE);
    // ---- Sirius Town: pale terraces, the car park, lawns, the drive from the gate, the green cushions of its front garden
    paint(ccw([[14110, 4972], [14112, 4946], [14131, 4890], [14150, 4846], [14230, 4840], [14262, 4846], [14262, 4890], [14246, 4930], [14234, 4978], [14146, 4978]]), C.KORDON);
    paint(ccw([[14222, 4976], [14219, 4952], [14232, 4924], [14234, 4896], [14250, 4886], [14256, 4894], [14238, 4950], [14232, 4976]]), C.CONCRETE);
    way([[14104, 4973], [14126, 4977], [14150, 4968], [14180, 4968], [14202, 4964], [14218, 4968]], 7, C.TARMAC);
    paint(ccw([[14118, 4940], [14127, 4943], [14143, 4940], [14151, 4933], [14141, 4925], [14133, 4913], [14125, 4915]]), C.LAWN);
    paint(ccw([[14141, 4897], [14138, 4887], [14146, 4876], [14152, 4886], [14147, 4895]]), C.LAWN); paint(ccw([[14135, 4886], [14142, 4872], [14150, 4858], [14158, 4854], [14150, 4874], [14141, 4886]]), C.LAWN);
    paint(ccw([[14178, 4858], [14196, 4854], [14205, 4846], [14190, 4846], [14176, 4850]]), C.LAWN);
    paint(curve([[14207, 4857], [14214, 4848], [14226, 4841], [14244, 4841], [14255, 4847], [14258, 4857], [14244, 4856], [14232, 4862], [14218, 4860]], 5), C.DUNE);
    for (const [x, y, a, b, t] of [[14215, 4850, 5, 3, 0.5], [14224, 4846, 3, 4, 0], [14232, 4852, 6, 2.4, 0.9], [14240, 4846, 4, 2.6, -0.4], [14248, 4851, 3.4, 3, 0], [14222, 4856, 4, 2, -0.3], [14236, 4858, 2.6, 2, 0]]) paint(arc([0, 0], 1, 0, 345, 14).map(([c, d]): P => [x + c * a * 0.8 * Math.cos(t) - d * b * 0.8 * Math.sin(t), y + c * a * 0.8 * Math.sin(t) + d * b * 0.8 * Math.cos(t)]), C.LAWN);
    paint(curve([[14182, 4886], [14186, 4880], [14194, 4883], [14198, 4879], [14196, 4875], [14188, 4876], [14182, 4874], [14178, 4880], [14170, 4885], [14174, 4887]], 4), C.BEDS);
    paint(ccw([[14166, 4861], [14178, 4861], [14178, 4852], [14166, 4852]]), C.RUBBER);
    // ---- Palm Residence: its garden
    paint(ccw([[14147, 4982], [14230, 4982], [14229, 5018], [14147, 5017]]), C.LAWN); paint(ccw([[14176, 4981], [14200, 4981], [14200, 4996], [14176, 4996]]), C.PLAZA); way([[14186, 4996], [14188, 5008], [14205, 5012]], 3, C.KORDON);
    // ---- Wyndham Garden: chequered terrace, the splash pad, the east garden, the drive under the porch
    paint(ccw([[14231, 4981], [14236, 5019], [14270, 5018], [14268, 4984], [14280, 4962], [14282, 4912], [14266, 4908], [14262, 4890], [14249, 4932]]), C.KORDON);
    paint(ccw([[14268, 4908], [14282, 4912], [14290, 4880], [14282, 4858], [14268, 4858]]), C.PLAZA);
    paint(ccw([[14296, 5016], [14310, 5004], [14322, 4950], [14318, 4940], [14308, 4942], [14296, 4968], [14296, 5000]]), C.LAWN); way([[14314, 5006], [14304, 4984], [14310, 4962], [14305, 4946], [14316, 4920]], 3, C.KORDON);
    { const [x, y] = [14265, 5007]; paint(arc([0, 0], 1, 0, 345, 24).map(([a, b]): P => [x + a * 8, y + b * 5.4]), C.PLAZA); paint(arc([0, 0], 1, 0, 345, 24).map(([a, b]): P => [x + a * 6.8, y + b * 4.4]), C.COBALT); }
    paint(ccw([[14310, 4934], [14320, 4934], [14330, 4890], [14320, 4882]]), C.BRICKS);
    way([[14352, 4838], [14340, 4852], [14332, 4868], [14320, 4872], [14318, 4890], [14326, 4896], [14336, 4890], [14340, 4872], [14332, 4868]], 7, C.TARMAC); paint(ccw([[14326, 4884], [14334, 4880], [14336, 4868], [14329, 4862], [14323, 4868]]), C.LAWN);
    paint(ccw([[14314, 4823], [14338, 4827], [14340, 4844], [14330, 4862], [14326, 4850], [14316, 4846]]), C.LAWN); paint(ccw([[14276, 4800], [14350, 4816], [14348, 4824], [14276, 4808]]), C.BRICKS);
    // ---- Ramada: the drive, the lawns at its corner, the chequered pool deck
    way([[14352, 4838], [14356, 4852], [14348, 4868], [14345, 4890], [14352, 4904], [14344, 4930], [14340, 4962], [14338, 4996]], 6.4, C.TARMAC);
    paint(ccw([[14358, 4833], [14377, 4838], [14372, 4866], [14362, 4868]]), C.LAWN);
    paint(ccw([[14344, 4944], [14378, 4948], [14392, 4948], [14404, 4894], [14412, 4890], [14430, 4912], [14428, 4972], [14420, 4980], [14378, 4982], [14372, 4976], [14345, 4976]]), C.KORDON);
    paint(ccw([[14414, 4890], [14440, 4894], [14438, 4876], [14412, 4872]]), C.PAVE);
    paint(ccw([[14374, 4822], [14466, 4838], [14478, 4858], [14452, 4854], [14396, 4834]]), C.BRICKS);
    // ---- the eastern flats: concrete yards and car parks, the little gardens between
    paint(ccw([[14430, 4888], [14470, 4896], [14504, 4880], [14508, 4940], [14502, 4975], [14494, 4998], [14466, 4988], [14432, 4978], [14418, 4976]]), C.CONCRETE);
    paint(ccw([[14434, 4952], [14450, 4954], [14452, 4968], [14436, 4966]]), C.LAWN); paint(ccw([[14490, 4875], [14506, 4868], [14505, 4888], [14492, 4892]]), C.LAWN);
    for (const id of [543178523]) paint(offset(outline(id), 2.2), C.KORDON);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, heightAt, on, slide, coil, tower, plant, solar, flags, playground, crowd, plain, coach, palm, shade, bush, footbridge, boulder, fountain, parasol, cabin, add, outline } = s;
    // ====================== Wind of Lara: nine floors of white slabs and blue fins in a charcoal frame ======================
    { const g = heightAt(14000, 4950), FRAME = 0x3c4252;
      prism(ccw(WIND), g - 1.5, g + 5.4, { wall: Wall.GLASS, wc: WHITE, rc: 0xd9d4ca, floor: 5.4 }); prism(offset(ccw(WIND), 0.9), g + 5.4, g + 5.9, plain(WHITE, 0xe3dfd6));
      prism(ccw(WIND), g + 5.9, g + 28.4, { wall: Wall.RIBBON, wc: WHITE, rc: 0xd6d1c6, floor: 3.2 });
      // the two wings stand a floor higher than the yard of machines and sun panels between them
      for (const [l, w] of [[[[13988, 4897], [13984, 4918], [13982, 4940], [13984, 4962], [13991, 4975]], 8], [[[14012, 4907], [14013, 4938], [14018, 4952], [14030, 4966], [14049, 4983]], 9]] as [P[], number][]) { for (const q of thick(l, w, false)) prism(q, g + 28.4, g + 31, { wall: Wall.RIBBON, wc: WHITE, rc: 0xf0ead9, floor: 3.2 }); for (const q of thick(l, w - 3, false)) prism(q, g + 31, g + 31.4, plain(0xf4efe2)); }
      solar([[13993, 4906], [14007, 4910], [14009, 4932], [13993, 4934]], g + 28.4, [1, 0.1], 3); plant([[13992, 4940], [14008, 4940], [14014, 4966], [13996, 4970]], g + 28.4, 14, 3101);
      box(14000, 4958, [0.94, 0.34], 9, 12, g + 28.4, g + 30.4, plain(0xb7b2a8, 0xa29d94)); box(13993, 4976, [0.8, 0.6], 8, 6, g + 28.4, g + 33, plain(WHITE, 0xd9d4ca));
      // coloured fins, floor by floor, on the side towards the pools
      walk([[14017, 4906], [14018, 4930], [14020, 4946], [14027, 4958], [14037, 4968], [14050, 4979]], 2.4, 1.2, (x, y, dx, dy, at) => { for (let f = 0; f < 7; f++) { const k = hash(Math.round(at), f, 3102); if (k < 0.45) box(x + dy * 0.35, y - dx * 0.35, [dx, dy], 0.35, 0.7, g + 6 + f * 3.2, g + 9.2 + f * 3.2, plain(k < 0.2 ? 0x2f74c8 : k < 0.33 ? 0x3fb0a0 : 0x2b4f8f)); } });
      for (const [q, u, l, w] of [[[14015, 4903.5], [0.95, 0.31], 8, 3.4], [[14055, 4991], [0.55, 0.83], 9, 3.4], [[13987, 4895.5], [0.95, 0.31], 6, 3], [[13979, 4972], [0.2, 0.98], 8, 3]] as [P, P, number, number][]) prism(rect(q, u, l, w), g - 1, g + 33, plain(FRAME, 0x4b5262));
      prism(rect([14047, 4994], [0.75, 0.66], 14, 9), g, g + 31, { wall: Wall.SLOTS, wc: 0xf0eee8, rc: 0xd9d6cc, floor: 3.2 });   // the white end with its slot windows
      board(14030, 4962, g + 31.4, "WIND OF LARA", 1.5, 0x2f5f9e, WHITE);
      // the low house on the pool side under its striped red roof on white pillars
      { const p: P[] = [[14017, 4912], [14031, 4913], [14031, 4929], [14019, 4929]]; prism(ccw(p), g - 1, g + 4.6, { wall: Wall.ARCHES, wc: WHITE, rc: 0xe9e4da, floor: 4.6 }); for (const q of [[14019, 4914], [14030, 4914], [14019, 4927], [14030, 4927]] as P[]) rod(q, g + 4.6, q, g + 7.6, 0.35, WHITE); for (let k = 0; k < 5; k++) box(14024.5, 4915 + k * 3.1, [1, 0.04], 13, 2.3, g + 7.6, g + 8, plain(0xb9573c, 0xc4603f, { airy: true })); }
      // tables of the pool restaurant, the glazed indoor pool
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const q: P = [14023 + i * 4.2 + j * 0.9, 4938 + j * 3.8 - i * 1.4]; if (hash(i, j, 3103) < 0.85 && on(q)) table(q, 0xf8f6f0, 0.5 + i, 0xe9e2d4); }
      { const p = ccw([[14033, 4964], [14043, 4957], [14052, 4969], [14042, 4977]]); block(p, 4.6, 0xdfe6e4, 0x7fa9a6, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE }); }
      // sunbeds in two files on the islands between the pools
      for (let k = 0; k < 6; k++) { shade([14047 + k * 3, 4940 + k * 2.9], SE, "square", WHITE, 3110 + k); }
      for (const q of [[14046, 4925], [14046, 4917], [14040, 4923]] as P[]) cabin(q, [1, 0], 3, WHITE);
      for (const q of [[14070, 4956], [14072, 4962], [14036, 4903], [14048, 4905]] as P[]) canopy(rect(q, [0.6, 0.8], 4, 4), 2.8, WHITE, { roof: Roof.TENT, slope: 0.4 });
      crowd(ccw([[14034, 4908], [14058, 4912], [14066, 4960], [14044, 4962]]), 14, 3104);
    }
    // the low glass hall with the curved grey roof towards the lane
    { const p = outline(528743518), z = block(p, 4.6, WHITE, 0x9aa4a6, { wall: Wall.GLASS, roof: Roof.METAL }); plant(p, z + 4.6, 5, 3105); }
    skywalk(s, [13986, 4986], [13983, 5016], 5.4); skywalk(s, [14044, 5006], [14037, 5030], 5.4);
    sign(s, [14053, 5008], 5, "WIND OF LARA", WHITE, 0x2f5f9e, 1);
    // ---- its aqua park over the street: the white house with loungers on the roof, the raised deck, the slides, the green hall behind
    { const g = heightAt(14000, 5035), D = g + 4.6, p = ccw([[13960, 5005], [13947, 5054], [13971, 5061], [13984, 5012]]);
      prism(p, g - 1.5, D + 3, { wall: Wall.CUBES, wc: WHITE, rc: 0xb9b4a8, floor: 3.6 });
      for (const q of thick([[13961, 5008], [13949, 5053], [13969, 5059]], 1.4, false)) prism(q, D + 3, D + 4.2, plain(WHITE, 0xd9d4ca));
      prism(rect([13969, 5015], [0.97, 0.26], 14, 11), D + 3, D + 6, plain(0xf0ede6, 0xd8cdb4));
      prism(rect([13956, 5052], [0.97, 0.26], 12, 5), D + 3, D + 5, plain(0xf0ede6, 0xd9d2c4));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const q: P = [13955 + i * 2.6 + j * 0.55, 5047 - j * 2.9 - i * 0.7]; box(...q, [0.97, 0.25], 1.7, 0.8, D + 3, D + 3.45, plain(0x6a5a50, hash(i, j, 3106) < 0.7 ? 0x7a6a60 : 0xf8f6f0)); }
      for (let k = 0; k < 7; k++) { const q: P = [13977 - k * 0.2 + 0.25 * k, 5048 - k * 4.4]; rod(q, D + 3, q, D + 4.9, 0.09, 0xd9dcdb); turn(...q, [[D + 4.9, 1.3], [D + 5.1, 1.2], [D + 5.6, 0.1]], WHITE); }
      prism(ccw(DECK), g - 1.5, D, { wall: Wall.PLAIN, wc: WHITE, rc: 0xd9d6ce });
      for (const q of thick([[13984, 5012.5], [14000, 5018.5], [14035, 5028.5], [14046, 5033.5]], 0.5, false)) prism(q, D, D + 1, plain(WHITE));
      // the lap pool where the slides end, the children's triangle with its red mushroom
      prism(offset(ccw(LAP), 0.8), D - 0.1, D + 0.04, plain(0xf6f4ee, 0xf6f4ee)); prism(ccw(LAP), D - 0.1, D + 0.07, plain(0x55b4d8, 0x5cbcdc, { roof: Roof.PLAIN }));
      { const t = ccw([[13986, 5034], [13987, 5024], [13997, 5031]]); prism(offset(t, 0.7), D - 0.1, D + 0.04, plain(0xf6f4ee, 0xf6f4ee)); prism(t, D - 0.1, D + 0.07, plain(0x3f8fd0, 0x3f8fd0, { roof: Roof.PLAIN })); turn(13989.5, 5029.5, [[D, 0.3], [D + 1.8, 0.3]], WHITE); turn(13989.5, 5029.5, [[D + 1.8, 1.6], [D + 2.4, 0.9], [D + 2.6, 0.1]], 0xd23b2e); slide([[13992, 5030, 5.4], [13990, 5027, 4.8]], 0xe9833a, 0.9); }
      // the launch tower under its blue roof; blue chutes, green rings, yellow and white loops
      { const q: P = [14031, 5034]; box(...q, [0.97, 0.24], 5.4, 11, D, D + 7.4, { wall: Wall.BALCONY, wc: 0x9aa4a8, rc: 0xc9ced1, floor: 3.4 }); for (const e of [-2.6, 2.6]) for (const f of [-5.4, 5.4]) rod([q[0] + e - f * 0.24, q[1] + f * 0.97 + e * 0.24], D + 7.4, [q[0] + e - f * 0.24, q[1] + f * 0.97 + e * 0.24], D + 10, 0.14, 0xd9dcdb); box(...q, [0.97, 0.24], 6.4, 12, D + 10, D + 10.4, plain(0x2f5fae, 0x3a6fc0)); }
      slide([[14029, 5040, 12], [14016, 5045, 9], [14006, 5047, 6], [13995, 5049, 5]], 0x2f74d0, 1.6); slide([[14029, 5037, 12], [14016, 5041, 9], [14006, 5043, 6], [13995, 5044, 5]], 0x4f9ae0, 1.6);
      slide([[14029, 5041, 12], ...coil([14016, 5051], 3.8, 0, 1, 11, 9), ...coil([14023, 5043], 3.6, 110, 1.1, 9, 7), [14012, 5044, 6], [13996, 5047, 5]], 0x3a9a48, 1.5, true);
      slide([[14029, 5031, 12], ...coil([14019, 5034], 3.4, 20, -1.2, 11, 8), ...coil([14010, 5037], 3.3, 170, 1.1, 8, 6), [13996, 5039, 5]], 0xf0c23a, 1.5, true);
      slide([[14029, 5029, 11], ...coil([14016, 5029], 3, 40, -0.7, 9, 7), [14006, 5034, 6], [13996, 5036, 5]], 0xf4f2ea, 1.4);
      for (const q of [[14040, 5036], [14042, 5031]] as P[]) { rod(q, D, q, D + 2.1, 0.09, 0xd9dcdb); turn(...q, [[D + 2.1, 1.4], [D + 2.7, 0.1]], 0x2f5fae); }
      for (let k = 0; k < 6; k++) { const q: P = [14000 + k * 4.6, 5022 + k * 1.2]; box(...q, [0.25, -0.97], 1.8, 0.8, D, D + 0.4, plain(0xe3ddd0, 0xf8f6f0)); rod([q[0] + 1.6, q[1]], D, [q[0] + 1.6, q[1]], D + 2.1, 0.09, 0xd9dcdb); turn(q[0] + 1.6, q[1], [[D + 2.1, 1.3], [D + 2.7, 0.1]], WHITE); }
      for (let k = 0; k < 14; k++) s.person(13998 + hash(k, 3107) * 34, 5024 + hash(k, 3108) * 14, 3107 + k);
      // the hall roofed in pale green metal, behind the slides
      { const h = ccw([[13977, 5059], [13982, 5065], [14000, 5069], [14037, 5069], [14041, 5064], [14035, 5044], [14010, 5053]]); prism(h, g - 1.5, g + 7, { wall: Wall.PLAIN, wc: 0xe3e6e2, rc: 0x9dbfa6, roof: Roof.METAL }); for (let k = 1; k < 4; k++) box(13992 + k * 12, 5060 - k * 2.4, [0.97, -0.22], 0.9, 16, g + 7, g + 7.3, plain(0xb7cdb9)); }
    }
    // the grass verge and the brick footway along the tourism road, young trees in the grass
    walk([[14010, 4738], [14170, 4777], [14350, 4820], [14478, 4850]], 9, 3, (x, y, _dx, _dy, at) => { const named = [[14186, 9], [14247, 14], [14328, 14], [14366, 8], [14388, 6], [14418, 12]].some(([sx, w]) => Math.abs(x - sx) < w); if (!named && hash(Math.round(at), 3111) < 0.85) s.tree([x, y], 2 + hash(Math.round(at), 3112), "leaf", 3113 + Math.round(at)); });
    // ====================== Turizmciler Hayat Sitesi: six white blocks of ten floors round their garden and pool ======================
    HAYAT.forEach((id, i) => { const p = outline(id), z = highrise(s, p, 10, 0xf6f4ef, 0xe3e0d8, 3120 + i), m = face(p); box((m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2 - 0.4, unit(...m), 3, 0.8, z - 31, z, plain(0xd9d9d4)); });
    { const p = ccw([[14096, 4866], [14108, 4869], [14104, 4883], [14092, 4880]]); block(p, 3.6, WHITE, 0x8a5a46, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.35 }); }
    { const q: P = [14003, 4854], z = block(rect(q, [1, 0], 5, 4), 3, 0xe9e2d4, 0xa9483a); prism(rect(q, [1, 0], 6, 5), z + 3, z + 4.2, { roof: Roof.HIP, slope: 0.5, wc: 0xa9483a, rc: 0xb04c3c }); for (const y of [4850, 4840.5]) box(13999, y, [1, 0], 0.8, 0.8, z - 0.5, z + 2.4, plain(0xf4f2ee)); for (let k = 0; k < 9; k++) rod([13999, 4841 + k], z, [13999, 4841 + k], z + 1.7, 0.06, 0x2b3238); rod([13999, 4841], z + 1.6, [13999, 4850], z + 1.6, 0.06, 0x2b3238); }
    for (const q of [[14012, 4852], [14022, 4858], [14034, 4854], [14046, 4862], [14040, 4849]] as P[]) bush(...q, 1.4, 3130 + q[0]);
    for (const q of [[14064, 4866], [14064, 4874], [14090, 4872], [14074, 4884]] as P[]) parasol(q, WHITE);
    // ====================== the shops along the road: a mall between two wings of flats over shops ======================
    { const g = heightAt(14080, 4790);
      for (const [a0, a1, b0, b1, seed] of [[0, 0.29, 0.02, 0.94, 3140], [0.74, 1, 0.14, 1, 3141]]) {
        const p = patch(a0, a1, b0, b1); prism(p, g - 1.5, g + 4.4, { wall: Wall.MALL, wc: 0xe9dcc4, rc: 0xb9b0a2, floor: 4.4 });
        const q = patch(a0 + 0.015, a1 - 0.015, b0 + 0.06, b1 - 0.02);
        prism(q, g + 4.4, g + 20, { wall: Wall.CUBES, wc: 0xf1e3cd, rc: 0x6d7075, floor: 3.1 }); for (const h of [4.4, 10.6, 16.8]) prism(offset(q, 0.5), g + h, g + h + 0.55, plain(0xd08a6a, 0xd99a7a));
        prism(offset(q, 0.8), g + 20, g + 20.6, plain(0xc9785e, 0x6d7075));
        for (const [a, b] of [[(a0 + a1) / 2, 0.75], [(a0 + a1) / 2 - 0.06, 0.4]]) prism(rect(mall(a, b), [0.97, 0.23], 5, 6), g + 20.6, g + 21.8, { roof: Roof.PYRAMID, slope: 0.6, wc: 0xe9ebea, rc: 0xf4f4f0 });
        plant(q, g + 20.6, 9, seed);
      }
      prism(patch(0.29, 0.74, 0.06, 0.84), g - 1.5, g + 6, { wall: Wall.GLASS, wc: 0xd9d2c2, rc: 0xbfb6a4, floor: 5 });
      for (const [a0, a1, b0, b1] of [[0.34, 0.69, 0.4, 0.56], [0.5, 0.56, 0.1, 0.82]]) prism(patch(a0, a1, b0, b1), g + 6, g + 7.4, { roof: Roof.VAULT, slope: 0.35, wc: 0xe9ebea, rc: 0xf1f0ea });
      prism(rect(mall(0.53, 0.48), [0.97, 0.23], 8, 8), g + 6, g + 9, { roof: Roof.PYRAMID, slope: 0.6, wc: 0xe9ebea, rc: 0xe9ece8 });
      for (let k = 0; k < 13; k++) { const a = 0.02 + k * 0.074; canopy(patch(a, a + 0.066, -0.1, 0.01), 3.2, [0xb8433a, 0xf0e8d8, 0xb8433a, 0x3f6f9a][k % 4], {}, 0x9aa0a2); }
      board(...mall(0.15, -0.02), g + 4.6, "MIGROS", 2.2, WHITE, 0xe8642c); board(...mall(0.52, 0.02), g + 6, "TIME IS GYM", 1.3, WHITE, 0x2b3238); board(...mall(0.86, 0.08), g + 4.6, "MARKET", 1.5, WHITE, 0xc23a34);
      for (let k = 0; k < 9; k++) { const q = mall(0.3 + k * 0.05, -0.16); if (k % 3) parasol(q, k % 2 ? 0xc23a34 : WHITE, 1.3); }
    }
    // ====================== the filling station and McDonald's ======================
    { const c = ccw([[14189, 4793], [14208, 4796], [14203, 4819], [14184, 4816]]), g = heightAt(14196, 4806);
      for (const q of [[14191, 4798], [14203, 4800], [14188, 4812], [14200, 4815]] as P[]) rod(q, g - 0.3, q, g + 5.4, 0.28, 0xe9ebea);
      prism(c, g + 5.4, g + 6.3, plain(0xc8242c, 0xf4f4f0)); prism(offset(c, -0.8), g + 6.3, g + 6.5, plain(0xf8f8f6, 0xf8f8f6));
      for (const q of [[14193, 4801], [14201, 4803], [14191, 4809], [14199, 4811]] as P[]) { box(...q, [0.97, 0.2], 2.4, 1, g, g + 0.25, plain(0xd9d4ca)); box(...q, [0.97, 0.2], 1, 0.6, g + 0.25, g + 1.8, plain(0xc8242c, 0xf4f4f0)); }
      sign(s, [14186, 4791], 7.4, "PETROL OFISI", WHITE, 0xc8242c, 1.3);
      prism(rect([14196, 4824], [0.97, 0.2], 14, 6), g - 0.5, g + 4, { wall: Wall.GLASS, wc: 0xd9dcdb, rc: 0xf4f4f0 });
      const m = ccw([[14164, 4815], [14186, 4820], [14189, 4836], [14161, 4831]]); block(m, 7.4, 0x55524e, 0xc9c4ba, { wall: Wall.CURTAIN, floor: 3.4 }); prism(offset(m, 0.5), g + 7.4, g + 8.1, plain(0x3c3a38, 0xd6d2ca));
      for (const q of [[14168, 4825], [14179, 4828]] as P[]) prism(rect(q, [0.97, 0.2], 8, 9), g + 8.1, g + 8.8, { roof: Roof.TENT, slope: 0.6, wc: WHITE, rc: 0xf8f6f0 });
      board(14177, 4816.6, g + 4.2, "MCDONALDS", 1.4, 0xf6c23a, 0xc8242c); board(14167, 4815, g + 8.1, "M", 2.6, 0xf6c23a, 0xb81f26);
      for (let k = 0; k < 6; k++) parasol([14164 + k * 4.4, 4808 + k * 0.9], k % 2 ? 0xc8242c : 0xf6c23a, 1.4);
      for (const [x, y] of [[14150, 4796], [14154, 4808], [14160, 4796]]) s.car(x, y, [0.97, 0.2], x + y);
      coach(14149, 4822, [0.45, -0.89], 7, 0xf4f5f3);
    }
    // ====================== LC Waikiki: a flat white store, striped awning round it ======================
    { const p = outline(527811185), g = block(p, 7.4, 0xf6f4ef, 0xcdc2ac, { wall: Wall.MALL });
      prism(offset(p, 0.3), g + 7.4, g + 8, plain(0xf6f4ef, 0xbdb29c)); plant(p, g + 7.4, 5, 3150);
      for (let k = 0; k < 16; k++) { const x = 14229.5 + k * 2.85, y = 4803.8 + k * 0.62; box(x, y, [0.976, 0.217], 2.85, 3, g + 3.6, g + 3.9, plain(k % 2 ? 0xe9e4da : WHITE)); }
      for (let k = 0; k < 7; k++) box(14272.6 - k * 0.55, 4818 + k * 2.5, [-0.22, 0.976], 2.5, 3, g + 3.6, g + 3.9, plain(k % 2 ? 0xe9e4da : WHITE));
      board(14244, 4806.4, g + 5, "LC WAIKIKI", 2.1, 0x1f3f9a, WHITE); board(14265, 4811.6, g + 4.6, "OUTLET", 1.4, 0x55524e, WHITE);
      for (const q of [[14244, 4800], [14252, 4802]] as P[]) box(...q, [0.97, 0.2], 3, 1.6, g, g + 0.6, plain(0xc9b9a0, 0x6f8f4a));
    }
    // ====================== Sirius Town: eight storeys of green glass between white brims, winding round the dome ======================
    { const p = ccw(SNAKE), g = heightAt(14195, 4920), H = 3.05, base = g + 4.4;
      prism(offset(p, -1.6), g - 1.5, base, { wall: Wall.GLASS, wc: 0x8fa3a0, rc: WHITE, floor: 4.4 });
      walk([...p, p[0]], 5.2, 1, (x, y) => rod([x, y], g - 0.3, [x, y], base, 0.3, WHITE));
      prism(offset(p, 0.8), base, base + 0.7, plain(WHITE, WHITE));
      const top = base + 0.7 + 7 * H;
      // pale sea-green glass; the darker panes here and there are lit at night
      for (let f = 0; f < 7; f++) {
        const z = base + 0.7 + f * H; prism(p, z, z + H, plain(f % 2 ? 0x3fb8a2 : 0x52c4ac, WHITE)); prism(offset(p, 0.45), z + H - 0.45, z + H, plain(WHITE, WHITE));
        walk([...p, p[0]], 3.4, 1.7, (x, y, dx, dy, at) => { const k = hash(Math.round(at), f, 3162); if (k < 0.6) box(x + dy * 0.12, y - dx * 0.12, [dx, dy], 1.7, 0.16, z + 0.3, z + H - 0.6, plain(k < 0.3 ? 0x2f8f86 : 0x3aa595, 0x3aa595, k < 0.22 ? { neon: 0xd9a85a } : {})); });
      }
      walk([...p, p[0]], 9, 4, (x, y) => rod([x, y], base + 0.7, [x, y], top, 0.22, WHITE));
      prism(p, top, top + 0.3, plain(WHITE, 0xc9d0d2, { roof: Roof.PLAIN }));
      // the white crown of little piers round the roof
      walk([...p, p[0]], 2.9, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 1.5, 0.8, top + 0.3, top + 1.5, plain(WHITE)));
      walk([...p, p[0]], 2, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 2.1, 0.6, top + 1.5, top + 1.9, plain(WHITE)));
      // the round roof of the middle with its ribbed glass dome, the two round heads with their lift gear
      const DOME: P = [14197, 4925];
      add({ k: "lathe", x: DOME[0], y: DOME[1], prof: [[top + 0.3, 23], [top + 1.4, 22.4], [top + 2.6, 12.6]], tex: 0, c: 0xc6ced0, gores: [0xcdd4d6, 0xc6ced0, 0xc6ced0, 0xbac3c6], seed: 3160 });
      turn(...DOME, [[top + 2.6, 12.6], [top + 3.6, 12.2]], 0xf4f4f0);
      add({ k: "lathe", x: DOME[0], y: DOME[1], prof: [[top + 3.6, 11], [top + 5.4, 10], [top + 7, 7.6], [top + 8.2, 4.4], [top + 8.7, 1.4]], tex: 0, c: 0x4f8a8e, gores: [0x4f8a8e, 0x3f747c, 0x5b9a9c, 0x3f747c], seed: 3161 });
      turn(...DOME, [[top + 8.6, 1.5], [top + 9.4, 1.2], [top + 10.4, 0.2]], 0xdfe6e8);
      for (const [x, y] of [[14135, 4959], [14251, 4871]]) { turn(x, y, [[top + 0.3, 8], [top + 1.2, 8]], 0xb9c2c4); for (let k = 0; k < 6; k++) { const a = k * 1.047; rod([x + Math.cos(a) * 4, y + Math.sin(a) * 4], top + 1.2, [x, y], top + 3.4, 0.14, 0x8d979c); } turn(x, y, [[top + 1.2, 2.2], [top + 2.6, 2.2], [top + 3, 0.6]], 0xd9dcdb); }
      for (const [q, u] of [[[14168, 4942], [0.7, -0.7]], [[14214, 4901], [0.9, -0.4]], [[14232, 4886], [0.5, -0.86]]] as [P, P][]) box(...q, u, 6, 3, top + 0.3, top + 1.6, plain(0xaeb6ba, 0xc9ced1));
      // the porch on the north side under a white fin
      { const fin = ccw([[14204, 4950], [14213, 4944], [14219, 4952], [14219, 4961], [14214, 4964], [14209, 4959]]); prism(fin, g + 4.6, g + 5.6, plain(WHITE, 0xf6f6f2)); prism(offset(fin, -1.4), g + 5.6, g + 5.9, plain(0x9aa4a8, 0x8d9498)); for (const q of [[14215, 4962], [14217, 4951]] as P[]) rod(q, g, q, g + 4.6, 0.3, WHITE); }
      // ---- the gate: a timber roof on stone piers with the name over it
      { const q: P = [14112, 4979], z = heightAt(...q); for (const [dx, dy, w] of [[-4, -6.5, 2], [-4, 6.5, 2], [4, 6.5, 2], [4, -6.5, 2]]) box(q[0] + dx, q[1] + dy, [1, 0], w, 1.6, z - 0.5, z + 5.4, plain(0x9a9288, 0x8d8880)); box(q[0], q[1], [1, 0], 11, 15, z + 5, z + 5.8, plain(0x8a5a3c, 0x9a6a48, { airy: true })); box(q[0] + 2, q[1] + 1, [1, 0], 3.4, 3, z - 0.5, z + 3, plain(0xb9a48a, 0x8a6a50)); board(q[0], q[1] - 7.7, z + 5.8, "SIRIUSTOWN", 1.4, 0xf4f4f0, 0x55524e); }
    }
    // grey piers and the two waving rails along the white wall, cypresses behind it
    { const l = [[14116, 4964], ...WALLW] as P[]; walk(l, 6.5, 0.5, (x, y, dx, dy, at) => { const z = heightAt(x, y); box(x, y, [dx, dy], 1, 0.9, z - 0.5, z + 3, plain(0x9a9c96, 0xb7b8b2)); for (let k = 0; k < 5; k++) { const t = 1 + k * 1.2; for (const h of [1.9, 2.5]) box(x + dx * t, y + dy * t, [dx, dy], 1.25, 0.14, z + h + Math.sin((at + t) * 1.1) * 0.22, z + h + 0.18 + Math.sin((at + t) * 1.1) * 0.22, plain(0xb0b2ac, 0xb0b2ac, { airy: true })); } });
      walk(WALLW, 3.4, 1.5, (x, y, dx, dy, at) => s.tree([x + dy * -2.2 + 2.2 * Math.abs(dy), y + dx * 0.7], 1.3, "cypress", 3170 + Math.round(at))); }
    // ---- the gardens: huts under brown shingle, the slide tower by the lagoon, the little bridge, children's corner
    for (const [x, y, w] of [[14145, 4878, 9], [14147, 4866, 6], [14197, 4858.5, 6.4], [14140, 4890, 5]]) cabin([x, y], SOUTH, w, 0x7d6450, false);
    { const q: P = [14151, 4856]; tower(q, [0.6, 0.8], 3.6, 6, 0x7d6450, 0x9a7452);
      slide([[14153, 4858, 6.4], [14158, 4864, 3.4], [14163, 4872, 0.4]], 0xf0c23a, 1.5); slide([[14154, 4857, 6.4], [14160, 4862, 3.4], [14166, 4870, 0.4]], 0x3a86d0, 1.5);
      slide([[14153, 4855, 6.4], ...coil([14160, 4858], 3.6, 200, 1.15, 5.6, 1.4), [14167, 4866, 0.4]], 0xf2b92e, 1.5); }
    footbridge([14158, 4892], [14149, 4903], 2.6, 0.7); playground([14172, 4857], 4.4, 3171);
    for (const q of [[14150, 4918], [14142, 4912]] as P[]) box(...q, [0.85, 0.53], 0.9, 0.9, heightAt(...q), heightAt(...q) + 0.9, plain(0xf4f2ee, 0x6f9f5a));
    for (const q of [[14170, 4881], [14176, 4879], [14186, 4882], [14193, 4878], [14181, 4887]] as P[]) bush(...q, 1.1, 3172 + q[0]);
    for (const [x, y] of [[14218, 4846], [14228, 4853], [14238, 4850], [14246, 4845], [14211, 4854], [14253, 4853]]) bush(x, y, 1, x);
    crowd(ccw([[14150, 4900], [14170, 4900], [14184, 4890], [14160, 4872]]), 12, 3173);
    // ====================== Palm Residence: two cream houses of six floors under brown hipped roofs ======================
    for (const [i, id] of [528051548, 528743535].entries()) {
      const p = outline(id), g = block(p, 18.6, 0xf1e8d6, 0xcbb9a0, { wall: Wall.FLATS, floor: 3.1 });
      prism(offset(p, 0.7), g + 18.6, g + 19.2, plain(0x8a4f40, 0x9a5b48)); prism(offset(p, -1.8), g + 19.2, g + 20.6, { roof: Roof.HIP, slope: 0.4, wc: 0xf1e8d6, rc: 0x9a5b48 });
      const m = face(p); box((m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2 - 0.3, unit(...m), 2.6, 0.6, g + 1, g + 19.4, { wall: Wall.GLASS, wc: 0x8a4a44, rc: 0x8a4a44 });
      plant(p, g + 19.2, 3, 3180 + i);
    }
    { const q: P = [14197, 4987], z = heightAt(...q); for (let k = 0; k < 6; k++) { const a = k * 1.047, w: P = [q[0] + Math.cos(a) * 2.6, q[1] + Math.sin(a) * 2.6]; rod(w, z, w, z + 2.8, 0.12, 0xf4f2ee); } turn(...q, [[z + 2.8, 3.4], [z + 3.2, 3], [z + 4.4, 0.1]], 0xc98a8a); for (const e of [14181, 14188, 14194]) s.lounger([e, 4982.6], [0, 1]); }
    // ====================== Wyndham Garden Lara: four white blocks of nine floors with green ends, the long pool, the rock slide tower ======================
    for (const [i, id] of [543178517, 543178518, 543178520, 543178521].entries()) {
      const p = outline(id), z = highrise(s, p, 9, 0xf4f3ee, 0xe6dccb, 3200 + i), [a, b] = face(p), u = unit(a, b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 0.4;
      box(x, y, u, 7, 0.7, z - 24, z + 0.7, plain(0x2f6b52, 0x3a7a60)); box(x, y - 0.4, u, 3.4, 0.2, z - 9, z - 2, plain(0x57a87c, 0x57a87c));
      for (const e of [-3.9, 3.9]) box(x + u[0] * e, y + u[1] * e, u, 0.5, 0.9, z - 25, z + 1.6, plain(0xf6f6f2));
      for (const e of [-2.4, 2.4]) box(x + u[0] * e, y + u[1] * e - 0.45, u, 0.22, 0.2, z - 24, z, plain(0x9fd8b0));
    }
    // the long pool's dark squares, its red-brown arched bridge, teak pergolas along the blocks
    for (let k = 0; k < 13; k++) for (const e of [-2.4, 1.8]) { const x = 14252.6 + k * 0.98 + e * 0.96, y = 4965 - k * 3.45 + e * 0.27; if (k !== 6) box(x, y, [0.96, 0.27], 1.5, 1.5, heightAt(x, y), heightAt(x, y) + 0.03, plain(0x3f8fc8, 0x3f8fc8)); }
    footbridge([14250, 4941.5], [14266, 4946], 2.8, 1.3, 0x8a3b2c, 0x8a3b2c);
    for (const [x, y] of [[14278, 4915], [14270, 4942], [14265, 4962]]) slats(rect([x, y], [-0.27, 0.96], 12, 4.4), 3, 0x9a6a48, 1.2);
    cabin([14268, 4974], SOUTH, 4, 0x8a6a48, false);
    // ---- the slide park at the north end: a tower of rock, orange rings, blue-and-white tubes
    { const q: P = [14243, 5013], z = heightAt(...q);
      prism(rect(q, [1, 0], 12, 7), z - 0.5, z + 7, { wall: Wall.STONE, wc: 0xb3a794, rc: 0xc9bda8, floor: 3.4 }); for (let k = 0; k < 14; k++) boulder(14237 + hash(k, 3210) * 13, 5009 + hash(k, 3211) * 8, 1.2 + hash(k, 3212), 3213 + k, [0xb3a794, 0x9d917e, 0xc4b8a4]);
      for (let k = 0; k <= 8; k++) rod([14237 + k * 1.5, 5009.6], z + 7, [14237 + k * 1.5, 5009.6], z + 8.2, 0.07, 0x3a4048); rod([14237, 5009.6], z + 8.2, [14249, 5009.6], z + 8.2, 0.06, 0x3a4048);
      slide([[14238, 5012, 7.4], ...coil([14236, 5007], 4.4, 90, 1.1, 6.8, 4), ...coil([14238, 4999], 4.4, 90, -1.1, 4, 1.4), [14240, 4990, 0.4]], 0xe86a28, 1.6, true);
      slide([[14242, 5010, 7.4], [14243, 5001, 4], [14243.5, 4991, 0.4]], 0xf0c23a, 1.4); slide([[14244, 5010, 7.4], [14245, 5001, 4], [14245.5, 4991, 0.4]], 0xf2d24a, 1.4);
      slide([[14247, 5010, 7.4], [14250, 5004, 5.6], [14246.5, 5000, 4.6], ...coil([14250, 4996], 3.8, 140, 1.3, 4.2, 0.8), [14247, 4991, 0.4]], 0x9fd8e0, 1.8, true);
      slide([[14249, 5012, 7.4], [14253, 5008, 5], [14252, 5002, 3], [14249, 4993, 0.4]], 0xf4f4f0, 1.4);
    }
    fountain([14265, 5007], 2.4); turn(14261, 5006, [[heightAt(14261, 5006), 0.2], [heightAt(14261, 5006) + 2.4, 0.2], [heightAt(14261, 5006) + 2.6, 1.3], [heightAt(14261, 5006) + 3, 0.1]], 0xe58fa8);
    // ---- the east garden: green-roofed shed, huts of brown shingle
    block(rect([14305, 4985], [0.97, -0.24], 8, 6), 3, 0xe9e4da, 0x5f8a5a, { roof: Roof.HIP, slope: 0.3 }); for (const [x, y] of [[14309, 4964], [14306, 4952]]) cabin([x, y], SOUTH, 7, 0x6d5444, false);
    block(rect([14302, 4995], [0.97, -0.24], 7, 4), 3, WHITE, 0xc9c2b4);
    // ---- the lobby: a wide flat roof by the south block, its porch over the drive, the restaurant terrace between
    { const p = ccw([[14298, 4833], [14318, 4836], [14322, 4848], [14326, 4862], [14304, 4866], [14300, 4858]]), g = block(p, 5, 0xd9cdb4, 0xd6c8ac, { wall: Wall.GLASS, floor: 5 }); prism(offset(p, 0.5), g + 5, g + 5.6, plain(0xd9cdb4, 0xc9bb9e));
      canopy(ccw([[14316, 4862], [14330, 4866], [14328, 4874], [14314, 4870]]), 4.6, 0xd9cdb4, {}, 0xc9bb9e);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q: P = [14273 + i * 4, 4862 + j * 3.8]; table(q, 0x55524e, i + j, 0x4b4f54); if ((i + j) % 3 === 0) parasol([q[0] + 2, q[1] + 1.6], 0x2f8f8a, 1.3); }
      slats(rect([14263, 4885], [-0.25, 0.97], 30, 5), 3, 0xe3d8c0, 1.6); }
    { const z = heightAt(14320, 4909); for (let k = 0; k < 8; k++) { const q: P = [14325.4 - k * 0.85, 4883 + k * 6.6]; box(...q, [0.24, -0.97], 6.2, 6, z + 2.6, z + 2.85, plain(0x3f7a5a, k % 2 ? 0x4f8a66 : 0x5f9a72, { airy: true })); rod([q[0] - 3, q[1] - 0.8], z, [q[0] - 3, q[1] - 0.8], z + 2.7, 0.1, 0x9aa0a2); } }
    // ---- its front to the road: the stone sign, the flags, market stalls under white and red awnings
    sign(s, [14329, 4822], 2.2, "WYNDHAM GARDEN", 0x2f7a4a, 0xf0ebe0, 1.3); flags([[14315, 4832], [14324, 4834]], 5, [0xf4f4f0, 0x2f8f5a, 0xf4f4f0]);
    { const g = heightAt(14300, 4815); prism(ccw([[14283, 4811], [14314, 4816], [14313, 4821], [14282, 4816]]), g - 0.5, g + 3.2, { wall: Wall.MALL, wc: 0xf0ebe0, rc: 0xf4f1ea, floor: 3.2 }); for (let k = 0; k < 9; k++) box(14285 + k * 3.55, 4809 + k * 0.62, [0.985, 0.17], 3.3, 3, g + 2.7, g + 2.95, plain(k % 2 ? WHITE : 0xb8433a)); prism(rect([14284, 4811], [0.985, 0.17], 8, 7), g + 3.2, g + 4, { roof: Roof.HIP, slope: 0.3, wc: 0x9a3f34, rc: 0xa9483a }); }
    for (let k = 0; k < 5; k++) box(14322 + k * 2.6, 4824 + k * 0.4, [0.98, 0.18], 2.2, 5, heightAt(14326, 4824), heightAt(14326, 4824) + 2.4, plain([0x9a5a8a, 0xf4f4f0, 0x6f7a9a, 0xf0ebe0, 0xd9d4ca][k]));
    // ====================== Ramada Resort Lara: four cream blocks with peach and red, three pools in a row, the rock slides ======================
    for (const [i, id] of [543178515, 543178516, 543178514, 543178513].entries()) {
      const p = outline(id), z = highrise(s, p, 9, i % 2 ? 0xf6f0e4 : 0xf4ecdc, 0xdcd6cc, 3300 + i), [a, b] = face(p), u = unit(a, b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 0.4;
      const red = id === 543178513;
      box(x, y, u, 6, 0.7, z - 24, z + 0.7, plain(red ? 0xc9ccc8 : 0xe3a678, 0xe3b890));
      for (const e of [-3.4, 3.4]) box(x + u[0] * e, y + u[1] * e - 0.1, u, red ? 0.9 : 0.6, 0.9, z - 24, z + 1.6, plain(red ? 0xb53a40 : 0xf8f4ea));
      if (red) for (const h of [z - 16, z - 8, z + 0.6]) box(x, y - 0.45, u, 7.6, 0.3, h, h + 0.8, plain(0xb53a40));
      else for (let f = 1; f < 8; f++) box(x, y - 0.45, u, 3, 0.2, z - 25 + f * 3.1, z - 23.6 + f * 3.1, plain(0x8a9aa4));
      for (const q of [p[0], p[Math.floor(p.length / 2)]]) turn(...q, [[z + 0.7, 1.4], [z + 1.8, 1.4], [z + 2.6, 0.9], [z + 3, 0.1]], 0xf6f0e4);
    }
    // the restaurant and lobby in one low house round the third block, under a beige roof
    { const p = ccw([[14362, 4886], [14400, 4884], [14391, 4932], [14386, 4948], [14372, 4948], [14374, 4906], [14362, 4904]]), g = block(p, 5, 0xe3d6c0, 0xd2cabb, { wall: Wall.GLASS, floor: 5 }); plant(p, g + 5, 8, 3310);
      // the long cream pergola roof along the pool, the striped tent roofs south of it
      for (let k = 0; k < 12; k++) { const x = 14389 + k * 1.28, y = 4951 - k * 5.3; box(x, y, [0.235, -0.972], 5, 5, heightAt(x, y) + 3.4, heightAt(x, y) + 3.7, plain(0xe9dfc6, 0xf0e6cc, { airy: true })); rod([x + 2.4, y + 0.6], heightAt(x, y), [x + 2.4, y + 0.6], heightAt(x, y) + 3.4, 0.12, 0xb9a488); }
      for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) { const x = 14410 + i * 12.5 + k * 0.1, y = 4912 - k * 4.4 - i * 1.8; box(x, y, [0.98, -0.18], 11, 3.8, heightAt(x, y) + 3, heightAt(x, y) + 3.3, plain(k % 2 ? 0xe9e0c9 : 0xf6f0de, k % 2 ? 0xe9e0c9 : 0xf6f0de, { airy: true })); for (const e of [-5, 5]) rod([x + e, y], heightAt(x, y), [x + e, y], heightAt(x, y) + 3, 0.1, 0xb9a488); }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) table([14414 + i * 4, 4885 + j * 3.6], 0xf4f1ea, i, 0x6d5a48); }
    // the zigzag and the squares on the pool floors, the boards between the pools
    { const q = (a: number, b: number): P => { const x0 = 14402 + 18 * a, y0 = 4952 + 4.5 * a, x1 = 14399.5 + 14.5 * a, y1 = 4962 + 6 * a; return [x0 + (x1 - x0) * b, y0 + (y1 - y0) * b]; };
      for (const b of [0.17, 0.46, 0.75]) for (let k = 0; k < 6; k++) { const m = q(0.06 + k * 0.147, b + (k % 2 ? 0.14 : 0)), n = q(0.06 + (k + 1) * 0.147, b + (k % 2 ? 0 : 0.14)), x = (m[0] + n[0]) / 2, y = (m[1] + n[1]) / 2; box(x, y, unit(m, n), Math.hypot(n[0] - m[0], n[1] - m[1]) + 0.3, 1.2, heightAt(x, y), heightAt(x, y) + 0.03, plain(0x2b62a8, 0x2b62a8)); } }
    for (const [q0, q1] of [[[14411, 4948], [14415, 4938]], [[14415, 4930], [14418, 4922]]] as [P, P][]) for (let k = 0; k < 4; k++) for (const e of [-2.6, 2.4]) { const x = q0[0] + ((q1[0] - q0[0]) * k) / 3 + e, y = q0[1] + ((q1[1] - q0[1]) * k) / 3; box(x, y, [0.98, 0.2], 1.6, 1.6, heightAt(x, y), heightAt(x, y) + 0.03, plain(0x3f86c0, 0x3f86c0)); }
    footbridge([14405, 4934], [14422, 4935], 2, 0.8, 0x8a4a34, 0x8a4a34);
    // the children's pool with its yellow-and-red sea creature, the slides off a tower of rock
    { const q: P = [14383, 4963], z = heightAt(...q); turn(...q, [[z, 0.3], [z + 2.6, 0.3], [z + 2.9, 1.6], [z + 3.3, 0.1]], 0xf2b92e); for (let k = 0; k < 6; k++) { const a = k * 1.047; slide([[q[0], q[1], 2.4], [q[0] + Math.cos(a) * 3.8, q[1] + Math.sin(a) * 3.8, 0.3]], k % 2 ? 0xf2c23a : 0xe8602c, 0.9); } turn(14380, 4958, [[heightAt(14380, 4958), 1.1], [heightAt(14380, 4958) + 0.9, 0.8]], 0xe58fc0); }
    { const q: P = [14346, 4954], z = heightAt(...q);
      prism(rect(q, [1, 0], 7, 12), z - 0.5, z + 8, { wall: Wall.STONE, wc: 0x9a928a, rc: 0xaea69c, floor: 3.4 }); for (let k = 0; k < 12; k++) boulder(14342 + hash(k, 3320) * 9, 4948 + hash(k, 3321) * 13, 1.1 + hash(k, 3322), 3323 + k, [0x9a928a, 0x857d74, 0xada59a]);
      slide([[14349, 4951, 8], ...coil([14357, 4950], 4.4, 200, 1.15, 7.4, 4), [14362, 4952, 2.6], ...coil([14361, 4955], 2.8, 0, -0.7, 2.4, 1), [14364, 4960, 0.4]], 0xe8602c, 1.7, true);
      slide([[14349, 4956, 8], [14355, 4958, 5], [14362, 4960, 0.4]], 0x3a86d0, 1.5); slide([[14349, 4954, 8], [14355, 4955, 5], [14364, 4958, 0.4]], 0xf0c23a, 1.5);
      slide([[14348, 4959, 8], ...coil([14351, 4965], 4, 270, 1.2, 7.2, 3.6), [14358, 4969, 3], ...coil([14358, 4965], 3.2, 90, -0.9, 2.6, 1), [14366, 4963, 0.4]], 0x9fd8e0, 1.8, true);
    }
    canopy(rect([14342, 4981], [-0.2, 0.98], 17, 6), 3, 0x6f9a80); block(rect([14355, 4908], [0.2, -0.98], 6, 5), 2.8, 0xf0c23a, 0xe3b030);
    // its porch at the drive, the red pylon by the road
    canopy(ccw([[14348, 4868], [14362, 4868], [14362, 4880], [14348, 4880]]), 4.6, 0xd2c4a8, {}, 0xa9977a); block(rect([14367, 4878], [1, 0], 10, 14), 4.4, 0xd9cdb4, 0xcbc0a8, { wall: Wall.GLASS });
    sign(s, [14366, 4838], 7, "RAMADA", WHITE, 0xc23038, 1.6);
    crowd(ccw([[14376, 4948], [14430, 4950], [14426, 4976], [14376, 4978]]), 26, 3330); crowd(ccw([[14250, 4968], [14266, 4970], [14276, 4925], [14262, 4918]]), 10, 3331);
    // ---- shops along the road below Ramada: one-storey bazaar, white awnings, red fascia
    { const p = outline(543178523), g = block(p, 4.8, 0xf0e8d8, 0xd8cbb0, { wall: Wall.MALL }); plant(p, g + 4.8, 6, 3340); prism(offset(p, 0.3), g + 4.8, g + 5.3, plain(0xf0e8d8, 0xc9bb9e)); }
    for (const [a, b, n] of [[[14371, 4830], [14404, 4837], 8], [[14405, 4838], [14427, 4845], 6], [[14428, 4845], [14452, 4850], 6]] as [P, P, number][]) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]) / n, z = heightAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) * l, x = a[0] + u[0] * t, y = a[1] + u[1] * t; box(x - u[1] * 2, y + u[0] * 2, u, l - 0.15, 8, z + 3.2, z + 3.5, plain(k % 2 ? 0xf0ebe0 : 0xf8f6f0)); rod([x, y - 1.6], z, [x, y - 1.6], z + 3.2, 0.09, 0x8d8880); box(x - u[1] * 3.4, y + u[0] * 3.4, u, l - 0.6, 3, z - 0.3, z + 2.4, plain([0x3f4a58, 0x8a4a3a, 0x5f7a6a, 0x6a5a7a][k % 4], 0xe3ded2)); box(x, y - 1.8, u, l - 0.9, 0.9, z, z + 1.1, plain([0xc23a34, 0x2f6fae, 0xf0b23c, 0x4f9a5a, 0xe9e4da][(k * 3 + n) % 5])); }
      box((a[0] + b[0]) / 2 + u[1] * 2.1, (a[1] + b[1]) / 2 - u[0] * 2.1, u, l * n, 0.25, z + 2.9, z + 3.5, plain(0xb8433a));
    }
    board(14417, 4839, heightAt(14416, 4842) + 5.6, "SHOPPING CENTER", 1.3, WHITE, 0x8a7a64); board(14387, 4831.5, heightAt(14388, 4833) + 4.6, "TATTOO", 1.2, WHITE, 0x3f6a4a);
    // ====================== the eastern flats: nine floors of cream, yellow and white, shops at their feet ======================
    for (const [i, [id, wc, accent]] of ([[541284708, 0xf4f3ef, 0xd9dbd8], [541284709, 0xf6efd8, 0xe8c46a], [541284710, 0xf2e6da, 0xd9a68a], [541284711, 0xf4ece0, 0xe0b088]] as [number, number, number][]).entries()) {
      const p = outline(id), z = highrise(s, p, 9, wc, 0xe0dbd0, 3400 + i), [a, b] = face(p), u = unit(a, b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 0.4;
      box(x, y, u, 5, 0.6, z - 27, z + 0.7, plain(accent, accent));
      for (let f = 0; f < 8; f++) box(x, y - 0.5, u, 6.4, 0.9, z - 25 + f * 3.1, z - 24.2 + f * 3.1, plain(accent, WHITE));
      if (i === 0) { turn(x, y, [[z + 0.7, 2.6], [z + 2.4, 2], [z + 3.2, 0.2]], 0xe3e6e2); for (let f = 0; f < 9; f++) for (const e of [-1.4, 0, 1.4]) box(x + e, y - 1, u, 0.5, 0.1, z - 26 + f * 3.1, z - 24.6 + f * 3.1, plain(0xf8f8f4)); }
    }
    { const p = ccw([[14492, 4930], [14508, 4933], [14504, 4962], [14497, 4962], [14500, 4938], [14491, 4936]]), g = block(p, 4.4, 0xe8692c, 0xd9d4ca, { wall: Wall.MIGROS, floor: 3 }); board(14498, 4931, g + 4.4, "MIGROS", 1.5, WHITE, 0xe8642c); }
    block(rect([14502, 4968], [-0.22, 0.98], 9, 6), 3.6, 0x2f5fae, 0xd9d4ca, { wall: Wall.GLASS }); board(14501, 4963, heightAt(14503, 4968) + 3.6, "OCEAN", 1.1, WHITE, 0x1f4f9a);
    { const q: P = [14465, 4966]; canopy(rect(q, [0.98, -0.18], 9, 5), 2.8, 0x6d5444); board(14465, 4963.2, heightAt(...q) + 2.9, "HD KEYFI", 1, 0xf6d24a, 0x3a3028); }
    for (const q of [[14432, 4966], [14420, 4985]] as P[]) palm(q, 9);
    for (const [x, y, u, c] of [[14447, 4960, [0.98, -0.2], 0xf4f5f3], [14478, 4888, [0.22, -0.98], 0xf4f5f3]] as [number, number, P, number][]) coach(x, y, u, 8, c);
    // ---- the canal bank's footpath lamps and the minibuses at the doors
    coach(14345, 4846, [0.3, -0.95], 7, 0x2b3238); coach(14062, 5012, [0.9, -0.43], 7, 0xf4f5f3); coach(13964, 4975, [0.2, -0.98], 11, 0xf4f5f3); coach(14218, 4966, [1, 0.05], 7, 0xf4f5f3);
    for (const q of [[14058, 4996], [14062, 4984]] as P[]) shade(q, SE, "round", WHITE, 3500 + q[1]);
  },
};
