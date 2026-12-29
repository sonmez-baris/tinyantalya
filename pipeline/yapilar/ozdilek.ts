// ÖzdilekPark AVM, the big white mall between 3021. Sokak, Namık Kemal Bulvarı and Fikri Erten Caddesi: white panel walls about 16 m high with dark louvre
// slits and shop signs, a cream roof with a great round drum ringed by fins, a glass dome, three ribbed barrel skylights and plenty of plant; taxi shelters
// and loading gate at the south-western end, the entrance under a tall louvre panel on the south-eastern side, the Özdilek and Koçtaş pylon, the open
// car park to the south between rows of trees, and ramps to the park below. Measured from the satellite picture of 2026, Street View (2018 and 2020) and photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

/** The western corner of the building, the unit vector along its long side (north-east) and the one across it (south-east). */
const O: P = [-3622.6, 1270.9], U: P = [0.573, 0.82], V: P = [0.82, -0.573];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const shape = (...q: [number, number][]) => ccw(q.map(([u, v]) => at(u, v)));
const rect = (u0: number, u1: number, v0: number, v1: number) => shape([u0, v0], [u1, v0], [u1, v1], [u0, v1]);
const WHITE = 0xecebe6, ROOF = 0xdfdacd, DARK = 0x3b424a, SLIT = 0x6f767c, H = 16.5;
const MAIN = shape([16.4, 0], [155, 0], [156, 16], [168.6, 16], [168.7, 40], [151, 40], [151, 66], [153, 71], [177.4, 71], [177.4, 113.6], [56.3, 113.3], [55.7, 101.7], [47.7, 101.6], [48, 65], [16.4, 65]);
const ANNEX = shape([0, 0], [16.4, 0], [16.4, 49.2], [8.6, 49.5], [8.5, 41.5], [0.5, 41.3]);
const CARPARK: P[] = ccw([[-3628, 1199], [-3534, 1154], [-3483, 1218], [-3495, 1221], [-3617, 1211]]);

/** The bays of the open car park: rows along the building, two by two, with a row of trees between the pairs. */
const [bays, hedges] = (() => {
  const lots: P[][] = [], trees: P[] = [];
  for (let j = 0, v = 44; v < 150; v += j % 2 ? 11 : 6, j++) {
    const run: P[] = [];
    for (let u = -80; u < 40; u += 1) if (inside(CARPARK, ...at(u, v))) run.push(at(u, v));
    if (run.length < 14) continue;
    lots.push([run[2], run[run.length - 3]]);
    if (j % 2 === 0) for (let k = 4; k < run.length - 4; k += 6) trees.push([run[k][0] - V[0] * 3.6, run[k][1] - V[1] * 3.6]);
  }
  return [lots, trees];
})();

/** A barrel skylight of glass on the roof, white ribs across it every few metres. */
function vault(s: Stage, a: [number, number], b: [number, number], w: number, z: number) {
  const along = Math.abs(a[1] - b[1]) < 0.1, l = along ? b[0] - a[0] : b[1] - a[1], u: P = along ? U : V, n: P = along ? V : [-U[0], -U[1]], from = at(...a);
  const p = (d: number, e: number): P => [from[0] + u[0] * d + n[0] * e, from[1] + u[1] * d + n[1] * e], k = 1.9 / (w * 0.3);
  const facet = (d: number, len: number, e0: number, e1: number, h0: number, h1: number, rc: number) => {
    const g = (h1 - h0) / (e1 - e0), e = n[0] * from[0] + n[1] * from[1];
    s.prism(ccw([p(d, e0), p(d + len, e0), p(d + len, e1), p(d, e1)]), z, z + Math.max(h0, h1), { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WHITE, rc, plane: [g * n[0], g * n[1], z + h0 - g * (e0 + e)] });
  };
  for (let d = 0, i = 0; d < l - 0.5; i++) {
    const rib = i % 2 === 0, len = Math.min(rib ? 1 : 2.6, l - d), c = rib ? 0xf3f3ef : 0x8fa6b4;
    facet(d, len, -w / 2, -w * 0.2, 0.5, 0.5 + k * w * 0.3, c);
    facet(d, len, -w * 0.2, w * 0.2, 2.4, 2.42, rib ? 0xfafaf7 : 0xb4c8d2);
    facet(d, len, w * 0.2, w / 2, 2.4, 0.5, c);
    d += len;
  }
}

