// The Land of Legends moves: trains run its coasters, boats and gondolas its water, carousels turn, ships swing, towers drop, and its fountains
// play; in the dark all of it shines. Which way each of them goes, and when it is where, the pipeline has worked out (pipeline/rides.ts). They are
// drawn on the drawing's own pixels and hidden by whatever stands before them. A place is loaded once it comes into view.
import { Container, Geometry, GlProgram, ImageSource, Mesh, type Renderer, RenderTarget, RenderTexture, Shader, Sprite, State, Texture, UniformGroup } from "pixi.js";
import { bitmap, mapFile, type MapData } from "./data.ts";
import { carried, type Motion, type Pose, pose } from "./motion.ts";
import { between, made, piece, type V } from "./pieces.ts";
import type { Area } from "./tiles.ts";

type CarKind = "hyper" | "steam" | "boat" | "raft" | "tub";
/** From which corner of a place's mesh on, and how many; whether any of it shines. */
type Part = { from: number; count: number; lit: boolean };
/** What turns or swings in its place: metres from the place's foot, and heights above the sea; `by`: the number of the one that carries it. */
type Body = Part & { at: V; motion: Motion; by?: number };
/** `models`: cars drawn for this way alone, by turns. `s` and `t`: metres along the way and seconds, step by step; `way`: ten numbers to a step: map pixels inside the picture, metres above the sea, where the nose and the heads point, and whether it shows there. */
interface Ride { car?: CarKind; models?: Part[]; cars: number; gap: number; trains: number; wait: number; closed: boolean; s: number[]; t: number[]; way: number[]; splash?: { at: V; step: number } }
/** A jet: map pixels inside the picture and metres above the sea where it rises, how high, how thick, how far it leans for each metre, and its light, or -1. */
type Jet = [number, number, number, number, number, number, number, number];
/** A place in map pixels. `lay`: it brings what lies behind those that are drawn on the tiles; `dusk`: and what shines there without them; `mesh`: and shapes of its own. `foot`: the pixel its bodies are measured from; `deep`: how low and how high they reach. */
interface Show { name: string; x: number; y: number; w: number; h: number; lay: boolean; dusk: boolean; mesh?: boolean; ride?: Ride; jets?: Jet[]; bodies?: Body[]; foot?: [number, number]; deep?: [number, number] }
interface Plan { ppm: number; rise: number; floor: number; step: number; sun: V; shows: Show[] }

const EVERY = 1 / 30, NUMBERS = 10, SPLASHES = 26, SPRAY = 2.4;   // seconds between two pictures of the water; numbers to a step; jets a boat throws up, and for how long
const PLAIN = `#version 300 es
in vec2 aPosition;
out vec2 vAt;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;
void main() { vAt = aPosition; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`;
/** What stands at a pixel, and whether it hides something so many metres above the sea there: on one line of sight the higher point is the nearer one. */
const BEFORE = `
uniform sampler2D uMask;
uniform vec2 uCode;   // the heights' first and their step
bool before(vec2 at, float high) { float c = texelFetch(uMask, ivec2(floor(at)), 0).r * 255.0; return c > 0.5 && uCode.x + (c - 1.0) * uCode.y > high + 0.45; }`;

