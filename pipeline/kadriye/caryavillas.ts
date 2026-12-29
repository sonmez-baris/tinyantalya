// Regnum Carya's water park (all but its west end, which lies in the hotel's zone), its sports ground, the big villa north-west of the park and
// the lagoon villas of Regnum The Crown round their winding canal, with the clubhouse, the timber lodges and the rock grotto in the middle.
// Measured from the satellite picture of 2026 (8 px/m); shapes, colours and heights from photographs of the water park, the lagoon villas and
// the pitches (data/sections/_ref/kadriye/web/regnum*, crown, caryavillas*).
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { centroid, hash, inside, thick, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { curve, type Ground, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { type P3, parkKit, STONE } from "./kit.ts";
import { ZONES } from "./zones.ts";

// Pictures the coordinates are read from: plan(left, top, pixels per metre) turns them into local metres.
const V1 = plan(24805, 11510, 18.75), V2 = plan(24870, 11550, 18.75), V3 = plan(24940, 11575, 18.75), V4 = plan(25000, 11590, 18.75), V5 = plan(24805, 11440, 18.75), V6 = plan(24870, 11420, 18.75), W7 = plan(24815, 11385, 20), V10 = plan(25030, 11560, 18.75);
const VB = plan(24890, 11545, 21), VE = plan(24980, 11450, 20), VF = plan(24990, 11510, 20), VR = plan(24915, 11418, 19.6), L1 = plan(24800, 11520, 9.8), L2 = plan(24900, 11590, 8.25), CLUB = plan(24880, 11490, 18.75);
const WS = plan(24780, 11610, 14), WK = plan(24765, 11535, 20), MAIN = plan(24800, 11590, 15), WAVE = plan(24880, 11635, 15), NW = plan(24740, 11690, 11.54);
const UPPER = plan(25020, 11745, 15), YARD = plan(24940, 11710, 16.67), NORTH = plan(24860, 11690, 15), EAST = plan(25100, 11730, 15), GATE = plan(25050, 11640, 15);

/** Where the foot of something stands whose top, `h` metres up, the satellite saw here: its roof leans up the picture and a little to the left. */
const feet = (p: P[], h: number): P[] => p.map(([x, y]): P => [x + 0.12 * h, y - 0.65 * h]);
const at3 = (x: number, y: number, h: number): P3 => [x + 0.12 * h, y - 0.65 * h, h];

// ---- the lagoon villas -------------------------------------------------------------------------------------------------
/** A villa as its roof is seen: back left, back right, front right, front left, the front being towards the water. `td`: how deep its terrace is,
 * `finger`: how far the planted wall runs on into the lagoon; `dark`: the rooflights and solar panels at its back. */
interface Villa { q: P[]; td: number; finger: number; dark: boolean }
const villas = (line: (...q: number[]) => P[], td: number, finger: number, dark: boolean, ...q: number[][]): Villa[] => q.map(c => ({ q: line(...c), td, finger, dark }));
const VILLAS: Villa[] = [
  ...villas(V1.line, 5.6, 2.6, false, [575, 305, 835, 230, 915, 455, 650, 540], [830, 165, 1085, 95, 1165, 325, 920, 420], [1080, 40, 1345, -25, 1410, 195, 1160, 260]),
  ...villas(V2.line, 5.6, 2.6, false, [105, 655, 375, 585, 460, 830, 190, 910]),
  ...villas(V1.line, 5, 3.4, false, [175, 885, 60, 640, 310, 560, 405, 820], [270, 1150, 190, 905, 440, 825, 540, 1075]),
  ...villas(V5.line, 5, 3.4, false, [545, 345, 455, 95, 690, 35, 780, 275], [625, 765, 545, 520, 820, 440, 900, 700], [665, 1045, 590, 790, 860, 715, 945, 980], [700, 1330, 625, 1075, 875, 995, 960, 1240]),
  ...villas(W7.line, 4, 2, false, [750, 500, 690, 310, 890, 245, 1005, 490]),
  ...villas(VB.line, 5, 3.4, true, [155, 590, 290, 522, 485, 862, 340, 930], [262, 455, 398, 385, 598, 745, 455, 810], [398, 378, 532, 308, 715, 660, 580, 730], [535, 305, 692, 270, 880, 620, 742, 690], [695, 268, 848, 235, 1040, 595, 900, 665], [850, 235, 1008, 205, 1195, 575, 1055, 640], [1050, 245, 1195, 190, 1370, 525, 1225, 600]),
  ...villas(V3.line, 5, 3.4, true, [335, 765, 440, 705, 610, 990, 500, 1065], [430, 655, 545, 590, 715, 880, 600, 955], [525, 545, 640, 485, 815, 780, 710, 860], [620, 430, 750, 385, 915, 665, 815, 765], [900, 320, 1015, 252, 1185, 550, 1060, 620], [1028, 255, 1155, 202, 1325, 510, 1205, 590], [1158, 205, 1300, 170, 1470, 475, 1345, 540]),
  ...villas(V4.line, 5, 3.4, true, [180, 460, 340, 440, 500, 730, 345, 790]),
  ...villas(V4.line, 8, 5.5, true, [1075, 40, 1140, 170, 840, 255, 775, 135], [1150, 150, 1215, 285, 925, 380, 865, 255], [1250, 300, 1310, 420, 1000, 490, 955, 390], [1340, 420, 1395, 540, 1070, 620, 1040, 510]),
  ...villas(V10.line, 6, 3.5, true, [800, 140, 855, 275, 560, 360, 495, 230], [810, 300, 850, 420, 540, 495, 490, 375], [800, 430, 855, 560, 535, 645, 485, 520], [820, 575, 865, 720, 535, 815, 490, 665]),
  ...villas(VF.line, 6, 3.2, true, [640, 1150, 600, 1270, 280, 1190, 310, 1075], [690, 1025, 650, 1150, 320, 1075, 355, 930], [920, 735, 880, 860, 545, 815, 590, 640], [980, 590, 940, 720, 640, 640, 675, 510], [1025, 470, 985, 590, 670, 510, 710, 375], [1100, 340, 1070, 460, 770, 375, 800, 250], [1135, 190, 1100, 330, 800, 250, 830, 120], [1150, 40, 1135, 185, 830, 110, 860, -10]),
  ...villas(VE.line, 6, 3.2, true, [470, 470, 430, 600, 110, 530, 150, 365], [555, 340, 520, 460, 210, 375, 245, 240], [650, 215, 610, 335, 300, 245, 335, 115], [740, 75, 710, 205, 385, 125, 420, 0]),
  ...villas(VR.line, 5.5, 3.2, true, [190, 240, 60, 200, 140, -100, 290, -70], [325, 320, 190, 290, 300, -60, 415, -25], [450, 400, 318, 360, 420, 15, 545, 50], [575, 490, 440, 445, 550, 95, 672, 135], [705, 525, 585, 490, 690, 138, 810, 175], [830, 625, 718, 590, 810, 238, 930, 272], [985, 625, 868, 580, 955, 222, 1085, 268], [1135, 612, 1020, 575, 1105, 215, 1235, 258], [1320, 625, 1170, 590, 1255, 215, 1415, 262]),
  ...villas(V6.line, 5.5, 3, false, [510, 10, 670, 215, 445, 335, 290, 115], [575, 290, 730, 490, 515, 610, 365, 390], [750, 510, 920, 720, 700, 845, 560, 605]),
  ...villas(V6.line, 4, 0, false, [915, 930, 1195, 790, 1350, 1050, 1065, 1200]),
];
const TURF = 0x55843f, WHITE = 0xf3efe6, TRAV = 0xd2bd9b, TIMBER = 0xa4653a, GLASS = 0x3f5c68, DECK = 0xb4875c, HEDGE = 0x3f6e32, PARASOL = 0x9dbb72;

function villa(s: Stage, v: Villa, k: number) {
  const { box, prism, turn, heightAt, palm, plain: pl } = s, [bl, br, fr, fl] = feet(v.q, 4), u = unit(bl, br), f = unit(bl, fl), w = Math.hypot(br[0] - bl[0], br[1] - bl[1]), d = Math.hypot(fr[0] - br[0], fr[1] - br[1]), g = heightAt(...bl);
  const at = (a: number, b: number): P => [bl[0] + u[0] * a + f[0] * b, bl[1] + u[1] * a + f[1] * b], quad = (a0: number, a1: number, b0: number, b1: number) => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);
  // the house: one storey under a flat roof of artificial turf, a white fascia that shades the glass, piers of travertine between neighbours
  prism(quad(0.3, w - 0.3, 0.1, d - 0.55), g - 0.4, g + 3.4, { roof: Roof.FLAT, wc: WHITE, rc: TURF });
  prism(quad(0.3, w - 0.3, d - 0.65, d + 0.1), g + 3.25, g + 4.15, pl(0xf8f5ec, 0xeee9dd));
  for (const a of [0.25, w - 0.25]) box(...at(a, d / 2), f, d + 0.5, 0.55, g - 0.4, g + 4.45, pl(TRAV, 0xe2d2b4));
  // white units on the roof near the back, rooflights and panels
  box(...at(w * 0.72, 1.6), u, 0.9, 0.8, g + 3.4, g + 4.5, pl(0xe9ebea)); box(...at(w * 0.72 - 1.2, 1.6), u, 0.8, 0.8, g + 3.4, g + 4.4, pl(0xf4f5f3));
  if (v.dark) { box(...at(w * 0.5, d * 0.3), u, w * 0.62, 2.4, g + 3.4, g + 4.25, pl(0x46525c, 0x333d49)); box(...at(w * 0.5, d * 0.3), u, 0.18, 2.5, g + 4.25, g + 4.32, pl(0x9aa4ab)); }
  // the front: panels of red-brown wood and tall glass under grey blinds, seen where it looks our way; lit at night
  if (f[1] < -0.25) {
    const bays = w > 9 ? [0, 1, 1, 0, 1, 1, 0] : [1, 0, 1], step = (w - 1.1) / bays.length;
    for (const [i, glass] of bays.entries()) {
      const c = at(0.55 + step * (i + 0.5), d - 0.49), lit = glass && hash(k, i, 41) < 0.55;
      box(...c, u, step - 0.14, 0.1, g + 0.2, g + 2.55, pl(glass ? GLASS : TIMBER, glass ? GLASS : TIMBER, lit ? { neon: pick([0xffd48a, 0xffcf7a, 0xe8b46a], hash(k, i, 42)) } : {}));
      box(...c, u, step - 0.14, 0.14, g + 2.55, g + 3.25, pl(glass ? 0x8b9093 : TIMBER));
    }
  }
  // the back, on the lane: timber doors between narrow windows
  if (f[1] > 0.25) for (const [i, a] of [0.22, 0.5, 0.78].entries()) { const c = at(w * a, 0.05); if (i === 1) box(...c, u, 1.5, 0.12, g, g + 2.5, pl(0x93572f)); else box(...c, u, 1.1, 0.1, g + 1, g + 2.4, pl(GLASS, GLASS, hash(k, i, 43) < 0.4 ? { neon: 0xffd48a } : {})); }
  // the terrace: a timber deck, a patch of lawn under a square green parasol, two white daybeds, a shallow step pool, a hedge to the neighbour
  const td = v.td, side = k % 2 ? 1 : -1, mid = w / 2;
  prism(quad(0.2, w - 0.2, d - 0.3, d + td), g - 0.4, g + 0.18, pl(0x9a7550, DECK));
  prism(quad(mid + side * w * 0.04, mid + side * (w / 2 - 0.5), d + 0.8, d + td - 1.6), g + 0.18, g + 0.24, pl(0x62963c));
  for (const o of [0.2, 1.35]) { const c = at(mid - side * (w * 0.14 + o), d + td - 1.35); box(...c, f, 1.9, 0.85, g + 0.18, g + 0.62, pl(0xcfc6b4, 0xfaf8f2)); box(c[0] - f[0] * 0.7, c[1] - f[1] * 0.7, f, 0.45, 0.85, g + 0.6, g + 0.92, pl(0xcfc6b4, 0xfaf8f2)); }
  prism(quad(mid - side * 0.1, mid + side * 1.3, d + td - 1.5, d + td - 0.15), g + 0.18, g + 0.25, pl(0xeadfc8, 0x9fe0e6));
  const um = at(mid + side * w * 0.24, d + td - 2.4);
  turn(...um, [[g, 0.08], [g + 2.5, 0.08]], 0xd8d4c8);
  box(...at(mid, d + td - 0.1), u, 0.4, 0.2, g + 0.18, g + 0.42, pl(0x9a7550, DECK, { neon: 0xffc56a }));
  prism(quad(mid + side * w * 0.24 - 1.15, mid + side * w * 0.24 + 1.15, d + td - 3.55, d + td - 1.25), g + 2.35, g + 2.5, { roof: Roof.HIP, slope: 0.4, wc: PARASOL, rc: PARASOL });
  box(...at(0.25, d + (td - 0.6) / 2), f, td - 0.6, 0.55, g, g + 1.15, pl(HEDGE, 0x4f8a3a));
  // the finger of pale stone that runs out into the water, a round planter with a palm at its end
  if (v.finger) {
    box(...at(side < 0 ? 0.35 : w - 0.35, d + td + v.finger / 2 - 0.2), f, v.finger + 0.4, 0.8, g - 0.3, g + 0.42, pl(0xe9dcc4, 0xf2e8d4));
    const e = at(side < 0 ? 0.35 : w - 0.35, d + td + v.finger + 0.7); turn(...e, [[g - 0.3, 1.15], [g + 0.45, 1.15], [g + 0.5, 0.85]], 0xe9dcc4); turn(...e, [[g + 0.4, 0.82], [g + 0.62, 0.3]], 0x6f8a3a);
    if (hash(k, 44) < 0.55) palm(e, 4.2 + hash(k, 45) * 1.6, k * 7, 1.5);
  }
}

// ---- water --------------------------------------------------------------------------------------------------------------
// The canal of the villas: its arms as they are seen, running in under the terraces.
const CANAL: P[][] = [
  // north-west: along the first row's front and down past the west row
  L1.line(275, 392, 345, 388, 372, 430, 398, 474, 432, 470, 520, 438, 640, 390, 760, 328, 880, 268, 928, 250, 942, 300, 902, 332, 830, 346, 760, 350, 700, 380, 658, 420, 600, 456, 530, 486, 470, 510, 455, 545, 462, 600, 500, 660, 545, 718, 566, 780, 556, 830, 526, 870, 500, 894, 468, 896, 440, 852, 415, 770, 380, 680, 345, 610, 312, 540, 292, 470, 268, 420),
  // south-west, between the west row and the planted bank
  L1.line(500, 1035, 560, 1022, 602, 1042, 627, 1080, 636, 1140, 646, 1230, 665, 1300, 692, 1362, 732, 1420, 782, 1500, 792, 1532, 750, 1546, 700, 1520, 668, 1470, 620, 1450, 578, 1330, 545, 1200, 520, 1052),
  // south: before the three villas by the lane
  L1.line(722, 1165, 738, 1132, 772, 1112, 806, 1102, 846, 1172, 882, 1260, 932, 1340, 972, 1420, 978, 1470, 952, 1512, 900, 1500, 858, 1440, 800, 1382, 748, 1300, 718, 1228),
  // north: before the second and third rows
  L2.line(52, 738, 140, 702, 232, 662, 332, 630, 420, 610, 476, 640, 500, 690, 545, 660, 622, 618, 702, 560, 752, 522, 790, 512, 832, 468, 902, 432, 982, 390, 1040, 345, 1095, 368, 1062, 420, 1020, 478, 962, 522, 890, 532, 830, 512, 800, 540, 762, 592, 720, 640, 660, 672, 600, 692, 560, 720, 500, 746, 440, 762, 372, 768, 300, 757, 230, 752, 182, 780, 130, 832, 90, 852, 66, 812),
  // north-east: down before the last row of the north
  L2.line(1045, 148, 1076, 128, 1132, 138, 1200, 196, 1242, 258, 1242, 312, 1152, 322, 1096, 298, 1078, 240, 1048, 188),
  L2.line(1138, 408, 1192, 388, 1242, 398, 1244, 622, 1192, 612, 1150, 562, 1140, 480),
  // east: the long arm before the east rows, under the footbridge and round to the south row
  L2.line(1152, 566, 1100, 574, 1040, 560, 990, 580, 942, 618, 906, 680, 896, 780, 882, 882, 858, 932, 832, 962, 800, 942, 798, 985, 742, 1018, 728, 1085, 700, 1150, 650, 1212, 610, 1280, 580, 1340, 540, 1410, 480, 1440, 420, 1392, 362, 1352, 300, 1340, 262, 1300, 222, 1275, 205, 1310, 215, 1400, 300, 1462, 430, 1482, 540, 1470, 640, 1462, 722, 1482, 752, 1460, 718, 1440, 690, 1402, 720, 1332, 762, 1270, 792, 1180, 822, 1100, 832, 1048, 842, 992, 890, 992, 932, 968, 972, 900, 1010, 800, 1042, 700, 1062, 640, 1100, 640, 1150, 620),
];
/** The pool of palms west of the clubhouse, and the island of round timber daybeds in it. */
const ISLAND_POOL = L1.line(630, 560, 690, 505, 770, 505, 830, 540, 866, 620, 860, 700, 880, 790, 890, 860, 860, 925, 790, 927, 725, 890, 690, 820, 650, 750, 615, 660);
const ISLAND = L1.line(668, 604, 728, 562, 798, 602, 820, 700, 842, 800, 820, 872, 762, 870, 722, 800, 700, 722, 662, 662);
/** The sandy beach pool north of the grotto, and the small pool between the lodges. */
const BEACHPOOL = L2.line(748, 790, 770, 738, 815, 718, 852, 740, 862, 790, 838, 835, 790, 800);
const LODGEPOOL = L2.line(452, 1140, 470, 1070, 505, 1032, 522, 1050, 508, 1100, 478, 1150);
/** The twin splash pools in the west: the dark blue one with its pink ball, the pale one beside it. */
const BLUEPOOL = curve([[24750.5, 11557], [24754, 11561], [24759, 11560], [24762, 11554], [24763.5, 11548], [24761, 11543.5], [24756, 11544], [24752, 11549]], 4);
const PALEPOOL = curve([[24760.5, 11551], [24764, 11553], [24766, 11558.5], [24771, 11558], [24774, 11553.5], [24771.5, 11549], [24767, 11547], [24765, 11543.5], [24761, 11544]], 4);
// The water park. Pale water of the children's slides, the main pool under the rocks, the wave pool and its deep end, the splash pool under
// the eastern slides, the run-out basin north of the great tower, and the channels between them.
const KIDS = WK.line(470, 190, 560, 140, 690, 220, 640, 330, 590, 440, 540, 520, 420, 560, 350, 540, 340, 500, 390, 420, 450, 330, 440, 260);
const ROUND = MAIN.line(602, 660, 682, 600, 780, 590, 882, 610, 952, 660, 978, 740, 940, 802, 860, 832, 760, 842, 700, 862, 640, 902, 590, 922, 520, 892, 482, 830, 470, 782, 500, 720, 562, 700);
const LOW = MAIN.line(188, 962, 290, 828, 332, 798, 480, 880, 602, 998, 622, 1042, 560, 1082, 500, 1052, 330, 1076);
const CHANNELS = [MAIN.line(300, 750, 500, 700, 520, 900, 360, 920, 270, 820), MAIN.line(958, 580, 1010, 565, 1100, 725, 1055, 765, 990, 690), MAIN.line(40, 690, 230, 690, 245, 790, 75, 770)];
const NEPOOL = WS.line(1000, 118, 1060, 55, 1158, 35, 1205, 195, 1050, 240, 1032, 180);
const RIVER = WS.line(420, 322, 300, 372, 200, 432, 118, 502, 100, 602, 130, 700, 180, 762, 242, 832, 320, 900);
const RIVER_E = WS.line(1010, 250, 1000, 350, 1010, 470, 1020, 560, 990, 640);
const WAVEPOOL: P[] = [[24874, 11612], [24885, 11616], [24894, 11618], [24905, 11616], [24915, 11619], [24923, 11624], [24934, 11630], [24939, 11624], [24943, 11617], [24946, 11612], [24944, 11607], [24938, 11604], [24933, 11598], [24928, 11590], [24922, 11582], [24919, 11575], [24913, 11568], [24907, 11561], [24901, 11563], [24893, 11572], [24884, 11584], [24877, 11596], [24873, 11605]];
const SHORE_LINE: P[] = [[24894, 11619], [24896, 11607], [24899, 11599], [24906, 11590], [24913, 11583], [24919, 11575]];
const DEEP: P[] = [...SHORE_LINE.map(([x, y]): P => [x + 6, y + 3]), [24915, 11571], [24921, 11578], [24926, 11587], [24932, 11597], [24937, 11604], [24943, 11608], [24944, 11613], [24938, 11623], [24933, 11628], [24924, 11622], [24915, 11617], [24903, 11615]];
/** The wave pool's water alone: from the shore line of the beach to the rocks. */
const WAVES: P[] = [...SHORE_LINE, [24913, 11568], ...WAVEPOOL.slice(5, 17).reverse(), [24915, 11619], [24905, 11616]];
const EASTPOOL = WAVE.line(660, 1110, 700, 1020, 780, 955, 840, 965, 900, 1000, 955, 1080, 945, 1140, 800, 1215, 730, 1190);
// The big villa's lap pool and the half-round one beside it.
const LAPPOOL = NW.line(335, 545, 715, 325, 770, 420, 385, 640);
const HALFPOOL: P[] = [[24827.5, 11648], [24832, 11647], [24837, 11650], [24839, 11655], [24836, 11659.5], [24831, 11660], [24830, 11656], [24828, 11653]];
const WATERS = [BLUEPOOL, PALEPOOL, ...CANAL, ISLAND_POOL, BEACHPOOL, LODGEPOOL, KIDS, ROUND, LOW, ...CHANNELS, NEPOOL, WAVEPOOL, EASTPOOL, LAPPOOL, HALFPOOL];

// ---- the ground -----------------------------------------------------------------------------------------------------------
// Lanes of pale stone paving round the villas and through their middle, the road of the golf course north of the park.
const LANES: [P[], number][] = [
  [[[24806, 11488], [24814, 11465], [24820, 11440], [24826, 11415], [24833, 11395], [24840, 11375], [24846, 11360], [24852, 11345]], 6],
  [[[24806, 11490], [24830, 11502], [24860, 11513], [24890, 11522], [24920, 11533], [24950, 11544], [24970, 11557], [24995, 11568], [25020, 11579], [25045, 11588], [25066, 11592]], 7.4],
  [[[25066, 11592], [25077, 11575], [25078, 11555], [25079, 11530], [25072, 11510], [25058, 11492], [25043, 11472], [25030, 11449], [25015, 11425], [25003, 11406], [24991, 11390], [24975, 11381], [24955, 11378], [24940, 11378], [24924, 11386], [24912, 11402], [24903, 11418]], 6],
  [[[24912, 11408], [24914, 11428], [24922, 11443], [24929, 11456], [24928, 11470], [24936, 11480], [24941, 11490]], 5],
  [[[24903, 11418], [24893, 11423], [24884, 11418], [24874, 11424]], 2.4],
];
const ROAD: P[] = [[24796, 11600], [24815, 11610], [24830, 11618], [24860, 11630], [24885, 11639], [24900, 11645], [24918, 11655], [24930, 11665], [24938, 11675], [24946, 11686], [24960, 11690], [24975, 11692], [24990, 11691], [25005, 11687], [25022, 11686], [25034, 11688], [25044, 11694], [25052, 11703], [25059, 11711], [25063, 11718]];
/** The wall between the water park and the villas' lane, and the tall green screen between it and the courts. */
const PARKWALL: P[] = [[24808, 11507], [24832, 11516], [24858, 11525], [24876, 11532], [24900, 11541], [24920, 11548], [24940, 11553], [24960, 11561], [24970, 11566]];
const SCREEN: P[] = [[24970, 11566], [24978, 11582], [24968, 11598], [24955, 11619], [24940, 11642]];
const PARKPAVE: P[] = [[24805, 11500], [24748, 11541], [24747, 11565], [24760, 11590], [24792, 11602], [24840, 11606], [24862, 11608], [24880, 11620], [24905, 11624], [24925, 11631], [24940, 11640], [24955, 11617], [24968, 11597], [24976, 11582], [24968, 11566], [24940, 11553], [24900, 11541], [24858, 11525], [24815, 11508]].map((p): P => p as P);
const SPORTPAVE: P[] = [[24940, 11642], [24955, 11619], [24978, 11582], [24992, 11574], [25062, 11596], [25100, 11574], [25118, 11592], [25070, 11704], [25050, 11694], [25020, 11690], [24975, 11690], [24950, 11684]];
const PITCH = { at: [25123, 11664] as P, u: [0.37, -0.93] as P };

// ---- courts, walls, lamps -------------------------------------------------------------------------------------------------
const U: P = [0.36, -0.933];
const court = (at: P, kind: "tennis" | "padel" | "basket" | "football", o: Partial<NonNullable<Resort["courts"]>[number]> = {}) => ({ kind, at, u: U, ...o });
const COURTS: NonNullable<Resort["courts"]> = [
  // two of clay
  court([24971.4, 11628], "tennis", { l: 33, w: 16.5, round: C.CLAY, inner: C.CLAY }), court([24987.4, 11633.5], "tennis", { l: 33, w: 16.5, round: C.CLAY, inner: C.CLAY }),
  // four blue ones on green, along the villas' lane
  ...[[24986.3, 11590], [25001.8, 11596], [25018.2, 11602.3], [25034.3, 11608.4]].map(([x, y]) => court([x, y], "tennis", { l: 33, w: 17, round: C.HARD, inner: C.COBALT, fence: 3 })),
  // four padel courts in glass, and two small ones by the white building
  ...[[25005.6, 11634.5], [25017.4, 11638.6], [25029, 11642.8], [25039, 11647]].map(([x, y]) => court([x, y], "padel", { u: [0.34, -0.94], l: 20.5, w: 11 })),
  court([25000.3, 11651.3], "padel", { u: [0.36, -0.93], l: 9.5, w: 6.4 }), court([25008, 11653.8], "padel", { u: [0.36, -0.93], l: 9.5, w: 6.4 }),
  // the five-a-side pitch, the basketball court and the small court behind it
  court([25073.5, 11631], "football", { u: [0.36, -0.933], l: 45, w: 27, fence: 4 }),
  court([25059.8, 11663], "basket", { u: [0.94, 0.33], l: 31, w: 18, round: C.HARD, inner: C.COBALT }),
  court([25056, 11679.5], "basket", { u: [0.94, 0.33], l: 24, w: 12, round: C.COBALT, inner: C.COBALT }),
  // the full-size pitch
  court(PITCH.at, "football", { u: PITCH.u, l: 109, w: 72, round: C.PITCH, inner: C.PITCH, fence: 0 }),
];

function ground(g: Ground) {
  // planted ground everywhere, then what is paved
  g.paint(ZONES.caryavillas, C.LAWN);
  g.paint(PARKPAVE, C.KORDON); g.paint(SPORTPAVE, C.KORDON);
  g.paint([[25067, 11703], [25132, 11728], [25180, 11635], [25113, 11591]], C.PITCH);
  // lawns and beds inside the water park
  for (const p of [[[24792, 11596], [24835, 11603], [24842, 11597], [24818, 11590], [24798, 11591]], [[24868, 11590], [24878, 11578], [24886, 11588], [24875, 11604], [24866, 11606]], [[24886, 11566], [24898, 11557], [24904, 11560], [24893, 11571]], [[24946, 11568], [24962, 11572], [24976, 11580], [24968, 11595], [24960, 11580], [24948, 11574]], [[24855, 11574], [24866, 11570], [24868, 11582], [24858, 11590]], [[24793, 11572], [24799, 11578], [24796, 11586], [24791, 11580]]] as P[][]) g.paint(p, C.LAWN);
  // the white wave beach
  g.paint(ccw(WAVEPOOL), C.RIM);
  for (const [l, w] of LANES) g.way(l, w, C.KORDON);
  // paths between the villas: round the island pool, to the lodges, to the grotto
  for (const l of [[[24868, 11419], [24880, 11429], [24886, 11445], [24890, 11480], [24899, 11486]], [[24929, 11457], [24942, 11462], [24950, 11470], [24956, 11483], [24963, 11489]], [[24928, 11450], [24938, 11440], [24948, 11428]], [[24963, 11489], [24978, 11488], [24988, 11470]]] as P[][]) g.way(l, 2.4, C.KORDON);
  // the pale sandy square shaped like a cross, and the rim of the beach pool
  g.paint(L2.plot(250, 862, 300, 830, 318, 850, 352, 838, 392, 880, 372, 902, 338, 892, 330, 920, 356, 935, 340, 968, 300, 955, 292, 915, 262, 905), C.PATH);
  g.ring(curve(BEACHPOOL, 3), 4.4, C.SAND);
  // the entrance court behind the south row
  g.paint([[24913, 11405], [24925, 11404], [24950, 11393], [24968, 11388], [24988, 11388], [24976, 11381], [24955, 11378], [24940, 11378], [24924, 11386]], C.KORDON);
  // the paved courts between the east rows and their lane
  g.paint([[25002, 11420], [25017, 11437], [25028, 11455], [25037, 11470], [25046, 11487], [25052, 11500], [25060, 11497], [25044, 11470], [25030, 11447], [25015, 11423], [25004, 11408]], C.KORDON);
  // planters and bays along the lanes behind the villas
  for (const [x, y] of [[24818, 11425], [24821, 11407], [24825, 11388], [24812, 11458], [24928, 11385], [24935, 11382], [24944, 11381], [25019, 11437], [25015, 11430], [25024, 11448], [25036, 11470], [25046, 11489], [25052, 11500], [25067, 11522], [25068, 11536], [25068, 11548], [24937, 11392], [24944.6, 11389], [24952, 11387], [24959.4, 11385], [24967, 11384]]) g.paint(ccw([[x - 1.4, y - 2.2], [x + 1.4, y - 1.6], [x + 1.2, y + 2], [x - 1.4, y + 1.6]]), C.LAWN);
  // the lazy river: a band of water under the slides and round their tower
  for (const l of [RIVER, RIVER_E]) { g.way(l, 5.2, C.RIM); g.way(l, 3.6, C.WATER); }
  // the roads: the golf course's along the north, the yard by the pitch
  g.way(ROAD, 7.6, C.ASPHALT);
  g.paint([[24806, 11604], [24860, 11626], [24898, 11628], [24898, 11642], [24858, 11636], [24815, 11618]], C.ASPHALT);
  g.paint(UPPER.plot(230, 860, 540, 560, 440, 250, 560, 230, 720, 430, 1310, 250, 1330, 330, 700, 590, 680, 600, 740, 800, 620, 830, 270, 960), C.KORDON);
  g.way([[25072, 11692], [25093, 11645], [25104, 11604], [25108, 11590]], 6.4, C.KORDON);
  // the villa's garden: travertine round the pool, the sand court, the yard under the trees
  g.paint(NW.plot(300, 540, 720, 300, 800, 420, 420, 660), C.KORDON);
  g.paint(NW.plot(1190, 390, 1500, 430, 1475, 545, 1280, 622, 1150, 500), C.SAND);
  g.paint(NW.plot(200, 440, 320, 420, 330, 520, 230, 560), C.KORDON);
  g.paint(NW.plot(840, 270, 950, 275, 955, 340, 860, 345), C.KORDON);
}

// ---- what the middle of the villas holds --------------------------------------------------------------------------------
const circle = ([x, y]: P, rx: number, ry = rx, n = 20, turnBy = 0): P[] => Array.from({ length: n }, (_, i): P => { const a = (i / n) * 6.2832, c = Math.cos(turnBy), d = Math.sin(turnBy), px = Math.cos(a) * rx, py = Math.sin(a) * ry; return [x + px * c - py * d, y + px * d + py * c]; });

/** A long house under a two-sided roof: corners a, b along one eave, c, d along the other. */
function gable(s: Stage, [a, b, c, d]: P[], eave: number, ridge: number, wall: number, roof: number) {
  const k = parkKit(s), { box, prism, heightAt, plain: pl } = s, g = heightAt(...a), m1: P = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], m2: P = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
  prism(ccw([a, b, c, d]), g - 0.4, g + eave, pl(wall, 0x6e5a48));
  for (const [p, q] of [[a, d], [b, c]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = unit(p, q); for (let i = 0; i < 4; i++) box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, u, l * (1 - (i + 0.5) / 4), 0.4, g + eave + ((ridge - eave) * i) / 4, g + eave + ((ridge - eave) * (i + 1)) / 4, pl(0xe4d6bc)); }
  const out = (p: P, q: P): P => [p[0] + (p[0] - q[0]) * 0.1, p[1] + (p[1] - q[1]) * 0.1], a2 = out(a, d), b2 = out(b, c), c2 = out(c, b), d2 = out(d, a);
  k.sail([[...a2, g + eave - 0.2], [...b2, g + eave - 0.2], [...m2, g + ridge], [...m1, g + ridge]], roof);
  k.sail([[...m1, g + ridge], [...m2, g + ridge], [...c2, g + eave - 0.2], [...d2, g + eave - 0.2]], roof);
  k.bar([...m1, g + ridge], [...m2, g + ridge], 0.18, 0x5c4a3c);
}

