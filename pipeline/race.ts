// The circuits one can race round on the map (src/race.ts), measured on the drawing itself: how wide the road is, how high it lies and what
// stands on it. Writes public/data/race.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { CIRCUITS } from "./circuit.ts";
import { G, GW, GX, GY, type P, project, sectionOf, SPAN_X, SPAN_Y, TILE, toPx } from "./geo.ts";
import { area, clamp, walk } from "./grid.ts";
import { C } from "./shapes.ts";

const OUT = process.env.OUT ?? "public/data", PARTS = "data/sections", STEP = 2, LEAST = 5;   // metres between two points, and wide everywhere
/** The ground round a lap, half a metre to the cell: what it is, and how high in centimetres. */
const FINE = 2, AROUND = 20, NONE = 1, ROAD = 2, KERB = 3;
const DRIVEN = new Set<number>([C.ASPHALT, C.LINE, C.SETTS, C.COBBLE, C.TARMAC]), WALKED = new Set<number>([C.SIDEWALK, C.PAVERS]);
/** Something on the road one can run into: its middle, the way its length points, half its length and half its width. */
type Post = [x: number, y: number, dx: number, dy: number, long: number, wide: number];

/** A lap as OpenStreetMap has it, a point every two metres, and the ground it lies on: its lower left corner, and how many cells wide and high it is. */
interface Lap { id: string; line: P[]; x0: number; y0: number; wide: number; high: number }
async function mapped(): Promise<Lap[]> {
  type Raw = { type: string; id: number; lon: number; lat: number; nodes: number[] };
  const nodes = new Map<number, P>(), ways = new Map<number, number[]>();
  for (const e of JSON.parse(await readFile("data/raw/osm.json", "utf8")) as Raw[]) if (e.type === "node") nodes.set(e.id, project(e.lon, e.lat)); else if (e.type === "way") ways.set(e.id, e.nodes);
  return Object.entries(CIRCUITS).map(([id, { lap }]) => {
    const at = (w: number[]) => w.map(n => nodes.get(n)!), way = lap.flatMap(s => {
      if (typeof s === "number") return at(ways.get(s)!);
      if (s.length === 2) return [s];
      const w = ways.get(s[0])!, [a, b] = [w.indexOf(s[1]), w.indexOf(s[2])];
      return at(a < b ? w.slice(a, b + 1) : w.slice(b, a + 1).reverse());
    }), line: P[] = [];
    walk([...way, way[0]], STEP, 0, (x, y) => line.push([x, y]));
    const low = (i: 0 | 1) => Math.floor(Math.min(...line.map(p => p[i]))) - 2 * AROUND, far = (i: 0 | 1) => Math.ceil(Math.max(...line.map(p => p[i]))) + 2 * AROUND, x0 = low(0), y0 = low(1);
    return { id, line, x0, y0, wide: (far(0) - x0) * FINE, high: (far(1) - y0) * FINE };
  });
}
const cell = ({ x0, y0, wide }: Lap, x: number, y: number) => Math.floor((y - y0) * FINE) * wide + Math.floor((x - x0) * FINE);
const inSection = (lap: Lap) => new Set(lap.line.flatMap(([x, y]) => [0, 40].map(h => { const [px, py] = toPx(x, y, h); return sectionOf(Math.floor(px / TILE), Math.floor(py / TILE)); })));

