// Small things the parks and gardens share, and plans read off satellite images.
import { builder } from "./build.ts";
import { type Hand, plain } from "./dumlupinar.ts";
import { CP, type P, PPM } from "./geo.ts";
import { area, disc, lengthOf, walk } from "./grid.ts";
import { Roof, Wall } from "./shapes.ts";
import { wide as breadth } from "./signs.ts";

export const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
/** A plan drawn from a picture whose upper left corner lies at (x0, y1), `s` pixels to the metre: corners are given as they are read off it, x, y, x, y. */
export function plan(x0: number, y1: number, s: number) {
  const at = (x: number, y: number): P => [x0 + x / s, y1 - y / s], line = (...q: number[]): P[] => { const l: P[] = []; for (let i = 0; i < q.length; i += 2) l.push(at(q[i], q[i + 1])); return l; };
  return { at, line, plot: (...q: number[]) => ccw(line(...q)) };
}

export function craft(kit: Hand) {
  const { add, box, heightAt } = kit, { turn, prism } = builder(kit);
  const rod = (a: P, za: number, b: P, zb: number, r: number, c: number) => add({ k: "limb", from: [...a, za], to: [...b, zb], r0: r, r1: r, c, airy: true, dark: true });
  return {
    rod,
    bush: (x: number, y: number, r: number, seed: number, b = heightAt(x, y)) => add({ k: "tree", x, y, b, r, h: r * 1.5, kind: "bush", seed }),
    /** A railing along a line: posts and two bars, of concrete cast like logs, or of iron. */
    rail: (l: P[], c: number, r = 0.09) => walk(l, 1.8, 0, (x, y, dx, dy, at) => { const a: P = [x, y], b: P = [x + dx * 1.8, y + dy * 1.8], g = heightAt(...a), h = heightAt(...b); rod(a, g - 0.2, a, g + 1.2, r * 1.25, c); if (at + 1.8 <= lengthOf(l) && Math.abs(g - h) < 1.6) for (const t of [0.55, 1.1]) rod(a, g + t, b, h + t, r, c); }),
    /** A table under a cloth, chairs on both sides. */
    table: ([x, y]: P, c: number, k: number, chairs = 0x7a4a34) => { const g = heightAt(x, y), u: P = [Math.cos(k), Math.sin(k)]; box(x, y, u, 1.5, 0.95, g, g + 0.78, plain(0x6d5a48, c)); for (const e of [-1, 1]) for (const f of [-0.4, 0.4]) box(x + u[0] * f - u[1] * e * 0.95, y + u[1] * f + u[0] * e * 0.95, u, 0.5, 0.5, g, g + 0.62, plain(chairs)); },
    /** A name on a board that faces the reader, `size` map pixels to a dot of its letters. */
    board: (x: number, y: number, z: number, text: string, size: number, ink: number, back: number, airy = false) => { const cell = size / PPM, rise = size / PPM / CP; box(x, y, [1, 0], (breadth(text) + 4) * cell, 0.4, z, z + rise * 7, plain(back, back, { sign: { text, colours: [ink], cell, rise, left: cell * 2, up: rise }, bright: true, airy })); },
    parasol: ([x, y]: P, c: number, r = 1.4) => { const g = heightAt(x, y); turn(x, y, [[g, 0.09], [g + 2.1, 0.09]], 0xe9e2d4); turn(x, y, [[g + 2.1, r], [g + 2.3, r * 0.95], [g + 2.9, 0.1]], c); },
    lounger: ([x, y]: P, u: P, c = 0xf8f6f0) => { const g = heightAt(x, y); box(x, y, u, 1.9, 0.7, g, g + 0.4, plain(0xcfc8ba, c)); box(x + u[0] * 0.75, y + u[1] * 0.75, u, 0.5, 0.7, g + 0.3, g + 0.75, plain(0xcfc8ba, c)); },
    /** Walls and a flat roof over a plan, from below the ground at its lowest corner. */
    block: (p: P[], h: number, wc: number, rc: number, o: Parameters<typeof prism>[3] = {}, sink = 1.2) => { const g = p.map(q => heightAt(...q)), b = Math.max(...g) * 0.5 + Math.min(...g) * 0.5; prism(p, Math.min(...g) - sink, b + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc, rc, ...o }); return b; },
    /** A thin roof on posts: pergolas, awnings, sheds without walls. */
    canopy: (p: P[], h: number, rc: number, o: Parameters<typeof prism>[3] = {}, post = 0xd9d3c6) => { const b = p.reduce((s, q) => s + heightAt(...q), 0) / p.length; for (const q of p) rod(q, heightAt(...q) - 0.2, q, b + h, 0.11, post); prism(p, b + h, b + h + 0.35, { roof: Roof.PLAIN, wc: rc, rc, airy: true, ...o }); },
    /** Slats side by side over a frame, for shade: `gap` metres from one to the next, across the first side of the plan. */
    slats: (p: P[], h: number, c: number, gap = 1.5) => {
      const [a, b, , d] = p, g = p.reduce((s, q) => s + heightAt(...q), 0) / p.length + h, l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(d[0] - a[0], d[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v: P = [(d[0] - a[0]) / w, (d[1] - a[1]) / w];
      for (let t = 0; t <= l + 0.01; t += gap) box(a[0] + u[0] * t + (v[0] * w) / 2, a[1] + u[1] * t + (v[1] * w) / 2, v, w, 0.34, g, g + 0.3, plain(c, c, { airy: true }));
      for (const t of [0, w]) box(a[0] + v[0] * t + (u[0] * l) / 2, a[1] + v[1] * t + (u[1] * l) / 2, u, l, 0.3, g - 0.35, g, plain(c, c, { airy: true }));
      for (const q of p) rod(q, heightAt(...q) - 0.2, q, g, 0.12, c);
    },
    /** A clipped hedge: low walls of leaves along a line. */
    hedge: (l: P[], r: number, h: number, seed: number) => walk(l, r * 1.25, r * 0.5, (x, y, _dx, _dy, at) => add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind: "bush", seed: seed + Math.round(at * 3) })),
    ring: (x: number, y: number, r: number, n: number, f: (q: P, a: number, k: number) => void) => disc(x, y, r, n).forEach((q, k) => f(q, Math.atan2(q[1] - y, q[0] - x), k)),
  };
}
