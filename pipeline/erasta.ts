// The two malls side by side on Dumlupınar Bulvarı: Bauhaus, white halls under a red line, and Erasta, two halls round a street
// with a glazed drum, seven white funnels and green corners. In local metres off satellite images, their fronts from the street.
import { builder } from "./build.ts";
import { type Dum, type Hand, inKit, plain } from "./dumlupinar.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, hash, inside, offset, thick } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof, Tex, Wall } from "./shapes.ts";
import { wide as breadth } from "./signs.ts";

const HERE = GX < -4230 && GX + SPAN_X > -4540 && GY < 700 && GY + SPAN_Y > 300;
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
export const REPLACED_ERASTA = [432144706, 1301601826, 1301601825, 432144674, 432144676, 432144670, 432144673, 432144675, 432144677, 432144665];
/** The car parks of both, which are laid out below. */
export const ERASTA_LOTS = new Set([656230604, 656230605, 1301602302]);

// ---- Bauhaus
const HALL = ccw([[-4463.4, 646.6], [-4427.7, 638], [-4403.2, 620.7], [-4417.5, 560], [-4456.3, 536.4], [-4484.8, 542.7], [-4485.7, 552.5]]);
const WING = ccw([[-4403.2, 620.7], [-4360.2, 591.3], [-4399, 556], [-4417.5, 560]]);
const BACKS: [P[], number, number][] = [[[[-4474, 652], [-4463.6, 646], [-4485.8, 552.6], [-4495, 557]], 5, 0x9aa0a4], [[[-4461.6, 651.6], [-4428.6, 644.4], [-4427.8, 638.4], [-4463, 646.6]], 6, 0xb9bec1], [[[-4470, 666], [-4459, 664], [-4461, 652.4], [-4471.4, 653.4]], 9, 0xf1efe8]];
const VAULTS: P[] = [[-4453.1, 616.8], [-4421.9, 616.6], [-4457.6, 598], [-4426.3, 598.6], [-4462.9, 576.4], [-4430.8, 581.5], [-4468.5, 553], [-4435, 563.6]];
const COOLERS: P[] = [[-4452.7, 622.1], [-4458, 604.3], [-4463.4, 591.8], [-4470.5, 562.3], [-4455.4, 560.5], [-4433.9, 625.7], [-4419.6, 601.3], [-4425.9, 575.7], [-4429.5, 566.8], [-4413.4, 627.5], [-4391, 600.7], [-4394.6, 595.4], [-4385.7, 604.3], [-4378.6, 587.3], [-4368.8, 591.8], [-4396.4, 580.2], [-4400, 565]];
// ---- Erasta
const WEST = ccw([[-4424, 466.3], [-4379.3, 504.8], [-4354.8, 477.4], [-4386.4, 452.4], [-4388, 445.4], [-4401.3, 428.4]]);
const EAST = ccw([[-4332, 549.6], [-4354, 519.2], [-4346.2, 488.6], [-4339.2, 488.4], [-4323, 447.6], [-4346.2, 414.6], [-4374.2, 391], [-4352.6, 361.8], [-4300.7, 421.6], [-4287.3, 444], [-4297, 469], [-4308, 512], [-4318, 530]]);
const DOCK = ccw([[-4314, 509], [-4306, 511], [-4293.4, 470.7], [-4299.8, 468.6]]), CANOPY = ccw([[-4331, 388.6], [-4306, 420.8], [-4299.6, 417], [-4325, 384.2]]);
const PERGOLA = ccw([[-4365, 520.8], [-4353.4, 529.8], [-4349.8, 525.2], [-4354, 519.2], [-4346.2, 488.6], [-4353.6, 487]]);
const DRUM: P = [-4377.4, 422.6];
/** The funnels: middle, how wide, how high. */
const FUNNELS: [number, number, number, number][] = [[-4347.8, 481.6, 6.6, 11], [-4350.6, 464.4, 9.6, 12.6], [-4361.4, 446, 9.8, 13.4], [-4340.4, 446, 9.4, 12.2], [-4355.4, 425.4, 9.8, 13], [-4381, 440.6, 7.8, 11.6], [-4360.2, 413.6, 5.6, 10.6]];
const PALMS: P[] = [[-4396, 419], [-4391, 412.6], [-4386, 406.4], [-4381, 400.6], [-4402, 413], [-4397, 406.6], [-4392, 400], [-4387, 394], [-4368, 404], [-4364, 398], [-4430, 474], [-4437, 470], [-4378, 380], [-4372, 371], [-4366, 362]];
const RIBS = Array.from({ length: 48 }, (_, k) => k % 4 === 3 ? 0xc9bfac : 0xf1ebdf);
/** Parked cars: [from, to, how many of the places are taken]; they stand square to the row. */
const ROWS: [P, P, number][] = [
  [[-4442, 442], [-4415, 404], 0.85], [[-4434.4, 447], [-4407.6, 409.6], 0.8], [[-4428.4, 451.4], [-4405, 418.6], 0.75], [[-4408, 394.4], [-4379.4, 353.4], 0.8], [[-4400.6, 399], [-4373.4, 360], 0.8], [[-4394.6, 403.4], [-4381.6, 384.6], 0.7],
  [[-4497, 534], [-4473.4, 500.4], 0.8], [[-4489, 538], [-4466, 505.6], 0.8], [[-4481, 533.6], [-4461, 506], 0.7], [[-4452, 528], [-4438, 505], 0.6], [[-4444, 531], [-4431, 509.6], 0.6],
  [[-4412, 547], [-4392, 535], 0.6], [[-4395, 550], [-4350, 588], 0.75], [[-4388, 543], [-4346, 579], 0.7], [[-4282, 446], [-4299, 416], 0.6],
];

