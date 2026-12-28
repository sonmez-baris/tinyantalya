// Dumlupınar Bulvarı from the great roundabout by the coach station to the sea, five kilometres measured on satellite images
// straightened along the middle, and as the street shows it. `s` runs from the roundabout to the sea; `d` is how far to the left
// of the middle: the side that drives back to the north is positive. The crossing at Migros is drawn in bulvar.ts.
import { builder, type Kit } from "./build.ts";
import type { Wide } from "./bulvar.ts";
import { type Deck, hider } from "./flyover.ts";
import { along, between, type Follower, follow, parallel, rounded } from "./follow.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y, TH, TW } from "./geo.ts";
import { clamp, disc, hash, inside, smooth, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Prism, Roof, Wall } from "./shapes.ts";
import { seen, seenSoil } from "./soil.ts";
import { measured } from "./measured.ts";

type Row = number[];
const HERE = GX < -2700 && GX + SPAN_X > -5320 && GY < 2200 && GY + SPAN_Y > -2620;
/** OpenStreetMap ways, head to tail: south along the right, and back. */
const OUT = [985622109, 985622110, 705091747, 970679370, 970679379, 82226852, 1565320424, 1178065459, 985617488, 600969532, 82238048, 600969531, 985617485, 600969530, 963337308, 985631322, 963337310, 600969527, 987706571, 1329461918, 598987021];
const BACK = [119237292, 1329462264, 82238050, 675662294, 675662287, 598987019, 987706564, 963337312, 985617483, 996687606, 963337311, 996687607, 82238026, 600969536, 600969535, 600969537, 82238029, 985617493, 705091746, 985622113, 987706560];
/** Those that belong to the crossing at Migros. */
const CROSSING = new Set([600969527, 82238050, 675662294, 675662287]), GAP: P = [4005, 4345];
const isOut = new Set(OUT.filter(id => !CROSSING.has(id))), isBack = new Set(BACK.filter(id => !CROSSING.has(id)));

/** [s, outer kerb of the way north, its inner one, inner kerb of the way south, its outer one]. */
const ROAD: Row[] = [
  [26, 33, 28.4, -20.4, -32], [50, 32.6, 20.4, -14.2, -28.6], [60, 30.5, 18.3, -12.3, -26.5], [75, 28.5, 14.6, -10.1, -24.2], [100, 25.4, 11.8, -7.8, -20.9], [125, 24.2, 11.4, -7.1, -20.6], [150, 23, 11.4, -7.1, -20.5], [200, 23.3, 12.4, -7.9, -20.3], [250, 25.4, 13.5, -8.5, -19.9], [300, 26.4, 14.1, -9.5, -20.8], [325, 25.6, 13.9, -9.5, -20.9], [350, 23.9, 13.5, -9.2, -20.8], [400, 23.4, 13.2, -8.7, -20.3], [449, 22.7, 13.1, -8.6, -20.3], [456, 22.6, 13, -8.7, -23.5], [480, 22, 12.4, -9.4, -24.6], [500, 21.5, 11.3, -10.5, -25.5], [520, 21.1, 10, -11.3, -24.3], [550, 20.9, 9.4, -11, -22.4], [600, 20.6, 9.5, -10.1, -21.2], [650, 20.5, 9.6, -9.6, -20.5], [679, 20.5, 9.6, -9.5, -20.4], [692, 20.5, 9.6, -9.5, -23.5], [725, 20.5, 9.7, -9.5, -23.7], [750, 20.8, 10.1, -9.5, -24], [790, 21.8, 10.3, -9.5, -24.2], [800, 22, 10.3, -9.5, -20.6],
  [828, 22, 10.2, -9.4, -20.4], [863, 23, 10.2, -8.4, -19.8], [900, 21.4, 9.6, -8.4, -19.8], [950, 20.5, 8.5, -8.9, -20.3], [1000, 20.4, 8.2, -9.6, -20.9], [1050, 20.3, 7.9, -10.1, -21.3], [1080, 20, 7.7, -10.5, -21.5], [1105, 19.1, 7.4, -10.9, -21.8], [1150, 18.7, 7.1, -11.5, -22.3], [1200, 18.4, 6.5, -12.2, -22.9], [1255, 16.9, 6.2, -12.4, -23.5], [1300, 18.3, 6.9, -12.5, -23.7], [1350, 18.4, 7.3, -13, -24], [1400, 18.9, 6.9, -12.5, -23.4], [1450, 18.7, 6.3, -12.2, -23.4], [1500, 18.5, 6.5, -12.5, -23.6], [1550, 19, 6.9, -12.3, -24], [1600, 19.3, 7.2, -12, -24.2], [1650, 19.3, 7.2, -12, -24.1], [1700, 18.2, 6.5, -11.6, -23.8], [1750, 17.7, 6, -11, -23.5], [1800, 18.2, 6.2, -10.5, -22.6], [1850, 19.5, 6.5, -10.2, -21.1], [1900, 19.2, 6.5, -10.4, -20.6], [1945, 19.2, 7.1, -9.4, -20.6], [1952, 23.5, 7.3, -9.1, -20.3], [1975, 24, 8.2, -8.4, -20.1],
  [2000, 24.2, 8.7, -7.8, -20.1], [2050, 25.1, 9, -7.6, -20.5], [2100, 25.3, 9.4, -7.2, -21], [2150, 25.6, 9.9, -6.8, -20.3], [2200, 24.5, 10.8, -5.7, -20], [2250, 24.4, 11.3, -5.1, -20], [2285, 24.2, 10.9, -5.2, -19.8], [2300, 23.3, 10.5, -5.3, -19.7], [2340, 23, 10.2, -6.5, -20], [2382, 23, 9.8, -6, -20.4], [2430, 22.8, 9.7, -6.2, -20.5], [2450, 22.6, 9.5, -6.5, -19.4], [2500, 24, 8.7, -6.9, -18.8], [2520, 24.4, 8.5, -7.4, -19.2], [2550, 24.9, 8.7, -7.6, -19.6], [2575, 25.1, 9.1, -7.6, -20.7], [2600, 25.4, 9.5, -7.6, -21], [2630, 27.2, 9.6, -7.5, -21.4], [2650, 29.3, 9.6, -7.5, -21.5], [2662, 29.9, 9.7, -7.5, -21.4], [2685, 27.6, 9.9, -7.5, -21.1], [2705, 25.8, 10, -7.5, -21], [2750, 25.4, 10.2, -7.6, -20.6], [2800, 26.2, 9.9, -8, -20.6], [2850, 25.5, 9.8, -8, -21.6], [2880, 25.4, 9.6, -8, -22.2], [2905, 25.5, 9.6, -8.1, -21.7], [2930, 23.6, 9.6, -8.3, -21.6], [2960, 22.2, 9.4, -8.7, -21.7],
  [3000, 21.5, 8.7, -9.6, -22.4], [3045, 21.3, 8.2, -11.3, -23.5], [3100, 20.7, 7.6, -11.7, -24.2], [3150, 20.4, 7.3, -12.2, -24.7], [3200, 20.1, 7.6, -12.5, -24.5], [3240, 19.9, 7.8, -12.8, -24.4], [3590, 19.9, 7.8, -12.6, -24.4], [3650, 19.9, 7.6, -11.9, -24.5], [3690, 19.9, 7.8, -11.6, -24.5], [3725, 20, 9.2, -11.3, -24.5], [3750, 20, 9.5, -11.1, -24.5], [3800, 20.3, 9.8, -10.9, -24.5], [3822, 20.5, 9.9, -10.9, -24.5], [3840, 23.6, 10, -10.9, -24.6], [3860, 24.5, 10.1, -10.9, -24.6], [3900, 24.2, 10.2, -10.9, -24.6], [3950, 24.6, 9.5, -11, -24.6], [4000, 25.8, 8.2, -10.6, -25], [4046, 29, 9.4, -10, -25],
  [4330, 19.5, 13.5, -10.6, -21.6], [4350, 16.3, 10.8, -11, -22.2], [4370, 14.7, 9, -11.5, -21.4], [4390, 14.6, 10.2, -12, -20.7], [4400, 15.2, 10, -12.2, -20.4], [4425, 15.3, 9.8, -11.9, -20.4], [4450, 15.4, 9.6, -11.5, -21.3], [4470, 15.6, 9.7, -11.2, -22.2], [4480, 15.7, 9.8, -11, -20.1], [4500, 15.8, 9.9, -10.7, -18.7], [4540, 16.7, 10.2, -10, -17.3], [4565, 18.6, 10.6, -9.5, -17], [4580, 19.5, 11.3, -8.8, -16.5], [4600, 19, 11, -9.2, -16], [4650, 17.7, 9, -8.9, -16.1], [4680, 17.4, 6.8, -8.7, -16.3], [4700, 16.9, 6.9, -8.2, -16.3], [4708, 14.5, 7.1, -8.2, -16.2], [4740, 14.5, 7.4, -8.5, -16.4], [4800, 14.5, 7.4, -8.3, -16.5], [4838, 14.5, 7, -8.1, -16.5], [4843, 17.8, 6.8, -8, -16.5], [4871, 17.8, 6.6, -7.6, -16.4], [4876, 14.5, 6.5, -7.4, -14], [4900, 14.5, 6.3, -6.9, -13.7], [4952, 14.5, 6.7, -7.4, -13.8],
];
const FIRST = ROAD[0][0], LONG = ROAD.at(-1)![0];
/** ROAD at every metre: it is asked for a lot. */
const EDGES = Array.from({ length: LONG + 1 }, (_, s) => [0, 1, 2, 3, 4].map(k => (k ? along(ROAD, s, k) : s)));
const edge = (s: number, k: number) => { const v = clamp(s, FIRST, LONG - 0.001), i = v | 0; return EDGES[i][k] + (EDGES[i + 1][k] - EDGES[i][k]) * (v - i); };
const eo = (s: number) => edge(s, 1), ei = (s: number) => edge(s, 2), wi = (s: number) => edge(s, 3), wo = (s: number) => edge(s, 4);
/** Stretches with lanes painted, and the junctions in between where the median stops. */
const PARTS: P[] = [[FIRST, 825], [863, GAP[0]], [GAP[1], 4566], [4580, LONG]], OPEN: P[] = [[825, 863], [4566, 4580]];
/** Lanes on a side: four up to the hospital's bridge and before the Migros crossing, fewer near the sea. */
const lanes = (s: number, side: number) => s > GAP[1] - 20 ? (side > 0 && s < 4566 ? 1 : 2) : side > 0 ? (s > 3835 ? 4 : 3) : s > 2562 && s < 2903 ? 4 : 3;
/** Where a line between two lanes runs, counted from the median. */
const between3 = (s: number, side: number, k: number, n = lanes(s, side)) => { const i = side > 0 ? ei(s) : wi(s), o = side > 0 ? eo(s) : wo(s), w = Math.min(n === 4 ? 3.35 : 3.6, (Math.abs(o - i) - 0.8) / n); return i + side * (0.55 + k * w); };

