// Özel OFM Antalya Hastanesi on Mehmet Akif Caddesi: a single block of white panels, six storeys, with a tower of
// terracotta at the front corners that carries the name, a dark cornice under the top floor and a low barrel of a roof,
// dark green, with solar panels and the air plant on it. The emergency door and its ramp are at the back.
// Plan off satellite images of 2026; looks from street views of September 2024 and photographs.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, offset, vault } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const WHITE = 0xf0efec, BEIGE = 0xcfc4b4, BRICK = 0xa8502e, GREY = 0x8d9194, DARK = 0x555a60, PANE = 0x3d6784, ROOF = 0x56655d;
/** The corners as the walls meet the ground: west, south, east, north. */
const W: P = [-2723.8, 2281.4], S: P = [-2691.4, 2263.8], E: P = [-2666.4, 2309.4], N: P = [-2698.9, 2327];
const BLOCK: P[] = [W, S, E, N];
/** A wall seen from outside: `q(t, d)` is the point `t` metres along it and `d` out from it. */
interface Facade { u: P; l: number; q: (t: number, d: number) => P }
const zone = ccw([[-2733, 2280], [-2706, 2331], [-2701, 2333], [-2661, 2310], [-2686, 2261], [-2692, 2258], [-2728, 2278]]);

export const ofm: Resort = {
  name: "OFM Antalya Hastanesi", zone,
  decks: [{ p: zone, out: 3 }],
  lots: [{ l: [[-2721, 2275], [-2698, 2262.5]], full: 0.95 }],
  lamps: [[[-2731, 2284], [-2710, 2322]]],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.PAVE);
    // the ramp down along the back, the drive before the doors, the charging bays on the side street
    way([[-2687, 2261.5], [-2662.5, 2307.5]], 4.2, C.ASPHALT);
    way([[-2727, 2283], [-2704, 2327]], 4, C.ASPHALT);
    way([[-2697, 2329], [-2670, 2314.5]], 4.5, C.PARKING); way([[-2689, 2324.5], [-2681, 2320.2]], 4.5, C.AMBER);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, bush, crowd, car, flags, board, turn } = s, g = heightAt(-2695, 2296), FLOOR = 3.5, CORNICE = 18.4, TOP = 22.2;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const facade = (a: P, b: P): Facade => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u, l, q: (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] }; };
    const sw = facade(W, S), se = facade(S, E), front = facade(N, W);
    /** A small window in its pale reveal, lit in some rooms. */
    const pane = (f: Facade, t: number, z: number, w: number, h: number, seed: number) => { const lit = hash(Math.round(t * 7), Math.round(z), seed); box(...f.q(t, 0.12), f.u, w + 0.25, 0.14, g + z - 0.12, g + z + h + 0.12, flat(0xd8d6d0, WHITE, { airy: true })); box(...f.q(t, 0.2), f.u, w, 0.14, g + z, g + z + h, flat(lit < 0.5 ? PANE : 0x2f526c, PANE, { airy: true, neon: lit > 0.68 ? 0xffd48a : undefined })); };

    // ---- the block itself, up to the cornice, and the top floor under the barrel
    prism(BLOCK, g - 2, g + CORNICE, flat(WHITE, DARK));
    prism(offset(BLOCK, 0.8), g + CORNICE, g + CORNICE + 0.7, flat(DARK, 0x70757a, { airy: true }));
    const crest = vault(BLOCK, g + TOP, 0.14);
    prism(offset(BLOCK, -0.5), g + CORNICE + 0.7, g + TOP, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.14, wc: WHITE, rc: ROOF });
    // the white frame round the roof: along the two long sides at the eaves, over the ends along the curve of the barrel
    for (const [a, b] of [[N, W], [S, E], [W, S], [E, N]] as [P, P][]) { const f = facade(a, b); for (let t = 0; t < f.l - 0.1; t += 1.5) { const q = f.q(t + 0.75, -0.2), z = crest(...q); box(...q, f.u, 1.55, 0.9, z - 0.15, z + 0.55, flat(WHITE, WHITE, { airy: true })); } }

    // ---- the south-western side: the terracotta tower by the front corner with its louvres and the name; paired windows beyond
    box(...sw.q(7.2, 0.25), sw.u, 12.4, 0.5, g - 1, g + CORNICE, flat(BRICK, BRICK, { airy: true }));
    for (const t of [0.5, 13.9]) { for (let z = 0.6; z < CORNICE - 0.6; z += 0.7) box(...sw.q(t, 0.55), sw.u, 1.1, 0.14, g + z, g + z + 0.4, flat(GREY, GREY, { airy: true })); box(...sw.q(t, 0.4), sw.u, 1.2, 0.2, g, g + CORNICE - 0.4, flat(0x6d7276, GREY, { airy: true })); }
    for (let z = 1.3; z < CORNICE - 1; z += 1.15) box(...sw.q(7.2, 0.52), sw.u, 12.4, 0.06, g + z, g + z + 0.1, flat(0x8f4023, BRICK, { airy: true }));
    for (const [text, z, size] of [["OZEL", 16.1, 1.5], ["OFM", 11.6, 3.2], ["ANTALYA", 8.6, 1.7], ["HASTANESI", 5.8, 1.6]] as [string, number, number][]) { const cell = size / 6, w = breadth(text) * cell + 0.6, rise = size * 0.26; box(...sw.q(7.2, 0.62), sw.u, w, 0.1, g + z, g + z + rise * 5 + 0.2, flat(BRICK, BRICK, { airy: true, bright: true, sign: { text, colours: [0xfdf8f0], cell, rise, left: 0.3, up: 0.1 } })); }
    for (const t of [5.4, 9]) for (const z of [0.9, 3.4]) pane(sw, t, z, 1.5, 1.5, 2901);
    for (const t of [18.4, 21, 25.6, 28.2, 33]) for (let f = 0; f < 5; f++) pane(sw, t, 1.3 + f * FLOOR, 1.25, 1.5, 2902);
    // ---- the back: small windows in rows, the emergency door under its canopy with the board, pipes, the ramp's railing
    for (let t = 3, k = 0; t < se.l - 1; t += 3.7, k++) for (let f = 0; f < 5; f++) if (!(f === 0 && k > 6 && k < 10)) pane(se, t, 1.4 + f * FLOOR, 1.15, 1.4, 2903);
    box(...se.q(31, 0.14), se.u, 8, 0.16, g - 0.5, g + 3, flat(0x26333c, 0x26333c, { airy: true, neon: 0x9a7a4a }));
    box(...se.q(31, 1.4), se.u, 10, 2.8, g + 3.2, g + 3.6, flat(0xd9d3c6, 0xe9ebea, { airy: true }));
    box(...se.q(31, 2.8), se.u, 7, 0.14, g + 3.6, g + 4.6, flat(0xfbfaf6, 0xfbfaf6, { airy: true, bright: true, sign: { text: "ACIL SERVIS", colours: [0xc4202c], cell: 0.16, rise: 0.17, left: 0.3, up: 0.08 } }));
    for (const t of [1.2, 1.8, 40]) rod(se.q(t, 0.3), g, se.q(t, 0.3), g + CORNICE, 0.1, 0xc3cacd);
    for (let t = 0; t < se.l; t += 1.2) rod(se.q(t, 4.6), g, se.q(t, 4.6), g + 1.1, 0.05, 0xb9bec1);
    rod(se.q(0, 4.6), g + 1.1, se.q(se.l, 4.6), g + 1.1, 0.06, 0xb9bec1);
    // the top floor's windows on both sides that are seen
    for (let t = 2.6; t < sw.l - 2; t += 3.4) pane(sw, t, CORNICE + 1.4, 1, 1.2, 2904);
    for (let t = 3; t < se.l - 2; t += 3.7) pane(se, t, CORNICE + 1.4, 1, 1.2, 2905);
    // ---- the front to the avenue: the brown frame round its long window, the canopy over the doors, flags
    box(...front.q(26, 0.8), front.u, 24, 1.6, g + 4.6, g + 5.4, flat(BRICK, BRICK, { airy: true }));
    box(...front.q(26, 0.8), front.u, 24, 1.6, g + 8, g + 8.8, flat(BRICK, BRICK, { airy: true }));
    for (const t of [14.4, 37.6]) box(...front.q(t, 0.8), front.u, 0.8, 1.6, g + 5.4, g + 8, flat(BRICK, BRICK, { airy: true }));
    box(...front.q(26, 2), front.u, 16, 4, g + 3.8, g + 4.3, flat(BEIGE, 0xd9d3c6, { airy: true }));
    for (const t of [19, 33]) box(...front.q(t, 3.6), front.u, 0.7, 0.7, g - 0.5, g + 3.8, flat(BRICK));
    // the second tower, at the north corner
    box(...front.q(7, 0.3), front.u, 12.4, 0.6, g - 1, g + CORNICE, flat(BRICK, BRICK, { airy: true }));
    flags([front.q(40, 3), front.q(46, 3)], 4, [0xf4f4f0, 0xf4f4f0, 0x2f5f9e]);

    // ---- the roof: the long skylight by the front, panels on the southern part, ducts and chillers to the east, the lift head
    const on = (x: number, y: number) => crest(x, y) - 0.1;
    const up = unit(W, N), across: P = [up[1], -up[0]], at = (a: number, b: number): P => [W[0] + up[0] * a + across[0] * b, W[1] + up[1] * a + across[1] * b];
    for (let a = 8; a < 44; a += 3) { const q = at(a + 1.5, 7); box(...q, up, 3.05, 4, on(...q), on(...q) + 1.1, flat(0x9aa8ac, 0xc6d2d4)); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q = at(4 + i * 2.2, 15 + j * 3.2); box(...q, up, 2, 2.2, on(...q) + 0.3, on(...q) + 0.6, flat(0x8d979c, 0x3a4a68, { airy: true })); }
    for (let k = 0; k < 30; k++) { const q = at(14 + hash(k, 2911) * 34, 24 + hash(k, 2912) * 9), w = 1.2 + hash(k, 2913) * 2.6, z = on(...q); box(...q, hash(k, 2914) < 0.6 ? up : across, w, w * 0.6, z, z + 0.7 + hash(k, 2915), flat(0xaeb4b6, hash(k, 2916) < 0.5 ? 0xd9dcdb : 0xc3cacd)); }
    for (const b of [28, 31]) for (let a = 18; a < 46; a += 4) rod(at(a, b), on(...at(a, b)) + 0.9, at(a + 4, b), on(...at(a + 4, b)) + 0.9, 0.3, 0xc9ced0);
    { const q = at(46, 16); box(...q, up, 6, 5, on(...q), on(...q) + 2.6, flat(WHITE, 0x8d8a84)); turn(...at(46, 27), [[on(...at(46, 27)), 1.2], [on(...at(46, 27)) + 1.8, 1.2]], 0xc3cacd); }

    // ---- round about: cars by the doors and on the side street, the ambulance, the generator's yellow cage, shrubs, people
    car(...front.q(12, 4.5), up, 2921); car(...front.q(36, 4.5), up, 2922); s.coach(...front.q(21, 4.6), up, 5.4, 0xf8f8f6);
    car(-2693, 2327, [0.877, -0.48], 2923); car(-2676, 2317.5, [0.877, -0.48], 2924);
    { const q: P = [-2668, 2312]; box(...q, [0.877, -0.48], 4, 2.6, g - 0.3, g + 2.2, flat(0xe0b12c, 0x8d8a84)); box(-2686.5, 2264, [0.877, -0.48], 3, 2, g - 0.3, g + 2.4, flat(0xd9dcdb, 0xb9bec1)); }
    for (let t = 2; t < 16; t += 2.2) bush(...sw.q(t, 1.8), 0.6, 2930 + t);
    for (const t of [3, 9]) { const q = front.q(48, t - 2); s.tree(q, 1.5, "leaf", 2940 + t); }
    crowd(ccw([front.q(18, 2), front.q(36, 2), front.q(36, 5), front.q(18, 5)]), 8, 2950);
    board(...front.q(8, 6), heightAt(-2718, 2298) + 2.6, "ACIL", 1, 0xfbfaf6, 0xc4202c, true);
  },
};
