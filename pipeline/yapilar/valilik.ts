// The old Governor's office on Cumhuriyet Caddesi: two tall storeys of cream plaster with stone quoins under a red tile roof, hipped, with a hip of
// its own over each end pavilion and over the middle; an arched porch with a balcony over it; before it the forecourt of pale stone divided by dark
// bands, a dark diamond set in it, lawns and clipped bushes behind a low stone wall with iron rails that curves along the street. Behind it, up to
// the curve of 47. and 46. Sokak, the low block with shops and offices round a red-roofed house.
// Satellite 2026 and a drone photograph of the front.
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { type Resort, type Stage, rect, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 47.2, CREAM = 0xf3ead6, STONE = 0xd6c4a2, TILE = 0xb95c3c, WOOD = 0x5a3424;
const ZONE: P[] = [[-386, 284], [-381.5, 261], [-369, 260], [-357, 264.5], [-345.5, 271], [-336, 279], [-329.5, 287.5], [-327.5, 294.5], [-339, 299.5], [-353.5, 313.5], [-361, 321], [-368.5, 333], [-385, 334], [-393, 322], [-395.5, 303], [-394.5, 288.5]];
/** The block behind: its curved outer wall follows the lanes. */
const ANNEX: P[] = [[-393.4, 289.4], [-384.6, 285.8], [-369, 301], [-380.2, 305.5], [-371.4, 312.2], [-364.4, 319.3], [-369.7, 331.6], [-384.6, 332.5], [-391.7, 320.2], [-394.3, 305.2]];
/** The front's south-western corner and the way along it; `at(s, d)`: s metres along the front, d metres back from it. */
const O: P = [-369.6, 270.4], U: P = [0.72, 0.694];
const at = (s: number, d: number): P => [O[0] + U[0] * s - U[1] * d, O[1] + U[1] * s + U[0] * d];
const box4 = (s0: number, s1: number, d0: number, d1: number): P[] => [at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)];
const CURVE: P[] = [[-381, 262], [-369, 261], [-357.5, 265.5], [-346.5, 272], [-337.5, 280], [-331.2, 288.6], [-329.4, 293.5]];

/** A tall window on a face that runs along `u`: stone surround, brown frame and panes, a hood over the upper ones, an arch over the lower. */
function pane(s: Stage, q: P, u: P, lo: number, hi: number, arched: boolean, k: number) {
  s.box(...q, u, 1.75, 0.2, Z + lo - 0.25, Z + hi + 0.25, plain(STONE));
  s.box(...q, u, 1.3, 0.34, Z + lo, Z + hi, plain(WOOD));
  s.box(...q, u, 0.95, 0.42, Z + lo + 0.2, Z + hi - 0.2, plain(0x3b4650, 0x3b4650, hash(k, 201) < 0.45 ? { neon: 0xffd48a } : {}));
  if (arched) s.box(...q, u, 1, 0.3, Z + hi + 0.25, Z + hi + 0.6, plain(STONE));
  else s.box(...q, u, 2, 0.5, Z + hi + 0.35, Z + hi + 0.6, plain(STONE));
}