// ---- the streets beside it ---------------------------------------------------------------------------------------
/** Ways that belong together, how wide they are, whether cars go one way only, and [s, d] of the middle where it was measured. */
const STREETS: { ids: number[]; w: number; one?: boolean; rows: P[] }[] = [
  { ids: [970679371], w: 6.6, one: true, rows: [[121, -19.4], [140, -24.4], [156, -28.6], [174, -31.2], [211, -31.5]] },
  { ids: [985617498, 1565320446, 722090478, 1565320422, 1565320423, 1094368132], w: 11.2, rows: [[211, -31.6], [250, -32.6], [300, -33.2], [440, -33.6], [480, -35.4], [510, -37.2], [790, -36.6], [812, -36.8]] },
  { ids: [1094368130, 209348254], w: 10.2, rows: [[895, -36], [980, -36.4], [1050, -37.5], [1200, -38.5], [1300, -39.2], [1650, -39.3], [1730, -38], [1760, -37], [1830, -35], [1853, -31.6], [1866, -27]] },
  { ids: [970679383], w: 8.8, one: true, rows: [[2745, -33.8], [2800, -33.8], [2900, -35.4], [3000, -36], [3100, -36.3], [3200, -36.5], [3284, -35.4]] },
  { ids: [985631321], w: 7, one: true, rows: [[3422, -34], [3450, -35.5], [3550, -36.4], [3761, -36.4]] }, { ids: [127494302], w: 7, one: true, rows: [[3761, -36.4], [3900, -36.8], [3980, -37]] },
  { ids: [228248216], w: 8.8, rows: [[352, 45.4], [420, 44.4], [500, 42.4], [700, 42], [800, 43.2]] },
  { ids: [1094368121], w: 10, rows: [[985, 40.8], [1055, 39], [1139, 38]] }, { ids: [985617492], w: 10.4, rows: [[1139, 38], [1200, 37], [1300, 35.7], [1450, 35], [1600, 34.1], [1720, 34.8], [1770, 36.4], [1780, 37]] },
  { ids: [985617486], w: 7.4, one: true, rows: [[1960, 41.4], [2000, 43], [2145, 44]] }, { ids: [205369760], w: 7.8, one: true, rows: [] },
  { ids: [985617482], w: 8.8, one: true, rows: [[2802, 37], [2850, 36.2], [2965, 36.4]] }, { ids: [970679380], w: 9.4, one: true, rows: [[2965, 36.4], [3000, 34.6], [3200, 34.6], [3288, 35.5]] },
  { ids: [91761580], w: 8.2, one: true, rows: [[3426, 34], [3480, 33.5], [3550, 34], [3745, 34.6]] }, { ids: [987706563], w: 7.6, one: true, rows: [[3745, 34.6], [3800, 36.7], [3908, 36.5]] }, { ids: [600969524], w: 8, one: true, rows: [[3910, 36.5], [3998, 37.6]] },
  { ids: [337183368], w: 9.6, rows: [[4597, -28.6], [4643, -28.6]] }, { ids: [561938959], w: 5.8, rows: [] },
];
const streetOf = new Map(STREETS.flatMap(s => s.ids.map(id => [id, s] as const)));
export const isDumlupinar = (id: number) => isOut.has(id) || isBack.has(id) || streetOf.has(id);

export interface Dum extends Follower {
  /** Whether a point lies in the strip that is drawn here: the road, what is beside it and the first rows of buildings. */
  zone(x: number, y: number): boolean;
  /** Whether `s` is near the section being drawn. */
  here(s: number): boolean;
  /** A line of the tram moved to where its rails are. */
  rail(id: number, p: P[]): P[];
  outlines: P[][];
}
/** How far that strip reaches to either side: [s, d]. */
const WEST: P[] = [[520, -150], [830, -150], [870, -150], [1500, -150], [2170, -120], [2215, -60], [2330, -60], [2390, -120], [2540, -58], [2560, -46], [4005, -46]];
const EAST: P[] = [[4005, 48], [3910, 50], [3890, 112], [3400, 112], [3395, 60], [3300, 60], [3290, 130], [2790, 130], [2760, 46], [2500, 55], [2480, 110], [2350, 110], [2340, 60], [2220, 64], [2200, 60], [1970, 60], [1950, 180], [1840, 180], [1840, 246], [1520, 246], [1470, 170], [1230, 160], [1130, 240], [880, 240], [872, 150], [540, 150], [500, 170], [300, 190], [290, 262], [50, 262]];
const TERMINAL: P[] = [[-4706, 2010], [-4750, 2024], [-4748, 2080], [-4766, 2116], [-4800, 2136], [-4850, 2134], [-4884, 2110], [-4902, 2070], [-4902, 2040], [-4960, 2076], [-5035, 2082], [-5110, 2064], [-5243, 2044], [-5228, 1960], [-5222, 1900], [-5206, 1740], [-5196, 1660], [-5186, 1536]];
const SHORE: P[][] = [[[4345, -46], [4480, -50], [4500, -60], [4640, -60], [4650, -175], [4940, -175], [4985, -48]], [[4985, 24], [4850, 50], [4700, 52], [4690, 130], [4575, 130], [4560, 24], [4345, 24]]];

export function layDumlupinar(line: (id: number) => P[]): Dum {
  const axis = follow(between(OUT.flatMap(line), BACK.flatMap(line)), 64), { at } = axis, edge = (t: P[]) => t.slice(1).flatMap((b, i): P[] => { const a = t[i], n = Math.max(1, Math.ceil(Math.abs(b[0] - a[0]) / 20)); return Array.from({ length: n }, (_, j) => at(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n)); }).concat([at(...t.at(-1)!)]);
  // how far off the middle the map has the tram's two tracks, at every metre
  const drawn = !HERE ? [] : MAIN.map(id => { const d: number[] = []; walk(line(id), 0.7, 0, (x, y) => { const q = axis.sd(x, y); if (q && Math.abs(q[1]) < 14) d[Math.round(q[0])] = q[1]; }); return d; });
  const rail = (id: number, p: P[]): P[] => {
    if (!HERE) return p; const down = DOWNWARD[id], out: P[] = [];
    if (down) { const back = (axis.sd(...p[0])?.[0] ?? 0) > (axis.sd(...p.at(-1)!)?.[0] ?? 0); for (let s = down[0][0]; s < down.at(-1)![0]; s += 4) out.push(at(s, along(down, s, 1))); out.push(at(...down.at(-1)!)); return back ? out.reverse() : out; }
    if (!p.some(q => { const v = axis.sd(...q); return v && v[0] > 540 && v[0] < 3330 && Math.abs(v[1]) < 14; })) return p;
    const move = (x: number, y: number) => { const q = axis.sd(x, y), s = q ? Math.round(q[0]) : 0, [w, e] = [drawn[0][s], drawn[1][s]]; if (!q || s < 540 || s > 3330 || Math.abs(q[1]) > 14 || w === undefined || e === undefined) { out.push([x, y]); return; } const t = (q[1] - w) / (e - w), W = along(RAILWAY, q[0], 1), to = W + t * (along(RAILWAY, q[0], 2) - W); out.push(at(q[0], q[1] + (to - q[1]) * (1 - smooth(3290, 3325, q[0])))); };
    walk(p, 3, 0, move); move(...p.at(-1)!); return out;
  };
  const outlines = [[...TERMINAL, ...edge(WEST), ...edge(EAST)], [...edge(SHORE[0]), ...edge(SHORE[1])]];
  return {
    ...axis, rail, outlines, zone: (x, y) => HERE && x > -5250 && x < -2850 && y < 2140 && y > -2560 && outlines.some(p => inside(p, x, y)),
    here: s => { if (!HERE) return false; const [x, y] = at(s, 0); return x > GX - 80 && x < GX + SPAN_X + 80 && y > GY - 80 && y < GY + SPAN_Y + 80; },
  };
}

/** One of its ways, or of the streets beside it, on its real line with the lanes cars keep to. */
export function dumlupinarRoad(id: number, p: P[], dum: Dum): Wide {
  const street = streetOf.get(id), shift = (l: P[], o: number) => l.map((q, i): P => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / n) * o, q[1] + ((b[0] - a[0]) / n) * o]; });
  if (street) {
    const rows = street.rows, on = p.map(q => dum.sd(...q)?.[0]).filter(s => s !== undefined), a = Math.max(rows[0]?.[0] ?? 0, Math.min(...on)), b = Math.min(rows.at(-1)?.[0] ?? 0, Math.max(...on));
    const l = b - a > 4 ? parallel(p, [[a, along(rows, a, 1)], ...rows.filter(r => r[0] > a + 1 && r[0] < b - 1), [b, along(rows, b, 1)]], dum, 58) : p, way = rounded(l, 1);
    if (street.one) return { p: way, width: street.w, half: street.w / 2 + 0.4, tracks: street.w > 6.8 ? [shift(way, 1.75), shift(way, -1.75)] : [way] };
    return { p: way, width: street.w, half: street.w / 2 + 0.4, lanes: [() => 1.9, () => 1.9] };
  }
  const side = isOut.has(id) ? -1 : 1, ends = p.map(q => dum.sd(...q)), far = (q: P | undefined) => !q || q[0] < FIRST || q[0] > LONG - 2 || Math.abs(q[1]) > 44, first = ends.findIndex(q => !far(q)), last = ends.findLastIndex(q => !far(q));
  const a = first > 0 ? clamp(ends[first]![0], FIRST, LONG) : clamp(ends[0]![0], FIRST, LONG), b = clamp(ends[last]![0], FIRST, LONG), n = Math.max(2, Math.ceil(Math.abs(b - a) / 4)), every = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), [o, i] = side > 0 ? [1, 2] : [4, 3];
  const wide = every.map(s => Math.abs(edge(s, o) - edge(s, i))), mid = (a + b) / 2, count = Math.min(3, lanes(mid, side)), all = (d: (s: number) => number, k: number): P[] => [...shift(p.slice(0, first), k), ...every.map(s => dum.at(s, d(s))), ...shift(p.slice(last + 1), k)];
  return { p: all(s => (edge(s, o) + edge(s, i)) / 2, 0), width: Math.min(...wide), half: Math.max(...wide) / 2 + 0.3, tracks: Array.from({ length: count }, (_, k) => all(s => between3(s, side, k + 0.5, count), ((count - 1) / 2 - k) * 3.4)) };
}

