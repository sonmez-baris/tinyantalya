// The Gülgün Nihat Ömür schools on Göksu Caddesi: the middle school, three storeys of cream bays between orange piers under an orange
// tile hip roof, its door and name on the western end; the primary wing and kindergarten south of it, one storey in yellow on a stone
// plinth, a salmon western end, a pale sheet roof down its middle; the yard with its painted courts and sun, a canteen shelter,
// trees along the northern wall, a blue wall with black railings round it all.
// Measured on OpenStreetMap, satellite pictures of 2026, Street View of March and September 2024.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { inside, offset, walk } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The middle school's western corner, the direction of the two buildings (to the north-east) and across them (to the south-east). */
const O: P = [-2134.7, 4248.4], U: P = [0.825, 0.565], V: P = [0.565, -0.825];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const ZONE = ccw([[-2170, 4284], [-2119, 4200.5], [-2114, 4205.5], [-2060.5, 4242], [-2072, 4265], [-2091, 4292], [-2110, 4316.5], [-2121, 4318.5]]);
const CREAM = 0xe9d3a4, ORANGE = 0xd98a4e, TILE = 0xb4705a, YELLOW = 0xeeda8e, SALMON = 0xe39a72, STONEWORK = 0xc7b08c, SHEET = 0xe6e6e0;
const HOUSES = [R(0, 49.6, 0, 19.5), R(-2, 63, 21, 43.5)];
/** The middle of the futsal court and its half sides, along and across. */
const COURT: P = [-2125.4, 4286.2];
const cq = (a: number, b: number): P => [COURT[0] + U[0] * a - U[1] * b, COURT[1] + U[1] * a + U[0] * b];
const RAILS: P[] = [[-2114.5, 4206], [-2118.8, 4202], [-2168.5, 4283.5], [-2121, 4317], [-2110.5, 4315], [-2091.5, 4291], [-2073, 4264], [-2061.5, 4242], [-2114.5, 4206]];

