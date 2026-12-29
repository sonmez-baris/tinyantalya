// Kadriye Halk Plajı ve Mesire Alanı, the Ministry of Culture and Tourism's free public beach and picnic park (run by TURAŞ since 2020), and what
// shares its grounds. West to east: the road and the car park with the travertine gate; Serik Belediyespor's club house, its training pitch,
// pool and rooms; the park with the white L-shaped service building, the café under striped pergolas and the paved walk down to the sea; the
// basketball court, the amphitheatre, the market stalls, huts and pavilions under the pines; Katre Hamam & Spa (2013) with its shingled domes,
// turquoise loggias and four skylights; a terraced building with a white tensile roof; the fenced gardens of the hotels' beach clubs with their
// bars and sunshades; the beach itself. Measured from the satellite pictures of autumn 2026 (roofs shifted back onto their feet, 0.7 m for each
// metre of height) and OpenStreetMap; walls, roofs and furniture from Street View of February 2024 and photographs of the beach, the café,
// the hammam and the club house.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { arc, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f1ea, CREAM = 0xe8dcc0, BEIGE = 0xd9c6a0, TURQ = 0x9ccfd2, SLATE = 0x4d515a, DOME = 0x55504c, STEEL = 0x34383d, WOOD = 0x8a6242;
const STRAW = 0x6e6252, GLASS = 0x2f3d4a, TAN = 0xcdb894;
/** Toward the sea, across the beach. */
const SEAWARD: P = [0.36, -0.933], ALONG: P = [0.933, 0.36];

/** A roof outline read off the picture, brought down onto its feet: `h` metres of height. */
const down = (h: number, p: P[]): P[] => p.map(([x, y]): P => [x + 0.12 * h, y - 0.7 * h]);

// ---- the club of Serik Belediyespor
const PITCH_C: P = [24436, 11081], PITCH_U: P = [0.958, 0.286];
const PITCH_DECK = rect(PITCH_C, PITCH_U, 88, 60);
const CLUB = down(10, [[24461, 11049], [24485, 11055], [24490, 11047], [24485, 11037], [24478, 11032], [24470, 11033], [24462, 11041]]);
const CLUB_SHED = down(3, [[24459.5, 11031], [24466.5, 11017], [24472, 11021], [24465, 11033]]);
const ROOMS_WHITE = down(7, [[24505.5, 11106.5], [24515.5, 11090.5], [24530, 11102], [24522, 11118.5]]);
const ROOMS_DARK_N = down(4, [[24501, 11109.5], [24505, 11106.5], [24520, 11119], [24517, 11123]]);
const ROOMS_DARK_S = down(4, [[24507, 11086], [24511, 11080], [24539, 11095], [24536, 11103], [24529, 11102], [24516, 11090.5]]);
const POOL_DECK: P[] = [[24480, 11086], [24481, 11075], [24501, 11074], [24507, 11076], [24504, 11087], [24508.5, 11090], [24502, 11097], [24489, 11096], [24490, 11090]];
const CLUB_POOL: P[] = [[24485.5, 11076.8], [24502, 11079], [24500, 11085.3], [24484, 11083]];
// ---- the park's own buildings
const ELL = down(4.5, [[24509.5, 11069], [24513.5, 11061], [24529, 11065], [24557, 11025.5], [24563.5, 11029], [24553, 11048], [24555, 11049], [24544, 11067.5], [24539.5, 11070.5], [24541.5, 11073.5], [24535, 11083]]);
const CAFE = down(4, [[24510, 11008.5], [24513, 11002.5], [24556, 11026], [24552, 11031]]);
const PERGOLA_W = down(3.2, [[24542, 10987.8], [24568.6, 11000.4], [24556, 11025.6], [24530, 11013]]);
const PERGOLA_E = down(3.2, [[24573, 11003], [24600.5, 11019.5], [24590, 11036], [24563.5, 11027]]);
const BACK_PERGOLA = down(3, [[24535, 11079], [24553, 11084], [24551, 11090], [24533, 11085]]);
// ---- the amphitheatre in the pines
const AMPHI: P = [24580, 11116];
const BASKET_C: P = [24650.5, 11058.5], BASKET_U: P = [0.8, 0.6];
// ---- Katre Hamam & Spa: the walls' outline (OpenStreetMap agrees with the roof in the picture)
const HAMAM: P[] = [[24722, 11133], [24724, 11123], [24715, 11121], [24718.5, 11097], [24737, 11100], [24739, 11088], [24763, 11091.5], [24762, 11102.5], [24779, 11105], [24775, 11130], [24766, 11129], [24765, 11139]];
const HAMAM_COURT: P[] = [[24723, 11101], [24740.5, 11103.7], [24742.3, 11092.4], [24759.3, 11094.7], [24757.4, 11106.5], [24775, 11109.3], [24772.5, 11125.8], [24720, 11117.5]];
const HAMAM_PLOT: P[] = [[24712, 11068], [24778, 11079], [24783, 11096], [24780, 11143], [24718, 11140], [24711, 11096]];
// ---- the terraced building east of it
const TERR_CORE = down(7, [[24787.8, 11147], [24794.3, 11112.6], [24820.5, 11120], [24813, 11145.5], [24809.5, 11150]]);
const TERR_W = down(4, [[24780, 11136], [24788, 11109], [24795, 11111], [24787, 11137.5]]);
const TERR_E = down(4, [[24813, 11146], [24822, 11118.5], [24828.5, 11120], [24821, 11147]]);
const TERR_S = down(4, [[24795.8, 11103], [24824.8, 11109], [24822, 11116], [24794.6, 11109]]);
const TERR_PLOT: P[] = [[24776, 11093], [24830, 11100], [24833, 11130], [24824, 11150], [24816, 11170], [24780, 11166], [24776, 11130]];
const SHED = down(5, [[24782, 11024.7], [24786, 11001], [24798.6, 11003], [24794.5, 11026]]);
const SHED_N = down(5, [[24728, 11170], [24758.8, 11161], [24763, 11177], [24732, 11185.8]]);
/** The flat-roofed building behind the amphitheatre. */
const AMPHI_HOUSE = down(3, [[24576, 11137.5], [24589.5, 11135.5], [24590, 11141], [24576, 11143]]);
/** The beach volleyball court on the lawn. */
const VOLLEY: P[] = [[24631, 10967], [24642, 10953], [24649, 10958], [24638, 10971]];
const TENT_E: P[] = [[24829, 11036], [24843, 11036.5], [24843.5, 11056], [24830, 11056]];
const ANNEX_E: P[] = [[24836.5, 10989], [24842, 10989.5], [24841.5, 11010], [24834.5, 11009]];
// ---- the car park (OpenStreetMap), the basket court, and the sand
const PARK: P[] = [[24395, 10995], [24453, 10906], [24472, 10918], [24475, 10934], [24507, 10953], [24454, 11045], [24434, 11028]];
const BEACH: P[] = [[24484, 10838], [24520, 10849], [24560, 10865], [24636, 10892], [24684, 10911], [24725, 10925], [24760, 10938], [24800, 10954], [24852, 10976], [24878, 10905], [24870, 10880], [24700, 10790], [24545, 10725], [24505, 10765], [24470, 10820]];
const DUG: P[] = [[24712, 11064], [24716, 11045], [24709, 11026], [24722, 10999], [24737, 10992], [24752, 10990], [24776, 10992], [24779, 11030], [24764, 11044], [24760, 11064]];
/** Where the sand lies tipped in heaps: two patches, a clump of trees between them. */
const HEAPS: P[][] = [
  [[24712, 11052], [24720, 11063], [24752, 11062], [24749, 11040], [24736, 11034], [24734, 11015], [24722, 11022], [24714, 11040]],
  [[24722, 11000], [24738, 11011], [24768, 11010], [24769, 10993], [24742, 10992]],
];

/** The yard north of the hammam's pines where timber and scrap lie about. */
const SCRAP: P[] = [[24694, 11158], [24724, 11160], [24722, 11183], [24694, 11182]];
/** The road to the beach (OpenStreetMap's Kadriye Plajı Yolu), along the zone's western fence; the asphalt ends short of the sand. */
const ROAD: P[] = [[24469, 10862], [24460, 10877], [24450, 10896], [24428, 10927], [24380, 10995], [24320, 11070], [24293, 11098]];

/** The avenue of paving stones from the gate north-east to the hammam (OpenStreetMap's service road, as the picture has it). */
const AVENUE: P[] = [[24447, 10894], [24462, 10904], [24468, 10909], [24512, 10940], [24564, 10975], [24582, 10988], [24613, 11010], [24640, 11030], [24651, 11037], [24677, 11056], [24705, 11063], [24766, 11074], [24779, 11060]];
/** The walk from the L-shaped building straight down to the sea. */
const SEAWALK: P[] = [[24560, 11028], [24572, 11001], [24582, 10988], [24589, 10968], [24601, 10945], [24613, 10927], [24622, 10908], [24631, 10896]];
const LANE: P[] = [[24459, 10874], [24510, 10892], [24517, 10894], [24614, 10931], [24667, 10951], [24688, 10960]];
const PROMENADE: P[] = [[24483, 10838], [24560, 10868], [24636, 10896], [24684, 10914], [24725, 10929], [24800, 10957], [24843, 10973]];
const SHADY: P[] = [[24510, 10892], [24512, 10940], [24515, 10998], [24536, 11012]];
const PATHS: [P[], number][] = [
  [LANE, 3.2], [SHADY, 2.4], [[[24688, 10960], [24711, 10969], [24734, 10977]], 2.4], [[[24734, 10977], [24780, 10993], [24827, 11011]], 2],
  [[[24591, 11042], [24604, 11021], [24613, 11010], [24640, 10979], [24667, 10951], [24684, 10911]], 2.6], [[[24651, 11037], [24681, 10991], [24690, 10986]], 2],
  [[[24640, 11030], [24615, 11066], [24612, 11064], [24601, 11070], [24591, 11087], [24580, 11097]], 3], [[[24601, 11070], [24597, 11062], [24575, 11054], [24563, 11051]], 3.6],
  [[[24580, 11097], [24590, 11108], [24597, 11104], [24612, 11098], [24628, 11094], [24642, 11102], [24650, 11112]], 3.5], [[[24540, 10922], [24532, 10937], [24524, 10951]], 2.4],
  [[[24541, 10907], [24558, 10874]], 2.2], [[[24582, 10919], [24596, 10884]], 2.2], [[[24618, 10938], [24636, 10900]], 2], [[[24662, 10951], [24679, 10908]], 3],
  [[[24736, 10994], [24743, 10976], [24750, 10960], [24759, 10940]], 2.8], [[[24549, 11070], [24557, 11090], [24556, 11108], [24548, 11125], [24542, 11146]], 2.6],
  [[[24749, 11088], [24749, 11073]], 3.4], [[[24815, 11155], [24838, 11157], [24844, 11166], [24852, 11170]], 3], [[[24838, 11157], [24844, 11146], [24847, 11128]], 2.6],
  [[[24824, 11150], [24833, 11133], [24836, 11105]], 3],
];
/** Gravel tracks: the one through the pines north of the amphitheatre, those down to the huts, and the service road behind the hotels' gardens. */
const TRACKS: [P[], number][] = [
  [[[24319, 11069], [24343, 11088], [24387, 11104], [24440, 11121], [24491, 11133], [24529, 11146], [24550, 11153], [24571, 11165], [24590, 11165], [24629, 11159], [24650, 11157], [24673, 11160], [24691, 11161]], 6],
  [[[24680, 11199], [24686, 11170], [24697, 11149], [24691, 11134], [24679, 11129], [24684, 11120], [24694, 11108], [24699, 11090], [24697, 11074], [24682, 11062]], 6],
  [[[24776, 11072], [24777, 11040], [24783, 11000], [24788, 10960], [24793, 10955]], 5.5], [[[24752, 11054], [24776, 11038]], 4],
  [[[24383, 11107], [24430, 11118], [24470, 11126]], 4.5], [[[24418, 11021], [24380, 10993]], 6], [[[24469, 10862], [24486, 10834], [24500, 10806]], 6],
];

