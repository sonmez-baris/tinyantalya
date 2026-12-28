// The Green Zone's north-east at COP31: the Congress Centre with the emblem on its drum, its colonnade wing, the palm garden, the ministry's operation centre,
// the three thematic hub halls, the car park, drives, protocol road and north-eastern gate. Read off satellite images of summer 2026, the aerial photograph and drone pictures of November 2026.
import { ccw } from "../craft.ts";
import { type P, SUN } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { curve, left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf2f1ed, MEMBRANE = 0xefede7, RED = 0xc2262c, GREEN = 0x3f9f6f, SLATE = 0x3b5360;
/** A point so many metres along `u` and to its left. */
const go = ([x, y]: P, u: P, a: number, b = 0): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b];

// ---- the Congress Centre: the drum (middle of its foot, half-axes at foot and top), the lower roof round it, the colonnade wing south of it
const DRUM: P = [10834, 14472], FOOT = [45.5, 37.5], TOP = [40.5, 34], DRUM_Z = 12.5, DRUM_H = 12;
const LOW: P[] = ccw([[10815, 14439], [10823, 14432], [10834, 14428], [10851, 14426], [10866, 14429], [10877, 14436], [10886, 14446], [10891, 14457], [10896, 14469], [10902, 14476], [10909, 14481], [10919, 14484], [10934, 14491], [10922, 14516], [10910, 14542], [10874, 14525], [10852, 14513], [10834, 14515], [10822, 14514], [10803, 14507], [10794, 14500], [10787, 14493], [10784, 14480], [10785, 14469], [10790, 14458], [10796, 14450], [10805, 14444]]);
/** The colonnade's south front from west to east, and its back under the glass of the hall. */
const FRONT: P[] = [[10764, 14455], [10772, 14443], [10781, 14433], [10796, 14421], [10810, 14413], [10826, 14409], [10840, 14408], [10853, 14409], [10864, 14411.5], [10881, 14417], [10896, 14425], [10908, 14437], [10917, 14449], [10926, 14461], [10932, 14473]];
const BACK: P[] = [[10930, 14482], [10919, 14481], [10909, 14479], [10898, 14472], [10890, 14456], [10880, 14441], [10868, 14433], [10851, 14430], [10835, 14432], [10824, 14435], [10815, 14442], [10805, 14447], [10796, 14453], [10789, 14461], [10777, 14467], [10767, 14463]];
/** The emblem in squares: navy, blue, red tulip, green leaves. */
const EMBLEM = ["...nnnn...", ".nnbbnrr..", "nnbbnrrrn.", "nbbnnrrrbb", "bbnnbgrrbn", "bnnbbgrbbn", "nbbbggbbnn", ".nbggbbnn.", "..gggggn..", "...ggg...."];
const INK: Record<string, number> = { n: 0x1e2a6e, b: 0x2a78c8, r: 0xd5262e, g: 0x1f9a55 };
/** What the inks shine like once the projectors are on them at night. */
const LIT: Record<number, number> = { 0x1e2a6e: 0x4668e0, 0x222a66: 0x5f86f2, 0x2a6fbf: 0x49a6ff, 0x2a78c8: 0x52b4ff, 0x2e8b4a: 0x4fd27c, 0x1f9a55: 0x3fd98a, 0xd5262e: 0xff4a42 };
const GLYPH: Record<string, string> = { C: "### #.. #.. #.. ###", O: "### #.# #.# #.# ###", P: "### #.# ### #.. #..", "3": "### ..# .## ..# ###", "1": ".#. ##. .#. .#. ###", T: "### .#. .#. .#. .#.", U: "#.# #.# #.# #.# ###", R: "##. #.# ##. #.# #.#", K: "#.# #.# ##. #.# #.#", I: "# # # # #", Y: "#.# #.# .#. .#. .#.", E: "### #.. ##. #.. ###", A: ".#. #.# ### #.# #.#", N: "#.# ### ### #.# #.#", L: "#.. #.. #.. #.. ###" };

// ---- the palm garden: its curved wall, the western edge, the axis the palms follow
const RING: P[] = [[10953, 14476], [10962, 14479.5], [10971, 14480], [10980, 14478], [10990, 14473], [10998.5, 14465.5], [11004, 14456], [11006, 14444], [11005.5, 14433], [11001, 14424], [10996, 14418], [10990, 14413.5]];
const RINGWEST: P[] = [[10971, 14413], [10964, 14416], [10953, 14421], [10943, 14431], [10938.5, 14444], [10938.5, 14458], [10943, 14471]];
const AXIS0: P = [10922, 14534], AXIS1: P = [10978.5, 14411], AXIS = unit(AXIS0, AXIS1), ACROSS = left(AXIS), AXISL = Math.hypot(AXIS1[0] - AXIS0[0], AXIS1[1] - AXIS0[1]);

// ---- the ministry's operation centre: west wing round a small court, three halls with solar roofs, the gallery before them, the east wing round a garden court
const WWING: P[] = ccw([[10934.3, 14539.3], [10949, 14509.5], [10954, 14521], [10949, 14528.6], [10946, 14535.5], [10958, 14541.5], [10953, 14523], [10962, 14528], [10966, 14554.5]]);
const BLOCKS: { p: P[]; solar: P[] }[] = [
  { p: ccw([[10967, 14554], [10991, 14543], [10977, 14510], [10953, 14521]]), solar: [[10970, 14542.6], [10981, 14538], [10973.6, 14520], [10963, 14524.6]] },
  { p: ccw([[10995.7, 14542.6], [11020, 14531.5], [11005.5, 14498], [10981, 14508.6]]), solar: [[10999, 14530.5], [11009.5, 14526], [11002.5, 14508], [10992, 14512.5]] },
  { p: ccw([[11024, 14530], [11049, 14519], [11035, 14485], [11010.7, 14496]]), solar: [[11028, 14518], [11038.5, 14513.5], [11031, 14495.5], [11020.5, 14500]] },
];
const GALLERY: P[] = ccw([[10953, 14520], [11034, 14485.5], [11031.5, 14474], [11024, 14473.5], [10949, 14509.5]]);
const ENORTH: P[] = ccw([[11030, 14531], [11090, 14509], [11080, 14496], [11072, 14501], [11049, 14511.5], [11047, 14519]]);
const ESOUTH: P[] = ccw([[11035, 14485], [11037, 14485], [11048, 14480.7], [11055, 14485.7], [11053, 14488.6], [11060, 14497], [11072, 14501], [11080, 14496], [11046, 14468.5], [11044, 14466], [11031, 14474]]);

