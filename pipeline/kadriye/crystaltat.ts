// Crystal Tat Beach Pearl Collection (until lately Crystal Tat Beach Golf Resort & Spa), Kadriye: the cream butterfly of the hotel with its two tall
// towers on the land side, the court of kiosks and the red-roofed restaurant before it, the dark blue chequered pool among brown pyramid roofs, the
// L-shaped second pool, the cobra bowl and the flumes, the round theatre under its maroon lid, tennis, basketball, the straw huts, the beach with
// its rows of white sunshades and the little pier. Measured off satellite images of 2026 (8 px to the metre); looks from the hotel's and guests'
// aerial and pool photographs.
import { ccw } from "../craft.ts";
import { nets } from "../courts.ts";
import type { P } from "../geo.ts";
import { area, centroid, inside, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WALL = 0xe4d0b6, TRIM = 0xf5ecdc, FLAT = 0xb4ada3, GLASS = 0x3f4d58, BROWN = 0x8a5446, TILE = 0xb4603f, PAVILION = 0x70474a, STONE = 0xd8c6a8, WHITE = 0xf8f6f0, STRAW = 0xa98a58;
/** How far up (and a little right) the satellite picture shifts a roof for every metre of its height. */
const LEAN: P = [0.17, 0.7];
const pts = (s: string): P[] => s.split(" ").map(t => t.split(",").map(Number) as P);
const poly = (s: string): P[] => ccw(pts(s));
/** A roof as the picture shows it, h metres up, set down on its feet. */
const down = (h: number, s: string): P[] => ccw(pts(s).map(([x, y]): P => [x - LEAN[0] * h, y - LEAN[1] * h]));

// ---- the hotel, roof by roof: [outline of the feet, height, storeys, how its faces are built] ------------------------------------------------------
type Face = "tower" | "band" | "wing";
interface Block { p: P[]; h: number; face: Face; roof?: number }
const block = (h: number, face: Face, s: string, roof?: number): Block => ({ p: down(h, s), h, face, roof });
const NORTH = block(29, "tower", "22999,10231 23000.5,10243 23010.7,10271.7 23029.7,10266.7 23027,10244 23020,10231 23008,10228");
const WEST = block(29, "tower", "22919,10199 22940,10193 22945,10209 22924,10216", 0x5c6a63);
const CENTRE = block(20, "band", "22977.5,10159.2 23020.9,10179.8 23011,10197 22966.8,10177.3");
const BLOCKS: Block[] = [
  NORTH, WEST, CENTRE,
  // the wing from the west tower down to where the south-west wing begins, and the low link up to the north tower
  block(19, "wing", "22942,10184.7 22955,10192 22959,10175 22967,10157 22980,10148 22971,10137 22962,10136 22956,10150 22950,10165 22942,10180"),
  block(19, "wing", "23004,10213 23011,10221 23018,10225 23025,10213 23030,10209 23033,10200 23038,10191 23044,10183 23047,10177 23040,10170 23031,10165 23023,10180 23019,10193 23012,10200"),
  // the south-west wing and its stepped south end
  block(16, "wing", "22963,10137 22976,10141 22982,10136 22976,10112 22978,10101 22972.7,10098 22977.3,10092 22973,10085 22977.7,10082 22977.7,10074 22973,10064 22954,10068 22959,10088 22953,10097 22956,10110"),
  block(11, "wing", "22954,10070 22973,10065 22970,10057 22954.5,10061"),
  block(8, "wing", "22955,10062 22969,10058 22967,10052 22954,10056"),
  block(5, "wing", "22955,10056.5 22967,10052.5 22963,10048 22955,10050"),
  // the south-east wing: the block at its root, the long range, the three steps at its far end
  block(19, "band", "23038.8,10175 23046,10178 23049,10168.3 23041.8,10169.8"),
  block(15, "wing", "23036.7,10154 23062,10146.4 23072,10157 23070.5,10161.5 23049,10169 23040,10165"),
  block(12, "wing", "23063,10146.5 23073,10156 23078,10150 23070,10141"),
  block(9, "wing", "23065,10139 23072,10147 23079,10141 23071,10134"),
  block(6, "wing", "23064,10133 23071,10140 23079,10134 23073,10128"),
];
/** The lift heads that stand over the roofs: outline of the feet, from and to. */
const HEADS: [P[], number, number][] = [
  [down(34, "22999.5,10230.7 23005,10241 23010.5,10239.5 23008,10230"), 29, 34],
  [down(33, "22943.5,10193 22955,10190.5 22957,10206 22945,10208"), 0, 33],
  [down(23, "22961,10177 22965,10178.8 22976,10165.8 22977,10163.8 22970.5,10157"), 20, 23],
  [down(23, "23013.2,10203.3 23018.3,10205.3 23027.5,10186.4 23022.9,10184.4"), 20, 23],
  [down(21, "23004.7,10218 23010,10221 23016,10209 23011,10206"), 19, 21],
];
/** The low buildings round the pools and gardens: roof as seen, height, the roof's colour, and how it rises. */
interface House { p: P[]; h: number; c: number; kind: "hip" | "flat" | "open" }
const house = (h: number, c: number, kind: House["kind"], s: string): House => ({ p: down(h, s), h, c, kind });
const HOUSES: House[] = [
  // at the feet of the centre: the one-storey annex and the little pavilion with its dark pyramid
  house(5, FLAT, "flat", "22992,10158 23020,10172 23025,10162 22997,10148"),
  house(5, 0x6f5a58, "hip", "22983,10146 22993,10150 23000,10140 22990,10135"),
  // the two kiosks of the café court
  house(4.2, PAVILION, "open", "22995.5,10129.5 23002,10133.5 23008,10123 23001.5,10119.5"),
  house(4.2, PAVILION, "open", "23012,10137 23019.5,10140.5 23025,10129 23018,10126"),
  // the red-tiled restaurant north of the pool: its two ranges
  house(4.5, TILE, "hip", "22987,10133.5 22992,10135.5 23001,10115.5 22996.5,10112.5"),
  house(4.5, TILE, "hip", "22999,10113.5 23029,10128.5 23032.5,10122.5 23002.5,10107.5"),
  // the old brown annex under the west tower
  house(7, 0x8c6d66, "hip", "22914.3,10180 22931.5,10175 22929,10166 22912.5,10171"),
  // the kids' club: a hexagonal pavilion, a square one, the long roofs and the small ones beside the flumes
  house(4, 0x6b4e4c, "hip", "23091.3,10109.5 23098.5,10116.5 23102,10107 23093.5,10103"),
  house(4.5, 0x574a4d, "hip", "23113,10126.5 23123,10131.5 23129.5,10121.5 23118,10117"),
  house(3.6, 0x8e4a48, "hip", "23130.3,10126.5 23138.5,10130.5 23140.5,10126.5 23131.8,10122.8"),
  house(3.6, 0x63494c, "hip", "23133.3,10122 23142,10126.3 23145,10120.5 23135,10116.5"),
  house(3.2, 0x63494c, "hip", "23142.5,10128 23150,10127.5 23150,10120 23145,10118"),
  house(3.6, 0x584648, "hip", "23127.8,10116 23133.8,10118.5 23142.5,10100.5 23138,10099"),
  house(3.6, 0x6a4a48, "hip", "23136.5,10115 23141,10116.8 23147.8,10104.5 23143.3,10103"),
  // the white shed by the north courts, the red hut and the kiosk on the east lawn, the beach bar's roof is drawn by itself
  house(4, 0xd9d5cc, "flat", "23095.3,10261.3 23107.3,10268 23110.3,10258 23099.7,10253"),
  house(3, 0xb8583f, "hip", "23153,10096 23161,10100 23163,10095.5 23155,10092"),
  house(4, 0x5f4a4a, "hip", "23174.6,10063 23182,10063.3 23184,10055 23176,10054"),
  house(3, 0x6e4e48, "hip", "23129,10039 23137,10043 23140,10037 23132,10033.5"),
  // by the beach at the west end: a dark hut, a small red one, the white store on the sand
  house(3.4, 0x574848, "hip", "22984,9954 22991,9958 22996,9948 22990,9943"),
  house(3, 0x8a5550, "hip", "22992,9944 22996.5,9946 22999,9940 22994,9938"),
  house(3, 0x66504e, "hip", "22977,9941 22984,9945 22987,9939 22980,9935"),
];

// ---- water ----------------------------------------------------------------------------------------------------------------------------------------
/** The great pool: dark tiles crossed by pale lines, an island with palms and a little round bath let into its north side. */
const MAIN = poly("23019.8,10089.8 23015,10071 23016.5,10068 23042,10060.5 23045,10060 23055,10067.5 23045,10087 23042.5,10091 23036,10089.5 23029,10089");
const ISLAND = poly("23027.4,10079 23027.8,10081.5 23029.4,10084.2 23033.4,10085.4 23034,10090 23037,10090 23036.8,10085 23039,10083.4 23042.6,10079.8 23041,10076.6 23037.4,10075 23035,10077.2 23031.8,10077");
/** The second pool, an L: a pale shallow arm beside the deep one. */
const SHALLOW = poly("23081.6,10068 23087.6,10069.8 23090.2,10060 23084.4,10058.3");
const DEEP = poly("23087.6,10069.8 23096.2,10073 23103.8,10052.4 23093.6,10049 23090.2,10060");
const FLUMEPOOL = poly("23129.3,10086.3 23137.8,10091 23142.6,10083 23133.5,10078");
const KIDS = poly("23103,10116 23111,10120 23113.5,10114 23106.5,10110");
/** Paved ground round the water. */
const DECKS = [
  poly("23012,10092 23019,10097 23032,10098 23046,10094 23059,10070 23058,10064 23044,10056 23020,10062 23008,10068"),
  poly("23075.6,10071 23082,10074 23082.4,10079 23095,10082.5 23100,10075.5 23106,10072 23110,10060 23108,10050 23088,10044 23083,10052 23078,10060"),
  poly("23114,10110 23121,10112 23130,10095 23140,10093 23147,10082 23132,10073.5 23122,10077.5 23117,10090 23111,10101"),
  poly("23100.5,10109 23110,10124 23115.5,10119 23107,10104"),
];

// ---- courts ---------------------------------------------------------------------------------------------------------------------------------------
/** Tennis: the middle, the direction of the long axis. */
const TENNIS: [P, P][] = [[[23117.2, 10237.3], [0.486, -0.874]], [[23122.7, 10191.5], [0.48, -0.877]], [[23137, 10199.3], [0.48, -0.877]], [[23139.5, 10153.5], [0.49, -0.872]], [[23153.5, 10161], [0.49, -0.872]]];
/** The fenced grounds they lie in. */
const PENS = [poly("23100.7,10252 23110,10254.3 23132.7,10226 23120,10218.7"), poly("23106.7,10204.7 23132,10218.5 23148.5,10190 23122.7,10175.3"), poly("23125,10170 23149,10182.5 23165.5,10146 23145,10133")];
const BASKET = poly("23094.5,10183.5 23105,10189.5 23120.5,10165 23110,10159.5");
const GREEN = poly("22879.3,10191.3 22896.7,10199.7 22905.3,10188.7 22884.3,10180.3");

// ---- the round theatre ----------------------------------------------------------------------------------------------------------------------------
const DRUM: P = [23172.3, 10119.3];
const FORECOURT = poly("23153,10108 23162,10117 23170,10108 23188,10106 23190,10092 23176,10086 23164,10088 23155,10100");

/** Huts of straw on white trellis, in a wandering row where the lawn meets the sand. */
const HUTS = pts("23032.7,9981 23042.6,9979.4 23033,9991.3 23043,9998.4 23049.6,10001.5 23056.5,10005.6 23063.6,10007 23072,10009.5 23076.8,10016.8 23047.8,9989.6");
/** The top of the beach: the low stone kerb that winds along the lawns. */
const KERB = pts("22973,9948 22990,9946 23000,9948 23008,9953 23012,9961 23018,9969 23027,9974.5 23040,9976 23049,9980 23051,9988 23053,9996.5 23060,10000 23069,9999.5 23074,10005 23078,10013 23084,10019.5 23092,10019 23100,10014 23107,10014 23122,10020 23129,10023 23136,10021.5 23141,10025 23147,10032 23155,10036.5 23165,10042 23175,10047 23182,10052.5 23186,10058 23191,10063 23198,10069 23206,10076");
const SAND = ccw([...KERB, [23212, 10078], [23225, 10060], [23240, 9998], [23010, 9880], [22968, 9960]]);
/** The rows of sunshades as they lie on the sand: from, to. */
const ROWS = ["23058,9979.4 23063,9981.9", "23064.5,9983 23073.8,9988.8", "23060,9975.6 23077.5,9985.8", "23062,9972 23079,9982.5", "23075.8,9995.2 23089.8,10003", "23078,9991.3 23091,9998.5", "23081.8,9988 23090.6,9993", "23081.8,9984.4 23095,9991.8", "23098.6,9998 23116,10007", "23100.8,9994.4 23118,10003.5", "23109.3,10008.3 23113.6,10011", "23119.5,10009 23152,10025.4", "23121.2,10005 23155.5,10023"].map(pts);

/** Walks: pale flags between lawns. [line, width]. */
const WALKS: [string, number][] = [
  // the palm walk from the hotel down between the pools to the beach
  ["23096,10170 23103,10160 23098,10143 23092,10130 23087,10113 23083,10105 23075,10081 23069,10061 23064,10048 23069,10030 23080,10022 23088,10020", 3.4],
  // east of it: to the courts, the theatre and the east lawn
  ["23096,10170 23099,10182 23092,10196 23086,10205", 2.2], ["23104,10200 23124,10166 23128,10161 23145,10131 23153,10126 23164,10128", 2.2], ["23124,10167 23152,10182 23162,10187", 2], ["23101,10207 23090,10201 23083,10199", 2], ["23098,10142 23112,10134 23119,10131", 1.6],
  ["23143,10097 23158,10074 23163,10061 23170,10062 23178,10065 23188,10064", 2.6], ["23163,10061 23150,10052 23140,10045 23128,10039 23118,10033", 2], ["23143,10097 23150,10104 23157,10108", 2.4],
  // the north-east garden
  ["23028,10258 23038,10261 23046,10257 23052,10256 23060,10252 23071,10253 23078,10246", 2], ["23071,10253 23080,10236 23083,10228 23077,10216 23071,10210 23075,10204 23090,10201", 2.4], ["23033,10210 23038,10204 23047,10206 23055,10209 23062,10208", 3],
  // the west lawns
  ["22925,10108 22929,10082 22933,10062 22935,10044 22944,10031 22960,10025 22980,10019 22993,10012 23001,10012", 3], ["22940,10032 22945,10016 22949,10000 22958,9982 22969,9964 22977,9950", 2.4],
  ["22957,10046 22958,10040 22964,10035 22975,10037 22985,10043 22993,10045 23000,10052", 1.8], ["22987,10097 22998,10094 23012,10088", 1.6], ["22988,10096 22997,10079 23005,10068 23012,10066", 1.6], ["22990,10062 22996,10070 23001,10082 23004,10090", 1.4],
  // round the restaurant and the huts
  ["22993,9969 23028,9993", 2.6], ["23028,9993 23034,10000 23044,10009 23058,10013 23070,10018 23080,10022", 1.6], ["23030,9994 23040,9995 23046,9992 23048,9983 23044,9978", 1.4], ["23000,9958 23010,9968 23024,9980 23028,9993", 1.4],
];
/** The drive from the road in the north to the fountain before the door. */
const DRIVE = pts("22999,10288 22996,10270 22991,10252 22984,10232 22978,10216 22971,10207");
const FOUNTAIN: P = [22976, 10201.5];
/** The maze of clipped hedge east of the centre, and its little red court. */
const MAZE = poly("23050,10197 23061,10200 23072,10192 23070,10176 23062,10166 23051,10170 23048,10184");
/** Where palms stand: round the pools, along the walk, before the hotel. */
const PALMS = pts(
  "23031,10085.5 23036.5,10087 23028.5,10081 23013,10092 23017,10096 23047,10092 23052,10083 23057,10074 23059,10068 23011,10067 23016,10064.5 23021,10063.5 23027,10062 23033,10060.5 23040,10058 23048,10057 23056,10062 " +
  "23094,10163 23101,10153 23093,10150 23096,10137 23086,10134 23090,10122 23080,10120 23085,10108 23078,10101 23081,10092 23071,10088 23076,10076 23066,10073 23072,10062 23062,10058 23068,10050 23060,10045 23070,10040 23062,10036 23075,10028 23066,10024 " +
  "23053,10116 23060,10108 23048,10104 23055,10096 23062,10100 23044,10097 " +
  "23078,10080 23102,10083 23108,10076 23112,10065 23110,10048 23098,10042 23088,10041 23080,10046 23076,10052 " +
  "23143,10095 23147,10087 23151,10079 23155,10071 23143,10107 23150,10112 " +
  "23063,10043 23055,10040 23048,10037 23042,10036 23036,10036 " +
  "23000,10087 22995,10077 23006,10048 23002,10042 22999,10066 22991,10056 22984,10048 22979,10062 22983,10075 " +
  "22975,10201 22978.5,10203 22972,10204 22960,10193 22958,10206 22990,10212 23031,10215 23040,10237 " +
  "23022,10112 23033,10118 23036,10128 23026,10146 23030,10153 22987,10141 22984,10118 " +
  "23158,10134 23189,10128 23193,10115 23120,10040 23112,10037 23145,10047 23087,10031 23094,10033"
);
/** Young clipped shrubs set out in lines across the lawns. */
const DOTS: [P, P, number][] = [
  [[23005, 9995], [23018, 9977], 9], [[23002, 9996], [23015, 9976], 8], [[22996, 10008], [23004, 9999], 6], [[22999, 10010], [22990, 10006], 4], [[23028, 10025], [23050, 10017], 6], [[23033, 10033], [23056, 10026], 6], [[23038, 10040], [23060, 10033], 6], [[23030, 10016], [23046, 10010], 4], [[23040, 10028], [23066, 10021], 7], [[23044, 10019], [23060, 10014], 5], [[23028, 10036], [23036, 10033], 3],
  [[22952, 10040], [22964, 10042], 3], [[22975, 10026], [22995, 10018], 4], [[22940, 10050], [22946, 10040], 3], [[23143, 10070], [23152, 10074], 4], [[23145, 10066], [23153, 10069], 3], [[23196, 10077], [23120, 10035], 24],
];

const sq = (q: P, u: P, l: number, w = l) => rect(q, u, l, w);
/** The part of a line through a, along u, that lies inside an outline, as pieces. */
function chords(p: P[], a: P, u: P): [P, P][] {
  const t: number[] = [];
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], det = u[0] * ey - u[1] * ex; if (Math.abs(det) < 1e-9) return; const s = ((q[0] - a[0]) * ey - (q[1] - a[1]) * ex) / det, k = ((q[0] - a[0]) * u[1] - (q[1] - a[1]) * u[0]) / det; if (k >= 0 && k < 1) t.push(s); });
  t.sort((x, y) => x - y);
  const out: [P, P][] = [];
  for (let i = 0; i + 1 < t.length; i += 2) out.push([[a[0] + u[0] * t[i], a[1] + u[1] * t[i]], [a[0] + u[0] * t[i + 1], a[1] + u[1] * t[i + 1]]]);
  return out;
}