// ---- bars, huts and roofs of the hotels' beach clubs: [outline in the picture, height, roof colour, hipped]
const HUTS: [P[], number, number, number?][] = [
  [[[24624, 10939.2], [24632, 10941.8], [24630.5, 10945.5], [24623, 10942.9]], 3.6, 0x9a5a4a, 1],
  [[[24627, 10931.6], [24636, 10934.4], [24634.4, 10939], [24625.8, 10935.7]], 3.4, 0x5d6674],
  [[[24646, 10947.4], [24653.5, 10950.7], [24652, 10953.7], [24644.8, 10950.9]], 3.6, TAN, 1],
  [[[24647, 10941], [24654.7, 10944], [24655.7, 10946.6], [24648.5, 10944.4]], 3.4, 0xc9bca8],
  [[[24670.8, 10958.4], [24678, 10960.6], [24677.4, 10963], [24670.2, 10961]], 3.4, WHITE, 1],
  [[[24673.8, 10950.6], [24680.6, 10953], [24680, 10955.6], [24673.2, 10953]], 3, 0xe4dccb],
  [[[24682, 10958], [24686, 10959.4], [24685, 10962.6], [24681, 10961.4]], 2.6, 0x5a6068],
  [[[24690, 10965], [24697, 10967.4], [24696.2, 10970.4], [24689.2, 10968.2]], 3.2, WHITE, 1],
  [[[24694, 10953], [24701, 10955.4], [24699.6, 10959.6], [24692.8, 10957.2]], 3.4, 0x626a76],
  [[[24708.5, 10972.6], [24715, 10975.4], [24714.6, 10978], [24708, 10975.6]], 3.4, 0x7a6458, 1],
  [[[24712.6, 10962], [24720, 10964.6], [24719, 10967.6], [24712, 10965]], 3.2, 0x555c68],
  [[[24701, 10970.6], [24706.4, 10972.4], [24705.4, 10975.4], [24700, 10973.6]], 2.8, TAN, 1],
  [[[24754, 10974.8], [24764, 10977], [24763, 10983.5], [24752, 10980.8]], 4.2, 0x666c78, 1],
  [[[24771.3, 10978.7], [24775.8, 10979.6], [24773.4, 10987.7], [24769, 10986.5]], 3.8, 0x5b626e, 1],
  [[[24768, 10955], [24773, 10956.4], [24771.8, 10960], [24766.8, 10958.6]], 2.8, 0x9c8270, 1],
  [[[24556.4, 10916.6], [24561.6, 10918.4], [24560.6, 10921], [24555.4, 10919.4]], 3, WHITE],
  [[[24559.6, 10907.4], [24567, 10909.8], [24565.6, 10913.4], [24558.4, 10911.4]], 3.2, WHITE],
  [[[24621.8, 10893], [24626.6, 10894.4], [24625.4, 10898.4], [24620.6, 10897]], 2.8, WHITE, 1],
  [[[24675, 10903.6], [24682.6, 10905.6], [24681.6, 10908.8], [24674, 10906.8]], 2.8, WHITE],
  [[[24496, 10892.6], [24500, 10894], [24499, 10898.6], [24495, 10897]], 2.8, 0x8a5f52, 1],
  [[[24503, 10885], [24510, 10887], [24508.8, 10890.4], [24501.8, 10888.4]], 3, 0x8a5a4c, 1],
  [[[24805, 10962], [24807.6, 10965.4], [24801, 10970.4], [24798.4, 10967]], 3, 0x6d564c, 1],
];
/** The slatted and chequered sun roofs: [outline, height, cloth, frame, gap]. The first two sides run along the slats' frame. */
const ROOFS: [P[], number, number, number, number][] = [
  [[[24557.2, 10895.2], [24583, 10906.2], [24579.6, 10913.8], [24554, 10904.2]], 3.2, 0xe6d6bc, 0x6b5a4c, 1.25],
  [[[24589, 10908.6], [24613.6, 10917.4], [24610.6, 10925], [24586, 10916]], 3.2, 0xe6d6bc, 0x6b5a4c, 1.25],
  [[[24675, 10942.2], [24686.2, 10946.4], [24683.4, 10953.8], [24672.2, 10950]], 3, 0xdfd2b8, 0x6b5a4c, 1.1],
  [[[24714.6, 10955], [24722, 10957.6], [24720, 10964], [24712.6, 10961.4]], 3, 0xe3d3ae, 0x6b5a4c, 1.1],
  [[[24756, 10966.7], [24766, 10969.4], [24765, 10974.5], [24755, 10971.8]], 2.8, 0xe8e0cd, 0x6b5a4c, 1.1],
  [[[24630, 10919.7], [24640.7, 10923.6], [24636.6, 10934.4], [24625.3, 10931]], 3, 0xcdb4a2, 0x55606a, 1.3],
  [[[24523, 10884], [24545, 10892.6], [24544.5, 10902.4], [24519, 10893]], 3, STEEL, STEEL, 1.5],
  [[[24491, 10871.6], [24507, 10876.5], [24502.5, 10885], [24488.5, 10881.4]], 3, STEEL, STEEL, 1.4],
  [[[24505, 10877.4], [24511, 10879], [24508.8, 10887], [24503, 10885]], 3.2, 0xd9b48c, STEEL, 0.9],
  [[[24480, 11086.2], [24490.6, 11087.8], [24490, 11091.4], [24479.6, 11090]], 2.8, 0x8c7c6a, 0x8c7c6a, 0.9],
];
/** Gardens of the beach clubs, shut off by hedges that run down to the sea. */
const HEDGES: P[][] = [
  [[24642, 10948], [24654, 10911]], [[24684, 10954], [24699, 10922]], [[24701, 10962], [24718, 10929]], [[24723, 10974], [24733, 10944], [24736, 10936]],
  [[24736, 10936], [24751, 10941]], [[24762, 10944], [24776, 10950]], [[24552, 10877], [24538, 10905]], [[24485, 10850], [24515, 10862]],
  [[24776, 10955], [24790, 11003], [24800, 11000]], [[24803, 10985], [24801, 11060], [24797, 11092]], [[24826, 11036], [24821, 11100]],
  [[24847, 11040], [24842, 11110]], [[24808, 10970], [24836, 10979]],
];

/** A pane of a window or a door on a wall that runs along `u`, its middle at `q`: a frame, the glass, lit at night. */
function pane(s: Stage, q: P, u: P, w: number, z0: number, z1: number, frame: number, lit = true) {
  const out = (d: number): P => [q[0] + u[1] * d, q[1] - u[0] * d];
  s.box(...out(0.06), u, w + 0.36, 0.1, z0 - 0.18, z1 + 0.18, plain(frame, frame, { airy: true }));
  s.box(...out(0.14), u, w, 0.08, z0, z1, plain(GLASS, GLASS, { airy: true, neon: lit ? pick([0xffd48a, 0xffcf7a, 0xe8b060], hash(Math.round(q[0] * 3), Math.round(q[1] * 3), 5)) : undefined }));
}
/** The sides of an outline that the map's reader sees: each one's first corner, direction and length. */
const fronts = (p: P[], f: (a: P, u: P, l: number) => void) => ccw(p).forEach((a, i, q) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[0] - a[0] > 0.2 * l && l > 2) f(a, unit(a, b), l); });
/** Points evenly along a side, `gap` metres apart at most. */
const bays = (a: P, u: P, l: number, gap: number, f: (q: P, w: number, k: number) => void) => { const n = Math.max(1, Math.floor(l / gap)); for (let k = 0; k < n; k++) f([a[0] + (u[0] * l * (k + 0.5)) / n, a[1] + (u[1] * l * (k + 0.5)) / n], l / n, k); };
const level = (s: Stage, p: P[]) => p.reduce((t, q) => t + s.heightAt(...q), 0) / p.length;
/** Walls up to a flat roof `h` high with a raised rim. */
function flat(s: Stage, p: P[], h: number, wc: number, rc: number, rim = wc) {
  const q = ccw(p), z = level(s, q);
  s.prism(q, z - 1.2, z + h, plain(wc, rc));
  walk([...q, q[0]], 1, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.04, 0.35, z + h, z + h + 0.3, plain(rim)));
  return z;
}
const post = (s: Stage, q: P, h: number, c = STEEL, r = 0.11) => { const z = s.heightAt(...q); s.rod(q, z - 0.3, q, z + h, r, c); };

/** A sun roof of slats on a frame and posts, open to the sky between them. */
function sunRoof(s: Stage, p: P[], h: number, cloth: number, frame: number, gap: number) {
  const [a, b, c, d] = p, z = level(s, p) + h, u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(d[0] - a[0], d[1] - a[1]), v = unit(a, d);
  const at = (t: number, e: number): P => { const k = t / l, m = e / w; return [a[0] + (b[0] - a[0]) * k + (d[0] - a[0]) * m * (1 - k) + (c[0] - b[0]) * m * k, a[1] + (b[1] - a[1]) * k + (d[1] - a[1]) * m * (1 - k) + (c[1] - b[1]) * m * k]; };
  for (let e = gap / 2; e < w; e += gap) s.box(...at(l / 2, e), u, l, gap * 0.56, z, z + 0.16, plain(cloth, cloth, { airy: true }));
  const n = Math.max(1, Math.round(l / 4.5));
  for (let i = 0; i <= n; i++) { const t = (l * i) / n; s.box(...at(t, w / 2), v, w, 0.3, z - 0.3, z - 0.02, plain(frame, frame, { airy: true })); for (const e of [0.25, w - 0.25]) post(s, at(t, e), z - s.heightAt(...at(t, e)), frame, 0.12); }
  for (const e of [0, w]) s.box(...at(l / 2, e), u, l, 0.3, z - 0.05, z + 0.24, plain(frame, frame, { airy: true }));
}
/** A café table with four white chairs. */
function cafeTable(s: Stage, q: P, u: P, seed: number, z = s.heightAt(...q)) {
  s.box(...q, u, 0.9, 0.9, z, z + 0.8, plain(0xcfc9bd, WHITE));
  for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = q[0] + (u[0] * i - u[1] * j) * 0.95, y = q[1] + (u[1] * i + u[0] * j) * 0.95; s.box(x, y, u, 0.55, 0.55, z, z + 0.5, plain(0xe3ddd0, WHITE)); if (hash(seed, i, j) < 0.22) s.person(x, y, seed + i * 3 + j); }
}
/** A white feather flag on a pole, a red disc on it. */
function banner(s: Stage, q: P, c = WHITE) {
  const z = s.heightAt(...q);
  post(s, q, 4.4, 0xd9dcdb, 0.07);
  s.box(q[0] + 0.45, q[1], [1, 0], 0.8, 0.08, z + 1.2, z + 4.2, plain(c, c, { airy: true }));
  s.box(q[0] + 0.45, q[1] - 0.06, [1, 0], 0.5, 0.04, z + 2.7, z + 3.2, plain(0xc8372d, 0xc8372d, { airy: true }));
}
/** A lamp post of the park: dark, with two globes. */
function globeLamp(s: Stage, q: P) {
  if (!s.on(q)) return;
  const z = s.heightAt(...q);
  post(s, q, 3.6, 0x2c3034, 0.09);
  s.box(...q, [1, 0], 1.3, 0.1, z + 3.5, z + 3.62, plain(0x2c3034, 0x2c3034, { airy: true }));
  for (const e of [-0.65, 0.65]) s.turn(q[0] + e, q[1], [[z + 3.25, 0.12], [z + 3.55, 0.3], [z + 3.85, 0.08]], 0xfaf6e6);
  s.lamp(q, 3.4);
}
/** A tall pole with a head of floodlights. */
function mast(s: Stage, q: P, h: number) {
  const z = s.heightAt(...q);
  post(s, q, h, 0x9aa2a6, 0.16);
  s.box(...q, [1, 0], 1.6, 0.5, z + h, z + h + 0.5, plain(0x5b6167, 0x8d979c, { neon: 0xfff4d8 }));
}

/** The public beach's gate: a kiosk of grey travertine with the ministry's name, two stone pillars and steel beams over the way in, three flags. */
function gate(s: Stage) {
  const K: P = [24466.5, 10899.5], u: P = [0.83, -0.56], z = s.heightAt(...K), stone = 0xb9b3a8;
  s.box(...K, u, 4.4, 3, z - 0.6, z + 4.4, { wall: Wall.TRAVERTINE, roof: Roof.FLAT, wc: stone, rc: 0xe4e1da });
  pane(s, [K[0] + u[1] * 1.5, K[1] - u[0] * 1.5], u, 2.6, z + 0.5, z + 1.9, 0x5b6167);
  s.turn(K[0] + u[1] * 1.6, K[1] - u[0] * 1.6 - 0.1, [[z + 3.6, 0.45], [z + 3.75, 0.5], [z + 3.9, 0.4]], 0x3a3f45);
  s.board(K[0] - 0.2, K[1] - 2.6, z + 0.3, "HALK PLAJI", 1, 0x2c3034, 0xd8d3c9);
  s.board(K[0] - 0.2, K[1] - 2.6, z + 2.6, "KADRIYE", 1, 0x2c3034, 0xd8d3c9);
  // the island of the slip road, clipped shrubs on it
  for (const [x, y] of [[24450.5, 10910], [24454, 10914.5], [24458.5, 10911.5], [24454.5, 10908.5]]) s.bush(x, y, 0.9, Math.round(x));
  const n: P = [0.56, 0.83];
  for (const d of [6.5, 9.6]) { const q: P = [K[0] - n[0] * 0.2 - d * 0.62, K[1] + d * 0.8]; s.box(...q, u, 0.9, 0.9, s.heightAt(...q) - 0.4, z + 5.2, { wall: Wall.TRAVERTINE, roof: Roof.FLAT, wc: stone, rc: stone }); }
  for (const e of [-0.9, 0.9]) s.rod([K[0] + u[0] * e, K[1] + u[1] * e], z + 4.6, [K[0] - 6.2 + u[0] * e, K[1] + 7.9 + u[1] * e], z + 4.9, 0.18, STEEL);
  for (let k = 1; k <= 3; k++) s.rod([K[0] - k * 1.7 - 0.9 * u[0], K[1] + k * 2.1 - 0.9 * u[1]], z + 4.7, [K[0] - k * 1.7 + 0.9 * u[0], K[1] + k * 2.1 + 0.9 * u[1]], z + 4.7, 0.14, STEEL);
  s.flags([[24469.5, 10897], [24474.5, 10900.5]], 3, [0xc8372d, WHITE, 0x2f5f9e]);
}