function roofscape(s: Stage, z: number) {
  const { box, plain, turn, rod, prism, plant } = s, top = z + H;
  // the great drum at the eastern corner: a flat disc with a kerb, fins standing all round it
  {
    const [x, y] = at(142, 91);
    turn(x, y, [[top, 16.4], [top + 2.2, 16.4], [top + 2.25, 15.6]], 0xd3cec2);
    turn(x, y, [[top + 2.3, 15.2], [top + 2.45, 14.9]], 0xe7e3d8);
    for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.2832, u: P = [Math.cos(a), Math.sin(a)]; box(x + u[0] * 17.6, y + u[1] * 17.6, u, 2.4, 0.45, top, top + 2.9, plain(0xbfc2c2, 0xf4f3ee)); }
  }
  // the glass dome over the inner court: panes between white ribs
  {
    const [x, y] = at(74, 31.3), profile: P[] = [[top, 8.4], [top + 1, 8.4], [top + 2.6, 7.2], [top + 4, 5.2], [top + 4.9, 2.8], [top + 5.3, 0.2]];
    s.add({ k: "lathe", x, y, prof: profile, tex: 0, c: 0x6f8695, seed: 4, gores: [0x6f8695, 0x8ba0ad, 0x5d7484, 0x7f96a5], neon: 0x5a7a86 });
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832; for (let j = 1; j + 1 < profile.length; j++) { const [h0, r0] = profile[j], [h1, r1] = profile[j + 1]; rod([x + Math.cos(a) * r0, y + Math.sin(a) * r0], h0 + 0.05, [x + Math.cos(a) * r1, y + Math.sin(a) * r1], h1 + 0.05, 0.14, 0xe9edee); } }
    for (const [h, r] of [profile[2], profile[3]]) for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832, b = ((k + 1) / 16) * 6.2832; rod([x + Math.cos(a) * r, y + Math.sin(a) * r], h + 0.08, [x + Math.cos(b) * r, y + Math.sin(b) * r], h + 0.08, 0.1, 0xe9edee); }
  }
  vault(s, [94, 30.5], [137, 30.5], 11, top);
  vault(s, [75, 48], [75, 79], 9.5, top);
  vault(s, [83, 92], [121, 92], 10.5, top);
  // the court of machines in the middle, a white plant house, a round vent
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q = at(96 + i * 3, 51 + j * 3.6); box(...q, U, 2.3, 2.6, top, top + 1.6, plain(0x9ea3a6, 0x787f84)); turn(...q, [[top + 1.6, 0.85], [top + 1.75, 0.8]], 0x4c5258); }
  box(...at(91, 62), U, 9, 11, top, top + 2.6, plain(0xe6e4de, 0xf2f1ec));
  turn(...at(74.6, 91.5), [[top, 3], [top + 1.4, 2.8], [top + 2.6, 1.2]], 0xefede6);
  turn(...at(74.6, 91.5), [[top + 2.6, 1.2], [top + 2.8, 0.9]], 0x8b9296);
  // ducts and air handlers in clusters along the north-western edge, the south-western end and here and there
  for (const [u0, u1, v0, v1, n, seed] of [[96, 140, 2, 19, 34, 1], [20, 52, 1, 16, 26, 2], [17, 46, 30, 62, 22, 3], [56, 74, 82, 110, 14, 4], [146, 160, 20, 38, 8, 5], [60, 72, 5, 24, 8, 6], [112, 132, 56, 76, 7, 7], [50, 66, 40, 60, 6, 8], [158, 174, 100, 111, 4, 9]] as const) plant(rect(u0, u1, v0, v1), top, n, 30 + seed);
  for (const [u, v0, v1] of [[118, 3, 14], [30, 3, 20], [38, 33, 55]] as const) box(...at(u, (v0 + v1) / 2), V, v1 - v0, 1.4, top + 0.6, top + 1.7, plain(0xbfc4c6, 0xd9dcdd));
  for (let u = 56; u < 92; u += 6) box(...at(u, 4.5), U, 5.2, 6, top, top + 0.7, plain(0xc9c8c2, 0xcfd2d0));
  // the recessed terrace of the play park and the lower south-western annex
  prism(rect(151, 168.7, 40, 66), z - 1, z + 10, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xb9bcbc, rc: 0x565b60 });
  for (let i = 0; i < 4; i++) box(...at(155 + i * 3.4, 48 + (i % 2) * 8), U, 2.6, 2.6, z + 10, z + 11.4, plain([0xc4553a, 0x3a7fae, 0xd9a93a, 0x6a9a5a][i]));
  prism(ANNEX, z - 1, z + 12.5, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xcdc9bd });
  plant(ANNEX, z + 12.5, 30, 41);
  plant(rect(1, 15, 2, 30), z + 13.6, 10, 42);
  // the plant rooms of the south-western end and the ducts between them
  for (const [u, v, l, w] of [[5, 8, 7, 9], [8, 34, 6, 7], [24, 8, 9, 6], [36, 24, 7, 8], [22, 40, 5, 11]] as const) box(...at(u, v), U, l, w, z + 12.5, z + (u < 16.4 ? 14.8 : 19), plain(0xd8d8d2, 0xc4c6c2));
  for (const [u, v, l] of [[14, 18, 14], [31, 16, 16], [30, 34, 12]] as const) box(...at(u, v), U, l, 1.2, z + H + 0.4, z + H + 1.3, plain(0xaeb4b7, 0xced3d5));
}

