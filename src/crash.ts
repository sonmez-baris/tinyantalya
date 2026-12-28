// A plane that hits something: it breaks into its larger parts, which tumble down over roofs and ground, in a ball of fire under black smoke;
// into water it goes with a splash. Everything in the drawing's own pixels, and nothing of it stays for long.
import { Container, type Renderer, Sprite } from "pixi.js";
import { audio, noise } from "./engine.ts";
import { shards, type V } from "./pieces.ts";
import type { Plane } from "./planes.ts";
import { any, blob, DUST, FIRE, Puffs, SMOKE, SPARK, SPRAY } from "./puffs.ts";
import type { Relief } from "./relief.ts";
import { axes, Solid } from "./solid.ts";

const SIDE = 224;                              // the pictures of a part, in pixels
const FALL = 17, BOUNCE = 0.34;                // metres a second gained each second, and what a bounce leaves of the speed
const LYING = 7, SMOKING = 6.5, BURNING = 3;   // seconds the parts are seen, and the place smokes and burns

interface Shard { solid: Solid; at: V; go: V; turn: V; spin: V; half: number; still: boolean; gone: boolean }

/** `at`: where the plane is, `go`: metres a second each way, `stand`: its heading, pitch and bank; `size`: how much bigger than life it is drawn; `on`: what it has hit, "air" if it was shot down. `calm`: no flash and no shaking. */
export interface Hit { plane: Plane; at: V; go: V; stand: V; size: number; on: "land" | "water" | "air"; calm: boolean; heard: boolean }

export class Crash {
  /** Parts, fire and smoke, over everything. */
  readonly view = new Container();
  /** Shadows and the burnt patch, on the drawing. */
  readonly ground = new Container();
  /** How hard the picture shakes, from 1 down to 0. */
  shake = 0;
  #relief: Relief;
  #shards: Shard[] = [];
  #spare: Solid[] = [];
  #puffs: Puffs;
  #burnt: Sprite;
  #flash: Sprite;
  #site: V = [0, 0, 0];
  #size = 1;
  #age = Infinity;
  #on: Hit["on"] = "land";
  #owed = 0;   // clouds still to be let go