export function erastaGround(paint: (p: P[], c: number, only?: (o: number) => boolean) => void) {
  if (!HERE) return;
  const road = new Set<number>([C.ASPHALT, C.LINE]), off = (o: number) => !road.has(o), brown = (o: number) => o === C.PARKING;
  for (const p of [[[-4504, 538], [-4478, 498], [-4440, 498], [-4424, 520], [-4398, 534], [-4340, 582], [-4362, 594], [-4400, 556], [-4418, 558], [-4456, 534], [-4486, 540]], [[-4448, 446], [-4418, 402], [-4376, 346], [-4366, 356], [-4352, 361], [-4375, 391], [-4401, 427], [-4425, 464]], [[-4330, 552], [-4304, 560], [-4276, 446], [-4300, 408], [-4344, 356], [-4353, 361], [-4300, 422], [-4287, 444], [-4308, 512]]] as P[][]) paint(p, C.PARKING, off);
  // light paving under the funnels and in front of the doors, lawns beside the entrance
  paint([[-4424, 466], [-4380, 506], [-4362, 524], [-4352, 519], [-4345, 488], [-4338, 488], [-4322, 447], [-4346, 414], [-4375, 390], [-4401, 428]], C.PLAZA, off);
  paint([[-4486, 542], [-4456, 536], [-4417, 559], [-4400, 556], [-4404, 549], [-4424, 550], [-4454, 527], [-4488, 534]], C.BRICKS, off);
  for (const p of [[[-4436, 474], [-4446, 452], [-4441, 450], [-4426, 466]], [[-4414, 404], [-4405, 393], [-4400, 398], [-4409, 410]], [[-4372, 389], [-4362, 376], [-4358, 380], [-4366, 393]], [[-4380, 352], [-4372, 344], [-4358, 346], [-4352, 360], [-4366, 362]]] as P[][]) paint(p, C.LAWN, off);
  for (const [a, b] of ROWS) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = 0; t <= l; t += 2.7) { const x = a[0] + u[0] * t, y = a[1] + u[1] * t; for (const q of thick([[x + u[1] * 2.5, y - u[0] * 2.5], [x - u[1] * 2.5, y + u[0] * 2.5]], 0.18, false)) paint(q, C.LINE, brown); } }
}

/** One side of an outline: its ends, how long it is, which way it runs, its middle. */
interface Side { a: P; b: P; l: number; u: P; m: P }

