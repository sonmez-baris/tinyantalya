// Burhanettin Kaya Ortaokulu opposite the park's north gate, and what stands with it: the school's cream wings with salmon ends under red tiled
// hips, its stairs and ramp, the one-storey Mehmet Ali Yılmaz nursery painted with hearts, its sandpit and the gatekeeper's box, the paved yards with
// their lines, rows of trees, pines, the white wall of moulded arches under a green fence, the caretaker's house; west of them the half-built concrete
// house on bare ground, the transformer house, the green corner and the verge along Kadriye Yolu (Atatürk Caddesi). Measured off the satellite
// pictures of 2026 (roofs moved back to their feet); fronts and walls after the school's own photographs and Street View.
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import { arc, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xf2eee2, PINK = 0xee9c8a, PLINTH = 0xdd7656, TILE = 0xbd7360, EAVE = 0xd9917d, WHITE = 0xf4f2ec, GREEN = 0x2f6a4a, GLASS = 0x33454f;

interface Plan { u: P; w: P; at(a: number, b: number): P; rect(a0: number, a1: number, b0: number, b1: number): P[] }
/** A plan square to a building: `u` along its first side, `w` along its second. */
function frame([ox, oy]: P, u: P, w: P): Plan {
  const at = (a: number, b: number): P => [ox + u[0] * a + w[0] * b, oy + u[1] * a + w[1] * b];
  return { u, w, at, rect: (a0, a1, b0, b1) => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]) };
}
// the school: `a` to the north-east across its long back wing, `b` to the south-east along it
const MAIN = frame([23440, 13055], [0.785, 0.62], [0.62, -0.785]);
// the nursery: `a` along it to the north-east, `b` to the north-west
const NURSERY = frame([23395.7, 13078.2], [0.823, 0.568], [-0.568, 0.823]);
// the concrete house: `a` along its south-western face, `b` back from it
const SHELL = frame([23364.7, 13066.4], [0.743, -0.669], [0.669, 0.743]);

/** The grounds inside the school's wall, counter-clockwise from the western corner of the big yard. */
const WALL_SW: P[] = [[23376, 13029], [23431, 12979]], WALL_S: P[] = [[23431, 12979], [23436, 12976], [23495, 13012]], WALL_E: P[] = [[23495, 13012], [23414, 13110.5]], WALL_N: P[] = [[23414, 13110.5], [23393.4, 13102.4], [23378, 13096.5]];
const GROUNDS: P[] = [...WALL_SW, ...WALL_S.slice(1), ...WALL_E.slice(1), ...WALL_N.slice(1), [23375, 13088], [23381, 13080], [23397, 13064], [23398, 13055], [23393, 13046]];

/** Panes side by side on the wall from `a` to `b` (the open air on its right). */
function panes(s: Stage, a: P, b: P, z0: number, z1: number, n: number, share: number, colour = GLASS, out = 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (let k = 0; k < n; k++) { const t = ((k + 0.5) * l) / n; s.box(a[0] + u[0] * t + u[1] * (0.09 + out), a[1] + u[1] * t - u[0] * (0.09 + out), u, (l / n) * share, 0.14, z0, z1, plain(colour, colour, { airy: true })); }
}

