// What the old houses of DokumaPark share: white plastered walls with dark windows set in them, low tiled hipped roofs.
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import type { Stage } from "../kundu/resort.ts";

/** Windows of one storey: `sill` above the ground floor, `h` high, `w` wide, one every `step` metres. */
export interface Glazing { sill: number; h: number; w: number; step: number; pane?: number; frame?: number }

/** Windows along every wall of a counter-clockwise outline that the reader sees; `skip` leaves out what another wing covers. */
export function windows(s: Stage, p: P[], z: number, g: Glazing, skip?: (x: number, y: number) => boolean) {
  const { sill, h, w, step, pane = 0x34434f, frame = 0xf7f4ec } = g;
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length], l = Math.hypot(bx - ax, by - ay), u: P = [(bx - ax) / l, (by - ay) / l];
    if (u[0] < 0.2 || l < step * 0.8) continue;
    const n = Math.max(1, Math.round((l - 0.8) / step));
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) / n) * l, x = ax + u[0] * t + u[1] * 0.08, y = ay + u[1] * t - u[0] * 0.08;
      if (skip?.(x, y)) continue;
      const lit = hash(Math.round(x * 4), Math.round(y * 4), Math.round(sill * 9)) < 0.3 ? 0xd9a35c : undefined;
      s.box(x, y, u, w + 0.3, 0.1, z + sill - 0.15, z + sill + h + 0.15, s.plain(frame, frame, { airy: true }));
      s.box(x + u[1] * 0.08, y - u[0] * 0.08, u, w, 0.1, z + sill, z + sill + h, s.plain(pane, pane, { airy: true, neon: lit }));
      s.box(x + u[1] * 0.14, y - u[0] * 0.14, u, 0.1, 0.1, z + sill, z + sill + h, s.plain(frame, frame, { airy: true }));
    }
  }
}
