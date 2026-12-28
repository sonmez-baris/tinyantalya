// The ground across the road from the Seginus tower: Aska Lara's Wet'n Wild park (striped pools under crimson parasols, cream flumes down a rock,
// the jungle fort, the splash ground, the striped big top and the wild-west village, funfair, pitches, beach of white pavilions) and, out at sea,
// Royal Seginus's own pier. Read off satellite images of 2026, looks off photographs of 2022 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

type Q = [number, number, number];
const WHITE = 0xf8f6f0, CRIMSON = 0x9a2b40, CREAM = 0xefd58c, THATCH = 0x8a6e58, TIMBER = 0xb98a5c;
/** Along the park, towards the sea and to the east, and across it. */
const AXIS: P = [0.52, -0.854], CROSS: P = [0.854, 0.52];
/** The pools: the stepped one with its bridges, the fort's, the one the flumes end in, the little flumes', the wavy one by the lodge. */
const STEPPED: P[] = [[16169.4, 5692.3], [16177.6, 5679], [16167.1, 5672.6], [16165.2, 5675.6], [16153.6, 5668.4], [16161.9, 5654.9], [16157.2, 5651.9], [16161.3, 5645.3], [16170.2, 5650.8], [16176.2, 5641.1], [16165.4, 5634.5], [16164, 5636.8], [16148.2, 5627], [16149.7, 5624.6], [16137.5, 5617.1], [16131.8, 5626.3], [16144, 5633.8], [16145.2, 5632], [16156.8, 5639.1], [16146.2, 5656.4], [16149, 5658.1], [16141.3, 5670.6], [16160.9, 5682.6], [16158.9, 5685.9]];
const FORT: P[] = [[16175.1, 5664.2], [16199, 5679.1], [16209.7, 5661.9], [16185.8, 5647]], RUNOUT: P[] = [[16175.6, 5701], [16185.2, 5686.6], [16198.4, 5695], [16188.8, 5709.4]];
const LITTLE: P[] = [[16202.5, 5682.5], [16211.5, 5687.5], [16218, 5677.5], [16209.5, 5672]], WAVY = curve([[16114, 5692], [16119, 5693], [16122, 5687], [16126, 5683], [16124, 5679], [16118, 5680], [16115, 5685]], 4);
const SPLASHPAD: P = [16224.5, 5640], PITCHES: P = [16209.5, 5514.5], TOP: P = [16248, 5569], MAZE: P = [16163, 5595];
/** The red walk from the pools down to the beach. */
const WALK: P[] = [[16181, 5641], [16197, 5612], [16209, 5593], [16224, 5570], [16236, 5550], [16247, 5527], [16254, 5516]];
/** The cream pavilions on the beach lawn, as they stand in their slanting rows. */
const PAVILIONS: P[] = [[16300.9, 5528.8], [16307.6, 5524.7], [16313.6, 5528.1], [16319.2, 5530.9], [16301.7, 5520.9], [16308, 5517.2], [16313.9, 5520.6], [16319.7, 5523.8], [16325, 5526.7], [16308.3, 5509.4], [16314.4, 5513.3], [16320.2, 5516.3], [16325.8, 5519.6], [16314.4, 5505.8], [16320.8, 5509.2], [16326, 5512.4], [16314.8, 5498], [16320.6, 5501.9], [16326.4, 5505], [16321.1, 5493.7], [16326.6, 5497]];
/** The open lawns and floors among the park's trees and pavilions: loungers, party ground, funfair, maze, splash ground, big top, beach lawn. */
const OPEN: P[][] = [
  [[16184, 5628], [16201, 5601], [16233, 5622], [16222, 5634], [16207, 5642]], [[16238, 5537], [16268, 5530], [16292, 5548], [16278, 5562], [16256, 5552], [16240, 5548]],
  [[16172, 5576], [16191, 5588], [16209, 5551], [16190, 5541]], [[16150, 5590], [16164, 5580], [16178, 5593], [16168, 5610], [16152, 5604]], [[16207, 5640], [16222, 5630], [16245, 5640], [16232, 5654], [16214, 5651]],
  [[16230, 5570], [16246, 5550], [16268, 5560], [16264, 5578], [16250, 5588]], [[16216, 5591], [16247, 5612], [16256, 5601], [16226, 5578]],
  [[16296, 5531], [16318, 5541], [16330, 5516], [16330, 5492], [16320, 5489], [16304, 5507]],
];
/** Royal Seginus's pier: the neck off the beach and the wide head. */
const NECK: P[] = ccw([[16228.7, 5402.8], [16262.6, 5353.3], [16260.5, 5351.9], [16226.6, 5401.5]]), HEAD: P[] = ccw([[16244.5, 5342], [16262, 5353], [16275, 5361.5], [16305, 5319], [16275.5, 5300]]);

