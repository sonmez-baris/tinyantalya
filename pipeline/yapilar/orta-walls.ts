// The walls of a plan that the camera sees, for hanging windows, bands and signs on them.
import type { P } from "../geo.ts";
import { unit } from "../kundu/resort.ts";

/** An edge of an outline: how long, which way it runs; `q`: a point `t` metres along it, `out` metres off the wall. */
export interface Face { l: number; d: P; q(t: number, out: number): P }
/** The wall from `a` to `b` of a counter-clockwise outline. */
export function face(a: P, b: P): Face {
  const d = unit(a, b);
  return { d, l: Math.hypot(b[0] - a[0], b[1] - a[1]), q: (t, out) => [a[0] + d[0] * t + d[1] * out, a[1] + d[1] * t - d[0] * out] };
}
/** The walls of a counter-clockwise outline that run to the right and are at least `min` long: those the camera sees. */
export const seen = (p: P[], min = 2.4) => p.map((a, i): [P, P] => [a, p[(i + 1) % p.length]]).filter(([a, b]) => b[0] - a[0] > 0.4 && Math.hypot(b[0] - a[0], b[1] - a[1]) > min).map(([a, b]) => face(a, b));
