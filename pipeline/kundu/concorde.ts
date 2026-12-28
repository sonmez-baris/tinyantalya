// Concorde De Luxe Resort, Lara: the white aeroplane of a hotel, its nose to the sea, tail fins at both wing ends, in a wooded garden with a
// long pool crossed by a dark band, a lagoon with palm islands, slides, the theatre and children's village, and striped awnings on the beach.
// Read off satellite images; looks from the hotel's and HolidayCheck's aerial photographs of 2023 to 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f5f0, ROOF = 0xf7f6f1, GLASS = 0x3f5c74, GREEN = 0x23806a, THATCH = 0x8a6b4a;
const ALONG: P = [0.848, 0.53], SEAWARD: P = [0.53, -0.848];
/** The fuselage and its two swept wings, as they stand on the ground. */
const PLANE: P[] = ccw([[15056, 5095], [15052, 5092], [15046, 5093], [15033, 5093], [15021, 5091], [15015, 5088], [15021, 5067], [15030, 5070], [15040, 5071], [15050, 5069], [15056, 5067], [15063, 5061], [15070, 5052], [15091, 5021], [15097, 5015], [15103, 5011], [15109, 5007], [15116, 5005], [15116, 5012], [15113, 5026], [15110, 5033], [15093, 5061], [15087, 5070], [15083, 5079], [15081, 5087], [15082, 5095], [15086, 5105], [15091, 5113], [15094, 5116], [15077, 5130], [15069, 5120], [15063, 5109], [15059, 5097]]);
/** The wing ends where the fins stand: the middle of the end, and the way back along the wing. */
const ENDS: [P, P][] = [[[15018, 5077.5], [0.96, 0.27]], [[15085.5, 5123], [-0.64, -0.77]]];
const POOL: P[] = [[15099, 4940], [15085, 4943], [15083, 4950], [15089, 4951], [15087, 4965], [15091, 4970], [15096, 4972], [15101, 4971], [15104, 4965], [15105, 4953], [15111, 4953], [15111, 4946], [15130, 4946], [15130, 4938], [15111, 4935], [15113, 4927], [15110, 4926], [15111, 4911], [15107, 4907], [15101, 4904], [15094, 4907], [15092, 4910], [15092, 4923], [15087, 4923], [15085, 4929], [15085, 4943]];
/** The lagoon with its palm islands, and the little clover of pools below it. */
const LAGOON: P[] = [[15067, 5003], [15074, 5004], [15079, 5000], [15086, 4993], [15090, 4987], [15087, 4983], [15080, 4981], [15072, 4983], [15072, 4976], [15069, 4979], [15064, 4979], [15059, 4973], [15055, 4975], [15056, 4983], [15056, 4991], [15060, 4995], [15059, 4998], [15063, 4998]];
const CLOVER = curve([[15057, 4970], [15056, 4965], [15060, 4962], [15058, 4959], [15054, 4964], [15049, 4959], [15046, 4963], [15050, 4965], [15051, 4969], [15047, 4969], [15047, 4973], [15051, 4971], [15055, 4975]], 3);
const ISLANDS: P[] = [[15061, 4986], [15067, 4987], [15074, 4988], [15081, 4989]];
const SLIDEPOOL: P[] = [[15133, 5027], [15141, 5030], [15146, 5024], [15155, 5023], [15151, 5016], [15150, 5008], [15147, 5007], [15141, 5013], [15134, 5019]];
/** Open grass, where no tree stands: the pitch, and the lawn of clipped balls east of the body. */
const OPEN: P[][] = [[[14978, 4984], [15005, 4956], [15029, 4980], [15000, 5006]], [[15090, 5042], [15092, 5095], [15101, 5100], [15124, 5060], [15118, 5030]], [[15112, 4832], [15131, 4830], [15134, 4864], [15116, 4868]], [[15140, 4855], [15155, 4850], [15156, 4878], [15144, 4884]], [[15092, 4878], [15106, 4874], [15108, 4895], [15094, 4897]]];
/** Where the paths of the garden go. */
const PATHS: P[][] = [
  [[15080, 5034], [15077, 5029], [15081, 5021], [15092, 5004], [15101, 4990], [15111, 4977], [15128, 4975], [15146, 4977], [15172, 4979], [15184, 4986]], [[15147, 4964], [15146, 4983], [15149, 4990], [15156, 4994]], [[15157, 4875], [15147, 4964]], [[15157, 4875], [15169, 4887], [15178, 4889], [15178, 4911], [15175, 4921]],
  [[15178, 4889], [15193, 4885]], [[15188, 4907], [15175, 4921], [15198, 4927]], [[15215, 4907], [15208, 4862], [15191, 4857], [15182, 4855], [15173, 4844], [15160, 4841], [15158, 4862], [15157, 4875]], [[15160, 4841], [15149, 4849], [15135, 4868], [15126, 4902], [15124, 4909]],
  [[15135, 4868], [15109, 4871], [15089, 4880], [15088, 4899], [15083, 4929], [15081, 4956], [15087, 4969], [15097, 4974], [15111, 4977]], [[15089, 4880], [15065, 4900], [15051, 4920], [15042, 4942], [15037, 4965], [15042, 4993], [15054, 5011], [15070, 5019], [15081, 5021]],
  [[15042, 4942], [15069, 4945], [15081, 4946]], [[15050, 4922], [15064, 4926], [15083, 4929]], [[15060, 4906], [15064, 4926]], [[15089, 4880], [15070, 4871], [15048, 4895], [15021, 4926], [15010, 4940]],
  [[15089, 4880], [15109, 4848], [15096, 4840]], [[15108, 4848], [15131, 4815], [15147, 4831], [15157, 4840]], [[15173, 4818], [15159, 4841]], [[15183, 4986], [15193, 4983], [15215, 4945], [15226, 4927], [15231, 4914], [15241, 4888], [15226, 4881], [15214, 4865], [15220, 4856], [15231, 4847], [15242, 4834]],
];

