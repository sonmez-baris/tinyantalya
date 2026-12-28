// Limak Lara Deluxe: grey folded wings stepping down like two ziggurats from a round front block with red pagoda towers, a river of pools round a
// yin-yang pool and its grey fan roofs, green stilt pavilions standing in the water, the flumes, the beach and its pier. Read off satellite
// images of 2026; looks from the hotel's and guests' aerial and facade photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, slice, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const STONE = 0xcbc4b7, SHADE = 0x9c958b, ROOF = 0x877f74, PALE = 0xf1eee6, RED = 0xc23a30, TEAL = 0x5f9e95, TIMBER = 0x8a5a3c, DARK = 0x6d665e, WHITE = 0xf8f6f0, DEEP = 0x1a2b4c;
/** The round front block, the courtyard inside it. */
const RING: P = [15150, 5160];
/** The long river of pools that winds from the stilt pavilions round the yin-yang pool to the sea lagoon. */
const RIVER: P[] = [
  [15241, 5017], [15243, 5008], [15240, 4999], [15228, 4987], [15226, 4984], [15224, 4977], [15234, 4957], [15237, 4954], [15246, 4948], [15246, 4944], [15244, 4939], [15246, 4929], [15247, 4928], [15265, 4928], [15270, 4927], [15280, 4918], [15285, 4916], [15292, 4916], [15299, 4919], [15306, 4926], [15313, 4930], [15316, 4942], [15315, 4956], [15316, 4954], [15319, 4943], [15318, 4934], [15316, 4928], [15312, 4922],
  [15300, 4914], [15295, 4913], [15283, 4913], [15277, 4916], [15266, 4924], [15262, 4926], [15250, 4924], [15244, 4927], [15243, 4930], [15241, 4942], [15222, 4971], [15220, 4974], [15221, 4983], [15225, 4995], [15231, 5001], [15232, 5010], [15231, 5015], [15221, 5030], [15213, 5039], [15217, 5042], [15227, 5041], [15230, 5047], [15229, 5055], [15234, 5054], [15236, 5062], [15232, 5063], [15227, 5071], [15221, 5067],
  [15218, 5074], [15211, 5070], [15207, 5076], [15200, 5072], [15201, 5079], [15199, 5082], [15219, 5094], [15233, 5071], [15239, 5075], [15242, 5066], [15241, 5062], [15235, 5050], [15234, 5035],
];
/** The yin-yang pool and its dark half. */
const YIN: P[] = [[15251, 4982], [15257, 4987], [15263, 4990], [15270, 4990], [15275, 4985], [15277, 4979], [15275, 4972], [15279, 4969], [15291, 4950], [15280, 4942], [15275, 4942], [15270, 4945], [15266, 4949], [15265, 4954], [15266, 4960]];
const YANG: P[] = [[15275, 4972], [15279, 4969], [15291, 4950], [15280, 4942], [15275, 4942], [15270, 4945], [15266, 4949], [15265, 4954], [15266, 4960], [15268, 4964], [15271, 4968]];
/** The big crescent lagoon over the beach, running on as a stream to the east corner. */
const LAGOON: P[] = [[15275, 4894], [15273, 4898], [15278, 4902], [15275, 4907], [15279, 4914], [15289, 4912], [15300, 4914], [15313, 4922], [15316, 4928], [15319, 4937], [15323, 4937], [15330, 4941], [15339, 4938], [15357, 4950], [15360, 4945], [15350, 4940], [15341, 4933], [15330, 4933], [15321, 4922], [15318, 4913], [15311, 4904], [15306, 4901], [15295, 4896]];
/** The children's pools: the long one with its red slides, the castle's, the splash pool under the flumes. */
const LONG: P[] = [[15292, 5040], [15295, 5033], [15295, 5023], [15299, 5016], [15303, 5002], [15307, 4995], [15314, 4993], [15319, 4991], [15321, 4993], [15298, 5028], [15300, 5034], [15299, 5038], [15294, 5041]];
const CASTLE: P[] = [[15267, 5034], [15279, 5034], [15286, 5029], [15288, 5020], [15283, 5016], [15272, 5014], [15269, 5019]];
const SPLASH: P[] = [[15271, 5043], [15268, 5036], [15264, 5036], [15261, 5047], [15257, 5051], [15257, 5055], [15264, 5058], [15266, 5066], [15274, 5064], [15267, 5056], [15266, 5049], [15269, 5043]];
/** The pool in the courtyard between the wings, and the ornamental water inside the round block. */
const INNER: P[] = [[15170, 5129], [15166, 5126], [15167, 5123], [15164, 5121], [15166, 5113], [15173, 5110], [15178, 5101], [15185, 5106], [15175, 5116], [15173, 5124]];
const WELL: P[] = [[15144, 5161], [15146, 5170], [15156, 5171], [15160, 5164], [15167, 5163], [15169, 5153], [15163, 5154], [15157, 5151], [15158, 5158], [15147, 5151], [15151, 5143], [15143, 5145], [15142, 5157]];
/** The grey fan roofs round the yin-yang pool: where, and which way they open. */
const FANS: [number, number, number][] = [[15254, 4993, 300], [15272, 5001, 270], [15289, 4992, 235], [15301, 4977, 190], [15301, 4956, 165], [15272, 4935, 90], [15240, 4978, 340]];
const STILTS: P[] = [[15207, 5069], [15217, 5067], [15227, 5065], [15231, 5055], [15223, 5052], [15204, 5043], [15215, 5039], [15201, 5033]];
/** The east boundary, with the neighbour's garden behind it. */
const EAST: P[] = [[15173, 5229], [15213, 5175], [15259, 5111], [15311, 5038], [15374, 4951]];