/** An oval house under thick thatch, as the bars of the water park are. */
function thatch(s: Stage, c: P, rx: number, ry: number, a: number, h = 2.8, colour = 0xa88c64) {
  const { prism, heightAt, plain: pl } = s, g = heightAt(...c);
  prism(circle(c, rx * 0.8, ry * 0.8, 16, a), g - 0.4, g + h, pl(0xefe7d6, 0xcbb794));
  prism(circle(c, rx, ry, 18, a), g + h - 0.2, g + h + 0.2, { roof: Roof.HIP, slope: 2.4 / Math.min(rx, ry), wc: 0x8a7254, rc: colour });
}

function clubhouse(s: Stage) {
  const k = parkKit(s), { prism, turn, add, box, heightAt, plain: pl, plant } = s, c: P = [24906, 11457], g = heightAt(...c);
  const p = (r: number, a: number): P => [c[0] + Math.cos((a * Math.PI) / 180) * r, c[1] + Math.sin((a * Math.PI) / 180) * r];
  // the great thatched roof that bends round the north and the west, glass arches under its eave
  for (let a = 72; a < 236; a += 8.2) {
    const a1 = a + 8.2, mid = (a + a1) / 2;
    prism(ccw([p(10, a), p(15.6, a), p(15.6, a1), p(10, a1)]), g - 0.4, g + 4.6, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xf1ebdd, rc: 0x9a8262 });
    k.sail([[...p(10, a), g + 8], [...p(18.2, a), g + 4.4], [...p(18.2, a1), g + 4.4], [...p(10, a1), g + 8]], 0x9c8466);
    const w = p(15.7, mid); box(...w, unit(p(15.7, a), p(15.7, a1)), 1.7, 0.16, g + 0.2, g + 3.4, pl(0x40545e, 0x40545e, { neon: 0xffcf7a }));
    k.bar([...p(16.4, a), g], [...p(16.4, a), g + 4.4], 0.22, 0xf1ebdd);
  }
  for (const a of [72, 236]) k.sail([[...p(10, a), g + 8], [...p(18.2, a), g + 4.4], [...p(10, a + (a > 100 ? 9 : -9)), g + 6.6]], 0x8c7458);
  // the drum with its green roof and the dome of glass on it
  prism(circle(c, 10.2, 10.2, 24), g - 0.4, g + 7.6, { roof: Roof.FLAT, wc: WHITE, rc: 0x6c944c });
  prism(circle(c, 7, 7, 24), g + 7.6, g + 8.1, pl(0xd9cfbc, 0xd9cfbc));
  add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 8.1, 5.3], [g + 9.0, 5.1], [g + 10.2, 4], [g + 11.1, 2.2], [g + 11.5, 0.5], [g + 12.1, 0.12]], tex: Tex.PLAIN, c: 0x566c80, gores: [0x566c80, 0x6d869c, 0x566c80, 0x8aa2b6], seed: 7, neon: 0x35607c });
  // the white houses of the clubhouse: flat roofs, turf on two of them, machines on the middle one
  const block = (q: number[], h: number, roof: number) => { const f = feet(CLUB.plot(...q), h); prism(f, g - 0.4, g + h, { roof: Roof.FLAT, wc: WHITE, rc: roof }); return f; };
  block([722, 320, 800, 240, 975, 305, 940, 430, 830, 465], 8, 0xddd5c4);
  block([750, 345, 815, 290, 920, 330, 890, 400, 815, 420], 8.3, TURF);
  const m = block([500, 640, 690, 470, 852, 580, 840, 700, 640, 870, 520, 760], 6.8, 0xc9c0ae);
  plant(m, g + 6.8, 14, 61);
  const n = block([315, 850, 470, 740, 565, 945, 420, 1045], 6, TURF); plant(n, g + 6, 5, 62);
  for (const f of [n, m, block([780, 260, 815, 250, 830, 300, 795, 310], 8.6, 0xddd5c4)]) for (let i = 0; i < f.length; i++) { const a = f[i], b = f[(i + 1) % f.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u[0] < 0.3) continue; for (let t = 1.6; t < l - 1; t += 2.6) for (const z of [0.7, 3.6]) box(a[0] + u[0] * t + u[1] * 0.06, a[1] + u[1] * t - u[0] * 0.06, u, 1.3, 0.1, g + z, g + z + 1.6, pl(GLASS, GLASS, hash(i, Math.round(t * 7 + z), 63) < 0.55 ? { neon: 0xffd48a } : {})); }
  for (const [a, b] of [[[24916, 11450], [24921, 11458]], [[24899, 11432], [24907, 11437]]] as [P, P][]) { const u = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.14, g + 0.2, g + 2.8, pl(GLASS, GLASS, { neon: 0xffd48a })); }
  // straw sun roofs at its doors
  for (const [x, y] of [[24929, 11451], [24924, 11440], [24899, 11472]] as P[]) { turn(x, y, [[g, 0.14], [g + 3.2, 0.14]], 0x7a5a3c); turn(x, y, [[g + 2.9, 3.2], [g + 3.2, 3], [g + 4.3, 0.2]], 0xa88c64); }
}