/** What no crown seen from above may stand on: roofs where they stand and where the picture saw them, water, decks, courts, the drive. */
const CLEAR: P[][] = [
  // the palm walk, the drive and the west lane stay open
  ...WALKS.filter(([l]) => l.startsWith("23096,10170 23103") || l.startsWith("22925,")).flatMap(([l, w]) => thick(pts(l), w + 2.4, false)), ...thick(DRIVE, 7, false),
  ...[...BLOCKS, ...HOUSES].flatMap(({ p, h }) => [p, p.map(([x, y]): P => [x + LEAN[0] * h, y + LEAN[1] * h])]),
  ...DECKS, MAIN, SHALLOW, DEEP, FLUMEPOOL, KIDS, ...PENS, BASKET, GREEN, MAZE, FORECOURT, SAND,
  poly("23150,10105 23150,10145 23193,10140 23200,10100 23180,10085"),
  poly("22993,10105 23000,10135 23038,10145 23044,10120 23032,10105 23008,10100"),
  poly("23108,10062 23108,10128 23150,10125 23147,10075 23130,10070"),
  poly("23019,10000 23030,10025 23048,10015 23038,9995"),
  poly("22990,9990 22993,10040 23022,10050 23032,10020 23030,9990 23005,9982"),
];

/** White balconies, dark doors and piers on every face of a block that the camera sees; a rim of teeth round its roof. */
function faces(s: Stage, b: Block, z: number) {
  const { box, plain, rooms } = s, floors = Math.max(1, Math.round((b.h - 0.6) / 3.1)), fh = (b.h - 0.6) / floors, top = z + b.h;
  b.p.forEach((a, i) => {
    const e = b.p[(i + 1) % b.p.length], l = Math.hypot(e[0] - a[0], e[1] - a[1]), u = unit(a, e), o: P = [u[1], -u[0]];
    const at = (t: number, d: number): P => [a[0] + u[0] * t + o[0] * d, a[1] + u[1] * t + o[1] * d];
    // the parapet: a low wall, with teeth where the bays stand out
    box(...at(l / 2, -0.15), u, l, 0.4, top, top + 0.7, plain(TRIM));
    if (b.face !== "band" && b.h > 7) for (let t = 1.9; t < l - 0.8; t += 3.8) box(...at(t, 0.45), u, 1.9, 0.9, top - 0.25, top + 0.55, plain(TRIM));
    if (o[1] > -0.12 || l < 3) return;
    const n = Math.max(1, Math.round(l / 3.8)), bw = l / n;
    for (let f = 0; f < floors; f++) {
      const h = z + f * fh;
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) * bw;
        box(...at(t, 0.05), u, bw - 1.1, 0.14, h + 0.2, h + fh - 0.65, plain(GLASS));
        if (!f) continue;
        if (b.face !== "band") { box(...at(t, 0.55), u, bw - 0.9, 1.1, h - 0.1, h + 0.14, plain(TRIM)); box(...at(t, 1.05), u, bw - 0.9, 0.12, h + 0.14, h + 1, plain(b.face === "tower" ? 0xc9b49a : TRIM, TRIM, { airy: true })); }
        // the wings' little brown awnings over each balcony
        if (b.face === "wing" && f >= floors - 2) box(...at(t, 0.6), u, bw - 0.8, 1.25, h + fh - 0.5, h + fh - 0.22, plain(BROWN, BROWN));
      }
      if (b.face === "band" && f) { box(...at(l / 2, 0.65), u, l - 0.5, 1.35, h - 0.15, h + 0.18, plain(TRIM)); box(...at(l / 2, 1.25), u, l - 0.5, 0.14, h + 0.18, h + 1, plain(TRIM, TRIM, { airy: true })); }
    }
    if (b.face !== "band") for (let k = 0; k <= n; k++) box(...at(Math.min(l - 0.25, Math.max(0.25, k * bw)), 0.3), u, 0.5, 0.65, z - 0.5, top + 0.7, plain(WALL, TRIM));
    else box(...at(l / 2, 0.55), u, l, 1.1, top - 0.45, top + 0.05, plain(TRIM));
    rooms([a, e], z + 0.2, floors, fh, bw, 0.55);
  });
}

