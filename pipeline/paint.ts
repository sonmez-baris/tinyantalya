// Paints one map tile. Everything is drawn into buffers where, on one pixel, the higher point is the nearer one:
// the camera looks down along parallel rays, so height alone is the depth test.
import { CM, CP, G, GH, GW, GX, GY, O, OH, OW, PPM, SP, SPAN_Y, SUN, SUN_RISE, TH, TILE, TW, X0, Y0, type P } from "./geo.ts";
import { clamp, fbm, fillPoly, type Frame, hash, near, nearestEdge, noise, offset, roofEdge, smooth, vault } from "./grid.ts";
import { damp } from "./selale.ts";
import { beachy, C, Roof, type Fall, type Flag, type Lathe, type Limb, type Palm, type Prism, type Shape, Tex, type Tree, Wall } from "./shapes.ts";
import { type Currents, downstream, flow } from "./currents.ts";
import { edgeAt } from "./region.ts";
import { rusty } from "./varyant.ts";
import { letterAt } from "./signs.ts";

export interface Grids { /** How far past the drawing's edge (region.ts). */ rim: Float32Array; cls: Uint8Array; ter: Float32Array; coastD: Float32Array; cast: Uint16Array; tall: Float32Array; falls: Fall[]; flow: Currents; /** The highest ground. */ high: number }
/** Where the drawing ends inland. The page behind the map has the same colour. */
export const MIST = 0xe4e8e6;
export const TALL = 32;   // metres per cell of `tall`, the highest caster near each cell

const PAD = 3, S = TILE + 2 * PAD;
const hgt = new Float32Array(S * S), col = new Uint32Array(S * S), id = new Int32Array(S * S), glow = new Uint32Array(S * S), lamp = new Float32Array(S * S), running = new Uint8Array(S * S);   // running: water of a stream
// in col's top byte: how a pixel takes light, and what it is
const SELF = 1 << 24, SOFT = 1 << 25, TOP = 1 << 26, SIDE = 1 << 27, CARS = 1 << 28, FLAT = 1 << 29, OPEN = 1 << 30;

const RISE = Math.hypot(1, SUN_RISE), LX = SUN[0] / RISE, LY = SUN[1] / RISE, LZ = SUN_RISE / RISE;

export function mul(c: number, r: number, g = r, b = r): number {
  const x = ((c >> 16) & 255) * r, y = ((c >> 8) & 255) * g, z = (c & 255) * b;
  return ((x > 255 ? 255 : x) << 16) | ((y > 255 ? 255 : y) << 8) | (z > 255 ? 255 : z);
}
const mix = (a: number, b: number, t: number) => {
  const u = 1 - t;
  return ((((a >> 16) & 255) * u + ((b >> 16) & 255) * t) << 16) | ((((a >> 8) & 255) * u + ((b >> 8) & 255) * t) << 8) | ((a & 255) * u + (b & 255) * t);
};

let ox = 0, oy = 0, grids: Grids;   // the tile's first pixel, with the padding
let plumes: Fall[] = [];            // the waterfalls whose foam may reach this tile
const NEON = 1 << 24;               // in glow's top byte: a light of its own colour, not a lamp's
const put = (i: number, h: number, c: number, who: number, g = 0) => { hgt[i] = h; col[i] = c; id[i] = who; glow[i] = g; };

