// ASV Yaşam Hastanesi in Gebizli: five white storeys with patches of yellow, pink, green, blue and violet round its square green
// windows, curved bays of green glass, open white fire stairs, a set-back attic under pale green standing-seam roofs, a long glazed
// atrium with plant wells beside it; a low wing to the south-west with its porch, the emergency canopy to the south-east, a white wall
// under ivy all round. Plan off the satellite picture of 2026; looks from aerial photographs and Street View of September 2024.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { left, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { type Face, face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 15.45 pixels to the metre. */
const { at, plot } = plan(660, 2390.5, 15.45);
const WHITE = 0xf3f2ee, GREY = 0xb9bcb6, GREEN = 0xa9c39c, GLASS = 0x2f7d6e, FRAME = 0xfbfbf8, TERRACE = 0xdbd5c8;
const PATCHES = [0xffcf5c, 0xf79c86, 0x9fd36a, 0x68aaf0, 0xb39ad8, 0xffac5e];
/** Up the roof towards the north-east, and out to the south-east. */
const U: P = [0.64, 0.77], V: P = [0.77, -0.64];
const MAIN = plot(275, 660, 300, 620, 520, 300, 510, 280, 600, 130, 640, 95, 760, 165, 735, 195, 830, 245, 930, 300, 905, 345, 1065, 425, 1060, 395, 1155, 445, 1345, 555, 1370, 600, 1310, 690, 1190, 780, 1085, 930, 1090, 1040, 990, 1140, 920, 1105, 800, 1010, 600, 880);
const ATTIC = [plot(330, 690, 520, 420, 690, 170, 820, 245, 740, 390, 680, 372, 532, 580, 562, 602, 470, 745), plot(800, 992, 1000, 702, 1084, 660, 1062, 630, 1150, 450, 1280, 545, 1092, 820, 915, 1072)];
const WELLS = [plot(555, 580, 680, 402, 800, 472, 682, 665), plot(836, 790, 955, 600, 1060, 655, 935, 842)];
// the low wing to the south-west in three flat roofs, the annex to the north
const LOW = [plot(100, 915, 250, 690, 555, 860, 430, 1000, 400, 1095), plot(420, 1090, 590, 848, 852, 1050, 700, 1240, 610, 1190, 540, 1210), plot(712, 1190, 782, 1082, 872, 1132, 800, 1240)];
const ANNEX = plot(960, 260, 1030, 162, 1345, 380, 1288, 462), ENTRY = plot(1095, 935, 1185, 865, 1330, 950, 1240, 1040);
/** The hospital's plot and, south of its wall, the paving out to the pavement of 1115 Sokak. */
const zone = ccw([[702.6, 2392], [747.8, 2373.4], [770.6, 2328], [772, 2325.7], [722, 2295.6], [708.5, 2290.2], [698.9, 2291.1], [686.1, 2297.9], [661, 2311.1], [660.2, 2332]]);

