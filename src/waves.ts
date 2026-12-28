// Water that moves: breakers that roll in and run up the beach, waves that burst on the rocks, swell further out, rivers (rivers.ts).
// It is drawn small and thirty times a second into a picture of their own, which is then laid over the map.
import { Container, Geometry, GlProgram, ImageSource, Mesh, type Renderer, RenderTexture, Shader, Sprite, UniformGroup } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";
import { RIVERS } from "./rivers.ts";
import type { Area } from "./tiles.ts";

interface Plan { cell: number; steps: number; shore: number; far: { cell: number; steps: number; shore: number }; fields: string[]; open: string[]; patches: string[] }
interface Piece { mesh: Mesh<Geometry, Shader> | null; field: ImageSource | null; seen: number }

const EVERY = 1 / 30, KEEP = 60;

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vAt;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;
void main() {
  vAt = aPosition;
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
in vec2 vAt;
out vec4 finalColor;
uniform sampler2D uNear, uFar;
uniform vec2 uTile;
uniform vec3 uNearScale, uFarScale;   // map pixels to a cell, steps to a metre, metres added
uniform float uTime, uSquash, uBlock, uOwn;

float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float((n ^ (n >> 15)) >> 8) / 16777216.0;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
/** Metres from the shore, and how open the spot lies. */
vec2 read(sampler2D t, ivec2 i, vec3 scale) { vec3 c = texelFetch(t, clamp(i, ivec2(0), textureSize(t, 0) - 1), 0).rgb * 255.0; return vec2((c.r * 256.0 + c.g) / scale.y - scale.z, c.b / 255.0); }
vec2 between(sampler2D t, vec2 g, vec3 scale) {
  ivec2 i = ivec2(floor(g));
  vec2 f = g - vec2(i);
  return mix(mix(read(t, i, scale), read(t, i + ivec2(1, 0), scale), f.x), mix(read(t, i + ivec2(0, 1), scale), read(t, i + ivec2(1, 1), scale), f.x), f.y);
}
void over(inout vec4 c, vec3 rgb, float a) { c = vec4(rgb * a, a) + c * (1.0 - a); }

const vec3 FOAM = vec3(0.97, 0.99, 0.98), LACE = vec3(0.88, 0.97, 0.95);
const float BREAK = 12.0, SPEED = 1.7, SWELL = 34.0, SET = 21.0, RUSH = 2.7;   // metres between breakers and metres a second; between swells; between the waves that reach the rocks

/** On the sand: up fast, back slowly, leaving it wet. */
void beach(inout vec4 c, vec2 w, float s, float warp, float open) {
  float a = (SPEED * uTime + warp) / BREAK, k = floor(a), t = a - k, top = (1.4 + 3.6 * noise(w / 13.0 + k * 7.3)) * open;
  float up = t < 0.32 ? sin(t / 0.32 * 1.571) : 0.5 + 0.5 * cos((t - 0.32) / 0.68 * 3.142), edge = top * up + (noise(w * 1.3) - 0.5) * 0.7 * open;
  float before = (1.4 + 3.6 * noise(w / 13.0 + (k - 1.0) * 7.3)) * open, wet = max(t < 0.32 ? edge : top, before * (1.0 - t));
  if (s < edge) {
    over(c, vec3(0.62, 0.86, 0.83), 0.62);
    float lip = t < 0.32 ? 0.9 : 0.5;
    if (edge - s < max(lip + noise(w * 0.9 + k) * 0.5, uBlock / 6.0)) over(c, FOAM, t < 0.32 ? 0.96 : 0.75);
    else if (noise(w * 1.6 + k * 3.0) > 0.62 + t * 0.4) over(c, LACE, 0.7);
  } else if (s < wet) over(c, vec3(0.36, 0.29, 0.2), 0.2 * (1.0 - t * 0.6));
}
/** Off the sand: lines of breakers, dying out behind their crests. */
void breakers(inout vec4 c, vec2 w, float d, float warp, float open) {
  float close = (1.0 - smoothstep(7.0, 44.0, d)) * open;
  if (close <= 0.02) return;
  float at = (d + SPEED * uTime + warp) / BREAK, n = floor(at), back = (at - n) * BREAK;   // back: metres behind the crest
  float broken = noise(w / 12.0 + n * 11.7) * 0.8 + close * 0.62 - 0.52, wide = 0.45 + 0.75 * close;
  if (back > BREAK - 1.5) over(c, vec3(0.04, 0.32, 0.45), 0.24 * close);   // the dark face in front of the next crest
  if (back < 2.6 * close + 0.4) over(c, vec3(0.62, 0.9, 0.88), 0.3 * close);
  if (broken <= 0.0) return;
  float trail = 1.0 + 6.0 * close * min(1.0, broken * 2.2), left = 1.0 - back / trail;
  if (back < max(wide * min(1.0, 0.35 + broken * 3.0), uBlock / 6.0)) over(c, FOAM, 0.95);
  else if (left > 0.0 && noise(w * vec2(0.75, 1.15) + n * 5.0) < left * 0.62) over(c, LACE, 0.8);
}
/** Against the rocks: no line of surf but a rise, a burst as high as the wave was strong, water running down, foam washing back out. */
void rocks(inout vec4 c, vec2 w, float d, float open) {
  float warp = (noise(w / 43.0) - 0.5) * 30.0 + (noise(w / 12.0) - 0.5) * 7.0, hit = (RUSH * uTime + warp) / SET, k = floor(hit), t = (hit - k) * SET / RUSH;   // t: seconds since it struck
  float power = smoothstep(0.28, 0.8, noise(w / 17.0 + k * 7.7)) * open;
  if (d > 0.0) {
    float close = (1.0 - smoothstep(10.0, 46.0, d)) * open, at = (d + RUSH * uTime + warp) / SET, n = floor(at), back = (at - n) * SET, lift = smoothstep(0.28, 0.8, noise(w / 17.0 + n * 7.7));
    if (back > SET - 2.4) over(c, vec3(0.03, 0.24, 0.38), 0.3 * close * (0.4 + lift));
    if (back < 1.0 + 1.8 * lift) over(c, vec3(0.55, 0.85, 0.88), 0.34 * close * (0.4 + lift));
    if (lift > 0.55 && back < max(0.5, uBlock / 6.0) && d < 16.0 && noise(w / 2.4 + n) > 0.4) over(c, FOAM, 0.85 * open);
    float reach = 1.4 * open + 8.5 * power * (1.0 - exp(-t * 1.3)), left = 1.0 - t / 7.4;
    if (d < reach && noise(w * vec2(0.7, 1.0) + vec2(k * 3.0, t * 0.25)) < left * (1.15 - 0.6 * d / reach) * (0.35 + 0.65 * power)) over(c, d < reach * 0.55 && t < 2.5 ? FOAM : LACE, 0.88);
    float ring = abs(d - 2.2 * t - 1.0);   // thrown back
    if (power > 0.35 && t > 1.2 && ring < 0.55 && noise(w / 5.0 + k) > 0.35) over(c, vec3(0.7, 0.92, 0.93), 0.4 * left * power);
  } else {
    float s = -d, jag = noise(vec2(w.x * 0.42 + k * 13.1, k * 3.3)) * 0.65 + noise(vec2(w.x * 1.7 + k * 5.7, k)) * 0.35, tall = (0.9 + 12.5 * power * power) * (0.1 + 1.35 * jag) * step(0.05, open);
    float rise = t / 1.75, h = rise < 1.0 ? tall * 4.0 * rise * (1.0 - rise) : 0.0, wash = 0.8 * open + tall * 0.55;
    if (s < 1.3 * open) over(c, vec3(0.2, 0.16, 0.14), 0.22);   // the wet foot of the cliff
    if (t > 0.8 && t < 5.0 && s < wash && noise(vec2(w.x * 2.1, k * 4.1)) > 0.52 + 0.09 * (t - 0.8)) over(c, vec3(0.8, 0.93, 0.93), 0.62 * (1.0 - (t - 0.8) / 4.2));
    if (s < h) {
      float thin = s / max(h, 0.01), drops = noise(vec2(w.x * 1.5, w.y * 1.5 + t * 7.0) + k);
      if (drops < 1.08 - 0.72 * thin) over(c, FOAM, 0.96 - 0.3 * thin);
      else if (drops < 1.25 - 0.5 * thin) over(c, vec3(0.8, 0.93, 0.95), 0.5);
    }
  }
}
/** Further out: long low swells, a white cap on the highest. */
void swells(inout vec4 c, vec2 w, float d, float far) {
  float s = (d + 3.6 * uTime + (noise(w / 95.0) - 0.5) * 44.0 + (noise(w / 17.0) - 0.5) * 4.0) / SWELL, m = floor(s), b = (s - m) * SWELL, lift = noise(w / vec2(16.0, 24.0) + m * 9.1);
  if (lift <= 0.4) return;
  float h = (lift - 0.4) / 0.6;
  if (b < 1.0 + 3.4 * h) over(c, vec3(0.42, 0.74, 0.86), 0.24 * far);
  else if (b > SWELL - 1.0 - 4.0 * h) over(c, vec3(0.03, 0.2, 0.36), 0.2 * far);
  if (h > 0.62 && b < 0.9 && noise(w / 2.2 + m) > 0.42) over(c, vec3(0.93, 0.98, 0.98), 0.75 * far);
}

void main() {
  vec2 q = uTile + vAt, w = vec2(q.x, q.y / uSquash) / 6.0;
  vec2 out_ = between(uFar, q / uFarScale.x - 0.5, uFarScale);
  float d = out_.x, open = out_.y;
  vec4 c = vec4(0.0);
  if (uOwn > 0.5) {
    float b = floor(texelFetch(uNear, ivec2(vAt / uNearScale.x) + 1, 0).b * 255.0 + 0.5);
    if (b < 0.5) discard;
    bool rock = b > 127.5;
    float free = rock ? (b - 128.0) / 127.0 : (b - 1.0) / 126.0;
    d = between(uNear, vAt / uNearScale.x + 0.5, uNearScale).x;
    if (d < 60.0 && free > 0.02) {
      if (rock) rocks(c, w, d, free);
      else { float warp = (noise(w / 31.0) - 0.5) * 13.0 + (noise(w / 6.0) - 0.5) * 1.8; if (d < 0.0) beach(c, w, -d, warp, free); else breakers(c, w, d, warp, free); }
    }
  }
  float far = smoothstep(26.0, 70.0, d) * open;
  if (far > 0.02) swells(c, w, out_.x, far);
  if (c.a <= 0.0) discard;
  finalColor = c;
}`;

export class Waves {
  readonly view = new Sprite();
  readonly patches: Set<string>;   // tiles whose drawn breakers have a cover
  #map: MapData;
  #plan: Plan;
  #fields: Set<string>;
  #open: Set<string>;
  #streams: Set<string>;
  #far: ImageSource;
  #program = GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: "waves" });
  #current = GlProgram.from({ vertex: VERTEX, fragment: RIVERS, name: "rivers" });
  #quad: Geometry;
  #now = new UniformGroup({ uTime: { value: 0, type: "f32" }, uBlock: { value: 2, type: "f32" } });
  #pieces = new Map<string, Piece>();
  #stage = new Container();
  #picture = RenderTexture.create({ width: 256, height: 256, scaleMode: "nearest", dynamic: true });   // dynamic: without it the sprite keeps the old size when the picture grows, and squeezes the waves onto the land
  #drawn = { x0: 0, y0: 0, x1: 0, y1: 0, block: 0 };
  #since = EVERY;
  #frame = 0;

  static async load(map: MapData): Promise<Waves> {
    const res = await fetch(mapFile("waves/waves.json"));
    if (!res.ok) throw new Error(`waves.json: ${res.status}`);
    return new Waves(map, (await res.json()) as Plan, await bitmap(mapFile("waves/far.png")));
  }

  private constructor(map: MapData, plan: Plan, far: ImageBitmap) {
    this.#map = map; this.#plan = plan; this.#fields = new Set(plan.fields); this.#open = new Set(plan.open); this.#streams = new Set(map.streams); this.patches = new Set(plan.patches);
    this.#far = new ImageSource({ resource: far, scaleMode: "nearest" });
    const t = map.tile;
    this.#quad = new Geometry({ attributes: { aPosition: [0, 0, t, 0, t, t, 0, t] }, indexBuffer: [0, 1, 2, 0, 2, 3] });
    this.view.texture = this.#picture; this.view.visible = false;
  }

  /** Moves the sea on, and draws it anew when it is time or when something comes into view that isn't in the picture. */
  tick(dt: number, area: Area, density: number, renderer: Renderer) {
    this.#now.uniforms.uTime += dt; this.#since += dt;
    const block = density < 1 ? 4 : 2, was = this.#drawn, { tile, w, h } = this.#map;
    const x0 = Math.max(0, Math.floor(area.x0 / block) * block), y0 = Math.max(0, Math.floor(area.y0 / block) * block), x1 = Math.min(w, Math.ceil(area.x1 / block) * block), y1 = Math.min(h, Math.ceil(area.y1 / block) * block), slack = 60 / density;
    const covered = block === was.block && x0 >= was.x0 - slack && y0 >= was.y0 - slack && x1 <= was.x1 + slack && y1 <= was.y1 + slack;   // the area reaches a little past the screen
    if (this.#since < EVERY && covered) return;
    this.#since = this.#since < 2 * EVERY ? Math.max(0, this.#since - EVERY) : 0; this.#frame++;

    this.#stage.removeChildren();
    const cols = Math.ceil(w / tile);
    for (let ty = Math.floor(y0 / tile); ty * tile < y1; ty++) for (let tx = Math.floor(x0 / tile); tx * tile < x1; tx++) {
      const k = `${tx}_${ty}`, own = this.#fields.has(k);
      const show = (p: Piece) => {
        p.seen = this.#frame;
        if (!p.mesh) return;   // its field is on the way
        p.mesh.position.set((tx * tile - x0) / block, (ty * tile - y0) / block); p.mesh.scale.set(1 / block);
        this.#stage.addChild(p.mesh);
      };
      if (own || this.#open.has(k) || this.#map.day[0][ty * cols + tx] === "~") show(this.#pieces.get(k) ?? this.#sea(k, tx, ty, own));
      if (this.#streams.has(k)) show(this.#pieces.get(`river ${k}`) ?? this.#river(k));
    }
    this.#trim();
    this.#drawn = { x0, y0, x1, y1, block };
    this.view.visible = this.#stage.children.length > 0;
    if (!this.view.visible) return;
    const fit = (n: number, has: number) => Math.max(has, Math.ceil(n / block / 128) * 128), pw = fit(x1 - x0, this.#picture.width), ph = fit(y1 - y0, this.#picture.height);   // it only grows
    if (this.#picture.width !== pw || this.#picture.height !== ph) this.#picture.resize(pw, ph);
    this.#now.uniforms.uBlock = block;
    renderer.render({ container: this.#stage, target: this.#picture, clear: true, clearColor: [0, 0, 0, 0] });
    this.view.position.set(x0, y0); this.view.scale.set(block);
  }

  #sea(k: string, tx: number, ty: number, own: boolean): Piece {
    const { cell, steps, shore, far } = this.#plan, tile = this.#map.tile;
    const shader = (near: ImageSource) => new Shader({ glProgram: this.#program, resources: {
      uNear: near, uFar: this.#far, now: this.#now,
      here: { uTile: { value: [tx * tile, ty * tile], type: "vec2<f32>" }, uNearScale: { value: [cell, steps, shore], type: "vec3<f32>" }, uFarScale: { value: [far.cell, far.steps, far.shore], type: "vec3<f32>" }, uSquash: { value: this.#map.squash, type: "f32" }, uOwn: { value: own ? 1 : 0, type: "f32" } },
    } });
    if (own) return this.#load(k, `waves/${k}.png`, shader);
    const p: Piece = { mesh: new Mesh({ geometry: this.#quad, shader: shader(this.#far) }), field: null, seen: this.#frame };
    this.#pieces.set(k, p);
    return p;
  }

  #river(k: string): Piece { return this.#load(`river ${k}`, `streams/${k}.png`, near => new Shader({ glProgram: this.#current, resources: { uNear: near, now: this.#now } })); }

  /** A piece that shows once its picture has arrived. */
  #load(key: string, url: string, shader: (near: ImageSource) => Shader): Piece {
    const p: Piece = { mesh: null, field: null, seen: this.#frame };
    this.#pieces.set(key, p);
    bitmap(mapFile(url)).then(b => {
      if (this.#pieces.get(key) !== p) { b.close(); return; }
      p.field = new ImageSource({ resource: b, scaleMode: "nearest" }); p.mesh = new Mesh({ geometry: this.#quad, shader: shader(p.field) });
    }).catch((e: unknown) => {
      console.error(e);
      setTimeout(() => { if (this.#pieces.get(key) === p) this.#pieces.delete(key); }, 4000);   // try again
    });
    return p;
  }

  #trim() {
    if (this.#pieces.size <= KEEP) return;
    const old = [...this.#pieces].filter(([, p]) => p.seen < this.#frame).sort((a, b) => a[1].seen - b[1].seen);
    for (const [k, p] of old.slice(0, this.#pieces.size - KEEP)) {
      this.#pieces.delete(k); p.mesh?.shader?.destroy(); p.mesh?.destroy();
      if (p.field) { const b = p.field.resource as ImageBitmap; p.field.destroy(); b.close(); }
    }
  }
}
