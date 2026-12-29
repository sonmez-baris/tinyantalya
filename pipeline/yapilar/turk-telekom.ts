// The telephone company's house on Seyhan Caddesi, north-east of the mosque: a tall white block of four floors framed in dark grey,
// a lattice mast with its aerials standing over its southern end, and behind it the works yard: ranks of white vans, cable drums and
// pallets, open sheds, a red-roofed store, the gatehouse and two flagpoles; cypresses and pines screen it from the street and the
// mosque. Measured on OpenStreetMap, satellite pictures of 2026 and Street View of September 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

/** The block's western corner, along it (south-south-east) and across it (east-north-east). */
const O: P = [-2402, 3877.6], L: P = [0.515, -0.857], W: P = [0.857, 0.515];
const at = (u: number, v: number): P => [O[0] + L[0] * u + W[0] * v, O[1] + L[1] * u + W[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
const LONG = 24.8, DEEP = 15.6, HIGH = 13.6;

const ZONE = ccw([[-2415, 3874], [-2397.5, 3863], [-2383.5, 3836], [-2378, 3828], [-2368, 3834], [-2345, 3848], [-2325, 3860], [-2334.7, 3876], [-2350, 3886], [-2348.5, 3908], [-2356, 3910], [-2374, 3897.5], [-2390, 3888.5]]);
const WHITE = 0xedece8, GREY = 0x565a62, PANE = 0x34414e, STEEL = 0xb4b9bd;
/** Where the vans stand, and whether nose to the north-east or across. */
const VANS: [number, number, boolean][] = [
  [-2387.5, 3885.4, true], [-2386.6, 3883.1, true], [-2385.3, 3880.7, true], [-2383.6, 3878, true], [-2381.8, 3875.6, true],
  [-2364.4, 3885, true], [-2362.8, 3882.4, true], [-2366.2, 3872.2, true], [-2364.8, 3869.6, true], [-2359.4, 3875.6, true], [-2358, 3873, true],
  [-2374.6, 3868, false], [-2371.8, 3866.8, false], [-2366.4, 3864.2, false], [-2357, 3869.5, true], [-2375.2, 3860.6, true],
];

export const turkTelekom: Resort = {
  name: "Turk Telekom Seyhan Caddesi", zone: ZONE,

  ground({ paint }) {
    paint(ZONE, C.ASPHALT);
    paint(R(-3, LONG + 4, -6, 0), C.GARDEN); paint(R(-5, 0, 0, DEEP), C.PAVERS);
    paint(ccw([[-2368, 3836], [-2345, 3849], [-2326, 3861], [-2337, 3873], [-2372, 3849]]), C.CONCRETE);
  },

  shapes(s) {
    const { add, box, prism, rod, turn, rail, car, tree, heightAt, person } = s, g = heightAt(...at(12, 8));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the block: white render, dark grey piers at the corners and a grey cornice, narrow windows in ranks
    const body = R(0, LONG, 0, DEEP);
    prism(body, g - 1, g + HIGH, flat(WHITE, 0xd9d6cc));
    for (let i = 0; i < 4; i++) { const a = body[i], b = body[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      box((a[0] + b[0]) / 2 - u[1] * 0.1, (a[1] + b[1]) / 2 + u[0] * 0.1, u, l + 0.1, 0.45, g + HIGH - 0.4, g + HIGH + 0.55, flat(GREY, 0x6c7078));
      if (u[0] <= 0.05) continue;
      for (const t of [0.45, l - 0.45]) box(a[0] + u[0] * t + u[1] * 0.14, a[1] + u[1] * t - u[0] * 0.14, u, 0.9, 0.3, g - 1, g + HIGH, flat(GREY));
      for (let t = 3.4, k = 0; t < l - 2; t += 3.7, k++) for (const [f, z] of [1.2, 4.6, 8, 11].entries()) if ((k + f) % 4 !== 3) box(a[0] + u[0] * t + u[1] * 0.08, a[1] + u[1] * t - u[0] * 0.08, u, k % 2 ? 0.9 : 1.6, 0.12, g + z, g + z + 1.4, flat(PANE, PANE, { airy: true, neon: (k * 2 + f) % 5 === 1 ? 0xffd48a : undefined }));
    }
    // on the roof: the plant room, sheet shelters over the equipment, the yellow gantry
    box(...at(7, 10), L, 5, 4.4, g + HIGH, g + HIGH + 2.2, flat(0xdcd9d0, 0xc8c4b8));
    for (const [u, v, l, w] of [[17, 4, 9, 3.4], [14.5, 11.5, 7, 3], [21, 10, 4, 4]]) prism(R(u - l / 2, u + l / 2, v - w / 2, v + w / 2), g + HIGH + 1.1, g + HIGH + 1.3, { wall: Wall.PLAIN, wc: 0xaaa89a, rc: 0xc6c2b0, roof: Roof.METAL, airy: true });
    for (const v of [1, 6.5]) for (const u of [2, 8]) rod(at(u, v), g + HIGH, at(u, v), g + HIGH + 1.8, 0.08, 0xc9a23a);
    for (const v of [1, 6.5]) rod(at(2, v), g + HIGH + 1.8, at(8, v), g + HIGH + 1.8, 0.1, 0xc9a23a);
    // the porch with its steps on the yard side of the southern end
    box(...at(LONG + 1.3, DEEP - 3.2), W, 5, 2.6, g - 0.5, g + 3.4, flat(0x9fb3be, GREY)); box(...at(LONG + 3, DEEP - 3.2), W, 3, 1.2, g - 0.5, g + 0.5, flat(0xbdb9b0, 0xd2cec4));

    // ---- the mast: four legs drawing together, braced floor by floor, aerials and dishes, a red lamp at the tip
    { const c = at(20.5, 4.5), top = HIGH + 27, leg = (i: number, z: number): P => { const r = 2.1 - 1.45 * ((z - HIGH) / (top - HIGH)); return [c[0] + (i === 0 || i === 3 ? -r : r), c[1] + (i < 2 ? -r : r)]; };
      for (let k = 0; k < 9; k++) { const z0 = HIGH + k * 3, z1 = z0 + 3, red = k % 3 === 2 ? 0xc4473a : STEEL; for (let i = 0; i < 4; i++) { rod(leg(i, z0), g + z0, leg(i, z1), g + z1, 0.11, red); rod(leg(i, z0), g + z0, leg((i + 1) % 4, z1), g + z1, 0.05, red); rod(leg(i, z1), g + z1, leg((i + 1) % 4, z1), g + z1, 0.05, red); } }
      for (const [z, r] of [[top - 1.5, 1.4], [top - 4.6, 1.5], [top - 8, 1.7]]) for (let i = 0; i < 4; i++) box(c[0] + [r, 0, -r, 0][i], c[1] + [0, r, 0, -r][i], i % 2 ? [1, 0] : [0, 1], 0.55, 0.22, g + z - 1.2, g + z + 0.9, flat(0xf0f1f2, 0xd8dadc));
      for (const [z, dx, dy] of [[top - 11, 1.6, -1], [top - 14, -1.2, -1.6]]) turn(c[0] + dx, c[1] + dy, [[g + z, 0.2], [g + z + 0.5, 0.75], [g + z + 1, 0.2]], 0xe4e6e8);
      rod(c, g + top, c, g + top + 3, 0.07, STEEL); add({ k: "lamp", x: c[0], y: c[1], b: g + top + 2.6, h: 0.4, warm: true }); }

    // ---- the yard: vans, cable drums and pallets, the sheds and the red-roofed store
    for (const [i, [x, y, across]] of VANS.entries()) { const u: P = across ? W : L, z = heightAt(x, y); box(x, y, u, 4.6, 2, z + 0.45, z + 1.9, flat(0xf4f5f6, 0xfbfbfc)); box(x + u[0] * 2.75, y + u[1] * 2.75, u, 1, 1.9, z + 0.45, z + 1.3, flat(0xeef0f2)); box(x + u[0] * 2.32, y + u[1] * 2.32, u, 0.1, 1.7, z + 1.25, z + 1.8, flat(PANE)); for (const d of [-1.5, 1.9]) for (const e of [-0.85, 0.85]) box(x + u[0] * d - u[1] * e, y + u[1] * d + u[0] * e, u, 0.75, 0.3, z - 0.05 + 0.02 * (i % 2), z + 0.65, flat(0x23262b)); }
    for (let j = 0; j < 7; j++) for (let k = 0; k < 6; k++) { const h = hash(j, k, 791); if (h < 0.3) continue; const q: P = [-2383.5 + k * 2.3 + j * 1.1, 3846.5 + j * 1.7 + k * 0.9 - (k > 3 ? 1 : 0)]; if (h > 0.75) turn(...q, [[g, 0.75], [g + 0.9, 0.75]], 0xd8d6cf); else box(...q, W, 1.3, 1, g, g + 0.5 + h, flat(h > 0.55 ? 0xc9b48a : 0xdedbd2)); }
    for (let k = 0; k < 6; k++) rod([-2357 + k * 0.6, 3891.5 - k * 1.5], g + 0.5, [-2350 + k * 0.6, 3895.7 - k * 1.5], g + 0.5, 0.18, 0x8a5a3c);
    for (const [i, p] of ([[[-2372.8, 3894.8], [-2354.3, 3906], [-2351, 3900.5], [-2369.5, 3889.3]], [[-2369.8, 3846.1], [-2351.4, 3857.3], [-2345.6, 3847.8], [-2364, 3836.5]], [[-2351.9, 3864.7], [-2334.7, 3875.4], [-2325.3, 3860.3], [-2342.5, 3849.6]]] as P[][]).entries()) {
      const q = ccw(p), z = heightAt(...q[0]);
      if (i === 0) { for (const c of q) rod(c, z - 0.4, c, z + 3.6, 0.1, 0x6b7074); prism(q, z + 3.6, z + 3.9, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xc9cbc9, rc: 0xe8e8e2, airy: true }); }
      else { prism(q, z - 0.6, z + 3.8, flat(0xcfcbc2)); prism(q, z + 3.8, z + 4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.3, wc: 0x8a8f94, rc: i === 1 ? 0x9a4a50 : 0x9ea3a8 }); }
    }
    for (const [x, y, w, l] of [[-2379, 3835.5, 3.2, 9], [-2373.5, 3839, 3.2, 9]]) { const z = heightAt(x, y); box(x, y, L, l, w, z - 0.5, z + 2.8, flat(0xd8d2c4, y > 3837 ? 0xd5d1c6 : 0x9a5a50)); }

    // ---- the gate: the grey gatehouse, the two flags, the white wall with its red-brown railings
    { const q: P = [-2374.8, 3889.5], z = heightAt(...q); box(...q, W, 4.6, 3.4, z - 0.5, z + 2.8, flat(0x8a929c)); box(...q, W, 5.2, 4, z + 2.8, z + 3, flat(0x6c737c, 0x7a828c)); box(q[0] - W[1] * 1.75, q[1] + W[0] * 1.75, W, 1.8, 0.1, z + 1, z + 2.2, flat(PANE)); }
    for (const [i, q] of ([[-2379.8, 3891.8], [-2377.4, 3893.2]] as P[]).entries()) { const z = heightAt(...q); rod(q, z, q, z + 9, 0.09, 0xe4e6e6); if (i) add({ k: "flag", x: q[0], y: q[1], t: z + 8.8, g: 1.5 }); else box(q[0] + 0.8, q[1], W, 1.6, 0.08, z + 7.4, z + 8.6, flat(0xf2f2f0, 0xf2f2f0, { airy: true })); }
    const walls: P[][] = [[[-2414.5, 3874.2], [-2390, 3888.2], [-2386, 3890.6]], [[-2372.5, 3898], [-2357, 3908.8]], [[-2414.5, 3874.2], [-2398, 3863.5], [-2384, 3836.5], [-2378.5, 3829]]];
    for (const l of walls) { for (let i = 0; i + 1 < l.length; i++) walk([l[i], l[i + 1]], 2.6, 1.3, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.66, 0.3, z - 0.8, z + 1, flat(0xe4e2dc, 0xf0eee8)); box(x + dx * 1.3, y + dy * 1.3, [dx, dy], 0.4, 0.4, z - 0.8, z + 1.8, flat(0xe4e2dc)); }); rail(l, 0x8a4a40, 0.05); }

    // ---- cypresses and pines before the northern end and along the mosque's side, a tree in the yard
    for (const [u, v, r] of [[-4, 1.5, 2], [-5.5, 7, 1.7], [-3, 13, 2.6], [-6, 11, 1.6]]) tree(at(u, v), r, v > 12 ? "pine" : "cypress", 7900 + Math.round(u * 3 + v));
    for (let k = 0; k < 9; k++) tree(at(2 + k * 3.6, -3.2 - (k % 2) * 1.2), 1.7 + (k % 3) * 0.4, k % 3 === 0 ? "pine" : "cypress", 7920 + k);
    tree([-2366, 3878.5], 3.2, "leaf", 7940); tree([-2388.5, 3891.5], 2.2, "leaf", 7941);
    for (const [x, y] of [[-2377, 3884], [-2368, 3866], [-2361, 3892], [-2371, 3848]] as P[]) s.lamp([x, y], 5);
    car(-2397, 3848.5, L, 7950); for (const [x, y] of [[-2370, 3880], [-2378, 3870], [-2361, 3861]]) person(x, y, 7960 + x);
  },
};