// ---- the hub halls: south corner, unit along the front, length and depth, along which side the middle seam runs
const HU: P = [0.874, 0.486];
const HALLS: { s: P; u: P; l: number; w: number; seam: "u" | "v"; name: string }[] = [
  { s: [11036.7, 14596.7], u: HU, l: 110, w: 61, seam: "u", name: "HUB 1" },
  { s: [11125, 14542], u: HU, l: 85, w: 82, seam: "u", name: "HUB" },
  { s: [11195.5, 14445], u: HU, l: 62, w: 111, seam: "v", name: "HUB" },
  { s: [11108.4, 14450.4], u: [0.762, 0.647], l: 29.4, w: 36.4, seam: "v", name: "" },
];

// ---- the north: protocol road (two carriageways), the drive with its median, the path behind the ministry, the car park and its tree strips
const ROAD_S: P[] = [[10834, 14615], [10894, 14639], [11073, 14710], [11112, 14720], [11124, 14718]], ROAD_N: P[] = [[11122, 14735], [11110, 14731], [10838, 14626]];
const ROAD_W: P[] = [[10705, 14566], [10770, 14592], [10838, 14621]], MEDIAN: P[] = [[10842, 14622], [10894, 14644], [11073, 14715], [11106, 14726]];
const DRIVE_N: P[] = [[10826, 14592], [10831, 14572], [10845, 14561], [10858, 14560.5], [10892, 14573], [10933, 14586], [10960, 14590.5], [10990, 14592.5], [11028, 14589], [11055, 14581], [11083, 14569], [11108, 14553], [11129, 14538], [11144, 14523], [11157, 14510], [11171, 14491], [11184, 14468], [11193, 14446], [11200, 14438], [11212, 14437]];
const DRIVE_S: P[] = [[10742, 14511], [10759, 14511], [10781, 14518], [10824, 14535], [10874, 14556], [10909, 14570], [10949, 14581], [11003, 14584], [11037, 14578], [11060, 14570], [11083, 14560.5], [11101, 14549], [11117, 14537], [11134, 14521], [11148, 14507], [11163, 14486], [11176, 14464], [11180, 14452]];
const PATH_M: P[] = [[10770, 14477], [10779, 14497], [10800, 14517], [10850, 14537], [10889, 14548], [10921, 14558.5], [10959, 14563], [10993, 14562], [11032, 14555], [11072, 14539], [11104, 14514], [11129, 14486], [11150, 14455]];
const WAVE: P[] = [[10949, 14491], [10961, 14489], [10972, 14491], [10985, 14485], [10997, 14477], [11008, 14466], [11011, 14452], [11014, 14440], [11011, 14426], [11004, 14415], [10996, 14406]];
const CARPARK: P[] = ccw([[10857, 14598], [10868, 14570], [10892, 14577], [10933, 14590], [10971, 14596], [11005, 14596], [11036, 14591], [11037, 14597], [11008, 14650], [10996, 14655], [10923, 14625]]);
const STRIPS: [P, P][] = [[[10866.5, 14597], [10873, 14581]], [[10881, 14601], [10889.5, 14585]], [[10898, 14609], [10907, 14586]], [[10915, 14615], [10924, 14590]], [[10931, 14622], [10938, 14595]], [[10950, 14630], [10956, 14597]], [[10969, 14636], [10972.5, 14599]], [[10991, 14643], [10986.5, 14600]], [[11010, 14636], [11005, 14603]]];
/** Ground paved for the summit round the halls, and in front of the congress centre. */
const APRON: P[] = ccw([[11006, 14652], [11036, 14592], [11080, 14566], [11112, 14545], [11140, 14520], [11163, 14486], [11190, 14447], [11250, 14446], [11250, 14478], [11232, 14515], [11218, 14546], [11208, 14575], [11188, 14602], [11170, 14630], [11160, 14655], [11138, 14668], [11128, 14690], [11118, 14712], [11100, 14711], [11036, 14692]]);
const BUSES: P[] = ccw([[10722, 14530], [10748, 14501], [10766, 14480], [10780, 14505], [10800, 14525], [10852, 14556], [10826, 14568], [10826, 14612], [10705, 14562]]);
const PLAZA: P[] = ccw([[10900, 14479], [10919, 14484], [10934, 14492], [10946, 14486], [10943, 14471], [10938.5, 14458], [10938.5, 14444], [10943, 14431], [10953, 14421], [10965, 14415], [10990, 14413], [10990, 14420], [10886, 14420], [10900, 14430], [10912, 14442], [10919, 14458], [10918, 14472]]);
/** The security fence with its banners along the north and east. */
const FENCE: P[][] = [[[10703, 14577], [10859, 14638], [11035, 14707], [11104, 14735]], [[11104, 14719], [11109, 14702]], [[11127, 14706], [11150, 14683], [11170, 14658], [11194, 14628], [11214, 14592], [11233, 14546], [11245, 14513], [11257, 14478], [11260, 14444]]];

