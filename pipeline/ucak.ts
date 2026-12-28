// Aircraft on their stands, and everything on wheels that works round them.
import type { P } from "./geo.ts";
import { area, hash } from "./grid.ts";
import { pick } from "./props.ts";
import type { Kit } from "./build.ts";
import { Roof, Wall } from "./shapes.ts";

/** The colours of an airline: body, belly, engines, and the tail from its foot to its tip. */
interface Livery { body: number; belly: number; engine: number; tail: number[]; mark?: number }
const WHITE = 0xf6f6f3, GREY = 0xc9ced1;
export const LIVERIES: Livery[] = [
  { body: WHITE, belly: GREY, engine: 0xf2f2ee, tail: [0xc8102e], mark: 0xffffff },                                     // Turkish Airlines
  { body: WHITE, belly: 0xe9eaea, engine: 0x1c4fa0, tail: [0x1c4fa0, 0x1c4fa0, 0x2a7ac8], mark: 0xf5a11c },              // SunExpress
  { body: WHITE, belly: 0xf2b705, engine: 0xf2b705, tail: [0xf2b705], mark: 0xc8202e },                                  // Pegasus
  { body: WHITE, belly: GREY, engine: 0x0f3f8f, tail: [0x0f3f8f, 0x1fa0d8], mark: 0xffffff },                            // AJet
  { body: WHITE, belly: GREY, engine: 0xf2f2ee, tail: [0xd8232a, 0xd8232a, 0x12386f] },                                  // Corendon
  { body: 0x7fc1e6, belly: 0xf6f6f3, engine: 0x7fc1e6, tail: [0x1f5fa8], mark: 0xd8232a },                               // TUI
  { body: WHITE, belly: 0xd8dcde, engine: 0xc8202e, tail: [0xc8202e, 0xc8202e, 0xb7bdc1] },                              // Jet2
  { body: WHITE, belly: GREY, engine: 0xf2f2ee, tail: [0x9a1f5c, 0x9a1f5c, 0x55b9dc] },                                  // Eurowings
  { body: WHITE, belly: WHITE, engine: 0xff6a13, tail: [0xff6a13] },                                                     // easyJet
  { body: 0xf2c94c, belly: WHITE, engine: 0xf2f2ee, tail: [0xf2c94c, 0xf6f6f3, 0xf2c94c, 0xf6f6f3, 0xf2c94c] },          // Condor
  { body: WHITE, belly: GREY, engine: 0x0f8f8f, tail: [0x0f8f8f, 0x36c0b4] },                                            // Southwind
  { body: WHITE, belly: GREY, engine: 0xf2f2ee, tail: [0x7a1f2b, 0xf0b040] },                                            // Freebird
];
/** Which of them stands where: Turkish carriers have the domestic side, the holiday airlines the other. */
export const domestic = (r: number) => LIVERIES[r < 0.42 ? 0 : r < 0.62 ? 3 : r < 0.88 ? 2 : 1];
export const abroad = (r: number) => (r < 0.3 ? LIVERIES[1] : r < 0.42 ? LIVERIES[0] : LIVERIES[4 + Math.floor((r - 0.42) * 13.7)]);

const DOOR = 5.4, SIDE = 1.95;   // the front left door: metres behind the nose, and out from the middle
export const doorOf = (nose: P, u: P, size = 1): P => [nose[0] - u[0] * DOOR * size - u[1] * SIDE * size, nose[1] - u[1] * DOOR * size + u[0] * SIDE * size];
/** Where the nose is when the door is at (x, y). */
export const noseFor = (door: P, u: P): P => [door[0] + u[0] * DOOR + u[1] * SIDE, door[1] + u[1] * DOOR - u[0] * SIDE];

