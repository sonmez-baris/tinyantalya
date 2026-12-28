// What moves over the drawing: cars and trams under the buildings and trees, boats, gulls and glints over the sea.
import { Container, Graphics, ImageSource, Rectangle, type Renderer, Sprite, Texture } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";
import type { Route } from "./lanes.ts";
import type { Area } from "./tiles.ts";

const HEADINGS = 32, PER_ROW = 16;
const BUSY = 4;   // times the cars of a side street that a main road has, length for length
const CELL = 2048, ROW = 4096;   // map pixels to a square by which routes are found, and more squares than there are in a row
const TURNS = 30;   // frames until everybody out of sight has moved once
const GAP = 34;      // map pixels from the middle of a car to the middle of the one behind it, at least
const GREEN = 11, CHANGE = 2;   // seconds a light is green, and that both roads of a junction then wait
const PATIENCE = 40;   // seconds behind a car that doesn't move, until one goes on regardless: cars may wait for each other in a ring
type Sheet = Texture[][];   // [model][heading]

/** `since`: when it last moved, by the traffic's own clock; `then`: the lane it goes on into, if there is one; `stuck`: how long a car has held it up. */
interface Rider { since: number; s: Sprite; route: number; then?: number; stuck: number; at: number; dir: 1 | -1; speed: number; tex: Texture[]; tram: boolean; off?: [number, number] }
interface Sailor { s: Sprite; path: number[]; at: number; speed: number; tex: Texture[]; foam: number }

/** The harbour mouth and the bay, in map pixels from the map's zero point (map.zero). */
const COURSES = [
  [-1136, 230, -1184, 94, -1272, 174, -1228, 390, -1200, 598, -1312, 742, -1516, 970, -2096, 1410, -3016, 2070, -3316, 2590, -2376, 2730, -1216, 2390, -1136, 1670, -1472, 1030, -1344, 774, -1208, 630, -1184, 410],
  [-1496, 980, -696, 1480, 204, 2330, 1204, 2810, 104, 2830, -1096, 2130, -1796, 1430],
  [-3496, 2330, -2596, 1480, -1796, 1180, -1396, 1730, -1996, 2430, -2896, 2780],
  [-616, 1430, -296, 1710, 144, 2170, 664, 2490, 1264, 2810, 704, 2810, -96, 2470, -736, 1750],
  // off Konyaaltı and across the bay
  [-10200, 7145, -11760, 8655, -13200, 10970, -12720, 12077, -10800, 10567, -9240, 8152],
  [-4200, 5032, -7500, 6793, -9600, 9561, -8400, 11825, -4800, 9812, -2700, 6793],
  [-1800, 7296, -5700, 10567, -1800, 12328, 2400, 11322, 3000, 7548],
  [-9000, 5938, -6600, 4831, -4800, 4026, -5400, 5284, -7800, 6542, -9900, 7145],
  // along Konyaaltı, in and out of the port, off Sarısu
  [-15000, 16102, -17700, 21638, -20700, 27676, -22800, 33715, -24300, 38747, -21600, 40256, -18000, 32708, -13800, 23147, -12000, 17109],
  [-21600, 40759, -23100, 42269, -24900, 43779, -25140, 44785, -26400, 45288, -27120, 45791, -26520, 46446, -25620, 45791, -25020, 44684, -24660, 43728, -23700, 42672, -21000, 41766],
  [-27000, 50823, -27840, 53088, -27000, 54849, -24000, 52836, -23400, 50320, -25200, 49565],
  // along Lara's cliffs, and a tour boat that calls at the falls
  [47910, -1032, 48360, -302, 46920, 1308, 43800, 4126, 40500, 6693, 42900, 6340, 46800, 3120, 49080, 201, 48720, -906],
  [9000, 6038, 15000, 7447, 20400, 8655, 25800, 8554, 24000, 10316, 15600, 9309, 8400, 7548],
  [28200, 7447, 33600, 8454, 37800, 8655, 37200, 10316, 31200, 10064],
  [30000, 9309, 39000, 8856, 45000, 4931, 43800, 7548, 36000, 11322],
  // off Lara beach and the hotels of Kundu
  [60509, -3012, 67008, -7211, 74275, -11668, 79411, -14214, 75950, -10710, 68352, -5540, 61483, -1801],
  [80942, -15645, 87475, -19647, 94142, -23300, 99312, -25482, 94483, -21791, 87384, -17589, 80947, -14528],
  [95544, -23728, 102211, -27180, 109147, -30222, 111154, -29802, 105024, -25804, 97354, -22565],
  [108800, -31000, 111300, -30600, 108400, -26900, 93360, -18845, 88090, -16712, 97747, -24246, 107146, -29529],
];