export function erastaShapes(kit: Hand, dum: Dum) {
  if (!HERE) return;
  const { add, box, heightAt, person, car, clear, classAt } = kit, { prism, turn } = builder(kit), foot = (p: P[]) => Math.min(...p.map(q => heightAt(...q))), shown = (p: P) => inKit(...p) && dum.zone(...p);
  const sides = (p: P[]) => p.map((a, i): Side => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; });
  /** A strip along the outside of a wall. */
  const band = (e: Side, z0: number, z1: number, out: number, wc: number, rc = wc, o: object = {}) => box(e.m[0] + (e.u[1] * out) / 2, e.m[1] - (e.u[0] * out) / 2, e.u, e.l, out, z0, z1, plain(wc, rc, o));
  const board = ([x, y]: P, u: P, z: number, text: string, cell: number, ink: number, back: number, h: number) => { const l = breadth(text) * cell + cell * 2; box(x, y, u, l, 0.5, z, z + h, plain(back, back, { sign: { text, colours: [ink], cell, rise: (h * 0.72) / 5, left: cell, up: h * 0.14 }, bright: true })); };

  { // ---- Bauhaus: corrugated white, a red line along the edge of the roof, glass by the entrance
    const g = foot(HALL), T = g + 10.6, W = g + 8.8;
    prism(HALL, g - 1, T, { wall: Wall.FINS, wc: 0xe9ebea, rc: 0xdad6cc, roof: Roof.PLAIN, floor: 5.2 }); prism(WING, g - 1, W, { wall: Wall.FINS, wc: 0xeef0ee, rc: 0xded9ce, roof: Roof.PLAIN, floor: 4.6 });
    for (const e of sides(HALL)) { band(e, T, T + 0.9, -0.7, 0xc8372d, 0xd9483c); band(e, g + 4.4, g + 5, 0.35, 0xc8372d, 0xd9483c); } for (const e of sides(WING)) band(e, W, W + 0.7, -0.6, 0xf4f4f0, 0xffffff);
    for (const [p, h, rc] of BACKS) prism(ccw(p), g - 1, g + h, { wall: Wall.PLAIN, wc: 0xd3d8da, rc, roof: Roof.METAL });
    for (const [x, y] of VAULTS) box(x, y, [0.94, -0.33], 20.5, 3, T, T + 1.1, { wall: Wall.GLASS, wc: 0xc9d9dc, rc: 0xe6eff1, roof: Roof.VAULT, slope: 0.5, floor: 1.2 });
    for (const [k, [x, y]] of COOLERS.entries()) { const z = inside(HALL, x, y) ? T : W; box(x, y, [0.94, -0.33], 3.4, 2.4, z, z + 1.7, plain(0xc3cacd, 0xf4f4f0)); box(x + 2.8, y - 1, [0.94, -0.33], 3.6, 0.8, z, z + 0.9, plain(0xb9c1c5, 0xd3d8da)); if (k % 3 === 0) box(x + 0.4, y - 3, [0.33, 0.94], 4.4, 0.8, z, z + 0.9, plain(0xb9c1c5, 0xd3d8da)); }
    // the side of the doors: a wall of glass with a red portal, the name over it, a red pylon at the corner
    const faces = sides(HALL).filter(e => e.u[0] > 0.5 && e.l > 20 && e.m[1] < 570);
    for (const e of faces) { band(e, g + 0.6, g + 4.4, 0.4, 0x2f4454, 0x3b5264); for (let t = 3; t < e.l; t += 4) box(e.a[0] + e.u[0] * t + e.u[1] * 0.5, e.a[1] + e.u[1] * t - e.u[0] * 0.5, e.u, 0.24, 0.2, g, g + 4.4, plain(0xc8372d)); }
    { const u: P = [0.977, -0.215], x = -4470.4, y = 539.2; board([x, y], u, T + 0.9, "BAUHAUS", 0.92, 0xffffff, 0xc8372d, 4.6); for (const o of [-10, 0, 10]) box(x + u[0] * o, y + u[1] * o + 0.7, u, 0.3, 1, T, T + 4.6, plain(0x8d979c)); }
    { const u: P = [0.85, 0.53], x = -4437, y = 547.4; board([x, y], u, T + 0.9, "BAUHAUS", 0.8, 0xffffff, 0xc8372d, 4); }
    prism(ccw([[-4481, 541.6], [-4457, 536.2], [-4458.4, 529.6], [-4482.4, 534.8]]), g + 4.2, g + 5, plain(0xc8372d, 0xd9483c)); for (const [x, y] of [[-4481, 535.6], [-4470, 533.2], [-4459.4, 530.8]]) turn(x, y, [[g - 0.4, 0.28], [g + 4.2, 0.28]], 0xd3d8da);
    prism(ccw([[-4456, 536.6], [-4432, 551.4], [-4429.6, 544], [-4451, 530]]), g + 4.6, g + 5.3, plain(0xc8372d, 0xe9ebea)); for (const [x, y] of [[-4450.6, 531.6], [-4441, 538], [-4431, 545]]) turn(x, y, [[g - 0.4, 0.24], [g + 4.6, 0.24]], 0xc8372d);
    { const x = -4491, y = 541, b = heightAt(x, y); box(x, y, [0.977, -0.215], 3.2, 1.2, b, b + 17, plain(0xc8372d, 0xd9483c)); box(x + 0.4, y - 0.8, [0.977, -0.215], 1.7, 0.3, b + 5, b + 16, plain(0xffffff)); for (let k = 0; k < 7; k++) box(x + 0.4, y - 1, [0.977, -0.215], 1.1, 0.12, b + 5.5 + k * 1.48, b + 6.5 + k * 1.48, plain(0xc8372d)); }
    for (let k = 0; k < 8; k++) person(-4476 + k * 3.4, 530 + (k % 3) * 1.6 - k * 0.5, k + 51000);
  }
  { // ---- Erasta: white slabs of roof over a band of glass, green panels at the corners that face the road
    const g = foot(WEST), T = g + 10.4;
    for (const p of [WEST, EAST]) {
      prism(p, g - 1.4, g + 5, { wall: Wall.CURTAIN, wc: 0x5f7a88, rc: 0xe9e4d6, roof: Roof.PLAIN, floor: 5 }); prism(offset(p, 0.7), g + 4.8, g + 5.9, plain(0xf4f4f0, 0xf4f4f0)); prism(offset(p, -1.2), g + 5.9, T - 1.1, { wall: Wall.CURTAIN, wc: 0x6d8792, rc: 0xe9e4d6, roof: Roof.PLAIN, floor: 3.4 }); prism(offset(p, 1.4), T - 1.1, T, { wall: Wall.PLAIN, wc: 0xf8f8f4, rc: 0xdcd4c5, roof: Roof.PLAIN });
      for (const e of sides(offset(p, 1.1))) band(e, T, T + 0.5, -0.5, 0xffffff, 0xffffff);
      for (let k = 0; k < 170; k++) { const i = k % p.length, c = p[i], x = c[0] + (hash(k, 1451) - 0.5) * 80, y = c[1] + (hash(k, 1452) - 0.5) * 80; if (inside(offset(p, -4), x, y) && hash(k, 1453) < 0.75) box(x, y, p === WEST ? [0.76, 0.65] : [0.42, 0.9], 2.6 + hash(k, 1454) * 3, 2, T, T + 1 + hash(k, 1455), plain(0xc3cacd, k % 3 ? 0xf4f4f0 : 0xb0b8bc)); }
    }
    prism(DOCK, g - 1, g + 6, { wall: Wall.PLAIN, wc: 0xe3e6e6, rc: 0xf4f4f0, roof: Roof.METAL }); prism(CANOPY, g + 5.4, g + 5.8, plain(0xe9ebea, 0xf8f8f4)); for (const q of [CANOPY[0], CANOPY[1], CANOPY[2], CANOPY[3]]) turn(...q, [[heightAt(...q) - 0.4, 0.18], [g + 5.4, 0.18]], 0xb9c1c5);
    // corners in green with the mark, four rings, and the name
    for (const [p, s] of [[WEST, [-4412.6, 447.4]], [EAST, [-4363.4, 376.4]]] as [P[], P][]) {
      const e = sides(p).toSorted((a, b) => Math.hypot(a.m[0] - s[0], a.m[1] - s[1]) - Math.hypot(b.m[0] - s[0], b.m[1] - s[1]))[0], l = Math.min(e.l * 0.9, 30), z = g + 1; box(e.m[0] + e.u[1] * 1.9, e.m[1] - e.u[0] * 1.9, e.u, l, 0.8, z, T + 0.9, plain(0x3f9a4f, 0x57b066)); board([e.m[0] + e.u[1] * 2.5, e.m[1] - e.u[0] * 2.5], e.u, z + 5, "ERASTA", 0.66, 0xffffff, 0x3f9a4f, 3);
      for (const [k, c] of [0xf0b92c, 0xe0662c, 0xf4f4f0, 0x7a4fa8].entries()) { const o = (k - 1.5) * 3.4, x = e.m[0] + e.u[0] * o + e.u[1] * 2.44, y = e.m[1] + e.u[1] * o - e.u[0] * 2.44; for (let j = 0; j < 12; j++) { const a = j * 0.5236; box(x + e.u[0] * Math.cos(a) * 1.1, y + e.u[1] * Math.cos(a) * 1.1, e.u, 0.52, 0.16, z + 2.4 + Math.sin(a) * 1.1, z + 2.9 + Math.sin(a) * 1.1, plain(c, c, { bright: true })); } }
    }
    { const e = sides(EAST).filter(q => q.u[0] > 0.5 && q.l > 50)[0]; if (e) board([e.m[0] + e.u[1] * 1.9, e.m[1] - e.u[0] * 1.9], e.u, g + 6.4, "ERASTA", 0.8, 0xffffff, 0x3f9a4f, 3.4); }
    // the drum: two rings of glass under round slabs, sheet steel on top
    { const [x, y] = DRUM, b = heightAt(x, y); for (const [r0, r1, z0, z1, c] of [[10, 10, -0.4, 4.4, 0x5f7a88], [12.4, 12.6, 4.4, 5.3, 0xf6f6f2], [10.4, 10.6, 5.3, 9.6, 0x6d8792], [13.4, 13.6, 9.6, 10.5, 0xf6f6f2]]) turn(x, y, [[b + z0, r0], [b + z1, r1]], c); add({ k: "lathe", x, y, prof: [[b + 10.5, 12.9], [b + 11.6, 8], [b + 12.4, 2.4], [b + 12.9, 0.2]], tex: Tex.PLAIN, c: 0xc3cacd, seed: 5, gores: [0xc3cacd, 0xb4bcc0, 0xc9d0d2] }); for (let k = 0; k < 16; k++) { const a = k * 0.3927; turn(x + Math.cos(a) * 10.4, y + Math.sin(a) * 10.4, [[b, 0.18], [b + 9.6, 0.18]], 0xf4f4f0); } }
    // funnels of white cloth on steel stems
    for (const [x, y, r, h] of FUNNELS) { const b = heightAt(x, y); turn(x, y, [[b - 0.3, 0.5], [b + h - 5, 0.55], [b + h - 3, r * 0.3], [b + h - 1.2, r * 0.72], [b + h - 0.3, r]], 0xdfe3e2); add({ k: "lathe", x, y, prof: [[b + h - 0.3, r], [b + h, r * 0.96], [b + h + 0.15, 0.4]], tex: Tex.PLAIN, c: 0xffffff, seed: Math.round(x), gores: RIBS }); turn(x, y, [[b + h + 0.1, r * 0.16], [b + h + 0.7, r * 0.1]], 0x9a9184); }
    for (const e of sides(PERGOLA)) band(e, g + 9, g + 9.5, -0.5, 0xf4f4f0, 0xffffff); for (let k = 0; k < 60; k++) for (const u of [[0.24, -0.97], [0.97, 0.24]] as P[]) { const x = -4367 + (k % 6) * 3.6, y = 488 + Math.floor(k / 6) * 4.4; if (inside(offset(PERGOLA, -0.6), x, y)) box(x, y, u, 4.2, 0.28, g + 9.1, g + 9.4, plain(0xf4f4f0, 0xffffff, { airy: true })); }
    for (const [i, [x, y]] of PALMS.entries()) if (clear(x, y, 0.6)) add({ k: "palm", x, y, b: heightAt(x, y), h: 7.4 + hash(i, 1456) * 2.4, r: 2.7, seed: i });
    { const x = -4392, y = 396, b = heightAt(x, y); if (shown([x, y])) { box(x, y, [0.62, -0.78], 3.4, 1, b, b + 13, plain(0xf4f4f0, 0xffffff)); for (const [k, c] of [0x3f9a4f, 0xf0c33c, 0xe0662c, 0x2d3238, 0xc8372d, 0x2461a8].entries()) box(x + 0.5, y - 0.6, [0.62, -0.78], 2.9, 0.3, b + 11.2 - k * 1.7, b + 12.4 - k * 1.7, plain(c)); } }
    for (let k = 0; k < 26; k++) { const [x, y, r] = FUNNELS[k % FUNNELS.length], a = hash(k, 1457) * 6.28, px = x + Math.cos(a) * r * (1 + hash(k, 1458) * 0.4), py = y + Math.sin(a) * r; if (clear(px, py, 0.6)) person(px, py, k + 51100); }
  }
  // lamps between the rows of cars and in the street under the funnels
  for (const [a, b] of ROWS) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 24)); for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n + 2.9, y = a[1] + ((b[1] - a[1]) * k) / n + 1.6; if (shown([x, y]) && clear(x, y, 0.6) && classAt(x, y) !== C.ASPHALT) add({ k: "lamp", x, y, b: heightAt(x, y), h: 8, warm: true }); } }
  for (const [x, y] of [[-4356, 474], [-4350, 452], [-4366, 434], [-4346, 432], [-4372, 446], [-4388, 416], [-4366, 400], [-4358, 500], [-4470, 534], [-4440, 536], [-4412, 552]]) if (inKit(x, y) && clear(x, y, 0.5)) add({ k: "lamp", x, y, b: heightAt(x, y), h: 4, warm: true });
  for (const [i, [a, b, taken]] of ROWS.entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = 1.35, k = 0; t < l - 0.8; t += 2.7, k++) { const x = a[0] + u[0] * t, y = a[1] + u[1] * t; if (hash(k, i, 1459) < taken && shown([x, y]) && clear(x, y, 1.4) && classAt(x, y) !== C.LAWN) car(x, y, k & 1 ? [-u[1], u[0]] : [u[1], -u[0]], k + i * 100, hash(k, i, 1460) < 0.42 ? pick([0xf4f4f2, 0xe4e6e7], hash(k, 1461)) : undefined); } }
}
