// Waterfalls that move. Each is drawn twice, with its water and without: where the two differ is what the viewer may paint over, and the
// second drawing is what lies behind. Falls that land close together in the sea share one sheet of foam. Run after the tiles: npm run falls
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { clamp } from "./grid.ts";
import { COLS, G, GH, GW, GX, GY, type P, PPM, ROWS, sectionOf, SP, TILE, TW, toPx, X0, Y0 } from "./geo.ts";
import { drawTile, falling } from "./paint.ts";
import { buildScene } from "./scene.ts";
import { C, type Fall } from "./shapes.ts";
import { gridsOf, reaching } from "./stage.ts";

const OUT = process.env.OUT ?? "public/data", PARTS = "data/sections";
const JET = 1, SHEET = 2, SEA = 4;   // what a pixel may show: the water in the air, the water running down the cliff, the foam on the sea
const NEAR = 60, WIDE = 8;   // metres between falls that share their foam; metres across from which the foam gets a picture of its own, half as fine

if (process.env.SECTION) await section(); else {
  const { falls } = JSON.parse(await readFile(`${OUT}/map.json`, "utf8")) as { falls: { x: number; y: number }[] }, by = Map.groupBy(falls, f => sectionOf(Math.floor(f.x / TILE), Math.floor(f.y / TILE))), made: object[] = [];
  await mkdir(`${OUT}/falls`, { recursive: true });
  for (const [s, l] of by) {
    const [code] = await once(spawn(process.execPath, [import.meta.filename], { env: { ...process.env, SECTION: String(s), FALLS: l.map(f => `${f.x},${f.y}`).join(" ") }, stdio: "inherit" }), "exit") as [number];
    if (code !== 0) throw new Error(`the falls of section ${s} failed`);
    made.push(...JSON.parse(await readFile(`${PARTS}/falls${s}.json`, "utf8")) as object[]);
  }
  await writeFile(`${OUT}/falls/falls.json`, JSON.stringify(made));
}

