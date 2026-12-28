// The old town inside the walls, its harbour, and Karaalioğlu Parkı: what the map lacks or has wrong, measured on
// straightened satellite images (local metres). Houses keep their mapped outlines; roofs.ts says what covers them.
import { builder, type Kit } from "./build.ts";
import { disc, hash, thick, walk } from "./grid.ts";
import type { P } from "./geo.ts";
import { CANOPY, PORCH, SHEET, SLAB, TILES, park, shades, statue, tent, venues, type Tools } from "./falez.ts";
import { pick } from "./props.ts";
import { C, Roof, Tex, Wall } from "./shapes.ts";

type Row = number[];
const STONE = 0xd9c4a0, TILE = 0xc4603f, LEAD = 0x8fa1a9;

/** Streets on the map that are paved for walking: round the fountain, and into the park. */
export const WALKED = new Set([431455138, 431455139, 110321840]);
/** Monuments nothing grows in front of [x, y, radius]. */
const OPEN: Row[] = [[-42, 309, 13], [177, -93, 9], [-231, 184, 15], [257, 290, 9], [98, -326, 15], [-134, 219, 8], [-115, 224, 8], [-20, 266, 7], [-135, -4, 7], [109, 293, 6], [264, -32, 5], [-94, 220, 13], [-91, 343, 6], [-84, 140, 5], [-590, -194, 11], [151, -369, 20], [426, -530, 26], [361.5, -263.5, 24]];
export const inOpen = (x: number, y: number) => OPEN.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);

/** Piers whose boats are listed below instead of being thrown at random. */
export const MARINA = new Set([1273529712, 1273529713, 1273529714]);
/** Every boat at its berth: stern and bow. */
const BOATS: Row[] = [[-273.7, -53.3, -261.2, -63.8], [-266.9, -49.4, -257.7, -61.0], [-262.1, -47.5, -254.4, -59.0], [-255.4, -44.6, -247.7, -57.1], [-253.5, -43.7, -243.8, -53.3], [-251.5, -36.0, -235.2, -51.3], [-244.8, -33.1, -226.5, -50.4], [-276.0, -61.9, -268.8, -68.7], [-237.1, -20.6, -222.7, -35.0], [-232.3, -16.7, -221.7, -27.3], [-226.5, -13.8, -215.0, -26.3], [-219.8, -10.0, -213.1, -20.6], [-216.0, -6.2, -209.2, -17.7], [-211.2, -4.2, -204.4, -15.8], [-205.4, 1.5, -201.9, -11.5], [-192.9, 1.0, -198.7, -11.5], [-188.1, -2.3, -193.5, -15.4], [-181.9, -4.2, -188.1, -29.2], [-175.0, -7.1, -180.8, -32.1], [-165.4, -9.4, -172.7, -36.0], [-157.3, -11.9, -165.0, -38.5], [-146.7, -16.7, -150.6, -35.0], [-139.0, -17.7, -143.8, -38.5], [-124.6, -23.5, -130.8, -33.1], [-120.8, -25.0, -126.9, -37.3], [-116.5, -26.3, -121.7, -37.3], [-112.5, -32.1, -119.4, -42.7], [-106.3, -35.0, -113.1, -47.5], [-100.0, -36.9, -109.2, -51.3], [-76.5, -60.0, -90.0, -59.0], [-76.9, -56.5, -83.8, -55.2], [-84.2, -77.3, -97.7, -70.6], [-85.2, -86.9, -95.8, -80.2], [-91.9, -92.3, -114.0, -81.2], [-98.1, -101.3, -113.1, -95.2], [-101.2, -105.8, -119.8, -98.5], [-103.8, -110.4, -121.7, -103.3], [-107.9, -114.2, -121.7, -110.0], [-111.5, -119.0, -127.5, -114.2], [-117.3, -128.8, -123.5, -127.3], [-119.8, -132.5, -125.6, -133.5], [-122.7, -137.3, -128.5, -136.5], [-126.2, -143.1, -144.8, -137.3], [-158.3, -113.5, -172.7, -117.3], [-169.8, -121.2, -169.8, -127.7], [-166.0, -121.0, -166.0, -127.7], [-163.5, -120.8, -163.5, -127.3], [-156.0, -120.2, -156.0, -127.3], [-152.7, -120.0, -152.7, -126.3], [-147.7, -119.6, -147.7, -127.3], [-137.7, -119.2, -137.7, -127.3], [-135.4, -119.4, -135.4, -126.9], [-150.6, -74.4, -144.2, -74.6], [-259.2, -73.5, -256.9, -82.1], [-255.4, -82.1, -245.8, -73.5], [-247.3, -87.3, -241.0, -94.6], [-239.6, -117, -218, -96.4], [-201.5, -162.7, -201.5, -155.0], [-195.8, -162.7, -195.8, -151.5], [-192.3, -162.7, -192.3, -150.8], [-189.0, -162.7, -189.0, -151.2], [-185.6, -162.7, -185.6, -150.4], [-182.3, -162.7, -182.3, -151.5], [-178.8, -162.7, -178.8, -152.7], [-175.6, -162.7, -175.6, -152.1], [-172.3, -162.7, -172.3, -153.1], [-169.2, -162.7, -169.2, -151.9], [-166.3, -162.7, -166.3, -153.5], [-163.5, -162.7, -163.5, -153.1], [-160.4, -162.7, -160.4, -153.8], [-157.5, -162.7, -157.5, -152.7], [-154.4, -162.7, -154.4, -153.5], [-151.3, -162.7, -151.3, -153.1], [-148.3, -162.7, -148.3, -152.3], [-145.4, -162.7, -145.4, -153.5], [-141.9, -162.7, -141.9, -150.0], [-138.5, -162.7, -138.5, -153.1], [-135.0, -162.7, -135.0, -153.8]];

