// Paints the map's tiles and writes the pyramid the viewer loads. Run on its own it starts one process per section of
// the map, one after the other, then joins what they made. Quick looks: `node pipeline/render.ts 2_3 3_3` paints only
// those full-size tiles; `node pipeline/render.ts s2` paints section 2 again and joins it to the others as they were,
// and `node pipeline/render.ts join` only joins them. Joining makes nothing again whose tiles are as they were.
// With `heights` before any of these it writes only how high everything stands (public/data/heights) and leaves the pictures alone.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { deflateRawSync } from "node:zlib";
import sharp, { type OverlayOptions } from "sharp";
import { COL0, COL1, COLS, CP, GX, GY, H, PPM, project, ROW0, ROW1, ROWS, sectionOf, SECTIONS, SP, SPAN_X, SPAN_Y, SUN, SUN_RISE, type P, TILE, toPx, W, X0, Y0 } from "./geo.ts";
import { elevation } from "./dem.ts";
import { keep } from "./keep.ts";
import { type Lane, packed as packedLanes, sewn } from "./lanes.ts";
import { drawDeep, drawSprite, drawTile, type Grids, LOWEST, MIST, STEP, sunlit } from "./paint.ts";
import { clouds } from "./clouds.ts";
import { boat, car, metro, PAINT, tram } from "./props.ts";
import { beyond, RIM } from "./region.ts";
import { buildScene } from "./scene.ts";
import type { Place, Shape } from "./shapes.ts";
import { gridsOf, reaching } from "./stage.ts";
import { PLACES } from "./places.ts";

const OUT = process.env.OUT ?? "public/data", PARTS = "data/sections";
const LEVELS = 10;   // 0 = full size, each next one half as big; the last is a single tile
const AT_ONCE = 2;  // sections: each takes up to 3 GB
const NOSTALGIC = new Set([221715017, 120423278, 120423279, 1487555188, 28383284, 159992690, 1021732349, 1021732350, 1189601751, 1493355706, 1493355707, 1099786588, 1147597781]);   // the line along the old town, with its trams from Nuremberg
const MASK = 64;    // the sea mask has one pixel for this many

interface Fall { x: number; y: number; dx: number; dy: number; w: number }   // map pixels: from its lip to the water, and how wide
/** What a section hands over to be joined with the others. Lanes keep the number of every point, to be sewn at the seams. */
interface Part {
  /** Row by row: "#" a tile of its own, "~" open sea, "." only mist. */
  tiles: string; fronts: string[]; lights: string[]; streams?: string[]; sea: string; places: Place[]; marks: Place[]; falls: Fall[];
  stats: { buildings: number; trees: number; cars: number };
  lanes: Lane[];
}
const t0 = performance.now(), took = () => `${((performance.now() - t0) / 1000).toFixed(1)} s`;
const heights = process.argv[2] === "heights", args = process.argv.slice(heights ? 3 : 2);