export const limak: Resort = {
  name: "Limak Lara", zone: ZONES.limak,
  decks: [{ p: ccw([[15222, 4930], [15310, 4920], [15322, 5005], [15290, 5070], [15235, 5075], [15215, 4975]]) }],
  pools: [
    { p: RIVER }, { p: YIN, c: C.AZURE, rim: 1.2 }, { p: LAGOON }, { p: LONG, c: C.AZURE }, { p: CASTLE, c: C.AZURE, rim: 1 }, { p: SPLASH }, { p: INNER }, { p: WELL, c: C.POND },
    { p: arc([15300, 4981], 4, 0, 340, 14), c: C.AZURE },
  ],
  courts: [{ kind: "tennis", at: [15197, 5001.5], u: [0.55, -0.835], l: 33, w: 18, round: C.HARD, inner: C.SIGNAL }, { kind: "volley", at: [15362, 4887], u: [0.53, -0.848], l: 20, w: 13 }],
  lots: [{ l: [[15196, 5203], [15212, 5182]] }, { l: [[15213, 5171], [15232, 5145]] }, { l: [[15236, 5138], [15252, 5116]], full: 0.6 }, { l: [[15186, 5196], [15197, 5180]], full: 0.6 }],
  edges: [
    { l: EAST, kind: "wall", h: 2.2, c: 0xd9d3c6 }, { l: EAST.map(([x, y]): P => [x - 2.2, y - 1.4]), kind: "hedge", h: 3, w: 2.2 },
    { l: [[15088, 5150], [15149, 5054], [15172, 5018], [15204, 4968], [15236, 4918], [15260, 4880]], kind: "fence", h: 2 }, { l: [[15090, 5148], [15150, 5052], [15173, 5016], [15205, 4966], [15237, 4916], [15261, 4879]], kind: "hedge", h: 2.2, w: 1.8 },
    { l: [[15262, 4881], [15276, 4884], [15300, 4884]], kind: "glass", h: 1.4 }, { l: [[15340, 4910], [15374, 4948]], kind: "wall", h: 1.4, c: 0xd9d3c6 },
    { l: [[15084, 5167], [15140, 5208]], kind: "hedge", h: 1.8, w: 2 },
  ],
  rows: [
    { l: [[15250, 4975], [15253, 4962], [15259, 4950], [15264, 4942]], side: -1, step: 2.6, rows: 2 }, { l: [[15281, 4986], [15283, 4976], [15293, 4958], [15296, 4949]], side: 1, step: 2.6, rows: 2 }, { l: [[15256, 4991], [15268, 4996], [15280, 4992]], side: -1, step: 3 },
    { l: [[15268, 4938], [15282, 4937], [15292, 4944]], side: -1, step: 3 }, { l: [[15230, 4978], [15232, 4990], [15243, 5000]], side: -1 }, { l: [[15246, 5030], [15246, 5012], [15252, 4998]], side: 1 },
    { l: [[15291, 5016], [15288, 5027], [15290, 5040], [15281, 5041]], side: 1, step: 3 }, { l: [[15285, 5010], [15296, 4996]], side: 1 }, { l: [[15253, 5070], [15246, 5056], [15252, 5042], [15259, 5032], [15261, 5018]], side: -1 },
    { l: [[15236, 4965], [15247, 4951], [15250, 4935]], side: -1, step: 3 }, { l: [[15241, 5073], [15247, 5060], [15242, 5043]], side: 1 },
  ],
  fields: [
    { p: [[15281, 4884], [15318, 4890], [15335, 4904], [15354, 4866], [15345, 4855], [15318, 4842], [15296, 4860], [15278, 4872]], u: [0.848, 0.53], dx: 2.6, dy: 5.2, kind: "bare" },
    { p: [[15345, 4893], [15384, 4918], [15392, 4904], [15356, 4880]], u: [0.848, 0.53], dx: 3, dy: 4.6, kind: "bare" },
  ],
  piers: [{ p: [[15352.6, 4866], [15356, 4868.6], [15381, 4833], [15377.5, 4830.6]], rail: true }, { p: [[15372.5, 4827], [15388, 4838], [15402, 4820], [15386.5, 4809]], rail: true }],
  lamps: [[[15244, 5070], [15244, 5036], [15256, 5004], [15248, 4996], [15236, 4976]], [[15260, 4935], [15292, 4932], [15308, 4960], [15310, 4985], [15296, 5010]], [[15330, 4920], [15312, 4962], [15296, 5040], [15280, 5072]], [[15330, 4896], [15352, 4868]]],
  palmRows: [[[15288, 4944], [15306, 4948]], [[15297, 4930], [15306, 4934]], [[15244, 5075], [15248, 5042]], [[15280, 5074], [15306, 5040]], [[15334, 4893], [15351, 4868]]],
  palms: [[15286, 4933], [15294, 4925], [15303, 4935], [15271, 4930], [15246, 4965], [15243, 5025], [15299, 5046], [15292, 5008], [15257, 5008], [15234, 4925], [15250, 4918]],
  tree: (x, y, r, k) => (Math.abs(x - 15285) < 8 && Math.abs(y - 4925) < 5 ? null : y > 5090 && x > 15230 ? (k < 0.6 ? "cypress" : "pine") : x > 15230 && x < 15330 && y > 4920 && y < 5075 ? (r < 2.6 && k < 0.5 ? "palm" : "leaf") : y < 4890 ? "palm" : k < 0.3 && r < 3 ? "palm" : k < 0.55 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // lawns first, then the pale paving of the water garden, its walks, and the grass islands in it
    paint(ccw([[15088, 5160], [15170, 5228], [15213, 5175], [15311, 5038], [15374, 4951], [15338, 4908], [15300, 4884], [15262, 4880], [15150, 5054]]), C.LAWN);
    paint(ccw([[15200, 5084], [15236, 5080], [15256, 5080], [15280, 5066], [15297, 5044], [15325, 4998], [15340, 4975], [15330, 4925], [15310, 4910], [15276, 4884], [15262, 4884], [15232, 4922], [15216, 4970], [15222, 5000], [15206, 5034]]), C.KORDON);
    paint(ccw(arc([15271, 4966], 34, 0, 350, 40)), C.PLAZA); ring(arc([15271, 4966], 31.5, 0, 350, 40), 2.6, C.KORDON);
    for (const [q, u] of [[[15257.5, 4961], [-0.52, 0.85]], [[15286, 4971], [0.52, -0.85]]] as [P, P][]) paint(curve(Array.from({ length: 10 }, (_, k): P => [q[0] + u[0] * Math.cos(k * 0.628) * 15 - u[1] * Math.sin(k * 0.628) * 6.5, q[1] + u[1] * Math.cos(k * 0.628) * 15 + u[0] * Math.sin(k * 0.628) * 6.5]), 2), C.PAVERS);
    paint(curve([[15281, 4940], [15296, 4946], [15311, 4956], [15310, 4940], [15302, 4927], [15291, 4921], [15279, 4922], [15267, 4929], [15266, 4934], [15275, 4932]], 4), C.LAWN);
    for (const p of [[[15240, 5062], [15248, 5064], [15250, 5044], [15256, 5024], [15250, 5018], [15243, 5030]], [[15252, 5012], [15262, 5012], [15268, 5000], [15258, 4998], [15249, 5003]], [[15284, 5052], [15293, 5052], [15325, 5000], [15322, 4998], [15300, 5032]], [[15236, 4942], [15246, 4952], [15240, 4964], [15233, 4956]], [[15293, 5004], [15300, 4994], [15306, 4986], [15296, 4984], [15288, 4996]]] as P[][]) paint(curve(p, 4), C.LAWN);
    way([[15310, 4962], [15322, 4944], [15335, 4922], [15346, 4896], [15354, 4868]], 4.5, C.KORDON); way([[15236, 5080], [15248, 5058], [15248, 5040], [15256, 5016], [15250, 4996]], 3.4, C.KORDON);
    // the road side: the ramp climbing round the front block, the forecourt at the red gate, the lane to the car park
    paint(ccw([[15086, 5164], [15094, 5180], [15140, 5212], [15170, 5229], [15190, 5204], [15178, 5192], [15150, 5204], [15124, 5194], [15108, 5170], [15110, 5146], [15126, 5124], [15120, 5116], [15104, 5130]]), C.TARMAC);
    way([[15090, 5156], [15104, 5148], [15112, 5132], [15124, 5116], [15136, 5108]], 6, C.CONCRETE); way([[15170, 5229], [15196, 5192], [15228, 5146], [15256, 5108], [15290, 5058], [15330, 5000], [15372, 4949]], 5.5, C.CONCRETE);
    paint(ccw(arc([15176, 5210], 11, 0, 350, 24)), C.PAVE); ring(arc([15176, 5210], 5, 0, 350, 16), 0.6, C.CONCRETE);
    paint(ccw(arc(RING, 20.5, 0, 350, 36)), C.SLATE); paint(ccw(arc(RING, 17, 200, 340, 12)), C.DECK);
    // the courtyard: timber terrace, gravel, and the lane along the west boundary
    paint(ccw([[15150, 5110], [15170, 5136], [15196, 5140], [15206, 5100], [15196, 5078], [15168, 5082]]), C.PLAZA); paint(ccw([[15152, 5108], [15166, 5130], [15174, 5112], [15164, 5096]]), C.DECK);
    way([[15093, 5151], [15152, 5058], [15175, 5022], [15207, 4972], [15239, 4922], [15262, 4885]], 3, C.CONCRETE);
    // the beach and its board walks
    paint(ccw([[15261, 4879], [15276, 4884], [15300, 4884], [15320, 4894], [15336, 4910], [15374, 4951], [15404, 4904], [15345, 4852], [15300, 4846], [15280, 4851]]), C.SAND);
    way([[15330, 4896], [15354, 4867]], 4, C.BOARDS); way([[15276, 4866], [15296, 4874], [15318, 4886], [15330, 4896]], 1.4, C.CONCRETE); way([[15330, 4896], [15352, 4906], [15374, 4920]], 1.4, C.CONCRETE);
    for (const k of [0, 1, 2]) way([[15284 + k * 14, 4866 + k * 8], [15296 + k * 14, 4846 + k * 8]], 1, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, boulder, bush, heightAt, on, slide, coil, seats, footbridge, solar, plant, flags, playground, crowd, plain, palm, cabin, shade, parasol, rooms } = s;
    const b = heightAt(15165, 5110), F = 3.1, face = { wall: Wall.BALCONY, wc: STONE, rc: ROOF, floor: F };
    // ---- the round front block: folded segments of eight floors over the road side, three floors where it closes towards the sea
    for (let i = 0; i < 24; i++) {
      const a0 = 25 + i * 15, high = i < 12, r = 38 + (i % 2) * 1.6, h = high ? 8 * F + (i % 2) * 0.7 : 3 * F, p = ccw([...arc(RING, r, a0, a0 + 15, 2), ...arc(RING, 20, a0, a0 + 15, 2).reverse()]);
      prism(p, b - 2.5, b + h, { ...face, wc: i % 2 ? STONE : 0xbcb4a6 });
      prism(offset(p, 0.5), b + h, b + h + 0.5, plain(SHADE, ROOF));
      if (high) { const a = ((a0 + 1.4) * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)]; box(RING[0] + u[0] * 29.5, RING[1] + u[1] * 29.5, u, 15, 0.9, b + h + 0.5, b + h + 1.1, plain(0x5f594f, 0x6d665c)); }
      else if (i % 3 === 0) { const a = ((a0 + 7) * Math.PI) / 180; box(RING[0] + Math.cos(a) * 29, RING[1] + Math.sin(a) * 29, [Math.cos(a), Math.sin(a)], 6, 6, b + h + 0.5, b + h + 1.8, plain(PALE, ROOF)); }
    }
    // the three red towers: stacked red brims about a grey shaft, a lantern on a frame
    for (const q of [[15156.5, 5200.5], [15175.5, 5192.5], [15110.5, 5162.5]] as P[]) {
      const z = heightAt(...q), u = unit(RING, q); box(...q, u, 4, 4, z - 1, z + 32, plain(0x8d877e, RED));
      for (let k = 0; k < 9; k++) box(...q, u, 6.6 - k * 0.14, 6.6 - k * 0.14, z + 8 + k * 2.8, z + 9 + k * 2.8, plain(RED, 0xd2483a));
      for (const e of [-2, 2]) for (const f of [-2, 2]) rod([q[0] + e, q[1] + f], z + 33, [q[0] + e * 0.7, q[1] + f * 0.7], z + 38, 0.14, RED);
      box(...q, u, 2.4, 2.4, z + 33, z + 38.6, plain(0xf0a03a, RED, { bright: true }));
      box(...q, u, 3.4, 3.4, z + 35.4, z + 36, plain(RED)); box(...q, u, 3, 3, z + 38.6, z + 39.2, plain(RED));
    }
    // ---- the gate on the road: a curving stone wall under a red brim, the name over it, flags beside
    { const p: P[] = [[15161, 5229], [15157, 5220], [15158, 5211], [15162, 5205], [15170, 5200], [15179, 5199]], z = heightAt(15162, 5212); for (const q of thick(p, 2.6, false)) prism(q, z - 1, z + 7, { wall: Wall.STONE, wc: 0x9a9184, rc: 0x9a9184 }); for (const q of thick(p, 5, false)) prism(q, z + 7, z + 7.8, plain(RED, 0xb8443a)); board(15169, 5221, z + 8.6, "LIMAK LARA", 1.3, 0xd9302f, 0xf4f1ea); flags([[15180, 5209], [15188, 5219]], 6, [0xf4f4f0, 0x2f5f9e, 0xf0c33c, 0xd23b2e]); }
    // the little round guard post at the foot of the ramp
    { const q: P = [15094, 5167], z = heightAt(...q); turn(...q, [[z - 0.5, 3.4], [z + 3, 3.4]], 0x8a3a30); turn(...q, [[z + 3, 4.6], [z + 3.4, 4.6], [z + 4.6, 0.3]], RED); }
    // ---- the two stepped wings, ten and eleven floors at the shoulders, their terraces falling to both ends, the sides folded
    for (const [p0, p1, floors] of [[[15132, 5120], [15174, 5048], 11], [[15185, 5154], [15233, 5078], 10]] as [P, P, number][]) {
      const u = unit(p0, p1), n: P = [-u[1], u[0]], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), at = (t: number, c: number): P => [p0[0] + u[0] * t + n[0] * c, p0[1] + u[1] * t + n[1] * c];
      const side = (e: number) => Array.from({ length: Math.round(len / 4.5) + 1 }, (_, k): P => at((k * len) / Math.round(len / 4.5), e * (k % 2 ? 12.6 : 10))), plan = ccw([...side(-1), ...side(1).reverse()]);
      for (let f = 0; f < floors; f++) {
        const t = Math.max(0, f - 3) / (floors - 4), lo = 17 * t, hi = len - 33 * t, q = slice(slice(plan, u, -1e6, p0[0] * u[0] + p0[1] * u[1] + hi), [-u[0], -u[1]], -1e6, -(p0[0] * u[0] + p0[1] * u[1] + lo));
        prism(q, b + f * F - (f ? 0 : 2.5), b + (f + 1) * F, face);
        prism(offset(q, 0.35), b + (f + 1) * F, b + (f + 1) * F + 0.35, plain(PALE, f < 3 ? ROOF : 0xa9a296));
        // each floor's panes a few centimetres further south than the wall, so that the lit rooms do not stand in columns
        const l = q.map(([x, y]): P => [x, y - ((f * 7) % 5) * 0.1]); rooms([...l, l[0]], b + f * F + 0.35, 1, F);
        if (f > 1 && f < floors - 1) { const e = at(hi - 0.4, 0), deg = (Math.atan2(u[1], u[0]) * 180) / Math.PI; prism(ccw(arc(e, 3.4, deg - 90, deg + 90, 8)), b + f * F + 0.3, b + f * F + 1.3, plain(WHITE)); }
      }
      const top = b + floors * F + 0.35, lo = 17, hi = len - 33;
      solar([at(lo + 1, -8), at(hi - 1, -8), at(hi - 1, 8), at(lo + 1, 8)], top, u, 2.4);
      for (const t of [lo - 1, hi + 1.5]) box(...at(t, 0), u, 4.6, 8, top, top + 2.2, plain(PALE, ROOF));
      box(...at((lo + hi) / 2, 9), u, 9, 3, top, top + 1.6, plain(STONE, ROOF));
      for (const [t, c] of [[len - 18, -5], [len - 8, 5]]) box(...at(t, c), u, 5, 5, b + (t > len - 12 ? 4 : 7) * F + 0.35, b + (t > len - 12 ? 4 : 7) * F + 0.9, plain(PALE, WHITE));
    }
    // the round skylight by the west wing, the glazed sheds at the foot of the east one
    { const q: P = [15132, 5118]; prism(ccw(arc(q, 6, 0, 342, 18)), b - 2, b + 6 * F, face); prism(ccw(arc(q, 5.4, 0, 342, 18)), b + 6 * F, b + 6 * F + 1.4, { roof: Roof.PYRAMID, wc: PALE, rc: 0x8fb0c0 }); }
    for (let k = 0; k < 4; k++) { const q: P = [15224 + k * 3.8, 5092 - k * 6.6]; prism(rect(q, [0.85, 0.53], 13, 6.4), b - 1, b + 7.5 - k * 0.5, { wall: Wall.CURTAIN, roof: Roof.GLASSHOUSE, wc: 0x9fc0cc, rc: k % 2 ? 0xe9eef0 : PALE }); }
    // ---- the courtyard between the wings: the indoor pool's leaning glass sheds, green turfed roofs, the snake of a slide
    { const p = ccw([[15184, 5130], [15198, 5137], [15205, 5108], [15193, 5102], [15186, 5110]]), z = block(p, 6, STONE, 0xd9d2c4); for (const [q, u, l] of [[[15185, 5124], [0.85, 0.52], 13], [[15188, 5115.5], [0.9, 0.43], 11], [[15195, 5108], [0.5, 0.87], 10]] as [P, P, number][]) prism(rect(q, u, l, 4), b, z + 8.4, { wall: Wall.CURTAIN, roof: Roof.GLASSHOUSE, wc: 0x6f98a8, rc: 0xcfe0e4 }); plant(p, z + 6, 5, 3201); }
    for (const p of [[[15150, 5093], [15168, 5102], [15177, 5087], [15159, 5077]], [[15186, 5084], [15206, 5096], [15212, 5088], [15192, 5076]], [[15146, 5121], [15155, 5127], [15166, 5107], [15157, 5102]]] as P[][]) { const q = ccw(p); block(q, 4.4, STONE, 0x4f8a50); prism(offset(q, -0.8), b + 4.4, b + 4.7, plain(0x4f8a50, 0x5f9a55)); }
    { const t: P = [15194, 5097]; block(rect(t, [1, 0], 4, 4), 9, PALE, ROOF, { wall: Wall.CURTAIN }); slide([[15192.5, 5099, 8.6], ...coil([15188.5, 5099.5], 3.6, 0, 2.1, 7.4, 1), [15182, 5107, 0.4]], 0xe4cf9c, 1.8, true); }
    box(15171, 5116, [0.6, -0.8], 4, 4, b - 0.5, b + 1.4, { roof: Roof.PYRAMID, wc: PALE, rc: 0xb9c6cc });
    for (let k = 0; k < 7; k++) shade([15155 + k * 1.9 + (k % 2) * 3, 5102 + k * 3.6], [0.85, -0.5], "bare", WHITE, 3205 + k);
    // ---- the restaurants below the wings: long grey gables, one against another
    for (const [x, y, ux, uy, l, w, h] of [
      [15192, 5055, 0.24, 0.97, 50, 12, 8], [15202, 5056, 1, -0.12, 13, 13, 7], [15181.5, 5036, 0.24, 0.97, 24, 9, 7.4], [15172.5, 5037.5, 0.24, 0.97, 20, 8, 6], [15182, 5070, 0.24, 0.97, 24, 13, 8.6], [15167, 5042, 0.5, -0.87, 15, 8, 5.4], [15160, 5052, 0.5, -0.87, 14, 8, 5], [15185, 5021.5, 0.85, 0.53, 18, 7, 4.4],
    ]) { const p = rect([x, y], unit([0, 0], [ux, uy]), l, w), z = block(p, h, 0xd5cdbd, DARK, { wall: Wall.GLASS }); prism(offset(p, 0.9), z + h, z + h + 0.3, { roof: Roof.HIP, slope: 0.42, wc: DARK, rc: ROOF }); box(x, y, unit([0, 0], [ux, uy]), l * 0.5, 0.7, z + h + Math.min(l, w) * 0.21, z + h + Math.min(l, w) * 0.21 + 0.5, plain(0x57514a)); }
    for (let k = 0; k < 5; k++) box(15184 + k * 0.9, 5064 - k * 3.4, [0.97, -0.24], 6, 2.4, b + 10.6, b + 10.9, plain(0x7d98a8, 0x9fb8c4));
    // ---- the pavilions on green steel legs standing in the pool: two timber decks and a slatted gable on each
    for (const [i, q] of STILTS.entries()) {
      const z = heightAt(...q), u: P = i < 5 ? [0.97, -0.24] : [0.85, 0.53], n: P = [-u[1], u[0]], at = (a: number, c: number): P => [q[0] + u[0] * a + n[0] * c, q[1] + u[1] * a + n[1] * c];
      for (const a of [-4.6, 4.6]) for (const c of [-4, 4]) rod(at(a, c), z - 0.5, at(a, c), z + 10.2, 0.3, TEAL);
      for (const h of [3.6, 6.8]) { prism(rect(q, u, 9.6, 8.4), z + h, z + h + 0.45, plain(TEAL, 0xb98a5c)); for (const c of [-4.2, 4.2]) box(...at(0, c), u, 9.6, 0.16, z + h + 0.45, z + h + 1.4, plain(TIMBER, TIMBER, { airy: true })); }
      // the gable: rafters of grey slats either side of a teal ridge
      for (const a of [-4.6, 4.6]) { rod(at(a, -4.4), z + 10.2, at(a, 0), z + 12, 0.18, TEAL); rod(at(a, 0), z + 12, at(a, 4.4), z + 10.2, 0.18, TEAL); }
      for (let c = -4; c <= 4; c += 1) box(...at(0, c), u, 9.6, 0.7, z + 12 - Math.abs(c) * 0.44, z + 12.2 - Math.abs(c) * 0.44, plain(0x6f685e, c ? 0x8b847a : 0x57514a, { airy: true }));
    }
    { const z = heightAt(15215, 5054); for (const q of thick([[15196, 5050], [15207, 5052], [15222, 5061]], 2, false)) prism(q, z + 3.6, z + 3.9, plain(TIMBER, 0xa8784f)); }
    // the two storeys of timber galleries on green posts along the restaurants' water side
    for (const l of [[[15201, 5075], [15191.5, 5034]], [[15166, 5028], [15188, 5023]], [[15199, 5047], [15214, 5045]]] as P[][]) {
      const z = heightAt(...l[0]);
      for (const q of thick(l, 3, false)) for (const h of [3.6, 7]) prism(q, z + h, z + h + 0.35, plain(TEAL, 0xb98a5c));
      walk(l, 4, 0.5, (x, y, dx, dy) => { const q: P = [x - dy * 1.4, y + dx * 1.4]; rod(q, z - 0.5, q, z + 8.4, 0.22, TEAL); for (const h of [4.6, 8]) box(...q, [dx, dy], 4, 0.14, z + h, z + h + 0.14, plain(TIMBER, TIMBER, { airy: true })); });
    }
    // ---- the shops and changing rooms by the tennis court, the tea house
    for (const [x, y, l, w] of [[15208.5, 5007, 27, 6.4], [15181.5, 5017, 9, 6]]) { const u: P = x > 15200 ? [0.55, -0.835] : [0.85, 0.53], p = rect([x, y], u, l, w), z = block(p, 3.6, 0xd5cdbd, DARK); prism(offset(p, 0.7), z + 3.6, z + 3.9, { roof: Roof.HIP, slope: 0.45, wc: DARK, rc: ROOF }); }
    { const p = ccw([[15209, 5022], [15220, 5029], [15229, 5016], [15218, 5008]]), z = block(p, 4, TIMBER, DARK, { wall: Wall.GLASS }); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) prism(rect([15215 + i * 5.6 + j * 4.2, 5016.5 + i * 3.6 - j * 6], [0.85, 0.53], 6.4, 6.4), z + 4, z + 4.3, { roof: Roof.HIP, slope: 0.6, wc: DARK, rc: ROOF }); }
    // ---- the yin-yang pool: its dark half, the two eyes, lifeguard's tower
    { const z = heightAt(15272, 4960); prism(ccw(YANG), z - 0.5, z + 0.03, plain(DEEP, DEEP)); turn(15267, 4977.5, [[z, 2.5], [z + 0.08, 2.5]], DEEP); turn(15276, 4953, [[z, 2.8], [z + 0.12, 2.8]], 0x7fd6e0); }
    { const q: P = [15248, 4997], z = heightAt(...q); block(rect(q, [0.85, 0.53], 3.4, 3.4), 4.4, 0x5f594f, DARK); prism(rect(q, [0.85, 0.53], 5, 5), z + 4.6, z + 5, { roof: Roof.HIP, slope: 0.7, wc: DARK, rc: DARK }); }
    // the fans of grey canvas, clipped balls of green about them and round the walk
    for (const [x, y, open] of FANS) {
      const z = heightAt(x, y), p = ccw([[x, y], ...arc([x, y], 6.4, open - 80, open + 80, 8)]);
      rod([x, y], z, [x, y], z + 4.6, 0.16, 0xd9dcdb);
      prism(p, z + 3, z + 3.3, { roof: Roof.FAN, wc: 0x9aa0a4, rc: 0xbfc3c6, airy: true });
      for (const q of arc([x, y], 6.4, open - 80, open + 80, 4)) rod(q, z, q, z + 3, 0.09, 0xd9dcdb);
      for (const q of arc([x, y], 8.2, open + 100, open + 260, 5)) bush(...q, 1.2, Math.round(q[0]));
    }
    for (let a = 0; a < 360; a += 7) { const q: P = [15271 + Math.cos((a * Math.PI) / 180) * 37, 4966 + Math.sin((a * Math.PI) / 180) * 37]; if (on(q) && s.classAt(...q) === C.KORDON && !FANS.some(f => Math.hypot(f[0] - q[0], f[1] - q[1]) < 9)) bush(...q, 1.3, 3300 + a); }
    for (const q of [[15249.5, 4934], [15243.5, 4941.5]] as P[]) { const z = heightAt(...q); rod(q, z, q, z + 3.4, 0.2, TIMBER); turn(...q, [[z + 2.8, 4.4], [z + 3.3, 4.2], [z + 5.8, 0.2]], 0xc4553a); turn(...q, [[z, 1.3], [z + 1.1, 1.3]], TIMBER); }
    // ---- the river: its deep blue lane, bridges, cabins on stilted boards
    { const z = heightAt(15280, 4924); for (const q of thick([[15231, 4941], [15244, 4929], [15258, 4929.5], [15272, 4924], [15284, 4918], [15297, 4920], [15307, 4928], [15313, 4940], [15312, 4955]], 3.6, false)) prism(q, z - 0.6, z + 0.05, plain(0x2c5e9e, 0x3470b4)); }
    for (const [a, c] of [[[15219, 4965], [15233, 4971]], [[15226, 4955], [15240, 4961]], [[15233, 4945], [15246, 4953]], [[15219, 5002], [15244, 4989]], [[15317, 4944], [15334, 4922]], [[15311, 4921], [15320, 4912]], [[15229, 5066], [15244, 5062]]] as [P, P][]) footbridge(a, c, 2.6, 0.5, TIMBER, 0x6d4a32);
    for (const q of [[15227, 4963], [15233, 4954], [15240, 4946]] as P[]) { const z = heightAt(...q); box(...q, [0.55, -0.835], 6, 6, z - 0.3, z + 0.5, plain(TIMBER, 0xa8784f)); cabin(q, [0.55, -0.835], 4, DARK); }
    for (const q of [[15288, 4915.5], [15295.5, 4916.5], [15302, 4919], [15308, 4923]] as P[]) { const z = heightAt(...q); box(...q, [0.85, 0.53], 4, 4, z - 0.3, z + 0.4, plain(TIMBER, 0xa8784f)); cabin(q, [0.85, 0.53], 3.2, WHITE); }
    // ---- the flumes round their green tower: rainbow, orange and white, green, over the splash pool
    {
      const t: P = [15276, 5052], z = heightAt(...t);
      for (const e of [-2.6, 2.6]) for (const f of [-2.6, 2.6]) rod([t[0] + e, t[1] + f], z, [t[0] + e, t[1] + f], z + 12.4, 0.2, 0x3f9a5a);
      for (const h of [4, 8, 11]) prism(ccw(arc(t, 3.8, 0, 300, 6)), z + h, z + h + 0.35, plain(0x3f9a5a, 0xb9bec1));
      turn(...t, [[z + 13.4, 5], [z + 13.8, 4.8], [z + 15.4, 0.3]], 0x2f8a5a); for (const a of [0.5, 2.6, 4.7]) rod([t[0] + Math.cos(a) * 3.4, t[1] + Math.sin(a) * 3.4], z + 11, [t[0] + Math.cos(a) * 3.4, t[1] + Math.sin(a) * 3.4], z + 13.6, 0.12, PALE);
      /** A flume in bands of colour. */
      const bands = (p: [number, number, number][], colours: number[]) => { for (let i = 0; i + 1 < p.length; i += 4) slide(p.slice(i, i + 5), colours[(i / 4) % colours.length], 1.5); };
      bands([[15277, 5054, 11.4], ...coil([15273, 5066.5], 4.2, -80, 1.2, 10.4, 7), ...coil([15277.5, 5061], 3.8, 150, -1.1, 6.6, 3), [15270, 5060, 0.5]], [0xf4f1ea, 0xe8822c]);
      bands([[15278, 5052, 11.4], ...coil([15284.5, 5056], 4.2, 210, -1.3, 10, 5.6), ...coil([15285, 5047], 3.8, 90, -1.1, 5, 1.6), [15273, 5040, 0.4]], [0xd9382f, 0xf0c33c, 0x2f6fc0, 0x3f9a4f]);
      slide([[15274, 5051, 11.4], ...coil([15267.5, 5048], 3.6, 20, 1.3, 10, 5), ...coil([15276, 5042], 3.6, 150, -1.2, 4.6, 1.2), [15266, 5040, 0.4]], 0x3f9a4f, 1.5, true);
      slide([[15277, 5050, 8], [15272, 5046, 4], [15264, 5052, 0.4]], 0x2f9a6a, 1.6, true);
    }
    // the pirates' tree house in the pentagon pool, its little chutes, the red slides of the long pool
    { for (const [q, s0, h] of [[[15276.5, 5025], 4.6, 3.4], [[15280.5, 5022], 3.4, 2.4], [[15277, 5020], 2.8, 1.8]] as [P, number, number][]) { block(rect(q, [0.8, 0.6], s0, s0), h, 0x9a6a3e, 0xb98a5c, { wall: Wall.PLAIN }, 0.2); canopy(rect(q, [0.8, 0.6], s0, s0), h + 2.2, 0x8a5a34, { roof: Roof.HIP, slope: 0.6 }, 0x7a5a3c); } slide([[15275, 5026, 3.4], [15272, 5027, 1.8], [15270, 5025, 0.3]], 0xf0c33c, 1.1); slide([[15281, 5022, 2.4], [15283.5, 5024, 1.2], [15284, 5027, 0.3]], 0x2f8fd0, 1.1); slide([[15277, 5020, 1.8], [15275, 5017, 0.3]], 0xd9382f, 1.4); palm([15279.5, 5027], 5); }
    slide([[15297.5, 5030, 1.8], [15297, 5024, 1.4], [15300, 5019, 0.3]], 0xd9382f, 1.6); slide([[15303.5, 5013, 1.8], [15305, 5006, 1.2], [15309, 4999, 0.3]], 0xd9382f, 1.6);
    for (const q of [[15296, 5036], [15302, 5008], [15310, 4996]] as P[]) { const z = heightAt(...q); rod(q, z, q, z + 2, 0.14, PALE); turn(...q, [[z + 2, 1.3], [z + 2.5, 0.2]], 0x2f9ac0); }
    // ---- the children's club: a row of grey gabled bays, the chequered pergola behind, bright posts
    for (let k = 0; k < 9; k++) { const q: P = [15304 + k * 3.15, 5029.5 - k * 4.75], z = block(rect(q, [0.55, -0.835], 5.4, 10), 3.6, PALE, ROOF, { wall: Wall.GLASS }); prism(rect(q, [0.55, -0.835], 5.2, 11), z + 3.6, z + 3.9, { roof: Roof.HIP, slope: 0.4, wc: 0x7a736a, rc: k % 2 ? 0x8b847a : 0x948d83 }); box(q[0] - 4.8, q[1] - 3.2, [0.55, -0.835], 1.2, 0.5, z, z + 3.4, plain([0xd9382f, 0xf0c33c, 0x2f6fc0][k % 3])); }
    { const z = heightAt(15330, 5000) + 3.2; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) box(15321.5 + i * 2.05 + j * 3, 5013 - i * 3.15 + j * 2, [0.55, -0.835], 3.6, 3.4, z, z + 0.25, plain((i + j) % 2 ? RED : PALE, (i + j) % 2 ? 0xc9604a : WHITE, { airy: true }));
      for (let i = 0; i <= 8; i += 2) for (const j of [0, 1]) { const q: P = [15320 + i * 2.05 + j * 6, 5015 - i * 3.15 + j * 4]; rod(q, heightAt(...q), q, z, 0.14, PALE); } }
    // ---- Yin Yang Square: the big gabled hall, the open theatre's benches, the disco under its grid, the snack restaurant
    { const p = ccw([[15314, 4975], [15321, 4964], [15343, 4978], [15346, 4983], [15341, 4993]]), z = block(p, 6.4, 0xd5cdbd, DARK, { wall: Wall.GLASS }); for (const [q, l, w] of [[[15327, 4977], 20, 11], [[15339, 4984], 13, 10]] as [P, number, number][]) prism(rect(q, [0.85, 0.53], l, w), z + 6.4, z + 6.7, { roof: Roof.HIP, slope: 0.45, wc: DARK, rc: ROOF }); }
    seats([15345.5, 4968], 6, 17, 150, 275, 6, 0xd9d2c4, 0.45); { const z = heightAt(15345, 4968); prism(ccw(arc([15346, 4968.5], 6, -40, 140, 10)), z - 0.5, z + 1, plain(0x4a4e56, 0x6a6460)); canopy(rect([15349.5, 4971], [0.53, -0.848], 11, 4), 5.4, ROOF); }
    { const p = ccw([[15331, 4951], [15355, 4967], [15363, 4955], [15338, 4939]]), z = block(p, 5.4, PALE, 0x9a958c, { wall: Wall.PLAIN }); for (let t = 0; t <= 24; t += 2.4) box(15336 + t * 0.83, 4945.5 + t * 0.55, [0.55, -0.835], 13, 0.3, z + 5.4, z + 5.8, plain(0x6d6862)); }
    for (const [q, l, w] of [[[15358, 4934], 17, 12], [[15345.5, 4931], 15, 9]] as [P, number, number][]) { const u: P = [0.82, 0.57], n: P = [-u[1], u[0]]; for (let i = -l / 2 + 1.5; i < l / 2; i += 3) for (let j = -w / 2 + 1.5; j < w / 2; j += 3) box(q[0] + u[0] * i + n[0] * j, q[1] + u[1] * i + n[1] * j, u, 3, 3, heightAt(...q) + 3.2, heightAt(...q) + 3.45, plain(PALE, (Math.round(i / 3) + Math.round(j / 3)) & 1 ? 0xbc6e5e : 0xece6da)); for (const c of rect(q, u, l, w)) rod(c, heightAt(...c), c, heightAt(...q) + 3.2, 0.13, PALE); }
    block(ccw([[15363, 4958], [15367, 4952], [15371, 4955], [15367, 4961]]), 3, PALE, ROOF); block(ccw([[15345, 4938], [15352, 4942], [15356, 4937], [15349, 4933]]), 3.4, STONE, DARK, { roof: Roof.HIP, slope: 0.4 });
    // ---- the Turkish restaurant under its red and white chequers, the grey roofs beside it
    { const z = heightAt(15265, 4908) + 3.4; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) box(15254.5 + i * 2.35 + j * 3.15, 4912 + i * 2.95 - j * 4.6, [0.6, 0.8], 3.9, 5.6, z, z + 0.25, plain(PALE, (i + j) % 2 ? 0xc47a66 : 0xece6da));
      for (const q of [[15254.5, 4911.5], [15264, 4898], [15277, 4915.5], [15261, 4920], [15270.5, 4906]] as P[]) rod(q, heightAt(...q), q, z, 0.14, PALE); }
    { const p = rect([15248, 4908], [0.6, 0.8], 15, 8), z = block(p, 4, 0xd5cdbd, DARK); prism(offset(p, 0.6), z + 4, z + 4.3, { roof: Roof.HIP, slope: 0.4, wc: DARK, rc: ROOF }); }
    // ---- the curved grey shelters between the lagoon and the sand
    for (const p of [[[15301, 4888], [15300, 4893], [15308, 4897], [15314, 4901], [15317, 4897], [15310, 4891]], [[15321, 4901], [15316, 4904], [15321, 4912], [15324, 4918], [15329, 4917], [15326, 4908]], [[15279, 4885], [15279, 4891], [15288, 4892], [15295, 4891], [15296, 4886], [15288, 4885]]] as P[][]) { canopy(ccw(p), 3.2, 0x8d939a); const q = offset(ccw(p), -1); slats([q[0], q[1], q[2], q[q.length - 1]], 3.6, 0xb9bec1, 1.2); }
    for (const q of [[15291, 4919.5], [15306, 4929]] as P[]) parasol(q, WHITE);
    // ---- the beach: awnings of rust-red canvas, dark cabins towards the water, the kiosk, the sports' tent
    for (const [x, y, l] of [[15303, 4881.5, 14], [15317, 4889, 9], [15327, 4893, 8], [15365, 4912, 10]]) canopy(rect([x, y], [0.848, 0.53], l, 4), 2.8, 0xc4684a, { roof: Roof.HIP, slope: 0.3 });
    canopy(rect([15295, 4872], [0.848, 0.53], 5.4, 4.6), 2.8, 0xc4684a, { roof: Roof.HIP, slope: 0.4 });
    for (const q of [[15299, 4856.5], [15307, 4850], [15290, 4849], [15297.5, 4844], [15290, 4838]] as P[]) cabin(q, [0.53, -0.848], 4.4, 0x6f5a46);
    { const p = ccw([[15337, 4904], [15343, 4914], [15354, 4914], [15356, 4911], [15339, 4901]]), z = block(p, 3.6, PALE, 0xd9cdb8); for (let k = 0; k < 5; k++) table([15340 + k * 3, 4906 + k * 1.9], WHITE, k); box(15346.5, 4905.5, [0.848, 0.53], 20, 1.6, z + 3.6, z + 4, plain(0xb8584a)); }
    canopy(rect([15384, 4919], [0.53, -0.848], 13, 6), 3, 0xc9cfd4, { roof: Roof.VAULT, slope: 0.35 }); block(rect([15263, 4868], [0.848, 0.53], 6, 5), 2.8, STONE, DARK);
    for (const [x, y, c] of [[15389, 4894, 0xf0c33c], [15393, 4897, 0xd9482f], [15384, 4890, 0x2f8f9a]]) box(x, y, [0.53, -0.848], 3.4, 1.2, heightAt(x, y), heightAt(x, y) + 0.6, plain(c, WHITE));
    // frames of thin poles over the rows of loungers
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [15295 + i * 9 + j * 6, 4869 + i * 5.6 - j * 8]; if (on(q) && inside(ZONES.limak, ...q)) { const z = heightAt(...q), a: P = [q[0] - 3.4, q[1] - 2.1], c: P = [q[0] + 3.4, q[1] + 2.1]; rod(a, z, a, z + 2.4, 0.07, PALE); rod(c, z, c, z + 2.4, 0.07, PALE); rod(a, z + 2.4, c, z + 2.4, 0.06, PALE); } }
    // ---- the pier: white parasols and loungers on its square deck, the little white kiosk on the gangway
    { const q: P = [15372, 4838.5], z = 0.9; turn(...q, [[z, 1.3], [z + 2.4, 1.3], [z + 3.2, 0.2]], WHITE); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q: P = [15376.5 + i * 3.8 + j * 3.1 - i * 0.2, 4826 + i * 2.7 - j * 4.3]; if ((i + j) % 5 !== 4) shade(q, [0.53, -0.848], "round", WHITE, 3400 + i * 4 + j); }
    // the steps into the sea at the deck's side
    for (let k = 0; k < 3; k++) box(15401.5 + k * 0.8, 4820 - k * 0.3, [0.848, 0.53], 1, 3, 0.2, 0.9 - k * 0.3, plain(0x9a6a48, 0xb98a5c));
    // ---- the gardens: clipped balls in lines, stones, the children's playground, the name in white letters by the water
    for (const l of [[[15245, 5058], [15250, 5040], [15257, 5022]], [[15241, 4960], [15250, 4948], [15262, 4936]], [[15297, 4987], [15308, 4971], [15314, 4958]], [[15284, 5068], [15303, 5042], [15318, 5016]]] as P[][]) walk(l, 3.4, 1.7, (x, y) => bush(x, y, 1.1, Math.round(x + y * 3)));
    for (let k = 0; k < 14; k++) boulder(15236 + hash(k, 3410) * 10, 4945 + hash(k, 3411) * 14, 0.6 + hash(k, 3412) * 0.6, 3413 + k, [0xc9b394, 0xb9a284, 0xd9c9a8]);
    board(15284.5, 4925.5, heightAt(15284, 4925) + 1.6, "LIMAK LARA", 1.5, 0xf8f8f6, 0x2f5f9e);
    playground([15328, 5022], 5, 3420); for (const q of [[15228, 5090], [15240, 5092], [15250, 5094]] as P[]) if (on(q)) cabin(q, [0.85, 0.53], 4, PALE, false);
    // ---- people
    crowd(ccw([[15248, 4978], [15262, 4945], [15256, 4940], [15243, 4970]]), 10, 3430); crowd(ccw([[15282, 4988], [15296, 4958], [15302, 4964], [15290, 4990]]), 10, 3431); crowd(ccw([[15244, 5030], [15256, 5004], [15262, 5012], [15250, 5036]]), 10, 3432); crowd(ccw([[15284, 5042], [15292, 5010], [15300, 4996], [15296, 5030]]), 10, 3433);
    crowd(ccw([[15285, 4858], [15320, 4880], [15345, 4860], [15310, 4838]]), 18, 3434); crowd(ccw([[15150, 5196], [15185, 5225], [15195, 5205], [15170, 5190]]), 6, 3435);
  },
};
