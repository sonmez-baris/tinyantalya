// Kepez: its canal, the gorge below the upper falls of the Düden, and the buildings it is known by, measured in local metres on
// satellite images, their fronts as the street shows them; and the footprints neither OpenStreetMap nor Overture has: from the
// GlobalBuildingAtlas (TU Munich, CC BY-NC 4.0), less the houses pulled down since, and newer blocks measured by their roofs and shadows.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, project, SPAN_X, SPAN_Y, TH, TW } from "./geo.ts";
import { area, centroid, disc, fbm, hash, inside, near as nearest, nearestEdge, offset, smooth, thick, walk } from "./grid.ts";
import { measured } from "./measured.ts";
import { pick } from "./props.ts";
import { C, type Known, Roof, Wall } from "./shapes.ts";

/** Number of the first of those footprints: past any OpenStreetMap uses. */
export const TRACED = 20_000_000_000;
const TRACES = measured<{ h: number; p: P[] }[]>("kepez-buildings.json", []);
/** Footprints in local metres, counter-clockwise, and how many metres each stands. */
export const traced = TRACES.map((b, i) => { const p = b.p.map(q => project(...q)); return { id: TRACED + i, h: b.h, p: area(p) < 0 ? p.reverse() : p }; });

const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
const near = (x: number, y: number, r: number) => x > GX - r && x < GX + SPAN_X + r && y > GY - r && y < GY + SPAN_Y + r;

/** Where the glasshouses take over north-east of Varsak: whatever is large and untagged there is one. */
const FARMS: P[][] = [
  [[-3300, 12300], [-2500, 12400], [700, 10900], [700, 8300], [-250, 8750], [-700, 9250], [-1250, 9700], [-1450, 10350], [-1950, 10950], [-2550, 11350], [-3050, 11500]],
];
export const kepezFarms = (x: number, y: number) => FARMS.some(p => inside(p, x, y));
/** North of Muratpaşa's old edge the open ground is dry most of the year. */
export const dryKepez = (x: number, y: number) => x < -650 && x > -3600 && y > 1500 + (x + 2824) * 0.92;

/** Kepez north of what was drawn before it. */
const NORTH: P[] = [[-650, 12500], [-650, 3500], [-2824, 1500], [-4000, 1750], [-5000, 1500], [-6500, 750], [-7500, 0], [-8500, 0], [-10500, 1000], [-10500, 13000]];
/** The valley of Duraliler, on both sides of the western ring road. */
const VALLEY: P[] = [[-8282, -300], [-8282, -3300], [-9400, -3150], [-9760, -1060], [-10420, 500], [-8500, 100]];
export const inKepez = (x: number, y: number) => inside(NORTH, x, y) || inside(VALLEY, x, y);
/** A warehouse or a workshop in the town, going by its size and how low it is. */
export const kepezHall = (x: number, y: number, size: number, storeys: number | undefined) => size > 600 && (storeys ?? 1) < (size > 1200 ? 6 : 3) && inside(NORTH, x, y);

/** The irrigation canal of the state waterworks, from the power station under the cliffs to the falls of the Düden: metres of water between concrete banks. */
export const CANALS = new Set([190633376, 1040862671, 1040862672, 534027239, 534027237, 434377126, 1575164127, 131476784, 1135397121, 131476789, 737210732, 737210729, 737210734, 852140089]);
export const CANAL = { water: 6.4, bank: 1.3, deep: 1.7 };
/** The road north out of Varsak: OpenStreetMap gives each way the six lanes both have between them. */
export const SHARED_LANES = new Set([371460351, 780626530, 808124435]);
/** The Düden below its upper falls (duden.ts). */
export const GORGE = 19588694;

