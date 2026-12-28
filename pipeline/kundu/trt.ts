// TRT's Lara camp (Tunca Toskay training and rest facility): long terraces and little detached houses of white boarding under orange tiles, three
// lawns, a restaurant under a field of white tents and one under orange pyramids, the scalloped sea wall. Read off satellite images of 2026 (beach
// rows from a summer one) and photographs of 2023 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf3f0e7, TILE = 0xc9714e, TRIM = 0xfbfaf6, DARK = 0x4a4a55;
/** The long terraces, house by house: along the west, the middle, the north corner and the road, each with the side its solar panel lies on. */
const ROWS: [number[], P][] = [
  [[1024281042, 1024281043, 1024281044, 1024281045, 1024281046, 1024281047, 1024281048, 1024281049], [-0.76, -0.65]],
  [[1024281050, 1024281051, 1024281052, 1024281053], [0.77, 0.64]],
  [[1024281054, 1024281055, 1024281056, 1024281057, 1024281058, 1024281059, 1024281060, 1024281061, 1024281062, 1024281063, 1024281064, 1024281065, 1024281066, 1024281067], [-0.63, 0.78]],
];
const SMALL = Array.from({ length: 19 }, (_, k) => 1024282641 + k);
/** The sea wall: its western end, the way along it and the way out to sea. */
const WEST: P = [13243, 3421], U: P = [0.845, 0.534], N: P = [0.534, -0.845];
const off = (at: number, out: number): P => [WEST[0] + U[0] * at + N[0] * out, WEST[1] + U[1] * at + N[1] * out];
/** The lawns, the round terrace under its ring of arches, the fountain where their paths cross. */
const RING: P = [13296, 3475], FOUNTAIN: P = [13266, 3513], GAZEBO: P = [13316, 3630];
const HALL = ccw([[13281.7, 3601], [13297, 3613], [13308.5, 3601], [13293, 3589]]);
const PLAY = ccw([[13323, 3561], [13335, 3569], [13352, 3545], [13340, 3535.5]]);
/** The white tents: west and north corners of their square. */
const TENT: P[] = [[13329.5, 3520], [13356, 3543], [13382, 3514], [13352, 3492]];
const TERRACE = ccw([[13362, 3586], [13358, 3597], [13350, 3589], [13361, 3577], [13370, 3577], [13376, 3583], [13365, 3596]].map((q): P => q as P));
const SCALLOP = ccw([[13351, 3588], [13358, 3595], [13366, 3595.5], [13374, 3585], [13369, 3578], [13360, 3578]]);

/** Arched openings and latticed balconies on every face of a two-storey house that the camera sees. */
function front(s: Stage, p: P[], z: number, bay: number) {
  const { box, plain } = s;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), out: P = [u[1], -u[0]];
    if (out[1] > -0.2 || l < 3.5) return;
    const n = Math.max(1, Math.round(l / bay));
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) / n) * l, at = (d: number): P => [a[0] + u[0] * t + out[0] * d, a[1] + u[1] * t + out[1] * d];
      for (const f of [0, 3.1]) { box(...at(0.05), u, 1.8, 0.2, z + f, z + f + 2, plain(DARK)); box(...at(0.06), u, 1, 0.2, z + f + 2, z + f + 2.45, plain(DARK)); }
      box(...at(0.55), u, 2.7, 1.1, z + 2.85, z + 3.1, plain(TRIM)); box(...at(1.05), u, 2.7, 0.14, z + 3.1, z + 4, plain(TRIM, TRIM, { airy: true }));
      box(...at(0.1), u, 0.3, 0.45, z, z + 5.4, plain(TRIM));
    }
  });
}

