// Antalya Airport's ground: three runways, their taxiways and aprons, the stands with what is parked on them, the lots, the
// fence. The buildings are in terminaller.ts. Lines and outlines are OpenStreetMap's; markings, colours and whatever the map
// doesn't have were read off satellite images of autumn 2026 (local metres). No aircraft stands on a runway or a taxiway.
import type { Kit } from "./build.ts";
import { elevation } from "./dem.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y, TH, TW } from "./geo.ts";
import { area, centroid, disc, hash, inside, lengthOf, offset, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C } from "./shapes.ts";
import { abroad, airliner, doorOf, domestic, jet, noseFor, wheels } from "./ucak.ts";

/** The fence: everything inside is level, and dry grass where nothing else is. */
const FIELD: P[] = [[7547, 3699], [7506, 3755], [7449, 3747], [7448, 3691], [7351, 3650], [7349, 3633], [7074, 3435], [7162, 3306], [7050, 3239], [7133, 3144], [7129, 3063], [7037, 2938], [6836, 2866], [6546, 3334], [6571, 3348], [6415, 3713], [6323, 3729], [6263, 3800], [5716, 3544], [5527, 3964], [5339, 3781], [5056, 4138], [4818, 4270], [4720, 4484], [5193, 4694], [4288, 6763], [4944, 8223], [5205, 7918], [5401, 8002], [5344, 8124], [5506, 8247], [5747, 8010], [5904, 7897], [5976, 7875], [6028, 7914], [6077, 8114], [6254, 8278], [6214, 8420], [6384, 8489], [6512, 8494], [6640, 8441], [6589, 8380], [6665, 8307], [6725, 8361], [6748, 8335], [8806, 3761], [8587, 3731], [8498, 3696], [8539, 3578], [8513, 3570], [8504, 3490], [8408, 3438], [8292, 3668], [8186, 3687], [8153, 3737], [8039, 3776], [8015, 3810], [7783, 3773], [7642, 3698]];
/** Along the runways, northwards, and across them to the east: everything here is built square to these. */
export const U: P = [-0.4026, 0.9154], N: P = [0.9154, 0.4026], WEST: P = [-0.9154, -0.4026];
const CIVIL = [14326534, 26996960], ARMY = 26996930;

