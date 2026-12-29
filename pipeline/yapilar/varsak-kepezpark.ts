// Kepez Park Varsak in Süleyman Demirel Mahallesi: the Adnan Menderes olympic pool hall under a broad white gable roof, its walls
// washed with blue waves; before it the low office wing with air handlers on its roof and three great glass fronts towards the park;
// the car park behind, and north of it the fairy-tale park: its canal traced round the island of little houses, rock towers,
// domes and a little theatre, footbridges, the playground by the avenue, tree belts, pink paths, the KepezPark gate tower and the
// cinema. Measured on satellite pictures of 2026, Street View of September 2017, photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { curve, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { glaze } from "./kuzey-glaze.ts";

/** The hall's western corner, the direction of its ridge (to the north-east) and across it (to the south-east). */
const O: P = [-4712.5, 10304], U: P = [0.66, 0.751], V: P = [0.751, -0.66];
const at = (s: number, t: number): P => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
const R = (s0: number, s1: number, t0: number, t1: number): P[] => ccw([at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]);

const ZONE = ccw([[-4777, 10262], [-4742, 10214], [-4700, 10222], [-4662, 10213], [-4632, 10210], [-4606, 10238], [-4629, 10279], [-4614, 10300], [-4603, 10361], [-4645, 10399], [-4674, 10426], [-4708, 10446], [-4748, 10430], [-4779, 10417.5], [-4811.5, 10416], [-4820, 10399], [-4812, 10366], [-4804, 10332], [-4790, 10293]]);
/** The two banks of the park's canal: outer, and the island's. */
const BANK: P[] = [[-4789.3, 10393], [-4783, 10408.3], [-4772.5, 10415.3], [-4761.3, 10417.4], [-4749.4, 10414.6], [-4743.5, 10413.9], [-4736.1, 10416.5], [-4729.6, 10423.3], [-4719.8, 10428.9], [-4711.2, 10428.4], [-4704.5, 10422.6], [-4698, 10412.6], [-4687.9, 10409.5], [-4678.1, 10402.1], [-4673.3, 10392.5], [-4674.1, 10383.1], [-4680.2, 10374.7], [-4684.6, 10363.2], [-4690.5, 10354.3], [-4700.2, 10347.3], [-4710.9, 10341.9], [-4724.4, 10332], [-4736.7, 10327], [-4749.7, 10320.8], [-4751.3, 10313], [-4749.6, 10301.6], [-4758.3, 10295.2], [-4766.8, 10304], [-4773.4, 10315.4], [-4774, 10326], [-4770.8, 10339.6], [-4768.8, 10355.2], [-4775, 10368.2], [-4783.3, 10382.7]];
const ISLAND: P[] = [[-4778.1, 10389.1], [-4776.8, 10395.3], [-4770.5, 10402.2], [-4759.8, 10405.2], [-4747.4, 10402.7], [-4739.6, 10401.3], [-4733.2, 10411.6], [-4727.3, 10418], [-4719.9, 10420.7], [-4712.6, 10415.2], [-4706.1, 10405.2], [-4697.2, 10402.8], [-4686.6, 10399.9], [-4680, 10393.4], [-4679.4, 10385.1], [-4685.4, 10380], [-4689.9, 10371.2], [-4694.4, 10361], [-4699.5, 10355.6], [-4707.1, 10354.4], [-4718, 10354.3], [-4727.6, 10351.8], [-4733.5, 10344.2], [-4735.1, 10336.1], [-4741.9, 10328.8], [-4749.8, 10323.5], [-4756.6, 10324.4], [-4762.7, 10329.1], [-4764.2, 10335.2], [-4762, 10343.3], [-4760.9, 10355], [-4763.2, 10368.1], [-4770.1, 10380.6]];
const CINEMA: P[] = [[-4657, 10240.6], [-4642, 10256.6], [-4616.4, 10237.4], [-4631.3, 10220.3]];
const WING: [number, number][] = [[-19, -16.5], [11, -17], [11, 0], [0, 0], [0, 50], [18, 50], [18, 57], [-9, 59], [-19, 52]];
const WHITE = 0xf1f1ee, PALE = 0xdbe6ea, WAVE = 0x2f7693, FOAM = 0x7fb6c9, DARK = 0x233a54, CREAM = 0xdcd7c8, RED = 0xb5332e;