/** Serik Belediyespor's club house: three storeys of tan stone between pilasters, balconies, a brown-grey hip roof with water heaters on it. */
function clubHouse(s: Stage) {
  const p = ccw(CLUB), z = level(s, p), stone = 0xc4ae8c;
  s.prism(p, z - 1.5, z + 9.2, plain(stone, stone));
  s.prism(p, z + 9.2, z + 9.5, plain(0x9a5a46, 0x9a5a46));
  s.prism(p, z + 9.5, z + 9.7, { roof: Roof.HIP, slope: 0.28, wc: 0x6f6a66, rc: 0x7d746c });
  fronts(p, (a, u, l) => {
    bays(a, u, l, 4.2, (q, w, k) => {
      for (let f = 0; f < 3; f++) {
        pane(s, q, u, w * 0.6, z + f * 3 + 0.7, z + f * 3 + 2.5, 0x8a7a66, hash(k, f, Math.round(a[0])) < 0.65);
        if (f) s.box(q[0] + u[1] * 0.55, q[1] - u[0] * 0.55, u, w * 0.72, 0.9, z + f * 3 + 0.35, z + f * 3 + 0.6, plain(0xe4dccb, 0xcfc4ae));
        if (f) s.box(q[0] + u[1] * 0.95, q[1] - u[0] * 0.95, u, w * 0.72, 0.1, z + f * 3 + 0.6, z + f * 3 + 1.4, plain(0x4b5258, 0x4b5258, { airy: true }));
      }
    });
    for (let d = 0; d <= l + 0.1; d += l / Math.max(1, Math.floor(l / 4.2))) s.box(a[0] + u[0] * d + u[1] * 0.2, a[1] + u[1] * d - u[0] * 0.2, u, 0.6, 0.5, z - 1, z + 9.2, plain(0xd6c4a2));
  });
  // the club's banner on the wall towards the gate: white, green lettering, a player
  { const a = p.reduce((t, q) => (q[0] + q[1] < t[0] + t[1] ? q : t)), b = p[(p.indexOf(a) + 1) % p.length], u = unit(a, b), x = (a[0] + b[0]) / 2 + u[1] * 1.15, y = (a[1] + b[1]) / 2 - u[0] * 1.15;
    s.box(x, y, u, 7.6, 0.14, z + 1.6, z + 8.8, plain(WHITE, WHITE, { airy: true, bright: true, sign: { text: "SERIK SPOR", colours: [0x1f7a45], cell: 0.16, rise: 0.3, left: 0.6, up: 5.2 } }));
    s.box(x + u[1] * 0.1, y - u[0] * 0.1, u, 7.6, 0.06, z + 1.6, z + 3.8, plain(0x2f8a54, 0x2f8a54, { airy: true }));
    for (const [e, h0, h1, w] of [[0, 2.7, 4.2, 1.1], [0.6, 2, 2.7, 0.5], [-0.7, 1.9, 2.7, 0.5], [0, 4.2, 4.9, 0.7]]) s.box(x + u[0] * e + u[1] * 0.16, y + u[1] * e - u[0] * 0.16, u, w, 0.05, z + h0, z + h1, plain(0x1f3a2a, 0x1f3a2a, { airy: true })); }
  // solar water heaters: collectors and their white tanks
  for (const [x, y] of [[24473.5, 11036], [24476.5, 11037]] as P[]) { s.box(x, y, PITCH_U, 2.4, 1.5, z + 11, z + 11.3, plain(0x3a4c6a, 0x34466a)); s.box(x, y + 1.1, PITCH_U, 2.2, 0.8, z + 11.2, z + 12, plain(0xd9dcdb, 0xf4f4f0)); s.rod([x, y], z + 10, [x, y], z + 11, 0.1, 0x8d979c); }
  // the long roof of grey sheets on posts beside it, and the gate across the lane with its booth
  s.canopy(ccw(CLUB_SHED), 3, 0x8d9094, { roof: Roof.METAL, wc: 0x9a9c9e });
  walk(CLUB_SHED, 1.6, 0.4, (x, y) => s.box(x, y, [0.5, -0.87], 0.3, 0.3, s.heightAt(x, y) + 2.8, s.heightAt(x, y) + 3.3, plain(WHITE, WHITE, { airy: true })));
  const B: P = [24455.5, 11036.5], g = s.heightAt(...B);
  s.box(...B, [0.8, 0.6], 3, 2.6, g - 0.4, g + 2.6, plain(WHITE, WHITE));
  pane(s, [B[0] + 0.6 * 1.3, B[1] - 0.8 * 1.3], [0.8, 0.6], 2, g + 1, g + 2.1, 0x8a8f92);
  s.box(...B, [0.8, 0.6], 3.6, 3.2, g + 2.6, g + 2.8, { roof: Roof.HIP, slope: 0.5, wc: 0x6f6a66, rc: 0x7a746e });
  s.solar(down(10, [[24471.5, 11041], [24479.5, 11043], [24480, 11040.5], [24472, 11038.6]]), z + 10.4, PITCH_U, 1.4);
  walk([[24449, 11038], [24453.5, 11034]], 0.45, 0.2, (x, y) => post(s, [x, y], 1.8, 0x2f6a46, 0.06));
  s.rod([24449, 11038], s.heightAt(24449, 11038) + 1.7, [24453.5, 11034], s.heightAt(24453.5, 11034) + 1.7, 0.08, 0x2f6a46);
}

/** The club's pool and rooms north of the pool: white and dark flat roofs, solar panels. */
function clubRooms(s: Stage) {
  const z = flat(s, ROOMS_WHITE, 7, 0xe9e5da, 0xf1ece2);
  fronts(ROOMS_WHITE, (a, u, l) => bays(a, u, l, 3, (q) => { for (const h of [0.9, 4.1]) pane(s, q, u, 1.3, z + h, z + h + 1.6, WHITE); }));
  s.solar(down(7, [[24508, 11106], [24520, 11115], [24522.5, 11112], [24510.5, 11102.5]]), z + 7, unit([24508, 11106], [24520, 11115]), 1.6);
  for (const [p, seed] of [[ROOMS_DARK_N, 1], [ROOMS_DARK_S, 2]] as [P[], number][]) {
    const g = flat(s, p, 4, 0xe4ded0, 0x5f6466, 0x55595c);
    fronts(p, (a, u, l) => bays(a, u, l, 3.4, (q, _w, k) => pane(s, q, u, 1.4, g + (hash(seed, k) < 0.3 ? 0.05 : 0.9), g + 2.5, WHITE)));
  }
  s.plant(ROOMS_DARK_S, level(s, ROOMS_DARK_S) + 4, 5, 3);
  // by the pool: loungers, two parasols, the white wall round the deck
  for (let k = 0; k < 5; k++) s.lounger([24486 + k * 2.6, 11090.5 - k * 0.1], [0.1, -1]);
  s.parasol([24503, 11092], WHITE); s.parasol([24482.5, 11078], WHITE);
  s.table([24497, 11092.5], WHITE, 1.4);
}

/** The white L-shaped building: one tall storey behind an arcade of white piers, flat roof. */
function ell(s: Stage) {
  const z = flat(s, ELL, 4.5, 0xf2eee4, 0xefe8da, WHITE);
  s.prism(ccw(down(4.5, [[24536, 11075], [24550, 11051], [24555.5, 11030], [24558, 11031], [24554, 11047], [24540, 11073]])), z + 4.5, z + 4.56, plain(0xe6d6c6, 0xe8d8c8));
  fronts(ELL, (a, u, l) => {
    // the panes in the shade, then the piers and arches before them
    bays(a, u, l, 3.2, (q, w, k) => {
      pane(s, q, u, w - 1.1, z + (k % 3 ? 0.9 : 0.05), z + 2.7, WHITE);
      const at = (e: number): P => [q[0] + u[0] * e + u[1] * 0.75, q[1] + u[1] * e - u[0] * 0.75];
      s.box(...at(-w / 2), u, 0.45, 0.45, z - 0.6, z + 3.5, plain(WHITE));
      for (let i = -3; i <= 3; i++) { const e = (i / 3.5) * (w / 2); s.box(...at(e), u, w / 7 + 0.08, 0.35, z + 2.4 + Math.sqrt(1 - (i / 3.5) ** 2) * 0.95, z + 3.6, plain(WHITE, WHITE, { airy: true })); }
    });
    s.box(a[0] + (u[0] * l) / 2 + u[1] * 0.6, a[1] + (u[1] * l) / 2 - u[0] * 0.6, u, l, 1.2, z + 3.6, z + 4.05, plain(WHITE, 0xf1ece2));
  });
  s.box(24518, 11073, [0.88, 0.47], 1.8, 1, z + 4.5, z + 5.1, plain(0x8d979c, 0x6d7478));
  // behind it: the slatted roof on the north side and a counter under it
  sunRoof(s, BACK_PERGOLA, 3, 0x5a5d60, 0x44484c, 1.1);
  for (let k = 0; k < 4; k++) cafeTable(s, [24537 + k * 4.2, 11080 + k * 1.1], [0.96, 0.28], 600 + k);
}

/** The café: a long white kitchen block, the striped pergolas with their tables, a wooden deck, parasols. */
function cafe(s: Stage) {
  const z = flat(s, CAFE, 4, 0xece7dc, 0xf4f1ea, WHITE);
  fronts(CAFE, (a, u, l) => bays(a, u, l, 3.6, (q, w, k) => { pane(s, q, u, w * 0.62, z + (k % 2 ? 1.1 : 0.1), z + 2.6, 0x5b6167); if (k % 2) s.box(q[0] + u[1] * 0.6, q[1] - u[0] * 0.6, u, w * 0.7, 1, z + 2.85, z + 3, plain(0x8a7560, 0x9a8570)); }));
  s.plant(CAFE, z + 4, 6, 7);
  const u = unit(PERGOLA_W[0], PERGOLA_W[1]), v: P = [-u[1], u[0]];
  for (const [pg, from, i0, j0] of [[PERGOLA_W, PERGOLA_W[0], 7, 6], [PERGOLA_E, PERGOLA_E[0], 8, 3]] as [P[], P, number, number][]) {
    sunRoof(s, pg, 3.2, 0xe8d8ba, 0x554c46, 1.45);
    for (let i = 0; i < i0; i++) for (let j = 0; j < j0; j++) { const q: P = [from[0] + u[0] * (2 + i * 3.6) + v[0] * (2.2 + j * 3.7), from[1] + u[1] * (2 + i * 3.6) + v[1] * (2.2 + j * 3.7)]; if (inside(pg, ...q)) cafeTable(s, q, u, i * 17 + j * 5 + from[0]); }
  }
  for (const q of [[24586, 11029], [24593, 11021], [24570, 11024]] as P[]) { s.parasol(q, q[0] % 2 ? 0x2f5a46 : WHITE, 1.7); }
  for (const q of [[24556, 11030], [24577, 10988], [24533, 10990]] as P[]) banner(s, q);
}

/** The basket court: dark acrylic with red keys, its posts and the green mesh round it. */
function basket(s: Stage) {
  const z = s.heightAt(...BASKET_C), n: P = [-BASKET_U[1], BASKET_U[0]], at = (a: number, b: number): P => [BASKET_C[0] + BASKET_U[0] * a + n[0] * b, BASKET_C[1] + BASKET_U[1] * a + n[1] * b];
  for (const e of [-1, 1]) { const q = at(e * 13.6, 0), w = at(e * 12.4, 0); s.rod(q, z, q, z + 3, 0.13, STEEL); s.rod(q, z + 3, w, z + 3.2, 0.1, STEEL); s.box(...w, n, 1.8, 0.14, z + 2.9, z + 4, plain(WHITE)); s.box(...at(e * 12, 0), BASKET_U, 0.45, 0.45, z + 3.05, z + 3.12, plain(0xe0662c, 0xe0662c, { airy: true })); }
  const q = [at(-15.5, -9.6), at(15.5, -9.6), at(15.5, 9.6), at(-15.5, 9.6)];
  walk([...q, q[0]], 3.2, 0, (x, y, dx, dy) => { post(s, [x, y], 3.6, 0x2f5a4a, 0.07); for (const h of [1.8, 3.6]) s.rod([x, y], s.heightAt(x, y) + h, [x + dx * 3.2, y + dy * 3.2], s.heightAt(x + dx * 3.2, y + dy * 3.2) + h, 0.04, 0x2f5a4a); });
}