  constructor(relief: Relief) {
    this.#relief = relief;
    const cloud = blob(), sprite = (into: Container) => { const s = new Sprite(cloud); s.anchor.set(0.5); s.visible = false; into.addChild(s); return s; };
    const parts = new Container(), shadows = new Container();
    this.#puffs = new Puffs(relief, 300);
    this.#burnt = sprite(this.ground); this.#burnt.tint = 0x2a2422; this.ground.addChild(shadows);
    this.view.addChild(parts, this.#puffs.view);
    this.#flash = sprite(this.view); this.#flash.blendMode = "add"; this.#flash.tint = 0xffd890;
    this.#parts = parts; this.#shadows = shadows;
  }
  #parts: Container;
  #shadows: Container;

  begin({ plane, at, go, stand, size, on, calm, heard }: Hit) {
    const wet = on === "water", aloft = on === "air";
    this.clear();
    const reach = plane.across * size, top = this.#relief.top(at[0], at[1], at[2] + reach, at[2] - reach), pose = axes(...stand);
    this.#site = [at[0], at[1], wet ? 0 : aloft ? at[2] : Math.max(at[2] - reach * 0.3, Math.min(at[2] + 2, top ?? at[2]))]; this.#age = 0; this.#on = on; this.#puffs.floor = aloft ? -Infinity : this.#site[2] - 2; this.#owed = 0; this.#size = Math.min(1.9, Math.max(0.9, reach / 26)); this.shake = calm ? 0 : 1;
    for (const { geometry, middle, half } of shards(plane, at => this.#side(at))) {
      const solid = this.#spare.pop() ?? new Solid(this.#relief, geometry, SIDE), out = [0, 1, 2].map(j => (middle[0] * pose[0][j] + middle[1] * pose[1][j] + middle[2] * pose[2][j]) * size) as V;
      if (solid.worn !== geometry) solid.wear(geometry);
      this.#parts.addChild(solid.view); this.#shadows.addChild(solid.shadow); solid.view.visible = solid.shadow.visible = true;
      const l = Math.hypot(...out) || 1, blow = wet ? 5 : 13;
      this.#shards.push({ solid, at: [at[0] + out[0], at[1] + out[1], at[2] + out[2]], go: [go[0] * (aloft ? 0.6 : 0.22) + (out[0] / l) * blow + any(-4, 4), go[1] * (aloft ? 0.6 : 0.22) + (out[1] / l) * blow + any(-4, 4), Math.max(0, go[2]) * 0.2 + any(8, 17) * (wet || aloft ? 0.5 : 1)], turn: [...stand], spin: [any(-3, 3), any(-6, 6), any(-7, 7)], half: Math.min(1.6, half * size), still: false, gone: false });
    }
    const s = this.#size;
    if (wet) {
      for (let i = 0; i < 120; i++) { const a = any(0, 6.28), v = any(1, 13) * s; this.#puff(SPRAY, any(1.1, 2.3), any(5, 9) * s, any(12, 24) * s, [Math.cos(a) * v, Math.sin(a) * v, any(10, 36) * s], 26, 2.5); }
      for (const far of [11, 19]) for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.28; this.#puff(SPRAY, any(2, 3), 6 * s, 15 * s, [Math.cos(a) * far * s, Math.sin(a) * far * s, 0], 0, 1); }
    } else {
      for (let i = 0; i < 84; i++) { const a = any(0, 6.28), v = any(0, 21) * s; this.#puff(FIRE, any(0.7, 1.7), any(11, 18) * s, any(26, 48) * s, [Math.cos(a) * v, Math.sin(a) * v, any(1, 24) * s], -5, 3 * s); }
      for (let i = 0; i < 34; i++) { const a = any(0, 6.28), v = any(16, 40); this.#puff(SPARK, any(0.5, 1.2), 3, 2, [Math.cos(a) * v, Math.sin(a) * v, any(10, 34)], 30, 1); }
      if (!aloft) for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.28; this.#puff(DUST, any(0.8, 1.4), 7 * s, 20 * s, [Math.cos(a) * 19 * s, Math.sin(a) * 19 * s, 1], 0, 1); }
    }
    if (heard) this.#boom(wet);
  }
  /** Which larger part a place on the plane belongs to; its measures as shares of the plane's. */
  #side([x, y]: V) { return Math.abs(y) > 0.13 ? (y > 0 ? "left" : "right") : x > 0.18 ? "nose" : x > -0.2 ? "middle" : "tail"; }

  #puff(ramp: number[], life: number, from: number, to: number, go: V, heavy: number, spread: number) { const [x, y, z] = this.#site; this.#puffs.add({ ramp, life, from, to, at: [x, y, z + 0.5], go, heavy, spread }); }
  clear() {
    for (const { solid } of this.#shards) { solid.view.removeFromParent(); solid.shadow.removeFromParent(); this.#spare.push(solid); }
    this.#puffs.clear();
    this.#shards = []; this.#age = Infinity; this.shake = 0; this.#burnt.visible = this.#flash.visible = false;
  }

  tick(dt: number) {
    if (this.#age === Infinity) return;
    this.#age += dt; this.shake = Math.max(0, this.shake - dt * 1.7);
    for (const s of this.#shards) {
      if (s.gone || s.still) continue;
      s.go[2] -= FALL * dt;
      const [x, y, z] = s.at, nx = x + s.go[0] * dt, ny = y + s.go[1] * dt, nz = z + s.go[2] * dt, floor = this.#relief.top(nx, ny, z + 9, Math.min(z, nz) - 9) ?? (this.#age > 5 ? z : -Infinity);
      if (floor > z + 1.2) { s.go[0] *= -BOUNCE; s.go[1] *= -BOUNCE; s.at = [x, y, nz]; }   // against a wall
      else if (nz - s.half * 0.6 < floor) {
        if (floor < 0.6 && this.#on !== "land") { s.gone = true; s.solid.view.visible = s.solid.shadow.visible = false; continue; }
        const hard = -s.go[2]; s.go = [s.go[0] * 0.62, s.go[1] * 0.62, hard * BOUNCE]; s.spin = s.spin.map(v => v * 0.5) as V; s.at = [nx, ny, floor + s.half * 0.6];
        if (hard < 3.5) s.still = true;
      } else s.at = [nx, ny, nz];
      s.turn = s.turn.map((v, j) => v + s.spin[j] * dt) as V;
      if (this.#on === "air" && Math.random() < dt * 22) this.#puffs.add(Math.random() < 0.3 ? { ramp: FIRE, life: 0.5, from: 7, to: 10, at: s.at, go: [0, 0, 2] } : { ramp: SMOKE, life: any(1.2, 2), from: 6, to: 20, at: s.at, go: [0, 0, 3] });   // trailing smoke all the way down
    }
    // fire on the spot for a while, and smoke that drifts off with the wind from the sea
    if (this.#on === "land" && this.#age < SMOKING) {
      const s = this.#size, less = 1 - this.#age / SMOKING;
      for (this.#owed += dt * (10 + 14 * less); this.#owed > 1; this.#owed--) this.#puff(SMOKE, any(2.4, 3.8), any(11, 16) * s, any(32, 54) * s, [any(-1, 4), any(0, 3), any(8, 14)], -1, 2.2 * s);
      if (this.#age < BURNING && Math.random() < dt * 26) this.#puff(FIRE, any(0.5, 0.9), any(9, 13) * s, any(12, 18) * s, [any(-2, 2), any(-2, 2), any(3, 9)], -3, 1.6 * s);
    }
    this.#puffs.tick(dt);
    if (this.#age > Math.max(LYING, SMOKING + 3.5) * 1.6) this.clear();
  }

  /** `light`: what the hour leaves of the colours, from 0 to 1. */
  draw(light: number[], density: number, scale: number, size: number, renderer: Renderer) {
    if (this.#age === Infinity) return;
    const { squash } = this.#relief.plan, big = Math.max(1, 0.55 / scale);
    for (const s of this.#shards) {
      if (s.gone) continue;
      s.solid.view.visible = s.solid.shadow.visible = this.#age < LYING;
      if (this.#age >= LYING) { s.gone = true; continue; }
      s.solid.stand(...s.turn, size); s.solid.draw({ at: s.at, low: s.at[2] - 40, light, density }, renderer);
    }
    this.#puffs.draw(light, scale);
    const [sx, sy] = this.#relief.px(this.#site), glare = Math.max(0, 1 - this.#age / 0.28);
    this.#flash.visible = this.shake > 0 && glare > 0 && this.#on !== "water"; this.#flash.position.set(sx, sy); this.#flash.setSize(150 * this.#size * big * (1.5 - glare * 0.5)); this.#flash.alpha = glare * 0.75;
    this.#burnt.visible = this.#on === "land"; this.#burnt.position.set(Math.round(sx), Math.round(sy)); this.#burnt.setSize(58 * this.#size, 58 * this.#size * squash); this.#burnt.alpha = 0.5 * Math.min(1, this.#age * 4) * Math.max(0, 1 - this.#age / 15);
  }

  #boom(wet: boolean) {
    const to = audio(), t = to.currentTime, long = wet ? 1.1 : 2, s = to.createBufferSource(), f = to.createBiquadFilter(), g = to.createGain();
    s.buffer = noise(to); s.loop = true; f.type = "lowpass"; f.frequency.setValueAtTime(wet ? 3200 : 1500, t); f.frequency.exponentialRampToValueAtTime(wet ? 500 : 70, t + long); g.gain.setValueAtTime(wet ? 0.28 : 0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + long);
    s.connect(f); f.connect(g); g.connect(to.destination); s.start(t); s.stop(t + long);
    if (wet) return;
    const o = to.createOscillator(), h = to.createGain(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.7); h.gain.setValueAtTime(0.6, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.8); o.connect(h); h.connect(to.destination); o.start(t); o.stop(t + 0.8);
  }
}