type Hand = Pick<Kit, "add" | "box">;
/** A twin-engined airliner pointing along u, nose at (x, y): 38 m by 36 at size 1. */
export function airliner({ add, box }: Hand, [x, y]: P, u: P, ground: number, size: number, l: Livery) {
  const n: P = [-u[1], u[0]], h = ground + 3.55 * size, seed = Math.round(x * 3 + y);
  const at = (a: number, c: number): P => [x - u[0] * a * size + n[0] * c * size, y - u[1] * a * size + n[1] * c * size];   // a: metres behind the nose, c: to the left
  const rod = (a0: number, c0: number, z0: number, r0: number, a1: number, c1: number, z1: number, r1: number, c: number, airy = false) => add({ k: "limb", from: [...at(a0, c0), h + z0 * size], to: [...at(a1, c1), h + z1 * size], r0: r0 * size, r1: r1 * size, c, airy, dark: true });
  const slab = (pts: P[], z0: number, z1: number, c: number, airy = false) => { const p = pts.map(([a, k]) => at(a, k)); add({ k: "prism", pts: area(p) < 0 ? p.reverse() : p, b: h + z0 * size, t: h + z1 * size, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xaeb6ba, rc: c, seed, slope: 0, floor: 3, shop: false, airy }); };
  // legs, then wings with their flaps, tips turned up in the airline's colour
  for (const [a, c] of [[4.6, 0], [19.6, 2.9], [19.6, -2.9]]) { box(...at(a, c), u, 1.1 * size, 0.7 * size, ground, ground + 1.1 * size, { wc: 0x23282e, rc: 0x2d3238 }); box(...at(a, c), u, 0.3, 0.3, ground + 1, h - size, { wc: 0xb9bec1, rc: 0xb9bec1 }); }
  for (const s of [-1, 1]) {
    slab([[12.4, 1.2 * s], [19.6, 1.2 * s], [20.4, 6 * s], [23.4, 17 * s], [21.8, 17.2 * s], [16.2, 6 * s]], -1.05, -0.7, 0xd3d8da);
    slab([[18.3, 1.8 * s], [19.6, 1.8 * s], [20.4, 6 * s], [22.7, 14.4 * s], [21.8, 14.4 * s], [19.1, 6 * s]], -0.72, -0.62, 0xbcc3c6, true);
    slab([[12.6, 1.9 * s], [13.2, 1.9 * s], [16.7, 6 * s], [22, 17 * s], [21.8, 17.2 * s], [16.2, 6 * s]], -0.72, -0.6, 0xf2f4f4, true);
    for (let k = 0; k < 4; k++) box(...at(22.9 + k * 0.32, (17.15 + k * 0.1) * s), u, (1.5 - k * 0.22) * size, 0.22, h + (-0.7 + k * 0.55) * size, h + (-0.1 + k * 0.55) * size, { wc: l.tail[0], rc: l.tail[0] });
    slab([[32.6, 0.7 * s], [35.8, 0.7 * s], [37.4, 6.1 * s], [36.1, 6.2 * s]], 0.75, 1.05, 0xdfe3e4);
    // an engine: its cowl, the dark mouth, the pylon over it
    rod(13.4, 5.8 * s, -1.95, 1.12, 17, 5.8 * s, -1.85, 0.95, l.engine); rod(13.05, 5.8 * s, -1.95, 1.16, 13.4, 5.8 * s, -1.95, 1.16, 0xc9ced1); rod(12.98, 5.8 * s, -1.95, 0.86, 13.1, 5.8 * s, -1.95, 0.86, 0x262c33); rod(17, 5.8 * s, -1.85, 0.62, 18.3, 5.8 * s, -1.8, 0.35, 0x6d757b);
    box(...at(16.4, 5.8 * s), u, 3 * size, 0.4 * size, h - 1.4 * size, h - 0.7 * size, { wc: 0xc9ced1, rc: 0xdfe3e4 });
  }
  // the body: belly, tube, nose and tail cone
  rod(4.2, 0, -0.16, 1.9, 27, 0, -0.16, 1.9, l.belly); rod(4, 0, 0, 1.97, 27.4, 0, 0, 1.97, l.body); rod(4, 0, 0, 1.97, 1.7, 0, -0.3, 1.35, l.body); rod(1.7, 0, -0.3, 1.35, 0.7, 0, -0.55, 0.7, l.body); rod(27.4, 0, 0, 1.97, 36.4, 0, 1.25, 0.5, l.body);
  for (const s of [-1, 1]) rod(5.4, 1.86 * s, 0.62, 0.12, 29, 1.86 * s, 0.68, 0.12, 0x39424c, true);
  rod(2.55, 0.55, 0.78, 0.42, 2.3, 0.6, 0.55, 0.36, 0x222a32, true); rod(2.55, -0.55, 0.78, 0.42, 2.3, -0.6, 0.55, 0.36, 0x222a32, true);
  // the fin, built up in thin layers so that it leans back
  const FIN = 20;
  for (let k = 0; k < FIN; k++) { const t = k / FIN, front = 28.2 + t * 6.4, back = 34.9 + t * 2.4, c = l.tail[Math.floor(t * l.tail.length)], [fx, fy] = at((front + back) / 2, 0); box(fx, fy, u, (back - front) * size, 0.42 * size, h + (1.2 + t * 6.7) * size, h + (1.2 + (k + 1.25) / FIN * 6.7) * size, { wc: c, rc: c }); }
  if (l.mark !== undefined) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const w = [1.3, 2, 2.3, 2, 1.3][k], [fx, fy] = at(33.6 + k * 0.16, 0.24 * s); box(fx, fy, u, w * size, 0.1 * size, h + (3.9 + k * 0.46) * size, h + (4.4 + k * 0.46) * size, { wc: l.mark, rc: l.mark }); }
}

