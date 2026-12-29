// The passes that touch every cell of a grid, and the shaping of the ground under roads. They are small functions of
// their own because the engine only compiles a loop well when it isn't buried in a very large function.
import { CM, G, GH, GW, GX, GY, O, OH, OW, TH, TW, type P } from "./geo.ts";
import { clamp, hash, noise, smooth, walk } from "./grid.ts";

/** Gives open ground the class its land cover asks for; `rules` has one for every old class (times 256) and cover code, or 0 to leave it. */
export function coverGround(cls: Uint8Array, code: Uint8Array, rules: (x: number, y: number) => Uint8Array) {
  for (let x = 0; x < TW - 1; x++) {
    for (let y = 0; y < TH - 1; y++) {
      const r = rules(GX + x, GY + y), k = code[y * TW + x];
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const o = (y * G + j) * GW + x * G + i, n = r[cls[o] * 256 + k]; if (n) cls[o] = n; }
    }
  }
}

/** Copies the terrain into the shadow grid. */
export function bareGround(cast: Uint16Array, ter: Float32Array) {
  for (let y = 0; y < OH; y++) {
    const gy = (y + 0.5) / O, iy = gy | 0, fy = gy - iy, r = iy * TW;
    for (let x = 0; x < OW; x++) {
      const gx = (x + 0.5) / O, ix = gx | 0, fx = gx - ix, i = r + ix;
      cast[y * OW + x] = ((ter[i] * (1 - fx) + ter[i + 1] * fx) * (1 - fy) + (ter[i + TW] * (1 - fx) + ter[i + TW + 1] * fx) * fy) * CM;
    }
  }
}

/** Garden walls throw shadows too. */
export function raiseFences(cast: Uint16Array, cls: Uint8Array, ter: Float32Array, fence: number) {
  for (let iy = 0; iy < OH; iy++) {
    const r = Math.floor(((iy + 0.5) * G) / O) * GW, t = Math.floor((iy + 0.5) / O) * TW;
    for (let ix = 0; ix < OW; ix++) {
      if (cls[r + (((ix + 0.5) * G) / O | 0)] !== fence) continue;
      const i = iy * OW + ix, v = (ter[t + ((ix + 0.5) / O | 0)] + 1.1) * CM;
      if (v > cast[i]) cast[i] = v;
    }
  }
}

/** Spreads ownership outwards from the buildings; `far` is in tenths of a cell. */
export function spread(owner: Uint16Array, far: Uint16Array, w: number) {
  for (const s of [-1, 1]) spreadOnce(owner, far, w, s);
}
function spreadOnce(owner: Uint16Array, far: Uint16Array, w: number, s: number) {
  const last = owner.length - w - 1;
  for (let n = w + 1; n < last; n++) {
    const i = s < 0 ? n : owner.length - 1 - n, over = i + s * w;
    let d = far[i], o = owner[i];
    if (d === 0) continue;
    if (far[i + s] + 10 < d) { d = far[i + s] + 10; o = owner[i + s]; }
    if (far[over] + 10 < d) { d = far[over] + 10; o = owner[over]; }
    if (far[over + s] + 14 < d) { d = far[over + s] + 14; o = owner[over + s]; }
    if (far[over - s] + 14 < d) { d = far[over - s] + 14; o = owner[over - s]; }
    far[i] = d; owner[i] = o;
  }
}

export interface Parcels {
  owner: Uint16Array; far: Uint16Array; w: number; reach: number; nobody: number;
  /** Per building: a number to seed with, and the ground its yard gets. */
  ids: Int32Array; kinds: Uint8Array;
  street: Uint8Array; court: number; plot: number; field: number; fence: number;
}
/** Open ground becomes the nearest building's yard, walled off from its neighbours; far from any building it's a field. */
export function parcels(cls: Uint8Array, q: Parcels) {
  const { owner, far, w, reach, ids, kinds, street } = q;
  for (let iy = 3; iy < GH - 3; iy++) for (let ix = 3; ix < GW - 3; ix++) {
    const i = iy * GW + ix, c = cls[i];
    if (c !== q.court && c !== q.plot) continue;
    const j = (iy >> 1) * w + (ix >> 1), k = owner[j];
    if (far[j] > reach || k === q.nobody) { if (c === q.plot) cls[i] = q.field; continue; }
    if (kinds[k] === q.field) { cls[i] = q.field; continue; }   // a house in the open, without a yard
    const border = far[j] > 20 && ((owner[j + 1] !== k && far[j + 1] < reach) || (owner[j + w] !== k && far[j + w] < reach));
    if (border) { cls[i] = q.fence; continue; }
    const front = (street[cls[i + 2]] | street[cls[i - 2]] | street[cls[i + 2 * GW]] | street[cls[i - 2 * GW]]) !== 0;
    cls[i] = front && hash(ids[k], 71) < (c === q.court ? 0.75 : 0.4) && noise((ix + GX * G) / 34, (iy + GY * G) / 34, ids[k] % 97) > 0.3 ? q.fence : kinds[k];
  }
}