function hotel(s: Stage) {
  const { prism, box, turn, rod, plain, plant, heightAt, add, car } = s;
  const level = (p: P[]) => p.reduce((t, q) => t + heightAt(...q), 0) / p.length;
  const base = new Map<Block, number>();
  for (const [i, b] of BLOCKS.entries()) {
    const z = level(b.p), low = Math.min(...b.p.map(q => heightAt(...q))); base.set(b, z);
    prism(b.p, low - 1.5, z + b.h, { wall: Wall.PLAIN, wc: WALL, rc: b.roof ?? FLAT });
    faces(s, b, z);
    if (b !== NORTH && b !== WEST && b !== CENTRE && b.h > 10) plant(b.p, z + b.h, 6, 7300 + i);
  }
  for (const [p, from, to] of HEADS) { const z = level(p); prism(p, z + from - (from ? 0.2 : 1.5), z + to, { wall: Wall.RIBBON, wc: WALL, rc: FLAT, floor: 3.1 }); prism(p, z + to, z + to + 0.3, plain(TRIM, 0xc9c5bd)); }

  // the north tower's roof: rows of solar panels between the parapets
  { const z = base.get(NORTH)! + 29, q = down(29, "23002,10243.5 23012,10269 23027.5,10264.8 23025,10245 23019,10233.5 23010,10236"), u: P = [0.97, 0.23];
    for (let k = -9; k <= 9; k++) for (const [a, b] of chords(q, [centroid(q)[0] - u[1] * k * 2.05, centroid(q)[1] + u[0] * k * 2.05], u)) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0.9; t < d - 0.5; t += 1.75) box(a[0] + u[0] * t, a[1] + u[1] * t, u, 1.6, 1.45, z + 0.2, z + 0.45, plain(0x8d979c, (Math.round(t) + k) % 5 ? 0x8497b4 : 0x9db0c8)); } }
  // the west tower's low green metal roof, hipped to a point
  { const z = base.get(WEST)!; prism(down(29, "22923,10200.5 22937.5,10196 22941,10207 22926.5,10212"), z + 29.2, z + 29.5, { roof: Roof.HIP, slope: 0.25, wc: 0x5c6a63, rc: 0x66756c }); }
  // the centre's roof: the raised brown roof of the lobby to the north, the saw of glazed skylights, the plant
  { const z = base.get(CENTRE)!, t = z + 20;
    prism(down(20, "22981.6,10182.6 22997.4,10190.5 23000,10185 22985,10177.5"), t, t + 0.9, plain(0x8d6f66, 0x99807a));
    for (let k = 0; k < 5; k++) { const q: P = [22977.3 + k * 7.6 - LEAN[0] * 20, 10171.5 + k * 3.75 - LEAN[1] * 20]; prism(sq(q, [0.9, 0.44], 6.6, 2.8), t, t + 1.2, { roof: Roof.GLASSHOUSE, wall: Wall.CURTAIN, wc: 0xbfd0d8, rc: 0xdbe6ea }); }
    for (let k = 0; k < 9; k++) box(22973 + k * 5.1 - LEAN[0] * 20, 10163.3 + k * 2.5 - LEAN[1] * 20, [0.9, 0.44], 2.2, 1.4, t, t + 0.7, plain(0xd9d6cf));
  }
  // the white dome of the satellite dish and the vents on the link
  { const z = level(BLOCKS[4].p) + 19; for (const [q, r] of [[[23036, 10190], 2.6], [[23037.5, 10184.5], 1.1]] as [P, number][]) { const [x, y] = [q[0] - LEAN[0] * 21, q[1] - LEAN[1] * 21]; turn(x, y, [[z, r * 0.7], [z + r * 0.5, r], [z + r * 1.4, r * 0.8], [z + r * 1.9, 0.2]], 0xf6f4ee); } }

  // ---- the octagonal hall by the west wing: white drum, ribbed roof of dull tiles
  { const c: P = [22936.3, 10149.2], z = heightAt(...c), o = arc(c, 9.8, 12, 327, 7);
    prism(ccw(o), z - 1.5, z + 7, { wall: Wall.RIBBON, wc: TRIM, rc: 0xe6ded0, floor: 3.4 });
    prism(ccw(o), z + 7, z + 7.5, plain(TRIM, 0xe6ded0));
    prism(ccw(arc(c, 8.8, 12, 327, 7)), z + 7.5, z + 8, { roof: Roof.HIP, slope: 0.3, wc: 0x9a8880, rc: 0xa8968c });
    for (const q of arc(c, 8.8, 12, 327, 7)) rod(c, z + 10.4, q, z + 8.1, 0.22, 0xece6da);
  }
  // cars by the door and along the drive's end
  for (const [i, [x, y, ux, uy]] of [[22963.5, 10213, 0.3, -0.95], [22965, 10208, 0.3, -0.95], [22966.5, 10203.5, 0.3, -0.95], [22987, 10209.5, 0.9, 0.44], [22993, 10205, 0.5, -0.86]].entries()) car(x, y, [ux, uy], 7350 + i);
  // ---- the porte-cochère with its three coffers, the fountain in its bed
  { const c: P = [22981, 10190.5], u: P = [0.9, 0.44], z = heightAt(...c);
    prism(sq(c, u, 16, 8.5), z + 5.2, z + 6.2, plain(TRIM, 0xf4f1ea, { airy: true, neon: 0xffdca0 }));
    for (const e of [-5, 0, 5]) { const q: P = [c[0] + u[0] * e, c[1] + u[1] * e]; box(...q, u, 3.6, 5.6, z + 6.2, z + 6.6, plain(WHITE, 0xb9b0a4)); box(...q, u, 1.8, 2.8, z + 6.6, z + 7, plain(TRIM, WHITE)); }
    for (const e of [-7.2, -2.5, 2.5, 7.2]) for (const f of [-3.4, 3.4]) { const q: P = [c[0] + u[0] * e - u[1] * f, c[1] + u[1] * e + u[0] * f]; box(...q, u, 0.7, 0.7, z - 0.5, z + 5.3, plain(WALL)); }
    const [x, y] = FOUNTAIN, g = heightAt(x, y);
    prism(ccw(arc(FOUNTAIN, 6.2, 0, 345, 16)), g - 0.5, g + 0.5, plain(TRIM, 0x6f8f4e));
    for (const q of [[x - 1.6, y], [x + 1.6, y], [x, y - 1.6], [x, y + 1.6], [x, y]] as P[]) turn(...q, [[g + 0.4, 1.7], [g + 0.62, 1.6]], 0x23467e);
    turn(x, y, [[g + 0.5, 0.5], [g + 1.6, 0.3], [g + 2, 1], [g + 2.3, 0.2], [g + 3.2, 0.1]], 0xe2f2f6);
    add({ k: "lathe", x, y, prof: [[g + 0.6, 0.4], [g + 1.4, 0.15]], tex: 0, c: 0xd8f4ff, seed: 1, neon: 0x8fd8ff });
  }
}

function lowHouses(s: Stage) {
  const { prism, box, plain, canopy, rod, heightAt, table } = s;
  for (const [i, { p, h, c, kind }] of HOUSES.entries()) {
    const z = p.reduce((t, q) => t + heightAt(...q), 0) / p.length, m = centroid(p), u = unit(p[0], p[1]);
    if (kind === "open") {
      // a kiosk of the café court: stone piers, a deep cornice, a stepped brown roof
      const [a, b, c2, d] = p, q = (e: number, f: number): P => [a[0] + (b[0] - a[0]) * e + (d[0] - a[0]) * f, a[1] + (b[1] - a[1]) * e + (d[1] - a[1]) * f];
      for (const [e, f] of [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]]) box(...q(e, f), u, 0.9, 0.9, z - 0.4, z + 3.2, plain(STONE));
      box(...m, u, 3.4, 2.4, z - 0.4, z + 1.2, plain(0x6a4a3a, STONE));
      prism([a, b, c2, d], z + 3.2, z + 3.7, plain(STONE, STONE, { neon: 0xffb850 }));
      prism(ccw([q(0.07, 0.07), q(0.93, 0.07), q(0.93, 0.93), q(0.07, 0.93)]), z + 3.7, z + 4.1, { roof: Roof.HIP, slope: 0.3, wc: c, rc: c });
      prism(ccw([q(0.3, 0.3), q(0.7, 0.3), q(0.7, 0.7), q(0.3, 0.7)]), z + 4.3, z + 4.7, { roof: Roof.HIP, slope: 0.25, wc: c, rc: 0x7d5558 });
      continue;
    }
    prism(p, z - 1.2, z + h - (kind === "hip" ? 1 : 0), { wall: Wall.GLASS, wc: h > 5 ? WALL : 0xeadcc4, rc: c });
    if (kind === "flat") { prism(p, z + h, z + h + 0.35, plain(TRIM, c)); continue; }
    prism(p, z + h - 1, z + h - 0.7, { roof: Roof.HIP, slope: 0.42, wc: c, rc: c });
    if (area(p) > 90 && i < 8) box(...m, u, 1.2, 1.2, z + h - 0.2, z + h + 1.1, plain(TRIM, c));
  }
  // the restaurant's white canvas roof over its terrace, ribbed
  { const p = down(3.6, "23006,10108 23009,10101.5 23038,10114 23033,10122.5"), z = p.reduce((t, q) => t + heightAt(...q), 0) / p.length;
    canopy(p, 3.4, 0xf4efe4);
    for (let k = 1; k < 9; k++) { const t = k / 9, a: P = [p[0][0] + (p[1][0] - p[0][0]) * t, p[0][1] + (p[1][1] - p[0][1]) * t], b: P = [p[3][0] + (p[2][0] - p[3][0]) * t, p[3][1] + (p[2][1] - p[3][1]) * t]; rod(a, z + 3.85, b, z + 3.85, 0.14, 0xc9bda8); }
    for (let k = 0; k < 14; k++) { const t = (k % 7 + 0.5) / 7, f = k < 7 ? 0.3 : 0.72, a: P = [p[0][0] + (p[1][0] - p[0][0]) * t, p[0][1] + (p[1][1] - p[0][1]) * t], b: P = [p[3][0] + (p[2][0] - p[3][0]) * t, p[3][1] + (p[2][1] - p[3][1]) * t]; table([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], WHITE, k); }
  }
}

/** The café court between the centre and the restaurant: square white sunshades, tables, beds of red flowers, the curved wall on its west. */
function court(s: Stage) {
  const { box, plain, turn, table, bush, heightAt, rod, hedge, crowd, add } = s;
  const parasol = (q: P, r = 3.2) => { const z = heightAt(...q); rod(q, z, q, z + 2.7, 0.08, 0xd9d3c6); box(...q, [0.9, 0.44], r, r, z + 2.4, z + 2.55, { roof: Roof.HIP, slope: 0.3, wc: WHITE, rc: WHITE }); };
  for (const [i, q] of pts("22996,10118 23002.5,10112.5 23008.5,10134.5 23012,10128 23016,10117 23022,10121 23008,10141 23027,10141 22998,10138 23030,10133").entries()) { parasol(q); table([q[0] + 0.6, q[1] - 0.8], WHITE, i); table([q[0] - 1.8, q[1] + 0.6], 0x4a6a86, i + 3); }
  for (const [i, [a, b]] of ([["22999,10122 23004,10112", 0], ["23016,10124 23026,10129", 1], ["23005,10146 23015,10150", 2]] as [string, number][]).entries()) { const l = pts(a); walk(l, 1.3, 0.6, (x, y, _dx, _dy, at) => { const z = heightAt(x, y); box(x, y, unit(l[0], l[1]), 1.4, 1.6, z - 0.2, z + 0.45, plain(STONE, 0x5b8a3c)); turn(x, y, [[z + 0.45, 0.6], [z + 0.95, 0.15]], (Math.round(at) + i + b) % 3 ? 0xb8283c : 0x3f7a34); }); }
  { const l = arc([23008, 10130], 17, 125, 222, 12), z = heightAt(22995, 10130); walk(l, 1.6, 0.8, (x, y, dx, dy) => box(x, y, [dx, dy], 1.7, 0.5, z - 0.8, z + 1.1, plain(TRIM))); hedge(arc([23008, 10130], 18.3, 128, 220, 12), 0.7, 1.4, 7101); }
  for (const [i, q] of pts("23006,10124 23010,10145 23022,10147 22994,10125 23029,10146").entries()) bush(...q, 1.4, 7110 + i);
  crowd(poly("22997,10110 23028,10124 23022,10145 22995,10135"), 14, 7120);
  for (const [i, q] of pts("22998,10116 23020,10119 23012,10139").entries()) { const z = heightAt(...q); add({ k: "lathe", x: q[0], y: q[1], prof: [[z + 1.9, 0.25], [z + 2.3, 0.1]], tex: 0, c: 0xffe0a0, seed: i, neon: 0xffc060 }); }
}

/** Dark tiles under the water, and the pale lines that cross them. */
function tiles(s: Stage, p: P[], deep: number, line: number, u: P, gap: number, glow = 0x1f5fb0) {
  const { prism, box, plain, heightAt } = s, m = centroid(p), z = heightAt(...m), n: P = [-u[1], u[0]], far = Math.max(...p.map(q => Math.hypot(q[0] - m[0], q[1] - m[1])));
  prism(p, z - 0.6, z + 0.04, plain(deep, deep, { neon: glow }));
  for (const [d, v] of [[u, n], [n, u]] as [P, P][]) for (let k = -Math.ceil(far / gap); k * gap <= far; k++) for (const [a, b] of chords(p, [m[0] + v[0] * k * gap, m[1] + v[1] * k * gap], d)) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.34, z, z + 0.07, plain(line, line, { airy: true, neon: 0x63b8f0 }));
}

