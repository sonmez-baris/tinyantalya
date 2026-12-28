// The Blue Zone's northern halls at COP31: D1-D4 and C1-C3 under one white roof, the Peaceway between its two long steel canopies, the yards and drives round them.
// Plans read off satellite imagery of summer 2026; what stood there off the aerial photograph and the architects' photographs of November 2026.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { arc, curve, left, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf1efe9, ROOF = [0xf4f3ee, 0xfaf9f6], SHADED = [0xfdfdfb, 0xffffff], STRIP = 0xc3c9d2, BLUE = 0x2c56a6, PRINT = 0x1d55c4, STEEL = 0xf5f3ec, RED = 0xc62a2f, MAROON = 0x6e2a32, BOARDS = 0xa06c46;
// The halls' own frame: `a` along them (30 degrees up from east), `b` across, away from the viewer.
const OX = 9860, OY = 13880, U: P = [0.866, 0.5], V: P = [-0.5, 0.866], EAVE = 8;
const at = (a: number, b: number): P => [OX + U[0] * a + V[0] * b, OY + U[1] * a + V[1] * b], line = (q: [number, number][]): P[] => q.map(w => at(...w));
const quad = (a0: number, a1: number, b0: number, b1: number): P[] => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
/** A plane that rises `ka` a metre along the halls and `kb` across them, at height `z` where both are 0. */
const plane = (ka: number, kb: number, z: number): [number, number, number] => { const x = ka * U[0] + kb * V[0], y = ka * U[1] + kb * V[1]; return [x, y, z - x * OX - y * OY]; };

/** Gabled halls: a0, a1, b0, b1, whether the ridge runs across (along b), its height. */
const GABLES: [number, number, number, number, 0 | 1, number][] = [
  [-50.5, -9.6, 97, 218, 1, 12], [-9.6, 31.3, 97, 218, 1, 12], [31.3, 41.7, 137, 198, 1, 9.6],   // D1 and its side aisle
  [42.3, 122.3, 137.5, 198.5, 0, 13], [42, 121, 204, 222, 0, 10],   // D2
  [42, 140, 72, 118, 0, 11.5], [144, 228, 72, 118, 0, 11.5], [136, 226, 123, 160, 0, 11], [136, 226, 160, 208, 0, 11.4],   // the halls filling the yard
  [231, 312, 75, 115, 0, 11.5], [231, 311.5, 136.3, 176.8, 0, 11.5], [231, 312, 177, 208, 0, 11],   // D3
  [327, 387.5, 73, 118, 0, 12.5], [327, 387.5, 118, 163, 0, 12.5], [327, 387.5, 163, 208, 0, 12.5],   // D4
  [41, 81.6, -20, 65.5, 1, 11.6], [81.6, 124, -20, 65.5, 1, 11.6], [139, 180.6, -20, 65.5, 1, 11.6], [180.6, 219.3, -20, 65.5, 1, 11.6],   // C1, C2
  [230.5, 271.4, -20, 65, 1, 11.6], [271.4, 312.3, -20, 65, 1, 11.6],   // C3
];
/** The flat link roofs that close the gaps between them. */
const LINKS: [number, number, number, number][] = [
  [124, 139, -20, 65.5], [219.3, 230.5, -20, 65], [312, 327, -20, 208], [42, 312, 65, 72], [140, 144, 72, 118], [228, 231, 72, 118],
  [42, 312, 118, 123], [42, 136, 123, 137.5], [122, 136, 137.5, 208], [226, 231, 123, 208], [231, 312, 123, 136.3], [31.3, 42, 97, 137], [31.3, 42, 198, 222], [42, 122, 198.5, 204],
];
/** The two canopies of the Peaceway, their middle lines from west to east: both ends curve apart. */
const along = (b: number): [number, number][] => Array.from({ length: 15 }, (_, i) => [42 + i * 20, b]);
const NORTH: [number, number][] = [[6, 4], [6, -10], [11, -21], [22, -28.5], ...along(-31), [342, -27], [359, -17], [374, -2], [385, 17], [391, 35], [392, 50]];
const SOUTH: [number, number][] = [[10, -86], [10, -73], [15, -62], [26, -54], ...along(-52), [342, -55], [357, -64], [369, -76], [377, -92], [381, -106]];

