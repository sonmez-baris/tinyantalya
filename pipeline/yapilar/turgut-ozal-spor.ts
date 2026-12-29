// The Turgut Özal sports hall by Göksu and Seyhan Caddesi: two halls of white walls between dark red pilasters under a deep blue
// fascia with the name, grey-green sheet roofs between white strips, a red stair tower at the southern corner, a stepped grey roof
// going down between the halls, brick-red paving, a blue wall with white railings round it. Measured on OpenStreetMap, satellite
// pictures of 2026, Street View of September 2024 and a drone photograph.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { inside } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The halls' western corner, the direction of their long sides (to the north-east) and across them (to the south-east). */
const O: P = [-2101.5, 4189.7], U: P = [0.826, 0.564], V: P = [0.564, -0.826];
const at = (s: number, t: number): P => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
const R = (s0: number, s1: number, t0: number, t1: number): P[] => ccw([at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]);

const ZONE = ccw([[-2117, 4199], [-2092, 4141], [-2088, 4123], [-2066, 4122], [-2036, 4139.5], [-1988, 4168], [-1986, 4174], [-2047, 4239.5], [-2060, 4240], [-2112, 4204]]);
const WHITE = 0xf1efea, MAROON = 0x8d3446, BLUE = 0x2b64ad, BLUE_DARK = 0x214f8c, SAGE = 0x8f9c8a, STRIP = 0xecebe2, PANE = 0x34475a;