/** The secondary school: two arms reaching south-west from the wing along the road, three storeys under hips of red tile. */
function wings(s: Stage) {
  const { prism, box, rod, heightAt, add, person } = s, { at, rect, u, w } = MAIN, g = heightAt(...at(0, 10));
  const wing = (a0: number, a1: number, b0: number, b1: number, wc: number) => {
    const p = rect(a0, a1, b0, b1);
    prism(p, g - 1, g + 9.4, { wc, rc: 0xd8d2c6 });
    prism(offset(p, 0.1), g - 1, g + 2.1, { wc: PLINTH, rc: PLINTH });
    prism(offset(p, 0.22), g + 8.95, g + 9.45, { wc: EAVE, rc: WHITE });
    prism(offset(p, 0.25), g + 9.45, g + 9.7, { roof: Roof.HIP, slope: 0.42, wc: WHITE, rc: TILE });
  };
  // the wing along the road and its bump at the north end; the arms: cream walls, salmon at their free ends
  wing(2.9, 15, -12.7, 35.5, CREAM);
  wing(3.5, 10.5, -16.4, -11, CREAM);
  wing(-14, 4, 10.8, 24.1, CREAM); wing(-18.5, -13.5, 10.8, 24.7, PINK);
  wing(-14.3, 4, -13.7, 0.1, CREAM); wing(-18.8, -13.8, -13.7, 0.7, PINK);
  // two storeys of tall white-framed windows close together over the blind foot, on every face that looks this way
  const windows = (from: P, to: P, n: number) => { for (const z of [3.2, 6.3]) { panes(s, from, to, g + z, g + z + 2.1, n, 0.82, WHITE); panes(s, from, to, g + z + 0.2, g + z + 1.9, n * 2, 0.62, GLASS, 0.06); } };
  windows(at(-13.3, 24.1), at(2.6, 24.1), 9); windows(at(-13.6, 0.1), at(2.6, 0.1), 9);
  windows(at(-18.5, 24.7), at(-13.5, 24.7), 2); windows(at(-18.5, 12.8), at(-18.5, 22.8), 3); windows(at(-18.8, -11.7), at(-18.8, -1.3), 3);
  windows(at(3.2, 35.5), at(14.7, 35.5), 6);
  for (const [a, b] of [[-9, 10.4], [-10, -14], [-16, 17.5], [-16.3, -6.5]] as P[]) prism(rect(a - 2, a + 2, b - 2, b + 2), g + 9.4, g + 9.75, { roof: Roof.HIP, slope: 0.55, wc: WHITE, rc: TILE });
  // the salmon front of the entrance block on the south-western face of the long wing, with its windows, door and two blue name boards
  const face = (b: number, out: number): P => at(2.9 - out, b);
  box(...face(29.8, 0.12), w, 11.4, 0.2, g + 2, g + 8.95, plain(PINK));
  for (const z of [g + 6.1, g + 7.3]) panes(s, face(24.6, 0.2), face(35.2, 0.2), z, z + 1.1, 7, 0.78);
  panes(s, face(24.8, 0.2), face(27.6, 0.2), g + 3.1, g + 4.8, 2, 0.8);
  box(...face(30.6, 0.3), w, 2.6, 0.2, g + 1.9, g + 4.4, plain(0x2c3238));
  box(...face(27.5, 0.35), w, 4.2, 0.14, g + 4.85, g + 5.95, plain(0x2f6fae, 0x2f6fae, { sign: { text: "B.KAYA", colours: [WHITE], cell: 0.17, rise: 0.19, left: 0.2, up: 0.08 }, bright: true }));
  box(...face(32.6, 0.35), w, 5.6, 0.14, g + 4.85, g + 5.95, plain(0x2f6fae, 0x2f6fae, { sign: { text: "ORTAOKULU", colours: [WHITE], cell: 0.16, rise: 0.19, left: 0.2, up: 0.08 }, bright: true }));
  // the broad stair up to the door, on its salmon flank, the landing and the white rails
  for (let k = 0; k < 11; k++) box(...at(-4.4 + k * 0.56, 30.6), u, 0.6, 7, g - 0.2, g + (k + 1) * 0.17, plain(0xb9b2a6, 0xd3cdc1));
  box(...at(2.3, 30.4), u, 1.5, 9.4, g - 0.2, g + 1.9, plain(PLINTH, 0xd3cdc1));
  box(...at(-1.4, 35.2), u, 8.6, 0.4, g - 0.2, g + 1.1, plain(PLINTH));
  for (const b of [27.2, 34.1]) { rod(at(-4.6, b), g + 1, at(1.6, b), g + 2.95, 0.09, WHITE); for (let k = 0; k <= 4; k++) rod(at(-4.6 + k * 1.55, b), g + k * 0.4, at(-4.6 + k * 1.55, b), g + 1 + k * 0.49, 0.08, WHITE); }
  // the long ramp beside the south arm
  for (let k = 0; k < 16; k++) { const a = -14.4 + k; box(...at(a + 0.5, 25.6), u, 1.04, 2.2, g - 0.2, g + 0.12 + (1.8 * k) / 15, plain(PLINTH, 0xcbc4b7)); }
  for (const b of [24.6, 26.6]) { rod(at(-14.4, b), g + 1, at(1.6, b), g + 2.9, 0.08, WHITE); for (let k = 0; k <= 8; k++) rod(at(-14.4 + k * 2, b), g + 0.1 + (1.8 * k) / 8, at(-14.4 + k * 2, b), g + 1 + (1.9 * k) / 8, 0.07, WHITE); }
  // air conditioners on the cream walls, rain pipes
  for (const [a, z] of [[-11, 5.9], [-4.5, 2.7], [-2.2, 2.7], [0.6, 5.9]] as P[]) box(...at(a, 24.45), u, 1, 0.5, g + z, g + z + 0.7, plain(0xe4e6e6, 0xc9ced1));
  for (const [a, b] of [[-13.4, 24.3], [2.6, 24.3], [-13.7, 0.3], [15.2, 35.7]] as P[]) rod(at(a, b), g, at(a, b), g + 9, 0.12, 0xd9dcdb);
  // the bust of Atatürk on its white base before the stair, the flag
  const bust: P = [23450.5, 13017.5];
  box(...bust, w, 2.6, 2.2, g, g + 0.35, plain(0xd9d6cf, WHITE)); box(...bust, w, 1.6, 0.7, g + 0.35, g + 1.5, plain(0x2b2d30, WHITE)); box(...bust, w, 0.5, 0.45, g + 1.5, g + 2.3, plain(0x8a7a5a, 0x9c8c6a));
  rod([23448.6, 13019.8], g, [23448.6, 13019.8], g + 10, 0.11, 0xd9dcdb);
  add({ k: "flag", x: 23448.6, y: 13019.8, t: g + 9.9, g: 1.6 });
  for (const [i, q] of ([[23447, 13021], [23446.2, 13019.8], [23442, 13024]] as P[]).entries()) person(...q, 5100 + i);
}

