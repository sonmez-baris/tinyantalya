// Ducale Lara, until 2025 the Venezia Palace: St Mark's domes over a white front, the pink Doge's Palace and the red campanile, two long wings with
// swim-up canals, the lagoon with its Rialto bridge, the Olympic pool, the aquapark and the pier with thatched cabanas. Layout from satellite images
// of 2026, looks from photographs under both names (before and after the renovation of 2025).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ee, CREAM = 0xf0e3c6, PINK = 0xe2b3a0, BRICK = 0xa44433, LEAD = 0x5a4b42, GOLD = 0xe0b445, SLATE = 0x6c746d, THATCH = 0x9c805a;
const SEAWARD: P = [0.49, -0.872], ALONG: P = [0.872, 0.49];
/** The basilica's front: along it, and out of it towards the pool. */
const U: P = [0.891, 0.455], S: P = [0.455, -0.891];
const front = (t: number, o: number): P => [17210 + U[0] * t + S[0] * o, 6511 + U[1] * t + S[1] * o];
const strip = (a: P, b: P, w: number): P[] => rect([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), w);

/** The two long wings, the block that carries on the eastern one, and the lagoon. */
const WEST_WING: P[] = ccw([[17161.5, 6483], [17178.5, 6492.5], [17230, 6401.5], [17213, 6391.5]]), EAST_WING: P[] = ccw([[17299, 6538.5], [17316, 6548.5], [17369, 6456.7], [17352, 6447]]);
const EAST_BLOCK: P[] = ccw([[17341.5, 6416.7], [17377.5, 6436.7], [17390.5, 6416.7], [17354, 6395]]);
const LAGOON: P[] = ccw([
  [17228.3, 6480.8], [17249.8, 6493.2], [17257.5, 6481.3], [17262, 6478], [17265, 6479.2], [17266.7, 6483.8], [17270, 6487.7], [17275, 6489.3], [17280, 6489.2], [17284.6, 6487], [17287, 6483.8], [17288, 6477], [17292.5, 6475.7], [17300, 6472.3],
  [17306.7, 6468], [17312, 6462], [17315.4, 6456.3], [17317, 6450.8], [17317, 6443.3], [17315.8, 6436.7], [17313.3, 6430.8], [17306.7, 6425], [17296.3, 6416.7], [17293.8, 6423.3], [17294.6, 6429.2], [17298.3, 6432.5], [17302.5, 6432.5], [17305.8, 6435.4],
  [17308.8, 6440.8], [17308.5, 6445.8], [17305.8, 6451.7], [17300.8, 6456.7], [17295, 6459.2], [17286.7, 6460], [17280.8, 6457.5], [17278.3, 6460], [17273.3, 6460.8], [17269.2, 6458.3], [17268, 6453.3], [17269.2, 6448.8], [17272.5, 6445.8], [17272.5, 6441.7],
  [17270, 6439.6], [17265.8, 6439.6], [17261.7, 6442.5], [17256.7, 6443.3], [17253.3, 6442], [17250.8, 6439.6], [17250, 6435], [17250, 6430], [17248.3, 6427.5], [17245, 6426.7], [17241.7, 6428.3], [17239.8, 6433], [17240.2, 6437.5], [17242, 6441.7],
  [17245, 6443.3], [17250, 6446.7], [17252.5, 6450], [17253.3, 6455.8], [17252, 6461.7], [17249.6, 6464], [17245.8, 6465], [17240, 6466.3], [17235.4, 6468]]);
const PADDLING = curve([[17262.5, 6424], [17266, 6429.5], [17272, 6431], [17279, 6429], [17282, 6424.5], [17279, 6419.5], [17272, 6418.3], [17265, 6419.5]], 4);
/** The canals the ground floor rooms swim from, broken by the walks to the wings' doors. */
const CANALS: [P, P][] = [[[17183, 6497.5], [17196.6, 6474]], [[17199.6, 6468.8], [17221.4, 6431]], [[17225.4, 6424], [17236.3, 6405.4]], [[17296.8, 6537.5], [17308, 6517.8]], [[17311, 6512.5], [17334, 6472]], [[17337.6, 6465.6], [17347.4, 6448.4]]];
const OLYMPIC: P = [17404.6, 6322.5], OLYMPIC_U: P = [0.873, 0.488], ROUND: P = [17317.5, 6405];
const KIDS = curve([[17343, 6366], [17341, 6374], [17346, 6383], [17354, 6385], [17360, 6380], [17360, 6372], [17355, 6365], [17348, 6362.5]], 4), RUNOUT: P[] = [[17360, 6362.5], [17372.5, 6368.5], [17380.5, 6353], [17368, 6347]];
const PIER_HEAD: P[] = ccw([[17469.2, 6086], [17499, 6102.8], [17505, 6091], [17476, 6074.5]]), PIER: P[] = strip([17425, 6185], [17482, 6090], 5.6);
/** The red walk from the pools down to the beach. */
const WALK: P[] = [[17297, 6397], [17311, 6383], [17327, 6367], [17340, 6352], [17352, 6330], [17363, 6308], [17376, 6287], [17394, 6257], [17411, 6231], [17424, 6210], [17431, 6192]];

