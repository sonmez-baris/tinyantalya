// Heart of Antalya, the big wheel of Aktur Park: it turns by day and by night, and in the dark its rim, spokes and legs run through
// their programmes of coloured light. Drawn like the waterfalls into a picture of its own, coarser the further away one looks from.
import { Container, Geometry, GlProgram, ImageSource, Mesh, type Renderer, RenderTexture, Shader, Sprite, UniformGroup } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";
import type { Area } from "./tiles.ts";

/** Map pixels: the picture's place, the hub inside it, a metre along the rim's plane, along the axle and upwards. Metres: the rim, the ring of cabins, the hub's height. */
interface Plan { x: number; y: number; w: number; h: number; hub: [number, number]; along: [number, number]; axle: [number, number]; up: number; rim: number; ring: number; cabins: number; tall: number }

const EVERY = 1 / 30, TURN = 120;   // seconds for a turn; the real one takes eighteen minutes
const LEAST = 0.12;                 // screen pixels to a map pixel below which nobody sees it move

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vAt;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;
void main() {
  vAt = aPosition;
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
}`;
const COMMON = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 finalColor;
uniform sampler2D uMask;   // r: nothing stands before the wheel here; g: its legs
uniform vec2 uHub, uAlong, uAxle;
uniform float uTime, uTurn, uGrain, uUp, uRim, uRing, uCabins, uFoot;
const float TAU = 6.2831853;

/** Where the screen shows a point of the wheel: how far from the hub, at what angle, how far along the axle. */
vec2 at(float r, float a, float q) { return uHub + uAlong * (r * cos(a)) + vec2(0.0, uUp * r * sin(a)) + uAxle * q; }
/** The other way round, for a plane across the axle. */
vec2 plane(vec2 at, float q) { vec2 d = at - uHub - uAxle * q; float p = d.x / uAlong.x; return vec2(p, (d.y - uAlong.y * p) / uUp); }
/** Screen distance to a circle round the axle. */
float circle(float r, float q) { vec2 p = plane(vAt, q), n = p / max(0.01, length(p)); return abs(length(p) - r) / length(vec2((n.x - n.y * uAlong.y / uUp) / uAlong.x, n.y / uUp)); }
float line(vec2 a, vec2 b) { vec2 d = b - a, v = vAt - a; return length(v - d * clamp(dot(v, d) / dot(d, d), 0.0, 1.0)); }
/** How much of a pixel something covers that is no further than this from its middle line: all or nothing at full size, a little stronger than true from afar. */
float cover(float d, float wide) { return uGrain < 1.5 ? step(d, wide) : clamp((wide - d) / uGrain + 0.7, 0.0, 1.0) * min(1.0, 4.0 * wide / uGrain); }
`;
const BODY = `${COMMON}
void over(inout vec4 c, vec3 rgb, float a) { c = vec4(rgb * a, a) + c * (1.0 - a); }
const vec3 TUBE = vec3(0.96, 0.97, 0.98), DIM = vec3(0.74, 0.78, 0.82), CABLE = vec3(0.87, 0.9, 0.92);

void cabin(inout vec4 c, float k) {
  float a = k * TAU / uCabins + uTurn, size = 9.6;
  vec2 o = (vAt - at(uRing, a, 0.0)) / size;
  for (float s = -1.0; s < 2.0; s += 2.0) over(c, s > 0.0 ? DIM : TUBE, cover(line(at(uRim, a, 1.2 * s), at(uRing, a, 1.7 * s)), 0.9));   // the bracket that holds it
  float q = dot(o, o);
  if (q > 1.0) return;
  float dz = sqrt(1.0 - q), high = -o.y * 0.5446 + dz * 0.8387, near = dz * 0.5446 + o.y * 0.8387, turn = atan(o.x, near) / TAU * 6.0;   // a ball seen from above
  vec3 paint = mod(floor(mod(k, uCabins) / 3.0), 2.0) < 0.5 ? vec3(0.83, 0.16, 0.14) : vec3(0.95, 0.95, 0.93);
  bool rib = abs(fract(turn) - 0.5) > 0.4 && high < 0.9;
  vec3 glass = high > 0.72 && o.x < 0.1 && o.x > -0.45 ? vec3(0.5, 0.6, 0.68) : high > 0.3 ? vec3(0.24, 0.3, 0.36) : vec3(0.15, 0.19, 0.24);
  float light = o.x * 0.5 - o.y * 0.35 + dz * 0.75;
  vec3 rgb = rib || high > 0.9 || high < -0.12 ? paint * (light > 0.75 ? 1.06 : light > 0.4 ? 0.92 : 0.68) : glass;
  over(c, q > 0.8 ? rgb * 0.62 : rgb, 1.0);
}

void main() {
  if (texelFetch(uMask, ivec2(vAt), 0).r < 0.5) discard;
  vec4 c = vec4(0.0);
  vec2 p = plane(vAt, 0.0);
  float a = atan(p.y, p.x) - uTurn, step1 = TAU / uCabins, k = floor(a / step1 + 0.5), inner = uRim - 2.2;
  if (length(p) < uRing + 5.0 && length(p) > inner - 4.0) {
    float back = circle(uRim, 1.2);
    over(c, vec3(0.1, 0.16, 0.24), 0.4 * cover(back, 1.9)); over(c, DIM, cover(back, 0.95));
  }
  float cable = 1e3;
  for (float i = 0.0; i < uCabins; i++) { float s = mod(i, 2.0) * 2.0 - 1.0, b = i * step1 + uTurn; cable = min(cable, line(at(1.4, b, 5.2 * s), at(inner, b, 0.0))); }
  over(c, CABLE, cover(cable, 0.55) * 0.92);
  if (length(p) < uRing + 5.0 && length(p) > inner - 4.0) {
    float strut = 1e3;
    for (float i = -2.0; i < 3.0; i++) for (float s = -1.0; s < 2.0; s += 2.0) {   // the lattice between the inner tube and the two outer ones
      float b = (k + i) * step1 + uTurn; vec2 root = at(inner, b, 0.0);
      strut = min(strut, min(line(root, at(uRim, b + step1 * 0.5, 1.2 * s)), line(root, at(uRim, b - step1 * 0.5, 1.2 * s))));
    }
    over(c, vec3(0.86, 0.89, 0.91), cover(strut, 0.55));
    over(c, vec3(0.1, 0.16, 0.24), 0.35 * cover(circle(inner, 0.0), 1.6)); over(c, TUBE, cover(circle(inner, 0.0), 0.85));
    float front = circle(uRim, -1.2);
    over(c, vec3(0.1, 0.16, 0.24), 0.4 * cover(front, 1.9)); over(c, TUBE, cover(front, 1.05));
    for (float i = -2.0; i < 3.0; i++) cabin(c, mod(k + i, uCabins));
  }
  if (c.a <= 0.0) discard;
  finalColor = c;
}`;
const LIGHTS = `${COMMON}
const float SHOW = 9.0;   // seconds each programme lasts

vec3 hue(float h) { return clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
/** What a lamp shows, r of the way from the hub to the rim and a of the way round: the programmes seen on photographs. */
vec3 show(float n, float r, float a) {
  if (n < 0.5) { float x = fract(a + uTime * 0.16); return x > 0.955 ? mix(vec3(0.1, 0.35, 1.0), vec3(0.1, 1.0, 0.35), r) : mix(vec3(0.62, 0.12, 1.0), vec3(1.0, 0.86, 1.0), smoothstep(0.35, 0.95, x)); }   // violet, a white hand sweeping round
  if (n < 1.5) return r > 0.97 ? mix(vec3(0.3, 0.3, 1.0), vec3(0.75, 0.35, 1.0), 0.5 + 0.5 * sin(a * TAU + uTime)) : hue(a * 1.0 + uTime * 0.09);   // a rainbow in a blue rim
  if (n < 2.5) return vec3(1.0, 0.05, 0.1) + vec3(0.0, 0.85, 0.8) * smoothstep(0.55, 0.75, 0.5 + 0.5 * sin(r * 9.0 - uTime * 3.2));   // red, white rings running outwards
  if (n < 3.5) return hue(r * 0.85 - uTime * 0.17);   // rings of every colour
  if (n < 4.5) return mix(vec3(0.0, 1.0, 0.42), vec3(0.0, 0.8, 1.0), 0.5 + 0.5 * sin(a * TAU * 3.0 - uTime * 2.0)) * (0.6 + 0.4 * sin(r * 5.0 + uTime * 2.6));   // sea green, breathing
  return mix(vec3(0.12, 0.25, 1.0), vec3(1.0, 0.1, 0.25), smoothstep(-0.15, 0.15, sin(a * TAU + uTime * 0.7))) + 0.25 * step(0.9, fract(a * 6.0 - uTime * 0.5));   // half blue, half red
}
vec3 led(float r, float a) {
  float n = uTime / SHOW, wipe = smoothstep(0.9, 1.0, fract(n)) * 1.05;
  return show(mod(floor(n) + (r < wipe ? 1.0 : 0.0), 6.0), r, a);   // the next one spreads from the hub
}

void main() {
  vec4 m = texelFetch(uMask, ivec2(vAt), 0);
  vec3 c = vec3(0.0);
  if (m.r > 0.5) {
    vec2 p = plane(vAt, 0.0);
    float far = length(p), a = atan(p.y, p.x) - uTurn, step1 = TAU / uCabins, k = floor(a / step1 + 0.5), inner = uRim - 2.2, d = 1e3, which = 0.0;
    for (float i = 0.0; i < uCabins; i++) { float s = mod(i, 2.0) * 2.0 - 1.0, b = i * step1 + uTurn, e = line(at(3.6, b, 4.7 * s), at(inner - 1.2, b, 0.0)); if (e < d) { d = e; which = i; } }
    vec3 spoke = led(min(0.96, far / uRim), fract(which / uCabins));
    c += spoke * (cover(d, 0.95) + 0.34 * exp(-d / 2.6)) + mix(spoke, vec3(1.0), 0.5) * 0.35 * cover(d, 0.5);
    if (far > inner - 6.0 && far < uRim + 6.0) {
      float r = min(circle(uRim, -1.2), circle(inner, 0.0));
      for (float i = -2.0; i < 3.0; i++) { float b = (k + i) * step1 + uTurn; vec2 root = at(inner, b, 0.0); r = min(r, min(line(root, at(uRim, b + step1 * 0.5, -1.2)), line(root, at(uRim, b - step1 * 0.5, -1.2)))); }
      vec3 lamp = led(1.0, fract(a / TAU));
      c += lamp * (cover(r, 0.95) + 0.42 * exp(-r / 3.0));
    }
    c += led(0.5, fract(a / TAU)) * 0.07 * (1.0 - smoothstep(0.55, 1.12, far / uRim));
    for (float i = -1.0; i < 2.0; i++) { vec2 o = vAt - at(uRing, (k + i) * step1 + uTurn, 0.0); c += vec3(0.42, 0.36, 0.26) * step(length(o), 5.0); }   // lit inside
  }
  if (m.g > 0.5) { float h = clamp((uFoot - vAt.y) / (uFoot - uHub.y), 0.0, 1.0); c += led(0.98 - h * 0.5, 0.25) * 0.62; }
  if (max(c.r, max(c.g, c.b)) < 0.01) discard;
  finalColor = vec4(min(c, 1.0), 1.0);
}`;

