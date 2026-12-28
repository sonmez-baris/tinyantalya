// Liman Halk Plajı: the shore from Boğaçayı's bridge to the car park at the port's gate, and the rocks beyond it. Measured
// like the rest of Konyaaltı (see kordon.ts), with `s` starting at 5000 on the bridge's far end.
import { builder, type Kit } from "./build.ts";
import type { P } from "./geo.ts";
import { disc, hash, thick } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof } from "./shapes.ts";

type Row = number[];
/** Where the walks end, the wall gives way to rocks, and the rocks reach the port. */
export const GATE = 5905, ROCKS = 6083, PORT = 6480;
/** OpenStreetMap ways: the cycle path in two pieces, and the boulevard. */
export const CYCLE = [1435802166, 590338246], ROAD_WAY = 552981481;
/** The cycle path turns inland before the port; from there the axis keeps to the shore. */
export const AXIS: P[] = [[-4575, -7325], [-4591, -7425], [-4610, -7550], [-4637, -7700], [-4665, -7850], [-4694, -8000], [-4720, -8130], [-4735, -8220]];

/** The landward edge of what is drawn here: the cycle path, the car park's fence, then a strip along the wall. */
export const PATH: Row[] = [[5000, -1.6], [5015, -2.1], [5022, -2.4], [5033, -3.9], [5050, -3.4], [5080, -3.1], [5128, -3], [5176, -2.9], [5560, -2.9], [5620, -3.1], [5647, -3.5], [5666, -5], [5686, -7.7], [5709, -13.4], [5725, -19.4], [5747.4, -27.8], [5753, -30], [5762, -32.1], [5772.6, -33.1], [5784, -33.1], [5793.5, -31.9], [5802.7, -29.8], [5811.6, -27.2], [5816, -25.4], [5816.1, -39], [5820, -38.9], [5873.3, 16.4], [5905, 17], [5905.1, 45.5], [6000, 48], [6083, 52], [6150, 53], [6200, 57], [6250, 64], [6300, 70], [6340, 74], [6380, 80], [6480, 80]];
export const ROAD: Row[] = [[5000, -9, -1.9], [5020, -10.6, -2.7], [5033, -13.3, -4.2], [5050, -16.3, -8.2], [5062, -17.6, -10], [5080, -17.2, -10.6], [5118, -16.2, -10.1], [5150, -15.6, -8.9], [5170, -15.5, -9], [5440, -15.3, -8.6], [5520, -15.5, -8.6], [5582, -15.5, -8.6], [5620, -16.6, -8.6], [5645, -17.4, -10.2], [5660, -18.9, -12], [5675, -20.8, -13.6], [5684, -23, -15.4], [5699, -27.4, -19.8], [5712, -30.8, -22.9], [5722, -34.2, -26.4], [5733, -38.6, -31.6], [5745, -47.4, -40.3], [5757, -57, -46.4], [5765, -63, -52]];
export const KORDON: Row[] = [
  [5000, -0.3, 15], [5011, -0.2, 16.2], [5012, 5, 16.3], [5020, 7.2, 17], [5030, 8.6, 17.7], [5050, 8.6, 18.9], [5062, 8, 19.1], [5085, 8, 19.3], [5085.1, 8, 12.6], [5118, 9.5, 12.6], [5118.1, 9.5, 34], [5121, 9.5, 34], [5121.1, 9.5, 38.7], [5144, 9.5, 38.7], [5144.1, 12, 30.4], [5150, 13, 30.4],
  [5174, 13.5, 30.4], [5174.1, 13.5, 19.7], [5179, 13.7, 19.8], [5250, 13.6, 19.9], [5262, 12.6, 19.9], [5280, 10.9, 20], [5357, 10.9, 20], [5357.1, 11, 17.7], [5402, 11.1, 17.5], [5402.1, 11.1, 27], [5413.5, 11, 27], [5413.6, 11, 17.3], [5463, 10.2, 16.2], [5476, 9.5, 23.5], [5476.1, 9.4, 13.5], [5516, 9.4, 13.5], [5516.1, 9.5, 15],
  [5557, 10, 14.8], [5557.1, 10, 34.2], [5562, 10.2, 34.4], [5570, 12.3, 34.6], [5580, 17, 35], [5590, 22, 35.5], [5594, 24, 39.5], [5613.9, 24.7, 40.3], [5614, 24.7, 45], [5635, 24.7, 45], [5635.1, 24.7, 43], [5645, 24.5, 43], [5645.1, 24.3, 45.2], [5664.9, 23.5, 45.2], [5665, 23.5, 50], [5688, 22.5, 50], [5700, 23, 50], [5703, 25.5, 50.5], [5709, 29, 53], [5712, 31, 54], [5717, 31, 55.5], [5718, 30.6, 55.5], [5718.1, 30.6, 44],
  [5748, 30, 44], [5748.1, 30, 51], [5756, 29.7, 50], [5771, 29, 44.4], [5800, 27.5, 44.6], [5800.1, 27.5, 41], [5828, 26.5, 41], [5841, 26.5, 54], [5870, 26.5, 54], [5892, 26.5, 52], [5905, 26.5, 50], [5932, 46, 50.5], [6000, 48, 52.5], [6083, 52, 56.5], [6150, 53, 57], [6200, 57, 61], [6250, 64, 68], [6300, 70, 74], [6340, 74, 78], [6380, 80, 84], [6480, 80, 84],
];
export const WATER: P[] = [[5000, 54], [5050, 53.4], [5100, 54], [5150, 51.2], [5200, 50.8], [5250, 51.2], [5300, 51.7], [5340, 53.4], [5400, 55.3], [5450, 58.5], [5500, 61], [5550, 66], [5600, 69.5], [5640, 71.8], [5680, 74.5], [5720, 75.5], [5800, 77.3], [5850, 77.9], [5900, 79.2], [6000, 80], [6080, 80.2], [6140, 83.5], [6200, 86], [6300, 89], [6340, 92.5], [6400, 96], [6450, 98], [6480, 98.5]];

