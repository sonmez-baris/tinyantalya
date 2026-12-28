// Olbia Meydanı and the gardens beside it, between Beach Park and the boulevard: the bowl of the amphitheatre under its red
// screen, the dry fountain in its hollow of seats, two playgrounds, the pump track, the ball court and the grove. Measured in
// local metres on satellite images; how high things stand is taken from photographs and the street.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, clamp, disc, hash, inside, offset, smooth, thick, walk } from "./grid.ts";
import { C, Roof, type Prism } from "./shapes.ts";

type Spot = [number, number, number];
const HERE = () => GX < -2780 && GX + TW > -3020 && GY < -2540 && GY + TH > -2850;
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
const polar = (c: P, r: number, degrees: number): P => [c[0] + r * Math.cos((degrees * Math.PI) / 180), c[1] + r * Math.sin((degrees * Math.PI) / 180)];
/** Part of a ring round `c`, from one angle to another, as four-sided pieces about `step` metres long. */
const pieces = (c: P, r0: number, r1: number, from: number, to: number, step = 2): P[][] => { const n = Math.max(1, Math.ceil((((to - from) * Math.PI) / 180) * r1 / step)), at = (i: number) => from + ((to - from) * i) / n; return Array.from({ length: n }, (_, i) => [polar(c, r0, at(i)), polar(c, r1, at(i)), polar(c, r1, at(i + 1)), polar(c, r0, at(i + 1))]); };

/** Where the gardens end on the pebbles, from north to south. */
const EDGE: P[] = [[-2829.7, -2590], [-2830.5, -2598], [-2834.3, -2613.3], [-2846.3, -2638], [-2852.7, -2653.5], [-2853.7, -2674.3], [-2862.2, -2693.6], [-2869.5, -2711], [-2877.2, -2709.4], [-2890, -2734.4], [-2897.8, -2752.2], [-2912.8, -2789.7], [-2920.3, -2807.6], [-2928, -2827]];
const GARDENS: P[] = [...EDGE, [-2946, -2825.5], [-2995.6, -2821], [-2995.2, -2812.7], [-2993.6, -2782.6], [-2992, -2764], [-2987, -2724], [-2983, -2694.1], [-2979, -2672], [-2983.6, -2660], [-2976, -2643.5], [-2966, -2628], [-2946, -2613], [-2929, -2602], [-2894, -2586], [-2870, -2580], [-2840, -2580]];
const JUNCTION: P[] = [[-3002.6, -2556], [-2960, -2556], [-2937, -2574], [-2926, -2590], [-2947, -2611], [-2966, -2626], [-2978, -2644], [-2990, -2664], [-3000, -2664], [-3000.4, -2600]];
/** Whatever grows or stands here is drawn below. */
export const olbia = (x: number, y: number) => HERE() && x > -3004 && x < -2828 && y > -2829 && y < -2555 && (inside(GARDENS, x, y) || inside(JUNCTION, x, y));
/** The free beach below: no clubs, no boarded walks. */
export const olbiaBeach = (x: number, y: number) => x > -2960 && x < -2740 && y > -2840 && y < -2600;
/** Roofs of the footprint data that are the amphitheatre, its deck, the cafés and the hut on the beach. */
export const CLEARED_OLBIA: P[][] = [GARDENS, disc(-2852.7, -2665, 6, 10)];
export const REPLACED_OLBIA = [1548866680, 1549286322];

const SQUARE: P[] = [[-2982, -2660.5], [-2957, -2669.5], [-2943, -2676.7], [-2917.5, -2690], [-2897.5, -2699.2], [-2889.4, -2703.2], [-2878.7, -2708.6], [-2872.5, -2698.6], [-2865.6, -2693], [-2862.2, -2693.6], [-2853.7, -2674.3], [-2857.8, -2664], [-2853.1, -2654.5], [-2861.6, -2650], [-2872.5, -2644.3], [-2887.5, -2637], [-2903.7, -2628], [-2916.7, -2622.2], [-2925, -2620], [-2934, -2612], [-2940, -2609], [-2946, -2613], [-2966, -2628], [-2976, -2643.5], [-2983.6, -2660]];
const DECK_N: P[] = [[-2853.1, -2654.5], [-2845.2, -2657.4], [-2853.4, -2675.2], [-2855.6, -2674.2], [-2857.8, -2664]], DECK_S: P[] = [[-2865.6, -2693], [-2861.9, -2694.2], [-2869.4, -2711], [-2876.6, -2708.3], [-2872.5, -2698.6]];
/** The amphitheatre: its middle, how far its wall is, and the angle at which its floor is highest. */
const BOWL: P = [-2949.9, -2641.3], RIM = 17.4, HIGH = 149, LIFT = 2.4, SCREEN: P = [-2948.9, -2641.6];
const slope = (x: number, y: number) => { const u = polar([0, 0], 1, HIGH); return LIFT * clamp((((x - BOWL[0]) * u[0] + (y - BOWL[1]) * u[1]) / RIM + 0.1) / 1.1, 0, 1); };
/** The hollow round the fountain, in its own metres from its north-western corner: `a` towards the sea, `c` southwards. */
const U: P = [0.915, -0.404], V: P = [-0.404, -0.915], CORNER: P = [-2909.5, -2640.5], LONG = 34, WIDE = 37, DEEP = 1.2;
const pit = (a: number, c: number): P => [CORNER[0] + U[0] * a + V[0] * c, CORNER[1] + U[1] * a + V[1] * c], depth = (a: number) => DEEP * (1 - smooth(17, 32, a));
const FLOOR: P[] = [[-2903.8, -2657.4], [-2900, -2656.4], [-2892.5, -2659.9], [-2890.9, -2663.9], [-2895.6, -2673], [-2898.1, -2672.7], [-2906.9, -2670.5], [-2908.1, -2665.8]], NOZZLES: P[] = [[-2900.6, -2659.9], [-2893.8, -2662.1], [-2898.1, -2671.1], [-2905.6, -2668.6]], SPRING: P = [-2899.5, -2664.7];
/** The round gardens: exercise, play, pump track, lawn, ball court. */
const G1: P = [-2961, -2700.2], G2: P = [-2933.4, -2711.6], G3: P = [-2963.3, -2732.4], G4: P = [-2949.4, -2760.8], G5: P = [-2970.1, -2784.9];
const TRACK: P[] = [[-2969.9, -2726], [-2969.2, -2724], [-2967.3, -2723.1], [-2965, -2723.7], [-2955.7, -2730], [-2954.5, -2731.7], [-2954.8, -2733.7], [-2956, -2734.7], [-2964.7, -2739.3], [-2967, -2740.1], [-2969, -2739.3], [-2970, -2737]];
const GROVE: P[] = [[-2936.4, -2759.4], [-2931.7, -2754.7], [-2923.9, -2753.3], [-2918.5, -2751.9], [-2911, -2749], [-2907.4, -2760.4], [-2911, -2764.7], [-2915.3, -2767.6], [-2914.6, -2774], [-2916, -2781.1], [-2921, -2789.7], [-2921.7, -2798.3], [-2924.6, -2803.3], [-2928.9, -2814.4], [-2938.9, -2820.8], [-2943.1, -2819.7], [-2960.3, -2802.6], [-2956, -2796.9], [-2951.4, -2789.7], [-2951.1, -2781.1], [-2952.1, -2774.7], [-2943.1, -2772.6], [-2938.9, -2767.6]];
const WALK: P[] = [[-2884, -2706], [-2893, -2722.5], [-2900, -2736], [-2906.5, -2749.5], [-2914, -2765], [-2921, -2781], [-2929.5, -2797], [-2937.5, -2813], [-2944, -2826]];
const LOOP: P[] = [[-2999.6, -2556], [-2998.4, -2575], [-2997.4, -2592], [-2996, -2602], [-2991.5, -2610.5], [-2985, -2615.4], [-2976.6, -2617], [-2968.5, -2614], [-2960, -2608], [-2951, -2600.8], [-2946.4, -2593.5], [-2945.4, -2585], [-2948, -2577.5], [-2954, -2571.5], [-2960.5, -2563.5], [-2965.5, -2554]];

