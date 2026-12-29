// The two office blocks (iş hanı) on Hasan Subaşı Caddesi between 47. and 18. Sokak, joined: law offices and dentists over shops. To the lane
// behind, which is the side that shows, the northern one has white floor bands with red walls between its windows, the southern one is pale stone
// with long windows; flat roofs laid out as terraces with low walls, tanks and sun heaters. Street View February 2024, a drone photograph of
// the old Governor's office next door, satellite 2026. The front with the shop signs and the big advertisement faces north-east, away from us.
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 48, PALE = 0xdcd5ca, WHITE = 0xf0ece4, RED = 0xd4584a, PANE = 0x46586a;
const NORTH: P[] = [[-344.4, 346.3], [-357.2, 337.2], [-351.2, 324.7], [-340.8, 313.7], [-318.1, 323.4], [-339, 347.3]];
const SOUTH: P[] = [[-340.8, 313.7], [-325.9, 299.6], [-308.6, 312.1], [-318.1, 323.4]];
const ZONE: P[] = [[-359.2, 338], [-353.5, 324], [-342.5, 311.5], [-338.5, 300.8], [-327, 295.6], [-324.4, 297.6], [-307.2, 310.8], [-318, 325], [-339, 348.6], [-345, 348]];

/** Storeys of offices on the face from `a` to `b` (the open air on its right), from 4.2 m up: `n` of them, each with its band and a row of windows. */
function offices(s: Stage, a: P, b: P, n: number, wall: number, band: number, seed: number, gap = 0.55) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), bays = Math.max(2, Math.round(l / (gap > 1 ? 3 : 2.5))), w = l / bays;
  const at = (d: number, out: number): P => [a[0] + u[0] * d + u[1] * out, a[1] + u[1] * d - u[0] * out];
  for (let f = 0; f < n; f++) {
    const h = 4.2 + f * 3.1;
    s.box(...at(l / 2, 0.12), u, l, 0.3, Z + h, Z + h + 1.25, plain(band, band, { bright: true }));
    s.box(...at(l / 2, 0.02), u, l, 0.1, Z + h + 1.25, Z + h + 3.1, plain(wall, wall, { bright: true }));
    for (let k = 0; k < bays; k++) {
      const lit = hash(k, f, seed), d = (k + 0.5) * w;
      s.box(...at(d, 0.12), u, w - gap, 0.12, Z + h + 1.35, Z + h + 2.85, plain(PANE, PANE, lit < 0.3 ? { neon: 0xffd48a } : {}));
      s.box(...at(d, 0.19), u, 0.12, 0.1, Z + h + 1.35, Z + h + 2.85, plain(WHITE));
      if (hash(k, f, seed + 1) < 0.22) s.box(...at(d + w * 0.2, 0.42), u, 0.85, 0.4, Z + h + 0.45, Z + h + 1.05, plain(0xf4f4f2, 0xdfe2e2));
    }
  }
}

/** Shops along a face: dark glass, a signboard to each, an awning here and there. */
function shops(s: Stage, a: P, b: P, seed: number) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 4.2)), w = l / n;
  for (let k = 0; k < n; k++) {
    const d = (k + 0.5) * w, at = (out: number): P => [a[0] + u[0] * d + u[1] * out, a[1] + u[1] * d - u[0] * out];
    s.box(...at(0.08), u, w - 0.5, 0.2, Z, Z + 2.9, { wall: Wall.GLASS, wc: 0x9aa3a8, rc: WHITE, neon: hash(k, seed) < 0.6 ? 0xd8b470 : undefined });
    s.box(...at(0.3), u, w - 0.3, 0.2, Z + 2.9, Z + 3.9, plain([0x2b2d33, 0xf2efe8, 0x2d5c8f, 0xb8333a, 0x2b2d33][(k + seed) % 5]));
    if (hash(k, seed + 2) < 0.35) s.box(...at(0.85), u, w - 0.8, 1.3, Z + 2.65, Z + 2.85, plain([0xc23a34, 0xf0ece0][k % 2], [0xc23a34, 0xf0ece0][k % 2], { airy: true }));
  }
}

