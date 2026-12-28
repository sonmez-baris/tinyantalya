// What the files that build the city by hand share: a kit of drawing calls, and a few larger pieces made with it.
import type { P } from "./geo.ts";
import { area, disc, hash, inside, offset, slice } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof, Tex, Wall, type Prism, type Shape } from "./shapes.ts";

export interface Kit {
  add(s: Shape): void;
  box(x: number, y: number, along: P, l: number, w: number, b: number, t: number, o?: Partial<Prism>): void;
  heightAt(x: number, y: number): number;
  paint(p: P[], c: number, only?: (old: number) => boolean): void;
}

/** How far a point is along the unit vector u. */
export const dot = (q: P, u: P) => q[0] * u[0] + q[1] * u[1];
/** How far an outline goes along u. */
export const along = (p: P[], u: P) => Math.max(...p.map(q => dot(q, u)));
/** The outline without its tiny steps, so that it can be drawn inwards. */
export const simple = (p: P[], min: number) => p.filter((q, i) => { const o = p[(i + p.length - 1) % p.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > min; });
/** Distance from (x, y) to the outline p in the direction (dx, dy), for outlines seen from inside. */
export function reach(p: P[], x: number, y: number, dx: number, dy: number): number {
  let far = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], ex = b[0] - a[0], ey = b[1] - a[1], det = dx * ey - dy * ex;
    if (Math.abs(det) < 1e-9) return;
    const t = ((a[0] - x) * ey - (a[1] - y) * ex) / det, u = ((a[0] - x) * dy - (a[1] - y) * dx) / det;
    if (u >= 0 && u <= 1 && t > far) far = t;
  });
  return far;
}
/** The direction of an outline's longest side, pointing right. */
export function long(p: P[]): P {
  let best = 0, u: P = [1, 0];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } });
  return u[0] < 0 ? [-u[0], -u[1]] : u;
}

