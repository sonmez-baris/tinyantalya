// Gültekin primary school between Yunus Emre Caddesi and 1110 Sokak: the two-storey house at the head of the yard, white with blue-grey
// bays, its blue porch with the name, the bust and the flag before it; the long low wing on the east and the small one on the west,
// all under hipped tiles; the yard painted with keys, rings, squares and a chequer; cypresses behind; the yellow wall with its cartoons
// and iron railing; the little house on the corner. Plan off the satellite picture of 2026; looks from the school's photographs and
// Street View of September 2024.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 14.7 pixels to the metre. */
const { at, plot } = plan(677.8, 2467.67, 14.686);
const WHITE = 0xf2efe8, BLUE = 0x7d9ab6, FRAME = 0xfafaf7, PANE = 0x46596a, TILE = 0xc06e52, EAVE = 0x8a5446, YELLOW = 0xecc63c, RED = 0xa9463c;
const NORTH = plot(815, 80, 945, 135, 1222, 258, 1115, 488, 915, 418, 905, 385, 728, 298);
const EAST = plot(1270, 375, 1486, 438, 1212, 1072, 1015, 945), WEST = plot(268, 428, 385, 485, 262, 790, 138, 720), ANNEX = plot(122, 432, 214, 452, 112, 702, 52, 682);
const SHED = plot(140, 290, 202, 332, 184, 374, 136, 346), STAGE = plot(730, 302, 872, 366, 838, 462, 698, 405);
const CORNER: P[] = ccw([[765.5, 2386.9], [772.8, 2383], [769.8, 2377.6], [762.5, 2380.9]]), LODGE: P[] = ccw([[791.8, 2427.8], [804.9, 2420.7], [808.4, 2427.1], [795.3, 2434.2]]);
const zone = ccw([[675.6, 2419.1], [694.9, 2409.2], [771.4, 2377.8], [782.3, 2385.2], [805.6, 2406.9], [811.6, 2431], [694, 2484.6]]);
const BUILT = [NORTH, EAST, WEST, ANNEX, SHED, CORNER, LODGE];
/** The yellow wall: along 1110 Sokak and along Yunus Emre Caddesi, open at the gate. */
const SOUTH: P[] = [[676.2, 2418.6], [695.2, 2409.6], [729, 2395.6]], SOUTH2: P[] = [[736, 2392.8], [761, 2382.6]], WESTSIDE: P[] = [[694.4, 2483.6], [676, 2420]];