// ---- the viaduct over Meltem Bulvarı ------------------------------------------------------------------------------
/** Where its walled ramps start and end, where the open spans begin and end, and how high it is. */
const FROM = 2950, TO = 3772, SPAN = [3138, 3584], HIGH = 6.9;
const up = (s: number) => HIGH * smooth(FROM, SPAN[0] + 34, s) * (1 - smooth(SPAN[1] - 34, TO, s));
const DECKS = new Set([600969530, 963337308, 985631322, 985617483, 963337312, 987706564]);
/** A viaduct as the rest of the map sees it. */
export interface Lift {
  decks: Deck[];
  /** How high it runs at `s`. */
  level(s: number): number;
  carries(id: number): boolean;
  /** Under one of its decks or their girders. */
  below(x: number, y: number): boolean;
  decked(x: number, y: number): boolean;
  /** Is this spot of a road up on it? */
  up(x: number, y: number): boolean;
  /** Under it or right beside it, its ramps too. */
  beside(x: number, y: number): boolean;
}
/** Lifts the ground under its two halves, straight up at the edges. */
export function liftDumlupinar(ter: Float32Array, dum: Dum): Lift | undefined {
  if (![FROM, 3150, 3350, 3550, TO].some(dum.here)) return;
  const was = ter.slice(), covered = new Uint8Array(TW * TH), cell = ([x, y]: P) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix < 0 || iy < 0 || ix >= TW || iy >= TH ? -1 : iy * TW + ix; };
  const from = FROM - 40, ground = Array.from({ length: TO - FROM + 81 }, (_, i) => { const [x, y] = dum.at(from + i, 0); return was[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)]; });
  const base = ground.map((_, i) => { const a = Math.max(0, i - 40), b = Math.min(ground.length, i + 41); let sum = 0; for (let k = a; k < b; k++) sum += ground[k]; return sum / (b - a); }), level = (s: number) => base[clamp(Math.round(s - from), 0, base.length - 1)] + up(s);
  for (let s = FROM; s < TO; s += 0.5) if (up(s) > 0.04) for (const [a, b] of [[wo(s) - 0.4, wi(s) + 0.4], [ei(s) - 0.4, eo(s) + 0.4]]) for (let d = a; d <= b; d += 0.5) { const j = cell(dum.at(s, d)); if (j < 0) continue; const f = 0.5 + smooth(0.02, 0.6, up(s)) * 0.5; ter[j] += (level(s) - ter[j]) * f; if (s > SPAN[0] && s < SPAN[1]) covered[j] = 1; }
  const decks = [[1, 2], [3, 4]].map(([a, b]): Deck => ({ p: Array.from({ length: SPAN[1] - SPAN[0] + 1 }, (_, i) => dum.at(SPAN[0] + i, (edge(SPAN[0] + i, a) + edge(SPAN[0] + i, b)) / 2)), half: 6.2, high: s => level(SPAN[0] + s) }));
  const hidden = hider(covered, ter), on = (s: number, d: number, by: number) => (d < eo(s) + by && d > ei(s) - by) || (d < wi(s) + by && d > wo(s) - by);
  return {
    decks, level, carries: (id: number) => DECKS.has(id),
    below: (x: number, y: number) => { if (hidden(x, y)) return true; const q = dum.sd(x, y), j = cell([x, y]); return !!q && j >= 0 && q[0] > SPAN[0] && q[0] < SPAN[1] && on(...q, 1.8) && ter[j] < level(q[0]) - 2; },
    decked: (x: number, y: number) => { const j = cell([x, y]); return j >= 0 && covered[j] === 1; },
    up: (x: number, y: number) => { const q = dum.sd(x, y); return !!q && q[0] > FROM && q[0] < TO && on(...q, 0) && up(q[0]) > 0.05; },
    beside: (x, y) => { const q = dum.sd(x, y); return !!q && q[0] > FROM && q[0] < TO && q[1] < eo(q[0]) + 6 && q[1] > wo(q[0]) - 6; },
  };
}

// ---- the tram ------------------------------------------------------------------------------------------------------
/** The middle of each of its two tracks as satellites see them: [s, west, east]. OpenStreetMap has them up to three metres off. */
const RAILWAY: Row[] = [
  [548, -3.1, 3.2], [565, -2.8, 2.6], [600, -2.4, 2.4], [670, -2, 2.15], [713, -1.5, 2.25], [760, -1.3, 2.5], [825, -1.1, 2.5], [900, -1.2, 2.35], [950, -2, 1.7], [1000, -2.9, 1], [1100, -3.7, 0], [1160, -4.6, -0.9], [1200, -5, -1.4], [1260, -5.7, -2.3], [1310, -5.3, -1.6], [1380, -4.5, -0.7], [1430, -5, -1.8], [1480, -7.6, -2.7], [1520, -9.7, -1], [1560, -9.2, 1.6], [1600, -7.7, 2.3], [1650, -8.7, 1.8], [1700, -9.2, -1.6], [1750, -5.9, -0.5], [1800, -4.8, -0.1], [1900, -4.7, -0.3], [1950, -2.9, 1.9], [2000, -1.2, 2.9], [2100, -0.8, 3.1], [2200, 0.8, 4.6], [2280, 1.4, 5.1], [2330, 0.7, 4.7], [2400, 0.4, 4.3],
  [2440, 0.3, 4.1], [2500, -1.2, 2.8], [2530, -1.6, 2.5], [2562, -4.8, 4.3], [2585, -4.6, 5.1], [2605, -3.2, 5.6], [2650, -2.8, 6.4], [2700, -2.8, 6.8], [2730, -2.8, 7], [2770, -1.3, 5.3], [2800, -0.6, 3.7], [2850, -1.5, 2.2], [2920, -0.9, 3.2], [2960, -1.1, 3], [3000, -2.2, 1.9], [3040, -3.2, 0.75], [3080, -3.1, 0.3], [3110, -4.9, 1.8], [3140, -6.9, 3.2], [3160, -8.4, 4], [3200, -8.7, 4.6], [3290, -8.7, 4.8]];
/** Those that go down to its tunnels, by their OpenStreetMap ways: [s, d]. */
const DOWNWARD: Record<number, P[]> = {
  970679376: [[198, 6.8], [221, 7.9], [260, 8.6], [320, 9.3], [400, 9.2], [450, 9], [480, 7.9], [500, 6.6], [520, 5.2], [548, 3.2]], 970679372: [[198, 0.4], [221, -1.9], [250, -4.4], [280, -5.5], [320, -5.6], [450, -5.5], [480, -6.2], [505, -7.3], [525, -6.4], [548, -3.1]],
  970679374: [[392, 3.7], [450, 3.3], [480, 2.8], [505, 1.8], [530, 2], [548, 3.2]], 970679373: [[392, 0], [450, 0.3], [480, -0.6], [505, -1.8], [530, -2.6], [548, -3.1]],
};
const MAIN: P = [963340891, 963340892];
/** The two ways up from its tunnels: [tunnel's mouth, the street's level], and the walls on either side: [s, d, d]. */
const CUTS: { a: number; b: number; rows: Row[] }[] = [
  { a: 198, b: 316, rows: [[198, 10.4, 5.2], [221, 10.6, 5.7], [260, 11, 6.3], [316, 11.2, 6.8]] }, { a: 198, b: 316, rows: [[198, 5.2, -2.2], [221, 1, -4.4], [250, -1.6, -8], [280, -3, -12 + 3.4], [316, -3.2, -9.2]] },
  { a: 398, b: 508, rows: [[398, 6.4, -2.6], [450, 6.3, -2.6], [480, 5.2, -3.8], [508, 4, -5.4]] },
];
const FALLEN = 5.4, fallen = (c: { a: number; b: number }, s: number) => FALLEN * (1 - (s - c.a) / (c.b - c.a));
/** Its tunnels' mouths, looking away from them. */
export const dumlupinarMouths = (dum: Dum) => !HERE ? [] : ([[198, 4.1, 13.2], [398, 1.9, 9.6]] as const).map(([s, d, width]) => { const [x, y] = dum.at(s, d), [dx, dy] = dum.way(s); return { x, y, dx, dy, width }; });
/** Stops: [from, to, inner and outer edge of each platform, kiosks]. */
const STATIONS: { s: P; p: P[]; kiosks: P[] }[] = [
  { s: [737, 791], p: [[3.7, 6.7], [-6.8, -3.3]], kiosks: [[801, 5.2], [801, -5], [815, 6.4], [815, -5.2]] }, { s: [1574, 1629], p: [[-5.6, 0.1]], kiosks: [[1556, -3]] },
  { s: [2620, 2677], p: [[-1.5, 4]], kiosks: [[2602, 1]] }, { s: [3198, 3254], p: [[-5.4, 0.9]], kiosks: [[3264, -2.4], [3279, -2.4]] },
];

