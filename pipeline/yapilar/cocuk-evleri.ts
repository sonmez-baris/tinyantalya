// Antalya Çocuk Evleri Sitesi (the state's children's homes, the old Yetiştirme Yurdu) at Yunus Emre Caddesi 110: the three-storey
// pale house with its ribbons of windows and red door under a long tiled hip at the head of a drive of palms; the eight small tiled
// cottages among the pines; the gate frame with the name over the white railing, the white wall with ivy and the green fence; the yard
// with its volleyball court and vans, the pergola in the garden, the shade roofs and the young grove by Gültekin. Plan off the satellite
// picture of 2026 and the cottages of OpenStreetMap; looks from Street View of September 2024 and the institution's photographs.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 15.7 pixels to the metre. */
const { at, plot } = plan(696.03, 2574.6, 15.735);
const PALE = 0xe6ecee, BLUE = 0xb7cdd9, WHITE = 0xf4f2ec, CREAM = 0xf1e6cc, TILE = 0xb45f47, RUST = 0xc8795a, EAVE = 0x8c5848, PANE = 0x4a5a68, RED = 0xb53a32, GREEN = 0x35553f;
const HOUSE = plot(668, 632, 1000, 135, 1238, 292, 915, 738);
const PORCH = plot(1018, 72, 1215, 178, 1180, 232, 985, 132), BACK = plot(762, 745, 868, 818, 825, 880, 722, 815), STEP = plot(1062, 520, 1132, 556, 1086, 626, 1032, 590);
const COURT = plot(1275, 418, 1410, 505, 1362, 602, 1225, 505);
/** The cottages of OpenStreetMap. */
const COTTAGES: P[][] = ([
  [825.9, 2492.9, 814.3, 2486.5, 808.5, 2497, 820.1, 2503.5], [826, 2514.9, 814.4, 2508.5, 808.6, 2519, 820.2, 2525.5], [807, 2485.5, 795.4, 2479.1, 789.5, 2489.6, 801.1, 2496.1],
  [785.3, 2495.7, 773.7, 2489.2, 767.8, 2499.7, 779.4, 2506.2], [764.2, 2504, 752.6, 2497.5, 746.8, 2508.1, 758.4, 2514.5], [822.7, 2537.1, 811.1, 2530.6, 805.2, 2541.2, 816.8, 2547.7],
  [742.2, 2512.7, 730.6, 2506.2, 724.7, 2516.7, 736.3, 2523.2], [721.9, 2520.9, 710.3, 2514.4, 704.4, 2524.9, 716, 2531.4],
] as number[][]).map(q => ccw([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], [q[6], q[7]]]));
/** The drive from the gate to the house. */
const DRIVE: P[] = [[696.5, 2601], [712, 2590.5], [729, 2578.5], [744, 2567], [752, 2560]];
/** The paved ways from the house to the cottages. */
const PATHS: P[][] = [[[752, 2560], [748, 2536], [745, 2520], [762, 2521], [788, 2510], [803, 2514], [806, 2536]], [[745, 2520], [722, 2534], [712, 2550]]];
const zone = ccw([[693.6, 2485], [694, 2540], [694.8, 2575], [696.3, 2595], [697.2, 2610], [699.5, 2630], [704, 2650], [705, 2627], [716, 2612], [740, 2601], [756, 2590], [774, 2591], [798.5, 2591.7], [823.3, 2545], [834.3, 2522.6], [833, 2480], [820, 2440], [811.6, 2431], [694, 2484.6]]);
const YARD = plot(1010, 60, 1240, 100, 1520, 320, 1420, 720, 1180, 700, 1060, 600, 1240, 292);
/** The wall on the street: ivy grows over it north of the pines' corner, a green fence stands on it south of that. */
const IVY: P[] = [[694.2, 2542], [694.8, 2575], [696.2, 2594]], IVY2: P[] = [[697.3, 2608], [699.5, 2630], [704, 2648.6]], RAILED: P[] = [[693.8, 2485.4], [694.2, 2542]];
const BUILT = [HOUSE, ...COTTAGES];

