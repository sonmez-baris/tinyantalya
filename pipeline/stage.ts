// What the painter needs of a scene: its grids, and which shapes reach which tile.
import { CM, COL0, COL1, COLS, O, OH, OW, ROW0, ROW1, ROWS, SPAN_X, SPAN_Y, TILE, toPx } from "./geo.ts";
import { type Grids, TALL } from "./paint.ts";
import type { buildScene } from "./scene.ts";
import { Roof, type Shape } from "./shapes.ts";

export function gridsOf(scene: Awaited<ReturnType<typeof buildScene>>): Grids {
  const cw = Math.ceil(SPAN_X / TALL), ch = Math.ceil(SPAN_Y / TALL), peak = new Float32Array(cw * ch), tall = new Float32Array(new SharedArrayBuffer(cw * ch * 4));
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { const i = Math.floor(y / O / TALL) * cw + Math.floor(x / O / TALL), v = scene.cast[y * OW + x] / CM; if (v > peak[i]) peak[i] = v; }
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (peak[(y + j) * cw + x + i] > tall[y * cw + x] && x + i >= 0 && x + i < cw && y + j >= 0 && y + j < ch) tall[y * cw + x] = peak[(y + j) * cw + x + i];
  return { rim: scene.rim, cls: scene.cls, ter: scene.ter, coastD: scene.coastD, cast: scene.cast, tall, high: scene.ter.reduce((a, b) => Math.max(a, b), 0) + 2, falls: scene.shapes.filter(s => s.k === "fall"), flow: scene.flow };
}

/** For every tile of the map the numbers of the shapes that may show on it. */
export function reaching(shapes: Shape[]): number[][] {
  const orders = Array.from({ length: COLS * ROWS }, () => [] as number[]);
  shapes.forEach((s, k) => {
    let x0: number, x1: number, y0: number, y1: number, lo: number, hi: number;
    if (s.k === "prism") {
      const xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]), m = 1.5;
      [x0, x1, y0, y1, lo, hi] = [Math.min(...xs) - m, Math.max(...xs) + m, Math.min(...ys) - m, Math.max(...ys) + m, s.b, s.t + 1 + (s.roof === Roof.PYRAMID || s.roof === Roof.VAULT || s.roof === Roof.TENT ? 28 : s.slope ? 14 : 0)];
    } else if (s.k === "limb") {
      const r = Math.max(s.r0, s.r1), span = (i: number) => [Math.min(s.from[i], s.to[i]) - r, Math.max(s.from[i], s.to[i]) + r];
      [[x0, x1], [y0, y1], [lo, hi]] = [span(0), span(1), span(2)];
    } else if (s.k === "flag") {
      [x0, x1, y0, y1, lo, hi] = [s.x, s.x + s.g * 1.6, s.y - s.g, s.y + 1, s.t - s.g, s.t + 1];
    } else {
      const r = s.k === "lathe" ? Math.max(...s.prof.map(p => p[1])) : s.k === "lamp" ? (s.h > 15 ? 44 : s.h > 8 ? 27 : 12) : s.k === "fall" ? Math.max(s.w + 20, s.out + 10) : s.r + 1;
      [x0, x1, y0, y1] = [s.x - r, s.x + r, s.y - r, s.y + r];
      [lo, hi] = s.k === "lathe" ? [s.prof[0][0], s.prof.at(-1)![0]] : s.k === "fall" ? [s.low ?? 0, s.t + 2] : [s.b - 2, s.b + s.h + 2];
    }
    const [a, b] = toPx(x0, y1, hi), [c, d] = toPx(x1, y0, lo);
    for (let ty = Math.max(ROW0, Math.floor((b - 4) / TILE)); ty <= Math.min(ROW1 - 1, Math.floor((d + 4) / TILE)); ty++)
      for (let tx = Math.max(COL0, Math.floor((a - 4) / TILE)); tx <= Math.min(COL1 - 1, Math.floor((c + 4) / TILE)); tx++) orders[ty * COLS + tx].push(k);
  });
  return orders;
}
