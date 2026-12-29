// The Erdem Bayazıt cultural centre on Sakarya Bulvarı: an eight-sided hall of sand-coloured stone inside a white frame shaped like
// the eight-pointed Seljuk star (two squares of beams laid across each other, slats under the points), brown piers at the corners,
// star-shaped windows, and before the glass front a white portal with the name. In front of it a paved star, rows of white planters.
// Measured on OpenStreetMap, satellite pictures of 2026, Street View of March and September 2024, the municipality's photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { inside } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The hall's middle, and the way its front looks (south-east, to the boulevard), in degrees from the x axis. */
const O: P = [-2288.9, 3184.8], FRONT = 308.6;
/** A point `r` metres from the middle of `c`, `a` degrees from the x axis. */
const polar = (c: P, r: number, a: number): P => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];
/** The eight-pointed star of two squares: points at radius r from `c`, the first of them at angle `a`. */
const star = (c: P, r: number, a = FRONT): P[] => ccw(Array.from({ length: 16 }, (_, k) => polar(c, k % 2 ? r * 0.7654 : r, a + k * 22.5)));
/** The hall's outline: eight faces, one looking to FRONT, `d` metres from the middle. */
const octagon = (d: number): P[] => Array.from({ length: 8 }, (_, k) => polar(O, d / Math.cos(Math.PI / 8), FRONT - 22.5 + k * 45));

const ZONE = ccw([[-2320, 3104], [-2292, 3110.5], [-2219, 3153], [-2223, 3166], [-2253, 3201], [-2283, 3238], [-2297, 3236], [-2312, 3221], [-2345, 3193], [-2360, 3168], [-2368, 3158]]);
const PAVING: P = [-2264, 3149.5];
const SAND = 0xd2ad72, PIER = 0x9a6648, WHITE = 0xf6f4ee, CREAM = 0xe0d8c4, GLASS = 0x2f4660, RED = 0xb22a2a, TIMBER = 0xc98f55;

