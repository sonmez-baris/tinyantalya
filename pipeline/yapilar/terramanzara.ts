// Terra Manzara, east of the Antalya Library on 3700. Sokak: a long three-storey podium of cafés and restaurants with a rounded
// corner at 75. Yıl Caddesi, black shop fronts under tan awnings, bands of glass between ochre cornices and planted terraces; white
// towers of eleven floors on it, their balcony stacks in white frames with tan spandrels and an ochre lift core on each roof; the
// same towers along the north round a garden with a long pool; Yemen Coffee's white awnings and the brick screen at the western end.
// Plan off satellite images of 2026; looks from a drone photograph of the finished complex and Street View (Sep 2024).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** The complex's own axes from the podium's south-western corner: `a` along the street to the east-north-east, `b` into the plot. */
const O: P = [-5196, -684.5], A: P = [0.871, 0.491], B: P = [-0.491, 0.871];
const at = (a: number, b: number): P => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
const plot = (...q: [number, number][]) => ccw(q.map(([a, b]) => at(a, b)));
const quad = (a0: number, a1: number, b0: number, b1: number) => plot([a0, b0], [a1, b0], [a1, b1], [a0, b1]);

const WHITE = 0xebe8e0, TAN = 0xc4a07a, OCHRE = 0xc79248, FRAME = 0x4a4d52, GLASS = 0x3d5262, PALE = 0xd9d3c6;
const zone = plot([-13.8, -8], [130, -8], [148, 0], [154, 14], [152, 32], [138, 56], [126, 82], [103, 111], [-2, 108], [-3, 70], [-13.8, 68]);
/** The podium: along the street, round the corner and up the avenue, and the garden side of it. */
const PODIUM = plot([2, 0], [126, 0], [136, 3], [143, 9], [146.5, 16], [146, 23], [131, 52], [120, 76], [100, 104], [90, 99], [108, 73], [118, 50], [110, 28], [96, 13], [2, 13]);
/** Its fronts that are seen: the street and the round corner. */
const FRONT: [number, number][] = [[2, 0], [126, 0], [136, 3], [143, 9], [146.5, 16], [146, 23]];
/** The towers: along the street from, to; into the plot from, to. */
const TOWERS: [number, number, number, number][] = [[6, 27, 9, 40], [51, 73, 9, 41], [95, 117, 15, 52], [3, 30, 76, 99], [35, 63, 77, 99], [68, 93, 76, 96]];

