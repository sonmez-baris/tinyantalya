// The lanes cars and trams keep to, as the viewer unpacks them (src/lanes.ts): only the points a line needs, in quarters of a pixel from the
// one before, and how far the light on it stays as it is.
import { deflateRawSync } from "node:zlib";
import type { Route } from "./shapes.ts";

const OFF = 0.3;   // pixels a line may pass beside a point left out
const FINE = 4;    // steps to a pixel

/** A section's stretch of a lane: every point with its number, map pixels and light. */
export interface Lane { key: string; kind: "car" | "tram"; from: number; to: number; way: number; pts: [number, number, number, number][] }

/** A traffic light: where it stands, in map pixels, and the ways that come by it. */
export interface Signal { at: [number, number]; ways: number[] }
const TOGETHER = 210, BEFORE = 48;   // map pixels: lights no further apart belong to one junction, and cars wait so far before the first of them

/** Where a lane's cars wait for the lights: at the edge of every junction that has any, unless the lane begins inside it. Which light, as twice the junction's
 * own number, one more for the road that crosses the first. */
function waiting(signals: Signal[], squash: number): (r: { way: number; pts: number[] }) => [number, number][] {
  const apart = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / squash), left = new Set(signals), junctions: { at: [number, number]; r: number; ways: Set<number>; along: [number, number] | null }[] = [];
  for (const s of left) {
    const all = [s]; left.delete(s);
    for (const a of all) for (const b of left) if (apart(a.at, b.at) < TOGETHER) { all.push(b); left.delete(b); }
    const at: [number, number] = [0, 1].map(k => all.reduce((sum, a) => sum + a.at[k], 0) / all.length) as [number, number];
    junctions.push({ at, r: Math.max(...all.map(a => apart(a.at, at))) + BEFORE, ways: new Set(all.flatMap(a => a.ways)), along: null });
  }
  return ({ way, pts }) => {
    const n = pts.length / 3, p = (i: number): [number, number] => [pts[i * 3], pts[i * 3 + 1]], out: [number, number][] = [];
    junctions.forEach((j, k) => {
      if (!j.ways.has(way) && apart(p(n - 1), j.at) > j.r) return;   // it goes over or under them, or past
      for (let i = 1, gone = 0; i < n; i++) {
        gone += apart(p(i - 1), p(i));
        if (apart(p(i), j.at) > j.r || apart(p(i - 1), j.at) <= j.r) continue;
        const a = p(Math.max(0, i - 4)), b = p(i), long = apart(a, b), way: [number, number] = [(b[0] - a[0]) / long, (b[1] - a[1]) / squash / long];
        j.along ??= way;
        out.push([gone, k * 2 + Number(Math.abs(way[0] * j.along[0] + way[1] * j.along[1]) < Math.SQRT1_2)]);
        return;
      }
    });
    return out.sort((a, b) => a[0] - b[0]);
  };
}

