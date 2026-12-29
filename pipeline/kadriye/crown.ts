// Regnum The Crown, Belek: the curving hotel of pale travertine whose floors step out towards the gardens, stone end blocks, long grey roofed pavilions
// on top, the roof pool at its southern end; lagoons with leaf shaped canopies, the pools with their islands, the sand coloured shell restaurant, the rock
// grotto, straw domed bars, the white house with blue domes, lawns of sunshades and three piers; car park, ramp and gate on the road side. Measured off the
// satellite pictures of 2026 (8 px to the metre); looks from the hotel's and tour operators' aerial and pool photographs of 2025 and 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const STONE = 0xd5c6aa, LIGHT = 0xe6d9c0, SLAB = 0xeee5d2, GLASS = 0x34444c, PANE = 0x46606a, RAIL = 0x93bdb4, GREY = 0xaba294, FASCIA = 0x4c4b49, DECK = 0xd3c3a6;
const BALUSTER = 0xb9d6cd, WHITE = 0xf5f2ea, TURQ = 0x55b4c6, STRAW = 0xb29264, THATCH = 0x8f7a62, ORANGE = 0xe07b36, BLUE = 0x2c4f9e, SAGE = 0x76817a, SLATE = 0x666a70, CREAM = 0xebe0ca, TIMBER = 0x8a5e40;
const poly = (s: string): P[] => ccw(s.split(" ").map(t => t.split(",").map(Number) as P));
const pts = (s: string): P[] => s.split(" ").map(t => t.split(",").map(Number) as P);
/** A roof as the satellite shows it, `h` metres up, set back over its feet: up there things stand 0.08 m east and 0.77 m north of them for each metre. */
const seen = (h: number, s: string): P[] => poly(s).map(([x, y]): P => [x - 0.08 * h, y - 0.77 * h]);
const oval = ([x, y]: P, a: number, b: number, turn = 0, n = 16): P[] => Array.from({ length: n }, (_, k): P => { const t = (k / n) * 6.2832, c = Math.cos(turn), s = Math.sin(turn), u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * c - v * s, y + u * s + v * c]; });

// ---- the hotel's plan --------------------------------------------------------------------------------------
/** The front of the room block, seen at its parapet (30 m), west to east. */
const FRONT: P[] = pts("24908,11272 24925,11274 24940,11274.4 24970,11273 24990,11269 25006,11266 25025,11261 25040,11256.4 25054,11250 25067,11243 25089,11224 25103,11209 25116,11195 25130,11173 25140,11158").map(([x, y]): P => [x - 2.4, y - 23]);
/** The same as a smooth line with the length along it. */
const LINE: { p: P; s: number }[] = (() => {
  const out: { p: P; s: number }[] = [], g = (i: number) => FRONT[Math.max(0, Math.min(FRONT.length - 1, i))];
  for (let i = 0; i + 1 < FRONT.length; i++) for (let k = 0; k < 8; k++) { const t = k / 8, f = (j: 0 | 1) => 0.5 * (2 * g(i)[j] + (g(i + 1)[j] - g(i - 1)[j]) * t + (2 * g(i - 1)[j] - 5 * g(i)[j] + 4 * g(i + 1)[j] - g(i + 2)[j]) * t * t + (3 * g(i)[j] - g(i - 1)[j] - 3 * g(i + 1)[j] + g(i + 2)[j]) * t ** 3); const p: P = [f(0), f(1)], last = out.at(-1); out.push({ p, s: last ? last.s + Math.hypot(p[0] - last.p[0], p[1] - last.p[1]) : 0 }); }
  return out;
})();
/** The point `s` metres along the front. */
const front = (s: number): P => { let i = 1; while (i < LINE.length - 1 && LINE[i].s < s) i++; const a = LINE[i - 1], b = LINE[i], t = (s - a.s) / (b.s - a.s || 1); return [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t]; };
/** How far along the front the point with this x lies. */
const along = (x: number) => (LINE.find(q => q.p[0] >= x) ?? LINE.at(-1)!).s;
/** How deep the block is at x. */
const depth = (x: number) => (x < 25040 ? 30 : x > 25090 ? 22 : 30 - ((x - 25040) / 50) * 8);
/** A stretch of the front: its ends, its direction, the way out of it, its middle, and a quadrilateral from `out` metres before it to the block's back. */
function bay(s0: number, s1: number) {
  const a = front(s0), b = front(s1), u = unit(a, b), o: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = depth(m[0]);
  const at = (t: number, e: number): P => [a[0] + u[0] * t + o[0] * e, a[1] + u[1] * t + o[1] * e];
  return { u, o, l, at, quad: (e: number, back = d): P[] => ccw([at(-0.15, e), at(l + 0.15, e), at(l + 0.15, -back), at(-0.15, -back)]) };
}

/** A wing: a podium of two tall floors, five floors of rooms that step back as they rise, stone frames that lean between each two rooms, an attic of small windows. */
function wing(s: Stage, x0: number, x1: number, z: number) {
  const { box, prism, rooms, plain } = s, s0 = along(x0), s1 = along(x1), n = Math.max(1, Math.round((s1 - s0) / 12.6)), w = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const { u, l, at, quad } = bay(s0 + i * w, s0 + (i + 1) * w);
    prism(quad(0.2), z - 1, z + 9, { roof: Roof.PLAIN, wc: GLASS, rc: DECK });
    for (let k = 0; k < 5; k++) {
      const h = z + 9 + k * 3.6, e = (4 - k) * 0.55;
      prism(quad(e), h, h + 3.6, { roof: Roof.PLAIN, wc: GLASS, rc: LIGHT });
      box(...at(l / 2, e + 0.8), u, l - 0.6, 1.6, h - 0.22, h + 0.38, plain(SLAB, SLAB, { neon: 0x8a6a3a }));
      box(...at(l / 2, e + 1.55), u, l - 1.4, 0.14, h + 0.38, h + 1.15, plain(BALUSTER, SLAB, { airy: true }));
      box(...at(l / 2, e + 0.45), u, 0.8, 1, h + 0.3, h + 3.5, plain(STONE));
      for (const t of [l * 0.25, l * 0.75]) box(...at(t, e + 0.1), u, 0.18, 0.2, h + 0.3, h + 3.5, plain(0xb9bfba));
      rooms([at(0.6, e), at(l - 0.6, e)], h + 0.15, 1, 3.6, (l - 1.2) / 4, 0.36);
      for (const t of i === n - 1 ? [0, l] : [0]) box(...at(t, e + 0.9), u, 1.5, 2.3, h, h + 3.6, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: STONE, rc: LIGHT, neon: 0x6a4e28 });
    }
    prism(quad(0.25), z + 27, z + 30.2, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: LIGHT, rc: DECK });
    for (let t = 1.7; t < l - 0.8; t += 3.15) box(...at(t, 0.3), u, 1.3, 0.16, z + 27.8, z + 29.2, plain(PANE));
    box(...at(l / 2, 0.4), u, l + 0.3, 0.55, z + 30.2, z + 30.8, plain(SLAB, SLAB, { neon: 0xb08a48 }));
  }
}

/** One of the two stone cores: two stacks of balconies between broad piers, standing forward from the wings, each floor further out than the one above. */
function core(s: Stage, x0: number, x1: number, z: number) {
  const { box, prism, rooms, plain } = s, s0 = along(x0), w = (along(x1) - s0) / 2;
  for (let i = 0; i < 2; i++) {
    const { u, l, at, quad } = bay(s0 + i * w, s0 + (i + 1) * w);
    for (let k = 0; k < 7; k++) {
      const h = z + 5.6 + k * 3.55, e = 2.6 + (6 - k) * 1.25;
      prism(quad(e), k ? h : z - 1, h + 3.55, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: STONE, rc: LIGHT });
      box(...at(l / 2, e + 0.06), u, l - 3.4, 0.12, h + 0.3, h + 3.1, plain(GLASS));
      box(...at(l / 2, e + 0.6), u, l - 2.8, 1.2, h - 0.15, h + 0.36, plain(SLAB));
      box(...at(l / 2, e + 1.15), u, l - 3, 0.14, h + 0.36, h + 1.15, plain(BALUSTER, SLAB, { airy: true }));
      box(...at(l / 2, e + 0.45), u, 0.8, 0.9, h + 0.3, h + 3.55, plain(LIGHT));
      for (const t of [0.7, l - 0.7]) box(...at(t, e + 0.4), u, 1.3, 1.4, k ? h : z, h + 3.55, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: LIGHT, rc: SLAB, neon: 0x7a5a30 });
      rooms([at(1.8, e), at(l - 1.8, e)], h + 0.2, 1, 3.55, 4, 0.4);
    }
    box(...at(l / 2, 10.16), u, l - 3, 0.14, z + 0.4, z + 4.6, plain(GLASS, GLASS, { neon: 0x8a6a34 }));
    prism(quad(2.6), z + 30.4, z + 31.4, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: STONE, rc: DECK });
    for (let t = 2; t < l - 1; t += 2.9) box(...at(t, 2.68), u, 1.2, 0.14, z + 30.2, z + 31, plain(PANE));
    box(...at(l / 2, 2.7), u, l, 0.6, z + 31.4, z + 32, plain(SLAB));
  }
}

/** A part of the two floored base that stands out before the rooms: dark glass between stone piers, a cornice, what grows or lies on its roof. */
function podium(s: Stage, p: P[], z: number, h: number, roof: number) {
  const { box, prism, plain } = s;
  prism(offset(p, -0.7), z - 1, z + h - 0.4, { roof: Roof.PLAIN, wc: GLASS, rc: roof });
  prism(p, z + h - 0.7, z + h, { roof: Roof.PLAIN, wc: SLAB, rc: roof });
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), o: P = [u[1], -u[0]];
    if (o[1] > -0.2) return;
    const at = (t: number, e: number): P => [a[0] + u[0] * t + o[0] * e, a[1] + u[1] * t + o[1] * e], n = Math.max(1, Math.round(l / 4.6));
    for (let k = 0; k <= n; k++) box(...at((k * l) / n, -0.35), u, 1.1, 1, z - 1, z + h + 0.35, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: LIGHT, rc: SLAB });
    if (h > 6) box(...at(l / 2, -0.4), u, l, 0.6, z + h / 2 - 0.2, z + h / 2 + 0.25, plain(SLAB));
    box(...at(l / 2, -0.1), u, l, 0.3, z + h, z + h + 0.45, plain(LIGHT, LIGHT, { neon: 0xa07a40 }));
    for (let k = 0; k < n; k++) if (hash(Math.round(a[0]), k, 7101) < 0.55) box(...at(((k + 0.5) * l) / n, -0.62), u, l / n - 1.6, 0.14, z + 0.3, z + Math.min(h - 1, 3.4), plain(0x5a5148, 0x5a5148, { neon: 0xb98a46 }));
  });
}

/** An end block of the hotel: a broad wall of stone that leans back as it rises, a wall of glass on its far side. */
function endBlock(s: Stage, z: number) {
  const { box, prism, turn, rod, plain } = s;
  // the flank leans out at its foot: a plane through both ends of the foot and the top, all glass, its floors marked
  const a = 4.332, b = 0.503;
  prism(ccw([[24888.6, 11247.8], [24894.6, 11250.2], [24894.6, 11278.5], [24885, 11279]]), z - 1, z + 27, { wall: Wall.TRAVERTINE, wc: STONE, rc: GLASS, roof: Roof.SLAB, plane: [a, b, z - a * 24888.6 - b * 11248], neon: 0x2a2418 });
  prism(ccw([[24894.6, 11250.2], [24909.5, 11250], [24909, 11279], [24894.6, 11278.5]]), z - 1, z + 27, { wall: Wall.TRAVERTINE, wc: STONE, rc: DECK, neon: 0x4a3a22 });
  for (let k = 1; k < 9; k++) { const h = k * 3, x = (e: number) => 24888.6 - 3.6 * e + h * 0.222; rod([x(0), 11249], z + h, [x(1), 11278.5], z + h, 0.24, SLAB); }
  for (let y = 11253; y < 11277; y += 4) rod([24885.2 + (11279 - y) * 0.116, y], z, [24894.5, y], z + 27, 0.12, 0x8fa3a8);
  prism(poly("24895,11250.2 24909.5,11250.4 24909.3,11278.5 24894.6,11278.5"), z + 27, z + 27.6, { roof: Roof.PLAIN, wc: SLAB, rc: DECK });
  // the set back floor and the round terrace on it with its bronze ring
  prism(poly("24897,11261 24909,11261 24909,11277 24897,11277"), z + 27, z + 30.4, { wall: Wall.CURTAIN, wc: 0xd9d0c0, rc: DECK, floor: 3.2 });
  const c: P = [24905.4, 11265];
  turn(...c, [[z + 30.4, 6.6], [z + 30.9, 7], [z + 31.4, 7]], 0xc9b79a);
  for (const q of thick(arc([c[0] + 0.6, c[1] + 1], 2.8, 30, 330, 14), 0.7, false)) prism(q, z + 31.4, z + 32.6, plain(0x6d5a48, 0x80684f));
  box(24911, 11272, [1, 0], 1.6, 9, z + 27, z + 31.6, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: LIGHT, rc: SLAB });
  for (const x of [24898.5, 24903, 24908]) rod([x, 11252.5], z + 27.6, [x, 11252.5], z + 28.8, 0.5, 0x4f7a3a);
}

