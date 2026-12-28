// Laps against the clock over the map, on one of the circuits (routes.ts), in a car of one's own (cars.ts) and
// against the best lap so far, which drives along as a ghost. How the car drives is in drive.ts, where the road lies in track.ts; here is what
// one sees and hears of it. Loaded only once someone races.
import { Container, Graphics, type Renderer, Sprite, Texture } from "pixi.js";
import { build, type Car } from "./cars.ts";
import { colourOf, type Picked } from "./chooser.ts";
import { mapFile } from "./data.ts";
import { Clock, Drive, type Hands, START } from "./drive.ts";
import { Engine } from "./engine.ts";
import { type CarId, CARS } from "./garage.ts";
import { Laps } from "./laps.ts";
import type { V } from "./pieces.ts";
import type { Relief } from "./relief.ts";
import { ROUTE_IDS, type RouteId } from "./routes.ts";
import { Solid } from "./solid.ts";
import { Track, type TrackData } from "./track.ts";

const SIZE = 1.4;                     // how much bigger than life the cars are
const LEAST = 30;                     // screen pixels from nose to tail, however far away one looks from
const SIDE = 128;                     // the pictures of the car and of its outline, in pixels
const COUNT = 3;                      // seconds to the start
const NOTE = 0.1;                     // seconds between two notes of where the car was
const MARKS = 700, PUFFS = 60, WORN = 25;   // pieces of tyre marks, clouds of smoke, and the seconds a mark lasts

/** A circuit, and the laps kept of it. */
export interface Course { id: RouteId; track: Track; laps: Laps }
/** What there is to say in the middle of the screen: seconds to go, the start, or how the lap was that has just ended. */
export type Call = { count: number } | { go: true } | { lap: number; better: number | null; place: number | null } | { wrong: true } | null;

export class Race {
  /** The cars, over everything. */
  readonly view = new Container();
  /** What lies on the road: the start line, barriers, tyre marks and shadows. */
  readonly ground = new Container();
  readonly courses: Course[];
  #course: Course;
  #relief: Relief;
  #drive: Drive;
  #clock: Clock;
  #car: Car;
  #solid: Solid;
  #ghost: Solid;
  #ghostCar: CarId;
  #furniture = new Container();
  #engine: Engine | null = null;
  #wait = COUNT;
  #held = true;
  #call: { what: Call; until: number } = { what: null, until: 0 };
  #now = 0;
  #way: number[] = [];
  #hands: Hands = { wheel: 0, gas: 0, brake: 0, slide: 0 };
  #lean = 0;
  #dive = 0;
  #look: [number, number] = [0, 0];
  #marks: { s: Sprite; born: number }[] = [];
  #mark = 0;
  #tyres: [number, number][] | null = null;
  #puffs: { s: Sprite; age: number; vx: number }[] = [];
  #beam = new Graphics();

  static async load(relief: Relief, route: RouteId, choice: Picked<CarId>): Promise<Race> {
    return new Race(relief, await Promise.all(ROUTE_IDS.map(async (id): Promise<Course> => {
      const res = await fetch(mapFile(`race/${id}.json`));
      if (!res.ok) throw new Error(`race/${id}.json: ${res.status}`);
      const track = new Track((await res.json()) as TrackData);
      return { id, track, laps: new Laps(track.mark) };
    })), route, choice);
  }