export const trt: Resort = {
  name: "trt", zone: ZONES.trt,
  pools: [{ p: arc(FOUNTAIN, 2.4, 0, 340, 14), rim: 0.6, bathers: false, c: C.AZURE }],
  lots: [{ l: [[13174, 3556], [13215, 3590]], full: 0.6 }, { l: [[13219, 3593], [13250, 3619]], full: 0.55 }, { l: [[13252, 3628], [13266, 3640]], full: 0.6 }, { l: [[13282, 3636], [13292, 3645]], full: 0.45 }, { l: [[13153, 3514], [13176, 3487]], full: 0.35 }, { l: [[13208, 3450], [13229, 3426]], full: 0.3 }],
  edges: [
    { l: [[13135.5, 3538], [13167, 3494], [13185, 3475], [13241.5, 3414]], kind: "fence", h: 1.8 },
    { l: [[13135.5, 3538], [13200, 3593], [13262, 3642]], kind: "wall", h: 1.4, c: 0xd9d3c6 }, { l: [[13282, 3659], [13294, 3673]], kind: "wall", h: 1.4, c: 0xd9d3c6 },
    { l: [[13307.5, 3684], [13370, 3614], [13427, 3551]], kind: "fence", h: 1.9 },
    { l: [[13309, 3680], [13325, 3662]], kind: "hedge", h: 2, w: 1.8 }, { l: [[13250, 3528], [13278, 3495]], kind: "hedge", h: 1.3, w: 2 }, { l: [[13254, 3531], [13262, 3521]], kind: "hedge", h: 1.6, w: 1.6 },
    { l: [[13252, 3455], [13288, 3484]], kind: "hedge", h: 1.3, w: 2.2 }, { l: [[13292, 3488], [13318, 3509]], kind: "hedge", h: 1.3, w: 2.2 },
    { l: [off(8, -9.5), off(62, -9.5)], kind: "hedge", h: 1.2, w: 1.8 }, { l: [off(72, -9.5), off(108, -9.5)], kind: "hedge", h: 1.2, w: 1.8 },
  ],
  fields: [{ p: ccw([off(36, 4), off(204, 4), off(204, 21), off(36, 21)]), u: U, dx: 5.6, dy: 5.8, kind: "square", c: 0x2f6a5a, full: 0.85 }],
  lamps: [[off(6, -1.2), off(200, -1.2)], [[13158, 3522], [13236, 3430]], [[13296, 3608], [13350, 3543], [13376, 3514]], [[13172, 3534], [13258, 3606]], [[13212, 3502], [13282, 3560]]],
  palmRows: [[off(52, -8.6), off(100, -8.6)], [off(130, -8.6), off(196, -8.6)], [[13214, 3497], [13243, 3463]], [[13336, 3522], [13300, 3566]]],
  palms: [[13226, 3492], [13252, 3512], [13268, 3492], [13272, 3540], [13290, 3525], [13302, 3512], [13262, 3466], [13282, 3458], [13314, 3494], [13326, 3488], [13303, 3581], [13310, 3652], [13300, 3624]],
  tree(x, y, r, k) {
    // the little houses' gardens are full of clipped conifers and citrus; the lawns stay open
    if (x > 13170 && x < 13295 && y > 3502 + (x - 13208) * 0.79 && y < 3530 + (x - 13170) * 0.78) return k < 0.55 ? "cypress" : "citrus";
    if (x > 13205 && x < 13335 && y > 3440 && y < 3560 && (r < 1.6 || k < 0.45)) return null;
    if (x > 13300 && x < 13355 && y > 3580 && y < 3645 && k < 0.55) return null;
    return k < 0.22 && r < 3.2 ? "palm" : k < 0.45 ? "pine" : "leaf";
  },

  ground({ paint, way, ring, outline }) {
    // the whole camp is garden; its walks are laid in waves of grey and buff cobbles
    paint(ccw([[13136, 3537.6], [13185, 3475], [13241.5, 3414], [13421, 3533], [13427, 3551], [13308, 3685], [13160, 3560]]), C.LAWN);
    for (const id of [1326508348, 1326508349, 1326508350]) ring(outline(id), 2, C.KORDON);
    way([[13142, 3537], [13242, 3418]], 9, C.PAVE); way([[13163, 3531], [13250, 3437]], 4.4, C.PAVE); way([[13166, 3534], [13262, 3613]], 5, C.PAVE); way([[13207, 3500], [13286, 3565]], 4.6, C.PAVE);
    way([[13282, 3593], [13337, 3525]], 4.6, C.PAVE); way([[13301, 3614], [13330, 3575], [13357, 3541], [13386, 3510]], 7.5, C.PAVE); way([[13309, 3670], [13340, 3636], [13378, 3590], [13383, 3583]], 7, C.PAVE);
    way([[13247, 3532], [13266, 3513], [13283, 3490], [13296, 3475], [13304, 3458]], 3.6, C.KORDON); way([[13247, 3455], [13283, 3489], [13321, 3514]], 3.6, C.KORDON); way([[13228, 3483], [13247, 3455]], 2.4, C.KORDON);
    // the forecourt and the car park behind it
    paint(ccw([[13249, 3617], [13262, 3601], [13282, 3590], [13302, 3614], [13290, 3628], [13296, 3636], [13280, 3656], [13258, 3640]]), C.PAVE); paint(ccw([[13255, 3636], [13266, 3625], [13291, 3647], [13279, 3661], [13270, 3668], [13259, 3655]]), C.PAVERS);
    way([[13278, 3641], [13268, 3658], [13262, 3668]], 8, C.TARMAC);
    // the garden of the little pavilions
    way([[13305, 3643], [13316, 3630], [13328, 3614], [13337, 3604]], 2.2, C.MARBLE); way([[13325, 3639], [13316, 3630], [13304, 3619]], 2.2, C.MARBLE); paint(arc(GAZEBO, 4.6, 0, 350, 24), C.MARBLE);
    // the sea front: the broad promenade behind the scalloped wall
    paint(ccw([off(-3, -8.4), off(211, -8.4), off(211, 0), off(-3, 0)]), C.PAVE); way([off(0, -4.4), off(208, -4.4)], 0.7, C.PAVERS);
    paint(ccw([off(-2, 0.4), off(209, 0.4), off(207, 30), off(-4, 30)]), C.SAND);
    // terraces round the restaurants, the playground's rubber, round places in the lawns
    paint(ccw([[13356, 3561], [13380, 3582], [13421, 3541], [13390, 3515]]), C.TERRACE); paint(ccw(TENT.map((q): P => q)), C.PLAZA); paint(TERRACE, C.KORDON); paint(SCALLOP, C.PLAZA);
    paint(PLAY, C.BRICKS); paint(arc(RING, 8.6, 0, 350, 28), C.PLAZA); ring(arc(RING, 9, 0, 350, 28), 1.2, C.KORDON); paint(arc(FOUNTAIN, 5.6, 0, 350, 24), C.KORDON);
    way([off(110, -8), RING], 3, C.KORDON);
    for (const [x, y, r] of [[13228, 3499, 2.8], [13276, 3526, 2.4], [13297, 3538, 2.2], [13263, 3469, 3], [13316, 3586, 2.4], [13294, 3522, 2], [13310, 3487, 2.6]]) { paint(arc([x, y], r + 0.6, 0, 340, 14), C.RIM); paint(arc([x, y], r, 0, 340, 14), C.BEDS); }
    paint(rect([13322, 3484], U, 12, 8), C.BEDS);
    // gardens between the little houses
    for (let k = 0; k < 14; k++) paint(rect([13196 + (k % 7) * 12 + (k > 6 ? -6 : 0), 3524 + (k % 7) * 9.6 + (k > 6 ? 8 : 0)], [0.64, -0.77], 7, 2.4), k % 2 ? C.BEDS : C.SOIL);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, board, heightAt, outline, on, clear, crowd, plain, fountain, playground, table, parasol, lounger, lamp } = s;

    // ---- the long terraces: two storeys, a tiled roof with its solar panel and water tank to each house
    for (const [ids, side] of ROWS) for (const id of ids) {
      const p = outline(id), z = Math.max(...p.map(q => heightAt(...q)));
      prism(p, z - 1.2, z + 6.2, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.36, wc: WHITE, rc: TILE });
      front(s, p, z, 4.6);
      const c: P = [p.slice(0, 4).reduce((t, q) => t + q[0], 0) / 4, p.slice(0, 4).reduce((t, q) => t + q[1], 0) / 4];
      box(c[0] + side[0] * 4, c[1] + side[1] * 4, side, 6, 3, z + 7.1, z + 8, plain(0x8a9094, 0xaab4bc)); box(c[0] - side[0] * 3.2, c[1] - side[1] * 3.2, side, 2, 2, z + 7.3, z + 8.4, plain(0xd9d8d2, 0xf4f4f0));
    }
    // ---- the little houses: detached, two storeys, a stair up one flank
    for (const [i, id] of SMALL.entries()) {
      const p = offset(outline(id), 0.5), z = Math.max(...p.map(q => heightAt(...q)));
      prism(p, z - 1.2, z + 6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.42, wc: WHITE, rc: i % 3 ? TILE : 0xc4694a });
      front(s, p, z, 4.4);
      const c: P = [p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length], u: P = [0.64, -0.77], n: P = [-0.77, -0.64];
      box(c[0] - u[0] * 2.4, c[1] - u[1] * 2.4, u, 0.8, 0.8, z + 6.4, z + 8, plain(TRIM, TILE));
      for (let k = 0; k < 6; k++) box(c[0] + n[0] * 3.5 + u[0] * (1 - k * 0.8), c[1] + n[1] * 3.5 + u[1] * (1 - k * 0.8), u, 0.8, 1, z, z + 3 - k * 0.45, plain(0xe4ded0, 0xf4f1e8));
    }

    // ---- the café hall with the dark hipped roof on white posts, tables in front of it under red parasols
    canopy(HALL, 3.8, 0x5d636b, { roof: Roof.HIP, slope: 0.42, wc: 0xf0eee8 }, TRIM); block(offset(HALL, -3.5), 3.8, WHITE, 0xd9d4ca, { wall: Wall.GLASS });
    for (const q of [[13279, 3612], [13284, 3616], [13289, 3620], [13283, 3607]] as P[]) { table([q[0] + 1.6, q[1] - 0.6], 0xf4f1ea, 0.7); parasol(q, 0xc8372d, 1.6); }

    // ---- the restaurant of white tents: seven by seven small peaks on square white columns, a railing round it
    { const [a, b, , d] = TENT, z = heightAt(13356, 3517), u: P = [(b[0] - a[0]) / 7, (b[1] - a[1]) / 7], v: P = [(d[0] - a[0]) / 7, (d[1] - a[1]) / 7], at = (i: number, j: number): P => [a[0] + u[0] * i + v[0] * j, a[1] + u[1] * i + v[1] * j];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { if (i === 3 && j === 4) continue; prism(ccw([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]), z + 3.5, z + 3.8, { roof: Roof.TENT, slope: 0.62, wc: 0xf2efe6, rc: (i + j) % 2 ? 0xf8f6f0 : 0xf2efe6, airy: true }); }
      for (let i = 0; i <= 7; i++) for (let j = 0; j <= 7; j++) if (i % 7 === 0 || j % 7 === 0 || (i % 2 === 1 && j % 2 === 1)) box(...at(i, j), unit(a, b), 0.45, 0.45, z, z + 3.6, plain(TRIM));
      for (const [p, q] of [[at(0, 0), at(7, 0)], [at(7, 0), at(7, 7)], [at(7, 7), at(0, 7)], [at(0, 7), at(0, 0)]] as [P, P][]) walk([p, q], 1.6, 0, (x, y, dx, dy) => { rod([x, y], z, [x, y], z + 1, 0.07, 0xf4f1ea); rod([x, y], z + 1, [x + dx * 1.6, y + dy * 1.6], z + 1, 0.06, 0xf4f1ea); });
      box(...at(3.5, 4.5), unit(a, b), 3, 3, z, z + 3.9, plain(0x9aa0a4, 0x7d858b));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) table(at(0.6 + i * 1.15, 7.45 + j * 0.55), 0xf4f1ea, i + j); }
    block(rect([13333, 3518], unit([13329.5, 3520], [13352, 3492]), 8, 7), 3, WHITE, 0xeeebe3);

    // ---- the orange restaurant: fifteen tiled pyramids, each with a white lantern, over a glazed hall and its verandah
    { const v: P = [0.61, -0.79], z = heightAt(13385, 3552), at = (i: number, j: number): P => [13380 - 7.1 * i + 6 * j, 3575 - 7.6 * i - 7.8 * j];
      block(ccw([at(-0.2, 0), at(-0.2, 4), at(2.1, 4), at(2.1, 0)]), 3.9, WHITE, 0xd9d4ca, { wall: Wall.GLASS });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
        const q = at(i, j);
        prism(ccw(rect(q, v, 8.8, 8.8)), z + 4, z + 4.4, { roof: Roof.HIP, slope: 0.72, wc: TRIM, rc: (i + j) % 2 ? 0xd07a50 : 0xc66f49 });
        box(...q, v, 1.8, 1.8, z + 6.4, z + 8.4, plain(TRIM)); prism(ccw(rect(q, v, 2.3, 2.3)), z + 8.4, z + 8.6, { roof: Roof.HIP, slope: 0.9, wc: 0x6d4a3c, rc: 0x7a5446 });
      }
      for (let i = 0; i < 2; i++) for (const e of thick([at(i + 0.5, -0.4), at(i + 0.5, 4.4)], 1, false)) prism(e, z + 4.1, z + 4.5, plain(TRIM));
      for (const [i, j] of [[-0.6, -0.55], [2.6, -0.55], [-0.6, 4.55], [2.6, 4.55], [2.6, 1], [2.6, 2], [2.6, 3], [-0.6, 2]]) { const q = at(i, j); turn(...q, [[z, 0.85], [z + 4.6, 0.85]], TRIM); turn(...q, [[z + 4.6, 1.25], [z + 5, 1.25], [z + 5.9, 0.15]], TRIM); }
      for (const [a, b] of [[at(2.7, -0.55), at(2.7, 4.55)], [at(-0.6, 4.65), at(2.7, 4.65)]] as [P, P][]) walk([a, b], 1.5, 0.5, (x, y, dx, dy) => { rod([x, y], z, [x, y], z + 1.1, 0.07, 0xfbfaf6); rod([x, y], z + 1.1, [x + dx * 1.5, y + dy * 1.5], z + 1.1, 0.07, 0xfbfaf6); }); }
    // the kitchens' flat white roof behind it and the small white huts at the eastern end
    block(ccw([[13380, 3580], [13388, 3588], [13403, 3572], [13394.5, 3563]]), 3.6, WHITE, 0xf4f1ea);
    block(rect([13413, 3543], U, 6, 5), 3, WHITE, 0xeeebe3); block(rect([13405, 3556], U, 4, 3), 2.6, 0xe4ded0, 0x9aa0a4);

    // ---- the terrace of white benches among the pines, its walls bulging into alcoves
    { const z = heightAt(13362, 3586); for (let i = 0; i < SCALLOP.length; i++) { const a = SCALLOP[i], b = SCALLOP[(i + 1) % SCALLOP.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 4.4)), dir = (Math.atan2(u[1], u[0]) * 180) / Math.PI;
        for (let k = 0; k < n; k++) { const t = ((k + 0.5) * l) / n, c: P = [a[0] + u[0] * t, a[1] + u[1] * t]; for (const q of thick(arc(c, l / n / 2, dir - 180, dir, 8), 0.5, false)) prism(q, z - 0.4, z + 1.2, plain(TRIM)); } }
      for (const q of [[13358, 3590], [13366, 3589], [13362, 3583], [13369, 3583]] as P[]) table(q, 0xf4f1ea, q[0]); }

    // ---- the pavilions in the garden: an octagon at the heart, four more at the ends of tiled walks
    { const hut = (q: P, r: number) => { const z = heightAt(...q), p = arc(q, r, 22.5, 337.5, 7); for (const w of p) rod(w, z, w, z + 2.8, 0.12, 0xfbfaf6); prism(ccw(p), z + 2.8, z + 3.1, { roof: Roof.HIP, slope: 0.66, wc: TRIM, rc: TILE }); turn(...q, [[z + 4.4, 0.35], [z + 5.3, 0.08]], 0x8a5a40); turn(...q, [[z, r * 0.7], [z + 0.5, r * 0.7]], 0xd9cdb8); };
      const C0: P = [13337, 3604]; for (const q of [[13339.5, 3617], [13325, 3604], [13336, 3591.5], [13350, 3601.5]] as P[]) { const z = heightAt(...C0), u = unit(C0, q), l = Math.hypot(q[0] - C0[0], q[1] - C0[1]), m: P = [(q[0] + C0[0]) / 2, (q[1] + C0[1]) / 2]; prism(ccw(rect(m, u, l - 4, 2.8)), z + 2.5, z + 2.8, { roof: Roof.HIP, slope: 0.5, wc: TRIM, rc: TILE }); for (const e of [-1.2, 1.2]) rod([m[0] - u[1] * e, m[1] + u[0] * e], z, [m[0] - u[1] * e, m[1] + u[0] * e], z + 2.6, 0.1, 0xfbfaf6); hut(q, 2.8); }
      hut(C0, 3.2); hut(GAZEBO, 3); }

    // ---- the playground: climbing frames, swings and a white boat on the red rubber
    playground([13333, 3556], 6, 3101); playground([13342, 3546], 5, 3102);
    { const q: P = [13336, 3551], z = heightAt(...q); if (on(q)) { box(...q, [0.77, 0.64], 5, 2, z, z + 1.1, plain(0x2f6fae, 0xf4f4f0)); box(...q, [0.77, 0.64], 2.4, 1.4, z + 1.1, z + 2.2, plain(0xf4f4f0, 0xd23b2e)); rod(q, z + 2.2, q, z + 4.4, 0.1, 0xf4f4f0); } }

    // ---- the round terrace with its half ring of white iron arches, the fountain at the crossing of the paths
    { const z = heightAt(...RING), p = arc(RING, 8, -5, 185, 8); for (let i = 0; i < p.length; i++) { rod(p[i], z, p[i], z + 2.8, 0.13, 0xfbfaf6); if (i) { const m: P = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2]; rod(p[i - 1], z + 2.8, m, z + 3.8, 0.1, 0xfbfaf6); rod(m, z + 3.8, p[i], z + 2.8, 0.1, 0xfbfaf6); rod(p[i - 1], z + 2.8, p[i], z + 2.8, 0.07, 0x8fb4c8); } } }
    fountain(FOUNTAIN, 2);
    // the flower beds: magenta petunias ringed with white stones
    for (const [x, y, r] of [[13228, 3499, 2.8], [13276, 3526, 2.4], [13263, 3469, 3], [13310, 3487, 2.6]]) if (on([x, y])) turn(x, y, [[heightAt(x, y), r - 0.3], [heightAt(x, y) + 0.3, r - 0.7]], 0xc53d80);
    for (const [x, y, r] of [[13228, 3499, 2.8], [13276, 3526, 2.4], [13263, 3469, 3], [13310, 3487, 2.6]]) for (const q of arc([x, y], r + 0.3, 0, 340, 12)) if (on(q)) turn(...q, [[heightAt(...q), 0.42], [heightAt(...q) + 0.35, 0.25]], 0xf0ede4);

    // ---- the water tower behind the lit name, and the name again on the promenade
    { const q: P = [13303.5, 3672.5], z = heightAt(...q); if (on(q)) { turn(...q, [[z, 2], [z + 2, 1.5], [z + 14, 1.5]], 0xe9e6de); turn(...q, [[z + 14, 1.7], [z + 15.4, 3.4], [z + 16, 3.4]], 0xdcd8ce); turn(...q, [[z + 16, 2.9], [z + 18.4, 2.9]], 0x5b6670); turn(...q, [[z + 18.4, 3.5], [z + 18.9, 3.5], [z + 21, 0.3], [z + 23, 0.08]], 0xe9e6de); } }
    block(ccw([[13285, 3662.5], [13288, 3659], [13301, 3670], [13298, 3673.5]]), 3, 0xe4ded0, 0xbc6a4c, { roof: Roof.HIP, slope: 0.3 });
    board(13291, 3652, heightAt(13291, 3652) + 1.2, "TRT LARA", 1, 0xf4f4f0, 0x2c2f3a);
    board(13323, 3471.5, heightAt(13323, 3471) + 0.8, "TRT LARA", 1, 0xd23b2e, 0xf8f6f0);

    // ---- the gate on the road: two white arches under the red badge, the guard's hut between them, barriers
    { const u: P = [0.77, 0.64], m: P = [13273, 3650], z = heightAt(...m), at = (a: number): P => [m[0] + u[0] * a, m[1] + u[1] * a];
      for (const e of [-4.4, 4.4]) { for (const f of [-3, 3]) box(...at(e + f), u, 1.1, 1.3, z, z + 5.4, plain(TRIM, TRIM)); for (const f of [-2.2, 2.2]) box(...at(e + f), u, 1.2, 1.2, z + 4.6, z + 6.2, plain(TRIM)); box(...at(e), u, 4.6, 1.2, z + 5.6, z + 6.6, plain(TRIM)); rod(at(e - 2.4), z + 1.1, at(e + 1.2), z + 1.1, 0.12, 0xd23b2e); }
      block(rect(at(0), u, 2, 2.4), 3.2, WHITE, 0xd9d4ca, { wall: Wall.GLASS }); board(m[0], m[1] - 1.4, z + 6.8, "TRT", 1, 0xf8f8f6, 0xc8372d); }

    // ---- the sea wall: low white walls bulging out to the sea in half rounds, a bench of green slats in each
    for (let t = 0; t < 204; t += 6.6) {
      const c = off(t + 4.6, 0); if (!on(c)) continue; const z = heightAt(...off(t + 4.6, -2)), dir = (Math.atan2(U[1], U[0]) * 180) / Math.PI;
      for (const q of thick([off(t, 0), off(t + 2.4, 0)], 0.6, false)) prism(q, z - 1, z + 1, plain(TRIM));
      for (const q of thick(arc(c, 2.2, dir - 180, dir, 9), 0.55, false)) prism(q, z - 1.4, z + 0.9, plain(TRIM));
      for (const q of thick(arc(c, 1.6, dir - 160, dir - 20, 7), 0.35, false)) prism(q, z - 0.5, z + 0.55, plain(0x2f5448, 0x3f6a5a));
    }
    // white kiosks and bent white lamps along the promenade
    for (let t = 18; t < 196; t += 24) { const q = off(t, -7.4); if (clear(...q, 1.4)) { block(rect(q, U, 2.4, 1.8), 2.4, TRIM, 0xe6e2d8); canopy(ccw(rect(off(t, -6), U, 2.8, 1.6)), 2.2, 0xf8f6f0); } }
    for (let t = 12; t < 204; t += 19) { const q = off(t, -0.8); if (!on(q)) continue; const z = heightAt(...q); rod(q, z, q, z + 3.2, 0.12, 0xfbfaf6); rod(q, z + 3.2, off(t + 0.8, -1.2), z + 4.4, 0.12, 0xfbfaf6); }

    // ---- the beach: canvas cabanas at the western end, the bar's yellow and red parasols, the lifeguard's chair, the raft off shore
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const q = off(7 + i * 7.4, 6 + j * 7); canopy(rect(q, U, 5.6, 4), 2.7, i % 3 === 1 ? 0x4f6f78 : 0x55605c, { roof: Roof.TENT, slope: 0.18 }); lounger([q[0] - 1.2, q[1]], N); lounger([q[0] + 1.2, q[1] + 0.8], N); }
    for (const [i, [t, o]] of [[118, 23], [121.5, 25], [125, 22.5], [128.5, 25], [132, 23], [144, 23], [147.5, 25], [151, 22.5], [154.5, 25], [158, 23]].entries()) { const q = off(t, o); parasol(q, i < 5 ? 0xf0cc3c : i % 2 ? 0xd9482f : 0xf8f6f0, 1.8); lounger([q[0] + 1.4, q[1] - 0.6], N); }
    { const q = off(96, 25), z = heightAt(...q); if (on(q)) { for (const e of [-0.9, 0.9]) for (const f of [-0.9, 0.9]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.7, q[1] + f * 0.7], z + 3, 0.12, 0x8a6242); box(...q, U, 2.2, 2.2, z + 3, z + 3.3, plain(0xb98a5c)); box(...q, U, 2.4, 2.4, z + 4.8, z + 5, plain(0x8a6242, 0xa8754c)); rod(q, z + 5, q, z + 7.4, 0.08, 0xd9dcdb); box(q[0] + 0.7, q[1], [1, 0], 1.3, 0.1, z + 6.4, z + 7.3, plain(0xd23b2e)); } }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const q = off(92 + i * 2.6, 53 + j * 2.6); box(...q, U, 2.5, 2.5, -0.2, 0.55, plain(0xd9d2b8, 0xe8e2c8)); } box(...off(100.5, 54), U, 4, 0.9, 0.2, 0.8, plain(0xc8372d));

    // ---- people on the walks, the lawns and the sand; the old lamps between the houses
    crowd(ccw([off(20, -8), off(200, -8), off(200, -1), off(20, -1)]), 22, 3110); crowd(ccw([off(40, 4), off(200, 4), off(200, 30), off(40, 30)]), 26, 3111); crowd(ccw([[13230, 3495], [13265, 3525], [13290, 3490], [13255, 3465]]), 7, 3112); crowd(PLAY, 7, 3113);
    for (const [i, q] of ([[13200, 3520], [13222, 3538], [13244, 3556], [13266, 3574], [13316, 3624], [13305, 3615]] as P[]).entries()) lamp([q[0] + hash(i, 3114), q[1]], 3.4);
  },
};
