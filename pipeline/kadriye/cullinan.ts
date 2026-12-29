// Cullinan Belek (opened 2022) and the clubhouse of Cullinan Links: the bent cream hotel of eight floors under grey hipped roofs with its two white lanterns, the
// podiums with green awnings and pools on their roofs, the palm-flower sunshades in the pale pool, the stone and timber villas along the golf course, the green
// roofed hall, the water park, the stage, the timber shell hall by the pools, the palm garden, the cabanas and the two piers; the grey cross of the clubhouse,
// its pool and the driving range. Measured from the satellite picture of autumn 2026; looks from the hotel's, the golf club's and tour operators' photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xece3d2, STONE_W = 0xf6f1e6, ROOF = 0x84888e, EAVE_C = 0x5f6167, FLAT = 0xd5cec1, TIMBER = 0x8a5c41, GLASS = 0x55646e, WHITE = 0xf7f5ef,
  AWNING = 0x8aa764, THATCH = 0xb4925f, STRAW = 0x9a8568, DECKING = 0x8c5f45, TEAL = 0x4a8f98, WARM = 0xd2a86a, LIT = 0xffd48a, YELLOW_POST = 0xf0c33c;
const poly = (s: string): P[] => ccw(line(s));
const line = (s: string): P[] => s.split(" ").map(t => t.split(",").map(Number) as P);
/** Read off the picture on a roof `h` metres up: its foot lies below and a little to the left (the lean measured on the hotel's own walls). */
const foot = (h: number, s: string): P[] => poly(s).map(([x, y]): P => [x - 0.18 * h, y - 0.72 * h]);

// ---- the hotel: the long wing from the north-west lantern to the south-east one, and what hangs on its two ends
/** The spine's axis, its direction and the normal towards the road. */
const S0: P = [21989, 9819.6], SU: P = [0.509, -0.861], NE: P = [0.861, 0.509];
const spine = (t: number, c: number): P => [S0[0] + SU[0] * t + NE[0] * c, S0[1] + SU[1] * t + NE[1] * c];
const SPINE = rect(spine(67, 0), SU, 134, 19);
const NORTH = poly("21921,9806 21990,9806 21990,9831 21921,9831 21921,9826 21917,9826 21917,9811 21921,9811");
const ENTRY_WING = poly("22008,9813 22025,9839 22026,9861 22013,9864 21990,9837 21992,9820");
const EAST_WING = poly("22071,9684 22112,9684 22112,9702 22071,9702");
const Q0: P = [22060, 9695], Q1: P = [22027, 9631];
const SOUTH = rect([(Q0[0] + Q1[0]) / 2, (Q0[1] + Q1[1]) / 2], unit(Q1, Q0), 72, 20);
const KNUCKLES = [poly("22048,9704 22063,9718 22078,9702 22072,9690 22056,9688"), poly("21984,9812 21994,9832 22009,9820 21999,9806")];
/** The two storeys under the wings: restaurants with awnings, pools on their roofs. */
const PODIUMS = [
  poly("21912,9795 21976,9795 21976,9808 21921,9808 21921,9833 21912,9833"), poly("22006,9640 22040,9618 22075,9674 22062,9690 22030,9662"), poly("22070,9678 22113,9678 22113,9688 22070,9688"),
  rect(spine(35, -13.5), SU, 56, 9), rect(spine(104, -13.5), SU, 44, 9),
];
const EAVE = 25.6;

/** The shallow pale pool of the courtyard, the pool among the pines on the golf side, the lagoon of the swim-up rooms, the long curved pool over the beach and the two by the water park. */
const COURT_POOL = poly("21966,9794 21976,9794 21984,9783 21994,9770 22000,9757 22006,9747 22014,9738 22019,9728 22023,9716 22020,9701 22012,9697 22006,9702 22004,9708 21999,9717 21993,9720 21983,9722 21974,9724 21968,9728 21969,9740 21972,9757 21975,9766 21972,9779 21966,9781");
const PINE_POOL = poly("21947,9722 21953,9736 21960,9733 21966,9726 21970,9718 21962,9706 21956,9702");
const LAGOON = poly("22055,9620 22062,9631 22068,9638 22080,9638 22084,9628 22083,9612 22084,9594 22086,9582 22078,9577 22064,9590 22056,9604");
const BEACH_POOL = curve(poly("22055,9544 22067,9551 22074,9542 22087,9524 22096,9519 22106,9525 22115,9514 22106,9508 22095,9504 22084,9504 22074,9509 22064,9518 22058,9531"), 3);
const ROUND_POOL = poly("22147,9551 22162,9558 22169,9550 22175,9539 22174,9530 22168,9526 22161,9531 22154,9539");
const SQUARE_POOL = poly("22135,9600 22148,9607 22156,9593 22142,9586");
/** The water park's shallow floor of grey tiles. */
const SPLASH = poly("22169,9565 22182,9582 22203,9590 22225,9551 22205,9538 22188,9534 22178,9545");
/** The clubhouse's kidney pool. */
const CLUB_POOL = curve(poly("21824,9818 21830,9822 21836,9820 21838,9815 21843,9812 21844,9806 21841,9800 21834,9797 21828,9793 21823,9793 21822,9799 21826,9804 21828,9810 21824,9813"), 3);
/** The golf path that runs from the clubhouse past the gardens down to the beach. */
const GOLF_PATH = line("21886,9778 21900,9775 21912,9764 21919,9754 21924,9741 21928,9722 21935,9698 21945,9671 21956,9645 21972,9618 21989,9592 22002,9567 22018,9539 22032,9514 22043,9492 22052,9474 22068,9462 22090,9451 22100,9438 22105,9422 22101,9408");

// ---- the villas along the golf course: centre of the foot, the long axis towards the hotel side, length, width, where the small pool lies (metres along and across), 0 for none
const VILLAS: [P, P, number, number, [number, number]?][] = [
  [[21957.6, 9676.5], [0.47, 0.88], 16, 8.6], [[21965.7, 9664.5], [0.47, 0.88], 16, 8.6], [[21972.2, 9649.7], [0.47, 0.88], 16, 8.6], [[21980.8, 9635.4], [0.47, 0.88], 16, 8.6],
  [[21989.3, 9623], [0.47, 0.88], 16, 8.6], [[22001.6, 9612], [0.87, -0.49], 17, 11], [[22012.2, 9592], [0.47, -0.88], 16, 12], [[22040.8, 9579.5], [-0.5, 0.87], 17, 8.4, [-12, 1]], [[22050, 9593], [-0.45, 0.89], 17, 8.4, [-12, 1]],
];
/** The largest villa, an L. */
const BIG_VILLA = poly("22007.5,9574 22025.5,9584 22035.5,9566 22019,9555 22015,9562 22020,9565 22017,9571 22012,9568");

/** The green roofed hall with its grey ridge: three strips of turf and the gable. */
const GREEN_STRIPS = ["22086.4,9661.6 22098.4,9667.2 22118.8,9630.4 22107.6,9624.8", "22098,9669 22120,9678 22150,9623 22131,9611", "22120,9680 22132,9686 22175,9613 22162,9606"].map(s => foot(6.5, s));
const RIDGE = foot(9, "22107.6,9659 22123,9668 22149,9622 22133,9614");

/** Beach: the sand, and the lawn with its parasols behind it. */
const SAND = poly("21984,9318 22009,9272 22172,9270 22306,9378 22258,9480 22235,9472 22210,9460 22182,9440 22152,9424 22132,9422 22118,9400 22100,9390 22078,9370 22040,9346 22000,9322 21990,9320");
const LAWN_PARASOLS = [
  poly("22137,9427 22152,9424 22182,9443 22212,9462 22204,9486 22188,9484 22180,9496 22168,9486 22148,9480 22133,9463 22137,9446"),
  poly("22183,9484 22190,9512 22204,9520 22228,9468 22214,9462 22206,9486"),
];
const PITCH = poly("22213,9516 22240,9530 22253,9490 22234,9473");
const VOLLEY = poly("22238,9470 22251,9478 22257,9465 22243,9457");
const CABANAS = poly("21989,9318 22000,9301 22098,9360 22108,9377 22096,9392 22070,9382 22032,9361 21993,9337");

/** The timber pier of thatched cabanas, and the square one of white parasols, each with its gangway. */
const WEST_HEAD = poly("22148,9355 22156,9357 22192,9291 22200,9293 22190,9279 22176,9281 22183,9288");
const WEST_GANG = line("22128,9390 22136,9374 22150,9353");
const EAST_HEAD = poly("22251.5,9427 22266.5,9434 22292,9395 22277,9386.5");
const EAST_GANG = line("22240,9462 22250,9443 22259,9429");

const HOTEL_GROUND = poly("21898,9856 21990,9872 22030,9868 22110,9710 22120,9672 22076,9660 22040,9612 22004,9634 21990,9700 21940,9750 21908,9772");

/** The hotel's face on every wall the camera sees: a tall loggia over the podium, four floors of balconies with timber fronts, cream piers between them. */
function face(s: Stage, p: P[], z: number, top = EAVE) {
  const { box, plain } = s, floors: [number, number][] = [[5.6, 12], [12, 15.4], [15.4, 18.8], [18.8, 22.2], [22.2, top]];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), n: P = [u[1], -u[0]];
    if (u[0] < 0.2 || l < 3) return;
    const at = (t: number, d: number): P => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d], bays = Math.max(1, Math.round(l / 3.8)), w = l / bays;
    for (const [k, [f0, f1]] of floors.entries()) {
      for (let j = 0; j < bays; j++) { const q = at((j + 0.5) * w, 0.08), lit = hash(Math.round(q[0] * 3), Math.round(q[1] * 3) + k * 97, 4101); box(...q, u, w * 0.48, 0.14, z + f0 + 0.3, z + f1 - 0.7, plain(GLASS, GLASS, { airy: true, neon: lit < (k ? 0.36 : 0.62) ? LIT : undefined })); }
      if (k) box(...at(l / 2, 0.45), u, l - 0.5, 0.28, z + f0 - 0.05, z + f0 + 0.45, plain(0xa87e5e, FLAT, { airy: true }));
    }
    for (let j = 0; j <= bays; j += 2) { const q = at(Math.min(l - 0.4, Math.max(0.4, j * w)), 0.45); box(...q, u, 0.8, 1, z + 5.6, z + 12, plain(STONE_W, STONE_W, { neon: WARM })); box(...q, u, 0.8, 1, z + 12, z + top, plain(STONE_W, STONE_W, { neon: 0x9a7a52 })); }
    box(...at(l / 2, 0.55), u, l + 0.2, 0.7, z + 11.7, z + 12.3, plain(STONE_W, STONE_W, { airy: true })); box(...at(l / 2, 0.55), u, l + 0.2, 0.7, z + top - 0.5, z + top, plain(STONE_W, STONE_W, { airy: true }));
  });
}

/** A wing: cream walls with their face, a low hipped roof of grey metal over a deep eave. */
function wing(s: Stage, p: P[], z: number, top = EAVE, slope = 0.3) {
  s.prism(p, z - 1.5, z + top, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: CREAM, rc: FLAT });
  face(s, p, z, top);
  s.prism(offset(p, 0.9), z + top, z + top + 0.35, { roof: Roof.HIP, slope, wc: EAVE_C, rc: ROOF, airy: true });
}

/** Green canvas sloping out over the windows along a wall from `a` to `b` (the open air on its right), at height `z`. */
function awnings(s: Stage, a: P, b: P, z: number, out = 1.8, colour = AWNING) {
  const { sail } = parkKit(s), u = unit(a, b), n: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), count = Math.max(1, Math.round(l / 4.2)), w = l / count;
  for (let i = 0; i < count; i++) {
    const at = (t: number, d: number, h: number): [number, number, number] => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d, h];
    sail([at(i * w + 0.25, 0.15, z), at(i * w + 0.25, out, z - out * 0.42), at((i + 1) * w - 0.25, out, z - out * 0.42), at((i + 1) * w - 0.25, 0.15, z)], colour, { airy: true });
  }
}

/** A palm-flower sunshade of the courtyard pool: a mast and seven pointed petals that glow at night, a round basin about its foot. */
function flower(s: Stage, q: P, r: number, h: number) {
  const { sail } = parkKit(s), { rod, heightAt, turn } = s, z = heightAt(...q);
  turn(...q, [[z, 1.1], [z + 0.5, 1], [z + 0.55, 0.3]], WHITE); rod(q, z, q, z + h + 0.3, 0.2, 0x8a6a48);
  for (let k = 0; k < 7; k++) {
    const a = k * 0.8976 + q[0], at = (d: number, t: number, up: number): [number, number, number] => [q[0] + Math.cos(a + t) * d, q[1] + Math.sin(a + t) * d, z + h + up];
    sail([at(0.3, 0, 0), at(r * 0.62, -0.34, 0.3), at(r, 0, 0.75), at(r * 0.62, 0.34, 0.3)], k % 2 ? 0xf6eddc : 0xecdfc6, { thick: 0.1, airy: true, neon: WARM });
  }
}