function pools(s: Stage) {
  const { prism, box, turn, plain, shade, palm, bush, heightAt, rod, person, hedge } = s;
  tiles(s, MAIN, 0x1d4f8c, 0x66b4dc, [0.95, -0.31], 3);
  // the island: paving, palms, loungers, the little six-sided bath
  { const z = heightAt(23035, 10080);
    prism(ISLAND, z - 0.4, z + 0.45, plain(TRIM, 0xe6d2b3));
    const bath = arc([23038.6, 10078.6], 2, 0, 300, 5); prism(ccw(arc([23038.6, 10078.6], 2.6, 0, 300, 5)), z + 0.4, z + 0.75, plain(TRIM, TRIM)); prism(ccw(bath), z + 0.45, z + 0.8, plain(0x1d6a9c, 0x2a86c0, { neon: 0x3aa0e0 }));
    for (const q of pts("23030,10082 23033,10084 23030,10079.5 23041,10081")) bush(...q, 1.2, Math.round(q[0]), z + 0.45);
    for (const x of [23029, 23030.6, 23032.2, 23033.8]) box(x, 10078.4, [0.15, -0.99], 1.8, 0.7, z + 0.45, z + 0.85, plain(TRIM, WHITE));
  }
  // round it: white round sunshades with turquoise loungers, as the pictures show them
  const around = (line: string, to: P, step = 3.4) => walk(pts(line), step, step / 2, (x, y, _dx, _dy, at) => { const z = heightAt(x, y), u = unit([0, 0], to), n: P = [-u[1], u[0]]; for (const e of [-0.8, 0.8]) box(x + n[0] * e, y + n[1] * e, u, 1.8, 0.66, z, z + 0.4, plain(0xd9d2c4, 0x2f9aa6)); if (Math.round(at / step) % 4 === 3) return; rod([x, y], z, [x, y], z + 2.2, 0.08, 0xe9e2d4); turn(x, y, [[z + 2.1, 1.4], [z + 2.3, 1.32], [z + 2.8, 0.1]], WHITE); });
  around("23016.8,10090 23012.6,10072", [0.95, -0.3]); around("23020,10064.5 23040,10058.7", [0.28, 0.96]); around("23020,10093.5 23030,10093", [0, -1]); around("23044,10092 23058,10069", [-0.85, -0.52]); around("23050,10093 23057,10082", [-0.85, -0.52], 3.8); around("23013,10096 23026,10098.5", [0, -1], 3.8);
  // the second pool
  tiles(s, DEEP, 0x17406e, 0x24558a, [0.95, 0.31], 5.2);
  { const z = heightAt(...centroid(SHALLOW)); prism(SHALLOW, z - 0.5, z + 0.05, plain(0x57b9d8, 0x66c4de, { neon: 0x2f86c0 })); }
  around("23081.5,10072.3 23095,10077", [0.31, -0.95], 2.8); around("23079,10067 23082,10058", [0.95, 0.31], 2.8); around("23099.5,10073.5 23106.5,10053", [-0.95, -0.31], 2.8); around("23091,10046.5 23105,10050.8", [-0.31, 0.95], 2.8);
  { const p = down(3.2, "23096,10079 23101,10081 23103,10076.5 23098,10074.5"), z = heightAt(...centroid(p)); prism(p, z - 0.5, z + 2.6, { wall: Wall.GLASS, wc: TRIM, rc: 0x5e4a46 }); prism(p, z + 2.6, z + 2.9, { roof: Roof.HIP, slope: 0.4, wc: 0x5e4a46, rc: 0x5e4a46 }); }
  // a red-roofed stall in the garden between the two pools
  for (const [q, l] of [[[23058, 10083], 3.6], [[23053.5, 10087], 2.8]] as [P, number][]) { const z = heightAt(...q); box(...q, [0.9, 0.44], l, l, z - 0.3, z + 2.3, plain(TRIM)); box(...q, [0.9, 0.44], l + 0.8, l + 0.8, z + 2.3, z + 2.5, { roof: Roof.HIP, slope: 0.55, wc: 0x8a4a40, rc: 0x97534a }); }
  // the hedged lawn east of the walk with its sunshades, between the great pool and the second one
  for (const [i, q] of pts("23065,10083 23060,10073 23066,10063 23058,10055 23055,10047 23078,10092 23086,10096").entries()) shade(q, [0.3, -0.95], "round", WHITE, 7200 + i);
  hedge(pts("23062,10059 23050,10055"), 0.8, 1.2, 7210);
  for (const [i, q] of pts("23030,10054 23064,10078 23058,10066").entries()) { const z = heightAt(...q); if (i) palm(q, 8, 7220 + i); else person(q[0], q[1] + 16, z); }
}

/** The half-open pavilions south of the great pool, their roofs a chequer of little brown pyramids. */
function pavilions(s: Stage) {
  const { prism, box, plain, heightAt, table, rod, classAt } = s;
  for (const [p, u] of [[down(4.2, "23012.2,10063.4 23035,10057.4 23032.2,10045 23019.8,10047.8 23019,10044.6 23007.4,10047.4"), unit([23012.2, 10063.4], [23035, 10057.4])], [down(4.2, "23040.6,10057.4 23045,10059.6 23055.2,10056.6 23055,10043 23049.8,10039.8 23040.2,10041.8 23037,10046.2"), [0.97, 0.243] as P]] as [P[], P][]) {
    const z = p.reduce((t, q) => t + heightAt(...q), 0) / p.length, n: P = [-u[1], u[0]], m = centroid(p);
    prism(p, z + 3.1, z + 3.5, plain(TRIM, 0x6e4a4a, { airy: true, neon: 0xe8a050 }));
    for (const [i, q] of p.entries()) { const r = p[(i + 1) % p.length]; walk([q, r], 4, 0, (x, y) => box(x * 0.94 + m[0] * 0.06, y * 0.94 + m[1] * 0.06, u, 0.45, 0.45, z - 0.3, z + 3.2, plain(TRIM))); }
    for (let a = -5; a <= 5; a++) for (let b = -4; b <= 4; b++) {
      const c: P = [m[0] + u[0] * a * 4.1 + n[0] * b * 4.1, m[1] + u[1] * a * 4.1 + n[1] * b * 4.1], q = sq(c, u, 4);
      if (!q.every(v => inside(p, v[0] * 0.93 + c[0] * 0.07, v[1] * 0.93 + c[1] * 0.07))) continue;
      prism(q, z + 3.5, z + 3.7, { roof: Roof.HIP, slope: 0.55, wc: 0x6e4442, rc: (a + b) & 1 ? 0x74484a : 0x84544e });
    }
    for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) { const c: P = [m[0] + u[0] * a * 4 + n[0] * b * 4.4, m[1] + u[1] * a * 4 + n[1] * b * 4.4]; if (inside(p, ...c) && classAt(...c) !== C.WATER) table(c, WHITE, a * 3 + b); }
    rod(m, z, m, z + 3.2, 0.2, STONE);
  }
  // the round terrace at their west end, parasols on it, and the paved strip to the south
  for (const [i, q] of pts("23003,10061 23002,10054 23006,10049").entries()) { const z = heightAt(...q); rod(q, z, q, z + 2.3, 0.08, 0xe9e2d4); box(...q, [1, 0], 2.6, 2.6, z + 2.2, z + 2.4, { roof: Roof.HIP, slope: 0.35, wc: WHITE, rc: WHITE }); table([q[0] + 1, q[1] - 1], WHITE, i); }
}

/** The big southern restaurant with its red-tiled lantern roofs, the eight-sided bar and the stage on the lawn. */
function restaurant(s: Stage) {
  const { prism, box, turn, plain, rod, heightAt, table, plant, palm } = s;
  const walls = (p: P[], h: number, rc: number) => { const z = p.reduce((t, q) => t + heightAt(...q), 0) / p.length; prism(p, z - 1.2, z + h, { wall: Wall.GLASS, wc: 0xead9c0, rc }); prism(p, z + h, z + h + 0.3, plain(TRIM, rc)); return z; };
  { const p = down(4.4, "23007,10047 23019.5,10043.5 23016,10031.5 23003.5,10035.5"), z = walls(p, 4.4, 0xc4bcae); prism(down(4.4, "23009.5,10042 23015.5,10040.5 23013.8,10035 23008,10036.5"), z + 4.4, z + 4.8, plain(TRIM, 0x8f8378)); }
  { const p = down(4, "22993,10041 23003.5,10042.5 23005,10036 23016,10033 23012,10022 22996,10023.5"), z = walls(p, 4, 0xb9b1a5); plant(p, z + 4.3, 12, 7401); }
  { const p = down(4, "22993,10016 22999,10026 23003,10024 22998,10014"); walls(p, 3.4, 0x6a4a48); }
  // the two brown verandah roofs and the two red lanterns between them
  for (const q of ["23000,10015 23006,10018 23015,9999 23009,9996", "23010,10025 23015.5,10027 23026,10004.5 23020.5,10002.5"]) { const p = down(3.6, q), z = p.reduce((t, v) => t + heightAt(...v), 0) / p.length; prism(p, z + 2.9, z + 3.2, { roof: Roof.HIP, slope: 0.35, wc: 0x6e4a48, rc: 0x744e4c, airy: true }); for (const [i, a] of p.entries()) walk([a, p[(i + 1) % p.length]], 3.6, 0, (x, y) => rod([x, y], z - 0.3, [x, y], z + 3, 0.16, TRIM)); }
  { const p = down(5, "23006,10018 23012,10024 23022,10003 23017,9996 23012,9998"), z = walls(p, 3.6, 0xc4bcae);
    for (const q of ["23007,10016.5 23013,10019 23015.5,10013.5 23009.5,10011", "23010.5,10010 23016.5,10012.5 23019,10006.5 23013,10004"]) { const r = down(5.4, q); prism(r, z + 3.9, z + 4.7, { wall: Wall.GLASS, wc: TRIM, rc: TILE }); prism(r, z + 4.7, z + 5, { roof: Roof.HIP, slope: 0.45, wc: TILE, rc: TILE }); }
    box(23012.5, 10007, [0.45, -0.89], 1, 1, z + 4, z + 7, plain(WHITE)); box(23008.5, 10017, [0.45, -0.89], 0.9, 0.9, z + 4, z + 6.4, plain(WHITE));
  }
  // the round bay at the south end under its half dome of red tile, the colonnade round it, sunshades on the beige terrace
  { const c: P = [23014.5, 9997.5], z = heightAt(...c); prism(ccw(arc(c, 5.4, 190, 370, 10)), z - 0.6, z + 3, { wall: Wall.ARCHES, wc: TRIM, rc: TILE }); prism(ccw(arc(c, 6, 190, 370, 10)), z + 3, z + 3.3, { roof: Roof.HIP, slope: 0.3, wc: 0x9a4a3a, rc: 0xa85442 }); }
  for (const [i, q] of pts("23005,9993 23009.5,9989.5 23019,9992 23025,9995.5 23001,9999 23027,10000").entries()) { const z = heightAt(...q); if (i % 2) { rod(q, z, q, z + 2.3, 0.08, 0xe9e2d4); turn(...q, [[z + 2.1, 1.6], [z + 2.3, 1.5], [z + 2.9, 0.1]], WHITE); } table([q[0] + 0.9, q[1] + 0.9], WHITE, i); }
  // the eight-sided bar with its brown cap
  { const c: P = [23022.3, 10026.2], z = heightAt(...c); prism(ccw(arc(c, 5.2, 0, 315, 7)), z - 0.6, z + 3, { wall: Wall.GLASS, wc: TRIM, rc: PAVILION }); prism(ccw(arc(c, 7, 0, 315, 7)), z + 3, z + 3.3, { roof: Roof.HIP, slope: 0.42, wc: PAVILION, rc: 0x7a5250 }); turn(...c, [[z + 5.9, 0.6], [z + 6.8, 0.1]], TRIM); }
  // the stage on the lawn: a grey roof round its dark opening, the white edge of its canvas, the tiled deck to the east
  { const roof = (str: string, h: number, c: number) => { const p = down(4, str), z = heightAt(23035, 10010); prism(p, z + h, z + h + 0.3, plain(TRIM, c)); return { p, z }; };
    const { p, z } = roof("23025,10017 23033,10021 23034.5,10019 23027,10015", 4, 0xcfc9bf); for (const [i, a] of p.entries()) rod(a, z, p[(i + 1) % p.length], z + 4, 0.1, 0x8d979c);
    roof("23033,10021 23042.5,10011.5 23038.5,10009 23030.5,10017", 4, 0xb9b1a5); roof("23027,10015 23034,10005.5 23030.5,10004 23024.5,10013", 4, 0xf4f1ea); roof("23034,10005.5 23042.5,10011.5 23040,10014 23032,10008", 4, 0xb9b1a5);
    for (const q of down(4, "23025,10016 23033,10021 23042.5,10011.5 23033,10005")) rod(q, z - 0.3, q, z + 4.1, 0.18, 0xd9dcdb);
    prism(down(1, "23026,10015.5 23033,10019.5 23041,10011.5 23033.5,10006.5"), z - 0.6, z + 0.6, plain(0x3f3634, 0x52453f)); }
  { const p = down(1, "23040,10016 23045,10022.5 23052,10016 23046,10009"), z = heightAt(...centroid(p)); prism(p, z - 0.6, z + 0.25, plain(0xc08a70, 0xc99a7c)); }
  for (const [i, q] of pts("23001,10022 22995,10028 22997,10047 23005,10052 22990,10014").entries()) palm(q, 6.5 + (i % 3), 7410 + i, 2.3);
  // the old garden bench table on the west lawn
  box(22973, 10023.5, [0.9, -0.44], 3, 1.6, heightAt(22973, 10023.5), heightAt(22973, 10023.5) + 0.8, plain(TRIM, 0xb9aa9c));
}

