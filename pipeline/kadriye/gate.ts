// The Land of Legends, the northern entrance off Kadriye Yolu: the round forecourt inside three arcs of a white colonnade (paired square piers, a sandy frieze,
// white cornices, flat slate roofs, a taller portal at each end of an arc), the ringed island with its palms and clump of trees, the drives, the gate house with
// its tiled hip roof, the golden twisted 8 on its island, the billboard, the iron fence with its banner posts, lawns, cypresses and the palm grove by the mall,
// the wide footpath west, the white shop building south of the court and the little mosque with its minaret (OpenStreetMap way 924732766).
// Measured from the satellite pictures of 2026 (roofs here stand about 0.7 m north of their feet for every metre of height), Google Street View of Kadriye
// Yolu (February 2024) for the gate, the sculpture and the colonnade's face, and drone pictures of the court by day and night.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { disc, hash, lengthOf, offset, thick, walk } from "../grid.ts";
import { arc, type Ground, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f2e8, SAND = 0xd9bf8c, SLATE = 0x7d7880, TILE = 0xb06a50, CREAM = 0xf0e8d8, IRON = 0x25272b, GOLD = 0xc98a40, WARM = 0xffd595, DIM = 0xb99660;

/** The middle of the forecourt: the colonnade and the island are rings round it. */
const O: P = [23292.7, 12914.4];
const polar = (a: number, r: number): P => [O[0] + Math.cos((a * Math.PI) / 180) * r, O[1] + Math.sin((a * Math.PI) / 180) * r];
const sector = (a0: number, a1: number, r0: number, r1: number, c: P = O) => ccw([...arc(c, r1, a0, a1, Math.ceil((a1 - a0) / 4)), ...arc(c, r0, a1, a0, Math.ceil((a1 - a0) / 4))]);
/** The three arcs, angles from the x axis: the great western one, the short one before the shop building, the eastern one on the mall's flank, whose middle lies a little east. */
const WINGS: [number, number, P][] = [[89, 222, O], [239, 294, O], [312, 371, [O[0] + 1.4, O[1]]]];
/** How much of an arc the portal at each of its ends takes, in degrees. */
const END = 9;

/** The grass islands of the drives, read off the satellite picture. */
const ISLANDS: P[][] = [
  [[23282.2, 12994], [23287, 12998.4], [23292.3, 12999], [23299.8, 12993], [23308.3, 12981], [23310.7, 12976], [23311, 12969.6], [23308.3, 12968], [23303.5, 12968.5], [23299.8, 12971.7], [23287, 12984.5], [23282.2, 12990.4]],   // the long one west of the way in
  [[23324.3, 12971.7], [23329.7, 12970], [23335, 12966.4], [23336.6, 12962], [23334, 12958.4], [23329.7, 12957.3], [23326, 12960], [23323.8, 12965]],   // the sculpture's
  [[23309.4, 12940], [23310.5, 12937.8], [23313, 12937.6], [23322.7, 12948], [23323.3, 12951.5], [23320, 12952.4], [23318, 12951.5]],   // the median between the two lanes into the court
  disc(23277, 13009, 5, 16), disc(23342.6, 12978, 3.4, 14),
];
/** The lawn between the eastward drive and the road. */
const EAST_LAWN: P[] = [[23354.7, 12966.4], [23357.4, 12971], [23361.7, 12973.5], [23370, 12972.6], [23399.6, 12957.6], [23399.6, 12938], [23393.7, 12939.7], [23383, 12944], [23372, 12949.3], [23361.7, 12955.7], [23356, 12961]];
/** The big verge between the way in and the road, as far as the zone reaches. */
const NORTH_LAWN: P[] = [[23298, 13019], [23297, 13013], [23306.2, 13002.7], [23319, 12990.9], [23325, 12988], [23332, 12989], [23336, 12992]];
/** The lawn south of the footpath, down to the cypresses. */
const SOUTH_LAWN: P[] = [[23174.5, 12886], [23176, 12893], [23181, 12898.3], [23189, 12901.6], [23243, 12905.6], [23246, 12897], [23251, 12888], [23246.7, 12881.7], [23242, 12871.7], [23235, 12864], [23228, 12862], [23211, 12877.6], [23206, 12874.5], [23200, 12870.3], [23181, 12869], [23175, 12874]];
/** The palm grove before the mall's northern wall. */
const GROVE: P[] = [[23334, 12930], [23338, 12949], [23350, 12949], [23366, 12942.5], [23382, 12934.5], [23395, 12929], [23383, 12915], [23372, 12922], [23345, 12921.5]];

/** Over whatever lies there, drives too: all of this ground is the gate's own. */
const any = () => true;

function ground(g: Ground) {
  /** Grass with a pale kerb round it. */
  const lawn = (p: P[]) => { g.paint(offset(ccw(p), 0.45), C.PLAZA, any); g.paint(p, C.MOWN, any); };
  /** A painted line on a drive. */
  const line = (l: P[], w: number) => { for (const q of thick(l, w, false)) g.paint(q, C.LINE, any); };
  g.paint(ZONES.gate, C.KORDON);
  // the drives north of the court, grey asphalt, and the eastward one past the grove
  g.paint([[23264, 13018], [23298, 13019], [23338, 12988.5], [23399.8, 12958], [23399.8, 12936], [23384, 12933], [23366, 12942.5], [23350, 12949], [23338, 12949], [23333, 12937], [23324, 12928], [23312, 12936], [23303, 12946], [23295, 12953], [23296, 12968], [23283, 12984]], C.ASPHALT);
  for (const l of [[[23272, 13016], [23291, 12997], [23306, 12978], [23318, 12962]], [[23346, 12959], [23362, 12950], [23380, 12941], [23397, 12933]]] as P[][]) line(l, 0.25);
  // the two throats out to Kadriye Yolu (no part's ground lies between the gate and the road), and the wedge of grass between them
  g.paint([[23333, 12989], [23337.5, 13001], [23342.3, 13012.3], [23348.8, 13007.8], [23344.5, 12992], [23344, 12984]], C.ASPHALT, any);
  g.paint([[23348, 12974], [23357, 12980], [23366.8, 12993.8], [23378.8, 12984.8], [23368, 12973], [23357, 12968]], C.ASPHALT, any);
  lawn([[23345.8, 12996.5], [23358.5, 12986.5], [23354.5, 12983], [23345.8, 12988.5]]);
  // the verges round the drives
  lawn([[23209.5, 12914], [23226.5, 12930.5], [23231, 12933], [23237, 12914.5]]);
  lawn([[23231.5, 12935.5], [23282, 12983], [23294.5, 12969], [23294, 12961.5], ...arc(O, 46, 93, 184, 20), [23244, 12914.5], [23238, 12916]]);
  lawn(NORTH_LAWN); lawn(EAST_LAWN); for (const p of ISLANDS) lawn(p);
  lawn(GROVE); g.way([[23336, 12921], [23372, 12920.5]], 2.4, C.PLAZA);
  // the crossing of the eastward drive: stripes along the way, side by side across it
  for (let k = 0; k < 6; k++) { const x = 23357 + k * 0.62, y = 12945.6 + k * 1.75; line([[x - 2.2, y + 1.05], [x + 2.2, y - 1.05]], 0.6); }
  // the forecourt: pale walk under and before the colonnade, the ringed drive with darker bands, the island's ring of grass, ring path and heart
  g.paint([...disc(...O, 45.5, 72)], C.PLAZA, o => o !== C.MOWN);
  g.paint(disc(...O, 30.5, 56), C.PLAZA); g.paint(disc(...O, 30, 56), C.PAVERS);
  for (let a = 8; a < 360; a += 30) g.paint(sector(a, a + 9, 19, 30), C.PARKING);
  g.paint([polar(62, 17), polar(48, 34), polar(70, 36), polar(82, 24)], C.PAVERS);
  g.paint(disc(...O, 19.4, 48), C.PLAZA); g.paint(disc(...O, 19, 48), C.MOWN); g.paint(disc(...O, 15.4, 40), C.KORDON); g.paint(disc(...O, 11.2, 32), C.PLAZA); g.paint(disc(...O, 10.8, 32), C.MOWN);
  g.ring(disc(...O, 39.4, 64), 0.3, C.KORDON);
  lawn(ISLANDS[2]);   // the median again, over the walk of the forecourt
  // south of the western arc: the big lawn, its hedge's flower border, the triangular bed by the western junction
  lawn(SOUTH_LAWN);
  for (const [l, c] of [[[[23209, 12875.5], [23227, 12862.5]], C.BEDS], [[[23232, 12863], [23246, 12883]], C.BEDS], [[[23199, 12871], [23207, 12876]], C.BEDS]] as [P[], number][]) g.way(l, 2.4, c);
  g.paint([[23182.5, 12871.5], [23199, 12873.5], [23190.5, 12880.5]], C.BEDS); g.ring([[23182.5, 12871.5], [23199, 12873.5], [23190.5, 12880.5]], 0.6, C.PLAZA);
  // the footpath west, through the western arc into the court, and the drive along the lawn's foot
  g.way([[23168, 12904], [23190, 12906.5], [23243, 12910], [23250, 12910.4]], 10.4, C.PLAZA); g.way([[23168, 12904], [23190, 12906.5], [23243, 12910], [23250, 12910.4]], 9.6, C.KORDON);
  g.way([[23172, 12866], [23200, 12867.5], [23214, 12862], [23230, 12852.5]], 5.4, C.ASPHALT);
  // the drive leaving the court to the south-west, between the western and the southern arc
  g.way([[23266, 12884], [23252, 12870], [23240, 12858], [23235, 12850]], 8.6, C.PLAZA); g.way([[23266, 12884], [23252, 12870], [23240, 12858], [23235, 12850]], 7.6, C.ASPHALT);
  // the white stair down from the car park
  for (let k = 0; k < 7; k++) g.way([[23227.4 + k * 1.15, 12936.6 - k * 0.62], [23225.6 + k * 1.15, 12933.4 - k * 0.62]], 0.55, C.LINE);
  // the gardens between the south-western drive and the mosque, and in the gap between the shop building and the mall
  g.paint([[23247, 12853], [23261, 12873], [23270, 12872], [23276, 12866], [23280, 12860], [23279, 12846], [23262, 12833], [23259, 12840]], C.GARDEN);
  g.paint([[23313, 12877], [23318, 12881], [23330, 12861], [23325, 12855]], C.GARDEN);
  g.paint([[23256, 12835], [23259, 12824], [23280, 12828], [23298, 12833], [23290, 12842], [23282, 12838], [23264, 12847]], C.MOWN);
  // the round mosaic where the passage meets the avenue
  const M: P = [23329.3, 12847];
  g.paint(disc(...M, 6.6, 36), C.GRANITE); g.paint(disc(...M, 6, 36), C.PLAZA); g.ring(disc(...M, 5, 36), 0.4, C.GRANITE);
  for (let k = 0; k < 6; k++) { const q: P = [M[0] + Math.cos(k * 1.047 + 0.5) * 3.4, M[1] + Math.sin(k * 1.047 + 0.5) * 3.4]; g.paint(disc(...q, 1.45, 14), C.GRANITE); g.paint(disc(...q, 0.9, 12), C.PLAZA); g.paint(disc(...q, 0.35, 8), C.BASALT); }
  g.paint(disc(...M, 1.4, 14), C.BASALT);
}

/** The colonnade: under each arc pairs of square piers in two rows, a white architrave, a sandy frieze with white strips over the piers, a cornice and a slate roof. */
function colonnade(s: Stage) {
  const { box, prism, heightAt } = s, g = heightAt(...O);
  // (the white stone takes no shadow of its own roof: the court's faces read bright, as they do there)
  let mid = O;
  const on = (a: number, r: number): P => { const [x, y] = polar(a, r); return [x + mid[0] - O[0], y]; };
  const pier = (a: number, r: number, side: number, top: number) => {
    const q = on(a, r), t: P = [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], stone = (neon?: number) => plain(WHITE, WHITE, { bright: true, neon });
    box(q[0], q[1], t, side * 1.35, side * 1.35, g, g + 0.8, stone(WARM));
    box(q[0], q[1], t, side, side, g + 0.8, g + 5, stone(WARM));
    box(q[0], q[1], t, side, side, g + 5, g + top - 0.5, stone(DIM));
    box(q[0], q[1], t, side * 1.4, side * 1.4, g + top - 0.5, g + top, stone());
  };
  /** Architrave, frieze and roof over a stretch of an arc, from angle a0 to a1 between radii r0 and r1, its foot at `low`, the parapet's top at `top`. */
  const crown = (a0: number, a1: number, r0: number, r1: number, low: number, top: number) => {
    prism(sector(a0, a1, r0, r1, mid), g + low, g + low + 0.45, plain(WHITE, WHITE, { bright: true }));
    prism(sector(a0, a1, r0 + 0.15, r1 - 0.15, mid), g + low + 0.45, g + top - 1.05, plain(SAND, SAND, { bright: true }));
    prism(sector(a0, a1, r0 - 0.2, r1 + 0.2, mid), g + top - 1.25, g + top - 1.05, plain(WHITE, WHITE, { bright: true, neon: 0xc9a772 }));   // the lit line under the cornice
    prism(sector(a0, a1, r0 - 0.3, r1 + 0.3, mid), g + top - 1.05, g + top - 0.8, { wc: WHITE, rc: SLATE, roof: Roof.FLAT, bright: true });
  };
  /** A white strip up the frieze, on both faces. */
  const strip = (a: number, r0: number, r1: number, low: number, top: number) => { const t: P = [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]; for (const r of [r0 + 0.1, r1 - 0.1]) { const q = on(a, r); box(q[0], q[1], t, 0.6, 0.3, g + low + 0.4, g + top - 1.25, plain(WHITE, WHITE, { bright: true, neon: 0x8a7050 })); } };
  for (const [a0, a1, c] of WINGS) {
    mid = c;
    const b0 = a0 + END, b1 = a1 - END, n = Math.max(3, Math.round((((b1 - b0) * Math.PI) / 180) * 42 / 6.3)), step = (b1 - b0) / n;
    crown(b0, b1, 39.2, 44.8, 9, 13);
    for (let k = 1; k < n; k++) for (const e of [-0.78, 0.78]) { const a = b0 + step * k + ((e / 42) * 180) / Math.PI; for (const r of [39.8, 44.2]) pier(a, r, 0.85, 9); strip(a, 39.2, 44.8, 9, 13); }
    // the portals: four broad piers each end, a wider opening, a higher crown standing a little proud
    for (const [from, to] of [[a0, b0], [b1, a1]]) {
      for (const a of [from + 1, to - 1]) { for (const r of [39.2, 45]) pier(a, r, 1.3, 9.8); strip(a, 38.4, 45.8, 9.8, 14); }
      crown(from, to, 38.4, 45.8, 9.8, 14);
    }
  }
  // the white porch that joins the southern arc to the mall across the way to the avenue
  const porch: P[] = [[23309.5, 12875.5], [23315, 12872.5], [23320.5, 12881], [23315, 12884]];
  for (const q of porch) box(...q, [1, 0], 0.8, 0.8, g, g + 7.4, plain(WHITE, WHITE, { neon: DIM }));
  prism(ccw(porch), g + 7.4, g + 8.2, { wc: WHITE, rc: 0xe8dccb, roof: Roof.FLAT });
}

/** The white shop building behind the southern arc: tall arches in its walls, a flat grey roof with plant. */
function shops(s: Stage) {
  const { prism, box, heightAt, plant } = s;
  const p: P[] = [[23280.7, 12845], [23294.3, 12839], [23298.6, 12834.7], [23309, 12841], [23319.8, 12847.6], [23316.4, 12851.8], [23321.5, 12854.4], [23317, 12862], [23312, 12869.6], [23300, 12870.4], [23287.5, 12867], [23276.8, 12865], [23279.5, 12861], [23285, 12855]], g = heightAt(23300, 12855);
  prism(ccw(p), g - 0.5, g + 8.6, { wall: Wall.ARCHES, wc: CREAM, rc: 0xaaa29c, roof: Roof.FLAT, neon: undefined });
  // the cornice and parapet
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 0.5, 0.7, g + 8.4, g + 9.8, plain(WHITE, WHITE, { neon: 0x584a36 })); }
  plant([[23288, 12848], [23311, 12848], [23311, 12864], [23288, 12864]], g + 8.6, 5, 4101);
}

