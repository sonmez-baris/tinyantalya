// Adalya Elite Lara: a white palace in a U open to the sea, seven storeys with blue glass balconies under a slate mansard and ribbed white domes,
// its garden court, the winding pool with white awnings, the wave pool and black flumes, the black shell of the show ground, the little funfair
// and the square pier. Read off satellite images of 2026; looks from photographs of 2017 to 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf5f2ea, SLATE = 0x5a5f68, ROOFTOP = 0xd8d5cd, BLUE = 0x3a7fae, NIGHT = 0x333f4d, CLOTH = 0xfbfaf5, FRAME = 0x8a6448, THATCH = 0x9c8262, TIMBER = 0x9a6e4a;
const DOWN: P = [0.5, -0.866], ALONG: P = [0.866, 0.5];

// ---- the palace
/** The U: the western arm with its round end, round the court, down the eastern arm, and the north block. */
const PALACE: P[] = ccw([[16167, 5908], [16199, 5859], [16215, 5836], [16218, 5833], [16222, 5830], [16226, 5829], [16231, 5829], [16235, 5829], [16240, 5831], [16243, 5833], [16220, 5871], [16218, 5875], [16217, 5880], [16217, 5885], [16218, 5890], [16220, 5894], [16223, 5898], [16226, 5901], [16231, 5904], [16235, 5905], [16240, 5906], [16245, 5906], [16249, 5904], [16254, 5902], [16258, 5899], [16261, 5895], [16300, 5827], [16322, 5840], [16254, 5961], [16191, 5923]]);
/** The roof garden on the low wing at the north-west corner. */
const ANNEX: P[] = [[16167, 5908], [16191, 5923], [16192, 5964], [16167, 5964]];
/** The long dark roof of the terraces inside the eastern arm and round its end. */
const LOGGIA: P[] = ccw([[16255, 5889.5], [16261, 5893], [16300, 5827], [16322, 5840], [16328, 5830], [16300, 5814], [16293.5, 5823.5]]);

// ---- water
const POOL_HEAD: P[] = [[16297.6, 5804.2], [16301.6, 5806.4], [16304.6, 5802.2], [16308.6, 5799.8], [16316.6, 5800.2], [16325.4, 5799.8], [16326.6, 5803.8], [16329.8, 5807.8], [16333, 5808.2], [16336.2, 5806.2], [16336.8, 5800.6], [16337, 5795.8], [16340.2, 5791.8], [16344.6, 5789.4], [16344.6, 5785.4], [16341, 5782.2], [16337, 5779.8], [16333.8, 5779.8], [16332.2, 5783], [16329.8, 5788.6], [16325, 5791.8], [16320.2, 5791.8], [16313.8, 5788.6], [16309.8, 5791], [16307.4, 5793.4], [16303.4, 5795], [16301, 5799]];
const POOL_TAIL: P[] = [[16321, 5771.8], [16326.6, 5775], [16331, 5777.8], [16335.4, 5776.6], [16334.6, 5773.4], [16334.6, 5767], [16337.8, 5763.8], [16341, 5762.2], [16343.4, 5759], [16345, 5754.2], [16344.6, 5747], [16342.6, 5739.8], [16342.6, 5735], [16332.2, 5735], [16336.2, 5739.8], [16338.6, 5744.6], [16340.2, 5749.4], [16340.2, 5754.2], [16337, 5759], [16333, 5761.4], [16329.8, 5762.2], [16326.6, 5763.8], [16323.4, 5766.2], [16321.4, 5770.2]];
const POOL_END: P[] = [[16332.2, 5735], [16342.6, 5735], [16346, 5728], [16357, 5722], [16368, 5720], [16368, 5716], [16356, 5716], [16350, 5714], [16343, 5718], [16337, 5723], [16333, 5730]];
const LAPS: P[] = [[16347.4, 5767], [16357.4, 5771], [16369.4, 5749.4], [16360.2, 5744.6]];
const RELAX: P[] = [[16262, 5795], [16268.5, 5800], [16270.8, 5793], [16273.8, 5787.7], [16277, 5785.4], [16270, 5781.5]];
const WAVES: P[] = [[16346.6, 5714.2], [16357.4, 5710.6], [16374.2, 5710.2], [16371.8, 5701], [16369.4, 5691.4], [16365.4, 5681.8], [16350.2, 5690.6], [16346.2, 5696.2]];
const LANDING: P[] = [[16332, 5681.8], [16341, 5687], [16348.6, 5674.6], [16339.4, 5669.4]];
const CHUTE_POOL: P[] = [[16361.4, 5665.8], [16366.6, 5668.2], [16370.6, 5661], [16365, 5657.8]];
/** The round garden pool in the court. */
const BASIN: P = [16265, 5842];

// ---- white awnings, as their four corners: along the first side, then down to the fourth
const AWNINGS: [P[], number][] = [
  [[[16293.8, 5796.6], [16299.4, 5799.8], [16311, 5779.8], [16305.8, 5776.6]], 0], [[[16313.8, 5807.8], [16326.6, 5814.2], [16327.4, 5810.2], [16315.4, 5803.8]], 1],
  [[[16358.2, 5770.2], [16363.8, 5772.6], [16374.6, 5751.8], [16369, 5749.4]], 0], [[[16325, 5757.8], [16332.2, 5760.6], [16340, 5747], [16333, 5743]], 2],
  [[[16270.4, 5797], [16277.7, 5800.8], [16287, 5787.7], [16278.5, 5783.8]], 3], [[[16347, 5723.5], [16366, 5722], [16365, 5728.5], [16350, 5730.5]], 5],
  [[[16367, 5677.8], [16378.2, 5700.6], [16384.2, 5698.2], [16373.4, 5673.8]], 0], [[[16341, 5665.8], [16359, 5674.6], [16363, 5669.8], [16343.8, 5660.2]], 5],
  [[[16307, 5812.5], [16323, 5821], [16326, 5816], [16310, 5807.5]], 3],
];
/** The curving roofs round the head of the pool: outer and inner edge. */
const ARC_OUT: P[] = [[16329, 5814], [16334, 5813.5], [16339, 5810.5], [16343, 5806], [16344, 5801], [16344.5, 5796], [16348.5, 5794.5], [16352, 5791], [16353.5, 5786], [16353, 5783]];
const ARC_IN: P[] = [[16329.5, 5808.5], [16333.5, 5809.5], [16336.8, 5806.8], [16337.8, 5801], [16338, 5796], [16340.8, 5793], [16344.2, 5790.8], [16345.8, 5787], [16345.8, 5785], [16345.6, 5783]];

// ---- the beach
const SAND_A: P = [16400.6, 5588.75], SAND_U: P = [0.93, 0.37], SAND_V: P = [0.37, -0.93];
const BEACH_ROOFS: P[] = [[16400.6, 5588.75], [16448.75, 5608.75], [16471, 5583.75], [16421, 5555]], BEACH_ROOFS2: P[] = [[16458, 5616], [16470, 5620], [16488, 5592], [16475, 5583.75]];
const WALK: P[] = [[16465.5, 5585], [16499.5, 5528.5]], HEAD: P[] = [[16490, 5522], [16515, 5535.6], [16534, 5501], [16509, 5487.5]];
/** The funfair's ground. */
const FAIR: P[] = [[16398, 5694], [16414, 5694], [16440, 5650], [16442, 5632], [16420, 5626], [16412, 5640], [16412, 5660]];

