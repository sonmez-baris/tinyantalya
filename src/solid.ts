// A solid thing over the drawing, a plane or a car: its picture on the drawing's own pixels, hidden by whatever stands before it, and the shadow
// it casts on roofs, walls, trees and hillsides as the sun of the drawing would (the lie of the land: relief.ts).
import { Container, Geometry, GlProgram, Mesh, Rectangle, type Renderer, RenderTarget, RenderTexture, Shader, State, UniformGroup } from "pixi.js";
import type { V } from "./pieces.ts";
import type { Relief } from "./relief.ts";

const SHADE = [0.33, 0.42, 0.57];             // what the drawn shadows leave of the colours (pipeline/paint.ts)

const FLOATING = `#version 300 es
in vec3 aPosition, aNormal, aPaint;
in float aKind;
out vec3 vPaint, vNormal;
out float vHigh, vKind;
out vec2 vAt;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix, uPose;
uniform vec3 uAcross, uDown, uNear;   // where the picture's axes point in space, and the way to whoever looks
uniform float uScale, uSpin, uHalf;
void main() {
  vec3 p = aPosition;
  if (aKind == 1.0) p.yz = mat2(cos(uSpin), sin(uSpin), -sin(uSpin), cos(uSpin)) * p.yz;
  vec3 w = uPose * p;
  vPaint = aPaint; vKind = aKind; vNormal = normalize(uPose * aNormal); vHigh = w.z;
  vAt = vec2(dot(w, uAcross), dot(w, uDown)) * uScale + uHalf;
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(vAt, 1.0)).xy, -dot(w, uNear) / 40.0, 1.0);
}`;
const HEAD = `#version 300 es
precision highp float;
out vec4 finalColor;
`;
/** Only where it lets no sun through; the blades' disc keeps back every fourth ray. */
const OUTLINE = `${HEAD}
in float vKind;
in vec2 vAt;
void main() { if (vKind == 2.0 && mod(floor(vAt.x) + floor(vAt.y) * 2.0, 4.0) > 0.5) discard; finalColor = vec4(1.0); }`;
const BODY = `${HEAD}
in vec3 vPaint, vNormal;
in float vHigh, vKind;
in vec2 vAt;
uniform sampler2D uHigh0, uHigh1, uHigh2, uHigh3;   // two by two tiles of heights round it
uniform vec3 uSun, uLight;
uniform vec2 uFrom, uCode;      // the picture's corner in those tiles; how heights are written
uniform float uGrain, uTile, uAloft, uVeil, uGlow;   // uVeil: 0 hidden by what stands before it, 1 seen through that, 2 always see-through
void main() {
  if (vKind == 2.0 && mod(floor(vAt.x) + floor(vAt.y) * 2.0, 4.0) > 0.5) discard;
  vec2 m = (uFrom + (floor(vAt) + 0.5) * uGrain) / uTile, f = fract(m);
  vec2 code = (m.y < 1.0 ? (m.x < 1.0 ? texture(uHigh0, f) : texture(uHigh1, f)) : (m.x < 1.0 ? texture(uHigh2, f) : texture(uHigh3, f))).rg * 255.0;
  bool veiled = uVeil > 1.5 || (code.r * 256.0 + code.g) * uCode.x + uCode.y > vHigh + uAloft + 0.6;   // on one line of sight the higher point is the nearer one
  if (veiled && uVeil < 0.5) discard;
  float l = dot(normalize(vNormal), uSun);
  vec3 c = vKind == 3.0 ? vPaint : vKind == 4.0 && uGlow > 0.0 ? vPaint * uGlow : vPaint * uLight * (l > 0.8 ? vec3(1.06) : l > 0.5 ? vec3(0.97) : l > 0.1 ? vec3(0.8, 0.82, 0.86) : vec3(0.52, 0.58, 0.7));
  finalColor = vec4(min(c, 1.0), veiled ? 0.4 : 1.0);   // 0.4 only says so
}`;
const PLAIN = `#version 300 es
in vec2 aPosition;
out vec2 vAt;
uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;
void main() { vAt = aPosition; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`;
/** The picture, with the dark line round it that everything on the drawing has. */
const SHOWN = `${HEAD}
in vec2 vAt;
uniform sampler2D uPicture;
void main() {
  ivec2 p = ivec2(vAt);
  vec4 c = texelFetch(uPicture, p, 0);
  if (c.a > 0.3 && c.a < 0.5) c = vec4(mix(c.rgb, vec3(1.0), 0.25) * 0.55, 0.55);
  else if (c.a < 0.5) {
    float edge = max(max(texelFetch(uPicture, p + ivec2(1, 0), 0).a, texelFetch(uPicture, p - ivec2(1, 0), 0).a), max(texelFetch(uPicture, p + ivec2(0, 1), 0).a, texelFetch(uPicture, p - ivec2(0, 1), 0).a));
    if (edge < 0.5) discard;
    c = vec4(0.02, 0.07, 0.13, 0.5);
  }
  finalColor = c;
}`;
/** Over a tile of the map: does it stand between this pixel and the sun? */
const FALLING = `${HEAD}
in vec2 vAt;
uniform sampler2D uHigh, uOutline;
uniform vec2 uCorner;           // of the tile, from the pixel under it at sea level
uniform vec2 uCode;
uniform vec3 uSun, uSunAcross, uSunDown, uShade;
uniform float uAloft, uPpm, uSquash, uRise, uTile, uOutlineScale, uOutlineHalf;
void main() {
  vec2 at = floor(vAt) + 0.5;
  vec3 code = texture(uHigh, at / uTile).rgb * 255.0;
  if (code.b < 128.0) discard;   // in the shade already
  float h = (code.r * 256.0 + code.g) * uCode.x + uCode.y;
  vec2 m = (at + uCorner) / uPpm;
  vec3 from = vec3(m.x, (-m.y - h * uRise) / uSquash, h - uAloft);
  if (dot(from, uSun) > 0.0) discard;   // nearer the sun than it is
  ivec2 p = ivec2(floor(vec2(dot(from, uSunAcross), dot(from, uSunDown)) * uOutlineScale + uOutlineHalf));
  if (p.x < 0 || p.y < 0 || p.x >= int(uOutlineHalf * 2.0) || p.y >= int(uOutlineHalf * 2.0) || texelFetch(uOutline, p, 0).a < 0.5) discard;
  finalColor = vec4(uShade, 1.0);
}`;


