// The Skoda dealer (Vimsa) east of the Hampton: one long hall in dark grey cladding, two bands of solar panels over two thirds of its
// roof, a pale stretch with a lift head, the showroom with its white frame and green line at the road end; forecourt full of new cars,
// the bare field behind with rows of white hire cars. Plan off satellite pictures of 2026, walls off Street View of March 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import { rect, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const DARK = 0x46494f, ROOF = 0x5c5f64, PALE = 0xd9d3c5, WHITE = 0xf3f3ef, GREEN = 0x58b947, GLASS = 0x45606e, PANE = 0x6d8fa0;
/** The hall's axes: s metres east along it from its south-western corner, t metres north. */
const U: P = [0.9966, -0.0817], N: P = [0.0817, 0.9966], F = (s: number, t: number): P => [3552.9 + U[0] * s + N[0] * t, 5127.7 + U[1] * s + N[1] * t];
const quad = (s0: number, s1: number, t0: number, t1: number) => ccw([F(s0, t0), F(s1, t0), F(s1, t1), F(s0, t1)]);
const zone = ccw([[3546, 5120.5], [3665, 5118.7], [3668, 5165], [3664, 5197], [3541, 5196], [3546, 5168]]);

export const skoda: Resort = {
  name: "Skoda Vimsa", zone,
  lots: [
    // along the wall before the hall and on the forecourt
    { l: [[3563, 5122.6], [3640, 5121]], full: 0.3 }, { l: [[3649.5, 5124], [3649.5, 5156]], full: 0.8 }, { l: [[3660, 5124], [3660, 5156]], full: 0.7 },
  ],
  edges: [{ l: [[3547, 5121], [3643, 5119.6]], kind: "wall", h: 1.6, c: 0x56595f }, { l: [[3652, 5119.4], [3665, 5119.2], [3668, 5164]], kind: "fence", h: 1.3 }],
  // the forecourt and the south yard are lit
  lamps: [[[3654.6, 5124], [3654.6, 5158]], [[3566, 5121.8], [3640, 5120.2]]],
  tree: (_x, y, r) => (y < 5192 ? null : r < 1.4 ? "bush" : "leaf"),

  ground({ paint }) {
    paint(zone, C.EARTH);
    paint(ccw([[3546, 5120.5], [3665, 5118.7], [3668, 5159], [3546, 5163]]), C.CONCRETE);
    paint(ccw([[3647, 5121], [3666, 5120.6], [3668, 5158], [3648, 5159]]), C.PAVERS);
    paint(ccw([[3630, 5167], [3655, 5166], [3655, 5181], [3630, 5181]]), C.GRAVEL);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, solar, plant, board, car, palm } = s, g = heightAt(...F(46, 14));
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const flat = (s0: number, s1: number, t0: number, t1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => box(...F((s0 + s1) / 2, (t0 + t1) / 2), U, s1 - s0, t1 - t0, g + z0, g + z1, plain(wc, rc, o));
    /** A panel on the long south wall. */
    const face = (s0: number, s1: number, z0: number, z1: number, wc: number, proud = 0.2, o: Partial<Prism> = {}) => flat(s0, s1, -proud, 0, z0, z1, wc, wc, { bright: true, ...o });

    // ---- the hall: dark cladding, a flat roof behind a low upstand, the pale stretch toward the showroom
    prism(quad(0, 92, 0, 28.5), g - 1, g + 10.4, { wall: Wall.PLAIN, wc: DARK, rc: ROOF, roof: Roof.FLAT, bright: true });
    prism(quad(58.5, 72.5, 0.4, 28.1), g + 10.4, g + 10.55, plain(PALE));
    for (const [a, b, c, d] of [[0, 92, 0, 0.5], [0, 92, 28, 28.5], [0, 0.5, 0, 28.5]]) flat(a, b, c, d, 10.4, 11.2, 0x6a6e74);
    // the glazed bay near the eastern end and the small windows along the south side
    face(67, 82, 0.6, 8.4, GLASS); for (let a = 68.8; a < 81; a += 1.9) face(a, a + 0.14, 0.6, 8.4, 0xaebcc4, 0.3); for (const z of [3, 5.6]) face(67, 82, z, z + 0.16, 0xaebcc4, 0.3);
    for (const a of [20, 22.4, 34, 36.4, 44, 50, 56]) face(a, a + 1.9, 5, 6.4, PANE, 0.25, hash(a, 9301) < 0.5 ? { neon: 0xffd48a } : {});
    for (const a of [8, 61]) face(a, a + 3.2, -0.5, 3.6, 0x2d3035, 0.3);
    // two bands of panels, three fields each
    for (const [t0, t1] of [[2.6, 12.8], [14.6, 25.8]]) for (const [a, b] of [[2.4, 20], [21.4, 39], [40.4, 57.4]]) { flat(a, b, t0, t1, 10.4, 10.55, 0x3a4048); solar(quad(a, b, t0, t1), g + 10.5, U, 1.9); }
    flat(64, 73, 14, 21, 10.5, 13.2, 0xd6d2c8, 0xe4e0d6); for (const a of [64.5, 67.5, 70.5]) flat(a, a + 2.4, 22, 26, 10.5, 11.5, 0x8d979c, 0xc9ced0);
    plant(quad(74, 90, 3, 25), g + 10.4, 5, 9302);

    // ---- the showroom at the road end: a white frame round tall glass, the green line under its top, the door in a green frame
    flat(91.6, 93.2, -0.4, 28.9, 10.2, 11.6, WHITE, WHITE, { bright: true });
    flat(92, 92.6, 1, 21, 0, 8.8, GLASS, GLASS, { bright: true, neon: 0x8a7a50 }); flat(92.2, 92.8, 0, 28.5, 8.8, 9.2, GREEN);
    for (let t = 2.8; t < 20; t += 2) flat(92.5, 92.7, t, t + 0.14, 0, 8.8, 0xc9d4d8);
    flat(92.5, 93, 9, 13, 0, 4, GREEN); flat(92.8, 93.1, 9.6, 12.4, 0, 3.6, 0x2b3540);
    flat(92, 93, 21, 28.5, 0, 10.4, WHITE, WHITE, { bright: true });
    board(...F(86, 6), g + 11.3, "SKODA VIMSA", 1, WHITE, 0x1d4a34);

    // ---- the totem by the road, new cars in the colours of the make, a palm or two
    { const q: P = [3662, 5123]; prism(ccw(rect(q, [1, 0], 3, 0.9)), g - 0.3, g + 11, plain(WHITE, WHITE, { bright: true })); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.2832; box(q[0] + Math.cos(a) * 1, q[1] - 0.6, [1, 0], 0.5, 0.15, g + 8.4 + Math.sin(a) * 1.3, g + 9 + Math.sin(a) * 1.3, plain(GREEN, GREEN, { neon: GREEN })); } board(3662, 5122.3, g + 4.6, "SKODA", 1, 0x23282e, WHITE); }
    for (const [k, c] of [0xd9762e, 0x2f5f9e, 0xf4f4f2, 0x2b2f34].entries()) car(3655, 5126 + k * 7, [0.99, -0.08], 9310 + k, c);
    // the hire cars parked on the field, all white
    for (let k = 0; k < 8; k++) for (const [y, n] of [[5171, 0], [5176.4, 8]]) car(3634 + k * 2.6, y - k * 0.13, N, 9340 + n + k, 0xf4f4f2);
    for (const [x, y] of [[3666, 5162], [3548, 5160]]) palm([x, y], 8, x + y, 2.4);
    rod([3641, 5124], g, [3641, 5124], g + 7, 0.14, 0xb9c1c5);
  },
};
