// Between Lara Caddesi and the creek: the row of shopping halls (Tekin Plaza, Isstanbul Bazaar, the nine tiled pyramids of Karnas, Safir, Myra),
// Prenses Bazar and the Shell station, a sandy pitch, scrub, the go-kart track and the Aksu dolphinarium inside the loop of the creek.
// Read off satellite images of 2026; looks from photographs of the halls and of the dolphinarium's show pool.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xeee6d4, WHITE = 0xf6f4ee, RED = 0xb23f3a;

// ---- the halls (their ways in OpenStreetMap)
const TEKIN_TERRACE = 527525002, TEKIN_LONG = 1369928510, TEKIN_WEST = 1369928509, TEKIN_EAST = 1369928508, ISTANBUL = 527525008, KARNAS = 527525010, SAFIR = 527525017, PRENSES = 32704062;
/** Myra: the hall round its glass-roofed court, the white wing south of it and the open roof terrace. */
const MYRA: P[] = ccw([[13936, 4661], [13979, 4670], [13988, 4638], [13944, 4629]]), MYRA_WING: P[] = ccw([[13954, 4633], [13988.5, 4638], [13992, 4622], [13956, 4615]]), MYRA_TERRACE: P[] = ccw([[13956, 4615], [13992, 4622], [13993, 4605], [13978, 4601]]);
/** The two red tiled houses between Tekin and Isstanbul. */
const RED_HOUSES: P[][] = [[[13693, 4596], [13698.5, 4584], [13722.5, 4593], [13718, 4604.5]], [[13699, 4582], [13704.5, 4569.5], [13729, 4579.5], [13723.5, 4591.5]]];
/** The footprints nothing grows out of. */
const BUILT: P[][] = [
  [[13585, 4541], [13650, 4525], [13695, 4530], [13712, 4570], [13700, 4603], [13637, 4576], [13585, 4550]], [[13690, 4569], [13729, 4579], [13745, 4549], [13812, 4578], [13862, 4600], [13846, 4636], [13722, 4607], [13690, 4594]],
  [[13879, 4615], [13940, 4613], [13978, 4600], [13994, 4604], [13978, 4672], [13879, 4650]], [[13512, 4474], [13532, 4470], [13571, 4501], [13546, 4522], [13512, 4500]], [[13476, 4478], [13508, 4480], [13503, 4515], [13477, 4506]],
];

// ---- the go-kart track: its pale slab, the rows of tyres that wind it, the dark gravel in the elbows
const at12 = (p: [number, number][]) => p.map(([x, y]): P => [13845 + x / 12, 4555 - y / 12]);
const TRACK = ccw(at12([[100, 290], [120, 235], [190, 195], [460, 80], [512, 76], [550, 110], [570, 230], [545, 292], [525, 320], [600, 340], [636, 375], [640, 440], [600, 500], [570, 535], [660, 550], [715, 590], [788, 755], [802, 792], [785, 840], [420, 995], [385, 975], [350, 900], [355, 855], [378, 808], [300, 785], [262, 680]]));
const TYRES = ([
  [[190, 275], [240, 236], [330, 205], [440, 150], [500, 152]], [[470, 243], [420, 265], [290, 315], [236, 350], [222, 378], [240, 420], [270, 480], [290, 530], [305, 580], [330, 640], [355, 680], [385, 697], [440, 686], [580, 630], [620, 636], [670, 680], [690, 722], [690, 772], [660, 810], [590, 840], [462, 893]],
  [[525, 320], [340, 402]], [[540, 427], [345, 505], [318, 528]], [[570, 540], [416, 590]], [[574, 733], [386, 804], [305, 786]],
] as [number, number][][]).map(at12);
const GRAVEL: P[][] = [[[548, 296], [575, 244], [622, 345], [528, 320]], [[640, 415], [712, 545], [576, 532]], [[298, 790], [378, 810], [352, 895]]].map(q => ccw(at12(q as [number, number][])));

// ---- the dolphinarium: the two show pools, the white arcade along the lane with its five little tiled gables, the round house by the water
const SHOW_POOL: P[] = ccw([[13941.8, 4531.6], [13955.6, 4536.4], [13957.2, 4535.6], [13960.8, 4524.8], [13960.2, 4523.2], [13947, 4518.4], [13945.4, 4519.6]]);
const SWIM_POOL: P[] = ccw([[13948.2, 4516.8], [13961.6, 4521.6], [13963, 4520.6], [13965.2, 4513.4], [13964, 4511.8], [13951.4, 4508], [13949.6, 4509.2], [13947.8, 4515.4]]);
const ARCADE: P[] = ccw([[13911, 4559.5], [13916.4, 4561.4], [13947.8, 4487.6], [13942.2, 4486.4]]), ALONG_LANE = unit([13914, 4561], [13945, 4487]);
const GABLES: P[] = [[13921.4, 4555.6], [13926, 4544.6], [13931.2, 4533], [13935.8, 4521.6], [13940.8, 4509.6]];
const ROUND: P = [13976.3, 4540];
const PEN: P[] = [[13940, 4470], [13945, 4472], [13975, 4496], [13977, 4512], [13986, 4540], [13977, 4560], [13958, 4577], [13936, 4587], [13917, 4592], [13901, 4589], [13910, 4562], [13916.5, 4540], [13925.5, 4510], [13937.5, 4485]];

// ---- the ground
const SAND_PITCH: P[] = ccw([[13542, 4433], [13604, 4414], [13621, 4410], [13630, 4416], [13647, 4481], [13640, 4487], [13600, 4493]]);
const SCRUB: P[] = ccw([[13650, 4484], [13640, 4420], [13655, 4411], [13720, 4409], [13763, 4411], [13808, 4432], [13846, 4456], [13838, 4472], [13840, 4520], [13830, 4546], [13800, 4534], [13750, 4506], [13712, 4503], [13668, 4504]]);
/** The lane behind the halls, along the creek. */
const PROMENADE: P[] = [[13578, 4545], [13600, 4540], [13645, 4527], [13665, 4525], [13690, 4529], [13712, 4537], [13750, 4548], [13790, 4566], [13815, 4578], [13850, 4593], [13884, 4603]];

