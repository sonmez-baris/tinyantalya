// Yukarı Düden Şelalesi in Kepez, its park and the streets round it. The canal's water runs through the park in a channel of its own,
// past the restaurant, and goes over the rim of a sunken pool in five strands; from there the Düden runs off in rapids down its gorge.
// Paths lead along the foot of the southern cliff and through a cave behind the water. Plans are from the newest satellite images there
// were in December 2026; what things look like, from visitors' photographs of 2025 and 2026 and from Street View (2024).
import { builder, type Kit } from "./build.ts";
import { ccw, craft } from "./craft.ts";
import type { Course } from "./currents.ts";
import { type Hand, inKit, plain } from "./dumlupinar.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y, TH, TW } from "./geo.ts";
import { clamp, disc, fbm, hash, inside, near, nearestEdge, noise, smooth, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Fall, type Known, Roof, Wall } from "./shapes.ts";
import { seen, seenSoil } from "./soil.ts";
import { wheels } from "./ucak.ts";
import { measured } from "./measured.ts";

type Row = number[];
const HERE = GX < -2430 && GX + SPAN_X > -2970 && GY < 8925 && GY + SPAN_Y > 8465;
/** Everything in here was measured: ground, trees, houses. */
const ZONE: P[] = [[-2955, 8740], [-2955, 8475], [-2445, 8475], [-2445, 8720], [-2470, 8770], [-2540, 8915], [-2955, 8915]];
export const duden = (x: number, y: number) => HERE && inside(ZONE, x, y);
/** The park behind its wall, with the gorge down to the restaurant by the mill. */
const PARK: P[] = [[-2824, 8668], [-2771, 8722], [-2762, 8738], [-2761, 8797], [-2676, 8798], [-2660, 8757], [-2648, 8712], [-2614, 8677], [-2599, 8655], [-2595, 8630], [-2552, 8608], [-2548, 8584], [-2590, 8573], [-2600, 8560], [-2612, 8514], [-2640, 8541], [-2666, 8563], [-2704, 8584], [-2750, 8615], [-2783, 8635], [-2812, 8652]];

// ---- water --------------------------------------------------------------------------------------------------
/** The rim the water goes over, west to east, and which way it falls. */
const RIM: [P, P] = [[-2714, 8633], [-2696.5, 8646.5]], LONG = Math.hypot(RIM[1][0] - RIM[0][0], RIM[1][1] - RIM[0][1]), U: P = [(RIM[1][0] - RIM[0][0]) / LONG, (RIM[1][1] - RIM[0][1]) / LONG], OUT: P = [U[1], -U[0]];
/** A spot `t` metres along the rim and `o` in front of it. */
const rim = (t: number, o: number): P => [RIM[0][0] + U[0] * t + OUT[0] * o, RIM[0][1] + U[1] * t + OUT[1] * o];
const TOP = 88, POOL_AT = 74.4;   // heights of the channel and of the pool, metres above the sea
const POOL: P[] = [rim(-1.5, 1.2), rim(4, 1), rim(12, 1), rim(LONG - 2, 1), rim(LONG + 1, 2), [-2690.5, 8641], [-2688.5, 8634.5], [-2689, 8628], [-2690, 8616], [-2698, 8613.6], [-2707, 8615.4], [-2714, 8620], [-2717, 8626]];
/** The Düden from the pool down: x, y, how wide, how high. First the rapids, then a cascade beside the restaurant's terrace. */
const RIVER: [number, number, number, number][] = [[-2696, 8622.5, 13, 74.4], [-2690, 8621.4, 13.4, 74.4], [-2684, 8620.4, 12.4, 74.1], [-2676, 8619, 12.4, 73.8], [-2667, 8616.6, 13, 73.6], [-2656, 8612.6, 13.4, 73.5], [-2644, 8608.4, 13.4, 73.4], [-2634, 8604.6, 12, 73.3], [-2627, 8601.8, 11.4, 72.6], [-2619, 8598.8, 12.4, 71.5], [-2608, 8595.6, 14, 71.2], [-2594, 8593.4, 14, 71], [-2580, 8591.8, 13, 70.8], [-2567, 8590.4, 12.4, 70.6], [-2552, 8596.5, 11.6, 70.4]];
/** The channel through the park, from the street to the rim: x, y, how wide. */
const CHANNEL: Row[] = [[-2759, 8745.5, 6.4], [-2750, 8743.6, 6.4], [-2736, 8738.6, 7], [-2727, 8731, 7.6], [-2718.5, 8722.5, 8], [-2712.6, 8713, 8], [-2710.4, 8704, 8], [-2713, 8695, 8.4], [-2715.4, 8686, 9], [-2717.4, 8676, 7.6], [-2715.6, 8666, 7.4], [-2710, 8656, 9]];
const LIP: P[] = [[-2714.6, 8654], [-2705.6, 8657.6], [-2694.6, 8650], rim(LONG, 0), rim(0, 0), [-2716.6, 8638]];
/** Five strands: metres along the rim, and how wide. The third is the curtain on every picture. */
const STRANDS: P[] = [[1.8, 0.9], [4.6, 1.1], [10.4, 5.2], [15.6, 3], [19, 1]];
const strand = (path: [number, number, number, number][], seed: number): Fall => { const [a, z] = [path[0], path.at(-1)!], out = Math.hypot(z[0] - a[0], z[1] - a[1]); return { k: "fall", x: a[0], y: a[1], dx: (z[0] - a[0]) / out, dy: (z[1] - a[1]) / out, w: a[3], t: a[2], low: z[2], out, seed, path, wash: 0 }; };
const FALLS: Fall[] = [
  ...STRANDS.map(([t, w], i) => strand([[0, TOP, 1], [0.9, 85, 1], [1.7, 80, 1.08], [2.3, POOL_AT, 1.2]].map(([o, z, m]): [number, number, number, number] => [...rim(t, o), z, w * m]), 8200 + i * 41)),
  strand([[-2677.6, 8635.4, 84.4, 0.6], [-2677.2, 8632.6, 81.6, 0.7], [-2676.8, 8629.6, 78, 0.9], [-2676.2, 8626, 73.9, 1.4]], 8461),   // a small one that joins the rapids out of the bushes
];
/** What the map calls things here in English only, and what has a card of its own (places.ts). */
export const DUDEN_NAMES: Record<string, string> = { "Parrots": "Papağanlar", "Yivli Minaret": "Yivli Minare maketi", "Upper Trail": "Üst Patika", "Upper trail": "Üst Patika", "Spiral staircase out": "Sarmal merdiven", "Bats cave": "", "Değirmen Restaurant": "" };
/** Course of the water for the viewer; what the map had for it ends where these take over. */
export const dudenCourses = (): Course[] => HERE ? [{ line: CHANNEL.map(q => [q[0], q[1]] as P).concat([rim(LONG / 2, -1)]), half: 11, speed: 1.2 }, { line: [rim(LONG / 2, 3), [-2700, 8628], ...RIVER.slice(1).map((q): P => [q[0], q[1]])], half: 14.5, speed: 1.7 }] : [];
/** Whether another course's point lies where the water above runs. */
export const dudenWater = (x: number, y: number) => HERE && x > -2762 && x < -2553 && y > 8575 && y < 8752;
const fromLine = (l: P[], x: number, y: number) => { let d = 1e9; for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], ex = l[i][0] - ax, ey = l[i][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); } return d; };
/** How white it runs, 0 to 1: where the strands land, down the rapids, and below the cascade. */
export const dudenWhite = (x: number, y: number) => {
  if (!dudenWater(x, y)) return 0;
  const land = y > 8622 ? 1 - smooth(1.5, 8, fromLine([rim(1, 2.4), rim(LONG - 2, 2.4)], x, y)) : 0, low = y < 8630;
  return Math.max(land, low ? smooth(-2694, -2689, x) * (1 - smooth(-2672, -2656, x)) * 0.95 : 0, low ? smooth(-2634, -2627, x) * (1 - 0.62 * smooth(-2612, -2596, x)) * (1 - smooth(-2580, -2560, x)) : 0, y > 8655 ? 0.18 : 0);
};