/** The flumes: the stair tower, three straight lanes, the twisting blue pair, the coiled snake and the wide cobra bowl with its red head. */
function flumes(s: Stage) {
  const { prism, box, turn, rod, plain, slide, coil, heightAt, on, add, person, bush, hedge, rail } = s;
  const z = heightAt(23122, 10092), LANE = 2;
  const limb = (a: [number, number, number], b: [number, number, number], r: number, c: number) => { if (on([a[0], a[1]])) add({ k: "limb", from: a, to: b, r0: r, r1: r, c, airy: r < 0.2 }); };
  /** A lattice stair tower: posts, landings, zig-zag stairs. */
  const tower = (q: P, w: number, h: number) => {
    const u: P = [0.9, 0.44], n: P = [-u[1], u[0]], at = (a: number, c: number): P => [q[0] + u[0] * a + n[0] * c, q[1] + u[1] * a + n[1] * c];
    for (const a of [-w / 2, w / 2]) for (const c of [-w / 2, w / 2]) rod(at(a, c), z - 0.3, at(a, c), z + h + 1, 0.16, 0xe3e8e8);
    for (let k = 1; k <= 4; k++) { const f = (h * k) / 4; prism(sq(q, u, w), z + f - 0.15, z + f, plain(0xd9dcdb, 0xc9ced1, { airy: true })); limb([...at(-w / 2, -w / 2), z + f - h / 4], [...at(w / 2, -w / 2), z + f], 0.14, 0xb9c1c5); limb([...at(w / 2, -w / 2), z + f], [...at(w / 2, w / 2), z + f - h / 4], 0.14, 0xb9c1c5); }
  };
  tower([23116, 10099], 4.6, 11);
  prism(sq([23116, 10099], [0.9, 0.44], 5.6), z + 13.2, z + 13.4, { roof: Roof.HIP, slope: 0.45, wc: 0xf4f4f0, rc: 0xf4f4f0 });
  // the platform of the straight lanes, its two blue caps
  tower([23122.5, 10105.5], 3.6, 8.4);
  prism(sq([23122.8, 10105.6], unit([23120, 10105], [23127, 10108]), 7.6, 3.2), z + 8.4, z + 8.8, plain(0xd9dcdb, 0xf4f4f0));
  for (const [x, y] of [[23120.8, 10105.2], [23125, 10107.2]]) { for (const e of [-1.2, 1.2]) rod([x + e, y], z + 8.8, [x + e, y], z + 10.8, 0.08, 0xe9ebea); box(x, y, [0.9, 0.44], 3, 3, z + 10.8, z + 11.1, { roof: Roof.HIP, slope: 0.5, wc: 0x4aa8d8, rc: 0x56b4e2 }); }
  // straight lanes side by side down to the pool: yellow, white with orange and blue, cream
  for (const [k, c, edge] of [[0, 0xf4f1ea, 0xe8822c], [1, 0xf4f1ea, 0x3f7fc8], [2, 0xf0c33c, 0xf0c33c]] as [number, number, number][]) {
    const a: [number, number, number] = [23122.6 + k * LANE * 0.9, 10103.5 + k * LANE * 0.45, 8.4], b: [number, number, number] = [23130.8 + k * LANE * 0.9, 10087.2 + k * LANE * 0.45, 0.4];
    const mid = (t: number, h: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h];
    const path = [a, mid(0.22, 6.6), mid(0.42, 4.2), mid(0.58, 3.7), mid(0.8, 1.4), b];
    slide(path, c, 1.7);
    for (const e of [-0.85, 0.85]) slide(path.map(([x, y, h]): [number, number, number] => [x + e * 0.9, y + e * 0.45, h + 0.35]), edge, 0.3);
  }
  // the twin blue tubes winding round twice on their way down
  { const c1: P = [23122.4, 10096.8], c2: P = [23125.4, 10089.4];
    slide([[23120.6, 10104.6, 8], [23119.5, 10101, 7.2], ...coil(c1, 2.7, 140, 1.02, 6.6, 4.4), [23125.2, 10095, 3.8], ...coil(c2, 2.7, 60, 1.05, 3.4, 1.2), [23129.6, 10087.6, 0.9], [23131.4, 10085.4, 0.4]], 0x2e9bd8, 1.35, true);
    for (const c of [c1, c2]) { turn(...c, [[z, 0.22], [z + 6.4, 0.22]], 0xdfe3e4); for (let k = 0; k < 4; k++) limb([...c, z + 4], [c[0] + Math.cos(k * 1.57) * 2.7, c[1] + Math.sin(k * 1.57) * 2.7, z + 4], 0.1, 0xdfe3e4); }
  }
  // the snake: a red and green coil from the tower top, down into the bowl
  { const c: P = [23108.8, 10093.5];
    const p = s.bend([[23114.6, 10099.2, 11], ...coil(c, 2.9, 60, 1.25, 10.4, 8.2), [23108.5, 10086.5, 7], [23110.5, 10083, 5.4], [23113, 10080, 4.6]], 3);
    for (let i = 0; i + 1 < p.length; i++) limb([p[i][0], p[i][1], z + p[i][2]], [p[i + 1][0], p[i + 1][1], z + p[i + 1][2]], 1, (i / 4) % 2 < 1 ? 0xc4432c : 0x3f8a48);
    for (const q of [c, [c[0] - 2.4, c[1]], [c[0] + 2.4, c[1]]] as P[]) rod(q, z, q, z + 8.4, 0.16, 0xdfe3e4);
  }
  // the bowl: a wide trough of white mosaic with red rims that opens and climbs to the cobra's head, on stilts
  { const path: [number, number, number, number][] = [[23113, 10080.5, 4.4, 3], [23114, 10078, 3.4, 5.4], [23115.6, 10074.8, 2.7, 8], [23117.4, 10071.6, 3.2, 9.6], [23119.2, 10068.7, 4.8, 9.6], [23120.4, 10066.6, 6.4, 8]];
    for (let i = 0; i + 1 < path.length; i++) {
      const [x0, y0, z0, w0] = path[i], [x1, y1, z1, w1] = path[i + 1], d = Math.hypot(x1 - x0, y1 - y0), u: P = [(x1 - x0) / d, (y1 - y0) / d], n: P = [-u[1], u[0]], w = (w0 + w1) / 2, x = (x0 + x1) / 2, y = (y0 + y1) / 2, h = z + (z0 + z1) / 2;
      box(x, y, u, d + 0.4, w, h, h + 0.35, plain(0xc9c1bc, 0xe4dedb));
      box(x, y, u, d + 0.35, w * 0.3, h + 0.35, h + 0.45, plain(0xf4ead6, 0xf6eed8));
      for (const e of [-w / 2, w / 2]) { box(x + n[0] * e, y + n[1] * e, u, d + 0.35, 0.6, h + 0.2, h + 1.4, plain(0xc0392c, 0xd14a34)); box(x + n[0] * e * 0.8, y + n[1] * e * 0.8, u, d + 0.3, w * 0.12, h + 0.35, h + 0.8, plain(0x9a3a34, (i & 1) ? 0xb4525a : 0xe4dedb)); }
      for (const e of [-w * 0.4, w * 0.4]) rod([x + n[0] * e, y + n[1] * e], z - 0.2, [x + n[0] * e, y + n[1] * e], h, 0.13, 0xb9c1c5);
    }
    // flecks of the scales on the white mosaic
    for (let k = 0; k < 46; k++) { const t = (k % 23) / 23, j = Math.min(path.length - 2, Math.floor(t * (path.length - 1))), f = t * (path.length - 1) - j, [x0, y0, z0, w0] = path[j], [x1, y1, z1, w1] = path[j + 1], d = Math.hypot(x1 - x0, y1 - y0), side = (k < 23 ? 1 : -1) * (0.24 + ((k * 7) % 5) * 0.035) * (w0 + (w1 - w0) * f); box(x0 + (x1 - x0) * f - ((y1 - y0) / d) * side, y0 + (y1 - y0) * f + ((x1 - x0) / d) * side, [0.45, -0.89], 0.7, 0.7, z + z0 + (z1 - z0) * f + 0.35, z + z0 + (z1 - z0) * f + 0.42, plain(0xb4525a, k % 3 ? 0xc2766e : 0x8a8f96)); }
    // the head: a hood of red scales with two pale eyes
    for (const [x, y, r] of [[23120.9, 10065.6, 3.2], [23122.2, 10063.8, 2.2]]) turn(x, y, [[z + 6, r * 0.7], [z + 6.8, r], [z + 8, r * 0.85], [z + 8.8, r * 0.4], [z + 9, 0.15]], 0xc94028);
    for (let k = 0; k < 22; k++) { const a = k * 2.4, d = 0.5 + ((k * 7) % 10) * 0.22, x = 23120.9 + Math.cos(a) * d, y = 10065.6 + Math.sin(a) * d * 0.8; box(x, y, [0.45, -0.89], 0.55, 0.55, z + 8.9 - d * 0.35, z + 9.15 - d * 0.35, plain(0x8e2a1c, k % 3 ? 0x96301e : 0xe8703a)); }
    for (const e of [-0.9, 0.9]) rod([23122.6 + e, 10062.6 + e * 0.4], z + 6, [23122.8 + e, 10062.2 + e * 0.4], z + 7.2, 0.17, 0xf8f6f0);
    for (const x of [23120.2, 23123.4]) turn(x, 10063.6 + (x - 23120.2) * 0.3, [[z + 8.2, 0.5], [z + 8.8, 0.3]], 0xf6e24a);
    for (const e of [-1.8, 1.8]) rod([23120.6 + e, 10065.6 + e * 0.5], z - 0.2, [23120.6 + e, 10065.6 + e * 0.5], z + 6.2, 0.18, 0xb9c1c5);
    for (const q of pts("23110,10072 23113,10067.5")) { const g = heightAt(...q); rod(q, g, q, g + 1.6, 0.1, 0xe9ebea); }
  }
  // the splash pool's lane ropes and its dark floor
  { const g = heightAt(...centroid(FLUMEPOOL)); prism(FLUMEPOOL, g - 0.6, g + 0.04, plain(0x1b4f9a, 0x1b4f9a, { neon: 0x1f5fb0 })); for (const f of [0.33, 0.66]) rod([23129.3 + 8.5 * f, 10086.3 + 4.7 * f], g + 0.12, [23133.5 + 9.1 * f, 10078 + 5 * f], g + 0.12, 0.14, 0xe9f4f8); }
  // the rubber rings stacked by the pool, the lawn's low fence, the planting under the flumes
  for (const [i, q] of pts("23124,10083.5 23125,10082 23126,10083.8 23123.5,10081.5 23125.6,10080.6").entries()) { const g = heightAt(...q); turn(...q, [[g, 0.75], [g + 0.35, 0.7], [g + 0.5, 0.25]], [0xe85f9a, 0xf0c33c, 0x8a4fa8, 0x2f8fd0, 0xe8822c][i]); }
  rail(pts("23112,10098 23117,10089 23122,10078 23128,10076 23133,10073.5 23147,10082 23141,10093"), 0x3f4a44, 0.05);
  for (const [i, q] of pts("23112,10089 23111,10093 23117,10085 23119,10090 23115,10082 23106,10102 23103,10098 23108,10079 23112,10075 23120,10086").entries()) bush(...q, 1.3, 7500 + i);
  hedge(pts("23107,10082 23105,10072 23109,10063 23114,10059"), 1, 1.6, 7520);
  // rockwork round the foot of the tower
  for (let k = 0; k < 9; k++) s.boulder(23110.5 + (k % 5) * 1.7, 10101 + Math.floor(k / 5) * 3 - (k % 3), 1.1 + (k % 3) * 0.3, 7530 + k, [0xd8cbb0, 0xc7b79a, 0xe4d8c0]);
  for (let k = 0; k < 8; k++) person(23120 + (k % 4) * 3, 10080 + Math.floor(k / 4) * 3, 7540 + k);
  // the children's pool: a white mushroom, a small red chute
  { const g = heightAt(23108, 10115); rod([23107.5, 10114], g, [23107.5, 10114], g + 1.8, 0.25, 0xf4f4f0); turn(23107.5, 10114, [[g + 1.6, 1.7], [g + 2, 1.4], [g + 2.4, 0.2]], 0xf8f6f0); slide([[23111.6, 10118.4, 1.8], [23110.4, 10116.4, 1], [23109.4, 10114.4, 0.2]], 0xd9482f, 1.1); }
}