/** Paved, planted and planked ground, in the order it is laid. */
const GROUND: [number, P[]][] = [
  // gardens the map calls orchards
  [C.GRASS, [[107, 291], [158.6, 291], [172, 280], [165, 237], [150, 229], [130, 206], [107, 215], [104, 260]]], [C.GRASS, [[283, 262], [318, 262], [342, 250], [324, 233], [300, 226], [284, 240]]],
  // the harbour: the western mole, the theatre by the water
  [C.QUAY, [[-283, -64], [-276, -60], [-240, -92], [-224, -78], [-214, -88], [-232, -112], [-254, -111], [-262, -122], [-272, -118], [-296, -82]]],
  [C.PAVE, [[-318, -60], [-316, -38], [-300, -36], [-288, -48], [-291, -58], [-298, -67]]],
  // Mermerli's cove
  [C.SHINGLE, [[-100, -152], [-85, -157], [-72, -164], [-63, -171], [-57, -184], [-62, -186], [-68, -176], [-78, -169], [-90, -163], [-101, -160]]],
  // Hıdırlık: brown decks and bridges over the dig, the paved way to the round terrace
  [C.UMBER, [[50, -298.6], [58.6, -295.7], [74.3, -304.3], [73.6, -322.9], [64.3, -321.4], [58.6, -310]]], [C.UMBER, [[85.7, -333.6], [110, -331.4], [130, -325.7], [137.1, -335.7], [118.6, -351.4], [114.3, -348.6], [105.7, -340], [87.1, -340.7]]],
  [C.UMBER, [[121.4, -365.7], [130, -361.4], [132.9, -375.7], [125.7, -377.1]]], [C.PAVE, [[84, -310], [106, -308], [112, -318], [108, -331], [88, -332], [82, -322]]],
  [C.PLAZA, [[104, -292], [112, -298], [118, -306], [146, -347], [141, -351], [112, -313], [98, -300], [100, -293]]], [C.PLAZA, [[146, -347], [163, -353], [170, -370], [160, -389], [146, -389], [134, -380], [129, -366], [134, -353]]],
  [C.PAVE, [[137, -322], [156, -314], [166, -332], [150, -342]]],
  // Karaalioğlu: the round fountain at the end of the street, the walks down to the sea
  [C.PLAZA, [[596, -251], [622, -259], [645, -272], [656, -300], [650, -323], [620, -325], [598, -318], [562, -307], [578, -276]]], [C.PLAZA, [[384, -92], [398, -95], [404, -112], [399, -140], [396, -165], [391, -200], [381, -244], [340, -248], [350, -222], [360, -200], [364, -167], [372, -138], [382, -113]]], [C.GRASS, disc(393, -155, 5, 20)], [C.LAWN, [[372, -226], [377, -224], [373, -242], [368, -241]]],
  [C.PLAZA, [[353, -287], [365, -287], [356, -318], [349, -341], [338, -345], [338, -334], [344, -330]]], [C.PLAZA, [[326, -372], [338, -371], [362, -385], [380, -404], [470, -444], [483, -440], [486, -449], [470, -456], [372, -412], [334, -384]]],
  [C.PLAZA, [[311, -428], [318, -436], [308, -466], [300, -462], [303, -447], [290, -456], [284, -458], [240, -434], [241, -430], [288, -453]]], [C.PLAZA, [[222, -440], [281, -468], [279, -472], [221, -443]]], [C.PLAZA, disc(293, -481, 15.6, 32)], [C.LAWN, disc(293, -481, 5, 24)],
  [C.PLAZA, [[306, -468], [312, -462], [372, -484], [374, -492], [340, -492], [306, -488]]], [C.PLAZA, disc(426, -530, 28, 44)], [C.PLAZA, [[404, -500], [420, -494], [462, -506], [472, -530], [452, -545]]],
];
/** What a dig is covered with: glass floors to look down through. */
const GLASS: P[][] = [
  [[90.7, -341.4], [104.3, -340.7], [112.9, -354.3], [102.9, -360], [91.4, -344.3]], [[115.7, -351.4], [135.7, -338.6], [144.3, -347.9], [130, -361.4], [125.7, -367.1], [115, -361.4]], [[72.9, -305.7], [86.4, -311.4], [82.1, -324.3], [72.9, -318.6]],
  [[86.4, -339], [90, -341], [112, -331], [130, -323], [127, -320], [106, -328]],
];
const VENUES: Row[] = [
  // the western mole's long white building, the terraces along the quay
  [-266.5, -114, -257.6, -107.6, 38, SLAB, 0xf4f4f0, 3.6], [-292, -78.4, -285, -72, 7, TILES, 0xb0564a, 3.6],
  [-342, 36, -316.6, 45, 5, TILES, 0xb8684e, 3.4], [-309.6, 34.6, -291.6, 50, 5, TILES, 0xb8684e, 3.6], [-294.6, 51, -290.6, 66, 5, TILES, 0xb8684e, 3.6], [-280, 70.6, -251.4, 87.4, 5, TILES, 0xb8684e, 3.4], [-262, 66, -251, 72, 8, CANOPY, 0xefe2c8, 3],
  [-262.6, -1, -248.6, 7, 6.4, CANOPY, 0xefe2c8, 3.2], [-250, -14, -222, 2, 4, CANOPY, 0xf4ecdc, 2.9], [-197, 16.6, -177.4, 9.6, 6.6, CANOPY, 0x8fa0b4, 3.4],
  [-112, -29, -103, -33, 6, CANOPY, 0xe9e4da, 3], [-93, -31.6, -73, -36.4, 9, SHEET, 0x9fa4a4, 3.2], [-62, 4, -58, -6, 6, SLAB, 0xf0e6da, 3.6],
  // cafés by Hıdırlık and in the park
  [58.4, -293.4, 80, -300.6, 13, CANOPY, 0xefe2c8, 3.4], [95.4, -305, 112.4, -301.4, 6, CANOPY, 0xf2e6cf, 3], [137.6, -322.6, 151.6, -315.6, 4.6, SHEET, 0x8a5a4a, 3.2], [165.4, -297, 183.6, -289.8, 4.4, CANOPY, 0xf6f5f1, 3], [160, -286.4, 181.4, -277.4, 9, PORCH, 0xe9e4da, 2.8],
  [158, -338, 171, -331.6, 9, CANOPY, 0x4d545c, 3], [177, -335, 187, -329.6, 8, SLAB, 0xf0ece2, 3.4], [421, -399, 440, -407.4, 5, CANOPY, 0xf6f5f1, 3],
  // by the old stadium
  [595, -262, 620, -272, 6, SLAB, 0xe6dccb, 3.4], [614, -309, 624, -300, 5, TILES, 0xb8684e, 3.2],
  // Mackbear and its neighbours on Kadir Paşa's corner
  [366, -147.6, 374, -145, 9, SLAB, 0xe9dcc8, 4], [335, -167, 341, -165, 6, CANOPY, 0xf6efe0, 3],
];
const SHADES: Row[] = [
  [-98, -156.6, -70, -168, 9, 0xf6f5f1], [-65, -172, -60.6, -183, 4, 0xf6f5f1], [-71.6, -191, -61.4, -191, 4, 0xf0c33c], [-266, 9, -254, 14, 4, 0xefe2c8], [-122, 226, -118, 219, 2, 0xf6efe0], [48, -272, 66, -280, 5, 0x4d545c], [-60, -4, -56, -14, 3, 0xf6f5f1],
  [340, -541, 354, -556, 6, 0xf6f5f1], [343, -537.6, 357, -552.6, 6, 0xd9482f],
];
const PARKED: Row[] = [[-275.6, -73.4, -248, -100, 13], [-12.6, 280, -13.6, 268, 0], [-5.6, 272, 5.6, 270, 5], [-29.4, 311.6, -26.6, 316, 0], [246, 318, 236, 322, 3], [208, 318, 224, 309, 4], [120.6, 346, 132, 340, 4]];
/** Pillars of rock that stand in the water under the cliffs [x, y, radius, height]. */
const ROCKS: Row[] = [
  [113, -396, 7, 7], [121, -417, 4, 5], [130, -427, 6.5, 8], [147.4, -430, 9, 11], [162, -441, 5.6, 8], [174, -444, 8, 13], [191, -447, 9.4, 14], [158, -456, 4, 6], [191, -468, 4.6, 6], [224, -478, 9.4, 12], [223, -495, 5, 6], [260, -522, 7.4, 10], [262, -530, 5, 8], [270, -515, 8, 12], [278, -530, 5, 6], [298, -531, 8, 9], [316, -540, 6.6, 8], [325, -554, 4.4, 5], [336, -556, 4, 5], [335, -566, 6, 7], [362, -562, 6.6, 9], [370, -576, 6, 6],
  [-78, -231, 5.4, 6], [-70, -226, 2.6, 3], [-66, -270, 3.6, 7], [-65, -276, 3.4, 5], [-34, -296, 4, 6], [-32, -278, 2.6, 4], [-32, -259, 4, 4], [-54, -254, 3, 4], [11, -309, 5, 7], [0, -321, 6, 9], [-3, -329, 5, 7], [18, -350, 6.4, 12], [19, -341, 3.4, 9], [27, -343, 4, 7], [29, -349, 4, 7], [23, -360, 4, 6], [50, -336, 8, 14], [57, -334, 6, 12], [36, -341, 2.6, 4], [-8, -288, 5.6, 6], [90, -384, 6, 8], [94, -393, 5, 7], [75, -377, 3.8, 4], [60.7, -347, 3, 4], [88, -372, 4, 6],
  [-1296.4, -792.9, 11, 15], [-1286, -790, 7, 12], [-1298.6, -804, 6, 7], [-1272.9, -807, 6, 7], [-1459.3, -935.7, 4, 4], [-1571, -996, 5.6, 6], [-1092.9, -687.9, 3.2, 4], [-1082.9, -681.4, 5, 6], [-1009.6, -630.6, 4.6, 6], [-1009.6, -640.6, 5.4, 6], [-1018, -637, 4.6, 7], [-1080.8, -682.7, 3.6, 3],
];
/** The big trees of the old gardens and the quay [x, y, radius]. */
const SINGLE: Row[] = [[393, -155, 7.4], [366, -148, 6], [360, -156, 6], [357, -146, 5], [-257, -22, 5], [-268, -17, 5], [-262, -29, 4], [-104, -12, 7], [-95, -20, 6], [-112, 8, 4], [-128, 6, 3], [-138, 16, 3], [147, -290, 6], [152, -283, 4], [-58, 228, 5], [-55, 219, 5], [-54, 209, 4], [-93, 252, 4], [-85, 245, 5], [-78, 233, 5], [-110, 297, 5], [-119, 305, 4], [-88, 305, 3.4]];

