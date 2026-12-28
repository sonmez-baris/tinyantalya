// Royal Holiday Palace: a golden-ochre palace ten floors high, its bowed front between two domed towers facing the road, mansards with
// dormers, and behind it the river of striped pools, the theatre, the fun fair, five slides and the white awnings of the beach. Layout off
// the 2026 satellite images; looks off web photographs, mostly undated.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort } from "./resort.ts";
import { ZONES } from "./zones.ts";

const OCHRE = 0xfcd68a, TRIM = 0xf8f0e0, TILE = 0xa9735a, WHITE = 0xf8f6f0, DOME = 0xdfe4e4, IRON = 0xd9dcdb, U: P = [0.49, -0.872], V: P = [0.872, 0.49], SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53];
/** A point of the palace: `a` metres from the fountain of its forecourt towards the gardens, `b` to the east of that line. */
const at = (a: number, b: number): P => [15873.6 + U[0] * a + V[0] * b, 5717.5 + U[1] * a + V[1] * b];
const shape = (...q: number[]): P[] => { const p: P[] = []; for (let i = 0; i < q.length; i += 2) p.push(at(q[i], q[i + 1])); return ccw(p); };
/** The bow of the front: how far back its middle line lies, `b` metres off the middle. */
const bow = (b: number) => 41 - 15 * (b / 46) ** 2;
const FRONT = [-46, -36, -26, -16, -7, 0, 7, 16, 26, 36, 46];

const RIVER: P[] = [[15918.8, 5572.1], [15928, 5569.8], [15933.8, 5574], [15941.3, 5575.1], [15948.5, 5570.6], [15954.2, 5564.6], [15959.5, 5549.6], [15965.8, 5537.9], [15970.9, 5533.4], [15983.6, 5524.9], [15989.9, 5518.8], [15994.5, 5510.6], [15996.6, 5501], [15996.4, 5491], [15993.8, 5482.7], [16000.2, 5472.4], [16006.5, 5472.3], [16012.7, 5462.4], [16006.7, 5461.6], [15998.9, 5456.6], [16009.2, 5440.3], [16017, 5445.3], [16012, 5453.3], [16025.8, 5462.1], [16019.9, 5492.5], [16015.2, 5497.8], [16009.6, 5505.9], [16009.8, 5512.9], [16013.3, 5518.9], [16008, 5526.5], [16002, 5529.4], [15995.8, 5530.1], [15988.8, 5533.7], [15981, 5541.9], [15975.4, 5550.8], [15973.3, 5563.8], [15977.8, 5574.6], [15971.9, 5581.5], [15968.2, 5590], [15970.5, 5600.6], [15968.7, 5607.3], [15963.3, 5612.4], [15960.8, 5607.2], [15964.6, 5603.2], [15964.7, 5598.5], [15961.3, 5592.5], [15960.3, 5584.9], [15955, 5579.8], [15949.2, 5579.2], [15952.1, 5583.3], [15949.8, 5586.9], [15946.9, 5584.7], [15946.3, 5581.1], [15942.8, 5589.4], [15933.2, 5586.4], [15924.9, 5580.4]];
const SLIDE_POOL: P[] = [[16048, 5451], [16060, 5458], [16069, 5444], [16057, 5437]];
const KIDS: P[] = curve([[15893, 5572], [15899, 5579], [15907, 5577], [15909, 5571], [15907, 5566], [15916, 5562], [15917, 5552], [15909, 5548], [15900, 5550], [15896, 5560]], 3);
/** The long walk on its own bridge from the house to the beach, and the little humped bridges over the water. */
const SPINE: P[] = [[15949, 5590], [15960, 5574], [15970, 5552], [15981, 5533], [15992, 5523.5], [15998, 5515], [16001, 5500], [16003.5, 5485], [16013, 5468], [16022, 5458], [16036, 5438], [16053, 5417], [16062, 5397], [16077, 5378], [16092, 5368]];
const BRIDGES: [P, P][] = [[[15947, 5564], [15957, 5581]], [[15995, 5531], [15996, 5519]], [[15982, 5513], [15993, 5520]], [[15999, 5464], [16012, 5474]]];
/** The wave of paler tiles on the floor of the pools: lines along the flow, swinging, kept inside the outline. */
const bands = (p: P[], u: P, gap: number, w: number) => {
  const q = offset(ccw(p), -0.5), out: P[][] = [], [x0, y0] = p[0];
  for (let k = -24; k <= 24; k++) {
    let run: P[] = [];
    for (let t = -180; t <= 180; t += 3) {
      const e = k * gap + Math.sin(t / 7) * 1.5, x = x0 + u[0] * t - u[1] * e, y = y0 + u[1] * t + u[0] * e;
      if (inside(q, x, y)) run.push([x, y]); else { if (run.length > 2) out.push(...thick(run, w, false)); run = []; }
    }
    if (run.length > 2) out.push(...thick(run, w, false));
  }
  return out;
};