/** Which cells of the sea's picture are water, a bit to each; read a strip at a time, for the whole of it is seventy megabytes. */
function soaked(sea: ImageBitmap): Uint8Array {
  const { width: w, height: h } = sea, bits = new Uint8Array(Math.ceil((w * h) / 8)), c = new OffscreenCanvas(w, 64).getContext("2d", { willReadFrequently: true })!;
  for (let y = 0; y < h; y += 64) {
    c.globalCompositeOperation = "copy"; c.drawImage(sea, 0, -y);
    const n = y * w, { data } = c.getImageData(0, 0, w, Math.min(64, h - y));
    for (let i = 0; i < data.length / 4; i++) if (data[i * 4] > 128) bits[(n + i) >> 3] |= 1 << ((n + i) & 7);
  }
  return bits;
}
/** A closed smooth curve through the points, sampled every few pixels. */
function smoothLoop(p: number[]): number[] {
  const n = p.length / 2, out: number[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(k => ((k + n) % n) * 2), steps = Math.max(2, Math.round(Math.hypot(p[c] - p[b], p[c + 1] - p[b + 1]) / 12));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      for (const o of [0, 1]) out.push(0.5 * (2 * p[b + o] + (p[c + o] - p[a + o]) * t + (2 * p[a + o] - 5 * p[b + o] + 4 * p[c + o] - p[d + o]) * t * t + (3 * p[b + o] - p[a + o] - 3 * p[c + o] + p[d + o]) * t ** 3));
    }
  }
  return out;
}

export class Life {
  readonly traffic = new Container();
  readonly water = new Container();
  /** Where no car may show: cells of so many map pixels, as x_y. */
  closed: { cell: number; cells: Set<string> } | null = null;
  #map: MapData;
  #routes: Route[] = [];
  #byCell = new Map<number, number[]>();   // which routes come through each square of the map
  #on = new Map<number, Rider[]>();        // and who is on each of them
  #near = new Set<number>();               // those in sight
  #clock = 0;
  #turn = 0;                               // whose turn it is to move on, of those out of sight
  #cars: Sheet;
  #tram: Sheet;
  #riders: Rider[] = [];
  #sailors: Sailor[] = [];
  #foam: { s: Sprite; age: number }[] = [];
  #glints: { s: Sprite; age: number; life: number }[] = [];
  #gulls: { s: Sprite; cx: number; cy: number; r: number; a: number; v: number; flap: number }[] = [];
  #sea: { w: number; bits: Uint8Array };
  #wings: Texture[];

  static async load(map: MapData, renderer: Renderer): Promise<Life> {
    const names = ["cars", "tram", "boats"] as const;
    const [sea, ...art] = await Promise.all([bitmap(mapFile("sea.png")), ...names.map(n => bitmap(mapFile(`${n}.webp`)))]);
    const [cars, tram, boats] = names.map((n, i): Sheet => {
      const source = new ImageSource({ resource: art[i], scaleMode: "nearest" }), { cell, models } = map.sheets[n];
      return Array.from({ length: models }, (_, m) => Array.from({ length: HEADINGS }, (_, k) => new Texture({ source, frame: new Rectangle((k % PER_ROW) * cell, (m * 2 + Math.floor(k / PER_ROW)) * cell, cell, cell) })));
    });
    const wing = (up: number) => renderer.generateTexture({ target: new Graphics().rect(0, up, 3, 1).rect(3, 2, 3, 2).rect(6, up, 3, 1).rect(2, 1, 2, 1).rect(5, 1, 2, 1).fill(0xffffff), textureSourceOptions: { scaleMode: "nearest" } });
    const bits = soaked(sea), w = sea.width; sea.close();
    return new Life(map, cars, tram, boats, { w, bits }, [wing(0), wing(1), wing(3)]);
  }

