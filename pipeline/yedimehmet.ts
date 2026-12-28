// 7 Mehmet above the cliff at Konyaaltı, its car park and garden, and the corner of Atatürk Kültür Parkı behind it: the
// municipal sheds, the ponds with The Pond between them, the meadow by the boulevard. Read off satellite images; looks from the
// restaurant's own photographs and others up to 2026.
import { builder, type Kit } from "./build.ts";
import { ccw, craft, plan } from "./craft.ts";
import { type Hand, inKit, plain } from "./dumlupinar.ts";
import { level } from "./falezotel.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, hash, inside, lengthOf, offset, slice, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof, Wall } from "./shapes.ts";
import { seen, seenSoil } from "./soil.ts";
import { measured } from "./measured.ts";

const HERE = GX < -2790 && GX + SPAN_X > -3176 && GY < -1800 && GY + SPAN_Y > -2200;
const ZONE: P[] = [[-3176, -1880], [-3172, -1925], [-3160, -1962], [-3143, -2015], [-3124, -2070], [-3110, -2105], [-3098, -2130], [-3078, -2184], [-3076, -2199], [-3040, -2180], [-2990, -2162], [-2850, -2160], [-2834, -2140], [-2806, -2060], [-2790, -1990], [-3062, -1990], [-3062, -1800], [-3176, -1800]];
/** Everything in here was measured: ground, trees, what stands on it. */
export const yedimehmet = (x: number, y: number) => HERE && inside(ZONE, x, y);
/** The drive, the lawn in its middle, the palms: nothing grows here but what is drawn. */
export const yediDrive = (x: number, y: number) => HERE && inside(LOT, x, y);
const RS = plan(-3070, -2055, 10.5), LT = plan(-3115, -2090, 13), SH = plan(-3115, -1985, 9.5), PO = plan(-3145, -1880, 10);

// ---- the restaurant -------------------------------------------------------------------------------------------
const FLOOR = 22.6, EAVE = FLOOR + 5, SLOPE = 0.34;
const MAIN = RS.plot(555, 975, 645, 695, 1043, 825, 893, 1140);
/** Where the big roof is cut open: over the balcony by the door, and round the upper terrace on the sea side. */
const CUTS = [RS.plot(703, 978, 775, 1003, 745, 1090, 675, 1060), RS.plot(957, 795, 1045, 780, 1080, 860, 1000, 914, 930, 878)];
const PLATEAU = RS.plot(480, 470, 720, 300, 1250, 260, 1285, 500, 1235, 730, 1180, 840, 1185, 1040, 1210, 1130, 1080, 1180, 850, 1220, 700, 1280, 480, 1200, 420, 980), GARDEN = RS.plot(840, 230, 1000, 250, 1250, 240, 1302, 370, 1290, 530, 1245, 690, 1190, 840, 1186, 1030, 1236, 1130, 1090, 1180, 900, 1210, 740, 1200, 690, 1130, 760, 1080, 890, 1140, 1000, 900, 940, 640, 900, 500, 740, 360);
const HEDGE = RS.line(1340, 345, 1322, 420, 1306, 560, 1284, 660, 1238, 735, 1200, 840, 1190, 920, 1196, 1040, 1245, 1130), CIRCLE = RS.at(596, 1168);
const DARK = RS.plot(945, 585, 1094, 635, 1062, 760, 1008, 905, 975, 892, 1016, 765, 915, 715, 925, 640), BROWN = RS.plot(1095, 715, 1200, 765, 1165, 890, 1050, 922, 996, 908, 1062, 760);
/** The tables outside, as they stood under their white cloths. */
const TABLES = RS.line(962, 597, 984, 605, 1007, 613, 1028, 622, 1058, 637, 1077, 644, 940, 628, 962, 634, 937, 651, 960, 660, 1003, 652, 1028, 661, 1067, 675, 932, 677, 955, 687, 988, 672, 1012, 680, 1034, 689, 978, 697, 1000, 705, 1020, 713, 1043, 721, 1072, 716, 1142, 745, 1165, 753, 1187, 770, 1125, 778, 1150, 788, 1175, 800, 1112, 802, 1138, 812, 1163, 824, 1100, 830, 1125, 840, 1150, 852, 1085, 860, 1106, 870, 1138, 879, 1055, 750, 1042, 777, 1030, 802, 1018, 830, 1008, 854, 996, 882);
const LOT: P[] = [...LT.line(270, 480, 380, 440, 460, 430, 520, 420, 640, 395, 700, 380, 760, 300, 830, 250, 870, 130, 905, 95, 1000, 130), ...RS.line(405, 480, 520, 700, 545, 1010, 700, 1100, 720, 1210, 640, 1262, 340, 1330, 60, 1450), ...LT.line(515, 1400, 465, 1260, 420, 1060)].reverse();
const BED = LT.plot(500, 1035, 700, 960, 716, 1000, 742, 1140, 790, 1152, 985, 1120, 990, 1178, 625, 1306, 475, 1262, 425, 1110), PLANTER = RS.plot(400, 755, 435, 790, 390, 920, 330, 885), TILED = RS.plot(325, 895, 385, 910, 370, 965, 312, 945);
/** Pointed sails over the parked cars, in two rows; blocks of clipped hedge between the bays. */
const SAILS = [[548, 432, 666, 766], [672, 404, 790, 740]].map(l => LT.line(...l)), BLOCKS = LT.line(492, 492, 518, 535, 540, 592, 563, 682, 585, 745, 610, 800, 752, 480, 772, 540, 797, 606, 820, 656, 832, 715, 846, 766, 875, 920, 925, 972, 950, 1042, 972, 1100);
const CARS = LT.line(757, 320, 756, 362, 783, 422, 832, 560, 1003, 570, 475, 570, 520, 697, 540, 765, 567, 838, 950, 910, 970, 943, 980, 976, 995, 1014, 1010, 1046, 1022, 1090, 920, 1115);