/** The little mosque: a white prayer hall under a tiled hip roof with a drum and dome, a porch of arches on its north-western side, a domed-roof annex and the minaret. */
function mosque(s: Stage) {
  const { prism, box, turn, dome, add, heightAt, rod } = s, g = heightAt(23275, 12836);
  const u: P = [0.89, -0.456], n: P = [0.456, 0.89], at = (a: number, b: number): P => [23277.8 + u[0] * a + n[0] * b, 12836 + u[1] * a + n[1] * b], rect = (a0: number, a1: number, b0: number, b1: number) => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);
  const wall = { wall: Wall.PALACE, floor: 6.8, wc: 0xf3eee2 };
  prism(rect(-7.8, 8, -6.8, 7), g - 0.5, g + 6.8, { ...wall, roof: Roof.FLAT, rc: WHITE });
  prism(rect(-8.2, 8.4, -7.2, 7.4), g + 6.8, g + 7.3, plain(WHITE));
  prism(rect(-8, 8.2, -7, 7.2), g + 7.3, g + 7.5, { roof: Roof.HIP, slope: 0.5, wc: TILE, rc: TILE });
  // the lantern over the middle of the roof
  turn(...at(0.1, 0.1), [[g + 9, 2.2], [g + 11.6, 2.2], [g + 11.8, 2.5], [g + 12, 2.5]], WHITE);
  dome(...at(0.1, 0.1), g + 11.6, 2, 0x8b8f96);
  // the porch along the north-western side
  prism(rect(-12.2, -7.8, -6.8, 7.6), g + 4.2, g + 4.9, { roof: Roof.HIP, slope: 0.4, wc: TILE, rc: TILE });
  for (let k = 0; k < 6; k++) box(...at(-11.9, -6.4 + k * 2.7), n, 0.55, 0.55, g, g + 4.2, plain(WHITE, WHITE, { neon: DIM }));
  // lamps that wash its two southern faces at night
  for (let k = 0; k < 5; k++) for (const q of [at(-6.4 + k * 3.2, -7.15), at(8.15, -5.4 + k * 2.6)]) box(...q, u, 0.35, 0.35, g, g + 1.1, plain(CREAM, CREAM, { neon: WARM }));
  // the annex at the south-west corner
  prism(rect(-17.5, -10.5, -11.5, -4.5), g - 0.5, g + 4.2, { wall: Wall.PALACE, floor: 4.2, wc: 0xf3eee2, roof: Roof.FLAT, rc: WHITE });
  prism(rect(-17.9, -10.1, -11.9, -4.1), g + 4.9, g + 5.1, { roof: Roof.HIP, slope: 0.6, wc: TILE, rc: TILE });
  // the minaret: square foot, round shaft, the balcony, the upper shaft and the dark cone
  const M: P = [23261.8, 12840.2];
  box(...M, u, 3, 3, g - 0.5, g + 6, plain(WHITE, WHITE, { neon: WARM }));
  add({ k: "lathe", x: M[0], y: M[1], prof: [[g + 6, 1.55], [g + 7, 1.15], [g + 18.6, 1.05], [g + 19.4, 1.5], [g + 20, 1.95]], tex: Tex.FLUTES, c: WHITE, seed: 11, neon: WARM });
  add({ k: "lathe", x: M[0], y: M[1], prof: [[g + 20, 1.95], [g + 21.2, 1.9], [g + 21.25, 0.95], [g + 25, 0.9], [g + 25.4, 1.25], [g + 25.8, 1.2]], tex: Tex.PLAIN, c: CREAM, seed: 12, neon: WARM });
  turn(...M, [[g + 25.8, 1.1], [g + 31, 0.16]], 0x3d424d);
  rod(M, g + 31, M, g + 32.6, 0.09, 0xd8b45a);
}

