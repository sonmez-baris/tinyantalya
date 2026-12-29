// Kadriye, east of the Aksu: The Land of Legends with its hotels and its avenue, part by part (each in a file of kadriye/), and a kilometre of
// town, glasshouses, pine woods and golf round it, with the road there from Kundu, as satellites saw them in 2026 (local metres).
import sharp from "sharp";
import { ccw } from "./craft.ts";
import { estate } from "./estate.ts";
import { level } from "./falezotel.ts";
import { G, GH, GW, GX, GY, inland, type P } from "./geo.ts";
import { disc, fillPoly, hash, inside, offset, thick } from "./grid.ts";
import { ALL, PARK } from "./kadriye/parts.ts";
import { here, type Stage } from "./kundu/resort.ts";
import { measured, picture } from "./measured.ts";
import { pick } from "./props.ts";
import { BELEK, LEGENDS } from "./region.ts";
import { C, type Known, Roof, Wall } from "./shapes.ts";

/** The picture's left and upper edge, and how wide it is. */
const X0 = 17300, Y0 = 6600, Y1 = 14700, WIDE = 8190;
const own = here(LEGENDS, 500) || here(BELEK, 500);
const TREES = own ? crowns() : [], FIELDS = own && picture("kadriye-fields.png") ? await sharp(picture("kadriye-fields.png")!).greyscale().raw().toBuffer() : Buffer.alloc(0);
/** Every crown, five bytes each: an eighth of a metre from the corner, twice, and a fortieth of its radius. */
function crowns() { const b = picture("kadriye-trees.bin") ?? Buffer.alloc(0); return Array.from({ length: b.length / 5 }, (_, i) => [X0 + b.readUInt16LE(i * 5) / 8, Y0 + b.readUInt16LE(i * 5 + 2) / 8, b[i * 5 + 4] / 40]); }

export const kadriye = estate(ALL, () => TREES);

/** The park's round out into the mist, and the land from Kundu to Belek likewise, but for what belongs to Kundu, west of the Aksu. */
const ROUND = LEGENDS.map(([x, y]): P => { const dx = x - 23500, dy = y - 12600, l = Math.hypot(dx, dy); return [x + (dx / l) * 420, y + (dy / l) * 420]; }), REACH = offset(BELEK, 420);
export const inKadriye = (x: number, y: number) => own && x > X0 && (x > 18480 || y > inland(x)) && (inside(REACH, x, y) || inside(ROUND, x, y));
/** The land there as one outline that is sure to hold all of it. */
const FRAME: P[] = [[X0, 6900], [18480, 6500], [18900, 6600], [20500, 7700], [22500, 8900], [25490, 10500], [25490, 14650], [21600, 14650], [18000, 11300], [X0, 9900]];

/** The park lies on one level, raised a little over the fields. */
export const PARK_LEVEL = 9.4;
export function kadriyeTerrain(ter: Float32Array) { if (own && here(PARK, 60)) level(ter, PARK, PARK_LEVEL, 26); }

/** Lakes of the three golf courses that OpenStreetMap does not have. */
/** The coastline goes from head to head of the Acısu's two moles; the still water behind them is the river's (`kadriye/agiz.ts`), not the sea's. */
export function acisuMouth(coast: P[]) {
  const near = (x: number, y: number) => coast.reduce((best, q, i) => Math.hypot(q[0] - x, q[1] - y) < Math.hypot(coast[best][0] - x, coast[best][1] - y) ? i : best, 0), west = near(20094, 7884), east = near(20127, 7881);
  return [...coast.slice(0, west + 1), ...coast.slice(east)];
}

