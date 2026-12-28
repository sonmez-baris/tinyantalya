// The lanes cars and trams keep to (public/data/lanes.bin, written by pipeline/lanes.ts).
import { mapFile } from "./data.ts";

/** A lane in map pixels. */
export interface Route {
  tram: boolean;
  /** The line along the old town, with its trams from Nuremberg. */
  old: boolean;
  /** A lane of a main road, with more traffic than the side streets. */
  busy: boolean;
  /** x, y pairs, and how far along each of them lies, measured on the ground. */
  pts: Float32Array; lengths: Float32Array;
  /** How far along the light changes, from the start on, and into what: 0 shade, 1 sun, 2 under ground. */
  turns: Float32Array; light: Uint8Array;
  /** Lanes one can go on into. */
  next: number[];
  /** How far along it traffic lights hold one back, and which: twice the junction's number, one more on the road that crosses the first. */
  halts: { at: number; light: number }[];
  /** Left, top, right, bottom. */
  bounds: [number, number, number, number];
}

export function unpack(from: Uint8Array, squash: number): Route[] {
  let k = 0;
  const get = () => { let n = 0, by = 1; for (; from[k] > 127; by *= 128) n += (from[k++] - 128) * by; return n + from[k++] * by; }, signed = () => { const n = get(); return n % 2 ? -(n + 1) / 2 : n / 2; };
  return Array.from({ length: get() }, () => {
    const kind = get(), n = get(), pts = new Float32Array(n * 2), lengths = new Float32Array(n), bounds: Route["bounds"] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0, x = 0, y = 0; i < n; i++) {
      const dx = signed() / 4, dy = signed() / 4;
      x += dx; y += dy; pts[i * 2] = x; pts[i * 2 + 1] = y;
      if (i) lengths[i] = lengths[i - 1] + Math.hypot(dx, dy / squash);
      bounds[0] = Math.min(bounds[0], x); bounds[1] = Math.min(bounds[1], y); bounds[2] = Math.max(bounds[2], x); bounds[3] = Math.max(bounds[3], y);
    }
    const first = get(), changes = get(), turns = new Float32Array(changes + 1), light = new Uint8Array(changes + 1);
    light[0] = first;
    for (let i = 1; i <= changes; i++) { turns[i] = turns[i - 1] + get(); light[i] = get(); }
    return { tram: kind % 2 === 1, old: kind === 3, busy: kind === 2, pts, lengths, turns, light, next: Array.from({ length: get() }, get), halts: Array.from({ length: get() }, () => ({ at: get(), light: get() })), bounds };
  });
}

export async function loadRoutes(squash: number): Promise<Route[]> {
  const res = await fetch(mapFile("lanes.bin"));
  if (!res.ok) throw new Error(`lanes.bin: ${res.status}`);
  return unpack(new Uint8Array(await new Response(res.body!.pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()), squash);
}