function hall(s: Stage) {
  const { prism, box, rod, board, plant, canopy, slats, plain, heightAt, outline, person } = s;
  const ground = (p: P[]) => p.reduce((a, q) => a + heightAt(...q), 0) / p.length;
  const ring = (p: P[], w: number, b: number, t: number, c: number) => { for (const q of thick([...p, p[0]], w, false)) prism(ccw(q), b, t, plain(c)); };
  const awning = (x: number, y: number, u: P, l: number, z: number, c: number) => box(x, y, u, l, 2.2, z, z + 0.3, plain(c, c, { airy: true }));
  const flag = (x: number, y: number, u: P, z: number, l = 5) => { box(x, y, u, l, 0.35, z, z + l * 0.7, plain(0xd23b2e, 0xd23b2e, { bright: true })); box(x - u[0] * l * 0.1, y - u[1] * l * 0.1 - 0.3, u, l * 0.22, 0.2, z + l * 0.22, z + l * 0.48, plain(0xfaf9f6)); };

  // Tekin Plaza: a low wing under its roof terrace with a long red pent roof and a pergola, three taller blocks grey with cooling boxes behind
  { const p = outline(TEKIN_TERRACE), g = ground(p), u = unit([13587, 4550], [13637, 4573]);
    prism(p, g - 1, g + 4.6, { wall: Wall.GLASS, wc: CREAM, rc: 0xd9cbb2 }); ring(p, 0.7, g + 4.6, g + 5.3, WHITE);
    prism(rect([13611.5, 4561.6], u, 55, 5.6), g + 4.6, g + 7.4, { wall: Wall.GLASS, wc: WHITE, roof: Roof.HIP, slope: 0.25, rc: 0x9c3f3f });
    prism(rect([13643.5, 4575.5], u, 8, 7), g - 1, g + 9.4, { wall: Wall.PLAIN, wc: CREAM, roof: Roof.HIP, slope: 0.25, rc: 0x9c3f3f });
    for (let k = 0; k < 14; k++) box(13611 + k * 1.95, 4554.2 + k * 0.88, [-u[1], u[0]], 8, 0.4, g + 7.6, g + 7.85, plain(0xc9c4ba, 0xf1eee6, { airy: true }));
    for (const [x, y] of [[13612.5, 4550.8], [13625, 4556.4], [13637.5, 4562]] as P[]) rod([x, y], g + 4.6, [x, y], g + 7.6, 0.1, 0xc9c4ba);
    box(13636, 4546, u, 4, 3, g + 4.6, g + 6.2, plain(0xa9aaa5, 0xd9d6ce)); for (let k = 0; k < 9; k++) { const x = 13630 + hash(k, 71) * 14, y = 4533 + hash(k, 72) * 8; box(x, y, [1, 0], 0.9, 0.9, g + 4.6, g + 5.4, plain(0x6d5a48, k % 2 ? 0xf8f6f0 : 0xd9482f)); if (k % 3 === 0) person(x + 1.2, y, 610 + k); }
    board(13612, 4541, g + 4.6, "TEKIN PLAZA", 1, 0xffffff, 0x9c3f3f); }
  for (const [id, h, seed] of [[TEKIN_LONG, 10, 81], [TEKIN_WEST, 9, 82], [TEKIN_EAST, 9, 83]]) { const p = outline(id), g = ground(p); prism(p, g - 1, g + h, { wall: Wall.RIBBON, wc: CREAM, rc: 0x8f9398, floor: 3.2 }); ring(p, 0.6, g + h, g + h + 0.7, 0xd9d6ce); plant(p, g + h, 14, seed); }
  { const g = heightAt(13665, 4584); for (const q of thick([[13636, 4577], [13691, 4599]], 4.2, false)) prism(ccw(q), g + 9.6, g + 10.5, plain(0xe9e6df, WHITE)); }
  for (const [x, y, u] of [[13655, 4527, unit([13648, 4549], [13678, 4530])], [13685, 4532, unit([13689, 4528], [13707, 4536])]] as [number, number, P][]) awning(x, y - 1, u, 12, heightAt(x, y) + 3, RED);

  // the two houses under red tiles, a white walk beside them, a yard behind
  for (const [i, q] of RED_HOUSES.entries()) { const p = ccw(q), g = ground(p); prism(p, g - 1, g + 9, { wall: Wall.RIBBON, wc: 0xe9dcc2, roof: Roof.HIP, slope: 0.35, rc: i ? 0x96564a : 0x9c3b42, floor: 3 }); }
  canopy(ccw([[13689, 4592], [13693.5, 4594], [13707, 4562], [13702.5, 4560]]), 3.4, WHITE);
  { const g = heightAt(13716, 4540); box(13710, 4560, [0.91, 0.42], 8, 3.4, g, g + 3, { wall: Wall.PLAIN, wc: WHITE, rc: 0xe3e6e6, roof: Roof.METAL }); box(13727, 4541, [0.91, 0.42], 5, 3.2, g, g + 2.6, plain(0x3f7f5a, 0xf4f4f0)); }

  // Isstanbul Bazaar: two storeys under a white slatted parapet, dark gateways on the road side, a long glass light in the grey roof
  { const p = outline(ISTANBUL), g = ground(p), south = unit([13747, 4549], [13810, 4578]), north = unit([13722, 4606], [13791, 4621]);
    prism(p, g - 1, g + 8.4, { wall: Wall.MALL, wc: 0xece7dc, rc: 0xaaa69e, floor: 4.2 }); ring(p, 0.9, g + 8.4, g + 9.3, WHITE); ring(offset(p, 0.9), 1.4, g + 3.9, g + 4.3, 0x55595f);
    for (const t of [20, 52]) { const q: P = [13722 + north[0] * t + north[1] * 2.5, 4606 + north[1] * t - north[0] * 2.5]; box(...q, north, 11, 6, g + 8.4, g + 11.6, plain(0x55595f, 0x6f737a)); box(...q, north, 8, 4, g + 11.6, g + 11.9, plain(0xd9d6ce, 0xd9d6ce)); }
    const light = unit([13758, 4581], [13784, 4591]); prism(rect([13772, 4586], light, 28, 9.6), g + 8.4, g + 9.3, { roof: Roof.GLASSHOUSE, wc: 0xd9dcdb, rc: 0xcfdfe2 });
    for (let k = -3; k <= 3; k++) box(13772 + light[0] * k * 4, 4586 + light[1] * k * 4, [-light[1], light[0]], 9.8, 0.4, g + 9.3, g + 9.5, plain(0xf4f4f0));
    plant(offset(p, -12), g + 8.4, 8, 84);
    flag(13764, 4556.4, south, g + 2.4, 6.4); board(13779, 4567, g + 9.3, "ISSTANBUL BAZAAR", 1, 0xffffff, 0x2f4f7f);
    for (let k = 0; k < 6; k++) awning(13752 + south[0] * k * 10, 4549.8 + south[1] * k * 10, south, 7, g + 3, k % 2 ? 0x2f5f9e : RED); }

  // Karnas: two floors of shops behind stone panels under a dark eave, eight tiled pavilions round a pyramid of glass
  { const p = outline(KARNAS), g = ground(p), u = unit([13814, 4583], [13859, 4602]);
    prism(p, g - 1, g + 7.6, { wall: Wall.MALL, wc: CREAM, rc: 0xbfb4a4, floor: 3.8 }); ring(offset(p, 0.8), 1.8, g + 3.6, g + 4.1, 0x4a4f55);
    for (const [x, y] of [[13808.8, 4618.5], [13824.5, 4623.6], [13840.5, 4628], [13846.6, 4615.8], [13851.6, 4603.4], [13836.6, 4597.6], [13822.8, 4591.6], [13817, 4603.6]] as P[]) {
      const q = rect([x, y], u, 13, 13); prism(q, g + 7.6, g + 11, { wall: Wall.RIBBON, wc: CREAM, roof: Roof.HIP, slope: 0.48, rc: 0xb78966, floor: 2.8 }); ring(offset(q, 0.5), 0.5, g + 10.8, g + 11.15, 0x55504a);
    }
    prism(rect([13832.4, 4611], u, 13, 13), g + 7.6, g + 9.4, { roof: Roof.PYRAMID, slope: 0.6, wc: 0xd9dcdb, rc: 0x9fc4cc });
    for (let k = 0; k < 3; k++) { const x = 13822 + u[0] * k * 13, y = 4585.2 + u[1] * k * 13; box(x, y, u, 7.6, 0.4, g + 4.4, g + 7, plain(0xc9a98a, 0xc9a98a)); awning(x + u[1] * 1.4, y - u[0] * 1.4, u, 9, g + 2.9, 0x4a4f55); }
    flag(13818.5, 4584, u, g + 4, 4.6); board(13824, 4585.4, g + 11, "KARNAS", 1.2, 0xffffff, 0xb0432f); board(13850, 4596.5, g + 11, "BURGER KING", 0.9, 0xffffff, RED);
    // its east side: the BIM market under a white canopy, the chemist's green cross
    canopy(ccw([[13856, 4602], [13861, 4604], [13849.5, 4632], [13844.5, 4630]]), 3.3, WHITE);
    board(13859, 4601, g + 3.7, "BIM", 1.1, 0xffffff, 0x1f4f9e); box(13857, 4611, [0.38, -0.92], 1.6, 0.3, g + 4.4, g + 6, plain(0x2f8f4a, 0x2f8f4a, { bright: true })); }
  { const g = heightAt(13875, 4612); box(13874.5, 4612, [0.38, -0.92], 7, 3.2, g, g + 2.8, { wall: Wall.PLAIN, wc: WHITE, rc: 0xe9ebea, roof: Roof.METAL }); }

  // Safir: a brown roof with a raised grey floor in the middle, white ridges to its corners, awnings on the creek side
  { const p = outline(SAFIR), g = ground(p), top = ccw([[13898, 4645], [13920.5, 4650], [13924.5, 4631], [13902, 4626.5]]);
    prism(p, g - 1, g + 10, { wall: Wall.CURTAIN, wc: 0xd8c9ae, rc: 0xb09684, floor: 3.3 }); ring(p, 0.8, g + 10, g + 10.6, CREAM);
    prism(top, g + 10, g + 12.8, { wall: Wall.RIBBON, wc: CREAM, rc: 0x74797f, roof: Roof.METAL, floor: 2.8 });
    for (const [a, b] of [[[13898, 4645], [13886, 4647]], [[13920.5, 4650], [13931, 4655]], [[13924.5, 4631], [13937, 4617]], [[13902, 4626.5], [13893, 4617]]] as [P, P][]) rod(a, g + 10.3, b, g + 10.3, 0.35, WHITE);
    for (let k = 0; k < 5; k++) awning(13899 + k * 6.6, 4615.4, [1, 0], 5.4, g + 3, k % 2 ? WHITE : RED);
    board(13911, 4619.5, g + 10.6, "SAFIR", 1.3, 0xffffff, 0x4a3a30); }

  // Myra: stone piers and tall arched windows under an ochre cornice, a dark roof round the glass court, the white wing and terrace in front
  { const g = ground(MYRA), u = unit([13944, 4629], [13988, 4638]), mid: P = [13962, 4650];
    prism(MYRA, g - 1, g + 12.4, { wall: Wall.PALACE, wc: 0xe2d2b4, roof: Roof.HIP, slope: 0.1, rc: 0x6b5752, floor: 4 }); ring(offset(MYRA, 0.5), 0.9, g + 12.2, g + 12.8, 0xd9a86c);
    prism(rect(mid, u, 22, 21), g + 12.8, g + 14.2, plain(0x5c4a46, 0x5c4a46));
    prism(rect(mid, u, 17, 17), g + 14.2, g + 15, { roof: Roof.PYRAMID, slope: 0.42, wc: 0xe9e6df, rc: 0x9fb8c4 });
    prism(MYRA_WING, g - 1, g + 8.6, { wall: Wall.PALACE, wc: 0xe2d2b4, rc: 0xf1eee6, floor: 4 }); ring(MYRA_WING, 0.6, g + 8.6, g + 9.2, 0xd9a86c);
    prism(MYRA_TERRACE, g - 1, g + 4.4, { wall: Wall.GLASS, wc: 0xe2d2b4, rc: 0xdccaa6 }); ring(MYRA_TERRACE, 0.5, g + 4.4, g + 5.4, CREAM);
    box(13972, 4616.5, u, 9, 0.6, g + 4.4, g + 9, plain(0x5a463c, 0x5a463c)); board(13972, 4615.6, g + 9, "MYRA", 1.4, 0xffffff, 0x5a463c);
    flag(13958, 4614.6, u, g + 4.6, 4); }

  // Prenses Bazar: white, a cream roof terrace, a brown flat over its west half and three dark pointed bays toward the road
  { const p = outline(PRENSES), g = ground(p);
    prism(p, g - 1, g + 8, { wall: Wall.RIBBON, wc: WHITE, rc: 0xdccdb0, floor: 4 }); ring(p, 0.7, g + 8, g + 8.8, WHITE);
    prism(ccw([[13512.5, 4498.5], [13524.5, 4505], [13538, 4480], [13525.5, 4473.5]]), g + 8, g + 9.6, plain(0xd9d6ce, 0x9d8270));
    for (const [x, y] of [[13537.5, 4516.4], [13547, 4513], [13556.5, 4508.8]] as P[]) prism(rect([x, y], [0.87, -0.5], 5.4, 5.4), g + 8, g + 9, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: 0x5d5560 });
    for (const [x, y] of [[13543, 4503], [13545, 4500], [13543.6, 4498]] as P[]) box(x, y, [1, 0], 1, 1, g + 8, g + 8.7, plain(0xd9d6ce));
    box(13561, 4497, [0.87, 0.5], 5, 3, g + 8, g + 10, plain(WHITE, 0xd9d6ce));
    board(13534, 4481, g + 9.6, "PRENSES BAZAR", 0.9, 0xffffff, 0x8a3f6a);
    board(13558, 4492, g + 8.8, "ECZANE", 0.9, 0xffffff, 0x2f8f4a);
    for (const [x, y, c] of [[13536, 4470, 0xf4efe2], [13544, 4474.5, WHITE], [13552, 4480, 0xf4efe2], [13560, 4486.5, WHITE]] as [number, number, number][]) { canopy(rect([x, y], [0.87, 0.5], 5, 5), 2.9, c, { roof: Roof.TENT, slope: 0.35 }); s.table([x, y], 0xf8f6f0, 0.5); }
    slats(ccw([[13556, 4514], [13566, 4506], [13572, 4512], [13562, 4520]]), 3, 0xb98a5c, 1.2); }
}

