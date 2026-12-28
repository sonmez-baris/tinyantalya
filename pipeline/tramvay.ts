// The AntRay line round the airport: viaducts of concrete, stations under white roofs, and the wire over the tracks.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, centroid, clamp, disc, hash, thick, walk } from "./grid.ts";
import { near } from "./havalimani.ts";
import { C } from "./shapes.ts";

/** OpenStreetMap ways on a viaduct over the D400's junctions, from which the line comes down on banks. */
const OVER = [442270034, 533659685, 442270041, 533661775, 533665770, 533665881, 1487631237, 1487631239];
/** The airport's own branch, on piers from the VIP lounge to arrivals; it climbs within its bridges, from both ends. */
const BRANCH = [162097267, 533659696, 533659694, 533659695, 865392567, 865392568], ENDS: [P, number][] = [[[5708, 7981], 104], [[6126, 6959], 100]];
export const VIADUCTS = new Set([...OVER, ...BRANCH]);
/** Does the line lie at its full height here? */
export const aloft = (id: number, [x, y]: P) => OVER.includes(id) || (BRANCH.includes(id) && y > 6990 && ENDS.every(([e, d]) => Math.hypot(x - e[0], y - e[1]) > d));
export const TRACK = 6.4;   // metres of deck to a track
const inRing = ([x, y]: P) => x > -900 && y > 3000;

/** Decks and rails, painted over the roads below; platforms on a viaduct lie level with it. */
export function tramGround(paint: Kit["paint"], ter: Float32Array, heightAt: Kit["heightAt"], rails: { id: number; l: P[] }[], platforms: { p: P[]; high: boolean }[]) {
  const high = rails.filter(r => VIADUCTS.has(r.id));
  for (const { l } of high) for (const q of thick(l, TRACK + 1.6, false)) paint(q, C.SHOULDER);
  for (const { l } of high) for (const e of [-0.72, 0.72]) { const s: P[] = []; walk(l, 1, 0, (x, y, dx, dy) => s.push([x - dy * e, y + dx * e])); for (const q of thick(s, 0.5)) paint(q, C.BALLAST); for (const q of thick(s, 0.2)) paint(q, C.RAIL); }
  for (const { p, high: up } of platforms) if (inRing(p[0]) && near(p, 0)) {
    paint(p, C.PAVERS);
    if (!up) continue;
    const [cx, cy] = centroid(p), top = Math.max(...disc(cx, cy, 6, 12).map(q => heightAt(...q)));
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]; walk([a, b], 0.5, 0, (x, y) => { for (let k = 0; k <= 1; k += 0.1) { const ix = Math.round(x + (cx - x) * k - GX), iy = Math.round(y + (cy - y) * k - GY); if (k < 1 && ix >= 0 && iy >= 0 && ix < TW && iy < TH) ter[iy * TW + ix] = Math.max(ter[iy * TW + ix], Math.min(top, highest(ter, ix, iy))); } }); });
  }
}
const highest = (ter: Float32Array, ix: number, iy: number) => { let h = 0; for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) h = Math.max(h, ter[clamp(iy + j, 0, TH - 1) * TW + clamp(ix + i, 0, TW - 1)]); return h; };

/** Masts with their wire, and stations. */
export function tramShapes(kit: Kit & { person(x: number, y: number, k: number): void; classAt(x: number, y: number): number }, rails: { id: number; l: P[] }[], platforms: { p: P[]; high: boolean }[]) {
  const { add, box, heightAt, person, classAt } = kit, { prism } = builder(kit);
  for (const { id, l } of rails) {
    let last: [number, number, number] | undefined;
    walk(l, 32, 3, (x, y, dx, dy, d) => {
      if (!inRing([x, y])) { last = undefined; return; }
      const z = heightAt(x, y), here: [number, number, number] = [x, y, z + 5.6], from = last;
      last = here;
      if (!near([[x, y]], 40)) return;
      if (from) for (const e of [0, 1.1]) add({ k: "limb", from: [from[0], from[1], from[2] + e], to: [here[0], here[1], here[2] + e], r0: 0.07, r1: 0.07, c: 0x4b5258, airy: true, dark: true });
      const px = x + dy * 2.7, py = y - dx * 2.7, c = classAt(px, py);
      if (c === C.ASPHALT || c === C.LINE || c === C.RAIL || c === 255) return;
      const b = heightAt(px, py), foot = VIADUCTS.has(id) ? z : b;
      box(px, py, [dx, dy], 0.34, 0.34, Math.min(foot, z), z + 7.6, { wc: 0x7d868b, rc: 0x9aa3a8 });
      box(x + dy * 1.2, y - dx * 1.2, [dy, -dx], 3, 0.16, z + 6.9, z + 7.1, { wc: 0x7d868b, rc: 0x9aa3a8, airy: true });
      if (Math.round(d / 32) % 2 === 0) add({ k: "lamp", x: px, y: py, b: z, h: 6, warm: false });
    });
  }
  for (const { p } of platforms) {
    if (!inRing(p[0]) || !near(p, 5)) continue;
    let u: P = [1, 0], long = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > long) { long = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } });
    if (u[0] < 0) u = [-u[0], -u[1]];
    const [cx, cy] = centroid(p), n: P = [-u[1], u[0]], wide = Math.max(2.6, Math.abs(area(p)) / long), z = heightAt(cx, cy), at = (a: number, c: number): P => [cx + u[0] * a + n[0] * c, cy + u[1] * a + n[1] * c];
    prism(area(p) < 0 ? p.toReversed() : p, z - 1.2, z + 0.9, { wc: 0xc9c4ba, rc: 0xdedace });
    for (const e of [-1, 1]) box(...at(0, e * (wide / 2 - 0.3)), u, long * 0.96, 0.4, z + 0.9, z + 0.96, { wc: 0xf0b92c, rc: 0xf0b92c });
    // the roof is in pieces, each tilted against the next
    for (let k = 0, m = Math.floor((long * 0.92) / 8); k < m; k++) {
      const a = (k - (m - 1) / 2) * 8, up = k % 2 ? 0.5 : 0;
      box(...at(a, 0), u, 7.7, wide + 2.4, z + 4.4 + up, z + 4.8 + up, { wc: 0xe3e6e6, rc: k % 2 ? 0xffffff : 0xf1f0ec }); box(...at(a, wide * 0.26), u, 7.7, 0.3, z + 4.8 + up, z + 5 + up, { wc: 0xd3d8da, rc: 0xd9dedf });
      for (const e of [-2.4, 2.4]) box(...at(a + e, 0), u, 0.3, 0.3, z + 0.9, z + 4.4 + up, { wc: 0x8d979c, rc: 0x8d979c });
      if (k % 2) box(...at(a, 0), u, 2.4, 0.6, z + 0.9, z + 1.4, { wc: 0x2f6fae, rc: 0x3f86c4 }); else box(...at(a, 0), u, 2.2, 0.16, z + 1, z + 3, { wc: 0x6d8f9c, rc: 0xb9c1c5 });
      add({ k: "lamp", x: at(a, 0)[0], y: at(a, 0)[1], b: z + 0.9, h: 3.4, warm: false });
      if (hash(k, Math.round(cx), 951) < 0.8) person(...at(a + 1.3, wide * 0.3 * (k % 3 - 1)), k + Math.round(cy));
    }
  }
}