const LAKES: P[][] = [
  [[22388, 10212], [22410, 10222], [22450, 10232], [22500, 10240], [22518, 10262], [22540, 10285], [22580, 10298], [22620, 10320], [22645, 10345], [22680, 10362], [22720, 10375], [22780, 10398], [22830, 10420], [22860, 10436], [22900, 10455], [22940, 10480], [22990, 10510], [23015, 10530], [22990, 10527], [22965, 10510], [22940, 10492], [22915, 10470], [22900, 10470], [22870, 10472], [22850, 10475], [22830, 10455], [22800, 10433], [22770, 10430], [22745, 10408], [22700, 10395], [22670, 10390], [22625, 10372], [22590, 10350], [22565, 10328], [22540, 10322], [22515, 10308], [22490, 10282], [22470, 10262], [22440, 10262], [22428, 10258], [22420, 10235]],
  [[22615, 11927], [22636, 11944], [22681, 11946], [22723, 11944], [22759, 11958], [22801, 11958], [22836, 11946], [22885, 11942], [22888, 11920], [22878, 11899], [22829, 11884], [22794, 11874], [22752, 11888], [22716, 11877], [22681, 11867], [22646, 11895], [22622, 11906]],
  [[22804, 11709], [22843, 11734], [22864, 11755], [22913, 11772], [22948, 11779], [22997, 11783], [23001, 11737], [22983, 11727], [22955, 11723], [22937, 11716], [22913, 11706], [22871, 11688], [22829, 11681], [22801, 11685]],
  [[22643, 11642], [22657, 11646], [22674, 11625], [22709, 11597], [22706, 11569], [22681, 11569], [22657, 11579], [22646, 11611]],
  [[22685, 11495], [22697, 11488], [22702, 11439], [22723, 11428], [22713, 11400], [22702, 11372], [22681, 11362], [22671, 11372], [22678, 11407], [22674, 11443], [22679, 11478]],
  [[22541, 11439], [22569, 11428], [22604, 11436], [22625, 11425], [22632, 11393], [22639, 11365], [22611, 11372], [22597, 11397], [22573, 11404], [22552, 11390], [22538, 11407]],
  [[22000, 11545], [21998, 11562], [22010, 11568], [22022, 11560], [22030, 11545], [22052, 11535], [22055, 11510], [22068, 11488], [22085, 11470], [22088, 11450], [22100, 11435], [22098, 11422], [22082, 11418], [22065, 11425], [22050, 11440], [22030, 11470], [22018, 11500]],
  [[21993, 11415], [22005, 11427], [22020, 11424], [22029, 11410], [22028, 11395], [22018, 11387], [22005, 11392], [21996, 11403]],
  [[22022, 11366], [22030, 11374], [22045, 11373], [22055, 11358], [22085, 11358], [22093, 11375], [22086, 11395], [22090, 11410], [22102, 11413], [22113, 11400], [22117, 11380], [22110, 11345], [22095, 11335], [22060, 11322], [22045, 11330], [22025, 11345]],
  [[22262, 10694], [22280, 10682], [22300, 10680], [22304, 10700], [22306, 10708], [22322, 10706], [22330, 10690], [22322, 10668], [22310, 10650], [22296, 10645], [22282, 10655], [22268, 10678]],
  [[22800, 11048], [22830, 11048], [22845, 11060], [22858, 11058], [22870, 11045], [22882, 11028], [22900, 11016], [22925, 11018], [22940, 11010], [22930, 10985], [22922, 10965], [22905, 10970], [22890, 10990], [22862, 10995], [22830, 11010], [22815, 11020], [22802, 11022]],
  [[22988, 11048], [22981, 11062], [22985, 11085], [23000, 11103], [23018, 11120], [23032, 11135], [23050, 11142], [23070, 11158], [23095, 11167], [23112, 11166], [23118, 11158], [23100, 11142], [23080, 11125], [23062, 11110], [23058, 11088], [23045, 11068], [23020, 11052], [23000, 11044]],
  [[22952, 10950], [22950, 10968], [22975, 10980], [22985, 11000], [23010, 11006], [23028, 11020], [23030, 11040], [23050, 11060], [23065, 11068], [23075, 11055], [23078, 11030], [23060, 11012], [23040, 10985], [23015, 10970], [22995, 10968], [22975, 10948]],
  [[23082, 11055], [23078, 11072], [23088, 11085], [23118, 11090], [23121, 11115], [23132, 11135], [23145, 11132], [23157, 11118], [23161, 11088], [23150, 11078], [23135, 11062], [23110, 11050], [23095, 11048]],
  [[22962, 10822], [22985, 10815], [23003, 10805], [23002, 10793], [22985, 10791], [22968, 10803]],
  [[23018, 10800], [23060, 10795], [23090, 10802], [23095, 10785], [23100, 10768], [23070, 10770], [23040, 10765], [23020, 10775]],
  [[23348, 11869], [23385, 11873], [23415, 11873], [23445, 11839], [23448, 11799], [23469, 11759], [23479, 11719], [23473, 11675], [23452, 11692], [23438, 11732], [23412, 11766], [23412, 11792], [23378, 11816], [23351, 11833], [23339, 11856]],
  [[23458, 11638], [23479, 11632], [23505, 11598], [23546, 11545], [23544, 11521], [23519, 11531], [23495, 11561], [23465, 11592], [23453, 11618]],
  [[23345, 11498], [23365, 11508], [23398, 11521], [23415, 11498], [23452, 11498], [23492, 11506], [23479, 11488], [23445, 11478], [23415, 11464], [23405, 11444], [23404, 11417], [23418, 11391], [23425, 11357], [23415, 11354], [23398, 11397], [23371, 11404], [23345, 11417], [23339, 11458]],
  [[23258, 11618], [23278, 11622], [23291, 11598], [23308, 11578], [23311, 11558], [23298, 11565], [23278, 11592], [23261, 11598]],
  [[23546, 11360], [23579, 11364], [23599, 11340], [23596, 11324], [23566, 11310], [23542, 11304], [23536, 11324]],
  [[24754, 11749], [24793, 11749], [24827, 11734], [24875, 11731], [24871, 11715], [24822, 11720], [24774, 11722], [24756, 11734]],
];
/** The football teams' practice pitches among the golf courses, likewise. */
const PITCHES: P[][] = [
  [[23702, 11881], [23822, 11870], [23822, 11940], [23705, 11944]], [[23978, 11600], [24038, 11623], [24001, 11721], [23938, 11697]], [[24250, 11733], [24327, 11752], [24299, 11865], [24223, 11847]],
];
/** Clay tennis courts by the Acısu, in blocks of one to three: its western corner, then clockwise; the courts lie side by side along the first edge. */
const COURTS: P[][] = [
  [[21368.8, 11657.7], [21395.8, 11680.8], [21418.9, 11654.2], [21391.9, 11632.3]], [[21401.2, 11686.5], [21429.5, 11707.3], [21450.8, 11681.9], [21424.9, 11658.2]], [[21435.1, 11713.1], [21478.5, 11747.7], [21499.2, 11723.5], [21458.8, 11687.7]],
  [[21427.7, 11655.4], [21454.7, 11677.3], [21475.7, 11651.9], [21448.5, 11628.8]], [[21393.1, 11628.8], [21421.2, 11651.5], [21445, 11623.1], [21417.3, 11600]], [[21460.7, 11684.2], [21503.4, 11717.7], [21522.3, 11694.6], [21480.1, 11657.7]],
  [[21485.4, 11755.8], [21503.4, 11768], [21529.7, 11738.5], [21511.9, 11724.6]], [[21513.1, 11778.2], [21540.8, 11799.6], [21561.5, 11771.9], [21533.4, 11750]], [[21538.5, 11745.4], [21578.8, 11778.8], [21600.8, 11753.5], [21560.4, 11718.2]],
  [[21423.1, 11588.5], [21450.3, 11610.4], [21472.7, 11583.8], [21445, 11559.6]], [[21455.4, 11612.7], [21495.8, 11646.2], [21518.8, 11620.8], [21477.8, 11585]], [[21500.4, 11653.1], [21531.5, 11676.2], [21555.8, 11646.2], [21525.8, 11620.8]],
  [[21548.2, 11666.9], [21580, 11690], [21604.2, 11660], [21573.5, 11633.5]], [[21570.8, 11710.8], [21601.9, 11734.3], [21626.2, 11705], [21597.3, 11678.5]],
];
/** Lakes and swimming pools, each lying level. After everything else has been laid out. */
export function kadriyeWater(paint: (p: P[], c: number, only?: (old: number) => boolean) => void, ter: Float32Array, heightAt: (x: number, y: number) => number) {
  if (!own) return;
  for (const p of LAKES) if (here(p)) { const z = Math.min(...p.map(q => heightAt(...q))) - 0.3; level(ter, ccw(p), z, 5); paint(p, C.POND); }
  for (const p of PITCHES) if (here(p)) {
    const q = offset(p, -5), half = (i: number): P => [(q[i][0] + q[(i + 1) % 4][0]) / 2, (q[i][1] + q[(i + 1) % 4][1]) / 2], wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) ? 0 : 1; paint(p, C.PITCH);
    for (const l of [[...q, q[0]], [half(wide), half(wide + 2)], disc(...middle(p), 9, 20)]) for (const s of thick(l, 0.36, false)) paint(s, C.LINE);
  }
  for (const q of COURTS) if (here(q)) {
    const at = (s: number, t: number): P => { const [a, b, c, d] = q; return [0, 1].map(k => (1 - t) * (a[k] + (b[k] - a[k]) * s) + t * (d[k] + (c[k] - d[k]) * s)) as P; }, wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), deep = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), n = Math.max(1, Math.round(wide / 17.5));
    paint(offset(ccw(q), 1.6), C.PAVE); paint(q, C.CLAY);
    for (let i = 0; i < n; i++) { const m = (i + 0.5) / n, a = 5.5 / wide, b = 11.9 / deep, f = 6.4 / deep, r: P[] = [at(m - a, 0.5 - b), at(m + a, 0.5 - b), at(m + a, 0.5 + b), at(m - a, 0.5 + b)]; for (const l of [[...r, r[0]], [at(m - a, 0.5), at(m + a, 0.5)], [at(m - a, 0.5 - f), at(m + a, 0.5 - f)], [at(m - a, 0.5 + f), at(m + a, 0.5 + f)]]) for (const s of thick(l, 0.24, false)) paint(s, C.LINE); }
  }
  for (const { p } of FEET.filter(b => b.k === POOL)) if (!kadriye.holds(...middle(p))) { paint(offset(p, 1.4), C.PAVE, o => OPEN.has(o) || o === C.CONCRETE || o === C.GRAVEL); paint(offset(p, 0.35), C.RIM); paint(p, C.WATER); }
}

