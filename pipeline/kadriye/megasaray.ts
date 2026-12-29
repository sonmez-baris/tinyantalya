// Megasaray Club Belek (the old Club Mega Saray): the salmon-red main house
// with its two octagon towers and swim-up pools, the snake of green, orange and red club houses round its gardens, the long swim-up block between
// two river pools, the pink house with solar panels by the amphitheatre, the star pool with its arcade and rotunda, the winding main pool, both water
// parks, restaurants, the tennis grounds up to the road and the beach with its pier. Measured off satellite images of 2026 (tall roofs stand about
// 0.7 m up the picture for each metre of height: footprints are moved back by that) with OpenStreetMap's court and building outlines; colours and
// shapes from the hotel's and guests' aerial photographs of 2022 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { centroid, hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, type Court, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const poly = (s: string): P[] => ccw(s.split(" ").map(t => t.split(",").map(Number) as P));
const line = (s: string): P[] => s.split(" ").map(t => t.split(",").map(Number) as P);
/** Points traced on a cut of the satellite picture: its left and upper edge in metres, pixels to the metre. */
const cut = (x0: number, y1: number, k: number) => (s: string): P[] => ccw(line(s).map(([x, y]): P => [x0 + x / k, y1 - y / k]));
const shifted = (p: P[], dy: number, dx = 0): P[] => p.map(([x, y]): P => [x + dx, y + dy]);

const SALMON = 0xc4634a, PINK = 0xcf7264, CREAM = 0xefe2cc, WHITE = 0xf7f3ea, TILE = 0xc2694c, DEEPRED = 0x9e4334, TERRA = 0xc97350, SAGE = 0x8c9a68, BRICK = 0xb5745a;
const GREY = 0x9a958e, DARKGREY = 0x6e6b68, FLAT = 0xc9bdac, WOOD = 0xa9805a, STRAW = 0xc0ab8c, STEEL = 0xb9c0c6;

// ---- the water -------------------------------------------------------------------------------------------------------------------------------
/** The winding main pool: its square end by the palm island, the arm that snakes west, the two crescents and the channel round the white bar; traced
 * on the cuts 22530..22650 and 22420..22540 x 9690..9810. */
const C4 = cut(22530, 9810, 12.5), C3 = cut(22420, 9810, 12.5);
const MAIN = C4("80,432 180,440 215,405 300,408 322,480 392,520 362,600 345,700 350,748 318,762 285,712 268,660 215,640 150,655 60,668 0,662 8,560 60,520");
const ARMS_OF_MAIN: P[][] = ([
  C3("1262,650 1310,615 1420,590 1500,558 1400,662 1345,668 1322,682 1378,700 1388,748 1345,782 1285,778 1298,748 1348,738 1342,712 1292,706 1260,682"),
  C4("345,770 395,780 418,850 398,920 340,952 282,946 248,920 270,874 320,882 352,850 348,800"),
  C4("0,790 60,755 150,750 218,790 252,860 240,906 212,888 188,830 140,792 82,790 70,862 0,872"),
  C3("1188,800 1242,768 1252,830 1292,862 1342,870 1332,912 1260,908 1200,872 1184,840"),
] as P[][]).map(p => curve(p, 3));
/** The star pool: a round basin and the square swimming corner that sticks out to the north-west. */
const STAR: P = [22640, 9805.5];
const ROUNDPOOL = arc(STAR, 12.8, 0, 345, 30);
const LANES = poly("22625.8,9798.8 22632,9797.4 22637,9794 22633,9806 22643.6,9818 22631.8,9822.8");
/** The square pool among the club houses. */
const VILLAGE_POOL = poly("22585.2,9847.9 22601.9,9860.8 22603.9,9858.1 22602.4,9857 22608.6,9848.9 22591.5,9835.8 22589.8,9837.9 22591.8,9839.4");
/** The two river pools along the long block, traced on the cut 22590..22710 x 9800..9920. */
const A = cut(22590, 9920, 12.5);
const RIVER_W = A("565,420 600,378 655,385 692,420 718,505 768,600 800,682 842,740 880,842 925,882 962,952 1000,1060 1042,1162 1086,1262 1072,1300 1032,1298 988,1180 950,1090 900,1002 848,918 800,880 770,782 730,700 690,640 648,580 618,500 590,470");
const RIVER_E = A("1018,190 1062,170 1102,232 1130,330 1180,420 1222,500 1262,600 1300,662 1340,760 1382,862 1442,962 1472,1060 1442,1108 1392,1050 1340,950 1290,870 1258,800 1232,720 1192,662 1180,580 1140,510 1112,420 1080,330 1048,268");
/** The swim-up pools at the foot of the main house. */
const SWIM: P[][] = [
  poly("22500.5,10016.1 22502.2,10014.1 22502,10010.5 22498.8,10005.1 22497.5,9999.2 22497.6,9994.2 22499.8,9986.4 22503.9,9982.7 22505.5,9975.9 22502,9971.8 22489.6,9991.2"),
  poly("22511,9936 22524,9937.5 22535,9940 22537.5,9934 22532,9927.5 22522,9925.5 22514,9928.5 22510,9932"),
  poly("22545,9944 22552,9950 22561,9951.5 22564,9947 22558,9941 22550,9939.5"),
  poly("22570,9960 22572,9966.5 22584,9973 22594,9975.5 22595,9969 22585,9965 22576,9958"),
  poly("22598,9972 22598,9977.5 22615,9980 22617,9973 22609,9970.5"),
];
/** The water parks: the two landing pools of the slides, the little ones' pool with its ship and the round paddling pool. */
const LAND1 = poly("22494,9668 22500,9661 22507.5,9667 22501.5,9674.3"), LAND2 = poly("22503,9675.6 22509,9668.4 22517,9675 22511,9682");
const KIDS = curve(poly("22496,9728 22503,9729.5 22509,9726 22509.5,9721 22504,9716 22503,9710 22497,9708 22494,9712 22496,9717 22493.5,9723"), 4);
const PADDLE = curve(poly("22486,9731 22493.5,9732.5 22495,9726 22493,9723 22487,9723 22485,9727"), 4);
/** The narrow crescent of water round the beach restaurant. */
const HALF: P = [22722, 9801];
const crescent = (c: P, r0: number, r1: number, from: number, to: number, n = 18): P[] => ccw([...arc(c, r0, from, to, n), ...arc(c, r1, to, from, n)]);
const CRESCENT = crescent(HALF, 27.5, 31.5, 100, 208);

// ---- the courts: the outlines of OpenStreetMap and, where it has none, of the satellite picture -----------------------------------------------
function court(q: string, round: number, inner: number, kind: Court["kind"] = "tennis", fence = 3): Court {
  const p = line(q), side = (i: number) => Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), i = side(0) > side(1) ? 0 : 1, u = unit(p[i], p[i + 1]);
  return { kind, at: centroid(p), u, l: side(i), w: side(1 - i), round, inner, fence };
}
/** Padel: the deep blue boxes of glass between the pines. */
const padel = (at: P, u: P): Court => ({ kind: "padel", at, u, l: 20, w: 10.4, round: C.COBALT, inner: C.COBALT, fence: 3 });
const COURTS: Court[] = [
  // red clay
  court("22542.9,10098.2 22559.2,10106.9 22575.6,10076.3 22559.3,10067.6", C.CLAY, C.CLAY), court("22526.7,10089.5 22510.9,10081 22527.3,10050.4 22543.1,10058.9", C.CLAY, C.CLAY), court("22526.7,10089.5 22542.9,10098.2 22559.3,10067.6 22543.1,10058.9", C.CLAY, C.CLAY),
  court("22551.4,10149.7 22567,10156.9 22581.7,10125.3 22566.2,10118.1", C.CLAY, C.CLAY), court("22566.8,10117.1 22582.4,10124.4 22597.1,10092.8 22581.5,10085.5", C.CLAY, C.CLAY), court("22582.9,10084.1 22598.5,10091.3 22613.2,10059.7 22597.7,10052.5", C.CLAY, C.CLAY),
  court("22600.8,10136.5 22628,10146.9 22633.8,10132.8 22606.7,10122.2", C.CLAY, C.CLAY), court("22605.9,10115.4 22634.3,10130.2 22641.9,10118.1 22612.5,10101.8", C.CLAY, C.CLAY), court("22612.5,10101.8 22619.2,10089.7 22648.6,10106 22641.9,10118.1", C.CLAY, C.CLAY),
  court("22430.7,10068.9 22449.9,10074.3 22460,10037.9 22440.8,10032.5", C.CLAY, C.CLAY), court("22468.2,10079.4 22487,10084.6 22497.2,10047.5 22478.4,10042.3", C.CLAY, C.CLAY),
  court("22333,10068.9 22348.5,10073.3 22358,10039.5 22342.4,10035.1", C.CLAY, C.CLAY), court("22357,10048.8 22372.6,10053.1 22382,10019.4 22366.5,10015", C.CLAY, C.CLAY), court("22374.5,10056.5 22390,10060.8 22399.5,10027.1 22383.9,10022.7", C.CLAY, C.CLAY),
  // red on green
  court("22484.4,10116.4 22499.7,10125.9 22518.3,10095.8 22502.9,10086.4", C.HARD, C.CLAY), court("22509.7,10134.7 22525.6,10144.1 22544,10112.7 22528.1,10103.4", C.HARD, C.CLAY), court("22530.4,10141.2 22545,10149.7 22562.6,10119.4 22548,10111", C.HARD, C.CLAY),
  court("22421.6,10105.5 22439.7,10110.2 22448.4,10076.6 22430.4,10071.9", C.HARD, C.CLAY), court("22438.5,10116 22456.5,10120.7 22465.2,10087.1 22447.2,10082.4", C.HARD, C.CLAY),
  // faded, the colour of sand
  court("22407,10122.3 22437.5,10138.3 22446.1,10122 22415.5,10106", C.TERRACE, C.TERRACE), court("22439.6,10139.3 22470.1,10155.3 22478.6,10139 22448.1,10123", C.TERRACE, C.TERRACE),
  court("22534.3,10042 22549.1,10049.3 22564.8,10017.8 22550,10010.5", C.HARD, C.TERRACE), court("22549.8,10049.7 22564.5,10057 22580.2,10025.5 22565.5,10018.2", C.HARD, C.TERRACE),
  padel([22471.5, 10117], [0.97, 0.24]), padel([22474, 10105.5], [0.97, 0.24]), padel([22477, 10094], [0.97, 0.24]), padel([22490, 10130], [0.47, -0.88]),
  padel([22511, 10154], [0.14, -0.99]), padel([22522.5, 10155.5], [0.14, -0.99]), padel([22534, 10157], [0.14, -0.99]),
  // the courts by the western wall, the basketball court by the slides, the blue hard courts in the pines behind the yard, sand for volleyball
  court("22373.2,9902 22388,9872.5 22402.6,9879.8 22387.8,9909.3", C.HARD, C.HARD), court("22448,9708 22463,9713 22470,9692 22455,9687", C.COBALT, C.COBALT),
  { kind: "basket", at: [22481.5, 9648.5], u: [0.9, 0.44], l: 17, w: 12, round: C.COBALT, inner: C.COBALT, fence: 0 },
  { kind: "volley", at: [22517, 10128], u: [0.47, -0.88], l: 18, w: 12 },
];

// ---- the main house (footprints as OpenStreetMap has them) -----------------------------------------------------------------------------------
const SOUTH = poly("22506.3,9958.5 22528.9,9962.6 22533.4,9963 22535.6,9964.7 22555.4,9982.3 22580.5,9997.8 22589.3,10002 22594,9994.1 22620.7,9999.2 22622.1,9992.1 22619,9991.2 22619.6,9987.3 22594.9,9982 22593.4,9986.9 22589.4,9985.2 22591.9,9980.6 22570.4,9967.9 22566.8,9973.4 22563.2,9970.9 22567.6,9965.6 22548.3,9949.6 22534.6,9944.7 22510.4,9938.3 22507.1,9941.6 22505.4,9950.3 22507.8,9951");
const CURVED = poly("22446.2,9976.9 22454.6,9982.1 22459.2,9975.1 22463.6,9972 22468.9,9973 22478.7,9956.8 22491.6,9945.9 22498.5,9945.3 22499.8,9941.9 22495.5,9935.9 22500.6,9920.6 22508.4,9918.2 22507.8,9912.6 22501.9,9910.7 22497.8,9894.8 22489.7,9889.3 22480.2,9891.9 22481.4,9897.7 22476.5,9899 22480.5,9916.7 22475,9931 22459.7,9944.3 22448.2,9961.3 22452.2,9964.4");
const WEST = poly("22486.9,10025.4 22474.8,9997.1 22469.6,9990.5 22475.1,9985.5 22490,9959.3 22498.5,9964.4 22499.6,9969.6 22485.9,9993.5 22496.1,10018 22494.7,10021.2");
/** Roofs of the long block, traced as seen; the house stands seven metres south of them. */
const BLOCK_N = shifted(poly("22646.8,9894.4 22667,9904.3 22685.3,9866.8 22665.2,9856.9"), -6.5), BLOCK_S = shifted(poly("22667.5,9856.6 22685.1,9865.1 22700.1,9834.3 22682.4,9825.8"), -6.5);