/** West of the clubhouse: a ring of water round an island of round timber daybeds under tall palms. */
function island(s: Stage) {
  const { prism, turn, palm, heightAt, rod, plain: pl } = s, g = heightAt(24866, 11450);
  prism(curve(ISLAND, 4), g - 0.6, g + 0.32, pl(0xa87a50, 0xc99a68));
  const spots: P[] = [[24871, 11458], [24877, 11461], [24883, 11457], [24874, 11451], [24881, 11449], [24878, 11443], [24885, 11444], [24880, 11436], [24886, 11433], [24877, 11429], [24883, 11425], [24869, 11463]];
  for (const [i, [x, y]] of spots.entries()) {
    const q: P = [x - 1.5, y - 1];
    turn(...q, [[g - 0.4, 1.7], [g + 0.5, 1.7], [g + 0.55, 1.5]], 0xb98a5c);
    turn(...q, [[g + 0.5, 1.05], [g + 0.85, 0.9]], i % 3 ? 0xf4efe2 : 0xc9573f);
    palm([x + 0.8, y + 0.6], 6.5 + hash(i, 71) * 2.6, 700 + i, 1.7);
  }
  for (const [a, b] of [[[24861, 11468], [24868, 11462]], [[24884, 11462], [24893, 11464]]] as [P, P][]) { s.footbridge(a, b, 1.8, 0.35, 0xa57a50, 0x8a6844); rod(a, g, a, g + 1, 0.1, 0x8a6844); }
}

