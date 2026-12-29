// Okyanus Koleji, Konyaaltı, on Akdeniz Bulvarı: a white six-storey school with bands of green glass between white piers, an arched
// gable that ends its sage-green barrel roof, the name in blue and red on it, and behind it the yard: a turf pitch, a basketball
// court, red-roofed arbours, a playground and a white shed, inside a white wall with green railings and dark conifers.
// Plan off satellite images of 2026; looks from the school's own aerial photographs and Street View (Sep 2024).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash } from "../grid.ts";
import { arc, rect, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** The plot's own axes from its north-western corner: `u` along the boulevard to the east-north-east, `v` towards it. */
const U: P = [0.822, 0.571], V: P = [0.571, -0.822];
const at = (u: number, v: number): P => [-5537.2 + U[0] * u + V[0] * v, -7841.5 + U[1] * u + V[1] * v];
const quad = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const WHITE = 0xf5f4ef, TEAL = 0x58a89a, SAGE = 0x94ae8c, TILE = 0xb4503c, IRON = 0x2f5a46;
const zone = quad(0, 51.8, 0, 102);

export const okyanus: Resort = {
  name: "Okyanus Koleji", zone,
  decks: [{ p: quad(0, 52, 0, 102), out: 3 }],
  courts: [{ kind: "football", at: at(26, 6), u: U, l: 24, w: 11, fence: 3.5 }],
  lamps: [[at(-0.5, 20), at(-0.5, 95)], [at(8, 100), at(46, 100)], [at(27, 70), at(27, 52), at(31, 34), at(30, 14)], [at(4, 31), at(17, 31)]],
  // the trees of the yard are the finder's; what it sees on the roof, the courts and the front strip is not a crown
  tree: (x, y, r, k) => { const du = (x + 5537.2) * U[0] + (y + 7841.5) * U[1], dv = (x + 5537.2) * V[0] + (y + 7841.5) * V[1]; return dv > 62 || dv < 25 ? null : r < 1.4 ? "bush" : k < 0.45 ? "palm" : du > 30 && k < 0.6 ? "pine" : "leaf"; },

  ground({ paint, way }) {
    paint(zone, C.LAWN);
    paint(quad(0, 51.8, 60, 102), C.PAVE); paint(quad(47, 51.8, 0, 60), C.PAVERS);
    for (const p of [quad(2, 17, 95.5, 101), quad(30, 50, 95.5, 101), quad(1.5, 7, 62, 93)]) paint(p, C.LAWN);
    way([at(26, 72), at(26, 52), at(31, 34), at(30, 14)], 1.8, C.PAVE); way([at(2, 30), at(17, 30), at(31, 34), at(46, 40)], 1.6, C.PAVE);
    paint(rect(at(19.5, 37), U, 11, 10), C.RUBBER); paint(rect(at(20.5, 37), U, 4, 4), C.CLAY);
    // the basketball court: dark green, red keys, its lines
    paint(quad(39, 50.6, 0.6, 24.6), C.HARD); for (const [a, b] of [[1.6, 7.4], [17.8, 23.6]]) paint(quad(42.4, 47.2, a, b), C.CLAY);
    for (const l of [[at(39.6, 1.4), at(50, 1.4), at(50, 23.8), at(39.6, 23.8), at(39.6, 1.4)], [at(39.6, 12.6), at(50, 12.6)], arc(at(44.8, 12.6), 1.9, 0, 360, 20), arc(at(44.8, 7.4), 1.8, 0, 360, 20), arc(at(44.8, 17.8), 1.8, 0, 360, 20)]) way(l, 0.22, C.LINE);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, playground, flags, bush, person, rooms, plant, car, clear } = s, g = heightAt(...at(27, 83));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(u0, u1, v0, v1), g + z0, g + z1, flat(wc, rc, o));
    // ---- the school
    const W = 9, E = 45, N = 72.5, S = 93.5, EAVE = 21.6;
    slab(W, E, N, S, -1, EAVE, WHITE, 0xe4e2da, { roof: Roof.FLAT, bright: true });
    for (let f = 0; f < 5; f++) {
      const z = 5 + f * 3.3;
      // the front: a band of glass to each floor, a white sill under it
      slab(W + 3, E - 3, S, S + 0.12, z, z + 1.9, TEAL, TEAL);
      for (let u = W + 4.6; u < E - 3; u += 1.6) slab(u, u + 0.12, S + 0.12, S + 0.2, z, z + 1.9, 0x86b8b0);
      slab(W, E, S, S + 0.4, z - 0.55, z - 0.15, WHITE, 0xfbfaf6, { bright: true });
      rooms([at(W + 3.5, S + 0.3), at(E - 3.5, S + 0.3)], g + z - 0.1, 1, 3.3, 3.4, 0.45);
      // the western side: square windows, a shallow balcony to the middle ones
      for (const v of [75, 78.6, 82.2, 85.8, 89.4]) slab(W - 0.14, W, v, v + 1.5, z, z + 1.8, 0x38505c, 0x38505c);
      slab(W - 0.9, W, 81.4, 85, z - 0.45, z - 0.15, WHITE);
    }
    for (const u of [W, W + 2.4, 17.6, 26.4, 35.2, E - 3.2, E - 0.8]) slab(u, u + 0.8, S, S + 0.55, -1, EAVE, WHITE, 0xfbfaf6, { bright: true });
    for (const v of [N, 80.2, 91.9]) slab(W - 0.4, W, v, v + 1, -1, EAVE, WHITE, 0xfbfaf6);
    for (const u of [13.5, 20, 30, 38]) slab(u, u + 3.4, S + 0.05, S + 0.15, 0.6, 3.6, 0x2c4650, 0x2c4650);
    slab(W - 0.5, E + 0.5, N - 0.5, S + 0.7, EAVE, EAVE + 0.8, WHITE, 0xeceae3, { bright: true });
    // the barrel roof and the arched gable it ends in, a white rim along the front
    for (let k = 0; k < 24; k++) { const u0 = W + 1 + k * ((E - W - 2) / 24), u1 = u0 + (E - W - 2) / 24 + 0.05, t = (k + 0.5) / 24, rise = 5.6 * Math.sin(Math.PI * (0.06 + t * 0.88)); slab(u0, u1, 76, S - 0.4, EAVE + 0.8, EAVE + 0.8 + rise, 0xdfe0da, SAGE); slab(u0, u1, S - 0.4, S + 0.5, EAVE + 0.8, EAVE + 1.2 + rise, WHITE, 0xfbfaf6, { bright: true }); }
    plant(quad(W + 1, E - 1, N + 0.5, 75.5), g + EAVE + 0.8, 5, 3301);
    { const text = "OKYANUS KOLEJI", size = 1.6, cell = size / PPM / U[0], long = (breadth(text) + 2) * cell, blue = 0x1f4f9e, red = 0xc8362c;
      box(...at((W + E) / 2, S + 0.62), U, long, 0.2, g + 21.3, g + 24.1, flat(WHITE, WHITE, { bright: true, sign: { text, colours: [blue, blue, blue, blue, blue, blue, blue, blue, red, red, red, red, red, red], cell, rise: size / PPM / CP, left: cell, up: 0.25 } })); }
    // ---- the porch over the doors, its name; flags beside it
    slab(21, 33, S, S + 4.6, 3.6, 4.5, WHITE, 0xf1efe8, { bright: true }); for (const u of [21.3, 24.5, 29.5, 32.7]) slab(u - 0.25, u + 0.25, S + 4, S + 4.5, -0.5, 3.6, WHITE);
    slab(24.5, 29.5, S + 0.55, S + 0.7, 0, 3.4, 0x223238, 0x223238);
    { const size = 1, cell = size / PPM / U[0]; box(...at(27, S + 4.7), U, (breadth("OKYANUS KOLEJI") + 2) * cell, 0.15, g + 3.6, g + 5.6, flat(WHITE, WHITE, { bright: true, sign: { text: "OKYANUS KOLEJI", colours: [0x1f4f9e], cell, rise: size / PPM / CP, left: cell, up: 0.25 } })); }
    flags([at(36.5, 97), at(40.5, 97)], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]);
    // ---- the yard: red-roofed arbours, the playground, the white shed with its gable
    for (const [u, v] of [[16, 24.5], [39, 36], [21, 50], [11, 40]]) { const q = at(u, v), z = heightAt(...q); for (const e of [-2, 2]) for (const f of [-2, 2]) rod(at(u + e, v + f), z, at(u + e, v + f), z + 2.6, 0.12, 0x7a5236); box(...q, U, 5.4, 5.4, z + 2.6, z + 2.85, { roof: Roof.HIP, slope: 0.6, wc: TILE, rc: TILE, wall: Wall.PLAIN }); box(...q, U, 2.4, 1.2, z, z + 0.8, flat(0x8a6242, 0xa9774e)); }
    playground(at(19, 37), 4.5, 3302);
    for (const [v, to] of [[0.8, 2.4], [24.4, 22.8]]) { const q = at(44.8, v), w = at(44.8, to), z = heightAt(...q); rod(q, z, q, z + 3, 0.13, 0x3a4350); rod(q, z + 3, w, z + 3.2, 0.1, 0x3a4350); box(...w, U, 1.8, 0.14, z + 2.8, z + 4, flat(0xf4f4f0)); }
    for (let i = 0; i < 4; i++) { const p = [at(38.8, 0.4), at(50.8, 0.4), at(50.8, 24.8), at(38.8, 24.8)], a = p[i], b = p[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= l; t += l / Math.round(l / 4)) { const q: P = [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]; rod(q, heightAt(...q), q, heightAt(...q) + 3.2, 0.06, IRON); } rod(a, heightAt(...a) + 3.2, b, heightAt(...b) + 3.2, 0.045, IRON); }
    for (const [u, v, r] of [[34, 29, 3.4], [31, 27, 2.6], [36.5, 33, 2.2], [38, 52, 3.2], [34, 55, 2], [33, 16, 1.8], [29, 15, 1.5], [24, 16, 1.7], [13, 20, 1.6], [6, 30, 1.8], [8, 56, 2], [15, 62, 1.6], [44, 62, 1.8]]) s.tree(at(u, v), r, "leaf", 3320 + u * 7);
    { const q = at(8.2, 7.5); box(...q, U, 8.4, 10.6, g - 0.5, g + 3, flat(0xeeeeea)); box(...q, V, 11, 8.8, g + 3, g + 3.25, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.38, wc: 0xf6f6f2, rc: 0xf6f6f2 }); }
    // ---- the wall with its green railings round the plot, the gate before the doors
    const corners: P[] = [at(0.2, 0.2), at(51.6, 0.2), at(51.6, 101.8), at(0.2, 101.8)];
    for (let i = 0; i < 4; i++) {
      const p = corners[i], q = corners[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.round(l / 2.6);
      for (let k = 0; k < n; k++) { const x = p[0] + d[0] * (l * (k + 0.5) / n), y = p[1] + d[1] * (l * (k + 0.5) / n), z = heightAt(x, y), a: P = [x - (d[0] * l) / n / 2, y - (d[1] * l) / n / 2], b: P = [x + (d[0] * l) / n / 2, y + (d[1] * l) / n / 2]; if (i === 2 && Math.hypot(x - at(27, 102)[0], y - at(27, 102)[1]) < 4) continue; box(x, y, d, l / n + 0.05, 0.3, z - 0.5, z + 0.9, flat(0xf0eee8, 0xfaf8f2)); rod(a, z + 0.9, a, z + 2.1, 0.06, IRON); rod(a, z + 1.9, b, z + 1.9, 0.045, IRON); rod([x, y], z + 0.9, [x, y], z + 1.9, 0.04, IRON); }
    }
    for (const u of [22.8, 31.2]) slab(u - 0.5, u + 0.5, 101.2, 102.2, -0.5, 3.4, WHITE); slab(22.3, 31.7, 101.2, 102.2, 3.2, 3.8, WHITE, 0xeceae3);
    // ---- dark conifers inside the wall towards the boulevard and along the western street
    for (let u = 2; u < 50; u += 3.3) { if (u > 19 && u < 35) continue; s.tree(at(u, 99.2), 1.45, "cypress", 3310 + Math.round(u), 6.5 + hash(u, 3311) * 2); }
    for (let v = 64; v < 96; v += 3.6) s.tree(at(2.2, v), 1.5, "cypress", 3400 + Math.round(v), 6 + hash(v, 3312) * 2.5);
    for (let u = 10; u < 46; u += 2.6) if (u < 20 || u > 34) bush(...at(u, 96.2), 0.7, 3450 + Math.round(u));
    for (let k = 0; k < 14; k++) person(...at(13 + hash(k, 3313) * 26, 3 + hash(k, 3314) * 7), 3460 + k);
    for (let k = 0; k < 9; k++) person(...at(18 + hash(k, 3315) * 20, 56 + hash(k, 3316) * 12), 3480 + k);
    for (let v = 29, k = 0; v < 58; v += 3, k++) if (hash(k, 3317) < 0.4) { const q = at(49.4, v); if (clear(...q, 1.2)) car(...q, U, 3490 + k); }
    turn(...at(12.6, 2), [[g, 0.12], [g + 8, 0.1]], 0x8d979c);
  },
};
