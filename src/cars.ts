// The cars one races over the map (race.ts), put together from pieces (pieces.ts) in the driver's colour. Metres: x towards the front, y to the
// left, z up from the road.
import type { CarId } from "./garage.ts";
import { between, DARK, deeper, fin, GLASS, LAMP, made, METAL, slab, STOP, type V } from "./pieces.ts";

const TRIM = 0x23282c, LIGHT = 0xfff6da, GLOW = 0xe8322a;

/** A car's lines, seen from the side: how long, wide and high it is; how high the bonnet and the windows begin; where along it the glass begins and
 * the roof does, and where each ends; how high the wheels are, and where they stand. */
interface Lines { long: number; wide: number; high: number; bonnet: number; belt: number; boot: number; glass: [number, number]; roof: [number, number]; wheel: number; axles: [number, number]; clad: boolean; strip: boolean }
const LINES: Record<CarId, Lines> = {
  t10x: { long: 4.6, wide: 1.89, high: 1.68, bonnet: 0.98, belt: 1.08, boot: 1.12, glass: [1.02, -2.12], roof: [0.2, -1.85], wheel: 0.37, axles: [1.45, -1.44], clad: true, strip: true },
  t10f: { long: 4.83, wide: 1.89, high: 1.5, bonnet: 0.86, belt: 0.96, boot: 1.06, glass: [1.08, -2.05], roof: [0.12, -0.95], wheel: 0.36, axles: [1.5, -1.39], clad: false, strip: true },
  clio: { long: 4.05, wide: 1.8, high: 1.44, bonnet: 0.86, belt: 0.95, boot: 1.02, glass: [0.98, -1.86], roof: [0.2, -1.5], wheel: 0.32, axles: [1.25, -1.33], clad: false, strip: false },
  egea: { long: 4.54, wide: 1.79, high: 1.49, bonnet: 0.88, belt: 0.97, boot: 1.06, glass: [1, -1.62], roof: [0.15, -0.98], wheel: 0.32, axles: [1.36, -1.28], clad: false, strip: false },
};

function wheel(x: number, y: number, r: number) {
  const ring = (at: number, q: number) => Array.from({ length: 8 }, (_, i): V => [x + q * Math.cos(((i + 0.5) * Math.PI) / 4), at, r + q * Math.sin(((i + 0.5) * Math.PI) / 4)]), s = Math.sign(y);
  between(ring(y - s * 0.22, r), ring(y, r), () => DARK); between(ring(y, r * 0.62), ring(y + s * 0.02, r * 0.5), () => METAL);
}

function car({ long, wide, high, bonnet, belt, boot, glass, roof, wheel: r, axles, clad, strip }: Lines, main: number) {
  const f = long / 2, w = wide / 2, deep = deeper(main);
  // the sills, then the body: full in the middle, drawn in at both ends
  fin([[f - 0.12, 0.2], [f - 0.05, 0.42], [-f + 0.05, 0.42], [-f + 0.14, 0.22]], w - 0.08, clad ? TRIM : deep);
  fin([[f, 0.4], [f - 0.03, bonnet - 0.18], [f - 0.3, bonnet - 0.04], [glass[0] + 0.05, belt], [glass[1], boot], [-f + 0.06, boot - 0.04], [-f, 0.72], [-f + 0.04, 0.4]], w - 0.13, main);
  fin([[f - 0.34, 0.4], [f - 0.4, bonnet - 0.12], [glass[0] + 0.05, belt - 0.03], [glass[1], boot - 0.04], [-f + 0.3, boot - 0.12], [-f + 0.26, 0.4]], w, main);
  if (clad) for (const x of axles) for (const s of [-1, 1]) fin([[x - r - 0.13, 0.3], [x - r * 0.75, r * 2 + 0.1], [x + r * 0.75, r * 2 + 0.1], [x + r + 0.13, 0.3]], 0.02, TRIM, s * w);
  // the glass, narrower at the top, and the roof on it
  const ring = ([a, b]: [number, number], half: number, z0: number, z1: number): V[] => [[a, -half, z0], [a, half, z0], [b, half, z1], [b, -half, z1]];
  between(ring(glass, w - 0.12, belt - 0.03, boot - 0.04), ring(roof, w - 0.32, high - 0.05, high - 0.05), () => GLASS);
  between(ring([roof[0] + 0.06, roof[1] - 0.08], w - 0.3, high - 0.07, high - 0.07), ring([roof[0] - 0.05, roof[1] + 0.05], w - 0.36, high, high), () => main);
  for (const s of [-1, 1]) {   // the pillar between the doors, and the mirrors
    const m = (roof[0] + roof[1]) / 2 + 0.1;
    between([[m - 0.05, s * (w - 0.1), belt], [m + 0.05, s * (w - 0.1), belt], [m + 0.05, s * (w - 0.3), high - 0.06], [m - 0.05, s * (w - 0.3), high - 0.06]], [[m - 0.05, s * (w - 0.14), belt], [m + 0.05, s * (w - 0.14), belt], [m + 0.05, s * (w - 0.34), high - 0.06], [m - 0.05, s * (w - 0.34), high - 0.06]], () => TRIM);
    slab([[glass[0] - 0.12, s * (w - 0.05)], [glass[0] - 0.32, s * (w - 0.05)], [glass[0] - 0.32, s * (w + 0.14)], [glass[0] - 0.12, s * (w + 0.14)]], belt + 0.01, belt + 0.17, main);
    for (const x of axles) wheel(x, s * (w + 0.01), r);
  }
  // lights: one strip from side to side, or a pair; the number plate between them
  const bar = (x: number, y0: number, y1: number, z: number, tall: number, c: number, kind: number) => between([[x, y0, z], [x, y1, z], [x, y1, z + tall], [x, y0, z + tall]], [[x - Math.sign(x) * 0.3, y0, z], [x - Math.sign(x) * 0.3, y1, z], [x - Math.sign(x) * 0.3, y1, z + tall], [x - Math.sign(x) * 0.3, y0, z + tall]], () => c, c, kind);
  for (const s of [-1, 1]) { bar(f + 0.02, s * (w - 0.5), s * (w - 0.15), bonnet - 0.3, 0.16, LIGHT, LAMP); bar(-f - 0.02, s * (w - 0.5), s * (w - 0.15), boot - 0.34, 0.2, GLOW, STOP); }
  if (strip) { bar(f + 0.01, -w + 0.4, w - 0.4, bonnet - 0.24, 0.05, LIGHT, LAMP); bar(-f - 0.01, -w + 0.4, w - 0.4, boot - 0.27, 0.07, GLOW, STOP); }
  else bar(f + 0.02, -0.5, 0.5, 0.45, 0.2, TRIM, 0);
  bar(-f - 0.03, -0.26, 0.26, 0.52, 0.12, 0xf1f1ec, 0);
}

export type Car = ReturnType<typeof build>;
export const build = (id: CarId, main: number) => ({ long: LINES[id].long, wide: LINES[id].wide, ...made(() => car(LINES[id], main)) });
