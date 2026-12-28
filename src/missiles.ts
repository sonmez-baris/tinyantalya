// Missiles, how they are locked on and led astray. One flies to where its prey will be, and if it goes by, comes round once more for it. But it is too fast
// to turn as tightly as a fighter, takes a moment to grasp a change of course, and burns out: a hard turn at the last moment, a roll, a house in between or
// a flare lets it go by. No drawing here (dogfight.ts).
import { limit } from "./craft.ts";
import type { Mark } from "./guns.ts";
import type { V } from "./pieces.ts";

const FAST = 235, PUSH = 150, BURN = 2.4, SLOWER = 34;   // metres a second at most, gained per second for so many seconds, and lost per second after that
const PULL = 140, ROUND = 2.4, SHARP = 0.9;              // metres a second it can add sideways in one, so that the slower it is the tighter it turns; radians a second at most, and as long as it can do that whatever its speed
const SEES = 1.3, FOUND = 0.3, LIFE = 11;                // radians off its nose it still sees, and within which it must have its prey again after coming round; seconds until it is spent
const AGAIN = 1, SWEEP = 0.8, BRAKES = 90, CALM = 150;   // how often it comes round for a prey it has lost, in a wide sweep: radians a second, and the speed it loses, down to how much
const MORE = 1.2, TIRED = 0.6;                           // the seconds it burns once more after that, and what is then left of its pull
const DULL = 2, DAZED = 0.35, DAZE = 1.2;                // how soon it grasps a change of course; what is left of its turning while the prey rolls, and the seconds that works for: one roll, not many
const NEAR = 7, ARMED = 0.3;                             // metres at which it goes off, but not before so many seconds
const FROM = 70, TO = 760;                               // metres within which one can lock on
export const LOOSE = [0.3, 2.3];                         // seconds before a hit between which a flare draws it off

const less = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], long = (a: V) => Math.hypot(...a), dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A direction turned by an angle towards another; to the side if that is right behind. */
function towards(a: V, b: V, by: number): V {
  let side = b.map((v, j) => v - a[j] * dot(a, b)) as V; if (long(side) < 1e-3) side = [-a[1], a[0], 0];
  const l = long(side), c = Math.cos(by), s = Math.sin(by);
  return a.map((v, j) => v * c + (side[j] / l) * s) as V;
}

export interface Prey { at: V; go: V; rolling?: boolean }
export class Missile {
  at: V;
  /** The way it points, one metre long. */
  nose: V;
  speed: number;
  age = 0;
  readonly mine: boolean;
  /** What it is after: a plane, a flare, or nothing any more. */
  prey: Prey | null;
  #felt: V;   // how it believes its prey is going
  #sees = true;
  #again = AGAIN;
  #daze = DAZE;
  #fuel = BURN;
  constructor(from: Mark, prey: Prey, mine: boolean) {
    this.prey = prey; this.#felt = prey.go;
    const l = long(from.go) || 1;
    this.nose = from.go.map(v => v / l) as V; this.at = [from.at[0] + this.nose[0] * 10, from.at[1] + this.nose[1] * 10, from.at[2] - 2]; this.speed = l + 30; this.mine = mine;
  }
  get go(): V { return this.nose.map(v => v * this.speed) as V; }
  /** Seconds until it reaches somebody, as things are going; no telling while it is coming round. */
  until(prey: Prey): number { if (!this.#sees) return Infinity; const d = less(prey.at, this.at), far = long(d); return far / Math.max(20, dot(less(this.go, prey.go), d) / (far || 1)); }

  /** "hit" when it is close enough to what it is after, "spent" at the end of its life. */
  fly(dt: number): "flying" | "hit" | "spent" {
    const prey = this.prey;
    this.age += dt;
    if (!this.#sees && prey) this.speed = Math.max(CALM, this.speed - BRAKES * dt);
    else if (this.#fuel > 0) { this.#fuel -= dt; this.speed = Math.min(FAST, this.speed + PUSH * dt); }
    else this.speed = Math.max(110, this.speed - SLOWER * dt);
    if (prey) {
      const d = less(prey.at, this.at), far = long(d), sees = Math.acos(limit(dot(d, this.nose) / (far || 1), -1, 1)) < (this.#sees ? SEES : FOUND) || this.age < ARMED;
      if (far < NEAR + this.speed * dt && this.age > ARMED) return "hit";
      if (this.#sees && !sees && this.#again-- <= 0) this.prey = null;
      else {
        if (this.#sees && !sees) this.#fuel = Math.max(this.#fuel, MORE);
        const k = 1 - Math.exp(-dt * DULL), dazed = !!prey.rolling && (this.#daze -= dt) > 0;
        this.#felt = this.#felt.map((v, j) => v + (prey.go[j] - v) * k) as V;
        // where the two will meet: it goes on gaining speed for a while
        const then = (t: number) => d.map((v, j) => v + this.#felt[j] * t) as V, gains = Math.max(0, Math.min(this.#fuel, (FAST - this.speed) / PUSH));
        let t = far / this.speed; for (let i = 0; i < 4; i++) { const g = Math.min(gains, t); t = long(then(t)) / (this.speed + PUSH * g * (1 - g / (2 * t || 1))); }
        const to = then(t), l = long(to) || 1, want = to.map(v => v / l) as V, off = Math.acos(limit(dot(want, this.nose), -1, 1)), turns = (!sees ? SWEEP : this.age < SHARP ? ROUND : Math.min(ROUND, (PULL * (this.#again < AGAIN ? TIRED : 1)) / this.speed)) * (dazed ? DAZED : 1) * dt;
        this.nose = off <= turns ? want : towards(this.nose, want, turns);
      }
      this.#sees = sees;
    }
    this.at = this.at.map((v, j) => v + this.nose[j] * this.speed * dt) as V;
    return this.age > LIFE ? "spent" : "flying";
  }
}

/** Keeps somebody in front of the nose until a missile knows him. */
export class Seeker {
  /** From 0 to 1; at 1 it is locked on. */
  part = 0;
  #takes: number;
  #cone: number;
  /** `takes`: seconds; `cone`: radians off the nose at most. */
  constructor(takes: number, cone: number) { this.#takes = takes; this.#cone = cone; }
  get locked() { return this.part >= 1; }
  /** `hides`: how many times as long this foe takes; `clear`: whether nothing stands between the two; asked only if the rest is right. */
  look(dt: number, me: Mark, foe: Mark | null, hides: number, clear: () => boolean) {
    const d = foe && less(foe.at, me.at), far = d ? Math.hypot(d[0], d[1]) : 0, off = d ? Math.atan2(d[1], d[0]) - me.heading : 0;
    const good = !!d && far > FROM && far < TO && Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < this.#cone && clear();
    this.part = limit(this.part + (good ? dt / (this.#takes * hides) : -dt * 1.6), 0, 1);
    if (!good && this.part < 1 && this.part > 0.85) this.part = 0.85;   // once lost, it has to be won again
  }
}