export const holiday: Resort = {
  name: "Royal Holiday Palace", zone: ZONES.holiday,
  decks: [{ p: ccw([[15878, 5585], [15945, 5622], [15975, 5598], [16030, 5468], [16075, 5448], [16058, 5425], [15990, 5448], [15930, 5520]]) }],
  pools: [
    { p: RIVER }, ...bands(RIVER, [0.46, -0.888], 3.4, 1.3).map(p => ({ p, c: C.AZURE, rim: 0, bathers: false })),
    { p: SLIDE_POOL }, ...bands(SLIDE_POOL, [0.84, 0.54], 3, 1.2).map(p => ({ p, c: C.AZURE, rim: 0, bathers: false })),
    { p: KIDS, c: C.AZURE }, { p: arc([15929, 5548], 4.6, 0, 340, 18), c: C.AZURE }, { p: arc([15939.5, 5531], 5, 0, 340, 18), c: C.AZURE }, { p: arc([15947.5, 5581], 2.2, 0, 340, 12), c: C.AZURE, rim: 0.5 },
  ],
  courts: [{ kind: "tennis", at: [16018.5, 5407.5], u: [0.54, -0.84], l: 36, w: 17, round: C.PITCH, inner: C.CLAY }],
  lots: [{ l: [[15815, 5666], [15829, 5649]], full: 0.6 }, { l: [[15834, 5705], [15866, 5732]], full: 0.55 }],
  edges: [
    { l: [[15806, 5670], [15836, 5695], [15862, 5716.5]], kind: "fence", h: 1.7, c: TRIM }, { l: [[15874, 5726.5], [15929, 5772]], kind: "fence", h: 1.7, c: TRIM }, { l: [[15808, 5667], [15836, 5691], [15860, 5711]], kind: "hedge", h: 1.3 }, { l: [[15877, 5724], [15927, 5767]], kind: "hedge", h: 1.3 },
    { l: [[15805, 5668], [15860, 5594], [15920, 5513], [15975, 5439], [16033, 5361]], kind: "fence", h: 1.9 }, { l: [[15808, 5663], [15860, 5592], [15910, 5524]], kind: "hedge", h: 2.2, w: 1.8 }, { l: [[15928, 5500], [15972, 5440], [16002, 5398], [16028, 5362]], kind: "hedge", h: 2.6, w: 2.4 },
    { l: [[15933, 5772], [15995, 5573], [16108, 5401]], kind: "fence", h: 1.9 }, { l: [[15972, 5634], [15995, 5569], [16040, 5500], [16090, 5424]], kind: "hedge", h: 2, w: 1.8 },
    { l: [[16034, 5352], [16086, 5378]], kind: "hedge", h: 1.2 }, { l: [[16100, 5384], [16118, 5396]], kind: "hedge", h: 1.2 },
  ],
  rows: [
    { l: [[15921, 5570], [15929, 5568], [15940, 5576], [15950, 5569]], side: -1, step: 3 }, { l: [[15958, 5548], [15966, 5537], [15982, 5524], [15989, 5516]], side: -1, step: 3 }, { l: [[15996, 5504], [15996, 5492], [15993, 5482], [16000, 5470]], side: -1, step: 3 },
    { l: [[15923, 5581], [15934, 5588], [15943, 5591]], side: 1, step: 3 }, { l: [[15968, 5612], [15973, 5600], [15970, 5588], [15979, 5576], [15976, 5566], [15977, 5552], [15990, 5534]], side: 1, step: 3 }, { l: [[16012, 5520], [16015, 5514], [16012, 5507], [16020, 5496]], side: 1, step: 3 },
    { l: [[15996, 5456], [16007, 5438], [16020, 5446]], side: -1, step: 3 }, { l: [[16069, 5440], [16058, 5433], [16048, 5439]], side: -1, step: 3 }, { l: [[16040, 5433], [16048, 5446]], side: 1, step: 3 },
  ],
  piers: [{ p: [[16135, 5299], [16142, 5303], [16140, 5305], [16147, 5309], [16151, 5304], [16162, 5285], [16161, 5279], [16155, 5275], [16150, 5283], [16141, 5277], [16147, 5269], [16141, 5265], [16139, 5269], [16134, 5266], [16122, 5285], [16117, 5289], [16125, 5292], [16133, 5297], [16093, 5369], [16097, 5371]], rail: true }],
  lamps: [[[15808, 5657], [15858, 5590], [15916, 5512], [15970, 5440], [16026, 5368]], [[15964, 5622], [15990, 5560], [16034, 5492], [16080, 5424]], [[15838, 5697], [15866, 5718], [15878, 5716]]],
  palmRows: [[[15868, 5728], [15886, 5706]], [[15861, 5719], [15878, 5699]], [[15880, 5588], [15943, 5625], [15964, 5620]], [[15957, 5576], [15972, 5549], [15979, 5540]], [[16004, 5492], [16012, 5478]], [[15946, 5562], [15962, 5532], [15975, 5520]], [[16040, 5421], [16070, 5380]]],
  tree: (x, y, r, k) => (y < 5435 && x < 16060 ? (k < 0.7 ? "palm" : "leaf") : y > 5610 ? (k < 0.6 ? "palm" : "pine") : x > 16040 ? (r < 2 ? "citrus" : k < 0.5 ? "leaf" : "pine") : k < 0.45 && r < 3.2 ? "palm" : k < 0.55 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // the forecourt: the road's edge, the drive looping round the lily of water, the two paved terraces' aprons
    paint(ccw([[15804, 5671], [15931, 5775], [15972, 5642], [15940, 5622], [15862, 5578]]), C.KORDON);
    paint(ccw([[15815, 5678], [15830, 5691], [15860, 5650], [15846, 5640]]), C.TARMAC);
    paint(shape(-9, -18, 30, -16, 30, 16, -9, 18), C.PAVERS); const oval = arc([0, 0], 1, 0, 345, 28).map(([c, s]): P => at(13 + c * 13, s * 9.5)); paint(oval, C.LAWN); ring(oval, 1, C.RIM);
    for (let k = 0; k < 6; k++) { const t = (k * 1.047), d: P = [Math.cos(t), Math.sin(t)], o = at(13, 0); paint(curve([o, [o[0] + d[0] * 4 - d[1] * 2.4, o[1] + d[1] * 4 + d[0] * 2.4], [o[0] + d[0] * 8, o[1] + d[1] * 8], [o[0] + d[0] * 4 + d[1] * 2.4, o[1] + d[1] * 4 - d[0] * 2.4]], 4), k % 2 ? C.AZURE : C.RIM); }
    way([at(-12, 0), at(0, 0)], 8, C.PAVERS); way([[15820, 5661], [15862, 5606], [15885, 5576]], 3.2, C.CONCRETE);
    // the grey decks and pale walks of the gardens
    paint(ccw([[15884, 5582], [15900, 5588], [15945, 5622], [15975, 5608], [15984, 5578], [15996, 5540], [16020, 5524], [16028, 5468], [16046, 5462], [16074, 5445], [16062, 5424], [16030, 5438], [16012, 5433], [15996, 5448], [15988, 5472], [15962, 5482], [15938, 5520], [15912, 5540], [15890, 5562]]), C.PLAZA);
    ring(ccw(RIVER), 4.6, C.KORDON); ring(ccw(SLIDE_POOL), 4, C.KORDON); ring(ccw(KIDS), 3, C.KORDON);
    for (const [x, y, r] of [[15929, 5548, 9], [15939.5, 5531, 9.6]]) { paint(arc([x, y], r, 0, 340, 24), C.KORDON); ring(arc([x, y], r - 2.6, 0, 340, 24), 1, C.BEDS); paint(arc([x, y], 6, 0, 340, 18), C.PLAZA); }
    paint(arc([15936, 5596], 9, 0, 340, 24), C.KORDON); paint(arc([15936, 5596], 7, 0, 340, 24), C.BEDS); way([[15936, 5596], [15944, 5585]], 4, C.KORDON); way([[15905, 5588], [15936, 5596], [15950, 5592]], 4, C.KORDON);
    for (const q of [[[15920, 5564], [15938, 5560], [15950, 5550]], [[15906, 5542], [15918, 5522], [15936, 5517]], [[15948, 5549], [15962, 5530], [15978, 5518]]] as P[][]) way(q, 2.6, C.KORDON);
    way(SPINE, 6.4, C.PLAZA);
    // the fun fair's ground, the huts' garden, the paths to the beach
    paint(ccw([[15958, 5470], [15976, 5476], [15998, 5448], [15996, 5430], [15984, 5434]]), C.RUBBER);
    paint(ccw([[16014, 5432], [16040, 5434], [16062, 5400], [16052, 5374], [16030, 5378]]), C.LAWN, o => o !== C.PITCH && o !== C.CLAY && o !== C.LINE);
    paint(ccw([[16052, 5392], [16066, 5428], [16092, 5422], [16104, 5402], [16090, 5382], [16068, 5378]]), C.KORDON);
    paint(ccw([[16034, 5355], [16048, 5372], [16066, 5376], [16086, 5379], [16062, 5362], [16046, 5350]]), C.LAWN);
    way([[16020, 5390], [16042, 5380], [16058, 5388], [16072, 5380]], 3, C.KORDON);
    // the sand before the awnings and the boards to the pier
    paint(ccw([[16028, 5340], [16044, 5352], [16088, 5378], [16100, 5382], [16128, 5398], [16144, 5362], [16040, 5310]]), C.SAND);
    way([[16077, 5378], [16096, 5368]], 4, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, board, heightAt, on, slide, coil, tower, seats, solar, plant, flags, playground, crowd, plain, palm, shade, cabin, lounger, clear, fountain, outline } = s;
    const g = heightAt(...at(60, 0)), palace = { wall: Wall.PALACE, wc: OCHRE, rc: 0xe9ddc4, floor: 3.05 };
    const ring = (p: P[], z: number, out: number, c = TRIM) => prism(offset(p, out), z, z + 0.55, plain(c));
    /** A balustrade along the edge of a terrace: a pale rail, a knob every few metres. */
    const balustrade = (p: P[], z: number) => { for (const q of thick([...p, p[0]], 0.3, false)) prism(q, z + 0.9, z + 1.25, plain(TRIM)); walk([...p, p[0]], 5.6, 0, (x, y) => turn(x, y, [[z, 0.32], [z + 1.5, 0.3], [z + 1.8, 0.5], [z + 2.3, 0.08]], TRIM)); };
    /** A little dome with its spike on a round drum. */
    const cupola = (q: P, z: number, r: number) => turn(...q, [[z, r], [z + r * 0.35, r * 1.08], [z + r, r * 0.8], [z + r * 1.4, r * 0.3], [z + r * 1.7, r * 0.34], [z + r * 2.7, 0.08]], DOME, Tex.LEAD);
    // ---- the podium of two arcaded floors under the whole house, with the terraces on either side of the forecourt
    { const p = outline(194525144); prism(p, g - 3, g + 7.2, { wall: Wall.ARCHES, wc: OCHRE, rc: 0xeee3cc, floor: 3.6 }); ring(p, g + 6.8, 0.6); balustrade(offset(p, -0.3), g + 7.2); }
    for (const b of [-41, 42]) {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((i + j) % 2 === 0) { const q = at(14 + i * 7.5, b + j * 8); if (inside(outline(194525144), ...q)) prism(rect(q, [0.96, -0.27], 7, 7), g + 7.2, g + 7.3, plain(0xd9b080)); }
      for (let k = 0; k < 6; k++) { const q = at(7 + (k % 3) * 7, b - 7 + (k >> 1) * 6); turn(...q, [[g + 7.2, 0.6], [g + 8, 0.7]], 0xc9a36a); turn(...q, [[g + 8, 0.9], [g + 8.8, 1], [g + 9.6, 0.2]], 0x5f8a48); }
    }
    // ---- the house: the flat heart with its solar panels and striped pergolas, then the bowed front and the two wings under mansards
    const north = FRONT.map(b => at(bow(b) - 8, b)), south = FRONT.map(b => at(bow(b) + 8, b));
    const front = ccw([...north, ...[...south].reverse()]);
    const west = shape(30, -54, 66, -53, 84, -46, 104, -41, 102, -27, 80, -32, 64, -39, 36, -39), east = shape(30, 54, 66, 53, 84, 46, 104, 41, 102, 27, 80, 32, 64, 39, 36, 39);
    const spurW = shape(76, -30, 92, -30, 89, -13, 76, -13), spurE = shape(76, 30, 92, 30, 89, 13, 76, 13);
    const heart = ccw([...[-40, -26, -12, 0, 12, 26, 40].map(b => at(bow(b) + 6, b)), at(70, 41), at(82, 30), at(82, -30), at(70, -41)]);
    prism(heart, g + 7, g + 28, palace); ring(heart, g + 28, 0.4); solar(shape(56, -34, 66, -34, 70, 34, 56, 34), g + 28.2, V, 2.4);
    for (const b of [-30, -19, 19, 30]) slats(shape(60, b - 4, 80, b - 4, 80, b + 4, 60, b + 4).map((q): P => q), g - heightAt(...at(70, b)) + 29.6, 0xe9dcc2, 1.5);
    plant(shape(66, -12, 66, 12, 58, 12, 58, -12), g + 28, 8, 1601);
    for (const p of [front, west, east, spurW, spurE]) {
      prism(p, g + 7, g + 30, palace); ring(p, g + 13.6, 0.7); ring(p, g + 30, 0.9); prism(offset(p, 0.3), g + 30.5, g + 32, { wall: Wall.PLAIN, wc: TILE, rc: TILE, roof: Roof.HIP, slope: 0.62 });
    }
    // the rounded balcony bays of the front, the arcaded top storey
    for (let k = 0; k < FRONT.length - 1; k++) for (let f = 0; f < 2; f++) { const b0 = FRONT[k], b1 = FRONT[k + 1]; for (const q of thick([at(bow(b0) - 8.6, b0), at(bow(b1) - 8.6, b1)], 0.5, false)) prism(q, g + 19.8 + f * 6.1, g + 20.25 + f * 6.1, plain(TRIM)); }
    // the dormers: little gabled windows along every eave
    for (const l of [north, south, [at(34, -52), at(66, -52), at(84, -45), at(100, -40)], [at(34, 52), at(66, 52), at(84, 45), at(100, 40)], [at(38, -40), at(64, -40), at(80, -33)], [at(38, 40), at(64, 40), at(80, 33)]])
      walk(l, 5.2, 2.6, (x, y, dx, dy) => { const u: P = [dx, dy]; box(x, y, u, 2, 1.7, g + 30.6, g + 33, plain(OCHRE)); box(x, y, u, 2.4, 2.1, g + 33, g + 33.2, { roof: Roof.HIP, slope: 0.95, wc: TILE, rc: TILE }); });
    // ---- the middle of the front: a taller pavilion with its pediment, the portico before the door
    { const p = shape(30, -8, 49, -8, 49, 8, 30, 8); prism(p, g + 7, g + 36, palace); ring(p, g + 30, 0.9); ring(p, g + 36, 0.8); prism(offset(p, 0.2), g + 36.5, g + 37, { wall: Wall.PLAIN, wc: TILE, rc: TILE, roof: Roof.HIP, slope: 0.6 });
      prism(shape(28.6, -5, 32, -5, 32, 5, 28.6, 5), g + 36.5, g + 39.5, { wall: Wall.PALACE, wc: OCHRE, rc: TRIM, floor: 3 }); prism(shape(28.4, -5.6, 32.2, -5.6, 32.2, 5.6, 28.4, 5.6), g + 39.5, g + 39.9, { wall: Wall.PLAIN, wc: TRIM, rc: TILE, roof: Roof.HIP, slope: 0.7 });
      for (const b of [-7.4, 7.4]) cupola(at(31, b), g + 37, 1.1); }
    { const p = shape(22, -6, 33, -6, 33, 6, 22, 6); canopy(p, g + 10.4 - heightAt(...at(27, 0)), TRIM, { roof: Roof.HIP, slope: 0.45, rc: 0xb9c4c8 }); for (const b of [-4, 4]) rod(at(23, b), heightAt(...at(23, b)), at(23, b), g + 10.4, 0.4, TRIM); board(...at(22.4, 0), g + 9.6, "ROYAL HOLIDAY PALACE", 0.75, 0x6a4a2c, TRIM); }
    // the block of the garden front, standing over the middle
    { const p = shape(68, -8, 92, -8, 92, 8, 68, 8); prism(p, g + 7, g + 33, palace); ring(p, g + 30, 0.8); ring(p, g + 33, 0.9); prism(offset(p, 0.4), g + 33.5, g + 34, { wall: Wall.PLAIN, wc: TILE, rc: TILE, roof: Roof.HIP, slope: 0.6 }); }
    // ---- the towers: a square shaft ringed with balconies and little turrets, a lantern storey, a white dome and its spire
    const palaceTower = (a: number, b: number, w: number) => {
      const q = at(a, b), p = rect(q, U, w, w);
      prism(p, g + 7, g + 40, palace); for (const z of [13.6, 19.8, 25.9, 32]) ring(p, g + z, 0.9); ring(p, g + 39.6, 0.8);
      for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = at(a + (e * w) / 2, b + (f * w) / 2); turn(...c, [[g + 7, 1.7], [g + 30, 1.7]], OCHRE); turn(...c, [[g + 30, 2.1], [g + 30.6, 2.1]], TRIM); cupola(c, g + 30.6, 1.5); turn(...at(a + e * w * 0.4, b + f * w * 0.4), [[g + 40, 0.45], [g + 42, 0.4], [g + 43.4, 0.06]], TRIM); }
      const up = rect(q, U, w * 0.62, w * 0.62); prism(up, g + 40, g + 47, { ...palace, floor: 7 }); ring(up, g + 47, 0.8);
      const drum = arc(q, w * 0.23, 0, 315, 7); prism(drum, g + 47.5, g + 52, { wall: Wall.PALACE, wc: OCHRE, rc: TRIM, floor: 4.5 }); turn(...q, [[g + 52, w * 0.29], [g + 52.6, w * 0.29]], TRIM); cupola(q, g + 52.6, w * 0.23);
      turn(...q, [[g + 52.6 + w * 0.56, 0.1], [g + 56 + w * 0.56, 0.05]], 0xd9b25a);
    };
    for (const [a, b] of [[26, -46], [26, 46], [100, -34], [100, 34]]) palaceTower(a, b, 12.5);
    for (const b of [-47, 47]) { const q = at(65, b); turn(...q, [[g + 7, 3.4], [g + 37, 3.4]], OCHRE); for (const z of [30, 36.6]) turn(...q, [[g + z, 4], [g + z + 0.6, 4]], TRIM); turn(...q, [[g + 37, 2.6], [g + 40, 2.6]], OCHRE); turn(...q, [[g + 40, 3], [g + 40.5, 3]], TRIM); cupola(q, g + 40.5, 2.6); }
    // ---- towards the gardens: the glass pyramids of the lower hall, the stepped terraces and their white awnings
    { const p = shape(84, -13, 106, -13, 106, 17, 84, 17); prism(p, g + 7, g + 8, plain(TRIM, 0xeee3cc)); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) prism(rect(at(88 + i * 7, -9 + j * 7), U, 6.4, 6.4), g + 8, g + 8.6, { wall: Wall.PLAIN, wc: 0x5f8a7a, rc: 0x7fb0a8, roof: Roof.PYRAMID, slope: 0.8 }); }
    for (const [x, y, l, w, h] of [[15862.5, 5622, 7, 15, 4], [15873, 5609, 8, 15, 4], [15886, 5596, 9, 16, 4], [15901, 5598, 17, 9, 3.6], [15915, 5601, 13, 8, 3.6], [15929, 5607, 15, 9, 3.6], [15945, 5618, 15, 9, 3.6], [15960, 5632, 15, 9, 3.6]]) {
      const u: P = w > l ? [0.66, -0.751] : [0.86, 0.51], q = rect([x, y], u, Math.max(l, w), Math.min(l, w)); canopy(q, h, WHITE, { roof: Roof.METAL }); }
    // the podium's garden terrace: striped pergolas, tables, pots of palms
    for (const [a, b, l] of [[107, -20, 14], [108, -2, 12], [108, 18, 14]]) slats(shape(a - 3.5, b - l / 2, a + 3.5, b - l / 2, a + 3.5, b + l / 2, a - 3.5, b + l / 2), g + 10.2 - heightAt(...at(a, b)), 0xf2e8d4, 1.2);
    for (let k = 0; k < 16; k++) { const q = at(99 + (k % 3) * 2.6, -26 + k * 3.6); if (k % 8 === 3) palm(q, 6, k, 2); else if (inside(outline(194525144), ...q)) { turn(...q, [[g + 7.2, 0.15], [g + 8.4, 0.15], [g + 8.5, 1.1], [g + 8.7, 0.1]], k % 3 ? WHITE : TILE); } }
    for (const b of [-30, -26, 26, 30]) { const q = at(92, b); turn(...q, [[g + 7.2, 0.7], [g + 8, 0.8]], 0xc9a36a); turn(...q, [[g + 8, 1], [g + 9, 1.1], [g + 10, 0.2]], 0x5f8a48); }
    for (let k = 0; k < 9; k++) { const b = -24 + k * 6; prism(rect(at(111, b), [0.96, -0.27], 3.4, 3.4), g + 7.2, g + 7.35, plain(0xd9b080)); if (k % 2) { const q = at(103, b + 2); turn(...q, [[g + 7.2, 0.08], [g + 9.4, 0.08], [g + 9.5, 1.5], [g + 10.1, 0.1]], WHITE); } }
    for (const l of [[at(108, -28), at(108, -2)], [at(108, 4), at(108, 36)]]) { for (const q of thick(l, 3.4, false)) prism(q, g - 3, g + 4, { wall: Wall.ARCHES, wc: OCHRE, rc: 0xeee3cc, floor: 4 }); balustrade(thick(l, 3.4, false)[0], g + 4); }
    // ---- the forecourt: the fountain in the lily, the gatehouse under its little dome, flags
    fountain(at(13, 0), 3.4); { const q = at(-6, 0), z = heightAt(...q); for (const b of [-4.5, 4.5]) { const c = at(-6, b); box(...c, V, 2.4, 2.4, z, z + 4, plain(TRIM)); cupola(c, z + 4, 1.1); } box(...q, V, 9, 1.4, z + 4, z + 4.8, plain(TRIM, TILE)); cupola(q, z + 4.8, 1.8); board(...at(-6.9, 0), z + 4.4, "HOLIDAY", 0.7, 0x6a4a2c, TRIM); }
    flags([at(-4, -22), at(-4, -12)], 4); for (const b of [-16, 16]) for (let k = 0; k < 4; k++) { const q = at(3 + k * 7, b); if (on(q) && clear(...q, 0.8)) palm(q, 7); }
    // ---- the round dark-green hall roof by the river: an open cafe under a ribbed dome
    { const p = curve([[15976, 5566], [15981, 5572], [15989, 5570], [15999, 5553], [16004, 5541], [15998, 5536], [15990, 5537], [15981, 5547], [15975, 5556]], 4), z = heightAt(15989, 5553); for (const q of offset(p, -1.2).filter((_, i) => i % 3 === 0)) rod(q, z, q, z + 4, 0.18, 0xa98a62);
      prism(p, z + 4, z + 4.6, { wall: Wall.PLAIN, wc: 0x8a6f52, rc: 0x76807a, roof: Roof.HIP, slope: 0.28 }); for (let k = 0; k < 14; k++) { const a = k * 0.4488; rod([15989.5, 5554], z + 8, [15989.5 + Math.cos(a) * 11.5, 5554 + Math.sin(a) * 16], z + 4.8, 0.18, 0xb9a98c); } turn(15989.5, 5554, [[z + 7.6, 2], [z + 8.6, 1.4], [z + 9.2, 0.2]], 0x8a8f8a); }
    // ---- the theatre: rows of seats to the north-east, its stage to the south-west, the arcade of food stalls round the back
    { const q: P = [15956.5, 5494.5], z = heightAt(...q); seats(q, 9, 23.5, -52, 122, 10, 0xcdc0ac, 0.46);
      const rim = ccw([...arc(q, 23.5, -55, 125, 18), ...arc(q, 28.5, -55, 125, 18).reverse()]); for (let i = 0; i < 18; i++) { const a = arc(q, 23.5, -55, 125, 18), o = arc(q, 28.5, -55, 125, 18); prism(ccw([a[i], a[i + 1], o[i + 1], o[i]]), z - 0.5, z + 6, { wall: Wall.ARCHES, wc: 0xc9b496, rc: 0xd9cbb0, floor: 5 }); }
      for (const q2 of thick(rim.slice(19), 0.3, false)) prism(q2, z + 6, z + 7, plain(TRIM, TRIM, { airy: true }));
      prism(ccw(arc(q, 8, 125, 305, 14)), z - 0.5, z + 1.2, plain(0x6a4a44, 0x7a544c)); block(ccw([[15932, 5505], [15941, 5515], [15952, 5490], [15944, 5483]]), 5.4, 0xc9bba4, 0x8f948c, { roof: Roof.METAL }); turn(15950, 5494, [[z + 1.2, 0.3], [z + 7, 0.3]], 0x6a4a44); canopy(arc([15950, 5494], 6, 130, 300, 8), 6.4, 0x8a6a58, { roof: Roof.FLAT }); }
    // ---- the walk on its bridge: pale boards, white balusters; the humped bridges
    walk(SPINE, 2, 1, (x, y, dx, dy, d) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.1, 4.2, z + 0.4, z + 0.75, plain(0xc9b9a0, Math.round(d / 2) % 3 ? 0xd9d2c4 : 0xb9ada0)); for (const e of [-2.1, 2.1]) { box(x - dy * e, y + dx * e, [dx, dy], 2.05, 0.2, z + 1.55, z + 1.75, plain(TRIM)); rod([x - dy * e, y + dx * e], z, [x - dy * e, y + dx * e], z + 1.7, 0.11, TRIM); } });
    for (const [a, b] of BRIDGES) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.round(l / 1.4), z = heightAt(...a); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, h = z + 0.3 + Math.sin(t * Math.PI) * 1.4, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; box(x, y, u, l / n + 0.08, 3.2, h, h + 0.28, plain(0xc9b9a0, 0xd9d2c4)); for (const e of [-1.6, 1.6]) box(x - u[1] * e, y + u[0] * e, u, l / n + 0.08, 0.2, h + 0.9, h + 1.1, plain(TRIM, TRIM, { airy: true })); if (k % 2 === 0) for (const e of [-1.6, 1.6]) rod([x - u[1] * e, y + u[0] * e], h, [x - u[1] * e, y + u[0] * e], h + 1, 0.09, TRIM); } }
    // planted islands, the little fountains in the round basins
    for (const [x, y] of [[15964, 5553], [15991, 5527], [16004, 5478], [15957, 5566], [16009, 5491]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z, 2.2], [z + 0.45, 2.2]], 0xe9e4da); turn(x, y, [[z + 0.45, 1.8], [z + 0.9, 1.4]], 0x5f8a48); palm([x, y], 7.5, Math.round(x + y), 2.4); }
    fountain([15929, 5548], 1.6); fountain([15939.5, 5531], 1.8); fountain([15936, 5596], 2.2);
    for (const [x, y] of [[15929, 5548], [15939.5, 5531]] as P[]) for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.3, q: P = [x + Math.cos(a) * 7.4, y + Math.sin(a) * 7.4]; if (k % 4 === 3) palm(q, 6, k * 7, 2); else shade(q, [-Math.cos(a), -Math.sin(a)], "round", 0xf6f2e8, 1610 + k); }
    // ---- the children's water garden: slides, a mushroom shower, a climbing tower
    { const z = heightAt(15903, 5563); tower([15901, 5558], [0.8, -0.6], 3.4, 4.4, 0xf0c33c); slide([[15901, 5560, 4.4], ...coil([15904, 5566], 3, 230, 1, 3.6, 1.2), [15906, 5572, 0.3]], 0xd8432f, 1.4); slide([[15902, 5557, 4.4], [15907, 5555, 2.4], [15912, 5556, 0.3]], 0xf0c33c, 1.6);
      for (const [x, y, c] of [[15897, 5571, 0xd8432f], [15911, 5551, 0x2f8fc0], [15899, 5551, 0x4f9a4f]]) { rod([x, y], z, [x, y], z + 2.6, 0.2, WHITE); turn(x, y, [[z + 2.4, 2], [z + 3, 1.4], [z + 3.4, 0.15]], c); } }
    // ---- the aqua park: the start tower, the red-and-white, yellow and blue-and-white coils, the three straight chutes
    { const q: P = [16030, 5485], z = heightAt(...q); tower(q, [0.57, -0.82], 7, 9.6, 0); canopy(rect(q, [0.57, -0.82], 8, 8), 12.6, 0xc9bba4, { roof: Roof.HIP, slope: 0.25 }); if (on(q)) for (const [e, f] of [[-3.6, -3.6], [3.6, -3.6], [3.6, 3.6], [-3.6, 3.6]]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 12.6, 0.14, IRON);
      /** A coil in two colours: rings of one, then the other. */
      const striped = (l: [number, number, number][], c: number) => { slide(l, c, 1.7, true); for (let i = 2; i + 2 < l.length; i += 4) slide([l[i], l[i + 1]], WHITE, 1.9, true); };
      striped([[16027, 5486, 9.6], ...coil([16021.5, 5484.5], 3.6, 40, 0.9, 9, 7.2), ...coil([16026, 5475.5], 3.6, 110, 1.1, 6.6, 4.4), ...coil([16028.5, 5465], 3.6, 100, 1.2, 4, 1.8), [16038, 5461, 1.2], [16046, 5455, 0.4]], 0xd8432f);
      slide([[16030, 5481, 9.6], [16029, 5475, 8.4], ...coil([16034.5, 5469], 3.2, 150, 1, 7, 4.6), ...coil([16041, 5456], 3.2, 100, 1.1, 3.6, 1.4), [16049, 5449, 0.4]], 0xf0d23c, 1.7, true);
      striped([[16032, 5488, 9.6], ...coil([16035, 5493.5], 3.4, 250, 1, 9, 7.4), ...coil([16042, 5485], 3.4, 130, 1.1, 6.8, 5), ...coil([16046.5, 5476], 3.2, 90, 1, 4.6, 3), [16051, 5469, 2.2], [16057, 5457, 0.4]], 0x2f6fae);
      for (const [e, c] of [[0, 0x2f9a7a], [2.3, 0xe8872f], [4.6, 0x37a8c0]]) slide([[16031 + e, 5481 + e * 0.6, 9.6], [16037.5 + e, 5473 + e * 0.5, 6.2], [16043.5 + e, 5464.5 + e * 0.5, 3], [16049.5 + e, 5455 + e * 0.5, 0.4]], c, 1.9);
      for (const [x, y] of [[16022, 5492], [16040, 5479], [16046, 5466], [16033, 5460]] as P[]) rod([x, y], z, [x, y], z + 6, 0.2, IRON); }
    // ---- the fun fair: bumper cars under a striped roof, the ferris wheel, the swinging boat, the roundabouts
    { for (let k = 0; k < 8; k++) box(15967.5 + k * 2.25, 5460.5 + k * 1.1, [0.45, -0.89], 13, 2.5, heightAt(15975, 5465) + 3.4, heightAt(15975, 5465) + 3.8, plain(k % 2 ? 0xf0c33c : 0xd8432f, k % 2 ? 0xf2dc9a : 0xc9584a));
      for (const [x, y] of [[15965, 5465], [15972, 5455], [15981, 5473], [15988, 5463]] as P[]) rod([x, y], heightAt(x, y), [x, y], heightAt(x, y) + 3.6, 0.16, IRON);
      board(15970, 5455, heightAt(15970, 5455) + 5, "AUTO SCOOTER", 0.7, 0xffffff, 0xd8432f); for (let k = 0; k < 6; k++) { const q: P = [15971 + (k % 3) * 4.4 + (k >> 1), 5458 + (k >> 1) * 3.6]; box(...q, [Math.cos(k), Math.sin(k)], 1.8, 1.2, heightAt(...q), heightAt(...q) + 0.7, plain([0xd8432f, 0x2f6fae, 0xf0c33c][k % 3])); } }
    { const c: P = [15988, 5446], u: P = [0.95, -0.3], z = heightAt(...c), r = 7.4, hub = z + 9; for (const e of [-1.2, 1.2]) { const o: P = [c[0] - u[1] * e, c[1] + u[0] * e]; for (const d of [-4, 4]) rod([o[0] + u[0] * d, o[1] + u[1] * d], z, o, hub, 0.28, 0xc8372d);
        for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, b = ((k + 1) * Math.PI) / 8, p = (t: number): P => [o[0] + u[0] * Math.cos(t) * r, o[1] + u[1] * Math.cos(t) * r]; rod(p(a), hub + Math.sin(a) * r, p(b), hub + Math.sin(b) * r, 0.18, 0x2f4fae); if (k % 2 === 0) rod(o, hub, p(a), hub + Math.sin(a) * r, 0.09, 0xd8432f); } }
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, x = c[0] + u[0] * Math.cos(a) * r, y = c[1] + u[1] * Math.cos(a) * r, h = hub + Math.sin(a) * r; turn(x, y, [[h - 1.6, 0.7], [h - 0.7, 0.9]], [0xf0c33c, 0x2f9a7a, 0xd8432f, 0xf4f1ea][k % 4]); turn(x, y, [[h - 0.2, 1.1], [h + 0.3, 0.1]], 0xf4f1ea); } }
    { const c: P = [15976, 5448], z = heightAt(...c), u: P = [0.6, 0.8]; for (const e of [-1, 1]) for (const d of [-3.6, 3.6]) rod([c[0] + u[0] * d - u[1] * e * 1.4, c[1] + u[1] * d + u[0] * e * 1.4], z, [c[0] - u[1] * e * 1.4, c[1] + u[0] * e * 1.4], z + 7.6, 0.24, 0xc8372d); rod(c, z + 7.6, [c[0] + u[0] * 2, c[1] + u[1] * 2], z + 3, 0.2, IRON); box(c[0] + u[0] * 2.2, c[1] + u[1] * 2.2, u, 6.4, 2.6, z + 1.8, z + 3.2, plain(0xd8432f, 0xf0c33c)); }
    { const q: P = [15983, 5434], z = heightAt(...q); turn(...q, [[z, 0.4], [z + 4.4, 0.4]], IRON); for (let k = 0; k < 6; k++) { const a = k * 1.047, p: P = [q[0] + Math.cos(a) * 3.6, q[1] + Math.sin(a) * 3.6]; rod(q, z + 4.2, p, z + 1.6, 0.14, IRON); box(...p, [Math.cos(a), Math.sin(a)], 1.6, 0.9, z + 1, z + 1.7, plain([0x2f6fae, 0xf0c33c, 0xd8432f][k % 3])); }
      const w: P = [15993, 5432]; turn(...w, [[z, 3.6], [z + 0.5, 3.6]], 0xd9cdb8); turn(...w, [[z + 3.2, 4], [z + 3.6, 3.8], [z + 5.2, 0.2]], 0xe8707a); for (let k = 0; k < 6; k++) rod([w[0] + Math.cos(k) * 3.2, w[1] + Math.sin(k) * 3.2], z, [w[0] + Math.cos(k) * 3.2, w[1] + Math.sin(k) * 3.2], z + 3.4, 0.1, 0xf0c33c); }
    playground([15964, 5471], 4.5, 1620);
    // the long thatched food house west of the tennis court, the changing shed by it
    block(rect([16000, 5432], [0.82, 0.57], 14, 8), 3.4, 0xc9b496, 0x6f7a6a, { roof: Roof.HIP, slope: 0.3 });
    // ---- the village of round straw huts in the palms
    for (const [x, y, w] of [[16023.5, 5423.5, 5.4], [16028, 5428.5, 4.6], [16033.5, 5424.5, 4.6], [16025.5, 5415.5, 6], [16031, 5412, 7], [16034, 5406.5, 4.6], [16040.5, 5408.5, 4.4], [16037.5, 5419, 4.6], [16038, 5394, 6], [16048, 5389, 5], [16043, 5383, 5.4]]) {
      const q: P = [x, y], z = heightAt(x, y); turn(x, y, [[z, w * 0.36], [z + 2.4, w * 0.36]], 0xb99a74); turn(x, y, [[z + 2.4, w * 0.56], [z + 2.8, w * 0.52], [z + 2.4 + w * 0.6, 0.2]], 0x8d7a60); if (on(q)) rod(q, z + 2.4 + w * 0.6, q, z + 3.4 + w * 0.6, 0.1, 0x6a5a44); }
    block(ccw([[16029, 5421], [16036, 5416], [16032, 5410], [16026, 5418]]), 2.6, 0xb99a74, 0x7d6a54, { roof: Roof.HIP, slope: 0.4 });
    // ---- the crescent house of dark curved roofs before the beach
    { const c: P = [16076, 5409], z = heightAt(...c), moon = (r: number, hole: number, off: number) => ccw([...arc(c, r, -125, 125, 26), ...arc([c[0] - off, c[1] + off * 0.3], hole, -95, 95, 18).reverse()]);
      prism(moon(17.5, 14, 6), z - 0.5, z + 4.4, { wall: Wall.GLASS, wc: 0x8a8f98, rc: 0x565c6a }); for (const [r, h, k] of [[17.5, 4.4, 6], [13.5, 5.4, 7.4], [9.5, 6.4, 8]]) prism(ccw([...arc(c, r, -130, 130, 28), ...arc([c[0] - k, c[1] + k * 0.3], r - 1.5, -112, 112, 20).reverse()]), z + h, z + h + 0.7, plain(0x474d5c, 0x565c6a));
      turn(c[0] - 3, c[1] + 1, [[z, 5.4], [z + 0.6, 5.4]], 0xd9c4a8); }
    // ---- the beach: two blocks of cream awnings with dark red shade under them, loungers in front
    for (const [x, y, cols, rows] of [[16041.5, 5340.5, 4, 4], [16088.5, 5375, 2, 6]]) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const q: P = [x + ALONG[0] * (i * 13.2 + 5) + SEAWARD[0] * j * 4.3, y + ALONG[1] * (i * 13.2 + 5) + SEAWARD[1] * j * 4.3]; if (!on(q)) continue; canopy(rect(q, ALONG, 11.6, 3.3), 2.7, j % 3 === 2 ? 0xe4d8c4 : 0xf2ece0, { roof: Roof.METAL }); }
    for (const [x, y, n] of [[16049, 5321, 30], [16108, 5347, 16]]) for (let j = 0; j < 2; j++) for (let k = 0; k < n; k++) if (k % 8 !== 7) lounger([x + ALONG[0] * k * 1.75 + SEAWARD[0] * j * 2.8, y + ALONG[1] * k * 1.75 + SEAWARD[1] * j * 2.8], SEAWARD);
    for (let k = 0; k < 7; k++) shade([16056 + k * 6.8, 5319 + k * 4.2], SEAWARD, "round", 0xf6f2e8, 1630 + k);
    flags([[16086, 5376], [16082, 5374]], 2);
    // ---- the pier's deck: white pavilions, parasols and loungers, the flag
    for (const q of [[16141, 5280.5], [16141.5, 5269.5], [16154, 5279.5], [16127.5, 5291], [16145, 5302.5]] as P[]) { cabin(q, SEAWARD, 5, 0xf4f1ea); box(q[0], q[1], SEAWARD, 0.3, 4.6, 1.1, 3.4, plain(WHITE)); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [16128 + i * 4.6 + j * 2.4, 5288.5 + i * 2.8 - j * 4.2]; if ((i + j) % 2) shade(q, SEAWARD, "round", 0xf6f2e8, 1640 + i * 3 + j); else lounger(q, SEAWARD); }
    flags([[16150, 5272], [16153, 5274]], 2);
    // ---- garden furniture: kiosks, a few parasols on the eastern lawn, the guests
    for (const [x, y] of [[16030, 5512], [16040, 5500], [16046, 5490]] as P[]) cabin([x, y], U, 3.2, 0x8d7a60, false);
    for (let k = 0; k < 16; k++) { const q: P = [16032 + hash(k, 1650) * 36, 5448 + hash(k, 1651) * 70]; if (q[0] < 16110 - (q[1] - 5399) * 0.66 - 4 && q[0] > 16048 - (q[1] - 5448) * 0.4 && clear(...q, 1.6)) shade(q, SEAWARD, k % 3 ? "round" : "bare", 0xf6f2e8, 1660 + k); }
    for (const q of [[15906, 5580], [15920, 5563], [15945, 5543], [15958, 5521], [15978, 5531], [15988, 5443], [16048, 5467], [16066, 5452], [15921, 5590]] as P[]) if (clear(...q, 1)) palm(q, 8.5, q[0], 2.7);
    crowd(ccw([[15920, 5590], [15945, 5600], [15975, 5570], [15950, 5550]]), 14, 1670); crowd(ccw([[15970, 5440], [15995, 5455], [15998, 5430]]), 10, 1671); crowd(ccw([[16000, 5460], [16015, 5520], [16022, 5510], [16022, 5470]]), 10, 1672); crowd(shape(-2, -30, 22, -30, 22, -20, -2, -20), 6, 1673);
  },
};
