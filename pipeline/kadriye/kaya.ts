// Kaya Belek Hotel: two long wings in a V under red tiles round a faceted tower block with solar panels and two domed turrets, the diamond pool
// with its bridge and island, the amphitheatre, the children's water park, clay courts, the white tents over the beach, its sunshades and the
// pier with its nine cabins. Measured off satellite images of autumn 2026 (roofs lean 0.18 m east and 0.75 m north for each metre of height);
// looks from the hotel's, operators' and guests' aerial, pool, facade and night photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WALL = 0xece0cc, WHITE = 0xf6f1e8, SHADE = 0xcdbda6, GLASS = 0x607077, TILE = 0xb06f5b, FLAT = 0xbcb6ac, RED = 0x8f2f39, TIMBER = 0x9a6b47, CANVAS = 0xf8f6f0, MAROON = 0x76454c, IRON = 0x45504c, BLUE = 0x5a7fae;

// ---- the hotel's own axes: `A` along the tower's front, `B` back towards the road, `O` the middle of its front
const O: P = [24242, 10914], A: P = [0.862, 0.507], B: P = [-0.507, 0.862];
const ab = (a: number, b: number): P => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];

// ---- the building's feet
const NORTH: P[] = [[24255.5, 10925.7], [24321, 10888.6], [24330.7, 10905.5], [24265.5, 10942.6]];
const NORTH_END: P[] = [[24320, 10887.6], [24331.5, 10882], [24343, 10899.5], [24331.5, 10906]];
const WEST: P[] = [[24202.4, 10832], [24223.4, 10832], [24223.4, 10912], [24202.4, 10912]];
const TOWER: P[] = [[24223.4, 10909.5], ab(-16, 5), ab(-9, 0), ab(9, 0), ab(16, 5), [24255.5, 10925.7], [24265.5, 10942.6], [24241, 10953], [24202.5, 10929], [24202.4, 10912]];
/** The tower's front bay, three facets from the western turret to the eastern. */
const BAY: P[] = [ab(-16, 5), ab(-9, 0), ab(9, 0), ab(16, 5)];
/** The restaurant and its terrace in front of the bay. */
const TERRACE1: P[] = [ab(-18, 2.5), ab(-11, -10), ab(11, -10), ab(18, 2.5), ab(16, 5), ab(9, 0), ab(-9, 0), ab(-16, 5)];
const TURRETS: P[] = [ab(-17, 5), ab(17, 5)];
/** The low glazed wings at the foot of the two wings' inner faces. */
const BOW_WEST: P[] = [[24223.4, 10845], [24230.5, 10845], [24234, 10850], [24234, 10860], [24230.5, 10866], [24223.4, 10866]];
const BOW_NORTH: P[] = [[24286, 10908.3], [24288.5, 10899], [24295, 10895], [24300, 10888.5], [24308, 10886.5], [24313, 10894], [24311, 10896.5], [24290, 10908]];

// ---- the pool: a diamond with its points to the hotel and the sea, a bridge across the other two
const PA: P = [24273, 10862.5], PB: P = [24316, 10838], PC: P = [24316, 10789.5], PD: P = [24273, 10814];
const POOL: P[] = [PD, PC, PB, PA];
const ISLAND: P[] = [[24279.6, 10824.6], [24282.9, 10830.6], [24284.6, 10830.7], [24286.1, 10827], [24291.8, 10830], [24292.3, 10833.2], [24298.2, 10834.6], [24299.1, 10832.9], [24301.1, 10833], [24301.3, 10834.6], [24308, 10834.9], [24311.6, 10833.9], [24309.3, 10828.2], [24305.7, 10827.5], [24305.1, 10825.4], [24308.7, 10822.3], [24293.6, 10815.9], [24290.7, 10818.4], [24282.9, 10816.4], [24281.2, 10819.3]];
/** The pale paving round the pool and the square east of it. */
const POOL_DECK: P[] = [[24268.4, 10871], [24281, 10868], [24296, 10871], [24303, 10858], [24310, 10854], [24319, 10843], [24331, 10849], [24346, 10856], [24356, 10846], [24356, 10830], [24350, 10822], [24338, 10824], [24330, 10820], [24330, 10800], [24331, 10787], [24320, 10776], [24304, 10778], [24287, 10793], [24276, 10801], [24267, 10800], [24261, 10806], [24261, 10818], [24268, 10820], [24269, 10830], [24260, 10844], [24260, 10854], [24268, 10863]];
/** The red-leaved hedges that wind round the western half of the paving. */
const HEDGES: P[][] = [
  [[24260, 10874], [24269, 10878], [24282, 10876], [24292, 10877], [24303, 10876], [24307, 10866], [24312, 10855], [24305, 10857], [24297, 10871], [24282, 10868], [24269, 10871]],
  [[24267, 10873], [24262, 10857], [24253, 10851], [24253, 10844], [24261, 10833], [24261, 10822], [24255, 10816], [24260, 10810], [24261, 10818], [24268, 10820], [24269, 10830], [24260, 10844], [24260, 10854], [24268, 10863], [24268, 10870]],
];
/** The terrace with tables below the pool bar. */
const CAFE: P[] = [[24310, 10778], [24332, 10779], [24333, 10762], [24322, 10757], [24311, 10764]];
/** The pool bar at the seaward point: its pale flat roof and the chequered lattice round it. */
const BAR: P[] = ccw([[24308.4, 10794], [24310.5, 10796.3], [24323.4, 10795.6], [24323.4, 10786.7], [24313.7, 10781.7], [24305.5, 10785.2]]);
const LATTICE: P[] = [[24303, 10781.7], [24309.4, 10792.4], [24324, 10797], [24330.6, 10796.4], [24330.6, 10783.4], [24323.4, 10777], [24309.4, 10777]];
/** The open lawn behind the beach, where only a few trees stand. */
const LAWN: P[] = [[24349, 10765], [24366, 10758], [24398, 10766], [24424, 10773], [24446, 10780], [24456, 10796], [24424, 10798], [24396, 10798], [24368, 10801], [24356, 10796]];
/** The two blocks of dark blue sunshades still up on the beach. */
const SHADES: P[][] = [
  [[24327.5, 10713], [24338, 10721], [24361, 10711], [24357, 10698], [24346, 10696.5], [24336, 10700]],
  [[24378, 10743], [24390, 10749], [24401, 10729], [24391, 10716], [24382, 10718]],
];

// ---- the tents over the beach: eleven peaks of canvas, along the shore and up towards the hotel
const TU: P = [0.845, 0.535], TV: P = [-0.535, 0.845], TO: P = [24340, 10745.5];
const tent = (a: number, b: number): P => [TO[0] + TU[0] * a + TV[0] * b, TO[1] + TU[1] * a + TV[1] * b];
const TENTS: P[] = [[-15, 4], [-7, 4], [8.2, 4], [16.2, 3.6], [-15, -3.8], [-7, -3.8], [8.2, -3.8], [16.2, -3.8], [-7.6, -11.6], [0.2, -11.6], [8, -11.6]].map(([a, b]) => tent(a, b));
const TENT_DECK: P[] = [tent(-19.5, 8), tent(-8, 9), tent(-4, 13.5), tent(5, 13.5), tent(10, 9), tent(20.5, 8), tent(20.5, -8), tent(13, -18), tent(-12, -18), tent(-19.5, -8)];

// ---- the water park
const AQUA: P[] = [[24399, 10850], [24412, 10847], [24431, 10843], [24446, 10856], [24460, 10830], [24453, 10815], [24438, 10806], [24420, 10804], [24404, 10806], [24397, 10813], [24403, 10828]];
const ellipse = ([x, y]: P, ra: number, rb: number, u: P, n = 24): P[] => Array.from({ length: n }, (_, k): P => { const t = (k / n) * 6.2832, c = Math.cos(t) * ra, s = Math.sin(t) * rb; return [x + u[0] * c - u[1] * s, y + u[1] * c + u[0] * s]; });
const BIG: P = [24446, 10832.5], BIG_U: P = [0.35, -0.94];
const KIDNEY: P[] = [[24416.6, 10817], [24420.5, 10819.5], [24426, 10818.5], [24425.6, 10812], [24421, 10808.6], [24419.6, 10810], [24422, 10813], [24420, 10815], [24417, 10813.5]];
const CLUB: P[] = [[24414.8, 10867.7], [24430.5, 10844.2], [24445.5, 10855.6], [24431.2, 10878]];

// ---- the clay courts, block by block, and the courts in them: middle, along which they run
const BLOCKS: P[][] = [
  [[24350.4, 10958.9], [24369, 10936.4], [24393.9, 10953.2], [24375.7, 10977.9]], [[24375.7, 10932], [24390.7, 10905], [24417.9, 10923.6], [24397, 10948.6]],
  [[24338, 10887], [24361, 10866.5], [24391, 10897], [24368, 10919]], [[24408.6, 10905.7], [24428, 10882], [24440, 10892], [24421, 10915]],
];
const CLAY_COURTS: [P, P][] = [
  [[24365.9, 10951.9], [0.6, -0.8]], [[24378.6, 10961.3], [0.6, -0.8]], [[24388.6, 10920], [0.6, -0.8]], [[24402.4, 10930.4], [0.6, -0.8]],
  [[24372.6, 10901.6], [0.72, -0.69]], [[24357.4, 10885.6], [0.72, -0.69]], [[24424.3, 10898.8], [0.64, -0.77]],
];
/** The two older, darker courts beside the water park, and the green fenced field. */
const DARK_EAST: P[] = [[24433.6, 10882], [24449, 10853], [24458, 10858.6], [24442, 10888]];
const DARK_SOUTH: P[] = [[24453.6, 10844], [24470.7, 10818], [24484, 10823], [24466.4, 10852]];
const FIELD: P[] = [[24361, 10866], [24377, 10854], [24398, 10877], [24391, 10895]];