/** A business jet: engines at the tail, the tailplane on top of the fin. */
export function jet({ add, box }: Hand, [x, y]: P, u: P, ground: number, size: number, c: number) {
  const n: P = [-u[1], u[0]], h = ground + 1.7 * size, at = (a: number, k: number): P => [x - u[0] * a * size + n[0] * k * size, y - u[1] * a * size + n[1] * k * size];
  const rod = (a0: number, c0: number, z0: number, r0: number, a1: number, c1: number, z1: number, r1: number, k: number) => add({ k: "limb", from: [...at(a0, c0), h + z0 * size], to: [...at(a1, c1), h + z1 * size], r0: r0 * size, r1: r1 * size, c: k, dark: true });
  const slab = (pts: P[], z: number) => { const p = pts.map(([a, k]) => at(a, k)); add({ k: "prism", pts: area(p) < 0 ? p.reverse() : p, b: h + z * size, t: h + (z + 0.16) * size, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xaeb6ba, rc: 0xdde1e2, seed: 3, slope: 0, floor: 3, shop: false }); };
  for (const [a, k] of [[2.4, 0], [9.6, 1.4], [9.6, -1.4]]) box(...at(a, k), u, 0.6, 0.4, ground, h - 0.5, { wc: 0x23282e, rc: 0x2d3238 });
  for (const s of [-1, 1]) { slab([[7, 0.7 * s], [10.6, 0.7 * s], [12.4, 8.6 * s], [11.4, 8.7 * s]], -0.6); rod(10.6, 1.75 * s, 0.45, 0.62, 13.6, 1.75 * s, 0.5, 0.5, 0xd3d8da); rod(10.5, 1.75 * s, 0.45, 0.5, 10.6, 1.75 * s, 0.45, 0.5, 0x262c33); }
  rod(2.6, 0, 0, 1.1, 13, 0, 0, 1.1, WHITE); rod(2.6, 0, 0, 1.1, 0.4, 0, -0.35, 0.35, WHITE); rod(13, 0, 0, 1.1, 17.4, 0, 0.6, 0.25, WHITE); rod(3, 0.95, 0.42, 0.1, 11, 0.95, 0.42, 0.1, 0x39424c); rod(3, -0.95, 0.42, 0.1, 11, -0.95, 0.42, 0.1, 0x39424c); rod(1.9, 0, 0.62, 0.42, 1.6, 0, 0.42, 0.36, 0x222a32);
  for (let k = 0; k < 10; k++) box(...at(15.4 + k * 0.28, 0), u, (3.2 - k * 0.1) * size, 0.26 * size, h + (0.9 + k * 0.33) * size, h + (1.3 + k * 0.33) * size, { wc: c, rc: c });
  for (const s of [-1, 1]) slab([[17.4, 0], [19, 0], [19.8, 3.4 * s], [19, 3.5 * s]], 4.15);
}