export const erdemBayazit: Resort = {
  name: "Erdem Bayazit Kultur Merkezi", zone: ZONE,
  decks: [{ p: ccw([[-2320, 3108], [-2292, 3113], [-2224, 3153], [-2255, 3196], [-2284, 3230], [-2326, 3200], [-2350, 3165]]), out: 4 }],
  lots: [
    { l: [[-2347, 3172], [-2318, 3135]], full: 0.45 }, { l: [[-2334, 3180], [-2305, 3143]], full: 0.3 }, { l: [[-2329, 3143], [-2310, 3119]], full: 0.4 },
    { l: [[-2310, 3216], [-2294, 3231]], full: 0.5 }, { l: [[-2258, 3200], [-2240, 3179]], full: 0.5 },
  ],
  edges: [{ l: [[-2345, 3193], [-2312, 3221], [-2297, 3236]], kind: "fence", h: 1.4 }],
  lamps: [star(PAVING, 25, FRONT + 22.5).concat([star(PAVING, 25, FRONT + 22.5)[0]]), [[-2316, 3109], [-2292, 3113], [-2222, 3154]], [[-2224, 3165], [-2255, 3203], [-2282, 3234]], [[-2364, 3160], [-2322, 3109]], [[-2320, 3190], [-2292, 3153]]],
  tree(x, y, _r, k) {
    if (Math.hypot(x - O[0], y - O[1]) < 35 || inside(star(PAVING, 22), x, y)) return null;
    return x + y * 0.9 < 510 && k < 0.8 ? "pine" : k < 0.3 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ZONE, C.PAVERS);
    // lawns round the hall, the car park along the western street with its island of trees, the sidewalk in red setts
    paint(ccw([[-2312, 3214], [-2298, 3232], [-2285, 3232], [-2262, 3204], [-2273, 3195], [-2292, 3216]]), C.LAWN);
    paint(ccw([[-2262, 3203], [-2226, 3164], [-2236, 3158], [-2252, 3172], [-2263, 3184]]), C.LAWN);
    paint(ccw([[-2322, 3186], [-2313, 3170], [-2295, 3150], [-2284, 3137], [-2291, 3133], [-2305, 3150]]), C.LAWN);
    paint(ccw([[-2364, 3159], [-2318, 3106], [-2303, 3114], [-2352, 3174]]), C.PARKING); paint(ccw([[-2352, 3174], [-2303, 3114], [-2296, 3120], [-2344, 3180]]), C.ASPHALT);
    way([[-2341, 3170], [-2304, 3124]], 2.2, C.LAWN);
    way([[-2320, 3107], [-2292, 3111.5], [-2221, 3153]], 5, C.BRICKS);
    // the paving before the door: rings of the same star, grey in cream
    paint(ccw([[-2292, 3155], [-2288.5, 3127], [-2270, 3121], [-2231, 3146], [-2234, 3168], [-2255, 3180], [-2264, 3171]]), C.PAVE); paint(star(PAVING, 24), C.PLAZA);
    for (const [r, w, c] of [[21.5, 1.8, C.SETTS], [17, 1, C.PAVE], [13, 1.8, C.SETTS], [8.5, 1, C.PAVE], [5.4, 1.2, C.SETTS]]) ring(star(PAVING, r), w, c);
    ring([polar(PAVING, 3, FRONT + 45), polar(PAVING, 3, FRONT + 135), polar(PAVING, 3, FRONT + 225), polar(PAVING, 3, FRONT + 315)], 0.6, C.SETTS);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, crowd, car, coach, bush } = s, g = heightAt(...O) + 0.2;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the hall: stone walls on a low plinth, a cream roof with its parapet, plant along two sides
    prism(octagon(22.3), g - 1.5, g + 1, flat(0xb5a089, CREAM));
    prism(octagon(21.6), g - 1.5, g + 13, { wall: Wall.STONE, wc: SAND, rc: CREAM, roof: Roof.FLAT, floor: 3 });
    prism(octagon(14), g + 13, g + 13.9, flat(0xe9e4d6, 0xe6e0cf));
    for (const [a, r] of [[FRONT + 90, 17], [FRONT - 90, 17.5]] as [number, number][]) {
      const t: P = [Math.cos(((a + 90) * Math.PI) / 180), Math.sin(((a + 90) * Math.PI) / 180)];
      for (let k = -4; k <= 4; k++) { const q = polar(O, r + (k % 3) * 0.8, a), x = q[0] + t[0] * k * 1.9, y = q[1] + t[1] * k * 1.9; box(x, y, t, 1.5, 1.5 + (k & 1), g + 13, g + 13.8 + (((k % 3) + 3) % 3) * 0.4, flat(0xc3c6c4, 0xdcdedd)); }
    }

    // ---- what stands on each face one can see: `f(s, z)` is a point s metres to the right of its middle, out `o` from the wall
    const face = (a: number) => {
      const t: P = [Math.cos(((a + 90) * Math.PI) / 180), Math.sin(((a + 90) * Math.PI) / 180)];
      const f = (s0: number, o = 0): P => { const m = polar(O, 21.6 + o, a); return [m[0] + t[0] * s0, m[1] + t[1] * s0]; };
      const panel = (s0: number, o: number, w: number, z0: number, z1: number, c: number, extra: Partial<Prism> = {}) => box(...f(s0, o), t, w, 0.24, g + z0, g + z1, flat(c, c, { airy: true, ...extra }));
      return { t, f, panel };
    };
    /** A star window: half of the eight-pointed star, dark glass in a white moulding. */
    const window = (a: number) => {
      const { f, panel } = face(a);
      const edge: [number, number][] = [[-4.2, 1.3], [4.2, 1.3], [6.6, 4], [4.4, 6.3], [4.4, 7.6], [0, 11.4], [-4.4, 7.6], [-4.4, 6.3], [-6.6, 4]];
      const half = (z: number) => z < 4 ? 4.2 + (z - 1.3) * 0.89 : z < 6.3 ? 6.6 - (z - 4) * 0.96 : z < 7.6 ? 4.4 : 4.4 * (11.4 - z) / 3.8;
      for (let z = 1.3; z < 11.2; z += 0.55) { const w = half(z + 0.27) * 2; if (w > 0.4) panel(0, 0.14, w, z, z + 0.56, Math.floor(z / 2.2) % 2 ? GLASS : 0x3a566e, Math.floor(z * 1.8) % 5 === 0 ? { neon: 0xe0ac62 } : {}); }
      for (let i = 0; i < edge.length; i++) { const [a0, z0] = edge[i], [a1, z1] = edge[(i + 1) % edge.length]; rod(f(a0, 0.4), g + z0, f(a1, 0.4), g + z1, 0.34, WHITE); }
      for (const s0 of [-2.2, 0, 2.2]) rod(f(s0, 0.35), g + 1.3, f(s0, 0.35), g + 8.2, 0.07, 0x8ea0ae);
      for (const z of [4, 6.3]) rod(f(-4.4, 0.35), g + z, f(4.4, 0.35), g + z, 0.07, 0x8ea0ae);
    };
    window(FRONT - 45); window(FRONT + 45); window(FRONT - 90);
    // brown piers at the corners of the front and of the western face
    for (const a of [FRONT - 112.5, FRONT - 67.5, FRONT - 22.5, FRONT + 22.5, FRONT + 67.5]) box(...polar(O, 23.5, a), [Math.cos(((a + 90) * Math.PI) / 180), Math.sin(((a + 90) * Math.PI) / 180)], 2, 1.3, g - 1, g + 13.4, flat(PIER, 0xb07a5a));

    // ---- the front: a wall of glass between the piers, the doors, the white portal with its two sloping legs, the name in red
    const { t, f, panel } = face(FRONT);
    for (let k = -5; k <= 5; k++) for (let j = 0; j < 4; j++) panel(k * 1.5, 0.14, 1.4, 0.9 + j * 2.6, 0.9 + j * 2.6 + 2.5, (k + j * 3) % 4 === 0 ? 0x3b587a : GLASS, j < 2 && (k + j) % 3 === 0 ? { neon: 0xffcf8a } : {});
    for (const e of [-6.3, -2.4, 2.4, 6.3]) panel(e, 0.34, 0.22, 0.9, 3.9, 0xdfe3e4); panel(0, 0.36, 12.8, 3.9, 4.15, 0xdfe3e4);
    for (const e of [-1, 1]) {
      rod(f(e * 10.5, 11.5), g + 0.6, f(0, 8.5), g + 11.4, 0.65, WHITE); rod(f(e * 7.6, 11.5), g + 0.6, f(e * 10.5, 11.5), g + 0.6, 0.55, WHITE); rod(f(0, 8.5), g + 11.4, f(0, 0.4), g + 11.4, 0.3, WHITE);
      rod(f(e * 7.6, 11.5), g + 0.6, f(0, 9), g + 7.4, 0.36, WHITE); rod(f(e * 8.6, 10.8), g + 0.9, f(e * 8.6, 10.8), g + 7.4, 0.4, WHITE);
    }
    /** A line of the name on the white lintel, a map pixel and a bit to a dot. */
    const name = (z: number, text: string) => { const size = 1.05, cell = size / PPM / Math.abs(t[0]), rise = size / PPM / CP, l = 17; box(...f(0, 11.2), t, l, 0.35, g + z, g + z + 6 * rise, flat(0xfbfaf5, WHITE, { bright: true, sign: { text, colours: [RED], cell, rise, left: (l - wide(text) * cell) / 2, up: rise / 2 } })); };
    name(7.3, "KULTUR MERKEZI"); name(8.8, "ERDEM BAYAZIT");
    { const q = f(0, 10.6); for (const [r, c] of [[1.15, 0xfbfaf5], [0.8, RED]] as [number, number][]) turn(...q, [[g + 10.6, r * 0.5], [g + 10.6 + r * 0.6, r], [g + 10.6 + r * 1.4, r * 0.5]], c); }
    // steps up to the doors
    for (let k = 0; k < 4; k++) box(...f(0, 6.5 + k * 0.55), t, 22 + k * 1.6, 11.5 + k * 1.1, g - 0.5, g + 0.9 - k * 0.22, flat(k % 2 ? 0xd9cfbd : 0xc3b7a2, 0xd6ccb8));

    // ---- the white frame: two squares of beams across each other, slats over the points they make
    const RT = 33.2, z0 = g + 11.7, z1 = g + 13.1;
    for (let k = 0; k < 8; k++) {   // a side of either square runs from one point to the point after next
      const a = polar(O, RT, FRONT + k * 45), b = polar(O, RT, FRONT + k * 45 + 90), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      box(...m, u, l + 1, 1.35, z0 + (k % 2) * 0.03, z1 + (k % 2) * 0.03, flat(WHITE, 0xfdfcf8, { airy: true, bright: true }));
      box(...m, u, l + 0.6, 1.6, z0 - 0.3, z0, flat(0xf3ecd8, WHITE, { airy: true, neon: 0xffe6b0 }));
    }
    for (let k = 0; k < 8; k++) {   // the slats under each point, across it
      const a = FRONT + k * 45, t2: P = [Math.cos(((a + 90) * Math.PI) / 180), Math.sin(((a + 90) * Math.PI) / 180)];
      for (let r = 25; r < 31; r += 2) { const half = RT - r; box(...polar(O, r, a), t2, half * 2, 0.26, z0 + 0.45, z0 + 0.75, flat(k % 2 ? 0xe9e2d2 : 0xf1ede2, undefined, { airy: true })); }
      rod(polar(O, 23, a), z0 + 0.3, polar(O, RT - 1.2, a), z0 + 0.3, 0.22, TIMBER);
      rod(polar(O, 22.6, a), g + 8.4, polar(O, 27.5, a), z0, 0.2, WHITE);
    }

    // ---- outside: the guard's box, planters and benches along the paving, the round wells, flags, people, a bus
    { const q: P = [-2301, 3139], z = heightAt(...q); box(...q, [0.62, -0.78], 4, 4, z, z + 3, { wall: Wall.GLASS, wc: 0x7a5648, rc: CREAM, floor: 3 }); box(...q, [0.62, -0.78], 5.2, 5.2, z + 3, z + 3.5, flat(WHITE, CREAM)); }
    const ROW: P[] = [[-2292.5, 3152], [-2289, 3146.5], [-2285.5, 3141], [-2285, 3134], [-2285, 3127.5], [-2280.5, 3124], [-2274.5, 3124.5], [-2269, 3125.5], [-2253, 3174], [-2248, 3171], [-2243, 3168.5], [-2238.5, 3166], [-2237, 3160], [-2236.5, 3153.5]];
    for (const [i, q] of ROW.entries()) { const z = heightAt(...q), u: P = [Math.cos((FRONT * Math.PI) / 180), Math.sin((FRONT * Math.PI) / 180)]; box(...q, u, 2.8, 2.8, z, z + 0.6, flat(WHITE, 0xfbfaf6)); box(...q, u, 1.4, 1.4, z + 0.6, z + 0.75, flat(0xc9b79a, 0xb59c78)); if (i % 3 === 1) box(q[0] + 2.4, q[1] - 0.6, u, 2.6, 0.9, z, z + 0.5, flat(0x6a4632, 0x8a5a3c)); if (i % 4 === 0) bush(...q, 0.8, 1400 + i); }
    for (const q of [[-2289.5, 3153], [-2271.5, 3126], [-2286, 3222]] as P[]) { const z = heightAt(...q); turn(...q, [[z, 2.2], [z + 0.7, 2.2]], 0xd9cfbd); turn(...q, [[z + 0.7, 1.5], [z + 1, 1.4]], 0x8a5a48); }
    s.flags([[-2247, 3137], [-2240, 3146]], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]);
    crowd(star(PAVING, 17), 14, 1410);
    coach(-2298, 3112, [0.86, 0.5], 11, 0xf4f5f3);
    car(-2269, 3206, [0.77, -0.64], 1412);
    for (let k = 0; k < 7; k++) bush(-2338 + k * 5.4, 3166 - k * 6.7, 0.9, 1420 + k);
  },
};
