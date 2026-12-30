// Rivers that run: glints and darker streaks drawn out along the current. A tile's picture says how far downstream and how far
// to the side every spot of open water lies; what stands over the water is left out of it. Pools glitter, and some of them have waves.
export const RIVERS = `#version 300 es
precision highp float;
precision highp int;
in vec2 vAt;
out vec4 finalColor;
uniform sampler2D uNear;   // two pictures, one above the other: metres downstream and how much light; metres to the side and how fast, or from 128 on how white and how fast. Below 4 it is a pool (pipeline/paint.ts): 1: with waves, 2: only what goes over its colours
uniform float uTime;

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
void over(inout vec4 c, vec3 rgb, float a) { c = vec4(rgb * a, a) + c * (1.0 - a); }

/** A pool: at is the plan's metres, or with waves how far they have come and how far to the side. */
vec4 pool(vec2 at, float kind, float lit) {
  bool waves = mod(kind, 2.0) > 0.5, sheet = kind > 1.5, dim = lit < 0.5;
  vec2 cell = floor(waves ? vec2(at.y * 1.4, at.x * 2.6) : at * vec2(1.4, 2.6));
  float beat = uTime / 1.9 + hash(cell + 7.0) * 5.0, roll = noise(cell / vec2(7.0, 13.0) + vec2(uTime * 0.42, uTime * 0.27));
  vec4 c = sheet ? vec4(0.0) : vec4(0.310, 0.788, 0.863, 1.0);
  if (hash(cell + floor(beat) * vec2(13.0, 29.0)) < 0.02 + 0.24 * smoothstep(0.3, 0.8, roll)) over(c, vec3(0.651, 0.925, 0.933), sheet ? 0.55 : 1.0);
  if (waves) {
    float bent = (noise(vec2(at.y / 9.0, 3.0)) - 0.5) * 2.6, run = (at.x + bent - uTime * 2.3) / 8.5, n = floor(run), back = (1.0 - run + n) * 8.5;   // back: metres behind the crest
    float grown = smoothstep(1.0, 9.0, at.x), torn = noise(vec2(at.y / 1.3 + n * 7.0, uTime * 0.8 + n)), front = 8.5 - back;
    if (front < 1.5) over(c, vec3(0.12, 0.55, 0.72), 0.32 * grown);                                      // the trough before it
    if (back < 2.6) over(c, vec3(0.62, 0.91, 0.94), 0.5 * grown);
    if (back < 0.35 + 0.75 * grown * torn) over(c, vec3(1.0), 0.95 * smoothstep(0.1, 0.5, grown));                                 // its white head
    else if (back < 4.6 && noise(vec2(at.y * 1.5, at.x * 1.7 - uTime * 0.9)) > 0.62 + back * 0.05) over(c, vec3(0.93, 0.985, 0.99), 0.8 * grown);   // and the lace it leaves
  }
  if (dim) c.rgb = mix(c.rgb * vec3(0.38, 0.48, 0.64), vec3(0.039, 0.141, 0.259) * c.a, 0.2);
  return c;
}

void main() {
  ivec2 i = ivec2(vAt / 2.0);
  vec3 one = floor(texelFetch(uNear, i, 0).rgb * 255.0 + 0.5);
  if (one.b < 0.5) discard;
  vec3 two = floor(texelFetch(uNear, i + ivec2(0, textureSize(uNear, 0).y / 2), 0).rgb * 255.0 + 0.5);
  float down = (one.r * 256.0 + one.g) / 16.0, side = (two.r * 256.0 + two.g) / 16.0 - 2048.0, lit = one.b / 255.0;
  if (two.b < 3.5) { finalColor = pool(vec2(down, side), two.b, lit); if (finalColor.a <= 0.0) discard; return; }
  bool wild = two.b > 127.5;
  float speed = wild ? mod(two.b, 16.0) * 0.1 + 0.3 : two.b / 64.0, white = wild ? floor((two.b - 112.0) / 16.0) / 8.0 : 0.0;
  float quick = smoothstep(0.6, 1.6, speed), sway = (noise(vec2(side / 9.0, down / 14.0 - uTime * speed * 0.05)) - 0.5) * 3.0;
  float fine = noise(vec2((side + sway) / 0.62, (down - uTime * speed * 1.3) / mix(4.2, 3.2, quick)));
  float broad = noise(vec2((side + sway) / 2.3 + 40.0, (down - uTime * speed * 0.9) / 11.0 + 9.0));
  float calm = noise(vec2(side / 26.0 + 7.0, (down - uTime * speed * 0.6) / 38.0));   // here smooth, there ruffled
  float w = fine * 0.58 + broad * 0.42 + (calm - 0.5) * 0.24 + quick * 0.03;
  vec4 c = vec4(0.0);
  if (w < 0.33) over(c, vec3(0.05, 0.31, 0.47), 0.18);
  if (w > mix(0.63, 0.61, quick)) over(c, vec3(0.55, 0.84, 0.92), 0.28);   // slow water glints less
  if (w > mix(0.73, 0.7, quick) && fine > mix(0.78, 0.6, quick)) over(c, vec3(0.85, 0.97, 0.99), mix(0.55, 0.72, quick));
  if (white > 0.0) {   // over the stones: it tumbles, breaks, and carries its froth along
    float froth = noise(vec2((side + sway) / 0.55 + 20.0, (down - uTime * speed * 2.0) / 2.6)) * 0.5 + noise(vec2((side - sway) / 1.5, (down - uTime * speed * 1.6) / 4.4 + 30.0)) * 0.3 + noise(vec2(side / 1.1 + uTime * 0.35, down / 1.5 - uTime * 0.8)) * 0.2 + white * 0.32;
    if (froth > 0.9) over(c, vec3(1.0), 0.95); else if (froth > 0.78) over(c, vec3(0.87, 0.96, 0.98), 0.75); else if (froth > 0.68) over(c, vec3(0.66, 0.87, 0.92), 0.45);
  }
  c *= lit;
  if (c.a <= 0.0) discard;
  finalColor = c;
}`;