  private constructor(relief: Relief, courses: Course[], route: RouteId, choice: Picked<CarId>) {
    this.#relief = relief; this.courses = courses; this.#course = courses.find(c => c.id === route)!; this.#drive = new Drive(this.track, choice.id); this.#clock = new Clock(this.track);
    this.#car = build(choice.id, colourOf(CARS, choice)); this.#solid = new Solid(relief, this.#car.geometry, SIDE, 1);
    this.#ghostCar = choice.id; this.#ghost = new Solid(relief, build(this.#ghostCar, 0xffffff).geometry, SIDE, 2);
    const marks = new Container(), smoke = new Container();
    for (let i = 0; i < MARKS; i++) { const s = new Sprite(Texture.WHITE); s.anchor.set(0, 0.5); s.tint = 0x15181a; s.visible = false; marks.addChild(s); this.#marks.push({ s, born: 0 }); }
    for (let i = 0; i < PUFFS; i++) { const s = new Sprite(Texture.WHITE); s.anchor.set(0.5); s.tint = 0xe9e6df; s.visible = false; smoke.addChild(s); this.#puffs.push({ s, age: 9, vx: 0 }); }
    this.#beam.blendMode = "add";
    this.ground.addChild(this.#furniture, marks, this.#solid.shadow);
    this.view.addChild(this.#beam, this.#ghost.view, this.#solid.view, smoke);
    this.choose(route);
  }

  /** The chequered line at the start, and barriers where other roads leave the circuit. */
  #furnish(): Graphics {
    const g = new Graphics(), poly = (c: number, ...p: V[]) => g.poly(p.flatMap(q => this.#relief.px(q))).fill(c), { x, y, z, dx, dy, left, right } = this.track.at(0);
    const wide = Math.floor((left + right) / 0.8), on = (a: number, b: number): V => [x + dx * a + dy * (b * 0.8 - left), y + dy * a - dx * (b * 0.8 - left), z];
    for (let i = 0; i < wide; i++) for (let j = 0; j < 3; j++) poly((i + j) % 2 ? 0x1d2226 : 0xf7f5ee, on(j * 0.8, i), on(j * 0.8 + 0.8, i), on(j * 0.8 + 0.8, i + 1), on(j * 0.8, i + 1));
    const edge = (i: number, side: 0 | 1, out: number, up: number): V => { const p = this.track.point(i), a = this.track.point(i - 1), b = this.track.point(i + 1), l = Math.hypot(b.x - a.x, b.y - a.y), o = side ? p.right + out : -p.left - out; return [p.x + ((b.y - a.y) / l) * o, p.y - ((b.x - a.x) / l) * o, p.z + up]; };
    for (const [i, side] of [...this.track.walls].sort((a, b) => this.track.point(b[0]).y - this.track.point(a[0]).y)) {   // far ones first
      const red = i % 2, front = side === (edge(i, side, 1, 0)[1] < edge(i, side, 0, 0)[1] ? 1 : 0) ? 0.6 : 0.1;
      poly(red ? 0x9c2f2b : 0xb9bdbb, edge(i, side, front, 0), edge(i + 1, side, front, 0), edge(i + 1, side, front, 0.95), edge(i, side, front, 0.95));
      poly(red ? 0xd8453d : 0xf4f3ee, edge(i, side, 0.1, 0.95), edge(i + 1, side, 0.1, 0.95), edge(i + 1, side, 0.6, 0.95), edge(i, side, 0.6, 0.95));
    }
    return g;
  }

  get route() { return this.#course.id; }
  get track() { return this.#course.track; }
  get laps() { return this.#course.laps; }
  /** Onto another circuit, waiting at its start line. */
  choose(route: RouteId) {
    this.#course = this.courses.find(c => c.id === route)!; this.#drive = new Drive(this.track, this.#drive.id);
    for (const g of this.#furniture.removeChildren()) g.destroy();
    this.#furniture.addChild(this.#furnish());
    for (const { s } of this.#marks) s.visible = false;
    this.#haunt(); this.hold();
  }
  /** The ghost drives what the fastest lap was driven in. */
  #haunt() { const car = this.laps.best?.car; if (car && car !== this.#ghostCar) { this.#ghostCar = car; this.#ghost.wear(build(car, 0xffffff).geometry); } }

  wear(choice: Picked<CarId>) {
    this.#car = build(choice.id, colourOf(CARS, choice)); this.#solid.wear(this.#car.geometry);
    if (choice.id !== this.#drive.id) { this.#drive.id = choice.id; if (!this.#held) this.start(); }   // another car, another lap
  }
  portrait(id: CarId, colour: number, wide: number, high: number, renderer: Renderer) { return this.#solid.portrait(build(id, colour).geometry, wide, high, renderer); }

  /** The heights round the start are here. */
  ready() { const { x, y, z } = this.track.at(START); return this.#relief.ready(...this.#relief.px([x, y, z])); }
  /** At the line until the race is started. */
  hold() { this.#line(); this.#held = true; }
  /** Back to the line, and counting down. */
  start() { this.#line(); this.#held = false; this.#engine?.beep(false); }
  #line() {
    this.#drive.put(START); this.#clock = new Clock(this.track); this.#wait = COUNT; this.#call = { what: null, until: 0 }; this.#way = []; this.#tyres = null; this.#look = [0, 0]; this.#lean = this.#dive = 0;
  }
  set sound(on: boolean) { if (on) this.#engine ??= new Engine(); if (this.#engine) this.#engine.on = on; }

  get time() { return this.#clock.time; }
  get last() { return this.#clock.last; }
  get lap() { return this.#clock.laps + 1; }
  /** Metres a second. */
  get speed() { return Math.abs(this.#drive.speed); }
  get call(): Call { return this.#held ? null : this.#wait > 0 ? { count: Math.ceil(this.#wait) } : this.#drive.wrong ? { wrong: true } : this.#now < this.#call.until ? this.#call.what : null; }
  /** A circuit in map pixels. */
  lineOf({ track }: Course): [number, number][] { return Array.from({ length: Math.floor(track.points / 4) }, (_, i) => { const { x, y, z } = track.point(i * 4); return this.#relief.px([x, y, z]); }); }
  /** Where the car is and where the ghost, in map pixels. */
  get car(): [number, number] { return this.#relief.px([...this.#drive.now, this.#drive.z]); }
  get rival(): [number, number] | null { const g = this.#then(); return g && this.#relief.px([g[0], g[1], g[2]]); }
  /** The part of the map that is closed to traffic (life.ts). */
  get closed() {
    const cell = 24, cells = new Set<string>();
    for (let s = 0; s < this.track.long; s += 2) { const { x, y, z, dx, dy, left, right } = this.track.at(s); for (let o = -left - 3; o <= right + 3; o += 2) { const [px, py] = this.#relief.px([x + dy * o, y - dx * o, z]); cells.add(`${Math.floor(px / cell)}_${Math.floor(py / cell)}`); } }
    return { cell, cells };
  }
  /** Where the view should be: ahead of the car, the further the faster it goes, but no more than this far. */
  middle(far: [number, number]): [number, number] {
    const [x, y] = this.car;
    return [x + Math.min(far[0], Math.max(-far[0], this.#look[0])), y + Math.min(far[1], Math.max(-far[1], this.#look[1]))];
  }

  /** Where the best lap was at this moment of it: x, y, z and heading. */
  #then(): [number, number, number, number] | null {
    const { way } = this.laps;
    if (this.#wait > 0) return null;
    const at = this.time / NOTE, i = Math.floor(at) * 4, t = at - Math.floor(at);
    if (i + 7 >= way.length) return null;
    const mix = (k: number) => way[i + k] + (way[i + 4 + k] - way[i + k]) * t, turn = ((((way[i + 7] - way[i + 3]) / 100 + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    return [mix(0) / 10, mix(1) / 10, mix(2) / 10, way[i + 3] / 100 + turn * t];
  }

  go(dt: number, hands: Hands) {
    this.#relief.tick(); this.#now += dt; this.#hands = hands;
    const d = this.#drive, { ppm, squash, rise } = this.#relief.plan;
    if (this.#held) { /* waiting for the word */ }
    else if (this.#wait > 0) {
      const was = Math.ceil(this.#wait); this.#wait -= dt;
      if (this.#wait <= 0) { this.#engine?.beep(true); this.#call = { what: { go: true }, until: this.#now + 0.9 }; } else if (Math.ceil(this.#wait) < was) this.#engine?.beep(false);
    } else d.go(dt, hands, step => {
      if (this.#way.length / 4 <= this.time / NOTE) this.#note();
      if (!this.#clock.tick(step, d.gone)) return;
      const time = this.last!, better = this.laps.best && time - this.laps.best.time;
      this.#note(); this.laps.add(time, d.id, this.#way); this.#haunt();
      this.#call = { what: { lap: time, better, place: this.laps.last!.place }, until: this.#now + 3.5 };
      this.#way = [];
    });
    const ease = (from: number, to: number, pace: number) => from + (to - from) * (1 - Math.exp(-dt * pace)), slip = Math.min(1, Math.abs(d.aside) / 6);
    this.#lean = ease(this.#lean, Math.min(1, d.speed / 25) * d.steered * 0.07, 8); this.#dive = ease(this.#dive, (hands.gas ? 0.02 : 0) - (hands.brake && d.speed > 2 ? 0.035 : 0), 8);
    const vx = Math.cos(d.heading) * d.speed, vy = Math.sin(d.heading) * d.speed;
    this.#look = [ease(this.#look[0], vx * ppm * 0.75, 2.2), ease(this.#look[1], -(vy * squash + d.speed * d.climb * rise) * ppm * 0.75, 2.2)];
    this.#engine?.run(d.speed, this.#wait > 0 ? 0 : hands.gas, d.scraping ? 0.6 : slip > 0.25 ? slip : 0, d.id === "t10x" || d.id === "t10f");
    if (d.hit > 2.5) { this.#engine?.bump(Math.min(1, d.hit / 22)); for (let k = 0; k < Math.min(8, d.hit / 2); k++) this.#puff(); }
    d.hit = 0;
    this.#skid(slip > 0.3 || (hands.brake > 0 && d.speed > 14 && Math.abs(d.aside) > 0.6));
    for (const p of this.#puffs) { p.age += dt; p.s.visible = p.age < 0.7; if (p.s.visible) { p.s.setSize(Math.round(4 + p.age * 14)); p.s.alpha = 0.45 * (1 - p.age / 0.7); p.s.x += p.vx * dt; p.s.y -= 14 * dt; } }
    for (const m of this.#marks) if (m.s.visible) { const left = 1 - (this.#now - m.born) / WORN; m.s.alpha = 0.42 * Math.min(1, left * 3); m.s.visible = left > 0; }
  }
  #note() { const d = this.#drive; this.#way.push(Math.round(d.x * 10), Math.round(d.y * 10), Math.round(d.z * 10), Math.round(d.heading * 100)); }

  /** Marks of the back wheels on the road, from where they last were, and smoke behind them. */
  #skid(on: boolean) {
    if (!on) { this.#tyres = null; return; }
    const d = this.#drive, c = Math.cos(d.heading), s = Math.sin(d.heading), back = -this.#car.long * 0.3 * SIZE, out = this.#car.wide * 0.42 * SIZE;
    const now = [-1, 1].map(k => this.#relief.px([d.x + c * back - s * out * k, d.y + s * back + c * out * k, d.z])), was = this.#tyres;
    if (was && Math.hypot(now[0][0] - was[0][0], now[0][1] - was[0][1]) < 4) return;
    this.#tyres = now;
    if (!was || Math.hypot(now[0][0] - was[0][0], now[0][1] - was[0][1]) > 60) return;
    now.forEach((p, k) => {
      const high = this.#relief.high(...p), q = was[k];
      if (high !== null && high > d.z + 1) return;   // behind a tree or a house
      const m = this.#marks[this.#mark++ % MARKS]; m.born = this.#now; m.s.visible = true; m.s.position.set(...q); m.s.setSize(Math.hypot(p[0] - q[0], p[1] - q[1]) + 0.5, 1.8); m.s.rotation = Math.atan2(p[1] - q[1], p[0] - q[0]);
    });
    if (Math.random() < 0.5) this.#puff();
  }
  #puff() {
    const p = this.#puffs.find(q => q.age > 0.7); if (!p) return;
    const d = this.#drive, back = -this.#car.long * 0.4 * SIZE, [x, y] = this.#relief.px([d.x + Math.cos(d.heading) * back + Math.random() * 2 - 1, d.y + Math.sin(d.heading) * back + Math.random() * 2 - 1, d.z + 0.4]);
    p.age = 0; p.vx = Math.random() * 16 - 8; p.s.position.set(Math.round(x), Math.round(y));
  }

  /** `light`: what the hour leaves of the colours; `night`: from 0 to 1. */
  draw(scale: number, resolution: number, light: number[], night: number, renderer: Renderer) {
    const d = this.#drive, { ppm } = this.#relief.plan, density = scale * resolution, size = Math.max(SIZE, LEAST / (this.#car.long * ppm * scale)), at: V = [...d.now, d.z + 0.05], ghost = this.#then();
    this.#solid.stand(d.heading, Math.atan(d.climb) + this.#dive, this.#lean, size);
    this.#solid.draw({ at, low: d.z - 25, light: light.map(v => v + (1 - v) * 0.35), density, glow: this.#hands.brake ? 1.1 : night > 0.5 ? 0.8 : 0 }, renderer);
    this.#ghost.view.visible = !!ghost && Math.hypot(ghost[0] - d.x, ghost[1] - d.y) > 1.5;
    if (ghost && this.#ghost.view.visible) { this.#ghost.stand(ghost[3], 0, 0, size); this.#ghost.draw({ at: [ghost[0], ghost[1], ghost[2] + 0.05], low: ghost[2], light, density }, renderer); }
    this.#beam.clear();
    if (night > 0.05) {
      const c = Math.cos(d.heading), s = Math.sin(d.heading), p = (a: number, b: number) => this.#relief.px([d.x + c * a - s * b, d.y + s * a + c * b, d.z + a * d.climb]);
      for (const [far, wide] of [[16, 3], [26, 4.6]]) this.#beam.poly([p(3, 0.9), p(far, wide), p(far + 2, 0), p(far, -wide), p(3, -0.9)].flat()).fill({ color: 0xffe9b0, alpha: 0.13 * night });
    }
    // what is needed next
    const ahead = this.track.at(d.gone + Math.max(40, d.speed * 3)), [ax, ay] = this.#relief.px([ahead.x, ahead.y, ahead.z]), tile = this.#relief.size;
    this.#relief.tile(Math.floor(ax / tile), Math.floor(ay / tile));
  }
}
