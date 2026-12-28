// A fighter's cannon and what comes out of it. The gun lays itself higher or lower on whoever is in front, since from above one cannot judge that;
// the way to the left and right is the pilot's.
import { limit } from "./craft.ts";
import type { V } from "./pieces.ts";

export const REACH = 330;                                   // metres a shot goes
const PACE = 0.075, SWIFT = 360;                            // seconds between two shots, and metres a second they gain on the plane
const HEAT = 0.034, COOL = 0.36, AGAIN = 0.35;              // what a shot heats the barrel by, of 1; what it loses a second; and how cool it must be once it has jammed
const WIDE = 0.3, HELP = 0.075;                             // radians off the nose within which it lays itself up and down, and helps a little sideways
const HIT = 7.5;                                            // metres round a plane's middle that count

/** Somebody to shoot at or with: where he is, and the metres a second he goes each way. */
export interface Mark { at: V; go: V; heading: number }
export interface Shot { at: V; go: V; left: number; mine: boolean }

const turned = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Where to point so that shot and target meet, and how far off that is. */
export function lead(from: Mark, foe: Mark): { at: V; far: number; off: number } {
  let t = 0; const at = [...foe.at] as V, fast = SWIFT + Math.hypot(from.go[0], from.go[1]);
  for (let i = 0; i < 3; i++) { t = Math.hypot(at[0] - from.at[0], at[1] - from.at[1], at[2] - from.at[2]) / fast; for (const j of [0, 1, 2]) at[j] = foe.at[j] + foe.go[j] * t; }
  return { at, far: Math.hypot(foe.at[0] - from.at[0], foe.at[1] - from.at[1]), off: turned(Math.atan2(at[1] - from.at[1], at[0] - from.at[0]) - from.heading) };
}

export class Gun {
  /** From 0, cold, to 1. */
  heat = 0;
  jammed = false;
  #next = 0;
  #mine: boolean;
  /** `mine`: whose shots they are. */
  constructor(mine: boolean) { this.#mine = mine; }
  reset() { this.heat = 0; this.jammed = false; this.#next = 0; }
  /** The shots that leave the barrel in this moment. `spread`: radians they stray. */
  fire(dt: number, trigger: boolean, from: Mark, foe: Mark | null, spread: number): Shot[] {
    this.heat = Math.max(0, this.heat - COOL * dt * (trigger && !this.jammed ? 0.25 : 1)); if (this.heat < AGAIN) this.jammed = false;
    this.#next = Math.max(this.#next - dt, trigger ? -dt : 0);
    const out: Shot[] = [];
    while (trigger && !this.jammed && this.#next <= 0) {
      this.#next += PACE; this.heat += HEAT; if (this.heat >= 1) { this.heat = 1; this.jammed = true; }
      const aim = foe && lead(from, foe), near = aim && Math.abs(aim.off) < WIDE && aim.far < REACH * 1.2 ? aim : null;
      const way = from.heading + (near && Math.abs(near.off) < HELP ? near.off * 0.5 : 0) + (Math.random() - 0.5) * 2 * spread, flat = Math.hypot(from.go[0], from.go[1]), fast = SWIFT + flat;
      const rise = near ? limit((near.at[2] - from.at[2]) / Math.max(30, Math.hypot(near.at[0] - from.at[0], near.at[1] - from.at[1])), -1.2, 1.2) : from.go[2] / Math.max(1, flat), k = fast / Math.hypot(1, rise), c = Math.cos(way), s = Math.sin(way);
      out.push({ at: [from.at[0] + c * 9, from.at[1] + s * 9, from.at[2]], go: [c * k, s * k, rise * k + (Math.random() - 0.5) * 2 * spread * k], left: REACH / fast, mine: this.#mine });
    }
    return out;
  }
}
/** Whether a shot passes through somebody in the next `dt` seconds. */
export function passes(shot: Shot, foe: Mark, dt: number): boolean {
  const d = [0, 1, 2].map(j => foe.at[j] - shot.at[j]), v = [0, 1, 2].map(j => (shot.go[j] - foe.go[j]) * dt), l = v.reduce((s, q) => s + q * q, 0) || 1, t = limit(d.reduce((s, q, j) => s + q * v[j], 0) / l, 0, 1);
  return d.reduce((s, q, j) => s + (q - v[j] * t) ** 2, 0) < HIT * HIT;
}