/** Number of the first footprint here: past the ones for Expo's plain. */
const FIRST = 31_000_000_000;
/** Every building of the town and the fields: OpenStreetMap's and Overture's outlines with what satellites and the street showed of them. */
interface Footprint { p: P[]; k: number; floors?: number; roof?: "tile" | "flat" | "metal"; c?: number }
const KIND = ["house", "greenhouse", "industrial", "apartments", "", "mosque"], POOL = 4;
const FEET = own ? measured<Footprint[]>("kadriye-buildings.json", []).map((b, i) => ({ ...b, p: ccw(b.p), id: FIRST + i })).filter(b => here(b.p)) : [], HOUSES = FEET.filter(b => b.k !== POOL);
export const kadriyeHouses = HOUSES.filter(({ p }) => !kadriye.holds(...middle(p))).map(({ p, k, id }) => ({ p, t: { building: KIND[k] } as Record<string, string>, id }));
function middle(p: P[]): P { return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; }
export const KNOWN_KADRIYE: Record<number, Known> = Object.fromEntries(HOUSES.filter(b => b.c !== undefined && b.k !== 1 && b.k !== 5).map(b => [b.id, { floors: b.floors ?? 1, wall: b.k === 2 ? Wall.PLAIN : Wall.FLATS, wc: pick([0xf3ece0, 0xeee2cf, 0xf6f4ee, 0xe8dccb, 0xf1e6d2, 0xe9d9c2], hash(b.id % 100003, 2604)), rc: b.c!, roof: b.roof === "tile" ? Roof.HIP : b.roof === "metal" ? Roof.METAL : Roof.FLAT, floor: b.k === 2 ? 4.6 : 3.05 }]));

