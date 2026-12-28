// The Western Mediterranean Agricultural Research Institute (BATEM) across the highway from the Expo: the star of its new main building with
// sun panels and a glass dome, two laboratory blocks, two long halls, the service yard, the old tiled buildings and staff houses among pines.
// Read off the satellite of summer 2026, the aerial photograph of November 2026 and the institute's own photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { centroid, hash, inside, offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, left, rect, type Resort, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ee, ROOF = 0xe9e6de, CREAM = 0xf0e9da, TILES = 0xb4583a, DARK = 0x3a4350, BLUE = 0x2f4f70;
/** The corners of an outline rounded off, `r` metres back along each side. */
const round = (p: P[], r: number): P[] => p.flatMap((v, i): P[] => {
  const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), s = Math.min(r, la * 0.45), t = Math.min(r, lb * 0.45);
  const from: P = [v[0] + ((a[0] - v[0]) * s) / la, v[1] + ((a[1] - v[1]) * s) / la], to: P = [v[0] + ((b[0] - v[0]) * t) / lb, v[1] + ((b[1] - v[1]) * t) / lb];
  return [from, [0.25 * from[0] + 0.5 * v[0] + 0.25 * to[0], 0.25 * from[1] + 0.5 * v[1] + 0.25 * to[1]], to];
});

/** The main building: five wings round a hub. */
const STAR = ccw([[10977.2, 13879.7], [10985.6, 13862.5], [10999.1, 13868.7], [11005.9, 13857.2], [10998.1, 13827], [11014.8, 13819.7], [11023.2, 13844.3], [11035.4, 13822], [11053.3, 13830.6], [11042.1, 13853.1], [11068, 13845], [11071.8, 13862.8], [11043.8, 13875.5], [11037.9, 13888.2], [11051.1, 13893.8], [11041.8, 13911.9], [11025.9, 13904.4], [11023.8, 13908.7], [11014, 13906.7], [11004, 13901.9], [10992.7, 13894.1], [10994.3, 13889.1]]);
/** Sun panels at the ends of the wings, and the way their rows run. */
const PANELS: [P[], P][] = [
  [[[10980, 13880.5], [11000, 13890], [11005.5, 13880], [10985.5, 13869]], [0.9, 0.44]], [[[11022, 13902.5], [11039.5, 13911], [11046.5, 13897.5], [11029.5, 13891.5]], [0.9, 0.44]],
  [[[11039, 13874.5], [11067, 13864], [11063, 13852], [11040, 13862.5]], [0.42, -0.9]], [[[11005, 13854.5], [11018.5, 13852], [11012.5, 13826.5], [11000, 13830]], [0.97, -0.24]], [[[11030, 13843.5], [11042, 13849], [11049, 13832.5], [11036.5, 13827]], [0.9, 0.42]],
];
const LAB = ccw([[10942.1, 13841], [10963.8, 13798], [10991.2, 13811.8], [10969.5, 13854.8]]), LAB_U: P = unit([10963.8, 13798], [10942.1, 13841]);
const SUNHALL = ccw([[10922.9, 13883.9], [10934, 13861.9], [10958, 13874.1], [10947, 13896]]);
/** The big hall under a roof of pale and grey sheet, its ridges running from the pines to the fields; the red barrel beside it. */
const HALL: [P, P, P] = [[10832, 13796.9], [10873.7, 13818.4], [10855.2, 13751.8]], RED = ccw([[10894, 13828.2], [10879.8, 13820.9], [10903, 13776], [10917.1, 13783.4]]);
/** Staff houses in the pine wood: outline and height. */
const HOUSES: P[][] = [
  [[10705.3, 13831], [10710.1, 13820.9], [10726.2, 13828.5], [10721.5, 13838.6]], [[10735.8, 13823.9], [10740.6, 13813.8], [10756.7, 13821.3], [10752, 13831.4]],
  [[10769.9, 13818.6], [10774.6, 13808.5], [10790.8, 13816.1], [10786, 13826.1]], [[10783.7, 13869.8], [10788.4, 13859.7], [10804.6, 13867.3], [10799.9, 13877.4]],
  [[10821.7, 13850.5], [10826.4, 13840.5], [10842.6, 13848], [10837.9, 13858.1]], [[10841, 13878], [10846, 13868], [10858, 13873.5], [10853, 13884]],
  [[10964, 13951], [10969, 13941], [10981, 13949], [10975.5, 13960.5]], [[10991, 13976], [10999, 13963], [11011, 13969], [11001, 13985]],
];
/** The two long old buildings by the gate, white under tiles: the long sides first. */
const OLD_A: P[] = [[11038, 13964.5], [11072, 13975], [11068, 13986.5], [11034, 13977]], OLD_B: P[] = [[11048, 13950.5], [11105, 13971], [11101, 13981.5], [11044, 13961]];
/** Where the drive from the highway passes the gate, and the way the gate's beam runs. */
const GATE: P = [11001.8, 14018], ACROSS: P = [0.93, 0.368];
const PINES: P[] = [[10704, 13699], [10721, 13689], [10739, 13695], [10741, 13706], [10806, 13730], [10803, 13755], [10768, 13757], [10737, 13747], [10716, 13731], [10714, 13746], [10710, 13770], [10682, 13762]];
/** The closed wood north-east of the old houses, round the glasshouses. */
const WOOD: P[] = [[11050, 14003], [11052, 13990], [11076, 13982], [11106, 13987], [11123, 13978], [11150, 13984], [11154, 13996], [11148, 14050], [11123, 14058], [11082, 14055], [11070, 14046], [11050, 14040], [11043, 14025]];
const ENTRY: P[] = [[11030, 13950], [11016, 13984], [11002.5, 14019], [10995.8, 14037]];
const SOUTH: P[] = [[10911.1, 13841.8], [10941.7, 13777], [10959.4, 13783.8], [10981.3, 13792.3], [11006.2, 13802.3], [11026.8, 13810.6], [11062.1, 13826.1], [11084.9, 13841.4], [11107.8, 13856.7], [11182, 13889]];
const BERM: P[] = [[11149, 14030], [11156, 14000], [11163, 13970], [11170, 13950], [11182, 13910]];

