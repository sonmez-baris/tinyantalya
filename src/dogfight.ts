// A dogfight over the map: one's own fighter against another (jets.ts), each with a cannon (guns.ts), missiles (missiles.ts) and flares; the other is flown by an ace (ace.ts). Whoever is
// shot down or hits something comes back after a while, and the score goes on. Loaded only once someone fights.
import { Container, Graphics, type Renderer, Sprite, Texture } from "pixi.js";
import { Ace, type Weapons } from "./ace.ts";
import { BLUE, colourOf, type Picked, RED } from "./chooser.ts";
import { Craft, type Hands, limit } from "./craft.ts";
import { audio, heard, noise } from "./engine.ts";
import { Gun, lead, type Mark, passes, REACH, type Shot } from "./guns.ts";
import { JET_IDS, type JetId, JETS } from "./hardstand.ts";
import { cornerOf, handling, hidesOf, hullOf, jet } from "./jets.ts";
import { LOOSE, Missile, type Prey, Seeker } from "./missiles.ts";
import type { V } from "./pieces.ts";
import { any, FIRE, FLARE, Puffs, SMOKE, SPARK, TRAIL } from "./puffs.ts";
import type { Relief } from "./relief.ts";

const START = 85, APART = 800, WAIT = 4.5;    // metres over the ground and between the two at the start, and seconds until one comes back
const MINE = 7, HIS = 4.5, MEND = 0.3;        // what a hit takes from him and from me, and what shooting him down gives back, of a whole hull
const MISSILES = [4, 2], FLARES = [6, 2];     // that I start with, and he
const BLAST = [70, 48], AGAIN = 0.9;          // what my missile takes from him and his from me, and seconds between two of them
const BURNS = 2.2, DRAWS = 0.7;               // seconds a flare burns, and those in which it is hot enough to draw a missile off
const SKILL = 0.45, SHOTS = 140;
const LOUD = 0.5;

/** What has just happened, for the middle of the screen. */
export type News = "won" | "shot" | "hit" | "fooled" | "stopped" | null;
interface Flare extends Prey { left: number }