/** The drum's surface at a bearing (degrees from east) and a height over its foot. */
function skin(deg: number, z: number, out = 0): { p: P; u: P } {
  const t = z / DRUM_H, a = FOOT[0] + (TOP[0] - FOOT[0]) * t, b = FOOT[1] + (TOP[1] - FOOT[1]) * t, r = (deg * Math.PI) / 180;
  return { p: [DRUM[0] + (a + out) * Math.cos(r), DRUM[1] + t + (b + out) * Math.sin(r)], u: unit([0, 0], [-a * Math.sin(r), b * Math.cos(r)]) };
}
function congressCentre(s: Stage) {
  const { prism, turn, box, rod, board, slats, heightAt, plain, rooms, palm, tree, person, on } = s, g = heightAt(...DRUM), z0 = g + DRUM_Z;
  // ---- the hall under the drum: two storeys of glass behind a red roof edge, a brown base under the eastern wing
  const glass = offset(LOW, -1), base: P[] = ccw([[10897, 14471], [10909, 14481], [10919, 14483], [10931, 14490], [10909, 14539], [10877, 14523], [10884, 14482]]);
  prism(glass, g - 1, g + 11, { wall: Wall.CURTAIN, wc: 0xa8836c, rc: WHITE, floor: 3.6 });
  prism(base, g - 1, g + 5, { wall: Wall.PIERS, wc: 0x9a7a62, rc: WHITE, floor: 4 });
  prism(LOW, g + 10.8, z0, plain(RED, 0xeeede8));
  const south: P[] = [[10816, 14441], [10824, 14434.5], [10835, 14431], [10851, 14429], [10865, 14431.5], [10876, 14438], [10884, 14447], [10889, 14458], [10894, 14470], [10901, 14477.5], [10909, 14483], [10919, 14486], [10930, 14491]];
  walk(south, 4.6, 1, (x, y, dx, dy) => { if (!on([x, y])) return; box(x, y, [dx, dy], 0.4, 0.4, g + 6.2, g + 10.8, plain(WHITE)); box(x + dx * 2.3, y + dy * 2.3, [dx, dy], 4.6, 0.6, g + 6.2, g + 7.3, plain(0xc79a6a, 0xd8b183)); });
  rooms(south, g + 6.6, 2, 1.9, 4.2, 0.9);
  // at night the red edge of the roof is washed with light
  walk(LOW.slice(0, 13), 2.4, 1, (x, y, dx, dy) => { if (on([x, y])) box(x + dy * 0.2, y - dx * 0.2, [dx, dy], 2.3, 0.2, g + 11.3, g + 12, plain(RED, RED, { neon: 0xd0343c })); });
  for (const [x, y] of [[10903, 14478.5], [10914, 14483.5], [10926, 14489.5]] as P[]) box(x, y, [0.9, 0.44], 1.1, 1.1, g, g + 10.8, plain(WHITE));
  // the flat roof east of the drum: round skylights, a joint, plant
  for (const [x, y, r] of [[10905.4, 14518, 2.1], [10898.6, 14524.6, 1], [10902.6, 14523.4, 1], [10900.4, 14518.6, 1], [10907, 14512, 1], [10913.1, 14511.7, 2.3], [10907, 14505, 2.3], [10913.4, 14505, 1.1], [10913.4, 14498.3, 4]]) { turn(x, y, [[z0, r], [z0 + 0.3, r]], 0xcfceca); turn(x, y, [[z0 + 0.3, r - 0.35], [z0 + 0.45, r * 0.5]], 0xf4f3ef); }
  { const a: P = [10880, 14520.5], b: P = [10900.5, 14476]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), 49, 0.35, z0, z0 + 0.15, plain(0xc9c8c3)); }
  for (const [x, y] of [[10884, 14522], [10888, 14519], [10880, 14516], [10892, 14528]] as P[]) box(x, y, [0.9, 0.42], 2.4, 1.6, z0, z0 + 1.3, plain(0xb9bec1, 0xd9dcdb));
  // ---- the drum: white ribbed walls leaning in, a flat roof with its seams
  // rings of short facets; each ledge takes the tone of the wall under it, so that the slope reads smooth
  for (let k = 0; k < DRUM_H; k++) for (let d = 0; d < 360; d += 8) {
    const a = skin(d, k).p, b = skin(d + 8, k).p, u = unit(a, b), light = u[1] * SUN[0] - u[0] * SUN[1], seen = u[0] > 0;
    prism([a, b, skin(d + 8, k, -3).p, skin(d, k, -3).p], z0 + k, z0 + k + 1.02, plain(0xf0efeb, !seen ? 0xdddcd8 : light > 0.6 ? 0xf7f6f2 : light > 0.2 ? 0xe6e5e1 : light > -0.12 ? 0xd4d3d0 : 0xa3abbd));
  }
  prism(Array.from({ length: 45 }, (_, i) => skin(i * 8, DRUM_H).p), z0 + DRUM_H - 0.6, z0 + DRUM_H + 0.02, plain(0xf0efeb, 0xf5f4f0));
  for (let d = 184; d <= 356; d += 6) if (d < 252 || d > 318) rod(skin(d, 0, 0.15).p, z0, skin(d, DRUM_H, 0.15).p, z0 + DRUM_H, 0.17, 0xd4d5d3);
  const roof = z0 + DRUM_H + 0.04;
  for (const l of [[[10797.6, 14482.6], [10813, 14458]], [[10816.4, 14482.4], [10825, 14460.7]], [[10832.9, 14482.4], [10841, 14464.6]], [[10822, 14505], [10829.7, 14493.6]], [[10838, 14505.7], [10829.3, 14493.6]], [[10845, 14503.6], [10848.6, 14476.4]], [[10858, 14499], [10867, 14468.9]], [[10828.6, 14494], [10835.7, 14482.2]], [[10832.9, 14482.4], [10860.7, 14469], [10874, 14467]], [[10802, 14454.3], [10813, 14458], [10825, 14460.7], [10841, 14464.6], [10860.7, 14469]], [[10813, 14458], [10806.4, 14449.6]], [[10825, 14460.7], [10815, 14444.6]], [[10841, 14464.6], [10830.7, 14439.5]], [[10860.7, 14469], [10849.7, 14441.7]], [[10803, 14494], [10829.3, 14494]]] as P[][])
    for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.55, roof, roof + 0.22, plain(0xd3d6d8)); }
  // ---- the summit's emblem on the south-eastern face: the tulip in its globe, COP31 TÜRKİYE ANTALYA; lit at night
  const R = 42, lead = -77 - (18 / R) * 57.3, dot = (at: number, w: number, z: number, h: number, c: number) => { const { p, u } = skin(lead + (at / R) * 57.3, z, 0.3); box(...p, u, w + 0.04, 0.3, z0 + z, z0 + z + h, plain(c, c, { neon: LIT[c], bright: true })); };
  EMBLEM.forEach((row, j) => [...row].forEach((q, i) => { if (q !== ".") dot((i + 0.5) * 1.12, 1.12, 0.9 + (9 - j) * 1.12, 1.14, INK[q]); }));
  const word = (text: string, x: number, z: number, w: number, h: number, gap: number, colours: number[]) => { let at = x; [...text].forEach((ch, n) => { const rows = GLYPH[ch].split(" "); rows.forEach((row, j) => [...row].forEach((q, i) => { if (q === "#") dot(at + (i + 0.5) * w, w, z + (4 - j) * h, h + 0.02, colours[n % colours.length]); })); at += (rows[0].length + gap) * w; }); };
  word("COP31", 13, 7.1, 1.2, 1, 1, [0x2a6fbf, 0x2a6fbf, 0x2a6fbf, 0x2e8b4a, 0x2e8b4a]);
  word("TURKIYE", 13, 3, 0.91, 0.66, 1, [0x222a66]);
  for (const at of [3.6, 5.3, 16.5]) dot(13 + (at + 0.5) * 0.91, 0.7, 6.4, 0.45, 0x222a66);
  word("ANTALYA", 13, 0.2, 0.69, 0.46, 2, [0x222a66]);
  // ---- behind: the white pergola over the northern entrance and the block beside it
  slats([[10836.5, 14528], [10861, 14537], [10869, 14519.5], [10844, 14517]], 8, 0xf1f0ea, 2.4);
  prism(ccw([[10836, 14508], [10847, 14508], [10861, 14515], [10857, 14521], [10836, 14522]]), g - 1, g + 9, { wall: Wall.CURTAIN, wc: 0x9aa4aa, rc: 0xa9adae });
  // ---- the colonnade wing: restaurants behind red-and-white columns, a roof garden over them
  const H = 6.2, mid = (p: P, d: number) => go(p, unit(p, DRUM), d), foot = ccw([...FRONT, ...BACK]), rear = FRONT.map(p => mid(p, 3.2));
  prism(ccw([...rear, ...BACK]), g - 1, g + H - 0.9, { wall: Wall.MALL, wc: 0x6d7276, rc: WHITE, floor: 4, shop: true });
  prism(foot, g + H - 0.9, g + H, plain(SLATE, 0xdcd8ce));
  walk(FRONT.map(p => mid(p, 0.5)), 5.4, 2, (x, y, dx, dy) => { if (!on([x, y])) return; const u: P = [dx, dy]; box(x, y, u, 1, 1, g, g + H - 0.9, plain(0xfaf8f2, 0xfaf8f2, { neon: 0xb9a27c })); box(x, y, u, 1.16, 1.16, g, g + 1.5, plain(RED)); box(x, y, u, 1.16, 1.16, g + H - 1.6, g + H - 0.9, plain(RED)); });
  rooms(rear, g + 0.4, 2, 2.5, 3.8, 0.7);
  walk(FRONT.map(p => mid(p, 0.4)), 2.2, 0, (x, y, dx, dy) => { if (!on([x, y])) return; rod([x, y], g + H, [x, y], g + H + 1.1, 0.07, 0xf4f2ec); rod([x, y], g + H + 1.1, [x + dx * 2.2, y + dy * 2.2], g + H + 1.1, 0.06, 0xf4f2ec); });
  const lawns: P[][] = [curve([[10771, 14456], [10781, 14440], [10795, 14429], [10791, 14442], [10782, 14452]], 4), curve([[10815, 14421], [10830, 14416.5], [10846, 14416], [10840, 14422], [10826, 14424]], 4), curve([[10870, 14421], [10885, 14425], [10899, 14435], [10890, 14437], [10880, 14430]], 4), curve([[10903, 14452], [10912, 14450], [10915, 14461], [10911, 14472], [10903, 14466]], 4)];
  for (const p of lawns) prism(p, g + H, g + H + 0.16, plain(0x6f9a4a, 0x7fae55));
  for (const [x, y] of [[10783, 14445], [10830, 14420], [10840, 14419], [10888, 14431], [10909, 14459], [10910, 14466]] as P[]) if (on([x, y])) box(x, y, [1, 0.3], 1.6, 1.2, g + H, g + H + 0.8, plain(0x44703a, 0x5b8f45));
  for (const [x, y] of [[10801, 14426], [10868, 14421]] as P[]) box(x, y, unit([x, y], [x + 1, y + 0.2]), 3.4, 3.4, g + H, g + H + 3.2, plain(0x8a6b55, 0x6f5a4a));
  // benches and low lights along the roof walk, people taking the view
  walk(FRONT.map(p => mid(p, 3.4)), 13, 7, (x, y, dx, dy, at) => { if (!on([x, y])) return; box(x, y, [dx, dy], 2.6, 0.8, g + H, g + H + 0.5, plain(0xa98763, 0xc4a077)); person(x + dx * 3, y + dy * 3 + 1, 7120 + Math.round(at)); });
  // the stair that climbs to the roof garden, the name on the fascia
  box(10845, 14406, [1, 0], 7, 2.6, g - 0.5, g + 4, plain(RED, 0xd9d5cc));
  for (let k = 0; k < 8; k++) box(10849.3 + k * 0.7, 14405.6, [1, 0], 0.72, 2, g - 0.5, g + 4 - k * 0.5, plain(0xe9e6de, 0xf6f4ee));
  board(10822, 14406.6, g + H - 1.6, "CONVENTION CENTER", 1, 0xf6f8fa, SLATE);
  // pines at the western end, the tall palms where the wing meets the garden
  for (const [x, y] of [[10768, 14470], [10774, 14478], [10779, 14468]] as P[]) tree([x, y], 2.6, "pine", Math.round(x + y));
  for (let k = 0; k < 9; k++) palm([10925 - k * 1.2 - (k % 2) * 3, 14476 - k * 6.2], 9 + hash(k, 7102) * 2, 7110 + k);
}