// ---- the gorge ----------------------------------------------------------------------------------------------
const EVEN: { x: number; y: number; w: number; z: number; dx: number; dy: number }[] = [];
if (HERE) for (let i = 1; i < RIVER.length; i++) { const [a, b] = [RIVER[i - 1], RIVER[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l); for (let k = 0; k < n; k++) { const t = k / n; EVEN.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, w: a[2] + (b[2] - a[2]) * t, z: a[3] + (b[3] - a[3]) * t, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }); } }
const WET = { d: 0, north: false, z: 0 };
/** Metres from the edge of the water, below 0 in it; on which bank; and the water's level there. */
function bank(x: number, y: number) {
  WET.d = 1e9;
  for (const q of EVEN) { const d = Math.hypot(q.x - x, q.y - y) - q.w / 2; if (d < WET.d) { WET.d = d; WET.north = (y - q.y) * q.dx - (x - q.x) * q.dy > 0; WET.z = q.z; } }
  if (x < -2682) { nearestEdge(POOL, x, y); const d = inside(POOL, x, y) ? -near.d : near.d; if (d < WET.d) { WET.d = d; WET.north = y > 8621 + Math.max(0, x + 2700) * 0.1; WET.z = POOL_AT; } }
  return WET;
}
/** The plain on both sides, before the river cut into it: x, height north of it, height south of it. */
const PLAIN: Row[] = [[-2760, 88.7, 89.6], [-2720, 88.6, 89.5], [-2700, 88.6, 89.4], [-2680, 88.4, 89.2], [-2660, 88.2, 88.8], [-2640, 87.7, 88.2], [-2620, 86.6, 87.4], [-2600, 85.1, 86.2], [-2580, 83.5, 84.8], [-2560, 81.8, 82.9], [-2540, 80.4, 80.8]];
const plainAt = (x: number, k: number) => { const v = clamp(x, PLAIN[0][0], PLAIN.at(-1)![0] - 0.01), i = PLAIN.findIndex(p => p[0] > v), [a, b] = [PLAIN[i - 1], PLAIN[i]]; return a[k] + ((b[k] - a[k]) * (v - a[0])) / (b[0] - a[0]); };
/** Level ground let into the banks: outline and height. The restaurant's terraces, the square under the southern cliff, the lookout. */
const LEVELS: { p: P[]; z: number; c: number }[] = [
  { p: [[-2604, 8602.6], [-2594, 8601.2], [-2580, 8599.2], [-2566, 8597.6], [-2553, 8603.4], [-2553, 8607.6], [-2580, 8608.6], [-2604, 8608.6]], z: 72.4, c: C.FLAGS }, { p: [[-2587, 8608.6], [-2553, 8607.6], [-2553, 8626], [-2585, 8626]], z: 75.6, c: C.PAVERS },
  { p: [[-2634, 8591], [-2629, 8594], [-2618, 8590.6], [-2604, 8587.4], [-2600, 8581], [-2612, 8578], [-2632, 8581]], z: 73.4, c: C.FLAGS }, { p: [[-2730, 8650], [-2721, 8648], [-2717.6, 8639], [-2716.4, 8632], [-2720, 8628], [-2726, 8629], [-2729, 8637]], z: 88.7, c: C.FLAGS },
];
const SHELF = 5.4;   // how wide the path at the foot of the southern cliff is
/** How far down the river the path goes, before it opens into the square. */
const onShelf = (x: number) => x < -2630;

/** Cuts pool and gorge, and lets the channel in. */
function dig(ter: Float32Array) {
  for (let y = 8556; y < 8668; y++) for (let x = -2748; x < -2545; x++) {
    const ix = x - GX, iy = y - GY; if (ix < 0 || iy < 0 || ix >= TW || iy >= TH) continue;
    const k = iy * TW + ix, { d, north, z } = bank(x, y); if (d > 26) continue;
    const top = plainAt(x, north ? 1 : 2), rough = (noise(x / 3.4, y / 3.4, 1501) - 0.5) * 2.2 + (noise(x / 8, y / 8, 1502) - 0.5) * 2.4;
    // sheer round the pool, a steep wood further down; in the south a path first, then the cliff
    const sheer = 1 - smooth(-2691, -2682, x), from = north ? 0.6 : onShelf(x) ? SHELF : 1, wide = north ? 2 + 11 * (1 - sheer) : 13, t = clamp((d - from + rough * (north ? 0.25 * sheer + (1 - sheer) * 0.8 : 0.7)) / wide, 0, 1), foot = north || !onShelf(x) ? z : z + 1.1;
    let h = d < 0.4 ? z : (d < from ? foot : foot + (top - foot) * (0.35 * smooth(0, 0.42, t) + 0.65 * smooth(0.3, 1, t)));
    for (const l of LEVELS) if (inside(l.p, x, y) && d > 0.3) h = l.z;
    ter[k] += (h - ter[k]) * (1 - smooth(18, 26, d)) * (1 - smooth(-2556, -2546, x));
  }
  const line = CHANNEL.map((q): P => [q[0], q[1]]);
  for (let y = 8630; y < 8752; y++) for (let x = -2764; x < -2690; x++) {
    const ix = x - GX, iy = y - GY; if (ix < 0 || iy < 0 || ix >= TW || iy >= TH) continue;
    const k = iy * TW + ix, d = inside(LIP, x, y) ? 0 : fromLine(line, x, y) - 4; if (d > 3 || (d > 0 && bank(x, y).d < 4)) continue;
    ter[k] = d <= 0.3 ? Math.min(ter[k], TOP - 0.1) : Math.max(ter[k], TOP + 0.35);
  }
}

// ---- ground -------------------------------------------------------------------------------------------------
/** Flagged paths, and the trodden ones north of the channel and along the ridge: how wide, and their middle. */
const FLAGGED: [number, P[]][] = [
  [6.4, [[-2772, 8734], [-2758, 8728], [-2751, 8719], [-2747, 8711], [-2743.5, 8703], [-2739, 8693], [-2737, 8684], [-2738, 8672]]], [3, [[-2738, 8672], [-2732, 8662], [-2725, 8656], [-2725, 8647]]], [2.8, [[-2748, 8712], [-2731, 8711.6], [-2721.4, 8719.6]]], [2.6, [[-2716.4, 8727.4], [-2714, 8731]]],
  [2.8, [[-2723, 8630], [-2722, 8613], [-2713, 8603.6], [-2701, 8597], [-2680, 8587.4], [-2666, 8581.6], [-2652, 8567], [-2641, 8556]]], [3, [[-2599, 8634], [-2596, 8622], [-2592, 8611]]], [2.6, [[-2758, 8673], [-2744, 8673]]],
];
const TRODDEN: [number, P[]][] = [
  [3.6, [[-2757, 8733], [-2752, 8751], [-2740, 8747], [-2726, 8739.6], [-2715, 8731], [-2705.6, 8715], [-2698, 8705.6], [-2692, 8697.6], [-2681, 8685.4], [-2674, 8675], [-2671.4, 8663]]], [3.8, [[-2695, 8662], [-2685, 8657.4], [-2672, 8650], [-2660, 8643.6], [-2650, 8637.6], [-2643.6, 8630.4]]],
  [3, [[-2674, 8676], [-2657, 8677.4], [-2640, 8669.6], [-2621, 8646], [-2608, 8634]]], [2.6, [[-2670, 8662], [-2672, 8650], [-2670.6, 8641]]], [3.4, [[-2681, 8748], [-2676, 8733], [-2672, 8722], [-2676, 8716]]],
];
const LAWNS: P[][] = [[[-2694, 8736], [-2690, 8752], [-2682, 8757], [-2665, 8757], [-2662, 8744], [-2670, 8736]], [[-2744, 8770], [-2700, 8772], [-2672, 8768], [-2678, 8796], [-2748, 8796]], [[-2622, 8640], [-2612, 8644], [-2601, 8633], [-2606, 8626], [-2616, 8628]]];
const BEDS: [number, P[]][] = [   // the car park's strips of trees
  [3.6, [[-2904, 8753], [-2878, 8751], [-2841, 8745.4], [-2820, 8743], [-2790, 8737.4]]], [3.8, [[-2882, 8745], [-2866, 8738], [-2850, 8732], [-2836, 8726.6], [-2824, 8720], [-2814, 8713], [-2806, 8707.6]]], [3.8, [[-2882, 8728], [-2868, 8721], [-2852, 8711], [-2838, 8704], [-2825, 8699], [-2813, 8696.4]]], [3, [[-2832, 8737], [-2816, 8731], [-2799, 8726.4]]], [3, [[-2921, 8738], [-2895, 8719], [-2870, 8704.6], [-2850, 8694], [-2831, 8679]]],
];
const LOT: P[] = [[-2938, 8751], [-2929, 8755.6], [-2920, 8761.4], [-2905, 8763], [-2880, 8760], [-2850, 8754], [-2828, 8750], [-2800, 8746], [-2779, 8742], [-2771, 8738], [-2769, 8730], [-2780, 8721], [-2800, 8703], [-2822, 8681], [-2830, 8676], [-2842, 8684], [-2870, 8702], [-2895, 8717], [-2921, 8737]];
export const DUDEN_LOTS = new Set([493454938, 493454940, 493454944]);
const YARDS: [number, P[]][] = [   // what the ground round it is, where the picture of it says little
  [C.TARMAC, LOT], [C.LOOSE, [[-2836, 8632], [-2826, 8649], [-2791, 8627], [-2797, 8600], [-2806, 8598], [-2839, 8598]]], [C.SOIL, [[-2839, 8596], [-2806, 8597], [-2801, 8566], [-2812, 8551], [-2822, 8553], [-2839, 8578]]], [C.LOOSE, [[-2810, 8756], [-2807, 8786], [-2786, 8790], [-2772, 8789], [-2772, 8752], [-2790, 8757]]],
  [C.PAVERS, [[-2613, 8677], [-2605, 8683], [-2590, 8678], [-2572, 8673], [-2559, 8667], [-2560, 8658], [-2545, 8651], [-2530, 8645.4], [-2504, 8640], [-2504, 8634], [-2530, 8634], [-2546, 8644.6], [-2556, 8647], [-2570, 8651], [-2590, 8652], [-2601, 8661]]],
  [C.PAVERS, [[-2744, 8842], [-2729, 8842], [-2710, 8838], [-2707, 8817], [-2744, 8815]]], [C.BRICKS, [[-2706, 8862], [-2692, 8877], [-2679, 8861], [-2696, 8841]]], [C.SOIL, [[-2697, 8842], [-2679, 8858], [-2667, 8845], [-2656, 8842], [-2661, 8816], [-2684, 8821]]], [C.LOOSE, [[-2620, 8783], [-2600, 8786], [-2577, 8780], [-2580, 8762], [-2592, 8752], [-2622, 8768]]],
  [C.SOIL, [[-2604, 8538], [-2598, 8558], [-2580, 8558], [-2577, 8530], [-2584, 8497], [-2604, 8506]]], [C.LAWN, [[-2668, 8534], [-2655, 8527], [-2650, 8518], [-2657, 8513], [-2667, 8521]]],
];
const PICTURE = await seen("duden-ground.png", -2960, 8920, 520, HERE);

