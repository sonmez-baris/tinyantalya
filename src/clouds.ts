// The clouds that lie over everything not drawn: a field without an end, and drifting puffs along the rim of the known land.
import { Container, Graphics, ImageSource, Matrix, Rectangle, Sprite, Texture } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";
import type { Area } from "./tiles.ts";

const SCALE = 2, COLS = 4, ROWS = 2;   // map pixels to one pixel of the clouds; how the puffs lie on their sheet
const SHADOW = [-300, -130];   // the sun is on the right and to the front

interface Rim { x: number; y: number; nx: number; ny: number }
interface Puff { s: Sprite; shade: Sprite; x: number; y: number; sway: number; pace: number; turn: number }

export class Clouds {
  readonly view = new Container();
  #map: MapData;
  #art: { field: ImageBitmap; sheet: ImageBitmap; texture: Texture } | null = null;
  #over = new Container();
  #puffs: Puff[] = [];
  #ring: Rim[];
  #time = 0;

  /** Where they lie is known from the start; they are seen once they are painted. */
  constructor(map: MapData) { this.#map = map; this.#ring = this.#along(430); }

  async paint() {
    const map = this.#map, [field, sheet] = await Promise.all([bitmap(mapFile("clouds.webp")), bitmap(mapFile("puffs.webp"))]);
    const smooth = { autoGenerateMipmaps: true, magFilter: "nearest", minFilter: "linear", mipmapFilter: "linear" } as const;
    const texture = new Texture({ source: new ImageSource({ resource: field, addressMode: "repeat", ...smooth }) });
    this.#art = { field, sheet, texture };

    // the field starts a little way behind the rim, under the puffs
    const { w, h } = map, far = 60000;
    this.#over.addChild(this.fill([-far, -far, w + far, -far, w + far, h + far, -far, h + far]).poly(this.#ring.flatMap(q => [q.x + q.nx * 440, q.y + q.ny * 440])).cut());

    const source = new ImageSource({ resource: sheet, ...smooth }), cw = sheet.width / COLS, ch = sheet.height / ROWS;
    const models = Array.from({ length: COLS * ROWS }, (_, k) => new Texture({ source, frame: new Rectangle((k % COLS) * cw, Math.floor(k / COLS) * ch, cw, ch) }));
    const shades = new Container(), puffs = new Container();
    const put = (x: number, y: number, size: number, alpha = 1) => {
      const texture = models[Math.floor(Math.random() * models.length)], flip = Math.random() < 0.5 ? -1 : 1;
      const [s, shade] = [0, 1].map(() => { const q = new Sprite({ texture, anchor: { x: 0.5, y: 0.62 }, visible: false }); q.scale.set(SCALE * size * flip, SCALE * size); return q; });
      s.alpha = alpha; shade.tint = 0x0a2442; shade.alpha = 0.3 * alpha;
      this.#puffs.push({ s, shade, x, y, sway: alpha < 1 ? 420 : 70 + Math.random() * 110, pace: 0.05 + Math.random() * 0.08, turn: Math.random() * 6.283 });
    };
    const any = (d: number) => (Math.random() * 2 - 1) * d;
    for (const { x, y, nx, ny } of this.#ring) {
      const at = (d: number, size: number, alpha?: number) => put(x + nx * d + any(alpha ? 0 : 150) * Math.abs(ny), y + ny * d + any(alpha ? 0 : 150) * Math.abs(nx), size, alpha);
      [100, 400, 760].forEach((d, k) => at(d + any(k ? 90 : 210), 0.85 + Math.random() * 0.45));
      if (Math.random() < 0.18) at(-500 - Math.random() * 700, 0.4 + Math.random() * 0.3, 0.92);   // a small one that has strayed out over the land or the sea
    }
    this.#puffs.sort((a, b) => a.y - b.y);   // the nearer in front
    for (const p of this.#puffs) { shades.addChild(p.shade); puffs.addChild(p.s); }
    this.view.addChild(shades, this.#over, puffs);
  }

  /** The edge of what is drawn, a point every `step` pixels along it, each with the direction out into the clouds. */
  #along(step: number): Rim[] {
    const { rim } = this.#map, out: Rim[] = [], turn = Math.sign(rim.reduce((s, a, i) => { const b = rim[(i + 1) % rim.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0));
    let left = 0;
    rim.forEach((a, i) => {
      const b = rim[(i + 1) % rim.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = rim[(i + rim.length - 3) % rim.length], q = rim[(i + 4) % rim.length], m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      for (; left < l; left += step) out.push({ x: a[0] + ((b[0] - a[0]) * left) / l, y: a[1] + ((b[1] - a[1]) * left) / l, nx: (turn * (q[1] - p[1])) / m, ny: (-turn * (q[0] - p[0])) / m });
      left -= l;
    });
    return out;
  }

  /** Does this spot lie open, not under the clouds? */
  clear(x: number, y: number): boolean {
    const { rim } = this.#map;
    let is = false;
    for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) { const a = rim[i], b = rim[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) is = !is; }
    return is;
  }

  /** How far to move something at (x, y) to bring it out from under the clouds. */
  way(x: number, y: number): [number, number] {
    if (this.clear(x, y)) return [0, 0];
    const { rim } = this.#map;
    let best = Infinity, to: [number, number] = [0, 0];
    for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {   // the nearest point of the edge itself, so that one slides along it
      const [ax, ay] = rim[j], ex = rim[i][0] - ax, ey = rim[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))), dx = ax + ex * t - x, dy = ay + ey * t - y, d = dx * dx + dy * dy;
      if (d < best) { best = d; to = [dx, dy]; }
    }
    return to;
  }