/** Boulders heaped on the seaward sides of the moles. */
const ARMOUR: P[][] = [[[-298, -80], [-280, -110], [-270, -125], [-257, -126], [-249, -117]], [[-206, -157], [-219, -164], [-222, -175], [-209, -184], [-140, -184], [-124, -177]]];

export function kaleiciGround(paint: Kit["paint"]) {
  const street = new Set<number>([C.ASPHALT, C.LINE, C.RAIL, C.BALLAST]), free = (o: number) => !street.has(o);
  paint(disc(361.5, -263.5, 25, 48), C.PLAZA); paint([[523, -270], [552, -270], [552, -234], [523, -234]], C.LAWN);
  for (const [c, p] of GROUND) paint(p, c, c === C.QUAY || c === C.SHINGLE ? o => free(o) && o !== C.SEA : free);
  // stone from wall to water round the harbour, whatever the streets on it are called
  paint([[-316, -72], [-300, -58], [-262, -14], [-246, 6], [-206, 20], [-180, 16], [-128, 8], [-86, -24], [-62, -42], [-56, -70], [-84, -122], [-108, -170], [-190, -176], [-240, -130], [-290, -130]], C.QUAY, o => o === C.ASPHALT || o === C.LINE);
  const arc = (x: number, y: number, r: number, w: number, a0: number, a1: number, c: number) => { const l: P[] = []; for (let a = a0; a <= a1 + 0.01; a += 0.08) l.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); for (const q of thick(l, w, false)) paint(q, c, free); };
  for (const r of [10, 14.6, 19.4, 24]) arc(361.5, -263.5, r, 0.9, 0, 6.3, C.PAVERS);
  paint(disc(361.5, -263.5, 7.6, 32), C.RIM); paint(disc(361.5, -263.5, 6.8, 32), C.WATER);
  // the star of green marble round The Hand
  for (let k = 0; k < 8; k++) { const a = k * 0.785; paint([[426, -530], [426 + Math.cos(a - 0.24) * 7.4, -530 + Math.sin(a - 0.24) * 7.4], [426 + Math.cos(a + 0.24) * 7.4, -530 + Math.sin(a + 0.24) * 7.4]], C.LAWN); }
  arc(426, -530, 7.8, 0.6, 0, 6.3, C.PAVERS);
  // rows of seats by the harbour
  for (let r = 6; r < 18; r += 1.6) arc(-309, -52, r, 0.8, -0.55, 1.25, r % 3.2 < 1.6 ? C.PAVERS : C.PLAZA);
  // the school's playground
  paint([[298, -130], [324, -135.4], [321, -150], [306, -156], [295, -147]], C.CLAY); paint([[300.6, -133], [320, -137], [318, -144.6], [298.6, -140.6]], C.ACRYLIC); for (const q of thick([[310.3, -135], [308.3, -142.6]], 0.4, false)) paint(q, C.LINE);
}

