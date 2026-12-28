// Crystal Centro Pearl Collection (Crystal Centro Resort): an eleven-storey crescent at the road, its white grid of balconies turned to one
// straight pool that runs in four basins to the sea, halls down both walls, racing slides, the green aquapark, rows of canvas roofs and a pier.
// Read off satellite images of 2026; looks from the hotel's and tour operators' current photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xfaf9f6, CREAM = 0xf1ead9, GREY = 0xb9bfc2;
/** Along the shore, and out to sea. */
const SHORE: P = [0.84, 0.54], SEAWARD: P = [0.54, -0.84];
/** The convex face of the crescent, from its south-west end to its north-east end. */
const FACE: P[] = [[15488.8, 5276.1], [15495.4, 5281], [15501.5, 5286.5], [15507, 5292.6], [15511.8, 5299.2], [15516.1, 5306.2], [15519.6, 5313.6], [15522.3, 5321.3], [15524.3, 5329.3], [15525.6, 5338.1], [15525.9, 5347], [15525.2, 5355.9], [15523.6, 5364.7], [15521.1, 5373.2], [15517.7, 5381.4], [15513.4, 5389.3], [15508.3, 5396.6]];
/** The long pool: four basins one below the other, the top one with its round end. */
const POOL: P[] = [[15536, 5355], [15560.5, 5306.5], [15568, 5292.5], [15590, 5249], [15613, 5204], [15637.5, 5157.5], [15648.5, 5163.5], [15624, 5209], [15601, 5256], [15579.5, 5299], [15574, 5310], [15551, 5356.5], [15551, 5362], [15547, 5365], [15543, 5362], [15543, 5358.5]];
const PARK: P[] = [[15643, 5149], [15652, 5156], [15684, 5133], [15671, 5121], [15655, 5111], [15650, 5128]];
const WALK: P[] = [[15548, 5291], [15558, 5276], [15572, 5248], [15590, 5222], [15606, 5190], [15623, 5159], [15642, 5119], [15652, 5104]];
/** The four round canvas roofs over the restaurant terrace: middle and radius. */
const TENTS: [P, number][] = [[[15540.5, 5256.5], 7], [[15555.5, 5260], 7.8], [[15532.5, 5243], 7.5], [[15551.5, 5241], 10.2]];
/** Cream canvas roofs on the sand, two rows along the shore. */
const PAVILIONS: P[] = [...Array.from({ length: 15 }, (_, k): P => [15646.4 + k * 6.3, 5085.9 + k * 4.05]), ...Array.from({ length: 14 }, (_, k): P => [15656.9 + k * 6.3, 5083.4 + k * 4.05])];
const PLATFORM: P[] = ccw([[15716.5, 5044], [15727.5, 5027], [15744, 5038.5], [15732.5, 5055]]), GANGWAY: P[] = ccw([[15692.5, 5085], [15696.5, 5087.5], [15727.5, 5045], [15723.5, 5042]]);