export const asvYasam: Resort = {
  name: "ASV Yasam Hastanesi", zone,
  edges: [
    { l: [[669, 2316.3], [690, 2304]], kind: "wall", h: 1.3, c: WHITE }, { l: [[697, 2300], [699.2, 2298.8], [715.3, 2296], [770.6, 2328], [747.8, 2373.4]], kind: "wall", h: 1.3, c: WHITE },
    { l: [[747.8, 2373.4], [702.6, 2392], [660.2, 2332], [669, 2316.3]], kind: "wall", h: 1.3, c: WHITE },
    { l: [[669.6, 2317.4], [689, 2306]], kind: "hedge", h: 1.9, w: 1.3 }, { l: [[699, 2300], [715, 2297.4], [741, 2313]], kind: "hedge", h: 1.9, w: 1.3 }, { l: [[746, 2372], [703.5, 2390]], kind: "hedge", h: 1.9, w: 1.3 },
  ],
  lamps: [[[742, 2315], [766, 2330]]],
  palms: [at(1380, 720), at(1350, 780), at(1320, 840), at(1400, 680), at(1420, 620), at(1290, 1060), at(210, 1080), at(250, 1100)],
  tree: (x, y, r, k) => (inside(offset(MAIN, 1.5), x, y) || Math.hypot(x - 693, y - 2300) < 7 || [...LOW, ANNEX, ENTRY].some(p => inside(p, x, y)) ? null : r < 1.6 ? "bush" : k < 0.2 ? "citrus" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    // gardens at the south-western corner and along the north-east
    paint(plot(120, 940, 400, 1100, 560, 1240, 640, 1330, 420, 1300, 180, 1110), C.LAWN); paint(plot(780, 1250, 900, 1140, 940, 1180, 850, 1300, 760, 1330), C.LAWN); paint(plot(60, 700, 250, 660, 100, 900, 40, 850), C.LAWN);
    paint(plot(1390, 420, 1560, 540, 1500, 700, 1380, 640), C.GARDEN);
    // the red brick of the way in from the south-east to the emergency doors, and to the gate
    paint(plot(1140, 960, 1250, 890, 1420, 1000, 1150, 1290, 1020, 1200), C.BRICKS); way([at(1160, 1180), at(1300, 1020)], 1, C.KORDON); way([at(420, 1330), at(470, 1200), at(560, 1120)], 3.2, C.BRICKS);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, canopy, car, turn, bush } = s, g = (heightAt(690, 2320) + heightAt(720, 2310) + heightAt(740, 2350) + heightAt(700, 2375)) / 4, T = g + 17.4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A square window of green glass in a white frame; some keep their light on at night. */
    const window = (e: Face, t: number, z: number, w: number, h: number, seed: number) => { box(...e.q(t, 0.16), e.d, w + 0.3, 0.1, z - 0.15, z + h + 0.15, plain(FRAME)); box(...e.q(t, 0.24), e.d, w, 0.1, z, z + h, plain(hash(seed, 2701) < 0.25 ? 0x3f9486 : GLASS, GLASS, { neon: hash(seed, 2702) < 0.3 ? 0xffd48a : undefined })); };

    prism(MAIN, g - 1, T, plain(WHITE, TERRACE, { bright: true }));
    for (const [i, e] of seen(MAIN).entries()) {
      const n = Math.max(1, Math.floor(e.l / 2.9)), bw = e.l / n;
      for (let f = 1; f <= 5; f++) box(...e.q(e.l / 2, 0.06), e.d, e.l, 0.1, g + f * 3.45 - 0.2, g + f * 3.45 + 0.12, plain(GREY));   // the bands between the storeys
      for (let k = 0; k < n; k++) for (let f = 0; f < 5; f++) {
        const t = (k + 0.5) * bw, z = g + f * 3.45, seed = i * 911 + k * 31 + f, group = Math.floor((k + i) / 3);
        if (f && f < 4 && e.l > 5 && hash(group, i, 2703) < 0.66) box(...e.q(t, 0.1), e.d, bw - 0.14, 0.1, z + 0.16, z + 3.22, plain(PATCHES[Math.floor(hash(k, f, i * 7 + 2704) * PATCHES.length)], WHITE, { bright: true }));
        if (f) window(e, t, z + 1, 1.25, 1.35, seed); else window(e, t, z + 0.3, bw - 0.7, 2.4, seed);
      }
      box(...e.q(e.l / 2, -0.2), e.d, e.l, 0.45, T, T + 0.95, plain(WHITE));
    }
    // the curved bays of the south-eastern front: a balcony slab, two storeys of dark green glass, a white brow
    for (const p of [at(1300, 690), at(1045, 990)]) {
      const half = (r: number): P[] => Array.from({ length: 13 }, (_, k): P => { const a = -Math.PI / 2 + (k / 12) * Math.PI; return [p[0] + V[0] * Math.cos(a) * r + U[0] * Math.sin(a) * r, p[1] + V[1] * Math.cos(a) * r + U[1] * Math.sin(a) * r]; });
      prism(ccw(half(3.4)), g - 1, g + 3.4, plain(WHITE)); prism(ccw(half(3.9)), g + 6.6, g + 7.6, plain(WHITE, WHITE, { bright: true })); prism(ccw(half(3.3)), g + 7.6, g + 14, { wall: Wall.CURTAIN, wc: GLASS, rc: WHITE, roof: Roof.PLAIN, floor: 0, bright: true }); prism(ccw(half(3.7)), g + 14, g + 15.4, plain(WHITE, WHITE, { bright: true })); prism(ccw(half(3)), g + 3.4, g + 6.6, plain(WHITE)); prism(ccw(half(3.9)), T, T + 0.8, plain(WHITE, TERRACE));
    }
    // ---- the attic: glazed walls set back under pale green roofs of folded sheet, the plant wells, the long glass of the atrium
    for (const p of ATTIC) { prism(p, T, T + 3, { wall: Wall.RIBBON, wc: WHITE, rc: GREEN, roof: Roof.PLAIN, floor: 3.4 }); prism(offset(p, 0.55), T + 3, T + 3.35, { roof: Roof.METAL, wc: WHITE, rc: GREEN }); }
    for (const p of WELLS) { prism(p, T, T + 1.6, plain(WHITE, 0x6c6f70)); for (let i = 0; i < p.length; i++) { const e = face(p[i], p[(i + 1) % p.length]); box(...e.q(e.l / 2, -0.25), e.d, e.l, 0.5, T + 1.6, T + 2.1, plain(FRAME)); } }
    for (const [a, b] of [[at(612, 786), at(902, 385)], [at(668, 822), at(958, 420)]]) { const d = unit(a, b), n = left(d), q = (p: P, o: number): P => [p[0] + n[0] * o, p[1] + n[1] * o]; prism(ccw([q(a, -1.7), q(b, -1.7), q(b, 1.7), q(a, 1.7)]), T, T + 1.3, { wall: Wall.GLASS, wc: 0x7f9fa8, rc: 0x49657c, roof: Roof.GLASSHOUSE, floor: 1.3 }); for (let t = 1; t < Math.hypot(b[0] - a[0], b[1] - a[1]); t += 2.4) box(a[0] + d[0] * t, a[1] + d[1] * t, n, 3.4, 0.16, T + 2.4, T + 2.6, plain(FRAME)); }
    for (let k = 0; k < 46; k++) { const q = at(470 + hash(k, 2705) * 640, 300 + hash(k, 2706) * 620); if (inside(MAIN, ...q) && !ATTIC.some(p => inside(offset(p, 0.8), ...q)) && !WELLS.some(p => inside(p, ...q))) box(...q, U, 1 + hash(k, 2707) * 1.6, 1, T, T + 0.6 + hash(k, 2708), plain(0xc3c8ca, k % 3 ? 0xe4e6e6 : 0x9da6aa)); }
    box(...at(775, 130), U, 7, 6, T, T + 2.6, plain(WHITE, TERRACE));
    // ---- the open white stairs at the southern and western corners
    for (const q of [at(1035, 1125), at(290, 700)]) {
      const c = (a: number, b: number): P => [q[0] + U[0] * a + V[0] * b, q[1] + U[1] * a + V[1] * b];
      for (const a of [-2, 2]) for (const b of [-1.4, 1.4]) rod(c(a, b), g, c(a, b), T + 1.2, 0.14, FRAME);
      for (let f = 1; f <= 5; f++) { const z = g + f * 3.45; box(...q, U, 4.2, 3, z - 0.14, z, plain(0xd9dbd6, 0xe9ebe7)); for (const b of [-1.4, 1.4]) rod(c(-2, b), z + 1.1, c(2, b), z + 1.1, 0.06, FRAME); rod(c(f % 2 ? -1.8 : 1.8, 1.5), z - 3.45, c(f % 2 ? 1.8 : -1.8, 1.5), z, 0.18, FRAME); }
    }
    // ---- the low wing: two storeys, roofs in big beige squares, its porch towards the street
    for (const [i, p] of LOW.entries()) { const h = g + [7.4, 7, 5][i]; prism(p, g - 1, h, plain(WHITE, TERRACE)); for (let j = 0; j < p.length; j++) { const e = face(p[j], p[(j + 1) % p.length]); box(...e.q(e.l / 2, -0.15), e.d, e.l, 0.35, h, h + 0.7, plain(WHITE)); } for (const e of seen(p)) { const n = Math.max(1, Math.floor(e.l / 3)); for (let k = 0; k < n; k++) for (let f = 0; f < Math.floor((h - g) / 3.4); f++) window(e, (k + 0.5) * (e.l / n), g + f * 3.4 + 1, 1.3, 1.4, i * 500 + k * 7 + f); } }
    for (let v = -16; v < 16; v += 2.6) for (let t = -16; t < 16; t += 2.6) { const m = at(330, 900), q: P = [m[0] + U[0] * t + V[0] * v, m[1] + U[1] * t + V[1] * v]; if (inside(offset(LOW[0], -1.6), ...q)) box(...q, U, 2.2, 2.2, g + 7.4, g + 7.52, plain(0xcfc4ae, 0xc9bca2)); }
    box(...at(690, 1000), U, 6, 5, g + 7, g + 9.4, plain(WHITE, 0xd9d6cf)); box(...at(620, 1140), U, 4, 3, g + 7, g + 7.9, plain(0xc3c8ca, 0xdfe2e2));
    { const p = plot(430, 1060, 500, 1000, 580, 1105, 505, 1170); for (const q of p) box(...q, U, 0.7, 0.7, g - 0.5, g + 6, plain(FRAME)); for (let i = 0; i < 4; i++) { const e = face(p[i], p[(i + 1) % 4]); box(...e.q(e.l / 2, 0), e.d, e.l + 0.6, 0.6, g + 6, g + 6.6, plain(FRAME)); } prism(offset(p, -0.9), g + 6.1, g + 6.3, { roof: Roof.PYRAMID, slope: 0.5, wc: 0xd9dcdb, rc: 0x9fb8c4, airy: true }); }
    // ---- the emergency canopy with its two roof lights, and the red sign beside it
    prism(ENTRY, g + 4, g + 4.6, plain(FRAME, 0xd8d2c4, { airy: true })); for (const q of ENTRY) rod(q, g, q, g + 4.1, 0.2, FRAME);
    for (const q of [at(1175, 935), at(1250, 985)]) { box(...q, U, 2.6, 2.6, g + 4.6, g + 4.75, { roof: Roof.PYRAMID, slope: 0.45, wc: FRAME, rc: 0x8fa9b5 }); }
    { const q = at(1330, 1010), z = heightAt(...q); box(...q, [1, 0], 1.6, 0.3, z, z + 5.4, plain(0xf6f4ee, 0xf6f4ee, { sign: { text: "ACIL", colours: [0xc22a2a], cell: 0.09, rise: 0.17, left: 0.1, up: 0.5 } })); box(...q, [1, 0], 0.9, 0.36, z + 3.4, z + 4.4, plain(0xc22a2a)); }
    // ---- the annex to the north and its machines
    prism(ANNEX, g - 1, g + 5, plain(WHITE, 0xd9d6cc)); for (const e of seen(ANNEX)) for (let t = 1.6; t < e.l - 1; t += 3) window(e, t, g + 1.4, 1.4, 1.5, Math.round(t * 13));
    for (let k = 0; k < 14; k++) box(...at(1150 + (k % 5) * 34, 215 + Math.floor(k / 5) * 40 + (k % 5) * 20), U, 1.4, 1.1, g - 0.2, g + 1.4, plain(0x9aa0a4, 0xe4e6e6));
    // ---- the gate on the street with the name in green, the tall white sign at the corner, the kiosk of the doorkeeper
    { const a: P = [690.2, 2304], b: P = [697, 2300], e = face(a, b); for (const q of [a, b]) box(...q, e.d, 0.9, 0.9, g - 0.6, g + 3.6, plain(FRAME)); box(...e.q(e.l / 2, 0), e.d, e.l + 3, 0.5, g + 3.4, g + 5.2, plain(FRAME, FRAME, { bright: true, sign: { text: "ASV YASAM HASTANESI", colours: [0x2f8a4a], cell: 0.17, rise: 0.3, left: 0.25, up: 0.1 } })); }
    { const q = at(690, 1262), z = heightAt(...q); turn(...q, [[z, 0.28], [z + 7, 0.2]], 0xd9dcdb); box(...q, [1, 0], 5.2, 0.6, z + 7, z + 11.4, plain(FRAME, FRAME, { bright: true, sign: { text: "YASAM", colours: [0x2f8a4a], cell: 0.22, rise: 0.3, left: 0.3, up: 0.6 } })); box(q[0], q[1] - 0.4, [1, 0], 1.2, 0.1, z + 9.6, z + 10.9, plain(0xc22a2a)); }
    { const q = at(190, 990), z = heightAt(...q); box(...q, [0.82, -0.57], 4.2, 3, z - 0.4, z + 3, { wall: Wall.GLASS, wc: 0x8fb0b8, rc: FRAME, floor: 3 }); box(...q, [0.82, -0.57], 5, 3.8, z + 3, z + 3.4, plain(FRAME)); }
    canopy(plot(1380, 700, 1430, 660, 1510, 730, 1460, 780), 2.8, 0xf2f0ea);
    for (const [x, y] of [[1420, 1040], [1470, 990], [1520, 940]]) car(...at(x, y), [0.64, 0.77], x);
    for (let k = 0; k < 18; k++) { const q = at(150 + k * 28 + hash(k, 2709) * 10, 960 + k * 20); bush(...q, 0.8, 2710 + k); }
    for (const [x, y, r] of [[1430, 820, 3.6], [1480, 900, 3], [1390, 900, 2.4]]) s.tree(at(x, y), r, "leaf", x);
  },
};