/** The Shell station: the flat canopy over its pumps, the shop with a ribbed roof, the yellow mast by the road. */
function shell(s: Stage) {
  const { prism, box, rod, board, heightAt, plain, coach, car } = s, g = heightAt(13490, 4497), u = unit([13478, 4505], [13494, 4513.4]);
  const roof = ccw([[13478, 4505], [13494, 4513.4], [13502.5, 4497], [13486.8, 4489.4]]);
  prism(roof, g + 5.2, g + 6, { roof: Roof.METAL, wc: 0xf0c319, rc: 0xf1f0ea }); for (const q of thick([...roof, roof[0]], 0.3, false)) prism(ccw(q), g + 5.2, g + 5.5, plain(0xd2342c));
  for (const [x, y] of [[13484, 4503], [13493.6, 4508], [13488.4, 4494.6], [13498, 4499.6]] as P[]) { rod([x, y], g, [x, y], g + 5.3, 0.2, 0xd9dcdb); box(x + u[1] * 1.3, y - u[0] * 1.3, u, 1, 0.6, g, g + 1.6, plain(0xd2342c, 0xf0c319)); }
  prism(ccw([[13487, 4490], [13500.6, 4497], [13508, 4484], [13494, 4477.6]]), g - 1, g + 3.8, { wall: Wall.GLASS, wc: WHITE, rc: 0xd7dadb, roof: Roof.METAL });
  prism(ccw([[13494.5, 4477.5], [13501, 4481], [13505, 4473], [13499, 4470]]), g, g + 3, plain(0xd9d6ce, WHITE));
  board(13497, 4482, g + 3.8, "MARKET", 0.8, 0xd2342c, 0xf4f4f0);
  rod([13473.5, 4511], g, [13473.5, 4511], g + 9, 0.3, 0xd9dcdb); board(13473.5, 4511, g + 9, "SHELL", 1.2, 0xd2342c, 0xf0c319);
  coach(13465, 4501, [0.87, 0.5], 6.4, 0xf4f4f0); car(13468, 4485, [-0.42, 0.91], 651); car(13471, 4487, [-0.42, 0.91], 652); car(13509.5, 4489, [-0.42, 0.91], 653, 0xb23f3a); car(13507, 4496, [-0.42, 0.91], 654);
  // the long white lean-to on the wall, the little brown house in the corner
  prism(ccw([[13446.5, 4493.4], [13449.6, 4494.4], [13455.6, 4481.6], [13452.6, 4480.6]]), g + 2.4, g + 2.7, { roof: Roof.METAL, wc: WHITE, rc: 0xe3e6e6 });
  prism(ccw([[13496, 4466.6], [13505, 4469.6], [13508.4, 4461.4], [13499.8, 4457.8]]), g - 0.6, g + 3, { wall: Wall.PLAIN, wc: 0xd9d6ce, rc: 0x8a6a5c });
}