/** The sections' lanes sewn at the seams, each knowing where one can go on and where one waits for the lights. */
export function sewn(lanes: Lane[], old: (way: number) => boolean, busy: (way: number) => boolean, signals: Signal[], squash: number): Route[] {
  // lanes: a way's points from every section it crosses, cut only where some are missing
  const whole = new Map<string, Lane>();
  for (const l of lanes) { const w = whole.get(l.key); if (w) { w.pts.push(...l.pts); w.from ||= l.from; w.to ||= l.to; } else if (l.kind === "car" || l.key.endsWith("/0")) whole.set(l.key, l); }
  const last = new Map<number, number>();   // the number of a way's last point: a lane that stops short of it, or starts late, leads nowhere
  for (const l of whole.values()) for (const [i] of l.pts) last.set(l.way, Math.max(last.get(l.way) ?? 0, i));
  const routes: { kind: Route["kind"]; pts: number[]; from: number; to: number; way: number }[] = [];
  for (const l of whole.values()) {
    l.pts.sort((a, b) => a[0] - b[0]);
    let pts: number[] = [], from = l.pts[0][0] === 0 ? l.from : -1e6, before = l.pts[0][0] - 1;
    const flush = (to: number) => { if (pts.length >= 12) routes.push({ kind: l.kind, pts, from, to, way: l.way }); pts = []; from = -routes.length - 1; };
    for (const [i, x, y, lit] of l.pts) { if (i === before) continue; if (i !== before + 1) flush(-routes.length - 1e6); pts.push(x, y, lit); before = i; }
    flush(before > last.get(l.way)! - 3 ? l.to : -1e6);
  }
  // a tram runs the length of its line, so its track is one route from end to end
  const tracks = new Map(routes.filter(r => r.kind === "tram" && r.from > 0).map(r => [r.from, r])), joined = new Set<typeof routes[number]>();
  for (const r of routes) if (r.kind === "tram" && !joined.has(r)) for (let next = tracks.get(r.to); next && next !== r && !joined.has(next); next = tracks.get(r.to)) { joined.add(next); r.pts = r.pts.concat(next.pts); r.to = next.to; }
  for (let i = routes.length - 1; i >= 0; i--) if (joined.has(routes[i])) routes.splice(i, 1);
  const starts = new Map<number, number[]>();
  routes.forEach((r, i) => { if (r.kind === "car" && r.from > 0) starts.set(r.from, [...(starts.get(r.from) ?? []), i]); });
  /** Where a car can go on: into every other road that starts here, in the lane nearest its own. */
  const onward = (r: typeof routes[number]) => {
    const best = new Map<number, [number, number]>();
    for (const i of starts.get(r.to) ?? []) { const o = routes[i], d = Math.hypot(o.pts[0] - r.pts.at(-3)!, o.pts[1] - r.pts.at(-2)!), was = best.get(o.way); if (o.way !== r.way && (!was || d < was[1])) best.set(o.way, [i, d]); }
    return [...best.values()].map(b => b[0]);
  };
  const halts = waiting(signals, squash);
  return routes.map(r => ({ kind: r.kind, pts: r.pts, old: r.kind === "tram" && old(r.way), busy: r.kind === "car" && busy(r.way), next: r.kind === "car" ? onward(r) : [], halts: r.kind === "car" ? halts(r) : [] }));
}

/** Which of the points x, y, light a line needs. */
function needed(p: number[]): number[] {
  const n = p.length / 3, keep = new Set([0, n - 1]), todo: [number, number][] = [[0, n - 1]];
  for (let s = todo.pop(); s; s = todo.pop()) {
    const [a, b] = s, ax = p[a * 3], ay = p[a * 3 + 1], ux = p[b * 3] - ax, uy = p[b * 3 + 1] - ay, long = ux * ux + uy * uy || 1;
    let worst = OFF, at = -1;
    for (let i = a + 1; i < b; i++) { const x = p[i * 3] - ax, y = p[i * 3 + 1] - ay, t = Math.min(1, Math.max(0, (x * ux + y * uy) / long)), d = Math.hypot(x - ux * t, y - uy * t); if (d > worst) { worst = d; at = i; } }
    if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); }
  }
  return [...keep].sort((a, b) => a - b);
}

/** `squash`: how much lower the drawing makes things that lie on the ground; lengths along a lane are measured without it. */
export function packed(routes: Route[], squash: number): Buffer {
  const out: number[] = [];
  const put = (n: number) => { for (; n > 127; n = Math.floor(n / 128)) out.push((n % 128) + 128); out.push(n); }, signed = (n: number) => put(n < 0 ? -2 * n - 1 : 2 * n);
  put(routes.length);
  for (const { kind, pts, next, old, busy, halts } of routes) {
    const keep = needed(pts);
    put((kind === "tram" ? 1 : 0) + (old || busy ? 2 : 0)); put(keep.length);
    let x = 0, y = 0;
    for (const i of keep) { const nx = Math.round(pts[i * 3] * FINE), ny = Math.round(pts[i * 3 + 1] * FINE); signed(nx - x); signed(ny - y); x = nx; y = ny; }
    // the light: how it begins, then how many pixels on it changes, and into what
    const turns: number[] = [];
    let gone = 0, from = 0;
    for (let i = 1; i < pts.length / 3; i++) { gone += Math.hypot(pts[i * 3] - pts[i * 3 - 3], (pts[i * 3 + 1] - pts[i * 3 - 2]) / squash); if (pts[i * 3 + 2] !== pts[i * 3 - 1]) { turns.push(Math.round(gone) - from, pts[i * 3 + 2]); from = Math.round(gone); } }
    put(pts[2]); put(turns.length / 2); turns.forEach(put);
    put(next.length); next.forEach(put);
    put(halts.length); for (const [at, light] of halts) { put(Math.round(at)); put(light); }
  }
  return deflateRawSync(new Uint8Array(out), { level: 9 });
}
