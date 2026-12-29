// Olimpos Private Hospital on Çamlık Caddesi: a white block of six storeys under a curved gable with a porthole, the name in red,
// a black-framed lattice over the doors, yellow frames round the two glazed lower floors, a glass terrace on top, a taller beige
// stair tower with red H's at the back, a low glazed wing to the west, and its sandy car park to the north among the pines.
// Plan off satellite images of 2026; looks from Street View (Sep 2024) and photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** The building's own axes from its front western corner: `u` along the front to the east-south-east, `v` back from the avenue. */
const U: P = [0.916, -0.401], V: P = [0.401, 0.916];
const at = (u: number, v: number): P => [-4705.1 + U[0] * u + V[0] * v, -4421.6 + U[1] * u + V[1] * v];
const quad = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const WHITE = 0xf3f1ea, BEIGE = 0xd9ceb6, YELLOW = 0xf2c21c, DARK = 0x24272c, RED = 0xc01f2e, GLASS = 0x3d5f74, GREEN = 0x5f8f7c, ROOF = 0xc9c5bb;
/** The pines between it and the neighbour to the east. */
const GROVE: P[] = [at(22, -3), [-4668, -4444], [-4653, -4448], [-4650, -4420], [-4662, -4413], at(29, 12), at(23, 2)];
const zone = ccw([at(-7, -5), at(21, -5), [-4668, -4444], [-4653, -4448], [-4650, -4420], [-4645, -4405], [-4642, -4390], [-4655, -4375], [-4671, -4362], [-4690, -4353], [-4702, -4354], [-4704.5, -4378], [-4707, -4400]]);

