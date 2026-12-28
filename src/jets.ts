// The fighters (hardstand.ts): what they look like, put together from pieces (pieces.ts), and what they can do. Metres, x towards the nose, y to the
// left wing, z up from the wings. The F-16 and the F-35A are measured off their three-view drawings, 15.06 by 9.96 and 15.7 by 10.7 m. Of the Kaan no such
// drawing is published: it follows the maker's figures for the second prototype, 20.3 by 13.4 m, photographs, and a plan with that wing.
import { BLUE, WHITE } from "./chooser.ts";
import { type Handling, limit } from "./craft.ts";
import { type JetId, JETS } from "./hardstand.ts";
import { between, DARK, deeper, drum, fin, GREY, hull, lamp, made, METAL, rod, slab, type V } from "./pieces.ts";
import type { Plane } from "./planes.ts";

type P = [number, number];
const SMOKED = 0x39424a, GILT = 0x75633f, AMBER = 0xe0a03a;   // canopies, and the windows of sensors
/** The colours of one: all over, underneath and on what moves, and the marks on fins and wing tips. */
interface Paint { main: number; deep: number; mark: number }

/** Something hanging on a wing. */
const missile = (x: number, y: number, z: number) => { drum(x + 1.5, x - 1.4, y, z, 0.11, 0.11, 0xf2f0ea, 0xd8453d); slab([[x - 0.9, y - 0.34], [x - 1.4, y - 0.34], [x - 1.4, y + 0.34], [x - 0.9, y + 0.34]], z - 0.03, z + 0.03, GREY); };
const nozzle = (x: number, y: number, long: number, r0: number, r1: number) => { drum(x, x - long, y, 0, r0, r1, METAL, DARK); lamp([x - long - 0.05, y, 0], 0xffb45a, r1 * 0.6); };
/** On both sides, `y` counted outwards from the middle. */
const wings = (plan: P[], z0: number, z1: number, c: number) => { for (const s of [-1, 1]) slab(plan.map(([x, y]): P => [x, y * s]), z0, z1, c); };
/** A pair of fins from their outline seen from the side; at a height z they stand `y` and `out` times z from the middle. */
function fins(side: P[], thick: number, y: number, out: number, c: number) {
  for (const s of [-1, 1]) { const at = (t: number) => side.map(([x, z]): V => [x, (y + out * z + t) * s, z]); between(at(-thick), at(thick), () => c); }
}
/** What is left of a wing or a fin beyond a share `k` of it. Its outline: the front edge outwards, then back along the rear one. */
const tip = ([a, b, c, d]: P[], k: number): P[] => { const on = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; return [on(a, b), b, c, on(d, c)]; };
/** One cross-section, how far along it is and its left half from the top down to the belly; the right half is its mirror image. */
type Ring = [number, ...P[]];
/** An angular body from section to section. `side`: the colour of a face, counted from the top down, -1 on top; the last is the belly. */
function shell(rings: Ring[], side: (piece: number, face: number) => number, nose: number) {
  const all = rings.map(([x, ...half]) => [...half.map(([y, z]): V => [x, y, z]), ...half.toReversed().map(([y, z]): V => [x, -y, z])]), n = rings[0].length - 1;
  for (let i = 0; i < all.length - 1; i++) between(all[i], all[i + 1], f => side(i, f < n ? f : 2 * n - 2 - f), i ? DARK : nose);
}
/** What stands out of a body on either side, such as an intake: two sections with as many corners, the front one open. */
function cheeks([x0, ...a]: Ring, [x1, ...b]: Ring, side: (face: number) => number) {
  for (const s of [-1, 1]) between(a.map(([y, z]): V => [x0, y * s, z]), b.map(([y, z]): V => [x1, y * s, z]), side, DARK);
}