/** Builds the monuments and returns the ways they replace. */
export function kaleiciLandmarks(kit: Kit & { outline(id: number): P[] }): number[] {
  const { box, heightAt, outline } = kit, { prism, turn, foot, dome } = builder(kit);
  const wall = { wall: Wall.STONE, wc: STONE, rc: 0xc9b797, floor: 4 };
  // Şehzade Korkut Camii: the old basilica under its new tiles, the nave's roof above those of the aisles
  {
    const p: P[] = [[187.4, -97.9], [217.9, -102.6], [223.1, -74.3], [190.7, -70]], c: P = [204.8, -86.2], u: P = [0.989, -0.15], n: P = [0.15, 0.989], { low, mid: b } = foot(p), rect = (l: number, w: number, o = 0): P[] => [[-l, -w], [l, -w], [l, w], [-l, w]].map(([i, j]) => [c[0] + u[0] * i + n[0] * (j + o), c[1] + u[1] * i + n[1] * (j + o)]);
    prism(p, low - 2, b + 6.4, { ...wall, wc: 0xd6bd94, rc: TILE, roof: Roof.HIP, slope: 0.2 });
    prism(rect(14.4, 6), b + 6, b + 10.4, { ...wall, wc: 0xdcc69c, rc: TILE, roof: Roof.HIP, slope: 0.5 });
    for (let k = -11; k <= 11; k += 3.7) for (const [w, z] of [[1.5, 2], [1, 2.5]]) box(c[0] + u[0] * k - n[0] * 6.05, c[1] + u[1] * k - n[1] * 6.05, u, w, 0.14, b + 7.6, b + 7.4 + z, { wc: 0x3a4650, rc: 0x3a4650 });
    for (let k = -12; k <= 12; k += 4) for (const [w, z] of [[2.1, 3.4], [1.5, 4.1]]) { const e = -15.1; box(c[0] + u[0] * k + n[0] * e, c[1] + u[1] * k + n[1] * e, u, w, 0.2, b + 0.8, b + z, { wc: 0x4a4038, rc: 0x4a4038 }); }
    prism(rect(3.4, 3.4).map(([x, y]): P => [x + u[0] * 17.4, y + u[1] * 17.4]), low - 1, b + 5.4, { ...wall, wc: 0xd6bd94, rc: TILE, roof: Roof.HIP, slope: 0.4 });
  }
  // Sultan Alaaddin Camii, once the church of the Panaya: a broad tiled roof on plain cream walls
  {
    const p = outline(1051493574), { low, mid: b } = foot(p);
    prism(p, low - 1, b + 8.4, { wall: Wall.PLAIN, wc: 0xeadfc6, rc: TILE, roof: Roof.HIP, slope: 0.42 });
    p.forEach((q, i) => { const z = p[(i + 1) % p.length], l = Math.hypot(z[0] - q[0], z[1] - q[1]), d: P = [(z[0] - q[0]) / l, (z[1] - q[1]) / l]; if (l > 6) for (let k = 3; k < l - 1; k += 3.6) for (const [w, t] of [[1.2, 5.8], [0.8, 6.3]]) box(q[0] + d[0] * k + d[1] * 0.05, q[1] + d[1] * k - d[0] * 0.05, d, w, 0.14, b + 3.4, b + t, { wc: 0x46525c, rc: 0x46525c }); });
  }
  // Ahi Yusuf Camii: a small tiled mosque with its founder's tomb
  { const p = outline(221373462), { low, mid: b } = foot(p); prism(p, low - 1, b + 5.6, { ...wall, rc: 0xb8543e, roof: Roof.HIP, slope: 0.42 }); prism(disc(-3.6, -91, 2.6, 8), heightAt(-3.6, -91) - 1, b + 4.4, { ...wall, rc: LEAD, roof: Roof.HIP, slope: 0.8 }); }
  // İmaret Camii: one low dome of eight pale faces
  { const p = outline(123150753), { low, mid: b } = foot(p), x = 109, y = 305; prism(p, low - 1, b + 6, { ...wall, rc: 0xb9b7b2 }); prism(disc(x, y, 8.4, 8), b + 5.8, b + 8, { ...wall, rc: 0xb4b9b6, roof: Roof.HIP, slope: 0.42 }); turn(x, y, [[b + 10.8, 0.3], [b + 13, 0.08]], 0xd9b45a); }
  // Karakaş Camii: tiled domes on a cross
  {
    const p = outline(307703704), { low, mid: b } = foot(p), x = 299, y = 333;
    prism(p, low - 1, b + 5.6, { ...wall, wc: 0xe6d3b0, rc: 0xb9a68a });
    for (const [dx, dy, r] of [[0, 0, 5.4], [7.6, 3.4, 3], [-7.6, -3.4, 3], [-3.4, 7.6, 3], [3.4, -7.6, 3]]) dome(x + dx, y + dy, b + (r > 4 ? 7 : 5.4), r, TILE, Tex.TILES);
    turn(309, 322, [[b, 1.7], [b + 5, 1.6], [b + 6.4, 1.05], [b + 19, 0.95], [b + 19.6, 1.7], [b + 20.8, 1.7], [b + 20.9, 0.75], [b + 24.6, 0.75]], 0xe6d9bd, Tex.STONE); turn(309, 322, [[b + 24.6, 1], [b + 29, 0.12]], LEAD, Tex.LEAD);
  }
  // round Yivli Minare: Zincirkıran's and Nigar Hatun's tombs, the medrese's long glass roof and the roofless one opposite
  { const b = heightAt(-149, 271); prism(disc(-149, 271, 4.1, 8), b - 2, b + 6.6, { ...wall, wc: 0xe3d3b3, rc: 0xcbb48c }); prism(disc(-149, 271, 3.9, 8), b + 6.6, b + 7, { ...wall, rc: 0xbfae8e, roof: Roof.HIP, slope: 1.1 }); }
  { const b = heightAt(-139, 262); prism(disc(-139, 262, 3.3, 6), b - 1, b + 4.8, { ...wall, wc: 0xe3d3b3, rc: TILE, roof: Roof.HIP, slope: 0.7 }); }
  { const p = outline(1063659247), { low, mid: b } = foot(p); prism(p, low - 1, b + 5.2, { ...wall, rc: 0x9fb0b4, roof: Roof.GLASSHOUSE }); }
  {
    const p: P[] = [[-103, 217.9], [-83, 215.7], [-87, 238.6], [-105.7, 238.6]], b = heightAt(-95, 228);
    p.forEach((a, i) => { const z = p[(i + 1) % 4], l = Math.hypot(z[0] - a[0], z[1] - a[1]), d: P = [(z[0] - a[0]) / l, (z[1] - a[1]) / l]; for (let k = 0.8; k < l; k += 1.7) box(a[0] + d[0] * k, a[1] + d[1] * k, d, 1.75, 1, b - 1, b + 2.4 + hash(i, Math.round(k * 10), 640) * 1.8, { ...wall, wc: 0xd9c8a6, rc: 0xe6d8b8 }); });
    for (const [x, y] of [[-99, 224], [-93, 223], [-91, 231], [-98, 232]]) box(x, y, [0.98, -0.1], 3.6, 0.9, b - 0.5, b + 1.5, { ...wall, rc: 0xe6d8b8 });
    box(-104.6, 228, [0.1, 1], 5.4, 2, b - 1, b + 7, { ...wall, wc: 0xf1e6cf, rc: 0xf4ecdc }); box(-105.7, 228, [0.1, 1], 2.2, 0.16, b, b + 4.2, { wc: 0x4a4038, rc: 0x4a4038 });
  }
  // Karatay Medresesi's carved marble doorway, facing the lane
  { const b = heightAt(-85, 146); box(-84, 145.4, [0.88, -0.47], 5.6, 1.6, b - 1, b + 6.4, { ...wall, wc: 0xf1e9da, rc: 0xf8f2e6 }); for (const [w, t] of [[2.4, 3.8], [1.6, 4.5], [0.8, 5]]) box(-84.4, 144.5, [0.88, -0.47], w, 0.16, b, b + t, { wc: 0x5a5048, rc: 0x5a5048 }); }
  // Aya Yorgi, now the Kaleiçi museum's gallery: a stone hall behind a low bell gable
  { const b = heightAt(243.4, 113); box(243.4, 112.6, [0.98, -0.12], 3.4, 0.9, b, b + 9, { ...wall, wc: 0xe6d3b0, rc: 0xf1e6cf }); box(243.4, 112.1, [0.98, -0.12], 1.3, 0.14, b + 6.4, b + 8.2, { wc: 0x5a5048, rc: 0x5a5048 }); }
  // lengths of the city wall the map leaves out: from Hadrian's gate east, north of the medreses, above the harbour stairs
  for (const l of [[[268.6, 275.4], [276, 270], [290, 266.6], [304, 263.6]], [[-131.4, 280.6], [-118, 282.6], [-104, 283], [-94.6, 283.4]], [[232, 292], [224, 298], [216, 303]], [[-84, 299], [-77, 298.6], [-76, 288], [-82, 280]]] as P[][]) walk(l, 2.3, 1.1, (x, y, dx, dy, at) => {
    const b = heightAt(x, y), h = 4.4 + hash(Math.round(x + y), 641) * 1.8;
    box(x, y, [dx, dy], 2.34, 2, b - 1, b + h, { ...wall, wc: 0xcdb18a, rc: 0xc2ab8a }); if (Math.round(at / 2.3) % 2) box(x, y, [dx, dy], 1.1, 0.6, b + h, b + h + 0.9, { ...wall, wc: 0xcdb18a, rc: 0xdac39c });
  });
  return [1051493574, 221373462, 123150753, 307703704, 1063659247];
}