/** Offices and workshops between the runways. */
const QUARTER: P[] = [[6026, 6521], [6113, 6608], [6423, 6678], [6552, 6385], [6184, 6216]];
/** Where people arrive and leave by road: what isn't a road or a car park is paved or mown here. */
const FORECOURTS: P[][] = [
  [[5789, 7467], [5836, 7497], [5872, 7505], [5958, 7330], [6012, 7215], [6135, 6955], [6172, 6868], [6150, 6838], [6098, 6829], [6060, 6931], [6017, 7021], [5973, 7112], [5926, 7217], [5870, 7340], [5843, 7403]],
  [[6561, 5886], [6722, 5932], [6757, 5872], [6577, 5806], [6540, 5846]], [[6338, 5792], [6380, 5812], [6408, 5752], [6392, 5712], [6372, 5712]], [[6098, 6829], [6150, 6838], [6190, 6640], [6136, 6619], [6109, 6688], [6055, 6810]],
];
/** The public side: the roads in it are streets, not the handlers'. */
const PUBLIC: P[][] = [[[6320, 5700], [6330, 6000], [6440, 6070], [6565, 6200], [6590, 6400], [6620, 6400], [6705, 6175], [6715, 5960], [6757, 5872], [6577, 5800], [6392, 5712]], [[5789, 7467], [5700, 7850], [5400, 8100], [6250, 8400], [6420, 7300], [6640, 6500], [6552, 6385], [6150, 6620], [6109, 6688], [6030, 6976], [5914, 7244], [5850, 7400]]];
/** Concrete right up to the terminals' walls. */
const SKIRTS: P[][] = [disc(6695, 5624, 92, 32), [[6737, 6205], [6757, 6190], [6972, 5700], [6930, 5650], [6880, 5690], [6850, 5785], [6690, 5725], [6640, 5640], [6420, 5580], [6396, 5640], [6500, 5690], [6700, 5760], [6850, 5790]], [[5820, 7270], [5830, 7150], [5925, 6940], [6030, 6730], [6068, 6655], [6130, 6660], [6105, 6700], [5900, 7160], [5862, 7235]], disc(5727, 7304, 84, 32), [[5727, 7224], [5880, 7225], [5850, 7330], [5790, 7480], [5742, 7484], [5727, 7385]]];
const LAWNS: P[][] = [
  [[6635, 6215], [6678, 6231], [6697, 6170], [6694, 6148], [6668, 6139], [6651, 6148]], [[6661, 6129], [6699, 6146], [6725, 6096], [6675, 6091]], [[6694, 6077], [6723, 6086], [6761, 6031], [6732, 6017], [6711, 6050]],
  [[6682, 6055], [6701, 6060], [6725, 6012], [6716, 5998], [6701, 5989]], [[6582, 6193], [6609, 6210], [6635, 6103], [6628, 6084], [6613, 6108]], [[6659, 5981], [6675, 5989], [6694, 5948], [6678, 5939]],
  [[6482, 5998], [6497, 5989], [6537, 5893], [6528, 5886]], [[6635, 6058], [6661, 6074], [6663, 6050], [6637, 6043]], [[6406, 5753], [6459, 5770], [6465, 5757], [6414, 5737]], [[6463, 5772], [6504, 5789], [6509, 5779], [6470, 5760]],
  [[6081, 6792], [6100, 6800], [6123, 6762], [6117, 6752], [6096, 6758]], [[6110, 6733], [6129, 6740], [6150, 6704], [6137, 6694], [6117, 6704]], [[6183, 6604], [6196, 6625], [6221, 6631], [6260, 6625], [6225, 6608]], [[6279, 6654], [6337, 6679], [6329, 6662], [6300, 6650]],
  [[5810, 7991], [5829, 7991], [5847, 7962], [5815, 7951]], [[5819, 8044], [5833, 8080], [5847, 7998]], [[5470, 8105], [5558, 8146], [5594, 8094], [5633, 8001], [5686, 7894], [5590, 7852], [5540, 7945]],
  [[6545, 5215], [6640, 5250], [6705, 5130], [6612, 5075]], [[7158, 5400], [7175, 5450], [7290, 5500], [7330, 5400], [7290, 5350], [7210, 5330]],
];
const PAVING: P[][] = [[[6544, 5846], [6570, 5852], [6588, 5806], [6566, 5768], [6506, 5752], [6500, 5770], [6560, 5798]], [[5862, 7372], [5882, 7330], [5903, 7340], [5882, 7384]]];
/** Bare earth: the old fuel farm, the plot kept for a third terminal, the tips in the north, hangars going up in the south, and what was dug out for them. */
const EARTH: P[][] = [
  [[5875, 6434], [5960, 6560], [6040, 6500], [6176, 6225], [6026, 6146]], [[5600, 7805], [5716, 7830], [5735, 7780], [5808, 7590], [5745, 7552], [5716, 7548]], [[6110, 7870], [6160, 7920], [6300, 7900], [6345, 7830], [6400, 7700], [6345, 7600], [6400, 7290], [6320, 7250], [6300, 7420], [6260, 7600], [6120, 7730]],
  [[7058, 4560], [7195, 4640], [7272, 4690], [7300, 4655], [7392, 4510], [7492, 4215], [7380, 4160], [7260, 4110], [7232, 4125], [7125, 4400]], [[8165, 4690], [8300, 4745], [8445, 4340], [8625, 4060], [8640, 3800], [8420, 3775], [8360, 3950], [8390, 4150], [8290, 4300], [8140, 4500]],
  [[6250, 6830], [6296, 6790], [6331, 6700], [6292, 6680], [6250, 6690], [6215, 6790]], [[6323, 6075], [6350, 6130], [6440, 6165], [6600, 6200], [6560, 6170], [6480, 6120], [6440, 6060], [6370, 6010], [6310, 6000]], [[5695, 8235], [5760, 8300], [5790, 8215], [5830, 8180], [5790, 8130], [5640, 8190]],
];
/** Asphalt nobody mapped: the lot with a demolished building on it, the strip of an older road. */
const TARRED: P[][] = [[[6194, 6824], [6250, 6852], [6300, 6800], [6340, 6740], [6332, 6702], [6296, 6722], [6262, 6790], [6205, 6785]], [[7408, 4123], [7466, 4137], [7500, 4060], [7563, 3904], [7500, 3849], [7452, 3905], [7440, 4000]], [[5601, 7818], [5640, 7841], [5716, 7853], [5723, 7833], [5608, 7815]]];
/** Roads newer than the map: from the roundabout to the domestic terminal's far end, and the pair of carriageways that will lead round the south. */
const ROADS: { l: P[]; w: number }[] = [
  { l: [[6362, 6723], [6331, 6690], [6283, 6667], [6226, 6646], [6186, 6636], [6172, 6632]], w: 10.5 },
  { l: [[8050, 3816], [8100, 3762], [8170, 3714], [8240, 3692], [8290, 3692], [8350, 3707], [8480, 3737], [8600, 3770], [8660, 3800], [8690, 3840], [8690, 3880], [8670, 3950], [8640, 4020], [8590, 4085]], w: 9 },
  { l: [[7640, 3896], [7740, 3925], [7800, 3936], [7822, 3920], [7850, 3882], [7885, 3866], [7950, 3860], [8012, 3857], [8060, 3838], [8110, 3806], [8180, 3747], [8250, 3714], [8330, 3730], [8470, 3760], [8600, 3790], [8648, 3828], [8655, 3880], [8640, 3940], [8600, 4000], [8560, 4040], [8550, 4090], [8565, 4130], [8550, 4190], [8530, 4220]], w: 9 },
];

export interface Aero { id: number; kind: string; ref: string; l: P[]; closed: boolean; free: "start" | "end" | "either" | null }   // free: the end of a stand's line that joins no other, where the nose stops
export interface Site { aero: Aero[]; islands: P[][]; service: P[][]; holds: P[]; fences: P[][] }
export const near = (p: P[], m: number) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return Math.max(...xs) > GX - m && Math.min(...xs) < GX + SPAN_X + m && Math.max(...ys) > GY - m && Math.min(...ys) < GY + SPAN_Y + m; };
export const byAirport = () => near(FIELD, 0);
export const inField = (x: number, y: number) => inside(FIELD, x, y);
/** Behind the fence and the guards: no pavements, no avenues, no kerbs to park at. */
export const airside = (x: number, y: number) => inField(x, y) && !PUBLIC.some(p => inside(p, x, y)) && !inside(QUARTER, x, y);
/** The rectangle l by w round (x, y), square to the runways: l along them. */
export const square = (x: number, y: number, l: number, w: number): P[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]): P => [x + (U[0] * a * l + N[0] * b * w) / 2, y + (U[1] * a * l + N[1] * b * w) / 2]);

/** The bed of dry grass, before woods and roads. */
export function airportField(paint: Kit["paint"]) { paint(FIELD, C.AIRFIELD); paint(QUARTER, C.PLOT); }

/** Rolls the ground flat: heights every 200 m, straight between them. */
export async function airportTerrain(ter: Float32Array) {
  const S = 200, i0 = Math.floor(GX / S), j0 = Math.floor(GY / S), w = Math.ceil(TW / S) + 3, h = Math.ceil(TH / S) + 3, knot = new Float32Array(w * h), [x0, y0, x1, y1] = [i0 - 1, j0 - 1, i0 + w, j0 + h].map(v => v * S), high = await elevation([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) s += high((i0 + i) * S + a * 45, (j0 + j) * S + b * 45); knot[j * w + i] = s / 25; }
  const xs = FIELD.map(q => q[0]), ys = FIELD.map(q => q[1]), inner = offset(FIELD, -45);
  for (let y = Math.max(GY, Math.min(...ys)); y <= Math.min(GY + TH - 1, Math.max(...ys)); y++) for (let x = Math.max(GX, Math.min(...xs)); x <= Math.min(GX + TW - 1, Math.max(...xs)); x++) {
    if (!inside(FIELD, x, y)) continue;
    const u = x / S - i0, v = y / S - j0, i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * w + i, flat = (knot[k] * (1 - a) + knot[k + 1] * a) * (1 - b) + (knot[k + w] * (1 - a) + knot[k + w + 1] * a) * b, o = (y - GY) * TW + x - GX;
    ter[o] += (flat - ter[o]) * (inside(inner, x, y) ? 1 : 0.5);
  }
}