// ---- the club houses: each arm's roof as the satellite saw it, and the bays with their little tiled roofs -------------------------------------
const VA = cut(22495, 9940, 20), VB = cut(22515, 9887, 18.667), VC = cut(22550, 9927, 16.47), VD = cut(22575, 9965, 16.47);
const ARMS: P[][] = [
  VA("108,690 290,742 440,648 750,720 930,580 960,420 1210,275 1400,325 1400,500 1300,480 1200,430 1130,470 1100,590 1050,600 1050,690 975,730 975,780 870,840 790,860 720,850 700,870 540,860 520,790 420,870 370,885 250,870 235,930 80,880"),
  VB("260,40 340,0 560,0 600,60 690,110 650,160 640,350 610,420 690,470 660,560 720,600 690,640 800,680 780,730 970,770 1000,740 1080,760 1090,800 1210,870 1190,960 1250,990 1230,1040 1260,1060 1230,1240 1120,1230 1100,1280 1070,1260 1080,1170 950,1150 960,1090 890,1080 910,940 850,930 810,980 700,1000 590,940 560,860 640,820 580,800 480,860 420,760 360,700 360,590 310,590 340,420 430,430 430,220 320,220 310,150 260,130"),
  VC("330,40 420,0 520,0 640,70 620,140 720,230 700,290 830,390 810,450 920,550 900,600 1080,650 1100,620 1160,630 1170,660 1290,720 1280,790 1330,810 1300,880 1320,1000 1220,1030 1200,1080 1170,1070 1170,1000 1110,990 1090,940 1010,910 1040,810 860,800 750,810 750,730 640,730 660,640 600,620 600,550 540,560 540,470 490,470 500,390 440,380 470,290 420,290 440,180 350,190 300,140"),
  VD("390,95 495,125 480,165 750,215 740,250 670,250 630,290 590,270 560,330 500,310 420,310 370,320 340,400 300,430 280,500 230,520 240,570 150,600 80,640 0,700 0,520 70,470 180,390 220,250 410,140"),
  VD("690,290 780,245 860,290 850,345 1090,420 1100,370 1170,400 1240,450 1280,470 1260,540 1320,570 1290,640 1330,650 1310,690 1240,690 1210,750 1200,820 1150,880 1140,900 1090,870 1110,750 1050,740 1070,650 1010,650 1000,580 860,540 780,520 760,440 720,390"),
];
const BAYS: P[][] = [
  ...["150,800 215,800 220,880 120,870", "380,750 430,760 450,840 390,860", "550,760 625,775 630,870 520,860", "880,700 950,690 980,760 900,800", "1030,505 1110,530 1085,620 1010,580", "1140,410 1215,390 1245,470 1160,500", "1325,395 1400,400 1400,500 1300,480"].map(VA),
  ...["270,20 355,30 335,150 262,140", "600,75 690,110 670,160 590,135", "575,235 650,255 620,350 555,330", "600,445 695,480 680,555 585,530", "710,630 800,670 780,725 700,685", "380,575 470,590 440,700 360,695", "490,750 550,760 530,850 480,840", "600,895 715,925 690,975 595,950", "820,880 890,885 865,975 805,950", "920,970 1000,985 975,1085 900,1075", "1085,1175 1125,1180 1110,1270 1065,1260"].map(VB),
  ...["565,40 640,70 625,140 540,110", "370,160 440,175 410,275 345,260", "760,360 835,395 810,450 735,430", "575,465 635,490 600,590 535,575", "850,515 920,550 900,600 830,575", "760,755 845,775 835,815 750,800", "965,735 1010,750 990,825 930,805", "1030,825 1100,835 1080,915 1015,900", "1180,990 1215,995 1200,1075 1165,1065"].map(VC),
  ...["275,335 335,350 320,410 255,385", "365,235 420,225 450,300 370,325", "520,225 585,235 585,320 495,300", "150,490 205,470 245,540 180,575", "690,350 760,330 780,380 725,435", "830,270 885,260 905,330 860,345", "880,440 930,450 925,535 840,520", "1020,560 1095,575 1060,660 1005,650", "1155,385 1215,410 1230,455 1180,450", "1165,750 1205,750 1195,825 1155,820", "1255,540 1320,570 1290,605 1250,580"].map(VD),
];
/** The pale little pyramids over the stair turrets at the ends of the arms. */
const TURRETS: P[][] = [VB("1140,1130 1225,1140 1175,1215 1130,1200"), VC("1240,950 1320,955 1290,1040 1230,1030"), VD("1240,710 1300,715 1285,780 1225,770")];
/** The long ridge roofs over the arms' middles. */
const RIDGES: P[][] = [VB("425,230 510,240 440,440 380,420"), VB("590,720 990,800 965,880 575,790"), VC("740,590 1085,640 1080,690 735,645"), VD("855,355 875,330 1085,375 1070,430")];
/** How far the club houses stand south of their roofs as seen. */
const DOWN = -5;

// ---- the water parks' and the beach's pieces --------------------------------------------------------------------------------------------------
/** The boarded platform at the end of the pier, and the gangway to it. */
const PLATFORM = poly("22610,9636 22628,9651 22643,9659.5 22658,9637.6 22628,9617"), GANGWAY = line("22600,9687 22628,9651");
/** The little platforms with their plunge baskets at its corners. */
const PLUNGE: P[][] = [[22610, 9635], [22646, 9661], [22658.5, 9645], [22622, 9618.5]].map(([x, y]) => rect([x, y], [0.83, 0.55], 5.4, 4.6));
/** The big house with the red roof by the star pool, and the pavilion of four red pyramids before it. */
const DINING = poly("22604,9771 22622,9779.5 22624,9776 22638,9783.5 22650,9761.5 22620,9743.5");
/** Where nothing grows of itself: every house, so that no crown from the satellite stands on a roof. */
const BUILT: P[][] = [SOUTH, CURVED, WEST, BLOCK_N, BLOCK_S, ...ARMS.map(a => shifted(a, DOWN)), DINING];
/** Lawns the satellite shows bare of trees: the two club house courts, west of the star pool, before the eastern restaurant. */
const BARE: P[][] = [poly("22590,9912 22600,9936 22615,9940 22628,9928 22634,9912 22620,9896 22604,9900"), poly("22541,9896 22552,9908 22564,9902 22566,9888 22556,9880 22546,9884"), poly("22588,9760 22605,9762 22614,9788 22612,9812 22600,9826 22590,9812 22592,9790")];

/** Loungers in pairs under a sunshade at single places. */
function shades(s: Stage, l: P[], colour: number, to: P = [0.5, -0.87]) { l.forEach((q, i) => s.shade(q, to, "round", colour, 4100 + i * 7)); }

/** White balcony slabs with glass before every storey of the faces that look our way. */
function balconies(s: Stage, p: P[], z: number, floors: number, fh: number, rail: number = 0xdfe9ea) {
  const { box, plain } = s;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), o: P = [u[1], -u[0]];
    if (o[1] > -0.2 || l < 6) return;
    const at = (t: number, d: number): P => [a[0] + u[0] * t + o[0] * d, a[1] + u[1] * t + o[1] * d];
    for (let f = 1; f < floors; f++) {
      const h = z + f * fh;
      box(...at(l / 2, 0.45), u, l - 1.4, 0.9, h - 0.1, h + 0.14, plain(WHITE));
      box(...at(l / 2, 0.85), u, l - 1.4, 0.1, h + 0.14, h + 0.95, plain(rail, rail, { airy: true }));
    }
  });
}

/** The main house's fronts: salmon piers from the ground up, a white balcony in every bay between them and a white round arch over the upper floor. */
function arcades(s: Stage, p: P[], z: number, floors: number, fh: number) {
  const { box, plain } = s;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), o: P = [u[1], -u[0]];
    if (o[1] > -0.2 || l < 5) return;
    const n = Math.max(1, Math.round(l / 3.6)), w = l / n, at = (t: number, d: number): P => [a[0] + u[0] * t + o[0] * d, a[1] + u[1] * t + o[1] * d];
    for (let k = 0; k <= n; k++) box(...at(Math.min(Math.max(k * w, 0.3), l - 0.3), 0.4), u, 0.55, 0.8, z - 0.5, z + floors * fh, plain(SALMON));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) * w, top = z + floors * fh;
      for (let f = 1; f < floors; f++) { box(...at(t, 0.35), u, w - 0.8, 0.7, z + f * fh - 0.1, z + f * fh + 0.12, plain(WHITE)); box(...at(t, 0.65), u, w - 0.8, 0.1, z + f * fh + 0.12, z + f * fh + 0.85, plain(0xcfdfe2, 0xf4f8f8, { airy: true })); }
      for (const [e, h] of [[0.5, 1.15], [0.34, 0.75], [0.14, 0.55]]) for (const side of [-1, 1]) box(...at(t + side * e * (w - 0.8), 0.5), u, 0.22 * (w - 0.8), 0.2, top - h, top - h + 0.28, plain(CREAM, CREAM, { neon: 0x8a5a30 }));
      if (k % 2 === 0) box(...at(t, 0.3), u, 1.2, 0.2, z + 0.2, z + 0.55, plain(0xb9563c, 0xb9563c, { neon: 0xd88a40 }));
    }
  });
}

/** An octagon round a point. */
const octagon = (c: P, r: number): P[] => arc(c, r, 22.5, 337.5, 7);