const YOUNG: P[] = [[-2918.8, -2635.8], [-2912.8, -2638], [-2916.3, -2643.9], [-2923.8, -2646.8], [-2919.1, -2649.6], [-2920.9, -2655.2], [-2923.8, -2660.5], [-2931.3, -2663.9], [-2926.6, -2666.8], [-2933.8, -2669.3], [-2929.1, -2672.1], [-2872.2, -2652.1], [-2866.9, -2653.9], [-2874.1, -2657.4], [-2868.8, -2659.3], [-2877.5, -2663.6], [-2872.8, -2665.8], [-2880, -2668.9], [-2882.8, -2674.9], [-2876.9, -2677.7], [-2885.6, -2681.4], [-2881.9, -2682.1], [-2888.4, -2686.8], [-2891.6, -2691.8], [-2885.6, -2694.3], [-2894.1, -2698.6], [-2889.1, -2700.8]];
const PITS: P[] = [[-2863.1, -2662.4], [-2865.9, -2668.3], [-2868.8, -2674.3], [-2870.9, -2680.2], [-2873.8, -2686.1], [-2874.4, -2671.8], [-2879.1, -2697.4]];
const TREES: Spot[] = [[-2939.5, -2621.3, 4.2], [-2971.4, -2640, 5.2], [-2975.1, -2653.8, 4.2], [-2971.4, -2626.9, 3.2], [-2970.4, -2618.1, 2.2], [-2973.3, -2658.8, 3.2], [-2930, -2608.9, 5.4], [-2917.8, -2614.4, 3.8], [-2910, -2608.9, 3.2], [-2913.3, -2598.9, 4.2], [-2904.4, -2602.2, 2.4], [-2895, -2585.3, 3.2], [-2892.3, -2591.3, 3.4], [-2889, -2596, 3.6], [-2887, -2601.3, 3.6], [-2883.7, -2605.3, 3.6], [-2879.7, -2609.3, 3.6], [-2875.7, -2612, 3.2], [-2885.7, -2589.3, 3], [-2879, -2595.3, 2.4], [-2883, -2592, 2.2], [-2897, -2598.7, 2.4], [-2903, -2602.7, 2.4], [-2888.3, -2610, 2.6], [-2899, -2614, 3.2], [-2897, -2618.7, 3], [-2902.3, -2622.7, 3], [-2899, -2626.7, 2.8], [-2891, -2624.7, 2.8], [-2879, -2621.3, 2.6], [-2883, -2626, 4], [-2878.3, -2630.7, 4.8], [-2869.7, -2622.7, 4.6], [-2874.3, -2634.7, 4], [-2852.3, -2622.7, 3], [-2848.3, -2626.7, 3.4], [-2849.7, -2632, 4], [-2854.3, -2636.7, 4], [-2858.3, -2638, 3.2], [-2846.3, -2624, 2.4], [-2838.3, -2607.3, 3.8], [-2839.7, -2598.7, 4.2], [-2831.7, -2592, 3.4], [-2835, -2605.3, 3], [-2843.7, -2615.3, 2.4], [-2841, -2616.7, 2.4], [-2853, -2584.7, 3], [-2850.3, -2577.3, 3.4], [-2855.7, -2580.7, 3.4], [-2845.7, -2589.3, 2.6], [-2843, -2577.3, 3], [-2835.7, -2581.3, 3], [-2976, -2688.3, 5.2], [-2980.7, -2687, 3.6], [-2947.3, -2689, 3.6], [-2975.7, -2717.7, 3], [-2972, -2717, 2.6], [-2964.7, -2714.3, 4], [-2960, -2715, 3.4], [-2955.3, -2718.3, 2.8], [-2948, -2708.3, 2.8], [-2948, -2713.7, 3], [-2945, -2699.3, 2.2], [-2943.3, -2719, 2.4], [-2936.7, -2721.7, 2.8], [-2932.7, -2722.3, 2.4], [-2978, -2726.3, 3.2], [-2978.7, -2731.7, 3], [-2976.3, -2737.7, 3], [-2950, -2727.7, 3.4], [-2949.3, -2733.7, 3.6], [-2954, -2739, 3.6], [-2958, -2741, 3.4], [-2965.3, -2745, 4], [-2972.7, -2745, 4], [-2968.7, -2748.3, 3.2], [-2981.3, -2747.7, 3.4], [-2978, -2751.7, 3], [-2934, -2731, 6.6], [-2937.3, -2740.3, 4.6], [-2931.3, -2735.7, 3.8], [-2904.7, -2722.3, 3], [-2902.7, -2730.3, 4.8], [-2910.7, -2747.7, 3.2], [-2918, -2752.3, 2.4], [-2954, -2748.3, 2.4], [-2958, -2752.3, 2.4], [-2988.5, -2778.3, 5], [-2987.8, -2785.4, 3.4], [-2986.7, -2792.6, 2.8], [-2981.7, -2797.6, 2.4], [-2978.9, -2757.2, 3], [-2975.3, -2760.8, 2.2], [-2974.6, -2811.1, 4], [-2969.2, -2815.4, 3.2], [-2943.9, -2766.1, 6.2], [-2948.9, -2761.1, 4], [-2954.9, -2755.8, 2.4], [-2943.1, -2753.3, 2], [-2960.3, -2769.7, 2.4], [-2957.4, -2773.3, 2.2], [-2955.3, -2776.1, 2.2], [-2965.3, -2766.1, 2.4], [-2968.9, -2765.4, 2.2], [-2973.9, -2764.7, 2.2], [-2965.3, -2797.2, 2.6], [-2960.3, -2794, 2.4], [-2954.9, -2784, 1.8], [-2956, -2789.7, 1.8], [-2975.3, -2801.1, 2], [-2970.3, -2802.9, 2], [-2911, -2748.3, 3.2], [-2905.3, -2750.4, 4.2], [-2917.4, -2753.3, 2.4], [-2914.6, -2766.1, 3.2], [-2910.3, -2769, 3], [-2914.6, -2777.6, 3], [-2916.7, -2786.1, 3], [-2918.9, -2794, 2.8], [-2924.6, -2804.7, 2.8], [-2923.9, -2809.7, 2.8], [-2936.7, -2812.6, 4], [-2944.6, -2822.6, 2.8], [-2931.7, -2824, 2.8], [-2979.9, -2579.8, 5], [-2979.5, -2600.6, 8], [-2985.7, -2602.9, 4.6], [-2964.2, -2585.6, 1.9], [-2962.6, -2598.3, 1.4], [-2959.2, -2595.2, 1.2], [-2957.2, -2576, 2.4], [-2989.9, -2627.2, 2.8], [-2989.9, -2638.3, 2.4]];
const PALMS: P[] = [[-2931.3, -2687], [-2926.7, -2692.3], [-2913.3, -2695.3], [-2907.3, -2700.3], [-2919.7, -2743.3], [-2918.7, -2739], [-2916.3, -2733.7], [-2914.3, -2731.3], [-2988.5, -2756.1], [-2993.9, -2806.1], [-2909.6, -2761.1], [-2972.8, -2677.8], [-2966.1, -2683.9], [-2960, -2680], [-2956.7, -2683.9], [-2910, -2687.4], [-2913.8, -2696.1], [-2907.5, -2698.6], [-2979.2, -2646.3], [-2945.4, -2610.9], [-2941.1, -2582.2], [-2934.9, -2584.5], [-2826.3, -2582.7], [-2867.7, -2631.3]];
/** Clipped cubes of green, and cubes of concrete to sit on. */
const BOXES: P[] = [[-2993.4, -2783.3], [-2993.1, -2787.9], [-2991.9, -2792.2], [-2987.6, -2799.4], [-2985.1, -2801.6], [-2981.5, -2803.9], [-2979.4, -2763.5], [-2975.1, -2762.7], [-2971, -2752.9], [-2967.8, -2758], [-2967.8, -2762.2], [-2983.5, -2766], [-2986.7, -2768.5], [-2977.7, -2695], [-2978.3, -2698.8], [-2977.8, -2702.1], [-2977.3, -2704.5], [-2976.1, -2707.1], [-2974.3, -2709.8], [-2977.5, -2712.1], [-2980.3, -2714.3], [-2983, -2718]], CUBES: P[] = [[-2963.3, -2719.8], [-2961.9, -2720.3], [-2955, -2722.7], [-2953.5, -2723.5], [-2974.1, -2727], [-2974.3, -2728.7], [-2974.8, -2734]];

