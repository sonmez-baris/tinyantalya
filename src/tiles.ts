// One layer of the map's image pyramid: loads what's on screen, keeps what was seen lately.
import { Container, ImageSource, Sprite, Texture } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";

export interface Area { x0: number; y0: number; x1: number; y1: number }
interface Tile { sprite: Sprite | null; level: number; x: number; y: number; seen: number; stop: AbortController }

const KEEP = matchMedia("(pointer: coarse)").matches ? 16 : 32;   // tiles a layer holds on to, of four megabytes each; what is on the screen stays anyway

export class TileLayer {
  readonly view = new Container();
  #levels: Container[];
  #tiles = new Map<string, Tile>();
  #frame = 0;
  #shown = -1;   // a blended layer's level on the screen, which the next one replaces piece by piece
  #map: MapData;
  #path: (level: number, k: string) => string | null;
  #changed: () => void;

  constructor(map: MapData, path: (level: number, k: string) => string | null, changed: () => void, blend: "normal" | "add" = "normal") {
    this.#map = map; this.#path = path; this.#changed = changed;
    this.#levels = Array.from({ length: map.levels }, () => new Container());
    for (const l of [...this.#levels].reverse()) { l.blendMode = blend; this.view.addChild(l); }   // sharper levels on top
  }

  /** Is this tile drawn already, or known not to exist? */
  ready(level: number, k: string): boolean { return !!this.#tiles.get(`${level}/${k}`)?.sprite || !this.#path(level, k); }

  /** True once all that is on the screen is there. */
  update(area: Area, level: number, crisp: boolean, stacked: boolean): boolean {
    this.#frame++;
    const top = this.#map.levels - 1, wanted = stacked ? [top, Math.min(top, level + 2), level] : [level];   // coarser ones are here sooner when one flies fast: a sixteenth as many
    const missing: [number, number][] = [];   // of the level asked for
    for (const l of new Set(wanted)) {
      const size = this.#map.tile * 2 ** l, cols = Math.ceil(this.#map.w / size), rows = Math.ceil(this.#map.h / size);
      const x0 = Math.max(0, Math.floor(area.x0 / size)), x1 = Math.min(cols - 1, Math.floor(area.x1 / size)), y0 = Math.max(0, Math.floor(area.y0 / size)), y1 = Math.min(rows - 1, Math.floor(area.y1 / size));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const k = `${x}_${y}`, url = this.#path(l, k);
        if (!url) continue;
        const id = `${l}/${k}`, t = this.#tiles.get(id) ?? this.#load(id, url, l, x, y);
        t.seen = this.#frame;
        if (!t.sprite) { if (l === level) missing.push([x, y]); } else t.sprite.texture.source.scaleMode = crisp && l === 0 ? "nearest" : "linear";
      }
    }
    const whole = !missing.length;
    // an opaque layer keeps the other levels under the new one until that is whole
    if (stacked) this.#levels.forEach((c, l) => { c.visible = l === top || l === level || !whole; }); else this.#hand(level, missing);
    this.#trim(level, KEEP);
    return whole;
  }

  /** A blended layer would shine twice where two levels lie over each other: the last one stays wherever the new one isn't here yet, square by square of the coarser of the two. */
  #hand(level: number, missing: [number, number][]) {
    const was = this.#shown;
    if (!missing.length || was < 0 || !this.#levels[was].children.length) this.#shown = level;
    const from = this.#shown, side = Math.max(level, from), square = (l: number, x: number, y: number) => `${x >> (side - l)}_${y >> (side - l)}`, waiting = new Set(missing.map(([x, y]) => square(level, x, y)));
    this.#levels.forEach((c, l) => { c.visible = l === level || l === from; });
    for (const t of this.#tiles.values()) if (t.sprite) t.sprite.visible = from === level || waiting.has(square(t.level, t.x, t.y)) === (t.level === from);
  }

  /** What one may look at next and isn't here: the screen and one step further away; with `more` also what lies round it, and its middle one step nearer. */
  ahead(area: Area, level: number, more: boolean): string[] {
    const { x0, y0, x1, y1 } = area, w = (x1 - x0) * 0.4, h = (y1 - y0) * 0.4, round = more ? 0.3 * this.#map.tile * 2 ** level : 0;
    const looks: [number, Area][] = [[level, { x0: x0 - round, y0: y0 - round, x1: x1 + round, y1: y1 + round }], [level + 1, area], ...(more ? [[level - 1, { x0: x0 + w, y0: y0 + h, x1: x1 - w, y1: y1 - h }] as [number, Area]] : [])], out: string[] = [];
    for (const [l, a] of looks) if (l >= 0 && l < this.#map.levels) {
      const size = this.#map.tile * 2 ** l;
      for (let y = Math.max(0, Math.floor(a.y0 / size)); y <= Math.min(Math.ceil(this.#map.h / size) - 1, a.y1 / size); y++) for (let x = Math.max(0, Math.floor(a.x0 / size)); x <= Math.min(Math.ceil(this.#map.w / size) - 1, a.x1 / size); x++) {
        const url = this.#tiles.has(`${l}/${x}_${y}`) ? null : this.#path(l, `${x}_${y}`);
        if (url) out.push(url);
      }
    }
    return out;
  }

  hide() { this.#frame++; this.#shown = -1; for (const l of this.#levels) l.visible = false; this.#trim(0, KEEP / 4); }

  #load(id: string, url: string, level: number, x: number, y: number): Tile {
    const t: Tile = { sprite: null, level, x, y, seen: this.#frame, stop: new AbortController() }, size = this.#map.tile * 2 ** level;
    this.#tiles.set(id, t);
    bitmap(mapFile(url), t.stop.signal).then(b => {
      if (t.stop.signal.aborted) { b.close(); return; }
      const s = new Sprite(new Texture({ source: new ImageSource({ resource: b, scaleMode: "linear" }) }));
      s.position.set(x * size, y * size); s.scale.set(2 ** level);
      s.blendMode = "inherit";
      this.#levels[level].addChild(s); t.sprite = s;
      this.#changed();
    }).catch((e: unknown) => {
      if (t.stop.signal.aborted) return;
      console.error(e);
      setTimeout(() => { if (this.#tiles.get(id) === t) { this.#tiles.delete(id); this.#changed(); } }, 4000);   // try again
    });
    return t;
  }

  #trim(level: number, keep: number) {
    for (const [id, t] of this.#tiles) if (!t.sprite && t.seen < this.#frame - 2) { t.stop.abort(); this.#tiles.delete(id); }
    if (this.#tiles.size <= keep) return;
    const old = [...this.#tiles].filter(([, t]) => t.sprite && t.seen < this.#frame && t.level !== this.#map.levels - 1 && (t.level === level || t.level !== this.#shown)).sort((a, b) => Math.abs(b[1].level - level) - Math.abs(a[1].level - level) || a[1].seen - b[1].seen);
    for (const [id, t] of old.slice(0, this.#tiles.size - keep)) {
      const b = t.sprite!.texture.source.resource as ImageBitmap;
      t.sprite!.destroy({ texture: true, textureSource: true }); b.close(); this.#tiles.delete(id);
    }
  }
}
