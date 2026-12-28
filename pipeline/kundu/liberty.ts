// Liberty Lara: two blue vaults of panels swelling over a white house with a wave of striped glass running down between them to the door, two
// round balconied towers towards the pools, the long winding pool with its boardwalk, and the thatched pier. Layout off the 2026 satellite
// images; looks off web photographs, mostly undated, the pool deck as renewed in 2023.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ee, CREAM = 0xe9e2d4, BLUE = 0x7fa6cc, EDGE = 0x3f86ad, TEAL = 0x9cc6c0, U: P = [0.66, -0.751], N: P = [0.751, 0.66], SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53];
/** A point of the main house: `u` metres from its door towards the pools, `v` to the left of that. */
const at = (u: number, v: number): P => [15757 + U[0] * u + N[0] * v, 5597 + U[1] * u + N[1] * v];
const box4 = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const SILENT: P[] = [[15823, 5481], [15798, 5517], [15809, 5525], [15810, 5530], [15813, 5528], [15815, 5525], [15820, 5526], [15823, 5523], [15821, 5517], [15817, 5514], [15820, 5509], [15822, 5502], [15828, 5497], [15834, 5490], [15833, 5487], [15835, 5483], [15831, 5480], [15828, 5484]];
const SHALLOW: P[] = [[15903.5, 5426], [15912, 5434], [15920, 5424], [15913, 5416.5]];
const KIDS: P[] = curve([[15867.7, 5413.8], [15874, 5415], [15877, 5420.8], [15882, 5421.5], [15884, 5417.5], [15882.8, 5413], [15889.6, 5410], [15889, 5404.6], [15885, 5402], [15881, 5404], [15877, 5408], [15875, 5404], [15871, 5404], [15867.7, 5411.5]], 3);
const BIG: P[] = [[15905, 5421], [15912, 5424], [15920, 5418], [15926, 5416], [15932, 5412], [15935, 5406], [15936, 5399], [15939, 5393], [15945, 5389], [15943, 5380], [15946, 5374], [15951, 5372], [15959, 5370], [15965, 5359.5], [15956, 5349], [15951, 5348.5], [15945, 5355], [15938, 5354], [15933, 5349], [15931, 5343], [15928, 5345.5], [15926, 5351], [15925, 5357], [15929.5, 5362], [15927, 5368], [15920, 5368.5], [15918, 5373], [15919, 5381], [15914, 5386], [15906, 5388], [15903, 5394], [15906, 5400], [15912, 5402], [15911, 5408], [15903, 5411], [15901, 5417]];
const SPLASH: P[] = [[15905, 5362], [15911, 5366], [15904, 5377], [15897, 5372]];
/** The boardwalk that swings across the big pool. */
const BOARDWALK: P[] = [[15901, 5402.5], [15908, 5400], [15916, 5397.5], [15924, 5393], [15929.5, 5386], [15933, 5377], [15935, 5367], [15936, 5360], [15938, 5352]];
const PIER: P[] = [[15971, 5296], [15974.5, 5299], [15999, 5273], [16022, 5242], [16029, 5246], [16037, 5233], [16031, 5229], [16039, 5218], [16048, 5224], [16056, 5211], [16034, 5196], [16025, 5209], [16034, 5215], [16026, 5226], [16020, 5222], [16011, 5234], [16017, 5238], [15995, 5270]];