export const BAYS: Row[] = [[5079.5, 5098.4], [5104, 5120.2], [5154, 5175.6], [5180, 5201.6], [5205.8, 5232.8], [5292, 5313.6], [5318, 5339.6], [5369, 5390.6], [5396, 5417.6], [5422, 5443.6], [5459, 5480.6], [5485, 5495.8], [5503, 5519.2], [5562, 5580.9], [5588, 5606.9], [5611, 5640.7], [5673, 5678.4], [5683, 5691.1], [5697, 5713.2], [5721, 5734.5], [5747, 5760.5]];
export const KERB: Row[] = [[5258, 5275]], KERB_LAND: Row[] = [[5082, 5102], [5371, 5379], [5397, 5414], [5427, 5444], [5453, 5474], [5485, 5503]];
export const CROSSINGS = [5122.5, 5139, 5341.5, 5360, 5522, 5553.5], STOPS = [5247], STOPS_LAND = [5239, 5450];
/** Terraces round the cafés, dark tiles; pale steps; sheds below the wall; metal stairs OpenStreetMap does not have. */
export const DECKS: Row[] = [[5085.1, 5118, 12.5, 33.6], [5331, 5357, 16.5, 29.6], [5476.1, 5516, 13, 23.6], [5665.5, 5688, 27.5, 44.5], [5830, 5877.5, 29.6, 45.5]];
export const STANDS: Row[] = [[5145, 5174, 30.6, 35.6], [5175.5, 5202, 20.1, 25.5], [5360, 5381, 17.9, 21], [5718.1, 5748, 44.2, 50.4]];
export const HUTS: Row[] = [[5203, 5213.8, 20.4, 26.8]], STAIRS = [5016, 5381.8];
/** Palms' and people's ground where the lawns are cut by walks to the crossings, and what else is laid flat. */
export const PAVED: Row[] = [
  [5072, 5079.5, 2.6, 9, C.KORDON], [5124, 5130, 2.6, 12, C.KORDON], [5141, 5145.5, 2.6, 14, C.KORDON], [5344, 5358.5, 2.6, 12, C.KORDON], [5519, 5554.5, 2.6, 11, C.KORDON],
  [5175.8, 5179.8, -8.4, -3.2, C.LAWN], [5201.8, 5205.6, -8.4, -3.2, C.LAWN], [5313.8, 5317.8, -8.3, -3.2, C.LAWN], [5390.8, 5395.8, -8.3, -3.2, C.LAWN], [5417.8, 5421.8, -8.3, -3.2, C.LAWN], [5481, 5484.8, -8.3, -3.2, C.LAWN], [5555, 5561.8, -8, -3.2, C.LAWN], [5581, 5587.8, -8, -3.2, C.LAWN], [5607, 5610.8, -8, -3.3, C.LAWN], [5641, 5672, -9.6, -5.4, C.LAWN],
  [5594.5, 5613, 34.4, 39.4, C.WOOD], [5614.4, 5634, 33.5, 41, C.WOOD], [5614.4, 5634.6, 41.3, 44.8, C.CONCRETE],
];
const HOUSE = 0, TENT = 1, SHADES = 2;
export const CAFES: Row[] = [
  [5097, 5113, 19.3, 31, HOUSE, 0xefece2], [5087, 5095, 21, 31, SHADES, 0xe9e2d2], [5333, 5346, 19, 29, HOUSE, 0xf2f2ee], [5347, 5350.5, 17.5, 20.5, SHADES, 0xd8352c], [5492, 5504.5, 13.2, 23.2, HOUSE, 0xf0ede4], [5506, 5514.5, 14.5, 22, SHADES, 0x6b7076],
  [5668, 5682.5, 31.5, 42.6, HOUSE, 0xdfe3dc], [5840, 5854, 34.5, 45, HOUSE, 0xf0ede4], [5855.5, 5870, 36, 44.5, SHADES, 0x7a7f86], [5832, 5838, 36, 43.5, TENT, 0xe6e0d4], [5807.5, 5815, -69, -62, HOUSE, 0x5f8f74], [5907.5, 5913.5, 32, 42.5, HOUSE, 0xf4f4f0],
];
export const CLUBS: Row[] = [
  [5038, 5081, 35.4, 37, 0x5a5f68, 0x62666c, 1], [5038, 5083, 41, 50, 0xf4f1e8, 0xf4f1e8, 1], [5086, 5106, 41, 50, 0xf4f1e8, 0xf4f1e8, 1], [5201, 5210, 30, 46, 0xd6cbc4, 0xe0d6cf, 0], [5211.5, 5257, 28.5, 46, 0xd6cbc4, 0xe0d6cf, 0], [5494, 5516.5, 38, 53, 0xfaf3dc, 0xf6e9c0, 0], [5518, 5538, 38, 53, 0xfaf3dc, 0xf6e9c0, 0],
  [5655, 5671, 53, 67, 0xf6ecec, 0xfaf6f4, 1], [5672, 5690, 53, 68, 0xf6ecec, 0xfaf6f4, 1], [5692, 5699, 54, 68, 0xf6ecec, 0xfaf6f4, 1], [5824, 5850, 60, 70, 0xf6f4ee, 0xf0ece2, 0], [5852, 5884, 60, 70, 0xf6f4ee, 0xf0ece2, 0],
];
export const TOWERS: Row[] = [[5111, 43.8], [5179, 29.5], [5269.5, 36], [5364, 35.2], [5422, 25.6], [5553.5, 37.5], [5607, 45], [5716.5, 60.5], [5777, 52.5], [5895.5, 57]];
export const GROVES: Row[] = [[5690, 5716, 30, 52, 26], [5765, 5800, -14, 10, 38], [5815, 5829, -17, 0, 8], [5779, 5796, 15, 25, 5], [5640, 5685, 14, 22, 15], [5564, 5586, 4, 11, 9], [5699, 5712, -5, 12, 4], [5871, 5903, 12, 25, 12], [5845, 5862, -18, 2, 7], [5024, 5068, 2, 7, 5], [5160, 5340, 4, 10, 9], [5362, 5516, 3.5, 7, 7], [5122, 5142, 15, 26, 7]];