/** The grotto: a round hill of red-brown cast rock between the canal and the sandy pool. */
function grotto(s: Stage) {
  const k = parkKit(s), { prism, heightAt, bush, turn, plain: pl } = s, c: P = [24990.6, 11478.6], g = heightAt(...c), tones = [0xb5846a, 0xa17157, 0xc49679, 0x946a52];
  k.crag(circle(c, 8.6, 8, 18), 4.6, 81, { tones, steep: 2.2 });
  prism(circle(c, 6.4, 6, 14), g + 3.6, g + 5, pl(0xa9785e, 0xb88c72));
  prism(circle([c[0] + 1, c[1] + 0.6], 3.6, 3.4, 9), g + 5, g + 5.7, pl(0xb18066, 0xc0957a));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 5.4 + hash(i, 82) * 3; bush(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0.7, 820 + i, g + Math.max(0.4, 8.6 - r) * 1.3); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 3.6, q: P = [c[0] + Math.cos(a) * 8.4, c[1] + Math.sin(a) * 7.8]; turn(...q, [[g, 1.2], [g + 1.4 + hash(i, 83), 0.8], [g + 2 + hash(i, 83), 0.2]], pick(tones, hash(i, 84))); }
}

function middle(s: Stage) {
  const { box, prism, turn, heightAt, palm, plain: pl, footbridge, plant } = s;
  clubhouse(s); island(s); grotto(s);
  // the two long timber lodges with their brown roofs, the small thatched houses round them
  gable(s, feet([[24957, 11474.4], [24971.8, 11462.6], [24977.8, 11470], [24963.6, 11483.4]], 5), 3.6, 6.2, 0xb07a48, 0x74594a);
  gable(s, feet([[24960, 11439.8], [24973.9, 11457.4], [24982.4, 11451.6], [24968, 11433.6]], 5), 3.6, 6.2, 0xb07a48, 0x7c604e);
  for (const [x, y, rx, ry, a] of [[24944.5, 11454.5, 7.4, 4.4, 0.3], [24938, 11444, 4.2, 3.8, 0], [24958, 11429.6, 5, 4.2, 0.6], [24964.5, 11483.6, 2.4, 2.4, 0], [24969.4, 11480, 2.4, 2.4, 0], [24951, 11463.5, 3.6, 3, 0.5]]) thatch(s, [x, y], rx, ry, a, 2.6, 0x86694e);
  for (const [a, b] of [[[24958.6, 11470.4], [24973, 11459]], [[24963, 11436.4], [24977, 11453.8]]] as [P, P][]) { const u = unit(a, b), z = heightAt(...a); for (let t = 2; t < 17; t += 3.6) box(a[0] + u[0] * t + u[1] * 0.3, a[1] + u[1] * t - u[0] * 0.3, u, 1.4, 0.16, z + 0.6, z + 2.6, pl(0x5a4030, 0x5a4030, { neon: hash(Math.round(t), 64) < 0.7 ? 0xffc56a : undefined })); }
  // the white house with the little red dome
  const g = heightAt(24946, 11438), h = feet([[24940.6, 11445.6], [24948.4, 11448.4], [24953.6, 11434.6], [24945.6, 11431.6]], 5);
  prism(ccw(h), g - 0.4, g + 4.6, { roof: Roof.FLAT, wc: WHITE, rc: TURF });
  turn(24947.6, 11437.6, [[g + 4.6, 2.5], [g + 5.4, 2.4], [g + 6.4, 1.6], [g + 6.8, 0.2]], 0xb4766a);
  box(24943, 11432, [1, 0.3], 5, 0.14, g + 0.2, g + 2.6, pl(GLASS, GLASS, { neon: 0xffd48a }));
  // the pool between the lodges with its timber surround, a footbridge over the canal by the grotto and one in the north
  footbridge([24986.5, 11467.6], [25004, 11465.6], 3, 0.8, 0x8a6a4c, 0x6e5440);
  footbridge([24961.5, 11494], [24965.5, 11505], 2.4, 0.6);
  // the little house of the maintenance among the trees north-west, its turfed roofs in a cross
  const sv = heightAt(24822, 11488);
  for (const q of [V1.plot(195, 355, 420, 345, 440, 470, 230, 490), V1.plot(305, 285, 385, 270, 420, 350, 330, 370)]) prism(feet(q, 3.4), sv - 0.4, sv + 3.2, { roof: Roof.FLAT, wc: 0xe9dfca, rc: TURF });
  // small white houses and pump boxes along the lanes
  for (const [i, q] of [V5.plot(345, 420, 415, 405, 440, 480, 370, 495), VE.plot(270, 795, 400, 785, 395, 930, 255, 918), VE.plot(345, 705, 405, 712, 398, 775, 338, 768), V2.plot(420, 650, 475, 630, 500, 710, 445, 735), V3.plot(195, 650, 290, 625, 325, 700, 230, 730), V4.plot(335, 320, 430, 285, 480, 370, 390, 400), V10.plot(540, 945, 640, 955, 690, 1020, 600, 1110, 520, 1050)].entries()) {
    const f = feet(q, 3), z = heightAt(...f[0]); prism(f, z - 0.4, z + 3, { roof: Roof.FLAT, wc: WHITE, rc: i < 3 ? 0x8d8a80 : 0xd9d3c4 }); if (i > 2) plant(f, z + 3, 2, 90 + i);
  }
  // palms by the water: round the lodges and the sandy pool, along the banks
  for (const [i, q] of ([[24976, 11492], [24981, 11499], [24986, 11504], [24998, 11503], [24955, 11487], [24933, 11462], [24932, 11480], [24926, 11489], [24952, 11450], [24955, 11445], [24968, 11428], [24977, 11464], [24860, 11418], [24866, 11424], [24870, 11412], [24857, 11476], [24892, 11490], [24906, 11493], [24920, 11492], [24938, 11497], [24970, 11500], [25000, 11515], [25008, 11528], [25022, 11545], [25030, 11553], [24996, 11462], [25003, 11482], [25008, 11500], [24984, 11428], [24864, 11398], [24869, 11386], [24880, 11400], [24898, 11418]] as P[]).entries()) palm(q, 5.6 + hash(i, 91) * 3, 910 + i, 2);
  // the green square parasols and daybeds on the lawn by the sandy pool
  for (const x of [24988, 24992.4]) s.shade([x, 11507], [0, -1], "square", PARASOL, 93);
}

// ---- the water park -------------------------------------------------------------------------------------------------------
/** The points of a slide as they are read off a picture, each with its height, put where they stand. */
const ride = (pl: ReturnType<typeof plan>, p: number[][]): P3[] => p.map(([x, y, h]) => at3(...pl.at(x, y), h));
const POOLDECK = 0xa9784e, RAILING = 0x7a5836, SAGE = 0x86a095, GREENS = [0x2f9a46, 0x6fbf45], AMBER = [0xf4c22c, 0xf0902a];

/** A timber platform on posts with a railing round it, `z` above the ground. */
function platform(s: Stage, p: P[], z: number, rail = true) {
  const { prism, heightAt, rod, plain: pl } = s, q = ccw(p), g = heightAt(...q[0]);
  for (const [i, a] of q.entries()) { const b = q[(i + 1) % q.length]; walk([a, b], 2.6, 0.2, (x, y) => rod([x, y], g - 0.2, [x, y], g + z, 0.13, RAILING)); if (rail) { rod(a, g + z + 1, b, g + z + 1, 0.08, RAILING); walk([a, b], 1.1, 0, (x, y) => rod([x, y], g + z, [x, y], g + z + 1, 0.05, RAILING)); } }
  prism(q, g + z - 0.25, g + z + 0.05, pl(0x86603e, POOLDECK));
}

/** The white sun lattices of the park: little squares of cloth, chequerwise on a timber frame. */
function lattice(s: Stage, [a, b, c, d]: P[], z: number) {
  const { box, heightAt, rod } = s, g = heightAt(...a), n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.25)), m = Math.max(2, Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / 1.25));
  for (const q of [a, b, c, d]) rod(q, g, q, g + z, 0.14, RAILING);
  for (let i = 0; i <= n; i++) rod([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], g + z - 0.1, [d[0] + ((c[0] - d[0]) * i) / n, d[1] + ((c[1] - d[1]) * i) / n], g + z - 0.1, 0.09, RAILING);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if ((i + j) % 2) continue; const t = (i + 0.5) / n, w = (j + 0.5) / m, p: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q: P = [d[0] + (c[0] - d[0]) * t, d[1] + (c[1] - d[1]) * t]; box(p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w, unit(a, b), 1.15, 1.15, g + z, g + z + 0.12, { roof: Roof.PLAIN, wc: 0xf1ece0, rc: 0xf6f2e8, airy: true }); }
}