/** The gate house between the two lanes: four fluted columns round a glazed lodge, an attic of little square windows, a tiled hip roof. */
function gatehouse(s: Stage) {
  const { prism, box, add, heightAt, rod } = s, c: P = [23344.6, 12980.6], g = heightAt(...c), u: P = [0.743, -0.669], n: P = [0.669, 0.743];
  const at = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], sq = (h: number) => ccw([at(-h, -h), at(h, -h), at(h, h), at(-h, h)]);
  prism(sq(3.2), g, g + 0.25, plain(0xd5cfc2));
  prism(sq(1.9), g + 0.25, g + 4.4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x333b44, rc: 0x333b44, neon: 0x9a7a48 });
  for (const a of [-2.6, 2.6]) for (const b of [-2.6, 2.6]) { const [x, y] = at(a, b); add({ k: "lathe", x, y, prof: [[g + 0.25, 0.46], [g + 0.75, 0.46], [g + 0.8, 0.34], [g + 4, 0.3], [g + 4.4, 0.5]], tex: Tex.FLUTES, c: WHITE, seed: 7, neon: WARM }); }
  prism(sq(3.1), g + 4.4, g + 5, plain(WHITE, WHITE, { neon: DIM }));
  prism(sq(2.7), g + 5, g + 6.5, plain(0x45464a));
  for (let k = 0; k <= 5; k++) { const t = -2.75 + k * 1.1; for (const q of [at(t, -2.75), at(t, 2.75), at(-2.75, t), at(2.75, t)]) box(...q, u, 0.42, 0.42, g + 5, g + 6.5, plain(WHITE, WHITE, { bright: true })); }
  prism(sq(3.1), g + 6.5, g + 6.9, plain(WHITE));
  prism(sq(2.3), g + 6.9, g + 7.1, { roof: Roof.HIP, slope: 0.6, wc: TILE, rc: TILE });
  // barriers, raised, and the dark posts that hold the open iron gates
  for (const [a, b] of [[-4.6, 0], [4.4, 0]]) { const q = at(a, b); box(...q, u, 0.55, 0.55, g, g + 1.15, plain(0xe0892e)); rod(q, g + 1, at(a, b + 0.5), g + 5.4, 0.08, 0xf2efe8); rod(at(a, b + 0.25), g + 2.8, at(a, b + 0.35), g + 3.6, 0.1, 0xc8372e); }
  for (const q of [at(-9.3, 1.2), at(-4, 1.5), at(4, 1.5), at(10.6, 1.2)]) { box(...q, u, 0.7, 0.7, g, g + 3.6, plain(0x2c2d31)); box(...q, u, 0.9, 0.9, g + 3.6, g + 3.9, plain(0x2c2d31)); }
  for (const [a, b] of [[-9.3, -4], [10.6, 4]]) fence(s, [at(a, 1.2), at(a + (b < 0 ? 0.4 : -0.4), 5)], 2.6, false);
  for (const [i, q] of [at(-3.4, 2.6), at(6.2, -1.5)].entries()) s.person(...q, 4200 + i);
}

