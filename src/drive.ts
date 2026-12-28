// How a car drives round the circuit (track.ts), and the clock it drives against. Metres, seconds; no drawing here (race.ts).
import type { CarId } from "./garage.ts";
import type { Track } from "./track.ts";

/** What the driver does: the wheel from -1 (left) to 1, and the pedals and the handbrake from 0 to 1. */
export interface Hands { wheel: number; gas: number; brake: number; slide: number }

/** Metres a second at most, and per second: gained at a standstill, lost by braking, turned aside by the tyres. */
const HOW: Record<CarId, { top: number; pull: number; brake: number; grip: number }> = {
  t10x: { top: 57, pull: 17, brake: 27, grip: 22.5 }, t10f: { top: 62, pull: 15, brake: 26, grip: 21.5 }, clio: { top: 54, pull: 13.5, brake: 29, grip: 27 }, egea: { top: 58, pull: 14, brake: 27, grip: 24 },
};
const BACK = 9;              // metres a second in reverse
const TIGHT = 5.5;           // the smallest circle it turns, in metres
const STEP = 1 / 120;        // seconds at a time
/** Where one waits for the start, its nose at the line. */
export const START = -3.2;
export const HALF = 1.15;    // metres kept from the middle of the car to a wall

const limit = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class Drive {
  id: CarId;
  x = 0; y = 0; z = 0;
  heading = 0;
  /** Metres driven round since the start line. */
  gone = 0;
  /** Metres a second, forwards, and to the left while it slides. */
  speed = 0; aside = 0;
  climb = 0;
  /** How hard it ran into something since that was last asked. */
  hit = 0;
  scraping = false;
  readonly track: Track;
  #wheel = 0;
  #rest = 0;
  constructor(track: Track, id: CarId) { this.track = track; this.id = id; this.put(START); }

  /** Standing at `s` metres round the circuit, looking down it. */
  put(s: number) {
    const { x, y, z, dx, dy, left, right } = this.track.at(s), off = (right - left) / 2;
    this.x = x + dy * off; this.y = y - dx * off; this.z = z; this.heading = Math.atan2(dy, dx); this.gone = s; this.speed = this.aside = this.hit = this.#wheel = this.#rest = 0; this.scraping = false;
  }
  /** Where it is by now: between two steps it has gone on a little. */
  get now(): [number, number] { const c = Math.cos(this.heading) * this.#rest, s = Math.sin(this.heading) * this.#rest; return [this.x + c * this.speed - s * this.aside, this.y + s * this.speed + c * this.aside]; }
  get steered() { return this.#wheel; }
  /** The wrong way round, and fast enough to mean it. */
  get wrong() { const { dx, dy } = this.track.at(this.gone); return this.speed > 4 && Math.cos(this.heading) * dx + Math.sin(this.heading) * dy < -0.4; }

  /** `each`: called after every step, with how long it was. */
  go(dt: number, hands: Hands, each: (dt: number) => void) {
    this.#rest += dt; this.scraping = false;
    while (this.#rest >= STEP) { this.#rest -= STEP; this.#step(STEP, hands); each(STEP); }
  }
  #step(dt: number, { wheel, gas, brake, slide }: Hands) {
    const { top, pull, brake: stop, grip } = HOW[this.id], way = wheel - this.#wheel;
    this.#wheel += limit(way, -dt * 6, dt * 6);   // the hands need a moment
    let v = this.speed, w = this.aside;
    v += gas * pull * (1 - Math.max(0, v / top) ** 1.6) * dt;
    if (brake) v = v > 0 ? Math.max(0, v - brake * stop * dt) : Math.max(-BACK, v - brake * 7 * dt);
    if (slide) v -= Math.sign(v) * Math.min(Math.abs(v), slide * 9 * dt);
    if (!gas && !brake) v -= Math.sign(v) * Math.min(Math.abs(v), (1.2 + Math.abs(v) * 0.09) * dt);
    v -= this.climb * 9.81 * dt;
    // the tyres turn it as hard as they hold; with the handbrake the back comes round faster than it stops sliding
    const pace = Math.abs(v), most = Math.min(pace / TIGHT, (grip * (slide ? 1.65 : 1.06)) / Math.max(pace, 1)), turn = -this.#wheel * most * Math.sign(v) * dt;
    this.heading += turn;
    const [c, s] = [Math.cos(turn), Math.sin(turn)], hold = grip * (slide ? 0.42 : 1) * dt;
    [v, w] = [v * c + w * s, w * c - v * s];
    const lost = Math.min(Math.abs(w), hold); w -= Math.sign(w) * lost; v -= Math.sign(v) * Math.min(Math.abs(v), lost * 0.06);
    const hx = Math.cos(this.heading), hy = Math.sin(this.heading);
    let vx = hx * v - hy * w, vy = hy * v + hx * w;
    this.x += vx * dt; this.y += vy * dt;

    /** Something in the way: `out` metres to go back along (nx, ny), and the speed that led there is lost. */
    const bump = (nx: number, ny: number, out: number) => {
      this.x += nx * out; this.y += ny * out;
      const into = -(vx * nx + vy * ny);
      if (into <= 0) return;
      vx += nx * into * 1.25; vy += ny * into * 1.25;
      const drag = Math.max(0, 1 - dt * 0.45 - into * 0.011); vx *= drag; vy *= drag;
      this.hit = Math.max(this.hit, into); this.scraping = true;
      // it comes round to slide along, onwards unless it was well on its way back
      const side = (-ny * dx + nx * dy) * (hx * dx + hy * dy + 0.35) < 0 ? -1 : 1, tx = -ny * side, ty = nx * side, off = Math.atan2(hx * ty - hy * tx, hx * tx + hy * ty);
      this.heading += off * Math.min(1, dt * 9 + into * 0.012);
    };
    const along = this.track.along(this.x, this.y, this.gone), { x, y, z, dx, dy, climb, left, right } = this.track.at(along), off = (this.x - x) * dy - (this.y - y) * dx;
    if (off > right - HALF) bump(-dy, dx, off - right + HALF); else if (-off > left - HALF) bump(dy, -dx, -off - left + HALF);
    for (const [px, py, ux, uy, long, wide] of this.track.posts) {
      const a = (this.x - px) * ux + (this.y - py) * uy, b = (this.y - py) * ux - (this.x - px) * uy;
      if (Math.abs(a) > long + HALF || Math.abs(b) > wide + HALF) continue;
      const ca = limit(a, -long, long), cb = limit(b, -wide, wide), far = Math.hypot(a - ca, b - cb);
      if (far >= HALF) continue;
      const [na, nb] = far > 1e-6 ? [(a - ca) / far, (b - cb) / far] : [0, Math.sign(b) || 1];
      bump(na * ux - nb * uy, na * uy + nb * ux, far > 1e-6 ? HALF - far : wide - Math.abs(b) + HALF);
    }
    const nx = Math.cos(this.heading), ny = Math.sin(this.heading);
    this.speed = vx * nx + vy * ny; this.aside = vy * nx - vx * ny; this.gone = along; this.z = z; this.climb = climb * (nx * dx + ny * dy);
  }
}

/** Laps against the clock: one counts once the whole circuit has gone by, however often one turned back on the way. */
export class Clock {
  /** Seconds into this lap, and what the last one took. */
  time = 0;
  last: number | null = null;
  laps = 0;
  #long: number;
  constructor(track: Track) { this.#long = track.long; }
  /** `gone`: metres driven round since the start. True when a lap is done. */
  tick(dt: number, gone: number): boolean {
    this.time += dt;
    if (gone < (this.laps + 1) * this.#long) return false;
    this.laps++; this.last = this.time; this.time = 0;
    return true;
  }
}
