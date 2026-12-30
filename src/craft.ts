// A plane in the air, whoever flies it: how it moves over roofs, trees and hillsides, what it looks like there, and how it breaks up when it hits
// something. Sightseers fly it in flight.ts, fighters in dogfight.ts.
import { Container, type Geometry, type Renderer } from "pixi.js";
import { Crash } from "./crash.ts";
import type { V } from "./pieces.ts";
import type { Plane } from "./planes.ts";
import type { Relief } from "./relief.ts";
import { axes, Solid } from "./solid.ts";

/** A whole turn round the plane's own length, or one up and over. */
export type Trick = "left" | "right" | "loop";
/** What the pilot does, from -1 to 1, and the trick asked for as long as its key is down. `roll`: round the plane's own length, for as long as it is held. */
export interface Hands { turn: number; climb: number; throttle: number; roll: number; trick: Trick | null }
/** What pulling the stick does at the lean the plane has: climb; a barrel roll while it is still rolling; a hard turn on its side; a split-S on its back; nothing on the way there. */
type Pull = "climb" | "barrel" | "hard" | "split" | "wait";
/** What a kind of plane can do. `cruise`: metres a second to begin with; `climb`: metres a second it changes its height by; `bank`: radians it leans into a turn at most;
 * `pace`: its speed a moment later; `turn`: radians a second it comes round at that bank and speed. */
export interface Handling { cruise: number; climb: number; bank: number; pace(speed: number, throttle: number, bank: number, dt: number): number; turn(bank: number, speed: number): number }