/** The black iron fence along the road: posts, two rails and close bars on a low plinth. */
function fence(s: Stage, l: P[], h: number, plinth = true) {
  const { box, rod, heightAt, on } = s;
  walk(l, 0.75, 0, (x, y, dx, dy, at) => {
    if (!on([x, y])) return; const g = heightAt(x, y), post = Math.round(at / 0.75) % 4 === 0, len = Math.min(0.75, lengthOf(l) - at);
    rod([x, y], g, [x, y], g + h + (post ? 0.3 : 0), post ? 0.11 : 0.04, IRON);
    for (const f of [0.55, 0.92]) rod([x, y], g + h * f, [x + dx * len, y + dy * len], g + h * f, 0.05, IRON);
    if (plinth) box(x, y, [dx, dy], 0.8, 0.45, g - 0.3, g + 0.35, plain(0xbdb6a8));
  });
}

/** A tall black lamp post with a curved arm and a printed banner. */
function banner(s: Stage, q: P, u: P, colour: number, band: number) {
  const { box, rod, heightAt } = s, g = heightAt(...q), tip: P = [q[0] + u[0] * 1.5, q[1] + u[1] * 1.5], mid: P = [q[0] + u[0] * 0.75, q[1] + u[1] * 0.75];
  rod(q, g, q, g + 10, 0.14, IRON);
  rod(q, g + 9.4, mid, g + 10.3, 0.09, IRON); rod(mid, g + 10.3, tip, g + 9.8, 0.09, IRON);
  box(tip[0], tip[1], u, 0.7, 0.4, g + 9.55, g + 9.8, plain(0xdfe3e4, 0xdfe3e4, { neon: 0xffe6b0 }));
  const m: P = [q[0] + u[0] * 0.75, q[1] + u[1] * 0.75];
  box(m[0], m[1], u, 1.15, 0.14, g + 4.2, g + 5.6, plain(colour, colour, { airy: true }));
  box(m[0], m[1], u, 1.15, 0.14, g + 5.6, g + 6.4, plain(band, band, { airy: true }));
  box(m[0], m[1], u, 1.15, 0.14, g + 6.4, g + 8.4, plain(colour, colour, { airy: true }));
}

