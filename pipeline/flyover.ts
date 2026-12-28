// Roads and tracks that cross over others: viaducts on concrete piers, and the banks of earth that lead up to them. In the west
// Akdeniz Bulvarı over the D400; round the university Dumlupınar, Gazi and Hürriyet, the D400 itself and the ring road's junction, and the ring road over the Çandır; in the north the junctions of the D400 with the roads to Isparta, to the airport and to Aksu, and the road that crosses it by Expo's grounds.
import { CP, GX, GY, SP, TH, TW, type P } from "./geo.ts";
import { clamp, smooth, walk } from "./grid.ts";

/** OpenStreetMap ways on a viaduct, the stretches between two of them, and a slip road below that needs no cutting. */
export const BRIDGES = new Set([676800217, 676800220, 690856144, 690856147, 675662282,
  533671121, 533671123, 655243981, 655243982, 435002141, 533663364, 533663367, 533665767, 533665769, 1487631235, 1487631241, 85514582, 85514609, 81989973, 81989975,
  1414047015, 1414047016, 82238023, 82238045, 534021918, 534021920, 1545408737, 1545408738, 1545407321, 1545407324, 1576507922, 1545406162,
  321793910, 321793911, 1092178475, 1092178477, 461756439, 461756445]);
/** The one ramp that crosses over another bridge, and how much higher it goes. */
export const TOP = 1545406162;
const HIGHER = 6;
/** Where the roads climb: middle and radius, and all of the north. */
const JUNCTIONS: [number, number, number][] = [[-5980, -8160, 420], [-3550, -990, 640], [-4935, -725, 520], [-3970, -100, 300], [-2935, 1138, 420], [-7250, -2230, 520], [-6620, -1790, 330], [-6490, -5560, 300]];
export const climbs = ([x, y]: P) => (x > -1200 && y > 3000) || JUNCTIONS.some(j => Math.hypot(x - j[0], y - j[1]) < j[2]);
const BETWEEN = new Set([676800216, 690856148, 719086953, 1092178474, 1092178476]);
export const SLIP = 948070114;
const HIGH = 6.5, RAMP = 130, BANK = 1.6;   // metres up, metres of road to get there, and how far a bank runs out for each metre of its height

interface Road { id: number; nodes: number[]; p: P[]; width: number }
/** A road on a bridge: its line, half the deck's width, and how high it lies along the way. */
export interface Deck { p: P[]; half: number; high(at: number): number }

/** Is a spot on a road below under one of the decks, or out of sight behind it? */
export const hider = (covered: Uint8Array, ter: Float32Array) => (x: number, y: number) => {
  const cell = (x: number, y: number) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix < 0 || iy < 0 || ix >= TW || iy >= TH ? -1 : iy * TW + ix; }, here = cell(x, y);
  if (here < 0) return false;
  if (covered[here]) return true;
  for (let d = 0.5; d < 7; d += 0.5) { const j = cell(x, y - d); if (j >= 0 && covered[j] && ter[j] - ter[here] > (d * SP) / CP) return true; }
  return false;
};

/** Raises the ground under the viaducts and along every road that leads up to one. `road` tells the ground other roads use;
 * `on` which ways are bridges, `high` whether one is up at its full height at a point: a tramway may climb on the bridge itself. */
export function liftRoads(roads: Road[], ter: Float32Array, road: (x: number, y: number) => boolean, on = BRIDGES, high = (id: number, _p: P) => on.has(id) || BETWEEN.has(id)) {
  const was = ter.slice(), decks: Deck[] = [], rise = new Map<number, (at: number) => number>(), covered = new Uint8Array(TW * TH), topped = new Uint8Array(TW * TH);
  const cell = (x: number, y: number) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix < 0 || iy < 0 || ix >= TW || iy >= TH ? -1 : iy * TW + ix; };
  const ground = (x: number, y: number) => was[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)];

  // how far every junction is from the nearest viaduct, by road
  const far = new Map<number, number>(), steps = new Map<number, [number, number][]>(), queue: number[] = [];
  for (const r of roads) for (let i = 0; i + 1 < r.p.length; i++) {
    const l = Math.hypot(r.p[i + 1][0] - r.p[i][0], r.p[i + 1][1] - r.p[i][1]);
    for (const [a, b] of [[r.nodes[i], r.nodes[i + 1]], [r.nodes[i + 1], r.nodes[i]]]) { if (!steps.has(a)) steps.set(a, []); steps.get(a)!.push([b, l]); }
  }
  for (const r of roads) for (const [i, n] of r.nodes.entries()) if (!far.has(n) && high(r.id, r.p[i])) { far.set(n, 0); queue.push(n); }
  while (queue.length) { const n = queue.shift()!, d = far.get(n)!; for (const [m, l] of steps.get(n)!) if (d + l < RAMP && d + l < (far.get(m) ?? Infinity)) { far.set(m, d + l); queue.push(m); } }

  for (const r of roads.toSorted((a, b) => Number(a.id === TOP) - Number(b.id === TOP))) {
    const sums = [0]; for (let i = 1; i < r.p.length; i++) sums.push(sums[i - 1] + Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]));
    const base0 = (at: number) => { let i = 1; while (i < sums.length - 1 && sums[i] < at) i++; return HIGH * (1 - smooth(0, RAMP, Math.min((far.get(r.nodes[i - 1]) ?? RAMP) + at - sums[i - 1], (far.get(r.nodes[i]) ?? RAMP) + sums[i] - at))); };
    const up = r.id === TOP ? (at: number) => base0(at) + HIGHER * smooth(0, RAMP, Math.min(at, sums.at(-1)! - at)) : base0;
    const line: [number, number, number, number, number][] = [];
    walk(r.p, 0.5, 0, (x, y, dx, dy, at) => line.push([x, y, dx, dy, at]));
    if (!line.some(q => up(q[4]) > 0.1)) continue;
    rise.set(r.id, up);
    const base = line.map(q => ground(q[0], q[1])), run = [0]; for (const h of base) run.push(run.at(-1)! + h);
    const level = (i: number) => { const a = Math.max(0, i - 40), b = Math.min(base.length, i + 41); return (run[b] - run[a]) / (b - a) + up(line[i][4]); };
    const bridge = on.has(r.id), half = r.width / 2 + 1.3;
    if (bridge) decks.push({ p: r.p, half, high: at => level(clamp(Math.round(at * 2), 0, line.length - 1)) });
    line.forEach(([x, y, dx, dy, at], i) => {
      const h = level(i), out = bridge ? half : half + up(at) * BANK;
      if (up(at) < 0.05) return;
      for (let o = -out; o <= out; o += 0.5) {
        const px = x - dy * o, py = y + dx * o, j = cell(px, py), past = Math.abs(o) - half;
        if (j < 0 || (past > 0 && road(px, py))) continue;
        ter[j] = Math.max(ter[j], h - Math.max(0, past) / BANK);
        if (bridge) { covered[j] = 1; if (r.id === TOP) topped[j] = 1; }
      }
    });
  }
  return { decks, rise, below: hider(covered, ter), /** Does the highest ramp pass over this spot of another road? */ overhead: (id: number, x: number, y: number) => { const j = cell(x, y); return id !== TOP && j >= 0 && topped[j] === 1; }, decked: (x: number, y: number) => { const j = cell(x, y); return j >= 0 && covered[j] === 1; } };
}