/** A road as the ground sees it: its line, half its width, and how deep it runs below the street at each metre. */
export interface Bed { line: P[]; half: number; long: number; depth(at: number): number }

/**
 * Levels the ground across every road, so that one on a slope is cut into it and an underpass goes down between walls.
 * Calls `edge` for the metre-wide cells between and beside carriageways that go down below the street.
 */
export function gradeRoads(ter: Float32Array, beds: Bed[], edge: (x: number, y: number, what: "wall" | "median") => void) {
  const was = ter.slice(), near = new Float32Array(TW * TH).fill(1), level = new Float32Array(TW * TH), deep = new Uint8Array(TW * TH);
  const at = (x: number, y: number) => {
    const gx = clamp(x - GX, 0, TW - 1.001), gy = clamp(y - GY, 0, TH - 1.001), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * TW + ix;
    return (was[i] * (1 - fx) + was[i + 1] * fx) * (1 - fy) + (was[i + TW] * (1 - fx) + was[i + TW + 1] * fx) * fy;
  };
  const MARGIN = 2.4;
  for (const b of beds) {
    const pts: [number, number, number, number, number][] = [];
    walk(b.line, 1, 0, (x, y, dx, dy) => pts.push([x, y, dx, dy, at(x, y)]));
    if (pts.length < 2) continue;
    const sums = new Float64Array(pts.length + 1);
    pts.forEach((p, i) => { sums[i + 1] = sums[i] + p[4]; });
    pts.forEach(([x, y, dx, dy], i) => {
      // averaged along the road, less and less towards its ends so that it meets its neighbours
      const r = Math.min(14, i, pts.length - 1 - i), d = b.depth((i / (pts.length - 1)) * b.long), h = (sums[i + r + 1] - sums[i - r]) / (2 * r + 1) - d;
      for (let o = -b.half - MARGIN; o <= b.half + MARGIN; o += 0.5) for (const e of [0, 0.5]) {
        const ix = Math.round(x - dy * o + dx * e - GX), iy = Math.round(y + dx * o + dy * e - GY), j = iy * TW + ix;
        if (ix < 0 || iy < 0 || ix >= TW || iy >= TH) continue;
        const f = Math.abs(o) <= b.half ? (Math.abs(o) / b.half) * 0.5 : 0.5 + ((Math.abs(o) - b.half) / MARGIN) * 0.5;
        if (f < near[j]) { near[j] = f; level[j] = h; deep[j] = d > 0.8 ? 1 : 0; }
      }
    });
  }
  // two carriageways going down side by side share one cutting, with a low kerb between them
  const medians = new Map<number, number>();
  for (let y = 13; y < TH - 13; y++) for (let x = 13; x < TW - 13; x++) {
    const i = y * TW + x;
    if (deep[i] || near[i] < 0.5) continue;
    for (const s of [1, TW, TW + 1, TW - 1]) {
      let a = 0, b = 0;
      for (let k = 1; k <= 12; k++) { if (!a && deep[i + s * k] && near[i + s * k] <= 0.6) a = level[i + s * k]; if (!b && deep[i - s * k] && near[i - s * k] <= 0.6) b = level[i - s * k]; }
      if (a && b && Math.abs(a - b) < 1.5) { medians.set(i, (a + b) / 2); break; }
    }
  }
  for (const [i, h] of medians) { deep[i] = 1; near[i] = 0.5; level[i] = h; }
  for (let i = 0; i < ter.length; i++) if (near[i] < 1) {
    // an underpass has upright walls; other roads run out into the slope
    const t = deep[i] ? (near[i] > 0.63 ? 1 : 0) : smooth(0.55, 1, near[i]);
    ter[i] = level[i] * (1 - t) + was[i] * t;
    const x = GX + (i % TW), y = GY + Math.floor(i / TW), step = was[i] - level[i];
    if (medians.has(i)) edge(x, y, "median");
    else if (deep[i] && near[i] > 0.47 && step > 1.1) edge(x, y, "wall");
  }
}