// ---- walls ---------------------------------------------------------------------------------------------
/** The aquarium's holes: how far along the wall, how high up it, half their length and height in metres; on the front, and on its other sides. */
const LENSES = [0.05, 0.56, 2.6, 0.7, 0.15, 0.55, 4.6, 1.3, 0.1, 0.72, 2, 0.5, 0.24, 0.73, 2.6, 0.6, 0.33, 0.57, 4.4, 1.2, 0.42, 0.75, 3.6, 0.8, 0.52, 0.6, 3.4, 0.8, 0.6, 0.74, 2.2, 0.5, 0.66, 0.6, 1.6, 0.4, 0.71, 0.72, 1.3, 0.34, 0.77, 0.63, 1.1, 0.3, 0.8, 0.76, 0.8, 0.26, 0.86, 0.66, 0.8, 0.26], SPOTS = [0.12, 0.62, 1.2, 0.4, 0.2, 0.76, 0.9, 0.3, 0.3, 0.6, 1.5, 0.5, 0.42, 0.74, 1, 0.34, 0.5, 0.58, 1.2, 0.4, 0.6, 0.7, 0.9, 0.3, 0.7, 0.6, 1.3, 0.4, 0.82, 0.74, 1, 0.3];
let shine = 0, tube = 0;   // tube: a letter that shines in its own colour
const pick4 = (w: number) => [0xd9dcdb, 0x8d3a34, 0x5b6167, 0xe9ebea, 0x3f5f86, 0xb9bec1][Math.floor(w * 9) % 6];   // cars behind a parapet
function wallColor(s: Prism, u: number, v: number, len: number, high: number, face: number): number {
  shine = tube = 0;
  const c = s.wc, seed = s.seed;
  if (s.sign && len > 3) { const l = letterAt(s.sign, u, v); if (l !== undefined) return (tube = l); }
  switch (s.wall) {
    case Wall.PLAIN: return c;
    case Wall.CAR: return v < 0.3 ? 0x1b2027 : v > 0.55 && (u < 0.35 || u > len - 0.35) && len < 2.2 ? 0xfff0c0 : c;
    case Wall.STONE: {
      const row = Math.floor(v / 0.62), brick = Math.floor(u / 1.15 + (row & 1) * 0.5);
      if (v % 0.62 < 0.13) return mul(c, 0.8, 0.78, 0.76);
      if (s.floor === 4 && v > high * 0.3 && v < high * 0.3 + 1.9 && u > 1 && u < len - 1 && Math.abs((u % 3.6) - 1.8) < 0.5) { shine = 0xc98a3a; return 0x3a3f49; }
      return mul(c, 0.9 + hash(row, brick, seed) * 0.16);
    }
    case Wall.TRAVERTINE: {   // long slabs in courses, each a shade of its own, streaks running along them
      const row = Math.floor(v / 0.72), slab = Math.floor(u / 2.4 + hash(row, seed & 63) * 3);
      return v % 0.72 < 0.16 ? mul(c, 0.93, 0.92, 0.9) : mul(c, 0.94 + hash(row, slab, seed) * 0.12 - (hash(row, Math.floor(u / 0.8), 77) < 0.16 ? 0.04 : 0));
    }
    case Wall.ARCHES: {
      const bay = Math.abs(((u + 0.35) % 5.65) - 2.85), n = Math.floor((u + 0.35) / 5.65);
      if (n < 3 && (v < 4.6 ? bay < 1.9 : bay * bay + (v - 4.6) ** 2 < 3.6)) { shine = 0x8a5a26; return v < 1 ? 0x8d7a62 : 0x4a4650; }
      if (n < 3 && v < 6.8 && bay * bay + Math.max(0, v - 4.6) ** 2 < 6.2) return 0xd9ccb4;
      return v % 0.8 < 0.15 ? mul(c, 0.9) : c;
    }
    case Wall.CLOCK: {
      const du = u - len / 2, dv = v - high * 0.62, d = du * du + dv * dv;
      if (d < 1.7) { shine = 0xfff2c8; return d > 1.1 || (Math.abs(du) < 0.14 && dv > 0) || (Math.abs(dv) < 0.14 && du > 0) ? 0x3b3630 : 0xfbf7ea; }
      return v % 0.62 < 0.13 ? mul(c, 0.82) : c;
    }
    case Wall.GLASS: {
      const f = v % 3.05, m = u % 1.6;
      if (f < 0.5) return mul(c, 0.92);
      if (m < 0.2) return 0x9fb0b8;
      const w = hash(Math.floor(u / 1.6), Math.floor(v / 3.05), seed);
      if (w < 0.4) shine = 0xe8c987;
      return w < 0.3 ? 0x4f7690 : w < 0.75 ? 0x3b5f7a : 0x6f95aa;
    }
    case Wall.CURTAIN: {   // green glass from top to bottom, a dark undercroft below it
      if (s.floor > 0 && v < s.floor) return u % 12 < 0.9 ? 0xb9b4aa : v > s.floor - 0.6 ? 0xd9dcdb : hash(Math.floor(u / 3), 2, seed) < 0.2 ? 0x59636a : 0x2b3237;
      const f = (v - s.floor) % 3.9, i = Math.floor(u / 1.6), w = hash(i >> 1, Math.floor((v - s.floor) / 3.9), seed);
      if (v > high - 0.7) return 0xe9ebea;
      if (f < 0.34) return 0x9fb4b2;
      if (u % 4.8 < 0.17) return 0x86a19f;
      if (w > 0.45) shine = 0xe8cf94;
      return u % 1.6 < 0.17 ? 0x4a6d6b : w < 0.25 ? 0x24484a : w < 0.7 ? 0x2f5b5a : w < 0.92 ? 0x3d716e : 0x7fa9a6;
    }
    case Wall.FINS: {   // white panels and glass by turns, under a dark band
      if (s.floor > 0 && v < s.floor) return u % 9 < 0.8 ? 0xc9c4ba : v > s.floor - 0.5 ? 0xf0b92c : hash(Math.floor(u / 3), 3, seed) < 0.25 ? 0x6d757b : 0x343b41;
      if (v > high - 1.7) return v > high - 0.3 ? 0xe9ebea : 0x4b5359;
      const i = Math.floor(u / 3.4), q = u - i * 3.4, w = hash(i, Math.floor((v - s.floor) / 4), seed);
      if (q < 1.3) return q < 0.17 ? mul(c, 0.86) : c;
      if (w > 0.4) shine = 0xf0d59a;
      return (v - s.floor) % 4 < 0.3 ? 0x9fb0b8 : (q - 1.3) % 1.05 < 0.17 ? 0x5d747f : w < 0.4 ? 0x39505c : 0x4d6a78;
    }
    case Wall.DECKS: {   // floors of parked cars behind white parapets
      const lv = Math.floor(v / s.floor), f = v - lv * s.floor, col = u % 8.1 < 0.75, w = hash(Math.floor(u / 2.6), lv, seed);
      if (f < 1.15) return f < 0.17 ? mul(c, 0.82) : f > 1 ? 0xffffff : c;
      if (col) return mul(c, 0.9);
      if (f > s.floor - 0.5) return 0x8d8a84;
      if (w > 0.72) shine = 0xe6e2c8;
      return f < 1.75 && w < 0.66 && u % 2.6 > 0.4 ? pick4(w) : 0x3a4046;
    }
    case Wall.SCHOOL: {   // plaster with rows of windows, a pale cornice
      const n = Math.max(1, Math.round(len / 3.1)), bw = len / n, bay = Math.floor(u / bw), du = Math.abs(u - (bay + 0.5) * bw), f = v % s.floor, lit = hash(bay, Math.floor(v / s.floor), seed + face);
      if (v > high - 0.7) return mul(c, 1.06);
      if (len < 2.4 || du > bw * 0.34 || f < 0.95 || f > s.floor - 0.7) return f < 0.16 ? mul(c, 0.9) : c;
      if (f < 1.1 || f > s.floor - 0.82) return mul(c, 0.82);
      if (lit > 0.6) shine = 0xffd48a;
      return du < 0.07 ? 0xd3d9db : lit < 0.35 ? 0x46586a : lit < 0.7 ? 0x3a4a5b : 0x5f7688;
    }
    case Wall.BANDS: {   // the hospital's wards: white storeys, dark glass, sunshades the colour of rust
      const f = v % s.floor, bay = Math.floor(u / 6.4), lit = hash(Math.floor(u / 1.6), Math.floor(v / s.floor), seed + face);
      if (u % 6.4 < 0.5 || f < 0.8 || v > high - 1) return f < 0.14 ? mul(c, 0.86) : c;
      if (f < 1.7) return hash(bay, 7, seed + face) < 0.72 ? 0xa8623f : mul(c, 0.93);
      if (lit > 0.5) shine = 0xffe0a8;
      return u % 1.6 < 0.14 ? 0xc9ced0 : lit < 0.4 ? 0x46586a : 0x35444f;
    }
    case Wall.WARD: {   // storeys of dark green glass, a band of terracotta to each, white panels by the corners
      const f = v % s.floor, side = Math.min(u, len - u), lit = hash(Math.floor(u / 1.5), Math.floor(v / s.floor), seed + face);
      if (f < 0.62 || v > high - 0.7) return f < 0.14 && v < high - 0.7 ? 0x9a4324 : 0xc4582f;
      if (len > 26 && side > 7 && side < 10.4) return f > s.floor - 0.2 ? mul(c, 0.9) : c;
      if (lit > 0.5 && f > 1.5) shine = 0xffe6b4;
      return u % 1.5 < 0.17 ? 0x7f9a98 : f < 1.5 ? (lit < 0.5 ? 0x4c7a7a : 0x568584) : lit < 0.3 ? 0x24474a : lit < 0.8 ? 0x2f585a : 0x4a7c7c;
    }
    case Wall.PIERS: {   // strips of green glass from top to bottom between broad piers
      const n = Math.max(1, Math.round(len / 5.4)), bw = len / n, du = Math.abs((u % bw) - bw / 2), f = v % s.floor, lit = hash(Math.floor(u / 1.4), Math.floor(v / s.floor), seed + face);
      if (v > high - 2 || du > bw * 0.27) return (u % bw) < 0.17 || v % (s.floor * 2) < 0.14 ? mul(c, 0.92) : c;
      if (f < 0.5) return 0x8fc0b4;
      if (lit > 0.55) shine = 0xe8dfa8;
      return du < 0.09 ? 0xb9d3cc : f < 1.5 ? 0x4f9a8c : lit < 0.4 ? 0x2c5f5c : lit < 0.8 ? 0x3a7670 : 0x62a89c;
    }
    case Wall.MALL: {
      if (v < 5) { shine = 0xffd68a; return u % 4 < 0.4 ? 0xd9d2c4 : v > 4.2 ? 0x8a7a68 : hash(Math.floor(u / 4), 1, seed) < 0.5 ? 0x33475a : 0x5a7486; }
      const slit = Math.floor(u / 7.5);
      if (len > 9 && Math.abs((u % 7.5) - 3.7) < 0.45 && v > 7 && v < high - 3 && hash(slit, face, seed) < 0.6) { shine = 0x8ac4e0; return 0x3d86ad; }
      return v % 2.4 < 0.17 || u % 5 < 0.17 ? mul(c, 0.94) : c;
    }
    case Wall.PATCHWORK: {
      const k = hash(face * 2 + Math.floor((u / len) * 2), Math.floor(v / 1.2), 5);
      const p = [0xc8342b, 0xe0592f, 0xf0a02c, 0xf2c53d, 0x2f8f9a, 0x86c4cc, 0x5b8a45, 0x8a2f2c, 0xe6e8e4, 0x6a7f8c, 0xb5532e, 0xd9482f][Math.floor(k * 12)];
      shine = mul(p, 0.5);
      return v % 1.2 < 0.17 ? mul(p, 0.8) : p;
    }
    case Wall.TOWER: {
      const bay = Math.floor(u / 1.5), f = v % 3.6;
      if (u % 1.5 < 0.3) { const t = v / high; shine = t > 0.66 ? 0xe04a5a : t > 0.33 ? 0xf08a3c : 0xf2c53d; return 0x8fb4cc; }   // its strips of coloured light
      if (f < 0.4) return 0x2d5f86;
      const k = hash(bay, Math.floor(v / 3.6), seed + face);
      if (k < 0.16) shine = 0xe8c987;
      return k < 0.3 ? 0x5a96bd : k < 0.75 ? 0x3f7aa6 : 0x346a94;
    }
    case Wall.RIBBON: {   // a white hotel: a balcony band and dark glass on every floor
      const f = v % s.floor, lit = hash(Math.floor(u / 2.4), Math.floor(v / s.floor), seed + face);
      if (f < 1.15) return f < 0.2 ? mul(c, 0.84) : c;
      if (f > s.floor - 0.35) return mul(c, 0.95);
      if (lit > 0.5) shine = 0xffd48a;
      return u % 2.4 < 0.3 ? mul(c, 0.9) : lit < 0.35 ? 0x46586a : lit < 0.7 ? 0x3a4a5b : 0x5a7082;
    }
    case Wall.LOUVRES: {   // white floors, between them teal glass and wooden slats by turns
      const f = v % s.floor, lv = Math.floor(v / s.floor), k = hash(Math.floor(u / 3.4), lv, seed + face);
      if (f < 1 || v > high - 0.7) return c;
      if (lv > 0 && k < 0.46) return v % 0.5 < 0.2 ? 0x6e4c34 : 0x9a7452;
      if (u % 1.7 < 0.17) return 0xdfe5e3;
      if (k > 0.72) shine = 0xffe0a0;
      return k < 0.7 ? 0x2f6468 : 0x3f7c7e;
    }
    case Wall.SLOTS: {   // big cream panels with one long low window to a floor
      const f = v % s.floor, bay = ((u + face * 3) % 15 + 15) % 15, k = hash(Math.floor((u + face * 3) / 15), Math.floor(v / s.floor), seed + face);
      if (f < 0.17 || Math.abs(u % 7.5) < 0.12) return mul(c, 0.9);
      if (len < 18 || u < 1.4 || u > len - 1.4 || bay < 1.2 || f < 1.9 || f > 2.8 || (bay > 11.4 && bay < 12.4) || bay > 13.8) return c;
      if (u % 0.9 < 0.17) return 0xe3dccd;
      if (k > 0.5) shine = 0xffe0a0;
      return k < 0.5 ? 0x4a5c66 : 0x3c4d58;
    }
    case Wall.TERRACED: {   // white balconies before dark glass, piers of grey stone, here and there a stack of rust-coloured panels
      const f = v % s.floor, bay = Math.floor(u / 4.4), du = u % 4.4, k = hash(bay, seed & 3, face + 7), lit = hash(bay, Math.floor(v / s.floor), seed + face);
      if (k > 0.86) { if (f > 0.8 && f < 2.6 && du > 0.9 && du < 3.5) { if (lit > 0.5) shine = 0xffd48a; return du % 1.3 < 0.17 ? 0xe9e4da : 0x3f4f5c; } return f < 0.17 ? 0x9a4726 : 0xb9562e; }
      if (k < 0.2) { if (f > 0.9 && f < 2.4 && du > 1.2 && du < 3.2) { if (lit > 0.6) shine = 0xffd48a; return 0x46586a; } return f < 0.17 ? 0x86817a : 0x9b968e; }
      if (f < 0.32) return 0xf8f6f0;
      if (f < 1.15) return c;
      if (du < 0.3) return 0xb9b2a8;
      if (lit > 0.52) shine = 0xffd48a;
      return du % 1.4 < 0.17 ? 0xcfc8bc : lit < 0.4 ? 0x3a4854 : lit < 0.8 ? 0x4b5c69 : 0x64798a;
    }
    case Wall.AWNINGS: {   // Megasaray: an arcade, round-headed windows, then rooms with dark rails and red awnings between pale piers; its ends are plain
      if (len < 40) return v % 6.6 < 0.17 ? mul(c, 0.93) : c;
      const bw = len / 18, bay = Math.floor(u / bw), du = Math.abs(u - (bay + 0.5) * bw), lit = hash(bay, Math.floor(v / s.floor), seed + face), pane = lit < 0.5 ? 0x3f7a9a : lit < 0.8 ? 0x33647f : 0x5a93b0;
      if (v < 4.4) { if (du > 1.5 || v > 3.6) return c; shine = 0xffd48a; return du < 0.12 ? 0xe9e4da : 0x3d4d58; }
      if (v < 8) { const w = v - 6.2, d = du * du + Math.max(0, w) ** 2; if (v > 5 && d < 1.7) { if (lit > 0.5) shine = 0xffd48a; return v < 5.7 ? 0x59636a : pane; } return w > 0 && d < 2.8 ? 0xc23a34 : c; }
      const f = (v - 8) % s.floor;
      if (v > high - 0.6) return mul(c, 1.03);
      if (du > bw * 0.36) return du > bw * 0.45 ? mul(c, 0.93) : c;
      if (f < 0.95) return u % 0.4 < 0.2 ? 0x2f3a42 : 0x59666e;
      if (f < 2.3) { if (lit > 0.55) shine = 0xffd48a; return du < 0.1 ? 0xe9e4da : pane; }
      return f < 2.9 ? (f < 2.45 ? 0x8f1d25 : 0xc0303a) : c;
    }
    case Wall.OGIVE: {   // Crowne Plaza: plain corners with railed windows; between them six tall bays that end in pointed arches, or balconies towards the sea
      const f = v % s.floor, lv = Math.floor(v / s.floor), top = Math.floor(high / s.floor) - 1, side = Math.min(u, len - u), lit = hash(Math.floor(u / 1.6), lv, seed + face), glass = lit < 0.5 ? 0x4b5a5c : 0x5f7476;
      const pointed = (du: number, half: number, from: number) => f < from + 0.9 * (1 - du / half) + 0.2;
      if (side < 7.6) {
        const du = Math.min(Math.abs(side - 2.4), Math.abs(side - 5.4)), tall = lv === top ? 1.7 : 2.4;
        if (du < 0.95 && f > 0.5 && (lv === top ? pointed(du, 0.95, tall) : f < tall + 0.2)) { if (du > 0.72) return 0xfaf7f0; if (lit > 0.55) shine = 0xffd48a; return f < 1.25 ? (u % 0.34 < 0.17 ? 0xfaf7f0 : 0xb9b4a8) : glass; }
        return Math.abs(side - 0.6) < 0.12 || Math.abs(side - 7.2) < 0.12 || v % 1.65 < 0.1 ? mul(c, 0.93) : c;
      }
      const bw = (len - 15.2) / 6, bay = Math.floor((u - 7.6) / bw), du = Math.abs(u - 7.6 - (bay + 0.5) * bw);
      if (face === 1) { if (f < 1.05) return du > bw * 0.44 ? c : f > 0.9 || u % 0.42 < 0.24 ? 0xfaf7f0 : 0xa9a498; if (du > bw * 0.4) return c; if (lit > 0.5) shine = 0xffd48a; return f < 2.5 ? glass : mul(c, 0.84); }
      if (v < 4.4) { if (du > bw * 0.36 || v > 3.9) return mul(c, 0.95); shine = 0xffcf8a; return 0x5a4638; }
      if (v > 28.6) { if (du < 0.75 && f > 0.4 && pointed(du, 0.75, 1.7)) { if (lit > 0.5) shine = 0xffd48a; return f < 1 ? 0xe3dfd4 : glass; } return du > bw * 0.42 ? mul(c, 0.93) : c; }
      const crest = v > 25 && v < 28 ? 26 + 1.6 * (1 - du / (bw * 0.3)) : 99;
      if (du > bw * 0.3 || v > Math.min(crest, 27.8)) return du > bw * 0.46 ? mul(c, 0.86) : c;
      if (f < 0.35) return mul(c, 0.9);
      if (lit > 0.5) shine = 0xffd48a;
      return f < 1.4 ? (lit < 0.5 ? 0x4f9a8c : 0x62ab9c) : du < 0.09 ? 0xe3dfd4 : glass;
    }
    case Wall.MIGROS: {   // pale piers from the ground up; between them blind walls in shade, above these red slats with the shops' names, over it all a pale band
      const bay = u % 6.2, pier = bay < 0.95 || len < 5, w = hash(Math.floor(u / 6.2), 5, seed + face);
      if (v > high - 2.7) return v > high - 0.3 ? mul(c, 1.06) : v < high - 2.45 ? mul(c, 0.82) : c;
      if (pier) return bay < 0.17 ? mul(c, 0.86) : mul(c, 1.03);
      if (v < s.floor) { if (v > s.floor - 0.7) return 0x4a443e; if (bay > 3 && bay < 4 && v > 2.4 && v < 3.5) { if (w > 0.4) shine = 0xffd48a; return 0x4a5157; } return v % 0.9 < 0.17 ? 0x8f8475 : 0xa19686; }
      const row = v - s.floor;
      if (w < 0.7 && row > 1 && row < 2.3 && bay > 1.7 && bay < 5.5 && hash(Math.floor(u / 0.5), Math.floor(row / 0.65), seed) < 0.72) { shine = 0xfff2dc; return w < 0.42 ? 0xf6f1ea : w < 0.56 ? 0x4f8fd0 : 0x3f9a5c; }
      shine = 0x5a2410; return v % 0.55 < 0.17 ? 0xa9441f : 0xc7562e;
    }
    case Wall.STADIUM: {   // white panels with red dashes, a red band at the foot
      const row = Math.floor(v / 1.5);
      if (v < 2) return 0xb5242c;
      if (v % 1.5 < 0.17) return mul(c, 0.88);
      if (row > 2 && hash(Math.floor(u / 2.2), row, seed) < 0.26) { shine = 0x8a1a20; return 0xc8323a; }
      return c;
    }
    case Wall.AQUA: {   // the aquarium: three waves with ribbons of dark and of bronze glass between them, lens-shaped holes in the pale skin above
      const a = u / 9.5 + face, low = 1.3 + Math.sin(a) * 1.1, mid = 3.6 + Math.sin(a * 0.8 + 2.1) * 1.3, up = 5.7 + Math.sin(a * 0.9 + 0.7) * 1.2 + (len > 55 ? (u / len) * 1.2 : 0);
      for (const [w, g] of [[low, 0x3f5fff], [mid, u > len * 0.62 ? 0x4fe07a : 0x3f8fff], [up, 0x5f6fff]]) if (Math.abs(v - w) < 0.27) { tube = g; return 0xf4f4f0; }
      if (v < Math.min(low, mid)) return u % 3.2 < 0.17 ? 0x9c968a : 0xb3ac9e;
      if (v < up) { const pane = Math.floor(u / 1.5), bronze = v > mid ? hash(Math.floor(u / 6), 3, seed) < 0.55 : hash(Math.floor(u / 7.5), 4, seed) < 0.4; shine = 0x2a3a78; return u % 1.5 < 0.2 ? (bronze ? 0x8f8064 : 0x6d7d88) : bronze ? (pane % 3 ? 0xb8a684 : 0xc6b592) : pane % 4 ? 0x4a5c6a : 0x5a6e7c; }
      const lens = len > 55 ? LENSES : SPOTS; for (let i = 0; i < lens.length; i += 4) { const du = (u - lens[i] * len) / lens[i + 2], dv = (v - lens[i + 1] * high + du * lens[i + 3] * 0.35) / lens[i + 3]; if (Math.abs(du) < 1 && Math.abs(dv) < 1 - du * du) { shine = 0x2a3f8a; return dv > 0.45 - du * du * 0.5 ? 0x8d8a84 : 0x2f3a44; } }
      shine = len > 55 ? 0x3c2060 : 0x4a2a34; return u % 3.6 < 0.17 || v % 4.2 < 0.17 ? mul(c, 0.95) : c;
    }
    case Wall.CUBES: {   // plain white with square balconies cut in
      const n = Math.max(1, Math.round(len / 3.6)), bw = len / n, du = Math.abs((u % bw) - bw / 2), f = v % s.floor, lit = hash(Math.floor(u / bw), Math.floor(v / s.floor), seed + face);
      if (v > high - 1.2 || du > bw * 0.36 || f < 0.35 || f > s.floor - 0.5) return c;
      if (f < 1.3) return 0xd6e3e8;
      if (lit > 0.5) shine = 0xffd48a;
      return lit < 0.5 ? 0x4c5a68 : 0x5f7182;
    }
    case Wall.BRICK: {   // coloured panels between pale piers, glass at the foot
      if (u % 9 < 1.1 || v > high - 0.9) return 0xe6dcc6;
      if (v < 3.4) { shine = 0xffcf8a; return u % 3 < 0.3 ? 0xcfc4ae : 0x465868; }
      return v % 1.1 < 0.17 ? mul(c, 0.86) : hash(Math.floor(u / 1.4), Math.floor(v / 1.1), seed) < 0.16 ? mul(c, 0.93) : c;
    }
    case Wall.PALACE: {   // storeys of arched windows between pale mouldings, an arcade at the foot
      const n = Math.max(1, Math.round(len / 3)), bw = len / n, bay = Math.floor(u / bw), du = Math.abs(u - (bay + 0.5) * bw), lv = Math.floor(v / s.floor), dv = v - lv * s.floor, lit = hash(bay, lv, seed + face), pale = mul(c, 1.14, 1.15, 1.18);
      if (v > high - 1 || dv < 0.3) return pale;
      if (lv === 0) { if (du < bw * 0.34 && dv < 2.7 - du * 0.5) { shine = 0xffcf8a; return lit < 0.5 ? 0x4a4650 : 0x5b5560; } return mul(c, 0.95); }
      if (bay % 4 === 0 && du > bw / 2 - 0.22) return pale;
      if (dv > 0.85 && dv < 2.6 && du < 0.62 && du * du + Math.max(0, dv - 2) ** 2 < 0.42) { if (lit > 0.5) shine = 0xffd48a; return lit < 0.35 ? 0x46586a : 0x3a4a5b; }
      return dv > 0.7 && dv < 2.85 && du < 0.84 ? pale : c;
    }
    case Wall.BALCONY: {
      const f = v % s.floor, kind = Math.floor(hash(seed, 52) * 4), lit = hash(Math.floor(v / s.floor), face, seed + Math.floor(u / 1.6));
      if (f < 0.3) return 0xf4efe4;
      if (f < 1.2) return kind === 0 ? 0xb9d0d8 : kind === 1 ? mul(c, 0.93) : kind === 2 ? ((u * 2.6) % 1 < 0.5 ? 0x5b6167 : 0x9aa0a2) : [0xd9b48c, 0xc97b52, 0xa9bcae, 0xe9dcc2][Math.floor(hash(seed, 53) * 4)];
      if (f > 2.35 && lit > 0.78) return [0xd9482f, 0x2f7f8f, 0xe9c46a, 0x4f8a5a][Math.floor(lit * 97) % 4];
      if (lit > 0.5 && f < 2.5) shine = 0xffcf7a;
      return u % 1.6 < 0.2 ? 0xe9e4da : lit < 0.4 ? 0x3a4654 : 0x4a5866;
    }
    case Wall.CITY: {   // the centre's flats: plain walls, a band of a second colour under the windows, stacks of balconies most of which were glazed long ago
      const n = Math.max(1, Math.round(len / 3.2)), bw = len / n, bay = Math.floor(u / bw), du = Math.abs(u - (bay + 0.5) * bw), lv = Math.floor(v / s.floor), dv = v - lv * s.floor, lit = hash(bay, lv, seed + face), stack = hash(bay, face, seed + 61), accent = s.accent ?? mul(c, 0.86);
      if (v > high - 0.55) return accent;
      if (lv === 0 && s.shop) { if (dv > 2.35) return mul(accent, 0.8); if (lit > 0.3) shine = 0xe0b46a; return du > bw / 2 - 0.2 ? 0xcfc9bd : lit < 0.5 ? 0x33475a : 0x4b6577; }
      if (dv < 0.16) return mul(c, 0.92);
      const pane = lit < 0.35 ? 0x4f6274 : lit < 0.7 ? 0x3f5062 : 0x6d8496;
      if (len > 6 && stack < 0.44 && du < bw * 0.46) {
        if (dv < 1.1) return stack < 0.2 ? accent : stack < 0.34 ? 0xe6ecee : mul(c, 0.85);
        if (dv > s.floor - 0.35) return mul(c, 0.94);
        if (lit > 0.6) shine = 0xffd48a;
        return hash(bay, lv, seed + 63) < 0.6 ? (u % 0.85 < 0.17 || (dv > 1.95 && dv < 2.12) ? 0xf1f2ee : lit < 0.5 ? 0x8ba4b4 : 0x6f8b9e) : dv > 2.1 && lit > 0.72 ? 0xf4f2ea : mul(pane, 0.86);
      }
      if (dv > 0.98 && dv < 2.4 && du < 1.02) { if (lit > 0.6) shine = 0xffd48a; return du > 0.86 || du < 0.08 ? 0xf6f5ef : pane; }
      if (dv > 0.3 && dv <= 0.98 && du < 1.02 && hash(seed, 64) < 0.74) return accent;
      return du > 1.12 && dv > 0.5 && dv < 1 && hash(bay, lv, seed + 9) < 0.16 ? 0xe4e8e8 : c;
    }
    case Wall.LOGGIA: {   // one such stack
      const f = v % s.floor, lv = Math.floor(v / s.floor), lit = hash(lv, face, seed + Math.floor(u / 1.6)), accent = s.accent ?? mul(c, 0.86);
      if (f < 0.24) return mul(c, 1.03);
      if (f < 1.12) return hash(seed, 65) < 0.62 ? accent : f > 0.98 ? c : 0xdde6e9;
      if (lit > 0.5) shine = 0xffcf7a;
      return hash(lv, seed, 66) < 0.55 ? (u % 0.85 < 0.17 || (f > 1.95 && f < 2.12) ? 0xf1f2ee : lit < 0.5 ? 0x8ba4b4 : 0x6f8b9e) : f > 2.2 && lit > 0.7 ? 0xf4f2ea : lit < 0.5 ? 0x46545f : 0x5a6873;
    }
    case Wall.OLD: {
      const look = Math.floor(hash(seed, 51) * 6), shutter = [0x4f7a5a, 0x3f6f8a, 0x7a4a30, 0x8a3a30][Math.floor(hash(seed, 54) * 4)];
      const n = Math.max(1, Math.round(len / 2.15)), bw = len / n, bay = Math.floor(u / bw), du = Math.abs(u - (bay + 0.5) * bw), lv = Math.floor(v / s.floor), dv = v - lv * s.floor;
      if (v > high - 0.4) return 0x6b4a33;
      if (lv > 0 && dv < 0.2) return mul(c, 0.72, 0.66, 0.6);
      const lit = hash(bay, lv, seed + face);
      if (lv === 0) {
        if (lit < 0.22 && du < 0.62 && dv < 2.2) { shine = 0xb87a30; return 0x5a3a26; }
        if (lit > 0.45 && du < 0.45 && dv > 1 && dv < 2.2) { if (lit > 0.7) shine = 0xf2b85c; return 0x3a4350; }
        if (look === 2 || look === 3) { const r = Math.floor(v / 0.5); return v % 0.5 < 0.16 ? 0xa8977c : hash(r, Math.floor(u / 0.8 + (r & 1) * 0.5), seed) < 0.3 ? 0xb9a688 : 0xcbb999; }   // bare stone below
        return dv < 0.7 ? 0xc9b79b : c;
      }
      if (look === 4 && dv > 0.3) { if (!(dv > 0.75 && dv < 2.35 && du < 0.54)) return v % 0.5 < 0.17 ? 0x7d5538 : 0x946848; }   // boarded upper floors
      if (dv > 0.75 && dv < 2.35) {
        if (du < 0.36) { if (lit > 0.5) shine = 0xffc56a; return lit < 0.4 ? 0x46525e : 0x35404c; }
        if ((look === 1 || look === 5) && du < 0.78) return shutter;
        if (du < 0.54) return look === 3 ? 0xf7f3ea : mul(c, 0.7, 0.6, 0.52);
      }
      return hash(Math.floor(u * 1.3), Math.floor(v * 1.3), seed) < 0.06 ? mul(c, 0.93) : c;
    }
    default: {
      const n = Math.max(1, Math.round(len / 3.3)), bw = len / n, bay = Math.floor(u / bw), du = Math.abs(u - (bay + 0.5) * bw), lv = Math.floor(v / s.floor), dv = v - lv * s.floor;
      const lit = hash(bay, lv, seed + face), look = Math.floor(hash(seed, 50) * 11), style = look & 3, accent = [0xc97b52, 0x8fa9b5, 0xd9b45a, 0x9a5a48, 0x7f9a86, 0x6f7f8c][Math.floor(hash(seed, 55) * 6)];
      if (s.shop && lv === 0) {
        if (dv > 2.2) return [0xc8372d, 0x2f6fae, 0xf0b23c, 0x2f8f6b, 0xe9e2d4, 0x39434f][Math.floor(hash(bay, face, seed) * 6)];
        if (lit > 0.35) shine = lit > 0.7 ? 0xffc873 : 0xc79a55;
        return du > bw / 2 - 0.22 ? 0xb7a797 : dv < 0.35 ? 0x6f6a68 : lit < 0.5 ? 0x33475a : 0x4b6577;
      }
      if (v > high - 0.35) return mul(c, 0.86);
      const pane = lit < 0.35 ? 0x46586a : lit < 0.7 ? 0x3a4a5b : 0x5a7082;
      if (du > 0.95 && du < 1.35 && dv > 0.4 && dv < 0.95 && look !== 4 && look !== 5 && hash(bay, lv, seed + 9) < 0.22) return 0xe6e9e8;   // an air conditioner
      if (look === 4) {   // ribbon windows between white bands
        if (dv < 1.05) return dv < 0.2 ? mul(c, 0.84) : 0xf4efe4;
        if (dv > 2.6) return mul(c, 0.94);
        if (lit > 0.6) shine = 0xffd48a;
        return u % 1.7 < 0.2 ? 0xd9d4c8 : pane;
      }
      if (look === 5) {   // fins from top to bottom
        if (u % 1.7 < 0.5) return mul(c, 1.04);
        if (dv < 0.7) return mul(accent, 0.95);
        if (lit > 0.6) shine = 0xffd48a;
        return pane;
      }
      if (look === 6) {   // deep square frames, some with a coloured back
        if (du > bw / 2 - 0.35 || dv < 0.35) return c;
        if (dv < 1.1) return lit < 0.5 ? mul(c, 0.86) : accent;
        if (lit > 0.6) shine = 0xffcf7a;
        return du < 0.9 ? pane : mul(c, 0.62, 0.64, 0.7);
      }
      if (look === 7 && (bay === 0 || bay === n - 1) && len > 8) {   // glazed corners
        if (dv < 0.35) return 0xe9e4da;
        if (lit > 0.6) shine = 0xffd48a;
        return u % 1.1 < 0.2 ? 0x9fb0b8 : 0x4f7690;
      }
      if (look === 8) {   // tall windows with shutters
        if (dv > 0.35 && dv < 2.4) { if (du < 0.5) { if (lit > 0.6) shine = 0xffd48a; return pane; } if (du < 0.95) return accent; }
        return dv < 0.2 ? mul(c, 0.9) : c;
      }
      if (look === 9 && ((bay + lv) & 1) && dv > 0.3) {   // a chequer of loggias
        if (dv < 1.15) return accent;
        if (lit > 0.55) shine = 0xffcf7a;
        return du < bw * 0.42 ? (lit < 0.5 ? 0x3c4c5c : 0x51616f) : c;
      }
      const balcony = (bay + style) % (style === 3 ? 1 : 2) === 0 && len > 5;
      if (balcony && du < bw * 0.44) {
        if (dv < 0.32) return 0xf7f2e8;
        if (dv < 1.15) return style & 1 ? 0xc4d3d8 : mul(c, 0.84);
        if (du < bw * 0.3) { if (lit > 0.55) shine = 0xffcf7a; return lit < 0.5 ? 0x3c4c5c : 0x51616f; }
        return mul(c, 0.72, 0.74, 0.8);
      }
      if (dv > 0.95 && dv < 2.35 && du < 0.8) { if (lit > 0.6) shine = 0xffd48a; return du > 0.62 ? 0xf7f4ec : lit < 0.35 ? 0x46586a : 0x3a4a5b; }
      if (dv < 0.22) return mul(c, 0.9);
      return style === 1 && bay % 3 === 0 ? mix(c, 0xc97b52, 0.45) : c;
    }
  }
}

