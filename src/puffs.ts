// Clouds of fire, smoke, dust and spray over the drawing, sparks and drops too: round, in its own pixels, going through colours as they age.
import { Container, Sprite, Texture } from "pixi.js";
import type { V } from "./pieces.ts";
import type { Relief } from "./relief.ts";

const BLOB = 16;   // the pixels each is drawn in
export const FIRE = [0xfffbe0, 0xffe27a, 0xffb02e, 0xf4701f, 0xb8381c, 0x54403a, 0x3b3735], SMOKE = [0x2f2c2b, 0x3a3736, 0x4b4745, 0x625e5b, 0x7c7874], SPRAY = [0xffffff, 0xe9f7fa, 0xbfe4ee, 0x9bd3e2], SPARK = [0xfff3b0, 0xffc04a, 0xff7a1f], FLARE = [0xffffff, 0xfff6c8, 0xffd76a], DUST = [0xd9ccb4, 0xc7b99f, 0xb8ab94], TRAIL = [0xffffff, 0xf1f1ef, 0xdcdcda, 0xc6c7c8];
const LAYERS = [DUST, SPRAY, TRAIL, SMOKE, FIRE, SPARK, FLARE];   // what covers what
export const any = (a: number, b: number) => a + Math.random() * (b - a);

/** Where it begins, give or take `spread` metres, and goes, in metres a second; how it grows, in map pixels; how fast it falls, or rises if below 0. */
export interface Puff { ramp: number[]; life: number; from: number; to: number; at: V; go: V; heavy?: number; spread?: number }
interface Cloud { s: Sprite; at: V; go: V; age: number; life: number; from: number; to: number; ramp: number[]; heavy: number }

/** A round cloud with a lit top and a dark foot, for any colour. */
export function blob(): Texture {
  const c = new OffscreenCanvas(BLOB, BLOB), g = c.getContext("2d")!, r = BLOB / 2;
  for (let y = 0; y < BLOB; y++) for (let x = 0; x < BLOB; x++) {
    const dx = x + 0.5 - r, dy = y + 0.5 - r, far = Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 5) * 0.5;
    if (far > r - 0.4) continue;
    const l = (-dx * 0.5 - dy) / r; g.fillStyle = l > 0.35 ? "#fff" : l > -0.4 ? "#e2e2e2" : "#bcbcbc"; g.fillRect(x, y, 1, 1);
  }
  const t = Texture.from(c); t.source.scaleMode = "nearest";
  return t;
}

export class Puffs {
  readonly view = new Container();
  /** None sinks below this height. */
  floor = -Infinity;
  #relief: Relief;
  #all: Cloud[] = [];
  /** `most`: how many there can be at a time. */
  constructor(relief: Relief, most: number) {
    this.#relief = relief; this.view.sortableChildren = true;
    const cloud = blob();
    for (let i = 0; i < most; i++) { const s = new Sprite(cloud); s.anchor.set(0.5); s.visible = false; this.view.addChild(s); this.#all.push({ s, at: [0, 0, 0], go: [0, 0, 0], age: 1, life: 0, from: 0, to: 0, ramp: FIRE, heavy: 0 }); }
  }
  add({ ramp, life, from, to, at: [x, y, z], go, heavy = 0, spread = 0 }: Puff) {
    const p = this.#all.find(q => q.age >= q.life); if (!p) return;
    p.s.zIndex = LAYERS.indexOf(ramp);
    Object.assign(p, { ramp, life, from, to, heavy, age: 0, go: [...go], at: [x + any(-spread, spread), y + any(-spread, spread), z] } satisfies Partial<Cloud>);
  }
  clear() { for (const p of this.#all) { p.age = p.life; p.s.visible = false; } }
  tick(dt: number) {
    for (const p of this.#all) {
      if (p.age >= p.life) continue;
      p.age += dt; p.go[2] -= p.heavy * dt;
      const slow = Math.exp(-dt * (p.heavy > 0 ? 0.4 : 2.1)); p.go[0] *= slow; p.go[1] *= slow;
      p.at = [p.at[0] + p.go[0] * dt, p.at[1] + p.go[1] * dt, Math.max(this.floor, p.at[2] + p.go[2] * dt)];
    }
  }
  /** `light`: what the hour leaves of the colours, from 0 to 1; fire and sparks keep theirs. */
  draw(light: number[], scale: number) {
    const big = Math.max(1, 0.55 / scale), dim = (c: number) => [16, 8, 0].reduce((s, k, i) => (s << 8) | Math.round(((c >> k) & 255) * light[i]), 0);
    for (const p of this.#all) {
      const t = p.age / p.life;
      p.s.visible = t < 1;
      if (t >= 1) continue;
      const [x, y] = this.#relief.px(p.at), c = p.ramp[Math.min(p.ramp.length - 1, Math.floor(t * p.ramp.length))];
      p.s.position.set(Math.round(x), Math.round(y)); p.s.setSize(Math.round((p.from + (p.to - p.from) * Math.sqrt(t)) * big)); p.s.tint = p.ramp === FIRE || p.ramp === SPARK || p.ramp === FLARE ? c : dim(c); p.s.alpha = Math.min(1, (1 - t) * 2.6) * (p.ramp === SMOKE ? 0.82 : 1);
    }
  }
}