export const crystal: Resort = {
  name: "crystal", zone: ZONES.crystal,
  pools: [
    { p: POOL }, { p: arc([15534.5, 5375], 5.8, 0, 340, 18), c: C.AZURE }, { p: PARK, rim: 1 }, { p: arc([15464, 5347], 4.4, 0, 340, 18), c: C.AZURE, bathers: false },
  ],
  courts: [{ kind: "basket", at: [15703, 5182], u: [0.58, -0.815], l: 31, w: 17, round: C.CLAY, inner: C.HARD }],
  lots: [{ l: [[15478, 5384], [15498, 5399]], full: 0.7 }, { l: [[15442, 5358], [15453, 5367]], full: 0.6 }],
  edges: [
    { l: [[15541, 5430], [15549, 5418], [15700, 5207], [15719, 5180], [15728, 5165], [15756, 5113]], kind: "wall", h: 1.5, c: 0xe9e4da }, { l: [[15539, 5427], [15697, 5206], [15724, 5164], [15748, 5120]], kind: "hedge", h: 2, w: 1.8 },
    { l: [[15437, 5349], [15480, 5291], [15540, 5205], [15612, 5098]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[15440, 5348], [15482, 5290], [15542, 5204], [15613, 5100]], kind: "hedge", h: 2.6, w: 2 },
    { l: [[15439, 5358], [15453, 5370]], kind: "wall", h: 1.4, c: 0xe9e4da }, { l: [[15473, 5385], [15536, 5431]], kind: "fence", h: 1.8 },
  ],
  rows: [
    { l: [[15540, 5342], [15558, 5306]], side: -1, c: WHITE }, { l: [[15576, 5314], [15556, 5352]], side: -1, step: 3.4, c: WHITE },
    { l: [[15582, 5300], [15602, 5261]], side: -1, step: 3, kind: "bare" }, { l: [[15605, 5254], [15624, 5216]], side: -1, step: 3, kind: "bare" }, { l: [[15627, 5208], [15646, 5172]], side: -1, step: 3, kind: "bare" },
    { l: [[15647, 5159], [15682, 5135]], side: 1, step: 3.2, c: WHITE }, { l: [[15684, 5131], [15672, 5119], [15656, 5109]], side: 1, step: 3.2, c: WHITE },
  ],
  piers: [{ p: GANGWAY }, { p: PLATFORM, rail: true }],
  lamps: [WALK, [[15694, 5085], [15725, 5043]], [[15448, 5372], [15470, 5366], [15480, 5340]], [[15662, 5153], [15690, 5133], [15704, 5116]]],
  palmRows: [WALK.map(([x, y]): P => [x - 3.6, y - 2]), WALK.slice(1).map(([x, y]): P => [x + 3.6, y + 2]), [[15538, 5392], [15566, 5346], [15584, 5316]], [[15443, 5340], [15460, 5325], [15476, 5308]], [[15454, 5356], [15456, 5336], [15472, 5334]], [[15523, 5314], [15540, 5302]]],
  tree: (x, y, r, k) => (y > 5355 && x < 15500 ? (k < 0.5 ? "palm" : "pine") : y < 5150 && x > 15640 ? (r < 2.6 ? "palm" : null) : x > 15590 && y > 5150 ? (k < 0.45 ? "pine" : k < 0.85 ? "leaf" : "cypress") : k < 0.35 ? "palm" : "leaf"),

  ground({ paint, way, ring }) {
    // the forecourt: paving, the drive round the fountain's lawn, up from the road
    paint(ccw([[15438, 5353], [15472, 5386], [15497, 5403], [15514, 5392], [15500, 5362], [15492, 5320], [15484, 5292], [15472, 5304], [15450, 5336]]), C.KORDON);
    way(arc([15464, 5347], 12.5, 0, 360, 36), 6, C.PAVERS); paint(arc([15464, 5347], 8.6, 0, 340, 24), C.LAWN); way([[15452, 5378], [15464, 5372], [15470, 5362], [15468, 5358]], 6, C.PAVERS); way([[15473, 5340], [15486, 5334]], 7, C.PAVERS);
    paint(ccw([[15478, 5372], [15492, 5383], [15497, 5368], [15488, 5352]]), C.LAWN); paint(ccw([[15447, 5332], [15462, 5325], [15478, 5314], [15480, 5296], [15466, 5308]]), C.LAWN);
    // paving round the water, the service lane along the wall
    paint(ccw([[15512, 5390], [15531, 5402], [15592, 5318], [15570, 5300], [15548, 5288], [15528, 5300], [15530, 5345], [15524, 5378]]), C.KORDON);
    way([[15541, 5358], [15600, 5254], [15644, 5163]], 27, C.KORDON); way([[15546, 5419], [15600, 5336], [15660, 5263], [15702, 5200], [15716, 5176]], 6, C.KORDON);
    // the palm walk in red paving
    way(WALK, 5, C.TERRACE);
    // gardens beside the pool: lawn, paths
    paint(ccw([[15578, 5298], [15586, 5303], [15641, 5231], [15664, 5207], [15653, 5180], [15645, 5176]]), C.LAWN); way([[15590, 5294], [15606, 5274], [15615, 5256], [15632, 5236], [15640, 5214]], 2.4, C.KORDON); way([[15640, 5236], [15654, 5247]], 2.4, C.KORDON);
    paint(ccw([[15574, 5240], [15592, 5206], [15612, 5169], [15630, 5126], [15621, 5112], [15600, 5143], [15586, 5167], [15592, 5178], [15570, 5215]]), C.LAWN); way([[15611, 5167], [15606, 5150], [15598, 5146]], 2.2, C.KORDON);
    // the terrace under the round roofs, the garden below it, the floor of the amphitheatre
    paint(ccw([[15516, 5252], [15549, 5276], [15573, 5236], [15543, 5220]]), C.CONCRETE); paint(ccw([[15543, 5219], [15574, 5236], [15586, 5214], [15562, 5199]]), C.LAWN); paint(ccw([[15562, 5199], [15578, 5214], [15595, 5186], [15578, 5176]]), C.PLAZA);
    // round the aquapark, the diagonal path and lawns below it
    paint(ccw([[15636, 5153], [15653, 5165], [15692, 5135], [15676, 5118], [15656, 5103], [15643, 5108], [15641, 5130]]), C.TERRACE);
    paint(ccw([[15655, 5163], [15682, 5196], [15693, 5189], [15718, 5158], [15738, 5143], [15719, 5126], [15704, 5118], [15690, 5135]]), C.LAWN);
    way([[15653, 5162], [15668, 5152], [15692, 5136], [15699, 5127], [15706, 5119]], 3, C.TERRACE); ring(PARK, 0.8, C.STEPS);
    // the slide garden's red ground, the club terrace
    paint(ccw([[15636, 5186], [15668, 5211], [15681, 5196], [15650, 5166]]), C.BRICKS);
    paint(ccw([[15652, 5170], [15668, 5188], [15680, 5197], [15697, 5175], [15695, 5160], [15683, 5151], [15668, 5158]]), C.PLAZA);
    paint(ccw([[15715, 5158], [15728, 5163], [15744, 5137], [15736, 5134]]), C.SAND);
    // boards over the sand to the pier
    way([[15652, 5105], [15660, 5107], [15694, 5086]], 3.2, C.WOOD);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, heightAt, on, slide, coil, tower, footbridge, fountain, flags, playground, crowd, plain, palm, lounger, cabin, shade, car, coach, rail, rooms } = s;
    const g = heightAt(15515, 5335), H = 36.4;
    /** A flat roof on posts whose panels change between two tones along its length, from `a` to `b`. */
    const hall = (a: P, b: P, w: number, h: number, tones: [number, number], wall: number = Wall.GLASS) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), n = Math.max(1, Math.round(l / 9)), z = heightAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let k = 0; k < n; k++) { const m: P = [a[0] + u[0] * (k + 0.5) * (l / n), a[1] + u[1] * (k + 0.5) * (l / n)]; prism(rect(m, u, l / n + 0.02, w - 1.6), z - 1, z + h - 0.5, { wall, roof: Roof.PLAIN, wc: 0xe6e2d8, rc: tones[k % 2] }); prism(rect(m, u, l / n + 0.02, w), z + h - 0.5, z + h, plain(WHITE, tones[k % 2])); } };
    /** A lattice roof: white ribs both ways over a plan of four corners, `z` above the sea. */
    const lattice = (p: P[], z: number, gap: number, c = WHITE, posts = true) => { const [a, b, q, d] = p, at = (u: number, v: number): P => { const l = (m: P, n: P, t: number): P => [m[0] + (n[0] - m[0]) * t, m[1] + (n[1] - m[1]) * t]; return l(l(a, b, u), l(d, q, u), v); }, len = Math.hypot(b[0] - a[0], b[1] - a[1]), wid = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.round(len / gap), m = Math.round(wid / gap); for (let i = 0; i <= n; i++) for (const r of thick([at(i / n, 0), at(i / n, 1)], 0.45, false)) prism(r, z, z + 0.3, plain(c, c, { airy: true })); for (let j = 0; j <= m; j++) for (const r of thick([at(0, j / m), at(1, j / m)], 0.45, false)) prism(r, z, z + 0.3, plain(c, c, { airy: true })); if (posts) for (let i = 0; i <= n; i += 3) for (const v of [0, 1]) rod(at(i / n, v), heightAt(...at(i / n, v)), at(i / n, v), z, 0.22, WHITE); };

    // ---- the crescent: a glass body, white floor slabs and fins on the face to the pool, a glazed top storey
    const body = s.outline(163358490), out = (d: number): P[] => FACE.map((q, i): P => { const u = unit(FACE[Math.max(0, i - 1)], FACE[Math.min(FACE.length - 1, i + 1)]); return [q[0] + u[1] * d, q[1] - u[0] * d]; });
    prism(body, g - 2, g + H - 3.2, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x6f8fa2, rc: 0xd6d3ca });
    prism(body, g + H - 3.2, g + H, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: 0x93b4c6, rc: 0xd6d3ca, floor: 3.2 });
    for (let f = 0; f <= 10; f++) { const z = g + 4.2 + f * 3.22; for (const q of thick(out(0.55), 1.1, false)) prism(q, z - 0.18, z + 0.18, plain(WHITE, WHITE, { bright: true })); if (f < 9) for (const q of thick(out(1), 0.14, false)) prism(q, z + 0.55, z + 1.05, plain(0xa9c4d2, 0xc9dde6, { airy: true })); }
    walk(out(0.6), 3.5, 0.4, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dy, -dx], 1.1, 0.34, g + 4.2, g + H, plain(WHITE, WHITE, { bright: true })); });
    rooms(out(0.5), g + 4.23, 10, 3.22);
    for (const q of thick(out(0.8), 0.3, false)) prism(q, g + H, g + H + 1.1, plain(WHITE));
    for (const q of thick([...out(-15.6), FACE.at(-1)!], 0.6, false)) prism(q, g + H, g + H + 0.9, plain(WHITE));
    { const p = ccw([[15479.3, 5288.9], [15488.8, 5276.1], [15490.6, 5277.5], [15481.1, 5290.3]]); prism(p, g - 1, g + H + 1, plain(WHITE, WHITE)); for (let f = 0; f < 10; f++) box(15484, 5281.6, [0.6, -0.8], 3.2, 1, g + 4.6 + f * 3.2, g + 6.4 + f * 3.2, plain(0x9a5a48)); }
    { const p = ccw([[15508.3, 5396.6], [15495.2, 5387.4], [15496.6, 5385.6], [15509.6, 5394.8]]); prism(p, g - 1, g + H + 1, plain(WHITE, WHITE)); }
    // the roof: a frame of dark panels at its north end, cooling units, hatches, the lift heads
    lattice([[15505, 5355], [15519, 5357], [15508, 5390], [15499, 5384]], g + H + 2.4, 2.4, 0x8d8a84, false); for (const q of [[15505, 5357], [15519, 5358], [15511, 5383], [15500, 5383], [15515, 5370], [15503, 5370]] as P[]) rod(q, g + H, q, g + H + 2.4, 0.18, 0x8d8a84);
    for (const [x, y] of [[15501, 5391], [15506, 5394]] as P[]) { box(x, y, [0.8, 0.6], 4, 3.6, g + H, g + H + 2.6, plain(0xc3cacd, 0xd9dcdb)); turn(x, y, [[g + H + 2.6, 1.4], [g + H + 3.1, 1.3]], 0x7d8488); }
    for (const q of [[15517, 5342], [15516, 5329], [15514, 5320], [15509, 5309], [15503, 5300], [15495, 5291], [15520, 5350]] as P[]) box(...q, [0.7, 0.7], 2, 1.4, g + H, g + H + 0.8, plain(0xb9bec1, 0xd9dcdb));
    box(15505, 5313, [0.55, 0.83], 8, 4.5, g + H, g + H + 2.8, plain(0xc3c4c0, 0xb4b6b4));
    // the lift tower on the road side, white, with the hotel's name and its aerials
    { const p = ccw([[15497.6, 5332], [15509.6, 5332], [15509.6, 5343.5], [15497.6, 5343.5]]); prism(p, g - 1, g + 42, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: WHITE, rc: 0xe3ddd0 }); prism(offset(p, 0.5), g + 42, g + 42.6, plain(WHITE)); for (let f = 1; f < 11; f++) box(15506.5, 5331.8, [1, 0], 1.6, 0.3, g + f * 3.3, g + f * 3.3 + 1.9, plain(0x6f8fa2)); board(15502.6, 5331.6, g + 37.6, "CRYSTAL", 1, 0x1f4f9a, WHITE); for (const [x, y] of [[15501, 5340], [15504.5, 5339]] as P[]) { rod([x, y], g + 42, [x, y], g + 44.5, 0.14, 0xd9dcdb); turn(x, y, [[g + 44.2, 0.5], [g + 44.9, 1.1], [g + 45.8, 0.3]], WHITE); } }
    // ---- the entrance: its low hall with the name over the door, the canopy and the little white house beside it
    { const p = ccw([[15486.5, 5318], [15508.5, 5315], [15510.5, 5345], [15507, 5368], [15494, 5374]]); prism(p, g - 1.5, g + 6.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xeeebe3, rc: 0xc9c6be }); for (let k = 0; k < 12; k++) turn(15494 + (k % 3) * 4.6, 5323 + Math.floor(k / 3) * 11 + (k % 3), [[g + 6.4, 0.6], [g + 6.9, 0.5]], 0x7d8488); board(15496, 5315.6, g + 3.6, "CRYSTAL CENTRO", 1, 0x1f4f9a, WHITE); }
    block(ccw([[15480, 5322], [15486.5, 5321], [15488, 5331], [15481.5, 5332]]), 6, WHITE, 0xc9c6be, { wall: Wall.FLATS, floor: 3 }); canopy(ccw([[15482, 5334], [15487, 5333.5], [15488, 5342], [15483, 5342.5]]), 3.4, 0x8a3b34, {}, WHITE); canopy(ccw([[15481, 5346], [15491, 5345], [15493, 5366], [15485, 5368]]), 4.6, WHITE);
    { const o = arc([15464, 5347], 21, 215, 305, 9), i = arc([15464, 5347], 17.4, 215, 305, 9); for (let k = 0; k < 9; k++) canopy(ccw([o[k], o[k + 1], i[k + 1], i[k]]), 3.2, k % 2 ? 0xd9dcdb : 0xc3c8ca); }
    { const z = heightAt(15464, 5347); turn(15464, 5347, [[z, 5], [z + 0.45, 5]], 0xe9e2d4); turn(15464, 5347, [[z + 0.45, 4.3], [z + 0.55, 4.3]], 0x4fb3c8); fountain([15464, 5347], 2.6); for (let k = 0; k < 7; k++) palm([15464 + Math.cos(k * 0.9 + 0.3) * 7.2, 5347 + Math.sin(k * 0.9 + 0.3) * 7.2], 7.5, 610 + k, 2.2); }
    block(rect([15462.5, 5376.5], [0.55, 0.83], 9, 4.6), 3.4, WHITE, 0x6f8f62); box(15462.5, 5376.5, [0.55, 0.83], 7.6, 3.4, heightAt(15462, 5376) + 3.4, heightAt(15462, 5376) + 3.7, plain(0x6f8f62));
    flags([[15478, 5376], [15492, 5388]], 8, [0xf4f4f0, 0xc8372d, 0x2f5f9e, 0x3f8a4f]);
    for (const [x, y, c] of [[15449, 5375, 0xf4f4f2], [15469, 5366, 0x2c3036]] as [number, number, number][]) car(x, y, [0.75, 0.66], 620, c); coach(15441, 5366, [0.6, 0.8], 3, 0xf4f5f3);
    // ---- the white halls at the top of the pool and along the road wall; the pergola that crosses the water
    block(ccw([[15510, 5397], [15522, 5379], [15536, 5389], [15527, 5413]]), 7.4, WHITE, 0xbfc2bc, { wall: Wall.PIERS, floor: 7 }); block(ccw([[15527, 5413], [15536, 5389], [15553, 5401], [15540, 5421]]), 6, WHITE, 0xaeb2ab, { wall: Wall.GLASS });
    hall([15549, 5399], [15590, 5321], 10, 5.6, [0xbcc0b8, 0xb2b7ae], Wall.PIERS);
    { const p = ccw([[15599, 5309], [15644, 5249.5], [15659.5, 5261], [15615, 5320.5]]), z = block(p, 8.4, WHITE, 0xf4f2ec, { wall: Wall.PLAIN }); for (const q of thick([...p, p[0]], 0.5, false)) prism(q, z + 8.4, z + 9, plain(0x5b9ac2)); for (const q of thick([[15607, 5315], [15652, 5255.5]], 1.4, false)) prism(q, z + 8.4, z + 9.2, { roof: Roof.METAL, wc: GREY, rc: 0xd9dcdb }); }
    { const p = ccw([[15640, 5216], [15653, 5205], [15664, 5220], [15651, 5231]]); block(p, 4.6, WHITE, 0xf1efe8, { roof: Roof.METAL }); }
    for (const [a, b] of [[[15546.5, 5285.5], [15593, 5316]]] as [P, P][]) { const u = unit(a, b), z = heightAt(15568, 5300) + 5; lattice([a, b, [b[0] + u[1] * 8.5, b[1] - u[0] * 8.5], [a[0] + u[1] * 8.5, a[1] - u[0] * 8.5]], z, 2.1); }
    block(rect([15594.5, 5313], [0.84, 0.54], 9, 8), 5, WHITE, 0x8d8a84, { wall: Wall.GLASS });
    // ---- the pool: glass footbridges over it, the dark flat canopies beside it, the sunk end of the upper basin
    for (const [a, b] of [[[15550, 5319], [15567.5, 5329]], [[15586, 5245], [15605, 5255]], [[15607, 5201.5], [15625.5, 5211.5]]] as [P, P][]) footbridge(a, b, 3.2, 0.5, 0xd5e6e2, 0x9fcfc6);
    for (const [a, b, w] of [[[15535, 5347], [15550.5, 5320], 5.4], [[15551, 5315.5], [15560, 5299], 5.4], [[15553.5, 5355], [15579, 5322], 5.4], [[15562.5, 5290], [15585.5, 5245], 5.6], [[15589, 5238], [15607, 5205], 5.6], [[15610, 5198], [15633, 5154], 5.6], [[15635.5, 5146], [15641, 5136], 5], [[15645, 5129], [15651.5, 5118], 5]] as [P, P, number][]) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 8); for (let k = 0; k < n; k++) canopy(rect([a[0] + u[0] * (k + 0.5) * (l / n), a[1] + u[1] * (k + 0.5) * (l / n)], u, l / n - 0.3, w), 2.9, k % 2 ? 0x8b9096 : 0x969ba0, {}, 0x6d7378); for (let d = 1.5; d < l; d += 2.7) lounger([a[0] + u[0] * d, a[1] + u[1] * d], [-u[1], u[0]]); }
    for (const q of [[15530, 5360], [15527, 5352], [15528, 5367], [15545, 5378], [15549, 5371]] as P[]) shade(q, [0.6, -0.8], "round", WHITE, 640 + q[0]);
    // ---- the restaurant: its grid roof, the white wave of the terrace awning, the four round canvas roofs
    { const p = s.outline(311088756), z = block(p, 5.2, CREAM, 0xe9e5da, { wall: Wall.GLASS }); lattice([[15495.6, 5271], [15509, 5253.5], [15550, 5284], [15536.5, 5291.5]], z + 5.2, 6.2, 0xbfbcb2, false); for (const [x, y] of [[15512, 5273], [15518, 5268], [15515, 5277]] as P[]) box(x, y, [0.8, 0.6], 3, 2.2, z + 5.2, z + 6.2, plain(0x9aa0a4, 0xd9dcdb)); }
    { const top: P[] = [[15511, 5252], [15526, 5262], [15540, 5276], [15549, 5281]], wave: P[] = [[15554, 5276], [15548, 5271], [15546, 5266], [15539, 5266.5], [15533, 5262], [15530, 5256], [15524, 5252], [15517, 5248]]; canopy(ccw([...top, ...wave]), 4.2, WHITE); }
    for (const [q, r] of TENTS) { const z = heightAt(...q), p = arc(q, r, 0, 315, 8); prism(ccw(p), z + 4.4, z + 4.8, plain(0xf6f3ea, 0xf6f3ea, { airy: true })); turn(...q, [[z + 4.8, r * 0.97], [z + 6.2, r * 0.5], [z + 8, 0.2]], 0xf6f3ea); rod(q, z, q, z + 8.8, 0.18, 0xe9ebea); for (const w of p) rod(w, z, w, z + 4.6, 0.12, 0xe9ebea); for (let k = 0; k < 5; k++) table([q[0] + Math.cos(k * 1.26) * r * 0.62, q[1] + Math.sin(k * 1.26) * r * 0.62], 0xf4f1ea, k); }
    for (let k = 0; k < 12; k++) table([15561 + (k % 3) * 3.4 + Math.floor(k / 3) * 1.6, 5248 - Math.floor(k / 3) * 5 + (k % 3) * 1.8], 0xf4f1ea, 0.6);
    // ---- the garden with its wooden cottages, the amphitheatre with stepped seats at both ends
    for (const q of [[15558, 5222], [15569, 5216]] as P[]) cabin(q, [0.55, 0.83], 4, 0xa98563, false);
    { const u: P = [0.55, -0.83], n: P = [0.83, 0.55], m: P = [15578.5, 5195], z = heightAt(...m), at = (a: number, b: number): P => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b];
      for (let k = 0; k < 4; k++) for (const e of [-1, 1]) { const a = e * (9 + k * 1.7); prism(rect(at(a, 0), n, 17, 1.7), z - 0.4, z + 0.4 + k * 0.5, plain(0xbfae92, k % 2 ? 0xcbbb9e : 0xf4efe2)); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) box(...at(-6.5 + i * 2.6, -7.2 + j * 2.4), n, 0.9, 0.8, z, z + 0.8, plain(0x7a5a44, 0x96735a)); }
    block(ccw([[15550, 5191], [15564, 5170], [15576.5, 5178], [15562.5, 5199]]), 6, 0xe3ded2, 0x97a08f, { wall: Wall.PLAIN, roof: Roof.PLAIN });
    // ---- the long halls down the west wall, striped white and grey, with their two half-round canvas roofs
    hall([15515, 5250], [15555, 5195], 13.5, 5.2, [0xf4f0e4, 0xc9ccd0]);
    hall([15569, 5175], [15625.5, 5095], 14, 5.2, [0xc9ccd0, 0xf4f0e4]);
    for (const [q, r, from] of [[[15597, 5146], 13, -125], [[15616, 5122], 8.5, -125]] as [P, number, number][]) { const z = heightAt(...q), p = arc(q, r, from, from + 180, 8); prism(ccw([...p, q]), z + 4.6, z + 5.1, plain(0xf6f3ea, 0xf6f3ea, { airy: true })); for (let k = 0; k < 8; k++) { rod(p[k], z + 5.1, q, z + 8, 0.14, 0xd9d5ca); rod(p[k], z, p[k], z + 4.8, 0.12, 0xe9ebea); } turn(...q, [[z + 5.1, 2.4], [z + 8.4, 0.2]], 0xf6f3ea); for (let k = 0; k < 6; k++) table([q[0] + Math.cos(((from + 20 + k * 28) * Math.PI) / 180) * r * 0.65, q[1] + Math.sin(((from + 20 + k * 28) * Math.PI) / 180) * r * 0.65], 0xf4f1ea, k); }
    canopy(ccw([[15581, 5169], [15587, 5173], [15595, 5159], [15589, 5156]]), 3.4, WHITE);
    { const p = ccw([[15590, 5169], [15596.5, 5173], [15599, 5168], [15593, 5165]]); block(p, 3, 0xc9b79a, 0x8d9a7a, { roof: Roof.HIP, slope: 0.4 }); }
    { const q: P = [15636, 5114]; block(rect(q, [0.84, 0.54], 4, 3), 2.8, WHITE, 0xb05560); }
    // ---- the beach restaurant under its white ribbed roof, its awnings
    { const p = ccw([[15626, 5096.5], [15645, 5108.5], [15652.5, 5097], [15633.5, 5085]]), z = block(p, 4.6, WHITE, 0xaeb8ac, { wall: Wall.GLASS }); lattice([[15630.5, 5095.5], [15644, 5104], [15649, 5096], [15635.5, 5087.5]], z + 4.7, 1.8, 0xf4f4f0, false); board(15637, 5084.5, z + 1.6, "MEDITERRANEAN", 1.4, 0x1f4f9a, WHITE); }
    canopy(ccw([[15653.5, 5098], [15657, 5100], [15649, 5111], [15646, 5109]]), 3, 0xe6dfcd); canopy(ccw([[15625, 5098], [15644, 5110], [15642, 5113], [15623, 5101]]), 3, 0xe6dfcd);
    // ---- the racing slides: a green tower under three pointed roofs, straight lanes to the pool and two winding chutes
    { const q: P = [15677, 5209], z = heightAt(...q); tower(q, [0.82, 0.57], 7, 12, 0, 0x4f9a5a); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e * 3.2, q[1] + f * 3.2], z, [q[0] + e * 3.2, q[1] + f * 3.2], z + 14, 0.22, 0x3f9a4f);
      for (const [dx, dy, c, h] of [[-2.6, -1, 0x2f5fbe, 18], [0, 0.8, 0xf0c33c, 20], [2.6, 2.2, 0x2f5fbe, 18]] as [number, number, number, number][]) { turn(q[0] + dx, q[1] + dy, [[z + 14, 2.1], [z + 16, 1.2], [z + h + 1, 0.12]], c); rod([q[0] + dx, q[1] + dy], z + h + 1, [q[0] + dx, q[1] + dy], z + h + 3, 0.08, 0xc8372d); }
      for (const [k, c] of [0xd9482f, 0x2f5fbe, 0xf4f4f0, 0x8fd0b8].entries()) { const o = (k - 1.5) * 1.9, a: P = [15673 - 0.58 * o, 5206.5 + 0.81 * o], b: P = [15641 - 0.58 * o, 5183.5 + 0.81 * o], at = (t: number, h: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h]; slide([at(0, 11), at(0.22, 8), at(0.38, 7.4), at(0.6, 4.4), at(0.74, 3.8), at(0.92, 1), at(1.08, 0.3)], c, 1.5); }
      slide([[15673, 5210, 11.5], ...coil([15664.5, 5209.5], 3, 40, 0.95, 11, 9.4), [15662, 5204.5, 8.8], [15657, 5204, 8], [15654.5, 5198.5, 7], [15649, 5197, 6], [15645, 5192.5, 5], ...coil([15638.5, 5190.5], 3.4, 20, 1.2, 4.4, 1.2), [15639, 5183, 0.6]], 0xf0c33c, 1.6);
      slide([[15678, 5204, 11.5], ...coil([15675, 5195.5], 3.4, 60, -1.1, 10.4, 8.4), [15668, 5192, 7.6], [15665, 5188, 7], ...coil([15661, 5184.5], 3.4, 40, -1.1, 6.4, 4.4), [15654.5, 5181, 3.6], ...coil([15649.5, 5175.5], 3.4, 40, -1.1, 3, 1), [15643, 5171, 0.5]], 0xe9862f, 1.8);
      for (let k = 0; k < 10; k++) { const p: P = [15645 + k * 3, 5184 + k * 2.1]; turn(...p, [[heightAt(...p), 0.6], [heightAt(...p) + 1.1, 0.7], [heightAt(...p) + 1.6, 0.1]], 0xc8372d); } }
    { const p = ccw([[15676, 5194], [15686, 5180.5], [15695, 5187], [15685, 5201]]); block(p, 3.6, 0x8a8478, 0x5d6660, { roof: Roof.PLAIN }); }
    // ---- the club terrace: tables, its pointed white tents, the gate with its blue pillars, the screen
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q: P = [15660 + i * 4.6 + j * 2.4, 5171 - i * 3.6 + j * 4.2]; if ((i * 3 + j) % 7 !== 2 && !(i > 3 && j > 1)) table(q, j % 2 ? 0xf4f1ea : 0x5f6468, 0.66 + i, 0x44484c); }
    for (const [x, y, w] of [[15694, 5175, 7.6], [15696, 5154.5, 4], [15662, 5166, 3]] as [number, number, number][]) { canopy(rect([x, y], [0.6, -0.8], w, w), 3.2, WHITE, { roof: Roof.TENT, slope: 0.55 }); }
    block(rect([15686.5, 5180.5], [0.6, -0.8], 7, 6), 3.2, 0x5b6167, 0x4b5258); block(rect([15668, 5159], [0.8, 0.6], 6, 4), 3, WHITE, 0x8d8a84);
    { const z = heightAt(15651, 5164); for (const x of [15648.5, 15654]) { box(x, 5164 + (x - 15651) * -0.55, [0.88, -0.48], 1.3, 0.7, z, z + 4.6, plain(WHITE)); box(x, 5163.6 + (x - 15651) * -0.55, [0.88, -0.48], 0.5, 0.2, z + 0.3, z + 4, plain(0x1f2f5f)); } box(15651.2, 5163.9, [0.88, -0.48], 7.6, 1.4, z + 4.6, z + 5.4, plain(WHITE)); board(15651, 5163, z + 5.4, "DEEPBLUE", 0.8, 0x1f2f5f, WHITE); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) shade([15689 + j * 4.6 + i * 3.2, 5152 - j * 1.2 - i * 4.4], SEAWARD, "round", WHITE, 660 + i * 4 + j);
    for (const q of [[15702.5, 5137], [15707, 5141.5], [15712, 5145], [15717, 5148.5]] as P[]) shade(q, SEAWARD, "cabana", WHITE, 670);
    // ---- the green aquapark: towers with palm crowns, a tipping bucket, coiling chutes in green, yellow and orange
    { const GREEN = 0x4fae4a, YELLOW = 0xf0cf3c, ORANGE = 0xe9962f, z = heightAt(15660, 5132);
      const crown = (q: P, h: number) => { rod(q, z, q, z + h, 0.22, 0x3f8a42); for (let k = 0; k < 6; k++) rod(q, z + h, [q[0] + Math.cos(k * 1.047) * 2.2, q[1] + Math.sin(k * 1.047) * 2.2], z + h - 0.7, 0.24, 0x2f9a48); };
      for (const [x, y, w, h] of [[15657, 5134, 4.6, 7], [15664, 5137, 4, 8.4], [15663.5, 5128, 4, 5.6], [15654.5, 5141.5, 3.2, 4.6], [15671, 5133.5, 3, 4]] as [number, number, number, number][]) { turn(x, y, [[z + h - 0.4, w * 0.62], [z + h, w * 0.62]], 0x8a8f86); tower([x, y], [0.84, 0.54], w * 0.62, h, 0, 0x6fb85a); for (const e of [-1, 1]) crown([x + e * w * 0.42, y - e * w * 0.3], h + 3.2); }
      turn(15664, 5137, [[z + 11, 0.5], [z + 13, 1.3]], YELLOW); turn(15664, 5137, [[z + 13, 1.3], [z + 13.2, 1.3]], 0x2f6fae); footbridge([15657, 5134], [15664, 5137], 1.6, 0.2, 0xe9e2d4, GREEN);
      slide([[15657, 5136, 7], ...coil([15651.5, 5146], 3.6, -60, 1.3, 5.4, 1), [15648, 5141, 0.3]], GREEN, 1.3);
      slide([[15655, 5134, 7], ...coil([15650, 5136], 3, 0, 1.2, 4.8, 1.4), ...coil([15654, 5119], 3.6, 90, 1.1, 1.3, 0.5)], YELLOW, 1.3);
      slide([[15664, 5139, 8], ...coil([15667, 5145], 3, 250, 1.4, 6, 1), [15671, 5141.5, 0.3]], GREEN, 1.3, true);
      slide([[15666, 5137, 8], [15672, 5140, 6], ...coil([15678, 5134], 3.6, 100, -1.3, 4.6, 0.8), [15674, 5129, 0.3]], YELLOW, 1.4);
      slide([[15663, 5126, 5.4], ...coil([15668.5, 5123], 3.2, 150, 1.2, 4, 0.6), [15664, 5119, 0.3]], GREEN, 1.3);
      slide([[15662, 5128, 5.4], ...coil([15658, 5122], 2.8, 60, -1.1, 3.6, 0.5)], ORANGE, 1.2);
      slide([[15658, 5132, 5], ...coil([15663, 5122], 2.4, 110, 1, 3, 0.8), [15659, 5115, 0.3]], YELLOW, 1.1);
      slide([[15671, 5132, 4], [15676, 5130, 2], [15680, 5132, 0.3]], ORANGE, 2); slide([[15655, 5143, 4.6], [15660, 5149, 2], [15662, 5152, 0.3]], YELLOW, 2.4);
      for (const q of [[15648, 5131], [15674, 5136]] as P[]) { rod(q, z, q, z + 1.8, 0.16, WHITE); turn(...q, [[z + 1.8, 1.4], [z + 2.4, 0.2]], 0xd9482f); } }
    for (const q of [[15689, 5137.5], [15687, 5139.5], [15650, 5104.5], [15657, 5105], [15675, 5121], [15678, 5124]] as P[]) shade(q, SEAWARD, "round", WHITE, 680 + q[0]);
    // ---- the gardens beside the pool: the children's playground, straw-roofed huts under the trees, a pair of swings
    playground([15628, 5238], 4, 690); playground([15601, 5268], 4, 691);
    for (const q of [[15586.5, 5290], [15590, 5283.5], [15607.5, 5270], [15610.5, 5263.5], [15613.5, 5257], [15616.5, 5249], [15619.5, 5242], [15622.5, 5236]] as P[]) cabin(q, [0.46, -0.888], 3.4, 0x9a7a58);
    for (const q of [[15649, 5237], [15655, 5229], [15661, 5222]] as P[]) { const z = heightAt(...q); for (const e of [-1.2, 1.2]) rod([q[0] + e, q[1]], z, [q[0] + e, q[1]], z + 2.2, 0.1, 0x3a4350); rod([q[0] - 1.3, q[1]], z + 2.2, [q[0] + 1.3, q[1]], z + 2.2, 0.1, 0x3a4350); }
    // ---- the beach: canvas roofs with loungers under them, white cabanas at the west end, loungers by the water, the lifeguard's seat
    for (const q of PAVILIONS) { canopy(rect(q, SHORE, 5.6, 5.8), 2.7, 0xe6dcc6, {}, 0x8d8a84); for (const e of [-1.7, 0, 1.7]) lounger([q[0] + SHORE[0] * e + SEAWARD[0] * 2.5, q[1] + SHORE[1] * e + SEAWARD[1] * 2.5], SEAWARD, 0x58a8b0); }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) shade([15629.5 + j * 6 + i * 3.4, 5071.5 + j * 3.9 - i * 5.4], SEAWARD, "cabana", WHITE, 700 + i * 3 + j);
    for (let k = 0; k < 16; k++) if (k % 5 !== 3) for (const e of [0, 1.1]) lounger([15668 + k * 4.4 + e, 5083 + k * 2.83 + e * 0.6], SEAWARD);
    { const q: P = [15701, 5095], z = heightAt(...q); for (const e of [-0.8, 0.8]) rod([q[0] + e, q[1]], z, [q[0], q[1]], z + 2.6, 0.1, 0x8a5a3c); box(...q, SHORE, 1.6, 1.6, z + 2.6, z + 2.9, plain(0xc8372d)); box(...q, SHORE, 1.9, 1.9, z + 4, z + 4.2, plain(0xc8372d)); for (const e of [-0.7, 0.7]) rod([q[0] + e, q[1]], z + 2.9, [q[0] + e, q[1]], z + 4, 0.08, WHITE); }
    for (const [a, b] of [[[15717, 5154], [15722, 5158]]] as [P, P][]) for (const q of [a, b]) rod(q, heightAt(...q), q, heightAt(...q) + 2.4, 0.1, WHITE);
    rail([[15743, 5138], [15729, 5161]], 0xd9d4ca, 0.06);
    // ---- the pier: its green runner, the bar under a white roof, parasols and blue loungers round the deck, the flags
    for (const q of thick([[15694.5, 5086.3], [15725.5, 5043.5]], 1.4, false)) prism(q, 0.9, 1, plain(0x3f9a68, 0x3f9a68));
    { const u: P = [0.81, 0.59], m: P = [15730, 5041], at = (a: number, b: number): P => [m[0] + u[0] * a - u[1] * b, m[1] + u[1] * a + u[0] * b];
      prism(rect(m, u, 7, 6), 0.9, 2, plain(0xd9cdb8, 0xc6a075)); for (const e of [-3.2, 3.2]) for (const f of [-2.7, 2.7]) rod(at(e, f), 0.9, at(e, f), 3.8, 0.12, WHITE); prism(rect(m, u, 7.6, 6.6), 3.8, 4.2, { roof: Roof.METAL, wc: WHITE, rc: 0xf4f4f0 });
      for (const [a, b] of [[-8.4, -6], [-8.4, -1.8], [-8.4, 2.4], [-8.4, 6.4], [-3.6, -6.8], [0.8, -6.8], [5.2, -6.8], [8.4, -4], [8.4, 0.2], [8.4, 4.6], [4.6, 7], [-4.6, 7]] as P[]) { const q = at(a * 0.95, b * 0.95); rod(q, 0.9, q, 3, 0.08, 0xe9e2d4); turn(...q, [[3, 1.4], [3.2, 1.35], [3.7, 0.1]], WHITE); const inward: P = [-u[1], u[0]]; lounger([q[0] + u[0] * 1.4, q[1] + u[1] * 1.4], inward, 0x3f8fc0); }
      const f = at(-8.6, -7.4); rod(f, 0.9, f, 9, 0.12, 0xd9dcdb); box(f[0] + 1.1, f[1], [1, 0], 2.1, 0.1, 7.6, 9, plain(0xc8372d, 0xc8372d, { airy: true })); }
    crowd(ccw([[15530, 5380], [15548, 5388], [15566, 5352], [15556, 5345], [15540, 5372]]), 12, 71); crowd(ccw([[15640, 5152], [15652, 5162], [15662, 5156], [15648, 5145]]), 14, 72); crowd(ccw([[15650, 5078], [15728, 5128], [15733, 5121], [15655, 5071]]), 26, 73); crowd(PLATFORM, 9, 74); crowd(ccw([[15584, 5240], [15604, 5204], [15612, 5208], [15592, 5244]]), 8, 75);
  },
};
