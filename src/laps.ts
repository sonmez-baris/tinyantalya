// The laps driven on a circuit that are worth keeping: the ten fastest, and the way the fastest went, for the ghost. Kept in this browser.
import { type CarId, CARS } from "./garage.ts";

export const PLACES = 10;
/** Seconds, in what, and when (milliseconds since 1970). */
export interface Lap { time: number; car: CarId; when: number }
/** `way`: where the car of the fastest lap was every tenth of a second: x, y, z in decimetres and its heading in hundredths. */
interface Kept { top: Lap[]; way: number[] }

export class Laps {
  /** The fastest first. */
  top: Lap[] = [];
  way: number[] = [];
  /** The lap driven last, and which place it took: 1 is the fastest, null none of the ten. */
  last: { lap: Lap; place: number | null } | null = null;
  #store: string;
  /** `mark`: tells the circuit from any other (track.ts). */
  constructor(mark: string) {
    this.#store = `tinyantalya-laps-${mark}`;
    try { const k = JSON.parse(localStorage.getItem(this.#store) ?? "null") as Kept | null; if (k?.top.every(l => l.car in CARS)) { this.top = k.top; this.way = k.way; } } catch { /* a browser may forbid storage */ }
  }
  get best(): Lap | null { return this.top[0] ?? null; }
  add(time: number, car: CarId, way: number[]) {
    const lap: Lap = { time, car, when: Date.now() }, ahead = this.top.filter(l => l.time <= time).length;
    this.last = { lap, place: ahead < PLACES ? ahead + 1 : null };
    if (ahead >= PLACES) return;
    this.top = this.top.toSpliced(ahead, 0, lap).slice(0, PLACES);
    if (!ahead) this.way = way;
    try { localStorage.setItem(this.#store, JSON.stringify({ top: this.top, way: this.way } satisfies Kept)); } catch { /* for this visit only */ }
  }
}