export interface GroundTools {
  at(s: number, d: number): P;
  inside(s: number): boolean;
  paint: Kit["paint"];
  outline(p: P[], c: number, only?: (o: number) => boolean): void;
  round(s: number, d: number, r: number, c: number): void;
}
const PITCH: P[] = [[5718, -3.4], [5735, -7.2], [5742.4, 25.6], [5724.4, 29.6]];

export function halkGround({ at, inside, paint, outline, round }: GroundTools) {
  if (!inside(5400)) return;
  const trail = (p: P[], w: number, c: number, round = true) => { for (const q of thick(p.map(q => at(...q)), w, round)) paint(q, c); };
  outline([[5007.5, -10.6], [5011, -19.5], [5013, -24], [5055, -21.5], [5060, -19.6], [5050, -17.4], [5030, -13.4], [5012, -11]], C.LAWN);
  // the last turn of the cycle path round its little hill, and of the running track round the pitch
  const ring = disc(5821.8, -9, 10.3, 28);
  trail([[5808, -27.3], [5814, -24.3], [5821, -19.8], [5826, -18.6]], 2.6, C.CYCLE); trail([...ring, ring[0]], 2.6, C.CYCLE); trail([...ring, ring[0]], 0.2, C.LINE);
  trail([[5722.5, -15.2], [5729, -15.2], [5735, -12.2], [5739.5, -5.5], [5742, 3], [5748, 30]], 2.3, C.TARTAN);
  // a half moon of black rubber with a red patch, a grey walk in a bow round it, and the straight walks further on
  trail([[5584, 13], [5590, 10.8], [5597, 9.6], [5605, 9.7], [5613, 11.2], [5621, 14.2], [5628, 17.6], [5634, 21], [5641, 25]], 2.6, C.SLATE);
  outline([[5589, 16.6], [5593, 13.6], [5600, 11.7], [5608, 12.1], [5616, 15.5], [5621, 20], [5623, 24.6], [5612, 25], [5604, 24.2], [5596, 21.2]], C.RUBBER); outline([[5597, 20.4], [5606, 19.8], [5610.5, 24.6], [5600, 23.4]], C.CLAY);
  for (const p of [[[5665.7, 1], [5663, 24]], [[5686.5, -1.2], [5688.3, 22.6]]] as P[][]) { trail(p, 2.8, C.RIM, false); trail(p, 2.2, C.SLATE, false); }
  outline([[5463.6, 13.4], [5475.9, 13.4], [5475.9, 23]], C.CLAY); for (const [s, d, r] of [[5467, 14.4, 0.8], [5470, 15.6, 1], [5473.6, 14.6, 0.9], [5473.4, 18, 1.1], [5471, 17.8, 0.6]]) round(s, d, r, C.RUBBER);
  // lawns that the promenade runs round
  outline([[5120.5, 13.4], [5139, 14.6], [5144, 24], [5143, 27], [5121, 27]], C.LAWN);
  outline([[5149, 19.4], [5151, 18.4], [5165, 18.8], [5168, 22], [5167, 26.4], [5164.5, 27.8], [5151.5, 27.8], [5149, 26]], C.RIM); outline([[5149.6, 19.8], [5151.3, 19], [5164.7, 19.4], [5167.4, 22.2], [5166.4, 26.1], [5164.2, 27.2], [5151.8, 27.2], [5149.6, 25.7]], C.LAWN);
  outline([[5688.3, 26.6], [5700, 27.2], [5706, 32.4], [5717, 38.4], [5717, 54.4], [5709, 52], [5704, 46.4], [5688.3, 43]], C.LAWN);
  // the pitch in its cage, with swings beside it; a round of sand among the trees; the red playground by the fence
  outline([[5703, 22], [5718, 7], [5722.6, 27.4], [5712, 28.4]], C.RUBBER);
  outline(PITCH, C.RUBBER); trail([...PITCH, PITCH[0]].map(([s, d]): P => [s + (5730 - s) * 0.08, d + (11 - d) * 0.06]), 0.18, C.LINE); trail([[5721.5, 13.4], [5738.5, 9.6]], 0.18, C.LINE);
  round(5805.5, 13.2, 10.2, C.RIM); round(5805.5, 13.2, 9.7, C.SAND);
  trail([[5816.5, 30], [5826, 18.5], [5852, -4]], 4.6, C.KORDON); outline([[5829, 25.6], [5852, 1.8], [5870, 14.4], [5867, 26], [5850, 27.2]], C.CLAY);
  outline([[5877.5, 27], [5905, 27], [5905, 50], [5892, 52], [5877.5, 53]], C.CONCRETE); outline([[5907, 49.5], [5932, 49.5], [5930, 56], [5907, 55]], C.CONCRETE);
}