/** What one section of the drawing knows of the ground round the laps that pass through it. */
async function look(section: number) {
  const scene = await (await import("./scene.ts")).buildScene();
  for (const lap of laps) if (inSection(lap).has(section)) await survey(scene, lap, `${lap.id}-${section}`);
}
async function survey(scene: Awaited<ReturnType<typeof import("./scene.ts").buildScene>>, lap: Lap, name: string) {
  const { x0, y0, wide } = lap, kind = new Uint8Array(wide * lap.high), high = new Int16Array(wide * lap.high), near = new Set<number>(), posts: Post[] = [];
  const mine = (x: number, y: number) => x > GX + 60 && x < GX + SPAN_X - 60 && y > GY + 60 && y < GY + SPAN_Y - 60;
  for (const [x, y] of lap.line) if (mine(x, y)) for (let j = -AROUND * FINE; j <= AROUND * FINE; j++) for (let i = -AROUND * FINE; i <= AROUND * FINE; i++) near.add(cell(lap, x, y) + j * wide + i);
  for (const k of near) {
    const x = x0 + ((k % wide) + 0.5) / FINE, y = y0 + (Math.floor(k / wide) + 0.5) / FINE, c = scene.cls[Math.floor((y - GY) * G) * GW + Math.floor((x - GX) * G)];
    kind[k] = DRIVEN.has(c) ? ROAD : WALKED.has(c) ? KERB : NONE; high[k] = Math.round(scene.heightAt(x, y) * 100);
  }
  for (const s of scene.shapes) {
    if (s.k !== "prism" || !mine(...s.pts[0]) || Math.abs(area(s.pts)) < 1.5) continue;
    const u = s.pts.map((p, i): [number, P] => { const q = s.pts[(i + 1) % s.pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [l, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]]; }).sort((a, b) => b[0] - a[0])[0][1];
    const a = s.pts.map(p => p[0] * u[0] + p[1] * u[1]), b = s.pts.map(p => p[1] * u[0] - p[0] * u[1]), m = (Math.max(...a) + Math.min(...a)) / 2, n = (Math.max(...b) + Math.min(...b)) / 2, x = m * u[0] - n * u[1], y = m * u[1] + n * u[0];
    const g = scene.heightAt(x, y), half: P = [(Math.max(...a) - Math.min(...a)) / 2, (Math.max(...b) - Math.min(...b)) / 2];
    if (kind[cell(lap, x, y)] === ROAD && s.b < g + 1 && s.t > g + 0.5 && half[0] < 6) posts.push([x, y, ...u, ...half]);
  }
  await Promise.all([writeFile(`${PARTS}/race-kind-${name}.bin`, kind), writeFile(`${PARTS}/race-high-${name}.bin`, new Uint8Array(high.buffer)), writeFile(`${PARTS}/race-posts-${name}.json`, JSON.stringify(posts))]);
}