/** What the picture of the ground tells apart: 1 rows of crops, 2 lawn, 3 brown furrows, 4 fallow, 5 bare earth, 6 orchard, 7 water, 8 reeds, 9 gravel, 10 pine wood, 11 scrub, 12 mown grass, 13 bunkers, 14 pale rubble and paving. */
const KINDS = [-1, C.SOWN, C.LAWN, C.TILLED, C.FALLOW, C.DUNE, C.ORCHARD, C.POND, C.REEDS, C.GRAVEL, C.WOODS, C.GROVE, C.MOWN, C.SAND, C.GRAVEL], WATER = 7;
const OPEN = new Set<number>([C.PLOT, C.FIELD, C.CROPS, C.DUNE, C.GRASS, C.LAWN, C.WOODS, C.ORCHARD, C.GROVE, C.MAQUIS, C.SOIL, C.SAND, C.RESORT, C.POND]);
/** Fairways, tees, greens and bunkers where OpenStreetMap has them. */
export function kadriyeGolf(paint: (p: P[], c: number, only?: (old: number) => boolean) => void, courts: { kind: string; p: P[] }[]) {
  for (const [kind, what] of [["fairway", C.MOWN], ["tee", C.MOWN], ["green", C.GREEN], ["bunker", C.SAND]] as const) for (const c of courts) if (c.kind === kind) paint(c.p, what, o => OPEN.has(o) || o === C.MOWN || o === C.GRAVEL);
}
/** The golf courses and hotel grounds along the shore, and the woods and dunes west of them: houses there stand in the open, not in yards. */
export const inGreens = (x: number, y: number) => x > 18480 && y < (x > 21300 ? 11950 : 9300) && inKadriye(x, y);
export function kadriyeSoil(cls: Uint8Array) {
  if (!own || !FIELDS.length) return;
  fillPoly({ x0: GX, y0: GY, res: G, w: GW, h: GH }, FRAME, (iy, a, b) => {
    for (let ix = a; ix <= b; ix++) {
      const i = iy * GW + ix; if (!OPEN.has(cls[i])) continue;
      const x = GX + (ix + 0.5) / G, y = GY + (iy + 0.5) / G; if (!inKadriye(x, y) || kadriye.holds(x, y)) continue;
      const u = Math.floor(x - X0 + (hash(ix >> 2, iy >> 2, 2601) - 0.5) * 0.9), v = Math.floor(Y1 - y + (hash(ix >> 2, iy >> 2, 2602) - 0.5) * 0.9), k = u >= 0 && v >= 0 && u < WIDE ? FIELDS[v * WIDE + u] ?? 0 : 0;
      if (cls[i] === C.POND && k !== WATER) continue;
      if (k && cls[i] !== C.SAND) cls[i] = KINDS[k];   // the beach stays the beach
    }
  });
}