// ---- the road side and the beach
const PARKING: P[] = [[24196, 10968], [24210, 10961], [24226, 10961], [24237, 10969], [24240, 10982], [24232, 10990], [24224, 11001], [24216, 11000], [24214, 10984], [24196, 10978]];
const FENCE: P[] = [[24372, 10987], [24447.4, 10891.6], [24487.4, 10818], [24521.4, 10765]];
const SAND: P[] = [[24306, 10722], [24322, 10722], [24331, 10722], [24362, 10720], [24375, 10747], [24395, 10755], [24405, 10762], [24425, 10770], [24447, 10773], [24450, 10785], [24462, 10797], [24478, 10812], [24488, 10818], [24522, 10765], [24545, 10742], [24545, 10720], [24330, 10618], [24315, 10690]];
const WOODS: P[] = [[24186, 11022], [24260, 11006], [24371, 10988], [24350, 10962], [24346, 10935], [24338, 10912], [24332, 10907], [24266, 10944], [24244, 10960], [24240, 10990], [24224, 11002], [24196, 11004]];

/** Where people walk: their middles and widths. */
const WAYS: [P[], number, number][] = [
  [[[24245.5, 10903], [24258, 10885], [24272.6, 10863]], 5.4, C.KORDON],
  [[[24240.5, 10901], [24240, 10860], [24239.5, 10815]], 3.6, C.KORDON],
  [[[24239.5, 10815], [24250, 10805], [24262, 10796], [24284, 10779], [24300, 10770], [24322, 10761], [24326, 10758]], 3, C.KORDON],
  [[[24256, 10910], [24278, 10900], [24310, 10883], [24340, 10868], [24356, 10860], [24378, 10851], [24388, 10862], [24399, 10874], [24405, 10878]], 3.4, C.KORDON],
  [[[24378, 10851], [24400, 10850], [24414, 10848]], 3, C.KORDON],
  [[[24202, 10812], [24188, 10826], [24188, 10896], [24194, 10930], [24196, 10962]], 2.4, C.PAVE],
  [[[24331, 10758], [24352, 10770], [24362, 10790], [24372, 10800], [24380, 10806]], 2, C.KORDON],
  [[[24368, 10920], [24390, 10895], [24404, 10886]], 3, C.GRAVEL],
  [[[24295, 10744], [24306, 10724], [24314, 10704], [24326, 10690]], 4, C.PAVE],
];
const nearWay = (x: number, y: number) => WAYS.some(([l, w]) => l.some((a, i) => { if (!i) return false; const b = l[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < w / 2 + 0.8; }));
/** Nothing grows of itself on any of these. */
const BUILT: P[][] = [NORTH, NORTH_END, WEST, [[24200, 10813], [24226, 10813], [24226, 10832], [24200, 10832]], TOWER, TERRACE1, BOW_WEST, BOW_NORTH, POOL_DECK, CAFE, TENT_DECK, AQUA, CLUB, PARKING, FIELD, DARK_EAST, DARK_SOUTH, ...BLOCKS,
  arc([24378, 10826], 22, 0, 345, 24), [[24346, 10824], [24364, 10822], [24378, 10818], [24382, 10838], [24364, 10848], [24348, 10845]], [[24390, 10841], [24414, 10840], [24415, 10866], [24392, 10868]],
  [[24227, 10815], [24238, 10815], [24238, 10898], [24227, 10898]], [[24210, 10946], [24234, 10946], [24234, 10966], [24210, 10966]], [[24234, 10948], [24268, 10948], [24268, 10984], [24234, 10984]]];

/** A wing's face: a balcony with its glass door to every room, floor over floor. The open air lies on the right of p → q. */
const balconies = (s: Stage, p: P, q: P, z: number, floors: number, windows = true, bay = 3.7) => {
  const u = unit(p, q), o: P = [u[1], -u[0]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / bay)), w = l / n;
  const at = (t: number, v: number): P => [p[0] + u[0] * t + o[0] * v, p[1] + u[1] * t + o[1] * v];
  for (let k = 0; k < n; k++) for (let f = 0; f < floors; f++) {
    const y = z + f * 3.1;
    if (windows) s.box(...at((k + 0.5) * w, 0.07), u, w * 0.62, 0.14, y + 0.2, y + 2.35, s.plain(GLASS));
    s.prism(ccw([at(k * w + 0.3, 0), at(k * w + 0.75, 1.2), at(k * w + w - 0.35, 1.2), at(k * w + w - 0.3, 0)]), y - 0.15, y + 0.95, s.plain(f % 2 ? WHITE : 0xf1ebdf, 0xd9cfbe, { bright: true }));
  }
};
/** Plain windows along a face, one row to a floor. */
const windows = (s: Stage, p: P, q: P, z: number, floors: number, rise: number, bay = 3.4, wide = 0.5) => {
  const u = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / bay)), w = l / n;
  for (let k = 0; k < n; k++) for (let f = 0; f < floors; f++) s.box(p[0] + u[0] * (k + 0.5) * w + u[1] * 0.06, p[1] + u[1] * (k + 0.5) * w - u[0] * 0.06, u, w * wide, 0.14, z + f * rise + 0.7, z + f * rise + 2.3, s.plain(GLASS));
};
/** A square pyramid of canvas or tiles on four posts. */
const peak = (s: Stage, q: P, u: P, side: number, h: number, colour: number, slope = 0.6, post = WHITE) => {
  const z = s.heightAt(...q);
  s.prism(rect(q, u, side, side), z + h, z + h + 0.3, { roof: Roof.PYRAMID, slope, wc: colour, rc: colour, airy: true });
  for (const c of rect(q, u, side - 0.5, side - 0.5)) s.rod(c, z, c, z + h, 0.12, post);
};

