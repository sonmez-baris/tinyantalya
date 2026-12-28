// The open dune between Topkapı Palace and Mardan Palace: a yard at its top where minibuses wait among heaps of earth, the grove, sandy tracks and
// an old dark wall running down it, and the public beach with its kiosks, canvas shelter, boardwalk, boat hut and concrete jetty. Satellite, 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { curve, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f5f3, TAXI = 0xf2c230;
const OLD_WALL: P[] = [[17979, 6775], [18006, 6733], [18029, 6701], [18057, 6671], [18079, 6651]];
/** The yard at the top, and where low scrub lies on the sand. */
const YARD: P[] = ccw([[17935, 6992], [17968, 6995], [17968, 6940], [17984, 6925], [17984, 6874], [17972, 6862], [17952, 6848], [17943, 6846]]);
const SCRUB = [[[18068, 6668], [18085, 6690], [18096, 6718], [18086, 6722], [18070, 6700]], [[18092, 6680], [18112, 6690], [18106, 6704], [18090, 6696]], [[18034, 6722], [18048, 6716], [18060, 6736], [18044, 6744]]] as P[][];

export const dune: Resort = {
  name: "dune", zone: ZONES.dune,
  edges: [{ l: OLD_WALL, kind: "wall", h: 1.3, c: 0x5b554d, cap: 0x6f6a62, w: 0.8 }, { l: [[18131, 6649], [18137, 6640], [18144, 6628]], kind: "fence", h: 1, c: 0x8a6a48 }],
  tree: (x, y, r, k) => (y < 6668 || inside(YARD, x, y) && x < 17964 ? null : r < 1.6 ? "bush" : k < 0.75 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(ccw(dune.zone), C.DUNE);
    paint(YARD, C.LOOSE);
    paint(ccw([[17946, 6846], [17975, 6864], [17996, 6840], [18002, 6798], [18034, 6758], [18046, 6726], [18006, 6736], [17978, 6776], [17963, 6812]]), C.LOOSE);
    paint(ccw([[18006, 6732], [18046, 6728], [18066, 6700], [18086, 6736], [18106, 6712], [18132, 6668], [18150, 6660], [18110, 6640], [18062, 6664]]), C.LOOSE);
    for (const p of SCRUB) paint(curve(p, 4), C.GROVE);
    // the beach
    paint(ccw([[18102, 6562], [18057, 6640], [18080, 6656], [18112, 6664], [18150, 6666], [18170, 6648], [18189, 6597], [18215, 6520], [18140, 6500]]), C.SAND);
    // tracks worn down to it
    way([[18060, 6797], [18090, 6767], [18108, 6735], [18122, 6700], [18135, 6675], [18144, 6656], [18150, 6640], [18155, 6630]], 7, C.LOOSE);
    way([[17962, 6842], [17977, 6782], [17998, 6752], [18016, 6731], [18043, 6685], [18064, 6648], [18080, 6640], [18112, 6652], [18140, 6655]], 5, C.PATH);
    // the chequered floor before the kiosk, the boardwalk, a slab left in the sand
    paint(ccw([[18098.6, 6624.6], [18104.3, 6627.5], [18109.3, 6621], [18103, 6616.8]]), C.PAVE);
    way([[18068, 6616.5], [18096, 6631], [18112, 6640], [18135, 6652]], 2.4, C.BOARDS);
    paint(ccw([[18018, 6747], [18022, 6750], [18025, 6746], [18021, 6743]]), C.APRON);
  },

  shapes(s) {
    const { box, prism, turn, rod, car, coach, lorry, block, palm, lamp, shade, plain, person, tree, heightAt, on, clear } = s;
    const park = (l: [number, number, number, number, number?][], seed: number) => { for (const [i, [x, y, a, b, c]] of l.entries()) car(x, y, unit([0, 0], [a, b]), seed + i, c); };
    // ---- the yard: minibuses in two ranks, cars and a taxi under the trees, a lorry, stacked pipes, a digger among the heaps
    for (const [x, y] of [[17942, 6962.6], [17944.8, 6965], [17949.4, 6968], [17953.8, 6969]]) coach(x, y, [-0.3, 0.95], 6.4, WHITE);
    for (const [x, y, a, b] of [[17945.5, 6949.2, 1, 0.2], [17947, 6935, 1, 0.15], [17948, 6932, 1, 0.15], [17960, 6938.8, 1, 0.15], [17977.3, 6934.5, 0.15, -1]]) coach(x, y, unit([0, 0], [a, b]), 6.2, WHITE);
    park([[17945.5, 6945, 1, 0.2, 0x8a2f2c], [17947, 6939.4, 1, 0.15, WHITE], [17949, 6928.8, 1, 0.15, WHITE], [17949, 6925, 1, 0.15], [17965, 6945.5, 0.15, -1, WHITE], [17976, 6944.5, 0.15, -1, 0x3a4350], [17980.2, 6929.5, 0.15, -1, WHITE], [17981, 6921, 0.15, -1, TAXI], [17972.4, 6925, 0.4, -0.9], [17960.5, 6925, 0.1, 1, WHITE], [17957, 6890.5, 0.1, 1, WHITE], [17958, 6884.5, 0.2, 1, 0xb23a34], [17959, 6878, 0.3, 1]], 7100);
    lorry(17965.5, 6989, [0, -1], 4.6, 0x8a6a55);
    for (let k = 0; k < 7; k++) { const x = 17942.5 + k * 1.8, z = heightAt(x, 6992); if (on([x, 6992])) { box(x, 6992 + k * 0.18, [0.2, -1], 7, 1.2, z, z + 1.1, plain(0x8d979c, 0xc3cacd)); box(x + 0.4, 6992 + k * 0.18, [0.2, -1], 6, 0.9, z + 1.1, z + 1.9, plain(0x6d7378, 0xb9bec1)); } }
    { const x = 17950, y = 6978, z = heightAt(x, y), Y = 0xe9b326; if (on([x, y])) { for (const e of [-1.1, 1.1]) box(x + e * 0.5, y + e * 0.87, [0.87, -0.49], 4.2, 0.6, z, z + 0.8, plain(0x3a3d40, 0x55585c)); box(x, y, [0.87, -0.49], 2.8, 2.4, z + 0.8, z + 2, plain(Y, 0xf0c33c)); rod([x + 1, y - 0.5], z + 1.6, [x + 3.4, y - 2], z + 3.8, 0.28, Y); rod([x + 3.4, y - 2], z + 3.8, [x + 5, y - 3], z + 0.6, 0.22, Y); } }
    const heaps: [number, number, number][] = [[17940, 6980, 3.2], [17955, 6983, 4.4], [17961, 6978, 3], [17948, 6988, 2.4], [17956.5, 6947, 3.6], [17962, 6946, 3.2], [17950, 6916, 3.4], [17946, 6906, 2.6], [17944, 6894, 2.4], [17945, 6880, 3], [17946, 6866, 2.6], [17949, 6854, 2.2], [17966, 6828, 2], [18093, 6662, 2.2], [18086, 6668, 1.6]];
    for (const [x, y, r] of heaps) if (on([x, y])) { const z = heightAt(x, y); turn(x, y, [[z, r], [z + r * 0.3, r * 0.62], [z + r * 0.55, 0.15]], hash(Math.round(x), 7110) < 0.5 ? 0xb39a74 : 0x9a8466, Tex.PLAIN); }
    block(ccw([[17966.6, 6846.8], [17973, 6850.4], [17975, 6847], [17968.6, 6843.4]]), 2.6, WHITE, 0x55585c, { wall: Wall.PLAIN });
    // the long rusty beam lying on the sand
    { const x = 17986, y = 6820, z = heightAt(x, y); box(x, y, unit([17983, 6813], [17990, 6828]), 17, 0.9, z, z + 0.8, plain(0x4a3f38, 0x5b4d42)); }
    // ---- scrub
    for (const [i, p] of SCRUB.entries()) for (let k = 0; k < 14; k++) { const x = p[0][0] + (hash(i, k, 7120) - 0.3) * 24, y = p[0][1] + (hash(i, k, 7121) - 0.1) * 30; if (inside(p, x, y) && on([x, y])) tree([x, y], 0.6 + hash(i, k, 7122), "bush", 7130 + i * 20 + k); }
    // ---- the kiosks behind the boardwalk: white roofs over dark red fronts
    for (const q of [[[18094.6, 6629.3], [18098.6, 6624.6], [18104, 6627.2], [18100, 6633]], [[18104.6, 6635.7], [18107.5, 6631], [18113, 6634], [18110, 6638.7]]] as P[][]) block(ccw(q), 3, 0x7a3b42, 0xf4f2ea, { wall: Wall.PLAIN });
    // the canvas shelter round three sides of its yard
    for (const q of [[[18096.4, 6610.7], [18103, 6600], [18108, 6603], [18101.4, 6613.2]], [[18105.7, 6608.6], [18108.6, 6603.5], [18117, 6610.7], [18114.6, 6614.3]], [[18112.5, 6620], [18118, 6609.6], [18123, 6612.5], [18117.5, 6622.5]]] as P[][]) { const p = ccw(q), z = heightAt(...p[0]); if (!on(p[0])) continue; prism(p, z + 2.8, z + 3.2, { roof: Roof.TENT, slope: 0.3, wc: 0xe9e2d4, rc: 0xf4efe2 }); for (const [x, y] of p) rod([x, y], z, [x, y], z + 2.8, 0.13, 0x7a3b42); }
    for (const [a, b] of [[[18096.4, 6610.7], [18101.4, 6613.2]], [[18105.7, 6608.6], [18114.6, 6614.3]], [[18112.5, 6620], [18117.5, 6622.5]]] as P[][]) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, z = heightAt(x, y); if (on([x, y])) box(x, y, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5, z, z + 2.6, plain(0x7a3b42, 0x8a4a50)); }
    // ---- by the eastern wall: the grey house, the boat hut on the water's edge with its deck
    block(ccw([[18159.6, 6634], [18163.6, 6625], [18169, 6628], [18165.7, 6636.4]]), 3.2, 0xd9d4ca, 0xc9ced1, { wall: Wall.PLAIN });
    { const p = ccw([[18168.6, 6617], [18171.8, 6610.7], [18177.5, 6613.6], [18174, 6619.4]]), z = heightAt(18173, 6615); if (on(p[0])) { prism(p, z + 2.8, z + 3.1, { roof: Roof.HIP, slope: 0.45, wc: 0x8a7a68, rc: 0x8a7a68 }); for (const [x, y] of p) rod([x, y], z, [x, y], z + 2.8, 0.16, 0x5a4632); prism(ccw([[18171, 6611], [18174.6, 6604.4], [18178.6, 6606.6], [18175.4, 6613]]), 0.2, Math.max(0.9, z), plain(0x8a6242, 0xb98a5c)); } }
    for (const [x, y, c] of [[18167.6, 6616, WHITE], [18170, 6607, WHITE], [18184.5, 6598.5, WHITE]]) if (on([x, y])) { const z = Math.max(0.1, heightAt(x, y)); box(x, y, [0.6, -0.8], 4.6, 1.8, z, z + 0.7, plain(c, 0xc9ced1)); }
    // the concrete jetty
    if (on([18108, 6553])) prism(ccw([[18100.7, 6564], [18112.4, 6541], [18115.3, 6542.4], [18103.4, 6565.2]]), -0.6, 1.1, plain(0xa59f93, 0xd9d3c6));
    // ---- cars and vans on the sand
    coach(18117, 6647.6, [0.87, 0.47], 6.4, WHITE);
    park([[18086.4, 6632, 0.4, -0.9, 0xb23a34], [18093.6, 6637, 0.4, -0.9, WHITE], [18110, 6655.6, 0.9, 0.3, 0x3a4350], [18156, 6648.6, 1, 0.1, WHITE], [18156.4, 6645.8, 1, 0.1, WHITE], [18157.6, 6643, 1, 0.1], [18156.6, 6630.4, 0.4, -0.9, 0xb23a34], [18159.4, 6631.2, 0.4, -0.9, WHITE], [18160.8, 6625.8, 0.3, -1, WHITE]], 7200);
    for (const [i, [x, y, c]] of [[18124.6, 6590.8, 0xf8f6f0], [18151.4, 6599.6, 0xe8a0a8], [18085, 6600, 0xf8f6f0]].entries()) shade([x, y], [0.5, -0.87], "round", c, 7210 + i);
    for (const [i, q] of ([[18081, 6613], [18112, 6626.5], [18070, 6621]] as P[]).entries()) if (on(q) && clear(...q, 0.6)) palm(q, 5 + i);
    walk([[18072, 6620], [18134, 6653]], 16, 4, (x, y) => lamp([x, y], 4));
    for (const [i, q] of ([[18090, 6618], [18109, 6629], [18112, 6598], [18128, 6592], [18143, 6600], [18149, 6601], [18166, 6608], [18076, 6590], [18133, 6622], [18165, 6601]] as P[]).entries()) if (on(q) && clear(...q, 0.5)) person(...q, 7300 + i);
  },
};