function prism(s: Prism, who: number) {
  const p = s.pts, n = p.length, high = s.t - s.b, base = s.b + 1, extra = s.car ? CARS : 0;
  const top = s.roof === Roof.FLAT ? s.t + 0.8 : s.t, { plane } = s, arch = plane ? (x: number, y: number) => plane[0] * x + plane[1] * y + plane[2] : s.roof === Roof.VAULT ? vault(p, s.t, s.slope) : null;
  for (let e = 0; e < n; e++) {
    const a = p[e], b = p[(e + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    if (dx <= 1e-4 || len < 0.05) continue;   // counter-clockwise: edges going right face the viewer
    const nx = dy / len, ny = -dx / len, light = nx * SUN[0] + ny * SUN[1];
    const tone = light > 0.6 ? 1.03 : light > 0.2 ? 0.96 : 0.87, flag = (light > -0.12 || s.wall === Wall.PATCHWORK ? 0 : SELF) | SIDE | extra | (s.wall === Wall.STADIUM || (s.bright && light > -0.12) ? OPEN : 0);   // the stadium's roof stands on open trusses: its walls stay bright
    const x1 = Math.min(S - 1, Math.floor((b[0] + X0) * PPM - 0.5) - ox);
    for (let px = Math.max(0, Math.ceil((a[0] + X0) * PPM - 0.5) - ox); px <= x1; px++) {
      const t = ((px + ox + 0.5) / PPM - X0 - a[0]) / dx, y = a[1] + dy * t, u = t * len, ys = y * SP, crest = arch ? arch(a[0] + dx * t, y) : top;
      const r1 = Math.min(S - 1, Math.floor((Y0 - ys - s.b * CP) * PPM) - oy);
      for (let py = Math.max(0, Math.floor((Y0 - ys - crest * CP) * PPM) - oy); py <= r1; py++) {
        const h = (Y0 - (py + oy + 0.5) / PPM - ys) / CP, i = py * S + px;
        if (h <= hgt[i] || h > crest + 0.1) continue;
        const v = Math.max(0, s.wall === Wall.PLAIN || s.wall === Wall.CAR ? h - s.b : h - base);
        if (h > s.t) tube = 0;
        const c = h > s.t && !arch ? mul(s.wc, 0.97) : wallColor(s, u, v, len, high - (s.b < base ? 1 : 0), e);
        put(i, h, mul(c, tone, tone, tone * 0.985) | flag, who, tube ? NEON | tube : s.neon ? NEON | s.neon : h > s.t && !arch ? 0 : shine);
      }
    }
  }
  const out = s.roof === Roof.HIP ? offset(p, 0.55) : p;
  // the roof, seen as a height over the plan: fine enough steps that no pixel is skipped
  const f: Frame = { x0: ox / PPM - X0, y0: -60000, res: PPM, w: S, h: 1 << 20 };
  let ax: P = [1, 0], best = 0;
  if (s.roof === Roof.METAL || s.roof === Roof.SOLAR || s.roof === Roof.PANEL || s.roof === Roof.VINE || s.roof === Roof.VAULT || s.roof === Roof.FAN || s.roof === Roof.GLASSHOUSE) for (let e = 0; e < n; e++) { const b = p[(e + 1) % n], l = Math.hypot(b[0] - p[e][0], b[1] - p[e][1]); if (l > best) { best = l; ax = [(b[0] - p[e][0]) / l, (b[1] - p[e][1]) / l]; } }
  fillPoly(f, out, (iy, a, b) => {
    const y = f.y0 + (iy + 0.5) / PPM;
    for (let px = a; px <= b; px++) {
      const x = f.x0 + (px + 0.5) / PPM;
      let h = s.t, c = s.rc, flag = TOP | extra, bulbs = false;
      if (s.roof === Roof.HIP) {
        roofEdge(out, x, y);
        const { d, edge, gap } = near, q = out[edge], r = out[(edge + 1) % n], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
        h += d * s.slope;
        const nx = (r[1] - q[1]) / l, ny = -(r[0] - q[0]) / l, light = (nx * s.slope * LX + ny * s.slope * LY + LZ) / Math.hypot(1, s.slope);
        const along = ((x - q[0]) * (r[0] - q[0]) + (y - q[1]) * (r[1] - q[1])) / l;
        const tone = light > 0.84 ? 1.12 : light > 0.72 ? 1 : light > 0.6 ? 0.8 : 0.66;
        if (gap < 0.14 && d > 0.3) c = mul(c, tone * 1.14, tone * 1.2, tone * 1.22);
        else {
          // rows of tiles run down the slope; weather stains them in patches
          const old = fbm(along / 2.6, d / 1.5, s.seed), chip = hash(Math.floor(along * 1.7), Math.floor(d * 2), s.seed);
          c = mul(c, tone * (((along % 0.66) + 0.66) % 0.66 < 0.17 ? 0.92 : 1) * (d % 1.35 < 0.16 ? 0.93 : 1) * (old > 0.64 ? 0.94 : old < 0.36 ? 1.04 : 1) * (chip < 0.02 ? 0.88 : 1));
          if (d < 0.18) c = mul(s.rc, tone * 1.16);
        }
      } else if (s.roof === Roof.FLAT) {
        nearestEdge(p, x, y);
        if (near.d < 0.35) { h += 0.8; c = mul(s.wc, 1.02); }
        else {
          const w = fbm(x / 4.2, y / 4.2, s.seed);
          c = mul(c, w > 0.6 ? 1.035 : w < 0.36 ? 0.96 : 1);
          if (hash(Math.floor(x * 2.4), Math.floor(y * 2.4), s.seed) < 0.035) c = mul(c, 0.88);
          if (near.d < 0.7) c = mul(c, 0.9);
        }
      } else if (s.roof === Roof.METAL) {
        const q = (x - p[0][0]) * ax[0] + (y - p[0][1]) * ax[1];
        c = Math.abs(q % 1.3) < 0.17 ? mul(c, 0.86) : noise(x / 5, y / 5, s.seed) > 0.68 ? mul(c, 0.975) : c;
      } else if (s.roof === Roof.SOLAR) {   // rows of modules with gangways between the blocks
        const q = (x - p[0][0]) * ax[0] + (y - p[0][1]) * ax[1], w = -(x - p[0][0]) * ax[1] + (y - p[0][1]) * ax[0], row = ((w % 2.7) + 2.7) % 2.7, block = ((q % 23) + 23) % 23;
        c = row < 0.6 || block < 1.1 || hash(Math.floor(q / 11.5), Math.floor(w / 10.8), s.seed) < 0.05 ? c : Math.abs(q % 1.1) < 0.17 ? 0x4d5b73 : row > 2.5 ? 0x5b6a84 : hash(Math.floor(q / 1.1), Math.floor(w / 2.7), s.seed) < 0.12 ? 0x2a3750 : 0x323f59;
      } else if (s.roof === Roof.PANEL) {
        const q = (x - p[0][0]) * ax[0] + (y - p[0][1]) * ax[1], w = -(x - p[0][0]) * ax[1] + (y - p[0][1]) * ax[0];
        c = Math.abs(q) % 0.72 < 0.17 ? mul(c, 1.9, 1.75, 1.5) : w > 0.9 ? mul(c, 1.3) : c;
      } else if (plane && s.roof === Roof.SEAM) {   // steel sheet folded up every so often, the folds running down the slope
        h = plane[0] * x + plane[1] * y + plane[2];
        const steep = Math.hypot(plane[0], plane[1]) || 1, w = (x * plane[1] - y * plane[0]) / steep, light = (LZ - plane[0] * LX - plane[1] * LY) / Math.hypot(1, plane[0], plane[1]);
        c = mul(c, (light > 0.84 ? 1.1 : light > 0.72 ? 1 : light > 0.6 ? 0.85 : 0.72) * (Math.abs(w % 1.2) < 0.17 ? 0.86 : noise(x / 5, y / 5, s.seed) > 0.68 ? 0.97 : 1));
      } else if (plane) {   // big stones in courses across the slope
        h = plane[0] * x + plane[1] * y + plane[2];
        const steep = Math.hypot(plane[0], plane[1]) || 1, q = (x * plane[0] + y * plane[1]) / steep, w = (x * plane[1] - y * plane[0]) / steep, row = Math.floor(q / 1.15), light = (LZ - plane[0] * LX - plane[1] * LY) / Math.hypot(1, plane[0], plane[1]);
        c = mul(c, (light > 0.85 ? 1.1 : light > 0.7 ? 1 : light > 0.5 ? 0.88 : 0.74) * (((q % 1.15) + 1.15) % 1.15 < 0.17 || (((w + row * 0.8) % 1.9) + 1.9) % 1.9 < 0.17 ? 0.84 : 0.95 + hash(row, Math.floor((w + row * 0.8) / 1.9), s.seed) * 0.1));
      } else if (arch) {
        h = arch(x, y); if (s.bright) flag |= OPEN;
        const q = (x - p[0][0]) * ax[0] + (y - p[0][1]) * ax[1], fall = arch(x + ax[1] * 0.3, y - ax[0] * 0.3) - arch(x - ax[1] * 0.3, y + ax[0] * 0.3), sun = LZ - (fall / 0.6) * (ax[1] * LX - ax[0] * LY);
        c = mul(c, (sun > 0.95 ? 1.1 : sun > 0.7 ? 1 : sun > 0.45 ? 0.86 : 0.72) * (Math.abs(q % 1.6) < 0.17 ? 0.88 : 1));
      } else if (s.roof === Roof.GLASSHOUSE) {   // bays side by side, each with its ridge
        const w = -(x - p[0][0]) * ax[1] + (y - p[0][1]) * ax[0], q = (x - p[0][0]) * ax[0] + (y - p[0][1]) * ax[1], bay = ((w % 6.4) + 6.4) % 6.4, up = 1 - Math.abs(bay - 3.2) / 3.2;
        h += up * 1.3;
        c = Math.abs(bay - 3.2) < 0.2 ? 0xf4f8f8 : bay < 0.25 ? 0x8a9a9c : Math.abs(q % 3) < 0.17 ? 0xa9babc : mul(c, (bay < 3.2 === ax[1] * LX - ax[0] * LY > 0 ? 0.88 : 1.05) * (hash(Math.floor(q / 3), Math.floor(w / 3.2), s.seed) < 0.12 ? 0.9 : 1));
      } else if (s.roof === Roof.FAN) {   // pleats running out from a few masts
        const w = -(x - p[0][0]) * ax[1] + (y - p[0][1]) * ax[0], q = (x - p[0][0]) * ax[0] + (y - p[0][1]) * ax[1], mx = (Math.floor(q / 19) + 0.5) * 19, mw = (Math.floor(w / 22) + 0.5) * 22, a = Math.atan2(w - mw, q - mx);
        c = Math.floor((a / 6.2832) * 28 + 28) & 1 ? 0x8a7a66 : c;
      } else if (s.roof === Roof.PYRAMID) {   // tinted panes in a white space frame
        roofEdge(p, x, y);
        const { d, edge, gap } = near, q = p[edge], r = p[(edge + 1) % n], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, along = ((x - q[0]) * (r[0] - q[0]) + (y - q[1]) * (r[1] - q[1])) / l;
        h += d * s.slope;
        const light = (((r[1] - q[1]) / l) * s.slope * LX - ((r[0] - q[0]) / l) * s.slope * LY + LZ) / Math.hypot(1, s.slope), pane = hash(Math.floor(along / 3), Math.floor(d / 2.6), s.seed);
        c = gap < 0.5 || along % 3 < 0.22 || d % 2.6 < 0.22 ? 0x8ea3b8 : mul(c, (light > 0.8 ? 1.25 : light > 0.6 ? 1 : 0.76) * (0.9 + pane * 0.2));
        if (pane > 0.86 && light > 0.6) c = mix(c, 0xd8eef6, 0.45);
      } else if (s.roof === Roof.TENT) {   // cloth between masts, a string of bulbs along every seam
        roofEdge(p, x, y);
        const { d, edge, gap } = near, q = p[edge], r = p[(edge + 1) % n], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, light = (((r[1] - q[1]) / l) * s.slope * LX - ((r[0] - q[0]) / l) * s.slope * LY + LZ) / Math.hypot(1, s.slope);
        h += d * s.slope; bulbs = gap < 0.2 && (d * 1.4) % 1 < 0.5;
        c = mul(c, (light > 0.84 ? 1.12 : light > 0.72 ? 1 : light > 0.6 ? 0.86 : 0.74) * (gap < 0.17 ? 0.72 : d < 0.25 ? 1.12 : noise(x / 3, y / 3, s.seed) > 0.66 ? 0.95 : 1));
      } else if (s.roof === Roof.VINE) {
        const g = noise(x / 0.55, y / 0.45, s.seed & 1023);
        c = Math.abs((x * ax[0] + y * ax[1]) % 1.1) < 0.17 ? 0x7a5236 : g > 0.62 ? 0x74b241 : g > 0.3 ? 0x5b9f2b : 0x3b7f22;
      }
      const s0 = Math.floor((Y0 - y * SP - h * CP) * PPM) - oy;
      if (s0 < 0 || s0 >= S) continue;
      const i = s0 * S + px;
      if (h > hgt[i] - 0.02) put(i, h, c | flag, who, s.neon ? NEON | s.neon : bulbs ? 0xffe2a8 : s.roof === Roof.PYRAMID ? mul(c, 0.55, 0.6, 0.75) : 0);
      // a slope towards the viewer spreads over slightly more than one row, a vault's side over several
      const rows = arch ? clamp(Math.ceil(SP + (h - arch(x, y - 1 / PPM)) * CP * PPM), 1, 9) : s.roof === Roof.HIP || s.roof === Roof.PYRAMID || s.roof === Roof.TENT ? 1 : 0;
      for (let k = 1, j = i + S; k <= rows && s0 + k < S; k++, j += S) if (id[j] !== who && h > hgt[j]) put(j, h - 0.01, c | flag, who);
    }
  });
}

// ---- round things --------------------------------------------------------------------------------------
function lathe(s: Lathe, who: number) {
  for (let k = 0; k + 1 < s.prof.length; k++) {
    const [h0, r0] = s.prof[k], [h1, r1] = s.prof[k + 1], steps = Math.max(1, Math.ceil((h1 - h0) / 0.14));
    const fall = clamp(-(r1 - r0) / Math.max(0.05, h1 - h0), -3, 6), nl = Math.hypot(1, fall);
    for (let j = 0; j <= steps; j++) {
      const t = j / steps, h = h0 + (h1 - h0) * t, r = r0 + (r1 - r0) * t, cx = (s.x + X0) * PPM - ox, cy = (Y0 - s.y * SP - h * CP) * PPM - oy, rx = Math.max(0.6, r * PPM), ry = rx * SP;
      const a = Math.max(0, Math.ceil(cy - ry - 0.5)), b = Math.min(S - 1, Math.floor(cy + ry - 0.5));
      for (let py = a; py <= b; py++) {
        const dy = (cy - py - 0.5) / ry, half = Math.sqrt(1 - Math.min(1, dy * dy)) * rx, l = Math.max(0, Math.ceil(cx - half - 0.5)), q = Math.min(S - 1, Math.floor(cx + half - 0.5));
        for (let px = l; px <= q; px++) {
          const i = py * S + px;
          if (h <= hgt[i] - 0.01) continue;
          const dx = (px + 0.5 - cx) / rx, m = Math.hypot(dx, dy) || 1, nx = dx / m, ny = dy / m, ang = Math.atan2(ny, nx);
          let c = s.c, light = (nx * LX + ny * LY + fall * LZ) / nl;
          if (s.tex === Tex.FLUTES) { const g = Math.cos(ang * 8 + 0.6); light += g * 0.18; if (g < -0.72) c = mul(c, 0.66, 0.6, 0.6); else if (h % 0.9 < 0.14) c = mul(c, 0.92); }
          else if (s.tex === Tex.STONE) c = h % 0.7 < 0.14 ? mul(c, 0.86) : mul(c, 0.94 + hash(Math.floor(h / 0.7), Math.floor(ang * 5), s.seed) * 0.1);
          else if (s.tex === Tex.LEAD) { if (Math.abs(((ang * 12) / 6.283) % 1) < 0.1 && r > 1.4) c = mul(c, 0.88); }
          else if (s.tex === Tex.SWIRL) { if (Math.sin(ang * 6 + h * 1.9 + s.seed) > 0.25) c = s.seed & 1 ? 0xf4f1ea : 0xf0c33c; }
          else if (s.tex === Tex.TILES) { if (h % 0.42 < 0.14) c = mul(c, 0.84); }
          if (s.gores) c = s.gores[Math.floor((ang / 6.2832 + 0.5) * Math.max(8, s.gores.length)) % s.gores.length];
          if (m < 0.92 && j === steps && k + 2 === s.prof.length) { light = 0.75; if (s.tex === Tex.STONE) c = mul(s.c, 0.95 + hash(Math.floor((px + ox) / 5), Math.floor((py + oy) / 4), s.seed) * 0.08); }
          const tone = light > 0.8 ? 1.16 : light > 0.55 ? 1.04 : light > 0.28 ? 0.93 : light > 0.02 ? 0.8 : 1;
          put(i, h, mul(c, tone) | SIDE | (light > 0.02 ? SOFT : SELF) | (s.lit ? OPEN : 0), who, s.neon ? NEON | s.neon : s.lit ? mul(c, tone * 0.5, tone * 0.42, tone * 0.3) : 0);
        }
      }
    }
  }
}

/** A statue's limb: a ball drawn along it, lit where it faces the sun. */
function limb(s: Limb, who: number) {
  const steps = Math.ceil(Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1], s.to[2] - s.from[2]) / 0.14);
  for (let j = 0; j <= steps; j++) {
    const at = (k: 0 | 1 | 2) => s.from[k] + ((s.to[k] - s.from[k]) * j) / Math.max(1, steps), r = s.r0 + ((s.r1 - s.r0) * j) / Math.max(1, steps), R = r * PPM, cx = (at(0) + X0) * PPM - ox, cy = (Y0 - at(1) * SP - at(2) * CP) * PPM - oy;
    for (let py = Math.max(0, Math.ceil(cy - R - 0.5)); py <= Math.min(S - 1, cy + R - 0.5); py++) for (let px = Math.max(0, Math.ceil(cx - R - 0.5)); px <= Math.min(S - 1, cx + R - 0.5); px++) {
      const dx = (px + 0.5 - cx) / R, dy = (cy - py - 0.5) / R, q = dx * dx + dy * dy;
      if (q > 1) continue;
      const dz = Math.sqrt(1 - q), up = dy * CP + dz * SP, h = at(2) + r * up, i = py * S + px;
      if (h <= hgt[i]) continue;
      const light = dx * LX + (dy * SP - dz * CP) * LY + up * LZ;
      put(i, h, mul(s.c, light > 0.9 ? 1.75 : light > 0.7 ? 1.35 : light > 0.4 ? 1 : light > 0.1 ? 0.72 : 0.5) | SIDE | SOFT | OPEN, who, s.neon ? NEON | s.neon : s.dark ? 0 : mul(s.c, light > 0.4 ? 0.7 : 0.35));
    }
  }
}