if (!isMainThread) {
  const { grids, heights } = workerData as { grids: Grids; heights: boolean };   // a worker does not see the arguments
  parentPort!.on("message", async ({ x, y, shapes, ids, busy }: { x: number; y: number; shapes: Shape[]; ids: number[]; busy: boolean }) => {
    const t = drawTile(x, y, shapes, ids, grids), raw = { width: TILE, height: TILE };
    if (typeof t === "string") {
      await Promise.all(["heights/", ...(heights ? [] : ["day/0/", "night/0/", "front/", "streams/"])].map(d => rm(`${OUT}/${d}${x}_${y}.${d === "streams/" ? "png" : d === "heights/" ? "bin" : "webp"}`, { force: true })));
      parentPort!.postMessage({ x, y, kind: t });
      return;
    }
    const high = keep(`${OUT}/heights/${x}_${y}.bin`, packed(t.high)), save = async (f: string, picture: { toBuffer(): Promise<Buffer> } | null) => picture ? keep(`${OUT}/${f}`, await picture.toBuffer()) : rm(`${OUT}/${f}`, { force: true });
    if (heights) { await high; parentPort!.postMessage({ x, y, kind: "#" }); return; }
    const webp = { quality: !t.hasFront ? 74 : busy ? 88 : 80, smartSubsample: true, effort: 4 };   // open sea needs less
    await Promise.all([
      high,
      save(`day/0/${x}_${y}.webp`, sharp(t.rgb, { raw: { ...raw, channels: 3 } }).webp(webp)),
      save(`night/0/${x}_${y}.webp`, t.hasLight ? sharp(t.night, { raw: { ...raw, channels: 3 } }).webp({ ...webp, quality: 70 }) : null),
      save(`streams/${x}_${y}.png`, t.stream ? sharp(t.stream, { raw: { width: TILE / 2, height: TILE, channels: 3 } }).png({ compressionLevel: 9 }) : null),
      save(`front/${x}_${y}.webp`, t.hasFront && busy ? sharp(t.front, { raw: { ...raw, channels: 4 } }).webp({ ...webp, alphaQuality: 100 }) : null),
    ]);
    parentPort!.postMessage({ x, y, kind: "#", front: t.hasFront && busy, light: t.hasLight, stream: !!t.stream });
  });
} else if (process.env.SECTION) {
  await paintSection();
} else {
  if (!args.length) for (const d of heights ? ["heights"] : ["day", "night", "front", "streams", "heights"]) await rm(`${OUT}/${d}`, { recursive: true, force: true });   // tiles from a drawing of another size
  for (let l = 0; l < LEVELS; l++) for (const kind of ["day", "night"]) await mkdir(`${OUT}/${kind}/${l}`, { recursive: true });
  for (const d of ["front", "streams", "heights"]) await mkdir(`${OUT}/${d}`, { recursive: true });
  await keep(`${OUT}/heights/plan.json`, JSON.stringify({ ppm: PPM, x0: X0, y0: Y0, squash: SP, rise: CP, sun: [...SUN, SUN_RISE], step: STEP, lowest: LOWEST }));
  await mkdir(PARTS, { recursive: true });
  const again = args.filter(a => /^s\d+$/.test(a)).map(a => Number(a.slice(1))), tiles = args.filter(a => a.includes("_"));
  const todo = args.includes("join") ? [] : SECTIONS.map((_, i) => ({ i, mine: tiles.filter(k => { const [x, y] = k.split("_").map(Number); return sectionOf(x, y) === i; }) })).filter(({ i, mine }) => tiles.length ? mine.length : !again.length || again.includes(i));
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let s = todo.shift(); s; s = todo.shift()) {
      const [code] = await once(spawn(process.execPath, [import.meta.filename, ...(heights ? ["heights"] : []), ...s.mine], { env: { ...process.env, SECTION: String(s.i) }, stdio: "inherit" }), "exit") as [number];
      if (code !== 0) throw new Error(`section ${s.i} failed`);
      console.log(`section ${s.i}: ${took()}, ${todo.length} to go`);
    }
  }));
  if (!tiles.length && !heights) await join();
}

/**
 * Heights as the viewer unpacks them (src/flight.ts): what each pixel differs by from the one above it, first all the low bytes, then the
 * high ones. Not a picture: browsers may shift a picture's colours a little.
 */
function packed(high: Uint16Array): Buffer {
  const n = high.length, out = new Uint8Array(n * 2);
  for (let i = 0; i < n; i++) {
    const v = high[i], u = i < TILE ? 0 : high[i - TILE], d = (v >> 1) - (u >> 1), r = ((d < 0 ? -2 * d - 1 : 2 * d) << 1) | ((v ^ u) & 1);
    out[i] = r & 255; out[i + n] = (r >> 8) & 255;
  }
  return deflateRawSync(out, { level: 9 });
}