/** The round of the karts: tyres red and white, the open pit shed with its row of karts, the sheds behind it. */
function karting(s: Stage) {
  const { box, rod, prism, board, heightAt, plain, turn, canopy, person, block } = s, g = heightAt(13878, 4510);
  for (const l of [[...TRACK, TRACK[0]], ...TYRES]) walk(l, 1.1, 0.55, (x, y, dx, dy, at) => box(x, y, [dx, dy], 1, 0.6, g, g + 0.5, plain(Math.floor(at / 2.2) % 2 ? 0xc8372d : 0xf4f1ea)));
  const kart = (x: number, y: number, u: P, k: number, driven: boolean) => { box(x, y, u, 1.7, 1.1, g + 0.1, g + 0.45, plain(0x2d3238, 0x2d3238)); box(x + u[0] * 0.35, y + u[1] * 0.35, u, 0.8, 0.7, g + 0.4, g + 0.75, plain(0xc8372d)); if (driven) { turn(x - u[0] * 0.25, y - u[1] * 0.25, [[g + 0.45, 0.32], [g + 1.1, 0.26]], k % 2 ? 0x3a4a6a : 0x7a3f3f); turn(x - u[0] * 0.25, y - u[1] * 0.25, [[g + 1.1, 0.24], [g + 1.45, 0.14]], 0xf4f4f0); } };
  for (const [i, [x, y, a, b]] of ([[13868, 4534, -0.92, -0.39], [13884, 4527, -0.9, -0.43], [13874, 4512, 0.93, 0.37], [13890, 4498, 0.4, -0.92], [13882, 4481, -0.9, -0.43], [13860, 4521, 0.4, -0.92]] as [number, number, number, number][]).entries()) kart(x, y, [a, b], i, true);
  const pit = ccw(at12([[210, 100], [330, 55], [376, 170], [252, 217]]));
  canopy(pit, 3.2, 0xf4f4f0, { roof: Roof.METAL });
  for (let k = 0; k < 6; k++) kart(13865.6 + k * 1.75, 4539.6 + k * 0.64, [0.39, -0.92], k, false);
  for (let k = 0; k < 4; k++) person(13868 + k * 2.6, 4545 + k, 660 + k);
  for (const [i, p] of ([
    [[13850.4, 4554.6], [13863.6, 4560], [13869.6, 4558.6], [13870, 4553], [13861.4, 4549.8], [13853.6, 4546.8]], [[13873, 4569.6], [13881, 4573], [13883.4, 4565.6], [13875.6, 4563]], [[13878.6, 4561.6], [13886.4, 4565], [13889, 4559], [13881.6, 4555.6]],
  ] as P[][]).entries()) block(ccw(p), i ? 3 : 3.6, 0xd9d6ce, [0xc9c8c2, 0xb9bfc2, 0xf1f0ea][i], { roof: Roof.METAL });
  for (let k = 0; k < 7; k++) box(13852.5 + k * 2.4, 4552 + k * 0.95, [-0.39, 0.92], 7, 0.25, g + 3.6, g + 3.75, plain(0x9aa0a2));
  board(13895, 4547, g + 1.4, "GOKART", 1, 0xffffff, 0xc8372d);
  for (const [x, y] of [[13856, 4537], [13894, 4546], [13911, 4486], [13874, 4471]] as P[]) { rod([x, y], g, [x, y], g + 6, 0.11, 0x8d979c); box(x, y, [1, 0], 1, 0.4, g + 6, g + 6.3, plain(0x4b5258, 0xf4f4f0)); }
  // stacked tyres and odds and ends by the west fence
  for (let k = 0; k < 14; k++) { const x = 13846 + hash(k, 91) * 6, y = 4518 + hash(k, 92) * 16; if (k % 3) turn(x, y, [[g, 0.6], [g + 0.5 + hash(k, 93), 0.6]], k % 2 ? 0x2d3238 : 0xc8372d); else prism(rect([x, y], [0.93, 0.37], 2, 1.2), g, g + 0.9, plain(0xd9d6ce, 0xf4f4f0)); }
}