/** The garden's lawn: its ring of paving lies round it. */
const LAWNS: P[] = [...RING, ...RINGWEST].map(([x, y]): P => [10972 + (x - 10972) * 0.84, 14448 + (y - 14448) * 0.84]);

/** The curved wall of the garden, its sculptures and the palms along the axis. */
function palmGarden(s: Stage) {
  const { box, turn, heightAt, palm, lamp, on, plain, crowd, person } = s;
  walk(RING, 2, 1, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [dx, dy], 2.1, 0.9, z - 0.5, z + 2.2, plain(0xe9e6de, 0xf6f4ee)); box(x + dy * 1.1, y - dx * 1.1, [dx, dy], 2.1, 1.3, z - 0.5, z + 0.5, plain(0x6c7b80, 0x8a9a9e)); });
  walk(RINGWEST, 2, 1, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 2.1, 0.6, heightAt(x, y) - 0.5, heightAt(x, y) + 0.45, plain(0xd9d4c8, 0xeae6dc)); });
  // two white figures on the eastern lawn
  for (const [x, y, h] of [[10987, 14452, 4.4], [10981, 14433, 3.4]]) { const z = heightAt(x, y); turn(x, y, [[z, 1.2], [z + 0.5, 1.1]], 0xbfbab0); turn(x, y, [[z + 0.5, 0.4], [z + h * 0.55, 0.75], [z + h * 0.8, 0.28], [z + h, 0.6], [z + h + 0.4, 0.12]], 0xf6f5f1); }
  // low clipped rows across the western lawn
  for (const e of [-10.5, -14.5, -18.5, -22.5]) walk([go(AXIS0, AXIS, 56, e), go(AXIS0, AXIS, 120, e)], 2, 1, (x, y) => { if (on([x, y]) && inside(LAWNS, x, y)) box(x, y, AXIS, 2.05, 1.1, heightAt(x, y), heightAt(x, y) + 0.45, plain(0x3f6e31, 0x558a3e)); });
  // the plaza between the colonnade and the garden: the yellow stand, parasols, planters
  { const z = heightAt(10943, 14478); box(10943, 14478, [0.42, -0.91], 5, 3, z, z + 3, plain(0xf2c230, 0xf7d455)); }
  for (const [x, y, k] of [[10923, 14466, 0], [10928, 14453, 1], [10919, 14447, 2], [10928, 14434, 3], [10916, 14434, 4], [10936, 14423, 5]]) { const z = heightAt(x, y); turn(x, y, [[z, 0.09], [z + 2.4, 0.09]], 0xe9e2d4); turn(x, y, [[z + 2.3, 2.2], [z + 2.5, 2.1], [z + 3.2, 0.12]], k % 2 ? 0x3f9f6f : 0xf6f5f1); person(x + 2, y - 1, 7230 + k); person(x - 2.2, y, 7240 + k); }
  for (let t = 4, k = 0; t < AXISL; t += 6.4, k++) {
    const q = go(AXIS0, AXIS, t), garden = q[1] < 14482;
    for (const e of garden ? [-6.4, -3.6, 3.6, 6.4] : [-4, 4]) palm(go(q, ACROSS, e), 8.4 + hash(k, Math.round(e * 3), 7201) * 2.2, 7200 + k * 5 + Math.round(e), 2.3);
    if (garden && k % 2) for (const e of [-2.4, 2.4]) lamp(go(q, ACROSS, e));
    if (k % 3 === 1) person(...go(q, ACROSS, (hash(k, 7202) - 0.5) * 3), 7210 + k);
  }
  crowd(PLAZA, 46, 7220);
}