/** Vehicles, each on the ground at (x, y), pointing along u. */
export function wheels({ add, box }: Hand, heightAt: Kit["heightAt"]) {
  const part = (x: number, y: number, u: P, a: number, l: number, w: number, z0: number, z1: number, wc: number, rc = wc, o: object = {}) => { const b = heightAt(x, y); box(x + u[0] * a, y + u[1] * a, u, l, w, b + z0, b + z1, { wc, rc, ...o }); };
  const tyres = (x: number, y: number, u: P, l: number, w: number) => part(x, y, u, 0, l * 0.86, w * 0.96, 0, 0.5, 0x23282e);
  return {
    /** An apron bus: long, low and wide, glazed all round. */
    apronBus(x: number, y: number, u: P, c = 0xf4f5f3) { tyres(x, y, u, 13.4, 3); part(x, y, u, 0, 13.6, 3, 0.35, 1.1, c); part(x, y, u, 0, 13.5, 2.95, 1.1, 2.4, 0x2c3a46); part(x, y, u, 0, 13.6, 3, 2.4, 3, c, 0xfafaf7); for (const a of [-3.6, 2.8]) part(x, y, u, a, 2.6, 1.7, 3, 3.3, 0xd3d8da); },
    /** A coach or, shorter, one of the white minibuses that fetch people to their hotels. */
    coach(x: number, y: number, u: P, long: number, c: number) { const small = long < 9; tyres(x, y, u, long, small ? 2.1 : 2.5); part(x, y, u, 0, long, small ? 2.1 : 2.5, 0.4, small ? 1.2 : 1.6, c); part(x, y, u, small ? -0.4 : 0, long * (small ? 0.86 : 0.98), small ? 2 : 2.45, small ? 1.2 : 1.6, small ? 2 : 2.8, 0x26323d); part(x, y, u, small ? -0.4 : 0, long * (small ? 0.84 : 0.99), small ? 2.05 : 2.5, small ? 2 : 2.8, small ? 2.45 : 3.4, c, small ? c : 0xf4f4f0); if (!small) for (const a of [-3, 2.4]) part(x, y, u, a, 2.2, 1.5, 3.4, 3.7, 0xc9ced1); },
    /** A tug with a train of baggage carts, some loaded. */
    train(x: number, y: number, u: P, carts: number, seed: number) {
      part(x, y, u, 0, 2.6, 1.5, 0.2, 1, 0xf0b92c, 0xf6cf57); part(x, y, u, -0.5, 1.1, 1.3, 1, 1.9, 0x2c3a46, 0xf4f4f0);
      for (let k = 0; k < carts; k++) { const a = -3.4 - k * 3.3, v = hash(seed, k, 870); part(x, y, u, a, 2.6, 1.5, 0.3, 0.7, 0x5b6167, 0x8d979c); part(x, y, u, a, 0.2, 0.2, 0.3, 0.6, 0x39424c); if (v < 0.6) part(x, y, u, a, 2.2, 1.35, 0.7, 1.2 + v, pick([0x2f5f9e, 0x7a4a34, 0x39434f, 0x9a2f2c, 0x4a6a4a], v * 7 % 1), pick([0x3a6cab, 0x8a5a42, 0x4b5560, 0xb23a34], v * 5 % 1)); else part(x, y, u, a, 2.6, 1.5, 1.7, 1.85, 0x2f6fae, 0x3f86c4); }
    },
    /** Stairs on a truck. */
    stairs(x: number, y: number, u: P) { part(x, y, u, -1, 6, 2, 0.3, 1, 0xe9ebea); part(x, y, u, -3.4, 1.4, 1.9, 1, 2.1, 0x2c3a46, 0xf4f4f0); for (let k = 0; k < 9; k++) part(x, y, u, -2.2 + k * 0.62, 0.7, 1.6, 0.8 + k * 0.2, 1.1 + k * 0.29, 0xb9c1c5, k & 1 ? 0xd9dcdb : 0xc3cacd); part(x, y, u, 3.8, 1.6, 1.9, 3.1, 3.5, 0xc9ced1, 0xe3e6e6); part(x, y, u, 3.8, 1.6, 1.9, 5.2, 5.4, 0xf4f4f0); for (const e of [-0.8, 0.8]) box(x + u[0] * 3.8 - u[1] * e, y + u[1] * 3.8 + u[0] * e, u, 1.5, 0.1, heightAt(x, y) + 3.5, heightAt(x, y) + 4.4, { wc: 0xe9ebea, rc: 0xf4f4f0 }); },
    /** A conveyor for bags, its belt up at the hold. */
    loader(x: number, y: number, u: P) { part(x, y, u, 0, 3.4, 1.7, 0.3, 0.9, 0xf0b92c, 0xf6cf57); for (let k = 0; k < 7; k++) part(x, y, u, -2.6 + k * 0.95, 1.05, 0.9, 0.7 + k * 0.22, 1 + k * 0.22, 0x39424c, 0x23282e); },
    /** Catering: a box raised on a scissor lift. */
    catering(x: number, y: number, u: P, up: boolean) { tyres(x, y, u, 8, 2.4); part(x, y, u, 3.2, 1.8, 2.4, 0.5, 2.6, 0xf4f4f0, 0xf4f4f0); part(x, y, u, 3.75, 0.8, 2.2, 1.5, 2.4, 0x2c3a46); part(x, y, u, -0.8, 6, 2.2, 0.5, 0.9, 0x5b6167); if (up) for (const a of [-2.6, 1]) part(x, y, u, a, 0.3, 1.8, 0.9, 2.6, 0x8d979c); part(x, y, u, -0.8, 6, 2.5, up ? 2.6 : 1, up ? 5 : 3.4, 0xf6f6f3, 0xf6f6f3); part(x, y, u, -0.8, 6.05, 2.55, up ? 3.6 : 2, up ? 4 : 2.4, 0x2f8f5a); },
    /** A hydrant dispenser or a tanker. */
    fuel(x: number, y: number, u: P) { tyres(x, y, u, 7.6, 2.4); part(x, y, u, 3, 1.8, 2.3, 0.5, 2.3, 0xf4f4f0); part(x, y, u, 3.55, 0.8, 2.2, 1.4, 2.1, 0x2c3a46); const b = heightAt(x, y); add({ k: "limb", from: [x - u[0] * 3.4, y - u[1] * 3.4, b + 1.6], to: [x + u[0] * 1.6, y + u[1] * 1.6, b + 1.6], r0: 1.05, r1: 1.05, c: 0xe3e6e6, dark: true }); part(x, y, u, -0.9, 5, 0.2, 2.5, 2.75, 0xc8372d); },
    /** A pushback tractor, flat and yellow. */
    tractor(x: number, y: number, u: P) { part(x, y, u, 0, 5.6, 2.8, 0.2, 1.2, 0xf0b92c, 0xf0b92c); part(x, y, u, 1.2, 1.4, 2, 1.2, 2.2, 0x2c3a46, 0xf4f4f0); part(x, y, u, -4.4, 3.4, 0.2, 0.5, 0.7, 0xc8372d); },
    /** Closed containers on a pallet dolly. */
    container(x: number, y: number, u: P, c: number) { part(x, y, u, 0, 3.2, 1.8, 0.2, 0.5, 0x5b6167, 0x8d979c); part(x, y, u, 0, 2.6, 1.6, 0.5, 2, 0xc3cacd, c); },
    lorry(x: number, y: number, u: P, long: number, c: number) { tyres(x, y, u, long + 3, 2.4); part(x, y, u, long / 2 + 1, 2, 2.4, 0.5, 2.9, c); part(x, y, u, long / 2 + 1.55, 1, 2.3, 1.6, 2.6, 0x2c3a46); part(x, y, u, -0.8, long, 2.5, 0.9, 3.9, 0xf4f4f0, 0xf6f6f3); },
  };
}