export const institute: Resort = {
  name: "institute", zone: ZONES.institute,
  lots: [{ l: [[10933.5, 13949], [10945.5, 13924.5]], full: 0.75 }, { l: [[10945, 13954], [10957, 13929.5]], full: 0.85 }],
  edges: [
    // the white wall along the fields, the wire fence along the highway, the yard's inner fence
    { l: [[10912, 13838], [10941, 13772.5], [10960, 13779], [11007, 13798], [11063, 13822], [11110, 13853], [11185, 13885.5]], kind: "wall", h: 1.1, c: 0xe4e0d6 },
    { l: [[10650, 13859], [10720, 13882], [10860, 13946], [10990, 14014]], kind: "fence", h: 1.6, c: 0x66706a }, { l: [[11013, 14024], [11060, 14043], [11108, 14058]], kind: "fence", h: 1.6, c: 0x66706a },
    { l: [[11101.5, 13896], [11110, 13875.5]], kind: "wall", h: 1.3, c: 0xf0ede6 },
  ],
  lamps: [SOUTH.slice(1), [[11100, 13899], [11150, 13920], [11150, 13950]], [[11090, 13935], [11112, 13966]], [[10928, 13945], [10947, 13957]], [[10975, 13918], [11008, 13934], [11026, 13945]], [[11063, 13903], [11090, 13886], [11103, 13860]], [[11024, 13957], [11010, 13992], [10999, 14016]], [[10925, 13848], [10950, 13786]]],
  palmRows: [[[11024, 13956], [11012, 13986], [11005, 14008]], [[11033, 13954], [11021, 13984], [11012, 14008]]],
  palms: [[11003, 13977], [11019, 13977], [11023, 13968], [11006, 13962], [11015, 13946], [10993, 13988], [11031, 13993], [11016, 14000]],
  tree: (x, y, r, k) => {
    if (y < 13775 && x < 10812) return "pine";
    if ((x > 11140 && y < 14000) || (x > 10988 && x < 11016 && y > 13998 && y < 14021)) return null;
    if (x > 11040 && y > 13982) return k < 0.6 ? "pine" : "leaf";
    if (x > 10985 && x < 11040 && y > 13940) return k < 0.18 ? "palm" : k < 0.55 ? "pine" : "leaf";
    if (x > 11060 && y < 13975) return k < 0.6 ? "leaf" : null;
    if (x > 10905 && y < 13912) return null;
    return k < 0.72 ? "pine" : k < 0.92 || r > 3 ? "leaf" : "palm";
  },

  ground({ paint, way, ring }) {
    // the pine wood's floor, the cleared earth between its two stands, the raw cut along the western edge
    paint(ccw([[10646, 13860], [10686, 13682], [10741, 13667], [10838, 13707], [10832, 13797], [10872, 13826], [10912, 13842], [10920, 13898], [10962, 13920], [11000, 13945], [10990, 14014], [10720, 13882]]), C.GROVE);
    paint(curve([[10694, 13775], [10728, 13766], [10756, 13752], [10798, 13753], [10830, 13763], [10830, 13798], [10798, 13786], [10758, 13782], [10722, 13791], [10696, 13796]], 3), C.LOOSE);
    paint(ccw([[10663, 13783], [10686, 13686], [10697, 13686], [10680, 13748], [10668, 13796]]), C.LOOSE); paint(ccw([[10792, 13727], [10838, 13712], [10908, 13742], [10930, 13776], [10912, 13770], [10856, 13746], [10830, 13767], [10800, 13757]]), C.LOOSE);
    paint(ccw(WOOD), C.GROVE);
    // the campus: pale paving, the pink apron of the halls, the yard of trodden earth, the excavated strip with its ditch
    paint(ccw([[10912, 13844], [10942, 13777], [10960, 13784], [11007, 13802], [11063, 13826], [11108, 13857], [11088, 13901], [11052, 13917], [11042, 13928], [11034, 13951], [10976, 13925], [10955, 13915], [10920, 13898]]), C.CONCRETE);
    paint(ccw([[10826, 13798], [10856, 13745], [10913, 13770], [10931, 13787], [10905, 13838], [10893, 13842], [10871, 13826]]), C.TERRACE);
    paint(ccw([[11056, 13918], [11090, 13900], [11109, 13858], [11184, 13891], [11166, 13955], [11160, 13975], [11120, 13988], [11064, 13966], [11050, 13946], [11044, 13928]]), C.LOOSE);
    paint(ccw([[11145, 14038], [11152, 13995], [11162, 13958], [11180, 13912], [11192, 13900], [11186, 13925], [11168, 13990], [11156, 14048]]), C.SOIL); way(BERM, 1.4, C.RUBBLE);
    // the old quarter's paving and the gardens by the gate
    paint(ccw([[11024, 13950], [11036, 13946], [11064, 13955], [11090, 13944], [11104, 13962], [11122, 13975], [11118, 13988], [11072, 13990], [11034, 13980], [11018, 13972]]), C.KORDON);
    paint(ccw([[11012, 13982], [11030, 13981], [11046, 13988], [11046, 14012], [11040, 14023], [11014, 14028], [11007, 14020], [11016, 13998]]), C.LAWN); paint(ccw([[10986, 13984], [11006, 13988], [10996, 14012], [10987, 14008]]), C.LAWN);
    paint(curve([[11049, 13996], [11065, 13998], [11076, 14006], [11072, 14020], [11056, 14018], [11047, 14008]], 3), C.CONCRETE);
    // front lawns: three islands before the main building, their paths between them
    for (const p of [[[10964, 13903.5], [10969, 13896], [10973, 13895], [10985, 13901], [10976, 13920], [10968, 13916]], [[10987, 13901.5], [11017, 13916], [11008.5, 13936], [10978.5, 13921.5]], [[11019.5, 13917.5], [11030, 13922.5], [11032.5, 13928.5], [11029, 13935], [11023, 13937], [11011, 13931.5]]] as P[][]) { paint(ccw(offset(ccw(p), 0.9)), C.RIM); paint(ccw(offset(ccw(p), -0.3)), C.LAWN); }
    for (const q of [[10974, 13907], [11024, 13930]] as P[]) paint(arc(q, 2.6, 0, 340, 14), C.SOIL);
    // the gardens round the wings, the curved lawn east of them, strips along the laboratories
    paint(ccw([[10975, 13879], [10988, 13852], [10995, 13822], [11015, 13815], [11036, 13817], [11058, 13827], [11074, 13844], [11077, 13866], [11056, 13884], [11054, 13898], [11044, 13916], [11024, 13910], [11003, 13905], [10990, 13893]]), C.LAWN);
    paint(ccw([[11062, 13898], [11067, 13901], [11086, 13890], [11100.5, 13861], [11089, 13853], [11076, 13873]]), C.LAWN);
    paint(ccw([[10937, 13840], [10958, 13797], [10963, 13799], [10942, 13842]]), C.LAWN); paint(ccw([[10972, 13854], [10993, 13813], [10998, 13816], [10977, 13856]]), C.LAWN);
    paint(ccw(offset(SUNHALL, 3)), C.LAWN);
    // drives: the road along the fields, the two lanes west of the laboratories with their planted middle, round the wings, past the parking
    way(SOUTH, 7, C.TARMAC); way([[10916, 13848], [10944, 13782], [10950, 13782]], 5.4, C.TARMAC); way([[10930.5, 13851], [10955, 13787], [10962, 13786]], 5.4, C.TARMAC); way([[10925, 13845], [10949, 13786]], 2.2, C.BEDS);
    way([[11053, 13916], [11058, 13899], [11086, 13843]], 6.4, C.TARMAC); way([[11042.2, 13923.4], [11053, 13915], [11092, 13900], [11104, 13897]], 6, C.TARMAC); way([[10970, 13870], [10977.7, 13861.5], [11006.2, 13803]], 6.4, C.TARMAC);
    way([[10917, 13897], [10915.3, 13877.3], [10920.7, 13846.5]], 6, C.TARMAC); way([[10920, 13896], [10955, 13913]], 7, C.TARMAC); way([[10916, 13845], [10900, 13838], [10890, 13846]], 5, C.CONCRETE);
    paint(ccw([[10927, 13950], [10944.5, 13916], [10963, 13925], [10945, 13959]]), C.PARKING);
    way([[10955, 13912.9], [10976.1, 13923.3], [11008.8, 13939.6], [11031, 13950.5]], 7.6, C.CONCRETE); way([[10966.9, 13885.8], [10988.4, 13896.6], [11021.4, 13913.1], [11042.2, 13923.4]], 6, C.CONCRETE);
    way([[11042.2, 13923.4], [11031, 13950]], 6.4, C.CONCRETE); way([[10976.1, 13923.3], [10988.4, 13896.6]], 3, C.KORDON); way([[11008.8, 13939.6], [11021.4, 13913.1]], 3, C.KORDON);
    way([[10920, 13895.4], [10917, 13897.6], [10908.8, 13903.6], [10901.5, 13914], [10892.6, 13912.2], [10836.5, 13883.4], [10820.9, 13859.5], [10805.4, 13850.6], [10798.9, 13848.6], [10738.4, 13830.7], [10727, 13829]], 4.2, C.CONCRETE);
    way([[10911, 13842], [10872, 13825]], 4, C.LOOSE); way([[10798.9, 13848.6], [10808.8, 13830.5]], 3, C.CONCRETE); paint(ccw([[10790, 13838], [10806, 13826], [10817, 13840], [10803, 13851]]), C.TARMAC);
    // the drive in from the highway: grey setts between red and white kerbs
    way(ENTRY, 8.2, C.RIM); way(ENTRY, 6.6, C.PAVERS); way([[10995.8, 14037], [10990, 14046]], 9, C.PAVERS);
    for (const h of HOUSES) paint(ccw(offset(ccw(h), 2.4)), C.KORDON);
    ring(arc([11019.3, 13877.5], 7, 0, 350, 24), 0.5, C.RIM);
  },

  shapes(s) {
    const { prism, turn, box, rod, solar, plant, coach, car, person, flags, bush, tree, heightAt, plain, clear, rooms } = s;
    /** Storeys of dark glass set back under broad white brims that follow the plan's curves. */
    const banded = (plan: P[], g: number, floors: number, rise: number, parapet: number) => {
      for (let f = 0; f < floors; f++) {
        const from = g + f * rise, brim = from + rise - 1.1, top = f === floors - 1 ? from + rise - 1.1 + parapet : from + rise;
        prism(offset(plan, f ? -1.3 : -2), from - 1, brim + 0.1, { wall: Wall.GLASS, wc: f ? BLUE : DARK, rc: ROOF });
        prism(plan, brim, top, { wall: Wall.PLAIN, wc: WHITE, rc: ROOF });
        const panes = offset(plan, f ? -1.25 : -1.95); rooms([...panes, panes[0]], from, 1, rise, 3.2, 0.55);
      }
      return g + floors * rise - 1.1 + parapet;
    };
    // ---- the main building: three storeys, the dome over the hub, a white barrel beside it, panels on every wing
    { const g = heightAt(11020, 13870), plan = round(STAR, 3.4), top = banded(plan, g, 3, 4.5, 1.4);
      for (const [p, u] of PANELS) { prism(ccw(offset(ccw(p), 0.9)), top, top + 0.25, plain(0xd9d6ce, 0x8d9296)); solar(p, top, u, 2.3); }
      const d: P = [11019.3, 13877.5]; turn(...d, [[top, 6.4], [top + 1.4, 6.4]], WHITE);
      turn(...d, [[top + 1.4, 5.4], [top + 2.6, 5.2], [top + 3.7, 4.4], [top + 4.6, 3.1], [top + 5.1, 1.7], [top + 5.3, 0.4]], 0xbfd6e0, Tex.LEAD); turn(...d, [[top + 5.3, 1], [top + 5.9, 0.8], [top + 6.3, 0.15]], WHITE);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832; box(d[0] + Math.cos(a) * 5.9, d[1] + Math.sin(a) * 5.9, [-Math.sin(a), Math.cos(a)], 1.5, 0.2, top + 0.2, top + 1.3, plain(BLUE, BLUE, { airy: true, neon: 0xffd48a })); }
      prism(ccw([[11001.6, 13892.2], [11006, 13883.8], [11023, 13892.6], [11018.8, 13901]]), top, top + 1, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.62, wc: WHITE, rc: 0xfbfaf6 });
      // air handlers, ducts and the dark skylight south of the dome, little penthouses
      plant(ccw([[11008, 13868], [11027, 13876], [11042, 13858], [11020, 13844]]), top, 20, 3101);
      for (const [a, b] of [[[11012, 13866], [11024, 13852]], [[11016, 13869], [11028, 13855]], [[11028, 13866], [11036, 13857]]] as [P, P][]) rod(a, top + 0.9, b, top + 0.9, 0.5, 0xc3c8ca);
      box(11033, 13846.5, unit([11030, 13842], [11036, 13853]), 11, 2.6, top, top + 0.5, plain(0x4b5568, 0x39445a));
      for (const [x, y, l, w] of [[11031, 13870, 8, 6], [11005, 13874, 5, 4], [11031, 13886, 6, 5]]) box(x, y, [0.9, 0.44], l, w, top, top + 2.4, plain(WHITE, ROOF));
      // the south doors in their recess, a canopy over them
      prism(rect([10996, 13867], [0.9, 0.42], 9, 2.4), g + 3.2, g + 3.6, plain(WHITE)); box(10996, 13868, [0.9, 0.42], 5, 0.4, g, g + 3, plain(0x26323d, 0x26323d, { neon: 0xffe2a8 })); }
    // ---- the laboratory block: two storeys under the same brims, rounded stair ends to the north, planted terraces to the south
    { const g = heightAt(10966, 13826), top = banded(round(LAB, 5), g, 2, 4.8, 1.5), n = left(LAB_U), mid: P = [10966.7, 13826.4], at = (a: number, c: number): P => [mid[0] + LAB_U[0] * a + n[0] * c, mid[1] + LAB_U[1] * a + n[1] * c];
      prism(rect(at(10, 1), LAB_U, 19, 18), top, top + 1.8, plain(WHITE, ROOF)); solar(rect(at(10, 1), LAB_U, 18, 16), top + 1.8, [0.9, 0.44], 2.3);
      for (const [a, c, l, w] of [[-9, -8.5, 30, 9], [-19, 6, 10, 14]]) solar(rect(at(a, c), LAB_U, l, w), top, [0.9, 0.44], 2.3);
      plant(rect(at(-8, 4), LAB_U, 18, 14), top, 16, 3102);
      for (const e of [-7, 6]) { const q = at(26.5, e); prism(ccw(arc(q, 5, 0, 340, 18)), g - 1, g + 4.2, { wall: Wall.GLASS, wc: DARK, rc: ROOF }); prism(ccw(arc(q, 5.8, 0, 340, 18)), g + 4.2, g + 5, plain(WHITE, ROOF)); }
      // the southern end: three planted terraces between white kerbs, steps down the middle
      for (const [c, w] of [[-8, 11], [8, 11]]) { const q = at(-28, c); prism(rect(q, LAB_U, 5.4, w), g - 0.6, g + 1.6, plain(WHITE, 0xd9d2c4)); box(...q, LAB_U, 3.4, w - 2, g + 1.6, g + 1.9, plain(0x8a4a3a, 0x9a5240)); for (let k = -2; k <= 2; k++) bush(...at(-28, c + k * 1.7), 0.6, 3110 + k + Math.round(c), g + 1.9); }
      for (let k = 0; k < 4; k++) box(...at(-29 - k * 0.9, 0), LAB_U, 0.9, 3.6, g, g + 1.6 - k * 0.4, plain(0xd9d4ca)); }
    // ---- the low hall north of it: planted banks for walls, a whole roof of panels, white stairs at both ends
    { const g = heightAt(10940, 13879), u = unit([10934, 13861.9], [10958, 13874.1]);
      prism(SUNHALL, g - 0.8, g + 4.2, { wall: Wall.PLAIN, wc: 0x6f9a48, rc: ROOF }); prism(offset(SUNHALL, 0.5), g + 4.2, g + 4.9, plain(WHITE, ROOF)); solar(offset(SUNHALL, -0.4), g + 4.9, u, 2.2);
      box(10946.5, 13868.3, u, 9, 0.4, g, g + 2.8, plain(0x39505c, 0x39505c, { neon: 0xffd48a }));
      for (const [q, e] of [[[10926.5, 13869], -1], [[10955, 13887], 1]] as [P, number][]) for (let k = 0; k < 6; k++) box(q[0] - u[1] * e * 0.9 + u[0] * (k - 3) * 1.1 * e, q[1] + u[0] * e * 0.9 + u[1] * (k - 3) * 1.1 * e, u, 1.1, 2.6, g, g + 3.6 - k * 0.55, plain(0xf0ede6, 0xd9d4ca)); }
    // ---- the big hall: seven shallow barrels of sheet side by side, pale and grey by turns
    { const [w, n, south] = HALL, along = unit(w, south), across = unit(w, n), len = Math.hypot(south[0] - w[0], south[1] - w[1]), wid = Math.hypot(n[0] - w[0], n[1] - w[1]), g = heightAt(10865, 13785);
      const at = (a: number, c: number): P => [w[0] + along[0] * a + across[0] * c, w[1] + along[1] * a + across[1] * c];
      const bays: [number, number][] = [[0.13, 0xeceeec], [0.27, 0xb4c4cc], [0.38, 0x929ea4], [0.52, 0xc3d0d6], [0.64, 0x98a6ae], [0.78, 0xbccad2], [1, 0xa3bac8]];
      let from = 0; for (const [to, rc] of bays) { const p = ccw([at(0, from * wid), at(len, from * wid), at(len, to * wid), at(0, to * wid)]); prism(p, g - 0.6, g + 4.8, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.28, wc: 0xd9dcda, rc }); from = to; }
      for (let k = 0; k < 3; k++) box(...at(len + 0.2, wid * (0.22 + k * 0.28)), across, 4, 0.3, g, g + 3.6, plain(0x59636a, 0x59636a)); }
    // ---- the red barrel: a long vault on low white walls, its doors to the south, gear lying before them
    { const g = heightAt(10898, 13802), u = unit([10879.8, 13820.9], [10903, 13776]), n = left(u);
      prism(RED, g - 0.6, g + 3.6, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.46, wc: 0xece8df, rc: 0x9c3b46 });
      box(10910.2, 13779.6, n, 6, 0.5, g, g + 3.8, plain(0x3f4a52, 0x3f4a52)); box(10910.3, 13779.3, n, 0.3, 0.6, g, g + 3.8, plain(0xd9dcdb));
      for (const [x, y, c] of [[10922, 13784, 0xe9b83c], [10926, 13789, 0x7a4a34], [10916, 13773, 0xd9d4ca]]) box(x, y, u, 2.6, 1.6, heightAt(x, y), heightAt(x, y) + 1.4, plain(c)); }
    // ---- the service yard: long sheds round it, machines, stacks, a tractor
    /** A shed with a gabled roof: the first two corners are a long side. */
    const gabled = (p: P[], wall: number, rise: number, wc: number, rc: number) => {
      const [a, b, c, d] = p, g = heightAt(...a), m: P = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], k: P = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
      for (const half of [[a, b, k, m], [m, k, c, d]]) { const q = ccw(half), o = half[0] === a ? a : d, far = half[0] === a ? d : a, u = unit(a, b), v = left(u), side = (far[0] - o[0]) * v[0] + (far[1] - o[1]) * v[1] > 0 ? 1 : -1, w = Math.abs((far[0] - o[0]) * v[0] + (far[1] - o[1]) * v[1]) / 2, px = (v[0] * side * rise) / w, py = (v[1] * side * rise) / w;
        prism(q, g - 0.6, g + wall + rise, { wall: Wall.PLAIN, roof: Roof.SEAM, plane: [px, py, g + wall - px * o[0] - py * o[1]], wc, rc }); }
      return g;
    };
    gabled([[11085, 13927], [11124, 13944.5], [11120.5, 13953], [11081, 13935.5]], 3, 1, 0xb9b4a8, 0x8f918a);
    gabled([[11095.5, 13904], [11084.5, 13930.5], [11093, 13933.5], [11100.8, 13906]], 3.2, 1, 0xe9e7e0, 0xeceeee);
    gabled([[11115, 13908], [11142, 13920], [11133.5, 13938], [11107, 13926.5]], 4.2, 1.8, 0x8d9aa0, 0xb6c6ce);
    gabled([[11122, 13884.5], [11151.5, 13896.5], [11146.5, 13908.5], [11118.5, 13898]], 3.4, 1.6, 0x9a8e78, 0xbfb094);
    gabled([[11064.4, 13925.4], [11066.8, 13911.3], [11076.4, 13912.9], [11074, 13927]], 2.8, 0.8, 0xe6e4de, 0xf2f3f0);
    gabled([[11132.5, 13946.5], [11149, 13955.5], [11146, 13960.5], [11129.5, 13951]], 2.6, 0.7, 0xb9a89a, 0x8e3f4a);
    prism(ccw([[11154, 13949.5], [11174, 13957], [11167.5, 13968], [11148, 13960.5]]), heightAt(11160, 13958) - 0.5, heightAt(11160, 13958) + 2.6, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.55, wc: 0xe4ddcd, rc: 0xded5c0 });
    for (const [x, y, l, w, h, wc, rc] of [[11082.6, 13913.5, 8.6, 5, 2.8, 0xe4e4de, 0xf4f4f0], [11115, 13877, 9, 6, 2.6, 0xe4e4de, 0xf0f1ee], [11151.5, 13933, 6, 5, 2.6, 0xdfe6ea, 0x6a94b8]]) box(x, y, [0.42, -0.91], l, w, heightAt(x, y) - 0.4, heightAt(x, y) + h, { roof: Roof.METAL, wc, rc });
    { const z = heightAt(11124, 13953); turn(11124, 13953, [[z, 2.1], [z + 2.4, 2.1], [z + 2.8, 0.6]], 0x2f62b0); turn(11081, 13918, [[z, 1.3], [z + 2.6, 1.3], [z + 2.9, 0.3]], 0xd9dcdb); turn(11072.5, 13931, [[z, 1.2], [z + 2, 1.2], [z + 2.3, 0.3]], 0x8a5a42); }
    for (let k = 0; k < 34; k++) { const x = 11152 + hash(k, 3121) * 22 - (k % 3) * 1.5, y = 13898 + hash(k, 3122) * 30; if (y < 13892 + (x - 11150) * 0.4 || !clear(x, y, 1)) continue; const z = heightAt(x, y); box(x, y, [0.92, 0.39], 1.2 + hash(k, 3123) * 2.4, 0.5 + hash(k, 3124), z, z + 0.25 + hash(k, 3125) * 0.8, plain([0xa8987c, 0x8d8a84, 0xb9a88e, 0x6e6258][k % 4])); }
    /** A farm tractor. */
    const tractor = (q: P, u: P, c: number) => { const z = heightAt(...q), at = (a: number): P => [q[0] + u[0] * a, q[1] + u[1] * a]; box(...at(0.7), u, 2, 1, z + 0.6, z + 1.4, plain(c)); box(...at(-0.7), u, 1.4, 1.6, z + 0.9, z + 2.6, { wall: Wall.GLASS, wc: c, rc: c }); for (const [a, r] of [[-0.8, 0.85], [1.3, 0.5]]) for (const e of [-0.9, 0.9]) box(q[0] + u[0] * a - u[1] * e, q[1] + u[1] * a + u[0] * e, u, r * 2, 0.45, z, z + r * 2, plain(0x23282e)); };
    tractor([11144, 13879.5], [0.92, 0.39], 0xc8372d); tractor([11136, 13966], [-0.92, -0.39], 0x2f6fae); tractor([11158, 13940], [0.4, -0.92], 0x3f8f4a);
    for (let k = 0; k < 7; k++) { const t = k / 6, x = 11098 + t * 10.5 + 1.6, y = 13899 - t * 22; tree([x, y], 0.9, "cypress", 3130 + k, 3.4); }
    // ---- the old institute by the gate: two long white houses under tiles, their annexes and porches
    gabled(OLD_A, 5.4, 2.4, WHITE, TILES); gabled(OLD_B, 4.6, 2.2, WHITE, 0xac5236);
    for (const [p, n] of [[OLD_A, 7], [OLD_B, 12]] as [P[], number][]) { const u = unit(p[0], p[1]), v = left(u), g = heightAt(...p[0]), l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
      for (let k = 0; k < n; k++) { const t = ((k + 0.5) / n) * l, x = p[0][0] + u[0] * t - v[0] * 0.12, y = p[0][1] + u[1] * t - v[1] * 0.12; for (let f = 0; f < 2; f++) box(x, y, u, 1.7, 0.2, g + 1 + f * 2.2, g + 2.2 + f * 2.2, plain(0x46586a, 0x46586a, hash(k, f, n) < 0.35 ? { neon: 0xffd48a } : {})); }
      for (const t of [0.25, 0.7]) { const x = p[0][0] + u[0] * l * t + v[0] * 7, y = p[0][1] + u[1] * l * t + v[1] * 7; box(x, y, u, 0.8, 0.8, g + 5.5, g + 8.4, plain(0xe9e4da, 0x6d6862)); } }
    // the porch with its columns and the red board over the door
    { const u = unit(OLD_A[0], OLD_A[1]), v = left(u), c: P = [11046, 13965], g = heightAt(...c); prism(rect([c[0] + v[0] * -1.6, c[1] + v[1] * -1.6], u, 10, 3.2), g + 3.2, g + 3.6, plain(WHITE, 0xd9d4ca)); for (let k = -2; k <= 2; k++) rod([c[0] + u[0] * k * 2.3 - v[0] * 3, c[1] + u[1] * k * 2.3 - v[1] * 3], g, [c[0] + u[0] * k * 2.3 - v[0] * 3, c[1] + u[1] * k * 2.3 - v[1] * 3], g + 3.3, 0.16, WHITE);
      s.board(c[0] - v[0] * 3.3, c[1] - v[1] * 3.3, g + 3.6, "BATEM", 0.8, WHITE, 0xc8372d); for (const e of [-6.6, 6.6]) turn(c[0] + u[0] * e - v[0] * 2.6, c[1] + u[1] * e - v[1] * 2.6, [[g, 0.25], [g + 1.4, 0.2], [g + 1.6, 1.3], [g + 2.6, 1.4], [g + 3.4, 0.5]], 0xc0398f); }
    gabled([[11069, 13940], [11087.5, 13944], [11081.5, 13958.5], [11064, 13954.6]], 3.2, 0.7, WHITE, 0xf0efea);
    gabled([[11105.5, 13972], [11121, 13975.5], [11116.5, 13986], [11101, 13981]], 2.6, 0.6, 0xe9e4da, 0xecebe4);
    for (const [x, y, l] of [[11078, 13984.5, 9], [11088, 13979, 8]]) box(x, y, [0.45, -0.89], l, 3.6, heightAt(x, y) - 0.3, heightAt(x, y) + 2.4, { roof: Roof.VAULT, slope: 0.5, wc: 0xe6ecea, rc: 0xdfe6e4 });
    // ---- the glasshouses in the pines, inside their red steel frame
    { const p = ccw([[11054, 14009], [11068.5, 14014.5], [11071.5, 14006.5], [11057, 14001]]), g = heightAt(11062, 14008), o = offset(p, 1.3);
      prism(p, g - 0.4, g + 2.6, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: 0xd3e2e0, rc: 0xdce8e8 });
      for (let i = 0; i < 4; i++) { const a = o[i], b = o[(i + 1) % 4]; for (let k = 0; k <= 3; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / 3, a[1] + ((b[1] - a[1]) * k) / 3]; rod(q, g, q, g + 4.4, 0.1, 0x9a4236); } rod(a, g + 4.4, b, g + 4.4, 0.09, 0x9a4236); } }
    // nursery rows of young plants in the garden behind the gate
    for (let j = 0; j < 3; j++) for (let k = 0; k < 11; k++) { const x = 11016 + k * 2.6 - j * 1.4, y = 14012 + k * 1.02 - j * 4.2; if (x > 11010 && y < 14028 && clear(x, y, 0.8)) bush(x, y, j ? 0.65 : 0.85, 3140 + j * 20 + k); }
    for (let k = 0; k < 8; k++) box(11019 + k * 1.9, 13996.5 + k * 0.76, [0.93, 0.37], 1.4, 0.9, heightAt(11025, 14000), heightAt(11025, 14000) + 0.35, plain(k % 3 ? 0x8a4a3a : 0x5b8a45));
    // ---- the gate: two brown pylons with their boards and the guard's window, the white portal with the institute's name
    { const g = heightAt(...GATE), at = (a: number): P => [GATE[0] + ACROSS[0] * a, GATE[1] + ACROSS[1] * a];
      for (const e of [-1, 1]) prism(rect(at(e * 5.6), ACROSS, 5, 1.8), g - 0.4, g + 4.2, plain(0x74432f, 0x5f3626));
      for (const e of [-1, 1]) prism(rect([at(e * 5.6)[0] + 0.36, at(e * 5.6)[1] - 0.93], ACROSS, 2.8, 0.2), g + 1.2, g + 3.4, plain(WHITE));
      box(at(-4.2)[0] + 0.44, at(-4.2)[1] - 1.1, ACROSS, 2, 0.2, g + 1.5, g + 2.7, plain(0x26323d, 0x26323d, { neon: 0xffe2a8 }));
      s.board(...at(5.6), g + 4.2, "BATEM", 0.7, 0xc8372d, WHITE);
      for (const e of [-9.2, 9.2]) box(...at(e), ACROSS, 0.6, 0.8, g, g + 6, plain(WHITE));
      prism(rect(at(0), ACROSS, 19, 0.8), g + 5.6, g + 7.6, { wall: Wall.PLAIN, wc: WHITE, rc: ROOF, sign: { text: "BATI AKDENIZ", colours: [0x23364f], cell: 0.3, rise: 0.3, left: 2.8, up: 0.25 } });
      for (const e of [-9.6, 9.6]) s.lamp(at(e), 4); }
    // the close-grown stone pines of the southern stand
    for (let j = 0; j < 14; j++) for (let k = 0; k < 24; k++) { const x = 10672 + k * 6.2 + (j & 1) * 3 + hash(k, j, 3190) * 2, y = 13690 + j * 5.6 + hash(k, j, 3191) * 2; if (inside(PINES, x, y)) tree([x, y], 2.9 + hash(k, j, 3192), "pine", 3200 + j * 30 + k); }
    for (let j = 0; j < 13; j++) for (let k = 0; k < 17; k++) { const x = 11046 + k * 6.6 + (j & 1) * 3.3 + hash(k, j, 3193) * 2.4, y = 13984 + j * 6 + hash(k, j, 3194) * 2.4; if (inside(WOOD, x, y) && !(x > 11050 && x < 11076 && y > 13996 && y < 14020)) tree([x, y], 3 + hash(k, j, 3195) * 1.2, hash(k, j, 3196) < 0.7 ? "pine" : "leaf", 3600 + j * 20 + k); }
    // ---- staff houses under the pines: tiled hips, chimneys, a porch
    for (const [i, h] of HOUSES.entries()) { const p = ccw(h), m = centroid(p), g = heightAt(...m), u = unit(h[0], h[3]), v = left(u);
      prism(p, g - 0.6, g + 3.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.46, wc: i % 3 === 1 ? WHITE : CREAM, rc: [TILES, 0xa44e36, 0xbc6040][i % 3] });
      box(m[0] + u[0] * 2.5, m[1] + u[1] * 2.5, u, 0.7, 0.7, g + 4.4, g + 6.6, plain(0xe9e4da, 0x6d6862));
      for (const a of [-4.4, 0, 4.4]) { const x = m[0] + u[0] * a + v[0] * -5.7, y = m[1] + u[1] * a + v[1] * -5.7; box(x, y, u, 1.6, 0.2, g + (a ? 1 : 0), g + 2.4, plain(a ? 0x46586a : 0x7a4a30, 0x46586a, i % 3 === 0 && a > 0 ? { neon: 0xffd48a } : {})); }
      if (i < 5) prism(rect([m[0] - u[0] * 10.4, m[1] - u[1] * 10.4], u, 3.2, 5.6), g - 0.4, g + 2.5, { wall: Wall.PLAIN, roof: Roof.METAL, wc: WHITE, rc: 0xe3e2dc }); }
    box(10760, 13812, [0.8, -0.6], 7, 3, heightAt(10760, 13812), heightAt(10760, 13812) + 1.1, plain(0x2f62b0, 0x3a74c4));
    // ---- the front: flags on the middle island, the clipped shrubs of the lawns
    flags([[10993, 13913], [11002, 13917.4]], 3, [0xf4f4f0, 0xc8372d, 0xf4f4f0]);
    for (const [x, y, r] of [[10974, 13907, 1.4], [11024, 13930, 1.5], [11000, 13916, 1.1], [11008, 13919, 0.9], [10996, 13908, 0.9], [10988, 13913, 1], [11012, 13924, 0.8], [11072, 13884, 1.2], [11084, 13873, 1], [11090, 13862, 1.3], [11068, 13894, 0.8], [10983, 13854, 1.2], [11026, 13828, 1.4], [11056, 13840, 1.1], [11062, 13886, 1.2]]) bush(x, y, r, Math.round(x + y));
    // young trees along the road by the fields and before the halls, shrubs down the lanes' middle
    walk(SOUTH.slice(1), 6.5, 2, (x, y, dx, dy) => { const q: P = [x + dy * 5.6, y - dx * 5.6]; if (x < 11178) tree(q, 1.1, "leaf", Math.round(q[0]), 2.6); });
    walk([[10899, 13837], [10928, 13781]], 4.2, 1, (x, y) => tree([x, y], 0.8, "cypress", Math.round(x * 3), 3));
    walk([[10926.5, 13842], [10948, 13788]], 5, 1, (x, y) => bush(x, y, 0.9, Math.round(x + y)));
    // ---- the summit's police and shuttle base: coaches down the western lane and in the yard, patrol cars with their lights by the wings
    { const u: P = unit([10916, 13848], [10944, 13782]); for (let k = 0; k < 5; k++) { const t = 9 + k * 13.6, x = 10916 + u[0] * t, y = 13848 + u[1] * t; coach(x, y, u, 11.6, k === 3 ? 0x2f5f9e : 0xf4f5f3); } }
    for (let k = 0; k < 3; k++) coach(11160 + k * 6.2, 13912 + k * 2.6, [-0.39, 0.92], k === 2 ? 7 : 11.6, 0xf4f5f3);
    for (const [x, y] of [[10985, 13908], [10998, 13893], [10903, 13892]]) coach(x, y - 0.5, [0.9, 0.44], 6.4, 0xf4f5f3);
    /** A police car: white, a blue and red bar on its roof. */
    const patrol = (x: number, y: number, u: P, k: number) => { car(x, y, u, k, 0xf4f4f2); const z = heightAt(x, y), v = left(u); for (const [e, c] of [[-0.3, 0x2f5fd8], [0.3, 0xd8342f]]) box(x + v[0] * e, y + v[1] * e, v, 0.6, 0.35, z + 1.55, z + 1.8, plain(c, c, { neon: c })); };
    for (let k = 0; k < 5; k++) patrol(11051 - k * 0.6 + (k > 2 ? 1 : 0), 13903.5 - k * 5.6, [-0.42, 0.9], 3150 + k);
    for (let k = 0; k < 4; k++) patrol(10972 + k * 6, 13920 + k * 2.9, [-0.42, 0.9], 3160 + k);
    patrol(11009, 13999, [0.37, -0.93], 3170); car(11064, 13857, [0.42, -0.9], 3171, 0xc8372d);
    for (let k = 0; k < 6; k++) car(11076 + k * 2.9, 13950 - k * 0.2 - 14 + k * 1.2, [-0.4, 0.92], 3180 + k);
    for (const [x, y] of [[11005, 14012], [10997, 14011], [11044, 13916], [11042, 13913], [10982, 13916], [10984, 13917], [10968, 13876], [10934, 13852], [10936, 13850], [11058, 13907], [11150, 13916], [11147, 13913], [11022, 13944]]) person(x, y, Math.round(x * 7 + y));
  },
};