/** The ministry's operation centre. */
function operations(s: Stage) {
  const { prism, box, rod, board, heightAt, plain, palm, tree, flags, rooms, crowd } = s, g = heightAt(11005, 14510), wall = { wall: Wall.RIBBON, wc: 0xf3f1eb, rc: 0xbfc1bf, floor: 3.7 };
  prism(WWING, g - 1, g + 8, wall);
  for (const p of [ENORTH, ESOUTH]) prism(p, g - 1, g + 8, { ...wall, rc: 0xb4b6b4 });
  prism(GALLERY, g - 1, g + 7.6, { ...wall, rc: 0xaeb0ae });
  // the raised halls, their solar roofs, the plant in the gaps between them
  for (const { p, solar } of BLOCKS) {
    prism(p, g - 1, g + 11, { wall: Wall.RIBBON, wc: 0xf3f1eb, rc: 0xdedcd5, floor: 3.7 });
    prism(ccw(solar), g + 11.8, g + 12.1, { roof: Roof.PANEL, wc: 0x7d868b, rc: 0x2f3d5c });
  }
  for (const [a, b] of [[[10992, 14541], [10979, 14511]], [[11021, 14529], [11008, 14499]]] as [P, P][]) for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; box(x + 1.4, y, unit(a, b), 2.8, 2.2, g + 8, g + 9.6 + (k % 2) * 0.5, plain(0xc9ced1, 0xeef0ef)); }
  prism(ccw([[10965, 14544.5], [10991, 14543], [11020, 14531.5], [11030, 14531], [11047, 14519], [11024, 14530], [10995, 14543], [10980, 14547]]), g - 1, g + 7.8, { ...wall, rc: 0xbfc1bf });
  // joints of the gallery roof, the north annexes
  for (let k = 1; k < 12; k++) { const t = k / 12, a: P = [10953 + 81 * t, 14520 - 34.5 * t], b: P = [10949 + 75 * t, 14509.5 - 36 * t]; box((a[0] + b[0]) / 2 + 1.6, (a[1] + b[1]) / 2, unit(b, [a[0] + 3, a[1]]), 11, 0.3, g + 7.6, g + 7.75, plain(0xd7d8d4)); }
  for (const [x, y, l] of [[10978, 14553.5, 14], [11004, 14543, 16]]) box(x, y, [0.906, -0.423], l, 4.5, g - 1, g + 4.2, plain(0xeceae4, 0xc4c5c3));
  // the south front: columns along the gallery, the entrance under its canopy, the name, flags before it
  walk([[10949.5, 14508.8], [11023.6, 14473]], 5.2, 2, (x, y) => box(x, y - 0.7, [0.9, -0.43], 0.5, 0.5, g - 0.5, g + 7.6, plain(0xf8f6f0)));
  rooms([[10949, 14509], [11024, 14473]], g + 0.6, 2, 3.7, 4.2, 0.5);
  box(10987, 14489, [0.9, -0.434], 14, 5, g + 3.6, g + 4.1, plain(0xf6f4ee, 0xd9d6cd));
  for (const e of [-6, 6]) rod([10987 + e * 0.9 - 1, 14489 - e * 0.43 - 2.2], g - 0.2, [10987 + e * 0.9 - 1, 14489 - e * 0.43 - 2.2], g + 3.6, 0.16, 0xe9e7e1);
  board(10987, 14486, g + 4.2, "SIFIR ATIK", 2, 0xf6f8f6, GREEN);
  flags([[10956, 14500], [10978, 14489.5]], 7, [0xf4f4f0, 0x2c56a6, GREEN, 0xf4f4f0, GREEN]);
  // the courts
  for (const [x, y] of [[11050, 14505], [11057, 14503], [11064, 14501], [11045, 14497], [11050, 14492], [11042, 14490]] as P[]) if (hash(Math.round(x), Math.round(y), 7301) < 0.5) palm([x, y], 7 + hash(x, y, 7302) * 2.5); else tree([x, y], 2.6, "leaf", Math.round(x * 3 + y));
  for (const [x, y] of [[10949.5, 14535], [10952, 14538]] as P[]) tree([x, y], 1.7, "leaf", Math.round(x + y));
  crowd(ccw([[10952, 14507], [11024, 14472], [11018, 14466], [10948, 14501]]), 16, 7310);
}