// ---- the park behind it ---------------------------------------------------------------------------------------
const YARD = [SH.plot(1055, 440, 1130, 300, 1190, 330, 1190, 420, 1262, 480, 1250, 540, 1180, 590, 1100, 560, 1060, 510), SH.plot(700, 500, 760, 560, 805, 620, 805, 690, 720, 710, 690, 660), SH.plot(990, 280, 1060, 290, 1070, 460, 1010, 440), SH.plot(870, 200, 1000, 170, 1150, 160, 1090, 250, 1000, 235, 900, 230)], PLOTS = [SH.plot(450, 365, 505, 345, 585, 435, 515, 470), SH.plot(525, 325, 562, 305, 600, 420, 590, 425)];
const CAFE = PO.plot(705, 335, 905, 382, 880, 492, 782, 560, 685, 540), ROAD = PO.line(-215, 200, -160, 390, 20, 372, 170, 400, 310, 425, 430, 395, 560, 460, 630, 545, 720, 605, 860, 625);
const LANES: [number, P[]][] = [[5, ROAD], [3.4, PO.line(430, 395, 445, 320, 540, 235, 610, 185, 700, 140)], [3.4, PO.line(610, 185, 620, 100, 605, 0)], [2.4, PO.line(160, 725, 260, 885)]], MEADOW: P[] = ([[-3171, -1812], [-3150, -1808], [-3141, -1826], [-3128, -1848], [-3140, -1866], [-3150, -1876], [-3170, -1876]] as P[]).reverse(), GLADES: P[][] = [PO.plot(110, 190, 280, 215, 460, 180, 540, 185, 450, 230, 380, 300, 260, 260, 180, 200), [[-2957, -2002], [-2946, -2036], [-2938, -2041], [-2916, -2008], [-2940, -1997]], [[-3118, -1868], [-3104, -1870], [-3102, -1852], [-3118, -1850]]];
const REEDS: P[][] = [PO.plot(860, 200, 1000, 90, 1045, 130, 1050, 250, 1000, 320, 920, 370, 870, 290), PO.plot(1400, 640, 1490, 660, 1500, 740, 1480, 880, 1360, 890, 1350, 800, 1370, 700), PO.plot(230, 560, 300, 540, 350, 580, 320, 640, 270, 660, 225, 610)];

const PICTURE = await seen("yedimehmet-ground.png", -3180, -1800, 400, HERE);
/** Lawns, bare earth and scrub as satellites see them. */
export function yediSoil(cls: Uint8Array, paint: Kit["paint"], coastAt: (x: number, y: number) => number) { if (!HERE) return; seenSoil(cls, [...ZONE, ZONE[0]], PICTURE, coastAt); for (const p of [MEADOW, ...GLADES]) paint(ccw(p), C.LAWN, o => o === C.DUNE || o === C.GROVE || o === C.WOODS || o === C.CONCRETE); }

const ROADS = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.CYCLE]), off = (o: number) => !ROADS.has(o);
export function yediGround(paint: Kit["paint"], ter: Float32Array) {
  if (!HERE) return;
  const way = (l: P[], w: number, c: number, only = off) => { for (const q of thick(l, w)) paint(q, c, only); }, ring = (p: P[], w: number, c: number, only?: (o: number) => boolean) => { for (const q of thick([...p, p[0]], w)) paint(q, c, only); }, bed = (p: P[]) => { paint(p, C.LAWN); ring(p, 0.5, C.RIM); };
  level(ter, PLATEAU, FLOOR, 9);
  paint(LOT, C.PAVE); paint(GARDEN, C.LAWN, off); paint(offset(MAIN, 0.6), C.PAVE); bed(BED); bed(PLANTER); paint(TILED, C.BRICKS); const round = Array.from({ length: 48 }, (_, k): P => [CIRCLE[0] + Math.cos(k * 0.1309) * 9.1, CIRCLE[1] + Math.sin(k * 0.1309) * 9.1]); bed(round); bed(RS.plot(440, 975, 535, 1030, 500, 1035, 455, 1020));
  for (const [a, b] of SAILS) { way([a, b], 5.6, C.TERRACE, () => true); } for (const l of [BLOCKS.slice(0, 6), BLOCKS.slice(6, 12), BLOCKS.slice(12)]) way(l, 3.4, C.LAWN, () => true);
  paint(RS.plot(500, 490, 690, 545, 650, 730, 515, 760), C.CONCRETE); way([[-3077, -2199], [-3025, -2181], [-3030, -2170]], 7, C.PAVE, o => o === C.ASPHALT); paint(DARK, C.BASALT); paint(BROWN, C.BRICKS); ring(BROWN, 0.4, C.RIM, o => o === C.BRICKS || o === C.LAWN);
  for (const p of YARD) paint(p, C.CONCRETE, off); for (const p of PLOTS) { paint(p, C.LAWN, off); } way(SH.line(480, 375, 530, 455), 1.6, C.SOIL); way(SH.line(525, 335, 585, 425), 1, C.CONCRETE);
  for (const [w, l] of LANES) way(l, w, C.PATH); paint(ccw(PO.line(-215, 200, -175, 250, -130, 400, -90, 470, -140, 470, -190, 400)), C.PATH, off); paint(offset(CAFE, 2), C.PAVE, off); paint(PO.plot(860, 560, 900, 500, 960, 540, 870, 610), C.PAVE, off);
  for (const p of REEDS) paint(p, C.REEDS, off);
}