/** The middle of the road, its edges and its height, all the way round. */
async function lay(lap: Lap) {
  const kind = new Uint8Array(lap.wide * lap.high), high = new Int16Array(lap.wide * lap.high), start = CIRCUITS[lap.id].line, posts: Post[] = [];
  for (const s of inSection(lap)) {
    const k = await readFile(`${PARTS}/race-kind-${lap.id}-${s}.bin`), h = new Int16Array(new Uint8Array(await readFile(`${PARTS}/race-high-${lap.id}-${s}.bin`)).buffer);
    k.forEach((v, i) => { if (v && !kind[i]) { kind[i] = v; high[i] = h[i]; } });
    for (const p of JSON.parse(await readFile(`${PARTS}/race-posts-${lap.id}-${s}.json`, "utf8")) as Post[]) if (!posts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.6)) posts.push(p);
  }
  const at = (x: number, y: number) => cell(lap, x, y);
  // rows of parked cars are no part of the road; what stands alone is something to drive round
  const row = posts.map(p => posts.filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 6.5).length > 2), alone = posts.filter((_, i) => !row[i]);
  posts.forEach(([x, y, ux, uy, long, wide], i) => { if (row[i]) for (let p = -long - 0.3; p <= long + 0.3; p += 0.25) for (let q = -wide - 0.6; q <= wide + 0.6; q += 0.25) kind[at(x + ux * p - uy * q, y + uy * p + ux * q)] = NONE; });
  const round = <T>(l: T[], i: number) => l[(i + l.length * 9) % l.length];
  /** A closed line smoothed over `r` points to each side and cut anew into equal steps. */
  const even = (l: P[], r: number) => {
    const s = l.map((_, i): P => { let x = 0, y = 0, w = 0; for (let k = -r; k <= r; k++) { const q = round(l, i + k), g = r + 1 - Math.abs(k); x += q[0] * g; y += q[1] * g; w += g; } return [x / w, y / w]; }), out: P[] = [];
    walk([...s, s[0]], STEP, 0, (x, y) => out.push([x, y])); if (Math.hypot(out[0][0] - out.at(-1)![0], out[0][1] - out.at(-1)![1]) < STEP * 0.6) out.pop();
    return out;
  };
  /** Opened: narrower than the road only where it stays so for a while, so that side streets don't count. */
  const settle = (v: number[], r: number) => { const least = v.map((_, i) => Math.min(...Array.from({ length: 2 * r + 1 }, (_, k) => round(v, i + k - r)))); return least.map((_, i) => Math.max(...Array.from({ length: 2 * r + 1 }, (_, k) => round(least, i + k - r)))); };
  const soft = (v: number[], r: number) => v.map((_, i) => { let s = 0; for (let k = -r; k <= r; k++) s += round(v, i + k); return s / (2 * r + 1); });
  let line = even(lap.line, 3), left: number[] = [], right: number[] = [];
  for (let pass = 0; pass < 7; pass++) {
    const way = line.map((_, i): P => { const a = round(line, i - 1), b = round(line, i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    const edge = (i: number, side: 1 | -1, from: number) => { let kerb = 0, t = from; for (; Math.abs(t) < 11; t += side * 0.25) { const c = kind[at(line[i][0] + way[i][1] * t, line[i][1] - way[i][0] * t)]; if (c === KERB) kerb += 0.25; else if (c !== ROAD) break; if (kerb > 0.9) break; } return t; };
    const on = line.map(([x, y], i) => { for (let t = 0; t < 8; t += 0.25) for (const s of [1, -1]) if (kind[at(x + way[i][1] * t * s, y - way[i][0] * t * s)] === ROAD) return t * s; return 0; });
    left = settle(line.map((_, i) => -edge(i, -1, on[i])), 9); right = settle(line.map((_, i) => edge(i, 1, on[i])), 9);
    if (pass === 6) break;
    const off = soft(left.map((l, i) => clamp((clamp(right[i], -8, 8) - clamp(l, -8, 8)) / 2, -4, 4)), 5);
    line = even(line.map(([x, y], i): P => [x + way[i][1] * off[i] * 0.8, y - way[i][0] * off[i] * 0.8]), 3);
  }
  // wide enough for a car, and drawing in gently enough not to be run into
  left = soft(left, 3); right = soft(right, 3);
  line.forEach((_, i) => { const more = Math.max(0, LEAST - left[i] - right[i]) / 2; left[i] += more; right[i] += more; });
  for (const side of [left, right]) for (let i = side.length * 2; i--;) side[i % side.length] = Math.min(side[i % side.length], round(side, i + 1) + STEP * 0.4);
  // it begins at the start line
  const nearest = line.reduce((a, [x, y], i) => { const d = Math.hypot(x - start[0], y - start[1]); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
  for (const l of [line, left, right] as unknown[][]) l.push(...l.splice(0, nearest));
  const z = soft(line.map(([x, y]) => high[at(x, y)] / 100), 3);
  /** Where one could drive on out of the circuit: there a barrier stands. */
  const walls = line.flatMap(([x, y], i) => ([0, 1] as const).flatMap((side): [number, 0 | 1][] => {
    const a = round(line, i - 1), b = round(line, i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), out = (m: number) => { const o = side ? right[i] + m : -left[i] - m; return kind[at(x + ((b[1] - a[1]) / l) * o, y - ((b[0] - a[0]) / l) * o)] === ROAD; };
    return out(0.8) && out(2.6) ? [[i, side]] : [];
  }));
  const near = alone.filter(p => line.some(([x, y], i) => Math.hypot(x - p[0], y - p[1]) < Math.max(left[i], right[i]) + 1));
  const cm = (v: number) => Math.round(v * 100) / 100;
  await writeFile(`${OUT}/race/${lap.id}.json`, JSON.stringify({ step: STEP, line: line.flatMap(([x, y], i) => [x, y, z[i], left[i], right[i]].map(cm)), posts: near.map(p => p.map(cm)), walls }));
  console.log(`${lap.id}: ${line.length} points, ${Math.min(...left.map((l, i) => l + right[i])).toFixed(1)} to ${Math.max(...left.map((l, i) => l + right[i])).toFixed(1)} m wide, ${Math.min(...z).toFixed(0)} to ${Math.max(...z).toFixed(0)} m high, ${near.length} posts, ${walls.length} barriers`);
}

const laps = await mapped();
if (process.env.SECTION) await look(Number(process.env.SECTION));
else {
  for (const s of new Set(laps.flatMap(l => [...inSection(l)]))) if (process.argv[2] !== "again" || laps.some(l => inSection(l).has(s) && !existsSync(`${PARTS}/race-kind-${l.id}-${s}.bin`))) {
    const [code] = await once(spawn(process.execPath, [import.meta.filename], { env: { ...process.env, SECTION: String(s) }, stdio: "inherit" }), "exit") as [number];
    if (code) throw new Error(`section ${s} failed`);
  }
  await mkdir(`${OUT}/race`, { recursive: true });
  for (const l of laps) await lay(l);
}
