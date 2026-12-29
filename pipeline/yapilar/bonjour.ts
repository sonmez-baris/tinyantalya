// The petrol station beside Izzet Dogan Is Merkezi on the side road of Gazi Bulvari: a flat white canopy of ribbed sheet with a steel
// lattice round its edge on dark splayed columns, a two-storey cafe block behind it and a vaulted roof from the one to the other.
// Plan off satellite pictures of 2026, fronts off Street View of February and September 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const WHITE = 0xf2f1ec, STEEL = 0x2f3033, BROWN = 0x54433a, PANEL = 0xe4e2da, SLATE = 0x6a625c, TAN = 0xb89b78, ROOF = 0x948a80;
const CANOPY = ccw([[2685.9, 4186.9], [2703.3, 4185.9], [2704.1, 4201.1], [2685.9, 4202.4]]);
const CAFE = ccw([[2700.6, 4208.6], [2710, 4208.6], [2710.2, 4222.2], [2701.4, 4222.3]]);
const zone = ccw([[2667, 4180.4], [2713, 4179], [2712.5, 4236], [2699, 4236], [2680, 4205], [2667, 4187]]);

export const bonjour: Resort = {
  name: "Bonjour petrol istasyonu", zone,
  tree: (x, y, r) => (inside(CAFE, x, y) || y < 4224 ? null : r < 1.4 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.CONCRETE);
    way([[2668.5, 4186], [2681, 4207], [2699, 4235]], 4.2, C.BRICKS);
    for (const [a, b] of [[[2683.5, 4181.6], [2692.5, 4181.4]], [[2695.5, 4181.4], [2701, 4181.2]]] as [P, P][]) way([a, b], 2.4, C.LAWN);
    // the worn lane of the forecourt
    way([[2707.5, 4180], [2708, 4197], [2712, 4210]], 2.4, C.PAVERS);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, car, bush, turn, palm } = s, g = heightAt(2695, 4194);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the canopy: white soffit and sheet, ribs across it, the lattice of dark steel standing round the edge
    prism(CANOPY, g + 5.6, g + 6.5, plain(0xdcd9d0, WHITE, { airy: true }));
    // its lamps light the forecourt at night, round its edges and before the cafe
    for (const [x, y] of [[2684.6, 4189], [2684.6, 4199], [2694.5, 4184.4], [2704.8, 4189], [2705, 4199], [2697, 4205]] as P[]) s.lamp([x, y], 4.6, false);
    for (const x of [2690.4, 2694.8, 2699.2]) box(x, 4194.2, [1, 0], 0.25, 15, g + 6.5, g + 6.62, plain(0xc9c7bf));
    CANOPY.forEach((a, i) => {
      const b = CANOPY[(i + 1) % CANOPY.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.5), at = (k: number): P => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
      rod(a, g + 6.5, b, g + 6.5, 0.14, STEEL); rod(a, g + 7.7, b, g + 7.7, 0.14, STEEL);
      for (let k = 0; k < n; k++) rod(at(k), g + (k % 2 ? 7.7 : 6.5), at(k + 1), g + (k % 2 ? 6.5 : 7.7), 0.09, STEEL);
    });
    // pairs of columns that lean apart, on raised islands where the pumps stand
    for (const x of [2690.3, 2699]) {
      box(x, 4193.6, [0, 1], 10.5, 1.7, g - 0.2, g + 0.3, plain(0xbfb9ad, 0xd8d2c4));
      for (const y of [4190.4, 4196.8]) for (const e of [-1, 1]) rod([x + e * 0.35, y], g, [x + e * 0.8, y], g + 5.6, 0.2, BROWN);
      for (const y of [4192.4, 4194.8]) { box(x, y, [1, 0], 0.5, 0.8, g + 0.3, g + 1.9, plain(0xe9e7e1, 0xc8372d, { neon: 0x8a8a80 })); box(x, y - 0.42, [1, 0], 0.4, 0.1, g + 1.1, g + 1.6, plain(0x2b3540)); }
    }

    // ---- the cafe block: dark panels below, white ones above, glass and coloured stripes to the forecourt
    prism(CAFE, g - 1, g + 4, { wall: Wall.STONE, wc: SLATE, rc: ROOF, roof: Roof.FLAT, floor: 3 });
    prism(CAFE, g + 4, g + 8.4, { wall: Wall.STONE, wc: PANEL, rc: ROOF, roof: Roof.FLAT, floor: 3, bright: true });
    const face = (x0: number, x1: number, z0: number, z1: number, wc: number, proud = 0.2, o: Partial<Prism> = {}) => box((x0 + x1) / 2, 4208.6 - proud / 2, [1, 0], x1 - x0, proud, g + z0, g + z1, plain(wc, wc, { bright: true, ...o }));
    face(2702.9, 2707.6, -0.5, 3.6, 0x3c5260, 0.3, { neon: 0xffd48a }); face(2705.2, 2705.35, -0.5, 3.6, WHITE, 0.35);
    face(2707.8, 2710.1, -0.5, 6.4, TAN, 0.4); face(2702.8, 2707.6, 4.6, 6.6, 0x4f7f9c, 0.3, { neon: 0x8a7a50 });
    for (const [k, c] of [0x3f9a4f, 0xf0c33c, 0x2f6fae, 0x3f9a4f].entries()) face(2700.8 + k * 0.48, 2701.2 + k * 0.48, 0, 6.2, c, 0.3);
    box(2705.3, 4219.8, [1, 0], 4.2, 2.4, g + 8.4, g + 9.4, plain(0xd8b868, 0xe8ca7c)); rod([2709, 4212], g + 8.4, [2709, 4212], g + 12.4, 0.08, 0x8d979c);
    for (let k = 0; k < 5; k++) box(2700.4, 4209.6 + k * 2.6, [0, 1], 1.6, 0.4, g + 2.2 + (k % 2), g + 3 + (k % 2), plain(0xc3cacd, 0xe4e6e7));

    // ---- the vaulted roof between canopy and cafe, five flat strips of it
    { const a: P = [2696.6, 4199.8], b: P = [2704.1, 4199.2], c: P = [2710, 4208.8], d: P = [2700.6, 4208.8], mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      for (let k = 0; k < 6; k++) {
        const t0 = k / 6, t1 = (k + 1) / 6, z = 6.4 + Math.sin(((t0 + t1) / 2) * 2.6) * 1.8;
        prism(ccw([mix(a, d, t0), mix(b, c, t0), mix(b, c, t1), mix(a, d, t1)]), g + z, g + z + 0.45, plain(0x4a3f38, 0xdfddd6, { airy: true }));
      } }

    // ---- the pole with its board at the corner, the red hose cabinet, shrubs, cars
    { const x = 2672.4, y = 4185.6; rod([x, y], g, [x, y], g + 11, 0.3, 0x8d979c); box(x, y, [0.55, 0.83], 4.6, 0.5, g + 11, g + 17, plain(0x3a3f46, 0x5a6068, { bright: true })); box(x + 0.2, y - 0.2, [0.55, 0.83], 3.8, 0.5, g + 11.6, g + 16.4, plain(0xe9e7e1, 0xf4f2ec, { bright: true, neon: 0x9aa0a8 })); }
    box(2693.6, 4181.2, [1, 0], 1.1, 0.6, g, g + 1.5, plain(0xc8372d));
    // the two rubbish bins on the pavement, the young tree and the palm by the cafe
    for (const y of [4213.2, 4215.6]) box(2681.6, y, [0.55, 0.83], 1.9, 1.3, g, g + 1.6, plain(0xbfc3c4, 0x9aa0a4));
    s.tree([2686.5, 4212], 1.6, "leaf", 9220); palm([2704.5, 4226.6], 8, 9221, 2.3);
    for (const [x, y] of [[2707.6, 4186], [2707.8, 4190.5]]) turn(x, y, [[g, 0.35], [g + 0.9, 0.08]], 0xe8641c);
    for (let k = 0; k < 6; k++) bush(2684.4 + k * 3, 4181.6 - (k % 2) * 0.3, 0.9, 9200 + k);
    turn(2694.4, 4182.4, [[g, 0.16], [g + 3, 0.1]], 0x6a5a48);
    car(2693.4, 4191.6, [0.06, 1], 9210); car(2701.6, 4195.4, [0.05, 1], 9211, 0xf4f4f2); car(2708.4, 4225.6, [0.05, 1], 9212); car(2682.5, 4204, [0.55, 0.83], 9213, 0xf4f4f2); car(2708.6, 4207, [0.3, 1], 9214, 0xe4e6e7);
  },
};