/** The Turkish flag by its law's measures (all in heights of the cloth), leaning into the wind so that it faces the viewer. */
const crescent = (u: number, v: number): boolean => {
  if (Math.hypot(u - 0.5, v - 0.5) < 0.25 && Math.hypot(u - 0.5625, v - 0.5) > 0.2) return true;
  const x = 0.8208 - u, y = v - 0.5, a = Math.atan2(y, x) / 1.25664;   // the star, one of its five points towards the crescent
  return Math.hypot(x, y) * Math.cos(1.25664 * (1 - Math.abs(a - Math.round(a)))) < 0.125 * 0.309;
};
function flag(s: Flag, who: number) {
  const cx = (s.x + X0) * PPM - ox, cy = (Y0 - s.y * SP - s.t * CP) * PPM - oy, G = s.g * PPM;
  for (let px = Math.max(0, Math.ceil(cx)); px <= Math.min(S - 1, cx + G * 1.5); px++) {
    const u = (px + 0.5 - cx) / G, sway = u * 4.6 + 0.4, top = cy + (Math.sin(sway) * 0.055 * Math.min(1, u * 1.6) + u * 0.05) * G, slope = Math.cos(sway), tone = slope > 0.45 ? 0.8 : slope > -0.35 ? 0.95 : 1.1;
    for (let py = Math.max(0, Math.ceil(top - 0.5)); py <= Math.min(S - 1, top + G - 0.5); py++) {
      const v = (py + 0.5 - top) / G, i = py * S + px, h = s.t - v * s.g * 0.7;
      if (h <= hgt[i]) continue;
      let white = 0;
      for (let k = 0; k < 16; k++) if (crescent(u + ((k & 3) - 1.5) / 4 / G, v + ((k >> 2) - 1.5) / 4 / G)) white++;
      const c = mul(white > 11 ? 0xffffff : white > 4 ? mix(0xe30a17, 0xffffff, white / 16) : 0xe30a17, tone);
      put(i, h, c | SIDE | SOFT | OPEN, who, mul(c, 0.75));
    }
  }
}

/** Where falling water is, a share t of the way down and a share v of its breadth from the middle: metres across the land, and up. */
export function falling(s: Fall, t: number, v: number): [number, number, number] {
  if (s.path) {
    const z = s.t - (s.t - (s.low ?? 0)) * t; let i = 1; while (i < s.path.length - 1 && s.path[i][2] > z) i++;
    const p = s.path[i - 1], q = s.path[i], k = (p[2] - z) / (p[2] - q[2]), u = v * (p[3] + (q[3] - p[3]) * k);
    return [p[0] + (q[0] - p[0]) * k - s.dy * u, p[1] + (q[1] - p[1]) * k + s.dx * u, z];
  }
  const u = v * s.w * (1 + t * 0.12), o = s.out * Math.sqrt(t) * (0.55 + 0.45 * t);
  return [s.x + s.dx * o - s.dy * u, s.y + s.dy * o + s.dx * u, s.t - (s.t - (s.low ?? 0)) * t];
}
/** A curtain of falling water, torn into strands. */
function fall(s: Fall, who: number) {
  const steps = Math.ceil((s.t - (s.low ?? 0) + (s.path ? s.out : 0)) / 0.1), wide = Math.ceil((s.path ? Math.max(...s.path.map(q => q[3])) : s.w) / 0.09);
  for (let j = 0; j <= steps; j++) {
    const t = j / steps;
    for (let k = 0; k <= wide; k++) {
      const u = (k / wide - 0.5) * s.w * (1 + t * 0.12), edge = Math.abs(k / wide - 0.5) * 2, strand = noise(u / 1.9, t * 1.6, s.seed & 1023), fine = noise(u / 0.42, t * 7 + strand * 3, s.seed & 511);
      if (t > 0.06 && (strand < 0.23 - t * 0.1 || edge > 0.86 + noise(t * 9, u, 3) * 0.2)) continue;   // rock shows between them
      const [x, y, z] = falling(s, t, k / wide - 0.5), px = Math.floor((x + X0) * PPM) - ox, py = Math.floor((Y0 - y * SP - z * CP) * PPM) - oy;
      if (px < 0 || py < 0 || px >= S || py >= S || z <= hgt[py * S + px] - 0.5) continue;
      put(py * S + px, z, (fine > 0.62 || t > 0.86 ? 0xffffff : fine > 0.4 ? 0xe6f4f8 : fine > 0.25 ? 0xbfe0ea : 0x93c3d6) | SOFT | OPEN, who);
    }
  }
}