const PLANTED = new Set<number>([...OPEN, C.SOWN, C.TILLED, C.FALLOW, C.GARDEN, C.FLAGS, C.CONCRETE, C.TERRACE, C.COURT, C.PATH, C.GRAVES, C.MOWN, C.SIDEWALK, C.PAVE, C.PARKING]);
/** The pines of the woods and golf courses, the trees of the gardens, orchards tree by tree. */
export function kadriyeTrees({ on, clear, classAt, tree }: Stage) {
  for (const [x, y, r] of TREES) {
    if (!on([x, y]) || !inKadriye(x, y) || kadriye.holds(x, y)) continue;
    const c = classAt(x, y); if (!PLANTED.has(c) || c === C.POND || !clear(x, y, Math.min(r * 0.5, 1.2))) continue;
    const s = Math.round(x * 7 + y * 3), wild = c === C.WOODS || c === C.GROVE || c === C.MOWN; tree([x, y], Math.min(r, 4), r < 1.1 ? "bush" : wild ? (hash(s, 2603) < 0.86 ? "pine" : "leaf") : c === C.ORCHARD && r < 3 ? "citrus" : "leaf", s);
  }
}
/** Whether what grows here was read off the pictures. */
export const kadriyeGrown = (x: number, y: number) => TREES.length > 0 && inKadriye(x, y);