export class Wheel {
  readonly view = new Container();
  /** What shines in the dark. */
  readonly glow = new Container();
  #plan: Plan;
  #pictures: { stage: Container; sprite: Sprite; into: Container }[];
  #here: UniformGroup;
  #time = 0;
  #turn = 0;
  #grain = 0;
  #since = EVERY;

  static async load(map: MapData): Promise<Wheel> {
    const res = await fetch(mapFile("wheel/wheel.json"));
    if (!res.ok) throw new Error(`wheel.json: ${res.status}`);
    return new Wheel((await res.json()) as Plan, await bitmap(mapFile("wheel/mask.png")), map.squash);
  }

  private constructor(plan: Plan, mask: ImageBitmap, squash: number) {
    const { x, y, w, h, hub, along, axle, up, rim, ring, cabins, tall } = plan, f32 = (value: number) => ({ value, type: "f32" as const }), vec = (value: [number, number]) => ({ value, type: "vec2<f32>" as const });
    this.#plan = plan;
    this.#here = new UniformGroup({ uTime: f32(0), uTurn: f32(0), uGrain: f32(1), uHub: vec(hub), uAlong: vec(along), uAxle: vec(axle), uUp: f32(up), uRim: f32(rim), uRing: f32(ring), uCabins: f32(cabins), uFoot: f32(hub[1] - up * tall + 22.8 * 6 * squash) });
    const uMask = new ImageSource({ resource: mask, scaleMode: "nearest" }), geometry = new Geometry({ attributes: { aPosition: [0, 0, w, 0, w, h, 0, h] }, indexBuffer: [0, 1, 2, 0, 2, 3] });
    this.#pictures = ([[BODY, this.view], [LIGHTS, this.glow]] as const).map(([fragment, into]) => {
      const stage = new Container(), sprite = new Sprite();
      stage.addChild(new Mesh({ geometry, shader: new Shader({ glProgram: GlProgram.from({ vertex: VERTEX, fragment, name: "wheel" }), resources: { uMask, here: this.#here } }) }));
      sprite.position.set(x, y); into.addChild(sprite);
      return { stage, sprite, into };
    });
    this.#pictures[1].sprite.blendMode = "add";
  }

  /** Is it on the screen, and big enough to be seen turning? */
  near(area: Area, density: number) { const { x, y, w, h } = this.#plan; return density > LEAST && x < area.x1 && x + w > area.x0 && y < area.y1 && y + h > area.y0; }

  tick(dt: number, area: Area, density: number, night: number, renderer: Renderer) {
    const { x, y, w, h } = this.#plan, seen = x < area.x1 && x + w > area.x0 && y < area.y1 && y + h > area.y0, now = this.#here.uniforms, grain = 2 ** Math.max(0, Math.min(4, Math.floor(-Math.log2(density))));
    this.view.visible = seen; this.glow.visible = seen && night > 0; this.glow.alpha = night;
    if (!seen) { this.#since = EVERY; return; }
    now.uTime = this.#time += dt; now.uTurn = this.#turn = (this.#turn + (dt / TURN) * 2 * Math.PI) % (2 * Math.PI); this.#since += dt;
    const fresh = grain !== this.#grain;
    if (fresh) {
      this.#grain = now.uGrain = grain;
      for (const p of this.#pictures) { const old = p.sprite.texture; p.stage.scale.set(1 / grain); p.sprite.texture = RenderTexture.create({ width: Math.ceil(w / grain), height: Math.ceil(h / grain) }); p.sprite.scale.set(grain); if (old instanceof RenderTexture) old.destroy(true); }
    }
    for (const p of this.#pictures) p.sprite.texture.source.scaleMode = density >= 1 ? "nearest" : "linear";
    if (!fresh && this.#since < EVERY) return;
    this.#since = this.#since < 2 * EVERY ? Math.max(0, this.#since - EVERY) : 0;
    for (const p of this.#pictures) if (p.into === this.view || night > 0) renderer.render({ container: p.stage, target: p.sprite.texture as RenderTexture, clear: true, clearColor: [0, 0, 0, 0] });
  }
}