export const gulgunNihatOmur: Resort = {
  name: "Gulgun Nihat Omur Okulu", zone: ZONE,
  decks: [{ p: R(-6, 66, -44, 46), out: 4 }],
  tree(x, y, _r, k) { return HOUSES.some(p => inside(p, x, y)) || inside([cq(-18, -10), cq(18, -10), cq(18, 10), cq(-18, 10)], x, y) ? null : k < 0.35 ? "pine" : "leaf"; },

  ground({ paint, way, ring }) {
    paint(ZONE, C.PAVERS);
    paint(ccw([cq(-20, -22), cq(24, -22), cq(24, 12), cq(-20, 12)]), C.CONCRETE);
    // the futsal court: pale ground, white lines, the blue half rounds before the goals and the spot in the middle
    paint(ccw([cq(-16.5, -8.8), cq(16.5, -8.8), cq(16.5, 8.8), cq(-16.5, 8.8)]), C.PLAZA);
    ring([cq(-16.2, -8.5), cq(16.2, -8.5), cq(16.2, 8.5), cq(-16.2, 8.5)], 0.3, C.LINE); way([cq(0, -8.5), cq(0, 8.5)], 0.3, C.LINE);
    for (const e of [-1, 1]) paint(ccw(Array.from({ length: 13 }, (_, k): P => { const a = (k / 12) * Math.PI - Math.PI / 2; return cq(e * (16.2 - Math.cos(a) * 6), Math.sin(a) * 6); })), C.COBALT);
    paint(arc(COURT, 1.7, 0, 340, 17), C.COBALT);
    // the small court beside it with two rings, the painted sun, the hopscotch
    paint(ccw([[-2153.5, 4270], [-2146, 4262.5], [-2136.5, 4272], [-2144, 4279.5]]), C.PLAZA);
    for (const q of [[-2148.5, 4270], [-2142, 4275]] as P[]) paint(arc(q, 1.4, 0, 340, 17), C.COBALT);
    ring(arc([-2125.2, 4305.5], 3.6, 0, 345, 23), 0.45, C.LINE); ring(arc([-2125.2, 4305.5], 1.9, 0, 340, 17), 0.35, C.AMBER);
    for (let k = 0; k < 6; k++) paint(ccw([[-2135.5 + k * 0.8, 4297 + k * 0.55], [-2134.9 + k * 0.8, 4297.4 + k * 0.55], [-2136.1 + k * 0.8, 4299.2 + k * 0.55], [-2136.7 + k * 0.8, 4298.8 + k * 0.55]]), k % 2 ? C.ROSE : C.AMBER);
    paint(arc([-2120.4, 4213.8], 2.4, 0, 345, 23), C.AMBER);
    // the garden at the western end, the planted walk between the buildings, beds along the northern wall
    paint(ccw([[-2156, 4262], [-2141, 4238], [-2132, 4244], [-2146, 4268]]), C.LAWN); paint(R(2, 47, 19.6, 21), C.GARDEN);
    paint(ccw([[-2167, 4283], [-2122, 4315.5], [-2124, 4311], [-2163, 4282]]), C.GARDEN);
    way([at(-6, 10), at(-19, 6)], 4, C.PAVERS);
  },

  shapes(s) {
    const { box, prism, turn, rod, rail, heightAt, tree, crowd, bush } = s, g = heightAt(...at(25, 15));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const hip = (p: P[], h: number, slope = 0.42) => prism(p, g + h, g + h + 0.25, { wall: Wall.PLAIN, roof: Roof.HIP, slope, wc: 0xbf7a62, rc: TILE });
    const walls = (p: P[], h: number, wc: number, floor: number) => prism(p, g - 1, g + h, { wall: Wall.SCHOOL, wc, rc: TILE, floor, roof: Roof.PLAIN });
    /** Piers against a side from p to q that one sees. */
    const piers = (p: P, q: P, h: number, n: number, c: number) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; for (let k = 0; k <= n; k++) { const t = 0.4 + (k / n) * (l - 0.8); box(p[0] + u[0] * t + u[1] * 0.15, p[1] + u[1] * t - u[0] * 0.15, u, 0.8, 0.4, g - 1, g + h, flat(c)); } };
    /** A blue board with white letters on a side from p to q. */
    const sign = (p: P, q: P, z: number, text: string) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], cell = 0.8 / PPM / u[0], rise = 0.8 / PPM / CP, w = wide(text) * cell + 1.2; box((p[0] + q[0]) / 2 + u[1] * 0.35, (p[1] + q[1]) / 2 - u[0] * 0.35, u, w, 0.2, g + z, g + z + 6.4 * rise, flat(0x2c5fa8, 0x2c5fa8, { bright: true, sign: { text, colours: [0xf6f8fa], cell, rise, left: 0.6, up: 0.7 * rise } })); };

    // ---- the middle school: three storeys, the western end with its door, the stair head rising through the roof
    walls(R(0, 49.6, 0.6, 19.2), 11.4, CREAM, 3.6); hip(R(-0.2, 49.8, 0.2, 19.6), 11.4, 0.4);
    piers(at(0, 19.2), at(49.6, 19.2), 11.3, 9, ORANGE); piers(at(0, 0.6), at(0, 19.2), 11.3, 1, ORANGE);
    walls(R(33.5, 41.5, 4, 14), 15.6, CREAM, 3.6); hip(R(33.3, 41.7, 3.8, 14.2), 15.6, 0.45);
    for (const u of [8, 22, 45]) box(...at(u, 9.8), U, 0.9, 0.9, g + 14, g + 16, flat(0xd9cbb8, 0x8a5a48));
    box(...at(-0.9, 10), V, 6.4, 1.8, g + 3.3, g + 3.65, flat(0x6a3a30, 0x7a463a)); box(...at(-0.05, 10), V, 3.6, 0.2, g, g + 3, flat(0x39434f));
    for (const v of [7.4, 12.6]) turn(...at(-1.6, v), [[g - 0.2, 0.14], [g + 3.3, 0.14]], 0x555b60);
    for (let k = 0; k < 3; k++) box(...at(-1.6 - k * 0.55, 10), V, 7.6 + k, 1.6 + k * 0.4, g - 0.6, g + 0.5 - k * 0.2, flat(0xbfb6a6, 0xd2cabb));
    sign(at(0, 2), at(0, 18), 4.4, "ORTAOKULU");

    // ---- the low wing: two tiled ranges and end blocks round a pale sheet roof over the hall between them
    const low = (p: P[], wc: number, h = 4.4) => { walls(p, h, wc, h); prism(offset(p, 0.12), g - 1, g + 1.1, { wall: Wall.STONE, wc: STONEWORK, rc: STONEWORK, roof: Roof.PLAIN }); };
    low(R(8, 62.4, 30, 43), YELLOW); low(R(-1.8, 8, 27, 43), SALMON); low(R(-1.6, 15, 21.6, 30), SALMON); low(R(42, 62.4, 21.6, 30), YELLOW); low(R(15, 42, 23, 30), YELLOW, 4.8);
    hip(R(7.8, 62.6, 29.8, 43.2), 4.4, 0.45); hip(R(-2, 8.2, 26.8, 43.2), 4.45, 0.45); hip(R(-1.8, 15.2, 21.4, 30.2), 4.38, 0.45); hip(R(41.8, 62.6, 21.4, 30.2), 4.38, 0.45);
    for (const [u0, u1] of [[6, 16], [46, 56]]) { walls(R(u0, u1, 38, 44.6), 4.4, YELLOW, 4.4); hip(R(u0 - 0.2, u1 + 0.2, 37.8, 44.8), 4.5, 0.55); }
    prism(R(14.6, 42.4, 22.6, 30.6), g + 5.3, g + 5.8, { wall: Wall.PLAIN, wc: 0xd2d2cc, rc: SHEET, roof: Roof.METAL });
    for (const [u, v] of [[24, 36], [36, 37], [52, 33]]) box(...at(u, v), U, 0.8, 0.8, g + 5.8, g + 7.6, flat(0xd9cbb8, 0x8a5a48));
    box(...at(52, 24.5), U, 4, 2.6, g + 5.2, g + 5.6, flat(0x8d98a4, 0x56616e));
    // the red-brown fascia and the name of the kindergarten on the western end
    box(...at(-2.1, 35), V, 16.4, 0.3, g + 3.7, g + 4.4, flat(0xa83c34, 0xb04840)); sign(at(-1.8, 27), at(-1.8, 43), 2.2, "ANAOKULU");

    // ---- the canteen's shelter with its green tables, the shed and the little kiosks along the eastern street
    for (const [u0, u1, v0, v1, c] of [[51, 57, 9, 20, 0xe9e8e2], [57, 61, 11, 19, 0xaeb4b8]] as [number, number, number, number, number][]) { const p = R(u0, u1, v0, v1); for (const q of p) rod(q, g - 0.3, q, g + 2.9, 0.09, 0x5b6167); prism(p, g + 2.9, g + 3.15, { wall: Wall.PLAIN, wc: c, rc: c, roof: Roof.METAL, airy: true }); }
    for (let k = 0; k < 6; k++) box(...at(52.5 + (k % 2) * 2.8, 10.5 + Math.floor(k / 2) * 3.2), U, 1.8, 0.8, g, g + 0.8, flat(0x3f8a55, 0x4fa066));
    { const q: P = [-2091.5, 4290.5], z = heightAt(...q); box(...q, U, 3.6, 3.6, z - 0.3, z + 2.6, flat(0xd9c2a0)); box(...q, U, 4.4, 4.4, z + 2.6, z + 2.85, { roof: Roof.HIP, slope: 0.7, wc: 0xa8503a, rc: 0xbd6a47 }); }
    { const q: P = [-2131.8, 4216], z = heightAt(...q); box(...q, U, 4, 3.2, z - 0.3, z + 2.8, flat(0x8a9299, 0x6d757b)); }

    // ---- goals and baskets, the flag, the trees along the northern wall and at the corner, shrubs, the blue wall and its railings
    for (const e of [-1, 1]) { const a = cq(e * 16.4, -1.5), b = cq(e * 16.4, 1.5); for (const q of [a, b]) rod(q, g, q, g + 2, 0.09, 0xf4f4f0); rod(a, g + 2, b, g + 2, 0.09, 0xf4f4f0); }
    for (const q of [[-2152, 4268.5], [-2138, 4274]] as P[]) { const z = heightAt(...q); rod(q, z, q, z + 3, 0.12, 0xc9ced0); box(...q, V, 1.6, 0.14, z + 2.8, z + 3.9, flat(0xf4f4f0)); }
    { const q = at(-7, 2), z = heightAt(...q); rod(q, z, q, z + 9, 0.11, 0xd9dcdb); s.add({ k: "flag", x: q[0], y: q[1], t: z + 8.8, g: 1.5 }); }
    for (let k = 0; k < 9; k++) tree([-2162 + k * 4.6, 4284.8 + k * 3.4], 2 + (k % 3) * 0.2, "leaf", 7200 + k);
    for (const [x, y, r] of [[-2117, 4312, 3], [-2111.5, 4309, 2.8], [-2108, 4304, 3.2], [-2102, 4300, 2.6], [-2114, 4302, 2.4], [-2151, 4255, 2.4], [-2163, 4278, 2.6]]) tree([x, y], r, "leaf", 7220 + x);
    for (let k = 0; k < 14; k++) bush(...at(4 + k * 3, 20.3), 0.55, 7240 + k);
    for (let i = 0; i + 1 < RAILS.length; i++) walk([RAILS[i], RAILS[i + 1]], 2.6, 1.3, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.66, 0.35, z - 0.8, z + 1.1, flat(0x8fb0c8, 0xa7c2d6)); });
    rail(RAILS, 0x2f3338, 0.06);
    crowd(ccw([cq(-14, -7), cq(14, -7), cq(14, 7), cq(-14, 7)]), 22, 7260); crowd(ccw([cq(4, -18), cq(20, -18), cq(20, -11), cq(4, -11)]), 9, 7261);
  },
};