function facades(s: Stage, z: number) {
  const { box, plain, prism, rod, person } = s;
  /** A panel on a wall that runs along `u`, `d` out from the point `q`. */
  const panel = (q: P, u: P, l: number, h0: number, h1: number, c: number, d = 0.1, o: object = {}) => box(q[0] + u[1] * d, q[1] - u[0] * d, u, l, 0.16, z + h0, z + h1, plain(c, c, { airy: true, ...o }));
  const sign = (q: P, u: P, text: string, ink: number[], back: number, h0: number, size: number) => {
    const cell = size / 6, rise = size / 6 / 0.545, cells = [...text].reduce((n, c) => n + (c === "I" || c === " " ? 2 : c === "M" || c === "W" ? 6 : 4), -1), l = cells * cell + 1.2;
    panel(q, u, l, h0, h0 + rise * 5 + 0.8, back, 0.25, { sign: { text, colours: ink, cell, rise, left: 0.6, up: 0.4 }, bright: true });
  };
  // the south-eastern side: louvre slits, the entrance with its louvred panel and canopy, the grille tower at the corner, the dark glazed foot
  for (let u = 62; u < 176; u += 7.5) if (u < 72 || u > 90) { for (const e of [0, 1.1]) panel(at(u + e, 113.45), U, 0.45, 6.5, 13.5 - (e ? 1.5 : 0), SLIT); }
  panel(at(81, 113.45), U, 13, 5, 15.8, 0x9aa0a4);
  for (let h = 5.6; h < 15.6; h += 1.1) panel(at(81, 113.6), U, 13, h, h + 0.35, 0xd9dcdb);
  for (let u = 60; u < 172; u += 14) if (u < 70 || u > 92) panel(at(u + 6, 113.45), U, 11, 0, 3.6, DARK, 0.1, { neon: 0xd9a860 });
  panel(at(81, 113.45), U, 12, 0, 4, 0x26313b, 0.2, { neon: 0xffd48a });
  prism(rect(74, 88, 113.3, 118), z + 4.2, z + 4.8, { roof: Roof.FLAT, wc: 0xf4f3ee, rc: 0xd9dcdb, airy: true });
  for (const u of [75, 87]) box(...at(u, 117.4), U, 0.3, 0.3, z, z + 4.2, plain(0xd9dcdb));
  prism(rect(56.3, 63, 113.3, 117), z - 1, z + 18, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xc9cccb, rc: ROOF });
  for (let h = 3; h < 17.6; h += 1.2) panel(at(59.7, 117.05), U, 6.2, h, h + 0.4, SLIT);
  sign(at(150, 113.5), U, "OZDILEKPARK", [0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0x4a5058], 0xf6f5f0, 9, 2);
  // the south-eastern face of the western part, with its great advertisements and the taxi shelters below
  panel(at(23, 65.1), U, 8, 7, 14, 0xd9602f); panel(at(23, 65.3), U, 5.5, 9, 12, 0xf3e6d2, 0.2);
  sign(at(35, 65.1), U, "H&M", [0xd02a2a], 0xf6f5f0, 9, 3);
  panel(at(44, 65.1), U, 3.6, 7.5, 11.5, 0x2f7a46); panel(at(44, 65.3), U, 1.4, 8.6, 10.4, 0xf6f5f0, 0.2);
  prism(rect(17, 46, 67, 71), z + 3, z + 3.35, { roof: Roof.PLAIN, wc: 0xf1f0ea, rc: 0xe6e6e0 });
  for (let u = 18; u < 46; u += 4) { box(...at(u, 70.5), U, 0.2, 0.2, z, z + 3, plain(0xd9dcdb)); box(...at(u + 2, 68), U, 2.4, 0.7, z, z + 0.7, plain(0x9a4a3a, 0xb4584a)); }
  for (let i = 0; i < 8; i++) person(...at(19 + i * 3.3, 69), 4100 + i);
  // the south-western face over the loading gate: the name large, the shops' boards
  panel(at(47.6, 83), V, 26, 0, 4.6, 0x22282e, 0.3);
  sign(at(47.6, 84), V, "OZDILEKPARK", [0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0x4a5058], 0xf6f5f0, 11, 3);
  sign(at(47.6, 72), V, "LC WAIKIKI", [0x24407a], 0xf6f5f0, 6, 1);
  sign(at(47.6, 96), V, "TEKNOSA", [0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0xe86a24, 0x24407a], 0xf6f5f0, 6, 1);
  sign(at(55.8, 107.5), V, "KOCTAS", [0xf6f5f0], 0xe86a24, 8, 1);
  for (let v = 68; v < 100; v += 5) box(...at(44.5, v), V, 3, 1.6, z, z + 2.4, plain(0xf4f4f0, 0xe4e6e6));
  // the south-western end of the annex: slits and a dark foot
  for (let v = 5; v < 40; v += 6) panel(at(-0.05, v), V, 0.5, 3, 10.5, SLIT);
  panel(at(-0.05, 22), V, 30, 0, 2.6, DARK);
  // the pylons: one at the southern corner, one over the boulevard end
  for (const [u, v] of [[53, 126], [179, 62]] as const) {
    const q = at(u, v);
    box(...q, V, 6.4, 1.2, z - 0.5, z + 21, plain(0x8f969c, 0xc9ced1));
    sign([q[0] - U[0] * 0.6, q[1] - U[1] * 0.6], V, "OZDILEK", [0xf6f5f0], 0x2b3138, 17.6, 1);
    sign([q[0] - U[0] * 0.6, q[1] - U[1] * 0.6], V, "KOCTAS", [0xf6f5f0], 0xe86a24, 13.8, 1);
    for (const [h, c] of [[11.4, 0x1f5fa8], [9.4, 0xc9342c], [7.4, 0xf0f0ea], [5.4, 0x3a9a5a]] as const) panel([q[0] - U[0] * 0.6, q[1] - U[1] * 0.6], V, 5.4, h, h + 1.5, c, 0.2);
  }
  rod(at(172, 126), z, at(172, 126), z + 19, 0.16, 0xd9dcdb);
  s.add({ k: "flag", x: at(172, 126)[0], y: at(172, 126)[1], t: z + 19, g: 2.6 });
}

