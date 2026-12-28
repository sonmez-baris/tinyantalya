// Melas Lara: three wings of grey granite and white arcaded floors meeting in a dark round tower under its dome, a curved arcade of stone
// stepping down to the winding pool, and a long wooded lawn that runs to the straw parasols of the beach. Layout off the 2026 satellite
// images; looks off web photographs, mostly undated.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xfdf9ee, GRANITE = 0xd6c9b4, STONE = 0xab9a89, EAVE = 0x7a574a, LEAD = 0x8b8682, DOME = 0x9a8880, GLASS = 0x3f6f9a, SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53];
const POOL: P[] = [[15976.4, 5672.7], [15980, 5675.5], [15983.2, 5675], [15985.9, 5671.8], [15988.2, 5665.5], [15990, 5659], [15991.8, 5654.5], [15995.5, 5650], [15998, 5648], [16002.7, 5647.7], [16007, 5651.8], [16013.6, 5654.5], [16016.4, 5656.5], [16017, 5659.5], [16019.5, 5660.8], [16021.4, 5658.6], [16021, 5651], [16022.7, 5645.5], [16021.8, 5642.7], [16018, 5640.5], [16015.5, 5643.6], [16007, 5640], [16012.7, 5632.7], [16008, 5630.9], [16006, 5627], [16008, 5624.5], [16008, 5621], [16004.5, 5618], [15997, 5619], [15991, 5620.5], [15988, 5624.5], [15985.5, 5633.6], [15986.4, 5635.5], [15993, 5636.4], [15993.6, 5638.5], [15991.8, 5640], [15982.7, 5642.7], [15979, 5651.8], [15976.4, 5660], [15974.5, 5665.5], [15972, 5666.5], [15971.4, 5668.5], [15973, 5670.8]];
const SPLASH: P[] = [[15992.5, 5607.3], [16002.7, 5606.8], [16003.6, 5617], [15993.8, 5618.4]];
/** The path between the two long rows of trees, from the pool down to the beach. */
const WALK: P[] = [[16030, 5640], [16030, 5612], [16038, 5594], [16046, 5580], [16060, 5556], [16078, 5528], [16096, 5498], [16116, 5468], [16128, 5446], [16133, 5434]];
const BEACH: P[] = [[16108.6, 5402], [16126, 5413], [16146, 5426], [16157, 5410], [16164, 5395], [16150, 5378], [16134, 5362]];