/** The nursery: one storey, pale walls strewn with painted hearts, hips of red tile. */
function nursery(s: Stage) {
  const { prism, box, heightAt } = s, { at, rect, u } = NURSERY, g = heightAt(...at(16, -7));
  const part = (a0: number, a1: number, b0: number, b1: number, slope: number) => {
    const p = rect(a0, a1, b0, b1);
    prism(p, g - 1, g + 3.8, { wall: Wall.SCHOOL, wc: 0xf1e4dc, rc: 0xd8d2c6, floor: 3.6 });
    prism(offset(p, 0.3), g + 3.75, g + 3.95, { roof: Roof.HIP, slope, wc: WHITE, rc: TILE });
  };
  part(0, 14, -13.4, -0.6, 0.45); part(13, 34.4, -14.4, -0.6, 0.45);
  part(2, 6, -3, 1.8, 0.5); part(17.5, 23, -3, 1.7, 0.5); part(8, 13.5, -13.9, -9, 0.5);
  // hearts in four colours between the windows, the dark double door under its red banner
  const hearts = [0xd23b2e, 0x2f6fae, 0x4f9a4f, 0xe58fa8, 0x8a4fa8], mark = (q: P, way: P, z: number, k: number) => box(...q, way, 0.42, 0.14, g + z, g + z + 0.38, plain(hearts[k % 5], hearts[k % 5], { airy: true }));
  for (let k = 0; k < 26; k++) mark(at(14 + k * 0.78, -14.52), u, 0.3 + ((k * 7) % 11) * 0.27, k);
  for (let k = 0; k < 16; k++) mark(at(0.6 + k * 0.8, -13.52), u, 0.3 + ((k * 5) % 9) * 0.33, k + 2);
  for (let k = 0; k < 13; k++) mark(at(-0.12, -12.8 + k * 0.95), NURSERY.w, 0.3 + ((k * 3) % 8) * 0.36, k + 1);
  box(...at(20.5, -14.55), u, 3.4, 0.16, g, g + 2.6, plain(0x2b3033));
  box(...at(20.5, -14.62), u, 6, 0.16, g + 2.75, g + 3.4, plain(0xf4efe6, 0xf4efe6, { sign: { text: "ANAOKULU", colours: [0xc23a34], cell: 0.16, rise: 0.11, left: 0.45, up: 0.05 }, bright: true }));
}

/** The gatekeeper's box by the gate. */
function gate(s: Stage) {
  const { prism, box, heightAt } = s;
  const k: P = [23381.6, 13096.2], u: P = [0.93, 0.37], z = heightAt(...k);
  box(...k, u, 2.6, 2.6, z, z + 1, plain(0x8a3a34)); box(...k, u, 2.5, 2.5, z + 1, z + 2.7, plain(0xe9dfca));
  box(k[0] + 0.37 * 1.3, k[1] - 0.93 * 1.3, u, 1.6, 0.1, z + 1.3, z + 2.3, plain(GLASS));
  prism(ccw([[k[0] - 1.9, k[1] - 0.7], [k[0] + 0.7, k[1] - 1.9], [k[0] + 1.9, k[1] + 0.7], [k[0] - 0.7, k[1] + 1.9]]), z + 2.7, z + 2.9, { roof: Roof.HIP, slope: 0.7, wc: 0xb4483a, rc: 0xb4483a });
}