/** White cloth on a brown frame, in `n` bays along the first side of four corners. */
const awning = (s: Stage, [a, b, c, d]: P[], n: number, h = 2.8) => {
  const at = (t: number, v: number): P => [a[0] + (b[0] - a[0]) * t + (d[0] - a[0] + (c[0] - b[0] - d[0] + a[0]) * t) * v, a[1] + (b[1] - a[1]) * t + (d[1] - a[1] + (c[1] - b[1] - d[1] + a[1]) * t) * v];
  for (let k = 0; k < n; k++) {
    const t0 = k / n, t1 = (k + 1) / n, mid = at((t0 + t1) / 2, 0.5), z = s.heightAt(...mid) + h;
    s.prism(ccw([at(t0 + 0.08 / n, 0), at(t1 - 0.08 / n, 0), at(t1 - 0.08 / n, 1), at(t0 + 0.08 / n, 1)]), z, z + 0.3, { roof: Roof.PLAIN, wc: 0xd9d2c4, rc: k % 2 ? CLOTH : 0xf0ece2, airy: true });
    s.rod(at(t0, 0.02), s.heightAt(...mid), at(t0, 0.02), z + 0.3, 0.12, FRAME); s.rod(at(t0, 0.98), s.heightAt(...mid), at(t0, 0.98), z + 0.3, 0.12, FRAME);
    s.rod(at(t0, 0), z + 0.34, at(t0, 1), z + 0.34, 0.11, FRAME);
  }
};
/** Round white parasols along a line, two loungers under each looking along `look`. */
const parasols = (s: Stage, l: P[], look: P, step = 3.4) => walk(l, step, step / 2, (x, y) => {
  if (!s.clear(x, y, 0.7)) return;
  const z = s.heightAt(x, y), n: P = [-look[1], look[0]];
  s.turn(x, y, [[z, 0.09], [z + 2.1, 0.09]], 0xe9e2d4); s.turn(x, y, [[z + 2.1, 1.35], [z + 2.3, 1.3], [z + 2.8, 0.1]], CLOTH);
  for (const e of [-0.85, 0.85]) s.lounger([x + n[0] * e + look[0] * 0.5, y + n[1] * e + look[1] * 0.5], look, 0xf4f1ea);
});
/** A white dome on its drum, ribbed, with a lantern and a finial. */
const cupola = (s: Stage, x: number, y: number, z: number, r: number, drum: number) => {
  s.turn(x, y, [[z, r * 1.06], [z + 0.7, r * 1.06]], WHITE);
  s.turn(x, y, [[z + 0.7, r * 0.92], [z + drum, r * 0.92]], 0xe9e5da);
  for (let k = 0; k < 14; k++) { const a = k * 0.4488, q: P = [x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93]; s.rod(q, z + 0.7, q, z + drum - 0.3, r * 0.045, Math.sin(a) < 0 && k % 2 ? 0x6d7884 : WHITE); }
  s.turn(x, y, [[z + drum, r * 1.08], [z + drum + 0.6, r * 1.08]], WHITE);
  const prof: P[] = [];
  for (let k = 0; k <= 8; k++) { const a = (k / 8) * 1.45; prof.push([z + drum + 0.6 + Math.sin(a) * r * 1.12, Math.cos(a) * r]); }
  s.add({ k: "lathe", x, y, prof, tex: 0, c: 0xfbfaf7, seed: Math.round(x + y), gores: [0xfbfaf7, 0xfbfaf7, 0xdcdde0] });
  const top = z + drum + 0.6 + r * 1.11;
  s.turn(x, y, [[top, r * 0.2], [top + r * 0.3, r * 0.2], [top + r * 0.42, r * 0.1], [top + r * 0.62, 0.1], [top + r * 0.62 + 1.6, 0.06]], 0xe9e2d4);
};

