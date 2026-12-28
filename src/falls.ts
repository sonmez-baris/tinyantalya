// Waterfalls whose water runs: strands that speed up on their way down, foam that boils where they land and drifts off, a little mist.
// Like the waves they are drawn thirty times a second into a picture of their own; it is as fine as the map.
import { Container, Geometry, GlProgram, ImageSource, Mesh, type Renderer, RenderTexture, Shader, Sprite, Texture } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";
import type { Area } from "./tiles.ts";

/** `x`, `y`, `w`, `h`: the map pixels a picture may touch, `grain` of them to each of its own; `lay`: it brings what lies behind the water; `lip` and `foot` inside it; `way` out to sea; `wide` and `high` in metres. A picture of foam alone may have two waters. */
interface Plan { name: string; x: number; y: number; w: number; h: number; grain: number; lay: boolean; mist: boolean; lip: number; high: number; water: { foot: [number, number]; way: [number, number]; wide: number }[] }
interface Fall { plan: Plan; ground: Sprite | null; view: Sprite; stage: Container; shader: Shader; picture: RenderTexture; since: number }

const EVERY = 1 / 30;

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
uniform sampler2D uMask;
uniform vec2 uFoot, uWay, uFootB, uWayB;
uniform float uTime, uSquash, uLip, uWide, uWideB, uHigh, uMist;   // B: the other water, if there is one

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
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 3.1) * 0.15; }
void over(inout vec4 c, vec3 rgb, float a) { c = vec4(rgb * a, a) + c * (1.0 - a); }

const vec3 WHITE = vec3(1.0), PALE = vec3(0.9, 0.957, 0.973), BLUE = vec3(0.749, 0.878, 0.918), DEEP = vec3(0.576, 0.765, 0.839);
const vec3 LACE = vec3(0.85, 0.95, 0.945);

/** Strands, puffs and lumps grow with the water they belong to, though not as fast. */
float coarse(float wide) { return clamp(sqrt(wide / 4.0), 1.0, 2.0); }
/** How far round it the water boils where it lands. */
float boils(float wide) { return min(wide, 4.0 + (wide - 4.0) * 0.8); }
/** The time water needs to get a share t of the way down, as a share of the whole fall: slow at the lip, then faster and faster. */
float since(float t) { return (sqrt(0.0144 + 3.52 * t) - 0.12) / 1.76; }

/** The water one fall leaves on the sea: full of air and pale, a fan of streaks flung out from where it lands, and lace that drifts away on it. */
void foam(inout vec4 c, vec2 foot, vec2 way, float wide) {
  vec2 p = vec2(vAt.x - foot.x, (foot.y - vAt.y) / uSquash) / 6.0;   // metres from where it lands
  float a = dot(p, way), b = dot(p, vec2(-way.y, way.x)), far = wide * 6.5 + 10.0, on = max(0.0, a), span = wide * 0.75 + 2.0 + on * 0.2;
  if (a < -wide * 1.6 - 4.0 || a > far || abs(b) > span * 1.7 + wide) return;
  float boil = boils(wide), r = length(p), left = 1.0 - on / far, side = (b / span) * (b / span), back = max(0.0, -a);
  float air = left * 0.9 - side * 0.55 - smoothstep(0.0, wide * 1.4, back) + (fbm(vec2(a - uTime * 1.1, b) / 9.0) - 0.5) * 0.7;
  if (air > 0.55) over(c, vec3(0.62, 0.87, 0.86), 0.6); else if (air > 0.32) over(c, vec3(0.435, 0.8, 0.82), 0.5); else if (air > 0.08) over(c, vec3(0.275, 0.69, 0.76), 0.5);
  vec2 q = vec2(a - uTime * 1.5, b);
  q += (vec2(noise(q / 8.0 + uTime * 0.05), noise(q / 8.0 + 40.0 - uTime * 0.04)) - 0.5) * vec2(10.0, 8.0);
  float one = 1.0 - abs(2.0 * noise(q / vec2(7.0, 2.4)) - 1.0), two = 1.0 - abs(2.0 * noise(q / vec2(3.0, 1.1) + 17.0) - 1.0), lace = one * 0.5 + two * 0.32 + noise(q / vec2(0.9, 0.5) + 5.0) * 0.26;   // torn into flecks
  float need = 1.0 - 0.42 * pow(left, 1.6) + side * 0.3 + smoothstep(0.0, wide, back) * 0.6;
  if (lace > need + 0.12) over(c, WHITE, 0.95); else if (lace > need) over(c, LACE, 0.8);
  float fan = 1.0 - (r - boil * 0.6) / (boil * 1.6), ang = atan(b, a) * wide * 1.9 + 200.0;
  if (fan > 0.0) {   // flung outwards, each streak on its own
    float ray = noise(vec2(ang, (r - uTime * 5.5) / 6.0)) * 0.7 + noise(vec2(ang * 2.3, (r - uTime * 7.5) / 4.0 + 9.0)) * 0.3;
    if (ray > 1.0 - fan * 0.6) over(c, WHITE, 0.9); else if (ray > 0.88 - fan * 0.6) over(c, LACE, 0.55);
  }
  // it boils where it lands: white, with darker water turning up in it
  float churn = 0.0;
  for (int j = 0; j < 2; j++) {   // pushed outwards for a moment, then begun anew while the other one shows: pushed on for ever it would stretch into noise
    float beat = uTime / 1.7 + float(j) * 0.5, age = fract(beat);
    vec2 o = p / 1.6 + floor(beat) * vec2(17.3, 9.1) + float(j) * 31.0, push = p / (r + 1.0) * age;
    churn += (1.0 - abs(2.0 * age - 1.0)) * (noise(o - push * 3.4) * 0.6 + noise(o * 2.3 - push * 6.0) * 0.4);
  }
  float core = 1.25 - r / boil + (churn - 0.5) * 0.95;
  if (core > 0.5) over(c, WHITE, 1.0); else if (core > 0.3) over(c, LACE, 0.9);
}