const DIGITS: Record<string, number[]> = { 0: [0, 1, 2, 4, 5, 6], 1: [2, 5], 2: [0, 2, 3, 4, 6], 3: [0, 2, 3, 5, 6], 4: [1, 2, 3, 5], 5: [0, 1, 3, 5, 6], 6: [0, 1, 3, 4, 5, 6], 7: [0, 2, 5], 8: [0, 1, 2, 3, 4, 5, 6], 9: [0, 1, 2, 3, 5, 6], A: [0, 1, 2, 3, 4, 5], B: [1, 3, 4, 5, 6], C: [0, 1, 4, 6], L: [1, 4, 6], R: [0, 1, 2, 3, 4] };   // which of seven strokes make each
/** Runways, taxiways, aprons and lots with their markings. Runs over roads, so that a taxiway crosses one. */
export function airportGround(paint: Kit["paint"], classAt: (x: number, y: number) => number, { aero, islands, service, holds }: Site) {
  const line = (l: P[], w: number, c: number, only?: (o: number) => boolean) => { for (const q of thick(l, w, false)) paint(q, c, only); };
  const concrete = (o: number) => o === C.APRON || o === C.SHOULDER, dry = (o: number) => o === C.AIRFIELD || o === C.WOODS || o === C.SOIL, road = (o: number) => o === C.ASPHALT || o === C.LINE || o === C.SIDEWALK;
  /** A sign in seven strokes, s metres high, its foot at p, read by someone looking along u. */
  const sign = (text: string, p: P, u: P, s: number, c: number, on: (o: number) => boolean) => {
    const n: P = [u[1], -u[0]], w = s * 0.27, t = s * 0.13;
    [...text].forEach((ch, k) => {
      const o = (k - (text.length - 1) / 2) * s * 0.82, bar = (a0: number, b0: number, a1: number, b1: number) => paint([[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]): P => [p[0] + u[0] * a + n[0] * (o + b), p[1] + u[1] * a + n[1] * (o + b)]), c, on);
      for (const g of DIGITS[ch] ?? []) { if (g === 0) bar(s - t, -w, s, w); if (g === 3) bar((s - t) / 2, -w, (s + t) / 2, w); if (g === 6) bar(0, -w, t, w); if (g === 1) bar(s / 2, -w, s, -w + t); if (g === 2) bar(s / 2, w - t, s, w); if (g === 4) bar(0, -w, s / 2, -w + t); if (g === 5) bar(0, w - t, s / 2, w); }
      if (ch === "R") paint([[s / 2, -t / 2], [s / 2, t], [0, w], [0, w - t * 1.4]].map(([a, b]): P => [p[0] + u[0] * a + n[0] * (o + b), p[1] + u[1] * a + n[1] * (o + b)]), c, on);
    });
  };
  for (const p of FORECOURTS) paint(p, C.TARMAC, dry);
  for (const p of EARTH) paint(p, C.LOOSE, o => !road(o));
  for (const p of TARRED) paint(p, C.TARMAC, o => !road(o));
  for (const p of LAWNS) paint(p, C.MOWN, o => dry(o) || o === C.TARMAC || (o === C.PARKING && p[0][1] < 7000) || o === C.LAWN);
  for (const p of PAVING) paint(p, C.PAVE, o => !road(o));
  for (const { l, w } of ROADS) { line(l, w + 3, C.SHOULDER); line(l, w, C.ASPHALT); for (const e of [-1, 1]) walk(l, 0.8, 0, (x, y, dx, dy) => line([[x - dy * e * (w / 2 - 0.5), y + dx * e * (w / 2 - 0.5)], [x - dy * e * (w / 2 - 0.5) + dx, y + dx * e * (w / 2 - 0.5) + dy]], 0.25, C.LINE)); walk(l, 7, 2, (x, y, dx, dy) => line([[x, y], [x + dx * 3, y + dy * 3]], 0.34, C.LINE)); }

  // concrete: shoulders first, then the slabs
  const taxi = aero.filter(a => a.kind === "taxiway" && !a.closed), runways = aero.filter(a => a.kind === "runway"), aprons = aero.filter(a => a.kind === "apron" && a.closed);
  for (const a of taxi) for (const q of thick(a.l, 38)) paint(q, C.SHOULDER);
  for (const a of aprons) paint(a.l, C.APRON, o => o !== C.ASPHALT);
  for (const p of SKIRTS) paint(p, C.APRON, dry);
  for (const a of taxi) for (const q of thick(a.l, 24)) paint(q, C.APRON);
  for (const a of aero) if (a.kind === "stopway") { line(a.l, 60, C.SHOULDER); walk(a.l, 15, 8, (x, y, dx, dy) => { for (const s of [-1, 1]) line([[x + dx * 9, y + dy * 9], [x - dy * s * 20, y + dx * s * 20]], 0.9, C.AMBER); }); }
  // long islands of grass between two taxiways are drained by a gutter down their middle
  for (const p of islands) {
    const a = area(p), q = offset(p, -3), [cx, cy] = centroid(p), at = p.map(v => (v[0] - cx) * U[0] + (v[1] - cy) * U[1]), l = Math.max(...at) - Math.min(...at), w = a / l;
    if (a < 1500 || !inField(cx, cy) || !airside(cx, cy) || Math.max(l / w, w / l) < 2) continue;
    const d = l > w ? U : N; walk([[cx - d[0] * 700, cy - d[1] * 700], [cx + d[0] * 700, cy + d[1] * 700]], 2, 0, (x, y) => { if (inside(q, x, y) && classAt(x, y) === C.AIRFIELD) line([[x, y], [x + d[0] * 2.1, y + d[1] * 2.1]], 1.3, C.SHOULDER); });
  }
  for (const r of runways) line(r.l, 60, C.SHOULDER);
  // the handlers' roads: asphalt between white edges, dashed down the middle
  const onSlab = (l: P[]) => { let on = 0, all = 0; walk(l, 12, 3, (x, y) => { all++; if (aprons.some(a => inside(a.l, x, y))) on++; }); return on > all * 0.6; };   // judged by the map alone, so that neighbouring sections agree
  for (const l of service) if (lengthOf(l) > 40 && airside(...l[l.length >> 1]) && onSlab(l)) { for (const q of thick(l, 9)) paint(q, C.TARMAC, o => concrete(o) || o === C.ASPHALT); walk(l, 1, 0, (x, y, dx, dy) => { for (const e of [-4.1, 4.1]) line([[x - dy * e, y + dx * e], [x - dy * e + dx * 1.1, y + dx * e + dy * 1.1]], 0.22, C.LINE, o => o === C.TARMAC); }); walk(l, 6, 1, (x, y, dx, dy) => line([[x, y], [x + dx * 2.6, y + dy * 2.6]], 0.24, C.LINE, o => o === C.TARMAC)); }

  for (const r of runways) {
    const [a, z] = [r.l[0], r.l.at(-1)!], long = lengthOf(r.l), u: P = [(z[0] - a[0]) / long, (z[1] - a[1]) / long], n: P = [-u[1], u[0]], at = (s: number, d: number): P => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d], from = (e: number, s: number) => (e ? long - s : s);
    const mark = (e: number, s0: number, s1: number, d0: number, d1: number) => paint([at(from(e, s0), d0), at(from(e, s1), d0), at(from(e, s1), d1), at(from(e, s0), d1)], C.LINE);
    line(r.l, 45, C.RUNWAY);
    // where the tyres touch down, darkest on the runway most used
    for (const e of [0, 1]) for (let s = 190; s < 1050; s += 34) for (const d of [-1, 1]) { const w = (r.id === ARMY ? 1.1 : 3.4) * (1 - Math.abs(s - 480) / 720), o = d * (3.6 + hash(s, e, 872) * 1.6); if (w > 0.4) line([at(from(e, s), o), at(from(e, s + 36), o)], w * (0.8 + hash(s, d, 873) * 0.5), C.RUT); }
    for (const d of [-21.8, 21.8]) line([at(0, d), at(long, d)], 0.9, C.LINE);
    for (let s = 96; s < long - 96; s += 50) mark(0, s, s + 30, -0.45, 0.45);
    for (const e of [0, 1]) {
      for (let k = 0; k < 6; k++) for (const d of [-1, 1]) mark(e, 6, 36, d * (2.5 + k * 3.1), d * (4.3 + k * 3.1));
      for (const d of [-1, 1]) { mark(e, 400, 450, d * 7, d * 14); for (const [s, m] of [[150, 3], [300, 3], [600, 2], [750, 1]]) for (let k = 0; k < m; k++) mark(e, s, s + 22.5, d * (9 + k * 3.2), d * (10.8 + k * 3.2)); }
      // read by a pilot coming in over this end: two figures, and nearer to him the letter
      const text = r.ref.split("/")[e], d: P = e ? [-u[0], -u[1]] : u;
      sign(text.slice(0, 2), at(from(e, 62), 0), d, 12, C.LINE, () => true); sign(text.slice(2), at(from(e, 45), 0), d, 11, C.LINE, () => true);
    }
  }
  for (const a of taxi) line(a.l, 0.55, C.AMBER, concrete);
  // before a runway: two solid bars and two broken ones across the taxiway
  for (const p of holds) {
    let best = 9, u: P = U; for (const a of taxi) walk(a.l, 1, 0, (x, y, dx, dy) => { const d = Math.hypot(x - p[0], y - p[1]); if (d < best) { best = d; u = [dx, dy]; } });
    if (best < 9) for (const [k, o] of [0, 0.7, 1.4, 2.1].entries()) for (let b = -11; b < 11; b += 1.6) line([[p[0] + u[0] * o - u[1] * b, p[1] + u[1] * o + u[0] * b], [p[0] + u[0] * o - u[1] * (b + (k < 2 ? 1.65 : 0.8)), p[1] + u[1] * o + u[0] * (b + (k < 2 ? 1.65 : 0.8))]], 0.3, C.AMBER, concrete);
  }
  // stands: a red line to stay behind, a yellow one to follow, a bar where the nose wheel stops, and a number
  for (const a of aero) if (a.kind === "parking_position") {
    if (a.closed) { line(a.l, 0.32, C.SIGNAL, concrete); continue; }
    line(a.l, 0.42, C.AMBER, concrete);
    if (lengthOf(a.l) < 26 || !a.free) continue;
    const l = a.free === "start" ? a.l.toReversed() : a.l, z = l.at(-1)!, w = l.at(-2)!, m = Math.hypot(z[0] - w[0], z[1] - w[1]) || 1, u: P = [(z[0] - w[0]) / m, (z[1] - w[1]) / m];
    for (const s of [4, 7.5]) line([[z[0] - u[0] * s - u[1] * 1.6, z[1] - u[1] * s + u[0] * 1.6], [z[0] - u[0] * s + u[1] * 1.6, z[1] - u[1] * s - u[0] * 1.6]], 0.35, C.AMBER, concrete);
    if (a.ref) sign(a.ref.slice(0, 3), [z[0] - u[0] * 46 + u[1] * 6, z[1] - u[1] * 46 - u[0] * 6], u, 3.4, C.AMBER, concrete);
  }
  for (const a of aero) if (a.kind === "helipad" && a.closed) { const [x, y] = centroid(a.l); paint(a.l, C.APRON); line([...disc(x, y, 7.5, 30), disc(x, y, 7.5, 30)[0]], 0.6, C.LINE); for (const l of [[[-2.6, -4], [-2.6, 4]], [[2.6, -4], [2.6, 4]], [[-2.6, 0], [2.6, 0]]]) line(l.map(([i, j]): P => [x + N[0] * i + U[0] * j, y + N[1] * i + U[1] * j]), 1, C.LINE); }
}