// ---- the ground ----------------------------------------------------------------------------------------------------
/** Grass between the road and the street beside it, or what lies there instead: [from, to, d there, d at the end, class]. */
const VERGES: Row[] = [
  [186, 335, 26.8, 28.4, C.BRICKS], [335, 829, 31.5, 32, C.LAWN], [862, 905, 40, 38, C.LAWN], [905, 1110, 36, 33, C.LAWN], [1110, 1400, 32.4, 30, C.LAWN], [1400, 1800, 29.5, 29.4, C.LAWN], [1800, 1900, 32, 37, C.LAWN], [1912, 1990, 30, 39, C.LAWN], [1990, 2190, 38.6, 39, C.LAWN], [2190, 2290, 34, 36, C.SHOULDER], [2290, 2340, 44, 50, C.LAWN], [2382, 2500, 60, 40, C.LAWN], [2500, 2630, 35, 38, C.LAWN], [2630, 2745, 43, 40, C.LAWN], [2745, 2945, 32, 31.6, C.LAWN], [2945, 3160, 26, 25.4, C.KORDON], [3160, 3290, 29.6, 30, C.LAWN], [3400, 3500, 26, 26, C.KORDON], [3500, 3665, 24.6, 24.6, C.KORDON], [3665, 3830, 29.6, 31.4, C.LAWN], [3830, 4000, 32, 32.6, C.LAWN],
  [60, 121, -29, -27, C.LAWN], [138, 449, -25.6, -27.4, C.LAWN], [449, 680, -29, -30.6, C.LAWN], [680, 804, -30.6, -30.6, C.LAWN], [804, 829, -31.6, -32, C.BRICKS], [862, 895, -31, -31, C.BRICKS], [895, 975, -30.6, -31, C.LAWN], [975, 1830, -32, -34, C.LAWN], [1830, 1862, -29, -24, C.LAWN], [1895, 1960, -36, -40, C.LAWN], [1965, 2140, -24.6, -25, C.LAWN], [2150, 2212, -26, -34, C.SHOULDER], [2235, 2340, -52, -58, C.LAWN], [2382, 2432, -48, -40, C.LAWN], [2462, 2560, -34, -36, C.LAWN], [2596, 2704, -31.4, -30, C.LAWN], [2704, 2745, -27, -29, C.LAWN], [2745, 2920, -25.4, -25.8, C.KORDON], [2920, 3290, -31, -31.8, C.LAWN], [3400, 3765, -32.4, -32.6, C.LAWN], [3765, 4000, -33, -33, C.LAWN],
];
/** What lies between the two ways: [from, to, class]. */
const MIDDLE: Row[] = [[FIRST, 198, C.LAWN], [198, 825, C.KORDON], [863, 3284, C.KORDON], [3284, 3400, C.LAWN], [3400, 3500, C.LAWN], [3500, GAP[0], C.LAWN], [GAP[1], 4566, C.LAWN], [4580, LONG, C.LAWN]];
/** Strips of gravel along it where nothing was planted: [from, to, side]. */
const BARE: Row[] = [[1652, 1700, 1], [1700, 2004, -1], [2196, 2334, 1], [2384, 2800, 1], [2492, 2618, -1], [3122, 3196, 1], [3122, 3196, -1]];
/** Beds along the median, a slanted plot and two young trees to every one: [from, to, side, how wide]. */
const BEDS: Row[] = [[532, 712, 1, 5.4], [871, 1540, 1, 5], [1548, 1646, 1, 2.4], [1652, 2194, 1, 3.6], [2806, 3118, 1, 3.4], [542, 710, -1, 4.8], [871, 1482, -1, 5], [1546, 1640, -1, 2.4], [2006, 2334, -1, 3.2], [2384, 2490, -1, 3], [2704, 2790, -1, 2.4], [2792, 3118, -1, 4.2]];
/** Winding paths: over the island between the ways down to the tunnel, and through the park under the viaduct. */
const TRAILS: [number, number, P[]][] = [
  [C.KORDON, 2, [[222, 3.6], [240, 3.2], [262, 2], [280, 2.6], [299, -1.4], [305, 1.5], [311, 2.6], [318, -0.6], [325, 1], [333, 3.6], [341, 3.2], [349, -0.6], [358, 3.8], [368, 4.2], [377, 0.2], [383, 0.2], [390, 3], [397, 5]]],
  [C.PLAZA, 1.8, [[3403, 6], [3402, 2], [3404, -5], [3400, -11]]], [C.PLAZA, 1.8, [[3403, 0], [3412, -6], [3424, -11]]], [C.PLAZA, 1.8, [[3421, 6], [3416, -1], [3413, -10]]], [C.ROSE, 1.8, [[3434, 6], [3442, -4], [3446, -11]]], [C.PLAZA, 1.8, [[3452, 5], [3478, -11]]], [C.PLAZA, 1.8, [[3491, 6], [3484, -3], [3480, -11]]], [C.PLAZA, 1.8, [[3496, 6], [3499, -3], [3500, -11]]],
];
/** Oleanders in a dense row: [from, to, d there, d at the end]. */
const HEDGES: Row[] = [[2720, 2905, -26.8, -27.2], [2936, 3180, -27.6, -29.8], [3206, 3288, -30, -30], [3422, 3490, -30, -30.6], [3510, 3764, -30.8, -31], [3818, 3888, -31.4, -31.6], [2806, 2942, 29.4, 29.6], [2962, 3172, 28.6, 27.2], [3216, 3286, 27, 26.8], [3506, 3760, 26.8, 26.8]];
/** Steel rails along the outer kerbs: [from, to, side]; and along the tram's corridor where it leaves the ground. */
const RAILS: Row[] = [[1440, 1864, -1], [2236, 2338, -1], [2386, 2428, -1], [2464, 2556, -1], [2706, 2948, -1], [3774, 3996, -1], [1810, 1896, 1], [1956, 2168, 1], [2290, 2338, 1], [2384, 2626, 1], [2706, 2948, 1], [3774, 3990, 1]], GUARD: P[] = [[200, 828], [864, 1500]];
/** Concrete barriers between a slip road and the road: [from, to, d there, d at the end]. */
const DIVIDERS: Row[] = [[2176, 2284, 20.8, 20.4], [2434, 2482, 19.4, 19], [2162, 2212, -16.2, -16.4], [2234, 2338, -18.4, -18.6], [2462, 2540, -16.4, -16.2]];
/** Zebra crossings, the last with lights as are those at the junction; thin white lines that shake a car awake: [side, s…]. */
const ZEBRAS: Row[] = [[822.6, 1], [822.6, -1], [865.5, 1], [865.5, -1], [4586, 1], [4586, -1]], RUMBLE: Row[] = [[-1, 2553, 2607, 2635, 2662, 2686, 2708, 2727, 2743, 2756, 2767, 2776, 2784], [1, 2988, 2964, 2942, 2923, 2905, 2892, 2881, 2870]];
/** Red bays where buses stop beside the street on the west: [from, to, d, d]. */
const STOPS: Row[] = [[1066, 1082, -42.8, -45.4], [1350, 1368, -44.4, -47], [1600, 1622, -44.6, -47.4], [1806, 1842, -40.4, -43]];
/** Footbridges over all of it: [s and d of one end, and of the other], and stairs beside it: [s at the top, d, along or back, how long]. */
const FOOTBRIDGES: { a: P; b: P; stairs: Row[] }[] = [
  { a: [1521.5, 43.5], b: [1527.5, -29.5], stairs: [[1524, 42.6, 1, 22], [1527, -28.4, -1, 21], [1530, -2.2, 1, 19], [1530, -7.4, 1, 19]] },
  { a: [1901.5, 47], b: [1901.5, -41.5], stairs: [[1903.4, -41, 1, 16], [1899.6, 46, -1, 13]] },
  { a: [2573, 57], b: [2573, -26], stairs: [[2575, 2.2, 1, 19], [2575, -5.4, 1, 19], [2575, -25, 1, 20], [2575, 56, 1, 16]] },
];
/** Signs over the road: [s, side, how far they reach]. */
const GANTRIES: Row[] = [[2035, -1, 14], [2160, -1, 9], [2270, 1, 9], [2452, 1, 10], [2456, -1, 9], [2912, -1, 9], [3735, -1, 9], [3812, 1, 9]];
/** Cars left beside the streets: [from, to, d, 0 along the kerb, 1 slanted, 2 square to it, how many of the places are taken, yellow for taxis]. */
const PARKED: Row[] = [
  [522, 606, 34.8, 2, 0.8], [616, 676, 34.8, 2, 0.75], [328, 456, -37.6, 0, 0.75], [488, 566, -42.2, 0, 0.6], [576, 616, -41.4, 2, 0.9, 0xf0c33c], [619, 638, -41.4, 2, 0.8, 0xf0c33c], [700, 798, -40.6, 0, 0.7], [992, 1060, -41.4, 0, 0.6], [1090, 1340, -42.6, 0, 0.7], [1380, 1590, -43, 0, 0.7], [1160, 1240, 41, 0, 0.6], [1240, 1380, 39.8, 0, 0.6], [1380, 1500, 39.2, 0, 0.6], [1146, 1200, 33.1, 0, 0.5], [1200, 1290, 31.6, 0, 0.5], [1290, 1500, 30.9, 0, 0.5],
  [1979, 2108, -27.6, 2, 0.8], [1972, 2104, -37.4, 2, 0.75], [2576, 2600, -36, 2, 0.8, 0xf0c33c], [2612, 2700, -39.4, 0, 0.7],
  [4732, 4860, -19.2, 1, 0.85], [4784, 4872, -28, 2, 0.7], [4770, 4872, -38.6, 2, 0.6], [4722, 4800, -43.4, 2, 0.45], [4712, 4730, -25, 2, 0.2], [4712, 4850, 31.4, 2, 0.7], [4716, 4850, 43.6, 2, 0.6], [4600, 4642, -31.6, 0, 0.6],
];

/** The great roundabout: its ring of four lanes, and a fountain among four curved arms of green. */
const ROUND: P = [-4822.5, 2054];