/** The round theatre: a cream drum with a band of dark glass under a wide maroon lid, curved steps fanning round its south. */
function theatre(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, seats, add } = s, [x, y] = DRUM, z = heightAt(x, y);
  seats(DRUM, 10.4, 16.8, 196, 376, 6, 0xe6ded0, 0.4);
  add({ k: "lathe", x, y, prof: [[z - 1, 8.8], [z + 4.6, 8.8], [z + 4.8, 9.2]], tex: 0, c: 0xe9dcc6, seed: 5, neon: 0x8a5a8a });
  turn(x, y, [[z + 4.8, 8.3], [z + 7.4, 8.3]], 0x3a3438);
  for (let k = 0; k < 14; k++) { const a = k * 0.45, q: P = [x + Math.cos(a) * 8.5, y + Math.sin(a) * 8.5]; rod(q, z + 4.8, q, z + 7.4, 0.14, 0xd9cdb8); }
  turn(x, y, [[z + 7.4, 9.2], [z + 7.6, 9.7], [z + 8.5, 9.7]], 0xf0e8da);
  turn(x, y, [[z + 8.5, 9.4], [z + 8.9, 9.1], [z + 9.3, 0.2]], 0x5e3c44);
  add({ k: "lathe", x, y, prof: [[z + 7.35, 9.3], [z + 7.55, 9.3]], tex: 0, c: 0xffd48a, seed: 3, neon: 0xe070c0 });
  // the small round turret on the steps
  { const q: P = [23182, 10103.8], g = heightAt(...q); turn(...q, [[g - 0.5, 2.1], [g + 5.4, 2.1]], 0xe9dcc6); turn(...q, [[g + 5.4, 2.5], [g + 6, 2.4], [g + 6.6, 0.2]], 0x4f3e40); }
  // the walls that close the steps at their ends, the stacked chairs beside, the railing frame on the east
  for (const a of [196, 376]) { const r = (a * Math.PI) / 180, u: P = [Math.cos(r), Math.sin(r)]; box(x + u[0] * 13.6, y + u[1] * 13.6, u, 7, 0.7, z - 0.8, z + 3, plain(TRIM)); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const q: P = [23157.5 + i * 2.2 + j * 0.9, 10119 - j * 1.9 + i * 0.9], g = heightAt(...q); box(...q, [0.9, 0.44], 1.6, 1, g, g + 0.9, plain(0x8a9aa6, 0x9fb0bc)); }
  for (let k = 0; k < 5; k++) { const q: P = [23183 + k * 1.3, 10093 - k * 0.6], g = heightAt(...q); rod(q, g, q, g + 2.2, 0.07, 0x8d979c); rod(q, g + 2.2, [q[0] + 3, q[1] + 4], g + 2.2, 0.06, 0x8d979c); }
  // the lanes of the mini golf on the east lawn
  for (let k = 0; k < 7; k++) { const q: P = [23185.5 + (k % 3) * 5.4 + (k > 2 ? 1.6 : 0), 10089 - Math.floor(k / 3) * 6.2 - (k % 3) * 1.4], g = heightAt(...q), u: P = [Math.cos(0.4 + (k % 2) * 0.5), Math.sin(0.4 + (k % 2) * 0.5)]; box(...q, u, 4.6, 1, g - 0.2, g + 0.1, plain(0xd9d2c4, 0xd9d2c4)); box(...q, u, 4.2, 0.6, g, g + 0.14, plain(0x2f7a4a, 0x3a8a52)); turn(...q, [[g, 0.2], [g + 0.5, 0.15]], 0xd23b2e); }
  // the long pergola on the east lawn: a dark ridged roof on white posts
  { const p = down(3, "23160.7,10075.4 23178.7,10084.4 23180.4,10079 23163.2,10070.3"), g = p.reduce((t, q) => t + heightAt(...q), 0) / p.length;
    for (const [i, q] of p.entries()) walk([q, p[(i + 1) % p.length]], 3.2, 0, (a, b) => rod([a, b], g - 0.3, [a, b], g + 2.7, 0.13, TRIM));
    prism(p, g + 2.7, g + 3, { roof: Roof.HIP, slope: 0.3, wc: 0x55464a, rc: 0x5f4e50, airy: true }); }
  prism(ccw(pts("23159,10142 23166,10145 23170,10138 23163,10135")), z - 0.6, z + 0.12, plain(STONE, 0xd8cdb8));
}

/** The tennis pens and their courts, basketball with the minibuses on it, the west green court and its row of cabins. */
function sport(s: Stage) {
  const { prism, box, rod, plain, heightAt, person, coach, rail } = s;
  const lines = (z: number, list: [P, P][]) => { for (const [a, b] of list) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), d + 0.2, 0.22, z, z + 0.1, plain(WHITE, WHITE, { airy: true })); } };
  const fence = (p: P[], h: number) => { const q = [...p, p[0]]; walk(q, 4, 0, (x, y, dx, dy, at) => { const g = heightAt(x, y); rod([x, y], g, [x, y], g + h, 0.08, 0x2f4a40); if (at % 8 < 4) rod([x, y], g + h, [x + dx * 2.6, y + dy * 2.6], g + h, 0.04, 0x2f4a40); }); };
  for (const p of PENS) { const z = heightAt(...centroid(p)); prism(p, z - 0.5, z + 0.03, plain(0x9da57e, 0x9da57e)); fence(p, 3.4); }
  for (const [at, u] of TENNIS) {
    const z = heightAt(...at), n: P = [-u[1], u[0]], q = (a: number, b: number): P => [at[0] + u[0] * a + n[0] * b, at[1] + u[1] * a + n[1] * b];
    prism(ccw(rect(at, u, 24.4, 11.6)), z - 0.3, z + 0.05, plain(0xc0806a, 0xc0806a));
    const L = 11.88, W = 5.48, S = 4.11;
    lines(z, [[q(-L, -W), q(L, -W)], [q(-L, W), q(L, W)], [q(-L, -W), q(-L, W)], [q(L, -W), q(L, W)], [q(-L, -S), q(L, -S)], [q(-L, S), q(L, S)], [q(-6.4, -S), q(-6.4, S)], [q(6.4, -S), q(6.4, S)], [q(-6.4, 0), q(6.4, 0)]]);
    nets(s, [{ x: at[0], y: at[1], u, size: 1 }]);
    for (const e of [-1, 1]) person(...q(e * 9, e * 1.5), 7600 + Math.round(at[0] + e));
  }
  // basketball: red with a grey border, the hotel's white minibuses parked on it
  { const at: P = [23107.5, 10174.5], u: P = [0.532, -0.847], n: P = [-u[1], u[0]], z = heightAt(...at), q = (a: number, b: number): P => [at[0] + u[0] * a + n[0] * b, at[1] + u[1] * a + n[1] * b];
    prism(BASKET, z - 0.5, z + 0.03, plain(0x8e958a, 0x8e958a));
    prism(ccw(rect(at, u, 27, 10.8)), z - 0.3, z + 0.06, plain(0xc45a62, 0xc45a62));
    lines(z, [[q(-13.4, -5.3), q(13.4, -5.3)], [q(-13.4, 5.3), q(13.4, 5.3)], [q(-13.4, -5.3), q(-13.4, 5.3)], [q(13.4, -5.3), q(13.4, 5.3)], [q(0, -5.3), q(0, 5.3)]]);
    for (const [c, r, from] of [[q(0, 0), 1.8, 0], [q(-10, 0), 3.4, 0], [q(10, 0), 3.4, 0]] as [P, number, number][]) { const ring = arc(c, r, from, 360, 16); lines(z, ring.slice(1).map((b, i): [P, P] => [ring[i], b])); }
    for (const e of [-1, 1]) { const a = q(e * 14, 0), b = q(e * 12.8, 0); rod(a, z, a, z + 3, 0.14, 0x3a4350); rod(a, z + 3, b, z + 3.1, 0.1, 0x3a4350); box(...b, n, 1.8, 0.14, z + 2.8, z + 3.9, plain(WHITE)); }
    for (const e of [-1, 1]) { const a = q(e * 7, -6.6); rod(a, z, a, z + 8, 0.14, 0x2f4a40); box(...a, u, 1.4, 0.5, z + 8, z + 8.5, plain(0xd9dcdb, 0xf4f4f0, { neon: 0xfff2d0 })); }
  }
  for (const [x, y, ux, uy, l] of [[23091.5, 10189, 0.98, 0.18, 7], [23107.6, 10187.5, 0.42, -0.9, 6], [23116.4, 10174.5, 0.42, -0.9, 6], [23119, 10167.5, 0.42, -0.9, 5], [23109.4, 10167.5, 0.45, -0.89, 8], [23105.8, 10163.5, 0.45, -0.89, 6], [23084, 10213, 0.6, 0.8, 6], [23110.8, 10220.5, 0.9, 0.44, 6], [23112.4, 10217.5, 0.9, 0.44, 6]]) coach(x, y, [ux, uy], l, 0xf4f4f0);
  // the west lawn's green ball court, its pink run-up, the pale walk behind it
  { const z = heightAt(...centroid(GREEN)); prism(GREEN, z - 0.5, z + 0.04, plain(0x4a7a52, 0x4f8058)); fence(GREEN, 3); prism(ccw(pts("22872,10186 22880,10190 22884.5,10179.5 22879,10176.5")), z - 0.5, z + 0.05, plain(0xc8a08a, 0xc8a08a));
    rail(pts("22873,10187.5 22883,10192.5 22897,10201.5"), 0xd9d3c6, 0.05); for (const e of [[22881, 10187], [22902, 10192]] as P[]) for (const d of [-1.6, 1.6]) rod([e[0], e[1] + d], z, [e[0], e[1] + d], z + 2.2, 0.09, WHITE); }
  // the row of six little white cabins beside it
  for (let k = 0; k < 6; k++) { const q: P = [22885.5 + k * 4.3, 10177.6 + k * 1.75], z = heightAt(...q); box(...q, [0.92, 0.38], 3.8, 3.4, z - 0.5, z + 2.6, plain(0xf0eadc, 0xe4ddcc)); box(...q, [0.92, 0.38], 2, 1.8, z + 2.6, z + 2.75, plain(0x5b6a62, 0x6f7f74)); box(q[0] + 0.7, q[1] - 1.7, [0.92, 0.38], 1.1, 0.14, z, z + 2, plain(BROWN)); }
}