/** A hall of white membrane: a roof of small peaks over a space frame, doors and green banners on the two fronts one sees. */
function hub(s: Stage, { s: a, u, l, w, seam, name }: (typeof HALLS)[number], seed: number) {
  const { prism, box, board, heightAt, plain, person, lamp } = s, v = left(u), at = (i: number, j: number): P => go(a, u, i, j), g = heightAt(...at(l / 2, w / 2)), h = 7.5;
  prism([a, at(l, 0), at(l, w), at(0, w)], g - 1, g + h, plain(MEMBRANE, 0xdcdad3));
  const nu = Math.round(l / 5.7), nv = Math.round(w / 5.7);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) prism(rect(at(((i + 0.5) * l) / nu, ((j + 0.5) * w) / nv), u, l / nu - 1.1, w / nv - 1.1), g + h, g + h + 0.06, { roof: Roof.HIP, slope: 0.13, wc: MEMBRANE, rc: 0xf7f6f1 });
  if (seam === "u") box(...at(l / 2, w / 2), u, l + 0.4, 0.55, g + h, g + h + 0.95, plain(0xc7c6c0, 0xd9d8d2)); else box(...at(l / 2, w / 2), v, w + 0.4, 0.55, g + h, g + h + 0.95, plain(0xc7c6c0, 0xd9d8d2));
  // the two southern fronts: seams in the cloth, glazed doors with a canopy, banners, a line of light under the eaves
  for (const [from, dir, len, out] of [[a, u, l, -1], [a, v, w, 1]] as [P, P, number, number][]) {
    const face = (t: number, d: number): P => go(from, dir, t, out * d);
    for (let t = 0.2; t < len; t += 5.7) box(...face(t, 0.12), dir, 0.3, 0.2, g, g + h, plain(0xd2cfc7));
    box(...face(len / 2, 0.15), dir, len, 0.24, g - 0.4, g + 0.5, plain(0x9da3a2));
    for (const t of [len * 0.28, len * 0.72]) { box(...face(t, 0.3), dir, 3.6, 0.3, g, g + 3, plain(0x34464f, 0x34464f, { neon: 0xe8c98e })); box(...face(t, 1.2), dir, 4.8, 2, g + 3.3, g + 3.55, plain(GREEN, 0xf2f1ec)); person(...face(t + 1.2, 2.6), seed + Math.round(t)); }
    for (const t of [3.4, len - 3.4]) { box(...face(t, 0.32), dir, 5, 0.24, g + 0.4, g + 5.4, plain(GREEN, 0x58b586, { neon: 0x2f9a6c })); box(...face(t, 0.46), dir, 3.6, 0.1, g + 3.4, g + 4.3, plain(0xf2f6f3, 0xf2f6f3, { neon: 0xdfeee6 })); }
    for (let t = 2; t < len - 1; t += 2.85) box(...face(t, 0.2), dir, 2, 0.12, g + h - 0.5, g + h - 0.2, plain(0xf6f4ee, 0xf6f4ee, { neon: 0x8fc4b4 }));
    for (let t = 9; t < len - 6; t += 19) lamp(face(t, 3.4));
  }
  if (name) board(...go(a, u, l * 0.5, -3), g + 3.6, name, 2, 0xf4f8f5, 0x2a7a57);
  // the air handlers that stand along the back
  for (let t = 8; t < l - 6; t += 17) { box(...at(t, w + 2.6), u, 5, 2.2, g - 0.3, g + 1.9, plain(0xc3cacd, 0xd9dcdb)); box(...at(t, w + 1.2), u, 0.9, 1.4, g + 1.2, g + 2.6, plain(0xb9bec1)); }
}