/** Two engines, wings without a step between them and the body, fins leaning outwards, and its missiles inside. */
function kaan({ main, deep, mark }: Paint) {
  const skin = (_i: number, f: number) => (f >= 2 ? deep : main);
  shell([[10.3, [0.03, -0.08], [0.05, -0.1], [0.06, -0.13], [0.03, -0.17]], [9.3, [0.13, 0.1], [0.24, 0.02], [0.32, -0.12], [0.15, -0.33]], [8.1, [0.22, 0.32], [0.43, 0.15], [0.58, -0.12], [0.27, -0.5]], [5.8, [0.34, 0.6], [0.62, 0.36], [0.88, -0.04], [0.45, -0.84]], [3, [0.42, 0.95], [0.82, 0.6], [1.05, 0], [0.6, -0.97]], [0, [0.7, 0.88], [1.05, 0.66], [1.25, 0], [0.8, -1.02]]], (i, f) => (i > 1 ? skin(i, f) : deeper(main, 0.7)), deep);
  cheeks([3.5, [0.86, 0.44], [1.95, 0.04], [1.5, -0.95], [0.7, -0.95]], [0, [0.86, 0.7], [2.5, 0.03], [1.75, -1.02], [0.62, -1.02]], f => (f ? deep : main));
  shell([[0, [0.7, 0.88], [1.4, 0.62], [2.5, 0.03], [1.75, -1.02]], [-5, [0.9, 0.72], [1.5, 0.52], [2.35, 0.02], [1.6, -0.88]], [-8.2, [0.85, 0.52], [1.45, 0.4], [1.95, 0], [1.4, -0.6]]], skin, DARK);
  hull([[7.1, 0.1, 0.2, 0.5], [6.1, 0.44, 0.3, 1.2], [5.1, 0.52, 0.4, 1.5], [3.9, 0.45, 0.5, 1.4]], () => SMOKED, SMOKED); hull([[3.95, 0.46, 0.5, 1.41], [1.2, 0.42, 0.5, 1.06], [-2, 0.3, 0.5, 0.88]], () => main, main);
  slab([[7.75, 0.12], [7.35, 0.2], [7.35, -0.2], [7.75, -0.12]], 0.3, 0.52, AMBER);
  wings([[3.4, 1.9], [0.96, 2.5], [-1, 2.5], [-1, 1.8]], -0.06, 0.06, main);
  const wing: P[] = [[0.96, 2.5], [-2.8, 6.7], [-4.5, 6.7], [-5.19, 2.5]], tail: P[] = [[-4.7, 0.4], [-7.1, 3.1], [-8.8, 3.1], [-8.4, 0.4]];
  wings([...wing, [-5.3, 1.8], [0, 1.8]], -0.1, 0.06, main); wings([[-3.6, 2.7], [-3.75, 5.4], [-4.7, 5.4], [-5.15, 2.7]], -0.11, 0.075, deep); wings(tip(wing, 0.72), -0.12, 0.085, mark);
  wings([[-6.4, 1.7], [-7.5, 4.2], [-8.6, 4.2], [-9.3, 1.7]], -0.07, 0.04, main);
  fins(tail, 0.07, 1.25, 0.44, main); fins(tip(tail, 0.45), 0.09, 1.25, 0.44, mark);
  slab([[-8, 0.35], [-9.1, 0.12], [-9.1, -0.12], [-8, -0.35]], -0.2, 0.25, deep);
  for (const s of [-1, 1]) nozzle(-8, 0.74 * s, 1.35, 0.6, 0.44);
  lamp([-3.6, 6.75, 0.08], 0xff4a3a, 0.16); lamp([-3.6, -6.75, 0.08], 0x3dff7c, 0.16);
}
/** One engine with its intake under the chin, a bubble canopy, one fin, and missiles on the wing tips. */
function f16({ main, deep, mark }: Paint) {
  rod([8.5, 0, -0.04], [7.5, 0, -0.04], 0.04, METAL);
  hull([[7.63, 0.06, -0.12, 0.03], [6.6, 0.4, -0.2, 0.27], [5.3, 0.6, -0.28, 0.58], [3.4, 0.7, -0.32, 0.75], [1.2, 0.85, -0.62, 0.92], [-2.4, 0.95, -0.82, 0.84], [-5.7, 0.8, -0.7, 0.72]], (i, f) => (i < 2 ? deeper(main, 0.7) : f >= 7 ? deep : main), deep);
  between([[-0.7, -0.24], [0.7, -0.24], [0.66, -0.62], [0.36, -0.88], [-0.36, -0.88], [-0.66, -0.62]].map(([y, z]): V => [3.35, y, z]), [[-0.85, -0.1], [0.85, -0.1], [0.8, -0.66], [0.45, -0.92], [-0.45, -0.92], [-0.8, -0.66]].map(([y, z]): V => [-2.6, y, z]), () => deep, DARK);
  hull([[5.1, 0.12, 0.3, 0.62], [4.3, 0.42, 0.3, 1.1], [3.2, 0.5, 0.35, 1.3], [2.1, 0.45, 0.4, 1.17]], () => GILT, GILT); hull([[2.15, 0.46, 0.4, 1.18], [0.6, 0.32, 0.5, 0.98]], () => main, main);
  wings([[4.72, 0.66], [2.35, 1.13], [0.61, 1.5], [-2.4, 1.5], [-2.4, 0.4], [4.72, 0.3]], -0.12, 0.08, main);
  for (const s of [-1, 1]) between([[2.2, 1.08], [0.61, 1.5], [-2.4, 1.5], [-2.4, 0.5], [2.2, 0.5]].map(([x, y]): V => [x, y * s, 0.06]), [[1.6, 0.72], [0.4, 0.9], [-2.4, 0.95], [-2.4, 0.5], [1.6, 0.5]].map(([x, y]): V => [x, y * s, 0.52]), () => main);
  wings([[-2.4, 1.15], [-6.8, 1.15], [-6.8, 0.6], [-2.4, 0.6]], -0.18, 0.16, main);
  const wing: P[] = [[0.61, 1.5], [-2.09, 4.77], [-3.31, 4.77], [-3.31, 1.5]], tail: P[] = [[-3.9, 1.3], [-6.28, 3.45], [-7.44, 3.45], [-6.42, 1.3]];
  wings([...wing, [-3.31, 1.2], [0.2, 1.2]], -0.07, 0.05, main); wings([[-2.4, 1.6], [-2.85, 3.8], [-3.31, 3.8], [-3.31, 1.6]], -0.08, 0.065, deep); wings(tip(wing, 0.72), -0.09, 0.075, mark);
  wings([[-4.4, 1.15], [-5.9, 2.95], [-6.93, 2.95], [-6.93, 1.15]], -0.06, 0.04, main);
  fin([[-1.74, 0.7], [-3.97, 1.39], [-6.42, 1.35], [-6.55, 0.6]], 0.13, main); fin(tail, 0.07, main); fin(tip(tail, 0.35), 0.09, mark);
  fins([[-2.9, -0.5], [-3.4, -1.23], [-4.45, -1.1], [-4.45, -0.5]], 0.04, 0.38, -0.4, deep);
  nozzle(-5.7, 0, 1.4, 0.62, 0.42);
  for (const s of [-1, 1]) { missile(-1.75, 4.95 * s, 0); missile(-1.5, 3.1 * s, -0.4); }
  lamp([-3.35, 4.77, 0.05], 0xff4a3a, 0.14); lamp([-3.35, -4.77, 0.05], 0x3dff7c, 0.14);
}
/** One big engine in a thick body with sharp edges, intakes at its cheeks, fins leaning outwards, and its missiles inside. */
function f35({ main, deep, mark }: Paint) {
  const skin = (_i: number, f: number) => (f >= 2 ? deep : main);
  shell([[7.98, [0.03, -0.1], [0.05, -0.12], [0.06, -0.15], [0.03, -0.2]], [7.15, [0.14, 0.12], [0.3, 0.04], [0.4, -0.13], [0.2, -0.46]], [6.1, [0.22, 0.42], [0.46, 0.24], [0.58, -0.1], [0.32, -0.68]], [4, [0.36, 0.82], [0.64, 0.5], [0.84, -0.05], [0.5, -0.94]], [0.6, [0.5, 0.98], [0.9, 0.74], [1.25, 0], [0.75, -1.06]]], (i, f) => (i > 1 ? skin(i, f) : deeper(main, 0.8)), deep);
  cheeks([3.6, [0.82, 0.36], [1.42, 0.3], [1.6, -0.14], [1.25, -0.85], [0.78, -0.85]], [0.6, [0.7, 0.8], [1.35, 0.6], [1.78, 0], [1.25, -1.08], [0.6, -1.08]], f => (f > 1 ? deep : main));
  shell([[0.6, [0.5, 0.98], [1.35, 0.6], [1.78, 0], [1.25, -1.08]], [-3.5, [0.5, 0.86], [1.25, 0.5], [1.72, 0], [1.1, -1.18]], [-5.4, [0.42, 0.64], [0.85, 0.42], [1.3, 0], [0.66, -0.68]]], skin, DARK);
  hull([[6, 0.1, 0.1, 0.42], [5.2, 0.4, 0.2, 0.98], [4.4, 0.48, 0.3, 1.22], [3.3, 0.42, 0.4, 1.14]], () => GILT, GILT); hull([[3.35, 0.43, 0.4, 1.15], [1, 0.36, 0.5, 1.04]], () => main, main);
  between([[6.3, 0.14, -0.6], [6.3, -0.14, -0.6], [5.7, -0.2, -0.7], [5.7, 0.2, -0.7]], [[6.1, 0.07, -0.86], [6.1, -0.07, -0.86], [5.8, -0.1, -0.92], [5.8, 0.1, -0.92]], () => AMBER);
  wings([[1.2, 1.6], [0, 2.33], [-1, 2.33], [-1, 1.6]], -0.14, 0.08, main);
  const wing: P[] = [[0, 2.33], [-2.02, 5.36], [-3.64, 5.36], [-4.45, 1.7]], tail: P[] = [[-3.45, 0.2], [-5.28, 2.47], [-6.96, 2.47], [-5.94, 0.2]];
  wings([...wing, [0, 1.6]], -0.1, 0.05, main); wings([[-2.95, 1.9], [-2.95, 4.2], [-3.85, 4.2], [-4.38, 1.9]], -0.11, 0.065, deep); wings(tip(wing, 0.72), -0.12, 0.075, mark);
  wings([[-3.4, 0.9], [-3.4, 1.72], [-5.6, 1.65], [-6.6, 0.95]], -0.2, 0.25, main);
  wings([[-4.92, 1.6], [-6.16, 3.65], [-7.05, 3.65], [-7.72, 1], [-5.6, 0.72]], -0.07, 0.04, main);
  fins(tail, 0.07, 1.26, 0.4, main); fins(tip(tail, 0.45), 0.09, 1.26, 0.4, mark);
  nozzle(-5.2, 0, 1, 0.68, 0.46);
  lamp([-2.9, 5.41, 0.06], 0xff4a3a, 0.15); lamp([-2.9, -5.41, 0.06], 0x3dff7c, 0.15);
}