export function dudenGround(paint: Kit["paint"], ter: Float32Array) {
  if (!HERE) return;
  const road = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.CYCLE]), off = (o: number) => !road.has(o), cell = (x: number, y: number, c: number, only?: (o: number) => boolean) => paint([[x, y], [x + 0.51, y], [x + 0.51, y + 0.51], [x, y + 0.51]], c, only);
  for (const [c, p] of YARDS) paint(p, c, off);
  paint(PARK, C.WOODS, off); for (const p of LAWNS) paint(p, C.LAWN, off);
  dig(ter);
  // bare rock wherever it is steep
  for (let y = 8560; y < 8662; y += 0.5) for (let x = -2742; x < -2546; x += 0.5) {
    const ix = Math.round(x) - GX, iy = Math.round(y) - GY; if (ix < 1 || iy < 1 || ix >= TW - 1 || iy >= TH - 1) continue;
    const { d, north } = bank(x + 0.25, y + 0.25); if (d < -0.2 || d > 20) continue;
    const k = iy * TW + ix, steep = Math.hypot(ter[k + 1] - ter[k - 1], ter[k + TW] - ter[k - TW]) / 2, bare = fbm(x / 5, y / 5, 1503);
    if (steep > (north && x > -2684 ? 1.3 : 0.62) + bare * 0.7 || (north && x < -2686 && d < 2.4)) cell(x, y, C.ROCK, off);
  }
  for (const [w, l] of TRODDEN) for (const q of thick(l, w)) paint(q, C.PATH, off);
  for (const [w, l] of FLAGGED) for (const q of thick(l, w)) paint(q, C.FLAGS, off);
  for (let y = 8586; y < 8628; y += 0.5) for (let x = -2722; x < -2629; x += 0.5) { const { d, north } = bank(x + 0.25, y + 0.25); if (d > -0.3 && !north && d < SHELF - 0.4) cell(x, y, C.FLAGS); }
  for (const l of LEVELS) paint(l.p, l.c, off);
  paint(ccw([[-2650, 8566], [-2647, 8566], [-2642.6, 8577], [-2634, 8583], [-2634, 8587], [-2645, 8580.6]]), C.STEPS);   // down to the square, and up to the restaurant from the bridge
  paint(ccw([[-2607.6, 8607], [-2604.6, 8605], [-2592, 8612], [-2594, 8614.6]]), C.STEPS);
  // pool, river and channel, over everything
  for (const q of EVEN) paint(disc(q.x + (noise(q.x / 5, q.y, 1504) - 0.5) * 1.4, q.y + (noise(q.x / 5, q.y, 1505) - 0.5) * 1.4, q.w / 2 - 0.2, 16), q.x < -2684 ? C.SPRING : q.x > -2668 && q.x < -2636 ? C.WEED : C.RIVER); paint(POOL, C.SPRING);   // long green weed lies in the slow stretch
  CHANNEL.slice(1).forEach((b, i) => { const a = CHANNEL[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (const [more, c] of [[0.8, C.RETAIN], [0, C.SPRING]] as const) for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; paint(disc(x, y, (a[2] + (b[2] - a[2]) * t) / 2 + more, 14), c, o => off(o) && (c === C.SPRING || o !== C.SPRING)); } });
  paint(LIP, C.SPRING);
  // the car park: strips of earth under the trees, bays along them
  for (const [i, [w, l]] of BEDS.entries()) {
    for (const q of thick(l, w + 0.7)) paint(q, C.RIM, o => o === C.TARMAC || o === C.LINE); for (const q of thick(l, w)) paint(q, C.SOIL, o => o === C.TARMAC || o === C.RIM || o === C.LINE);
    if (i < 3) walk(l, 2.7, 1, (x, y, dx, dy) => { for (const e of [-1, 1]) for (const q of thick([[x - dy * e * (w / 2 + 0.6), y + dx * e * (w / 2 + 0.6)], [x - dy * e * (w / 2 + 5), y + dx * e * (w / 2 + 5)]], 0.18, false)) paint(q, C.LINE, o => o === C.TARMAC); });
  }
  for (const q of thick([[-2592, 8671], [-2583, 8665], [-2566, 8659]], 1.8)) paint(q, C.LAWN, o => o === C.PAVERS);
}
/** Lawns and bare earth outside the park as satellites see them. */
export function dudenSoil(cls: Uint8Array, coastAt: (x: number, y: number) => number) { if (HERE) seenSoil(cls, [...ZONE, ZONE[0], ...PARK, PARK[0]], PICTURE, coastAt); }