// ---- trees ---------------------------------------------------------------------------------------------
const LEAF: Record<Tree["kind"], number[][]> = {   // sunlit to deep shade
  leaf: [[0x7dba3a, 0x5b9f2b, 0x3b7f22, 0x1d5a26, 0x07392a, 0x051f30], [0x74b241, 0x4f942b, 0x327321, 0x185127, 0x06342b, 0x051c2e], [0x90be45, 0x6ba531, 0x468524, 0x245f25, 0x0b3d29, 0x062332]],
  citrus: [[0x73b82f, 0x4b9722, 0x2f771f, 0x185323, 0x093729, 0x072438]],
  pine: [[0x5f9c33, 0x427f28, 0x2a6324, 0x154629, 0x082f2c, 0x061f35], [0x6da235, 0x4c862a, 0x306926, 0x184b28, 0x09322b, 0x062136]],
  cypress: [[0x4f8a32, 0x376d2a, 0x215128, 0x12392a, 0x08282d, 0x061c31]],
  bush: [[0x7cb636, 0x579728, 0x387623, 0x1d5425, 0x0c3a29, 0x082738], [0x9aa844, 0x748738, 0x51652f, 0x31492c, 0x17322d, 0x0c2334]],
};
/** Where the crown a ball belongs to sits on the screen, so the whole crown is lit as one. */
const crown = { x: 0, y: 0, r: 1 };
function ball(x: number, y: number, h: number, r: number, tones: number[], drop: number, who: number, seed: number, fruit: boolean) {
  const cx = (x + X0) * PPM - ox, cy = (Y0 - y * SP - h * CP) * PPM - oy, R = r * PPM;
  for (let py = Math.max(0, Math.ceil(cy - R)); py <= Math.min(S - 1, cy + R); py++) for (let px = Math.max(0, Math.ceil(cx - R)); px <= Math.min(S - 1, cx + R); px++) {
    // leaves come in sprays a few pixels across, with a little grit on top
    const dx = (px - cx) / R, dy = (cy - py) / R, q = dx * dx + dy * dy;
    if (q > 1) continue;
    const bite = noise((px + ox) / 3.4, (py + oy) / 2.5, seed & 1023) * 0.82 + hash((px + ox) >> 1, (py + oy) >> 1, seed) * 0.18;
    if (q > 1.12 - bite * 0.62) continue;
    const dz = Math.sqrt(1 - q), z = h + r * (dy * CP + dz * SP), i = py * S + px;
    if (z <= hgt[i]) continue;
    const whole = ((px - crown.x) * 0.3 + (crown.y - py) * 0.62) / crown.r;
    const light = dx * 0.24 + dy * 0.66 + dz * 0.4 + whole * 0.34 + 0.07 - drop + (bite - 0.5) * 0.7;
    const c = fruit && bite > 0.94 && light > 0.2 ? 0xf59b2a : tones[light > 0.86 ? 0 : light > 0.58 ? 1 : light > 0.3 ? 2 : light > 0.04 ? 3 : light > -0.24 ? 4 : 5];
    put(i, z, c | SOFT, who);
  }
}
function tree(s: Tree, who: number) {
  const set = LEAF[s.kind], tones = set[Math.floor(hash(s.seed, 60) * set.length)];
  crown.x = (s.x + X0) * PPM - ox; crown.y = (Y0 - s.y * SP - (s.b + s.h * 0.6) * CP) * PPM - oy; crown.r = Math.max(s.r, s.kind === "cypress" ? s.h * 0.35 : 0) * PPM;
  if (s.kind === "cypress") {
    for (let k = 0; k < 9; k++) { const t = k / 8; ball(s.x + (hash(s.seed, k) - 0.5) * 0.3, s.y, s.b + 0.8 + t * s.h * 0.9, s.r * (1.02 - t * 0.78), tones, 0.12 - t * 0.12, who, s.seed + k, false); }
    return;
  }
  if (s.kind !== "bush") {
    const cx = Math.round((s.x + X0) * PPM - ox);
    for (let h = s.b; h < s.b + s.h * 0.5; h += 0.25) { const py = Math.floor((Y0 - s.y * SP - h * CP) * PPM) - oy; if (py >= 0 && py < S) for (let px = Math.max(0, cx - 1); px <= Math.min(S - 1, cx + 1); px++) if (h > hgt[py * S + px]) put(py * S + px, h, 0x5b4030 | SOFT, who); }
  }
  const lump = 0.5 + s.r * 0.27, n = Math.round(5 + s.r * s.r * (s.kind === "bush" ? 2 : 1.35)), start = hash(s.seed, 61) * 6.283;
  for (let k = 0; k < n; k++) {
    const q = Math.sqrt((k + 0.4) / n), a = start + k * 2.39996, rad = q * (s.r - lump * 0.6) * (0.8 + hash(s.seed, k, 62) * 0.42), up = Math.sqrt(1 - q * q * 0.92);
    ball(s.x + Math.cos(a) * rad, s.y + Math.sin(a) * rad, s.b + s.h * (0.42 + 0.4 * up) + hash(s.seed, k, 64) * s.r * 0.22, lump * (0.72 + hash(s.seed, k, 63) * 0.52), tones, (1 - up) * 0.1, who, s.seed + k, s.kind === "citrus");
  }
}
function palm(s: Palm, who: number) {
  const dot = (x: number, y: number, h: number, c: number, w: number) => {
    const px = Math.round((x + X0) * PPM - ox), py = Math.round((Y0 - y * SP - h * CP) * PPM - oy);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) { const i = (py + j) * S + px + k; if (px + k >= 0 && px + k < S && py + j >= 0 && py + j < S && h > hgt[i]) put(i, h, c | SOFT, who); }
  };
  for (let h = 0; h < s.h; h += 0.2) dot(s.x, s.y, s.b + h, Math.floor(h * 2) & 1 ? 0xa88763 : 0x86684a, 2);
  for (let k = 0; k < 11; k++) {
    const a = k * 0.571 + hash(s.seed) * 6, dx = Math.cos(a), dy = Math.sin(a), sun = dx * SUN[0] + dy * SUN[1];
    for (let t = 0; t <= 1; t += 0.05) {
      const z = s.b + s.h + 0.75 * t - 1.9 * t * t, c = t > 0.85 || sun < -0.3 ? 0x2b6c1f : sun > 0.3 ? 0x8cc746 : 0x55a032;
      dot(s.x + dx * s.r * t, s.y + dy * s.r * t, z, c, t < 0.75 ? 2 : 1);
      if (t > 0.25 && t < 0.9) { dot(s.x + dx * s.r * t - dy * 0.3, s.y + dy * s.r * t + dx * 0.3, z - 0.15, 0x357f22, 1); dot(s.x + dx * s.r * t + dy * 0.3, s.y + dy * s.r * t - dx * 0.3, z - 0.15, 0x24611f, 1); }
    }
  }
}

