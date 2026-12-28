// Who flies the other fighter. He goes for the one he is after, breaks away when that one gets behind him, and pulls off when they come too close.
import type { Hands, Trick } from "./craft.ts";
import { limit } from "./craft.ts";
import { lead, type Mark, REACH } from "./guns.ts";
import type { Missile } from "./missiles.ts";

const turned = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), any = (a: number, b: number) => a + Math.random() * (b - a);

/** What he has besides the cannon, and what is coming at him. */
export interface Kit { locked: boolean; missiles: number; flares: number; threat: Missile | null }
/** The cannon fires as long as asked; a missile goes, or flares, each time. */
export interface Weapons { fire: boolean; missile: boolean; flare: boolean }
const NONE: Weapons = { fire: false, missile: false, flare: false };

export class Ace {
  /** From 0, a beginner, to 1. */
  skill: number;
  #mood: "hunt" | "break" | "part" = "hunt";
  #left = 0;     // seconds this mood lasts yet
  #side = 1;
  #wave = Math.random() * 9;   // his hand is not quite steady
  #burst = 0;    // seconds he goes on firing, or below 0 waits
  #high = 0;
  #idle = 0;     // seconds he has been after the other without a chance to fire
  #hold = any(5, 9);   // seconds until he would let go of a missile
  #seen: Missile | null = null;   // the one he has made up his mind about: whether he turns away in time, and whether he thinks of a flare
  #dodges = false; #drops = false;
  #best: number;
  /** `best`: the metres a second at which his plane comes round fastest. */
  constructor(skill: number, best: number) { this.skill = skill; this.#best = best; }

  fly(dt: number, me: Mark, foe: Mark | null, { locked, missiles, flares, threat }: Kit): Hands & Weapons {
    this.#left -= dt; this.#wave += dt; this.#burst -= dt; this.#hold -= dt;
    if (threat) {
      const left = threat.until(me);
      if (this.#seen !== threat) { this.#seen = threat; this.#dodges = Math.random() < 0.25 + this.skill * 0.6; this.#drops = Math.random() < 0.2 + this.skill * 0.6; }
      const flare = this.#drops && flares > 0 && left < 1.5; if (flare) this.#drops = false;
      if (this.#dodges && left < 1.9) return { ...NONE, turn: turned(Math.atan2(threat.at[1] - me.at[1], threat.at[0] - me.at[0]) - me.heading) > 0 ? -1 : 1, climb: 0, throttle: 1, trick: null, flare };
      if (flare) return { ...NONE, turn: this.#side, climb: 0, throttle: 1, trick: null, flare };
    }
    if (!foe) return { turn: 0.25, climb: 0, throttle: 0, trick: null, ...NONE };
    const missile = locked && missiles > 0 && this.#hold < 0; if (missile) this.#hold = any(6, 10) - this.skill * 3;   // whatever else he is about
    const aim = lead(me, foe), dx = foe.at[0] - me.at[0], dy = foe.at[1] - me.at[1], bearing = turned(Math.atan2(dy, dx) - me.heading), chased = Math.abs(bearing) > 1.7 && aim.far < 300 && Math.abs(turned(Math.atan2(-dy, -dx) - foe.heading)) < 0.45;
    let trick: Trick | null = null;
    if (this.#left <= 0) {
      const was = this.#mood;
      const tired = this.#idle > (missiles ? 3.5 : 6) && !chased;   // round and round: he pulls out and comes back, far enough for a missile if he has one
      this.#mood = chased ? "break" : tired || (aim.far < 75 && Math.abs(bearing) < 1.2) ? "part" : "hunt";
      if (this.#mood === "break") { this.#side = was === "break" && Math.random() < 0.6 ? -this.#side : Math.sign(-bearing) || 1; this.#left = any(1.2, 2.4); this.#high = any(-1, 1); if (Math.random() < 0.15 + this.skill * 0.35) trick = this.#side > 0 ? "right" : "left"; }
      else if (this.#mood === "part") { this.#left = tired ? any(2.2, 3.4) : any(0.8, 1.4); this.#side = (Math.random() < 0.5 ? -1 : 1) * (tired ? 0.1 : 0.5); this.#high = any(-0.6, 0.4); this.#idle = 0; } else this.#left = 0.2;
    }
    if (this.#mood === "break") return { turn: this.#side, climb: this.#high, throttle: 1, trick, ...NONE, missile };
    if (this.#mood === "part") return { turn: this.#side, climb: this.#high, throttle: 1, trick: null, ...NONE, missile };
    const off = aim.off + Math.sin(this.#wave * 1.7) * (0.14 - this.skill * 0.11), level = foe.at[2] - me.at[2], ready = Math.abs(off) < 0.11 && aim.far < REACH * 0.8;
    this.#idle = ready ? 0 : this.#idle + dt;
    if (ready && this.#burst < -(1.7 - this.skill)) this.#burst = any(0.4, 0.7 + this.skill * 0.5);
    const speed = Math.hypot(me.go[0], me.go[1]), hard = speed > this.#best * 1.08 ? -1 : speed < this.#best ? 1 : 0;   // in a hard turn neither too fast nor too slow
    return { turn: limit(-off * 2.4, -1, 1), climb: Math.abs(level) < 6 ? 0 : limit(level / 25, -1, 1), throttle: Math.abs(off) > 0.7 ? hard : aim.far > 220 ? 1 : aim.far < 110 ? -1 : 0, trick: null, fire: ready && this.#burst > 0, missile, flare: false };
  }
}