/** A board on a black post: two faces at an angle, pale with the park's picture on the one, plum with its name on the other. */
function billboard(s: Stage, q: P) {
  const { box, turn, rod, heightAt } = s, g = heightAt(...q);
  turn(...q, [[g, 0.75], [g + 0.5, 0.45], [g + 6, 0.42]], IRON);
  const face = (u: P, sgn: 1 | -1, c: number, o: Parameters<typeof plain>[2]) => box(q[0] + u[0] * sgn * 3.4, q[1] + u[1] * sgn * 3.4, u, 6.8, 0.35, g + 6, g + 10, plain(c, IRON, o));
  face([0.97, -0.24], 1, 0x8e2f62, { sign: { text: "LEGENDS", colours: [0xfdf7f4], cell: 0.21, rise: 0.34, left: 0.45, up: 1.4 }, neon: 0x9a4a78, bright: true });
  face([0.68, 0.73], -1, 0xe9e2ea, { neon: 0xb8aab8, bright: true });
  for (const [a, z, w, c] of [[1.6, 7.2, 2.6, 0x7a4a8a], [3.6, 8.3, 1.8, 0x4aa0b8], [5, 7, 1.4, 0xd05a70]]) box(q[0] - 0.68 * a + 0.14, q[1] - 0.73 * a - 0.13, [0.68, 0.73], w, 0.3, g + z, g + z + 0.9, plain(c));
  for (const [a, b] of [[2, 0.97], [5.4, 0.97]]) rod([q[0] + a * b, q[1] - a * 0.24], g + 10, [q[0] + a * b - 0.3, q[1] - a * 0.24 - 1], g + 10.6, 0.07, IRON);
}

