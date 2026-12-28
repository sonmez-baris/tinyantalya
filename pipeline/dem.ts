// The height of the ground from the raw elevation tiles (Terrarium, zoom 14: about 7.6 m to a pixel here).
import { readdir } from "node:fs/promises";
import sharp from "sharp";
import { type P, unproject } from "./geo.ts";

const N = 2 ** 14 * 256;
const pixel = (x: number, y: number): P => { const [lon, lat] = unproject(x, y); return [((lon + 180) / 360) * N - 0.5, ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * N - 0.5]; };

/** Metres above the sea anywhere inside the outline given. */
export async function elevation(over: P[]): Promise<(x: number, y: number) => number> {
  const at = over.map(p => pixel(...p)), [x0, y0, x1, y1] = [Math.min(...at.map(p => p[0])), Math.min(...at.map(p => p[1])), Math.max(...at.map(p => p[0])), Math.max(...at.map(p => p[1]))].map((v, i) => Math.floor(v + (i < 2 ? -1 : 2)) >> 8);
  const tiles = new Map<number, Buffer>();
  await Promise.all((await readdir("data/raw")).filter(f => f.startsWith("dem_")).map(async f => {
    const [, , x, y] = f.split(/[_.]/).map(Number);
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) tiles.set(x * 65536 + y, await sharp(`data/raw/${f}`).removeAlpha().raw().toBuffer());
  }));
  const raw = (X: number, Y: number) => {
    const d = tiles.get((X >> 8) * 65536 + (Y >> 8)), i = 3 * ((X & 255) + 256 * (Y & 255));
    return d ? Math.max(0, d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768) : 0;
  };
  return (x, y) => {
    const [X, Y] = pixel(x, y), ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix, fy = Y - iy;
    return (raw(ix, iy) * (1 - fx) + raw(ix + 1, iy) * fx) * (1 - fy) + (raw(ix, iy + 1) * (1 - fx) + raw(ix + 1, iy + 1) * fx) * fy;
  };
}