export function olbiaGround(paint: Kit["paint"], ter: Float32Array) {
  if (!HERE()) return;
  const driven = (o: number) => o === C.ASPHALT || o === C.LINE || o === C.SETTS || o === C.CYCLE, off = (o: number) => !driven(o), stroke = (l: P[], w: number, c: number, only: (o: number) => boolean = off, caps = false) => { for (const q of thick(l, w, caps)) paint(q, c, only); };
  const arc = (c: P, r0: number, r1: number, from: number, to: number, what: number) => { for (const q of pieces(c, r0, r1, from, to)) paint(q, what, off); };
  // one level from the boulevard to the pebbles, which start a step below; the bowl rises to the road, the hollow lies lower
  const was = ter.slice(), level = (y: number) => 7 - Math.max(0, -2765 - y) * 0.0165;
  for (let y = -2850; y < -2556; y++) for (let x = -3004; x < -2800; x++) {
    const i = (y - GY) * TW + x - GX; if (x <= GX || y <= GY || x >= GX + TW - 1 || y >= GY + TH - 1) continue;
    if (inside(GARDENS, x, y) || inside(DECK_N, x, y) || inside(DECK_S, x, y)) {
      const [ex, ey] = [x - CORNER[0], y - CORNER[1]], a = ex * U[0] + ey * U[1], c = ex * V[0] + ey * V[1], blend = smooth(-2582, -2600, y);
      let h = level(y); h = was[i] + (h - was[i]) * (y > -2600 ? blend : 1);
      if (Math.hypot(x - BOWL[0], y - BOWL[1]) < RIM) h += slope(x, y); else if (a > 1 && a < LONG && c > 1 && c < WIDE - 1) h -= depth(a);
      ter[i] = h;
    } else if (x > -2935 && !inside(JUNCTION, x, y)) {
      let far = 1e9; EDGE.forEach((p, k) => { const q = EDGE[k + 1]; if (!q) return; const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1); far = Math.min(far, Math.hypot(x - p[0] - dx * t, y - p[1] - dy * t)); });
      if (far < 26 && x > -2905 + (y + 2752) * 0.4) { const k = (1 - smooth(1, 26, far)) * smooth(-2848, -2828, y) * (1 - smooth(-2604, -2588, y)); ter[i] = Math.max(was[i], was[i] + (level(y) - 0.8 - was[i]) * k); }
    }
  }

  // the junction: one broad road round a lawn, a rank for taxis behind it, beds of red bark where the boulevard forks
  paint(JUNCTION, C.LAWN, o => off(o) && o !== C.PAVERS);
  stroke([[-3003.4, -2556], [-3001.8, -2592], [-3000.4, -2606]], 2, C.PAVERS); stroke(LOOP, 11, C.PAVERS, off, true); stroke(LOOP, 8.4, C.ASPHALT, o => o !== C.LINE, true); stroke([[-2954, -2570.5], [-2966, -2570.6], [-2979, -2575], [-2987, -2581.5], [-2994, -2592]], 6.4, C.ASPHALT, o => o !== C.LINE, true);
  paint([[-2990.8, -2595], [-2989.6, -2604], [-2986, -2609], [-2980, -2611.4], [-2973, -2610.6], [-2965, -2606], [-2953.5, -2597.4], [-2950.4, -2592], [-2950, -2585], [-2952.6, -2579], [-2957, -2575.6], [-2966, -2575.2], [-2977, -2579], [-2984.6, -2585.4]], C.LAWN);
  stroke([[-2989, -2594.5], [-2984, -2587.4], [-2978, -2582]], 4.8, C.PAVERS, o => o === C.LAWN);
  const fork: P[] = [[-2992.8, -2622.4], [-2980.4, -2626.6], [-2993, -2653.6]]; paint([[-2992.8, -2618.6], [-2985, -2620.6], [-2977.4, -2622.4], [-2980.4, -2626.8], [-2992.8, -2622.6]], C.LOOSE, off); paint(fork, C.BARK, off); stroke([[-2993.2, -2622.6], [-2979.6, -2627.2]], 2.4, C.SLATE); stroke([[-2992.6, -2636], [-2988, -2631], [-2984.4, -2632]], 0.6, C.RIM, o => o === C.BARK); stroke([[-2992.6, -2643], [-2989.4, -2638]], 0.6, C.RIM, o => o === C.BARK);
  paint([[-3000, -2619], [-2976, -2620], [-2968, -2626], [-2988, -2665], [-3000, -2665]], C.SETTS, o => o === C.ASPHALT);
  for (let k = 0; k < 5; k++) { stroke([[-2996.8 + k * 0.95, -2621.4], [-2996.8 + k * 0.95, -2624]], 0.5, C.LINE, driven); stroke([[-2979 + k * 0.85, -2628.6 + k * 0.5], [-2977.6 + k * 0.85, -2626.4 + k * 0.5]], 0.45, C.LINE, driven); }

  // lawns, and the pebbles where they used to go on
  paint(GARDENS, C.LAWN, off); paint([...EDGE, [-2915, -2832], [-2800, -2832], [-2788, -2546], [-2807, -2548], [-2820.5, -2573]], C.SHINGLE);
  // the square: long slabs of grey stone, a darker walk along its seaward side
  paint(SQUARE, C.OLBIA, off); stroke([[-2861.9, -2650.8], [-2887, -2703.4]], 3, C.PAVERS, o => o === C.OLBIA);
  for (const [x, y, r] of [[-2971, -2634, 4.6], [-2975, -2643.5, 6], [-2974.4, -2652.4, 5.8]]) paint(disc(x, y, r, 20), C.LAWN, o => o === C.OLBIA); arc(BOWL, 17.6, 20.6, 88, 170, C.LAWN);
  for (const p of [DECK_N, DECK_S]) paint(p, C.RUSSET); paint(disc(...BOWL, RIM + 0.3, 60), C.RUSSET); arc(BOWL, 15.2, 15.5, 40, 262, C.UMBER);
  paint([pit(0, 0), pit(0, WIDE), pit(LONG, WIDE), pit(LONG, 0)], C.OLBIA); paint(FLOOR, C.KORDON); paint(NOZZLES, C.SLATE);
  for (const [x, y] of PITS) paint([[x - 1, y - 0.5], [x + 0.5, y - 1], [x + 1, y + 0.5], [x - 0.5, y + 1]], C.SOIL); for (const [x, y] of YOUNG) paint(disc(x, y, 0.8, 8), C.SOIL);

  // the gardens: rings of smooth green-grey concrete, of boards and of worn yellow, with what is in them
  arc(G3, 18.6, 21.6, 0, 360, C.SLATE); arc(G3, 18.6, 21.6, -130, -62, C.BRICKS); arc(G3, 15, 18.4, 140, 226, C.BOARDS);
  arc(G2, 14.3, 18.4, -52, 118, C.SLATE); arc(G2, 14.3, 18.4, 118, 146, C.BRICKS); arc(G2, 10.6, 14.1, -62, 130, C.OCHRE); arc(G2, 12.2, 15.6, 232, 253, C.OCHRE); paint(disc(...G2, 10, 40), C.BARK);
  arc(G1, 13.4, 16, 118, 262, C.SLATE); arc(G1, 10.2, 13.5, 0, 360, C.BOARDS); paint(disc(...G1, 10.6, 40), C.RIM); paint(disc(...G1, 10.3, 40), C.RUBBER);
  for (const [x, y, r] of [[-2968.6, -2700.6, 1.4], [-2969, -2696, 1.1], [-2966, -2705.4, 0.8], [-2956, -2694, 0.7]]) paint(disc(x, y, r, 7), C.LOOSE, o => o === C.RUBBER);
  paint(offset(ccw(TRACK), 2.1), C.PLAZA); paint(TRACK, C.PLAZA);
  paint(disc(...G4, 14.6, 44), C.LAWN, off); arc(G4, 12.8, 16, 22, 82, C.BRICKS); arc(G4, 14.2, 16.8, 152, 200, C.BOARDS); arc(G4, 13.6, 16.4, 200, 262, C.SLATE); arc(G4, 14.6, 15, -98, 22, C.RIM);
  arc(G5, 19.4, 21.4, 132, 294, C.SLATE); arc(G5, 19.4, 21.4, 56, 118, C.KORDON); arc(G5, 13, 15.6, 0, 360, C.BOARDS); paint(disc(...G5, 13, 48), C.ROSE);
  for (const a of [147, 27, -93]) { for (const q of [...pieces(polar(G5, 6.2, a), 1.95, 2.2, 0, 360, 0.8)]) paint(q, C.LINE); }
  for (const a of [147, 27, -93]) for (const [w, c] of [[4.2, C.LINE], [3.7, C.ACRYLIC]]) stroke([G5, polar(G5, 6.6, a)], w, c, () => true); paint(disc(...G5, 2.2, 18), C.ACRYLIC);
  // walks: the promenade in slabs that do not quite meet, the grove's floor, narrow ones across the lawns
  paint(GROVE, C.PLAZA, off);
  WALK.slice(1).forEach((q, i) => { const p = WALK[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], o = i & 1 ? 0.8 : -0.8; stroke([[p[0] + n[0] * o, p[1] + n[1] * o], [q[0] + n[0] * o, q[1] + n[1] * o]], 5, C.KORDON, z => off(z) && z !== C.OLBIA); });
  stroke([[-2921.5, -2725.5], [-2902.5, -2741]], 2, C.PLAZA); stroke([[-2960.3, -2802.6], [-2943, -2819.7]], 1.6, C.KORDON); stroke([[-2997, -2819.4], [-2979, -2821], [-2961.7, -2822.2], [-2944, -2823.4]], 1.8, C.PATH);
  // north of the square: walks to the cafés
  for (const l of [[[-2878, -2571.8], [-2864.6, -2572.2], [-2869, -2582.6]], [[-2849, -2572], [-2839, -2585.6], [-2836, -2592]], [[-2843.4, -2609.4], [-2835, -2614.6]], [[-2852, -2620], [-2847, -2624]]] as P[][]) stroke(l, 2.2, C.PLAZA); paint([[-2878, -2582], [-2857, -2580], [-2838, -2590], [-2847, -2612], [-2855, -2620], [-2878, -2608]], C.PLAZA, off);
}