const LEAST = 64;                             // screen pixels from tip to tip, however far away one looks from
const LOW = 20, HIGH = 250;                   // metres above the ground
const PITCH = 0.4;                            // radians, at most
const ROLL = 1.1, LOOP = [2.4, 4.5];          // seconds a trick takes; a loop is as wide as the plane needs, within these
const TWIST = 4, COAST = 0.08;                // radians a second it rolls by hand, and the seconds of that it still goes on when let go
const LEVEL = 1, FIRM = 0.35;                 // seconds until a plane left on its side or back rights itself; how far a stick must be pushed to mean it
const HARD = 1.4, BARREL = 0.12;              // how much tighter it comes round on its side than leaning; how wide a barrel roll is, in seconds of flight
const SPARE = 22;                             // metres over the ground that must be left under a split-S
const STOP = 8;                               // how soon it climbs as fast as asked, and stops climbing
const CLEAR = 9;                              // metres kept over roofs and treetops by a plane that cannot crash
const OVER = 14;                              // metres over the roofs round about at the start
const SAFE = 1.5, TALL = 140;                 // seconds a new plane cannot crash; metres over the plane a roof is looked for
const SIDE = 272;                             // the pictures of the plane and of its outline, in pixels
export const ease = (from: number, to: number, dt: number, pace: number) => from + (to - from) * (1 - Math.exp(-dt * pace));
export const limit = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class Craft {
  readonly view = new Container();
  readonly shadow = new Container();
  readonly crash: Crash;
  handling: Handling;
  /** Whether it breaks when it hits something, or keeps clear of everything by itself; whether that is heard, and whether it shakes and flashes. */
  fragile = true;
  heard = true;
  calm = false;
  /** Metres a second, and the metres over the ground it keeps to while nobody climbs or dives. */
  speed: number;
  up = 0;
  /** Seconds the pilot is still told that he is too low for a split-S. */
  low = 0;
  at: V = [0, 0, 0];
  heading = 0.6;
  /** In pieces. */
  broken = false;
  #relief: Relief;
  #ground = 0;
  #bank = 0;
  #pitch = 0;
  #spin = 0;
  #trick: Trick | null = null;
  #part = 0;    // of the trick, from 0 to 1
  #rolled = 0;  // radians the pilot has rolled it to the right, besides the lean of a turn
  #goal = 0;    // and where that comes to rest: upright, on a side or on its back
  #rate = 0;    // radians a second it rolls by hand
  #held = false;   // whether a roll key is down
  #idle = 0;    // seconds it has been left like that
  #pull = 0;    // of a hard turn, to the right from 0 to 1
  #split: { turned: number; deep: number } | null = null;   // a split-S: radians of the half circle flown, and the metres it takes in height
  #climbs = 0;  // metres a second it gains in height
  #level = 0;   // the height flown, without what a loop adds
  #lift = 0;    // which is this
  #steered = false;
  #model: Plane;
  #solid: Solid;
  #wet: (px: number, py: number) => boolean;
  #safe = SAFE;

  /** `wet`: whether a map pixel is open water. */
  constructor(relief: Relief, model: Plane, handling: Handling, wet: (px: number, py: number) => boolean) {
    this.#relief = relief; this.#wet = wet; this.#model = model; this.handling = handling; this.speed = handling.cruise; this.crash = new Crash(relief); this.#solid = new Solid(relief, model.geometry, SIDE);
    this.view.addChild(this.#solid.view, this.crash.view); this.shadow.addChild(this.crash.ground, this.#solid.shadow);
  }
  wear(model: Plane) { this.#model = model; this.#solid.wear(model.geometry); }
  portrait(geometry: Geometry, wide: number, high: number, renderer: Renderer) { return this.#solid.portrait(geometry, wide, high, renderer); }

  /** The ground round a spot: low among the heights near it, so that roofs and trees don't count. */
  #groundAt(x: number, y: number): number {
    const [px, py] = this.#relief.px([x, y, this.#ground]), all: number[] = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const h = this.#relief.high(px + i * 70, py + j * 70); if (h !== null) all.push(h); }
    return all.length ? all.sort((a, b) => a - b)[Math.floor(all.length * 0.25)] : this.#ground;
  }
  /** The top of what stands on a spot. */
  #topAt(x: number, y: number, from: number) { return this.#relief.top(x, y, from, this.#ground - 10) ?? -Infinity; }
  /** The highest roof or treetop round a map pixel. */
  #roofs(px: number, py: number): number {
    let top = this.#ground;
    for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) top = Math.max(top, this.#relief.high(px + i * 100, py + j * 100) ?? top);
    return top;
  }

  /** Into the air so that it is seen on a map pixel, whole and with nobody at the stick yet; at least `up` metres over the ground. */
  put(px: number, py: number, up: number) {
    const { ppm, x0, y0, squash, rise } = this.#relief.plan;
    this.#ground = this.#relief.high(px, py) ?? this.#ground; this.#safe = SAFE; this.broken = false;
    this.up = limit(up, 0, HIGH); if (this.fragile) this.up = limit(this.#roofs(px, py) + OVER - this.#ground, this.up, HIGH);
    const spot = (z: number): V => [px / ppm - x0, (y0 - py / ppm - z * rise) / squash, z], [x, y] = spot(this.#ground + this.up);
    this.#ground = this.#groundAt(x, y);
    this.at = spot(this.#ground + this.up);
    this.#level = this.at[2]; this.#lift = 0; this.#trick = null; this.low = 0;
    this.#pitch = this.#climbs = this.#rolled = this.#goal = this.#rate = this.#pull = 0; this.#held = false; this.#split = null;
  }
  /** As if new: level, at its usual speed, and looking after itself until somebody steers. */
  settle() { this.speed = this.handling.cruise; this.#bank = 0; this.#steered = false; }
  /** Begins a trick, unless one is still going on. */
  trick(t: Trick) { if (!this.#trick && !this.#split && !this.broken) { this.#trick = t; this.#part = 0; } }
  /** How far the trick has turned the plane: round its length, to the right, and nose up. */
  get #turned(): [number, number] {
    const a = this.#part * 2 * Math.PI, t = a - 0.35 * Math.sin(a);   // slower at both ends
    return this.#trick === "loop" ? [0, t] : [this.#trick === "left" ? -t : this.#trick ? t : 0, 0];
  }
  get rolling() { return this.#held || this.#trick === "left" || this.#trick === "right"; }
  /** Metres over the ground, for the pilot. */
  get height() { return Math.max(0, this.at[2] - this.#ground); }
  get ground() { return this.#ground; }
  /** Metres a second each way. */
  get go(): V { const c = Math.cos(this.#pitch); return [Math.cos(this.heading) * c * this.speed, Math.sin(this.heading) * c * this.speed, Math.sin(this.#pitch) * this.speed]; }

  /** Rolls it to where it comes to rest. */
  #rest(dt: number) { this.#rolled += limit(ease(this.#rolled, this.#goal, dt, 9) - this.#rolled, -TWIST * dt, TWIST * dt); }
  /** Rolls it as the pilot asks: on as long as he holds the key, then to the nearest quarter turn, and upright once he turns or leaves it alone. `busy`: with a loop. */
  #roll(dt: number, { roll, turn, climb }: Hands, busy: boolean): Pull {
    const pulls = climb > FIRM;
    if (roll && !busy) {
      this.#rate = ease(this.#rate, roll * TWIST, dt, 12); this.#rolled += this.#rate * dt; this.#held = true; this.#idle = 0;
      return pulls ? "barrel" : "climb";
    }
    if (this.#held) {
      this.#goal = Math.round((this.#rolled + this.#rate * COAST) / (Math.PI / 2)) * (Math.PI / 2); this.#rate = 0; this.#held = false;
      const whole = Math.round(this.#goal / (2 * Math.PI)) * 2 * Math.PI; this.#goal -= whole; this.#rolled -= whole;
    }
    this.#idle = Math.abs(climb) > FIRM ? 0 : this.#idle + dt;
    if (busy || Math.abs(turn) > FIRM || this.#idle > LEVEL) this.#goal = 0;
    this.#rest(dt);
    if (!this.#goal || !pulls) return "climb";
    return Math.abs(this.#goal - this.#rolled) > 0.35 ? "wait" : Math.abs(this.#goal) > 3 ? "split" : "hard";
  }
  /** Pulls it through on its back, down and out the other way, if there is room for that below; if not it rights itself. `deep`: the metres that takes. */
  #dive(deep: number) {
    const [x, y, z] = this.at, c = Math.cos(this.heading), s = Math.sin(this.heading);
    if (z - deep < Math.max(this.#ground + SPARE, ...[0, 0.3, 0.6].map(k => this.#topAt(x + c * deep * k, y + s * deep * k, z) + CLEAR))) { this.low = 1.6; this.#goal = 0; return; }
    this.#split = { turned: -this.#pitch, deep }; this.#level = z; this.#lift = 0;
  }

  /** `way`: how far a map pixel is from the open part of the map. True if it has just hit something. */
  fly(dt: number, hands: Hands, way: (x: number, y: number) => [number, number]): boolean {
    this.#safe = Math.max(0, this.#safe - dt); this.low = Math.max(0, this.low - dt);
    if (hands.turn || hands.climb || hands.roll) this.#steered = true;
    const { climb, bank: lean, pace, turn } = this.handling;
    this.speed = pace(this.speed, hands.throttle, Math.max(Math.abs(this.#bank), Math.abs(this.#pull) * lean * HARD), dt);
    const { across, size } = this.#model, wing = (across * size) / 2, round = limit((2 * Math.PI * 1.5 * wing) / this.speed, LOOP[0], LOOP[1]);
    if (hands.trick) this.trick(hands.trick);
    if (this.#trick) {
      this.#part += dt / (this.#trick === "loop" ? round : ROLL);
      if (this.#part >= 1) { this.#part = hands.trick === this.#trick ? this.#part - 1 : 0; this.#trick = hands.trick; }
    }
    const loop = this.#trick === "loop", [over, back] = this.#turned, does = this.#split ? "split" : this.#roll(dt, hands, loop);
    if (does === "split" && !this.#split) this.#dive((this.speed * round) / Math.PI);
    const split = this.#split;
    this.#bank = ease(this.#bank, loop || split ? 0 : (this.#steered ? hands.turn : 0.3) * lean, dt, 3.2);   // left alone it circles over where it began
    this.#pull = ease(this.#pull, does === "hard" ? Math.sign(this.#goal) * hands.climb : 0, dt, 6);
    if (split) {
      const was = split.turned;
      split.turned += ((2 * this.speed) / split.deep) * dt; this.#rest(dt);
      if (was < Math.PI / 2 && split.turned >= Math.PI / 2) { this.heading += Math.PI; this.#rolled = this.#goal = 0; }   // straight down: from here on it is the right way up, and goes back
      this.#pitch = split.turned < Math.PI / 2 ? -split.turned : Math.min(0, split.turned - Math.PI);
    } else this.heading -= (turn(this.#bank, this.speed) + turn(lean, this.speed) * HARD * this.#pull) * dt;
    const [x, y] = this.at, z = this.#level, go = [Math.cos(this.heading) * Math.cos(this.#pitch), Math.sin(this.heading) * Math.cos(this.#pitch)], ahead = (s: number): [number, number] => [x + go[0] * this.speed * s, y + go[1] * this.speed * s];
    this.#ground = ease(this.#ground, this.#groundAt(...ahead(0.8)), dt, 1.6);
    const risky = this.fragile && this.#steered && !this.#safe;   // left alone it looks after itself
    const floor = risky ? -Infinity : Math.max(this.#ground + LOW, Math.max(...[0, 0.5, 1, 1.6, 2.2].map(s => this.#topAt(...ahead(s), z + 60))) + CLEAR);
    const steers = !split && does === "climb" && hands.climb !== 0, wide = does === "barrel" ? this.speed * BARREL : 0;   // half as wide as the barrel it flies round
    if (split) this.#climbs = 0;
    else {
      const asked = steers ? hands.climb * climb : (this.#ground + this.up - z) * 1.4;
      this.#climbs = ease(this.#climbs, limit(Math.max(Math.min(asked, (this.#ground + HIGH - z) * 1.4), (floor - z) * 1.4), -this.speed * 0.45, this.speed * 0.7), dt, STOP);
      this.#pitch = ease(this.#pitch, limit((this.#climbs + wide * Math.sin(this.#rolled) * this.#rate) / this.speed, -PITCH, PITCH), dt, 5);
    }
    const [fx, fy] = ahead(dt * Math.cos(back)), aside = (wide * this.#rate * (1 - Math.cos(this.#rolled)) * dt) / 2, nx = fx + Math.sin(this.heading) * aside, ny = fy - Math.cos(this.heading) * aside;
    const next = z + (split ? Math.sin(this.#pitch) * this.speed : this.#climbs) * dt;
    this.#level = risky ? next : Math.max(next, this.#topAt(nx, ny, z + 30) + Math.max(3, wing * Math.abs(Math.sin(over + this.#rolled)) + 1));   // on its side a plane needs room for a wing
    if (steers || split) this.up = Math.min(HIGH, this.#level - this.#ground + this.#climbs / STOP);   // let go, it stays where it comes to a stop
    if (split && split.turned >= Math.PI) this.#split = null;
    this.#lift = loop ? Math.max(0, this.#lift + this.speed * Math.sin(back) * dt) : ease(this.#lift, wide * (1 - Math.cos(this.#rolled)), dt, wide ? 10 : 4);
    this.at = [nx, ny, this.#level + this.#lift];
    const [px, py] = this.#relief.px([nx, ny, this.#ground]), [dx, dy] = way(px, py);   // no further than the drawing reaches
    if (dx || dy) { const { ppm, squash } = this.#relief.plan; this.at[0] += dx / ppm; this.at[1] -= dy / ppm / squash; }
    this.#spin += dt * 23;
    if (!risky || !this.#touches()) return false;
    this.shatter();
    return true;
  }
  get #stand(): V { const [over, back] = this.#turned; return [this.heading, this.#pitch + back, this.#bank + this.#rolled + over]; }

  /** Whether its nose, tail, belly or a wing tip is in something. */
  #touches(): boolean {
    const { box: [[tail, nose], [right, left], [belly]], size } = this.#model, [f, l, t] = axes(...this.#stand);
    return [[nose * 0.9, 0, 0], [0, 0, belly * 0.8], [tail * 0.85, 0, 0], [0, left * 0.85, 0], [0, right * 0.85, 0]].some(([a, b, c]) => {
      const at = [0, 1, 2].map(j => this.at[j] + (f[j] * a + l[j] * b + t[j] * c) * size);
      return at[2] < (this.#relief.top(at[0], at[1], at[2] + TALL, at[2] - 3) ?? this.#ground - 15);
    });
  }
  /** Breaks up, on what it has hit or, `aloft`, in the air. */
  shatter(aloft = false) {
    const [x, y, z] = this.at, wet = !aloft && z < 14 && this.#wet(...this.#relief.px([x, y, 0]));
    this.crash.begin({ plane: this.#model, at: [x, y, z], go: this.go, stand: this.#stand, size: this.#model.size, on: aloft ? "air" : wet ? "water" : "land", calm: this.calm, heard: this.heard });
    this.broken = true; this.#trick = null; this.low = 0;
  }

  /** The pictures of the plane and its shadow. `light`: what the hour leaves of the colours, from 0 to 1. */
  draw(scale: number, resolution: number, light: number[], renderer: Renderer) {
    const { ppm, sun, rise } = this.#relief.plan, tile = this.#relief.size, [x, y, z] = this.at, { size, across } = this.#model, low = this.#ground - 60, shown = Math.max(size, LEAST / (across * ppm * scale));
    this.crash.draw(light, scale * resolution, scale, shown, renderer);
    this.#solid.view.visible = this.#solid.shadow.visible = !this.broken;
    if (this.broken) return;
    this.#solid.stand(...this.#stand, shown);
    this.#solid.draw({ at: this.at, low, light, density: scale * resolution, spin: this.#spin }, renderer);
    // what is needed next
    const [px, py] = this.#relief.px(this.at), deep = (z - low) / sun[2], end = this.#relief.px([x - sun[0] * deep, y - sun[1] * deep, low]);
    const [ax, ay] = this.#relief.px([x + Math.cos(this.heading) * this.speed * 4, y + Math.sin(this.heading) * this.speed * 4, z]), shade = [end[0] - px, end[1] - py + 60 * rise * ppm];
    for (const [qx, qy] of [[ax, ay], [ax + shade[0], ay + shade[1]]]) this.#relief.tile(Math.floor(qx / tile), Math.floor(qy / tile));
  }
}