const f32 = (value: number) => ({ value, type: "f32" as const }), vec2 = (value: [number, number]) => ({ value: new Float32Array(value), type: "vec2<f32>" as const }), vec3 = (value: number[]) => ({ value: new Float32Array(value), type: "vec3<f32>" as const });
const square = (size: number) => new Geometry({ attributes: { aPosition: [0, 0, size, 0, size, size, 0, size] }, indexBuffer: [0, 1, 2, 0, 2, 3] });

/** Which way something's front, left side and top point, by its heading, pitch and bank. */
export function axes(heading: number, pitch: number, bank: number): [V, V, V] {
  const [ch, sh, cp, sp, cb, sb] = [Math.cos(heading), Math.sin(heading), Math.cos(pitch), Math.sin(pitch), Math.cos(bank), Math.sin(bank)], left: V = [-sh, ch, 0], top: V = [-ch * sp, -sh * sp, cp];
  return [[ch * cp, sh * cp, sp], left.map((v, i) => v * cb + top[i] * sb) as V, top.map((v, i) => v * cb - left[i] * sb) as V];
}

/** How it is drawn this time. `low`: the lowest ground its shadow may fall on; `light`: what the hour leaves of the colours, from 0 to 1;
 * `density`: screen pixels to a map pixel; `spin`: how far its blades have turned; `glow`: how bright its stop lamps are, 0 for as any paint. */
export interface Look { at: V; low: number; light: number[]; density: number; spin?: number; glow?: number }

export class Solid {
  /** The thing itself, over everything. */
  readonly view = new Container();
  /** Its shadow, on the drawing. */
  readonly shadow = new Container();
  #relief: Relief;
  #side: number;   // of the pictures of it and of its outline, in pixels
  #pose = new Float32Array(9);
  #drawn: Mesh<Geometry, Shader>[];   // as one sees it, and as the sun does
  #stage = new Container();
  #sunStage = new Container();
  #target: RenderTarget;
  #sunTarget: RenderTarget;
  #outline: RenderTexture;
  #body: Shader;
  #shown: Mesh<Geometry, Shader>;
  #falling: Mesh<Geometry, Shader>[] = [];
  #seen; #light; #from; #sunlight; #fall;   // what the shaders are told