/** A square thatched cabana on a stone plinth, white curtains tied at its posts. */
function cabana(s: Stage, q: P, u: P, size: number, z: number, roofC = THATCH) {
  const { box, rod, prism, plain } = s;
  box(...q, u, size + 0.6, size + 0.6, z - 0.4, z + 0.35, plain(0xc9bfae, 0xd8cfbe));
  for (const e of [-1, 1]) for (const f of [-1, 1]) { const c: P = [q[0] + ((u[0] * e - u[1] * f) * size) / 2, q[1] + ((u[1] * e + u[0] * f) * size) / 2]; rod(c, z, c, z + 2.6, 0.11, TIMBER); box(...c, u, 0.45, 0.45, z + 0.35, z + 2.3, plain(WHITE, WHITE, { neon: 0x8a6c44 })); }
  box(...q, u, size * 0.66, size * 0.55, z + 0.35, z + 0.75, plain(0xd9cdb8, WHITE));
  box(...q, u, 0.5, 0.5, z + 2.1, z + 2.45, plain(0xf0d9a8, 0xf0d9a8, { airy: true, neon: LIT }));
  prism(rect(q, u, size + 0.9, size + 0.9), z + 2.6, z + 2.85, { roof: Roof.HIP, slope: 0.6, wc: 0x8a7048, rc: roofC });
}

/** A house under a gable of straw: open sides on posts. */
function thatch(s: Stage, p: P[], z: number, h: number) {
  const { rod, prism, plain } = s, q = offset(p, -0.8);
  for (const c of q) rod(c, z, c, z + h, 0.16, TIMBER);
  prism(offset(p, -2.2), z, z + h - 0.6, plain(0x6b5238, 0x8a6a48, { neon: 0x8a5f30 }));
  prism(offset(p, 0.4), z + h - 0.7, z + h, { roof: Roof.HIP, slope: 0.55, wc: 0x9c7f50, rc: THATCH });
}

/** A small white house with a turfed roof. */
function kiosk(s: Stage, p: P[], h: number, rc = 0x5f9a62) {
  const { block, prism, plain } = s, z = block(p, h, WHITE, rc, { wall: Wall.PLAIN });
  prism(offset(p, -0.5), z + h, z + h + 0.15, plain(rc));
  return z;
}