/** The caretaker's house in the eastern corner, two storeys with a salmon foot and awnings, and the roof on posts beside it. */
function lodge(s: Stage) {
  const { box, heightAt, canopy, car } = s, u: P = [0.87, 0.49], q: P = [23483.6, 13019.6], g = heightAt(...q), f = frame(q, u, [-0.49, 0.87]);
  box(...q, u, 10.2, 7.8, g - 0.5, g + 6.3, plain(CREAM, 0x9a9790));
  box(...q, u, 10.4, 8, g - 0.5, g + 2.3, plain(PINK, PINK));
  box(...q, u, 10.6, 8.2, g + 6.3, g + 6.55, plain(0xd9d3c6, 0x9a9790));
  panes(s, f.at(-4.6, -3.95), f.at(4.6, -3.95), g + 3.6, g + 5.1, 4, 0.55); box(...f.at(-1.1, -4.06), u, 1.2, 0.1, g + 3.6, g + 5.1, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a }));
  panes(s, f.at(-4.6, -4.05), f.at(4.6, -4.05), g + 0.8, g + 2, 3, 0.45);
  for (let k = 0; k < 4; k++) box(...f.at(-3.45 + k * 2.3, -4.25), u, 1.6, 0.7, g + 5.15, g + 5.35, plain(0x7a4a40, 0x8a5248, { airy: true }));
  canopy(f.rect(-12, -5.2, -5.2, 1.2), 2.9, 0x8f7f76);
  car(...f.at(-8.6, -2), f.w, 5150, 0xc9ced1);
}

/** The house that is half built: floors of grey concrete on columns, block walls in part, a stair head on the roof, iron standing out of it. */
function shell(s: Stage) {
  const { box, prism, rod, heightAt, boulder } = s, { at, rect, u, w } = SHELL, g = heightAt(...at(11, 9)), L = 23.3, D = 19.3;
  prism(rect(0.6, L - 0.6, 0.6, D - 0.6), g - 0.8, g + 9.2, { wc: 0xbab5ab, rc: 0xc9c4ba });
  // openings without frames, two of the bays still bare brick
  for (let f = 0; f < 3; f++) {
    const z = g + 0.4 + f * 3.1;
    panes(s, at(0.8, 0.55), at(L - 0.8, 0.55), z + 0.7, z + 2.3, 6, 0.55, 0x3b3a38);
    panes(s, at(0.55, D - 0.8), at(0.55, 0.8), z + 0.7, z + 2.3, 4, 0.5, 0x3b3a38);
  }
  panes(s, at(7.8, 0.52), at(11.6, 0.52), g + 3.5, g + 6.3, 1, 0.9, 0xb9765a); panes(s, at(0.52, 13), at(0.52, 8), g + 0.4, g + 3.2, 1, 0.9, 0xb9765a);
  // slabs and columns
  for (const z of [0, 3.1, 6.2, 9.2]) prism(rect(0, L, 0, D), g + z, g + z + 0.35, { wc: 0xa9a49a, rc: 0xd5d0c5 });
  for (let i = 0; i <= 4; i++) for (const b of [0.3, D - 0.3]) box(...at(0.3 + (i * (L - 0.6)) / 4, b), u, 0.55, 0.55, g, g + 9.5, plain(0xd3cec3));
  for (let i = 1; i < 3; i++) box(...at(0.3, (i * D) / 3), u, 0.55, 0.55, g, g + 9.5, plain(0xd3cec3));
  // the stair head, the stair's hole, loose things and starter bars on the roof
  prism(rect(11, 19.5, 10.5, 17), g + 9.5, g + 12.2, { wc: 0xc6c1b7, rc: 0xdcd6cb });
  prism(rect(11.6, 15, 15, 18.6), g + 12.2, g + 12.45, { wc: 0xb4afa5, rc: 0xd5d0c5 });
  box(...at(5, 14.5), u, 4.4, 2.2, g + 9.55, g + 9.6, plain(0x55524d, 0x55524d, { airy: true }));
  box(...at(12.6, 10.4), u, 1.1, 0.14, g + 9.5, g + 11.5, plain(0x3b3a38));
  for (let k = 0; k < 12; k++) box(...at(2 + ((k * 5.3) % 19), 1.6 + ((k * 3.1) % 6)), [Math.cos(k), Math.sin(k)], 0.7 + (k % 3) * 0.5, 0.25, g + 9.55, g + 9.8 + (k % 2) * 0.25, plain([0x9a7a58, 0xa8a49c, 0x7d776c][k % 3]));
  for (let i = 0; i <= 8; i++) for (const b of [0.4, D - 0.4]) rod(at(0.4 + i * 2.8, b), g + 9.5, at(0.4 + i * 2.8, b), g + 10.5, 0.08, 0x8a5a40);
  // the porch at the southern corner, and the plank ramp into the house
  prism(rect(13.5, 21, -3.8, 0), g + 3.1, g + 3.4, { wc: 0xa9a49a, rc: 0xcfcabf });
  for (const a of [13.8, 17.2, 20.7]) box(...at(a, -3.5), u, 0.5, 0.5, g, g + 3.1, plain(0xc6c1b7));
  rod(at(8, -3.2), g + 0.2, at(8, 0), g + 2.2, 0.35, 0x9a7a58);
  // the heaps of spoil, sacks and blocks on the bare plot
  for (const [i, [x, y, r, c]] of ([[23341, 13071, 1.3, 0xe4ded0], [23343.6, 13066.5, 1.1, 0xe4ded0], [23345.5, 13063, 0.9, 0xcfc4ab], [23367, 13047.5, 2.4, 0xc2ae8a], [23372.5, 13043.5, 1.8, 0xb9a382], [23356, 13055, 1.2, 0x9c8a6e], [23361, 13049, 1.6, 0xc7b492]] as [number, number, number, number][]).entries()) boulder(x, y, r, 5700 + i, [c]);
  for (let k = 0; k < 6; k++) box(23381 + (k % 3) * 1.5, 13043.5 + Math.floor(k / 3) * 1.3 + (k % 3) * 1.2, w, 1.2, 1, g, g + 0.6 + (k % 2) * 0.4, plain(0xa8a49c, 0xbdb8ae));
  // the white site cabin at the yard's wall
  box(23392.6, 13048.8, [0.74, 0.67], 7, 2.6, g, g + 2.6, plain(WHITE, 0xeae8e2)); box(23392.6, 13048.8, [0.74, 0.67], 7.2, 2.8, g + 2.6, g + 2.75, plain(0xd9dcdb, 0xeae8e2));
}