async function paintSection() {
  const scene = await buildScene();
  console.log(`scene: ${scene.shapes.length} shapes, ${JSON.stringify(scene.stats)}, ${took()}`);

  const grids = gridsOf(scene), orders = reaching(scene.shapes);
  const left = COL0 * TILE, right = COL1 * TILE, up = ROW0 * TILE, down = ROW1 * TILE, mine = ([px, py]: [number, number] | number[]) => px >= left && px < right && py >= up && py < down;
  const seen = new Map<number, number>(), busy = new Set<string>();   // busy: tiles a car or a tram may be seen on
  const lanes: Part["lanes"] = scene.lanes.map(l => {
    const n = seen.get(l.way) ?? 0, pts: Part["lanes"][number]["pts"] = [];
    seen.set(l.way, n + 1);
    l.line.forEach(([x, y], i) => {
      if (x < GX + 2 || x > GX + SPAN_X - 2 || y < GY + 2 || y > GY + SPAN_Y - 2 || beyond(x, y) > -110) return;
      const h = scene.heightAt(x, y), [px, py] = toPx(x, y, h);
      if (mine([px, py]) && px >= 4 && px <= W - 4 && py >= 4 && py <= H - 4) pts.push([i, Math.round(px * 10) / 10, Math.round(py * 10) / 10, l.under || (!l.over?.(i, [x, y]) && scene.below(x, y)) ? 2 : sunlit(x, y, h, grids) ? 1 : 0]);
    });
    if (l.kind === "tram") { const under = pts.map(p => p[3] === 2); pts.forEach((p, i) => { if (under.slice(Math.max(0, i - 4), i + 5).includes(true)) p[3] = 2; }); }   // it is long: gone as soon as its nose is
    return { key: `${l.way}/${n}`, kind: l.kind, from: l.from, to: l.to, way: l.way, pts };
  }).filter(l => l.pts.length);
  for (const l of lanes) for (const [, x, y] of l.pts) for (const dx of [-60, 60]) for (const dy of [-60, 60]) busy.add(`${Math.floor((x + dx) / TILE)}_${Math.floor((y + dy) / TILE)}`);

  const jobs = args.length ? args.map(k => k.split("_").map(Number)) : Array.from({ length: (COL1 - COL0) * (ROW1 - ROW0) }, (_, i) => [COL0 + (i % (COL1 - COL0)), ROW0 + Math.floor(i / (COL1 - COL0))]);
  const fronts: string[] = [], lights: string[] = [], streams: string[] = [], tiles: string[] = Array(jobs.length);
  await Promise.all(Array.from({ length: Math.min(jobs.length, Math.max(2, Math.floor((availableParallelism() - 1) / AT_ONCE))) }, () => {
    const { promise, resolve, reject } = Promise.withResolvers<void>();
    const w = new Worker(new URL(import.meta.url), { workerData: { grids, heights } });
    const next = () => { const j = jobs.shift(); if (j) { const ids = orders[j[1] * COLS + j[0]]; w.postMessage({ x: j[0], y: j[1], ids, busy: busy.has(`${j[0]}_${j[1]}`), shapes: ids.map(k => scene.shapes[k]) }); } else void w.terminate().then(() => resolve()); };
    w.on("message", m => { tiles[(m.y - ROW0) * (COL1 - COL0) + m.x - COL0] = m.kind; if (m.front) fronts.push(`${m.x}_${m.y}`); if (m.light) lights.push(`${m.x}_${m.y}`); if (m.stream) streams.push(`${m.x}_${m.y}`); next(); });
    w.on("error", reject);
    next();
    return promise;
  }));
  if (args.length || heights) return;

  const mw = (right - left) / MASK, mh = (down - up) / MASK, sea = Buffer.alloc(mw * mh, 0);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const wx = (left + (x + 0.5) * MASK) / PPM - X0, wy = (Y0 - (up + (y + 0.5) * MASK) / PPM) / SP, i = Math.floor((wy - GY) * PPM) * SPAN_X * PPM + Math.floor((wx - GX) * PPM);
    sea[y * mw + x] = scene.cls[i] === 0 && scene.coastD[Math.round(wy - GY) * (SPAN_X + 1) + Math.round(wx - GX)] < -4 ? 255 : 0;
  }
  const place = (p: Place) => { const [x, y] = toPx(p.x, p.y, scene.heightAt(p.x, p.y)); return { ...p, x: Math.round(x), y: Math.round(y) }; };
  const here = (p: Place) => mine(toPx(p.x, p.y, scene.heightAt(p.x, p.y)));
  const part: Part = {
    tiles: tiles.join(""), fronts, lights, streams, sea: sea.toString("base64"), stats: scene.stats, places: scene.places.filter(here).map(place), marks: PLACES.filter(here).map(place),
    falls: grids.falls.filter(f => mine(toPx(f.x, f.y, f.t))).map(f => { const [x, y] = toPx(f.x, f.y, f.t), [u, v] = toPx(f.x + f.dx * f.out, f.y + f.dy * f.out, f.low ?? 0); return { x: Math.round(x), y: Math.round(y), dx: Math.round(u - x), dy: Math.round(v - y), w: Math.round(f.w * PPM * 0.8) }; }),
    lanes,
  };
  await writeFile(`${PARTS}/${process.env.SECTION}.json`, JSON.stringify(part));
}