/** Aksu Dolphinarium: the show pool under sails of cream canvas, rows of wooden seats, the stone stage wall, the arcade along the lane. */
function dolphinarium(s: Stage) {
  const { prism, box, rod, turn, board, block, canopy, heightAt, plain, fountain, person, add, table } = s, g = heightAt(13950, 4520);
  // the low wall of each pool, the bridge of boards between them
  for (const p of [SHOW_POOL, SWIM_POOL]) for (const q of thick([...p, p[0]], 0.8, false)) prism(ccw(q), g - 0.3, g + 0.45, plain(0xe9e2d4, 0xf4f1ea));
  // dolphins leaping
  for (const [x, y, z, a, b] of [[13949.6, 4527.5, 2.2, 0.94, 0.33], [13953, 4526, 3, 0.94, 0.33], [13955.6, 4516.6, 0.5, -0.9, -0.43]]) {
    const pt = (t: number, h: number): [number, number, number] => [x + a * t, y + b * t, g + z + h];
    add({ k: "limb", from: pt(-1.5, -0.6), to: pt(-0.4, 0.3), r0: 0.14, r1: 0.45, c: 0x6f7f8c }); add({ k: "limb", from: pt(-0.4, 0.3), to: pt(0.8, 0.35), r0: 0.45, r1: 0.38, c: 0x7d8d9a }); add({ k: "limb", from: pt(0.8, 0.35), to: pt(1.6, 0), r0: 0.38, r1: 0.08, c: 0x8d9ca8 });
    add({ k: "limb", from: pt(0, 0.6), to: pt(-0.5, 1.1), r0: 0.18, r1: 0.04, c: 0x5c6c78 });
  }
  // the seats: stepped rows down the east side, more under the canvas to the north
  const east = unit([13957.6, 4537.6], [13965.4, 4513]);
  for (let k = 0; k < 5; k++) {
    const o = 1 + k * 1.15, a: P = [13957.6 - east[1] * o, 4537.6 + east[0] * o], b: P = [13965.4 - east[1] * o, 4513 + east[0] * o], mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    box(...mid, east, 26, 1.15, g - 0.4, g + 0.45 * (k + 1), plain(0x9a6f47, k % 2 ? 0xc29a6b : 0xb48a5c));
    for (let i = 0; i < 22; i++) if (hash(k, i, 101) < 0.55) { const t = (i + 0.5) / 22, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = g + 0.45 * (k + 1); turn(x, y, [[z, 0.3], [z + 0.7, 0.24]], [0xf4f4f0, 0x2f5f9e, 0xd9482f, 0xf0c33c, 0x3f9a6a][(i + k) % 5]); turn(x, y, [[z + 0.7, 0.2], [z + 1.05, 0.14]], 0xd9a07a); }
  }
  for (let k = 0; k < 3; k++) box(13950.6 - k * 0.7, 4539.6 + k * 1.15, [0.95, 0.31], 17, 1.15, g - 0.4, g + 0.5 * (k + 1), plain(0x9a6f47, 0xc29a6b));
  // the canvas over the north end, on white masts
  const sail: P[] = ccw([[13934.6, 4535.4], [13951, 4546.6], [13959.6, 4544.4], [13962.8, 4538.6], [13944, 4532], [13938.6, 4531]]);
  prism(sail, g + 6.4, g + 6.8, { roof: Roof.TENT, slope: 0.16, wc: 0xefe3c6, rc: 0xf6eeda, airy: true });
  for (const q of [[13936, 4535], [13951, 4545.6], [13962, 4539], [13943, 4532], [13959, 4544]] as P[]) rod(q, g, q, g + 6.6, 0.16, WHITE);
  // the stage wall of tan stone with its pediment, the white platform, the blue picture boards
  const west = unit([13938.8, 4530.4], [13949.4, 4507]);
  box(13943.3, 4518.2, west, 23, 0.8, g - 0.3, g + 3.2, { wall: Wall.PLAIN, wc: 0xd9c8a6, rc: 0xb5704a });
  box(13942.4, 4520.2, west, 6, 1.2, g + 3.2, g + 3.8, plain(0xd9c8a6, 0xb5704a)); box(13942.4, 4520.2, west, 3, 1.2, g + 3.8, g + 4.4, plain(0xd9c8a6, 0xb5704a));
  for (let k = 0; k < 6; k++) box(13940.2 + west[0] * k * 3.9 + 0.5, 4527 + west[1] * k * 3.9 + 0.2, west, 1.8, 0.2, g + 1.2, g + 2.6, plain(k % 2 ? 0x2461a8 : 0x3f8fd0));
  box(13946.6, 4520, west, 8, 2.6, g, g + 0.55, plain(0xf4f4f0, 0x9fd0ea));
  for (const [x, y, c] of [[13946.6, 4520.6, 0x2d3238], [13948.4, 4516.4, 0x2d3238], [13945, 4524, 0x2f8fc0]] as [number, number, number][]) { turn(x, y, [[g + 0.55, 0.28], [g + 1.9, 0.24]], c); turn(x, y, [[g + 1.9, 0.22], [g + 2.3, 0.14]], 0xd9a07a); }
  // the white arcade along the lane, five small tiled gables standing out of it
  canopy(ARCADE, 3.1, WHITE);
  for (const [x, y] of GABLES) block(rect([x, y], ALONG_LANE, 6.4, 6.6), 3.9, CREAM, 0xc8824e, { roof: Roof.HIP, slope: 0.34 }, 0.6);
  for (const [x, y] of [[13918.6, 4550], [13923.8, 4538.6], [13928.8, 4527], [13933.6, 4515.6], [13938.4, 4503.6]] as P[]) canopy(rect([x + 3.6, y + 0.6], ALONG_LANE, 3.4, 4.6), 2.7, 0xf4f1ea);
  for (const [x, y, l] of [[13934.4, 4548.4, 13], [13945.6, 4552.6, 6]]) canopy(rect([x, y], [0.9, 0.43], l, 4), 3, 0xf4f1ea);
  // the roof of orange tiles at the south end and the long white shed by the water
  block(ccw([[13947.6, 4502.4], [13965, 4509], [13971, 4500], [13953.4, 4492.2]]), 4.2, CREAM, 0xc0714a, { roof: Roof.HIP, slope: 0.3 });
  block(ccw([[13942.6, 4496], [13947.6, 4502], [13953.4, 4492.2], [13948, 4486]]), 3.4, CREAM, 0xc9ced0, { roof: Roof.METAL });
  block(ccw([[13950.6, 4479.6], [13970.6, 4492], [13973.8, 4488.6], [13954.4, 4475]]), 3, WHITE, 0xf1f0ea, { roof: Roof.METAL });
  // the gift shop and café on the north side, its long tiled gable and flat brown roof
  block(ccw([[13934.4, 4560.4], [13942.6, 4575], [13950.4, 4571], [13942, 4556]]), 4.6, CREAM, 0xc9854f, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.4 });
  block(ccw([[13944, 4556.6], [13950.6, 4572.6], [13961.4, 4569.4], [13954, 4552.4]]), 4, CREAM, 0xb59a80);
  turn(13933.6, 4567.4, [[g, 2], [g + 3.4, 2]], 0xe9e2d4); turn(13933.6, 4567.4, [[g + 3.4, 2.4], [g + 4.8, 0.2]], 0xc8824e);
  // the round house of the reptiles under its ribbed roof, a white curved porch on its south
  { const z = heightAt(...ROUND); turn(...ROUND, [[z - 0.5, 8.6], [z + 3.6, 8.6]], 0xe9e2d4);
    turn(...ROUND, [[z + 3.6, 9.4], [z + 6.4, 1.4], [z + 6.5, 0.9]], 0xc6beb0); turn(...ROUND, [[z + 6.5, 1], [z + 6.8, 0.2]], 0x4b5258);
    for (let k = 0; k < 12; k++) { const a = k * 0.5236; rod([ROUND[0] + Math.cos(a) * 9.4, ROUND[1] + Math.sin(a) * 9.4], z + 3.7, [ROUND[0] + Math.cos(a) * 1.4, ROUND[1] + Math.sin(a) * 1.4], z + 6.5, 0.14, 0x9d9488); }
    for (const q of thick(arc(ROUND, 9.6, 195, 345, 14), 2.4, false)) prism(ccw(q), z + 3, z + 3.35, plain(WHITE, WHITE, { airy: true }));
    for (let k = 0; k < 6; k++) { const a = 3.5 + k * 0.48, q: P = [ROUND[0] + Math.cos(a) * 10.4, ROUND[1] + Math.sin(a) * 10.4]; rod(q, z, q, z + 3.1, 0.12, WHITE); } }
  block(rect([13981.6, 4515], [0.93, 0.37], 4.6, 5.4), 2.8, WHITE, 0xf1f0ea, { roof: Roof.METAL });
  fountain([13928.5, 4577], 1.8);
  board(13923, 4562.5, g + 0.6, "DOLPHINARIUM", 1, 0xffffff, 0x1f6f9e); board(13944, 4486, g + 3.4, "DELFIN", 1, 0xffffff, 0x1f6f9e);
  for (const q of [[13927, 4569], [13932, 4574], [13922, 4571]] as P[]) table(q, 0xf8f6f0, 0.7);
  s.flags([[13903, 4584], [13913, 4586]], 4);
  for (let k = 0; k < 16; k++) person(13918 + hash(k, 103) * 18, 4562 + hash(k, 104) * 18, 700 + k);
}

