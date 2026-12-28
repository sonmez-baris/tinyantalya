// Flying over the map to see it: a plane from the hangar (craft.ts), and another one after it has hit something. Loaded only once someone flies.
import type { Renderer } from "pixi.js";
import { colourOf, type Picked } from "./chooser.ts";
import { Craft, type Handling, type Hands, limit } from "./craft.ts";
import { type PlaneId, PLANES } from "./hangar.ts";
import { plane } from "./planes.ts";
import type { Relief } from "./relief.ts";

const CRUISE = 42, START = 48, WAIT = 4.5;   // metres a second; metres above the ground; seconds until there is a new plane
const LEISURE: Handling = {
  cruise: CRUISE, climb: 45, bank: 0.85,
  pace: (speed, throttle, _bank, dt) => limit(speed * (1 + throttle * dt * 0.8), CRUISE * 0.5, CRUISE * 3),
  turn: (bank, speed) => ((9.81 * 1.5 * Math.tan(bank)) / speed) * Math.min(2, speed / CRUISE),
};
const model = (choice: Picked<PlaneId>) => plane(choice.id, colourOf(PLANES, choice));

export class Flight {
  readonly craft: Craft;
  #relief: Relief;
  #down = 0;   // seconds until there is a new plane, after a crash

  /** `wet`: whether a map pixel is open water. */
  constructor(relief: Relief, choice: Picked<PlaneId>, wet: (px: number, py: number) => boolean) { this.#relief = relief; this.craft = new Craft(relief, model(choice), LEISURE, wet); }
  /** Another plane, or another colour, from the next frame on. */
  wear(choice: Picked<PlaneId>) { this.craft.wear(model(choice)); }
  /** How a plane looks in a colour, for the hangar. */
  portrait(id: PlaneId, colour: number, wide: number, high: number, renderer: Renderer) { return this.craft.portrait(plane(id, colour).geometry, wide, high, renderer); }

  /** Into the air over a map pixel, straight away: the plane is seen on it. */
  async start(px: number, py: number) { await this.#relief.ready(px, py); this.craft.crash.clear(); this.craft.settle(); this.craft.up = START; this.put(px, py); }
  put(px: number, py: number) { this.craft.put(px, py, Math.max(this.craft.up, START)); this.#down = 0; }
  /** It has crashed, and the next one isn't here yet. */
  get fallen() { return this.craft.broken; }

  /** Where the view should be: between the plane and its shadow. */
  get middle(): [number, number] {
    const { sun } = this.#relief.plan, { at, ground } = this.craft, [x, y, z] = at, down = (z - ground) / sun[2], a = this.#relief.px(at), b = this.#relief.px([x - sun[0] * down, y - sun[1] * down, ground]);
    return [a[0] * 0.6 + b[0] * 0.4, a[1] * 0.6 + b[1] * 0.4];
  }

  /** `way`: how far a map pixel is from the open part of the map. */
  fly(dt: number, hands: Hands, way: (x: number, y: number) => [number, number]) {
    const { craft } = this;
    this.#relief.tick(); craft.crash.tick(dt);
    if (craft.broken) {
      this.#down -= dt;
      if (this.#down > 0) return;
      craft.settle(); craft.up = START; this.put(...this.#relief.px(craft.at));
    }
    if (craft.fly(dt, hands, way)) this.#down = WAIT;
  }
}