  /** A stretch of the cloud field, once painted, for the outline given. */
  fill(outline: number[]): Graphics {
    return new Graphics().poly(outline).fill({ texture: this.#art!.texture, matrix: new Matrix().scale(SCALE, SCALE), textureSpace: "global" });
  }

  /** Is there any cloud to see here? */
  near(a: Area): boolean { return !!this.#art && this.#ring.some(q => q.x > a.x0 - 2000 && q.x < a.x1 + 2000 && q.y > a.y0 - 2000 && q.y < a.y1 + 2000); }

  tick(dt: number, area: Area) {
    this.#time += dt;
    this.#over.x = Math.sin(this.#time * 0.04) * 140;
    for (const p of this.#puffs) {
      const see = p.x > area.x0 - 1400 && p.x < area.x1 + 1400 && p.y > area.y0 - 900 && p.y < area.y1 + 900;
      p.s.visible = p.shade.visible = see;
      if (!see) continue;
      const a = this.#time * p.pace + p.turn, x = p.x + Math.sin(a) * p.sway, y = p.y + Math.cos(a * 0.7) * 24;
      p.s.position.set(x, y); p.shade.position.set(x + SHADOW[0], y + SHADOW[1]);
    }
  }

  /** The same clouds, once painted, for a small picture of the whole map, `w` by `h` pixels. */
  small(w: number, h: number): OffscreenCanvas {
    const { field, sheet } = this.#art!, c = new OffscreenCanvas(w, h), g = c.getContext("2d")!, k = w / this.#map.w, tile = new OffscreenCanvas(Math.round(w * 0.3), Math.round(w * 0.3));
    tile.getContext("2d")!.drawImage(field, 0, 0, tile.width, tile.height);
    const rim = this.#along(this.#map.w / 90);
    g.rect(0, 0, w, h); rim.forEach(({ x, y }, i) => i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)); g.closePath();
    g.fillStyle = g.createPattern(tile, "repeat")!; g.fill("evenodd");
    const cw = sheet.width / COLS, ch = sheet.height / ROWS, pw = w * 0.045, ph = (pw * ch) / cw;
    rim.forEach(({ x, y, nx, ny }, i) => g.drawImage(sheet, (i % COLS) * cw, (i % ROWS) * ch, cw, ch, x * k + nx * pw * 0.2 - pw / 2, y * k + ny * ph * 0.2 - ph / 2, pw, ph));
    return c;
  }
}
