// The circuit (public/data/race.json, measured on the drawing by pipeline/race.ts): the middle of the road, its edges and its height, and what
// stands on it. Distances along it are metres from the start line.

/** `line`: x, y, z and how far the edges are to the left and to the right, for a point every `step` metres. `posts`: what one can run into: its
 * middle, the way its length points, half its length and half its width. `walls`: where a road leaves the circuit: the point, and 1 for the right side. */
export interface TrackData { step: number; line: number[]; posts: [number, number, number, number, number, number][]; walls: [number, 0 | 1][] }
/** A spot on the circuit: where its middle is, the way it goes, how high it lies and how it climbs. */
export interface Spot { x: number; y: number; z: number; dx: number; dy: number; climb: number; left: number; right: number }

export class Track {
  readonly long: number;
  readonly posts: TrackData["posts"];
  readonly walls: TrackData["walls"];
  /** Tells this circuit from any other, and from itself once it is laid anew. */
  readonly mark: string;
  #l: number[];
  #step: number;
  #n: number;
  constructor({ step, line, posts, walls }: TrackData) {
    this.#l = line; this.#step = step; this.#n = line.length / 5; this.long = this.#n * step; this.posts = posts; this.walls = walls;
    this.mark = line.reduce((h, v) => (Math.imul(h, 31) + Math.round(v * 100)) | 0, 7).toString(36);
  }
  /** One of the points measured. */
  point(i: number) { const k = (((i % this.#n) + this.#n) % this.#n) * 5; return { x: this.#l[k], y: this.#l[k + 1], z: this.#l[k + 2], left: this.#l[k + 3], right: this.#l[k + 4] }; }
  get points() { return this.#n; }
  at(s: number): Spot {
    const i = Math.floor(s / this.#step), t = s / this.#step - i, a = this.point(i), b = this.point(i + 1), l = Math.hypot(b.x - a.x, b.y - a.y), mix = (p: number, q: number) => p + (q - p) * t;
    return { x: mix(a.x, b.x), y: mix(a.y, b.y), z: mix(a.z, b.z), dx: (b.x - a.x) / l, dy: (b.y - a.y) / l, climb: (b.z - a.z) / l, left: mix(a.left, b.left), right: mix(a.right, b.right) };
  }
  /** How far along a place is, looked for near `s`. */
  along(x: number, y: number, s: number): number {
    let best = Infinity, at = s;
    for (let i = Math.floor(s / this.#step) - 12, end = i + 24; i < end; i++) {
      const a = this.point(i), b = this.point(i + 1), ux = b.x - a.x, uy = b.y - a.y, t = Math.min(1, Math.max(0, ((x - a.x) * ux + (y - a.y) * uy) / (ux * ux + uy * uy))), d = Math.hypot(x - a.x - ux * t, y - a.y - uy * t);
      if (d < best) { best = d; at = (i + t) * this.#step; }
    }
    return at;
  }
}
