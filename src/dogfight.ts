// A dogfight over the map: one's own fighter against others (jets.ts), each with a cannon (guns.ts), missiles (missiles.ts) and flares; the others are flown by aces (ace.ts). They come in
// sorties, one at a time or more in every one. Whoever is shot down or hits something comes back after a while, and the score goes on. Loaded only once someone fights.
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
const SORTIES = [2, 3, 4, 5];                 // how many come in each sortie as it gets harder; after these always as many as in the last, a new one for each that falls
const PRESS = 2, TURNS = 8, SALVO = 3.2;      // how many go for me at once, at least; seconds until one of them lets another have a go; seconds between the missiles of two of them
const SHY = 60;                               // metres within which they keep out of each other's way
const LOUD = 0.5;

/** What has just happened, for the middle of the screen. */
export type News = "won" | "shot" | "hit" | "fooled" | "stopped" | "sortie" | null;
/** One rival in every sortie, or more and more of them. */
export type Mode = "normal" | "rising";
interface Flare extends Prey { left: number }
/** Somebody in the fight. `hull`: what is left of it, from 1 down to 0; `missiles`, `flares`: what he has left; `reload`, `hot`: seconds until the next missile, and those his flares still draw missiles off. */
interface Fighter { craft: Craft; id: JetId; hull: number; gun: Gun; seeker: Seeker; missiles: number; flares: number; reload: number; hot: number; throttle: number }
/** `out`: he has been sent up in this fight, and flies or lies somewhere; `wait`: seconds until his plane may come back as another one, once it has fallen. */
interface Rival extends Fighter { ace: Ace; out: boolean; wait: number }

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
  /** How many I have shot down, and how often I have been. */
  won = 0; lost = 0;
  /** Which one this is, from 1. */
  sortie = 0;
  news: News = null;
  shake = 0;
  #relief: Relief;
  #wet: (px: number, py: number) => boolean;
  #mine: Fighter;
  #colour: number;
  #mode: Mode = "normal";
  #rivals: Rival[] = [];   // those in the air, and the planes of those who have fallen, to be used again
  #planes = new Container();
  #target: Rival | null = null;   // whom I aim at
  #press: Rival[] = [];   // those who go for me, the longest at it first
  #turns = 0; #salvo = 0; #pause = 0;   // seconds until another one may, until one of them may fire a missile again, and until the next sortie
  #shots: Shot[] = [];
  #tracers: Sprite[] = [];
  #puffs: Puffs;
  #missiles: Missile[] = [];
  #flares: Flare[] = [];
  #beep = 0;
  #darts = new Graphics();
  #signs = new Graphics();
  #sounds: Sounds | null = null;
  #heard = false;
  #wait = 0;   // seconds until I am back
  #told = 0;
  #odd = 0;
  #on = false;   // whether there is a rival yet: before, one circles over the harbour and chooses a plane

  constructor(relief: Relief, choice: Picked<JetId>, wet: (px: number, py: number) => boolean) {
    this.#relief = relief; this.#wet = wet; this.#colour = colourOf(JETS, choice);
    this.me = new Craft(relief, jet(choice.id, this.#colour), handling(choice.id), wet);
    this.#mine = { craft: this.me, id: choice.id, hull: 1, gun: new Gun(true), seeker: new Seeker(1.5, 0.36), missiles: MISSILES[0], flares: FLARES[0], reload: 0, hot: 0, throttle: 0 };
    this.#puffs = new Puffs(relief, 460);
    const tracers = new Container();
    for (let i = 0; i < SHOTS; i++) { const s = new Sprite(Texture.WHITE); s.anchor.set(1, 0.5); s.visible = false; tracers.addChild(s); this.#tracers.push(s); }
    this.ground.addChild(this.me.shadow);
    this.view.addChild(this.#signs, this.#puffs.view, this.#planes, this.me.view, tracers, this.#darts);
  }
  wear(choice: Picked<JetId>) { this.#mine.id = choice.id; this.#colour = colourOf(JETS, choice); this.me.wear(jet(choice.id, this.#colour)); this.me.handling = handling(choice.id); for (const r of this.#up) r.craft.wear(this.#jet(r.id)); }
  portrait(id: JetId, colour: number, wide: number, high: number, renderer: Renderer) { return this.me.portrait(jet(id, colour).geometry, wide, high, renderer); }
  /** The other side is red, unless I am. */
  #jet(id: JetId) { return jet(id, this.#colour === RED ? BLUE : RED); }
  /** The rivals who are flying. */
  get #up() { return this.#rivals.filter(r => r.out && !r.craft.broken); }
  /** Another plane for the other side, still on the ground. */
  #built(): Rival {
    const craft = new Craft(this.#relief, this.#jet("kaan"), handling("kaan", 0.85), this.#wet); craft.fragile = false;
    this.#planes.addChild(craft.view); this.ground.addChild(craft.shadow);
    const r: Rival = { craft, id: "kaan", hull: 1, gun: new Gun(false), seeker: new Seeker(1.8, 0.6), missiles: 0, flares: 0, reload: 0, hot: 0, throttle: 0, ace: new Ace(SKILL, cornerOf("kaan")), out: false, wait: 0 };
    this.#rivals.push(r); return r;
  }

  /** Over a map pixel, alone. */
  async start(px: number, py: number) {
    await this.#relief.ready(px, py);
    this.won = this.lost = this.sortie = 0; this.news = null; this.shake = 0; this.#shots = []; this.#missiles = []; this.#flares = []; this.#press = []; this.#target = null; this.#wait = this.#salvo = 0; this.#puffs.clear(); this.me.crash.clear();
    for (const r of this.#rivals) { r.out = false; r.craft.crash.clear(); }
    this.me.settle(); this.me.put(px, py, START); this.#ready(this.#mine, 0); this.#on = false;
  }
  /** Here come the rivals. */
  begin(mode: Mode) {
    this.#mode = mode; this.#on = true;
    if (mode === "rising") while (this.#rivals.length <= SORTIES.at(-1)!) this.#built();   // all of them now, rather than in the middle of the fight
    this.#sally();
  }
  /** As if new, with all its missiles and flares. */
  #ready(f: Fighter, side: 0 | 1) { f.hull = 1; f.gun.reset(); f.missiles = MISSILES[side]; f.flares = FLARES[side]; f.seeker.part = f.reload = f.hot = 0; }
  /** Whether as many as there can be are up, and nobody who falls is missing for long. */
  get endless() { return this.#mode === "rising" && this.sortie > SORTIES.length; }
  /** How many are still flying. */
  get left() { return this.#up.length; }
  /** The next sortie: side by side, from somewhere in front. */
  #sally() {
    this.sortie++;
    const many = this.#mode === "normal" ? 1 : SORTIES[Math.min(this.sortie, SORTIES.length) - 1], way = this.me.heading + any(-0.7, 0.7);
    for (let i = 0; i < many; i++) this.#send(way + (i - (many - 1) / 2) * 0.22, i * 12);
    if (this.#mode === "rising") this.#tell("sortie");
  }
  /** Sends up whoever is due: a sortie some time after the last one is down, or in the end one for each that falls. */
  #muster(dt: number) {
    const { left } = this;
    if (this.endless) { for (let i = left; i < SORTIES.at(-1)!; i++) this.#send(this.me.heading + any(-1.2, 1.2), any(0, 40)); return; }
    if (!left && (this.#pause -= dt) <= 0 && !this.me.broken) this.#sally();
  }
  /** Here comes one, from a way off; `over`: how many metres higher than I am. */
  #send(way: number, over: number) {
    const { me } = this, r = this.#rivals.find(r => !r.out || (r.craft.broken && r.wait <= 0)) ?? this.#built(), { craft } = r, x = me.at[0] + Math.cos(way) * APART, y = me.at[1] + Math.sin(way) * APART;
    r.id = JET_IDS[Math.floor(Math.random() * JET_IDS.length)]; r.out = true; craft.wear(this.#jet(r.id)); craft.handling = handling(r.id, 0.85); craft.settle();
    craft.put(...this.#relief.px([x, y, me.at[2]]), Math.max(50, me.height) + over); craft.heading = way + Math.PI;
    const grown = this.#mode === "normal" ? this.won * 0.06 : this.sortie * 0.05 - 0.1;   // where there are more of them each need not get better as fast
    r.seeker = new Seeker(1.8 - limit(grown * 1.3, 0, 0.6), 0.6); this.#ready(r, 1);
    r.ace = new Ace(limit(SKILL + grown - this.lost * 0.04, 0.2, 0.95), cornerOf(r.id));
  }
  /** Who goes for me: some of them, by turns. The others keep their distance until then. */
  #turn(dt: number, up: Rival[]) {
    const many = Math.min(up.length, Math.max(PRESS, Math.ceil(up.length / 2)));
    let rests: Rival | undefined;
    this.#press = this.#press.filter(r => up.includes(r));
    if ((this.#turns -= dt) <= 0) { this.#turns = TURNS; if (up.length > many) rests = this.#press.shift(); }
    while (this.#press.length < many) {
      let next: Rival | undefined, least = Infinity;
      for (const r of up) { const far = this.#press.includes(r) ? Infinity : r === rests ? 1e9 : this.#far(r); if (far < least) { least = far; next = r; } }
      if (!next) break;
      this.#press.push(next);
    }
  }
  #far(r: Rival) { return Math.hypot(r.craft.at[0] - this.me.at[0], r.craft.at[1] - this.me.at[1]); }
  /** Whom I aim at: whoever is nearest to my nose and to me, and no other for a small difference or while I am locked on to him. */
  #aim(up: Rival[]) {
    const { me } = this, odds = (r: Rival) => { const off = Math.atan2(r.craft.at[1] - me.at[1], r.craft.at[0] - me.at[0]) - me.heading; return this.#far(r) / 300 + Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) * 1.2; };
    const was = this.#target && up.includes(this.#target) ? this.#target : null;
    if (was && this.#mine.seeker.locked) return;
    let best = was, least = was ? odds(was) - 0.35 : Infinity;
    for (const r of up) { const o = odds(r); if (o < least) { least = o; best = r; } }
    if (best !== this.#target) { this.#target = best; this.#mine.seeker.part = 0; }
  }
  set sound(on: boolean) { this.#heard = on; if (on) this.#sounds ??= new Sounds(); if (this.#sounds) this.#sounds.on = on; }
  get mine() { return this.#mine.hull; }
  get heat() { return this.#mine.gun.heat; }
  get jammed() { return this.#mine.gun.jammed; }
  get missiles() { return this.#mine.missiles; }
  get flares() { return this.#mine.flares; }
  /** Whether one of them is about to lock on to me. */
  get watched() { return !this.me.broken && this.#up.some(r => r.missiles > 0 && r.seeker.part > 0.3); }
  /** The next missile to reach somebody. */
  #next(c: Craft): Missile | null { let best: Missile | null = null; for (const m of this.#missiles) if (m.prey === c && (!best || m.until(c) < best.until(c))) best = m; return best; }
  /** The missile that is after me: where on the map, in how many seconds it is here, and whether a flare would draw it off now. */
  get threat(): { px: [number, number]; until: number; loose: boolean } | null { const m = this.me.broken ? null : this.#next(this.me); if (!m) return null; const until = m.until(this.me); return { px: this.#relief.px(m.at), until, loose: until > LOOSE[0] && until < LOOSE[1] }; }
  /** Every missile in the air, for the radar: metres to the east and north of me, and whose. */
  get flying() { return this.#missiles.map(m => ({ x: m.at[0] - this.me.at[0], y: m.at[1] - this.me.at[1], mine: m.mine })); }

  go(dt: number, hands: Hands & Weapons, way: (x: number, y: number) => [number, number], fragile: boolean, calm: boolean) {
    const { me } = this, mine = this.#mine;
    this.#relief.tick(); this.#puffs.tick(dt); this.#odd ^= 1; this.shake = Math.max(0, this.shake - dt * 2.2); this.#salvo -= dt;
    if ((this.#told -= dt) <= 0) this.news = null;
    Object.assign(me, { fragile, calm, heard: this.#heard });
    if (!this.#on) { me.fly(dt, { turn: 0, climb: 0, throttle: 0, roll: 0, trick: null }, way); return; }
    me.crash.tick(dt);
    for (const r of this.#rivals) if (r.out) { Object.assign(r.craft, { calm, heard: this.#heard }); r.craft.crash.tick(dt); if (r.craft.broken) r.wait -= dt; }
    if (me.broken) {
      if ((this.#wait -= dt) <= 0) { me.settle(); me.put(...this.#relief.px(me.at), START); this.#ready(mine, 0); }
    } else if (me.fly(dt, hands, way)) this.#fall("hit");
    mine.throttle = hands.throttle;
    this.#muster(dt);
    const up = this.#up, prey = me.broken ? null : me; this.#turn(dt, up); this.#aim(up);
    const orders = up.map((r): [Rival, Hands & Weapons] => {
      let mate: Craft | null = null, near = SHY;
      for (const o of up) if (o !== r) { const far = Math.hypot(...[0, 1, 2].map(j => o.craft.at[j] - r.craft.at[j])); if (far < near) { near = far; mate = o.craft; } }
      return [r, r.ace.fly(dt, r.craft, prey, { locked: r.seeker.locked && this.#salvo <= 0, missiles: r.missiles, flares: r.flares, threat: this.#next(r.craft), waits: !this.#press.includes(r), mate: mate && { at: mate.at, near: near / SHY } })];
    });

    const add = (l: Shot[], f: Fighter) => { if (l.length) this.#sounds?.shot(f === mine); for (const s of l) { if (this.#shots.length < SHOTS) this.#shots.push(s); this.#puffs.add({ ramp: FIRE, life: 0.09, from: 9, to: 5, at: s.at, go: f.craft.go }); } };
    if (prey) add(mine.gun.fire(dt, hands.fire, me, this.#target?.craft ?? null, 0.012), mine);
    for (const [r, his] of orders) { r.throttle = his.throttle; r.craft.fly(dt, his, way); add(r.gun.fire(dt, his.fire, r.craft, prey, 0.05 - r.ace.skill * 0.025), r); }
    this.#shots = this.#shots.filter((s, i) => {
      const foe = s.mine ? up.find(r => !r.craft.broken && passes(s, r.craft, dt)) : !me.broken && passes(s, me, dt) ? mine : undefined;
      if (foe) { this.#struck(s, foe); return false; }
      s.at = [s.at[0] + s.go[0] * dt, s.at[1] + s.go[1] * dt, s.at[2] + s.go[2] * dt]; s.left -= dt;
      if (s.left <= 0) return false;
      if ((i & 1) !== this.#odd) return true;
      const top = this.#relief.top(s.at[0], s.at[1], s.at[2] + 70, s.at[2] - 2);   // houses and hills stop it
      if (top === null || top < s.at[2]) return true;
      for (let k = 0; k < 2; k++) this.#puffs.add({ ramp: SPARK, life: 0.3, from: 4, to: 2, at: s.at, go: [any(-9, 9), any(-9, 9), any(2, 14)], heavy: 30 });
      return false;
    });
    this.#arsenal(dt, [[mine, hands], ...orders]);
    for (const { craft: c, hull: left, throttle: push } of [mine, ...up]) {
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
  #arsenal(dt: number, all: [Fighter, Weapons][]) {
    for (const [i, [f, { missile, flare }]] of all.entries()) {
      const { craft: c, seeker } = f, mine = f === this.#mine, foe = mine ? this.#target : this.#mine;
      f.reload -= dt; f.hot -= dt;
      if (c.broken) { seeker.part = 0; continue; }
      if ((i & 1) === this.#odd) seeker.look(dt * 2, c, !foe || foe.craft.broken || !f.missiles ? null : foe.craft, foe ? hidesOf(foe.id) : 1, () => this.#clear(c.at, foe!.craft.at));   // half of them each time
      if (missile && foe && seeker.locked && f.missiles && f.reload <= 0) { f.missiles--; f.reload = AGAIN; if (!mine) this.#salvo = SALVO; this.#missiles.push(new Missile(c, foe.craft, mine)); this.#sounds?.launch(); }
      if (flare && f.flares) {
        f.flares--; f.hot = DRAWS; this.#sounds?.flare();
        for (const s of [-1, 0, 1]) this.#flares.push({ at: [c.at[0], c.at[1], c.at[2] - 2], go: [c.go[0] * 0.45 + Math.sin(c.heading) * s * 22, c.go[1] * 0.45 - Math.cos(c.heading) * s * 22, s ? 2 : -6], left: BURNS });
      }
      if (f.hot > 0) for (const m of this.#missiles) { const t = m.prey === c ? m.until(c) : 0; if (t > LOOSE[0] && t < LOOSE[1]) { m.prey = this.#flares.at(-1 - Math.floor(Math.random() * 3)) ?? null; if (mine) this.#tell("fooled"); } }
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
      const struck = is === "hit" && (prey === this.me ? this.#mine : this.#up.find(r => r.craft === prey));
      if (struck) { if (!this.me.calm && prey === this.me) this.shake = 1; this.#harm(struck, BLAST[prey === this.me ? 1 : 0]); }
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
    const threat = this.threat, { part, locked } = this.#mine.seeker;
    if (threat) { this.#sounds?.beep(1560, 0.05, 0.16); this.#beep = limit(threat.until * 0.11, 0.09, 0.4); }
    else if (locked) { this.#sounds?.beep(1080, 0.07, 0.07); this.#beep = 0.11; }
    else if (part > 0.05) { this.#sounds?.beep(760, 0.04, 0.07); this.#beep = 0.36 - part * 0.2; }
    else if (this.watched) { this.#sounds?.beep(480, 0.09, 0.1); this.#beep = 0.45; }
  }
  #struck(s: Shot, whom: Fighter) {
    const foe = whom.craft;
    for (let k = 0; k < 4; k++) this.#puffs.add({ ramp: k ? SPARK : FIRE, life: any(0.2, 0.4), from: k ? 4 : 9, to: k ? 2 : 14, at: foe.at, go: [foe.go[0] * 0.7 + any(-16, 16), foe.go[1] * 0.7 + any(-16, 16), any(-4, 14)], heavy: k ? 20 : 0, spread: 2.5 });
    this.#sounds?.hit(s.mine); this.#harm(whom, s.mine ? MINE : HIS);
    if (!s.mine && !this.me.calm) this.shake = Math.max(this.shake, 0.45);
  }
  #harm(f: Fighter, much: number) {
    const mine = this.#mine;
    f.hull = Math.max(0, f.hull - much / hullOf(f.id));
    if (f.hull) return;
    f.craft.shatter(true);
    if (f === mine) { this.#fall("shot"); return; }
    (f as Rival).wait = this.#pause = WAIT; this.#drop(f.craft); this.won++; this.#tell("won");
    if (!this.me.broken) { mine.hull = Math.min(1, mine.hull + MEND); mine.missiles = Math.min(MISSILES[0], mine.missiles + 2); mine.flares = Math.min(FLARES[0], mine.flares + 2); }
  }
  /** Nobody is after a wreck. */
  #drop(c: Craft) { for (const m of this.#missiles) if (m.prey === c) m.prey = null; }
  #fall(how: "hit" | "shot") { this.#drop(this.me); this.lost++; this.#mine.hull = 0; this.#wait = WAIT; this.#tell(how); }
  #tell(n: News) { this.news = n; this.#told = 3; }

  #px(c: Mark) { return this.#relief.px(c.at); }
  /** Where the view should be, at most `far` map pixels from me: ahead, and a little towards the one I aim at. */
  middle(far: [number, number]): [number, number] {
    const a = this.#px(this.me), { ppm, squash, rise } = this.#relief.plan; if (this.me.broken) return a;
    const b = this.foe?.px ?? a, go = this.me.go, d = [go[0] * ppm * 0.62 + limit((b[0] - a[0]) * 0.24, -far[0] * 0.6, far[0] * 0.6), -(go[1] * squash + go[2] * rise) * ppm * 0.62 + limit((b[1] - a[1]) * 0.24, -far[1] * 0.6, far[1] * 0.6)];
    return [a[0] + limit(d[0], -far[0], far[0]), a[1] + limit(d[1], -far[1], far[1])];
  }
  /** The one I aim at, if there is one: where on the map he is, how many metres away and how much higher than I am, and what is left of his hull. */
  get foe(): { px: [number, number]; far: number; above: number; hull: number } | null { const r = this.#target; return !r || r.craft.broken || !this.#on ? null : { px: this.#px(r.craft), far: this.#far(r), above: r.craft.at[2] - this.me.at[2], hull: r.hull }; }
  /** All of them who fly: where on the map, metres to the east and north of me, and which way. `aimed`: he is the one I aim at. */
  get foes() { return this.#up.map(r => ({ px: this.#px(r.craft), x: r.craft.at[0] - this.me.at[0], y: r.craft.at[1] - this.me.at[1], heading: r.craft.heading, hull: r.hull, aimed: r === this.#target })); }

  /** `light`: what the hour leaves of the colours, from 0 to 1. */
  draw(scale: number, resolution: number, light: number[], renderer: Renderer) {
    const { me } = this, up = this.#up, g = this.#signs.clear(), one = 1 / scale;
    for (const { craft, out } of this.#rivals) { craft.view.visible = craft.shadow.visible = out; if (out) craft.draw(scale, resolution, light, renderer); }
    me.draw(scale, resolution, light, renderer); this.#puffs.draw(light, scale);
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
    for (const c of [me, ...up.map(r => r.craft)]) if (!c.broken) { const [x, y] = this.#px(c), [fx, fy] = this.#relief.px([c.at[0], c.at[1], c.ground]); g.moveTo(x, y).lineTo(fx, fy).stroke({ color: c === me ? 0xffffff : 0xffb0a0, alpha: 0.6, width: 1.6 * one }); g.ellipse(fx, fy, 9 * one, 7.5 * one).stroke({ color: c === me ? 0xffffff : 0xffb0a0, alpha: 0.75, width: 1.6 * one }); }
    if (me.broken) return;
    for (let d = 70; d <= REACH; d += 52) { const [x, y] = this.#relief.px([me.at[0] + Math.cos(me.heading) * d, me.at[1] + Math.sin(me.heading) * d, me.at[2]]); g.circle(x, y, 3 * one).fill({ color: 0xffffff, alpha: 0.95 }).stroke({ color: 0x14181a, alpha: 0.6, width: 1.2 * one }); }
    const him = this.#target?.craft;
    if (!him || him.broken) return;
    const [x, y] = this.#px(him), r = 30 * one, l = 9 * one;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.moveTo(x + sx * r, y + sy * (r - l)).lineTo(x + sx * r, y + sy * r).lineTo(x + sx * (r - l), y + sy * r).stroke({ color: 0xff5a48, width: 2.2 * one });
    const { part, locked } = this.#mine.seeker, q = 40 * one;
    if (locked) g.poly([x, y - q * 1.25, x + q * 1.25, y, x, y + q * 1.25, x - q * 1.25, y]).stroke({ color: 0xffd23e, width: 3 * one }); else if (part > 0.02) { g.moveTo(x, y - q); g.arc(x, y, q, -Math.PI / 2, -Math.PI / 2 + part * 2 * Math.PI).stroke({ color: 0xffd23e, width: 3 * one }); }
    const aim = lead(me, him);   // where to point the nose
    if (aim.far < REACH * 1.25) { const [ax, ay] = this.#relief.px(aim.at), good = Math.abs(aim.off) < 0.07 && aim.far < REACH; g.circle(ax, ay, 10 * one).stroke({ color: good ? 0x7dff9a : 0xffe27a, width: 2.6 * one }); if (good) g.circle(ax, ay, 3 * one).fill(0x7dff9a); }
  }
}