function shapes(s: Stage) {
  const { prism, box, rod, turn, rail, lamp, flags, person, tree, bush } = s;
  const walls = (p: P[]) => {
    prism(p, Z - 1, Z + 10.2, plain(CREAM, CREAM, { bright: true }));
  };
  walls(box4(0, 41.4, 1.2, 19.6)); walls(box4(0, 11.2, 0, 14)); walls(box4(30.2, 41.4, 0, 14));
  // plinth, the band between the storeys, the cornice under the eaves
  for (const [s0, s1, d] of [[0, 11.2, 0], [11.2, 30.2, 1.2], [30.2, 41.4, 0]]) for (const [lo, hi, c, out] of [[-0.4, 1.1, STONE, 0.14], [5.2, 5.55, STONE, 0.12], [9.6, 10.2, 0xfaf4e6, 0.3]]) box(...at((s0 + s1) / 2, d), U, s1 - s0 + out, out * 2, Z + lo, Z + hi, plain(c, c, { bright: true }));
  // quoins up the pavilions' corners
  for (const [e, d] of [[0.25, 0], [10.95, 0], [30.45, 0], [41.15, 0]]) for (let k = 0; k < 8; k++) box(...at(e, d), U, k % 2 ? 0.5 : 0.85, 0.4, Z + 1.1 + k * 1.06, Z + 1.1 + k * 1.06 + 0.8, plain(STONE, STONE, { bright: true }));
  // windows: three to a pavilion, two either side of the porch, three tall doors above it
  let k = 0;
  for (const [a, d] of [[2.3, 0], [5.6, 0], [8.9, 0], [32.5, 0], [35.8, 0], [39.1, 0], [13.4, 1.2], [16, 1.2], [25.4, 1.2], [28, 1.2]]) { pane(s, at(a, d - 0.05), U, 1.9, 4.2, true, k++); pane(s, at(a, d - 0.05), U, 6.2, 8.8, false, k++); }
  for (const a of [18.5, 20.7, 22.9]) pane(s, at(a, 1.15), U, 5.7, 8.9, false, k++);
  // the south-western end and the side windows along it
  const V: P = [-U[1], U[0]];
  for (const d of [2.6, 6.4, 10.2, 14, 17.2]) { pane(s, at(-0.05, d), V, 1.9, 4.2, true, k++); pane(s, at(-0.05, d), V, 6.2, 8.8, false, k++); }

  // lamps in the lawn that wash the front at night
  for (const a of [3.9, 7.2, 14.7, 26.7, 34.1, 37.4]) box(...at(a, a > 11 && a < 30 ? 0.6 : -0.7), U, 0.6, 0.3, Z + 1.1, Z + 1.4, plain(0xe0d4b8, 0xe0d4b8, { neon: 0xffc978 }));

  // the porch: piers, an arch with the door in its shade, the balcony with its rail above, a flag hung in the arch
  box(...at(20.7, 1.15), U, 3.4, 0.2, Z, Z + 4.2, plain(0x2e2624));
  for (const a of [18.2, 23.2]) box(...at(a, -0.3), U, 0.9, 1, Z - 0.3, Z + 4.4, plain(CREAM, STONE, { bright: true }));
  box(...at(20.7, -0.3), U, 4.1, 1, Z + 3.6, Z + 4.4, plain(CREAM, STONE, { bright: true }));
  for (const [a, lo] of [[19.1, 3.1], [22.3, 3.1]]) box(...at(a, -0.3), U, 0.9, 0.9, Z + lo, Z + 3.6, plain(CREAM, CREAM, { bright: true }));
  box(...at(20.7, 0.2), U, 6.4, 2.2, Z + 4.4, Z + 5.2, plain(STONE, 0xcfc0a0, { bright: true }));
  for (let a = 17.7; a <= 23.8; a += 0.55) rod(at(a, -0.8), Z + 5.2, at(a, -0.8), Z + 6.2, 0.06, 0x3a3432);
  rod(at(17.6, -0.8), Z + 6.2, at(23.8, -0.8), Z + 6.2, 0.09, 0x3a3432);
  box(...at(20.7, -0.55), U, 2.2, 0.1, Z + 0.9, Z + 3.4, plain(0xd8121c, 0xd8121c, { bright: true }));
  box(...at(20.4, -0.62), U, 0.7, 0.1, Z + 1.8, Z + 2.5, plain(0xfaf7f2, 0xfaf7f2, { bright: true }));
  for (let j = 0; j < 3; j++) box(...at(20.7, -1.4 - j * 0.5), U, 5.4 + j * 0.8, 0.6, Z - 0.4, Z + 0.5 - j * 0.16, plain(0xd8cbb0));

  // the roof: one long hip, and a hip of its own to each pavilion and to the middle; the chimneys
  const roof = (p: P[], slope: number) => prism(p, Z + 10.2, Z + 10.5, { roof: Roof.HIP, slope, wc: 0x9c4126, rc: TILE });
  roof(box4(-0.2, 41.6, 1.2, 19.8), 0.46);
  roof(box4(-0.2, 11.4, -0.3, 13), 0.55); roof(box4(30, 41.6, -0.3, 13), 0.55); roof(box4(12.8, 28.6, 0.4, 14), 0.5);
  for (const [a, d] of [[9, 15], [33, 15.5]]) { box(...at(a, d), U, 1, 0.8, Z + 12, Z + 14.6, plain(CREAM)); box(...at(a, d), U, 1.2, 1, Z + 14.6, Z + 14.9, plain(0x8a4a34)); }

  // the annex: flat roofs of two and three floors, a tile roof over the house in its middle and a small one beside it, shops' boards on the lane
  prism(ANNEX, Z - 1, Z + 6.6, { wall: Wall.SCHOOL, wc: 0xe6dccb, rc: 0xb9b4a8, floor: 3.2 });
  prism([[-388, 306], [-375.8, 317], [-370.4, 311], [-382, 299.8]], Z + 6.6, Z + 8.4, { roof: Roof.HIP, slope: 0.42, wc: CREAM, rc: 0xbd6a48 });
  prism([[-374, 318], [-368, 323.5], [-364.6, 320], [-370.5, 314.5]], Z + 6.6, Z + 8.2, { roof: Roof.HIP, slope: 0.55, wc: CREAM, rc: 0xa85a42 });
  prism([[-384, 330.5], [-372, 330], [-372, 322], [-383, 322.5]], Z + 6.6, Z + 7.6, plain(0xd9d2c2, 0x8d8a82));
  for (const [x, y] of [[-388, 318], [-380, 321], [-376, 327], [-387, 311], [-379, 309]] as P[]) box(x, y, U, 2.2, 1.4, Z + 6.6, Z + 7.7, plain(0x9da3a6, 0xdfe2e0));
  s.solar([[-386, 292], [-378, 298], [-381, 301], [-389, 295]], Z + 6.6, U, 1.8);

  // the forecourt's wall with its stone posts and iron rails, hedge behind it
  walk(CURVE, 1.6, 0.8, (x, y, dx, dy, d) => {
    if (d > 27 && d < 31) return;   // the gate
    box(x, y, [dx, dy], 1.66, 0.45, Z - 0.6, Z + 0.7, plain(STONE, 0xe8dcc0));
    for (const e of [-0.4, 0.4]) rod([x + dx * e, y + dy * e], Z + 0.7, [x + dx * e, y + dy * e], Z + 1.6, 0.05, 0x2f3436);
    rod([x - dx * 0.8, y - dy * 0.8], Z + 1.55, [x + dx * 0.8, y + dy * 0.8], Z + 1.55, 0.06, 0x2f3436);
  });
  walk(CURVE, 6, 0, (x, y, dx, dy) => { box(x, y, [dx, dy], 0.75, 0.75, Z - 0.6, Z + 1.95, plain(0xe4d8bc)); box(x, y, [dx, dy], 0.9, 0.9, Z + 1.95, Z + 2.15, plain(0xcbb892)); });
  walk(CURVE, 1.3, 1, (x, y, dx, dy, d) => { if (d < 25 || d > 33) bush(x - dy * 1.2, y + dx * 1.2, 0.75 + hash(Math.round(d), 202) * 0.3, 300 + Math.round(d)); });

  // flagpoles by the porch, lamps, clipped balls under the windows, the old trees at the sides, the guard's white dome
  flags([at(13.5, -3.2), at(16, -3.2)], 3, [0xe30a17, 0xf4f4f0, 0xe30a17]);
  for (const a of [2, 5.5, 9, 12, 28.5, 32, 35.5, 39]) bush(...at(a, -1.1), 0.8, 320 + a);
  for (const q of [at(3, -3), at(9, -2.6)]) tree(q, 1.5, "cypress", 71, 4);
  tree([-383.4, 266.5], 3.2, "leaf", 72); tree([-379, 262.8], 2.2, "pine", 73); tree([-332, 293.5], 2.6, "leaf", 74); tree(at(43.4, 6), 2.4, "leaf", 75); tree(at(43.2, 13), 2.2, "pine", 76);
  turn(...at(-2.4, 3), [[Z, 1.5], [Z + 1.6, 1.4], [Z + 2.5, 0.8], [Z + 2.8, 0.1]], 0xeeeae0);
  for (const q of [at(8, -7), at(30, -6)]) lamp(q, 4.5);
  for (const q of [[-376, 258.5], [-352, 265], [-333, 279]] as P[]) person(...q, Math.round(q[0]));
  rail([at(36, -2.4), at(41.6, -1.6)], 0x2f3436, 0.06);
}