/** The amphitheatre: nine stone rows in a half ring behind a high wall, the stage to the south with its dressing rooms. */
function amphitheatre(s: Stage) {
  const z = s.heightAt(...AMPHI), stone = 0xc7bba6;
  s.seats(AMPHI, 7.5, 16.6, -8, 196, 8, stone, 0.38);
  const a = arc(AMPHI, 16.6, -16, 204, 30), b = arc(AMPHI, 18, -16, 204, 30);
  for (let i = 0; i < 30; i++) { s.prism(ccw([a[i], a[i + 1], b[i + 1], b[i]]), z - 1, z + 3.8, plain(0xbcb1a0, 0xe4ded0)); if (i % 3 === 1) s.box((a[i][0] + b[i][0]) / 2, (a[i][1] + b[i][1]) / 2, unit(a[i], b[i]), 1.8, 0.7, z + 3.8, z + 4.3, plain(stone, WHITE)); }
  // the three aisles
  for (const ang of [30, 94, 160]) for (let k = 0; k < 8; k++) { const r = 7.5 + (k + 0.5) * 1.14, t = (ang * Math.PI) / 180; s.box(AMPHI[0] + Math.cos(t) * r, AMPHI[1] + Math.sin(t) * r, [Math.cos(t), Math.sin(t)], 1.14, 1.1, z + 0.38 * (k + 1) - 0.05, z + 0.38 * (k + 1) + 0.06, plain(0xe0d8c8, 0xe6dfd0)); }
  // the stage, its black floor, a back wall and two white rooms
  s.prism(ccw(arc(AMPHI, 6.6, 0, 360, 24)), z - 0.5, z + 0.25, plain(0xb9ae9c, 0xcfc6b4));
  s.box(24580, 11111.5, [1, 0], 9, 6, z + 0.25, z + 0.7, plain(0x6b6258, 0x4a4642));
  s.box(24587.5, 11110, [0.87, 0.5], 9, 4.4, z - 0.6, z + 3.4, plain(0xe4dccb, 0xede7da));
  pane(s, [24588.6, 11108.1], [0.87, 0.5], 1.4, z + 0.3, z + 2.4, WHITE);
  s.box(24573, 11106.4, [0.87, 0.5], 8, 3.4, z - 0.6, z + 2.8, plain(0xe4dccb, 0xede7da));
  const h = flat(s, AMPHI_HOUSE, 3, 0xe4dccb, 0xede7da);
  fronts(AMPHI_HOUSE, (a, u, l) => bays(a, u, l, 2.6, (q) => pane(s, q, u, 1, h + 0.1, h + 2.2, WOOD, false)));
  mast(s, [24568, 11110], 7); mast(s, [24593, 11116], 7);
}

/** Katre Hamam & Spa: beige below, a white-arched loggia with turquoise spandrels above, dark shingle wings, a court of domes, four skylights. */
function hamam(s: Stage) {
  const p = ccw(HAMAM), z = level(s, p), shingle = plain(SLATE, SLATE);
  s.prism(p, z - 1.5, z + 3.9, plain(BEIGE, CREAM, { bright: true }));
  // the loggia's back wall stands back behind the arches
  const inner = p.map(([x, y]): P => [24747 + (x - 24747) * 0.93, 11112 + (y - 11112) * 0.9]);
  s.prism(inner, z + 3.9, z + 7.4, plain(0x7fa9ad, CREAM, { bright: true }));
  s.prism(p, z + 7.4, z + 8.1, plain(TURQ, CREAM, { bright: true }));
  s.prism(p, z + 8.1, z + 8.55, plain(CREAM, SLATE, { bright: true }));
  walk([...p, p[0]], 1, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.04, 0.5, z + 8.5, z + 8.75, shingle));
  const front = (a: P, u: P, l: number) => {
    const out = (q: P, d: number): P => [q[0] + u[1] * d, q[1] - u[0] * d];
    bays(a, u, l, 4, (q, w, k) => {
      pane(s, q, u, 1.5, z + 1, z + 2.9, WHITE, hash(k, Math.round(a[0])) < 0.8);
      const at = (e: number): P => out([q[0] + u[0] * e, q[1] + u[1] * e], 0.1);
      s.turn(...at(-w / 2), [[z + 3.9, 0.3], [z + 6, 0.2], [z + 6.2, 0.34]], WHITE);
      // the arch: a white ring under turquoise, a red round stone between one arch and the next
      for (let i = -5; i <= 5; i++) { const t = i / 5.6, h = z + 5.7 + Math.sqrt(1 - t * t) * 1.15; s.box(...at((t * w) / 2), u, w / 11 + 0.1, 0.3, h, h + 0.35, plain(WHITE, WHITE, { airy: true, bright: true })); s.box(...at((t * w) / 2), u, w / 11 + 0.1, 0.2, h + 0.35, z + 7.45, plain(TURQ, TURQ, { airy: true, bright: true })); }
      s.box(...out([q[0] - (u[0] * w) / 2, q[1] - (u[1] * w) / 2], 0.35), u, 0.55, 0.1, z + 6.75, z + 7.25, plain(0xb4503c, 0xb4503c, { airy: true }));
      for (let e = -w / 2 + 0.45; e < w / 2 - 0.2; e += 0.55) s.box(...at(e), u, 0.2, 0.18, z + 3.9, z + 4.8, plain(WHITE, WHITE, { airy: true }));
      s.box(...at(0), u, w, 0.25, z + 4.8, z + 5.02, plain(WHITE, WHITE, { airy: true }));
      s.box(...out(q, -0.6), u, 1.2, 0.08, z + 4, z + 6, plain(0x34464a, 0x34464a, { airy: true, neon: 0xffc978 }));
    });
    s.box(...out([a[0] + (u[0] * l) / 2, a[1] + (u[1] * l) / 2], 0.14), u, l, 0.12, z + 3.55, z + 3.95, plain(CREAM, CREAM, { airy: true }));
  };
  fronts(p, front);
  // the beige court of the roof with its domes on drums
  s.prism(ccw(HAMAM_COURT), z + 8.5, z + 8.9, plain(0xbfb09c, 0xc9bba8));
  for (const [x, y, r, b] of [[24748, 11112.5, 5.6, 8.9], [24730.5, 11110, 3.9, 8.9], [24765.3, 11116, 3.9, 8.9]]) { s.turn(x, y, [[z + b, r * 1.12], [z + b + 0.5, r * 1.1]], 0x6d6a66); s.dome(x, y, z + b + 0.3, r * 0.92, DOME, Tex.TILES); }
  for (const [x, y] of [[24744.4, 11100.7], [24749.9, 11101.5], [24755.3, 11102.3], [24745.2, 11095.3], [24750.7, 11096.1], [24756.1, 11096.9]]) { s.box(x, y, [0.99, 0.15], 5.3, 5.3, z + 8.5, z + 8.7, plain(0xd3cabb, 0xdad2c3)); s.turn(x, y, [[z + 8.7, 2.4], [z + 9.1, 2.35], [z + 10, 1.85], [z + 10.6, 0.9], [z + 10.75, 0.1]], DOME, Tex.TILES); }
  s.box(24736.6, 11107, [0.99, 0.15], 4, 3.6, z + 8.9, z + 10, shingle);
  // the four skylights over the pool in the north wing
  for (const [x, y, w] of [[24729, 11126.6, 3.6], [24739.4, 11128.2, 6], [24751.4, 11130, 6], [24761.7, 11131.6, 3.6]]) {
    s.box(x, y, [0.99, 0.15], w + 1, 9, z + 8.55, z + 9.2, plain(WHITE, WHITE));
    s.box(x, y, [0.99, 0.15], w - 0.2, 7.8, z + 9.2, z + 9.26, plain(0x263644, 0x2b3c4c, { neon: 0x3f6f80 }));
  }
  // the entrance: a white frame round grey marble with the house's name, the door, broad steps
  const u = unit([24739, 11088], [24763, 11091.5]), out = (e: number, d: number): P => [24750.5 + u[0] * e + u[1] * d, 11089.7 + u[1] * e - u[0] * d];
  s.box(...out(0, 0.9), u, 8.4, 1.4, z - 0.6, z + 6.1, plain(WHITE, CREAM));
  s.box(...out(0, 1.65), u, 6.4, 0.12, z + 0.6, z + 5.4, plain(0x8a857e, 0x8a857e, { airy: true }));
  s.box(...out(0, 1.76), u, 3, 0.1, z + 0.6, z + 3.4, plain(0x7a4a34, 0x7a4a34, { airy: true }));
  s.box(...out(0, 1.86), u, 2.4, 0.06, z + 0.6, z + 3.1, plain(0x1f2a30, 0x1f2a30, { airy: true, neon: 0xffc978 }));
  s.board(...out(0, 1.9), z + 3.8, "KATRE", 1, 0xf0d9a0, 0x6d6862);
  for (let k = 0; k < 4; k++) s.box(...out(0, 2.2 + k * 0.6), u, 12 - k * 0.8, 0.62, z - 0.6, z + 0.6 - k * 0.15, plain(0xd9cdb4, 0xe6dcc6));
  s.box(...out(0, 3.6), u, 1.6, 1.4, z + 0.6, z + 0.64, plain(0xb4302a, 0xb4302a, { airy: true }));
  for (const [e, c] of [[-3.3, 0x3f9a4f], [-2.3, 0x2f6fae], [2.3, 0xd9dcdb], [3.3, 0xf0c33c]]) s.box(...out(e, 2), u, 0.7, 0.6, z + 0.6, z + 1.6, plain(c));
  s.fountain(out(6, 5.6), 1);
  s.turn(...out(6, 5.6), [[z, 1.6], [z + 0.5, 1.6]], 0xe4dccb);
  // the two little domed pavilions of the garden
  for (const q of [[24726.4, 11089], [24773.5, 11097]] as P[]) { const g = s.heightAt(...q); s.turn(...q, [[g - 0.5, 2.3], [g + 2.8, 2.3]], CREAM, Tex.FLUTES); s.turn(...q, [[g + 2.8, 2.7], [g + 3.2, 2.6]], WHITE); s.dome(...q, g + 3, 2.2, DOME, Tex.TILES); pane(s, [q[0], q[1] - 2.35], [1, 0], 1, g + 0.2, g + 2.1, WHITE); }
  // the garden: oleander along the walk, palms, the green fence with white balusters by the gate, the guard's white cabin
  for (const e of [-2.4, 2.4]) s.hedge([[24749 + e, 11084], [24749 + e, 11074]], 0.8, 1.1, 911);
  for (const q of [[24742, 11079], [24756, 11081], [24760, 11086], [24737, 11083], [24765, 11079]] as P[]) s.palm(q, 6.5);
  for (const l of [[[24712, 11068], [24746.6, 11073.4]], [[24751.4, 11074.2], [24778, 11079]]] as P[][]) walk(l, 1.6, 0, (x, y, dx, dy) => { const g = s.heightAt(x, y); post(s, [x, y], 1.8, 0x2f6a46, 0.08); for (const h of [0.7, 1.7]) s.rod([x, y], g + h, [x + dx * 1.6, y + dy * 1.6], s.heightAt(x + dx * 1.6, y + dy * 1.6) + h, 0.05, 0x2f6a46); });
  const K: P = [24743.5, 11074.5], g = s.heightAt(...K);
  s.box(...K, [1, 0.16], 3, 2.4, g - 0.4, g + 2.5, plain(WHITE)); pane(s, [K[0], K[1] - 1.2], [0.99, 0.16], 1.8, g + 1, g + 2, 0x8a8f92); s.box(...K, [1, 0.16], 3.4, 2.8, g + 2.5, g + 2.7, plain(0x7a4a44, 0x8a5a50));
}