/** The golden sculpture: a band twisted into a tall 8, wider below than above, on a low dark base. */
function eight(s: Stage) {
  const { turn, heightAt } = s, k = parkKit(s), c: P = [23329.6, 12964], g = heightAt(...c), N = 48;
  turn(...c, [[g, 2], [g + 0.35, 1.9], [g + 0.55, 1.2]], 0x4a4744);
  let last: [number, number, number] | null = null;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 6.2832, up = Math.sin(t), a = Math.sin(2 * t) * (up < 0 ? 1.5 : 1.1);
    const p: [number, number, number] = [c[0] + a, c[1] + Math.cos(t) * 0.35, g + 4 + up * 3.4];
    if (last) k.bar(last, p, 0.38, GOLD, 0xc08a48);
    last = p;
  }
}

/** A clipped little pine in a black tub, as they stand before the piers. */
function topiary(s: Stage, q: P) {
  const { turn, heightAt, on } = s; if (!on(q)) return; const g = heightAt(...q);
  turn(...q, [[g, 0.5], [g + 0.75, 0.62]], 0x2d2e31); turn(...q, [[g + 0.7, 0.14], [g + 1.7, 0.12]], 0x6a5038); turn(...q, [[g + 1.6, 0.4], [g + 1.85, 1.15], [g + 2.1, 0.95], [g + 2.45, 0.2]], 0x3f6a34);
}