export const varsakKepezpark: Resort = {
  name: "Kepez Park Varsak", zone: ZONE,
  decks: [{ p: ccw([at(-24, -20), at(76, -4), at(76, 56), at(-24, 62)]), out: 5 }],
  lots: [{ l: [at(74.5, 4), at(74.5, 40)], full: 0.25 }, { l: [at(30, 61), at(68, 61)], full: 0.35 }, { l: [at(28, 74), at(66, 74)], full: 0.2 }, { l: [at(-4, 62), at(24, 63)], full: 0.3 }],
  edges: [{ l: [[-4629, 10279], [-4614, 10300], [-4604, 10359], [-4645, 10397]], kind: "fence", h: 1.6, c: 0x3f4a52 }],
  lamps: [BANK.filter((_, i) => i < 24), [[-4777, 10390], [-4757, 10405], [-4736, 10400], [-4720, 10419], [-4700, 10404], [-4682, 10388], [-4697, 10357], [-4727, 10350], [-4750, 10322], [-4763, 10340], [-4764, 10372]], [at(-24, -18), at(-24, 20), at(-24, 56)], [[-4751, 10300], [-4742, 10280], [-4726, 10262], [-4700, 10252], [-4672, 10235]], [at(76, 2), at(76, 54)], [at(20, 68), at(72, 68)]],
  tree(x, y, _r, k) {
    if (inside(R(-22, 74, -19, 62), x, y) || inside(CINEMA, x, y) || inside(BANK, x, y)) return null;
    return x < -4716 && y < 10328 && k < 0.6 ? "pine" : k < 0.2 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ZONE, C.LAWN);
    // the canal between its pale rim and the island of rose-coloured concrete (the satellite saw it drained; it is filled in season)
    ring(BANK, 1.4, C.RIM); paint(BANK, C.AZURE); ring(ISLAND, 1.4, C.RIM); paint(ISLAND, C.TERRACE);
    // the walk round the canal, the paths south of the hall, the dark rubber of the playground to the west
    ring([...BANK.map(([x, y]): P => [x + (x + 4727) * 0.075, y + (y - 10372) * 0.075])], 3, C.TERRACE);
    way([[-4750, 10298], [-4745, 10286], [-4735, 10274], [-4728, 10262], [-4716, 10254], [-4700, 10251], [-4686, 10240], [-4670, 10230], [-4658, 10219]], 4.5, C.TERRACE);
    way([[-4752, 10298], [-4764, 10290], [-4765, 10262], [-4750, 10252], [-4738, 10238], [-4722, 10232], [-4714, 10220]], 3.5, C.TERRACE);
    paint(curve([[-4803, 10393], [-4792, 10388], [-4781, 10366], [-4785, 10340], [-4794, 10343], [-4799, 10368]]), C.RUBBER);
    paint(ccw([at(-23, 8), at(-23, 42), at(-31, 38), at(-31, 12)]), C.TERRACE);
    // the footbridges
    for (const l of [[[-4775.7, 10367.1], [-4762.8, 10367]], [[-4734, 10423], [-4731, 10408]], [[-4688, 10394], [-4673, 10399]], [[-4735, 10347], [-4727, 10330]]] as P[][]) way(l, 2.6, C.WOOD);
    // behind the hall the car park and its drive, round the wing a pale walk
    paint(ccw([at(73, -4), at(84, -2), [-4612, 10345], [-4612, 10305], [-4629, 10280], at(20, 82), at(20, 57), at(73, 52)]), C.PARKING);
    paint(ccw([at(-23, -19), at(11, -20), at(11, -16), at(19, 58), at(-9, 62), at(-23, 54)]), C.PAVERS);
    way([at(73, -6), at(80, 30), at(40, 68), at(4, 68)], 5.5, C.ASPHALT);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, spire, crowd, rail, tree } = s, g = heightAt(...at(20, 25));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (s0: number, s1: number, t0: number, t1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(R(s0, s1, t0, t1), g + z0, g + z1, flat(wc, rc, o));

    // ---- the pool hall: walls, a row of high windows, the gable of white sheet
    const hall = R(0, 72, 0, 50);
    prism(hall, g - 1.5, g + 12.4, flat(PALE, WHITE, { roof: Roof.FLAT, bright: true }));
    const k = 3.2 / 25, up = (t0: number, t1: number, sign: number, edge: number) => { const q = at(0, edge); prism(R(-0.7, 72.7, t0, t1), g + 12.2, g + 16, { wall: Wall.PLAIN, wc: WHITE, rc: 0xf1f1ed, roof: Roof.SEAM, plane: [V[0] * k * sign, V[1] * k * sign, g + 12.5 - (V[0] * q[0] + V[1] * q[1]) * k * sign] }); };
    up(-0.7, 25, 1, -0.7); up(25, 50.7, -1, 50.7);
    // blue waves along the two walls one sees, windows over them
    const wave = (from: P, u: P, l: number, phase: number) => {
      for (let m = 0.6; m < l; m += 1.2) {
        const q: P = [from[0] + u[0] * m + u[1] * 0.12, from[1] + u[1] * m - u[0] * 0.12], z = 4.6 + Math.sin(m / 6.5 + phase) * 1.8;
        box(...q, u, 1.24, 0.14, g + z, g + z + 1.3, flat(WAVE, WAVE, { airy: true, bright: true })); box(...q, u, 1.24, 0.14, g + z - 1.1, g + z - 0.6, flat(FOAM, FOAM, { airy: true, bright: true })); box(...q, u, 1.24, 0.14, g - 1, g + 0.9 + Math.sin(m / 9 + phase + 2) * 0.5, flat(0x4d8ca6, 0x4d8ca6, { airy: true, bright: true }));
      }
    };
    wave(at(0, 50), U, 72, 0); wave(at(0, 0), V, 50, 2.4);
    for (let m = 26; m < 70; m += 2.6) box(...at(m, 50.2), U, 1.9, 0.14, g + 8.8, g + 10.8, flat(DARK, DARK, { airy: true, neon: (m * 5) % 13 < 4 ? 0xffd48a : undefined }));
    for (let m = 3; m < 20; m += 2.6) box(...at(m, 50.2), U, 1.9, 0.14, g + 9.4, g + 10.8, flat(DARK, DARK, { airy: true }));
    for (const m of [8, 30, 52]) { box(...at(m, 50.35), U, 2.2, 0.2, g, g + 2.6, flat(0x46525e)); box(...at(m, 50.9), U, 3, 1.4, g + 2.8, g + 3.1, flat(WHITE, WHITE)); }
    // the low shed along the eastern wall
    slab(27, 53, 50, 56, -1, 3.8, WHITE, 0xe9e8e2, { roof: Roof.FLAT });

    // ---- the office wing before it: white, ribbons at the ends, a cream roof full of machines
    const wing = ccw(WING.map(([a, b]) => at(a, b)));
    prism(wing, g - 1.5, g + 9.4, flat(WHITE, CREAM, { roof: Roof.FLAT }));
    glaze(s, g, [at(-19, 52), at(-9, 59), at(18, 57), at(18, 54)], 1.2, 2, 3.8, 2);
    glaze(s, g, [at(11, -17), at(11, -2)], 1.2, 2, 3.8, 2);
    for (const [a, b, l, w, h, c] of [[-10, -10, 7, 4, 2, 0x4b5864], [-13, 2, 5, 4, 1.4, 0xc3c8c9], [-6, 6, 4, 3, 2.2, 0x8d9396], [-13, 13, 8, 5, 1.6, 0x5a656e], [-7, 16, 4, 4, 2.4, 0xd6d9da], [-12, 25, 3, 7, 1.5, 0xb9bec1], [-5, 30, 6, 4, 2, 0x4b5864], [-11, 35, 5, 3, 2.6, 0xc3c8c9], [-6, 40, 3, 6, 1.4, 0xd6d9da], [-12, 45, 8, 4, 1.8, 0x8d9396], [1, -8, 4, 4, 2, 0xc3c8c9], [6, 53, 5, 3, 1.4, 0xb9bec1]] as [number, number, number, number, number, number][]) { slab(a, a + w, b, b + l, 9.4, 9.4 + h, c, 0xd0d4d5); slab(a + 0.4, a + w - 0.4, b + 0.4, b + 1.4, 9.4 + h, 9.8 + h, 0x6d757b); }
    for (const [a, b, c, d] of [[-8, 2, -8, 24], [-9, 20, -2, 36], [-14, 32, -4, 48]]) rod(at(a, b), g + 10.4, at(c, d), g + 10.4, 0.4, 0xc7cacb);

    // ---- the three fronts towards the park: the swimmer on glass, the doors between white columns under the name, the emblem on glass
    const face = (t: number, o = 0): P => at(-19 - o, t);
    const panel = (t0: number, t1: number, z0: number, z1: number, o: number, c: number, extra: Partial<Prism> = {}) => box(...face((t0 + t1) / 2, o), V, t1 - t0, 0.16, g + z0, g + z1, flat(c, c, { airy: true, ...extra }));
    for (const [t0, t1] of [[-16, 6], [31, 51.6]]) {
      panel(t0, t1, -0.5, 11, 0.12, WHITE, { bright: true }); panel(t0 + 1, t1 - 1, 1, 10, 0.24, DARK);
      for (let t = t0 + 4; t < t1 - 2; t += 3.6) panel(t, t + 0.14, 1, 10, 0.34, 0x5b7088);
    }
    for (let i = 0; i < 70; i++) { const t = -12 + hash(i, 4801) * 14, z = 2.5 + hash(i, 4802) * 4.5, c = hash(i, 4803); if (Math.abs(t + 5) / 8 + Math.abs(z - 4.5) / 3.4 < 1.25) panel(t, t + 0.5 + c, z, z + 0.45, 0.36, c < 0.45 ? 0xdcecf4 : c < 0.75 ? 0x3f8fc4 : 0x7fc0dc, { neon: c < 0.2 ? 0xbfe4ff : undefined }); }
    panel(-7, -4, 4.2, 6, 0.4, 0xc99a7a); panel(-6.4, -4.8, 5.6, 6.6, 0.42, 0x2f62a8);
    for (const [t, z, w, h, c] of [[39, 5.4, 4, 2.2, RED], [40.6, 7.4, 2, 1.6, RED], [41.6, 4, 5.4, 1.8, 0x2f8fc4], [38, 2.8, 8, 1.2, 0x2f8fc4], [44.2, 6, 2.2, 2, 0x4fb0d8]] as [number, number, number, number, number][]) panel(t, t + w, z, z + h, 0.36, c, { neon: c === RED ? 0xff6a5a : undefined });
    panel(8, 29, -0.5, 9.4, 0.1, 0x33475a, { neon: 0x8a6a3a });
    for (let t = 8; t <= 29.1; t += 3.5) { box(...face(t, 0.5), V, 0.55, 0.7, g - 0.5, g + 7.6, flat(WHITE, WHITE, { bright: true })); panel(t + 1.7, t + 1.84, -0.5, 7.4, 0.24, 0x9fb0b8); }
    panel(8, 29, 3.6, 3.82, 0.3, 0xd9dcdb); panel(12, 16, -0.5, 2.6, 0.34, 0x1c2630); panel(21, 25, -0.5, 2.6, 0.34, 0x1c2630);
    const name = (z: number, text: string) => { const cell = 1 / PPM / V[0], rise = 1 / PPM / CP, l = 21.4; box(...face(18.5, 0.75), V, l, 0.3, g + z, g + z + 6.2 * rise, flat(0xfbfbf8, WHITE, { bright: true, sign: { text, colours: [RED], cell, rise, left: (l - wide(text) * cell) / 2, up: 0.6 * rise } })); };
    name(9.3, "ADNAN MENDERES"); name(7.7, "OLIMPIK YUZME HAVUZU");
    for (let step = 0; step < 3; step++) slab(-22.6 + step * 0.7, -19, 10 - step, 27 + step, -1, 0.3 * (step + 1), 0xd9d3c6, 0xe2ded2);

    // ---- the gate tower with the park's name at the south-western entrance
    { const q: P = [-4752, 10247], u: P = [0.89, -0.45], z = heightAt(...q), cell = 1 / PPM / u[0], rise = 1 / PPM / CP;
      box(...q, u, 9, 6, z, z + 5, flat(0xf2efe6, CREAM)); box(q[0] - 1.6, q[1] + 1, u, 4.6, 4.6, z, z + 11.5, flat(0xf6f4ee, CREAM));
      for (const e of [-4.1, 1]) box(q[0] + u[0] * e, q[1] + u[1] * e - 2.6, u, 0.7, 0.7, z, z + 8.4, flat(0x9a6438, 0xb98a5c));
      for (const [h, text, c] of [[9.6, "KEPEZPARK", 0x1f9fc4], [8.1, "VARSAK", RED]] as [number, string, number][]) box(q[0] - 1.6 + u[1] * 2.5, q[1] + 1 - u[0] * 2.5, u, wide(text) * cell + 0.8, 0.2, z + h, z + h + 6 * rise, flat(0xfbfbf8, WHITE, { bright: true, sign: { text, colours: [c], cell, rise, left: 0.4, up: 0.5 * rise } }));
    }

    // ---- the fairy-tale island: little houses with pointed roofs, white rock towers, the cluster of domes, a little theatre, trees
    const house = (x: number, y: number, l: number, w: number, h: number, wall: number, roof: number, a = 0.4) => { const z = heightAt(x, y), u: P = [Math.cos(a), Math.sin(a)]; box(x, y, u, l, w, z - 0.3, z + h, flat(wall)); box(x, y, u, l + 0.8, w + 0.8, z + h, z + h + 0.25, { roof: Roof.HIP, slope: 0.85, wc: roof, rc: roof }); box(x + u[1] * (w / 2), y - u[0] * (w / 2), u, 0.9, 0.14, z, z + 1.7, flat(0x6d4a32, 0x6d4a32, { airy: true })); };
    house(-4757.2, 10374.3, 5.6, 4.6, 3.4, 0xe9dcc2, 0x6d4a38, 0.9); house(-4756.4, 10361, 6, 4.8, 3.2, 0xd9c2a0, 0x5a4a44, -0.3); house(-4715.2, 10361.4, 5.6, 4.4, 3.4, 0xf1e4cc, 0x8a3c30, 0.2); house(-4712, 10378.4, 4.4, 4, 3, 0xc9d8a8, 0x5a4a44, 1.2);
    house(-4723.6, 10411.6, 4.4, 4, 3.2, 0xe0b880, 0x4a3c3a, -0.6); house(-4717.6, 10414.4, 4.4, 4, 3.2, 0xe9dcc2, 0x4a3c3a, 0.4); house(-4702.8, 10394.7, 4.6, 4.2, 3, 0xf1e4cc, 0x8a6a48, 0.7); house(-4698, 10381.6, 8, 3.6, 3, 0xd9c2a0, 0x6d4a32, 0.6); house(-4750.3, 10393.5, 4.6, 4.6, 3, 0xf4efe4, 0x8a5a40, 0.5); house(-4720, 10226, 9, 7, 3.6, 0xe9dcc2, 0x4a4f56, 0.66);
    const rock = (x: number, y: number, h: number, c: number, cap: number) => { const z = heightAt(x, y); turn(x, y, [[z, 1.9], [z + h * 0.35, 1.2], [z + h * 0.75, 1.45], [z + h, 0.9]], c); turn(x, y, [[z + h, 1.3], [z + h + 1.5, 0.15]], cap); };
    rock(-4773.1, 10389.9, 5.6, 0xece6da, 0xb23c32); rock(-4771, 10386, 4, 0xece6da, 0x4f7a9a); rock(-4760.3, 10395.3, 5, 0xd9cdb4, 0x7a5236); rock(-4758.1, 10346.2, 4.4, 0xece6da, 0x8a6a48); rock(-4759.6, 10335.7, 5, 0xece6da, 0x5a7a4a); rock(-4748, 10333.5, 4.6, 0xd9cdb4, 0x7a5236); rock(-4686.9, 10392.9, 7.4, 0xf4f2ea, 0x4f8ac4);
    for (const [x, y, r, h, c] of [[-4734.8, 10371.4, 1.6, 6.5, 0xeef0ee], [-4732, 10373.6, 1.1, 5, 0x4fb0c8], [-4726.8, 10367.1, 1.3, 4.4, 0xf1ead8], [-4730, 10366, 1, 3.6, 0xd9a83a]] as [number, number, number, number, number][]) { const z = heightAt(x, y); turn(x, y, [[z, r], [z + h - r, r]], 0xe9dcc2); s.dome(x, y, z + h - r, r, c); }
    s.seats([-4726.8, 10393.3], 2, 6, -20, 190, 4, 0xf1ebe0, 0.45);
    spire(-4743.7, 10395.2, heightAt(-4743.7, 10395.2), heightAt(-4743.7, 10395.2) + 3, 1.6, 0x5a4a44, 0x3f3230, 1.6); rod([-4766.9, 10390.1], g - 1, [-4766.9, 10390.1], g + 9, 0.3, 0x4a3a32); rod([-4702.4, 10362.6], g - 1, [-4702.4, 10362.6], g + 8, 0.35, 0x4a3a32);
    for (const [i, q] of ([[-4752, 10383], [-4740, 10386], [-4741, 10370], [-4738, 10366], [-4743, 10367], [-4750, 10352], [-4752, 10349], [-4718, 10389], [-4716, 10391], [-4709, 10398], [-4766, 10383], [-4737, 10376], [-4720, 10404], [-4697, 10366]] as P[]).entries()) tree(q, 2 - (i % 3) * 0.3, "leaf", 4810 + i);
    for (const [x, y, c] of [[-4800.9, 10383.8, 0xd96a2a], [-4707.8, 10433.1, 0xd96a2a]] as [number, number, number][]) { const z = heightAt(x, y); turn(x, y, [[z, 1.6], [z + 2.2, 1.6]], 0xe9dcc2); s.dome(x, y, z + 2.2, 1.7, c); }
    // the belt of trees along the northern and eastern streets and by the avenue
    for (const l of [[[-4806, 10410], [-4780, 10420], [-4750, 10428], [-4722, 10438], [-4704, 10438], [-4688, 10424], [-4672, 10414], [-4652, 10398], [-4632, 10382], [-4616, 10364]], [[-4683, 10416], [-4666, 10400], [-4664, 10382], [-4672, 10364], [-4682, 10350]], [[-4815, 10402], [-4806, 10368], [-4798, 10334], [-4786, 10300], [-4776, 10276]]] as P[][]) walk(l, 6.5, 2, (x, y, _dx, _dy, at) => { for (const e of [0, 1]) tree([x + (hash(Math.round(at), e, 4840) - 0.5) * 6, y - e * 5 + (hash(Math.round(at), e, 4841) - 0.5) * 3], 1.6 + hash(Math.round(at), e, 4842) * 1.4, hash(Math.round(at), e, 4843) < 0.3 ? "pine" : "leaf", 4850 + Math.round(at) * 2 + e); });
    s.playground([-4792, 10364], 9, 3); s.playground([-4796, 10381], 6, 5);
    for (const q of [[-4766, 10303], [-4719, 10423]] as P[]) s.fountain(q, 3.4);
    rail([...BANK, BANK[0]], 0xf4f1ea, 0.06); rail([...ISLAND, ISLAND[0]], 0x6a5a48, 0.06);

    // ---- the cinema across the service road, its flat roof and the shed before it
    prism(ccw(CINEMA), g - 2, g + 6.5, { wall: Wall.SCHOOL, wc: 0xe6ddc6, rc: 0xd3cdbd, floor: 3.2, roof: Roof.FLAT }); s.plant(CINEMA, g + 7.3, 7, 4820);
    prism(ccw([[-4658, 10252], [-4649, 10264], [-4638, 10255], [-4647, 10244]]), g - 1, g + 3.4, flat(0x4b5258, 0x5b6167, { roof: Roof.METAL }));
    crowd(ccw([at(-30, 10), at(-24, 10), at(-24, 40), at(-30, 40)]), 14, 4830); crowd(ISLAND, 40, 4831);
  },
};
