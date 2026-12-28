// How the drawing lies in space. It is a picture, but the pipeline has written down how high what every pixel of it shows stands and whether the
// sun reaches it (public/data/heights). From that follows where in space a pixel lies, and so whether something stands between it and the
// sun, or whether what it shows stands before that. Loaded only once someone flies or drives.
import { BufferImageSource } from "pixi.js";
import { mapFile, type MapData } from "./data.ts";
import type { V } from "./pieces.ts";

/** How the drawing's pixels lie in space (pipeline/geo.ts), and how its heights are written. */
interface Plan { ppm: number; x0: number; y0: number; squash: number; rise: number; sun: V; step: number; lowest: number }
export interface Heights { source: BufferImageSource; side: number; used: number }

const KEEP = matchMedia("(pointer: coarse)").matches ? 12 : 24;   // tiles of heights, four megabytes each

export class Relief {
  readonly plan: Plan;
  readonly size: number;   // of a tile, in pixels
  /** Heights where nothing is drawn. */
  readonly none: Heights;
  #kind: (k: string) => string;
  #tiles = new Map<string, Heights | null>();   // null: on its way
  #sea: Heights;
  #frame = 0;

  /** `kind`: what a full-size tile is, "#" drawn, "~" open sea, "." nothing. */
  static async load(map: MapData, kind: (k: string) => string): Promise<Relief> {
    const res = await fetch(mapFile("heights/plan.json"));
    if (!res.ok) throw new Error(`plan.json: ${res.status}`);
    return new Relief(map.tile, (await res.json()) as Plan, kind);
  }

  private constructor(size: number, plan: Plan, kind: (k: string) => string) {
    this.size = size; this.plan = plan; this.#kind = kind;
    const flat = (h: number, lit: number) => { const c = Math.round((h - plan.lowest) / plan.step); return this.#heights(new Uint8Array([c >> 8, c & 255, lit, 255]), 1); };
    this.#sea = flat(0, 255); this.none = flat(plan.lowest, 0);
  }

  #heights(data: Uint8Array, side: number): Heights {
    return { source: new BufferImageSource({ resource: data, width: side, height: side, format: "rgba8unorm", alphaMode: "no-premultiply-alpha", scaleMode: "nearest", addressMode: "clamp-to-edge" }), side, used: this.#frame };
  }

  /** The heights of a tile, if they are here; if not, they are sent for. */
  tile(x: number, y: number): Heights | null {
    const k = `${x}_${y}`, kind = this.#kind(k);
    if (kind !== "#") return kind === "~" ? this.#sea : null;
    const t = this.#tiles.get(k);
    if (t) t.used = this.#frame;
    if (t !== undefined) return t;
    this.#tiles.set(k, null);
    void this.#fetch(k).catch((e: unknown) => { console.error(e); setTimeout(() => this.#tiles.delete(k), 4000); });   // try again
    return null;
  }
  async #fetch(k: string) {
    const res = await fetch(mapFile(`heights/${k}.bin`));
    if (!res.ok) throw new Error(`heights/${k}: ${res.status}`);
    const from = new Uint8Array(await new Response(res.body!.pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()), tile = this.size, n = tile * tile, to = new Uint8Array(n * 4);
    // each pixel is written as what it differs by from the one above it (packed() in pipeline/render.ts)
    const above = new Uint16Array(tile), lit = new Uint8Array(tile);
    for (let i = 0; i < n; i++) {
      const r = from[i] | (from[i + n] << 8), z = r >> 1, x = i % tile, h = (above[x] += z & 1 ? -(z + 1) >> 1 : z >> 1);
      to[i * 4] = h >> 8; to[i * 4 + 1] = h & 255; to[i * 4 + 2] = (lit[x] ^= r & 1) * 255; to[i * 4 + 3] = 255;
    }
    this.#tiles.set(k, this.#heights(to, tile));
  }

  /** Where on the map a point in space is drawn. */
  px([x, y, h]: V): [number, number] { const { ppm, x0, y0, squash, rise } = this.plan; return [(x + x0) * ppm, (y0 - y * squash - h * rise) * ppm]; }
  /** How high what a map pixel shows stands; null while that isn't known. */
  high(px: number, py: number): number | null {
    const tile = this.size, tx = Math.floor(px / tile), ty = Math.floor(py / tile), t = this.tile(tx, ty);
    if (!t) return null;
    const d = t.source.resource as Uint8Array, k = t.side / tile, i = (Math.floor((py - ty * tile) * k) * t.side + Math.floor((px - tx * tile) * k)) * 4;
    return ((d[i] << 8) | d[i + 1]) * this.plan.step + this.plan.lowest;
  }
  /** The top of what stands on a spot, looked for from one height down to another; null if something nearer hides it, or nothing is there. */
  top(x: number, y: number, from: number, to: number): number | null {
    for (let h = from; h > to; h -= 2) { const seen = this.high(...this.px([x, y, h])); if (seen !== null && Math.abs(seen - h) < 2.5) return seen; }
    return null;
  }
  /** The heights a map pixel lies in are here. */
  async ready(px: number, py: number) {
    const tx = Math.floor(px / this.size), ty = Math.floor(py / this.size);
    if (this.#kind(`${tx}_${ty}`) === "#") for (const until = performance.now() + 4000; !this.tile(tx, ty) && performance.now() < until;) {
      const { promise, resolve } = Promise.withResolvers<void>();
      setTimeout(resolve, 40); await promise;
    }
  }

  /** Lets go of the heights, once nobody flies or drives any more. */
  clear() { for (const [k, t] of this.#tiles) if (t) { this.#tiles.delete(k); t.source.destroy(); } }

  /** A new frame: tiles not asked for in the last one may go. */
  tick() {
    this.#frame++;
    if (this.#tiles.size <= KEEP) return;
    const old = [...this.#tiles].filter((t): t is [string, Heights] => !!t[1] && t[1].used < this.#frame - 2).sort((a, b) => a[1].used - b[1].used);
    for (const [k, t] of old.slice(0, this.#tiles.size - KEEP)) { this.#tiles.delete(k); t.source.destroy(); }
  }
}