export const olimpos: Resort = {
  name: "Ozel Olimpos Hastanesi", zone,
  decks: [{ p: quad(-7, 22, -5, 30), out: 4 }],
  lamps: [[[-4700, -4364], [-4652, -4394]]],
  tree: (x, y, r) => (inside(quad(-7, 26, -5, 32), x, y) || inside([[-4700, -4360], [-4672, -4366], [-4652, -4390], [-4666, -4406], [-4704, -4392]], x, y) ? null : r < 1.6 ? "bush" : "pine"),

  ground({ paint, way }) {
    paint(zone, C.GRAVEL); paint(GROVE, C.SOIL);
    // the pavement before the doors, the worn asphalt of the car park behind
    paint(quad(-7, 21, -5, 0), C.PAVE);
    paint(ccw([[-4704, -4358], [-4690, -4355], [-4672, -4364], [-4657, -4377], [-4645, -4392], [-4649, -4403], [-4662, -4411], at(24, 13), at(20, 27), at(-5, 31), [-4705, -4380]]), C.PARKING);
    paint(quad(19, 27, 2, 24), C.PAVERS);
    for (let u = 7; u < 13; u += 1.4) way([at(u, -4.5), at(u, -1.5)], 0.35, C.LINE);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, bush, palm, flags, solar, plant, rooms, person, clear, canopy } = s, g = heightAt(...at(9, 8));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(u0, u1, v0, v1), g + z0, g + z1, flat(wc, rc, o));
    /** A name in red along a wall that faces out from the building: `dir` is the way it reads. */
    const name = (p: P, dir: P, text: string, z: number, size: number, back: number) => { const cell = size / PPM / dir[0], rise = size / PPM / CP; box(p[0], p[1], dir, (breadth(text) + 2) * cell, 0.3, g + z, g + z + rise * 5 + 0.4, flat(back, back, { bright: true, sign: { text, colours: [RED], cell, rise, left: cell, up: 0.2 } })); };
    // ---- the block: glazed ground and first floors, the yellow band, three floors of white
    slab(0, 19, 0, 26.4, -1, 8.4, GLASS, ROOF, { wall: Wall.GLASS });
    slab(-0.3, 19.3, -0.3, 26.6, 8.4, 9.2, YELLOW, YELLOW);
    slab(0, 19, 0, 26.4, 9.2, 19.4, WHITE, ROOF, { roof: Roof.FLAT, bright: true });
    for (const u of [0, 6, 13, 18.6]) slab(u, u + 0.4, -0.45, 0, -0.5, 8.4, YELLOW, YELLOW);
    slab(0, 19, -0.35, 0, 4.3, 4.8, WHITE);
    for (const v of [0, 8.8, 17.6, 25.9]) slab(19, 19.45, v, v + 0.5, -0.5, 8.4, v ? WHITE : YELLOW, WHITE);
    slab(19, 19.3, 0.4, 26, 4.3, 4.8, WHITE);
    rooms([at(1, -0.4), at(18, -0.4)], g + 1, 2, 3.9, 3.4, 0.75);
    // the eastern side: three rows of small windows, the ledges under them, the name along the top
    for (const z of [10, 13, 16]) { for (let v = 3.6; v < 24.5; v += 3.3) { slab(19, 19.12, v, v + 1.5, z - 0.2, z + 1.8, 0xc7cbcd); slab(19.12, 19.2, v + 0.15, v + 1.35, z, z + 1.55, 0x2f4658); } rooms([at(19.2, 3.4), at(19.2, 24.5)], g + z - 0.1, 1, 3, 3.3, 0.35); slab(19, 19.15, 0, 26.4, z + 2.3, z + 2.45, 0xd8d5cc); }
    name(at(19.35, 14.4), V, "OLIMPOS HASTANESI", 17.5, 0.95, WHITE);
    // HASTANE downwards at the corner
    slab(19, 19.3, 0.2, 2.9, 4.8, 17.4, WHITE, WHITE, { bright: true }); [..."HASTANE"].forEach((ch, i) => name(at(19.5, 1.55), V, ch, 15.6 - i * 1.75, 1, WHITE));
    // ---- the front: the black frame with its white lattice, the gable over it, the porthole and the name
    slab(5.4, 13.6, -0.5, 0, 8.4, 18.8, DARK);
    slab(6.3, 12.7, -0.62, -0.5, 9.4, 18, 0xe8e9ea);
    for (let z = 9.9; z < 17.8; z += 0.85) for (let u = 6.7; u < 12.4; u += 0.85) slab(u + (Math.round(z / 0.85) & 1) * 0.4, u + 0.34 + (Math.round(z / 0.85) & 1) * 0.4, -0.7, -0.62, z, z + 0.34, 0x8e989e);
    for (const u of [2, 16.2]) for (const z of [10.4, 13.4, 16.4]) slab(u, u + 0.9, -0.12, 0, z, z + 0.25, 0xc9c6bd);
    for (let u = -0.3; u < 19.2; u += 0.65) { const t = Math.min(1, Math.abs(u + 0.33 - 9.5) / 9.8), top = 22.6 + 2.6 * Math.cos(t * 1.45) - (t > 0.93 ? -0.9 : 0); slab(u, u + 0.66, -0.55, 0.25, 19.2, top, WHITE, 0xfaf9f4, { bright: true }); }
    box(...at(9.5, -0.68), U, 3.4, 0.2, g + 20.2, g + 24, flat(WHITE, WHITE, { airy: true, bright: true, sign: { text: "", colours: [DARK, 0x4f8ca6], cell: 0.34, rise: 0.42, left: 0, up: 0, art: ["..#####..", ".##+++##.", "##+++++##", "#+++++++#", "#+++++++#", "#+++++++#", "##+++++##", ".##+++##.", "..#####.."] } }));
    name(at(4, -0.75), U, "OLIMPOS", 20.1, 1.3, WHITE); name(at(15, -0.75), U, "HASTANESI", 20.1, 1.2, WHITE);
    // ---- the doors under a glass porch, the café's red awning at the western corner
    slab(6.6, 12.6, -2.6, 0, 3.7, 4, 0x9fb6c2, 0xb9d0da); for (const u of [6.8, 12.2]) rod(at(u, -2.4), g, at(u, -2.4), g + 3.7, 0.09, DARK); slab(8.2, 10.8, -0.55, -0.4, 0, 3.2, DARK);
    slab(-5.8, 5, -2.8, 0, 3.1, 3.4, 0xb6323a, 0xc8434a); for (let u = -5.6; u < 5; u += 1.3) slab(u, u + 0.65, -2.82, -2.6, 2.85, 3.1, 0xf4efe6);
    for (let k = 0; k < 4; k++) s.table(at(-4.6 + k * 2.6, -1.4), 0xf4efe6, k);
    // ---- the roof: the glazed terrace round the front and the eastern side, plant, sun panels
    slab(9, 19.1, 0.6, 18, 19.4, 21.8, GREEN, 0xdfe3e1, { wall: Wall.GLASS }); slab(8.7, 19.4, 0.3, 18.3, 21.8, 22.1, WHITE, 0x6e7579); for (let v = 2; v < 17; v += 2.4) slab(10, 18.4, v, v + 1.3, 22.1, 22.35, 0x3b4654, 0x44516a);
    for (let v = 1; v < 18; v += 1.6) slab(19.1, 19.2, v, v + 0.16, 19.4, 21.8, WHITE);
    plant(quad(0, 8, 2, 16), g + 19.4, 5, 3001); solar(quad(10, 18, 19, 25), g + 19.4, U, 2.2);
    for (let v = 1.5; v < 17; v += 2.2) slab(0.2, 8, v, v + 0.2, 19.4, 19.55, 0x9a9a92);
    // ---- the stair tower at the back, taller, its red H's and the name on a frame above
    slab(0, 8.6, 17.5, 26.6, 19.4, 26.6, BEIGE, ROOF, { roof: Roof.FLAT });
    for (let z = 20.2; z < 26; z += 0.55) { slab(0.4, 8.2, 17.38, 17.5, z, z + 0.2, 0xb9ad94); }
    name(at(4.3, 17.25), U, "H", 21.4, 3, 0xf6f4ee); name(at(8.75, 22), V, "H", 21.4, 3, 0xf6f4ee);
    for (const u of [1.2, 4.3, 7.4]) rod(at(u, 19), g + 26.6, at(u, 19), g + 28, 0.07, 0x6d757b);
    name(at(4.3, 18.9), U, "OLIMPOS", 27.2, 1.4, 0xe9e6de);
    for (let z = 10; z < 19; z += 3) slab(19, 19.15, 25, 26.2, z, z + 1.7, 0x2f4658);
    // ---- the western wing: two floors, a band of green glass, its glazed roof; the steel platform and generators behind
    slab(-5.8, 0, 0.5, 22, -1, 4.2, BEIGE); slab(-5.8, 0, 0.5, 22, 4.2, 8, GREEN, 0xb6c9c4, { wall: Wall.GLASS }); slab(-6.1, 0, 0.2, 22.3, 8, 8.4, WHITE, ROOF);
    for (let v = 2; v < 22; v += 2.4) slab(-5.6, -0.2, v, v + 0.25, 8.4, 8.55, 0x8fa9a8);
    for (const u of [-5.4, -0.6]) for (const v of [22.4, 25.6, 29]) rod(at(u, v), g - 0.3, at(u, v), g + 4.6, 0.1, 0x8d979c);
    slab(-5.6, -0.4, 22.2, 29.2, 4.6, 4.85, 0x8d979c, 0xaab2b6, { airy: true }); for (let k = 0; k < 6; k++) slab(-5 + (k % 2) * 2.4, -3.4 + (k % 2) * 2.4, 22.6 + Math.floor(k / 2) * 2.2, 23.8 + Math.floor(k / 2) * 2.2, 4.85, 6, 0xe4e6e6, 0xcfd3d4);
    for (const u of [1, 6.4]) slab(u, u + 4.4, 27.2, 29.6, -0.3, 2.4, 0xd9a52c, 0xe6b84a);
    // the ambulances' canopy on the eastern side
    canopy(quad(19.6, 26, 13, 19), 3.4, 0xf4f4f0);
    s.coach(...at(23, 16), V, 6, 0xf4f5f3);
    // ---- the front: a palm, flags, posts along the kerb, people; the car park
    palm(at(-1.5, -4), 9.5, 3010, 3.2); flags([at(19.5, -3.6), at(22.6, -3.2)], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]);
    for (let u = 0; u < 7; u += 1.6) rod(at(u, -4.8), g, at(u, -4.8), g + 0.9, 0.1, 0xc8372d);
    for (let k = 0; k < 7; k++) person(...at(1 + hash(k, 3011) * 16, -4 + hash(k, 3012) * 2.6), 3020 + k);
    bush(...at(14.5, -1.4), 0.7, 3030); bush(...at(16.8, -1.4), 0.7, 3031);
    for (let k = 0; k < 130; k++) { const x = -4688 + hash(k, 3014) * 40, y = -4448 + hash(k, 3015) * 36; if (inside(GROVE, x, y)) s.tree([x, y], 1.8 + hash(k, 3016) * 1.7, k % 4 ? "pine" : "leaf", 3600 + k); }
    const row = (a: P, b: P, full: number, seed: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = 1.4, k = 0; t < l - 1; t += 2.8, k++) if (hash(seed, k, 3013) < full) { const x = a[0] + d[0] * t, y = a[1] + d[1] * t; if (clear(x, y, 1.2)) car(x, y, [-d[1], d[0]], seed + k); } };
    row([-4696, -4361], [-4674, -4370], 0.85, 3100); row([-4699, -4376], [-4668, -4389], 0.6, 3200); row([-4688, -4387], [-4664, -4397], 0.65, 3300); row([-4667, -4376], [-4650, -4392], 0.75, 3400); row([-4680, -4401], [-4661, -4409], 0.7, 3500);
    turn(...at(19.8, -4.6), [[g, 0.1], [g + 2.6, 0.1]], 0x6d757b); box(...at(19.8, -4.6), U, 1.1, 0.2, g + 2.6, g + 3.7, flat(RED, RED, { airy: true, bright: true }));
  },
};