// ---- buildings whose footprint is enough ----------------------------------------------------------------------------
/** The new quarter of Santral: towers of eleven and twelve floors, each in two or three strong colours. */
const SANTRAL: P[] = [[-8180, 2640], [-8200, 1700], [-7900, 1640], [-7560, 2060], [-7380, 2440], [-7700, 2560], [-7860, 2760], [-8060, 2700]];
/** The City Hospital: its base, and the pavilions whose wings end in a turquoise wall. */
const HOSPITAL_BASE = 1302089698, PAVILIONS = [1302089694, 1302089695, 1302089696, 1302089697], WARDS = 11, WARD = 3.9;
const hall = (rc: number, floor: number, wc = 0xe6e3da): Known => ({ floors: 1, wall: Wall.PLAIN, wc, rc, roof: Roof.METAL, floor });
/** A covered market: a wide metal roof over the stalls, dark underneath. */
const market = (rc: number): Known => hall(rc, 6.5, 0x59636a);
const KNOWN_KEPEZ: Record<number, Known> = {
  1302089698: { floors: 3, wall: Wall.RIBBON, wc: 0xe6e3dc, rc: 0xd9d4c9, roof: Roof.FLAT, floor: 4.8 },   // Şehir Hastanesi: the base, and four pavilions of beds on it
  ...Object.fromEntries(PAVILIONS.map((id): [number, Known] => [id, { floors: WARDS, wall: Wall.RIBBON, wc: 0xaebfca, rc: 0xd9d6ce, roof: Roof.FLAT, floor: WARD }])),
  658051711: { floors: 6, wall: Wall.CURTAIN, wc: 0x4aa5ae, rc: 0xd6d3ca, roof: Roof.FLAT, floor: 3.9 },  // Kepez Devlet Hastanesi
  431882176: { floors: 4, wall: Wall.RIBBON, wc: 0xdfe0dc, rc: 0xe0d9ca, roof: Roof.FLAT, floor: 3.9 },   // the town hall
  431882102: { floors: 3, wall: Wall.RIBBON, wc: 0xe9e2d2, rc: 0xd9cfc0, roof: Roof.FLAT, floor: 4.4 },   // Erdem Bayazıt Kültür Merkezi
  432126244: { floors: 2, wall: Wall.MALL, wc: 0xe9e3d6, rc: 0xe3dfd6, roof: Roof.FLAT, floor: 6 },       // Mimar Sinan Kongre Merkezi
  431829494: hall(0x8a9a8c, 13), 425183538: hall(0xb9c4cc, 6), 808124439: hall(0xf4f1e6, 9.5), 808124450: hall(0xf4f1e6, 7), 258866104: hall(0xf4f1ea, 9.5), 258866103: hall(0xf4f1ea, 7),
  1334501549: market(0xeef0ee), 431829528: market(0xdfe3e4), 432068132: market(0xe6ecee), 432126400: market(0xe9e4da), 431882180: market(0xc9704e), 432126401: market(0xd9dfe2), 1385184354: market(0xe6ecee), 1385285171: market(0xe3e6e6),
};
export function knownKepez(id: number, [x, y]: P, size: number, told: string | undefined): Known | undefined {
  if (KNOWN_KEPEZ[id]) return KNOWN_KEPEZ[id];
  if (size > 4500 && Math.hypot(x + 4686, y - 10290) < 25) return hall(0xf1eee6, 12);   // the sports hall in Varsak's park
  if (size < 330 || size > 900 || !inside(SANTRAL, x, y)) return;
  return { floors: Number(told) || 11 + (id % 2), wall: Wall.FLATS, wc: pick([0x8d8f94, 0xd98f3a, 0xc8483c, 0xe9e6df, 0x8a5548, 0xb9b4aa, 0xe0a552], hash(id % 1000003, 951)), rc: 0xd9d4c9, roof: Roof.FLAT };
}
const at = (x0: number, y1: number, s: number) => (...q: P[]): P[] => ccw(q.map(([a, b]): P => [x0 + a / s, y1 - b / s]));

// ---- the park by Süleyman Demirel Bulvarı in Varsak, with a stream winding round its square --------------------------------
const PARK = at(-5000, 10600, 2.4);
const STREAM: P[] = PARK([590, 790], [588, 735], [575, 672], [556, 622], [556, 575], [532, 522], [532, 482], [570, 456], [620, 455], [655, 426], [700, 426], [742, 456], [780, 492], [782, 530], [745, 575], [700, 598], [650, 612], [612, 655]);
const STREAM_LINE = STREAM[0][1] < STREAM.at(-1)![1] ? STREAM : [...STREAM].reverse();
const SQUARE = PARK([545, 480], [660, 440], [760, 480], [770, 530], [650, 590], [580, 600], [545, 520]);

