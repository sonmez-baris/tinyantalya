// Saturn Palace Resort: a V of white and rose storeys round a black glass drum that carries a golden Saturn, the fourteen-storey tower at the end
// of its terraced wing, the chevron pool with a boardwalk down its middle, the stone theatre, the slides and two piers. Read off satellite
// images of 2026; looks from photographs of 2024 and 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, type Pool, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf3eee4, ROSE = 0xb58b7e, TOWER = 0x8e5a4e, MANSARD = 0x7c5149, GOLD = 0xe8d190, COPPER = 0xc9783f, NIGHT = 0x34465a, TEAL = 0x5fc4c4, THATCH = 0x9c8262, TIMBER = 0x8a5f42;
/** Down the long pool towards the sea, and along the shore. */
const DOWN: P = [0.5, -0.866], ALONG: P = [0.866, 0.5];

// ---- water
/** The pool in the crook of the V, its little square one, and the two lobes of the chevron pool. */
const CRESCENT: P[] = [[16123.2, 5810], [16127, 5815], [16131.5, 5816.7], [16136.8, 5812.4], [16145, 5808.2], [16153, 5807.6], [16160.3, 5808.2], [16167.4, 5810.6], [16174.4, 5800.6], [16173, 5798.6], [16127.4, 5798.6], [16125, 5804]];
const WEST_LOBE: P[] = [[16232.4, 5747.9], [16237.5, 5751.2], [16243.1, 5748.3], [16249.4, 5746.7], [16253.4, 5742], [16255.6, 5737], [16261.9, 5730.8], [16265, 5725.8], [16268.8, 5720.8], [16272.5, 5715.8], [16276.9, 5708.9], [16282.5, 5700.4], [16277.8, 5697.5], [16271.3, 5707], [16263.8, 5715], [16260, 5720.8], [16251.9, 5725], [16247.2, 5733.9], [16245.6, 5738.9], [16242.5, 5742], [16234.4, 5745.8]];
const EAST_LOBE: P[] = [[16250.3, 5761], [16255.6, 5764.6], [16257, 5757], [16258.4, 5751.4], [16265.6, 5745.8], [16271.3, 5738.3], [16271.6, 5732], [16274.4, 5727], [16280.6, 5717], [16284.4, 5712.6], [16289.4, 5705.8], [16285, 5702.6], [16278.1, 5712], [16270.6, 5722], [16263, 5731], [16254, 5743], [16251.5, 5747], [16251.3, 5753]];
/** The slides' two pools and the children's one with its tiled floor. */
const PLUNGE: P[] = [[16262.7, 5665.9], [16269.5, 5666.2], [16274.7, 5661.5], [16276.3, 5656.7], [16273.1, 5648.9], [16276.4, 5641.8], [16267.7, 5635.6], [16261.4, 5644.7], [16261.9, 5650.3], [16261.3, 5653.9], [16266.1, 5657.1], [16261.2, 5664.9]];
const KIDNEY: P[] = curve([[16286.2, 5639], [16291.6, 5635.9], [16293.6, 5631.9], [16300.3, 5629.8], [16298.3, 5624.9], [16295.3, 5621.4], [16290.3, 5624.9], [16285.1, 5630.3], [16283.7, 5635]], 3);
const SPLASH: P[] = curve([[16313, 5654], [16319, 5656], [16327.8, 5649], [16336.3, 5637.8], [16335.3, 5630.5], [16327, 5626], [16320.5, 5630], [16316.7, 5641], [16312, 5648]], 4);

/** White chevrons' dark stripes across a lobe, two metres and a half apart. */
const chevrons = (lobe: P[]): Pool[] => {
  const out: Pool[] = [], mid = lobe.reduce((s, q): P => [s[0] + q[0] / lobe.length, s[1] + q[1] / lobe.length], [0, 0] as P);
  for (let a = -36; a <= 36; a += 3) {
    const l: P[] = [];
    for (let k = -14; k <= 14; k++) { const t = k * 1.3, z = k & 1 ? 0.75 : -0.75; l.push([mid[0] + DOWN[0] * (a + z) + ALONG[0] * t, mid[1] + DOWN[1] * (a + z) + ALONG[1] * t]); }
    for (let k = 0; k + 1 < l.length; k++) if (inside(lobe, ...l[k]) && inside(lobe, ...l[k + 1])) for (const p of thick([l[k], l[k + 1]], 0.62, false)) out.push({ p, c: C.COBALT, rim: 0, bathers: false });
  }
  return out;
};

// ---- the house
/** The two arms of the V, the whole of it, and its sea side. */
const WEST_ARM: P[] = ccw([[16127, 5841], [16138, 5820], [16144, 5815.6], [16150, 5814], [16147, 5839.5], [16139, 5851.5], [16130, 5850.5]]), EAST_ARM: P[] = ccw([[16150, 5814], [16154, 5813], [16162, 5815], [16170, 5821.5], [16180.5, 5832], [16172.5, 5846], [16161, 5839], [16154, 5841], [16147, 5839.5]]);
const DRUM: P[] = ccw([[16127, 5841], [16138, 5820], [16144, 5815.6], [16154, 5813], [16162, 5815], [16170, 5821.5], [16180.5, 5832], [16172.5, 5846], [16161, 5839], [16154, 5841], [16147, 5839.5], [16139, 5851.5], [16130, 5850.5]]);
const SEA_SIDE: P[] = [[16127, 5841], [16138, 5820], [16144, 5815.6], [16154, 5813], [16162, 5815], [16170, 5821.5], [16180.5, 5832]];
const DOME: P = [16153.2, 5830.5];
/** The wings that step down from the arms: to the west, and south-east towards the tower. */
const WEST_STEPS: [P[], number][] = [[[[16124, 5836], [16133, 5842.5], [16124, 5855], [16115, 5848.5]], 7], [[[16115.5, 5830], [16124, 5836], [16115, 5848.5], [16106.5, 5842.5]], 6], [[[16108, 5825], [16115.5, 5830], [16106.5, 5842.5], [16102, 5836]], 4]];
const EAST_STEPS: [P[], number][] = [[[[16170, 5823], [16182, 5808.5], [16195, 5819.5], [16182, 5842]], 8], [[[16182, 5808.5], [16193, 5796], [16206, 5807], [16195, 5819.5]], 7], [[[16193, 5796], [16204, 5786], [16218, 5797.5], [16206, 5807]], 6]];
const TALL: P[] = ccw([[16214, 5771], [16237, 5783.5], [16227, 5800], [16204, 5787]]);
/** The white awnings of the restaurant terraces at the tower's foot, two rows of bays. */
const TERRACES: P[][] = [[[16218, 5767], [16242, 5783], [16247, 5776], [16224, 5759.5]], [[16225, 5756], [16249, 5773.5], [16254.5, 5767.5], [16230.5, 5750]]];

