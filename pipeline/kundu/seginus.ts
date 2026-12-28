// Royal Seginus, Lara (Stone Group, 2017, nine floors): a four-pointed star of a tower under curved grey roofs with a great white star on top, its
// pale plinth and lens of a congress hall, the starred pools round the sail-covered bar, the king cobra slides, the amphitheatre, the funfair along
// the road. Layout read off satellite images of 2026, looks off photographs of 2017 to 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

type Q = [number, number, number];
const WHITE = 0xf8f6f0, BRONZE = 0xb0673c, ROOFING = 0xaeb1b2;
/** The flat middle of the tower's roof, inside the curved ones. */
const INNER: P[] = ccw([[15949, 5908], [15955, 5905], [15963, 5902], [15969, 5895], [15973, 5889], [15977, 5882], [15984, 5878], [15992, 5878], [15999, 5882], [16005, 5887], [16012, 5888], [16019, 5889], [16016, 5883], [16009, 5877], [16003, 5867], [16000, 5859], [16001, 5851], [16005, 5842], [16012, 5833], [16017, 5823], [16019, 5815], [16008, 5820], [15998, 5830], [15991, 5838], [15983, 5842], [15977, 5842], [15964, 5839], [15951, 5835], [15938, 5832], [15924, 5832], [15911, 5835], [15900, 5839], [15891, 5843], [15907, 5844], [15918, 5845], [15931, 5849], [15945, 5853], [15957, 5857], [15964, 5865], [15963, 5871], [15956, 5877], [15951, 5886], [15948, 5896]]);
/** The four points of the star, and the four hollows between them. */
const TIPS: P[] = [[15934.5, 5920.6], [15856.1, 5857.3], [16022.7, 5803.2], [16025.8, 5900.2]], HOLLOWS: P[] = [[15947, 5868], [15976, 5833], [16002, 5857], [15981.5, 5887]];
const PLINTH: P[] = ccw([[15857, 5856], [15886, 5827], [15900, 5817], [15920, 5812], [15950, 5810], [15975, 5808], [16000, 5803], [16027, 5801], [16028, 5911], [16016, 5902], [16018, 5890], [15990, 5860], [15940, 5850], [15890, 5854]]);
/** The great pool round the bar, and the others. */
const MAIN: P[] = [[15802.2, 5795.5], [15805.8, 5799], [15811.4, 5791.4], [15813.3, 5781.6], [15811.8, 5774.4], [15825.9, 5758.8], [15833.3, 5765.5], [15839, 5759.1], [15862.6, 5780.5], [15856.6, 5787.1], [15863.2, 5793.2], [15843, 5815.5], [15836.4, 5809.5], [15831.2, 5815.2], [15834.1, 5814.2], [15850.8, 5829.2], [15849.3, 5830.9], [15850.4, 5831.9], [15860.4, 5820.9], [15861.4, 5821.9], [15877, 5804.6], [15882.1, 5809.2], [15886.4, 5804.4], [15866.6, 5786.5], [15881.6, 5769.9], [15867.2, 5756.9], [15861, 5763.8], [15830.5, 5736.3], [15829.5, 5737.4], [15831, 5738.7], [15804.4, 5768.1], [15801.4, 5768.4], [15806.4, 5774.3], [15808.3, 5781.8], [15806.8, 5789.4]];
const LAPS: P[] = [[15825.7, 5853.4], [15807.2, 5837.5], [15815.3, 5828], [15833.8, 5843.9]], PLUNGE: P[] = [[15881.1, 5787.5], [15888.8, 5776.8], [15901.8, 5786.1], [15894.1, 5796.8]];
const SPLASH: P[] = [[15770.5, 5798], [15780, 5792], [15789, 5802], [15779, 5809]], RELAX = rect([15750.6, 5814], [0.74, 0.67], 9, 4.6);
const KIDS = curve([[15763, 5831], [15766, 5838], [15774, 5843], [15783, 5852], [15790, 5854], [15793, 5848], [15787, 5842], [15779, 5835], [15775, 5827], [15769, 5825], [15764, 5826]], 4);
/** The funfair's rides along the hall. */
const RIDES: P[] = [[15822, 5881], [15838, 5889], [15857, 5897], [15868, 5904], [15880, 5913], [15816, 5896]];
/** Mosaic stars on the floors of the pools. */
const STARS: P[] = [[15845.4, 5818.6], [15852.9, 5819.3], [15854.6, 5812], [15859.6, 5814], [15865, 5808], [15867, 5793], [15860.7, 5784], [15865, 5780.7], [15862.9, 5773], [15857, 5766], [15875.7, 5799], [15847.9, 5764], [15845.7, 5756], [15831, 5757.5], [15835.7, 5753], [15825, 5753.6], [15808, 5769], [15813, 5761], [15812, 5835], [15820, 5840], [15777.8, 5802.8], [15782, 5799.4], [15897.5, 5786], [15766, 5830], [15787, 5850]];