const TOWN_SQUARE: P[] = [[-869, 3516], [-831, 3504], [-808, 3500], [-826, 3478], [-842, 3462], [-862, 3478], [-880, 3498]];
const MEYDAN: P[] = ccw([[-2243, 4059], [-2140, 4107], [-2098, 4104], [-2106, 4092], [-2205, 4034]]), MEYDAN_WIDE = offset(MEYDAN, 8);

/** Levels the ground the hospital was built on: the elevation data still has the slope. */
export function levelHospital(ter: Float32Array, outline: (id: number) => P[]) {
  if (!near(-6700, 4990, 260)) return;
  const grounds = [HOSPITAL_BASE, ...PAVILIONS].map(outline), xs = grounds.flat().map(q => q[0]), ys = grounds.flat().map(q => q[1]), M = 22, x0 = Math.min(...xs) - M, x1 = Math.max(...xs) + M, y0 = Math.min(...ys) - M, y1 = Math.max(...ys) + M;
  const spots: [number, number][] = []; let sum = 0, n = 0;
  for (let iy = Math.max(0, Math.floor(y0 - GY)); iy < Math.min(TH, y1 - GY); iy++) for (let ix = Math.max(0, Math.floor(x0 - GX)); ix < Math.min(TW, x1 - GX); ix++) {
    let d = Infinity; for (const p of grounds) { if (inside(p, GX + ix, GY + iy)) { d = 0; break; } nearestEdge(p, GX + ix, GY + iy); d = Math.min(d, nearest.d); }
    if (d === 0) { sum += ter[iy * TW + ix]; n++; }
    if (d < M) spots.push([iy * TW + ix, 1 - smooth(6, M, d)]);
  }
  if (n) for (const [k, w] of spots) ter[k] += (sum / n - ter[k]) * w;
}
/** The gorge, cut into the smooth ground of the elevation data. Before anything is stood on it. */
export function kepezTerrain(ter: Float32Array, paint: Kit["paint"], river: P[]) {
  if (!near(-1200, 8300, 1700)) return;
  const w = 27, long = (x: number) => x + 2696;
  const line: { x: number; y: number }[] = []; walk(river, 3, 0, (x, y) => line.push({ x, y }));
  const cut = new Map<number, number>();
  for (const { x, y } of line) {
    const from = Math.max(0, long(x)), deep = (10.5 - 6 * smooth(120, 900, from) - 1.9 * smooth(1700, 2500, from)) * smooth(-2556, -2540, x), foot = 5.5;   // its head is cut in duden.ts
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) {
      const ix = Math.round(x) + i - GX, iy = Math.round(y) + j - GY;
      if (ix < 0 || iy < 0 || ix >= TW || iy >= TH) continue;
      const d = Math.hypot(i, j) + (fbm((x + i) / 9, (y + j) / 9, 952) - 0.5) * 7, q = deep * (1 - smooth(foot, foot + 14, d)), k = iy * TW + ix;
      if (q > (cut.get(k) ?? 0)) cut.set(k, q);
    }
  }
  for (const [k, q] of cut) {
    ter[k] -= q;
    if (q > 0.8) { const x = GX + (k % TW), y = GY + Math.floor(k / TW); paint([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]], fbm(x / 6, y / 6, 953) > 0.56 ? C.ROCK : C.WOODS, o => o !== C.RIVER && o !== C.ASPHALT && o !== C.LINE && o !== C.WOOD && o !== C.SIDEWALK); }
  }
}

/** The grounds of the City Hospital: gardens and paving where the forest was. */
const HOSPITAL: P[] = [[-6888, 4940], [-6700, 5162], [-6640, 5200], [-6500, 5090], [-6530, 5010], [-6640, 4895], [-6800, 4720], [-6950, 4830]];
/** Footprints older than the towers of Santral that stand there now. */
export const clearedKepez = (id: number, x: number, y: number) => ((id >= TRACED || id < 1_000_000) && inside(SANTRAL, x, y)) || (id >= TRACED && (inside(MEYDAN_WIDE, x, y) || inside(HOSPITAL, x, y)));

