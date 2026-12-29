// What The Land of Legends is made of again and again: rock cast in concrete, roller-coaster track, water slides in many colours, sails of cloth,
// colonnades. Heights are metres above the ground there, unless they say otherwise.
import type { P } from "../geo.ts";
import { area, centroid, hash, inside, nearestEdge, near, walk } from "../grid.ts";
import type { Stage } from "../kundu/resort.ts";
import { plain } from "../dumlupinar.ts";
import { pick } from "../props.ts";
import { Roof, Tex, Wall } from "../shapes.ts";

export type P3 = [number, number, number];
/** A point of a track: x, y, height, and how far it leans over to the right there, in degrees; or, in a loop, which way is up for the riders. */
export type Rail = [number, number, number] | [number, number, number, number] | [number, number, number, number, number, number];
/** The red rock of the park: lit faces, faces in shade. */
export const ROCK = [0xc98f62, 0xb87d52, 0xd9a676, 0xa86f48, 0xc4875a, 0xe0b488];
/** The grey-brown rock of Waterfly and Masha's land. */
export const STONE = [0xb9a68c, 0xa6937a, 0xcbb99e, 0x94826b];
/** The white of the avenue and the hotels, and of what lies in shade on them. */
export const IVORY = 0xf3ecdd, CREAM = 0xe9dfca;

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k], sum = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit3 = (a: P3): P3 => mul(a, 1 / (Math.hypot(...a) || 1));

/** Points of a round loop for `coaster`: in at `q` (x, y, height) along `u`, `r` its radius, out `shift` metres to the left of where it began. */
export function loop(q: P3, u: P, r: number, shift = 3, n = 28): Rail[] {
  return Array.from({ length: n + 1 }, (_, k): Rail => { const a = (k / n) * 6.2832, f = Math.sin(a) * r, s = (shift * k) / n; return [q[0] + u[0] * f - u[1] * s, q[1] + u[1] * f + u[0] * s, q[2] + r - Math.cos(a) * r, -u[0] * Math.sin(a), -u[1] * Math.sin(a), Math.cos(a)]; });
}