/** The tower that closes the hotel towards the sea: balconies right across it between two stone piers, a solid flank, the round terrace on top. */
function seaTower(s: Stage, z: number) {
  const { box, prism, turn, rooms, plain } = s;
  const a: P = [25137.6, 11126.8], b: P = [25162.2, 11142.6], u = unit(a, b), o: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t: number, e: number): P => [a[0] + u[0] * t + o[0] * e, a[1] + u[1] * t + o[1] * e];
  const body = ccw([a, b, at(l, -22), at(0, -22)]);
  prism(body, z - 1, z + 31.5, { wall: Wall.TRAVERTINE, wc: STONE, rc: DECK });
  box(...at(l / 2, 0.06), u, l - 3, 0.12, z + 0.3, z + 5.4, plain(GLASS, GLASS, { neon: 0x9a7638 }));
  for (let k = 0; k < 8; k++) {
    const h = z + 5.8 + k * 3.2;
    box(...at(l / 2, 0.07), u, l - 3.2, 0.12, h + 0.3, h + 2.8, plain(GLASS));
    box(...at(l / 2, 0.75), u, l - 2.4, 1.5, h - 0.1, h + 0.28, plain(SLAB, SLAB, { neon: 0x8a6a3a }));
    box(...at(l / 2, 1.45), u, l - 2.8, 0.14, h + 0.28, h + 1.2, plain(RAIL, SLAB, { airy: true }));
    rooms([at(1.8, 0.05), at(l - 1.8, 0.05)], h + 0.2, 1, 3.2, 3.4, 0.4);
  }
  for (const t of [0.8, l - 0.8]) box(...at(t, 0.8), u, 1.6, 2.2, z, z + 32.4, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: LIGHT, rc: SLAB, neon: 0x8a6832 });
  box(...at(l / 2, -0.2), u, l, 0.7, z + 31.5, z + 32.3, plain(SLAB));
  for (let t = 2.4; t < l - 2; t += 1.3) box(...at(t, -1.4), u, 0.9, 1, z + 31.5, z + 32.5 + hash(Math.round(t * 7), 7102) * 0.4, plain(0x55783a, 0x6a9046));
  // the raised slab beside the round terrace, the terrace and its ring
  prism(ccw([at(l - 9, -6), at(l - 0.5, -6), at(l - 0.5, -18), at(l - 9, -18)]), z + 31.5, z + 34, plain(0xc9bca6, GREY));
  const c: P = [25141, 11148.6];
  turn(...c, [[z + 31.5, 8], [z + 33, 8.6], [z + 34, 8.6]], 0xc6b395);
  for (const q of thick(arc([c[0] + 0.5, c[1] + 0.5], 3.2, -30, 270, 16), 0.8, false)) prism(q, z + 34, z + 35.4, plain(0x6d5a48, 0x80684f));
}

/** The roof behind the wings: the sand coloured terraces with their beds and leaf canopies, the grey roofed glass pavilions, the plant. */
function roofs(s: Stage, z: number) {
  const { box, prism, turn, rod, plant, plain, bush } = s;
  // one floor of terrace over the whole block, from just behind the front parapet to the back
  const s0 = along(24906.6), s1 = along(25098), run = Array.from({ length: 34 }, (_, k) => bay(s0 + ((s1 - s0) * k) / 33, s0 + ((s1 - s0) * (k + 1)) / 33));
  prism(ccw([...run.slice(0, -1).map(q => q.at(0, -0.3)), run[32].at(run[32].l, -0.3), ...run.slice(0, -1).reverse().map(q => q.at(0, -depth(q.at(0, 0)[0]) + 0.4))]), z + 30.1, z + 30.5, plain(DECK, DECK));
  // the western terrace's winding white path and the green along its front edge
  const wander: P[] = pts("24912,11277.5 24919,11280 24927,11278.5 24934,11281.5 24941,11279.5 24949,11281 24956,11279 24964,11280.5 24971,11277").map(([x, y]): P => [x - 2.4, y - 23]);
  for (const q of thick(wander, 1.3, false)) prism(q, z + 30.5, z + 30.6, plain(SLAB, SLAB));
  for (const q of thick(pts("24912,11274.6 24925,11276.6 24940,11276.8 24955,11276").map(([x, y]): P => [x - 2.4, y - 23]), 1.2, false)) prism(q, z + 30.5, z + 30.8, plain(0x5c7a3e, 0x6d8c48));
  const pavilion = (p: P[], b: number, t: number) => { prism(offset(p, -0.8), b, t - 0.9, { roof: Roof.PLAIN, wall: Wall.CURTAIN, wc: 0xbfc6c4, rc: GREY, floor: 3.2 }); prism(p, t - 0.9, t - 0.35, plain(FASCIA, FASCIA)); prism(offset(p, -0.25), t - 0.35, t, plain(GREY, GREY)); };
  pavilion(seen(34.5, "24915,11306.5 24940,11308 24969,11305 24969,11293 24940,11295 24916,11293"), z + 30, z + 34.6);
  pavilion(seen(33, "24969,11298 24981,11298 24981,11286 24976,11280 24969,11284"), z + 30, z + 33);
  pavilion(seen(34.5, "25019,11300 25050,11290 25085,11269 25071,11250 25040,11266 25012,11277"), z + 30, z + 34.6);
  // the white machine floor over the western core
  const m = seen(35, "24984.5,11302 25015,11295 25011,11279 24981.5,11286");
  prism(m, z + 30, z + 34.6, { roof: Roof.PLAIN, wall: Wall.TRAVERTINE, wc: LIGHT, rc: 0xded8cc }); prism(offset(m, -1.2), z + 34.6, z + 34.9, plain(0xcfc9bd, 0xc3bdb2));
  for (const q of thick([...m, m[0]], 0.6, false)) prism(q, z + 34.6, z + 35.6, plain(SLAB));
  plant(m, z + 34.9, 16, 7103);
  // the air units in rows over the eastern core
  const units = seen(31, "25079,11258 25087,11262 25113,11238 25104,11230");
  prism(units, z + 30, z + 30.5, plain(0xc9c2b4, 0xbdb6a8));
  for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) { const q: P = [25081 + k * 3.8 - j * 2.6, 11236 - k * 3.2 - j * 3.4]; box(...q, [0.75, -0.66], 3.6, 2, z + 30.5, z + 31.9, plain(0xb4bbbf, 0xd9dcdb)); }
  // planted beds in curves, round seats and the canopies like golden leaves
  const bed = (p: P[], c = 0x846c58) => { prism(p, z + 30.4, z + 30.85, plain(0xb9a58a, c)); };
  for (const [x, y, a, b, t] of [[24920, 11283, 6, 3, 0.2], [24945, 11282, 9, 3.4, -0.15], [24963, 11281, 6, 2.6, 0.3]]) bed(oval([x - 2.4, y - 23.2], a, b, t));
  for (const [x, y, a] of [[24922, 11291, 7], [24939, 11290, 5], [24956, 11278, 6]]) bed(oval([x - 2.4, y - 23.2], a, 1.2, 0.1), 0x74804a);
  for (const [x, y, r] of [[24911, 11281], [24917, 11278], [24929, 11285], [24953, 11279], [24964, 11284], [24996, 11274], [25008, 11271], [25031, 11262], [25048, 11252], [25071, 11236]].map(([x, y], i) => [x - 2.4, y - 23.5, 0.9 + hash(i, 7104) * 0.5])) bush(x, y, r, Math.round(x + y), z + 30.3);
  for (const [x, y, r] of [[24987, 11279, 2.2], [24986, 11273, 1.8], [25009, 11277, 2.4], [25010, 11266, 1.6], [25041, 11262, 2.6], [25041, 11262, 1.4], [25022, 11266, 1.5]]) turn(x - 2.4, y - 23.2, [[z + 30.2, r], [z + 30.8, r], [z + 30.9, r * 0.6]], 0xe6dcc8);
  for (const [x, y, r] of [[24915, 11288, 1.6], [24933, 11279, 2], [24950, 11291, 1.8], [24967, 11287, 1.6], [24994, 11268, 1.9], [25015, 11264, 1.8], [25033, 11257, 2], [25055, 11246, 1.8]]) {
    const q: P = [x - 2.4, y - 23.2]; rod(q, z + 30.2, q, z + 33, 0.16, TIMBER);
    for (let k = 0; k < 6; k++) { const a = k * 1.047; prism(ccw([q, [q[0] + Math.cos(a - 0.34) * r, q[1] + Math.sin(a - 0.34) * r], [q[0] + Math.cos(a) * r * 1.6, q[1] + Math.sin(a) * r * 1.6], [q[0] + Math.cos(a + 0.34) * r, q[1] + Math.sin(a + 0.34) * r]]), z + 33 + (k % 2) * 0.15, z + 33.25 + (k % 2) * 0.15, plain(0xc9a96e, k % 2 ? 0xd8bb80 : 0xc49f62, { airy: true, neon: k % 3 ? undefined : 0x9a7830 })); }
  }
  // the sunk garden of brown gravel on the west terrace
  bed(seen(31, "24951,11285 24960,11288 24968,11285 24967,11278 24958,11276 24950,11279"), 0x8a6e62);
}

/** The roof pool at the sea end: its white deck, palms and flat white sunshades, the bar under its curved brown roof along the outer edge. */
function roofPool(s: Stage, z: number) {
  const { box, prism, turn, rod, plain, add, person } = s, h = z + 31.1;
  prism(seen(30, "25097,11222 25111,11233 25128,11214 25148,11188 25155,11176 25140,11168 25122,11180 25104,11207"), z + 29, h, plain(LIGHT, 0xe4d9c8));
  const water = curve(seen(30, "25106,11212 25110,11216 25117,11213 25124,11203 25130,11196 25137,11189 25139,11183 25134,11179 25128,11182 25122,11180 25117,11187 25111,11199 25106,11205"), 3);
  prism(offset(water, 0.7), h, h + 0.2, plain(WHITE, WHITE));
  prism(water, h, h + 0.26, plain(0x66c6d4, 0x66c6d4, { neon: 0x1f6f8a }));
  turn(25131.5, 11159, [[h, 2], [h + 0.45, 2], [h + 0.5, 1.4]], 0x9bd4da);
  for (const [i, [x, y]] of ([[25119, 11188], [25125, 11182], [25131, 11175], [25136, 11169], [25113, 11196]] as P[]).entries()) { turn(x + 1.5, y + 2.4, [[h, 1.3], [h + 0.45, 1.2]], 0xe6dcc8); add({ k: "palm", x: x + 1.5, y: y + 2.4, b: h, h: 4.6, r: 1.9, seed: 7105 + i }); }
  for (let k = 0; k < 9; k++) {
    const q: P = [25138.5 - k * 3.2, 11169.5 + k * 3.3], w: P = [q[0] - 2.6, q[1] - 2];
    rod(q, h, q, h + 2.4, 0.08, WHITE);
    box(...q, [0.62, -0.78], 2.5, 2.5, h + 2.4, h + 2.6, { roof: Roof.HIP, slope: 0.18, wc: WHITE, rc: WHITE });
    for (const e of [-1.5, 1.5]) box(q[0] + e * 0.62, q[1] - e * 0.78, [0.78, 0.62], 1.8, 0.7, h, h + 0.45, plain(0xb98a5c, WHITE));
    if (k % 3 === 0) person(w[0], w[1], 7106 + k);
  }
  // the bar: a long curved roof of red brown slats on posts, over the edge that looks inland
  const bar = seen(31, "25118,11236 25140,11210 25156,11184 25148,11181 25133,11204 25111,11228");
  for (const q of bar) rod(q, z + 29, q, h + 3.2, 0.2, TIMBER);
  for (let k = 0; k < 17; k++) { const t = k / 17, x = 25115 + t * 35.5, y = 11207 - t * 48; prism(ccw([[x - 2.6, y - 2], [x - 1.7, y - 3.2], [x + 4, y + 1.6], [x + 3.1, y + 2.8]]), h + 3.2, h + 3.6, plain(0x7a4634, k % 2 ? 0x8f5440 : 0x7e4938)); }
  box(25141, 11181, [0.6, -0.8], 14, 3, h, h + 1.2, plain(0x6a4030, 0xd9c7a8));
}

/** The base under the wings, out in three stepped parts: red terraces with round beds, gravel roofs, the chequered terrace with its wavy planter. */
function bases(s: Stage, z: number) {
  const { box, prism, turn, plain, bush } = s;
  podium(s, poly("24910,11237 24977,11234.5 24977,11246 24910,11248"), z, 10.4, 0x7c7072);
  podium(s, poly("24919,11227 24970,11225.5 24970,11237 24919,11238.5"), z, 5.4, 0x90605a);
  for (const [x, a, b] of [[24928, 5, 3.4], [24940, 6, 3], [24951, 4, 3]]) { const c: P = [x, 11232.4]; prism(oval(c, a, b), z + 5.4, z + 6, plain(0xcfc3ac, 0x52773c)); for (let k = -2; k <= 2; k += 2) bush(c[0] + (k * a) / 3.2, c[1] + (hash(x, k, 7107) - 0.5) * 2, 1.3, x + k, z + 5.8); }
  podium(s, poly("25005,11219 25055,11199 25064,11213 25010,11234"), z, 9.6, 0x77696c);
  podium(s, poly("25077,11188 25086,11196 25126,11145 25117,11138"), z, 10.4, 0x7c7072);
  podium(s, poly("25068,11172 25078,11178 25110,11145 25101,11137"), z, 5.4, 0xb4968a);
  // the chequered floor and the serpent of white stone with its shrubs
  const u = unit([25072, 11173], [25104, 11140]), n: P = [-u[1], u[0]];
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) box(25072 + u[0] * (i * 3 + 2) + n[0] * (j * 2.6 - 2.6), 11173 + u[1] * (i * 3 + 2) + n[1] * (j * 2.6 - 2.6), u, 2.6, 2.4, z + 5.4, z + 5.52, plain(0x8f5f58, 0x946660));
  const wave: P[] = Array.from({ length: 33 }, (_, k): P => { const t = (k / 32) * 44, w = Math.sin(t * 0.75) * 1.4 + 5.2; return [25074 + u[0] * t + n[0] * w, 11176 + u[1] * t + n[1] * w]; });
  for (const q of thick(wave, 0.8, false)) prism(q, z + 5.4, z + 6.6, plain(SLAB));
  for (let k = 2; k < 32; k += 3) bush(wave[k][0] - n[0] * 1.5, wave[k][1] - n[1] * 1.5, 1.1, 7108 + k, z + 5.5);
  // the steps of the western end down to the garden, the round seats at its foot
  for (let k = 0; k < 4; k++) box(24914.5, 11229 - k * 1.3, [1, 0], 8, 1.4, z - 0.5, z + 2.4 - k * 0.55, plain(CREAM, 0xd8ccb4));
  turn(24987.5, 11227, [[z, 3.6], [z + 0.8, 3.6]], 0xd9cdb6); for (const [x, y] of [[24986, 11228], [24990, 11226], [24985, 11224.5]] as P[]) bush(x, y, 2, x, z + 0.6);
}