/** The terraced building east of the hammam: a flat beige roof, lower wings whose terraces carry white awnings, a white tensile roof to the north. */
function terraces(s: Stage) {
  const z = flat(s, TERR_CORE, 7, 0xe4d8c2, 0xc7b39c, 0xd9cfbc);
  fronts(TERR_CORE, (a, u, l) => bays(a, u, l, 3.6, (q) => { for (const h of [0.9, 4.2]) pane(s, q, u, 1.8, z + h, z + h + 1.9, WHITE); }));
  s.rod(down(7, [[24798, 11146]])[0], z + 7.05, down(7, [[24806, 11116]])[0], z + 7.05, 0.16, 0xbfae98);
  for (const [w, k] of [[TERR_W, 1], [TERR_E, 2], [TERR_S, 3]] as [P[], number][]) {
    const g = flat(s, w, 4, 0xeae0cc, 0x8f847a, 0x8a6a5c);
    fronts(w, (a, u, l) => bays(a, u, l, 3.2, (q) => pane(s, q, u, 1.8, g + 0.5, g + 2.7, WHITE)));
    // the white awnings in a row, one over each terrace
    const [a, b, , d] = w, along: P = k === 3 ? unit(a, b) : unit(a, d), len = Math.hypot((k === 3 ? b : d)[0] - a[0], (k === 3 ? b : d)[1] - a[1]), across: P = k === 3 ? unit(a, d) : unit(a, b), deep = Math.hypot((k === 3 ? d : b)[0] - a[0], (k === 3 ? d : b)[1] - a[1]);
    for (let t = 2; t < len - 1; t += 3.4) { const q: P = [a[0] + along[0] * t + (across[0] * deep) / 2, a[1] + along[1] * t + (across[1] * deep) / 2];
      s.prism(rect(q, along, 2.7, deep * 0.72), g + 4.9, g + 5.2, { roof: Roof.TENT, slope: 0.3, wc: 0xe8e2d4, rc: WHITE, airy: true });
      for (const e of [-1.25, 1.25]) s.rod([q[0] + along[0] * e, q[1] + along[1] * e], g + 4, [q[0] + along[0] * e, q[1] + along[1] * e], g + 4.9, 0.08, 0xd9d3c6);
      s.box(...q, along, 0.9, 1.4, g + 4, g + 4.45, plain(0x7a4a3c, 0x8a5548)); }
  }
  // the low rooms behind to the south
  for (const [q, l, w, c] of [[[24800, 11097.5], 11, 5, 0x8a7a70], [[24812, 11099], 9, 6, 0xa89a8a], [[24818, 11096], 4, 7, 0xd9cfbc]] as [P, number, number, number][]) { const g = s.heightAt(...q); s.box(...q, [0.97, 0.24], l, w, g - 0.8, g + 3.2, plain(0xe4dac6, c)); pane(s, [q[0] + 0.24 * w * 0.5, q[1] - 0.97 * w * 0.5], [0.97, 0.24], l * 0.5, g + 0.9, g + 2.4, WHITE); }
  // the north terrace under the great white fan of cloth, on posts
  const roof = down(7, [[24790, 11153.5], [24812.5, 11158], [24800.8, 11171], [24791, 11168.5]]), g = level(s, roof), deck = down(2, [[24787, 11148], [24813, 11151], [24811, 11162], [24790, 11166]]);
  s.prism(ccw(deck), g - 1, g + 1.2, plain(0x8a847c, 0x6f6a66));
  for (let k = 0; k < 9; k++) cafeTable(s, [24791 + (k % 5) * 4.4 + (k > 4 ? 2 : 0), k > 4 ? 11153 : 11149.5], [0.98, 0.18], 4200 + k, g + 1.2);
  const [a, b, c, d] = roof;
  for (let k = 0; k < 7; k++) { const t0 = k / 7, t1 = (k + 1) / 7, mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    s.prism(ccw([mix(a, b, t0), mix(a, b, t1), mix(d, c, t1), mix(d, c, t0)]), g + 7, g + 7.25 + (k % 2) * 0.18, { roof: Roof.PLAIN, wc: 0xd9d3c6, rc: k % 2 ? 0xede9df : 0xe0d9cc }); }
  for (const q of [a, b, c, d]) post(s, q, 7.1, 0xc9c4ba, 0.18);
  s.box(24783.5, 11138.5, [0.97, 0.24], 6, 4.6, level(s, TERR_PLOT) - 2, z + 5, plain(0xece6d8, 0xf1ece0));
}

/** The white metal shed, the yard with its boat, vans and crates, the beige tent and the white annex by the eastern wall. */
function yards(s: Stage) {
  const z = level(s, SHED);
  s.prism(ccw(SHED), z - 1, z + 4.6, plain(0xd9dcdb, 0xf4f4f0));
  { const [a, b, c, d] = SHED, mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = mid(a, d), f = mid(b, c); for (const [l, r] of [[[a, e], [b, f]], [[e, d], [f, c]]]) s.prism(ccw([l[0], r[0], r[1], l[1]]), z + 4.6, z + 5.2, { roof: Roof.METAL, wc: 0xf4f4f0, rc: 0xf7f7f3 }); }
  pane(s, [24791.8, 10997.9], unit(SHED[1], SHED[2]), 3.4, z + 0.1, z + 3.4, 0x8d979c, false);
  const g = s.heightAt(24797, 10986);
  // the boat on its cradle, then the white vans and caravans
  s.box(24798, 10986.4, [0.97, 0.22], 6.4, 2.2, g + 0.5, g + 1.4, plain(0xe0c878, 0xf0dca0)); s.box(24801.6, 10987.2, [0.97, 0.22], 1.4, 1.2, g + 0.6, g + 1.3, plain(0xe0c878, 0xf0dca0)); s.box(24797, 10986.2, [0.97, 0.22], 2.4, 1.6, g + 1.4, g + 2, plain(WHITE));
  for (const [x, y, c] of [[24793.5, 10980, 0x8d8478], [24791.5, 10978, 0xb9b2a4], [24796, 10982, 0x7a6a5c]]) s.box(x, y, [0.9, 0.4], 2, 1.5, s.heightAt(x, y) - 0.2, s.heightAt(x, y) + 1.1, plain(c, c));
  s.coach(24800.5, 10971.5, [0.98, 0.18], 6.4, WHITE); s.coach(24801, 10975, [0.98, 0.18], 5.4, 0xe4e6e2);
  s.lorry(24347, 11038, unit([24330, 11058], [24360, 11024]), 5, WHITE);
  // the tent of beige cloth and the thatched round seat beside it
  const t = level(s, TENT_E);
  s.prism(TENT_E, t + 3, t + 3.3, { roof: Roof.TENT, slope: 0.22, wc: 0xd9c6a8, rc: 0xead9bc });
  for (const q of TENT_E) post(s, q, 3.1, 0xd9d3c6);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cafeTable(s, [24832 + i * 4, 11040 + j * 5.5], [1, 0.03], 5100 + i * 3 + j);
  const h = s.heightAt(24838.5, 11018);
  s.turn(24838.5, 11018, [[h + 2.6, 4], [h + 2.9, 3.9], [h + 4.6, 0.2]], 0x8a7460, Tex.TILES);
  for (let k = 0; k < 6; k++) post(s, [24838.5 + Math.cos(k) * 3.4, 11018 + Math.sin(k) * 3.4], 2.7, WOOD);
  flat(s, ANNEX_E, 4.6, 0xe9e5da, 0xf1ede2);
  // the white shed north of the hammam, the clutter in the yard west of it
  const n = level(s, SHED_N);
  s.prism(ccw(SHED_N), n - 1, n + 4.4, plain(0xd9dcdb, 0xf4f4f0));
  { const [a, b, c, d] = SHED_N, mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = mid(a, d), f = mid(b, c); for (const [l, r] of [[[a, b], [e, f]], [[e, f], [d, c]]]) s.prism(ccw([l[0], l[1], r[1], r[0]]), n + 4.4, n + 5.2, { roof: Roof.METAL, wc: 0xf4f4f0, rc: 0xf7f7f3 }); }
  pane(s, [24745, 11162.5], unit(SHED_N[0], SHED_N[1]), 4, n + 0.1, n + 3.2, 0x8d979c, false);
  for (let k = 0; k < 34; k++) { const x = 24695 + hash(k, 41) * 30, y = 11158 + hash(k, 42) * 22, u: P = [Math.cos(k), Math.sin(k)], q = s.heightAt(x, y); s.box(x, y, u, 0.8 + hash(k, 43) * 2.4, 0.6 + hash(k, 44), q - 0.2, q + 0.4 + hash(k, 45), plain(pick([0xd9dcdb, 0x8d8478, 0xb4503c, 0x6f8298, 0xc9b89c, 0xf4f4f0], hash(k, 46)))); }
  // the low white rooms between the shed and the hammam
  { const p: P[] = [[24748.5, 11154], [24756, 11155], [24758, 11145], [24762, 11146], [24759, 11159], [24748.5, 11157.5]]; flat(s, p, 3, 0xe9e5da, 0xf1ede2); }
  // boats and caravans drawn up by the track south-east of the hammam
  for (let k = 0; k < 6; k++) { const x = 24773.5 + k * 0.5, y = 11057 + k * 3.4, q = s.heightAt(x, y), u: P = [0.96, -0.27]; s.box(x, y, u, 4.8, 1.9, q + 0.3, q + 1.3, plain(0xd9dcdb, 0xf4f4f0)); s.box(x + u[0] * 2.7, y + u[1] * 2.7, u, 1, 1.1, q + 0.4, q + 1.2, plain(0xd9dcdb, 0xf4f4f0)); s.box(x - u[0] * 0.6, y - u[1] * 0.6, u, 2, 1.3, q + 1.3, q + 1.7, plain(0xc3cacd, k % 2 ? 0x8d979c : 0xe9ebea)); }
  // what stands at the far east end of the sand: white hulls, two small sheds, a dark-roofed hut, the fence behind them
  for (const [x, y, l, w, h, c] of [[24833, 10955, 4.6, 1.8, 1.2, WHITE], [24836, 10950.6, 4.6, 1.8, 1.2, WHITE], [24829.4, 10948, 2.6, 2.4, 2.2, WHITE], [24831, 10944.4, 2.4, 2, 2, 0x7a4a44], [24838.6, 10940, 6.5, 3.4, 2.8, 0x4d515a], [24840.6, 10932.6, 4, 3, 3.2, WHITE]] as [number, number, number, number, number, number][]) { const q = s.heightAt(x, y); s.box(x, y, [0.75, -0.66], l, w, q - 0.1, q + h, plain(c === 0x4d515a ? 0xe9e5da : c, c)); }
  walk([[24806, 10955], [24838, 10967]], 2, 0.5, (x, y, dx, dy) => { post(s, [x, y], 1.5, 0x8a7a66, 0.07); s.rod([x, y], s.heightAt(x, y) + 1.3, [x + dx * 2, y + dy * 2], s.heightAt(x + dx * 2, y + dy * 2) + 1.3, 0.05, 0x8a7a66); });
  // scrub on the waste ground between the gardens
  for (let k = 0; k < 90; k++) { const x = 24805 + hash(k, 51) * 30, y = 10968 + hash(k, 52) * 66; s.bush(x, y, 0.5 + hash(k, 53) * 0.9, 5200 + k); }
}

/** A wooden play tower: two decks under little pale roofs joined by a bridge, a red, a green and a blue slide, swings. */
function playground(s: Stage) {
  const u: P = [0.9, 0.436], at = (a: number, b: number): P => [24528 + u[0] * a - u[1] * b, 10969 + u[1] * a + u[0] * b], z = s.heightAt(24528, 10969), pale = 0xc4bfae;
  for (const [a, b] of [[-4, 0], [2, 0], [-2, 3.4]]) {
    s.box(...at(a, b), u, 2.2, 2.2, z + 1.4, z + 1.6, plain(0xb9ae98, pale));
    for (const e of [-1, 1]) for (const f of [-1, 1]) post(s, at(a + e, b + f), 3.3, 0x9a9684, 0.09);
    s.box(...at(a, b), u, 2.6, 2.6, z + 3.3, z + 3.45, { roof: Roof.HIP, slope: 0.55, wc: pale, rc: 0xd3cdbc });
  }
  s.box(...at(-1, 0), u, 4, 1.2, z + 1.42, z + 1.55, plain(0x9a9684, pale)); for (const b of [-0.6, 0.6]) s.box(...at(-1, b), u, 4, 0.1, z + 1.55, z + 2.4, plain(0xb9ae98, pale, { airy: true }));
  for (const [a, b, da, db, c] of [[-4, -1.2, 0, -1, 0xc8302a], [3.1, 0, 1, 0, 0x3f9a4f], [-5.1, 0, -1, 0, 0x5a4aa8], [-2, 4.5, 0, 1, 0xf0b92c]]) for (let k = 0; k < 6; k++) s.box(...at(a + da * k * 0.55, b + db * k * 0.55), [u[0] * da - u[1] * db, u[1] * da + u[0] * db], 0.62, 0.9, z + 1.35 - k * 0.25, z + 1.55 - k * 0.25, plain(c));
  for (const e of [5, 8]) { s.rod(at(e, -1.2), z, at(e, 0), z + 2.7, 0.11, 0xcfc8b6); s.rod(at(e, 1.2), z, at(e, 0), z + 2.7, 0.11, 0xcfc8b6); }
  s.rod(at(5, 0), z + 2.7, at(8, 0), z + 2.7, 0.11, 0xcfc8b6);
  for (const e of [6, 7]) { s.rod(at(e, 0), z + 2.7, at(e, 0), z + 0.6, 0.03, STEEL); s.box(...at(e, 0), u, 0.5, 0.3, z + 0.5, z + 0.65, plain(0xe0662c)); }
  s.person(...at(-6.5, -1.5), 7101); s.person(...at(6.5, 1.8), 7102); s.person(...at(1, -2.4), 7103);
}