export const liberty: Resort = {
  name: "Liberty Lara", zone: ZONES.liberty,
  decks: [{ p: ccw([[15800, 5478], [15846, 5532], [15880, 5470], [15965, 5362], [15945, 5332], [15920, 5325], [15860, 5415]]) }],
  pools: [{ p: SILENT }, { p: KIDS, c: C.AZURE }, { p: BIG }, { p: SPLASH }, { p: SHALLOW, c: C.AZURE, rim: 0.4 }],
  courts: [
    { kind: "tennis", at: [15895, 5496.5], u: [0.5, -0.866], l: 34, w: 17, round: C.PITCH, inner: C.CLAY }, { kind: "basket", at: [15911, 5473], u: [0.5, -0.866], l: 24, w: 17, round: C.PITCH, inner: C.HARD, fence: 3 },
    { kind: "football", at: [15861.5, 5551], u: [0.62, -0.785], l: 62, w: 34, round: C.LAWN },
  ],
  lots: [{ l: [[15722, 5631], [15742, 5651]], full: 0.45 }, { l: [[15770, 5642], [15786, 5653]], full: 0.5 }, { l: [[15784, 5601], [15800, 5583]], full: 0.6 }],
  edges: [
    { l: [[15707, 5622], [15757, 5662], [15777, 5697], [15802, 5671]], kind: "wall", h: 2, c: CREAM },
    { l: [[15803, 5670], [15860, 5593], [15920, 5512], [15975, 5438], [16022, 5374]], kind: "fence", h: 1.9 }, { l: [[15806, 5661], [15860, 5589], [15920, 5508], [15975, 5434], [16008, 5390]], kind: "hedge", h: 2.6, w: 3 },
    { l: [[15708, 5618], [15772, 5530], [15836, 5441], [15898, 5356], [15934, 5305]], kind: "hedge", h: 2.2, w: 1.8 },
    { l: [[15943, 5307], [15969, 5314]], kind: "hedge", h: 1 }, { l: [[15981, 5324], [16028, 5345]], kind: "hedge", h: 1.2 },
  ],
  rows: [
    { l: [[15913, 5436], [15924, 5421], [15936, 5413], [15941, 5397], [15949, 5390]], side: 1, step: 3 }, { l: [[15950, 5383], [15952, 5377], [15965, 5373], [15969, 5361]], side: 1, step: 3 }, { l: [[15968, 5356], [15950, 5344], [15938, 5347]], side: 1, step: 3, rows: 2 },
    { l: [[15901, 5390], [15901, 5399]], side: 1, step: 3 }, { l: [[15912, 5383], [15915, 5373], [15913, 5369]], side: -1, step: 3 }, { l: [[15899, 5416], [15900, 5406], [15906, 5409]], side: -1, step: 3 },
    { l: [[15886, 5423], [15892, 5412], [15893, 5401], [15886, 5397]], side: 1, step: 2.8 }, { l: [[15800, 5513], [15820, 5482], [15825, 5479]], side: -1, step: 3.2 }, { l: [[15826, 5520], [15825, 5503], [15838, 5490], [15839, 5481]], side: 1, step: 3.2, kind: "bare" },
  ],
  fields: [{ p: ccw([[15953, 5288], [15961, 5275], [15972, 5268], [15987, 5282], [15975, 5292], [15968, 5296]]), u: ALONG, dx: 3.8, dy: 3.8, kind: "thatch", c: 0x6d5a48, full: 0.9 }],
  piers: [{ p: PIER, rail: true }],
  lamps: [[[15802, 5662], [15860, 5583], [15920, 5502], [15972, 5432]], [[15727, 5626], [15748, 5642], [15765, 5624]], [[15972, 5334], [15950, 5366], [15920, 5416]]],
  palmRows: [[[15830, 5475], [15800, 5521]], [[15890, 5426], [15899, 5387], [15898, 5378]], [[15940, 5420], [15951, 5395], [15968, 5379]], [[15944, 5330], [15968, 5347]], [[15736, 5622], [15731, 5637]]],
  tree: (x, y, r, k) => {
    const east = x - (15803 + (5671 - y) * 0.742);
    return east > -26 ? (k < 0.45 ? "pine" : "leaf") : y < 5435 ? (k < 0.65 ? "palm" : "leaf") : y > 5640 ? (k < 0.5 ? "pine" : "leaf") : k < 0.3 && r < 3 ? "palm" : "leaf";
  },

  ground({ paint, way, ring }) {
    // the yard before the door: asphalt, the drive with its red kerbs round the rockery, the service yard with the sheds
    paint(ccw([[15709, 5622], [15757, 5661], [15776, 5694], [15800, 5668], [15814, 5646], [15782, 5618], [15757, 5595], [15742, 5583], [15728, 5601]]), C.TARMAC);
    paint(ccw([[15782, 5618], [15814, 5646], [15836, 5612], [15842, 5590], [15848, 5570], [15836, 5546], [15820, 5562], [15796, 5594]]), C.CONCRETE);
    ring(arc([15749, 5611], 9.4, 0, 345, 28), 1.1, C.SIGNAL); paint(arc([15749, 5611], 8.6, 0, 345, 28), C.LAWN); way([[15775, 5695], [15771, 5668], [15762, 5640], [15766, 5622], [15770, 5610]], 6.5, C.TARMAC);
    // terraces and walks round the house, the paving of the silent pool
    paint(ccw([[15752, 5582], [15778, 5549], [15768, 5540], [15745, 5578]]), C.PAVERS);
    paint(ccw([[15772, 5538], [15792, 5530], [15799, 5523], [15820, 5478], [15846, 5474], [15860, 5482], [15876, 5490], [15868, 5498], [15845, 5533], [15830, 5531], [15800, 5548]]), C.KORDON);
    paint(ccw([[15808, 5475], [15826, 5452], [15840, 5456], [15868, 5460], [15880, 5472], [15878, 5490], [15846, 5482], [15820, 5482]]), C.PLAZA);
    paint(curve([[15853, 5464], [15864, 5461], [15874, 5466], [15870, 5476], [15858, 5476]], 4), C.LAWN);
    way([[15844, 5543], [15862, 5516], [15876, 5492], [15880, 5474], [15890, 5452], [15900, 5438]], 3.4, C.KORDON); way([[15834, 5480], [15846, 5476], [15870, 5482], [15880, 5474]], 3, C.KORDON);
    // the sports side: lawns, the playground's red floor
    paint(ccw([[15846, 5585], [15872, 5590], [15922, 5520], [15968, 5452], [15950, 5428], [15920, 5452], [15898, 5478], [15878, 5510], [15855, 5540]]), C.LAWN, o => o !== C.PITCH && o !== C.CLAY && o !== C.ACRYLIC && o !== C.LINE && o !== C.ASPHALT);
    paint(ccw([[15929, 5448], [15940, 5452], [15948, 5440], [15938, 5433]]), C.SIGNAL);
    paint(rect([15914.5, 5467], [0.5, -0.866], 9, 13), C.CLAY, o => o === C.HARD);
    // the pale deck round the pools
    paint(ccw([[15864, 5424], [15886, 5430], [15890, 5444], [15914, 5442], [15929, 5424], [15944, 5396], [15968, 5366], [15973, 5352], [15958, 5340], [15934, 5328], [15922, 5327], [15891, 5375], [15860, 5412]]), C.PLAZA);
    way([[15906, 5441], [15950, 5386], [15972, 5356], [15976, 5348]], 3, C.KORDON); way([[15958, 5338], [15919, 5300]], 2.6, C.KORDON);
    ring(ccw(BIG), 2.2, C.KORDON); ring(ccw(SILENT), 2, C.KORDON);
    // the gardens towards the beach, their paths, the way to the pier
    paint(ccw([[15918, 5320], [15934, 5325], [15958, 5339], [15975, 5355], [16000, 5372], [16022, 5354], [16030, 5343], [15975, 5309], [15940, 5302]]), C.LAWN);
    paint(ccw([[15944, 5420], [15955, 5434], [15978, 5432], [16002, 5398], [15992, 5386], [15976, 5404], [15954, 5410]]), C.LAWN);
    way([[15950, 5350], [15958, 5338], [15964, 5322], [15973, 5298]], 3.4, C.KORDON); way([[15965, 5358], [15968, 5342], [15982, 5326], [15988, 5316]], 2.6, C.KORDON); way([[15945, 5311], [15964, 5322], [15981, 5328]], 1.6, C.CONCRETE);
    way([[15984, 5424], [16004, 5396], [16020, 5372], [16030, 5352]], 3, C.CONCRETE);
    paint(ccw([[15975, 5307], [15990, 5332], [16018, 5348], [16040, 5334], [16050, 5322], [16022, 5306], [15996, 5294]]), C.SAND);
    way([[15976, 5292], [15992, 5316], [16008, 5340]], 1.8, C.BOARDS); way([[15996, 5300], [16006, 5316], [16015, 5330]], 1.4, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, heightAt, on, slide, coil, tower, seats, plant, fountain, flags, playground, crowd, plain, palm, shade, cabin, boulder, lounger, clear, coach, outline, rooms } = s;
    const g = heightAt(...at(40, 0)), house = { wall: Wall.BALCONY, wc: WHITE, floor: 3.1 };
    // ---- the main house: the low glazed floors under everything
    { const p = outline(168894545); prism(p, g - 2, g + 6.4, { wall: Wall.GLASS, wc: WHITE, rc: 0xd9cdb8, floor: 3.2 }); }
    /** A roof of sheet swelling from `lo` at `u0` to `hi` at `u1`, over walls up to it: slabs that follow a quarter of a wave. */
    const vault = (u0: number, u1: number, v0: number, v1: number, lo: number, hi: number, wc: number, rc: number, under: boolean, power = 0, wave = 0) => {
      const h = (u: number) => { const t = (u - u0) / (u1 - u0); return lo + (hi - lo) * (power ? t ** power : Math.sin(t * 1.5708)); };
      for (let k = 0; k < 10; k++) {
        const a = u0 + ((u1 - u0) * k) / 10, b = u0 + ((u1 - u0) * (k + 1)) / 10, slope = (h(b) - h(a)) / (b - a), da = wave * Math.sin(a / 7), db = wave * Math.sin(b / 7);
        const plane: [number, number, number] = [slope * U[0], slope * U[1], g + h(a) - slope * (15757 * U[0] + 5597 * U[1] + a)];
        if (under) { prism(box4(a, b, v0 + 0.6, v1 - 0.6), g + 6, g + h(b), { ...house, roof: Roof.SEAM, rc, plane: [plane[0], plane[1], plane[2] - 0.6] }); prism(box4(a, b, v0 - 0.5, v1 + 0.5), g + h(a) - 2, g + h(b) + 0.2, { wall: Wall.PLAIN, roof: Roof.SEAM, wc, rc, plane: [plane[0], plane[1], plane[2] + 0.2] }); }
        else prism(ccw([at(a, v0 + da), at(b, v0 + db), at(b, v1 + db), at(a, v1 + da)]), g + 6, g + h(b), { wall: Wall.PLAIN, roof: Roof.SEAM, wc, rc, plane });
      }
    };
    vault(3, 43, -14, -1.5, 15, 37, EDGE, BLUE, true); vault(5, 47, 8.5, 23, 15, 38, EDGE, BLUE, true);
    // the wave between them: white bands and green glass pouring down to the door
    for (const [v0, v1, c] of [[-1.5, 0.4, WHITE], [0.4, 2, 0x2f6f70], [2, 3.8, WHITE], [3.8, 5.4, 0x3f8582], [5.4, 7, WHITE], [7, 8.5, 0x2f6f70]]) vault(0.5, 41, v0, v1, 8, 36, WHITE, c, false, 0.7, 1.2);
    // glass halls under the vaults' ends, the canopy of the door with its name
    for (const [v0, v1] of [[-13, -2], [9, 22]]) prism(box4(1.4, 3.4, v0, v1), g, g + 13, { wall: Wall.CURTAIN, wc: 0x6f9aa0, rc: 0x4a6a78, floor: 3.2 });
    { const p = box4(-5.5, 1.5, -3, 11); canopy(p, 5, 0x3f86ad, { roof: Roof.PLAIN }); board(...at(-5, 4), heightAt(...at(-5, 4)) + 5.4, "LIBERTY", 1.5, 0xffffff, 0x3f86ad); }
    // the glass turret where the vaults meet, the machines and the name on top
    { const q = at(44, 3.5); turn(...q, [[g + 6, 6], [g + 38.4, 6]], 0xd9d4ca); turn(...q, [[g + 38.4, 6.4], [g + 39, 6.4], [g + 40, 4], [g + 40.4, 0.2]], 0x8fb2c4); box(...at(46, 3.5), U, 5, 9, g + 38.5, g + 41.5, plain(WHITE, 0xd9d4ca)); board(...at(48.8, 3.5), g + 41, "LIBERTY", 1.3, 0x2b4a78, WHITE); for (const v of [1, 6]) rod(at(45, v), g + 41.5, at(45, v), g + 45.5, 0.14, 0xb9bec1); }
    // the eastern tower towards the pools: nine floors of balconies round a blunt bow, its own tilted roof of panels
    { const p = ccw([at(46, 1), at(86, 1), ...arc([0, 0], 1, -80, 80, 9).map(([c, d]): P => at(86 + c * 13.5, 13.5 + d * 11.5)), at(86, 25), at(46, 25)]);
      prism(p, g + 6, g + 32, { ...house, rc: 0xd9d4ca }); for (let f = 0; f < 9; f++) prism(offset(p, 0.8), g + 6.4 + f * 3.1, g + 6.8 + f * 3.1, plain(WHITE)); prism(offset(p, 0.3), g + 32, g + 33, plain(WHITE, 0xd9d4ca)); rooms([...p, p[0]], g + 6.8, 8, 3.1);
      vault(48, 84, 4, 22, 36.5, 37, EDGE, BLUE, false); plant(box4(86, 96, 6, 20), g + 33, 4, 1501); }
    // the western tower: round, flat white on top
    { const q = at(49, -6.5), p = ccw(arc(q, 12.5, 0, 345, 24)); prism(p, g + 6, g + 30, { ...house, rc: CREAM }); for (let f = 0; f < 8; f++) prism(offset(p, 0.8), g + 6.4 + f * 3.1, g + 6.8 + f * 3.1, plain(WHITE)); prism(offset(p, -1.5), g + 30, g + 33, { wall: Wall.RIBBON, wc: WHITE, rc: 0xf4f1ea }); plant(arc(q, 9, 0, 345, 12), g + 33, 5, 1502); rooms([...p, p[0]], g + 6.8, 7, 3.1);
      // its wooden terrace with the bent striped awning
      const deck = ccw(arc([15786, 5551], 13.5, 185, 345, 16)); prism(deck, g + 5.6, g + 6.6, plain(0xd9cdb8, 0xc6a075)); for (let k = 0; k < 14; k++) { const a = (195 + k * 10) * 0.01745, c: P = [15786 + Math.cos(a) * 9, 5551 + Math.sin(a) * 9]; box(...c, [-Math.sin(a), Math.cos(a)], 1.7, 3.4, g + 9.2, g + 9.5, plain(k % 2 ? 0xf4f1ea : 0xe0d8c8)); if (k % 4 === 1) rod(c, g + 6.6, c, g + 9.2, 0.1, 0xf4f1ea); } }
    // the long low wing on the east side, a red-kerbed terrace; the green-carpeted roof and the sheds behind
    block(box4(6, 100, 23.5, 28.5), 6.6, WHITE, CREAM, { wall: Wall.RIBBON });
    block(ccw([[15782, 5536], [15793, 5544], [15801, 5535], [15790, 5527]]), 3.4, WHITE, 0x4f7a58, { wall: Wall.GLASS });
    block(ccw([[15797, 5590], [15808, 5598], [15829, 5569], [15819, 5561]]), 4.2, 0xf0ede6, 0xf4f1ea, { roof: Roof.METAL }); slats(ccw([[15798, 5592], [15802, 5595], [15826, 5562], [15822, 5559]]), 3, CREAM, 1.4);
    block(ccw([[15808, 5618], [15819, 5627], [15826, 5617], [15815, 5609]]), 4.6, CREAM, 0xb5685a, { roof: Roof.HIP, slope: 0.3 }); block(ccw([[15816, 5607], [15827, 5615], [15838, 5599], [15828, 5592]]), 5, CREAM, 0xb5685a, { roof: Roof.HIP, slope: 0.3 }); block(ccw([[15806, 5608], [15812, 5612], [15818, 5603], [15812, 5599]]), 3, WHITE, CREAM);
    block(rect([15772, 5663], unit([15760, 5655], [15786, 5674]), 32, 6), 3.6, 0xd9d4ca, 0xd6d0c4, { roof: Roof.METAL }); block(rect([15746, 5656], U, 7, 5), 3, WHITE, 0x9aa0a4); block(rect([15788, 5651], unit([15776, 5640], [15800, 5660]), 9, 7), 3.4, CREAM, 0x8f6a5a, { roof: Roof.HIP, slope: 0.3 });
    for (const q of [[15814, 5578], [15821, 5568]] as P[]) coach(...q, [0.6, -0.8], 6, 0xf4f5f3);
    // the rockery with its water at the door, the gate
    { const q: P = [15749, 5611], z = heightAt(...q); for (let k = 0; k < 14; k++) boulder(q[0] - 3 + hash(k, 1510) * 6, q[1] - 1 + hash(k, 1511) * 5, 0.9 + hash(k, 1512) * 1.3, 1520 + k, [0xa89480, 0x8d7c6c, 0xb9a890]); fountain([15750, 5607], 2); if (on(q)) { palm([15744, 5612], 9); palm([15755, 5614], 7); } rod([15768, 5683], z, [15768, 5683], z + 2.6, 0.2, WHITE); rod([15768, 5683], z + 2.4, [15777, 5678], z + 2.4, 0.14, 0xd23b2e); }
    flags([[15729, 5622], [15739, 5630]], 3);
    // ---- the round restaurant house beside the silent pool: two floors of windows, a railed roof, its tables outside
    { const p = outline(1321927147), z = block(p, 8, WHITE, 0xe4d9c4, { wall: Wall.GLASS, floor: 4 }); prism(offset(p, 0.7), z - 4.2, z - 3.6, plain(WHITE)); prism(offset(p, 0.7), z - 0.4, z + 0.2, plain(WHITE));
      for (const q of thick([...p, p[0]], 0.25, false)) prism(q, z + 0.9, z + 1.2, plain(0x8d979c, 0xd9dcdb, { airy: true }));
      for (const [x, y] of [[15861, 5506], [15857, 5515]]) block(rect([x, y], [0.5, -0.86], 9, 3.2), 1, 0x9fb0ba, 0x8fa8b4, { roof: Roof.GLASSHOUSE }, z - heightAt(x, y)); block(rect([15851, 5525], U, 9, 5), 3, WHITE, CREAM, {}, z - heightAt(15851, 5525)); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const q: P = [15843 + i * 3.8, 5488 - j * 4.4 - i * 0.7]; table(q, 0xf8f6f0, i); if ((i + j) % 3 === 0) shade(q, SEAWARD, "round", 0xf4f1ea, 1530 + i); }
    // ---- the adults' bar: brown roofs and yellow parasols on a chequered terrace
    for (const [x, y, l, w] of [[15826, 5466, 13, 9], [15836, 5456, 9, 7]]) block(rect([x, y], ALONG, l, w), 3.6, 0x8a6a52, 0x6f5444, { roof: Roof.HIP, slope: 0.42, wall: Wall.GLASS });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [15833 + i * 3.4 + j * 1.6, 5476 - i * 2 - j * 3.2]; box(...q, ALONG, 1.4, 1.4, heightAt(...q), heightAt(...q) + 0.8, plain(0xd9cdb8, 0xf8f6f0)); if ((i + j) % 2 === 0) shade([q[0] + 1.2, q[1] - 1.2], SEAWARD, "square", 0xf0c33c, 1540 + i * 3 + j); }
    // the glazed walk over the south end of the silent pool
    { const a: P = [15807, 5493], b: P = [15828, 5479], u = unit(a, b), z = heightAt(15818, 5486); box(15817.5, 5486, u, 24, 3, z + 0.3, z + 0.6, plain(0xb98a5c, 0xc6a075)); box(15817.5, 5486, u, 24, 3.6, z + 3, z + 3.3, { roof: Roof.GLASSHOUSE, wc: 0x8a6242, rc: 0x9fb8c4 }); for (let t = -11; t <= 11; t += 5.5) for (const e of [-1.6, 1.6]) { const q: P = [15817.5 + u[0] * t - u[1] * e, 5486 + u[1] * t + u[0] * e]; rod(q, z, q, z + 3, 0.11, 0x8a6242); } }
    // its islands of shrubs
    for (const [x, y, r] of [[15816.5, 5513, 2.6], [15815, 5501.5, 2.2], [15823.5, 5492, 2.4]]) { const z = heightAt(x, y); turn(x, y, [[z, r + 0.4], [z + 0.35, r + 0.4]], 0xe9e4da); turn(x, y, [[z + 0.35, r], [z + 0.7, r * 0.8]], 0x5f8a48); palm([x, y], 7, Math.round(x), 2.2); }
    // ---- the theatre: a round of brown benches facing its stage, the dressing house behind
    { const q: P = [15854, 5441], z = heightAt(...q); seats(q, 8, 18.4, -78, 122, 8, 0xc4a080, 0.4); prism(ccw(arc(q, 7.4, 70, 290, 14)), z - 0.5, z + 0.9, plain(0x8a5a50, 0x9a5f50)); block(ccw([[15840, 5452], [15847, 5455], [15854, 5433], [15847, 5429]]), 3.4, CREAM, 0xc9b9a0); for (const y of [5436, 5447]) rod([15846, y], z, [15846, y], z + 6, 0.14, 0x6a6e72); rod([15846, 5436], z + 6, [15846, 5447], z + 6, 0.14, 0x6a6e72); }
    // thatched gazebos in the garden before it
    for (const [x, y] of [[15857.5, 5477.5], [15866, 5473]] as P[]) cabin([x, y], ALONG, 6.4, 0x7d6450, false);
    for (const [x, y] of [[15876, 5452], [15878, 5441], [15878, 5430]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z, 2.4], [z + 0.5, 2.4]], 0xd9c4a8); palm([x, y], 6, x, 2); }
    // ---- the sports side: changing huts, a six-sided summer house, a white tent, the playground
    for (const [x, y] of [[15898, 5515], [15904.5, 5510]] as P[]) block(rect([x, y], [0.5, -0.866], 6, 4), 2.6, 0x5f7486, 0x3f5468, { roof: Roof.METAL });
    canopy(arc([15913, 5498], 4.6, 0, 300, 5), 3, 0x3a4a48, { roof: Roof.HIP, slope: 0.4 }); canopy(rect([15922, 5458], ALONG, 14, 10), 3.2, 0xf4f1ea, { roof: Roof.HIP, slope: 0.3 });
    canopy(rect([15924, 5447], [0.5, 0.86], 8, 6), 3, 0xd9b9c4, { roof: Roof.METAL });
    playground([15938, 5442], 6.5, 1550);
    { const z = heightAt(15936, 5437); turn(15944, 5446, [[z, 2.6], [z + 1.6, 2.4], [z + 3.4, 0.3]], 0xe2553a); box(15931, 5432, ALONG, 5, 4, z, z + 2, plain(0x2f6fae, 0xf0b23c)); }
    // ---- swim-up huts of straw at the head of the big pool, a slatted pergola beside them
    for (const [x, y] of [[15909, 5437.5], [15913, 5433], [15917, 5428.5], [15921, 5424]] as P[]) cabin([x, y], [0.74, 0.67], 4.2, 0xc4a06a);
    slats(ccw([[15890, 5434], [15907, 5445], [15912, 5438], [15895, 5427]]), 3.2, 0xe9dcc2, 1.1);
    for (let k = 0; k < 7; k++) { const q: P = [15905.5 + hash(k, 1560) * 11, 5420 + hash(k, 1561) * 9], z = heightAt(...q); turn(...q, [[z, 1], [z + 0.4, 1]], 0xd9cdb8); if (k % 2) palm(q, 5, k, 1.7); else turn(...q, [[z + 0.4, 0.8], [z + 1, 0.5]], 0x5f8a48); }
    // ---- the boardwalk across the big pool, on the islands of red earth and palms
    { const z = heightAt(15925, 5385); walk(BOARDWALK, 1.6, 0, (x, y, dx, dy, d) => { const h = z + 0.6 + Math.sin(Math.min(1, d / 66) * Math.PI) * 0.7; box(x, y, [dx, dy], 1.75, 4, h, h + 0.3, plain(0xb98a5c, 0xc9aa82)); for (const e of [-1.95, 1.95]) box(x - dy * e, y + dx * e, [dx, dy], 1.7, 0.16, h + 1, h + 1.15, plain(0x9a6a3c, 0xc8964a, { airy: true })); if (Math.round(d / 1.6) % 3 === 0) for (const e of [-1.95, 1.95]) rod([x - dy * e, y + dx * e], z - 0.2, [x - dy * e, y + dx * e], h + 1.1, 0.08, 0x9a6a3c); }); }
    for (const [x, y, u, l, w] of [[15919, 5390, [0.5, -0.86], 14, 4.4], [15936, 5371, [0.2, -1], 9, 3.6], [15920, 5409.5, [0.86, 0.5], 9, 3.4]] as [number, number, P, number, number][]) {
      const n: P = [-u[1], u[0]], p = curve([[x - (u[0] * l) / 2, y - (u[1] * l) / 2], [x + (n[0] * w) / 2, y + (n[1] * w) / 2], [x + (u[0] * l) / 2, y + (u[1] * l) / 2], [x - (n[0] * w) / 2, y - (n[1] * w) / 2]], 4), z = heightAt(x, y);
      prism(p, z - 0.5, z + 0.35, plain(0xf4f1ea, 0x8a4a38)); for (const e of [-0.3, 0.05, 0.35]) palm([x + u[0] * l * e, y + u[1] * l * e], 6.5 + e * 3, Math.round(x + e * 9), 2.3); for (let k = 0; k < 4; k++) turn(x + u[0] * l * (k * 0.2 - 0.3), y + u[1] * l * (k * 0.2 - 0.3) + 0.6, [[z + 0.35, 0.8], [z + 0.9, 0.4]], 0x5f8a48); }
    for (const [x, y] of [[15909, 5393], [15925.5, 5365.5], [15951, 5364]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z, 1.8], [z + 0.4, 1.8]], 0xf4f1ea); palm([x, y], 6, x, 2.1); }
    for (const q of [[15908, 5379], [15911, 5376], [15897, 5413], [15900, 5395], [15941, 5368], [15948, 5386], [15940, 5402], [15927, 5424], [15958, 5352], [15940, 5346]] as P[]) if (clear(...q, 0.6)) palm(q, 8.5, q[0], 2.6);
    // ---- the long pool restaurant: cream columns, roofs of green sheet stepped one over another
    { const p = ccw([[15945, 5403], [15953, 5408], [15960, 5399], [15969, 5404], [15984, 5382], [15997, 5370], [15977.5, 5355], [15958, 5381], [15964, 5387], [15956, 5391]]), z = block(p, 4.4, CREAM, TEAL, { wall: Wall.GLASS, roof: Roof.METAL });
      for (const [x, y, l, w] of [[15962, 5393, 14, 10], [15974, 5381, 18, 15], [15981, 5366, 14, 12]]) { const q = rect([x, y], [0.62, -0.785], l, w); prism(q, z, z + 1.5, { wall: Wall.RIBBON, wc: CREAM, rc: TEAL, floor: 1.6 }); prism(offset(q, 0.8), z + 1.5, z + 1.9, plain(CREAM, 0xaed4ce)); }
      plant(rect([15974, 5386], [0.62, -0.785], 16, 8), z + 1.9, 5, 1570);
      for (let k = 0; k < 6; k++) { const q: P = [15944.5 + k * 5.6, 5397 - k * 7.3]; canopy(rect(q, [0.62, -0.785], 5.4, 4.4), 3, 0xaed4ce); table([q[0] + 0.8, q[1] - 0.8], 0xf8f6f0, k); }
      board(15958, 5378, z + 2.6, "LIBERTY", 0.8, 0x2f5f6a, CREAM); }
    // the dark six-sided tent behind it
    { const q: P = [15999, 5386], z = heightAt(...q); canopy(ccw(arc(q, 9, 10, 310, 6)), 3, 0x4a4648, { roof: Roof.HIP, slope: 0.34 }); turn(...q, [[z + 5.6, 1.2], [z + 6.6, 0.2]], 0x8d8880); }
    // ---- the aqua park: the start tower, three straight chutes, the white coiled tube, the little red slide of the children
    { const q: P = [15929, 5331], z = heightAt(...q); tower(q, [0.56, -0.83], 6, 11, 0, 0x8fb8d8);
      for (const [e, c] of [[-2.6, 0xd8432f], [-0.6, 0x4f9a4f], [1.4, 0x2f6fae]]) slide([[15926 + e * 0.7, 5332 + e * 0.5, 11], [15919.5 + e, 5341.5 + e * 0.6, 6.4], [15913.5 + e, 5350.5 + e * 0.6, 3.2], [15907 + e, 5361 + e * 0.6, 0.4]], c, 1.7);
      slide([[15930, 5333, 11], ...coil([15928, 5344], 3.4, -80, 1.1, 9.6, 7.4), ...coil([15921.5, 5353], 3.4, -60, 1.15, 6.4, 4.2), ...coil([15916, 5362.5], 3.3, -60, 1.1, 3.4, 1.4), [15909, 5366, 0.6]], 0xf6f4ee, 1.7, true);
      board(15931, 5329, z + 12.4, "AQUA", 0.9, 0xffffff, 0x2f6fae); }
    slide([[15875, 5396, 3.6], ...coil([15877.5, 5399], 2.8, 220, 1, 3, 1.4), [15876, 5408, 0.4]], 0xc8372d, 1.5); tower([15874.5, 5396], [0.86, 0.5], 2.8, 3.6, 0xc8372d);
    { const z = heightAt(15884, 5394); box(15884, 5394, ALONG, 6, 4, z, z + 2.8, { roof: Roof.HIP, slope: 0.4, wc: CREAM, rc: 0xc4a06a }); turn(15880.5, 5417, [[z, 0.18], [z + 1.8, 0.18], [z + 2, 1.3], [z + 2.3, 0.2]], 0xf0c33c); }
    // ---- the gate to the sea, little kiosks on the lawns
    for (const [x, y] of [[15967, 5319], [15946, 5349]] as P[]) cabin([x, y], U, 3.4, 0x6f5444, false);
    // ---- the beach: striped awnings in three blocks with loungers before them, straw huts, a bar, a volleyball net
    for (const [x, y, l, n] of [[15990, 5303.5, 20, 4], [16006, 5313.5, 11, 4], [16019, 5323.5, 11, 4]]) for (let k = 0; k < n; k++) {
      const e = (k - (n - 1) / 2) * 3.4, q: P = [x + SEAWARD[0] * e, y + SEAWARD[1] * e]; if (!on(q)) continue; canopy(rect(q, ALONG, l, 3), 2.6, k % 2 ? 0xf4f1ea : 0x46608a, { roof: Roof.METAL });
      for (let d = -l / 2 + 1.5; d < l / 2; d += 3) lounger([q[0] + ALONG[0] * d, q[1] + ALONG[1] * d], SEAWARD); }
    for (const [x, y, l] of [[15996, 5292, 17], [16013, 5303, 12]]) for (let j = 0; j < 2; j++) for (let k = -l / 2; k < l / 2; k += 1.9) lounger([x + ALONG[0] * k + SEAWARD[0] * j * 2.4, y + ALONG[1] * k + SEAWARD[1] * j * 2.4], SEAWARD);
    for (const [x, y] of [[15951, 5298], [15958.5, 5302.5], [15955.5, 5292.5], [15963, 5297], [15967, 5303]] as P[]) cabin([x, y], ALONG, 4.4, 0x9a8466);
    for (let k = 0; k < 11; k++) shade([15968 + k * 2.6, 5308 + k * 1.5], SEAWARD, "round", 0xf8f6f0, 1580 + k);
    { const q: P = [16041, 5314], z = heightAt(...q); canopy(rect(q, ALONG, 10, 8), 3.4, 0xe9e4da, { roof: Roof.HIP, slope: 0.3 }); turn(16036, 5322, [[z, 0.12], [z + 2.6, 0.12], [z + 2.8, 4], [z + 3.8, 0.2]], 0x4a4648); }
    for (const q of [[15996, 5327], [16008, 5336]] as P[]) rod(q, heightAt(...q), q, heightAt(...q) + 2.6, 0.1, 0xf0c33c); for (const f of [1.7, 2.1, 2.5]) rod([15996, 5327], heightAt(15996, 5327) + f, [16008, 5336], heightAt(16008, 5336) + f, 0.05, 0xf4f4f0);
    flags([[15978, 5290], [15984, 5294]], 2);
    // ---- the pier: thatched pavilions with white curtains on the two heads, parasols and loungers between, the flags at the end
    for (const q of [[16016, 5229], [16020, 5222.5], [16031.5, 5232.5], [16025, 5241.5], [16030.5, 5207], [16036, 5200], [16042, 5218.5], [16050, 5210]] as P[]) { cabin(q, SEAWARD, 4.6, 0xa58a5c); box(q[0], q[1], SEAWARD, 0.3, 4.2, 1.1, 3.4, plain(0xf8f6f0)); }
    for (const [x, y] of [[16024, 5233], [16028, 5236], [16022, 5229], [16027, 5229], [16036, 5211], [16040, 5213], [16044, 5207], [16038, 5206], [16033, 5212]] as P[]) shade([x, y], SEAWARD, "round", 0xf8f6f0, Math.round(x * y));
    for (let t = 0.12; t < 0.9; t += 0.09) { const q: P = [15975 + 47 * t + 1.6, 5297.5 - 60 * t + 1.2]; if (hash(Math.round(t * 100), 1590) < 0.7) lounger(q, [0.8, 0.6]); }
    flags([[16042, 5198.5], [16047, 5202]], 4, [0xf4f4f0, 0x2f5f9e, 0xd8432f, 0xf0c33c]);
    // people about
    crowd(ccw([[15944, 5352], [15972, 5362], [15968, 5346], [15950, 5340]]), 12, 1591); crowd(ccw([[15886, 5430], [15900, 5440], [15920, 5420], [15900, 5390], [15893, 5410]]), 14, 1592); crowd(PIER, 10, 1593); crowd(ccw([[15808, 5470], [15846, 5482], [15870, 5468], [15830, 5458]]), 12, 1594);
  },
};