export function parkKit(s: Stage) {
  const { add, box, prism, turn, heightAt, bend, on } = s;
  /** A bar from one point to another, heights above the sea; `neon`: it shines at night. */
  const bar = (a: P3, b: P3, r: number, c: number, neon?: number, r1 = r) => { if (on([a[0], a[1]])) add({ k: "limb", from: a, to: b, r0: r, r1, c, airy: r < 0.3, dark: neon === undefined, neon }); };
  /** A piece of cloth or a pane between three or four corners, heights above the sea. */
  const sail = (p: P3[], c: number, o: { neon?: number; thick?: number; airy?: boolean } = {}) => {
    for (const t of p.length > 3 ? [[p[0], p[1], p[2]], [p[0], p[2], p[3]]] : [p]) {
      let q = t as P3[]; if (area(q.map((v): P => [v[0], v[1]])) < 0) q = [...q].reverse();
      const n = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (Math.abs(n[2]) < 1e-6 || !on([q[0][0], q[0][1]])) continue;
      const a = -n[0] / n[2], b = -n[1] / n[2], top = Math.max(...q.map(v => v[2])); prism(q.map((v): P => [v[0], v[1]]), Math.min(...q.map(v => v[2])) - (o.thick ?? 0.15), top, { roof: Roof.SLAB, wall: Wall.PLAIN, wc: c, rc: c, plane: [a, b, q[0][2] - a * q[0][0] - b * q[0][1]], bright: true, airy: o.airy, neon: o.neon });
    }
  };
  return {
    bar, sail,
    /** A smooth track through a few points, heights above the ground at the first: two rails, sleepers, and what carries them. `beam`: one tube below them ("tube"), a lattice of four ("lattice") or none.
     * `bent`: a leg under it every so many metres, 0 for none (draw those with `leg`); it stands on the ground below, so keep `skip` where nothing may stand. Returns the smoothed points, heights above the sea. */
    coaster(l: Rail[], o: { rail: number; beam?: "tube" | "lattice" | "none"; spine?: number; leg?: number; gauge?: number; deep?: number; bent?: number; neon?: number; r?: number; smooth?: number; skip?(q: P): boolean }): P3[] {
      const g = heightAt(l[0][0], l[0][1]), n = o.smooth ?? 5, gauge = (o.gauge ?? 1.3) / 2, deep = o.deep ?? 1.1, r = o.r ?? 0.14, spine = o.spine ?? o.rail, pts: P3[] = [], ups: P3[] = [];
      const c = bend(l.map((q): P3 => [q[0], q[1], q[2]]), n), last = l.length - 1;
      c.forEach((q, i) => {
        const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], t = unit3(sub(b, a)), k = Math.min(last, i / n), i0 = Math.floor(k), i1 = Math.min(last, i0 + 1), f = k - i0, own = (v: Rail): P3 | null => (v.length === 6 ? [v[3], v[4], v[5]] : null), lean = (v: Rail) => (v.length === 4 ? v[3] : 0);
        const ua = own(l[i0]), ub = own(l[i1]); let up: P3;
        if (ua || ub) up = unit3(sum(mul(ua ?? [0, 0, 1], 1 - f), mul(ub ?? [0, 0, 1], f))); else { const side = unit3(cross(t, [0, 0, 1])), flat = cross(side, t), w = ((lean(l[i0]) * (1 - f) + lean(l[i1]) * f) * Math.PI) / 180; up = unit3(sum(mul(flat, Math.cos(w)), mul(side, Math.sin(w)))); }
        pts.push([q[0], q[1], q[2] + g]); ups.push(up);
      });
      let run = 0, stood = 0;
      for (let i = 0; i + 1 < pts.length; i++) {
        const p = pts[i], q = pts[i + 1], t = unit3(sub(q, p)), d = Math.hypot(...sub(q, p)), s0 = unit3(cross(t, ups[i])), s1 = unit3(cross(t, ups[i + 1])), low = (v: P3, up: P3, side: P3, e: number): P3 => sum(sum(v, mul(up, -deep)), mul(side, e));
        for (const e of [-gauge, gauge]) bar(sum(p, mul(s0, e)), sum(q, mul(s1, e)), r, o.rail, o.neon);
        if (o.beam === "lattice") for (const e of [-gauge * 0.8, gauge * 0.8]) { bar(low(p, ups[i], s0, e), low(q, ups[i + 1], s1, e), r, spine); bar(sum(p, mul(s0, e)), low(q, ups[i + 1], s1, e), r * 0.6, spine); } else if (o.beam !== "none") bar(low(p, ups[i], s0, 0), low(q, ups[i + 1], s1, 0), r * 1.7, spine);
        for (; run < d; run += 1.6) { const m = sum(p, mul(t, run)); bar(sum(m, mul(s0, -gauge)), sum(m, mul(s0, gauge)), r * 0.7, o.rail); if (o.beam !== "none") bar(m, low(m, ups[i], s0, 0), r * 0.6, spine); } run -= d;
        stood += Math.hypot(q[0] - p[0], q[1] - p[1]); const w = o.bent ?? 0;
        if (w && stood > w && ups[i][2] > 0.35 && !o.skip?.([p[0], p[1]])) { stood = 0; const z = heightAt(p[0], p[1]), h = p[2] - deep - z; if (h > 0.6) bar([p[0], p[1], z - 0.3], [p[0], p[1], p[2] - deep], Math.min(0.42, 0.16 + h * 0.008), o.leg ?? spine); }
      }
      return pts;
    },
    /** A bent under a high track: two legs spread `wide` metres apart along `u`, meeting at `q` (height above the sea), tied across once in a while. */
    leg(q: P3, u: P, wide: number, c: number, r = 0.42) { const foot = [-1, 1].map((e): P3 => { const x = q[0] + (u[0] * wide * e) / 2, y = q[1] + (u[1] * wide * e) / 2; return [x, y, heightAt(x, y) - 0.3]; }); for (const f of foot) bar(q, f, r, c); for (const t of [0.4, 0.72]) if (q[2] - foot[0][2] > 14) bar(sum(q, mul(sub(foot[0], q), t)), sum(q, mul(sub(foot[1], q), t)), r * 0.6, c); },
    /** A water slide in one or many colours, through [x, y, height]: every `each` metres the next colour. A trough, or a tube; posts every `post` metres in `legs`' colour. */
    flume(l: P3[], w: number, colours: number[], o: { tube?: boolean; each?: number; post?: number; legs?: number; smooth?: number; neon?: number; water?: boolean } = {}) {
      const p = bend(l, o.smooth ?? 6), g = heightAt(p.at(-1)![0], p.at(-1)![1]); let at = 0, stood = 0;
      for (let i = 0; i + 1 < p.length; i++) {
        const [x0, y0, z0] = p[i], [x1, y1, z1] = p[i + 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.03) continue; const u: P = [(x1 - x0) / d, (y1 - y0) / d], c = colours[Math.floor(at / (o.each ?? 4)) % colours.length], z = g + (z0 + z1) / 2, x = (x0 + x1) / 2, y = (y0 + y1) / 2;
        if (o.tube) bar([x0, y0, g + z0 + w / 2], [x1, y1, g + z1 + w / 2], w / 2, c, o.neon);
        else { box(x, y, u, d + 0.3, w, z, z + 0.3, plain(c)); for (const e of [-w / 2, w / 2]) box(x - u[1] * e, y + u[0] * e, u, d + 0.3, 0.24, z + 0.2, z + 0.8, plain(c)); if (o.water !== false) box(x, y, u, d + 0.25, w * 0.36, z + 0.3, z + 0.36, plain(0xcfeef2)); }
        at += d; stood += d; if (stood > (o.post ?? 7) && (z0 + z1) / 2 > 1.6) { stood = 0; bar([x0, y0, heightAt(x0, y0) - 0.2], [x0, y0, g + z0], 0.2, o.legs ?? 0xdfe3e4); }
      }
    },
    /** A mountain of cast rock over an outline: it climbs from the edge inwards to `high` metres in blocks, tall ribs beside low ones; `steep`: how fast; `fall`: a share of its blocks left out near the edge.
     * `at`: how high at most round a point, for peaks and saddles. */
    crag(p: P[], high: number, seed: number, o: { tones?: number[]; steep?: number; size?: number; at?(x: number, y: number): number } = {}) {
      const tones = o.tones ?? ROCK, step = o.size ?? Math.max(1.5, Math.min(3.4, high * 0.13)), xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = centroid(p), g = heightAt(...m);
      for (let y = Math.max(...ys), j = 0; y >= Math.min(...ys); y -= step * 0.8, j++) for (let x = Math.min(...xs) + (j % 2) * step * 0.5; x <= Math.max(...xs); x += step) {
        const k = Math.round(x * 13) * 31 + Math.round(y * 11), px = x + (hash(k, seed, 1) - 0.5) * step * 0.7, py = y + (hash(k, seed, 2) - 0.5) * step * 0.7; if (!inside(p, px, py)) continue; nearestEdge(p, px, py);
        const top = Math.min(high, o.at?.(px, py) ?? high), h = Math.min(top, 0.8 + near.d * (o.steep ?? 2.4)) * (0.72 + hash(k, seed, 3) * 0.34), r = step * (0.62 + hash(k, seed, 4) * 0.3), n = 5 + Math.floor(hash(k, seed, 5) * 3), c = pick(tones, hash(k, seed, 6)), turnBy = hash(k, seed, 7) * 6;
        const ring = (f: number): P[] => Array.from({ length: n }, (_, i): P => { const a = turnBy + (i / n) * 6.2832, q = r * f * (0.82 + hash(k, i, 8) * 0.34); return [px + Math.cos(a) * q, py + Math.sin(a) * q]; });
        prism(ring(1), g - 0.6, g + h * 0.72, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: c }); prism(ring(0.62), g + h * 0.7, g + h, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: pick(tones, hash(k, seed, 9)) });
      }
    },
    /** A bank of rock along a line, about `h` high and `w` wide. */
    ledge(l: P[], h: number, w: number, seed: number, tones: number[] = ROCK) { walk(l, w * 0.55, 0, (x, y, _dx, _dy, at) => { const k = Math.round(at * 7) + seed, r = w * (0.42 + hash(k, 11) * 0.22), n = 6, g = heightAt(x, y), t = h * (0.6 + hash(k, 12) * 0.6), c = pick(tones, hash(k, 13)); if (!on([x, y])) return; prism(Array.from({ length: n }, (_, i): P => { const a = hash(k, 14) * 6 + (i / n) * 6.2832, q = r * (0.8 + hash(k, i, 15) * 0.4); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), g - 0.5, g + t, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: pick(tones, hash(k, 16)) }); }); },
    /** Columns along a line with a beam over them, `h` metres high in all; `deep`: how broad the beam is. */
    colonnade(l: P[], h: number, o: { gap?: number; r?: number; c?: number; deep?: number; beam?: number; roof?: number } = {}) { const c = o.c ?? IVORY, beam = o.beam ?? 1.1, w = o.deep ?? 1.4; walk(l, o.gap ?? 4, 0, (x, y) => { if (!on([x, y])) return; const g = heightAt(x, y); turn(x, y, [[g, (o.r ?? 0.42) * 1.4], [g + 0.5, (o.r ?? 0.42) * 1.4], [g + 0.55, o.r ?? 0.42], [g + h - beam - 0.5, (o.r ?? 0.42) * 0.86], [g + h - beam, (o.r ?? 0.42) * 1.4]], c, Tex.FLUTES); }); walk(l, 2, 1, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.06, w, g + h - beam, g + h, plain(c, o.roof ?? c)); }); },
    /** A round tent or canopy sewn from strips of two or more colours, on a mast. */
    marquee([x, y]: P, r: number, eave: number, top: number, gores: number[], neon?: number) { const g = heightAt(x, y); for (let k = 0; k < 8; k++) { const a = k * 0.785; bar([x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94, g], [x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94, g + eave], 0.1, 0xf4f1ea); } add({ k: "lathe", x, y, prof: [[g + eave - 0.4, r], [g + eave, r], [g + eave + (top - eave) * 0.4, r * 0.5], [g + top, 0.15]], tex: Tex.PLAIN, c: gores[0], gores, seed: Math.round(x + y), neon }); },
  };
}