/** The pines' furniture: market stalls, the row of little huts, two white garden pavilions, the camp's posts, picnic tables, the sand heaps. */
function woodland(s: Stage) {
  for (const [x, y] of [[24624.8, 11083], [24632.2, 11090.5], [24637, 11098], [24573, 11069], [24558.5, 11079]] as P[]) {
    const z = s.heightAt(x, y), u: P = [0.96, -0.28];
    s.box(x, y, u, 6, 3, z - 0.3, z + 2.4, plain(0xa8825e, 0xc9b89c));
    s.box(x, y, u, 6.8, 4, z + 2.5, z + 2.65, { roof: Roof.HIP, slope: 0.34, wc: 0xc9b89c, rc: 0xd9ccb0 });
    pane(s, [x - 0.42, y - 1.45], u, 4, z + 1, z + 2.1, 0x6d5138);
  }
  // the row of little square huts, and the two white pavilions
  for (const [x, y] of [[24673.6, 11133], [24675.4, 11128.6], [24678.2, 11129.8], [24680.8, 11131.2], [24683.4, 11132.8]] as P[]) { const z = s.heightAt(x, y), u: P = [0.9, 0.43]; s.box(x, y, u, 2.5, 2.5, z - 0.3, z + 2.3, plain(0x8a6a4e, 0xd9cfbc)); s.box(x, y, u, 2.7, 2.7, z + 2.3, z + 2.5, plain(0xd3c6ac, 0xdccfb6)); pane(s, [x + 0.43 * 1.25, y - 0.9 * 1.25], u, 0.8, z + 0.1, z + 1.9, 0x5a4232, false); }
  for (const q of [[24657.6, 11098.4], [24664.2, 11102.6]] as P[]) { const z = s.heightAt(...q), u: P = [0.85, 0.53]; for (const e of [-1.7, 1.7]) for (const f of [-1.7, 1.7]) post(s, [q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], 2.7, WHITE, 0.14); for (const e of [-1.7, 1.7]) { s.box(q[0] - u[1] * e, q[1] + u[0] * e, u, 4, 0.7, z + 2.7, z + 3, plain(WHITE)); s.box(q[0] + u[0] * e, q[1] + u[1] * e, [-u[1], u[0]], 3, 0.7, z + 2.7, z + 3, plain(WHITE)); } s.box(...q, u, 1.6, 0.9, z, z + 0.8, plain(WOOD, 0xa8825e)); }
  // caravans on the pitches along the track, their stone posts for power and water
  for (const [x, y, c] of [[24631, 11163.5, WHITE], [24642.5, 11160.5, 0xe4e2dc], [24668.5, 11165, WHITE]] as [number, number, number][]) { const z = s.heightAt(x, y), u: P = [0.5, -0.87]; s.box(x, y, u, 4.6, 2.2, z + 0.5, z + 2.5, plain(c, c)); s.box(x + u[0] * 0.4 - 0.98, y + u[1] * 0.4 - 0.56, u, 2.2, 0.06, z + 1.4, z + 2.1, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a })); for (const e of [-1, 1]) s.turn(x + u[1] * e, y - u[0] * e, [[z, 0.35], [z + 0.6, 0.35]], 0x23282e); }
  for (let k = 0; k < 8; k++) { const q: P = [24606 + k * 9.6, 11154.6 - Math.max(0, k - 4) * 0.4], z = s.heightAt(...q); s.box(...q, [1, 0], 0.7, 0.7, z - 0.3, z + 1.2, { wall: Wall.TRAVERTINE, roof: Roof.FLAT, wc: 0xb9ae9c, rc: 0xd9d2c4 }); }
  for (const [x, y] of [[24650, 11175], [24608, 11139], [24622, 11131], [24655, 11120], [24668, 11114], [24563, 11100], [24600, 11145], [24690, 11024], [24662, 11013], [24637, 10975], [24668, 10976], [24696, 10996], [24612, 10975], [24548, 10962], [24503, 10972], [24497, 10955], [24640, 11080]] as P[]) {
    const z = s.heightAt(x, y), u: P = [Math.cos(x), Math.sin(x)];
    s.box(x, y, u, 1.8, 0.9, z + 0.68, z + 0.8, plain(0xa8825e, 0xc09a70)); s.rod([x, y], z, [x, y], z + 0.7, 0.12, WOOD);
    for (const e of [-0.85, 0.85]) s.box(x - u[1] * e, y + u[0] * e, u, 1.8, 0.35, z + 0.36, z + 0.46, plain(0x8a6242, 0xa8825e));
    if (hash(Math.round(x), 61) < 0.4) s.person(x - u[1], y + u[0], Math.round(x));
  }
  // the camp's tents on their boards
  for (const [x, y, c] of [[24616, 11143, 0x2f8fc0], [24604, 11130, 0x4f9a6a], [24665, 11180, 0xd9782c], [24644, 11137, 0x8a4fa8]] as [number, number, number][]) { const z = s.heightAt(x, y); s.box(x, y, [0.9, 0.4], 3.4, 3, z, z + 0.3, plain(0x9c7a56, 0xc6a075)); s.turn(x, y, [[z + 0.3, 1.3], [z + 1, 1.1], [z + 1.5, 0.15]], c); }
  // the heaps of sand tipped in rows on the dug ground, the pines standing between the two patches
  for (let j = 0; j < 26; j++) for (let i = 0; i < 20; i++) { const x = 24708 + i * 3.5 + (j % 2) * 1.7 + (hash(i, j, 71) - 0.5), y = 10990 + j * 3.8 - i * 0.7; if (!HEAPS.some((p) => inside(p, x, y))) continue; const z = s.heightAt(x, y), r = 1.3 + hash(i, j, 72) * 0.7; s.turn(x, y, [[z - 0.1, r], [z + r * 0.35, r * 0.55], [z + r * 0.6, 0.1]], pick([0xb89e78, 0xad936c, 0xc2aa84], hash(i, j, 73))); }
  for (const [x, y, r] of [[24742, 11024, 3.4], [24749, 11019, 4], [24756, 11026, 3.6], [24747, 11031, 3], [24762, 11019, 3.4], [24754, 11015, 3], [24764, 11029, 2.8], [24740, 11017, 2.6],
    // the big crowns that reach over the café's eastern pergola
    [24568, 11029, 4], [24576, 11024, 3.4]]) s.tree([x, y], r, "pine", Math.round(x * 7 + y));
  // the beach volleyball net
  const net = VOLLEY.map((p, i): P => [(p[0] + VOLLEY[(i + 1) % 4][0]) / 2, (p[1] + VOLLEY[(i + 1) % 4][1]) / 2]);
  for (const q of [net[0], net[2]]) post(s, q, 2.5, 0xf0c33c, 0.1);
  for (const h of [1.6, 2, 2.4]) s.rod(net[0], s.heightAt(...net[0]) + h, net[2], s.heightAt(...net[2]) + h, 0.04, 0xf4f4f0);
}

/** The beach clubs' gardens and the beach: bars, sun roofs, sunshades in the picture's rows, loungers, huts, boards, stacked beds. */
function shore(s: Stage) {
  HUTS.forEach(([p, h, rc, hip], i) => {
    const q = ccw(down(h, p)), z = level(s, q);
    s.prism(q, z - 0.8, z + h - 0.35, plain(i % 3 === 0 ? 0xa8825e : 0xe9e4d8, rc));
    s.prism(q, z + h - 0.35, z + h - 0.1, { roof: hip ? Roof.HIP : Roof.PLAIN, slope: hip ? 0.4 : 0, wc: rc, rc });
    fronts(q, (a, u, l) => bays(a, u, l, 3, (w) => pane(s, w, u, 1.6, z + 0.9, z + h - 0.9, WOOD)));
  });
  for (const [p, h, cloth, frame, gap] of ROOFS) sunRoof(s, down(h, p), h, cloth, frame, gap);
  // the big roof of solar panels behind the second bar
  { const p = down(3, [[24648.5, 10944.4], [24655.7, 10946.6], [24660, 10935.7], [24650, 10930]]), z = flat(s, p, 3, 0xc9bca8, 0x8a8f92); s.solar(p, z + 3, [0.93, 0.36], 1.5); }
  // loungers and tables in the shade of the roofs
  for (const [i, [p, h]] of ROOFS.slice(0, 2).entries()) { const q = down(h, p); for (let k = 0; k < 9; k++) for (let j = 0; j < 2; j++) { const t = (k + 0.5) / 9, w: P = [q[0][0] + (q[1][0] - q[0][0]) * t - 0.36 * (2.4 + j * -0.2) + (j ? -1.2 : 0.6), q[0][1] + (q[1][1] - q[0][1]) * t + (j ? 5.6 : 2.4)]; if (inside(q, ...w)) s.lounger(w, SEAWARD); if (k === 4 && j) s.person(...w, 800 + i); } }
  /** Sunshades at the knots of a lattice read off the picture. */
  const grid = (o: P, du: P, dv: P, nu: number, nv: number, f: (i: number, j: number) => [kind: "thatch" | "round" | "bare", c: number] | null) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = f(i, j); if (k) s.shade([o[0] + du[0] * i + dv[0] * j, o[1] + du[1] * i + dv[1] * j], SEAWARD, k[0], k[1], i * 41 + j * 7 + Math.round(o[0])); } };
  // the two thick blocks on the sand: straw to the west, straw behind and white before to the east
  grid([24658.2, 10897.8], [2.84, 0.97], [1.08, -3.3], 9, 8, (i, j) => (j === 0 && i === 6 ? null : ["thatch", STRAW]));
  grid([24687.2, 10905.8], [2.75, 1.05], [1.05, -3.0], 6, 10, (_i, j) => (j < 3 ? ["thatch", STRAW] : ["round", WHITE]));
  // in the clubs' gardens
  grid([24649, 10925], [2.9, 1.1], [1.2, -3.3], 4, 5, () => ["thatch", STRAW]);
  grid([24664.6, 10927], [3.1, 1.2], [1.2, -3.2], 2, 2, () => ["thatch", STRAW]);
  grid([24673.5, 10939], [3.3, 1.25], [1.5, -3.9], 4, 5, (i, j) => ((i + j) % 2 ? ["thatch", STRAW] : ["round", WHITE]));
  grid([24694.5, 10951], [2.5, 0.95], [1.1, -3], 4, 4, () => ["round", WHITE]);
  grid([24699.6, 10936], [1.3, 0.5], [0.9, -2.6], 9, 2, () => ["bare", WHITE]);
  grid([24583.6, 10889], [2.5, 0.95], [0, -3], 4, 1, () => ["thatch", STRAW]);
  grid([24567, 10884], [1.6, 0.6], [1, -2.8], 4, 1, () => ["bare", WHITE]);
  grid([24709, 10893.5], [2, 0.76], [1.2, -3.2], 6, 3, (i, j) => (hash(i, j, 81) < 0.75 ? ["bare", WHITE] : null));
  // the loose group further east, and the rows of beds at its end
  for (const [x, y] of [[24755, 10929.6], [24759.6, 10931], [24764.4, 10932], [24757, 10925], [24762, 10926], [24764.6, 10920], [24768, 10921.5], [24755.6, 10914], [24758, 10908], [24767.5, 10910], [24766.6, 10903], [24779, 10929], [24786, 10931], [24780.4, 10925.4], [24783.8, 10926.4], [24788, 10923.8], [24782, 10921], [24790, 10919], [24784.6, 10917.6], [24780.6, 10916], [24782, 10912.6], [24773, 10918.4], [24776, 10920], [24771, 10916], [24774, 10908.4], [24779.4, 10907.4], [24775.8, 10905.4], [24770.6, 10901.4], [24791.6, 10919.4]] as P[]) s.shade([x, y], SEAWARD, "thatch", STRAW, Math.round(x * 5 + y));
  for (let k = 0; k < 6; k++) { s.lounger([24770 + k * 1.3, 10897 + k * 0.45], SEAWARD); s.lounger([24783 + k * 1.2, 10911 + k * 0.3], SEAWARD); }
  // beds stacked in three long rows at the season's end, a line of palms beside them
  for (const [a, b] of [[[24795.4, 10945.6], [24801.8, 10926.6]], [[24798, 10946], [24803.4, 10930]], [[24800, 10946.6], [24805.6, 10929.6]]] as [P, P][]) walk([a, b], 2.3, 1, (x, y, dx, dy) => { const z = s.heightAt(x, y); for (let k = 0; k < 3; k++) s.box(x, y, [dx, dy], 2.1, 0.8, z + k * 0.3, z + k * 0.3 + 0.24, plain(0xcfc4ac, k % 2 ? 0xece4d2 : 0xddd2bc)); });
  for (const [i, q] of ([[24806, 10957], [24808.6, 10949], [24810.4, 10942], [24809, 10936], [24812, 10931], [24804.6, 10962]] as P[]).entries()) s.palm(q, 6 + hash(i, 83) * 2, i * 5);
  // the green mat, the white huts of the lifeguards and the water sports
  { const z = s.heightAt(24818, 10937); s.box(24818.5, 10937.2, ALONG, 8, 3.4, z + 0.1, z + 0.2, plain(0x3f8a5a, 0x4f9a6a, { airy: true })); }
  for (const [x, y, l, w, c] of [[24815, 10929, 3.4, 3.4, WHITE], [24833.4, 10928.6, 4, 3.4, WHITE], [24734.8, 10927.6, 4.4, 3.4, 0xe9e4d8], [24563.6, 10865.4, 3.2, 3, WHITE]] as [number, number, number, number, number][]) { const z = s.heightAt(x, y); s.box(x, y, ALONG, l, w, z - 0.2, z + 2.4, plain(c, c)); s.box(x, y, ALONG, l + 0.5, w + 0.5, z + 2.4, z + 2.6, plain(WHITE, WHITE)); pane(s, [x + 0.36 * w * 0.5, y - 0.933 * w * 0.5], ALONG, l * 0.6, z + 1, z + 2, 0x8a8f92); }
  for (const [x, y] of [[24513.6, 10845.4], [24558, 10867.4], [24718.4, 10929.6]] as P[]) { const z = s.heightAt(x, y); s.box(x, y, ALONG, 3.6, 2.8, z - 0.2, z + 2.3, plain(WOOD, 0x6a5048)); s.box(x, y, ALONG, 4.2, 3.4, z + 2.3, z + 2.55, { roof: Roof.HIP, slope: 0.3, wc: 0x6a5048, rc: 0x7a5c50 }); pane(s, [x + 0.5, y - 1.3], ALONG, 2, z + 1, z + 1.9, 0x4a3428); }
  // the fenced yard of white containers far out on the sand
  { const u: P = [0.5, -0.866], mid: P = [24508.6, 10819], z = s.heightAt(...mid), q = rect(mid, u, 18, 13);
    walk([...q, q[0]], 1, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.04, 0.14, s.heightAt(x, y) - 0.3, s.heightAt(x, y) + 2.2, plain(0x2f4648, 0x3a5456)));
    for (const [a, b, l, w, h] of [[2, 0.5, 8, 6, 3], [-5, -1.4, 4.4, 3.6, 2.8], [6, 2.4, 3, 2.4, 1.8], [-1, 3.6, 3.4, 1.8, 2.4]]) s.box(mid[0] + u[0] * a - u[1] * b, mid[1] + u[1] * a + u[0] * b, u, l, w, z, z + h, plain(0xd9dcdb, 0xf7f7f3)); }
  // boards over the sand down to the water, the lifeguard's bench at its end; the eastern walk and its cross way
  walk([[24633.6, 10893], [24641.4, 10872], [24646.6, 10855]], 1.2, 0.6, (x, y, dx, dy) => { const z = s.heightAt(x, y); s.box(x, y, [dx, dy], 1.1, 2, z - 0.2, z + 0.12, plain(0xa88a66, 0xcdb48c)); });
  for (const [a, b] of [[[24770.4, 10943], [24782.6, 10906]], [[24770, 10913], [24790.6, 10923.4]]] as [P, P][]) walk([a, b], 1.2, 0.6, (x, y, dx, dy) => { const z = s.heightAt(x, y); s.box(x, y, [dx, dy], 1.25, 1, z - 0.2, z + 0.1, plain(0x6b5c4c, 0x8a7a66)); });
  /** A lifeguard's chair: a red seat on white legs. */
  const chair = (q: P) => { const z = s.heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) s.rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.4, 0.09, WHITE); s.box(...q, ALONG, 1.6, 1.4, z + 2.4, z + 2.55, plain(WHITE)); s.box(q[0], q[1] + 0.5, ALONG, 1.6, 0.14, z + 2.55, z + 3.5, plain(0xc8372d)); s.turn(q[0], q[1], [[z + 4, 1.1], [z + 4.5, 0.08]], 0xc8372d); s.rod(q, z + 2.5, q, z + 4.2, 0.06, WHITE); s.person(q[0] + 0.2, q[1] - 1.2, Math.round(q[0])); };
  chair([24649.4, 10851]); chair([24569, 10852]); chair([24748, 10906]); chair([24824, 10918]);
  // the windbreaks of heaped sand and the pipe across the western beach
  for (const l of [[[24803.4, 10925.4], [24807.6, 10928], [24818.8, 10930.4]], [[24827.4, 10911], [24826, 10918], [24830, 10921.6], [24845.6, 10926.6]]] as P[][]) walk(l, 0.8, 0.4, (x, y, dx, dy) => { const z = s.heightAt(x, y); s.box(x, y, [dx, dy], 0.85, 0.7, z - 0.2, z + 0.55, plain(0x8f7a60, 0xb49c7c)); });
  { const a: P = [24508, 10786], b: P = [24520.4, 10762]; s.rod(a, s.heightAt(...a) + 0.3, b, s.heightAt(...b) + 0.3, 0.22, 0x4b4a46); }
  // people on the beach and in the gardens
  s.crowd(ccw([[24560, 10820], [24640, 10852], [24650, 10835], [24570, 10800]]), 4, 61); s.crowd(ccw([[24660, 10862], [24770, 10892], [24790, 10880], [24680, 10848]]), 12, 62);
  s.crowd(ccw([[24650, 10875], [24720, 10900], [24725, 10885], [24655, 10862]]), 8, 63); s.crowd(ccw([[24770, 10880], [24840, 10910], [24846, 10896], [24780, 10866]]), 6, 64);
}

