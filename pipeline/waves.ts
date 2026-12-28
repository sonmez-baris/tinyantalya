// What the moving waves need to know of the coast: how far every spot is from the shore, whether it is beach or rock, how open it lies to
// the sea and where something stands in the water; and the sea without the breakers drawn on it. Run after the tiles: npm run waves
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { COL0, COL1, COLS, G, GH, GW, GX, GY, PPM, ROW0, ROW1, ROWS, sectionOf, SECTIONS, SP, TH, TILE, TW, X0, Y0 } from "./geo.ts";
import { clamp, smooth } from "./grid.ts";
import { buildScene } from "./scene.ts";
import { beachy, C, jetty } from "./shapes.ts";

const OUT = "public/data", PARTS = "data/sections", AT_ONCE = 2;
const MASK = 64, FAR = 256, CELL = 4, SIDE = TILE / CELL + 2;   // map pixels to a cell of the sea mask, of the far field, of a tile's own field, which has a cell more on every side
const STEPS = 64, SHORE = 20, FAR_STEPS = 8, FAR_SHORE = 400;   // steps to a metre, and what is added so that land counts too
const RUN = 9, SPRAY = 15, NEAR = 72, BREAKERS = 30;   // metres of beach the water can run up, of rock the spray can, from the shore where a tile has its own field, out to where breakers are drawn
const FETCH = 800, RAYS = 32;   // how many metres of open water make a wave, in how many directions to look for them
const W = (COLS * TILE) / MASK, H = (ROWS * TILE) / MASK, HALF = 2, OPEN = `${PARTS}/open.bin`;
interface Part { fields: string[]; open: string[]; patches: string[] }

if (process.env.SECTION) await section(); else await whole();

async function whole() {
  const map = JSON.parse(await readFile(`${OUT}/map.json`, "utf8")) as { day: string[] }, { data, info } = await sharp(`${OUT}/sea.png`).raw().toBuffer({ resolveWithObject: true });
  const kind = (x: number, y: number) => map.day[0][Math.floor((y * MASK) / TILE) * COLS + Math.floor((x * MASK) / TILE)];
  const wet = new Uint8Array(W * H);   // mist hides whatever is there: no shore
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wet[y * W + x] = data[(y * W + x) * info.channels] > 128 || kind(x, y) === "." ? 1 : 0;
  const cw = MASK / PPM, ch = MASK / PPM / SP, sea = distances(wet, 0, cw, ch), land = distances(wet, 1, cw, ch), d = (i: number) => (wet[i] ? sea[i] : -land[i]);

  // how open a spot lies: in a harbour few directions lead out to sea
  const hw = W / HALF, hh = H / HALF, open = new Uint8Array(hw * hh).fill(255);
  for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
    const i = y * HALF * W + x * HALF;
    if (!wet[i]) { open[y * hw + x] = 0; continue; }
    if (sea[i] > FETCH) continue;
    let out = 0;
    for (let k = 0; k < RAYS; k++) {
      const a = (k / RAYS) * 2 * Math.PI, dx = Math.cos(a) * 0.7, dy = (Math.sin(a) * 0.7 * cw) / ch;
      let X = x * HALF, Y = y * HALF, clear = true;
      for (let m = 0; m < FETCH; m += 0.7 * cw) { X += dx; Y += dy; const p = Math.round(X), q = Math.round(Y); if (p < 0 || q < 0 || p >= W || q >= H) break; if (!wet[q * W + p]) { clear = false; break; } }
      if (clear) out++;
    }
    open[y * hw + x] = Math.round(255 * smooth(0.13, 0.32, out / RAYS));
  }
  for (let n = 0; n < 3; n++) {   // the shore is as open as the water before it
    const was = open.slice();
    for (let y = 1; y < hh - 1; y++) for (let x = 1; x < hw - 1; x++) if (!wet[y * HALF * W + x * HALF] && !was[y * hw + x]) { let m = 0; for (const s of [-1, 1, -hw, hw, -hw - 1, hw + 1, hw - 1, 1 - hw]) m = Math.max(m, was[y * hw + x + s]); open[y * hw + x] = m; }
  }
  await writeFile(OPEN, open);

  const k = FAR / MASK, fw = W / k, fh = H / k, far = Buffer.alloc(fw * fh * 3);
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
    let s = 0, o = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const X = x * k + i, Y = y * k + j; s += d(Y * W + X); o += open[(Y >> 1) * hw + (X >> 1)]; }
    const v = clamp(Math.round((s / k / k + FAR_SHORE) * FAR_STEPS), 0, 65535); far.set([v >> 8, v & 255, Math.round(o / k / k)], (y * fw + x) * 3);
  }
  await mkdir(`${OUT}/waves`, { recursive: true });
  await sharp(far, { raw: { width: fw, height: fh, channels: 3 } }).png().toFile(`${OUT}/waves/far.png`);

  const wetTile = (x: number, y: number) => { for (let j = 0; j < TILE / MASK; j++) for (let i = 0; i < TILE / MASK; i++) if (data[(((y * TILE) / MASK + j) * W + (x * TILE) / MASK + i) * info.channels] > 128) return true; return false; };
  const coastal = SECTIONS.map((_, i) => i).filter(i => { const [a, b, c, e] = SECTIONS[i]; for (let y = c; y < e; y++) for (let x = a; x < b; x++) if (map.day[0][y * COLS + x] === "#" && wetTile(x, y)) return true; return false; }), todo = [...coastal];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let s = todo.shift(); s !== undefined; s = todo.shift()) {
      const [code] = await once(spawn(process.execPath, [import.meta.filename], { env: { ...process.env, SECTION: String(s) }, stdio: "inherit" }), "exit") as [number];
      if (code !== 0) throw new Error(`section ${s} failed`);
    }
  }));
  const parts = await Promise.all(coastal.map(async s => JSON.parse(await readFile(`${PARTS}/waves${s}.json`, "utf8")) as Part)), all = (f: (p: Part) => string[]) => parts.flatMap(f);
  await writeFile(`${OUT}/waves/waves.json`, JSON.stringify({ cell: CELL, steps: STEPS, shore: SHORE, far: { cell: FAR, steps: FAR_STEPS, shore: FAR_SHORE }, fields: all(p => p.fields), open: all(p => p.open), patches: all(p => p.patches) }));
  await rm(OPEN);
  console.log(`waves: ${all(p => p.fields).length} fields, ${all(p => p.open).length} open tiles, ${all(p => p.patches).length} patches`);
}