export const turgutOzalSpor: Resort = {
  name: "Turgut Ozal Spor Salonu", zone: ZONE,
  decks: [{ p: R(-6, 76, -5, 76), out: 4 }],
  lots: [
    { l: [[-2030, 4141], [-1992, 4165]], full: 0.95 }, { l: [[-2064, 4126], [-2040, 4137]], full: 0.6 },
    { l: [at(72, 46), at(72, 62)], full: 0.6 },
  ],
  lamps: [[[-2113, 4197], [-2079, 4139]], [[-1990, 4174], [-2045, 4236]], [[-2070, 4125], [-2040, 4141], [-1993, 4169]]],
  tree(x, y, _r, k) { return inside(R(-2, 72, -2, 58), x, y) || inside(R(10, 30, 56, 76), x, y) ? null : k < 0.2 ? "cypress" : "leaf"; },

  ground({ paint, way }) {
    paint(ZONE, C.BRICKS);
    way([[-2063, 4238.5], [-2113.5, 4203.5]], 4, C.PAVERS);
    paint(ccw([[-2071, 4137], [-2062, 4130], [-2057, 4136], [-2066, 4143]]), C.LAWN);
    way([at(72, 2), at(72, 40)], 2, C.PAVERS);
    way([[-2028, 4138.5], [-1990, 4163]], 5.5, C.ASPHALT); way([[-2066, 4124], [-2038, 4137]], 5.5, C.ASPHALT);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, crowd, bush, rail } = s, g = heightAt(...at(35, 30));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (s0: number, s1: number, t0: number, t1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(R(s0, s1, t0, t1), g + z0, g + z1, flat(wc, rc, o));
    /** The long side from p to q as seen from outside: a point m metres along it, `o` out from the wall. */
    const side = (p: P, q: P) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return { u, l, to: (m: number, o = 0): P => [p[0] + u[0] * m + u[1] * o, p[1] + u[1] * m - u[0] * o] }; };
    /** White wall with maroon pilasters every few metres and two rows of windows between them. */
    const facade = (p: P, q: P, h: number, rows: number[], seed: number) => {
      const e = side(p, q), n = Math.max(1, Math.round(e.l / 6.2)), bay = e.l / n;
      for (let k = 0; k <= n; k++) box(...e.to(k * bay, 0.25), e.u, 1.05, 0.6, g - 1, g + h - 1.9, flat(MAROON));
      for (let k = 0; k < n; k++) for (const [j, z] of rows.entries()) {
        const q0 = e.to((k + 0.5) * bay, 0.1), lit = (k * 7 + j * 3 + seed) % 5 === 0;
        box(...q0, e.u, 2.1, 0.14, g + z, g + z + 1.7, flat(PANE, PANE, { airy: true, neon: lit ? 0xffd48a : undefined })); box(...e.to((k + 0.5) * bay, 0.18), e.u, 0.14, 0.1, g + z, g + z + 1.7, flat(0xd8dcde, undefined, { airy: true }));
        box(...e.to((k + 0.5) * bay, 0.15), e.u, 2.35, 0.2, g + z - 0.16, g + z, flat(0xd2d0c8, undefined, { airy: true }));
      }
    };
    /** The blue fascia round a hall, a little proud of its walls. */
    const fascia = (p: P[], h: number) => { const q = ccw(p); for (let i = 0; i < q.length; i++) { const e = side(q[i], q[(i + 1) % q.length]); box(...e.to(e.l / 2, 0.25), e.u, e.l + 0.9, 0.7, g + h - 1.9, g + h, flat(BLUE, BLUE_DARK, { bright: true })); } };
    /** A shallow gable of sage sheet between two white strips. */
    const roof = (s0: number, s1: number, t0: number, t1: number, z: number, rise: number) => {
      const mid = (t0 + t1) / 2, k = rise / ((t1 - t0) / 2), half = (a: number, b: number, sign: number, c: number, from: number) => {
        const p = R(s0 + 0.6, s1 - 0.6, a, b), q = at(0, from), plane: [number, number, number] = [V[0] * k * sign, V[1] * k * sign, g + z - (V[0] * q[0] + V[1] * q[1]) * k * sign];
        prism(p, g + z - 0.4, g + z + rise + 0.3, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: c, rc: c, plane });
      };
      half(t0 + 0.6, mid, 1, SAGE, t0); half(mid, t1 - 0.6, -1, SAGE, t1);
      for (const [a, b, sign, from] of [[t0 + 2.6, t0 + 7.6, 1, t0 - 2.5], [t1 - 8.4, t1 - 2.6, -1, t1 + 2.5]] as [number, number, number, number][]) half(a, b, sign, STRIP, from);
    };

    // ---- the great hall
    const hall = R(0, 70, 0, 44);
    prism(hall, g - 1.5, g + 12.2, flat(WHITE, 0x9aa596, { roof: Roof.FLAT }));
    facade(at(0, 0), at(0, 40), 12.2, [1.4, 5.6], 1); facade(at(0, 44), at(36, 44), 12.2, [6.4], 2); facade(at(70, 0), at(0, 0), 12.2, [1.4, 5.6], 3);
    fascia(hall, 12.6); roof(0, 70, 0, 44, 13.1, 1.6);
    for (let k = 0; k < 10; k++) { slab(5 + k * 6.4, 7.4 + k * 6.4, 0.6, 2.4, 13.1, 14.4, 0xb9bec1, 0xd6d9da); slab(5.6 + k * 6.4, 6.8 + k * 6.4, -0.2, 0.8, 12.6, 13.8, 0x8d9396); }
    // ---- the smaller hall, the same coat
    const small = R(36, 70, 47, 70);
    prism(small, g - 1.5, g + 10.4, flat(WHITE, 0x9aa596, { roof: Roof.FLAT }));
    facade(at(36, 47), at(36, 70), 10.4, [1.2, 4.8], 4); facade(at(36, 70), at(70, 70), 10.4, [1.2, 4.8], 5);
    fascia(small, 10.8); roof(36, 70, 47, 70, 11.2, 1);

    // ---- the names on the blue: toward Seyhan Caddesi and toward Göksu Caddesi
    const name = (p: P, q: P, size: number, z: number) => {
      const e = side(p, q), cell = size / PPM / e.u[0], rise = size / PPM / CP, text = "TURGUT OZAL SPOR SALONU", l = wide(text) * cell + 2;
      box(...e.to(e.l / 2, 0.75), e.u, l, 0.2, g + z, g + z + 2, flat(BLUE, BLUE_DARK, { bright: true, sign: { text, colours: [0xfdfdfb], cell, rise, left: 1, up: (2 - 5 * rise) / 2 } }));
    };
    name(at(1, 44), at(35, 44), 1.25, 10.6); name(at(0, 2), at(0, 36), 0.95, 10.6);

    // ---- the red stair tower at the southern corner, its little windows one over another
    slab(-1.2, 4, 37.5, 45.5, -1, 14.4, MAROON, 0xa34a5c); slab(-1.5, 4.3, 37.2, 45.8, 14.4, 14.9, 0x9a3f51, 0xb05a6a);
    for (let z = 2; z < 12; z += 3.4) for (const [p, u] of [[at(-1.3, 41.5), V], [at(1.4, 45.6), U]] as [P, P][]) box(...p, u, 1, 0.14, g + z, g + z + 1.6, flat(0xdfe6ea, PANE, { airy: true }));
    // ---- between the halls: a low flat roof with panels, the grey steps of roof that come down to the street, the doors' blue hoods
    slab(4, 36, 43.8, 50, -1, 7, WHITE, 0x9b9e9a, { roof: Roof.FLAT });
    for (let k = 0; k < 11; k++) slab(8 + k * 2.4, 9.8 + k * 2.4, 45, 48.6, 7.8, 8.1, 0x6e7a8c, 0x3a4560);
    for (let k = 0; k < 7; k++) slab(12, 35.8, 50 + k * 1.4, 51.4 + k * 1.4, -1, 5.6 - k * 0.72, 0xa8a8a4, k % 2 ? 0x8f908e : 0x9c9d9a);
    facade(at(4, 50), at(12, 50), 8.2, [1, 4], 7);
    for (const [s0, t] of [[6, 50.3], [-0.2, 20]] as [number, number][]) { if (t > 44) slab(s0, s0 + 5, t, t + 1.6, 3, 3.6, BLUE, BLUE_DARK); else slab(-1.8, 0, t, t + 5, 3, 3.6, BLUE, BLUE_DARK); }
    // the white annex with its grey roof before them
    prism(R(10.5, 27.5, 59, 73), g - 1, g + 3.8, { wall: Wall.SCHOOL, wc: WHITE, rc: 0x9a9c9c, floor: 3.4, roof: Roof.FLAT }); slab(10.8, 18, 59.3, 72.7, 3.8, 4.3, 0xd9d8d2, 0xe6e4dc);

    // ---- the taxi rank's kiosk and the fans' buffet at the southern corner
    { const q: P = [-2081.5, 4133], z = heightAt(...q), u: P = [0.53, -0.85]; box(...q, u, 11, 8, z, z + 3.2, { wall: Wall.GLASS, wc: 0x8d3a3a, rc: 0xe9e6de, floor: 3.2 }); box(...q, u, 12.2, 9.2, z + 3.2, z + 3.7, flat(0xb9403c, 0xe6e2da)); box(q[0] + 1.5, q[1] - 3, u, 4, 3, z + 3.7, z + 4.1, flat(0x3f6fa8, 0x4f86c6)); }
    for (let k = 0; k < 5; k++) car(-2076.5 + k * 5.4, 4124.6 + k * 2.6, [0.87, 0.49], 3000 + k, 0xf0c022);

    // ---- the wall in blue with white railings on top, along the streets
    const fence: P[] = [[-2064, 4238.4], [-2115, 4199.5], [-2090, 4157], [-2084, 4146]];
    for (const l of [fence, [[-2048, 4237], [-1988.5, 4173.5]] as P[]]) {
      for (let i = 0; i + 1 < l.length; i++) { const e = side(l[i], l[i + 1]), z = heightAt(...e.to(e.l / 2)); box(...e.to(e.l / 2), e.u, e.l, 0.45, z - 1, z + 1.1, flat(BLUE, BLUE_DARK)); for (let m = 0; m < e.l; m += 3) box(...e.to(m), e.u, 0.16, 0.16, z + 1.1, z + 2.3, flat(0xf4f4f0, 0xf4f4f0, { airy: true })); }
      rail(l.map(([x, y]): P => [x, y]), 0xf4f4f0, 0.07);
    }
    for (const [p, q] of [[at(4, 76), at(36, 76)]] as [P, P][]) { const e = side(p, q); for (let m = 2; m < e.l; m += 4.4) { box(...e.to(m), e.u, 3.6, 0.3, g + 0.4, g + 2.3, flat([0xb9a27c, 0x2b64ad, 0xc23b32][Math.round(m) % 3], undefined, { airy: true })); rod(e.to(m), g, e.to(m), g + 0.5, 0.1, 0x3a3f45); } }
    for (const q of [[-1996, 4181], [-2008, 4194], [-2020, 4207], [-2032, 4220]] as P[]) bush(...q, 1.3, 2900 + q[0]);
    turn(...at(-5, 12), [[g, 0.25], [g + 9, 0.14]], 0xd9dcdb);
    crowd(ccw([at(-6, 14), at(-2, 14), at(-2, 34), at(-6, 34)]), 8, 2910); crowd(ccw([at(13, 58), at(34, 58), at(34, 66), at(13, 66)]), 7, 2911);
  },
};