/** The park's own things: the paved walks' palms and lamps, hedges, fences, flags, the play tower, the pitch's goals and masts, cars. */
function park(s: Stage) {
  // palms and lamps along the walk to the sea, lamps along the avenue
  walk(SEAWALK, 12, 5, (x, y, dx, dy) => { for (const e of [-3.4, 3.4]) s.palm([x - dy * e, y + dx * e], 6, Math.round(x * 3 + e), 2.2); });
  walk(AVENUE, 19, 6, (x, y, dx, dy) => globeLamp(s, [x - dy * 4.6, y + dx * 4.6]));
  walk(SEAWALK, 24, 14, (x, y, dx, dy) => globeLamp(s, [x - dy * 2.6, y + dx * 2.6]));
  // the lights of the café under its pergolas, of the gardens and yards at night
  for (const q of [[24541, 11000], [24551, 11010], [24574, 11014], [24586, 11024], [24479, 11020], [24500, 11056], [24580, 11108], [24600, 11092], [24732, 11079], [24767, 11083], [24818, 11146], [24630, 10930], [24672, 10946], [24700, 10962], [24758, 10964]] as P[]) s.lamp(q, 3.2);
  walk(LANE, 22, 9, (x, y, dx, dy) => globeLamp(s, [x - dy * 2.4, y + dx * 2.4]));
  walk(PROMENADE, 27, 12, (x, y, dx, dy) => { const q: P = [x - dy * 4.2, y + dx * 4.2], z = s.heightAt(...q); post(s, q, 5.6, 0xd9dcdb, 0.09); s.rod(q, z + 5.6, [q[0] + dy * 1.3, q[1] - dx * 1.3], z + 6.1, 0.07, 0xd9dcdb); s.lamp(q, 5.4, false); });
  // clipped oleander by the avenue and the lawns, the dark line of shrubs along the beach lane
  for (const [a, b, c] of [[[24517, 10948], [24560, 10977], 1], [[24586, 10996], [24611, 11014], 2], [[24473, 10908], [24507, 10932], 3], [[24620, 11010], [24644, 11027], 4], [[24520, 10936], [24562, 10965], 5]] as [P, P, number][]) s.hedge([a, b], 0.8, 1.2, c * 97);
  s.hedge([[24484, 10853], [24505, 10857], [24522, 10860]], 1.6, 2.2, 3101);
  walk([[24514, 10896], [24610, 10933]], 2.2, 1, (x, y, _dx, _dy, at) => s.bush(x, y, 0.55, Math.round(at) + 3201));
  for (const [i, q] of ([[24520, 10871], [24518, 10866], [24524, 10862], [24521, 10877], [24530, 10858], [24446.8, 11046.6], [24453.6, 11049], [24459, 11051.6], [24464.4, 11053.4], [24469.4, 11055], [24474.6, 11059.4], [24532, 10985], [24548, 10984], [24590, 10997], [24538, 10955]] as P[]).entries()) s.palm(q, 5.6 + hash(i, 91) * 2.4, i * 7);
  playground(s);
  // the small pale court with its two curved benches
  for (const [x, y] of [[24539.6, 10915.2], [24546.6, 10917.6]]) { const z = s.heightAt(x, y); s.box(x, y, [0.93, 0.36], 4.6, 0.8, z, z + 0.55, plain(0x8a7460, 0xa89078)); }
  for (const q of [[24533, 10903], [24627, 10900], [24636, 10897], [24560, 11024], [24566, 11030], [24455, 10914], [24470, 10917]] as P[]) banner(s, q, q[0] % 3 ? WHITE : 0xc8372d);
  // the patio with a white awning behind the café, and the dark roof by the lane to the club
  { const q: P = [24509.5, 11017], z = s.heightAt(...q); s.prism(rect(q, [0.88, 0.47], 6, 4), z + 2.5, z + 2.8, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: WHITE }); for (const p of rect(q, [0.88, 0.47], 5.8, 3.8)) post(s, p, 2.6, WHITE); cafeTable(s, q, [0.88, 0.47], 4411); cafeTable(s, [24503, 11021], [0.88, 0.47], 4412); }
  sunRoof(s, down(3, [[24486.4, 11030], [24490, 11029.4], [24497.4, 11046], [24494, 11047.4]]), 3, 0x665248, 0x4b3a34, 0.8);
  // the pitch: the training goals left standing on it, fences, four masts
  for (const [x, y] of [[24436.4, 11078.6], [24475.4, 11104], [24478.6, 11086]] as P[]) { const z = s.heightAt(x, y), u: P = [-0.286, 0.958]; for (const e of [-3, 3]) for (const f of [0, 1.6]) post(s, [x + u[0] * e + f, y + u[1] * e], 1.9, WHITE, 0.1); for (const f of [0, 1.6]) s.rod([x - u[0] * 3 + f, y - u[1] * 3], z + 1.9, [x + u[0] * 3 + f, y + u[1] * 3], z + 1.9, 0.1, WHITE); }
  // the ball net round the pitch, and the stand's white walls between it and the car park, the gate at its end
  { const n: P = [-PITCH_U[1], PITCH_U[0]], at = (a: number, b: number): P => [PITCH_C[0] + PITCH_U[0] * a + n[0] * b, PITCH_C[1] + PITCH_U[1] * a + n[1] * b], q = [at(-43.5, -29.5), at(43.5, -29.5), at(43.5, 29.5), at(-43.5, 29.5)];
    walk([...q, q[0]], 5, 0, (x, y, dx, dy) => { post(s, [x, y], 4, 0x3f6a52, 0.07); for (const h of [1.3, 4]) s.rod([x, y], s.heightAt(x, y) + h, [x + dx * 5, y + dy * 5], s.heightAt(x + dx * 5, y + dy * 5) + h, 0.04, 0x3f6a52); }); }
  for (const l of [[[24410.5, 11022], [24421, 11031.5], [24438, 11047], [24447, 11050]], [[24429, 11026], [24447.5, 11042.5]]] as P[][]) walk(l, 1, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.04, 0.5, s.heightAt(x, y) - 0.5, s.heightAt(x, y) + 1.5, plain(0xe9e5da, WHITE)));
  for (const q of [[24420.6, 11030.8], [24427.6, 11023.4]] as P[]) post(s, q, 3.2, WHITE, 0.18);
  s.rod([24420.6, 11030.8], s.heightAt(24420.6, 11030.8) + 3.2, [24427.6, 11023.4], s.heightAt(24427.6, 11023.4) + 3.2, 0.16, WHITE);
  // the thick row of trees between the road's fence and the car park
  walk([[24397, 10990], [24424, 10950], [24444, 10922]], 5.2, 2, (x, y, _dx, _dy, at) => s.tree([x, y], 2.6 + hash(Math.round(at), 93), "pine", Math.round(at) + 6400));
  for (const q of [[24391, 11046], [24431, 11050], [24478, 11061.5], [24470, 11118], [24424, 11108.6], [24385, 11099]] as P[]) mast(s, q, 13);
  // the car park: its few cars, the light poles, the red cabinet by the road
  for (const [x, y, c] of [[24458.4, 11024.4, WHITE], [24461.4, 11017.6, 0x2c3138], [24434.6, 10995, 0xb9bcbe], [24494, 10948, WHITE]] as [number, number, number][]) s.car(x, y, [0.5, -0.866], Math.round(x), c);
  for (const q of [[24412, 10977], [24447, 10975], [24441, 11024], [24479, 10937]] as P[]) mast(s, q, 11);
  { const z = s.heightAt(24432, 10942); s.box(24432.4, 10942.6, [0.55, -0.83], 1.6, 0.7, z, z + 1.7, plain(0xb4443a, 0xc8564a)); }
  // the green mesh on its low concrete kerb along the road, round the car park and on to the beach
  for (const l of [[[24388, 10998], [24420, 10951], [24445, 10914]], [[24457, 10888], [24470, 10866], [24488, 10839]], [[24392, 11006], [24441, 11046]], [[24386, 11008], [24352, 11050], [24326, 11078]]] as P[][]) {
    walk(l, 1, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.04, 0.4, s.heightAt(x, y) - 0.6, s.heightAt(x, y) + 0.45, plain(0xcfc6b4)));
    walk(l, 2.5, 0, (x, y, dx, dy) => { const z = s.heightAt(x, y); post(s, [x, y], 2.1, 0x2f6a46, 0.08); for (const h of [1.1, 2]) s.rod([x, y], z + h, [x + dx * 2.5, y + dy * 2.5], s.heightAt(x + dx * 2.5, y + dy * 2.5) + h, 0.045, 0x2f6a46); });
  }
  for (const [i, h] of HEDGES.entries()) s.hedge(h, i > 7 ? 1.7 : 1, i > 7 ? 3 : 1.6, 1301 + i * 53);
  // a white minibus and a car on the road
  s.coach(24398, 10971, [-0.577, 0.817], 6.4, WHITE); s.car(24468, 10867, [0.5, -0.866], 17, 0x3a4350);
  // walkers on the avenue and the walk, loungers on the café's lawn
  walk(SEAWALK, 13, 3, (x, y, dx, dy, at) => s.person(x - dy, y + dx, Math.round(at) + 301));
  walk(AVENUE, 31, 10, (x, y, dx, dy, at) => s.person(x + dy * 1.5, y - dx * 1.5, Math.round(at) + 401));
}

