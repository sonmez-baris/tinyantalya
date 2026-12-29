// The Çelebi Sultan Mehmed mosque on Seyhan Caddesi, built in the Ottoman manner: white stone under dark lead domes. A great dome on
// a windowed drum over a square hall, a half dome towards Mecca and small domes at the corners; two slender minarets with one balcony
// each and pointed slate caps; before it a courtyard ringed with a domed arcade and a tall portal; an octagonal ablution fountain, a
// red-brown kiosk, patterned paving, white balustrades. Measured on satellite pictures of 2026, Street View of September 2024, photographs.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { inside } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";

/** Under the great dome; the direction towards Mecca (south-east) and, from it, to the north-east. Everything is (u, v) in these. */
const O: P = [-2422.6, 3812.4], U: P = [0.853, -0.522], V: P = [0.522, 0.853];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const ZONE = ccw([[-2484, 3836], [-2497, 3809], [-2490, 3789], [-2440, 3751], [-2431, 3773], [-2405, 3788.5], [-2372, 3808], [-2383, 3835], [-2397.5, 3862], [-2415, 3872.5], [-2429, 3866], [-2461, 3849]]);
const STONE = 0xf0ece1, TRIM = 0xfbf8f0, SHADE = 0xd8d1bf, LEAD = 0x626b78, GOLD = 0xd9a93a, PANE = 0x33404f, SLATE = 0x49546a, TILE = 0x2f5f9a;

