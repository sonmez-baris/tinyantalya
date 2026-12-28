// Grounds drawn wholly by hand, each part in a file of its own (kundu/, expo/, tekelioglu/): what they have in common.
import type { Kit } from "./build.ts";
import type { Hand } from "./dumlupinar.ts";
import { G, GH, GW, GX, GY, type P } from "./geo.ts";
import { clamp, fillPoly, inside } from "./grid.ts";
import { drawGround, drawShapes, drawTrees, here, type Resort, type Stage, stage } from "./kundu/resort.ts";
import { C } from "./shapes.ts";
import type { Seen } from "./soil.ts";

/** `trees`: the crowns satellites saw, [x, y, r]; `picture`: the ground as they saw it, its red for lawns, unless the parts paint all of theirs. */
export function estate(parts: Resort[], trees: () => number[][], picture?: () => Seen) {
  const own = parts.filter(r => here(r.zone));
  return {
    any: own.length > 0,
    /** Inside these grounds everything is drawn by hand. */
    holds: (x: number, y: number) => own.some(r => inside(r.zone, x, y)),
    /** What the grounds are before they are laid out. */
    plots(paint: Kit["paint"]) { for (const r of own) paint(r.zone, C.GARDEN); },
    /** Drives, terraces, pools and courts. */
    ground(paint: Kit["paint"], ter: Float32Array, heightAt: Kit["heightAt"], outline: (id: number) => P[]) { for (const r of own) drawGround(r, paint, ter, heightAt, outline); },
    /** Lawns where satellites see something green, pale paving elsewhere. After the yards are laid out. */
    soil(cls: Uint8Array) {
      if (!own.length || !picture) return;
      const { x0, y1, w, rgb } = picture(), h = rgb.length / 3 / w;
      for (const r of own) fillPoly({ x0: GX, y0: GY, res: G, w: GW, h: GH }, r.zone, (iy, a, b) => { const v = clamp(y1 - GY - (iy + 0.5) / G - 0.5, 0, h - 1.01), j = v | 0, t = v - j; for (let ix = a, i = iy * GW + a; ix <= b; ix++, i++) if (cls[i] === C.GARDEN) { const u = clamp(GX + (ix + 0.5) / G - x0 - 0.5, 0, w - 1.01), k = u | 0, s = u - k, o = (j * w + k) * 3; cls[i] = (rgb[o] * (1 - s) + rgb[o + 3] * s) * (1 - t) + (rgb[o + w * 3] * (1 - s) + rgb[o + w * 3 + 3] * s) * t > 120 ? C.LAWN : C.KORDON; } });
    },
    /** The piers, once the sea is there. */
    piers(paint: Kit["paint"]) { for (const r of own) for (const { p } of r.piers ?? []) paint(p, C.WOOD); },
    shapes(kit: Hand, outline: (id: number) => P[], more?: (s: Stage) => void) { if (!own.length && !more) return; const s = stage(kit, outline); for (const r of own) drawShapes(r, s); for (const r of own) drawTrees(r, s, trees()); more?.(s); },
  };
}
