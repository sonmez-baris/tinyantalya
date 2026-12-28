// What lies between Crystal Centro and Baia Lara from the road to the sea: a workshop yard with its nursery, the two bazaars round a square of
// palms, a five-a-side pitch and pine groves by the creek, the Park Aqua water park under its towers with painted turrets, dune woods and the
// public beach. Layout from satellite images of 2026; looks from web photographs of the water park and the bazaars.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f3ec, STONE = 0xc2ab8a, STEEL = 0x8d979c, ALONG: P = [0.87, 0.5];
// ---- the water park's grounds and water
const PARK: P[] = [[15571, 5424], [15590, 5398], [15610, 5372], [15628, 5348], [15640, 5334], [15660, 5352], [15700, 5374], [15709, 5386], [15693, 5412], [15675, 5434], [15656, 5462], [15645, 5476], [15625, 5466], [15600, 5449], [15584, 5434]];
const KIDNEY: P[] = [[15624.7, 5405.6], [15630, 5404.7], [15632.7, 5401.3], [15632, 5396.7], [15628.7, 5392.7], [15626, 5389.4], [15627, 5386], [15629.2, 5381.5], [15627.6, 5376], [15630.5, 5372], [15628, 5367.6], [15624, 5367.3], [15620.8, 5370], [15620.5, 5375], [15618.2, 5379.5], [15617.2, 5384.5], [15618.4, 5390], [15617.8, 5395], [15619, 5399.5]];
const KIDS = curve([[15646, 5411], [15648.5, 5415], [15653, 5415], [15657, 5412], [15654, 5409], [15653, 5405], [15649, 5404.5], [15647, 5408]], 4);
const LANDING: P[] = [[15645.5, 5386], [15652, 5386], [15652, 5389], [15655, 5389], [15655, 5395], [15652, 5395], [15652, 5398.5], [15645.5, 5398.5]];
const CATCH: P[] = [[15653, 5353.5], [15656.5, 5352], [15661, 5355], [15664, 5359], [15662, 5362], [15657, 5359.5], [15654, 5360], [15652, 5356.5]];
// ---- lanes and ditch
const SIDE: P[] = [[15459, 5567], [15464, 5558], [15490, 5517], [15500, 5501], [15521, 5473], [15538, 5444], [15570, 5402], [15624, 5327]], BEACHWAY: P[] = [[15624, 5327], [15710, 5209], [15722, 5193]];
const CREEK: P[] = [[15595, 5667], [15648, 5722], [15699, 5775], [15708, 5783]];
/** Open grass: the strip between the road and the creek, and the upper part of the field beyond it. */
const GLADES: P[][] = [[[15562, 5657], [15590, 5662], [15696, 5777], [15694, 5797], [15646, 5747]], [[15655, 5712], [15698, 5766], [15724, 5744], [15696, 5718], [15672, 5704]]];