// ---- ground --------------------------------------------------------------------------------------------
/** The open sea: a pattern that repeats from tile to tile. (sx, sy) are map pixels. */
function deepColor(sx: number, sy: number): number {
  const wave = (n: number, m: number, seed: number) => {   // noise that wraps round a tile
    const u = ((sx & (TILE - 1)) / TILE) * n, v = ((sy & (TILE - 1)) / TILE) * m, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), k = (di: number, dj: number) => hash((i + di) % n, (j + dj) % m, seed);
    return (k(0, 0) * (1 - p) + k(1, 0) * p) * (1 - q) + (k(0, 1) * (1 - p) + k(1, 1) * p) * q;
  };
  const c = wave(3, 7, 121) * 0.65 + wave(8, 17, 122) * 0.35 > 0.6 ? 0x155a86 : 0x145682, cell = hash(Math.floor((sx & (TILE - 1)) / 10.24), Math.floor((sy & (TILE - 1)) / 2.56), 76);
  return cell < 0.035 ? mul(c, 1.3, 1.17, 1.12) : cell > 0.94 ? mul(c, 0.86, 0.92, 0.94) : c;
}
const DEEP = 720;   // metres from the coast where nothing but that is left
function seaColor(x: number, y: number, d: number, sx: number, sy: number): number {
  let c = openSea(x, y, d, sx, sy);
  for (const f of plumes) c = plume(f, x, y, c);
  return c;
}
/** Where a waterfall lands: white water, a fan of streaks round it, and lace that drifts out over water full of air (src/falls.ts has the same, moving). */
function plume(f: Fall, x: number, y: number, c: number): number {
  const [ux, uy] = f.drift ?? [f.dx, f.dy], wide = f.wash ?? f.w, px = x - f.x - f.dx * f.out, py = y - f.y - f.dy * f.out, a = px * ux + py * uy, b = py * ux - px * uy, far = wide * 6.5 + 10, on = Math.max(0, a), span = wide * 0.75 + 2 + on * 0.2;
  if (a < -wide * 1.6 - 4 || a > far || Math.abs(b) > span * 1.7 + wide) return c;
  const boil = Math.min(wide, 4 + (wide - 4) * 0.8), r = Math.hypot(px, py), left = 1 - on / far, side = (b / span) ** 2;
  const air = left * 0.9 - side * 0.55 - smooth(0, wide * 1.4, -a) + (fbm(x / 9, y / 9, 107) - 0.5) * 0.7;
  if (air > 0.08) c = mix(c, air > 0.55 ? 0x9fdedb : air > 0.32 ? 0x6fcbd0 : 0x46b0c2, air > 0.55 ? 0.6 : 0.5);
  const wx = a + (noise(x / 8, y / 8, 111) - 0.5) * 10, wy = b + (noise(x / 8, y / 8, 112) - 0.5) * 8, one = 1 - Math.abs(2 * noise(wx / 7, wy / 2.4, 113) - 1), two = 1 - Math.abs(2 * noise(wx / 3, wy / 1.1, 114) - 1), lace = one * 0.5 + two * 0.32 + noise(wx / 0.9, wy / 0.5, 118) * 0.26, need = 1 - 0.42 * left ** 1.6 + side * 0.3 + smooth(0, wide, -a) * 0.6;
  if (lace > need) c = lace > need + 0.12 ? 0xffffff : 0xd8f1f0;
  const fan = 1 - (r - boil * 0.6) / (boil * 1.6), ray = noise(Math.atan2(b, a) * wide * 1.9 + 200, r / 6, 115);
  if (fan > 0 && ray > 0.95 - fan * 0.6) c = ray > 1.05 - fan * 0.6 ? 0xffffff : 0xd8f1f0;
  const core = 1.25 - r / boil + (fbm(x / 2.6, y / 2.6, 116) - 0.5) * 0.9;
  return core > 0.5 ? 0xffffff : core > 0.3 ? 0xe3f6f4 : c;
}
function openSea(x: number, y: number, d: number, sx: number, sy: number): number {
  if (d > 540 && hash(sx >> 3, sy >> 1, 123) < smooth(540, DEEP, d)) return deepColor(sx, sy);
  const q = d + (fbm(x / 17, y / 17, 70) - 0.5) * 34 * clamp(d / 14, 0.12, 1) + (hash(Math.floor(x * 3), Math.floor(y * 3), 71) - 0.5) * 2.4;
  if (x > 18250 && x < 18640 && y > 6560 && y < 6800) {   // the Aksu's green water spreading into the sea between its breakwaters
    const out = (x - 18412) * 0.375 - (y - 6745) * 0.927, side = Math.abs((x - 18412) * 0.927 + (y - 6745) * 0.375) / 66, t = out / 105 + side * side * 0.5 + (fbm(x / 9, y / 9, 126) - 0.5) * 0.9;
    if (t < 0.42) return 0x3490b3; if (t < 0.6) return 0x4fa39a; if (t < 0.74) return 0x46a5a8;
  }
  if (d < 1.3 + noise(x / 2.2, y / 2.2, 72) * 1.7) return noise(x / 1.3, y / 1.3, 73) > 0.36 ? 0xeaf6f1 : 0x9fdcd8;
  const flat = beachy(x, y);   // the sea bed falls away slowly off the beach, and the swell breaks on it in lines
  if (flat > 0.5 && d < 26) { const crest = (d + noise(x / 26, y / 26, 78) * 13 + noise(x / 5, y / 5, 79) * 1.6) % 9; if (crest < 0.5 + (1 - d / 26) * 0.7 && noise(x / 12, y / 12, 85) > 0.3 + d / 60) return d < 13 ? 0xf2faf6 : 0xb9e6e2; }
  const e = q * (1 - 0.38 * flat * (1 - clamp((d - 30) / 90, 0, 1)));
  let c = e < 5 ? 0x6fd0c8 : e < 13 ? 0x47bcc4 : e < 28 ? 0x2fa3bd : e < 58 ? 0x238bb0 : e < 110 ? 0x1d78a4 : e < 230 ? 0x1a6c9a : e < 480 ? 0x17618e : 0x145682;
  if (flat < 0.5 && d > 4 && d < 34 && fbm(x / 8, y / 8, 74) > 0.68) c = mul(c, 0.84, 0.91, 0.92);   // rocks under the water
  else if (d > 60 && fbm(x / 60, y / 26, 77) > 0.6 + smooth(420, 700, d) * 0.4) c = mul(c, 1.07, 1.05, 1.04);
  const wx = x + noise(x / 9, y / 9, 75) * 5, cell = hash(Math.floor(wx / 1.7), Math.floor(y / 0.42), 76);
  if (cell < 0.035) return mul(c, 1.3, 1.17, 1.12);
  if (cell > 0.94) return mul(c, 0.86, 0.92, 0.94);
  return c;
}
function rockColor(x: number, y: number, h: number, gx: number): number {
  const w = noise(x / 2.6, h / 7, 80) * 0.55 + noise(x / 0.9, h / 2.2, 81) * 0.3 + noise(x / 6, y / 6, 82) * 0.35;
  const wet = damp(x, y);
  if (h > 1.5 && fbm(x / 5, h / 4 + y / 9, 83) > (wet === undefined ? 0.6 : 0.78 - wet * 0.36)) return hash(Math.floor(x * 3), Math.floor(h * 3), 84) < 0.45 ? 0x4e8f34 : 0x2f6d2a;
  let c = w > 0.78 ? 0xe9d3ae : w > 0.62 ? 0xd3b78f : w > 0.48 ? 0xb8997a : w > 0.36 ? 0x96795f : 0x6b5a52;
  const rust = rusty(x, y);
  if (rust) c = mix(c, w > 0.6 ? 0xe0a066 : 0xb8683a, rust * smooth(0.35, 0.62, noise(x / 9, h / 5 + y / 14, 85)) * 0.75);
  if (wet !== undefined && noise(x / 2.4, h / 3.2, 87) > 0.8) c = mul(c, 0.62, 0.6, 0.62);   // hollows in the tufa
  if (h < 1.4) c = mul(c, 0.66, 0.7, 0.72);
  return gx < -0.5 ? mul(c, 1.08) : gx > 0.7 ? mul(c, 0.74, 0.78, 0.88) : c;
}
const WET = new Set<number>([C.RIVER, C.POND, C.WEED, C.SPRING]), AFLOAT = new Uint8Array(256);   // AFLOAT: what lies in water, or over it on a bridge, is no bank
for (const c of [...WET, C.REEDS, C.SEA, C.ASPHALT, C.LINE, C.AMBER, C.SIDEWALK, C.CYCLE, C.WOOD, C.DECK, C.KORDON, C.BRICKS]) AFLOAT[c] = 1;
/** Rivers and ponds: blue, paler over the shallows, streaked along the current where there is one. (cx, cy) is the spot's cell of the plan. */
function waterColor(k: number, x: number, y: number, cx: number, cy: number, runs: boolean): number {
  let deep = 3;
  for (const [n, r] of [[0, 3], [1, 8], [2, 16]]) { if ([[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]].some(([i, j]) => !AFLOAT[grids.cls[clamp(cy + Math.round(j), 0, GH - 1) * GW + clamp(cx + Math.round(i), 0, GW - 1)]])) { deep = n; break; } }
  let c = deep === 0 ? 0x86cdd4 : deep === 1 ? 0x5cb5c8 : deep === 2 ? 0x429fbe : fbm(x / 30, y / 22, 105) > 0.55 ? 0x2c82ab : 0x348eb5;
  const silt = k === C.SPRING ? 0 : smooth(3300, 2700, Math.hypot(x - 10400, y - 14160)); if (silt) c = mix(c, deep === 0 ? 0x9cc4a6 : deep === 1 ? 0x6fa98e : deep === 2 ? 0x4f9179 : fbm(x / 30, y / 22, 105) > 0.55 ? 0x377a66 : 0x3f856f, silt);   // green in the plain of Aksu
  if (k === C.SPRING) c = [0xa3e3d8, 0x74d0c8, 0x4bb9b8, 0x35a5ab][deep];   // turquoise where the karst gives it back
  if (k === C.WEED) { const w = noise(x / 2.2, y / 1.8, 113) * 0.6 + noise(x / 0.8, y / 0.7, 114) * 0.4; if (w > 0.7) c = mix(c, 0x6fa88f, 0.75); else if (w > 0.48) c = mix(c, 0x3b8a8f, 0.6); }
  if (runs) { if (flow.white > 0.05) { const f = noise((flow.side + 500) / 0.42, flow.down / 1.7, 116) * 0.6 + noise((flow.side + 500) / 1.2, flow.down / 3.2, 117) * 0.4, k = f + flow.white * 0.34; if (k > 0.96) return 0xffffff; if (k > 0.84) return mix(c, 0xe2f4f6, 0.8); if (k > 0.74) return mix(c, 0xb9e2ea, 0.5); }
    const w = noise((flow.side + 500) / 0.62, flow.down / 4.2, 108) * 0.62 + noise((flow.side + 500) / 2.3, flow.down / 11, 109) * 0.38; return w > 0.76 ? mix(c, 0xd9f4f8, 0.32 * flow.force) : w > 0.62 ? mix(c, mul(c, 1.14, 1.07, 1.05), flow.force) : w < 0.3 ? mix(c, mul(c, 0.88, 0.94, 0.96), flow.force) : c; }
  return hash(Math.floor(x * 1.2), Math.floor(y * 2.4), 104) < 0.05 ? mul(c, 1.35, 1.16, 1.1) : c;
}
function groundColor(k: number, x: number, y: number, h: number): number {
  const grain = hash(Math.floor(x * 3), Math.floor(y * 3), 90);
  switch (k) {
    case C.ASPHALT: return noise(x / 6, y / 6, 91) > 0.66 ? 0x84898d : grain < 0.05 ? 0x7f8488 : 0x8b9095;
    case C.SETTS: { const r = Math.floor(y / 0.42), j = x / 0.72 + (r & 1) * 0.5; return y / 0.42 - r < 0.2 || j - Math.floor(j) < 0.1 ? 0x74797f : hash(Math.floor(j), r, 93) < 0.25 ? 0x9298a0 : 0x858b93; }
    case C.PARKING: return grain < 0.06 ? 0x8d8f91 : 0x999b9c;
    case C.LINE: return 0xf4f3ee;
    case C.AMBER: return 0xf0b040;
    case C.UMBER: return Math.abs(x % 2.4) < 0.17 || Math.abs(y % 1.2) < 0.17 ? 0x94785c : grain < 0.08 ? 0xa3866a : 0xae9073;
    case C.SIDEWALK: return Math.abs(x % 1.5) < 0.17 || Math.abs(y % 1.5) < 0.17 ? 0xd4bf9f : grain < 0.08 ? 0xdcc7a8 : 0xe6d2b3;
    case C.PAVE: return (Math.floor(x / 1.2) + Math.floor(y / 1.2)) & 1 ? 0xd9c9b2 : grain < 0.1 ? 0xc9b8a2 : 0xe0d1bb;
    case C.QUAY: return Math.abs(y % 1.8) < 0.17 || Math.abs((x + (Math.floor(y / 1.8) & 1)) % 2.4) < 0.17 ? 0xc3b294 : grain < 0.07 ? 0xcfbf9f : 0xddcdaf;
    case C.COBBLE: { const r = Math.floor(y / 0.5); return hash(Math.floor(x / 0.6 + (r & 1) * 0.5), r, 92) < 0.22 ? 0xa39788 : (y / 0.5 - r) < 0.3 ? 0xab9f90 : 0xbcb0a0; }
    case C.COURT: case C.FLAGS: { const r = Math.floor(y / 0.9), w = fbm(x / 5, y / 5, 93); return Math.abs(y % 0.9) < 0.17 || Math.abs((x + (r & 1) * 0.6) % 1.3) < 0.17 ? 0xc4b194 : hash(Math.floor((x + (r & 1) * 0.6) / 1.3), r, 93) < 0.14 ? 0xc9b9a0 : w > 0.62 ? 0xcfbd9f : 0xdccbb0; }
    case C.PLOT: case C.CONCRETE: { const g = fbm(x / 6, y / 6, 94); return Math.abs(x % 3.2) < 0.17 || Math.abs(y % 3.2) < 0.17 ? 0xb3aba1 : grain < 0.04 ? 0xaaa198 : g > 0.62 ? 0xb8aea3 : g < 0.36 ? 0xd2c9bc : 0xc6bcb0; }
    case C.BRICKS: { const r = Math.floor(y / 0.7); return Math.abs(y % 0.7) < 0.17 || Math.abs((x + (r & 1) * 0.7) % 1.4) < 0.17 ? 0xa9766a : grain < 0.12 ? 0xb07d70 : 0xbd897b; }
    case C.TERRACE: return Math.abs(x % 0.8) < 0.17 || Math.abs(y % 0.8) < 0.17 ? 0xbd9078 : grain < 0.1 ? 0xc2967e : 0xcaa088;
    case C.FENCE: return 0xf1e6d0;
    case C.MARBLE: { const a = x * 0.86 - y * 0.51, b = x * 0.51 + y * 0.86; return Math.abs(a % 7) < 0.8 || Math.abs(b % 7) < 0.8 ? 0x8d8a88 : Math.abs(a % 1.4) < 0.17 || Math.abs(b % 1.4) < 0.17 ? 0xd3c2a8 : grain < 0.06 ? 0xd9c9b0 : 0xe9dac2; }
    case C.GRANITE: { const a = x * 0.8 - y * 0.6, b = x * 0.6 + y * 0.8; return Math.abs(b % 6.5) < 0.5 ? 0x8f8b88 : Math.abs(a % 1.1) < 0.17 || Math.abs(b % 0.8) < 0.17 ? 0xb3aca4 : hash(Math.floor(a / 1.1), Math.floor(b / 0.8), 98) < 0.2 ? 0xbdb6ad : 0xcac3ba; }
    case C.GRAVES: { const g = fbm(x / 7, y / 7, 99); return g > 0.6 ? (grain < 0.3 ? 0xb79a68 : 0xc7ab78) : g < 0.38 ? 0x4f7f38 : grain < 0.25 ? 0x6b8f42 : 0x7c9c4c; }
    case C.CROPS: {   // field by field: something green in rows, ploughed earth, stubble
      const f = hash(Math.floor((x * 0.94 + y * 0.34) / 74), Math.floor((y * 0.94 - x * 0.34) / 58), 140);
      if (f > 0.42) { const q = Math.abs((x * 0.94 + y * 0.34) % 1.2) < 0.5; return f > 0.76 ? (q ? 0xcdb679 : grain < 0.2 ? 0xb39c60 : 0xd9c48a) : q ? 0x9a7852 : grain < 0.2 ? 0xa5825a : 0xb8946b; }
      const r = Math.abs((x * 0.94 + y * 0.34) % 1.6); return r < 0.75 ? (grain < 0.3 ? 0x6da23c : 0x558a30) : grain < 0.2 ? 0x94724e : 0xa5825a; }
    case C.BEDS: return Math.abs((x * 0.7 + y * 0.7) % 0.9) < 0.4 ? (grain < 0.35 ? 0x7dba3a : 0x4a8a2c) : 0x8a6a48;
    case C.RESORT: case C.LAWN: { const g = fbm(x / 8, y / 8, 106); return g > 0.66 ? (grain < 0.3 ? 0xa2ad4c : 0xafb858) : g < 0.38 ? (grain < 0.3 ? 0x5b9636 : 0x679d3a) : grain < 0.2 ? 0x71a53d : 0x83b549; }
    case C.GARDEN: case C.GRASS: case C.WOODS: { const g = fbm(x / 6, y / 6, 95); return g > 0.64 ? (grain < 0.3 ? 0xc9a56c : 0xd8b67c) : g > 0.57 ? (grain < 0.4 ? 0xb3ab55 : 0xa2ad4c) : g < 0.38 ? (grain < 0.3 ? 0x4a8430 : 0x5b9636) : grain < 0.2 ? 0x679d3a : 0x7aab42; }
    case C.PATH: return grain < 0.1 ? 0xdcc096 : 0xead1a8;
    case C.FIELD: { const g = fbm(x / 9, y / 9, 103); return g > 0.6 ? (grain < 0.2 ? 0xc3a16c : 0xd2b27c) : g > 0.5 ? (grain < 0.35 ? 0xb3a45a : 0xbdb068) : g < 0.36 ? (grain < 0.25 ? 0x6c9a3e : 0x82a948) : grain < 0.2 ? 0x97a04c : 0xa6ad58; }
    case C.SQUARE: { const a = x * 0.87 + y * 0.5, b = -x * 0.5 + y * 0.87; return Math.abs(a % 6) < 0.3 || Math.abs(b % 6) < 0.3 ? 0xd3d6d2 : Math.abs(a % 1.5) < 0.17 || Math.abs(b % 1.5) < 0.17 ? 0x9ca5a2 : grain < 0.08 ? 0xa3aca9 : 0xaeb7b3; }
    case C.SLABS: { const a = x * 0.77 + y * 0.63, b = -x * 0.63 + y * 0.77, r = Math.floor(a / 5.4); return Math.abs(a % 5.4) < 1.1 && Math.abs((b + r * 5) % 13) > 1.3 ? (grain < 0.08 ? 0xc9bfae : 0xd6ccba) : Math.abs(a % 1.35) < 0.17 || Math.abs(b % 1.8) < 0.17 ? 0x8e9c9a : grain < 0.08 ? 0x97a5a3 : 0xa2b0ad; }
    case C.OLBIA: {   // long slabs, here and there a pale, a dark or a brown one
      const a = x * 0.915 - y * 0.404, b = x * 0.404 + y * 0.915, i = Math.floor(a / 1.25), j = Math.floor((b + i * 1.7) / 3.4), v = hash(i, j, 900);
      return a - i * 1.25 < 0.17 || b + i * 1.7 - j * 3.4 < 0.17 ? 0x8d9a98 : v < 0.09 ? 0xc3cbc4 : v < 0.18 ? 0x808d90 : v < 0.24 ? 0x9b918c : v < 0.6 ? 0x9daba8 : 0xa6b3af;
    }
    case C.RUSSET: { const b = x * 0.52 + y * 0.857; return b - Math.floor(b / 0.7) * 0.7 < 0.17 ? 0x7c5a50 : hash(Math.floor(b / 0.7), Math.floor(x / 3), 901) < 0.3 ? 0x936e62 : 0x9d776a; }
    case C.BOARDS: { const b = x * 0.8 + y * 0.6; return b - Math.floor(b / 0.7) * 0.7 < 0.17 ? 0x96857a : grain < 0.1 ? 0xada093 : 0xb9aa9c; }
    case C.OCHRE: return grain < 0.12 ? 0xcdb264 : noise(x / 3, y / 3, 902) > 0.68 ? 0xd9c48c : 0xe0c470;
    case C.BARK: return grain < 0.2 ? 0x74504a : noise(x / 2.4, y / 2.4, 903) > 0.7 ? 0x8f6a62 : 0x835d55;
    case C.ROSE: return grain < 0.1 ? 0xb8665f : 0xc4736a;
    case C.BASALT: {   // dark slabs, a pale one let in here and there
      const a = x * 0.978 - y * 0.209, b = x * 0.209 + y * 0.978, j = Math.floor(b / 1.55), i = Math.floor((a + (j & 1) * 1.7) / 3.4), u = a + (j & 1) * 1.7 - i * 3.4 - hash(i, j, 960) * 1.5, v = b - j * 1.55;
      return u > 0.2 && u < 1.7 && v > 0.4 && v < 1.05 ? 0xdcd8cc : v < 0.17 || (u + 9) % 1.7 < 0.17 ? 0x777d84 : hash(i * 2 + (u > 1 ? 1 : 0), j, 961) < 0.2 ? 0x82888f : 0x8b9198;
    }
    case C.STRIPES: {   // Güllük's new pavements: bands of pale and of dark stone across them, slabs of a second tone let in
      const a = x * -0.83 + y * 0.557, b = x * 0.557 + y * 0.83, i = Math.floor(a / 1.25), v = hash(i, Math.floor(b / 2.6), 962);
      return b - Math.floor(b / 2.6) * 2.6 < 0.17 ? 0x9a9c9b : i & 1 ? (v < 0.16 ? 0xb1b2ae : 0xbfc0bb) : v < 0.2 ? 0x96999a : 0x8a8e90;
    }
    case C.ANDESITE: {   // Atatürk Caddesi's: squares of dark stone framed in pale
      const t = y > 150 ? [0.862, -0.507] : [0.148, -0.989], a = x * t[0] + y * t[1], b = -x * t[1] + y * t[0], i = Math.floor(a / 2.5), j = Math.floor(b / 2.5);
      return a - i * 2.5 < 0.5 || b - j * 2.5 < 0.5 ? 0xb3b4b1 : hash(i, j, 963) < 0.25 ? 0x7f8488 : grain < 0.1 ? 0x70757a : 0x777c81;
    }
    case C.DUNE: { const g = fbm(x / 9, y / 9, 133), t = noise(x / 1.7, y / 1.7, 134); return t > 0.82 && g < 0.6 ? (grain < 0.4 ? 0x9a9a4e : 0xaaa65a) : g > 0.62 ? (grain < 0.15 ? 0xd3b98c : 0xdfc698) : g < 0.38 ? (grain < 0.25 ? 0xb39a6c : 0xc0a678) : grain < 0.12 ? 0xc0a87a : 0xcdb385; }
    case C.ORCHARD: { const g = fbm(x / 6, y / 6, 135); return g > 0.58 ? (grain < 0.3 ? 0xa5825a : 0xb8946b) : grain < 0.3 ? 0x86924a : 0x979f55; }
    case C.RUBBLE: {   // tipped blocks of pale stone: the nearest of scattered points owns the spot
      const u = x / 1.7, v = y / 1.5, i = Math.floor(u), j = Math.floor(v);
      let d = 9, d2 = 9, k = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = Math.hypot(i + a + hash(i + a, j + b, 136) - u, j + b + hash(i + a, j + b, 137) - v); if (q < d) { d2 = d; d = q; k = hash(i + a, j + b, 139); } else if (q < d2) d2 = q; }
      return d2 - d < 0.11 ? 0x8a8478 : k < 0.2 ? 0xb5ad9e : k < 0.6 ? 0xcfc8b8 : k < 0.88 ? 0xddd7ca : 0xa59d8e;
    }
    case C.PAVERS: { const r = Math.floor(y / 0.6); return Math.abs(y % 0.6) < 0.17 || Math.abs((x + (r & 1) * 0.6) % 1.2) < 0.17 ? 0x999b99 : grain < 0.1 ? 0xa9aba8 : 0xb1b3b0; }
    case C.FAIR: {   // grey setts with diamonds of red brick let in
      const a = x * 0.755 + y * 0.656, b = x * 0.656 - y * 0.755, i = Math.floor(a / 5.6), u = Math.abs(a - (i + 0.5) * 5.6), v = Math.abs(b - (Math.floor(b / 5.6) + 0.5) * 5.6), r = Math.floor(b / 0.6);
      return u + v < 0.95 ? (grain < 0.2 ? 0xa8736a : 0xb98278) : b - r * 0.6 < 0.17 ? 0xa39e97 : hash(Math.floor(a / 1.2 + (r & 1) * 0.5), r, 1220) < 0.16 ? 0xa9a49d : noise(x / 7, y / 7, 1221) > 0.68 ? 0xb0aba4 : 0xb8b3ab;
    }
    case C.EARTH: { const g = fbm(x / 15, y / 15, 1222), t = noise(x / 2.4, y / 2, 1223); return grain < 0.05 ? 0xa8977a : g > 0.66 ? (grain < 0.3 ? 0xbfa983 : 0xc7b38d) : g < 0.34 ? 0xd8cbb0 : t > 0.8 ? 0xc2ad88 : grain < 0.2 ? 0xcab896 : 0xd0c1a2; }
    case C.PLAZA: return Math.abs(x % 1.5) < 0.17 || Math.abs(y % 1.5) < 0.17 ? 0xcbc4b6 : grain < 0.08 ? 0xd6d0c3 : 0xe2ddd1;
    case C.KORDON: return grain < 0.07 ? 0xd3c3ab : noise(x / 5, y / 5, 96) > 0.66 ? 0xdccdb6 : 0xe3d5bf;
    case C.CYCLE: return grain < 0.06 ? 0x2a86c8 : 0x3095da;
    case C.TARTAN: return grain < 0.12 ? 0x4c5157 : 0x575c63;
    case C.SLATE: return Math.abs(x % 1.8) < 0.17 || Math.abs(y % 1.8) < 0.17 ? 0x93a39f : grain < 0.08 ? 0xa2b1ac : 0xacbab5;
    case C.DECK: return Math.abs((x * 0.4 + y * 0.92) % 0.8) < 0.18 ? 0x6b625a : 0x857b70;
    case C.RUBBER: return grain < 0.15 ? 0x4a4b54 : 0x54555f;
    case C.AZURE: return grain < 0.08 ? 0x7fb9dc : 0x8fc6e6;
    case C.COBALT: return grain < 0.08 ? 0x466ab8 : 0x5075c4;
    case C.HARD: return grain < 0.08 ? 0x4f8a68 : 0x5a9874;
    case C.ACRYLIC: return grain < 0.08 ? 0x6f74a0 : 0x7b80ad;
    case C.CLAY: return grain < 0.1 ? 0xab6549 : 0xb97153;
    case C.REEDS: { const g = noise(x / 1.6, y / 1.2, 142), dry = fbm(x / 34, y / 34, 143); if (dry > 0.56) return g > 0.66 ? 0xa09a58 : g > 0.4 ? 0x878a48 : 0x6b7a42; if (dry < 0.36) return g > 0.7 ? 0x64803c : grain < 0.3 ? 0x2f5a42 : 0x3c6640; return g > 0.66 ? 0x7f9446 : g > 0.4 ? 0x64803c : grain < 0.3 ? 0x3f6a4a : 0x4f7440; }
    case C.GROVE: { const g = fbm(x / 8, y / 8, 141); return grain < 0.08 ? 0x9c8258 : g > 0.62 ? 0xc4ab7e : g < 0.4 ? (grain < 0.4 ? 0x9a9450 : 0xa89a60) : 0xb49a6c; }
    case C.YARD: { const g = fbm(x / 14, y / 14, 140); return Math.abs(x % 7.5) < 0.12 || Math.abs(y % 7.5) < 0.12 ? 0xb0a99d : grain < 0.05 ? 0xb3aca1 : g > 0.62 ? 0xb9b2a7 : g < 0.36 ? 0xd3cbbe : 0xc7c0b4; }
    case C.SOWN: case C.TILLED: case C.FALLOW: {   // the plain round Expo: rows of maize and cotton, brown furrows, pale ones baked dry
      const a = x * 0.42 - y * 0.907, b = x * 0.907 + y * 0.42, row = a / 1.5 - Math.floor(a / 1.5), g = fbm(x / 26, y / 26, 2511), w = noise(b / 7, a / 1.5, 2512);
      if (k === C.SOWN) return row < 0.34 ? (g > 0.55 ? 0x47752f : 0x3f6d2e) : grain < 0.16 ? 0x7cab45 : w > 0.7 ? 0x6fa03f : g > 0.55 ? 0x64983b : 0x588c37;
      if (k === C.TILLED) return row < 0.3 ? (g > 0.55 ? 0x85644a : 0x7c5c44) : grain < 0.08 ? 0xa88464 : g > 0.55 ? 0x9b7858 : 0x91704f;
      return row < 0.2 ? (g > 0.55 ? 0xc3a67e : 0xb99c76) : grain < 0.07 ? 0xb7a06e : w > 0.78 ? 0xdcc29a : g > 0.55 ? 0xd3b78e : 0xcaae86;
    }
    case C.SOIL: { const g = fbm(x / 5, y / 5, 100); return grain < 0.08 ? 0x9a7a58 : g > 0.6 ? 0xc9a67c : g < 0.38 ? 0xa3825f : 0xb8946b; }
    case C.SAND: { const g = fbm(x / 12, y / 5, 138); return grain < 0.12 ? 0xd3bb8c : g > 0.62 ? 0xeed9b2 : g < 0.36 ? 0xdcc69a : 0xe6d0a6; }
    // the airport's paving lies square to its runways: slabs of concrete, some of them newer or stained
    case C.APRON: case C.SHOULDER: { const a = x * -0.4026 + y * 0.9154, b = x * 0.9154 + y * 0.4026; if (k === C.SHOULDER) return grain < 0.07 ? 0xaea594 : fbm(a / 30, b / 8, 765) > 0.58 ? 0xb4ab9a : 0xbcb3a2; const i = Math.floor(a / 7.5), j = Math.floor(b / 7.5), v = hash(i, j, 766); return a - i * 7.5 < 0.17 || b - j * 7.5 < 0.17 ? 0xb7ae9d : grain < 0.03 ? 0xc0b7a5 : v < 0.045 ? 0xc3baa9 : v > 0.965 ? 0xdad2c2 : noise(a / 40, b / 5, 767) > 0.8 ? 0xc6bdac : fbm(x / 34, y / 34, 760) > 0.6 ? 0xccc3b2 : 0xd1c9b8; }
    case C.TARMAC: return grain < 0.05 ? 0x7d8286 : noise(x / 9, y / 9, 768) > 0.68 ? 0x82878b : 0x888d91;
    case C.SIGNAL: return 0xc8473c;
    case C.LOOSE: { const g = fbm(x / 17, y / 17, 772), t = noise((x + y * 0.4) / 2.2, (y - x * 0.4) / 40, 773); return grain < 0.03 ? 0xa8977a : g > 0.7 ? (grain < 0.3 ? 0xbfad8b : 0xc6b594) : g < 0.32 ? 0xd6c8ac : t > 0.8 ? 0xc3b291 : grain < 0.2 ? 0xc8b897 : 0xcfc0a1; }   // bare earth, driven over
    case C.GREEN: return grain < 0.2 ? 0x9cc65e : 0xa6d068;
    case C.MOWN: { const g = fbm(x / 9, y / 9, 769); return g > 0.66 ? 0x8fb552 : (Math.floor((x * 0.9154 + y * 0.4026) / 2.4) & 1) === 0 ? (grain < 0.2 ? 0x63983a : 0x6fa542) : grain < 0.2 ? 0x74a944 : 0x7eb34c; }
    case C.RUNWAY: { const a = x * -0.4026 + y * 0.9154, b = x * 0.9154 + y * 0.4026; return grain < 0.06 ? 0xa39f95 : noise(a / 60, b / 2.2, 761) > 0.7 ? 0xa8a49a : fbm(a / 40, b / 12, 770) > 0.58 ? 0xaca89d : 0xb3aea3; }
    case C.RUT: { const a = x * -0.4026 + y * 0.9154, b = x * 0.9154 + y * 0.4026, w = noise(a / 26, b / 0.8, 762); return w > 0.6 ? 0x55555a : w > 0.36 ? (grain < 0.2 ? 0x66666a : 0x707073) : 0x8b8882; }
    case C.AIRFIELD: { const g = fbm(x / 22, y / 22, 763), f = noise(x / 1.7, y / 1.5, 764), m = noise((x * 0.9154 + y * 0.4026) / 5, (x * -0.4026 + y * 0.9154) / 90, 771); return f > 0.88 ? 0x8d8a55 : f < 0.08 ? 0xc9b78e : g > 0.6 ? (grain < 0.2 ? 0xb09a71 : 0xb7a27a) : g < 0.42 ? (grain < 0.25 ? 0x97945a : m > 0.55 ? 0x9e9c60 : 0xa69c65) : m > 0.6 ? 0xa79a6c : grain < 0.15 ? 0xa08f68 : 0xac9b70; }
    case C.MAQUIS: { const g = fbm(x / 9, y / 9, 750), f = noise(x / 1.5, y / 1.3, 751); return f > 0.8 ? (grain < 0.4 ? 0xcfc8b6 : 0xbdb5a2) : f < 0.2 ? 0x6f7d4a : g > 0.62 ? (grain < 0.25 ? 0xb0a382 : 0xbcae8b) : g < 0.42 ? (grain < 0.3 ? 0x7d8a52 : 0x8b965c) : grain < 0.2 ? 0x989a6b : 0xa3a475; }
    case C.SCREE: { const g = fbm(x / 13, y / 13, 730), f = noise(x / 1.5, y / 1.4, 731); return f > 0.84 ? (grain < 0.4 ? 0xd9d2c4 : 0xc9c1b1) : f < 0.12 ? 0x958b79 : g > 0.62 ? (grain < 0.3 ? 0x9d9a68 : 0xaaa775) : g < 0.36 ? (grain < 0.2 ? 0x9f9583 : 0xaea492) : grain < 0.12 ? 0xb0a591 : 0xbdb29e; }
    case C.GRAVEL: { const g = fbm(x / 16, y / 16, 732), f = hash(Math.floor(x * 1.5), Math.floor(y * 2), 733); return f < 0.035 ? 0xb1a797 : f > 0.97 ? 0xece6da : g < 0.4 ? 0xcac1b0 : g > 0.62 ? 0xdad2c2 : 0xd3cab9; }
    case C.WATER: return hash(Math.floor(x * 1.4), Math.floor(y * 2.6), 96) < 0.13 ? 0xa6ecee : 0x4fc9dc;
    case C.RIM: return 0xf3ead8;
    case C.BALLAST: return Math.abs((x + y) % 1.1) < 0.2 ? 0xa59c92 : 0xb8aea3;
    case C.RAIL: return 0x4f555b;
    case C.KERB: return 0xc8453a;
    case C.STEPS: return h % 0.42 < 0.17 ? 0xb6a27f : 0xe6d4b2;
    case C.PITCH: return Math.floor(x / 4) & 1 ? 0x4f9a4a : 0x5aa852;
    case C.WOOD: return Math.abs((x * 0.3 + y) % 0.7) < 0.18 ? 0x9c7a56 : 0xc6a075;
    case C.ROCK: { const g = fbm(x / 7, y / 7, 97), f = noise(x / 1.6, y / 1.6, 112); return g > 0.62 ? (grain < 0.35 ? 0x6b8a3a : 0x7f9a48) : f > 0.78 ? 0xcfb892 : f < 0.2 ? 0xa48c6c : grain < 0.08 ? 0xa8906f : g < 0.42 ? 0xc4ab84 : 0xb99f7a; }
    default: return 0xff00ff;
  }
}
const iy0 = (y: number) => clamp(Math.round(y - GY), 0, TH - 1) * TW;
function land() {
  const { cls, ter, coastD, high } = grids;
  const bottom = Y0 - (oy + S) / PPM, step = 0.25;
  for (let px = 0; px < S; px++) {
    const x = (px + ox + 0.5) / PPM - X0, gx = clamp(x - GX, 0, TW - 1.001), ix = gx | 0, fx = gx - ix;
    const at = (y: number) => { const gy = clamp(y - GY, 0, TH - 1.001), iy = gy | 0, fy = gy - iy, i = iy * TW + ix; return (ter[i] * (1 - fx) + ter[i + 1] * fx) * (1 - fy) + (ter[i + TW] * (1 - fx) + ter[i + TW + 1] * fx) * fy; };
    let y = (bottom - high * CP) / SP, h = at(y), ps = (Y0 - y * SP - h * CP) * PPM - oy, row = S - 1;   // rows below this one are done
    while (row >= 0) {
      const y2 = y + step, h2 = at(y2), s2 = (Y0 - y2 * SP - h2 * CP) * PPM - oy;
      for (; row >= 0 && row + 0.5 >= s2; row--) {
        const t = ps === s2 ? 0 : clamp((ps - row - 0.5) / (ps - s2), 0, 1), wy = y + step * t, wh = h + (h2 - h) * t, i = row * S + px;
        const cx = Math.floor((x - GX) * G), cy = clamp(Math.floor((wy - GY) * G), 0, GH - 1), k = cls[cy * GW + clamp(cx, 0, GW - 1)];
        if (k === C.SEA && wh > 0.5) { put(i, wh, rockColor(x, wy, wh, ter[iy0(wy) + ix + 1] - ter[iy0(wy) + ix]) | FLAT, 0); continue; }
        if (k === C.SEA) { const gy = clamp(wy - GY, 0, TH - 1.001), iy = gy | 0, fy = gy - iy, j = iy * TW + ix, d = (coastD[j] * (1 - fx) + coastD[j + 1] * fx) * (1 - fy) + (coastD[j + TW] * (1 - fx) + coastD[j + TW + 1] * fx) * fy; put(i, 0, seaColor(x, wy, -d, px + ox, row + oy) | FLAT, 0); continue; }
        // a garden wall: its face hides the ground just behind it, then comes its top
        let wall = 0;
        if (k >= C.COURT && k !== C.RAIL) for (let q = 1; q <= 4; q++) if (cy >= q && cls[(cy - q) * GW + clamp(cx, 0, GW - 1)] === C.FENCE) { wall = q; break; }
        if (wall || k === C.FENCE) {
          put(i, wh + (wall ? wall * 0.25 : 0.05), (wall >= 3 ? 0xe9dcc2 : (cx + (cy >> 2)) % 9 === 0 ? 0xa8967c : 0xb7a588) | FLAT, 0);
          continue;
        }
        const rise = (h2 - h) / step, gj = iy0(wy) + ix, across = ter[gj + 1] - ter[gj];
        if (k === C.SHINGLE) {   // pebbles, wet by the water and combed into ridges along it
          const d = coastD[gj], g = hash(cx >> 1, cy >> 1, 101), ridge = (d + noise(x / 15, wy / 15, 102) * 6) % 11;
          put(i, wh, (d < 3 ? (g < 0.3 ? 0x9c9484 : 0xb3a992) : g < 0.1 ? 0xb5ac9b : g > 0.92 ? 0xfaf4e6 : ridge < 1 ? 0xcfc4ae : d < 9 ? 0xdcd1bb : 0xe8dec9) | FLAT, 0);
          continue;
        }
        const cliff = Math.hypot(rise, across);
        const pours = k === C.RIVER && cliff > 0.8 && x > -5000 && [-1.6, 1.6].every(o => WET.has(cls[clamp(Math.floor((wy + (rise / cliff) * o - GY) * G), 0, GH - 1) * GW + clamp(Math.floor((x + (across / cliff) * o - GX) * G), 0, GW - 1)]));   // over a step in its bed, not up a bank
        if (WET.has(k) && !pours) { const runs = downstream(grids.flow, x, wy); put(i, wh, waterColor(k, x, wy, clamp(cx, 0, GW - 1), cy, runs) | FLAT, 0); if (runs) running[i] = 1; continue; }
        if (k === C.PORTAL) { put(i, wh, (cliff > 0.6 ? 0x1c2128 : 0x33393f) | FLAT, 0); continue; }
        if (k === C.RETAIN) { put(i, wh, (cliff > 0.95 ? (wh % 1.2 < 0.17 ? 0xcfcac0 : across > 0.7 ? 0xc6c2ba : 0xe9e5dc) : groundColor(C.GRASS, x, wy, wh)) | FLAT, 0); continue; }
        if (pours) { put(i, wh, (noise(x / 0.5, wh / 5, 110) > 0.4 ? 0xf4fbfc : 0xb9dce6) | FLAT | OPEN, 0); continue; }
        const steep = cliff > (k === C.SCREE ? 1.25 : k === C.ASPHALT || k === C.SETTS || k === C.SIDEWALK || k === C.PATH ? 2.2 : 0.95) && k !== C.STEPS && k !== C.WOOD;
        put(i, k === C.WOOD ? Math.max(wh, 0.9) : k === C.ROCK && wh < 1 ? 1 : wh, (steep ? (k === C.SIDEWALK || k === C.ASPHALT || k === C.SETTS || k === C.CONCRETE || k === C.LINE || k === C.PAVE ? (across > 0.7 ? 0xb9b4aa : 0xd9d5cb) : rockColor(x, wy, wh, across)) : groundColor(k, x, wy, wh)) | FLAT, 0);
      }
      y = y2; h = h2; ps = s2;
      if (y > GY + SPAN_Y + 90) break;
    }
  }
}