/** A tower the slides start from: steel legs, timber landings with stairs between them, a domed roof of sage green. */
function tower(s: Stage, c: P, rx: number, ry: number, deck: number, a: number) {
  const { prism, heightAt, rod, box, plain: pl, person } = s, g = heightAt(...c), legs = circle(c, rx * 0.72, ry * 0.72, 8, a);
  for (const [i, q] of legs.entries()) { rod(q, g - 0.3, q, g + deck + 2.6, 0.22, 0xc9ced2); for (let z = 0; z < deck - 2; z += 3.6) rod(q, g + z, legs[(i + 1) % 8], g + z + 3.6, 0.09, 0xb6bcc0); }
  for (const z of [deck * 0.45, deck * 0.73, deck]) platform(s, circle(c, rx * 0.8, ry * 0.8, 10, a), z);
  // flights of stairs up the west side
  for (let i = 0; i < 24; i++) { const t = i / 24, flight = Math.floor(t * 3), along = (t * 3 - flight) * 2 - 1, q: P = [c[0] - rx * (0.95 + 0.14 * flight), c[1] + (flight % 2 ? -along : along) * ry * 0.6]; box(...q, [0, 1], 0.6, 1.5, g + t * deck, g + t * deck + 0.35, pl(POOLDECK, 0xbd8c60)); if (i % 4 === 0) rod(q, g, q, g + t * deck, 0.1, RAILING); }
  prism(circle(c, rx, ry, 22, a), g + deck + 2.4, g + deck + 2.8, { roof: Roof.HIP, slope: 0.28, wc: 0x6f877d, rc: SAGE });
  for (let i = 0; i < 4; i++) person(c[0] - rx * 0.3 + i * 1.4, c[1] - 1 + (i % 2) * 2, 311 + i);
}

function slides(s: Stage) {
  const k = parkKit(s), { heightAt, coil, rod, turn } = s, g = heightAt(24840, 11575);
  const spiral = (c: P, r: number, from: number, turns: number, z0: number, z1: number) => coil(c, r, from, turns, z0, z1).map(([x, y, h]) => at3(x, y, h));
  // ---- the great tower in the west: twisting tubes and three sets of racing lanes running down to the west-south-west
  tower(s, [24850.6, 11585.5], 6, 7.2, 11.4, 0.5);
  const lanes = (from: number[], mid: number[], to: number[], n: number, w: number, colours: number[][]) => { const a = WS.at(from[0], from[1]), b = WS.at(to[0], to[1]), u = unit(a, b); for (let i = 0; i < n; i++) { const e = (i - (n - 1) / 2) * w; k.flume(ride(WS, [from, mid, to]).map(([x, y, h]): P3 => [x - u[1] * e, y + u[0] * e, h]), w * 0.82, colours[i % colours.length], { smooth: 4, post: 9 }); } };
  lanes([935, 455, 8.6], [660, 590, 4], [345, 728, 0.7], 4, 1.15, [[0x35a84a], [0x7ccc4a]]);
  lanes([890, 420, 7.4], [720, 490, 3.6], [515, 575, 0.7], 3, 1.1, [[0xd9402c], [0xee7a26], [0xd9402c]]);
  lanes([900, 300, 8.4], [760, 415, 4.6], [520, 535, 0.9], 2, 1.1, [[0xf6cc34]]);
  for (const e of [0, 34]) k.flume(ride(WS, [[455, 440 + e, 0.9], [300, 495 + e, 0.5]]), 0.9, [0xdfe6e6], { smooth: 2 });
  k.flume(spiral(WS.at(735, 420), 3.9, 20, 1.55, 10.4, 2.4), 1.5, AMBER, { tube: true, each: 5 });
  k.flume(spiral(WS.at(775, 345), 3, 200, -1.3, 11.6, 4.4), 1.5, [0xf4c22c], { tube: true });
  k.flume(spiral(WS.at(520, 335), 4.2, 320, 1.7, 9.2, 1.6), 1.45, GREENS, { tube: true, each: 6 });
  k.flume(spiral(WS.at(490, 425), 3, 100, -1.4, 7, 1.2), 1.4, [0x2f9a46], { tube: true });
  k.flume(spiral(WS.at(590, 300), 2.8, 20, 1.3, 10.4, 5), 1.35, [0x6fbf45, 0x2f9a46], { tube: true });
  k.flume(spiral(WS.at(690, 330), 3.4, 260, -1.2, 8, 3), 1.35, [0xf0902a, 0xf4c22c], { tube: true, each: 5 });
  k.flume(ride(WS, [[905, 210, 11.6], [760, 215, 10.6], [680, 250, 9.4], [635, 320, 8], [560, 385, 6], [495, 420, 4], [450, 400, 2.2], [430, 350, 1]]), 1.45, [0x3fb4a0, 0x2f9a46], { tube: true, each: 7 });
  // ---- the tower by the wave pool: green coils, the yellow flume and the broad yellow chute that ends in a wall
  tower(s, [24962.6, 11587.6], 5.6, 6.4, 11, 0.2);
  k.flume(ride(WAVE, [[1150, 600, 11.2], [1045, 645, 10.4], [990, 705, 9.6], [930, 755, 8.6], [860, 790, 7.6], [790, 765, 6.6], [800, 710, 5.8], [870, 665, 5], [955, 645, 4.2], [1000, 610, 3.4], [990, 530, 2.6], [958, 475, 1.9], [990, 405, 1.3], [1048, 420, 0.7]]), 1.6, GREENS, { tube: true, each: 6 });
  k.flume(spiral(WAVE.at(835, 880), 4.8, 60, -1.6, 9.6, 2), 1.7, [0x2f9a46, 0x3fae52], { tube: true });
  k.flume(ride(WAVE, [[775, 935, 2], [745, 990, 1.2], [755, 1040, 0.4]]), 1.7, [0x2f9a46], { tube: true, smooth: 3 });
  k.flume(ride(WAVE, [[1195, 665, 11.4], [1100, 740, 10.2], [1078, 800, 9.2], [1112, 862, 8], [1055, 922, 6.6], [962, 940, 5], [915, 990, 3.6], [945, 1048, 2.4], [1000, 1062, 1.4], [945, 1095, 0.6]]), 1.55, AMBER, { tube: true, each: 9 });
  k.flume(ride(WAVE, [[905, 1005, 0.6], [1000, 978, 0.9], [1140, 925, 2], [1265, 862, 3.6], [1345, 795, 5.6], [1405, 725, 7.6], [1440, 668, 8.8]]), 3.8, [0xf6c928, 0xf4b524], { each: 5, post: 5, smooth: 5 });
  const wall = ride(WAVE, [[1400, 640, 0], [1470, 690, 0]]);
  for (let i = 0; i <= 6; i++) { const t = i / 6, q: P = [wall[0][0] + (wall[1][0] - wall[0][0]) * t, wall[0][1] + (wall[1][1] - wall[0][1]) * t - 4.4]; k.bar([q[0], q[1], g + 7], [q[0], q[1], g + 10 - Math.abs(t - 0.5) * 2], 0.55, 0xf6c928); if (i % 3 === 0) rod(q, g, q, g + 7, 0.16, 0xc9ced2); }
  // ---- the children's slides: a timber hill east of their pool, white lattice on top, a yellow funnel and a green bowl
  platform(s, [[24794, 11502.5], [24803, 11497.5], [24812.5, 11507], [24807.5, 11520.5], [24799.5, 11517]], 2.6);
  for (let i = 0; i < 9; i++) s.box(24810.6 + i * 0.12, 11499 + i * 0.95, [0.4, 0.92], 0.9, 1.8, g, g + 2.6 - i * 0.26, s.plain(POOLDECK, 0xbd8c60));
  lattice(s, [[24794.5, 11499.5], [24800, 11497], [24804.5, 11503.5], [24799, 11506]], 5.2);
  k.flume(ride(WK, [[870, 190, 3.4], [780, 210, 1.8], [680, 285, 0.25]]), 3, [0xf4f4ee, 0x3fa64e], { each: 1.1, smooth: 5 });
  for (const [a, b] of [[[770, 372, 2.8], [655, 335, 0.25]], [[745, 440, 2.8], [622, 405, 0.25]]]) k.flume(ride(WK, [a, b]), 1.5, [a[1] < 400 ? 0xf4a02a : 0xf6c928], { smooth: 3 });
  k.flume(ride(WK, [[815, 560, 4.4], [745, 625, 3.6], [680, 640, 2.4], [630, 590, 1.2], [585, 535, 0.3]]), 3.2, [0xf6c928], { tube: true });
  k.flume(spiral(WK.at(450, 660), 3.3, 250, 1.5, 4.2, 0.5), 2.1, [0x3fae4a, 0x5cc04c, 0xf4f4ee], { each: 4, water: false });
  k.flume(ride(WK, [[640, 700, 4], [520, 720, 3.4], [455, 700, 2.8]]), 1.4, [0x3fae4a], { tube: true });
  // ---- the teal-roofed stand at the north end of their pool
  platform(s, [[24791, 11524], [24798, 11521], [24801, 11528], [24794, 11531]], 1.4);
  for (const q of [[24791.6, 11524.4], [24798, 11521.8], [24800.4, 11527.6], [24794, 11530.4]] as P[]) rod(q, g, q, g + 4.4, 0.16, 0xf1ebdd);
  s.prism(ccw([[24790, 11523.6], [24798.4, 11520], [24802, 11528.4], [24793.6, 11532]]), g + 4.4, g + 4.7, { roof: Roof.HIP, slope: 0.6, wc: 0x6f877d, rc: SAGE });
  for (const [x, y] of [[24784, 11517], [24794, 11509], [24789, 11511.5]] as P[]) turn(x, y, [[g, 0.5], [g + 0.35, 0.3]], 0x3b86d0);
}

