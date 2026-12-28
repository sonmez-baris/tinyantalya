import { LONG, partOf, type Versions } from "./parts.ts";

/** `zoom`: how close to fly in, for places too big for the usual distance. */
export interface Place { name: string; kind: string; x: number; y: number; text?: string; zoom?: number }
export interface MapData {
  /** Where the drawing's local origin falls, in map pixels: things placed by hand are measured from it. */
  zero: [number, number];
  /** The edge of the drawing, where the clouds begin: a closed line. */
  rim: [number, number][];
  w: number; h: number; tile: number; levels: number; squash: number; seaScale: number;
  /** For every level, row by row: "#" a tile of its own, "~" the open sea all such tiles share, "." nothing. */
  day: string[]; night: string[];
  /** Full-size tiles that have something in front of the traffic. */
  fronts: string[];
  /** Full-size tiles with a river that runs. */
  streams: string[]; sheets: Record<"cars" | "tram" | "boats", { cell: number; models: number }>;
  marks: Place[]; places: Place[];
}
declare const __MAP__: Versions;
const DRAWN = __MAP__;   // which drawing of the map the site was published with (vite.config.ts)
/** The address of one of the map's files: in public/ while developing, in a bucket of their own once published. There a file is kept for a month, so whatever is drawn anew gets a new address. */
export const mapFile = (path: string) => {
  if (import.meta.env.DEV) return `./data/${path}`;
  const part = partOf(path);
  return `https://map.tinyantalya.com/${path}?v=${part ? DRAWN[part.layer].slice(part.at * LONG, (part.at + 1) * LONG) : DRAWN.rest}`;
};
export async function bitmap(url: string, signal?: AbortSignal): Promise<ImageBitmap> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return createImageBitmap(await res.blob());
}