export const terramanzara: Resort = {
  name: "Terra Manzara", zone,
  decks: [{ p: quad(-12, 140, -4, 104), out: 6 }],
  lamps: [[at(-6, -7), at(126, -7)], [at(30, 49), at(78, 49)], [at(30, 72), at(78, 72)], [at(4, -2.5), at(122, -2.5)]],
  tree: () => null,   // the finder sees shadows and roofs here; the gardens are planted by hand

  ground({ paint, way }) {
    paint(zone, C.PLAZA);
    // the pavement cafés, the drive down the western side, the garden inside with its pool and paths
    paint(quad(0, 124, -8, -5.6), C.SIDEWALK);
    paint(quad(-13.5, -1, 28, 66), C.PAVERS);
    paint(plot([2, 13], [96, 13], [110, 28], [118, 50], [108, 73], [95, 76], [2, 75]), C.LAWN);
    paint(quad(28, 78, 50, 71), C.TERRACE); paint(quad(34, 70, 56, 66), C.WATER); paint(quad(71.5, 75.5, 53, 65), C.AZURE); paint(quad(30, 33.5, 57, 64), C.AZURE);
    for (const l of [[at(4, 46), at(108, 46)], [at(4, 74), at(95, 74)], [at(44, 14), at(44, 50)], [at(86, 14), at(86, 74)]]) way(l, 1.8, C.PAVE);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, solar, plant, rooms, bush, tree, palm, parasol, table, person, car, clear } = s, g = heightAt(...at(60, 6));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(a0, a1, b0, b1), g + z0, g + z1, flat(wc, rc, o));
    /** A board in the plane of a front that runs from p towards q, `t` metres along it and `out` in front of it. */
    const onFront = (p: P, q: P, t: number, long: number, out: number, z0: number, z1: number, o: Partial<Prism>) => { const u = unit(p, q); box(p[0] + u[0] * t + u[1] * out, p[1] + u[1] * t - u[0] * out, u, long, 0.25, g + z0, g + z1, o); };
    // ---- the podium: recessed shop fronts, the first floor's dark frames and white bands, the glass floor, ochre cornices
    prism(offset(PODIUM, -1.6), g - 1, g + 4.5, { wall: Wall.GLASS, wc: 0x2b343b, rc: PALE, roof: Roof.FLAT, floor: 4.5 });
    prism(PODIUM, g + 4.5, g + 8.4, flat(FRAME, PALE));
    prism(offset(PODIUM, 0.35), g + 8.4, g + 8.9, flat(OCHRE, 0xdba961, { bright: true }));
    prism(offset(PODIUM, -0.5), g + 8.9, g + 11.7, { wall: Wall.GLASS, wc: 0x55707e, rc: PALE, roof: Roof.FLAT, floor: 3 });
    prism(offset(PODIUM, 0.8), g + 11.7, g + 12.6, flat(OCHRE, 0xe3dccb, { bright: true }));
    for (let i = 0; i + 1 < FRONT.length; i++) {
      const p = at(...FRONT[i]), q = at(...FRONT[i + 1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = unit(p, q);
      // the first floor: a white parapet, long windows between dark posts
      onFront(p, q, l / 2, l, 0.12, 4.9, 5.9, flat(WHITE, WHITE, { bright: true }));
      for (let t = 0.6; t < l - 2; t += 6.3) { const w = Math.min(5.2, l - t - 0.5); onFront(p, q, t + w / 2, w, 0.1, 6.1, 8, flat(GLASS, GLASS)); onFront(p, q, t + w / 2, 0.18, 0.2, 6.1, 8, flat(0xaab6bd)); }
      // the awnings of tan slats over the shop fronts, the black fascia under them
      onFront(p, q, l / 2, l, -0.1, 3.3, 4.3, flat(0x17191c));
      for (let t = 0.3; t < l; t += 0.9) box(p[0] + u[0] * t + u[1] * 0.7, p[1] + u[1] * t - u[0] * 0.7, [u[1], -u[0]], 1.7, 0.55, g + 4.35, g + 4.6, flat(0xa9764a, 0xc28f5c, { airy: true }));
      for (let t = 1; t < l; t += 6.3) rod([p[0] + u[0] * t + u[1] * 0.4, p[1] + u[1] * t - u[0] * 0.4], g, [p[0] + u[0] * t + u[1] * 0.4, p[1] + u[1] * t - u[0] * 0.4], g + 4.4, 0.11, 0x33373c);
      // planting along the terrace edges
      for (let t = 1; t < l; t += 2.3) { const x = p[0] + u[0] * t + u[1] * 0.2, y = p[1] + u[1] * t - u[0] * 0.2; if (hash(t, i, 9601) < 0.7) bush(x, y, 0.55, 9600 + i * 50 + Math.round(t), g + 8.8); }
      rooms([[p[0] + u[1] * 0.2, p[1] - u[0] * 0.2], [q[0] + u[1] * 0.2, q[1] - u[0] * 0.2]], g + 6.1, 1, 3, 6.3, 0.5);
      rooms([[p[0] - u[1] * 1.45, p[1] + u[0] * 1.45], [q[0] - u[1] * 1.45, q[1] + u[0] * 1.45]], g + 0.5, 1, 3, 3.4, 0.85);   // the cafés
    }
    for (const a of [24, 64, 104]) slab(a, a + 3.2, -0.35, 0.1, 4.6, 11.7, 0xc8743a, 0xd98a4c, { bright: true });
    // the shop names on their fascias
    const name = (p: P, q: P, t: number, text: string, ink: number, back: number) => { const u = unit(p, q), size = 1.1, cell = size / PPM / u[0]; onFront(p, q, t, (breadth(text) + 3) * cell, 0.95, 4.6, 6.4, flat(back, back, { bright: true, sign: { text, colours: [ink], cell, rise: size / PPM / CP, left: cell * 1.5, up: 0.2 } })); };
    const west = at(0, 0), east = at(126, 0);
    for (const [a, text, ink, back] of [[9, "WALKERS COFFEE", 0xffffff, 0x1f7a52], [24, "MILKLAC", 0x1f7a52, 0xf4f4f0], [39, "GAINER", 0xffffff, 0x17191c], [55, "BURGER KING", 0xffffff, 0xc23a2a], [72, "KEBO", 0xffffff, 0x17191c], [87, "DURUMLE", 0xffffff, 0x17191c], [103, "ANGUS BURGER", 0xffffff, 0x17191c], [118, "BEX COFFEE", 0xffffff, 0x17191c]] as [number, string, number, number][]) name(west, east, a, text, ink, back);
    name(at(136, 3), at(143, 9), 5, "BEX", 0xffffff, 0x17191c);
    // ---- the terrace on the podium: beds of green, planters, small trees, arbours
    for (let a = 4; a < 120; a += 11) { if (TOWERS.slice(0, 3).some(([a0, a1]) => a + 6 > a0 && a < a1)) continue; slab(a, a + 7.5, 7.5, 11.5, 12.6, 12.8, 0x8a8478, hash(a, 9603) < 0.5 ? 0x6f9a48 : 0x5d8a3f); }
    for (const [a0, a1] of [[29, 49], [76, 93]]) slab(a0, a1, 9.5, 12, 12.6, 13, 0x8a8478, 0x5d8a3f);
    for (let a = 3; a < 126; a += 1.9) if (hash(a, 9604) < 0.75) bush(...at(a, 0.9), 0.65, 9640 + Math.round(a), g + 12.6);
    for (let a = 3; a < 126; a += 4) rod(at(a, 0.1), g + 12.6, at(a, 0.1), g + 13.6, 0.05, 0x8fa3ad); rod(at(2, 0.1), g + 13.6, at(126, 0.1), g + 13.6, 0.04, 0xbfd0d8);
    // the round bed at the corner with its tree
    for (const [r, z, c] of [[4.2, 13.1, 0x8a8478], [3.6, 13.2, 0x5d8a3f]]) prism(ccw(Array.from({ length: 18 }, (_, k): P => [at(136, 13)[0] + Math.cos(k * 0.349) * r, at(136, 13)[1] + Math.sin(k * 0.349) * r])), g + 12.6, g + z, flat(0x8a8478, c)); tree(at(136, 13), 1.8, "leaf", 9605, 17);
    for (let a = 4; a < 140; a += 4.4) { if (TOWERS.slice(0, 3).some(([a0, a1]) => a > a0 - 1 && a < a1 + 1)) continue; const q = at(a, 4.5 + hash(a, 9602) * 3); if (inside(PODIUM, ...q)) { if (a % 3 < 1.6) tree(q, 1.3, "leaf", 9610 + Math.round(a), 14.4); else bush(...q, 0.9, 9620 + Math.round(a), g + 12.6); } }
    for (let a = 30; a < 92; a += 9) { if (a > 49 && a < 75) continue; slab(a, a + 3.4, 3, 6.4, 14.9, 15.1, 0xc9a06a, 0xdcc08e, { airy: true }); for (const e of [a + 0.2, a + 3.2]) rod(at(e, 3.2), g + 12.6, at(e, 3.2), g + 14.9, 0.08, 0x5b4a38); }
    // ---- the towers
    const FLOOR = 3.1;
    /** A stack of balconies towards the street: dark glass, a tan band to each floor, a white frame round it all. */
    const stack = (a0: number, a1: number, b0: number, b1: number, base: number, floors: number) => {
      const top = base + floors * FLOOR;
      slab(a0, a1, b0, b1, base, top, GLASS, 0xd9d3c6, { wall: Wall.PLAIN });
      for (let f = 0; f < floors; f++) { slab(a0 + 0.3, a1 - 0.3, b0 - 0.35, b0, base + f * FLOOR, base + f * FLOOR + 1.4, TAN, 0xd9bd97, { bright: true }); slab(a0 + 0.5, a1 - 0.5, b0 - 0.45, b0 - 0.35, base + f * FLOOR + 1.4, base + f * FLOOR + 1.65, 0xc9dde6, 0xc9dde6, { bright: true }); slab((a0 + a1) / 2 - 0.2, (a0 + a1) / 2 + 0.2, b0 - 0.2, b0, base + f * FLOOR + 1.65, base + (f + 1) * FLOOR, 0xe6e4de); }
      for (const a of [a0, a1 - 0.7]) slab(a, a + 0.7, b0 - 0.7, b0 + 0.3, base - 0.2, top + 0.7, WHITE, 0xf6f4ee, { bright: true });
      slab(a0, a1, b0 - 0.7, b0 + 0.3, top, top + 0.8, WHITE, 0xf6f4ee, { bright: true });
      rooms([at(a0 + 0.8, b0 - 0.5), at(a1 - 0.8, b0 - 0.5)], g + base, floors, FLOOR, 2.8, 0.34);
    };
    /** Small square windows in rows on a side wall that looks west: at `a`, from b0 to b1. */
    const squares = (a: number, b0: number, b1: number, base: number, floors: number) => { for (let f = 0; f < floors; f++) for (let b = b0 + 1.4; b < b1 - 1.6; b += 3.2) slab(a - 0.12, a, b, b + 1.2, base + f * FLOOR + 1, base + f * FLOOR + 2.3, 0x39444d); };
    const BASE = 12.6;
    for (const [i, [a0, a1, b0, b1]] of TOWERS.entries()) {
      const base = i < 3 ? BASE : 0, floors = i < 3 ? 11 : 15, top = base + floors * FLOOR, w = a1 - a0;
      if (i >= 3) slab(a0 + 1.5, a1 - 1.5, b0 + 5, b1 - 1, -1, 4, 0x6f6a62);   // the garden towers stand on legs
      slab(a0 + 1, a1 - 1, b0 + 5, b1, i < 3 ? BASE : 4, top - FLOOR, WHITE, 0xd6d2c8, { roof: Roof.FLAT, bright: true });
      squares(a0 + 1, b0 + 7, b1, i < 3 ? BASE : 4, floors - (i < 3 ? 1 : 3));
      stack(a0, a0 + w * 0.34, b0 + 2.5, b0 + 7, i < 3 ? BASE : 4, floors - (i < 3 ? 0 : 1));
      stack(a0 + w * 0.34, a0 + w * 0.78, b0, b0 + 6, i < 3 ? BASE : 4, floors - (i < 3 ? 1 : 2));
      // the recessed part beside them, its small windows, and the white fin that closes it
      slab(a0 + w * 0.78, a1, b0 + 4, b0 + 8, i < 3 ? BASE : 4, top - FLOOR, WHITE, 0xf6f4ee, { bright: true });
      for (let f = 0; f < floors - 2; f++) slab(a0 + w * 0.83, a0 + w * 0.83 + 1.2, b0 + 3.88, b0 + 4, (i < 3 ? BASE : 4) + f * FLOOR + 1, (i < 3 ? BASE : 4) + f * FLOOR + 2.3, 0x39444d);
      // the ochre lift core above the roof, plant
      slab(a0 + w * 0.45, a0 + w * 0.82, b0 + 10, b0 + 19, top - FLOOR, top + 5.2, OCHRE, 0xd4a862, { bright: true });
      slab(a0 + w * 0.82, a0 + w * 0.9, b0 + 12, b0 + 17, top - FLOOR, top + 3.4, WHITE);
      plant(quad(a0 + 2, a0 + w * 0.42, b0 + 9, b1 - 2), g + top - FLOOR, 4, 9630 + i);
    }
    // the slim slab at the corner: balconies over its whole front, a white frame round them
    stack(121, 132.5, 14, 27, BASE, 12);
    slab(117, 121, 18, 40, BASE, BASE + 10 * FLOOR, WHITE, 0xd6d2c8, { roof: Roof.FLAT }); squares(117, 26, 40, BASE, 10);
    solar(quad(100, 112, 34, 50), g + BASE + 10 * FLOOR, A, 2.2);
    // ---- the garden: trees, sunshades by the pool, two arbours
    for (let k = 0; k < 60; k++) { const q = at(4 + hash(k, 9640) * 106, 16 + hash(k, 9641) * 58); if (clear(...q, 1.6) && !inside(quad(26, 80, 48, 72), ...q)) tree(q, 1.4 + hash(k, 9642) * 1.2, "leaf", 9700 + k); }
    for (let a = 35; a < 70; a += 5) for (const b of [53, 69]) parasol(at(a, b), 0xf4f1ea, 1.5);
    for (const a of [38, 58, 80]) { slab(a, a + 4, 43, 46, 2.8, 3, 0x9a7452, 0xb08a64, { airy: true }); for (const e of [a + 0.2, a + 3.8]) rod(at(e, 44.5), g, at(e, 44.5), g + 2.8, 0.1, 0x5b4a38); }
    // ---- the western end: Yemen Coffee's white awnings in strips, the brick screen with the name over the garage door
    for (let k = 0; k < 6; k++) { const b = 0.5 + k * 4.6; slab(-11.6, 0.2, b, b + 3.5, 3.4, 3.65, 0xf1efe8, 0xf8f6f0, { airy: true }); for (const a of [-11.4, 0]) rod(at(a, b + 0.3), g, at(a, b + 0.3), g + 3.4, 0.08, 0x5b6167); table(at(-8, b + 1.6), 0xf4efe6, k); table(at(-3.5, b + 1.6), 0x8a5a3c, k + 2); }
    name(at(-13, -0.5), at(2, -0.5), 7, "YEMEN COFFEE", 0xf4efe6, 0x5a3a26);
    slab(-13, 0.5, 29, 31, 0, 8.5, 0x9a4f36, 0xb0664a, { wall: Wall.STONE }); slab(-9, -3, 28.8, 29, 0, 3.4, 0x17191c);
    for (let a = -12.4; a < 0; a += 1.1) slab(a, a + 0.4, 28.85, 29, 4, 8, 0x5a2e20);
    name(at(-13, 28.7), at(0, 28.7), 6, "TERRA", 0xffffff, 0x6e3a28);
    // ---- the pavement: palms before the shops, red and white sunshades, people; cars in the western drive
    for (let a = 4; a < 126; a += 9.5) palm(at(a, -6.4), 5.6 + hash(a, 9650) * 1.6, 9800 + Math.round(a), 2);
    for (let a = 8; a < 124; a += 6.4) { if (hash(a, 9651) < 0.55) parasol(at(a, -3.4), hash(a, 9652) < 0.5 ? 0xc23a2a : 0xf4f1ea, 1.35); else table(at(a, -3), 0x8a5a3c, a); }
    for (let a = 1; a < 125; a += 3.4) bush(...at(a, -7.4), 0.55, 9850 + Math.round(a));
    for (let k = 0; k < 24; k++) person(...at(3 + hash(k, 9653) * 120, -5 + hash(k, 9654) * 3), 9900 + k);
    for (let b = 36, k = 0; b < 66; b += 2.8, k++) if (hash(k, 9655) < 0.7) { const q = at(-10.5, b); if (clear(...q, 1.2)) car(...q, A, 9930 + k); }
    for (let b = -2; b < 70; b += 12) { const q = at(152 - Math.max(0, b - 20) * 0.53, b); if (inside(zone, ...q) && b > 20) tree(q, 2, "leaf", 9960 + b); }
    turn(...at(141, 2), [[g, 0.14], [g + 7, 0.12]], 0x8d979c); box(...at(141, 2), A, 2.6, 0.4, g + 7, g + 9.4, flat(0x17191c, 0x17191c, { airy: true }));
  },
};