/** The rocks of the main pool with their two stone giants and the round timber deck on top, the decks and walks round it. */
function lagoon(s: Stage) {
  const k = parkKit(s), { heightAt, turn, rod, bush, prism, box, plain: pl } = s, g = heightAt(24845, 11545);
  const grey = [0x9a9489, 0x857f76, 0xaca598, 0x8d8880];
  k.crag([[24821, 11541], [24825, 11536], [24829, 11538.5], [24830, 11546], [24836, 11546.5], [24840, 11550], [24838, 11556], [24830, 11558], [24823, 11554]], 4.6, 83, { tones: grey, steep: 2.6 });
  k.crag([[24837, 11538], [24842, 11539], [24843, 11546], [24838, 11547]], 4, 84, { tones: grey, steep: 3 });
  // the two giants of grey stone that stand in the water before the rocks
  for (const [x, y, n] of [[24829.5, 11536.5, 1], [24839.5, 11540, 2]]) {
    turn(x, y, [[g - 0.3, 1.7], [g + 1.6, 1.2], [g + 4.2, 1.5], [g + 5.6, 1.1], [g + 5.9, 0.6]], 0x8f998e, Tex.STONE);
    turn(x, y - 0.2, [[g + 5.7, 0.7], [g + 6.4, 1], [g + 7.3, 0.85], [g + 7.9, 0.3]], 0x9aa497, Tex.STONE);
    for (const e of [-1.7, 1.7]) k.bar([x + e * 0.5, y, g + 5], [x + e, y - 1.2, g + 2.6 + (n === 1 ? e * 0.3 : -e * 0.3)], 0.42, 0x8f998e);
  }
  // the deck on the rocks, a crescent with white lattice over it
  for (let a = 30; a < 310; a += 40) { const p = (r: number, d: number): P => [24831 + Math.cos((d * Math.PI) / 180) * r, 11547 + Math.sin((d * Math.PI) / 180) * r]; platform(s, [p(4, a), p(8.2, a), p(8.2, a + 40), p(4, a + 40)], 5, a % 80 === 30); if (a < 270) lattice(s, [p(4.4, a + 4), p(7.8, a + 4), p(7.8, a + 36), p(4.4, a + 36)], 7.8); }
  // the rock wall along the south of the pool, with its greenery
  k.crag([[24841, 11520], [24847, 11519], [24855, 11524], [24862, 11527], [24868, 11532], [24866, 11536.5], [24858, 11532.5], [24850, 11532], [24843, 11528]], 3.4, 85, { tones: [0xab9c8c, 0x948678, 0xbcae9c, 0x9d8f80], steep: 1.8 });
  k.ledge([[24806, 11532], [24813, 11524], [24818, 11519]], 1.6, 3, 86, STONE);
  for (let i = 0; i < 14; i++) bush(24842 + hash(i, 87) * 24, 11520 + hash(i, 88) * 9 + i * 0.3, 0.8 + hash(i, 89) * 0.6, 870 + i, g + 1.6);
  // the stone hand in the round pool
  for (let i = 0; i < 5; i++) turn(24852 + i * 0.6, 11541.8 + Math.abs(i - 2) * 0.25, [[g, 0.34], [g + 1.1 - Math.abs(i - 2) * 0.22, 0.24]], 0x8f998e);
  // the stepped timber terrace north-east of the round pool, the curved walk north of it, the deck and the roofed bridge in the west
  platform(s, [[24856, 11549.5], [24870.5, 11553.5], [24866, 11567], [24854, 11562.5]], 2);
  for (let i = 0; i < 5; i++) box(24855.6 - i * 0.6, 11551.6 - i * 0.75, [0.78, -0.62], 4.4, 0.9, g, g + 1.8 - i * 0.36, pl(POOLDECK, 0xbd8c60));
  lattice(s, [[24857.5, 11554], [24868, 11557], [24865.6, 11565.4], [24855.6, 11561.6]], 4.8);
  const boards: P[] = [[24834, 11560], [24838, 11563.4], [24844, 11563.6], [24849, 11561], [24854, 11560.6]];
  for (let i = 0; i + 1 < boards.length; i++) { const u = unit(boards[i], boards[i + 1]), n: P = [-u[1] * 1.1, u[0] * 1.1]; platform(s, [[boards[i][0] - n[0], boards[i][1] - n[1]], [boards[i + 1][0] - n[0], boards[i + 1][1] - n[1]], [boards[i + 1][0] + n[0], boards[i + 1][1] + n[1]], [boards[i][0] + n[0], boards[i][1] + n[1]]], 1, false); rod(boards[i], g + 2, boards[i + 1], g + 2, 0.08, RAILING); }
  platform(s, [[24800, 11543.5], [24813.5, 11548.6], [24815, 11545], [24819, 11546], [24821, 11537.5], [24815, 11536], [24812.6, 11544], [24801.5, 11539.8]], 1.4);
  gable(s, feet([[24787.6, 11553.6], [24794.4, 11546.4], [24797.8, 11549.6], [24791, 11556.8]], 3), 2.6, 3.8, 0x8a6844, 0x6e5844);
  // rocks of the wave pool's deep end and the iron spider that throws water from them
  k.crag(feet(WAVE.plot(815, 50, 930, 85, 1035, 140, 1105, 255, 1232, 425, 1150, 485, 1040, 425, 965, 335, 905, 240, 822, 145), 2.4), 3.8, 88, { tones: [0xbcb2a2, 0xa39a8c, 0xcfc6b6, 0x968d81], steep: 2.2 });
  const sp: P3 = [24946.6, 11607.4, g + 6];
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, m: P3 = [sp[0] + Math.cos(a) * 2.6, sp[1] + Math.sin(a) * 2.2, g + 7.4], e: P3 = [sp[0] + Math.cos(a) * 4.6, sp[1] + Math.sin(a) * 3.8, g + 3]; k.bar(sp, m, 0.22, 0xece8dc); k.bar(m, e, 0.18, 0xece8dc); }
  turn(sp[0], sp[1], [[g + 3, 0.6], [g + 5.6, 1.1], [g + 6.8, 0.3]], 0xd9d4c6);
  // the flat rocks beside the eastern pool
  k.ledge([[24944, 11556], [24952, 11559], [24958, 11563]], 1.2, 3.2, 89, [0xbcb2a2, 0xa39a8c, 0xcfc6b6]);
  prism(ccw([[24862.6, 11538.6], [24866, 11537.4], [24872.4, 11549.6], [24869, 11551]]), g + 0.2, g + 0.45, pl(0x8a6844, POOLDECK));
}

/** The great pavilion with the scalloped roof of sage green, the thatched bars. */
function pavilions(s: Stage) {
  const { prism, rod, heightAt, turn, plain: pl, person, table } = s, c: P = [24885.4, 11547.4], g = heightAt(...c);
  const scallop = (r: number): P[] => Array.from({ length: 48 }, (_, i): P => { const a = (i / 48) * 6.2832, q = r * (1 + 0.05 * Math.cos(a * 10)); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 0.96]; });
  prism(circle(c, 11.6, 11.2, 24), g - 0.4, g + 0.3, pl(0xcbb593, 0xd9c6a6));
  for (const q of circle(c, 11.2, 10.8, 16)) rod(q, g, q, g + 4.8, 0.24, 0x7a5a3c);
  prism(circle(c, 5, 4.6, 14), g + 0.3, g + 3.2, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x9a6c40, rc: 0xbd8c60 });
  for (let i = 0; i < 12; i++) { const a = i * 0.52, q: P = [c[0] + Math.cos(a) * 8.6, c[1] + Math.sin(a) * 8.2]; table(q, 0xf4efe2, i); person(q[0] + 1.2, q[1], 640 + i); }
  prism(scallop(13.4), g + 4.7, g + 5, { roof: Roof.HIP, slope: 0.22, wc: 0x6f877d, rc: SAGE });
  turn(c[0], c[1], [[g + 7.8, 1.2], [g + 8.3, 1], [g + 9.2, 0.15]], 0x6f877d);
  thatch(s, [24827.4, 11508.8], 8.6, 5.6, 0.12);
  thatch(s, [24917.6, 11547.6], 8.6, 4.8, 0.35);
  thatch(s, [24777.6, 11540.4], 8.4, 5.4, 0.85);
  prism(circle([24839.6, 11609], 4.2, 4.2, 8), g - 0.4, g + 0.3, pl(0xcbb593, 0xd9c6a6));
  for (const q of circle([24839.6, 11609], 3.4, 3.4, 8)) rod(q, g, q, g + 3, 0.14, 0xf1ebdd);
  prism(circle([24839.6, 11609], 4.1, 4.1, 8), g + 3, g + 3.3, { roof: Roof.HIP, slope: 0.55, wc: 0x6f877d, rc: SAGE });
  prism(ccw([[24873.8, 11529.4], [24883.4, 11533.2], [24884.8, 11528], [24875.6, 11524.6]]), g - 0.4, g + 3.2, { roof: Roof.HIP, slope: 0.3, wc: 0xd9cfbc, rc: SAGE });
}

function waterpark(s: Stage) {
  const { heightAt, shade, turn, crowd, rod, plain: pl, box, prism } = s, g = heightAt(24870, 11560);
  slides(s); lagoon(s); pavilions(s);
  // green square parasols with their daybeds: behind the white beach, round the pools, on the paving in the west
  const beds = (a: P, b: P, to: P, step = 4.2, seed = 0) => walk([a, b], step, 1.4, (x, y) => shade([x, y], to, "square", PARASOL, 900 + seed + Math.round(x)));
  beds([24876.4, 11604], [24878.4, 11590], [1, 0.3], 4, 1); beds([24880.6, 11588], [24897.4, 11564.6], [0.8, 0.6], 4, 2); beds([24877, 11582], [24892.4, 11561], [0.8, 0.6], 4, 3); beds([24872.6, 11596], [24874, 11586], [1, 0.3], 4, 4);
  beds([24838.4, 11557], [24853, 11556.4], [0, -1], 3.8, 5); beds([24840, 11560], [24852, 11559.4], [0, -1], 3.8, 6); beds([24775.6, 11508], [24781.6, 11526], [1, -0.3], 4.4, 7); beds([24808, 11530], [24812, 11520], [-1, -0.4], 4, 8); beds([24760, 11568], [24773, 11564], [0, -1], 4.4, 9); beds([24926, 11556], [24940, 11560], [0, 1], 4.4, 10); beds([24858, 11602], [24866, 11590], [-1, -0.5], 4.2, 11);
  // the splash pools' toys: a red mushroom that rains, a pink ball, white sprays; blue rubber rings by the children's slides
  turn(24756.5, 11551, [[g, 0.2], [g + 2.2, 0.2], [g + 2.3, 1.5], [g + 3, 0.3]], 0x8a2a5a); turn(24759, 11548, [[g, 0.5], [g + 0.6, 0.9], [g + 1.4, 0.3]], 0xe77fa0);
  for (const [x, y] of [[24753, 11556], [24757.6, 11557], [24766, 11554], [24770, 11551], [24764, 11547]] as P[]) { turn(x, y, [[g, 0.14], [g + 1.4, 0.14], [g + 1.8, 0.45], [g + 2, 0.1]], 0xf4f4ee); }
  // palms of the park, the lamp posts and the low fences of the pools
  for (const [i, q] of ([[24776, 11560], [24783, 11566], [24790, 11594], [24806, 11598], [24824, 11601], [24845, 11604], [24869, 11596], [24871, 11586], [24874, 11572], [24880, 11566], [24889, 11559], [24896, 11556], [24903, 11553], [24910, 11558], [24917, 11560], [24869, 11607], [24883, 11620], [24895, 11622], [24908, 11621], [24950, 11570], [24957, 11567], [24964, 11573], [24972, 11578], [24968, 11586], [24866, 11572], [24861, 11576], [24817, 11567], [24806, 11556], [24812, 11505], [24842, 11515], [24856, 11519], [24870, 11527], [24776, 11527], [24787, 11534], [24822, 11532]] as P[]).entries()) s.palm(q, 6 + hash(i, 95) * 3.4, 950 + i, 2.1);
  for (const l of [[[24799, 11588], [24788, 11578], [24783, 11566], [24786, 11556]], [[24914, 11568], [24924, 11553], [24944, 11553]], [[24775, 11553], [24773, 11566]]] as P[][]) walk(l, 1.6, 0, (x, y, dx, dy) => { rod([x, y], g, [x, y], g + 1.1, 0.06, RAILING); rod([x, y], g + 1, [x + dx * 1.6, y + dy * 1.6], g + 1, 0.05, RAILING); });
  // a white kiosk and the machine house by the south wall
  for (const [x, y] of [[24935, 11556], [24866.5, 11556.6]] as P[]) box(x, y, [0.92, 0.39], 3.2, 2.4, g, g + 2.8, pl(0xf1ece0, 0x9aa6a2));
  prism(ccw([[24765, 11566], [24774, 11570], [24776, 11565], [24767, 11561]]), g - 0.4, g + 3, { roof: Roof.HIP, slope: 0.35, wc: 0xe9dfca, rc: 0x8a7254 });
  for (const [p, n, k] of [[[[24778, 11505], [24815, 11505], [24815, 11545], [24778, 11545]], 24, 1], [[[24820, 11553], [24870, 11545], [24870, 11567], [24820, 11570]], 22, 2], [[[24874, 11560], [24900, 11560], [24890, 11605], [24872, 11600]], 26, 3], [[[24800, 11566], [24850, 11566], [24850, 11576], [24800, 11576]], 8, 4]] as [P[], number, number][]) crowd(p, n, 400 + k);
}

// ---- the sports ground -------------------------------------------------------------------------------------------------------
/** White tents on a post at each corner, pointed. */
function tent(s: Stage, x: number, y: number, size: number, turned: P, h = 2.8) {
  const { prism, heightAt, rod } = s, g = heightAt(x, y), u = turned, n: P = [-u[1], u[0]], p = (a: number, b: number): P => [x + (u[0] * a + n[0] * b) * size * 0.5, y + (u[1] * a + n[1] * b) * size * 0.5], q = [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)];
  for (const c of q) rod(c, g, c, g + h, 0.09, 0xd9dcdb);
  prism(q, g + h, g + h + 0.2, { roof: Roof.TENT, slope: 1.4 / (size * 0.5), wc: 0xf4f2ec, rc: 0xf6f4ee });
}