/** `least` and `most` metres a second, the latter in proportion to what they are said to do in earnest (Mach 1.8, 2 and 1.6); `round`: radians a second it comes round at best, which is at `corner` metres a second;
 * `push`: metres a second gained per second; `hull`: how much it takes; `hides`: how many times as long it takes to lock on to it. */
interface Kind { build: (paint: Paint) => void; cruise: number; least: number; most: number; round: number; corner: number; push: number; hull: number; hides: number }
const KINDS: Record<JetId, Kind> = {
  kaan: { build: kaan, cruise: 88, least: 52, most: 140, round: 1.34, corner: 82, push: 26, hull: 124, hides: 1 },
  f16: { build: f16, cruise: 90, least: 48, most: 155, round: 1.5, corner: 80, push: 28, hull: 90, hides: 1 },
  f35: { build: f35, cruise: 84, least: 52, most: 124, round: 1.3, corner: 78, push: 24, hull: 98, hides: 1.8 },
};
const SIZE = 1.45;   // times as large as in earnest, to be seen over the houses
const LEAN = 1.2;    // radians
/** In its own colour one wears blue marks, for the side it is on. */
export const jet = (id: JetId, main: number): Plane => ({ size: SIZE, ...made(() => KINDS[id].build({ main, deep: deeper(main), mark: main === JETS[id].own ? BLUE : WHITE })) });
export const cornerOf = (id: JetId) => KINDS[id].corner;
export const hullOf = (id: JetId) => KINDS[id].hull;
export const hidesOf = (id: JetId) => KINDS[id].hides;
/** `skill`: 1 as good as it gets. Hard turns cost speed, and too fast it comes round no better than too slow. */
export function handling(id: JetId, skill = 1): Handling {
  const { cruise, least, most, round, corner, push } = KINDS[id];
  return {
    cruise, climb: 62, bank: LEAN,
    pace: (speed, throttle, bank, dt) => limit(speed + ((throttle > 0 ? push * (1 - (speed / most) ** 3) : throttle < 0 ? -34 : limit(cruise - speed, -9, 9)) - 13 * (bank / LEAN) ** 2 * (speed / cruise)) * dt, least, most),
    turn: (bank, speed) => ((round * skill * Math.sin(bank)) / Math.sin(LEAN)) / (1 + ((speed - corner) / 62) ** 2),
  };
}
