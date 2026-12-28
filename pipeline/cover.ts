// What grows where: ESA WorldCover's 10 m land cover, brought to the terrain grid.
import sharp from "sharp";
import { BBOX, GX, GY, TH, TW, unproject } from "./geo.ts";
import { clamp, noise } from "./grid.ts";

export const COVER_STEP = 1 / 12000;   // degrees per cell
/** Its codes. */
export const Cover = { TREES: 10, SHRUBS: 20, GRASS: 30, CROPS: 40, BUILT: 50, BARE: 60 } as const;

/** For every metre: the kind of ground, its edges roughened so that the cells don't show, and how much of it is under trees (0 to 255). */
export async function landCover() {
  const { data, info } = await sharp("data/raw/landcover.png").greyscale().raw().toBuffer({ resolveWithObject: true });
  const at = (i: number, j: number) => data[clamp(j, 0, info.height - 1) * info.width + clamp(i, 0, info.width - 1)];
  const code = new Uint8Array(TW * TH), trees = new Uint8Array(TW * TH);
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const wx = GX + x, wy = GY + y, [lon, lat] = unproject(wx, wy), u = (lon - BBOX.w) / COVER_STEP - 0.5, v = (BBOX.n - lat) / COVER_STEP - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = y * TW + x;
    const t = (m: number, n: number) => (at(i + m, j + n) === Cover.TREES ? 255 : 0);
    trees[k] = (t(0, 0) * (1 - a) + t(1, 0) * a) * (1 - b) + (t(0, 1) * (1 - a) + t(1, 1) * a) * b;
    code[k] = at(Math.round(u + (noise(wx / 7, wy / 7, 131) - 0.5) * 1.5), Math.round(v + (noise(wx / 7, wy / 7, 132) - 0.5) * 1.5));
  }
  return { code, trees };
}