// ---- the grounds -------------------------------------------------------------------------------------------
/** The pools: the western one round its island, the sea side one with sandy points, the grotto's, the little one under the lattice, the children's. */
const WEST = curve(poly("24960,11180 24970,11184 24979,11180 24985,11174 24987,11164 24982,11162 24979,11166 24974,11164 24975,11160 24982,11158 24988,11156 24987,11150 24980,11148 24974,11146 24971,11140 24972,11132 24970,11124 24964,11117 24958,11116 24956,11122 24959,11127 24954,11132 24948,11130 24945,11126 24942,11132 24941,11140 24944,11146 24941,11152 24935,11154 24934,11162 24938,11169 24944,11171 24954,11171"), 3);
const SEA_SIDE = curve(poly("25031,11138 25036,11141 25044,11140 25047,11135 25046,11132 25048,11128 25053,11126 25056,11128 25058,11131 25061,11129 25066,11125 25070,11122 25076,11121 25083,11120 25085,11115 25084,11108 25079,11102 25076,11098 25070,11096 25064,11098 25058,11096 25052,11096 25047,11092 25040,11087 25032,11083 25024,11084 25020,11089 25020,11095 25024,11099 25028,11102 25031,11106 25032,11110 25029,11115 25029,11122 25031,11126 25032,11132"), 3);
const GROTTO = curve(poly("25003,11109 25007,11115 25012,11120 25019,11121 25022,11116 25021,11111 25017,11109 25011,11108 25006,11107"), 3);
const LATTICE = curve(poly("24983,11137.5 24985.5,11140 24990,11140.5 24994,11143.5 24998.5,11142 24997.5,11137.5 24993,11133 24987.5,11131.5 24984,11133.5"), 3);
const KIDS = curve(poly("24860.5,11112.5 24864,11118 24869,11121 24875,11121 24878,11118 24880,11114 24884,11107.5 24885.5,11105.5 24890,11106.5 24892,11104.5 24888,11102 24888.5,11097 24891,11093 24894,11090 24895,11085 24893,11079 24890,11075 24887,11070.5 24882,11068 24876,11070 24872,11073 24869.5,11079 24869,11082 24871,11085 24870,11090 24865,11095 24861,11100 24862,11105"), 3);
/** The island of the western pool, the two of the sea side one, and the sandy points that reach into it. */
const ISLE = curve(poly("24956,11167 24961,11172 24968,11169.5 24969,11161 24963,11155.5 24957,11158.5"), 4);
const ISLE_E = curve(poly("25041,11115 25047,11119 25054,11118 25060,11114 25063,11108 25061,11104 25054,11104 25051,11101 25046,11103 25041,11104 25040,11109"), 4);
const POINTS: P[][] = [poly("25045,11135 25054,11133 25059,11129 25056,11124 25049,11124 25047,11129"), poly("25068,11122 25074,11121 25083,11119 25084,11112 25079,11110 25074,11112 25069,11113 25067,11118")];
/** The lagoon between the hotel and the pools, with the white sand path through it. */
const LAGOON = curve(poly("24992,11216 24998,11219.5 25007,11218.5 25016,11214 25023,11207 25028,11202.5 25035,11200.5 25041.5,11202.5 25047,11199.5 25048,11190 25045,11182 25039,11177.5 25030,11175.5 25019,11176 25012,11178 25004,11183 24998,11187 24992.5,11193.5 24988,11200 24987,11205 24992.5,11207 24991.5,11213"), 3);
/** The garden stream west of it, under the straw pods, and the one that winds along the sea wing to the white house. */
const WEST_POND = curve(poly("24885,11240 24893,11244 24900,11241 24901,11232 24905,11226 24915,11222 24924,11224 24932,11221 24946,11222 24958,11219 24964,11213 24958,11208 24948,11206 24936,11209 24924,11213 24912,11216 24903,11212 24893,11214 24885,11224"), 3);
const STREAM: P[] = pts("25049,11181 25058,11176 25062,11167 25057,11157 25064,11149 25076,11141 25085,11132 25096,11127 25108,11127 25121,11124 25134,11121 25146,11124 25157,11129 25166,11135 25172,11143");
/** The leaf shaped canopies on the lagoon's islands: centre, size, turn. */
const LEAVES: [number, number, number, number][] = [[25009, 11203, 3.6, 0.6], [25002.5, 11191.5, 3, 1.8], [25017, 11192, 5.8, 1.3], [25030.5, 11184.5, 3, 0.2], [25038, 11194, 3.2, 2.4]];
/** Planted beds in the paving: centre, half lengths, turn. */
const BEDS: [number, number, number, number, number][] = [
  [24982, 11230, 6, 4.5, 0], [24975, 11233, 3, 2.6, 0], [24995.5, 11226, 6, 5, 0.4], [24951, 11217, 9, 7, -0.3], [24965, 11199, 2.2, 4, 0.5], [24945, 11192, 5, 8, 0.8], [24970, 11183, 11, 4, -0.5], [24983.5, 11177, 5, 4, -0.8],
  [25003.5, 11161, 7, 8, 0], [25004, 11182, 6, 2.6, -0.3], [25022, 11170, 6, 4, 0], [25040, 11165, 4, 3, 0], [25048, 11190, 5, 6, 0], [25014, 11146, 7, 3, -0.4], [24992, 11151, 4, 3, 0], [24988, 11124, 3, 9, -0.8],
  [24978, 11131, 3.4, 5, -0.7], [24977, 11110, 6, 4, 0.5], [25019, 11134, 3, 9, 0.5], [25025, 11153, 8, 4, -0.5], [25038, 11147, 6, 3, -0.5], [25055, 11140, 8, 3, -0.5], [25069, 11131, 7, 3, -0.5], [25080, 11124, 6, 3, -0.7],
  [25090, 11109, 3, 8, 0.2], [25091, 11093, 2, 8, 0], [24921, 11083, 9, 8, 0.3], [24913, 11100, 3, 10, 0.3], [24930, 11109, 7, 3, 0], [25108, 11153, 6, 8, 0.5], [25120, 11136, 5, 4, 0],
];
/** The white platforms of sand, west to east, and the walks between them down to the piers. */
const PLATFORMS: P[][] = [
  poly("24847,10997 24848.5,10944 24893,10958 24892,11000 24866,10998 24862,10990"), poly("24893,10958 24940,10971 24934,11004 24892,11000"), poly("24943,10973 24998,10988 24994,11011 24950,11012 24941,11000"),
  poly("24999,10988 25042,11002 25040,11020 25000,11012"), poly("25044,11002.5 25104,11023 25094,11043 25068,11047 25052,11040 25045,11030"), poly("25098,11051 25108,11024 25150,11042 25143,11069"),
  poly("25153,11044 25180,11053 25172,11076 25158,11071 25150,11056"), poly("25186,11055 25214,11064 25212,11089 25182,11082"),
];
const WALKS: P[][] = [
  pts("24892,11000 24893,10965 24894,10950"), pts("24997,11014 25006,10988 25009,10977"), pts("25090,11077 25094,11062 25095,11048 25102,11030 25108,11018 25107,11014"), pts("25140,11098 25143,11080 25151,11055 25156,11041"),
  pts("25170,11112 25177,11085 25186,11056"), pts("25073,11048 25074,11040 25073,11030"), pts("24846,11004 24858,10997 24866,10988"),
];
/** The inner road from the western gate to the white house, the lane along the eastern fence, the drive down from the road and its loop. */
const INNER: P[] = pts("24914,11070 24918,11064 24925,11060 24932,11060 24938,11067 24946,11070.5 24962,11071 24974,11067 24987,11063 24999,11059.5 25012,11058 25026,11059.5 25040,11066 25057,11075 25073,11079.5 25085,11079 25095,11080 25111,11083 25127,11091 25140,11099 25153,11109 25165,11113 25176,11117");
const LANE: P[] = pts("25197,11100 25193,11132 25189,11151 25182,11172 25173,11195 25167,11210 25157,11232 25146,11256 25134,11280 25122,11303 25112,11320");
const DRIVE: P[] = pts("25018,11394 25002,11372 24988,11356 24980,11340 24979,11326 24984,11315 24994,11309 25010,11308");
const RAMP: P[] = pts("25040,11309 25060,11308 25080,11301 25094,11293 25102,11280 25104,11265 25099,11252 25090,11243");

/** The cabins along the middle pier, west and east by turns. */
const CABINS: P[] = pts("25014.5,10960.5 25024.5,10964.5 25019,10952.5 25028.5,10957 25023.5,10944 25032.5,10947.5 25032.5,10922.5 25042,10927 25036,10914.5 25046.5,10918.5 25040.5,10906.5 25050.5,10911 25044,10898.5 25054,10903.5 25048,10890.5 25058,10895");
/** The planks of the three piers: the western one's head of three gangways between two stages, the middle one with a stage under each cabin, the eastern one's like the western. */
const PIERS: P[][] = [
  ...thick(pts("24893,10951 24911,10893"), 3.6, false), poly("24895,10890 24909,10896 24926.5,10901.5 24930,10892 24923,10890 24905,10883 24898,10880.5"),
  ...thick(pts("24908,10885 24915.5,10863"), 4.4, false), ...thick(pts("24914.7,10888 24922.5,10865"), 4.4, false), ...thick(pts("24921,10890 24928,10868"), 4.4, false),
  poly("24902.5,10861 24908,10859.5 24932,10868.5 24940,10874 24940,10851.5 24921,10843 24910,10840.5"),
  ...thick(pts("25006,10990 25052,10884"), 3.2, false), poly("25000.5,10966 25015,10969.5 25017,10964 25008,10960.5"),
  ...CABINS.map(([x, y], i): P[] => rect([x + (i % 2 ? 1.8 : -1.8), y + (i % 2 ? 0.86 : -0.86)], [0.9, 0.43], 9.6, 5.6)),
  rect([25032.5, 10934.5], [0.9, 0.43], 24, 10.4), rect([25056, 10878.5], [0.9, 0.43], 15, 10),
  ...thick(pts("25101,11031 25133,10971"), 3.8, false), poly("25120,10967 25145.5,10978 25151,10976 25150,10968 25146.5,10967 25141,10958 25119,10958.5"),
  ...thick(pts("25130,10960 25142.5,10933"), 4.6, false), ...thick(pts("25136.8,10964 25149,10936"), 4.6, false), ...thick(pts("25143.5,10967 25156,10940"), 4.6, false),
  poly("25132,10923.5 25136,10924.5 25134,10930 25140,10933 25158,10941 25164.5,10944 25167.5,10939.5 25170,10939.5 25170,10921 25165.5,10917 25168,10911 25158,10906.5 25153,10913 25150,10910.5 25143,10910 25140,10915 25136.5,10914"),
];

/** Footprints nothing may grow through. */
const BUILT: P[][] = [
  poly("24883,11249 24910,11224 24972,11222 25000,11218 25060,11192 25105,11138 25137,11122 25166,11143 25150,11164 25120,11205 25096,11235 25072,11258 25040,11276 25000,11286 24950,11290 24884,11282"),
  poly("24889,11177 24940,11180 24938,11200 24890,11202"), poly("24902,11115 24940,11113 24940,11163 24902,11163"), poly("24984,11076 25016,11076 25017,11108 24984,11110"), poly("25177,11055 25213,11063 25212,11120 25177,11114"),
  poly("24936,11040 24985,11038 24986,11112 24936,11113"), poly("24945,11004 24994,11008 25096,11045 25090,11075 25040,11063 24945,11050"), poly("24838,10972 24870,10980 24862,11020 24838,11016"),
  poly("25148,11072 25178,11083 25172,11106 25146,11096"), poly("24846,11140 24880,11141 24878,11168 24862,11166 24846,11152"),
  poly("24990,11064 25078,11072 25078,11092 24990,11083"), poly("25103,11086 25141,11086 25141,11112 25103,11112"), poly("25108,11308 25124,11312 25156,11236 25138,11228"), poly("25134,11194 25164,11194 25164,11228 25134,11228"),
];

/** Thatched and canvas sunshades where the satellite shows them, one by one. */
const STRAW_AT: P[] = pts("25027,11144.5 25030,11145.5 25033,11146 25036,11146.5 25039,11145.5 25042,11146 25044.5,11145 25024,11141 25026,11142 25028,11141 25026,11109 25024,11106 25023,11104 25021,11101.5 25019,11098.5 25018,11095.5 25019,11093.5 25017,11088.5 25019,11086 25020,11083 25023,11082 25026,11081.5 25029,11081.5 25031,11082.5 25034,11083.5 25036,11085 25039,11086 25042,11086.5 25045,11087.5 25052,11094.5 25054,11095 25056.5,11095.5 25059,11096 25061.5,11096 25064,11095.5 25052,11092 25054,11091 25056.5,11091.5 25059,11092 25061.5,11093 25064,11093.5 25067,11092.5 25069.5,11093.5 25073.5,11096 25076,11097.5 25079,11098 25081.5,11100 25084,11102.5 25085,11106 25085.5,11108 25086.5,11110.5 25076,11095 25078.5,11096 25081,11096.5 25083.5,11098.5 25086,11100.5 25087.5,11102.5 25088,11106.5 25087.5,11111 25079,11092.5 25083,11093.5 25086,11095 25088.5,11096.5 25090,11098 25090,11102 25083,11090.5 25086,11092 25089,11093 25091,11095.5 25059,11136 25062,11134.5 25064,11133.5 25067,11133 25069,11131 25058,11131 25061,11129.5 25064,11128.5 25066,11128");
const CANVAS_AT: P[] = pts("24988,11173.8 24991.3,11173.3 24988,11170.8 24992,11171.2 24989,11168 24992.5,11168.3 24989,11165 24992.5,11165.8 24989.6,11162 24993,11162.8 24990,11159 24993.6,11160 24990.4,11156 24994.4,11156.6 24990.8,11153 24976.6,11183.4 24978.4,11181.8 24980.2,11180.4 24981.8,11178.8 24983,11177 24984,11175 24975.8,11189 24978.5,11188.6 24981,11187.8 24941.2,11177 24943.8,11177.5 24947,11177.8 24941,11173.5 24944.2,11173.5 24946.6,11174 24949.6,11174.2 24952.9,11174.2 24958,11174 24960.4,11174.6 24933,11178 24936,11178.5 24933.5,11174 24936.5,11174.3 24940.8,11138.5 24941.6,11136 24942,11132.5 24943,11129.5 24943.7,11126.7 24941.2,11124 24944,11121.8 24946.2,11121 24948.3,11119.3 24951.2,11116 24954.6,11114.2 24957,11113 24960,11113 24973.3,11141.7 24974.6,11139.2 24975.8,11137.5 24977.5,11135.8 24979,11134 24981.2,11132.5 24982,11130.8 24983.3,11128.8 24984.2,11126.7 24972,11118.7 24974.2,11120 24976.6,11122.5 24977.9,11124.2 24996,11166 24986,11100.5 24998.5,11115.5 24997,11119 24999,11122.5 25003,11125 25024,11122 25022.5,11125 25020.5,11128 25017.5,11130 25014,11131 24934,11160 24933,11156");
/** Lounger pairs round the pools and on the eastern lawn, with no shade open. */
const PAIRS: P[] = pts("24978,11178 24980,11175.5 24982,11172.5 24983.6,11170 24966,11120.5 24968,11123 24970,11125.5 24962,11115.5 24980,11100 25015,11107.5 25017,11104.5 25026,11121 25025.5,11125 25024,11129 25012,11116 25010,11122");