export const halkplaji: Resort = {
  name: "halkplaji",
  zone: ZONES.halkplaji,
  decks: [{ p: PITCH_DECK }, { p: POOL_DECK }, { p: HAMAM_PLOT }, { p: TERR_PLOT, out: 4 }, { p: arc(AMPHI, 19, 0, 360, 20), out: 4 }, { p: rect(BASKET_C, BASKET_U, 31, 19.4) }],
  courts: [{ kind: "football", at: PITCH_C, u: PITCH_U, l: 86, w: 57 }],
  pools: [{ p: CLUB_POOL, c: C.POND, rim: 0.6 }],
  ground(g) {
    // the park's mown grass, drier towards the east; pine needles under the woods
    g.paint(ZONES.halkplaji, C.LAWN);
    for (const p of [
      [[24290, 11080], [24372, 10988], [24392, 11002], [24440, 11046], [24388, 11046], [24386, 11104], [24330, 11092]],
      [[24510, 11118], [24540, 11100], [24560, 11096], [24580, 11104], [24600, 11110], [24640, 11092], [24700, 11072], [24714, 11090], [24716, 11146], [24776, 11150], [24780, 11190], [24740, 11200], [24640, 11200], [24500, 11140]],
    ] as P[][]) g.paint(p, C.GROVE);
    for (const p of [
      [[24640, 10986], [24668, 10972], [24700, 10988], [24690, 11000], [24654, 11004]], [[24690, 10956], [24712, 10930], [24722, 10934], [24706, 10966]],
      [[24798, 10960], [24842, 10978], [24842, 11036], [24822, 11040], [24800, 11010]], [[24792, 11028], [24826, 11040], [24820, 11098], [24794, 11094]],
    ] as P[][]) g.paint(p, C.GARDEN);
    g.paint(DUG, C.LOOSE);
    g.paint(VOLLEY, C.SAND);
    g.paint([[24804, 10968], [24836, 10979], [24841, 11000], [24838, 11034], [24814, 11036], [24803, 10996]], C.MAQUIS);
    for (const p of [[[24778, 10955], [24806, 10964], [24801, 11000], [24784, 10998]], [[24784, 11044], [24800, 11046], [24800, 11082], [24786, 11084]]] as P[][]) g.paint(p, C.SOIL);
    g.paint(TERR_PLOT, C.PLAZA);
    g.paint([[24830, 11100], [24842, 11102], [24842, 11150], [24826, 11166], [24817, 11170], [24824, 11150], [24833, 11130]], C.LAWN);
    g.paint([[24419, 11030], [24437.5, 11047], [24446, 11046], [24448, 11042], [24429.5, 11026]], C.DECK);
    // the road with its gravel verges and dashed middle line, the paved apron where the avenue leaves it, with its island
    g.way(ROAD, 11.5, C.LOOSE);
    g.way(ROAD, 7, C.ASPHALT);
    for (let i = 0; i + 1 < ROAD.length; i++) { const u = unit(ROAD[i], ROAD[i + 1]); walk([ROAD[i], ROAD[i + 1]], 6, 1, (x, y) => g.paint(rect([x, y], u, 3, 0.25), C.LINE, (o) => o === C.ASPHALT)); }
    g.paint([[24446, 10892], [24460, 10887], [24474, 10897], [24477, 10908], [24466, 10915], [24456, 10921], [24447, 10917]], C.CONCRETE);
    g.paint([[24448, 10909], [24452, 10917], [24458, 10916], [24461, 10911], [24456, 10906]], C.LAWN);
    // the beach, and the pale strip that runs along its top
    g.paint(BEACH, C.SAND);
    g.way(PROMENADE, 7.4, C.LOOSE);
    g.way(PROMENADE.map(([x, y]): P => [x + 1.4, y - 3.6]), 0.5, C.PLAZA);
    for (const [l, w] of TRACKS) g.way(l, w, C.LOOSE);
    g.way([[24420, 11025], [24427, 11033]], 3, C.CONCRETE);
    // the car park of pale paving with its three long white lines, the paved avenue and its white kerbs
    g.paint(PARK, C.CONCRETE);
    for (const [a, b] of [[[24446.4, 11018.4], [24488, 10946]], [[24433.8, 11008], [24472.6, 10940.6]], [[24420.8, 10997.4], [24458.4, 10932]]] as [P, P][]) {
      g.way([a, b], 0.6, C.LINE);
      for (const [x, y] of [a, b]) g.way([[x - 3.6, y - 2.1], [x + 3.6, y + 2.1]], 0.6, C.LINE);
    }
    g.way(AVENUE, 8, C.CONCRETE);
    // white kerbs: a line along either edge
    for (const e of [-3.9, 3.9]) g.way(AVENUE.map((p, i): P => { const u = unit(AVENUE[Math.max(0, i - 1)], AVENUE[Math.min(AVENUE.length - 1, i + 1)]); return [p[0] - u[1] * e, p[1] + u[0] * e]; }), 0.35, C.LINE);
    for (const [l, w] of PATHS) g.way(l, w, C.PATH);
    g.way(SEAWALK, 4.6, C.PATH);
    // the crossings on the avenue
    for (const [x, y, u] of [[24512, 10940, [0.83, 0.56]], [24583, 10989, [0.81, 0.58]]] as [number, number, P][]) for (let k = -2; k <= 2; k++) g.way([[x - u[1] * k * 1.4 - u[0] * 1.5, y + u[0] * k * 1.4 - u[1] * 1.5], [x - u[1] * k * 1.4 + u[0] * 1.5, y + u[0] * k * 1.4 + u[1] * 1.5]], 0.6, C.LINE);
    // the pale court at the end of the path down from the car park; patios and aprons by the buildings
    g.paint([[24537.5, 10919], [24540.5, 10923.6], [24546, 10924], [24550, 10919], [24548, 10912], [24546, 10908], [24541.6, 10908], [24537, 10913]], C.PLAZA);
    g.paint([[24498, 11014], [24508, 11010], [24517, 11024], [24510, 11032], [24500, 11030]], C.PATH);
    g.paint([[24488, 11030], [24498, 11028], [24512, 11046], [24505, 11056], [24492, 11050]], C.PATH);
    g.paint([[24510, 11004], [24530, 11012], [24541, 10987], [24571, 11001], [24560, 11029], [24552, 11032]], C.PLAZA);
    g.paint([[24506, 11056], [24530, 11060], [24555, 11022], [24600, 11014], [24600, 11024], [24590, 11038], [24564, 11030], [24552, 11056], [24542, 11076], [24532, 11084], [24508, 11072]], C.PATH);
    g.paint(POOL_DECK, C.PLAZA);
    g.way([[24380, 11104], [24470, 11128]], 3, C.PATH);
    g.paint([[24462, 11046], [24488, 11056], [24492, 11040], [24482, 11024], [24462, 11024], [24452, 11042]], C.PAVERS);
    g.paint([[24560, 11100], [24600, 11096], [24606, 11120], [24596, 11140], [24566, 11148], [24556, 11120]], C.PATH);
    g.paint(HAMAM_PLOT, C.PLAZA);
    g.paint([[24714, 11078], [24742, 11082], [24740, 11088], [24720, 11092], [24716, 11092]], C.LAWN); g.paint([[24757, 11080], [24778, 11084], [24776, 11096], [24764, 11094]], C.LAWN);
    // the basket court: green surround, dark floor, red keys and the white lines
    { const n: P = [-BASKET_U[1], BASKET_U[0]], at = (a: number, b: number): P => [BASKET_C[0] + BASKET_U[0] * a + n[0] * b, BASKET_C[1] + BASKET_U[1] * a + n[1] * b], ring = (a: number, r: number) => Array.from({ length: 25 }, (_, k): P => at(a + Math.cos((k / 24) * 6.2832) * r, Math.sin((k / 24) * 6.2832) * r));
      g.paint(rect(BASKET_C, BASKET_U, 31, 19), C.PITCH); g.paint(rect(BASKET_C, BASKET_U, 28, 15.4), C.DECK);
      for (const e of [-1, 1]) g.paint([at(e * 14, -2.6), at(e * 8.2, -2.6), at(e * 8.2, 2.6), at(e * 14, 2.6)], C.CLAY);
      g.paint(ring(0, 1.9), C.CLAY);
      for (const l of [[at(-14, -7.6), at(14, -7.6), at(14, 7.6), at(-14, 7.6), at(-14, -7.6)], [at(0, -7.6), at(0, 7.6)], ring(0, 2), ...[-1, 1].map((e) => Array.from({ length: 13 }, (_, k): P => at(e * (12.4 - Math.sin((k / 12) * Math.PI) * 6.4), -Math.cos((k / 12) * Math.PI) * 6.6)))]) g.way(l, 0.24, C.LINE); }
    // the wooden deck before the café and the clubs' decks and dry plots
    g.paint([[24573, 11030], [24597, 11038], [24603, 11020], [24580, 11008]], C.WOOD);
    for (const p of [[[24620, 10918], [24642, 10926], [24636, 10946], [24616, 10940]], [[24672, 10936], [24688, 10942], [24682, 10962], [24666, 10956]], [[24692, 10948], [24706, 10953], [24701, 10968], [24688, 10963]]] as P[][]) g.paint(p, C.PLAZA);
  },
  shapes(s) {
    gate(s); clubHouse(s); clubRooms(s); ell(s); cafe(s); basket(s); amphitheatre(s); hamam(s); terraces(s); yards(s); woodland(s); shore(s); park(s);
  },
  tree(x, y, r, k) {
    // no crown where something is built, played on or parked, nor on the walks
    for (const p of [PITCH_DECK, POOL_DECK, ELL, CAFE, PERGOLA_W, PERGOLA_E, CLUB, HAMAM, TERR_CORE, TERR_W, TERR_E, TERR_S, SHED, SHED_N, SCRAP, AMPHI_HOUSE, VOLLEY, TENT_E, ...HEAPS, BEACH]) if (inside(p, x, y)) return null;
    if (Math.hypot(x - AMPHI[0], y - AMPHI[1]) < 19 || Math.hypot(x - BASKET_C[0], y - BASKET_C[1]) < 14) return null;
    if (ROOFS.some(([p, h]) => inside(down(h, p), x, y)) || HUTS.some(([p, h]) => inside(down(h, p), x, y))) return null;
    // the gate and its flags stay in sight
    if (Math.hypot(x - 24466, y - 10899) < 9) return null;
    // nothing stands close before the hammam's fronts, nor over the play tower
    if (inside(HAMAM_PLOT, x, y) && y > 11087 && y < 11108) return null;
    if (Math.hypot(x - 24528, y - 10964) < 13) return null;
    const wood = y > 11092 || x < 24395 || (x > 24790 && y > 11090);
    return wood ? (k < 0.85 ? "pine" : "leaf") : r < 1.3 ? "bush" : k < 0.62 ? "pine" : "leaf";
  },
};