function shapes(s: Stage) {
  const { prism, box, turn, rod } = s;
  const block = (p: P[], h: number, wc: number, rc: number) => {
    prism(p, Z - 1, Z + h, plain(wc, rc));
    prism(p, Z + h, Z + h + 0.3, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc });
  };
  block(NORTH, 20.6, 0xe6ddd2, 0xd6c6ac); block(SOUTH, 19.6, PALE, 0xd9d5cc);
  // the sides towards the lane behind and the south-eastern end
  const [, nw1, nw2, nw3] = NORTH, [s0, s1, s2] = SOUTH;
  for (const [i, [a, b]] of ([[nw1, nw2], [nw2, nw3]] as [P, P][]).entries()) { offices(s, a, b, 5, RED, WHITE, 301 + i * 3, 1.3); shops(s, a, b, i + 1); }
  offices(s, s0, s1, 5, PALE, 0xc9c1b4, 311); shops(s, s0, s1, 0);
  offices(s, s1, s2, 5, 0xe8e4dc, 0xd4cec4, 317); shops(s, s1, s2, 3);
  // the white shaft where the two meet
  box(-341, 314.6, unit(nw3, s1), 1.3, 1.3, Z, Z + 22.4, plain(WHITE, 0xd9d6cf, { bright: true }));

  // the terraces on the roofs: low walls in ranks, awnings of canvas, stair houses, tanks with their sun heaters
  const run: P = [0.89, 0.45];
  for (let k = 0; k < 5; k++) {
    const x = -340.5 + k * -0.9, y = 323.5 + k * 3.3, l = 12 - (k % 2) * 2.5;
    box(x, y, run, l, 0.3, Z + 20.9, Z + 21.7, plain(0xc9b493, 0xeee4d0));
    box(x - 0.45, y + 0.9, run, l - 1, 1.3, Z + 20.9, Z + 21, plain(0xc2a783, 0xd9c3a0));
  }
  prism([[-348.5, 332.5], [-343.5, 328.5], [-340.5, 332.5], [-345.5, 336.5]], Z + 22.6, Z + 22.8, plain(0xf0e8d8, 0xf4eee0, { airy: true }));
  for (const [x, y] of [[-348.5, 332.5], [-343.5, 328.5], [-340.5, 332.5], [-345.5, 336.5]]) rod([x, y], Z + 20.6, [x, y], Z + 22.6, 0.07, 0xd9dcdb);
  for (const [x, y, l, w, h] of [[-343, 342, 4.5, 3.5, 2.4], [-333.5, 334, 3, 2.6, 2], [-327.5, 314.5, 4.2, 3, 2.2]]) box(x, y, [0.73, -0.68], l, w, Z + (y > 320 ? 20.6 : 19.6), Z + (y > 320 ? 20.6 : 19.6) + h, plain(WHITE, 0xc9c6be));
  for (const [k, [x, y]] of ([[-347, 340.5], [-351, 336], [-337, 341], [-328, 328], [-333, 318], [-320.5, 310.5], [-324, 305], [-316, 315]] as P[]).entries()) {
    const z = Z + (k < 4 ? 20.9 : 19.9);
    turn(x, y, [[z, 0.55], [z + 1.3, 0.55], [z + 1.5, 0.15]], k % 2 ? 0xd9dcdb : 0xb9bfc2);
    box(x + 1.4, y - 0.9, [0.73, -0.68], 1.8, 1.1, z, z + 0.4, plain(0x8d979c, 0x2b3a55));
  }
  // planters and a few bikes' worth of clutter along the lane behind
  walk([[-352, 320], [-343, 309.5], [-328.5, 297.6]], 3.4, 1, (x, y, _dx, _dy, d) => { if (hash(Math.round(d), 330) < 0.6) s.bush(x, y, 0.55, 330 + Math.round(d)); });
}

export const subasiIshani: Resort = {
  name: "Hasan Subaşı iş hanları", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 2 }],
  ground(g) { g.paint(ZONE, C.PAVE); },
  shapes,
  tree: () => null,
};