export const seginus: Resort = {
  name: "Royal Seginus", zone: ZONES.seginus,
  decks: [{ p: ccw([[15736, 5780], [15765, 5745], [15805, 5700], [15900, 5782], [15895, 5812], [15848, 5850], [15806, 5872], [15745, 5830]]) }],
  pools: [{ p: MAIN }, { p: LAPS }, { p: PLUNGE }, { p: SPLASH }, { p: RELAX }, { p: KIDS }],
  courts: [
    { kind: "tennis", at: [15836.6, 5914.8], u: [0.87, 0.49], l: 38, w: 17, round: C.PITCH, inner: C.PITCH, fence: 3 },
    { kind: "tennis", at: [15869.6, 5930.6], u: [0.87, 0.49], l: 34, w: 16, round: C.CLAY, inner: C.PITCH },
  ],
  lots: [{ l: [[15911, 5953.5], [15976, 5959.5]] }, { l: [[15920, 5946], [15970, 5950.5]] }, { l: [[15934, 5938], [15972, 5941.5]] }, { l: [[15894, 5949], [15899, 5935]], full: 0.6 }],
  edges: [
    { l: [[15724.5, 5828], [15765.5, 5870], [15810, 5912.5], [15846.5, 5939], [15888.5, 5955], [15919, 5963], [15987, 5965.6]], kind: "fence", h: 1.8 }, { l: [[16005, 5966], [16035, 5962.5]], kind: "fence", h: 1.8 },
    { l: [[16034.6, 5961], [16031.5, 5802]], kind: "wall", h: 1.8, c: 0xe6e0d2 },
    { l: [[16031, 5799.5], [15940, 5796.5], [15914, 5783.5], [15806, 5689.5]], kind: "wall", h: 1.3, c: WHITE, cap: 0xd9c9a4 },
    { l: [[15804, 5689], [15725.5, 5778]], kind: "wall", h: 1.6, c: 0xe6e0d2 }, { l: [[15725, 5779], [15745.5, 5798.8], [15724.8, 5826]], kind: "fence", h: 1.6 },
    { l: [[15729, 5828], [15768, 5868], [15812, 5909], [15848, 5936], [15890, 5951.5], [15918, 5959]], kind: "hedge", h: 1.5, w: 1.8 },
    { l: [[15808, 5693], [15912, 5781.5], [15940, 5794], [16028, 5796.5]], kind: "hedge", h: 1.4, w: 1.6 },
  ],
  rows: [
    // round the great pool
    { l: [[15831, 5818], [15847, 5832]], side: 1, step: 3, rows: 2 }, { l: [[15853, 5831], [15876, 5807]], side: 1, step: 3 }, { l: [[15885, 5805], [15870, 5790]], side: -1, step: 3 }, { l: [[15869, 5782], [15882, 5769]], side: 1, step: 3 },
    { l: [[15880, 5767], [15867, 5756]], side: -1, step: 3 }, { l: [[15860, 5760], [15832, 5735.5]], side: 1, step: 3, rows: 2 }, { l: [[15828, 5736], [15806, 5762]], side: 1, step: 3, rows: 2 },
    { l: [[15845, 5812], [15860, 5796]], side: 1, step: 3 }, { l: [[15858, 5785], [15841, 5769]], side: -1, step: 3 }, { l: [[15824, 5762], [15815, 5772]], side: -1, step: 3 },
    // the laps pool, the slides' pool, the children's, the quiet one
    { l: [[15806, 5840], [15823, 5855]], side: 1, step: 3 }, { l: [[15818, 5825], [15836, 5840]], side: -1, step: 3 }, { l: [[15806, 5835], [15813, 5826]], side: 1, step: 3 },
    { l: [[15763, 5803], [15778, 5815]], side: 1, step: 3, rows: 2 }, { l: [[15784, 5812], [15794, 5804]], side: 1, step: 3 },
    { l: [[15759, 5833], [15771, 5846], [15782, 5858], [15791, 5861]], side: 1, step: 2.8, rows: 2 }, { l: [[15762, 5820], [15772, 5822], [15781, 5832], [15793, 5843]], side: -1, step: 3 },
    { l: [[15741, 5812], [15745, 5821], [15753, 5824]], side: 1, step: 2.6 }, { l: [[15898, 5799], [15906, 5788]], side: -1, step: 3 },
    { l: [[15781, 5873], [15793, 5891]], side: 1, step: 2.8, kind: "bare" },
  ],
  palmRows: [
    [[15800, 5700], [15910, 5789]], [[15890, 5806], [15857, 5838], [15838, 5856]], [[15826, 5862], [15792, 5832]], [[15800, 5826], [15826, 5800]],
    [[15834, 5733], [15884, 5777]], [[15793, 5764], [15800, 5750], [15815, 5735]], [[16029.5, 5806], [16031.5, 5894]], [[15979, 5964], [15983, 5945]], [[16000, 5962], [16000, 5936]],
  ],
  lamps: [
    [[15929, 5794], [15871, 5747], [15854, 5743], [15831, 5723], [15806, 5696]], [[15755, 5802], [15824, 5865]], [[15852, 5843], [15811, 5809], [15796, 5795]],
    [[15830, 5882], [15884, 5915], [15922, 5925], [15950, 5932]], [[15920, 5797], [15866, 5831], [15830, 5866]], [[15997.5, 5964], [15996, 5935]],
  ],
  tree: (x, y, r, k) => (RIDES.some(([rx, ry]) => Math.hypot(x - rx, y - ry + 4) < 8) ? null : x > 15993 && y > 5900 ? "palm" : y > 5925 ? (k < 0.45 ? "palm" : k < 0.75 ? "pine" : "leaf") : x < 15757 && y < 5790 ? "pine" : x < 15763 && y > 5830 ? (k < 0.5 ? "pine" : "leaf") : k < 0.62 ? "palm" : k < 0.8 && r < 3 ? "cypress" : "leaf"),

  ground({ paint, way, ring }) {
    // the pool garden: terraces round each water, walks between lawns
    paint(ccw([[15798, 5768], [15829, 5731], [15886, 5778], [15893, 5786], [15906, 5785], [15896, 5801], [15884, 5813], [15855, 5838], [15840, 5826], [15826, 5814], [15806, 5804], [15797, 5797]]), C.KORDON);
    paint(ccw([[15801, 5840], [15818, 5819], [15844, 5841], [15826, 5861]]), C.KORDON); paint(ccw([[15752, 5802], [15769, 5788], [15803, 5806], [15782, 5824], [15766, 5817]]), C.KORDON);
    paint(curve([[15753, 5826], [15757, 5839], [15770, 5854], [15784, 5865], [15799, 5862], [15797, 5846], [15785, 5830], [15774, 5818], [15760, 5819]], 5), C.KORDON);
    paint(curve([[15736, 5814], [15740, 5827], [15752, 5830], [15761, 5816], [15750, 5804], [15740, 5806]], 5), C.KORDON); ring(arc([15750, 5815], 11, 70, 200, 12), 1.4, C.STEPS);
    paint(ccw([[15765, 5793], [15773, 5777], [15789, 5777], [15798, 5790], [15794, 5799], [15786, 5797], [15780, 5791], [15771, 5797]]), C.TERRACE);
    paint(ccw([[15746, 5762], [15752, 5744], [15770, 5740], [15786, 5754], [15796, 5768], [15790, 5778], [15772, 5778], [15757, 5790], [15747, 5786]]), C.PAVERS);
    for (const l of [
      [[15929, 5794], [15871, 5747], [15854, 5743], [15831, 5723], [15808, 5696]], [[15733, 5774], [15731, 5781], [15755, 5802], [15789, 5835], [15824, 5865], [15828, 5869]], [[15852, 5843], [15811, 5809], [15796, 5795], [15795, 5764], [15810, 5748], [15831, 5723]],
      [[15789, 5835], [15800, 5822], [15811, 5809]], [[16028, 5797], [15956, 5799], [15929, 5794], [15889, 5816], [15866, 5831], [15852, 5843], [15828, 5869]],
    ] as P[][]) way(l, 3.4, C.PLAZA);
    // under the amphitheatre and round it
    paint(ccw([[15757, 5748], [15808, 5694], [15820, 5704], [15822, 5728], [15808, 5752], [15786, 5764], [15772, 5758]]), C.PLAZA); paint(arc([15778, 5722], 31, -48, 108, 20).concat([[15778, 5722]]), C.CONCRETE);
    // the children's splash ground: red rubber in an oval of pale paving
    for (const [l, w, c] of [[14, 13, C.KORDON], [12, 7.4, C.SIGNAL]]) paint(ccw([...arc([15793.8 + 0.81 * (l / 2), 5882 + 0.58 * (l / 2)], w / 2, -54, 126, 10), ...arc([15793.8 - 0.81 * (l / 2), 5882 - 0.58 * (l / 2)], w / 2, 126, 306, 10)]), c);
    // the funfair's walk along the hall, the courts' surround
    way([[15808, 5874], [15830, 5890], [15860, 5908], [15892, 5927]], 8, C.PAVE); for (const e of [-9.5, 9.5]) for (const a of [-1, 1]) paint(arc([15836.6 + 0.87 * e - 0.49 * a * 0.1, 5914.8 + 0.49 * e + 0.87 * a * 0.1], 1.8, 0, 340, 14), C.CLAY); way([[15800, 5890], [15818, 5899], [15846, 5906]], 4, C.PLAZA);
    paint(ccw([[15812, 5906], [15853, 5931], [15878, 5950], [15893, 5934], [15856, 5912], [15822, 5893]]), C.LAWN);
    // the car park, the drive from the road, the turn before the door
    paint(ccw([[15892, 5931], [15906, 5927], [15932, 5930], [15972, 5935], [15988, 5928], [15987, 5962], [15950, 5960], [15906, 5952], [15892, 5948]]), C.PLAZA);
    way([[15913, 5929], [15950, 5934], [15988, 5940]], 5, C.CONCRETE); way([[15906, 5950], [15975, 5954], [15992, 5952]], 5, C.CONCRETE);
    way([[16000, 5978], [15996, 5962], [15993, 5940], [15990, 5927]], 9, C.TARMAC); for (const e of [-6.4, 6.4]) way([[15999 + e, 5965], [15996 + e, 5945], [15991 + e, 5928]], 2.6, C.BRICKS);
    paint(arc([15988.5, 5917], 13, 0, 350, 30), C.KORDON); ring(arc([15988.5, 5917], 8.6, 0, 350, 30), 5, C.PAVERS); paint(arc([15988.5, 5917], 5, 0, 350, 24), C.BEDS); paint(arc([15988.5, 5917], 3, 0, 350, 20), C.LAWN);
    way([[15990, 5906], [15990, 5892]], 8, C.PAVERS); way([[15976, 5918], [15950, 5925], [15922, 5918], [15896, 5905]], 5, C.CONCRETE);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, heightAt, slide, coil, tower, seats, footbridge, solar, plant, playground, crowd, plain, palm, lounger, clear, bend, add, paint, outline } = s, g = heightAt(15940, 5850);
    /** A sloping face through its first three corners, its thickness below. */
    const slab = (p: Q[], rc: number, wc: number, under: number, roof: number = Roof.SEAM) => {
      const [a, b, c] = p, d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 0.4) return;
      const gx = ((b[2] - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (b[1] - a[1])) / d, gy = ((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) / d;
      prism(ccw(p.map(([x, y]): P => [x, y])), under, Math.max(...p.map(q => q[2])) + 0.3, { roof, rc, wc, plane: [gx, gy, a[2] - gx * a[0] - gy * a[1]] });
    };
    // ---- the tower: white balconies between white piers, bronze ends to its four points, bronze floors in its hollows
    const foot = outline(568691044); if (foot.length < 3) return;
    const eaves = g + 30;
    prism(foot, g - 2, eaves, { wall: Wall.RIBBON, wc: 0xf3f0e9, rc: 0x8f9294, floor: 3.3 });
    foot.forEach((a, i) => {
      const b = foot[(i + 1) % foot.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[0] - a[0] < 0.3) return;
      const u = unit(a, b), n = Math.max(1, Math.round(l / 2.2)), out: P = [u[1], -u[0]];
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, q: P = [a[0] + (b[0] - a[0]) * t + out[0] * 0.25, a[1] + (b[1] - a[1]) * t + out[1] * 0.25], near = (m: P[]) => Math.min(...m.map(w => Math.hypot(w[0] - q[0], w[1] - q[1])));
        if (near(TIPS) < 9) { box(...q, u, l / n + 0.1, 0.5, g + 8, eaves - 0.4, plain(BRONZE)); for (let z = g + 9.6; z < eaves - 2; z += 3.3) box(q[0] + out[0] * 0.3, q[1] + out[1] * 0.3, u, 0.8, 0.3, z, z + 1, plain(0x3f4d5a)); }
        else if (near(HOLLOWS) < 8) for (let z = g + 7.2; z < eaves - 1; z += 3.3) box(q[0] + out[0] * 0.3, q[1] + out[1] * 0.3, u, l / n + 0.1, 0.8, z, z + 0.5, plain(BRONZE));
        else {
          if (k % 2 === 0) box(q[0] + out[0] * 0.2, q[1] + out[1] * 0.2, u, 0.7, 0.8, g + 7.6, eaves - 0.4, plain(WHITE));
          for (let z = g + 10.5; z < eaves - 2; z += 3.3) box(q[0] + out[0] * 0.15, q[1] + out[1] * 0.15, u, l / n + 0.1, 0.55, z, z + 0.55, plain(0xf6f4ee));
        }
      }
      for (const [z, h, c] of [[g + 7.2, 1, 0x8d8a86], [g + 17.2, 0.7, 0xaaa59c], [eaves - 0.9, 0.9, 0xe9e5dc]]) box((a[0] + b[0]) / 2 + out[0] * 0.3, (a[1] + b[1]) / 2 + out[1] * 0.3, u, l + 0.2, 0.7, z, z + h, plain(c));
    });
    // ---- its curved roofs: steep at the eaves over a line of bronze, two rows of little windows, flatter towards the middle
    const edge: P[] = []; foot.forEach((a, i) => { const b = foot[(i + 1) % foot.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.6)); for (let k = 0; k < n; k++) edge.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
    const onInner = ([x, y]: P): P => { let best: P = INNER[0], far = 1e9; INNER.forEach((a, i) => { const b = INNER[(i + 1) % INNER.length], ex = b[0] - a[0], ey = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey))), q: P = [a[0] + ex * t, a[1] + ey * t], d = Math.hypot(q[0] - x, q[1] - y); if (d < far) { far = d; best = q; } }); return best; };
    const inner = edge.map(onInner), mid = edge.map((o, i): P => { const p = inner[i], t = Math.min(0.5, 4.6 / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1)); return [o[0] + (p[0] - o[0]) * t, o[1] + (p[1] - o[1]) * t]; });
    edge.forEach((a, i) => {
      const j = (i + 1) % edge.length, b = edge[j], lo = (q: P): Q => [q[0], q[1], eaves + 0.2], hi = (q: P): Q => [q[0], q[1], eaves + 4], top = (q: P): Q => [q[0], q[1], eaves + 5.2];
      slab([lo(a), lo(b), hi(mid[j])], ROOFING, BRONZE, eaves - 0.6); slab([lo(a), hi(mid[j]), hi(mid[i])], ROOFING, BRONZE, eaves - 0.6);
      slab([hi(mid[i]), hi(mid[j]), top(inner[j])], 0xbabcbc, ROOFING, eaves); slab([hi(mid[i]), top(inner[j]), top(inner[i])], 0xbabcbc, ROOFING, eaves);
    });
    walk([...foot, foot[0]], 3.8, 1.9, (x, y, dx, dy) => { for (const [d, up] of [[1.3, 1.2], [3.3, 3]]) box(x - dy * d, y + dx * d, [dx, dy], 1.4, 0.9, eaves + up - 0.5, eaves + up + 0.7, plain(0x3b454e, 0xd9d9d4)); });
    // ---- on the flat middle: solar water heaters in rows, their white tanks
    prism(INNER, eaves, eaves + 3.4, plain(0x9a9c9c, 0x8b8e90));
    for (const [p, u] of [[[[15949, 5900], [15958, 5899], [15976, 5878], [15990, 5872], [15975, 5864], [15962, 5868], [15954, 5882]], [0.84, 0.54]], [[[15986, 5849], [16000, 5848], [16016, 5819], [16006, 5822], [15992, 5838]], [0.82, 0.57]], [[[15986, 5872], [15998, 5878], [16015, 5886], [16000, 5864], [15990, 5864]], [0.82, 0.57]], [[[15897, 5840], [15921, 5835], [15950, 5838], [15965, 5842], [15962, 5854], [15945, 5851], [15920, 5843]], [0.98, 0.18]]] as [P[], P][]) solar(ccw(p), eaves + 3.4, u, 3);
    plant(INNER, eaves + 3.4, 40, 3101);
    for (let k = 0; k < 9; k++) { const x = 15916 + k * 3.4, y = 5843.5 + Math.sin(k * 0.3); if (inside(INNER, x, y)) turn(x, y, [[eaves + 4, 0.45], [eaves + 4.9, 0.45]], 0xe9e9e4); }
    // ---- the curved bronze horns at the four points
    for (const [tip, out] of [[TIPS[0], [-0.6, 0.8]], [TIPS[1], [-0.95, 0.3]], [TIPS[2], [0.6, -0.8]], [TIPS[3], [0.7, 0.7]]] as [P, P][]) { const l = bend([[tip[0], tip[1], 8], [tip[0] + out[0] * 2.4, tip[1] + out[1] * 2.4, 22], [tip[0] + out[0] * 2.6, tip[1] + out[1] * 2.6, 30], [tip[0] + out[0] * 0.6, tip[1] + out[1] * 0.6, 37]], 5); for (let i = 0; i + 1 < l.length; i++) add({ k: "limb", from: [l[i][0], l[i][1], g + l[i][2]], to: [l[i + 1][0], l[i + 1][1], g + l[i + 1][2]], r0: 0.7 - i * 0.03, r1: 0.67 - i * 0.03, c: BRONZE, dark: true }); }
    // ---- the star over the meeting of the wings, on a glass drum and dome
    {
      const x = 15976, y = 5861, z = g + 56;
      turn(x, y, [[eaves + 2, 7], [eaves + 6, 7]], 0x9aa6ac, Tex.FLUTES); turn(x, y, [[eaves + 6, 7.4], [eaves + 6.8, 7.2], [eaves + 9, 5.4], [eaves + 10.6, 2.6], [eaves + 11.4, 0.8]], 0xb8c3c8, Tex.LEAD);
      rod([x, y], eaves + 10, [x, y], z, 1.1, 0xd9dcdb); turn(x, y, [[z - 3.6, 0.8], [z - 2.2, 3.4], [z, 4.4], [z + 2.2, 3.4], [z + 3.6, 0.8]], WHITE);
      const rays: [number, number, number, number][] = [[0, 0, 1, 23], [0, 0, -1, 12], [1, 0, 0, 22], [-1, 0, 0, 22], [0, 1, 0, 18], [0, -1, 0, 20], [0.7, 0.7, 0, 13], [-0.7, 0.7, 0, 13], [0.7, -0.7, 0, 13], [-0.7, -0.7, 0, 13], [0.62, 0, 0.78, 18], [-0.62, 0, 0.78, 18], [0, 0.62, 0.78, 14], [0, -0.62, 0.78, 14], [0.62, 0, -0.78, 14], [-0.62, 0, -0.78, 14]];
      for (const [i, [a, b, c, l]] of rays.entries()) add({ k: "limb", from: [x, y, z], to: [x + a * l, y + b * l, z + c * l], r0: l > 15 ? 2.3 : 1.7, r1: 0.12, c: i % 2 ? WHITE : 0xece9df, neon: [0xff4f86, 0x52c4ff, 0xffd257, 0xc77dff][i % 4] });
    }
    // ---- the pale plinth with its tiled terrace, the awnings of the restaurants under its pool side
    prism(PLINTH, g - 2, g + 7, { wall: Wall.GLASS, wc: 0xaaa298, rc: 0xdccbb0 });
    for (let k = 15892; k < 16028; k += 7.5) for (let y = 5804; y < 5909; y += 1.5) if (inside(PLINTH, k, y) && !inside(foot, k, y)) box(k, y, [0, 1], 1.55, 0.7, g + 7, g + 7.08, plain(0xbc9878));
    for (let y = 5808; y < 5908; y += 7.5) for (let x = 15862; x < 16028; x += 1.5) if (inside(PLINTH, x, y) && !inside(foot, x, y)) box(x, y, [1, 0], 1.55, 0.7, g + 7, g + 7.08, plain(0xbc9878));
    walk([[15857, 5850], [15884, 5823], [15899, 5812], [15920, 5807], [15950, 5805], [15990, 5802], [16020, 5799.6]], 5.4, 2.7, (x, y, dx, dy) => canopy(rect([x, y], [dx, dy], 4.6, 4.2), 3.4, 0xbdb8b0, { roof: Roof.PANEL }));
    walk([[15890, 5824], [15901, 5817.5], [15920, 5813.5], [15950, 5811.5], [15985, 5808.5]], 6, 3, (x, y) => table([x, y - 0.4], 0xf4f1ea, x));
    // ---- the congress hall: a lens of grey-brown walls with pilasters under a pale flat roof, loading gallery round it
    {
      const hall = outline(948417080); if (hall.length > 2) {
        prism(hall, g - 2, g + 11, { wall: Wall.PLAIN, wc: 0x9a9187, rc: 0xb6afa4 });
        walk([...hall, hall[0]], 6, 2, (x, y, dx, dy) => box(x + dy * 0.2, y - dx * 0.2, [dx, dy], 0.8, 0.6, g - 0.5, g + 11.6, plain(0xd6d0c4)));
        walk([...hall, hall[0]], 3, 1.5, (x, y, dx, dy) => box(x + dy * 0.4, y - dx * 0.4, [dx, dy], 3.1, 0.6, g + 4.2, g + 4.9, plain(0x6f6a66)));
        prism(ccw([[15862, 5877], [15870, 5873.5], [15890, 5873], [15912, 5879], [15926, 5892], [15916, 5908], [15892, 5897]]), g + 11.4, g + 12, { roof: Roof.PLAIN, wc: 0xaaa296, rc: 0xbdb2a2 });
        for (const [x, y] of [[15906, 5912], [15909, 5913.5], [15938, 5908]] as P[]) box(x, y, [0.9, 0.42], 2.4, 1.8, g + 11.8, g + 13, plain(0xdfe1e0));
      }
    }
    // ---- the door: a pointed canopy, the bronze obelisk, the island, the gate of two horns with the name on its beam
    {
      canopy(ccw([[15975, 5896], [15983, 5900], [15990, 5917], [15997, 5900], [16002, 5896], [15990, 5892]]), 8, 0x9b9a96, { roof: Roof.METAL }, 0xc9c6c0);
      const z = heightAt(15990, 5906); add({ k: "limb", from: [15990, 5906, z], to: [15990, 5906, z + 25], r0: 1.3, r1: 0.08, c: BRONZE, dark: true });
      for (let k = 0; k < 10; k++) { const a = k * 0.628; s.tree([15988.5 + Math.cos(a) * 3.6, 5917 + Math.sin(a) * 3.6], 0.9, "bush", 3110 + k); }
      const gy = 5938, gz = heightAt(15992, gy);
      for (const e of [-1, 1]) { const l = bend([[15992 + e * 7.4, gy, 0], [15992 + e * 8, gy, 4], [15992 + e * 9.4, gy, 7.6], [15992 + e * 11.6, gy, 10.6]], 4); for (let i = 0; i + 1 < l.length; i++) add({ k: "limb", from: [l[i][0], l[i][1], gz + l[i][2]], to: [l[i + 1][0], l[i + 1][1], gz + l[i + 1][2]], r0: 0.95 - i * 0.065, r1: 0.89 - i * 0.065, c: BRONZE, dark: true }); }
      prism(rect([15992, gy], [1, 0], 3.6, 3.4), gz, gz + 2.6, { wall: Wall.GLASS, wc: 0x8d8a86, rc: 0x9a9792 }); prism(rect([15992, gy], [1, 0], 2.4, 2.4), gz + 2.6, gz + 5, plain(0x8d8a86, 0x9a9792));
      box(15992, gy, [1, 0], 23, 1.2, gz + 5, gz + 5.7, plain(0x77767a));
      board(15992, gy - 0.9, gz + 3.9, "ROYAL SEGINUS", 1, 0xf4f1ea, 0x5b5a60);
      for (let k = 0; k < 8; k++) { const a = k * 0.785; add({ k: "limb", from: [15992, gy, gz + 8.4], to: [15992 + Math.cos(a) * (k % 2 ? 1.6 : 2.8), gy, gz + 8.4 + Math.sin(a) * (k % 2 ? 1.6 : 2.8)], r0: 0.45, r1: 0.05, c: 0xe9ebea }); }
      for (const e of [-3.4, 3.4]) rod([15992 + e, gy + 0.4], gz, [15992 + e, gy + 0.4], gz + 8, 0.09, 0xc9402f);
    }
    // ---- the bar in the middle of the water: a roof terrace under a great star of white cloth, a field of sails beside it
    {
      const A: P = [15805.8, 5800], U: P = [0.665, -0.747], V: P = [0.747, 0.665], at = (a: number, b: number): P => [A[0] + U[0] * a + V[0] * b, A[1] + U[1] * a + V[1] * b], part = (a0: number, a1: number, b0: number, b1: number) => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]), z = heightAt(...at(18, 12)), deck = z + 3.8;
      prism(part(0.6, 19, 1.4, 24), z - 0.6, deck, { wall: Wall.GLASS, wc: 0xc9bca6, rc: 0xd6c2a6 });
      for (const l of [[at(0.6, 1.4), at(19, 1.4), at(19, 24), at(0.6, 24), at(0.6, 1.4)]]) walk(l, 1.5, 0.7, (x, y, dx, dy) => { box(x, y, [dx, dy], 0.16, 0.16, deck + 0.7, deck + 1.6, plain(0xe9e0ce)); box(x, y, [dx, dy], 1.55, 0.2, deck + 1.55, deck + 1.75, plain(0xf4efe2, 0xf4efe2, { airy: true })); });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const q = at(2.6 + i * 1.4 + (i > 1 ? 11 : 0), 3.6 + j * 3.7); box(...q, U, 0.9, 0.9, deck + 0.8, deck + 1.55, plain(0x7a5a48, (i + j) % 5 ? 0x8a6a52 : 0xf4f1ea)); box(...at(3.3 + i * 1.4 + (i > 1 ? 11 : 0), 3.6 + j * 3.7), U, 0.6, 0.6, deck + 0.8, deck + 1.3, plain((i + j) % 3 ? 0x6d4a3a : 0xc9402f)); }
      const c = at(10, 12.6), hub = arc(c, 3.6, 22.5, 337.5, 7), sail = { roof: Roof.TENT, slope: 0.5, wc: WHITE, rc: 0xfaf9f5 };
      for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4, r = k % 2 ? 9 : 11.4, tip: P = [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; prism(ccw([hub[(k + 7) % 8], tip, hub[k]]), deck + 3.7, deck + 4, sail); rod(tip, deck, tip, deck + 3.8, 0.1, 0xd9dcdb); }
      prism(ccw(hub), deck + 4, deck + 4.4, { ...sail, slope: 0.9 });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const p = part(19.8 + i * 5.7, 25.3 + i * 5.7, 0.8 + j * 5.8, 6.4 + j * 5.8), h = z + 4.4 + ((i + j) % 2) * 0.35, c2 = (i + j) % 2 ? 0xe4ded2 : 0xf6f3ea; prism(p, h, h + 0.3, { roof: Roof.TENT, slope: 0.55, wc: c2, rc: c2 }); for (const q of p) rod(q, z, q, h, 0.09, 0xcfc8bc); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) if ((i + j) % 3) table(at(21 + i * 2.9, 2.4 + j * 3.3), 0xf4f1ea, i + j);
      slats(part(2, 34, -2.4, 0.8), 3.2, 0xd9cdb8, 1.4);
      prism(part(-3.2, 0.2, 6, 14), z - 0.6, z + 3.2, { wall: Wall.PLAIN, wc: 0x8d7a6a, rc: 0x7c6e62 });
    }
    // ---- the arched white bridges over the water, the mosaic stars under it
    for (const [a, b] of [[[15851, 5786.4], [15879.5, 5810]], [[15843.3, 5773.6], [15860, 5757]], [[15830.8, 5764.5], [15812.6, 5750]]] as [P, P][]) footbridge(a, b, 3, 1.3, 0xd9ccb4, WHITE);
    for (const [i, [x, y]] of STARS.entries()) for (const [dx, dy, r] of [[0, 0, i % 3 ? 2.3 : 2.8], [3.4, 1.2, 0.9]]) paint(ccw(Array.from({ length: 10 }, (_, k): P => { const t = (k * Math.PI) / 5 + i, q = k % 2 ? r * 0.42 : r; return [x + dx + Math.cos(t) * q, y + dy + Math.sin(t) * q]; })), C.COBALT, o => o === C.WATER);
    // ---- the children's pool: a star-ship of platforms and little flumes
    {
      const z = heightAt(15776, 5840);
      for (const [x, y, h, c] of [[15772, 5836, 4, 0x3b4fb0], [15777, 5841, 5.4, 0x2f8fc0], [15782, 5846, 3.6, 0x7a3f9f]]) { tower([x, y], [0.7, 0.71], 3.6, h - 1.4, 0, 0x2f5f9e); turn(x, y, [[z + h + 0.6, 0.2], [z + h + 1.4, 1.7], [z + h + 2.6, 1.5], [z + h + 3.2, 0.2]], c); }
      slide([[15772, 5836, 3], [15768, 5834, 1.6], [15767, 5829, 0.4]], 0xf0c33c); slide([[15777, 5841, 3.8], [15773, 5846, 2], [15775, 5850, 0.4]], 0xd8489a); slide([[15782, 5846, 2.4], [15787, 5846, 1.2], [15790, 5850, 0.4]], 0x7a3f9f); slide([[15777, 5840, 3.8], ...coil([15781, 5836], 3, 140, 1, 3, 0.5)], 0xf0c33c, 1.3, true);
      for (const [x, y] of [[15767, 5836], [15784, 5850], [15770, 5828]] as P[]) { rod([x, y], z, [x, y], z + 2.4, 0.14, 0xd9dcdb); turn(x, y, [[z + 2.4, 1], [z + 3, 0.2]], 0xe58fa8); }
    }
    // ---- the splash ground's toys
    for (let k = 0; k < 11; k++) { const t = (k - 5) * 1.35, q: P = [15793.8 + 0.81 * t - 0.58 * (k % 2 ? 1.7 : -1.6), 5882 + 0.58 * t + 0.81 * (k % 2 ? 1.7 : -1.6)], z = heightAt(...q), c = [0x2f8fc0, 0xf0c33c, 0x3fa0a0, 0xe06a2c][k % 4]; rod(q, z, q, z + 1.4 + (k % 3) * 0.5, 0.12, c); turn(...q, [[z + 1.4 + (k % 3) * 0.5, 0.8], [z + 1.8 + (k % 3) * 0.5, 0.15]], k % 3 ? c : WHITE); }
    // ---- the mini club under its ribbed taupe roof
    { const p = ccw([[15793, 5866], [15805, 5856], [15820, 5871], [15808, 5882]]), z = block(p, 4, 0xd9cdb8, 0xb7ab9a, { wall: Wall.GLASS, roof: Roof.VAULT, slope: 0.22 }); block(rect([15814, 5881], [0.75, 0.66], 9, 7), 3.4, 0xc9bca6, 0x8a7c6c); canopy(ccw([[15800, 5854], [15806, 5849], [15825, 5868], [15819, 5873]]), 3, 0xc9c2b4); for (let k = 1; k < 7; k++) box(15793 + 2 * k * 0.86 + 6, 5866 - 1.6 * k * 0.86 + 6, [0.73, 0.68], 17, 0.35, z + 5.6, z + 5.9, plain(0xd9d0c0)); }
    playground([15815, 5893], 4, 3120);
    // ---- the slides: two towers, the king cobra, racing lanes, bowls and coils
    {
      const z = heightAt(15756, 5757), U: P = [0.84, -0.54];
      tower([15755, 5756], U, 8, 13, 0, 0xe9e4da); for (const e of [-3, 3]) canopy(rect([15755 + e * U[0], 5756 + e * U[1]], U, 5.4, 9), 16, 0xd9cbb0, { roof: Roof.VAULT, slope: 0.3 });
      tower([15767, 5761], U, 4.6, 14, 0, 0xc9ced0); turn(15767, 5761, [[z + 14, 1.2], [z + 15.4, 3.4], [z + 17, 3.8], [z + 18.6, 3.4], [z + 20, 1.2]], 0x2a62c8);
      for (const [x, y, h] of [[15762, 5772, 10], [15756, 5782, 10], [15768, 5780, 8], [15774, 5768, 8], [15760, 5750, 10], [15771, 5752, 9]]) rod([x, y], z, [x, y], z + h, 0.3, 0xc9ced0);
      // the cobra's hood, raised on its stilts: cream scales, red bands, the head
      const mouth: P = [15773.5, 5776.5], dir: P = unit(mouth, [15790, 5759]), side: P = [-dir[1], dir[0]], lift = (d: number) => z + 4.5 + d * 0.4;
      const at = (d: number, e: number): P => [mouth[0] + dir[0] * d + side[0] * e, mouth[1] + dir[1] * d + side[1] * e];
      for (let d = 0; d <= 22; d += 1.1) {
        const half = d < 4 ? 2 + d * 0.5 : d < 15 ? 4 + (d - 4) * 0.42 : Math.max(2.6, 8.6 - (d - 15) * 0.86), head = d > 17;
        for (let e = -half; e < half - 0.2; e += 1.3) {
          const rim = Math.min(e + half, half - e - 1.3) < 1.3, band = Math.floor((d + Math.abs(e) * 0.7) / 3.3) % 2 === 0;
          const c = head ? (hash(Math.floor(d), Math.floor(e * 2), 3130) < 0.75 ? 0xc0342a : 0xf0e6d0) : (rim || Math.abs(e) > half * 0.45) && band ? (d > 9 ? 0xc93a2c : 0xe0662c) : hash(Math.floor(d), Math.floor(e * 2), 3131) < 0.18 ? 0xc9c4b4 : 0xf0e8d4;
          box(...at(d, Math.min(e + 0.65, half - 0.6)), dir, 1.2, 1.34, lift(d) - 0.5, lift(d), plain(c));
        }
      }
      for (const e of [-1.3, 1.3]) box(...at(19, e), dir, 1.1, 0.9, lift(19), lift(19) + 0.35, plain(0x2b2a28));
      box(...at(22.6, 0), dir, 2.2, 0.5, lift(22) - 0.3, lift(22), plain(0x3a2420));
      for (const [d, e] of [[5, 2], [5, -2], [13, 5], [13, -5], [20, 0]]) rod(at(d, e), z, at(d, e), lift(d) - 0.4, 0.35, 0xc9ced0);
      // its body: a wide trough in red, white and grey checks, looping out from the tower
      const body = bend([[15755, 5757, 14], [15760, 5763, 13.4], [15763, 5769, 12.8], [15760, 5774, 12.2], [15754, 5779, 11.4], [15752, 5785, 10.6], [15757, 5790, 9.8], [15763, 5786, 8.8], [15767, 5781, 7.6], [15773, 5777, 6.2]], 7);
      for (let i = 0; i + 1 < body.length; i++) { const [x0, y0, z0] = body[i], [x1, y1, z1] = body[i + 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.05) continue; const u: P = [(x1 - x0) / d, (y1 - y0) / d], x = (x0 + x1) / 2, y = (y0 + y1) / 2, h = z + (z0 + z1) / 2; box(x, y, u, d + 0.35, 3, h, h + 0.3, plain(i % 2 ? 0x8d8a8c : 0xe9e4da)); for (const e of [-1.5, 1.5]) box(x - u[1] * e, y + u[0] * e, u, d + 0.3, 0.45, h + 0.2, h + 0.9, plain(i % 2 ? 0xc0342a : 0xece6da)); }
      // racing lanes into the square pool, the two straight ones beside them
      for (const [i, c] of [0x3f7fd0, 0x3f9a4f, 0xf0c33c, 0xd9482f, 0xf0ece0].entries()) slide([[15757 + i * 2.3, 5768 - i * 1.55, 10], [15762.5 + i * 2.3, 5777 - i * 1.55, 5], [15766 + i * 2.3, 5786 - i * 1.55, 2.4], [15771.2 + i * 2.25, 5796.8 - i * 1.4, 0.4]], c, 1.9);
      slide([[15778, 5773, 4.6], [15784, 5783, 1.6], [15791.5, 5793.5, 0.4]], 0xd8489a, 2.4); slide([[15775.6, 5776.4, 4.6], [15781.6, 5786.4, 1.6], [15788.6, 5796, 0.4]], 0x3f7fd0, 2.4);
      // tubes winding down on the far side
      slide([[15767, 5761, 14], ...coil([15777, 5753], 4.4, 150, 2.1, 12, 1.4), [15786, 5749, 0.4]], 0xd8489a, 1.8, true);
      slide([[15766, 5758, 12.6], ...coil([15760, 5744], 4.8, 80, 1.7, 11, 1.2), [15769, 5743, 0.4]], 0xe6e2d6, 1.7, true);
      slide([[15754, 5754, 13], ...coil([15752, 5744], 4, 100, 1.6, 10, 1), [15760, 5737, 0.4]], 0x6a3fa0, 1.6, true);
      slide([[15767, 5763, 13], [15774, 5764, 11], ...coil([15781, 5751], 6.4, 100, -0.9, 9, 5), [15770, 5750, 4]], 0x2f6fd0, 2, true);
      slide([[15753, 5759, 12], ...coil([15750, 5771], 4.2, -80, 1.8, 10, 1.4), [15757, 5766, 0.5]], 0xf0c33c, 1.6, true);
      turn(15768, 5747, [[z, 1], [z + 2.2, 1]], 0xc9ced0); turn(15768, 5747, [[z + 2.2, 1.6], [z + 4.4, 5.4], [z + 4.9, 5.6]], 0x7a4fa8); turn(15768, 5747, [[z + 4.9, 4.2], [z + 5.1, 4.1]], 0xf0c33c);
    }
    // ---- the amphitheatre: its stepped rings, the stage under a dark cap, the long stage house, the food stalls behind the seats
    {
      const c: P = [15778, 5722], z = heightAt(...c);
      prism(ccw(arc(c, 13, -46, 134, 18)), z - 0.5, z + 0.7, plain(0x77726c, 0x8a857e));
      seats(c, 13.6, 30, -48, 108, 11, 0xd6cdbb, 0.44);
      for (let r = 14.4; r < 30; r += 1.5) box(c[0] + Math.cos(0.6) * r, c[1] + Math.sin(0.6) * r, [Math.cos(0.6), Math.sin(0.6)], 1.6, 1.8, z, z + 0.44 * Math.ceil((r - 13.6) / 1.49) + 0.12, plain(0xb3aa9a, 0xc4bcac));
      walk(arc(c, 30.4, -48, 108, 24), 2, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 2.1, 0.5, z - 0.5, z + 6, plain(0xcfc4b0, 0xe9e2d4)));
      for (let a = 2; a < 100; a += 9.4) { const q = [...arc(c, 30.8, a, a + 8.2, 2), ...arc(c, 36.4, a + 8.2, a, 2)]; prism(ccw(q), z + 3.2, z + 3.6, { roof: Roof.PLAIN, wc: 0xaaa8a4, rc: 0xbcbab6 }); for (const p of [q[3], q[5]]) rod(p, z, p, z + 3.2, 0.12, 0xd9d4ca); }
      block(ccw([[15764, 5735], [15806, 5695], [15810, 5699], [15768, 5739]]), 2.8, 0xd6ccb8, 0xc7bdaa);
      prism(ccw(arc([15774.5, 5719], 7, -46, 134, 12)), z + 6.4, z + 6.9, { roof: Roof.PLAIN, wc: 0x5d5450, rc: 0x7a6e66, airy: true });
      for (const q of [[15770, 5724], [15779, 5715], [15778, 5723]] as P[]) rod(q, z, q, z + 6.4, 0.18, 0xc9ced0);
      for (let k = 0; k < 4; k++) rod([15771 + k * 2.2, 5721 - k * 2.2], z + 7.4, [15775 + k * 2.2, 5725 - k * 2.2], z + 7.4, 0.12, 0x8d9298);
    }
    // ---- the funfair along the hall: pirate ship, swinging disc, carousels, the big wheel, the dodgems under stripes
    {
      const u: P = [0.87, 0.49], n: P = [-u[1], u[0]], off = (q: P, a: number, b = 0): P => [q[0] + u[0] * a + n[0] * b, q[1] + u[1] * a + n[1] * b];
      const fence = (q: P, l: number, w: number, c: number) => { const p = rect(q, u, l, w); walk([...p, p[0]], 1.2, 0, (x, y, dx, dy) => { const h = heightAt(x, y); rod([x, y], h, [x, y], h + 1.1, 0.07, c); box(x + dx * 0.6, y + dy * 0.6, [dx, dy], 1.25, 0.12, h + 0.9, h + 1.05, plain(c, c, { airy: true })); }); };
      { const q: P = [15822, 5881], z = heightAt(...q); for (const b of [-2.4, 2.4]) for (const a of [-5.4, 5.4]) rod(off(q, a, b), z, off(q, 0, b * 0.7), z + 9.4, 0.3, 0x2f7fd0); rod(off(q, 0, -1.8), z + 9.4, off(q, 0, 1.8), z + 9.4, 0.3, 0xf0c33c); rod(off(q, 0), z + 9.4, off(q, 0), z + 2.6, 0.25, 0xf0c33c); for (let k = -4; k <= 4; k++) box(...off(q, k * 1.1), u, 1.15, 2.6, z + 1 + k * k * 0.14, z + 2.4 + k * k * 0.19, plain(Math.abs(k) === 4 ? 0xf0c33c : 0x8a5a36, 0xa9744a)); fence(q, 12, 6, 0xf0c33c); }
      { const q: P = [15838, 5889], z = heightAt(...q); for (const [a, b] of [[-3, -3], [3, -3], [3, 3], [-3, 3]]) rod(off(q, a, b), z, q, z + 9, 0.3, 0xf0a02c); rod(q, z + 9, off(q, 1), z + 3.4, 0.25, 0xd8489a); turn(...off(q, 1), [[z + 2.8, 0.5], [z + 3.2, 3], [z + 3.6, 3], [z + 4.6, 0.6]], 0xe04a8a); fence(q, 8, 8, 0xd9482f); }
      for (const [q, r, c, d] of [[[15856.8, 5896.8], 3.4, 0xf0c33c, 0xd9482f], [[15816, 5896], 3, 0xe04a8a, 0xf0c33c]] as [P, number, number, number][]) { const z = heightAt(...q); turn(...q, [[z, r], [z + 0.6, r]], 0xc9ced0); for (let k = 0; k < 8; k++) { const a = k * 0.785, w: P = [q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82]; rod(w, z + 0.6, w, z + 3.4, 0.08, 0xf4f1ea); box(...w, [Math.cos(a), Math.sin(a)], 0.8, 0.6, z + 1.2, z + 2, plain(k % 2 ? c : d)); } turn(...q, [[z + 3.4, r + 0.3], [z + 4, r * 0.8]], d); turn(...q, [[z + 4, r * 0.8], [z + 5.6, 0.15]], c); }
      { const q: P = [15868, 5904.4], z = heightAt(...q), R = 7.6, H = z + 9.2, pt = (a: number, b = 0): Q => [q[0] + u[0] * Math.cos(a) * R + n[0] * b, q[1] + u[1] * Math.cos(a) * R + n[1] * b, H + Math.sin(a) * R];
        for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, p0 = pt(a), p1 = pt(a + 0.2618); add({ k: "limb", from: p0, to: p1, r0: 0.22, r1: 0.22, c: 0xf0c33c, airy: true, neon: k % 2 ? 0xff5a9a : 0xffd257 }); if (k % 3 === 0) add({ k: "limb", from: [q[0], q[1], H], to: p0, r0: 0.12, r1: 0.12, c: 0xd8489a, airy: true }); if (k % 2 === 0) box(p0[0], p0[1], u, 1.4, 1.6, p0[2] - 1.5, p0[2] - 0.2, plain([0xd9482f, 0xf0c33c, 0x2f8fc0, 0xe04a8a][(k / 2) % 4], WHITE)); }
        for (const b of [-1.6, 1.6]) for (const a of [-4.6, 4.6]) rod(off(q, a, b * 1.8), z, off(q, 0, b * 0.5), H, 0.3, 0xd8489a); fence(q, 13, 7, 0xd9482f); }
      { const q: P = [15880.6, 5913], z = heightAt(...q); box(...q, u, 16.6, 6.6, z, z + 0.4, plain(0x6d757b, 0x8a9096)); for (let k = 0; k < 8; k++) prism(rect(off(q, -7.4 + k * 2.12), u, 2.14, 7.6), z + 3.6, z + 3.9, { roof: Roof.HIP, slope: 0.3, wc: k % 2 ? 0xf4f1ea : 0xd2402f, rc: k % 2 ? 0xf4f1ea : 0xd2402f }); for (const a of [-8, 0, 8]) for (const b of [-3.4, 3.4]) rod(off(q, a, b), z, off(q, a, b), z + 3.6, 0.12, 0xf0c33c); for (let k = 0; k < 6; k++) box(...off(q, -6 + k * 2.4, (k % 3) - 1), u, 1.4, 1, z + 0.4, z + 1.1, plain([0x2f8fc0, 0xd9482f, 0xf0c33c][k % 3])); }
      block(rect([15894.5, 5921.5], u, 6.5, 5), 3, 0x9aa0a4, 0x8f9498, { roof: Roof.METAL });
      block(rect([15849, 5928.8], u, 10, 2.4), 2.6, WHITE, 0xd9d4ca); canopy(rect([15806, 5884], u, 6, 6), 3.2, 0xd9482f, { roof: Roof.TENT, slope: 0.6 });
    }
    // ---- loungers on the bar's banks and round the splash ground, palms in the beds by the water, people
    for (let k = 0; k < 9; k++) { const q: P = [15812 + k * 3.1, 5856 - k * 0.2]; if (clear(...q, 1) && s.classAt(...q) !== C.WATER) lounger(q, [0.6, -0.8]); }
    for (const q of [[15840, 5810], [15846, 5804], [15852, 5798], [15858, 5791], [15867, 5777], [15851, 5770], [15835, 5769], [15827, 5768], [15814, 5766], [15808, 5761], [15872, 5758], [15874, 5813], [15838, 5833], [15800, 5802], [15762, 5794], [15792, 5810], [15745, 5828], [15798, 5850]] as P[]) if (s.classAt(...q) !== C.WATER && clear(...q, 1.2)) palm(q, 7);
    crowd(ccw([[15800, 5766], [15830, 5732], [15884, 5782], [15852, 5828]]), 46, 51); crowd(ccw([[15752, 5804], [15770, 5790], [15800, 5806], [15780, 5822]]), 10, 52); crowd(ccw([[15820, 5884], [15890, 5922], [15886, 5930], [15816, 5890]]), 16, 53); crowd(ccw([[15975, 5920], [16002, 5920], [16000, 5932], [15978, 5932]]), 8, 54);
  },
};