// ---- the houses round it ------------------------------------------------------------------------------------
const TR = 20_000_000_000, WHITE = 0xf4f1ea, CREAM = 0xf0e6d6, SLAB = 0xddd2bf, BROWN = 0x8a5a50, SLATE = 0x646c73;
/** Gone, drawn below, or never there: canopies of trees traced as roofs. */
export const REPLACED_DUDEN = [392496605, 392496606, 392497752, 436577782, ...[11240, 11241, 11243, 11244, 11245, 11246, 11248, 11253, 11254, 11255, 11256, 11263, 11359, 11361, 11363, 11383, 11390, 11394, 11395, 11396, 11397, 11239, 17229, 17231, 17240, 17278, 17289, 17308, 17322, 17335, 17339].map(i => TR + i)];
/** Of the others: [storeys, roof, walls, a kind of roof other than a flat one]. */
const TOLD: Record<number, Row> = {
  ...Object.fromEntries(Object.entries({
    11301: [4, SLAB, 0xe2a795], 11300: [3, SLAB, WHITE], 17304: [4, SLATE, WHITE], 11354: [3, SLAB, CREAM], 11356: [3, SLAB, WHITE], 11362: [4, SLAB, WHITE], 11386: [4, SLAB, 0xd9ccb4], 11385: [4, SLAB, WHITE], 11355: [4, SLAB, CREAM], 11384: [3, 0xc3cdd3, WHITE, Roof.METAL], 11388: [4, 0x8f655c, WHITE], 11387: [4, 0xe6ddcc, WHITE],
    11357: [4, 0x6f6a6c, WHITE], 11360: [2, 0xd08a5a, 0xf3e8dc, Roof.HIP], 11358: [1, 0xf1f1ee, 0xe6e3da, Roof.METAL], 11393: [1, 0xc9764f, WHITE, Roof.HIP], 11389: [2, 0xa8474a, 0xb4554a, Roof.HIP], 11392: [2, SLAB, WHITE], 11391: [2, SLAB, CREAM], 11382: [3, 0xd08a5a, 0xeadfcd, Roof.HIP],
    11257: [4, BROWN, WHITE], 11204: [4, SLAB, 0xf3e8dc], 17204: [5, 0x9a5f58, WHITE], 11242: [2, 0xb9a594, 0xf0e3cf], 17238: [3, 0x9a958c, 0xd9d2c4], 17246: [4, 0xf1f0ec, WHITE], 17225: [5, 0x8a6a66, WHITE], 17254: [5, SLATE, WHITE], 11216: [1, 0xc67050, CREAM, Roof.HIP], 11206: [3, SLATE, WHITE], 11205: [3, 0xf1f0ec, WHITE], 11249: [2, 0xb06a58, CREAM, Roof.HIP], 11250: [1, 0xb9b0a0, CREAM], 11292: [1, 0xf4f4f0, WHITE], 11293: [1, 0x8d979c, CREAM, Roof.METAL],
  } as Record<number, Row>).map(([k, v]) => [TR + Number(k), v])),
  ...Object.fromEntries([190, 191, 192, 193, 194, 195].map(i => [631874000 + i, [4, 0xcfc4b0, 0xc97a5c, Roof.HIP]])),   // the terracotta estate
};
/** Roofs the map lacks, or has in the wrong place. */
const HOUSES: { p: P[]; floors: number; rc: number; wc: number; roof?: number; wall?: number; floor?: number }[] = ([
  [3, 0xcfcdc8, 0x4e5c66, [[-2762.5, 8877], [-2743.6, 8878], [-2744, 8871], [-2749, 8869], [-2749, 8849], [-2744.6, 8848], [-2744.6, 8820], [-2762, 8820]], Roof.FLAT, Wall.RIBBON, 4], [3, SLATE, WHITE, [[-2765, 8911], [-2757.4, 8911.6], [-2752, 8901], [-2745, 8898], [-2746, 8884], [-2764, 8884]]],
  [6, SLATE, WHITE, [[-2737.4, 8859.4], [-2728, 8865.6], [-2715.6, 8850.4], [-2725, 8842]]], [6, 0xb9bec1, WHITE, [[-2731.4, 8832], [-2709, 8832.6], [-2709, 8819.4], [-2731.4, 8819]]], [5, SLATE, WHITE, [[-2727, 8899], [-2715, 8905], [-2702, 8890], [-2714, 8880]]], [4, SLATE, WHITE, [[-2705, 8860], [-2692, 8870], [-2683, 8861], [-2696, 8851]]],
  [1, 0xe6dfd0, 0xe3c878, [[-2680, 8828], [-2673, 8833.6], [-2668, 8826], [-2675, 8821]]], [4, 0xe6ddcc, CREAM, [[-2666, 8858], [-2656, 8865], [-2647, 8856], [-2657, 8846.6]]], [3, 0x8a6a66, WHITE, [[-2631, 8842], [-2615.4, 8846.6], [-2616, 8831], [-2630.6, 8832.6]]], [2, BROWN, WHITE, [[-2614, 8893], [-2598, 8891], [-2598, 8881], [-2611, 8881.6]], Roof.HIP],
  [4, SLATE, WHITE, [[-2584, 8907], [-2569, 8900], [-2571.6, 8888], [-2587, 8893.6]]], [2, SLAB, CREAM, [[-2620, 8779], [-2610, 8783.6], [-2601.6, 8777], [-2611, 8769]]], [1, 0xa2474a, 0xd9cbb4, [[-2609, 8773], [-2604, 8775.6], [-2600.6, 8769], [-2605.6, 8765.6]], Roof.METAL], [1, 0xc3cacd, 0xb9b4a8, [[-2613, 8743], [-2602, 8748.6], [-2600, 8743.6], [-2611, 8737.6]], Roof.METAL],
  [5, 0x7d4f4a, 0xb98a7a, [[-2505, 8774], [-2490, 8786], [-2480, 8775], [-2494, 8763]]], [5, 0x7d4f4a, 0xb98a7a, [[-2480, 8772], [-2471, 8777], [-2461, 8765], [-2470, 8759]]],
  [4, 0x8a5a50, WHITE, [[-2543, 8830], [-2526, 8833], [-2524, 8823], [-2541, 8819.6]]], [5, 0x59616a, WHITE, [[-2861, 8602], [-2855.4, 8621], [-2844, 8617.6], [-2846.6, 8598.6]]], [4, BROWN, WHITE, [[-2911, 8661.6], [-2896.6, 8660.6], [-2896, 8648.6], [-2910.4, 8648]], Roof.HIP], [5, 0x555b61, 0xe9e4da, [[-2958, 8603], [-2943, 8606], [-2935.6, 8583], [-2957, 8575]]],
  [1, 0x9c5a50, 0xd9cbb4, [[-2799.6, 8491.6], [-2788, 8512], [-2783.6, 8509.4], [-2795, 8489]], Roof.METAL], [1, 0xf1f1ee, WHITE, [[-2777, 8558], [-2771.6, 8562.6], [-2763, 8553.6], [-2768, 8549]], Roof.METAL], [2, 0xc9764f, CREAM, [[-2837, 8478], [-2828, 8486], [-2819.6, 8477], [-2829, 8470]], Roof.HIP], [2, 0x565e66, WHITE, [[-2959, 8655], [-2945, 8656], [-2943, 8643.6], [-2957, 8642]]],
  // Küçük Ev, the restaurant across the street
  [1, 0xf1f1ee, WHITE, [[-2678, 8520.6], [-2666, 8530.6], [-2660.6, 8524.4], [-2668.6, 8515], [-2673, 8512]], Roof.METAL], [1, 0xeceae4, WHITE, [[-2669, 8512.6], [-2661.6, 8516.6], [-2655, 8506], [-2660.6, 8498], [-2665, 8500]], Roof.METAL], [1, 0xe3dccd, CREAM, [[-2656.4, 8519], [-2649, 8523.6], [-2646, 8517.6], [-2653, 8513]]], [1, 0xe9dcc2, 0xd9cbb4, [[-2631, 8501], [-2625, 8505], [-2621.4, 8500], [-2627.6, 8495.6]], Roof.METAL],
  // Değirmen's houses above the river
  [2, 0xa8403c, WHITE, [[-2590.4, 8634.6], [-2589, 8642.6], [-2583, 8646.6], [-2577, 8645.6], [-2575.4, 8637], [-2577, 8633]], Roof.HIP], [1, 0xa53b38, WHITE, [[-2592, 8627], [-2586, 8630], [-2583, 8624.6], [-2589, 8621.8]], Roof.HIP], [2, 0xa8403c, WHITE, [[-2558, 8640.6], [-2546, 8644], [-2543.6, 8637], [-2555.6, 8633.6]], Roof.HIP], [1, 0x9a4a3c, 0xd9cbb4, [[-2531, 8630], [-2517, 8633.6], [-2515.6, 8628.6], [-2529.6, 8625]], Roof.HIP],
] as [number, number, number, P[], number?, number?, number?][]).map(([floors, rc, wc, p, roof, wall, floor]) => ({ p: ccw(p), floors, rc, wc, roof, wall, floor }));
const FIRST = 997000;
export const dudenHouses = () => HERE ? HOUSES.map((h, i) => ({ id: FIRST + i, p: h.p, t: { building: "yes" } as Record<string, string> })) : [];
export function knownDuden(id: number): Known | undefined {
  const h = HOUSES[id - FIRST]; if (h) return { floors: h.floors, wall: h.wall ?? (h.floors > 2 ? Wall.FLATS : Wall.PLAIN), roof: h.roof ?? Roof.FLAT, wc: h.wc, rc: h.rc, slope: 0.42, floor: h.floor ?? 3.05 };
  const t = TOLD[id]; if (t) return { floors: t[0], wall: t[0] > 2 ? Wall.FLATS : Wall.PLAIN, roof: t[3] ?? Roof.FLAT, wc: t[2], rc: t[1], slope: t[0] > 3 ? 0.16 : 0.4, floor: id === TR + 11358 ? 7 : 3.05 };
}

// ---- what stands in it --------------------------------------------------------------------------------------
/** Every crown satellites see: [x, y, radius]. */
const TREES = HERE ? measured<Row[]>("duden-trees.json", []) : [];
/** The row of shops from the gate to the street: where each starts and ends, how deep, roof, awning, whether tiled. */
const SHOPS: [number, number, number, number, number, boolean?][] = [[0.6, 14, 7.4, 0xb4573f, 0xf4f1ea, true], [15.4, 19.6, 5, 0xd98a5a, 0xf4f1ea, true], [19.8, 27, 6, 0xe3d8c8, 0xf4f1ea], [28, 34, 6, 0x8f6a52, 0x2f7a5a, true], [34.2, 41, 6, 0xd9d3ca, 0xc8372d], [41.2, 50, 8, 0xb9bec1, 0xd3d8da], [51, 58, 7, 0x8a7a6c, 0xf0c33c], [58.4, 67, 6, 0x9aa0a2, 0x2f6fae]];
const ROW_AT: P = [-2772.5, 8722.5], ROW: P = [-0.714, -0.7], IN: P = [0.7, -0.714];
const shop = (t: number, d: number): P => [ROW_AT[0] + ROW[0] * t + IN[0] * d, ROW_AT[1] + ROW[1] * t + IN[1] * d];
/** Cars as they stood in the car park: x, y, which way, colour. */
const PARKED: [number, number, P, number][] = [[-2855.4, 8727.4, [0.5, -0.86], 0x3a4046], [-2852.8, 8726, [0.5, -0.86], 0xf4f4f2], [-2848, 8723, [0.5, -0.86], 0x2d3236], [-2836.6, 8718, [0.5, -0.86], 0xf4f4f2], [-2833.8, 8716.6, [0.5, -0.86], 0xf4f4f2], [-2829, 8712.6, [0.86, -0.5], 0xe9ebea], [-2814.6, 8727, [0.45, 0.89], 0xf4f4f2], [-2803.4, 8719.4, [0.4, 0.9], 0xe9ebea], [-2787.6, 8734.6, [0.95, -0.3], 0x4a3a52], [-2786, 8726.6, [0.8, 0.6], 0xf4f4f2], [-2801, 8708.6, [0.6, 0.8], 0x2d3236], [-2787.4, 8713, [0.7, 0.7], 0x3a4046], [-2827, 8687.4, [0.8, -0.6], 0xf4f4f2], [-2813, 8690, [0.7, 0.7], 0xf0c33c], [-2809, 8694, [0.7, 0.7], 0xf0c33c], [-2805.4, 8697.6, [0.7, 0.7], 0xf0c33c], [-2894, 8748, [0, 1], 0xc8372d], [-2888.6, 8747.4, [0, 1], 0xd9dcdb], [-2862, 8716, [0.45, 0.89], 0x9aa4ab]];
const LAWN_CARS: P[] = [[-2822, 8640], [-2824.6, 8634], [-2826, 8628], [-2828, 8622], [-2831, 8615], [-2833, 8609], [-2820, 8630], [-2818, 8623], [-2821, 8617], [-2823.6, 8611], [-2806.4, 8592], [-2806, 8587], [-2805.6, 8583]];
/** Where a crown would stand in front of a name. */
const KEPT: Row[] = [[-2724, 8629, 6], [-2576, 8603, 7], [-2568, 8605, 4], [-2637, 8566, 5], [-2759, 8723, 6]];
const TABLES: [P, number][] = [[[-2734, 8687], 0x3a2f2a], [[-2736, 8680], 0x3a2f2a], [[-2741, 8668], 0xe9dcc2], [[-2737, 8666], 0xe9dcc2], [[-2733, 8669], 0xe9dcc2], [[-2736.6, 8671], 0xe9dcc2], [[-2742, 8671.6], 0xe9dcc2], [[-2712, 8662], 0xe9dcc2]];
/** Picnic tables under the trees, along the upper path and by the playground. */
const PICNIC: P[] = [[-2698, 8591], [-2690, 8586], [-2682, 8580], [-2706, 8595], [-2694, 8762], [-2686, 8766], [-2704, 8758], [-2660, 8668], [-2650, 8662], [-2780, 8676], [-2788, 8668], [-2774, 8662]];

