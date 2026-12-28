// Things made of a few shapes, used both in the drawing and as the sprites that move over it.
import type { P } from "./geo.ts";
import { hash } from "./grid.ts";
import { Roof, type Shape, Tex, Wall, type Prism } from "./shapes.ts";

export const pick = <T,>(list: T[], r: number) => list[Math.floor(r * list.length) % list.length];

/** A box `l` long along the unit vector `along` and `w` wide, from height b to t. */
export function box(x: number, y: number, along: P, l: number, w: number, b: number, t: number, o: Partial<Prism> = {}): Prism {
  const [ux, uy] = along, a = l / 2, c = w / 2;
  return {
    k: "prism", pts: [[x - ux * a + uy * c, y - uy * a - ux * c], [x + ux * a + uy * c, y + uy * a - ux * c], [x + ux * a - uy * c, y + uy * a + ux * c], [x - ux * a - uy * c, y - uy * a + ux * c]],
    b, t, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xd8d2c6, rc: 0xe6e1d6, seed: Math.round(x * 13 + y * 7), slope: 0, floor: 3, shop: false, ...o,
  };
}

export const PAINT = [0xf4f4f2, 0xe4e6e7, 0xb9bec1, 0x5b6167, 0x2d3238, 0xc8372d, 0x2f5f9e, 0xf0c33c, 0x7d2a2a, 0x3f7f8f];
export function car(x: number, y: number, u: P, b: number, c: number, van: boolean, seed: number): Shape[] {
  return [
    box(x, y, u, van ? 5 : 4.2, 1.85, b, b + (van ? 1 : 0.85), { wc: c, rc: c, wall: Wall.CAR, car: true, seed }),
    box(x - u[0] * (van ? 0.4 : 0.25), y - u[1] * (van ? 0.4 : 0.25), u, van ? 3.8 : 2.2, 1.6, b + 0.8, b + (van ? 2 : 1.45), { wc: 0x24323f, rc: c, car: true, seed }),
  ];
}

/** A tram of the AntRay lines: three white cars in one, glass all along, turquoise below. */
export function metro(u: P): Shape[] {
  return [-8.7, 0, 8.7].flatMap(a => {
    const x = u[0] * a, y = u[1] * a;
    return [box(x, y, u, 8.5, 2.6, 0.3, 1.2, { wc: 0x2a9aa6, rc: 0x2a9aa6 }), box(x, y, u, 8.5, 2.6, 1.2, 1.6, { wc: 0xf4f5f3, rc: 0xf4f5f3 }), box(x, y, u, 8.4, 2.55, 1.6, 2.7, { wc: 0x26323d, rc: 0x26323d }), box(x, y, u, 8.5, 2.6, 2.7, 3.3, { wc: 0xf4f5f3, rc: 0xeceeec }), box(x, y, u, 5.4, 1.6, 3.3, 3.7, { wc: 0xb9c1c5, rc: 0xd3d8da })];
  });
}

/** Antalya's old tram: cream and red, with a pantograph. */
export function tram(u: P): Shape[] {
  return [
    box(0, 0, u, 11, 2.3, 0.3, 1.4, { wc: 0xb8322a, rc: 0xb8322a }), box(0, 0, u, 10.6, 2.25, 1.4, 2.4, { wc: 0x33424f, rc: 0x33424f }),
    box(0, 0, u, 11, 2.35, 2.4, 2.9, { wc: 0xf3e6c8, rc: 0xe9dcc0 }), box(0, 0, u, 7, 1.1, 2.9, 3.25, { wc: 0xd8c9a8, rc: 0xf6edd6 }), box(u[0], u[1], u, 0.4, 1.5, 3.2, 4, { wc: 0x4b5258, rc: 0x4b5258 }),
  ];
}

export function hull(x: number, y: number, u: P, l: number): P[] {
  const n: P = [-u[1], u[0]], wd = l * (l > 14 ? 0.27 : 0.32);
  return ([[-0.5, -0.38], [0.12, -0.5], [0.36, -0.3], [0.5, 0], [0.36, 0.3], [0.12, 0.5], [-0.5, 0.38]] as P[]).map(([a, b]) => [x + u[0] * a * l + n[0] * b * wd, y + u[1] * a * l + n[1] * b * wd]);
}
export function boat(x: number, y: number, u: P, l: number, seed: number, wooden = l > 14 || hash(seed, 20) < 0.25): Shape[] {
  const deck = l * 0.07 + 0.35, wd = l * (l > 14 ? 0.27 : 0.32);
  const out: Shape[] = [
    { k: "prism", pts: hull(x, y, u, l), b: 0, t: deck, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: wooden ? pick([0x8a4b2a, 0x6e3a22, 0xf3f0e8], hash(seed, 21)) : 0xf7f7f3, rc: wooden ? 0xc98f57 : pick([0xf0ece2, 0xe3d3b4, 0xd9e2e6], hash(seed, 22)), seed, slope: 0, floor: 3, shop: false },
    box(x - u[0] * 0.12 * l, y - u[1] * 0.12 * l, u, l * 0.36, wd * 0.6, deck - 0.1, deck + 1.25, { wc: 0x37505f, rc: wooden ? 0xf2ead8 : pick([0xffffff, 0x2f6fae, 0xf4f1ea], hash(seed, 23)) }),
  ];
  if (l > 10) for (const m of l > 16 ? [0.18, -0.3] : [0.12]) out.push({ k: "lathe", x: x + u[0] * m * l, y: y + u[1] * m * l, prof: [[deck, 0.17], [deck + l * 0.8, 0.13]], tex: Tex.PLAIN, c: wooden ? 0x9a6a3e : 0xe9ebea, seed });
  return out;
}
