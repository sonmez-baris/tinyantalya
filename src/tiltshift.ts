// Tilt-shift: the map as if it were a model photographed close up. A band across the middle of the screen is sharp, and what lies
// above and below it blurs little by little towards the edges. The band belongs to the screen: the map moves under it.
import { type Container, defaultFilterVert, Filter, GlProgram, type Rectangle, UniformGroup } from "pixi.js";

const BLUR = 18;   // how far it reaches at the screen's edges at its strongest, in CSS pixels
const SHARP = 0.22, FULL = 0.5;   // parts of the screen's height from its middle: sharp up to here, blurred most from there on

const FRAGMENT = `
in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform highp vec4 uInputSize;   // as precise as the vertex shader has it, or the two don't link
uniform vec4 uInputClamp;
uniform vec2 uWay;
uniform highp float uHeight;
uniform float uBlur;
void main() {
  highp float off = abs(vTextureCoord.y * uInputSize.y / uHeight - 0.5); float r = uBlur * clamp((off - ${SHARP}) / ${FULL - SHARP}, 0.0, 1.0);
  if (r < 0.2) { finalColor = texture(uTexture, vTextureCoord); return; }
  vec4 sum = vec4(0.0); float all = 0.0;
  for (int i = -12; i <= 12; i++) {
    float t = float(i) / 12.0, w = exp(-3.0 * t * t);
    sum += w * texture(uTexture, clamp(vTextureCoord + uWay * uInputSize.zw * r * t, uInputClamp.xy, uInputClamp.zw)); all += w;
  }
  finalColor = sum / all;
}`;

export class TiltShift {
  #stage: Container;
  #passes: { filter: Filter; uniforms: UniformGroup<{ uWay: { value: Float32Array; type: "vec2<f32>" }; uHeight: { value: number; type: "f32" }; uBlur: { value: number; type: "f32" } }> }[];

  /** `screen`: the renderer's own rectangle, which follows the window. */
  constructor(stage: Container, screen: Rectangle) {
    this.#stage = stage; stage.filterArea = screen;
    // along the rows first, then down the columns
    this.#passes = [[1, 0], [0, 1]].map(way => {
      const uniforms = new UniformGroup({ uWay: { value: new Float32Array(way), type: "vec2<f32>" as const }, uHeight: { value: 1, type: "f32" as const }, uBlur: { value: 0, type: "f32" as const } });
      return { uniforms, filter: new Filter({ glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment: FRAGMENT, name: "tilt-shift" }), resources: { tilt: uniforms }, resolution: "inherit" }) };
    });
  }

  /** From 0, off and free of cost, to 1, as strong as it gets. */
  set(amount: number, height: number) {
    for (const { uniforms } of this.#passes) { uniforms.uniforms.uBlur = BLUR * amount; uniforms.uniforms.uHeight = height; }
    if (amount > 0 !== !!this.#stage.filters?.length) this.#stage.filters = amount > 0 ? this.#passes.map(p => p.filter) : [];
  }
}
