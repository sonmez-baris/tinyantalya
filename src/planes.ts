// The planes one flies over the map (flight.ts), put together from pieces (pieces.ts): white, and the pilot's colour (hangar.ts).
// Metres, from a point near the wing: x towards the nose, y to the left wing, z up. What turns, turns round the x axis.
import type { PlaneId } from "./hangar.ts";
import { between, BLADE, DARK, DISC, deeper, drum, fin, GLASS, GREY, hull, lamp, made, METAL, piece, rod, slab, type V, WHITE } from "./pieces.ts";

/** The hub, two blades and the disc they blur into, `r` long. */
function propeller(x: number, r: number) {
  drum(x, x + 0.55, 0, 0, 0.24, 0.02, METAL);
  for (const s of [-1, 1]) between([[x + 0.2, -0.13, 0.15 * s], [x + 0.2, 0.13, 0.15 * s], [x + 0.2, 0.16, r * s], [x + 0.2, -0.16, r * s]], [[x + 0.3, -0.13, 0.15 * s], [x + 0.3, 0.13, 0.15 * s], [x + 0.3, 0.16, r * s], [x + 0.3, -0.16, r * s]], () => DARK, DARK, BLADE);
  piece([{ p: Array.from({ length: 12 }, (_, i): V => [x + 0.25, r * Math.cos((i * Math.PI) / 6), r * Math.sin((i * Math.PI) / 6)]), c: METAL }], DISC);
}
/** The lamps every plane carries: red on the left wing, green on the right one, white behind. */
function lamps([x, y, z]: V, tail: V, r = 0.2) { lamp([x, y, z], 0xff4a3a, r); lamp([x, -y, z], 0x3dff7c, r); lamp(tail, 0xffffff, r); }

/** A high-winged one on two floats. */
function seaplane(main: number, deep: number) {
  hull([[4.2, 0.5, -0.45, 0.4], [3.7, 0.76, -0.74, 0.68], [2.2, 0.82, -0.86, 0.86], [1.5, 0.82, -0.88, 1.55], [0.9, 0.82, -0.88, 1.8], [-1.5, 0.76, -0.8, 1.72], [-3, 0.44, -0.3, 1.02], [-5.1, 0.13, 0.24, 0.72]], (i, f) => {
    const side = f === 1 || f === 5, window = side && i >= 3 && i <= 4, screen = i === 2 && f >= 1 && f <= 5;
    return i < 2 ? (f >= 7 ? deep : main) : window || screen ? GLASS : f === 0 || f === 6 ? main : f >= 7 ? deep : WHITE;
  }, DARK);
  // the wing, its tips in colour, and its struts
  slab([[1.6, -5.6], [1.6, 5.6], [-0.35, 5.6], [-0.35, -5.6]], 1.78, 2.02, WHITE);
  for (const s of [-1, 1]) {
    slab([[1.6, 5.6 * s], [1.35, 7.1 * s], [0.9, 7.4 * s], [-0.05, 7.4 * s], [-0.35, 7 * s], [-0.35, 5.6 * s]], 1.78, 2.02, main);
    rod([0.9, 0.8 * s, -0.3], [0.95, 3.9 * s, 1.8], 0.09, WHITE);
    slab([[-4, 0], [-4.3, 2.5 * s], [-5.2, 2.5 * s], [-5.3, 0]], 0.62, 0.76, WHITE);
    // a float and what carries it
    const y = 1.55 * s, float = [[4.3, 0.12, -1.75, -1.55], [3.4, 0.42, -2.25, -1.5], [0.2, 0.46, -2.5, -1.5], [-3.6, 0.2, -1.85, -1.55]].map(([x, w, lo, hi]): V[] => [[x, y - w, hi], [x, y + w, hi], [x, y + w, (lo + hi) / 2], [x, y, lo], [x, y - w, (lo + hi) / 2]]);
    for (let i = 0; i < 3; i++) between(float[i], float[i + 1], f => (f === 0 ? WHITE : main), main);
    for (const x of [2, -1]) rod([x, 0.6 * s, -0.7], [x, y, -1.55], 0.09, METAL);
  }
  rod([2, -1.5, -1.6], [2, 1.5, -1.6], 0.07, METAL); rod([-1, -1.5, -1.6], [-1, 1.5, -1.6], 0.07, METAL);
  fin([[-3.5, 0.95], [-4.5, 2.6], [-5.35, 2.6], [-5.3, 0.4]], 0.09, main);
  lamps([0.6, 7.45, 1.95], [-5.4, 0, 2.5]);
  propeller(4.2, 1.4);
}