void main() {
  vec3 m = floor(texelFetch(uMask, ivec2(vAt), 0).rgb * 255.0 + 0.5);
  int kind = int(m.r) / 32;
  float last = 0.62 * sqrt(uHigh / 4.9);   // seconds from lip to sea, a little hurried
  vec4 c = vec4(0.0);

  if ((kind & 2) != 0) {   // over the face of the cliff, in threads that catch on it
    float t = clamp((vAt.y - uLip) / max(1.0, uFoot.y - uLip), 0.0, 1.0), x = vAt.x / 6.0, run = since(t) - uTime / (last * 1.7);
    if (uWay.y > 0.3) { vec2 to = normalize(vec2(uWay.x, -uWay.y * uSquash)); x = dot(vAt, vec2(-to.y, to.x)) / 6.0; run = dot(vAt, to) / 60.0 - uTime / 1.9; }   // one that runs away from us goes up the screen
    float broad = noise(vec2(x / 1.3, run * 2.2 + 5.0)), fine = noise(vec2(x / 0.4, run * 8.0 + broad * 2.5)), still = noise(vec2(x / 0.75, 3.0));
    over(c, fine > 0.66 ? WHITE : broad + still > 0.92 ? PALE : fine > 0.3 ? mix(BLUE, PALE, 0.55) : still > 0.45 ? BLUE : DEEP, 1.0);
  }
  if ((kind & 4) != 0) {   // on the sea
    foam(c, uFoot, uWay, uWide);
    if (uWideB > 0.0) foam(c, uFootB, uWayB, uWideB);
  }
  if ((kind & 1) != 0) {   // through the air: torn into strands, the cliff showing between them
    float t = m.g / 255.0, u = (m.b / 255.0 - 0.5) * uWide * (1.0 + t * 0.12), edge = abs(m.b / 255.0 - 0.5) * 2.0, run = since(t) - uTime / last;
    float strand = noise(vec2(u / 0.95 / coarse(uWide) + 30.0, run * 2.3)), fine = noise(vec2(u / 0.36 / coarse(uWide) + 60.0, run * 9.0 + strand * 3.0));
    bool gap = t > 0.955 + noise(vec2(u * 1.3, uTime * 3.0)) * 0.06 || t > 0.05 && (strand < 0.2 - t * 0.1 || edge > 0.84 + noise(vec2(run * 11.0, 4.0)) * 0.22);
    if ((1.0 - edge) * uWide < 0.8 && t < 0.88) over(c, vec3(0.42, 0.62, 0.72), 0.55);   // a shadow along its sides sets it off from the water behind
    if (!gap) over(c, fine > 0.6 || t > 0.9 - fine * 0.12 ? WHITE : fine > 0.42 ? PALE : fine > 0.27 ? BLUE : DEEP, 1.0);
  }
  // spray thrown up at its foot, thinning as it rises
  float wash = boils(uWide);
  vec2 s = (vAt - uFoot) / 6.0 + vec2(0.0, wash * 0.8);
  float cloud = uMist > 0.5 && (uWay.y < 0.3 || (kind & 4) != 0) ? 1.0 - length(s / vec2(uWide * 0.5 + wash * 1.3, wash * 2.0)) : 0.0;
  if (cloud > 0.0) {
    float puff = cloud * 0.95 + fbm(vec2(s.x / 3.2 + sin(uTime * 0.3) * 0.5, s.y / 2.6 + uTime * 0.8)) - 0.95;
    if (puff > 0.3) over(c, WHITE, 0.42); else if (puff > 0.16) over(c, WHITE, 0.28); else if (puff > 0.04) over(c, WHITE, 0.14);
  }
  if (c.a <= 0.0) discard;
  finalColor = c;
}`;

export class Falls {
  /** What lies behind the water, over the water that was drawn there; under the waves. */
  readonly ground = new Container();
  readonly view = new Container();
  #falls: Fall[];

  static async load(map: MapData): Promise<Falls> {
    const res = await fetch(mapFile("falls/falls.json"));
    if (!res.ok) throw new Error(`falls.json: ${res.status}`);
    const plans = (await res.json()) as Plan[];
    return new Falls(map, plans, await Promise.all(plans.map(p => Promise.all([bitmap(mapFile(`falls/${p.name}.png`)), p.lay ? bitmap(mapFile(`falls/${p.name}.webp`)) : null]))));
  }

  private constructor(map: MapData, plans: Plan[], art: [ImageBitmap, ImageBitmap | null][]) {
    const program = GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: "falls" });
    this.#falls = plans.map((plan, i) => {
      const { x, y, w, h, grain, water: [one, two] } = plan, [mask, behind] = art[i], picture = RenderTexture.create({ width: Math.ceil(w / grain), height: Math.ceil(h / grain), scaleMode: "nearest" }), ground = behind && new Sprite(new Texture({ source: new ImageSource({ resource: behind, scaleMode: "nearest" }) })), view = new Sprite(picture);
      const shader = new Shader({ glProgram: program, resources: {
        uMask: new ImageSource({ resource: mask, scaleMode: "nearest" }),
        here: { uTime: { value: 0, type: "f32" }, uFoot: { value: one.foot, type: "vec2<f32>" }, uWay: { value: one.way, type: "vec2<f32>" }, uFootB: { value: two?.foot ?? [0, 0], type: "vec2<f32>" }, uWayB: { value: two?.way ?? [0, 0], type: "vec2<f32>" }, uSquash: { value: map.squash, type: "f32" }, uLip: { value: plan.lip, type: "f32" }, uWide: { value: one.wide, type: "f32" }, uWideB: { value: two?.wide ?? 0, type: "f32" }, uMist: { value: plan.mist ? 1 : 0, type: "f32" }, uHigh: { value: plan.high, type: "f32" } },
      } });
      const stage = new Container();
      stage.scale.set(1 / grain);
      stage.addChild(new Mesh({ geometry: new Geometry({ attributes: { aPosition: [0, 0, w, 0, w, h, 0, h] }, indexBuffer: [0, 1, 2, 0, 2, 3] }), shader }));
      view.position.set(x, y); view.scale.set(grain); this.view.addChild(view);
      if (ground) { ground.position.set(x, y); this.ground.addChild(ground); }
      return { plan, ground, view, stage, shader, picture, since: EVERY };
    });
  }

  tick(dt: number, area: Area, density: number, renderer: Renderer) {
    this.view.visible = this.ground.visible = true;
    for (const f of this.#falls) {
      const { x, y, w, h } = f.plan, seen = x < area.x1 && x + w > area.x0 && y < area.y1 && y + h > area.y0;
      f.view.visible = seen; if (f.ground) f.ground.visible = seen;
      if (!seen) { f.since = EVERY; continue; }   // drawn as soon as it comes into view
      f.shader.resources.here.uniforms.uTime += dt; f.since += dt;
      for (const s of [f.view, f.ground]) if (s) s.texture.source.scaleMode = density >= 1 ? "nearest" : "linear";
      if (f.since < EVERY) continue;
      f.since = f.since < 2 * EVERY ? f.since - EVERY : 0;
      renderer.render({ container: f.stage, target: f.picture, clear: true, clearColor: [0, 0, 0, 0] });
    }
  }
}