/** Bays of cars, by the map's ids: which way the rows run, how full they are, and what stands in them. */
const LOTS: Record<number, { u: P; full: number; taxis?: boolean; trees?: boolean }> = {
  215436826: { u: N, full: 0.8 }, 1528132940: { u: U, full: 0.45 }, 103362176: { u: N, full: 0.36 }, 451746711: { u: N, full: 0.13 }, 1528132939: { u: N, full: 0.16 }, 324756824: { u: U, full: 0.75, taxis: true }, 1374488941: { u: U, full: 0.62 }, 1374488946: { u: U, full: 0.4 }, 1374488942: { u: U, full: 0.35 },
  215606134: { u: N, full: 0.5, trees: true }, 215606144: { u: N, full: 0.6, trees: true }, 326322455: { u: N, full: 0.4 },
  ...Object.fromEntries([1528132931, 1528132932, 1528132933, 1528132934].map(i => [i, { u: U, full: 0.22 }])), ...Object.fromEntries([1528132936, 1528132937, 1528132938].map(i => [i, { u: N, full: 0.5 }])),
};
const BUSES = 321822443;   // before Terminal 2: cars in the middle, coaches and hotel minibuses round them
/** Is this car park filled here? */
export const airportLot = (id: number) => id === BUSES || id in LOTS;
const BUS_ROWS: { a: P; b: P; side: number[]; long: number; full: number }[] = [
  { a: [6362, 5976], b: [6451, 5770], side: [-1, 1], long: 7, full: 0.72 }, { a: [6406, 6026], b: [6485, 5846], side: [-1, 1], long: 7, full: 0.55 }, { a: [6378, 5798], b: [6407, 5731], side: [-1], long: 7, full: 0.8 }, { a: [6400, 5807], b: [6426, 5746], side: [1], long: 12, full: 0.5 },
  { a: [6590, 6141], b: [6623, 6070], side: [-1], long: 7, full: 0.8 }, { a: [6525, 6150], b: [6560, 6070], side: [-1, 1], long: 12, full: 0.28 },
];
const CARS2: P[] = [[6523, 5991], [6585, 6019], [6639, 6032], [6659, 6027], [6682, 5946], [6589, 5908], [6570, 5891]];
/** Plantations: pines in rows. */
const PINES: P[][] = [
  [[6141, 7450], [6282, 7450], [6282, 7409], [6188, 7344], [6123, 7432]], [[6285, 7403], [6312, 7397], [6394, 7215], [6371, 7194], [6329, 7256]], [[6253, 7256], [6300, 7268], [6350, 7191], [6300, 7156], [6247, 7185]], [[6015, 7715], [6150, 7756], [6215, 7650], [6115, 7591]], [[6126, 7591], [6221, 7603], [6268, 7467], [6112, 7452]],
  [[6436, 7122], [6512, 7090], [6540, 7030], [6462, 7020]], [[6475, 7010], [6530, 7030], [6552, 6985], [6540, 6945], [6480, 6975]], [[6610, 6440], [6680, 6480], [6660, 6370], [6620, 6365]], [[6430, 6730], [6500, 6720], [6490, 6690], [6440, 6685]], [[6535, 6720], [6625, 6765], [6625, 6700], [6545, 6680]],
];

