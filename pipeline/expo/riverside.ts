// The strip between the road north to Aksu and the river: the interchange's bare slopes, a yard of green-roofed works and two white houses
// under tiles among tall trees, citrus and sapling orchards, farmhouses and the recycling yard with its cabins and blue bales.
// Read off the satellite of summer 2026 and the aerial photograph of November 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { curve, left, rect, type Resort, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf2efe6, TILES = 0xb4563a, GREEN = 0xa9c6a6;
/** The slip road that climbs from the highway to the bridge. */
const SLIP: P[] = [[11439, 14217.9], [11403.3, 14220.2], [11386.7, 14233.7], [11368.1, 14255.4], [11356.3, 14275], [11347.3, 14298.9], [11333.6, 14348.2], [11325.7, 14368.3], [11314.9, 14395.9]];
/** The lanes of the works, round the houses and the sheds. */
const LANES: P[][] = [[[11308.3, 14435], [11328.9, 14442.1], [11336, 14444.6], [11417.9, 14473.2], [11426.5, 14468.4], [11431.6, 14455.8], [11441.2, 14430.7], [11433.9, 14354.4], [11430.4, 14350.2], [11376.6, 14330.8]], [[11405.7, 14274.4], [11399.1, 14274.5], [11395.6, 14278.3], [11376.6, 14330.8], [11336, 14444.6]]];
const FENCE: P[] = [[11328.9, 14442.1], [11342.4, 14403.2], [11332.8, 14398.5], [11393.8, 14260.5]];
/** Planted ground: outline, how far apart the trees stand and how broad they are. */
const ORCHARDS: { p: P[]; gap: number; r: number; u: P }[] = [
  { p: [[11297, 14476], [11348, 14470], [11351, 14527], [11297, 14531]], gap: 5.4, r: 2.4, u: [0.99, 0.12] },
  { p: [[11354, 14473], [11389, 14479], [11393, 14534], [11356, 14529]], gap: 4.6, r: 1.2, u: [0.99, 0.12] },
  { p: [[11238, 14734], [11250, 14693], [11329, 14712], [11318, 14758]], gap: 6.2, r: 2.9, u: [0.97, 0.23] },
  { p: [[11262, 14650], [11330, 14649], [11333, 14697], [11288, 14694], [11288, 14667], [11262, 14665]], gap: 6.2, r: 0.9, u: [0.97, 0.23] },
];
/** The trampled ground of the recycling yard. */
const YARD: P[] = [[11256, 14576], [11282, 14566], [11368, 14578], [11374, 14618], [11362, 14646], [11300, 14654], [11260, 14642]];
/** The tall close rows of trees that shelter the orchards and line the fence. */
const BELTS: { l: P[]; kind: "cypress" | "pine" | "leaf"; r: number }[] = [
  { l: [[11331, 14438], [11346, 14404], [11338, 14398], [11388, 14284], [11394, 14266]], kind: "cypress", r: 1.5 }, { l: [[11337, 14420], [11352, 14398], [11390, 14310]], kind: "pine", r: 2.8 },
  { l: [[11395, 14478], [11397, 14540]], kind: "cypress", r: 1.3 }, { l: [[11340, 14640], [11341, 14690], [11334, 14742]], kind: "leaf", r: 3.2 }, { l: [[11252, 14630], [11256, 14682], [11250, 14692]], kind: "leaf", r: 2.6 },
  { l: [[11262, 14698], [11330, 14710]], kind: "leaf", r: 2.6 }, { l: [[11300, 14466], [11390, 14468]], kind: "leaf", r: 2.6 }, { l: [[11443, 14420], [11438, 14350], [11441, 14310]], kind: "pine", r: 2.6 },
];
/** Cabins and containers standing in the yard: middle, the way they point, length, and the roof's colour. */
const CONTAINERS: [number, number, number, number, number][] = [
  [11266, 14604, 0.3, 6, 0xf2f2ee], [11273, 14606, 0.3, 6, 0xe4e6e4], [11280, 14608, 0.3, 6, 0x8a4a44], [11288, 14610, 0.3, 6, 0xf2f2ee], [11272, 14585.5, 1.83, 7, 0xeeeee8],
  [11291, 14603, 1.83, 12, 0xf4f4f0], [11295.5, 14590, 1.83, 8, 0xdfe3e4], [11302.5, 14592, 0.3, 7, 0xf4f4f0], [11305, 14586, 0.3, 7, 0xe9ebea], [11308, 14597.5, 0.3, 6, 0xf4f4f0],
  [11304, 14615, 1.83, 6, 0xf4f4f0], [11309, 14616.5, 1.83, 6, 0xdfe3e4], [11314, 14618, 1.83, 6, 0x8a4a44], [11319, 14619.5, 1.83, 6, 0xf4f4f0],
  [11337, 14609, 1.83, 8, 0xf4f4f0], [11342, 14611, 1.83, 8, 0xe4e6e4], [11347, 14612.5, 1.83, 8, 0xf4f4f0], [11352.5, 14618, 0.3, 6, 0x8a4a44], [11360, 14621, 0.3, 9, 0xf4f4f0], [11340, 14626.5, 0.3, 6, 0xf4f4f0], [11333, 14590, 1.83, 5, 0x7d8a94],
];
/** The blue tarpaulins over the sorted bales. */
const BALES: P[] = [[11314, 14590], [11319, 14587], [11324, 14594], [11329, 14589], [11333, 14598], [11338, 14594], [11327, 14601], [11321, 14581], [11355, 14605], [11359, 14597], [11356, 14592], [11276, 14575]];