const CAR = `#version 300 es
in vec3 aPosition, aNormal, aPaint, aNeon;
in vec2 aBob;    // metres up and down on its own, and when
in float aRule;
out vec3 vPaint, vNormal, vNeon;
out vec2 vAt;
out float vHigh;
flat out float vRule;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix, uPose;
uniform vec3 uPlace, uLens;   // where it is; pixels to a metre across, up the ground and upwards
uniform vec2 uCorner;
uniform float uTime;
void main() {
  vec3 w = uPose * (aPosition + vec3(0.0, 0.0, aBob.x * sin(uTime * 2.1 + aBob.y * 6.2832)));
  vPaint = aPaint; vNeon = aNeon; vRule = aRule; vNormal = uPose * aNormal; vHigh = uPlace.z + w.z;
  vAt = uPlace.xy + vec2(w.x * uLens.x, -w.y * uLens.y - w.z * uLens.z);
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(vAt - uCorner, 1.0)).xy, (45.0 - vHigh) / 60.0, 1.0);
}`;
/** The light on a car the viewer made (rule 3), and on shapes from the drawing: as the painter has it on walls and roofs, rods and round things (pipeline/paint.ts). */
const PAINTED = `#version 300 es
precision highp float;
in vec3 vPaint, vNormal, vNeon;
in vec2 vAt;
in float vHigh;
flat in float vRule;
out vec4 finalColor;
uniform vec3 uSun;
uniform vec2 uDeep;    // how low the thing reaches and over how many metres; none: its own edges stay unmarked
uniform float uGlow;
${BEFORE}
const vec3 SHADE = vec3(0.54, 0.61, 0.74);
vec3 light(vec3 n) {
  float l = dot(n, uSun);
  if (vRule > 2.5) return l > 0.8 ? vec3(1.06) : l > 0.5 ? vec3(0.97) : l > 0.1 ? vec3(0.8, 0.82, 0.86) : vec3(0.52, 0.58, 0.7);
  if (vRule > 1.5) return l > 0.8 ? vec3(1.16) : l > 0.55 ? vec3(1.04) : l > 0.28 ? vec3(0.93) : l > 0.02 ? vec3(0.8) : SHADE;
  if (vRule > 0.5) return vec3(l > 0.9 ? 1.6 : l > 0.7 ? 1.3 : l > 0.4 ? 1.0 : l > 0.1 ? 0.72 : 0.5);
  if (n.z > 0.97) return vec3(1.0);
  if (n.z < -0.3) return SHADE * 0.8;
  if (n.z < 0.15) { float w = dot(n.xy, normalize(uSun.xy)); return w > 0.6 ? vec3(1.03) : w > 0.2 ? vec3(0.96) : w > -0.12 ? vec3(0.87) : SHADE * 0.95; }
  return vec3(l > 0.84 ? 1.1 : l > 0.72 ? 1.0 : l > 0.5 ? 0.85 : 0.7);
}
void main() {
  if (before(vAt, vHigh)) discard;
  finalColor = uGlow > 0.5 ? vec4(vNeon, 1.0) : vec4(min(vPaint * light(normalize(vNormal)), 1.0), uDeep.y > 0.0 ? 0.5 + 0.5 * clamp((vHigh - uDeep.x) / uDeep.y, 0.0, 1.0) : 1.0);
}`;
/** The picture of something that moves, with the dark line round it that everything on the drawing has, and those where one part of it stands before another. */
const LINED = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 finalColor;
uniform sampler2D uPicture;
uniform vec3 uLight;
uniform float uStep;    // how much of the picture's alpha is half a metre
void main() {
  ivec2 p = ivec2(vAt);
  vec4 c = texelFetch(uPicture, p, 0);
  float near = max(max(texelFetch(uPicture, p + ivec2(1, 0), 0).a, texelFetch(uPicture, p - ivec2(1, 0), 0).a), max(texelFetch(uPicture, p + ivec2(0, 1), 0).a, texelFetch(uPicture, p - ivec2(0, 1), 0).a));
  if (c.a < 0.25) { if (near < 0.25) discard; finalColor = vec4(0.01, 0.035, 0.065, 0.45); return; }
  finalColor = vec4(c.rgb * (uStep > 0.0 && near > c.a + uStep ? 0.66 : 1.0) * uLight, 1.0);
}`;

const JET = `#version 300 es
in vec2 aPosition, aSpot;
in vec4 aJet;
in vec3 aNeon;
in float aBase;
out vec2 vAt, vSpot;
out vec4 vJet;
out vec3 vNeon;
out float vBase;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;
uniform vec2 uCorner;
void main() {
  vAt = aPosition; vSpot = aSpot; vJet = aJet; vNeon = aNeon; vBase = aBase;
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition - uCorner, 1.0)).xy, 0.0, 1.0);
}`;
const WATER = `#version 300 es
precision highp float;
precision highp int;
in vec2 vAt, vSpot;       // vSpot: metres to the side of the jet and up it
in vec4 vJet;             // how high it is, how thick, where in its dance, and whether a boat throws it up
in vec3 vNeon;
in float vBase;
out vec4 finalColor;
uniform float uTime, uSplash, uGlow;
${BEFORE}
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
void main() {
  float u = abs(vSpot.x), v = vSpot.y, own = vJet.z * 1.7, high = vJet.x * (vJet.w > 0.5 ? uSplash : 1.12 + 0.27 * sin(uTime * 1.15 + vJet.z) + 0.08 * sin(uTime * 2.9 + vJet.z * 2.3));
  if (high < 0.12 || before(vAt, vBase + max(0.0, v))) discard;
  float t = v / high, wide = max(vJet.y * (1.0 - 0.55 * t), 0.09), fan = (0.12 + 0.2 * high) * sqrt(max(0.0, 1.0 - t));
  vec3 c = vec3(0.0); float a = 0.0;
  if (v >= 0.0 && t < 1.0) {
    float run = noise(vec2(vSpot.x * 8.0 + own * 9.0, v * 1.7 - uTime * 7.0)), drop = noise(vec2(vSpot.x * 7.0 + own * 5.0 + 90.0, v * 2.4 + uTime * 5.5));
    if (u < wide && run > (t - 0.8) * 4.0) { c = run > 0.6 ? vec3(1.0) : run > 0.3 ? vec3(0.9, 0.965, 0.98) : vec3(0.72, 0.88, 0.94); a = 0.95; }   // going up
    else if (u < fan && drop > (u > fan - 0.2 ? 0.52 : 0.72)) { c = drop > 0.8 ? vec3(1.0) : vec3(0.86, 0.95, 0.98); a = 0.78; }                    // and coming down
  }
  if (a == 0.0 && abs(v) < 0.3 && u < vJet.y + 0.2 + 0.13 * high && noise(vec2(vSpot.x * 5.0 + own * 3.0, uTime * 5.0 + v * 4.0)) > 0.5) { c = vec3(0.96, 0.99, 1.0); a = 0.75; }   // where it lands
  if (uGlow > 0.5) {
    if (vNeon.r + vNeon.g + vNeon.b < 0.01) discard;
    vec3 shine = vNeon * (a * 0.85 + (v > -0.2 && t < 1.05 ? 0.3 * exp(-max(0.0, u - wide) / 0.3) : 0.0));
    if (max(shine.r, max(shine.g, shine.b)) < 0.02) discard;
    finalColor = vec4(shine, 1.0);
    return;
  }
  if (a == 0.0) discard;
  finalColor = vec4(c * a, a);
}`;

const SKIN = [0xd9a07a, 0x8a5a40, 0xc4875a, 0xe0b088], SHIRTS = [0xd23b2e, 0xf0c33c, 0x2f5f9e, 0xf4f4f0, 0x2f9a6a, 0xe58fa8, 0x2b2f36];
const block = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, side: number, top = side) => {
  const low: V[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], high = low.map(([x, y]): V => [x, y, z1]);
  piece([...low.map((p, i) => ({ p: [p, low[(i + 1) % 4], high[(i + 1) % 4], high[i]], c: side })), { p: low, c: side }, { p: high, c: top }]);
};
const rider = (x: number, y: number, z: number, k: number) => { block(x - 0.2, x + 0.2, y - 0.24, y + 0.24, z, z + 0.55, SHIRTS[k % SHIRTS.length]); block(x - 0.15, x + 0.15, y - 0.15, y + 0.15, z + 0.55, z + 0.88, SKIN[k % SKIN.length], k % 3 ? 0x3a2a22 : 0x8a5a3a); };
/** The `k`th car of a train; metres, the middle of the track at its origin. */
const CARS: Record<CarKind, (k: number) => void> = {
  hyper(k) {
    block(-1.1, 1.1, -0.72, 0.72, 0.25, 0.5, 0x23303a); block(-1.12, 1.12, -0.82, 0.82, 0.5, 1.05, 0x3fa648, 0x4cb857);
    if (!k) between([[1.12, -0.82, 0.4], [1.12, 0.82, 0.4], [1.12, 0.82, 1.15], [1.12, -0.82, 1.15]], [[1.9, -0.3, 0.45], [1.9, 0.3, 0.45], [1.9, 0.3, 0.7], [1.9, -0.3, 0.7]], () => 0x3fa648, 0xf0c33c);
    for (const [i, x] of [0.5, -0.6].entries()) { block(x - 0.42, x - 0.3, -0.62, 0.62, 1, 1.5, 0x2f7d38); for (const y of [-0.36, 0.36]) rider(x, y, 0.95, k * 5 + i * 3 + (y > 0 ? 1 : 0)); }
  },
  steam(k) {
    if (k) { block(-0.75, 0.75, -0.62, 0.62, 0.2, 0.85, 0x2f8a84, 0xcf9a62); rider(0.1, -0.05, 0.8, k * 3); return; }
    block(-0.85, 0.95, -0.55, 0.55, 0.2, 0.6, 0x1d2126); block(-0.1, 0.9, -0.38, 0.38, 0.6, 1.25, 0x23303a, 0x34434f); block(-0.85, -0.15, -0.58, 0.58, 0.6, 1.8, 0xb8342c, 0x23303a);
    block(0.5, 0.78, -0.14, 0.14, 1.25, 1.9, 0x1d2126); block(0.42, 0.86, -0.22, 0.22, 1.9, 2.15, 0x1d2126); block(0.95, 1.2, -0.45, 0.45, 0.15, 0.4, 0xd8b04a);
  },
  boat(k) {
    block(-2.8, 2.8, -1.1, 1.1, 0.05, 0.4, 0x0f4f5c); block(-2.9, 2.8, -1.25, 1.25, 0.4, 1.05, 0x1b8292, 0x2596a6);
    between([[2.8, -1.2, 0.2], [2.8, 1.2, 0.2], [2.8, 1.2, 1.25], [2.8, -1.2, 1.25]], [[3.7, -0.6, 0.6], [3.7, 0.6, 0.6], [3.7, 0.6, 0.95], [3.7, -0.6, 0.95]], () => 0x1b8292, 0x2596a6);
    for (let i = -2; i <= 2; i++) for (const y of [-0.55, 0.55]) { block(i * 1.1 - 0.48, i * 1.1 - 0.3, y - 0.4, y + 0.4, 1.05, 1.8, 0x161c22); rider(i * 1.1 - 0.02, y, 1, k + i * 3 + 9 + (y > 0 ? 2 : 0)); }
  },
  raft(k) {
    const ring = (r: number, w: number, z: number): V[] => Array.from({ length: 8 }, (_, i): V => [Math.cos(((i + 0.5) * Math.PI) / 4) * r, Math.sin(((i + 0.5) * Math.PI) / 4) * w, z]);
    between(ring(1.45, 0.8, 0), ring(1.55, 0.88, 0.25), () => 0xe0a820); between(ring(1.55, 0.88, 0.25), ring(1.4, 0.72, 0.5), () => 0xfdd022, 0xfdd022);
    for (const [i, x] of [0.7, -0.1, -0.85].entries()) rider(x, 0, 0.4, k * 2 + i);
  },
  tub(k) {
    if (k) { block(-0.85, 0.85, -0.6, 0.6, 0.1, 0.75, 0xa8712f, 0xf4cc16); rider(0, 0, 0.65, k * 2); return; }
    block(-0.9, 0.9, -0.6, 0.6, 0.1, 0.75, 0xa8712f, 0x8a5a34); block(-0.2, 0.95, -0.42, 0.42, 0.75, 1.4, 0xb98a4a, 0xd0a060); block(0.55, 0.85, -0.15, 0.15, 1.4, 2, 0xc9ced2);
  },
};

const f32 = (value: number) => ({ value, type: "f32" as const }), vec2 = (value: number[]) => ({ value: new Float32Array(value), type: "vec2<f32>" as const }), vec3 = (value: number[]) => ({ value: new Float32Array(value), type: "vec3<f32>" as const });
const unit = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const pixels = (resource: ImageBitmap) => new ImageSource({ resource, scaleMode: "nearest" });
const touches = (x: number, y: number, w: number, h: number, area: Area) => x < area.x1 && x + w > area.x0 && y < area.y1 && y + h > area.y0;

/** What everything that moves needs: the plan, how flat the ground lies, the programs, the light of the hour. */
interface Kit { plan: Plan; squash: number; car: GlProgram; lined: GlProgram; dusk: UniformGroup<{ uLight: { value: Float32Array; type: "vec3<f32>" } }> }
const poseOf = () => new UniformGroup({ uPose: { value: new Float32Array(9), type: "mat3x3<f32>" as const }, uPlace: vec3([0, 0, 0]) });

/** Shapes that are drawn together, each in a pose of its own, on a picture `w` by `h`; and what of them shines. */
class Figure {
  readonly view: Mesh<Geometry, Shader>;
  readonly glow: Sprite | null = null;
  readonly parts: { uniforms: ReturnType<typeof poseOf>; meshes: Mesh<Geometry, Shader>[] }[];
  #pictures: { stage: Container; target: RenderTarget }[];
  #frame;

  /** `deep`: how low they reach, and over how many metres. */
  constructor(shapes: Geometry[], w: number, h: number, deep: [number, number], lit: boolean, mask: ImageSource, { plan, squash, car, lined, dusk }: Kit) {
    const solid = State.for2d(), { ppm } = plan;
    solid.depthTest = true; solid.depthMask = true; solid.blend = false;
    this.#frame = new UniformGroup({ uCorner: vec2([0, 0]), uLens: vec3([ppm, ppm * squash, ppm * plan.rise]), uCode: vec2([plan.floor, plan.step]), uSun: vec3(unit(plan.sun)), uDeep: vec2(deep), uTime: f32(0) });
    this.parts = shapes.map(() => ({ uniforms: poseOf(), meshes: [] }));
    const pictures = (lit ? [0, 1] : [0]).map(shine => {
      const stage = new Container(), picture = RenderTexture.create({ width: w, height: h, scaleMode: "nearest" }), kind = new UniformGroup({ uGlow: f32(shine) });
      for (const [i, geometry] of shapes.entries()) { const mesh = new Mesh({ geometry, shader: new Shader({ glProgram: car, resources: { uMask: mask, frame: this.#frame, own: this.parts[i].uniforms, kind } }), state: solid }); stage.addChild(mesh); this.parts[i].meshes.push(mesh); }
      return { stage, picture, target: new RenderTarget({ colorTextures: [picture], depth: true }) };
    });
    this.#pictures = pictures;
    this.view = new Mesh({ geometry: new Geometry({ attributes: { aPosition: [0, 0, w, 0, w, h, 0, h] }, indexBuffer: [0, 1, 2, 0, 2, 3] }), shader: new Shader({ glProgram: lined, resources: { uPicture: pictures[0].picture.source, dusk, edge: { uStep: f32(deep[1] ? 0.25 / deep[1] : 0) } } }) });
    if (lit) { this.glow = new Sprite(pictures[1].picture); this.glow.blendMode = "add"; }
  }
  /** Draws it as its parts stand now, the picture's corner at a pixel of the place's. */
  draw(x: number, y: number, show: Show, time: number, night: number, renderer: Renderer) {
    const { uniforms } = this.#frame;
    uniforms.uCorner[0] = x; uniforms.uCorner[1] = y; uniforms.uTime = time; this.#frame.update();
    this.place(true, night); this.view.position.set(show.x + x, show.y + y); this.glow?.position.set(show.x + x, show.y + y);
    for (const [i, { stage, target }] of this.#pictures.entries()) if (!i || night > 0) renderer.render({ container: stage, target, clear: true, clearColor: [0, 0, 0, 0] });
  }
  place(seen: boolean, night = 0) { this.view.visible = seen; if (this.glow) { this.glow.visible = seen && night > 0; this.glow.alpha = night; } }
}

/** One train, boat or raft, with a picture of its own that goes along with it. */
class Train {
  readonly figure: Figure;
  #side: number;
  #show: Show;
  #ride: Ride;
  #at = new Float64Array(NUMBERS);

  constructor(show: Show, ride: Ride, shapes: Geometry[], lit: boolean, mask: ImageSource, kit: Kit) {
    this.#show = show; this.#ride = ride; this.#side = 2 * Math.ceil((((ride.cars - 1) * ride.gap) / 2 + 5) * kit.plan.ppm);
    this.figure = new Figure(shapes, this.#side, this.#side, ride.models ? [ride.way[2] - 1, 12] : [0, 0], lit, mask, kit);
  }

  /** The numbers of a spot so many metres along the way; false where nothing shows. */
  #find(d: number): boolean {
    const { s, way, closed } = this.#ride, long = s[s.length - 1];
    if (closed) d = ((d % long) + long) % long; else if (d <= 0 || d >= long) return false;
    let a = 0, b = s.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= d) a = m; else b = m; }
    const k = (d - s[a]) / (s[b] - s[a] || 1), i = a * NUMBERS, j = b * NUMBERS;
    for (let n = 0; n < NUMBERS; n++) this.#at[n] = way[i + n] + (way[j + n] - way[i + n]) * k;
    return this.#at[9] > 0.5;
  }

  /** Puts it `d` metres along its way and draws it, if it is in sight. */
  draw(d: number, area: Area, time: number, night: number, renderer: Renderer) {
    const { cars, gap } = this.#ride, half = this.#side / 2, at = this.#at;
    let any = false;
    for (const [k, { uniforms: own, meshes }] of this.figure.parts.entries()) {
      const shown = this.#find(d - k * gap);
      for (const m of meshes) m.visible = shown;
      if (!shown) continue;
      any = true;
      const nose = unit([at[3], at[4], at[5]]), up: V = [at[6], at[7], at[8]], [ux, uy, uz] = up, left = unit([uy * nose[2] - uz * nose[1], uz * nose[0] - ux * nose[2], ux * nose[1] - uy * nose[0]]), top: V = [nose[1] * left[2] - nose[2] * left[1], nose[2] * left[0] - nose[0] * left[2], nose[0] * left[1] - nose[1] * left[0]], { uPose, uPlace } = own.uniforms;
      uPose.set(nose); uPose.set(left, 3); uPose.set(top, 6); uPlace[0] = at[0]; uPlace[1] = at[1]; uPlace[2] = at[2]; own.update();
    }
    this.figure.place(false);
    if (!any) return;
    this.#find(d - ((cars - 1) * gap) / 2);
    const x = Math.round(at[0]) - half, y = Math.round(at[1]) - half;
    if (touches(this.#show.x + x, this.#show.y + y, this.#side, this.#side, area)) this.figure.draw(x, y, this.#show, time, night, renderer);
  }
}

/** A ride that stays where it is: its bodies turn, swing and drop, some of them carried by others. */
class Machine {
  readonly figure: Figure;
  #bodies: { body: Body; part: Figure["parts"][number] | null }[];
  #show: Show;
  #plan: Plan;
  #squash: number;
  #since = EVERY;

  constructor(show: Show, bodies: Body[], shape: (p: Part) => Geometry, mask: ImageSource, kit: Kit) {
    const solid = bodies.filter(b => b.count);
    this.#show = show; this.#plan = kit.plan; this.#squash = kit.squash;
    this.figure = new Figure(solid.map(shape), show.w, show.h, show.deep!, solid.some(b => b.lit), mask, kit);
    this.#bodies = bodies.map(body => ({ body, part: this.figure.parts[solid.indexOf(body)] ?? null }));
  }
  draw(dt: number, time: number, night: number, renderer: Renderer) {
    this.#since += dt;
    if (this.#since < EVERY) return;
    this.#since = this.#since < 2 * EVERY ? this.#since - EVERY : 0;
    const poses: Pose[] = [], [fx, fy] = this.#show.foot!, { ppm, rise } = this.#plan;
    for (const { body: { at, motion, by }, part } of this.#bodies) {
      let p = pose(motion, time);
      if (by !== undefined) { const base = this.#bodies[by].body.at; p = carried(p, poses[by], [at[0] - base[0], at[1] - base[1], at[2] - base[2]]); }
      poses.push(p);
      if (!part) continue;
      const { uPose, uPlace } = part.uniforms.uniforms, [x, y, z] = [at[0] + p.move[0], at[1] + p.move[1], at[2] + p.move[2]];
      uPose.set(p.turn); uPlace[0] = fx + x * ppm; uPlace[1] = fy - (y * this.#squash + z * rise) * ppm; uPlace[2] = z; part.uniforms.update();
    }
    this.figure.draw(0, 0, this.#show, time, night, renderer);
  }
  hide() { this.figure.place(false); this.#since = EVERY; }
}

/** A place's shapes, as they come over the wire. */
async function mesh(url: string): Promise<DataView> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return new DataView(await new Response(res.body!.pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
}
/** The corners of a place's own shapes, as pipeline/mesh.ts packs them. */
const CORNER = 20;
function unpack(d: DataView, { from, count }: Part): Geometry {
  const at = new Float32Array(count * 3), normal = new Float32Array(count * 3), paint = new Float32Array(count * 3), neon = new Float32Array(count * 3), bob = new Float32Array(count * 2), rule = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const o = (from + i) * CORNER;
    for (let k = 0; k < 3; k++) { at[i * 3 + k] = d.getInt16(o + k * 2, true) / 100; normal[i * 3 + k] = d.getInt8(o + 8 + k) / 127; paint[i * 3 + k] = d.getUint8(o + 12 + k) / 255; neon[i * 3 + k] = d.getUint8(o + 16 + k) / 255; }
    rule[i] = d.getUint8(o + 6); bob[i * 2] = d.getUint8(o + 7) / 100; bob[i * 2 + 1] = d.getUint8(o + 11) / 255;
  }
  return new Geometry({ attributes: { aPosition: { buffer: at, format: "float32x3" }, aNormal: { buffer: normal, format: "float32x3" }, aPaint: { buffer: paint, format: "float32x3" }, aNeon: { buffer: neon, format: "float32x3" }, aBob: { buffer: bob, format: "float32x2" }, aRule: { buffer: rule, format: "float32" } } });
}

/** Jets that share a picture. */
class Fountain {
  readonly view: Sprite;
  readonly glow: Sprite | null = null;
  readonly now: UniformGroup<{ uTime: { value: number; type: "f32" }; uSplash: { value: number; type: "f32" } }>;
  #box: [number, number, number, number];
  #pictures: { stage: Container; sprite: Sprite }[];
  #since = EVERY;

  /** `thrown`: by a boat, not by a pump. */
  constructor(show: Show, jets: Jet[], thrown: boolean, mask: ImageSource, plan: Plan, squash: number, program: GlProgram) {
    const { ppm, rise } = plan, at: number[] = [], spot: number[] = [], jet: number[] = [], neon: number[] = [], base: number[] = [], index: number[] = [];
    for (const [x, y, z, high, r, lx, ly, c] of jets) {
      const wide = 0.4 + r + high * 0.34, tall = high * 1.55, n = base.length;
      for (const [u, v] of [[-wide, -0.35], [wide, -0.35], [wide, tall], [-wide, tall]]) {
        at.push(x + (u + lx * v) * ppm, y - (ly * v * squash + v * rise) * ppm); spot.push(u, v); jet.push(high, r, x * 0.045 + y * 0.03, thrown ? 1 : 0); base.push(z);
        neon.push(...(c < 0 ? [0, 0, 0] : [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]));
      }
      index.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    const xs = at.filter((_, i) => i % 2 === 0), ys = at.filter((_, i) => i % 2 === 1), x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys)), w = Math.ceil(Math.max(...xs)) - x0, h = Math.ceil(Math.max(...ys)) - y0;
    this.#box = [show.x + x0, show.y + y0, w, h];
    this.now = new UniformGroup({ uTime: f32(0), uSplash: f32(0) });
    const of = (data: number[], format: "float32" | "float32x2" | "float32x3" | "float32x4") => ({ buffer: new Float32Array(data), format }), geometry = new Geometry({ attributes: { aPosition: of(at, "float32x2"), aSpot: of(spot, "float32x2"), aJet: of(jet, "float32x4"), aNeon: of(neon, "float32x3"), aBase: of(base, "float32") }, indexBuffer: index });
    this.#pictures = (jets.some(j => j[7] >= 0) ? [0, 1] : [0]).map(lit => {
      const stage = new Container(), sprite = new Sprite(RenderTexture.create({ width: w, height: h, scaleMode: "nearest" }));
      stage.addChild(new Mesh({ geometry, shader: new Shader({ glProgram: program, resources: { uMask: mask, now: this.now, own: { uCorner: vec2([x0, y0]), uCode: vec2([plan.floor, plan.step]), uGlow: f32(lit) } } }) }));
      sprite.position.set(show.x + x0, show.y + y0);
      return { stage, sprite };
    });
    this.view = this.#pictures[0].sprite;
    if (this.#pictures[1]) { this.glow = this.#pictures[1].sprite; this.glow.blendMode = "add"; }
  }

  draw(dt: number, time: number, area: Area, density: number, night: number, renderer: Renderer) {
    const seen = touches(...this.#box, area), now = this.now.uniforms;
    this.view.visible = seen; if (this.glow) { this.glow.visible = seen && night > 0; this.glow.alpha = night; }
    if (!seen) { this.#since = EVERY; return; }
    for (const p of this.#pictures) p.sprite.texture.source.scaleMode = density >= 1 ? "nearest" : "linear";
    this.#since += dt;
    if (this.#since < EVERY) return;
    this.#since = this.#since < 2 * EVERY ? this.#since - EVERY : 0; now.uTime = time; this.now.update();
    for (const [i, p] of this.#pictures.entries()) if (!i || night > 0) renderer.render({ container: p.stage, target: p.sprite.texture as RenderTexture, clear: true, clearColor: [0, 0, 0, 0] });
  }
}

interface Place { ground: Sprite[]; trains: Train[]; machine: Machine | null; water: Fountain | null }

export class Rides {
  /** What lies behind those that are drawn on the tiles, below the running water. */
  readonly ground = new Container();
  /** Everything that moves, and what lies behind those whose lights the night's pictures show: it goes over those. */
  readonly over = new Container();
  /** The lights of what moves in the dark. */
  readonly glow = new Container();
  #patches = new Container();
  #lamps = new Container();
  #view = new Container();
  #places = new Map<Show, Place | null>();   // null: on its way
  #models = new Map<string, Geometry>();
  #time = Math.random() * 600;
  #kit: Kit;
  #jet = GlProgram.from({ vertex: JET, fragment: WATER, name: "jets" });

  static async load(map: MapData): Promise<Rides> {
    const res = await fetch(mapFile("rides/rides.json"));
    if (!res.ok) throw new Error(`rides.json: ${res.status}`);
    return new Rides((await res.json()) as Plan, map.squash);
  }
  private constructor(plan: Plan, squash: number) {
    this.#kit = { plan, squash, car: GlProgram.from({ vertex: CAR, fragment: PAINTED, name: "ride" }), lined: GlProgram.from({ vertex: PLAIN, fragment: LINED, name: "ride-lined" }), dusk: new UniformGroup({ uLight: vec3([1, 1, 1]) }) };
    this.over.addChild(this.#patches, this.#lamps, this.#view);
  }

  async #open(show: Show) {
    this.#places.set(show, null);
    const file = (end: string) => mapFile(`rides/${show.name}${end}`), [mask, behind, dusk, corners] = await Promise.all([bitmap(file(".png")), show.lay ? bitmap(file(".webp")) : null, show.dusk ? bitmap(file(".night.webp")) : null, show.mesh ? mesh(file(".bin")) : null]);
    const heights = pixels(mask), { ride, bodies } = show, { plan, squash } = this.#kit, shape = (p: Part) => unpack(corners!, p), ground: Sprite[] = [];
    const lay = (picture: ImageBitmap, to: Container) => { const s = new Sprite(new Texture({ source: pixels(picture) })); s.position.set(show.x, show.y); to.addChild(s); ground.push(s); return s; };
    const jets = show.jets ?? (ride?.splash ? this.#spray(ride) : null), water = jets && new Fountain(show, jets, !show.jets, heights, plan, squash, this.#jet);
    const trains = ride ? Array.from({ length: ride.trains }, (_, i) => { const own = ride.models?.[i % ride.models.length]; return new Train(show, ride, own ? [shape(own)] : Array.from({ length: ride.cars }, (_, k) => this.#model(ride.car!, k)), !!own?.lit, heights, this.#kit); }) : [];
    const machine = bodies ? new Machine(show, bodies, shape, heights, this.#kit) : null;
    if (behind) lay(behind, this.ground);
    if (dusk) { lay(behind!, this.#patches); lay(dusk, this.#lamps).blendMode = "add"; }
    for (const { figure } of machine ? [machine, ...trains] : trains) { this.#view.addChild(figure.view); if (figure.glow) this.glow.addChild(figure.glow); }
    if (water) { this.#view.addChild(water.view); if (water.glow) this.glow.addChild(water.glow); }
    this.#places.set(show, { ground, trains, machine, water });
  }
  #model(kind: CarKind, k: number): Geometry {
    const name = `${kind} ${k}`; let g = this.#models.get(name);
    if (!g) {
      g = made(() => CARS[kind](k)).geometry; const n = g.getBuffer("aPosition").data.length / 3;
      g.addAttribute("aNeon", { buffer: new Float32Array(n * 3), format: "float32x3" }); g.addAttribute("aBob", { buffer: new Float32Array(n * 2), format: "float32x2" }); g.addAttribute("aRule", { buffer: new Float32Array(n).fill(3), format: "float32" });
      this.#models.set(name, g);
    }
    return g;
  }
  /** What a boat throws up to both sides where it lands. */
  #spray({ way, splash }: Ride): Jet[] {
    const { at: [x, y, z], step } = splash!, { ppm } = this.#kit.plan, i = step * NUMBERS, [ux, uy] = unit([way[i + 3], way[i + 4], 0]);
    return Array.from({ length: SPLASHES }, (_, k): Jet => {
      const e = k % 2 ? 1 : -1, along = ((k * 0.618) % 1) * 6 - 2, off = e * (1.2 + ((k * 0.37) % 1) * 1.4), dx = ux * along - uy * off, dy = uy * along + ux * off;
      return [x + dx * ppm, y - dy * ppm * this.#kit.squash, z, 1.4 + ((k * 0.73) % 1) * 2.4, 0.2, (ux * 0.5 - uy * e) * 0.45, (uy * 0.5 + ux * e) * 0.45, -1];
    });
  }

  /** `light`: what the night leaves of each colour. */
  tick(dt: number, area: Area, density: number, night: number, light: number[], renderer: Renderer) {
    const { dusk, plan } = this.#kit;
    this.#time += dt; this.over.visible = this.ground.visible = true; this.glow.visible = this.#lamps.visible = this.#patches.visible = night > 0; this.#lamps.alpha = this.#patches.alpha = night;
    this.#patches.tint = this.#view.tint = light.reduce((c, v) => (c << 8) | Math.round(v * 255), 0); dusk.uniforms.uLight.set(light); dusk.update();
    for (const show of plan.shows) {
      const seen = touches(show.x, show.y, show.w, show.h, area), place = this.#places.get(show);
      if (seen && place === undefined) void this.#open(show).catch((e: unknown) => { console.error(e); setTimeout(() => this.#places.delete(show), 4000); });   // try again
      if (!place) continue;
      for (const g of place.ground) { g.visible = seen; g.texture.source.scaleMode = density >= 1 ? "nearest" : "linear"; }
      if (!seen) { place.machine?.hide(); for (const t of place.trains) t.figure.place(false); if (place.water) { place.water.view.visible = false; if (place.water.glow) place.water.glow.visible = false; } continue; }
      if (show.ride) {
        const { s, t, wait, splash } = show.ride, round = t[t.length - 1] + wait; let thrown = 0;
        for (const [k, train] of place.trains.entries()) {
          const at = ((this.#time + (k * round) / place.trains.length) % round) - wait;
          let i = 0; if (at > 0) { let b = t.length - 1; while (b - i > 1) { const m = (i + b) >> 1; if (t[m] <= at) i = m; else b = m; } }
          train.draw(at > 0 ? s[i] + ((s[i + 1] - s[i]) * (at - t[i])) / (t[i + 1] - t[i] || 1) : 0, area, this.#time, night, renderer);
          if (splash) { const past = at - t[splash.step]; if (past > 0 && past < SPRAY) thrown = Math.max(thrown, Math.min(1, past * 6) * (1 - past / SPRAY) ** 1.2); }
        }
        if (place.water) place.water.now.uniforms.uSplash = thrown;
      }
      place.machine?.draw(dt, this.#time, night, renderer);
      place.water?.draw(dt, this.#time, area, density, night, renderer);
    }
  }
  hide() { this.over.visible = this.ground.visible = this.glow.visible = false; }
}
