// The Titanic hotel on the bank of the Acısu (Titanic Luxury Collection Belek, until lately Titanic Deluxe Golf Belek): the white hotel with its
// two pairs of wings and domed turrets, the pyramid roofs over the lobby, the roof gardens on the podium, the long curving pool, the Olympic pool
// with its pool houses on stilts, two rows of villas, the spa with its domes, the sails over the little theatre, the restaurants, lounges and
// jetties on the river, the new aqua park with the rock mountain and the racing slides, the sports grounds in the north.
// Measured off the satellite pictures of 2026 (8 px to the metre) and off photographs of 2023 to 2026 (the hotel's own, operators', night aerials).
// A roof stands up the picture by 0.8 m and right by 0.17 m for each metre of its height (window columns of the north wing, a floodlight mast):
// what was read off a roof is put back on its foot by `down`. The land lies level at 3 m, the river at 0.5 m.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "../kundu/resort.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf7f5ee, CREAM = 0xf1ecdf, PALE = 0xe4ded2, DARK = 0x3b4854, TEAK = 0xa9744c, THATCH = 0x96765c;
/** Read off a roof `h` metres up: where it stands. */
const down = (h: number, p: P[]): P[] => p.map(([x, y]): P => [x - 0.17 * h, y - 0.8 * h]);
const box4 = (x0: number, x1: number, y0: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const add2 = ([x, y]: P, [ux, uy]: P, a: number, [vx, vy]: P = [0, 0], b = 0): P => [x + ux * a + vx * b, y + uy * a + vy * b];

/** The villas run north-east: along their rows, and across them towards the golf side. */
const ROW: P = [0.636, 0.772], OUT: P = [0.772, -0.636];
/** The seven three-storey blocks by the main pool, the sixteen private pools of the outer row. */
const BLOCKS: P[] = Array.from({ length: 7 }, (_, k): P => [21719.5 - 12.9 * k, 10413.5 - 15.7 * k]);
const PLUNGE: P[] = [...Array.from({ length: 14 }, (_, k): P => [21761.2 - 5.46 * k, 10408.8 - 6.62 * k]), [21684.3, 10315.4], [21676.6, 10306.6]];

/** The main pool: its curved bank of loungers on the river side, the straight edge along the villas. */
const LAGOON: P[] = ccw([[21646, 10583], [21635, 10581], [21633, 10573], [21634, 10561], [21641, 10550], [21648.5, 10544], [21652.5, 10537], [21652, 10529], [21646, 10525], [21637, 10522], [21628.5, 10514], [21624, 10504], [21624.5, 10495], [21629, 10485], [21634, 10472], [21635, 10460], [21634, 10443], [21628, 10429], [21621, 10417], [21618, 10405], [21618.5, 10392], [21623, 10382], [21631, 10373], [21636.5, 10364], [21633, 10354], [21624, 10344], [21620.8, 10334], [21622.5, 10325], [21628, 10318], [21634.4, 10325.7], [21711.8, 10419.9], [21700, 10429], [21690, 10428], [21678, 10439], [21668, 10452], [21668, 10534], [21668, 10550], [21660, 10562], [21657, 10583]]);
/** The darker water that waves down it. */
const WAVES: P[][] = [
  curve([[21667, 10529], [21667, 10480], [21667, 10453], [21657, 10449], [21646, 10456], [21641, 10474], [21640.5, 10487], [21646, 10498], [21658, 10509], [21662, 10520], [21660, 10529]], 4),
  curve([[21656, 10581], [21649, 10570], [21650, 10561], [21657, 10552], [21663, 10538], [21667, 10537], [21667, 10548], [21659, 10561]], 4),
  curve([[21630, 10420], [21625, 10405], [21628, 10392], [21636, 10383], [21646, 10374], [21642, 10367], [21634, 10376], [21624, 10388], [21622, 10405], [21625, 10415]], 4),
];
/** The Olympic pool on its raised deck: corners, along it and across it towards the river. */
const OA: P = [21635, 10397.4], OU: P = [0.649, 0.761], ON: P = [-0.761, 0.649], OL = 48, OW = 23.6;
const oly = (a: number, b: number): P => add2(OA, OU, a, ON, b);
const LAGOON_SPA: P[] = curve([[21702, 10456], [21702, 10447], [21710, 10446], [21718, 10447], [21722, 10441], [21730, 10434], [21739, 10436], [21743, 10446], [21743, 10462], [21735, 10466], [21722, 10463], [21712, 10466], [21710, 10456]], 4);
const COOL: P[] = ccw([[21660.5, 10679], [21686, 10686.5], [21689.5, 10675], [21664, 10667.5]]), LONG: P[] = ccw([[21629.5, 10627], [21635, 10625.5], [21643, 10650], [21637.5, 10652]]);
const LEAF: P[] = curve([[21611, 10177], [21621, 10176.5], [21626, 10172], [21622.5, 10162], [21610.5, 10163]], 4);
/** The long pool of the block at the south end of the villas. */
const SWIM: P[] = ccw([[21645, 10276], [21649.5, 10271.5], [21671, 10297], [21666, 10301]]);
/** The children's splash pool, an oval leaning north-north-east. */
const oval = (rx: number, ry: number, from = 0, to = 360, n = 40): P[] => Array.from({ length: n + 1 }, (_, k): P => { const a = ((from + ((to - from) * k) / n) * Math.PI) / 180, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [21638.5 + x * 0.92 + y * 0.39, 10208 - x * 0.39 + y * 0.92]; });
const SPLASH: P[] = oval(10.5, 15.5).slice(1);
/** The stream between the two halves of the aqua park, round the foot of the rock mountain. */
const STREAM: P[] = curve([[21629, 10112], [21637, 10135], [21646, 10162], [21652, 10184], [21661, 10198], [21667, 10215], [21667, 10245], [21672, 10258], [21684, 10254], [21695, 10262], [21709, 10262], [21712, 10253], [21702, 10242], [21690, 10232], [21680, 10214], [21672, 10196], [21664, 10183], [21657, 10162], [21648, 10138], [21641, 10117], [21635, 10108]], 3);

/** Where crowns seen from space are trees: the golf side, the gully behind the villas, the river bank, the pine wood at the south end. */
const WOODS: P[][] = [
  [[21556, 10345], [21566, 10327], [21590, 10328], [21596, 10343], [21570, 10346]],
  [[21806, 10760], [21800, 10600], [21806, 10548], [21842, 10520], [21842, 10760]], [[21778, 10406], [21792, 10392], [21838, 10420], [21838, 10455], [21818, 10447], [21792, 10416]],
  [[21662, 10258], [21742, 10290], [21790, 10365], [21800, 10400], [21780, 10398], [21744, 10357], [21704, 10308]], [[21625, 10040], [21632, 10035], [21650, 10090], [21646, 10100], [21634, 10112], [21626, 10090]],
  [[21674, 10112], [21682, 10106], [21697, 10188], [21688, 10190]], [[21637, 10722], [21650, 10812], [21640, 10760], [21612, 10695], [21625, 10690]],
  [[21590, 10590], [21600, 10585], [21625, 10670], [21612, 10690], [21596, 10640]], [[21601, 10258], [21612, 10270], [21640, 10318], [21620, 10330], [21603, 10330]],
  [[21660, 10806], [21700, 10818], [21722, 10858], [21690, 10840]], [[21812, 10420], [21838, 10412], [21842, 10450], [21826, 10450]],
  [[21586, 10142], [21600, 10130], [21599, 10185], [21606, 10225], [21596, 10232], [21585, 10205]],
];

/** The Acısu as far as it reaches in today: the bank as the satellite has it, east of the mapped one. */
const WATER: P[] = ccw([[21535, 10035], [21596, 10035], [21598, 10100], [21594, 10140], [21587, 10180], [21576, 10226], [21581, 10246], [21572, 10300], [21564, 10326], [21558, 10346], [21562, 10385], [21570, 10396], [21570, 10434], [21560, 10446], [21563, 10460], [21568, 10482], [21576, 10492], [21570, 10505], [21575, 10522], [21578, 10545], [21583, 10560], [21591, 10580], [21590, 10595], [21596, 10632], [21612, 10662], [21625, 10695], [21634, 10730], [21646, 10790], [21648, 10812], [21620, 10770], [21594, 10660], [21550, 10625], [21540, 10560], [21535, 10470]]);

export const tdeluxe: Resort = {
  name: "tdeluxe", zone: ZONES.tdeluxe,
  decks: [
    { p: ccw([[21598, 10040], [21648, 10085], [21660, 10180], [21712, 10245], [21745, 10295], [21800, 10385], [21826, 10450], [21826, 10760], [21760, 10850], [21650, 10800], [21615, 10680], [21600, 10590], [21598, 10450], [21598, 10330], [21605, 10240], [21598, 10180]]), z: 3 },
    { p: WATER, z: 0.5, out: 2.5 },
  ],
  pools: [
    { p: LAGOON }, ...WAVES.map(p => ({ p, c: C.POND, rim: 0 })), { p: LAGOON_SPA }, { p: COOL, c: C.AZURE }, { p: LONG, c: C.AZURE }, { p: LEAF, c: C.AZURE, rim: 0.9 },
    { p: SPLASH, c: C.AZURE, rim: 0.5 }, { p: SWIM }, { p: arc([21650, 10277.5], 2.6, 0, 340, 14) },
    ...PLUNGE.map(q => ({ p: rect(q, OUT, 9.2, 4.8), c: C.POND, rim: 0.45, bathers: false })),
  ],
  courts: [
    ...[[21712, 10818], [21730, 10819], [21747.6, 10818.6], [21765.4, 10817]].map(at => ({ kind: "tennis" as const, at: at as P, u: unit([0, 0], [0.18, 0.98]), l: 34, w: 17, inner: C.CLAY, fence: 3.6 })),
    { kind: "padel", at: [21724.5, 10780], u: [0.18, 0.98], l: 21, w: 12, round: C.ROSE, fence: 3 }, { kind: "padel", at: [21741, 10778], u: [0.18, 0.98], l: 18, w: 11, round: C.ROSE, fence: 3 },
    { kind: "volley", at: [21645, 10696], u: [0.14, 0.99], l: 22, w: 13.5 },
  ],
  fields: [
    { p: ccw([[21604, 10576], [21628, 10577], [21630, 10560], [21639, 10547], [21648, 10540], [21646, 10532], [21634, 10525], [21623, 10514], [21620, 10503], [21621, 10493], [21626, 10482], [21630.5, 10470], [21631, 10450], [21626, 10434], [21617, 10422], [21606, 10424], [21603, 10470], [21604, 10520]]), u: [0.12, 1], dx: 3.9, dy: 4.4, kind: "round", c: 0xf3efe4, full: 0.93 },
    { p: ccw([[21603, 10420], [21616, 10420], [21614, 10400], [21615, 10386], [21626, 10372], [21631, 10364], [21627, 10352], [21620, 10340], [21619, 10323], [21609, 10324], [21606, 10346], [21604, 10380]]), u: [0.12, 1], dx: 4.4, dy: 4.8, kind: "round", c: 0xf3efe4, full: 0.72 },
  ],
  edges: [
    // the walls of the private pools, the hedge along the golf road, fences round the football pitch and the rest
    ...PLUNGE.map(q => ({ l: [add2(q, OUT, -5, ROW, 4.1), add2(q, OUT, 9, ROW, 4.1)], kind: "wall" as const, h: 2, c: WHITE, w: 0.45 })),
    { l: [add2(PLUNGE[15], OUT, -5, ROW, -4.3), add2(PLUNGE[15], OUT, 9, ROW, -4.3)], kind: "wall", h: 2, c: WHITE, w: 0.45 },
    { l: [add2(PLUNGE[15], OUT, 14, ROW, -6), add2(PLUNGE[0], OUT, 14, ROW, 4)], kind: "hedge", h: 2.2, w: 2.4 },
    { l: [[21637, 10716], [21701, 10711], [21716, 10796], [21701, 10808], [21652, 10808], [21637, 10716]], kind: "fence", h: 3.6, c: 0x4a5550 },
    { l: [[21612.5, 10321], [21636, 10304]], kind: "wall", h: 1.8, c: WHITE, w: 0.8 }, { l: [[21600, 10452], [21600.5, 10530]], kind: "hedge", h: 1.1, w: 1 },
  ],
  lamps: [
    // along the river, over the restaurants' decks
    [[21571, 10262], [21561, 10318]], [[21589, 10262], [21598, 10325]], [[21557, 10349], [21557, 10382]], [[21557, 10398], [21557, 10431]], [[21557, 10452], [21557, 10478]], [[21590, 10500], [21590, 10575]], [[21573, 10618], [21584, 10597]],
    [[21601, 10530], [21599, 10450], [21600.5, 10335], [21607, 10300], [21614, 10265]], [[21656, 10260], [21704, 10313], [21745, 10365], [21778, 10405]],
    [[21633, 10590], [21628, 10560], [21640, 10544], [21620, 10515], [21621, 10490], [21630, 10462], [21612, 10420], [21612, 10385], [21627, 10368], [21616, 10330]], [[21672, 10448], [21672, 10530]], [[21660, 10280], [21710, 10340], [21760, 10412]],
    [[21622, 10600], [21632, 10650], [21652, 10672]], [[21808, 10650], [21808, 10560]], [[21712, 10720], [21752, 10758], [21785, 10768]], [[21603, 10130], [21601, 10060]],
  ],
  palmRows: [
    [[21652, 10124], [21660, 10150], [21668, 10182]], [[21612, 10128], [21624, 10134], [21636, 10152]], [[21604.5, 10062], [21606, 10092]], [[21626, 10231], [21634, 10234]],
  ],
  palms: [
    [21606, 10146], [21608, 10158], [21606, 10170], [21625, 10180], [21629, 10186], [21624, 10228], [21652, 10226], [21655, 10196], [21650, 10187], [21623, 10157], [21630, 10165], [21622, 10232], [21612, 10236],
    [21614, 10244], [21631, 10244], [21642, 10238], [21600, 10455], [21596, 10380], [21594, 10344], [21606, 10600], [21612, 10586], [21624, 10590], [21627, 10578], [21595, 10578], [21601, 10520], [21600, 10498],
  ],
  tree: (x, y, r, k) => (!WOODS.some(p => inside(p, x, y)) || inside(STREAM, x, y) ? null : x > 21700 || y < 10200 || k < 0.45 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    const lawn = (p: P[]) => paint(ccw(p), C.LAWN), lay = (p: P[], c: number) => paint(ccw(p), c);
    // the whole ground: lawn, the sandy bank under the trees along the river and behind the hotel
    lawn(ZONES.tdeluxe);
    for (const p of [box4(21600, 21630, 10612, 10645), box4(21592, 21601, 10250, 10330), box4(21590, 21600, 10040, 10135)]) paint(p, C.EARTH, o => o === C.LAWN);
    lay([[21800, 10555], [21815, 10555], [21815, 10660], [21800, 10662]], C.PAVERS); lay([[21806, 10650], [21815, 10650], [21815, 10722], [21800, 10735], [21796, 10710], [21806, 10705]], C.PAVERS);
    // ---- the pool terraces: grey slabs round the water, under the loungers, down to the river road
    lay([[21600, 10588], [21660, 10590], [21670, 10540], [21672, 10450], [21694, 10433], [21712, 10421], [21634, 10320], [21621, 10316], [21604, 10340], [21602, 10420]], C.PAVERS);
    for (const p of [[[21603, 10455], [21612, 10447], [21615, 10432], [21603, 10428]], [[21603, 10412], [21611, 10402], [21613, 10384], [21603, 10380]], [[21603, 10372], [21614, 10370], [21619, 10354], [21603, 10348]], [[21616, 10570], [21626, 10574], [21628, 10560], [21620, 10548]]] as P[][]) lawn(p);
    way([[21601, 10452], [21610, 10446], [21618, 10434], [21626, 10428]], 3, C.PATH); way([[21601, 10395], [21612, 10392], [21619, 10388]], 2.4, C.PATH);
    // ---- the river road, from the south loop to the north end
    way([[21602, 10036], [21600, 10100], [21600, 10135], [21601, 10170], [21603, 10195], [21601, 10222], [21603, 10236], [21613, 10254]], 4.6, C.PAVERS);
    way([[21613, 10252], [21611, 10270], [21607, 10290], [21603, 10310], [21600, 10332], [21598.5, 10380], [21598, 10450], [21599, 10500], [21601, 10540], [21606, 10575], [21618, 10600], [21625, 10618], [21627, 10632], [21622, 10650]], 4.4, C.PAVERS);
    way([[21622, 10650], [21624, 10668], [21636, 10672], [21655, 10682], [21690, 10692], [21700, 10702], [21711, 10722], [21730, 10740], [21752, 10760], [21770, 10766], [21792, 10762], [21806, 10757], [21822, 10748]], 5, C.PAVERS);
    paint(arc([21634.5, 10243.5], 14, 0, 350, 24), C.PAVERS); paint(curve([[21627, 10251], [21634, 10252], [21641, 10242], [21642, 10237], [21635, 10238], [21628, 10243]], 4), C.LAWN);
    // ---- the golf-side road behind the villas, the gully beside it, the parking beside the south-east wing
    way([[21646, 10252], [21668, 10273], [21700, 10303], [21731, 10333], [21756, 10365], [21772, 10384], [21781, 10404], [21790, 10417], [21810, 10428], [21834, 10439]], 5.4, C.TARMAC);
    way([[21781, 10406], [21773, 10412], [21762, 10408], [21750, 10420], [21741, 10432]], 4, C.PAVERS); way([[21826, 10444], [21812, 10447], [21802, 10443], [21795, 10449]], 4, C.PAVERS);
    way([[21829, 10450], [21827, 10520], [21830, 10560], [21829, 10610], [21826, 10660], [21824, 10720], [21822, 10750], [21826, 10772]], 4.4, C.TARMAC);
    lay([[21819, 10452], [21826, 10452], [21826, 10522], [21819, 10522]], C.PARKING); lay([[21793, 10541], [21806, 10541], [21816, 10534], [21826, 10522], [21822, 10545], [21806, 10556], [21795, 10555]], C.PAVERS);
    way([[21662, 10090], [21665, 10099], [21670, 10107], [21676, 10113], [21682, 10122], [21684, 10135], [21686, 10152], [21693, 10173], [21701, 10200], [21710, 10220], [21717, 10234], [21730, 10248], [21741, 10262]], 3, C.PATH);
    // ---- the villas: the lane between the rows, terraces of dark boards beyond the private pools
    way([add2(BLOCKS[6], OUT, 10.5, ROW, -8), add2(BLOCKS[0], OUT, 10.5, ROW, 10)], 4, C.PAVERS);
    for (const q of PLUNGE) { paint(rect(add2(q, OUT, -0.4), OUT, 11, 8), C.PAVE); paint(rect(add2(q, OUT, 8), OUT, 5.6, 8), C.DECK); paint(rect(add2(q, OUT, 12.2, ROW, hash(Math.round(q[0]), 3301) * 3 - 1.5), OUT, 3.4, 3.6), C.BEDS); }
    paint(rect([21653, 10292], ROW, 46, 25), C.PAVE); lawn([[21620, 10283], [21628, 10262], [21645, 10256], [21652, 10264], [21640, 10277], [21631, 10290]]); lawn([[21657, 10262], [21675, 10280], [21684, 10292], [21672, 10298], [21652, 10273]]);
    for (const q of BLOCKS) paint(rect(q, ROW, 17, 17), C.KORDON);
    // ---- the spa and the little theatre: pale stone, the water behind the sails
    lay([[21678, 10430], [21700, 10430], [21712, 10421], [21745, 10428], [21772, 10430], [21778, 10446], [21778, 10500], [21778, 10510], [21700, 10508], [21678, 10520], [21670, 10520], [21670, 10452]], C.KORDON);
    paint(curve([[21744, 10432], [21760, 10433], [21770, 10435], [21778, 10446], [21789, 10447], [21792, 10440], [21784, 10432], [21776, 10425], [21770, 10433], [21758, 10430]], 4), C.POND);
    lawn([[21807, 10447], [21819, 10449], [21819, 10520], [21812, 10530], [21806, 10520], [21808, 10480]]); lawn([[21797, 10440], [21807, 10446], [21806, 10456], [21797, 10450]]);
    // ---- under the hotel and its podium, the lawn behind the south-east wing, the lobby's forecourt
    lay([[21668, 10532], [21800, 10505], [21806, 10550], [21824, 10556], [21824, 10612], [21800, 10612], [21798, 10640], [21760, 10640], [21760, 10612], [21668, 10612]], C.PLAZA);
    // ---- the north side: cool pool and its cabana terrace, the restaurant, the service lawns
    lay([[21628, 10612], [21668, 10612], [21668, 10590], [21632, 10588], [21624, 10600]], C.KORDON); lay([[21625, 10614], [21662, 10612], [21665, 10660], [21692, 10668], [21694, 10690], [21660, 10684], [21640, 10682], [21624, 10662]], C.PLAZA);
    lawn([[21668, 10640], [21730, 10640], [21730, 10662], [21702, 10672], [21692, 10668], [21668, 10662]]); lawn([[21716, 10662], [21731, 10662], [21731, 10720], [21716, 10716]]);
    way([[21694, 10668], [21706, 10668], [21716, 10672], [21722, 10682], [21722, 10718]], 2.4, C.KORDON); for (let y = 10690; y < 10708; y += 4.4) paint(rect([21723, y], [1, 0], 7, 3), C.PITCH);
    lay(box4(21624, 21637, 10688, 10712), C.DECK); way([[21640, 10713.5], [21701, 10709]], 3.4, C.PAVERS);
    // ---- the sports grounds: the pitch with its lines, the courts' clay, the yard and the drive behind the east wing
    const pitch: P[] = ccw([[21637, 10716], [21701, 10711], [21716, 10796], [21701, 10808], [21652, 10808]]);
    paint(pitch, C.PITCH);
    { const u = unit([21669, 10713.5], [21681, 10807]), n: P = [u[1], -u[0]], m: P = [21675.5, 10760], at = (a: number, b: number): P => add2(m, u, a, n, b), line = (...l: P[]) => way(l, 0.25, C.LINE); line(at(-44, -29), at(44, -29), at(44, 29), at(-44, 29), at(-44, -29)); line(at(0, -29), at(0, 29)); ring(arc(m, 9.15, 0, 345, 24), 0.25, C.LINE); for (const e of [-1, 1]) line(at(e * 44, -20), at(e * 27.5, -20), at(e * 27.5, 20), at(e * 44, 20)); }
    lay([[21700, 10801], [21781, 10795], [21779, 10834], [21704, 10842]], C.CLAY); lay([[21716, 10766], [21750, 10765], [21752, 10801], [21718, 10802]], C.CLAY); paint(rect([21744.5, 10793.5], [0.98, -0.18], 10.5, 10.5), C.COBALT);
    lay([[21778, 10794], [21802, 10800], [21812, 10826], [21816, 10862], [21782, 10860], [21782, 10830]], C.YARD); lay([[21722, 10842], [21780, 10833], [21782, 10860], [21724, 10862]], C.SOIL);
    lay([[21750, 10768], [21766, 10766], [21794, 10796], [21778, 10800], [21752, 10800]], C.PAVERS); paint(arc([21807, 10757], 6.4, 0, 340, 16), C.PAVERS); paint(arc([21807, 10757], 3.4, 0, 340, 14), C.LAWN);
    lay([[21796, 10777], [21828, 10774], [21830, 10806], [21800, 10808]], C.PAVE);
    lay([[21744, 10750], [21764, 10748], [21796, 10748], [21812, 10762], [21806, 10778], [21796, 10778], [21790, 10796], [21778, 10798], [21760, 10772]], C.PAVERS); paint(arc([21807, 10757], 3.4, 0, 340, 14), C.LAWN);
    // ---- the river front: white gravel and boards of the lounges, the bank of broken stone
    for (const p of [box4(21569, 21599, 10501, 10578), box4(21583, 21596, 10453, 10482), box4(21562, 21596, 10386, 10399), box4(21560, 21595, 10433, 10444), box4(21563, 21594, 10374, 10383), box4(21586, 21598, 10298, 10321)]) paint(p, C.KORDON, o => o === C.LAWN || o === C.EARTH);
    paint(curve([[21586, 10323], [21593, 10321], [21597, 10312], [21593, 10307], [21598, 10299], [21590, 10297], [21585, 10303], [21590, 10310], [21585, 10316]], 3), C.RIM);
    way([[21606, 10259], [21590, 10257], [21581, 10252], [21576, 10245]], 3, C.PATH); way([[21591, 10250], [21590, 10242], [21581, 10240]], 2.4, C.PATH); way([[21598, 10447], [21580, 10446], [21566, 10448]], 2.6, C.PAVERS);
    for (const [x, y, r] of [[21572, 10442, 4], [21580, 10441, 3.4], [21589, 10443, 3], [21571, 10392, 3.6], [21586, 10391, 3]]) paint(arc([x, y], r, 0, 340, 14), C.FLAGS);
    paint(WATER, C.RIVER);
    way([[21596.5, 10036], [21599, 10100], [21595, 10140], [21588, 10180], [21577, 10226], [21582, 10246], [21573, 10300], [21565, 10326], [21559, 10346], [21563, 10385]], 2.4, C.RUBBLE); way([[21571, 10396], [21561, 10446], [21565, 10470]], 2, C.RUBBLE);
    way([[21591, 10581], [21591, 10595], [21597, 10631], [21613, 10661], [21626, 10694], [21635, 10729], [21647, 10789]], 2.4, C.RUBBLE);
    // ---- the aqua park: pale paving, the stream with its stone banks, the landing of the slides
    lay([[21604, 10124], [21621, 10122], [21641, 10148], [21648, 10175], [21660, 10198], [21662, 10232], [21650, 10240], [21622, 10232], [21604, 10218], [21602, 10170]], C.PLAZA);
    paint(oval(13.6, 19).slice(1), C.PAVERS); paint(oval(10.5, 15.5).slice(1), C.PLAZA);
    lay([[21650, 10090], [21670, 10108], [21682, 10135], [21693, 10174], [21700, 10196], [21678, 10196], [21660, 10180], [21646, 10135], [21642, 10108]], C.PAVERS);
    ring(STREAM, 3, C.RUBBLE); paint(STREAM, C.POND);
    way([[21622, 10124], [21633, 10140], [21641, 10160], [21645, 10176]], 3.4, C.BEDS);
    lay([[21604, 10053], [21625, 10050], [21634, 10062], [21630, 10093], [21606, 10096]], C.MARBLE);
  },

  shapes(s) {
    const { add, box, prism, turn, rod, heightAt, on, dome, canopy, slats, table, board, boulder, palm, car, coach, person, plain, solar, plant, slide, coil, seats, footbridge, crowd, rooms, lounger, parasol, shade, fountain, flags } = s;
    const { sail, bar, crag } = parkKit(s), G = 3;
    /** A facade of tall bays: white piers between dark glass, floor slabs, black railings. */
    const facade = (p: P[], b: number, t: number, wc = CREAM, floor = 3.2) => prism(ccw(p), b, t, { wall: Wall.SCHOOL, wc, rc: PALE, floor });
    /** Narrow balconies on a south or side face: a slab and a dark rail, every other bay, floor after floor. */
    const balconies = (a: P, b: P, z: number, floors: number, rise = 3.2, every = 7.2) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [u[1], -u[0]];
      for (let t = every / 2; t < l - 1; t += every) for (let f = 0; f < floors; f++) { const q = add2(a, u, t, n, 0.55); box(...q, u, 3.3, 1.1, z + f * rise, z + f * rise + 0.22, plain(WHITE, WHITE, { airy: true })); box(...add2(q, n, 0.5), u, 3.3, 0.14, z + f * rise + 0.22, z + f * rise + 1.1, plain(0x4a5258, 0x4a5258, { airy: true })); }
    };
    /** A wing of the hotel: five floors of bays, a white cornice, the sloping white roof of the attic with its dormers, plant and panels on the flat top. */
    const wing = (x0: number, x1: number, y0: number, y1: number, h: number, seed: number, attic = true) => {
      const p = box4(x0, x1, y0, y1), t = G + h;
      facade(p, G - 1, t); prism(box4(x0 - 0.7, x1 + 0.7, y0 - 0.7, y1 + 0.7), t - 0.35, t + 0.25, plain(WHITE, WHITE, { airy: true }));
      balconies([x0, y0], [x1, y0], G + 6.6, Math.floor((h - 7) / 3.2), 3.2, 7.2);
      if (!attic) return;
      const o = box4(x0 - 0.3, x1 + 0.3, y0 - 0.3, y1 + 0.3), i = box4(x0 + 3.4, x1 - 3.4, y0 + 3.4, y1 - 3.4), tones = [0xfbf9f3, 0xf4f1ea, 0xe6d9d2, 0xe9e0da];
      o.forEach((a, k) => { const b = o[(k + 1) % 4], c = i[(k + 1) % 4], d = i[k]; sail([[a[0], a[1], t + 0.2], [b[0], b[1], t + 0.2], [c[0], c[1], t + 3.2], [d[0], d[1], t + 3.2]], tones[k], { airy: true }); });
      prism(i, t + 0.2, t + 3.2, plain(PALE, 0xe2ded4));
      const along = x1 - x0 > y1 - y0, L = along ? x1 - x0 : y1 - y0, u: P = along ? [1, 0] : [0, 1];
      if (along) for (let x = x0 + 2.4; x < x1 - 2; x += 3.6) { box(x, y0 + 1.5, [1, 0], 1.8, 1.8, t + 0.3, t + 2.3, plain(WHITE, 0xeceae2)); box(x, y0 + 0.55, [1, 0], 1.2, 0.2, t + 0.7, t + 1.9, plain(DARK)); }
      else for (let y = y0 + 3; y < y1 - 2; y += 3.6) box(x0 + 1.6, y, [1, 0], 1.6, 1.8, t + 0.7, t + 2.2, plain(WHITE, 0xeceae2));
      const m: P = [(x0 + x1) / 2, (y0 + y1) / 2], deep = (along ? y1 - y0 : x1 - x0) - 9;
      for (let a = -L / 2 + 8; a < L / 2 - 8; a += 8.4) if (hash(seed, Math.round(a), 3311) < 0.72) solar(rect(add2(m, u, a), u, 6, deep), t + 3.2, u, 1.8);
      plant(i, t + 3.2, Math.round(L / 9), seed);
    };
    /** A turret with a dome: a square shaft with windows under its cornice, a drum, the white cap; `twin`: two small domes side by side. */
    const turret = ([x, y]: P, top: number, half: number, twin = false) => {
      const t = G + top;
      prism(box4(x - half, x + half, y - half, y + half), G - 1, t, { wall: Wall.PLAIN, wc: CREAM, rc: PALE, roof: Roof.FLAT });
      prism(box4(x - half - 0.5, x + half + 0.5, y - half - 0.5, y + half + 0.5), t - 0.5, t, plain(WHITE, WHITE, { airy: true }));
      prism(box4(x - half - 0.3, x + half + 0.3, y - half - 0.3, y + half + 0.3), t - 4, t - 3.6, plain(WHITE, WHITE, { airy: true }));
      for (let e = -half + 1.1; e <= half - 1; e += 1.5) { box(x + e, y - half - 0.05, [1, 0], 0.7, 0.14, t - 2.9, t - 1.2, plain(DARK)); box(x + half + 0.05, y + e, [0, 1], 0.7, 0.14, t - 2.9, t - 1.2, plain(DARK)); }
      if (twin) for (const e of [-half / 2 - 0.1, half / 2 + 0.1]) { turn(x + e, y, [[t, half * 0.52], [t + 1.4, half * 0.52]], CREAM); dome(x + e, y, t + 1.2, half * 0.55, WHITE, Tex.PLAIN); }
      else { turn(x, y, [[t, half * 0.92], [t + 2, half * 0.92]], CREAM); for (let k = 0; k < 8; k++) { const a = k * 0.785; box(x + Math.cos(a) * half * 0.92, y + Math.sin(a) * half * 0.92, [-Math.sin(a), Math.cos(a)], 0.8, 0.12, t + 0.3, t + 1.6, plain(DARK)); } dome(x, y, t + 1.8, half * 0.98, WHITE, Tex.PLAIN); }
    };
    // ---- the four long wings (read off their roofs, 24 m to the eaves) and the north end of the east wing, lower
    wing(21670.5, 21784, 10611.5, 10634, 24, 11); wing(21766, 21796, 10641, 10706, 24, 12); wing(21700, 21784, 10505, 10532, 24, 13); wing(21781, 21804, 10453, 10516, 24, 14);
    wing(21782, 21798, 10611, 10644, 24, 15, false); wing(21781, 21803, 10511, 10534, 24, 16, false);
    wing(21764, 21792, 10706, 10735, 12, 17);
    // the rounded south end of the south-east wing, its two-storey bay with terraces
    { const bay = ccw([...arc([21793, 10461], 14.5, 215, 325, 10)]); facade(bay, G - 1, G + 7, CREAM, 3.4); prism(offset(bay, 0.5), G + 6.8, G + 7.2, plain(WHITE, 0xc9bfae, { airy: true })); for (const e of [-6, 0, 6]) facade(box4(21790.5 + e, 21795.5 + e, 10450, 10455), G + 7, G + 20 - Math.abs(e) / 2); }
    // the turrets with their domes
    turret([21731, 10631], 31, 3.6, true); turret([21795, 10621], 33, 5); turret([21773, 10637], 30, 3.8); turret([21791, 10639], 29, 3.6, true); turret([21789, 10682], 29, 3.6, true);
    turret([21714, 10521], 31, 3.6, true); turret([21754, 10522], 31, 3.6, true); turret([21801, 10527], 33, 5); turret([21781, 10509], 30, 3.2); turret([21798, 10505], 29, 3.4, true); turret([21800, 10463], 29, 3.4, true);
    // the name in big letters on the north wing's roof, read from the front: from here one sees them from behind
    { const F: Record<string, string[]> = { T: ["#####", "..#..", "..#..", "..#..", "..#.."], I: ["###", ".#.", ".#.", ".#.", "###"], A: [".###.", "#...#", "#####", "#...#", "#...#"], N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"], C: [".####", "#....", "#....", "#....", ".####"] }, c = 0.82, z = G + 24 + 3.6; let x = 21725.5;
      for (const ch of "TITANIC") { const g = F[ch]; g.forEach((row, j) => [...row].forEach((v, i) => { if (v === "#") box(x - i * c, 10634.2, [1, 0], c, 0.3, z + (4 - j) * c, z + (5 - j) * c, plain(0x27324a, 0x27324a, { neon: 0xe8f0ff })); })); x -= (g[0].length + 1) * c; }
      for (let e = 21697; e < 21726; e += 4) rod([e, 10634.3], G + 24.2, [e, 10634.3], z, 0.12, 0x4a5258); }
    // ---- the lobby: a two-storey hall under a great stepped pyramid, six pavilions with pyramid roofs round it
    { const hall = box4(21755.5, 21796, 10554, 10595); prism(hall, G - 1, G + 11.5, { wall: Wall.GLASS, wc: CREAM, rc: PALE }); prism(offset(hall, 0.9), G + 11.3, G + 12, { roof: Roof.HIP, airy: true, slope: 0.16, wc: WHITE, rc: 0xf2f1ec });
      const up = box4(21764, 21794, 10562, 10590); prism(up, G + 12, G + 16.5, { wall: Wall.PALACE, wc: CREAM, rc: PALE, floor: 4.5 }); prism(offset(up, 0.8), G + 16.5, G + 17, { roof: Roof.HIP, airy: true, slope: 0.4, wc: WHITE, rc: 0xf2f1ec });
      for (const [x0, x1, y0, y1] of [[21800.5, 21820, 10578.5, 10598], [21801.5, 21821.5, 10556.5, 10575.5], [21789, 21808, 10541, 10556], [21767, 21785, 10540, 10555], [21764, 21783, 10596, 10610], [21786, 21805, 10597, 10610]]) { const p = box4(x0, x1, y0, y1); prism(p, G - 1, G + 9.5, { wall: Wall.GLASS, wc: CREAM, rc: PALE }); prism(offset(p, 0.7), G + 9.3, G + 10, { roof: Roof.HIP, airy: true, slope: 0.5, wc: WHITE, rc: 0xeff0ec }); }
      for (const [x, y] of [[21796.5, 10577], [21796.5, 10599]]) prism(box4(x, x + 8, y - 2.4, y + 0.8), G, G + 8, plain(CREAM, 0xd8cfc2)); }
    // the porte-cochère at the back door, its roof on four piers, and the flags by the gate
    { const p = box4(21796.5, 21809.5, 10709, 10723); for (const q of p) box(...q, [1, 0], 1.3, 1.3, G, G + 5.6, plain(CREAM)); prism(offset(p, 1.1), G + 5.6, G + 6.4, { roof: Roof.HIP, airy: true, slope: 0.42, wc: WHITE, rc: 0xf2f1ec }); }
    flags([[21809, 10761], [21815, 10766]], 4);
    // ---- the podium between the wings, its roof a garden: lawns, long glass skylights, olive trees
    const P6 = G + 6;
    { const pod = box4(21668.5, 21757, 10532, 10611.5); prism(pod, G - 1, P6, { wall: Wall.GLASS, wc: CREAM, rc: 0x97958a, floor: 6 }); prism(box4(21667.8, 21669.4, 10532, 10611.5), P6 - 0.4, P6 + 0.9, plain(WHITE));
      for (const [x0, x1, y0, y1, c] of [[21693, 21730, 10569, 10580, 0x71864e], [21700, 21746, 10589, 10594, 0x7b8a58], [21694, 21716, 10601, 10610, 0x6f7c52], [21724, 21754, 10570, 10586, 0x848a62], [21696, 21748, 10534, 10548, 0x6e8450], [21728, 21750, 10599, 10608, 0x788756]]) prism(box4(x0, x1, y0, y1), P6, P6 + 0.14, plain(c)); }
    /** A skylight: white kerb, a low roof of glass with white bars. */
    const skylight = (x0: number, x1: number, y0: number, y1: number) => {
      prism(box4(x0 - 0.8, x1 + 0.8, y0 - 0.8, y1 + 0.8), P6, P6 + 0.7, plain(WHITE, 0xe9e7df));
      prism(box4(x0, x1, y0, y1), P6 + 0.7, P6 + 0.9, { roof: Roof.HIP, slope: 0.45, wc: 0x86a0ac, rc: 0x86a0ac });
      const long = x1 - x0 > y1 - y0; for (let t = long ? x0 + 2 : y0 + 2; t < (long ? x1 : y1) - 1; t += 2.4) box(long ? t : (x0 + x1) / 2, long ? (y0 + y1) / 2 : t, long ? [0, 1] : [1, 0], (long ? y1 - y0 : x1 - x0), 0.24, P6 + 1, P6 + 0.7 + (long ? y1 - y0 : x1 - x0) * 0.22, plain(0xe9eeee, 0xe9eeee, { airy: true }));
    };
    skylight(21695.5, 21701.5, 10561, 10578); skylight(21701, 21722, 10552, 10560); skylight(21700, 21722, 10580, 10588); skylight(21717, 21724, 10592, 10603); skylight(21728, 21749, 10589, 10595); skylight(21728, 21751, 10553, 10561); skylight(21695, 21702, 10594, 10603); skylight(21751, 21756, 10563, 10584);
    for (const [x, y, r] of [[21736, 10601.5, 1.7], [21738.6, 10584.6, 2.3], [21723, 10575, 2.2], [21737.6, 10568, 2], [21706, 10598, 2.1], [21705, 10575.5, 1.6], [21725, 10569, 2.3], [21707, 10546, 1.8], [21744, 10541, 1.9], [21718, 10539, 1.5], [21751, 10604, 1.4]]) add({ k: "tree", x, y, b: P6, r, h: r * 1.8, kind: "leaf", seed: Math.round(x + y) });
    for (const [x, y] of [[21737.6, 10578], [21740, 10570], [21712, 10566]]) box(x, y, [1, 0], 2.4, 2.4, P6, P6 + 1.2, plain(PALE, WHITE));
    // the terrace of red boards with sixteen young trees in tubs, over the pool bar
    { const p = box4(21670, 21690, 10553, 10584); prism(p, P6, P6 + 0.2, plain(0x8a5f52)); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 21673 + i * 4.6, y = 10556.5 + j * 7.6; box(x, y, [1, 0], 2, 2, P6 + 0.2, P6 + 0.9, plain(0x5b4438)); add({ k: "tree", x, y, b: P6 + 0.8, r: 1.6, h: 3, kind: "leaf", seed: i * 7 + j }); } }
    // white awnings north of the pool and the long one over the bar under the podium
    for (let k = 0; k < 5; k++) canopy(box4(21652.4 + k * 4.7, 21656.4 + k * 4.7, 10588, 10604), 3.6, 0xfaf8f1);
    for (let k = 0; k < 3; k++) canopy(box4(21660 + k * 4.6, 21664.2 + k * 4.6, 10557, 10581), 3.8 - k * 0.3, 0xfaf8f1);
    for (let i = 0; i < 12; i++) table([21654 + (i % 6) * 3.8, 10584.6 - Math.floor(i / 6) * 2.6 + hash(i, 3320)], 0xf8f6f0, i, 0x2f3338);
    // the narrow awning along the east bank with dark tables, hedge trees behind the cabanas
    for (let y = 10541; y > 10534; y -= 3) table([21670, y], 0x3a3d40, y, 0x2f3338);
    for (let y = 10527; y > 10450; y -= 4.7) { const q: P = [21672, y]; canopy(rect(q, [1, 0], 3, 3.6), 2.3, hash(Math.round(y), 3322) < 0.5 ? 0xe9d3bd : 0xf1e6d6, { roof: Roof.HIP, slope: 0.5 }, 0x2f3338); box(...q, [1, 0], 2, 1.6, G, G + 0.6, plain(TEAK, 0xf4f1ea)); add({ k: "tree", x: 21677.4, y: y - 1.6, b: G, r: 2, h: 3.6, kind: "leaf", seed: Math.round(y) }); }
    // the white arched footbridge of boards over the pool
    footbridge([21649, 10531.6], [21671, 10531.6], 4.2, 1.5, TEAK);

    // ---- the Olympic pool: its raised deck with the underwater bar's windows, ten lanes
    { const deck = ccw([oly(-0.6, 0.6), oly(OL + 4.4, 0.6), oly(OL + 4.4, -OW - 5), oly(-0.6, -OW - 5)]); prism(deck, G - 0.6, G + 1.5, { wall: Wall.RIBBON, wc: WHITE, rc: 0xbdbcb4, floor: 2.4 });
      prism(ccw([oly(-0.3, 0.2), oly(OL + 0.3, 0.2), oly(OL + 0.3, -OW - 0.3), oly(-0.3, -OW - 0.3)]), G + 1.5, G + 1.58, plain(WHITE));
      prism(ccw([oly(0.2, -0.3), oly(OL - 0.2, -0.3), oly(OL - 0.2, -OW + 0.3), oly(0.2, -OW + 0.3)]), G + 1.58, G + 1.62, plain(0x35a6d6, 0x35a6d6, { bright: true }));
      for (let k = 1; k < 10; k++) { const b = -(OW * k) / 10; box(...oly(OL / 2, b), OU, OL - 5, 0.3, G + 1.62, G + 1.66, plain(0x1d4f86)); for (const a of [2.5, OL - 2.5]) box(...oly(a, b), ON, 1.4, 0.3, G + 1.62, G + 1.66, plain(0x1d4f86)); }
      // white cabanas with curtains along the golf side and at the far end
      const cabana = (q: P) => { for (const e of [-1.1, 1.1]) for (const f of [-1.1, 1.1]) rod(add2(q, OU, e, ON, f), G + 1.5, add2(q, OU, e, ON, f), G + 4, 0.14, WHITE); prism(rect(q, OU, 2.7, 2.7), G + 4, G + 4.25, plain(WHITE, WHITE)); box(...q, OU, 2, 1.8, G + 1.5, G + 2.1, plain(PALE, 0xf6f3ea)); box(...add2(q, ON, 1.15), OU, 2.4, 0.14, G + 2.2, G + 4, plain(0xf1eee6, 0xf1eee6, { airy: true })); };
      for (let k = 0; k < 11; k++) if (k !== 5) cabana(oly(3 + k * 4.4, -OW - 2.8));
      for (let k = 0; k < 4; k++) cabana(oly(OL + 2.3, -3.4 - k * 5.6)); }
    /** A house of the Maldive rows: on stilts over the water, a glass front behind its terrace, a pointed white roof. `f`: which way the front looks. */
    const stilt = (q: P, along: P, f: P, k: number) => {
      const z = G + 0.9, front = add2(q, f, 4.3);
      for (const e of [-2.6, 2.6]) for (const d of [-2.4, 2.4, 5.6]) rod(add2(q, along, e, f, d), G - 0.4, add2(q, along, e, f, d), z, 0.18, 0x9fb4bc);
      prism(rect(add2(q, f, 1.5), along, 6, 9.6), z, z + 0.35, plain(WHITE, 0xeae7de));
      prism(rect(q, along, 5.6, 5.8), z + 0.35, z + 3.4, { wall: Wall.PLAIN, wc: WHITE, rc: WHITE });
      prism(rect(q, along, 6.2, 6.6), z + 3.4, z + 3.6, { roof: Roof.HIP, slope: 0.56, wc: WHITE, rc: 0xf0f1ee });
      box(...add2(q, f, 2.95), along, 3.4, 0.16, z + 0.5, z + 2.9, plain(0x567688, 0x567688, { neon: hash(k, 3330) < 0.5 ? 0xffd48a : undefined }));
      box(...add2(front, f, 1.8), along, 5.6, 0.14, z + 0.35, z + 1.3, plain(WHITE, WHITE, { airy: true }));
      for (const e of [-1.2, 1.2]) lounger(add2(front, along, e, f, 0.2), f);
      { const w = add2(front, along, 0); turn(...w, [[z + 0.3, 0.08], [z + 2.4, 0.08]], PALE); turn(...w, [[z + 2.3, 1.2], [z + 2.5, 1.15], [z + 2.95, 0.1]], WHITE); }
      rod(add2(q, along, -2, f, 6.4), G - 0.2, add2(q, along, -2, f, 6.4), z + 0.6, 0.1, 0xd9dcdb);
    };
    for (let k = 0; k < 8; k++) stilt(oly(3 + k * 6.1, 3.8), OU, ON, k);
    { const v: P = [0.784, -0.621]; for (let k = 0; k < 4; k++) stilt(add2(add2(OA, v, 3 + k * 6.3), OU, -3), v, [-OU[0], -OU[1]], 20 + k); }

    // ---- the villas by the pool: seven blocks of three storeys, white hip roofs, pergolas on the top terraces, black railings
    for (const [k, c] of BLOCKS.entries()) {
      const at = (a: number, b: number): P => add2(c, ROW, a, OUT, b), r = (a: number, b: number, l: number, w: number) => ccw(rect(at(a, b), ROW, l, w));
      facade(r(0, -2.2, 12.6, 9.2), G - 0.5, G + 10.2, WHITE, 3.3); prism(ccw(rect(at(0, -2.2), ROW, 13.6, 10.2)), G + 10.1, G + 10.5, { roof: Roof.HIP, airy: true, slope: 0.42, wc: WHITE, rc: 0xf1efe9 });
      for (const e of [-4, 4]) { facade(r(e, 4.2, 4.6, 4.2), G - 0.5, G + 6.8, WHITE, 3.3); prism(r(e, 4.2, 5.2, 4.8), G + 6.7, G + 7, plain(WHITE, 0xe7e1d5, { airy: true }));
        for (const a of [-2.2, 2.2]) for (const b of [2.4, 6.2]) rod(at(e + a, b), G + 7, at(e + a, b), G + 9.7, 0.1, WHITE); for (let b = 2.4; b < 6.4; b += 0.95) box(...at(e, b), ROW, 5, 0.22, G + 9.7, G + 9.95, plain(WHITE, WHITE, { airy: true }));
        for (const f of [3.3, 6.6]) box(...at(e, 6.45), ROW, 4.4, 0.14, G + f, G + f + 1, plain(0x353b42, 0x353b42, { airy: true })); }
      box(...at(0, 2.6), ROW, 3.4, 1, G, G + 6.6, plain(0x5f7182, 0xd9d4c8));
      prism(r(0, -2.2, 4, 4), G + 10.4, G + 11.3, { roof: Roof.HIP, airy: true, slope: 0.6, wc: WHITE, rc: 0xf6f4ee });
      for (let e = -4; e <= 4; e += 4) { lounger(at(e, 8.6), OUT); if (hash(k, e, 3341) < 0.6) parasol(at(e + 1.6, 8.8), WHITE, 1.3); }
      if (k < 6) add({ k: "tree", x: at(-7.6, 6)[0], y: at(-7.6, 6)[1], b: G, r: 1.7, h: 3, kind: "leaf", seed: 3300 + k });
      rooms([at(-6.3, -6.8), at(6.3, -6.8)], G + 0.4, 3, 3.3);
    }
    // ---- the outer row: two-storey houses, each with its pool between white walls, a deck with loungers and a canopy beyond
    for (const [k, q] of PLUNGE.entries()) {
      const c = add2(q, OUT, -11), at = (a: number, b: number): P => add2(c, ROW, a, OUT, b), r = (a: number, b: number, l: number, w: number) => ccw(rect(at(a, b), ROW, l, w));
      facade(r(0, -1.4, 7.7, 9), G - 0.5, G + 6.6, WHITE, 3.3); prism(r(0, -1.4, 8.3, 9.8), G + 6.5, G + 6.9, { roof: Roof.HIP, airy: true, slope: 0.2, wc: WHITE, rc: 0xf0ede6 });
      facade(r(-1.7, 4.3, 3.8, 3), G - 0.5, G + 6.6, WHITE, 3.3); prism(r(-1.7, 4.3, 4.4, 3.6), G + 6.5, G + 6.9, plain(WHITE, 0xece9e1, { airy: true }));
      box(...at(2, 3.55), ROW, 3, 0.16, G + 0.3, G + 2.7, plain(0x4f6b7a, 0x4f6b7a, { neon: hash(k, 3350) < 0.5 ? 0xffd48a : undefined })); box(...at(2, 4), ROW, 3.6, 0.14, G + 3.3, G + 4.3, plain(0x353b42, 0x353b42, { airy: true })); box(...at(2, 3.6), ROW, 3.6, 1, G + 3.05, G + 3.3, plain(WHITE, WHITE, { airy: true }));
      box(...at(-1.2, -2.4), ROW, 2.6, 3.4, G + 6.9, G + 7.6, plain(PALE, 0xc9c2b4));
      for (const e of [-1.6, 1.4]) lounger(add2(q, OUT, 6.6, ROW, e), OUT);
      if (hash(k, 3351) < 0.6) canopy(rect(add2(q, OUT, 8.6, ROW, 1.8), OUT, 2.6, 2.6), 2.4, WHITE, { roof: Roof.HIP, slope: 0.3 }); else if (hash(k, 3352) < 0.5) parasol(add2(q, OUT, 8.4, ROW, -1.8), 0x6f756a, 1.6);
      rooms([at(-3.8, -5.9), at(3.8, -5.9)], G + 0.4, 2, 3.3);
    }
    // the house at the south end with the long pool along it
    { const c: P = [21648.5, 10291.5], at = (a: number, b: number): P => add2(c, ROW, a, OUT, b), r = (a: number, b: number, l: number, w: number) => ccw(rect(at(a, b), ROW, l, w));
      for (const [a, b, l, w] of [[-10.5, -2.8, 14, 8], [-10.5, 4.2, 14, 7], [8.5, -2.8, 17, 8], [8.5, 3.4, 17, 5.6]] as const) { facade(r(a, b, l, w), G - 0.5, G + 7.4, WHITE, 3.3); prism(r(a, b, l + 0.6, w + 0.6), G + 7.3, G + 7.7, { roof: Roof.HIP, airy: true, slope: 0.3, wc: WHITE, rc: 0xf1efe9 }); }
      facade(r(-1.8, -1, 4.6, 11), G - 0.5, G + 4, WHITE, 3.3);
      for (let a = -16; a < 18; a += 4.2) { box(...at(a, 6.55), ROW, 3, 0.14, G + 3.3, G + 4.3, plain(0x353b42, 0x353b42, { airy: true })); }
      for (let a = -13; a < 20; a += 3.4) lounger(add2([21662, 10287], ROW, a - 4, OUT, 3), [-OUT[0], -OUT[1]]);
      rooms([at(-17.5, -6.9), at(17, -6.9)], G + 0.4, 2, 3.6); }
    // ---- the grove between the villas and the river road, the trees in the villas' lane
    for (let i = 0; i < 42; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 42), x = 21622 + Math.cos(a) * d * 13 + Math.sin(a) * d * 4, y = 10297 + Math.sin(a) * d * 17; if (on([x, y])) add({ k: "tree", x, y, b: G, r: 1.6 + hash(i, 3361), h: 3.4 + hash(i, 3362) * 1.4, kind: hash(i, 3363) < 0.7 ? "leaf" : "pine", seed: 3360 + i }); }

    // ---- the spa between the south wing and the villas: low houses with domes on red and green roofs round a lagoon
    const spa = (p: P[], h: number, rc: number) => { prism(ccw(p), G - 0.5, G + h, { wall: Wall.PALACE, wc: CREAM, rc, floor: h }); walk([...p, p[0]], 1.6, 0.8, (x, y, dx, dy) => box(x, y, [dx, dy], 1.66, 0.5, G + h, G + h + 0.6, plain(WHITE, WHITE))); };
    const cap = ([x, y]: P, h: number, r: number) => { turn(x, y, [[G + h, r * 1.1], [G + h + 0.8, r * 1.1]], CREAM); dome(x, y, G + h + 0.6, r, WHITE, Tex.PLAIN); };
    spa(box4(21686, 21705, 10468.5, 10487), 7, 0x84504f); cap([21695.5, 10477], 7, 3.6); for (const [x, y] of [[21689, 10482], [21689, 10478], [21689, 10474], [21702, 10482], [21702, 10478], [21702, 10474]]) cap([x, y], 7, 1.05);
    spa(box4(21690, 21703.5, 10453.5, 10468), 7, 0x6f4a4c); cap([21696.5, 10460.5], 7, 3.1); for (const [x, y] of [[21692, 10465], [21701, 10465], [21692, 10456], [21701, 10456]]) cap([x, y], 7, 1.2);
    spa(box4(21679, 21705, 10488, 10504), 5, 0xd9d0c2); for (const [x0, x1] of [[21680, 21686], [21697, 21704]]) prism(box4(x0, x1, 10490, 10502), G + 5, G + 5.15, plain(0x44705a));
    prism(box4(21688, 21695, 10492, 10500), G + 5, G + 6.4, { roof: Roof.HIP, slope: 0.4, wc: WHITE, rc: 0xf4f1ea });
    spa(box4(21707, 21748, 10475, 10504), 6, 0x45705a); prism(ccw([[21708, 10476], [21734, 10476], [21722, 10481], [21713, 10490], [21708, 10501]]), G + 6, G + 6.1, plain(0x7d5258)); for (const x of [21720, 21728, 21736.5]) box(x, 10488, [1, 0], 3, 6.4, G + 6, G + 6.8, plain(WHITE, 0xaebfc4));
    cap([21719.6, 10474], 6.4, 3); cap([21736.6, 10474], 6.4, 3);
    spa(box4(21749.5, 21770, 10476, 10497), 7, 0x3f6c58); cap([21759.8, 10486], 7, 4.8); for (const y of [10482, 10486, 10490]) { cap([21752, y], 7, 1.15); cap([21767.5, y], 7, 1.15); }
    spa(box4(21749.5, 21773, 10442, 10474), 6, 0x45705a); spa(box4(21751.5, 21769, 10457, 10473), 8, 0x80525a); cap([21760.5, 10465.5], 8, 4.2); for (const [x, y] of [[21754, 10470], [21767, 10470], [21754, 10460], [21767, 10460]]) cap([x, y], 8, 1.35);
    spa(box4(21683.5, 21691, 10429, 10467), 4, 0x84504f); spa(box4(21743, 21748.5, 10445, 10474), 4, 0x55605a);
    for (const x of [21690.5, 21697]) prism(box4(x, x + 6.4, 10442, 10454), G, G + 3.4, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.4, wc: WHITE, rc: 0xf4f1ea });
    for (const x of [21741.5, 21748.6, 21755.7, 21762.8]) prism(box4(x, x + 5.6, 10433.5, 10443), G, G + 3.4, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: 0xf6f3ec });
    spa(box4(21680, 21698, 10506, 10524), 5, 0x8c7268);
    // the lagoon's islands with their palms, the loungers under white along its far bank
    for (const p of [curve([[21727, 10452], [21733, 10456], [21738, 10450], [21733, 10446], [21728, 10447]], 4), curve([[21716, 10449], [21720, 10455], [21724, 10452], [21722, 10447]], 4)]) prism(p, G, G + 0.5, plain(0xc9ab8c, 0x7f9a4c));
    for (const [x, y] of [[21731, 10452], [21735, 10449], [21720, 10451], [21714, 10461]] as P[]) palm([x, y], 4.6);
    for (let x = 21708; x < 21742; x += 2.3) lounger([x, 10468.4], [0, -1]); for (let y = 10447; y < 10464; y += 2.4) lounger([21700, y], [1, 0]);
    boulder(21735, 10446, 2.2, 3371, [0xb9a68c, 0x9d8f7c]); boulder(21737.5, 10443, 1.6, 3372, [0xb9a68c, 0x9d8f7c]);

    // ---- the little theatre behind the sails: rows of stone seats, five sails of cream cloth, the white wall along the water
    seats([21794, 10417], 9, 23, 145, 222, 8, 0xbdb3a2, 0.34);
    for (const [c, r, a, h] of [[[21794.5, 10434], 6, 0.6, 6], [[21789, 10427], 6.4, 1, 5.4], [[21794, 10420], 7.4, 0.35, 6.4], [[21785, 10408], 5.6, 1.05, 5], [[21767, 10424], 6, 0.25, 5.4]] as [P, number, number, number][]) {
      const q = [0, 1, 2, 3].map((k): P3 => [c[0] + Math.cos(a + k * 1.5708) * r, c[1] + Math.sin(a + k * 1.5708) * r, G + h + (k % 2 ? -1.4 : 0.6)]), m: P3 = [c[0], c[1], G + h - 1];
      for (let k = 0; k < 4; k++) sail([q[k], q[(k + 1) % 4], m], k % 2 ? 0xf3e6d2 : 0xfbf4e6);
      for (const v of q) rod([v[0], v[1]], G, [v[0], v[1]], v[2] + 0.3, 0.14, 0x8d8a84);
    }
    { const l: P[] = curve([[21745, 10428], [21760, 10429], [21770, 10434], [21777, 10444], [21778, 10446], [21768, 10436], [21760, 10432], [21746, 10430]], 3); walk([[21746, 10429], [21760, 10430], [21770, 10435], [21778, 10447]], 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.06, 0.6, G, G + 1.1, plain(WHITE))); crowd(l, 4, 3380); }

    // ---- north of the hotel: the cool pool, its terrace of white four-posters, the pointed tent, the restaurant with its roof of white squares
    const fourposter = (q: P, u: P, colour = WHITE) => { const v: P = [-u[1], u[0]]; for (const e of [-1.2, 1.2]) for (const f of [-1.2, 1.2]) rod(add2(q, u, e, v, f), heightAt(...q), add2(q, u, e, v, f), heightAt(...q) + 2.5, 0.13, colour); prism(rect(q, u, 2.9, 2.9), heightAt(...q) + 2.5, heightAt(...q) + 2.7, plain(colour, colour)); box(...q, u, 2, 1.8, heightAt(...q), heightAt(...q) + 0.55, plain(PALE, 0xe9e2d4)); };
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q = add2([21638.5, 10655.5], [0.93, 0.37], i * 4.3, [-0.37, 0.93], j * 4.4); if (q[0] < 21662 && !(i < 1 && j < 2)) fourposter(q, [0.93, 0.37]); }
    { const q: P = [21633.5, 10654]; turn(...q, [[G + 2.6, 5], [G + 4.2, 2.6], [G + 7.6, 0.15]], 0xfaf7f0); for (let k = 0; k < 8; k++) { const w: P = [q[0] + Math.cos(k * 0.785) * 4.4, q[1] + Math.sin(k * 0.785) * 4.4]; rod(w, G, w, G + 2.8, 0.1, PALE); } turn(...q, [[G, 2.2], [G + 1, 2.2]], 0xb99a74); }
    { const p: P[] = ccw([[21641, 10617], [21655, 10613.5], [21662.5, 10645], [21649, 10649]]); prism(p, G - 0.4, G + 0.3, plain(0xc9bfae)); for (const [x, y] of [...p, [21648, 10615.5], [21659, 10629], [21655.5, 10647], [21645, 10633]]) rod([x, y], G, [x, y], G + 3.8, 0.16, 0x6e5a48);
      prism(p, G + 3.6, G + 3.9, plain(0x7a6a58, 0xcfc8ba)); const u = unit([21641, 10617], [21649, 10649]), v: P = [u[1], -u[0]]; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) prism(ccw(rect(add2([21641, 10617], u, 2.5 + i * 4.6, v, 2.5 + j * 4.7), u, 4.1, 4.2)), G + 3.9, G + 4.05, plain(0xf4f1ea, 0xf6f4ee));
      for (let k = 0; k < 14; k++) table([21642.5 + (k % 2) * 3 + k * 0.55, 10618 + k * 2.1], 0xf4f1ea, k); }
    for (const [x, y] of [[21626, 10636], [21627.5, 10641], [21629, 10646]] as P[]) fourposter([x, y], [0.95, 0.31]);
    prism(down(3.5, box4(21693.5, 21702, 10677, 10691)), G, G + 3.5, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: WHITE, rc: 0xf6f4ee });
    { const p = down(6, box4(21708.5, 21718, 10684, 10714)); prism(p, G - 0.5, G + 6, { wall: Wall.PALACE, wc: CREAM, rc: 0xf2f0ea, floor: 6 }); prism(offset(p, 0.4), G + 6, G + 6.3, plain(WHITE, 0xf6f4ee)); }
    // the big flat-roofed hall and the service house beside the east wing
    { const p = ccw([[21731, 10709], [21753, 10710.5], [21756.5, 10664], [21750, 10664], [21749, 10655], [21734, 10655]]); prism(p, G - 1, G + 10, { wall: Wall.SCHOOL, wc: CREAM, rc: 0xf6f5f0, floor: 5 }); prism(box4(21750, 21766, 10713, 10727), G - 1, G + 6, { wall: Wall.PLAIN, wc: CREAM, rc: 0xb5ad9e }); slats(ccw([[21751, 10728], [21763, 10728], [21763, 10737], [21751, 10737]]), 3.2, WHITE, 1.2); }
    // the little beach court's roof, its benches; trees on the service lawn
    canopy(box4(21627, 21635, 10693, 10709), 3, 0x5a4a44); for (let y = 10695; y < 10708; y += 3) box(21631, y, [1, 0], 5, 0.6, G, G + 0.5, plain(TEAK));
    for (const [x, y, r] of [[21659, 10691, 3.4], [21665, 10690, 2.8], [21673, 10694, 2.6], [21679, 10695, 2.4], [21636.5, 10682, 3], [21642, 10679, 2.4], [21701, 10655, 1.4], [21714, 10657, 1.3], [21726, 10651, 1.5], [21629, 10672, 3], [21634, 10690, 2.2]]) add({ k: "tree", x, y, b: G, r, h: r * 1.7, kind: "leaf", seed: Math.round(x * 3 + y) });
    box(21660, 10696.5, [0.9, 0.3], 8, 5, G, G + 3, { roof: Roof.HIP, slope: 0.4, wc: 0x8d8478, rc: 0x6d625a });
    // floodlights round the pitch and the courts, the goals
    for (const [x, y] of [[21641, 10713], [21692, 10708.5], [21648, 10762], [21712, 10757], [21653, 10810], [21707, 10803], [21739, 10800], [21757, 10799], [21722, 10837], [21757, 10833]]) { rod([x, y], G, [x, y], G + 16, 0.22, 0xc9ced0); box(x, y, [1, 0], 2.2, 0.7, G + 16, G + 16.9, plain(0xe9ebea, 0xd9dcdb, { neon: 0xfff6d8 })); }
    for (const [a, b] of [[[21667, 10716.5], [21674.3, 10716]], [[21678.5, 10803.5], [21685.8, 10803]]] as P[][]) { for (const q of [a, b]) rod(q, G, q, G + 2.4, 0.12, 0xffffff); rod(a, G + 2.4, b, G + 2.4, 0.12, 0xffffff); }
    for (const [x, y] of [[21731, 10785], [21732.4, 10782], [21731.6, 10778.6], [21733, 10775.6]] as P[]) parasol([x, y], 0xfaf8f2, 1.5);
    // ---- behind the courts: the yard of pallets and broken stone, the green shed, the drive with its cars
    for (let k = 0; k < 170; k++) { const x = 21724 + hash(k, 3381) * 56, y = 10840 + hash(k, 3382) * 18 - (x - 21724) * 0.12; if (on([x, y])) box(x, y, [Math.cos(k), Math.sin(k)], 1 + hash(k, 3383) * 2.4, 0.8 + hash(k, 3384), G, G + 0.3 + hash(k, 3385) * 1.2, plain(pick(x < 21744 ? [0xe9e5dc, 0xd9d4ca, 0xc9c2b4] : [0x8a7a66, 0xa8906f, 0x6e6660, 0xb9b4aa], hash(k, 3386)))); }
    prism(box4(21763, 21784, 10852, 10860), G, G + 4, { roof: Roof.HIP, slope: 0.25, wc: 0xd9d6cc, rc: 0x6f9a78 });
    { const p = down(5, box4(21804, 21821, 10787, 10806)); prism(p, G - 0.5, G + 5, { wall: Wall.PALACE, wc: CREAM, rc: 0xf4f2ec, floor: 5 }); prism(offset(p, -0.6), G + 5, G + 5.3, plain(WHITE, 0xf6f4ee)); box(21819, 10796, [1, 0], 3, 14, G + 4, G + 6, plain(CREAM, 0xc9c2b4)); }
    { const a: P = [21769, 10786], b: P = [21797, 10813], u = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, 38, 1, G, G + 3, plain(WHITE)); for (let t = 3; t < 36; t += 4.4) canopy(rect(add2(a, u, t, [u[1], -u[0]], 2), u, 3.6, 2.2), 2.4, 0xf4f2ec); }
    for (const [x, y, r] of [[21779, 10779, 3.4], [21784, 10783, 3], [21789, 10780, 2.6], [21776, 10772, 2.4], [21807, 10757, 2], [21763, 10750, 2.2], [21796, 10746, 2.8], [21791, 10788, 2.2], [21799, 10796, 2.6]]) add({ k: "tree", x, y, b: G, r, h: r * 1.7, kind: "leaf", seed: Math.round(x + y) });
    prism(box4(21780, 21792, 10754, 10770), G, G + 4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xd9d4ca, rc: 0xc9c2b4 }); plant(box4(21780, 21792, 10754, 10770), G + 4, 6, 3390);
    for (const [x, y, a] of [[21753, 10791, 0.2], [21750, 10774, 0.1], [21753, 10767, 0.1], [21755, 10759, 0.15], [21733, 10748, 2.3], [21728, 10744.5, 2.3], [21716, 10737, 0.8], [21762, 10793, 1.7]]) car(x, y, [Math.cos(a), Math.sin(a)], Math.round(x + y));
    coach(21745, 10754.5, unit([21736, 10748], [21752, 10760]), 11, 0xf4f5f3); coach(21706, 10737, [0.42, 0.91], 7, 0xf4f5f3);
    for (let k = 0; k < 15; k++) { const y = 10455 + k * 4.4; if (k % 5 !== 3 && k % 7 !== 2) car(21822.5, y, [1, 0], 3400 + k); }
    for (let y = 10560; y < 10652; y += 6.5) if (hash(Math.round(y), 3401) < 0.3) car(21802.5 + hash(Math.round(y), 3402) * 2, y, [0, 1], Math.round(y));
    prism(box4(21829, 21839, 10482, 10493), heightAt(21834, 10487) - 0.5, heightAt(21834, 10487) + 3.2, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.35, wc: CREAM, rc: 0xf4f2ec });
    for (let y = 10458; y < 10525; y += 5.2) add({ k: "tree", x: 21808.5, y, b: G, r: 1.2, h: 2.2, kind: "bush", seed: Math.round(y) });

    // ---- the river front, from the north jetty to the south one: everything that reaches over the water stands on posts
    const stilts = (p: P[], z: number, rc: number, wc = 0x8a6a4c) => { prism(ccw(p), z - 0.45, z, plain(wc, rc)); walk([...p, p[0]], 3.6, 1, (x, y) => turn(x, y, [[-0.4, 0.22], [z - 0.3, 0.22]], 0x6e543c)); };
    /** What stands on a deck over the water, where the ground below is the river: a table with its chairs, a lounger, a roof on posts. */
    const dine = ([x, y]: P, k: number, z = G, cloth = 0xf4f1ea, chairs = 0x7a4a34) => { const u: P = [Math.cos(k), Math.sin(k)]; box(x, y, u, 1.5, 0.95, z, z + 0.78, plain(0x6d5a48, cloth)); for (const e of [-1, 1]) box(x - u[1] * e * 0.95, y + u[0] * e * 0.95, u, 1.3, 0.5, z, z + 0.62, plain(chairs)); };
    const sunbed = (q: P, u: P, z: number, c: number) => { box(...q, u, 1.9, 0.7, z, z + 0.4, plain(0xcfc8ba, c)); box(...add2(q, u, 0.75), u, 0.5, 0.7, z + 0.3, z + 0.75, plain(0xcfc8ba, c)); };
    const awning = (p: P[], z: number, h: number, rc: number, post: number, o: Parameters<typeof prism>[3] = {}) => { for (const q of p) rod(q, z, q, z + h, 0.11, post); prism(p, z + h, z + h + 0.35, { roof: Roof.PLAIN, wc: rc, rc, airy: true, ...o }); };
    const railed = (l: P[], z: number, c = WHITE) => walk(l, 1.6, 0.8, (x, y, dx, dy) => { rod([x, y], z, [x, y], z + 1, 0.07, c); box(x, y, [dx, dy], 1.66, 0.1, z + 0.9, z + 1.05, plain(c, c, { airy: true })); });
    /** A house on the river: glass under white hip roofs, one over each of its parts, a lit veranda. */
    const house = (p: [number, number, number, number][], h: number, z = G, rc = 0xf3f1ea) => { for (const [x0, x1, y0, y1] of p) { const q = down(h, box4(x0, x1, y0, y1)); prism(q, z, z + h - 1, { wall: Wall.GLASS, wc: WHITE, rc: PALE }); prism(offset(q, 0.6), z + h - 1, z + h - 0.7, { roof: Roof.HIP, airy: true, slope: 0.3, wc: WHITE, rc }); } };
    // the dining jetty: white boards with tables and a ring of seats, the brown roofed part towards the bank, the boats beside it
    { const p: P[] = [[21571.7, 10620], [21577, 10623], [21588, 10618], [21583, 10592.6], [21566, 10597.7]]; stilts(p, 2.2, 0xede8dc, WHITE); railed([p[3], p[4], p[0], p[1], p[2]], 2.2);
      stilts([[21588, 10618], [21594, 10616], [21600, 10608], [21596, 10600.5], [21584, 10603]], 2.25, 0x77655a); box(21603, 10606, [1, -0.2], 8, 2.6, 2.4, 2.8, plain(TEAK));
      for (const [x, y] of [[21573, 10615], [21578, 10612], [21570, 10606], [21575, 10603], [21580, 10599], [21572, 10600], [21579, 10618]] as P[]) { turn(x, y, [[2.2, 0.08], [3, 0.08], [3.05, 0.7]], 0x8a6a4c); for (let k = 0; k < 4; k++) box(x + Math.cos(k * 1.57) * 1.3, y + Math.sin(k * 1.57) * 1.3, [1, 0], 0.7, 0.7, 2.2, 2.9, plain(0x6d5a48, WHITE)); }
      for (let k = 0; k < 14; k++) { const a = k * 0.45; box(21577 + Math.cos(a) * 4.6, 10609 + Math.sin(a) * 4.6, [-Math.sin(a), Math.cos(a)], 1.6, 0.8, 2.2, 2.85, plain(PALE, 0xf4f1ea)); }
      for (let y = 10601; y < 10618; y += 2.8) rod([21587.6, y], 2.2, [21587.6, y], 4.6, 0.11, 0x6e543c); canopy(box4(21588.5, 21594, 10605, 10613), 2.4, 0x8a7568); }
    /** A boat lying along `u`: hull, deck, cabin. */
    const boat = (q: P, u: P, l: number, w: number, hull = WHITE, cabin = true) => { const v: P = [-u[1], u[0]]; prism(ccw([add2(q, u, -l / 2, v, -w / 2), add2(q, u, l * 0.22, v, -w / 2), add2(q, u, l / 2), add2(q, u, l * 0.22, v, w / 2), add2(q, u, -l / 2, v, w / 2)]), 0.3, 1.5, plain(hull, 0xd9cdb8)); if (cabin) { box(...add2(q, u, -l * 0.08), u, l * 0.42, w * 0.68, 1.5, 2.6, plain(0x4b6577, WHITE)); box(...add2(q, u, -l * 0.14), u, l * 0.24, w * 0.6, 2.6, 2.9, plain(WHITE)); } };
    boat([21584.5, 10595.5], [0.25, 0.97], 7, 2.2); boat([21585.6, 10620.5], [0.95, -0.3], 4.6, 1.6, 0xe9ebea, false);
    // the lounge on the water: round sofas over the edge, the DJ's ring, wooden arches, the flowers that light up at night
    { const edge: P[] = [[21589, 10578], [21580, 10564], [21578, 10556], [21575.5, 10544], [21573.5, 10536], [21572, 10526], [21569.5, 10515], [21567.9, 10507], [21568, 10499], [21590, 10499], [21598, 10520], [21598, 10560]];
      stilts(edge, G, 0xede6d8, 0x9a8a72);
      /** A round sofa sunk in a ring, a table in its middle. */
      const pod = (q: P, r: number) => { turn(...q, [[G - 0.5, r], [G + 0.12, r]], 0x8a7a66); turn(...q, [[G + 0.12, r * 0.86], [G + 0.18, r * 0.86]], 0xf2ecde); for (let k = 0; k < 10; k++) { if (k === 3) continue; const a = k * 0.628; box(q[0] + Math.cos(a) * r * 0.72, q[1] + Math.sin(a) * r * 0.72, [-Math.sin(a), Math.cos(a)], r * 0.52, 0.55, G + 0.15, G + 0.75, plain(PALE, 0xfaf7ef, { neon: hash(Math.round(q[0] * 3), 3410) < 0.4 && k % 2 ? 0xffb860 : undefined })); } turn(...q, [[G + 0.18, 0.12], [G + 0.6, 0.12], [G + 0.64, 0.6]], 0x8a6a4c); };
      for (const q of [[21578, 10555], [21576.4, 10549], [21575.2, 10543], [21573.8, 10537], [21572, 10525.5], [21570.4, 10519.5], [21569, 10513.5], [21567.9, 10507]] as P[]) pod(q, 2.5);
      for (const q of [[21582, 10556], [21581.5, 10547], [21585.5, 10540], [21579, 10521], [21586, 10507], [21578.5, 10508], [21591, 10562], [21588, 10554], [21575, 10501]] as P[]) pod(q, 2);
      { const q: P = [21569.4, 10531.5]; turn(...q, [[-0.4, 1], [G, 1]], 0x6e543c); turn(...q, [[G, 3.8], [G + 0.4, 3.8]], 0x77655a); railed(arc(q, 3.7, 60, 300, 12), G + 0.4, 0xa8825c); box(q[0] - 0.6, q[1], [0, 1], 2.4, 1.1, G + 0.4, G + 1.5, plain(DARK, WHITE, { neon: 0x7a5cff })); box(q[0] + 5.6, q[1] - 0.4, [1, 0], 4.6, 3.6, G, G + 1, plain(0x3b3430, 0x4a4040)); }
      for (const [i, [x, y]] of ([[21590, 10509], [21595, 10514], [21587.5, 10517], [21593, 10522], [21586, 10525], [21591.5, 10530], [21595.5, 10537], [21586.5, 10534], [21592, 10542], [21584.5, 10512]] as P[]).entries()) {
        const h = G + 4 + (i % 3) * 0.6; turn(x, y, [[G, 1.9], [G + 0.3, 1.9]], 0x8d7d70, Tex.PLAIN); turn(x, y, [[G + 0.3, 2.3], [G + 0.34, 2.3]], 0xfff0c8); rod([x, y], G, [x, y], h, 0.14, 0x5a4636);
        for (let k = 0; k < 6; k++) { const a = k * 1.047 + i; bar([x, y, h], [x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, h + 0.5], 0.42, i % 2 ? 0xd9a7a0 : 0xc9908e, 0xe04fd0, 0.16); }
        turn(x, y, [[h - 0.1, 0.45], [h + 0.4, 0.3]], 0xb04a8a);
        for (const e of [-1.2, 1.2]) box(x + e, y + 1, [1, 0], 0.8, 0.8, G + 0.3, G + 1, plain(PALE, 0xf4f1ea));
      }
      const arch = (a: P, b: P) => { const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const q of [a, b]) rod(q, G, q, G + 3, 0.2, 0x7a5a3c); bar([a[0], a[1], G + 3], [m[0], m[1], G + 3.9], 0.17, 0x8a6a48); bar([m[0], m[1], G + 3.9], [b[0], b[1], G + 3], 0.17, 0x8a6a48); rod(m, G, m, G + 3.9, 0.12, 0x7a5a3c); };
      for (const [a, b] of [[[21590, 10574], [21596, 10566]], [[21584, 10568], [21590, 10574]], [[21590, 10560], [21584, 10568]], [[21598, 10499], [21593, 10503]], [[21593, 10503], [21586, 10501]], [[21598, 10508], [21598, 10499]], [[21586, 10501], [21590, 10495]]] as P[][]) arch(a, b);
      for (const q of [[21585, 10548], [21594, 10550], [21596, 10528], [21581, 10533], [21589, 10545]] as P[]) { palm(q, 4.2); table([q[0] + 1.8, q[1] - 1.4], 0xf4f1ea, q[0]); }
      crowd(ccw([[21572, 10500], [21596, 10500], [21596, 10560], [21578, 10560]]), 30, 3420); }
    /** A half-round roof of thatch over a curved bar. */
    const thatch = (q: P, r: number, from: number, to: number) => { const a = arc(q, r, from, to, 10), b = arc(q, r * 0.45, from, to, 10); for (let k = 0; k < 10; k++) prism(ccw([b[k], a[k], a[k + 1], b[k + 1]]), G + 2.8, G + 3.3, plain(THATCH, k % 2 ? 0x8a7265 : 0x93796a)); for (const w of a.filter((_, k) => k % 2 === 0)) rod(w, G, w, G + 2.9, 0.12, 0x6e543c); };
    thatch([21602, 10545], 8, 60, 200); thatch([21598, 10498], 9, 70, 190);
    for (const [x, y, r] of [[21584.5, 10571, 4.6], [21568, 10494, 4]] as [number, number, number][]) { turn(x, y, [[-0.4, 0.3], [G, 0.3]], 0x6e543c); turn(x, y, [[G - 0.2, r], [G, r]], 0x9a8a72); turn(x, y, [[G + 2.8, r + 0.4], [G + 3.1, r], [G + 4.3, 0.2]], 0x93796a); for (let k = 0; k < 8; k++) rod([x + Math.cos(k * 0.785) * r * 0.8, y + Math.sin(k * 0.785) * r * 0.8], G, [x + Math.cos(k * 0.785) * r * 0.8, y + Math.sin(k * 0.785) * r * 0.8], G + 3, 0.12, 0x6e543c); }
    { const x = 21567, y = 10484; turn(x, y, [[-0.4, 0.3], [G + 2.6, 0.2]], 0x6e543c); turn(x, y, [[G - 0.2, 3], [G, 3]], 0x9a8a72); add({ k: "lathe", x, y, prof: [[G + 2.6, 3.2], [G + 2.8, 3.1], [G + 3.8, 0.1]], tex: Tex.PLAIN, c: 0xf4f1ea, seed: 1, gores: [0xf6f3ea, 0xb9a188] }); }
    // the brown pavilion with its pergola behind the lounge
    { const p = down(4.5, box4(21590, 21610, 10561, 10575)); prism(p, G, G + 3.4, { wall: Wall.GLASS, wc: 0x9a7452, rc: 0x6e5a52 }); prism(offset(p, 0.7), G + 3.4, G + 3.7, { roof: Roof.HIP, airy: true, slope: 0.22, wc: 0x7a6258, rc: 0x75625a }); slats(ccw(down(3.5, box4(21586, 21600, 10574, 10580))), 3.2, 0x8a6a48, 1.1); }
    // the big white restaurant (Riva) on its piles, the dark roof over its terrace on the water, the house beside it
    stilts([[21556, 10450.5], [21567, 10450.5], [21567, 10478], [21558, 10478]], G, 0xc9bfae); railed([[21556, 10478], [21554.5, 10450.5], [21567, 10450.5]], G);
    prism(down(4, [[21555, 10452], [21566, 10451], [21569, 10481], [21560, 10481]]), G + 3, G + 3.4, { roof: Roof.METAL, wc: 0x8d8884, rc: 0x7d7874 });
    for (let y = 10449; y < 10480; y += 3.4) { rod([21556, y], G, [21556, y], G + 3.1, 0.12, WHITE); dine([21559.5, y], y); }
    house([[21564, 21578, 10455, 10481], [21571, 21586, 10468, 10481], [21569, 21586, 10460, 10469], [21569, 21585, 10453, 10461]], 5.6);
    prism(down(3.5, box4(21573, 21591, 10479, 10488)), G, G + 3.5, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: WHITE, rc: 0x9a938a });
    { const p = down(4, box4(21574, 21596.5, 10484, 10498)); prism(p, G, G + 3.2, { wall: Wall.GLASS, wc: 0xb9a58c, rc: 0x6e5a52 }); prism(offset(p, 0.8), G + 3.2, G + 3.5, { roof: Roof.HIP, airy: true, slope: 0.16, wc: 0x7a665c, rc: 0x776661 }); }
    for (const [x, y] of [[21589, 10474], [21592, 10466], [21586.5, 10459]] as P[]) { parasol([x, y], 0x8a7265, 2); table([x + 1.6, y - 1], 0xf4f1ea, x); }
    // white curved benches on the lawn, then the house with the dark roof and its white terrace of loungers on the water
    for (const [x, y, r] of [[21572, 10441, 3.6], [21581, 10439.5, 3], [21590, 10442, 2.6], [21570, 10392.5, 3], [21585, 10389, 2.8]]) walk(arc([x, y], r, 20, 160, 8), 1, 0.5, (a, b, dx, dy) => box(a, b, [dx, dy], 1.05, 0.7, G, G + 0.8, plain(WHITE)));
    stilts([[21553, 10396], [21571, 10394], [21571, 10432], [21554, 10432]], G - 0.4, 0xf0ebe0, WHITE); railed([[21571, 10432], [21554, 10432], [21553, 10396], [21571, 10394]], G - 0.4);
    turn(21553.5, 10412, [[-0.4, 0.3], [G - 0.6, 0.3]], 0x6e543c); turn(21553.5, 10412, [[G - 0.6, 3.2], [G - 0.3, 3.2]], 0xf0ebe0); railed(arc([21553.5, 10412], 3.1, 80, 280, 10), G - 0.3);
    for (let y = 10399; y < 10431; y += 3.6) { sunbed([21558, y], [-1, 0], G - 0.4, 0x9a7452); sunbed([21564.5, y + 1], [-1, 0], G - 0.4, 0x9a7452); }
    for (let y = 10397; y < 10432; y += 7) awning(rect([21568, y], [1, 0], 3, 3.4), G - 0.4, 2.4, 0xfaf8f2, TEAK, { roof: Roof.HIP, slope: 0.4 });
    { const p = down(4.4, box4(21575.5, 21588, 10402, 10434)); prism(p, G, G + 3.6, { wall: Wall.GLASS, wc: WHITE, rc: 0x7a6a62 }); prism(offset(p, 0.7), G + 3.6, G + 3.9, { roof: Roof.FLAT, airy: true, wc: WHITE, rc: 0x776964 }); prism(down(4.4, box4(21577, 21586.5, 10412, 10424)), G + 4, G + 4.4, plain(0x6a5850)); }
    for (let y = 10402; y < 10428; y += 4.4) { box(21590.5, y - 2, [0, 1], 3, 4, G, G + 0.4, plain(0x7f9a4c)); add({ k: "tree", x: 21591, y: y - 2.5, b: G, r: 0.9, h: 1.6, kind: "bush", seed: Math.round(y) }); }
    // the white house with the crossing roofs (Sapore, Pascarella), decks with blue shades on the water
    for (const p of [box4(21551, 21560, 10367, 10381), box4(21551, 21560, 10349, 10356), box4(21556, 21566, 10346, 10381)]) { stilts(p, G - 0.6, 0xe9e2d4, WHITE); railed([p[2], p[3], p[0], p[1]], G - 0.6); }
    for (const [x, y] of [[21556, 10376], [21556, 10370], [21561, 10364], [21561, 10357], [21555.5, 10352.5]] as P[]) { awning(rect([x, y], [1, 0], 3.6, 3.6), G - 0.6, 2.4, 0x3f6fa8, WHITE); dine([x, y - 0.4], y, G - 0.6); }
    house([[21565, 21578, 10354, 10383], [21572, 21591, 10354, 10374], [21578, 21590, 10366, 10378]], 5.8);
    for (const [x, y] of [[21589, 10354], [21592, 10362], [21591, 10370]] as P[]) { parasol([x, y], 0xf4f1ea, 1.6); table([x + 1.4, y - 1.2], 0xf4f1ea, y); }
    // the long restaurant of many roofs: its open gallery over the river, the dining deck at its north end, the white rock garden towards the road
    stilts([[21561.5, 10306], [21569.5, 10307], [21579, 10250], [21568, 10249]], G, 0xc9bfae); railed([[21561.5, 10306], [21568, 10249]], G);
    { const a: P = [21562.6, 10305], b: P = [21569.4, 10251], u = unit(a, b), v: P = [-u[1], u[0]]; for (let t = 1; t < 54; t += 3.6) { rod(add2(a, u, t, v, 0.3), G, add2(a, u, t, v, 0.3), G + 3.2, 0.13, WHITE); dine(add2(a, u, t + 1.8, v, 2.2), t); }
      prism(ccw([add2(a, u, 0, v, -0.2), add2(a, u, 54, v, -0.2), add2(a, u, 54, v, 5.4), add2(a, u, 0, v, 5.4)]), G + 3.2, G + 3.5, { roof: Roof.METAL, wc: WHITE, rc: 0xf1efe8 }); }
    house([[21569, 21584, 10310, 10327], [21565, 21588.5, 10299, 10313], [21568, 21585, 10290, 10302], [21569, 21584, 10266, 10291], [21580, 21592, 10281, 10294], [21581, 21595.5, 10270, 10283], [21583.5, 21595.5, 10262, 10272], [21567, 21581, 10247, 10262]], 5.6);
    stilts([[21557, 10310], [21569.5, 10308], [21570, 10329], [21557.5, 10329]], G, 0x57493f); railed([[21570, 10329], [21557.5, 10329], [21557, 10310]], G);
    for (let y = 10312; y < 10328; y += 3.6) for (let x = 21560; x < 21569; x += 3.6) dine([x, y], x + y, G, 0xd9cdb8, 0x2f3338);
    awning(box4(21561, 21568.5, 10322, 10328), G, 3, 0x6e6a66, 0xd9d3c6, { roof: Roof.HIP, slope: 0.3 });
    for (const [x, y, r] of [[21589, 10316, 2.2], [21594, 10311, 2.4], [21590, 10304, 2], [21595, 10301, 1.6], [21588, 10310, 1.4], [21586.5, 10322, 1.6], [21591, 10320, 1.2], [21597, 10306, 1.2], [21586, 10296, 1.4]]) { turn(x, y, [[G, r], [G + 0.5, r * 0.96]], 0xf2eee4); turn(x, y, [[G + 0.5, r * 0.6], [G + 0.55, r * 0.6]], 0xc9a57c); }
    crowd(box4(21586, 21597, 10297, 10322), 8, 3430);
    // the south jetty with the hotel's motor yacht, the skiffs moored beside it
    stilts([[21557.5, 10235], [21568, 10234], [21569, 10253], [21558, 10253]], 1.8, 0xc6b8a4); stilts(box4(21565, 21576, 10229.5, 10237), 1.9, 0xede8dc, WHITE);
    boat([21554.6, 10243.5], [-0.05, 1], 18, 4.6); rod([21554.6, 10242], 2.9, [21554.6, 10242], 6.4, 0.12, 0xd9dcdb);
    boat([21574, 10226], [0.5, 0.87], 6, 2, 0xe9ebea, false); boat([21571, 10221], [0.5, 0.87], 5, 1.8, 0x3f6fa8, false); boat([21557, 10262], [0, 1], 4.6, 1.7, 0xe9ebea, false);
    // the shuttle stop on the loop: five little white roofs, the white road train waiting
    { const u = unit([21621, 10265], [21640, 10253]); for (let k = 0; k < 5; k++) canopy(rect(add2([21622, 10264.4], u, k * 4.3), u, 3.5, 2.8), 2.6, WHITE, { roof: Roof.HIP, slope: 0.3 }); }
    for (let k = 0; k < 4; k++) { const q = add2([21627, 10231], [0.99, -0.14], k * 3.8); box(...q, [0.99, -0.14], 3.3, 1.7, G + 0.4, G + 0.9, plain(WHITE)); box(...q, [0.99, -0.14], 3.3, 1.7, G + 2.1, G + 2.35, plain(WHITE)); for (const e of [-1.4, 1.4]) rod(add2(q, [0.99, -0.14], e), G, add2(q, [0.99, -0.14], e), G + 2.2, 0.1, PALE); }

    // ---- the aqua park, north half: the flat brown house, the great thatched restaurant, the children's jungle with its slides
    { const p: P[] = down(4, [[21606, 10220.5], [21620, 10220.5], [21620, 10240.5], [21611.5, 10240.5], [21611.5, 10230.5], [21606, 10230.5]]); prism(p, G - 0.4, G + 4, { wall: Wall.PALACE, wc: CREAM, rc: 0x6f4f55, floor: 4 }); walk([...p, p[0]], 1.4, 0.7, (x, y, dx, dy) => box(x, y, [dx, dy], 1.46, 0.45, G + 4, G + 4.5, plain(WHITE))); for (const [x, y] of [[21614, 10226], [21617.4, 10226.4], [21618.6, 10231]]) turn(x, y, [[G + 4, 1], [G + 5.2, 1]], 0xe9ebea); }
    { const p = down(3.6, box4(21605.5, 21621.5, 10193, 10219)); for (const q of p) rod(q, G, q, G + 3.2, 0.16, 0x6e543c); for (let y = 0; y < 26; y += 6.4) { rod([p[0][0], p[0][1] + y], G, [p[0][0], p[0][1] + y], G + 3.2, 0.14, 0x6e543c); rod([p[1][0], p[1][1] + y], G, [p[1][0], p[1][1] + y], G + 3.2, 0.14, 0x6e543c); }
      prism(offset(p, 0.8), G + 3.2, G + 3.5, { roof: Roof.HIP, airy: true, slope: 0.3, wc: 0x8a6e5c, rc: 0x8d7568 }); for (let y = p[0][1] + 2; y < p[2][1] - 1; y += 3.2) box((p[0][0] + p[1][0]) / 2, y, [1, 0], 14, 0.3, G + 3.6, G + 3.75 + 2.3, plain(0x6e584c, 0x6e584c, { airy: true }));
      for (let k = 0; k < 18; k++) table([p[0][0] + 2 + (k % 3) * 5.4, p[0][1] + 2.4 + Math.floor(k / 3) * 4.2], 0xd9cdb8, k, 0x6e543c); }
    /** A square sunshade of the park: ochre cloth with a white heart, two loungers under it, looking at `look`. */
    const ochre = (q: P, look: P) => { const a = unit(q, look), v: P = [-a[1], a[0]]; if (!on(q)) return; for (const e of [-0.75, 0.75]) lounger(add2(q, v, e, a, 0.5), a); turn(...q, [[G, 0.09], [G + 2.3, 0.09]], PALE); prism(rect(q, a, 2.7, 2.7), G + 2.3, G + 2.55, { roof: Roof.HIP, slope: 0.22, wc: 0xf4f1ea, rc: 0xeac77a }); box(...q, a, 0.9, 0.9, G + 2.7, G + 2.86, plain(WHITE)); };
    for (const q of oval(12.4, 17.6, 20, 180, 15)) ochre(q, [21638.5, 10208]);
    for (const q of oval(12.4, 17.6, 196, 340, 10)) ochre(q, [21638.5, 10208]);
    for (let k = 0; k < 7; k++) { ochre([21607 + k * 3.1, 10182.5 + k * 0.5], [21610, 10150]); ochre([21605.5 + k * 0.4, 10176 - k * 5], [21620, 10170 - k * 5]); ochre([21627.5 - k * 0.2, 10174 - k * 5], [21612, 10170 - k * 5]); }
    for (let k = 0; k < 4; k++) ochre([21606 + k * 3.8, 10126 + k * 0.8], [21612, 10150]);
    crowd(oval(9, 13).slice(1), 16, 3440);
    // the jungle house: decks on timber legs under roofs of straw, palms of green sheet, buckets, the slides winding off it
    { const deck = (q: P, s: number, h: number, roof: boolean) => { for (const e of [-s / 2, s / 2]) for (const f of [-s / 2, s / 2]) rod([q[0] + e, q[1] + f], G, [q[0] + e, q[1] + f], G + h + (roof ? 2.4 : 1), 0.2, 0x8a5a34); box(...q, [0.92, -0.39], s + 0.6, s + 0.6, G + h, G + h + 0.3, plain(0xb98a54, 0xc99a62)); box(q[0], q[1] - s / 2 - 0.2, [0.92, -0.39], s + 0.4, 0.14, G + h + 0.3, G + h + 1.2, plain(0xd9a54a, 0xd9a54a, { airy: true })); if (roof) turn(...q, [[G + h + 2.4, s * 0.78], [G + h + 2.7, s * 0.66], [G + h + 4.4, 0.15]], 0x9a7446); };
      deck([21636, 10213], 4, 3.4, true); deck([21642, 10209], 4.4, 5, true); deck([21639, 10202], 3.4, 2.6, true); deck([21645.5, 10203.5], 3, 3.8, false); deck([21641, 10217], 3, 2.4, false);
      for (const [a, b] of [[[21636, 10213], [21642, 10209]], [[21642, 10209], [21639, 10202]], [[21642, 10209], [21645.5, 10203.5]], [[21636, 10213], [21641, 10217]]] as P[][]) footbridge(a, b, 1.4, 0.3 + (a[0] === 21642 ? 2 : 2.6), 0xc99a62, 0xd9a54a);
      turn(21640, 10211, [[G + 8.6, 0.5], [G + 9.4, 1.5], [G + 10.6, 1.7]], 0xb06a34); turn(21646, 10199, [[G + 5.6, 0.4], [G + 6.2, 1.1], [G + 7, 1.2]], 0x9a5a30);
      for (const [x, y, h] of [[21633, 10216, 7], [21645, 10212, 8], [21636, 10199, 5.4], [21647, 10207, 6], [21632, 10196, 3.4], [21650, 10216, 3.8]]) { rod([x, y], G, [x, y], G + h, 0.18, 0xa8582c); for (let k = 0; k < 6; k++) bar([x, y, G + h], [x + Math.cos(k * 1.047) * 1.9, y + Math.sin(k * 1.047) * 1.9, G + h - 0.5], 0.3, 0x4f9a3c, undefined, 0.08); }
      const tube = (p: [number, number, number][], c: number, c2: number, w = 1.2) => { const l = s.bend(p, 6); for (let i = 0; i + 1 < l.length; i++) bar([l[i][0], l[i][1], G + l[i][2]], [l[i + 1][0], l[i + 1][1], G + l[i + 1][2]], w / 2, Math.floor(i / 4) % 2 ? c2 : c); for (let i = 5; i < l.length - 3; i += 8) rod([l[i][0], l[i][1]], G, [l[i][0], l[i][1]], G + l[i][2], 0.13, 0x2f5f9e); };
      tube([[21635, 10213, 3.8], ...coil([21630.5, 10208], 3.6, 60, 1.2, 3.6, 1), [21629, 10201, 0.5]], 0x2a3f96, 0xf2e8c8, 1.3);
      tube([[21638, 10201, 3], ...coil([21634.5, 10196.5], 3, 30, -1.1, 2.6, 0.8), [21630, 10196, 0.4]], 0x2a3f96, 0xf2e8c8);
      tube([[21637, 10216, 5.2], ...coil([21634, 10220], 3.4, -50, 1.3, 4.6, 1.2), [21628.5, 10216, 0.5]], 0x1f8f86, 0x49b8a8);
      tube([[21643, 10207, 4.4], [21647, 10199, 3], [21648, 10192, 0.6]], 0xf0c33c, 0x2f8fc0);
      slide([[21643, 10212, 4.6], [21648, 10215, 2.4], [21652, 10217, 0.3]], 0xc8372d, 1.4); slide([[21640, 10200, 2.4], [21641, 10195, 1.2], [21641.5, 10191, 0.2]], 0xf6f4ee, 2.2); }
    // the loop slides beside their lattice stair: a green loop standing on end, a red and yellow corkscrew, the landing lanes
    const lattice = ([x, y]: P, s: number, h: number, c = 0xc9ced0) => { const q: P[] = [[x - s / 2, y - s / 2], [x + s / 2, y - s / 2], [x + s / 2, y + s / 2], [x - s / 2, y + s / 2]]; for (const w of q) rod(w, G, w, G + h, 0.16, c); for (let z = 0; z < h - 1; z += 3) q.forEach((a, i) => { const b = q[(i + 1) % 4]; rod(a, G + z, b, G + z + 3, 0.07, c); rod(a, G + z + 3, b, G + z + 3, 0.09, c); }); };
    const pipe = (p: [number, number, number][], colours: number[], w: number, post = 0x3f9a4f, every = 6) => { const l = s.bend(p, 6); let run = 0, since = 3; for (let i = 0; i + 1 < l.length; i++) { const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1], l[i + 1][2] - l[i][2]); bar([l[i][0], l[i][1], G + l[i][2]], [l[i + 1][0], l[i + 1][1], G + l[i + 1][2]], w / 2, colours[Math.floor(run / 3) % colours.length]); run += d; since += d; if (since > every && l[i][2] > 2.4) { since = 0; rod([l[i][0], l[i][1]], G, [l[i][0], l[i][1]], G + l[i][2] - w / 2, 0.16, post); } } };
    lattice([21619, 10141], 5, 12); for (const z of [6, 12]) prism(box4(21616, 21622, 10138, 10144), G + z, G + z + 0.25, plain(0xb9bec1)); canopy(box4(21616, 21622, 10138, 10144), 15, 0xfaf8f2);
    { const c: P3 = [21617.5, 10154, 7], u: P = [0.32, 0.95]; pipe([[21619, 10143, 12], [21615.5, 10146, 10.5], ...Array.from({ length: 13 }, (_, k): [number, number, number] => { const a = -1.9 - (k / 12) * 6.1; return [c[0] + u[0] * Math.cos(a) * 5.6 - (k / 12) * 2, c[1] + u[1] * Math.cos(a) * 5.6, c[2] + Math.sin(a) * -5.6]; }), [21612, 10148, 2], [21608, 10140, 0.7]], [0x3f9a4f, 0x55ad5c], 1.7);
      pipe([[21620, 10143, 12], [21624, 10150, 10], ...coil([21620.5, 10156], 4.6, 20, 1.4, 8.6, 3), [21625, 10148, 1.6], [21624, 10136, 0.5]], [0xf0c33c, 0xf2e2b0, 0xe0662c], 1.6);
      pipe([[21618, 10143, 12], [21621, 10153, 9], [21624, 10162, 7], [21619, 10166, 5.4], [21614, 10161, 3.6], [21613, 10150, 1.4], [21610, 10146, 0.5]], [0xc8372d, 0xd9482f], 1.5); }
    slide([[21617, 10139, 4], [21611, 10137.5, 1.8], [21604.5, 10137, 0.3]], 0xb9d84a, 2.6);
    // the footbridge of timber across the stream
    footbridge([21638, 10176], [21660, 10178.5], 3.6, 0.9, 0xb98a5c, 0x8a5a34);

    // ---- the aqua park, south half: the painted hall under its white vault, the paved court and pavilion behind it
    { const p = box4(21615, 21631, 10090, 10111); prism(p, G - 0.4, G + 5, { wall: Wall.PLAIN, wc: 0xd6b98c, rc: PALE }); prism(offset(p, 0.4), G + 5, G + 5.3, { roof: Roof.VAULT, airy: true, slope: 0.55, wc: 0x9ed0e6, rc: 0xfaf8f4 });
      for (let k = 0; k < 16; k++) { const x = 21616 + hash(k, 3451) * 14, h = 0.8 + hash(k, 3452) * 3; box(x, 10089.9, [1, 0], 1 + hash(k, 3453) * 1.6, 0.14, G + 0.4, G + 0.4 + h, plain(pick([0x4f9a5a, 0xc0583a, 0x2f8fc0, 0xe0a83c], hash(k, 3454)))); }
      box(21623, 10089.8, [1, 0], 3, 0.2, G, G + 3, plain(DARK, DARK, { neon: 0xffd48a })); }
    { const p = box4(21620, 21631, 10059, 10069); prism(p, G, G + 3.2, { wall: Wall.GLASS, wc: CREAM, rc: PALE }); prism(offset(p, 0.6), G + 3.2, G + 3.5, { roof: Roof.HIP, airy: true, slope: 0.18, wc: 0x7a6a62, rc: 0x7a6a62 }); slats(ccw(box4(21612, 21620, 10060, 10067)), 3, WHITE, 1.2); }
    for (let k = 0; k < 24; k++) { const q: P = [21611 + (k % 4) * 4.4 + hash(k, 3461), 10072 + Math.floor(k / 4) * 3.2]; table(q, 0xf4f1ea, k, 0xc9704a); }
    // the racing slides: their lattice towers at the south end, four lanes with white arrows, the single lane, the teal and the yellow, the green coil
    lattice([21653, 10096], 5.6, 14); lattice([21659.5, 10108], 4.6, 11); lattice([21650.5, 10108], 3.6, 17);
    for (const [q, s2, h] of [[[21653, 10096], 6.6, 14], [[21659.5, 10108], 5.6, 11], [[21650.5, 10108], 4.6, 17]] as [P, number, number][]) { const p = rect(q, [1, 0], s2, s2); prism(p, G + h, G + h + 0.3, plain(0xb9bec1)); for (const w of p) rod(w, G + h, w, G + h + 3, 0.1, 0xdfe3e4); prism(offset(ccw(p), 0.5), G + h + 3, G + h + 3.4, { roof: Roof.VAULT, airy: true, slope: 0.4, wc: WHITE, rc: 0xfaf8f4 }); railed([...ccw(p), ccw(p)[0]], G + h + 0.3, 0xb9bec1); }
    lattice([21648.5, 10098], 2.4, 20, 0xb9bec1); prism(box4(21646.5, 21650.5, 10096, 10100), G + 20, G + 20.3, plain(0xe9ebea)); canopy(box4(21646.5, 21650.5, 10096, 10100), 23, 0xfaf8f2);
    pipe([[21648.5, 10098, 20.5], [21649.5, 10104, 18], [21652, 10118, 7], [21655, 10134, 1.6], [21657, 10142, 0.7]], [0xf0c33c], 1.6, 0x3f9a4f, 9);
    { const u = unit([21657, 10110], [21674, 10174]), v: P = [u[1], -u[0]];
      const lane = (off: number, start: number, h: number, colour: number, stripe: number | null, w: number, end: number) => {
        const a = add2([21657, 10110], v, off), at = (t: number, z: number): [number, number, number] => [...add2(a, u, t), z];
        slide([at(start, h), at(14, h * 0.62), at(24, h * 0.36), at(32, h * 0.31), at(44, h * 0.1), at(52, 0.5), at(end, 0.45)], colour, w);
        if (stripe !== null) for (let t = 6; t < end - 2; t += 3.6) { const z = t < 14 ? h - (h * 0.38 * (t - start)) / (14 - start) : t < 24 ? h * (0.62 - (0.26 * (t - 14)) / 10) : t < 32 ? h * 0.34 : t < 52 ? h * 0.31 - ((h * 0.31 - 0.5) * (t - 32)) / 20 : 0.5; for (const e of [-1, 1]) box(...add2(a, u, t - 0.4, v, e * w * 0.18), unit([0, 0], [u[0] + e * v[0], u[1] + e * v[1]]), w * 0.55, 0.3, G + z + 0.36, G + z + 0.44, plain(stripe)); } };
      for (let k = 0; k < 4; k++) lane(1.2 + k * 1.9, 1, 11, k % 2 ? 0x7fb96a : 0x62a352, 0xe8f4e0, 1.7, 66);
      lane(-1.1, 0, 13, 0x4f9a4f, null, 1.6, 68); lane(-3.4, -1, 15, 0x2f9fb4, 0x9fe0e4, 2, 70); lane(-5.6, 2, 10, 0xf0c33c, null, 1.5, 62);
      for (let t = 4; t < 34; t += 9) for (const off of [-5.4, 0, 4, 7]) { const q = add2([21657, 10110], v, off, u, t); rod(q, G, q, G + 11 - t * 0.22, 0.18, 0x3f9a4f); } }
    pipe([[21660, 10108, 11.5], [21666, 10112, 10.5], ...coil([21662, 10103], 5.6, 40, -2.6, 10, 1.4, 4.2), [21657, 10112, 0.8]], [0x4fa05a, 0x3f8f4c, 0xdcefd8], 1.6, 0x3f9a4f, 8);
    pipe([[21653, 10098, 14.5], [21644.5, 10104, 12], ...coil([21652, 10116], 6, 200, 1.6, 9, 2.6), [21654, 10126, 1], [21655, 10134, 0.6]], [0x3f9a4f, 0x57b060], 1.7, 0x3f9a4f, 8);
    // the white slides off the rock: the big loop over the stream, three flumes down to the landing
    pipe([[21676, 10218, 9], [21672, 10210, 8], [21666, 10203, 7], [21664, 10196, 6], [21669, 10192, 5], [21674, 10197, 4], [21677, 10206, 3], [21681, 10200, 2], [21678, 10188, 0.6]], [0xf4f4f0], 1.8, 0xdfe3e4, 7);
    for (const [k, x] of [21678, 21682.5, 21686.5].entries()) slide([[x + 6, 10214, 7 - k], [x + 2, 10205, 4], [x - 2, 10192, 1], [x - 4, 10183, 0.4]], 0xf2f2ee, 2.2);
    // ---- the rock mountain of cast stone: orange crags up to a peak, dark mouths of caves
    { const p: P[] = ccw([[21673, 10207], [21674, 10216], [21681, 10222], [21689, 10232], [21695, 10242], [21701, 10246], [21708, 10237], [21707, 10224], [21706, 10212], [21699, 10200], [21689, 10195], [21678, 10199]]);
      crag(p, 17, 3470, { tones: [0xe6b98e, 0xdcab7e, 0xedc79e, 0xcf9a6e], steep: 1.7, size: 3.4, at: (x, y) => Math.max(3, 17 - Math.hypot(x - 21697, y - 10232) * 0.55) });
      crag(ccw([[21702, 10231], [21704, 10245], [21712, 10250], [21718, 10242], [21716, 10232], [21708, 10226]]), 8, 3471, { tones: [0xe6b98e, 0xdcab7e, 0xcf9a6e] });
      for (const [x, y, z] of [[21679, 10209, 3], [21684, 10207, 2], [21694, 10201, 4], [21700, 10210, 3]]) { box(x, y - 1.6, [1, 0], 2.6, 0.4, G + z, G + z + 2.6, plain(0x2e2420, 0x2e2420, { neon: 0xff9a3c })); }
      for (const [x, y] of [[21676, 10210], [21692, 10198], [21703, 10206], [21706, 10220]]) box(x, y - 1, [1, 0], 1, 1, G + 0.4, G + 1.4, plain(0xffb45a, 0xffb45a, { neon: 0xff9a3c })); }
    // loungers on the bank behind the slides, the net along the golf course
    for (let k = 0; k < 9; k++) shade([21671 + k * 1.2, 10122 + k * 4.2], [-1, 0.2], "bare", 0xf6f3ea, 3480 + k);
    for (const [a, b] of [[[21650, 10088], [21666, 10092]], [[21666, 10092], [21682, 10120]], [[21682, 10120], [21693, 10180]]] as P[][]) { walk([a, b], 9, 0, (x, y, dx, dy) => { rod([x, y], G, [x, y], G + 9, 0.14, 0x4a5550); for (const z of [3, 6, 9]) rod([x, y], G + z, [x + dx * Math.min(9, Math.hypot(b[0] - x, b[1] - y)), y + dy * Math.min(9, Math.hypot(b[0] - x, b[1] - y))], G + z, 0.035, 0x6b7a72); }); }
    // pines that shade the south end, between the hall, the stream and the golf path
    for (let i = 0; i < 70; i++) { const x = 21631 + hash(i, 3491) * 18, y = 10036 + hash(i, 3492) * 74, q: P = [x + (y - 10036) * 0.12, y]; if (on(q) && !inside(STREAM, ...q) && q[0] > 21633) s.tree(q, 2.2 + hash(i, 3493) * 1.8, "pine", 3490 + i); }
    for (let i = 0; i < 16; i++) { const y = 10116 + hash(i, 3496) * 60, q: P = [21670 + (y - 10116) * 0.24 + hash(i, 3495) * 9, y]; if (on(q)) s.tree(q, 1.8 + hash(i, 3497) * 1.4, "pine", 3495 + i); }

    // ---- fountains, boulders of the banks, people about, the lamps along the pool
    fountain([21609.5, 10391], 1.6); turn(21621.4, 10360.5, [[G, 4.6], [G + 0.5, 4.6]], 0xb9b4aa); turn(21621.4, 10360.5, [[G + 0.5, 4.2], [G + 0.55, 4.2]], 0x2a5a86); turn(21621.4, 10360.5, [[G, 0.5], [G + 3, 0.3], [G + 3.4, 1.3], [G + 3.7, 0.2]], 0xf4f1ea);
    // the round garden bar by the bridge: a pink-paved circle round a tree, two curved dark pergolas
    { const c: P = [21621.3, 10531]; turn(...c, [[G, 12.4], [G + 0.15, 12.4]], 0xe3c0ac); turn(...c, [[G + 0.15, 2.4], [G + 0.5, 2.4]], 0x6f9a4a); add({ k: "tree", x: c[0], y: c[1], b: G + 0.4, r: 4, h: 6.4, kind: "leaf", seed: 3500 });
      for (const [from, to] of [[35, 125], [215, 335]]) { const a = arc(c, 12.2, from, to, 14), b = arc(c, 8.4, from, to, 14); for (let k = 0; k < 14; k++) prism(ccw([b[k], a[k], a[k + 1], b[k + 1]]), G + 3, G + 3.3, plain(0x4a3c3c, k % 2 ? 0x5b4a48 : 0x64524e)); for (const w of [...a, ...b].filter((_, k) => k % 3 === 0)) rod(w, G, w, G + 3.1, 0.11, 0x3a3030); for (let k = 1; k < 14; k += 2) box(a[k][0] * 0.2 + b[k][0] * 0.8, a[k][1] * 0.2 + b[k][1] * 0.8, [1, 0], 1.4, 1, G + 0.15, G + 0.9, plain(TEAK, PALE)); }
      for (const y of [10538, 10523]) { turn(21635, y, [[G, 2.2], [G + 0.7, 2.2]], PALE); add({ k: "tree", x: 21635, y, b: G + 0.6, r: 1.7, h: 2.8, kind: "bush", seed: y }); } }
    for (const [x, y, r] of [[21606, 10555, 4.4], [21612, 10548, 3.6], [21603, 10546, 3], [21609, 10562, 3.2], [21615, 10556, 2.8]]) add({ k: "tree", x, y, b: G, r, h: r * 1.7, kind: "leaf", seed: Math.round(x + y) });
    for (const [x, y] of [[21603, 10366], [21608, 10375], [21605, 10392], [21604, 10420], [21613, 10428]] as P[]) add({ k: "tree", x, y, b: G, r: 2.4, h: 4.2, kind: "leaf", seed: Math.round(x * y) });
    // the white gazebos and towel kiosks between the loungers and the road
    for (const [x, y] of [[21607, 10578], [21606, 10484], [21605.5, 10455]] as P[]) { prism(rect([x, y], [1, 0], 3.4, 3.4), G, G + 2.6, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: WHITE }); }
    // the pools shine blue at night: lamps in their walls and a grid of them on the floor
    for (const p of [LAGOON, LAGOON_SPA, SWIM, COOL, LEAF, SPLASH]) {
      walk([...p, p[0]], 3, 1.5, (x, y, dx, dy) => { const q: P = [x - dy * 0.5, y + dx * 0.5]; box(...q, [dx, dy], 2.4, 0.5, G + 0.02, G + 0.05, plain(0x7fd6e6, 0x7fd6e6, { airy: true, neon: 0x1c86e8 })); });
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      for (let y = Math.min(...ys) + 2; y < Math.max(...ys); y += 3.4) for (let x = Math.min(...xs) + 2 + (Math.round(y / 3.4) % 2) * 1.7; x < Math.max(...xs); x += 3.4)
        if (inside(p, x, y) && inside(p, x + 1, y) && inside(p, x - 1, y) && s.classAt(x, y) === (p === COOL || p === LEAF || p === SPLASH ? C.AZURE : C.WATER)) box(x, y, [1, 0], 0.6, 0.4, G + 0.02, G + 0.04, plain(0x6fd2e0, 0x6fd2e0, { airy: true, neon: 0x1a74d8 }));
    }
    for (const q of PLUNGE) box(...add2(q, OUT, -3.6), ROW, 3.6, 0.4, G + 0.02, G + 0.05, plain(0x2c82ab, 0x2c82ab, { airy: true, neon: 0x2fa8ff }));
    // warm light at the foot of the turrets' domes, along the decks of the restaurants, round the lounge's sofas, up the rock
    for (const [x, y, h, half] of [[21731, 10631, 31, 3.6], [21795, 10621, 33, 5], [21773, 10637, 30, 3.8], [21791, 10639, 29, 3.6], [21789, 10682, 29, 3.6], [21714, 10521, 31, 3.6], [21754, 10522, 31, 3.6], [21801, 10527, 33, 5], [21781, 10509, 30, 3.2], [21798, 10505, 29, 3.4], [21800, 10463, 29, 3.4]]) box(x, y - half - 0.55, [1, 0], half * 2 + 1, 0.12, G + h - 0.3, G + h - 0.05, plain(WHITE, WHITE, { airy: true, neon: 0xffd9a0 }));
    for (const [a, b] of [[[21571.7, 10620], [21566, 10597.7]], [[21566, 10597.7], [21583, 10592.6]], [[21554, 10432], [21553, 10396]], [[21553, 10396], [21571, 10394]], [[21556, 10478], [21554.5, 10450.5]], [[21561.5, 10306], [21568, 10249]], [[21557, 10310], [21569.5, 10308]], [[21565, 10346], [21556, 10346]], [[21551, 10367], [21551, 10381]], [[21565, 10229.5], [21576, 10229.5]]] as [P, P][]) walk([a, b], 3, 1.5, (x, y, dx, dy) => box(x, y, [dx, dy], 2.2, 0.3, G - 0.3, G - 0.05, plain(0xe9d9b8, 0xe9d9b8, { airy: true, neon: 0xffb860 })));
    for (const [x0, x1, y] of [[21564, 21578, 10450.5], [21569, 21585, 10448.5], [21565, 21578, 10349.5], [21578, 21590, 10361.5], [21569, 21584, 10261.5], [21567, 21581, 10242.5], [21581, 21595.5, 10265.5], [21590, 21610, 10557], [21574, 21596.5, 10481]]) box((x0 + x1) / 2, y, [1, 0], x1 - x0, 0.3, G + 0.05, G + 0.2, plain(0xd9c9a8, 0xd9c9a8, { airy: true, neon: 0xffb860 }));
    for (const q of [[21578, 10555], [21576.4, 10549], [21575.2, 10543], [21573.8, 10537], [21572, 10525.5], [21570.4, 10519.5], [21569, 10513.5], [21567.9, 10507]] as P[]) walk(arc(q, 2.75, 90, 270, 8), 1.4, 0.4, (x, y, dx, dy) => box(x, y, [dx, dy], 0.9, 0.18, G - 0.1, G + 0.1, plain(0xd9c9a8, 0xd9c9a8, { airy: true, neon: 0xffa84a })));
    for (let k = 0; k < 60; k++) { const x = 21674 + hash(k, 3521) * 33, y = 10198 + hash(k, 3522) * 10 + Math.max(0, x - 21684) * 0.9, z = Math.max(1, 13 - Math.hypot(x - 21697, y - 10232) * 0.45) * (0.3 + hash(k, 3523) * 0.5); box(x, y, [1, 0], 1.3, 0.3, G + z, G + z + 1, plain(0xdcab7e, 0xdcab7e, { airy: true, neon: pick([0xc4641e, 0x9a4a18, 0xe07e2a], hash(k, 3524)) })); }
    for (const q of [[21625, 10214], [21652, 10202], [21640, 10226], [21606, 10184], [21630, 10166], [21607, 10133], [21630, 10134], [21646, 10172], [21614, 10236], [21672, 10176], [21660, 10140], [21648, 10112], [21612, 10058], [21630, 10056], [21610, 10093]] as P[]) s.lamp(q, 4);
    for (const q of [oly(6, -1), oly(18, -1), oly(30, -1), oly(42, -1), oly(6, -OW + 1), oly(18, -OW + 1), oly(30, -OW + 1), oly(42, -OW + 1)]) box(...q, OU, 2, 0.3, G + 1.63, G + 1.68, plain(0x8fe4ff, 0x8fe4ff, { neon: 0x46c8ff }));
    // lit rooms on the south faces of the wings, warm lines under their cornices
    for (const [x0, x1, y] of [[21670.5, 21784, 10611.5], [21766, 21796, 10641], [21700, 21784, 10505], [21781, 21804, 10453]]) { rooms([[x0, y - 0.1], [x1, y - 0.1]], G + 9.8, 4, 3.2, 3.6, 0.45); box((x0 + x1) / 2, y - 0.75, [1, 0], x1 - x0 + 1.4, 0.12, G + 23.7, G + 23.9, plain(WHITE, WHITE, { neon: 0xffd9a0 })); }
    // shrubs in the roof garden's edges and people on the terraces
    for (let x = 21696; x < 21754; x += 3.4) add({ k: "tree", x, y: 10533.5, b: P6, r: 1, h: 1.6, kind: "bush", seed: Math.round(x) });
    crowd(ccw(down(0, [[21604, 10430], [21620, 10430], [21620, 10510], [21604, 10520]])), 22, 3510); crowd(ccw([[21672, 10590], [21668, 10612], [21652, 10606], [21650, 10592]]), 6, 3511); crowd(box4(21606, 21634, 10340, 10380), 10, 3512);
    for (let k = 0; k < 14; k++) person(21599 + hash(k, 3513) * 3, 10260 + hash(k, 3514) * 320, 3515 + k);
    // the hotel's name on a board at the gate
    board(21806, 10741, heightAt(21806, 10741) + 1.2, "TITANIC", 1, 0xf4f1ea, 0x2f3b52);
  },
};