export function dudenShapes(kit: Hand) {
  if (!HERE) return;
  const { add, box, heightAt, classAt, clear, person, car } = kit, { prism, turn, boulder } = builder(kit), v = wheels(kit, heightAt), on = ([x, y]: P) => inKit(x, y);
  const { rod, bush, rail, table, board } = craft(kit);
  const ROCKS = [0xb7a78e, 0xa08f78, 0xc4b69c, 0x8d7f6b], MOSSY = [0x6f7a40, 0x5f6b3a, 0x7d7a4c, 0x55633a];

  { // ---- the falls: strands off the rim, the cave dark behind them, creepers hanging between
    for (const f of FALLS) add(f);
    const face = (t: number, w: number, z0: number, z1: number, o: number, c: number) => box(...rim(t, o), U, w, 0.5, z0, z1, plain(c, c, { airy: true }));
    for (const [t, w, z1] of [[-1, 3.4, 79], [2.6, 4.2, 80.6], [7, 4.6, 81.4], [11.6, 5, 80.8], [16.4, 4.4, 80.2], [20, 2.6, 78]] as Row[]) { face(t, w, POOL_AT, z1 - 1.6, 0.75, 0x1b1714); face(t, w * 0.8, z1 - 1.6, z1 - 0.6, 0.72, 0x221c18); face(t, w * 0.5, z1 - 0.6, z1, 0.7, 0x2a231d); }
    for (const [t, long, w] of [[-1.6, 10, 2.6], [0.4, 7, 1], [3.2, 9, 1.2], [6.4, 11, 1.8], [7.4, 7, 1], [13.6, 8, 0.9], [17.6, 10, 1], [20.6, 9, 1.8], [22.4, 7, 2]] as Row[]) for (let k = 0; k < long * w * 1.9; k++) {
      const s = Math.round(t * 31) + k * 7, down = hash(s, 1511) ** 1.2, o = (hash(s, 1512) - 0.5) * w * (1 - down * 0.55), [x, y] = rim(t + o, 0.9 + down * 0.5), r = (0.24 + hash(s, 1513) * 0.34) * (1 - down * 0.35); bush(x, y, r, s, TOP + 0.2 - down * long);
      if (k % 2 === 0) { const [a, b] = rim(t + o * 1.4, 1.1); rod([a, b], TOP - 0.2, [a, b], TOP - long * (0.5 + hash(s, 1514) * 0.75), 0.07, pick([0x8a9a4a, 0x6b5a3a, 0xa39a5a], hash(s, 1515))); }
    }
    for (const [t, o, r] of [[8.6, 4.2, 0.6], [13.4, 3.4, 0.9], [17.4, 3.2, 1], [20.4, 3.2, 1.4], [22, 4, 1.1]] as Row[]) boulder(...rim(t, o), r, 1520 + Math.round(t), MOSSY);
    for (let k = 0; k < 46; k++) { const s = STRANDS[k % 5], [x, y] = rim(s[0] + (hash(k, 1516) - 0.5) * (s[1] + 1.6), 2.3 + (hash(k, 1517) - 0.4) * 1.8), h = 0.2 + hash(k, 1518) * 0.5; turn(x, y, [[POOL_AT, h * 1.3], [POOL_AT + h * 0.7, h], [POOL_AT + h * 1.2, 0.1]], pick([0xffffff, 0xeaf5f7, 0xd6eaef], hash(k, 1519))); }
    for (const [i, [x, y, r]] of [[-2678.6, 8636, 1.2], [-2676.6, 8636.4, 1], [-2679.4, 8633.4, 0.8]].entries()) bush(x, y, r, 8470 + i);
    // stones the rapids break over, and those that part the cascade
    for (const [i, [x, y, r]] of ([[-2688, 8616.6, 1.2], [-2683, 8624, 1.1], [-2679, 8617, 0.8], [-2672, 8621, 1.3], [-2665, 8612.6, 1], [-2631, 8606.6, 1.4], [-2626, 8599, 1.3], [-2621, 8602.6, 1.2], [-2616, 8595, 1.1], [-2608, 8600, 1], [-2590, 8589, 1.1]] as Row[]).entries()) boulder(x, y, r, 1540 + i, i % 2 ? MOSSY : ROCKS);
  }
  { // ---- down in the gorge: the path by the water, its railing, people looking up
    const edge: P[] = []; for (let x = -2716; x < -2632; x += 1.5) { let y = 8628; while (y > 8590) { const q = bank(x, y); if (!q.north && q.d > 0.5) break; y -= 0.25; } edge.push([x, y]); }
    rail(edge, 0x8a7460, 0.1);
    for (let k = 0; k < 40; k++) { const e = edge[Math.floor(hash(k, 1550) ** 1.5 * (edge.length - 1))], x = e[0] + hash(k, 1551) - 0.5, y = e[1] - 0.8 - hash(k, 1552) * 3; if (classAt(x, y) === C.FLAGS) person(x, y, k + 71000); }
    rail([[-2630, 8594], [-2618, 8590.8], [-2611, 8589]], 0x8a7460, 0.1); for (let k = 0; k < 9; k++) { const x = -2628 + hash(k, 1553) * 22, y = 8583 + hash(k, 1554) * 4; person(x, y, k + 71100); } for (const x of [-2627, -2621, -2615]) box(x, 8580.6, [0.97, 0.24], 1.8, 0.6, 73.4, 73.9, plain(0x8a6242, 0xa87a52));
    for (let k = 0; k < 150; k++) {   // rock breaks out of the slopes
      const x = -2722 + hash(k, 1555) * 168, y = 8574 + hash(k, 1556) * 66, { d, north } = bank(x, y); if (d < (north ? 1.4 : onShelf(x) ? SHELF + 0.6 : 1.4) || d > 13 || classAt(x, y) !== C.ROCK || (north && x < -2688)) continue; if (hash(k, 1557) < 0.42) boulder(x, y, 0.8 + hash(k, 1558) * 1.5, 1560 + k, ROCKS); else bush(x, y, 0.8 + hash(k, 1559) * 0.9, k);
    }
    // over the river on a stone bridge
    const a: P = [-2611, 8586.6], b: P = [-2606.4, 8603.6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = 12; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = 73.6 + Math.sin(t * Math.PI) * 0.9; box(x, y, u, l / n + 0.1, 2.6, z - 0.5, z, plain(0xa89c86, 0xcfc5b0)); }
    for (const e of [-1.25, 1.25]) for (let k = 0; k < n; k++) { const p = (t: number): P => [a[0] + (b[0] - a[0]) * t - u[1] * e, a[1] + (b[1] - a[1]) * t + u[0] * e], z = (t: number) => 73.6 + Math.sin(t * Math.PI) * 0.9; for (const h of [0.55, 1.1]) rod(p(k / n), z(k / n) + h, p((k + 1) / n), z((k + 1) / n) + h, 0.09, 0x8a7460); rod(p(k / n), z(k / n), p(k / n), z(k / n) + 1.2, 0.11, 0x8a7460); }
  }
  { // ---- above it: the lookout by the rim, the ways down into the rock, railings along the ridge
    rail([[-2716.8, 8640], [-2716.4, 8632.6], [-2719, 8628.6], [-2723, 8628]], 0x6b8a7a, 0.07); rail([[-2693, 8658.6], [-2684, 8654.4], [-2673, 8648], [-2661, 8641.4], [-2651, 8635]], 0x6b8a7a, 0.07); rail([[-2719, 8612.6], [-2710, 8605.6], [-2699, 8599.6], [-2680, 8590], [-2667, 8584]], 0x6b8a7a, 0.07);
    for (let k = 0; k < 16; k++) { const x = -2728 + hash(k, 1570) * 10, y = 8631 + hash(k, 1571) * 16; if (classAt(x, y) === C.FLAGS) person(x, y, k + 71200); }
    for (const [[x, y], u, text] of [[[-2724.6, 8632.4], [0.86, 0.5], "MAGARA"], [[-2637, 8570], [0.86, -0.5], "YARASA"]] as [P, P, string][]) {   // stone-lined stairs that disappear in the ground
      const g = heightAt(x, y), m: P = [-u[1], u[0]]; box(x, y, u, 5.4, 2.4, g - 0.3, g + 0.06, plain(0x1b1714)); for (let k = 0; k < 5; k++) box(x + u[0] * (-2.4 + k * 0.6), y + u[1] * (-2.4 + k * 0.6), u, 0.4, 2.2, g - 0.2, g + 0.12, plain(0x6d6353, [0xb7ab98, 0x9c907d, 0x7d7263, 0x5f5649, 0x453e35][k]));
      for (const e of [-1.4, 1.4]) box(x + m[0] * e, y + m[1] * e, u, 5.8, 0.5, g - 0.2, g + 0.8, plain(0xa89a86, 0xc9bca6)); boulder(x + u[0] * 3.6, y + u[1] * 3.6, 2, 1572 + Math.round(x), ROCKS); board(x + m[0] * 1.8, y + m[1] * 1.8, g + 1.7, text, 1, 0xffffff, 0x2f5f4a); for (const e of [-1.2, 1.2]) rod([x + m[0] * 1.8 + e, y + m[1] * 1.8], g, [x + m[0] * 1.8 + e, y + m[1] * 1.8], g + 1.8, 0.08, 0x5a4636);
    }
    { const x = -2657, y = 8590, g = heightAt(x, y); turn(x, y, [[g, 2], [g + 2.6, 2]], 0x9fb0a4); turn(x, y, [[g + 2.6, 2.3], [g + 4.2, 0.1]], 0x3f7a5a); for (let k = 0; k < 5; k++) turn(x + Math.cos(k * 1.26) * 2.1, y + Math.sin(k * 1.26) * 2.1, [[g + 1.2, 0.2], [g + 1.7, 0.12]], [0xd9482f, 0x2f8fc0, 0xf0c33c, 0x3f9a4f, 0xd9482f][k]); }   // the parrots' aviary
  }
  { // ---- the channel: a bridge, and the restaurant beside it, half over the water
    const z = TOP + 1; box(-2718.4, 8723.8, [0.45, 0.89], 11.4, 2.8, z - 0.5, z, plain(0x8f8778, 0xcfc5b0)); for (const e of [-1.35, 1.35]) { const p = (o: number): P => [-2718.4 + 0.45 * o - 0.89 * e, 8723.8 + 0.89 * o + 0.45 * e]; for (const h of [0.6, 1.1]) rod(p(-5.6), z + h, p(5.6), z + h, 0.08, 0x8a7460); for (let o = -5.6; o < 6; o += 1.4) rod(p(o), z, p(o), z + 1.2, 0.1, 0x8a7460); }
    rail([[-2741, 8736.4], [-2731.6, 8730.4], [-2723.6, 8721.4]], 0x8a7460, 0.1); rail([[-2713.4, 8720.6], [-2708, 8713.6], [-2705.6, 8705]], 0x8a7460, 0.1);
    const roof = ccw([[-2727.4, 8704], [-2721, 8701.6], [-2720, 8690], [-2720.4, 8675.4], [-2723.4, 8674.4], [-2732.6, 8678], [-2732.6, 8682.4], [-2727, 8682.6], [-2725.8, 8692]]), g = 88.6;
    prism(roof, g - 0.8, g + 0.12, plain(0x7a5a44, 0xb99a78)); prism(roof, g + 3, g + 3.5, { wall: Wall.PLAIN, wc: 0x6b3a34, rc: 0x8f4a44, roof: Roof.METAL }); for (const [i, p] of roof.entries()) { const q = roof[(i + 1) % roof.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let t = 0; t < l; t += 3) box(p[0] + ((q[0] - p[0]) * t) / l, p[1] + ((q[1] - p[1]) * t) / l, [1, 0], 0.3, 0.3, g, g + 3, plain(0x5a3a2c)); }
    prism(ccw([[-2731.6, 8681.4], [-2727.6, 8681.6], [-2727.2, 8678.4], [-2731.6, 8679.4]]), g, g + 2.9, { wall: Wall.PLAIN, wc: 0x8a4a30, rc: 0x8a4a30, roof: Roof.PLAIN });   // its counter
    { const tent = ccw([[-2712.6, 8676.4], [-2706.6, 8670.4], [-2711.4, 8664.8], [-2717.4, 8670.6]]), b = 88.7; prism(tent, b - 0.7, b + 0.1, plain(0x7a5a44, 0xc4ab8a)); prism(tent, b + 3, b + 3.2, { roof: Roof.TENT, slope: 0.6, rc: 0xf6f6f3, wc: 0xdfe3e4 }); for (const q of tent) turn(...q, [[b, 0.12], [b + 3.1, 0.1]], 0xe9ebea); }
    for (const [x, y, u, l, w, rc] of [[-2753.6, 8667, [0.9, 0.42], 8.6, 6.4, 0x9a3c3a], [-2747, 8671.6, [0.9, 0.42], 5.6, 5.4, 0x8f3634], [-2752.6, 8674.4, [0.9, 0.42], 5, 4, 0xa24440]] as [number, number, P, number, number, number][]) { const b = heightAt(x, y); box(x, y, u, l - 1, w - 1, b - 0.4, b + 2.6, { wall: Wall.PLAIN, wc: 0xe9dcc6, rc, roof: Roof.PLAIN }); box(x, y, u, l, w, b + 2.6, b + 2.9, { wc: 0x6b4a38, rc, roof: Roof.HIP, slope: 0.5 }); }
    { const b = heightAt(-2763, 8673); prism(ccw([[-2768, 8674], [-2763, 8678], [-2758, 8675.4], [-2758, 8669.4], [-2766, 8668]]), b - 0.4, b + 3.4, { wall: Wall.PLAIN, wc: 0xe9dcc6, rc: 0xcdbfae, roof: Roof.FLAT }); }
    for (const [i, [p, c]] of TABLES.entries()) { table(p, c, i); if (i % 2) person(p[0] + 1.2, p[1] + 0.3, i + 71300); }
    for (const [x, y] of [[-2740.6, 8669.4], [-2734.6, 8667.4], [-2735, 8683.4]]) { const b = heightAt(x, y); turn(x, y, [[b, 0.07], [b + 2.2, 0.07]], 0xe9ebea); turn(x, y, [[b + 2.2, 1.9], [b + 2.9, 0.1]], 0xf4f1ea); }
  }
  { // ---- the way in: a gate of brown stone, its name in white letters, turnstiles, a hut with a red cap
    const a: P = [-2760.6, 8722.8], b: P = [-2756.2, 8733], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], g = heightAt(-2762, 8729), at = (t: number, o = 0): P => [a[0] + u[0] * t - u[1] * o, a[1] + u[1] * t + u[0] * o];
    for (const t of [0.5, 6.2, l - 0.5]) box(...at(t), u, 1.1, 1.8, g - 0.4, g + 3.5, plain(0x8a5a48, 0x9a6a56)); box(...at(l / 2), u, l + 1, 1, g + 3.5, g + 4.3, plain(0x5a4038, 0x7a5a4c)); box(...at(l / 2, 1.6), u, l + 1.6, 2.6, g + 3.1, g + 3.35, plain(0xe9ebea, 0xf6f6f3)); box(...at(l / 2, -1.4), u, l, 2, g + 3.1, g + 3.35, plain(0xe9ebea, 0xf6f6f3));
    for (let k = 0; k < 4; k++) { box(...at(1.8 + k * 1.1, 0.4), [-u[1], u[0]], 1.5, 0.28, g, g + 1.05, plain(0xaab2b6, 0xd3d8da)); } box(...at(8.4), u, 3, 2, g, g + 2.8, { wall: Wall.GLASS, wc: 0x7d99a4, rc: 0x8a5a48, roof: Roof.PLAIN, floor: 2.8 });   // the ticket window
    board(...at(l / 2), g + 4.3, "DUDEN SELALESI", 2, 0xffffff, 0x6b463c);
    for (const e of [-7, 7]) rod([at(l / 2)[0] + e, at(l / 2)[1]], g, [at(l / 2)[0] + e, at(l / 2)[1]], g + 4.4, 0.16, 0x4b3a34);
    { const x = -2767.6, y = 8732.6, h = heightAt(x, y); turn(x, y, [[h, 1.15], [h + 2.3, 1.15]], 0xf4f1ea); turn(x, y, [[h + 2.3, 1.75], [h + 3.6, 0.1]], 0xa8362e); }
    { const x = -2763.6, y = 8737.6, h = heightAt(x, y); turn(x, y, [[h, 0.12], [h + 10, 0.07]], 0xe9ebea); add({ k: "flag", x, y, t: h + 9.8, g: 1.7 }); } box(-2771, 8743.6, [0.97, -0.24], 5.6, 1.6, heightAt(-2771, 8743.6), heightAt(-2771, 8743.6) + 2.4, plain(0x1f8a9a, 0x2fa0b0));   // the recycling machine
    for (let k = 0; k < 26; k++) { const x = -2769 + hash(k, 1580) * 14, y = 8721 + hash(k, 1581) * 14; if (clear(x, y, 0.5) && !road(classAt(x, y))) person(x, y, k + 71400); }
    { const x = -2747.6, y = 8704.6, h = heightAt(x, y); box(x, y, [1, 0], 1.6, 1.6, h, h + 0.7, plain(0xc9bca6, 0xe0d6c4)); turn(x, y, [[h + 0.7, 0.5], [h + 3.4, 0.42]], 0xb0603f, 1); turn(x, y, [[h + 3.4, 0.66], [h + 3.8, 0.66]], 0xc9764f); turn(x, y, [[h + 3.8, 0.3], [h + 5, 0.03]], 0x7d8a8a); }   // a small Yivli Minare
    box(-2742.6, 8717, [0.8, -0.6], 2.6, 0.2, heightAt(-2742.6, 8717) + 0.7, heightAt(-2742.6, 8717) + 2.3, plain(0x2461a8, 0x2f7fc4)); turn(-2721.4, 8712.6, [[heightAt(-2721.4, 8712.6), 0.6], [heightAt(-2721.4, 8712.6) + 1.2, 0.4]], 0xc9bca6);
  }
  // ---- shops along the wall: tiled huts and stalls, awnings over ice cream, towels and souvenirs
  for (const [i, [t0, t1, deep, rc, cloth, tiled]] of SHOPS.entries()) {
    const m = (t0 + t1) / 2, g = heightAt(...shop(m, deep / 2)); box(...shop(m, deep / 2 - 0.6), ROW, t1 - t0, deep, g - 0.5, g + 2.9, { wall: Wall.PLAIN, wc: 0xd9c4a8, rc, roof: tiled ? Roof.HIP : Roof.METAL, slope: 0.42 });
    for (let k = 0; k < 4; k++) box(...shop(m, -1.2 - k * 0.8), ROW, t1 - t0 + 0.2, 0.84, g + 2.8 - k * 0.16, g + 2.95 - k * 0.16, plain(cloth, k & 1 ? cloth : mixed(cloth)));
    for (const t of [t0 + 0.2, t1 - 0.2]) rod(shop(t, -3.7), g, shop(t, -3.7), g + 2.4, 0.07, 0xb9c1c5);
    if (i !== 5) for (let t = t0 + 0.8; t < t1; t += 1.1) { const s = Math.round(t * 10), h = 0.7 + hash(s, 1591) * 0.8; box(...shop(t, -3.4 - hash(s, 1590) * 0.7), ROW, 0.95, 0.8, g, g + h, plain(pick([0xf4f4f0, 0x2f6fae, 0xc8372d, 0xe9dcc2, 0x8a6242], hash(s, 1592)), pick([0xd9482f, 0x2f8fc0, 0xf0c33c, 0x3f9a6a, 0xe58fa8, 0xf4f1ea, 0x7a4a8a], hash(s, 1593)))); }
    for (let k = 0; k < 3; k++) { const q = shop(t0 + hash(k, i, 1594) * (t1 - t0), -5 - hash(k, i, 1595) * 3); if (clear(...q, 0.5)) person(...q, i * 9 + k + 71500); }
  }
  { // ---- the car park: a coach, a few cars, taxis, and the camels that take children for a ride
    v.coach(-2858.6, 8712.6, [0.878, -0.479], 13, 0xf4f4f0); v.coach(-2799.4, 8704.6, [0.55, 0.835], 6.4, 0xf4f4f0); v.coach(-2778.4, 8731, [0.6, 0.8], 5.6, 0xf4f4f0); v.coach(-2872, 8755.4, [0.985, -0.17], 12.4, 0xf4f4f0); v.coach(-2856, 8752.6, [0.985, -0.17], 12.4, 0x2f5f9e);
    for (const [i, [x, y, u, c]] of PARKED.entries()) if (inKit(x, y)) car(x, y, u, i + 1700, c); for (const [i, [x, y]] of LAWN_CARS.entries()) if (inKit(x, y)) car(x, y, [0.95, 0.3], i + 1740);
    { const h = heightAt(-2927.6, 8752.4); box(-2927.6, 8752.4, [0.76, 0.65], 3.4, 2.6, h, h + 2.6, { wall: Wall.PLAIN, wc: 0xf4f1ea, rc: 0xf6f6f3, roof: Roof.PLAIN }); }   // the attendant
    for (const [i, [x, y, a]] of [[-2797.6, 8713.4, 0.5], [-2801.4, 8716.6, 0.2]].entries()) camel(x, y, [Math.cos(a), Math.sin(a)], i);
    for (const [x, y] of [[-2788.6, 8743.4], [-2786, 8743], [-2783.6, 8742.6]]) { const h = heightAt(x, y); box(x, y, [0.3, 0.95], 1.8, 0.4, h + 0.2, h + 0.9, plain(0x2d3236, pick([0xc8372d, 0x2f5f9e, 0x2d3236], hash(x, 1599)))); }
  }
  { // ---- the restaurant by the mill: terraces down to the foam, a white hall on the upper one
    const hallP = ccw([[-2578, 8616.6], [-2575.4, 8623.4], [-2571, 8623.4], [-2560, 8621], [-2560, 8611.4], [-2570, 8610], [-2575.4, 8612.4]]), z = 75.6; prism(hallP, z - 0.6, z + 3, { wall: Wall.STONE, wc: 0xb9a586, rc: 0xf1f1ee, roof: Roof.PLAIN }); prism(hallP, z + 3, z + 6.2, { wall: Wall.GLASS, wc: 0x5a7a6a, rc: 0xf4f4f1, roof: Roof.METAL, floor: 3.2 }); prism(ccw([[-2560, 8620.4], [-2555.6, 8619.4], [-2555.6, 8608.8], [-2560, 8609.4]]), z + 2.7, z + 3.1, plain(0x7a4a34, 0xa86a4a));
    board(-2567, 8608.9, z + 2.9, "DEGIRMEN", 2, 0xc8372d, 0xf6f6f3); { const b = heightAt(-2551.4, 8620); box(-2551.4, 8620, [0.96, 0.28], 4, 3.4, b - 0.4, b + 2.6, plain(0xe9e4da, 0xf4f4f0)); }
    rail([[-2604, 8602.4], [-2594, 8601], [-2580, 8599], [-2566, 8597.6], [-2554, 8603]], 0x3f6f62, 0.09); rail([[-2586, 8609.2], [-2579, 8609], [-2566, 8608.4], [-2555, 8608]], 0x3f6f62, 0.08);
    for (let k = 0; k < 13; k++) table([-2601 + k * 3.7, 8604.8 + (k % 2) * 1.6 - k * 0.09], k % 3 ? 0xf4f6f8 : 0x7fa6cf, k * 0.4, 0xb06a3a); for (let k = 0; k < 7; k++) table([-2584 + (k % 3) * 2.6, 8613.6 + Math.floor(k / 3) * 3], 0xf4f6f8, k, 0x9a3432);
    // the round garden beside it, ringed with stone seats
    for (let k = 0; k < 22; k++) { const a = k * 0.2856; if (k % 6 === 4) continue; const x = -2611.4 + Math.cos(a) * 8.6, y = 8633.4 + Math.sin(a) * 7.4, h = heightAt(x, y); box(x, y, [-Math.sin(a), Math.cos(a)], 2.4, 0.6, h - 0.1, h + 0.5, plain(0xc9bca6, 0xe6ddcb)); }
    { const b = Math.max(heightAt(-2596, 8535), heightAt(-2580, 8550), heightAt(-2594, 8549), heightAt(-2579, 8536)); prism(ccw([[-2597, 8535], [-2594, 8549], [-2580.6, 8551], [-2579, 8536], [-2588, 8533]]), b - 1.6, b + 0.2, plain(0xb9b2a4, 0xe0dacb)); }   // the slab of a house that is gone
  }
  { // ---- lawns: toilets and huts under red roofs, tables for picnics
    for (const [x, y, u, l, w, h] of [[-2711, 8744.6, [0.86, 0.5], 8.4, 6.4, 3], [-2721.6, 8758, [0.6, 0.8], 9, 5, 2.8], [-2668.4, 8709.6, [0.86, 0.5], 10.6, 7.4, 3]] as [number, number, P, number, number, number][]) { const b = heightAt(x, y); box(x, y, u, l, w, b - 0.4, b + h, { wall: Wall.PLAIN, wc: 0xe9dcc6, rc: 0xb4483a, roof: Roof.HIP, slope: 0.5 }); }
    for (const [k, [px, py]] of PICNIC.entries()) { const h = heightAt(px, py), a = k * 1.3, u: P = [Math.cos(a), Math.sin(a)]; box(px, py, u, 1.9, 0.8, h, h + 0.76, plain(0x7a5236, 0xa87a52)); for (const e of [-0.85, 0.85]) box(px - u[1] * e, py + u[0] * e, u, 1.9, 0.36, h, h + 0.45, plain(0x7a5236, 0x9a6c46)); if (k % 2) person(px + 1.6, py + 0.6, k + 71650); }
    for (const [k, [, l]] of [...FLAGGED, ...TRODDEN].entries()) walk(l, 15, 5, (px, py, dx, dy, at) => { const e = k % 2 ? 1 : -1, qx = px - dy * e * 2.6, qy = py + dx * e * 2.6; if (clear(qx, qy, 0.4) && !WATERS.has(classAt(qx, qy))) add({ k: "lamp", x: qx, y: qy, b: heightAt(qx, qy), h: 3.6, warm: false }); if (hash(Math.round(at), k, 1603) < 0.7 && clear(px, py, 0.4) && !WATERS.has(classAt(px, py))) { person(px, py, k * 40 + Math.round(at) + 71700); person(px + 0.9, py + 0.4, k * 40 + Math.round(at) + 72700); } });
  }
  { // ---- across the streets: Küçük Ev's garden, a café in two tiers, sheds, a scrap yard, a building site
    for (const [i, p] of ([[-2663, 8528], [-2659, 8525], [-2656, 8521], [-2660, 8520]] as P[]).entries()) table(p, 0x8a6242, i, 0x2d3236); turn(-2662, 8523.4, [[heightAt(-2662, 8523.4), 1.5], [heightAt(-2662, 8523.4) + 0.6, 1.4]], 0xeceae2); turn(-2662, 8523.4, [[heightAt(-2662, 8523.4) + 0.6, 0.3], [heightAt(-2662, 8523.4) + 1.9, 0.12]], 0xeceae2);
    { const x = -2778.6, y = 8785, u: P = [0.98, -0.2], b = heightAt(x, y); if (on([x, y])) { box(x, y, u, 9, 9, b - 0.5, b + 2.9, { wall: Wall.PLAIN, wc: 0xe0796a, rc: 0xcfc6b8, roof: Roof.PLAIN }); box(x - 1.6, y + 1.4, u, 5, 5.4, b + 2.9, b + 5.5, { wall: Wall.GLASS, wc: 0xdfe3e4, rc: 0xe9ebea, roof: Roof.PLAIN, floor: 2.6 }); box(x + 0.6, y - 1.6, u, 7.4, 5, b + 5.6, b + 5.8, plain(0x6b4a38, 0x7d5a46, { airy: true })); box(x + 6.4, y - 3.6, u, 4, 3, b, b + 2.5, plain(0xf0c33c, 0x6d757b)); } }
    for (const [x, y, u, l, w, rc] of [[-2814.6, 8635.6, [0.85, -0.53], 13, 6, 0x4b5258], [-2801.4, 8617, [0.85, -0.53], 12, 7, 0x5b6167]] as [number, number, P, number, number, number][]) { const b = heightAt(x, y); box(x, y, u, l, w, b + 2.6, b + 2.9, { wc: 0x3a4046, rc, roof: Roof.METAL }); for (const e of [-0.45, 0.45]) for (const f of [-0.45, 0.45]) turn(x + u[0] * l * e - u[1] * w * f, y + u[1] * l * e + u[0] * w * f, [[b, 0.1], [b + 2.6, 0.1]], 0x8d979c); }
    for (let k = 0; k < 170; k++) { const x = -2600 + hash(k, 1610) * 22, y = 8757 + hash(k, 1611) * 25; if (y > 8784 - (x + 2600) * 0.1 || !clear(x, y, 0.3)) continue; const h = heightAt(x, y), a = hash(k, 1612) * 3.1, m = 0.7 + hash(k, 1613) * 1.6; box(x, y, [Math.cos(a), Math.sin(a)], m, 0.6 + hash(k, 1614), h, h + 0.4 + hash(k, 1615) * 1.2, plain(pick([0x8d979c, 0xb9b0a0, 0xa8705a, 0x5b6167, 0xe9e4da], hash(k, 1616)), pick([0xe9ebea, 0xc9c0b0, 0xb0603f, 0x2f6fae, 0x7d8488, 0xf4f1ea], hash(k, 1617)))); }
    { const b = Math.max(heightAt(-2690, 8842), heightAt(-2676, 8848)); prism(ccw([[-2690, 8842], [-2680, 8852], [-2669, 8843], [-2680, 8833]]), b - 1, b + 0.25, plain(0xa8a49c, 0xc9c4ba)); }
  }
  // ---- the park's wall, white, with a fence on it
  for (const [c, l] of [[0xe3ddd0, [[-2820, 8660], [-2808, 8648.6], [-2782, 8632.6], [-2749, 8613], [-2704, 8582.6], [-2667, 8560.6], [-2640, 8539.6], [-2613, 8515]]], [0xf4f1ea, [[-2671, 8798], [-2663, 8770], [-2656, 8750], [-2650, 8727], [-2642, 8708], [-2628, 8691], [-2614, 8680]]], [0xe3ddd0, [[-2759, 8755], [-2759, 8798], [-2674, 8799]]]] as [number, P[]][]) walk(l, 3, 1.5, (x, y, dx, dy) => {
    if (!inKit(x, y) || road(classAt(x, y)) || road(classAt(x + dx, y + dy)) || road(classAt(x - dx, y - dy))) return;
    const g = heightAt(x, y), a: P = [x - dx * 1.5, y - dy * 1.5], b: P = [x + dx * 1.5, y + dy * 1.5]; box(x, y, [dx, dy], 3.05, 0.35, g - 0.4, g + 0.95, plain(c, 0xf6f3ec)); rod(a, g + 0.9, a, g + 2.3, 0.06, 0x8d979c); for (const h of [1.5, 2.2]) rod(a, g + h, b, g + h, 0.035, 0x8d979c);
  });
  for (const [i, [x, y]] of ([[-2800, 8683], [-2795, 8687.6], [-2790, 8679], [-2786, 8694], [-2764, 8742], [-2737, 8759], [-2652, 8747], [-2640, 8697], [-2770, 8700], [-2729, 8716], [-2705, 8726], [-2662, 8724], [-2748, 8690], [-2592, 8616]] as P[]).entries()) if (clear(x, y, 0.8)) add({ k: "palm", x, y, b: heightAt(x, y), h: 11 + hash(i, 1630) * 5, r: 2.5, seed: i });   // tall Washingtonias over the shops
  // ---- every tree
  for (const [i, [x, y, was]] of TREES.entries()) {
    if (!inKit(x, y)) continue;
    const c = classAt(x, y), mine = inside(PARK, x, y); if (NOT.has(c) || WATERS.has(c) || KEPT.some(([a, b, d]) => Math.hypot(x - a, y - b) < d)) continue;
    let r = was, kind: "leaf" | "citrus" | "pine" | "cypress" | "bush" = "leaf"; const z = hash(i, 1620);
    if (mine && x > -2742 && y < 8662) {   // in the gorge nothing may hide the water
      const { d, north } = bank(x, y);
      if (d < 1.4 || (!north && onShelf(x) && d < SHELF + 1) || (north && x < -2686 && d < 3.4)) continue;
      if (!north && d < 15) { if (z < 0.45) bush(x, y, Math.min(1.3, r * 0.6), i); continue; }
      if (north && d < 14) r = Math.min(r, 1.4 + d * 0.13); else if (!north && d < 26) r = Math.min(r, 2.4);
    } else if (!mine && y < 8552 && x > -2792 && x < -2600) kind = z < 0.5 ? "citrus" : "leaf";   // the orange groves
    if (mine && y < 8690 - (x + 2820) * 0.86 && y > 8560 && z < 0.55) { kind = z < 0.3 ? "pine" : "cypress"; r = kind === "cypress" ? Math.min(1.7, r) : Math.min(3.2, r); }   // pines and cypresses along the street
    while (r > 0.8 && !clear(x, y, r * 0.55)) r *= 0.8; if (r <= 0.8) continue;
    const near2 = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const k = classAt(x + a * r * 0.8, y + b * r * 0.8); return k === C.FLAGS || road(k); }); if (near2) r = Math.min(r, kind === "cypress" ? 1.4 : 2.3);
    add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * (kind === "cypress" ? 5.2 : kind === "pine" ? 2.4 : 1.85) + 0.8, kind, seed: i });
  }
  walk([[-2839, 8594], [-2804, 8594]], 5, 1, (x0) => { for (let y = 8590; y > 8556; y -= 5) { const x = x0 + (8590 - y) * 0.3; if (classAt(x, y) === C.SOIL) add({ k: "tree", x, y, b: heightAt(x, y), r: 0.7, h: 2, kind: "cypress", seed: Math.round(x * y) }); } });   // a nursery of young cypresses

  /** A dromedary under a red blanket, waiting for riders. */
  function camel(x: number, y: number, u: P, k: number) {
    const g = heightAt(x, y), at = (a: number, o = 0): P => [x + u[0] * a - u[1] * o, y + u[1] * a + u[0] * o], c = k ? 0xb08455 : 0xc49a68, leg = (a: number, o: number) => rod(at(a, o), g, at(a, o), g + 1.25, 0.1, c);
    for (const a of [-0.75, 0.75]) for (const o of [-0.25, 0.25]) leg(a, o);
    add({ k: "limb", from: [...at(-0.9), g + 1.5], to: [...at(0.9), g + 1.5], r0: 0.46, r1: 0.44, c, dark: true }); turn(...at(0), [[g + 1.7, 0.5], [g + 2.3, 0.16]], c); box(...at(0), u, 1.1, 1.02, g + 1.2, g + 1.95, plain(0xb2352f, 0xc8372d)); box(...at(0), u, 0.6, 1.06, g + 1.4, g + 2, plain(0x2f5f9e, 0xf0c33c));
    add({ k: "limb", from: [...at(0.9), g + 1.5], to: [...at(1.55), g + 2.3], r0: 0.2, r1: 0.14, c, dark: true }); add({ k: "limb", from: [...at(1.5), g + 2.34], to: [...at(1.95), g + 2.2], r0: 0.16, r1: 0.1, c, dark: true });
  }
}
const WATERS = new Set<number>([C.RIVER, C.POND, C.WATER, C.RETAIN, C.SPRING, C.WEED]), NOT = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.STEPS]), ROADS = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK]);
const road = (c: number) => ROADS.has(c);
/** The paler stripe of an awning. */
const mixed = (c: number) => [16, 8, 0].reduce((s, k) => s | (Math.round(((c >> k) & 255) * 0.55 + 112) << k), 0);