/** Footprints drawn here instead. */
export const REPLACED_YEDI = [431525967, 431526010, 1178552877, 431525991];
/** What has a card of its own (places.ts), and what the map calls it in English. */
export const YEDI_NAMES: Record<string, string> = { "7 Mehmet": "", "Rock Shelter": "Kaya Sığınağı" };

/** Every crown satellites see: [x, y, radius]. */
const TREES = HERE ? measured<number[][]>("yedimehmet-trees.json", []) : [];
const NOT = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.STEPS, C.WATER, C.POND, C.RIM, C.BRICKS, C.TARMAC, C.TERRACE, C.CONCRETE, C.BASALT, C.PAVE, C.REEDS, C.CYCLE]), OPEN = new Set<number>([C.PATH, C.PAVE, C.ASPHALT, C.BRICKS, C.POND, C.CYCLE, C.CONCRETE]);

export function yediShapes(kit: Hand, others: (x: number, y: number) => boolean) {
  if (!HERE) return;
  const { add, box, heightAt, classAt, clear, person, car } = kit, { prism, turn, boulder } = builder(kit), { rod, bush, rail, table, board, block, canopy, hedge } = craft(kit), on = (q: P) => inKit(...q);
  const palm = (q: P, h: number, seed: number, r = 2.5) => { if (on(q) && clear(...q, 0.5)) add({ k: "palm", x: q[0], y: q[1], b: heightAt(...q), h, r, seed }); }, light = (q: P, h = 5) => { if (on(q) && clear(...q, 0.3)) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h, warm: true }); };
  const BLACK = 0x34383d, STEEL = 0xc9c0b0, FASCIA = 0x8d836c;
  /** A hipped roof of standing-seam steel over a convex plan: every side its own plane, with pieces cut out of it. */
  const seamed = (p: P[], eave: number, slope: number, cuts: P[][] = [], fascia = 0.8) => {
    const lines = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return { n, c: n[0] * a[0] + n[1] * a[1] }; });
    for (const { n, c } of lines) {
      let pieces = [lines.reduce((q, o) => (o.c === c || q.length < 3 ? q : slice(q, [n[0] - o.n[0], n[1] - o.n[1]], -1e9, c - o.c)), p)];
      for (const cut of cuts) pieces = pieces.flatMap(q => { const kept: P[][] = []; for (let i = 0, rest = q; i < cut.length && rest.length > 2; i++) { const a = cut[i], b = cut[(i + 1) % cut.length], m: P = [-(b[1] - a[1]), b[0] - a[0]], at = m[0] * a[0] + m[1] * a[1]; kept.push(slice(rest, m, -1e9, at)); rest = slice(rest, m, at, 1e9); } return kept; });
      for (const q of pieces) if (q.length > 2 && Math.abs(area(q)) > 0.05) prism(ccw(q), eave - fascia, eave + slope * 20, { roof: Roof.SEAM, wc: FASCIA, rc: STEEL, plane: [slope * n[0], slope * n[1], eave - slope * c] });
    }
  };

  { // ---- 7 Mehmet: black walls and glass under one broad steel roof that rises to a pyramid of glass
    const g = FLOOR, dark = { wall: Wall.GLASS, floor: 4.2 }, solid = (p: P[], t: number, o: object = {}) => prism(p, g - 1.5, t, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: BLACK, rc: 0x4b4f52, ...o });
    solid(RS.plot(572, 962, 655, 712, 940, 805, 918, 880, 985, 918, 885, 1122, 760, 1062, 785, 994, 696, 962, 668, 1012), EAVE - 0.7, { wc: 0x3a3f44, ...dark }); solid(RS.plot(880, 862, 922, 862, 916, 884, 945, 900, 905, 960, 850, 930), EAVE + 1.5, { wc: 0x3a3f44, wall: Wall.GLASS, floor: 3.2 }); seamed(MAIN, EAVE, SLOPE, CUTS);
    { const m = RS.at(788, 867), half = 3.7, sq = (r: number) => RS.plot(768, 815, 838, 850, 808, 918, 738, 885).map(([x, y]): P => [m[0] + (x - m[0]) * r, m[1] + (y - m[1]) * r]); prism(sq(1.12), EAVE + 1, EAVE + 4.3, plain(STEEL, 0xdcd4c4)); prism(sq(1), EAVE + 4.3, EAVE + 4.4, { roof: Roof.PYRAMID, slope: 1.05, wc: STEEL, rc: 0x4f93ac }); rod(m, EAVE + 4, m, EAVE + 4.4 + half * 1.05 + 2.4, 0.14, 0xd9dcdb); }
    { const [a, b] = RS.line(712, 994, 768, 1012), w = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / w, (b[1] - a[1]) / w], w, 0.9, g + 2.9, g + 3.9, plain(0xb9d0dc, 0xe0e8ea, { airy: true })); }
    // the wings: private rooms to the north, two small pyramids on the drive, the porch
    solid(RS.plot(718, 555, 868, 606, 825, 725, 680, 676), g + 3.7, dark); seamed(RS.plot(705, 540, 885, 600, 835, 748, 660, 682), g + 4.4, 0.36); solid(RS.plot(690, 672, 810, 712, 798, 748, 672, 712), g + 4.3, { rc: STEEL });
    solid(RS.plot(542, 794, 598, 814, 552, 978, 482, 938), g + 3.5); seamed(RS.plot(530, 780, 610, 806, 583, 900, 497, 868), g + 4.2, 0.36); seamed(RS.plot(497, 868, 583, 900, 555, 992, 466, 945), g + 4.2, 0.36);
    seamed(RS.plot(598, 998, 712, 1030, 682, 1122, 573, 1076), g + 4.4, 0.36); for (const [x, y] of [[588, 1070], [676, 1108], [700, 1040], [640, 1092]]) rod(RS.at(x, y), g - 0.3, RS.at(x, y), g + 3.7, 0.3, BLACK); solid(RS.plot(612, 1000, 700, 1028, 688, 1050, 604, 1022), g + 3.5, dark); { const [x, y] = RS.at(628, 1106); board(x - 3, y - 0.5, g + 3.6, "7 MEHMET", 1, 0xffffff, 0x2b2e32, true); }
    // the sea side: the upper terrace over glazed rooms, louvres over the long table, a glass link
    { const p = RS.plot(905, 718, 1015, 765, 975, 890, 930, 876, 957, 797, 882, 755); solid(p, g + 4.2, { ...dark, wc: 0x3a3f44, rc: 0xcdbfa9, roof: Roof.PLAIN }); const l = RS.line(882, 755, 905, 718, 1015, 765, 975, 890, 930, 876); l.slice(1).forEach((b, i) => { const a = l[i], w = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / w, (b[1] - a[1]) / w], w + 0.2, 0.24, g + 4, g + 5.4, plain(0x25282c, 0x3f444a)); }); for (const [x, y] of [[930, 745], [965, 760], [992, 775], [985, 810], [972, 848], [952, 872]]) { const [a, b] = RS.at(x, y); box(a, b, [0.95, -0.31], 1.6, 1, g + 4.2, g + 5, plain(0x6d5a48, 0xf8f6f0)); } }
    { const p = RS.plot(995, 915, 1062, 940, 975, 1150, 893, 1140); prism(p, g + 3.4, g + 3.7, { roof: Roof.METAL, wc: 0xe9e4da, rc: 0xe6dfd2, airy: true }); prism(RS.plot(1045, 933, 1062, 940, 975, 1150, 950, 1147), g + 3.7, g + 4, plain(0xf0ece4, 0xfaf8f2, { airy: true })); for (const q of RS.line(1056, 944, 1034, 998, 1010, 1052, 986, 1108, 972, 1142)) rod(q, g - 0.3, q, g + 3.5, 0.14, 0xe9e6de); } solid(RS.plot(884, 640, 920, 652, 900, 735, 825, 705, 840, 690, 870, 695), g + 3.2, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, rc: 0x6f939c });
    box(...RS.at(700, 640), [0.95, -0.31], 1.6, 1.6, g + 4, g + 9.4, plain(0x25282c, 0x3f444a)); for (const [x, y, h] of [[690, 755, 0.9], [735, 790, 0.6]]) box(...RS.at(x, y), [0.95, -0.31], 1.6, 1.1, EAVE + 1, EAVE + 2.4 + h, plain(0xb9bec1, 0xd9dcdb));
    // kitchen yard: stores, a green awning, the machines behind their frame, two white sails
    solid(RS.plot(440, 490, 482, 505, 445, 602, 398, 580), g + 3.4, { wc: 0xb9b2a4, rc: 0xaaa79f, roof: Roof.METAL }); solid(RS.plot(490, 510, 522, 525, 510, 562, 472, 548), g + 3, { wc: 0xb9b2a4, rc: 0x9a4a52, roof: Roof.METAL }); canopy(RS.plot(465, 560, 530, 580, 500, 665, 435, 640), 3, 0x3f7f6c, { roof: Roof.METAL }); rod(RS.at(449, 632), heightAt(...RS.at(449, 632)) + 3.9, RS.at(468, 594), heightAt(...RS.at(468, 594)) + 3.9, 0.8, 0xf4f4f0);
    solid(RS.plot(540, 535, 662, 580, 650, 622, 528, 572), g + 2.6, { wc: 0xe9e6de, rc: 0x7d8589 }); for (let k = 0; k < 5; k++) for (const e of [0, 1]) box(...RS.at(556 + k * 22 + e * 10, 552 + k * 8 - e * 38), [0.95, -0.31], 1.5, 1.8, g, g + (e ? 1.7 : 4.1), plain(0x9aa3a6, k % 2 ? 0xc3c9cb : 0xb1b8bb));
    for (const p of [RS.plot(526, 578, 590, 602, 574, 655, 512, 632), RS.plot(590, 602, 652, 624, 636, 676, 574, 655), RS.plot(530, 730, 604, 757, 588, 808, 520, 782)]) canopy(p, 3, 0xf4efe4, { roof: Roof.TENT, slope: 0.5, wc: 0xf0ede6 });
    // tables on the dark granite and the brown tiles, brass-hatted lamps, palms, a clipped hedge along the drop
    for (const [i, q] of TABLES.entries()) { table(q, 0xfbfaf6, -0.33, 0x5b6168); if (i % 3 !== 2) for (const e of [-1, 1]) if (hash(i, e, 1901) < 0.55) person(q[0] + e * 0.4 - 0.33 * e * 1.3, q[1] - e * 1.35, 76000 + i * 2 + e); } for (const q of RS.line(560, 1085, 700, 1135, 745, 1100, 500, 700, 440, 860, 1050, 640, 920, 690, 1010, 640, 1080, 730, 1150, 730, 1205, 790, 1160, 900, 1060, 850, 1040, 930)) { light(q, 3.6); }
    for (const [i, q] of [...RS.line(968, 577, 1008, 590, 1105, 700, 1168, 660, 1108, 535, 1230, 345, 1235, 420, 1262, 500, 1100, 960, 1090, 1080, 1040, 1160, 760, 1130, 800, 1150), CIRCLE, ...RS.line(455, 1000, 505, 1022, 560, 1012)].entries()) palm(q, 5.5 + hash(i, 1902) * 3, 7800 + i, 2.3); hedge(HEDGE, 0.95, 1.5, 7820);
    for (let k = 0; k < 14; k++) { const q = RS.at(1330 - k * 9 + hash(k, 1903) * 26 + (k > 8 ? 40 : 0), 380 + k * 56); if (on(q) && clear(...q, 1)) boulder(q[0] + 2.4, q[1], 1.1 + hash(k, 1904) * 1.2, 7860 + k, [0xc9b8a0, 0xb7a58c, 0xd9cab2]); }
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.1 && (i || j)) bush(CIRCLE[0] + i * 1.95 + (j % 2) * 0.5, CIRCLE[1] + j * 1.95, 0.4, 7900 + i * 11 + j); for (let k = 0; k < 26; k++) { const q = RS.at(700 + hash(k, 1905) * 180, 1085 + hash(k, 1906) * 110); if (classAt(...q) === C.LAWN && clear(...q, 0.8)) bush(...q, 0.6 + hash(k, 1907) * 0.7, 8030 + k); }
  }
  { // ---- the car park: pointed sails, cars, blocks of hedge, palms down both sides of the drive
    for (const [i, [a, b]] of SAILS.entries()) { const l = lengthOf([a, b]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v: P = [-u[1], u[0]], n = 5, d = (l + 6.4) / n; for (let k = 0; k < n; k++) { const t = -3.2 + d * (k + 0.5), m: P = [a[0] + u[0] * t, a[1] + u[1] * t], z = heightAt(...m), p = ccw([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]): P => [m[0] + u[0] * e * (d / 2 - 0.05) + v[0] * f * 2.75, m[1] + u[1] * e * (d / 2 - 0.05) + v[1] * f * 2.75])); prism(p, z + 2.5, z + 2.7, { roof: Roof.TENT, slope: 0.62, wc: 0xe9e2d4, rc: 0xf6f0e4, airy: true }); for (const q of p) rod(q, z - 0.2, q, z + 2.6, 0.12, 0xe9e6de); for (const e of [-1.5, 1.5]) if (hash(i * 9 + k, e, 1910) < 0.75) car(m[0] + u[0] * e, m[1] + u[1] * e, v, 8100 + i * 20 + k * 2 + (e > 0 ? 1 : 0)); } }
    for (const q of BLOCKS) { const g = heightAt(...q); box(...q, [0.95, -0.31], 3.4, 2.3, g - 0.3, g + 1.35, plain(0x3f7a30, 0x67a83e)); } for (const [i, q] of CARS.entries()) car(...q, i < 2 ? [1, 0.05] : i === 4 ? [0.45, 0.89] : i < 4 ? [0.94, -0.3 * (i === 3 ? -1 : 1)] : [0.95, -0.3], 8150 + i, i === 2 ? 0x9a2f3c : i % 3 === 0 ? 0xf4f4f0 : undefined);
    for (const l of [[[-3069, -2198], [-3038, -2185], [-3004, -2176.5], [-2962, -2162]], [[-3080, -2189], [-3064, -2193.5], [-3040, -2184.5]]] as P[][]) walk(l, 4.2, 1, (x, y, _dx, _dy, at) => { const q: P = [x + (hash(Math.round(at), 1911) - 0.5) * 1.2, y + (hash(Math.round(at), 1912) - 0.5) * 1.2]; if (![C.PAVE, C.ASPHALT, C.SIDEWALK].includes(classAt(...q) as 6)) palm(q, 9 + hash(Math.round(at), 1913) * 4, 8200 + Math.round(at)); }); for (const [i, q] of LT.line(735, 990, 800, 905, 780, 1140, 850, 1125, 920, 1140, 965, 1130, 690, 830, 640, 850).entries()) palm(q, 7 + hash(i, 1914) * 3, 8260 + i);
    for (const [i, q] of RS.line(400, 790, 415, 820, 385, 860, 372, 905, 350, 890).entries()) palm(q, 5 + hash(i, 1915) * 2.5, 8280 + i, 2); for (let k = 0; k < 70; k++) { const p = LT.at(430 + hash(k, 1916) * 560, 980 + hash(k, 1917) * 320); if (classAt(...p) === C.LAWN && clear(...p, 0.7)) bush(...p, 0.5 + hash(k, 1918) * 0.7, 8300 + k); }
    walk(LT.line(262, 490, 330, 640, 390, 830, 440, 1000, 470, 1080), 1.5, 0, (x, y, _dx, _dy, at) => { if (clear(x, y, 0.8)) add({ k: "tree", x, y, b: heightAt(x, y), r: 1.3 + hash(Math.round(at), 1919) * 0.5, h: 2.8, kind: "bush", seed: 8400 + Math.round(at) }); }); for (const q of LT.line(300, 560, 640, 860, 860, 870, 1000, 700, 900, 300, 1130, 1130, 700, 1330)) light(q, 5);
    for (const [i, q] of RS.line(660, 1140, 690, 1125, 480, 1080, 300, 900).entries()) person(...q, 76300 + i); for (const [i, q] of LT.line(1010, 135, 1032, 152, 1048, 140, 1020, 168, 1055, 170).entries()) table(q, 0x6f6a64, i, 0x4a4d50);
  }
  { // ---- the municipality's yard: long sheds under grey sheet, the office, the tea garden's tiled house
    const metal = { roof: Roof.METAL }; for (const [p, h, c] of [[SH.plot(385, 400, 435, 375, 500, 490, 452, 512), 3.4, 0xb3b6b8], [SH.plot(560, 310, 622, 285, 665, 415, 598, 430), 3.6, 0xb9bdc0], [SH.plot(535, 490, 630, 440, 750, 640, 700, 668), 4.4, 0xbfc2c3], [SH.plot(925, 345, 992, 330, 1002, 500, 945, 525), 3.8, 0x9aa89f], [SH.plot(1055, 315, 1130, 303, 1138, 350, 1070, 430), 3.2, 0xb7b0a4], [SH.plot(1130, 303, 1176, 305, 1180, 355, 1138, 350), 3.2, 0xe3ddd0]] as [P[], number, number][]) block(p, h, 0xe0d8c8, c, metal);
    canopy(SH.plot(1000, 300, 1040, 305, 1055, 440, 1015, 440), 3, 0xcfc4b0, metal); block(SH.plot(812, 485, 880, 442, 930, 520, 845, 570), 4.4, 0xe9dcc6, 0x8d7468, { roof: Roof.HIP, slope: 0.34 }); block(SH.plot(838, 618, 915, 540, 950, 590, 872, 660), 3.4, 0xf0e6d4, 0xe9e2d2); block(SH.plot(1215, 575, 1282, 553, 1300, 690, 1262, 728, 1240, 690), 3.8, 0xf0e2ca, 0xb8623f, { roof: Roof.HIP, slope: 0.36 }); { const [x, y] = SH.at(1236, 752); board(x, y, heightAt(x, y) + 2.6, "KIR KAHVESI", 1, 0xf6efe0, 0x8a4a34); }
    for (const [i, [x, y]] of [[1130, 385], [1155, 378], [1160, 578], [955, 230], [908, 400]].entries()) car(...SH.at(x, y), i > 2 ? [0.9, -0.42] : [0.75, 0.66], 8450 + i, [0xc8502e, 0x5f6b58, 0xf4f4f0, 0xf4f4f0, 0xf4f4f0][i]); for (const [i, q] of SH.line(1190, 640, 1165, 660, 1190, 690, 1310, 610, 1325, 650).entries()) if (clear(...q, 1)) { table(q, 0xc8372d, i); person(q[0] + 1.3, q[1], 76350 + i); } rail(SH.line(440, 355, 505, 335, 560, 300), 0x8d979c, 0.05);
    for (let k = 0; k < 9; k++) { const q: P = [-3041 + hash(k, 1920) * 13, -1996 + hash(k, 1921) * 9]; if (on(q) && clear(...q, 1.2)) boulder(...q, 1.4 + hash(k, 1922) * 1.3, 8470 + k, [0xb9ab96, 0xa89a84, 0xc9bba4]); }
  }
  { // ---- The Pond: a stone-coloured house whose roof is a terrace, a brown pavilion on it, a long white awning by the water
    const g = block(CAFE, 4, 0xe6d8bf, 0xe0cdb0, { wall: Wall.RIBBON, floor: 4, roof: Roof.PLAIN }) + 4, shade = ([x, y]: P, c = 0xfaf8f2) => { rod([x, y], g, [x, y], g + 2.4, 0.07, 0xd9d3c6); turn(x, y, [[g + 2.1, 1.3], [g + 2.25, 1.24], [g + 2.8, 0.08]], c); };
    for (const [a, b] of CAFE.map((a, i): [P, P] => [a, CAFE[(i + 1) % CAFE.length]])) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; box(...m, u, l + 0.6, 1.1, g - 0.5, g - 0.1, plain(0x8d5a42, 0x9a6248, { airy: true })); box(...m, u, l, 0.2, g - 0.1, g + 0.95, plain(0xe6d8bf, 0xf0e4cd)); }
    prism(PO.plot(715, 345, 805, 362, 796, 418, 745, 440, 697, 424), g + 2.7, g + 3, { roof: Roof.HIP, slope: 0.34, wc: 0xd9c4a0, rc: 0x9a5c42, airy: true }); prism(PO.plot(735, 362, 785, 372, 778, 402, 730, 398), g, g + 2.7, { wall: Wall.GLASS, wc: 0xc9a882, floor: 2.8 }); prism(PO.plot(805, 352, 900, 376, 892, 402, 803, 384), g + 2.5, g + 2.7, plain(0xa8432f, 0xb5492f, { airy: true })); for (const q of PO.line(715, 345, 805, 362, 796, 418, 745, 440, 697, 424, 900, 376, 890, 402)) rod(q, g, q, g + 2.8, 0.14, 0xb08a62);
    for (const [i, q] of PO.line(715, 488, 737, 512, 752, 482, 766, 506, 747, 534, 722, 528, 776, 530, 850, 412, 863, 438, 884, 428, 842, 464, 872, 466, 848, 482).entries()) { shade(q); box(q[0] + 0.5, q[1] - 0.9, [0.9, 0.4], 1.2, 0.9, g, g + 0.75, plain(0x8a6a4c, 0xc9a27a)); if (i % 2) turn(q[0] - 0.9, q[1] - 0.7, [[g, 0.24], [g + 1.1, 0.26], [g + 1.3, 0.2], [g + 1.6, 0.05]], pick([0xc8372d, 0x2f6fae, 0xf0c33c, 0x3a3f49], hash(i, 1930))); }
    prism(PO.plot(885, 398, 930, 420, 905, 505, 880, 495), heightAt(...PO.at(905, 450)) - 1, g - 1.2, { wall: Wall.PLAIN, wc: 0xd9c4a0, rc: 0x9a6248, roof: Roof.METAL }); canopy(PO.plot(866, 616, 1018, 541, 1036, 575, 890, 650), 3, 0xf4f1ea, { roof: Roof.METAL }, 0xb08a62); canopy(PO.plot(1022, 542, 1042, 534, 1056, 562, 1036, 573), 2.8, 0xf0d23c); for (const [i, q] of PO.line(895, 625, 925, 610, 955, 595, 985, 580, 1010, 566).entries()) table(q, 0xf4f1ea, 0.45 + i);
    for (const [i, [x, y]] of [[480, 398], [540, 432], [618, 560], [680, 595], [705, 606], [735, 616], [760, 626], [790, 634], [425, 350]].entries()) { const q = PO.at(x, y); if (classAt(...q) !== C.POND) car(...q, i < 2 ? [0.85, -0.52] : i === 8 ? [0.2, 0.98] : [0.4, 0.92], 8500 + i, [0xb0302f, 0x3a3f49, 0xc8502e, 0xf4f4f0, 0xf4f4f0, 0xb0302f, 0xf0d23c, 0x5b2f36, 0xb0302f][i]); } for (let k = 0; k < 6; k++) car(...PO.at(-218 + k * 9, 235 + k * 42), [0.94, 0.34], 8520 + k, k % 2 ? undefined : 0xf4f4f0);
    for (const [i, q] of PO.line(800, 590, 830, 585, 850, 600, 760, 580).entries()) palm(q, 5 + (i % 2) * 1.6, 8540 + i, 2.1); for (const l of [ROAD, PO.line(1050, 520, 1200, 490, 1330, 510, 1540, 590)]) walk(l, 20, 6, (x, y, dx, dy) => light([x - dy * 3, y + dx * 3], 4.4)); for (const [i, q] of PO.line(640, 540, 1100, 512, 1250, 495, 200, 400, 610, 60).entries()) person(...q, 76400 + i);
    // reeds in the shallows, and the geese everyone comes to feed
    for (const [i, p] of REEDS.entries()) { const [x0, x1, y0, y1] = [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))]; for (let y = y0; y < y1; y += 0.8) for (let x = x0; x < x1; x += 0.8) { const k = Math.round(x * 10) * 131 + Math.round(y * 10) + i, q: P = [x + hash(k, 1931) * 0.8, y + hash(k, 1932) * 0.8]; if (hash(k, 1933) > 0.72 || !inside(p, ...q) || !on(q)) continue; const z = heightAt(...q), a = hash(k, 1934) * 6.283; add({ k: "limb", from: [...q, z], to: [q[0] + Math.cos(a) * 0.4, q[1] + Math.sin(a) * 0.4, z + 1.5 + hash(k, 1935) * 1.2], r0: 0.17, r1: 0.07, c: pick([0xb9a07a, 0xa38a66, 0xc9b68e, 0x8f9a56], hash(k, 1936)), airy: true, dark: true }); } }
    for (const [cx, cy, n, r] of [[1072, 200, 12, 40], [375, 650, 9, 45], [1175, 700, 14, 62]]) for (let k = 0; k < n; k++) { const a = hash(k, cx, 1937) * 6.283, d = (cx === 1175 ? 0.8 + hash(k, cx, 1938) * 0.2 : Math.sqrt(hash(k, cx, 1938))) * r, q = PO.at(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7), t = hash(k, cx, 1939) * 6.283, u: P = [Math.cos(t), Math.sin(t)]; if (classAt(...q) !== C.POND || !on(q)) continue; const z = heightAt(...q), c = hash(k, cx, 1940) < 0.75 ? 0xfbfaf6 : 0x9a8468; add({ k: "limb", from: [q[0] - u[0] * 0.45, q[1] - u[1] * 0.45, z + 0.25], to: [q[0] + u[0] * 0.4, q[1] + u[1] * 0.4, z + 0.3], r0: 0.22, r1: 0.34, c, airy: true }); add({ k: "limb", from: [q[0] + u[0] * 0.45, q[1] + u[1] * 0.45, z + 0.3], to: [q[0] + u[0] * 0.7, q[1] + u[1] * 0.7, z + 1], r0: 0.13, r1: 0.13, c, airy: true }); }
  }
  { // ---- the municipal nursery school under its wide red-brown roof, swings on its lawn
    const p: P[] = ccw([[-3098, -1840], [-3080, -1828], [-3067, -1845], [-3080, -1853]]); block(p, 4, 0xf0e2ca, 0x96584a, { roof: Roof.METAL }); for (const [i, [x, y]] of ([[-3112, -1858], [-3108, -1862], [-3114, -1864]] as P[]).entries()) if (clear(x, y, 1.4)) { const z = heightAt(x, y); for (const e of [-1.2, 1.2]) rod([x + e, y], z, [x + e, y], z + 2.4, 0.12, [0xc8372d, 0x2f8fc0, 0xf0c33c][i]); rod([x - 1.2, y], z + 2.4, [x + 1.2, y], z + 2.4, 0.12, [0xc8372d, 0x2f8fc0, 0xf0c33c][i]); box(x, y - 0.3, [1, 0], 0.9, 0.4, z + 0.6, z + 0.75, plain(0x3a3f49)); }
    for (let k = 0; k < 6; k++) { const q: P = [-3166 + hash(k, 1941) * 26, -1872 + hash(k, 1942) * 50]; if (classAt(...q) === C.LAWN && clear(...q, 0.5)) person(...q, 76450 + k); }
  }

  // ---- every tree
  for (const [i, [x, y, was]] of TREES.entries()) {
    if (!inKit(x, y) || others(x, y) || !yedimehmet(x, y) || NOT.has(classAt(x, y)) || yediDrive(x, y)) continue;
    const z = hash(i, 1943), cliff = x > -2945, pines = x < -3000 && y < -2030 && y > -2130; let r = was, kind: "leaf" | "pine" | "citrus" = z < (pines ? 0.45 : 0.12) ? "pine" : z < 0.24 ? "citrus" : "leaf";
    if (inside(GARDEN, x, y)) r = Math.min(r, 2.2); if (cliff) r *= 0.86; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => OPEN.has(classAt(x + a * r * 0.85, y + b * r * 0.85)))) r = Math.min(r, 1.9); while (r > 0.8 && !clear(x, y, r * 0.55)) r *= 0.8; if (r <= 0.8) continue;
    if (kind === "pine" && r < 1.4) kind = "leaf"; add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * (kind === "pine" ? 2.4 : cliff ? 1.3 : 1.8) + (r > 2 && !cliff ? 1.8 : 0.6), kind, seed: i + 20000 });
  }
}
