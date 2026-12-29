// The Antalya Library on 3700. Sokak (the Kepez library at Pinarbasi, 2023): a glass drum of four storeys between white ring slabs
// under a broad round roof with a great glass skylight, the name on the band over the doors, two three-storey wings of white frames
// and rust-red wooden slats under open trellises, broad steps and a striped forecourt.
// Plan off satellite images of 2026; looks from Street View (Sep 2024) and the municipality's photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** The building's own axes from the middle of the skylight: `u` to the right along the back wall, `v` out to the street. */
const O: P = [-5244.5, -695], U: P = [0.872, 0.49], V: P = [0.49, -0.872];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const quad = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
/** The drum's middle and the radius of its glass; the bearing of its front, in degrees from the x axis. */
const DRUM = at(1, 1), R = 14.2, FRONT = -60.7;

const WHITE = 0xf6f4ee, GLASS = 0x2b3a48, SLAT = 0xa35a32, ROOF = 0xc9c5bb;
const zone = ccw([at(-34, 24.5), at(33, 24.5), at(33, -26), at(26, -40), at(-26, -40), at(-34, -28)]);

export const kutuphane: Resort = {
  name: "Antalya Kutuphanesi", zone,
  decks: [{ p: quad(-30, 30, -28, 22), out: 6 }],
  lamps: [[at(-30, 23), at(30, 23)]],
  tree: (x, y, r) => (inside(quad(-32, 28, -36, 24), x, y) ? null : r < 1.6 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PLAZA);
    // the forecourt's dark stripes run from the steps to the street
    for (let u = -26; u <= 28; u += 2.8) way([at(u, 3), at(u, 24)], 1.1, C.CONCRETE);
    way([at(-33, 23.4), at(33, 23.4)], 2.2, C.SIDEWALK);
    paint(quad(27.5, 33, -26, 2), C.LAWN); paint(quad(-34, -27.5, -26, 12), C.PAVERS);
    paint(quad(-30, 26, -39, -26), C.PARKING);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, bush, plant, flags, rooms, person, clear } = s, g = heightAt(...DRUM);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(u0, u1, v0, v1), g + z0, g + z1, flat(wc, rc, o));
    const ring = (r: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(arc(DRUM, r, 0, 352.5, 47), g + z0, g + z1, flat(wc, rc, o));
    const BASE = 1.2;
    // ---- the plinth and the curved steps up to the doors
    slab(-25.5, 27.4, -23.6, 3.2, -1, BASE, 0xd9d4c8, 0xe3ded2);
    for (let k = 6; k >= 0; k--) prism(ccw(arc(DRUM, R + 2 + k * 0.62, FRONT - 56, FRONT + 56, 24)), g - 1 - k * 0.01, g + BASE - k * 0.19, flat(0xc9c3b6, k % 2 ? 0xded9ce : 0xebe7dd));
    // ---- the drum: a glazed hall, the band with the name over the doors, three floors of dark glass between white rings
    ring(R - 0.3, BASE, 5.4, GLASS);
    for (let a = 0; a < 360; a += 9) { const q = (r: number): P => [DRUM[0] + Math.cos((a * Math.PI) / 180) * r, DRUM[1] + Math.sin((a * Math.PI) / 180) * r]; rod(q(R - 0.15), g + BASE, q(R - 0.15), g + 5.2, 0.07, 0xb9c3c9); }
    ring(R + 1.1, 4.8, 6.3, WHITE, 0xe9e6de, { bright: true });
    for (const [f, z] of [6.3, 10.1, 13.9].entries()) {
      ring(R - 0.2, z, z + 3.8, GLASS, ROOF);
      ring(R + 0.25, z + 3, z + 3.8, WHITE, 0xf8f6f0, { bright: true });
      // the rail before the glass, its bars set this way and that
      for (let a = 0; a < 360; a += 3.6) { const t = (a * Math.PI) / 180, x = DRUM[0] + Math.cos(t) * (R + 0.1), y = DRUM[1] + Math.sin(t) * (R + 0.1), k = Math.round(a / 3.6) + f * 7; box(x, y, [-Math.sin(t), Math.cos(t)], k % 3 ? 0.34 : 0.75, 0.14, g + z + 0.05, g + z + (k % 2 ? 0.95 : 0.65), flat(0xe4e2da, 0xe4e2da, { airy: true })); }
      for (let a = 4; a < 360; a += 8) { const t = (a * Math.PI) / 180, q: P = [DRUM[0] + Math.cos(t) * (R - 0.08), DRUM[1] + Math.sin(t) * (R - 0.08)]; rod(q, g + z + 0.2, q, g + z + 3.3, 0.05, 0x76858f); }
      rooms(arc(DRUM, R - 0.2, FRONT - 100, FRONT + 100, 16), g + z + 1, 1, 3.8, 3.4, 0.5);
    }
    rooms(arc(DRUM, R - 0.3, FRONT - 90, FRONT + 90, 14), g + BASE + 0.4, 1, 3.8, 3.4, 0.8);
    // the name, a word to each side of the front, tangent to the band
    for (const [text, turnBy] of [["ANTALYA", -26], ["KUTUPHANESI", 12]] as [string, number][]) {
      const t = ((FRONT + turnBy) * Math.PI) / 180, u: P = [-Math.sin(t), Math.cos(t)], size = 1.5, cell = size / PPM / u[0], long = (breadth(text) + 2) * cell;
      box(DRUM[0] + Math.cos(t) * (R + 1.9), DRUM[1] + Math.sin(t) * (R + 1.9), u, long, 0.3, g + 4.4, g + 7, flat(WHITE, WHITE, { bright: true, sign: { text, colours: [0x15181c], cell, rise: size / PPM / CP, left: cell, up: 0.3 } }));
    }
    // the doors in their dark frame
    { const t = (FRONT * Math.PI) / 180, u: P = [-Math.sin(t), Math.cos(t)], q = (r: number): P => [DRUM[0] + Math.cos(t) * r, DRUM[1] + Math.sin(t) * r]; box(...q(R + 0.1), u, 5.6, 0.5, g + BASE, g + 4.7, flat(0x1b2027, 0x23282e)); for (const e of [-1.4, 0, 1.4]) box(q(R + 0.4)[0] + u[0] * e, q(R + 0.4)[1] + u[1] * e, u, 0.12, 0.1, g + BASE, g + 4, flat(0xc9d2d6)); box(...q(R + 0.6), u, 6, 1.4, g + 4.2, g + 4.55, flat(0x3a4046)); }
    // the broad white roof and the skylight on it
    ring(R + 0.8, 17.7, 19.1, WHITE, 0xe9e6de, { bright: true }); ring(R - 0.2, 19.1, 19.35, ROOF, ROOF);
    const sky = arc(O, 9.6, 0, 345, 24);
    prism(arc(O, 10.3, 0, 345, 24), g + 19.3, g + 20, flat(0xe4e2da, 0xeeece6));
    turn(...O, [[g + 20, 9.5], [g + 20.7, 8.4], [g + 21.6, 5.6], [g + 22.2, 2.6], [g + 22.4, 0.3]], 0x6f8fa8, Tex.LEAD);
    for (let k = 0; k < 12; k++) { const p = sky[k * 2], m: P = [O[0] + (p[0] - O[0]) * 0.59, O[1] + (p[1] - O[1]) * 0.59]; rod(p, g + 20.1, m, g + 21.75, 0.08, 0xdfe6ea); rod(m, g + 21.75, O, g + 22.5, 0.08, 0xdfe6ea); }
    // ---- the block behind the drum, its plant
    slab(-13.5, 13.5, -23.4, -2, BASE, 13.4, WHITE, ROOF, { roof: Roof.FLAT });
    for (let k = 0; k < 4; k++) slab(-12.5 + k * 0.3, -6.5 + k * 0.3, -19 + k * 3.4, -17.4 + k * 3.4, 13.4, 14.4, 0x8d9499, 0xb9c0c4);
    plant(quad(-4, 12, -22, -16), g + 13.4, 4, 2211);
    // ---- the wings: three floors of white frame, red slats and windows; trellises on their roofs
    for (const [u0, u1] of [[-24.6, -12], [13.4, 26.6]]) {
      slab(u0, u1, -23.4, 2, BASE, 13.6, WHITE, ROOF, { roof: Roof.FLAT });
      for (let f = 0; f < 3; f++) {
        const z0 = BASE + 0.45 + f * 4, z1 = z0 + 3.35;
        // towards the street: slats, two windows, slats
        for (const [p, q, wood] of [[0.7, 4, 1], [4.3, 6.5, 0], [6.9, 9.1, 0], [9.4, 12, 1]] as [number, number, number][]) {
          const a = u0 < 0 ? u0 + p : u1 - q, b = u0 < 0 ? u0 + q : u1 - p;
          slab(a, b, 2, 2.2, z0, z1, wood ? SLAT : GLASS, WHITE);
          if (wood) for (let c = a + 0.35; c < b - 0.1; c += 0.6) slab(c, c + 0.16, 2.2, 2.32, z0, z1, 0x7a3d22, WHITE); else slab((a + b) / 2 - 0.08, (a + b) / 2 + 0.08, 2.2, 2.3, z0, z1, 0xaab6bd, WHITE);
        }
        // the outer side of the western wing
        if (u0 < 0) for (let v = -22.4; v < -1; v += 4.2) { slab(u0 - 0.2, u0, v, v + 1.6, z0, z1, SLAT, WHITE); for (let c = v + 0.3; c < v + 1.5; c += 0.55) slab(u0 - 0.3, u0 - 0.2, c, c + 0.15, z0, z1, 0x7a3d22, WHITE); slab(u0 - 0.2, u0, v + 1.9, v + 3.7, z0 + 0.2, z1 - 0.2, GLASS, WHITE); }
      }
      rooms([at(u0 + 1, 2.3), at(u1 - 1, 2.3)], g + BASE + 0.6, 3, 4, 3.4, 0.35);
      slab(u0, u1, 1.4, 2.4, 13.2, 14, WHITE); slab(u0 - 0.3, u0 + 0.5, -23.4, 2.4, 13.2, 14, WHITE);
      // the trellis: a frame on thin posts, laths across it
      for (let v = -22.6; v <= 1.6; v += 8.05) for (const u of [u0 + 0.4, (u0 + u1) / 2, u1 - 0.4]) rod(at(u, v), g + 13.6, at(u, v), g + 16.6, 0.11, 0xe4e4de);
      for (let v = -22.8; v <= 1.9; v += 1.55) slab(u0 + 0.2, u1 - 0.2, v, v + 0.3, 16.6, 16.85, 0xc4c2ba, 0xe9e7e0, { airy: true });
      for (const u of [u0 + 0.2, (u0 + u1) / 2 - 0.2, u1 - 0.6]) slab(u, u + 0.4, -22.8, 2.2, 16.3, 16.6, 0xb4b2aa, 0xdddbd4, { airy: true });
    }
    // ---- shrubs along the street, flags, the cars behind, people on the steps
    for (let u = -31; u <= 31; u += 1.9) if (u < -13 || u > 16) { bush(...at(u, 21.6), 0.8, 2220 + Math.round(u)); }
    for (let v = -24; v <= 0; v += 3.4) bush(...at(29.5, v), 0.9, 2260 + Math.round(v));
    flags([at(-20, 9), at(-14, 11)], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]);
    for (let u = -27, k = 0; u < 23; u += 2.9, k++) if (hash(k, 2231) < 0.65) { const q = at(u, -32); if (clear(...q, 1.2)) car(...q, V, 2240 + k); }
    for (let k = 0; k < 9; k++) person(...at(-9 + hash(k, 2232) * 24, 18.5 + hash(k, 2233) * 4), 2250 + k);
  },
};