// ---- garden and beach
/** The sandy way to the beach that runs between Saturn and Adalya. */
const LANE: P[] = [[16247, 5812], [16258, 5793], [16285, 5730], [16301, 5700], [16320, 5672], [16341, 5646], [16353, 5620], [16363, 5605], [16374, 5589], [16382, 5578], [16391, 5566], [16398, 5554]];
/** The theatre's middle, from which the benches rise towards the sea, and the chevron pool's boardwalk. */
const STAGE: P = [16257, 5709], BOARDWALK: [P, P] = [[16256.5, 5737.5], [16285, 5699.5]];
/** The beach's long canvas roofs: a corner, and how they lie. */
const AWNING: P = [16332.5, 5524], AU: P = [0.842, 0.54], AV: P = [0.54, -0.842];
const onBeach = (a: number, b: number): P => [AWNING[0] + AU[0] * a + AV[0] * b, AWNING[1] + AU[1] * a + AV[1] * b];
/** The piers: their walks and platforms. */
const WEST_WALK: P[] = [[16320.5, 5478.5], [16352.3, 5425]], WEST_HEAD: P[] = [[16342.6, 5420], [16360, 5430.4], [16371, 5410.2], [16353.9, 5400.6]];
const EAST_WALK: P[] = [[16391.5, 5508], [16407, 5486.5], [16421.5, 5466]], EAST_HEAD: P[] = [[16418.8, 5464.7], [16423.8, 5469], [16439, 5465.3], [16436, 5448], [16418.4, 5450.3]];
const EAST_DECK: P[] = [[16404, 5484], [16410.5, 5488.5], [16424.5, 5469], [16418.6, 5464.5]], JETTY: P[] = [[16419.3, 5514.3], [16421.8, 5515.5], [16434, 5492], [16431.5, 5490.7]];

/** A flume of `w` metres through points [x, y, height], in stripes of the colours given. */
const flume = (s: Stage, p: [number, number, number][], colours: number[], w: number, every = 4) => {
  const l = s.bend(p), end = l.at(-1)!, g = s.heightAt(end[0], end[1]);
  for (let i = 0; i + 1 < l.length; i++) {
    const [x0, y0, z0] = l[i], [x1, y1, z1] = l[i + 1];
    s.add({ k: "limb", from: [x0, y0, g + z0 + w / 2], to: [x1, y1, g + z1 + w / 2], r0: w / 2, r1: w / 2, c: colours[Math.floor(i / every) % colours.length], dark: true });
    if (i % 9 === 4 && z0 > 1.6) s.rod([x0, y0], s.heightAt(x0, y0), [x0, y0], g + z0, 0.18, 0xdfe3e4);
  }
};
/** A white roof of square cloth on four posts. */
const pavilion = (s: Stage, q: P, u: P, l: number, w: number, h: number, c = 0xf8f6f0) => {
  const z = s.heightAt(...q);
  for (const e of [-1, 1]) for (const f of [-1, 1]) s.rod([q[0] + u[0] * e * l * 0.46 - u[1] * f * w * 0.46, q[1] + u[1] * e * l * 0.46 + u[0] * f * w * 0.46], z, [q[0] + u[0] * e * l * 0.46 - u[1] * f * w * 0.46, q[1] + u[1] * e * l * 0.46 + u[0] * f * w * 0.46], z + h, 0.1, 0xd9d3c6);
  s.prism(rect(q, u, l, w), z + h, z + h + 0.3, { roof: Roof.PLAIN, wc: 0xc9c2b4, rc: c, airy: true });
};
/** Loungers in pairs along a line, a closed parasol or an open one between them. */
const sunbeds = (s: Stage, l: P[], look: P, open: boolean, step = 3.8) => walk(l, step, step / 2, (x, y) => {
  if (!s.clear(x, y, 0.8)) return;
  const n: P = [-look[1], look[0]], z = s.heightAt(x, y);
  for (const e of [-0.6, 0.6]) s.lounger([x + n[0] * e, y + n[1] * e], look, TEAL);
  s.turn(x + n[0] * 1.7, y + n[1] * 1.7, open ? [[z, 0.09], [z + 2.1, 0.09]] : [[z, 0.09], [z + 1.3, 0.3], [z + 2.5, 0.06]], 0xf4f1ea);
  if (open) s.turn(x + n[0] * 1.7, y + n[1] * 1.7, [[z + 2.1, 1.35], [z + 2.3, 1.3], [z + 2.8, 0.1]], 0xfaf8f2);
});