export const riverside: Resort = {
  name: "riverside", zone: ZONES.riverside,
  edges: [{ l: FENCE, kind: "fence", h: 1.8 }],
  lamps: [[[11336, 14448], [11414, 14474]], [[11374, 14338], [11340, 14434]], [[11356, 14410], [11408, 14426], [11430, 14436]], [[11388, 14352], [11428, 14366]], [[11384, 14306], [11392, 14288], [11406, 14268]]],
  palmRows: [[[11342, 14180], [11366, 14180], [11392, 14188]], [[11340, 14215], [11347, 14250], [11338, 14290]]],
  tree: (x, y, r, k) => {
    if (inside(YARD, x, y) || ORCHARDS.some(o => inside(o.p, x, y))) return null;
    if (y < 14262) return r < 1.9 ? "palm" : k < 0.5 ? "pine" : "leaf";
    return r < 1.2 ? "bush" : x > 11420 ? "leaf" : k < 0.45 ? "pine" : k < 0.6 ? "cypress" : "leaf";
  },

  ground({ paint, way }) {
    // brown earth over the whole strip, thin grass in patches on the interchange's slopes and along the river
    paint(ccw(ZONES.riverside), C.GROVE);
    for (const p of [[[11406, 14236], [11434, 14240], [11436, 14262], [11410, 14258]], [[11402, 14485], [11418, 14520], [11412, 14560], [11398, 14530]]] as P[][]) paint(curve(p, 4), C.LAWN);
    for (const p of [[[11338, 14178], [11368, 14186], [11362, 14204], [11340, 14198]], [[11344, 14258], [11360, 14262], [11346, 14292], [11336, 14300]], [[11340, 14222], [11362, 14214], [11368, 14238], [11350, 14252]], [[11372, 14186], [11398, 14192], [11408, 14208], [11378, 14206]]] as P[][]) paint(curve(p, 4), C.SOIL);
    // the orchards' tilled floors, the burnt field, the bare lot and the recycling yard
    for (const o of ORCHARDS) paint(ccw(o.p), C.SOIL);
    paint(ccw([[11352, 14538], [11406, 14548], [11413, 14606], [11376, 14618], [11366, 14578]]), C.TILLED); paint(ccw([[11290, 14534], [11348, 14534], [11364, 14578], [11290, 14570]]), C.LOOSE);
    paint(ccw(YARD), C.LOOSE); paint(ccw([[11260, 14598], [11294, 14600], [11296, 14617], [11262, 14616]]), C.CONCRETE);
    // the works' paved yards, the gardens before the houses
    paint(ccw([[11352, 14414], [11362, 14396], [11412, 14404], [11433, 14428], [11426, 14447], [11415, 14450], [11390, 14440], [11356, 14422]]), C.CONCRETE);
    paint(ccw([[11358, 14403], [11408, 14420], [11406, 14426], [11356, 14410]]), C.KORDON); paint(ccw([[11364, 14414], [11386, 14421], [11388, 14417], [11366, 14410]]), C.LAWN);
    paint(ccw([[11386, 14356], [11434, 14372], [11430, 14396], [11390, 14384]]), C.CONCRETE); paint(ccw([[11380, 14300], [11394, 14296], [11440, 14312], [11438, 14345], [11384, 14330]]), C.CONCRETE);
    paint(ccw([[11392, 14284], [11408, 14290], [11416, 14308], [11388, 14308]]), C.PLAZA); paint(ccw([[11398, 14268], [11412, 14262], [11442, 14278], [11432, 14298], [11404, 14286]]), C.CONCRETE);
    paint(ccw([[11310, 14404], [11332, 14398], [11342, 14442], [11318, 14446]]), C.CONCRETE); paint(ccw([[11309, 14450], [11339, 14450], [11337, 14474], [11310, 14470]]), C.KORDON);
    paint(ccw([[11263, 14665], [11289, 14667], [11288, 14694], [11262, 14690]]), C.KORDON); paint(ccw([[11286, 14630], [11328, 14626], [11328, 14650], [11290, 14653]]), C.KORDON);
    // lanes, the slip road with its dashed middle
    for (const l of LANES) way(l, 4.6, C.CONCRETE);
    way([[11262, 14641], [11290, 14656], [11338, 14650], [11370, 14628]], 3, C.LOOSE); way([[11240, 14664], [11262, 14662]], 4, C.LOOSE);
    way(SLIP, 8, C.ASPHALT);
    walk(SLIP, 7, 2, (x, y, dx, dy) => { for (const q of thick([[x, y], [x + dx * 3, y + dy * 3]], 0.3)) paint(q, C.LINE, o => o === C.ASPHALT); });
  },

  shapes(s) {
    const { prism, box, turn, rod, solar, car, coach, person, tree, lamp, heightAt, plain, clear, on } = s;
    /** A house of plaster with rows of windows under a hip of tiles. */
    const house = (p: P[], h: number, wc: number, rc: number) => { const q = ccw(p), g = heightAt(...q[0]); prism(q, g - 0.6, g + h, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.42, wc, rc, floor: 3.2 }); return g; };
    /** A flat-roofed building. */
    const block = (p: P[], h: number, wc: number, rc: number, wall: number = Wall.SCHOOL) => { const q = ccw(p), g = heightAt(...q[0]); prism(q, g - 0.6, g + h, { wall, wc, rc, floor: 3.2 }); return g; };
    /** A works hall under a shallow roof of green sheet. */
    const hall = (p: P[], h: number) => { const g = heightAt(...p[0]); prism(ccw(p), g - 0.6, g + h, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.2, wc: WHITE, rc: GREEN }); return g; };
    // ---- the two white houses, their outbuildings, parked cars and clipped hedge
    for (const [p, door] of [[[[11356.3, 14437], [11362.8, 14420.8], [11385, 14430], [11377.5, 14444.7]], [11372, 14424]], [[[11391.3, 14448.3], [11397.5, 14436.3], [11419.7, 14444], [11412.5, 14455.8]], [11408, 14439]]] as [P[], P][]) {
      const g = house(p, 6.8, WHITE, TILES), u = unit(p[1], p[2]);
      box(...door, u, 8, 2.4, g + 3, g + 3.35, plain(WHITE, 0xd9d4ca)); for (const e of [-3.6, 3.6]) rod([door[0] + u[0] * e + u[1], door[1] + u[1] * e - u[0]], g, [door[0] + u[0] * e + u[1], door[1] + u[1] * e - u[0]], g + 3.1, 0.14, WHITE);
      box((p[0][0] + p[3][0]) / 2 + 2, (p[0][1] + p[3][1]) / 2 - 2, u, 0.8, 0.8, g + 7.5, g + 10.4, plain(0xe9e4da, 0x6d6862));
    }
    block([[11392, 14424], [11396.5, 14416.5], [11402, 14420], [11397.5, 14428]], 2.8, 0xd9dcdb, 0xb9bec1, Wall.PLAIN); block([[11412, 14420], [11416, 14413], [11423, 14417], [11419, 14424]], 2.6, 0xc9ced1, 0x8f9498, Wall.PLAIN);
    for (const [x, y, c] of [[11402.5, 14434, 0xf4f4f2], [11406.5, 14435.5, 0xf4f4f2], [11346, 14432, 0xf4f4f2], [11349, 14424, 0x39444f], [11351.5, 14417, 0xf4f4f2], [11352.5, 14410, 0xc8372d]]) car(x, y, [0.35, -0.94], Math.round(x * 5), c);
    s.hedge([[11370, 14401], [11390, 14409]], 0.9, 1.3, 9100);
    // ---- the gatehouse and shed by the road, the farmhouse north of the lanes with its dark red annex
    block([[11327, 14411], [11333, 14409], [11337.5, 14426], [11331.5, 14427.5]], 3.4, WHITE, 0xd6d0c2); block([[11323.5, 14432], [11329, 14430.5], [11331, 14438], [11325.5, 14440]], 2.8, 0xc9beb0, 0x9a8f80, Wall.PLAIN);
    { const g = block([[11311.4, 14465.8], [11316.1, 14451.6], [11327, 14455], [11322.3, 14469.2]], 6.2, WHITE, 0xb9b4aa); box(11317.5, 14462, [0.95, 0.32], 3, 3, g + 6.2, g + 7.6, plain(WHITE, 0xc9c4ba)); house([[11322.6, 14466.4], [11327, 14454], [11336.6, 14458.5], [11333.2, 14468.6]], 3.6, 0xd9cdb8, 0x8e4a46); }
    // ---- the works: the flat beige hall with its green porch, the long hall with its skylights, the southern shed, tanks and panels
    { const g = block([[11392.5, 14378], [11400, 14361.3], [11428.3, 14370], [11420.8, 14388.8]], 5.2, 0xe6e0d2, 0xcfc6b2, Wall.PLAIN); box(11405, 14376, [0.95, 0.31], 2.4, 1.8, g + 5.2, g + 6, plain(0xb9bec1, 0xd9dcdb)); hall([[11400, 14360.8], [11403, 14351.2], [11417, 14355.8], [11414.2, 14365.5]], 4.2); block([[11416, 14362], [11418.5, 14355], [11427, 14358], [11424.5, 14365]], 3.6, WHITE, 0xb9bec1, Wall.PLAIN); }
    { const p: P[] = [[11383.3, 14326.7], [11390.8, 14309], [11437.5, 14314], [11427.5, 14343]], g = hall(p, 5.6), u = unit(p[0], p[3]);
      for (let k = 0; k < 7; k++) box(11395.5 + u[0] * k * 4.6, 14320.5 + u[1] * k * 4.6, u, 2.2, 2.4, g + 6.6, g + 8.7, plain(0xe9ebea, 0xfbfbf8));
      for (let k = 0; k < 5; k++) box(11388 + k * 8.6, 14313 + k * 2.4, u, 1.8, 0.3, g, g + 3, plain(0x46586a, 0x46586a, k % 2 ? { neon: 0xffd48a } : {})); }
    hall([[11409, 14283], [11415, 14268], [11438, 14277.5], [11432, 14294]], 4.6);
    { const g = heightAt(11405, 14300); for (const [x, y] of [[11405.5, 14299], [11411.5, 14301.5]]) turn(x, y, [[g, 2.1], [g + 4.2, 2.1], [g + 5, 0.4]], 0xf2f2ee);
      for (let k = 0; k < 8; k++) turn(11399.5 + k * 2.5, 14306.5 + k * 0.85, [[g, 1.05], [g + 0.9, 1.05]], k % 2 ? 0xc8642d : 0xb23a34);
      solar(rect([11408.5, 14290.5], [0.94, 0.34], 17, 5), g, [0.94, 0.34], 2.2); for (const e of [-4, 4]) rod([11416 + e, 14305], g, [11416, 14306], g + 8, 0.16, 0x9a4236); }
    // ---- the recycling yard: cabins and containers in rows, bales under blue sheets, sorted heaps, lorries and pickers
    for (const [x, y, a, l, c] of CONTAINERS) { const g = heightAt(x, y), u: P = [Math.cos(a), Math.sin(a)]; box(x, y, u, l, 2.6, g - 0.2, g + 2.6, { roof: Roof.METAL, wc: c === 0x8a4a44 ? 0x8a4a44 : 0xdfe1dd, rc: c }); box(x + u[1] * 1.32, y - u[0] * 1.32, u, 1.1, 0.1, g, g + 2.1, plain(0x46586a)); }
    for (const [i, q] of BALES.entries()) { const g = heightAt(...q), a = hash(i, 9201) * 1.2 - 0.3, u: P = [Math.cos(a), Math.sin(a)]; box(...q, u, 4 + hash(i, 9202) * 3, 2.6 + hash(i, 9203) * 1.4, g - 0.3, g + 1.2 + hash(i, 9204) * 1.1, { roof: Roof.VAULT, slope: 0.35, wc: 0x2f62b0, rc: i % 4 === 3 ? 0x5c86c4 : 0x2f6fc4 }); }
    for (let k = 0; k < 130; k++) { const x = 11296 + hash(k, 9211) * 68, y = 14574 + hash(k, 9212) * 32; if (!clear(x, y, 0.9)) continue; const z = heightAt(x, y); box(x, y, [Math.cos(k), Math.sin(k)], 0.9 + hash(k, 9213) * 1.8, 0.7 + hash(k, 9214), z, z + 0.3 + hash(k, 9215) * 0.9, plain([0xb9a88e, 0xd9d4ca, 0x8d8a84, 0x9a6a48, 0x5c86c4, 0xe4e6e4][k % 6])); }
    { const g = heightAt(11275, 14594), u: P = [0.96, 0.27]; rod([11262, 14570], g, [11262, 14570], g + 3, 0.12, 0x9aa0a4); coach(11282, 14629, u, 7, 0xf4f4f0); box(11289, 14578, u, 6, 2.4, g + 0.5, g + 2.3, plain(0x3f8f5a)); box(11293.2, 14579.2, u, 2, 2.3, g + 0.4, g + 2.8, { wall: Wall.GLASS, wc: WHITE, rc: WHITE }); box(11322, 14610, [0.3, 0.95], 2.2, 1.3, g, g + 1.8, plain(0xf0b92c)); }
    for (const [x, y] of [[11316, 14606], [11326, 14584], [11345, 14601], [11301, 14606], [11278, 14598], [11296, 14574], [11349, 14594]]) person(x, y, Math.round(x + y));
    lamp([11268, 14619], 6); lamp([11330, 14622], 6);
    // ---- the houses north of the yard: red roof, white annexes, the farmhouse among its saplings
    house([[11292.5, 14637.5], [11299.5, 14636.5], [11300.5, 14647.5], [11293.5, 14648.5]], 3.4, WHITE, 0xa8403c); block([[11300.5, 14640], [11309, 14639], [11310, 14650], [11301.5, 14651]], 3.4, WHITE, 0xe4e6e4);
    { const g = block([[11304, 14627], [11321, 14629.5], [11319.5, 14641], [11302.5, 14638]], 6.2, WHITE, 0xcfc8bc); box(11312, 14634, [0.99, 0.14], 5, 4, g + 6.2, g + 7.8, plain(WHITE, 0xb9b4aa)); solar(rect([11317, 14633], [0.99, 0.14], 5, 7), g + 6.2, [0.99, 0.14], 2.2); }
    block([[11281, 14625], [11289, 14627], [11287.5, 14633], [11279.5, 14631]], 2.8, 0xdfe1dd, 0x6a94b8, Wall.PLAIN);
    { const g = block([[11266.5, 14669], [11282, 14672.5], [11279, 14688], [11264, 14684.5]], 6.4, WHITE, 0xc9c4ba); box(11272, 14677, [0.97, 0.23], 6, 5, g + 6.4, g + 8.2, plain(WHITE, 0xb9b4aa)); block([[11282, 14674], [11286.5, 14675], [11284.5, 14686], [11280, 14685]], 3.2, 0xf2efe6, 0xe9e6de); }
    for (const [x, y] of [[11259, 14664], [11258, 14672]]) car(x, y, [0.25, -0.97], Math.round(x + y), 0xf4f4f2);
    // ---- orchards in their rows
    for (const [n, { p, gap, r, u }] of ORCHARDS.entries()) { const v = left(u), c = p[0]; for (let i = -16; i < 18; i++) for (let j = -16; j < 18; j++) { const q: P = [c[0] + u[0] * i * gap + v[0] * j * gap, c[1] + u[1] * i * gap + v[1] * j * gap]; if (inside(p, ...q) && clear(...q, 0.6)) tree(q, r * (0.85 + hash(i, j, 9300 + n) * 0.3), r < 1.5 ? "bush" : "citrus", 9400 + n * 500 + i * 37 + j); } }
    // ---- the shelter belts
    for (const [n, { l, kind, r }] of BELTS.entries()) walk(l, r * 1.55, 1, (x, y, _dx, _dy, at) => { if (on([x, y]) && clear(x, y, r * 0.5)) tree([x, y], r * (0.85 + hash(n, Math.round(at), 9500) * 0.3), kind, 9600 + n * 100 + Math.round(at)); });
  },
};