/** The gardens: the maze, the straw gazebo, the playground, shrubs, palms, lamps. */
function gardens(s: Stage) {
  const { prism, box, turn, rod, plain, hedge, bush, palm, lamp, heightAt, person, add, playground, table, classAt, clear, crowd } = s;
  // the maze: rings and spokes of clipped hedge, a red cross of flags in its south-west
  { const c: P = [23060.5, 10184];
    hedge([...MAZE, MAZE[0]], 0.8, 1.4, 7700);
    for (const [r, from, to] of [[8.2, 20, 150], [8.2, 180, 320], [5.6, 70, 250], [5.6, 285, 390], [3, 150, 410]]) hedge(arc(c, r, from, to, 14), 0.7, 1.3, 7710 + r * 10 + from);
    for (const a of [25, 115, 205, 335]) { const r = (a * Math.PI) / 180; hedge([[c[0] + Math.cos(r) * 3, c[1] + Math.sin(r) * 3], [c[0] + Math.cos(r) * 8, c[1] + Math.sin(r) * 8]], 0.6, 1.3, 7730 + a); }
    for (const l of ["23052,10193 23058,10196", "23063,10196 23069,10192", "23052,10174 23051,10182", "23069,10180 23070,10188", "23056,10171 23063,10168", "23053,10188 23057,10192", "23064,10172 23068,10177", "23065,10188 23068,10184"]) hedge(pts(l), 0.6, 1.3, 7740 + l.length * 7 + Math.round(pts(l)[0][0]));
    const q: P = [23058.5, 10168.5], z = heightAt(...q); for (const [l, w] of [[11, 3.6], [3.6, 10]]) prism(ccw(rect(q, [0.95, 0.3], l, w)), z - 0.5, z + 0.07, plain(0xc47a66, 0xc47a66));
    turn(...c, [[z, 0.3], [z + 1.4, 0.8], [z + 1.8, 0.1]], 0xd9cdb8);
  }
  /** A gazebo of straw on white trellis. */
  const gazebo = (q: P, r = 2.2, c = STRAW) => { const z = heightAt(...q); for (const e of [-r, r]) for (const f of [-r, r]) rod([q[0] + e * 0.75, q[1] + f * 0.75], z, [q[0] + e * 0.75, q[1] + f * 0.75], z + 2.7, 0.11, WHITE); box(...q, [0.9, 0.44], r * 1.6, r * 1.6, z, z + 0.9, plain(WHITE, 0xe6ded0, { airy: true })); turn(...q, [[z + 2.3, r * 1.15], [z + 2.9, r * 1.1], [z + 4, r * 0.35], [z + 4.5, 0.12]], c); };
  gazebo([23115.5, 10143], 2.6); hedge(pts("23111,10141 23116,10148.5 23122,10145.5"), 0.7, 1.1, 7750);
  gazebo([23082.5, 10167], 2, 0x7a5248);
  // the green-fenced corner beside the club, the children's playground
  { const p = pts("23122,10135 23130,10139 23134,10131 23126,10127"), z = heightAt(23128, 10133); walk([...p, p[0]], 1.4, 0, (x, y, dx, dy) => { rod([x, y], z, [x, y], z + 1.8, 0.07, 0x2f6a48); rod([x, y], z + 1.8, [x + dx * 1.4, y + dy * 1.4], z + 1.8, 0.05, 0x2f6a48); }); }
  playground([23103, 10128], 6, 7760); playground([23098, 10135], 3, 7761);
  crowd(poly("23098,10120 23110,10126 23104,10140 23094,10134"), 6, 7762);
  // shrubs set out in lines
  for (const [a, b, n] of DOTS) for (let k = 0; k < n; k++) { const t = n > 1 ? k / (n - 1) : 0, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (clear(x, y, 0.6) && classAt(x, y) !== C.SIDEWALK) bush(x, y, 0.7, Math.round(x * 3 + y)); }
  // clipped hedges: round the east terraces, under the south-west end, along the grounds' west side
  for (const [i, l] of ["23013,10070 23005,10086 23001,10095", "23012,10068 23006,10064", "23061,10066 23067,10090 23072,10100", "23059,10101 23048,10095 23040,10098", "22952,10046 22968,10043 22976,10052", "23079,10021 23071,10012", "22918,10124 22924,10098 22928,10070", "23147,10046 23160,10052", "23057,10123 23070,10124 23078,10118"].entries()) hedge(pts(l), 0.9, 1.3, 7800 + i * 40);
  for (const [i, q] of PALMS.entries()) palm(q, 6.6 + ((i * 7) % 5) * 0.9, 7900 + i, 2.3 + (i % 3) * 0.25);
  // the lamps of the café court, the terraces and the pool decks
  for (const q of pts("22996,10112 23004,10116 23014,10122 23024,10126 23010,10136 22998,10128 23018,10146 23033,10128 23012,10105 23026,10112 23014,10095 23028,10097 23048,10090 23056,10070 23040,10055 23016,10064 23078,10074 23098,10078 23106,10060 23090,10046 23005,9992 23020,9990 23026,9998 23032,10024 23002,10058 23118,10112 23104,10122 23130,10090 23165,10100 23182,10095 23155,10112 23094,10022 23116,10026 22972,10200 22990,10208 22962,10205")) lamp(q, 3.4);
  // lamps: along the walks, and the green floodlights that make the palms glow at night
  for (const [l] of WALKS) walk(pts(l), 17, 6, (x, y) => lamp([x + 1.6, y + 0.8], 3.4));
  for (const [i, [x, y]] of PALMS.entries()) if (i % 2 === 0) { const z = heightAt(x, y); add({ k: "lathe", x, y, prof: [[z, 0.6], [z + 0.6, 0.35], [z + 3.4, 0.18]], tex: 0, c: 0x6f5a3a, seed: i, neon: 0x2fe070 }); }
  // people and benches here and there
  for (const [i, q] of pts("23085,10125 23078,10096 23070,10068 23066,10035 23098,10165 23140,10140 22978,10016 22945,10028 23030,9996 23060,10016 22974,10207 23060,10250 23150,10060").entries()) { person(q[0], q[1], 7950 + i); if (i % 3 === 0) table([q[0] + 2, q[1]], 0xb98a5c, i); }
  for (const [x, y] of [[22937, 10082], [22944, 10068], [22960, 10008], [22987, 10001]]) { const z = heightAt(x, y); box(x, y, [0.9, 0.44], 1.6, 0.5, z, z + 0.5, plain(0x7a5a3c)); turn(x + 1.6, y, [[z, 0.1], [z + 0.9, 0.2]], 0x5b6167); }
  // round stone rings in the lawn round the south-west wing
  for (const q of pts("22940,10075 22946,10055.5 22947,10046 22954,10042.5 22965,10047 22977,10043 22937,10071")) { const z = heightAt(...q); turn(...q, [[z, 0.9], [z + 0.22, 0.85]], 0xd9cdb8); turn(...q, [[z + 0.22, 0.5], [z + 0.3, 0.45]], 0x6f8f4e); }
  // the north wall where the drive meets the court, and the white stair down into the east garden
  for (const [a, b] of [["22961,10196 22958,10214 22962,10222", 1.6], ["23038,10200 23048,10198 23057,10201", 1.4], ["22885,10153 22900,10150 22912,10155 22925,10152", 1.2]] as [string, number][]) walk(pts(a), 2, 1, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.1, 0.6, z - 0.6, z + b, plain(TRIM)); });
  for (let k = 0; k < 7; k++) { const q: P = [23047 + k * 0.5, 10196 - k * 1.5], z = heightAt(...q); box(...q, [0.95, 0.31], 3.2, 1.3, z - 0.3, z + 2.2 - k * 0.3, plain(TRIM, 0xe6ded0)); }
  // the roofed tank and the small buildings in the pines north-east
  for (const [q, l, w, c] of [[[23038.5, 10253], 2.4, 2.4, 0xd9d5cc], [[23084, 10236], 4, 1.6, 0x5b5450]] as [P, number, number, number][]) { const z = heightAt(...q); box(...q, [0.9, 0.44], l, w, z - 0.3, z + 2, plain(TRIM, c)); }
}