/** Palms one by one: the rows along the western walk, on the islands, among the paving, on the beach. */
const PALMS: P[] = [
  ...pts("24886,11196 24888,11188 24889,11180 24890,11172 24893,11164 24894,11156 24895,11148 24897,11140 24899,11132 24900,11124 24901,11116 24903,11108 24904,11100 24906,11092 24908,11084 24911,11076 24879,11192 24881,11183 24882,11174 24884,11165 24886,11157 24888,11148 24890,11140 24892,11131 24893,11122 24895,11113 24897,11104 24899,11095 24901,11086 24903,11078"),
  ...pts("24913,11066 24919,11056 24924,11048 24929,11040 24934,11032 24938,11024 24942,11016 24920,11072 24928,11054 24934,11046 24940,11036 24944,11028 24946,11019 24912,11045 24918,11036 24924,11028 24930,11020 24935,11012"),
  ...pts("25190,11062 25196,11069 25203,11066 25208,11072 25187,11071 25199,11060"),
  ...pts("24958,11168 24961,11165 24965,11169 24966,11163 24959,11161 24963,11159 24975,11161 24980,11160 24945,11124 24949,11133 24940,11148 24963,11150 24973,11151 24983,11153 24986,11145"),
  ...pts("25046,11115 25050,11113 25053,11116 25057,11111 25052,11108 25045,11108 25049,11106 25038,11128 25036,11119 25035,11111 25037,11100 25041,11095 25072,11117 25076,11115 25052,11130 25057,11127 25067,11139 25075,11134"),
  ...pts("24967,11212 24973,11204 24987,11222 24999,11222 24997,11172 25009,11170 25017,11158 25030,11160 25036,11172 25044,11173 25053,11186 25052,11199 25012,11207 24996,11198 25024,11199 25043,11186 25000,11181"),
  ...pts("24920,11166 24932,11168 24909,11120 24912,11092 24927,11092 24930,11078 24916,11078 24857,11082 24862,11079 24893,11096 24887,11112"),
  ...pts("25000,11140 25008,11138 25016,11148 25026,11148 25040,11152 25050,11147 25062,11143 25073,11127 25085,11120 25093,11115 25094,11104 25093,11088 25021,11076 25036,11079 25050,11083 25063,11086 25045,11160 25052,11168"),
];

