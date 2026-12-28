// Ground as satellites see it: pictures of a metre to the pixel whose red says lawn and trees, whose green dry ground, whose blue scrub.
import sharp from "sharp";
import { G, GH, GW, GX, GY, type P } from "./geo.ts";
import { clamp, fillPoly } from "./grid.ts";
import { picture } from "./measured.ts";
import { C } from "./shapes.ts";

/** Such a picture: its left and upper edge in local metres, how wide it is, and its pixels. */
export interface Seen { x0: number; y1: number; w: number; rgb: Buffer }
export const seen = async (name: string, x0: number, y1: number, w: number, here: boolean): Promise<Seen> => { const b = here && picture(name); return { x0, y1, w, rgb: b ? await sharp(b).removeAlpha().raw().toBuffer() : Buffer.alloc(0) }; };

const GREEN = new Set<number>([C.PLOT, C.FLAGS, C.CONCRETE, C.TERRACE, C.GARDEN, C.GRASS, C.LAWN, C.WOODS, C.GROVE, C.DUNE, C.MAQUIS, C.FIELD, C.SCREE]), YARD = new Set<number>([C.PLOT, C.FLAGS, C.CONCRETE, C.TERRACE, C.GARDEN]);
/** Lawns and bare ground as they are, round the houses and in the parks. After the yards are laid out. */
export function seenSoil(cls: Uint8Array, outline: P[], { x0, y1, w, rgb }: Seen, coastAt: (x: number, y: number) => number) {
  if (!rgb.length) return;
  const h = rgb.length / 3 / w;
  const see = (x: number, y: number, k: number) => {   // between four pixels' middles
    const u = clamp(x - x0 - 0.5, 0, w - 1.01), v = clamp(y1 - y - 0.5, 0, h - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, o = (j * w + i) * 3 + k;
    return (rgb[o] * (1 - a) + rgb[o + 3] * a) * (1 - b) + (rgb[o + w * 3] * (1 - a) + rgb[o + w * 3 + 3] * a) * b;
  };
  fillPoly({ x0: GX, y0: GY, res: G, w: GW, h: GH }, outline, (iy, a, b) => {
    const y = GY + (iy + 0.5) / G;
    for (let ix = a; ix <= b; ix++) {
      const i = iy * GW + ix, c = cls[i]; if (!GREEN.has(c)) continue;
      const x = GX + (ix + 0.5) / G;
      if (see(x, y, 0) > 120) cls[i] = C.LAWN; else if (YARD.has(c)) cls[i] = c === C.FLAGS || c === C.TERRACE ? c : C.CONCRETE;
      else if (c !== C.DUNE && coastAt(x, y) > 9) cls[i] = see(x, y, 1) > 120 ? C.DUNE : see(x, y, 2) > 120 ? C.GROVE : c === C.WOODS ? C.LAWN : c;
    }
  });
}