/** The transformer house by the crossing, cream with a yellow frame and a red panel, and the switch kiosk beside it. */
function transformer(s: Stage) {
  const { box, heightAt, solar } = s, u: P = [0.94, 0.34], f = frame([23346.4, 13092.4], u, [-0.34, 0.94]), g = heightAt(23346, 13092);
  box(...f.at(0, 0), u, 11.4, 3.8, g - 0.4, g + 3.3, plain(0xe9dcbc));
  box(...f.at(0, 0), u, 11.8, 4.2, g + 3.3, g + 3.6, plain(0xd9a040, 0x8d9a82));
  box(...f.at(-1.4, -1.95), u, 5.4, 0.14, g + 0.5, g + 2.2, plain(0xb4483a, 0xb4483a, { airy: true }));
  for (const a of [-5.55, 1.8, 5.55]) box(...f.at(a, -1.97), u, 0.35, 0.16, g, g + 3.3, plain(0xd9a040, 0xd9a040, { airy: true }));
  panes(s, f.at(2.4, -1.95), f.at(5, -1.95), g, g + 2.3, 2, 0.85, 0xc9ced1);
  box(...f.at(9, 0.6), u, 4.6, 5, g - 0.4, g + 4, plain(0xe4e3dd, 0xeeede8));
  panes(s, f.at(6.9, -1.9), f.at(11.1, -1.9), g + 0.4, g + 2.8, 3, 0.8, 0x9aa0a2);
  box(...f.at(8, -1.98), u, 1, 0.14, g + 3, g + 3.7, plain(0xf0c33c, 0xf0c33c, { airy: true }));
  solar(f.rect(7, 11, -1, 3), g + 4, u, 1.6);
}