export const kaya: Resort = {
  name: "Kaya Belek", zone: ZONES.kaya,
  decks: [
    { p: ccw([[24196, 10990], [24196, 10808], [24250, 10790], [24300, 10772], [24360, 10778], [24420, 10796], [24466, 10808], [24484, 10822], [24446, 10890], [24372, 10982], [24290, 10998]]), z: 6.6, out: 16 },
    { p: ccw(TENT_DECK), z: 4.2, out: 6 },
  ],
  pools: [
    { p: POOL, rim: 0.8 },
    { p: ellipse(BIG, 11.6, 7.6, BIG_U), c: C.AZURE, rim: 0.8 }, { p: ellipse([24417.9, 10822], 5, 5, [1, 0]) }, { p: ellipse([24431.2, 10822.9], 7.6, 6.4, [0.6, -0.8]), rim: 0.8 }, { p: curve(KIDNEY, 3), c: C.AZURE },
  ],
  courts: [
    ...CLAY_COURTS.map(([at, u]) => ({ kind: "tennis" as const, at, u, l: 26, w: 13, round: C.CLAY, inner: C.CLAY, fence: 0 })),
    { kind: "tennis", at: [24445.8, 10870.4], u: [0.48, -0.877], l: 28, w: 10.6, round: C.DECK, inner: C.DECK, fence: 0 },
    { kind: "tennis", at: [24468.7, 10834.6], u: [0.52, -0.85], l: 28, w: 13, round: C.BARK, inner: C.BARK, fence: 0 },
    { kind: "volley", at: [24368.4, 10716.6], u: [0.45, -0.89], l: 17, w: 10.5 },
  ],
  edges: [
    { l: FENCE, kind: "fence", h: 2.4, c: 0x4a5450 }, { l: FENCE.map(([x, y]): P => [x - 1.8, y - 1.2]), kind: "hedge", h: 1.9, w: 1.7 },
    { l: [[24478.5, 10812], [24493, 10780]], kind: "fence", h: 1.6, c: 0x7a6a52 },
    ...BLOCKS.map(p => ({ l: [...p, p[0]], kind: "fence" as const, h: 3.4, c: 0x2f4f42 })),
    ...[DARK_EAST, DARK_SOUTH, FIELD].map(p => ({ l: [...p, p[0]], kind: "fence" as const, h: 2.4, c: 0x39463f })),
    // the water park's rail and the clipped hedges under the tents and along the lawn
    { l: [[24397, 10813], [24404, 10806], [24420, 10803], [24438, 10805], [24453, 10813]], kind: "fence", h: 1.1, c: 0xf4f4f0 },
    { l: [tent(-19.5, -8), tent(-12, -19), tent(-4, -19.6)], kind: "hedge", h: 1, w: 1.4 }, { l: [tent(4, -19.6), tent(13, -19), tent(21, -9), tent(22, 6)], kind: "hedge", h: 1, w: 1.4 },
    { l: [[24427, 10771], [24434, 10769], [24441, 10772], [24447, 10777], [24449, 10784]], kind: "hedge", h: 1.5, w: 3 },
    { l: [[24384, 10757], [24398, 10762], [24412, 10768], [24424, 10771]], kind: "hedge", h: 0.9, w: 1.6 },
    // the planting along the western neighbour's side
    { l: [[24195, 10813], [24212, 10811], [24226, 10806], [24240, 10796], [24256, 10793], [24268, 10786]], kind: "hedge", h: 2.6, w: 3.6 },
  ],
  lamps: [
    [[24243.5, 10897], [24243, 10858], [24242.5, 10820]], [[24262, 10906], [24292, 10891], [24322, 10876], [24346, 10864], [24372, 10852]],
    [[24245, 10896], [24256, 10878], [24266, 10864]], [[24251, 10900], [24262, 10883], [24274, 10868]], [[24242, 10812], [24262, 10798], [24284, 10781], [24308, 10768]],
    [[24330, 10824], [24356, 10827]], [[24262, 10842], [24262, 10860]], [[24300, 10744], [24312, 10712]], [[24362, 10752], [24372, 10798]], [[24399, 10802], [24450, 10806]], [[24220, 10973], [24232, 10966]],
  ],
  palms: [
    // both sides of the walk from the tower down to the pool, the western walk, the lawn under the north wing
    [24244, 10894], [24251, 10886], [24256, 10878], [24262, 10869], [24254, 10901], [24261, 10893], [24267, 10884], [24273, 10875], [24279, 10868], [24245, 10880], [24247, 10869], [24249, 10860], [24269, 10896], [24277, 10890], [24286, 10885],
    [24292, 10879], [24301, 10877], [24309, 10872], [24318, 10872], [24326, 10866], [24314, 10864], [24320, 10858], [24334, 10862], [24343, 10860], [24248, 10842], [24250, 10832], [24247, 10822], [24256, 10808], [24244, 10808],
    // round the pool's lower half and the café
    [24262, 10796], [24270, 10791], [24280, 10786], [24292, 10778], [24298, 10765], [24336, 10812], [24342, 10806], [24338, 10792], [24346, 10784], [24334, 10776], [24329, 10769], [24306, 10766],
    // the lawn, the foot of the water park, the beach's edge
    [24362, 10812], [24368, 10804], [24398, 10801], [24406, 10801], [24414, 10800], [24422, 10799], [24446, 10803], [24454, 10808], [24461, 10811], [24372, 10782], [24388, 10790], [24410, 10776], [24418, 10778], [24440, 10790], [24448, 10794], [24455, 10800], [24356, 10765],
  ],
  piers: [
    { p: ccw(thick([[24325.8, 10690.5], [24350.6, 10650]], 2.8, false)[0]), rail: true },
    { p: ccw([[24341.8, 10648.2], [24350, 10653], [24355.6, 10655.6], [24365.4, 10641], [24363.9, 10635], [24354.6, 10630], [24351, 10630.4], [24345.7, 10638.6]]), rail: true },
    ...([[[24332.9, 10639.3], [24344, 10647.4], 5.4], [[24336.4, 10632.5], [24348, 10640.4], 5.4], [[24340.4, 10624.6], [24352, 10634], 5.4], [[24351, 10616.4], [24354.4, 10631], 5.4], [[24365.4, 10619.3], [24358.8, 10632], 8],
      [[24377.5, 10632], [24364, 10637.6], 5.4], [[24375.4, 10644.6], [24362.6, 10641.4], 5.4], [[24371.4, 10652], [24358.6, 10648], 5.4], [[24367.9, 10660], [24355.4, 10654.6], 5.4]] as [P, P, number][]).map(([a, b, w]) => ({ p: ccw(thick([a, b], w, false)[0]) })),
  ],
  // pines in the wood behind the hotel and along the road; in the gardens mostly palms, with open lawn between them
  tree: (x, y, _r, k) => (BUILT.some(p => inside(p, x, y)) || nearWay(x, y) || inside(SAND, x, y) || (k > 0.14 && inside(LAWN, x, y)) ? null : y > 10925 || (x > 24420 && y > 10885) ? (k < 0.84 ? "pine" : "leaf") : k < 0.55 ? "palm" : k < 0.68 ? "leaf" : null),

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.kaya), C.LAWN);
    paint(ccw(WOODS), C.GROVE);
    // clearings behind the north wing, the service yard west of the tower
    paint(ccw([[24292, 10939], [24308, 10934], [24326, 10936], [24322, 10946], [24306, 10949]]), C.MOWN);
    paint(ccw([[24196, 10912], [24202, 10910], [24204, 10930], [24240, 10954], [24234, 10962], [24210, 10962], [24196, 10958]]), C.CONCRETE);
    paint(ccw(PARKING), C.TARMAC); way([[24218, 10999], [24212, 11008], [24204, 11014], [24190, 11018]], 6, C.TARMAC);
    paint(ccw([ab(-14, 12), ab(-6, 29), ab(8, 29), ab(12, 12)]), C.PLAZA); paint(ccw([[24234, 10966], [24250, 10962], [24256, 10976], [24244, 10986]]), C.PLAZA);
    paint(ellipse([24210.5, 10981], 6, 4.6, [1, -0.3]), C.LAWN); ring(ellipse([24210.5, 10981], 6.2, 4.8, [1, -0.3]), 0.7, C.PAVE);
    // the tennis: clay, the gravel round the blocks, the dark courts and the green field
    for (const p of BLOCKS) { paint(offset(ccw(p), 1.2), C.GRAVEL); paint(ccw(p), C.CLAY); }
    paint(offset(ccw(DARK_EAST), 1), C.GRAVEL); paint(ccw(DARK_EAST), C.DECK); paint(offset(ccw(DARK_SOUTH), 1), C.GRAVEL); paint(ccw(DARK_SOUTH), C.BARK);
    paint(ccw(FIELD), C.MOWN); ring(offset(ccw(FIELD), -2.2), 0.24, C.LINE);
    // the beach
    paint(ccw(SAND), C.SAND);
    // the walks
    for (const [l, w, c] of WAYS) way(l, w, c);
    paint(rect([24263.5, 10877], unit([0, 0], [1, 1]), 6, 6), C.PAVE);
    // the terraces along the western wing's inner face, the tower's forecourt
    paint(ccw([[24223.4, 10812], [24238, 10812], [24238, 10900], [24226, 10908], [24223.4, 10900]]), C.PLAZA);
    paint(ccw([ab(-18, 2), ab(-11, -13), ab(11, -13), ab(18, 2)]), C.KORDON);
    // the pool's paving, the pink band round the water and its white line
    paint(ccw(POOL_DECK), C.PAVE);
    for (const r of [26, 34]) ring(offset(ccw(POOL), r / 8), 0.24, C.KORDON);
    paint(offset(ccw(POOL), 3.1), C.BRICKS); ring(offset(ccw(POOL), 2.1), 0.45, C.LINE);
    for (const p of HEDGES) paint(ccw(p), C.BARK);
    paint(ccw(CAFE), C.KORDON);
    // the amphitheatre's floor, the dry rock pool above it
    paint(arc([24375.5, 10826], 11, 0, 345, 24), C.PAVE);
    paint(ccw([[24390.5, 10853], [24394, 10843], [24406, 10841], [24414, 10848], [24413, 10858], [24408, 10865], [24398, 10866], [24391, 10861]]), C.CONCRETE);
    // the water park's terracotta, its green mats
    paint(ccw(AQUA), C.TERRACE);
    way([[24401, 10821], [24411, 10826], [24420, 10829]], 1.2, C.MOWN); way([[24427, 10845], [24438, 10822], [24440, 10815]], 1.2, C.MOWN);
    // the tents' floor, the boat yard
    paint(ccw(TENT_DECK), C.TERRACE); paint(rect(tent(0, -3), TU, 37, 17), C.BOARDS);
    paint(ccw([[24477, 10812], [24488, 10816], [24512, 10778], [24500, 10772], [24490, 10781]]), C.GRAVEL);
  },

  shapes(s) {
    const { prism, turn, box, rod, table, slats, canopy, lounger, solar, plant, palm, car, seats, crowd, coil, slide, tower, boulder, rooms, add, heightAt, on, plain, person } = s;
    const z = heightAt(24262, 10900), G = z + 4.2, TOP = z + 19.7, EAVE = z + 22.5;
    const glazed = { wall: Wall.ARCHES, wc: SHADE, rc: FLAT, floor: 4.2, bright: true }, body = plain(WALL, FLAT, { bright: true });

    // ---- the two wings: a tall glazed ground floor, five floors of balconies, a set-back top floor under red tiles
    for (const p of [NORTH, WEST]) {
      prism(p, z - 3, G, glazed); prism(p, G, TOP, body);
      prism(offset(p, 0.5), TOP, TOP + 0.4, plain(WHITE, FLAT));
      prism(offset(p, -0.8), TOP + 0.4, EAVE, body);
      prism(offset(p, 0.1), EAVE, EAVE + 0.3, { roof: Roof.HIP, slope: 0.36, wc: WHITE, rc: TILE });
    }
    balconies(s, NORTH[0], NORTH[1], G + 0.15, 5);
    windows(s, [24262.5, 10922.9], [24314.9, 10893.2], TOP + 0.2, 1, 3, 3.7, 0.62);   // the top floor's, a metre back
    balconies(s, [24223.4, 10834], [24223.4, 10908], G + 0.15, 5, false);
    // the white stubs along the eaves, one to a room
    for (const [p, q] of [[NORTH[0], NORTH[1]], [[24223.4, 10834], [24223.4, 10908]]] as [P, P][]) { const u = unit(p, q); walk([p, q], 3.7, 0.2, (x, y) => box(x + u[1] * 0.35, y - u[0] * 0.35, u, 0.8, 0.8, TOP + 0.4, EAVE + 0.7, plain(WHITE))); }
    // the low flat strip behind the north wing with its red parasol
    { const u = unit(NORTH[3], NORTH[2]), p: P = [NORTH[3][0] + u[0] * 18 + 1.4, NORTH[3][1] + u[1] * 18 + 2.4], q: P = [p[0] + u[0] * 40, p[1] + u[1] * 40], strip = thick([p, q], 5, false)[0]; prism(strip, z - 2, z + 4.6, { wall: Wall.GLASS, wc: WHITE, rc: 0xd9d5cc }); const m: P = [p[0] + u[0] * 28, p[1] + u[1] * 28]; turn(...m, [[z + 4.6, 0.1], [z + 6.6, 0.1]], WHITE); turn(...m, [[z + 6.4, 1.7], [z + 7.2, 0.1]], 0xc0392f); }

    // ---- the north wing's end block: flat roofed, its eastern face stepping back floor by floor behind white balcony bands
    { const u = unit(NORTH[0], NORTH[1]);
      const floor = (f: number) => { const k = Math.max(0, f - 1) * 0.55; return NORTH_END.map(([x, y], i): P => (i === 1 || i === 2 ? [x - u[0] * k, y - u[1] * k] : [x, y])); };
      prism(floor(0), z - 3, G, glazed);
      for (let f = 1; f <= 6; f++) {
        const p = floor(f), b = G + (f - 1) * 3.1, t = f === 6 ? z + 22 : b + 3.1;
        prism(p, b, t, body);
        if (f < 6) { prism(ccw(thick([p[1], p[2]], 1.3, false)[0]), b - 0.1, b + 0.9, plain(WHITE, 0xd9cfbe)); windows(s, p[1], p[2], b - 0.3, 1, 3.1, 4.2, 0.7); windows(s, p[0], p[1], b, 1, 3.1, 3.8, 0.34); }
      }
      const roof = floor(6); prism(offset(roof, -0.3), z + 22, z + 22.5, plain(WHITE, FLAT)); plant(roof, z + 22.5, 6, 6101);
      // the two white blades of the stair at its back corner
      for (const q of [[24330.2, 10906.6], [24334.6, 10904]] as P[]) box(...q, unit([0, 0], [0.55, 0.83]), 9, 0.7, z, z + 24.6, plain(WHITE));
    }
    // ---- the western wing's end: a battered front of four balcony floors between white cheeks, the arched porch
    { for (let f = 0; f <= 6; f++) {
        const b = f ? G + (f - 1) * 3.1 : z - 3, t = f === 6 ? z + 22 : G + f * 3.1, k = f * 0.55, p: P[] = [[24201 + k * 0.6, 10815.8 + k], [24225.4 - k * 0.6, 10815.8 + k], [24225.4 - k * 0.6, 10832], [24201 + k * 0.6, 10832]];
        prism(p, b, t, f ? body : glazed);
        for (const x of [p[0][0] + 0.5, p[1][0] - 0.5]) box(x, p[0][1] - 0.5, [1, 0], 1, 1.4, b, t + 0.2, plain(WHITE));
        if (f && f < 5) { prism(rect([24213.2, p[0][1] - 0.45], [1, 0], 20.6 - k, 0.9), b - 0.1, b + 0.95, plain(WHITE, 0xd9cfbe)); windows(s, [24202.6 + k, p[0][1]], [24223.8 - k, p[0][1]], b - 0.3, 1, 3.1, 3.5, 0.66); }
      }
      prism(rect([24213.2, 10825.6], [1, 0], 22, 13), z + 22, z + 22.5, plain(WHITE, FLAT));
      for (let k = 0; k < 7; k++) box(24207 + hash(k, 6102) * 12, 10824 + hash(k, 6103) * 6, [1, 0], 1.6 + hash(k, 6104) * 1.6, 1.4, z + 22.5, z + 23.6 + hash(k, 6105), plain(0xd9d9d4, 0xb9bec1));
      // the white gable where the tiles end
      for (let x = 24202.8; x < 24223.4; x += 1) box(x + 0.5, 10832.4, [1, 0], 1.04, 0.8, z + 22, EAVE + 0.6 + (10.6 - Math.abs(x + 0.5 - 24213)) * 0.36, plain(WHITE));
      // the slanted white fin at its western corner
      for (let k = 0; k < 6; k++) box(24200.6 - k * 0.75, 10827, [1, 0], 0.8, 2.4, z - 2, z + 21 - k * 3.4, plain(WHITE));
      canopy(rect([24213.5, 10813.8], [1, 0], 10, 3.6), 3.8, WHITE);
      box(24213.5, 10815.6, [1, 0], 3, 0.3, z, z + 3, plain(GLASS));
    }

    // ---- the tower block between the wings: a faceted bay of balconies to the pool, the plain back to the road
    prism(TOWER, z - 3, G, glazed); prism(TOWER, G, TOP, body);
    prism(offset(ccw(TOWER), 0.35), TOP, TOP + 0.45, plain(WHITE, FLAT));
    prism(offset(ccw(TOWER), -0.7), TOP + 0.45, z + 22, body);
    for (let i = 0; i + 1 < BAY.length; i++) {
      balconies(s, BAY[i], BAY[i + 1], G + 0.15, 5, true, 3.4);
      const u = unit(BAY[i], BAY[i + 1]); windows(s, [BAY[i][0] - u[1] * 0.7, BAY[i][1] + u[0] * 0.7], [BAY[i + 1][0] - u[1] * 0.7, BAY[i + 1][1] + u[0] * 0.7], TOP, 1, 3, 3.4, 0.66);
      // the dark red awnings over the second terrace
      prism(ccw([[BAY[i][0], BAY[i][1]], [BAY[i + 1][0], BAY[i + 1][1]], [BAY[i + 1][0] + u[1] * 2.3, BAY[i + 1][1] - u[0] * 2.3], [BAY[i][0] + u[1] * 2.3, BAY[i][1] - u[0] * 2.3]]), z + 7.5, z + 7.8, plain(RED, 0x9c3a44));
    }
    // the stepped roof: rows of solar panels climbing towards the back, the machinery over the western side
    for (let k = 0; k < 4; k++) { const b = 3 + k * 5.4, p: P[] = [ab(-12, b), ab(12, b), ab(12, b + 5), ab(-12, b + 5)]; prism(p, z + 22, z + 22.4 + k * 0.55, plain(SHADE, 0x9d988f)); solar(p, z + 22.4 + k * 0.55, A, 2.4); }
    plant([[24204, 10913], [24219, 10916], [24214, 10934], [24204, 10928]], z + 22, 10, 6110); plant([[24246, 10932], [24262, 10939], [24244, 10950], [24234, 10944]], z + 22, 8, 6111);
    // the two turrets with their white domes
    for (const q of TURRETS) {
      prism(rect(q, A, 5.4, 5.4), z, z + 26, body); prism(rect(q, A, 6.2, 6.2), z + 26, z + 26.5, plain(WHITE));
      for (const h of [23, 16.8, 10.6]) box(q[0] - B[0] * 2.75, q[1] - B[1] * 2.75, A, 1.5, 0.2, z + h, z + h + 1.8, plain(GLASS));
      turn(...q, [[z + 26.5, 2.3], [z + 28, 2.3]], WALL); turn(...q, [[z + 28, 2.55], [z + 28.3, 2.55]], WHITE);
      add({ k: "lathe", x: q[0], y: q[1], prof: [[z + 28.3, 2.25], [z + 29.1, 2.05], [z + 29.8, 1.55], [z + 30.3, 0.8], [z + 30.5, 0.15], [z + 31.4, 0.08]], tex: 0, c: 0xf8f8f4, seed: Math.round(q[0]), neon: 0x5c4a26 });
    }
    // the ground floor restaurant in front, its roof a terrace with white tables
    { const p = ccw(TERRACE1); prism(p, z - 1.5, G, { wall: Wall.CURTAIN, wc: 0xd9ccb6, rc: 0xe6e0d4 }); prism(offset(p, 0.5), G, G + 0.35, plain(WHITE, 0xe4ddd0));
      for (const [a, b] of [[-13, -2.5], [-10, -6], [-6.5, -7.8], [-3, -5.5], [0, -8], [3, -5.5], [6.5, -7.8], [10, -6], [13, -2.5], [-6, -3.4], [6, -3.4]]) { const q = ab(a, b); turn(...q, [[G + 0.35, 0.09], [G + 2.2, 0.09]], 0xd9d3c6); turn(...q, [[G + 2.1, 1.25], [G + 2.7, 0.12]], CANVAS); }
      for (const [p0, p1] of [[ab(-17, 0), ab(-12.5, -8.8)], [ab(12.5, -8.8), ab(17, 0)]] as [P, P][]) { const u = unit(p0, p1); prism(ccw([p0, p1, [p1[0] + u[1] * 3, p1[1] - u[0] * 3], [p0[0] + u[1] * 3, p0[1] - u[0] * 3]]), z + 3, z + 3.3, plain(RED, 0x9c3a44)); }
    }
    // ---- the entrance on the road side: a faceted white canopy on stout pillars, the low grey and white roofed houses beside it
    { const p = ccw([ab(-4, 39), ab(-1, 34), ab(13, 34), ab(17, 40), ab(12, 53), ab(1, 53)]); for (const q of p) rod(q, z - 1, q, z + 5.6, 0.3, WHITE); prism(p, z + 5.6, z + 6.3, { roof: Roof.PYRAMID, slope: 0.16, wc: WHITE, rc: 0xe4e0d8 }); prism(offset(p, -3), z + 7.2, z + 7.5, plain(WHITE, 0xd9d5cc)); }
    // the saw-toothed parapet at the back of the solar roof
    for (let k = 0; k < 8; k++) { const q = ab(-10 + k * 2.9, 25.6); prism(rect(q, A, 2.4, 1.6), z + 22, z + 23.2, { roof: Roof.PYRAMID, slope: 0.9, wc: WHITE, rc: 0xe9e5dc }); }
    prism([[24242, 10955], [24252, 10949], [24267, 10963], [24256, 10970]], z - 2, z + 4.6, { wall: Wall.PLAIN, wc: WALL, rc: 0xa9a59c });
    prism([[24235.5, 10977], [24240.5, 10968], [24248.5, 10971], [24242.5, 10982]], z - 2, z + 4, { wall: Wall.GLASS, wc: WHITE, rc: CANVAS });
    // the cars of the forecourt
    for (let k = 0; k < 6; k++) car(24217.6 + k * 2.3, 10995 - k * 1.9, unit([0, 0], [0.64, 0.77]), 6120 + k);
    for (let k = 0; k < 6; k++) car(24201 + k * 0.5, 10977 - k * 2.6, [1, 0.2], 6130 + k);
    for (let k = 0; k < 4; k++) car(24228 + k * 2.6, 10965 + k * 1.6, [-0.5, 0.86], 6140 + k);
    car(24216, 10968, [1, 0.1], 6150); car(24235, 10979, [0.3, 1], 6151);

    // ---- the low glazed wings at the foot of the wings, stepped roofs with white rims
    for (const [p, h] of [[BOW_WEST, 4.2], [BOW_NORTH, 4.4]] as [P[], number][]) { const q = ccw(p); prism(q, z - 2, z + h, { wall: Wall.CURTAIN, wc: WALL, rc: 0xb4aea3 }); prism(offset(q, 0.4), z + h, z + h + 0.35, plain(WHITE, 0xc9c3b8)); prism(offset(q, -1.6), z + h + 0.35, z + h + 0.75, plain(SHADE, 0xa9a399)); }
    canopy(rect([24305.5, 10885.5], unit(NORTH[0], NORTH[1]), 8, 4), 3.2, WHITE);
    // the chequered pergola all along the western wing's inner face, loungers under its open edge
    for (let j = 0; j < 58; j++) for (let i = 0; i < 6; i++) { const x = 24227.6 + i * 1.45, y = 10816.5 + j * 1.4; if (i < 4 && y > 10843 && y < 10868) continue; box(x, y, [1, 0], 1.4, 1.35, z + 3.4, z + 3.6, plain((i + j) % 2 ? 0xf2eee6 : 0xbdb3a6, (i + j) % 2 ? 0xf6f3ec : 0xc4bbae, { airy: true })); if (i === 5 && j % 4 === 0) rod([x + 0.7, y], z, [x + 0.7, y], z + 3.5, 0.13, WHITE); }
    for (let y = 10818; y < 10898; y += 1.7) if (y < 10841 || y > 10869) lounger([24236.4, y], [1, 0]);

    // ---- the pool: its dark lane lines, the island with loungers and maroon parasols, the bridge across
    { const g = heightAt(24294, 10826), line = (a: P, b: P) => prism(thick([a, b], 0.34, false)[0], g - 0.2, g + 0.03, plain(0x2b628f));
      const hi: P = [24285.2, 10838.8], lo: P = [24303, 10811.2];
      for (const q of [PA, PB, PD]) line(hi, [hi[0] + (q[0] - hi[0]) * 0.95, hi[1] + (q[1] - hi[1]) * 0.95]);
      for (const q of [PB, PC, PD]) line(lo, [lo[0] + (q[0] - lo[0]) * 0.95, lo[1] + (q[1] - lo[1]) * 0.95]);
      const isle = ccw(ISLAND); prism(offset(isle, 0.5), g - 0.3, g + 0.12, plain(WHITE)); prism(isle, g - 0.3, g + 0.28, plain(0xd9c9b8, 0xe6d4c4));
      for (const q of thick([PD, PB], 2.5, false)) prism(q, g - 0.3, g + 0.5, plain(0x9a857a, 0xc3ab9c));
      for (const [x, y] of [[24290.5, 10827.8], [24297, 10831.5], [24296, 10820], [24303.5, 10830]]) { rod([x, y], g, [x, y], g + 2.4, 0.09, WHITE); turn(x, y, [[g + 1, 0.42], [g + 2.7, 0.1]], RED); for (const e of [-1, 1]) lounger([x + e * 1.3, y - e * 0.4], [0.5, -0.86]); }
    }
    // rows of white loungers along the two upper sides and the square's edge
    for (const [p, q] of [[PA, PB], [PD, PA]] as [P, P][]) { const u = unit(p, q), o: P = [-u[1], u[0]]; walk([p, q], 1.55, 4, (x, y) => lounger([x + o[0] * 4.4, y + o[1] * 4.4], o)); }
    for (let y = 10818; y < 10833; y += 1.6) lounger([24323.6 + (y - 10818) * 0.16, y], [1, 0]);
    // white canvas roofs along the two lower sides, the chequered pergola by the eastern point
    for (const t of [15, 20.6, 26.2, 31.8]) peak(s, [PD[0] + 0.869 * t - 0.495 * 6.2, PD[1] - 0.495 * t - 0.869 * 6.2], [0.869, -0.495], 5.2, 2.8, CANVAS, 0.12);
    for (const y of [10801.5, 10807, 10812.5]) peak(s, [24323.6, y], [1, 0], 5.2, 2.8, CANVAS, 0.12);
    { const g = heightAt(24316, 10846); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) box(24310.6 + i * 1.9 + j * 0.9, 10848 - i * 1.1 - j * 1.7, [0.87, -0.49], 2, 1.8, g + 3, g + 3.2, plain((i + j) % 2 ? CANVAS : 0xb9b4ac, (i + j) % 2 ? CANVAS : 0xc4c0b8, { airy: true })); for (const [x, y] of [[24309.4, 10848.6], [24319.4, 10843], [24313, 10841.6], [24323, 10836.4]]) rod([x, y], g, [x, y], g + 3.1, 0.13, WHITE); }
    // the red-leaved hedges, clipped: low mounds close together
    for (const p of HEDGES) for (let y = 10810; y < 10879; y += 1.3) for (let x = 24252; x < 24313; x += 1.5) {
      const w: P = [x + (Math.round(y / 1.3) % 2) * 0.7, y]; if (!inside(p, ...w)) continue;
      const g = heightAt(...w), v = hash(Math.round(w[0] * 3), Math.round(y * 3), 6161);
      turn(w[0], w[1], [[g, 1.05], [g + 0.7 + v * 0.3, 0.9], [g + 1 + v * 0.3, 0.25]], v < 0.6 ? MAROON : v < 0.85 ? 0x8a514c : 0x66404a);
    }
    // the small wooden kiosk on the square
    { const q: P = [24326.5, 10821]; box(...q, [1, 0], 2.6, 2.6, heightAt(...q), heightAt(...q) + 2.4, plain(TIMBER)); peak(s, q, [1, 0], 3.6, 2.6, 0x7d5238, 0.5, TIMBER); }

    // ---- the pool bar at the seaward point: a broad pale roof in a skirt of chequered lattice
    { const c: P = [24316, 10789.5], g = heightAt(...c), roof = offset(BAR, -0.2);
      for (let i = -10; i <= 10; i++) for (let j = -8; j <= 7; j++) { const x = c[0] + i * 1.55 + j * 0.28, y = c[1] + j * 1.55 - i * 0.28; if (inside(LATTICE, x, y) && !inside(BAR, x, y)) box(x, y, [0.98, -0.18], 1.3, 1.3, g + 3.3, g + 3.5, plain((i + j) % 2 ? CANVAS : 0xb0aba2, (i + j) % 2 ? CANVAS : 0xbbb6ad, { airy: true })); }
      for (const q of [...LATTICE, [24316, 10777], [24330.6, 10790], [24305, 10786]] as P[]) rod(q, heightAt(...q), q, g + 3.4, 0.14, TIMBER);
      for (const q of BAR) rod(q, g, q, g + 4.4, 0.2, WHITE);
      prism(BAR, g + 4.4, g + 4.9, plain(WHITE, 0xe9e2d6));
      prism(roof, g + 4.9, g + 5.1, plain(0xd9d1c2, 0xe0d8c9));
      prism(ccw(arc(c, 3.4, 0, 315, 8)), g, g + 1.2, plain(TIMBER, 0xb98a5c));
    }
    // the café's tables, the benches down to the tents
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q: P = [24314 + i * 4.6 + (j % 2) * 1.4, 10775.6 - j * 4.4]; if (inside(CAFE, ...q)) table(q, CANVAS, 0.3 + i); }
    for (let k = 0; k < 4; k++) for (const e of [-2.6, 2.6]) box(24325 + k * 1.9 + e, 10761 - k * 1.4, [0.6, -0.8], 1.6, 0.6, heightAt(24327, 10758), heightAt(24327, 10758) + 0.7, plain(0x6d5a48));
    // the grey roofed kiosk with its white pergola east of the café
    { const c: P = [24353.6, 10779], u: P = [0.87, 0.49], g = heightAt(...c); prism(rect(c, u, 9, 7), g - 1, g + 3, { wall: Wall.GLASS, wc: WHITE, rc: 0x9d9a92 }); slats(rect([24357.4, 10784.4], u, 8, 3.6), 2.8, WHITE, 1); }

    // ---- the sunshades still up: small dark blue squares in rows along the shore, two loungers on the sea side of each
    for (const [n, p] of SHADES.entries()) for (let j = -5; j <= 5; j++) for (let i = -8; i <= 8; i++) {
      const c = n ? [24389, 10733] : [24344, 10709], q: P = [c[0] + TU[0] * i * 4.5 + TV[0] * j * 4.4, c[1] + TU[1] * i * 4.5 + TV[1] * j * 4.4];
      if (!inside(p, ...q) || hash(i, j, 6300 + n) > 0.92) continue;
      const g = heightAt(...q);
      rod(q, g, q, g + 2.1, 0.09, CANVAS); box(...q, TU, 1.8, 1.8, g + 2.1, g + 2.3, plain(0x34465f, 0x42587a));
      for (const e of [-0.8, 0.8]) lounger([q[0] + TU[0] * e - TV[0] * 1.6, q[1] + TU[1] * e - TV[1] * 1.6], [-TV[0], -TV[1]], 0xe9e6de);
    }

    // ---- the tents: white peaks over the beach restaurant, chairs and rails on the terrace below
    for (const q of TENTS) { peak(s, q, TU, 7.9, 3.6, 0xfbf9f4, 0.62); const g = heightAt(...q); turn(...q, [[g + 6, 0.3], [g + 6.9, 0.08]], WHITE); for (const [a, b] of [[-2, -1.6], [2, -1.6], [-2, 1.8], [2, 1.8]]) table([q[0] + a * TU[0] + b * TV[0], q[1] + a * TU[1] + b * TV[1]], CANVAS, 0.56); }
    for (let k = -4; k <= 4; k++) if (k) for (const b of [-16.4]) { const q = tent(k * 2.6, b); table(q, CANVAS, 0.56); }
    peak(s, [24361.4, 10741.5], TU, 4.6, 2.8, 0x6d6259, 0.4, TIMBER);
    // the grey flat pergola and the dark green ground west of the tents, the dark slatted shade behind
    { slats(rect([24315.5, 10729.5], [0.87, 0.49], 13, 9), 3, 0xa9a49a, 1.1); const g = heightAt(24322, 10722); prism(rect([24321.5, 10722], [0.87, 0.49], 12, 8), g - 0.4, g + 0.12, plain(0x4c6248, 0x56704f)); slats(rect([24300.5, 10742], [0.87, 0.49], 8, 6), 2.8, 0x4a3b34, 1.1); }

    // ---- the amphitheatre: eight rings of white seats rising to the east, three dark red aisles; the stage house west of it
    { const c: P = [24375.5, 10826], g = heightAt(...c);
      seats(c, 10, 21.4, -78, 62, 8, 0xe9e7e2, 0.4);
      for (const a of [-42, -4, 30]) { const t = (a * Math.PI) / 180, u: P = [Math.cos(t), Math.sin(t)]; for (let k = 0; k < 8; k++) box(c[0] + u[0] * (10.7 + k * 1.425), c[1] + u[1] * (10.7 + k * 1.425), u, 1.4, 0.7, g, g + 0.4 * (k + 1) + 0.06, plain(MAROON)); }
      for (const q of thick(arc(c, 21.8, -78, 62, 18), 0.8, false)) prism(q, g - 0.5, g + 4.2, plain(WHITE));
      // the stage, its white roof and the flat house behind it
      prism(rect([24368.6, 10825.6], [0.3, -0.954], 15, 8), g - 1, g + 0.9, plain(SHADE, 0xcfc6b6));
      canopy(ccw([[24371, 10819.4], [24375.4, 10818], [24378.6, 10829.6], [24372, 10828.4]]), 4.4, 0xf0e8d4);
      // red-leaved beds beside the stage and at the head of the rock pool
      for (const [x, y] of [[24360, 10814], [24362.4, 10812.6], [24364.6, 10815], [24361.8, 10816.6], [24366.8, 10813], [24359, 10817.6], [24397, 10868], [24399.6, 10869], [24402.4, 10868.4], [24404.6, 10866.8]]) { const h = heightAt(x, y); turn(x, y, [[h, 1.5], [h + 1, 1.2], [h + 1.4, 0.3]], MAROON); }
      prism(rect([24365, 10829.5], [0.95, 0.3], 10, 9), g - 1, g + 3.6, { wall: Wall.PLAIN, wc: WHITE, rc: 0xdad6cd });
      // the restaurant's lattice roof and its white flat house
      slats(rect([24354.5, 10838], [0.82, -0.57], 11, 15), 3.4, 0xc9c5bc, 1.5);
      prism(rect([24359.5, 10829], [0.82, -0.57], 8, 7), g - 1, g + 3.4, { wall: Wall.GLASS, wc: WHITE, rc: 0xe0dcd2 });
    }

    // ---- the dry rock pool above the amphitheatre: sandy rocks round it, the dividing wall, the steps to the slides
    { const g = heightAt(24402, 10854);
      for (const [x, y, r] of [[24393, 10863.5, 2.1], [24396.5, 10865.6, 2.6], [24400.5, 10866, 2.4], [24404.6, 10865, 2.8], [24408.6, 10862.6, 2.3], [24410.6, 10858, 1.8], [24412.6, 10852, 2], [24411.4, 10846, 2.3], [24408, 10842.6, 2.5], [24404.4, 10841, 1.9], [24407, 10846.4, 1.6], [24399, 10863, 1.6], [24406, 10862, 1.5], [24391, 10858, 1.4], [24390.6, 10849, 1.6], [24393.5, 10843.6, 1.5]]) boulder(x, y, r, Math.round(x * 3 + y), [0xdccdb4, 0xc4ae8e, 0xe9dcc6]);
      for (const q of thick([[24397, 10865], [24399, 10856], [24402, 10848], [24403, 10842]], 0.6, false)) prism(q, g - 0.5, g + 0.9, plain(0x6d665c));
    }

    // ---- the water park: a white steel tower, the blue spiral and lanes, the yellow chute, the orange loops
    { const u: P = [0.87, 0.49];
      tower([24414.4, 10839], u, 4.6, 6.6, 0x2f6fb8);
      slide([[24414, 10837.6, 6.4], ...coil([24412, 10831.6], 3.4, 90, 1.6, 6, 1.6), [24416.4, 10826.6, 0.9], [24417.6, 10823.8, 0.3]], 0x2456c4, 1.7, true);
      slide([[24416, 10838, 6.4], [24420, 10834, 4.6], [24423.6, 10829.6, 2], [24427.4, 10826.2, 0.3]], 0x2f68d0, 1.8);
      slide([[24421.6, 10839.6, 5], [24424.6, 10835, 3.2], [24427, 10831.4, 1.4], [24429.4, 10827.6, 0.3]], 0xf2c933, 2);
      slide([[24412.6, 10837, 4.6], [24408, 10828, 3.6], [24404.6, 10819, 2.8], ...coil([24408.4, 10813.6], 3.8, 150, 0.9, 2.4, 0.9), [24416, 10819.4, 0.3]], 0xe8892a, 1.7);
      slide([[24406, 10819, 2.4], [24404, 10813, 1.6], [24409, 10809.6, 1], [24415.6, 10816.6, 0.3]], 0xf6f4ee, 1.3);
    }
    // the children's ship in the oval pool: posts and blue pointed roofs, white curling chutes, the tipping bucket
    { const [x, y] = BIG, g = heightAt(x, y);
      for (const [dx, dy, h] of [[-1.6, 3, 3], [1.4, -0.6, 2.4], [-0.6, -3.6, 1.8]]) { const q: P = [x + dx, y + dy]; for (const e of rect(q, BIG_U, 2.6, 2.6)) rod(e, g, e, g + h + 2, 0.12, TIMBER); box(...q, BIG_U, 3, 3, g + h - 0.3, g + h, plain(0xb98a5c)); box(...q, BIG_U, 3, 3, g + h + 1.9, g + h + 2.1, { roof: Roof.PYRAMID, slope: 0.8, wc: 0x2f6fb8, rc: 0x2f6fb8 }); }
      slide([[x - 1, y + 3, 3], [x + 2.6, y + 2, 2], [x + 4, y - 1.6, 1], [x + 2.6, y - 4.6, 0.3]], 0xf6f4ee, 1.3); slide([[x + 1, y - 0.8, 2.4], [x - 3.4, y - 1, 1.6], [x - 3, y - 5, 0.9], [x + 0.4, y - 7, 0.3]], 0xf6f4ee, 1.3); slide([[x - 1.8, y + 4, 3], [x - 4.4, y + 5.6, 1.2], [x - 3, y + 8, 0.3]], 0x3fa34a, 1.2);
      rod([x + 0.6, y + 2.6], g, [x + 0.6, y + 2.6], g + 6.4, 0.14, TIMBER); turn(x + 1.4, y + 2.6, [[g + 5.4, 0.3], [g + 6.6, 1]], 0xd9482f);
      for (const [dx, dy] of [[3.6, 4.4], [-3.4, -7.4]]) palm([x + dx, y + dy], 4.2, 6170 + dx, 1.8);
      // the red mushroom in the middle pool
      turn(24431.4, 10823.4, [[g, 0.25], [g + 2.1, 0.22]], 0xf4f4f0); turn(24431.4, 10823.4, [[g + 1.9, 1.5], [g + 2.5, 1], [g + 2.8, 0.1]], 0xc9302c);
    }
    // the white canvas roofs round the park's edge with loungers, the dark green pyramids below it
    for (const l of [[[24460.4, 10829], [24453.6, 10816.6]], [[24451, 10813.4], [24439, 10807]], [[24436, 10806.4], [24420, 10804.6]], [[24434, 10846], [24443.6, 10853.4]]] as [P, P][]) { const u = unit(...l); walk(l, 2.8, 1.4, (x, y) => { peak(s, [x, y], u, 2.7, 2.5, CANVAS, 0.1); lounger([x, y], [-u[1], u[0]]); }); }
    for (const [x, y] of [[24405, 10848], [24409, 10845]]) lounger([x, y], [0.6, -0.8]);
    for (const q of [[24428.4, 10798.6], [24437.8, 10800.4]] as P[]) peak(s, q, [0.98, -0.18], 7.4, 3.2, 0x3f5650, 0.5, IRON);
    crowd(AQUA, 7, 6180);
    // the children's club: pale pink walls under a flat roof, its slot of blue panels, the little green-capped turrets
    { const g = heightAt(24430, 10862);
      prism(CLUB, g - 2, g + 5, { wall: Wall.PLAIN, wc: 0xecd3c2, rc: 0xc6c0b4 });
      prism(offset(CLUB, 0.45), g + 5, g + 5.45, plain(WHITE, 0xc6c0b4));
      windows(s, CLUB[0], CLUB[1], g, 1, 3.1, 3.4, 0.55); windows(s, CLUB[1], CLUB[2], g, 1, 3.1, 3.4, 0.55);
      for (const e of [-3.6, 0, 3.6]) box(24431 + e * 0.83 + 1, 10860 + e * 0.55, [0.55, -0.835], 11, 2.3, g + 5.45, g + 5.8, plain(e ? 0x8d8c88 : 0x2f4f7a, e ? 0x9d9c97 : 0x3a5f92));
      for (const q of [[24410.6, 10877.4], [24416.8, 10875.2], [24421.2, 10880], [24425.8, 10874.6]] as P[]) { box(...q, [0.55, -0.835], 3.8, 3.8, g - 1, g + 5.6, plain(0xecd3c2)); box(...q, [0.55, -0.835], 4.4, 4.4, g + 5.6, g + 5.9, { roof: Roof.PYRAMID, slope: 1.1, wc: 0x5e7b70, rc: 0x5e7b70 }); }
      canopy(rect([24420.6, 10854.6], [0.55, -0.835], 20, 3), 2.9, CANVAS);
    }
    // the brown hut at the fence and the boats drawn up beside it
    { const q: P = [24482, 10808.4], g = heightAt(...q); box(...q, [0.85, 0.53], 8, 6.6, g - 1, g + 2.8, plain(WHITE)); box(...q, [0.85, 0.53], 9.4, 8, g + 2.8, g + 3.1, { roof: Roof.PYRAMID, slope: 0.5, wc: 0x6d463c, rc: 0x6d463c }); }
    for (const [x, y, l, w, c] of [[24489.6, 10795.6, 10.6, 3.8, 0xf6f4ee], [24495.6, 10798.8, 11.4, 3.8, 0xf2f0ea], [24504.8, 10780, 8, 2.4, 0xd9e0e4]]) {
      const u: P = [-0.42, 0.908], g = heightAt(x, y), hull = ccw([[-l / 2, -w / 2], [l * 0.28, -w / 2], [l / 2, 0], [l * 0.28, w / 2], [-l / 2, w / 2]].map(([a, b]): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b]));
      prism(hull, g - 0.3, g + 1.3, plain(c)); prism(offset(hull, -0.6), g + 1.3, g + 1.7, plain(c, 0xe0dcd2)); box(x - u[0] * l * 0.12, y - u[1] * l * 0.12, u, l * 0.28, w * 0.55, g + 1.7, g + 2.5, plain(c === 0xd9e0e4 ? 0xb23a32 : 0xe9e7e0));
    }
    // the dark trees between the amphitheatre and the slides, round the rock pool and the club
    for (const [x, y, r] of [[24400, 10839, 2.6], [24401, 10833, 2.9], [24400.6, 10826.4, 2.7], [24401.4, 10819.6, 2.5], [24398, 10813, 2.3], [24395.6, 10844, 1.9], [24414, 10861, 2.4], [24411.6, 10866.6, 2.6], [24409, 10871.4, 2.3], [24386.6, 10852, 2.6], [24385, 10847, 2.4], [24378.6, 10846.6, 2.2], [24372, 10846, 2], [24368, 10812.4, 2.8], [24373.6, 10805, 3], [24380, 10801, 2.4], [24352, 10819, 2.4], [24345.6, 10816, 2.6]]) s.tree([x, y], r, "leaf", Math.round(x + y * 3));
    // stacked loungers by the courts' gate, the van behind the north wing
    for (let k = 0; k < 8; k++) lounger([24400.5 + (k % 4) * 1.5, 10890 - Math.floor(k / 4) * 2.4], [0.3, -0.95]);
    car(24343.6, 10919, [0.62, -0.78], 6200);
    // white loungers on the lawn over the beach, a round trampoline, the beach's end of loungers
    for (const [x, y] of [[24431.6, 10776.4], [24437.8, 10779.6], [24443, 10782.6], [24440.4, 10775.4], [24448.4, 10785.6]]) lounger([x, y], [0.53, -0.85]);
    { const q: P = [24395, 10781], g = heightAt(...q); turn(...q, [[g, 3.6], [g + 0.8, 3.6]], 0x2d3a46); turn(...q, [[g + 0.8, 3.7], [g + 1, 3.7], [g + 1.02, 0.2]], 0x1f2a36); }
    for (const [x, y] of [[24394.6, 10750], [24396, 10746], [24398, 10742], [24400, 10738.4], [24402, 10733.6], [24404, 10728], [24384.6, 10720], [24360.6, 10695.6]]) { lounger([x, y], [0.53, -0.85]); lounger([x + 1.1, y + 0.7], [0.53, -0.85]); }
    // the sunshades of the eastern beach taken down for the season: rows of bare posts with their arms
    { const field = ccw([[24406, 10752], [24428, 10767], [24446, 10770], [24452, 10782], [24464, 10794], [24478, 10806], [24489, 10781], [24497, 10762], [24482, 10752], [24456, 10741], [24424, 10727], [24409, 10727]]);
      for (let j = -8; j <= 8; j++) for (let i = -14; i <= 14; i++) { const q: P = [24450 + TU[0] * i * 4.4 + TV[0] * j * 4.6, 10762 + TU[1] * i * 4.4 + TV[1] * j * 4.6]; if (!inside(field, ...q)) continue; const g = heightAt(...q); rod(q, g, q, g + 1.9, 0.08, 0x8f7c66); rod([q[0] - TU[0] * 0.8, q[1] - TU[1] * 0.8], g + 1.9, [q[0] + TU[0] * 0.8, q[1] + TU[1] * 0.8], g + 1.9, 0.07, 0x8f7c66); }
    }
    // the lifeguards' stands, showers
    for (const [x, y] of [[24417.8, 10755], [24438.6, 10759.4], [24422, 10744.6], [24486.4, 10788.6], [24491.6, 10778.6]]) { const g = heightAt(x, y); for (const e of [-0.7, 0.7]) rod([x + e, y], g, [x + e * 0.6, y], g + 2.6, 0.12, IRON); box(x, y, TU, 1.7, 1.3, g + 2.4, g + 2.7, plain(0x4b463f)); }
    // the white sunshade at the foot of the pier
    s.parasol([24328, 10694.4], CANVAS);

    // ---- the pier: a dark pyramid roof in the middle, nine cabins round it, each a blue awning and a white bed at the water
    { const c: P = [24353.8, 10643], u: P = [0.86, 0.51], g = 0.9;
      box(...c, u, 4.6, 4.6, g, g + 2.4, plain(TIMBER)); for (const e of rect(c, u, 7.4, 7.4)) rod(e, g, e, g + 2.8, 0.14, TIMBER); box(...c, u, 8, 8, g + 2.8, g + 3.1, { roof: Roof.PYRAMID, slope: 0.45, wc: 0x5a4c42, rc: 0x5a4c42 });
      for (const [a, b, w] of [[[24332.9, 10639.3], [24344, 10647.4], 4.6], [[24336.4, 10632.5], [24348, 10640.4], 4.6], [[24340.4, 10624.6], [24352, 10634], 4.6], [[24351, 10616.4], [24354.4, 10631], 4.6], [[24365.4, 10619.3], [24358.8, 10632], 7],
        [[24377.5, 10632], [24364, 10637.6], 4.6], [[24375.4, 10644.6], [24362.6, 10641.4], 4.6], [[24371.4, 10652], [24358.6, 10648], 4.6], [[24367.9, 10660], [24355.4, 10654.6], 4.6]] as [P, P, number][]) {
        const v = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number): P => [a[0] + v[0] * t, a[1] + v[1] * t], roof = at(l - 2.9);
        for (const e of rect(roof, v, 4, w - 0.4)) rod(e, g, e, g + 2.5, 0.11, WHITE);
        box(...roof, v, 4.6, w, g + 2.5, g + 2.75, plain(BLUE, 0x6288b8)); box(...roof, v, 2.4, w * 0.6, g, g + 0.55, plain(TIMBER, CANVAS));
        box(...at(1.7), v, 2.8, w * 0.72, g, g + 0.6, plain(0xc9bda6, CANVAS)); box(...at(1.3), v, 1, w * 0.45, g + 0.6, g + 0.75, plain(0x8fc0dc));
        box(...at(5), v, 2.2, w * 0.8, g, g + 0.2, plain(0xb98a5c));
      }
      for (const [x, y] of [[24346.4, 10646], [24361.6, 10645], [24350.6, 10633.6]]) { lounger([x, y], u); }
      for (let k = 1; k < 5; k++) { const q: P = [24325.8 + k * 4.9, 10690.5 - k * 8]; rod([q[0] + 1.3, q[1] + 0.8], g, [q[0] + 1.3, q[1] + 0.8], g + 2.6, 0.09, IRON); add({ k: "lamp", x: q[0] + 1.3, y: q[1] + 0.8, b: g, h: 2.8, warm: true }); }
      for (const q of [[24343.6, 10648], [24364, 10640], [24352.4, 10631.4], [24355, 10653]] as P[]) add({ k: "lamp", x: q[0], y: q[1], b: g, h: 2.6, warm: true });
    }

    // ---- floodlights of the courts, goals of the field
    for (const q of [[24350, 10960], [24376, 10979], [24395, 10954], [24398, 10950], [24420, 10924], [24391, 10903], [24338, 10888.6], [24368, 10921], [24361, 10865]] as P[]) { const g = heightAt(...q); rod(q, g, q, g + 9, 0.14, 0xb9bec1); box(...q, [1, 0], 1.6, 0.5, g + 9, g + 9.5, plain(0x5b6167, 0xd9dcdb, { neon: 0xdfeaf2 })); }
    for (const [x, y] of [[24369.6, 10863], [24391.8, 10886]]) { const g = heightAt(x, y); for (const e of [-1.5, 1.5]) rod([x + e * 0.73, y - e * 0.68], g, [x + e * 0.73, y - e * 0.68], g + 2.2, 0.09, CANVAS); rod([x - 1.1, y + 1], g + 2.2, [x + 1.1, y - 1], g + 2.2, 0.09, CANVAS); }
    // the little tan house in the wood and the dark shed beside it
    prism(rect([24342, 10967], [0.6, -0.8], 6, 4.5), heightAt(24342, 10967) - 1, heightAt(24342, 10967) + 2.8, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: 0xd9c4a0, rc: 0xb08a68 });
    prism(rect([24317.5, 10994], [1, 0], 8, 4.6), heightAt(24317, 10994) - 1, heightAt(24317, 10994) + 2.6, { wall: Wall.PLAIN, wc: 0x8d8880, rc: 0x4a4540 });

    // ---- by night: the pools lit from their edges and the lane lines, the glazed ground floors warm, lamps about the terraces
    for (const [p, c] of [[offset(ccw(POOL), -0.45), 0x5fd2f4], [ellipse([24446, 10832.5], 11.2, 7.2, BIG_U), 0x6fdcf4], [ellipse([24417.9, 10822], 4.6, 4.6, [1, 0]), 0x5fd2f4], [ellipse([24431.2, 10822.9], 7.2, 6, [0.6, -0.8]), 0x5fd2f4]] as [P[], number][]) {
      const g = heightAt(...p[0]);
      for (const q of thick([...p, p[0]], 0.34, false)) prism(q, g - 0.3, g + 0.02, plain(0x67c9de, 0x67c9de, { neon: c }));
    }
    { const g = heightAt(24294, 10826), inner = offset(ccw(POOL), -3.4);
      walk([...inner, inner[0]], 4.2, 2, (x, y) => { if (!inside(ISLAND, x, y)) add({ k: "lathe", x, y, prof: [[g - 0.2, 0.5], [g + 0.035, 0.45]], tex: 0, c: 0x5ccbe0, seed: 6400, neon: 0x9ae8ff }); });
    }
    for (const [p, q] of [[NORTH[0], NORTH[1]], [TERRACE1[0], TERRACE1[1]], [TERRACE1[1], TERRACE1[2]], [TERRACE1[2], TERRACE1[3]], [BOW_NORTH[0], BOW_NORTH[1]], [BOW_NORTH[2], BOW_NORTH[3]], [BOW_NORTH[4], BOW_NORTH[5]], [[24201.5, 10815.6], [24224.8, 10815.6]]] as [P, P][]) {
      const u = unit(p, q); walk([p, q], 3.6, 1.8, (x, y) => box(x + u[1] * 0.12, y - u[0] * 0.12, u, 1.9, 0.14, z + 0.5, z + 3, plain(GLASS, GLASS, { neon: hash(Math.round(x * 3), Math.round(y), 6401) < 0.75 ? 0xffc268 : 0xe09a4a })));
    }
    for (const q of [ab(-10, -5), ab(0, -7), ab(10, -5), [24330, 10840], [24350, 10830], [24265, 10848], [24318, 10768], [24327, 10760], [24340, 10738], [24328, 10734], [24353, 10748], [24372, 10826], [24420, 10812], [24438, 10842], [24412, 10848], [24434, 10812], [24342, 10726], [24360, 10742], [24322, 10740], [24330, 10758], [24224, 10962], [24204, 10975], [24236.6, 10860], [24236.6, 10830], [24236.6, 10886]] as P[]) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q) + (inside(TERRACE1, ...q) ? 4.6 : 0), h: 3.2, warm: true });

    // ---- by night: the rooms' lamps, the warm light along the foot of the facades, green lamps under the palms
    for (const [p, q] of [[NORTH[0], NORTH[1]], ...BAY.slice(1).map((q, i) => [BAY[i], q] as [P, P]), [NORTH_END[0], NORTH_END[1]], [NORTH_END[1], NORTH_END[2]]] as [P, P][]) {
      const u = unit(p, q), out = (v: P): P => [v[0] + u[1] * 1.25, v[1] - u[0] * 1.25];
      rooms([out(p), out(q)], G + 0.15, 5, 3.1, 3.7, 0.62);
      for (const r of thick([out(p), out(q)], 0.2, false)) prism(r, z + 3.5, z + 3.75, plain(0xe9d9bc, 0xe9d9bc, { airy: true, neon: 0xffc268 }));
    }
    rooms([[24203, 10815.6], [24223.6, 10815.6]], G, 4, 3.1, 3.5, 0.6);
    for (const [x, y] of [[24247, 10890], [24262, 10871], [24244, 10852], [24285, 10887], [24322, 10869], [24247, 10824], [24303, 10876], [24338, 10790], [24356, 10768], [24366, 10806]]) box(x, y, [1, 0], 0.5, 0.5, heightAt(x, y), heightAt(x, y) + 0.3, plain(0x3f5a3c, 0x55804a, { neon: 0x6fdc5a }));

    // ---- people, a few: the season is at its end
    crowd(POOL_DECK, 14, 6200); crowd(TERRACE1, 6, 6201); crowd(CAFE, 6, 6202); crowd(ccw([[24330, 10820], [24352, 10822], [24354, 10846], [24330, 10848]]), 8, 6203); crowd(SAND, 14, 6204);
    for (const [x, y] of [[24240, 10876], [24241, 10842], [24252, 10892], [24262, 10878], [24292, 10893], [24376, 10852], [24218, 10964], [24312, 10712]]) if (on([x, y])) person(x, y, Math.round(x + y));
  },
};