// ---- light ---------------------------------------------------------------------------------------------
function shadowed(x: number, y: number, h: number, soft: number, reach: number): boolean {
  const { cast } = grids;
  for (let t = 0.45; ; t += t < 12 ? 0.25 : 0.4) {
    const z = h + t * SUN_RISE;
    if (z > reach) return false;
    const ix = ((x + SUN[0] * t - GX) * O) | 0, iy = ((y + SUN[1] * t - GY) * O) | 0;
    if (ix < 0 || iy < 0 || ix >= OW || iy >= OH) return false;
    if (cast[iy * OW + ix] > (z + soft) * CM) return true;
  }
}

/** How far into the mist a point is, in steps: 0 clear, 1 nothing left to see. */
function fog(x: number, y: number, past: number, px: number, py: number): number {
  const t = smooth(-150, 20, past + (fbm(x / 75, y / 75, 124) - 0.5) * 170);
  return Math.min(1, Math.floor(t * 7 + hash(px + ox, py + oy, 125) * 0.8) / 7);
}

/** How a height is written down (Drawn.high): in steps from so many metres below the sea. A step is what a wall climbs from one pixel to the next. */
export const STEP = 1 / (PPM * CP), LOWEST = -20;
/**
 * `stream`: for the viewer's running water (src/rivers.ts), two pictures one above the other, a pixel of theirs to two by two of the tile's.
 * `high`: for the plane's shadow (src/flight.ts), how high what a pixel shows stands, and in the lowest bit whether the sun reaches it.
 */
