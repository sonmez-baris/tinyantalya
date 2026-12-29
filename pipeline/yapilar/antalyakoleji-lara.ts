// Antalya Koleji's Lara campus: one long symmetrical house of three storeys, brick-red and cream, with four round ends, three courts
// raised a storey above the ground, roof pavilions over the stairs; before it a white ring on columns between two curving flights of
// steps, the flags, the paved forecourt and the gate with the name; a big car park, a drive along the front, courts and pitch beyond.
// From the 2026 satellite picture, drone photographs of the school and Street View at the gate (September 2024).
import { CP, type P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { arc, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The house's west corner, the way it runs to the south-east and the way it goes back. */
const O: P = [3082.7, 2036], U: P = [0.869, -0.494], V: P = [0.494, 0.869];
const at = (a: number, b: number): P => [O[0] + U[0] * a + V[0] * b, O[1] + U[1] * a + V[1] * b];
const poly = (q: [number, number][]) => q.map(([a, b]) => at(a, b));
const CREAM = 0xeae0cc, WHITE = 0xf6f2e8, BRICK = 0xbd5f42, ROOF = 0xc7c0b2, PAVE = 0xdcd5c6, GLASS = 0x3a4b57;

const SW = poly([[3, 3], [163, 3.6], [163, 17], [143.1, 14.2], [127.6, 22], [113.5, 22.5], [104.1, 16], [52.5, 16.5], [46, 23], [29, 22], [20.4, 16.5], [3, 16]]);
const NE = poly([[1, 37], [14.7, 38], [20.3, 34.7], [29, 33.4], [46.5, 33.5], [52.7, 39], [100.8, 39.4], [113.5, 32], [126.3, 31], [136.7, 38.2], [154.4, 38], [163, 36], [163, 50.5], [1, 47.5]]);
const CROSS = [poly([[28.9, 22], [46, 23], [46.5, 33.5], [29, 33.4]]), poly([[113.5, 22.5], [127.6, 22], [126.3, 31], [113.5, 32]])];
const COURTS = [
  poly([[-6, 19.6], [3, 16], [20.4, 16.5], [29, 22], [29, 33.4], [20.3, 34.7], [14.7, 38], [-6, 37]]),
  poly([[46, 23], [52.5, 16.5], [104.1, 16], [113.5, 22.5], [113.5, 32], [100.8, 39.4], [52.7, 39], [46.5, 33.5]]),
  poly([[127.6, 22], [143.1, 14.2], [163, 17], [163, 36], [154.4, 38], [136.7, 38.2], [126.3, 31]]),
];
const DRUMS: P[] = [at(-1.5, 10.5), at(-1.5, 44.5), at(158.8, 9.8), at(158.8, 44)];
const RING: P = at(-14.3, 28.2);
const PARK: P[] = [at(-74, 72), at(27, 69), at(30, 117), at(-60, 119)];
/** The courts beyond the south-east end: middle, length, width. */
const PLAYED: [P, "tennis" | "basket", number, number][] = [[[3306, 1954], "tennis", 34, 17], [[3292, 1937.5], "basket", 35, 18], [[3286, 1921.5], "basket", 24, 14]];
const PITCH: P[] = [[3299, 1913], [3322, 1879], [3352, 1938], [3318, 1952]];
const along: P = [0.861, -0.509];

function shapes(s: Stage) {
  const { box, prism, heightAt, plain, rod, turn, person, car, palm, lamp, bush, tree, crowd, plant, seats } = s;
  const g = heightAt(...at(80, 26)), T = g + 11.2, Y = g + 4;
  /** Boxes on the face that runs from a to b with the open air on its right. */
  const face = (a: P, b: P) => { const u = unit(a, b), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return { d, on: (from: number, l: number, z0: number, z1: number, out: number, c: number, o: Parameters<typeof box>[7] = {}) => box(a[0] + u[0] * (from + l / 2) + u[1] * out / 2, a[1] + u[1] * (from + l / 2) - u[0] * out / 2, u, l, out, z0, z1, plain(c, c, o)) }; };
  const lit = (k: number, f: number) => (hash(k, f, 4401) < 0.3 ? { neon: 0xffd98a } : {});

  // ---- the wings and the two blocks that cross between the courts
  for (const [i, p] of [SW, NE, ...CROSS].entries()) {
    prism(p, g - 1.2, T, { wall: Wall.SCHOOL, wc: CREAM, rc: ROOF, roof: Roof.PLAIN, floor: 3.7, seed: 44 + i });
    // the pale parapet round the roof
    for (let k = 0; k < p.length; k++) { const w = face(p[k], p[(k + 1) % p.length]); if (w.d > 1) w.on(0, w.d, T - 0.2, T + 0.75, 0.35, WHITE); }
  }
  // ---- the long front: bays of brick standing out, cream between, columns at the foot, a cornice over all
  { const w = face(at(3, 3), at(152, 3.55));
    for (let x = 4, k = 0; x < w.d - 8; x += 9.6, k++) {
      w.on(x, 5.2, g - 0.6, T + 0.9, 0.9, BRICK, { bright: true });
      for (let f = 0; f < 3; f++) for (const e of [0.7, 3.1]) w.on(x + e, 1.4, g + 1 + f * 3.7, g + 2.9 + f * 3.7, 1, GLASS, lit(k * 3 + e, f));
      for (let f = 1; f < 3; f++) w.on(x + 5.9, 2.8, g + 1.2 + f * 3.7, g + 2.8 + f * 3.7, 0.16, GLASS, lit(k + 71, f));
      w.on(x + 5.6, 0.5, g - 0.6, g + 3.6, 1.3, WHITE);
      // the orange lamps that light the brick from below at night
      for (const e of [0, 4.7]) w.on(x + e, 0.5, g, g + 0.45, 1.4, 0xd9cbb0, { neon: 0xffa648 });
    }
    w.on(0, w.d, g + 3.4, g + 3.9, 1.3, WHITE); w.on(0, w.d, T - 0.5, T, 1.1, WHITE);
  }
  // the windows that look into the courts from the far wing and over the cross blocks
  for (const [a0, b0, a1, b1] of [[1, 37, 14.7, 38], [20.3, 34.7, 29, 33.4], [52.7, 39, 100.8, 39.4], [136.7, 38.2, 154.4, 38]]) { const w = face(at(a0, b0), at(a1, b1)); for (let x = 0.8, k = 0; x + 2 < w.d; x += 3.4, k++) for (let f = 1; f < 3; f++) w.on(x, 2.4, g + 1 + f * 3.7, g + 3 + f * 3.7, 0.14, GLASS, lit(k + Math.round(a0), f)); w.on(0, w.d, g + 7.2, g + 7.6, 0.5, WHITE); }

  // ---- the three courts, a storey up, their round beds, pots and the steps inside them
  for (const [i, p] of COURTS.entries()) prism(p, g - 1.2, Y, { wall: Wall.SCHOOL, wc: CREAM, rc: PAVE, roof: Roof.PLAIN, floor: 4, seed: 60 + i });
  // the joints of their paving, both ways
  for (const p of COURTS) { const inner = offset(p, -0.8); for (let a = -4; a < 164; a += 3.2) for (let b = 15; b < 40; b += 1.6) { const q = at(a, b); if (inside(inner, ...q)) box(...q, V, 1.62, 0.16, Y, Y + 0.04, plain(0xbfb8a9)); } for (let b = 16.6; b < 40; b += 3.2) for (let a = -5; a < 164; a += 1.6) { const q = at(a, b); if (inside(inner, ...q)) box(...q, U, 1.62, 0.16, Y, Y + 0.04, plain(0xbfb8a9)); } }
  for (const [a, b] of [[13.2, 27.8], [58.4, 27.5], [97.6, 27.2], [143, 27]]) { const q = at(a, b); turn(...q, [[Y, 2.6], [Y + 0.6, 2.6]], 0x8a5a44); turn(...q, [[Y + 0.6, 2.2], [Y + 1.2, 1.6], [Y + 1.7, 0.3]], 0x4f7a3c); for (let k = 0; k < 6; k++) bush(q[0] + Math.cos(k) * 1.5, q[1] + Math.sin(k) * 1.5, 0.55, 4410 + k + a, Y + 0.6); }
  for (const [i, [a, b]] of [[-1, 22.5], [5, 20], [-1, 34], [5, 35], [50, 27], [109, 27], [140, 33], [150, 20], [20, 24]].entries()) { const q = at(a, b); turn(...q, [[Y, 0.55], [Y + 0.8, 0.75]], [0x8a3f2e, 0x3f7f5a, 0x3a5f9a][i % 3]); bush(...q, 0.8, 4430 + i, Y + 0.8); }
  /** A flight of steps from a court up to the floor above. */
  const flight = (a0: number, b0: number, a1: number, b1: number, z0: number, z1: number, w: number) => { const p = at(a0, b0), q = at(a1, b1), u = unit(p, q), d = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9; box(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, u, d / 9 + 0.05, w, z0 - 0.3, z0 + ((z1 - z0) * (k + 1)) / 9, plain(0xe4ddcc, k % 2 ? 0xe9e3d4 : 0xcfc8b8)); } };
  flight(9, 19, 20, 19, Y, Y + 3.6, 2.6); flight(9, 35.5, 20, 35.5, Y, Y + 3.6, 2.6);
  flight(70, 33, 79, 24, Y, Y + 3.6, 2.8); flight(90, 22, 81, 31, Y, Y + 3.6, 2.8);
  crowd(COURTS[0], 10, 4440); crowd(COURTS[1], 24, 4441); crowd(COURTS[2], 8, 4442);

  // ---- the four round ends: brick below, a railed ledge, a ribbon of windows, a raised white rim round the roof
  for (const [i, c] of DRUMS.entries()) {
    const ring = (z0: number, z1: number, r: number, col: number) => prism(arc(c, r, 0, 345, 24), z0, z1, { wall: Wall.PLAIN, wc: col, rc: col, roof: Roof.PLAIN, bright: true });
    ring(g - 1.2, g + 4.8, 6.7, BRICK); ring(g + 4.8, g + 5.2, 7, WHITE); ring(g + 5.2, g + 10.2, 6.5, CREAM); ring(g + 10.2, g + 11.5, 6.8, WHITE);
    prism(arc(c, 6.2, 0, 345, 24), g + 11.5, g + 11.6, plain(ROOF, ROOF));
    for (let k = 0; k < 24; k++) {
      const a = (k * 15 + 7.5) * 0.01745, t: P = [-Math.sin(a), Math.cos(a)], q = (r: number): P => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
      if (Math.sin(a) > 0.5) continue;
      box(...q(6.52), t, 1.45, 0.2, g + 7.2, g + 9.4, plain(GLASS, GLASS, lit(k + i * 24, 2)));
      if (k % 3 === 0) box(...q(6.72), t, 0.9, 0.2, g + 1.3, g + 3.2, plain(GLASS));
      rod(q(6.95), g + 5.2, q(6.95), g + 6.2, 0.06, 0x8d979c); rod(q(6.95), g + 6.2, [c[0] + Math.cos(a + 0.262) * 6.95, c[1] + Math.sin(a + 0.262) * 6.95], g + 6.2, 0.06, 0x8d979c);
      if (k % 4 === 1) box(...q(6.85), t, 0.5, 0.3, g, g + 0.45, plain(0xd9cbb0, 0xd9cbb0, { neon: 0xffa648 }));
    }
  }
  // ---- on the roof: the square pavilions over the stairs with their brown shades, rows of cooling units
  for (const [a, b] of [[9.9, 43], [9.9, 10.5], [49.3, 45], [48.9, 10], [107.4, 45], [106.6, 10], [146.6, 43.5], [146.2, 9.8]]) {
    box(...at(a, b), U, 6, 6, T, T + 2.4, plain(CREAM, ROOF)); box(...at(a, b), U, 7, 7, T + 2.4, T + 2.75, plain(WHITE, 0xd6d0c2));
    box(...at(a + 3.9, b), U, 1.6, 5, T + 1.5, T + 1.7, plain(0x8a4a38, 0x9a5540, { airy: true }));
  }
  for (const [a, b] of [[38.5, 40], [38, 13], [123, 40], [122.8, 13]]) for (let k = 0; k < 4; k++) for (const e of [-1.5, 1.5]) box(...at(a + e * 1.4, b - 3 + k * 2), U, 2.6, 1.2, T, T + 1.1, plain(0x9aa0a2, 0xd9dcdb));
  plant(SW, T, 22, 4451); plant(NE, T, 18, 4452);

  // ---- the door: the white ring on its columns over a round floor, the two curving flights up to the first court
  { const z = heightAt(...RING);
    turn(...RING, [[z - 0.5, 8.6], [z + 0.25, 8.6]], 0xd6cfc0); turn(...RING, [[z + 0.25, 7], [z + 0.45, 7]], 0xbfae9c);
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39, q: P = [RING[0] + Math.cos(a) * 7.4, RING[1] + Math.sin(a) * 7.4]; turn(...q, [[z, 0.45], [z + 6.2, 0.4]], WHITE); }
    for (let k = 0; k < 48; k++) { const a = k * 0.1309; box(RING[0] + Math.cos(a) * 7.6, RING[1] + Math.sin(a) * 7.6, [-Math.sin(a), Math.cos(a)], 1.06, 1.5, z + 6.2, z + 7.2, plain(0xf8f6f0)); }
    for (let k = 0; k < 8; k++) { const a = k * 0.785; box(RING[0] + Math.cos(a) * 6.6, RING[1] + Math.sin(a) * 6.6, [-Math.sin(a), Math.cos(a)], 0.5, 0.3, z + 0.45, z + 0.8, plain(0xd9cbb0, 0xd9cbb0, { neon: 0xffc070 })); }
  }
  for (const [b0, b1, b2] of [[9, 12.5, 21], [47, 43.5, 35.5]]) for (let k = 0; k < 14; k++) {
    const t = (k + 0.5) / 14, a = -25 + 19 * t, b = b0 * (1 - t) * (1 - t) + 2 * b1 * t * (1 - t) + b2 * t * t, t2 = (k + 1.5) / 14, p = at(a, b), q = at(-25 + 19 * t2, b0 * (1 - t2) * (1 - t2) + 2 * b1 * t2 * (1 - t2) + b2 * t2 * t2), u = unit(p, q), z = heightAt(...p), h = (4 * (k + 1)) / 14;
    box(...p, u, 1.6, 4.2, z - 0.3, z + h, plain(0xe8e1d0, k % 2 ? 0xded7c6 : 0xc8c1b2));
    for (const e of [-2.2, 2.2]) box(p[0] - u[1] * e, p[1] + u[0] * e, u, 1.6, 0.35, z - 0.3, z + h + 0.9, plain(WHITE));
  }
  // flags before the ring
  for (const [k, b] of [24, 28.2, 32.4].entries()) { const q = at(-27, b), z = heightAt(...q); rod(q, z - 0.2, q, z + (k === 1 ? 13 : 10), 0.1, 0xd9dcdb); if (k === 1) s.add({ k: "flag", x: q[0], y: q[1], t: z + 12.8, g: 2.2 }); else box(q[0] + 1, q[1], [1, 0], 1.9, 0.1, z + 7.6, z + 9.6, plain(0xf8f6f0, 0xf8f6f0, { airy: true })); }

  // ---- the gate over the drive: two brick piers, the beam with the name, the porter's house
  { const a = -84, piers = [at(a, 20), at(a, 42)], z = heightAt(...at(a, 31));
    for (const q of piers) { box(...q, U, 2.6, 2.2, z - 0.5, z + 8.6, plain(0x6e3f34, 0x7a483a)); box(...q, U, 3.2, 2.8, z + 8.6, z + 9.1, plain(0x8a5a48, 0x96664f)); }
    const cell = 0.2, rise = cell / CP, text = "OZEL ANTALYA KOLEJI", l = (wide(text) + 4) * cell;
    box(...at(a, 31), V, 20, 0.8, z + 5.6, z + 5.6 + rise * 6.4, plain(0x4a2c26, 0x5a3a30, { sign: { text, colours: [0xf0d68a], cell, rise, left: (20 - l) / 2 + cell * 2, up: rise * 0.7 }, bright: true }));
    box(...at(a + 3, 31), V, 7, 3.6, z - 0.4, z + 3.4, { wall: Wall.RIBBON, wc: 0x7a4a3c, rc: 0xb9a890, roof: Roof.FLAT, floor: 3.4 });
  }
  // ---- the car park, full on a school day
  for (const [j, b] of [75, 84, 90, 100, 111].entries()) for (let a = -66 + j * 2, k = 0; a < 24; a += 2.7, k++) if (hash(k, j, 4461) < 0.62) { const q = at(a, b + hash(k, j, 4462)); if (inside(offset(PARK, -2.5), ...q)) car(...q, j % 2 ? V : [-V[0], -V[1]], 4400 + k + j * 60); }
  // ---- the grounds: lamps along the drive, the blue badge on the paving, playground and pines past the far end, the pitch's goals
  for (let a = -70; a < 180; a += 17) { lamp(at(a, -4), 5); lamp(at(a, -15), 5); }
  for (const [i, q] of ([[3258, 1972], [3266, 1968], [3262, 1958]] as P[]).entries()) s.playground(q, 5, 4470 + i);
  // the forecourt's and the car park's lights
  for (const [a, b] of [[-60, 6], [-45, 0], [-28, 4], [-12, 2], [-60, 50], [-45, 55], [-28, 52], [-12, 54], [-70, 24], [-70, 38], [-40, 96], [-10, 96], [14, 95]]) lamp(at(a, b), 6);
  for (let k = 0; k < 46; k++) { const q: P = [3232 + hash(k, 4471) * 16 + (k % 3) * 4, 1945 + k * 0.95]; if (s.clear(...q, 1.2)) tree(q, 1.8 + hash(k, 4472), "pine", 4480 + k); }
  for (const e of [0, 1]) { const c: P = e ? [3341, 1929] : [3313, 1902], u: P = [0.54, 0.84]; for (const f of [-3, 3]) { const q: P = [c[0] - u[1] * f, c[1] + u[0] * f]; rod(q, heightAt(...q), q, heightAt(...q) + 2.3, 0.1, 0xf8f8f6); } rod([c[0] - u[1] * 3, c[1] + u[0] * 3], heightAt(...c) + 2.3, [c[0] + u[1] * 3, c[1] - u[0] * 3], heightAt(...c) + 2.3, 0.1, 0xf8f8f6); }
  seats([3344, 1915], 9, 13, -40, 40, 3, 0xd9d3c6);
  for (const [a, b] of [[-32, 6], [-30, 52], [-48, 30], [60, -8], [110, -8]]) crowd(poly([[a - 6, b - 4], [a + 6, b - 4], [a + 6, b + 4], [a - 6, b + 4]]), 7, 4490 + a);
  for (let k = 0; k < 10; k++) person(...at(-22 + hash(k, 4495) * 16, 20 + hash(k, 4496) * 18), 44000 + k);
  for (const [a, b] of [[-36, -3], [-36, 60], [-52, -3], [-52, 60], [-64, 18], [-64, 44], [-22, -3], [-22, 57]]) palm(at(a, b), 8, a * 7 + b);
}

