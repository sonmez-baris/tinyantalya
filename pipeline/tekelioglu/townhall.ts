// Muratpasa's town hall: a white hall with a bowed front on tall columns, dark glass wings behind it, its gardens, and the square beside it.
// Plan off satellite images of 2026; looks from press photographs, the latest of March 2026.
import { ccw, plan } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { arc, rect, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { kerb } from "./square.ts";

/** Read off a picture of eight pixels to the metre. */
const { plot, at } = plan(5970, -510, 8), WHITE = 0xfaf9f6, STONE = 0xeeebe3, SLATE = 0x868b8b, RED = 0xb27a72, PANE = 0x33454e, INK = 0x24489e;
/** The hall: metres along its front from the western corner, and out of it towards the avenue. */
const U: P = [0.886, 0.463], N: P = [0.463, -0.886], of = (s: number, d: number): P => [6015 + U[0] * s + N[0] * d, -633.5 + U[1] * s + N[1] * d];
const BOW: P[] = [[8, 30.4], [13.4, 32.8], [19, 33.7], [24.6, 32.9], [30, 30.6]], HALL = ccw([[0, 0], [0.5, 23], [3.6, 27.4], ...BOW, [35, 27.6], [37.6, 22.8], [37, 0]].map(q => of(q[0], q[1])));
// the wings: west, middle, east under a red roof, the dark block beside the hall, the low roof between them
const WEST = plot(58, 628, 194, 548, 224, 602, 276, 612, 288, 652, 380, 660, 372, 712, 322, 772, 190, 734, 134, 774), INNER = plot(340, 462, 440, 486, 384, 692, 290, 652), MIDDLE = plot(530, 390, 634, 414, 562, 702, 458, 664), EAST = plot(660, 548, 762, 572, 710, 762, 662, 802, 446, 730, 452, 676, 560, 694, 620, 706), BLOCK = plot(664, 810, 712, 764, 762, 784, 742, 844, 788, 920, 778, 962, 706, 996, 614, 846), LOW = plot(326, 772, 372, 712, 446, 730, 670, 806, 612, 846, 420, 950);
const GARDEN = plot(230, 760, 350, 780, 330, 860, 440, 1060, 350, 1200, 230, 1100, 130, 800);
const zone = ccw([kerb(2, -1.4), kerb(126, -1.4), kerb(130, 3), kerb(130, 31), at(320, 1405), at(520, 1282), at(660, 1210), at(800, 1100), at(1000, 985), at(1004, 900), at(640, 130), at(572, 105), at(330, 235), at(20, 420), kerb(2, 46)]);

export const townhall: Resort = {
  name: "Muratpasa Belediyesi", zone,
  decks: [{ p: plot(58, 628, 340, 462, 640, 400, 762, 572, 790, 920, 720, 1140, 520, 1180, 130, 774), out: 6 }],
  lots: [{ l: [at(120, 480), at(350, 372)], full: 0.35 }, { l: [at(700, 1190), at(770, 1150)], full: 0.6 }],
  edges: [
    { l: [at(60, 440), at(330, 300), at(560, 185)], kind: "hedge", h: 2, w: 1.8 }, { l: [at(180, 890), at(236, 1010), at(238, 1100)], kind: "fence", h: 1.5 }, { l: [at(640, 260), at(800, 540), at(870, 640), at(955, 870)], kind: "wall", h: 0.9, c: STONE }, { l: [at(955, 880), at(800, 960)], kind: "wall", h: 1, c: WHITE },
    { l: [at(330, 1380), at(500, 1290)], kind: "wall", h: 1.4, c: WHITE }, { l: [at(560, 1262), at(650, 1210)], kind: "wall", h: 1.2, c: WHITE }, { l: [at(716, 1172), at(850, 1090)], kind: "wall", h: 1.2, c: WHITE },
    ...[[6, 20], [22, 36], [38.5, 51.5], [54, 67], [69, 82.5], [85.5, 114]].flatMap(([a, c]) => [{ l: [kerb(a, 1.6), kerb(c, 1.6)], kind: "hedge" as const, h: 1.1, w: 1.2 }, { l: [kerb(a, 5.6), kerb(c, 5.6)], kind: "hedge" as const, h: 1.1, w: 1.2 }]),
  ],
  lamps: [[at(180, 800), at(330, 1100), at(420, 1160)], [at(840, 680), at(810, 930)], [kerb(4, 9), kerb(118, 12)], [kerb(4, 45), kerb(84, 46)], [of(4, 35), of(38, 36)], [kerb(12, 27), kerb(120, 33)]],
  tree: (x, y, r, k) => ([HALL, WEST, INNER, MIDDLE, EAST, BLOCK, LOW].some(p => inside(p, x, y)) ? null : r < 1.5 ? "bush" : inside(GARDEN, x, y) && k < 0.35 ? "pine" : k < 0.12 ? "cypress" : "leaf"),

  ground({ paint, way, ring }) {
    // the square: pale slabs, double bands of brown across them, the channel down its middle, round steps at the corner
    const square = [kerb(3, 0), kerb(114, 0), kerb(127, 4), kerb(128, 30), kerb(126, 44), kerb(100, 47), kerb(90, 50), kerb(74, 57), kerb(60, 50), kerb(3, 48)]; way([kerb(2, -0.7), kerb(126, -0.7)], 2, C.TERRACE); paint(square, C.PLAZA);
    for (const [a, w] of [[12, 3], [28, 2.8], [44.4, 2.4], [59.4, 2.6], [75, 2.6], [91, 2.6], [107, 2.6], [122, 2.4]]) for (const e of [0, w]) way([kerb(a + e + 0.8, 8), kerb(a + e - 0.8, 47)], 0.9, C.TERRACE); for (const [b, d] of [[16.4, 21], [18.8, 23.6], [32, 38]]) way([kerb(5, b), kerb(126, d)], 0.9, C.TERRACE);
    way([kerb(6, 25), kerb(126, 30.6)], 1, C.GRANITE); way([kerb(6, 25), kerb(126, 30.6)], 0.4, C.SLATE); for (const r of [6, 8.4, 10.8]) way(arc(kerb(116, 14), r, -118, -30, 12), 0.5, C.SETTS);
    for (const [a, c] of [[6, 20], [22, 36], [38.5, 51.5], [54, 67], [69, 82.5], [85.5, 114]]) paint(ccw([kerb(a, 1), kerb(c, 1), kerb(c, 6.2), kerb(a, 6.2)]), C.LAWN); paint(ccw([kerb(122, 17), kerb(126.6, 17), kerb(127, 29), kerb(122.4, 29.4)]), C.LAWN);
    // the yard behind, the drive round the hall, garden paths
    paint(plot(60, 440, 330, 310, 540, 210, 600, 200, 640, 240, 520, 290, 530, 390, 440, 480, 340, 460, 290, 640, 224, 600, 194, 548, 58, 620, 20, 520), C.PAVERS); paint(plot(360, 1130, 450, 1130, 470, 1180, 640, 1160, 720, 1010, 800, 985, 800, 1090, 640, 1212, 500, 1290, 380, 1230), C.TERRACE); paint(plot(770, 960, 950, 880, 1000, 920, 800, 1010, 740, 1060), C.TERRACE);
    way([at(560, 1270), at(610, 1210), at(690, 1190), at(760, 1120), at(790, 1000), at(900, 940)], 5, C.PAVERS); way([at(800, 620), at(826, 740), at(820, 930)], 1.6, C.KORDON); way([at(226, 1100), at(270, 1130), at(350, 1150)], 1.6, C.KORDON); way([at(180, 800), at(260, 960), at(330, 1080), at(380, 1140)], 1.8, C.KORDON); way([at(640, 270), at(700, 420), at(790, 560), at(870, 680)], 3, C.TERRACE); paint(plot(640, 560, 800, 600, 790, 760, 720, 740, 762, 580), C.TERRACE); ring(arc(at(580, 330), 5, 0, 350, 20), 1.2, C.KORDON);
    // the round emblem in the forecourt, the tiers of red brick beside it
    paint(arc(of(20, 38), 3.4, 0, 350, 24), C.PLAZA); ring(arc(of(20, 38), 2.8, 0, 350, 24), 0.4, C.COBALT); paint(ccw([of(18.6, 37.4), of(21.6, 37.4), of(20.2, 40)]), C.AMBER);
    paint(plot(392, 1182, 480, 1226, 470, 1262, 420, 1262, 380, 1226), C.BRICKS); for (let k = 0; k < 5; k++) way([at(400 + k * 18, 1186 + k * 9), at(384 + k * 18, 1224 + k * 9)], 0.5, C.PLAZA); paint(plot(320, 1310, 390, 1280, 400, 1330, 320, 1370), C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, crowd, car, canopy, bush, plant, flags } = s, g = heightAt(...of(19, 12)), plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (s0: number, s1: number, d0: number, d1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => box(...of((s0 + s1) / 2, (d0 + d1) / 2), U, s1 - s0, d1 - d0, g + z0, g + z1, plain(wc, rc, o));
    // ---- the glass wings: storeys of dark panes between white piers, a white brim round each roof
    const wing = (p: P[], h: number, rc: number) => {
      prism(p, g - 2, g + h, { wall: Wall.GLASS, wc: PANE, rc, floor: 3.6, roof: Roof.FLAT }); prism(offset(p, 0.35), g + h - 1.3, g + h, plain(WHITE, WHITE)); prism(offset(p, -0.5), g + h, g + h + 0.12, { roof: Roof.FLAT, wc: WHITE, rc });
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.max(1, Math.round(l / 5.4)); if (u[0] > 0.05) for (let k = 0; k <= n; k++) box(a[0] + (b[0] - a[0]) * (k / n), a[1] + (b[1] - a[1]) * (k / n), u, 0.9, 0.7, g - 1, g + h - 0.4, plain(WHITE)); }
    };
    prism(LOW, g - 2, g + 8.6, { wall: Wall.GLASS, wc: PANE, rc: 0x6b7072, roof: Roof.METAL, floor: 4 }); wing(EAST, 14.6, RED); wing(INNER, 14.2, SLATE); wing(MIDDLE, 18, SLATE); wing(WEST, 14, SLATE); wing(BLOCK, 14, 0x747a7c);
    for (const [q, h, u, l, w] of [[at(162, 658), 14, U, 5.6, 5.4], [at(238, 660), 14, [0.97, -0.24], 5, 5.6], [at(498, 704), 14.6, [0.97, -0.24], 13, 5], [at(672, 838), 14, U, 6, 4]] as [P, number, P, number, number][]) box(...q, u, l, w, g + h, g + h + 3, plain(WHITE, 0xf4f3ee)); plant(MIDDLE, g + 18, 6, 2701); plant(INNER, g + 14.2, 4, 2702); plant(EAST, g + 14.6, 5, 2703); plant(BLOCK, g + 14, 7, 2704);
    for (const k of [0, 1, 2]) { const q = at(386 + k * 24, 660 + k * 6); prism(rect(q, [0.97, -0.24], 2.4, 5), g + 14, g + 14.9, { roof: Roof.GLASSHOUSE, wc: 0xd9dcdb, rc: 0x9fb3b8 }); }
    // ---- the hall: columns, doors deep behind them, a band of dark glass, the bowed band with the name, white panels between ribs, the brim
    prism(HALL, g - 2, g + 1, plain(STONE, 0xd9c7b4)); const inner = ccw([[1.6, 1], [2.4, 20], [6, 22.6], [31.6, 22.6], [35.6, 20], [35.6, 1]].map(q => of(q[0], q[1]))); prism(inner, g + 1, g + 8.6, { wall: Wall.GLASS, wc: 0x6f8088, rc: WHITE, floor: 7, shop: true });
    for (const [a, c] of [[9, 0xd9482f], [14.6, 0x2f6fae], [26, 0xf0b23c]]) slab(a, a + 3, 22.7, 22.9, 1.6, 5.6, c); prism(HALL, g + 8.6, g + 12.4, { wall: Wall.GLASS, wc: PANE, rc: WHITE, floor: 3.8, bright: true }); prism(offset(HALL, 0.15), g + 8.4, g + 9, plain(WHITE, WHITE, { bright: true })); prism(offset(HALL, 0.25), g + 12, g + 24, plain(WHITE, 0xf4f3ee, { roof: Roof.FLAT, bright: true }));
    prism(offset(HALL, 0.9), g + 23.6, g + 24.6, plain(WHITE, WHITE, { airy: true, bright: true })); prism(offset(HALL, 0.3), g + 24.6, g + 24.9, plain(WHITE, 0xc4847a)); prism(offset(HALL, -1.6), g + 24.9, g + 25.2, { wall: Wall.PLAIN, roof: Roof.METAL, wc: WHITE, rc: 0xf6f5f1 }); for (const a of [9.4, 18.6, 28]) slab(a, a + 0.9, 2, 30.4, 25.2, 25.35, 0x6d6a5e); for (let a = 3; a < 35; a += 1.55) slab(a, a + 0.2, 2, a < 6 || a > 32 ? 24 : 28, 25.2, 25.32, 0xcfcdc4);
    for (const [q, i] of BOW.map((q, i) => [q, i] as const)) { const [a, d] = q; for (const e of i === 0 || i === 4 ? [0] : [-1, 1]) { const p = of(a + e * 0.75, d - 0.5); for (const [z0, z1, r] of [[-1, 1.5, 0.95], [1.5, 8, 0.66], [8, 8.8, 0.95]]) prism(ccw(arc(p, r, 0, 330, 11)), g + z0, g + z1, plain(WHITE, WHITE, { bright: true })); } slab(a - 0.35, a + 0.35, d - 0.4, d + 0.5, 14.6, 23.6, WHITE, WHITE, { bright: true }); slab(a - 0.4, a + 0.4, d - 0.6, d + 0.3, 8.8, 12.2, WHITE, WHITE, { bright: true }); }
    for (const [a, d] of [[0.8, 22.6], [3.8, 27], [34.8, 27.2], [37, 22.4], [0.6, 10], [36.8, 10]]) { slab(a - 0.6, a + 0.6, d - 0.6, d + 0.6, -1, 12.2, WHITE, WHITE, { bright: true }); slab(a - 0.35, a + 0.35, d - 0.2, d + 0.5, 12, 23.6, WHITE, WHITE, { bright: true }); }
    /** A text over the whole bow, as much of it as falls on a bay `l` long round `c`: it begins `x` metres east of the hall's corner. */
    const bow = (c: P, u: P, l: number, x: number, text: string, size: number, up: number): Partial<Prism> => { const cell = size / PPM / u[0]; return { bright: true, sign: { text, colours: [INK], cell, rise: size / PPM / CP, left: (6015 + x - c[0]) / u[0] + l / 2, up } }; };
    const FRONT: P[] = [[3.6, 27.4], ...BOW, [35, 27.6]]; for (let i = 0; i + 1 < FRONT.length; i++) {   // each bay of the front lies in its own plane
      const p = of(...FRONT[i]), q = of(...FRONT[i + 1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], m = (d: number): P => [(p[0] + q[0]) / 2 + u[1] * d, (p[1] + q[1]) / 2 - u[0] * d];
      box(...m(0.3), u, l + 0.5, 1, g + 11.6, g + 15.2, plain(WHITE, WHITE, bow(m(0.3), u, l + 0.5, 18.6, "MURATPASA BELEDIYESI", 2, 0.35))); box(...m(0.55), u, l + 0.5, 1, g + 15.2, g + 15.5, plain(STONE, STONE, { airy: true, bright: true })); box(...m(0.3), u, l - 1, 0.16, g + 15.8, g + 23.2, { wall: Wall.STONE, wc: 0xf1efe8, rc: WHITE, ...bow(m(0.3), u, l - 1, 28.4, "T C", 2, 0.3) });
    }
     for (let k = 0; k < 4; k++) slab(33.2 + k * 0.15, 36 - k * 0.3, 28.2, 28.4, 21 - k * 1.2, 21.5 - k * 1.2, k === 1 ? 0xe0a93c : INK, WHITE, { bright: true, airy: true });
    { const w: P = [N[0], N[1]], f = (d: number, z0: number, z1: number, l: number, c: number, o: Partial<Prism> = {}) => box(...of(-0.45, d), w, l, 0.3, g + z0, g + z1, plain(c, c, { airy: true, ...o })); f(13, 15.4, 22.6, 5.6, 0x7d868b, { bright: true }); f(13.4, 17, 22, 3, 0x34383c, { bright: true }); f(13.4, 20.6, 22.9, 1.8, 0x34383c, { bright: true }); for (const d of [4, 21]) for (const z of [9, 13, 17, 20.6]) f(d, z, z + 1.8, 4.4, PANE); }   // the relief of Ataturk on the western wall, windows on both sides
    // steps down to the forecourt, a red runner on every flight
    for (let k = 0; k < 7; k++) { slab(8.4, 29.6, 29.6 + k * 0.7, 34.2 + k * 0.7 > 36.2 ? 36.4 : 33.6 + k * 0.7, -1, 1 - k * 0.15, STONE, k % 2 ? 0xe9dcc8 : 0xdec9b4); } for (const a of [10.8, 16.2, 21.8, 27.2]) slab(a - 0.6, a + 0.6, 31, 35.6, 0.3, 0.72, 0xb5493c, 0xc4584a, { airy: true });
    // ---- flags along the front, two big ones on glass, gatehouse, kiosks, awnings in the yard
    flags([of(-3, 34), of(3, 38)], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]); flags([of(30, 40), of(36, 38)], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]); { const a = at(326, 772), b = at(420, 950), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d]; box(...q(l / 2, 0.3), u, l - 2, 0.3, g + 0.8, g + 7.9, plain(0x2b3036, 0x2b3036, { airy: true })); for (const t of [6.4, 17.6]) box(...q(t, 0.6), u, 9, 0.2, g + 1.4, g + 7.4, plain(0xd22a2a, 0xd22a2a, { airy: true, bright: true, sign: { text: "", colours: [0xffffff], cell: 0.72, rise: 0.62, left: 1, up: 0.8, art: ["..###.....", ".##.......", "##....#...", "##..#####.", "##...###..", ".##..#.#..", "..###....."] } })); }   // flags on the low glass front between wing and hall
    for (const [q, l, w, h, c] of [[at(790, 722), 3.6, 3.6, 2.8, WHITE], [at(366, 1130), 3, 2, 2.8, WHITE], [at(800, 1078), 2.4, 2, 2.8, WHITE], [at(730, 744), 3, 5, 3, WHITE], [at(352, 1296), 9, 7, 3.4, 0x7d8380], [at(326, 1246), 7, 6, 3.2, 0x5f6668]] as [P, number, number, number, number][]) { const z = heightAt(...q); box(...q, U, l, w, z - 0.5, z + h, { wall: Wall.GLASS, wc: 0x9fb0b8, rc: c, floor: 3 }); box(...q, U, l + 0.8, w + 0.8, z + h, z + h + 0.3, plain(WHITE, c)); }
    for (const [p, c] of [[plot(454, 326, 494, 322, 540, 342, 530, 410, 450, 400), 0x93a5ab], [plot(400, 448, 450, 452, 446, 486, 398, 478), 0x93a5ab], [plot(430, 220, 494, 194, 506, 220, 444, 244), WHITE]] as [P[], number][]) canopy(p, 3.2, c, { roof: Roof.METAL }); for (const [x, y] of [[356, 306], [440, 436], [530, 262], [690, 220]]) car(...at(x, y), [0.89, 0.45], 2710 + x); s.coach(...kerb(16, 38), [0.447, -0.894], 8, 0xf4f5f3);
    // the sculpture between garden and square: two white crosses on a dark plinth
    { const q = at(188, 968), z = heightAt(...q); box(...q, U, 5, 4.4, z, z + 0.5, plain(0x4b5056)); for (const e of [-1.2, 1.2]) for (const f of [-1, 1]) rod([q[0] + e - f, q[1]], z + 0.5, [q[0] + e + f, q[1]], z + 4, 0.3, WHITE); }
    // ---- the square: two masts of floodlights, benches, people; clipped shrubs before the hall
    for (const q of [kerb(37.5, 25), kerb(87, 27.5)]) { const z = heightAt(...q); turn(...q, [[z, 1.6], [z + 0.6, 1.6]], 0xd9d3c6); turn(...q, [[z, 0.4], [z + 21, 0.2]], 0xb9bec1); turn(...q, [[z + 20.4, 1.5], [z + 21, 1.5]], 0x8d979c); for (let k = 0; k < 6; k++) box(q[0] + Math.cos(k * 1.047) * 1.5, q[1] + Math.sin(k * 1.047) * 1.5, [1, 0], 0.7, 0.5, z + 20.7, z + 21.5, plain(0xf4f4f0, 0xf4f4f0, { neon: 0xf4f8ff })); }
    for (let k = 0; k < 14; k++) { const q = kerb(9 + k * 7.6, 8), z = heightAt(...q); box(...q, [0.447, -0.894], 2, 0.6, z, z + 0.5, plain(0xc9c2b4, 0xb98a5c)); } crowd(ccw([kerb(6, 10), kerb(118, 12), kerb(118, 42), kerb(6, 44)]), 46, 2720); crowd(ccw([of(8, 34), of(30, 34), of(30, 42), of(8, 42)]), 9, 2721);
    for (const [a, d, r] of [[3, 35, 1.7], [6, 37.6, 1.9], [0, 31, 1.6], [28, 39.4, 1.9], [32, 36, 1.8], [36, 31, 1.7], [38.6, 27, 1.6], [12, 41.4, 1.6], [40, 21, 1.4]]) bush(...of(a, d), r, 2730 + a); for (let k = 0; k < 9; k++) { const q = at(676 + hash(k, 2705) * 30 + k * 9, 1026 - k * 5); bush(...q, 0.8, 2740 + k); }
  },
};