export const grove: Resort = {
  name: "grove", zone: ZONES.grove,
  pools: [{ p: KIDNEY }, { p: KIDS, c: C.AZURE }, { p: arc([15667.5, 5424], 3, 0, 340, 14), c: C.AZURE }, { p: LANDING }, { p: CATCH, c: C.AZURE }],
  courts: [{ kind: "football", at: [15644.5, 5646.7], u: [0.74, 0.673], l: 39, w: 24, fence: 5 }],
  lots: [{ l: [[15469.5, 5534], [15487, 5512]], full: 0.9 }],
  edges: [
    { l: [...PARK, PARK[0]], kind: "fence", h: 2.2, c: 0x2f5a4a },
    { l: [[15468, 5545], [15491, 5509], [15517, 5464]], kind: "wall", h: 1.6, c: 0xd9d3c6 }, { l: [[15517, 5446], [15472, 5411], [15447, 5389]], kind: "wall", h: 1.4, c: 0xd9d3c6 },
    { l: [[15391, 5437], [15404, 5474], [15424, 5515], [15442, 5551]], kind: "fence", h: 1.8 },
    { l: CREEK.map(([x, y]): P => [x - 2.8, y + 2.7]), kind: "wall", h: 0.9, c: 0xb9b0a2 }, { l: CREEK.map(([x, y]): P => [x + 2.8, y - 2.7]), kind: "wall", h: 0.9, c: 0xb9b0a2 },
    { l: [[15537, 5469], [15553, 5482]], kind: "hedge", h: 1.4, w: 2.4 }, { l: [[15600, 5430], [15614, 5443]], kind: "hedge", h: 0.9 }, { l: [[15606, 5424], [15619, 5436]], kind: "hedge", h: 0.9 },
  ],
  fields: [{ p: [[15742, 5130], [15788, 5156], [15794, 5146], [15748, 5120]], u: ALONG, dx: 3, dy: 5, kind: "bare", full: 0.45 }],
  palmRows: [[[15522.5, 5531.5], [15546, 5556]], [[15497, 5538], [15517, 5560]], [[15728, 5184], [15794, 5222]]],
  palms: [
    [15598, 5414], [15606, 5408], [15612, 5414], [15600, 5397], [15608, 5390], [15640, 5418], [15644, 5428], [15662, 5416], [15676, 5411], [15662, 5366], [15672, 5365], [15684, 5367], [15695, 5371], [15650, 5367], [15646, 5377], [15667, 5434], [15659, 5445], [15637, 5362],
  ],
  tree: (x, y, r, k) => {
    if (Math.hypot(x - 15578, y - 5410) < 11) return null;   // the water park's gate, its name seen
    // open lawns and young palms inside the water park, a belt of trees round it
    if (y > 5352 && y < 5432 && x > 15592 && x < 15698) return k < 0.3 ? "palm" : null;
    if (y > 5332 && y < 5478 && x > 15571) return k < 0.45 ? "palm" : k < 0.8 ? "leaf" : null;
    if (y < 5350) return k < 0.45 ? "pine" : k < 0.65 ? "leaf" : null;   // open dune wood
    if (GLADES.some(g => inside(g, x, y))) return k < 0.14 ? "pine" : null;
    return x < 15530 && y < 5548 && k < 0.15 ? "cypress" : k < 0.6 ? "pine" : "leaf";
  },

  ground({ paint, way }) {
    // ---- the workshop's ground: weeds, the dusty yard, pale hard standing, nursery beds in rows, the stone merchant's yard
    paint([[15388, 5439], [15405, 5474], [15440, 5550], [15464, 5546], [15519, 5448], [15500, 5436], [15463, 5410], [15456, 5398], [15426, 5376], [15412, 5381], [15398, 5402], [15393, 5430]], C.GRASS);
    paint([[15388, 5437], [15394, 5463], [15405, 5478], [15421, 5490], [15440, 5488], [15456, 5474], [15468, 5463], [15460, 5450], [15447, 5446], [15436, 5454], [15420, 5458], [15413, 5450], [15418, 5432], [15404, 5426], [15393, 5430]], C.DUNE);
    paint([[15399, 5402], [15413, 5382], [15425, 5379], [15416, 5394], [15405, 5410], [15397, 5408]], C.CONCRETE); paint([[15449, 5416], [15456, 5408], [15474, 5430], [15468, 5446], [15449, 5438]], C.SOIL);
    for (let k = 0; k < 7; k++) { way([[15456 + k * 1.7, 5450 - k * 0.1 + k * 1.1], [15470 + k * 1.7, 5459 + k * 1.1]], 1.2, C.BEDS); way([[15450 + k * 2.7, 5434 - k * 1.2], [15459 + k * 2.7, 5420 - k * 1.2]], 1.3, C.BEDS); }
    paint([[15481, 5447], [15502, 5458], [15511, 5446], [15491, 5436]], C.PLAZA);
    way([[15448, 5466], [15459, 5450], [15465, 5434], [15476, 5427]], 3.2, C.SOIL);
    // ---- the lanes: the street from the roundabout down past the water park, the lane behind Crystal, the dirt tracks
    way(SIDE, 11.5, C.TARMAC); way(SIDE.slice(0, 6).map(([x, y]): P => [x + 7, y + 4.6]), 2.4, C.KORDON); way(BEACHWAY, 9.5, C.CONCRETE);
    way([[15538, 5444], [15478, 5398], [15442, 5371]], 10, C.TARMAC); way([[15417, 5375], [15380, 5426]], 5.5, C.TARMAC); way([[15475, 5397], [15473, 5366]], 5, C.TARMAC);
    paint([[15540, 5448], [15552, 5472], [15578, 5492], [15600, 5500], [15590, 5520], [15573, 5539], [15577, 5546], [15628, 5495], [15632, 5484], [15625, 5466], [15600, 5449], [15578, 5436], [15560, 5432]], C.MAQUIS);
    way([[15541, 5449], [15567, 5437], [15581, 5444], [15600, 5466], [15614, 5488], [15604, 5507], [15588, 5524], [15577, 5541]], 4, C.SOIL); way([[15553, 5471], [15573, 5488], [15597, 5512]], 3.4, C.SOIL);
    paint([[15536, 5468], [15540, 5464], [15556, 5479], [15552, 5483]], C.BEDS);
    // ---- the square between the bazaars, its three coloured walks to the mall's doors, the yard behind
    paint([[15495, 5537], [15520, 5572], [15546, 5573], [15561, 5556], [15560, 5550], [15527, 5516], [15517, 5505], [15504, 5520]], C.KORDON);
    for (const [e, c] of [[-1.5, C.COBALT], [0, C.ROSE], [1.5, C.OCHRE]]) way([[15520 + e, 5560 + e], [15541 + e, 5533 + e]], 1.3, c);
    paint([[15534, 5481], [15548, 5492], [15586, 5528], [15578, 5551], [15593, 5563], [15600, 5557], [15592, 5534], [15583, 5510], [15558, 5477], [15545, 5470]], C.CONCRETE);
    way([[15507, 5605], [15530, 5587], [15544, 5576], [15565, 5560], [15576, 5558], [15588, 5564], [15628, 5601]], 8, C.TARMAC);
    // ---- the road strip: pavement, side streets, the creek in its concrete bed, the pitch's sandy lot, the builders' yard
    way([[15512, 5608], [15563, 5661], [15646, 5748], [15694, 5799]], 2.8, C.PAVERS);
    way([[15565, 5674], [15570, 5669], [15630, 5602]], 8, C.TARMAC); way([[15630, 5603], [15681, 5651], [15712, 5672], [15773, 5711]], 7.5, C.TARMAC);
    way([[15706, 5787], [15716, 5775], [15772, 5712]], 9, C.TARMAC); way([[15772, 5710], [15758, 5671], [15745, 5657]], 6, C.TARMAC);
    way(CREEK, 8, C.CONCRETE); way(CREEK, 5.6, C.REEDS); way(CREEK, 2, C.POND);
    paint([[15607, 5641], [15627, 5668], [15645, 5679], [15658, 5668], [15650, 5668], [15622, 5642], [15639, 5625], [15630, 5617]], C.DUNE);
    paint([[15689, 5651], [15712, 5667], [15737, 5662], [15741, 5655], [15718, 5636], [15701, 5634]], C.CONCRETE);
    way([[15542, 5642], [15552, 5612], [15575, 5592], [15606, 5600]], 2.2, C.CONCRETE);
    // ---- the water park: lawns, pale aprons round the water, garden paths
    paint(PARK, C.LAWN);
    paint([[15613, 5410], [15622, 5412], [15633, 5409], [15647, 5403], [15648, 5383], [15641, 5368], [15634, 5362], [15622, 5363], [15615, 5370], [15611, 5386], [15611, 5400]], C.KORDON);
    paint([[15629, 5380], [15645, 5379], [15646, 5402], [15632, 5406]], C.PAVE); paint(arc([15651.5, 5410], 10, 0, 350, 28), C.KORDON); paint(arc([15667.5, 5424], 5.5, 0, 350, 20), C.KORDON); paint(arc([15657.5, 5356.5], 9, 0, 350, 24), C.KORDON);
    for (const l of [[[15573, 5421], [15590, 5424], [15600, 5421], [15613, 5418], [15622, 5412]], [[15600, 5421], [15599, 5437]], [[15613, 5418], [15632, 5429], [15640, 5432]], [[15640, 5432], [15646, 5420], [15650, 5418]], [[15626, 5363], [15641, 5354], [15650, 5357]], [[15647, 5378], [15657, 5368], [15668, 5368], [15690, 5378]], [[15657, 5400], [15670, 5408], [15687, 5405]]] as P[][]) way(l, 2.6, C.KORDON);
    paint([[15597, 5428], [15605, 5420], [15622, 5433], [15614, 5442]], C.BEDS); paint(curve([[15662, 5440], [15670, 5432], [15668, 5422], [15660, 5434]], 4), C.SOIL);
    // ---- dune woods down to the sea, their tracks, the public beach and the hard sand where people park
    paint([[15639, 5332], [15650, 5341], [15662, 5353], [15700, 5373], [15712, 5374], [15764, 5300], [15817, 5234], [15800, 5232], [15775, 5238], [15740, 5228], [15716, 5215], [15700, 5236], [15660, 5300]], C.DUNE);
    paint(curve([[15696, 5232], [15712, 5252], [15738, 5256], [15746, 5238], [15724, 5226]], 4), C.SAND);
    way([[15710, 5372], [15752, 5320], [15766, 5294], [15772, 5266], [15766, 5240]], 6, C.SAND); way([[15752, 5320], [15746, 5292], [15752, 5262], [15744, 5244]], 3.4, C.SAND); way([[15668, 5300], [15690, 5268], [15708, 5256]], 3, C.SAND);
    paint([[15704, 5207], [15718, 5218], [15740, 5229], [15776, 5239], [15802, 5236], [15819, 5233], [15846, 5200], [15929, 5090], [15880, 5061], [15810, 5036], [15732, 5172]], C.SAND);
    paint([[15728, 5196], [15736, 5213], [15771, 5235], [15800, 5241], [15808, 5232], [15745, 5192]], C.DUNE);
    way([[15725, 5181], [15797, 5223]], 2.6, C.BOARDS); paint([[15757, 5190], [15769, 5203], [15778, 5197], [15766, 5186]], C.LAWN);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, boulder, heightAt, on, slide, coil, plant, solar, playground, plain, coach, lorry, car, person, shade, cabin, palm, bush, clear, outline } = s;
    const metal = (p: P[], h: number, rc: number, wc = 0xeeeae0, wall: number = Wall.PLAIN) => block(ccw(p), h, wc, rc, { wall, roof: Roof.METAL });
    // ---- the workshops: sheds under tin, the red-edged store, the yard hut, the office trailer, stacked stone and scrap
    metal([[15416, 5443.6], [15427, 5452.3], [15440.6, 5434], [15429.5, 5427]], 4.6, 0xb9bcba);
    metal([[15427, 5423.7], [15441.4, 5432.5], [15450, 5420], [15436.7, 5412]], 4.8, 0xaebabf);
    { const c = metal([[15405.7, 5410], [15426, 5420.5], [15435, 5407], [15416.8, 5393.6]], 6, 0xf2f0ea), d = metal([[15416.8, 5393.6], [15452.5, 5417.4], [15462, 5402], [15425.5, 5377.7]], 6, 0xefede6); for (let k = 0; k < 6; k++) box(15428 + k * 5.2, 5392 + k * 3.45, [0.83, 0.56], 2.4, 0.9, d + 6, d + 7, plain(0xc3cacd)); box(15420, 5408, [0.83, 0.56], 3, 2, c + 6, c + 7, plain(0xd9dcdb)); }
    block(ccw([[15394, 5413], [15414, 5427], [15418, 5424], [15397.5, 5409]]), 3, 0x9a3b32, 0xd9d4ca);
    metal([[15482, 5430], [15491, 5436], [15494, 5431], [15485, 5426]], 3, 0xf4f1ea);
    block(ccw([[15445, 5513], [15455, 5522.5], [15459, 5518], [15449.5, 5509]]), 3, 0xf4f1ea, 0xe9ebea, { roof: Roof.HIP, slope: 0.25 });
    for (let k = 0; k < 46; k++) { const t = (k % 8) / 8 + hash(k, 3101) * 0.05, v = Math.floor(k / 8) / 6, x = 15483 + t * 20 + v * 8, y = 5446 + t * 10 - v * 9, z = heightAt(x, y); box(x, y, [0.88, 0.47], 1.5, 1.1, z, z + 0.3 + hash(k, 3102), plain(0xc9c2b4, [0xd9d3c6, 0xbfb6a6, 0xe6e0d2, 0xa89a86][k % 4])); }
    for (let k = 0; k < 34; k++) { const x = 15414 + hash(k, 3103) * 24, y = 5462 + hash(k, 3104) * 22, z = heightAt(x, y), a = hash(k, 3105) * 3; if (clear(x, y, 1)) box(x, y, [Math.cos(a), Math.sin(a)], 0.6 + hash(k, 3106) * 2.6, 0.5 + hash(k, 3107), z, z + 0.3 + hash(k, 3108) * 0.8, plain(0x6d6a66, [0xa8542f, 0x8d979c, 0xc9c2b4, 0x2f5f9e, 0x7a5a3c][k % 5])); }
    for (let k = 0; k < 60; k++) { const row = k % 6, t = (Math.floor(k / 6) + 0.5) / 10, x = k < 30 ? 15456 + row * 2.2 + t * 14 : 15451 + row * 3.4 + t * 9, y = k < 30 ? 5451.5 + row * 1.4 + t * 9 : 5433 - row * 1.5 - t * 14; bush(x, y, 0.55 + hash(k, 3109) * 0.4, 3110 + k); }
    for (let k = 0; k < 4; k++) slats(ccw(rect([15455 + k * 4.4, 5427 - k * 2], [0.55, -0.83], 13, 2.6)), 2.4, 0x4f5a52, 1.6);
    for (const [x, y, a, b] of [[15383, 5438, 0.5, -0.87], [15397, 5451, 0.55, -0.83], [15391, 5470, 0.8, 0.6], [15480, 5396, 0.8, 0.6]] as const) car(x, y, [a, b], x);
    for (const [x, y, n] of [[15386, 5432, 0], [15387.6, 5429.3, 1], [15390, 5431, 2], [15392.5, 5432.5, 3], [15395, 5434, 4], [15389.6, 5426.4, 5], [15392, 5427.8, 6], [15398, 5436, 7], [15501, 5418, 8], [15497, 5415, 9], [15490, 5410, 10], [15486, 5407, 11]]) car(x, y, [-0.5, 0.87], 3120 + n);
    lorry(15413, 5462, [0.87, 0.5], 3.4, 0xf4f4f0); coach(15520, 5431, [0.8, 0.6], 6.2, 0xf4f5f3);

    // ---- Kundu Bazaar: two floors of shop fronts under a slab, a tall white pleated crown with its blue end, the name over the south corner
    { const p = outline(168866013), g = heightAt(15496, 5565);
      prism(p, g - 1, g + 7.6, { wall: Wall.MALL, wc: 0xece6da, rc: 0xd9d4ca, floor: 3.8 }); prism(p, g + 7.6, g + 8.1, plain(WHITE)); prism(p, g + 8.1, g + 12.6, { wall: Wall.PIERS, wc: 0xf4f6f2, rc: 0xe3e6e6, roof: Roof.VAULT, slope: 0.16, floor: 4.5 });
      box(15476.4, 5556.2, [0.707, -0.707], 8, 0.5, g + 8.1, g + 13.2, plain(0x2f78c4)); box(15515.5, 5568, [0.707, 0.707], 8, 0.5, g + 8.1, g + 13.2, plain(0xb5342e));
      board(15496, 5545, g + 13, "KUNDU BAZAAR", 1.1, 0xffffff, 0xc8372d);
      for (let k = 0; k < 5; k++) canopy(ccw(rect([15494.6 + k * 5.2, 5545.2 + k * 5.1], [0.707, 0.707], 4.4, 2.4)), 3.1, [0xf4efe2, 0xc8372d, 0xf4efe2, 0x2f6fae, 0xf4efe2][k]); }
    // ---- Prestige Bazaar: the mall behind its black glass, the white corner block with roof terraces, the long awning, sheds behind
    { const g = heightAt(15556, 5522), main = ccw([[15527, 5516], [15548, 5494.5], [15582, 5527], [15560, 5549.5]]), annex = ccw([[15514.4, 5505], [15534, 5481], [15544.5, 5488], [15524.5, 5511]]);
      prism(main, g - 1, g + 11.5, { wall: Wall.CURTAIN, wc: 0x3d4654, rc: 0xd9d2c4, floor: 3.8 }); plant(main, g + 11.5, 12, 3130);
      block(ccw([[15541, 5522], [15549, 5513], [15558, 5522], [15550, 5531]]), 14, 0xd9d2c4, 0x8a7a72); block(ccw([[15555, 5533], [15561, 5527], [15568, 5533], [15562, 5540]]), 13, 0xf0ece2, 0xbfae9a);
      prism(annex, g - 1, g + 14.4, { wall: Wall.RIBBON, wc: WHITE, rc: 0x77716a, floor: 3.6 }); for (const q of [[15522, 5503.5], [15535, 5488]] as P[]) { prism(ccw(rect(q, [0.64, -0.77], 7, 5.5)), g + 14.4, g + 16.8, { wall: Wall.GLASS, wc: 0x5a6774, rc: WHITE }); }
      canopy(ccw([[15545.5, 5499], [15549, 5492.5], [15585, 5527], [15580, 5531.5]]), 4.4, WHITE);
      canopy(ccw(rect([15542, 5534.5], [0.707, 0.707], 14, 4)), 4, 0x2c3440);
      const low = metal([[15577, 5551], [15583, 5545], [15598, 5559], [15591.5, 5565]], 4.6, 0xc9ced0); solar(ccw([[15579, 5551], [15583, 5547], [15596, 5559], [15591.5, 5563]]), low + 4.6, [0.707, 0.707], 2.2);
      metal([[15565, 5491], [15575, 5499.5], [15581.5, 5491.5], [15571, 5482.5]], 3.6, 0xc3cacd, 0xd9d4ca);
      for (const [q, c] of [[[15551, 5489], 0xb5342e], [[15554.5, 5492.5], 0xe58f9a]] as [P, number][]) { s.parasol(q, c, 1.8); table(q, 0xf4f1ea, 0.8); }
      const t: P = [15512, 5557], z = heightAt(...t); box(...t, [0.707, -0.707], 2.2, 0.7, z, z + 11, plain(0x2c3440)); for (let k = 0; k < 4; k++) box(t[0] + 0.3, t[1] - 0.5, [0.707, -0.707], 2, 0.2, z + 3 + k * 2, z + 4.4 + k * 2, plain([0xf4f1ea, 0x2f78c4, 0xf0c33c, 0xc8372d][k])); }
    for (const [x, y, n] of [[15524.5, 5538, 0], [15527, 5541, 1], [15533, 5548, 2], [15545, 5562, 3], [15576, 5513, 4], [15581, 5520, 5], [15563, 5498, 6]]) car(x, y, n < 4 ? [-0.707, 0.707] : [0.707, 0.707], 3140 + n);
    for (let k = 0; k < 14; k++) person(15512 + hash(k, 3141) * 32, 5520 + hash(k, 3142) * 40, 3150 + k);

    // ---- the pitch's floodlights, the minibuses waiting round it, the builders' yard, the little park with its playground
    for (const [x, y] of [[15621, 5642.5], [15650.6, 5669], [15667.5, 5651], [15639.5, 5623.5]] as P[]) { if (!on([x, y])) continue; const z = heightAt(x, y); rod([x, y], z, [x, y], z + 11, 0.16, 0xc3cacd); box(x, y, [1, 0], 1.4, 0.5, z + 11, z + 11.6, plain(0xf4f4f0)); }
    for (const [x, y] of [[15611, 5640], [15617.5, 5634], [15624.5, 5628]]) coach(x, y, [0.66, -0.75], 6.4, 0xf4f5f3);
    for (const [x, y] of [[15731, 5755], [15739, 5746], [15747, 5737], [15756, 5728], [15764, 5719]]) coach(x, y, [0.67, -0.74], 6.4, 0xf4f5f3);
    for (let k = 0; k < 22; k++) { const x = 15693 + hash(k, 3161) * 38, y = 5640 + hash(k, 3162) * 20, z = heightAt(x, y); if (x - 15701 > (5636 - y) * 1.6 && clear(x, y, 1)) box(x, y, [0.75, 0.66], 1 + hash(k, 3163) * 3.4, 0.8 + hash(k, 3164) * 2, z, z + 0.3 + hash(k, 3165) * 1.6, plain(0xb9b0a2, [0xd9d3c6, 0x9a3b32, 0x5b6167, 0xe9ebea, 0xa8745c][k % 5])); }
    for (const [x, y, n] of [[15543, 5636, 0], [15547, 5639.5, 1], [15552, 5642, 2], [15556, 5645, 3]]) box(x, y, [0.55, -0.83], 6, 2.4, heightAt(x, y), heightAt(x, y) + (n % 2 ? 1.4 : 2.4), plain(0xe3e6e6, 0xf4f4f0));
    for (const q of [[15540, 5630], [15558, 5650]] as P[]) prism(ccw(rect(q, [0.707, 0.707], 5, 5)), heightAt(...q), heightAt(...q) + 0.3, plain(0xd9d3c6));
    cabin([15531, 5626], [0.707, 0.707], 3.6, 0x8a9096, false);
    playground([15574, 5598], 7, 3);
    for (const [x, y] of [[15566, 5580], [15588, 5588], [15596, 5610], [15668, 5702], [15690, 5726], [15714, 5700]]) box(x, y, [0.707, 0.707], 2, 0.6, heightAt(x, y), heightAt(x, y) + 0.6, plain(0x8a6242));
    for (let k = 0; k < 26; k++) { const t = (k + 0.5) / 26; bush(15595 + t * 110 + (hash(k, 3170) - 0.5) * 2.4, 5667 + t * 114 + (hash(k, 3171) - 0.5) * 2.4, 0.7 + hash(k, 3172), 3173 + k); }

    // ---- Park Aqua: stone lodges, the hall under its white hip roof, slatted pergola, long sheds
    { const hall = ccw([[15621.6, 5447.6], [15642, 5461.6], [15652, 5447], [15631.6, 5433]]); block(hall, 5.2, STONE, 0xf4f2ec, { wall: Wall.STONE, roof: Roof.HIP, slope: 0.34 }); }
    slats(ccw([[15621, 5449.5], [15640.5, 5463], [15638, 5466.5], [15618.5, 5453]]), 3.4, 0x6a625a, 1.3);
    block(ccw([[15599, 5439], [15623, 5461], [15629, 5455.5], [15605, 5433.5]]), 3.8, STONE, 0xeef0ec, { wall: Wall.STONE });
    block(ccw([[15586, 5411], [15590.5, 5423.5], [15596, 5421.5], [15591.5, 5409]]), 3.4, STONE, 0x776c60, { wall: Wall.STONE, roof: Roof.HIP, slope: 0.4 });
    metal([[15585, 5405], [15590, 5409], [15611, 5379], [15606, 5375.5]], 3.8, 0xcdd4cc, STONE, Wall.STONE);
    board(15578, 5418, heightAt(15578, 5418) + 3.6, "PARK AQUA", 1.1, 0xffffff, 0x2f78c4); for (const x of [15573, 15583]) rod([x, 5418], heightAt(x, 5418), [x, 5418], heightAt(x, 5418) + 3.8, 0.18, 0xc8372d);
    for (const [x, y] of [[15570, 5416], [15573, 5411], [15576, 5406]]) coach(x, y, [0.87, 0.5], 6, 0xf4f5f3);
    for (const [x, y] of [[15628, 5314], [15633, 5307.5]]) coach(x, y, [0.59, -0.81], 9.5, 0xf4f5f3);
    // the kiosk under its straw-coloured pyramid and the pale umbrellas by the pool
    { const q: P = [15639, 5383], z = heightAt(...q); box(...q, [1, 0], 4.6, 4.6, z, z + 2.6, { wc: 0xc8372d, rc: 0xf0c33c, wall: Wall.PATCHWORK }); box(...q, [1, 0], 6.4, 6.4, z + 2.8, z + 3.1, { roof: Roof.TENT, slope: 0.55, wc: 0xe0c48a, rc: 0xe0c48a }); }
    for (const [x, y, a, b] of [[15614, 5372, 1, -0.1], [15613.6, 5378, 1, -0.05], [15613.6, 5384, 1, 0], [15613.6, 5390, 1, 0], [15614, 5396, 1, -0.2], [15615.5, 5402, 0.8, -0.6], [15619, 5408, 0.6, -0.8], [15625, 5409.6, 0, -1], [15631, 5408, -0.4, -0.9], [15617, 5366, 0.6, 0.8], [15634, 5367, -0.8, 0.6]]) { const q: P = [x, y]; if (clear(x, y, 1)) shade(q, [a, b], "square", 0xfaf9f4, x * 3); }
    for (const [x, y] of [[15636.5, 5396], [15641, 5398.5], [15637, 5401], [15642.5, 5393.5], [15633, 5406], [15639, 5404.5]]) shade([x, y], [-1, -0.2], "round", 0xead9b4, x * 5);

    // the steel towers with their painted turrets, as on a toy castle
    const frame = (q: P, w: number, h: number) => {
      if (!on(q)) return;
      const z = heightAt(...q), c = rect(q, [1, 0], w, w);
      for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; rod(a, z, a, z + h, 0.15, STEEL); for (let k = 0; k < h - 0.5; k += 3) { const t = Math.min(h, k + 3); rod(a, z + k, b, z + t, 0.06, STEEL); rod(a, z + t, b, z + t, 0.08, STEEL); } }
      box(...q, [1, 0], w + 0.6, w + 0.6, z + h, z + h + 0.25, plain(0x8d979c, 0xc3cacd)); s.rail([...c, c[0]], 0xc3cacd, 0.05);
    };
    const turret = (x: number, y: number, h: number, c: number, r = 0.9) => { if (!on([x, y])) return; const z = heightAt(x, y); rod([x, y], z, [x, y], z + h, 0.12, STEEL); turn(x, y, [[z + h, r], [z + h + 3.2, r]], 0xf6ecc4); turn(x, y, [[z + h + 3.2, r * 1.4], [z + h + 6, 0.06]], c); };
    frame([15690.5, 5381], 4.6, 14); frame([15690, 5388.5], 4, 11); frame([15691, 5395], 3.4, 9); frame([15687.5, 5374.5], 3.4, 10);
    turret(15690.5, 5381, 16, 0xc8372d, 1.3); turret(15687.8, 5383, 14.4, 0xf0c33c); turret(15693.4, 5379, 14.4, 0x3f9a4f); turret(15693.4, 5383.6, 14.8, 0x8a2f4a);
    for (const [x, y, h, c] of [[15687.6, 5390.4, 11.4, 0x2f6fc8], [15692.6, 5386.6, 11, 0x3f9a4f], [15693, 5396.8, 9.2, 0xd9482f], [15689.2, 5398, 8.6, 0x8a4fa8], [15685.6, 5372.4, 10, 0xf0a02c], [15689.6, 5372.4, 9.6, 0x2f8f9a], [15679, 5386, 10, 0x3f9a4f], [15671, 5389.5, 8, 0x2f6fc8]]) turret(x, y, h, c);
    // white spirals lined in pink, three blue ones, a yellow flume to the little pool, the dark tube round the tower
    slide([[15689, 5380, 13], ...coil([15679, 5380.6], 3.8, 20, -1.1, 11.4, 8.4), ...coil([15671.6, 5377], 3.6, 40, 1.15, 7.6, 4.2), [15664, 5383, 2], [15655, 5388, 0.4]], 0xf6f4ee, 1.6);
    slide([[15688, 5376, 9], [15678, 5372, 8], ...coil([15664.6, 5373.6], 3.8, 70, 1.35, 7, 2.4), [15660, 5380, 1], [15654, 5387, 0.4]], 0xe0559a, 1.5);
    slide([[15688, 5392.5, 10.4], ...coil([15681, 5394], 3.1, 60, -1.1, 9.4, 7), ...coil([15674.4, 5394.4], 3.1, 80, 1.1, 6.4, 4), ...coil([15667.6, 5395], 3.1, 60, -1.1, 3.4, 1.2), [15659, 5394, 0.5], [15654, 5393, 0.3]], 0x2f86d0, 1.6);
    slide([[15689, 5397, 8], ...coil([15681, 5401.4], 3.2, -20, 1.2, 7, 3.4), [15674, 5411, 2], [15669, 5421.5, 0.4]], 0xf2c62e, 1.4);
    slide(coil([15691, 5389], 4.2, 90, -1.6, 9.6, 1.2), 0x35302e, 1.5, true); slide([[15695, 5389, 1.6], [15696, 5397, 0.9], [15693, 5404, 0.4]], 0xf2c62e, 1.5, true);
    // the racing lanes side by side into the cross-shaped pool, and the striped ones down to the keyhole pool
    for (const [e, c] of [[0, 0x2f86d0], [1.5, 0xf6f4ee], [3, 0x2f86d0], [4.5, 0xf6f4ee]]) slide([[15688, 5385.6 + e, 9], [15674, 5386.4 + e * 0.95, 4.6], [15663, 5387.4 + e * 0.9, 1.4], [15654, 5388.6 + e * 0.9, 0.3]], c, 1.3);
    for (const [e, c] of [[-2.4, 0xd9382f], [-1.2, 0xf6f4ee], [0, 0xf2c62e], [1.2, 0xf6f4ee], [2.4, 0x2f6fc8]]) slide([[15689 + e * 0.53, 5375.4 - e * 0.85, 9], [15677 + e * 0.53, 5368.4 - e * 0.85, 4.4], [15668 + e * 0.53, 5362.6 - e * 0.85, 1.6], [15661 + e * 0.53, 5358 - e * 0.85, 0.4]], c, 1.1);
    // the steep blue drop that climbs a yellow wall on a mound of made rock
    { const g = heightAt(15633, 5357); frame([15646.5, 5345.5], 4, 10); turret(15648.5, 5343.5, 11, 0x2f6fc8); turret(15644.5, 5343.5, 11, 0xc8372d);
      for (let k = 0; k < 18; k++) boulder(15630 + hash(k, 3180) * 9, 5353 + hash(k, 3181) * 8 - hash(k, 3180) * 4, 0.9 + hash(k, 3182) * 1.3, 3183 + k, [0x8a6a58, 0x9a7a62, 0x7a5c4c]);
      slide([[15645.5, 5346.5, 10], [15642, 5349.5, 3], [15639.6, 5351.6, 0.6], [15637, 5353.8, 0.9], [15634.6, 5356, 3.4]], 0x2f86d0, 3.4);
      slide([[15634.6, 5356, 3.4], [15633, 5357.4, 6], [15631.8, 5358.4, 7.6]], 0xf2c62e, 3.8); prism(ccw(rect([15631, 5359], [0.75, -0.66], 4.6, 1)), g, g + 8, plain(0xf2c62e)); }
    // the children's pool: red slides, a mushroom, a green elephant
    slide([[15660, 5413.5, 3.2], [15656, 5413, 1.8], [15651, 5411.6, 0.3]], 0xd9382f, 1.2); slide([[15660, 5412, 3.2], [15657, 5407.6, 1.6], [15652, 5407.4, 0.3]], 0xd9382f, 1.2); frame([15660.8, 5412.8], 2.4, 3);
    { const z = heightAt(15649, 5409); turn(15649, 5409, [[z, 0.3], [z + 2, 0.3]], 0xf4f1ea); turn(15649, 5409, [[z + 1.9, 1.5], [z + 2.3, 1.2], [z + 2.8, 0.15]], 0x4f9ad0); turn(15653.6, 5413.6, [[z, 0.9], [z + 1.2, 1], [z + 1.9, 0.5]], 0x6fbf4a); }
    for (const [x, y] of [[15611, 5362], [15606, 5368], [15633, 5422], [15620, 5421], [15607, 5416], [15662, 5404], [15648, 5424], [15671, 5415]]) palm([x, y], 4.5, x);
    for (const [x, y, c] of [[15626, 5423, 0xf4f1ea], [15592, 5430, 0xead9b4], [15645, 5366, 0xead9b4]]) cabin([x, y], [0.82, 0.57], 3.4, c, false);

    // ---- the public beach: the canvas-roofed cafe, its hut and tables, cars on the hard sand, loungers, boats drawn up
    canopy(ccw([[15755, 5185], [15774, 5193], [15786, 5175], [15766, 5165]]), 3, 0xe9ddc2, { roof: Roof.TENT, slope: 0.22 });
    for (let k = 0; k < 9; k++) table([15762 + (k % 3) * 6 + Math.floor(k / 3) * 3.4, 5180 + (k % 3) * 2.8 - Math.floor(k / 3) * 5], 0xf8f6f0, 0.45);
    block(ccw([[15771, 5208], [15781, 5214], [15786, 5204.5], [15776, 5199]]), 3, 0xf4f1ea, 0xd9cdb8, { roof: Roof.HIP, slope: 0.3 }); block(ccw([[15767, 5206], [15771, 5208.5], [15775, 5202], [15771, 5199.5]]), 2.6, 0x5b6167, 0x46505a);
    for (let k = 0; k < 7; k++) { car(15739 + k * 2.6, 5198.5 + k * 1.5, [-0.5, 0.87], 3190 + k); if (k !== 3) car(15761 + k * 2.6 * 0.87, 5214.5 + k * 1.3, [-0.5, 0.87], 3200 + k); }
    for (let k = 0; k < 5; k++) car(15786 + k * 3.2, 5232 + k * 1.3, [-0.4, 0.92], 3210 + k);
    for (const [x, y, c] of [[15836, 5206.5, 0xc8372d], [15830, 5214, 0xf4f4f0]]) { const z = heightAt(x, y), u: P = unit([x, y], [x + 5, y - 9]); box(x, y, u, 7, 2.2, z, z + 0.8, plain(c, 0xf4f4f0)); box(x + u[0] * 4, y + u[1] * 4, u, 1.6, 1.2, z + 0.1, z + 0.8, plain(c)); box(x - u[0], y - u[1], u, 2.4, 1.6, z + 0.8, z + 1.6, plain(0xf4f4f0, 0xd9dcdb)); }
    for (const [x, y] of [[15784, 5156], [15771, 5147], [15757, 5146], [15752, 5134], [15800, 5168], [15812, 5180]]) shade([x, y], [0.5, -0.87], "round", 0xf8f6f0, x);
    walk([[15745, 5146], [15830, 5197]], 9, 2, (x, y, _dx, _dy, at) => person(x + (hash(Math.round(at), 3220) - 0.5) * 8, y + (hash(Math.round(at), 3221) - 0.5) * 10, 3230 + Math.round(at)));
  },
};