function sports(s: Stage) {
  const k = parkKit(s), { heightAt, rod, box, prism, turn, plain: pl, person, car, canopy } = s, g = heightAt(25100, 11650);
  // four floodlight masts, lamps in two rows at their heads
  for (const [x, y] of [[25073, 11688], [25101.5, 11618.5], [25145, 11716], [25173, 11646]] as P[]) {
    turn(x, y, [[g - 0.3, 0.42], [g + 22, 0.2]], 0xc3c8cc);
    for (let row = 0; row < 2; row++) for (let i = -2; i <= 2; i++) box(x + i * 0.75, y, [1, 0], 0.55, 0.5, g + 22 + row * 0.7, g + 22.55 + row * 0.7, pl(0xdfe3e4, 0xaeb5ba, { neon: 0xf4f8ff, airy: true }));
  }
  // the goal areas of the full-size pitch, over the lines the court already has
  for (const e of [-52.5, 52.5]) { const q = (a: number, b: number): P => [PITCH.at[0] + PITCH.u[0] * a - PITCH.u[1] * b, PITCH.at[1] + PITCH.u[1] * a + PITCH.u[0] * b], f = e - Math.sign(e) * 5.5; for (const line of thick([q(e, -9.16), q(f, -9.16), q(f, 9.16), q(e, 9.16)], 0.24, false)) s.paint(line, C.LINE); }
  // the fence round the pitch with its white boards, goal mouths, shelters for the benches
  const ring: P[] = [[25066.5, 11704], [25132.4, 11729], [25147, 11710], [25181, 11636], [25113, 11591], [25097.8, 11640], [25066.5, 11704]];
  walk(ring, 3, 0, (x, y, dx, dy, at) => { rod([x, y], g, [x, y], g + 4, 0.07, 0x8f9a9e); for (const z of [2.4, 4]) rod([x, y], g + z, [x + dx * 3, y + dy * 3], g + z, 0.04, 0x8f9a9e); if (hash(Math.round(at), 51) < 0.8) box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.6, 0.18, g + 0.1, g + 1.05, pl(hash(Math.round(at), 52) < 0.15 ? 0xc8473c : 0xf1f0ea)); });
  for (const [a, b] of [[[25097, 11638], [25099.6, 11629]], [[25085, 11666], [25089, 11656]], [[25104, 11716.6], [25112, 11719.6]]] as [P, P][]) { const u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); canopy(ccw([a, b, [b[0] + n[0] * 1.8, b[1] + n[1] * 1.8], [a[0] + n[0] * 1.8, a[1] + n[1] * 1.8]]), 2.2, 0xe9ebea); box((a[0] + b[0]) / 2 + n[0] * 1.3, (a[1] + b[1]) / 2 + n[1] * 1.3, u, l * 0.9, 0.5, g, g + 0.6, pl(0xc8473c)); }
  for (const [i, [x, y]] of ([[25110, 11670], [25122, 11655], [25131, 11690], [25140, 11648], [25105, 11681], [25152, 11665], [25118, 11630], [25128, 11668]] as P[]).entries()) person(x, y, 520 + i);
  // the stand on the east side: grey steps, five white vaults of fabric over the northern ones, their steel masts
  const u: P = [0.41, -0.912], n: P = [0.912, 0.41], o: P = [25155.4, 11695.4], at = (a: number, b: number): P => [o[0] + u[0] * a + n[0] * b, o[1] + u[1] * a + n[1] * b];
  for (let row = 0; row < 7; row++) box(...at(22, row * 1.15 + 0.6), u, 44, 1.15, g - 0.3, g + 0.55 + row * 0.5, pl(0xb9b6b0, row % 2 ? 0xcfcbc3 : 0xbdb9b1));
  for (let row = 1; row < 7; row += 2) box(...at(11, row * 1.15 + 0.6), u, 18, 0.5, g + 0.55 + row * 0.5, g + 0.9 + row * 0.5, pl(0x9a3f36));
  const roof = (b: number) => (b < 4.5 ? 7.4 + b * 0.28 : 8.66 - (b - 4.5) * 0.12);
  for (let i = 0; i < 5; i++) {
    const a0 = i * 5.3, a1 = a0 + 5.3, mid = a0 + 2.65;
    for (const [b0, b1] of [[0.5, 5], [5, 12.5]]) for (const [p, q, up0, up1] of [[a0, mid, 0, 1], [mid, a1, 1, 0]]) k.sail([[...at(p, b0), g + roof(b0) + up0], [...at(q, b0), g + roof(b0) + up1], [...at(q, b1), g + roof(b1) + up1], [...at(p, b1), g + roof(b1) + up0]], 0xf6f2ea, { thick: 0.1 });
    for (const b of [1, 9]) rod(at(a0 + 0.2, b), g, at(a0 + 0.2, b), g + roof(b) + 0.1, 0.16, 0xd9dcdb);
    rod(at(mid, 12.5), g + roof(12.5) + 1, at(a1, 14.2), g + 4, 0.07, 0x8d979c);
  }
  // the low house behind the stand and the small pale roof at its north end
  prism(feet([[25171.5, 11670.5], [25178.5, 11672.5], [25191, 11640.5], [25184, 11637.5]], 4), g - 0.4, g + 3.8, { roof: Roof.FLAT, wc: 0xd9cfbc, rc: 0xb4aba0 });
  prism(feet(EAST.plot(752, 205, 830, 195, 985, 345, 820, 392), 4), g - 0.4, g + 3.6, { roof: Roof.HIP, slope: 0.22, wc: 0xe9e2d4, rc: 0xd9cfc0 });
  // white pointed tents along the south of the pitch, over the coaches' waiting place
  for (let i = 0; i < 9; i++) tent(s, 25118.8 + i * 3.96, 11585.6 + i * 1.8, 3.5, [0.91, 0.41], 4.8);
  // the house with the pale green roof at the south-west corner of the pitch, its porch tents, the grey shed
  prism(feet(GATE.plot(792, 522, 935, 865, 722, 955, 665, 850, 735, 650, 660, 560), 4.6), g - 0.4, g + 4, { roof: Roof.HIP, slope: 0.34, wc: 0xe9e2d4, rc: 0xb9bc9c });
  for (const [x, y] of [[25103, 11573], [25107.5, 11575.5]] as P[]) tent(s, x, y, 4, [0.91, 0.41]);
  prism(feet(GATE.plot(565, 930, 700, 920, 762, 1270, 620, 1280), 3.6), g - 0.4, g + 3.4, { roof: Roof.METAL, wc: 0xd3d6d6, rc: 0x9aa1a4 });
  for (const [x, y, c] of [[25116.6, 11566, 0xf4f4f0], [25121.5, 11568, 0xf1f1ee]] as [number, number, number][]) s.coach(x, y, [0.34, -0.94], 10.5, c);
  // the white house among the padel courts and the dark shed beside them
  prism(feet([[25010.6, 11670.5], [25030.4, 11678.8], [25036.6, 11663.4], [25016.8, 11655.2]], 3.6), g - 0.4, g + 3.5, { roof: Roof.METAL, wc: 0xd9d6cc, rc: 0x56646e });
  for (let i = 0; i < 4; i++) box(25016 + i * 4.6, 11656.2 + i * 1.9, [0.92, 0.39], 2.4, 0.14, g + 0.2, g + 2.6, pl(GLASS, GLASS, { neon: 0xffd48a }));
  // benches and umpires' chairs beside the courts, players on them
  for (const [i, [x, y]] of ([[24994, 11592], [25010, 11598.6], [25026.6, 11605], [24979.6, 11631]] as P[]).entries()) { box(x, y, U, 2.4, 0.6, g, g + 0.55, pl(0xe9ebea)); turn(x + 0.8, y + 2.6, [[g, 0.3], [g + 1.7, 0.18], [g + 1.75, 0.45]], 0xd9dcdb); for (let j = 0; j < 3; j++) person(x - 8 + hash(i, j, 53) * 14, y - 8 + hash(i, j, 54) * 15, 540 + i * 5 + j); }
  // the gate hut and two white vans in the yard north of the courts
  prism(ccw([[25045.6, 11714.6], [25052.4, 11717.4], [25055.6, 11710.4], [25049, 11707.6]]), g - 0.4, g + 2.8, { roof: Roof.FLAT, wc: 0xf1ece0, rc: 0xd9d6cc });
  car(25050.4, 11729.6, [0.35, -0.94], 61); car(25058, 11721, [0.35, -0.94], 62);
}

// ---- the big villa north-west of the water park -------------------------------------------------------------------------------
function bigVilla(s: Stage) {
  const { prism, box, turn, heightAt, rod, plain: pl, palm, parasol, lounger, rail } = s, g = heightAt(24795, 11630);
  const house = feet([[24788.8, 11633.6], [24809.8, 11645.8], [24817, 11633.8], [24795.6, 11621.6]], 8.4), [a, b, c, d] = house, u = unit(d, c), f = unit(d, a);
  const at = (x: number, y: number): P => [d[0] + u[0] * x + f[0] * y, d[1] + u[1] * x + f[1] * y], w = Math.hypot(c[0] - d[0], c[1] - d[1]), deep = Math.hypot(a[0] - d[0], a[1] - d[1]);
  // two storeys of travertine, a deep flat roof with its machines, tall panes on the sides that look out
  prism(ccw([a, b, c, d]), g - 0.4, g + 7.6, { wall: Wall.TRAVERTINE, roof: Roof.FLAT, wc: 0xd8c8a8, rc: 0xa9998a });
  for (const [x, y] of [[0.22, 0.6], [0.55, 0.45], [0.6, 0.5], [0.92, 0.85]]) box(...at(w * x, deep * y), u, 1.3, 1, g + 7.6, g + 8.9, pl(0xe9ebea, 0xf4f5f3));
  for (let i = 0; i < 6; i++) for (const z of [0.3, 4]) { if (i === 2 && z > 1) continue; box(...at(2 + (i * (w - 4)) / 5, -0.04), u, (w - 6) / 6.6, 0.12, g + z, g + z + 2.7, pl(GLASS, GLASS, hash(i, Math.round(z), 55) < 0.6 ? { neon: 0xffd48a } : {})); }
  for (const z of [3.5, 7.2]) box(...at(w / 2, -0.7), u, w + 0.6, 1.5, g + z, g + z + 0.35, pl(0xe2d4b6, 0xd9ccb0));
  // the lower wing and terraces along the south
  prism(feet([[24780.8, 11617], [24795.6, 11607.6], [24798.6, 11612.2], [24784, 11621.8]], 4), g - 0.4, g + 3.8, { wall: Wall.TRAVERTINE, roof: Roof.FLAT, wc: 0xd8c8a8, rc: 0xc9b898 });
  prism(feet([[24796, 11611.6], [24822.8, 11630], [24819, 11635.4], [24793, 11618]], 3.4), g - 0.4, g + 3.2, { wall: Wall.TRAVERTINE, roof: Roof.FLAT, wc: 0xd3c2a0, rc: 0xd3c2a4 });
  for (let i = 0; i < 8; i++) s.bush(24784 + i * 4.3, 11619.5 + i * 2.5, 1.2, 560 + i, g + (i < 3 ? 3.8 : 3.2));
  // the roofed terrace toward the pool
  const t = feet([[24786.8, 11641.6], [24800, 11649.2], [24802.6, 11645], [24789.4, 11637.4]], 3.4);
  s.canopy(ccw(t), 3.3, 0x9a7a5c);
  // the lap pool's stone edge, parasols and daybeds at both ends, the white tent, the thatched pavilion, the timber deck by the round pool
  rail([[24769.2, 11643.2], [24801.6, 11662]], 0xe2d4b6, 0.05);
  for (const [x, y] of [[24769.4, 11643.6], [24771.6, 11638.6], [24805.6, 11659.4], [24807, 11655.6], [24808.4, 11651.8]] as P[]) parasol([x, y], 0xf6f2ea, 1.5);
  for (let i = 0; i < 5; i++) lounger([24773 + i * 2.5, 11634.2 + i * 1.5], [-0.5, 0.866]);
  tent(s, 24762.6, 11648.6, 7, [0.87, 0.49], 3);
  prism(ccw([[24812.6, 11663.4], [24818.4, 11667.2], [24823, 11663], [24821, 11659.4], [24815, 11659.8]]), g + 2.8, g + 3, { roof: Roof.HIP, slope: 0.5, wc: 0x8a7254, rc: 0xc4a87c });
  for (const q of [[24813.6, 11663], [24818.4, 11666], [24822, 11662.8], [24815.4, 11660.4]] as P[]) rod(q, g, q, g + 2.9, 0.14, RAILING);
  prism(ccw([[24821.4, 11657.8], [24828, 11659.6], [24830.4, 11648], [24824, 11647]]), g - 0.4, g + 0.3, pl(0x8a6844, 0xa9845e));
  for (let i = 0; i < 4; i++) lounger([24823.6 + i * 0.3, 11649.4 + i * 2.4], [1, 0]);
  // on the lawn a pale statue and a garden wall; palms about the house
  turn(24790.6, 11663.6, [[g, 0.5], [g + 0.6, 0.35], [g + 2.2, 0.5], [g + 2.8, 0.2]], 0xf1ece0);
  for (const [i, q] of ([[24786, 11668], [24794, 11668.5], [24766, 11646], [24781, 11609], [24791, 11606], [24804, 11614], [24815, 11624], [24812, 11650], [24816, 11644], [24775, 11628]] as P[]).entries()) palm(q, 6.5 + hash(i, 56) * 3, 560 + i, 2.2);
}