export const celebiMehmedCamii: Resort = {
  name: "Celebi Sultan Mehmed Camii", zone: ZONE,
  decks: [{ p: R(-52, 26, -46, 46), out: 4 }],
  lamps: [[at(-44, -20), at(-16, -20), at(12, -23)], [at(-46, -40), at(-10, -44), at(6, -30)], [at(-44, 20), at(-30, 34), at(-6, 34), at(12, 24)]],
  tree(x, y, _r, k) { return inside(R(-45, 24, -19, 20), x, y) || inside(R(-40, 6, -46, -20), x, y) || inside(R(-36, -4, 22, 46), x, y) ? null : k < 0.35 ? "pine" : "leaf"; },

  ground({ paint, way, ring }) {
    paint(ZONE, C.LAWN);
    // the broad paved square to the south-west, set in squares; the pale forecourt to the north-east; walks round the mosque
    paint(ccw([at(-46, -16), at(-46, -38), at(-32, -48), at(8, -46), at(2, -20)]), C.PAVE); paint(ccw([at(-44, 16), at(-30, 44), at(-12, 46), at(8, 22), at(0, 18)]), C.PLAZA);
    for (let u = -40; u < 2; u += 4.6) for (let v = -42; v < -21; v += 4.6) { ring(R(u, u + 2.2, v, v + 2.2), 0.35, C.TERRACE); paint(R(u + 0.8, u + 1.4, v + 0.8, v + 1.4), C.SETTS); }
    paint(R(-45, 16, -19.5, 19.5), C.PLAZA); paint(R(13, 24, -14, 14), C.PLAZA);
    way([at(-46, 0), at(-57, -4)], 7, C.PAVERS); way([at(-20, -46), at(-18, -66)], 3.5, C.PAVERS);
    paint(R(-34.5, -16, -9.8, 9.8), C.SETTS);
    for (let k = 0; k < 8; k++) { const q = at(-25 + Math.cos(k * 0.785) * 5, Math.sin(k * 0.785) * 5); paint(arc(q, 0.7, 0, 330, 11), C.PAVE); }
  },

  shapes(s) {
    const { add, box, prism, rod, heightAt, crowd, rail, bush, tree } = s, g = heightAt(...at(-10, 0));
    /** A solid of revolution that is floodlit at night, as all of the mosque is. */
    const turn = (x: number, y: number, prof: P[], c: number, tex: number = Tex.PLAIN) => add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y), lit: true });
    /** A half-round dome on a low neck, a gilt finial over it. */
    const dome = (x: number, y: number, b: number, r: number, c: number) => { const prof: P[] = [[b, r * 1.05], [b + r * 0.3, r * 1.05]]; for (let k = 0; k <= 9; k++) { const a = (k / 9) * 1.5; prof.push([b + r * 0.32 + Math.sin(a) * r * 0.9, Math.cos(a) * r]); } turn(x, y, [...prof, [b + r * 1.24, 0.12], [b + r * 1.24 + 1.4, 0.1]], c, Tex.LEAD); };
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(R(u0, u1, v0, v1), g + z0, g + z1, flat(wc, rc, o));
    /** A block of white stone with its cornice. */
    const block = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number) => { slab(u0, u1, v0, v1, z0, z1, STONE, SHADE); slab(u0 - 0.35, u1 + 0.35, v0 - 0.35, v1 + 0.35, z1 - 0.45, z1, TRIM, 0xc9c6bd, { airy: true }); };
    const lead = (u: number, v: number, z: number, r: number) => { dome(...at(u, v), g + z, r, LEAD); turn(...at(u, v), [[g + z + r * 1.24 + 0.9, 0.3], [g + z + r * 1.24 + 1.3, 0.12]], GOLD); };
    /** Round-headed windows in a row along a side one sees, from p to q. */
    const windows = (p: P, q: P, z: number, n: number, w: number, h: number) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      for (let k = 0; k < n; k++) { const t = ((k + 0.5) / n) * l, x = p[0] + u[0] * t + u[1] * 0.08, y = p[1] + u[1] * t - u[0] * 0.08, lit = k % 3 === 1; box(x, y, u, w + 0.35, 0.1, g + z - 0.2, g + z + h, flat(SHADE, SHADE, { airy: true })); box(x + u[1] * 0.06, y - u[0] * 0.06, u, w, 0.1, g + z, g + z + h - 0.15, flat(PANE, PANE, { airy: true, neon: lit ? 0xffd48a : undefined })); box(x + u[1] * 0.06, y - u[0] * 0.06, u, w * 0.6, 0.1, g + z + h - 0.15, g + z + h + w * 0.35, flat(PANE, PANE, { airy: true })); }
    };

    // ---- the hall: the low outer house, the apse of the prayer niche, the tall square that carries the dome
    block(-10, 13.5, -17, 17, -1, 9.6); block(13, 20.5, -11.5, 11.5, -1, 8.6); block(-9, 10, -12, 12, 9.4, 12.2); block(-8, 8, -8.6, 8.6, 12, 16.6);
    windows(at(-10, -17), at(13.5, -17), 1.6, 6, 1.2, 2.4); windows(at(-10, -17), at(13.5, -17), 5.8, 8, 0.8, 1.6);
    windows(at(13.5, -17), at(13.5, -11.5), 1.6, 1, 1.2, 2.4); windows(at(13.5, 11.5), at(13.5, 17), 1.6, 1, 1.2, 2.4); windows(at(20.5, -11.5), at(20.5, 11.5), 1.6, 4, 1.1, 2.4); windows(at(20.5, -11.5), at(20.5, 11.5), 5.4, 5, 0.8, 1.5);
    windows(at(-8, -8.6), at(8, -8.6), 13, 5, 0.9, 1.8); windows(at(8, -8.6), at(8, 8.6), 13, 5, 0.9, 1.8);
    // the arched gables of the square, in their mouldings
    for (const [p, q] of [[at(-7.4, -8.7), at(7.4, -8.7)], [at(8.1, -8), at(8.1, 8)]] as [P, P][]) for (let k = 0; k < 16; k++) { const f = (t: number): [P, number] => [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], g + 12.8 + Math.sin(t * Math.PI) * 4.2]; const [a, za] = f(k / 16), [b, zb] = f((k + 1) / 16); rod(a, za, b, zb, 0.28, TRIM); }
    // the drum, its ring of windows and buttresses, the great dome
    turn(...O, [[g + 16.4, 8.9], [g + 19.4, 8.9]], STONE, Tex.PLAIN); turn(...O, [[g + 19.4, 9.3], [g + 19.9, 9.3]], TRIM);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, d: P = [Math.cos(a), Math.sin(a)], q: P = [O[0] + d[0] * 9, O[1] + d[1] * 9]; if (d[1] < 0.35) { box(...q, [-d[1], d[0]], 0.85, 0.16, g + 17, g + 18.8, flat(PANE, PANE, { airy: true, neon: k % 3 === 0 ? 0xffd48a : undefined })); box(O[0] + Math.cos(a + 0.13) * 9.2, O[1] + Math.sin(a + 0.13) * 9.2, d, 0.7, 0.5, g + 16.4, g + 19.4, flat(TRIM)); } }
    { const r = 8.6, prof: P[] = []; for (let k = 0; k <= 10; k++) { const a = (k / 10) * 1.5; prof.push([g + 19.8 + Math.sin(a) * r * 0.82, Math.cos(a) * r]); } turn(...O, [...prof, [g + 19.8 + r * 0.86, 0.2], [g + 19.8 + r * 0.86 + 2.6, 0.12]], LEAD, Tex.LEAD); turn(...O, [[g + 27.6, 0.55], [g + 28.1, 0.55], [g + 28.5, 0.12]], GOLD); turn(...O, [[g + 28.9, 0.34], [g + 29.4, 0.3]], GOLD); }
    // the four domes at the corners on their eight-sided necks, the half dome over the niche, the small ones on the porch side
    for (const [u, v] of [[-4.6, -12.6], [4.6, -12.6], [-4.6, 12.6], [4.6, 12.6]]) { turn(...at(u, v), [[g + 9.6, 4.3], [g + 12, 4.3]], STONE); lead(u, v, 12, 3.9); }
    turn(...at(10, 0), [[g + 9.4, 7.4], [g + 12.4, 7.4]], STONE); { const r = 6.8, prof: P[] = []; for (let k = 0; k <= 8; k++) { const a = (k / 8) * 1.5; prof.push([g + 12.4 + Math.sin(a) * r * 0.66, Math.cos(a) * r]); } turn(...at(10, 0), prof, LEAD, Tex.LEAD); }
    for (const [u, v] of [[10.6, -8.6], [10.6, 8.6]]) lead(u, v, 9.6, 2.6);
    for (const v of [-6.8, 0, 6.8]) lead(-12.8, v, 7.4, 3);

    // ---- the courtyard: an outer wall with windows, an arcade on slender columns inside, a dome to every bay
    block(-41, -10, -16.4, -12.6, -1, 6.8); block(-41, -10, 12.6, 16.4, -1, 6.8); block(-41, -37, -12.6, 12.6, -1, 6.8);
    slab(-37, -34.5, -12.6, 12.6, 5.6, 6.8, STONE, SHADE); slab(-37, -10, -12.6, -9.8, 5.6, 6.8, STONE, SHADE); slab(-37, -10, 9.8, 12.6, 5.6, 6.8, STONE, SHADE); slab(-16, -10, -9.8, 9.8, 5.6, 7.4, STONE, SHADE);
    windows(at(-41, -16.4), at(-10, -16.4), 1.6, 8, 1.1, 2.2);
    const column = (u: number, v: number, top: number) => { turn(...at(u, v), [[g, 0.55], [g + 0.5, 0.42], [g + 0.6, 0.3], [g + top - 0.5, 0.28], [g + top, 0.55]], TRIM); };
    for (let k = 0; k <= 5; k++) { column(-34.5 + k * 3.7, -9.8, 5.6); column(-34.5 + k * 3.7, 9.8, 5.6); }
    for (const v of [-9.8, -3.4, 3.4, 9.8]) { column(-34.5, v, 5.6); column(-16, v, 5.6); }
    // the far arcade's arches as one looks across the court, the doors of the hall behind the near one
    for (let k = 0; k < 5; k++) for (let j = 0; j < 8; j++) { const f = (t: number): [P, number] => [at(-34.5 + (k + t) * 3.7, 9.75), g + 3.8 + Math.sin(t * Math.PI) * 1.6]; const [a, za] = f(j / 8), [b, zb] = f((j + 1) / 8); rod(a, za, b, zb, 0.2, SHADE); }
    windows(at(-37, 12.55), at(-10, 12.55), 1, 7, 1.2, 2.2);
    for (const u of [-38.8, -32, -25.8, -19.6, -13.4]) for (const v of [-13.4, 13.4]) lead(u, v, 6.8, 2.6);
    for (const v of [-7, 7]) lead(-38.8, v, 6.8, 2.6);
    // the portal to the north-west: a tall framed gate with a pointed arch, a band of blue tiles, its own dome behind
    slab(-42.6, -39.6, -5.2, 5.2, -1, 11.8, TRIM, SHADE); slab(-42.8, -39.4, -5.4, 5.4, 11.8, 12.3, STONE, TRIM); slab(-39.6, -39.45, -4.6, 4.6, 9.4, 10.8, TILE); slab(-42.75, -42.6, -4.6, 4.6, 9.4, 10.8, TILE); slab(-42.75, -42.6, -2.6, 2.6, 0, 7.6, PANE);
    for (let v = -5; v <= 5; v += 1.25) for (const u of [-42.6, -39.6]) slab(u - 0.2, u + 0.2, v - 0.3, v + 0.3, 12.3, 13 + (v === 0 ? 0.6 : 0), STONE, TRIM); windows(at(-42.6, -5.25), at(-39.6, -5.25), 7.6, 1, 1, 1.8);
    lead(-37.2, 0, 8.6, 3.2);
    // the fountain in the middle of the court
    { const q = at(-25, 0); turn(...q, [[g, 2], [g + 0.7, 2]], SHADE); turn(...q, [[g + 0.7, 1.4], [g + 0.9, 1.4]], 0x4f86b0); turn(...q, [[g + 0.7, 0.3], [g + 1.8, 0.2], [g + 2, 0.6], [g + 2.2, 0.1]], TRIM); }

    // ---- the two minarets: a square foot, a fluted shaft, the balcony on its carved corbels, a slate cone and a gilt finial
    for (const v of [-18.8, 18.8]) {
      const q = at(-8, v), z = heightAt(...q);
      block(-10.2, -5.8, v - 2.2, v + 2.2, -1, 8.4); turn(...q, [[z + 8.4, 2.3], [z + 11.5, 1.45]], STONE, Tex.STONE);
      turn(...q, [[z + 11.5, 1.35], [z + 27, 1.15]], STONE, Tex.FLUTES); turn(...q, [[z + 11.5, 1.6], [z + 12.1, 1.6]], TRIM);
      turn(...q, [[z + 26, 1.15], [z + 27.2, 1.5], [z + 28.4, 2.25], [z + 28.7, 2.3]], SHADE); turn(...q, [[z + 28.7, 2.2], [z + 29.9, 2.2]], TRIM);
      for (let k = 0; k < 8; k++) { const a = k * 0.785; rod([q[0] + Math.cos(a) * 2.2, q[1] + Math.sin(a) * 2.2], z + 29.9, [q[0] + Math.cos(a + 0.785) * 2.2, q[1] + Math.sin(a + 0.785) * 2.2], z + 29.9, 0.09, SHADE); }
      turn(...q, [[z + 29.9, 0.98], [z + 37, 0.9]], STONE, Tex.FLUTES); turn(...q, [[z + 37, 1.2], [z + 37.5, 1.2]], TRIM);
      turn(...q, [[z + 37.5, 1.08], [z + 39, 0.85], [z + 45.5, 0.14]], SLATE, Tex.LEAD); turn(...q, [[z + 45.3, 0.12], [z + 47, 0.1]], GOLD); turn(...q, [[z + 46, 0.34], [z + 46.4, 0.3]], GOLD);
      box(...q, U, 4.7, 4.7, z + 29, z + 29.2, flat(0xfff2cc, TRIM, { airy: true, neon: 0xffdf9e }));
    }

    // ---- round about: the octagonal fountain for ablutions, the timber kiosk, the white balustrade along the streets, olives
    { const q = at(-18.9, -38.6), z = heightAt(...q); turn(...q, [[z, 4.2], [z + 0.6, 4.2]], SHADE); turn(...q, [[z + 0.6, 2.2], [z + 1.8, 2.2]], STONE, Tex.STONE); for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39, c: P = [q[0] + Math.cos(a) * 3.3, q[1] + Math.sin(a) * 3.3]; turn(...c, [[z + 0.6, 0.22], [z + 3.6, 0.2]], TRIM); } prism(arc(q, 4.5, 22, 337, 7), z + 3.6, z + 4.2, flat(TRIM, 0x8d929a)); dome(...q, z + 4.2, 2.6, LEAD); }
    { const q = at(-23.7, 41.6), z = heightAt(...q); turn(...q, [[z, 3], [z + 0.7, 3]], SHADE); turn(...q, [[z + 0.7, 1.7], [z + 3.4, 1.7]], 0x7a3f2a, Tex.FLUTES); prism(arc(q, 3.2, 0, 315, 7), z + 3.4, z + 4, flat(0x8a4a32, 0x6d3526)); turn(...q, [[z + 4, 1.5], [z + 5, 1.5]], 0x7a3f2a); dome(...q, z + 5, 1.6, 0x565e6a); }
    for (const [u, v] of [[-27, 33], [-15, 36]]) { const q = at(u, v), z = heightAt(...q); box(...q, U, 5, 2, z, z + 0.8, flat(SHADE, 0x4f86b0)); }
    const fence: P[] = [[-2483, 3835.5], [-2461, 3848], [-2429, 3864.5], [-2416, 3871]], south: P[] = [[-2496, 3809], [-2489, 3790], [-2441, 3753]];
    for (const l of [fence, south]) { for (let i = 0; i + 1 < l.length; i++) { const p = l[i], q = l[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; for (let t = 0; t < d; t += 3.2) { const x = p[0] + u[0] * t, y = p[1] + u[1] * t, z = heightAt(x, y); box(x, y, u, 0.6, 0.6, z - 0.3, z + 1.4, flat(TRIM)); } } rail(l, STONE, 0.08); }
    for (const [u, v, r] of [[-44, -22, 2], [-38, -44, 1.9], [-28, -46, 1.8], [-8, -40, 2.1], [-14, -30, 1.6], [-30, -28, 1.7], [-44, 22, 2], [-40, 32, 2.2], [4, -30, 1.8], [16, 22, 2.4], [22, 14, 2.2]]) tree(at(u, v), r, "leaf", 5400 + u * 3 + v);
    for (let k = 0; k < 6; k++) bush(...at(-45, -13 + k * 5.2), 0.8, 5450 + k);
    crowd(R(-36, -6, -34, -22), 16, 5460); crowd(R(-33, -18, -7, 7), 8, 5461);
  },
};
