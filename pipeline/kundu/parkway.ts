// The long green way down to the sea between Melas and Royal Seginus: a small wood and a car park by the road, lawns with rows of clipped
// shrubs, double lines of palms and winding paths, the pale lane for cars, a snack restaurant, a sand court, and at the foot Royal Seginus's beach
// with its white awnings and the boards out to the pier. Read off satellite images of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

// ---- the car lane from the cross street to the beach, and the paths over the grass
const LANE: P[] = [[16081, 5788], [16092, 5779], [16095, 5765], [16096, 5714], [16097, 5647], [16115, 5623], [16134, 5594], [16150, 5570], [16166, 5547], [16185, 5518], [16198, 5499], [16207, 5485], [16209, 5478]];
const WINDING: P[] = [[16056, 5780], [16061, 5764], [16062.5, 5750], [16061, 5736], [16064, 5720], [16070, 5707], [16074, 5691], [16077, 5671], [16079, 5657], [16080, 5636], [16083, 5613], [16088, 5607], [16103, 5579], [16119, 5555], [16133, 5537], [16145, 5514], [16157, 5497], [16171, 5477], [16181, 5466], [16192, 5456]];
const PATHS: P[][] = [
  [[16041, 5659], [16054, 5656], [16064, 5649], [16071, 5640], [16077, 5631]], [[16121, 5513], [16130, 5495], [16139, 5483], [16150, 5470], [16162, 5457]],
  [[16076, 5566], [16092, 5543], [16108, 5513], [16121, 5490], [16132, 5470], [16149, 5448]], [[16045, 5780], [16046, 5700], [16041, 5660]],
];
/** The white awnings of Royal Seginus's beach, long rolls of cloth from one end to the other. */
const AWNINGS: [P, P][] = [
  [[16161, 5441.5], [16176.4, 5452]], [[16163.5, 5435.5], [16180.7, 5448]], [[16167, 5430], [16193, 5448]], [[16170, 5426], [16196.4, 5444]], [[16173, 5421.7], [16200, 5439]], [[16176, 5418.6], [16201.4, 5434.8]], [[16178.5, 5414], [16205, 5431]],
  [[16186, 5459], [16204, 5468]], [[16190.7, 5455.7], [16207, 5463.5]], [[16195, 5453.6], [16208, 5459.6]], [[16198.6, 5449], [16209, 5453.3]], [[16201, 5446], [16210, 5449]], [[16204, 5441], [16211, 5443.6]],
];

/** The open grass between the lines of trees. */
const GLADES: P[][] = [
  [[16060, 5929], [16076, 5929], [16076, 5872], [16060, 5872]], [[16058, 5842], [16076, 5842], [16076, 5804], [16058, 5804]], [[16066, 5776], [16083, 5772], [16085, 5720], [16077, 5712], [16068, 5735]],
  [[16082, 5622], [16097, 5630], [16181, 5501], [16176, 5480], [16158, 5490], [16116, 5551], [16093, 5598]], [[16041, 5712], [16053, 5712], [16053, 5668], [16041, 5668]], [[16094, 5541], [16110, 5548], [16124, 5524], [16108, 5512]],
  [[16074, 5668], [16090, 5662], [16093, 5628], [16082, 5622]],
];

