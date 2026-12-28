// Which way the rivers run. Every spot of the plan knows the nearest point of a stream's course; from that follow how far
// downstream it lies and how far to the side, and that is all the viewer needs to make the water move.
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { clamp, smooth, walk } from "./grid.ts";

/** `line` runs downstream, `half` is how far to its sides the water may reach, `speed` in metres a second. */
export interface Course { line: P[]; half: number; speed: number }
/** `near`: for every metre of the plan the number of the nearest point, from 1. `points`: x, y, dx, dy, metres downstream, speed, how much of the current shows, how white it runs. */
export interface Currents { near: Int32Array; points: Float32Array }
const FIELDS = 8, STEP = 2, CALM = 14;   // CALM: metres over which a current dies away

/** `still`: every metre of the plan that lies in a pool, where nothing runs. `leads`: does the water come from, or go on to, anywhere at this end of a course? `white`: how much it foams there, 0 to 1. */
export function currents(courses: Course[], still: Uint8Array, leads: (x: number, y: number) => boolean, white: (x: number, y: number) => number): Currents {
  const near = new Int32Array(new SharedArrayBuffer(TW * TH * 4)), best = new Float32Array(TW * TH).fill(1e9), points: number[] = [];
  const pooled = (x: number, y: number) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix >= 0 && iy >= 0 && ix < TW && iy < TH && still[iy * TW + ix] === 1; };
  const meets = (c: Course, [x, y]: P) => courses.some(o => o !== c && o.line.some((q, i) => i > 0 && fromSegment(x, y, o.line[i - 1], q) < o.half + c.half));
  for (const course of courses) {
    const { line, half, speed } = course;
    const raw: P[] = [];
    walk(line, STEP, 0, (x, y) => raw.push([x, y]));
    const mean = (i: number): P => { const r = Math.min(4, i, raw.length - 1 - i); let x = 0, y = 0; for (let k = -r; k <= r; k++) { x += raw[i + k][0]; y += raw[i + k][1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; };
    const l = raw.map((_, i) => mean(i));
    const calm = l.map(([x, y], i): number => (pooled(x, y) || ((i === 0 || i === l.length - 1) && !leads(x, y) && !meets(course, [x, y])) ? 0 : CALM));
    for (let i = 1; i < l.length; i++) calm[i] = Math.min(calm[i], calm[i - 1] + STEP);
    for (let i = l.length - 2; i >= 0; i--) calm[i] = Math.min(calm[i], calm[i + 1] + STEP);
    l.forEach(([x, y], i) => {
      if (l.length < 2 || x < GX - half || x > GX + TW + half || y < GY - half || y > GY + TH + half) return;
      const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = points.length / FIELDS + 1;
      points.push(x, y, (b[0] - a[0]) / d, (b[1] - a[1]) / d, i * STEP, speed, smooth(0, CALM, calm[i]), white(x, y));
      for (let iy = Math.max(0, Math.ceil(y - half - GY)); iy <= Math.min(TH - 1, y + half - GY); iy++) for (let ix = Math.max(0, Math.ceil(x - half - GX)); ix <= Math.min(TW - 1, x + half - GX); ix++) {
        const q = (GX + ix - x) ** 2 + (GY + iy - y) ** 2, k = iy * TW + ix;
        if (q <= half * half && q < best[k]) { best[k] = q; near[k] = n; }
      }
    });
  }
  for (let k = 0; k < near.length; k++) if (still[k]) near[k] = 0;
  const shared = new Float32Array(new SharedArrayBuffer(Math.max(4, points.length * 4)));
  shared.set(points);
  return { near, points: shared };
}

const fromSegment = (x: number, y: number, [ax, ay]: P, [bx, by]: P) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };

/** Where a spot lies in its stream, for the last call that returned true. */
export const flow = { down: 0, side: 0, speed: 0, force: 0, white: 0 };
export function downstream({ near, points }: Currents, x: number, y: number): boolean {
  const n = near[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)];
  if (!n || points[(n - 1) * FIELDS + 6] < 0.02) return false;
  const i = (n - 1) * FIELDS, ex = x - points[i], ey = y - points[i + 1], dx = points[i + 2], dy = points[i + 3];
  flow.down = points[i + 4] + ex * dx + ey * dy; flow.side = ey * dx - ex * dy; flow.speed = points[i + 5]; flow.force = points[i + 6]; flow.white = points[i + 7];
  return true;
}