const HARD = new Set<number>([C.ASPHALT, C.LINE, C.BALLAST, C.RAIL, C.PARKING, C.SEA, C.RIVER, C.POND, C.WATER, C.PORTAL]), soft = (o: number) => !HARD.has(o), tarmac = (o: number) => o === C.ASPHALT;
const ground = await seen("dumlupinar-ground.png", -5260, 2160, 2340, HERE);
/** Lawns and bare ground as satellites see them, but what is mown between the kerbs and round the fountain stays green. After the yards are laid out. */
export function dumlupinarSoil(cls: Uint8Array, dum: Dum, paint: Kit["paint"], coastAt: (x: number, y: number) => number) {
  if (!HERE) return;
  for (const p of dum.outlines) seenSoil(cls, p, ground, coastAt);
  const dry = (o: number) => o === C.DUNE || o === C.GROVE, green = (s0: number, s1: number, a: (s: number) => number, b: (s: number) => number) => { for (let s = s0; s < s1; s += 4) if (dum.here(s)) { const e = Math.min(s1, s + 4); paint([dum.at(s, a(s)), dum.at(e, a(e)), dum.at(e, b(e)), dum.at(s, b(s))], C.LAWN, dry); } };
  for (const [a, b, d0, d1, c] of VERGES) if (c === C.LAWN) green(a, b, d0 > 0 ? eo : wo, s => d0 + ((d1 - d0) * (s - a)) / (b - a));
  for (const [a, b, c] of MIDDLE) if (c === C.LAWN) green(a, b, ei, wi);
  green(218, 398, () => 7, () => -4); green(6, FIRST, () => 25, () => -17); paint(disc(...ROUND, 50, 60), C.LAWN, dry);
}

export function dumlupinarGround(lay: Kit["paint"], ter: Float32Array, dum: Dum, tracks: { id: number; l: P[] }[], decked: (x: number, y: number) => boolean) {
  if (!HERE) return;
  // the D400 passes over it: what lies on that deck stays
  const { at, here } = dum, bridge = here(2360), paint: Kit["paint"] = !bridge ? lay : (p, c, only) => {
    const s = p.map(q => dum.sd(...q)?.[0] ?? 0), [a, b] = [Math.min(...s), Math.max(...s)]; if (b < 2325 || a > 2395 || b - a > 200) { lay(p, c, only); return; }
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), [x0, x1, y0, y1] = [Math.floor(Math.min(...xs)), Math.max(...xs), Math.floor(Math.min(...ys)), Math.max(...ys)]; if (!disc((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0) / 2, 8).concat(p).some(q => decked(...q))) { lay(p, c, only); return; }
    for (let x = x0; x < x1; x += 0.5) for (let y = y0; y < y1; y += 0.5) if (inside(p, x + 0.25, y + 0.25) && !decked(x + 0.25, y + 0.25)) lay([[x, y], [x + 0.5, y], [x + 0.5, y + 0.5], [x, y + 0.5]], c, only);
  };
  const quad = (s0: number, s1: number, a0: number, a1: number, b0: number, b1: number, c: number, only?: (o: number) => boolean) => paint([at(s0, a0), at(s1, a1), at(s1, b1), at(s0, b0)], c, only);
  /** A strip between two lines along the boulevard. */
  const strip = (a: number, b: number, from: (s: number) => number, to: (s: number) => number, c: number, only?: (o: number) => boolean, step = 4) => { for (let s = a; s < b - 0.01; s += step) if (here(s)) { const e = Math.min(b, s + step); quad(s, e, from(s), from(e), to(s), to(e), c, only); } };
  const lerp = (a: number, b: number, p: number, q: number) => (s: number) => p + ((q - p) * (s - a)) / (b - a), line = (a: number, b: number, d: (s: number) => number, w: number, c: number, only?: (o: number) => boolean, step = 4) => strip(a, b, s => d(s) + w / 2, s => d(s) - w / 2, c, only, step);

  // ---- the roundabout
  { const [x, y] = ROUND, ring = (r: number, n = 60) => disc(x, y, r, n), old = (o: number) => o === C.ASPHALT || o === C.LINE || soft(o);
    paint(ring(65.5, 80), C.ASPHALT, old);
    for (const r of [53.7, 57.6, 61.5]) for (let k = 0, n = Math.round((r * 6.283) / 9); k < n; k++) { const a = (k / n) * 6.283, b = a + 3.2 / r, on = (r: number, a: number): P => [x + Math.cos(a) * r, y + Math.sin(a) * r]; paint([on(r + 0.13, a), on(r + 0.13, b), on(r - 0.13, b), on(r - 0.13, a)], C.LINE); }
    paint(ring(49.6, 80), C.RIM); paint(ring(49.1, 80), C.LAWN);
    for (let k = 0; k < 4; k++) {   // a path that curls from the fountain to the edge, and a bed of bark beside it
      const arm: P[] = Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = k * 1.571 + 1.42 + t * 0.62, r = 19 + t * 28.5; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), bed: P[] = [...Array.from({ length: 9 }, (_, i): P => { const a = k * 1.571 + 0.55 + i * 0.09; return [x + Math.cos(a) * (31 - Math.abs(i - 4) * 0.7), y + Math.sin(a) * (31 - Math.abs(i - 4) * 0.7)]; }), ...Array.from({ length: 9 }, (_, i): P => { const a = k * 1.571 + 1.27 - i * 0.09; return [x + Math.cos(a) * 22.6, y + Math.sin(a) * 22.6]; })];
      for (const q of thick(arm, 2.6, false)) paint(q, C.PLAZA); paint(bed, C.BARK);
    }
    paint(ring(21.4), C.PLAZA); paint(ring(19.6), C.RIM); paint(ring(18.8), C.KORDON); paint(ring(4.4, 24), C.SLATE);
  }
  strip(6, FIRST, () => 25, () => -17, C.LAWN, soft);
  // ---- what lies along both sides; the streets there keep their asphalt
  for (const [a, b, d0, d1, c] of VERGES) strip(a, b, d0 > 0 ? eo : wo, lerp(a, b, d0, d1), c, soft);
  for (const { rows, w } of STREETS) if (rows.length) { const [a, b] = [rows[0][0], rows.at(-1)![0]], e = Math.sign(rows[1][1]); if (a > 200) strip(a, b, s => along(rows, s, 1) + e * (w / 2), s => along(rows, s, 1) + e * (w / 2 + 3), e < 0 ? C.BRICKS : C.PAVE, soft); }
  for (const [a, b, d0, d1] of STOPS) strip(a, b, () => d0, () => d1, C.ROSE);
  strip(1963, 2112, () => -24.6, () => -42, C.PARKING, soft); strip(2570, 2602, () => -30, () => -42, C.PARKING, soft);
  strip(2962, 3192, () => -46, s => -56 - Math.sin(s / 17) * 4, C.SOIL, o => o === C.WOODS || o === C.GROVE || o === C.DUNE || o === C.LAWN);   // earth laid bare along the edge of the pine wood
  // near the sea: a walk and a cycle path on the east, a walk on the west
  for (const [a, b] of [[GAP[1], LONG]]) { strip(a, b, eo, s => eo(s) + 2.6, C.LAWN, soft); strip(a, b, s => eo(s) + 2.6, s => eo(s) + 5, C.CYCLE, soft); strip(a, b, s => eo(s) + 5, s => eo(s) + 8, C.BRICKS, soft); strip(a, 4730, wo, s => wo(s) - 1.8, C.LAWN, soft); strip(4876, b, wo, s => wo(s) - 1.8, C.LAWN, soft); strip(a, 4730, s => wo(s) - 1.8, s => wo(s) - 4.6, C.BRICKS, soft); strip(4730, 4862, wo, () => -21.6, C.PARKING, soft); strip(4704, 4880, () => -21.6, lerp(4704, 4880, -45, -52), C.BRICKS, o => o !== C.ASPHALT && o !== C.LINE); strip(4876, b, s => Math.min(-21.6, wo(s) - 1.8), s => Math.min(-24.6, wo(s) - 4.6), C.BRICKS, soft); }

  // ---- the carriageways, and what is between them
  for (const [a, b] of OPEN) strip(a, b, eo, wo, C.ASPHALT);
  for (const [a, b, c] of MIDDLE) strip(a, b, ei, wi, c, c === C.LAWN && a > 3200 && a < 3500 ? soft : undefined);
  strip(3254, 3289, s => ei(s) - 0.5, s => wi(s) + 0.5, C.PLAZA, soft); strip(3318, 3350, () => 6.4, () => -11.4, C.LAWN, soft);
  for (const [a, b, side] of BARE) strip(a, b, side > 0 ? s => ei(s) - 0.5 : s => wi(s) + 0.5, side > 0 ? s => ei(s) - 3.6 : s => wi(s) + 2.8, C.SHOULDER);
  strip(218, 398, s => along(CUTS[0].rows, s, 2) - 0.2, s => along(CUTS[1].rows, s, 1) + 0.2, C.LAWN); strip(316, 398, () => 7, () => -3.3, C.LAWN);
  strip(400, 508, s => along(CUTS[2].rows, s, 1) + 0.8, s => along(CUTS[2].rows, s, 1) + 3, C.LAWN); strip(400, 470, s => along(CUTS[2].rows, s, 2) - 0.8, s => along(CUTS[2].rows, s, 2) - 2.6, C.LAWN);
  for (const [c, w, l] of TRAILS) for (const q of thick(rounded(l.map(q => at(...q)), 2), w)) paint(q, c, o => o === C.LAWN);
  for (const [a, b, side, w] of BEDS) for (let s = a; s < b - 5; s += 16.2) if (here(s)) { const t = side > 0 ? ei(s) - 0.7 : wi(s) + 0.7 + w; quad(s, s + 4, t, t, t, t, C.BARK); paint([at(s, t), at(s + 3.8, t), at(s + 6.4, t - w), at(s + 2.6, t - w)], C.BARK); }
  paint(disc(...at(3455, -8), 5.4, 24), C.PLAZA, o => o === C.LAWN);
  // the tram: paved in, but gravel where it runs in its cuts
  const mine = tracks.filter(t => t.l.some(q => dum.zone(...q))), laid = (o: number) => o !== C.PORTAL;
  for (const { l } of mine) for (const q of thick(l, 2.7, false)) paint(q, C.CONCRETE, soft);
  for (const { l } of mine) for (const e of [-0.72, 0.72]) for (const q of thick(l.map((q, i): P => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / n) * e, q[1] + ((b[0] - a[0]) / n) * e]; }), 0.32)) paint(q, C.RAIL, laid);
  const cutTo = new Map<number, number>();
  for (const c of CUTS) if (here(c.a) || here(c.b)) {
    const rows = c.rows, a = rows[0][0], b = rows.at(-1)![0]; strip(a, b, s => along(rows, s, 1), s => along(rows, s, 2), C.BALLAST, o => o !== C.RAIL);
    for (let s = a; s <= b; s += 0.5) { const l = along(rows, s, 2), h = along(rows, s, 1); for (let d = l; d <= h; d += 0.5) { const [x, y] = at(s, d), ix = Math.round(x - GX), iy = Math.round(y - GY); if (ix >= 0 && iy >= 0 && ix < TW && iy < TH) cutTo.set(iy * TW + ix, fallen(c, s)); } }
  }
  for (const [k, deep] of cutTo) ter[k] -= deep;

  // the carriageways last: on the viaduct they pass over what turns off below
  for (const [a, b] of PARTS) { strip(a, b, eo, ei, C.ASPHALT); strip(a, b, wi, wo, C.ASPHALT); }

  // ---- kerbs: plain ones, by the sea by turns red and white
  const kerbs: [(s: number) => number, number][] = [[eo, 1], [ei, -1], [wi, 1], [wo, -1]], bare = (o: number) => o !== C.ASPHALT && o !== C.LINE && o !== C.PARKING;
  for (const [a, b] of PARTS) for (const [e, o] of kerbs) if (a < 4000) strip(a, b, e, s => e(s) + o * 0.32, C.RIM, bare); else for (let s = a; s < b; s++) strip(s, s + 1, e, t => e(t) + o * 0.36, s & 1 ? C.SIGNAL : C.RIM, bare, 1);
  // lines: solid along both edges, broken between the lanes
  for (const [a, b] of PARTS) for (const side of [1, -1]) {
    line(a, b, s => between3(s, side, 0), 0.2, C.LINE, tarmac); if (a < 4000) line(a, b, s => between3(s, side, lanes(s, side)), 0.2, C.LINE, tarmac);
    for (let s = a + 4; s < b - 3; s += 8.4) { const n = lanes(s, side); for (let k = 1; k < n; k++) line(s, s + 3.2, t => between3(t, side, k, n), 0.2, C.LINE, tarmac, 3.2); }
  }
  for (const [side, ...l] of RUMBLE) for (const s of l) for (const o of [0, 1.1]) strip(s + o, s + o + 0.5, t => (side > 0 ? ei(t) : wi(t)) + side * 0.7, t => (side > 0 ? eo(t) : wo(t)) - side * 0.7, C.LINE, tarmac);
  for (const [s, side] of ZEBRAS) { const a = side > 0 ? ei(s) : wo(s), b = side > 0 ? eo(s) : wi(s); for (let d = a + 0.5; d < b - 0.5; d += 1.1) quad(s - 1.7, s + 1.7, d + 0.3, d + 0.3, d - 0.3, d - 0.3, C.LINE, tarmac); const e = s < 840 ? -3 : s < 900 ? 3 : -3; if (side < 0 === s > 850 || s > 4000) quad(s + e - 0.25, s + e + 0.25, b - 0.4, b - 0.4, a + 0.4, a + 0.4, C.LINE, tarmac); }
  // the streets beside: a broken line down the middle, bays for the cars that stand square to them
  for (const { rows, w } of STREETS) if (rows.length && w > 7) for (let s = rows[0][0] + 3; s < rows.at(-1)![0] - 3; s += 8) line(s, s + 2.6, t => along(rows, t, 1), 0.18, C.LINE, tarmac, 2.6);
  for (const [a, b, d, how] of PARKED) if (how) { strip(a, b, () => d + 2.7, () => d - 2.7, C.PARKING, o => o !== C.LINE && o !== C.BRICKS); for (let s = a; s <= b; s += how === 1 ? 3.1 : 2.65) { const lean = how === 1 ? 1.4 * Math.sign(d) : 0; if (here(s)) for (const q of thick([at(s - lean, d + 2.5), at(s + lean, d - 2.5)], 0.18, false)) paint(q, C.LINE); } }
}