export const gultekin: Resort = {
  name: "Gultekin Ilkokulu", zone,
  edges: [
    ...[SOUTH, SOUTH2, WESTSIDE].flatMap(l => [{ l, kind: "wall" as const, h: 1.6, c: YELLOW, w: 0.4 }, { l, kind: "fence" as const, h: 3, c: 0x3a3f45 }]),
    { l: [[771.4, 2377.8], [782.3, 2385.2], [805.6, 2406.9], [811.6, 2431], [694.4, 2484.6]], kind: "wall", h: 1.4, c: 0xd9ccb4, w: 0.4 },
  ],
  tree: (x, y, r, k) => (BUILT.some(p => inside(offset(p, 0.8), x, y)) || inside(plot(400, 420, 660, 440, 1150, 500, 990, 940, 780, 1040, 500, 930, 640, 690, 600, 600), x, y) ? null : r < 1.5 ? "bush" : x < 706 || y - 0.3 * x > 2222 ? (k < 0.65 ? "cypress" : "pine") : k < 0.25 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVERS);
    // earth under the cypresses of the north-west, the garden behind the eastern wing with its round paved place
    paint(plot(170, 20, 720, 20, 730, 300, 690, 420, 560, 440, 230, 310), C.EARTH); paint(ccw([[776, 2390], [806, 2408], [810, 2430], [778, 2443], [772, 2432]]), C.GARDEN); paint(arc([790.3, 2425.7], 6, 0, 345, 18), C.PLAZA);
    // the yard of asphalt and what is painted on it
    paint(plot(330, 480, 640, 440, 720, 400, 1150, 510, 990, 950, 1080, 1040, 800, 1100, 500, 940, 300, 760), C.TARMAC);
    const disc = (p: P, r: number, c: number) => paint(arc(p, r, 0, 345, 20), c), lines = (w: number, c: number, ...q: number[]) => { const l: P[] = []; for (let i = 0; i < q.length; i += 2) l.push(at(q[i], q[i + 1])); way(l, w, c); };
    lines(0.22, C.LINE, 668, 420, 800, 484, 730, 590, 652, 560, 668, 420); paint(plot(702, 452, 790, 495, 748, 552, 672, 515), C.SIGNAL); ring(arc(at(742, 524), 4, -150, 30, 14).slice(0, 15), 0.22, C.LINE);
    lines(0.22, C.LINE, 568, 790, 835, 912, 778, 1040, 510, 915, 568, 790); lines(0.22, C.LINE, 700, 850, 645, 978); disc(at(670, 915), 1.9, C.SIGNAL);
    lines(0.22, C.LINE, 420, 490, 596, 530, 580, 560); lines(0.22, C.LINE, 350, 610, 500, 650, 488, 772, 366, 726, 385, 670);
    lines(0.45, C.OCHRE, 712, 434, 996, 566);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const a = at(678, 578), u: P = [60 / 6 / 14.686, -24 / 6 / 14.686], v: P = [-26 / 6 / 14.686, -57 / 6 / 14.686], q = (s: number, t: number): P => [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t]; paint(ccw([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]), (i + j) % 2 ? C.LINE : C.SLATE); }
    disc(at(890, 578), 2.6, C.ACRYLIC); for (let k = 0; k < 4; k++) { const c = at(890, 578), a = (k * Math.PI) / 4; way([[c[0] - Math.cos(a) * 2.4, c[1] - Math.sin(a) * 2.4], [c[0] + Math.cos(a) * 2.4, c[1] + Math.sin(a) * 2.4]], 0.3, C.LINE); }
    for (const [x, y] of [[835, 682], [912, 708]]) paint(plot(x - 20, y - 36, x + 36, y - 16, x + 16, y + 34, x - 36, y + 14), C.AMBER);
    paint(plot(955, 742, 1028, 732, 1000, 798), C.AMBER);
    disc(at(785, 793), 4, C.SIGNAL); paint(arc(at(785, 793), 4, 200, 340, 12), C.AMBER); disc(at(785, 793), 1.7, C.COBALT);
    disc(at(630, 732), 3, C.SIGNAL); for (let k = 0; k < 4; k++) { const c = at(630, 732), a = (k * Math.PI) / 4; way([[c[0] - Math.cos(a) * 2.4, c[1] - Math.sin(a) * 2.4], [c[0] + Math.cos(a) * 2.4, c[1] + Math.sin(a) * 2.4]], 0.2, C.LINE); }
    paint(plot(1130, 1076, 1176, 1102, 1140, 1182, 1090, 1152), C.SIGNAL); lines(0.2, C.LINE, 1130, 1076, 1176, 1102, 1140, 1182, 1090, 1152, 1130, 1076);
    for (const [x, y] of [[925, 812], [915, 858], [905, 904]]) { lines(0.2, C.LINE, x, y, x + 55, y + 16); lines(0.2, C.LINE, x + 24, y - 10, x + 18, y + 24); }
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, crowd } = s, g = (heightAt(720, 2420) + heightAt(750, 2430) + heightAt(740, 2450) + heightAt(710, 2440)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A window with its white grille. */
    const window = (e: { d: P; q(t: number, out: number): P }, t: number, z: number, w: number, h: number, seed: number) => { box(...e.q(t, 0.16), e.d, w + 0.25, 0.1, z - 0.12, z + h + 0.12, plain(FRAME)); box(...e.q(t, 0.24), e.d, w, 0.1, z, z + h, plain(PANE, PANE, { neon: hash(seed, 8801) < 0.1 ? 0xffd48a : undefined })); for (const o of [-w / 4, 0, w / 4]) box(...e.q(t + o, 0.3), e.d, 0.09, 0.08, z, z + h, plain(FRAME)); box(...e.q(t, 0.3), e.d, w, 0.08, z + h * 0.66, z + h * 0.66 + 0.1, plain(FRAME)); };
    const roof = (p: P[], h: number, slope: number) => { prism(offset(p, 0.55), h, h + 0.3, plain(EAVE, EAVE)); prism(offset(p, 0.4), h + 0.3, h + 0.45, { roof: Roof.HIP, slope, wc: EAVE, rc: TILE }); };

    // ---- the school house: white piers and blue-grey bays, two storeys of windows, a blue plinth
    const H = g + 7.8;
    prism(NORTH, g - 1, H, plain(WHITE, WHITE, { bright: true })); roof(NORTH, H, 0.4);
    for (const e of seen(NORTH)) {
      const n = Math.max(1, Math.round(e.l / 3.9)), bw = e.l / n;
      box(...e.q(e.l / 2, 0.06), e.d, e.l, 0.12, g - 0.6, g + 1.1, plain(BLUE));
      for (let k = 0; k < n; k++) { const t = (k + 0.5) * bw; box(...e.q(t, 0.08), e.d, bw * 0.66, 0.1, g + 1.1, H - 0.1, plain(BLUE, BLUE, { bright: true })); for (let f = 0; f < 2; f++) window(e, t, g + 1.5 + f * 3.4, Math.min(2.3, bw * 0.6), 1.75, k * 7 + f); }
    }
    { const e = face(at(728, 298), at(905, 385)), t = e.l * 0.72;   // the porch and the door, the name on blue
      box(...e.q(t, 0.4), e.d, 2.6, 0.4, g, g + 2.6, plain(0x3b6a9c)); box(...e.q(t, 1.3), e.d, 6.6, 2.6, g + 2.9, g + 3.35, plain(0x3b6a9c, 0x6f93b8)); box(...e.q(t, 2.5), e.d, 7.4, 0.16, g + 3.35, g + 5.1, plain(0x2f78a8, 0x2f78a8, { bright: true, sign: { text: "GULTEKIN", colours: [0xffffff], cell: 0.22, rise: 0.26, left: 0.6, up: 0.22 } })); for (let k = 0; k < 3; k++) box(...e.q(t, 2.2 + k * 0.45), e.d, 4.4, 0.5, g - 0.4, g + 0.45 - k * 0.15, plain(0xcfc6b6)); }
    // the raised floor before it, its edge in red; the bust on its black stone, the flag
    prism(STAGE, g - 0.6, g + 0.75, plain(RED, 0x8f8a84));
    { const q = at(975, 472), z = heightAt(...q); box(...q, [0.9, -0.43], 1.3, 0.9, z, z + 1.9, plain(0x2b2b2e, 0x3a3a3e)); turn(...q, [[z + 1.9, 0.34], [z + 2.4, 0.42], [z + 2.6, 0.18], [z + 2.95, 0.3], [z + 3.2, 0.08]], 0x3a3530); box(...at(1020, 500), [0.9, -0.43], 7, 1.6, z, z + 0.7, plain(RED, 0x6a8f46)); }
    { const q = at(890, 456), z = heightAt(...q); turn(...q, [[z, 0.12], [z + 11, 0.08]], 0xd9dcdb); s.add({ k: "flag", x: q[0], y: q[1], t: z + 10.8, g: 1.7 }); }

    // ---- the two low wings and their rooms
    prism(EAST, g - 1, g + 4.2, plain(WHITE, WHITE, { bright: true })); roof(EAST, g + 4.2, 0.45);
    prism(WEST, g - 1, g + 3.8, plain(WHITE, WHITE, { bright: true })); roof(WEST, g + 3.8, 0.45);
    for (const p of [EAST, WEST]) for (const e of seen(p)) { box(...e.q(e.l / 2, 0.06), e.d, e.l, 0.12, g - 0.6, g + 1, plain(BLUE)); const n = Math.max(1, Math.floor(e.l / 3.4)); for (let k = 0; k < n; k++) window(e, (k + 0.5) * (e.l / n), g + 1.3, 2, 1.7, k + 40); }
    prism(ANNEX, g - 1, g + 3, plain(0xe9e6dd, 0xdcd9d0)); prism(SHED, g - 1, g + 2.8, plain(0xd9b48c)); prism(offset(SHED, 0.3), g + 2.8, g + 3.1, { roof: Roof.HIP, slope: 0.4, wc: EAVE, rc: TILE });
    box(...at(1068, 790), [0.45, 0.89], 8, 2.4, g + 3, g + 3.25, plain(0x9aa0a4, 0xb6bcbe)); for (const t of [-3.6, 3.6]) { const c = at(1068, 790), q: P = [c[0] + 0.45 * t - 0.89, c[1] + 0.89 * t + 0.45]; rod(q, g, q, g + 3.1, 0.1, 0x8d979c); }
    // the little house on the corner, the lodge in the eastern garden
    for (const [p, h] of [[CORNER, 3.2], [LODGE, 3.4]] as [P[], number][]) { prism(p, g - 1, g + h, plain(0xf0d9b4)); for (const e of seen(p)) for (let t = 1.2; t < e.l - 0.8; t += 2.4) window(e, t, g + 1, 1, 1.2, 60); }
    prism(offset(CORNER, 0.25), g + 3.2, g + 3.45, plain(0x8f8a84, 0xa9a7a2)); prism(offset(LODGE, 0.35), g + 3.4, g + 3.7, { roof: Roof.HIP, slope: 0.45, wc: 0x6a5a52, rc: 0x7d5248 });

    // ---- hoops, the gate with the name over it, cartoons along the yellow wall, children at play
    for (const [x, y] of [[730, 432], [545, 850], [806, 980], [1150, 1092]]) { const q = at(x, y), z = heightAt(...q); rod(q, z, q, z + 3, 0.1, 0x3a4350); box(...q, [0.9, -0.43], 1.4, 0.14, z + 2.7, z + 3.7, plain(0xf4f4f0)); }
    { const a: P = [729, 2395.6], b: P = [736, 2392.8], d = unit(a, b); for (const q of [a, b]) box(...q, d, 0.7, 0.7, g - 0.6, g + 3.6, plain(0x4b5056)); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d, 8.6, 0.24, g + 3.1, g + 4.6, plain(0x3f8fc0, 0x6fb0d8, { bright: true, sign: { text: "GULTEKIN", colours: [0xffffff], cell: 0.22, rise: 0.24, left: 0.9, up: 0.15 } })); walk([a, b], 0.6, 0.5, (x, y) => rod([x, y], g - 0.3, [x, y], g + 2.4, 0.05, 0x33383d)); }
    for (const [i, l] of [SOUTH, SOUTH2, WESTSIDE].entries()) walk(l, 2.3, 1.2, (x, y, dx, dy, a) => { const k = Math.round(a * 3) + i * 500, z = heightAt(x, y), c = [0x2f8fc0, 0xe8862c, 0x4f9a4f, 0xc8342b, 0xf4f4f0, 0x8a4fa8][Math.floor(hash(k, 8802) * 6)], o: P = [x + dy * 0.24, y - dx * 0.24]; box(...o, [dx, dy], 0.6 + hash(k, 8803) * 0.9, 0.08, z + 0.3 + hash(k, 8804) * 0.3, z + 1 + hash(k, 8805) * 0.45, plain(c, c, { airy: true })); });
    // the clump of trees that shades the west of the yard
    for (const [x, y, r] of [[470, 585, 3.2], [556, 690, 3.6], [522, 745, 2.8], [440, 620, 2.4]]) s.tree(at(x, y), r, "leaf", x);
    crowd(plot(560, 640, 900, 620, 960, 880, 620, 960), 30, 8806); crowd(plot(380, 620, 540, 640, 520, 760, 360, 700), 8, 8807);
  },
};