export const cocukEvleri: Resort = {
  name: "Antalya Cocuk Evleri Sitesi", zone,
  edges: [...[IVY, IVY2, RAILED].map(l => ({ l, kind: "wall" as const, h: 1.5, c: 0xece8dc, w: 0.45 })), { l: RAILED, kind: "fence", h: 3, c: GREEN }],
  lamps: [DRIVE, ...PATHS],
  tree: (x, y, r, k) => (BUILT.some(p => inside(offset(p, 1.2), x, y)) || inside(YARD, x, y) || Math.hypot(x - 700, y - 2599) < 11 || DRIVE.some(([a, b]) => Math.hypot(a - x, b - y) < 6) ? null : r < 1.5 ? "bush" : x < 722 || k < 0.35 ? "pine" : k > 0.93 ? "cypress" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.GROVE);
    way(DRIVE, 5.4, C.TARMAC);
    paint(YARD, C.TARMAC); paint(HOUSE, C.PAVERS);
    way([...COURT, COURT[0]], 0.2, C.LINE); way([[(COURT[0][0] + COURT[3][0]) / 2, (COURT[0][1] + COURT[3][1]) / 2], [(COURT[1][0] + COURT[2][0]) / 2, (COURT[1][1] + COURT[2][1]) / 2]], 0.16, C.LINE);
    for (let t of [0.33, 0.67]) way([[COURT[0][0] + (COURT[1][0] - COURT[0][0]) * t, COURT[0][1] + (COURT[1][1] - COURT[0][1]) * t], [COURT[3][0] + (COURT[2][0] - COURT[3][0]) * t, COURT[3][1] + (COURT[2][1] - COURT[3][1]) * t]], 0.14, C.LINE);
    // lawn before the house, the bare garden with its pergola, paths between the cottages, the young grove on its bare earth
    paint(plot(560, 250, 960, 110, 660, 610, 480, 540), C.LAWN);
    paint(plot(420, 300, 600, 290, 620, 420, 510, 470, 420, 400), C.EARTH);
    for (const l of PATHS) way(l, 2.4, C.PAVE);
    paint(ccw([[697, 2486], [741, 2479], [752, 2494], [726, 2503], [697, 2505]]), C.SOIL);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, crowd, car, palm, bush, tree, board } = s, g = (heightAt(748, 2540) + heightAt(765, 2555) + heightAt(755, 2560) + heightAt(740, 2535)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const roof = (p: P[], h: number, slope: number, rc: number) => { prism(offset(p, 0.7), h, h + 0.3, plain(EAVE, EAVE)); prism(offset(p, 0.55), h + 0.3, h + 0.45, { roof: Roof.HIP, slope, wc: EAVE, rc }); };

    // ---- the main house: three storeys of pale wall ribboned with windows, the red door, a long tiled hip
    const H = g + 10;
    prism(HOUSE, g - 1, H, plain(PALE, PALE, { bright: true })); roof(HOUSE, H, 0.42, RUST);
    for (const e of seen(HOUSE)) {
      const n = Math.max(1, Math.round(e.l / 4.2)), bw = e.l / n;
      box(...e.q(e.l / 2, 0.06), e.d, e.l, 0.12, g - 0.6, g + 0.6, plain(0xb9b4a8));
      for (let f = 0; f < 3; f++) {
        box(...e.q(e.l / 2, 0.07), e.d, e.l, 0.1, g + 2.75 + f * 3.1, g + 3.2 + f * 3.1, plain(BLUE, BLUE, { bright: true }));
        for (let k = 0; k < n; k++) { const t = (k + 0.5) * bw, z = g + 1.05 + f * 3.1; box(...e.q(t, 0.14), e.d, bw * 0.84, 0.1, z - 0.1, z + 1.6, plain(WHITE)); box(...e.q(t, 0.22), e.d, bw * 0.8, 0.1, z, z + 1.45, plain(PANE, PANE, { neon: hash(k * 13 + f, 9001) < 0.28 ? 0xffd48a : undefined })); for (const o of [-bw * 0.27, 0, bw * 0.27]) box(...e.q(t + o, 0.28), e.d, 0.1, 0.08, z, z + 1.45, plain(WHITE)); }
      }
    }
    prism(PORCH, g - 1, g + 3.2, plain(PALE, 0xbfb8a8)); prism(BACK, g + 2.6, g + 2.85, plain(0x9aa0a4, 0xaab0b2)); for (const q of BACK) rod(q, g - 0.3, q, g + 2.6, 0.1, 0x8d979c);
    { const e = face(at(915, 738), at(1238, 292)), t = e.l * 0.42; box(...e.q(t, 0.36), e.d, 2.6, 0.2, g, g + 2.7, plain(RED, RED, { bright: true })); box(...e.q(t, 1), e.d, 5, 2.2, g + 2.9, g + 3.15, plain(WHITE, 0xd8d2c2)); }
    prism(STEP, g - 0.5, g + 0.35, plain(0xcfc7b4));

    // ---- the cottages: two storeys, cream, a tiled hip with a little wing under its own roof
    for (const [i, p] of COTTAGES.entries()) {
      const b = (heightAt(...p[0]) + heightAt(...p[2])) / 2, h = b + 6.2, wall = i % 3 === 2 ? WHITE : CREAM;
      const c: P = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], u: P = [0.874, -0.486], v: P = [0.486, 0.874], wing = ccw(([[5, -3.4], [8.2, -3.4], [8.2, 3], [5, 3]] as P[]).map(([a, d]): P => [c[0] + u[0] * a + v[0] * d, c[1] + u[1] * a + v[1] * d]));
      prism(p, b - 1, h, plain(wall, wall, { bright: true })); prism(wing, b - 1, h - 0.5, plain(wall, wall, { bright: true }));
      roof(p, h, 0.55, TILE); roof(wing, h - 0.5, 0.55, TILE);
      for (const [j, q] of [p, wing].entries()) for (const e of seen(q)) for (let t = 1.6; t < e.l - 1; t += 3) for (const f of [0, 1]) {
        const z = b + 0.9 + f * 2.9; box(...e.q(t, 0.12), e.d, 1.5, 0.1, z - 0.1, z + 1.55, plain(WHITE)); box(...e.q(t, 0.2), e.d, 1.2, 0.1, z, z + 1.4, plain(PANE, PANE, { neon: hash(i * 41 + j * 7 + f, Math.round(t * 5), 9002) < 0.3 ? 0xffd48a : undefined })); box(...e.q(t, 0.26), e.d, 0.08, 0.06, z, z + 1.4, plain(WHITE));
        if (f && !j && t < 2) { box(...e.q(t, 0.55), e.d, 2.6, 1, z - 0.3, z - 0.12, plain(WHITE)); box(...e.q(t, 1), e.d, 2.6, 0.1, z - 0.12, z + 0.7, plain(0x6a747c, 0x6a747c, { airy: true })); }
      }
      box(c[0] + 1.6, c[1] - 1, u, 1.7, 1.2, h + 1.4, h + 3, plain(wall, 0xcfd4d6));
    }
    // the white shade roofs between them
    for (const q of [[741.5, 2505.5, 749.8, 2494.6], [755.5, 2499.6, 762.5, 2492.2], [756.5, 2492.4, 770, 2488.6]]) { const a: P = [q[0], q[1]], b: P = [q[2], q[3]], d = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m); box(...m, d, l * 0.8, 4.4, z + 2.7, z + 2.9, plain(0xf6f5f0)); for (const t of [-0.34, 0.34]) rod([m[0] + d[0] * l * t, m[1] + d[1] * l * t], z, [m[0] + d[0] * l * t, m[1] + d[1] * l * t], z + 2.7, 0.08, 0xb8bcc0); }

    // ---- the pergola with its tiled cap, the net of the court, vans and cars in the yard
    { const q = at(345, 378), z = heightAt(...q); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, p: P = [q[0] + Math.cos(a) * 3.8, q[1] + Math.sin(a) * 3.8]; rod(p, z, p, z + 2.9, 0.1, 0xe9e4d8); } turn(...q, [[z + 2.8, 4.8], [z + 3.3, 3.4], [z + 4.6, 0.2]], RUST); }
    { const a = at(1342, 462), b = at(1294, 552), z = heightAt(...a); for (const p of [a, b]) rod(p, z, p, z + 2.5, 0.08, 0xd9dcdb); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.06, z + 1.5, z + 2.4, plain(0xe8e8e4, 0xe8e8e4, { airy: true })); }
    for (const [i, [x, y, a, c]] of [[1425, 215, -0.6, WHITE], [1466, 262, -0.6, WHITE], [1195, 662, 1.0, WHITE], [1240, 690, 1.0, 0x8a9096], [1150, 150, -0.6, RED]].entries()) car(...at(x, y), [Math.cos(a), Math.sin(a)], 9010 + i, c);
    // palms down both sides of the drive with its low red-and-white rail and its little flags; more before the house
    walk(DRIVE, 6.5, 13, (x, y, dx, dy, a) => { const k = Math.round(a); for (const side of [4.2, -4.2]) palm([x - dy * side, y + dx * side], 9 + hash(k, side > 0 ? 1 : 2, 9003) * 3, 9020 + k * 2 + (side > 0 ? 1 : 0), 2.2); });
    walk(DRIVE, 1.6, 1, (x, y, dx, dy, a) => { for (const side of [3, -3]) box(x - dy * side, y + dx * side, [dx, dy], 1.4, 0.14, heightAt(x, y), heightAt(x, y) + 0.7, plain(Math.round(a / 1.6) % 2 ? RED : WHITE, undefined, { airy: true })); });
    for (const [x, y] of [[870, 190], [730, 262], [806, 312], [762, 356], [640, 540]]) palm(at(x, y), 10, x + y, 2.4);

    // ---- the gate: a white portal with the board over it, the white railing, ivy along the wall, the young trees in their rows
    {
      const a: P = [696.3, 2595], b: P = [697.3, 2608], d = unit(a, b), m: P = [696.8, 2601.5], z = heightAt(...m);
      for (const q of [a, b]) { box(...q, d, 0.7, 0.7, z - 0.6, z + 5.4, plain(WHITE)); box(...q, d, 1.2, 0.9, z - 0.6, z + 1.7, plain(WHITE)); }
      box(...m, d, 13.4, 0.5, z + 5, z + 5.5, plain(WHITE));
      box(...m, d, 8.6, 0.4, z + 3.6, z + 5.9, plain(WHITE, WHITE, { bright: true }));
      board(m[0] - 0.4, m[1], z + 5.05, "ANTALYA", 1, RED, WHITE); board(m[0] - 0.4, m[1], z + 3.95, "COCUK EVLERI", 1, RED, WHITE);
      walk([a, b], 0.5, 0.4, (x, y) => rod([x, y], z - 0.2, [x, y], z + 1.5, 0.05, WHITE)); box(...m, d, 13, 0.12, z + 1.4, z + 1.55, plain(WHITE));
    }
    for (const [i, l] of [IVY, IVY2].entries()) walk(l, 0.9, 0.4, (x, y, _dx, _dy, a) => { const k = Math.round(a) + i * 300; bush(x + 0.2, y, 0.55 + hash(k, 9004) * 0.35, 9100 + k, heightAt(x, y) + 1.1); });
    for (let j = 0; j < 4; j++) for (let k = 0; k < 9; k++) { const x = 700 + k * 4.6 + j * 1.2, y = 2501 - j * 4.4 - k * 1.3; if (y > 2488 - 0.45 * (x - 697) && hash(j, k, 9005) < 0.85) tree([x, y], 1, "leaf", 9200 + j * 9 + k); }
    crowd(plot(560, 250, 960, 110, 660, 610, 480, 540), 8, 9006); crowd(YARD, 10, 9007);
  },
};