interface Hand extends Kit { clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void }
export function olbiaShapes(kit: Hand) {
  if (!HERE()) return;
  const { add, box, heightAt, clear, classAt, person, car } = kit, { prism, turn } = builder(kit);
  const flat = (o: Partial<Prism>): Partial<Prism> => ({ roof: Roof.PLAIN, ...o }), WHITE = 0xf3f1ea, NAVY = 0x2c3350, SLAT = 0x6e4a3a, STONE = 0x6f7d7c, PALE = 0xa5b1ad;
  const rod = (a: P, h0: number, b: P, h1: number, r: number, c: number, airy = true) => add({ k: "limb", from: [...a, h0], to: [...b, h1], r0: r, r1: r, c, airy, dark: true });
  const tree = (x: number, y: number, r: number, h: number, kind: "leaf" | "bush" = "leaf") => add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind, seed: Math.round(x * 7 + y * 3) });
  /** A low wall along part of a ring. */
  const kerb = (c: P, r: number, from: number, to: number, w: number, h: number, wc = 0xd9d6cc, rc = WHITE) => { for (const q of pieces(c, r, r + w, from, to, 1.4)) { const g = heightAt(...q[0]); prism(ccw(q), g - 0.3, g + h, flat({ wc, rc, airy: true })); } };
  const along = (l: P[], step: number, call: (x: number, y: number, u: P) => void) => walk(l, step, step / 2, (x, y, dx, dy) => call(x, y, [dx, dy]));

  // ---- the amphitheatre --------------------------------------------------------------------------------------
  const base = heightAt(BOWL[0] + 9, BOWL[1] - 20), floor = (x: number, y: number) => base + slope(x, y);
  for (const q of pieces(BOWL, RIM - 0.5, RIM + 0.5, 38, 262, 1.6)) { const [x, y] = q[0], t = floor(x, y) + 0.35; prism(ccw(q), base - 0.4, t, flat({ wc: 0x6a4a3e, rc: 0xa9877a })); }
  for (const q of pieces(BOWL, RIM - 0.1, RIM + 0.12, 38, 262, 1.6)) { const [x, y] = q[0], t = floor(x, y) + 0.35; prism(ccw(q), t + 0.15, t + 1.05, flat({ wc: 0xb4262b, rc: 0xd2474a, airy: true })); }
  {   // steps of dark boards across the slope, in lengths with ways up between them
    const up = polar([0, 0], 1, HIGH), side: P = [-up[1], up[0]];
    for (let k = 0; k < 8; k++) { const a = 3 + k * 1.35, half = Math.sqrt(14.6 ** 2 - a * a) * 0.86, n = Math.max(2, Math.round(half / 2.6)), l = (2 * half) / n; for (let i = 0; i < n; i++) { const s = -half + (i + 0.5) * l, x = BOWL[0] + up[0] * a + side[0] * s, y = BOWL[1] + up[1] * a + side[1] * s, f = floor(x, y); box(x, y, side, l - 0.9, 0.62, f - 0.2, f + 0.42, { wc: 0x4f352c, rc: i + k & 1 ? 0x8a6556 : 0x7c594b, roof: Roof.PLAIN }); } }
    // the red screen on white legs: level along its top, deepest in the middle, words in white on the side to the sea
    const mid = -25, span = 52, foot = (u: number) => base + 2.3 + 2.3 * Math.abs(u) ** 1.8, top = base + 6.9, N = 34;
    for (let i = 0; i < N; i++) {
      const u = -1 + (2 * i + 1) / N, [q] = pieces(SCREEN, 12.8, 13.9, mid + (u - 1 / N) * span, mid + (u + 1 / N) * span, 9);
      prism(ccw(q), foot(u), top, flat({ wc: i & 1 ? 0xb8272d : 0xa82228, rc: i & 1 ? 0xe9cdc6 : 0xcf5a58, bright: true }));
    }
    const words = [[6, 9, 2, 7], [7, 2, 5, 5, 8]], unit = 0.34;   // two lines of handwriting, too small to be read
    words.forEach((line, row) => { const l = line.reduce((n, w) => n + w + 1.4, 0) * unit; let s = -l / 2; for (const w of line) { for (let k = 0; k < w; k++) { const a = mid + 6 + ((s + (k + 0.5) * unit) / 13.95) * 57.3, [x, y] = polar(SCREEN, 14, a), z = base + 5.2 - row * 1.15, tall = hash(k, w, row) < 0.35 ? 0.34 : 0.12; box(x, y, polar([0, 0], 1, a + 90), unit * 0.86, 0.1, z - 0.2, z + 0.12 + tall, { wc: 0xffffff, rc: 0xffffff, airy: true, bright: true }); } s += (w + 1.4) * unit; } });
    for (const u of [-0.86, -0.3, 0.3, 0.86]) for (const e of [-2.4, 2.4]) { const a = mid + u * span + e; rod(polar(SCREEN, 13.1, a), base, polar(SCREEN, 13.4, a - e * 0.35), foot(u) + 0.4, 0.17, WHITE, false); if (e > 0) for (let z = 0.4; z < foot(u) - base; z += 0.8) rod(polar(SCREEN, 13.15, a), base + z, polar(SCREEN, 13.15, a - 4.4), base + z + 0.5, 0.06, WHITE); }
  }
  for (const [k, [x, y]] of ([[-2970.6, -2669.6], [-2963, -2673.6]] as P[]).entries()) { const g = heightAt(x, y); turn(x, y, [[g, 0.2], [g + 26, 0.1]], 0xe9ebea); if (k) add({ k: "flag", x, y, t: g + 25.6, g: 3.6 }); }

  // ---- the hollow with the fountain --------------------------------------------------------------------------
  {
    const tier = (a0: number, a1: number, c0: number, c1: number, k: number, wood: boolean) => { const m = (a0 + a1) / 2, [x, y] = pit(m, (c0 + c1) / 2), t = base - (depth(m) * k) / 3 + 0.04; prism(ccw([pit(a0, c0), pit(a1, c0), pit(a1, c1), pit(a0, c1)]), base - DEEP - 0.4, t, flat({ wc: STONE, rc: k & 1 ? 0xb9c4bf : PALE })); if (wood) box(x, y, a1 - a0 > c1 - c0 ? U : V, Math.max(a1 - a0, c1 - c0) - 0.1, 0.6, t, t + 0.12, { wc: 0x4f352c, rc: SLAT, roof: Roof.PLAIN, airy: true }); };
    for (let k = 0; k < 3; k++) {
      const e = k * 0.95; for (let c = e; c < WIDE - e; c += 3) tier(e, e + 0.95, c, Math.min(c + 3, WIDE - e), k, k < 2 && ((c / 3 | 0) % 6 === (k ? 4 : 1) || (c / 3 | 0) % 6 === (k ? 5 : 2)));
      for (let a = e; a < 27; a += 3) tier(a, a + 3, e, e + 0.95, k, k < 2 && [k ? 2 : 1, k ? 3 : 2, k ? 6 : 5, 7].includes(a / 3 | 0)); for (let a = e; a < 31; a += 3) tier(a, a + 3, WIDE - e - 0.95, WIDE - e, k, k < 2 && [k ? 2 : 1, k ? 3 : 2, k ? 6 : 5, 7].includes(a / 3 | 0));
    }
    // jets straight out of the paving, and leaning masts round them
    const [p, q, , s] = NOZZLES; for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const u = (i + 0.5) / 6, v = (j + 0.5) / 7, x = p[0] + (q[0] - p[0]) * u + (s[0] - p[0]) * v, y = p[1] + (q[1] - p[1]) * u + (s[1] - p[1]) * v, g = heightAt(x, y), h = 0.9 + hash(i, j, 881) * 1.7; prism(disc(x, y, 0.42, 8), g, g + 0.06, flat({ wc: 0xd3eef2, rc: 0xd3eef2, airy: true })); add({ k: "limb", from: [x, y, g], to: [x, y, g + h], r0: 0.09, r1: 0.16, c: 0xeefafc, airy: true, dark: true }); }
    for (let k = 0; k < 12; k++) { const a = 15 + k * 30, b = polar(SPRING, 11.6, a), t = polar(SPRING, 13, a + (k & 1 ? 4 : -4)), m: P = [b[0] + (t[0] - b[0]) * 0.8, b[1] + (t[1] - b[1]) * 0.8], g = heightAt(...b); if (!clear(...b, 0.4)) continue; rod(b, g, m, g + 3.9, 0.12, NAVY); rod(m, g + 3.9, t, g + 4.9, 0.12, 0xffffff); }
  }
  // old trees in raised beds, rows of young ones, white rings to sit on
  const bed = (x: number, y: number, l: number, w: number, r: number, h: number) => { const g = heightAt(x, y); box(x, y, U, l, w, g - 0.2, g + 0.5, { wc: SLAT, rc: 0x7c594b, roof: Roof.PLAIN }); box(x, y, U, l - 0.9, w - 0.9, g + 0.4, g + 0.55, { wc: 0x6b4a35, rc: 0x7a5a40, roof: Roof.PLAIN }); tree(x, y, r, h); };
  bed(-2883.1, -2661, 6.4, 4.2, 4.6, 6.5); bed(-2896.9, -2678.3, 4.4, 4, 3, 5.6); bed(-2885.2, -2669.8, 4.2, 3.6, 2.4, 4.6); bed(-2880.6, -2654.8, 4, 3.2, 2, 4.2);
  for (const [k, [x, y]] of YOUNG.entries()) tree(x, y, 1.6 + hash(k, 882) * 0.5, 3.6 + hash(k, 883) * 0.8); for (const [k, [x, y]] of PITS.entries()) tree(x, y, 1.05 + hash(k, 884) * 0.4, 2.8);
  for (const [k, [x, y]] of ([[-2928.9, -2658.2], YOUNG[3], YOUNG[5], YOUNG[7], YOUNG[0], YOUNG[9]] as P[]).entries()) { const g = heightAt(x, y); prism(disc(x, y, 2, 18), g + 0.12, g + 0.5, flat({ wc: 0xd9d8d2, rc: 0xffffff, airy: true })); prism(disc(x, y, 1.25, 14), g, g + 0.52, flat({ wc: 0x6b4a35, rc: k ? 0x7a5a40 : 0x59616a, airy: true })); for (const q of pieces([x, y], 1.4, 1.95, 200 + k * 40, 320 + k * 40, 1)) prism(ccw(q), g + 0.5, g + 0.56, flat({ wc: SLAT, rc: 0x8a5f48, airy: true })); }
  // low dark walls on two sides, benches by the decks, lamps, bicycles in a rack, the hut at the way in
  for (const l of [[[-2890, -2635.8], [-2862.8, -2649.5]], [[-2917.5, -2690.2], [-2898, -2699.3]]] as P[][]) along(l, 3, (x, y, u) => { const g = heightAt(x, y); box(x, y, u, 3.1, 0.55, g - 0.3, g + 0.85, { wc: 0x6f7b7a, rc: 0x97a3a0, roof: Roof.PLAIN }); });
  for (const [x, y] of [[-2854.4, -2656], [-2857.4, -2663], [-2873.8, -2700.4], [-2876.4, -2707], [-2863, -2676], [-2867, -2685], [-2872, -2662], [-2877, -2673]] as P[]) { const g = heightAt(x, y); box(x, y, V, 2.6, 0.8, g, g + 0.48, { wc: 0x4f352c, rc: 0x7c594b, roof: Roof.PLAIN }); }
  along([[-2981, -2660.8], [-2957, -2670.4]], 4, (x, y, u) => { const g = heightAt(x, y); box(x, y - 0.6, u, 3.4, 0.7, g, g + 0.8, { wc: 0x3d6e2c, rc: 0x5b9a3d, roof: Roof.PLAIN }); });
  along([[-2956.7, -2670.4], [-2943.3, -2677]], 1.3, (x, y) => { const g = heightAt(x, y); box(x, y, V, 1.6, 0.14, g + 0.2, g + 0.85, { wc: 0x2d3238, rc: 0x4b5258, airy: true }); });
  { const [x, y] = [-2944.8, -2613.4], g = heightAt(x, y), u: P = [0.9, 0.44]; box(x, y, u, 3.6, 2.5, g, g + 2.5, { wc: 0xf4f4f0, rc: 0xfafafa }); box(x, y, u, 2.4, 2.6, g + 1.1, g + 1.9, { wc: 0x59707c, rc: 0xfafafa, airy: true }); }
  for (const p of [[-2866, -2652.6], [-2872.4, -2666], [-2878.8, -2679.4], [-2885.2, -2692.8], [-2905, -2694], [-2922, -2685.6], [-2938, -2676], [-2912, -2627], [-2896, -2634.6], [-2928, -2634], [-2930, -2668], ...WALK.slice(1).map(q => [q[0] + 3.4, q[1] - 1.6])] as P[]) add({ k: "lamp", x: p[0], y: p[1], b: heightAt(...p), h: 5, warm: true });

  // ---- the gardens -------------------------------------------------------------------------------------------
  kerb(G1, 13.4, 16, 116, 0.5, 0.55); kerb(G2, 18.4, -50, 118, 0.5, 0.6); kerb(G2, 14.1, -46, 24, 0.45, 0.5); kerb(G2, 9.6, 34, 76, 0.6, 0.5, 0xd9d6cc, 0x9c8a7c);
  kerb(G3, 18.4, 168, 224, 0.55, 0.75, 0xc9c8c0, 0x9c8a7c); kerb(G3, 21.6, -48, 3, 0.5, 0.7); kerb(G4, 16, 23, 78, 0.5, 0.65); kerb(G4, 12.4, 30, 78, 0.45, 0.5); kerb(G4, 13.8, 158, 200, 0.45, 0.6); kerb(G5, 15.8, 92, 150, 0.45, 0.55); kerb(G5, 21.4, 236, 292, 0.5, 0.65);
  const bar = (x: number, y: number, u: P, l: number, h: number, c: number) => { const g = heightAt(x, y), a: P = [x - (u[0] * l) / 2, y - (u[1] * l) / 2], b: P = [x + (u[0] * l) / 2, y + (u[1] * l) / 2]; for (const p of [a, b]) rod(p, g, p, g + h, 0.09, c, false); rod(a, g + h, b, g + h, 0.09, c); };
  // exercise: black frames towards the sea, white bars, pebbles of white concrete
  for (let k = 0; k < 4; k++) { bar(-2955.6 + k * 1.2, -2703.4 + k * 1.3, [0.74, -0.67], 2.6, 2.7, 0x24282d); bar(-2956.6 + k * 1.2, -2704.2 + k * 1.3, [0.67, 0.74], 1.7, 2.7, 0x24282d); }
  for (const o of [0, 0.7]) bar(-2963 + o, -2697 - o * 0.6, [0.86, 0.5], 3, 1.2, 0xf4f4f0); bar(-2959.6, -2706, [0.96, 0.28], 2.4, 2.4, 0x24282d);
  for (const [x, y, r, h] of [[-2968.6, -2700.8, 0.95, 0.5], [-2968.4, -2696.2, 1, 0.55], [-2960.7, -2709.1, 0.8, 0.45], [-2955, -2697.8, 1, 0.8], [-2952.6, -2702.4, 0.5, 0.45], [-2953.2, -2704.2, 0.5, 0.45], [-2967.9, -2706, 0.45, 0.4]]) { const g = heightAt(x, y); turn(x, y, [[g, r * 0.8], [g + h * 0.5, r], [g + h, r * 0.5]], 0xf6f5f0); }
  {   // play: two brown-roofed towers with a bridge and a red slide, swings, a carousel, a green horse on a spring
    const g = heightAt(...G2), post = 0x3a302c, towers: [number, number, number][] = [[-2936, -2713.6, 1.5], [-2932.4, -2715.6, 1.5]];
    for (const [x, y, f] of towers) { for (const i of [-0.9, 0.9]) for (const j of [-0.9, 0.9]) rod([x + i, y + j], g, [x + i, y + j], g + f + 2, 0.1, post, false); box(x, y, [1, 0], 2, 2, g + f - 0.15, g + f, { wc: post, rc: 0x9a7a5c, roof: Roof.PLAIN }); box(x, y - 0.95, [1, 0], 1.9, 0.1, g + f, g + f + 0.8, { wc: 0xe0584c, rc: 0xe0584c, airy: true }); box(x, y, [1, 0], 2.5, 2.5, g + f + 2, g + f + 2.1, { wc: 0x5a463a, rc: 0x7a5f4c, roof: Roof.HIP, slope: 0.55 }); }
    for (let i = 0; i < 6; i++) box(-2937.4 - i * 0.5, -2714 - i * 0.25, [0.9, 0.45], 0.6, 0.8, g, g + 1.5 - i * 0.24, { wc: 0xe2463c, rc: 0xf0625a, roof: Roof.PLAIN, airy: true }); box(-2934.2, -2714.6, [0.87, -0.48], 2.2, 0.9, g + 1.2, g + 1.35, { wc: post, rc: 0x4f9a4f, airy: true });
    bar(-2938.6, -2707, [0.8, 0.6], 4.6, 2.5, post); for (const o of [-1, 1]) box(-2938.6 + o * 0.8, -2707 + o * 0.6, [0.8, 0.6], 0.55, 0.35, g + 0.5, g + 0.62, { wc: 0xd9482f, rc: 0xd9482f, airy: true });
    turn(-2941.2, -2710.2, [[g, 0.9], [g + 0.3, 0.95], [g + 0.35, 0.4]], WHITE); box(-2936.4, -2719, [0.7, -0.7], 1.3, 0.3, g + 0.4, g + 1, { wc: 0x4fae4a, rc: 0x67c45c }); tree(-2929.4, -2707.6, 3.4, 7.4);
  }
  {   // the pump track: a black wave of a wall, banked at the corners; painted boards on two of its sides
    const ring = ccw(TRACK), out = offset(ring, 0.1), inner = offset(ring, -1.35), corners: P[] = [[-2967.4, -2724.4], [-2955.4, -2732.2], [-2967.6, -2739.2]]; let run = 0;
    ring.forEach((p, i) => { const j = (i + 1) % ring.length, l = Math.hypot(ring[j][0] - p[0], ring[j][1] - p[1]), n = Math.max(1, Math.round(l / 0.8)); for (let k = 0; k < n; k++, run += l / n) { const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q = [mix(out[i], out[j], k / n), mix(out[i], out[j], (k + 1) / n), mix(inner[i], inner[j], (k + 1) / n), mix(inner[i], inner[j], k / n)], near = Math.min(...corners.map(c => Math.hypot(q[0][0] - c[0], q[0][1] - c[1]))), h = near < 4 ? 1.5 - near * 0.09 : 0.7 + 0.4 * Math.sin(run * 1.35), g = heightAt(...q[0]); prism(ccw(q), g, g + h, flat({ wc: near < 3.6 ? (i < 5 ? 0x2f8f86 : 0x24406e) : 0x23262b, rc: 0x3f444b })); } });
  }
  for (const [x, y] of CUBES) { const g = heightAt(x, y); box(x, y, [0.8, 0.6], 0.85, 0.85, g, g + 0.6, { wc: 0xd9d6cc, rc: 0xfafaf6, roof: Roof.PLAIN }); }
  for (const [x, y, u] of [[-2984.7, -2767.2, [0.8, 0.6]], [-2990.6, -2795.4, [-0.5, 0.87]]] as [number, number, P][]) { const g = heightAt(x, y); box(x, y, u, 2.6, 1.1, g, g + 0.6, { wc: 0xd9d6cc, rc: 0xfafaf6, roof: Roof.PLAIN }); }
  for (const [k, [x, y]] of BOXES.entries()) { const g = heightAt(x, y); box(x, y, [Math.cos(k), Math.sin(k)], 1.35, 1.35, g, g + 1.1, { wc: 0x2f5f28, rc: [0x4f8a36, 0x5b9a3d, 0x47802f][k % 3], roof: Roof.PLAIN }); }
  {   // three hoops on one mast in the middle of the ball court
    const g = heightAt(...G5); turn(...G5, [[g, 0.2], [g + 3.6, 0.16]], 0x4b5258); for (const a of [147, 27, -93]) { const p = polar(G5, 1.2, a), e = polar([0, 0], 1, a + 90); rod(G5, g + 3.3, p, g + 3.3, 0.07, 0x4b5258); box(...p, e, 1.8, 0.1, g + 2.8, g + 3.9, { wc: 0xfafafa, rc: 0xffffff, bright: true }); turn(...polar(G5, 1.65, a), [[g + 3, 0.3], [g + 3.08, 0.3]], 0xe0662c); }
  }
  const lanes = new Set<number>([C.CYCLE, C.ASPHALT, C.SETTS]);
  for (const [x, y, r] of TREES) if (clear(x, y, 0.5) && !lanes.has(classAt(x, y))) tree(x, y, r, 2.6 + r * 1.15);
  for (const [k, [x, y]] of PALMS.entries()) if (clear(x, y, 0.5) && !lanes.has(classAt(x, y))) add({ k: "palm", x, y, b: heightAt(x, y), h: 6 + hash(k, 885) * 2.4, r: 2.6, seed: k * 13 });
  // the grove: white trunks in rows across, each in a square of red bark
  const wood = offset(ccw(GROVE), -0.9); for (let i = -9; i < 10; i++) for (let j = -10; j < 11; j++) { const k = i * 31 + j, x = -2939 + (U[0] * i + V[0] * j) * 4.35 + (hash(k, 886) - 0.5) * 0.9, y = -2784 + (U[1] * i + V[1] * j) * 4.35 + (hash(k, 887) - 0.5) * 0.9; if (!inside(wood, x, y) || classAt(x, y) !== C.PLAZA || !clear(x, y, 0.6) || hash(k, 888) < 0.08) continue; const g = heightAt(x, y); box(x, y, U, 1.4, 1.4, g, g + 0.08, { wc: 0x8a4a3a, rc: 0x9a5a48, roof: Roof.PLAIN, airy: true }); tree(x, y, 1.45 + hash(k, 889) * 0.6, 3.4 + hash(k, 890)); }
  for (const [x, y] of [[-2944.2, -2784], [-2938.5, -2798.6], [-2922, -2796.4], [-2929.2, -2811.4], [-2912, -2757], [-2897, -2727.4]] as P[]) { const g = heightAt(x, y); box(x, y, V, 2.3, 0.9, g, g + 0.5, { wc: 0x4f352c, rc: 0x7c594b, roof: Roof.PLAIN }); }

  // ---- the shore ---------------------------------------------------------------------------------------------
  along(EDGE, 2.4, (x, y, u) => { const g = heightAt(x + u[1] * 1.8, y - u[0] * 1.8); if (![-1.6, 0, 1.6].some(o => inside(DECK_N, x + o, y) || inside(DECK_S, x + o, y))) box(x, y, u, 2.5, 0.6, g - 2.4, g + 0.3, { wc: 0xcfc6b4, rc: 0xf6f0e2, roof: Roof.PLAIN, airy: true }); });
  for (const [p, a, b] of [[DECK_N, 1, 2], [DECK_S, 1, 2]] as [P[], number, number][]) {   // boarded decks with broad steps to the pebbles
    along([...p, p[0]], 1.5, (x, y, e) => box(x, y, e, 1.6, 0.5, base - 2.4, base + 0.12, { wc: 0x5a3f36, rc: 0x8a6659, roof: Roof.PLAIN })); const l = Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1]), u: P = [(p[b][0] - p[a][0]) / l, (p[b][1] - p[a][1]) / l], n: P = [-u[1], u[0]];
    for (let k = 0; k < 3; k++) { const o = 0.45 + k * 0.85; box((p[a][0] + p[b][0]) / 2 + n[0] * o, (p[a][1] + p[b][1]) / 2 + n[1] * o, u, l - 0.4, 0.86, base - 2.6, base - 0.2 - k * 0.32, { wc: 0x5a3f36, rc: k & 1 ? 0x9a7468 : 0x8a6659, roof: Roof.PLAIN }); }
  }
  for (let k = 0; k < 4; k++) box(-2857.2 + k * 0.62, -2684.2 - k * 0.27, [0.403, 0.915], 20, 0.66, base - 2.6, base - 0.1 - k * 0.24, { wc: 0xb9c2be, rc: k & 1 ? 0xdfe3dd : 0xcbd3ce, roof: Roof.PLAIN });
  {   // lavatories and showers under a grey roof, and the lifeguards' white hut out on the pebbles
    const p: P[] = [[-2907.4, -2774.7], [-2899.9, -2775.8], [-2903.5, -2784.7], [-2909.9, -2781.9]], g = heightAt(-2908, -2779); prism(ccw(p), g - 2, g + 2.8, flat({ wc: 0xd9d6cc, rc: 0x9aa39f })); box(-2903.2, -2775.4, [0.98, -0.16], 6, 1.8, g + 2.6, g + 3.6, { wc: 0xf4f4f0, rc: 0xffffff }); box(-2904.4, -2783.4, [0.92, 0.4], 4, 0.3, g - 0.6, g + 1.6, { wc: 0x59707c, rc: 0x59707c });
    const [x, y] = [-2884.4, -2751.4], b = heightAt(x, y); for (const i of [-1, 1]) for (const j of [-1, 1]) rod([x + i, y + j], b, [x + i, y + j], b + 1.6, 0.12, WHITE, false); box(x, y, U, 2.8, 2.8, b + 1.5, b + 1.7, { wc: WHITE, rc: 0x9a7468 }); box(x, y, U, 2.2, 2, b + 1.7, b + 3.6, { wc: 0xf4f4f0, rc: 0xfafafa }); box(x, y, U, 3, 2.7, b + 3.6, b + 3.8, { wc: 0xc8372d, rc: 0xffffff });
  }

  // ---- the cafés north of the square ---------------------------------------------------------------------------
  {
    const g = heightAt(-2866, -2596), BEIGE = 0xe6d6bf, SAIL = 0xecd9c0, roof = (p: P[], h: number, rc: number, wc = 0xd9cdbb, o: Partial<Prism> = {}) => prism(ccw(p), g - 0.5, g + h, flat({ wc, rc, ...o })), awning = (p: P[], h: number) => { prism(ccw(p), g + h, g + h + 0.18, flat({ wc: SAIL, rc: SAIL })); for (const q of p) rod(q, g, q, g + h, 0.09, 0x59493e); };
    roof([[-2871.7, -2590.7], [-2859, -2588], [-2858.3, -2593.3], [-2870.7, -2596.3]], 4.4, 0xd9c6aa, 0x5f6b70); roof([[-2865.6, -2595.4], [-2857.4, -2593.7], [-2856, -2602.4], [-2863.6, -2601.6]], 3.7, BEIGE, 0x6f7b80);
    roof([[-2870.7, -2596.3], [-2865.6, -2595.4], [-2864, -2601.4], [-2863.8, -2604.8], [-2867, -2607], [-2871, -2605.6], [-2876, -2602.6], [-2874.6, -2599.6]], 3.4, 0xe3d3bb, 0x7b878a);
    for (const p of [[[-2878, -2586.4], [-2870, -2584.7], [-2869.6, -2588.3], [-2877.4, -2591]], [[-2867, -2584.6], [-2858, -2582.4], [-2857.6, -2586.3], [-2866, -2588.3]], [[-2859, -2588], [-2856.6, -2587.4], [-2856, -2592.6], [-2858.3, -2593.3]]] as P[][]) awning(p, 2.9);
    for (const [x, y, s] of [[-2842.8, -2592.8, 5], [-2845, -2597.4, 5], [-2847.6, -2603, 5], [-2851, -2602, 4.4], [-2850.4, -2608.6, 5], [-2851.8, -2612, 4.4], [-2855.8, -2613.8, 4.2], [-2862.6, -2611.4, 4], [-2874.6, -2595.8, 3.4]]) {
      const b = heightAt(x, y), u: P = [0.42, 0.907]; box(x, y, u, s, s, b + 2.5, b + 2.68, { wc: SAIL, rc: SAIL, roof: Roof.HIP, slope: 0.6 }); for (const i of [-1, 1]) for (const j of [-1, 1]) { const o = s / 2 - 0.2, p: P = [x + (u[0] * i - u[1] * j) * o, y + (u[1] * i + u[0] * j) * o]; rod(p, b, p, b + 2.5, 0.08, 0xf4f1ea); } box(x + 0.6, y - 0.5, u, 1.1, 0.8, b, b + 0.74, { wc: 0x6e4a3a, rc: 0xb08a68 });
    }
  }
  // ---- the junction ------------------------------------------------------------------------------------------
  walk(LOOP, 20, 8, (x, y, dx, dy) => { const p: P = [x + dy * 5, y - dx * 5]; if (!lanes.has(classAt(...p))) add({ k: "lamp", x: p[0], y: p[1], b: heightAt(...p), h: 7, warm: true }); });
  along([[-2966, -2621.4], [-2956, -2612.6], [-2946, -2604.8], [-2934, -2598]], 2.6, (x, y, u) => { const g = heightAt(x, y); if (classAt(x, y) !== C.ASPHALT && classAt(x, y) !== C.CYCLE) box(x, y, u, 2.7, 0.9, g, g + 0.75, { wc: 0x4f7a2c, rc: [0x7fae42, 0x8fbb4c][Math.round(x) & 1], roof: Roof.PLAIN }); });
  for (const [k, [x, y, u]] of ([[-2983.4, -2586.8, [0.7, 0.71]], [-2978.6, -2582.4, [0.78, 0.63]]] as [number, number, P][]).entries()) car(x, y, u, 77 + k, 0xf2c230);   // taxis
  { const [x, y] = [-2987.4, -2592], g = heightAt(x, y), u: P = [0.6, 0.8]; for (const o of [-2, 2]) rod([x + u[0] * o, y + u[1] * o], g, [x + u[0] * o, y + u[1] * o], g + 2.7, 0.1, 0xe3e6e6); for (let k = 0; k < 7; k++) box(x + u[0] * (k - 3) * 1.05, y + u[1] * (k - 3) * 1.05, u, 1.1, 2.6, g + 2.7 + Math.sin(k * 0.9) * 0.3, g + 2.9 + Math.sin(k * 0.9) * 0.3, { wc: 0xdfe6e6, rc: 0xe9f1f1, roof: Roof.PLAIN }); }
  for (const [k, [x, y]] of ([[-2991, -2620.4], [-2988, -2620.6], [-2985.4, -2622.4], [-2982.4, -2622.8], [-2980, -2624.4]] as P[]).entries()) { const g = heightAt(x, y); turn(x, y, [[g, 0.7 + (k % 3) * 0.15], [g + 0.5, 0.55], [g + 0.75, 0.15]], [0xd9d2c4, 0xc3bcae, 0xe6dfd0][k % 3]); tree(x + 1.2, y - 0.8, 0.7, 0.8, "bush"); }

  // people: across the square, on the steps, at play, along the promenade
  for (let k = 0; k < 90; k++) { const x = -2976 + hash(k, 891) * 122, y = -2706 + hash(k, 892) * 92, c = classAt(x, y); if ((c === C.OLBIA || c === C.PAVERS || c === C.RUSSET || c === C.KORDON) && clear(x, y, 0.8)) person(x, y, 9100 + k); }
  for (const [k, [c, r]] of ([[G1, 9], [G1, 8], [G1, 6], [G2, 7], [G2, 8], [G2, 4], [G2, 9], [G3, 4], [G3, 3], [G5, 7], [G5, 9], [G5, 4], [G5, 10], [G4, 9], [G4, 14]] as [P, number][]).entries()) { const p = polar(c, r, hash(k, 893) * 360); if (clear(...p, 0.5)) person(...p, 9300 + k); }
  walk(WALK, 8, 4, (x, y, dx, dy, at) => person(x - dy * (hash(Math.round(at), 894) - 0.5) * 3, y + dx * (hash(Math.round(at), 895) - 0.5) * 3, 9400 + Math.round(at)));
}
