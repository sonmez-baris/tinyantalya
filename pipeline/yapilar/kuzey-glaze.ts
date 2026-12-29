// Window ribbons for Kepez's big buildings: dark panes side by side along every wall one sees, a few of them lit at night.
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import type { Stage } from "../kundu/resort.ts";
import { Roof, Wall } from "../shapes.ts";

/**
 * Ribbons along every side of an outline that faces the reader, a pane to each `bay` metres. `z`: the foot of the lowest ribbon above the
 * ground the map draws at `g`; `tall`: how high a pane is; `tones`: the glass, the first for most panes.
 */
export function glaze(s: Stage, g: number, p: P[], z: number, storeys: number, rise: number, tall: number, tones: [number, number, number] = [0x2f4154, 0x3c5266, 0x466075], bay = 2.4) {
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (u[0] <= 0.05 || l < 1.2) continue;
    const n = Math.max(1, Math.round((l - 0.5) / bay)), w = (l - 0.5) / n;
    for (let k = 0; k < n; k++) {
      const t = 0.25 + w * (k + 0.5), x = a[0] + u[0] * t + u[1] * 0.07, y = a[1] + u[1] * t - u[0] * 0.07;
      for (let f = 0; f < storeys; f++) {
        const lit = hash(Math.round(x * 3 + y * 5), f, 1302), c = lit < 0.3 ? tones[1] : lit < 0.75 ? tones[0] : tones[2];
        s.box(x, y, u, w - 0.1, 0.14, g + z + f * rise, g + z + f * rise + tall, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: c, rc: c, airy: true, neon: lit > 0.82 ? 0xffd48a : lit > 0.62 ? 0xe0ac62 : undefined });
      }
    }
  }
}