/** Two wings one over the other, two open seats, wheels. */
function biplane(main: number, deep: number) {
  hull([[2.6, 0.62, -0.62, 0.62], [2.1, 0.7, -0.74, 0.72], [0.4, 0.68, -0.8, 0.74], [-1.9, 0.56, -0.66, 0.76], [-4.6, 0.12, 0.02, 0.5]], (i, f) => (i === 0 ? METAL : f >= 7 ? deep : f === 0 || f === 6 ? WHITE : main), DARK);
  for (const x of [0.1, -1.35]) { slab([[x + 0.5, 0.36], [x + 0.5, -0.36], [x - 0.42, -0.36], [x - 0.42, 0.36]], 0.7, 0.82, DARK); between([[x + 0.62, -0.32, 0.76], [x + 0.62, 0.32, 0.76], [x + 0.55, 0.32, 0.76], [x + 0.55, -0.32, 0.76]], [[x + 0.42, -0.26, 1.14], [x + 0.42, 0.26, 1.14], [x + 0.36, 0.26, 1.14], [x + 0.36, -0.26, 1.14]], () => GLASS); }
  for (const [x, z, b] of [[1.75, 1.66, 4.9], [1.05, -0.62, 4.6]]) {   // the upper wing stands a little ahead of the lower one
    slab([[x, -2.9], [x, 2.9], [x - 1.5, 2.9], [x - 1.5, -2.9]], z, z + 0.16, main);
    for (const s of [-1, 1]) { slab([[x, 2.9 * s], [x, 3.7 * s], [x - 1.5, 3.7 * s], [x - 1.5, 2.9 * s]], z, z + 0.16, WHITE); slab([[x, 3.7 * s], [x, (b - 0.5) * s], [x - 0.4, b * s], [x - 1.2, b * s], [x - 1.5, (b - 0.5) * s], [x - 1.5, 3.7 * s]], z, z + 0.16, main); }
  }
  for (const s of [-1, 1]) {
    for (const x of [1.4, 0.4]) { rod([x - 0.7, 3.3 * s, -0.5], [x, 3.4 * s, 1.68], 0.07, DARK); rod([x - 0.2, 0.5 * s, 0.6], [x, 0.7 * s, 1.68], 0.06, DARK); }
    slab([[-3.7, 0], [-3.95, 1.6 * s], [-4.7, 1.6 * s], [-4.8, 0]], 0.3, 0.42, main);
    rod([1.5, 0.4 * s, -0.7], [1.6, 0.95 * s, -1.5], 0.07, DARK);
    between(Array.from({ length: 8 }, (_, i): V => [1.6 + 0.42 * Math.cos((i * Math.PI) / 4), 0.88 * s, -1.55 + 0.42 * Math.sin((i * Math.PI) / 4)]), Array.from({ length: 8 }, (_, i): V => [1.6 + 0.42 * Math.cos((i * Math.PI) / 4), 1.08 * s, -1.55 + 0.42 * Math.sin((i * Math.PI) / 4)]), () => DARK);
  }
  fin([[-3.6, 0.4], [-4.1, 1.5], [-4.75, 1.6], [-5.1, 1.1], [-5, 0.05]], 0.07, WHITE);
  lamps([1, 4.95, 1.74], [-5.1, 0, 1.2], 0.15);
  propeller(2.6, 1.35);
}