// ---- the plant buildings north of the water park --------------------------------------------------------------------------------
function works(s: Stage) {
  const { prism, box, turn, heightAt, plain: pl, plant, car } = s, g = heightAt(24950, 11660);
  const block = (q: P[], h: number, rc: number, roof: number = Roof.FLAT, wc = 0xe6dbc6) => { const f = feet(q, h); prism(f, g - 0.6, g + h, { roof, wc, rc }); return f; };
  block(NORTH.plot(596, 722, 888, 618, 938, 762, 662, 884), 4.4, 0x6a7072, Roof.METAL);
  const w = block(NORTH.plot(890, 625, 1238, 500, 1298, 642, 945, 765), 4.2, 0xb4aa9a);
  for (const [x, y] of [[1062, 632], [1097, 618], [1135, 602], [1078, 662], [1110, 652], [1145, 635]]) { const [p] = feet([NORTH.at(x, y)], 4.2); turn(...p, [[g + 4.2, 0.95], [g + 5.2, 0.95], [g + 5.6, 0.4]], 0xf1f1ee); }
  plant(w, g + 4.2, 4, 101);
  for (const q of [YARD.plot(75, 665, 390, 560, 520, 875, 190, 980), YARD.plot(490, 520, 700, 450, 800, 720, 590, 800)]) {
    const f = block(q, 9, 0xbdb3a2), m = centroid(f);
    // banks of fans in a walled well on the roof
    for (let i = -1; i <= 1; i++) for (const e of [-1.8, 1.8]) { const x = m[0] + i * 3.6 * 0.38 + e, y = m[1] - i * 3.6 * 0.92; box(x, y, [0.92, 0.38], 3.2, 3, g + 9, g + 10.2, pl(0xd9dcdb, 0xc9ced1)); turn(x, y, [[g + 10.2, 1], [g + 10.5, 1]], 0x5b6167); }
  }
  block(YARD.plot(430, 535, 500, 510, 590, 800, 520, 830), 7.6, 0xd9cfbc);
  plant(block(YARD.plot(700, 440, 965, 360, 1065, 640, 800, 720), 8.6, 0xc9bfac), g + 8.6, 7, 102);
  block(YARD.plot(590, 800, 1070, 640, 1100, 730, 620, 905), 5.8, 0xd3c9b6);
  block(YARD.plot(1065, 600, 1195, 560, 1228, 690, 1100, 722), 4, 0x9d978c);
  block(NORTH.plot(1230, 440, 1300, 410, 1370, 590, 1300, 620), 6, 0xdfd5c2);
  // doors and windows on the southern fronts, lit at night
  for (let i = 0; i < 9; i++) { box(24973 + i * 3.6, 11652.2 + i * 1.24, [0.945, 0.327], 1.6, 0.14, g + 1, g + 2.6, pl(GLASS, GLASS, hash(i, 57) < 0.4 ? { neon: 0xffd48a } : {})); }
  // cars and carts left on the road behind the park
  for (const [i, [x, y]] of ([[24869, 11626.4], [24874.6, 11628.4], [24879.6, 11630], [24997, 11694.6]] as P[]).entries()) car(x, y, [0.36, -0.93], 63 + i);
}

// ---- along the public road -----------------------------------------------------------------------------------------------------
/** After dark the canal and the pools of the middle shine from lamps set under their rims. */
function underwater(s: Stage) {
  const { box, heightAt, plain: pl } = s, g = heightAt(24920, 11460);
  for (const p of [...CANAL, ISLAND_POOL, BEACHPOOL, LODGEPOOL, ROUND, LOW, KIDS, LAPPOOL, HALFPOOL]) { const q = ccw(p); walk([...q, q[0]], 3.4, 2, (x, y, dx, dy) => box(x - dy * 0.8, y + dx * 0.8, [dx, dy], 1.7, 0.5, g - 0.1, g + 0.07, pl(0x4fc9dc, 0x4fc9dc, { neon: 0x2fc4d8, airy: true }))); }
}

/** The white wall along the public road, red-leaved shrubs inside it, golf carts on the lanes. */
function verge(s: Stage) {
  const { heightAt, box, rod, bush, turn, plain: pl, person } = s, g = heightAt(25040, 11450);
  for (let y = 0; y < 26; y++) { const t = y / 25, x = 25018 + t * 68, py = 11406 + t * 112; turn(x - 4.4 + hash(y, 58), py + 1.4, [[g, 0.5], [g + 0.8 + hash(y, 59) * 0.5, 1.1], [g + 1.8, 0.3]], y % 3 ? 0x8a3a34 : 0x5e7a30); }
  for (const [i, [x, y, a, b]] of ([[24820.6, 11410, -0.4, 0.92], [25074, 11566, 0.1, -1], [24944, 11539.6, 0.95, 0.31], [24920, 11390, 0.85, -0.52], [24818.4, 11466, 0.4, -0.92]] as [number, number, number, number][]).entries()) {
    const u: P = [a, b];
    box(x, y, u, 2.5, 1.3, g + 0.3, g + 0.95, pl(0xf1f1ee)); box(x + u[0] * 0.7, y + u[1] * 0.7, u, 0.5, 1.2, g + 0.95, g + 1.35, pl(0x3a4350));
    for (const e of [-0.9, 0.5]) for (const f of [-0.55, 0.55]) rod([x + u[0] * e - u[1] * f, y + u[1] * e + u[0] * f], g + 0.9, [x + u[0] * e - u[1] * f, y + u[1] * e + u[0] * f], g + 2, 0.05, 0x8d979c);
    box(x - u[0] * 0.2, y - u[1] * 0.2, u, 1.9, 1.4, g + 2, g + 2.15, pl(0xe9ebea, 0xf6f6f2)); if (i % 2) person(x + 2, y, 580 + i);
  }
  for (const [i, [x, y]] of ([[24816, 11470], [24835, 11400], [24870, 11511], [24930, 11537], [25010, 11572], [25077, 11545], [25050, 11480], [24940, 11381], [24925, 11445], [24880, 11462], [24935, 11486]] as P[]).entries()) if (i % 2 === 0 || hash(i, 60) < 0.5) person(x, y, 590 + i);
  for (let i = 0; i < 12; i++) bush(25052 + i * 2.6, 11470 + i * 4.3, 1, 600 + i);
}

// ---- what hides the crowns the satellite saw ------------------------------------------------------------------------------------
// The finder takes roofs' shadows, slides and rooflights for trees: none where something stands, both as it is seen and where it stands.
const BUILT: P[][] = [
  ...VILLAS.flatMap(v => [v.q, feet(v.q, 4)]),
  [[24888, 11466], [24892, 11480], [24912, 11482], [24932, 11472], [24928, 11444], [24910, 11428], [24896, 11434], [24886, 11450]],
  [[24956, 11474], [24964, 11486], [24980, 11470], [24973, 11461]], [[24958, 11439], [24975, 11459], [24984, 11452], [24968, 11431]], [[24934, 11440], [24944, 11462], [24954, 11450], [24950, 11430]],
  [[24981, 11472], [24982, 11490], [24999, 11492], [25001, 11474], [24990, 11469]],
  // the slides, the pavilion, the bars and rocks of the water park
  [[24796, 11562], [24814, 11591], [24840, 11606], [24862, 11600], [24856, 11575], [24830, 11567]], [[24928, 11566], [24938, 11606], [24956, 11612], [24980, 11592], [24972, 11576], [24946, 11562]],
  [[24818, 11532], [24828, 11564], [24872, 11570], [24900, 11550], [24892, 11532], [24870, 11516], [24838, 11524]], [[24790, 11496], [24792, 11534], [24814, 11524], [24812, 11496]], [[24818, 11500], [24818, 11516], [24838, 11516], [24838, 11500]], [[24770, 11532], [24770, 11550], [24788, 11550], [24786, 11532]],
  [[24934, 11596], [24944, 11640], [24966, 11618], [24952, 11598]],
  // the sports ground's and the big villa's buildings
  [[25150, 11640], [25150, 11720], [25196, 11700], [25196, 11636]], [[25086, 11554], [25090, 11606], [25114, 11604], [25104, 11554]], [[25008, 11652], [25010, 11672], [25038, 11682], [25040, 11660]],
  [[24778, 11606], [24784, 11650], [24812, 11668], [24826, 11634], [24800, 11608]], [[24896, 11628], [24940, 11690], [25016, 11690], [25010, 11650], [24940, 11636]],
];
const tree = (x: number, y: number, _r: number, k: number) => (BUILT.some(p => inside(p, x, y)) || (inside(PARKPAVE, x, y) && y < 11592 && k < 0.8) ? null : y > 11626 && x < 24940 ? (k < 0.7 ? "pine" : "leaf") : k < 0.36 ? "palm" : k < 0.44 ? "bush" : "leaf");

export const caryavillas: Resort = {
  name: "caryavillas", zone: ZONES.caryavillas,
  decks: [{ p: ZONES.caryavillas, out: 6 }],
  pools: [
    ...WATERS.filter(p => p !== WAVEPOOL && p !== BLUEPOOL && p !== LAPPOOL && p !== ROUND && p !== LOW && p !== KIDS && p !== PALEPOOL).map(p => ({ p: curve(p, 3) })),
    { p: curve(ROUND, 3) }, { p: LOW }, { p: curve(KIDS, 3), c: C.AZURE }, { p: PALEPOOL, c: C.AZURE }, { p: BLUEPOOL, c: C.COBALT },
    { p: ccw(WAVES), c: C.AZURE }, { p: ccw(DEEP), rim: 0, bathers: true }, { p: LAPPOOL },
  ],
  courts: COURTS,
  edges: [
    { l: PARKWALL, kind: "wall", h: 1.8, c: 0xf1ece0 },
    { l: SCREEN, kind: "wall", h: 4.2, c: 0x2f4a38, cap: 0x3f6048, w: 0.5 },
    { l: [[25091, 11533], [25090, 11520], [25080, 11508], [25070, 11495], [25048, 11462], [25037, 11445], [25026, 11426], [25016, 11408], [25008, 11398]], kind: "wall", h: 2.4, c: 0xf1ebdd },
    { l: [[24940, 11642], [24950, 11684], [25004, 11691]], kind: "hedge", h: 1.4 },
    { l: [[25041, 11680.5], [25064, 11688.5]], kind: "wall", h: 2.8, c: 0xf1ebdd, w: 0.8 },
    { l: [[24772, 11668], [24790, 11672], [24806, 11670]], kind: "hedge", h: 1.6 },
    { l: [[24762, 11626], [24780, 11604], [24796, 11596]], kind: "hedge", h: 2.2, w: 2.4 },
    { l: [[24808, 11611], [24832, 11617.6], [24858, 11626.6], [24868, 11627], [24898, 11626]], kind: "hedge", h: 1.3 },
  ],
  lamps: [...LANES.slice(0, 4).map(([l]) => l.map(([x, y]): P => [x + 2.6, y - 2.6])), [[24772, 11562], [24790, 11550], [24806, 11532]], [[24830, 11519], [24876, 11536], [24930, 11556]], [[24872, 11608], [24880, 11588], [24902, 11557]], [[24868, 11421], [24884, 11440], [24892, 11486]]],
  palmRows: [PARKWALL.map(([x, y]): P => [x - 0.8, y + 2.2]), [[24976, 11579], [24966, 11599], [24953, 11619], [24940, 11638]]],
  ground, tree,
  shapes(s) {
    for (const [i, v] of VILLAS.entries()) villa(s, v, i);
    middle(s); waterpark(s); sports(s); bigVilla(s); works(s); verge(s); underwater(s);
  },
};