  /** `veil`: what one sees of it where something stands before it: nothing (0) or its shape (1); 2: its shape is all there is of it. */
  constructor(relief: Relief, geometry: Geometry, side: number, veil = 0) {
    this.#relief = relief; this.#side = side;
    const { plan, size, none } = relief, { squash, rise } = plan, long = Math.hypot(...plan.sun), sun = plan.sun.map(v => v / long), flat = Math.hypot(sun[0], sun[1]);
    const across = [-sun[1] / flat, sun[0] / flat, 0], down = [sun[1] * across[2] - sun[2] * across[1], sun[2] * across[0] - sun[0] * across[2], sun[0] * across[1] - sun[1] * across[0]];
    const pose = { uPose: { value: this.#pose, type: "mat3x3<f32>" as const }, uSpin: f32(0), uScale: f32(plan.ppm), uHalf: f32(side / 2) };
    this.#seen = new UniformGroup({ ...pose, uAcross: vec3([1, 0, 0]), uDown: vec3([0, -squash, -rise]), uNear: vec3([0, -rise, squash]) });
    this.#sunlight = new UniformGroup({ ...pose, uAcross: vec3(across), uDown: vec3(down), uNear: vec3(sun) });
    this.#light = new UniformGroup({ uSun: vec3(sun), uLight: vec3([1, 1, 1]), uCode: vec2([plan.step, plan.lowest]), uTile: f32(size) });
    this.#from = new UniformGroup({ uFrom: vec2([0, 0]), uGrain: f32(1), uAloft: f32(0), uVeil: f32(veil), uGlow: f32(0) });
    this.#fall = new UniformGroup({ uSun: vec3(sun), uSunAcross: vec3(across), uSunDown: vec3(down), uShade: vec3(SHADE), uCode: vec2([plan.step, plan.lowest]), uAloft: f32(0), uPpm: f32(plan.ppm), uSquash: f32(squash), uRise: f32(rise), uTile: f32(size), uOutlineScale: f32(plan.ppm), uOutlineHalf: f32(side / 2) });

    const solid = State.for2d();
    solid.depthTest = true; solid.depthMask = true; solid.blend = false;
    this.#body = new Shader({ glProgram: GlProgram.from({ vertex: FLOATING, fragment: BODY, name: "solid" }), resources: { seen: this.#seen, light: this.#light, from: this.#from, uHigh0: none.source, uHigh1: none.source, uHigh2: none.source, uHigh3: none.source } });
    this.#drawn = [new Mesh({ geometry, shader: this.#body, state: solid }), new Mesh({ geometry, shader: new Shader({ glProgram: GlProgram.from({ vertex: FLOATING, fragment: OUTLINE, name: "solid-outline" }), resources: { seen: this.#sunlight } }), state: solid })];
    this.#stage.addChild(this.#drawn[0]); this.#sunStage.addChild(this.#drawn[1]);
    const picture = RenderTexture.create({ width: side, height: side, scaleMode: "nearest" });
    this.#outline = RenderTexture.create({ width: side, height: side, scaleMode: "nearest" });
    this.#target = new RenderTarget({ colorTextures: [picture], depth: true });
    this.#sunTarget = new RenderTarget({ colorTextures: [this.#outline], depth: true });
    this.#shown = new Mesh({ geometry: square(side), shader: new Shader({ glProgram: GlProgram.from({ vertex: PLAIN, fragment: SHOWN, name: "solid-shown" }), resources: { uPicture: picture.source } }) });
    this.view.addChild(this.#shown);
    this.shadow.blendMode = "multiply";
  }

  get worn() { return this.#drawn[0].geometry; }
  /** Another shape, or another colour, from the next frame on. */
  wear(geometry: Geometry) {
    const old = this.#drawn[0].geometry;
    for (const m of this.#drawn) m.geometry = geometry;
    old.destroy(true);
  }
  /** Turns its own axes in space: heading, then pitch, then bank. */
  stand(heading: number, pitch: number, bank: number, size: number) {
    axes(heading, pitch, bank).forEach((a, i) => a.forEach((v, j) => { this.#pose[i * 3 + j] = v * size; }));
  }
  /** How `geometry` looks from a little in front, as big as fits in so many pixels. */
  portrait(geometry: Geometry, wide: number, high: number, renderer: Renderer): HTMLCanvasElement {
    const { data } = geometry.getBuffer("aPosition"), [seen] = this.#drawn, { squash, rise } = this.#relief.plan, u = this.#seen.uniforms, half = this.#side / 2, worn = seen.geometry, veil = this.#from.uniforms.uVeil;
    this.stand(-0.55, 0, 0.12, 1);
    const p = this.#pose, across: number[] = [], down: number[] = [];
    for (let i = 0; i < data.length; i += 3) { const w = [0, 1, 2].map(j => data[i] * p[j] + data[i + 1] * p[3 + j] + data[i + 2] * p[6 + j]); across.push(w[0]); down.push(-w[1] * squash - w[2] * rise); }
    const [x0, x1, y0, y1] = [Math.min(...across), Math.max(...across), Math.min(...down), Math.max(...down)], scale = Math.min((wide - 4) / (x1 - x0), (high - 4) / (y1 - y0));
    u.uScale = scale; u.uSpin = 0.5; this.#seen.update();
    this.#from.uniforms.uAloft = 1e4; this.#from.uniforms.uVeil = 0; this.#from.update();   // over everything
    this.#light.uniforms.uLight.fill(1); this.#light.update();
    seen.geometry = geometry;
    for (const k of [0, 1, 2, 3]) this.#body.resources[`uHigh${k}`] = this.#relief.none.source;   // those of the last drawing may be gone
    renderer.render({ container: this.#stage, target: this.#target, clear: true, clearColor: [0, 0, 0, 0] });
    seen.geometry = worn; geometry.destroy(true); this.#from.uniforms.uVeil = veil;
    const card = new Container(), picture = new Mesh({ geometry: this.#shown.geometry, shader: this.#shown.shader });
    card.addChild(picture);
    const art = renderer.extract.canvas({ target: card, resolution: 1, frame: new Rectangle(Math.round(half + ((x0 + x1) / 2) * scale - wide / 2), Math.round(half + ((y0 + y1) / 2) * scale - high / 2), wide, high) }) as HTMLCanvasElement;
    picture.destroy(); card.destroy();
    return art;
  }

  /** The pictures of it, as it stands, and of its shadow. */
  draw({ at, low, light, density, spin = 0, glow = 0 }: Look, renderer: Renderer) {
    const relief = this.#relief, { ppm, x0, y0, squash, sun } = relief.plan, tile = relief.size, [x, y, z] = at, grain = 2 ** Math.min(4, Math.max(0, Math.floor(-Math.log2(density))));
    for (const u of [this.#seen, this.#sunlight]) { u.uniforms.uScale = ppm / grain; u.uniforms.uSpin = spin; u.update(); }

    // on the drawing's own pixels
    const [px, py] = relief.px(at), half = this.#side / 2, fx = Math.round(px / grain - half) * grain, fy = Math.round(py / grain - half) * grain, tx = Math.floor(fx / tile), ty = Math.floor(fy / tile);
    const from = this.#from.uniforms;
    from.uFrom[0] = fx - tx * tile; from.uFrom[1] = fy - ty * tile; from.uGrain = grain; from.uAloft = z; from.uGlow = glow; this.#from.update();
    this.#light.uniforms.uLight.set(light); this.#light.update();
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], k) => { this.#body.resources[`uHigh${k}`] = (relief.tile(tx + i, ty + j) ?? relief.none).source; });
    this.#shown.position.set(fx, fy); this.#shown.scale.set(grain);
    renderer.render({ container: this.#stage, target: this.#target, clear: true, clearColor: [0, 0, 0, 0] });
    if (from.uVeil > 1) return;   // casts no shadow
    renderer.render({ container: this.#sunStage, target: this.#sunTarget, clear: true, clearColor: [0, 0, 0, 0] });

    // the shadow, on every tile between where it would fall at its own height and where it falls on the lowest ground
    const fall = this.#fall.uniforms, deep = (z - low) / sun[2], end = relief.px([x - sun[0] * deep, y - sun[1] * deep, low]), r = half * grain;
    fall.uAloft = z; fall.uOutlineScale = ppm / grain; this.#fall.update();
    let n = 0;
    for (let j = Math.floor((Math.min(py, end[1]) - r) / tile); j <= Math.floor((Math.max(py, end[1]) + r) / tile); j++) for (let i = Math.floor((Math.min(px, end[0]) - r) / tile); i <= Math.floor((Math.max(px, end[0]) + r) / tile); i++) {
      const high = relief.tile(i, j);
      if (!high) continue;
      const m = (this.#falling[n] ??= this.#over()), corner = m.shader!.resources.place as UniformGroup<{ uCorner: { value: Float32Array; type: "vec2<f32>" } }>;
      n++;
      // no more of the tile than it can fall on
      const within = (v: number) => Math.min(tile, Math.max(0, v)), l = within(Math.floor(Math.min(px, end[0]) - r) - i * tile), right = within(Math.ceil(Math.max(px, end[0]) + r) - i * tile), t = within(Math.floor(Math.min(py, end[1]) - r) - j * tile), b = within(Math.ceil(Math.max(py, end[1]) + r) - j * tile), corners = m.geometry.getBuffer("aPosition");
      corners.data.set([l, t, right, t, right, b, l, b]); corners.update();
      m.visible = true; m.position.set(i * tile, j * tile); m.shader!.resources.uHigh = high.source;
      corner.uniforms.uCorner[0] = i * tile - (x + x0) * ppm; corner.uniforms.uCorner[1] = j * tile - (y0 - y * squash) * ppm; corner.update();
    }
    this.#falling.slice(n).forEach(m => { m.visible = false; });
  }

  #over(): Mesh<Geometry, Shader> {
    const m = new Mesh({ geometry: square(this.#relief.size), shader: new Shader({ glProgram: GlProgram.from({ vertex: PLAIN, fragment: FALLING, name: "solid-shadow" }), resources: { uHigh: this.#relief.none.source, uOutline: this.#outline.source, fall: this.#fall, place: new UniformGroup({ uCorner: vec2([0, 0]) }) } }) });
    m.blendMode = "multiply"; this.shadow.addChild(m);
    return m;
  }
}