/** Whether something the map has stands where the road is, or where the ground is drawn by hand. */
export const dumlupinarClears = (dum: Dum, x: number, y: number) => {
  if (!HERE) return false; if (Math.hypot(x - ROUND[0], y - ROUND[1]) < 72) return true;
  const q = dum.sd(x, y); return !!q && q[0] > FIRST && q[0] < LONG && (q[0] < GAP[0] || q[0] > GAP[1]) && q[1] < eo(q[0]) + 1 && q[1] > wo(q[0]) - 1;
};

// ---- what stands on it ------------------------------------------------------------------------------------------------
export type Hand = Kit & { classAt(x: number, y: number): number; clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void };
/** Every crown satellites see: [x, y, radius]. */
const TREES = HERE ? measured<Row[]>("dumlupinar-trees.json", []) : [];
const AROUND = Array.from({ length: 8 }, (_, k): P => [Math.cos(k * 0.785), Math.sin(k * 0.785)]);
export const inKit = (x: number, y: number) => x > GX + 8 && x < GX + SPAN_X - 8 && y > GY + 8 && y < GY + SPAN_Y - 8;
export const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ roof: Roof.PLAIN, wc, rc, ...o });

export function dumlupinarShapes(kit: Hand, dum: Dum, over: Lift | undefined, planted: (x: number, y: number) => boolean) {
  if (!HERE) return;
  const { add, box, heightAt, classAt, clear, person, car } = kit, { turn } = builder(kit), { at, way, here } = dum;
  const shown = (s: number, d = 0) => here(s) && inKit(...at(s, d)), across = (s: number): P => { const [x, y] = way(s); return [-y, x]; }, high = (s: number, d: number) => heightAt(...at(s, d));
  const block = (s: number, d: number, l: number, w: number, b: number, t: number, o: Partial<Prism>) => box(...at(s, d), way(s), l, w, b, t, o);
  const bush = (x: number, y: number, r: number, h: number, seed: number) => add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind: "bush", seed });
  const rod = (a: P, za: number, b: P, zb: number, r: number, c: number) => add({ k: "limb", from: [...a, za], to: [...b, zb], r0: r, r1: r, c, airy: true, dark: true });
  const paved = (x: number, y: number) => { const c = classAt(x, y); return c === C.ASPHALT || c === C.LINE || c === C.CYCLE || c === C.WATER || c === C.POND || c === C.SEA || c === C.PARKING || c === C.RAIL; };
  const under = (s: number) => s > 2332 && s < 2388;   // where the D400 passes over
  const STEEL = 0xb9bfc2, WALLS = plain(0xd6d2c8, 0xefece3);

  // ---- the roundabout: a clipped hedge round it and cypresses down the arms
  { const [x, y] = ROUND; if (inKit(x, y)) {
    const g = heightAt(x, y);   // the basin is dry most of the year: the ring of its nozzles, and the raised rim
    for (let k = 0; k < 60; k++) { const a = k * 0.10472; box(x + Math.cos(a) * 19.2, y + Math.sin(a) * 19.2, [-Math.sin(a), Math.cos(a)], 2.06, 0.7, g, g + 0.7, plain(0xd3cdc0, 0xefeae0)); }
    for (let k = 0; k < 24; k++) { const a = k * 0.2618; box(x + Math.cos(a) * 2.9, y + Math.sin(a) * 2.9, [-Math.sin(a), Math.cos(a)], 0.78, 0.5, g, g + 0.8, plain(0xa9aaa5, 0xc9c8c2)); }
    for (let k = 0; k < 4; k++) for (let i = 0; i < 10; i++) { const t = i / 9, a = k * 1.571 + 1.52 + t * 0.62, r = 23.4 + t * 23; const q: P = [x + Math.cos(a) * r, y + Math.sin(a) * r]; add({ k: "tree", x: q[0], y: q[1], b: heightAt(...q), r: 1.5 + hash(k, i, 1401) * 0.5, h: 3.6 + hash(k, i, 1402) * 1.6, kind: i % 3 ? "citrus" : "leaf", seed: k * 10 + i }); }
    for (let k = 0; k < 90; k++) { const a = k * 0.0698; if (Math.abs(((a / 1.571) % 1) - 0.905) > 0.06) bush(x + Math.cos(a) * 20.6, y + Math.sin(a) * 20.6, 0.62, 0.8, k); }
  } }

  // ---- the viaduct: walls of its ramps, parapets with lamps
  if (over) for (let s = FROM; s < TO; s += 3) { const h = over.level(s), open = s > SPAN[0] && s < SPAN[1]; for (const [k, o] of [[1, 1], [2, -1], [3, 1], [4, -1]]) { const d = edge(s, k) + o * 0.75; if (up(s) < 0.25 || open || !shown(s, d)) continue; const g = Math.min(high(s, d + o * 1.6), h); block(s + 1.5, d, 3.06, 0.7, g - 1, h + 0.85, { wall: Wall.PLAIN, ...WALLS }); } }

  // ---- the tram's cuts, its wire and its stops
  for (const [i, c] of CUTS.entries()) for (let s = c.a; s < c.b - 2; s += 2.5) for (const k of [1, 2]) {
    if (i < 2 && s < 221 && ((i === 0 && k === 2) || (i === 1 && k === 1))) continue;
    const d = along(c.rows, s, k), o = k === 1 ? 1 : -1; if (!shown(s, d)) continue; const t = high(s, d + o * 1.4), b = high(s, d - o * 1.2); block(s + 1.25, d + o * 0.2, 2.56, 0.5, b - 0.6, t + 0.28, plain(0xc9c4b8, 0xe9e5da)); for (const h of [0.75, 1.15]) block(s + 1.25, d + o * 0.2, 2.56, 0.08, t + h, t + h + 0.07, plain(STEEL, 0xe3e6e6, { airy: true })); block(s, d + o * 0.2, 0.09, 0.09, t, t + 1.2, plain(STEEL, STEEL, { airy: true }));
  }
  // masts between the tracks carry the wire of both; by the island over the tunnel each has its own
  const wires = (s: number): [number, number] => s < 548 ? [along(DOWNWARD[970679372], s, 1), along(DOWNWARD[970679376], s, 1)] : [along(RAILWAY, s, 1), along(RAILWAY, s, 2)];
  let last: { s: number; z: number; w: [number, number] } | undefined;
  for (let s = 326; s < 3284; s += 25) {
    const w = wires(s), z = high(s, w[0]), apart = w[1] - w[0] > 7.5, here_ = shown(s, 0) && !under(s) && !(s > OPEN[0][0] && s < OPEN[0][1]);
    if (here_ && !STATIONS.some(t => s > t.s[0] - 20 && s < t.s[1] + 20 && t.p.length === 1)) for (const d of apart ? [w[0] + 2.1, w[1] - 2.1] : [(w[0] + w[1]) / 2]) {
      const arm = apart ? 5 : w[1] - w[0] + 1.6, off = apart ? (d < (w[0] + w[1]) / 2 ? -1 : 1) : 0; block(s, d, 0.3, 0.3, z - 0.3, z + 7.6, plain(0x8d979c, 0xb9c1c5)); block(s, d + off, 0.14, arm, z + 6.3, z + 6.46, plain(0x8d979c, 0xb9c1c5, { airy: true }));
      if (Math.round(s / 25) % 2) add({ k: "lamp", x: at(s, d)[0], y: at(s, d)[1], b: z, h: 7.4, warm: false });
    }
    if (last && here_) for (const k of [0, 1]) for (const h of [5.5, 6.3]) rod(at(last.s, last.w[k]), last.z + h, at(s, w[k]), z + h, 0.05, 0x4b5258);
    last = here_ ? { s, z, w } : undefined;
  }
  for (const [i, t] of STATIONS.entries()) if (shown((t.s[0] + t.s[1]) / 2)) {
    const [a, b] = t.s, mid = (a + b) / 2;
    for (const [d0, d1] of t.p) {
      const d = (d0 + d1) / 2, w = d1 - d0, g = high(mid, d), l = b - a; block(mid, d, l + 8, w, g - 0.6, g + 0.9, plain(0xc9c4ba, 0xe3dccf)); for (const e of [-1, 1]) { block(mid, d + e * (w / 2 - 0.35), l + 7.6, 0.36, g + 0.9, g + 0.94, plain(0xf0b92c)); block(mid + e * (l / 2 + 6), d, 4.2, w * 0.9, g - 0.4, g + 0.42, plain(0xc9c4ba, 0xd9d2c5)); }
      // a white roof the length of the platform, with panes let in and thin steel legs
      block(mid, d, l - 1, w + 0.1, g + 4, g + 4.35, plain(0xe9ebea, 0xf8f8f4)); block(mid, d, l - 3.6, 0.5, g + 4.35, g + 4.5, plain(0xc3cacd, 0xd3d8da));
      for (let k = 0, n = Math.round(l / 9); k < n; k++) { const s = a + 4 + ((l - 8) * k) / (n - 1); block(s, d, 0.24, 0.24, g + 0.9, g + 4, plain(0x7d868b)); block(s + 2.4, d + w * 0.24, 3.2, 0.9, g + 4.35, g + 4.42, plain(0x3a4c5c, 0x4d6478)); block(s + 2.4, d, 2.3, 0.5, g + 1.25, g + 1.4, plain(0x9a6a3e, 0xb98a52, { airy: true })); if (k % 2) block(s - 1.6, d, 1.8, 0.14, g + 1.1, g + 2.9, plain(0x2a9aa6, 0xd3d8da)); if (hash(k, i, 1403) < 0.8) person(...at(s + 1, d + w * 0.28 * ((k % 3) - 1)), k * 7 + i * 60 + 46000); add({ k: "lamp", x: at(s, d)[0], y: at(s, d)[1], b: g + 0.9, h: 2.9, warm: false }); }
      block(a - 3, d, 0.5, 1.5, g + 0.9, g + 3.6, plain(0x1f7f8c, 0xf4f4f0));
    }
    for (const [s, d] of t.kiosks) { const g = high(s, d); block(s, d, 5, 2.5, g - 0.3, g + 2.8, { wall: Wall.PLAIN, wc: 0xe6e2d8, rc: 0xf4f4f0, roof: Roof.PLAIN }); block(s, d, 5.1, 2.56, g + 1.1, g + 2.1, plain(0x2c3a46)); block(s, d, 5.6, 3, g + 2.8, g + 3, plain(0xd9dcdb, 0xf4f4f0)); }
  }

  // ---- footbridges: a lattice of steel with stairs down to the pavements and to the tram
  for (const [i, f] of FOOTBRIDGES.entries()) if (here(f.a[0])) {
    const p = at(...f.a), q = at(...f.b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], g = Math.max(high(f.a[0], ei(f.a[0]) + 4), high(f.a[0], wi(f.a[0]) - 4)) + 6, m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n: P = [-u[1], u[0]];
    if (!inKit(...m) && !inKit(...p) && !inKit(...q)) continue;
    box(...m, u, l, 3, g - 0.45, g, plain(0x7d868b, 0x8f7f70));
    for (const e of [-1.5, 1.5]) { for (const [z, w] of [[0.1, 0.16], [1.35, 0.16], [2.5, 0.14]]) box(m[0] + n[0] * e, m[1] + n[1] * e, u, l, w, g + z, g + z + w, plain(0xc3c8ca, 0xe9ecec, { airy: true })); for (let t = 0, k = 0; t < l - 1.4; t += 2.8, k++) { const a: P = [p[0] + u[0] * t + n[0] * e, p[1] + u[1] * t + n[1] * e], b: P = [a[0] + u[0] * Math.min(2.8, l - t), a[1] + u[1] * Math.min(2.8, l - t)]; rod(a, g + (k & 1 ? 1.4 : 0.1), b, g + (k & 1 ? 0.1 : 1.4), 0.06, 0xb9bfc2); } }
    if (i === 0) for (let t = 2; t < l - 1; t += 5.6) box(p[0] + u[0] * t, p[1] + u[1] * t, u, 0.16, 3, g + 2.5, g + 2.62, plain(0xc3c8ca, 0xe9ecec, { airy: true }));
    const s = (f.a[0] + f.b[0]) / 2; for (const d of [f.a[1] - 1.5, eo(s) + 1.6, ei(s) - 1.4, wi(s) + 1.4, wo(s) - 1.6, f.b[1] + 1.2]) { const t = (d - f.a[1]) / (f.b[1] - f.a[1]), x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; if (!paved(x, y)) box(x, y, u, 0.8, 1.6, heightAt(x, y) - 0.5, g - 0.4, plain(0xb4b0a6, 0xc9c4ba)); }
    for (let k = 0; k < 7; k++) { const t = hash(k, i, 1404) * l, x = p[0] + u[0] * t + n[0] * (hash(k, i, 1405) - 0.5), y = p[1] + u[1] * t + n[1] * (hash(k, i, 1405) - 0.5); box(x, y, u, 0.4, 0.45, g, g + 1.2, plain(pick([0x2f5f9e, 0xc8372d, 0x3f7f5a, 0x2d3238, 0xe9e4da], hash(k, i, 1406)))); box(x, y, u, 0.3, 0.3, g + 1.2, g + 1.62, plain(0xc99a7a, 0x4a3a30)); }
    for (const [s0, d, way_, long] of f.stairs) { const steps = Math.round(long / 0.8), low = high(s0 + way_ * long, d); for (let k = 0; k < steps; k++) { const z = g + (low - g) * ((k + 1) / steps); block(s0 + way_ * (k + 0.5) * 0.8, d, 0.84, 1.9, z - 0.5, z + 0.12, plain(0xa9aaa5, 0xc9c8c2)); if (k % 3 === 0) for (const e of [-0.98, 0.98]) block(s0 + way_ * (k + 1.5) * 0.8, d + e, 2.4, 0.09, z + 0.5, z + 1.15, plain(0xc3c8ca, 0xe9ecec, { airy: true })); } for (const t of [0.35, 0.7]) block(s0 + way_ * long * t, d, 0.5, 0.5, high(s0 + way_ * long * t, d) - 0.3, g + (low - g) * t - 0.4, plain(0xb4b0a6)); }
  }

  // ---- signs over the road
  for (const [s, side, reach] of GANTRIES) { const d = (side > 0 ? eo(s) : wo(s)) + side * 1.1, g = high(s, d); if (!shown(s, d)) continue; block(s, d, 0.4, 0.4, g - 0.4, g + 7.4, plain(0x8d979c, 0xb9c1c5)); for (const z of [6.5, 7.2]) block(s, d - (side * reach) / 2, 0.22, reach, g + z, g + z + 0.16, plain(0x8d979c, 0xd3d8da, { airy: true })); for (let k = 0; k * 4.4 + 4 < reach; k++) block(s + (side > 0 ? 0.24 : -0.24), d - side * (3.4 + k * 4.4), 0.14, 3.8, g + 5.6, g + 7.9, plain(k % 2 ? 0x2f7f5a : 0x2461a8, 0xe9ecec)); }

  // ---- rails and barriers
  const rail = (s: number, d: number, open = false) => { const g = high(s, d); block(s + 2, d, 4.04, 0.14, g + 0.42, g + 0.78, plain(0xaab1b4, 0xdde1e2)); block(s, d, 0.13, 0.13, g, g + 0.75, plain(0x8a9296)); if (open) block(s + 2, d, 4.04, 0.07, g + 1.1, g + 1.18, plain(0xaab1b4, 0xdde1e2, { airy: true })); };
  for (const [a, b, side] of RAILS) for (let s = a; s < b; s += 4) { const d = (side > 0 ? eo(s) : wo(s)) + side * 0.55; if (shown(s, d) && !paved(...at(s, d)) && !paved(...at(s + 3.6, (side > 0 ? eo(s + 3.6) : wo(s + 3.6)) + side * 0.6))) rail(s, d); }
  for (const [a, b] of GUARD) for (let s = a; s < b; s += 4) for (const [d, e] of [[ei(s) - 0.55, 1], [wi(s) + 0.55, -1]]) if (shown(s, d) && e) rail(s, d, true);
  for (const [a, b, d0, d1] of DIVIDERS) for (let s = a; s < b; s += 3) { const d = d0 + ((d1 - d0) * (s - a)) / (b - a); if (shown(s, d)) { const g = high(s, d); block(s + 1.5, d, 2.96, 0.55, g, g + 0.85, plain(0xc9c4b8, 0xe9e5da)); } }

  // ---- green: young trees in the median's beds, oleanders in flower, and every other tree where it grows
  for (const [a, b, side, w] of BEDS) for (let s = a; s < b - 3; s += 8.1) { const d = side > 0 ? ei(s) - 0.7 - w / 2 : wi(s) + 0.7 + w / 2, k = Math.round(s * 3 + side), [x, y] = at(s + 3, d); if (!shown(s, d) || under(s) || paved(x, y) || !clear(x, y, 0.4) || STATIONS.some(t => s > t.s[0] - 12 && s < t.s[1] + 6 && Math.min(...t.p.map(q => Math.min(Math.abs(q[0] - d), Math.abs(q[1] - d)))) < 1.8)) continue; const r = Math.min(1.5, w / 2) * (0.75 + hash(k, 1407) * 0.3); add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * 2.1 + 0.9, kind: hash(k, 1408) < 0.75 ? "citrus" : "leaf", seed: k }); }
  for (const [a, b, d0, d1] of HEDGES) for (let s = a; s < b; s += 1.25) { const [x, y] = at(s, d0 + ((d1 - d0) * (s - a)) / (b - a)), k = Math.round(s * 7 + d0); if (!inKit(x, y) || paved(x, y) || !clear(x, y, 0.4)) continue; bush(x, y, 1 + hash(k, 1409) * 0.45, 1.9 + hash(k, 1410) * 1.1, k); if (hash(k, 1411) < 0.75) for (let i = 0; i < 5; i++) { const h = heightAt(x, y) + 1.5 + hash(k, i, 1412); turn(x + (hash(k, i, 1413) - 0.5) * 1.7, y - 0.4 - hash(k, i, 1414) * 0.5, [[h, 0.22], [h + 0.3, 0.12]], i % 5 === 4 ? 0xf6eef0 : i & 1 ? 0xe58fa8 : 0xd96a8c); } }
  for (const [x, y, was] of TREES) {
    if (!inKit(x, y) || planted(x, y) || Math.hypot(x - ROUND[0], y - ROUND[1]) < 66) continue;
    const q = dum.sd(x, y), k = Math.round(x * 10 + y * 3), z = hash(k, 1415), c = classAt(x, y), s = q?.[0] ?? 0;
    let px = x, py = y, r = Math.min(was, 5), beside = 0;
    if (q && s > FIRST && s < LONG && (s < GAP[0] || s > GAP[1])) {   // a trunk never stands on the road, though its crown may hang over it
      const d = q[1]; beside = d > 0 ? d - eo(s) : wo(s) - d;
      if (d < ei(s) - 0.4 && d > wi(s) + 0.4) { if (s < 3500) continue; }   // the median's own beds are planted above
      else if (beside < 1.4) { if (beside < -5.4 || over?.up(x, y)) continue; [px, py] = at(s, d > 0 ? eo(s) + 1.7 : wo(s) - 1.7); if (d > 0 ? d < ei(s) + 3 : d > wi(s) - 3) continue; beside = 1.7; }
    }
    if (paved(px, py) && !(c === C.PARKING && was > 1.9)) continue;
    if (!clear(px, py, 0.5) || (r < 1.7 && !clear(px, py, 1))) continue;
    while (r > 1.7 && !clear(px, py, r * 0.55)) r *= 0.86;
    // a street is seen between the crowns: they reach no further than a parked car over it
    while (r > 1.2 && AROUND.some(([u, v]) => classAt(px + u * (r - 1), py + v * (r - 1)) === C.ASPHALT)) r *= 0.88;
    if (r < 1.3) { if (!AROUND.some(([u, v]) => classAt(px + u * 0.9, py + v * 0.9) === C.ASPHALT)) bush(px, py, r, r * 1.3, k); continue; }
    // down the verges tall she-oaks as far as the hospital, by the sea palms and cypresses by turns
    const row = !!q && beside > 0 && beside < 13, sea = row && s > GAP[1], kind = row && s < 2140 ? (z < 0.72 ? "pine" : "leaf") : sea ? (z < 0.42 ? "cypress" : "leaf") : z < 0.16 ? "pine" : z < 0.2 && r < 2.4 ? "cypress" : z < 0.4 ? "citrus" : "leaf";
    if (sea && z > 0.5 && z < 0.9 && r < 3.2) { add({ k: "palm", x: px, y: py, b: heightAt(px, py), h: 6 + z * 3, r: 2.4, seed: k }); continue; }
    if (kind === "cypress") r = Math.min(r, 1.3);
    add({ k: "tree", x: px, y: py, b: heightAt(px, py), r, h: r * (kind === "pine" ? 2.3 : kind === "cypress" ? 5.4 : 1.5) + (r > 2 ? 1.7 : 0.6), kind, seed: k });
  }
  // a palm and a cypress by turns down the median by the sea
  for (const [a, b] of [[4352, 4562], [4594, 4946]]) for (let s = a, k = 0; s < b; s += 9, k++) { const [x, y] = at(s, (ei(s) + wi(s)) / 2 + (k % 2 ? 1.2 : -1.2)); if (!inKit(x, y) || paved(x, y)) continue; if (k % 2) add({ k: "palm", x, y, b: heightAt(x, y), h: 6.4 + hash(k, 1416) * 2, r: 2.4, seed: k }); else add({ k: "tree", x, y, b: heightAt(x, y), r: 1.1, h: 7 + hash(k, 1417) * 2, kind: "cypress", seed: k }); }

  // ---- lamps down both sides, lights at the crossings, cars and people
  const lamp = (s: number, d: number, h: number, arm: number) => { const q = [0, 2.5, -2.5, 5, -5].map(o => s + o).find(t => shown(t, d) && (over?.up(...at(t, d - Math.sign(d) * 2)) || (clear(...at(t, d), 0.3) && !paved(...at(t, d))))); if (q === undefined) return; const [x, y] = at(q, d), b = Math.max(heightAt(x, y), up(q) > 1 && over ? over.level(q) + 0.8 : -1e3); add({ k: "lamp", x, y, b, h, warm: true }); add({ k: "limb", from: [x, y, b + h - 0.4], to: [...at(q, d + arm), b + h + 0.1], r0: 0.09, r1: 0.07, c: STEEL, dark: true, airy: true }); };
  for (const [a, b, step] of [[34, 824, 42], [872, GAP[0] - 6, 42], [GAP[1] + 6, LONG, 34]]) for (let s = a; s < b; s += step) { lamp(s, eo(s) + 0.95, 10, -2.8); lamp(s + step / 2, wo(s + step / 2) - 0.95, 10, 2.8); }
  for (const [s, side] of ZEBRAS) for (const d of side > 0 ? [ei(s) - 0.7, eo(s) + 0.8] : [wi(s) + 0.7, wo(s) - 0.8]) if (shown(s, d)) { const [x, y] = at(s, d), b = heightAt(x, y), e = side > 0 ? 0.25 : -0.25; turn(x, y, [[b, 0.1], [b + 3.4, 0.1]], 0x4c555b); box(x, y, [1, 0], 0.42, 0.42, b + 2.6, b + 3.9, plain(0x23282c, 0x2d3338)); for (const [i, c] of [0x39d06a, 0xe5392f].entries()) box(x, y - Math.abs(e), [1, 0], 0.3, 0.1, b + 2.75 + i * 0.7, b + 3.05 + i * 0.7, plain(c, c, { neon: i ? undefined : c })); }
  for (const [i, [a, b, d, how, taken, yellow]] of PARKED.entries()) for (let s = a + 1.4; s < b - 1; s += how === 0 ? 5.7 : how === 1 ? 3.1 : 2.65) {
    const k = Math.round(s * 5) + i, u = way(s), n = across(s), [x, y] = at(s, d), e = d > 0 ? 1 : -1; if (!shown(s, d) || hash(k, 1418) > taken) continue;
    car(x, y, how === 0 ? (e < 0 ? u : [-u[0], -u[1]]) : how === 2 ? n : [u[0] * 0.5 * -e + n[0] * 0.87 * e, u[1] * 0.5 * -e + n[1] * 0.87 * e], k, yellow ?? (hash(k, 1419) < 0.45 ? 0xf4f4f2 : undefined));
  }
  for (const [a, b, , d1] of STOPS) { const s = (a + b) / 2, d = d1 - 1.6, g = high(s, d); if (!shown(s, d)) continue; block(s, d - 0.8, 5, 0.14, g, g + 2.3, plain(0x9fc3cf, 0x7d99a4)); for (const o of [-2.4, 2.4]) block(s + o, d, 0.14, 1.5, g, g + 2.3, plain(0x8fb4c2, 0x7d99a4)); block(s, d, 5.6, 2.1, g + 2.4, g + 2.65, plain(0x2f6f9f, 0xe9eef0)); block(s, d - 0.3, 3.6, 0.45, g + 0.35, g + 0.5, plain(0xb0763f, 0xc98b4e, { airy: true })); for (const o of [-1.4, 0.4, 1.7]) person(...at(s + o, d + 0.7), s + o * 10 + 47000); }
  for (let s = 220; s < LONG; s += 7) for (const side of [1, -1]) {
    const k = Math.round(s * 2) + side, st = STREETS.find(t => t.rows.length && Math.sign(t.rows[0][1]) === side && s > t.rows[0][0] && s < t.rows.at(-1)![0]), d = st && s < GAP[0] ? along(st.rows, s, 1) + side * (st.w / 2 + 0.5 + hash(k, 1420) * 2) : s > GAP[1] ? (side > 0 ? eo(s) + 5.6 + hash(k, 1420) * 2 : wo(s) - 2.4 - hash(k, 1420) * 1.8) : 0;
    if (!d || hash(k, 1421) > 0.4) continue; const [x, y] = at(s + hash(k, 1422) * 6, d); if (shown(s, d) && clear(x, y, 0.5) && !paved(x, y)) person(x, y, k + 48000);
  }
  for (let s = 4360; s < LONG; s += 70) { const [x, y] = at(s, eo(s) + 3.8), u = way(s), b = heightAt(x, y); if (!shown(s, 20)) continue; box(x, y, u, 1.7, 0.14, b + 0.3, b + 0.75, plain(pick([0x2d3238, 0xc8372d, 0xf0c33c], hash(s, 1423)))); person(x, y, s + 49000); }
}