const GLYPHS: Record<string, string[]> = { C: [".##", "#..", "#..", "#..", ".##"], O: ["###", "#.#", "#.#", "#.#", "###"], P: ["##.", "#.#", "##.", "#..", "#.."], "3": ["##.", "..#", "##.", "..#", "##."], "1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["##.", "..#", ".#.", "#..", "###"], "#": [".#.#.", "#####", ".#.#.", "#####", ".#.#."] };
const letters = (text: string) => [0, 1, 2, 3, 4].map(r => [...text].map(c => GLYPHS[c][r]).join("."));
/** The print on D1's blue gables: a tulip in a ring, a red swirl under it. */
const TULIP = ["......####......", "....##....##....", "...#..#..#..#...", "..#...####...#..", "..#...####...#..", "...#...##...#...", "....##.##.##....", "..++..####..++..", "...++++..++++...", ".....++++++....."];

/** The drives: along the canal and the fence, down to the halls, round D4's side. */
const CANAL: P[] = [[9678, 13916], [9648, 13973], [9628, 14021], [9620, 14046], [9619, 14078], [9624, 14099], [9633, 14118], [9646, 14136], [9668, 14156], [9693, 14168], [9704, 14172], [9850, 14230], [9970, 14278], [10033, 14303], [10086, 14324]];
const SPURS: P[][] = [[[9624, 14100], [9655, 14090], [9690, 14065], [9712, 14058]], [[9652, 14132], [9690, 14142], [9722, 14168]], [[10055, 14312], [10106, 14252], [10132, 14212], [10150, 14178], [10166, 14136], [10172, 14095], [10178, 14062]]];
const STAR: P = [9707, 14095], RINGS: [P, number][] = [[[9590, 14104], 14], [[9596, 14077], 9]];

export const halls: Resort = {
  name: "halls", zone: ZONES.halls,
  decks: [{ p: quad(-56, 394, -64, 224) }],
  pools: [
    ...Array.from({ length: 7 }, (_, i) => ({ p: quad(50 + i * 41, 74 + i * 41, -40, -31), c: C.POND, rim: 0.5 })),
    { p: curve([[9830, 13931], [9833, 13922], [9841, 13920], [9846, 13924], [9853, 13917], [9857, 13920], [9850, 13929], [9841, 13929], [9836, 13934]], 4), c: C.POND, rim: 1.4 },
  ],
  palmRows: [[[9578, 14100], [9610, 14030], [9644, 13958], [9668, 13922]], line([[336, -14], [350, -6], [366, 12], [376, 28]]), line([[14, -16], [28, -12], [38, -16]])],
  tree: (x, y, r, k) => {
    const a = (x - OX) * U[0] + (y - OY) * U[1], b = (x - OX) * V[0] + (y - OY) * V[1];
    if ((a > -54 && a < 396 && b > -64 && b < 226) || (b > 208 && a > 60 && a < 400) || Math.hypot(x - STAR[0], y - STAR[1]) < 25 || RINGS.some(([q, w]) => Math.hypot(x - q[0], y - q[1]) < w + 2)) return null;
    return k < 0.45 ? "pine" : k < 0.6 && r < 2.4 ? "palm" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.halls), C.LAWN);
    // the aprons of the halls, the service yard behind them, the paving of the Peaceway and its grey middle
    paint(quad(-53, 394, 90, 226), C.CONCRETE); paint(quad(38, 394, -22, 92), C.CONCRETE); paint(quad(56, 390, 208, 292), C.CONCRETE);
    paint(ccw([...line([[50, 222], [96, 224], [96, 296], [128, 300]]), [9970, 14270], [10062, 14302], [10090, 14270], ...line([[392, 226], [330, 222]])]), C.KORDON);
    paint(quad(14, 348, -63, -20), C.PLAZA); paint(quad(30, 336, -46, -25), C.PAVERS);
    paint(ccw(line([[-6, 8], [30, -16], [44, -63], [14, -92], [-4, -84], [-12, -30]])), C.PLAZA);
    paint(ccw(line([[338, -20], [348, -58], [376, -108], [392, -100], [398, -40], [404, 40], [396, 62], [366, 58], [338, 30]])), C.PLAZA);
    // planting along the middle of the Peaceway and at the foot of the walls, lawns at its east end
    for (let i = 0; i < 7; i++) paint(quad(77 + i * 41, 88 + i * 41, -39, -32), C.LAWN);
    for (let a = 46; a < 330; a += 26) { paint(quad(a, a + 14, -24, -21.4), C.BEDS); paint(quad(a + 8, a + 20, -61.6, -59), C.LAWN); }
    for (const l of [[[343, -36], [356, -44], [368, -50], [384, -74], [394, -68], [392, -40], [376, -28], [358, -26]], [[362, -82], [372, -96], [382, -98], [376, -84]], [[392, -8], [404, 8], [404, 38], [394, 44], [394, 20]]] as [number, number][][]) paint(curve(line(l), 4), C.LAWN);
    way(line([[340, -41], [362, -36], [382, -48], [398, -50]]), 3, C.PLAZA); paint(curve(line([[350, -22], [362, -30], [376, -20], [370, -6], [358, -12]]), 4), C.BOARDS);
    // the garden between D1 and C1: stone paths, gravel round the little water
    paint(ccw(line([[-44, 92], [38, 90], [38, -8], [18, -14], [-4, 14], [-30, 50], [-48, 78]])), C.LAWN);
    way(line([[-14, 90], [-2, 66], [20, 56], [38, 34]]), 3.2, C.KORDON); way(line([[-30, 56], [0, 40], [16, 12], [34, -14]]), 2.6, C.KORDON);
    paint(arc([9822, 13920], 6, 0, 340, 14), C.KORDON);
    // drives, the walks round D1 and across the lawns
    way(CANAL, 7, C.TARMAC); for (const l of SPURS) way(l, 6.4, C.TARMAC);
    way([[9724, 14066], [9705, 14049], [9693, 14028], [9689, 14004], [9692, 13979], [9703, 13957], [9721, 13940], [9743, 13929], [9776, 13927], [9795, 13933], [9813, 13943], [9826, 13958], [9836, 13975]], 3, C.KORDON);
    way([[9628, 14008], [9693, 14033]], 2.6, C.KORDON); way([[9772, 14100], [9788, 14154]], 2.6, C.KORDON); way([[9701, 14135], [9800, 14170], [9929, 14222], [10040, 14268]], 2.6, C.KORDON);
    way([[9724, 14066], [9712, 14078]], 4, C.KORDON);
    // the star in the north-west corner: a dark border, fourteen dark points round a pale middle
    paint(arc(STAR, 24, 0, 345, 28), C.PAVERS); paint(arc(STAR, 19.5, 0, 345, 28), C.PLAZA);
    for (let k = 0; k < 14; k++) { const q = (r: number, t: number): P => [STAR[0] + Math.cos((k + t) * 0.4488) * r, STAR[1] + Math.sin((k + t) * 0.4488) * r]; paint(ccw([q(17.5, 0.5), q(10.5, 0), q(6, 0.5), q(10.5, 1)]), C.SETTS); paint(ccw([q(18.4, -0.2), q(18.4, 0.2), q(13, 0)]), C.SETTS); }
    paint(arc(STAR, 3.4, 0, 340, 14), C.TERRACE);
    // the two ringed roundels by the canal
    for (const [q, r] of RINGS) { paint(arc(q, r + 3, 0, 345, 24), C.TARMAC); paint(arc(q, r, 0, 345, 24), C.PLAZA); ring(arc(q, r * 0.68, 0, 345, 24), 1.4, C.PAVERS); ring(arc(q, r * 0.34, 0, 340, 16), 1, C.PAVERS); paint(arc(q, 1.4, 0, 320, 8), C.SETTS); }
    way([[9596, 14091], [9619, 14070]], 5, C.TARMAC); way([[9604, 14104], [9622, 14099]], 5, C.TARMAC);
  },

  shapes(s) {
    const { add, prism, box, rod, turn, block, hedge, boulder, heightAt, person, car, coach, lorry, palm, lamp, bend, tree } = s, g = heightAt(...at(180, 90));
    const beam = (p: P, q: P, w: number, z0: number, z1: number, o: Partial<Prism>) => box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, unit(p, q), Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.1, w, z0, z1, o);
    const block4 = (a: number, b: number, l: number, w: number, z0: number, z1: number, o: Partial<Prism>) => box(...at(a, b), U, l, w, z0, z1, o);
    // ---- the roofs: gables in bays ten metres long, a grey rooflight along every ridge (it glows at night), flat links between
    for (const [a0, a1, b0, b1, across, top] of GABLES) {
      const lo = across ? a0 : b0, hi = across ? a1 : b1, mid = (lo + hi) / 2, k = (top - EAVE) / (mid - lo), from = across ? b0 : a0, to = across ? b1 : a1, bays = Math.max(1, Math.round((to - from) / 10));
      for (const [c0, c1, sign, z] of [[lo, mid, 1, g + EAVE - k * lo], [mid, hi, -1, g + EAVE + k * hi]]) {
        const roof = (f: number, t: number, d0: number, d1: number, lift: number, rc: number, neon?: number) => prism(across ? quad(d0, d1, f, t) : quad(f, t, d0, d1), g - 1, g + top + lift, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WHITE, rc, neon, plane: across ? plane(sign * k, 0, z + lift) : plane(0, sign * k, z + lift) });
        const tones = (across ? sign > 0 : sign < 0) ? SHADED : ROOF;   // the slopes away from the sun a shade lighter in paint, so that both read white
        for (let i = 0; i < bays; i++) roof(from + ((to - from) * i) / bays, from + ((to - from) * (i + 1)) / bays, c0, c1, 0, tones[i % 2]);
        if (to - from > 30 && hi - lo > 25) roof(from + 5, to - 5, sign > 0 ? mid - 2.4 : mid, sign > 0 ? mid : mid + 2.4, 0.25, STRIP, 0x46587c);
      }
    }
    for (const [a0, a1, b0, b1] of LINKS) prism(quad(a0, a1, b0, b1), g - 1, g + EAVE, { wall: Wall.PLAIN, roof: Roof.METAL, wc: WHITE, rc: 0xeeede9 });
    // ---- D1's two gables towards the garden, printed blue
    for (const [a0, a1] of [[-50.5, -9.6], [-9.6, 31.3]]) {
      const mid = (a0 + a1) / 2, k = 4 / (mid - a0);
      for (const [c0, c1, sign, z] of [[a0 + 0.8, mid, 1, g + EAVE - k * a0], [mid, a1 - 0.8, -1, g + EAVE + k * a1]]) prism(quad(c0, c1, 96.2, 97), g, g + 12.4, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: PRINT, rc: PRINT, plane: plane(sign * k, 0, z + 0.4), neon: 0x2448a0 });
      prism(quad(mid - 8, mid + 8, 95.9, 96.2), g, g + 9.4, { wall: Wall.PLAIN, wc: PRINT, rc: PRINT, neon: 0x3a5cc0, sign: { text: "", art: TULIP, colours: [0xffffff, 0xe2443c], cell: 1, rise: 0.82, left: 0, up: 0.8 } });
      for (const e of [-16, 13]) block4(mid + e, 95.9, 3.4, 0.3, g + 1.4, g + 2.6, plain(0xffffff));
    }
    // ---- D4's north-eastern side, a blue band along its eaves that turns the south corner
    for (const b0 of [73, 118, 163]) for (const [f, t, sign, z] of [[b0, b0 + 22.5, 1, g + EAVE - 0.2 * b0], [b0 + 22.5, b0 + 45, -1, g + EAVE + 0.2 * (b0 + 45)]]) prism(quad(387.5, 391, f, t), g, g + 13, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: PRINT, rc: PRINT, plane: plane(0, sign * 0.2, z + 0.5), neon: 0x2448a0 });
    for (const b of [96, 141, 186]) block4(389.2, b, 2, 4.4, g + 12.9, g + 13.1, plain(0xffffff));
    prism(quad(368, 391, 72.2, 73), g, g + 8.6, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: PRINT, rc: PRINT, neon: 0x2448a0 }); block4(379, 72, 8, 0.3, g + 3, g + 5.4, plain(0xffffff));
    // ---- the walls one sees: perforated screens in slats, glass doors in red or grey frames, white banners between
    const screen = (a0: number, b0: number, a1: number, b1: number) => { const l = Math.hypot(a1 - a0, b1 - b0), side = a0 === a1; for (let t = 1.5; t < l - 1; t += 2.6) { const a = a0 + ((a1 - a0) * t) / l, b = b0 + ((b1 - b0) * t) / l; block4(side ? a - 0.15 : a, side ? b : b - 0.15, side ? 0.3 : 0.45, side ? 0.45 : 0.3, g, g + 7.4, plain(0xd6d2c6, 0xd6d2c6, { neon: 0x8a7458 })); } };
    const door = (a: number, b: number, frame: number) => { block4(a, b - 0.5, 9, 1, g, g + 4.4, { wall: Wall.GLASS, wc: 0x9fb4c0, rc: 0xe9e6dd, neon: 0xffd48a }); for (const e of [-4.9, 4.9]) block4(a + e, b - 0.9, 0.8, 1.4, g, g + 5.6, plain(frame)); block4(a, b - 0.9, 10.6, 1.4, g + 4.4, g + 5.6, plain(frame)); };
    screen(41, -20, 327, -20); [61, 102, 160, 200, 251, 292].forEach((a, i) => door(a, -20, i % 2 ? 0x8d9398 : RED));
    for (const a of [50, 76, 116, 148, 214, 238, 306]) { block4(a, -20.7, 1.8, 0.3, g + 0.6, g + 7.6, plain(0xfbfbf8)); block4(a, -20.9, 1.2, 0.2, g + 5, g + 6.4, plain(BLUE, BLUE, { neon: 0x3a62c0 })); }
    screen(41, -20, 41, 65); screen(42, 72, 42, 118); screen(-50.5, 97, -50.5, 218);
    for (const [a, b] of [[41, 22], [-50.5, 130], [-50.5, 186]]) { block4(a - 0.6, b, 1.2, 8, g, g + 4.2, { wall: Wall.GLASS, wc: 0x9fb4c0, rc: 0xe9e6dd, neon: 0xffd48a }); block4(a - 1.2, b, 2.6, 9.4, g + 4.2, g + 4.7, plain(0x8d9398, 0xd9d9d4)); }
    // the steel frame of the porch on D1's north corner
    for (let a = -50; a <= 30; a += 8) { for (const b of [219, 228]) rod(at(a, b), g, at(a, b), g + 7.6, 0.2, STEEL); rod(at(a, 218), g + 8, at(a, 228), g + 7.4, 0.16, STEEL); if (a < 30) { for (const b of [219, 228]) rod(at(a, b), g + 7.6, at(a + 8, b), g + 7.6, 0.14, STEEL); rod(at(a, 219), g + 7.6, at(a + 8, 228), g + 7.6, 0.08, STEEL); } }
    // ---- the Peaceway's canopies: a white roof on the outer side, an open lattice along the gap, columns in two rows
    for (const [path, side] of [[NORTH, -1], [SOUTH, 1]] as [[number, number][], 1 | -1][]) {
      const l = bend(path.map(([a, b]): [number, number, number] => [a, b, 0]), 3), run: number[] = [0];
      for (let i = 1; i < l.length; i++) run.push(run[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
      // every station: where it is, the way to the gap, half the width (narrower at the two ends)
      const st = l.map(([a, b], i) => { const p = l[Math.max(0, i - 1)], q = l[Math.min(l.length - 1, i + 1)], n = left(unit([p[0], p[1]], [q[0], q[1]])); return { a, b, n: [n[0] * side, n[1] * side] as P, w: 8 * Math.min(1, 0.55 + Math.min(run[i], run.at(-1)! - run[i]) / 34) }; });
      const pt = (q: (typeof st)[number], o: number) => at(q.a + q.n[0] * o, q.b + q.n[1] * o);
      let next = 6;
      for (let i = 0; i + 1 < st.length; i++) {
        const p = st[i], q = st[i + 1], k = 0.08, n = unit([0, 0], [p.n[0] + q.n[0], p.n[1] + q.n[1]]), d = run[i + 1] - run[i]; if (d < 0.3) continue;
        prism(ccw([pt(p, -p.w), pt(q, -q.w), pt(q, q.w - 6), pt(p, p.w - 6)]), g + 11.3, g + 13.4, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: 0xe9e6dc, rc: ROOF[i % 2], plane: plane(k * n[0], k * n[1], g + 11.8 - k * (p.a * n[0] + p.b * n[1] - p.w)) });
        beam(pt(p, -p.w), pt(q, -q.w), 0.7, g + 11.6, g + 12.3, plain(0xffffff, 0xffffff, { neon: 0xb08a58 }));
        for (const [o, w, z] of [[-5.8, 0.55, 12.6], [-3, 0.22, 13], [0, 0.6, 13.3]] as const) beam(pt(p, p.w + o), pt(q, q.w + o), w, g + z - 0.3, g + z, plain(STEEL, STEEL, { airy: true, neon: o ? undefined : 0xa08050 }));
        for (let t = 0; t < d; t += 2.4) { const f = t / d, m = { a: p.a + (q.a - p.a) * f, b: p.b + (q.b - p.b) * f, n: p.n, w: p.w }; beam(pt(m, m.w - 6), pt(m, m.w), 0.34, g + 12.5, g + 13, plain(STEEL, STEEL, { airy: true })); }
        for (; next < run[i + 1]; next += 13) { const f = (next - run[i]) / d, m = { a: p.a + (q.a - p.a) * f, b: p.b + (q.b - p.b) * f, n: p.n, w: p.w }; for (const o of [2.2 - m.w, m.w - 6.4]) box(...pt(m, o), U, 0.8, 0.8, g, g + 11.9, plain(0xf4f2ea, 0xf4f2ea, { bright: true })); add({ k: "lamp", x: pt(m, m.w - 4)[0], y: pt(m, m.w - 4)[1], b: g, h: 4.6, warm: true }); }
      }
    }
    // ---- under and between them: wooden decks on the water, the maroon kiosks on some, beds, young trees in red pots, people
    for (let i = 0; i < 7; i++) {
      const a = 50 + i * 41;
      block4(a + 16, -35.5, 11, 6, g - 0.2, g + 0.35, plain(BOARDS, BOARDS)); block4(a + 3, -36.5, 2, 9.4, g - 0.1, g + 0.45, plain(BOARDS, 0xae7a52));
      if (i % 2 === 0) { for (const e of [-3.6, 3.6]) for (const f of [-1.5, 1.5]) rod(at(a + 16 + e, -35.5 + f), g + 0.3, at(a + 16 + e, -35.5 + f), g + 3.4, 0.14, MAROON); block4(a + 16, -35.5, 6.6, 2, g + 0.35, g + 1.5, plain(MAROON, 0xd9d4ca)); block4(a + 16, -35.5, 8.4, 4, g + 3.4, g + 3.8, plain(MAROON, 0x7c333b, { neon: 0xffcf7a })); block4(a + 16, -37.6, 3.4, 0.2, g + 3.8, g + 4.7, plain(0xf6f2e8, 0xf6f2e8, { neon: 0xfff0d0 })); }
      for (let k = 0; k < 5; k++) { const q = at(a + 13 + k * 2 + hash(i, k, 5101), -36 + hash(i, k, 5102) * 3); person(...q, 5100 + i * 9 + k); }
      for (let k = 0; k < 4; k++) { const q = at(a + 28.4 + k * 2.6, -35.5 + (k % 2) * 2 - 1); box(...q, U, 1, 1, g, g + 0.8, plain(0xb8452f)); tree(q, 1.1, "citrus", 5200 + i * 7 + k, 3.4); }
      for (let k = 0; k < 6; k++) block4(a + 28 + k * 1.8, -32.6, 1.4, 1.2, g, g + 0.4, plain(k % 2 ? 0x7a2e38 : 0x4f8a45));
    }
    for (let a = 46; a < 330; a += 26) { hedge([at(a + 1, -22.7), at(a + 13, -22.7)], 0.6, 0.9, 5300 + a); for (let k = 0; k < 3; k++) tree(at(a + 10 + k * 4, -60.3), 1, "bush", 5400 + a + k, 2); }
    for (let k = 0; k < 240; k++) person(...at(30 + hash(k, 5501) * 310, -48 + hash(k, 5502) * 24), 5500 + k);
    for (let a = 44; a < 330; a += 20) { lamp(at(a, -41.5), 4, false); }
    // the west end: the red COP31 sign on C1's corner, the letters #COP31 on their blue and red plinth
    { block4(36, -12.6, 3.4, 2.6, g, g + 15, plain(0xf2f0ea)); block4(36, -12.8, 4.4, 3.4, g + 15, g + 19, plain(0xf8f8f6, 0xe9e6dd, { neon: 0xd8e4ff })); for (let k = 0; k < 6; k++) block4(34.6 + (k % 3) * 1.4, -14.6, 0.7, 0.2, g + 15.6 + (k % 2) * 1.6, g + 16.6 + (k % 2) * 1.6, plain(k % 2 ? RED : BLUE));
      prism(quad(32.6, 40.4, -14.4, -13.9), g + 2, g + 12, { wall: Wall.PLAIN, wc: RED, rc: RED, neon: 0xa02428, sign: { text: "", art: letters("COP31"), colours: [0xffffff], cell: 0.4, rise: 0.66, left: 0.3, up: 4 } });
      const sign = letters("#COP31"), o = at(20, -35), cell = 0.72;
      block4(28, -35, 17, 2.4, g, g + 1.6, plain(0x2a3f8f, 0x34499c)); block4(32.5, -36.3, 7, 0.3, g + 0.3, g + 1.3, plain(RED));
      sign.forEach((row, r) => [...row].forEach((c, i) => { if (c === "#") box(o[0] + i * cell * U[0], o[1] + i * cell * U[1], U, cell * 1.05, 0.8, g + 1.6 + (4 - r) * cell, g + 1.6 + (5 - r) * cell, plain(i < 5 ? 0x3f9f6f : 0xfdfdfb, i < 5 ? 0x57b586 : 0xffffff, { neon: i < 5 ? 0x3f9f6f : 0xd8e4ff })); })); }
    // the east end: white paving, lawn and palms under the curving canopies, the Daphne restaurant and its toilets
    for (const [a, b] of [[350, -40], [372, -55], [380, -18], [368, -88], [398, 30], [372, -44], [354, -8], [384, -68], [396, 6]]) { palm(at(a, b), 8 + hash(a, 5601) * 3); tree(at(a + 4, b + 3), 1.4, "leaf", 5600 + a); lamp(at(a - 3, b - 4), 4, false); }
    for (const [a0, a1, b0, b1, across] of [[327, 367, 32, 50, 0], [327, 347, -12, 32, 1]]) { const lo = across ? a0 : b0, hi = across ? a1 : b1, mid = (lo + hi) / 2, k = 2.4 / (mid - lo); for (const [c0, c1, sign, z] of [[lo, mid, 1, g + 6 - k * lo], [mid, hi, -1, g + 6 + k * hi]]) prism(across ? quad(c0, c1, b0, b1) : quad(a0, a1, c0, c1), g - 1, g + 8.6, { wall: Wall.GLASS, floor: 6, roof: Roof.SEAM, wc: WHITE, rc: 0xf4f3ee, plane: across ? plane(sign * k, 0, z) : plane(0, sign * k, z) }); }
    s.board(...at(357, 31), g + 6.4, "DAPHNE", 3, BLUE, 0xfdfdfb);
    for (let k = 0; k < 10; k++) { const q = at(351 + (k % 2) * 7 + (k % 3), -4 + k * 3.4); if (k < 8) s.parasol(q, k % 3 ? 0xf8f6f0 : 0x8fb4d8, 1.7); s.table([q[0] + 1.4, q[1] - 1], 0xf4f1ea, k); }
    for (let k = 0; k < 3; k++) block4(372, 44 + k * 4.4, 6, 3, g, g + 2.8, plain(0xf4f4f0, 0xd9dcdb));
    // ---- the service yard behind the halls: the long white shed, the little green-roofed house, the generator compound, a white store
    for (const [c0, c1, sign, z] of [[257, 267.5, 1, g + 4.6 - 0.2 * 257], [267.5, 278, -1, g + 4.6 + 0.2 * 278]]) for (let i = 0; i < 7; i++) prism(quad(168 + i * 9.5, 177.5 + i * 9.5, c0, c1), g - 1, g + 7, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WHITE, rc: ROOF[i % 2], plane: plane(0, sign * 0.2, z) });
    block(quad(234.5, 243, 258, 276), 4, 0xd9dcdb, 0xb9c2c8, { roof: Roof.METAL }); for (let a = 172; a < 232; a += 7) block4(a, 256.8, 2.2, 0.3, g, g + 2.6, plain(0x6f7d86));
    block(quad(151, 163, 258, 271), 4, WHITE, 0xa9c8a8); for (const [a, b] of [[155, 262], [159, 267]]) block4(a, b, 1.6, 1.6, g + 4, g + 4.7, plain(0xe9ebea));
    block(quad(284, 300, 256, 270), 6.5, 0xfaf9f6, 0xf4f3ee, { roof: Roof.METAL });
    { for (const [a0, b0, a1, b1] of [[101, 269, 124, 269], [101, 291, 124, 291], [101, 269, 101, 291], [124, 269, 124, 291]]) beam(at(a0, b0), at(a1, b1), 0.5, g - 0.3, g + 2.6, plain(0x2f4a3a, 0x3d5c48));
      block(quad(105, 115, 275, 287), 3.4, 0xf8f8f6, 0xf4f3ee, { roof: Roof.HIP, slope: 0.3 }); for (let k = 0; k < 3; k++) { const b = 273 + k * 6.6; block4(119.5, b, 6.4, 2.6, g, g + 2.6, plain(0xe9b83c, 0xd9dcdb)); rod(at(117.5, b), g + 2.6, at(117.5, b), g + 4.4, 0.22, 0x39434f); } }
    // cabins in two rows, generators and air handlers with their ducts into the halls' walls, masts of floodlights
    for (let i = 0; i < 14; i++) { const a = 140 + i * 10.6 + (i > 6 ? 8 : 0); block4(a, 244, 6.2, 2.6, g, g + 2.7, plain(i % 5 === 2 ? BLUE : 0xf4f4f0, i % 5 === 2 ? 0x3f6cbc : 0xe3e6e6)); if (i % 3 === 0) block4(a + 2, 237, 6.2, 2.6, g, g + 2.7, plain(0xdfe3e4, 0xcfd6d8)); }
    for (let a = 52; a < 384; a += 21) { if (a > 118 && a < 134) continue; const b = a < 122 ? 222 : 208; block4(a, b + 7, 6.4, 2.8, g, g + 2.4, plain(0xb9bec1, 0xd9dcdb)); for (const e of [-1.6, 1.6]) turn(...at(a + e, b + 7), [[g + 2.4, 0.9], [g + 2.7, 0.9]], 0x5b6167); rod(at(a - 1, b + 5.6), g + 2, at(a - 1, b), g + 3.6, 0.55, 0xc9ced0); }
    for (let k = 0; k < 6; k++) { const q = at(318 + k * 9, 224 + (k % 2) * 5); box(...q, U, 4.6, 2.2, g, g + 2.6, plain(k % 2 ? 0xe9b83c : 0xf4f4f0, 0xc9ced0)); rod(q, g + 2.6, q, g + 3.8, 0.18, 0x39434f); }
    for (const [a, b] of [[76, 250], [190, 232], [306, 246], [392, 130], [-46, 232]]) { const q = at(a, b), z = heightAt(...q); rod(q, z, q, z + 16, 0.22, 0xc3cacd); box(...q, U, 2.6, 0.5, z + 16, z + 16.8, plain(0x39434f, 0x5b6167, { neon: 0xfff4d8 })); lamp(q, 9, false); }
    for (let k = 0; k < 11; k++) coach(...at(132 + k * 13, 291 + (k % 2)), U, k % 4 === 1 ? 11 : 6.4, 0xf4f5f3);
    for (let k = 0; k < 9; k++) car(...at(312 + k * 3.1, 262), V, 5700 + k, 0xf4f4f2);
    lorry(...at(215, 228), U, 9, 0x9a3b34); lorry(...at(120, 244), [-U[0], -U[1]], 8, 0xf4f4f0);
    for (let k = 0; k < 14; k++) person(...at(90 + hash(k, 5801) * 260, 218 + hash(k, 5802) * 60), 5800 + k);
    // white pagoda tents of the caterers, stacks of pallets, water tanks, barriers along the yard's lane
    for (let i = 0; i < 6; i++) block(quad(318 + i * 7.4, 324 + i * 7.4, 238, 244), 3, 0xf8f8f6, 0xfaf9f6, { roof: Roof.HIP, slope: 0.6, neon: 0x9a8a70 });
    for (let k = 0; k < 40; k++) { const a = 128 + hash(k, 5851) * 236, b = 231 + hash(k, 5852) * 4 + (k % 2) * 17; if (a < 168 && b > 252) continue; block4(a, b, 1.2 + hash(k, 5853) * 1.6, 1.1, g, g + 0.5 + hash(k, 5854) * 1.3, plain([0xb98a5c, 0xd9dcdb, 0x8d9398, 0xc9a06a, 0x3f6cbc][k % 5])); }
    for (let k = 0; k < 3; k++) turn(...at(308 + k * 4.6, 272), [[g, 1.9], [g + 3.2, 1.9], [g + 3.8, 0.3]], k === 1 ? 0x3f7fc4 : 0xe9ebea);
    for (let a = 126; a < 290; a += 4.2) block4(a, 283.5, 3, 0.4, g, g + 0.9, plain(Math.round(a / 4.2) % 2 ? 0xf4f4f0 : RED));
    // floodlights under the eaves round the halls and along the yard, so that the summit's nights are bright
    for (let a = 52; a < 390; a += 24) lamp(at(a, a < 122 ? 232 : 218), 6, false);
    for (let b = 102; b < 220; b += 20) lamp(at(-54, b), 6, false);
    for (let b = -10; b < 70; b += 18) lamp(at(37, b), 5, false);
    for (let a = -44; a < 40; a += 19) lamp(at(a, 90), 6, false);
    for (let b = 90; b < 205; b += 22) lamp(at(394, b), 5, false);
    for (let a = 150; a < 380; a += 30) lamp(at(a, 252), 7, false);
    for (const [q, r, n] of [[STAR, 22, 8], [RINGS[0][0], RINGS[0][1] + 2, 5]] as [P, number, number][]) for (const w of arc(q, r, 20, 380 - 360 / n, n - 1)) lamp(w, 4, false);
    // ---- the fences: along the north, along the canal, and the line to the Green Zone; blue banners on the mesh
    for (const f of [[[9563, 14124], [10093, 14336]], [[9571, 14109], [9608, 14028], [9643, 13954], [9672, 13918]], [[10095, 14336], [10119, 14262], [10173, 14186]]] as P[][]) walk(f, 3, 0, (x, y, dx, dy, t) => { const z = heightAt(x, y), q: P = [x + dx * 3, y + dy * 3]; rod([x, y], z - 0.2, [x, y], z + 2.4, 0.09, 0x6d747a); for (const h of [0.3, 2.35]) rod([x, y], z + h, q, z + h, 0.05, 0x8a9096); if (Math.round(t / 3) % 2 === 0) box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.8, 0.12, z + 0.6, z + 2.1, plain(Math.round(t / 3) % 6 ? BLUE : 0x58a8d8, BLUE)); });
    // ---- the west lawns: young cypresses in rows, rocks by the little water, its stepped seat
    for (const [p, q] of [[[9602, 14066], [9628, 14010]], [[9612, 14070], [9642, 14008]], [[9636, 13990], [9660, 13940]], [[9660, 14112], [9694, 14126]], [[9664, 14122], [9704, 14139]], [[9739, 14100], [9756, 14126]], [[9678, 14072], [9668, 14046]], [[9650, 14044], [9686, 14060]], [[9656, 14034], [9682, 14046]], [[9660, 14006], [9680, 13966]], [[9668, 14006], [9690, 13962]], [[9700, 13936], [9726, 13924]], [[9735, 14130], [9756, 14146]]] as P[][]) walk([p, q], 7, 2, (x, y, _dx, _dy, t) => tree([x, y], 1.1, "cypress", Math.round(x + t), 4.2));
    for (let k = 0; k < 22; k++) { const q: P = [9828 + hash(k, 5901) * 34, 13914 + hash(k, 5902) * 26]; if (hash(k, 5903) < 0.5) boulder(...q, 0.6 + hash(k, 5904), 5900 + k, [0xd9c9ae, 0xc4b49a]); else tree(q, 1.3, "bush", 5950 + k); }
    for (let k = 0; k < 4; k++) beam([9806, 13924 - k * 1.6], [9822, 13913 - k * 1.6], 1.4, g - 0.4, g + 1.6 - k * 0.4, plain(0xd9d2c4, 0xe9e2d4));
    for (const [a, b] of [[-30, 70], [-6, 80], [8, 36], [22, 70], [30, 12], [-20, 48], [14, -6]]) palm(at(a, b), 6 + hash(a + 99, 5960) * 3);
    // white bollard lamps along the drives and walks
    for (const [l, e] of [[CANAL, 5], [SPURS[0], -4.6], [SPURS[2], 4.6], [[[9706, 14050], [9690, 14004], [9704, 13957], [9744, 13929], [9800, 13936], [9836, 13975]], 2.4], [line([[-12, 88], [-2, 62], [34, 36]]), 2.6]] as [P[], number][]) walk(l, 17, 4, (x, y, dx, dy) => lamp([x - dy * e, y + dx * e], 4, false));
  },
};