export const venezia: Resort = {
  name: "Ducale Lara", zone: ZONES.venezia,
  decks: [
    { p: ccw([[17182, 6492], [17215, 6520], [17268, 6532], [17300, 6520], [17345, 6440], [17340, 6390], [17300, 6385], [17240, 6405], [17222, 6440]]) },
    { p: rect(OLYMPIC, OLYMPIC_U, 68, 40) }, { p: ccw([[17340, 6392], [17415, 6388], [17430, 6360], [17375, 6330], [17338, 6362]]) },
  ],
  pools: [
    { p: LAGOON }, { p: arc([17240.8, 6460.4], 5.1, 0, 340, 18), c: C.AZURE }, { p: PADDLING, c: C.AZURE }, { p: arc(ROUND, 12, 0, 350, 32) },
    ...CANALS.map(([a, b]) => ({ p: strip(a, b, 4.8), rim: 0.6 })),
    { p: rect(OLYMPIC, OLYMPIC_U, 50, 23.5), rim: 1 }, { p: KIDS, c: C.AZURE }, { p: RUNOUT },
    { p: rect([17258.5, 6381.5], ALONG, 6.5, 3) }, { p: rect([17258, 6367], SEAWARD, 6.5, 3) },
  ],
  courts: [
    { kind: "basket", at: [17456.8, 6280.7], u: [0.887, 0.462], l: 28, w: 18 },
    { kind: "padel", at: [17433.5, 6294.5], u: [0.47, -0.883], l: 17.5, w: 10.4 }, { kind: "padel", at: [17444.5, 6301.5], u: [0.47, -0.883], l: 17.5, w: 10.4 },
    { kind: "football", at: [17322, 6230.5], u: [0.51, -0.86], l: 50, w: 31, round: C.CONCRETE, fence: 3 },
    { kind: "basket", at: [17346.5, 6232.5], u: [0.51, -0.86], l: 28, w: 10, inner: C.CLAY },
    { kind: "volley", at: [17356, 6186.5], u: [0.5, -0.866], l: 24, w: 14 },
  ],
  lots: [{ l: [[17318, 6580], [17391, 6449]] }, { l: [[17414, 6428], [17428, 6402]], full: 0.55 }, { l: [[17403, 6424], [17415, 6401]], full: 0.4 }],
  edges: [
    { l: [[17093, 6598], [17163, 6633]], kind: "wall", h: 2.2, c: WHITE }, { l: [[17173, 6638], [17186, 6645], [17255, 6598], [17298, 6618], [17313, 6592]], kind: "wall", h: 2.2, c: WHITE },
    { l: [[17094, 6594], [17173, 6455], [17200, 6408], [17262, 6300], [17345, 6153]], kind: "fence", h: 2 }, { l: [[17097, 6594], [17175, 6457], [17202, 6410], [17264, 6302], [17343, 6164]], kind: "hedge", h: 1.8, w: 1.6 },
    { l: [[17313.5, 6578], [17386.5, 6447], [17419, 6400], [17445, 6353], [17467, 6315], [17487, 6280], [17506, 6244]], kind: "wall", h: 1.8, c: 0xd9d4ca }, { l: [[17311, 6574], [17384, 6444], [17417, 6398], [17442, 6352], [17464, 6315]], kind: "hedge", h: 2.2, w: 2 },
    { l: [[17281, 6385], [17295, 6372], [17290, 6345], [17268, 6338], [17240, 6356], [17236, 6374], [17248, 6398]], kind: "hedge", h: 1.3 },
  ],
  rows: [
    { l: [[17228, 6482], [17249.5, 6494.5]], rows: 2, step: 4.4 }, { l: [[17267, 6488], [17275, 6491], [17284, 6489], [17289, 6480]], step: 4.4 },
    { l: [[17292, 6477], [17302, 6473], [17312, 6464], [17318, 6454], [17319, 6438], [17314, 6429]], step: 4.4 },
    { l: [[17236, 6425], [17236, 6439], [17239, 6446]], step: 4.4 }, { l: [[17281, 6415], [17266, 6415], [17254, 6422]], side: -1, step: 4.4 },
    { l: [[17231, 6478], [17235, 6470], [17232, 6456]], side: -1, step: 4.4 }, { l: [[17307, 6395], [17317, 6391], [17328, 6395], [17331, 6406]], side: -1, step: 4.4 },
    { l: [[17374, 6320], [17416, 6344]], kind: "square", c: WHITE, step: 4.6 }, { l: [[17391, 6298], [17434, 6322]], side: -1, kind: "square", c: WHITE, step: 4.6 },
    { l: [[17343, 6356], [17352, 6342], [17362, 6346]], side: -1, rows: 2, kind: "square", c: WHITE, step: 4.4 }, { l: [[17386, 6345], [17412, 6359]], side: -1, kind: "square", c: WHITE, step: 4.4 },
  ],
  fields: [{ p: ccw([[17349, 6147], [17362, 6158], [17418, 6189], [17428, 6176], [17379, 6144], [17364, 6134], [17355, 6135]]), u: ALONG, dx: 3.1, dy: 3.1, c: 0xefe6d2 }],
  piers: [{ p: PIER }, { p: PIER_HEAD, rail: true }],
  lamps: [WALK, [[17197, 6490], [17225, 6503], [17255, 6519]], [[17380, 6282], [17425, 6304]], [[17362, 6162], [17422, 6194], [17492, 6235]], [[17170, 6612], [17184, 6585], [17188, 6560]]],
  palmRows: [[[17202, 6489], [17224, 6500], [17244, 6510]], [[17233, 6418], [17250, 6411], [17262, 6412]], [[17355, 6316], [17368, 6296], [17384, 6271]], [[17371, 6178], [17412, 6200]], [[17314, 6551], [17316, 6550]]],
  tree: (x, y, r, k) => (y < 6200 && x > 17425 ? null : k < 0.18 && r < 3.2 ? "palm" : k < 0.72 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // the drive down from the gate, the service yards behind the front, the island of the drive
    paint(ccw([[17161, 6620], [17176, 6628], [17188, 6606], [17193, 6593], [17204, 6582], [17218, 6572], [17221, 6556], [17210, 6548], [17196, 6546], [17186, 6550], [17182, 6562], [17182, 6580], [17172, 6600]]), C.PAVERS);
    paint(ccw([[17188, 6630], [17216, 6620], [17250, 6600], [17240, 6582], [17226, 6590], [17206, 6603], [17190, 6615]]), C.BRICKS);
    paint(ccw([[17100, 6590], [17124, 6611], [17140, 6596], [17122, 6572], [17106, 6570]]), C.SOIL);
    paint(ccw([[17134, 6576], [17156, 6588], [17150, 6598], [17138, 6592]]), C.LAWN);
    // paving in front of the palaces, the lawns before it, the red walk along them
    paint(ccw([[17193, 6497], [17210, 6516], [17236, 6529], [17300, 6558], [17307, 6545], [17296, 6510], [17262, 6500], [17250, 6498], [17232, 6492]]), C.KORDON);
    way([[17190, 6492], [17214, 6495.5], [17238, 6508], [17252, 6516], [17262, 6524]], 4, C.BRICKS); way([[17214, 6495.5], [17196, 6484], [17188, 6498]], 3, C.BRICKS);
    for (const p of [[[17200, 6490], [17213, 6493], [17228, 6486], [17216, 6480]], [[17222, 6497], [17238, 6505], [17246, 6500], [17231, 6492]], [[17240, 6507], [17252, 6513], [17261, 6508], [17248, 6500]]] as P[][]) paint(ccw(p), C.LAWN);
    // the lagoon's deck of pale tiles, the island's grass, the round pool's ring
    paint(ccw([[17222, 6483], [17250, 6501], [17262, 6489], [17276, 6497], [17291, 6493], [17299, 6480], [17314, 6473], [17323, 6461], [17325, 6443], [17323, 6425], [17313, 6416], [17296, 6408], [17283, 6412], [17266, 6413], [17250, 6416], [17237, 6424], [17232, 6437], [17232, 6450], [17228, 6466]]), C.PLAZA);
    paint(arc(ROUND, 20, 0, 350, 32), C.PLAZA); ring(arc(ROUND, 19.4, 0, 350, 32), 0.6, C.KORDON);
    paint(curve([[17276, 6448], [17282, 6455], [17293, 6457], [17300, 6452], [17304, 6444], [17300, 6437], [17292, 6438], [17285, 6434], [17278, 6440]], 4), C.LAWN);
    // canal terraces of decking on the western side
    paint(ccw([[17178.5, 6492.5], [17182, 6494.6], [17233.5, 6403.6], [17230, 6401.5]]), C.DECK);
    // the walks: to the sea, round the pools, behind the eastern wing, along the fence
    way(WALK, 4.6, C.BRICKS); way([[17230, 6413], [17250, 6419], [17268, 6404], [17290, 6389], [17311, 6383], [17328, 6381], [17340, 6394], [17344, 6418], [17338, 6440], [17350, 6444], [17378, 6450]], 3.4, C.BRICKS);
    way([[17318, 6568], [17344, 6522], [17368, 6478], [17382, 6452], [17398, 6428], [17404, 6404], [17424, 6366], [17436, 6346]], 2.8, C.BRICKS); way([[17150, 6540], [17170, 6510], [17188, 6488], [17210, 6448], [17228, 6416], [17244, 6392], [17262, 6346], [17276, 6318], [17270, 6292], [17292, 6262], [17292, 6240]], 3, C.BRICKS);
    way([[17352, 6330], [17336, 6352], [17319, 6348], [17300, 6340], [17292, 6337]], 2.6, C.BRICKS); way([[17378, 6283], [17402, 6286], [17430, 6301], [17440, 6315]], 2.6, C.BRICKS); way([[17427, 6299], [17447, 6259], [17463, 6226]], 2.6, C.BRICKS);
    way([[17346, 6157], [17363, 6163], [17423, 6195], [17438, 6201], [17500, 6236]], 3.2, C.BRICKS); way([[17344, 6178], [17352, 6167], [17363, 6163]], 2.6, C.BRICKS); way([[17350, 6245], [17365, 6216], [17387, 6180]], 2, C.KORDON);
    // the aquapark's and the Olympic pool's paving, bare ground beyond them
    paint(ccw([[17338, 6368], [17343, 6388], [17360, 6392], [17372, 6383], [17392, 6392], [17418, 6386], [17428, 6366], [17414, 6352], [17386, 6342], [17372, 6330], [17360, 6334], [17346, 6352]]), C.PLAZA);
    paint(rect(OLYMPIC, OLYMPIC_U, 64, 36), C.PLAZA);
    paint(ccw([[17384, 6440], [17404, 6434], [17422, 6402], [17432, 6380], [17418, 6386], [17396, 6396], [17392, 6418]]), C.DUNE);
    // the evening ground: stage, seats, the café's boards, the children's sand
    paint(ccw([[17334, 6290], [17358, 6313], [17374, 6284], [17347, 6268]]), C.KORDON); paint(ccw([[17280, 6308], [17302, 6318], [17311, 6308], [17298, 6295], [17287, 6284], [17279, 6294]]), C.PLAZA);
    paint(ccw([[17311, 6336], [17319, 6350], [17344, 6336], [17336, 6318], [17320, 6325]]), C.BOARDS); paint(rect([17267.5, 6346], ALONG, 11, 10), C.SOIL);
    // the sand court beside the volley net, the boards to the pier
    paint(ccw([[17339.5, 6195], [17360.5, 6206.5], [17374, 6174.5], [17352.5, 6167.5]]), C.SAND); way([[17423, 6196], [17428, 6180]], 4, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, heightAt, slide, coil, seats, shade, cabin, plain, lounger, fountain, crowd, playground, coach, parasol, person, paint, plant } = s;
    const g = heightAt(...front(14, 0)), white = plain(WHITE);
    /** A balustrade along a line at height `z`. */
    const balustrade = (a: P, b: P, z: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 0.3, z + 0.8, z + 1.05, plain(0xfaf9f6)); for (let t = 0.3; t < l; t += 1.3) box(a[0] + u[0] * t, a[1] + u[1] * t, u, 0.35, 0.25, z, z + 0.85, white); };
    /** A half disc of radius r standing upright along a front, `o` metres out of it. */
    const half = (t: number, o: number, r: number, z: number, c: number, thick: number) => { for (let k = 0; k < 7; k++) box(...front(t, o), U, 2 * r * Math.sqrt(1 - ((k + 0.3) / 7) ** 2), thick, z + (k * r) / 7, z + ((k + 1) * r) / 7, plain(c, c, { bright: true })); };
    /** A great arch of St Mark's: the tall window with its round head, and the white gable with a lunette of mosaic above the roof line. */
    const arch = (t: number, r: number) => {
      box(...front(t, 0.15), U, r * 1.5, 0.25, g + 7.4, g + 10.6, plain(0x3d5563)); half(t, 0.15, r * 0.75, g + 10.6, 0x3d5563, 0.25);
      half(t, 0.3, r + 0.6, g + 13.6, 0x6d7076, 0.3); half(t, 0.5, r + 0.1, g + 13.6, 0xfffdf8, 0.35); half(t, 0.72, r * 0.64, g + 13.9, r > 3 ? 0xd9a84a : 0x3f5f78, 0.15);
      turn(...front(t, 0.4), [[g + 13.6 + r, 0.4], [g + 14.8 + r, 0.3], [g + 15.8 + r, 0.05]], WHITE);
    };
    const pinnacle = (q: P, z: number, h = 3.6) => { box(...q, U, 1.2, 1.2, z, z + h, { wall: Wall.PALACE, wc: 0xfaf9f6, rc: WHITE, floor: 1.8 }); box(...q, U, 1.6, 1.6, z + h, z + h + 0.3, white); turn(...q, [[z + h + 0.3, 0.75], [z + h + 2.4, 0.08]], 0x55565a); turn(...q, [[z + h + 2.4, 0.18], [z + h + 2.9, 0.05]], GOLD); };
    const dome = (x: number, y: number, r: number, z: number) => {
      turn(x, y, [[z, r * 0.92], [z + 2.4, r * 0.92]], WHITE); turn(x, y, [[z + 2.4, r * 1.04], [z + 2.8, r * 1.04]], 0xd9d4ca);
      const t = z + 2.8; turn(x, y, [[t, r * 0.9], [t + r * 0.35, r * 1.06], [t + r * 0.7, r * 0.98], [t + r * 1.05, r * 0.7], [t + r * 1.3, r * 0.34], [t + r * 1.4, r * 0.16]], LEAD, Tex.LEAD);
      turn(x, y, [[t + r * 1.4, r * 0.2], [t + r * 1.4 + 0.9, r * 0.34], [t + r * 1.4 + 1.8, r * 0.16], [t + r * 1.4 + 2.4, 0.08], [t + r * 1.4 + 3.4, 0.07]], GOLD);
    };
    // ---- St Mark's: an arcade with the terrace and its four bronze horses, five great arches, pinnacles, four domes
    prism(ccw([front(0, 0), front(27.6, 0), front(27.6, 4.4), front(0, 4.4)]), g - 1.5, g + 6, { wall: Wall.ARCHES, wc: WHITE, rc: 0xd6cbb8, floor: 6, bright: true });
    prism(ccw([front(10.4, 4.4), front(17.2, 4.4), front(17.2, 5.4), front(10.4, 5.4)]), g - 1, g + 7.4, { wall: Wall.ARCHES, wc: 0xe9eeea, rc: WHITE, floor: 8 });
    balustrade(front(0, 4.2), front(10.3, 4.2), g + 6); balustrade(front(17.3, 4.2), front(27.6, 4.2), g + 6); balustrade(front(0.2, 0), front(0.2, 4.2), g + 6); balustrade(front(27.4, 0), front(27.4, 4.2), g + 6);
    for (const t of [11.4, 12.8, 14.8, 16.2]) { const q = front(t, 4.6), z = g + 7.4; for (const e of [-0.6, 0.6]) rod(front(t, 4.6 + e), z, front(t, 4.6 + e), z + 1, 0.14, 0x3d342c); box(...q, S, 1.9, 0.6, z + 0.9, z + 1.6, plain(0x4a3f35)); rod(front(t, 5.3), z + 1.4, front(t, 5.8), z + 2.4, 0.22, 0x4a3f35); box(...front(t, 6), S, 0.8, 0.35, z + 2.2, z + 2.6, plain(0x4a3f35)); }
    const nave: P[] = ccw([front(0, 0), front(27.6, 0), [17221.5, 6540], [17200, 6529]]);
    prism(nave, g - 1.5, g + 14, { wall: Wall.PALACE, wc: WHITE, rc: 0x97928a, floor: 7, bright: true });
    for (const [t, r] of [[2.7, 2.1], [7.1, 2.1], [13.8, 4.3], [20.5, 2.1], [24.9, 2.1]]) arch(t, r);
    box(...front(13.8, 0.2), U, 27.6, 0.45, g + 13.2, g + 13.8, plain(0xfaf9f6));
    for (const t of [0.4, 4.9, 9.2, 18.4, 22.7, 27.2]) pinnacle(front(t, 0.4), g + 14, 4.4);
    for (const q of [front(0.6, -9), front(27, -9)]) pinnacle(q, g + 14, 3);
    balustrade(front(0, -0.4), front(0, -20), g + 14); balustrade(front(27.6, -0.4), front(27.6, -18), g + 14);
    dome(17216, 6529.5, 4.6, g + 14); dome(17207.5, 6525.5, 3.1, g + 14); dome(17223.5, 6535.5, 3.1, g + 14); dome(17221, 6521.5, 3.5, g + 14);
    // the slate roofs and barrel vaults behind, the flat-roofed lobby and spa at its side
    { const p = ccw([[17191, 6544], [17214, 6555.5], [17224, 6542], [17202, 6531]]); prism(p, g - 1.5, g + 12, { wall: Wall.PALACE, wc: WHITE, rc: 0x7d7d78, floor: 4 }); for (const q of [[17200, 6541], [17207, 6545], [17214, 6548.5]] as P[]) box(...q, [-U[1], U[0]], 9, 5.5, g + 12, g + 12.4, { roof: Roof.VAULT, slope: 0.6, wc: 0x8d8a82, rc: 0x8d8a82 }); }
    { const p = ccw([[17172.5, 6534], [17189, 6542], [17209, 6505], [17194, 6497]]); prism(p, g - 1.5, g + 10.5, { wall: Wall.PALACE, wc: 0xf2ead8, rc: 0xc9c5bc, floor: 5 }); plant(p, g + 10.5, 6, 6101); balustrade([17194, 6497], [17209, 6505], g + 10.5); }
    // the café on the front terrace and under it
    for (let t = 2; t < 27; t += 3.4) { if (t > 8 && t < 19) continue; table(front(t, 2), 0xf4efe2, t, 0x8a6a4a); }
    for (const t of [3, 7.5, 20.5, 25]) parasol(front(t, 8), WHITE, 1.8);
    // ---- the Doge's Palace: a white loggia, pink walls above it, white crenels, the congress hall's pale roof behind
    { const a: P = [17234, 6524], b: P = [17311, 6558.5], u = unit(a, b), n: P = [u[1], -u[0]], at = (t: number, o: number): P => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o], L = 84.4, z = heightAt(17270, 6542);
      prism(ccw([at(0, 0), at(L, 0), at(L, -12.5), at(0, -12.5)]), z - 1.5, z + 16, { wall: Wall.PALACE, wc: PINK, rc: 0xbab5ab, floor: 8 });
      prism(ccw([at(0, 0), at(L, 0), at(L, 3), at(0, 3)]), z - 1.5, z + 7.6, { wall: Wall.ARCHES, wc: WHITE, rc: 0xe3dccf, floor: 3.8 });
      balustrade(at(0, 2.8), at(L, 2.8), z + 7.6); box(...at(L / 2, 0.15), u, L, 0.3, z + 15.2, z + 16.1, plain(0xfaf9f6));
      // pointed windows in white frames, the diaper of pale stone between them
      for (let t = 5; t < L - 2; t += 7.6) { box(...at(t, 0.1), u, 2.6, 0.2, z + 9, z + 12.4, plain(0xfaf9f6)); box(...at(t, 0.22), u, 1.8, 0.1, z + 9.2, z + 12.2, plain(0x47586a)); for (const [k, w] of [[0, 2.2], [1, 1.4], [2, 0.6]]) box(...at(t, 0.1), u, w, 0.2, z + 12.4 + k * 0.45, z + 12.85 + k * 0.45, plain(0xfaf9f6)); }
      for (let t = 1.2; t < L; t += 1.9) for (let k = 0; k < 3; k++) if (Math.abs(((t - 5 + 3.8) % 7.6) - 3.8) > 1.8) box(...at(t + (k % 2) * 0.95, 0.08), u, 0.5, 0.1, z + 10 + k * 1.7, z + 10.6 + k * 1.7, plain(0xf1d9cc));
      for (let t = 0.8; t < L; t += 2.3) { box(...at(t, -0.2), u, 1, 0.4, z + 16, z + 17, white); turn(...at(t, -0.2), [[z + 17, 0.42], [z + 17.6, 0.05]], WHITE); }
      for (const t of [0.6, 28, 56, L - 0.6]) pinnacle(at(t, -0.4), z + 16, 1.6);
      for (let t = 6; t < L - 4; t += 9) { const q = at(t, 0.3); turn(...q, [[z + 17.2, 0.3], [z + 19, 0.18], [z + 19.6, 0.05]], WHITE); }
      const hall = ccw([[17257.5, 6546], [17302.5, 6571], [17288, 6596], [17242.5, 6570.5]]); prism(hall, z - 1.5, z + 13.5, { roof: Roof.HIP, slope: 0.22, wc: 0xf0ece0, rc: 0xeceae4 });
      prism(ccw([[17232, 6537], [17258, 6549], [17246, 6571], [17226, 6561]]), z - 1.5, z + 8, plain(0xf0ece0, 0xc9c5bc)); plant([[17230, 6540], [17256, 6550], [17244, 6567], [17228, 6558]], z + 8, 8, 6102);
      { const p = rect([17303.5, 6585], u, 17, 22); prism(p, z - 1.5, z + 9, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: 0xd9d4ca, rc: 0x8fa9b0, slope: 0.25 }); } }
    // white kiosks and awnings between the basilica and the bell tower
    block(rect([17244.5, 6529], U, 6, 7), 3.4, WHITE, 0x7d9a86, { roof: Roof.HIP, slope: 0.4 }); canopy(rect([17253, 6531], U, 9, 6), 3.2, WHITE, { roof: Roof.TENT, slope: 0.3 });
    // ---- the campanile: an arcaded lodge at its foot, the brick shaft, the belfry, the attic, the dark pyramid and its golden angel
    { const c: P = [17272.5, 6514.5], z = heightAt(...c), top = z + 39, at = (a: number, o: number): P => [c[0] + U[0] * a + S[0] * o, c[1] + U[1] * a + S[1] * o];
      prism(ccw([at(-7.5, -7), at(7.5, -7), at(7.5, 8), at(-7.5, 8)]), z - 1.5, z + 4.6, { wall: Wall.ARCHES, wc: WHITE, rc: 0xd6cbb8, floor: 4.6 });
      for (const [a, b] of [[[-7.3, 7.8], [7.3, 7.8]], [[-7.3, -6.8], [-7.3, 7.8]], [[7.3, -6.8], [7.3, 7.8]]]) balustrade(at(a[0], a[1]), at(b[0], b[1]), z + 4.6);
      box(...c, U, 8.6, 8.6, z + 4.6, top, plain(BRICK, BRICK)); for (const e of [-4.1, 0, 4.1]) { box(...at(e, 4.2), U, 0.7, 0.5, z + 4.6, top, plain(0xbb5a44)); box(...at(-4.2, e), U, 0.5, 0.7, z + 4.6, top, plain(0xbb5a44)); }
      for (let k = 0; k < 8; k++) for (const e of [-2, 2]) { const h = z + 7 + k * 3.8; box(...at(e, 4.36), U, 1.1, 0.12, h, h + 2, plain(0xf4eee2)); box(...at(e, 4.45), U, 0.55, 0.1, h + 0.2, h + 1.7, plain(0x3b3430)); box(...at(-4.36, e), S, 1.1, 0.12, h, h + 2, plain(0xf4eee2)); box(...at(-4.45, e), S, 0.55, 0.1, h + 0.2, h + 1.7, plain(0x3b3430)); }
      box(...c, U, 10.2, 10.2, top, top + 1, white); box(...c, U, 8.6, 8.6, top + 1, top + 7, { wall: Wall.ARCHES, wc: 0xf6ece4, rc: WHITE, floor: 6 }); box(...c, U, 10.2, 10.2, top + 7, top + 8, white);
      box(...c, U, 8.2, 8.2, top + 8, top + 13, plain(BRICK, BRICK)); box(...at(0, 4.15), U, 4.4, 0.14, top + 9, top + 12, plain(0xf0e2cc)); box(...at(-4.15, 0), S, 4.4, 0.14, top + 9, top + 12, plain(0xf0e2cc));
      box(...c, U, 9.4, 9.4, top + 13, top + 14, white); box(...c, U, 8.6, 8.6, top + 14, top + 14.2, { roof: Roof.HIP, slope: 2.5, wc: 0x56655c, rc: 0x56655c });
      turn(...c, [[top + 24.6, 0.5], [top + 25.6, 0.25], [top + 26.6, 0.65], [top + 28.2, 0.1]], GOLD);
      for (const [a, o] of [[9.5, 4], [9.5, 9], [4, 11], [-2, 11], [-9.5, 9]]) parasol(at(a, o), WHITE, 1.6); }
    // ---- the wings: four storeys of arched windows under dark flat roofs, white copings, rows of machines, two skylights each
    const coping = (p: P[], z: number) => { const q = offset(p, -0.35); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.6, 0.6, z, z + 0.7, plain(0xf4f1ea)); } };
    const lantern = (q: P, u: P, z: number, w = 9) => { box(...q, u, w, w, z, z + 1.6, { wall: Wall.RIBBON, wc: WHITE, rc: SLATE, floor: 1.6 }); box(...q, u, w + 0.6, w + 0.6, z + 1.6, z + 1.9, { roof: Roof.HIP, slope: 0.34, wc: 0xf4f1ea, rc: 0x7a827a }); };
    for (const [p, a, b] of [[WEST_WING, [17170, 6487.8], [17221.5, 6396.5]], [EAST_WING, [17307.5, 6543.5], [17360.5, 6451.9]]] as [P[], P, P][]) {
      const u = unit(a, b), n: P = [-u[1], u[0]], at = (d: number, o: number): P => [a[0] + u[0] * d + n[0] * o, a[1] + u[1] * d + n[1] * o];
      const z = block(p, 14, CREAM, SLATE, { wall: Wall.PALACE, floor: 3.5 }) + 14; coping(p, z);
      for (const d of [29, 77]) lantern(at(d, 0), u, z);
      for (let d = 7; d < 101; d += 6.4) { if (Math.abs(d - 29) < 7 || Math.abs(d - 77) < 7) continue; for (const o of [-1.2, 1.2]) box(...at(d, o), u, 1.3, 1.3, z, z + 0.9, plain(0xd9dcdb, 0xf4f4f0)); box(...at(d + 2.6, -3.6), u, 2, 0.5, z, z + 0.45, plain(0x8d918c)); }
      for (let d = 5; d < 102; d += 6.4) for (const h of [10.5, 7, 3.5]) for (const o of [-10.1, 10.1]) box(...at(d, o), u, 3.4, 1.1, z - h, z - h + 0.3, plain(WHITE));   // balconies
      block(rect(at(-3.6, 1), u, 7, 10), 4, 0xd9d4ca, 0x9aa09a);
    }
    { const z = block(EAST_BLOCK, 14, CREAM, SLATE, { wall: Wall.PALACE, floor: 3.5 }) + 14, u = unit([17341.5, 6416.7], [17377.5, 6436.7]); coping(EAST_BLOCK, z); lantern([17366, 6415.5], u, z, 8); lantern([17381, 6425.5], u, z, 6); plant(EAST_BLOCK, z, 7, 6103); box(17359.5, 6411, u, 16, 6, z, z + 1, plain(0xd9d4ca, 0xc9c5bc)); board(17372, 6404.5, z + 0.8, "DUCALE", 1.2, LEAD, WHITE); }
    board(17221.8, 6395.4, heightAt(17221, 6397) + 14.6, "DUCALE", 1.2, LEAD, WHITE);
    // the walks over the canals, to the doors
    for (const [a, b] of [[[17193.5, 6468], [17204, 6474.5]], [[17219, 6424.5], [17229.5, 6430.5]], [[17304, 6512], [17315, 6518]], [[17330, 6466], [17341, 6472.5]]] as [P, P][]) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), 12, 3, heightAt(...a), heightAt(...a) + 0.35, plain(0xd9d4ca, 0xe9e2d4));
    // ---- the lagoon: the round bar under its cream cone, thatched cabanas round the island, the Rialto bridge
    { const c: P = [17274.8, 6453.5], z = heightAt(...c); turn(...c, [[z, 6], [z + 0.4, 6]], 0xf0e8d8); turn(...c, [[z + 0.4, 3], [z + 1.5, 3]], 0x8a6242); turn(...c, [[z + 1.5, 3.3], [z + 1.7, 3.3]], WHITE);
      for (let k = 0; k < 8; k++) { const q: P = [c[0] + Math.cos(k * 0.785) * 5.2, c[1] + Math.sin(k * 0.785) * 5.2]; rod(q, z, q, z + 3.6, 0.14, 0xf4f1ea); }
      turn(...c, [[z + 3.5, 7.4], [z + 4, 7], [z + 5.4, 3.6], [z + 7, 1.4], [z + 7.8, 0.6]], 0xf1e6cc); turn(...c, [[z + 7.8, 0.8], [z + 9.6, 0.06]], 0x3f7a62);
      for (let k = 0; k < 9; k++) { const a = 2.6 + k * 0.42; person(c[0] + Math.cos(a) * 4, c[1] + Math.sin(a) * 4, 6110 + k); } }
    for (const q of [[17303.3, 6450], [17305, 6444.5], [17305, 6439.5], [17302.5, 6436], [17297, 6435.5], [17291.5, 6431], [17291, 6424.5], [17292.5, 6419]] as P[]) { cabin(q, unit([17290, 6445], q), 3.6, THATCH); box(q[0], q[1] - 1.9, [1, 0], 0.5, 0.2, heightAt(...q) + 0.4, heightAt(...q) + 2.6, plain(0xf8f6f0)); }
    { const a: P = [17293.5, 6413.5], b: P = [17322, 6426.2], u = unit(a, b), n: P = [-u[1], u[0]], z = heightAt(17308, 6419), l = 31.2, at = (t: number, o: number): P => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o], rise = (t: number) => z + 0.3 + Math.sin((t / l) * Math.PI) * 2.6;
      for (let t = 0.6; t < l; t += 1.2) { const h = rise(t); box(...at(t, 0), u, 1.3, 6, h, h + 0.5, plain(WHITE, 0xd9d4ca)); for (const o of [-3, 3]) box(...at(t, o), u, 1.3, 0.3, h + 0.5, h + 1.35, plain(0xfaf9f6, 0xfaf9f6, { airy: true })); box(...at(t, 0), u, 1.3, 4.6, h + 4.1, h + 4.5, plain(WHITE, 0x9fb0a6)); }
      for (let t = 1.2; t < l; t += 2.6) for (const o of [-2.2, 2.2]) { const q = at(t, o); rod(q, rise(t) + 0.5, q, rise(t) + 4.2, 0.22, 0xfaf9f6); }
      box(...at(l / 2, 0), u, 6.4, 6, rise(l / 2) + 4.5, rise(l / 2) + 5.8, { wall: Wall.ARCHES, wc: WHITE, rc: WHITE, floor: 1.6 }); box(...at(l / 2, 0), u, 7, 6.6, rise(l / 2) + 5.8, rise(l / 2) + 6, { roof: Roof.HIP, slope: 0.4, wc: 0xf4f1ea, rc: 0x9fb0a6 });
      for (const t of [0.5, l - 0.5]) box(...at(t, 0), u, 1.6, 7, z - 0.8, z + 1, white); }
    fountain([17317.5, 6405], 2);
    // ---- the four villas in the garden, two storeys under slate
    for (const [q, l, w, u] of [[[17264.5, 6391.5], 13, 9, SEAWARD], [[17250, 6374], 15, 8, ALONG], [[17284, 6372], 13, 10, SEAWARD], [[17286, 6358.5], 14, 9, ALONG]] as [P, number, number, P][]) { const z = block(rect(q, u, l, w), 6.2, 0xf4f1ea, 0x6e6a66, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.34, floor: 3.1 }); box(q[0] + u[0] * 2, q[1] + u[1] * 2, u, 3, 3, z + 6.2, z + 8, { roof: Roof.HIP, slope: 0.4, wc: WHITE, rc: 0x6e6a66 }); }
    for (const q of [[17253, 6384], [17262, 6377.5], [17252.5, 6362], [17264, 6369]] as P[]) lounger(q, SEAWARD);
    block(rect([17267.5, 6346], ALONG, 5, 3.4), 2.6, 0xd9cdb8, 0x6e6a66, { roof: Roof.HIP, slope: 0.4 }); playground([17268, 6342], 5, 6120);
    // ---- the aquapark: a splash castle in the small pool, the steel tower, straight lanes, spirals, loops and the long blue wave
    { const z = heightAt(17350, 6374); for (const [x, y, h, c] of [[17350, 6377, 5, 0x2f8fc0], [17346.5, 6372, 3.6, 0xd9482f], [17354, 6373, 3.4, 0x3f9a4f]]) { for (const e of [-1, 1]) for (const f of [-1, 1]) rod([x + e, y + f], z, [x + e, y + f], z + h, 0.12, 0xf0b23c); box(x, y, ALONG, 2.6, 2.6, z + h * 0.55, z + h * 0.62, plain(0xf0c33c)); turn(x, y, [[z + h, 2.1], [z + h + 0.3, 1.9], [z + h + 1.7, 0.15]], c); }
      slide([[17350, 6377, 2.8], [17345.5, 6378, 1.4], [17344.5, 6373, 0.3]], 0xd9482f, 1); slide([[17350, 6376, 2.8], [17354, 6379.5, 1.5], [17357.5, 6376, 0.3]], 0xf0c33c, 1); }
    { const t: P = [17409, 6377], z = heightAt(...t);
      for (const [x, y] of [[17405.5, 6373], [17412.5, 6373], [17405.5, 6381], [17412.5, 6381], [17405.5, 6377], [17412.5, 6377]]) rod([x, y], z, [x, y], z + 14.6, 0.22, 0xb9bec1);
      for (const h of [6, 9.5, 12]) box(...t, OLYMPIC_U, 8, 9, z + h, z + h + 0.35, plain(0xc9ced0, 0xd9dcdb)); box(17414.6, 6380, OLYMPIC_U, 3, 7, z, z + 12, { wall: Wall.DECKS, wc: 0xc9ced0, rc: 0xd9dcdb, floor: 2 });
      canopy(rect(t, OLYMPIC_U, 7, 8), 14.8, 0xe9e4da, { roof: Roof.HIP, slope: 0.4 }, 0xc9ced0);
      // six racing lanes side by side
      const lane = unit([17406, 6376], [17375, 6358]), side: P = [-lane[1], lane[0]];
      for (const [k, c] of [0xf4f1ea, 0xe8652f, 0x2f6fae, 0x2f6fae, 0xf4f1ea, 0xf0b23c].entries()) { const o = (k - 2.5) * 1.55, at = (d: number, h: number): [number, number, number] => [17406 + lane[0] * d + side[0] * o, 6376 + lane[1] * d + side[1] * o, h]; slide([at(0, 9.6), at(8, 8), at(17, 4.6), at(24, 2.8), at(30, 0.9), at(35, 0.3)], c, 1.25); }
      slide([[17409, 6381, 12.2], [17402, 6386, 10.5], ...coil([17394, 6384], 4.4, 40, 1.4, 9.6, 5.5), ...coil([17384.5, 6377], 4.2, 60, -1.2, 4.6, 2.2), [17378, 6367, 0.9], [17374, 6362, 0.3]], 0xf0a020, 1.6, true);
      slide([[17409, 6380, 12.2], ...coil([17402, 6383], 3.6, 30, 1.2, 11, 7), ...coil([17392, 6377], 3.4, 20, -1.3, 6.4, 3), [17380, 6366, 0.8], [17375.5, 6362, 0.3]], 0xd23b2e, 1.5, true);
      slide([[17407, 6374, 9.6], ...coil([17401, 6369], 3.8, 90, 1, 8.6, 5.6), ...coil([17392, 6366], 3.6, 40, -1, 5, 2.4), [17384, 6357, 1], [17377, 6355, 0.3]], 0x49b06a, 1.4, true);
      slide([[17412, 6381, 12.2], [17420, 6379, 11], [17424.5, 6371, 9.4], [17420.5, 6363, 7], [17412, 6359, 3.2], [17403, 6354, 0.9], [17396, 6350, 1.4], [17389, 6346, 3.6], [17383, 6343, 7]], 0x2f7fd0, 3); for (const q of [[17384, 6343.6], [17390, 6347]] as P[]) rod(q, heightAt(...q), q, heightAt(...q) + 6, 0.2, 0xb9bec1); }
    block(rect([17365, 6386], ALONG, 6, 4), 3, 0xf4f1ea, 0x7a827a, { roof: Roof.HIP, slope: 0.3 }); block(rect([17387, 6347.5], OLYMPIC_U, 26, 2.6), 2.8, 0xf4f1ea, 0xd9d4ca);
    // ---- the Olympic pool's lane lines, its changing huts
    { const n: P = [-OLYMPIC_U[1], OLYMPIC_U[0]]; for (let o = -10; o <= 10; o += 2.5) paint(rect([OLYMPIC[0] + n[0] * o, OLYMPIC[1] + n[1] * o], OLYMPIC_U, 44, 0.55), C.COBALT, c => c === C.WATER); for (let o = -10; o <= 10; o += 2.5) box(OLYMPIC[0] + n[0] * o - OLYMPIC_U[0] * 25.6, OLYMPIC[1] + n[1] * o - OLYMPIC_U[1] * 25.6, OLYMPIC_U, 0.9, 0.8, heightAt(...OLYMPIC), heightAt(...OLYMPIC) + 0.6, plain(0xd9d4ca, 0x2f6fae)); }
    for (const [x, y] of [[17365.5, 6315], [17371.5, 6305], [17378.5, 6292.5]]) block(rect([x, y], SEAWARD, 8, 6), 3, 0xf4f1ea, 0x8f9a92, { roof: Roof.HIP, slope: 0.3 });
    // ---- the evening ground: a black stage with its name, rows of white chairs, the white hall with its skylights
    { const p = ccw([[17338, 6302], [17350.2, 6309.5], [17356.2, 6299.8], [17344, 6292.4]]), z = block(p, 5, 0x2e2f33, 0x8a949a, { roof: Roof.METAL }); board(17350, 6292.6, z + 2.4, "DUCALE", 1.1, WHITE, 0x2e2f33); }
    { const u: P = [0.874, 0.485], v: P = [0.485, -0.874]; for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) box(17342 + u[0] * i * 1.9 + v[0] * j * 1.8, 6287 + u[1] * i * 1.9 + v[1] * j * 1.8, u, 0.8, 0.8, heightAt(17349, 6282), heightAt(17349, 6282) + 0.8, plain(0xd9d4ca, 0xfaf9f6)); }
    { const p = ccw([[17270.8, 6322.5], [17295.5, 6336.6], [17303.2, 6321.6], [17279.5, 6308.8]]), z = block(p, 5.4, 0xf4f1ea, 0xeeeae0, { wall: Wall.GLASS }); coping(p, z + 5.4); const u = unit([17270.8, 6322.5], [17295.5, 6336.6]); for (const q of [[17278.3, 6320.8], [17283.5, 6323.8], [17288.5, 6326.8], [17294, 6329.8], [17280.8, 6316.2], [17286, 6319], [17291.2, 6322.5], [17296.5, 6325.5]] as P[]) box(...q, u, 2.8, 2.8, z + 5.4, z + 5.6, plain(0x9aa4a6, 0xa9b4b8)); }
    block(ccw([[17274.5, 6292.5], [17282.2, 6296.4], [17287.3, 6286.2], [17280, 6282]]), 3.6, 0xf4f1ea, 0x8f9a92);
    for (const q of [[17311, 6308], [17314.5, 6302], [17318, 6297.5], [17322, 6293]] as P[]) canopy(rect(q, SEAWARD, 4, 4), 2.8, WHITE, { roof: Roof.TENT, slope: 0.55 });
    // the à la carte restaurants with their curved front, the café's umbrellas, the round gazebo, the booths along the walk
    { const p = ccw([[17326, 6318], [17333, 6326], [17344.5, 6328.5], [17354.5, 6313], [17345, 6307], [17334, 6308]]), z = block(p, 4.6, 0xf0e6d2, 0x9a968c, { wall: Wall.GLASS }); plant(p, z + 4.6, 5, 6104); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const q: P = [17316.5 + i * 3.6 + j * 1.6, 6334.5 + i * 2 - j * 3.1]; if ((i * 3 + j) % 7 !== 6) { table(q, 0x9a7a5a, i + j); canopy(rect(q, ALONG, 2.4, 2.4), 2.4, (i + j) % 3 ? 0x8a6a52 : 0xf4efe2, { roof: Roof.TENT, slope: 0.3 }); } }
    { const q: P = [17321, 6346], z = heightAt(...q); turn(...q, [[z, 0.8], [z + 3, 0.6]], 0x8a6242); turn(...q, [[z + 3, 5.4], [z + 3.4, 5.2], [z + 5.2, 0.3]], 0xf1e6cc); }
    for (let k = 0; k < 7; k++) canopy(rect([17311 + k * 3.4 * 0.62, 6328 - k * 3.4 * 0.78], [0.62, -0.78], 3.2, 2.6), 3, 0xe9a640, { roof: Roof.HIP, slope: 0.4 }, 0x8a6242);
    for (const [x, y, l, w] of [[17366, 6314, 7, 5], [17370.5, 6305, 8, 5], [17363, 6268, 9, 7]]) block(rect([x, y], SEAWARD, l, w), 3, 0xe9e4da, 0x8a918c, { roof: Roof.HIP, slope: 0.3 });
    { const q: P = [17359.5, 6325], z = heightAt(...q); turn(...q, [[z, 0.3], [z + 3, 0.3]], 0xf0c33c); for (let k = 0; k < 8; k++) box(q[0] + Math.cos(k * 0.785) * 2.6, q[1] + Math.sin(k * 0.785) * 2.6, [1, 0], 1.1, 1.1, z + 0.5, z + 1.4, plain(k % 2 ? 0xd9482f : 0xf0b23c)); turn(...q, [[z + 3, 3.4], [z + 4.6, 0.2]], 0xd9482f); }
    // ---- the restaurants towards the beach under brown hipped roofs, their machines on the flat parts
    for (const [p, h, c] of [
      [[[17391, 6199], [17407, 6217], [17421, 6197], [17405, 6182]], 5, 0x82766c], [[[17385, 6210], [17398, 6224], [17407, 6217], [17391, 6199]], 4.2, 0xa8a69e],
      [[[17417.5, 6224], [17428, 6231.5], [17436, 6219], [17424, 6210]], 4.4, 0xa8a69e], [[[17424, 6210], [17436, 6219], [17442.5, 6207], [17431, 6200]], 4.8, 0x82766c],
      [[[17439, 6222.5], [17454, 6232.5], [17462.5, 6217.5], [17447, 6209.5]], 4.8, 0x7d7268], [[[17398, 6270], [17418, 6281], [17427.5, 6263], [17408, 6252]], 6, 0x7d7268],
    ] as [P[], number, number][]) block(ccw(p), h, 0xf0e6d2, c, c === 0xa8a69e ? { wall: Wall.GLASS } : { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 });
    { const p = ccw([[17394, 6279.5], [17414.5, 6290], [17419, 6281.5], [17398, 6270.5]]), z = block(p, 4.4, 0xe9e4da, 0x8aa096); plant(p, z + 4.4, 14, 6105); }
    plant([[17388, 6209], [17397, 6219], [17404, 6215], [17394, 6204]], heightAt(17396, 6212) + 4.2, 4, 6106);
    for (const [x, y, l, w] of [[17473.5, 6245, 9, 7], [17486, 6250, 6, 5]]) block(rect([x, y], ALONG, l, w), 3.4, 0xd9cdb8, 0x7d7268, { roof: Roof.HIP, slope: 0.4 });
    for (let k = 0; k < 24; k++) table([17388 + (k % 8) * 3.6 + Math.floor(k / 8) * 1.6, 6179 + (k % 8) * 2 - Math.floor(k / 8) * 3 + 2], 0xf4efe2, k);
    // ---- the gate, the glass triangle in the drive, the service sheds, the little theatre in the pines
    { const z = block(rect([17166, 6631], ALONG, 6, 6), 4, WHITE, 0xd9d4ca, { wall: Wall.ARCHES }); board(17168, 6627.5, z + 4.2, "DUCALE", 1.1, LEAD, WHITE); }
    canopy(ccw([[17191.5, 6572.5], [17204, 6560.5], [17193.5, 6558.5]]), 3.6, 0x9fb6c0, { roof: Roof.GLASSHOUSE });
    block(ccw([[17181, 6610.5], [17197.5, 6618.5], [17205.5, 6601], [17190, 6592.5]]), 7, 0xf2ead8, 0xe3e0d8, { wall: Wall.PALACE, floor: 3.5 });
    { const p = ccw([[17200.6, 6605], [17212.5, 6610.5], [17236, 6578], [17226, 6571], [17218, 6570]]), z = block(p, 7.4, 0xf2ead8, 0xd9d5cc, { wall: Wall.RIBBON }); plant(p, z + 7.4, 12, 6107); }
    coach(17240, 6592, [0.62, -0.78], 61, 0xf4f5f3);
    { const c: P = [17139, 6553], z = heightAt(...c); seats(c, 9, 20, 38, 192, 8, 0xdcb9a8, 0.42); paint(arc(c, 9, 0, 350, 24), C.SLATE); const p = ccw([[17131, 6552.5], [17148, 6558.5], [17157.5, 6553], [17155, 6543], [17137, 6539.5], [17130, 6544]]); prism(p, z - 0.8, z + 0.9, plain(0x55565a, 0x6a6460)); canopy(ccw([[17133.5, 6551.5], [17149.5, 6557], [17154.5, 6544.5], [17138, 6540.5]]), 6, WHITE, { roof: Roof.PLAIN }); }
    { const c: P = [17124, 6599.5], z = heightAt(...c); turn(...c, [[z, 6], [z + 2.6, 6]], 0xd9d5cc); turn(...c, [[z + 2.6, 7], [z + 5.6, 0.3]], 0xc4c1ba); block(rect([17117, 6591], ALONG, 9, 7), 3, 0xe9e4da, 0xf4f1ea); }
    block(rect([17158.5, 6511], SEAWARD, 12, 9), 3.6, 0xf2ead8, 0x8f9a92, { roof: Roof.HIP, slope: 0.34 }); canopy(rect([17181.5, 6511.5], U, 7, 6), 3, 0xf4f1ea);
    // white round tent on the lawn beside the aquapark walk
    { const q: P = [17330, 6276], z = heightAt(...q); if (s.clear(...q, 3)) { turn(...q, [[z + 2.6, 4.6], [z + 3, 4.4], [z + 5.6, 0.2]], 0xf8f6f0); for (let k = 0; k < 6; k++) { const a: P = [q[0] + Math.cos(k) * 3.8, q[1] + Math.sin(k) * 3.8]; rod(a, z, a, z + 2.8, 0.1, 0xd9d4ca); } } }
    // ---- the beach: thatched cabanas with white curtains, the bar, the flags
    for (let k = 0; k < 11; k++) { const q: P = [17440.5 + k * 5.1, 6195.5 + k * 3.03]; cabin(q, SEAWARD, 3.8, THATCH); for (const e of [-1.7, 1.7]) box(q[0] + ALONG[0] * e, q[1] + ALONG[1] * e, ALONG, 0.4, 0.2, heightAt(...q) + 0.4, heightAt(...q) + 2.6, plain(0xf8f6f0)); lounger([q[0] + 2.6, q[1] - 4.6], SEAWARD); lounger([q[0] + 3.8, q[1] - 3.9], SEAWARD); }
    canopy(rect([17436, 6189], ALONG, 9, 5), 3, 0x9c805a, { roof: Roof.HIP, slope: 0.5 }, 0x8a6242); s.flags([[17420, 6170], [17414, 6166]], 3);
    // ---- the pier: thatched parasols down both sides, two rows of cabanas on its head
    { const a: P = [17425, 6185], u = unit(a, [17482, 6090]), n: P = [-u[1], u[0]];
      for (let d = 14, k = 0; d < 101; d += 4.4, k++) for (const e of [-1, 1]) shade([a[0] + u[0] * d + n[0] * e * 2, a[1] + u[1] * d + n[1] * e * 2], [n[0] * e, n[1] * e], "thatch", 0xb89a70, 6200 + k * 2 + e); }
    { const u: P = [0.866, 0.5]; for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) { const q: P = [17476.2 + u[0] * k * 5.3 - j * 3.4, 6081 + u[1] * k * 5.3 + j * 5.8]; if (k === 2 && j === 1) continue; cabin(q, SEAWARD, 4, THATCH); for (const e of [-2, 2]) rod([q[0] + u[0] * e + SEAWARD[0] * 2, q[1] + u[1] * e + SEAWARD[1] * 2], 1.2, [q[0] + u[0] * e + SEAWARD[0] * 2, q[1] + u[1] * e + SEAWARD[1] * 2], 3.6, 0.35, 0xf8f6f0); } }
    for (const q of [[17446, 6148], [17462, 6121]] as P[]) person(...q, Math.round(q[1]));
    crowd(ccw([[17225, 6488], [17248, 6498], [17292, 6492], [17322, 6450], [17322, 6425], [17232, 6425]]), 40, 61); crowd(ccw([[17340, 6386], [17385, 6394], [17375, 6332], [17340, 6358]]), 18, 62); crowd(ccw([[17350, 6145], [17430, 6190], [17440, 6170], [17365, 6130]]), 22, 63); crowd(PIER_HEAD, 8, 64);
  },
};