/** The straw huts, the beach bar, the rows of sunshades, the lifeguards' frames, boats and the pier. */
function beach(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, shade, person, board, table, on, hedge, palm, flags } = s;
  for (const [i, q] of HUTS.entries()) {
    const z = heightAt(...q), u: P = [0.9, 0.44];
    box(...q, u, 3.6, 3.6, z - 0.4, z + 0.3, plain(WHITE, 0xc9b89a));
    for (const e of [-1.7, 1.7]) for (const f of [-1.7, 1.7]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 2.4, 0.12, WHITE);
    for (const [e, f, l, w] of [[0, -1.8, 3.6, 0.12], [0, 1.8, 3.6, 0.12], [-1.8, 0, 0.12, 3.6], [1.8, 0, 0.12, 3.6]]) box(q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f, u, l, w, z + 0.3, z + 1.5, plain(WHITE, WHITE, { airy: true }));
    prism(sq(q, u, 4.3), z + 2.5, z + 2.8, { roof: Roof.HIP, slope: 0.75, wc: STRAW, rc: i % 2 ? STRAW : 0x9c7f50 });
    turn(...q, [[z + 4.1, 0.5], [z + 4.8, 0.1]], 0x8a7048);
    hedge([[q[0] - 3, q[1] - 0.5], [q[0] - 1.5, q[1] - 2.8]], 0.55, 0.8, 8000 + i);
  }
  walk(KERB, 1.8, 0.9, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [dx, dy], 1.9, 0.5, z - 0.6, z + 0.55, plain(0xd9cdb8, 0xe6ded0)); });
  // the rows of white round sunshades, loungers looking to the sea
  for (const [i, [a, b]] of ROWS.entries()) walk([a, b], 2.75, 1.2, (x, y, _dx, _dy, at) => shade([x, y], [0.466, -0.885], "round", WHITE, 8100 + i * 50 + Math.round(at)));
  for (let k = 0; k < 40; k++) { const [a, b] = ROWS[k % ROWS.length], t = ((k * 37) % 100) / 100; person(a[0] + (b[0] - a[0]) * t + 0.9, a[1] + (b[1] - a[1]) * t - 1.7, 8300 + k); }
  // the beach bar: white piers, a deep white fascia with its name, a dark red roof
  { const p = down(4.6, "23103.4,10027.4 23115,10031.8 23121.2,10024 23108,10018.2"), z = p.reduce((t, q) => t + heightAt(...q), 0) / p.length, u = unit(p[0], p[1]), m = centroid(p);
    prism(p, z + 3.2, z + 4.5, plain(WHITE, WHITE, { airy: true, neon: 0xbfd8ff })); prism(ccw(rect(m, unit([23108, 10018.2], [23121.2, 10024]), 12.4, 7.4)), z + 4.5, z + 4.7, plain(0x80484c, 0x80484c));
    for (const [i, q] of p.entries()) walk([q, p[(i + 1) % p.length]], 5.5, 0, (x, y) => box(x * 0.93 + m[0] * 0.07, y * 0.93 + m[1] * 0.07, u, 0.55, 0.55, z - 0.5, z + 3.3, plain(WHITE)));
    box(...m, u, 8, 3.4, z - 0.4, z + 1.2, plain(0x6a6a6e, STONE));
    board((p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, Math.min(...p.map(q => q[1])) - 0.1, z + 3.25, "SUNSET", 0.9, 0x1f4f9a, 0xfbfaf6);
    for (let k = 0; k < 5; k++) table([m[0] - 5 + k * 2.6, m[1] - 4.8 + k * 1], WHITE, k);
  }
  flags([[23096, 10019], [23101, 10015]], 3, [0xd23b2e, 0x2f6fae, 0xf4f4f0]);
  { const q: P = [23044.5, 9971.5], z = heightAt(...q); box(...q, [0.62, -0.78], 6, 3, z - 0.4, z + 0.3, plain(WHITE, 0xd9cdb8)); for (const e of [-2.4, 0, 2.4]) rod([q[0] + e * 0.62, q[1] - e * 0.78], z, [q[0] + e * 0.62, q[1] - e * 0.78], z + 2.4, 0.09, WHITE); }
  // board walks over the sand
  for (const l of ["23090,10019 23100.8,9988.4", "23113.5,10018 23120.8,10002.3", "23156,10032 23159.4,10021"]) walk(pts(l), 1.5, 0.7, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 1.6, 2, z - 0.4, z + 0.12, plain(0xc9b08c, 0xd9c29c)); });
  // showers, lifeguards' chairs, goal frames, boxes of towels
  for (const q of pts("23097,10008 23154,10031 23100,10016")) { const z = heightAt(...q); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.6, 0.1, WHITE); box(...q, [0.9, 0.44], 1.8, 1.8, z + 2.6, z + 2.8, plain(WHITE)); box(...q, [0.9, 0.44], 2, 2, z + 4, z + 4.2, plain(0xd23b2e, 0xe04a34)); for (const e of [-0.6, 0.6]) rod([q[0] + e, q[1]], z + 2.8, [q[0] + e, q[1]], z + 4, 0.06, WHITE); }
  { const z = heightAt(23129.5, 10019); for (const d of [-2, 2]) rod([23129.5 + d, 10019 + d * 0.5], z, [23129.5 + d, 10019 + d * 0.5], z + 2, 0.1, WHITE); rod([23127.5, 10018], z + 2, [23131.5, 10020], z + 2, 0.1, WHITE); }
  for (const q of pts("23069,9999 23055,9993 23082,10010 23150,10034 23137,10028 23142,10029 23190,10066 23187,10020")) { const z = heightAt(...q); box(...q, [0.9, 0.44], 1.4, 1, z, z + 0.9, plain(WHITE, 0xd9d4ca)); }
  for (const [i, q] of pts("23138,10027 23145,10031 23157,10046 23153,10048 23150,10044").entries()) { const z = heightAt(...q); box(...q, [0.9, 0.44], 2, 2, z + 2.1, z + 2.3, { roof: Roof.HIP, slope: 0.4, wc: WHITE, rc: WHITE }); rod(q, z, q, z + 2.2, 0.1, 0xd9d3c6); table(q, WHITE, i); }
  // the blue mat with its white rolls, the pedalos drawn up beside it
  { const p = ccw(pts("23011,9953.5 23018,9952 23019.8,9949 23017,9947.5 23014,9947 23013,9944 23011,9944.5 23009.5,9949")), z = heightAt(23014, 9949); prism(p, z - 0.3, z + 0.18, plain(0x4a66a8, 0x5574b8)); box(23015, 9954.3, [0.98, -0.18], 5.4, 1.2, z - 0.2, z + 0.5, plain(WHITE)); }
  for (const [x, y, c] of [[23008.6, 9930.5, 0xe0662c], [23010.4, 9928.6, 0xf0c33c], [23006, 9933, 0xf4f4f0]]) { const z = heightAt(x, y), u: P = [0.45, -0.89]; for (const e of [-0.6, 0.6]) box(x - u[1] * e, y + u[0] * e, u, 3, 0.45, z, z + 0.4, plain(0xf4f4f0)); box(x, y, u, 1.6, 1.6, z + 0.35, z + 0.6, plain(c)); }
  for (const [x, y, c] of [[22984, 9931, 0xd23b2e], [22987, 9925.5, 0xf4f4f0]]) { const z = heightAt(x, y); box(x, y, [0.45, -0.89], 3.6, 1.6, z, z + 0.6, plain(c)); }
  for (const [i, q] of pts("23150,10049 23063,10018 22980,9957").entries()) palm(q, 7, 8400 + i);
  // boats lying off, and the yellow buoys
  for (const [x, y, ux, uy, c] of [[23205, 9992, 0.9, 0.44, 0xf4f4f0], [23066, 9920, 0.8, -0.6, 0xf0c33c]] as [number, number, number, number, number][]) { const u: P = [ux, uy]; prism(ccw([[x - u[0] * 2.6 + u[1], y - u[1] * 2.6 - u[0]], [x + u[0] * 1.4 + u[1], y + u[1] * 1.4 - u[0]], [x + u[0] * 3, y + u[1] * 3], [x + u[0] * 1.4 - u[1], y + u[1] * 1.4 + u[0]], [x - u[0] * 2.6 - u[1], y - u[1] * 2.6 + u[0]]]), -0.2, 0.7, plain(c, WHITE)); box(x - u[0], y - u[1], u, 1.6, 1.2, 0.7, 1.3, plain(0x35547a, c)); }
  for (const q of pts("23219,9971 23150,9952 23085,9919")) turn(...q, [[0, 0.6], [0.5, 0.45], [0.8, 0.1]], 0xf0a030);
  // the beach volleyball court: its tape, the net on two posts
  { const q = pts("23025.8,9944.4 23040,9951.6 23043.6,9944.6 23029.2,9937.2"), z = heightAt(23034, 9944);
    for (const [i, a] of q.entries()) { const b = q[(i + 1) % q.length]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.22, z, z + 0.08, plain(WHITE, WHITE, { airy: true })); }
    const a: P = [23031.6, 9949.6], b: P = [23036.8, 9939.8]; for (const v of [a, b]) rod(v, z, v, z + 2.5, 0.1, 0xf0c33c); for (const h of [1.6, 2, 2.4]) rod(a, z + h, b, z + h, 0.05, WHITE); }
  // wooden frames for the water sports at the west end, the white chairs of the little terrace behind
  for (const [x, y] of [[22983, 9928], [22987, 9920], [22990.5, 9914]]) { const z = heightAt(x, y); for (const e of [-1.6, 1.6]) { rod([x + e, y - 1], z, [x + e, y - 1], z + 1.8, 0.09, 0x8a6a4a); rod([x + e, y + 1.4], z, [x + e, y + 1.4], z + 1.8, 0.09, 0x8a6a4a); rod([x + e, y - 1], z + 1.8, [x + e, y + 1.4], z + 1.8, 0.07, 0x8a6a4a); } rod([x - 1.6, y + 0.2], z + 1.8, [x + 1.6, y + 0.2], z + 1.8, 0.07, 0x8a6a4a); }
  for (const [i, q] of pts("22999.5,9967 23001.5,9964.5 23003.5,9962 23005.5,9959.5 22996,9964").entries()) { const z = heightAt(...q); box(...q, [0.8, -0.6], 1.2, 1.2, z, z + 0.75, plain(WHITE)); if (i % 2 === 0) table([q[0] - 1.6, q[1] - 0.6], WHITE, i); }
  walk(pts("23040,9970 23046.5,9960.5"), 1.2, 0.6, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 1.3, 1.2, z - 0.4, z + 0.1, plain(0xc9b08c, 0xd9c29c)); });
  // the pier: a white gangway with its squares of planking, the little head
  { const u = unit([23212.2, 10034], [23226.6, 10014.5]), n: P = [-u[1], u[0]];
    for (let t = 0.8; t < 24; t += 2) { const x = 23212.2 + u[0] * t, y = 10034 + u[1] * t; box(x, y, u, 0.7, 2.6, 0.9, 1.1, plain(WHITE)); }
    for (const e of [-1.2, 1.2]) box(23219.4 + n[0] * e, 10024.25 + n[1] * e, u, 24.4, 0.4, 0.9, 1.15, plain(WHITE));
    for (const e of [-2, 0, 2]) box(23226.6 + u[0] * e, 10014 + u[1] * e, n, 9, 0.6, 0.9, 1.15, plain(WHITE));
    person(23224, 10017.6, 8500);
  }
}

export const crystaltat: Resort = {
  name: "crystaltat", zone: ZONES.crystaltat,
  decks: [
    ...DECKS.map(p => ({ p })), ...PENS.map(p => ({ p })), { p: BASKET }, { p: FORECOURT, out: 4 }, { p: MAZE },
    { p: poly("22990,10105 23000,10150 23040,10146 23040,10118 23008,10100"), out: 4 },
  ],
  pools: [
    { p: MAIN, c: C.COBALT, rim: 1.1 }, { p: DEEP, c: C.COBALT, rim: 0.9 }, { p: SHALLOW, c: C.AZURE, rim: 0.7 }, { p: FLUMEPOOL, c: C.COBALT, rim: 0.7 }, { p: KIDS, c: C.AZURE, rim: 0.8 },
  ],
  piers: [{ p: poly("23211,10033.5 23213,10035 23227.6,10015.2 23225.6,10013.8"), rail: false }, { p: poly("23222,10012 23224.5,10008.8 23232,10014.5 23229.5,10017.7"), rail: false }],
  tree(x, y, r, k) {
    if (CLEAR.some(p => inside(p, x, y))) return null;
    // pines behind the hotel and along the west side; palms, olives and clipped trees in the gardens before it
    if (y > 10205 || x < 22935) return k < 0.82 ? "pine" : "leaf";
    if (y < 10140 && x > 22960) return r < 2.4 && k < 0.55 ? "palm" : "leaf";
    return k < 0.5 ? "pine" : k < 0.62 && r < 2.6 ? "palm" : "leaf";
  },

  ground({ paint, way }) {
    const inZone = ZONES.crystaltat;
    paint(inZone, C.LAWN);
    paint(SAND, C.SAND);
    // the forecourt before the door and the drive down to it
    way(DRIVE, 5.5, C.TARMAC);
    paint(poly("22958,10190 22960,10212 22972,10220 22986,10216 22999,10207 23002,10196 22985,10187 22968,10180"), C.TARMAC);
    paint(poly("22960,10208 22968,10226 22980,10222 22974,10206"), C.TARMAC);
    paint(ccw(arc(FOUNTAIN, 7.2, 0, 345, 20)), C.SIDEWALK);
    way(pts("22958,10206 22950,10212 22946,10222"), 3, C.TARMAC);
    // the paved yard of the octagon and the lane on the west
    paint(poly("22912,10152 22928,10160 22930,10141 22920,10134 22908,10140"), C.CONCRETE);
    way(pts("22878,10158 22900,10151 22916,10156"), 3, C.CONCRETE);
    // the café court and the restaurant's terraces
    paint(poly("22992,10152 23024,10168 23037,10143 23035,10118 23012,10104 22993,10102 22986,10125"), C.SIDEWALK);
    paint(poly("22993,10103 23012,10103 23036,10114 23040,10108 23010,10095 22996,10096"), C.PAVERS);
    for (const p of DECKS) paint(p, C.SIDEWALK);
    // the pool garden's other paving: round terrace, the strip south of the pavilions, the restaurant's skirts
    paint(ccw(arc([23009.5, 10056], 9.5, 80, 285, 14)), C.SIDEWALK);
    paint(poly("23008,10046 23022,10050 23040,10040 23056,10043 23060,10036 23040,10032 23022,10038 23008,10040"), C.SIDEWALK);
    paint(poly("22992,10042 23007,10048 23021,10044 23019,10032 23034,10032 23038,10022 23028,10020 23025,10005 23030,9992 23018,9985 23002,9991 22999,10006 22990,10016"), C.SIDEWALK);
    // the theatre's forecourt and the two paved squares north of it
    paint(FORECOURT, C.SIDEWALK);
    paint(ccw(arc(DRUM, 10.5, 0, 345, 24)), C.SIDEWALK);
    paint(poly("23161,10134 23170,10138 23174,10130 23165,10126"), C.SIDEWALK); paint(poly("23173,10129 23184,10134 23187,10127 23177,10122"), C.SIDEWALK);
    for (const [l, w] of WALKS) way(pts(l), w, C.SIDEWALK);
    // the beach bar's terrace of polished stone and the little terrace at the west end
    paint(poly("23092,10022 23100,10014 23108,10015 23122,10021 23118,10033 23102,10028"), C.SIDEWALK);
    paint(poly("22992,9962 22999,9968 23007,9960 23002,9955 22996,9956"), C.SIDEWALK);
    // the walk that borders the sand, and the minibuses' gravel
    way(KERB.slice(0, -2).map(([x, y]): P => [x - 0.6, y + 1.6]), 1.5, C.SIDEWALK);
    paint(poly("23086,10196 23098,10196 23106,10180 23096,10180"), C.GRAVEL);
  },

  shapes(s) {
    hotel(s);
    lowHouses(s);
    court(s);
    pools(s);
    pavilions(s);
    restaurant(s);
    flumes(s);
    theatre(s);
    sport(s);
    gardens(s);
    beach(s);
  },
};