function planting(s: Stage) {
  const { palm, tree, lamp, on } = s;
  // the island: fourteen palms in its ring of grass, a clump of trees in the heart
  for (let k = 0; k < 14; k++) palm(polar(96 + k * 25.7, 17.4), 8.4 + hash(k, 4301) * 1.4, 4300 + k, 2.4);
  for (const [i, [dx, dy, r, kind]] of ([[0, 0.5, 3.2, "pine"], [-3.8, 2.4, 2.8, "pine"], [3.6, 2.8, 2.6, "leaf"], [-3, -3.2, 2.9, "leaf"], [3, -3, 2.7, "pine"], [-0.4, 5, 2.3, "pine"], [5.2, -0.2, 2.2, "leaf"], [-5.6, -0.6, 2.1, "pine"], [0.6, -5.4, 2.1, "bush"]] as [number, number, number, "leaf" | "pine" | "bush"][]).entries()) tree([O[0] + dx, O[1] + dy], r, kind, 4320 + i);
  // uplights in the grass round the clump
  for (let k = 0; k < 8; k++) s.box(...polar(20 + k * 45, 7.6), [1, 0], 0.5, 0.5, s.heightAt(...O), s.heightAt(...O) + 0.35, plain(0x6b6a5c, 0x6b6a5c, { neon: 0xd8e07a }));
  // tubs with clipped pines before the piers inside and out, low lamps round the drive
  for (const [a0, a1] of WINGS) {
    for (let a = a0 + 12; a < a1 - 8; a += 9) topiary(s, polar(a, a0 === 312 ? 38 : 37.2));
    for (let a = a0 + 16; a < a1 - 10; a += 18) if (a1 === 222 && !(a > 178 && a < 192)) topiary(s, polar(a, 47.6));
  }
  // the court is bright at night: lamps round the drive, on the ring path and in the heart, and along the drives to the gate
  for (let a = 20; a < 360; a += 20) if (a < 55 || a > 100) lamp(polar(a, 31), 4);
  for (let a = 10; a < 360; a += 40) lamp(polar(a, 19.2), 3.2);
  for (let a = 30; a < 360; a += 90) lamp(polar(a, 11), 2.6);
  for (const q of [[23285, 12991.5], [23297, 12993], [23307.5, 12974], [23326, 12968.5], [23333.5, 12959.5], [23321.5, 12950.5], [23358, 12966], [23372, 12969], [23386, 12946], [23340, 12947.5], [23365, 12941], [23388, 12930], [23318, 12995], [23330, 12989.5]] as P[]) lamp(q, 4.4);
  // palms of the drives' islands
  for (const [i, q] of ([[23288.6, 12996], [23306.6, 12976.5], [23297, 12984], [23277, 13009.5], [23326, 12968.5], [23333.3, 12966.5], [23333.8, 12960.5], [23326.5, 12961], [23312.6, 12941.5], [23316.4, 12945.6], [23320, 12949.6]] as P[]).entries()) palm(q, 7.2 + hash(i, 4330) * 2, 4340 + i, 2.3);
  // the grove: young palms in three slanting rows
  const rows: P[] = [[23340.7, 12942.5], [23350.3, 12943], [23346.3, 12938], [23355.3, 12937.3], [23364.3, 12938], [23342.7, 12932], [23351.7, 12931.5], [23360.3, 12932], [23369.3, 12932], [23377.3, 12932.5], [23347.3, 12927.5], [23356, 12928], [23364.7, 12927.5], [23372.7, 12928], [23380.3, 12930], [23343.7, 12923], [23369.7, 12923.5], [23386, 12926], [23391.5, 12930], [23384, 12920]];
  for (const [i, q] of rows.entries()) palm(q, 6.2 + hash(i, 4360) * 1.6, 4370 + i, 2.5);
  // cypresses down the lawn's south-eastern side, a clipped hedge along its foot, shrubs in the triangular bed
  for (let k = 0; k < 9; k++) { const q: P = [23232.5 + k * 1.65, 12863.6 + k * 2.5]; if (on(q)) tree(q, 0.85 + hash(k, 4400) * 0.2, "cypress", 4400 + k, 5.6 + hash(k, 4401) * 1.6); }
  s.hedge([[23210, 12874], [23227, 12862]], 0.75, 1.1, 4420); s.hedge([[23199.5, 12870.5], [23206.5, 12875]], 0.75, 1.1, 4440);
  for (let k = 0; k < 9; k++) tree([23185.5 + (k % 5) * 2.5 + (k > 4 ? 1.3 : 0), 12873.2 + (k > 4 ? 2.6 : 0) + (k % 5) * 0.25], 0.65, "bush", 4460 + k);
  // the gardens by the mosque and in the gap to the mall
  for (const [i, [x, y, r]] of [[23249, 12857, 2], [23254, 12862, 2.6], [23258, 12869, 2.2], [23264, 12867, 2.4], [23268, 12861, 2.6], [23262, 12856, 2.2], [23272, 12855, 2.4], [23256, 12849, 1.8], [23273, 12864, 1.8], [23268, 12851, 1.9], [23317, 12875, 1.6], [23320.5, 12870, 2], [23323.5, 12864.5, 1.8], [23326, 12859.5, 1.5], [23259, 12829, 1.6], [23285.5, 12825.5, 2], [23290, 12829, 2.4], [23255, 12843, 1.7]].entries()) tree([x, y], r, i % 4 === 1 ? "pine" : "leaf", 4500 + i);
  for (const [i, q] of ([[23251, 12865], [23270, 12868], [23260, 12851]] as P[]).entries()) palm(q, 8, 4530 + i);
  // lamps along the footpath and the south-western drive
  for (const x of [23186, 23199, 23212, 23225, 23238]) lamp([x, 12912.6 + (x - 23200) * 0.06], 4.2);
  for (const q of [[23258, 12871], [23247, 12860]] as P[]) lamp(q, 4.6);
}