export const antalyaKoleji: Resort = {
  name: "Antalya Koleji Lara Kampüsü",
  zone: [[2969.9, 2058.8], [3179.9, 1937.8], [3192.4, 1960.3], [3293.8, 1898.5], [3320, 1875], [3356, 1939], [3329.2, 1958.3], [3134.4, 2073.5], [3166.9, 2125.5], [3089.2, 2169.3], [3044.6, 2127.7], [3024, 2113]],
  courts: PLAYED.map(([c, kind, l, w]) => ({ kind, at: c, u: along, l, w, fence: kind === "tennis" ? 3.2 : 0, round: C.CLAY, inner: C.SLATE })).concat([{ kind: "basket" as const, at: at(111, -26), u: U, l: 30, w: 19, fence: 0, round: C.CLAY, inner: C.SLATE }]),
  lots: [],
  edges: [{ l: [[3024, 2113], [2969.9, 2058.8], [3179.9, 1937.8]], kind: "fence", h: 2.2 }, { l: [at(-6, -1), at(60, -1)], kind: "hedge", h: 1, w: 1.2 }, { l: [at(68, -1), at(160, -1)], kind: "hedge", h: 1, w: 1.2 }, { l: [at(-70, 66), at(160, 55)], kind: "hedge", h: 1.6, w: 1.8 }],
  ground(gr) {
    gr.paint(this.zone, C.LAWN);
    gr.paint(poly([[-80, -2], [-2, -2], [-2, 60], [-80, 60]]), C.PAVE);
    gr.paint(poly([[-42, 14], [-22, 14], [-22, 42], [-42, 42]]), C.MARBLE);
    gr.paint(arc(at(-47, 6), 4.5, 0, 345, 24), C.COBALT);
    gr.paint(arc(at(-47, 6), 2.2, 0, 345, 20), C.MARBLE);
    gr.paint(poly([[-78, -30], [-44, -30], [-44, -6], [-78, -6]]), C.PAVE);
    // the drive along the front, the way behind, the way to the gate
    gr.way([at(-80, -10), at(172, -10)], 9, C.PAVE);
    gr.way([at(-20, 56), at(170, 54)], 4, C.PAVE);
    gr.way([at(172, -10), at(176, 54)], 4, C.PAVE);
    gr.way([at(-96, 31), at(-60, 31)], 10, C.PARKING);
    gr.way([at(-60, 31), at(-48, 62), at(-42, 74)], 6, C.PARKING);
    gr.paint(PARK, C.PARKING);
    for (const b of [72.5, 79.5, 87, 93, 103, 108]) gr.way([at(-64, b), at(24, b)], 0.2, C.LINE);
    gr.way([[3258, 1915], [3292, 1970], [3300, 1984]], 6, C.PAVE);
    gr.paint(PITCH, C.GRASS);
    gr.paint(arc([3326, 1916], 9, 0, 345, 20), C.EARTH);
  },
  shapes,
  tree: (x, y, r) => {
    const a = (x - O[0]) * U[0] + (y - O[1]) * U[1], b = (x - O[0]) * V[0] + (y - O[1]) * V[1];
    if ((a > -34 && a < 172 && b > -2 && b < 54) || inside(PARK, x, y) || inside(PITCH, x, y) || PLAYED.some(([c]) => Math.hypot(x - c[0], y - c[1]) < 19) || (b > -15 && b < -5) || Math.hypot(a - 111, b + 26) < 17 || (a < -20 && a > -66 && b > 2 && b < 50)) return null;
    return r > 3 ? "pine" : r > 1.1 ? "leaf" : "bush";
  },
};