/** The olive farm in the middle of the town, and the forest by Duacı: mapped as one wood each, with fields and clearings in them. */
const OLIVES = 30180659, FOREST = 1309915736;
export function kepezGround(paint: Kit["paint"], outline: (id: number) => P[] | undefined) {
  const road = new Set<number>([C.ASPHALT, C.LINE, C.BALLAST, C.RAIL, C.SIDEWALK]), off = (o: number) => !road.has(o);
  for (const id of [OLIVES, FOREST]) { const p = outline(id); if (p) paint(p, C.FIELD, o => o === C.WOODS || o === C.GRASS || o === C.LAWN); }   // what satellites saw there decides
  if (near(-4720, 10350, 150)) {
    paint(SQUARE, C.BRICKS, off);
    for (const [wide, c] of [[10, C.RIM], [8.6, C.WATER]] as const) for (const q of thick(STREAM_LINE, wide)) paint(q, c, off);
  }
  if (near(-850, 3490, 80)) paint(TOWN_SQUARE, C.PLAZA, off);
  if (near(-2170, 4070, 100)) { paint(MEYDAN, C.PLAZA, off); paint(disc(-1847, 4268, 17, 30), C.RIM, off); paint(disc(-1847, 4268, 16, 30), C.LAWN); }
  if (near(-6700, 4990, 280)) paint(HOSPITAL, C.LAWN, o => o === C.PLOT || o === C.FIELD || o === C.WOODS);
  if (near(-6935, 4863, 60)) { paint(disc(-6938, 4863, 13, 28), C.PAVERS, off); for (const l of [[[-3, -4], [-3, 4]], [[3, -4], [3, 4]], [[-3, 0], [3, 0]]] as P[][]) for (const q of thick(l.map(([a, b]): P => [-6938 + a, 4863 + b]), 1, false)) paint(q, C.LINE); }
}

export function kepezShapes(kit: Kit & { outline(id: number): P[]; classAt(x: number, y: number): number; tree(x: number, y: number, r: number, kind: "leaf", seed: number): void; clear(x: number, y: number, r: number): boolean; palm(x: number, y: number, seed: number): void }) {
  const { box, heightAt, clear, palm, outline, classAt, tree } = kit, { turn } = builder(kit);
  if (near(-6067, 1765, 1300)) {   // olives in rows wherever the forest leaves room
    const p = outline(OLIVES), open = new Set<number>([C.GROVE, C.MAQUIS, C.DUNE, C.FIELD]);
    for (let i = -110; i <= 110; i++) for (let k = -110; k <= 110; k++) {
      const a = i * 10, c = k * 10, s = i * 311 + k, x = -6067 + a * 0.87 - c * 0.49 + (hash(s, 965) - 0.5) * 1.6, y = 1765 + a * 0.49 + c * 0.87 + (hash(s, 966) - 0.5) * 1.6;
      if (hash(s, 967) < 0.8 && inside(p, x, y) && near(x, y, -6) && open.has(classAt(x, y)) && clear(x, y, 1.6)) tree(x, y, 1.7 + hash(s, 968) * 0.8, "leaf", s);
    }
  }
  if (near(-6700, 4990, 260)) {
    const middle = centroid(outline(HOSPITAL_BASE));
    for (const id of PAVILIONS) {
      const p = outline(id), g = heightAt(...centroid(p)), ends = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P, l }; });
      // the wings' far ends
      for (const e of ends.filter(e => e.l > 9 && e.l < 26).sort((a, b) => Math.hypot(b.x - middle[0], b.y - middle[1]) - Math.hypot(a.x - middle[0], a.y - middle[1])).slice(0, 2)) box(e.x + e.u[1] * 0.4, e.y - e.u[0] * 0.4, e.u, e.l + 0.6, 0.9, g - 3, g + WARDS * WARD + 1.8, { wc: 0x35a0cf, rc: 0x7cc4e2, roof: Roof.PLAIN });
    }
  }
  if (near(-850, 3490, 80)) for (const [x, y] of [[-874, 3494], [-868, 3487], [-862, 3480], [-855, 3473], [-848, 3466], [-838, 3466], [-831, 3474], [-824, 3482]]) palm(x, y, Math.round(x * 3 + y));
  if (near(-1847, 4268, 40) && clear(-1847, 4268, 1)) turn(-1847, 4268, [[heightAt(-1847, 4268), 0.5], [heightAt(-1847, 4268) + 3, 0.12]], 0xe9e4da);
}