export const crown: Resort = {
  name: "crown", zone: ZONES.crown,
  decks: [
    { p: poly("24862,11290 24990,11286 25060,11270 25120,11270 25135,11330 25092,11412 25010,11400 24990,11368 24855,11338"), z: 8, out: 10 },
    { p: poly("24848,11045 24940,11036 25000,11036 25097,11048 25150,11073 25216,11096 25178,11215 25140,11270 25110,11290 24880,11292 24858,11240 24850,11150"), z: 5.4, out: 9 },
    { p: poly("24846,10946 24940,10972 25000,10990 25060,11008 25105,11024 25150,11043 25214,11064 25215,11090 25150,11067 25097,11045 25000,11028 24940,11022 24846,11028"), z: 2.3, out: 6 },
  ],
  pools: [{ p: WEST }, { p: SEA_SIDE }, { p: GROTTO }, { p: LATTICE, c: C.AZURE }, { p: KIDS }, ...thick(STREAM, 7, true).map(p => ({ p, c: C.WEED, rim: 0, bathers: false }))],
  piers: PIERS.map(p => ({ p })),
  lamps: [INNER, DRIVE, LANE, RAMP, pts("24866,11124 24888,11118 24898,11098 24896,11076 24884,11060 24866,11064 24856,11086"), pts("24848,11002 24935,11012 24995,11020 25040,11036 25098,11054 25146,11072 25176,11085"), pts("24920,11228 24975,11224 25004,11215 25052,11198 25066,11180 25100,11142 25130,11124"), pts("24906,11092 24940,11090 24975,11072 25010,11076 25040,11078 25070,11090 25095,11092"), pts("24906,11218 24935,11204 24968,11200 24984,11214 24996,11232"), pts("24995,11170 25010,11150 25035,11157 25060,11135 25085,11116 25095,11095"), pts("24933,11182 24955,11187 24975,11193 24995,11168"), pts("25075,11175 25095,11150 25115,11137 25140,11122 25163,11138")],

  ground({ paint, way, ring }) {
    // gardens over the whole ground; the beach: brown sand to the water, white platforms in it, a dark hedge at their head
    paint(ZONES.crown, C.LAWN);
    paint(poly("24846,11000 24850,10880 24960,10920 25060,10960 25232,11030 25228,11082 25214,11090 25150,11068 25097,11046 25000,11016 24940,11012 24890,11003"), C.SAND);
    for (const p of PLATFORMS) paint(p, C.RIM);
    // cream paving from the hotel's feet to the buildings by the beach
    paint(poly("24908,11222 24920,11229 24975,11238 25006,11238 25055,11200 25070,11175 25102,11139 25130,11124 25120,11118 25096,11118 25098,11096 25090,11080 25040,11072 24990,11080 24975,11067 24940,11072 24922,11082 24903,11100 24898,11120 24903,11165 24892,11200 24898,11214"), C.KORDON);
    // the wooden decks round the pools
    for (const [p, w] of [[WEST, 6], [LATTICE, 3.5], [GROTTO, 2.5]] as [P[], number][]) paint(offset(p, w), C.WOOD);
    paint(offset(SEA_SIDE, 6), C.KORDON); ring(offset(SEA_SIDE, 2.4), 3.6, C.PATH);
    for (const [x, y, a, b, t] of BEDS) { const p = oval([x, y], a, b, t, 18); paint(p, C.LAWN); ring(p, 0.5, C.RIM); }
    // the pale walks that wind through the gardens
    for (const l of ["24906,11222 24918,11228 24932,11214 24950,11204 24968,11200 24978,11207 24982,11220 24994,11234", "24968,11200 24979,11192 24990,11183 24998,11172 25002,11160 24998,11148 25004,11138", "24905,11196 24925,11194 24940,11188 24955,11186 24975,11194 24989,11182", "24998,11172 25015,11166 25030,11162 25046,11172 25056,11186 25062,11196", "25030,11162 25040,11155 25052,11150 25064,11140 25074,11132 25086,11121 25093,11110", "25062,11172 25074,11160 25092,11142 25098,11135 25110,11134 25125,11131 25135,11128 25150,11135 25160,11143", "25093,11110 25097,11095 25096,11082", "24935,11092 24948,11108 24940,11113 24928,11100 24910,11104"]) way(pts(l), 3.4, C.KORDON);
    // the lagoon with its sand path, the garden stream under the pods
    paint(offset(LAGOON, 1), C.PATH); paint(LAGOON, C.WEED);
    for (const l of ["24988,11208 24996,11204 25000,11198 25008,11197 25016,11199 25026,11196 25034,11192 25040,11186 25047,11184", "25000,11198 24999,11190 25004,11186", "25016,11199 25019,11186 25026,11180"]) way(pts(l), 2.2, C.PATH);
    for (const [x, y, r] of LEAVES) paint(oval([x, y - 1], r * 1.25, r * 0.95), C.PATH);
    paint(offset(WEST_POND, 1), C.PATH); paint(WEST_POND, C.WEED);
    paint(poly("24885,11244 24900,11247 24910,11241 24916,11231 24909,11227 24902,11233 24899,11241 24892,11243"), C.WOOD);
    // the grotto's and the lagoon house's floors, the children's pool deck of red earth
    paint(curve(poly("24855,11118 24861,11127 24870,11131 24879,11128 24889,11121 24895,11112 24899,11101 24902,11090 24901,11079 24897,11071 24890,11062 24881,11060 24872,11061 24864,11066 24858,11078 24854,11092 24852,11103"), 4), C.UMBER);
    paint(poly("24920,11088 24932,11086 24936,11100 24932,11113 24916,11113 24906,11103 24911,11093"), C.PLAZA);
    // the cream terrace round the sea tower
    paint(curve(poly("25140,11195 25154,11192 25161,11182 25163,11170 25170,11160 25178,11150 25176,11138 25166,11134 25150,11143 25141,11160"), 3), C.KORDON);
    paint(poly("25136,11124 25164,11141 25161,11146 25134,11129"), C.KORDON);
    // the planted strips along the inner road, between the houses
    for (const p of [poly("24978,11040 25002,11046 25016,11050 25014,11055 24996,11052 24980,11058"), poly("25020,11052 25040,11060 25060,11069 25082,11073 25080,11077 25056,11072 25036,11063 25018,11056")]) paint(p, C.BEDS);
    // the west: the lawn with its path by the wood, the long walk under the palms, the sandy yard of the children's corner
    way(pts("24843,11146 24850,11158 24863,11167 24875,11176 24880,11190"), 2.6, C.PATH);
    way(pts("24884,11200 24892,11170 24898,11130 24905,11096 24912,11072 24925,11054 24938,11032 24946,11012"), 4.6, C.KORDON);
    paint(poly("24877,11038 24887,11040 24888,11046 24878,11044"), C.SAND); paint(poly("24861,11037 24873,11040 24872,11046 24862,11043"), C.SAND);
    // the bare ground among the loungers south of the children's pool
    paint(poly("24870,11038 24906,11050 24928,11024 24934,11006 24896,11001 24868,10998 24872,11016"), C.GROVE);
    paint(poly("24898,11046 24930,11024 24936,11006 24920,11003 24890,11030"), C.LAWN);
    // gravel forecourt between the western houses, the roads
    paint(poly("24908,11098 24924,11098 24930,11114 24920,11118 24906,11112"), C.KORDON);
    way(INNER, 5.6, C.PAVERS); way(pts("24914,11070 24916,11060 24924,11050 24930,11044"), 7, C.PAVERS); way(pts("24906,11062 24916,11064 24926,11060"), 5, C.PAVERS);
    way(LANE, 6, C.CONCRETE);
    // the arrival: the drive under palms, the loop before the doors with its planted eye, the ramp, the car park and the service yard
    paint(poly("24978,11282 24996,11279 25030,11275 25064,11262 25090,11238 25102,11244 25108,11262 25122,11262 25126,11240 25131,11236 25124,11290 25112,11320 25101,11340 25092,11382 25072,11366 25050,11364 25046,11388 25036,11390 25024,11398 25010,11392 25000,11372 24992,11362 24978,11340 24972,11318"), C.CONCRETE);
    way(DRIVE, 10, C.PAVERS); way(RAMP, 8, C.PAVERS);
    paint(oval([25024, 11313], 13, 9, -0.2, 24), C.PAVERS); paint(oval([25022, 11311], 8, 5.5, -0.2, 24), C.LAWN);
    for (const p of [poly("25042,11296 25052,11302 25066,11303 25082,11296 25094,11285 25096,11276 25088,11270 25080,11280 25064,11284 25050,11288"), poly("24988,11320 24996,11318 25006,11322 25016,11322 25030,11328 25044,11334 25040,11340 25022,11332 25004,11330 24990,11330"), poly("24988,11342 24996,11352 25006,11364 25012,11356 25004,11346 24996,11336"), poly("24955,11330 24968,11328 24974,11340 24981,11350 24975,11356 24962,11346"), poly("24972,11358 24983,11355 24990,11364 24984,11368")]) paint(p, C.LAWN);
    way(pts("25042,11341 25072,11329 25096,11317"), 1.6, C.LAWN); way(pts("25012,11348 25030,11354 25040,11357"), 1.6, C.LAWN);
    paint(poly("24940,11322 24962,11336 24956,11346 24936,11334"), C.CONCRETE); way(pts("24966,11322 24956,11338 24962,11350 24978,11362 24988,11370"), 4, C.PAVERS);
    way(pts("24843,11340 24852,11326 24862,11314 24866,11300"), 4.6, C.PATH);
    for (const x of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) way([[25046 + x * 5.4, 11330 - x * 2.3], [25048.4 + x * 5.4, 11335.6 - x * 2.3]], 0.18, C.LINE);
  },

  shapes(s) {
    const { box, prism, turn, rod, plain, add, heightAt, shade, palm, person, car, on, clear, bush, crowd, parasol, cabin, floor } = s;
    const Z = heightAt(25000, 11150);
    // ---- the hotel: end block, wing, core, wing, core, wing, sea tower; its base, its roofs, the pool up there
    endBlock(s, Z); wing(s, 24906.6, 24976, Z); core(s, 24976, 25003, Z); wing(s, 25003, 25058, Z); core(s, 25058, 25084, Z); wing(s, 25084, 25134, Z); seaTower(s, Z);
    bases(s, Z); roofs(s, Z); roofPool(s, Z);
    // the entrance's canopy on the road side, the tall glass before the hall behind it
    { const p = poly("24988,11274 25016,11268 25019,11282 24991,11288"); for (const q of p) rod(q, Z, q, Z + 8, 0.4, LIGHT); prism(p, heightAt(25000, 11280) + 4.6, heightAt(25000, 11280) + 6, plain(LIGHT, 0xd8cdb8)); }

    // ---- houses: walls, a roof with its rim, some plant; `front` glazed
    const house = (p: P[], h: number, wall: number, roof: number, o: { glass?: boolean; rim?: number; units?: number } = {}) => {
      const z = heightAt(p[0][0], p[0][1]);
      prism(p, z - 1, z + h, { roof: Roof.PLAIN, wall: o.glass ? Wall.CURTAIN : Wall.TRAVERTINE, wc: wall, rc: roof, floor: 3.4 });
      prism(offset(p, 0.45), z + h, z + h + 0.45, plain(o.rim ?? CREAM, o.rim ?? CREAM)); prism(offset(p, -0.5), z + h + 0.45, z + h + 0.6, plain(roof, roof));
      // lit windows in the walls that look our way
      p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u[0] < 0.4) return; for (let t = 2; t < l - 1.2; t += 3.6) box(a[0] + u[0] * t + u[1] * 0.06, a[1] + u[1] * t - u[0] * 0.06, u, 1.7, 0.12, z + 0.6, z + 2.4, plain(PANE, PANE, { neon: hash(Math.round(a[0] + t), i, 7140) < 0.65 ? 0xffc468 : undefined })); });
      if (o.units) s.plant(p, z + h + 0.6, o.units, Math.round(p[0][0]));
      return z + h + 0.6;
    };
    // the two grey green houses north of the western pool, the glass strip in the eastern one's roof
    house(seen(5.4, "24890,11196 24909,11202.5 24914.5,11189 24895,11183"), 5, 0xc9ab8c, 0x6f7d72, { units: 3 });
    { const z = house(seen(5.4, "24913,11195 24935,11202.5 24939,11189 24918,11182.5"), 5.4, 0xc9ab8c, 0x74827a); for (let k = 0; k < 4; k++) box(24920.8 + k * 2.6, 11187.8 + k * 0.6, [0.96, 0.27], 2.3, 4.6, z, z + 0.4, plain(0x9aa0a0, 0xd5d9d6)); }
    house(seen(4, "24915,11183 24930,11188 24933,11182 24918,11177"), 3.6, CREAM, 0x8d9086, { glass: true });
    // the shell restaurant: five humps of sand coloured plaster on arches of woven wood, the red box and the slatted terrace beside it
    { const z = heightAt(24927, 11138), shell = 0xd99c57;
      prism(curve(seen(5, "24916,11163 24926,11163 24932,11156 24937,11146 24938,11130 24933,11123 24925,11128 24921,11136 24915,11144 24916,11153"), 3), z - 1, z + 3.6, { roof: Roof.PLAIN, wall: Wall.PLAIN, wc: 0x6d4a34, rc: shell });
      for (const [i, [x, y, r]] of ([[24921.5, 11155, 6], [24926.5, 11147.5, 7.2], [24928.5, 11139.5, 7.4], [24929.5, 11131.5, 7], [24927, 11123.5, 5.6]] as [number, number, number][]).entries()) {
        turn(x, y, [[z + 3.4, r], [z + 4, r * 1.04], [z + 4.9, r * 0.92], [z + 5.8, r * 0.7], [z + 6.4, r * 0.4], [z + 6.6, 0.2]], i % 2 ? shell : 0xe0a864);
        for (let k = -2; k <= 2; k++) { const a = -1.5708 + k * 0.42, q: P = [x + Math.cos(a) * r, y + Math.sin(a) * r]; rod(q, z - 0.5, q, z + 3.4 - Math.abs(k) * 0.5, 0.22, 0xb98550); }
        box(x, y - r + 0.3, [1, 0], r * 1.1, 0.2, z + 0.2, z + 2.4, plain(0x4a3326, 0x4a3326, { neon: 0x9a6428 }));
      }
      const red = seen(4.4, "24903.5,11162 24915,11162.5 24916,11155.5 24904,11155"); prism(red, z - 1, z + 4.4, plain(0xb4352f, 0xc24a3c)); prism(offset(red, -1.4), z + 4.4, z + 4.7, plain(0x7d8e78, 0x8a9a84));
      for (let k = 0; k < 6; k++) box(24905.5 + k * 1.9, 11136 + k * 0.3, [0.2, 0.98], 9, 0.9, z + 3, z + 3.25, plain(0x8a5038, 0x9c5e42)); for (const q of pts("24905,11132 24916,11134 24903.5,11140 24914.5,11142")) rod(q, z - 0.5, q, z + 3, 0.16, TIMBER); }
    // the western houses with flat cream roofs
    for (const [t, h] of [["24940,11098 24947,11100 24949.5,11093.5 24940,11090.5", 4], ["24951,11103 24956,11105 24961,11094 24955,11092", 4.4], ["24958,11105.5 24971,11109.5 24974.5,11103.5 24973,11097.5 24961.5,11093.5", 5],
      ["24937.5,11081.5 24945,11083 24953.5,11081.5 24961.5,11085 24964,11078 24959,11073.5 24956,11076 24947,11074 24947,11071.5 24940,11069.5", 5]] as [string, number][]) house(seen(h, t), h, CREAM, 0xe4d9c4, { glass: true });
    s.plant(seen(5.6, "24938,11081 24944,11083 24947,11073 24940,11071"), heightAt(24942, 11073) + 5.6, 7, 7110);
    house(seen(5.4, "24945,11063 24966,11068 24969,11058 24965,11051 24947,11048"), 5.4, CREAM, 0xe8ddc8, { units: 2, glass: true });
    house(seen(4.6, "24965,11058 24974,11056 24975,11060 24982,11061.5 24984,11050 24969,11044"), 4.6, CREAM, 0xe8ddc8, { glass: true });
    house(seen(3.8, "24941,11053 24960,11052 24964,11044 24943,11046"), 3.6, 0xc9b496, 0xdccfb6);
    // the long halls before the beach: sage and slate roofs, the middle pair's round chimneys, the eastern one's timber front under pergolas
    house(seen(5.6, "24946,11032.5 24983.5,11044.5 24992,11023.5 24953,11011"), 5.4, CREAM, SAGE, { units: 5, glass: true });
    { const p = seen(3.6, "24953,11010 24991,11022 24993.5,11016 24956,11004.5"); for (const q of p) rod(q, heightAt(...q), q, heightAt(...q) + 3.4, 0.14, WHITE); prism(p, heightAt(24970, 11010) + 3.4, heightAt(24970, 11010) + 3.7, plain(0x9aa596, 0x8c9888)); }
    house(seen(5, "24990,11046 25009,11052 25019,11038 25018,11036 24989,11029"), 4.6, CREAM, SLATE, { units: 2 });
    for (const [x, y] of [[24998.5, 11032.5], [25011, 11036]] as P[]) { const q: P = [x - 0.3, y - 3.6], z = heightAt(...q); turn(...q, [[z - 1, 2.5], [z + 5.4, 2.5], [z + 5.5, 3.2], [z + 6.2, 2.2], [z + 6.5, 0.4]], 0x5c5650); }
    house(seen(5.2, "25019,11047 25040,11054 25041,11040 25022,11034"), 4.8, CREAM, SLATE, { units: 2 });
    { const z = house(seen(5.4, "25046.5,11063 25058,11067 25074,11070.5 25085,11076 25091,11061 25079,11057 25064,11052 25051,11048"), 5.2, 0xb08058, SAGE, { units: 4, glass: true });
      const u = unit([25048, 11045], [25088, 11058]);
      for (let k = 0; k < 16; k++) box(25049 + u[0] * k * 2.6, 11040.6 + u[1] * k * 2.6, [-u[1], u[0]], 7, 1.1, z - 2.4, z - 2.15, plain(0x8a5438, 0x9a6344));
      for (let k = 0; k <= 8; k++) rod([25049 + u[0] * k * 4.9, 11037.6 + u[1] * k * 4.9], Z - 3.4, [25049 + u[0] * k * 4.9, 11037.6 + u[1] * k * 4.9], z - 2.3, 0.18, TIMBER); }
    // the five little houses along the inner road, two more to the east
    for (const [x, y] of [[24994, 11074], [25001, 11070.5], [25013, 11069], [25024, 11068], [25034.5, 11072], [25051, 11080], [25072, 11087.5]] as P[]) { const p = rect([x, y - 2.2], [0.93, -0.36], 6, 6.4), z = heightAt(x, y - 2); prism(p, z - 1, z + 3, { roof: Roof.PLAIN, wall: Wall.PLAIN, wc: WHITE, rc: SLATE }); prism(offset(p, 0.35), z + 3, z + 3.35, plain(WHITE, WHITE)); prism(offset(p, -0.55), z + 3.35, z + 3.5, plain(0x5d6166, SLATE)); box(x, y - 5.5, [0.93, -0.36], 3, 0.2, z, z + 2.3, plain(GLASS, GLASS, { neon: 0x9a7030 })); }
    // round bars: the thatched one among white umbrellas, the dark ones, the straw pods of the garden
    const hut = (q: P, r: number, h: number, c: number) => { const z = heightAt(...q); if (!on(q)) return; turn(...q, [[z - 0.5, r * 0.62], [z + 2.4, r * 0.62]], 0x8a6a4a); for (let k = 0; k < 8; k++) { const a = k * 0.785, w: P = [q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82]; rod(w, z, w, z + h, 0.14, TIMBER); } turn(...q, [[z + h, r], [z + h + 0.35, r * 1.04], [z + h + r * 0.42, r * 0.45], [z + h + r * 0.5, 0.25]], c); };
    hut([24981, 11082], 4.8, 2.8, THATCH); hut([24946, 11104], 5, 2.8, 0x8d8074); hut([24976.5, 11214.5], 6.4, 3, 0x86705c);
    for (const [x, y, r] of [[24891.7, 11237.5, 2.8], [24895.4, 11228.5, 3], [24905.5, 11223.5, 2.8]]) { turn(x, y, [[Z - 0.6, r + 0.4], [Z + 0.35, r + 0.2]], 0xd9c9a8); hut([x, y], r, 2.3, 0xc4a878); }
    for (const q of arc([24981, 11082], 6.8, 150, 440, 9)) parasol(q, WHITE, 1.3);
    // the lagoon's leaf canopies: a pointed shield of brown straw on three legs
    for (const [x, y, r, t] of LEAVES) {
      const z = heightAt(x, y), at = (k: number, m: number): P => [x + (Math.cos(t) * k - Math.sin(t) * m) * r, y + (Math.sin(t) * k + Math.cos(t) * m) * r];
      for (const q of [at(0.5, 0), at(-0.45, 0.45), at(-0.45, -0.45)]) rod(q, z - 0.4, q, z + 3.2, 0.16, TIMBER);
      for (const [j, m] of [[0, 1], [1, 0.7], [2, 0.38]] as [number, number][]) prism(ccw([at(1.35 * m, 0), at(0.55 * m, 0.72 * m), at(-0.35 * m, 0.95 * m), at(-0.95 * m, 0.45 * m), at(-0.95 * m, -0.45 * m), at(-0.35 * m, -0.95 * m), at(0.55 * m, -0.72 * m)]), z + 3.2 + j * 0.35, z + 3.55 + j * 0.35, plain(0x9c7c58, [0xb8976c, 0xc4a577, 0xceb184][j], { airy: j === 0 }));
      rod(at(-0.95, 0), z + 4.4, at(1.35, 0), z + 3.75, 0.1, 0x7a5a3c);
    }
    // the islands and points of white sand standing in the pools, green within
    for (const [p, inner] of [[ISLE, 1], [ISLE_E, 3.2], [POINTS[0], 2.4], [POINTS[1], 2.6]] as [P[], number][]) { const z = heightAt(...p[0]); prism(p, z - 0.6, z + 0.3, plain(0xe4d6bc, 0xf2ead8)); prism(offset(p, -inner), z + 0.3, z + 0.45, plain(0x55763c, 0x6b8a48)); }
    // footbridges over the water
    for (const [a, b] of [[[25058, 11166], [25069, 11161]], [[25090, 11135], [25092, 11123]], [[25139, 11126], [25135, 11117]], [[24940, 11224], [24944, 11206]]] as [P, P][]) s.footbridge(a, b, 2.4, 0.6, 0xc9a678);
    // the leaf roofed bar standing in the western pool, on white and grey canvas, its counter in the water
    { const z = heightAt(24952, 11146);
      turn(24953, 11142, [[z - 0.4, 3.4], [z + 1.1, 3.4]], WHITE);
      for (const q of pts("24947,11152 24953,11146 24958,11139 24950,11140")) rod(q, z, q, z + 4.4, 0.16, TIMBER);
      prism(poly("24944,11156 24952.5,11150 24954,11144.5 24948,11146"), z + 3.6, z + 4, { roof: Roof.TENT, slope: 0.45, wc: 0x9d958a, rc: 0xa59d92 });
      prism(poly("24947.5,11143 24954.5,11145 24962,11139 24953,11136"), z + 3.8, z + 4.2, { roof: Roof.TENT, slope: 0.45, wc: 0xbdb5aa, rc: 0xc6beb2 }); }
    // the lattice of coloured triangles stretched over the little pool's terrace, two round wooden showers beside it
    { const z = heightAt(24999, 11146);
      for (const q of pts("24991,11152 25008,11150 25005,11139 24992,11141")) rod(q, z, q, z + 4.2, 0.18, TIMBER);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const x = 24992 + i * 1.9 + (j % 2) * 0.9, y = 11141 + j * 2.1 - i * 0.1; prism(ccw([[x, y], [x + 1.8, y], [x + 0.9, y + 1.9]]), z + 3.9, z + 4.05, plain([0xd99a94, 0xd8cfc0, 0x9ab8b4, 0xc9b49a][(i + j) % 4], [0xd99a94, 0xe4dccc, 0x9ab8b4, 0xd2bc9e][(i * 3 + j) % 4], { airy: true })); }
      for (const [x, y] of [[25008, 11157], [25012, 11155]] as P[]) turn(x, y, [[z, 1.5], [z + 3, 1.5], [z + 3.2, 1.1]], 0x9a6838); }
    // the pavilion with the brown hip roof between the two big pools
    { const p = seen(4.4, "25006,11151 25019,11164 25033,11153 25020,11140"), z = heightAt(25020, 11150); for (const q of p) rod(q, z, q, z + 3.4, 0.2, TIMBER); prism(offset(p, -3.4), z - 0.5, z + 3, { roof: Roof.PLAIN, wall: Wall.CURTAIN, wc: 0x8a6248, rc: 0x7d6a5c, floor: 3 }); prism(offset(p, -0.4), z + 3.2, z + 3.6, { roof: Roof.HIP, slope: 0.34, wc: 0x6d5a50, rc: 0x97877c }); }
    // the rock grotto: grey crags in three steps with its ribbed crown, the round eye in it, water down its southern cleft
    { const z = heightAt(24999, 11094), c: P = [25000, 11094], base = poly("24985,11099 24990,11106 24999,11110 25008,11106 25015,11095 25012,11082 24999,11077 24989,11080 24984,11088");
      const crag = (k: number): P[] => base.flatMap((a, i): P[] => { const b = base[(i + 1) % base.length]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; }).map(([x, y], i): P => { const f = k * (0.86 + hash(i, Math.round(k * 10), 7111) * 0.26); return [c[0] + (x - c[0]) * f, c[1] + (y - c[1]) * f]; });
      prism(crag(1), z - 1, z + 3, plain(0x938b80, 0xae9f8e)); prism(crag(0.86), z + 3, z + 5.2, plain(0xa1978a, 0xbcab98)); prism(crag(0.66), z + 5.2, z + 6.8, plain(0xaea291, 0xc9b6a2));
      for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832; rod([c[0] + Math.cos(a) * 4, c[1] + Math.sin(a) * 4], z + 7.3, [c[0] + Math.cos(a) * 10.5, c[1] + Math.sin(a) * 10.5], z + 5.6, 0.45, k % 2 ? 0xd3c0aa : 0xa8988a); }
      turn(...c, [[z + 6.8, 4.4], [z + 7.5, 4], [z + 7.5, 3.2]], 0xc8b7a0); turn(...c, [[z + 7.5, 3.2], [z + 7.65, 3]], 0x22323a);
      for (const [i, q] of crag(0.98).entries()) if (i % 2 === 0 && q[1] < 11096) s.boulder(q[0], q[1], 2.1, 7112 + i, [0x928c83, 0xa39c91, 0x847f77]);
      box(24996, 11079.5, [1, 0], 1.6, 0.3, z - 0.3, z + 3.2, plain(0xbfe4e8, 0xbfe4e8, { airy: true, neon: 0x3a7a90 }));
      box(25005, 11109, [0.8, -0.6], 6, 5, z + 3, z + 7, plain(0x6d625a, 0x8a6a58)); }

    // the dark roofed pavilions behind the western houses, thick shrubs between the roofs and the road
    for (const [t, h] of [["24942,11046 24950,11051 24957,11051 24963,11046 24957,11041 24945,11040", 3.5], ["24934,11044 24940,11047 24943,11040 24937,11037", 3]] as [string, number][]) { const q = seen(h, t), z = heightAt(q[0][0], q[0][1]); for (const w of q) rod(w, z - 0.3, w, z + h, 0.14, TIMBER); prism(q, z + h, z + h + 0.35, { roof: Roof.HIP, slope: 0.4, wc: 0x6d5f55, rc: 0x73655a }); }
    for (const l of [pts("24983,11051 24996,11050 25012,11054"), pts("24986,11045 25000,11047 25014,11053"), pts("25022,11055 25038,11062 25056,11071 25078,11075"), pts("24968,11046 24978,11044 24986,11038"), pts("24921,11058 24934,11058 24940,11062")]) walk(l, 2.4, 1, (x, y) => { if (clear(x, y, 0.8)) bush(x + hash(Math.round(x), 7141) - 0.5, y + hash(Math.round(y), 7142) - 0.5, 1.2 + hash(Math.round(x * 3 + y), 7143) * 0.7, Math.round(x * 5 + y)); });

    // ---- the white house with blue domes at the eastern end: arcades, awnings of plum red on its roof edges, scalloped canopies to the sea
    { const p = seen(7, "25178.5,11116 25187,11118 25187,11120 25200,11123.5 25203,11115 25206,11115 25207,11109 25205,11108 25209,11103 25211.5,11094 25212,11092 25188,11084 25187,11084.5 25178.5,11109"), z = heightAt(25196, 11090);
      prism(p, z - 1, z + 7, { roof: Roof.PLAIN, wall: Wall.ARCHES, wc: WHITE, rc: 0xeee6d8, floor: 3.5 }); prism(offset(p, 0.3), z + 7, z + 7.5, plain(WHITE, WHITE)); prism(offset(p, -0.7), z + 7.5, z + 7.6, plain(0xe0d6c4, 0xe6dccb));
      prism(seen(10, "25190,11120 25200,11123 25204,11112 25193,11108"), z + 7.5, z + 10, { roof: Roof.PLAIN, wall: Wall.ARCHES, wc: WHITE, rc: 0xeee6d8, floor: 2.5 });
      for (const [x, y, r, h] of [[25198.6, 11111.6, 3.4, 10], [25186.6, 11108, 2.7, 7.5], [25181.6, 11102, 1.9, 7.5]]) { const b = z + h; turn(x, y, [[b, r * 1.08], [b + 0.9, r * 1.08]], WHITE); turn(x, y, [[b + 0.9, r], [b + 0.9 + r * 0.45, r * 0.93], [b + 0.9 + r * 0.8, r * 0.72], [b + 0.9 + r * 1.05, r * 0.4], [b + 0.9 + r * 1.2, 0.12], [b + 1.8 + r * 1.2, 0.08]], 0x3f4f9c); }
      for (let k = 0; k < 7; k++) box(25185.6 + k * 3.8, 11081.2 + k * 1.18, [0.955, 0.297], 3.1, 4, z + 7.5, z + 7.9, { roof: Roof.PLAIN, wc: 0x6a3a50, rc: k % 2 ? 0x7d4458 : 0x8a4c5c });
      for (let k = 0; k < 4; k++) box(25181 + k * 1.3, 11101 - k * 4.6, [0.3, -0.955], 3.6, 3.6, z + 7.5, z + 7.9, { roof: Roof.PLAIN, wc: 0x6a3a50, rc: 0x7d4458 });
      for (let k = 0; k < 4; k++) { const q: P = [25189 + k * 6.6, 11076.5 + k * 2.1]; turn(...q, [[z - 1, 0.18], [z + 3.4, 0.18]], WHITE); turn(...q, [[z + 3, 3.1], [z + 3.4, 2.9], [z + 4, 1.2], [z + 4.2, 0.2]], 0xf1ece0); }
      for (let k = 0; k < 8; k++) { const q: P = [25186 + k * 3.5, 11079.6 + k * 1.08]; rod(q, z - 1, q, z + 3.6, 0.22, WHITE); } }

    // ---- the straw domed bar of two tiers and its little sister, white umbrellas round them
    { const c: P = [25114.6, 11093.4], z = heightAt(...c);
      turn(...c, [[z - 0.5, 6], [z + 2.6, 6]], 0x8a6a4c);
      for (let k = 0; k < 12; k++) { const a = k * 0.5236, q: P = [c[0] + Math.cos(a) * 8, c[1] + Math.sin(a) * 8]; rod(q, z, q, z + 3, 0.18, 0x9a4f34); }
      turn(...c, [[z + 2.9, 9.2], [z + 3.4, 9.4], [z + 4.6, 7.6], [z + 4.9, 5.6]], 0xaf8a5c); turn(...c, [[z + 4.9, 6.4], [z + 5.4, 6.5], [z + 6.4, 4.4], [z + 6.7, 2.6]], 0xb99666); turn(c[0] + 0.5, c[1] + 0.5, [[z + 6.7, 3], [z + 7.2, 2.9], [z + 8, 1], [z + 8.1, 0.2]], 0xc2a070);
      const w: P = [25132.6, 11100.5], g = heightAt(...w); turn(...w, [[g - 0.5, 4.4], [g + 2.6, 4.4]], CREAM); turn(...w, [[g + 2.6, 6], [g + 3.2, 6.2], [g + 4.4, 4.6], [g + 5, 2], [g + 5.1, 0.2]], 0xa8855a);
      for (const q of pts("25102,11091 25103,11087 25106,11084 25109,11082.5 25113,11081.5 25117,11082 25121,11083")) parasol(q, WHITE, 1.25); }

    // ---- the gardens east: the sand circle with its straw fringe, the white day beds, the cabanas with sage and blue roofs before the beach
    { const c: P = [25161.5, 11093], z = heightAt(...c); turn(...c, [[z - 0.3, 6], [z + 0.12, 6]], 0xd3bc92); for (const [i, q] of arc(c, 5.2, 0, 340, 16).entries()) turn(...q, [[z, 0.1], [z + 0.9, 0.9 + hash(i, 7113) * 0.3], [z + 1.3, 0.1]], 0xc2a46c); for (const q of arc(c, 2.4, 0, 300, 5)) box(...q, [1, 0], 1.6, 1.6, z, z + 0.5, plain(0xb98a5c, WHITE)); }
    for (const q of pts("25147.5,11097.5 25169,11104 25155,11077")) { const z = heightAt(...q); box(...q, [0.93, 0.36], 2.4, 2.2, z, z + 0.7, plain(0xd9cdb8, WHITE)); for (const e of [-1.1, 1.1]) rod([q[0] + e, q[1]], z, [q[0] + e, q[1]], z + 2.4, 0.08, TIMBER); box(...q, [0.93, 0.36], 2.8, 2.6, z + 2.4, z + 2.6, plain(WHITE, WHITE)); }
    const beachHouse = (q: P, roof: number) => { const u: P = [0.93, 0.36], n: P = [-0.36, 0.93], at = (a: number, b: number): P => [q[0] + u[0] * a + n[0] * b, q[1] + u[1] * a + n[1] * b], z = heightAt(...q);
      prism(rect(at(0, -3.4), u, 4.6, 3.2), z - 0.5, z + 0.35, plain(0x8a5e40, 0xab7c56)); prism(rect(q, u, 4.6, 4), z - 0.5, z + 2.6, plain(0xece4d4, roof)); box(...at(0, -2.02), u, 2.4, 0.12, z + 0.3, z + 2.2, plain(0x6d5a4a)); prism(rect(q, u, 5.2, 4.6), z + 2.6, z + 3, { roof: Roof.HIP, slope: 0.16, wc: roof, rc: roof }); shade(at(0, -3.4), [0.36, -0.93], "bare", WHITE, Math.round(q[0])); };
    for (const q of pts("25156.5,11068.5 25163,11070.5 25169.5,11072.5 25176,11074.5")) beachHouse(q, 0x6f8478);
    for (const q of pts("25160,11059 25166.5,11061 25173,11063")) beachHouse(q, 0x566676);
    for (let i = 0; i < 8; i++) cabin([25009 + i * 5, 11004 + i * 1.5], [0.95, 0.31], 3.4, i % 3 ? 0x6f7b72 : 0x83867f);
    for (let i = 0; i < 12; i++) { const q: P = [25006 + (i % 6) * 5.4 + Math.floor(i / 6) * 1.6, 11013 + (i % 6) * 1.6 + Math.floor(i / 6) * 5.6]; if (clear(...q, 1.2)) shade(q, [0.31, -0.95], "bare", WHITE, 7950 + i); }

    // ---- the children's pool: white canvas sails over its western half, orange sunshades all round, stepped benches, huts
    { const z = heightAt(24872, 11096), mast = (q: P, h: number) => rod(q, z - 0.5, q, z + h, 0.2, 0xd9d6cc);
      for (const [p, t] of [["24855,11102 24866,11103.5 24865,11093", 6.6], ["24865,11093 24866,11103.5 24874,11107 24877,11096", 7.4], ["24857,11094 24865,11093 24877,11096 24869,11086", 6.2], ["24869,11086 24877,11096 24879,11087 24872,11084", 5.6], ["24855,11102 24865,11093 24857,11094", 5]] as [string, number][]) prism(poly(p), z + t - 1.6, z + t - 1.3, { roof: Roof.TENT, slope: 0.42, wc: WHITE, rc: WHITE, airy: true });
      for (const q of pts("24855,11102 24866,11103.5 24874,11107 24879,11087 24869,11084 24857,11094")) mast(q, 5.4);
      for (const q of pts("24861,11098 24871,11094")) mast(q, 8.4);
      turn(24867, 11096, [[z - 0.5, 4], [z + 1, 4]], 0xd9cdb8); }
    for (let k = 0; k < 7; k++) box(24853.6 + k * 0.5, 11108.5 + k * 2, [0.97, -0.24], 6, 1.4, heightAt(24856, 11114) - 0.3, heightAt(24856, 11114) + 0.4 + (k % 2) * 0.3, plain(0xd8d2c6, 0xe8e4da));
    for (const [i, q] of pts("24866,11120.5 24872,11124.5 24879,11124 24886,11119 24891,11113.5 24895,11106 24897.5,11098 24898,11090 24897.5,11082 24894.5,11074 24889,11067 24881,11063.5 24873,11065 24866,11070 24862.5,11077 24861,11086 24857,11112 24862,11117.5").entries()) shade(q, unit(q, [24876, 11094]), "square", ORANGE, 7114 + i);
    house(seen(3.6, "24883,11137 24889.5,11135 24888,11128 24881.5,11130"), 3.4, WHITE, 0xb9b4a8);
    cabin([24854, 11127], [0.95, -0.3], 6, 0x6a7a5c, false);
    // ---- south of it: the two long thatched roofs, the gate house, the lawn of white umbrellas, the curved white beach bar
    for (const [p, h] of [["24878,11051.5 24903,11060 24905,11053.5 24880,11045.5", 3.4], ["24864,11047.5 24876.5,11051.5 24878.5,11045.5 24866,11042", 3.2]] as [string, number][]) { const q = seen(h, p), z = heightAt(q[0][0], q[0][1]); for (const w of q) rod(w, z - 0.3, w, z + h, 0.18, TIMBER); prism(offset(q, -1.6), z - 0.4, z + h, plain(0x9a7a5c)); prism(q, z + h, z + h + 0.4, { roof: Roof.HIP, slope: 0.5, wc: THATCH, rc: THATCH }); }
    house(seen(3.6, "24904,11060 24911,11061.5 24912.5,11052 24905,11051"), 3.4, 0x8a6248, 0x5d4a40);
    for (const [i, q] of pts("24896.5,11030 24904,11027 24909.5,11027.5 24915,11027 24921,11029 24922.5,11024 24916.5,11025 24911,11024 24906.5,11017.5 24901,11016 24898,11025 24905,11022 24913,11019 24918.5,11021 24924.5,11020.5 24903,11010.5 24908.5,11012 24914,11014.5 24920,11016.5 24925.5,11017.5 24904.5,11005.5 24910,11007 24916,11009 24927,11010 24923.5,11003 24917.5,11004 24911.5,11005 24906,11002 24901,11003 24900,11009 24894,11014 24890,11008").entries()) shade(q, [0.31, -0.95], "square", WHITE, 7200 + i);
    { const z = heightAt(24881, 11015), bar = curve(poly("24872,11018 24880,11025 24889,11025 24892,11018 24888,11012 24878,11009"), 4);
      prism(offset(bar, -2), z - 0.5, z + 2.6, { roof: Roof.PLAIN, wall: Wall.CURTAIN, wc: 0x8a6248, rc: 0x7d6a5c, floor: 3 }); for (const q of bar.filter((_, i) => i % 4 === 0)) rod(q, z - 0.3, q, z + 3.2, 0.14, WHITE); prism(bar, z + 3.2, z + 3.55, plain(WHITE, 0xebe6dc));
      prism(poly("24874,11023 24886,11025 24889,11019 24877,11017"), z + 3.55, z + 3.9, { roof: Roof.HIP, slope: 0.3, wc: 0x6a625a, rc: 0x6f675e });
      for (const q of pts("24876,11004 24881,11002 24886,11004 24879,10999 24885,10999.5")) { s.table(q, WHITE, q[0]); } }
    // ---- the grill house at the western end of the beach: a broad roof of grey shingles with two pointed vents
    { const p = seen(5, "24841.7,11016 24859,11018 24869.6,10984.6 24847,10977.5"), z = heightAt(24856, 11000);
      for (const q of p) rod(q, z - 0.3, q, z + 4, 0.2, WHITE); prism(offset(p, -2.6), z - 0.5, z + 4, { roof: Roof.PLAIN, wall: Wall.CURTAIN, wc: 0x7d6a5c, rc: SLATE, floor: 3.4 }); prism(p, z + 4, z + 4.6, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: 0x77767a, rc: 0x6f6e72 });
      for (const [x, y] of [[24851, 11002], [24857, 11003]] as P[]) prism(rect([x - 0.4, y - 3.6], [0.96, 0.28], 4.6, 6), z + 4.6, z + 4.9, { roof: Roof.HIP, slope: 0.75, wc: 0x8a878a, rc: 0x7d7a7e });
      for (let k = 0; k < 4; k++) prism(rect([24843.5 + k * 0.4, 10981 + k * 7.4], [0.28, -0.96], 6, 3), z - 0.3, z + 3, plain(WHITE, 0xd9d6cc)); }

    // ---- the beach: rows of turquoise and white sunshades in the sand, palms between them
    const sands = (p: P[], colour: number, kind: "square" | "round", dx: number, dy: number, seed: number, palms: number) => {
      const u: P = [0.955, 0.297], n: P = [-0.297, 0.955], m = p[0];
      for (let j = -14; j <= 14; j++) for (let i = -22; i <= 22; i++) {
        const q: P = [m[0] + u[0] * (i + (j & 1) * 0.5) * dx + n[0] * j * dy, m[1] + u[1] * (i + (j & 1) * 0.5) * dx + n[1] * j * dy], k = seed + j * 101 + i;
        if (!inside(offset(p, -1.6), ...q) || !clear(...q, 1)) continue;
        shade(q, [0.297, -0.955], kind, colour, k);
        const w: P = [q[0] + u[0] * dx * 0.5 + n[0] * dy * 0.45, q[1] + u[1] * dx * 0.5 + n[1] * dy * 0.45];
        if (hash(k, 7115) < palms && inside(p, ...w)) palm(w, 4.6 + hash(k, 7116) * 2, k, 1.7);
        if (hash(k, 7117) < 0.07) person(q[0] + 1.8, q[1] - 0.6, k);
      }
    };
    sands(poly("24869,10950 24893,10958 24892,11000 24866,10998 24864,10978"), TURQ, "square", 5.4, 5.6, 7300, 0.6);
    sands(PLATFORMS[1], TURQ, "square", 5.8, 5.4, 7400, 0.4);
    sands(PLATFORMS[2], WHITE, "round", 4.4, 4.2, 7500, 0.3);
    sands(PLATFORMS[3], WHITE, "round", 5, 4.6, 7600, 0.1);
    sands(PLATFORMS[4], WHITE, "round", 5.6, 5.6, 7700, 0.15);
    sands(PLATFORMS[5], TURQ, "square", 5.2, 5, 7800, 0.35);
    // the fan of garden before the timber house: its round straw shade, the bushes on its curved edge
    { const c: P = [25076.5, 11036]; hut(c, 3, 2.4, STRAW); for (const [i, q] of pts("25051,11030 25055,11028.5 25059,11029 25063,11029.5 25067,11031 25071,11033 25081,11038 25085,11041 25089,11042 25048,11034").entries()) bush(...q, 1.4, 7118 + i); }
    // the white canvas roofs, the pirate ship and the rowing boats on the western sand
    for (const [x, y] of [[24853, 10970], [24860, 10973], [24867, 10975.5], [24856, 10964], [24864, 10966.5], [24871, 10969], [24852, 10983], [24859, 10985], [24866, 10987]] as P[]) { const z = heightAt(x, y); for (const e of [-2.4, 2.4]) for (const f of [-1.9, 1.9]) rod([x + e, y + f], z - 0.2, [x + e, y + f], z + 2.7, 0.1, 0xb98a5c); prism(rect([x, y], [0.95, 0.31], 5.4, 4.4), z + 2.7, z + 2.9, { roof: Roof.TENT, slope: 0.22, wc: WHITE, rc: WHITE }); box(x, y, [0.95, 0.31], 2.2, 1.8, z, z + 0.45, plain(0xb98a5c, 0x8fc0dc)); }
    { const c: P = [24859, 10957.5], z = heightAt(...c), u: P = [0.96, 0.28], at = (a: number, b: number): P => [c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b];
      prism(ccw([at(-4.6, -1.8), at(2.6, -2), at(5.6, 0), at(2.6, 2), at(-4.6, 1.8)]), z - 0.3, z + 1.7, plain(0x7a5236, 0xa9764c)); prism(ccw([at(-4.6, -1.8), at(-2, -1.9), at(-2, 1.9), at(-4.6, 1.8)]), z + 1.7, z + 2.6, plain(0x6a4430, 0x9a6a44));
      for (const [a, h] of [[-0.4, 6.4], [2.6, 5]]) { rod(at(a, 0), z + 1.7, at(a, 0), z + h, 0.16, 0x6a4430); box(...at(a, 0), [-u[1], u[0]], 3, 0.12, z + h - 2.6, z + h - 0.8, plain(CREAM, CREAM, { airy: true })); } }
    for (const [x, y, t] of [[24865.5, 10954, 0.5], [24870, 10950, -0.4], [24860.5, 10949, 1.2]]) { const u: P = [Math.cos(t), Math.sin(t)], z = heightAt(x, y); prism(ccw([[x - u[0] * 1.8, y - u[1] * 1.8], [x - u[1] * 0.9, y + u[0] * 0.9], [x + u[0] * 2.2, y + u[1] * 2.2], [x + u[1] * 0.9, y - u[0] * 0.9]]), z - 0.2, z + 0.6, plain(0x8a5e40, 0xd9c49a)); }
    // lifeguard's chairs at the edge of the white sand, the low stone posts along it
    for (const q of pts("24946,10979 25058,11013 25150,11044")) { const z = heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.8, 0.1, WHITE); box(...q, [0.95, 0.31], 1.6, 1.6, z + 2.8, z + 3, plain(WHITE)); box(...q, [0.95, 0.31], 1.9, 1.9, z + 4.4, z + 4.6, plain(0xd23b2e)); }
    for (const l of [pts("24849,10944 24940,10971 24998,10988"), pts("25000,10989 25042,11002 25104,11023 25150,11042 25214,11064")]) walk(l, 3, 1, (x, y) => { if (on([x, y])) box(x, y, [0.95, 0.31], 1.1, 0.7, heightAt(x, y) - 0.6, heightAt(x, y) + 0.45, plain(0xcfc6b4, 0xe4ddcf)); });
    // the boarded walks to the piers, on the sand
    for (const l of WALKS) for (const q of thick(l, 2.6, false)) { const z = heightAt((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2); prism(q, z - 0.3, z + 0.18, plain(0xa9805c, 0xc19a72)); }

    // ---- the eastern lawn of lounger pairs under square white umbrellas; loungers round the pools
    { const u: P = [0.93, 0.36], n: P = [-0.36, 0.93]; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const q: P = [25103 + u[0] * i * 5.4 + n[0] * j * 5.2, 11060 + u[1] * i * 5.4 + n[1] * j * 5.2]; if (clear(...q, 1)) shade(q, [0.36, -0.93], (i + j) % 2 ? "square" : "bare", WHITE, 7900 + i * 7 + j); } }
    for (const [i, q] of CANVAS_AT.entries()) shade(q, [0.3, -0.95], "square", WHITE, 8000 + i);
    for (const q of STRAW_AT) if (on(q)) parasol(q, 0x9a8062, 1.2);
    for (const [i, q] of STRAW_AT.entries()) if (i % 2 === 0) shade([q[0] + 0.5, q[1] - 0.9], [0.2, -0.98], "bare", WHITE, 8200 + i);
    for (const [i, q] of PAIRS.entries()) shade(q, [0.3, -0.95], "bare", WHITE, 8400 + i);
    for (const q of pts("24997.5,11107 25000,11129 25005,11129.5 25010,11127.5 25019,11101 25014,11133")) shade(q, unit(q, [25012, 11115]), "square", BLUE, Math.round(q[0]));
    // the clipped hedges: at the head of the sand, round the eastern lawn, along the western wall of trees
    for (const l of [pts("24847,11000 24890,11002"), pts("24893,11002 24935,11010"), pts("24950,11014 24992,11016"), pts("25097,11056 25144,11071"), pts("25097,11056 25095,11074 25096,11078"), pts("25144,11072 25134,11088"), pts("25150,11076 25176,11083"), pts("24865,11056 24902,11066"), pts("24857,11132 24880,11137 24890,11146"), pts("24936,11036 24944,11045"), pts("25046,11004 25049,11024 25047,11040")]) s.hedge(l, 0.9, 1.3, Math.round(l[0][0]));

    // ---- the road side: the gate canopy over the drive, the green roofed service house, gate lodges and kiosks, the long planted roof by the fence
    { const p = seen(6, "25011,11402 25039,11386 25035,11380 25008,11394"), z = heightAt(25020, 11388); for (const q of p) rod(q, z - 0.3, q, z + 5.4, 0.45, LIGHT); prism(p, z + 5, z + 6.2, plain(LIGHT, 0xe2d8c4)); prism(offset(p, -1.5), z + 6.2, z + 6.5, plain(0xcfc4ae, 0xc6bba6)); turn(25019, 11384.5, [[z, 2.2], [z + 0.5, 2.2]], 0x55703c); bush(25019, 11384.5, 1.5, 7119); }
    house(seen(5.4, "25071,11381 25101,11390.5 25106.5,11378 25076,11368"), 5, CREAM, 0x5f8264, { units: 4, glass: true });
    // the plant yard behind it: a shed roofed in grey sheets, three round coolers
    { const z = house(seen(4, "25080,11400 25098,11405 25100,11398 25082,11393"), 3.6, 0xb9b4aa, 0xa7a39a); for (const x of [25083, 25089, 25095]) turn(x, 11398.5 + (x - 25083) * 0.27, [[z, 2], [z + 0.9, 2], [z + 1, 0.6]], 0x9aa0a2); }
    house(seen(3.6, "25043,11381 25052,11382 25053,11367 25044,11366"), 3.2, CREAM, 0x66806a);
    house(seen(4.4, "25061,11406 25074,11408 25075,11397 25062,11395"), 4, 0xd9d6cc, 0xc3c6c4);
    house(seen(4, "25109,11326 25120,11330 25124,11320 25112,11317"), 3.6, CREAM, 0x8a948a);
    house(seen(3.4, "25111,11316 25124,11319 25126,11310 25113,11308"), 3, 0xd9cdb8, 0x77706a);
    house(seen(4.2, "24949.5,11321 24968.5,11322 24969,11311 24949.5,11311"), 4, 0xc9c2b4, 0x77736c, { units: 2 });
    { const p = seen(5.6, "25108,11313 25123,11316 25154,11241 25139,11236"); const z = house(p, 5.2, CREAM, 0x66744e);
      for (let k = 0; k < 40; k++) { const t = hash(k, 7120), x = 25111.5 + t * 30 + hash(k, 7121) * 9, y = 11305 - t * 72 - hash(k, 7121) * 2; if (inside(offset(p, -1), x, y)) turn(x, y, [[z, 1], [z + 0.35, 0.8]], hash(k, 7122) < 0.5 ? 0x7d7a4a : 0x55683c); }
      for (let k = 0; k < 3; k++) box(25150 - k * 2.6, 11240 + k * 6, [0.42, -0.9], 5, 5, z, z + 0.5, plain(SLAB, 0x8d9086)); }
    { const p = seen(5, "25139,11228 25152,11232 25160,11215 25158,11200 25141,11198"); house(p, 4.6, CREAM, 0xe2d6c0, { rim: WHITE }); }
    house(seen(3, "25125,11225 25134,11230 25139,11218 25130,11213"), 2.8, 0x8d9aa0, 0x55688a);
    // beside the sea tower: the dark slatted pergola on the paved terrace
    { const p = poly("25165,11152 25172,11156 25178,11141 25171,11137"), z = heightAt(25170, 11146); for (const q of p) rod(q, z - 0.3, q, z + 3, 0.15, TIMBER); for (let k = 0; k < 9; k++) box(25166.4 + k * 0.9, 11153.4 - k * 1.8, [0.9, 0.44], 8, 0.7, z + 3, z + 3.2, plain(0x6a5248, 0x7a6055)); }
    // cars, vans and buses before the doors, in the car park, in the yards
    for (const [i, [x, y, t]] of ([[25047, 11326, 2.75], [25058, 11340, 1.9], [25062, 11339, 1.9], [25065.5, 11336, 1.9], [25089, 11338, 2.9], [25101, 11330, 1.15], [25102.5, 11318, 1.15], [25106, 11316.5, 1.15], [25076, 11363, 1.6], [25080, 11363.5, 1.6], [25084, 11365, 1.6], [25058, 11361, 2.3], [25061, 11359, 2.3], [25064, 11357, 2.3], [25010, 11368, 1.9], [25013, 11367, 1.9], [25020, 11363, 2.9], [25036, 11337, 2.0], [25032, 11336, 2.0], [25028, 11335, 2.0], [25024, 11334, 2.0], [25002, 11337, 1.9], [25041, 11346, 2.0], [25046, 11348, 2.0], [25020, 11340, 1.95], [25022.5, 11340.5, 1.95], [25030, 11342.5, 1.95], [25035, 11343, 1.95], [25038.5, 11345, 1.95], [25029, 11361, 0.6], [25033, 11357, 2.2], [25042, 11326, 2.75], [25058, 11320, 2.75], [25064, 11319, 2.75], [25072, 11364, 1.6], [25108, 11359, 0.4], [25068, 11296, 2.75], [25078, 11294.5, 0.2], [25094, 11290, 2.2], [25112, 11247, 2.4], [25115, 11250, 2.4], [25118, 11253.5, 2.4], [25120.5, 11257, 2.4], [25112, 11240, 0.9], [24944, 11330, 1.0], [24947.5, 11332, 1.0], [24956, 11326, 1.9], [24937, 11327, 1.0], [24924, 11052, 2.3]] as [number, number, number][]).entries()) car(x, y, [Math.cos(t), Math.sin(t)], 8500 + i);
    for (const [x, y, t, c] of [[25055, 11343, 1.9, WHITE], [25067, 11356, 2.3, WHITE], [25082, 11339, 2.7, 0xd9dcdb]]) s.coach(x, y, [Math.cos(t), Math.sin(t)], 11, c);
    // the eye of the loop: three rings of clipped hedge, the lodge's fountain
    for (const r of [3, 4.6, 6.2]) s.hedge(arc([25022, 11311], r, -20, 120, 12), 0.45, 0.9, 7123 + r);
    // the walls of the property: along the eastern lane and the western wood
    for (const l of [pts("25213,11092 25200,11130 25189,11170 25175,11203 25164,11229 25146,11268 25131,11300 25128,11326 25110,11368 25092,11408"), pts("24844,11000 24846,11060 24850,11110 24862,11150")]) walk(l, 3, 1, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 3.05, 0.35, heightAt(x, y) - 0.5, heightAt(x, y) + 1.8, plain(0xb9b4aa, 0xd2cdc2)); });
    // the dark firs along the lane, the tall green wall of trees on the west, palms one by one
    walk(pts("25172,11216 25182,11190 25189,11165 25192,11140"), 4.6, 0, (x, y, _dx, _dy, at) => s.tree([x - 1.5, y], 1.6, "cypress", 8600 + Math.round(at), 6.5));
    for (const [dx, seed] of [[0, 8700], [4.2, 8800]]) walk([[24847.5 + dx, 11001], [24850 + dx, 11056], [24854 + dx, 11112], [24856 + dx, 11134]], 3.4, seed % 700, (x, y, _dx, _dy, at) => s.tree([x + hash(seed, Math.round(at)) - 0.5, y], 2.3 + hash(seed, Math.round(at), 7124), "pine", seed + Math.round(at), 7 + hash(seed, Math.round(at), 7125) * 2));
    for (const [i, q] of PALMS.entries()) palm(q, 6 + hash(i, 7126) * 3.4, 8900 + i, 2 + hash(i, 7127) * 0.7);
    for (const l of [pts("25016,11392 24999,11368 24985,11350 24977,11334 24977,11322"), pts("25030,11392 25010,11366 24996,11348 24989,11334 24989,11322")]) walk(l, 7, 2, (x, y, _dx, _dy, at) => palm([x, y], 6.5, 9100 + Math.round(at), 2.1));
    // shrubs in the planted beds and on the islands
    for (const [i, [x, y, a, b, t]] of BEDS.entries()) for (let k = 0; k < Math.min(9, (a * b) / 4); k++) { const r = Math.sqrt(hash(i, k, 7128)) * 0.8, w = hash(i, k, 7129) * 6.283, q: P = [x + Math.cos(t) * Math.cos(w) * a * r - Math.sin(t) * Math.sin(w) * b * r, y + Math.sin(t) * Math.cos(w) * a * r + Math.cos(t) * Math.sin(w) * b * r]; if (clear(...q, 0.8)) bush(...q, 0.8 + hash(i, k, 7130) * 0.9, 9200 + i * 11 + k); }
    for (const [x, y] of pts("24958,11166 24963,11169 24967,11164 24961,11159 25046,11113 25052,11114 25057,11110 25050,11108 25051,11131 25077,11117 24920,11215 24940,11218 24955,11213 24897,11235 24915,11219 24998,11213 25022,11204 25040,11188 25012,11183 24993,11200")) bush(x, y, 1.5 + hash(x, y, 7131), Math.round(x * 7 + y));
    // low rocks by the waterfalls of the sea side pool
    for (const [i, [x, y]] of pts("25052,11117 25058,11113 25041,11112 25031,11121 25030,11130 25044,11137 25061,11130").entries()) s.boulder(x, y, 1.1, 9300 + i, [0xa9a39a, 0x948e85]);
    // lamps inside the beds by night, the pools' edges lit
    for (const [i, [x, y, a]] of BEDS.entries()) if (i % 3 === 0) s.lamp([x + a * 0.8, y], 2.4);

    // ---- by night the pools glow from their edges, the eaves of the straw roofs and the leaves shine
    for (const p of [WEST, SEA_SIDE, GROTTO, LATTICE, KIDS, seen(30, "25108,11211 25116,11212 25128,11195 25136,11188 25136,11182 25128,11182 25118,11188 25108,11204")]) {
      const up = p[0][0] > 25095 && p[0][1] > 11150 ? Z + 31.4 - heightAt(...p[0]) : 0.04, q = offset(ccw(p), up > 1 ? -0.4 : -1);
      walk([...q, q[0]], 2.2, 1, (x, y, dx, dy) => { if (on([x, y])) { const z = heightAt(x, y) + up; box(x, y, [dx, dy], 2.2, 1.2, z - 0.1, z, plain(0x66c4d8, 0x66c4d8, { airy: true, neon: 0x2fc0e0 })); } });
      if (up < 1) { const inner = offset(q, -3.4); walk([...inner, inner[0]], 3.6, 0, (x, y) => { if (on([x, y]) && s.classAt(x, y) === C.WATER) add({ k: "lathe", x, y, prof: [[heightAt(x, y) - 0.1, 0.55], [heightAt(x, y) + 0.02, 0.45]], tex: 0, c: 0x66c4d8, seed: 11, neon: 0x1f8fb0 }); }); }
    }
    for (const [x, y] of LEAVES) add({ k: "lathe", x, y, prof: [[heightAt(x, y) + 2.6, 0.5], [heightAt(x, y) + 3.1, 0.6]], tex: 0, c: 0xc9a060, seed: 7, neon: 0xffc060 });
    for (const [x, y, r, h] of [[24921.5, 11155, 6.3, 3.4], [24926.5, 11147.5, 7.5, 3.4], [24928.5, 11139.5, 7.7, 3.4], [24929.5, 11131.5, 7.3, 3.4], [24927, 11123.5, 5.9, 3.4], [25000, 11094, 12.5, 1.2], [25114.6, 11093.4, 9.2, 2.9], [25132.6, 11100.5, 6, 2.6], [24981, 11082, 4.8, 2.8], [24946, 11104, 5, 2.8], [24976.5, 11214.5, 6.4, 3], [25076.5, 11036, 3, 2.4]]) for (let k = 0; k < 14; k++) { const a = k * 0.4488, q: P = [x + Math.cos(a) * r, y + Math.sin(a) * r]; box(...q, [1, 0], 0.5, 0.5, heightAt(x, y) + h - 0.15, heightAt(x, y) + h + 0.1, plain(0x9a7a52, 0x9a7a52, { airy: true, neon: 0xffbe58 })); }

    // ---- the piers: their posts, canvas roofs on their heads, the cabins along the middle one, loungers, flags
    for (const p of PIERS) walk([...p, p[0]], 5, 1, (x, y) => { if (on([x, y]) && s.classAt(x, y) === C.WOOD) turn(x, y, [[-0.5, 0.24], [1.3, 0.24]], 0x6a4c34); });
    const tents = (c: P, u: P, n: number, w: number, d: number) => { for (let k = 0; k < n; k++) { const q: P = [c[0] + u[0] * (k - (n - 1) / 2) * w, c[1] + u[1] * (k - (n - 1) / 2) * w], z = floor(q); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + (u[0] * e * w) / 2 - u[1] * f * d * 0.5, q[1] + (u[1] * e * w) / 2 + u[0] * f * d * 0.5], z, [q[0] + (u[0] * e * w) / 2 - u[1] * f * d * 0.5, q[1] + (u[1] * e * w) / 2 + u[0] * f * d * 0.5], z + 3, 0.14, 0x7a5a3c); prism(rect(q, u, w - 0.3, d), z + 3, z + 3.3, { roof: Roof.TENT, slope: 0.6, wc: WHITE, rc: WHITE, neon: 0x9a8450 }); } };
    tents([24924.6, 10859.5], [0.97, 0.243], 3, 8.6, 10.5);
    tents([25144, 10926.5], [0.955, 0.297], 3, 5.8, 9);
    tents([25032.5, 10934.5], [0.9, 0.43], 3, 6.6, 9.4);
    for (const [i, q] of CABINS.entries()) {
      const u: P = [0.9, 0.43], v: P = [0.43, -0.9], left = i % 2 === 0, z = floor(q), o = left ? -1 : 1;
      prism(rect(q, u, 5.2, 5), z, z + 2.6, plain(0xd9d2c2, 0x56707a)); box(q[0] + v[0] * 2.55, q[1] + v[1] * 2.55, u, 3.4, 0.14, z + 0.2, z + 2.3, plain(0x3c4a52, 0x3c4a52, { neon: hash(i, 7132) < 0.6 ? 0xa87c3a : undefined }));
      prism(rect(q, u, 5.8, 5.6), z + 2.6, z + 3, { roof: Roof.HIP, slope: 0.14, wc: 0x5a7680, rc: 0x5f7a84 });
      const d: P = [q[0] + u[0] * o * 4.4, q[1] + u[1] * o * 4.4];
      box(d[0], d[1], u, 1.6, 0.8, z, z + 0.4, plain(CREAM, WHITE)); box(d[0] + v[0] * 1.6, d[1] + v[1] * 1.6, u, 1.6, 0.8, z, z + 0.4, plain(CREAM, WHITE));
    }
    { const q: P = [25056, 10879], z = floor(q); prism(rect(q, [0.9, 0.43], 14, 8), z + 2.8, z + 3.2, plain(0x3a4654, 0x44526a)); for (const e of [-6.6, 0, 6.6]) for (const f of [-3.6, 3.6]) rod([q[0] + e * 0.9 - f * 0.43, q[1] + e * 0.43 + f * 0.9], z, [q[0] + e * 0.9 - f * 0.43, q[1] + e * 0.43 + f * 0.9], z + 2.8, 0.16, WHITE); }
    for (const [a, b] of [[[24908, 10883], [24916, 10866]], [[24920, 10886], [24928, 10869]], [[25134, 10960], [25144, 10940]], [[25145, 10963], [25154, 10943]], [[24903, 10849], [24930, 10856]], [[25128, 10916], [25160, 10926]]] as [P, P][]) walk([a, b], 3.4, 1, (x, y) => { if (on([x, y])) shade([x, y], unit(a, b)[1] < -0.5 ? [1, 0] : [0.25, -0.97], "bare", WHITE, Math.round(x * 3 + y)); });
    // two white launches tied up by the middle pier's first cabins
    for (const [x, y] of [[25030.5, 10970], [25032.5, 10967]]) { prism(ccw([[x - 2.6, y - 1.4], [x + 1.4, y + 0.3], [x + 3, y + 1.6], [x + 0.8, y + 1.6], [x - 3, y - 0.2]]), -0.2, 0.8, plain(WHITE, 0xf8f8f6)); box(x - 0.6, y + 0.1, [0.9, 0.43], 1.6, 1, 0.8, 1.4, plain(0x2c4f6e, WHITE)); }
    for (const q of pts("24897,10888 24928,10900 25119,10965 25149,10975 24906,10847 25154,10912")) if (on(q)) { const z = floor(q); rod(q, z, q, z + 3.4, 0.08, WHITE); box(q[0] + 0.7, q[1], [1, 0], 1.3, 0.1, z + 2.5, z + 3.3, plain(0xd23b2e, 0xd23b2e, { airy: true })); }

    // ---- people by the pools, on the walks, under the trees, on the sand and the piers
    crowd(poly("24930,11186 24998,11186 24996,11110 24935,11112"), 34, 9400); crowd(poly("25018,11145 25090,11130 25090,11085 25020,11080"), 30, 9401); crowd(poly("24900,11222 25000,11236 25050,11195 25000,11176 24940,11188"), 24, 9402);
    crowd(poly("24858,11125 24900,11110 24898,11064 24860,11068"), 16, 9403); crowd(poly("25095,11120 25160,11120 25170,11080 25100,11080"), 9, 9404); crowd(poly("24944,11012 25000,11016 24998,10990 24946,10976"), 8, 9405);
    crowd(poly("24988,11318 25040,11318 25036,11296 24990,11298"), 6, 9406); for (const [i, q] of pts("24912,10890 24916,10862 25012,10968 25036,10930 25133,10968 25140,10935").entries()) person(q[0], q[1], 9410 + i);
    // bathers in the pools and lilos
    for (const [i, [x, y]] of pts("24865,11115 24878,11092 24885,11084 24877,11076").entries()) { const z = heightAt(x, y); turn(x, y, [[z, 0.34], [z + 0.4, 0.2]], i % 2 ? 0x8a5a40 : 0xd9a07a); }
    add({ k: "flag", x: 25004, y: 11288, t: heightAt(25004, 11288) + 9, g: 1.5 }); rod([25004, 11288], heightAt(25004, 11288), [25004, 11288], heightAt(25004, 11288) + 9.2, 0.1, 0xd9dcdb);
  },

  tree(x, y, r, k) {
    if (BUILT.some(p => inside(p, x, y))) return null;
    // the wood along the western side and the trees by the eastern fence; round the gardens palms among green crowns
    if (x < 24886 && y > 11140) return k < 0.75 ? "pine" : "leaf";
    if (x > 25150 && y > 11190) return "pine";
    if (y > 11290) return k < 0.3 && r < 3 ? "palm" : k < 0.62 ? "leaf" : "pine";
    if (y < 11046) return r < 2.6 ? "palm" : null;
    return k < 0.55 && r < 3.2 ? "palm" : k < 0.86 ? "leaf" : "pine";
  },
};