/** Metres from every cell to the nearest one that is `to`, exactly: along the rows, then down the columns. */
function distances(wet: Uint8Array, to: 0 | 1, cw: number, ch: number): Float32Array {
  const d = new Float32Array(W * H).fill(1e10), n = Math.max(W, H), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let y = 0; y < H; y++) {
    let last = -1e5;
    for (let x = 0; x < W; x++) { if (wet[y * W + x] === to) last = x; d[y * W + x] = ((x - last) * cw) ** 2; }
    last = 1e6;
    for (let x = W - 1; x >= 0; x--) { if (wet[y * W + x] === to) last = x; d[y * W + x] = Math.min(d[y * W + x], ((last - x) * cw) ** 2); }
  }
  for (let x = 0; x < W; x++) {   // the lower envelope of parabolas (Felzenszwalb and Huttenlocher)
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let y = 0; y < H; y++) f[y] = d[y * W + x] / ch / ch;
    for (let q = 1; q < H; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); }
      v[++k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    for (let q = 0, j = 0; q < H; q++) { while (z[j + 1] < q) j++; d[q * W + x] = Math.sqrt((q - v[j]) ** 2 + f[v[j]]) * ch; }
  }
  return d;
}

async function section() {
  const { cls, coastD } = await buildScene(), open = await readFile(OPEN), part: Part = { fields: [], open: [], patches: [] };
  const sandy = new Set<number>([C.SAND, C.SHINGLE]), rough = new Set<number>([C.ROCK, C.RUBBLE, C.GRASS, C.WOODS, C.LAWN, C.PLOT, C.FIELD, C.GROVE, C.MAQUIS, C.SCREE, C.DUNE]);
  /** At a map pixel: metres from the shore, positive in the sea; the ground class; is it beach; how open it lies. */
  const shore = (px: number, py: number) => {
    const x = px / PPM - X0, y = (Y0 - py / PPM) / SP, gx = clamp(x - GX, 0, TW - 1.001), gy = clamp(y - GY, 0, TH - 1.001), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * TW + ix;
    const d = -((coastD[i] * (1 - fx) + coastD[i + 1] * fx) * (1 - fy) + (coastD[i + TW] * (1 - fx) + coastD[i + TW + 1] * fx) * fy);
    const hw = W / HALF, u = clamp(px / MASK / HALF - 0.25, 0, hw - 1.001), v = clamp(py / MASK / HALF - 0.25, 0, H / HALF - 1.001), iu = u | 0, iv = v | 0, j = iv * hw + iu, a = u - iu, b = v - iv;
    return { d, k: cls[clamp(Math.floor((y - GY) * G), 0, GH - 1) * GW + clamp(Math.floor((x - GX) * G), 0, GW - 1)], flat: beachy(x, y) > 0.5 && !jetty(x, y), free: ((open[j] * (1 - a) + open[j + 1] * a) * (1 - b) + (open[j + hw] * (1 - a) + open[j + hw + 1] * a) * b) / 255 };
  };
  /** Is the water down the screen from here, about as near as the shore is? Only then does the rock turn its face to us; elsewhere its top hides the sea. */
  const faces = (px: number, py: number, d: number) => { for (let k = 0, far = Math.abs(d) * 1.9 * PPM * SP + 12; k <= far; k += CELL) if (shore(px, py + k).k === C.SEA) return true; return false; };
  for (let row = ROW0; row < ROW1; row++) for (let col = COL0; col < COL1; col++) {
    if (sectionOf(col, row) !== Number(process.env.SECTION)) continue;
    const name = `${col}_${row}`, tile = await sharp(`${OUT}/day/0/${name}.webp`).removeAlpha().raw().toBuffer().catch(() => null);
    if (!tile) continue;   // the open sea all such tiles share, or mist
    const field = Buffer.alloc(SIDE * SIDE * 3), foam = new Uint8Array(TILE * TILE), out = new Float32Array(TILE * TILE).fill(1e3);
    let water = false, close = false, things = false;
    for (let cy = -1; cy < SIDE - 1; cy++) for (let cx = -1; cx < SIDE - 1; cx++) {
      const { d, k, flat, free } = shore(col * TILE + (cx + 0.5) * CELL, row * TILE + (cy + 0.5) * CELL), sea = k === C.SEA, within = cx >= 0 && cy >= 0 && cx < SIDE - 2 && cy < SIDE - 2;
      let clear = sea || (flat ? sandy.has(k) && d > -RUN : rough.has(k) && d > -SPRAY && faces(col * TILE + (cx + 0.5) * CELL, row * TILE + (cy + 0.5) * CELL, d));
      const foot = sea && !flat && d < 2.6 && shore(col * TILE + (cx + 0.5) * CELL, row * TILE + (cy + 0.5) * CELL + 18).k === C.SEA;
      if (sea && within) water = true;
      if (clear && d < NEAR) close = true;
      if (clear && within) for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) {
        const o = (cy * CELL + j) * TILE + cx * CELL + i, [R, V, B] = tile.subarray(o * 3, o * 3 + 3), white = R > 128 && V > 195 && B > 180 && V >= R - 4;
        if (sea) { out[o] = d; if (white && flat && free > 0.4 && d > 2.6 && d < BREAKERS) foam[o] = 1; }
        // boats, swimmers and buoys in the water, people and parasols on the sand, anything built on the rocks; not the foot of the rock itself, nor its shadow
        if (sea ? !(white && d < BREAKERS) && B < R + 14 && (!foot || R > V + 60) : flat ? R < 150 || R < B + 6 || R > B + 80 : B > R + 30 || R > V + 60 || Math.min(R, V, B) > 225) { clear = false; if (sea) things = true; }
      }
      const at = ((cy + 1) * SIDE + cx + 1) * 3, v = clamp(Math.round((d + SHORE) * STEPS), 0, 65535);
      field[at] = v >> 8; field[at + 1] = v & 255; field[at + 2] = !clear ? 0 : flat ? 1 + Math.round(free * 126) : 128 + Math.round(free * 127);
    }
    if (!water) continue;
    if (!close && !things) { part.open.push(name); continue; }
    await sharp(field, { raw: { width: SIDE, height: SIDE, channels: 3 } }).png().toFile(`${OUT}/waves/${name}.png`);
    part.fields.push(name);
    if (!foam.includes(1)) continue;
    // the drawn breakers, with a pixel round them, take the colour of the water beside them
    const patch = Buffer.alloc(TILE * TILE * 4), wide = new Uint8Array(foam.length);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const o = y * TILE + x; if (out[o] < BREAKERS && out[o] > 2.2 && (foam[o] || (x && foam[o - 1]) || (x < TILE - 1 && foam[o + 1]) || foam[o - TILE] || foam[o + TILE])) wide[o] = 1; }
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const o = y * TILE + x;
      if (!wide[o]) continue;
      const sum = [0, 0, 0]; let n = 0;
      for (let q = 3; n < 5 && q < 16; q += 3) for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
        const X = x + i, Y = y + j, k = Y * TILE + X;
        if (X < 0 || Y < 0 || X >= TILE || Y >= TILE || wide[k] || out[k] > 900 || tile[k * 3 + 2] < tile[k * 3] + 40) continue;
        n++; for (let e = 0; e < 3; e++) sum[e] += tile[k * 3 + e];
      }
      if (n) patch.set([...sum.map(s => Math.round(s / n)), 255], o * 4);
    }
    await sharp(patch, { raw: { width: TILE, height: TILE, channels: 4 } }).webp({ quality: 88, alphaQuality: 100 }).toFile(`${OUT}/waves/${name}.webp`);
    part.patches.push(name);
  }
  await writeFile(`${PARTS}/waves${process.env.SECTION}.json`, JSON.stringify(part));
  console.log(`section ${process.env.SECTION}: ${part.fields.length} fields, ${part.open.length} open, ${part.patches.length} patches`);
}