export interface Green { palm(x: number, y: number, seed: number): void; tree(x: number, y: number, r: number, kind: "leaf" | "citrus" | "pine" | "cypress" | "bush", seed: number): void; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void }

/** Clears the plantations' ground of the wood the map has there, so that they can be set out in rows. */
export function plantations(paint: Kit["paint"]) { for (const p of PINES) paint(p, C.AIRFIELD, o => o === C.WOODS || o === C.PLOT || o === C.GRASS || o === C.LAWN); }

/** Aircraft and the crews round them, cars, coaches, lights, fences and trees. */
export function airportShapes(kit: Kit & Green & { ring(id: number): P[] | undefined; clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number }, { aero, fences, service }: Site, bridges: { id: number; l: P[] }[]) {
  const { add, box, paint, heightAt, ring, clear, classAt, car, tree, palm, person } = kit, w = wheels(kit, heightAt), at = (p: P, a: number, u: P, c = 0): P => [p[0] + u[0] * a - u[1] * c, p[1] + u[1] * a + u[0] * c];
  const slab = (x: number, y: number) => { const c = classAt(x, y); return c === C.APRON || c === C.AMBER || c === C.SIGNAL || c === C.LINE || c === C.TARMAC || c === C.SHOULDER; };

  // ---- aircraft: at the bridges first, then on the stands further out
  const parked: { p: P; r: number }[] = [];
  const crew = (nose: P, u: P, size: number, s: number, gate: boolean) => {   // tug, belt, stairs, a truck or two, all on the side away from the bridge
    const g = (a: number, c: number): P => at(nose, a * size, u, c * size), on = (p: P, f: () => void) => { if (slab(...p) && clear(...p, 1.2)) f(); }, r = (k: number) => hash(s, k, 880), l: P = [-u[1], u[0]], back: P = [-u[0], -u[1]];
    if (r(1) < 0.6) { const p = g(5.6, 0); on(p, () => w.tractor(...p, back)); }
    if (r(2) < 0.75) { const p = g(-12.6, -5.6); on(p, () => w.loader(...p, l)); } if (r(3) < 0.6) { const p = g(-26.5, -5.4); on(p, () => w.loader(...p, l)); }
    if (r(4) < 0.7) { const p = g(-15, -10); on(p, () => w.train(...p, u, 3 + Math.floor(r(5) * 3), s)); }
    if (r(6) < 0.45) { const p = g(-21, -13); on(p, () => w.fuel(...p, u)); } if (r(7) < 0.5) { const p = g(-7.4, -6.6); on(p, () => w.catering(...p, l, true)); }
    if (!gate && r(8) < 0.8) { const p = g(-6, 6.4); on(p, () => w.stairs(...p, [-l[0], -l[1]])); } if (!gate && r(9) < 0.55) { const p = g(-14, 17); on(p, () => w.apronBus(...p, u)); }
    for (let k = 0; k < 5; k++) if (r(20 + k) < 0.6) { const p = g(3 + r(30 + k) * 9, -5 - k * 2.4); on(p, () => (r(40 + k) < 0.5 ? w.container(...p, u, pick([0xdfe3e4, 0x2f6fae, 0xc9ced1], r(50 + k))) : person(...p, s + k))); }
  };
  const put = (nose: P, u: P, size: number, s: number, home: boolean, gate: boolean) => {
    const mid = at(nose, -19 * size, u);
    parked.push({ p: mid, r: 19 * size });
    if (!near([mid], 45)) return;
    if (gate) for (const q of thick([nose, at(nose, -62, u)], 0.42, false)) paint(q, C.AMBER, o => o === C.APRON);
    airliner(kit, nose, u, heightAt(...mid), size, (home ? domestic : abroad)(hash(s, 863)));
    crew(nose, u, size, s, gate);
  };
  for (const g of gates(aero, bridges)) if (g.taken) put(g.nose, g.u, 1, g.id % 99991, g.nose[1] > 6500, true);
  const JETS: P[] = [[7005, 3985], [7090, 4015], [7280, 4095], [7420, 3780], [7130, 3650]];
  for (const a of aero) if (a.kind === "parking_position" && !a.closed && a.free && lengthOf(a.l) > 14) {
    const l = a.free === "start" ? a.l.toReversed() : a.l, z = l.at(-1)!, v = l.at(-2)!, m = Math.hypot(z[0] - v[0], z[1] - v[1]) || 1, u: P = [(z[0] - v[0]) / m, (z[1] - v[1]) / m], s = a.id % 99991, small = inside(JETS, ...z), size = small ? 0.8 + hash(s, 864) * 0.5 : hash(s, 860) < 0.1 ? 1.5 : 1, mid = at(z, -19 * size, u);
    if (z[0] < 6000 && z[1] < 5100 || hash(s, 862) > (small ? 0.75 : z[1] > 7050 && z[0] < 5700 ? 0.12 : 0.36) || !slab(...mid) || parked.some(q => Math.hypot(q.p[0] - mid[0], q.p[1] - mid[1]) < q.r + (small ? 12 : 21 * size))) continue;
    if (small) { parked.push({ p: at(z, -9, u), r: 11 }); if (near([z], 30)) jet(kit, z, u, heightAt(...z), size, pick([0xf4f4f0, 0x1c3f7a, 0x8a1f2c, 0xc9ced1], hash(s, 865))); }
    else put(z, u, size, s, z[1] > 6500, false);
  }
  /** Is there an aircraft or its crew here? */
  const free = (x: number, y: number, r: number) => slab(x, y) && clear(x, y, r) && !parked.some(q => Math.hypot(q.p[0] - x, q.p[1] - y) < q.r + r);

  // ---- the handlers' yards between the aprons, and vehicles along their roads
  for (const [poly, seed] of [[[[6742, 5290], [6826, 5335], [6872, 5215], [6802, 5165]], 1], [[[6880, 5330], [6990, 5385], [7040, 5290], [6912, 5205]], 2]] as [P[], number][]) if (near(poly, 0)) {
    const p = offset(poly, -4), [cx, cy] = centroid(p);
    paint(poly, C.TARMAC);
    for (let a = -80; a < 80; a += 7.6) for (let c = -80; c < 80; c += 1) {
      const row = Math.round(a / 7.6), k = row * 211 + c + seed * 977, [x, y] = [cx + U[0] * a + N[0] * c, cy + U[1] * a + N[1] * c], kind = hash(row, seed, 890);
      if (!inside(p, x, y) || (c + 80) % (kind < 0.3 ? 15 : 3) || hash(k, 891) > 0.8 || !clear(x, y, 1.6)) continue;
      if (kind < 0.3) w.apronBus(x, y, N, hash(k, 892) < 0.8 ? 0xf4f5f3 : 0xd8232a); else if (kind < 0.52) w.container(x, y, U, pick([0xdfe3e4, 0xb9c1c5, 0x2f6fae], hash(k, 893))); else if (kind < 0.66) w.stairs(x, y, U); else if (kind < 0.8) w.loader(x, y, U); else if (kind < 0.9) w.catering(x, y, U, false); else w.train(x, y, U, 1, k);
    }
  }
  for (const l of service) if (airside(...l[l.length >> 1]) && lengthOf(l) > 60) walk(l, 46, 11, (x, y, dx, dy, d) => {
    const s = Math.round(x * 7 + y * 3 + d), v = hash(s, 894), e = hash(s, 895) < 0.5 ? -1 : 1, px = x + dy * e * 2.2, py = y - dx * e * 2.2, u: P = [dx * e, dy * e];
    if (classAt(px, py) !== C.TARMAC || !clear(px, py, 1.8) || v > 0.5 || !near([[px, py]], -4)) return;
    if (v < 0.14) w.train(px, py, u, 4, s); else if (v < 0.24) w.apronBus(px, py, u); else if (v < 0.3) w.fuel(px, py, u); else if (v < 0.36) w.catering(px, py, u, false); else car(px, py, u, s, 0xf4f4f2);
  });

  // ---- landside: cars in their bays, taxis, coaches in rows
  const rows = (p: P[], u: P, full: number, taxis: boolean, trees: boolean, pitch = 16.6) => {
    const v: P = [-u[1], u[0]], [cx, cy] = centroid(p), rad = Math.max(...p.map(q => Math.hypot(q[0] - cx, q[1] - cy))), inner = offset(p, -1.2);
    for (let row = -Math.ceil(rad / pitch) * pitch; row < rad; row += pitch) for (const k of [0, 5.1]) for (let a = -Math.ceil(rad / 2.6) * 2.6; a < rad; a += 2.6) {
      const [x, y] = [cx + u[0] * a + v[0] * (row + k), cy + u[1] * a + v[1] * (row + k)], s = Math.round(x * 31 + y * 57);
      if (![-2.4, 2.4].every(e => inside(inner, x + v[0] * e, y + v[1] * e) && classAt(x + v[0] * e, y + v[1] * e) === C.PARKING)) continue;
      if (trees && Math.round(a / 2.6) % 5 === 0) { if (!k) tree(x + v[0] * 2.5, y + v[1] * 2.5, 2.1 + hash(s, 896) * 0.7, "leaf", s); continue; }
      for (const e of [-1.3, 1.3]) for (const q of thick([[x + u[0] * e - v[0] * 2.4, y + u[1] * e - v[1] * 2.4], [x + u[0] * e + v[0] * 2.4, y + u[1] * e + v[1] * 2.4]], 0.18, false)) paint(q, C.LINE, o => o === C.PARKING);
      if (hash(s, 13) < full) car(x, y, hash(s, 14) < 0.7 ? v : [-v[0], -v[1]], s, taxis ? 0xf2b01e : undefined);
    }
  };
  for (const [id, { u, full, taxis, trees }] of Object.entries(LOTS)) { const p = ring(Number(id)); if (p && near(p, 0)) rows(p, u, full, !!taxis, !!trees); }
  if (near(CARS2, 0)) { paint(CARS2, C.PARKING, o => o === C.ASPHALT || o === C.TARMAC || o === C.LINE); rows(CARS2, U, 0.92, false, false, 13.6); }
  for (const { a, b, side, long, full } of BUS_ROWS) if (near([a, b], 20)) {
    if (side.length > 1) for (const q of thick([a, b], 4.4, false)) paint(q, C.PAVE);
    walk([a, b], long < 9 ? 3 : 3.7, 2, (x, y, dx, dy, d) => { for (const e of side) {
      const s = Math.round(x * 5 + y * 11 + e), o = long / 2 + 3, p: P = [x + dy * e * o, y - dx * e * o], u: P = [-dy * e, dx * e];
      if (hash(s, 897) < full && clear(...p, 1.4)) w.coach(...p, u, long + (long < 9 && hash(s, 898) < 0.12 ? 5 : 0), hash(s, 899) < 0.86 ? 0xf6f6f3 : pick([0x2d3238, 0xb9bec1, 0x2f6fae, 0xe85d1c], hash(s, 900)));
      if (side.length > 1 && Math.round(d / 3) % 6 === 0 && e > 0) palm(x, y, s);
      if (hash(s, 901) < 0.3) person(x + dx, y + dy, s);
    } });
  }
  // cabs waiting outside arrivals, and whoever stops at the kerb
  for (const [a, b, cab] of [[[6040, 7018], [6060, 6966], 1], [[6054, 6964], [6106, 6850], 0.25], [[5936, 7300], [5985, 7190], 0.1], [[5880, 7420], [5930, 7310], 0.05]] as [P, P, number][]) if (near([a, b], 0)) walk([a, b], 5.6, 1, (x, y, dx, dy, d) => { const s = Math.round(x * 3 + d); if (classAt(x, y) === C.TARMAC && hash(s, 908) < 0.35 + cab * 0.5) car(x, y, [dx, dy], s, hash(s, 909) < cab ? 0xf2b01e : undefined); });
  // the ranks before Terminal 2: five islands, taxis and hotel cars between them
  if (near([[6640, 5880]], 130)) for (let k = 0; k < 5; k++) {
    const a: P = [6568 + k * 4.8, 5873 - k * 11.4], b: P = [6720 + k * 4.6, 5915 - k * 10.4];
    for (const q of thick([a, b], 2.6, false)) paint(q, C.PAVE);
    walk([a, b], 5.4, 4, (x, y, dx, dy, d) => { for (const e of [-1, 1]) { const s = Math.round(d) * 7 + k * 91 + e; if (hash(s, 902) < 0.6) car(x - dy * e * 2.6, y + dx * e * 2.6, [dx, dy], s, hash(s, 903) < 0.22 ? 0xf2b01e : undefined); } if (hash(k * 50 + d, 904) < 0.55) person(x, y, Math.round(d) + k * 40); });
  }

  // ---- lights: masts over the aprons, white points along the runways
  const mast = (x: number, y: number, [dx, dy]: P) => {
    if (!near([[x, y]], 44) || !free(x, y, 1.6)) return;
    const b = heightAt(x, y);
    add({ k: "lathe", x, y, prof: [[b, 0.55], [b + 1, 0.5], [b + 28, 0.24]], tex: 0, c: 0xd3d8da, seed: 1 }); box(x, y, [dx, dy], 5, 1, b + 27.4, b + 28.4, { wc: 0xdfe3e4, rc: 0xf4f4f0 }); box(x, y, [-dy, dx], 5, 1, b + 27.4, b + 28.4, { wc: 0xdfe3e4, rc: 0xf4f4f0 }); add({ k: "lamp", x, y, b, h: 28, warm: false });
  };
  for (const a of aero) if (a.kind === "apron" && a.closed) { const p = offset(area(a.l) < 0 ? a.l.toReversed() : a.l, -5); walk([...p, p[0]], 92, 30, (x, y, dx, dy) => mast(x, y, [dx, dy])); }
  for (const r of aero) if (r.kind === "runway" && CIVIL.includes(r.id)) { const [a, z] = [r.l[0], r.l.at(-1)!], m = lengthOf(r.l), n: P = [-(z[1] - a[1]) / m, (z[0] - a[0]) / m]; walk(r.l, 60, 0, (x, y) => { for (const d of [-25, 25]) { const px = x + n[0] * d, py = y + n[1] * d; if (near([[px, py]], 0)) add({ k: "lamp", x: px, y: py, b: heightAt(px, py), h: 0.7, warm: false }); } }); }

  // ---- the fence: a low wall, posts leaning out at the top, wires between them; a stretch at a time, broken where a road goes through
  const through = new Set<number>([C.ASPHALT, C.LINE, C.PATH, C.TARMAC, C.PARKING, C.BALLAST, C.RAIL, C.SIDEWALK, 255]);
  for (const l of fences) walk(l, 3, 1.5, (x, y, dx, dy, d) => {
    if (!near([[x, y]], 0) || through.has(classAt(x, y))) return;
    const b = heightAt(x, y);
    box(x, y, [dx, dy], 3.05, 0.25, b - 0.4, b + 0.55, { wc: 0xc9c4ba, rc: 0xdedace });
    box(x, y, [dx, dy], 0.14, 0.14, b, b + 2.7, { wc: 0x9aa39c, rc: 0xb9c1c5 });
    for (const z of [1.15, 1.8, 2.5]) box(x, y, [dx, dy], 3.05, 0.05, b + z, b + z + 0.09, { wc: 0xa9b3ac, rc: 0xc3cbc6, airy: true });
    if (Math.round(d / 3) % 30 === 0) box(x, y, [dx, dy], 0.9, 0.06, b + 1.5, b + 2.1, { wc: 0xc8372d, rc: 0xc8372d });   // a warning
  });

  // ---- trees in rows, and the avenue's
  for (const p of PINES) if (near(p, 0)) { const [cx, cy] = centroid(p); for (let a = -120; a < 120; a += 5.6) for (let c = -120; c < 120; c += 5.6) { const x = cx + U[0] * a + N[0] * c, y = cy + U[1] * a + N[1] * c, s = Math.round(x * 10 + y * 7); if (inside(p, x, y) && hash(s, 905) < 0.94) tree(x, y, 2 + hash(s, 906) * 0.6, "pine", s); } }
  const row = (l: P[], step: number, r: number, kind: "leaf" | "pine" | "palm" | "cypress") => { if (near(l, 0)) walk(l, step, 1, (x, y, _x, _y, d) => { const s = Math.round(d) * 13 + Math.round(l[0][0]); if (kind === "palm") palm(x, y, s); else tree(x, y, r + hash(s, 907) * 0.6, kind, s); }); };
  row([[6594, 5896], [6711, 5936]], 4.2, 2.6, "leaf"); row([[6489, 5994], [6532, 5890]], 5, 1.8, "leaf"); row([[5985, 7090], [6012, 7030], [6040, 6985]], 5, 2.8, "leaf"); row([[5762, 7990], [5748, 7905]], 8, 1.7, "leaf"); row([[6120, 7060], [6163, 6965]], 9, 1.8, "leaf"); row([[6705, 6082], [6757, 6030]], 7, 1.6, "palm"); row([[6668, 6096], [6722, 6100]], 7, 1.6, "palm"); row([[6100, 7190], [6030, 7215]], 6, 1.6, "palm"); row([[6200, 6860], [6300, 6905]], 7, 1.8, "leaf"); row([[5810, 7970], [5835, 7845], [5905, 7700]], 6.5, 2, "leaf");
}

