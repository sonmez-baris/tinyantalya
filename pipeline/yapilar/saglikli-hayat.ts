// The Kepez healthy-life centre on 2433 Sokak, south-east of the mosque: an old two-storey house of pale mauve render with white
// quoins under red tiles, a long range towards the street and two shorter ones behind, in a garden of fan palms and pines behind a low
// mauve wall with white railings, its screening banner along it. Measured on satellite pictures of 2026 and Street View of September 2024.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { walk } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The front range's back western corner, along it (east-north-east) and back from it. */
const O: P = [-2387.1, 3775.7], U: P = [0.858, 0.514], V: P = [-0.514, 0.858];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const ZONE = ccw([[-2404, 3787.5], [-2398, 3756], [-2383, 3753], [-2367, 3761.5], [-2343, 3777], [-2346, 3786], [-2361.5, 3805.5], [-2390, 3796]]);
const WALL = 0xdcc8c4, QUOIN = 0xf2ece6, TILE = 0xb07262, FRAME = 0xf4f2ec, PANE = 0x35424f;
const EAVES = 6.7;

export const saglikliHayat: Resort = {
  name: "Kepez Saglikli Hayat Merkezi", zone: ZONE,

  ground({ paint, way }) {
    paint(ZONE, C.GARDEN);
    paint(ccw([[-2404, 3787], [-2399, 3758], [-2385, 3756], [-2386, 3774], [-2396, 3786]]), C.PAVERS);
    paint(R(-2, 33.5, 6.6, 10), C.PAVERS);
    way([at(16, -9.5), at(19, -13), at(27, -15)], 3, C.PAVERS); way([at(0, -10.6), at(30, -10.6)], 2, C.PAVE);
  },

  shapes(s) {
    const { box, prism, rod, rail, palm, tree, bush, heightAt, person, car } = s, g = heightAt(...at(15, -3));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A block with its tiled hip roof. */
    const range = (u0: number, u1: number, v0: number, v1: number, h: number) => { prism(R(u0, u1, v0, v1), g - 1, g + h, flat(WALL)); prism(R(u0, u1, v0, v1), g + h, g + h + 0.25, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.42, wc: QUOIN, rc: TILE }); };
    /** Twin windows on both floors along the side from p to q, air-conditioners under some; white stones up its two corners. */
    const front = (p: P, q: P, h: number) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.max(1, Math.round(l / 3.9));
      const on = (t: number, o: number, w: number, z0: number, z1: number, c: number, neon?: number) => box(p[0] + u[0] * t + u[1] * o, p[1] + u[1] * t - u[0] * o, u, w, 0.12, g + z0, g + z1, flat(c, c, { airy: true, neon }));
      for (let k = 0; k < n; k++) for (const [f, z] of [1, 4].entries()) {
        const t = ((k + 0.5) / n) * l, lit = (k * 3 + f) % 5 === 1 ? 0xffd48a : undefined;
        on(t, 0.07, 1.9, z - 0.12, z + 1.75, FRAME); for (const e of [-0.45, 0.45]) on(t + e, 0.14, 0.72, z, z + 1.62, PANE, lit);
        if ((k + f) % 2) box(p[0] + u[0] * (t + 1.25) + u[1] * 0.3, p[1] + u[1] * (t + 1.25) - u[0] * 0.3, u, 0.8, 0.35, g + z - 0.25, g + z + 0.35, flat(0xdfe2e3));
      }
      for (const t of [0.22, l - 0.22]) for (let z = 0; z < h - 0.3; z += 0.9) on(t, 0.1, z % 1.8 < 0.5 ? 0.55 : 0.35, z, z + 0.5, QUOIN);
    };

    // ---- the front range with its porch, the two ranges behind, the flat link between them
    range(0, 31.7, -9, 0, EAVES);
    range(-1.2, 18, 3, 6.5, 6.2); range(23, 32, 2.4, 6.6, 6.2);
    prism(R(1, 31, 0, 3.2), g - 1, g + 5.8, flat(WALL, 0x6d6a6c));
    front(at(0, -9), at(31.7, -9), EAVES);
    front(at(0, 0), at(0, -9), EAVES); front(at(-1.2, 6.5), at(-1.2, 3), 6.2);
    box(...at(17.5, -10.1), U, 4.4, 2.2, g + 3, g + 3.3, flat(QUOIN, TILE)); for (const u of [15.7, 19.3]) rod(at(u, -11), g - 0.4, at(u, -11), g + 3, 0.12, QUOIN); box(...at(17.5, -9.1), U, 2.2, 0.2, g, g + 2.6, flat(0x6b4a38));
    for (const [u, v] of [[9, -3], [23, -4.5], [27.5, -3]]) box(...at(u, v), U, 0.7, 0.7, g + 7.4, g + 9.2, flat(0xd9c8c0, 0x8a4a3a));
    box(...at(-1.4, -2), V, 3, 2, g - 0.5, g + 3.2, flat(0x8a6a60, 0x7a5048));

    // ---- the mauve wall with its piers and white railings, the white gate, the screening banner
    const street: P[] = [[-2397, 3756.6], [-2383, 3753.8], [-2367, 3762.3], [-2344, 3777.3]];
    const gate = (x: number) => x > -2383 && x < -2378;
    for (let i = 0; i + 1 < street.length; i++) walk([street[i], street[i + 1]], 2.6, 1.3, (x, y, dx, dy) => { const z = heightAt(x, y); if (!gate(x)) box(x, y, [dx, dy], 2.66, 0.35, z - 0.8, z + 1.1, flat(WALL, 0xe6d6d0)); box(x + dx * 1.3, y + dy * 1.3, [dx, dy], 0.45, 0.45, z - 0.8, z + 1.9, flat(0xd2bcb8, QUOIN)); });
    rail(street, FRAME, 0.05);
    for (let k = 0; k < 10; k++) { const q: P = [-2382.8 + k * 0.5, 3753.9 + k * 0.26], z = heightAt(...q); rod(q, z, q, z + 1.9, 0.05, FRAME); }
    { const p: P = [-2366.3, 3762.4], q: P = [-2354.8, 3769.9], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], z = heightAt(...p), cell = 0.55 / PPM / u[0], rise = 0.55 / PPM / CP, x = (p[0] + q[0]) / 2 + u[1] * 0.35, y = (p[1] + q[1]) / 2 - u[0] * 0.35;
      box(x, y, u, wide("KETEM") * cell + 4, 0.1, z + 0.7, z + 0.7 + 6.6 * rise, flat(0xf6f6f2, 0xf6f6f2, { bright: true, sign: { text: "KETEM", colours: [0xc8372d], cell, rise, left: 2, up: 0.7 * rise } })); }
    const back: P[] = [[-2404, 3787.4], [-2390, 3795.7], [-2361.8, 3805], [-2346.3, 3785.6], [-2344, 3777.3]];
    for (let i = 0; i + 1 < back.length; i++) walk([back[i], back[i + 1]], 3, 1.5, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 3.06, 0.3, z - 0.8, z + 1.5, flat(WALL, 0xe6d6d0)); });
    // the rusty frame over the yard to the west
    { const f: P[] = [[-2401.5, 3773], [-2398.6, 3774.8], [-2391, 3762.2], [-2393.8, 3760.5]]; for (const q of f) { const z = heightAt(...q); rod(q, z, q, z + 2.6, 0.08, 0x8a4f34); } for (let i = 0; i < 4; i++) { const a = f[i], b = f[(i + 1) % 4]; rod(a, heightAt(...a) + 2.6, b, heightAt(...b) + 2.6, 0.08, 0x8a4f34); } }

    // ---- fan palms along the street side, pines at the eastern end, shrubs under the wall, a car in the yard, people at the door
    for (const [x, y, h] of [[-2381.5, 3760, 11], [-2375.5, 3764, 10], [-2369, 3766.5, 8.5], [-2386.5, 3766, 7]]) palm([x, y], h, 7800 + Math.round(x), 2.4);
    for (const [x, y, r] of [[-2357, 3773, 3.6], [-2351, 3778, 3.8], [-2358, 3780.5, 3], [-2347.5, 3782, 2.6], [-2353, 3788, 3.2], [-2358.5, 3796, 2.6]]) tree([x, y], r, "pine", 7820 + Math.round(x));
    for (const [x, y, r] of [[-2392, 3788.5, 2], [-2384, 3757.5, 1.6], [-2364, 3766, 2.2]]) tree([x, y], r, "leaf", 7840 + Math.round(x));
    for (let t = 2; t < 30; t += 2.4) bush(...at(t, -12.6), 0.7, 7860 + Math.round(t));
    car(-2394, 3769, [0.48, -0.88], 7880, 0xe8e9eb);
    for (const [u, v] of [[16, -11.8], [18.5, -12.6]]) person(...at(u, v), 7890 + u);
  },
};