function north(s: Stage) {
  const { box, prism, rod, board, turn, heightAt, on, plain, car, lorry, coach, container, tree, palm, lamp, bush, person, crowd } = s, g = heightAt(10940, 14615);
  // ---- the car park: trees in strips, cars and minibuses beside them, containers and cabins of the summit's services
  STRIPS.forEach(([a, b], n) => {
    const u = unit(a, b), side = left(u), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 1.5, k = 0; t < len; t += 4.6, k++) tree(go(a, u, t), 1.9 + hash(n, k, 7401) * 0.8, hash(n, k, 7402) < 0.3 ? "pine" : "leaf", 7400 + n * 20 + k);
    for (const e of [-4.9, 4.9]) for (let t = 1.4, k = 0; t < len - 1; t += 2.7, k++) { const q = go(a, u, t, e), seed = 7500 + n * 40 + k * 2 + (e > 0 ? 1 : 0); if (on(q) && q[1] > 14584 + (q[0] < 10930 ? -8 : 0) && hash(seed, 7403) < 0.42) car(...q, e > 0 ? side : [-side[0], -side[1]], seed, hash(seed, 7404) < 0.5 ? 0xf4f4f2 : undefined); }
  });
  // the marquee with orange wings, the white one
  { const u = unit([10873, 14584.5], [10882, 14589]), c: P = [10880.5, 14581.5]; prism(rect(c, u, 5.6, 13), g - 0.5, g + 3.4, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: 0xf7f6f2 }); for (const e of [-4.6, 4.6]) prism(rect(go(c, u, e), u, 3.4, 14.5), g - 0.5, g + 2.8, plain(0xd9a060, 0xcf8a45)); }
  prism(ccw([[10992, 14601], [11001.5, 14600], [11003.5, 14615.5], [10994, 14616.5]]), g - 0.5, g + 3.6, { roof: Roof.TENT, slope: 0.42, wc: WHITE, rc: 0xf8f7f3 });
  for (let k = 0; k < 4; k++) for (let j = 0; j < 7; j++) box(10985 + j * 2.2 - k * 1.2, 14629 + k * 4.2 + j * 0.5, [0.25, 0.97], 3.2, 1.6, g, g + 1.5, plain(0xf0b92c, 0xf6cf57));
  for (let k = 0; k < 3; k++) box(10975.5 + k * 1.6, 14636 + k * 6.5, [0.25, 0.97], 6.2, 2.6, g - 0.3, g + 2.7, plain(0x2c4a72, 0x35557f));
  walk([[10866, 14600.5], [10923, 14621.5], [10966, 14638]], 3.6, 1, (x, y, dx, dy, at) => { if (hash(Math.round(at), 7405) < 0.72) container(x, y, [dx, dy], pick([0xf4f4f0, 0xe3e6e6, 0xdfe7e9, 0x3f9f6f], hash(Math.round(at), 7406))); });
  lorry(10962, 14594.5, [0.99, 0.08], 9, 0xf4f4f0); lorry(10981, 14595, [1, 0], 6, 0xb8493c); lorry(11055, 14592, [0.9, -0.44], 6, 0x2c6aa8);
  for (const q of [[10878, 14577], [10912, 14595], [10945, 14602], [10979, 14612], [11015, 14622], [10960, 14636]] as P[]) lamp(q, 8);
  // ---- the west: the shuttles' stand with its small trees, the grey lodge
  for (const [a, b] of [[[10716, 14546], [10812, 14586]], [[10722, 14528], [10806, 14564]]] as [P, P][]) walk([a, b], 8.6, 1, (x, y, _dx, _dy, at) => tree([x, y], 1.5, "leaf", 7600 + Math.round(at)));
  for (const [x, y, k] of [[10738, 14547, 0], [10753, 14553.5, 1], [10768, 14560, 2], [10752, 14534, 3], [10778, 14545, 4], [10790, 14570.5, 5], [10806, 14577, 6]]) coach(x, y, [0.92, 0.39], k % 3 === 2 ? 7 : 11.5, k % 2 ? 0xf4f4f2 : 0x3f9f6f);
  prism(rect([10821.5, 14559.5], [0.9, 0.42], 12, 8), g - 1, g + 4, { wall: Wall.PLAIN, wc: 0xbfc0bc, rc: 0x8d9296 });
  crowd(BUSES, 30, 7610);
  // ---- palms down the drive's median and lamps beside the path
  walk([[10862, 14556], [10892, 14567], [10933, 14580], [10970, 14586], [11010, 14586], [11050, 14577], [11083, 14565], [11115, 14543], [11150, 14511], [11170, 14482], [11185, 14452]], 8.5, 2, (x, y, _dx, _dy, at) => palm([x, y], 6.6 + hash(Math.round(at), 7620) * 1.4, 7620 + Math.round(at), 2.1));
  // ---- the protocol road: small trees and flags down its median
  walk(MEDIAN, 9, 3, (x, y, _dx, _dy, at) => { const k = Math.round(at / 9), z = heightAt(x, y); if (k % 2) { bush(x, y, 1.1, 7700 + k); return; } rod([x, y], z, [x, y], z + 8, 0.09, 0xd9dcdb); if (on([x, y])) box(x + 1.1, y, [1, 0], 2.1, 0.08, z + 6.3, z + 8, plain(pick([0xd5262e, 0x2c56a6, 0xf4f4f0, GREEN, 0xd5262e], hash(k, 7701)), WHITE, { airy: true })); });
  for (const [x, y, ux] of [[10903, 14641, 1], [11010, 14684, 1], [10972, 14676.5, -1]]) car(x, y, [0.93 * ux, 0.37 * ux], Math.round(x), ux > 0 ? 0x14171c : 0xf4f4f2);
  // ---- the north-eastern gate: a green arch over the way in, guard cabins, barriers, a screening tent
  { const a: P = [11111, 14701], b: P = [11126, 14709], u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m);
    for (const q of [a, b]) box(...q, u, 1, 1, z - 0.5, z + 6.4, plain(GREEN, 0x58b586));
    box(...m, u, 18, 0.7, z + 5.2, z + 6.6, plain(GREEN, 0x58b586, { airy: true }));
    board(m[0], m[1] - 0.8, z + 6.4, "GREEN ZONE", 2, 0xf6faf7, 0x2a7a57);
    for (const [q, e] of [[a, -2.8], [b, 2.8]] as [P, number][]) { const c = go(q, u, e); box(...c, u, 3.2, 3, z - 0.5, z + 2.8, plain(0xeceae4, GREEN)); box(c[0], c[1] - 1.6, u, 1.6, 0.1, z + 1.1, z + 2.1, plain(0x34464f, 0x34464f, { neon: 0xe8c98e })); }
    for (let k = 0; k < 8; k++) { const q = go(a, u, 2 + k * 0.85); box(...q, u, 0.86, 0.25, z + 0.9, z + 1.15, plain(k % 2 ? 0xf4f4f0 : RED)); }
    for (const e of [-1, 4, 13]) person(...go(a, u, e, -3), 7800 + e);
  }
  prism(rect([11093, 14709], [0.874, 0.486], 11, 6), g - 0.5, g + 3, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: 0xf8f7f3 });
  // ---- the fence: mesh 2.4 m high, strips of banners in the zone's green
  FENCE.forEach((l, n) => walk(l, 3, 1.5, (x, y, dx, dy, at) => { if (!on([x, y])) return; const z = heightAt(x, y), k = Math.round(at / 3); rod([x - dx * 1.5, y - dy * 1.5], z, [x - dx * 1.5, y - dy * 1.5], z + 2.4, 0.08, 0x59636a); for (const f of [0.4, 2.4]) rod([x - dx * 1.5, y - dy * 1.5], z + f, [x + dx * 1.5, y + dy * 1.5], z + f, 0.05, 0x59636a); box(x, y, [dx, dy], 2.8, 0.16, z + 0.7, z + 2, plain((k + n) % 5 === 4 ? 0xf2f6f3 : GREEN, 0x58b586, { airy: (k + n) % 5 === 2 })); }));
  // sentry posts and police vans on the eastern side, the totem that names the halls
  for (const [x, y] of [[11228, 14540], [11157, 14668]] as P[]) { const z = heightAt(x, y); box(x, y, [0.5, -0.87], 2.4, 2.4, z, z + 2.6, plain(0xeceae4, 0x2c56a6)); person(x - 2, y - 2, 7900 + Math.round(x)); car(x - 5, y - 7, [0.45, -0.89], Math.round(y), 0x2c56a6); }
  { const q: P = [11072, 14590], z = heightAt(...q); box(...q, [0.874, 0.486], 4, 0.6, z, z + 6, plain(GREEN, 0x58b586)); board(q[0], q[1] - 1.2, z + 3.4, "HUB", 2, 0xf6faf7, 0x2a7a57); turn(q[0] + 3.4, q[1] + 1, [[z, 0.2], [z + 5, 0.12]], 0xd9dcdb); lamp([q[0] - 4, q[1] - 2]); }
}