export const saturn: Resort = {
  name: "saturn", zone: ZONES.saturn,
  decks: [{ p: ccw([[16104, 5800], [16196, 5790], [16230, 5805], [16185, 5872], [16104, 5860]]) }],
  pools: [
    { p: CRESCENT }, { p: [[16171.5, 5810.6], [16175.6, 5813.5], [16181.5, 5805.9], [16177.4, 5803]] },
    { p: WEST_LOBE, c: C.AZURE, rim: 1 }, ...chevrons(WEST_LOBE), { p: EAST_LOBE, c: C.AZURE, rim: 1 }, ...chevrons(EAST_LOBE),
    { p: PLUNGE }, { p: KIDNEY }, { p: SPLASH, c: C.AZURE }, { p: arc([16299.5, 5612], 2.2, 0, 340, 14), c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [16331.5, 5597], u: DOWN, l: 34, w: 16.5, round: C.HARD, inner: C.CLAY },
    { kind: "football", at: [16350.5, 5599.5], u: DOWN, l: 31, w: 13 },
  ],
  lots: [{ l: [[16093, 5806], [16093, 5842]], full: 0.75 }],
  edges: [
    // the wall and hedge of the lane to the beach, the western walk's hedge, the garden wall on the north and west
    { l: [[16242.5, 5812], [16254, 5791], [16281, 5728], [16297, 5698], [16316, 5670], [16336, 5646], [16349, 5619], [16370, 5586], [16386, 5563], [16393, 5551]], kind: "wall", h: 1.6, c: 0xe6e0d4 },
    { l: [[16240.5, 5810], [16252, 5788], [16279, 5726], [16295, 5696], [16314, 5668], [16334, 5645], [16347, 5617], [16368, 5585], [16378, 5571]], kind: "hedge", h: 2.6, w: 2.6 },
    { l: [[16252, 5808], [16262, 5790], [16289, 5732], [16305, 5703], [16323, 5673], [16345, 5648], [16358, 5621], [16379, 5590], [16387, 5578]], kind: "hedge", h: 3, w: 2.4 },
    { l: [[16240, 5670], [16262, 5637], [16280, 5610], [16300, 5578], [16318, 5550]], kind: "hedge", h: 2.2, w: 2 }, { l: [[16238.5, 5708], [16238.5, 5673], [16244, 5663], [16282, 5604], [16319, 5546], [16327, 5520]], kind: "wall", h: 1.5, c: 0xe9e4da },
    { l: [[16090, 5788], [16188, 5788], [16196, 5782], [16212, 5757], [16226, 5736], [16238.5, 5712]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[16090, 5793], [16150, 5792], [16188, 5791]], kind: "hedge", h: 2, w: 2.4 },
    { l: [[16089.5, 5790], [16089.5, 5968]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[16090, 5969], [16157, 5969], [16157, 5912], [16190, 5862], [16214, 5830], [16240, 5816]], kind: "wall", h: 1.8, c: 0xe9e4da },
    // the courts' clipped hedges
    { l: [[16311, 5612], [16329, 5579], [16347, 5576]], kind: "hedge", h: 2.6, w: 1.6 },
  ],
  fields: [{ p: ccw([onBeach(2, 27), onBeach(46, 27), onBeach(46, 36), onBeach(2, 36)]), u: AU, dx: 4.4, dy: 4.6, kind: "bare", full: 0.75 }],
  piers: [{ p: ccw([...thick(WEST_WALK, 4, false)[0]]), rail: true }, { p: WEST_HEAD, rail: true }, ...thick(EAST_WALK, 3.8, false).map(p => ({ p, rail: true })), { p: EAST_DECK, rail: true }, { p: EAST_HEAD, rail: true }, { p: JETTY }],
  lamps: [[[16245, 5668], [16283, 5607], [16319, 5549]], [[16104, 5794], [16186, 5794]], [[16321, 5672], [16345, 5650]]],
  palmRows: [
    [[16124, 5795], [16180, 5794.5]], [[16178, 5816], [16190, 5800], [16204, 5783]], [[16226, 5747], [16232, 5737], [16238, 5729]], [[16319, 5618], [16305, 5578]], [[16314, 5582], [16322, 5562], [16334, 5545]],
    [[16136, 5882], [16127, 5897], [16121, 5912]],
  ],
  palms: [[16251, 5747], [16255.5, 5741], [16258.5, 5736], [16261, 5739], [16263, 5733], [16253.5, 5751], [16247, 5749], [16335, 5572], [16340, 5546], [16348, 5548], [16357, 5551], [16366, 5556], [16322, 5538]],
  tree: (x, y, r, k) => (y < 5546 || (y > 5755 && x > 16196 && y < 5800) || inside(TALL, x, y) ? null : y > 5800 && x > 16160 && x < 16240 ? (k < 0.6 ? "palm" : null) : y > 5846 ? (k < 0.6 ? "leaf" : "pine") : k < 0.42 && r < 3.4 ? "palm" : k < 0.55 ? "pine" : k < 0.62 ? "cypress" : "leaf"),

  ground({ paint, way, ring }) {
    // the forecourt, the drive down to it with its red kerb, the lawn beside it and the western service road
    paint(ccw([[16136, 5846], [16172, 5843], [16176, 5858], [16166, 5871], [16146, 5872], [16134, 5862]]), C.PAVERS);
    way([[16122, 5908], [16133, 5893], [16146, 5881], [16159, 5872], [16160, 5862]], 7.5, C.TARMAC); way([[16126.5, 5909], [16137, 5895], [16149, 5884], [16164, 5873], [16168, 5866]], 1.4, C.BRICKS); way([[16110, 5908], [16124, 5884], [16134, 5868], [16146, 5856]], 4.4, C.PAVERS);
    paint(ccw([[16142, 5889], [16151, 5879], [16167, 5872], [16168, 5880], [16157, 5891], [16148, 5895]]), C.LAWN);
    way([[16088, 5800], [16090, 5860], [16096, 5874], [16120, 5872]], 5, C.TARMAC); paint(ccw([[16090, 5876], [16103, 5876], [16103, 5910], [16090, 5910]]), C.PLAZA);
    // the approach from the road, the staff car park beside it, the delivery yard and a bare corner
    way([[16092, 5968], [16097, 5949], [16106, 5929], [16115, 5914], [16123, 5906]], 7.5, C.TARMAC);
    paint(ccw([[16106, 5968], [16131, 5968], [16132, 5928], [16129, 5917], [16118, 5930], [16110, 5946]]), C.PARKING);
    paint(ccw([[16130, 5938], [16132, 5903], [16152, 5903], [16156, 5938]]), C.CONCRETE); paint(ccw([[16133, 5940], [16155, 5940], [16155, 5967], [16133, 5967]]), C.SOIL);
    // stone round the pool in the crook, the yard behind the terraced wing
    paint(ccw([[16108, 5797], [16186, 5797], [16192, 5808], [16182, 5826], [16170, 5820], [16140, 5818], [16124, 5836], [16108, 5826]]), C.KORDON);
    paint(ccw([[16187, 5800], [16216, 5760], [16246, 5747], [16260, 5766], [16246, 5808], [16216, 5832], [16192, 5840]]), C.PLAZA);
    // the chevron pool's pale deck, the planting down its middle and the walk on to the theatre
    paint(ccw([[16226, 5750], [16244, 5755], [16252, 5767], [16261, 5765], [16268, 5750], [16295, 5708], [16294, 5700], [16282, 5692], [16270, 5694], [16266, 5701], [16250, 5718], [16240, 5734]]), C.PLAZA);
    paint(curve([[16250.5, 5749], [16256, 5745], [16262, 5736], [16266, 5729], [16261, 5729], [16254, 5737], [16249, 5744]], 3), C.BEDS);
    way(LANE, 5.6, C.DUNE);
    paint(arc(STAGE, 33, 232, 318, 20).concat([[16268, 5706], [16246, 5706]]), C.KORDON);
    // the slides' terraces, the walks between, the children's pool deck
    paint(ccw([[16244, 5640], [16262, 5622], [16286, 5612], [16304, 5622], [16302, 5642], [16292, 5668], [16278, 5678], [16262, 5674], [16248, 5664]]), C.KORDON);
    paint(ccw([[16307, 5626], [16322, 5620], [16340, 5626], [16339, 5642], [16328, 5657], [16312, 5660], [16304, 5646]]), C.PLAZA);
    way([[16270, 5694], [16285, 5684], [16296, 5668], [16304, 5654], [16306, 5638], [16306, 5622], [16312, 5612], [16323, 5617], [16341, 5622]], 3, C.KORDON);
    way([[16238, 5704], [16242, 5680], [16238, 5672]], 3, C.KORDON); way([[16296, 5700], [16318, 5668], [16332, 5650]], 2.4, C.KORDON);
    // the red walk along the western side down to the beach, lawns for games
    way([[16242, 5668], [16252, 5645], [16266, 5624], [16282, 5598], [16298, 5572], [16312, 5552], [16326, 5540], [16344, 5546]], 3, C.BRICKS);
    paint(ccw([[16284, 5607], [16300, 5620], [16316, 5600], [16325, 5580], [16340, 5560], [16321, 5545]]), C.LAWN);
    for (let k = 0; k < 5; k++) { const q: P = [16297 + k * 4.4, 5598 - k * 6.4]; paint(rect(q, unit([0, 0], [0.85, 0.52]), 7.5 - (k % 2) * 2, 1.4), C.PITCH); ring(arc([q[0] + 2.4, q[1] + 1.6], 0.5, 0, 340, 8), 0.3, C.RIM); }
    paint(ccw([[16330, 5612], [16345, 5621], [16349, 5615], [16334, 5606]]), C.SAND);
    // the beach garden round the restaurants, boards under the canvas roofs, the walks over the sand
    paint(ccw([[16318, 5544], [16336, 5552], [16362, 5570], [16376, 5570], [16378, 5552], [16366, 5548], [16340, 5530], [16328, 5530]]), C.LAWN);
    for (let j = 0; j < 5; j++) paint(ccw([onBeach(0, j * 5.3 - 0.4), onBeach(47, j * 5.3 - 0.4), onBeach(47, j * 5.3 + 3.6), onBeach(0, j * 5.3 + 3.6)]), C.BOARDS);
    way([[16374, 5564], [16381, 5540], [16388, 5518], [16392, 5507]], 3, C.BOARDS); way([[16355, 5551], [16376, 5561]], 2.6, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, footbridge, slide, coil, plant, flags, playground, crowd, plain, heightAt, outline, clear, cabin, lounger, palm, on } = s;
    const g = heightAt(16156, 5828), house = { wall: Wall.SCHOOL, wc: WHITE, floor: 3.2 };

    // ---- the V: nine storeys and a brown mansard with dormers, rose on the sea side's western half, round balconies all along it
    prism(WEST_ARM, g - 1, g + 29, { ...house, wc: ROSE, rc: 0xd6cfc4 }); prism(EAST_ARM, g - 1, g + 29, { ...house, rc: 0xd6cfc4 });
    prism(DRUM, g + 29, g + 30, plain(WHITE, MANSARD));
    prism(ccw([[16129, 5841], [16139, 5822], [16145, 5818], [16154, 5815.6], [16161.5, 5817.5], [16169, 5823.5], [16178, 5832.5], [16172, 5843], [16161, 5836], [16154, 5838], [16147, 5836.5], [16138.5, 5848], [16131, 5848]]), g + 30, g + 33, plain(MANSARD, 0x85594e));
    walk(SEA_SIDE, 5.4, 2.7, (x, y, dx, dy) => {
      for (let f = 3; f < 9; f++) turn(x + dy * 0.2, y - dx * 0.2, [[g + f * 3.2 - 0.6, 1.5], [g + f * 3.2 + 0.5, 1.5]], 0xfbf8f0);
      box(x + dy * 0.1, y - dx * 0.1, [dx, dy], 2, 1.5, g + 30, g + 32.2, plain(WHITE, 0x6c4740)); box(x + dy * 0.9, y - dx * 0.9, [dx, dy], 1.2, 0.15, g + 30.4, g + 31.6, plain(NIGHT));
    });
    // the two brown towers at the arms' ends, slit with black glass
    for (const [x, y, u] of [[16134.5, 5848.5, [0.62, 0.79]], [16175.5, 5843, [0.8, -0.6]]] as [number, number, P][]) {
      prism(rect([x, y], u, 10.5, 9), g - 1, g + 35, plain(TOWER, 0xa06c5c)); prism(rect([x, y], u, 11.4, 9.9), g + 35, g + 35.8, plain(0x7c4a40, 0xa06c5c));
      for (const e of [-2.4, 2.4]) { box(x + u[0] * e + u[1] * 4.55, y + u[1] * e - u[0] * 4.55, u, 1.5, 0.15, g + 2, g + 33.5, plain(0x242a33)); box(x + u[0] * e + u[1] * 4.6, y + u[1] * e - u[0] * 4.6, u, 0.2, 0.12, g + 2, g + 33.5, plain(0xd9d3c6)); }
      turn(x + 2, y + 1, [[g + 35.8, 0.7], [g + 37, 0.7]], 0xd9dcdb);
    }
    // the drum of black glass, and Saturn on it: a golden ring and a copper globe
    turn(...DOME, [[g - 1, 7], [g + 34.5, 7]], NIGHT);
    for (let f = 1; f < 11; f++) turn(...DOME, [[g + f * 3.2, 7.15], [g + f * 3.2 + 0.25, 7.15]], 0x6c7f94);
    turn(...DOME, [[g + 34.5, 6.4], [g + 35.3, 9.4], [g + 36.1, 9.5], [g + 36.7, 8.4], [g + 36.75, 0.2]], GOLD);
    turn(...DOME, [[g + 36.7, 2.6], [g + 37.6, 3.9], [g + 39, 4.3], [g + 40.4, 3.8], [g + 41.5, 2.5], [g + 42.1, 0.2]], COPPER);

    // ---- the wings that step down, their terraces roofed with dark glass, and the tower at the end of the eastern one
    for (const [p, n] of [...WEST_STEPS, ...EAST_STEPS]) {
      const q = ccw(p), h = g + n * 3.2;
      prism(q, g - 1.4, h, { ...house, rc: 0xe2dcd0 });
      prism(q, h, h + 0.5, plain(WHITE, 0xd9d2c6));
    }
    for (const [i, [p, n]] of EAST_STEPS.entries()) { const m: P = [p.reduce((a, q) => a + q[0] / 4, 0), p.reduce((a, q) => a + q[1] / 4, 0)], u: P = [0.66, -0.75]; prism(rect(m, u, 12, 10), g + n * 3.2 + 0.5, g + n * 3.2 + 2, { roof: Roof.PANEL, wc: 0x8d9aa0, rc: i % 2 ? 0x4a5663 : 0x55616e }); for (const e of [-6, -2, 2, 6]) box(m[0] + u[0] * e, m[1] + u[1] * e, [-u[1], u[0]], 10.4, 0.3, g + n * 3.2 + 2, g + n * 3.2 + 2.2, plain(0xd9d4ca)); }
    for (const [i, [p, n]] of WEST_STEPS.entries()) plant(p, g + n * 3.2 + 0.5, 3, 4101 + i);
    { const u = unit([16204, 5787], [16227, 5800]), n: P = [u[1], -u[0]], a: P = [16214, 5771], b: P = [16237, 5783.5], z = heightAt(16222, 5780), top = z + 44.8, face = unit(a, b), out: P = [face[1], -face[0]];
      prism(TALL, z - 1.4, top, { wall: Wall.SCHOOL, wc: WHITE, rc: 0x96706a, floor: 3.2 });
      prism(TALL, top, top + 1.5, plain(TOWER, 0x9a746c));
      // the sea face: three bays of balconies between two rose pilasters
      for (let f = 2; f < 14; f++) box((a[0] + b[0]) / 2 + out[0] * 0.55, (a[1] + b[1]) / 2 + out[1] * 0.55, face, 24, 1.2, z + f * 3.2, z + f * 3.2 + 0.9, plain(0xece4d6, 0xfbf8f0));
      for (const t of [0.34, 0.66]) box(a[0] + (b[0] - a[0]) * t + out[0] * 0.9, a[1] + (b[1] - a[1]) * t + out[1] * 0.9, face, 0.9, 0.9, z + 4, top + 1.5, plain(0xa9766e));
      // the narrow end with its column of small windows, lift house and parasols on the roof
      for (let f = 2; f < 14; f++) box(b[0] + u[0] * 4 - n[0] * 0.1, b[1] + u[1] * 4 - n[1] * 0.1, unit(b, [16227, 5800]), 2.2, 0.3, z + f * 3.2 + 0.7, z + f * 3.2 + 2.4, plain(NIGHT));
      box(16218.5, 5789, u, 6, 4.5, top + 1.5, top + 4, plain(0xd9d4ca, 0xc4beb2)); box(16221, 5792, u, 2.4, 1.6, top + 4, top + 5, plain(0xb9bec1));
      for (let k = 0; k < 4; k++) { const x = 16217.5 + k * 4.6, y = 5776.5 + k * 2.5; turn(x, y, [[top + 1.5, 0.08], [top + 3.4, 0.08]], 0xd9d4ca); turn(x, y, [[top + 3.4, 1.4], [top + 3.9, 0.1]], 0xfaf8f2); }
    }
    // the restaurant terraces under white cloth, and the long narrow awning beside the wing
    for (const p of TERRACES) { const [a, b, , d] = p, u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), v: P = [d[0] - a[0], d[1] - a[1]]; for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7; pavilion(s, [a[0] + u[0] * l * t + v[0] / 2, a[1] + u[1] * l * t + v[1] / 2], u, l / 7 - 0.25, Math.hypot(...v), 3.6); } }
    for (const p of TERRACES) walk([p[3], p[2]], 4, 2, (x, y) => table([x, y - 1.8], 0xf4f1ea, 0.55));
    for (let k = 0; k < 12; k++) pavilion(s, [16182.5 + k * 2.9, 5816 - k * 3.85], [0.6, -0.8], 4.4, 4, 3, 0xeee6d6);

    // ---- the low houses round about: the beige roof with its glass stair, the fish restaurant's brown fan, the striped service tent
    block(ccw([[16103.5, 5825.3], [16123.2, 5834.7], [16131, 5827], [16111.5, 5813.5]]), 7, 0xa9766a, 0xd8c6a8, { wall: Wall.RIBBON });
    slats(ccw([[16124, 5826], [16129, 5828], [16134, 5821], [16129, 5818]]), 5, 0x4a5663, 0.7);
    { const p = outline(1312624201); if (p.length > 2) { block(p, 3.6, 0xe9e2d4, 0x8d6a56, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.35 }); } }
    { const u: P = [0.52, -0.855], c: P = [16099, 5862]; block(rect(c, [0.855, 0.52], 17, 15), 4.4, 0xece7dc, 0xe9e2d4); const z = heightAt(...c) + 4.4; for (let k = -3; k <= 3; k++) box(c[0] + k * 2.4 * 0.855, c[1] + k * 2.4 * 0.52, u, 15, 1.2, z + 0.1, z + 0.5, plain(0xc4675a)); }
    block(ccw([[16170.5, 5862], [16175, 5865], [16214, 5812], [16209.5, 5809]]), 3.2, 0xece5d6, 0xe6d9bf);
    block(rect([16118, 5862], [0.83, 0.56], 9, 6), 3.4, 0xf1ece2, 0xb9795f, { roof: Roof.HIP, slope: 0.3 });
    // the porch: a striped canopy on white frames
    { const z = heightAt(16156, 5853); for (let k = 0; k < 6; k++) box(16151.2 + k * 1.75, 5853.5 - k * 0.14, [0.07, 1], 16, 1.75, z + 6, z + 6.5, plain(0xf4f1ea, k % 2 ? 0x6d625a : 0xe9e4da)); for (const [x, y] of [[16150.5, 5861], [16160.5, 5860.2], [16150, 5852], [16160, 5851]] as P[]) box(x, y, [1, 0], 0.9, 0.9, z, z + 6, plain(0xfaf9f6)); box(16155.5, 5861, [1, -0.08], 11.4, 0.8, z + 6.3, z + 7.6, plain(0xfaf9f6)); board(16155.5, 5862.2, z + 7.6, "SATURN PALACE", 1, 0x7c5149, 0xfaf9f6); }
    flags([[16135, 5878], [16147, 5872]], 5);
    canopy(rect([16168, 5867.5], [0.7, 0.71], 6, 3.4), 3, 0xf4f1ea); canopy(rect([16097, 5874], [1, 0], 11, 3.4), 2.6, 0x8a5a48);
    // the cars of the staff park, the lorries and the grey shed of the delivery yard
    { const { car, coach } = s; for (let k = 0; k < 6; k++) car(16111.5 + k * 2.7, 5963.5, [0, 1], 4200 + k); for (let k = 0; k < 6; k++) { if (k !== 3) car(16110.5, 5958 - k * 2.6, [1, 0], 4210 + k); car(16128, 5958 - k * 2.6, [1, 0], 4220 + k); if (k % 2 === 0) car(16119, 5955 - k * 2.6, [1, 0], 4230 + k); } for (let k = 0; k < 8; k++) car(16115.5 + k * 1.75, 5940 - k * 2.3, [0.8, 0.6], 4240 + k);
      coach(16147, 5921.5, [1, -0.05], 12, 0xf4f5f3); car(16149, 5913.5, [1, 0], 4250, 0xf4f4f0); car(16151, 5909.5, [1, 0], 4251, 0xf4f4f0);
      block(rect([16143.5, 5935], [1, 0], 20, 5.6), 3.2, 0xd9d4ca, 0x9aa0a4, { roof: Roof.METAL }); }
    // the little fair north of the service tent
    playground([16096, 5892], 7, 4111); turn(16096, 5903, [[heightAt(16096, 5903), 0.4], [heightAt(16096, 5903) + 3, 0.4], [heightAt(16096, 5903) + 3.4, 3.6], [heightAt(16096, 5903) + 5.4, 0.2]], 0xd9482f);

    // ---- the pool in the crook: an arched bridge between the two waters, turquoise beds, palms under the drum
    footbridge([16167, 5812], [16176.5, 5799.5], 2.6, 1.1, 0xc9b9a0, 0xfaf9f6);
    sunbeds(s, [[16130, 5796], [16170, 5796]], [0, 1], false); sunbeds(s, [[16119.5, 5812], [16121.5, 5800]], [1, 0], false);
    sunbeds(s, [[16136, 5818], [16146, 5813], [16156, 5812], [16166, 5815]], [0, -1], false, 3.2);
    for (const q of [[16131, 5819.5], [16141, 5813.8], [16150, 5811.8], [16161, 5812.6], [16170, 5817]] as P[]) palm(q, 5.5);
    for (let k = 0; k < 9; k++) table([16112 + (k % 3) * 3.6, 5807 - Math.floor(k / 3) * 3.4], 0xf4f1ea, k);

    // ---- the chevron pool: the boardwalk down its middle, a shelter at its head, white roofs along the east, parasols round both lobes
    footbridge(...BOARDWALK, 3, 0.15, TIMBER, TIMBER);
    canopy(ccw(arc([16256, 5739], 3.4, 0, 300, 6)), 3.2, TIMBER, { roof: Roof.TENT, slope: 0.45 });
    for (let k = 0; k < 13; k++) pavilion(s, [16265.6 + k * 2.3, 5755.5 - k * 4], DOWN, 3.6, 2.8, 2.5);
    sunbeds(s, [[16261, 5757], [16268, 5744], [16274.5, 5736], [16277, 5728], [16284.5, 5717], [16292, 5706]], [-0.866, -0.5], true);
    sunbeds(s, [[16231, 5742.5], [16241, 5737], [16244, 5730], [16250, 5720], [16260, 5716], [16270.5, 5702], [16274, 5696]], ALONG, true);
    for (const q of [[16229, 5737], [16236, 5731], [16240, 5724], [16291, 5699], [16286, 5695]] as P[]) palm(q, 6.5);

    // ---- the theatre: the stage under its brown roof with the name over it, wooden benches rising towards the sea, a stone wall with arches behind
    { const z = heightAt(...STAGE), stone = 0xc9b8a0;
      prism(ccw([[16246.5, 5704], [16267.5, 5704], [16266, 5712], [16257, 5715], [16249, 5712]]), z - 0.5, z + 6.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.16, wc: 0x5a3f36, rc: 0x8d5f4a });
      box(16257, 5703.7, [1, 0], 14, 0.3, z + 1, z + 5, plain(0x23262b)); for (const e of [-8.6, 8.6]) box(16257 + e, 5703.5, [1, 0], 2.6, 0.3, z + 1.2, z + 4.8, plain(0x3f6f95));
      prism(ccw([[16247, 5699], [16267, 5699], [16267.5, 5704], [16246.5, 5704]]), z - 0.5, z + 1, plain(0x6a5348, 0x9a7a62));
      board(16257, 5703, z + 5.4, "SATURN PALACE", 1, 0xf4f1ea, 0x3a302c);
      for (let k = 0; k < 8; k++) { const a = arc(STAGE, 13 + k * 1.75, 236, 304, 14), b = arc(STAGE, 14.3 + k * 1.75, 236, 304, 14); for (let j = 0; j < 14; j++) if (j % 5 !== 4) prism(ccw([a[j], a[j + 1], b[j + 1], b[j]]), z - 0.5, z + 0.5 * (k + 1), plain(0x8a5a38, k % 2 ? 0xc08a56 : 0xb47c4a)); }
      const o = arc(STAGE, 30, 234, 306, 9), i = arc(STAGE, 27, 234, 306, 9);
      for (let k = 0; k < 9; k++) prism(ccw([o[k], o[k + 1], i[k + 1], i[k]]), z - 0.8, z + 5.2, { wall: Wall.ARCHES, wc: stone, rc: 0xbfae96, floor: 5 });
      block(rect([16257, 5678.6], [1, 0], 7, 4), 7, stone, 0xd9d4ca, { wall: Wall.PLAIN });
      block(rect([16242, 5686], [0.6, -0.8], 6, 5), 6.4, stone, 0xbfae96, { wall: Wall.ARCHES, floor: 5 }); }

    // ---- the aqua bar under its long thatch, tables before it
    block(ccw([[16246, 5672], [16240.5, 5668.8], [16254.5, 5647], [16260, 5650.8]]), 3.4, 0x8a6a4e, THATCH, { roof: Roof.HIP, slope: 0.55 });
    for (let k = 0; k < 7; k++) table([16259.5 - k * 0.2 + (k % 2) * 1.6, 5664 - k * 2.2], 0xf4f1ea, k * 0.5);

    // ---- the slides: a red-railed tower, a blue and white coil and double chute, a green one, the wide orange one, and two small ones for children
    { const T: P = [16291.5, 5659.5], z = heightAt(...T);
      for (const e of [-2.6, 2.6]) for (const f of [-3, 3]) rod([T[0] + e, T[1] + f], z - 0.5, [T[0] + e, T[1] + f], z + 10.6, 0.22, 0xd9dcdb);
      for (const h of [3, 6]) for (const f of [-3, 3]) rod([T[0] - 2.6, T[1] + f], z + h, [T[0] + 2.6, T[1] + f], z + h + 2.6, 0.12, 0xb9bec1);
      box(...T, DOWN, 8.4, 6, z + 8, z + 8.5, plain(0xc9b08c, 0xd8c29c)); prism(rect(T, DOWN, 8, 5.6), z + 10.6, z + 11, { roof: Roof.HIP, slope: 0.3, wc: 0xd8c29c, rc: 0xe2d2b2, airy: true });
      for (const e of [-3, 3]) box(T[0] - DOWN[1] * e, T[1] + DOWN[0] * e, DOWN, 8.4, 0.2, z + 8.5, z + 9.5, plain(0xc8402f, 0xc8402f, { airy: true }));
      for (let k = 0; k < 12; k++) box(16296 + k * 0.28, 5665.5 - k * 0.62, [0.87, 0.5], 2.4, 0.8, z + k * 0.7, z + k * 0.7 + 0.25, plain(0xb9bec1));
      flume(s, [[16289, 5660, 8.4], ...coil([16281, 5659], 4.2, 20, 1.7, 7.4, 1.6), [16276, 5653, 0.8], [16272.5, 5649.5, 0.3]], [0x2f5fb0, 0xf8f8f6], 2);
      for (const [e, c] of [[0, 0x2f5fb0], [1.25, 0xf8f8f6], [2.5, 0x2f5fb0]] as P[]) slide([[16290.5 + e * 0.55, 5658.5 - e * 0.83, 8.2], [16281.5 + e * 0.55, 5651.5 - e * 0.83, 3.6], [16273 + e * 0.55, 5646 - e * 0.83, 0.3]], c, 1.3);
      slide([[16293.5, 5655.7, 8], [16285, 5650, 3.8], [16275.5, 5642.8, 0.3]], 0x4f9a3f, 1.6);
      slide([[16294, 5654, 8], [16297, 5650, 7.4], [16299, 5645.5, 5.4], [16303.5, 5643, 4], [16307.5, 5638.5, 0.8]], 0xf08a24, 3.6);
      slide([[16291, 5645, 2.8], [16292.5, 5639, 1.2], [16292.2, 5635.5, 0.2]], 0xd23b2e, 1.4); slide([[16288.5, 5644, 2.8], [16288, 5640, 1.2], [16289, 5637, 0.2]], 0xf0c33c, 2);
      box(16290.3, 5645.3, ALONG, 5, 2.6, z, z + 2.8, plain(0xc8402f, 0xf0c33c)); turn(16296, 5627.5, [[z, 0.14], [z + 1.4, 0.14], [z + 1.6, 1.3], [z + 2.1, 0.15]], 0xd23b2e); turn(16291, 5636.5, [[z, 0.5], [z + 0.9, 0.8], [z + 1.2, 0.2]], 0xf0b23c);
    }
    for (let k = 0; k < 11; k++) { const a = arc([16268, 5655], 14.5, 95, 205, 10)[k], t = ((95 + k * 11 + 90) * Math.PI) / 180; pavilion(s, a, [Math.cos(t), Math.sin(t)], 2.7, 3, 2.4); }
    for (let k = 0; k < 8; k++) { const a = arc([16290, 5632], 14, 250, 350, 7)[k], t = ((250 + k * 14.3 + 90) * Math.PI) / 180; if (a) pavilion(s, a, [Math.cos(t), Math.sin(t)], 3, 3, 2.4); }
    sunbeds(s, [[16262, 5640], [16269, 5632.5], [16279, 5636], [16281, 5647]], [0, 1], true); sunbeds(s, [[16282, 5627], [16289, 5619.5], [16299, 5620]], [0, 1], true, 3.2);
    crowd(ccw([[16246, 5640], [16262, 5628], [16262, 5636], [16254, 5646]]), 8, 4121);

    // ---- the snack bar in two floors: tables upstairs under white squares of cloth
    { const u: P = [0.54, -0.842], c: P = [16306, 5672], z = block(rect(c, u, 30, 17), 4, 0xa9785c, 0xc9ab8c, { wall: Wall.GLASS });
      for (const e of [-8.5, 8.5]) box(c[0] - u[1] * e, c[1] + u[0] * e, u, 30, 0.2, z + 4, z + 5, plain(0xbfe0e2, 0xe9ebea, { airy: true }));
      for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) { const q: P = [c[0] + u[0] * (i - 2) * 5.6 + 0.842 * j * 5.2, c[1] + u[1] * (i - 2) * 5.6 + 0.54 * j * 5.2]; if (i === 4 && j === -1) continue; for (const e of [-2.3, 2.3]) rod([q[0] + e, q[1]], z + 4, [q[0] + e, q[1]], z + 6.6, 0.09, 0xd9d3c6); prism(rect(q, u, 5, 4.8), z + 6.6, z + 6.9, { roof: Roof.PLAIN, wc: 0xc9c2b4, rc: 0xfbfaf6, airy: true }); }
      slats(rect([16296, 5650.5], [0.62, -0.785], 12, 3.6), 3.4, 0xe0923c, 0.55); block(rect([16302, 5641.5], [0.62, -0.785], 7, 4.4), 3, 0x8a5a44, 0x8d5f4a, { roof: Roof.HIP, slope: 0.35 }); }

    // ---- the children's pool: two mushroom towers joined by a bridge, short chutes, white roofs curving round the west
    { const z = heightAt(16322, 5642);
      for (const [x, y, h, cap, post] of [[16319.5, 5648, 4.6, 0xf08a24, 0x2f8fc0], [16324, 5639, 3.8, 0x4f9a3f, 0xf0c33c], [16321, 5642.5, 2.6, 0xd23b2e, 0xd23b2e]] as number[][]) { turn(x, y, [[z, 0.5], [z + h, 0.4]], post); box(x, y, ALONG, 2.8, 2.8, z + h * 0.45, z + h * 0.45 + 0.3, plain(0xf0c33c, 0xd9b23c)); turn(x, y, [[z + h - 0.2, 2.3], [z + h + 0.4, 2], [z + h + 1.2, 1], [z + h + 1.4, 0.1]], cap); }
      box(16321.7, 5643.5, unit([16319.5, 5648], [16324, 5639]), 9, 1.2, z + 1.7, z + 2, plain(0xd23b2e, 0xf0c33c));
      slide([[16319.5, 5647, 2.1], [16316.5, 5645, 1], [16315, 5642.5, 0.2]], 0x3fb0d8, 1.2); slide([[16324, 5638, 1.8], [16327, 5635, 0.9], [16329, 5632, 0.2]], 0xf08a24, 1.2); slide([[16321, 5649, 2.1], [16325, 5648, 1.1], [16328, 5645, 0.2]], 0x4f9a3f, 1.1);
      for (const [x, y] of [[16327, 5640], [16331, 5636], [16317, 5652], [16325, 5653]] as P[]) turn(x, y, [[heightAt(x, y), 0.14], [heightAt(x, y) + 1.3, 0.14], [heightAt(x, y) + 1.7, 0.7], [heightAt(x, y) + 1.9, 0.1]], hash(x | 0, y | 0) < 0.5 ? 0xf0c33c : 0xd23b2e); }
    for (let k = 0; k < 8; k++) pavilion(s, [16307.5 + [0, -0.5, -0.4, 0.4, 2, 4.2, 7, 10][k], 5651 - k * 4 + (k > 5 ? (k - 5) * 1.3 : 0)], [k > 4 ? 0.7 : 0.05, k > 4 ? -0.7 : -1], 3.7, 3, 2.4);
    sunbeds(s, [[16315, 5622.5], [16327, 5621], [16337, 5627]], [0, 1], true, 3.2); sunbeds(s, [[16339.5, 5640], [16333, 5651], [16325, 5658]], [-0.8, -0.6], true, 3.4);
    crowd(SPLASH, 9, 4131);

    // ---- the mini club's flat white roof, the straw huts by the courts
    { const p = outline(1312624197); if (p.length > 2) block(p, 3.2, 0xf4f1ea, 0xf2efe8, { wall: Wall.GLASS }); }
    block(ccw([[16303, 5608], [16313, 5621], [16319, 5616], [16309, 5603]]), 3.2, 0xf4f1ea, 0xece8de, { wall: Wall.GLASS });
    for (const [x, y] of [[16336, 5625], [16349.5, 5617]] as P[]) cabin([x, y], [0.62, -0.785], 4.2, THATCH, false);
    pavilion(s, [16343, 5621], [0.87, 0.5], 6, 3.4, 2.8);
    playground([16297, 5591], 5, 4141);

    // ---- the two restaurants by the beach: a dark long roof, a red one behind it, pergolas with chequered tops
    block(ccw([[16330, 5555], [16359, 5549], [16361, 5561], [16333, 5566]]), 4, 0xe3d8c4, 0x6a615c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 });
    block(ccw([[16343, 5564], [16351, 5563], [16354, 5574], [16346, 5576]]), 3.6, 0xe3d8c4, 0x96604c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.35 });
    for (const [x, y, l, w] of [[16365.5, 5578, 8, 9], [16318, 5556, 7, 6]]) { const u: P = [0.87, 0.5]; slats(rect([x, y], u, l, w), 3, TIMBER, 1.6); for (let i = 0; i < l / 1.6 - 1; i++) for (let j = 0; j < w / 1.8 - 1; j++) if ((i + j) % 2 === 0) { const a = i * 1.6 - l / 2 + 1.2, b = j * 1.8 - w / 2 + 1.2; box(x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b, u, 1.4, 1.5, heightAt(x, y) + 3.3, heightAt(x, y) + 3.45, plain(0xf4f1ea, 0xf4f1ea, { airy: true })); } for (let k = 0; k < 4; k++) table([x - 3 + (k % 2) * 5, y - 2 + Math.floor(k / 2) * 3.6], 0xf4f1ea, 0.52); }
    for (const [x, y] of [[16372.5, 5566], [16377, 5563], [16380, 5569], [16368, 5570]] as P[]) cabin([x, y], [0.54, -0.84], 3.8, 0x8d6a52);

    // ---- the beach: five long roofs of cream canvas in bays, loungers below; the water sports' hut, boats and kayaks
    for (let j = 0; j < 5; j++) for (let k = 0; k < 12; k++) {
      const a = k * 3.92 + 1.9, b = j * 5.3 + 1.6, q = onBeach(a, b), z = heightAt(...q);
      // a tunnel of canvas: its two falling flanks and the crown between them, a rib at every bay
      for (const [f, w, h, c] of [[-1.3, 1.1, 2.4, 0xdccdb0], [1.3, 1.1, 2.4, 0xe9ddc2], [0, 1.9, 2.8, 0xf6eeda]]) prism(rect(onBeach(a, b + f), AU, 3.75, w), z + h, z + h + 0.35, plain(c, c, { airy: true }));
      prism(rect(onBeach(a + 1.9, b), AU, 0.3, 3.7), z + 3, z + 3.3, plain(0xa89478, 0xb9a688, { airy: true }));
      for (const f of [-1.7, 1.7]) rod(onBeach(a - 1.8, b + f), z, onBeach(a - 1.8, b + f), z + 2.5, 0.08, 0x8a6a4e);
      if (j === 4 || k === 11 || k === 0) lounger(onBeach(a, b + 0.9), AV, 0xf4f1ea);
    }
    { const u: P = [0.73, 0.68], z = heightAt(16397, 5537); box(16397, 5537, u, 15, 8, z, z + 0.4, plain(0x9a7a5a, 0xc6a075)); block(rect([16395.5, 5539], u, 6, 4), 2.8, 0xc9b08c, 0x8d8880, { wall: Wall.PLAIN }); for (let k = 0; k < 4; k++) box(16400 + k * 2.2, 5529 + k * 1.2, [0.45, -0.89], 3.8, 0.8, heightAt(16402, 5530), heightAt(16402, 5530) + 0.5, plain([0xf0c33c, 0xd23b2e, 0x2f8fc0, 0xf4f1ea][k])); flags([[16391, 5530], [16391.1, 5530]], 1); }
    for (const [x, y] of [[16386.5, 5520], [16366, 5507]] as P[]) { const z = heightAt(x, y); for (const e of [-1.2, 1.2]) for (const f of [-1.2, 1.2]) rod([x + e * 1.3, y + f * 1.3], z, [x + e, y + f], z + 3, 0.1, 0xf4f1ea); box(x, y, [1, 0], 3, 3, z + 3, z + 3.3, plain(0xd23b2e, 0xf4f1ea)); box(x, y, [1, 0], 2.4, 2.4, z + 5, z + 5.3, plain(0xd23b2e)); for (const e of [-1, 1]) rod([x + e, y], z + 3.3, [x + e, y], z + 5, 0.07, 0xf4f1ea); }

    // ---- the western pier: its platform of white tents in three rows
    for (const [row, n] of [[0, 5], [1, 5], [2, 4]]) for (let k = 0; k < n; k++) { const q: P = [16347 + row * 5.6 + k * 2.55 - 0.4, 5419.5 + row * 3.1 - k * 3.9]; if (on(q)) { const z = 0.9; for (const e of [-1.3, 1.3]) for (const f of [-1.3, 1.3]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 2.2, 0.08, 0xd9d3c6); prism(rect(q, ALONG, 3, 3), z + 2.2, z + 2.5, { roof: Roof.TENT, slope: 0.45, wc: 0xf4f1ea, rc: 0xfbfaf6, airy: true }); box(...q, ALONG, 1.9, 1.6, z, z + 0.5, plain(0xc9b08c, 0xf4f1ea)); } }
    // ---- the eastern pier: loungers along its widening, white and maroon parasols round the platform, a little bar with an orange roof
    for (const [x, y, c] of [[16407.5, 5486, 0xfaf8f2], [16411, 5481.5, 0xfaf8f2], [16413.5, 5477, 0x8a3f42], [16417, 5472.5, 0xfaf8f2], [16420.5, 5467.5, 0xfaf8f2], [16423, 5466, 0xfaf8f2], [16435.5, 5462.5, 0xfaf8f2], [16435, 5457, 0xfaf8f2], [16434, 5451.5, 0x8a3f42], [16428, 5451.5, 0xfaf8f2], [16421.5, 5452.5, 0xfaf8f2], [16421, 5458.5, 0xfaf8f2]]) {
      turn(x, y, [[0.9, 0.09], [3, 0.09]], 0xe9e2d4); turn(x, y, [[3, 1.45], [3.2, 1.4], [3.7, 0.1]], c); for (const e of [-1.1, 1.1]) box(x + e, y - 0.3, [0.5, -0.87], 1.8, 0.65, 0.9, 1.3, plain(0xe3ddd0, 0xf8f6f0));
    }
    { const q: P = [16428, 5459]; box(...q, [0.98, 0.2], 3.6, 3.6, 0.9, 3.2, plain(0x8a6242, 0x8a6242)); prism(rect(q, [0.98, 0.2], 4.6, 4.6), 3.2, 3.5, { roof: Roof.HIP, slope: 0.6, wc: 0xc8622c, rc: 0xd97a3a }); }
    for (let k = 0; k < 8; k++) box(16423.5 + (k % 4) * 2.8, 5462 - Math.floor(k / 4) * 8.5 + (k % 4) * 0.4, [1, 0], 1.2, 1.2, 0.9, 1.6, plain(0x6d5a48, 0xf4f1ea));
    // the floating jetty's motor boats and the white floats that mark the swimming ground
    for (const [x, y, c] of [[16425, 5509.5, 0xf8f8f6], [16423.6, 5499, 0xf8f8f6], [16430.5, 5501, 0xd9604a], [16417.8, 5505.5, 0xc8402f]] as number[][]) { const u: P = [0.47, -0.88]; box(x, y, u, 7.6, 2.6, 0.2, 1.1, plain(0xe9ebea, c)); box(x + u[0] * 4.3, y + u[1] * 4.3, u, 1.4, 1.5, 0.2, 1, plain(0xe9ebea, c)); box(x - u[0], y - u[1], u, 2.6, 1.8, 1.1, 2, plain(0xf4f4f0, 0x9fc4d8)); }
    for (const l of [[[16412, 5389], [16463, 5429]], [[16463, 5431], [16449, 5520]], [[16340, 5386], [16405, 5387]]] as P[][]) walk(l, 6.5, 2, (x, y) => { if (inside(ZONES.saturn, x, y)) turn(x, y, [[0, 0.35], [0.45, 0.25]], 0xf8f8f4); });
    for (const q of [[16375, 5487], [16388, 5476], [16360, 5470], [16398, 5462], [16345, 5458]] as P[]) turn(...q, [[0, 0.34], [0.4, 0.2]], 0x8a5a40);
    crowd(ccw([[16360, 5506], [16385, 5522], [16392, 5512], [16368, 5497]]), 9, 4151); crowd(EAST_HEAD, 7, 4152); crowd(WEST_HEAD, 6, 4153);
    for (let k = 0; k < 24; k++) { const x = 16192 + hash(k, 4160) * 36, y = 5758 + hash(k, 4161) * 12; if (clear(x, y, 0.6) && inside(TERRACES[0], x, y)) table([x, y], 0xf4f1ea, k); }
  },
};