function grounds(s: Stage, z: number) {
  const { box, plain, turn, tree, car, lamp, palm, rod } = s;
  // the ramps to the car park below: two dark slots with white kerbs round a planted strip
  for (const v of [120.5, 133.5]) {
    box(...at(105, v), U, 40, 5.6, z - 0.3, z + 0.08, plain(0x3b4046, 0x4a4f55));
    for (const e of [-3.2, 3.2]) box(...at(105, v + e), U, 41, 0.45, z - 0.3, z + 1, plain(0xd9d6ce));
    car(...at(95 + (v % 7) * 3, v), U, Math.round(v));
  }
  box(...at(105, 127), U, 36, 5.4, z - 0.3, z + 0.5, plain(0xc9c4b8, 0x8a9a5a));
  for (let u = 90; u < 123; u += 4.2) turn(...at(u, 127), [[z + 0.5, 0.9], [z + 1.3, 0.6], [z + 1.7, 0.1]], u % 3 < 1.5 ? 0x5a8a3a : 0x7aa04a);
  // white gravel beds with thin trees and golden cacti before the boulevard and Fikri Erten Caddesi
  const beds: [number, number][] = [[182, 24], [183, 36], [184, 50], [185, 76], [185, 88], [184, 100], [66, 141], [80, 141], [94, 141], [108, 141], [122, 141]];
  for (const [i, [u, v]] of beds.entries()) {
    const q = at(u, v);
    box(...q, i < 6 ? V : U, 6, 3.6, z - 0.4, z + 0.3, plain(0xbcb8ae, 0xf2f0ea));
    tree(q, 1.9, "leaf", 7700 + i);
    for (const e of [-2.3, 2.3]) { const w: P = i < 6 ? at(u, v + e) : at(u + e, v); turn(...w, [[z + 0.3, 0.3], [z + 0.6, 0.45], [z + 0.9, 0.2]], 0xc9b23a); }
  }
  for (const [i, q] of hedges.entries()) tree(q, 2.6 + (i % 3) * 0.3, i % 5 === 2 ? "pine" : "leaf", 7800 + i);
  // the planted strip between the two drives south of the mall
  s.hedge([[-3612, 1227], [-3500, 1236]], 1.3, 1.4, 61);
  for (let k = 0; k < 14; k++) tree([-3606 + k * 8, 1227.4 + k * 0.64], 1.9, k % 4 ? "leaf" : "pine", 7900 + k);
  for (let u = 60; u < 150; u += 12) lamp(at(u, 144), 6, false);
  for (let u = 10; u < 170; u += 14) palm(at(u, -5), 7 + (u % 3), 4300 + u, 2.2);
  for (const q of [[-3600, 1200], [-3560, 1190], [-3530, 1180], [-3575, 1208]] as P[]) lamp(q, 8, false);
  rod(at(40, 122), z, at(40, 122), z + 1, 0.1, 0xd23b2e);
  for (let v = 74; v < 122; v += 2.6) if (v % 13 > 3) turn(...at(36, v), [[z, 0.16], [z + 0.9, 0.12]], v % 5 < 2.6 ? 0xd9582f : 0xf4f4f0);
}

