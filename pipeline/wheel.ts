// Heart of Antalya turns, so it is not on the tiles: the viewer draws its rim, spokes and cabins (src/wheel.ts). This writes down where
// on the map it stands and which pixels something nearer covers: its place is drawn once as it is, once with a board in the plane of the
// wheel, and once without the legs, which light up with it. Run after the tiles: npm run wheel
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { WHEEL, wheelLegs } from "./aktur.ts";
import { COLS, CP, type P, PPM, sectionOf, SP, TILE, toPx } from "./geo.ts";
import { drawTile } from "./paint.ts";
import { box } from "./props.ts";
import { buildScene } from "./scene.ts";
import type { Shape } from "./shapes.ts";
import { gridsOf, reaching } from "./stage.ts";

const OUT = process.env.OUT ?? "public/data", { x: cx, y: cy, u, hub, rim, ring, cabins } = WHEEL, REACH = ring + 3;

if (process.env.SECTION) await cover(); else {
  const [px, py] = toPx(cx, cy, 0), [code] = await once(spawn(process.execPath, [import.meta.filename], { env: { ...process.env, SECTION: String(sectionOf(Math.floor(px / TILE), Math.floor(py / TILE))) }, stdio: "inherit" }), "exit") as [number];
  if (code !== 0) throw new Error("the wheel failed");
}

async function cover() {
  const scene = await buildScene(), grids = gridsOf(scene), orders = reaching(scene.shapes), base = scene.heightAt(cx, cy), [hx, hy] = toPx(cx, cy, base + hub);
  const wide = Math.ceil((u[0] * REACH + 2) * PPM), high = Math.ceil((Math.hypot(u[1] * SP, CP) * REACH + 2) * PPM), x0 = Math.floor(hx) - wide, y0 = Math.floor(hy) - high, w = wide * 2, h = high * 2 + Math.ceil(24 * PPM * SP);   // down to the feet that stand furthest out
  const own = new Set(wheelLegs(base).map(s => JSON.stringify(s))), legs = new Set(scene.shapes.flatMap((s, k) => (own.has(JSON.stringify(s)) ? [k] : [])));
  if (legs.size !== own.size) throw new Error(`${legs.size} of the wheel's ${own.size} legs found`);
  const board: Shape = box(cx, cy, u, REACH * 2, 0.1, base + hub - REACH, base + hub + REACH, { wc: 0xff00ff, bright: true }), mask = Buffer.alloc(w * h * 3);
  for (let ty = Math.floor(y0 / TILE); ty * TILE < y0 + h; ty++) for (let tx = Math.floor(x0 / TILE); tx * TILE < x0 + w; tx++) {
    const all = orders[ty * COLS + tx], draw = (ids: number[], more: Shape[] = []) => { const t = drawTile(tx, ty, [...ids.map(k => scene.shapes[k]), ...more], [...ids, ...more.map((_, k) => scene.shapes.length + k)], grids); if (typeof t === "string") throw new Error(`${tx}_${ty} is empty`); return t.rgb; };
    const is = draw(all), boarded = draw(all, [board]), bare = draw(all.filter(k => !legs.has(k)));
    for (let y = Math.max(y0, ty * TILE); y < Math.min(y0 + h, (ty + 1) * TILE); y++) for (let x = Math.max(x0, tx * TILE); x < Math.min(x0 + w, (tx + 1) * TILE); x++) {
      const i = ((y - ty * TILE) * TILE + x - tx * TILE) * 3, o = ((y - y0) * w + x - x0) * 3, differs = (a: Uint8Array) => [0, 1, 2].some(e => a[i + e] !== is[i + e]);
      mask[o] = differs(boarded) ? 255 : 0; mask[o + 1] = differs(bare) ? 255 : 0;
    }
  }
  const way = (v: P): P => [v[0] * PPM, -v[1] * SP * PPM];   // a metre on the ground, in map pixels
  await mkdir(`${OUT}/wheel`, { recursive: true });
  await sharp(mask, { raw: { width: w, height: h, channels: 3 } }).png().toFile(`${OUT}/wheel/mask.png`);
  await writeFile(`${OUT}/wheel/wheel.json`, JSON.stringify({ x: x0, y: y0, w, h, hub: [hx - x0, hy - y0], along: way(u), axle: way([-u[1], u[0]]), up: -CP * PPM, rim, ring, cabins, tall: hub }));
  console.log(`wheel: ${w}x${h} at ${x0},${y0}`);
}