export const cullinan: Resort = {
  name: "cullinan", zone: ZONES.cullinan,
  decks: [
    { p: HOTEL_GROUND, out: 8 }, { p: poly("21760,9778 21866,9778 21892,9830 21892,9872 21760,9874"), out: 6 }, { p: poly("22020,9500 22150,9640 22235,9548 22110,9420"), out: 8 },
  ],
  pools: [
    { p: COURT_POOL, c: C.AZURE, rim: 0.9, bathers: false }, { p: PINE_POOL, c: C.SPRING, rim: 0.8 }, { p: rect([21944, 9722], [0.47, -0.88], 4.5, 4.5), c: C.SPRING, rim: 0.5, bathers: false },
    { p: LAGOON, c: C.SPRING, rim: 0.6 }, { p: BEACH_POOL, c: C.SPRING, rim: 1 }, { p: ROUND_POOL, c: C.SPRING, rim: 0.8 }, { p: SQUARE_POOL, c: C.SPRING, rim: 0.8 },
    { p: SPLASH, c: C.SLATE, rim: 0.5, bathers: false }, { p: CLUB_POOL, c: C.SPRING, rim: 0.8 }, { p: arc([21844, 9815], 2.1, 0, 340, 12), c: C.SPRING, rim: 0.7, bathers: false },
    { p: rect([21931, 9772], [0, 1], 38, 4.6), c: C.SPRING, rim: 0.4, bathers: false },
    // the still water at the foot of the south-western wing: two basins towards the villas, the long one towards the lagoon
    ...[poly("22008,9638 22019,9631 22016,9626 22005,9633"), poly("22028,9619 22039,9612 22043,9616 22032,9624"), ...thick(line("22046,9621 22059,9641 22072,9662"), 3.4, false)].map(p => ({ p, c: C.SPRING, rim: 0.4, bathers: false })),
  ],
  courts: [
    { kind: "padel", at: [22079.5, 9481.8], u: [0.87, 0.5], round: C.HARD }, { kind: "padel", at: [22093.3, 9469], u: [0.45, -0.89], round: C.HARD },
    { kind: "tennis", at: [22146.5, 9677], u: [0.48, -0.88], l: 26, w: 12.5, round: C.COBALT, inner: C.ACRYLIC },
  ],
  lots: [{ l: [[21815, 9868], [21849, 9871]], full: 0 }, { l: [[22067, 9744], [22085, 9712]], full: 0.6 }, { l: [[22030, 9824], [22044, 9799]], full: 0.55 }],
  edges: [
    { l: line("22022,9925 22036,9897 22094,9791 22148,9698 22162,9678"), kind: "wall", h: 1.8, c: 0xd6cfbf },
    { l: line("22022,9918 22034,9894 22092,9789 22138,9708"), kind: "hedge", h: 2, w: 1.6 },
    { l: line("22162,9678 22235,9548 22256,9478"), kind: "hedge", h: 2.6, w: 2 }, { l: line("22256,9478 22298,9380"), kind: "fence", h: 1.8 },
    // the villas' garden wall and the hedge along the golf path
    { l: line("21946,9684 21964,9642 21991,9598 22012,9560 22030,9528 22046,9495"), kind: "hedge", h: 1.6, w: 1.6 },
    { l: line("21949,9685 21967,9642 21994,9598 22015,9561"), kind: "wall", h: 1.5, c: 0x968d7f },
    { l: line("22047,9555 22058,9561 22070,9567"), kind: "hedge", h: 1.4, w: 1.6 },
    { l: line("21921.5,9696 21938,9724 21956,9698"), kind: "wall", h: 1.2, c: 0x968d7f },
    { l: line("22213,9516 22240,9530 22253,9490 22234,9473 22213,9516"), kind: "fence", h: 4 },
  ],
  lamps: [
    line("21890,9781 21912,9767 21921,9750 21928,9720 21944,9674 21960,9640"), line("21975,9616 22000,9572 22030,9520 22050,9480 22090,9454 22102,9430"),
    line("21928,9753 21954,9753 21970,9742 21975,9728"), line("22000,9707 21992,9690 21995,9670 22006,9655"), line("22040,9880 22060,9842 22088,9792"),
    line("22122,9462 22140,9500 22150,9520"), line("22176,9522 22190,9490 22205,9462"),
    // about the courtyard's water, along the terraces under the spine, the pools over the beach and at the club
    line("21968,9793 21984,9781 21996,9765 22010,9742 22020,9722"), line("21966,9776 21971,9750 21966,9730 21984,9720 22000,9704"), line("21975,9800 22006,9764 22040,9704"),
    line("22046,9548 22058,9520 22084,9501 22112,9510"), line("22146,9562 22176,9526 22212,9540"), line("21822,9791 21848,9800 21848,9822"), line("22060,9612 22070,9640"),
  ],
  fields: [{ p: poly("22183,9527 22213,9541 22219,9531 22190,9517"), u: [0.87, 0.5], dx: 3.4, dy: 3.6, c: 0xf1ede4 }],
  rows: [
    // white parasols round the curved pool, the two pools by the water park and the splash floor
    { l: line("22046,9547 22051,9533 22059,9521 22070,9509 22083,9502 22098,9501 22114,9509"), side: -1, step: 2.9, rows: 2, kind: "round" },
    { l: line("22144,9552 22158,9528 22165,9522 22177,9526 22179,9540"), side: -1, step: 2.9 }, { l: line("22146,9560 22163,9564 22172,9554"), side: 1, step: 2.9 },
    { l: line("22134,9606 22142,9588 22156,9595"), side: -1, step: 2.9 }, { l: line("22166,9563 22176,9544 22187,9532 22204,9535 22226,9548"), side: -1, step: 2.8, rows: 2 },
    { l: line("22064,9555 22048,9546"), side: -1, step: 3 },
    { l: line("21850,9826 21862,9828"), step: 4.5 }, { l: line("21846,9798 21848,9812 21842,9820 21836,9825"), side: -1, step: 3.2, kind: "bare" },
  ],
  palms: [
    // the lawn west of the north wing
    [21894.4, 9792.8], [21902, 9789], [21893, 9784], [21898, 9777], [21905, 9780.6], [21909, 9773], [21914, 9767.6], [21899, 9770], [21904, 9764], [21921.5, 9759.6],
    // about the courtyard pool and the pergola
    [21937, 9744.5], [21945, 9744], [21953, 9744.5], [21961, 9744], [21970, 9795], [21977, 9797], [21979, 9777], [21986, 9772], [21992, 9764], [21997, 9752], [22003, 9741], [22010, 9728],
    [22004, 9700], [21995, 9712], [21988, 9714], [21978, 9718], [21968, 9734], [21965, 9766],
    // along the golf path
    [21935, 9716], [21931, 9731], [21927, 9752], [21939, 9690], [21951, 9664], [21958, 9648], [22018, 9546], [22024, 9552], [22030, 9546], [22037, 9551], [22044, 9548], [22028, 9537], [22036, 9540], [22043, 9536], [22035, 9526], [22046, 9522],
    [22038, 9515], [22048, 9508], [22041, 9500], [22053, 9497], [22047, 9489], [22063, 9478], [22074, 9470], [22056, 9483],
    // by the water park, the hall and the road
    [22112, 9521], [22117, 9514], [22119, 9526], [22114, 9505], [22121, 9500], [22126, 9540], [22117, 9606], [22160, 9571], [22122, 9563], [22136, 9556],
    [22044, 9836], [22038, 9848], [22033, 9868], [22052, 9815], [22056, 9801], [22090, 9745], [22086, 9754], [22081, 9764], [22095, 9731], [22040, 9793], [22077, 9752], [22083, 9740],
    [22107, 9679], [22065, 9678], [22070, 9668], [22060, 9664], [22096, 9640], [22092, 9648], [22088, 9655], [22101, 9631], [22110, 9623],
  ],
  tree(x, y, r, k) {
    if (inside(SAND, x, y) || inside(SPLASH, x, y) || inside(CABANAS, x, y) || LAWN_PARASOLS.some(p => inside(p, x, y)) || inside(PITCH, x, y)) return null;
    if (inside(HOTEL_GROUND, x, y) && x > 21968 && y > 9696 && y < 9806) return null;   // the courtyard pool
    if (inside(GREEN_STRIPS[1], x, y) || (x > 22118 && x < 22230 && y > 9520 && y < 9612) || (x > 22055 && x < 22120 && y > 9500 && y < 9560)) return null;
    if (x < 21975 && y > 9690 && y < 9760) return k < 0.25 && r < 3 ? "palm" : "pine";
    if (y > 9700) return k < 0.12 && r < 3 ? "palm" : k < 0.68 ? "pine" : "leaf";
    return k < 0.45 && r < 3 ? "palm" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ZONES.cullinan, C.LAWN);
    // the road side: the drive along the boundary, the forecourt before the doors, the two car parks, the turning place at the north corner
    paint(poly("22004,9884 22026,9914 22042,9908 22100,9801 22148,9704 22138,9696 22112,9706 22094,9724 22078,9764 22066,9788 22046,9802 22032,9842 22022,9868"), C.CONCRETE);
    way(line("22028,9908 22044,9885 22070,9834 22095,9786 22120,9742 22142,9702"), 5.5, C.TARMAC);
    paint(poly("22026,9806 22040,9830 22058,9800 22044,9790"), C.PAVERS); paint(poly("22060,9746 22078,9766 22104,9718 22088,9708"), C.PAVERS);
    paint(arc([22028.5, 9911], 4, 0, 340, 14), C.RIM); paint(arc([22028.5, 9911], 2.6, 0, 340, 12), C.LAWN);
    paint(arc([22072.5, 9786], 8.5, 0, 350, 24), C.PAVE); paint(arc([22072.5, 9786], 4.6, 0, 350, 20), C.BEDS);
    // the north garden's paths and the paved nooks among the pines
    for (const l of ["21896,9866 21907,9878 21915,9884", "21958,9871 21968,9874 21971,9884 21964,9892", "21960,9886 21975,9893"]) way(line(l), 3.4, C.PAVE);
    // the wooden terraces west of the north wing
    paint(poly("21901,9791 21915,9791 21915,9806 21908,9806 21908,9830 21902,9830"), C.BOARDS);
    // the courtyard: pale stone about the pool and under the restaurants, the walks of the golf-side garden
    paint(poly("21928,9797 21976,9797 21990,9813 22010,9780 22040,9730 22050,9704 22030,9668 22012,9690 21998,9704 21978,9716 21962,9740 21962,9753 21928,9753"), C.KORDON);
    way(line("21924,9752 21940,9752 21954,9752.5 21963,9747 21968,9741 21974,9728"), 2.8, C.KORDON);
    way(line("21968,9729 21982,9718 21992,9716 22001,9706 22006,9696 22004,9680 22008,9664 22006,9652"), 2.4, C.KORDON);
    way(line("21975,9712 21972,9690 21984,9676 21990,9660 21996,9648 22012,9640"), 1.8, C.PAVE);
    way(line("22016,9604 22022,9612 22028,9626 22030,9636"), 2.6, C.KORDON);
    paint(poly("21944,9737 21952,9741 21955,9736 21947,9733"), C.BOARDS); paint(poly("21955,9733 21966,9737 21968,9731 21958,9728"), C.BOARDS);
    way(line("21940,9724 21947,9711 21955,9698"), 4.2, C.BOARDS);
    way(GOLF_PATH, 3, C.PAVE);
    // the villas' stone courts, the lanes between them and the decks towards the golf course
    for (const [q, u, l] of VILLAS) paint(rect([q[0] - u[0] * (l / 2 + 2.6), q[1] - u[1] * (l / 2 + 2.6)], u, 6, 9), C.BOARDS);
    way(line("22016,9606 22030,9598 22034,9586 22029,9575 22040,9560 22048,9550"), 3, C.PAVE); way(line("21996,9636 22010,9628 22026,9602"), 2.2, C.PAVE);
    // the lagoon's walk, the lawns and boards between it and the green hall
    way(line("22050,9619 22060,9635 22068,9643 22080,9644"), 2.6, C.KORDON); way(line("22091,9632 22097,9614 22095,9583 22084,9573"), 3, C.KORDON);
    // the long curved pool's deck and the lawn beside it
    paint(curve(poly("22044,9547 22052,9560 22064,9558 22082,9544 22092,9532 22104,9532 22119,9520 22121,9506 22108,9498 22090,9495 22074,9499 22060,9510 22050,9524"), 3), C.PAVE);
    // the amphitheatre's pale floor before the stage, the restaurants' terraces
    paint(poly("22098,9556 22108,9569 22123,9576 22141,9549 22129,9528 22110,9536"), C.SIDEWALK);
    paint(poly("22122,9582 22134,9588 22146,9580 22160,9584 22170,9566 22163,9560 22146,9553 22140,9548 22124,9574"), C.KORDON);
    paint(poly("22076,9575 22090,9580 22108,9566 22100,9556 22088,9561 22076,9559"), C.KORDON);
    // the decks of the water park and the pools beside it
    paint(poly("22130,9548 22145,9562 22164,9566 22180,9588 22206,9596 22232,9550 22224,9530 22190,9514 22174,9521 22158,9519 22140,9530"), C.PAVE);
    paint(poly("22130,9612 22150,9618 22166,9594 22150,9582 22138,9586"), C.PAVE);
    way(line("22108,9540 22128,9520 22150,9495 22166,9486"), 3, C.PAVE); way(line("22137,9546 22160,9506 22172,9492"), 3.4, C.CONCRETE);
    // the hall's garden restaurant with its winding sandy walks
    paint(curve(poly("22108,9496 22119,9504 22128,9496 22144,9493 22156,9498 22150,9482 22136,9472 22122,9470 22110,9478"), 3), C.SIDEWALK);
    way(line("22110,9482 22118,9490 22126,9483 22134,9487 22142,9480"), 1.6, C.RIM); way(line("22114,9498 22120,9488 22117,9476 22126,9472"), 1.4, C.RIM);
    ring(arc([22128, 9489], 6, 0, 340, 16), 1, C.RIM);
    // the terraces of the beach club by the golf path
    paint(poly("22096,9440 22110,9465 22135,9450 22146,9436 22128,9420 22106,9422"), C.PAVE); paint(poly("22096,9372 22090,9392 22099,9404 22118,9400 22134,9386 22128,9372 22112,9366"), C.PAVE);
    // the sand, the boards down it, and the chequered walks out to the two piers
    paint(SAND, C.SAND);
    paint(poly("21989,9318 22000,9303 22098,9361 22106,9376 22092,9372 22040,9341 22002,9316"), C.KORDON);
    for (const [a, b] of [["22177,9424", "22190,9402"], ["22204,9440", "22216,9421"], ["22142,9402", "22157,9381"]]) way(line(`${a} ${b}`), 1.6, C.BOARDS);
    way(line("22140,9467 22160,9448 22178,9428"), 1.8, C.KORDON); way(line("22170,9505 22176,9488 22196,9458 22200,9440"), 2, C.KORDON);
    way(WEST_GANG, 4.4, C.BOARDS); way(EAST_GANG, 4.6, C.BOARDS);
    // the games: the football pitch worn brown in patches, the sand court
    paint(PITCH, C.MOWN); paint(curve(poly("22222,9512 22234,9518 22240,9504 22232,9492 22226,9500"), 3), C.DUNE);
    ring(PITCH, 0.3, C.LINE); way([[22223.5, 9523], [22243.5, 9481.5]], 0.25, C.LINE); ring(arc([22233.5, 9502], 4, 0, 345, 20), 0.25, C.LINE);
    paint(VOLLEY, C.DUNE); ring(VOLLEY, 0.3, C.LINE);
    // the clubhouse: the yard and ramp to the north, the terrace by the pool, the lane, the paths over the lawns
    paint(poly("21796,9846 21801,9880 21850,9883 21856,9872 21858,9851"), C.CONCRETE); way(line("21792,9884 21820,9883 21852,9886 21866,9878"), 4, C.CONCRETE);
    way(line("21800,9883 21802,9900"), 3, C.PAVE); paint(poly("21763,9848 21786,9848 21788,9862 21770,9864"), C.CONCRETE);
    paint(poly("21818,9826 21830,9828 21842,9826 21850,9818 21848,9800 21840,9794 21830,9788 21820,9788 21818,9800"), C.PAVE);
    paint(poly("21818,9808 21829,9808 21826,9826 21818,9826"), C.SLATE);
    paint(poly("21794,9774.5 21830,9777 21830,9786 21794,9784"), C.DECK);
    way(line("21745,9800 21757,9806 21760,9814"), 4, C.PAVE); way(line("21760,9796 21774,9790 21786,9782"), 3, C.PAVE);
    way(line("21814,9775 21840,9774 21858,9778 21874,9786 21890,9779"), 2.6, C.PAVE); way(line("21855,9868 21866,9860 21870,9850"), 3.4, C.CONCRETE);
    paint(poly("21870,9828 21894,9828 21894,9852 21870,9852"), C.PAVE);
    // the driving range's back walk
    way(line("21707,9893 21722,9882 21740,9874 21760,9870 21782,9868"), 6, C.PAVE);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, seats, plain, heightAt, on, palm, car, coach, parasol, lounger, crowd, playground, shade, person, rail, plant, cabin, slide, coil } = s;
    const { bar, sail, flume } = parkKit(s);

    // ==== the hotel
    const z = heightAt(22025, 9765);
    for (const p of [SPINE, NORTH, ENTRY_WING, EAST_WING, SOUTH]) wing(s, p, z);
    for (const p of KNUCKLES) wing(s, p, z, EAVE - 0.4, 0.24);
    // the bays that step out of the faces, each under a little pyramid of its own
    const bay = (q: P, u: P, n: P, w = 9) => wing(s, rect([q[0] + n[0] * 1.4, q[1] + n[1] * 1.4], u, w, 3.8), z, EAVE + 1.1, 0.55);
    for (const t of [20, 41, 101, 122]) { bay(spine(t, 9.5), SU, NE); bay(spine(t, -9.5), [-SU[0], -SU[1]], [-NE[0], -NE[1]]); }
    for (const t of [62, 81]) bay(spine(t, -9.5), [-SU[0], -SU[1]], [-NE[0], -NE[1]], 8);
    { const u: P = [0.56, 0.83], n: P = [0.83, -0.56]; for (const [x, y] of [[22016.6, 9826], [22024.4, 9844]] as P[]) bay([x, y], u, n, 8); for (const [x, y] of [[21998.6, 9843], [22007, 9857]] as P[]) bay([x, y], [-u[0], -u[1]], [-n[0], -n[1]], 8); }
    bay([22101, 9702], [-1, 0], [0, 1], 8);
    wing(s, rect(spine(30, 16), SU, 26, 10), z, 13, 0.4); for (const t of [22, 30, 38]) box(...spine(t, 16), SU, 4, 4, z + 14, z + 16, plain(0xc9c2b4, 0xdcd5c6));
    for (const x of [21946, 21974]) { bay([x, 9831], [-1, 0], [0, 1]); bay([x, 9806], [1, 0], [0, -1], 8); }
    bay([22085, 9702], [-1, 0], [0, 1]);
    { const u = unit(Q1, Q0), n: P = [u[1], -u[0]], at = (t: number, c: number): P => [Q1[0] + u[0] * t + n[0] * c, Q1[1] + u[1] * t + n[1] * c];
      for (const t of [24, 48]) { bay(at(t, 10), u, n); bay(at(t, -10), [-u[0], -u[1]], [-n[0], -n[1]]); }
      // the stepped pavilion at the south-western end
      wing(s, rect(at(-1.6, 0), u, 4, 13), z, EAVE + 1.4, 0.45);
      for (let t = 8; t < 70; t += 5) box(...at(t, 0), u, 3.4, 2.2, z + EAVE + 2.6, z + EAVE + 3.9, plain(0xc9c2b4, 0xdcd5c6)); }
    // machines in a row along the ridges, the little roof terraces let into the slopes
    for (let t = 5; t < 132; t += 4.6) if (t < 30 || t > 58) box(...spine(t, 0), SU, 3, 2.4, z + EAVE + 2.6, z + EAVE + 3.7 + (hash(Math.round(t), 4111) > 0.7 ? 0.8 : 0), plain(0xc9c2b4, hash(Math.round(t), 4112) < 0.5 ? 0xdcd5c6 : 0x9aa0a4));
    for (let x = 21928; x < 21986; x += 4.4) box(x, 9819.5, [1, 0], 3.6, 2.4, z + EAVE + 3.2, z + EAVE + 4.4, plain(0xc9c2b4, x % 9 < 4.4 ? 0xdcd5c6 : 0xa2a7aa));
    for (const [x, y, u] of [[21936, 9809.5, [1, 0]], [21959, 9809.5, [1, 0]], [21984, 9809.5, [1, 0]], [...spine(31, -6), SU], [...spine(52, -6), SU], [...spine(92, -6), SU], [...spine(112, -6), SU]] as [number, number, P][]) {
      box(x, y, u, 6, 2.4, z + EAVE + 0.8, z + EAVE + 1.9, plain(STONE_W, 0xd8cfbe)); for (const e of [-1.5, 1.5]) box(x + u[0] * e, y + u[1] * e, u, 0.8, 1.6, z + EAVE + 1.9, z + EAVE + 2.3, plain(WHITE));
    }
    // ---- the two white lanterns where the wings turn: a square drum, eight columns, a little dome
    for (const q of [[22003, 9819], [22068.8, 9704]] as P[]) {
      box(...q, SU, 7.4, 7.4, z + EAVE, z + EAVE + 5.6, plain(STONE_W, FLAT, { neon: 0xb8a58a })); box(...q, SU, 8.6, 8.6, z + EAVE + 5.6, z + EAVE + 6.2, plain(WHITE));
      const b = z + EAVE + 6.2;
      turn(...q, [[b, 3], [b + 1, 2.9], [b + 1.1, 1.4]], WHITE);
      for (let k = 0; k < 8; k++) { const a = k * 0.785, c: P = [q[0] + Math.cos(a) * 2.3, q[1] + Math.sin(a) * 2.3]; rod(c, b + 1, c, b + 4.6, 0.3, WHITE); }
      s.add({ k: "lathe", x: q[0], y: q[1], prof: [[b + 1.2, 1.3], [b + 4.4, 1.3]], tex: 0, c: 0xf6ead0, seed: 1, neon: LIT }); turn(...q, [[b + 4.6, 3.1], [b + 5.2, 3], [b + 5.6, 2], [b + 7, 1.4], [b + 7.8, 0.3], [b + 9.6, 0.12]], WHITE);
    }
    // ---- the middle of the road front: two white towers, the pergola of its roof terrace, the porte-cochère on two piers, the fountain
    for (const t of [57, 86]) {
      const q = spine(t, 8);
      box(...q, SU, 6.4, 7, z, z + 38, plain(STONE_W, FLAT)); box(...q, SU, 7.8, 8.4, z + 38, z + 38.5, plain(WHITE));
      prism(rect(q, SU, 7.8, 8.4), z + 38.5, z + 38.7, { roof: Roof.HIP, slope: 0.55, wc: EAVE_C, rc: ROOF });
      box(q[0] - 0.4, q[1] - 4, [1, 0], 0.8, 0.2, z + 30, z + 36, plain(GLASS, GLASS, { airy: true, neon: LIT }));
    }
    { const deck = foot(12, "22037,9789 22045,9793 22053,9777 22045,9773"); prism(deck, z - 1, z + 12, { wall: Wall.CURTAIN, roof: Roof.FLAT, wc: CREAM, rc: FLAT, floor: 4 }); slats(deck, 15, 0x6a625c, 1.1);
      prism(foot(14, "22031,9800 22038,9804 22046,9791 22039,9787"), z - 1, z + 14, { wall: Wall.CURTAIN, roof: Roof.FLAT, wc: CREAM, rc: 0xdcc9a8, floor: 3.5 });
      const hat = poly("22046,9786.5 22062,9794.5 22074.6,9772.8 22059,9764.5");
      prism(hat, z + 7.6, z + 8.6, { roof: Roof.PLAIN, wc: EAVE_C, rc: 0x7b7f86 }); for (const q of thick([hat[0], hat[1], hat[2], hat[3], hat[0]], 0.3, false)) prism(q, z + 7.45, z + 7.65, plain(WHITE, WHITE, { airy: true, neon: WARM })); prism(offset(hat, -1), z + 8.6, z + 8.8, plain(0x8d9198));
      for (const q of [[22061.5, 9791.5], [22071.4, 9774.6], [22051, 9785.5], [22060, 9769.5]] as P[]) box(...q, SU, 1.6, 1.6, z, z + 7.6, plain(STONE_W, STONE_W, { neon: WARM }));
      box(22055, 9779, SU, 18, 0.4, z, z + 6, plain(GLASS, GLASS, { airy: true, neon: LIT })); }
    { const q: P = [22072.5, 9786]; turn(...q, [[z, 3.4], [z + 0.7, 3.4]], 0xbfb8aa); turn(...q, [[z + 0.7, 2.9], [z + 0.75, 2.9]], 0x54a8b4); s.fountain(q, 2.6); }
    // ---- the golf front: the tall portal in the middle, the terraces with their dark parasols, green canvas over two floors of them
    for (const t of [65, 79]) box(...spine(t, -10.6), SU, 2.6, 2.6, z, z + 20, plain(STONE_W, STONE_W, { neon: WARM }));
    box(...spine(72, -10.6), SU, 16.6, 2.8, z + 17, z + 20.2, plain(STONE_W)); box(...spine(72, -9.8), SU, 11.4, 0.5, z, z + 17, plain(0x46535e, 0x46535e, { airy: true, neon: 0xe0b070 }));
    for (const f of [5.5, 9, 12.5]) box(...spine(72, -10.1), SU, 11.4, 0.4, z + f, z + f + 0.4, plain(STONE_W, STONE_W, { airy: true }));
    for (const p of PODIUMS) {
      prism(p, z - 1.5, z + 5.3, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: CREAM, rc: 0xcdc4b4 }); prism(offset(p, 0.5), z + 5.3, z + 5.8, plain(STONE_W, 0xcdc4b4, { airy: true }));
    }
    for (const [a, b] of [["21912,9795", "21976,9795"], ["22006,9640", "22040,9618"], ["22040,9618", "22075,9674"]]) awnings(s, line(a)[0], line(b)[0], z + 4.3, 2.2);
    for (const [t0, t1] of [[7, 63], [82, 126]]) { awnings(s, spine(t0, -18), spine(t1, -18), z + 4.3, 2); awnings(s, spine(t0, -9.5), spine(t1, -9.5), z + 11, 4.2); }
    for (let i = 0; i < 4; i++) awnings(s, [22081 + i * 7.6, 9678], [22086.4 + i * 7.6, 9678], z + 4, 2.4, 0xb4664c);
    // ---- dark parasols and tables on the spine's terraces
    for (const [t0, t1] of [[10, 62], [84, 126]]) for (let t = t0; t < t1; t += 5.2) {
      const q = spine(t, -14.6), b = z + 5.8;
      turn(...q, [[b, 0.09], [b + 2.2, 0.09]], 0xe9e2d4); turn(...q, [[b + 2.1, 1.7], [b + 2.3, 1.6], [b + 3.1, 0.12]], 0x6e5c4c);
      box(q[0] + 1.6, q[1] - 0.6, SU, 1.1, 1.1, b, b + 0.8, plain(0x6d5a48, 0xf0e8da));
      if (hash(Math.round(t), 4121) < 0.6) person(q[0] - 1.5, q[1] - 1, Math.round(t) + 4100);
    }
    // ---- the pools on the podium roofs with their white loungers, loungers on the deck behind
    { const b = z + 5.8, water = (l: P[], w: number) => { for (const q of thick(l, w, false)) prism(q, b, b + 0.12, plain(TEAL, TEAL, { neon: 0x1c6470 })); };
      water(line("21914,9798.6 21975,9798.6"), 4.4); water(line("21915,9801 21915,9832"), 4); water(line("22008,9639.5 22040,9620.5 22073,9673"), 3.6);
      water(line("22072,9680.5 22112,9680.5"), 3);
      for (let x = 21923; x < 21974; x += 2.9) lounger2(s, [x, 9803], [1, 0], [0, -1], b);
      for (let t = 4; t < 30; t += 2.9) lounger2(s, [22011 + t * 0.86, 9641 - t * 0.51], [0.86, -0.51], [-0.51, -0.86], b);
      for (let t = 6; t < 60; t += 3.2) lounger2(s, [22040 + t * 0.53 - 2.6, 9624 + t * 0.85 + 1.6], [0.53, 0.85], [0.85, -0.53], b); }
    // ---- the pools' lit edges: pale stone by day, a teal line after dark
    for (const [p, h] of [[COURT_POOL, 0.12], [PINE_POOL, 0.12], [LAGOON, 0.14], [BEACH_POOL, 0.14], [ROUND_POOL, 0.14], [SQUARE_POOL, 0.14], [CLUB_POOL, 0.14]] as [P[], number][]) { const b = heightAt(...p[0]); for (const q of thick([...p, p[0]], 0.35, false)) prism(q, b - 0.3, b + h, plain(0xf0e6d4, 0xf0e6d4, { airy: true, neon: 0x2f9aa8 })); }
    // ---- the name in white letters on the roof, on a frame
    { const b = z + EAVE + 4.6; board(22006, 9784, b, "CULLINAN", 4, 0xffffff, ROOF, true); for (let x = 21996; x <= 22016; x += 4) rod([x, 9784], z + EAVE + 2, [x, 9784], b, 0.18, 0x565a62); }

    // ---- the car parks under white pointed awnings, the cars by the road, the gate house at the north corner
    for (const [x, y] of [[22039.6, 9829], [22042.5, 9824], [22045, 9820], [22047.5, 9816], [22050, 9811.5], [22052.5, 9807], [22032, 9824], [22034.5, 9820], [22037, 9815.5], [22039.5, 9811], [22042, 9807], [22044.5, 9802.5],
      [22077, 9763], [22079.6, 9758], [22082, 9753], [22085, 9748], [22087.8, 9743], [22090.5, 9738], [22093, 9733.5], [22069, 9758], [22071.6, 9753.5], [22074, 9749], [22076.8, 9744], [22079.5, 9739.5]]) {
      const q: P = [x - 0.4, y - 1.4], g = heightAt(...q);
      rod(q, g, q, g + 3.2, 0.12, 0xd9dcdb); prism(rect(q, SU, 4.6, 4.6), g + 3, g + 3.2, { roof: Roof.HIP, slope: 0.5, wc: 0xd8cdbd, rc: 0xe9e0d0 });
    }
    for (const [i, [x, y]] of [[22060, 9829], [22063, 9824], [22075, 9803], [22080, 9794.6], [22082.8, 9790], [22095, 9768], [22099, 9759], [22101.5, 9754], [22049, 9850]].entries()) if (on([x, y])) car(x, y, SU, 4130 + i);
    coach(22069.5, 9813, SU, 11, 0xf1f0ea); coach(22087, 9783, SU, 8, 0xf1f0ea);
    palm([22028.5, 9911], 8);

    // ==== the courtyard
    const g = heightAt(21990, 9740);
    // timber islands with loungers in the pale pool, the lawn square at its southern end
    for (const [x, y, l, w] of [[21979.5, 9771, 9, 6.5], [21988.5, 9763, 9, 6], [22004, 9739, 9, 5.5]]) {
      box(x, y, SU, l, w, g - 0.4, g + 0.4, plain(0x6e4535, 0x8a4f3c));
      for (const e of [-2.8, 0, 2.8]) lounger2(s, [x + SU[0] * e, y + SU[1] * e], SU, [-NE[0], -NE[1]], g + 0.4);
    }
    { const p = poly("22006,9724 22022,9716 22018,9701 22011,9699 22006,9710"); prism(p, g - 0.4, g + 0.25, plain(0x6f9a46, 0x74a544)); }
    for (const [x, y, r, h] of [[21981, 9746.5, 3.9, 4.6], [21990.2, 9744, 3.8, 4.4], [21976, 9741, 3.8, 4.2], [21986.2, 9733.6, 5.4, 6.4], [21974.3, 9726.4, 3.8, 4.2], [21996.2, 9721.6, 3.9, 4.4], [21997.6, 9730.6, 3.7, 4.6], [21987.6, 9721, 3.8, 4.2]]) {
      for (const q of thick(arc([x, y - 0.3], 2.5, 0, 340, 14), 0.5, false)) prism(q, g - 0.2, g + 0.35, plain(STONE_W, WHITE, { neon: 0x8a9a9a }));
      flower(s, [x, y], r, h);
    }
    // small thatched cabanas at the pool's head under the spine, a deck of sunbeds at its foot
    for (const [x, y] of [[21984.6, 9785], [21990, 9778.4], [21995.6, 9771], [22007.5, 9736], [22011, 9731]]) cabana(s, [x, y], SU, 2.8, g, 0x8a6e52);
    for (let k = 0; k < 8; k++) lounger2(s, [22012.6 + k * 1.3, 9735 - k * 2.2], [0.51, -0.86], [-0.86, -0.51], g);
    // planters and low hedges along the pool's sides
    for (const l of [line("21977,9791 21992,9768 21999,9754"), line("22003,9745 22016,9727"), line("21969,9777 21973,9768 21968,9750"), line("21970,9722 21992,9715 22000,9703")]) walk(l, 3.2, 1, (x, y) => { if (on([x, y])) s.bush(x, y, 1, Math.round(x * 3 + y)); });
    // dark parasols under the spine, white ones by the pergola
    for (const [x, y] of [[21975, 9795], [21981, 9789], [21987, 9783], [21993, 9774], [21999, 9764], [22004, 9754], [22009, 9746], [22014, 9736], [22021, 9731]]) { parasol([x, y], 0x6e5c4c, 1.7); table([x + 1.6, y - 1.2], 0xf0e8da, x); }
    // ---- the restaurant under white louvres beside the pool, a narrow water along its west side
    { const p = poly("21935,9747 21964,9747 21964,9789 21935,9789"), b = block(p, 4.2, 0x5d4a3c, 0x6d5a4a, { wall: Wall.GLASS });
      prism(offset(p, 0.5), b + 4.2, b + 4.6, plain(0x6d4e3c, 0x7a5a46, { airy: true }));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) box(21938.6 + i * 7.3, 9751.2 + j * 8.4, [1, 0], 6.2, 7.2, b + 4.6, b + 5, plain(0xe9e4d8, (i + j) % 5 === 2 ? 0xd4ccbc : 0xefeadf));
      slats(poly("21936,9740 21964,9740 21964,9746 21936,9746"), 3.2, 0x7a5a46, 1.2);
      for (let x = 21938; x < 21963; x += 3.4) table([x, 9743], 0xf0e8da, x); crowd(poly("21936,9739 21964,9739 21964,9746 21936,9746"), 8, 4140); }
    // ---- the pool among the pines: its loungers in a long row on the boards, parasols and more loungers on the two decks
    for (let k = 0; k < 17; k++) lounger2(s, [21939.6 + k * 0.95 + 1.2, 9723 - k * 1.6 + 0.6], [0.5, -0.86], [0.86, 0.5], heightAt(21946, 9712));
    for (const [x, y] of [[21946.5, 9736.5], [21950.5, 9738], [21958, 9731], [21962.5, 9733]]) { lounger([x, y], [0.4, -0.9], WHITE); parasol([x + 1.4, y + 1], 0xf2ede2, 1.3); }
    // the west terraces' parasols, the small kiosk in the north garden
    for (const [x, y] of [[21905, 9795], [21911, 9795], [21905, 9802], [21905, 9812], [21905, 9822]]) { parasol([x, y], 0x8a7868, 1.6); table([x + 1.4, y - 1], 0xf0e8da, y); }
    cabin([21966, 9880], [1, 0], 4, 0x6d5a48, false);

    // ==== the villas: dry stone walls below, a timber box with a great window above, a thin grey roof with a deep eave
    const villa = (p: P[], u: P, m: P) => {
      const b = block(p, 3.3, 0x938a7d, FLAT, { wall: Wall.STONE }), top = offset(p, -0.6);
      prism(top, b + 3.3, b + 6.4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x8f5a3b, rc: FLAT });
      // glazing on the walls towards the camera
      top.forEach((a, i) => { const c = top[(i + 1) % top.length], v = unit(a, c), l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (v[0] < 0.3 || l < 5) return; const q: P = [(a[0] + c[0]) / 2 + v[1] * 0.12, (a[1] + c[1]) / 2 - v[0] * 0.12]; box(...q, v, l * 0.6, 0.16, b + 3.9, b + 5.8, plain(GLASS, GLASS, { airy: true, neon: hash(Math.round(q[0]), 4151) < 0.6 ? LIT : undefined })); box(...q, v, l * 0.7, 0.2, b + 0.2, b + 2.7, plain(GLASS, GLASS, { airy: true, neon: hash(Math.round(q[1]), 4152) < 0.6 ? LIT : undefined })); });
      prism(offset(p, 0.7), b + 6.4, b + 6.75, { roof: Roof.HIP, slope: 0.16, wc: 0x45484f, rc: 0x84868c, airy: true });
      box(m[0] + u[0] * 2, m[1] + u[1] * 2, u, 1, 1, b + 7, b + 8, plain(0xb9bec1, 0xd9dcdb));
    };
    for (const [q, u, l, w, pool] of VILLAS) {
      villa(rect(q, u, l, w), u, q);
      const n: P = [-u[1], u[0]], at = (a: number, c: number): P => [q[0] + u[0] * a + n[0] * c, q[1] + u[1] * a + n[1] * c], h = heightAt(...q);
      // the terrace on the golf side: a pool or a sofa, two loungers, a square parasol
      lounger(at(-l / 2 - 3, -2.4), [-u[0], -u[1]]); lounger(at(-l / 2 - 3, -1), [-u[0], -u[1]]);
      shade(at(-l / 2 - 2.6, 3), [-u[0], -u[1]], "square", 0xf0e6d2, Math.round(q[0]));
      box(...at(-l / 2 - 1, 0), n, w * 0.6, 1.2, h, h + 0.5, plain(0x8a5c41, 0xd9cdb8));
      // the garden wall between two neighbours
      box(...at(-l / 2 - 2.5, w / 2 + 0.6), u, 7, 0.4, h - 0.5, h + 1.6, plain(0x938a7d));
      if (pool) { const c = at(...pool); box(...c, u, 6.4, 4.6, h - 0.3, h + 0.35, plain(STONE_W, 0xd8cfbe)); box(...c, u, 5.4, 3.6, h + 0.35, h + 0.4, plain(0x3f8f98, 0x4f9ea6, { neon: 0x2a8c9c })); }
    }
    { villa(BIG_VILLA, [0.87, 0.5], [22022, 9570]); const h = heightAt(22020, 9555);
      for (const [x, y] of [[22016, 9552], [22022.5, 9549.5], [22029, 9553]]) box(x, y, [0.87, 0.5], 5.4, 3.4, h - 0.3, h + 0.4, plain(STONE_W, 0x3f8f98));
      for (const [x, y] of [[22012, 9553], [22026, 9546.5]]) { lounger([x, y], [-0.5, -0.87]); shade([x + 3, y - 1], [-0.5, -0.87], "square", 0xf0e6d2, x); } }

    // ==== the lagoon: terraces of the swim-up rooms stepping across it, white walls between them; white steps along its western side
    { const h = heightAt(22070, 9610);
      for (const [x, y] of [[22060.8, 9599.6], [22063.4, 9604.4], [22066.2, 9609.6], [22069.2, 9614.8], [22072.4, 9619.4], [22076, 9622.8], [22081.6, 9624.6], [22087, 9625.4]]) {
        const u: P = [0.53, 0.85], n: P = [-0.85, 0.53];
        box(x, y, u, 4.2, 5.6, h - 0.4, h + 0.45, plain(0x8d8172, 0xd8cfbe));
        box(x + n[0] * -0.2 + u[0] * 2.1, y + n[1] * -0.2 + u[1] * 2.1, n, 5.6, 0.35, h + 0.45, h + 1.5, plain(STONE_W));
        lounger2(s, [x - u[0] * 0.7, y - u[1] * 0.7], u, [0.85, -0.53], h + 0.45); lounger2(s, [x + u[0] * 0.8, y + u[1] * 0.8], u, [0.85, -0.53], h + 0.45);
        if (hash(Math.round(x), 4161) < 0.5) slats(rect([x, y], u, 4, 3), 2.8, 0x8a6a52, 0.7);
      }
      for (const [x, y] of [[22056, 9621], [22058.8, 9625.6], [22061.8, 9630.6], [22065, 9635], [22069, 9638.4], [22074.5, 9639.4]]) box(x, y, [0.53, 0.85], 2, 1.6, h - 0.3, h + 0.5, plain(STONE_W, WHITE)); }
    // the flat-roofed bar at the lagoon's head, the white pergola at its foot
    block(foot(3.5, "22075,9651 22084,9655 22088,9642 22079,9638"), 3.5, 0x6d6a64, 0x8f938e);
    slats(foot(3.5, "22068,9587 22074,9589 22081,9576 22075,9573"), 3.2, WHITE, 1);
    // the strip of lawn with its thatched cabanas between the lagoon and the green hall
    { const h = heightAt(22095, 9600); for (const [x, y] of [[22083.5, 9601], [22087, 9596], [22090, 9590.6], [22092.8, 9585.4]]) { cabana(s, [x, y], [0.5, -0.87], 3.2, h, 0x8a6e52); lounger([x - 4, y - 2], [-0.87, -0.5]); } }
    kiosk(s, poly("22087,9610 22097,9613 22110,9592 22100,9586"), 3, 0x4f9066);
    // the little turfed pavilions in a row
    for (const [x, y] of [[22108, 9616], [22112.4, 9611], [22115, 9604.8], [22118.6, 9598]]) kiosk(s, rect([x, y], SU, 4.4, 4.4), 2.8);

    // ==== the green roofed hall: three turfed wings with white parapets about the grey gable with its ridge of skylights; the glazed front with its painted wall
    for (const [i, p] of GREEN_STRIPS.entries()) { const b = block(p, 6.2 + (i === 1 ? -0.6 : 0), WHITE, 0x4f9066, { wall: Wall.FLATS }); prism(offset(p, 0.15), b + 6.2 + (i === 1 ? -0.6 : 0), b + 6.5 + (i === 1 ? -0.6 : 0), plain(WHITE, 0x4f9066)); prism(offset(p, -0.7), b + 6.5 + (i === 1 ? -0.6 : 0), b + 6.6 + (i === 1 ? -0.6 : 0), plain(0x4f9066)); }
    { const b = heightAt(22125, 9635);
      prism(RIDGE, b, b + 7.4, { wall: Wall.CURTAIN, roof: Roof.HIP, slope: 0.34, wc: 0x9a958c, rc: 0x77767a, floor: 0 });
      for (let k = 2; k < 48; k += 2.6) box(22114.2 + k * 0.49, 9657.4 - k * 0.87, [0.49, -0.87], 1.9, 1.6, b + 9.5, b + 9.9, plain(0x3a4452, k % 5 < 2.6 ? 0x52606e : 0x3f4a58));
      for (const e of thick(line("22132,9608.6 22147,9616.4"), 0.6, false)) prism(e, b, b + 7.6, { wall: Wall.GLASS, wc: 0xd9dcdb, rc: WHITE });
      // the painted end of the eastern wing: blue, orange and yellow shapes
      for (const [i, c] of [0x2f7fc4, 0xf0902c, 0x2f9ac0, 0xf0c33c].entries()) { const x = 22162.6 + i * 3.1, y = 9601.8 + i * 1.65; box(x, y, [0.88, 0.47], 3.4, 0.4, b + 0.4, b + 5.4, plain(c)); box(x + 0.2, y - 0.3, [0.88, 0.47], 1.6, 0.2, b + 1.6 + (i % 2), b + 3.6 + (i % 2), plain(WHITE, WHITE, { airy: true })); } }
    // the blue court's posts stand by themselves; north of the hall the slatted roof, the round grey tent and the sheds along the boundary
    { const p = foot(4, "22152,9662 22166,9669 22172,9655 22158,9648"), b = block(p, 0.2, STONE_W, FLAT); slats(p, 3.6, 0xe9dfc8, 1.1); for (const q of p) rod(q, b, q, b + 3.6, 0.2, STONE_W);
      const q: P = [22164, 9642], h = heightAt(...q); turn(...q, [[h, 3.6], [h + 3, 3.6]], STONE_W); turn(...q, [[h + 3, 4.6], [h + 3.4, 4.4], [h + 5.4, 0.3]], 0x8b8d90);
      for (const [x, y] of [[22170, 9634], [22174.5, 9627], [22179, 9619], [22182.6, 9612]]) block(rect([x, y - 2], SU, 6, 4.6), 3, 0xd9d3c6, 0x8b8d90, { roof: Roof.HIP, slope: 0.3 }); }

    // ==== the stage and its audience: the dark stage house under a curved grey roof on its truss, rows of chairs on the pale floor
    { const p = poly("22099,9577 22115,9585 22123,9570 22106,9561"), h = block(rect([22108, 9578], [0.89, 0.46], 18, 9), 8, 0x55585f, 0x55585f);
      for (const c of p) rod(c, h, c, h + 10, 0.4, 0x3c3f45);
      prism(offset(p, 1.2), h + 9.4, h + 10.2, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.22, wc: 0x46494f, rc: 0x63666e });
      for (const [a, b] of [[p[0], p[1]], [p[1], p[2]], [p[2], p[3]], [p[3], p[0]]]) bar([a[0], a[1], h + 8.6], [b[0], b[1], h + 8.6], 0.18, 0x9aa0a4);
      prism(poly("22106,9561 22123,9570 22126,9565 22109,9556"), h, h + 1.1, plain(0x4a3b34, 0x6d5446));
      for (let k = 0; k < 6; k++) bar([22108 + k * 2.9, 9560.4 + k * 1.5, h + 7.6], [22108 + k * 2.9, 9560.4 + k * 1.5, h + 8.3], 0.45, 0x2b2e34, k % 2 ? 0x8a5ae0 : 0xe06ab0); }
    for (let row = 0; row < 7; row++) for (let k = 0; k < 9; k++) {
      const x = 22108 + k * 2.1 + row * 2.1, y = 9553.6 + k * 1.1 - row * 3.6 + 1.5; if (hash(row, k, 4171) < 0.12 || !on([x, y])) continue;
      const h = heightAt(x, y); box(x, y, [0.89, 0.46], 1, 0.8, h, h + 0.55, plain(0xbfb6a6, 0xf0ebe0)); box(x + 0.22, y - 0.42, [0.89, 0.46], 1, 0.16, h + 0.55, h + 1.1, plain(0xd9d2c4));
    }

    // ==== the straw roofed restaurants, the pink house with its roof garden
    { const h = heightAt(22140, 9565); thatch(s, foot(6, "22126.6,9579.6 22138,9586.6 22146.7,9565 22139,9559"), h, 6); thatch(s, foot(6, "22144.8,9576 22155,9581.5 22160.7,9570 22149.5,9563"), h, 5.4); }
    thatch(s, foot(6, "22080.8,9557.6 22092.4,9562.8 22105.6,9538 22094,9532"), heightAt(22090, 9540), 6);
    { const p = foot(5.5, "22077,9568 22087,9573 22092,9562 22082,9557"), b = block(p, 5.5, 0xe6c8b8, 0xd9bfae, { wall: Wall.PLAIN }); prism(offset(p, -1), b + 5.5, b + 5.7, plain(0xeadfce)); palm([22081, 9560], 9); }
    for (const [x, y] of [[22126, 9556], [22131, 9552], [22136, 9548], [22150, 9566], [22156, 9560], [22160, 9567]]) { parasol([x, y], 0xf2ede2, 1.5); table([x + 1.5, y - 1], 0x8a6248, x); }
    // ---- the curved pool: thatched cabanas with their curtains along the inner side, loungers lying in the shallows
    { const h = heightAt(22085, 9520);
      for (const [x, y] of [[22073, 9554.4], [22076.4, 9549.8], [22079.4, 9544.6], [22082.2, 9540], [22085, 9535.2], [22088, 9530.4], [22091.4, 9526.2], [22096, 9524], [22101.6, 9526], [22106, 9529]]) cabana(s, [x, y - 0.8], [0.52, -0.85], 3.2, h);
      walk(line("22066,9545 22074,9532 22081,9521 22092,9517 22102,9520"), 2.3, 1, (x, y, dx, dy) => { if (hash(Math.round(x * 5), 4181) < 0.8) box(x, y, [dy, -dx], 2, 0.8, h - 0.1, h + 0.3, plain(WHITE)); }); }

    // ==== the water park
    { const h = heightAt(22195, 9565), GREEN = 0x5aa844, LIME = 0x9ccc52, ORANGE = 0xe8702c, YELLOW = 0xf0c032, CREAM2 = 0xf2efe2, POLE = 0x6cae46;
      const p3 = (x: number, y: number, up: number): [number, number, number] => [x - 0.18 * up, y - 0.72 * up, up];
      // the green steel tower with its decks, rails and stairs
      const deck = (q: P, w: number, up: number) => { prism(rect(q, SU, w, w), h + up - 0.35, h + up, plain(0xb9bec1, 0xc9ced1)); rail2(s, rect(q, SU, w, w), h + up, POLE); };
      for (const [x, y, w, up] of [[22192, 9563, 8, 12], [22189, 9574, 5, 9], [22198, 9556, 4, 7], [22197, 9575, 5, 14]] as [number, number, number, number][]) {
        for (const c of rect([x, y], SU, w, w)) rod(c, h, c, h + up, 0.26, POLE);
        for (let k = 3; k < up; k += 3) prism(rect([x, y], SU, w, 0.3), h + k, h + k + 0.25, plain(POLE));
        deck([x, y], w, up);
      }
      for (let k = 0; k < 16; k++) box(22183.6 + k * 0.42, 9571 - k * 0.72, SU, 0.9, 2.2, h + k * 0.75, h + k * 0.75 + 0.3, plain(POLE, 0xc9ced1));
      // landings and their little roofs, the beige deck at the top of the stair, the yellow bowl low on the south side
      for (const [x, y, w, up, c] of [[22189, 9574, 5.4, 9.3, 0xf0c032], [22197, 9575, 5.4, 14.3, 0xd9cdb8], [22198, 9556, 4.4, 7.3, 0xe8702c], [22192, 9563, 3, 15.4, 0x5aa844]] as [number, number, number, number, number][]) {
        for (const e of rect([x, y], SU, w - 0.8, w - 0.8)) rod(e, h + up, e, h + up + 2.2, 0.12, CREAM2);
        prism(rect([x, y], SU, w, w), h + up + 2.2, h + up + 2.5, { roof: Roof.HIP, slope: 0.4, wc: c, rc: c, airy: true });
      }
      prism(foot(12, "22195,9590 22204,9595 22208,9588 22199,9583"), h + 11.6, h + 12, plain(0xd9cdb8, 0xe6d9bc));
      flume([p3(22189, 9574, 9), ...coil([22185.4 - 0.9, 9566.4 - 3.6], 3.4, 80, 1.5, 6, 2), p3(22181, 9557, 0.5)], 2, [YELLOW, ORANGE], { tube: true, each: 5, legs: POLE });
      flume([p3(22197, 9575, 9), p3(22204, 9571, 7), p3(22209, 9566, 5), p3(22212, 9557, 3), p3(22217, 9552, 0.5)], 2.2, [LIME, GREEN], { each: 3, legs: POLE });
      for (let k = 0; k < 14; k++) { const x = 22183 + hash(k, 4301) * 20, y = 9551 + hash(k, 4302) * 24; rod([x, y], h, [x, y], h + 4 + hash(k, 4303) * 9, 0.22, k % 3 ? POLE : 0x9ccc52); }
      // the striped flumes: an open green and cream one winding down the eastern side, the yellow loop on top, the green coil behind
      const winding = [p3(22197, 9575, 14), p3(22205, 9584, 13), p3(22212, 9578, 11.4), p3(22206, 9571, 10), p3(22200, 9580, 8.8), p3(22207, 9588, 7.6), p3(22216, 9577, 6), p3(22214, 9565, 4.6), p3(22205, 9562, 3.4), p3(22206, 9553, 2), p3(22213, 9547, 0.6)];
      flume(winding, 2.6, [GREEN, CREAM2, LIME], { tube: true, each: 3, legs: POLE, post: 9 });
      flume([p3(22197, 9575, 14.4), ...coil([22209 - 2.6, 9592 - 10.4], 4.6, 120, -1.4, 14, 9).map(([x, y, up]) => [x, y, up] as [number, number, number]), p3(22219, 9570, 6), p3(22220, 9560, 3)], 2, [YELLOW, CREAM2], { tube: true, each: 4, legs: POLE });
      flume([p3(22192, 9568, 12.4), ...coil([22195 - 2.3, 9602 - 9.2], 4.8, -100, 1.7, 12.8, 8), p3(22184, 9590, 5), p3(22180, 9574, 2), p3(22176, 9568, 0.4)], 2, [GREEN, 0x3f8a3a], { tube: true, each: 3, legs: POLE });
      // the three racers side by side, orange, white and green
      for (const [i, d] of [0, 2.3, 4.6].entries()) flume([p3(22192 + d * 0.8, 9565 + d * 0.5, 12), p3(22202 + d * 0.8, 9566 + d * 0.5, 10), p3(22209 + d * 0.8, 9561 + d * 0.5, 7.4), p3(22214 + d * 0.8, 9552 + d * 0.5, 4), p3(22220 + d * 0.8, 9544 + d * 0.5, 1.2), p3(22224 + d * 0.8, 9540 + d * 0.5, 0.4)], 2, i === 1 ? [CREAM2, ORANGE, GREEN] : [ORANGE, GREEN, CREAM2], { each: 3.4, legs: POLE, water: false });
      // the great green funnel, its mouth towards the splash floor
      { const a: P = [22195, 9556], b: P = [22208, 9544], u = unit(a, b), n: P = [-u[1], u[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        /** A point of the funnel's skin: `t` along it, `i` of 12 round it from one lip to the other. */
        const skin = (t: number, i: number): [number, number, number] => { const r = 1.4 + t * t * 4, ang = Math.PI * (0.8 + (i / 12) * 1.4); return [a[0] + u[0] * len * t + n[0] * Math.cos(ang) * r, a[1] + u[1] * len * t + n[1] * Math.cos(ang) * r, h + 8.4 - t * 6 + r * 0.6 + Math.sin(ang) * r]; };
        for (let k = 0; k < 9; k++) for (let j = 0; j < 12; j++) sail([skin(k / 9, j), skin((k + 1) / 9, j), skin((k + 1) / 9, j + 1), skin(k / 9, j + 1)], k % 3 === 2 ? LIME : j % 4 < 2 ? GREEN : 0x4a9638, { thick: 0.25 });
        for (let j = 0; j < 12; j++) bar(skin(1, j), skin(1, j + 1), 0.3, CREAM2);
        flume([p3(22192, 9563, 12), p3(22190, 9564, 11), p3(22192, 9560, 9), p3(22196, 9556, 8.6)], 2.4, [GREEN], { tube: true });
        flume([[b[0] - 1, b[1], 2], [22211, 9540, 0.5], [22216, 9537.5, 0.4]], 2.4, [LIME, GREEN], { each: 2 }); }
      // the children's castle: orange posts, a caged umbrella top, its short coils, the little slides into the floor
      { const q: P = [22184, 9560];
        for (const c of rect(q, SU, 5, 5)) rod(c, h, c, h + 6.6, 0.24, ORANGE);
        deck(q, 5, 3); deck([22185.5, 9557], 3.4, 5);
        turn(...q, [[h + 6.6, 3.2], [h + 7.4, 2.6], [h + 8.4, 0.3]], CREAM2); turn(...q, [[h + 8.4, 0.8], [h + 9.6, 0.6], [h + 10.4, 0.1]], GREEN);
        flume([[22184, 9560, 5], ...coil([22188, 9551], 3, 130, -1.3, 4.6, 1.2), [22192, 9544, 0.3]], 1.4, [ORANGE, GREEN], { tube: true, each: 2 });
        flume([[22183, 9558, 3], [22178, 9555, 2], [22173, 9556, 0.3]], 1.6, [YELLOW], { each: 3 });
        flume([[22186, 9563, 4.4], ...coil([22178.6, 9564], 2.8, 0, 1.2, 3.6, 0.8)], 1.3, [CREAM2, GREEN], { tube: true, each: 2 });
        slide([[22181, 9556, 2.4], [22178, 9549, 0.3]], LIME, 1.6); }
      // the mushroom fountain, the pink octopus, sprays on coloured poles
      { const q: P = [22201, 9540]; rod(q, h, q, h + 3, 0.22, 0xd23b2e); turn(...q, [[h + 2.8, 2], [h + 3.4, 1.7], [h + 4, 0.3]], WHITE); for (let k = 0; k < 6; k++) turn(q[0] + Math.cos(k) * 1.2, q[1] + Math.sin(k) * 1.2, [[h + 3.5, 0.3], [h + 3.8, 0.1]], 0xd23b2e); }
      { const q: P = [22176, 9542]; turn(...q, [[h, 1.4], [h + 1.4, 1.2], [h + 2.2, 0.3]], 0xe58fa8); for (let k = 0; k < 5; k++) rod([q[0] + Math.cos(k * 1.26) * 2.2, q[1] + Math.sin(k * 1.26) * 2.2], h, q, h + 0.8, 0.3, 0xe58fa8); }
      for (const [x, y, c] of [[22180, 9540, 0x2f6fc0], [22185, 9545, 0xf0c33c], [22191, 9537, 0xd23b2e], [22196, 9534.6, 0x2f9a6a], [22173, 9563, 0xf0c33c], [22172, 9552, 0x2f6fc0]]) { rod([x, y], h, [x, y], h + 2.4, 0.16, c); turn(x, y, [[h + 2.3, 0.5], [h + 2.7, 0.2]], 0xe2f7fb); }
      crowd(SPLASH, 16, 4190); }
    // the white house by the slides, the turfed bar with its straw awning and sheds behind the pools
    kiosk(s, foot(4, "22218,9536 22230,9542 22233,9535 22221,9529"), 4, 0xd9c2b0);
    { const h = kiosk(s, foot(4, "22168,9512 22186,9522 22190,9516 22172,9507"), 4);
      prism(foot(3, "22173,9511 22190,9521 22193,9514 22176,9504"), h + 2.8, h + 3.1, { roof: Roof.HIP, slope: 0.4, wc: 0x9c7f50, rc: THATCH }); }
    thatch(s, foot(3.6, "22180,9503 22193,9510 22197,9500 22184,9493"), heightAt(22185, 9500), 3.6);
    for (const q of ["22169,9493 22175,9496 22178,9490 22172,9487", "22177,9497 22183,9500 22186,9494 22180,9491"]) kiosk(s, foot(3, q), 3);
    block(foot(3, "22171,9486 22177,9489 22180,9483 22174,9480"), 3, 0x8a6a52, 0x8a7a6a, { roof: Roof.HIP, slope: 0.35 });

    // ==== the shell hall by the pools: a barrel of straw coloured slats on great timber arches, ribbed fins at both sides, the ribbed tunnel that leads to it
    {       const A: P = [22125.6, 9517.4], u: P = [0.49, -0.87], n: P = [0.87, 0.49], LEN = 36, W = 12, h = heightAt(22135, 9502), WOOD = 0xc89c5e, STRAWROOF = 0xbf9a62;
      const at = (a: number, c: number): P => [A[0] + u[0] * a + n[0] * c, A[1] + u[1] * a + n[1] * c], p3 = (a: number, c: number, up: number): [number, number, number] => [...at(a, c), h + up];
      const over = (a: number, c: number) => 5.4 + 5.2 * (1 - (c / W) ** 2) + 1.6 * ((a / LEN) * 2 - 1) ** 2;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) {
        const a0 = 2 + (i * (LEN - 4)) / 6, a1 = 2 + ((i + 1) * (LEN - 4)) / 6, c0 = -W + (j * W) / 5, c1 = c0 + W / 5;
        sail([p3(a0, c0, over(a0, c0)), p3(a1, c0, over(a1, c0)), p3(a1, c1, over(a1, c1)), p3(a0, c1, over(a0, c1))], (i + j) % 2 ? STRAWROOF : 0xb4905a, { thick: 0.3 });
      }
      // the arches: two at each end, one high, one inside it
      const arch = (a: number, span: number, high: number, r: number) => { let q = p3(a, -span, 0); for (let k = 1; k <= 18; k++) { const c = -span + (k * span) / 9, next = p3(a, c, high * Math.sqrt(Math.max(0, 1 - (c / span) ** 2))); bar(q, next, r, WOOD, 0x9a6a34); q = next; } };
      for (const [a, high] of [[0, 15], [LEN, 14]] as [number, number][]) { arch(a, W + 2.6, high, 0.55); arch(a + (a ? -2.2 : 2.2), W + 0.4, high - 2.6, 0.32); for (let c = -W + 3; c < W - 1; c += 3) bar(p3(a, c, over(a, c)), p3(a, c, high * Math.sqrt(Math.max(0, 1 - (c / (W + 2.6)) ** 2))), 0.14, WOOD); }
      // the fins along the sides and the edge beams
      for (const e of [-1, 1]) { for (let a = 2; a <= LEN - 2; a += 3.2) bar(p3(a, e * (W + 3.6), 0), p3(a, e * W, over(a, e * W) + 2.4), 0.26, WOOD); for (let a = 2; a < LEN - 3; a += 5) bar(p3(a, e * W, over(a, e * W)), p3(a + 5, e * W, over(a + 5, e * W)), 0.3, WOOD, 0x9a6a34); }
      for (const a of [7, 18, 29]) for (const c of [-9, 9]) rod(at(a, c), h, at(a, c), h + over(a, c), 0.24, WOOD);
      for (let a = 6; a < LEN - 3; a += 4) for (let c = -7; c <= 7; c += 4.6) table(at(a, c), 0xf0e8da, a + c);
      crowd([at(4, -9), at(4, 9), at(LEN - 4, 9), at(LEN - 4, -9)], 14, 4200);
      // the tunnel of hoops towards the hotel
      for (let k = 0; k < 9; k++) { const a = -2 - k * 1.9; let q = p3(a, -3.6, 0); for (let j = 1; j <= 8; j++) { const c = -3.6 + j * 0.9, next = p3(a, c, 4.6 * Math.sqrt(Math.max(0, 1 - (c / 3.6) ** 2))); bar(q, next, 0.2, WOOD, k % 2 ? 0x9a6a34 : undefined); q = next; } }
      for (const c of [-2.4, 0, 2.4]) bar(p3(-2, c, c ? 3.5 : 4.7), p3(-17.2, c, c ? 3.5 : 4.7), 0.14, WOOD);
      // the white tensile roof at its seaward mouth
      sail([p3(LEN + 1, -7, 3.6), p3(LEN + 7, -2, 4.8), p3(LEN + 8, 6, 3.6), p3(LEN + 1, 7, 4.4)], WHITE, { airy: true }); for (const [a, c] of [[LEN + 1, -7], [LEN + 8, 6], [LEN + 1, 7]]) rod(at(a, c), h, at(a, c), h + 4.4, 0.12, WHITE);
    }

    // ==== the palm garden towards the beach: the sand playground with its white gazebo, the straw pergola beside the courts, the beach club's white houses
    for (let k = 0; k < 34; k++) {
      const x = 22110 + hash(k, 4311) * 42, y = 9471 + hash(k, 4312) * 28; if (!on([x, y]) || !s.clear(x, y, 1.4)) continue;
      const b = heightAt(x, y);
      if (k % 4 === 0) s.tree([x, y], 1.5, "citrus", 4313 + k);
      else if (k % 4 === 1) { turn(x, y, [[b, 1.3], [b + 0.6, 1.2], [b + 0.65, 0.3]], WHITE); person(x + 1.6, y, k); }
      else { table([x, y], WHITE, k, 0xb99a74); if (k % 8 === 2) parasol([x + 1.2, y + 0.8], 0xf2ede2, 1.2); }
    }
    { const h = heightAt(22125, 9480), q: P = [22119, 9474]; for (let k = 0; k < 8; k++) { const a = k * 0.785, c: P = [q[0] + Math.cos(a) * 3.4, q[1] + Math.sin(a) * 3.4]; rod(c, h, c, h + 3, 0.12, WHITE); bar([c[0], c[1], h + 3], [q[0], q[1], h + 4.8], 0.1, WHITE); }
      playground([22130, 9474], 6, 4210); for (const [x, y] of [[22114, 9488], [22122, 9497], [22138, 9490], [22146, 9486], [22112, 9470]]) { shade([x, y], [0.5, -0.87], "bare", WHITE, x); }
      for (const [x, y] of [[22133, 9493], [22108, 9482], [22142, 9474]]) { const c: P = [x, y], b = heightAt(x, y); rod(c, b, c, b + 2.4, 0.1, WHITE); turn(x, y, [[b + 2.2, 2], [b + 3, 0.2]], 0xf2ede2); } }
    thatch(s, poly("22092,9490 22099,9494 22112,9466 22105,9462"), heightAt(22100, 9478), 3.8);
    { const p = foot(5, "22101,9460 22116,9467 22124,9452 22109,9445"), b = block(p, 5.2, WHITE, 0xe3d8c6, { wall: Wall.PLAIN }); prism(offset(p, 0.3), b + 5.2, b + 5.8, plain(WHITE, 0xe9e0d0)); prism(offset(p, -0.5), b + 5.8, b + 5.9, plain(0xd9ccb8));
      for (let k = 0; k < 5; k++) box(22101 + k * 2.6, 9455.4 - k * 2.3, [0.66, -0.75], 1.4, 0.3, b + 0.2, b + 3.4, plain(GLASS, GLASS, { airy: true, neon: LIT }));
      for (const [x, y] of [[22108, 9452], [22112, 9455], [22112.6, 9448]]) { table([x, y], WHITE, x); person(x + 1.4, y, x); turn(x, y, [[b + 5.9, 0.7], [b + 6.6, 0.7]], 0x6a5a48); } }
    thatch(s, foot(4, "22103,9446 22123,9455 22129,9446 22109,9436"), heightAt(22115, 9442), 4);
    { const p = foot(3.4, "22111,9438 22128,9447 22137,9432 22120,9423"); slats(p, 3.2, WHITE, 1.3); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) table([p[0][0] * (1 - i / 3) + p[2][0] * (i / 3) + (j - 1) * 3.6, p[0][1] * (1 - i / 3) + p[2][1] * (i / 3) + (j - 1) * 1.4], 0xf0e8da, i + j); }
    kiosk(s, foot(3, "22094,9404 22105,9410 22109,9404 22098,9398"), 3.2); kiosk(s, foot(3, "22107,9412 22114,9416 22118,9409 22111,9405"), 3.2);
    // the beach club's white star sails over tables, beds round them
    for (const [i, [x, y]] of [[22104, 9394], [22113, 9389], [22122, 9384], [22110, 9380], [22118, 9397], [22126, 9378], [22104, 9383]].entries()) {
      const b = heightAt(x, y), up = 3.4 + (i % 3) * 0.5; rod([x, y], b, [x, y], b + up + 1, 0.14, WHITE);
      for (let k = 0; k < 4; k++) { const a = k * 1.571 + i * 0.5; sail([[x, y, b + up + 1], [x + Math.cos(a - 0.72) * 2.7, y + Math.sin(a - 0.72) * 2.7, b + up + 0.2], [x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, b + up - 0.4], [x + Math.cos(a + 0.72) * 2.7, y + Math.sin(a + 0.72) * 2.7, b + up + 0.2]], k % 2 ? WHITE : 0xefe8da, { airy: true, neon: i % 2 ? 0x8a7050 : undefined }); }
      table([x + 2, y - 1.6], WHITE, i); shade([x - 2.4, y - 2.4], [0.5, -0.87], "bare", WHITE, i);
    }
    // grey straw parasols with white loungers on the sand, and on the lawns among the palms
    parasols(s, poly("22118,9396 22138,9379 22150,9384 22175,9400 22192,9414 22183,9428 22178,9436 22150,9421 22132,9420"), 4.4, 4.8, 4400);
    parasols(s, poly("22196,9431 22212,9430 22240,9448 22232,9465 22212,9459 22196,9448"), 4.2, 4.8, 4500);
    for (const [i, p] of LAWN_PARASOLS.entries()) parasols(s, p, 4.6, 5.4, 4600 + i * 100);
    // the straw beach bar, the little wooden lookout, a boat drawn up
    thatch(s, foot(3.4, "22198,9456 22207,9461 22210,9454 22201,9449"), heightAt(22203, 9452), 3.4);
    { const q: P = [22203, 9436], h = heightAt(...q); for (const c of rect(q, [0.83, 0.55], 2.4, 2.4)) rod(c, h, c, h + 3.2, 0.14, TIMBER); box(...q, [0.83, 0.55], 2.8, 2.8, h + 3, h + 3.3, plain(DECKING)); rail2(s, rect(q, [0.83, 0.55], 2.8, 2.8), h + 3.3, TIMBER); prism(rect(q, [0.83, 0.55], 3.2, 3.2), h + 5.2, h + 5.4, { roof: Roof.HIP, slope: 0.5, wc: 0x9c7f50, rc: THATCH }); for (const c of rect(q, [0.83, 0.55], 2.4, 2.4)) rod(c, h + 3.3, c, h + 5.2, 0.09, TIMBER); }
    { const h = heightAt(22205, 9421); box(22205.5, 9421, [0.45, -0.89], 5.2, 1.2, h + 0.1, h + 0.6, plain(0xd9d4ca, WHITE)); box(22205.5, 9421, [0.45, -0.89], 2.2, 1.6, h + 0.2, h + 0.45, plain(0x2f5f9e)); }
    // palms in ranks all through the garden and down to the parasols on the sand
    for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) {
      const k = i * 31 + j, q: P = [22128 + i * 7.4 - j * 4.2 + (hash(k, 4221) - 0.5) * 3.6, 9392 + i * 4.9 + j * 7.4 + (hash(k, 4222) - 0.5) * 3.6];
      if (hash(k, 4223) < 0.68 && (LAWN_PARASOLS.some(p => inside(p, ...q)) || (inside(SAND, ...q) && q[1] > 9396 + (q[0] - 22130) * 0.62))) palm(q, 7.5 + hash(k, 4224) * 4.5, k + 4225, 2.6);
    }
    // the pitch's goals and ball nets
    for (const [a, b] of [["22227.6,9522.4", "22233.6,9525.6"], ["22240.6,9478", "22246.6,9481"]]) { const p = line(a)[0], q = line(b)[0], h = heightAt(...p); rod(p, h, p, h + 2.4, 0.12, WHITE); rod(q, h, q, h + 2.4, 0.12, WHITE); rod(p, h + 2.4, q, h + 2.4, 0.12, WHITE); }
    { const h = heightAt(22245, 9464); for (const q of [[22241.6, 9467], [22252.6, 9468]] as P[]) rod(q, h, q, h + 2.5, 0.1, YELLOW_POST); for (const f of [1.7, 2.1, 2.5]) rod([22241.6, 9467], h + f, [22252.6, 9468], h + f, 0.05, WHITE); }
    crowd(PITCH, 5, 4230);

    // ==== the beach cabanas west of the club: rows of straw pyramids, each with its two beds towards the sea, palms on the lawn behind, a bar with a turfed roof
    { const a: P = [0.84, 0.54], b: P = [-0.54, 0.84];
      for (let j = 0; j < 5; j++) for (let i = -1; i < 15; i++) {
        const q: P = [22000 + a[0] * (i * 9 + (j % 2) * 4.5) + b[0] * j * 9.4, 9310 + a[1] * (i * 9 + (j % 2) * 4.5) + b[1] * j * 9.4];
        if (!inside(CABANAS, ...q) || (q[0] > 22015 && q[0] < 22036 && q[1] > 9353 && q[1] < 9376)) continue;
        cabin(q, a, 3.8, j > 1 ? 0x7d6650 : STRAW, true);
        if (j < 2) { lounger([q[0] + 1.3 - b[0] * 3.6, q[1] - b[1] * 3.6], [-b[0], -b[1]]); lounger([q[0] - 0.4 - b[0] * 3.6, q[1] - 1.1 - b[1] * 3.6], [-b[0], -b[1]]); }
        if (hash(i, j, 4241) < 0.15) person(q[0] - b[0] * 5, q[1] - b[1] * 5, i * 7 + j);
        if (j > 0 && hash(i, j, 4242) < 0.62) palm([q[0] + a[0] * 4.5 + b[0] * 1.5, q[1] + a[1] * 4.5 + b[1] * 1.5], 6.5 + hash(i, j, 4243) * 3, i * 13 + j, 2.4);
      }
      // the boards between them, running down to the water
      for (let i = 0; i < 13; i++) { const q: P = [22004.6 + a[0] * i * 9, 9312.8 + a[1] * i * 9]; for (let k = 0; k < 7; k++) { const x = q[0] + b[0] * (k * 3 - 1), y = q[1] + b[1] * (k * 3 - 1); if (inside(CABANAS, x, y)) box(x, y, b, 3, 1.3, heightAt(x, y) - 0.2, heightAt(x, y) + 0.12, plain(0xbfae92, 0xcdbb9c)); } }
      for (let t = 8; t < 118; t += 8.4) palm([21991 + a[0] * t, 9343 + a[1] * t - 1], 7 + hash(Math.round(t), 4244) * 3, Math.round(t), 2.6); }
    kiosk(s, foot(3.5, "22019,9368 22029,9374 22034,9367 22024,9361"), 3.5);

    // ==== the piers: planks on posts over the sea
    const planks = (p: P[], colour: number, top: number) => { prism(p, 0.65, 0.9, plain(0x6d4a36, colour)); walk([...p, p[0]], 4.4, 1, (x, y) => { if (on([x, y])) turn(x, y, [[-0.3, 0.3], [top, 0.3]], 0x5d4434); }); };
    for (const l of [WEST_GANG, EAST_GANG]) {
      for (const q of thick(l, 4.4, false)) prism(q, 0.65, 0.92, plain(0x6d4a36, 0xb98a66));
      // the chequer of pale boards laid over the gangways
      walk(l, 1.4, 0.7, (x, y, dx, dy, at) => { for (const [i, e] of [-1.4, 0, 1.4].entries()) if ((i + Math.round(at / 1.4)) % 2 && on([x, y])) { const b = Math.max(0.92, heightAt(x, y) + 0.04); box(x - dy * e, y + dx * e, [dx, dy], 1.3, 1.3, b, b + 0.06, plain(0xd9ccb8)); } });
    }
    for (const l of [WEST_GANG, EAST_GANG]) for (const e of [-2.1, 2.1]) rail([[l[0][0] + e, l[0][1]], ...l.slice(1).map(([x, y]): P => [x + e, y])], TIMBER, 0.07);
    planks(WEST_HEAD, 0x9a6448, 0.9);
    planks(EAST_HEAD, 0xb08a6c, 1.6); rail([...EAST_HEAD, EAST_HEAD[0]], 0xf0e8da, 0.06);
    // ---- the western pier: two files of thatched cabanas with curtains either side of the dark walk, a platform with a ladder beside each
    { const u: P = [0.48, -0.877], n: P = [0.877, 0.48], at = (a: number, c: number): P => [22152 + u[0] * a + n[0] * c, 9353.5 + u[1] * a + n[1] * c];
      for (const q of thick([at(0, 0), at(72, 0)], 2.4, false)) prism(q, 0.9, 0.98, plain(0x5d3a2c));
      for (let k = 0; k < 12; k++) for (const e of [-1, 1]) {
        const a = 1.6 + k * 6.1 + (e < 0 ? 1.2 : 0), q = at(a, e * 5.4);
        cabana(s, q, u, 4, 0.95, hash(k, e, 4251) < 0.5 ? 0xb8965e : 0xaa8a58);
        for (const f of [-1.8, 1.8]) for (const c of [3.6, 7.2]) rod(at(a + f, e * c), -0.3, at(a + f, e * c), 0.7, 0.16, 0x5d4434);
        // the sunbathing step beyond each cabana, over the water, its ladder
        const side = at(a, e * 10); box(...side, u, 3, 3, 0.55, 0.8, plain(0x6d4a36, k < 4 || e < 0 && k < 7 ? 0xe9e0d0 : 0xa98466)); for (const f of [-1.2, 1.2]) rod(at(a + f, e * 11.3), -0.3, at(a + f, e * 11.3), 0.75, 0.13, 0x5d4434);
        for (const f of [-0.4, 0.4]) rod(at(a + f, e * 11.6), -0.2, at(a + f, e * 11.6), 1.7, 0.07, 0xd9dcdb);
      }
      cabana(s, at(76, -4), u, 4.6, 0.95); cabana(s, at(73.5, 6.5), u, 4.6, 0.95);
      for (const [a, c, col] of [[70, 0, 0xf4f4f0], [72, 2, 0xd23b2e]]) { const q = at(a, c); rod(q, 0.9, q, 8, 0.12, 0xd9dcdb); box(q[0] + 1.1, q[1], [1, 0], 2, 0.1, 6.6, 7.9, plain(col, col, { airy: true })); } }
    // ---- the eastern pier: rows of white canvas sunshades and loungers round the straw pavilion
    { const u: P = [0.545, -0.838], n: P = [0.838, 0.545], at = (a: number, c: number): P => [22259.2 + u[0] * a + n[0] * c, 9430 + u[1] * a + n[1] * c];
      for (let i = 0; i < 12; i++) for (const [j, c] of [-6.2, -2.2, 2.2, 6.2].entries()) {
        const a = 2 + i * 3.7; if (Math.abs(a - 24) < 5 && j > 0 && j < 3) continue;
        const q = at(a, c), k = i * 4 + j;
        for (const d of [-0.6, 0.6]) lounger2(s, at(a + d, c), [-n[1], n[0]], n, 0.9);
        rod(q, 0.9, q, 3, 0.08, 0xe9e2d4); prism(rect(q, u, 3, 2.9), 2.9, 3.05, { roof: Roof.HIP, slope: 0.3, wc: 0xd9d0c0, rc: k % 5 ? 0xf2ede2 : 0xe6dfd0 });
      }
      const q = at(24, 0); for (const c of rect(q, u, 7, 7)) rod(c, 0.9, c, 4, 0.18, TIMBER); box(...q, u, 3, 3, 0.9, 2, plain(TIMBER, 0xd9cdb8)); prism(rect(q, u, 8, 8), 4, 4.3, { roof: Roof.HIP, slope: 0.55, wc: 0x9c7f50, rc: THATCH });
      rod(at(49, 0), 0.9, at(49, 0), 7.5, 0.1, 0xd9dcdb); box(at(49, 0)[0] + 1, at(49, 0)[1], [1, 0], 1.8, 0.1, 6.2, 7.4, plain(0xd23b2e, 0xd23b2e, { airy: true })); }
    // lanterns along both piers' walks
    for (const [a, d] of [[[22130, 9386], [22150, 9353]], [[22152, 9353], [22186, 9291]], [[22242, 9458], [22259, 9429]], [[22261, 9427], [22282, 9394]]] as [P, P][]) walk([a, d], 9, 3, (x, y) => { if (on([x, y])) { rod([x, y], 0.9, [x, y], 2.6, 0.07, TIMBER); turn(x, y, [[2.5, 0.28], [2.9, 0.24]], 0xffd9a0); box(x, y, [1, 0], 0.4, 0.4, 2.9, 3.1, plain(0xffd9a0, 0xffd9a0, { airy: true, neon: LIT })); } });
    // the swimming line's buoys off both piers
    for (let k = 0; k < 26; k++) { const q: P = [22200 + k * 3.9, 9292 + k * 3.2 + Math.sin(k) * 2]; if (on(q) && inside(ZONES.cullinan, ...q) && s.classAt(...q) === C.SEA) turn(...q, [[0, 0.45], [0.5, 0.3]], k % 2 ? 0xf0902c : WHITE); }

    // ==== the golf clubhouse: stone and dark timber walls with wide glazing under the crossing gables of a grey metal roof
    { const h = heightAt(21805, 9825);
      const hall = (p: P[], top: number, slope: number) => {
          prism(p, h - 1.5, h + top, { wall: Wall.STONE, roof: Roof.PLAIN, wc: 0x7b6e60, rc: FLAT });
        p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [u[1], -u[0]]; if (u[0] < 0.3 || l < 5) return;
          for (let t = 1.6; t < l - 1; t += 3.6) { const q: P = [a[0] + u[0] * (t + 0.9) + n[0] * 0.12, a[1] + u[1] * (t + 0.9) + n[1] * 0.12]; box(...q, u, 2.6, 0.16, h + 0.3, h + 3.6, plain(0x2b343c, 0x2b343c, { airy: true, neon: hash(Math.round(q[0]), Math.round(q[1]), 4261) < 0.7 ? LIT : undefined })); box(q[0] - u[0] * 1.55, q[1] - u[1] * 1.55, u, 0.4, 0.45, h, h + top, plain(0x6d4032)); } });
        prism(offset(p, 1.4), h + top, h + top + 0.45, { roof: Roof.HIP, slope, wc: 0x44474e, rc: 0xa2a6aa, airy: true });
      };
      hall(poly("21764.5,9808 21786,9805 21788,9838 21764,9838"), 4.6, 0.3); hall(poly("21785.5,9784.5 21817,9787 21819,9828 21785,9826"), 5, 0.32);
      hall(poly("21766,9823 21832,9826 21832,9845 21766,9840"), 4.8, 0.34); hall(poly("21789.5,9840 21802,9841 21801.5,9865 21789,9863.5"), 4.4, 0.34);
      hall(poly("21828,9825 21863,9827 21862,9849 21828,9846"), 4.4, 0.3); hall(poly("21830.5,9839 21841,9839.6 21840.5,9853.5 21830,9853"), 4.6, 0.4);
      // the skylight band by the southern eave, chimneys and vents
      for (let x = 21789; x < 21815; x += 3.4) box(x + 1.6, 9788.8, [1, 0.07], 3, 4.4, h + 6.9, h + 7.3, plain(0x55606c, 0x68727e));
      for (const [x, y] of [[21777, 9828], [21790, 9824], [21809, 9826], [21835, 9840], [21846, 9845]]) box(x, y, [1, 0.05], 1.6, 1.6, h + 6, h + 11, plain(0x8d8578, 0x45484f));
      // the entrance's porch and the name on it
      prism(rect([21795.5, 9866.5], [1, 0.05], 13, 6), h + 3.6, h + 4, { roof: Roof.HIP, slope: 0.34, wc: 0x3f4248, rc: 0x8b8f94 }); for (const x of [21790, 21801]) rod([x, 9868.6], h, [x, 9868.6], h + 3.6, 0.22, TIMBER);
      board(21795.5, 9863.3, h + 4.6, "CULLINAN LINKS", 1, 0xffffff, 0x2f4a3a);
      // the south terrace under square grey-brown parasols, along its wooden rail
      for (let x = 21797; x < 21829; x += 4.6) { const q: P = [x, 9780.4], g2 = heightAt(...q); rod(q, g2, q, g2 + 2.6, 0.1, 0xd9d4ca); prism(rect(q, [1, 0.05], 3.8, 3.8), g2 + 2.6, g2 + 2.8, { roof: Roof.HIP, slope: 0.45, wc: 0x6d5f52, rc: 0x7d6e60 }); table([x + 1.2, 9778.6], 0x8a6248, x); table([x - 1, 9782.4], 0x8a6248, x + 1); }
      rail(line("21794,9774.6 21830,9777"), TIMBER, 0.08);
      crowd(poly("21794,9776 21829,9777 21829,9785 21794,9784"), 8, 4262);
      // by the pool: the stone rim of the little falls, palms, the round spa; parasols and beds on the lawn under the eastern wing
      for (const q of thick(curve(poly("21823,9817 21829,9813 21826.6,9806 21821.6,9799 21820.6,9793 21819,9806"), 3).slice(0, 10), 0.9, false)) prism(q, h - 0.3, h + 0.8, plain(0x7d858a, 0x9aa4a8));
      for (const q of [[21822, 9822], [21829, 9826], [21846, 9802], [21838, 9791], [21849, 9822], [21845, 9820]] as P[]) palm(q, 5.5 + hash(Math.round(q[0]), 4263) * 2, Math.round(q[1]), 2.2);
      for (const [x, y] of [[21849, 9824.5], [21855, 9824], [21862, 9825]]) { parasol([x, y], 0xf2ede2, 1.6); lounger([x - 1.4, y - 2], [0, -1]); lounger([x + 0.6, y - 2], [0, -1]); }
      // the yard: stone retaining wall of the ramp, the planted strip behind the bays, buggies
      for (const q of thick(line("21800,9880.4 21826,9881.5 21850,9883.4"), 0.9, false)) prism(q, h - 1, h + 1.4, { wall: Wall.STONE, wc: 0x9a9184, rc: 0xbfb6a6 });
      s.hedge(line("21813,9874 21850,9876.5"), 0.8, 1, 4264); s.hedge(line("21799,9851 21801,9878"), 0.7, 1, 4265);
      for (const [x, y] of [[21850, 9862], [21853, 9856]]) { box(x, y, [0, 1], 2.4, 1.4, h + 0.3, h + 1, plain(WHITE)); box(x, y, [0, 1], 1.6, 1.4, h + 2, h + 2.2, plain(WHITE)); }
      for (const [i, x] of [21816.4, 21819.2, 21822, 21824.8].entries()) car(x, 9868.4, [0.1, -1], 4320 + i);
      for (const [x, y] of [[21838, 9819.5], [21842.5, 9815], [21846, 9808], [21846, 9802], [21843.5, 9797], [21838, 9794]]) lounger([x, y], unit([x, y], [21832, 9808]));
      // the staff house east of it
      block(foot(4, "21875,9834 21890,9834 21890,9850 21875,9850"), 4, 0xc9c2b4, 0x8f9296); canopy(foot(3, "21875,9835 21884,9835 21884,9840 21875,9840"), 3, 0xb9a684); }

    // ==== the driving range: a long curved roof on white columns over its bays
    { const front = line("21712,9899.4 21728,9892.6 21742,9886.6 21757,9883 21770,9880.6 21781,9879"), back = line("21710,9893 21728,9885.4 21742,9879.6 21760,9875.6 21781,9873");
      const h = heightAt(21760, 9878), p = ccw([...back, ...[...front].reverse()]).map(([x, y]): P => [x - 0.6, y - 2.4]);
      prism(p, h + 3.3, h + 3.8, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe3ddd0 });
      walk(front, 3.3, 0.5, (x, y) => { const q: P = [x - 0.6, y - 2.6]; if (on(q)) { box(...q, [1, 0], 0.5, 0.5, h, h + 3.3, plain(WHITE)); box(q[0] + 1.6, q[1] + 0.2, [1, 0], 1.5, 0.9, h + 3.8, h + 4, plain(0x6d757b)); box(q[0] + 1.6, q[1] + 1.6, [1, 0], 1.4, 1.4, h, h + 0.12, plain(0x3f7a4a)); } });
      walk(back, 2, 1, (x, y, dx, dy) => { if (on([x, y])) box(x - 0.6, y - 2.2, [dx, dy], 2.06, 0.4, h - 0.6, h + 1.1, plain(0xd6cfbf)); });
      for (const [x, y] of [[21782, 9884], [21791, 9882]]) { const q: P = [x, y], g2 = heightAt(x, y); rod(q, g2, q, g2 + 12, 0.14, 0x55585f); box(x, y, [1, 0], 1.4, 0.6, g2 + 11.6, g2 + 12.2, plain(0xe9ebea, 0x3c3f45, { neon: 0xfff2d0 })); } }

    // ---- golfers, buggies on the path, people in the gardens
    for (const [x, y] of [[21925, 9745], [21968, 9624], [22048, 9481]]) if (on([x, y])) { const h = heightAt(x, y); box(x, y, [0.5, -0.87], 2.4, 1.4, h + 0.3, h + 1, plain(WHITE)); box(x, y, [0.5, -0.87], 1.7, 1.4, h + 2, h + 2.2, plain(WHITE)); person(x + 1.6, y, x); }
    crowd(poly("21964,9724 21975,9795 21984,9796 22016,9734 22000,9716"), 16, 4270); crowd(BEACH_POOL, 8, 4271); crowd(poly("22140,9380 22240,9448 22232,9462 22140,9400"), 26, 4272);
    crowd(LAWN_PARASOLS[0], 22, 4273); crowd(poly("22130,9530 22140,9548 22160,9520 22146,9512"), 8, 4274); crowd(poly("22046,9800 22060,9830 22068,9815 22056,9795"), 6, 4275);
    kiosk(s, foot(3, "22176,9596 22182,9599 22185,9593 22179,9590"), 3);
    plant(EAST_WING, z + EAVE + 3, 5, 4276); seats([22108, 9500.4], 3, 6, 200, 340, 3, 0xd9cdb8, 0.4);
  },
};

