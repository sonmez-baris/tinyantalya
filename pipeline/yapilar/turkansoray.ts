// Türkan Şoray Kültür Merkezi (Nous Architecture with Rasa Studio and Node, 2018): a square of bare concrete whose first floor is a
// band that floats all round it, glass and concrete set back below; behind the band a rust-brown wooden terrace with seat steps,
// two low workshop blocks round a court, and the hall standing higher with a glazed foyer and a second step above. A painted wall of
// faces at the south corner over the name, a plaza with two pools towards Altın Park. From the architects' plan, elevations and
// photographs, Street View September 2024 and the 2026 satellite picture.
import { CP, type P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The building's south corner, the way its front runs (a) and the way it goes back (b); 48 by 54 metres. */
const O: P = [2370.5, -533.8], A: P = [0.847, 0.531], B: P = [-0.534, 0.846];
const at = (a: number, b: number): P => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
const rect = (a0: number, a1: number, b0: number, b1: number): P[] => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
const CONCRETE = 0xcfccc2, SHADE = 0xb4b1a8, ROOF = 0xc6c1b4, FRAME = 0x2f3436;

/** Three panels of the painted wall: ground, the face (#) and its hair, eyes and lips (+). */
const FACES: [number, number, number, string[]][] = [
  [0x1f3a6e, 0xf2ece2, 0xc8372d, ["++...####......+", "++..######..++..", "+..##++##+#.++..", "..###++##+##+...", "..##########++..", "...###++###.+++.", "+...######...++.", "++...####.....++"]],
  [0xe0662c, 0x6fb4e0, 0x1f2c4c, ["...++++.....##..", ".++####++..###..", ".+##++##+..#....", "++##++##++......", ".+########..####", "..###++###.##++#", "...######...####", "....####........"]],
  [0xc8372d, 0xf2c9a0, 0x1f2c4c, [".....++++++.....", "##..+++##+++....", "###+++####++.##.", ".#.++#++###...##", "...++######.....", "...++##++##..###", "....++####...##.", ".....++##......."]],
];

function shapes(s: Stage) {
  const { box, prism, heightAt, plain, rod, person, turn, tree, lamp, add } = s;
  const g = heightAt(...at(24, 0));
  /** A slab along the front (b fixed) or the west side (a fixed), from p to q in that side's measure. */
  const front = (a0: number, a1: number, b: number, z0: number, z1: number, d: number, c: number, o: Parameters<typeof box>[7] = {}) => box(...at((a0 + a1) / 2, b), A, a1 - a0, d, g + z0, g + z1, plain(c, c, o));
  const west = (b0: number, b1: number, a: number, z0: number, z1: number, d: number, c: number, o: Parameters<typeof box>[7] = {}) => box(...at(a, (b0 + b1) / 2), B, b1 - b0, d, g + z0, g + z1, plain(c, c, o));
  const glass = { wall: Wall.CURTAIN, roof: Roof.PLAIN, floor: 0 };

  // ---- the ground floor, set back under the band: dark glass to the park, concrete and doors to the street
  // (set back far less than in life, or the band would hide it all from so high up)
  prism(rect(0.7, 46.6, 0.7, 39), g - 1.5, g + 2.75, { wall: Wall.PLAIN, wc: SHADE, rc: SHADE, roof: Roof.PLAIN });
  for (const r of [rect(0.7, 5.8, 39, 44), rect(19.2, 46.6, 39, 44), rect(0.7, 46.6, 44, 52.6)]) prism(r, g - 1.5, g + 2.75, { wall: Wall.PLAIN, wc: SHADE, rc: SHADE, roof: Roof.PLAIN });
  for (const [a0, a1] of [[1, 11], [18, 46]]) { front(a0, a1, 0.62, 0, 2.65, 0.2, 0x2f5b5a, { ...glass, bright: true }); for (let a = a0; a <= a1; a += 1.5) front(a, a + 0.12, 0.48, 0, 2.65, 0.12, FRAME); }
  for (let a = 0.45; a < 48; a += 7.8) front(a - 0.3, a + 0.3, 0.3, -0.4, 2.75, 0.6, CONCRETE, { bright: true });
  // the wide steps that go up into the house from the plaza
  for (let k = 0; k < 7; k++) front(11.4, 17.6, 0.6 - k * 0.45, -0.3, 2.5 - k * 0.36, 0.45, k % 2 ? 0xd9d6cc : 0xa9a59b);
  west(1, 16, 0.62, 0, 2.65, 0.2, 0x2f5b5a, { ...glass, bright: true }); for (let b = 1; b <= 16; b += 1.5) west(b, b + 0.12, 0.48, 0, 2.65, 0.12, FRAME);
  west(27, 30.6, 0.6, 0, 2.6, 0.2, 0x4b5258); for (let z = 0.3; z < 2.5; z += 0.34) west(27, 30.6, 0.46, z, z + 0.12, 0.1, 0x2b3033);
  for (let b = 42; b < 52; b += 3.2) west(b, b + 2.2, 0.6, 0, 2.4, 0.2, 0x2b3237);
  for (let b = 6.4; b < 54; b += 7.8) west(b - 0.3, b + 0.3, 0.3, -0.4, 2.75, 0.6, CONCRETE, { bright: true });

  // ---- the floor slab behind the band, its roofs at five metres
  for (const r of [rect(0.4, 47.6, 0.4, 39), rect(0.4, 5.8, 39, 44), rect(19.2, 47.6, 39, 44), rect(0.4, 47.6, 44, 53.9)]) prism(r, g + 2.7, g + 5, { wall: Wall.PLAIN, wc: SHADE, rc: ROOF, roof: Roof.PLAIN });
  // the band itself, a parapet all round, with the joints and tie holes of its shuttering
  front(0, 48, 0.3, 2.7, 6.1, 0.6, CONCRETE, { bright: true }); front(0, 48, 54, 2.7, 6.1, 0.6, CONCRETE);
  west(0.6, 53.7, 0.3, 2.7, 6.1, 0.6, CONCRETE, { bright: true }); west(0.6, 53.7, 47.7, 2.7, 6.1, 0.6, CONCRETE);
  for (let a = 2; a < 47; a += 3) for (const z of [3.5, 5]) front(a, a + 0.18, -0.02, z, z + 0.18, 0.06, 0x8f8c84);
  for (let b = 2; b < 53; b += 3) for (const z of [3.5, 5]) west(b, b + 0.18, -0.02, z, z + 0.18, 0.06, 0x8f8c84);
  for (let b = 7; b < 50; b += 6.4) west(b, b + 0.7, -0.03, 4, 4.7, 0.08, 0x4b5258);

  // ---- the painted wall at the south corner, the dark board with the name under it
  for (const [k, [back, face, dark, art]] of FACES.entries()) box(...at(3.6 + k * 6.2, -0.12), A, 6.2, 0.2, g + 3.3, g + 6.45, plain(back, back, { sign: { text: "", art, colours: [face, dark], cell: 6.2 / 16, rise: 3.15 / 8, left: 0, up: 0 }, bright: true }));
  { const cell = 0.2, rise = cell / CP, text = "TURKAN SORAY"; box(...at(13, -0.2), A, (wide(text) + 4) * cell, 0.2, g + 1.45, g + 3.3, plain(0x454b50, 0x454b50, { sign: { text, colours: [0xf4f4f0], cell, rise, left: cell * 2, up: 0.14 }, bright: true })); }
  // flags hung from the band
  for (const [a, c] of [[31, 0xd8352c], [33.2, 0xf4f4f0], [35.4, 0xd8352c]] as [number, number][]) { front(a, a + 1.5, -0.12, 2.5, 5.7, 0.08, c, { bright: true }); front(a + 0.45, a + 1.05, -0.18, 4.3, 4.9, 0.06, c === 0xd8352c ? 0xf4f4f0 : 0xd8352c, { bright: true }); }

  // ---- the terrace: boards the colour of rust, seat steps up its middle, a rail of glass at the courtyard
  prism(rect(0.6, 20.4, 0.6, 30.6), g + 5, g + 5.14, plain(0x8a5a44, 0x94624a));
  for (let b = 2.4; b < 30; b += 2.2) box(...at(5.6, b), A, 9.6, 0.14, g + 5.14, g + 5.18, plain(0x7a4c39));
  for (let k = 0; k < 6; k++) { box(...at(12 + k * 1.2, 15), B, 19 - k * 0.6, 1.2, g + 5.14, g + 5.5 + k * 0.4, plain(0x55392e, k % 2 ? 0xb98a5c : 0xa8774f)); }
  box(...at(15.2, 24.4), A, 7.4, 0.5, g + 5.14, g + 6.4, plain(0xd6d3ca, 0xc6c1b4));
  rod(at(1, 30.6), g + 6.1, at(20, 30.6), g + 6.1, 0.06, 0x5b6167);
  for (const [a, b] of [[3, 6], [6, 13], [4, 24]] as [number, number][]) { box(...at(a, b), A, 2.4, 0.7, g + 5.14, g + 5.6, plain(0x6d4636, 0xb98a5c)); person(...at(a + 2, b + 1), 17200 + b); }
  // the long roof between terrace and hall: rust, with a run of dark rooflights
  prism(rect(20.6, 25, 0.6, 50), g + 5, g + 5.2, plain(0x7c4c3c, 0x86533f));
  for (let b = 4; b < 46; b += 5.4) box(...at(22.6, b), B, 4.2, 1.7, g + 5.2, g + 5.6, { wall: Wall.GLASS, wc: 0x3a4a54, rc: 0x56656e, roof: Roof.PLAIN });
  // the plant at the terrace's south end
  for (const [a, b] of [[17.6, 4], [18.6, 6.6], [17.4, 9]] as [number, number][]) { box(...at(a, b), A, 2, 1.7, g + 5.14, g + 6.3, plain(0xb9bec1, 0xd9dcdb)); turn(...at(a, b), [[g + 6.3, 0.5], [g + 6.5, 0.45]], 0x8d979c); }

  // ---- the two workshop blocks by the court
  for (const [b0, b1] of [[30.8, 39.2], [44, 52.4]]) {
    prism(rect(5.8, 19.2, b0, b1), g + 5, g + 8.1, { wall: Wall.PLAIN, wc: CONCRETE, rc: ROOF, roof: Roof.FLAT, bright: true });
    front(6.6, 18.4, b0 - 0.08, 5.5, 7.2, 0.14, 0x2f5b5a, glass); for (let a = 6.6; a <= 18.4; a += 1.47) front(a, a + 0.12, b0 - 0.18, 5.5, 7.2, 0.08, FRAME);
  }
  // glass round the court at the ground
  front(6.4, 18.6, 44.05, 0, 2.6, 0.14, 0x2f5b5a, glass);

  // ---- the hall: a glazed foyer between concrete piers under a deep lintel, the hall's own box a step higher
  prism(rect(25.6, 45.4, 4.6, 49.4), g + 5, g + 8.6, { wall: Wall.CURTAIN, wc: 0x2f5b5a, rc: ROOF, roof: Roof.PLAIN, floor: 0 });
  prism(rect(25, 46, 4, 50), g + 8.4, g + 9.8, { wall: Wall.PLAIN, wc: CONCRETE, rc: ROOF, roof: Roof.FLAT, bright: true });
  for (let a = 25.3; a < 46; a += 4.07) front(a - 0.2, a + 0.2, 4.3, 5, 8.6, 0.5, CONCRETE, { bright: true });
  for (let b = 4.3; b < 50; b += 4.1) west(b - 0.2, b + 0.2, 25.3, 5, 8.6, 0.5, CONCRETE, { bright: true });
  prism(rect(28.8, 45.2, 16, 44), g + 9.8, g + 11.6, { wall: Wall.PLAIN, wc: 0xd6d3c9, rc: 0xcbc7bb, roof: Roof.FLAT, bright: true });
  for (let a = 30.4; a < 44; a += 1.9) front(a, a + 1.3, 15.95, 10.4, 11.1, 0.08, 0x45545e);
  for (let b = 18; b < 43; b += 2.6) { box(...at(27.3, b), B, 1.7, 1.1, g + 9.8, g + 10.9, plain(0xc3c7c8, 0xe3e5e4)); }
  for (const [a, b] of [[31, 9], [34, 9.5], [42, 8], [33, 47], [40, 46.5]] as [number, number][]) box(...at(a, b), A, 1.8, 1.2, g + 9.8, g + 10.7, plain(0xb9bec1, 0xd9dcdb));
  for (let k = 0; k < 8; k++) box(...at(30 + (k % 4) * 3.8, 22 + Math.floor(k / 4) * 16), A, 2.2, 2.2, g + 11.6, g + 11.95, plain(0xb4b0a4, 0xbab6aa));

  // ---- the concrete kiosk in front: louvres to the street, a red door to the plaza
  prism(rect(-0.8, 7.4, -17, -8.4), g - 0.6, g + 3.8, { wall: Wall.PLAIN, wc: 0xd2cfc6, rc: 0xaaa69b, roof: Roof.FLAT });
  for (let b = -16.4; b < -9; b += 0.55) west(b, b + 0.22, -0.86, 0.3, 3.5, 0.12, 0x454b50);
  front(3.6, 5.4, -17.06, 0, 2.3, 0.1, 0xc23a34);

  // the jets of the two pools
  for (const [a0, a1, b] of [[13.5, 22.5, -27.5], [32.5, 38.5, -22]]) for (let a = a0; a <= a1; a += 1.8) turn(...at(a, b), [[g, 0.16], [g + 1.3, 0.14], [g + 1.6, 0.05]], 0xe2f7fb);
  // ---- the strip along the street: clumps of red-leaved shrubs
  for (let b = 3, k = 0; b < 52; b += 4.4, k++) for (let i = 0; i < 3; i++) turn(...at(-1.8 + hash(k, i, 1711) * 0.8, b + i * 0.8), [[g - 0.2, 0.5], [g + 0.35, 0.75], [g + 0.75, 0.2]], i % 2 ? 0x9a3f44 : 0x7f3440);
  // the foyer and the ground floor lit from within at night; a line of small lights along the terrace's edge
  const lit = { neon: 0xffd48a, bright: true };
  for (let a = 1.3; a < 45; a += 3) if (a < 9.5 || a > 18) front(a, a + 1.1, 0.5, 0.25, 2.3, 0.06, 0x35605e, lit);
  for (let a = 26, k = 0; a < 43.5; a += 4.07, k++) front(a, a + 2.6, 4.5, 5.9, 7.8, 0.1, 0x35605e, lit);
  for (let b = 6, k = 0; b < 48; b += 4.1, k++) if (k % 3) west(b, b + 2.4, 25.5, 5.6, 7.8, 0.1, 0x35605e, lit);
  for (let a = 2; a < 20; a += 3.2) box(...at(a, 0.85), A, 0.3, 0.3, g + 5.14, g + 5.45, plain(0xe9e2d4, 0xf4efe0, lit));
  // poles with their three lamps in the plaza, flagpoles by the door
  for (const [a, b] of [[8, -22], [27, -11], [44, -13], [26, -31]] as [number, number][]) { const q = at(a, b); rod(q, g - 0.2, q, g + 5.4, 0.11, 0x596066); for (const [k, z] of [3.8, 4.5, 5.2].entries()) box(q[0] + (k % 2 ? -0.35 : 0.35), q[1], [1, 0], 0.55, 0.45, g + z, g + z + 0.4, plain(0x454b50)); lamp(at(a + 0.8, b), 4); }
  for (const a of [38.6, 40.4]) { const q = at(a, -3); rod(q, g - 0.2, q, g + 8, 0.08, 0xd9dcdb); add({ k: "flag", x: q[0], y: q[1], t: g + 7.8, g: 1.3 }); }
  // low lights along the foot of the front, benches, people, young trees on the lawns
  for (let a = 3; a < 46; a += 8) lamp(at(a, -1.6), 1.2);
  for (const [a, b] of [[25, -16], [31, -30], [10, -31]] as [number, number][]) box(...at(a, b), A, 3, 0.7, g, g + 0.5, plain(0x8d8a84, 0xa8754e));
  for (let k = 0; k < 22; k++) person(...at(4 + hash(k, 1712) * 38, -3 - hash(k, 1713) * 24), 17000 + k);
  for (const [i, [a, b]] of [[46, -8], [49, -17], [45, -27], [50, -30], [-3, -24], [1, -31], [42, -33]].entries()) tree(at(a, b), 2 + hash(i, 1714) * 1.2, i % 3 ? "leaf" : "pine", 17100 + i);
}

export const turkanSoray: Resort = {
  name: "Türkan Şoray Kültür Merkezi",
  zone: [at(-4.5, -36), at(52.5, -36), at(52.5, 57.5), at(-4.5, 57.5)],
  pools: [{ p: rect(12, 24, -31, -24), c: C.WATER, rim: 0.6, bathers: false }, { p: rect(31, 40, -25, -19), c: C.WATER, rim: 0.6, bathers: false }],
  ground(gr) {
    gr.paint(this.zone, C.PAVE);
    gr.paint(rect(-4.5, 0, -36, 57.5), C.BRICKS);
    gr.paint(rect(-3, -0.6, 2, 53), C.LAWN);
    gr.paint(rect(-1, 49, -36, -1.5), C.PLAZA);
    gr.paint(rect(42, 52.5, -36, -4), C.LAWN);
    gr.paint(rect(-4, 9, -36, -19), C.LAWN);
    gr.paint(rect(24, 29, -36, -28), C.LAWN);
    // the yellow lines for the blind, from the door out into the park and along the front
    gr.way([at(19.6, 0), at(19.6, -36)], 0.5, C.AMBER);
    gr.way([at(2, -4.5), at(40, -4.5)], 0.4, C.AMBER);
    gr.way([at(19.6, -16), at(42, -34)], 0.4, C.AMBER);
  },
  shapes,
  // crowns of the park stay where they stand clear of the plaza and the house
  tree: (x, y, r) => { const a = (x - O[0]) * A[0] + (y - O[1]) * A[1], b = (x - O[0]) * B[0] + (y - O[1]) * B[1]; return b > -2 || inside(rect(-1, 42, -34, 0), x, y) || (a < 9 && b > -19) ? null : r > 1.2 ? "leaf" : "bush"; },
};
