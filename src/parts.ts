/** The part of the map a tile lies in, sixteen by sixteen tiles of its layer: its layer, and its place among that layer's parts. A new drawing
 * gives new addresses to the parts it changed (vite.config.ts), and all others stay where browsers and servers have them. */
export function partOf(path: string): { layer: string; at: number } | null {
  const m = /^((?:day|night)\/\d+|front|waves|heights)\/(\d+)_(\d+)\./.exec(path);
  return m && { layer: m[1], at: (Number(m[3]) >> 4) * 32 + (Number(m[2]) >> 4) };
}
/** How long a part's version is; a layer's follow each other in one line of text. */
export const LONG = 4;
/** Every layer's versions, and under "rest" the one of everything that isn't a tile. */
export type Versions = Record<string, string>;
