// One layer of the map's image pyramid: loads what's on screen, keeps what was seen lately.
import { Container, ImageSource, Sprite, Texture } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";

export interface Area { x0: number; y0: number; x1: number; y1: number }
interface Tile { sprite: Sprite | null; level: number; seen: number; stop: AbortController }

const KEEP = matchMedia("(pointer: coarse)").matches ? 16 : 32;   // tiles a layer holds on to, of four megabytes each; what is on the screen stays anyway

export class TileLayer {
  readonly view = new Container();
  #levels: Container[];
  #tiles = new Map<string, Tile>();
  #frame = 0;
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
    let whole = true;
    for (const l of new Set(wanted)) {
      const size = this.#map.tile * 2 ** l, cols = Math.ceil(this.#map.w / size), rows = Math.ceil(this.#map.h / size);
      const x0 = Math.max(0, Math.floor(area.x0 / size)), x1 = Math.min(cols - 1, Math.floor(area.x1 / size)), y0 = Math.max(0, Math.floor(area.y0 / size)), y1 = Math.min(rows - 1, Math.floor(area.y1 / size));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const k = `${x}_${y}`, url = this.#path(l, k);
        if (!url) continue;
        const id = `${l}/${k}`, t = this.#tiles.get(id) ?? this.#load(id, url, l, x, y);
        t.seen = this.#frame;
        if (!t.sprite) { if (l === level) whole = false; } else t.sprite.texture.source.scaleMode = crisp && l === 0 ? "nearest" : "linear";
      }
    }
    // a blended layer shows one level at a time; an opaque one keeps the others until the new level is whole
    this.#levels.forEach((c, l) => { c.visible = stacked ? l === top || l === level || !whole : l === level; });
    this.#trim(level, KEEP);
    return whole;
  }

  hide() { this.#frame++; for (const l of this.#levels) l.visible = false; this.#trim(0, KEEP / 4); }

  #load(id: string, url: string, level: number, x: number, y: number): Tile {
    const t: Tile = { sprite: null, level, seen: this.#frame, stop: new AbortController() }, size = this.#map.tile * 2 ** level;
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
    const old = [...this.#tiles].filter(([, t]) => t.sprite && t.seen < this.#frame && t.level !== this.#map.levels - 1).sort((a, b) => Math.abs(b[1].level - level) - Math.abs(a[1].level - level) || a[1].seen - b[1].seen);
    for (const [id, t] of old.slice(0, this.#tiles.size - keep)) {
      const b = t.sprite!.texture.source.resource as ImageBitmap;
      t.sprite!.destroy({ texture: true, textureSource: true }); b.close(); this.#tiles.delete(id);
    }
  }
}