export const parkway: Resort = {
  name: "parkway", zone: ZONES.parkway,
  courts: [{ kind: "volley", at: [16176.5, 5491.5], u: [0.53, -0.85], l: 19, w: 11 }],
  lots: [{ l: [[16040.5, 5851], [16040.5, 5893]], full: 0.6 }, { l: [[16051.5, 5853], [16051.5, 5929]], full: 0.75 }, { l: [[16055, 5933.5], [16079, 5933.5]], full: 0.8 }],
  edges: [
    { l: [[16077.6, 5929], [16077.6, 5806], [16074, 5802.5], [16062, 5802]], kind: "hedge", h: 1.7, w: 2.4 }, { l: [[16036, 5866], [16036, 5797]], kind: "hedge", h: 2, w: 1.8 },
    { l: [[16040, 5798], [16046, 5809], [16052, 5812.5], [16059, 5807], [16063, 5797]], kind: "hedge", h: 1 },
  ],
  fields: [{ p: [[16181, 5410], [16201, 5427], [16211, 5418], [16189, 5401]], u: [0.87, 0.5], dx: 2.3, dy: 3.2, kind: "bare", full: 0.9 }],
  lamps: [WINDING.slice(1, 17), [[16086, 5955], [16086, 5800]], LANE.slice(3, 11).map(([x, y]): P => [x - 6, y - 3])],
  palmRows: [WINDING.map(([x, y]): P => [x - 4, y - 2]), [[16090.5, 5770], [16090.5, 5655]], [[16058.5, 5925], [16058.5, 5880]], [[16080, 5965], [16080, 5950]]],
  // no tree among the awnings at the foot
  tree: (x, y, _r, k) => (y < 5470 && x > 16156 ? null : y > 5936 ? (k < 0.6 ? "pine" : "leaf") : GLADES.some(g => inside(g, x, y)) ? (k < 0.08 ? "palm" : null) : k < 0.3 ? null : k < 0.82 ? "palm" : k < 0.93 ? "leaf" : "pine"),

  ground({ paint, way }) {
    paint(ZONES.parkway, C.LAWN);
    // ---- the parking by the road: a lane in, the paved strip, the ring round the little wood
    paint([[16037, 5965], [16048, 5965], [16048, 5947], [16052, 5942], [16081, 5940], [16081, 5930], [16054, 5930], [16054, 5870], [16048, 5848], [16041, 5844], [16037, 5870]], C.CONCRETE);
    way([[16044, 5964], [16044, 5850]], 6, C.TARMAC); way([[16045, 5936], [16083, 5936]], 6, C.TARMAC);
    way([[16086, 5964], [16083, 5955], [16083, 5800], [16080, 5789]], 6.5, C.TARMAC); way([[16037, 5788], [16082, 5788]], 9, C.TARMAC);
    way([[16044, 5795], [16045.5, 5806], [16052, 5810], [16058, 5804], [16061, 5794]], 2.6, C.CONCRETE);
    way(LANE, 8.4, C.CONCRETE); way([[16209, 5478], [16216, 5470]], 6, C.CONCRETE);
    way(WINDING, 2.8, C.CONCRETE); for (const p of PATHS) way(p, 2.4, C.CONCRETE);
    way([[16040, 5782], [16039.5, 5622]], 3.4, C.KORDON);
    // ---- the restaurant's terrace, the beach and the boards down it
    paint([[16073, 5573], [16090, 5589], [16111, 5552], [16093, 5539], [16082, 5557]], C.KORDON);
    paint([[16147, 5453], [16161, 5431], [16249, 5291], [16230, 5301], [16206, 5479], [16196, 5478], [16180, 5468], [16167, 5458]], C.SAND);
    way([[16179, 5460], [16193, 5454], [16213, 5425.5]], 2.8, C.BOARDS);
  },

  shapes(s) {
    const { box, rod, block, canopy, slats, table, heightAt, on, bush, clear, car, plain, person } = s;
    // ---- the clipped shrubs down the long lawn, cars along the ring and the lane's foot
    for (let y = 5924; y > 5808; y -= 6.6) if ((y > 5878 || y < 5840) && on([16068, y])) bush(16067.5, y, 1.1, Math.round(y));
    for (const [x, y, u] of [[16047, 5953, [0.9, 0.45]], [16049.6, 5948, [0.8, 0.6]], [16053.5, 5944.5, [0.55, 0.83]], [16058.5, 5942.8, [0.2, 1]], [16069, 5942.4, [0, 1]], [16074, 5942.4, [0, 1]]] as [number, number, P][]) car(x, y, u, x * 7);
    for (const [x, y, u] of [[16186.5, 5505, [0.55, -0.83]], [16189.5, 5500.5, [0.55, -0.83]], [16195.5, 5491.5, [0.55, -0.83]], [16201.5, 5483.5, [0.6, -0.8]]] as [number, number, P][]) if (on([x, y])) car(x, y, u, y);
    // the kiosk in the little wood
    block(ccw([[16069, 5958], [16077, 5958], [16077, 5964], [16069, 5964]]), 3, 0xf0ece2, 0x8a6a58, { roof: Roof.HIP, slope: 0.35 });

    // ---- Royal Seginus's snack restaurant in the park: a dark hipped roof and a slatted terrace with tables under it
    block(ccw([[16075, 5573], [16088, 5584], [16097, 5571], [16085, 5561]]), 3.6, 0xcbb89a, 0x77645a, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.34 });
    slats(ccw([[16085, 5561], [16097.5, 5569], [16108.5, 5551], [16091, 5542.5]]), 3, 0xf0ece2, 2.4);
    for (let k = 0; k < 6; k++) table([16095 + (k % 3) * 3.6 + Math.floor(k / 3) * 3, 5556 - (k % 3) * 2.2 + Math.floor(k / 3) * -4], 0xf8f6f0, 1);
    for (const [x, y] of [[16062, 5655], [16068, 5590], [16113, 5520], [16136, 5492], [16050, 5720]]) box(x, y, [0.55, -0.83], 1.8, 0.6, heightAt(x, y), heightAt(x, y) + 0.6, plain(0x8a6242));
    for (const [x, y] of [[16066, 5752], [16074, 5688], [16090, 5604], [16122, 5550], [16150, 5506], [16046, 5704]]) if (clear(x, y, 0.5)) person(x, y, x + y);

    // ---- the foot of the park: the white kiosk, the toilet block, the gate over the boards, the awnings in two blocks on the sand
    block(ccw(rect([16156.5, 5450], [0.87, 0.5], 9, 7)), 3.2, 0xf6f3ec, 0xf0ede4);
    block(ccw([[16158, 5466], [16167, 5453], [16175, 5458], [16166, 5471]]), 3, 0xf0ece2, 0x6a625c, { roof: Roof.HIP, slope: 0.34 });
    canopy(ccw(rect([16185, 5457.5], [0.92, -0.4], 5, 3.6)), 2.8, 0x40583a, { roof: Roof.HIP, slope: 0.3 });
    for (const [a, b] of AWNINGS) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      canopy(ccw(rect(m, u, l, 3.5)), 2.5, 0xf4f1e8, { roof: Roof.VAULT, slope: 0.3 });
    }
    // the volleyball net
    { const a: P = [16171.8, 5488.6], b: P = [16181.2, 5494.4], z = heightAt(16176.5, 5491.5); for (const q of [a, b]) rod(q, z, q, z + 2.6, 0.1, 0xf0c33c); }
  },
};
