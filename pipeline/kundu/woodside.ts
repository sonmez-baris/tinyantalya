// The pinewood side of the Kundu tourism road, from the western junction to Topkapı: the road as widened by 2026, with its pale second carriageway
// behind a median rail, five lay-by car parks (cars, coaches, a nursery's stock, one still being surfaced), bare earth where the diggers work and
// the low wall against the wood. Read off satellite images of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, thick, walk } from "../grid.ts";
import { C, Tex, Wall } from "../shapes.ts";
import { rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

// Across the road from the sea side to the wood, each a line from west to east: the middle of the old road, the two sides of the median,
// the far edge of the new carriageway, the far edge of the pale pavement, the wall.
const OLD: P[] = [[16493, 6398], [16502, 6409], [16529, 6444], [16559, 6466], [16583, 6479], [16651, 6510], [16703, 6522], [16951, 6535], [16979, 6545], [17057, 6585], [17155, 6636], [17181, 6647], [17254, 6663], [17316, 6679], [17351, 6699], [17392, 6722], [17609, 6847], [17655, 6870], [17796, 6935], [17935, 6999]];
const SOUTH: P[] = [[16493, 6407], [16500, 6414], [16528, 6450], [16545, 6464], [16595, 6490], [16652, 6518], [16700, 6527], [16847, 6534], [16945, 6539], [16998, 6558], [17075, 6597], [17159, 6641], [17226, 6661], [17291, 6675], [17336, 6696], [17378, 6720], [17455, 6763], [17622, 6857], [17752, 6918], [17935, 7005]];
const NORTH: P[] = [[16493, 6409], [16511, 6431], [16531, 6455], [16567, 6479], [16646, 6519], [16683, 6529], [16947, 6544], [16972, 6549], [17176, 6654], [17268, 6674], [17310, 6685], [17333, 6697], [17530, 6808], [17653, 6876], [17748, 6922], [17935, 7009]];
const FAR: P[] = [[16493, 6416], [16500, 6428], [16530, 6458], [16560, 6484], [16630, 6517], [16700, 6538], [16800, 6543], [16950, 6555], [17000, 6577], [17080, 6615], [17140, 6644], [17180, 6666], [17266, 6678], [17294, 6682], [17357, 6712], [17440, 6766], [17500, 6799], [17560, 6832], [17700, 6906], [17800, 6953], [17860, 6979], [17935, 7014]];
const PALE: P[] = [[16493, 6424], [16536, 6476], [16640, 6529], [16700, 6545], [16800, 6550], [16950, 6561], [17000, 6585], [17080, 6624], [17140, 6650], [17180, 6673], [17266, 6684], [17294, 6690], [17357, 6722], [17440, 6774], [17500, 6806], [17600, 6862], [17700, 6912], [17800, 6961], [17860, 6988], [17935, 7022]];
const WALL: P[] = [[16493, 6441], [16520, 6478], [16538, 6506], [16560, 6519], [16600, 6538], [16660, 6561], [16700, 6567], [16786, 6573], [16800, 6573], [16916, 6580], [16960, 6582], [17000, 6587], [17060, 6612], [17140, 6650], [17180, 6677], [17266, 6712], [17312, 6732], [17328, 6740], [17400, 6780], [17500, 6834], [17580, 6878], [17640, 6912], [17749, 6960], [17825, 6990], [17901, 7013], [17925, 7022]];

const yAt = (l: P[], x: number) => { let i = 1; while (i < l.length - 1 && l[i][0] < x) i++; const [a, b] = [l[i - 1], l[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
/** A line between two of the road's, `t` of the way from the first to the second, from x0 to x1. */
const between = (a: P[], b: P[], t: number, x0 = 16495, x1 = 17930): P[] => Array.from({ length: Math.ceil((x1 - x0) / 8) + 1 }, (_, k): P => { const x = Math.min(x1, x0 + k * 8), y = yAt(a, x); return [x, y + (yAt(b, x) - y) * t]; });
const band = (a: P[], b: P[]) => ccw([...a, ...b.toReversed()]);
const WOODEN: P[] = WALL.map(([x, y]) => [x, y + 7]);

/** Lay-bys: the pale kerb round each and the asphalt inside it, its islands left out. */
const BAYS: { kerb: P[]; floor: P[] }[] = [
  { kerb: [[16541, 6474], [16541, 6500], [16549, 6511], [16620, 6544], [16630, 6544], [16637, 6541], [16648, 6529], [16657, 6528], [16646, 6522], [16560, 6483]], floor: [[16545, 6479], [16545, 6499], [16552, 6507], [16617, 6537], [16622, 6535], [16630, 6536], [16643, 6527], [16632, 6520], [16625, 6525], [16619, 6519], [16560, 6490], [16556, 6494], [16551, 6481]] },
  { kerb: [[16806, 6547], [16808, 6556], [16818, 6570], [16826, 6573], [16904, 6576], [16912, 6572], [16922, 6558], [16923, 6550], [16905, 6549]], floor: [[16808, 6545], [16810, 6555], [16818, 6564], [16826, 6568], [16903, 6569], [16908, 6566], [16913, 6560], [16920, 6550], [16908, 6549], [16901, 6558], [16899, 6551], [16826, 6549], [16820, 6553], [16817, 6545]] },
  { kerb: [[17340, 6712], [17340, 6741], [17346, 6747], [17356, 6753], [17418, 6785], [17425, 6786], [17433, 6781], [17443, 6771], [17440, 6761], [17360, 6714]], floor: [[17346, 6716], [17345, 6740], [17358, 6750], [17417, 6781], [17425, 6782], [17432, 6777], [17439, 6770], [17432, 6763], [17420, 6758], [17362, 6724], [17356, 6716]] },
  { kerb: [[17495, 6795], [17497, 6826], [17501, 6833], [17509, 6839], [17567, 6872], [17575, 6875], [17583, 6872], [17600, 6859], [17603, 6852], [17590, 6846], [17510, 6800]], floor: [[17500, 6800], [17502, 6820], [17508, 6828], [17519, 6837], [17560, 6861], [17571, 6865], [17581, 6866], [17587, 6863], [17598, 6856], [17587, 6850], [17583, 6857], [17577, 6857], [17576, 6849], [17558, 6843], [17524, 6823], [17511, 6812], [17509, 6804]] },
  { kerb: [[17720, 6915], [17721, 6942], [17724, 6949], [17731, 6953], [17783, 6976], [17792, 6972], [17799, 6956], [17797, 6948], [17740, 6920]], floor: [[17726, 6922], [17726, 6937], [17732, 6947], [17781, 6971], [17788, 6970], [17795, 6956], [17781, 6950], [17737, 6929]] },
];

export const woodside: Resort = {
  name: "woodside", zone: ZONES.woodside,
  edges: [
    ...[[16493, 16786], [16800, 17312], [17328, 17925]].map(([a, b]) => ({ l: [[a, yAt(WALL, a)], ...WALL.filter(([x]) => x > a && x < b), [b, yAt(WALL, b)]] as P[], kind: "wall" as const, h: 1.3, w: 0.8, c: 0x6f6a62, cap: 0x8d877c })),
    ...[between(SOUTH, NORTH, 0.5, 16495, 17336), between(SOUTH, NORTH, 0.5, 17378, 17930)].map(l => ({ l, kind: "fence" as const, h: 0.9, c: 0xc3cacd })),
    ...BAYS.map(b => ({ l: b.kerb.slice(0, -1), kind: "wall" as const, h: 0.2, w: 0.35, c: 0xd9d6cc })),
  ],
  // pines stand on the earth and beyond the wall; what satellites took for crowns on the road were lorries
  tree: (x, y) => (y > yAt(PALE, x) + 2 && !BAYS.some(b => x > b.kerb[0][0] && x < b.kerb.at(-2)![0] && y < yAt(WALL, x) - 2) ? "pine" : null),

  ground({ paint, way }) {
    const road = (o: number) => o !== C.ASPHALT && o !== C.LINE && o !== C.SEA;   // over the drawn road's pavement, which is carriageway now
    paint(band(WALL, WOODEN), C.DUNE);
    paint(band(PALE, WALL), C.LOOSE);
    paint(band(FAR, PALE), C.APRON, road);
    paint(band(OLD, SOUTH), C.TARMAC, road);
    paint(band(NORTH, FAR), C.TARMAC, road);
    paint(band(SOUTH, NORTH), C.APRON, road);
    // lane lines of the new carriageway
    for (const t of [0.09, 0.91]) way(between(NORTH, FAR, t), 0.25, C.LINE);
    walk(between(NORTH, FAR, 0.5), 8, 2, (x, y, dx, dy) => way([[x, y], [x + dx * 3.4, y + dy * 3.4]], 0.3, C.LINE));
    // the third is milled and half surfaced, the fifth still its dark bed of gravel
    for (const [i, b] of BAYS.entries()) { paint(ccw(b.kerb), C.PLAZA, road); paint(ccw(b.floor), i === 4 ? C.DECK : i === 2 ? C.TARTAN : C.RUBBER, road); }
    paint(ccw([[17357, 6725], [17356, 6737], [17372, 6748], [17416, 6773], [17427, 6775], [17434, 6773], [17437, 6766], [17431, 6762], [17420, 6759], [17363, 6724]]), C.RUBBER);
    // tracks into the wood through the gaps of the wall
    for (const x of [16793, 17320]) way([[x, yAt(PALE, x)], [x - 3, yAt(WALL, x) + 10]], 6, C.LOOSE);
  },

  shapes(s) {
    const { box, prism, turn, rod, car, coach, lorry, tree, lamp, plain, person, heightAt, on } = s;
    const park = (l: [number, number, number, number, number?][], seed: number) => { for (const [i, [x, y, a, b, c]] of l.entries()) car(x, y, unit([0, 0], [a, b]), seed + i, c); };
    const WHITE = 0xf4f5f3, TAXI = 0xf2c230, ALONG: P = [0.87, 0.49];
    /** A crawler excavator: tracks, a yellow house with its cab, the arm bent to the ground. */
    const digger = (x: number, y: number, u: P) => {
      if (!on([x, y])) return;
      const z = heightAt(x, y), at = (a: number, b: number): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b], Y = 0xe9b326;
      for (const e of [-1.1, 1.1]) box(...at(0, e), u, 4.2, 0.6, z, z + 0.8, plain(0x3a3d40, 0x55585c));
      box(...at(-0.4, 0), u, 2.8, 2.4, z + 0.8, z + 1.9, plain(Y, 0xf0c33c)); box(...at(0.2, 0.7), u, 1.3, 0.9, z + 1.9, z + 3, plain(0x2c3a46, Y));
      rod(at(0.8, -0.5), z + 1.6, at(3.4, -0.5), z + 3.6, 0.28, Y); rod(at(3.4, -0.5), z + 3.6, at(5.2, -0.5), z + 0.8, 0.22, Y); box(...at(5.3, -0.5), u, 1.1, 1.2, z, z + 0.7, plain(0x5b5248));
    };
    /** A tipper or a long trailer with its dark open bed. */
    const tipper = (x: number, y: number, u: P, long: number, cab = WHITE) => {
      if (!on([x, y])) return;
      const z = heightAt(x, y), at = (a: number): P => [x + u[0] * a, y + u[1] * a];
      box(x, y, u, long + 2.6, 2.1, z, z + 0.7, plain(0x23282e)); box(...at(long / 2 + 0.6), u, 2.1, 2.5, z + 0.5, z + 2.9, plain(cab, WHITE)); box(...at(long / 2 + 1.55), u, 0.3, 2.3, z + 1.7, z + 2.6, plain(0x2c3a46));
      box(...at(-0.9), u, long, 2.5, z + 0.9, z + 2.3, plain(0xd9dcdb, 0x4a4742)); box(...at(-0.9), u, long - 0.7, 1.9, z + 2.3, z + 2.36, plain(0x39362f));
    };
    // ---- lay-by 1: two cars
    park([[16549, 6496, 0.5, 0.87, WHITE], [16588, 6504, 0.9, 0.44]], 6100);
    // ---- lay-by 2: a full row along the far kerb, four by the road, lorries, the nursery's potted stock
    park([16851.5, 16854.5, 16857.2, 16860, 16862.7, 16865.4, 16868.2, 16871, 16873.8, 16876.6, 16879.4, 16882, 16884.7, 16887.4, 16890, 16892.8, 16896.4].map((x, i): [number, number, number, number, number?] => [x, 6566.6, 0.05, i % 3 ? 1 : -1, i % 4 === 0 || i === 6 ? 0x3a4350 : WHITE]), 6110);
    park([[16888, 6554, 0.05, 1, WHITE], [16890.8, 6554.2, 0.05, -1, WHITE], [16893.6, 6554.2, 0.05, 1, WHITE], [16897.6, 6554, 0.05, 1, WHITE], [16831, 6566, 0.1, 1, WHITE], [16822, 6561, 0.9, 0.4, WHITE], [16828.5, 6555, 0.6, -0.8, WHITE]], 6140);
    tipper(16840, 6565, [0.12, -1], 4.6); lorry(16843, 6557, [0.1, 1], 3.6, 0xd9cdb8); tipper(16875, 6554, [-1, -0.03], 4.2, 0x2f8f9a);
    for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) { const k = i * 3 + j, q: P = [16830 + i * 2.9 + hash(k, 6150), 6550.5 + j * 2.6]; if (!((i > 2 && i < 5) && j === 2) && on(q)) tree(q, 0.8 + hash(k, 6151) * 0.5, hash(k, 6152) < 0.55 ? "cypress" : "bush", 6160 + k, 1.4 + hash(k, 6153) * 2); }
    // ---- lay-by 3, being surfaced: tippers, the paver, a roller, the gang
    tipper(17380, 6757, [-0.87, -0.49], 5.6); tipper(17404, 6765, [-0.87, -0.49], 5.6);
    { const x = 17415, y = 6771, z = heightAt(x, y); box(x, y, ALONG, 5.4, 2.8, z, z + 1.2, plain(0x3a3d40, 0xe9b326)); box(x + 1.4, y + 0.8, ALONG, 2.6, 2.6, z + 1.2, z + 2.2, plain(0xe9b326, 0xf0c33c)); box(x - 3.2, y - 1.8, ALONG, 1.2, 3.6, z, z + 0.6, plain(0x55585c)); }
    { const x = 17418, y = 6759.5, z = heightAt(x, y); for (const e of [-1.5, 1.5]) box(x + ALONG[0] * e, y + ALONG[1] * e, ALONG, 1.2, 2.1, z, z + 1.1, plain(0x55585c, 0x8d979c)); box(x, y, ALONG, 2.2, 1.7, z + 0.9, z + 2, plain(0xe9b326, 0xf0c33c)); }
    for (const [i, [x, y]] of [[17412, 6766], [17421, 6773], [17350, 6741], [17387, 6733]].entries()) person(x, y, 6180 + i);
    // ---- lay-by 4: three trailers and a red lorry along the far kerb, white minibuses nosed in, cars and a taxi
    for (const [x, y] of [[17513, 6832.5], [17532, 6842.5], [17545, 6850.5]]) tipper(x, y, [-0.87, -0.49], 6.8);
    lorry(17564, 6861.5, ALONG, 4.4, 0xc8473c);
    for (const [x, y] of [[17548.6, 6840.6], [17553, 6842.2], [17559, 6846], [17562.6, 6847.4], [17565.8, 6849]]) coach(x, y, [-0.45, 0.89], 6.6, WHITE);
    park([[17569, 6850.2, -0.45, 0.89, 0x3a4350], [17571.8, 6851.6, -0.45, 0.89, WHITE], [17574.6, 6853, -0.45, 0.89, 0x3a4350], [17577.4, 6854.4, -0.45, 0.89, 0x3a4350], [17588, 6858, 0.8, -0.6, TAXI], [17517.5, 6821.5, -0.45, 0.89, WHITE], [17521.8, 6823.6, -0.45, 0.89, WHITE]], 6200);
    // ---- lay-by 5, still bare
    park([[17740, 6948.5, 0.9, 0.44, WHITE], [17791, 6955, 0.9, 0.44, TAXI]], 6220);
    // ---- diggers and heaps on the earth; the concrete shell being built by the eastern end
    for (const [x, y, a, b] of [[16663, 6556, 1, -0.3], [16690, 6552.5, -0.9, -0.3], [16707, 6557, -1, 0.1], [16533, 6483, -0.5, -0.87], [17858, 6989, -0.8, -0.5], [17912, 7003, 0.3, -1]]) digger(x, y, unit([0, 0], [a, b]));
    for (const [x, y, r] of [[16679, 6553, 3.4], [16693, 6546, 2.4], [16935, 6572, 3], [17344, 6722, 2.2], [17854, 6991, 3.6], [17866, 6995, 2.8], [17873, 6999, 3.2], [17885, 7001, 2.2], [17893, 7010, 4.2]]) if (on([x, y])) { const z = heightAt(x, y); turn(x, y, [[z, r], [z + r * 0.35, r * 0.62], [z + r * 0.6, 0.15]], 0xc2a57c, Tex.PLAIN); }
    { const q: P[] = [[17828, 6985], [17839, 6991], [17846, 6980], [17835, 6974.5]], z = heightAt(17837, 6983); if (on(q[0])) { for (const w of thick([...q, q[0]], 0.6, false)) prism(ccw(w), z - 0.5, z + 2.4, { wall: Wall.PLAIN, wc: 0xb9b2a6, rc: 0xd9d3c6 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rod([17831 + i * 3 + j, 6981 + i * 1.4 - j * 2], z, [17831 + i * 3 + j, 6981 + i * 1.4 - j * 2], z + 3.2, 0.07, 0x8a6a55); } }
    for (let k = 0; k < 46; k++) { const x = 17800 + hash(k, 6230) * 118, y = yAt(PALE, x) + 1 + hash(k, 6231) * Math.max(1, yAt(WALL, x) - yAt(PALE, x) - 3); if (on([x, y])) { const z = heightAt(x, y); box(x, y, [Math.cos(k), Math.sin(k)], 1 + hash(k, 6232) * 2.6, 0.4 + hash(k, 6233), z, z + 0.25 + hash(k, 6234) * 0.7, plain([0xc9b9a0, 0x8a7a66, 0xb9bec1, 0x7a5a3c][k % 4])); } }
    tipper(17905, 6996, [0.3, -1], 4.8, 0xc8473c);
    // ---- the traffic: queues where the hotel lanes turn off, and along the straight
    for (const [i, [x, t, c]] of [[16585, 0.3], [16598, 0.7, TAXI], [16620, 0.3, WHITE], [16637, 0.7], [16748, 0.3], [16962, 0.7], [17058, 0.3, WHITE], [17112, 0.7], [17168, 0.3, WHITE], [17179, 0.3], [17232, 0.7], [17248, 0.7, TAXI], [17292, 0.3], [17300, 0.3, WHITE], [17309, 0.3, TAXI], [17322, 0.3], [17334, 0.3, WHITE], [17466, 0.7, WHITE], [17655, 0.3], [17750, 0.7, TAXI], [17770, 0.3, WHITE]].entries() as ArrayIterator<[number, [number, number, number?]]>) { const q: P = [x, yAt(NORTH, x) + (yAt(FAR, x) - yAt(NORTH, x)) * t], u = unit(q, [x + 6, yAt(NORTH, x + 6) + (yAt(FAR, x + 6) - yAt(NORTH, x + 6)) * t]); car(q[0], q[1], t > 0.5 ? u : [-u[0], -u[1]], 6300 + i, c); }
    for (const [i, [x, c]] of [[16627, WHITE], [16671, WHITE], [17280, WHITE], [17288], [17297, TAXI], [17306], [17326, WHITE], [17342], [17740]].entries()) { const u = unit([x, yAt(OLD, x)], [x + 6, yAt(OLD, x + 6)]); car(x, yAt(OLD, x) + 4.6, u, 6340 + i, c); }
    lorry(17206, yAt(NORTH, 17206) + 4, [-0.97, -0.22], 4.6, WHITE); coach(17082, yAt(NORTH, 17082) + 10, [0.87, 0.49], 11, WHITE);
    // thin masts along the pavement
    walk(between(FAR, PALE, 0.6), 44, 12, (x, y) => { if (!BAYS.some(b => x > b.kerb[0][0] && x < b.kerb.at(-2)![0])) lamp([x, y], 8, false); });
    // blocks left along the foot of the wall
    walk(rect([17120, 6645], [0.87, 0.49], 34, 1).slice(0, 2), 3.4, 1, (x, y) => { if (on([x, y])) { const z = heightAt(x, y); box(x, y, [0.87, 0.49], 1.8, 1, z, z + 0.8, plain(0xc9c4b8, 0xd9d6cc)); } });
  },
};