async function section() {
  const scene = await buildScene(), grids = gridsOf(scene), orders = reaching(scene.shapes), made: object[] = [];
  const mine = grids.falls.filter(f => process.env.FALLS!.split(" ").includes(toPx(f.x, f.y, f.t).map(Math.round).join())), foot = (f: Fall): P => [f.x + f.dx * f.out, f.y + f.dy * f.out], landing = (f: Fall) => toPx(...foot(f), f.low ?? 0), groups: Fall[][] = [];
  for (const f of mine) { const g = !f.low && groups.find(g => !g[0].low && g.some(o => Math.hypot(foot(o)[0] - foot(f)[0], foot(o)[1] - foot(f)[1]) < NEAR)); if (g) g.push(f); else groups.push([f]); }
  const at = (px: number, py: number): P => [px / PPM - X0, (Y0 - py / PPM) / SP];
  const seaAt = (px: number, py: number) => { const [x, y] = at(px + 0.5, py + 0.5); return scene.cls[clamp(Math.floor((y - GY) * G), 0, GH - 1) * GW + clamp(Math.floor((x - GX) * G), 0, GW - 1)] === C.SEA && scene.coastD[Math.round(y - GY) * TW + Math.round(x - GX)] < 1; };

  for (const group of groups) {
    const dry = { ...grids, falls: grids.falls.filter(f => !group.includes(f)) }, afloat = group.some(f => seaAt(...toPx(...foot(f), 0)));
    /** A box round the water in the air, and round the foam as far and as wide as the painter lets it drift. */
    const box = (fs: Fall[], foam: boolean) => {
      const xs: number[] = [], ys: number[] = [];
      for (const f of fs) {
        const [x, y] = toPx(f.x, f.y, f.t), [u, v] = landing(f), wide = f.wash ?? f.w, [ux, uy] = f.drift ?? [f.dx, f.dy], long = wide * 6.5 + 10, side = (wide * 0.75 + 2 + long * 0.2) * 1.7 + wide, r = Math.max(f.w * 3.4, 18) * PPM;
        xs.push(x - r, x + r, u - r / 2, u + r / 2); ys.push(y - f.w * PPM, v + f.w * PPM, y + (f.dy > 0.3 ? r : 0));
        if (foam && wide) for (const a of [-wide * 1.6 - 4, long]) for (const b of [-side, side]) { xs.push(u + (ux * a - uy * b) * PPM); ys.push(v - (uy * a + ux * b) * PPM * SP); }
      }
      const x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys));
      return { x0, y0, w: Math.ceil(Math.max(...xs)) - x0, h: Math.ceil(Math.max(...ys)) - y0 };
    };
    const all = box(group, afloat), a = Buffer.alloc(all.w * all.h * 3), b = Buffer.alloc(all.w * all.h * 3);
    for (let ty = Math.floor(all.y0 / TILE); ty <= Math.min(ROWS - 1, Math.floor((all.y0 + all.h) / TILE)); ty++) for (let tx = Math.floor(all.x0 / TILE); tx <= Math.min(COLS - 1, Math.floor((all.x0 + all.w) / TILE)); tx++) for (const [to, g] of [[a, grids], [b, dry]] as const) {
      const ids = orders[ty * COLS + tx].filter(k => { const s = scene.shapes[k]; return g === grids || s.k !== "fall" || !group.includes(s); }), t = drawTile(tx, ty, ids.map(k => scene.shapes[k]), ids, g);
      if (typeof t === "string") throw new Error(`${tx}_${ty} is empty`);
      for (let y = Math.max(all.y0, ty * TILE); y < Math.min(all.y0 + all.h, (ty + 1) * TILE); y++) for (let x = Math.max(all.x0, tx * TILE); x < Math.min(all.x0 + all.w, (tx + 1) * TILE); x++) to.set(t.rgb.subarray(((y - ty * TILE) * TILE + x - tx * TILE) * 3, ((y - ty * TILE) * TILE + x - tx * TILE) * 3 + 3), ((y - all.y0) * all.w + x - all.x0) * 3);
    }
    const lips = group.map(f => toPx(f.x, f.y, f.t)[0]), split = afloat && (group.length > 1 || group[0].w > WIDE);

    /** One picture: the foam of all of them, or one fall's own water, or, for a small one, both. */
    const piece = async (f: Fall, foam: boolean, air: boolean) => {
      const { x0, y0, w, h } = air && !foam ? box([f], false) : all, name = String(made.length === 0 ? process.env.SECTION : `${process.env.SECTION}_${made.length}`), mask = Buffer.alloc(w * h * 3), way = new Uint8Array(w * h * 2), steps = Math.ceil((f.t - (f.low ?? 0) + (f.path ? f.out : 0)) / 0.05), wide = Math.ceil((f.path ? Math.max(...f.path.map(q => q[3])) : f.w) / 0.05);
      if (air) for (let j = 0; j <= steps; j++) for (let k = 0; k <= wide; k++) {   // how far down and across the jet every pixel lies
        const [x, y, z] = falling(f, j / steps, k / wide - 0.5), [px, py] = toPx(x, y, z).map(Math.floor), i = (py - y0) * w + px - x0;
        if (px >= x0 && px < x0 + w && py >= y0 && py < y0 + h) { way[i * 2] = Math.max(1, Math.round((j / steps) * 255)); way[i * 2 + 1] = Math.round((k / wide) * 255); }
      }
      for (let i = 0; i < w * h; i++) {
        const px = x0 + (i % w), py = y0 + Math.floor(i / w), q = ((py - all.y0) * all.w + px - all.x0) * 3;
        if (px < all.x0 || py < all.y0 || px >= all.x0 + all.w || py >= all.y0 + all.h) continue;
        const [R, V, B] = b.subarray(q, q + 3), sea = seaAt(px, py), n = lips.reduce((m, x, k) => (Math.abs(x - px) < Math.abs(lips[m] - px) ? k : m), 0);
        let kind = 0;
        if (way[i * 2] && [0, 1, 2].some(e => a[q + e] !== b[q + e])) kind |= JET;
        if (air && !f.path && !sea && B > R + 6 && V >= R && B >= V && B > 150 && group[n] === f && Math.abs(px - lips[n]) < Math.max(f.w * 3.4, 18) * PPM) kind |= SHEET;
        if (foam && sea && B >= R + 14) kind |= SEA;
        mask.set([kind * 32, way[i * 2], way[i * 2 + 1]], i * 3);
      }
      await sharp(mask, { raw: { width: w, height: h, channels: 3 } }).png().toFile(`${OUT}/falls/${name}.png`);
      const lay = foam || !split;   // one of them brings what lies behind them all
      if (lay) {
        const behind = Buffer.alloc(w * h * 4);
        for (let i = 0; i < w * h; i++) if ([0, 1, 2].some(e => a[i * 3 + e] !== b[i * 3 + e])) behind.set([b[i * 3], b[i * 3 + 1], b[i * 3 + 2], 255], i * 4);
        await sharp(behind, { raw: { width: w, height: h, channels: 4 } }).webp({ lossless: true }).toFile(`${OUT}/falls/${name}.webp`);
      }
      const water = (foam ? group.filter(f => f.wash !== 0) : [f]).map(f => { const [x, y] = landing(f); return { foot: [Math.round(x) - x0, Math.round(y) - y0], way: f.drift ?? [f.dx, f.dy], wide: foam ? f.wash ?? f.w : f.w }; });
      made.push({ name, x: x0, y: y0, w, h, grain: air ? 1 : 2, lay, mist: air && afloat && f.wash !== 0, lip: Math.round(toPx(f.x, f.y, f.t)[1]) - y0, high: f.t - (f.low ?? 0), water });
      console.log(`falls ${name}: ${w}x${h} at ${x0},${y0}`);
    };
    if (split) { await piece(group[0], true, false); for (const f of group) await piece(f, false, true); } else await piece(group[0], afloat, true);
  }
  await writeFile(`${PARTS}/falls${process.env.SECTION}.json`, JSON.stringify(made));
}