/** Which bridge serves which aircraft: at the round piers the map's lines lead up to the bridges' ends, at the long ones they were measured. */
const GATES: Record<number, { u: P; nose?: P }> = {
  1424992231: { u: WEST }, 1424992233: { u: WEST }, 1424992236: { u: WEST }, 1424992238: { u: WEST }, 1424992240: { u: WEST }, 1424992242: { u: WEST }, 1424992244: { u: [-0.64, 0.77] }, 1424992243: { u: [-0.33, 0.944], nose: [6968, 5632] }, 1424992245: { u: [-0.989, 0.148], nose: [7018, 5682] },
  1424996761: { u: N }, 1424996763: { u: N }, 1424996765: { u: N }, 1424996767: { u: N }, 1424996768: { u: N, nose: [6046, 6625] },
};
const EMPTY = new Set([1424992231, 1424996763, 1424996767]);   // nobody at these; Terminal 1 has been closed since October 2025, and two that wait there are all it has
export function gates(aero: Aero[], bridges: { id: number; l: P[] }[]) {
  const stands = aero.filter(a => a.kind === "parking_position" && !a.closed), out: { id: number; nose: P; u: P; door: P; taken: boolean }[] = [];
  for (const { id, l } of bridges) {
    const known = GATES[id], end = l.at(-1)!;
    if (known) { const nose = known.nose ?? noseFor(end, known.u); out.push({ id, nose, u: known.u, door: doorOf(nose, known.u), taken: !EMPTY.has(id) }); continue; }
    // the line whose way in ends where the bridge does
    for (const e of [end, l[0]]) {
      const s = stands.find(a => a.l.some((q, i) => i > 0 && Math.hypot(q[0] - e[0], q[1] - e[1]) < 1.5));
      if (!s) continue;
      const i = s.l.findIndex((q, k) => k > 0 && Math.hypot(q[0] - e[0], q[1] - e[1]) < 1.5), a = s.l[i - 1], m = Math.hypot(s.l[i][0] - a[0], s.l[i][1] - a[1]), u: P = [(s.l[i][0] - a[0]) / m, (s.l[i][1] - a[1]) / m], nose = at2(s.l[i], 5.4, u), first = e[1] > 7150;
      if (!out.some(g => Math.hypot(g.nose[0] - 19 * g.u[0] - nose[0] + 19 * u[0], g.nose[1] - 19 * g.u[1] - nose[1] + 19 * u[1]) < 39)) out.push({ id, nose, u, door: doorOf(nose, u), taken: hash(id % 9973, 910) < (first ? 0.16 : 0.92) });
      break;
    }
  }
  return out;
}
const at2 = (p: P, a: number, u: P): P => [p[0] + u[0] * a, p[1] + u[1] * a];