/** A small display jet: a needle with swept wings and two engines behind. */
function jet(main: number, deep: number) {
  hull([[7.6, 0.05, -0.1, 0.02], [5.8, 0.42, -0.42, 0.4], [3.8, 0.62, -0.6, 0.62], [1, 0.78, -0.7, 0.86], [-3.6, 0.92, -0.7, 0.86], [-6.8, 0.8, -0.5, 0.6]], (i, f) => (i === 0 ? DARK : f >= 7 ? GREY : f === 0 || f === 6 ? WHITE : main), DARK);
  between([[5, -0.2, 0.42], [5, 0.2, 0.42], [1.2, 0.38, 0.8], [1.2, -0.38, 0.8]], [[4.2, -0.1, 0.9], [4.2, 0.1, 0.9], [2.4, 0.2, 1.22], [2.4, -0.2, 1.22]], () => GLASS);
  for (const s of [-1, 1]) {
    between([[2, 0.7 * s, -0.4], [2, 1.15 * s, -0.4], [2, 1.15 * s, 0.4], [2, 0.7 * s, 0.4]], [[-3, 0.7 * s, -0.4], [-3, 1 * s, -0.4], [-3, 1 * s, 0.4], [-3, 0.7 * s, 0.4]], () => deep, DARK);
    slab([[1.4, 0.9 * s], [-1.3, 3.2 * s], [-3.4, 3.2 * s], [-3.6, 0.9 * s]], -0.12, 0.04, main); slab([[-1.3, 3.2 * s], [-2.35, 4.1 * s], [-3.3, 4.1 * s], [-3.4, 3.2 * s]], -0.12, 0.04, WHITE);
    drum(-0.7, -4.1, 4.2 * s, -0.04, 0.06, 0.13, WHITE);
    slab([[-5, 0.7 * s], [-6.7, 2.5 * s], [-7.5, 2.5 * s], [-7.1, 0.7 * s]], -0.1, 0.02, main);
    drum(-6.7, -7.5, 0.4 * s, 0.02, 0.4, 0.32, DARK); lamp([-7.5, 0.4 * s, 0.02], 0xffb45a, 0.22);
  }
  fin([[-3.3, 0.7], [-5.5, 2.4], [-6.95, 2.4], [-6.9, 0.4]], 0.08, main); fin([[-5.5, 2.4], [-6.1, 2.9], [-7.05, 2.9], [-6.95, 2.4]], 0.08, WHITE);
  lamps([-2.6, 4.25, 0.1], [-7.1, 0, 2.7], 0.15);
}

/** What lands at the airport: two engines under swept wings, its tail in colour. */
function airliner(main: number, deep: number) {
  hull([[18, 0.5, -0.9, -0.1], [16.9, 1.3, -1.6, 0.8], [15.2, 1.8, -1.95, 1.5], [13.4, 1.95, -2, 2], [-7.5, 1.95, -2, 2], [-13, 1.45, -0.9, 2], [-19, 0.35, 0.7, 1.7]], (i, f) => (i === 1 && f >= 2 && f <= 4 ? GLASS : i === 5 ? (f >= 7 ? deep : main) : f >= 7 ? GREY : WHITE), WHITE);
  for (const s of [-1, 1]) {
    between([[12.6, 1.9 * s, -0.35], [-9, 1.9 * s, -0.35], [-9, 1.9 * s, 0.05], [12.6, 1.9 * s, 0.05]], [[12.6, 2.02 * s, -0.35], [-9, 2.02 * s, -0.35], [-9, 2.02 * s, 0.05], [12.6, 2.02 * s, 0.05]], () => GLASS);
    slab([[4.4, 1.5 * s], [-3.1, 16.4 * s], [-4.8, 16.4 * s], [-4.6, 6 * s], [-4.2, 1.5 * s]], -1.15, -0.75, GREY);
    between([[-3.1, 16.3 * s, -0.8], [-4.8, 16.3 * s, -0.8], [-5.6, 16.9 * s, 1.5], [-4.7, 16.9 * s, 1.5]], [[-3.1, 16.5 * s, -0.8], [-4.8, 16.5 * s, -0.8], [-5.6, 17.05 * s, 1.5], [-4.7, 17.05 * s, 1.5]], () => main);
    drum(5.4, 1.2, 5.6 * s, -2.05, 1.15, 0.95, main, DARK); drum(1.2, -0.2, 5.6 * s, -2.05, 0.7, 0.45, METAL);
    slab([[-14.6, 0.6 * s], [-17.8, 6.2 * s], [-19, 6.2 * s], [-18.4, 0.6 * s]], 1, 1.25, GREY);
  }
  fin([[-11.6, 1.7], [-17.3, 7.4], [-19.4, 7.4], [-18.4, 1.4]], 0.18, main);
  lamps([-3.4, 16.8, -0.4], [-19.4, 0, 1.3], 0.35);
}

/** How each is put together, and how much bigger than life it flies. */
const HOW: Record<PlaneId, { build: (main: number, deep: number) => void; size: number }> = {
  seaplane: { build: seaplane, size: 1.75 }, biplane: { build: biplane, size: 2.2 }, jet: { build: jet, size: 1.9 }, airliner: { build: airliner, size: 1 },
};

export type Plane = ReturnType<typeof plane>;
export const plane = (id: PlaneId, main: number) => ({ size: HOW[id].size, ...made(() => HOW[id].build(main, deeper(main))) });