export const concorde: Resort = {
  name: "Concorde", zone: ZONES.concorde,
  decks: [{ p: ccw([[15076, 4902], [15135, 4902], [15135, 4976], [15076, 4976]]) }, { p: ccw([[15045, 4955], [15092, 4955], [15092, 5006], [15045, 5006]]) }],
  pools: [
    { p: POOL, rim: 1 }, { p: LAGOON, c: C.AZURE, rim: 0.9 }, { p: CLOVER, c: C.AZURE }, { p: SLIDEPOOL, rim: 1 }, { p: arc([15171, 4999], 3, 0, 340, 14), c: C.AZURE },
    { p: rect([15036, 5029], [0.9, -0.44], 9, 5.5), rim: 0.5 }, { p: rect([15209, 4900], [1, 0.1], 11, 9), c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [15085, 4855], u: [0.57, -0.82], l: 32, w: 17, round: C.PITCH, inner: C.CLAY }, { kind: "tennis", at: [15108, 4824.5], u: [0.57, -0.82], l: 32, w: 17, round: C.ROSE, inner: C.SIGNAL },
    { kind: "football", at: [15003, 4981], u: [0.7, -0.714], l: 44, w: 33, round: C.LAWN }, { kind: "volley", at: [15262, 4839], u: ALONG, l: 20, w: 12 },
  ],
  lots: [{ l: [[14992, 5092], [15030, 5121]] }, { l: [[15029, 5107], [15056, 5128]] }, { l: [[15027, 5099], [15052, 5112]], full: 0.6 }, { l: [[14933, 5045], [14953, 5060]], full: 0.7 }, { l: [[14942, 5033], [14962, 5048]], full: 0.6 }, { l: [[14976, 5074], [14996, 5085]], full: 0.5 }],
  edges: [
    { l: [[14916, 5041], [14956, 5072]], kind: "wall", h: 1.6, c: 0xece7da, cap: 0xf6f3ea }, { l: [[14974, 5086], [15072, 5163]], kind: "wall", h: 1.6, c: 0xece7da, cap: 0xf6f3ea }, { l: [[14916, 5039], [14954, 5069]], kind: "hedge", h: 1.8, w: 1.4 }, { l: [[14976, 5085], [15071, 5159]], kind: "hedge", h: 1.8, w: 1.4 },
    { l: [[15074, 5163], [15129, 5077], [15163, 5025], [15197, 4972], [15256, 4880]], kind: "wall", h: 2, c: 0xd9d3c6 }, { l: [[15072, 5161], [15127, 5075], [15161, 5023], [15195, 4970], [15254, 4879]], kind: "hedge", h: 2.6, w: 2 },
    { l: [[14950, 4989], [15031, 4911], [15065, 4870], [15111, 4794]], kind: "fence", h: 1.8 }, { l: [[14953, 4989], [15033, 4912], [15067, 4871], [15113, 4796]], kind: "hedge", h: 2.6, w: 2.4 },
    { l: [[15114, 4795], [15163, 4824]], kind: "hedge", h: 1.6, w: 2 }, { l: [[15172, 4828], [15256, 4877]], kind: "hedge", h: 1.6, w: 2 },
    { l: [[15074, 4862], [15098, 4828]], kind: "hedge", h: 1.4, w: 1.2 }, { l: [[15093, 4868], [15125, 4820], [15118, 4808]], kind: "hedge", h: 1.6, w: 1.6 },
    { l: [[15027, 5064], [15044, 5063], [15054, 5057], [15062, 5046], [15066, 5039]], kind: "glass", h: 6, c: 0x9fb8c4, cap: WHITE },
  ],
  rows: [
    { l: [[15087, 4970], [15084, 4953], [15081, 4947]], side: -1, c: 0xf8f6f0 }, { l: [[15083, 4933], [15086, 4912], [15090, 4906]], side: -1 }, { l: [[15093, 4903], [15101, 4899], [15111, 4903], [15115, 4910]], side: -1 },
    { l: [[15117, 4912], [15116, 4932]], side: -1, rows: 2 }, { l: [[15130, 4949], [15114, 4950], [15110, 4956]], side: -1, rows: 2 }, { l: [[15109, 4969], [15102, 4975], [15092, 4975]], side: 1 },
    { l: [[15052, 4975], [15052, 4994], [15058, 5001]], side: 1 }, { l: [[15090, 4981], [15093, 4990], [15083, 5001]], side: -1 }, { l: [[15131, 5018], [15146, 5002]], side: -1, step: 3 }, { l: [[15153, 5004], [15158, 5019]], side: -1, step: 3 },
  ],
  fields: [
    { p: [[15193, 4787], [15236, 4813], [15232, 4822], [15214, 4812], [15204, 4802], [15195, 4796]], u: ALONG, dx: 3.7, dy: 4.2, kind: "thatch", c: 0x8d8478 },
    { p: [[15146, 4796], [15170, 4809], [15180, 4793], [15166, 4786], [15158, 4791]], u: ALONG, dx: 4, dy: 4, c: 0xf8f6f0 },
  ],
  piers: [{ p: [[15173.5, 4804], [15177.5, 4806.5], [15224.5, 4730.5], [15220.5, 4728]], rail: true }, { p: [[15206, 4722], [15228, 4735], [15238, 4719], [15216, 4706]], rail: true }],
  lamps: [PATHS[0], PATHS[8], PATHS[9], [[14962, 5070], [14995, 5073], [15030, 5084], [15048, 5100]], [[15112, 5118], [15131, 5070], [15170, 5012]]],
  palmRows: [[[15078, 4901], [15078, 4925]], [[15079, 4950], [15080, 4975]], [[15122, 4955], [15124, 4975]], [[15121, 4900], [15121, 4932]], [[15131, 4935], [15131, 4902]], [[14975, 5070], [15000, 5074]], [[15098, 4976], [15130, 4977]]],
  palms: [[15088, 4957], [15107, 4958], [15114, 4950], [15115, 4921], [15087, 4916], [15084, 4938], [15121, 4948], [15127, 4951], [15056, 5002], [15046, 4990], [15124, 5023], [15040, 5075], [15008, 5050], [15000, 5046]],
  tree: (x, y, r, k) => (OPEN.some(p => inside(p, x, y)) || (y < 4895 && y > 4800 && x > 15075 && hash(Math.round(x), Math.round(y)) < 0.28) ? null : y > 5070 && x < 15000 ? (k < 0.6 ? "cypress" : "palm") : x > 15040 && x < 15140 && y > 4895 && y < 5005 ? (r < 3 || k < 0.6 ? "palm" : "leaf") : x < 15040 && y < 5000 ? (k < 0.7 ? "pine" : "leaf") : y < 4880 ? (k < 0.3 ? "palm" : k < 0.55 ? "pine" : "leaf") : k < 0.16 && r < 3 ? "palm" : k < 0.45 ? "pine" : k < 0.9 ? "leaf" : "citrus"),

  ground({ paint, way, ring }) {
    // the gardens between the walls, the front yard with its car park, the climbing drive and the service lane
    paint(ccw([[14952, 4988], [15031, 4911], [15065, 4870], [15113, 4796], [15256, 4879], [15197, 4972], [15130, 5076], [15095, 5040], [15040, 5080], [14975, 5050]]), C.LAWN);
    paint(ccw(OPEN[1]), C.LAWN);
    paint(ccw([[14916, 5043], [14958, 5074], [14966, 5068], [14980, 5064], [14977, 5046], [14945, 5024], [14926, 5043]]), C.PARKING);
    paint(ccw([[14958, 5074], [15072, 5162], [15098, 5132], [15090, 5096], [15060, 5094], [15015, 5089], [15010, 5076], [14980, 5064]]), C.TARMAC);
    way([[14958, 5066], [14975, 5069], [14995, 5073], [15014, 5078], [15030, 5085], [15046, 5097], [15064, 5101]], 7, C.CONCRETE); way([[15087, 5124], [15089, 5134], [15080, 5146], [15070, 5148], [15056, 5138]], 6, C.CONCRETE);
    way([[15098, 5137], [15112, 5116], [15122, 5094], [15132, 5068], [15146, 5046], [15158, 5030], [15170, 5012], [15186, 4990]], 6, C.CONCRETE);
    paint(ccw(arc([15062, 5094], 15, 40, 230, 20)), C.PLAZA);
    // the garden's paths, the red running track round the pitch
    for (const l of PATHS) way(l, 2.4, C.KORDON);
    for (const l of [[[14946, 5024], [14955, 5003], [14977, 4987], [14997, 4965], [15010, 4940], [15042, 4942]], [[15038, 4979], [15014, 5005], [14994, 5032], [14976, 5046]]] as P[][]) way(l, 2.4, C.ROSE);
    // the pool terrace: boards of red-brown wood on the sea side, pale stone by the bar; the dark band across the water
    paint(ccw([[15080, 4900], [15096, 4895], [15116, 4899], [15133, 4908], [15134, 4952], [15124, 4976], [15098, 4979], [15080, 4973], [15079, 4944], [15079, 4920]]), C.TERRACE);
    paint(ccw([[15058, 4926], [15083, 4927], [15086, 4944], [15083, 4975], [15074, 4979], [15060, 4972]]), C.PLAZA);
    // the decks round the lagoon and the slide pool, the yard before the theatre, the children's village
    paint(curve([[15052, 4974], [15051, 4992], [15060, 5006], [15074, 5008], [15088, 4998], [15095, 4987], [15085, 4978], [15068, 4974]], 4), C.TERRACE);
    paint(ccw([[15129, 5020], [15141, 5034], [15157, 5028], [15165, 5012], [15164, 4996], [15152, 4991], [15141, 5004]]), C.TERRACE);
    paint(ccw([[15170, 4926], [15188, 4930], [15190, 4964], [15172, 4968]]), C.KORDON);
    paint(ccw([[15186, 4884], [15206, 4880], [15236, 4884], [15232, 4904], [15214, 4912], [15214, 4930], [15189, 4927]]), C.PAVE); paint(curve([[15215, 4914], [15225, 4920], [15228, 4908], [15220, 4904]], 4), C.RUBBER);
    // round beds of flowers where paths cross, the bare rock garden of the spa
    for (const q of [[15157, 4875], [15089, 4880], [15111, 4977], [15160, 4841]] as P[]) { paint(arc(q, 3.4, 0, 350, 16), C.KORDON); paint(arc(q, 1.6, 0, 350, 12), C.BEDS); }
    paint(curve([[15034, 5050], [15046, 5050], [15052, 5040], [15048, 5032], [15040, 5036], [15032, 5042]], 4), C.DUNE); paint(rect([15036, 5029], [0.9, -0.44], 17, 13), C.BOARDS);
    // the beach: white boards in lines between the awnings, the shore road on the west
    paint(ccw([[15112, 4793], [15256, 4878], [15281, 4838], [15236, 4800], [15168, 4750], [15132, 4762]]), C.SAND);
    way([[15160, 4838], [15175, 4804]], 4, C.BOARDS);
    for (const l of [[[15133, 4771], [15139, 4784], [15149, 4793], [15160, 4801], [15169, 4812]], [[15136, 4756], [15147, 4774], [15159, 4786], [15170, 4795], [15177, 4806]], [[15178, 4812], [15190, 4822], [15204, 4833], [15224, 4841], [15243, 4850]], [[15184, 4806], [15193, 4813], [15205, 4825], [15222, 4833], [15236, 4836]], [[15190, 4797], [15200, 4806], [15213, 4819], [15236, 4828]], [[15188, 4783], [15237, 4815], [15250, 4808]], [[15236, 4850], [15256, 4806]], [[15153, 4750], [15192, 4774]]] as P[][]) way(l, 1.2, C.CONCRETE);
    for (let k = 0; k < 5; k++) way([[15146 + k * 8.4, 4769 + k * 4.6], [15155 + k * 8.4, 4752 + k * 4.6]], 1, C.CONCRETE);
    ring(rect([15262, 4839], ALONG, 21, 13), 0.3, C.CONCRETE);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, board, heightAt, on, slide, coil, tower, seats, solar, plant, flags, playground, crowd, plain, palm, cabin, shade, bush, table, rooms } = s;
    const b = heightAt(15070, 5060), top = b + 5 + 6 * 3.15, glass = { wall: Wall.GLASS, wc: GLASS, rc: WHITE };
    // ---- the aeroplane: two floors of glass, six decks of white balconies, the rounded roof with its row of portholes
    prism(PLANE, b - 2.5, b + 5, { wall: Wall.CURTAIN, wc: 0x7f9fb6, rc: WHITE, floor: 2.5 });
    prism(PLANE, b + 5, top, { ...glass, floor: 3.15 });
    for (let f = 0; f <= 6; f++) prism(offset(PLANE, f % 6 ? 0.8 : 1), b + 4.6 + f * 3.15, b + 5.6 + f * 3.15, plain(WHITE, ROOF));
    { const l = offset(PLANE, 0.6); rooms([...l, l[0]], b + 5.6, 6, 3.15); }   // near the balconies' edge, or the deep white bands would hide them
    prism(offset(PLANE, 0.4), top + 0.6, top + 2.6, plain(WHITE, ROOF)); prism(offset(PLANE, -1.6), top + 2.6, top + 3.6, plain(WHITE, 0xefede7)); prism(offset(PLANE, -3.6), top + 3.6, top + 4.3, plain(0xe6e4dd, ROOF)); prism(offset(PLANE, -6), top + 4.3, top + 4.8, plain(0xe6e4dd, ROOF));
    walk([...PLANE, PLANE[0]], 4.4, 2.2, (x, y, dx, dy) => { const q: P = [x + dy * 0.1, y - dx * 0.1]; box(...q, [dx, dy], 1.7, 1.2, top + 1, top + 2.6, plain(0x35506a, 0x35506a)); box(...q, [dx, dy], 1, 1.24, top + 2.6, top + 3, plain(0x35506a, 0x35506a)); box(...q, [dx, dy], 2, 1.3, top + 3, top + 3.2, plain(WHITE, ROOF)); });
    // the ridge along the body and the wings, where the roof's two sides meet
    for (const l of [[[15027, 5079], [15050, 5081], [15066, 5076], [15076, 5064], [15108, 5012]], [[15076, 5064], [15069, 5082], [15068, 5098], [15075, 5110], [15083, 5120]]] as P[][]) for (const q of thick(l, 0.8, false)) prism(q, top + 4.8, top + 5, plain(0xc9cbc6));
    // the glass hood where the wings meet the body, the half round canopy over the door
    prism(ccw([[15058, 5089], [15064, 5093], [15071, 5089], [15075, 5079], [15080, 5067], [15072, 5071], [15063, 5080]]), top + 4, top + 5, { roof: Roof.SOLAR, wc: 0x6c8496, rc: 0x9fb4c2 });
    for (const q of thick([[15060, 5084], [15065, 5093], [15073, 5089], [15080, 5067]], 0.7, false)) prism(q, top + 4.6, top + 5.4, plain(WHITE));
    { const p = ccw(arc([15062, 5094], 12, 45, 225, 14)); prism(p, b + 5.4, b + 5.9, { roof: Roof.SOLAR, wc: WHITE, rc: 0x7d98ac }); for (let i = 0; i < p.length; i += 2) rod(p[i], heightAt(...p[i]), p[i], b + 5.4, 0.18, WHITE); }
    // the nose with the cockpit's windows under its overhang
    prism(ccw([[15097, 5016], [15106, 5008], [15114, 5001], [15119, 5000], [15118, 5009], [15115, 5017]]), top + 0.6, top + 1.7, plain(WHITE, ROOF));
    for (let k = 0; k < 4; k++) box(15106.5 + k * 3, 5007.4 - k * 1.3, [0.92, -0.39], 2.6, 0.5, top - 2.2, top + 0.2, plain(0x2f5578, WHITE));
    // the two tail fins at each wing end, the dark slot of glass between them, sun panels beside
    for (const [e, u] of ENDS) {
      const n: P = [-u[1], u[0]], at = (a: number, c: number): P => [e[0] + u[0] * a + n[0] * c, e[1] + u[1] * a + n[1] * c];
      box(...at(0, 0), n, 21, 2, b - 2, top + 2.6, plain(WHITE, ROOF)); box(...at(-1.2, 0), n, 2.2, 0.6, b - 2, top + 11, plain(0x3b5a74));
      for (const c of [-3, 3]) prism(ccw([at(-2, c - 1.2), at(10, c - 1.2), at(10, c + 1.2), at(-2, c + 1.2)]), top - 1, top + 15, { roof: Roof.SLAB, wc: 0xeceef0, rc: 0xd9dde0, plane: [-u[0], -u[1], top + 13.5 + e[0] * u[0] + e[1] * u[1]] });
      for (const c of [-5.5, 5.5]) solar([at(5, c - 2.5), at(11, c - 2.5), at(11, c + 2.5), at(5, c + 2.5)], top + 4.3, n, 1.6);
    }
    for (const q of [[15068, 5061], [15078, 5047], [15086, 5034], [15094, 5024]] as P[]) box(...q, [0.55, -0.83], 1.8, 1.2, top + 4.8, top + 5.5, plain(0xd3d8da, 0xe9ebea));
    // the restaurant's white awnings round the nose, the loungers on the boards beside the body
    { const l: P[] = [[15093, 5012], [15100, 5005.5], [15108, 5001.5], [15118, 5000], [15125, 5004], [15128, 5012], [15128, 5022], [15124, 5033], [15119, 5041]]; let i = 0; for (const q of thick(l, 6, false)) canopy(q, 3.8, i++ % 2 ? 0xf1ede2 : WHITE); walk(l, 4.6, 2, (x, y, dx, dy) => table([x - dy * 1, y + dx * 1], 0xf4f1ea, x)); }
    walk([[15066, 5054], [15082, 5031], [15092, 5016]], 4.2, 1, (x, y, dx, dy) => shade([x + dy * 2.2, y - dx * 2.2], [dy, -dx], "bare", WHITE, Math.round(x * 3)));
    // ---- the spa in the curve of the west wing: lawn and timber on its roof, the orange dome, the little pool
    { const p = ccw([[15027, 5063], [15044, 5062], [15054, 5056], [15062, 5045], [15066, 5039], [15072, 5047], [15064, 5058], [15056, 5066], [15040, 5070], [15027, 5069]]); prism(p, b - 2, b + 4.4, { wall: Wall.GLASS, wc: 0x9fb8c4, rc: 0x86a860 }); prism(ccw([[15046, 5061], [15056, 5053], [15063, 5044], [15068, 5049], [15060, 5059], [15051, 5064]]), b + 4.4, b + 4.6, plain(0x9a6a48, 0xa87858)); for (let k = 0; k < 7; k++) table([15048 + k * 3.1, 5059.5 - k * 1.9 + (k % 2) * 2.4], 0xf4f1ea, k); }
    { const q: P = [15044, 5033], z = heightAt(...q); turn(...q, [[z, 3], [z + 2.4, 3], [z + 2.6, 3.4], [z + 4, 1.8], [z + 4.6, 0.3]], 0xe8b36a); turn(15047, 5040, [[z, 1.6], [z + 2.6, 1.6], [z + 3.4, 0.2]], 0xf4f1ea); }
    for (let k = 0; k < 5; k++) shade([15028 + k * 3.3, 5023 - k * 1.6], [0.44, 0.9], k % 2 ? "bare" : "round", WHITE, 70 + k);
    block(rect([15033, 5024], [0.9, -0.44], 9, 4), 3, 0x7a5a44, 0x3f5c80, { roof: Roof.HIP, slope: 0.25 });
    // ---- the lawn east of the body: clipped balls of green and the little flags of mini golf
    for (let k = 0; k < 16; k++) { const t = hash(k, 3101), x = 15093 + t * 26 + hash(k, 3102) * 6, y = 5092 - t * 50 - hash(k, 3103) * 6; if (on([x, y])) { if (k % 3) bush(x, y, 1 + hash(k, 3104), 3110 + k); else { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 1.8, 0.06, 0xf4f4f0); box(x + 0.45, y, [1, 0], 0.9, 0.08, z + 1.2, z + 1.8, plain(0xd9482f)); } } }
    // ---- the gate on the road: a timber beam with the name, the round lodge, flags up the drive
    for (const x of [14955, 14981]) box(x, 5077, [1, 0], 1.2, 1.2, heightAt(x, 5077) - 0.5, heightAt(x, 5077) + 6, plain(0x8a5634));
    box(14968, 5077, [1, 0], 27, 0.9, heightAt(14968, 5077) + 5.4, heightAt(14968, 5077) + 6.4, plain(0x8a5634, 0x9a6640, { airy: true })); board(14968, 5076.4, heightAt(14968, 5077) + 5.2, "CONCORDE", 1.6, 0xf4efe0, 0x7a4a2c);
    { const q: P = [14964, 5069], z = heightAt(...q); turn(...q, [[z, 2.4], [z + 3, 2.4]], 0x8a5a3a); turn(...q, [[z + 3, 3.1], [z + 3.4, 3.1], [z + 3.9, 0.4]], 0xd9cdb8); }
    flags([[15000, 5068.5], [15014, 5071.5]], 8, [0xf4f4f0, 0x2f5f9e, 0xd23b2e, 0xf0c33c, 0x2f8a5a]);
    for (let k = 0; k < 26; k++) { const q: P = [14976 + k * 3.7, 5087.4 + k * 2.94]; if (k % 2 === 0 && on(q)) { const z = heightAt(...q); box(...q, [0.79, 0.62], 1, 1, z - 0.4, z + 2.4, plain(0xece7da, 0xf8f6f0)); } }
    // the parking sheds, stores and the children's bright parasols in the west corner
    for (const [q, l] of [[[14944, 5052], 24], [[14952, 5040], 24]] as [P, number][]) { canopy(rect(q, [0.8, 0.6], l, 6.4), 3, 0x8fa6ae, { roof: Roof.SOLAR, rc: 0x9fb4ba }); }
    block(rect([14938, 5019], [0.8, 0.6], 13, 9), 4, 0xe9e4da, 0x9aa3a6); block(rect([14947, 5006], [0.6, -0.8], 10, 8), 3.4, 0xe9e4da, 0xc9ced0, { roof: Roof.METAL }); block(rect([14950, 4994], [0.7, -0.7], 8, 4), 3, 0xd9d4ca, 0x8a9296); block(rect([14985, 5052], [0.97, 0.25], 14, 5), 3.2, 0xe9e4da, 0xf4f3ee);
    for (let k = 0; k < 12; k++) { const q: P = [14956 + (k % 4) * 5 + Math.floor(k / 4) * 1.5, 5024 - Math.floor(k / 4) * 5 + (k % 4)], z = heightAt(...q); if (on(q)) { rod(q, z, q, z + 2, 0.07, 0xd9d4ca); turn(...q, [[z + 1.9, 1.7], [z + 2.8, 0.1]], [0xf0c33c, 0x2f6fae, 0x4f9a4f, 0xd9482f][(k * 3) % 4]); } }
    playground([14962, 5008], 6, 3120);
    // ---- the pool bar between its striped awnings
    { const p = ccw([[15055.5, 4940.3], [15078.8, 4942.6], [15079.5, 4930.7], [15056.6, 4928.4]]), z = block(p, 4.2, 0xd9cdb8, 0x4f7d78); prism(offset(p, 1), z + 4.2, z + 4.5, plain(0xe9e4da, 0x5c8a84)); prism(rect([15067, 4935.5], [1, 0.1], 9, 7), z + 4.5, z + 6.4, { roof: Roof.HIP, slope: 0.35, wc: WHITE, rc: ROOF }); for (const x of [15058, 15076]) box(x, 4935.6 + (x - 15067) * 0.1, [1, 0.1], 5, 9, z + 4.5, z + 5, plain(0x2f7fa8, 0x3f93bc)); }
    const striped = (l: P[], w: number, h: number, seg = 4.4) => { let i = 0; walk(l, seg, seg / 2, (x, y, dx, dy) => { const c = i++ % 2 ? WHITE : GREEN; if (on([x, y])) canopy(ccw(rect([x, y], [dx, dy], seg + 0.1, w)), h, c, { roof: Roof.PANEL }); }); };
    striped([[15064, 4973], [15063, 4948]], 6, 3); striped([[15083.5, 4901], [15079.5, 4925]], 4.6, 3); striped([[15121, 4938], [15121, 4912]], 4.2, 2.8);
    slats(rect([15061, 4946], [1, 0], 10, 4), 3, 0xd9d4ca, 1);
    // the white posts and beam over the dark band, its pale stepping squares
    { const z = heightAt(15100, 4940); box(15106.8, 4941.8, [1, 0.03], 46, 8.6, z - 0.2, z + 0.06, plain(0x1d4f8a, 0x24619c)); for (let k = 0; k < 7; k++) box(15089 + k * 6, 4941.3 + k * 0.18, [1, 0.03], 3.6, 4.4, z - 0.05, z + 0.1, plain(0x5fb4d8, 0x8fd6e4)); }
    for (const x of [15085, 15129]) { const z = heightAt(x, 4942); for (const y of [4937, 4947]) box(x, y, [1, 0], 1.3, 1.3, z, z + 5, plain(0xece7da)); box(x, 4942, [0, 1], 12, 0.8, z + 5, z + 5.7, plain(WHITE, WHITE, { airy: true })); }
    // the rows of dark tiles one swims over
    for (let x = 15087; x < 15112; x += 4) for (let y = 4911; y < 4970; y += 4) if ((y < 4934 || y > 4950) && inside(POOL, x, y) && inside(POOL, x + 1.5, y) && inside(POOL, x - 1.5, y)) { const z = heightAt(x, y); box(x, y, [1, 0], 1.2, 1.2, z - 0.1, z + 0.03, plain(0x2f86b4, 0x3597c4)); }
    // ---- the lagoon: palms on their islands, sun decks standing in the water, thatched cabins on its bank
    for (const q of ISLANDS) { const z = heightAt(...q); turn(...q, [[z - 0.2, 1.8], [z + 0.7, 1.8]], 0xd3c6ac); turn(...q, [[z + 0.7, 1.4], [z + 1.1, 0.9]], 0x6f8a4a); palm(q, 7.5 + (q[0] % 3)); }
    for (const [q, l, w] of [[[15074.5, 4979], 4, 9], [[15064, 4975.5], 7, 4]] as [P, number, number][]) { const z = heightAt(...q); box(...q, [1, 0], l, w, z, z + 0.45, plain(0x8a5a3a, 0xa87448)); for (const e of [-1.2, 1.2]) box(q[0] + e, q[1], [0, 1], 1.9, 0.66, z + 0.45, z + 0.8, plain(0xe3ddd0, 0xf8f6f0)); }
    for (const q of [[15083, 4998], [15087, 4994], [15090, 4990]] as P[]) cabin(q, [0.7, -0.7], 3.4, THATCH);
    for (let k = 0; k < 9; k++) s.boulder(15053 + hash(k, 3130) * 4, 4987 + k * 2.1, 0.9 + hash(k, 3131) * 0.6, 3132 + k, [0xc9b394, 0xb9a284]);
    cabin([15065, 5007], [0, -1], 3.6, WHITE);
    { const q: P = [15116, 4980.3], z = heightAt(...q); turn(...q, [[z, 2.8], [z + 2.8, 2.8]], 0xc9a878); turn(...q, [[z + 2.8, 4.6], [z + 3.1, 4.5], [z + 5.4, 0.2]], 0x8a5a44); }
    // ---- the slides: a tower under a sand-coloured roof, two green rings, the blue flume, the red and yellow chutes
    { const t: P = [15135.5, 5043]; tower(t, [0.9, -0.4], 5, 8.4, 0xd9c49a, 0xe9e4da);
      slide([[15137, 5043, 8.6], ...coil([15145, 5037], 4.6, 120, -1.5, 8, 2.6), [15147, 5028, 0.6], [15145, 5023, 0.3]], 0x2f9a5a, 1.6, true);
      slide([[15134, 5044, 8.6], ...coil([15128, 5040], 3.8, 60, 1.4, 7.6, 3), [15129, 5031, 1.4], [15135, 5025, 0.3]], 0x2f7fc8, 1.5, true);
      slide([[15136, 5041, 5], [15137.5, 5034, 2.6], [15139, 5028, 0.4]], 0xe8622c, 2); slide([[15133.5, 5040, 5], [15134.5, 5033, 2.6], [15136, 5027, 0.4]], 0xf0c33c, 2.2);
    }
    for (const q of [[15163, 5010], [15160.5, 5015.5]] as P[]) canopy(rect(q, [0.5, -0.87], 6, 4), 3, 0x3f7f78, { roof: Roof.HIP, slope: 0.3 });
    for (const [q, c] of [[[15163.6, 5012], 0xf4f3ee], [[15166, 5001], 0x3f6fae]] as [P, number][]) { const z = block(rect(q, [0.8, 0.6], 7.4, 7.4), 3.4, WHITE, 0xe9e7e0); prism(rect(q, [0.8, 0.6], 8, 8), z + 3.4, z + 3.7, { roof: Roof.HIP, slope: 0.6, wc: c, rc: c }); }
    // ---- the show ground: the long green roof with its white squares, the steel gantry with tan sails, the open theatre's curved benches
    { const p = ccw([[15143, 4965], [15165, 4966], [15171, 4927], [15147, 4925]]), z = block(p, 7, 0xd9d4ca, 0x84968a); box(15155, 4952, [0.99, -0.14], 9, 10, z + 7, z + 8.2, plain(WHITE, ROOF)); box(15157, 4934, [0.99, -0.14], 10, 8, z + 7, z + 9, plain(WHITE, ROOF)); for (const e of [-4, 4]) rod([15156 + e, 4938], z + 9.4, [15155 - e, 4948], z + 9.4, 0.16, WHITE); plant([[15146, 4927], [15150, 4927], [15148, 4963], [15144, 4963]], z + 7, 4, 3140);
      const foot = [[15166, 4965], [15175, 4964], [15180, 4929], [15171, 4928]] as P[];
      for (let k = 0; k <= 7; k++) { const t = k / 7, a: P = [foot[0][0] + (foot[3][0] - foot[0][0]) * t, foot[0][1] + (foot[3][1] - foot[0][1]) * t], c: P = [foot[1][0] + (foot[2][0] - foot[1][0]) * t, foot[1][1] + (foot[2][1] - foot[1][1]) * t]; rod(a, z, a, z + 11, 0.14, WHITE); rod(c, z, c, z + 11, 0.14, WHITE); rod(a, z + 11, c, z + 11, 0.12, WHITE); }
      for (const [a, c] of [[foot[0], foot[3]], [foot[1], foot[2]]]) for (const h of [8, 11]) rod(a, z + h, c, z + h, 0.14, WHITE);
      for (const [q, e] of [[[15170.5, 4963], 1], [[15175, 4931.5], -1]] as [P, number][]) prism(rect(q, [0.99, -0.14], 9.6, 7), z + 6, z + 14, { roof: Roof.SLAB, wc: 0xcfa878, rc: 0xdcb888, plane: [0, -e * 0.9, z + 11 + e * 0.9 * q[1]] });
    }
    { const c: P = [15172, 4947], z = heightAt(...c); prism(ccw(arc(c, 7.5, -80, 80, 12)), z - 0.5, z + 1, plain(0x3a4048, 0x4a4e56)); box(15173, 4947, [0, 1], 13, 0.5, z + 1, z + 5.4, plain(0x2a3a6a)); seats(c, 9.5, 19, -62, 62, 7, 0xb98a5c, 0.4); }
    { const p = ccw([[15188, 4959.3], [15197.8, 4960.9], [15197.8, 4958.3], [15203, 4958], [15206, 4942], [15204, 4932], [15189.2, 4933]]), z = block(p, 7.6, 0xf1ede4, 0xdcd8d0); prism(rect([15195, 4950], [0.16, 0.99], 16, 9), z + 7.6, z + 9, plain(WHITE, ROOF)); plant(p, z + 7.6, 4, 3141); for (let k = 0; k < 4; k++) box(15201, 4935.5 - k * 1.9, [1, 0.1], 12, 1.1, z + 3.6 - k * 0.3, z + 3.9 - k * 0.3, plain(0xd9d4ca, 0xc3cacd, { airy: true })); }
    // ---- the children's village: the teal roof, the bright pyramids on white posts, sails over the small pool
    { const z = block(rect([15207, 4921], [0.99, 0.12], 14, 13), 4.6, 0xe8b8a8, 0x4f8a80); prism(rect([15207, 4921], [0.99, 0.12], 14.8, 13.8), z + 4.6, z + 4.9, { roof: Roof.HIP, slope: 0.28, wc: 0x4f8a80, rc: 0x4f8a80 }); }
    for (const [x, y, c] of [[15194.3, 4921, 0xf2c32c], [15200, 4921.7, 0x2f7fc4], [15194.8, 4915.4, 0xe8842c], [15200.5, 4916, 0xd9482f], [15204, 4911.2, 0xf4f1e6], [15209.6, 4912, 0xf2c32c]] as [number, number, number][]) {
      const q: P = [x, y], z = heightAt(...q), u: P = [0.99, 0.12]; box(...q, u, 3.6, 3.6, z - 0.4, z + 3, plain(0xf2d9cc)); for (const e of [-2.6, 2.6]) for (const f of [-2.6, 2.6]) rod([x + e, y + f], z, [x + e, y + f], z + 3.4, 0.11, WHITE);
      prism(rect(q, u, 5.6, 5.6), z + 3.4, z + 3.7, { roof: Roof.HIP, slope: 1.3, wc: c, rc: c }); box(...q, u, 1.3, 1.3, z + 6.6, z + 7.3, plain(WHITE, WHITE, { airy: true }));
    }
    canopy(ccw([[15201, 4911], [15212, 4911], [15217, 4901], [15224, 4894], [15213, 4896], [15202, 4893]]), 5.4, ROOF, { roof: Roof.TENT, slope: 0.3 });
    canopy(ccw([[15218, 4899], [15228, 4901], [15229, 4891], [15220, 4890]]), 4.6, ROOF, { roof: Roof.TENT, slope: 0.5 }); canopy(ccw([[15223, 4891], [15232, 4890], [15231, 4883], [15223, 4884]]), 4.2, 0xe9e6de, { roof: Roof.TENT, slope: 0.5 });
    slats(ccw([[15200, 4888], [15217, 4889], [15217, 4895], [15200, 4894]]), 3, 0x8d979c, 1.4);
    for (const q of [[15219, 4909.8], [15221.5, 4898.5], [15227.6, 4897.7]] as P[]) { const z = heightAt(...q); turn(...q, [[z, 1.7], [z + 2.4, 1.7], [z + 3.4, 0.2]], 0xd9cdb8); }
    playground([15222, 4914], 7, 3150); for (let k = 0; k < 6; k++) table([15206 + k * 3, 4904 + (k % 2) * 2], [0xf0c33c, 0x2f6fae, 0xd9482f][k % 3], k, 0xd99a3c);
    // ---- restaurants and huts in the garden
    { const p = ccw([[15140, 4903], [15150.5, 4904.8], [15152.3, 4892.9], [15140.1, 4890.3]]), z = block(p, 4.2, 0xc9b9a0, 0x6f706c); prism(offset(p, 0.6), z + 4.2, z + 4.5, { roof: Roof.HIP, slope: 0.18, wc: 0x6f706c, rc: 0x767874 }); block(ccw([[15128.7, 4899.6], [15140, 4901], [15140, 4890.5], [15129.7, 4890.8]]), 3.4, 0xe9e4da, 0xc9cfc0); }
    { const p = ccw([[15178.5, 4881.8], [15193.4, 4883.3], [15194.3, 4864], [15184.9, 4863.9], [15180.5, 4866.2]]), z = block(p, 4.4, 0xb99a74, 0x827f7a); prism(offset(p, 0.8), z + 4.4, z + 4.7, plain(0x6d6a66, 0x8a8780)); block(ccw([[15194, 4877], [15201.6, 4877.7], [15202.5, 4867.2], [15194.3, 4866]]), 3.4, WHITE, 0xd9d8c8); for (let k = 0; k < 5; k++) table([15196 + (k % 2) * 4, 4861 - k], 0xf4f1ea, k); }
    { const p = ccw([[15144.6, 4825.3], [15153.5, 4834], [15161.9, 4826.1], [15152.1, 4816.6]]), z = block(p, 3.4, 0x8a5a3a, THATCH); prism(offset(p, 1.2), z + 3.4, z + 3.8, { roof: Roof.HIP, slope: 0.6, wc: 0x86674a, rc: 0x86674a }); }
    block(ccw([[15161, 4911], [15165.5, 4908], [15166, 4899], [15161.6, 4899]]), 3, 0x8a5a3a, THATCH, { roof: Roof.HIP, slope: 0.5 }); block(ccw([[15141, 4916], [15147.5, 4916.3], [15147.5, 4920], [15141, 4919]]), 2.8, 0xb94a36, 0xc9604a, { roof: Roof.HIP, slope: 0.4 });
    for (const q of [[15164.8, 4919.4], [15170.9, 4913.5]] as P[]) cabin(q, [1, 0], 3.6, 0x8a6b5a, false);
    { const q: P = [15184, 4892], z = heightAt(...q); for (let k = 0; k < 6; k++) { const a = k * 1.047; rod([q[0] + Math.cos(a) * 3, q[1] + Math.sin(a) * 3], z, [q[0] + Math.cos(a) * 3, q[1] + Math.sin(a) * 3], z + 2.8, 0.12, 0x7a5a3c); } turn(...q, [[z + 2.8, 4], [z + 3.1, 3.8], [z + 4.8, 0.2]], 0x7a4a3a); }
    cabin([15117, 4849.5], [0.86, -0.5], 5.4, WHITE, false);
    for (const [q, w] of [[[15048, 4893], 5.4], [[15052.5, 4896], 4], [[15041, 4901], 4]] as [P, number][]) cabin(q, [0.6, -0.8], w, 0x6f5648, false);
    canopy([[15062, 4880], [15070, 4877], [15064, 4872]], 3.4, ROOF, { roof: Roof.TENT, slope: 0.3 }); playground([15058, 4885], 6, 3160);
    { const p = ccw([[15230.8, 4864.5], [15241, 4868.9], [15245.9, 4859.4], [15233.1, 4854.6]]); canopy(p, 3.2, 0xf1ede2); for (let k = 0; k < 8; k++) table([15235 + (k % 4) * 2.8, 4859 + Math.floor(k / 4) * 3.6 + (k % 4)], 0xf4f1ea, k); }
    block(rect([15247, 4875], [0.87, 0.5], 11, 8), 3.4, 0xf4f1ea, 0xd9d4ca); for (const q of [[15242, 4869.5], [15251, 4874]] as P[]) canopy(rect(q, [0.87, 0.5], 6, 6), 3.4, ROOF, { roof: Roof.TENT, slope: 0.4 });
    // ---- the beach: curving awnings in green and white with flags, thatched pavilions and white tents either side of the pier
    for (const [i, l] of ([
      [[15131, 4778], [15136, 4788], [15144, 4795.5], [15154, 4800], [15161.5, 4806], [15167, 4814]], [[15138.5, 4761], [15140.5, 4774], [15146, 4782], [15154.5, 4789.5], [15163, 4794.5], [15170, 4801.5], [15175.5, 4809]],
      [[15188, 4826], [15194.5, 4833.5], [15202, 4838.5], [15211, 4842.5], [15225, 4846]], [[15194, 4817], [15200, 4825], [15208, 4831.5], [15218, 4836], [15230, 4837.5]], [[15199.5, 4806.5], [15206, 4815], [15214, 4822], [15224, 4826.5], [15235.5, 4828]],
    ] as P[][]).entries()) {
      striped(l, 4.6, 3, 4.6);
      for (const [j, q] of l.entries()) if (j % 2 === i % 2 && on(q)) { const z = heightAt(...q); rod([q[0] - 1.6, q[1] + 1.8], z, [q[0] - 1.6, q[1] + 1.8], z + 5.4, 0.07, 0xf4f1ea); }
      walk(l, 3.6, 1.8, (x, y, dx, dy) => shade([x + SEAWARD[0] * 0.2, y + SEAWARD[1] * 0.2], [dy, -dx], "bare", WHITE, Math.round(x * 5 + y)));
    }
    for (const q of [[15148, 4769], [15156, 4773.5], [15164, 4778], [15171.5, 4782.5], [15179, 4786], [15155, 4761], [15163, 4765.5], [15170.5, 4770], [15178, 4774], [15185.5, 4778.5], [15157, 4752.5], [15165, 4757], [15172.5, 4761.5], [15180, 4766], [15187, 4770]] as P[]) { cabin(q, SEAWARD, 4, 0x86705a); shade([q[0] + 3.4, q[1] - 1.6], SEAWARD, "bare", WHITE, Math.round(q[0])); }
    canopy(rect([15156, 4783.5], [0.87, 0.5], 12, 5), 2.8, WHITE, { roof: Roof.VAULT, slope: 0.4 });
    for (const q of [[15183, 4813], [15188, 4807], [15193, 4814], [15197, 4804], [15184, 4800], [15190, 4795], [15194, 4799], [15200, 4798]] as P[]) if (on(q)) { const z = heightAt(...q); box(...q, ALONG, 2.2, 2, z, z + 0.5, plain(0xc9b99a, 0xf8f6f0)); prism(rect(q, ALONG, 2.4, 2.4), z + 2, z + 2.2, { roof: Roof.TENT, slope: 0.9, wc: WHITE, rc: WHITE }); rod(q, z, q, z + 2, 0.08, WHITE); }
    for (let k = 0; k < 9; k++) shade([15140 + k * 4.7 + 6, 4742 + k * 2.9 + 4], SEAWARD, "bare", WHITE, 3170 + k);
    // the beach bar at the gate, the divers' hut, the water sports' tent and boats
    { const q: P = [15167, 4818.2], z = heightAt(...q); turn(...q, [[z, 1.6], [z + 2.4, 1.6]], 0x8a6242); turn(...q, [[z + 2.6, 3.6], [z + 2.9, 3.4], [z + 4, 0.2]], 0x3f93bc); }
    block(rect([15135, 4769], [0.5, -0.87], 8, 5), 3, WHITE, 0x3f6a5a); block(rect([15142.5, 4761.5], [0.87, 0.5], 7, 5), 2.8, WHITE, 0xf4f3ee);
    canopy(rect([15256, 4822], [0.42, -0.9], 14, 7), 3, 0xc9cfd4, { roof: Roof.VAULT, slope: 0.4 }); block(rect([15249, 4830], [0.87, 0.5], 6, 4), 2.6, 0x3f7f9f, 0xf4f3ee);
    for (const [x, y, c] of [[15262, 4816, 0xf0c33c], [15265, 4819, 0xd9482f], [15259, 4810, 0x2f8f9a]]) box(x, y, SEAWARD, 3.4, 1.2, heightAt(x, y), heightAt(x, y) + 0.6, plain(c, WHITE));
    // ---- on the pier: the white pavilion, turquoise parasols, palms in tubs
    { const q: P = [15227.5, 4722.5], u: P = [0.86, 0.51]; prism(rect(q, u, 11.5, 12.5), 3.8, 4.1, { roof: Roof.TENT, slope: 0.55, wc: ROOF, rc: ROOF }); for (const e of [-5.4, 5.4]) for (const f of [-5.8, 5.8]) rod([q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], 0.9, [q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], 3.9, 0.14, WHITE); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) shade([15211 + i * 4.4 - j * 0.6 + j * 1.2, 4719.5 + i * 2.6 - j * 3.2 + j * 1.2], SEAWARD, "square", 0x2fb0c8, 3180 + i * 4 + j);
    for (let k = 1; k < 8; k++) { const q: P = [15175.5 + k * 5.9 + 0.9, 4805 - k * 9.5 + 0.6]; turn(...q, [[0.9, 0.5], [1.6, 0.55]], 0xece7da); turn(...q, [[1.6, 0.3], [2.6, 0.75], [3.2, 0.2]], 0x5f8a3a); }
    // ---- people
    crowd(ccw([[15080, 4900], [15134, 4902], [15132, 4935], [15080, 4930]]), 26, 3190); crowd(ccw([[15082, 4952], [15128, 4952], [15124, 4976], [15084, 4976]]), 16, 3191); crowd(ccw([[15132, 4768], [15175, 4812], [15190, 4770], [15160, 4750]]), 18, 3192); crowd(ccw([[15188, 4800], [15230, 4830], [15240, 4810], [15200, 4780]]), 14, 3193);
    crowd(ccw([[15132, 5000], [15165, 5000], [15158, 5030], [15136, 5030]]), 10, 3194); crowd(ccw([[14985, 4970], [15010, 4962], [15022, 4985], [14998, 4995]]), 10, 3195);
  },
};