  private constructor(map: MapData, cars: Sheet, tram: Sheet, boats: Sheet, sea: { w: number; bits: Uint8Array }, wings: Texture[]) {
    this.#map = map; this.#cars = cars; this.#tram = tram; this.#sea = sea; this.#wings = wings;
    COURSES.forEach((c, n) => {
      const path = smoothLoop(c.map((v, i) => v + map.zero[i & 1])), s = new Sprite(boats[n % boats.length][0]);
      s.anchor.set(0.5); this.water.addChild(s);
      this.#sailors.push({ s, path, at: Math.random() * (path.length / 2), speed: [1.5, 1.8, 3.6, 1.6, 4, 1.5, 1.7, 3.2, 1.7, 1.5, 1.6, 3.8, 1.6, 3.7, 1.5, 1.8][n], tex: boats[n % boats.length], foam: 0 });
    });
    for (let k = 0; k < 90; k++) { const s = new Sprite(Texture.WHITE); s.visible = false; this.water.addChildAt(s, 0); this.#glints.push({ s, age: Math.random() * 2, life: 0 }); }
    for (let k = 0; k < 90; k++) {
      const s = new Sprite(wings[0]), flock = k % 15; s.anchor.set(0.5); s.scale.set(1.4); this.water.addChild(s);
      this.#gulls.push({ s, cx: map.zero[0] + [-1196, -2596, 604, -12000, -13800, -7500, 15000, 28000, 47000, 58000, 70000, 90000, 110500, -25400, -20600][flock] + Math.random() * 300, cy: map.zero[1] + [480, 1330, 2330, 6600, 10000, 5200, 7600, 8000, -900, -3200, -8600, -21500, -33000, 45000, 27800][flock] + Math.random() * 260, r: 90 + Math.random() * 260, a: Math.random() * 6.28, v: (0.16 + Math.random() * 0.16) * (k % 2 ? 1 : -1), flap: Math.random() * 6 });
    }
  }

  /** Whether a map pixel is open water. */
  wet(x: number, y: number): boolean { const k = this.#map.seaScale, n = Math.floor(y / k) * this.#sea.w + Math.floor(x / k); return x > 0 && y > 0 && x < this.#map.w && y < this.#map.h && (this.#sea.bits[n >> 3] >> (n & 7) & 1) === 1; }
  /** Cars and trams on their lanes, which come after everything else. */
  open(routes: Route[]) {
    this.#routes = routes;
    routes.forEach(({ bounds: b }, i) => { for (let y = Math.floor(b[1] / CELL); y <= b[3] / CELL; y++) for (let x = Math.floor(b[0] / CELL); x <= b[2] / CELL; x++) { const k = y * ROW + x, l = this.#byCell.get(k); if (l) l.push(i); else this.#byCell.set(k, [i]); } });
    const cars = this.#cars, roads = routes.flatMap((r, i) => (r.tram ? [] : [i])), rails = routes.flatMap((r, i) => (r.tram && this.#span(i) > 2500 ? [i] : []));
    const share = (i: number) => this.#span(i) * (routes[i].busy ? BUSY : 1), total = roads.reduce((s, i) => s + share(i), 0), count = Math.min(18000, Math.round(total / 620));
    for (let k = 0, i = 0, left = 0; k < count; k++) {   // spread evenly along all the lanes, closer together on the main roads
      let at = ((k + Math.random() * 0.6) / count) * total - left;
      while (i < roads.length - 1 && at > share(roads[i])) { left += share(roads[i]); at -= share(roads[i]); i++; }
      if (routes[roads[i]].busy) at /= BUSY;
      this.#ride(cars[Math.random() < 0.14 ? cars.length - 1 : Math.floor(Math.random() * (cars.length - 1))], roads[i], at, 38 + Math.random() * 22, false);
    }
    for (const i of rails) for (let k = 0, n = Math.max(1, Math.round(this.#span(i) / 11000)); k < n; k++) this.#ride(this.#tram[routes[i].old ? 0 : 1], i, ((k + Math.random() * 0.5) / n) * this.#span(i), 34, true);
  }

  #span(i: number): number { return this.#routes[i].lengths.at(-1)!; }
  #ride(tex: Texture[], route: number, at: number, speed: number, tram: boolean) {
    const s = new Sprite(tex[0]); s.anchor.set(0.5); this.traffic.addChild(s);
    s.visible = false;
    const r: Rider = { since: 0, s, route, stuck: 0, at, dir: 1, speed, tex, tram }; this.#riders.push(r); this.#join(r);
  }
  #join(r: Rider) {
    const l = this.#on.get(r.route), { next, busy } = this.#routes[r.route];
    if (l) l.push(r); else this.#on.set(r.route, [r]);
    const main = busy && Math.random() < 0.9 ? next.filter(i => this.#routes[i].busy) : [], roads = main.length ? main : next;   // most stay on the main roads
    r.then = roads[Math.floor(Math.random() * roads.length)];
  }
  /** Whether a light lets nobody past: the two roads of a junction take turns, every junction by a clock of its own. */
  #red(light: number): boolean { const round = 2 * (GREEN + CHANGE), t = (this.#clock + (light >> 1) * 7.3 + (light & 1) * (GREEN + CHANGE)) % round; return t > GREEN; }

  tick(dt: number, area: Area, onRoad: (x: number, y: number) => boolean) {
    this.#clock += dt;
    const near = new Set<number>(), { x0, y0, x1, y1 } = { x0: area.x0 - 100, y0: area.y0 - 100, x1: area.x1 + 100, y1: area.y1 + 100 };
    for (let y = Math.floor(y0 / CELL); y <= y1 / CELL; y++) for (let x = Math.floor(x0 / CELL); x <= x1 / CELL; x++) for (const i of this.#byCell.get(y * ROW + x) ?? []) { const b = this.#routes[i].bounds; if (b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0) near.add(i); }
    for (const i of this.#near) if (!near.has(i)) for (const r of this.#on.get(i) ?? []) r.s.visible = false;
    this.#near = near;
    for (const i of near) for (const r of [...(this.#on.get(i) ?? [])]) this.#move(r, onRoad);
    // out of sight they take turns, each making up for the time since its last
    const all = this.#riders;
    for (let k = Math.ceil(all.length / TURNS); k > 0; k--) { const r = all[this.#turn = (this.#turn + 1) % all.length]; if (!near.has(r.route)) this.#move(r, onRoad); }
    for (const b of this.#sailors) {
      const n = b.path.length / 2;
      b.at = (b.at + b.speed * dt) % n;
      const i = Math.floor(b.at), t = b.at - i, j = (i + 1) % n, x = b.path[i * 2] + (b.path[j * 2] - b.path[i * 2]) * t, y = b.path[i * 2 + 1] + (b.path[j * 2 + 1] - b.path[i * 2 + 1]) * t;
      const q = (i + 5) % n, dx = b.path[q * 2] - x, dy = (b.path[q * 2 + 1] - y) / this.#map.squash, l = Math.hypot(dx, dy) || 1;
      b.s.texture = b.tex[heading(dx, dy)];
      b.s.position.set(Math.round(x), Math.round(y));
      b.foam -= dt;
      if (b.foam < 0) { b.foam = 0.16; const size = b.tex[0].width * (b.speed > 3 ? 0.13 : 0.3); for (const side of [-1, 1]) this.#splash(x - (dx / l) * size + side * (dy / l) * 4, y - (dy / l) * size * this.#map.squash - side * (dx / l) * 4); }
    }
    for (const f of this.#foam) { f.age += dt; f.s.alpha = Math.max(0, 0.75 - f.age / 3); f.s.visible = f.s.alpha > 0; }
    for (const g of this.#glints) {
      g.age += dt;
      if (g.age > g.life) {
        g.age = 0; g.life = 0.5 + Math.random() * 1.4;
        const x = area.x0 + Math.random() * (area.x1 - area.x0), y = area.y0 + Math.random() * (area.y1 - area.y0);
        g.s.visible = this.wet(x, y);
        g.s.position.set(Math.round(x), Math.round(y)); g.s.width = 4 + Math.floor(Math.random() * 8); g.s.height = 1.5;
      }
      g.s.alpha = Math.sin((g.age / g.life) * Math.PI) * 0.8;
    }
    for (const g of this.#gulls) {
      g.a += g.v * dt; g.flap += dt * 7;
      g.s.position.set(g.cx + Math.cos(g.a) * g.r, g.cy + Math.sin(g.a) * g.r * 0.7);
      g.s.texture = this.#wings[Math.sin(g.a * 3) > 0.2 ? 1 : [0, 1, 2, 1][Math.floor(g.flap) & 3]];
    }
  }

  /** Whether a lane in sight has cars standing right where it begins: who comes from out of sight goes elsewhere, or they would pile up. */
  #full(i: number): boolean { return this.#near.has(i) && this.#on.get(i)?.some(o => o.at < GAP) === true; }

  /** Up to now. In sight one keeps one's distance, to the first car on the next lane too, and waits at red lights. */
  #move(r: Rider, onRoad: (x: number, y: number) => boolean) {
    const dt = this.#clock - r.since, from = this.#routes[r.route], span = this.#span(r.route); r.since = this.#clock;
    const seen = this.#near.has(r.route);
    let room = Infinity, line = Infinity;
    if (!r.tram && seen) {
      for (const o of this.#on.get(r.route)!) if (o !== r && o.at > r.at) room = Math.min(room, o.at - r.at);
      if (r.then !== undefined && span - r.at < 2 * GAP) for (const o of this.#on.get(r.then) ?? []) if (o !== r) room = Math.min(room, span - r.at + o.at);
      r.stuck = room < GAP ? r.stuck + dt : 0;
      if (r.stuck > PATIENCE) room = GAP;
      for (const h of from.halts) if (h.at >= r.at && h.at < line && this.#red(h.light)) line = h.at;
    }
    r.at = Math.min(line, r.at + r.speed * dt * r.dir * (room < GAP ? 0 : Math.min(room, line - r.at + GAP) < 2 * GAP ? 0.5 : 1));
    if (r.tram) { if (r.at > span) r.dir = -1; else if (r.at < 0) r.dir = 1; }
    else if (r.at > span) {
      const was = this.#on.get(r.route)!;
      was.splice(was.indexOf(r), 1); r.at = 0;
      if (r.then !== undefined && (seen || !this.#full(r.then))) {
        // the next road's lane starts a little to one side: the car drifts over to it
        r.route = r.then;
        const to = this.#routes[r.route].pts;
        r.off = [from.pts.at(-2)! - to[0], from.pts.at(-1)! - to[1]];
      }
      else for (let k = 0; k < 30; k++) { const i = Math.floor(Math.random() * this.#routes.length); if (!this.#routes[i].tram) { r.route = i; break; } }
      this.#join(r);
    }
    if (this.#near.has(r.route)) this.#place(r, this.#routes[r.route], onRoad); else r.s.visible = false;
  }

  #place(r: Rider, route: Route, onRoad: (x: number, y: number) => boolean) {
    const [x, y] = spot(route, r.at), [bx, by] = spot(route, r.at - 14), [fx, fy] = spot(route, r.at + 14), light = route.light[before(route.turns, r.at)];
    r.s.texture = r.tex[heading((fx - bx) * r.dir, ((fy - by) * r.dir) / this.#map.squash)];
    const drift = r.off ? Math.max(0, 1 - r.at / 90) ** 2 : 0;
    if (r.off && !drift) r.off = undefined;
    r.s.position.set(x + (r.off?.[0] ?? 0) * drift, y + (r.off?.[1] ?? 0) * drift);
    r.s.tint = light ? 0xffffff : 0x8296b8;
    r.s.visible = light < 2 && onRoad(x, y) && !this.closed?.cells.has(`${Math.floor(x / this.closed.cell)}_${Math.floor(y / this.closed.cell)}`);   // 2: in a tunnel
  }
  #splash(x: number, y: number) {
    let f = this.#foam.find(f => f.age > 2.4);
    if (!f) { if (this.#foam.length > 260) return; f = { s: new Sprite(Texture.WHITE), age: 0 }; f.s.setSize(3, 2); this.water.addChildAt(f.s, 0); this.#foam.push(f); }
    f.age = 0; f.s.position.set(Math.round(x + Math.random() * 4 - 2), Math.round(y + Math.random() * 3));
  }
}
/** The last of the rising numbers that isn't above `v`, the first if all are. */
function before(l: Float32Array, v: number): number {
  let a = 0, b = l.length;
  while (b - a > 1) { const m = (a + b) >> 1; if (l[m] <= v) a = m; else b = m; }
  return a;
}
/** So far along a lane, or at its end. */
function spot({ pts, lengths }: Route, at: number): [number, number] {
  const a = Math.min(before(lengths, at), lengths.length - 2), t = Math.min(1, Math.max(0, (at - lengths[a]) / (lengths[a + 1] - lengths[a] || 1)));
  return [pts[a * 2] + (pts[a * 2 + 2] - pts[a * 2]) * t, pts[a * 2 + 1] + (pts[a * 2 + 3] - pts[a * 2 + 1]) * t];
}
/** Screen direction (y down, unsquashed) to a sprite column: 0 points right and they turn counter-clockwise. */
function heading(dx: number, dy: number): number {
  return (Math.round((Math.atan2(-dy, dx) / (2 * Math.PI)) * HEADINGS) + HEADINGS) % HEADINGS;
}