export const ozdilek: Resort = {
  name: "ÖzdilekPark AVM",
  zone: ccw([[-3669, 1219], [-3645, 1221], [-3630, 1198], [-3534, 1151], [-3480, 1218], [-3456, 1235], [-3399, 1313], [-3384, 1334], [-3381, 1343], [-3527, 1425]]),
  decks: [{ p: rect(-12, 186, -6, 146), out: 5 }],
  lots: [
    ...bays.map(l => ({ l, full: 0.7 })),
    { l: [at(130, 126), at(170, 126)], full: 0.85 }, { l: [at(130, 135), at(170, 135)], full: 0.85 }, { l: [at(136, 118), at(168, 118)], full: 0.7 },
    { l: [at(-12, 52), at(-12, 6)], full: 0.6 },
  ],
  ground(g) {
    g.paint(this.zone, C.PLAZA);
    // the drives round the mall and the asphalt of the car park
    g.paint(CARPARK, C.ASPHALT);
    g.paint(shape([-34, -4], [-6, -4], [-6, 66], [46, 66], [46, 125], [-2, 140], [-34, 110]), C.ASPHALT);
    g.way([at(-8, 118), at(186, 120)], 9, C.ASPHALT);
    g.paint(rect(128, 172, 114, 140), C.PARKING);
    g.paint(rect(56, 126, 138, 146), C.PAVE);
    g.way([at(170, 8), at(176, 40), at(160, -2)], 5, C.ASPHALT);
    for (const [i, l] of bays.entries()) if (i % 2 === 0) g.way([[l[0][0] - V[0] * 3.6, l[0][1] - V[1] * 3.6], [l[1][0] - V[0] * 3.6, l[1][1] - V[1] * 3.6]], 1.6, C.GARDEN);
  },
  shapes(s) {
    const z = s.heightAt(...at(90, 55));
    s.prism(MAIN, z - 1.5, z + H, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: ROOF });
    facades(s, z);
    roofscape(s, z);
    grounds(s, z);
  },
  tree: () => null,
};