export interface ShapeTools {
  kit: Kit;
  at(s: number, d: number): P;
  h(s: number, d: number): number;
  inside(s: number): boolean;
  block(s: number, d: number, l: number, w: number, b: number, t: number, wc: number, rc: number, o?: object): void;
  play(s: number, d: number, r: number, k: number): void;
  palm(s: number, d: number): void;
  tree(x: number, y: number, r: number, kind: "leaf" | "pine" | "bush", seed: number): void;
  person(x: number, y: number, k: number): void;
}

/** Where the bank stands behind the rocks. */
const along = (s: number) => { const i = KORDON.findIndex(r => r[0] >= s), [a, b] = [KORDON[i - 1] ?? KORDON[i], KORDON[i]]; return a[2] + ((b[2] - a[2]) * (s - a[0])) / (b[0] - a[0] || 1); };

export function halkShapes({ kit, at, h, inside, block, play, palm, tree, person }: ShapeTools) {
  // the beach's name on blue boards
  for (const [s, d] of [[5039.5, 12.2], [5548, -6.2]]) if (inside(s)) { const b = h(s, d); for (const e of [-1.5, 1.5]) block(s, d + e, 0.26, 0.26, b, b + 5.2, 0x2f3b52, 0x2f3b52); block(s, d, 0.3, 4.6, b + 3.2, b + 5.6, 0x1f55a8, 0x2f6fc4); block(s - 0.2, d, 0.1, 3.6, b + 4.1, b + 4.7, 0xf4f4f0, 0xf4f4f0); }
  // the cage round the pitch
  if (inside(5730)) for (const [i, a] of PITCH.entries()) {
    const p = at(...a), q = at(...PITCH[(i + 1) % 4]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 3), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    for (let k = 0; k < n; k++) {
      const x = p[0] + (q[0] - p[0]) * (k / n), y = p[1] + (q[1] - p[1]) * (k / n), b = kit.heightAt(x, y);
      kit.box(x, y, u, 0.16, 0.16, b, b + 4.2, { wc: 0xe3e6e8, rc: 0xf4f5f5, airy: true });
      for (const z of [0.1, 1.5, 2.8, 4.1]) kit.box(x + (u[0] * l) / n / 2, y + (u[1] * l) / n / 2, u, l / n, 0.07, b + z, b + z + 0.1, { wc: 0xd3d8da, rc: 0xe9ecec, airy: true });
    }
  }
  if (inside(5730)) { for (const [s, d] of [[5727.2, -2.4], [5733.4, 24.6]]) { const b = h(s, d); for (const e of [-1.5, 1.5]) block(s + e, d, 0.14, 0.14, b, b + 2.1, 0xf4f4f0, 0xffffff); block(s, d, 3.1, 0.14, b + 2, b + 2.14, 0xf4f4f0, 0xffffff); } for (let k = 0; k < 7; k++) person(...at(5722 + hash(k, 601) * 15, 1 + hash(k, 602) * 20), 88100 + k); }
  for (const [k, [s, d, r]] of [[5714, 19, 5], [5607, 17.5, 5], [5850, 15, 7], [5858, 20, 4], [5470, 16.4, 3]].entries()) if (inside(s)) play(s, d, r, k + 1);
  // palms that stand on their own
  for (const [s, d] of [[5527, 13], [5537, 13], [5547, 13], [5563, 29.5], [5602, 31], [5641, 30], [5646, 29.5], [5650, 28.5], [5645, 35], [5650, 35.2], [5654, 35.6], [5720, 39.6], [5737, 37], [5753, 36], [5760, 43], [5768, 38], [5776, 34.5], [5783, 40.8], [5812, 34.5], [5750, 47], [5752, 24.5], [5759, 21], [5766, 20], [5773, 21.5], [5756, -10], [5787, -19], [5793, -18], [5835, 22], [5899, 30], [5704, 1]]) if (inside(s)) palm(s, d);
  for (const [s, d] of [[5580.5, 31.4], [5592.5, 32.4], [5796, 36], [5801, 38.5]]) if (inside(s)) tree(...at(s, d), 2.8, "leaf", Math.round(s));
  // young trees in line along the lawns, others on the green between the boulevard and the river
  for (let s = 5016; s < 5518; s += 3.1) { const d = s < 5070 ? 5.4 : s < 5260 ? 10.4 : 8; if (inside(s) && ![[5070, 5148], [5342, 5361]].some(([a, b]) => s > a && s < b) && hash(s, 603) < 0.86) tree(...at(s, d), 0.85 + hash(s, 604) * 0.35, "leaf", Math.round(s * 7)); }
  for (let k = 0; k < 24; k++) { const s = 5012 + hash(k, 605) * 36, d = -20.4 + hash(k, 606) * 6; if (inside(s) && d < -11.5 - (s - 5012) * 0.17) tree(...at(s, d), 1 + hash(k, 607) * 0.4, "leaf", 91000 + k); }
  // a wall of palms in front of the hotel, oleanders further on
  for (let s = 5143; s < 5277; s += 4.1) if (inside(s)) palm(s, -21.8);
  for (const [a, b] of [[5142, 5277], [5362, 5518], [5556, 5602]]) for (let s = a; s < b; s += 3.05) if (inside(s)) { const g = h(s, -20.6); block(s + 1.5, -20.6, 3.1, 1.1, g, g + 1.3, 0x3c6e2a, hash(s, 608) < 0.18 ? 0xd98aa0 : [0x4f8a36, 0x5b9a3d, 0x47802f][Math.round(s) % 3]); }
  // on the wooden terraces: long tables with their benches
  for (const [a, b, d] of [[5597, 5611, 37], [5617, 5632, 37.4], [5648, 5662, 41.6], [5124, 5142, 33.5]]) for (let s = a; s < b; s += 4.6) if (inside(s)) { const g = h(s, d); block(s, d, 2.2, 0.8, g, g + 0.72, 0x4b4038, 0x8a6a50); for (const e of [-0.9, 0.9]) block(s, d + e, 2.2, 0.4, g, g + 0.42, 0x4b4038, 0x7a5a44); }
  // boulders heaped against the bank as far as the port
  const { turn } = builder(kit);
  for (let s = ROCKS; s < PORT - 10; s += 1.7) if (inside(s)) for (let k = 0; k < 6; k++) { const v = Math.round(s * 10) * 7 + k, x = s + hash(v, 609) * 1.7, d = along(s) + 0.8 + k * 1.65 + hash(v, 610), r = 0.75 + hash(v, 611) * 0.85, b = h(x, d); turn(...at(x, d), [[b - 0.4, r], [b + r * 0.45, r * 0.86], [b + r * 0.95, r * 0.3]], pick([0xd9cdb6, 0xc9bca4, 0xe3d9c6, 0xb9ab93], hash(v, 612))); }
  // the port's last bungalows have a low hedge above the wall
  for (let s = 5936; s < 6080; s += 3.05) if (inside(s)) { const d = 49 + ((s - 5936) / 144) * 4, g = h(s, d); block(s + 1.5, d, 3.1, 0.7, g, g + 0.7, 0x3c6e2a, 0x4f8a36, { roof: Roof.PLAIN }); }
}