/** A footbridge or road bridge over the creek. */
function bridge(s: Stage, a: P, b: P, w: number, c: number) {
  const { box, rod, heightAt, plain } = s, u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), z = Math.max(heightAt(...a), heightAt(...b)) + 0.5, mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  box(...mid, u, l, w, z - 0.45, z, plain(0x8d8880, c));
  for (const e of [-w / 2, w / 2]) { for (const h of [0.6, 1.1]) rod([a[0] - u[1] * e, a[1] + u[0] * e], z + h, [b[0] - u[1] * e, b[1] + u[0] * e], z + h, 0.06, 0xf1eee6); for (let t = 0; t <= l; t += 2.4) rod([a[0] + u[0] * t - u[1] * e, a[1] + u[1] * t + u[0] * e], z - 0.2, [a[0] + u[0] * t - u[1] * e, a[1] + u[1] * t + u[0] * e], z + 1.1, 0.07, 0xf1eee6); }
  for (const t of [0.3, 0.7]) box(a[0] + u[0] * l * t, a[1] + u[1] * l * t, u, 0.8, w * 0.7, -0.6, z - 0.45, plain(0x9a958c));
}

export const canal: Resort = {
  name: "canal", zone: ZONES.canal,
  pools: [{ p: SHOW_POOL, rim: 0.9, bathers: false }, { p: SWIM_POOL, c: C.AZURE, rim: 0.9, bathers: false }],
  lots: [
    { l: [[13567, 4551.5], [13584, 4560]] }, { l: [[13746, 4630], [13766, 4634.5]] }, { l: [[13772, 4636], [13792, 4640.5]], full: 0.6 }, { l: [[13806, 4643], [13842, 4650]] },
    { l: [[13897, 4662], [13922, 4667]], full: 0.7 }, { l: [[13945, 4675], [13971, 4681]] }, { l: [[13865.5, 4641], [13871.5, 4622]], full: 0.6 },
    { l: [[13896, 4609], [13925, 4610.5]], full: 0.45 }, { l: [[13946, 4607.5], [13964, 4602.5]], full: 0.6 }, { l: [[13899, 4554], [13906, 4536]], full: 0.75 },
  ],
  edges: [
    // the station's white wall, the green fence on the bank beside the pitch, the dolphinarium's rail along the water, the karts' wire fence
    { l: [[13445, 4493.5], [13452, 4480], [13500, 4457], [13517.5, 4466]], kind: "wall", h: 2.2, c: 0xeeeae0 },
    { l: [[13541, 4436], [13599, 4494]], kind: "fence", h: 2.4, c: 0x4f6a55 }, { l: [[13544.5, 4434.5], [13601, 4492]], kind: "hedge", h: 1.3, w: 1.6 },
    { l: [[13899, 4589], [13917, 4591.5], [13936, 4587], [13955, 4578], [13975, 4558.5], [13984, 4540]], kind: "fence", h: 1.8, c: 0xe9e4da },
    { l: [[13846, 4536], [13868, 4471], [13885, 4468], [13913, 4483], [13901, 4522], [13892, 4550], [13874, 4551]], kind: "fence", h: 1.6 },
  ],
  palmRows: [
    [[13808, 4652], [13846, 4660]], [[13900, 4672], [13926, 4678]], [[13522, 4463], [13548, 4472], [13570, 4494]], [[13533, 4524], [13552, 4522], [13568, 4510]],
    [[13903, 4585], [13920, 4588], [13937, 4583], [13954, 4574], [13972, 4556], [13981, 4540], [13976, 4528]], [[13970, 4522], [13973, 4506], [13970, 4496]], [[13908, 4553], [13936, 4488]], [[13965, 4531], [13971, 4512]],
  ],
  lamps: [PROMENADE, [[13600, 4578], [13640, 4596], [13690, 4616]], [[13740, 4633], [13790, 4645]], [[13884, 4665], [13940, 4676]], [[13894, 4586], [13912, 4540], [13934, 4488]]],
  tree: (x, y, _r, k) => (BUILT.some(q => inside(q, x, y)) || inside(TRACK, x, y) || inside(SAND_PITCH, x, y) || (x > 13936 && x < 13970 && y > 4474 && y < 4576) ? null : x > 13890 && y < 4595 ? (k < 0.7 ? "palm" : "leaf") : y > 4600 ? "palm" : x < 13590 && x > 13510 && y > 4440 ? (k < 0.3 ? "palm" : k < 0.45 ? "leaf" : null) : x > 13830 && x < 13890 && y > 4540 ? "pine" : k < 0.55 ? "leaf" : "pine"),

  ground({ paint, way, ring, outline }) {
    // the station's yard, the pale bare ground between its wall and the creek
    paint(ccw([[13443, 4496], [13470, 4512], [13505, 4527], [13518, 4532], [13520, 4466], [13500, 4457], [13452, 4480]]), C.CONCRETE);
    paint(ccw([[13416, 4486], [13443, 4496], [13452, 4480], [13500, 4457], [13520, 4466], [13524, 4450], [13510, 4443], [13468, 4461], [13430, 4478]]), C.KORDON);
    way([[13520, 4430], [13526, 4440], [13532, 4456], [13527, 4468], [13509, 4504], [13501, 4520], [13494, 4525]], 3, C.PLAZA);
    // Prenses: the lawn round it, the café's paving under the palms, its car lane
    paint(ccw([[13520, 4466], [13522, 4446], [13536, 4442], [13588, 4493], [13578, 4520], [13560, 4528], [13520, 4530]]), C.LAWN);
    paint(ccw([[13520, 4478], [13524, 4460], [13538, 4459], [13570, 4487], [13569, 4503], [13560, 4516], [13546, 4524], [13520, 4524]]), C.KORDON);
    way([[13503, 4526], [13508, 4505], [13515, 4490], [13516, 4478]], 6, C.TARMAC);
    // the pitch of bare sand, the scrub with its dry patches
    paint(SAND_PITCH, C.KORDON);
    paint(SCRUB, C.WOODS);
    paint(curve([[13712, 4442], [13738, 4448], [13762, 4466], [13748, 4478], [13722, 4470], [13708, 4456]]), C.SOIL); paint(curve([[13785, 4500], [13802, 4506], [13818, 4522], [13806, 4528], [13788, 4516]]), C.SOIL);
    way([[13786, 4421], [13812, 4441], [13832, 4448], [13850, 4457]], 3, C.KORDON);
    // behind the halls: the lane along the creek, the yards between the blocks
    way(PROMENADE, 9, C.CONCRETE);
    paint(ccw([[13690, 4530], [13722, 4538], [13745, 4548], [13729, 4580], [13700, 4568], [13695, 4566], [13707, 4536]]), C.CONCRETE);
    paint(ccw([[13665, 4525], [13690, 4529], [13678, 4560], [13658, 4552]]), C.PAVERS);
    // the forecourts up to the pavement: grey setts with pale rings before Tekin, chequered paving on to the east
    paint(ccw([[13566, 4546], [13586, 4546], [13637, 4574], [13690, 4594], [13722, 4606], [13722, 4630], [13700, 4628], [13680, 4617], [13645, 4599], [13600, 4574]]), C.PAVERS);
    for (let k = 0; k < 9; k++) for (const [e, f] of [[0, 0], [2.6, 5.4]]) { const q = arc([13646 + k * 5 + e, 4587 + k * 2.3 + f - e * 0.1], 2.1, 0, 340, 16); ring(q, 0.7, C.PLAZA); ring(arc([13646 + k * 5 + e, 4587 + k * 2.3 + f - e * 0.1], 0.6, 0, 300, 8), 0.5, C.PLAZA); }
    paint(ccw([[13722, 4606], [13791, 4621], [13796, 4624], [13846, 4634], [13866, 4652], [13853, 4658], [13798, 4649], [13736, 4636], [13722, 4630]]), C.PAVE);
    paint(ccw([[13846, 4634], [13859, 4602], [13862, 4592], [13884, 4600], [13879, 4616], [13879, 4648], [13893, 4670], [13853, 4658], [13866, 4652]]), C.KORDON);
    way([[13868, 4659], [13868, 4640], [13874, 4621], [13886, 4602]], 6, C.TARMAC);
    paint(ccw([[13879, 4648], [13932, 4657], [13977, 4670], [13981, 4680], [13980, 4697], [13927, 4680], [13893, 4670]]), C.PAVE);
    paint(ccw([[13879, 4616], [13944, 4614], [13978, 4600], [13992, 4603], [13978, 4596], [13960, 4598], [13930, 4602], [13897, 4605], [13879, 4605]]), C.CONCRETE);
    paint(ccw([[13978, 4670], [13992, 4606], [13995, 4612], [13988, 4668], [13983, 4690], [13979, 4695]]), C.BRICKS);
    paint(outline(PRENSES), C.KORDON);
    // the karts' ground: sandy yards round it, the pale slab, black gravel in the elbows
    paint(ccw([[13838, 4472], [13858, 4460], [13884, 4463], [13934, 4479], [13913, 4546], [13892, 4590], [13884, 4578], [13868, 4576], [13842, 4560], [13830, 4546], [13840, 4520]]), C.DUNE);
    paint(ccw([[13838, 4546], [13858, 4548], [13884, 4576], [13868, 4576], [13842, 4562]]), C.DUNE);
    paint(TRACK, C.KORDON, () => true); for (const q of GRAVEL) paint(q, C.SETTS, () => true);
    way([[13840, 4486], [13848, 4474], [13860, 4466], [13876, 4465], [13892, 4474], [13910, 4478], [13928, 4476]], 3, C.PLAZA);
    // the dolphinarium: its garden, the brick forecourt with the fountain, pale decks round the pools
    paint(ccw(PEN), C.LAWN);
    paint(ccw([[13916, 4562], [13920, 4583], [13932, 4584], [13940, 4576], [13934, 4560]]), C.BRICKS); ring(arc([13928.5, 4577], 4.2, 0, 345, 20), 1, C.KORDON);
    paint(ccw([[13916, 4563], [13946, 4489], [13952, 4473], [13976, 4490], [13968, 4512], [13966, 4540], [13962, 4548], [13940, 4552], [13934, 4560]]), C.KORDON);
    way([[13984, 4520], [13966, 4546], [13958, 4552], [13950, 4550]], 2, C.PLAZA);
    // the lane that crosses the bridge and runs down between the karts and the dolphins
    way([[13898, 4579], [13907, 4562], [13913.5, 4540], [13922.5, 4510], [13934.5, 4485], [13940, 4474]], 6.6, C.TARMAC);
    paint(ccw([[13893, 4610], [13899, 4611], [13903, 4576], [13896, 4574]]), C.TARMAC);
  },

  shapes(s) {
    const { box, rod, turn, plain, heightAt, clear, coach, car, crowd, tree, palm, person } = s;
    hall(s); shell(s); karting(s); dolphinarium(s);
    bridge(s, [13893, 4606], [13899.6, 4576], 7, 0x9a958c);
    bridge(s, [13817.4, 4551], [13825, 4573], 2.4, 0xb98a5c); bridge(s, [13758, 4521], [13765.2, 4546], 2.4, 0xb98a5c);
    // vans and cars along the karts' lane and at the dolphinarium's gate
    for (const [x, y] of [[13913, 4567], [13920, 4569]] as P[]) coach(x, y, [0.3, -0.95], 6.4, 0xf4f4f0);
    for (const [x, y, c] of [[13908, 4548, 0xf4f4f0], [13914.4, 4527, 0xe9ecee], [13919.4, 4513, 0xf4f4f0]] as [number, number, number][]) coach(x, y, [0.32, -0.95], 6, c);
    car(13912, 4488, [0.95, 0.3], 671); car(13903, 4474.5, [-0.9, -0.4], 672);
    // taxis at the corner of Karnas, cars left in the yards and along the lane
    car(13866, 4654, [0.38, -0.92], 673, 0xf0b81f); car(13863, 4647, [0.38, -0.92], 674, 0xf0b81f); car(13717, 4546, [-0.42, 0.91], 675);
    for (const [i, t] of [0.12, 0.3, 0.55, 0.76].entries()) car(13712 + 96 * t, 4533.5 + 43.5 * t, [0.91, 0.42], 676 + i);
    for (const [x, y, c] of [[13590, 4535, 0xc8372d], [13599, 4533, 0xf4f4f0], [13606, 4530.5, 0x2f6fae], [13655, 4519, 0xf4f4f0]] as [number, number, number][]) { box(x, y, [0.94, -0.34], 4.4, 1.8, heightAt(x, y), heightAt(x, y) + 0.55, plain(c, 0xf1eee6)); box(x, y, [0.94, -0.34], 1.6, 1.2, heightAt(x, y) + 0.55, heightAt(x, y) + 1.2, plain(c)); }
    // the pitch's two goals
    for (const [a, b] of [[[13566, 4428.5], [13573, 4426.4]], [[13612, 4486], [13619, 4485]]] as [P, P][]) { const z = heightAt(...a); for (const q of [a, b]) rod(q, z, q, z + 2.4, 0.11, 0xf4f4f0); rod(a, z + 2.4, b, z + 2.4, 0.11, 0xf4f4f0); }
    // the scrub: bushes and young pines thick over the dry ground, thinner on the bare patches
    for (let i = 0; i < 1200; i++) { const x = 13642 + hash(i, 111) * 204, y = 4408 + hash(i, 112) * 138; if (!inside(SCRUB, x, y) || !clear(x, y, 1) || (x > 13710 && x < 13760 && y > 4444 && y < 4478 && i % 4)) continue; if (i % 9 === 0) tree([x, y], 1 + hash(i, 113), "pine", 900 + i); else tree([x, y], 0.8 + hash(i, 113) * 1.3, "bush", 900 + i, 0.7 + hash(i, 114) * 1.4); }
    // the young trees planted in rows west and north of the track
    for (let k = 0; k < 22; k++) for (const e of [0, 3]) tree([13851.4 + k * 0.82 - e * 0.93, 4529 - k * 2.5 - e * 0.35], 0.75, "pine", 2100 + k * 2 + e, 2);
    for (let k = 0; k < 30; k++) tree([13838 + (k % 6) * 3 + Math.floor(k / 6) * 0.8, 4546 + Math.floor(k / 6) * 3.4 + (k % 6) * 1.1], 1.1, "pine", 2200 + k, 2.8);
    for (const q of [[13867, 4566], [13869, 4571], [13872, 4567], [13864, 4563], [13877, 4576]] as P[]) tree(q, 1.6, "pine", 2300 + q[0], 4.4);
    for (const q of [[13522, 4490], [13566, 4512], [13480, 4471], [13712, 4624], [13735, 4627]] as P[]) if (clear(...q, 1)) palm(q, 8.5);
    for (const [x, y] of [[13953, 4560], [13960, 4556], [13968, 4553]] as P[]) turn(x, y, [[heightAt(x, y), 0.3], [heightAt(x, y) + 0.5, 0.9], [heightAt(x, y) + 0.9, 0.2]], 0x5d8a3f);
    for (let k = 0; k < 10; k++) person(13900 + hash(k, 115) * 40, 4668 + hash(k, 116) * 8 + k, 720 + k);
    crowd(ccw([[13640, 4584], [13690, 4604], [13700, 4618], [13650, 4596]]), 14, 51); crowd(ccw([[13724, 4610], [13840, 4636], [13840, 4646], [13724, 4626]]), 20, 52); crowd(ccw([[13890, 4656], [13970, 4672], [13968, 4680], [13890, 4668]]), 14, 53); crowd(ccw([[13590, 4540], [13660, 4522], [13665, 4526], [13592, 4546]]), 6, 54);
  },
};