export const seginusbeach: Resort = {
  name: "Aska Lara Wet'n Wild", zone: ZONES.seginusbeach,
  pools: [{ p: STEPPED }, { p: FORT }, { p: RUNOUT }, { p: LITTLE }, { p: WAVY, c: C.AZURE }],
  courts: [
    { kind: "football", at: PITCHES, u: AXIS, l: 42, w: 20, round: C.PITCH, fence: 5 },
    { kind: "basket", at: [16189.5, 5540], u: AXIS, l: 18, w: 14, round: C.CLAY, fence: 3.4 },
    { kind: "football", at: [16174, 5558.5], u: AXIS, l: 34, w: 16, round: C.LAWN },
  ],
  piers: [{ p: NECK, rail: true }, { p: HEAD, rail: true }, { p: rect([16281, 5303], CROSS, 11, 8) }, { p: rect([16302.5, 5316.5], CROSS, 11, 8) }],
  edges: [
    { l: [[16104.5, 5647], [16205.5, 5481.5]], kind: "wall", h: 2, c: WHITE }, { l: [[16106, 5708], [16104.5, 5648]], kind: "wall", h: 2, c: WHITE },
    { l: [[16106.5, 5710], [16203, 5768.5], [16239.5, 5711], [16236, 5672], [16253, 5647], [16318.5, 5545.5]], kind: "fence", h: 2.2 },
    { l: [[16214, 5484], [16238, 5500], [16266, 5527], [16306, 5543]], kind: "hedge", h: 1.3, w: 1.8 },
  ],
  rows: [
    // crimson parasols round the water
    { l: [[16177, 5668], [16196, 5680]], side: 1, step: 3, c: CRIMSON }, { l: [[16185, 5644.5], [16208, 5659]], side: -1, step: 3, c: CRIMSON }, { l: [[16172.5, 5663], [16183.5, 5645.5]], side: -1, step: 3, c: CRIMSON },
    { l: [[16156, 5688], [16140, 5678]], side: -1, step: 3, c: CRIMSON }, { l: [[16129, 5628], [16142, 5636]], side: 1, step: 3, c: CRIMSON }, { l: [[16143.5, 5640], [16133, 5657]], side: -1, step: 3, c: CRIMSON },
    { l: [[16151, 5622], [16168, 5632.5]], side: 1, step: 3, c: CRIMSON }, { l: [[16181, 5640], [16171, 5656]], side: -1, step: 3, c: CRIMSON }, { l: [[16172, 5700], [16182, 5685]], side: 1, step: 3, c: CRIMSON }, { l: [[16199, 5692], [16191, 5705]], side: -1, step: 3, c: CRIMSON },
  ],
  fields: [
    // the beach: straw parasols in two blocks, the white pavilions on their lawn to the east
    { p: [[16231, 5473], [16261, 5493], [16297, 5472], [16262, 5440]], u: [0.848, 0.53], dx: 4.2, dy: 4.4, kind: "thatch", c: 0x8d7660, full: 0.95 },
    { p: [[16271, 5507], [16291, 5517], [16305, 5500], [16287, 5489]], u: [0.848, 0.53], dx: 4.2, dy: 4.2, kind: "thatch", c: 0x8d7660 },
  ],
  lamps: [WALK.map(([x, y]): P => [x - 3.4, y - 2]), [[16109, 5640], [16200, 5492]], [[16270, 5530], [16314, 5546]]],
  palmRows: [
    WALK.map(([x, y]): P => [x + 4.4, y + 2.6]), [[16108, 5636], [16192, 5499]], [[16231, 5668], [16253, 5640]],
    [[16119, 5628], [16136, 5604], [16150, 5583]], [[16150, 5691], [16170, 5704]],
  ],
  palms: [[16127, 5665], [16127, 5676], [16150, 5665], [16173, 5684], [16200, 5684], [16140, 5622], [16182, 5636], [16224, 5657], [16236, 5520], [16276, 5531], [16245, 5530], [16297, 5540]],
  tree: (x, y, r, k) => ((y < 5510 && x > 16225) || OPEN.some(p => inside(p, x, y)) || k > 0.82 ? null : k < 0.55 ? "palm" : r < 3.4 ? "leaf" : "pine"),

  ground({ paint, way, ring }) {
    paint(ccw([[16104, 5708], [16203, 5768], [16239, 5711], [16236, 5672], [16253, 5647], [16318, 5545], [16307, 5543], [16266, 5526], [16214, 5483], [16205, 5482], [16105, 5647]]), C.LAWN);
    // pale paving over the pool deck, gravel in the service yard along the road
    paint(ccw([[16127, 5622], [16141, 5606], [16168, 5627], [16181, 5637], [16212, 5657], [16224, 5668], [16222, 5700], [16214, 5712], [16190, 5712], [16168, 5708], [16152, 5725], [16132, 5712], [16119, 5700], [16131, 5682], [16117, 5656], [16113, 5640]]), C.PLAZA);
    paint(ccw([[16106, 5709], [16118, 5700], [16132, 5712], [16158, 5728], [16204, 5756], [16214, 5740], [16232, 5712], [16238, 5712], [16203, 5767]]), C.CONCRETE);
    way([[16111, 5704], [16197, 5757], [16212, 5742]], 4, C.TARMAC); paint(rect([16123, 5668], [0, 1], 22, 11), C.KORDON); paint(rect([16123, 5668], [0, 1], 9, 4.4), C.LAWN);
    // the splash ground: blue rim, red floor, an orange heart
    const oval = (a: number, b: number) => ccw(Array.from({ length: 28 }, (_, k): P => { const t = (k / 28) * 6.2832, q = Math.cos(t) * a, w = Math.sin(t) * b * (1 + 0.12 * Math.cos(t * 3)); return [SPLASHPAD[0] + 0.87 * q + 0.5 * w, SPLASHPAD[1] - 0.5 * q + 0.87 * w]; }));
    ring(oval(16.6, 10.6), 1.4, C.RIM); paint(oval(16, 10), C.AZURE); paint(oval(11, 7), C.SIGNAL); paint(oval(6, 4), C.OCHRE);
    // the funfair's paving, the maze garden, the village's yard, the walks
    paint(ccw([[16177, 5578], [16190, 5585], [16207, 5553], [16193, 5546]]), C.CONCRETE); paint(arc(MAZE, 14.5, 0, 345, 30), C.KORDON); paint(arc(MAZE, 12.4, 0, 345, 30), C.LAWN);
    paint(ccw([[16254, 5555], [16270, 5548], [16287, 5575], [16270, 5594], [16256, 5588], [16262, 5570]]), C.PAVE); paint(ccw([[16244, 5599], [16251, 5595], [16260, 5611], [16251, 5615]]), C.SIGNAL);
    paint(arc(TOP, 18, 0, 345, 24), C.KORDON);
    way(WALK, 4.6, C.SIGNAL); way([[16164, 5692], [16177, 5668], [16185, 5655], [16181, 5641]], 3, C.BRICKS);
    for (const [l, w] of [[[[16205, 5483], [16183, 5523], [16160, 5564], [16150, 5590], [16141, 5604]], 3], [[[16212, 5594], [16230, 5610], [16253, 5640]], 3], [[[16152, 5580], [16168, 5578], [16180, 5588], [16199, 5600]], 2.6], [[[16221, 5573], [16236, 5585], [16257, 5601], [16268, 5601]], 3], [[[16240, 5542], [16262, 5538], [16287, 5540], [16305, 5551], [16313, 5543]], 3.4], [[[16233, 5560], [16215, 5554], [16206, 5548]], 3.4]] as [P[], number][]) way(l, w, C.PLAZA);
    // red paving round the beach bar, sand below the hedge, lawn under the pavilions
    paint(arc([16256.5, 5513.5], 13, 0, 345, 24), C.BRICKS); way([[16256, 5515], [16263, 5498], [16266, 5484]], 4, C.BRICKS);
    paint(ccw([[16297, 5531], [16318, 5540], [16329, 5521], [16329, 5492], [16320, 5490], [16311, 5498], [16304, 5507]]), C.LAWN);
    way([[16262, 5500], [16282, 5470], [16289, 5462]], 2.4, C.BOARDS); way([[16284, 5527], [16302, 5503], [16321, 5478]], 2.2, C.BOARDS); way([[16207, 5479], [16228, 5405]], 3, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, boulder, heightAt, on, slide, coil, tower, footbridge, playground, crowd, plain, shade, lounger, clear, paint, flags, cabin, add } = s;
    /** A sloping face through its three corners. */
    const slab = (p: Q[], rc: number, under: number) => {
      const [a, b, c] = p, d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 0.4) return;
      const gx = ((b[2] - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (b[1] - a[1])) / d, gy = ((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) / d;
      prism(ccw(p.map(([x, y]): P => [x, y])), under, Math.max(a[2], b[2], c[2]) + 0.3, { roof: Roof.SEAM, rc, wc: rc, plane: [gx, gy, a[2] - gx * a[0] - gy * a[1]], airy: true });
    };
    // ---- the lanes on the floors of the pools, darker blue
    for (let k = -30; k < 30; k++) { const m: P = [16170 - 0.53 * k * 3.8, 5662 + 0.85 * k * 3.8]; paint(rect(m, [0.85, 0.53], 130, 1.3), C.COBALT, o => o === C.WATER); }
    // ---- round the water: folded parasols on the lawn, bridges, the thatched bar in the pool, white gazebos
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      const q: P = [16186 + i * 6.4 + j * 3.2, 5620 + i * 4 - j * 6.2], z = heightAt(...q); if (!inside(OPEN[0], ...q) || s.classAt(...q) !== C.LAWN || !clear(...q, 1)) continue;
      lounger([q[0] - 1.1, q[1]], AXIS); lounger([q[0] + 1.1, q[1] + 0.6], AXIS); turn(q[0], q[1] + 0.5, [[z, 0.09], [z + 1.3, 0.1]], 0xd9d4ca); turn(q[0], q[1] + 0.5, [[z + 1.2, 0.42], [z + 2.6, 0.08]], CRIMSON);
    }
    footbridge([16151.5, 5678.6], [16164.5, 5667.4], 2.8, 1, 0x8a5a3c, 0x3a2e2a); footbridge([16141.5, 5638.5], [16155.5, 5626.5], 2.6, 0.9, 0x8a5a3c, 0x3a2e2a);
    { const q: P = [16167.4, 5643.6], z = heightAt(...q); turn(...q, [[z, 2.6], [z + 0.9, 2.6]], 0xe9e2d4); turn(...q, [[z + 0.9, 0.35], [z + 2.8, 0.35]], TIMBER); turn(...q, [[z + 2.8, 4.2], [z + 3.2, 3.9], [z + 4.8, 0.2]], THATCH); }
    for (const q of [[16163.5, 5651.5], [16177.5, 5638.5]] as P[]) canopy(rect(q, CROSS, 4.4, 4.4), 2.8, WHITE, { roof: Roof.TENT, slope: 0.35 });
    // ---- the jungle fort in its pool: green posts, timber decks, two little roofs, the bucket, a grey stone flume
    {
      const c: P = [16192.5, 5663], u: P = [0.85, 0.53], at = (a: number, b: number): P => [c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b], z = heightAt(...c), green = 0x3f8f3a;
      for (const [a, b, l, w] of [[-6, 0, 4, 4.4], [0, 0, 5, 5], [6, 0.4, 4.4, 4]]) { box(...at(a, b), u, l, w, z + 2.2, z + 2.6, plain(0x8a5a36, 0xb5834f)); for (const e of [-l / 2, l / 2]) for (const f of [-w / 2, w / 2]) rod(at(a + e, b + f), z, at(a + e, b + f), z + 3.8, 0.18, green); for (const f of [-w / 2, w / 2]) box(...at(a, b + f), u, l, 0.16, z + 2.6, z + 3.5, plain(0xa86a3c, green)); }
      for (const [a, b] of [[-6, 0], [6, 0.4]]) { for (const e of [-1.6, 1.6]) rod(at(a + e, b), z + 2.6, at(a + e, b), z + 5.4, 0.14, green); prism(rect(at(a, b), u, 4.2, 4.2), z + 5.4, z + 5.6, { roof: Roof.HIP, slope: 0.6, wc: 0x55504c, rc: 0x66605a }); }
      for (const e of [-1, 1]) rod(at(e * 1.4, 0), z + 2.6, at(e * 1.4, 0), z + 7.4, 0.2, green); rod(at(-1.4, 0), z + 7.4, at(1.4, 0), z + 7.4, 0.18, green); turn(...c, [[z + 5.4, 1.1], [z + 7.2, 1.6], [z + 7.3, 0.2]], green);
      slide([[...at(0, -1.6), 3], ...coil(at(0.6, -4), 1.6, 90, 1.1, 2.6, 0.6), [...at(3.4, -5.8), 0.4]], 0x8d9298, 1.4);
      slide([[...at(6, 0), 2.4], [...at(9, 3), 1.2], [...at(10.6, 5), 0.4]], 0xf0c33c, 1.2);
    }
    // ---- the great flumes: a high deck under canvas, cream chutes side by side down a rock into the run-out, coils to both sides
    {
      const top: P = [16220.5, 5718], z = heightAt(...top), u: P = [0.84, 0.54], down = unit(top, [16189, 5698]), side: P = [-down[1], down[0]], pt = (d: number, e: number): P => [top[0] + down[0] * d + side[0] * e, top[1] + down[1] * d + side[1] * e];
      box(...top, u, 9, 9, z + 11.4, z + 12, plain(0x5b6167, 0x8a9096)); for (const e of [-4, 0, 4]) for (const f of [-4, 4]) { const q: P = [top[0] + u[0] * e - u[1] * f, top[1] + u[1] * e + u[0] * f]; rod(q, z, q, z + 12, 0.28, 0x6d757b); rod(q, z + 4, [q[0] + u[0] * 4, q[1] + u[1] * 4], z + 8, 0.12, 0x6d757b); }
      for (const e of [-4, 4]) box(top[0] + u[0] * e, top[1] + u[1] * e, u, 0.3, 9, z + 12, z + 13.2, plain(0x3f464c, 0xd9dcdb, { airy: true }));
      canopy(rect(top, u, 9.6, 9.6), 15, 0xd9c49a, { roof: Roof.VAULT, slope: 0.25 }, 0xc9ced0);
      for (const [e, d] of [[-5.2, 1.4], [-2.8, 1.7], [-1.2, 1.7], [0.4, 1.7], [3.4, 1.8]]) slide([[...pt(3, e * 0.7), 11.6], [...pt(12, e), 7.4], [...pt(17, e), 6], [...pt(27, e), 1.8], [...pt(32.6, e), 0.3]], CREAM, d);
      slide([[16221, 5715, 12], ...coil([16221.5, 5708.5], 4.2, 90, -1.7, 10, 3.6), [16212, 5705, 2.4], ...coil([16211.5, 5701.5], 3.4, 90, 1, 2.2, 1), [16200, 5697, 0.8], [16194.5, 5692, 0.3]], CREAM, 1.8, true);
      slide([[16217, 5722, 12], ...coil([16208.5, 5722.5], 4.4, 10, 1.6, 10.8, 5), ...coil([16198, 5718], 4, 30, 1.2, 4.8, 1.8), [16190, 5713, 0.9], [16188, 5708, 0.3]], CREAM, 1.8, true);
      for (const [x, y, r] of [[16201, 5724, 3.6], [16197.5, 5721, 3], [16205, 5727, 2.6], [16193.5, 5715, 2.2], [16195.5, 5719, 2.6]]) for (let k = 0; k < 3; k++) boulder(x + hash(k, x, 3201) * 2 - 1, y + hash(k, y, 3202) * 2 - 1, r * (1 - k * 0.2), 3210 + k * 7 + (x % 13), [0xb9b6b0, 0xa8a49e, 0xc9c6c0]);
      turn(16199, 5723, [[z, 3], [z + 4, 2.4], [z + 7.5, 1.4], [z + 9, 0.2]], 0xaeaaa4);
    }
    // ---- the little flumes over the small pool, the dark sheds beside them
    {
      const z = heightAt(16221, 5668); tower([16221.5, 5668], [0.84, 0.54], 5, 5.4, 0, 0x8d7a62); canopy(rect([16221.5, 5668], [0.84, 0.54], 6, 6), 8, 0xd9c49a);
      for (const e of [0, 2.2]) slide([[16220 + e * 0.5, 5668 - e * 0.85, 5.4], [16216.5 + e * 0.3, 5673.5 - e, 3], [16212.5 + e * 0.2, 5680 - e, 0.3]], CREAM, 1.7);
      slide([[16221, 5670, 5.4], ...coil([16221.5, 5675], 3.6, 270, 1.4, 4.6, 1), [16214, 5683, 0.3]], CREAM, 1.5, true);
      for (let k = 0; k < 2; k++) boulder(16219 + k * 4, 5662 - k, 2.6, 3240 + k, [0xb9b6b0, 0xa8a49e]); rod([16221, 5668], z, [16221, 5668], z + 5, 0.3, 0x6d757b);
      for (const q of [[16200.5, 5688.5], [16207, 5692.5]] as P[]) block(rect(q, [0.84, 0.54], 5.6, 4.4), 2.8, 0x5d5a50, 0x6e6a58, { roof: Roof.HIP, slope: 0.35 });
    }
    // ---- the splash ground's toys: posts with caps and leaves, a rainbow arch, a yellow tunnel, a frog
    for (let k = 0; k < 12; k++) { const t = k * 2.4, d = 3 + (k % 4) * 2.4, q: P = [SPLASHPAD[0] + Math.cos(t) * d * 1.3, SPLASHPAD[1] + Math.sin(t) * d * 0.7], z = heightAt(...q), h = 1.2 + (k % 3) * 0.8, c = [0xd9482f, 0x2f8fc0, 0x3f9a4f, 0xf0c33c, 0x7a3f9f][k % 5]; rod(q, z, q, z + h, 0.12, c); turn(...q, [[z + h, 0.85], [z + h + 0.45, 0.15]], k % 2 ? c : 0xf0c33c); }
    for (let k = 0; k < 4; k++) { const l = arc([0, 0], 3.2 - k * 0.45, 0, 180, 8); for (let i = 0; i < 8; i++) add({ k: "limb", from: [16213.5 + l[i][0] * 0.87, 5646 - l[i][0] * 0.5, heightAt(16213, 5646) + l[i][1]], to: [16213.5 + l[i + 1][0] * 0.87, 5646 - l[i + 1][0] * 0.5, heightAt(16213, 5646) + l[i + 1][1]], r0: 0.22, r1: 0.22, c: [0x7a3f9f, 0xd9482f, 0xf0c33c, 0x2f8fc0][k], dark: true }); }
    prism(rect([16229, 5634], [0.87, -0.5], 3.6, 2.4), heightAt(16229, 5634) + 1.4, heightAt(16229, 5634) + 2, { roof: Roof.VAULT, slope: 0.6, wc: 0xf0c33c, rc: 0xf0c33c });
    { const q: P = [16221, 5633.5], z = heightAt(...q); turn(...q, [[z, 1], [z + 0.7, 1.2], [z + 1.3, 0.3]], 0x3f9a4f); }
    // ---- the black climbing wall and the rope course along the east fence
    { const z = heightAt(16240, 5628); box(16240, 5628, CROSS, 4.6, 2.2, z, z + 9.5, plain(0x34363a, 0x4a4c50)); for (let k = 0; k < 26; k++) box(16240 + CROSS[0] * (hash(k, 3250) * 4 - 2) + 0.6, 5628 + CROSS[1] * (hash(k, 3250) * 4 - 2) - 1, CROSS, 0.35, 0.25, z + 0.6 + hash(k, 3251) * 8.4, z + 0.9 + hash(k, 3251) * 8.4, plain([0xd9482f, 0xf0c33c, 0x2f8fc0][k % 3])); }
    { const poles: P[] = [[16247, 5631], [16254, 5634], [16253, 5621], [16261, 5622], [16261, 5609], [16269, 5611], [16268, 5598], [16276, 5601]];
      for (const [i, q] of poles.entries()) { if (!on(q)) continue; const z = heightAt(...q); rod(q, z, q, z + 8.4, 0.26, 0x6e5444); box(...q, CROSS, 1.8, 1.8, z + 4.4, z + 4.7, plain(TIMBER)); for (const j of [i + 1, i + 2]) if (j < poles.length) { const w = poles[j]; for (const h of [4.7, 6.2, 7.8]) rod(q, z + h - (h === 4.7 ? 0 : 0.2), w, heightAt(...w) + h, h === 4.7 ? 0.14 : 0.05, h === 4.7 ? TIMBER : 0xd9ccb4); } } }
    // ---- the long thatched hall and the striped big top behind it
    { const p = rect([16234, 5596.5], [0.81, 0.59], 41, 14), z = block(p, 4.6, TIMBER, 0xc39a5e, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.6 }); canopy(rect([16238.6, 5590], [0.81, 0.59], 40, 3), 3.4, 0x8d5a40); box(16234, 5596.5, [0.81, 0.59], 27, 0.8, z + 8.6, z + 9.1, plain(0xa8804c)); }
    {
      const [cx, cy] = TOP, z = heightAt(cx, cy);
      for (let k = 0; k < 14; k++) {
        const t0 = (k / 14) * 6.2832 + 0.2, t1 = ((k + 1) / 14) * 6.2832 + 0.2, rim = (t: number, r: number): Q => [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z + 4.4], c = k % 2 ? [0x58b4ac, 0x8fc6d8][k % 4 >> 1] : WHITE;
        slab([[cx, cy, z + 9.4], rim(t0, 18), rim((t0 + t1) / 2, 15.4)], c, z + 4.2); slab([[cx, cy, z + 9.4], rim((t0 + t1) / 2, 15.4), rim(t1, 18)], c, z + 4.2);
        const [x, y] = rim(t0, 18); rod([x, y], z, [x, y], z + 4.6, 0.14, 0xd9dcdb);
      }
      rod(TOP, z, TOP, z + 11, 0.3, 0xd9dcdb); playground(TOP, 9, 3260);
    }
    // ---- the wild-west village: red, yellow and timber houses under grey shingles, a porch each
    for (const [x, y, l, w, h, c] of [[16264, 5590, 8, 6.4, 4.4, 0xa8392e], [16274, 5585, 8.4, 6.6, 5.4, 0xd9a83c], [16270, 5575.5, 7, 6, 4, 0xa8392e], [16281, 5574, 7, 6, 4.6, 0x6e4c38], [16270, 5563, 7.4, 5.6, 3.8, 0xa8392e], [16279.5, 5563.5, 6, 6, 5.6, 0x3f7a78], [16262, 5555, 6, 5, 3.4, 0x8a6248]]) {
      block(rect([x, y], CROSS, l, w), h, c, 0x6d6862, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.6 }); const z = heightAt(x, y);
      box(x + 0.52 * (w / 2 + 0.1), y - 0.854 * (w / 2 + 0.1), CROSS, 1.2, 0.2, z, z + 2.2, plain(0x3a2a22)); for (const e of [-l * 0.3, l * 0.3]) box(x + CROSS[0] * e + 0.52 * (w / 2 + 0.1), y + CROSS[1] * e - 0.854 * (w / 2 + 0.1), CROSS, 1.1, 0.2, z + 1.1, z + 2.2, plain(0xf0e2c0));
      canopy(rect([x + 0.52 * (w / 2 + 1), y - 0.854 * (w / 2 + 1)], CROSS, l, 1.8), 2.7, 0x8a6248);
    }
    // ---- the party ground: a stage under a slanted pale roof, its dark back wall
    {
      const c: P = [16294.5, 5556], u: P = [0.82, 0.57], z = heightAt(...c), p = rect(c, u, 14, 13);
      prism(p, z - 0.5, z + 1, plain(0x4b5056, 0x8a6a52));
      const h = p.map(([x, y], i): Q => [x, y, z + (i < 2 ? 5 : 7.4)]); slab([h[0], h[1], h[2]], 0xe9e6df, z + 4.8); slab([h[0], h[2], h[3]], 0xe9e6df, z + 4.8);
      for (const [i, q] of p.entries()) rod(q, z, q, z + (i < 2 ? 5 : 7.4), 0.2, 0x55585c);
      box(c[0] - u[1] * 6.6, c[1] + u[0] * 6.6, u, 14, 0.5, z + 1, z + 6.6, plain(0x3a3c40));
      for (let k = 0; k < 2; k++) for (let j = 0; j < 8; j++) { const q: P = [16240 + j * 2.6 + k * 8, 5545 + j * 1.6 - k * 11]; if (clear(...q, 0.8)) box(...q, CROSS, 1.4, 1.1, heightAt(...q), heightAt(...q) + 0.8, plain(TIMBER, 0xc6a075)); }
      for (let k = 0; k < 2; k++) for (let j = 0; j < 4; j++) table([16291 + j * 3 + k * 2, 5590 - j * 4.6 - k * 1.4], 0xf0c33c, 1);
    }
    // ---- the maze with its thatched kiosk, the curved white bench, the kitchen garden, thatched huts by the walk
    {
      const z = heightAt(...MAZE);
      for (const [r, from, to] of [[11, 20, 300], [8.4, 130, 430], [5.8, -60, 210]]) walk(arc(MAZE, r, from, to, 30), 0.9, 0.4, (x, y) => add({ k: "tree", x, y, b: heightAt(x, y), r: 0.65, h: 1.3, kind: "bush", seed: Math.round(x * 3 + y) }));
      turn(...MAZE, [[z, 2.8], [z + 0.5, 2.8]], 0xe9e2d4); for (let k = 0; k < 6; k++) { const q: P = [MAZE[0] + Math.cos(k * 1.047) * 2.4, MAZE[1] + Math.sin(k * 1.047) * 2.4]; rod(q, z, q, z + 2.8, 0.14, 0xe9e2d4); } turn(...MAZE, [[z + 2.8, 3.8], [z + 3.2, 3.5], [z + 4.8, 0.2]], THATCH);
      block(rect([16160, 5610], CROSS, 11, 8), 3.4, 0xc9b9a0, 0x7a6a60, { roof: Roof.HIP, slope: 0.5 });
      const bench = arc([16160, 5596], 17, -28, 34, 12); for (let i = 0; i < 12; i++) { const a = bench[i], b = bench[i + 1], u = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.2, 2.2, heightAt(...a) + 2.6, heightAt(...a) + 2.9, plain(WHITE)); rod(a, heightAt(...a), a, heightAt(...a) + 2.7, 0.12, 0xd9d4ca); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [16183 + i * 4 + j * 2.4, 5597 + i * 2.5 - j * 4]; if (!clear(...q, 1.2)) continue; const g = heightAt(...q); box(...q, CROSS, 3, 1.8, g, g + 0.5, plain(TIMBER, 0x6a4a32)); for (let e = -1; e <= 1; e++) add({ k: "tree", x: q[0] + CROSS[0] * e, y: q[1] + CROSS[1] * e, b: g + 0.4, r: 0.45, h: 0.8, kind: "bush", seed: 3270 + i * 9 + j * 3 + e }); }
    }
    for (const [x, y] of [[16207, 5584], [16214, 5572.5], [16221.5, 5561]] as P[]) cabin([x, y], CROSS, 4.6, THATCH, false);
    for (const [x, y] of [[16157, 5576.5], [16137, 5603]] as P[]) block(rect([x, y], CROSS, 7, 5), 3, 0xcfc6b4, 0x9a928a, { roof: Roof.METAL });
    // ---- the funfair: big wheel, pirate ship, carousel; a blue awning by the courts
    {
      const u: P = [0.52, -0.854], n: P = [0.854, 0.52];
      { const q: P = [16185.5, 5571.5], z = heightAt(...q), R = 6.6, H = z + 8, pt = (a: number): Q => [q[0] + u[0] * Math.cos(a) * R, q[1] + u[1] * Math.cos(a) * R, H + Math.sin(a) * R];
        for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.2832, p0 = pt(a); add({ k: "limb", from: p0, to: pt(a + 0.3142), r0: 0.22, r1: 0.22, c: 0xd9482f, airy: true, neon: k % 2 ? 0xff5a5a : 0xffd257 }); if (k % 2 === 0) { add({ k: "limb", from: [q[0], q[1], H], to: p0, r0: 0.12, r1: 0.12, c: 0xf0c33c, airy: true }); box(p0[0], p0[1], u, 1.4, 1.5, p0[2] - 1.5, p0[2] - 0.2, plain([0xd9482f, 0xf0c33c, 0xf4f1ea][(k / 2) % 3], 0xd9482f)); } }
        for (const b of [-1.5, 1.5]) for (const a of [-4, 4]) rod([q[0] + u[0] * a + n[0] * b * 1.8, q[1] + u[1] * a + n[1] * b * 1.8], z, [q[0] + n[0] * b * 0.5, q[1] + n[1] * b * 0.5], H, 0.28, 0x2f7fd0); }
      { const q: P = [16192.5, 5561], z = heightAt(...q), at = (a: number, b: number): P => [q[0] + u[0] * a + n[0] * b, q[1] + u[1] * a + n[1] * b];
        for (const b of [-2, 2]) for (const a of [-4.4, 4.4]) rod(at(a, b), z, at(0, b * 0.6), z + 8, 0.28, 0xd9482f); rod(at(0, -1.4), z + 8, at(0, 1.4), z + 8, 0.28, 0xf0c33c); rod(q, z + 8, q, z + 2.4, 0.22, 0xf0c33c); for (let k = -3; k <= 3; k++) box(...at(k * 1.1, 0), u, 1.15, 2.4, z + 0.9 + k * k * 0.18, z + 2.2 + k * k * 0.24, plain(Math.abs(k) === 3 ? 0xf0c33c : 0x8a3a2a, 0xa9543a)); }
      { const q: P = [16198, 5553.5], z = heightAt(...q); turn(...q, [[z, 3.4], [z + 0.6, 3.4]], 0xc9ced0); for (let k = 0; k < 8; k++) { const w: P = [q[0] + Math.cos(k * 0.785) * 2.7, q[1] + Math.sin(k * 0.785) * 2.7]; rod(w, z + 0.6, w, z + 3.4, 0.08, 0xf4f1ea); box(...w, u, 0.8, 0.6, z + 1.2, z + 2, plain(k % 2 ? 0xf0c33c : 0xd9482f)); } turn(...q, [[z + 3.4, 3.8], [z + 3.9, 3.2]], 0xd9482f); turn(...q, [[z + 3.9, 3.2], [z + 5.6, 0.15]], 0xf4f1ea); }
      canopy(rect([16201, 5543], CROSS, 11, 7), 3.4, 0x34508a, { roof: Roof.HIP, slope: 0.25 }); block(rect([16211, 5551], CROSS, 6, 4), 3, 0xa8392e, 0x6d6862, { roof: Roof.HIP, slope: 0.5 });
    }
    // ---- the buildings at the road end: the white one with its red terraces and the orange house, the checked pergola roof, the two shingled lodges
    {
      const main = ccw([[16158.8, 5726.1], [16190, 5745.2], [16201, 5727.5], [16168.9, 5709.4]]), z = block(main, 5.6, WHITE, 0xd8cbb4, { wall: Wall.GLASS });
      walk([...main, main[0]], 3, 1.5, (x, y, dx, dy) => box(x, y, [dx, dy], 3.05, 0.8, z + 5.4, z + 6.4, plain(0xc9503a, 0xd96a4a)));
      block(rect([16170.5, 5723], [0.84, 0.54], 12, 10), 7.8, WHITE, 0xc9a28a, { wall: Wall.GLASS }); slats(ccw([[16178, 5727], [16187.5, 5712], [16201, 5720], [16192, 5735]]), 8, 0xd9ccb0, 1.6);
      const o = block(ccw([[16194, 5741], [16203.4, 5753.4], [16213.6, 5736.7], [16201.5, 5729.5]]), 7, 0xd96a2e, 0x4f6a52, { roof: Roof.METAL }); box(16205, 5740, [0.84, 0.54], 8, 6, o + 7, o + 7.8, plain(0xd9dcdb, 0x8a9a9c));
      for (let k = 0; k < 4; k++) box(16147.5 + k * 9, 5724 + k * 5.6, [0.84, 0.54], 5, 3, heightAt(16160, 5732), heightAt(16160, 5732) + 2.6, plain([0xd9d4ca, 0x8a9096][k % 2], 0xb9b4aa));
      const roof = ccw([[16118.6, 5703], [16153.9, 5725], [16168, 5702.4], [16132.8, 5680.3]]), h = block(roof, 3.8, 0xc9bca6, 0x9a8e7e, { wall: Wall.GLASS });
      for (let i = 0; i < 16; i++) for (let j = 0; j < 11; j++) { const q: P = [16119.8 + i * 2.4 * 0.848 + j * 2.4 * 0.53, 5702 + i * 2.4 * 0.53 - j * 2.4 * 0.848]; if ((i + j) % 2 === 0 && inside(roof, ...q)) box(...q, [0.848, 0.53], 2.2, 2.2, h + 4.6, h + 4.95, plain(0xf6f4ee)); }
      prism(rect([16141.5, 5703], [0.848, 0.53], 19, 10), h + 3.8, h + 5.3, plain(0x7d8a7e, 0x8a9a88));
    }
    { const p = ccw([[16107.5, 5655.8], [16108.9, 5690.4], [16118.1, 5690.1], [16116.7, 5655.5]]); block(p, 4.2, 0xcbb89a, 0x6e5a4c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.55 }); }
    block(ccw([[16112.2, 5641.5], [16134.1, 5655.4], [16141.5, 5643.8], [16119.6, 5629.8]]), 4.2, 0xcbb89a, 0x6e5a4c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.55 });
    for (const y of [5661, 5668, 5675]) for (const x of [16128, 16133]) if (y !== 5668) cabin([x, y], [1, 0], 3.6, THATCH, true);
    { const q: P = [16123, 5668], z = heightAt(...q); turn(...q, [[z, 1.4], [z + 0.6, 1.4]], 0xf4f1ea); turn(...q, [[z + 0.6, 0.3], [z + 1.8, 0.8], [z + 2, 0.2]], 0xf4f1ea); }
    canopy(rect([16112, 5636], [1, 0], 5, 5), 2.8, 0xf0c33c, { roof: Roof.TENT, slope: 0.6 });
    // pergolas along the sea side of the pools, dining under them
    for (const [x, y, l, w] of [[16168, 5622, 26, 11], [16190, 5636, 22, 10]]) { const p = rect([x, y], [0.848, 0.53], l, w); slats(p, 3.4, 0xe9e2d4, 1.5); for (let i = 0; i < l / 3.4 - 1; i++) for (let j = 0; j < 3; j++) table([x + (i * 3.4 - l / 2 + 2.6) * 0.848 - (j * 3 - 3) * 0.53, y + (i * 3.4 - l / 2 + 2.6) * 0.53 + (j * 3 - 3) * 0.848], 0xf4f1ea, i + j); }
    // ---- the beach: its thatched bar and two huts, white pavilions with curtains, the water sports huts and pedal boats
    { const q: P = [16256.5, 5513.5], z = heightAt(...q); turn(...q, [[z, 4.6], [z + 1.1, 4.6]], TIMBER); for (let k = 0; k < 8; k++) { const w: P = [q[0] + Math.cos(k * 0.785) * 5.8, q[1] + Math.sin(k * 0.785) * 5.8]; rod(w, z, w, z + 3.4, 0.18, 0x6e5444); } turn(...q, [[z + 3.3, 7.4], [z + 3.7, 7], [z + 6.8, 0.3]], 0xb09a80); }
    for (const q of [[16274.5, 5521.5], [16247, 5505]] as P[]) cabin(q, CROSS, 6.4, 0xa89076, false);
    for (const [i, q] of PAVILIONS.entries()) {
      if (!on(q)) continue;
      shade(q, AXIS, "cabana", 0xf0e4c8, 3300 + i);
      const z = heightAt(...q); for (const e of [-1.5, 1.5]) box(q[0] + CROSS[0] * e, q[1] + CROSS[1] * e, AXIS, 3.1, 0.14, z + 0.3, z + 1.2, plain(0xf4f1ea, 0xf4f1ea, { airy: true }));
    }
    for (const [x, y, l, w, c] of [[16224, 5464, 8, 5, 0xb9503a], [16228.5, 5456.5, 6, 4.6, 0x8aa0aa], [16233.5, 5447, 10, 5.6, 0x7a5a52]]) block(rect([x, y], AXIS, l, w), 2.8, 0xd9d4ca, c, { roof: Roof.HIP, slope: 0.35 });
    for (let k = 0; k < 4; k++) box(16241.5 + k * 0.8, 5447 - k * 2.6, AXIS, 2.8, 1.5, heightAt(16242, 5443), heightAt(16242, 5443) + 0.6, plain([0xf0c33c, 0xd9482f, 0xf0c33c, 0x2f8fc0][k], 0xf4e0a0));
    flags([[16236, 5452], [16239, 5438]], 3, [0xf4f4f0, 0xd9482f, 0xf0c33c]);
    // ---- the pier: loungers and furled parasols down both sides, the white bar in the middle, two roofed decks over the water
    {
      const u: P = [0.57, -0.822], n: P = [0.822, 0.57];
      for (let k = 0; k < 14; k++) for (const [x, y, e] of [[16251, 5339.5, 1], [16254.5, 5342, 1], [16270.5, 5353.5, -1], [16273.8, 5356, -1]]) { const q: P = [x + u[0] * k * 2.9, y + u[1] * k * 2.9]; box(...q, n, 1.9, 0.7, 0.9, 1.3, plain(0xe3ddd0, WHITE)); if (k % 2 === 0) { turn(q[0] + u[0] * 1.3, q[1] + u[1] * 1.3, [[0.9, 0.08], [2.3, 0.09]], 0xd9d4ca); turn(q[0] + u[0] * 1.3, q[1] + u[1] * 1.3, [[2.2, 0.36], [3.6, 0.07]], e > 0 ? 0xbfbab0 : 0xd9d4ca); } }
      const bar = rect([16272, 5330.5], u, 16, 6.6); prism(bar, 0.9, 1.9, plain(0xb99a74, 0xd9ccb4)); for (const q of bar) rod(q, 0.9, q, 3.8, 0.15, WHITE); prism(bar, 3.7, 4, { roof: Roof.HIP, slope: 0.45, wc: WHITE, rc: WHITE });
      for (const c of [[16281, 5303], [16302.5, 5316.5]] as P[]) { const p = rect(c, CROSS, 10, 7); for (const q of p) rod(q, 0.9, q, 4, 0.16, 0xf4f1ea); prism(p, 3.9, 4.2, { roof: Roof.HIP, slope: 0.3, wc: 0xd9c49a, rc: 0xd9c49a }); for (let k = -1; k <= 1; k++) box(c[0] + CROSS[0] * k * 3, c[1] + CROSS[1] * k * 3, u, 1.9, 1.3, 0.9, 1.5, plain(0xb99a74, WHITE)); box(c[0] - u[0] * 3, c[1] - u[1] * 3, CROSS, 9, 0.3, 0.9, 3, plain(0xc99a64, 0xc99a64, { airy: true })); }
      for (const q of [[16246.5, 5342], [16274, 5302.5], [16303.5, 5320]] as P[]) { rod(q, 0.9, q, 7.5, 0.09, 0xd9dcdb); add({ k: "flag", x: q[0], y: q[1], t: 7.4, g: 1.2 }); }
      crowd(HEAD, 10, 62);
      for (let k = 0; k < 4; k++) { const y = 5403 - k * 0.4; rod([16213 + k * 1.6, y], -0.3, [16213 + k * 1.6, y], 0.8, 0.1, 0xd9dcdb); }
    }
    crowd(ccw([[16130, 5625], [16180, 5642], [16215, 5665], [16210, 5700], [16165, 5705], [16132, 5670]]), 42, 61); crowd(ccw([[16185, 5610], [16232, 5640], [16262, 5548], [16214, 5530]]), 22, 63); crowd(ccw([[16232, 5438], [16300, 5470], [16330, 5500], [16280, 5540]]), 20, 64);
  },
};