export const megasaray: Resort = {
  name: "Megasaray Club Belek", zone: ZONES.megasaray,
  // the terraces the pools lie on
  decks: [
    { p: poly("22514,9708 22570,9712 22576,9796 22530,9800 22510,9770"), z: 4.4 },
    { p: poly("22474,9650 22522,9655 22524,9700 22516,9740 22480,9735 22466,9700"), z: 3.8 },
    { p: poly("22612,9786 22622,9822 22646,9832 22660,9815 22660,9790 22644,9785"), z: 4.2 },
    { p: poly("22574,9846 22600,9866 22620,9838 22594,9820"), z: 5.3 },
    { p: poly("22630,9885 22660,9915 22715,9830 22690,9808"), z: 4.8, out: 5 },
  ],
  pools: [
    { p: MAIN }, ...ARMS_OF_MAIN.map(p => ({ p, rim: 0.6, bathers: false })), { p: ROUNDPOOL, c: C.AZURE, rim: 1.1 }, { p: LANES, c: C.COBALT, rim: 0.6, bathers: false }, { p: VILLAGE_POOL, c: C.SPRING },
    { p: RIVER_W }, { p: RIVER_E }, ...SWIM.map(p => ({ p, rim: 0.9 })),
    { p: LAND1, c: C.SPRING }, { p: LAND2, c: C.SPRING }, { p: KIDS, c: C.AZURE }, { p: PADDLE, c: C.AZURE, rim: 0.9 }, { p: CRESCENT, bathers: false },
    // the fountain in the turning circle at the door
    { p: arc([22438.6, 9996], 5.6, 0, 340, 18), c: C.POND, rim: 1.2, bathers: false },
  ],
  courts: COURTS,
  lots: [
    // cars along the drive and in the strip by the road
    { l: [[22419, 10027], [22427, 10006]], full: 0.8 }, { l: [[22427.5, 10022], [22432, 10010]], full: 0.6 }, { l: [[22397, 10116], [22413, 10124]], full: 0.8 }, { l: [[22416, 10126], [22433, 10135]], full: 0.5 }, { l: [[22441, 10006], [22451, 10001]], full: 0.6 },
    { l: [[22417.5, 10024], [22423, 9996]], full: 0.7 }, { l: [[22423.5, 9990], [22428, 9978]], full: 0.6 }, { l: [[22413.5, 10046], [22419.5, 10031]], full: 0.6 }, { l: [[22408, 10058], [22412, 10048]], full: 0.4 },
  ],
  edges: [
    // the eastern wall and its hedge, the western wall, the fence along the road
    { l: line("22737.5,9780.2 22700,9867 22668,9942 22650,9990 22636,10040 22636,10100 22634,10150 22627,10176"), kind: "wall", h: 2, c: 0xd9d0c0 },
    { l: line("22734.5,9783 22697,9868 22665,9943 22647,9990 22633,10040"), kind: "hedge", h: 2.4, w: 2 },
    { l: line("22347,10107 22423.6,10140 22500,10167 22552,10182 22627,10176"), kind: "fence", h: 2.2 },
    { l: line("22478,9641 22445,9700 22412,9790 22382,9860 22350,9960 22320,10074"), kind: "wall", h: 1.8, c: 0xd6cdbd },
    // the fences round the clay, between the blocks
    { l: line("22545.5,10166 22584,10085 22614,10026"), kind: "fence", h: 3.4, c: 0x3f5a4c },
    // the white wall along the head of the beach
    { l: line("22525,9648 22532,9655 22551,9659.5"), kind: "wall", h: 0.9, c: WHITE }, { l: line("22553,9661 22580,9678 22598,9688"), kind: "wall", h: 0.9, c: WHITE }, { l: line("22604,9693 22622,9702 22645,9716"), kind: "wall", h: 0.9, c: WHITE },
    { l: line("22661,9739 22670,9741 22682,9746 22690,9753 22697,9757"), kind: "wall", h: 1, c: WHITE },
  ],
  fields: [
    // straw sunshades on the sand, in the blocks the satellite shows
    { p: poly("22559,9662 22596,9686 22605,9678 22569,9648"), u: [0.82, 0.57], dx: 3.5, dy: 3.7, kind: "thatch", c: STRAW },
    { p: poly("22603,9688 22617,9701 22628,9687 22616,9677"), u: [0.82, 0.57], dx: 3.5, dy: 3.7, kind: "thatch", c: STRAW },
    { p: poly("22627,9699 22642,9712 22654,9699 22640,9689"), u: [0.82, 0.57], dx: 3.5, dy: 3.7, kind: "thatch", c: STRAW },
    { p: poly("22664,9727 22677,9744 22697,9754 22710,9739 22682,9718"), u: [0.84, 0.54], dx: 3.6, dy: 3.8, kind: "thatch", c: STRAW },
    { p: poly("22655,9724 22661,9731 22671,9720 22665,9714"), u: [0.84, 0.54], dx: 3.4, dy: 3.4, kind: "thatch", c: STRAW },
    { p: poly("22645,9707 22649,9712 22665,9723 22668,9718 22652,9707"), u: [0.84, 0.54], dx: 2.2, dy: 5, kind: "bare" },
    // white parasols on the lawn between the palms and the beach, loungers only further back
    { p: poly("22592,9698 22604,9722 22622,9728 22616,9706 22598,9694"), u: [0.82, 0.57], dx: 5.6, dy: 6, c: 0xf1ede2, full: 0.55 },
  ],
  piers: [{ p: PLATFORM }, ...thick(GANGWAY, 4, false).map(p => ({ p })), ...PLUNGE.map(p => ({ p, rail: true }))],
  lamps: [
    line("22422,10028 22432,10040 22470,10030 22520,10028 22546,10012 22583,10021 22620,10023 22645,10000"), line("22735,9797 22705,9783 22690,9763 22673,9751 22655,9747 22640,9775"),
    line("22655,9820 22640,9860 22629,9895 22660,9912 22657,9950"), line("22590,9712 22592,9750 22598,9775 22607,9786"), line("22482,9891 22470,9885 22490,9860 22495,9830 22515,9805 22550,9800 22575,9795 22600,9828"),
    line("22480,9640 22500,9700 22480,9745 22455,9785 22430,9830"), line("22550,9930 22570,9940 22600,9962"),
    line("22524,9720 22522,9775 22545,9799 22574,9790 22573,9735 22556,9709"), line("22484,9652 22505,9660 22522,9678 22520,9704"), line("22536,9893 22546,9868 22566,9860"), line("22592,9918 22610,9928 22627,9920"), line("22626,9785 22660,9792 22664,9820"), line("22578,9848 22600,9866 22622,9840"),
  ],
  palmRows: [
    // palms in files: east of the main pool, down the lawn, along the beach walk, round the star pool's garden
    line("22574,9795 22575,9760 22569,9730 22566,9712"), line("22581,9800 22589,9775 22594,9748"), line("22578,9716 22586,9745 22586,9758"), line("22595,9716 22600,9732"),
    line("22648,9752 22690,9764 22700,9779"), line("22655,9762 22690,9775"), line("22652,9772 22692,9790"), line("22662,9785 22688,9800"), line("22664,9797 22686,9812"), line("22660,9810 22674,9822"),
    line("22470,9752 22455,9800 22437,9838"), line("22500,9802 22530,9803 22562,9798"), line("22505,9880 22528,9870"), line("22556,9688 22575,9700"),
  ],
  palms: line("22546,9757 22549,9754 22544.5,9754 22505,9758 22508,9750 22520,9700 22505,9790 22498,9797 22510,9822 22503,9840 22513,9850 22519,9861 22508,9866 22495,9853 22565,9905 22571,9890 22580,9872 22563,9870 22558,9857 22570,9858 22580,9855 22569,9841 22575,9832 22617,9846 22626,9850 22612,9826 22604,9818 22572,9813 22588,9804 22640,9915 22648,9922 22605,9934 22614,9925 22644,9884 22643,9868 22631,9908 22601,9899 22612,9903 22558,9935 22575,9943 22520,9915 22512,9920 22660,9940 22667,9925 22642,9966 22634,9947 22468,9862 22482,9848 22488,9873 22432,9866 22440,9874"),

  tree(x, y, r, k) {
    if (BUILT.some(p => inside(p, x, y)) || BARE.some(p => inside(p, x, y))) return null;
    // the slides, the children's pools and the main pool's terrace stay open
    if ((x > 22466 && x < 22524 && y > 9650 && y < 9740) || inside(MAIN, x, y) || Math.hypot(x - STAR[0], y - STAR[1]) < 22) return null;
    // stone pines among the courts and along the western edge, palms in the gardens by the sea
    if (y > 10005) return r > 1.2 ? "pine" : "bush";
    if (x < 22440) return k < 0.75 ? "pine" : "leaf";
    if (y < 9830) return k < 0.3 ? null : k < 0.75 ? "palm" : k < 0.88 ? "leaf" : "pine";
    return k < 0.36 ? null : k < 0.6 ? "palm" : k < 0.74 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    // lawns over the whole ground; under the tennis pines the earth is bare and green by turns
    paint(ZONES.megasaray, C.LAWN);
    paint(poly("22322,10076 22400,10128 22480,10168 22560,10186 22630,10178 22636,10050 22622,10023 22584,10020 22546,10010 22525,10030 22430,10030 22422,10032 22398,10018 22345,10030"), C.GRASS);
    // the beach, boards and walks of white tiles across the sand
    paint(poly("22478,9640 22505,9646 22525,9646 22532,9655 22553,9660 22600,9689 22646,9717 22662,9739 22684,9746 22697,9758 22712,9764 22735,9778 22752,9786 22800,9715 22700,9620 22600,9590 22502,9585"), C.SAND);
    paint(poly("22697,9758 22712,9750 22745,9775 22736,9784 22722,9779 22708,9778"), C.LAWN);
    for (const l of ["22556,9655 22556,9648", "22600,9690 22612,9672", "22621,9696 22633,9680", "22643,9715 22655,9701", "22662,9738 22671,9724", "22697,9753 22741,9777", "22707,9747 22714,9762", "22718,9755 22724,9771", "22731,9763 22737,9777", "22714,9747 22742,9764"]) way(line(l), 1.6, C.MARBLE);
    // the service road behind the western wall, the drive from the gate with its turning circle
    way(line("22484,9643 22461,9688 22447,9718 22425,9778 22399,9856 22374,9928"), 4.2, C.PAVERS);
    way(line("22396.6,10136.3 22401.8,10097.8 22404.2,10080.1 22419.8,10031.6 22427.5,10015 22438,9998"), 7.5, C.TARMAC);
    paint(arc([22438.6, 9996], 12.6, 0, 350, 30), C.TARMAC); ring(arc([22438.6, 9996], 7.8, 0, 350, 24), 1.4, C.MARBLE);
    way(line("22422,10031 22400,10021 22382,10008 22382,10001 22398.5,9970.7 22405,9960"), 4, C.CONCRETE);
    // the brick-red paving before the door, round the amphitheatre and the café
    paint(poly("22448,9982 22443,9958 22456,9936 22470,9920 22471,9902 22455,9886 22472,9868 22480,9880 22494,9884 22501,9897 22508,9911 22502,9928 22488,9952 22470,9975 22456,9990"), C.RUSSET);
    paint(poly("22446,9894 22464,9891 22470,9915 22458,9932 22449,9931"), C.TERRACE); paint(poly("22476,9842 22490,9846 22492,9866 22480,9872 22477,9860"), C.TERRACE);
    // the walks of red brick through the gardens (OpenStreetMap's and the satellite's)
    const walks = [
      "22419.8,10031.6 22501,10029.4 22525.3,10029.3 22540.8,10021.5 22549.5,10006.3 22583.8,10020.9 22603.3,10022.6 22621.2,10022.8 22637.6,10016.2 22646.6,9996.7",
      "22646.6,9996.7 22657,9960 22668,9928 22682,9896 22700,9860 22716,9824 22729,9800", "22525.3,10029.3 22528,10037 22539,10050 22548,10058 22565,10064.4 22583.7,10071.5", "22565,10064.4 22586.6,10021.2",
      "22736,9797 22705,9783 22692,9765 22679,9754 22663,9750.5 22654,9746 22637,9774.6 22645,9788.8", "22654,9746 22661,9734", "22651.7,9820 22647.8,9824.6 22638,9825.5 22627,9822 22621.4,9806 22624,9797 22645,9788.8",
      "22607,9784.4 22614.5,9813.5 22625,9827.4 22630.5,9832 22637.4,9859.5 22638.8,9870.6 22633,9883 22628.4,9901 22638,9907 22651,9906 22662,9914 22665,9922 22657,9956.6 22632,9955 22609,9962 22595,9963 22568,9940 22550.5,9929 22539,9921.7 22529,9916.5 22509,9921 22499,9934 22501,9946 22491.6,9953.5",
      "22628.4,9901 22626,9927", "22591,9927 22604,9915 22616,9909 22627,9907", "22616,9909 22612,9895.5", "22637.4,9859.5 22624,9848 22608,9834 22597,9825 22590.7,9815 22573,9797",
      "22624,9848 22602.5,9871.5 22588,9869.5 22573,9874", "22549,9896 22564,9891 22574,9881 22570,9870 22552.5,9868.6", "22565,9867 22563,9850",
      "22480,9895 22490,9878 22497,9866 22500,9848 22508,9835 22507,9822 22512,9812 22522,9806 22545,9803 22560,9806 22573,9797", "22541,9800 22570,9803 22590,9815",
      "22614,9722 22590,9713 22580,9700 22572,9695", "22590,9713 22593,9735 22600,9752 22600,9768 22607,9784", "22600,9752 22612,9755 22620,9746",
      "22474,9650 22492,9653 22523,9678 22535,9690 22556,9697 22580,9700",
    ];
    for (const l of walks) way(line(l), 2.6, C.RUSSET);
    // the gravel paths that wander through the western garden and the club houses' courts
    for (const l of ["22495,9879 22503,9874 22515,9871 22525,9867", "22484,9844 22492,9846 22500,9842 22508,9840", "22530,9818 22538,9813 22545,9815 22552,9819", "22558,9893 22562,9884 22568,9878 22571,9872"]) way(line(l), 1.5, C.PATH);
    // terraces round the pools
    paint(poly("22516,9716 22529,9712 22563,9710 22572,9732 22574,9790 22566,9797 22530,9797 22522,9780 22509,9771 22512,9763 22524,9744"), C.SLATE);
    for (const l of ["22524,9720 22568,9720", "22520,9728 22569,9728", "22520,9736 22570,9736", "22516,9752 22571,9752", "22520,9760 22572,9760", "22524,9768 22572,9768", "22526,9776 22573,9776", "22528,9784 22573,9784", "22528,9791 22570,9791", "22524,9716 22530,9796", "22534,9712 22540,9797", "22544,9712 22550,9797", "22554,9710 22560,9797", "22563,9712 22570,9796"]) way(line(l), 0.3, C.MARBLE);
    paint(arc([22636, 9807], 22.5, 0, 350, 36), C.TERRACE); ring(arc(STAR, 17, 0, 350, 32), 0.5, C.RUSSET);
    paint(poly("22576,9846 22600,9863.5 22618,9838.5 22594,9821.5"), C.PATH);
    // the water parks: zigzag tiles under the slides, rubber reds round the little ones, their play yards
    paint(poly("22470,9688 22484,9656 22494,9652 22524,9680 22522,9700 22506,9704 22488,9712"), C.PLAZA);
    paint(poly("22480,9732 22500,9702 22516,9706 22522,9712 22508,9746 22495,9742"), C.OCHRE); paint(poly("22484,9730 22500,9705 22514,9709 22518,9713 22505,9740 22495,9738"), C.TERRACE);
    paint(poly("22466,9758 22484,9771 22491,9759 22473,9747"), C.TERRACE); paint(poly("22474,9745 22490,9756 22501,9737 22488,9730"), C.TERRACE);
    paint(poly("22470,9759 22482,9767 22485,9762 22473,9754"), C.HARD);
    for (let j = 0; j < 17; j++) way(Array.from({ length: 30 }, (_, i): P => [22468 + i * 2, 9650 + j * 3.6 + (i % 2) * 1.6]), 0.55, C.SLATE);
    paint(poly("22522,9700 22546,9712 22540,9726 22516,9712"), C.RUSSET);
    // mini golf under the orange tube
    paint(poly("22462,9716 22470,9697 22484,9700 22478,9720"), C.LAWN);
    for (const l of ["22466,9712 22474,9716", "22469,9704 22476,9709", "22473,9699 22481,9703", "22476,9713 22480,9717"]) way(line(l), 1.1, C.PITCH);
    // round the slides' walk and the basketball court
    way(line("22470,9752 22480,9730 22488,9714 22494,9706 22505,9703 22522,9700 22528,9692"), 3.6, C.RUSSET);
    // the courtyard of the drying yard by the eastern block, the beach restaurant's forecourt with its little fountain
    paint(arc(HALF, 26.5, 90, 215, 20).concat([[22724, 9786], [22733, 9810], [22727, 9822]]), C.CONCRETE);
    paint(poly("22724,9782 22729,9797 22735,9800 22744,9787 22736,9780"), C.RUSSET); paint(arc([22734, 9789.5], 3.6, 0, 340, 14), C.MARBLE);
    // the strips of the tennis blocks and the sandy court
    paint(poly("22502,10166 22536,10170 22541,10163 22507,10158"), C.RUSSET); paint(poly("22504,10126 22512,10139 22526,10135 22530,10122 22517,10118"), C.SAND);
    way(line("22545,10168 22583,10088 22616,10024"), 2.4, C.RUSSET); way(line("22614,10160 22632,10120 22647,10092"), 3, C.PATH);
    way(line("22431,10078 22455,10062 22474,10056 22498,10031"), 2.4, C.RUSSET);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, plain, canopy, slats, parasol, table, crowd, palm, bush, hedge, board, tree, rail, cabin, person, shade, on } = s, kit = parkKit(s);
    const ground = (p: P[]) => heightAt(...centroid(p));
    /** A house: walls from a little under the ground, a roof of its own kind. */
    const house = (p: P[], h: number, o: Parameters<typeof prism>[3], z = ground(p)) => { prism(ccw(p), z - 1.5, z + h, { wc: CREAM, ...o }); return z; };
    /** A tiled or leaden roof with a pale cornice, laid on walls that end at `z`. */
    const lid = (p: P[], z: number, rc: number, slope = 0.45, wc = WHITE) => prism(ccw(p), z, z + 0.45, { wc, rc, roof: Roof.HIP, slope, wall: Wall.PLAIN });
    /** A pergola chequered in two colours, on thin posts: the trademark of the pool terraces. */
    const pergola = (p: P[], u: P, a = 0xf3ead9, b = 0xd9b9a4, h = 2.8) => {
      const q = ccw(p), m = centroid(q), z = heightAt(...m), n: P = [-u[1], u[0]], far = Math.max(...q.map(w => Math.hypot(w[0] - m[0], w[1] - m[1])));
      for (const w of q) rod(w, heightAt(...w) - 0.2, w, z + h, 0.09, 0xbfa98e);
      for (let i = -Math.ceil(far / 1.15); i * 1.15 <= far; i++) for (let j = -Math.ceil(far / 1.15); j * 1.15 <= far; j++) { const x = m[0] + u[0] * i * 1.15 + n[0] * j * 1.15, y = m[1] + u[1] * i * 1.15 + n[1] * j * 1.15; if (inside(q, x, y)) box(x, y, u, 1.12, 1.12, z + h, z + h + 0.18, plain((i + j) & 1 ? a : b)); }
    };

    // ---- the pools are lit from under the water at night: a sheet of their own colour that shines -------------------------------------------
    for (const [p, c] of [[MAIN, 0x4fc9dc], ...ARMS_OF_MAIN.map(q => [q, 0x4fc9dc]), [RIVER_W, 0x4fc9dc], [RIVER_E, 0x4fc9dc], ...SWIM.map(q => [q, 0x4fc9dc]), [ROUNDPOOL, 0x8fc6e6], [LANES, 0x5075c4], [VILLAGE_POOL, 0x4bb9b8], [LAND1, 0x4bb9b8], [LAND2, 0x4bb9b8], [KIDS, 0x8fc6e6], [PADDLE, 0x8fc6e6], [CRESCENT, 0x4fc9dc]] as [P[], number][]) { const q = ccw(p), z = ground(q); prism(q, z - 0.3, z + 0.01, plain(c, c, { neon: 0x1d52b8 })); }

    // ---- the main house: salmon walls of arched balconies, four storeys under red tiles ------------------------------------------------------
    {
      const z = heightAt(22545, 9962);
      for (const [p, fl] of [[SOUTH, 4], [WEST, 4], [CURVED, 4]] as [P[], number][]) {
        const top = z + fl * 3.3 + 0.4;
        prism(p, z - 1.5, top, { wall: Wall.PALACE, floor: 3.3, wc: SALMON }); lid(p, top, TILE, 0.46);
        arcades(s, p, z, fl, 3.3);
      }
      // the two octagon towers with their leaden hats, rising over the curved wing
      for (const c of [[22496, 9941], [22504, 9915]] as P[]) { const q = octagon(c, 5.4); prism(q, z - 1, z + 17.5, { wall: Wall.PALACE, floor: 3.4, wc: SALMON }); lid(q, z + 17.5, 0x8d8880, 0.75, CREAM); rod(c, z + 21, c, z + 24, 0.14, DARKGREY); }
      // the pale tower between the halves of the south wing, its crown of white frames; a red-capped one further east; the white stair tower of the west wing
      { const q = rect([22539.5, 9951], [0.85, 0.53], 9.4, 9); prism(q, z - 1, z + 18.5, { wall: Wall.PALACE, floor: 3.4, wc: CREAM }); prism(offset(q, 0.3), z + 18.5, z + 19, { wc: WHITE, rc: FLAT }); const c = rect([22538.5, 9953], [0.85, 0.53], 5, 5); prism(c, z + 19, z + 21.6, { wall: Wall.PLAIN, wc: WHITE, rc: 0xe3dccc }); for (const w of c) rod(w, z + 21.6, w, z + 23.2, 0.12, WHITE); slats(c, 23.2 + z - heightAt(...centroid(c)), WHITE, 1.3); }
      { const q = rect([22589.5, 9992], [0.85, 0.53], 9, 11); prism(q, z - 1, z + 17, { wall: Wall.PALACE, floor: 3.4, wc: CREAM }); lid(q, z + 17, TILE, 0.4); }
      for (const [c, l, w, h] of [[[22479.5, 9989], 10, 9, 17.5], [[22474.5, 9991], 5, 6, 19.5]] as [P, number, number, number][]) { const q = rect(c, [0.9, -0.43], l, w); prism(q, z - 1, z + h, { wall: Wall.SCHOOL, floor: 3.3, wc: WHITE, rc: 0xe6e0d2 }); }
      // dormers and lift houses on the red roofs
      for (const [x, y, h] of [[22519, 9952, 19], [22553, 9962, 19], [22606, 9990, 17.8], [22486, 9975, 18.5], [22485, 10008, 18], [22470, 9950, 18]]) box(x, y, [0.85, 0.53], 1.8, 1.6, z + h - 2.5, z + h, plain(CREAM, 0x8d8880));
      // the door under its arcade, towards the turning circle
      { const q = rect([22455.5, 9972], [0.53, -0.85], 14, 7); canopy(q, 4.6, TILE, { roof: Roof.HIP, slope: 0.4 }, CREAM); }
      // the loungers' decks at the water's edge below the south wing
      for (const [a, b] of [[[22512, 9938], [22534, 9942]], [[22573, 9967], [22592, 9977]], [[22599, 9979], [22614, 9981]]] as [P, P][]) walk([a, b], 3, 1, (x, y, dx, dy) => { box(x, y, [dx, dy], 1.9, 0.7, z + 0.1, z + 0.5, plain(0x6f625a, WHITE)); if (hash(Math.round(x), Math.round(y), 4301) < 0.35) parasol([x + 1.3, y + 0.3], 0xb8332c, 1.2); });
    }

    // ---- the club houses: arms of flat terraces with white parapets, bays in green, orange, red and brick under little tiled roofs -----------
    ARMS.forEach((arm, i) => {
      const p = shifted(arm, DOWN), z = ground(p), h = 6.6;
      prism(p, z - 1.5, z + h, { wall: Wall.SCHOOL, floor: 3.1, wc: [TERRA, SAGE, BRICK, 0xc9805a, SAGE][i] });
      prism(offset(p, 0.18), z + h, z + h + 0.3, { wc: WHITE, rc: FLAT, seed: 4400 + i });
      // the second white parapet that runs round inside the first
      { const q = offset(p, -1.7); walk([...q, q[0]], 1.5, 0.7, (x, y, dx, dy, at) => { if (hash(i, Math.round(at / 7.5), 4404) < 0.6 && inside(p, x, y)) box(x, y, [dx, dy], 1.56, 0.3, z + h + 0.3, z + h + 0.75, plain(WHITE)); }); }
      // things on the terraces: little frames, sunshades, air machines
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), inner = offset(p, -2.4);
      for (let k = 0, put = 0; k < 400 && put < 30; k++) { const x = Math.min(...xs) + hash(i, k, 4401) * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + hash(i, k, 4402) * (Math.max(...ys) - Math.min(...ys)); if (!inside(inner, x, y)) continue; put++; const w = hash(i, k, 4403); if (w < 0.35) box(x, y, [0.85, 0.53], 1.6, 1.1, z + h, z + h + 1.2, plain(0xd9d6cf, 0xb9bec1)); else if (w < 0.6) box(x, y, [0.53, -0.85], 2.4, 2, z + h + 1.6, z + h + 1.8, plain(WHITE, 0xe9e2d4)); else if (w < 0.75) turn(x, y, [[z + h, 0.1], [z + h + 1.4, 0.1], [z + h + 1.9, 1.2], [z + h + 2.2, 0.1]], 0xd9a066); }
    });
    BAYS.forEach((bay, i) => {
      const p = shifted(bay, DOWN), c = centroid(p), q = ccw(p.map(([x, y]): P => [c[0] + (x - c[0]) * 1.12, c[1] + (y - c[1]) * 1.12])), z = heightAt(...c), k = Math.floor(hash(i, 4411) * 5), h = 8.3 + (hash(i, 4412) < 0.3 ? 1.2 : 0);
      prism(q, z - 1.5, z + h, { wall: Wall.SCHOOL, floor: 3.1, wc: [SAGE, TERRA, DEEPRED, BRICK, SAGE][k] }); lid(q, z + h, TILE, 0.42);
      // a white-slabbed balcony before the upper storey, a striped awning or a sunshade on the grass before some
      const front = Math.min(...q.map(w => w[1]));
      if (i % 2 === 0) { box(c[0], front - 0.5, [1, 0], 3.2, 1.1, z + 3.05, z + 3.3, plain(WHITE)); box(c[0], front - 1, [1, 0], 3.2, 0.1, z + 3.3, z + 4.2, plain(0xdfe9ea, 0xdfe9ea, { airy: true })); }
      box(c[0] - 1, front - 0.15, [1, 0], 0.4, 0.2, z + 2.3, z + 2.65, plain(0xf0e0c0, 0xf0e0c0, { neon: 0xffc870 }));
      if (i % 3 === 0) parasol([c[0] + 2.6, front - 3], [0x2f8fb0, 0xd9752f, 0xf0e6d2][i % 3 === 0 ? (i / 3) % 3 : 0], 1.2);
    });
    for (const r of RIDGES) { const p = shifted(r, DOWN), z = ground(p); prism(p, z + 6.6, z + 8, { wc: 0xd99a78, rc: TILE, roof: Roof.HIP, slope: 0.5 }); }
    for (const t of TURRETS) { const p = shifted(t, DOWN), z = ground(p); prism(p, z - 1, z + 9.4, { wall: Wall.SCHOOL, floor: 3.1, wc: SAGE }); prism(ccw(p), z + 9.4, z + 9.8, { wc: WHITE, rc: 0xe0cdb0, roof: Roof.HIP, slope: 0.8 }); }
    // outside stairs of wood up the gable ends
    for (const [x, y, ux, uy] of [[22501, 9891, 0.2, -1], [22584, 9813, 0.3, -1], [22631, 9852, 0.4, -0.9], [22648, 9912, 0.5, -0.86], [22534, 9828, 0, -1]] as [number, number, number, number][]) { const u = unit([0, 0], [ux, uy]), z = heightAt(x, y); for (let k = 0; k < 8; k++) box(x + u[0] * k * 0.55, y + u[1] * k * 0.55, u, 0.6, 1.5, z + 3 - k * 0.38, z + 3.25 - k * 0.38, plain(0x8f6f52, 0xb89670)); box(x, y, u, 0.2, 0.2, z, z + 3.1, plain(0x8f6f52)); }
    // the courts of the club houses: hedges that wind through them, hammocks in yellow and orange on the grass
    for (const l of ["22534,9896 22541,9893 22546,9896 22555,9900 22561,9899 22566,9893 22571,9886", "22532,9880 22540,9873 22544,9866 22547,9856", "22591,9917 22598,9918 22604,9920 22612,9925 22620,9923 22628,9928", "22569,9878 22576,9871 22584,9866 22590,9860"]) walk(smooth(line(l)), 1.3, 0.6, (x, y) => bush(x, y, 0.7, Math.round(x * 5 + y)));
    for (const [x, y] of line("22556,9905 22563,9896 22540,9860 22545,9852 22566,9848 22594,9914 22621,9916 22634,9922 22600,9868 22610,9864 22512,9893 22524,9895")) if (on([x, y])) { const z = heightAt(x, y); box(x, y, [0.9, 0.44], 2.2, 0.8, z + 0.4, z + 0.62, plain([0xf0c33c, 0xe0772f, 0x2f8fb0][Math.round(x + y) % 3])); }

    // ---- the square pool among them: loungers in rows, tan sunshades, hedges at its sides ----------------------------------------------------
    for (const [a, b, side] of [[[22579.5, 9845], [22598, 9858.5], -1], [[22603, 9860], [22614.5, 9843], -1], [[22595, 9826], [22613.5, 9839.5], 1], [[22590, 9829], [22581, 9842], -1]] as [P, P, number][]) {
      const u = unit(a, b), n: P = [-u[1] * side, u[0] * side];
      walk([a, b], 2, 0.8, (x, y) => box(x + n[0] * 0.3, y + n[1] * 0.3, n, 1.8, 0.7, heightAt(x, y), heightAt(x, y) + 0.45, plain(0x7d6a58, 0xe9ddc6)));
      walk([a, b], 4.6, 2, (x, y) => turn(x - n[0] * 0.6, y - n[1] * 0.6, [[heightAt(x, y), 0.09], [heightAt(x, y) + 2.2, 0.09], [heightAt(x, y) + 2.3, 1.5], [heightAt(x, y) + 2.9, 0.1]], 0xd9c39c));
    }
    for (const l of ["22575,9848.5 22599.5,9866.5", "22620,9839 22595.5,9819"]) hedge(line(l), 0.7, 1, 4420);
    // the dark squares of tiles in it
    { const inner = offset(VILLAGE_POOL, -1), z = heightAt(22597, 9848); for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) { const x = 22597 + i * 2 * 0.79 - j * 2.2 * 0.61, y = 9848.5 + i * 2 * 0.61 + j * 2.2 * 0.79; if (inside(inner, x, y)) box(x, y, [0.79, 0.61], 0.95, 0.95, z, z + 0.04, plain((i + j) & 1 ? 0x2f6fae : 0x4a93c8)); } }

    // ---- the long swim-up block: three storeys of orange with white balconies; grey flat roof to the north, a frame of red tiles to the south --
    {
      const z = heightAt(22672, 9862);
      prism(BLOCK_N, z - 1.5, z + 9.8, { wall: Wall.SCHOOL, floor: 3.2, wc: 0xd27a52 }); prism(offset(BLOCK_N, 0.9), z + 9.8, z + 10.3, { wc: 0x7a4a40, rc: 0xaca093 });
      prism(offset(BLOCK_N, -4), z + 10.3, z + 11.2, { wc: 0xd9d0c0, rc: 0xb5aa9c }); balconies(s, BLOCK_N, z, 3, 3.2);
      prism(BLOCK_S, z - 1.5, z + 9, { wall: Wall.SCHOOL, floor: 3.2, wc: 0xd27a52 }); prism(offset(BLOCK_S, 0.8), z + 9, z + 9.4, { wc: 0x7a4a40, rc: TILE, roof: Roof.HIP, slope: 0.3 });
      prism(offset(BLOCK_S, -4.6), z + 9.4, z + 11.6, { wc: 0xc9bfae, rc: 0xaca093 }); balconies(s, BLOCK_S, z, 3, 3.2);
      // lift houses and pipes along both roofs
      for (const [x, y, h] of [[22668, 9886, 11.2], [22672, 9878, 11.2], [22660, 9893, 11.2], [22679, 9866, 11.2], [22683, 9841, 10.6], [22688, 9832, 10.6], [22686, 9836, 10.6]]) box(x, y - 6.5, [0.45, -0.9], 1.6, 1.2, z + h, z + h + 0.7, plain(0xd9dcdb, 0xe9ebea));
      for (let k = 0; k < 16; k++) box(22657 + k * 1.3, 9896 - 6.5 - k * 2.55, [0.45, -0.89], 1.4, 0.5, z + 11.2, z + 11.5, plain(0x8d8a86));
      // the white awnings over the ground floor terraces, on the river side and at the sea end
      walk(line("22665,9848 22677,9824"), 3, 1.5, (x, y, dx, dy) => canopy(rect([x - 1.4, y - 0.6], [dx, dy], 2.6, 2.4), 2.6, WHITE));
      walk(line("22676,9815 22698,9826"), 4.2, 2, (x, y, dx, dy) => canopy(rect([x, y], [dx, dy], 3.6, 3.2), 2.6, WHITE, { roof: Roof.HIP, slope: 0.35 }));
      walk(line("22694,9862 22708,9833"), 2.6, 1, (x, y) => box(x - 1.6, y - 2.5, [0.9, 0.44], 1.6, 1.4, z + 2.7, z + 2.9, plain(WHITE)));
      // the sunbathing decks that step into the rivers, red parasols and a stair to each
      for (const [x, y] of [[22641, 9888.5], [22647.5, 9877], [22653.5, 9864.5], [22658.5, 9852], [22677.5, 9891], [22684, 9878.5], [22690, 9866.5]] as P[]) {
        const g = heightAt(x, y); box(x, y, [0.9, 0.44], 5, 3.4, g - 0.2, g + 0.35, plain(0x8a6a50, 0xb89a78)); box(x - 0.8, y, [0.9, 0.44], 1.8, 0.7, g + 0.35, g + 0.8, plain(0x6f625a, WHITE));
        turn(x + 1.2, y + 0.4, [[g + 0.35, 0.08], [g + 2.4, 0.08], [g + 2.5, 1.4], [g + 3, 0.1]], 0xc23a34);
      }
    }

    // ---- the pink house with the solar panels: two four-storey wings in a V that meet in a little stair hall -----------------------------------
    {
      const z = heightAt(22450, 9820), W = shifted(poly("22426.8,9852 22438.8,9856 22456,9826.5 22447,9820"), -9), E = shifted(poly("22467,9850 22477.5,9846 22469,9818 22458.5,9821"), -9), S = shifted(poly("22450.5,9818 22462.5,9823 22483.5,9790.5 22482,9783 22470,9776.5"), -9);
      for (const p of [W, E, S]) { prism(p, z - 1.5, z + 13, { wall: Wall.SCHOOL, floor: 3.2, wc: PINK }); prism(offset(p, 0.7), z + 13, z + 13.5, { wc: CREAM, rc: DARKGREY }); s.solar(offset(p, -1.2), z + 13.5, unit(p[0], p[1]), 2.2); }
      balconies(s, S, z, 4, 3.2, 0xf4f1ea);
      { const q = rect([22458, 9811.5], [0.87, 0.5], 9, 11); prism(q, z - 1, z + 14.5, { wall: Wall.SCHOOL, floor: 3.2, wc: PINK }); lid(q, z + 14.5, TILE, 0.4); }
      for (const [c, h] of [[[22473, 9838], 17], [[22481.5, 9779], 16]] as [P, number][]) { const q = octagon(c, 3.2); prism(q, z - 1, z + h, { wall: Wall.SCHOOL, floor: 3.2, wc: CREAM }); lid(q, z + h, 0x8d8880, 0.7); }
      { const p = poly("22466,9766 22478,9772 22484,9762 22472,9756"), g = house(p, 4, { wall: Wall.SCHOOL, wc: CREAM }); prism(offset(p, 0.4), g + 4, g + 4.3, { rc: GREY }); }
    }

    // ---- the amphitheatre: rings of cream steps, the stage house behind with its two leaden octagons and the half-round roof that carries the name
    {
      const c: P = [22461.5, 9864], z = heightAt(...c);
      s.seats(c, 7, 18, 8, 172, 7, 0xd9c29c, 0.4);
      const stage = rect([22461, 9857], [0.97, -0.24], 22, 9); prism(stage, z - 1, z + 6.6, { wall: Wall.PALACE, floor: 3.3, wc: BRICK }); lid(stage, z + 6.6, TILE, 0.42);
      for (const q of [[22449, 9861], [22474, 9855]] as P[]) { const o = octagon(q, 4.6); prism(o, z - 1, z + 8.4, { wall: Wall.PALACE, floor: 3.4, wc: BRICK }); lid(o, z + 8.4, 0x8d8880, 0.55, CREAM); }
      prism(ccw(arc([22462, 9861.5], 6.5, 0, 180, 12)), z + 4.6, z + 5.1, { wc: 0x6f625a, rc: 0x8d8880, airy: true });
      board(22462, 9867.6, z + 3.2, "CLUB MEGA SARAY", 1, 0xf6d9a0, 0x6a4a3a);
      for (const q of [[22455, 9867], [22469, 9867]] as P[]) rod(q, z, q, z + 4.6, 0.14, CREAM);
    }

    // ---- the big house of halls between the door and the western wall: cream walls, shallow roofs of grey sheet, little square light towers ----
    {
      const halls: [string, number, number, number][] = [
        ["22406.5,9913.9 22402.7,9900 22411.5,9890.9 22445.2,9881.7 22455.8,9909.3 22461.7,9920.3 22459,9929.8 22452.5,9931.7 22456.3,9948.5 22440.1,9952.6 22433.5,9949.3 22424.1,9909.6", 6.4, GREY, 0.32],
        ["22402.9,9941.7 22396.4,9919.8 22424.1,9909.6 22430.8,9934.6 22421.2,9937", 6, GREY, 0.3], ["22407.3,9962.3 22393.1,9966.2 22390.6,9947.7 22411.7,9940.1 22416.1,9956.6", 6.8, GREY, 0.34],
        ["22407.3,9962.3 22420,9958.5 22415.6,9954.7 22412.2,9942 22429,9940 22431.5,9955 22440.1,9952.6 22444.9,9971.4 22411.5,9979.1", 5.6, 0xded6c6, 0],
        ["22377.6,9975.5 22371,9953.3 22390.6,9947.7 22395,9971", 4.6, 0x8a5a4a, 0.36],
      ];
      const z = heightAt(22425, 9930);
      for (const [q, h, rc, slope] of halls) { const p = poly(q); prism(p, z - 1.5, z + h, { wall: Wall.SCHOOL, floor: 3.2, wc: CREAM }); if (slope) lid(p, z + h, rc, slope); else { prism(offset(p, 0.3), z + h, z + h + 0.3, { wc: CREAM, rc }); for (let k = 0; k < 9; k++) box(22419 + k * 2.6, 9966 - k * 0.6, [0.23, 0.97], 17 - k * 0.3, 0.16, z + h + 0.3, z + h + 0.45, plain(0xc9c2b4)); } }
      for (const [x, y] of line("22403.5,9933 22410.5,9934 22415,9928 22408,9921 22420,9919 22428,9930 22437,9935 22448,9933 22444,9942 22423,9939")) { const q = rect([x, y - 3], [0.97, 0.24], 3.6, 3.6); prism(q, z + 4, z + 9.6, { wc: 0xd9a489, rc: 0xf0e4d0 }); box(x, y - 3, [0.97, 0.24], 1.6, 1.6, z + 9.6, z + 9.75, plain(0x5b5a58)); }
      // the dark red ridge that runs through it, the dark pyramid, the drum at the corner
      prism(rect([22427, 9930], [0.24, 0.97], 42, 3.4), z + 6, z + 8.6, { wc: 0x8a5048, rc: 0x8f4a44, roof: Roof.HIP, slope: 0.5 });
      prism(rect([22440, 9920], [0.97, 0.24], 12, 11), z + 6.4, z + 9, { wc: CREAM, rc: 0x5f6670, roof: Roof.HIP, slope: 0.7 });
      turn(22452, 9925, [[z, 5.4], [z + 10, 5.4], [z + 10.2, 5.8], [z + 10.8, 4.2], [z + 11.2, 0.2]], CREAM);
      // machines on the flat roof, the white awnings of the terrace on the garden side
      s.plant(poly("22396,9947 22405,9945 22411,9970 22400,9973"), z + 7.4, 6, 4501);
      walk(line("22413,9884 22444,9875.6"), 3.6, 1.8, (x, y, dx, dy) => canopy(rect([x, y + 1], [dx, dy], 3.3, 4), 3, WHITE, { roof: Roof.HIP, slope: 0.2 }));
      for (let k = 0; k < 24; k++) table([22416 + (k % 8) * 3.4 + (k / 8 | 0) * 0.6, 9874 - (k % 8) * 0.9 - (k / 8 | 0) * 3], [WHITE, 0xd9c4a0][k % 2], k);
      // the café's chairs on the brick-red court
      for (let k = 0; k < 30; k++) { const q: P = [22449 + (k % 5) * 3.6 + (k / 5 | 0) * 0.5, 9928 - (k / 5 | 0) * 4.6 - (k % 5) * 0.7]; table(q, [WHITE, 0xc9a37a][k % 2], k * 2.1); if (k % 7 === 3) parasol([q[0] + 1.4, q[1]], 0xf0e6d2, 1.5); }
    }

    // ---- the houses of the western edge: red tiles, the row of brown sawtooth roofs, the low white house with the curved end -------------------
    for (const [q, h, rc] of [
      ["22336.2,10026.8 22344,10030.6 22347.5,10023.4 22354.6,10019.4 22359.9,10013.9 22366.8,10007.8 22357.7,10003.4 22349.9,10006.3 22342.1,10015", 5.6, TILE], ["22385.7,10001.7 22395.5,10007.6 22404.3,9992.8 22394.6,9986.8", 5, TILE],
      ["22368.3,9994.1 22381.2,9990.7 22377.3,9976.4 22364.5,9979.8", 6.4, 0xa4503e], ["22341,10001 22346,10004 22349,9998 22338,9992.4", 3.6, 0xb9b4aa], ["22322,10064 22334,10067.5 22338,10056 22326,10052.6", 3.6, TILE],
    ] as [string, number, number][]) { const p = poly(q), z = house(p, h, { wall: Wall.SCHOOL, wc: CREAM }); lid(p, z + h, rc, 0.45); }
    for (let k = 0; k < 4; k++) { const q = rect([22375.4 + k * 3.4, 9958.5 + k * 0.9], [0.26, 0.96], 10, 3.2), z = house(q, 4, { wc: CREAM }); lid(q, z + 4, 0x8a5244, 0.9); }
    { const p = poly("22390,9866.6 22400.8,9872.1 22415.3,9843.2 22404.5,9837.8"), z = house(p, 4.2, { wall: Wall.SCHOOL, wc: WHITE }); prism(offset(p, 0.3), z + 4.2, z + 4.5, { wc: WHITE, rc: 0xdcd6c8 }); prism(ccw(arc([22396.5, 9867], 5.6, 0, 330, 14)), z, z + 4.8, { wc: WHITE, rc: 0xe6e0d2 }); }
    // the long grey canopy and sheds of the car yard
    { const q = poly("22326.7,10065.2 22332.4,10066.8 22338.6,10044.8 22332.9,10043.2"); canopy(q, 3, 0x8f9498); }

    // ---- the gate on the road: two piers and three arches of cream stone under a tiled ridge ---------------------------------------------------
    {
      const z = heightAt(22397, 10093), run = line("22383,10089.5 22395,10097 22413,10097");
      walk(run, 1.5, 0.75, (x, y, dx, dy, at) => { const open = (at > 4.5 && at < 8) || (at > 14.5 && at < 24); box(x, y, [dx, dy], 1.55, 2.6, z + (open ? 4.4 : -0.5), z + 6.8, plain(0xe7d3b0, TILE)); box(x, y, [dx, dy], 1.55, 3.2, z + 6.8, z + 7.3, { wc: CREAM, rc: TILE, roof: Roof.HIP, slope: 0.5 }); });
      for (const q of [[22383.5, 10090], [22395, 10097], [22412, 10097]] as P[]) { box(...q, [1, 0], 3, 3.2, z - 0.5, z + 8, plain(0xd9b48c, CREAM)); prism(rect(q, [1, 0], 3.4, 3.6), z + 8, z + 8.3, { wc: CREAM, rc: TILE, roof: Roof.HIP, slope: 0.6 }); }
      // the gatekeepers' cabin
      { const q = rect([22391, 10087], [0.87, 0.5], 4, 3), g = house(q, 2.6, { wc: CREAM }); lid(q, g + 2.6, TILE, 0.4); }
    }

    // ---- the tennis ground: halls, the club house, the umpires' chairs, floodlights, the pines ------------------------------------------------
    for (const [q, h, rc, roof] of [
      ["22574.4,10056.4 22589.3,10063.1 22601.2,10037.5 22586.2,10030.7", 5.6, 0xd6d4ce, Roof.METAL], ["22577.7,10165.7 22579.2,10150.2 22606.8,10152.8 22605.4,10167.5", 4.6, 0xc9b79c, Roof.METAL],
      ["22581.1,10149.2 22606.8,10152.1 22608,10142.5 22582.1,10140", 3.6, 0xb4a894, Roof.FLAT], ["22594,10111.8 22607.4,10084.5 22617.5,10089 22603.7,10116", 4, 0x77797c, Roof.METAL],
    ] as [string, number, number, number][]) { const p = poly(q), z = house(p, h, { wc: 0xd9d3c4 }); prism(offset(p, 0.3), z + h, z + h + 0.4, { rc, wc: 0xc4beb2, roof }); }
    { // the club house among the courts: a beige hip roof over a veranda, two small white gazebos by it
      const p = rect([22463.5, 10059], [0.97, 0.25], 15, 9), z = house(p, 3.8, { wall: Wall.SCHOOL, wc: CREAM }); lid(p, z + 3.8, 0xc4b8a0, 0.5); lid(rect([22468, 10062], [0.25, -0.97], 8, 7), z + 4.3, 0xbfb29a, 0.6);
      for (const q of [[22465, 10033], [22474, 10037]] as P[]) { const o = rect(q, [0.97, 0.25], 4, 4), g = heightAt(...q); for (const w of o) rod(w, g, w, g + 2.8, 0.1, WHITE); lid(o, g + 2.8, 0xd9d0bc, 0.55); }
    }
    { // the long roofed bank of seats beside the western clay
      const p = poly("22352,10074 22357.5,10075.5 22364.5,10047 22359,10045.6"), z = heightAt(...centroid(p)); for (let k = 0; k < 3; k++) box(22359.4 - k * 0.9, 10060 + k * 0.2, [0.25, -0.97], 28, 1, z, z + 1.8 - k * 0.5, plain(0xc9c2b4));
      canopy(p, 3.4, 0x93969a);
      for (let k = 0; k < 4; k++) canopy(rect([22362 + k * 0.6, 10065.5 - k * 4.6], [0.97, 0.25], 6, 3.4), 3, WHITE, { roof: Roof.HIP, slope: 0.3 });
    }
    { const p = poly("22328,10092 22350,10100 22358,10078 22336,10070"), z = house(p, 4.2, { wc: 0xc9c4ba }); prism(offset(p, 0.3), z + 4.2, z + 4.5, { rc: DARKGREY, wc: 0xd9d6cf }); s.plant(p, z + 4.5, 4, 4511); }
    // benches, umpires' chairs and players on the courts
    COURTS.forEach((c, i) => {
      if (c.kind !== "tennis") return;
      const [x, y] = c.at, n: P = [-c.u[1], c.u[0]], g = heightAt(x, y), side = (c.w ?? 16) / 2 - 1.6;
      box(x + n[0] * side, y + n[1] * side, c.u, 0.8, 0.8, g + 1.4, g + 2, plain(WHITE, 0x2f6a4a)); rod([x + n[0] * side, y + n[1] * side], g, [x + n[0] * side, y + n[1] * side], g + 1.4, 0.12, WHITE);
      for (const e of [-3, 3]) box(x + n[0] * side + c.u[0] * e, y + n[1] * side + c.u[1] * e, c.u, 1.8, 0.5, g, g + 0.5, plain(0xf4f4f0));
      if (hash(i, 4520) < 0.55) for (const e of [-1, 1]) person(x + c.u[0] * e * 11 + n[0] * (hash(i, e, 4521) - 0.5) * 6, y + c.u[1] * e * 11 + n[1] * (hash(i, e, 4522) - 0.5) * 6, 4523 + i * 3 + e);
    });
    // floodlight masts round the blocks of courts
    for (const [x, y] of line("22546,10163 22562,10128 22578,10095 22596,10058 22533,10055 22505,10088 22490,10120 22455,10075 22426,10100 22462,10038 22620,10105 22640,10125 22600,10140 22345,10040 22378,10055 22398,10025 22562,10010 22535,10045")) { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 9, 0.12, STEEL); box(x, y, [0.9, 0.44], 1.2, 0.4, z + 9, z + 9.4, plain(0x4b5258, 0x8d979c, { neon: 0xf4f0d8 })); }
    // the stone pines, traced crown by crown where they overhang the courts and the walks
    for (const [x, y, r] of [
      [22486, 10116, 6], [22488, 10101, 6.2], [22497, 10087, 5], [22504, 10079, 6.5], [22511, 10063, 6], [22498, 10067, 4.5], [22504, 10048, 5], [22493, 10041, 4], [22507, 10120, 4.5], [22516, 10110, 4.2], [22527, 10108, 6], [22536, 10102, 5], [22546, 10109, 4], [22520, 10097, 3.8],
      [22497, 10136, 4.6], [22502, 10145, 5.4], [22510, 10146, 5], [22523, 10145, 5], [22520, 10174, 3], [22472, 10158, 6], [22482, 10165, 6], [22494, 10170, 6], [22505, 10174, 5], [22480, 10152, 5], [22458, 10145, 4], [22442, 10146, 4.5], [22431, 10150, 4], [22512, 10180, 4],
      [22461, 10049, 6.5], [22456, 10037, 5], [22472, 10042, 5.4], [22567, 10129, 5.6], [22577, 10141, 6.4], [22589, 10146, 6], [22606, 10119, 6], [22601, 10133, 5], [22627, 10129, 6.2], [22633, 10085, 7], [22643, 10090, 6], [22634, 10070, 5], [22647, 10030, 6], [22644, 10055, 5], [22620, 10035, 5], [22607, 10040, 4],
      [22552, 10083, 5.4], [22566, 10070, 6], [22556, 10064, 4], [22549, 10112, 4.6], [22541, 10125, 4], [22340, 10035, 5], [22332, 10048, 5], [22376, 10010, 4.6], [22391, 10016, 6], [22404, 10004, 6.4], [22408, 9990, 5], [22398, 9979, 5], [22379, 10000, 4], [22369, 9940, 5], [22380, 9936, 6], [22392, 9928, 5],
      [22384, 9916, 4], [22395, 10110, 5], [22409, 10113, 5], [22375, 10095, 7], [22362, 10093, 6], [22418, 10087, 7], [22425, 10064, 6], [22420, 10052, 5], [22505, 10006, 4.4], [22511, 9996, 5], [22518, 9992, 5.6], [22522, 9982, 5], [22512, 9985, 4.4], [22528, 9990, 4], [22506, 10016, 3.6], [22535, 10000, 3.4],
      [22490, 9961, 3.2], [22405, 9886, 4], [22414, 9871, 5.6], [22421, 9862, 5], [22403, 9855, 5], [22410, 9838, 6], [22418, 9830, 5], [22407, 9822, 4], [22423, 9843, 4], [22432, 9812, 5], [22440, 9800, 4.6], [22430, 9798, 4], [22444, 9772, 6], [22447, 9758, 6], [22453, 9743, 5], [22459, 9731, 4], [22436, 9785, 4], [22484, 9883, 3.6], [22491, 9858, 3], [22461, 9638, 4], [22452, 9800, 3.4],
      [22626, 9983, 3.6], [22630, 9957, 4.2], [22643, 9957, 4], [22575, 9906, 3], [22634, 9992, 4],
    ] as [number, number, number][]) tree([x, y], r * 0.92, "pine", Math.round(x * 3 + y), r * 1.5 + 2);
    // the single red-leaved tree before the main house's garden
    tree([22545, 9993], 3.2, "leaf", 4531);

    // ---- the low white house east of the main one, with its roof terraces ----------------------------------------------------------------------
    {
      const a = rect([22633, 9973.5], [0.97, 0.24], 11, 17), b = rect([22645, 9976], [0.97, 0.24], 13, 20), z = heightAt(22640, 9975);
      for (const [p, h] of [[a, 7], [b, 9]] as [P[], number][]) { prism(p, z - 1.5, z + h, { wall: Wall.SCHOOL, floor: 3.1, wc: WHITE }); prism(offset(p, 0.25), z + h, z + h + 0.3, { wc: WHITE, rc: 0xb4afa6 }); }
      s.plant(b, z + 9.3, 5, 4541); canopy(rect([22650.5, 9962], [0.97, 0.24], 8, 7), 2.8, WHITE); balconies(s, b, z, 3, 3.1);
      for (const q of [[22640, 9957], [22636, 9954]] as P[]) parasol(q, WHITE);
    }

    // ---- the main pool: the round white bar on the water's edge, pergolas, rows of loungers, little bridges ------------------------------------
    {
      const z = heightAt(22541, 9743);
      turn(22541, 9744, [[z, 0.3], [z + 2.9, 0.3], [z + 3, 4.3], [z + 3.3, 4.2], [z + 4, 0.2]], 0xf6f0e2); turn(22541, 9744, [[z, 2], [z + 1.1, 2]], 0x8a6248);
      turn(22546.5, 9756.5, [[z, 3.6], [z + 0.3, 3.4]], 0xbfae8e);
      s.footbridge([22553, 9745], [22559.5, 9751], 2.4, 0.7); s.footbridge([22526, 9764], [22527, 9752], 2.4, 0.7);
      pergola(poly("22546,9789 22564,9784 22565.5,9790 22547.5,9795"), [0.96, -0.27]);
      for (const c of [[22569.5, 9782], [22571.5, 9766], [22569, 9750], [22567, 9742]] as P[]) pergola(rect(c, [0.26, 0.97], 6.4, 4.4), [0.26, 0.97]);
      pergola(poly("22553,9730.5 22567,9727 22563,9711 22549,9714"), [0.96, -0.25]);
      for (let k = 0; k < 17; k++) { const q: P = [22519 + (k % 9) * 4.6 + (k / 9 | 0) * 1.6, 9791 - (k % 9) * 0.9 - (k / 9 | 0) * 4]; if (k % 9 < 6) shade(q, [0, -1], "bare", WHITE, 4600 + k); }
      shades(s, line("22520,9777 22522,9770 22529,9779 22531,9772 22520,9722 22527,9720 22534,9718 22541,9716 22524,9730 22532,9729"), WHITE, [1, -0.2]);
      walk(line("22567,9770 22563,9752 22567,9736 22562,9730"), 2.2, 1, (x, y, dx, dy) => shade([x + 1, y], [-dy, dx], "bare", WHITE, Math.round(x + y)));
      for (const q of line("22556,9766 22561,9747 22541,9735 22533,9736 22528,9768")) parasol(q, 0xe8a03a, 1.3);
    }
    // ---- the arched wall of brick and cream that shuts the little ones' water off from the pool -------------------------------------------------
    {
      const l = line("22508,9770 22515,9764 22520,9757 22524,9748 22530,9739 22527,9731 22523,9723 22520.5,9711");
      walk(l, 1.6, 0.8, (x, y, dx, dy, at) => { const z = heightAt(x, y), open = Math.floor(at / 1.6) % 3 === 1; box(x, y, [dx, dy], 1.66, 1.1, z + (open ? 2.4 : -0.4), z + 3.6, plain(0xd9a184, TILE)); box(x, y, [dx, dy], 1.66, 1.5, z + 3.6, z + 3.95, plain(CREAM, TILE)); if (Math.floor(at / 1.6) % 3 === 0) box(x, y, [dx, dy], 0.9, 1.3, z + 3.95, z + 4.6, plain(CREAM, CREAM)); });
    }
    // ---- the red roofs behind it: the eight-sided tent in red and white, maroon halls -----------------------------------------------------------
    {
      const z = heightAt(22496, 9758), c: P = [22498.5, 9764.5], o = octagon(c, 8.6);
      prism(o, z - 1, z + 4.2, { wall: Wall.SCHOOL, floor: 3.4, wc: 0xd59a80 }); lid(o, z + 4.2, 0x8f3f40, 0.42);
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.39; rod([c[0] + Math.cos(a) * 8.4, c[1] + Math.sin(a) * 8.4], z + 4.7, c, z + 8.4, 0.22, WHITE); }
      turn(...c, [[z + 8, 0.5], [z + 9.2, 0.1]], WHITE);
      for (const [q, h, rc] of [["22500,9748 22517,9757 22523.5,9746 22506,9737", 5.4, 0x97404a], ["22496,9757 22508,9763 22512,9756 22500,9750", 4.8, 0x8f3f40], ["22484,9752 22496,9757.5 22500,9749 22488,9745", 4.2, 0x7d5650], ["22489,9741 22500,9747 22505,9738 22494,9732.5", 4.4, 0xb8604a], ["22483,9766 22490,9770 22496,9759 22489,9755", 3.8, 0x8f3f40]] as [string, number, number][]) { const p = poly(q); prism(p, z - 1, z + h, { wall: Wall.SCHOOL, floor: 3.4, wc: 0xd59a80 }); lid(p, z + h, rc, 0.4); }
      lid(poly("22478,9767 22489,9773 22493,9766 22482,9760"), z + 3.6, 0xb9b4a4, 0.25); prism(poly("22478,9767 22489,9773 22493,9766 22482,9760"), z - 1, z + 3.6, { wc: CREAM });
    }
    // ---- the restaurant of little grey pyramids and the long tiled arcade, south of the pool -----------------------------------------------------
    {
      const p = poly("22514,9704 22535,9712 22545,9697 22524,9687"), z = house(p, 4.6, { wall: Wall.PALACE, floor: 4.6, wc: BRICK });
      prism(offset(p, 0.3), z + 4.6, z + 4.9, { wc: CREAM, rc: 0x8d8478 });
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q: P = [22518.5 + i * 4.1 - j * 2, 9704.5 + i * 1.7 - j * 3.9]; if (inside(p, ...q)) prism(rect(q, [0.92, 0.39], 3.3, 3.3), z + 4.9, z + 5.2, { wc: 0xb9ad9a, rc: 0x97897a, roof: Roof.HIP, slope: 0.85 }); }
      const arcade = poly("22520,9721.5 22549,9713 22547,9707 22519,9714.5"), g = house(arcade, 4.4, { wall: Wall.PALACE, floor: 4.4, wc: BRICK }); lid(arcade, g + 4.4, TILE, 0.45);
      pergola(poly("22521,9686 22543,9697 22548,9688 22527,9678"), [0.9, 0.44], 0xe9dcc4, 0xa88c78);
      { const q = rect([22551, 9701], [0.42, -0.9], 12, 5); lid(q, heightAt(22551, 9701) + 3, TILE, 0.4); for (const w of q) rod(w, heightAt(...w), w, heightAt(22551, 9701) + 3, 0.14, CREAM); }
      for (let k = 0; k < 18; k++) table([22549 + (k % 6) * 2.6 + (k / 6 | 0), 9708 - (k % 6) * 1.9 + (k / 6 | 0) * 2.4], WHITE, k);
    }

    // ---- the slides: a steel tower of stairs, the green mat slide, the lanes, red and teal tubes, the bowl, the orange rocket tube --------------
    {
      const T: P = [22490.5, 9694], g = heightAt(22503, 9672), u: P = [0.77, 0.64], n: P = [-0.64, 0.77], at = (a: number, b: number): P => [T[0] + u[0] * a + n[0] * b, T[1] + u[1] * a + n[1] * b];
      const legs = [at(-3.5, -3), at(3.5, -3), at(3.5, 3), at(-3.5, 3)];
      for (const [i, q] of legs.entries()) { rod(q, heightAt(...q), q, g + 14.6, 0.24, STEEL); const w = legs[(i + 1) % 4]; for (const h of [1, 5.5, 10]) { rod(q, g + h, w, g + h + 4.5, 0.09, STEEL); rod(w, g + h, q, g + h + 4.5, 0.09, STEEL); } }
      for (const h of [5.5, 10, 14]) { box(...T, u, 7.4, 6.4, g + h, g + h + 0.25, plain(0x9aa2a8, 0xb9c0c6)); for (const [a, b] of [[0, -3.2], [0, 3.2]]) box(...at(a, b), u, 7.4, 0.1, g + h + 0.25, g + h + 1.3, plain(0xd9dee2, 0xd9dee2, { airy: true })); }
      for (let k = 0; k < 28; k++) { const t = (k % 9) / 9, fl = (k / 9) | 0; box(...at(-5 + (fl % 2 ? 1 - t : t) * 6, -4.2), u, 0.75, 1.6, g + fl * 4.6 + t * 4.5, g + fl * 4.6 + t * 4.5 + 0.2, plain(0x9aa2a8, 0xd2d8dc)); }
      // the rocket: an orange capsule standing on the top deck
      turn(...at(-2.6, 0), [[g + 14.2, 1.5], [g + 17, 1.4], [g + 18.4, 0.8], [g + 19.2, 0.1]], 0xf08a22, undefined);
      // the wide green mat slide, striped dark and pale, out to the south-west and round into the pool
      kit.flume([[22488, 9698, 13.4], [22482.5, 9696, 12.6], [22480.5, 9690, 11], [22482.5, 9682, 8], [22486, 9674, 5], [22489.5, 9667.5, 2.6], [22494.5, 9664.5, 0.5]], 3, [0x35a852, 0x9fdc7a], { each: 3, legs: STEEL, post: 5 });
      // the four lanes straight down: yellow, orange, blue, yellow and white
      for (const [i, c] of [0xf2b21c, 0xe8862a, 0x2f70d4, 0xf4c824].entries()) { const o = i * 2.1; kit.flume([[22490.5 + o * 0.77, 9691.5 + o * 0.64, 10], [22493 + o * 0.77, 9686 + o * 0.64, 7], [22495 + o * 0.77, 9679 + o * 0.64, 3], [22497 + o * 0.77, 9672.5 + o * 0.64, 0.5]], 1.4, [c, i === 3 ? 0xfaf6e8 : c], { each: 2.5, post: 5 }); }
      // the red loops
      kit.flume([[...at(3, -1), 10.5], [22498.5, 9692.5, 10], [22503.5, 9691, 9], [22505, 9686.5, 8], [22501, 9683.5, 7], [22498, 9687, 6], [22501.5, 9690, 5], [22507, 9686, 3.6], [22508.5, 9680, 2], [22510.5, 9676.5, 0.5]], 1.8, [0xd8332a, 0xd8332a, 0xe4572a], { each: 6, post: 5 });
      // the teal and white tube into the great bowl, and out of it into the pool
      kit.flume([[...at(2, 2.6), 13.4], [22496, 9700, 13], [22502, 9701.5, 12.2], [22509, 9699, 11], [22512, 9694.5, 10]], 2.2, [0x35b4bc, 0x35b4bc, 0xf2fafa], { tube: true, each: 2.4, post: 5 });
      { const c: P = [22512.5, 9691]; turn(...c, [[g + 5.6, 0.7], [g + 7, 2.2], [g + 9.4, 4.6], [g + 10.4, 4.9]], 0x35b4bc); turn(...c, [[g + 10.4, 4.9], [g + 10.6, 3.6], [g + 10.7, 3.4]], 0xe9fbfb); turn(...c, [[g + 10.7, 3.4], [g + 10.72, 1.8]], 0x35b4bc); turn(...c, [[g + 10.74, 1.8], [g + 10.76, 0.1]], 0x1d6f7c); turn(...c, [[g, 0.4], [g + 5.6, 0.4]], STEEL); }
      kit.flume([[22512, 9688, 5.6], [22509, 9684, 4.4], [22513, 9681.5, 3.2], [22515, 9684.5, 2.6], [22511, 9686, 2], [22508, 9682, 1.2], [22507.5, 9678.5, 0.6]], 1.8, [0x35b4bc, 0xf2fafa], { tube: true, each: 2.4, post: 4 });
      // the small yellow and cream corkscrew
      kit.flume(s.coil([22486.5, 9690], 3, 40, 1.5, 9.5, 1.4), 1.5, [0xf0b42c, 0xf6e6c0], { tube: true, each: 2, post: 4 });
      // the long orange tube that swings out over the mini golf and back
      kit.flume([[...at(-3.4, 2), 14.2], [22486, 9701, 12], [22479, 9708.5, 9], [22472.5, 9708, 7], [22469.5, 9703, 5.6], [22472, 9696.5, 4], [22478, 9692.5, 2.6], [22484, 9684, 1.4], [22488, 9674, 0.5]], 1.6, [0xe8762a, 0xe8762a, 0xd9562a], { tube: true, each: 5, post: 6 });
      // the panda that sits on its post
      { const q: P = [22497.5, 9696]; turn(...q, [[g, 0.3], [g + 12, 0.3]], STEEL); turn(...q, [[g + 12, 0.7], [g + 12.8, 1.1], [g + 13.8, 0.6]], WHITE); turn(q[0], q[1] - 0.2, [[g + 13.6, 0.7], [g + 14.2, 0.85], [g + 14.9, 0.4]], WHITE); for (const e of [-0.65, 0.65]) turn(q[0] + e, q[1] - 0.2, [[g + 14.7, 0.3], [g + 15.2, 0.25]], 0x23262c); }
      // the walkway between the landing pools, lane ropes, the fence and the chequered pergola that curves along the sea side
      box(22505, 9671.6, [0.64, 0.77], 10, 2, g - 0.2, g + 0.3, plain(0xc4bcae, 0xd9d2c4));
      for (const [a, b] of [[[22497, 9666], [22503, 9672]], [[22508, 9672], [22514, 9678]]] as [P, P][]) walk([a, b], 0.8, 0.4, (x, y) => box(x, y, [1, 0], 0.4, 0.4, g, g + 0.2, plain(0xd8332a)));
      const outer = line("22485,9655.5 22492,9652 22501,9657 22513,9667 22524,9678 22527,9684");
      walk(outer, 3.2, 1.6, (x, y, dx, dy) => pergola(rect([x, y], [dx, dy], 3.3, 3.6), [dx, dy], 0xf3ead9, 0xc9a890, 2.6));
      rail(line("22483,9658 22491,9655 22500,9660 22512,9670 22522,9680"), 0x8a6248);
      crowd(poly("22496,9668 22501,9663 22506,9667 22501,9673"), 5, 4610); crowd(poly("22505,9675 22509,9670 22515,9675 22511,9680"), 5, 4611);
    }
    // ---- the little ones' water park: the ship of yellow roofs and green towers with its yellow slide, chequered pergolas round, white sails ----
    {
      const c: P = [22501.5, 9719.5], g = heightAt(...c);
      for (const [dx, dy, h] of [[-2.6, 1.4, 4.4], [1.6, 2.6, 5.6], [2.8, -1.8, 3.8]] as [number, number, number][]) { const q = rect([c[0] + dx, c[1] + dy], [0.9, 0.44], 2.8, 2.8); box(c[0] + dx, c[1] + dy, [0.9, 0.44], 2.4, 2.4, g, g + h - 1.6, plain(0x3f9a68, 0xd9b45a)); for (const w of q) rod(w, g + h - 1.6, w, g + h, 0.1, 0xf0e4c0); prism(q, g + h, g + h + 0.3, { wc: 0xe0b030, rc: 0xf0c33c, roof: Roof.HIP, slope: 0.7 }); }
      box(c[0], c[1] + 1.4, [0.9, 0.44], 5.6, 1.2, g + 2, g + 2.25, plain(0xa9805a));
      kit.flume([[c[0] + 1.4, c[1] + 2, 3.4], [c[0] - 0.6, c[1] - 0.4, 2.4], [c[0] - 1.4, c[1] - 3.2, 1.4], [c[0] + 1.4, c[1] - 4.4, 0.9], [c[0] + 2.4, c[1] - 2.6, 0.4]], 1.3, [0xf6c61c], { post: 3 });
      kit.flume([[c[0] + 3, c[1] - 1.4, 2.2], [c[0] + 5, c[1] - 2.6, 1], [c[0] + 5.6, c[1] - 4, 0.3]], 1.1, [0xf6c61c], { post: 3 });
      for (const [a, b] of [["22481,9730", "22498,9704"], ["22498,9704", "22515,9709"], ["22515,9709", "22505.5,9740"], ["22482,9733", "22497,9741"]]) walk([line(a)[0], line(b)[0]], 3, 1.5, (x, y, dx, dy) => pergola(rect([x, y], [dx, dy], 3, 3.2), [dx, dy], 0xf3ead9, 0xb8584c, 2.5));
      // white sails over the paddling pool's end
      for (const [a, b, d] of [[[22482, 9724], [22488, 9732], [22490, 9721]], [[22485, 9716], [22492, 9721], [22482, 9722]]] as [P, P, P][]) kit.sail([[...a, g + 3.4], [...b, g + 3], [...d, g + 4.6]], WHITE);
      for (const q of [[22482, 9724], [22488, 9732], [22490, 9721], [22485, 9716]] as P[]) rod(q, g, q, g + 4.6, 0.12, STEEL);
      crowd(KIDS, 8, 4620);
      // the play yards with climbing frames behind the fence
      s.playground([22478, 9758], 6, 4630); s.playground([22487, 9744], 5, 4631);
      for (const l of ["22466,9758 22484,9771 22503,9737 22486,9728 22466,9758"]) rail(line(l), 0x8a3f34);
    }

    // ---- the yard's white sheds and tents under the western wall ------------------------------------------------------------------------------
    for (const [q, h, rc, slope] of [["22455.5,9748 22463,9751 22472.5,9724 22465,9721", 3.4, 0xe9e2d0, 0.35], ["22443,9716 22452,9720 22458,9703 22449,9699", 3, 0xf4f1ea, 0.6], ["22431,9753 22437,9756 22455,9710 22449,9708", 2.8, 0x8d7a68, 0.3], ["22438,9775 22444,9777 22447,9770 22441,9767", 2.6, 0xd9b48c, 0.45], ["22470,9678 22482.5,9677 22480,9655 22468,9657", 3.2, 0xf6f2e6, 0.55]] as [string, number, number, number][]) { const p = poly(q), z = ground(p); prism(p, z - 0.8, z + h, { wc: CREAM }); lid(p, z + h, rc, slope); }

    // ---- the star pool: its painted star, the rotunda, the curved arcade of red arches under green awnings, blue parasols --------------------
    {
      const z = heightAt(...STAR), star = Array.from({ length: 17 }, (_, k): P => { const a = (k * Math.PI) / 8 + 0.2, r = k % 2 ? 4.7 : 7.4; return [STAR[0] + Math.cos(a) * r, STAR[1] + Math.sin(a) * r]; });
      for (let i = 0; i < 16; i++) { if (i % 2 === 0) prism(ccw([STAR, star[i], star[i + 1]]), z, z + 0.04, plain(0x7fb6e0)); box((star[i][0] + star[i + 1][0]) / 2, (star[i][1] + star[i + 1][1]) / 2, unit(star[i], star[i + 1]), Math.hypot(star[i + 1][0] - star[i][0], star[i + 1][1] - star[i][1]), 0.35, z, z + 0.08, plain(0x2f4f9a)); }
      walk(arc(STAR, 10.8, 0, 360, 36), 1.6, 0.8, (x, y, dx, dy) => box(x, y, [dx, dy], 1.66, 0.3, z, z + 0.08, plain(0x2f4f9a)));
      for (let k = 0; k < 5; k++) box(22631 + k * 1.9, 9818.6 - k * 1.3, [0.55, 0.83], 4.6, 0.3, z, z + 0.08, plain(0x23407a));
      // the arcade: fifteen bays, a round-headed gable with its eye at each pier, awnings sloping to both sides
      for (let k = 0; k < 15; k++) {
        const a = ((52 + k * 11.6) * Math.PI) / 180, d: P = [Math.cos(a), Math.sin(a)], t: P = [-d[1], d[0]], c: P = [STAR[0] - 2 + d[0] * 20.5, STAR[1] + 0.5 + d[1] * 20.5], g = heightAt(...c), pt = (i: number, o: number): P => [c[0] + t[0] * i + d[0] * o, c[1] + t[1] * i + d[1] * o];
        box(...pt(2, 0), d, 0.9, 0.6, g, g + 2.8, plain(0xa8564a, CREAM));
        for (const [w, h] of [[3.5, 0], [3.2, 0.55], [2.6, 1.1], [1.6, 1.65]]) box(...pt(2, 0), t, w, 0.6, g + 2.8 + h, g + 3.4 + h, plain(0xa84c3e, CREAM));
        box(...pt(2, -0.38), t, 0.9, 0.14, g + 3.5, g + 4.35, plain(0xf7f0e0));
        box(...pt(0, 0), t, 4.2, 0.45, g + 2.8, g + 3.2, plain(CREAM, 0xb45c4c));
        kit.sail([[...pt(-1.8, 0), g + 3.1], [...pt(1.8, 0), g + 3.1], [...pt(2.1, 3.4), g + 2.2], [...pt(-2.1, 3.4), g + 2.2]], 0x7f9a88);
        kit.sail([[...pt(1.8, 0), g + 3.1], [...pt(-1.8, 0), g + 3.1], [...pt(-1.5, -2.6), g + 2.3], [...pt(1.5, -2.6), g + 2.3]], 0xa9bc9c);
      }
      // the rotunda: a pink drum pierced with round eyes, a fluted grey cone within, the bar's pleated awning round its foot
      { const c: P = [22633, 9785], g = heightAt(...c), o = arc(c, 7, 0, 345, 23);
        for (const q of o) rod(q, g, q, g + 3.4, 0.14, CREAM);
        turn(...c, [[g + 2.9, 8.2], [g + 3.5, 6.6]], 0x8d9690); turn(...c, [[g, 3.4], [g + 3.4, 3.4]], 0xe6c8b4);
        for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, q: P = [c[0] + Math.cos(a) * 6.3, c[1] + Math.sin(a) * 6.3]; box(...q, [-Math.sin(a), Math.cos(a)], 1.75, 0.5, g + 3.4, g + 6.2, plain(0xd99c8c, CREAM)); if (k % 2 === 0 && Math.sin(a) < 0.3) box(c[0] + Math.cos(a) * 6.6, c[1] + Math.sin(a) * 6.6, [-Math.sin(a), Math.cos(a)], 0.8, 0.1, g + 4.3, g + 5.1, plain(0x4a3c3a, 0x4a3c3a, { neon: 0xffd48a })); }
        turn(...c, [[g + 3.5, 5.8], [g + 4.6, 5.4], [g + 6.6, 0.3]], 0x8f8a84, 1);
      }
      // loungers and blue parasols: round the south of the pool and among the palms
      for (let k = 0; k < 17; k++) { const a = ((228 + k * 8.4) * Math.PI) / 180; shade([STAR[0] + Math.cos(a) * 17, STAR[1] + Math.sin(a) * 17], [-Math.cos(a), -Math.sin(a)], k % 3 ? "round" : "bare", 0x2f55a8, 4700 + k); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const q: P = [22654 + i * 7 - j * 1.6, 9757 + i * 4.2 + j * 7]; if (hash(i, j, 4702) < 0.68 && Math.hypot(q[0] - HALF[0], q[1] - HALF[1]) > 34 && Math.hypot(q[0] - STAR[0], q[1] - STAR[1]) > 21) shade(q, [0.5, -0.87], "round", 0x2f55a8, 4720 + i * 9 + j); }
      for (const q of line("22627,9800 22627.5,9796")) turn(...q, [[z, 0.7], [z + 0.5, 1], [z + 1.2, 0.3]], 0xf0c33c);
    }

    // ---- the big dining house with the red roof, and the pavilion of four red pyramids among chequered shades before it -----------------------
    {
      const z = heightAt(22628, 9764);
      prism(DINING, z - 1.5, z + 5, { wall: Wall.PALACE, floor: 5, wc: BRICK }); prism(offset(DINING, 1), z + 5, z + 5.4, { wc: 0x8d8880, rc: 0xbdb3a4 });
      { const p = poly("22611,9764 22634,9777 22642,9763 22619,9750"), q = offset(p, -0.5); prism(q, z + 5.4, z + 7, { wc: CREAM }); lid(q, z + 7, TILE, 0.5); }
      prism(rect([22616, 9775], [0.86, 0.5], 9, 6), z + 5.4, z + 6.4, { wc: CREAM, rc: 0xd9c9ae }); s.plant(poly("22636,9772 22645,9762 22640,9756 22632,9766"), z + 5.4, 4, 4730);
      for (const [x, y] of [[22627, 9741], [22637, 9746.5], [22633, 9731], [22643, 9736.5]]) { const q = rect([x, y], [0.86, 0.5], 7.4, 7.4), g = heightAt(22635, 9738); for (const w of q) rod(w, g, w, g + 3.6, 0.14, BRICK); lid(q, g + 3.6, TILE, 0.75, BRICK); }
      for (const [x, y] of [[22622, 9747], [22632, 9752], [22642, 9757], [22622.5, 9735], [22647.5, 9747], [22628, 9724.5], [22638, 9730], [22648, 9735.5]]) pergola(rect([x, y - 1], [0.86, 0.5], 4.6, 4.6), [0.86, 0.5], 0xf6f2e6, 0xd9cdb8, 3);
    }

    // ---- the beach restaurant: a half-round of louvred roofs, flat roofs behind, the little fountain ------------------------------------------
    {
      const z = heightAt(22712, 9800);
      for (let k = 0; k < 11; k++) { const q = crescent(HALF, 19, 26.5, 96 + k * 10.4, 105 + k * 10.4, 3), g = heightAt(...centroid(q)); prism(q, g + 3, g + 3.35, { wc: 0xe0d8c8, rc: 0xb9b0a2, roof: Roof.METAL }); for (const w of [q[0], q[q.length >> 1]]) rod(w, g, w, g + 3, 0.12, CREAM); }
      const back = crescent(HALF, 11.5, 18, 94, 205, 14); prism(back, z - 1, z + 4.4, { wall: Wall.SCHOOL, floor: 4.4, wc: CREAM, rc: 0x8d8478 });
      prism(crescent(HALF, 18, 19.2, 96, 204, 14), z + 3.4, z + 3.7, { wc: 0xc9a890, rc: 0xb8987c, airy: true });
      for (const [q, h, rc] of [["22712,9819 22727,9821 22730,9808 22720,9804 22714,9808", 5.2, 0xb5aa9a], ["22712,9806 22724,9804 22730,9797 22722,9790 22712,9794", 4.2, 0x9a9690], ["22706,9794 22716,9797 22720,9788 22710,9785", 3.8, 0xbdb3a2], ["22722,9803 22731,9806 22734,9800 22725,9796", 3.6, 0xdcd6c8]] as [string, number, number][]) { const p = poly(q); prism(p, z - 1, z + h, { wall: Wall.SCHOOL, floor: 3.4, wc: CREAM }); prism(offset(p, 0.3), z + h, z + h + 0.3, { wc: CREAM, rc }); }
      s.plant(poly("22711,9806 22724,9804 22724,9792 22712,9794"), z + 4.5, 7, 4741);
      s.fountain([22734, 9789.5], 2.2);
      for (let k = 0; k < 16; k++) table([22704 + (k % 6) * 3.4 + (k / 6 | 0), 9783 + (k % 6) * 1.6 - (k / 6 | 0) * 2.6], WHITE, k);
    }

    // ---- the beach: the pier's gate house, the bar under its pergola, the square dark roof, cabins on their boards --------------------------
    {
      const p = poly("22578,9697 22592,9707 22602,9694 22588,9684"), z = house(p, 3.4, { wall: Wall.SCHOOL, wc: CREAM }); lid(p, z + 3.4, 0x8d857a, 0.42);
      prism(rect([22593, 9696], [0.55, -0.83], 6, 4), z + 3.4, z + 5, { wc: WHITE, rc: 0xe6dcc4, roof: Roof.HIP, slope: 0.6 });
      // the wooden beach restaurant with its roof of dark panels
      const q = poly("22527,9677 22550,9678 22550,9661 22527,9660"), g = heightAt(22538, 9669);
      for (const w of line("22527,9677 22538.5,9677.5 22550,9678 22550,9661 22538.5,9660.5 22527,9660 22527,9668.5 22550,9669.5")) rod(w, g - 0.2, w, g + 3.6, 0.18, WOOD);
      prism(q, g + 3.6, g + 3.85, { wc: 0xc9a87a, rc: 0x5b5f68, roof: Roof.SOLAR, airy: true }); slats(q, 4 + g - heightAt(...centroid(q)), 0xb89a74, 4.2);
      for (let k = 0; k < 20; k++) table([22530 + (k % 5) * 4.4, 9664 + (k / 5 | 0) * 3.8], 0xc9a37a, k);
      // the square bar with the dark roof towards the slides
      const bar = poly("22506,9655 22517,9662 22525,9650 22513,9642"), b = heightAt(...centroid(bar));
      for (const w of bar) rod(w, b - 0.2, w, b + 3.2, 0.2, 0x6f5a46); prism(offset(bar, -3), b - 0.2, b + 2.4, { wc: WOOD, rc: 0x6f5a46 }); prism(bar, b + 3.2, b + 3.5, { wc: 0x8a7a68, rc: 0x66605c, roof: Roof.HIP, slope: 0.3 });
      // thatched cabins with white boards to them at the eastern end, tall cushions under each
      for (const [x, y] of [[22710, 9768], [22715, 9771], [22719.5, 9773.5], [22724.5, 9774.5], [22731, 9773], [22736.5, 9775], [22742, 9776], [22713.5, 9755], [22718, 9758.5], [22722, 9762.5]]) cabin([x, y], [0.53, -0.85], 3.2, 0xb3a590);
      // white cabanas in the lee of the bar, showers, the lifeguards' chair, flags
      for (const [x, y] of [[22517, 9632], [22551, 9648]]) { const h = heightAt(x, y); for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod([x + a, y + b2], h, [x + a, y + b2], h + 2.2, 0.08, WHITE); box(x, y, [0.85, 0.53], 2.4, 2.4, h + 2.2, h + 2.4, plain(WHITE)); }
      { const c: P = [22662, 9706], h = heightAt(...c); for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod([c[0] + a, c[1] + b2], h, [c[0] + a * 0.5, c[1] + b2 * 0.5], h + 2.6, 0.1, WOOD); box(...c, [0.85, 0.53], 1.4, 1.4, h + 2.6, h + 2.8, plain(WHITE)); }
      s.flags([[22596, 9672], [22606, 9679]], 2, [0xd8332a, 0xd8332a]);
      crowd(poly("22540,9630 22556,9648 22600,9678 22596,9660 22560,9636"), 14, 4750); crowd(poly("22640,9690 22655,9716 22700,9742 22695,9722 22660,9695"), 14, 4751);
      // the line of little white buoys off the swimming water
      for (const [x, y] of [[22688.5, 9684], [22687.5, 9668], [22689, 9653], [22691, 9641], [22693, 9632], [22690, 9620], [22683, 9613], [22676, 9606]]) if (on([x, y])) turn(x, y, [[0, 0.5], [0.45, 0.35], [0.6, 0.05]], 0xf4f4f0);
    }

    // ---- the pier: the boarded walk with posts, ropes and tubs of greenery; the platform's round bar, teal parasols, loungers, curtained cabins --
    {
      const u: P = unit(GANGWAY[1], GANGWAY[0]), n: P = [-u[1], u[0]], Z = 0.9;
      // planks: the gangway and the platform, a darker joint every metre and a half
      for (const q of [PLATFORM, ...thick(GANGWAY, 4, false), ...PLUNGE]) prism(ccw(q), 0.45, Z - 0.02, { wc: 0x8a6a4c, rc: 0xc2a179 });
      for (let k = 1; k < 30; k++) { const x = GANGWAY[0][0] - u[0] * k * 1.5, y = GANGWAY[0][1] - u[1] * k * 1.5; if (k * 1.5 < 45) box(x, y, n, 3.9, 0.18, Z - 0.03, Z, plain(0xa3825f)); }
      for (let k = -9; k <= 14; k++) walk([[22610 + k * 1.6 * 0.84, 9636 + k * 1.6 * 0.54], [22634 + k * 1.6 * 0.84, 9602 + k * 1.6 * 0.54]], 1, 0.5, (x, y, dx, dy) => { if (inside(PLATFORM, x, y)) box(x, y, [dx, dy], 1.05, 0.16, Z - 0.03, Z, plain(0xa3825f)); });
      walk([...PLATFORM, PLATFORM[0]], 2.4, 0, (x, y, dx, dy) => { rod([x, y], Z, [x, y], Z + 1.1, 0.1, WHITE); rod([x, y], Z + 1.05, [x + dx * 2.4, y + dy * 2.4], Z + 1.05, 0.06, WHITE); });
      walk(GANGWAY, 3.6, 2, (x, y) => { for (const e of [-1.7, 1.7]) { const q: P = [x + n[0] * e, y + n[1] * e]; rod(q, Z, q, Z + 1.5, 0.16, 0x9a7a54); if (Math.round(y) % 2 === 0) { box(...q, u, 0.7, 0.7, Z, Z + 0.6, plain(0x8a6248)); turn(...q, [[Z + 0.6, 0.55], [Z + 1.3, 0.35], [Z + 1.6, 0.05]], 0x6f9a44); } } });
      const c: P = [22634.8, 9642];
      turn(...c, [[Z, 2.8], [Z + 1.1, 2.8]], 0x6f4a34); turn(...c, [[Z + 1.1, 0.3], [Z + 3, 0.3]], WHITE); turn(...c, [[Z + 3, 4], [Z + 3.3, 3.9], [Z + 4, 0.2]], 0xf6efdc);
      // parasols of sea green in rows along the sides, two loungers to each
      for (const [a, b, m] of [["22614,9635", "22627,9621", 1], ["22620,9641", "22630,9630", 1], ["22628,9621", "22655,9639", 1], ["22628,9628", "22650,9642.5", 1], ["22642.5,9656", "22653,9641", -1], ["22638,9652", "22646.5,9640", -1], ["22616,9640", "22626,9648", -1]] as [string, string, number][]) {
        const p = line(a)[0], q = line(b)[0], d = unit(p, q), o: P = [-d[1] * m, d[0] * m];
        walk([p, q], 4.2, 1.4, (x, y) => { for (const e of [-0.9, 0.9]) box(x + d[0] * e, y + d[1] * e, o, 1.8, 0.7, Z, Z + 0.4, plain(0x5b5652, 0x8d9094)); turn(x - o[0] * 0.8, y - o[1] * 0.8, [[Z, 0.08], [Z + 2.1, 0.08], [Z + 2.2, 1.45], [Z + 2.8, 0.1]], 0x1f7f7a); });
      }
      for (const [x, y] of [[22615, 9640], [22642.4, 9658.6], [22653.4, 9642.6], [22626.2, 9624]]) { const q = rect([x, y], [0.83, 0.55], 4.6, 4.6); for (const w of q) { rod(w, Z, w, Z + 2.9, 0.14, 0xa9805a); box(...w, [0.83, 0.55], 0.5, 0.3, Z + 0.2, Z + 2.6, plain(WHITE)); } box(x, y, [0.83, 0.55], 2.4, 2, Z, Z + 0.6, plain(0x8a6248, 0xf8f6f0)); slats(q, Z + 3 - heightAt(x, y), 0xc9ab82, 0.6); }
      rod([22617.5, 9645], Z, [22617.5, 9645], Z + 7, 0.1, WHITE); box(22618.4, 9645, [1, 0], 1.7, 0.08, Z + 5.8, Z + 6.9, plain(0xd8332a, 0xd8332a, { airy: true }));
      for (const [x, y] of [[22609, 9632], [22659, 9640], [22624, 9616.5]]) { rod([x, y], -0.4, [x, y], Z + 1.2, 0.12, STEEL); }
      // lamps on the posts of the walk and round the edge of the platform
      walk(GANGWAY, 6, 3, (x, y) => box(x + n[0] * 1.7, y + n[1] * 1.7, u, 0.35, 0.35, Z + 1.5, Z + 1.8, plain(0xf0e0c0, 0xf0e0c0, { neon: 0xffc870 })));
      walk([...PLATFORM, PLATFORM[0]], 7, 2, (x, y) => box(x, y, u, 0.35, 0.35, Z + 1.1, Z + 1.45, plain(0xf0e0c0, 0xf0e0c0, { neon: 0xffc870 })));
      crowd(poly("22618,9636 22636,9652 22650,9638 22630,9624"), 12, 4760);
    }

    // ---- the gardens: the round paved sitting place with conical shades, small pointed pavilions, people --------------------------------------
    {
      const c: P = [22517, 9827], g = heightAt(...c);
      prism(ccw(arc(c, 6.4, 0, 340, 18)), g - 0.5, g + 0.15, plain(0xd9c9ae));
      for (const [x, y] of [[22514, 9829], [22520.5, 9831], [22518, 9822.5]]) turn(x, y, [[g, 0.14], [g + 2.6, 0.14], [g + 2.7, 2.2], [g + 4, 0.15]], 0xf0e6d2);
      for (let k = 0; k < 7; k++) table([22514 + (k % 4) * 2.2, 9824 + (k / 4 | 0) * 3], WHITE, k);
      for (const [x, y, r] of [[22486.5, 9820, 4.4], [22492.5, 9815, 3.2], [22487, 9809, 2.8], [22490, 9840, 2.6]]) { const q = octagon([x, y], r), z = house(q, 2.8, { wc: CREAM }); prism(q, z + 2.8, z + 3.1, { wc: WHITE, rc: 0xb9b0a4, roof: Roof.HIP, slope: 0.85 }); }
      const h = poly("22478,9800 22486,9806 22491,9797 22483,9792"), z = house(h, 3.2, { wc: CREAM }); lid(h, z + 3.2, 0x8d8880, 0.45);
      for (const q of line("22505,9812 22552,9808 22596,9800 22610,9830 22575,9800 22535,9806 22498,9860 22560,9878 22600,9915 22645,9935 22580,9720 22584,9735 22596,9765 22610,9714")) { crowd(rect(q, [1, 0], 8, 8), 2, Math.round(q[0] + q[1])); }
      for (let k = 0; k < 22; k++) { const q: P = [22596 + hash(k, 4770) * 24, 9716 + hash(k, 4771) * 30]; if (k % 2) shade(q, [0.5, -0.87], "bare", WHITE, 4772 + k); }
      crowd(MAIN, 6, 4780); crowd(poly("22416,9874 22444,9866 22440,9858 22416,9866"), 6, 4781); crowd(poly("22450,9930 22466,9928 22470,9900 22452,9900"), 12, 4782);
      for (const [x, y] of line("22560,9690 22572,9698 22505,9646 22498,9648")) palm([x, y], 7 + hash(Math.round(x), 4790) * 3);
    }
  },
};

/** A smooth open line through a few points. */
function smooth(p: P[]): P[] { const out: P[] = []; for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 4; k++) { const t = k / 4, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1)]); } } out.push(p[p.length - 1]); return out; }