export const congress: Resort = {
  name: "congress", zone: ZONES.congress,
  lamps: [DRIVE_S.slice(1), WAVE, PATH_M.slice(2), [[10848, 14611], [10894, 14632], [11073, 14703]], [[11010, 14648], [11036, 14600], [11084, 14570], [11116, 14546], [11150, 14505], [11186, 14450]]],
  // no crowns of the satellite's in the car park (planted by hand), the palm garden and avenue, or round the congress centre
  tree: (x, y, r, k) => ((x > 10862 && x < 11014 && y > 14576 && y < 14596 + (x - 10860) * 0.4) || (x > 10930 && x < 11012 && y < 14482) || (x > 10900 && x < 10960 && y < 14540 && y > 14482) || (x > 10760 && x < 10925 && y > 14404 && y < 14535) ? null : k < 0.12 && r < 2.6 ? "palm" : k < 0.45 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.congress), C.LAWN);
    paint(APRON, C.CONCRETE); paint(PLAZA, C.KORDON); paint(BUSES, C.PLAZA); paint(CARPARK, C.PARKING);
    // the forecourt below the colonnade's eastern half, then behind the congress centre the yard and ramp
    paint(ccw([[10790, 14440], [10870, 14400], [10885, 14420], [10920, 14420], [10920, 14455], [10880, 14425], [10830, 14420]]), C.KORDON);
    paint(ccw([[10784, 14500], [10800, 14522], [10840, 14540], [10876, 14548], [10910, 14545], [10898, 14530], [10860, 14510], [10800, 14495]]), C.KORDON);
    way([[10770, 14474], [10781, 14492], [10796, 14509], [10820, 14519], [10836, 14524]], 6, C.TARMAC);
    // drives, paths and the protocol road
    way(ROAD_W, 9, C.CONCRETE); way(ROAD_S, 7, C.CONCRETE); way(ROAD_N, 7, C.CONCRETE); ring(Array.from({ length: 16 }, (_, k): P => [11129 + Math.cos(k * 0.3927) * 8, 14728 + Math.sin(k * 0.3927) * 8]), 4.6, C.CONCRETE);
    way([[11124, 14719], [11134, 14710], [11142, 14700]], 6, C.CONCRETE);
    way(DRIVE_N, 6, C.TARMAC); way(DRIVE_S, 5.4, C.TARMAC); way([[11118, 14710], [11112, 14699], [11108, 14690]], 7, C.CONCRETE);
    way(PATH_M, 4.6, C.KORDON); way([[10975, 14562], [10976, 14553]], 3, C.KORDON); way([[11067, 14476], [11079, 14463], [11083, 14447]], 2.6, C.KORDON);
    for (const [a, b] of STRIPS) { way([a, b], 4.2, C.SOIL); for (const e of [-1, 1]) { const u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0.1; t < len; t += 2.7) way([go(a, u, t, e * 2.4), go(a, u, t, e * 7)], 0.2, C.LINE); } }
    // the palm garden: a ring of paving, two lawns, the stepped walk between them
    paint(ccw([...RING, ...RINGWEST]), C.KORDON); paint(ccw(LAWNS), C.LAWN);
    way([go(AXIS0, AXIS, 4), go(AXIS0, AXIS, AXISL - 2)], 5.4, C.KORDON);
    for (let t = 56; t < AXISL - 6; t += 3.4) way([go(AXIS0, AXIS, t, -2.6), go(AXIS0, AXIS, t, 2.6)], 0.9, C.STEPS);
    way(WAVE, 4.2, C.KORDON);
    for (const q of [[10999, 14489], [11009, 14482], [11014, 14468]] as P[]) paint(curve([[q[0] - 4, q[1]], [q[0], q[1] - 3], [q[0] + 4, q[1]], [q[0], q[1] + 3]], 3), C.BEDS);
    // the ministry's forecourt and courts
    paint(ccw([[10948, 14508], [11024, 14472], [11020, 14466], [10945, 14501]]), C.KORDON);
    paint(ccw([[11037, 14485], [11049, 14480], [11072, 14501], [11049, 14512]]), C.LAWN); way([[11040, 14488], [11054, 14497], [11068, 14502]], 1.8, C.KORDON);
  },

  shapes(s) {
    congressCentre(s);
    palmGarden(s);
    operations(s);
    HALLS.forEach((h, i) => hub(s, h, 8000 + i * 100));
    s.crowd(APRON, 90, 8500);
    north(s);
  },
};