export const adalya: Resort = {
  name: "adalya", zone: ZONES.adalya,
  decks: [{ p: ccw([[16170, 5908], [16216, 5836], [16244, 5826], [16300, 5822], [16324, 5840], [16254, 5964], [16170, 5964]]) }],
  pools: [
    { p: arc(BASIN, 5.2, 0, 345, 28), rim: 0.9, bathers: false }, { p: arc([16245, 5872], 2.3, 0, 345, 18), bathers: false }, { p: arc([16207, 5950], 6, 0, 345, 24), bathers: false },
    { p: POOL_HEAD, c: C.AZURE, rim: 1 }, { p: POOL_TAIL, c: C.AZURE, rim: 1 }, { p: POOL_END, c: C.AZURE, rim: 1 }, { p: arc([16320, 5763.5], 4, 40, 300, 14), c: C.AZURE },
    { p: LAPS }, ...[0.2, 0.4, 0.6, 0.8].map(t => ({ p: thick([[16347.4 + 10 * t, 5767 + 4 * t], [16360.2 + 9.2 * t, 5744.6 + 4.8 * t]], 0.35, false)[0], c: C.COBALT, rim: 0, bathers: false })),
    { p: RELAX }, { p: WAVES, c: C.AZURE, rim: 1.2 }, { p: LANDING }, { p: CHUTE_POOL },
    { p: ccw([...arc([16334.5, 5707], 13, 105, 255, 14), ...arc([16334.5, 5707], 9.5, 105, 255, 14).reverse()]) },
    { p: arc([16388, 5668.5], 7.6, 0, 345, 24), c: C.AZURE }, { p: arc([16383.5, 5723], 3.8, 0, 345, 18), c: C.AZURE },
  ],
  courts: [
    { kind: "basket", at: [16301.2, 5742.3], u: DOWN, l: 27, w: 15, round: C.HARD, inner: C.CLAY },
    { kind: "football", at: [16400.5, 5607.5], u: [0.87, 0.49], l: 50, w: 20, round: C.MOWN, fence: 4 },
  ],
  edges: [
    // the walls to the road on the east, to the beach lane on the west and along the entrance
    { l: [[16256, 5968], [16262, 5955], [16330, 5842], [16353, 5800], [16381, 5750], [16402, 5708], [16433, 5648], [16457, 5617]], kind: "wall", h: 1.8, c: 0xe9e4da },
    { l: [[16255, 5960], [16327, 5840], [16350, 5799], [16378, 5749], [16399, 5707], [16430, 5647], [16450, 5620]], kind: "hedge", h: 2.6, w: 2.4 },
    { l: [[16249, 5809], [16283, 5751], [16322, 5683], [16345, 5650], [16362, 5618], [16381, 5590], [16391, 5578]], kind: "wall", h: 1.6, c: 0xe6e0d4 },
    { l: [[16162, 5968.5], [16255, 5968.5]], kind: "fence", h: 1.8, c: 0x5b6167 },
    // the court's hedges, the yellow railing of the funfair
    { l: [[16301.6, 5758.7], [16315.6, 5734.5]], kind: "hedge", h: 2.4, w: 1.6 }, { l: [[16286.8, 5750.1], [16300.8, 5725.9]], kind: "hedge", h: 1.6 },
    { l: [[16399, 5684], [16413, 5660], [16415, 5642], [16423, 5630]], kind: "fence", h: 1.2, c: 0xe9b83c },
  ],
  fields: [{ p: ccw([[16424, 5550], [16466, 5573], [16476, 5560], [16434, 5536]]), u: SAND_U, dx: 4.6, dy: 4.4, kind: "bare", full: 0.55 }],
  piers: [{ p: thick(WALK, 4.6, false)[0], rail: true }, { p: HEAD, rail: true }],
  lamps: [[[16247, 5866], [16262, 5850]], [[16270, 5834], [16290, 5806]], [[16296, 5770], [16318, 5733], [16330, 5728]], [[16370, 5735], [16396, 5684], [16400, 5662]]],
  palmRows: [
    [[16255, 5958], [16240, 5965]], [[16232, 5808], [16226, 5818]], [[16287, 5776], [16301, 5752]], [[16298, 5772], [16316, 5740]], [[16313, 5725], [16327, 5699]],
    [[16374, 5737], [16390, 5705]], [[16379, 5628], [16416, 5647]], [[16372, 5604], [16360, 5620]],
  ],
  palms: [[16279, 5837], [16252, 5829], [16280, 5820], [16249, 5856], [16279, 5858], [16296, 5804], [16297, 5809], [16347, 5777], [16352, 5737], [16357, 5735], [16321, 5737], [16350, 5694], [16345, 5699], [16383, 5630], [16389, 5627], [16395, 5631], [16366, 5725]],
  // none on the beach, in the paved court or among the funfair's rides; the court garden is kept low
  tree: (x, y, r, k) => ([BEACH_ROOFS, BEACH_ROOFS2, FAIR].some(p => inside(p, x, y)) || y < 5590 || (y > 5862 && x > 16214 && x < 16266 && y < 5906) ? null : y > 5908 ? (k < 0.5 ? "pine" : "leaf") : y > 5812 && x > 16222 && x < 16296 ? (k < 0.2 ? "palm" : null) : k < 0.62 && r < 3.2 ? "palm" : k < 0.75 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // the entrance: paving, the drive round the fountain, a lawn
    paint(ccw([[16193, 5926], [16250, 5961], [16256, 5968], [16193, 5968]]), C.PAVERS); ring(arc([16207, 5950], 10, 0, 345, 24), 4.6, C.TARMAC); way([[16207, 5966], [16214, 5968]], 6, C.TARMAC);
    paint(ccw([[16233, 5957], [16247, 5964], [16246, 5968], [16232, 5968]]), C.LAWN);
    // the court: terracotta paving with a pale oval walk, then the garden with its arcs and the axis down to the pools
    paint(ccw([[16222, 5868], [16232, 5860], [16250, 5855], [16270, 5868], [16259, 5896], [16248, 5903], [16232, 5902], [16221, 5890]]), C.TERRACE);
    ring(curve([[16240, 5893], [16249, 5888], [16250, 5874], [16244, 5864], [16236, 5870], [16235, 5884]], 4), 3, C.KORDON);
    paint(ccw([[16222, 5868], [16240, 5832], [16262, 5812], [16296, 5816], [16296, 5825], [16270, 5868], [16250, 5855], [16232, 5860]]), C.LAWN);
    paint(arc(BASIN, 9.6, 0, 345, 28), C.KORDON); ring(arc(BASIN, 5.5, 0, 345, 28), 1, C.SLATE);
    for (const r of [14.8, 20]) { way(arc(BASIN, r, 150, 250, 14), 1.4, C.BEDS); way(arc(BASIN, r, 285, 385, 14), 1.4, C.BEDS); }
    way([[16246, 5868], [16258, 5852]], 4, C.KORDON); way([[16270, 5834], [16282, 5818], [16292, 5806], [16298, 5802]], 4, C.KORDON); way([[16255, 5838], [16240, 5826]], 2.4, C.KORDON);
    // the pool decks
    paint(ccw([[16252, 5806], [16266, 5808], [16286, 5802], [16293, 5808], [16309, 5815], [16330, 5818], [16346, 5810], [16357, 5788], [16361, 5776], [16377, 5750], [16371, 5737], [16376, 5718], [16388, 5700], [16376, 5674], [16372, 5653], [16356, 5656], [16340, 5662], [16327, 5676], [16313, 5700], [16303, 5716], [16316, 5735], [16306, 5756], [16294, 5778], [16271, 5777], [16257, 5793]]), C.KORDON);
    paint(ccw([[16291.5, 5757], [16313, 5720], [16317, 5724], [16296, 5760]]), C.LAWN);
    paint(curve([[16317, 5755], [16321, 5750], [16328, 5737], [16321, 5737], [16314, 5750]], 3), C.BEDS);
    paint(curve([[16348, 5740], [16353, 5742], [16357, 5735], [16352, 5731]], 3), C.BEDS);
    // the walks: along the western side, over the pool's neck, round the eastern side down to the funfair and the beach
    way([[16296, 5800], [16291, 5788], [16297, 5771], [16309, 5751], [16318, 5737], [16330, 5731.5], [16348, 5733], [16360, 5729], [16372, 5737]], 3.6, C.BOARDS);
    way([[16362, 5774], [16372, 5752], [16378, 5732], [16376, 5718], [16388, 5697], [16398, 5680], [16401, 5660], [16400, 5650]], 3.4, C.KORDON);
    way([[16330, 5727], [16325, 5718], [16327, 5698], [16331, 5688]], 2.6, C.KORDON); way([[16372, 5653], [16376, 5639], [16372, 5622], [16380, 5590]], 2.6, C.KORDON);
    // the slides' ground, the show ground's paving, the funfair's, the lawn with its huts
    paint(ccw([[16304, 5716], [16318, 5723], [16330, 5700], [16340, 5668], [16336, 5660], [16322, 5678], [16306, 5705]]), C.PLAZA);
    paint(ccw([[16357, 5658], [16366, 5656], [16379, 5650], [16385, 5638], [16379, 5626], [16368, 5622], [16356, 5628]]), C.PLAZA);
    paint(ccw(FAIR), C.PLAZA);
    paint(ccw([[16357, 5622], [16372, 5630], [16400, 5627], [16410, 5632], [16420, 5626], [16380, 5606], [16366, 5608]]), C.LAWN);
    paint(rect([16389, 5662], ALONG, 20, 20), C.PLAZA); paint(arc([16388, 5668.5], 8.6, 0, 345, 24), C.RIM);
    // the beach: boards under the roofs and down to the pier
    paint(ccw(BEACH_ROOFS), C.BOARDS); way([[16449, 5612], [16466, 5585]], 4, C.BOARDS); way([[16479, 5590], [16488, 5568]], 3, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, solar, plant, fountain, flags, playground, crowd, plain, heightAt, outline, cabin, lounger, palm, on, slide, coil, rooms } = s;
    const g = heightAt(16230, 5895), eaves = g + 21, roof = eaves + 3.8;

    // ---- the palace: an arcaded ground floor, five storeys of blue balconies between white piers, the slate mansard with its arched dormers
    prism(PALACE, g - 1.5, g + 4.6, { wall: Wall.ARCHES, wc: WHITE, rc: WHITE, floor: 4.4 });
    prism(PALACE, g + 4.6, eaves, { wall: Wall.PLAIN, wc: WHITE, rc: ROOFTOP });
    prism(offset(PALACE, 0.7), eaves, eaves + 0.6, plain(WHITE));
    prism(PALACE, eaves + 0.6, roof, plain(SLATE, SLATE));
    prism(offset(PALACE, -4.6), roof, roof + 0.5, plain(WHITE, ROOFTOP));
    for (let i = 0; i < PALACE.length; i++) {
      const a = PALACE[i], b = PALACE[(i + 1) % PALACE.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), out: P = [u[1], -u[0]];
      if (out[1] > 0.4) continue;
      const bays = Math.max(1, Math.round(l / 3.6)), w = l / bays;
      rooms([a, b].map(([x, y]): P => [x + out[0] * 0.08, y + out[1] * 0.08]), g + 5.45, 5, 3.3);   // the lit rooms, over the balcony fronts
      for (let k = 0; k < bays; k++) {
        const q: P = [a[0] + u[0] * (k + 0.5) * w, a[1] + u[1] * (k + 0.5) * w];
        for (let f = 0; f < 5; f++) {
          const z = g + 4.7 + f * 3.3;
          box(q[0] + out[0] * 0.08, q[1] + out[1] * 0.08, u, w * 0.62, 0.15, z + 0.8, z + 2.6, plain(NIGHT));
          box(q[0] + out[0] * 0.4, q[1] + out[1] * 0.4, u, w * 0.78, 0.7, z, z + 0.85, plain(BLUE, 0xf5f2ea, { airy: true }));
        }
        const p: P = [a[0] + u[0] * k * w + out[0] * 0.3, a[1] + u[1] * k * w + out[1] * 0.3]; rod(p, g + 4.6, p, eaves, 0.28, WHITE);
      }
    }
    walk([...PALACE, PALACE[0]], 4.4, 2, (x, y, dx, dy) => {
      if (-dx > 0.4) return;   // the north side is never seen
      const q: P = [x + dy * 0.3, y - dx * 0.3];
      box(q[0] - dy * 0.6, q[1] + dx * 0.6, [dx, dy], 2.5, 1.6, eaves + 0.6, eaves + 2.7, plain(WHITE));
      turn(q[0] - dy * 0.5, q[1] + dx * 0.5, [[eaves + 2.6, 1.3], [eaves + 3.2, 1.05], [eaves + 3.7, 0.2]], WHITE);
      box(q[0] + dy * 0.2, q[1] - dx * 0.2, [dx, dy], 1.3, 0.2, eaves + 0.8, eaves + 2.4, plain(NIGHT));
    });
    // the flat roof: rows of solar panels on the arms, the blue glass barrels of the north block, plant
    solar(ccw([[16177, 5908], [16211, 5858], [16219, 5864], [16213, 5880], [16212, 5893], [16190, 5912]]), roof + 0.5, [0.83, 0.56], 3);
    solar(ccw([[16266, 5897], [16293, 5848], [16306, 5850], [16273, 5912]]), roof + 0.5, [0.87, 0.49], 3);
    for (let k = 0; k < 5; k++) { const q: P = [16209 + k * 7, 5905 + k * 4.2]; prism(rect(q, [0.86, 0.515], 6.4, 15), roof + 0.5, roof + 1.2, { roof: Roof.VAULT, slope: 0.3, wc: 0xd8d5cd, rc: k % 2 ? 0x4a76a8 : 0x5585b4 }); }
    plant([[16225, 5925], [16250, 5940], [16262, 5920], [16240, 5906]], roof + 0.5, 7, 5101); plant([[16300, 5836], [16316, 5844], [16306, 5864], [16292, 5856]], roof + 0.5, 4, 5102); plant([[16218, 5840], [16236, 5836], [16222, 5856], [16212, 5850]], roof + 0.5, 4, 5103);
    // the corner pavilions, and the seven domes: two great ones over the north block, five small ones
    for (const [x, y] of [[16173, 5912], [16251, 5950], [16196, 5925], [16235, 5949]]) { const p = rect([x, y], [0.86, 0.515], 11, 10); prism(p, eaves, roof + 2, { wall: Wall.PLAIN, wc: WHITE, rc: ROOFTOP }); prism(offset(ccw(p), 0.5), roof + 2, roof + 2.8, plain(WHITE, SLATE)); }
    for (const [x, y] of [[16191, 5896], [16251, 5929]]) { const p = rect([x, y], [0.86, 0.515], 17, 17); prism(p, eaves, roof + 3.5, { wall: Wall.ARCHES, wc: WHITE, rc: ROOFTOP, floor: 4 }); prism(offset(ccw(p), 0.6), roof + 3.5, roof + 4.3, plain(WHITE, ROOFTOP)); cupola(s, x, y, roof + 4.3, 7.4, 6); for (const [e, f] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) turn(x + e * 7 - f * 4, y + f * 7 + e * 4, [[roof + 4.3, 0.8], [roof + 6.4, 0.7], [roof + 7.4, 0.1]], WHITE); }
    for (const [x, y] of [[16175, 5909], [16245, 5945], [16203, 5871], [16265, 5920], [16287, 5880]]) { const p = rect([x, y], [0.86, 0.515], 8.4, 8.4); prism(p, eaves, roof + 2.4, { wall: Wall.PLAIN, wc: WHITE, rc: ROOFTOP }); cupola(s, x, y, roof + 2.4, 3.8, 3.4); }
    // the arms' ends: a round bay on the western, a squared front with arched gables on the eastern
    turn(16230.5, 5836, [[eaves + 0.6, 9.6], [eaves + 2, 9.4], [roof + 0.6, 7], [roof + 1.6, 3.4], [roof + 2, 0.2]], SLATE);
    for (let k = 0; k < 7; k++) { const a = ((200 + k * 23) * Math.PI) / 180, x = 16230.5 + Math.cos(a) * 8.8, y = 5836 + Math.sin(a) * 8.8; turn(x, y, [[eaves + 0.6, 1.2], [eaves + 2.8, 1.2], [eaves + 3.6, 0.2]], WHITE); }
    for (let k = 0; k < 3; k++) { const x = 16303.5 + k * 7.4, y = 5828.6 + k * 4.4; box(x, y, [0.86, 0.515], 4.6, 1.6, eaves + 0.6, eaves + 3.4, plain(WHITE)); turn(x, y, [[eaves + 3.2, 1.7], [eaves + 3.8, 1.3], [eaves + 4.3, 0.2]], WHITE); box(x + 0.4, y - 0.75, [0.86, 0.515], 2.4, 0.2, eaves + 0.9, eaves + 2.8, plain(NIGHT)); }

    // ---- the north front: the porch with the name, the fountain's rocks and jets, flags
    { const z = heightAt(16213, 5943); canopy(rect([16214, 5940], [-0.52, 0.855], 13, 10), 5.6, WHITE); board(16209, 5964, z + 2, "ADALYA ELITE LARA", 1, 0x2a3f5f, 0xfbfaf6); for (let k = 0; k < 10; k++) s.boulder(16207 + Math.cos(k * 0.63) * 3, 5950 + Math.sin(k * 0.63) * 3, 0.9, 5120 + k, [0xb9a88e, 0xa89880, 0xc9bda6]); fountain([16207, 5950], 2.2); flags([[16226, 5964], [16244, 5967]], 5); }
    // the roof garden on the low wing, planters in broken circles
    prism(ccw(ANNEX), g - 1.5, g + 5.4, { wall: Wall.GLASS, wc: WHITE, rc: 0xbdb4a8 });
    for (const [r, from, to] of [[5, 20, 140], [5, 200, 330], [9.5, 40, 160], [9.5, 200, 300], [14, 50, 120]]) for (const q of thick(arc([16179, 5932], r, from, to, 8), 1.6, false)) if (inside(ANNEX, q[0][0], q[0][1])) prism(q, g + 5.4, g + 6, plain(0xe9e2d4, 0x5c8a3c));
    for (const x of [16173, 16184]) box(x, 5955, [1, 0], 8, 3, g + 5.4, g + 5.9, plain(0xe9e2d4, 0x5c8a3c));

    // ---- the long slate roof inside the eastern arm, tables under it, the low bar by its end
    { const z = heightAt(16290, 5850); prism(LOGGIA, z + 4, z + 4.8, { roof: Roof.PLAIN, wc: WHITE, rc: 0x686c73 }); for (const [a, b] of [[[16256, 5889], [16294, 5824]], [[16294, 5823], [16300, 5815]], [[16300, 5815], [16327, 5830]]] as P[][]) walk([a, b], 5, 1, (x, y) => rod([x, y], heightAt(x, y), [x, y], z + 4.2, 0.18, WHITE)); }
    block(ccw([[16306, 5813], [16322, 5823], [16327, 5815], [16311, 5805.5]]), 3.4, 0xe9e2d4, 0x70737a, { wall: Wall.GLASS });
    // the court: tables in rings on the terracotta, the little basin's dark kerb, the raised planting that ends it, the jets of the garden pool
    for (const [r, n] of [[8, 12], [12.5, 18], [17, 24]]) for (let k = 0; k < n; k++) { const a = (k / n) * 6.283, x = 16244 + Math.cos(a) * r, y = 5879 + Math.sin(a) * r * 1.05; if (s.clear(x, y, 1.3) && s.classAt(x, y) === C.TERRACE && Math.hypot(x - 16245, y - 5872) > 4.5) table([x, y], 0xf4f1ea, a); }
    turn(16245, 5872, [[heightAt(16245, 5872), 0.9], [heightAt(16245, 5872) + 0.9, 0.7], [heightAt(16245, 5872) + 1.8, 0.15]], 0x3f4a55);
    s.hedge(arc([16244, 5879], 26, 222, 322, 14), 1.1, 1.4, 5130);
    for (const [r, from, to] of [[12.5, 150, 250], [12.5, 285, 385], [17, 160, 245], [17, 292, 375]]) s.hedge(arc(BASIN, r, from, to, 10), 0.8, 0.9, 5131 + r);
    fountain(BASIN, 3); for (let k = 0; k < 12; k++) { const a = k * 0.524, q: P = [BASIN[0] + Math.cos(a) * 4.6, BASIN[1] + Math.sin(a) * 4.6]; turn(...q, [[heightAt(...q), 0.14], [heightAt(...q) + 0.9, 0.08]], 0xe2f7fb); }
    crowd(ccw([[16225, 5872], [16262, 5874], [16256, 5898], [16230, 5898]]), 14, 5141);

    // ---- the pool by the garden's west: its grey-roofed house, the relax pool's loungers
    block(ccw([[16251.5, 5817], [16270, 5812], [16269, 5804], [16261, 5804], [16254, 5808.5], [16251.5, 5811]]), 4.2, 0xf0ede6, 0x74777e, { wall: Wall.GLASS });
    for (let k = 0; k < 6; k++) box(16253.5 + k * 3.4, 5820.5 - k * 0.9, [0.96, -0.27], 0.6, 4, heightAt(16260, 5818), heightAt(16260, 5818) + 3, plain(FRAME, FRAME, { airy: true }));
    parasols(s, [[16255, 5800], [16262, 5804]], [0.3, -0.95]);

    // ---- white awnings everywhere round the water, the curving row at the pool's head
    for (const [p, n] of AWNINGS) { const l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), d = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]); awning(s, l < d ? [p[0], p[3], p[2], p[1]] : p, n || Math.round(Math.max(l, d) / 3)); }
    for (let k = 0; k + 1 < ARC_OUT.length; k++) awning(s, [ARC_OUT[k], ARC_OUT[k + 1], ARC_IN[k + 1], ARC_IN[k]], 1);
    // the island bar, the straw bar beside the swimming lanes, the bridges
    block(rect([16319.5, 5782.5], [0.9, 0.43], 7, 6), 3.4, TIMBER, 0x5d5a58, { roof: Roof.HIP, slope: 0.3 }); awning(s, [[16324, 5786.5], [16328.5, 5788], [16330.5, 5783.5], [16326, 5782]], 1);
    block(ccw([[16341, 5777.4], [16351.4, 5780.6], [16355.4, 5773.4], [16345.8, 5769.4]]), 3.6, TIMBER, THATCH, { roof: Roof.HIP, slope: 0.6 });
    block(rect([16356.5, 5779.5], [0.9, 0.43], 4, 5), 2.8, 0xd9d4ca, 0x8d8880);
    s.footbridge([16322, 5799.5], [16323.8, 5790], 2.8, 0.8, TIMBER, TIMBER); s.footbridge([16329, 5780.4], [16338, 5774.8], 2.8, 0.8, TIMBER, TIMBER); s.footbridge([16331, 5731.8], [16347, 5733], 3.4, 1, TIMBER, TIMBER);
    parasols(s, [[16303, 5808], [16306.5, 5804], [16312, 5802.5], [16321, 5803]], [0, -1]); parasols(s, [[16299, 5795.5], [16308, 5788.5]], [0.87, 0.5]);
    parasols(s, [[16313.5, 5785.5], [16311, 5780]], [1, 0.2]); parasols(s, [[16329.5, 5793], [16333, 5785]], [0.95, -0.3]);
    parasols(s, [[16347, 5783], [16348, 5786]], [-1, 0]); parasols(s, [[16338, 5778], [16341, 5771], [16339, 5766], [16345, 5762], [16348.5, 5755], [16347.5, 5744], [16345.5, 5739]], [-1, 0]);
    parasols(s, [[16316, 5771], [16320, 5777], [16328, 5779]], [0.6, -0.8]); parasols(s, [[16317, 5768], [16322, 5760], [16329, 5758.5]], [0.87, 0.5]);
    parasols(s, [[16350, 5764.5], [16347.5, 5760]], [0.9, -0.45]); parasols(s, [[16346, 5731], [16357, 5726], [16364, 5725]], [-0.4, -0.9]);
    crowd(ccw([[16296, 5812], [16345, 5815], [16350, 5780], [16312, 5777]]), 12, 5142);
    // the basketball court's two other circles
    for (const e of [-7.5, 7.5]) { const c: P = [16301.2 + DOWN[0] * e, 5742.3 + DOWN[1] * e]; for (const q of thick(arc(c, 1.8, 0, 360, 14), 0.3, false)) prism(q, heightAt(...c) + 0.02, heightAt(...c) + 0.08, plain(0xf4f4f0)); }

    // ---- the restaurant under its wooden lattice with chequered cloth, the dark hut behind it
    { const c: P = [16286.5, 5771.5], u: P = [0.87, 0.5], z = heightAt(...c);
      for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const q: P = [c[0] + u[0] * i * 2.6 - u[1] * j * 3.4, c[1] + u[1] * i * 2.6 + u[0] * j * 3.4]; if (s.classAt(...q) === C.AZURE) continue; table(q, 0xf4f1ea, 0.52); if ((i + j) % 2 === 0) prism(rect(q, u, 2.3, 3), z + 3.5, z + 3.7, plain(CLOTH, CLOTH, { airy: true })); }
      slats(rect(c, u, 19, 17), 3.2, FRAME, 1.3);
      block(rect([16286.5, 5757], u, 8, 7), 3.6, 0x8a6a52, 0x5d5a58, { roof: Roof.HIP, slope: 0.3 }); }

    // ---- the flumes: a steel tower with a white roof, the black tubes winding off it, the racing lanes down its side
    { const T: P = [16311.5, 5718.5], u: P = [0.92, 0.4], z = heightAt(...T), at = (a: number, b: number): P => [T[0] + u[0] * a - u[1] * b, T[1] + u[1] * a + u[0] * b];
      for (const a of [-6, 0, 6]) for (const b of [-2.8, 2.8]) rod(at(a, b), z, at(a, b), z + 16, 0.22, 0xc9ced0);
      for (const h of [4, 8, 12]) { for (const b of [-2.8, 2.8]) { rod(at(-6, b), z + h, at(6, b), z + h, 0.12, 0xb9bec1); rod(at(-6, b), z + h - 4, at(0, b), z + h, 0.1, 0xb9bec1); rod(at(0, b), z + h, at(6, b), z + h - 4, 0.1, 0xb9bec1); } }
      box(...T, u, 13.4, 6.4, z + 12, z + 12.5, plain(0xc9b8a0, 0xd9ccb4)); prism(rect(T, u, 13, 6.6), z + 16, z + 16.4, { roof: Roof.PLAIN, wc: 0xc9c4ba, rc: CLOTH, airy: true });
      for (let k = 0; k < 14; k++) box(...at(-8 - k * 0.1, 2 - k * 0.55), u, 2.6, 0.8, z + 12 - k * 0.85, z + 12.25 - k * 0.85, plain(0xb9bec1));
      const black = 0x3f444d;
      slide([...coil([16322.5, 5719], 3.4, 150, -1.25, 12, 8.6), [16320, 5709, 7.6], [16322, 5700, 6.4], [16328, 5694, 5], ...coil([16333.5, 5686], 4.2, 150, 1.2, 4.2, 1.4), [16336.5, 5680, 0.4]], black, 1.9, true);
      slide([[16317, 5715, 12.4], [16325, 5712, 11], [16324, 5704, 8], [16315, 5702, 6], [16320, 5693, 4], [16330, 5690, 2.4], [16335, 5683, 0.4]], 0x565c66, 1.7, true);
      for (const [e, c] of [[0, 0xf0c33c], [1.5, 0xf08a24], [3, 0x2f6fb8], [4.5, 0xf4f4f0]] as P[]) slide([[16308 + e * 0.87, 5713.5 + e * 0.5, 12.2], [16315 + e * 0.87, 5702 + e * 0.5, 10], [16325 + e * 0.87, 5684 + e * 0.5, 3.6], [16333 + e * 0.87, 5672 + e * 0.5, 0.4]], c, 1.35);
      for (let k = 0; k < 6; k++) box(16311.5 + k * 1.1, 5712 - k * 1.8, [0.5, -0.866], 1.6, 3.2, z + 12.7 - k * 0.4, z + 13 - k * 0.4, plain(0x7a4fa8)); }
    // the low flumes into the little pool: green, white, and a yellow and violet coil
    { const q: P = [16353.5, 5654.5], z = heightAt(...q); box(...q, ALONG, 4, 4, z + 3.6, z + 4, plain(0xc9c4ba, 0xd9d4ca)); for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 6, 0.14, 0xd9dcdb); turn(...q, [[z + 6, 3.2], [z + 7.2, 0.2]], 0xf08a24);
      slide([[16354, 5657, 4], [16358, 5662, 2.2], [16363.5, 5664, 0.3]], 0x3f9a4f, 1.5); slide([[16355.5, 5654.5, 4], [16360, 5658.5, 2.2], [16366, 5661.5, 0.3]], 0xf4f4f0, 1.5);
      slide([[16355, 5653, 4], ...coil([16361, 5656], 2.6, 190, 0.8, 3.4, 1.4), [16366.5, 5660, 0.3]], 0xf0c33c, 1.5, true); }
    // the wave pool's machine house: a round wooden deck and a dark roof
    { const z = heightAt(16336, 5706); turn(16334, 5707, [[z - 0.5, 7.4], [z + 2.6, 7.4]], 0xc9bda6); turn(16334, 5707, [[z + 2.6, 7.8], [z + 3, 7.6], [z + 3.05, 0.2]], 0x8a6248);
      prism(ccw([[16336.6, 5714.6], [16350.2, 5709.8], [16345.4, 5695.8], [16335, 5699.4]]), z - 0.5, z + 4.6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.12, wc: 0xc9bda6, rc: 0x66676c });
      for (let k = 0; k < 5; k++) rod([16336 + k * 3.4, 5699.5 - k * 0.95], z, [16336 + k * 3.4, 5699.5 - k * 0.95], z + 4, 0.2, FRAME); }
    // the sun deck beside the landing pool
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) lounger([16347.5 + i * 3 + j * 1.6, 5686 - i * 0.4 - j * 3.6], [-0.87, -0.5], 0xf4f1ea);
    parasols(s, [[16343, 5690], [16356, 5688.5]], [0, -1]); parasols(s, [[16358.5, 5714], [16372, 5714]], [0, -1]); parasols(s, [[16363, 5679], [16367, 5690]], [-1, -0.2]);
    crowd(ccw(WAVES), 6, 5143);

    // ---- the children's splash pool: a red, yellow and blue climbing house with chutes, a ring of white roofs
    { const q: P = [16388, 5668.5], z = heightAt(...q);
      for (const [e, f] of [[-2, -1], [2, -1], [-2, 2], [2, 2]]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 5, 0.16, 0xd23b2e);
      box(...q, ALONG, 4.6, 3.4, z + 2, z + 2.4, plain(0xf0c33c, 0xe9b83c)); turn(q[0] - 1, q[1], [[z + 4.8, 2], [z + 6, 0.2]], 0x2f6fb8); turn(q[0] + 2, q[1] + 1, [[z + 5.2, 1.5], [z + 6.4, 0.2]], 0xd23b2e); turn(q[0] + 1, q[1] - 2, [[z + 3.4, 0.4], [z + 4.6, 1], [z + 4.9, 0.9]], 0xf0c33c);
      slide([[16386, 5668, 2.4], [16383, 5665.5, 1], [16382.5, 5663.5, 0.2]], 0x4f9a3f, 1.3); slide([[16390, 5668, 2.4], [16393, 5666, 1.4], [16392.5, 5663, 0.2]], 0xd23b2e, 1.4); slide([[16389, 5671, 2.4], [16392, 5672.5, 1], [16393.5, 5671, 0.2]], 0xf0b23c, 1.2); }
    for (let k = 0; k < 7; k++) { const a = 40 + k * 22, p = arc([16388, 5668.5], 12.6, a, a + 20, 1), q = arc([16388, 5668.5], 9.4, a, a + 20, 1); awning(s, [p[0], p[1], q[1], q[0]], 1, 2.6); }
    awning(s, [[16392.5, 5672], [16398.5, 5675], [16400, 5669], [16394.5, 5666.5]], 2, 2.6);
    parasols(s, [[16380, 5660], [16385, 5657], [16393, 5658]], [0, 1], 3.2); crowd(arc([16388, 5668.5], 7, 0, 345, 12), 8, 5144);

    // ---- the show ground: the black shell over the stage, open to the chairs that fan out eastwards, its back house
    { const c: P = [16354, 5641.5], z = heightAt(...c);
      for (let k = 0; k < 9; k++) { const r = 14.6 * Math.sqrt(1 - (k / 9.3) ** 2), back = arc(c, r, 78, 282, 18); prism(ccw(back), z + k * 1.35 - (k ? 0 : 0.5), z + (k + 1) * 1.35, plain(0x4b4f57, k % 2 ? 0x5d626b : 0x555a62)); }
      box(c[0] + 3.4, c[1], [0, 1], 24, 0.5, z, z + 9.5, plain(0x16181d)); for (const e of [-7, 0, 7]) box(c[0] + 3.8, c[1] + e, [0, 1], 4.4, 0.2, z + 3, z + 7, plain(e ? 0x3f6f95 : 0x8a3f9a));
      box(c[0] + 6, c[1], [0, 1], 20, 4.4, z, z + 1, plain(0x3a3236, 0x5a4a48));
      for (let k = 0; k < 6; k++) { const r = 14 + k * 3.1, n = Math.round((r * 2) / 2.3); for (let j = 0; j <= n; j++) { const a = ((-62 + (j / n) * 108) * Math.PI) / 180, x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r, h = heightAt(x, y); if (j % 7 !== 3 && on([x, y])) { box(x, y, [-Math.sin(a), Math.cos(a)], 1.3, 0.8, h, h + 0.6, plain(0xc9bda6, 0xf0ece2)); box(x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.5, [-Math.sin(a), Math.cos(a)], 1.3, 0.2, h + 0.5, h + 1.1, plain(0xb9a88e, 0xd9cdb8)); } } }
      block(ccw([[16342, 5653], [16356, 5659], [16362, 5653], [16346, 5646.6]]), 4.6, 0xd9ccb4, 0xd2c4aa);
      block(rect([16381, 5635.5], ALONG, 3.6, 3.6), 5.4, TIMBER, 0x5d5a58, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.6 }); }

    // ---- the food court: a fan of slate roofs round a raised round terrace
    block(ccw([[16386.7, 5653], [16413, 5653.5], [16419, 5636], [16409, 5630], [16397, 5635], [16390, 5643]]), 4, 0xe3d8c4, 0x6b6e75, { wall: Wall.GLASS });
    { const c: P = [16404.5, 5652], z = heightAt(...c); turn(...c, [[z - 0.5, 9.4], [z + 4.6, 9.4]], 0xe9e2d4); turn(...c, [[z + 4.6, 10], [z + 5.3, 10], [z + 5.35, 8.8], [z + 5.36, 0.2]], 0xf0ebe0); turn(...c, [[z + 5.36, 8.6], [z + 5.46, 8.4], [z + 5.48, 0.2]], 0xc9b49a); for (const [dx, dy] of [[-3, 1], [2, 3], [3, -2], [-1, -3]]) { turn(c[0] + dx, c[1] + dy, [[z + 5.4, 0.08], [z + 7.4, 0.08]], 0xd9d4ca); turn(c[0] + dx, c[1] + dy, [[z + 7.4, 1.4], [z + 7.9, 0.1]], CLOTH); } }
    for (const q of thick([[16388, 5641], [16397, 5632], [16410, 5628]], 3, false)) prism(q, heightAt(16397, 5632) + 3, heightAt(16397, 5632) + 3.4, plain(0x5d6066, 0x6b6e75, { airy: true }));

    // ---- the funfair: the striped bumper car hall, the pink ferris wheel, a swinging boat, a carousel and stalls
    { const p = ccw([[16402, 5683.8], [16409.4, 5688], [16418, 5674.6], [16410.6, 5670.4]]), z = heightAt(16410, 5679); for (const q of p) rod(q, z, q, z + 4, 0.2, 0xf0c33c);
      for (let k = 0; k < 8; k++) box(16405.9 + k * 1.09, 5685.8 - k * 1.72, [0.87, 0.5], 8.6, 2.05, z + 4, z + 4.5 + (k > 1 && k < 6 ? 0.5 : 0), plain(k % 2 ? 0xf4f1ea : 0xd9574a, k % 2 ? 0xfbf8f2 : 0xd9574a)); board(16413.5, 5668.5, z + 4.6, "ALDO SCOOTER", 1, 0xffffff, 0xc8372d); }
    { const c: P = [16421, 5656], z = heightAt(...c), R = 8, u: P = [0.91, 0.41], zc = z + R + 1.8, at = (a: number, r: number): [P, number] => [[c[0] + u[0] * Math.cos(a) * r, c[1] + u[1] * Math.cos(a) * r], zc + Math.sin(a) * r];
      for (const e of [-3.6, 3.6]) for (const f of [-1.2, 1.2]) rod([c[0] + u[0] * e - u[1] * f, c[1] + u[1] * e + u[0] * f], z, c, zc, 0.24, 0xd23b7a);
      for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, b = ((k + 1) / 24) * 6.2832; for (const r of [R, R * 0.82]) rod(at(a, r)[0], at(a, r)[1], at(b, r)[0], at(b, r)[1], 0.14, 0xf0c33c); if (k % 3 === 0) rod(c, zc, at(a, R)[0], at(a, R)[1], 0.1, 0xe86a9a); if (k % 2 === 0) { const [q, h] = at(a, R); box(...q, u, 1.5, 1.2, h - 1.2, h - 0.1, plain([0xe86a9a, 0x3fb0d8, 0xf0c33c, 0x8a4fa8][(k / 2) % 4])); } }
      turn(...c, [[zc - 0.6, 0.7], [zc + 0.6, 0.7]], 0xd23b7a); }
    { const c: P = [16423.5, 5644], z = heightAt(...c); for (const e of [-3.4, 3.4]) for (const f of [-1.6, 1.6]) rod([c[0] + e, c[1] + f * 0.8], z, [c[0], c[1] + f * 0.4], z + 7, 0.22, 0xd23b7a); rod(c, z + 7, [c[0] + 2.4, c[1] + 0.6], z + 2.4, 0.18, 0xf0c33c); box(c[0] + 2.4, c[1] + 0.6, ALONG, 5.4, 1.8, z + 1.4, z + 2.6, plain(0xe86a9a, 0xf0c33c)); }
    for (const [x, y, r, col] of [[16414.5, 5665.5, 3, 0xd9574a], [16431, 5640, 2.6, 0x3fb0d8]]) { const z = heightAt(x, y); turn(x, y, [[z, r * 0.9], [z + 0.7, r * 0.9]], 0xe9e2d4); turn(x, y, [[z + 0.7, 0.3], [z + 3, 0.3]], 0xf0c33c); for (let k = 0; k < 6; k++) turn(x + Math.cos(k) * r * 0.65, y + Math.sin(k) * r * 0.65, [[z + 1, 0.4], [z + 1.8, 0.25]], [0xf4f4f0, 0x4f9a4f, 0xe86a9a][k % 3]); turn(x, y, [[z + 3, r * 1.15], [z + 3.3, r], [z + 4.6, 0.2]], col); }
    block(rect([16429, 5649.5], [0.62, -0.785], 12, 5), 3, 0xf0923c, 0x8d8880); block(rect([16421.5, 5636], ALONG, 9, 5), 2.8, 0x3f8f6a, 0x3f7a5a, { roof: Roof.HIP, slope: 0.3 });
    crowd(ccw([[16410, 5668], [16422, 5668], [16434, 5640], [16420, 5630]]), 14, 5145);

    // ---- behind the funfair: the children's club, a white tunnel tent, the dark shed, the white roof by the little round pool
    block(ccw([[16388, 5704.6], [16397.7, 5710], [16405, 5696], [16396, 5692]]), 4, 0x4a7fb0, 0xe3dccb);
    prism(ccw([[16382.3, 5714.6], [16392.7, 5720], [16396, 5710.8], [16387.7, 5706]]), heightAt(16389, 5713) - 0.5, heightAt(16389, 5713) + 3.2, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.45, wc: 0xf0ede6, rc: 0xfbfaf6 });
    block(ccw([[16397, 5690], [16407, 5694.6], [16411, 5687], [16401, 5684.5]]), 3, 0x5a6a62, 0x4a5a55);
    block(ccw([[16367.3, 5735.4], [16380, 5743], [16385, 5730.8], [16375.4, 5726]]), 3.6, 0xe9e2d4, 0xf6f3ec, { roof: Roof.VAULT, slope: 0.25 });
    block(ccw([[16366, 5734], [16370, 5739], [16377, 5728], [16373, 5725]]), 3, 0x8d9298, 0x777c84);
    parasols(s, [[16379, 5722], [16382, 5717.5], [16388, 5723.5]], [0, -1], 3.6);
    awning(s, [[16359.5, 5742], [16372, 5749], [16370, 5753], [16357.5, 5746.5]], 4);
    slats(rect([16365, 5745], [0.87, 0.5], 12, 7), 3.2, FRAME, 1.5); for (let k = 0; k < 8; k++) table([16361.5 + (k % 4) * 2.8, 5741.5 + (k % 4) * 1.6 + Math.floor(k / 4) * 3.2], 0xf4f1ea, 0.5);
    playground([16401, 5718], 4, 5146);

    // ---- the lawn: straw huts and the red-roofed one; the row of huts behind the beach roofs
    block(rect([16376, 5612.5], ALONG, 9, 7), 3.2, 0x8a5a44, 0x9a3f3a, { roof: Roof.HIP, slope: 0.45 });
    cabin([16386, 5620], ALONG, 4.2, THATCH, false); cabin([16369.5, 5629], ALONG, 4, THATCH, false);
    for (let id = 948417055; id <= 948417066; id++) { const p = outline(id); if (p.length > 2) cabin([(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], ALONG, 3.6, THATCH); }
    for (const [x, y, red] of [[16389, 5575, 0], [16395, 5578, 0], [16392.5, 5568.5, 1], [16400, 5571, 0], [16396.5, 5561.5, 0], [16404, 5564, 0], [16401.5, 5554.5, 1], [16408.5, 5557, 0], [16406.5, 5548.5, 1]]) { cabin([x, y], ALONG, 3.8, 0xc9b08c); if (red) box(x + 1.4, y - 2.2, ALONG, 2.6, 1.6, heightAt(x, y) + 2.2, heightAt(x, y) + 2.4, plain(0xc8402f, 0xc8402f, { airy: true })); }

    // ---- the beach: rows of white roofs, their paths, banana boats on the sand
    for (const p of [BEACH_ROOFS, BEACH_ROOFS2]) for (let j = 0; j < 7; j++) for (let k = -4; k < 18; k++) {
      const a = k * 4, b = j * 5.8 + 2, q: P = [(p === BEACH_ROOFS ? SAND_A[0] : p[0][0]) + SAND_U[0] * a + SAND_V[0] * b, (p === BEACH_ROOFS ? SAND_A[1] : p[0][1]) + SAND_U[1] * a + SAND_V[1] * b];
      if (!inside(p, ...q) || !inside(ZONES.adalya, ...q)) continue;
      const z = heightAt(...q);
      prism(rect(q, SAND_U, 3.7, 4), z + 2.6, z + 2.95, { roof: Roof.PLAIN, wc: 0xc9c2b4, rc: (j + k) % 2 ? CLOTH : 0xf0ece2, airy: true });
      for (const e of [-1.7, 1.7]) rod([q[0] + SAND_U[0] * e, q[1] + SAND_U[1] * e], z, [q[0] + SAND_U[0] * e, q[1] + SAND_U[1] * e], z + 2.7, 0.09, FRAME);
      if (j === 6 || k % 5 === 0) lounger([q[0] + SAND_V[0] * 1.2, q[1] + SAND_V[1] * 1.2], SAND_V, 0xf4f1ea);
    }
    for (const [x, y] of [[16452, 5535], [16461.5, 5541]]) { const z = heightAt(x, y) + 0.1; box(x, y, [0.88, 0.47], 8.6, 1.4, z, z + 0.7, plain(0xd9dcdb, 0xf4f4f0)); for (let k = 0; k < 6; k++) turn(x - 3 + k * 1.2, y - 1.6 + k * 0.64, [[z + 0.7, 0.35], [z + 1.2, 0.2]], 0x8a3f42); }

    // ---- the pier: white and wine parasols round the square head, the bar's grey roof, an orange tent, tables, curtained cabins at the sea end
    { const at = (a: number, b: number): P => [HEAD[0][0] + 0.877 * a + 0.481 * b, HEAD[0][1] + 0.481 * a - 0.877 * b], u: P = [0.877, 0.481], z = 0.9;
      const shade = (q: P, c: number) => { turn(...q, [[z, 0.09], [z + 2.1, 0.09]], 0xe9e2d4); turn(...q, [[z + 2.1, 1.45], [z + 2.3, 1.4], [z + 2.9, 0.1]], c); box(q[0], q[1] - 1.2, u, 1.8, 0.65, z, z + 0.4, plain(0xe3ddd0, 0xf8f6f0)); };
      for (let k = 0; k < 9; k++) { shade(at(2.2, 3.5 + k * 3.7), k === 3 ? 0x8a3f42 : CLOTH); shade(at(26.3, 3.5 + k * 3.7), k % 4 === 1 ? 0x8a3f42 : CLOTH); }
      for (let k = 0; k < 4; k++) { shade(at(6.5 + k * 3.4, 1.8), CLOTH); shade(at(6 + k * 3.2, 33.5), k % 2 ? 0x8a3f42 : CLOTH); }
      prism(rect(at(13.5, 10), u, 7, 7), z + 3, z + 3.4, { roof: Roof.HIP, slope: 0.35, wc: 0xc9c4ba, rc: 0xb9bcbe }); for (const e of [-2.8, 2.8]) for (const f of [-2.8, 2.8]) box(...at(13.5 + e, 10 + f), u, 0.3, 0.3, z, z + 3.1, plain(WHITE));
      prism(rect(at(14.5, 17.5), u, 4.4, 4.4), z + 2.6, z + 2.9, { roof: Roof.TENT, slope: 0.7, wc: 0xd9782c, rc: 0xe8923a }); box(...at(14.5, 17.5), u, 2, 2, z, z + 2.7, plain(TIMBER));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box(...at(8 + i * 3.6, 22 + j * 2.6), u, 1.1, 1.1, z, z + 0.8, plain(0x6d5a48, 0x4a3a32));
      for (let k = 0; k < 4; k++) { const q = at(4.5 + k * 6.5, 38.4); for (const e of [-2.2, 2.2]) for (const f of [-1.6, 1.6]) rod([q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z, [q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z + 2.6, 0.1, WHITE); prism(rect(q, u, 5.2, 3.8), z + 2.6, z + 2.9, { roof: Roof.TENT, slope: 0.3, wc: CLOTH, rc: CLOTH, airy: true }); box(...q, u, 2.2, 1.8, z, z + 0.5, plain(0xc9b08c, 0xf4f1ea)); }
      flags([at(25, 36), at(25.1, 36)], 1);
      for (let k = 0; k <= 8; k++) { const t = k / 8, q: P = [WALK[0][0] + (WALK[1][0] - WALK[0][0]) * t - 1.9, WALK[0][1] + (WALK[1][1] - WALK[0][1]) * t - 1.2]; rod(q, 0.6, q, 2.6, 0.08, 0x3a4350); turn(...q, [[2.6, 0.35], [2.9, 0.45], [3.2, 0.2]], 0xfbf6e0); } }
    for (const l of [[[16440, 5516], [16493, 5461]], [[16495, 5460], [16544, 5497]]] as P[][]) walk(l, 6.5, 2, (x, y) => { if (inside(ZONES.adalya, x, y)) turn(x, y, [[0, 0.35], [0.45, 0.25]], 0xf8f8f4); });
    crowd(HEAD, 12, 5147); crowd(ccw([[16440, 5555], [16475, 5575], [16486, 5560], [16452, 5540]]), 10, 5148);
    for (let k = 0; k < 14; k++) { const x = 16305 + hash(k, 5150) * 60, y = 5735 + hash(k, 5151) * 70; if (s.clear(x, y, 0.6) && s.classAt(x, y) === C.KORDON) palm([x, y], 4.5 + hash(k, 5152) * 2, k, 2); }
  },
};