/** A white lounger at height `z`: its length along `to`, beside the next one along `u`. */
function lounger2(s: Stage, [x, y]: P, u: P, to: P, z: number) {
  if (!s.on([x, y])) return;
  s.box(x, y, to, 1.9, 0.7, z, z + 0.4, s.plain(0xcfc8ba, WHITE)); s.box(x - to[0] * 0.75, y - to[1] * 0.75, u, 0.7, 0.5, z + 0.3, z + 0.75, s.plain(0xcfc8ba, WHITE));
}
/** Straw parasols in ranks along the shore, set behind their two white loungers so that both show. */
function parasols(s: Stage, p: P[], dx: number, dy: number, seed: number) {
  const u: P = [0.83, 0.55], to: P = [0.55, -0.83], o = p[0];
  for (let j = -24; j <= 24; j++) for (let i = -24; i <= 24; i++) {
    const x = o[0] + u[0] * i * dx + to[0] * j * dy, y = o[1] + u[1] * i * dx + to[1] * j * dy;
    if (!inside(p, x, y) || !s.on([x, y]) || !s.clear(x, y, 0.8)) continue;
    const z = s.heightAt(x, y), k = seed + j * 101 + i, q: P = [x - to[0] * 0.9, y - to[1] * 0.9];
    for (const e of [-0.85, 0.85]) lounger2(s, [x + u[0] * e + to[0] * 0.8, y + u[1] * e + to[1] * 0.8], u, to, z);
    s.turn(...q, [[z, 0.08], [z + 2.2, 0.08]], 0xd9d2c4); s.turn(...q, [[z + 2, 1.15], [z + 2.2, 1.1], [z + 2.9, 0.1]], hash(k, 4201) < 0.3 ? 0xa18f74 : 0x857764);
    if (hash(k, 4202) < 0.1) s.person(x + 1.8, y - 1, k);
  }
}
/** A thin rail round a deck at height `z`. */
function rail2(s: Stage, p: P[], z: number, c: number) {
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.rod(a, z, a, z + 1.1, 0.09, c); s.rod(a, z + 1.1, b, z + 1.1, 0.08, c); });
}
