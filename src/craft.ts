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
/** What the pilot does, from -1 to 1, and the trick asked for as long as its key is down. */
export interface Hands { turn: number; climb: number; throttle: number; trick: Trick | null }
/** What a kind of plane can do. `cruise`: metres a second to begin with; `climb`: metres a second it changes its height by; `bank`: radians it leans into a turn at most;
 * `pace`: its speed a moment later; `turn`: radians a second it comes round at that bank and speed. */
export interface Handling { cruise: number; climb: number; bank: number; pace(speed: number, throttle: number, bank: number, dt: number): number; turn(bank: number, speed: number): number }

const LEAST = 64;                             // screen pixels from tip to tip, however far away one looks from
const LOW = 20, HIGH = 250;                   // metres above the ground
const PITCH = 0.4;                            // radians, at most
const ROLL = 1.1, LOOP = [2.4, 4.5];          // seconds a trick takes; a loop is as wide as the plane needs, within these
const CLEAR = 9;                              // metres kept over roofs and treetops by a plane that cannot crash
const DEEP = -60, OVER = 14;                  // how far under the ground one may steer for, to hit it, and metres over the roofs round about at the start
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
  /** Metres a second, and the metres over the ground asked for. */
  speed: number;
  up = 0;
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
    this.#level = this.at[2]; this.#lift = 0; this.#trick = null;
  }
  /** As if new: level, at its usual speed, and looking after itself until somebody steers. */
  settle() { this.speed = this.handling.cruise; this.#bank = this.#pitch = 0; this.#steered = false; }
  /** Begins a trick, unless one is still going on. */
  trick(t: Trick) { if (!this.#trick && !this.broken) { this.#trick = t; this.#part = 0; } }
  /** How far the trick has turned the plane: round its length, to the right, and nose up. */
  get #turned(): [number, number] {
    const a = this.#part * 2 * Math.PI, t = a - 0.35 * Math.sin(a);   // slower at both ends
    return this.#trick === "loop" ? [0, t] : [this.#trick === "left" ? -t : this.#trick ? t : 0, 0];
  }
  get rolling() { return this.#trick === "left" || this.#trick === "right"; }
  /** Metres over the ground, for the pilot. */
  get height() { return Math.max(0, this.at[2] - this.#ground); }
  get ground() { return this.#ground; }
  /** Metres a second each way. */
  get go(): V { const c = Math.cos(this.#pitch); return [Math.cos(this.heading) * c * this.speed, Math.sin(this.heading) * c * this.speed, Math.sin(this.#pitch) * this.speed]; }

  /** `way`: how far a map pixel is from the open part of the map. True if it has just hit something. */
  fly(dt: number, hands: Hands, way: (x: number, y: number) => [number, number]): boolean {
    this.#safe = Math.max(0, this.#safe - dt);
    if (hands.turn || hands.climb) this.#steered = true;
    const { climb, bank: lean, pace, turn } = this.handling;
    this.speed = pace(this.speed, hands.throttle, this.#bank, dt);
    this.up = limit(this.up + hands.climb * dt * climb, this.fragile ? DEEP : LOW, HIGH);
    const { across, size } = this.#model, wing = (across * size) / 2;
    if (hands.trick) this.trick(hands.trick);
    if (this.#trick) {
      this.#part += dt / (this.#trick === "loop" ? limit((2 * Math.PI * 1.5 * wing) / this.speed, LOOP[0], LOOP[1]) : ROLL);
      if (this.#part >= 1) { this.#part = hands.trick === this.#trick ? this.#part - 1 : 0; this.#trick = hands.trick; }
    }
    const loop = this.#trick === "loop", [over, back] = this.#turned;
    this.#bank = ease(this.#bank, loop ? 0 : (this.#steered ? hands.turn : 0.3) * lean, dt, 3.2);   // left alone it circles over where it began
    this.heading -= turn(this.#bank, this.speed) * dt;
    const [x, y] = this.at, z = this.#level, go = [Math.cos(this.heading) * Math.cos(this.#pitch), Math.sin(this.heading) * Math.cos(this.#pitch)], ahead = (s: number): [number, number] => [x + go[0] * this.speed * s, y + go[1] * this.speed * s];
    this.#ground = ease(this.#ground, this.#groundAt(...ahead(0.8)), dt, 1.6);
    const risky = this.fragile && this.#steered && !this.#safe;   // left alone it looks after itself
    const top = risky ? -Infinity : Math.max(...[0, 0.5, 1, 1.6, 2.2].map(s => this.#topAt(...ahead(s), z + 60))) + CLEAR, want = Math.max(this.#ground + this.up, top);
    const rate = limit((want - z) * 1.4, -this.speed * 0.45, this.speed * 0.7), was = rate / this.speed;
    this.#pitch = ease(this.#pitch, limit(was, -PITCH, PITCH), dt, 5);
    const [nx, ny] = ahead(dt * Math.cos(back));
    this.#level = risky ? z + rate * dt : Math.max(z + rate * dt, this.#topAt(nx, ny, z + 30) + Math.max(3, wing * Math.abs(Math.sin(over)) + 1));   // on its side a plane needs room for a wing
    this.#lift = loop ? Math.max(0, this.#lift + this.speed * Math.sin(back) * dt) : ease(this.#lift, 0, dt, 4);
    this.at = [nx, ny, this.#level + this.#lift];
    const [px, py] = this.#relief.px([nx, ny, this.#ground]), [dx, dy] = way(px, py);   // no further than the drawing reaches
    if (dx || dy) { const { ppm, squash } = this.#relief.plan; this.at[0] += dx / ppm; this.at[1] -= dy / ppm / squash; }
    this.#spin += dt * 23;
    if (!risky || !this.#touches()) return false;
    this.shatter();
    return true;
  }
  get #stand(): V { const [over, back] = this.#turned; return [this.heading, this.#pitch + back, this.#bank + over]; }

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
    this.broken = true; this.#trick = null;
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