export function kaleiciShapes(kit: Tools & { boat(x: number, y: number, u: P, l: number, seed: number, wooden?: boolean): boolean; classAt(x: number, y: number): number }) {
  const { add, box, heightAt, tree, palm, person, clear, boat, car, classAt } = kit, { prism, turn } = builder(kit);
  BOATS.forEach(([xa, ya, xb, yb], k) => { const l = Math.hypot(xb - xa, yb - ya), u: P = [(xb - xa) / l, (yb - ya) / l];
    // the quays are a little off here and there: then it lies up to a few metres further out, or to one side
    for (const [out, side] of [[0, 0], [1.5, 0], [3, 0], [0, 1.5], [0, -1.5], [3, 2], [3, -2], [5, 0], [5, 3], [5, -3], [7, 0]]) if (boat((xa + xb) / 2 + u[0] * out - u[1] * side, (ya + yb) / 2 + u[1] * out + u[0] * side, u, l, 8800 + k * 7, l > 14 ? k % 5 < 2 : k % 6 === 1)) return;
  });
  venues(kit, VENUES); shades(kit, SHADES); park(car, PARKED);
  for (const [x, y] of [[-263, -24], [-271, -11]] as P[]) tent(kit, x, y, 3.6, 0xf6efe0);
  for (const [x, y, r] of SINGLE) tree(x, y, r, "leaf", Math.round(x * 3 + y));
  walk([[-262, -14], [-206, 15], [-132, 1], [-86, -32], [-76, -62], [-104, -118], [-140, -169], [-200, -170]], 17, 5, (x, y) => { if (clear(x, y, 0.5) && classAt(x, y) === C.QUAY) add({ k: "lamp", x, y, b: heightAt(x, y), h: 4, warm: true }); });
  // yellow cloths over the café by the theatre, a mast for the flag at the mole's end
  for (let k = 0; k < 3; k++) { const x = -303 + k * 3.4, y = -33.6, b = heightAt(x, y); box(x, y, [0.7, -0.7], 5, 2.6, b + 2.6, b + 2.9, { wc: 0xe9b83c, rc: 0xf0c850 }); }
  // glass floors over the dig at Hıdırlık, on steel edges
  for (const p of GLASS) { const h = Math.max(...p.map(q => heightAt(...q))); prism(p, h - 0.6, h + 0.45, { wall: Wall.PLAIN, wc: 0x5b6167, rc: 0x7d929c, roof: Roof.GLASSHOUSE }); }
  // parapets of the three terraces over the sea [x, y, radius, from, to]
  for (const [x, y, r, a0, a1] of [[151.4, -369.3, 21.4, 1.9, 4.75], [293, -481, 15.4, 2.7, 6.1], [426, -530, 28, 2.7, 6]]) for (let a = a0; a < a1; a += 2 / r) {
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, b = heightAt(x + Math.cos(a) * (r - 1.5), y + Math.sin(a) * (r - 1.5)); box(px, py, [-Math.sin(a), Math.cos(a)], 2.06, 0.7, Math.min(b, heightAt(px, py)) - 0.6, b + 1, { wc: 0xf0eade, rc: 0xfbf8f0 });
  }
  // Nâzım Hikmet's stone, the worker and his son, The Hand, Attalos before his city
  { const b = heightAt(151, -368); prism(disc(151, -368, 4.6, 24), b, b + 0.4, { wc: 0xb9b4aa, rc: 0x9fa4a4 }); box(149.6, -366.4, [0.7, -0.7], 6, 1.4, b + 0.4, b + 3.6, { wc: 0xf4f1ea, rc: 0xfaf8f2 }); box(153, -370, [0.7, -0.7], 5, 1.6, b + 0.4, b + 1.2, { wc: 0xe9e4da, rc: 0xf4f1ea }); }
  statue(kit, 293, -481, 4.4); statue(kit, -91, 347, 5);
  { const x = 426, y = -530, b = heightAt(x, y), c = 0x9fb0b6; for (const [r, h] of [[4.4, 0.4], [3.4, 0.8], [2.6, 1.2]]) prism(disc(x, y, r, 24), b, b + h, { wc: 0xd9d2c4, rc: 0xe9e4da }); box(x, y, [0.9, 0.44], 2, 1, b + 1.2, b + 2.8, { wc: c, rc: c }); for (let k = 0; k < 4; k++) box(x - 0.8 + k * 0.5, y - 0.2 + k * 0.24, [0.9, 0.44], 0.36, 0.7, b + 2.8, b + 4.6 - Math.abs(k - 1.6) * 0.3, { wc: c, rc: 0xb3c2c6 }); box(x + 1.5, y + 0.7, [0.9, 0.44], 0.9, 0.6, b + 2, b + 3.3, { wc: c, rc: 0xb3c2c6 }); }
  // the fountain's jets
  for (let k = 0; k < 9; k++) { const a = k * 0.785, r = k ? 4.6 : 0, x = 361.5 + Math.cos(a) * r, y = -263.5 + Math.sin(a) * r, b = heightAt(x, y); turn(x, y, [[b, 0.24], [b + (k ? 1.6 : 4), 0.28], [b + (k ? 2 : 4.8), 0.12]], 0xe2f7fb); }
  // the promenades' palms, tall and in rows
  for (const l of [[[222, -446], [280, -474]], [[232, -434], [286, -460]], [[314, -470], [372, -494]], [[314, -462], [372, -482]], [[348, -292], [336, -340]], [[372, -290], [358, -342]], [[330, -366], [380, -398], [470, -438]]] as P[][]) walk(l, 8, 2, (x, y, _dx, _dy, at) => palm(x, y, Math.round(at) + Math.round(x)));
  // sails over the benches by the old stadium; the low wall and the boulders of the moles
  for (const [x, y] of [[593, -270], [589, -278], [585, -286], [581, -294]]) tent(kit, x, y, 4.4, 0xf4f4f0);
  walk([[-209, -178.4], [-139, -179], [-128, -172], [-113, -158.6], [-101, -156]], 3, 1.5, (x, y, dx, dy) => { const b = heightAt(x, y); box(x, y, [dx, dy], 3.05, 1.3, b - 1, b + 1.9, { wall: Wall.STONE, wc: STONE, rc: 0xe6d8bb }); });
  for (const l of ARMOUR) walk(l, 1.5, 0, (x, y, dx, dy, at) => { for (const o of [-1.2, 1.4, 3.8]) {
    const s = Math.round(at * 10) + Math.round(o * 7) + Math.round(x), px = x - dy * o + (hash(s, 652) - 0.5) * 1.6, py = y + dx * o + (hash(s, 653) - 0.5) * 1.6, r = 0.8 + hash(s, 654) * 0.9, c = pick([0xc9bda6, 0xb8aa92, 0xd6cbb6, 0xa89b86], hash(s, 655));
    prism(Array.from({ length: 6 }, (_, i): P => { const a = i * 1.047 + hash(s, 656), q = r * (0.75 + hash(s, i, 657) * 0.4); return [px + Math.cos(a) * q, py + Math.sin(a) * q]; }), -0.5, 1 + hash(s, 658) * 1.1, { roof: Roof.PLAIN, wc: c, rc: c });
  } });
  // rock pillars, scrub on the tallest
  for (const [x, y, r, h] of ROCKS) {
    const s = Math.round(x * 7 + y * 3), c = pick([0xb39a7c, 0xc3a987, 0xa98f70, 0xcdb18a], hash(s, 642)), b = Math.min(heightAt(x, y), 2) - 1;
    for (const [m, z] of [[1.05, 0.36], [0.92, 0.66], [0.74, 0.88], [0.46, 1]]) {
      const n = 9, ox = (hash(s, z * 100, 643) - 0.5) * r * 0.3, oy = (hash(s, z * 100, 644) - 0.5) * r * 0.3;
      prism(Array.from({ length: n }, (_, i): P => { const a = (i / n) * 6.2832 + hash(s, 645), q = r * m * (0.78 + hash(s, i, 646) * 0.34); return [x + ox + Math.cos(a) * q, y + oy + Math.sin(a) * q]; }), b, h * z, { roof: Roof.PLAIN, wc: c, rc: c + (z === 1 ? 0x0a0a08 : 0) });
    }
    if (h > 8) for (let k = 0; k < r / 1.6; k++) { const a = k * 2.4, q = Math.sqrt(k) * 1.1; add({ k: "tree", x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, b: h * 0.86, r: 0.9 + hash(s, k, 647) * 0.7, h: 1.7, kind: "bush", seed: s + k }); }
  }
  // Mermerli's bathing platform and the long stair of the other one; people on the quay
  for (const q of [[-71, -198, -61, -188], [-63, -223, -56.6, -203]]) { const pts: P[] = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]; prism(pts, -0.5, 1.2, { wc: 0x9c7a56, rc: 0xc6a075 }); }
  for (let k = 0; k < 420; k++) { const x = -300 + hash(k, 648) * 235, y = -175 + hash(k, 649) * 200; if (classAt(x, y) === C.QUAY && clear(x, y, 0.6)) person(x, y, 61000 + k); }
  for (const [x, y, r] of [[151, -369, 17], [293, -481, 13], [426, -530, 25], [361, -263, 21]]) for (let k = 0; k < r * 1.3; k++) { const a = hash(k, x, 650) * 6.283, q = r * Math.sqrt(0.2 + hash(k, x, 651) * 0.8), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; if (classAt(px, py) === C.PLAZA && clear(px, py, 0.6)) person(px, py, 63000 + k * 5 + Math.round(x)); }
}