/** The edge of the drawing in map pixels, a point every so often, as high as the ground there. */
async function rim(): Promise<number[][]> {
  const line = RIM.flatMap((a, i): P[] => { const b = RIM[(i + 1) % RIM.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 160); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
  const high = await elevation(line), h = line.map(p => high(...p));
  return line.map(([x, y], i) => { let sum = 0; for (let k = -4; k <= 4; k++) sum += h[(i + k + h.length) % h.length]; return toPx(x, y, sum / 9).map(Math.round); });
}

async function join() {
  const parts = await Promise.all(SECTIONS.map(async (_, i) => JSON.parse(await readFile(`${PARTS}/${i}.json`, "utf8")) as Part));
  const was = await readFile(`${OUT}/map.json`, "utf8").then(t => JSON.parse(t) as { day: string[]; night: string[] }, () => null), age = (f: string) => stat(f).then(s => s.mtimeMs, () => NaN);   // the last joining: what it made of tiles that are still the same can stay
  const fronts = parts.flatMap(p => p.fronts).sort(), lights = new Set(parts.flatMap(p => p.lights));

  // every level as rows of characters, like a section's tiles; at night "#" where there is any light
  const day = [Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = i % COLS, y = Math.floor(i / COLS), s = sectionOf(x, y);
    if (s < 0) return beyond(((x + 0.5) * TILE) / PPM - X0, (Y0 - ((y + 0.5) * TILE) / PPM) / SP) > 0 ? "." : "~";
    const [a, b, top] = SECTIONS[s];
    return parts[s].tiles[(y - top) * (b - a) + x - a];
  }).join("")];
  const night = [Array.from({ length: COLS * ROWS }, (_, i) => (lights.has(`${i % COLS}_${Math.floor(i / COLS)}`) ? "#" : ".")).join("")];
  await keep(`${OUT}/day/0/sea.webp`, await sharp(drawDeep(), { raw: { width: TILE, height: TILE, channels: 3 } }).webp({ quality: 80 }).toBuffer());
  let made = 0;
  for (const [kind, kinds] of [["day", day], ["night", night]] as const) for (let l = 1; l < LEVELS; l++) {
    const cols = Math.ceil(COLS / 2 ** l), rows = Math.ceil(ROWS / 2 ** l), up = `${OUT}/${kind}/${l - 1}`, pc = Math.ceil(COLS / 2 ** (l - 1)), pr = Math.ceil(ROWS / 2 ** (l - 1));
    const half = (f: string) => sharp(`${up}/${f}.webp`).resize(TILE / 2, TILE / 2, { kernel: "lanczos3" }).toBuffer(), sea = kind === "day" ? await half("sea") : null;
    const stale = async (f: string, from: string[]) => { const [own, ...theirs] = await Promise.all([age(`${OUT}/${kind}/${l}/${f}.webp`), ...from.map(k => age(`${up}/${k}.webp`))]); return !theirs.every(t => t < own); };
    const compose = (four: OverlayOptions[], f: string) => ++made && sharp({ create: { width: TILE, height: TILE, channels: 3, background: kind === "day" ? `#${MIST.toString(16)}` : "#000" } }).composite(four).webp({ quality: 86, smartSubsample: true }).toFile(`${OUT}/${kind}/${l}/${f}.webp`);
    const corners = [[0, 0], [1, 0], [0, 1], [1, 1]], at = ([dx, dy]: number[]) => ({ left: (dx * TILE) / 2, top: (dy * TILE) / 2 });
    if (sea && await stale("sea", ["sea"])) await compose(corners.map(c => ({ input: sea, ...at(c) })), "sea");
    kinds.push((await Promise.all(Array.from({ length: cols * rows }, async (_, i) => {
      const x = i % cols, y = Math.floor(i / cols), of = corners.map(([dx, dy]) => (2 * y + dy >= pr ? (sea ? "~" : ".") : 2 * x + dx < pc ? kinds[l - 1][(2 * y + dy) * pc + 2 * x + dx] : "."));   // below the map it is all sea
      if (of.every(k => k === of[0]) && of[0] !== "#") return of[0];
      const from = corners.map((c, k) => (of[k] === "~" ? "sea" : `${2 * x + c[0]}_${2 * y + c[1]}`)), alike = corners.every(([dx, dy], k) => 2 * y + dy >= pr || 2 * x + dx >= pc || was?.[kind][l - 1][(2 * y + dy) * pc + 2 * x + dx] === of[k]);
      if (alike && !await stale(`${x}_${y}`, from.filter((_, k) => of[k] !== "."))) return "#";
      await compose(await Promise.all(corners.flatMap((c, k) => (of[k] === "." ? [] : [(async () => ({ input: of[k] === "~" ? sea! : await half(from[k]), ...at(c) }))()]))), `${x}_${y}`);
      return "#";
    }))).join(""));
  }

  // moving things: each model in 32 headings, 16 to a row
  const HEADINGS = 32, PER_ROW = 16;
  const sheets: Record<string, { cell: number; models: number }> = {};
  const sheet = async (name: string, cell: number, models: ((u: [number, number]) => Shape[])[]) => {
    const cells = models.flatMap((m, r) => Array.from({ length: HEADINGS }, (_, k) => {
      const a = (k / HEADINGS) * 2 * Math.PI;
      return { input: Buffer.from(drawSprite(m([Math.cos(a), Math.sin(a)]), cell)), raw: { width: cell, height: cell, channels: 4 as const }, left: (k % PER_ROW) * cell, top: (r * 2 + Math.floor(k / PER_ROW)) * cell };
    }));
    await sharp({ create: { width: cell * PER_ROW, height: cell * 2 * models.length, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(cells).webp({ lossless: true }).toBuffer().then(b => keep(`${OUT}/${name}.webp`, b));
    sheets[name] = { cell, models: models.length };
  };
  await sheet("cars", 48, [...PAINT.map((c, i) => (u: [number, number]) => car(0, 0, u, 0, c, i === 1, i)), u => car(0, 0, u, 0, 0xf2b01e, false, 3)]);
  await sheet("tram", 192, [tram, metro]);
  await sheet("boats", 160, [u => boat(0, 0, u, 21, 4), u => boat(0, 0, u, 16, 9), u => boat(0, 0, u, 8.5, 2), u => boat(0, 0, u, 11.5, 13)]);

  const PX = TILE / MASK, ground = Buffer.alloc((W / MASK) * (H / MASK));   // outside the sections: open sea or nothing
  for (let y = 0; y < H / MASK; y++) for (let x = 0; x < W / MASK; x++) if (day[0][Math.floor(y / PX) * COLS + Math.floor(x / PX)] === "~") ground[(y * W) / MASK + x] = 255;
  await sharp(await sharp(ground, { raw: { width: W / MASK, height: H / MASK, channels: 1 } }).png().toBuffer())
    .composite(parts.map((p, i) => { const [a, b, top, bottom] = SECTIONS[i]; return { input: Buffer.from(p.sea, "base64"), raw: { width: (b - a) * PX, height: (bottom - top) * PX, channels: 1 as const }, left: a * PX, top: top * PX }; }))
    .png().toBuffer().then(b => keep(`${OUT}/sea.png`, b));
  await clouds(OUT);

  const places = new Map<string, Place>();
  for (const p of parts.flatMap(q => q.places)) { const k = p.kind === "Sokak" ? p.name : `${p.name}|${p.kind}|${p.x}`; if (!places.has(k)) places.set(k, p); }   // a street runs on into the next section
  await keep(`${OUT}/map.json`, JSON.stringify({
    w: W, h: H, tile: TILE, levels: LEVELS, day, night, fronts, streams: parts.flatMap(p => p.streams ?? []).sort(), sheets, seaScale: MASK,
    squash: SP, rim: await rim(), zero: toPx(0, 0, 0).map(Math.round), falls: parts.flatMap(p => p.falls),
    marks: PLACES.map(p => { const { x, y } = parts.flatMap(q => q.marks).find(m => m.name === p.name)!; return { ...p, x, y }; }), places: [...places.values()],
  }));
  const osm = JSON.parse(await readFile("data/raw/osm.json", "utf8")) as { type: string; id: number; lat: number; lon: number; nodes?: number[]; tags?: Record<string, string> }[];
  const busy = new Set(osm.filter(w => /^(motorway|trunk|primary|secondary|tertiary)/.test(w.tags?.highway ?? "")).map(w => w.id));
  const lamps = new Map(osm.filter(n => n.type === "node" && n.tags?.highway === "traffic_signals").map(n => [n.id, { at: project(n.lon, n.lat), ways: [] as number[] }]));
  for (const w of osm) if (w.type === "way" && w.tags?.highway) for (const n of w.nodes ?? []) lamps.get(n)?.ways.push(w.id);
  const high = await elevation([...lamps.values()].map(s => s.at)), signals = [...lamps.values()].map(({ at, ways }) => ({ at: toPx(...at, high(...at)), ways }));
  const routes = sewn(parts.flatMap(p => p.lanes), way => NOSTALGIC.has(way), way => busy.has(way), signals, SP);
  await keep(`${OUT}/lanes.bin`, packedLanes(routes, SP));
  console.log(`done: ${day[0].split("#").length - 1} tiles, ${made} smaller ones made again, ${routes.filter(r => r.halts.length).length} lanes with lights, ${routes.length} lanes, ${places.size} names, ${took()}`);
}