export const valilik: Resort = {
  name: "Antalya Valiliği (eski bina)", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 2 }],
  ground(g) {
    g.paint(ZONE, C.FLAGS);
    // dark bands laid in squares over the pale stone, the diamond before the door
    const dark = (l: P[]) => g.way(l, 0.5, C.DECK);
    for (let a = -1; a <= 42; a += 4.4) dark([at(a, -12), at(a, -0.5)]);
    for (const d of [-3.6, -8]) dark([at(-1, d), at(42, d)]);
    g.paint(rect(at(20.7, -6.4), [0.999, 0.02], 7.4, 7.4).map(([x, y]) => [x, y] as P), C.FLAGS);
    g.paint(rect(at(20.7, -6.4), unit([0, 0], [U[0] + U[1], U[1] - U[0]]), 6, 6), C.DECK);
    g.paint(rect(at(20.7, -6.4), unit([0, 0], [U[0] + U[1], U[1] - U[0]]), 4.6, 4.6), C.UMBER);
    // lawns under the pavilions and along the wall
    for (const p of [box4(0.3, 11, -3.4, -0.4), box4(30.4, 41, -3.2, -0.4), [...CURVE.slice(0, 3).map(([x, y]): P => [x - 0.6, y + 1]), at(11, -8), at(2, -5)], [...CURVE.slice(3, 7).map(([x, y]): P => [x - 1.2, y + 0.6]), at(38, -4), at(29, -6)]]) g.paint(p, C.LAWN);
  },
  shapes,
  tree: () => null,
};