class Sounds {
  #out: GainNode; #air: BiquadFilterNode; #airGain: GainNode; #noise: AudioBuffer;
  constructor() {
    const to = audio(), s = to.createBufferSource(); this.#noise = noise(to); this.#out = to.createGain(); this.#out.gain.value = 0; this.#out.connect(to.destination);
    this.#air = to.createBiquadFilter(); this.#air.type = "lowpass"; this.#airGain = to.createGain(); this.#airGain.gain.value = 0; s.buffer = this.#noise; s.loop = true; s.connect(this.#air); this.#air.connect(this.#airGain); this.#airGain.connect(this.#out); s.start();
  }
  set on(on: boolean) { this.#out.gain.setTargetAtTime(on ? LOUD : 0, audio().currentTime, 0.05); heard(on); }
  run(speed: number, throttle: number) { const t = audio().currentTime; this.#air.frequency.setTargetAtTime(160 + speed * 5 + Math.max(0, throttle) * 420, t, 0.12); this.#airGain.gain.setTargetAtTime(0.16 + Math.max(0, throttle) * 0.16, t, 0.12); }
  hush() { this.#airGain.gain.setTargetAtTime(0, audio().currentTime, 0.1); }
  #burst(kind: BiquadFilterType, from: number, to: number, long: number, loud: number) {
    const c = audio(), t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.#noise; f.type = kind; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.001, t + long);
    s.connect(f); f.connect(g); g.connect(this.#out); s.start(t, Math.random() * 0.8, long);
  }
  shot(mine: boolean) { this.#burst("lowpass", mine ? 1500 : 800, 180, 0.09, mine ? 0.5 : 0.22); }
  launch() { this.#burst("bandpass", 700, 2400, 0.9, 0.9); }
  flare() { this.#burst("highpass", 1800, 3200, 0.45, 0.35); }
  blast(near: number) { this.#burst("lowpass", 900, 60, 1.1, 1.4 * near); }
  beep(pitch: number, long: number, loud: number) { const c = audio(), t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.value = pitch; g.gain.setValueAtTime(loud, t); g.gain.setTargetAtTime(0, t + long, 0.008); o.connect(g); g.connect(this.#out); o.start(t); o.stop(t + long + 0.06); }
  hit(mine: boolean) { this.#burst("bandpass", mine ? 2600 : 900, mine ? 1700 : 300, mine ? 0.07 : 0.16, mine ? 0.5 : 0.9); }
}

export class Dogfight {
  /** The planes, shots and signs, over everything. */
  readonly view = new Container();
  /** Shadows and burnt patches, on the drawing. */
  readonly ground = new Container();
  readonly me: Craft;
  readonly him: Craft;
  /** Times I have shot him down, and that I have been. */
  won = 0; lost = 0;
  /** What is left of the two hulls, from 1 down to 0. */
  mine = 1; his = 1;
  news: News = null;
  shake = 0;
  #relief: Relief;
  #id: JetId;
  #colour: number;
  #foe: JetId = "kaan";
  #ace = new Ace(SKILL, cornerOf("kaan"));
  #guns = [new Gun(true), new Gun(false)];
  #shots: Shot[] = [];
  #tracers: Sprite[] = [];
  #puffs: Puffs;
  #missiles: Missile[] = [];
  #flares: Flare[] = [];
  #stock = [[...MISSILES], [...FLARES]];   // what I have left, and he
  #seekers = [new Seeker(1.5, 0.36), new Seeker(1.8, 0.6)];
  #reload = [0, 0]; #hot = [0, 0];   // seconds until the next missile, and those my and his flares still draw missiles off
  #beep = 0;
  #darts = new Graphics();
  #signs = new Graphics();
  #sounds: Sounds | null = null;
  #heard = false;
  #wait = [0, 0];   // seconds until I am back, and he
  #told = 0;
  #throttle = [0, 0];
  #odd = 0;
  #on = false;   // whether there is a rival yet: before, one circles over the harbour and chooses a plane

  constructor(relief: Relief, choice: Picked<JetId>, wet: (px: number, py: number) => boolean) {
    this.#relief = relief; this.#id = choice.id; this.#colour = colourOf(JETS, choice);
    this.me = new Craft(relief, jet(choice.id, this.#colour), handling(choice.id), wet); this.him = new Craft(relief, jet(this.#foe, RED), handling(this.#foe, 0.85), wet); this.him.fragile = false;
    this.#puffs = new Puffs(relief, 460);
    const tracers = new Container();
    for (let i = 0; i < SHOTS; i++) { const s = new Sprite(Texture.WHITE); s.anchor.set(1, 0.5); s.visible = false; tracers.addChild(s); this.#tracers.push(s); }
    this.ground.addChild(this.me.shadow, this.him.shadow);
    this.view.addChild(this.#signs, this.#puffs.view, this.him.view, this.me.view, tracers, this.#darts);
  }
  wear(choice: Picked<JetId>) { this.#id = choice.id; this.#colour = colourOf(JETS, choice); this.me.wear(jet(choice.id, this.#colour)); this.me.handling = handling(choice.id); this.#arm(); }
  portrait(id: JetId, colour: number, wide: number, high: number, renderer: Renderer) { return this.me.portrait(jet(id, colour).geometry, wide, high, renderer); }
  /** The other side is red, unless I am. */
  #arm() { this.him.wear(jet(this.#foe, this.#colour === RED ? BLUE : RED)); }

  /** Over a map pixel, alone. */
  async start(px: number, py: number) {
    await this.#relief.ready(px, py);
    this.won = this.lost = 0; this.mine = 1; this.news = null; this.shake = 0; this.#shots = []; this.#missiles = []; this.#flares = []; this.#wait = [0, 0]; this.#puffs.clear(); this.me.crash.clear(); this.him.crash.clear();
    for (const g of this.#guns) g.reset();
    this.me.settle(); this.me.put(px, py, START); this.#arms(0); this.#on = false;
  }
  /** Here comes the rival. */
  begin() { this.#on = true; this.#send(); }
  #arms(side: 0 | 1) { this.#stock[0][side] = MISSILES[side]; this.#stock[1][side] = FLARES[side]; this.#seekers[side].part = this.#reload[side] = this.#hot[side] = 0; }
  /** Here he comes: from somewhere in front. */
  #send() {
    const { me, him } = this, way = me.heading + any(-0.7, 0.7), x = me.at[0] + Math.cos(way) * APART, y = me.at[1] + Math.sin(way) * APART;
    this.#foe = JET_IDS[Math.floor(Math.random() * JET_IDS.length)]; this.#arm(); him.handling = handling(this.#foe, 0.85); him.settle();
    him.put(...this.#relief.px([x, y, me.at[2]]), Math.max(50, me.height)); him.heading = way + Math.PI; this.his = 1; this.#guns[1].reset(); this.#arms(1); this.#seekers[1] = new Seeker(1.8 - Math.min(0.6, this.won * 0.08), 0.6);
    this.#ace = new Ace(limit(SKILL + this.won * 0.06 - this.lost * 0.04, 0.2, 0.95), cornerOf(this.#foe));
  }
  set sound(on: boolean) { this.#heard = on; if (on) this.#sounds ??= new Sounds(); if (this.#sounds) this.#sounds.on = on; }
  get heat() { return this.#guns[0].heat; }
  get jammed() { return this.#guns[0].jammed; }
  get missiles() { return this.#stock[0][0]; }
  get flares() { return this.#stock[1][0]; }
  /** Whether he is about to lock on to me. */
  get watched() { return !this.me.broken && this.#stock[0][1] > 0 && this.#seekers[1].part > 0.3; }
  /** The next missile to reach somebody. */
  #next(c: Craft): Missile | null { let best: Missile | null = null; for (const m of this.#missiles) if (m.prey === c && (!best || m.until(c) < best.until(c))) best = m; return best; }
  /** The missile that is after me: where on the map, in how many seconds it is here, and whether a flare would draw it off now. */
  get threat(): { px: [number, number]; until: number; loose: boolean } | null { const m = this.me.broken ? null : this.#next(this.me); if (!m) return null; const until = m.until(this.me); return { px: this.#relief.px(m.at), until, loose: until > LOOSE[0] && until < LOOSE[1] }; }
  /** Every missile in the air, for the radar: metres to the east and north of me, and whose. */
  get flying() { return this.#missiles.map(m => ({ x: m.at[0] - this.me.at[0], y: m.at[1] - this.me.at[1], mine: m.mine })); }

  go(dt: number, hands: Hands & Weapons, way: (x: number, y: number) => [number, number], fragile: boolean, calm: boolean) {
    const { me, him } = this;
    this.#relief.tick(); this.#puffs.tick(dt); this.#odd ^= 1; this.shake = Math.max(0, this.shake - dt * 2.2);
    if ((this.#told -= dt) <= 0) this.news = null;
    Object.assign(me, { fragile, calm, heard: this.#heard }); Object.assign(him, { calm, heard: this.#heard });
    if (!this.#on) { me.fly(dt, { turn: 0, climb: 0, throttle: 0, trick: null }, way); return; }
    for (const c of [me, him]) c.crash.tick(dt);
    if (me.broken) {
      if ((this.#wait[0] -= dt) <= 0) { me.settle(); me.put(...this.#relief.px(me.at), START); this.mine = 1; this.#guns[0].reset(); this.#arms(0); }
    } else if (me.fly(dt, hands, way)) this.#fall("hit");
    if (him.broken) { if ((this.#wait[1] -= dt) <= 0 && !me.broken) this.#send(); }
    const his = this.#ace.fly(dt, him, me.broken ? null : me, { locked: this.#seekers[1].locked, missiles: this.#stock[0][1], flares: this.#stock[1][1], threat: this.#next(him) });
    if (!him.broken) him.fly(dt, his, way);
    this.#throttle = [hands.throttle, his.throttle];

    const add = (l: Shot[], mine: boolean) => { if (l.length) this.#sounds?.shot(mine); for (const s of l) { if (this.#shots.length < SHOTS) this.#shots.push(s); this.#puffs.add({ ramp: FIRE, life: 0.09, from: 9, to: 5, at: s.at, go: mine ? me.go : him.go }); } };
    if (!me.broken) add(this.#guns[0].fire(dt, hands.fire, me, him.broken ? null : him, 0.012), true);
    if (!him.broken) add(this.#guns[1].fire(dt, his.fire, him, me.broken ? null : me, 0.05 - this.#ace.skill * 0.025), false);
    this.#shots = this.#shots.filter((s, i) => {
      const foe = s.mine ? him : me;
      if (!foe.broken && passes(s, foe, dt)) { this.#struck(s); return false; }
      s.at = [s.at[0] + s.go[0] * dt, s.at[1] + s.go[1] * dt, s.at[2] + s.go[2] * dt]; s.left -= dt;
      if (s.left <= 0) return false;
      if ((i & 1) !== this.#odd) return true;
      const top = this.#relief.top(s.at[0], s.at[1], s.at[2] + 70, s.at[2] - 2);   // houses and hills stop it
      if (top === null || top < s.at[2]) return true;
      for (let k = 0; k < 2; k++) this.#puffs.add({ ramp: SPARK, life: 0.3, from: 4, to: 2, at: s.at, go: [any(-9, 9), any(-9, 9), any(2, 14)], heavy: 30 });
      return false;
    });
    this.#arsenal(dt, hands, his);
    for (const [c, left, push] of [[me, this.mine, this.#throttle[0]], [him, this.his, this.#throttle[1]]] as [Craft, number, number][]) {
      if (c.broken) continue;
      const tail: V = [c.at[0] - Math.cos(c.heading) * 12, c.at[1] - Math.sin(c.heading) * 12, c.at[2]];
      if (push > 0) this.#puffs.add({ ramp: FIRE, life: 0.16, from: 7, to: 4, at: tail, go: [c.go[0] * 0.8, c.go[1] * 0.8, 0] });
      const gap = left < 0.3 ? 3.5 : 6;   // metres between two clouds of the smoke a damaged one trails
      if (left < 0.55) for (let d = Math.random() * gap; d < c.speed * dt; d += gap) this.#puffs.add({ ramp: left < 0.3 && Math.random() < 0.2 ? FIRE : SMOKE, life: any(0.6, 1), from: 7, to: 20, at: [tail[0] - Math.cos(c.heading) * d, tail[1] - Math.sin(c.heading) * d, tail[2]], go: [c.go[0] * 0.12, c.go[1] * 0.12, 3], spread: 0.8 });
    }
    if (me.broken) this.#sounds?.hush(); else this.#sounds?.run(me.speed, hands.throttle);
  }
  /** Whether nothing on the ground stands between two planes. */
  #clear(a: V, b: V) { for (let i = 1; i < 14; i++) { const [x, y, z] = [0, 1, 2].map(j => a[j] + ((b[j] - a[j]) * i) / 14); if ((this.#relief.top(x, y, z + 90, z) ?? -Infinity) > z) return false; } return true; }
  /** Everything about missiles and flares: locking on, letting go, flying, and going off. */
  #arsenal(dt: number, hands: Weapons, his: Weapons) {
    const both = [this.me, this.him], [arms, flares] = this.#stock;
    for (const i of [0, 1] as const) {
      const c = both[i], foe = both[1 - i], { missile, flare } = i ? his : hands, seeker = this.#seekers[i];
      this.#reload[i] -= dt; this.#hot[i] -= dt;
      if (c.broken) { seeker.part = 0; continue; }
      if (i === this.#odd) seeker.look(dt * 2, c, foe.broken || !arms[i] ? null : foe, hidesOf(i ? this.#id : this.#foe), () => this.#clear(c.at, foe.at));   // one of them each time
      if (missile && seeker.locked && arms[i] && this.#reload[i] <= 0) { arms[i]--; this.#reload[i] = AGAIN; this.#missiles.push(new Missile(c, foe, !i)); this.#sounds?.launch(); }
      if (flare && flares[i]) {
        flares[i]--; this.#hot[i] = DRAWS; this.#sounds?.flare();
        for (const s of [-1, 0, 1]) this.#flares.push({ at: [c.at[0], c.at[1], c.at[2] - 2], go: [c.go[0] * 0.45 + Math.sin(c.heading) * s * 22, c.go[1] * 0.45 - Math.cos(c.heading) * s * 22, s ? 2 : -6], left: BURNS });
      }
      if (this.#hot[i] > 0) for (const m of this.#missiles) { const t = m.prey === c ? m.until(c) : 0; if (t > LOOSE[0] && t < LOOSE[1]) { m.prey = this.#flares.at(-1 - Math.floor(Math.random() * 3)) ?? null; if (!i) this.#tell("fooled"); } }
    }
    this.#flares = this.#flares.filter(f => {
      f.left -= dt; const slow = Math.exp(-dt * 1.3); f.go = [f.go[0] * slow, f.go[1] * slow, f.go[2] - 9 * dt]; f.at = f.at.map((v, j) => v + f.go[j] * dt) as V;
      this.#puffs.add({ ramp: FLARE, life: 0.2, from: 26, to: 12, at: f.at, go: f.go });
      if (Math.random() < dt * 40) this.#puffs.add({ ramp: TRAIL, life: any(0.6, 1.1), from: 9, to: 22, at: f.at, go: [0, 0, 2] });
      return f.left > 0;
    });
    this.#missiles = this.#missiles.filter(m => {
      const from = m.at, prey = m.prey, is = m.fly(dt), top = this.#relief.top(m.at[0], m.at[1], m.at[2] + 80, m.at[2] - 2), wall = top !== null && top > m.at[2];
      if (is === "flying" && !wall) { const far = m.speed * dt; for (let d = Math.random() * 3; d < far; d += 3) this.#puffs.add({ ramp: TRAIL, life: any(0.8, 1.4), from: 10, to: 22, at: [0, 1, 2].map(j => from[j] - m.nose[j] * (5 - d)) as V, go: [0, 0, 1], spread: 0.4 }); return true; }
      this.#blast(is === "hit" && prey ? prey.at : m.at);
      if (is === "hit" && (prey === this.him || prey === this.me)) { if (!this.me.calm && prey === this.me) this.shake = 1; this.#harm(prey === this.him, BLAST[prey === this.him ? 0 : 1]); }
      else if (wall && prey === this.me) this.#tell("stopped");
      return false;
    });
    this.#beeps(dt);
  }
  #blast(at: V) {
    for (let k = 0; k < 40; k++) { const ramp = k < 14 ? FIRE : k < 28 ? SPARK : SMOKE, wild = ramp === SPARK ? 34 : 9; this.#puffs.add({ ramp, life: ramp === SPARK ? any(0.3, 0.7) : any(0.45, 1.1), from: ramp === SPARK ? 5 : 16, to: ramp === SPARK ? 2 : 34, at, go: [any(-wild, wild), any(-wild, wild), any(-wild * 0.6, wild)], heavy: ramp === SPARK ? 24 : 0, spread: 3 }); }
    this.#sounds?.blast(limit(1.2 - Math.hypot(at[0] - this.me.at[0], at[1] - this.me.at[1]) / 700, 0.15, 1));
  }
  /** What one hears in the cockpit: a missile coming, one's own lock, or his. */
  #beeps(dt: number) {
    if ((this.#beep -= dt) > 0 || !this.#heard || this.me.broken) return;
    const threat = this.threat, part = this.#seekers[0].part;
    if (threat) { this.#sounds?.beep(1560, 0.05, 0.16); this.#beep = limit(threat.until * 0.11, 0.09, 0.4); }
    else if (this.#seekers[0].locked) { this.#sounds?.beep(1080, 0.07, 0.07); this.#beep = 0.11; }
    else if (part > 0.05) { this.#sounds?.beep(760, 0.04, 0.07); this.#beep = 0.36 - part * 0.2; }
    else if (this.watched) { this.#sounds?.beep(480, 0.09, 0.1); this.#beep = 0.45; }
  }
  #struck(s: Shot) {
    const foe = s.mine ? this.him : this.me;
    for (let k = 0; k < 4; k++) this.#puffs.add({ ramp: k ? SPARK : FIRE, life: any(0.2, 0.4), from: k ? 4 : 9, to: k ? 2 : 14, at: foe.at, go: [foe.go[0] * 0.7 + any(-16, 16), foe.go[1] * 0.7 + any(-16, 16), any(-4, 14)], heavy: k ? 20 : 0, spread: 2.5 });
    this.#sounds?.hit(s.mine); this.#harm(s.mine, s.mine ? MINE : HIS);
    if (!s.mine && !this.me.calm) this.shake = Math.max(this.shake, 0.45);
  }
  /** `his`: whether it is he who is hit. */
  #harm(his: boolean, much: number) {
    if (his) { this.his -= much / hullOf(this.#foe); if (this.his <= 0) { this.his = 0; this.him.shatter(true); this.#drop(this.him); this.won++; this.mine = Math.min(1, this.mine + MEND); for (const [i, all] of [MISSILES[0], FLARES[0]].entries()) this.#stock[i][0] = Math.min(all, this.#stock[i][0] + 2); this.#tell("won"); this.#wait[1] = WAIT; } }
    else { this.mine -= much / hullOf(this.#id); if (this.mine <= 0) { this.mine = 0; this.me.shatter(true); this.#fall("shot"); } }
  }
  /** Nobody is after a wreck. */
  #drop(c: Craft) { for (const m of this.#missiles) if (m.prey === c) m.prey = null; }
  #fall(how: "hit" | "shot") { this.#drop(this.me); this.lost++; this.mine = 0; this.#wait[0] = WAIT; this.#tell(how); }
  #tell(n: News) { this.news = n; this.#told = 3; }

  #px(c: Mark) { return this.#relief.px(c.at); }
  /** Where the view should be, at most `far` map pixels from me: ahead, and a little towards him. */
  middle(far: [number, number]): [number, number] {
    const a = this.#px(this.me), { ppm, squash, rise } = this.#relief.plan; if (this.me.broken) return a;
    const b = this.foe?.px ?? a, go = this.me.go, d = [go[0] * ppm * 0.62 + limit((b[0] - a[0]) * 0.24, -far[0] * 0.6, far[0] * 0.6), -(go[1] * squash + go[2] * rise) * ppm * 0.62 + limit((b[1] - a[1]) * 0.24, -far[1] * 0.6, far[1] * 0.6)];
    return [a[0] + limit(d[0], -far[0], far[0]), a[1] + limit(d[1], -far[1], far[1])];
  }
  /** The other one, if he is there: where on the map he is, how many metres away and how much higher than I am. */
  get foe(): { px: [number, number]; far: number; above: number } | null { const { me, him } = this; return him.broken || !this.#on ? null : { px: this.#px(him), far: Math.hypot(him.at[0] - me.at[0], him.at[1] - me.at[1]), above: him.at[2] - me.at[2] }; }

  /** `light`: what the hour leaves of the colours, from 0 to 1. */
  draw(scale: number, resolution: number, light: number[], renderer: Renderer) {
    const { me, him } = this, g = this.#signs.clear(), one = 1 / scale;
    him.view.visible = him.shadow.visible = this.#on; if (this.#on) him.draw(scale, resolution, light, renderer); me.draw(scale, resolution, light, renderer); this.#puffs.draw(light, scale);
    this.#tracers.forEach((t, i) => {
      const s = this.#shots[i];
      t.visible = !!s; if (!s) return;
      const [x, y] = this.#relief.px(s.at), [bx, by] = this.#relief.px([s.at[0] - s.go[0] * 0.02, s.at[1] - s.go[1] * 0.02, s.at[2] - s.go[2] * 0.02]), high = this.#relief.high(x, y);
      t.visible = high === null || high < s.at[2] + 3;   // not through what stands before it
      t.position.set(x, y); t.setSize(Math.max(16, Math.hypot(x - bx, y - by)), Math.max(2.4, 1.8 * one)); t.rotation = Math.atan2(y - by, x - bx); t.tint = s.mine ? 0xfff0a0 : 0xff8c5a;
    });
    this.#darts.clear();
    for (const m of this.#missiles) {
      const [x, y] = this.#relief.px(m.at), high = this.#relief.high(x, y); if (high !== null && high > m.at[2] + 4) continue;   // behind a house
      const l = Math.max(5.5, 22 / (scale * this.#relief.plan.ppm)), end = (k: number) => this.#relief.px(m.at.map((v, j) => v - m.nose[j] * l * k) as V), wide = Math.max(7, 4.6 * one);
      this.#darts.moveTo(...end(1.7)).lineTo(...end(1)).stroke({ color: 0xffb02e, width: wide * 1.1, cap: "round" }); for (const [color, width] of [[0x23282b, wide + 2 * one], [0xf4f4f0, wide]]) this.#darts.moveTo(...end(1)).lineTo(x, y).stroke({ color, width }); this.#darts.moveTo(...end(0.3)).lineTo(x, y).stroke({ color: m.mine ? 0x3d7de0 : 0xe0402f, width: wide });
      if (m.prey === me) g.circle(x, y, 20 * one).stroke({ color: 0xffd23e, width: 2.4 * one });
    }
    // how high each flies: a line down to the ground under it
    if (!this.#on) return;
    for (const c of [me, him]) if (!c.broken) { const [x, y] = this.#px(c), [fx, fy] = this.#relief.px([c.at[0], c.at[1], c.ground]); g.moveTo(x, y).lineTo(fx, fy).stroke({ color: c === me ? 0xffffff : 0xffb0a0, alpha: 0.6, width: 1.6 * one }); g.ellipse(fx, fy, 9 * one, 7.5 * one).stroke({ color: c === me ? 0xffffff : 0xffb0a0, alpha: 0.75, width: 1.6 * one }); }
    if (me.broken) return;
    for (let d = 70; d <= REACH; d += 52) { const [x, y] = this.#relief.px([me.at[0] + Math.cos(me.heading) * d, me.at[1] + Math.sin(me.heading) * d, me.at[2]]); g.circle(x, y, 3 * one).fill({ color: 0xffffff, alpha: 0.95 }).stroke({ color: 0x14181a, alpha: 0.6, width: 1.2 * one }); }
    if (him.broken) return;
    const [x, y] = this.#px(him), r = 30 * one, l = 9 * one;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.moveTo(x + sx * r, y + sy * (r - l)).lineTo(x + sx * r, y + sy * r).lineTo(x + sx * (r - l), y + sy * r).stroke({ color: 0xff5a48, width: 2.2 * one });
    const { part, locked } = this.#seekers[0], q = 40 * one;
    if (locked) g.poly([x, y - q * 1.25, x + q * 1.25, y, x, y + q * 1.25, x - q * 1.25, y]).stroke({ color: 0xffd23e, width: 3 * one }); else if (part > 0.02) { g.moveTo(x, y - q); g.arc(x, y, q, -Math.PI / 2, -Math.PI / 2 + part * 2 * Math.PI).stroke({ color: 0xffd23e, width: 3 * one }); }
    const aim = lead(me, him);   // where to point the nose
    if (aim.far < REACH * 1.25) { const [ax, ay] = this.#relief.px(aim.at), good = Math.abs(aim.off) < 0.07 && aim.far < REACH; g.circle(ax, ay, 10 * one).stroke({ color: good ? 0x7dff9a : 0xffe27a, width: 2.6 * one }); if (good) g.circle(ax, ay, 3 * one).fill(0x7dff9a); }
  }
}