export interface Drawn { rgb: Uint8Array; high: Uint16Array; front: Uint8Array; night: Uint8Array; stream: Uint8Array | null; hasFront: boolean; hasLight: boolean }

/** `ids` numbers the shapes across the whole map, so that a thing is the same thing on every tile it reaches. */
export function drawTile(tx: number, ty: number, shapes: Shape[], ids: number[], g: Grids): Drawn | "~" | "." {
  grids = g; ox = tx * TILE - PAD; oy = ty * TILE - PAD;
  let sea = true, mist = true;
  for (let j = 0; j <= 16; j++) for (let i = 0; i <= 16; i++) {
    const x = (tx * TILE + i * 64) / PPM - X0, y = (Y0 - (ty * TILE + j * 64) / PPM) / SP, d = g.coastD[iy0(y) + clamp(Math.round(x - GX), 0, TW - 1)];
    if (d > -DEEP - 24) sea = false;
    for (let q = y; mist && q > y - (g.high * CP) / SP - 60; q -= 50) if (edgeAt(g.rim, x, q) < 175) mist = false;   // what stands at the line's near side can be this high, and a mountain shows far up the screen from its foot
  }
  if (mist) return "."; if (sea && !shapes.length) return "~";
  plumes = g.falls.filter(f => { if (f.wash === 0) return false; const x = (f.x + X0) * PPM - ox, y = (Y0 - f.y * SP) * PPM - oy, r = ((f.wash ?? f.w) * 9 + 40) * PPM; return x > -r && x < S + r && y > -r && y < S + r; });
  hgt.fill(-1e9); col.fill(0); id.fill(0); glow.fill(0); lamp.fill(0); running.fill(0);
  land();
  for (const [k, s] of shapes.entries()) {
    const who = ids[k] + 1;
    if (s.k === "prism") prism(s, who); else if (s.k === "lathe") lathe(s, who); else if (s.k === "tree") tree(s, who); else if (s.k === "palm") palm(s, who); else if (s.k === "fall") fall(s, who); else if (s.k === "limb") limb(s, who); else if (s.k === "flag") flag(s, who);
    else {
      const px = Math.floor((s.x + X0) * PPM - ox);
      for (let h = 0; h < s.h; h += 0.25) { const py = Math.floor((Y0 - s.y * SP - (s.b + h) * CP) * PPM) - oy, i = py * S + px; if (px >= 0 && px < S && py >= 0 && py < S && s.b + h > hgt[i]) put(i, s.b + h, h > s.h - 0.5 ? 0xfff6da : 0x4b5258, who, h > s.h - 0.5 ? 0xffe9b0 : 0); }
      const R = s.h > 15 ? 42 : s.h > 8 ? 26 : s.h > 5 ? 17 : 11.5,   // a floodlight reaches further, and the tall lamps of a boulevard
        cx = (s.x + X0) * PPM - ox, cy = (Y0 - s.y * SP - s.b * CP) * PPM - oy, rx = R * PPM, ry = rx * SP;
      for (let y = Math.max(0, Math.ceil(cy - ry - 12)); y <= Math.min(S - 1, cy + ry); y++) for (let x = Math.max(0, Math.ceil(cx - rx)); x <= Math.min(S - 1, cx + rx); x++) {
        const i = y * S + x, up = hgt[i] - s.b;
        if (up > s.h + 1 || up < -3) continue;
        const wy = (Y0 - (y + oy + 0.5) / PPM - hgt[i] * CP) / SP, d = Math.hypot((x - cx) / PPM, wy - s.y) / R;
        if (d < 1) lamp[i] = Math.min(0.85, lamp[i] + (1 - d) * (1 - d) * (s.h > 15 ? (up > 6 ? 0.25 : 0.62) : 0.9));
      }
    }
  }
  const rgb = new Uint8Array(TILE * TILE * 3), front = new Uint8Array(TILE * TILE * 4), night = new Uint8Array(TILE * TILE * 3), high = new Uint16Array(TILE * TILE);
  const half = TILE / 2, open = new Uint8Array(half * half), stream = running.includes(1) ? new Uint8Array(half * TILE * 3) : null;
  let hasFront = false, hasLight = false;
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const i = (y + PAD) * S + x + PAD, v = col[i], h = hgt[i], who = id[i];
    let c = v & 0xffffff;
    const wx = (x + ox + PAD + 0.5) / PPM - X0, wy = (Y0 - (y + oy + PAD + 0.5) / PPM - h * CP) / SP;
    const reach = g.tall[clamp(Math.floor((wy - GY) / TALL), 0, Math.ceil((TH - 1) / TALL) - 1) * Math.ceil((TW - 1) / TALL) + clamp(Math.floor((wx - GX) / TALL), 0, Math.ceil((TW - 1) / TALL) - 1)];
    // lines: a thing's edge darkens what lies behind it; a roof's front edge catches the light
    let edge = 1;
    for (const j of [i - 1, i + 1, i - S, i + S]) if (id[j] !== who && hgt[j] > h + 0.5) edge = v & SOFT ? 0.8 : 0.66;
    if (v & TOP && id[i + S] === who && col[i + S] & SIDE) edge *= 1.1;
    const albedo = c;
    if (edge !== 1) c = mul(c, edge, edge, Math.min(1.1, edge * 1.06));
    if (v & SELF) c = mul(c, 0.54, 0.61, 0.74);
    const shade = !(v & (SELF | OPEN)) && shadowed(wx, wy, h, v & SOFT ? 1.6 : v & SIDE ? 0.3 : 0.12, reach);
    if (shade) c = v & SOFT ? mix(mul(c, 0.42, 0.56, 0.74), 0x0a2442, 0.12) : mix(mul(c, 0.38, 0.48, 0.64), 0x0a2442, 0.2);
    const o = y * TILE + x, past = edgeAt(g.rim, wx, wy), far = h < -1e8 ? 1 : past < -230 ? 0 : fog(wx, wy, past, x >> 1, y >> 1);
    if (far > 0) { c = mix(c, MIST, far); if (far >= 1) { rgb[o * 3] = MIST >> 16; rgb[o * 3 + 1] = (MIST >> 8) & 255; rgb[o * 3 + 2] = MIST & 255; continue; } }
    rgb[o * 3] = c >> 16; rgb[o * 3 + 1] = (c >> 8) & 255; rgb[o * 3 + 2] = c & 255;
    if (stream && running[i] && !who && downstream(g.flow, wx, wy)) {   // only where all four pixels are water
      const q = (y >> 1) * half + (x >> 1);
      if (++open[q] === 4) {
        const down = Math.floor((((flow.down % 4096) + 4096) % 4096) * 16), side = Math.round((clamp(flow.side, -2000, 2000) + 2048) * 16);
        stream.set([down >> 8, down & 255, Math.round((shade ? 90 : 255) * (1 - far) * flow.force)], q * 3); stream.set([side >> 8, side & 255, flow.white > 0.06 ? 112 + clamp(Math.round(flow.white * 8), 1, 8) * 16 + clamp(Math.round((flow.speed - 0.3) * 10), 0, 15) : Math.round(flow.speed * 64)], (q + half * half) * 3);
      }
    }
    high[o] = (clamp(Math.round((h - LOWEST) / STEP), 0, 32767) << 1) | (v & SELF || shade || far > 0.5 ? 0 : 1);
    if (who && !(v & CARS)) { front[o * 4] = c >> 16; front[o * 4 + 1] = (c >> 8) & 255; front[o * 4 + 2] = c & 255; front[o * 4 + 3] = 255; hasFront = true; }
    if (lamp[i] || glow[i]) hasLight = true;
    const l = lamp[i] * (1 - far), k = 1 - far, pool = mul(albedo, l, l * 0.72, l * 0.36), e = glow[i] & NEON ? mul(glow[i], k) : mul(glow[i], 0.92 * k, 0.72 * k, 0.36 * k);
    night[o * 3] = Math.min(255, (pool >> 16) + (e >> 16)); night[o * 3 + 1] = Math.min(255, ((pool >> 8) & 255) + ((e >> 8) & 255)); night[o * 3 + 2] = Math.min(255, (pool & 255) + (e & 255));
  }
  return { rgb, high, front, night, stream: open.includes(4) ? stream : null, hasFront, hasLight };
}

export function drawDeep(): Uint8Array {
  const out = new Uint8Array(TILE * TILE * 3);
  for (let i = 0; i < TILE * TILE; i++) { const c = deepColor(i % TILE, Math.floor(i / TILE)); out[i * 3] = c >> 16; out[i * 3 + 1] = (c >> 8) & 255; out[i * 3 + 2] = c & 255; }
  return out;
}

/** A few shapes round the origin as a transparent sprite of `size` pixels, with their shadow on the ground. */
export function drawSprite(shapes: Shape[], size: number): Uint8Array {
  ox = Math.round(X0 * PPM - size / 2); oy = Math.round(Y0 * PPM - size / 2);
  hgt.fill(-1e9); col.fill(0); id.fill(0); glow.fill(0);
  shapes.forEach((s, k) => { if (s.k === "prism") prism(s, k + 1); else if (s.k === "lathe") lathe(s, k + 1); });
  const out = new Uint8Array(size * size * 4), f: Frame = { x0: ox / PPM - X0, y0: oy / PPM - Y0, res: PPM, w: size, h: size };
  for (const s of shapes) if (s.k === "prism") for (let t = 0; t < s.t; t += 0.12)   // the outline slid along the shadow, on a plan squashed like the ground
    fillPoly(f, s.pts.map(([x, y]): P => [x - (SUN[0] * t) / SUN_RISE, -(y - (SUN[1] * t) / SUN_RISE) * SP]), (iy, a, b) => { for (let ix = a; ix <= b; ix++) { const o = (iy * size + ix) * 4; out[o] = 16; out[o + 1] = 32; out[o + 2] = 62; out[o + 3] = 125; } });
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * S + x, v = col[i], o = (y * size + x) * 4;
    if (!id[i]) continue;
    let c = v & 0xffffff;
    for (const j of [i - 1, i + 1, i - S, i + S]) if (j >= 0 && id[j] !== id[i] && hgt[j] > hgt[i] + 0.3) c = mul(c, 0.7);
    if (v & SELF) c = mul(c, 0.6, 0.67, 0.8);
    out[o] = c >> 16; out[o + 1] = (c >> 8) & 255; out[o + 2] = c & 255; out[o + 3] = 255;
  }
  return out;
}

/** Is a point on the ground in the sun? (for the cars and trams that move over the drawing) */
export function sunlit(x: number, y: number, h: number, g: Grids): boolean { grids = g; return !shadowed(x, y, h + 0.6, 0.3, h + 60); }