export const school: Resort = {
  name: "school", zone: ZONES.school,
  tree: () => null,

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.school), C.LOOSE);
    // the verge along Kadriye Yolu: lawn behind a walk of grey setts
    paint(ccw([[23325, 13085], [23345, 13045], [23380, 13010], [23420, 12978], [23431, 12979], [23376, 13029], [23369, 13038], [23352, 13050], [23342, 13068], [23338, 13086]]), C.LAWN);
    way([[23326.5, 13083.5], [23346, 13046], [23381, 13011.5], [23421, 12979]], 2.6, C.PAVERS);
    // the lane south of the school, the parking lane along the northern wall, the pavement by the eastern road
    paint(ccw([[23424, 12975], [23445, 12965], [23500, 13000], [23496, 13011], [23436, 12975.5], [23431, 12978.5]]), C.TARMAC);
    paint(ccw([[23356, 13099], [23378, 13096.5], [23393.4, 13102.4], [23414, 13110.5], [23422, 13115], [23390, 13109], [23358, 13101]]), C.TARMAC);
    paint(ccw([[23414, 13110.5], [23495, 13012], [23500, 13000], [23470, 13060], [23440, 13118]]), C.PAVERS);
    // the yards: the big one of pale concrete, the nursery's of grey setts
    paint(ccw(GROUNDS), C.YARD);
    paint(ccw([[23378, 13096.5], [23393.4, 13102.4], [23414, 13110.5], [23433, 13087], [23424, 13080], [23399, 13063], [23382, 13080], [23375, 13088]]), C.PAVERS);
    paint(ccw([[23411.5, 13067.5], [23420, 13064], [23425, 13072.5], [23417.5, 13078]]), C.LAWN);
    // earth under the trees: along the eastern wall, the row across the yard
    paint(ccw([[23433, 13084], [23437, 13088], [23420, 13104], [23414, 13108], [23417, 13098]]), C.SOIL);
    way([[23442, 13076], [23476, 13032]], 4.5, C.SOIL);
    way([[23393.5, 13057.5], [23418.5, 13027.5]], 3, C.SOIL);
    // the nursery's sandpit in its wooden frame and the painted games: a ring, hopscotch, stripes
    const pit = frame([23402.2, 13100.4], [0.93, 0.37], [-0.37, 0.93]).rect(-2.4, 2.4, -2.2, 2.2);
    paint(pit, C.SAND); ring(pit, 0.3, C.WOOD);
    ring(arc([23408.5, 13103.8], 2.6, 0, 340, 18), 0.25, C.LINE); ring(arc([23408.5, 13103.8], 1.2, 0, 330, 12), 0.2, C.LINE);
    for (let k = 0; k < 5; k++) way([[23393.2 + k * 0.9, 13099.6 - k * 0.25], [23394.4 + k * 0.9, 13097 - k * 0.25]], 0.3, C.LINE);
    for (let k = 0; k < 3; k++) way([[23403.2 + k * 1.3, 13095.6 + k * 0.6], [23403.9 + k * 1.3, 13097 + k * 0.6]], 0.55, C.LINE);
    // the big yard's lines: the five-a-side pitch, the volleyball court, a yellow ring, the drain cover
    paint(ccw(arc([23424.8, 12995.2], 5.2, 0, 340, 18)), C.OCHRE); paint(ccw(arc([23424.8, 12995.2], 2, 0, 330, 12)), C.YARD);
    const pitch: P[] = [[23383, 13038], [23406, 13006], [23422, 13017], [23399, 13049]];
    ring(pitch, 0.22, C.LINE); way([[23394.5, 13022], [23410.5, 13033]], 0.22, C.LINE); ring(arc([23402.5, 13027.5], 3, 0, 340, 18), 0.22, C.LINE);
    const court = frame([23420.6, 13003], [0.87, 0.49], [-0.49, 0.87]);
    ring(court.rect(-4.8, 4.8, -8.5, 8.5), 0.2, C.LINE); way([court.at(-4.8, -3), court.at(4.8, -3)], 0.2, C.LINE); way([court.at(-4.8, 3), court.at(4.8, 3)], 0.2, C.LINE);
    paint(ccw(frame([23413, 13012], [0.8, 0.6], [-0.6, 0.8]).rect(-1.2, 1.2, -1.2, 1.2)), C.TARTAN);
  },

  shapes(s) {
    const { box, heightAt, rod, tree, bush, hedge, coach, car, crowd, person, turn } = s, g = heightAt(23420, 13030);
    wings(s); nursery(s); gate(s); lodge(s); shell(s); transformer(s);
    // the wall round the grounds: moulded white panels between square posts, a green mesh fence on top; along the big yard the posts stand in a hedge
    const fence = (l: P[], step = 3) => {
      for (let i = 0; i + 1 < l.length; i++) {
        const a = l[i], b = l[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = Math.round(d / step);
        for (let k = 0; k < n; k++) {
          const t = ((k + 0.5) * d) / n, x = a[0] + u[0] * t, y = a[1] + u[1] * t, z = heightAt(x, y), p: P = [a[0] + (u[0] * k * d) / n, a[1] + (u[1] * k * d) / n], q: P = [p[0] + (u[0] * d) / n, p[1] + (u[1] * d) / n];
          box(x, y, u, d / n + 0.02, 0.22, z - 0.4, z + 0.85, plain(0xe2dfd6, WHITE));
          box(x, y, u, d / n - 0.7, 0.26, z + 0.2, z + 0.62, plain(0xc6c2b8, 0xc6c2b8, { airy: true }));
          box(...p, u, 0.42, 0.42, z - 0.4, z + 1.2, plain(WHITE));
          rod(p, z + 1.2, p, z + 2.05, 0.07, GREEN); rod(p, z + 1.55, q, z + 1.55, 0.04, GREEN); rod(p, z + 2, q, z + 2, 0.05, GREEN);
          rod([x, y], z + 0.85, [x, y], z + 2, 0.04, GREEN);
        }
      }
    };
    fence(WALL_SW); fence(WALL_S); fence(WALL_E); fence(WALL_N);
    fence([[23398, 13055], [23393, 13046], [23376, 13029]], 2.6);
    // the gate to the plot side, the wall between the nursery's yard and the school's
    for (let k = 0; k <= 8; k++) { const q: P = [23375 + k * 0.4, 13088 + k * 1.05]; rod(q, g, q, g + 2, 0.08, 0x4b5258); }
    rod([23375, 13088], g + 1.9, [23378.2, 13096.4], g + 1.9, 0.08, 0x4b5258);
    for (const l of [[[23399, 13056], [23434, 13079]], [[23434, 13079], [23446, 13088]]] as P[][]) { const [a, b] = l, d = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / d, (b[1] - a[1]) / d], d, 0.35, g - 0.4, g + 1.7, plain(0xe2dfd6, WHITE)); }
    hedge([[23374.6, 13027.6], [23429.6, 12977.6]], 0.75, 1.1, 5200);
    // a white garden wall behind the trees of the corner
    box(23334, 13081.8, [0.93, 0.37], 8.6, 0.35, g - 0.4, g + 1.6, plain(0xeeebe3, WHITE));
    // poles of the power line along the verge
    for (const q of [[23337, 13066], [23356, 13040], [23387, 13009.5], [23415, 12986]] as P[]) { rod(q, g, q, g + 10.5, 0.2, 0x8d877c); rod([q[0] - 0.9, q[1] + 0.7], g + 10, [q[0] + 0.9, q[1] - 0.7], g + 10, 0.09, 0x6d675c); rod([q[0] - 0.6, q[1] + 0.47], g + 9.2, [q[0] + 0.6, q[1] - 0.47], g + 9.2, 0.08, 0x6d675c); }
    // the yard: basketball board, the volleyball net on its posts
    const hoop: P = [23387.5, 13036.5];
    rod(hoop, g, hoop, g + 3, 0.14, 0x3a4350); box(hoop[0] + 0.3, hoop[1] - 0.25, [0.62, 0.79], 1.8, 0.14, g + 2.7, g + 3.9, plain(WHITE)); box(hoop[0] + 0.7, hoop[1] - 0.55, [0.62, 0.79], 0.5, 0.5, g + 2.8, g + 2.9, plain(0xf07a1e));
    const net = [[23416.3, 13000.6], [23424.9, 13005.4]] as const;
    for (const q of net) rod([...q], g, [...q], g + 2.55, 0.1, 0x6f767c);
    for (const z of [1.55, 1.9, 2.3]) rod([...net[0]], g + z, [...net[1]], g + z, 0.045, WHITE);
    // trees: the row across the yard, the pine in the court, pines along the eastern wall and in the northern corner
    for (const [i, [x, y, r]] of ([[23393.6, 13058, 2.7], [23397.3, 13054, 2.6], [23400.6, 13050, 2.9], [23404.4, 13044.5, 2.8], [23408.6, 13041, 2.6], [23407.4, 13038.4, 2.4], [23412, 13034.5, 2.9], [23415, 13029.6, 2.8], [23418.6, 13027.6, 2.7]] as [number, number, number][]).entries()) tree([x, y], r, "leaf", 5300 + i, 5.4 + (i % 3) * 0.3);
    tree([23440, 13051.5], 2.6, "pine", 5310, 8.5);
    for (let k = 0; k < 11; k++) tree([23442.8 + k * 3.25 + (k % 2), 13075.5 - k * 4.3], 2.1 + (k % 3) * 0.25, "pine", 5320 + k, 6.5 + (k % 4) * 0.6);
    for (const [i, [x, y, r]] of ([[23423, 13103, 2.3], [23427, 13099, 2.7], [23431, 13095, 2.4], [23434.5, 13090.5, 2.6], [23428, 13093, 2.2], [23423.5, 13098, 2], [23438, 13086, 2], [23419, 13105.5, 1.8]] as [number, number, number][]).entries()) tree([x, y], r, "pine", 5340 + i, 7 + (i % 3));
    // the big trees at the southern end of the yard and about the caretaker's house
    for (const [i, [x, y, r]] of ([[23461.6, 13007, 4], [23466, 13003, 3.6], [23457, 12995.5, 3.8], [23451.5, 12992.5, 3.5], [23447.5, 12988, 3], [23441, 12982.5, 3], [23434.5, 12981, 2.4], [23476, 13030, 2.4], [23489, 13016, 2.6], [23486, 13011, 2], [23462, 13030, 2.2], [23465.5, 13026, 1.8]] as [number, number, number][]).entries()) tree([x, y], r, i > 9 ? "bush" : "leaf", 5360 + i);
    // the young trees of the verge, the plane trees behind the northern wall
    for (const [i, [x, y]] of ([[23373, 13029], [23378.5, 13023], [23384, 13018.5], [23390, 13014], [23395, 13008], [23400, 13003], [23406.5, 12998], [23412, 12992], [23418, 12987.5], [23424, 12983], [23366, 13034], [23359, 13041]] as P[]).entries()) tree([x, y], i % 3 ? 1.7 : 2.6, "leaf", 5380 + i, i % 3 ? 3.8 : 5.2);
    for (const [i, [x, y, r]] of ([[23377, 13106.5, 4], [23383.5, 13107, 3.6], [23390, 13108, 3.2], [23396.5, 13110.5, 3], [23403, 13113, 3.2], [23410, 13116, 2.6]] as [number, number, number][]).entries()) tree([x, y], r, "leaf", 5400 + i, 6.5 + (i % 3) * 0.6);
    // the green corner by the crossing and behind the transformer: pines, shrubs
    for (const [i, [x, y, r]] of ([[23327, 13085, 3], [23331, 13089, 2.6], [23326, 13079, 2.8], [23332, 13076, 3.2], [23335, 13070, 2.6], [23329, 13071, 2.2], [23337, 13062, 3], [23340, 13056, 2.8], [23345, 13051, 3.2], [23350, 13048, 2.8], [23355, 13044, 3], [23348, 13056, 2], [23362, 13040, 2.6], [23357, 13096.5, 2.2], [23361.5, 13094, 2.6], [23364, 13098, 1.8], [23336.5, 13087, 2], [23369, 13034, 2.2]] as [number, number, number][]).entries()) tree([x, y], r, i % 3 === 1 ? "leaf" : "pine", 5420 + i);
    for (const [i, [x, y]] of ([[23340, 13084.5], [23343.5, 13085.6], [23347, 13086.8], [23350.5, 13088], [23354, 13089.4], [23341, 13078], [23338, 13074], [23343, 13049], [23352, 13043], [23359, 13038.5], [23367, 13037.5]] as P[]).entries()) bush(x, y, 1.1 + (i % 3) * 0.3, 5450 + i);
    // cars along the northern wall, the park's shuttle buses parked in the southern lane
    const along: P = [0.92, 0.39];
    car(23386, 13103.2, along, 5500, 0x23262b); car(23396, 13107, along, 5501, 0x2b2f36); car(23405, 13110.8, along, 5502, WHITE); car(23368.5, 13100.8, along, 5503, 0x23262b);
    for (const [i, q] of ([[23450.4, 12982.6], [23458.2, 12987], [23465.4, 12979.5], [23473, 12983.4], [23481, 12988.4]] as P[]).entries()) coach(...q, [0.85, 0.53], 6.6 + (i % 2) * 0.4, 0xf4f4f2);
    // lamps by the gate, before the stair and at the southern end of the yard
    for (const q of [[23379.5, 13093], [23456, 13021], [23431, 12985]] as P[]) s.lamp(q, 6);
    // children in the yard, a game of volleyball, the blue bin by the corner of the wall
    crowd([[23384, 13036], [23392, 13047], [23403, 13036], [23396, 13026]], 14, 5600);
    crowd([[23402, 13012], [23414, 13020], [23440, 13000], [23432, 12990]], 9, 5601);
    crowd([[23386, 13094], [23397, 13100], [23403, 13092], [23392, 13084]], 6, 5602);
    for (const [i, q] of ([[23418, 13006.5], [23421.5, 13009], [23423.5, 13000], [23420, 12997.5]] as P[]).entries()) person(...q, 5610 + i);
    turn(23433.5, 13106, [[g, 0.5], [g + 1.3, 0.55]], 0x2f6fae);
  },
};
