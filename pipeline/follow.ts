// Coordinates along a road: `s` metres from where it starts, `d` metres to the left of it.
import type { P } from "./geo.ts";
import { clamp } from "./grid.ts";

/** A point of the road's middle and the way it runs there; one for every metre. */
export interface Step { x: number; y: number; dx: number; dy: number }

export interface Follower {
  /** How long it is. */
  long: number;
  at(s: number, d: number): P;
  /** Which way it runs at `s`. */
  way(s: number): P;
  /** Within `far` metres of it. */
  sd(x: number, y: number): P | undefined;
}
/** `far`: how many metres from it a point may lie and still be given coordinates along it. */
export function follow(steps: Step[], far = 40): Follower {
  const last = steps.length - 1, cells = new Map<string, number[]>(), key = (x: number, y: number) => `${Math.floor(x / far)},${Math.floor(y / far)}`;
  steps.forEach((f, i) => { if (i % 3 === 0) { const k = key(f.x, f.y); cells.set(k, [...(cells.get(k) ?? []), i]); } });
  return {
    long: last,
    at(s: number, d: number): P {
      const v = clamp(s, 0, last - 0.001), i = v | 0, t = v - i, a = steps[i], b = steps[i + 1], dx = a.dx + (b.dx - a.dx) * t, dy = a.dy + (b.dy - a.dy) * t, over = s - v;
      return [a.x + (b.x - a.x) * t - dy * d + dx * over, a.y + (b.y - a.y) * t + dx * d + dy * over];
    },
    sd(x: number, y: number): P | undefined {
      let best = far * far, k = -1;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of cells.get(key(x + i * far, y + j * far)) ?? []) { const d = (steps[c].x - x) ** 2 + (steps[c].y - y) ** 2; if (d < best) { best = d; k = c; } }
      if (k < 0) return;
      const f = steps[k];
      return [k + (x - f.x) * f.dx + (y - f.y) * f.dy, -(x - f.x) * f.dy + (y - f.y) * f.dx];
    },
    way(s: number): P { const f = steps[clamp(Math.round(s), 0, last)]; return [f.dx, f.dy]; },
  };
}
/** A table's column `k` at `s`, straight between its rows. */
export function along(t: number[][], s: number, k: number): number {
  let i = 1; while (i < t.length - 1 && t[i][0] < s) i++;
  const [a, b] = [t[i - 1], t[i]];
  return a[k] + (b[k] - a[k]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
}

/** A point for every metre of a line. */
const even = (p: P[]): P[] => { const o: P[] = [p[0]]; let left = 1; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t <= l; t++) o.push([a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]); left = t - l; } return o; };
/** A line measured by hand: a step for every metre. */
export function steps(line: P[]): Step[] {
  const axis = even(line);
  return axis.map((q, i) => { const a = axis[Math.max(0, i - 6)], b = axis[Math.min(axis.length - 1, i + 6)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: q[0], y: q[1], dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }; });
}
/** The middle between a road's two sides, one of which runs back, smoothed: a step for every metre. */
export function between(there: P[], back: P[]): Step[] {
  const other = even(back).reverse();
  let from = 0;
  const middle = even(there).map((q): P => {
    let best = 1e9, k = 0;
    for (let i = Math.max(0, from - 400); i < Math.min(other.length, from + 400); i++) { const d = (other[i][0] - q[0]) ** 2 + (other[i][1] - q[1]) ** 2; if (d < best) { best = d; k = i; } }
    from = k;
    return [(q[0] + other[k][0]) / 2, (q[1] + other[k][1]) / 2];
  });
  const soften = (p: P[]) => p.map((_, i): P => { const k = Math.min(18, i, p.length - 1 - i); let x = 0, y = 0; for (let j = i - k; j <= i + k; j++) { x += p[j][0]; y += p[j][1]; } return [x / (2 * k + 1), y / (2 * k + 1)]; });
  return steps(soften(soften(middle)));
}
/** A street beside a road on its real line: [s, d] of its middle in `rows`. What lies outside of them stays as the map has it. */
export function parallel(p: P[], rows: P[], { at, sd }: Pick<Follower, "at" | "sd">, within: number): P[] {
  const [s0, s1] = [rows[0][0], rows.at(-1)![0]], on = p.map(q => sd(...q)), up = (on.at(-1)?.[0] ?? 1e5) > (on[0]?.[0] ?? 1e5), mine: P[] = [];
  for (let s = s0; s < s1; s += 5) mine.push(at(s, along(rows, s, 1))); mine.push(at(s1, along(rows, s1, 1)));
  const inner = on.map(q => !!q && q[0] > s0 - 2 && q[0] < s1 + 2 && Math.abs(q[1]) < within), first = inner.indexOf(true), end = inner.lastIndexOf(true);
  return [...p.slice(0, Math.max(0, first)), ...(up ? mine : mine.reverse()), ...p.slice(end + 1)];
}
/** A line with its corners cut. */
export function rounded(p: P[], times: number): P[] {
  for (let k = 0; k < times; k++) p = [p[0], ...p.slice(0, -1).flatMap((a, i): P[] => { const b = p[i + 1]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), p.at(-1)!];
  return p;
}