function shapes(s: Stage) {
  const { car, person, box, heightAt, rod, prism, on } = s;
  colonnade(s); shops(s); mosque(s); gatehouse(s); eight(s); billboard(s, [23327, 12993.5]);
  // the board at the western junction, before the triangular bed
  billboard(s, [23186.5, 12876]);
  // the fence along the road, open at the gate, and the banner posts behind it
  fence(s, [[23291, 13020], [23316, 13003], [23333, 12991.5]], 2.3);
  fence(s, [[23355.5, 12975.5], [23362, 12975], [23372, 12972], [23399.5, 12957]], 2.3);
  const inks = [[0xc8344c, 0xf0b23c], [0x8a3a9a, 0xe9e2ea], [0xd85a2c, 0x3f8fc0]];
  for (const [i, q] of ([[23301, 13011], [23314, 13002], [23326, 12994], [23362, 12972], [23376, 12968], [23389.5, 12961]] as P[]).entries()) banner(s, q, [0.8, -0.6], inks[i % 3][0], inks[i % 3][1]);
  // the guard's box at the foot of the western arc
  const k: P = [23253.5, 12880.5], gk = heightAt(...k);
  box(...k, [0.66, 0.75], 3, 3, gk, gk + 2.7, plain(0xe9e2d2, 0xe9e2d2, { neon: 0x7a6440 }));
  box(...k, [0.66, 0.75], 3.6, 3.6, gk + 2.7, gk + 2.9, { roof: Roof.HIP, slope: 0.35, wc: 0xd9c9ae, rc: 0xd9c9ae });
  // the bus shelter on the pavement by the road
  const b: P = [23396.5, 12961.5], gb = heightAt(...b), u: P = [0.89, -0.45];
  for (const e of [-2.2, 2.2]) for (const f of [-0.8, 0.8]) { const q: P = [b[0] + u[0] * e - u[1] * f, b[1] + u[1] * e + u[0] * f]; rod(q, gb, q, gb + 2.6, 0.07, 0x8d9499); }
  prism(ccw([[b[0] - 2.3, b[1] + 0.2], [b[0] + 1.9, b[1] - 1.9], [b[0] + 2.7, b[1] - 0.4], [b[0] - 1.5, b[1] + 1.7]]), gb + 2.6, gb + 2.85, plain(0x3a3d42));
  box(b[0], b[1], u, 3, 0.5, gb + 0.4, gb + 0.6, plain(0x9a7048));
  // cars waiting in the court, and people about
  for (const [i, [x, y]] of [[23303.3, 12950], [23307, 12956.5]].entries()) if (on([x, y])) car(x, y, [0.5, 0.866], 4600 + i * 7);
  for (let i = 0; i < 26; i++) { const q = polar(hash(i, 4601) * 360, i < 18 ? 31 + hash(i, 4602) * 6 : 11.8 + hash(i, 4602) * 2.8); if (on(q)) person(...q, 4610 + i); }
  for (const [i, x] of [23183, 23197, 23209, 23231].entries()) person(x, 12906 + hash(i, 4650) * 5, 4660 + i);
  planting(s);
}

export const gate: Resort = { name: "gate", zone: ZONES.gate, ground, shapes, tree: () => null };