export const melas: Resort = {
  name: "Melas Lara", zone: ZONES.melas,
  decks: [{ p: ccw([[15966, 5672], [15982, 5682], [16026, 5668], [16028, 5592], [15988, 5590], [15978, 5640]]) }],
  pools: [{ p: POOL }, { p: SPLASH }, { p: arc([15988, 5615], 2.6, 0, 340, 14), c: C.AZURE, rim: 0.5 }],
  courts: [
    { kind: "basket", at: [16028, 5753], u: [0, 1], l: 30, w: 12, round: C.CLAY, inner: C.CLAY, fence: 3.6 }, { kind: "volley", at: [16166, 5396], u: ALONG, l: 16, w: 9 },
  ],
  lots: [{ l: [[15941, 5757], [15958, 5771]], full: 0.6 }, { l: [[16000, 5774], [16020, 5774]], full: 0.7 }],
  edges: [
    { l: [[15933, 5776], [15964, 5776]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[15994, 5776], [16038, 5776]], kind: "wall", h: 1.8, c: 0xe9e4da },
    { l: [[16038, 5774], [16036, 5616], [16158, 5434]], kind: "fence", h: 1.9 }, { l: [[16034, 5700], [16033.5, 5620], [16058, 5580], [16094, 5525], [16130, 5471]], kind: "hedge", h: 2, w: 1.8 }, { l: [[15938, 5772], [15958, 5774]], kind: "hedge", h: 1.3 },
    { l: [[16111, 5406], [16128, 5432]], kind: "hedge", h: 1 },
  ],
  rows: [
    { l: [[15972, 5663], [15977, 5650], [15981, 5640], [15984, 5632], [15988, 5621], [15988, 5619]], side: -1, step: 3, rows: 2 }, { l: [[15976, 5676], [15985, 5677]], side: 1, step: 3 },
    { l: [[16023.5, 5659], [16024, 5645], [16022, 5638], [16013, 5639]], side: 1, step: 3 }, { l: [[16013, 5631], [16009, 5622]], side: 1, step: 3 }, { l: [[15995, 5653], [16000, 5651], [16007, 5654]], side: 1, step: 2.8 },
  ],
  fields: [{ p: ccw(BEACH), u: ALONG, dx: 3.5, dy: 3.7, kind: "thatch", c: 0xd9ceb4, full: 0.97 }, { p: ccw([[16150, 5428], [16160, 5431], [16174, 5415], [16168, 5404]]), u: ALONG, dx: 3.5, dy: 3.7, kind: "thatch", c: 0xd9ceb4 }],
  lamps: [WALK, [[15970, 5664], [15984, 5628], [15990, 5600]], [[15958, 5752], [15966, 5772]]],
  palmRows: [[[15967, 5666], [15975, 5642], [15984, 5616], [15985, 5596]], [[16027, 5662], [16027, 5642]], [[16052, 5582], [16074, 5546]], [[15993, 5773], [16000, 5752]]],
  tree: (x, y, r, k) => {
    const east = x - (y > 5616 ? 16037 : 16037 + (5616 - y) * 0.668);
    if (x > 16002 && x < 16034 && y > 5573 && y < 5596) return null;   // the chairs before the stage
    return east > -12 ? (k < 0.5 ? "pine" : "leaf") : y > 5660 ? (k < 0.5 ? "palm" : "leaf") : y > 5585 ? (k < 0.7 ? "palm" : "leaf") : y < 5435 ? "palm" : k < 0.3 ? null : k < 0.45 && r < 3 ? "palm" : k < 0.62 ? "citrus" : "leaf";
  },

  ground({ paint, way, ring }) {
    // the forecourt under the north face: the drive up to the door, service yard, parking
    paint(ccw([[15933, 5774], [16038, 5774], [16036, 5744], [16020, 5726], [15975, 5720], [15950, 5728], [15945, 5752]]), C.PAVERS);
    way([[15979, 5776], [15974, 5762], [15973, 5750], [15985, 5746], [15996, 5752], [16000, 5766], [15996, 5776]], 6, C.TARMAC); way([[15945, 5730], [15955, 5752], [15972, 5760]], 5, C.TARMAC);
    // pale stone round the pool and before the arcade
    paint(ccw([[15964, 5672], [15972, 5682], [15990, 5678], [16002, 5668], [16026, 5670], [16028, 5640], [16026, 5598], [16022, 5590], [15992, 5586], [15984, 5598], [15982, 5618], [15976, 5640]]), C.KORDON);
    ring(ccw(POOL), 2.4, C.PLAZA);
    // the floor before the stage, the lawns, the path through them
    paint(ccw([[16002, 5595], [16030, 5596], [16042, 5582], [16030, 5572], [16008, 5574]]), C.KORDON);
    paint(ccw([[15999, 5574], [16008, 5571], [16030, 5570], [16044, 5582], [16032, 5604], [16033, 5640], [16035, 5640], [16035, 5617], [16155, 5438], [16136, 5428], [16112, 5410], [16100, 5414], [16078, 5446], [16056, 5480], [16036, 5512], [16012, 5548]]), C.LAWN, o => o !== C.PAVERS && o !== C.TARMAC);
    way(WALK, 3, C.CONCRETE); way([[16008, 5576], [16030, 5556], [16046, 5530], [16066, 5520], [16086, 5513]], 1.6, C.KORDON); way([[16116, 5468], [16104, 5448], [16112, 5432], [16118, 5424]], 2.4, C.KORDON);
    way([[15985, 5590], [15992, 5578], [16004, 5572]], 2, C.KORDON); paint(curve([[16052, 5504], [16070, 5500], [16080, 5482], [16062, 5476], [16056, 5490]], 4), C.DUNE);
    paint(ccw([[16112, 5446], [16130, 5452], [16136, 5438], [16122, 5432]]), C.KORDON);
    // the beach's sand and its boards
    paint(ccw([[16102, 5400], [16130, 5432], [16158, 5434], [16182, 5404], [16136, 5348], [16112, 5366]]), C.SAND); way([[16134, 5434], [16150, 5412], [16160, 5392]], 2, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, board, heightAt, on, slide, coil, tower, plant, fountain, flags, crowd, plain, palm, shade, cabin, lounger, table, clear, playground, outline } = s;
    const g = heightAt(15995, 5705), stone = { wall: Wall.PALACE, wc: GRANITE, rc: LEAD, floor: 3.1 }, white = { wall: Wall.PALACE, wc: WHITE, rc: LEAD, floor: 3.1 };
    const eave = (p: P[], z: number, c = EAVE, out = 0.8) => prism(offset(p, out), z, z + 0.7, plain(c, LEAD));
    /** A dome with its knob on a round drum. */
    const dome = (q: P, z: number, r: number, c = DOME) => turn(...q, [[z, r], [z + r * 0.35, r * 0.96], [z + r * 0.68, r * 0.7], [z + r * 0.86, r * 0.34], [z + r * 0.96, 0.4], [z + r * 1.35, 0.3], [z + r * 1.6, 0.05]], c, Tex.LEAD);
    /** A wing: two floors of dark stone, granite above them, white floors on top under a brown eave. */
    const wing = (p: P[], stoneTo: number, top: number) => {
      prism(p, g - 3, g + 7, { wall: Wall.ARCHES, wc: STONE, rc: LEAD, floor: 3.5 }); prism(p, g + 7, g + stoneTo, stone); eave(p, g + stoneTo - 0.4, STONE, 0.6);
      prism(offset(p, -0.4), g + stoneTo, g + top, white); eave(offset(p, -0.4), g + top, EAVE, 1); prism(offset(p, -1.6), g + top + 0.7, g + top + 1.1, plain(LEAD));
    };
    // ---- the west and north-east wings from the tower, their windows' hoods along the roofs
    const west = ccw([[15956, 5714], [15961, 5727], [15994, 5715], [15989, 5702]]), east = ccw([[15994, 5712], [16006, 5741], [16017.5, 5736], [16006, 5707]]);
    wing(west, 16, 29); wing(east, 16, 29);
    for (const [a, b] of [[[15961, 5715], [15985, 5705]], [[16009, 5712], [16018, 5733]]] as P[][]) walk([a, b], 3.6, 1.8, (x, y, dx, dy) => box(x, y, [dx, dy], 2, 1.6, g + 29, g + 31, { wall: Wall.PALACE, wc: WHITE, rc: LEAD, floor: 2 }));
    for (let f = 0; f < 4; f++) for (const [a, b] of [[[15963, 5713.2], [15986, 5704]], [[16008, 5709], [16017.5, 5732]]] as P[][]) walk([a, b], 4.4, 2.2, (x, y, dx, dy) => box(x, y, [dx, dy], 2.2, 0.8, g + 3.4 + f * 3.1, g + 5 + f * 3.1, plain(0x8a4f46)));
    // ---- the tall stair towers at the wings' ends: granite, a strip of blue glass up the face, a rounded white shaft beside each
    for (const [q, u, w] of [[[15956.5, 5721], [0.93, -0.37], [15951, 5716]], [[16009, 5740], [0.38, 0.92], [16017, 5742]]] as [P, P, P][]) {
      const p = rect(q, u, 9, 11); prism(p, g - 3, g + 40, stone); eave(p, g + 40, GRANITE, 0.3); box(q[0] + 0.5, q[1] - 0.2, u, 3, 11.6, g + 4, g + 38, { wall: Wall.CURTAIN, wc: GLASS, rc: GLASS, floor: 3.1 });
      const r = ccw(arc(w, 5, 0, 340, 14)); prism(r, g - 3, g + 34, { ...white, floor: 3.1 }); eave(r, g + 34, EAVE, 0.5); box(q[0] - u[0], q[1] - u[1], u, 5, 7, g + 40.7, g + 42, plain(0xd9d4ca, LEAD)); }
    // ---- the wing towards the sea: the tall white head under its curved crown, stepping down in terraces to the great arcade
    { const head = ccw([[15985.5, 5701], [16009, 5708], [16016.5, 5688], [15993.5, 5680]]); wing(head, 22, 35);
      const crown = ccw([[15989, 5699], [16006, 5704], [16011, 5691], ...arc([16002, 5693], 9, -20, -160, 8).slice(1, -1), [15993, 5686]]); prism(crown, g + 35, g + 40, white); eave(crown, g + 40, EAVE, 1.1);
      for (const [a, b] of [[[15985.5, 5701], [15993.5, 5680]], [[16016.5, 5688], [16009, 5708]]] as P[][]) walk([a, b], 4.6, 2.3, (x, y, dx, dy) => { for (let f = 0; f < 3; f++) box(x, y, [dx, dy], 2.6, 1, g + 10 + f * 3.1, g + 12.2 + f * 3.1, plain(0x7a4a42)); });
      const step1 = ccw([[15992, 5684], [16017, 5692], [16020, 5679], ...arc([16007, 5678], 13, -10, -150, 8).slice(1, -1), [15994, 5673]]);
      prism(step1, g - 3, g + 22, stone); eave(step1, g + 22, 0xd9d2c4, 0.6);
      const step2 = ccw([[15990, 5684], [16019, 5693], [16023.5, 5674], [16018, 5665], [16008, 5661.5], [15998, 5663], [15990, 5668]]);
      prism(step2, g - 3, g + 15, stone); eave(step2, g + 15, 0xd9d2c4, 0.6); for (let k = 0; k < 6; k++) table([15996 + k * 4, 5667.5 + Math.abs(k - 2.5) * 0.9], 0xf4f1ea, k);
      const base = ccw([[15984, 5686], [16022, 5694], [16026, 5670], [16021, 5661.5], [16012, 5657.8], [16002, 5656.8], [15993, 5658.8], [15985, 5668]]);
      prism(base, g - 3, g + 10, { wall: Wall.ARCHES, wc: STONE, rc: 0xd9d2c4, floor: 10 }); eave(base, g + 10, STONE, 0.9);
      walk([[15985, 5668], [15993, 5658.8], [16002, 5656.8], [16012, 5657.8], [16021, 5661.5], [16026, 5670], [16023.5, 5686]], 6, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 1.5, 2.4, g - 1, g + 10.8, plain(STONE, 0xa99a8c)));
      for (let k = 0; k < 7; k++) { const q: P = [15990 + k * 5, 5663.5 + Math.abs(k - 3) * 1.3]; turn(...q, [[g + 15.6, 0.5], [g + 16.8, 0.6], [g + 17.4, 0.1]], 0x5f8a48); } }
    // ---- the round tower at the heart, its lantern of columns and the dome
    { const q: P = [15994.5, 5709.5]; turn(...q, [[g - 3, 7], [g + 43, 7]], STONE, Tex.STONE); turn(...q, [[g + 43, 8.2], [g + 44, 8.2]], EAVE); turn(...q, [[g + 44, 5.6], [g + 48, 5.6]], 0x5a6a78); for (let k = 0; k < 12; k++) { const c: P = [q[0] + Math.cos(k * 0.5236) * 6.6, q[1] + Math.sin(k * 0.5236) * 6.6]; rod(c, g + 44, c, g + 48, 0.35, WHITE); } turn(...q, [[g + 48, 7.6], [g + 49, 7.4]], WHITE); dome(q, g + 49, 6.6); }
    // the little domed turret in the corner of the north-east wing
    { const q: P = [16018.5, 5719.5]; turn(...q, [[g - 3, 4.6], [g + 24, 4.6]], GRANITE, Tex.STONE); turn(...q, [[g + 24, 5], [g + 24.8, 5]], EAVE); dome(q, g + 24.8, 4.2); }
    // ---- the low halls of the north court: the glass dome over the lobby, small domes round it
    { const p = ccw([[15962, 5727], [15995, 5715], [16006, 5741], [15996, 5750], [15981, 5750], [15968, 5746]]); prism(p, g - 3, g + 6, { wall: Wall.PALACE, wc: GRANITE, rc: 0xd9d4ca, floor: 3 }); eave(p, g + 5.6, EAVE, 0.5);
      turn(15985, 5733, [[g + 6, 7], [g + 7.2, 6.8]], 0xd9d4ca); dome([15985, 5733], g + 7.2, 6.2, 0x2f6a86);
      for (const [x, y] of [[15975, 5737], [15981, 5743], [15975.5, 5728.5], [15989, 5744], [15993, 5725]] as P[]) { turn(x, y, [[g + 6, 2.4], [g + 7.4, 2.4]], 0xd9d4ca); dome([x, y], g + 7.4, 2.2, 0xa8a4a0); } }
    block(ccw([[15953, 5727], [15965, 5729], [15962, 5746], [15950, 5743]]), 7, GRANITE, 0xd9d4ca, { wall: Wall.PALACE }); block(ccw([[16002, 5750], [16021.5, 5750], [16021.5, 5769], [16002, 5769]]), 3.6, 0xe3ddd0, 0xd9cdb8);
    block(ccw([[16007, 5742], [16021, 5736], [16022, 5747], [16010, 5749]]), 8, WHITE, 0xd9cdb8, { wall: Wall.PALACE }); block(ccw([[15956, 5700], [15972, 5697], [15974, 5704], [15958, 5708]]), 3.4, 0xf4f1ea, 0xf4f1ea, { roof: Roof.METAL });
    // ---- the porch on white columns with the hotel's name, the gate house and its barriers
    { const p = ccw([[15967, 5750], [15981, 5750], [15981, 5768], [15967, 5768]]), z = heightAt(15974, 5760);
      for (const x of [15968.5, 15979.5]) for (const y of [5752, 5759, 5766]) turn(x, y, [[z, 0.75], [z + 8, 0.6]], 0xf8f6f0, Tex.FLUTES);
      prism(p, z + 8, z + 9.4, plain(0xf8f6f0)); prism(offset(p, 0.6), z + 9.4, z + 10, plain(EAVE, 0xd9d4ca)); board(15974, 5749.4, z + 8, "MELAS LARA", 1.1, 0x6a5a4a, 0xf8f6f0);
      block(rect([15991, 5770], [1, 0], 5, 4), 3.4, 0xf4f1ea, 0xb06a50, { roof: Roof.HIP, slope: 0.35 }); for (const x of [15966, 15986]) { rod([x, 5773], z, [x, 5773], z + 1.2, 0.2, WHITE); rod([x, 5773], z + 1.1, [x + 7, 5773], z + 1.1, 0.14, 0xd23b2e); }
      board(15960, 5775, z + 2.4, "MELAS", 1, 0x6a5a4a, 0xf8f6f0); flags([[15956, 5765], [15964, 5772]], 4); }
    // ---- the round island of palms in the pool, the terrace of parasols that bites into its head
    { const q: P = [16000.8, 5623.8], z = heightAt(...q); turn(...q, [[z, 5.2], [z + 0.45, 5.2]], 0x9fd6e8); turn(...q, [[z + 0.45, 4.6], [z + 0.55, 4.4]], 0xc9a36a); for (let k = 0; k < 7; k++) palm([q[0] + Math.cos(k * 0.9) * (k ? 2.8 : 0), q[1] + Math.sin(k * 0.9) * (k ? 2.8 : 0)], 4.5 + hash(k, 1700) * 3, k * 13, 1.8); for (let k = 0; k < 14; k++) { const c: P = [q[0] + Math.cos(k * 0.449) * 3.8, q[1] + Math.sin(k * 0.449) * 3.8]; turn(...c, [[z + 0.5, 0.6], [z + 1.1, 0.3]], 0x5f8a48); } }
    for (const [x, y] of [[15997, 5653], [16000.5, 5653], [16004, 5655], [15999, 5656], [16009, 5657]] as P[]) shade([x, y], [0, -1], "round", 0xf4f0e4, Math.round(x + y));
    // the palm islets at the pool's edge
    for (const [x, y] of [[15978, 5647], [16019, 5646], [16012, 5637]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z, 1.4], [z + 0.4, 1.4]], 0xe9e4da); palm([x, y], 6.5, x, 2.2); }
    // ---- the three slides from their tower into the splash pool, the square canvas roofs beside it
    { const q: P = [15996.5, 5591.5], z = heightAt(...q); tower(q, [0.1, 1], 5, 8, 0, 0xd9d4ca); canopy(rect(q, [1, 0], 8, 4), 11, 0xf4f1ea, { roof: Roof.PLAIN }); if (on(q)) for (const e of [-3.6, 3.6]) rod([q[0] + e, q[1] - 1.6], z, [q[0] + e, q[1] - 1.6], z + 11, 0.14, 0xd9dcdb);
      slide([[15997.5, 5593, 8], [15998, 5599, 5], [15998, 5604, 2.4], [15998, 5609, 0.4]], 0xf0c23c, 2.6); slide([[16000, 5593, 8], [16000.5, 5600, 4.6], [16001, 5609, 0.4]], 0x2f8fd0, 1.6);
      slide([[15995, 5594, 8], [15992.5, 5598, 6.8], ...coil([15996.5, 5601.5], 4.4, 180, -0.75, 6, 3.4), [15995, 5604, 1.6], [15995, 5609, 0.4]], 0xd8432f, 1.6); }
    for (const [x, y] of [[15990, 5608], [16006, 5612.5], [16006.5, 5605.5]] as P[]) canopy(rect([x, y], [1, 0], 5, 5.4), 3, 0xd9cdb8, { roof: Roof.TENT, slope: 0.35 });
    // ---- the pool bar under its dark angled roofs, the stage at its front, the fan of chairs before it
    { const p = outline(1321413645), z = block(p, 4.6, 0xf2efe8, 0x74787c, { wall: Wall.GLASS }); eave(p, z, 0x74787c, 1.2); prism(rect([16019, 5612], [0, 1], 16, 10), z + 0.7, z + 2, { wall: Wall.PLAIN, wc: 0xd9d4ca, rc: 0x74787c, roof: Roof.HIP, slope: 0.25 });
      prism(ccw(arc([16018, 5594], 6.4, 180, 360, 12)), heightAt(16018, 5591) - 0.5, heightAt(16018, 5591) + 0.9, plain(0x5a4a44, 0x7a5a4a)); canopy(ccw(arc([16018, 5594.4], 7.4, 190, 350, 12)), 4.4, 0x6a6e72, { roof: Roof.FLAT }); }
    turn(16001, 5598, [[heightAt(16001, 5598), 0.3], [heightAt(16001, 5598) + 2, 0.3]], 0x6a5a44); turn(16001, 5598, [[heightAt(16001, 5598) + 1.4, 3], [heightAt(16001, 5598) + 3.4, 3.2], [heightAt(16001, 5598) + 5, 0.8]], 0x3f7a3f);
    for (const r of [8.5, 11, 13.5, 16, 18.5]) for (let a = 232; a <= 318; a += 8 - r * 0.2) { const t = (a * Math.PI) / 180, q: P = [16018 + Math.cos(t) * r, 5594 + Math.sin(t) * r], z = heightAt(...q); if (Math.abs(a - 262) < 3 || Math.abs(a - 290) < 3) continue; box(...q, unit(q, [16018, 5594]), 0.9, 1.7, z, z + 0.45, plain(0xc6a075, 0xf4f1ea)); }
    // ---- the garden: canvas-roofed day beds, white pointed parasols, clipped round trees, a goal on the worn grass
    for (const [x, y] of [[16035, 5585], [16042, 5579], [16047, 5572], [16052, 5565], [16056, 5558], [16048, 5555], [16042, 5564]] as P[]) if (clear(x, y, 1.5)) cabin([x, y], [0.62, -0.785], 3.2, 0xd9c9a8);
    for (const [x, y] of [[16062, 5553], [16065.5, 5547], [16069, 5541], [16058, 5545]] as P[]) canopy(rect([x, y], ALONG, 4.6, 4.6), 2.8, 0xf6f2e8, { roof: Roof.TENT, slope: 0.55 });
    for (const [x, y] of [[16002, 5562], [16007, 5557], [16012, 5548], [16020, 5554], [16022, 5540], [16032, 5546], [16030, 5532], [16040, 5537], [16046, 5524], [16038, 5519], [16052, 5530], [16058, 5522], [16048, 5498], [16051, 5492], [16055, 5485], [16059, 5478], [16063, 5470], [16068, 5462], [16074, 5455], [16080, 5446], [16084, 5510], [16090, 5500], [16092, 5488], [16098, 5480], [16104, 5468]] as P[]) if (clear(x, y, 1.6)) { const z = heightAt(x, y); turn(x, y, [[z, 0.25], [z + 1.6, 0.25]], 0x6a5a44); turn(x, y, [[z + 1.3, 1.5], [z + 2.4, 2], [z + 3.6, 1.6], [z + 4.2, 0.4]], 0x4f8a42); }
    for (let k = 0; k < 40; k++) { const t = hash(k, 1710), q: P = [16008 + t * 96 + hash(k, 1711) * 22, 5564 - t * 118 + hash(k, 1712) * 12 - 6]; if (clear(...q, 1.6)) shade(q, SEAWARD, k % 4 === 0 ? "bare" : "round", 0xf6f2e8, 1720 + k); }
    for (const [x, y] of [[16065, 5474], [16049, 5499]] as P[]) { const z = heightAt(x, y), u: P = [0.6, -0.8], a: P = [x + u[1] * 2.6, y - u[0] * 2.6], b: P = [x - u[1] * 2.6, y + u[0] * 2.6]; rod(a, z, a, z + 2, 0.1, 0xf8f8f6); rod(b, z, b, z + 2, 0.1, 0xf8f8f6); rod(a, z + 2, b, z + 2, 0.1, 0xf8f8f6); }
    // ---- the lower garden: the white-roofed club house, a brown-roofed lodge, the playground
    block(ccw([[16113.5, 5458], [16121, 5466], [16129, 5456], [16121, 5450]]), 3.6, 0xf4f1ea, 0xf6f4ee, { roof: Roof.HIP, slope: 0.25, wall: Wall.GLASS }); playground([16108, 5459], 4, 1730);
    block(ccw([[16141, 5434], [16147, 5441], [16154, 5434], [16148, 5428]]), 3.4, 0xc9b496, 0x8a6a58, { roof: Roof.HIP, slope: 0.35 });
    slats(rect([16092, 5452], [0.55, -0.84], 8, 6), 2.8, 0xb98a5c, 1); fountain([16098, 5438], 2);
    // ---- the round beach bar under its cone of straw, on a boarded deck
    { const q: P = [16123, 5423.5], z = heightAt(...q); prism(ccw(arc([16119, 5427], 8.5, 90, 270, 12)), z - 0.5, z + 0.5, plain(0x8a6242, 0x9a6f4c)); prism(ccw(arc(q, 6.6, 0, 345, 20)), z, z + 3, { wall: Wall.GLASS, wc: 0xc9a36a, rc: 0xc9a36a }); turn(...q, [[z + 3, 8], [z + 3.4, 7.8], [z + 6, 2], [z + 6.8, 0.2]], 0xd9bd8a);
      for (let k = 0; k < 7; k++) { const c: P = [16112 + (k % 3) * 2.6, 5428 + (k % 2) * 3 - k * 0.6]; table(c, 0xf8f6f0, k); } }
    // ---- the beach: showers, the lifeguard's chair, the flags, loungers at the water
    for (let k = 0; k < 18; k++) lounger([16136 + ALONG[0] * k * 1.8 + SEAWARD[0] * 2.5, 5357 + ALONG[1] * k * 1.8 + SEAWARD[1] * 2.5], SEAWARD);
    { const q: P = [16152, 5368], z = heightAt(...q); for (const e of [-0.8, 0.8]) rod([q[0] + e, q[1]], z, [q[0] + e * 0.5, q[1]], z + 2.4, 0.12, WHITE); box(...q, [1, 0], 1.6, 1.4, z + 2.4, z + 2.6, plain(0xd23b2e)); }
    flags([[16168, 5388], [16172, 5393]], 3);
    // palms round the deck, the guests
    for (const q of [[15969, 5655], [15985, 5683], [16028, 5652], [15983, 5600], [16032, 5600], [15990, 5581], [16100, 5420], [16096, 5427]] as P[]) if (clear(...q, 1)) palm(q, 8.5, q[0], 2.7);
    plant(rect([15975, 5708], [0.93, -0.37], 20, 8), g + 30, 5, 1740);
    crowd(ccw([[15968, 5662], [15985, 5622], [15990, 5600], [15978, 5604]]), 10, 1741); crowd(ccw([[16004, 5576], [16030, 5578], [16028, 5590], [16008, 5590]]), 8, 1742); crowd(ccw([[16030, 5540], [16060, 5530], [16080, 5480], [16050, 5490]]), 10, 1743);
  },
};