export function builder({ add, box, heightAt, paint }: Kit) {
  const prism = (pts: P[], b: number, t: number, o: Partial<Prism>) =>
    add({ k: "prism", pts, b, t, wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xf4f1ea, rc: 0xd6d2ca, seed: Math.round(b * 7 + pts[0][0]), slope: 0, floor: 3.2, shop: false, ...o });
  const turn = (x: number, y: number, prof: P[], c: number, tex: number = Tex.PLAIN) => add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y) });
  const foot = (p: P[]) => { const h = p.map(q => heightAt(q[0], q[1])); return { low: Math.min(...h), mid: (Math.min(...h) + Math.max(...h)) / 2 }; };
  return {
    prism, turn, foot,
    /** Floors that step back: each storey is the outline cut a little shorter along the given directions. */
    terraces(p: P[], b: number, floors: number, h: number, cuts: { u: P; from: number; to: number }[], o: Partial<Prism>) {
      for (let f = 0; f < floors; f++) {
        let q = p;
        for (const c of cuts) q = slice(q, c.u, -1e6, c.from + (c.to - c.from) * (f / (floors - 1)));
        if (q.length > 2 && area(q) > 20) prism(q, b + f * h - (f ? 0.2 : 2), b + (f + 1) * h, o);
      }
    },
    /** Wings of a given depth round a courtyard. */
    court(p: P[], depth: number, b: number, t: number, o: Partial<Prism>) {
      const q = offset(p, -depth);
      p.forEach((a, i) => { const j = (i + 1) % p.length; if (Math.hypot(p[j][0] - a[0], p[j][1] - a[1]) > 1) prism([a, p[j], q[j], q[i]], b, t, o); });
      paint(q, C.LAWN);
    },
    /** A half-round dome of radius r on a low drum, with a finial. */
    dome(x: number, y: number, b: number, r: number, c: number, tex: number = Tex.LEAD) {
      const prof: P[] = [[b, r * 1.05], [b + r * 0.3, r * 1.05]];
      for (let k = 0; k <= 9; k++) { const a = (k / 9) * 1.5; prof.push([b + r * 0.32 + Math.sin(a) * r * 0.9, Math.cos(a) * r]); }
      turn(x, y, [...prof, [b + r * 1.24, 0.12], [b + r * 1.24 + 1.4, 0.1]], c, tex);
    },
    /** A round tower with a pointed roof. */
    spire(x: number, y: number, b: number, t: number, r: number, wall: number, roof: number, tall = 3.4) {
      turn(x, y, [[b, r], [t, r]], wall, Tex.STONE); turn(x, y, [[t, r * 1.18], [t + r * 0.25, r * 1.18], [t + r * tall, 0.15]], roof);
    },
    /** A boulder of radius r, in three rough layers. */
    boulder(x: number, y: number, r: number, k: number, tones: number[]) {
      const g = Math.max(-0.4, heightAt(x, y) - 0.6), c = pick(tones, hash(k, 1187)); for (const [m, z, j] of [[1, 0.5, 1], [0.76, 0.86, 2], [0.42, 1.12, 3]]) { const n = 6 + Math.floor(hash(k, j, 1188) * 3), ox = (hash(k, j, 1189) - 0.5) * r * 0.4, oy = (hash(k, j, 1190) - 0.5) * r * 0.4; prism(Array.from({ length: n }, (_, i): P => { const a = (i / n) * 6.2832 + hash(k, j, 1191), q = r * m * (0.75 + hash(k, j * 10 + i, 1192) * 0.4); return [x + ox + Math.cos(a) * q, y + oy + Math.sin(a) * q]; }), g, g + r * z, { roof: Roof.PLAIN, wc: c, rc: c }); }
    },
    /** Foundations, columns and half-built floors on a site, round (x, y) and square to u. */
    foundations(site: P[], x: number, y: number, u: P) {
      const n: P = [-u[1], u[0]];
      for (let a = -84; a < 84; a += 12) for (let c = -60; c < 60; c += 12) {
        const px = x + u[0] * a + n[0] * c, py = y + u[1] * a + n[1] * c, s = Math.round(a * 7 + c * 3), b = heightAt(px, py), v = hash(s, 201);
        if (![[7, 7], [-7, 7], [7, -7], [-7, -7]].every(([i, j]) => inside(site, px + u[0] * i + n[0] * j, py + u[1] * i + n[1] * j)) || v < 0.3) continue;
        const t = b + (v > 0.8 ? 4.2 : 0.5);
        box(px, py, u, 12, 12, b - 1, t, { wc: 0xa8a49c, rc: v > 0.55 ? 0xc4c0b8 : 0xb3aea5 });
        for (const [i, j] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { const cx = px + u[0] * i + n[0] * j, cy = py + u[1] * i + n[1] * j; box(cx, cy, u, 0.7, 0.7, t, t + 2.6, { wc: 0xb9b4aa, rc: 0xcac5bb }); if (v > 0.6) turn(cx, cy, [[t + 2.6, 0.12], [t + 3.8, 0.12]], 0x9a4a30); }
      }
    },
    /** A tower crane, its jib at an angle. */
    crane(cx: number, cy: number, a: number, tall = 38) {
      const d: P = [Math.cos(a), Math.sin(a)], g = heightAt(cx, cy);
      for (let h = 0; h < tall; h += 1) box(cx, cy, [1, 0], 1.5, 1.5, g + h, g + h + 0.55, { wc: 0xf0b92c, rc: 0xd99a1c });
      box(cx, cy, [1, 0], 0.5, 0.5, g, g + tall + 6, { wc: 0xe0a424, rc: 0xf0b92c });
      box(cx + d[0] * 17, cy + d[1] * 17, d, 40, 0.9, g + tall, g + tall + 1, { wc: 0xd99a1c, rc: 0xf6c63c, airy: true });
      box(cx - d[0] * 11, cy - d[1] * 11, d, 14, 1.2, g + tall, g + tall + 1, { wc: 0xd99a1c, rc: 0xf6c63c, airy: true }); box(cx - d[0] * 16, cy - d[1] * 16, d, 3.4, 2, g + tall - 2, g + tall + 1.2, { wc: 0x7d8488, rc: 0x9aa0a2, airy: true });
      box(cx + d[0] * 27, cy + d[1] * 27, d, 0.25, 0.25, g + 20, g + tall, { wc: 0x4b5258, rc: 0x4b5258, airy: true });
    },
    /** A tower with three slides winding down from it, each into a pool of its own. */
    slides(x: number, y: number, k: number, tall = 13) {
      const b = heightAt(x, y);
      box(x, y, [1, 0], 5, 5, b, b + tall, { wall: Wall.BALCONY, wc: 0xe9e4da, rc: 0xf0b92c, floor: 3 });
      turn(x, y, [[b + tall + 3, 4.4], [b + tall + 5.6, 0.2]], [0xd23b2e, 0x2f8f9a, 0xf0b92c, 0x3f9a4f][k % 4]);
      for (const e of [-2, 2]) for (const f of [-2, 2]) turn(x + e, y + f, [[b + tall, 0.18], [b + tall + 3.2, 0.18]], 0xe9ebea);
      for (let s = 0; s < 3; s++) {
        const c = [0xf0b92c, 0x2f8fc0, 0xd23b2e, 0x3f9a4f, 0xe0662c, 0x8a4fa8][(k * 3 + s) % 6], a0 = s * 2.1 + k, turns = 3.4 + hash(k, s, 7) * 3, n = 70;
        let from: P = [x + Math.cos(a0) * 3, y + Math.sin(a0) * 3];
        for (let i = 1; i <= n; i++) {
          const t = i / n, a = a0 + t * turns, r = 3 + t * 15 + Math.sin(t * 9 + s) * 1.6, q: P = [x + Math.cos(a) * r, y + Math.sin(a) * r], l = Math.hypot(q[0] - from[0], q[1] - from[1]) || 1, h = b + tall - 0.6 - t * (tall - 1.4);
          box((q[0] + from[0]) / 2, (q[1] + from[1]) / 2, [(q[0] - from[0]) / l, (q[1] - from[1]) / l], l + 0.4, 1.5, h, h + 0.55, { wc: c, rc: c });
          if (i % 14 === 0 && t < 0.9) turn(q[0], q[1], [[b, 0.16], [h, 0.16]], 0xdfe3e4);
          from = q;
        }
        paint(disc(from[0], from[1], 5.2, 20), C.RIM); paint(disc(from[0], from[1], 4.5, 20), C.WATER);
      }
    },
  };
}
