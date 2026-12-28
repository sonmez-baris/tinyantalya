// Rauf Denktaş Caddesi in Güzeloba, round the offices of Noxart Games: the block's building site, the new estate behind it, the park with the monument across
// the avenue. Plans are from the newest satellite images there were in December 2026, the fronts from photographs of 2026 and, for the neighbours, Street View (2024).
import { builder, type Kit } from "./build.ts";
import { follow, type Step } from "./follow.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, disc, hash, inside, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Known, type Prism, Roof, Wall } from "./shapes.ts";
import { measured } from "./measured.ts";

type Row = number[];
type Hand = Kit & { classAt(x: number, y: number): number; clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void };

const ZONE: P[] = [[8686, 2462], [8712, 2421], [8752, 2369], [8777, 2376], [8801, 2319], [8757, 2289], [8728, 2268], [8736, 2250], [8752, 2247], [8800, 2281], [8812, 2268], [8850, 2248], [8880, 2246], [8905, 2262], [8935, 2300], [8958, 2322], [8975, 2328], [9006, 2368], [9001, 2410], [9030, 2462], [9000, 2500], [9012, 2530], [9030, 2600], [8985, 2628], [8960, 2618], [8940, 2640], [8893, 2630], [8864, 2550], [8850, 2540], [8815, 2575], [8784, 2606], [8752, 2600], [8742, 2568], [8768, 2535], [8740, 2512], [8705, 2482]];
const HERE = GX < 9040 && GX + SPAN_X > 8650 && GY < 2650 && GY + SPAN_Y > 2210;
/** Whatever grows or stands here is drawn below. */
export const noxart = (x: number, y: number) => HERE && x > 8686 && x < 9030 && y > 2246 && y < 2640 && inside(ZONE, x, y);

const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);

// ---- its streets --------------------------------------------------------------------------------------------
/** Kaplan Sokak is drawn along the fence of the building site in OpenStreetMap; it runs five metres beside that. */
export const KAPLAN = 120328949;
export const kaplan = (p: P[]): P[] => p.flatMap(q => Math.hypot(q[0] - 8797.6, q[1] - 2415.9) < 1 ? [[8841, 2502], [8831.4, 2487.6], [8795.3, 2421.8], [8790.4, 2408]] as P[] : [q]);

/** The carriageway towards the airport; `d` is to the left of its middle, so the other one lies some twelve metres away. */
const AXIS: P[] = [[8738.7, 2248.2], [8804.9, 2291.6], [8829.7, 2309.5], [8846.6, 2323.6], [8857.2, 2334.7], [8869.9, 2349.7], [8884.2, 2371.5], [8926, 2445.5], [9016.2, 2609.8]];
const ROAD = (() => { const steps: Step[] = []; walk(AXIS, 1, 0, (x, y, dx, dy) => { steps.push({ x, y, dx, dy }); }); return follow(steps); })();
/** Strips beside it: [class, from, to] in metres to the left; they lie further out where cars park along the kerb. */
const STRIPS: Row[] = [[C.LAWN, 4.8, 7.2], [C.LAWN, 16.3, 17.9], [C.CYCLE, 17.9, 20.2], [C.KORDON, 20.2, 22.8], [C.SHOULDER, -6, -4.6]], out = (s: number, d: number) => (d > 10 && s > 290 ? d + Math.min(1.7, (s - 290) / 30) : d);

// ---- its houses ---------------------------------------------------------------------------------------------
/** Drawn by hand, gone, or never there: shadows, sheds and glasshouses traced as houses. */
export const REPLACED_NOXART = [1369934549, 1369938527, 1369934767, 1369934546, 1369934547, 1369934570, 1369934569, 914165, 914164, 914210, 914211, 914212, 914192, 914209, 914148, 914166, 914223, 914412, 914167, 914390, 914147, 914244];
const WHITE = 0xf4f1ea, SAND = 0xe3d8c4, MAUVE = 0x8c7a75, SLATE = 0x8d97a3;
/** Of the others: [storeys, roof, walls, a kind of roof other than a flat one]. */
const TOLD: Record<number, Row> = {
  1369935637: [4, SLATE, 0xf1efe9], 1369935638: [4, SLATE, 0xf4f1ea], 1369935639: [4, SLATE, 0xefe9df], 1369934770: [4, SLATE, 0xf1efe9], 1369934771: [4, SLATE, 0xf4f1ea], 1369934763: [4, SLATE, 0xefe9df], 1369934765: [4, SLATE, 0xf4f1ea], 1369934766: [4, SLATE, 0xf1efe9], 1369935659: [4, SLATE, 0xefe9df], 1369935660: [4, SLATE, 0xf4f1ea], 1369935661: [4, SLATE, 0xf1efe9],
  1369934768: [5, 0x64686d, 0xeceae6], 1369934769: [5, 0x64686d, 0xf1efe9], 670398064: [4, MAUVE, 0xf0e3cf], 670398065: [4, MAUVE, 0xf3e8cc], 670398068: [4, MAUVE, 0xf1e2c4], 670398045: [4, MAUVE, 0xf0e3cf], 670398044: [4, MAUVE, 0xf3e8cc], 670398069: [4, MAUVE, 0xf0e3cf], 670398067: [4, MAUVE, 0xf1e2c4], 670398061: [4, 0x93605c, 0xf3e8dc],
  1369938522: [4, MAUVE, 0xf4efe2], 1369938523: [3, 0xa9a591, WHITE], 1369938524: [3, MAUVE, 0xefe6d6], 1369938525: [4, 0x85777a, WHITE], 1369938526: [3, 0x7a7f86, WHITE], 1369938528: [3, 0x7a7f86, WHITE], 992284651: [4, 0x8e4f4b, 0xf3efe6],
  1369934761: [1, 0xc9764f, 0xf3e8dc, Roof.HIP], 1369934762: [1, 0xc67050, 0xefe6d6, Roof.HIP], 1369934764: [2, 0xbd6a4c, WHITE, Roof.HIP],
  1369934773: [4, 0xddd6ca, WHITE], 1369934774: [4, 0xddd6ca, 0xf3e8dc], 1369934544: [4, MAUVE, 0xf4efe2], 1369934545: [4, MAUVE, 0xf4efe2], 1369934548: [3, 0xe6dcc8, WHITE], 914149: [2, 0xf1efea, WHITE, Roof.METAL],
  1369935640: [5, 0x9a9a96, WHITE], 1369935648: [5, 0x9a9a96, WHITE], 1369935649: [5, 0x9a9a96, WHITE], 1369935641: [4, 0xa98379, 0xf3e8dc], 1369935642: [4, 0xa98379, 0xf3e8dc], 1369935643: [4, 0xa98379, WHITE], 1369935647: [3, 0x8a7b7c, 0xd9d6d0], 1369935646: [3, 0xe6dcc6, 0xe9e4da], 1369934568: [3, 0xe3d8c2, 0xcfd2d3],
  1369934558: [2, 0x9a5a50, 0xe9e4da], 1369934565: [2, 0xcfc6b4, 0x5a5f66], 1369934566: [2, 0xcfc6b4, 0x4b4f55], 1369934567: [3, 0x7d7480, 0xe9e7e4], 1369934564: [4, SAND, WHITE],
};
/** The estate behind the building site, finished since: five blocks, their backs rounded; and the flats over the garages next door. */
const HOUSES: { p: P[]; floors: number; rc: number; wc: number }[] = ([
  [4, 0x8f7f76, 0xefe9df, [[8757.9, 2501.7], [8761.7, 2507.5], [8767.5, 2514.6], [8775.4, 2520.7], [8790, 2508.2], [8781.3, 2496.3], [8771.8, 2489.2]]], [4, 0x8a7a72, WHITE, [[8739.2, 2485], [8754.2, 2495.4], [8761.7, 2486.7], [8768.8, 2475], [8753.3, 2463.3], [8744.2, 2475.8]]],
  [4, 0x8f7f76, WHITE, [[8799.2, 2504.6], [8810.8, 2500.8], [8822.1, 2492.5], [8812.9, 2475.4], [8800, 2480], [8790.4, 2485.4]]], [4, 0x8a7a72, 0xefe9df, [[8786.7, 2480], [8796.3, 2475.4], [8808.8, 2468.3], [8802.1, 2455], [8790.8, 2460.4], [8779.6, 2467.1]]],
  [4, 0x8f7f76, WHITE, [[8775, 2459.6], [8788.3, 2455], [8797.5, 2447.9], [8788.8, 2430.8], [8776.7, 2435.8], [8766.3, 2443.3]]], [6, 0xe6dccb, 0xf1ddd0, [[8798, 2356], [8810.5, 2368.5], [8818.5, 2356.4], [8806.5, 2345.2]]],
] as [number, number, number, P[]][]).map(([floors, rc, wc, p]) => ({ p: ccw(p), floors, rc, wc }));
const FIRST = 996000;
export const noxartHouses = () => HERE ? HOUSES.map((h, i) => ({ id: FIRST + i, p: h.p, t: { building: "yes" } as Record<string, string> })) : [];
export function knownNoxart(id: number): Known | undefined {
  const h = HOUSES[id - FIRST]; if (h) return { floors: h.floors, wall: Wall.FLATS, roof: Roof.FLAT, wc: h.wc, rc: h.rc, floor: 3.05 };
  const t = TOLD[id]; if (t) return { floors: t[0], wall: t[0] > 2 ? Wall.FLATS : t[3] === undefined ? Wall.GLASS : Wall.PLAIN, roof: t[3] ?? Roof.FLAT, wc: t[2], rc: t[1], slope: 0.4, floor: 3.05 };
}

// ---- its ground ---------------------------------------------------------------------------------------------
const ESTATE: P[] = [[8751, 2499], [8736.7, 2483.3], [8749, 2463], [8757.5, 2450], [8773.3, 2436.7], [8790, 2430], [8828.3, 2492.5], [8790.8, 2514.6], [8774.6, 2525]];
const FRONT = [186, 200, 214, 228, 244, 262, 284].map(s => ROAD.at(s, 25.4));   // its fence along the avenue
const SITE: P[] = [[8846, 2497], [8837.4, 2487], [8829.4, 2473.6], [8799.6, 2418.6], ...FRONT, [8893, 2480], [8867, 2497.4], [8853, 2502.6]];
/** Lawn round the square with the monument, the square, and the hedge in it. */
const PARK: P[] = [[8814, 2289.4], [8856, 2327], [8871.4, 2343], [8933, 2325.6], [8937, 2321], [8918, 2297], [8906, 2289.4], [8822, 2275.4]], PLAZA: P[] = [[8865, 2323.9], [8874.4, 2284.2], [8914.4, 2292.8], [8905, 2333.3]], INNER: P[] = [[8875.6, 2317.2], [8881.1, 2295], [8902.8, 2301.1], [8897.8, 2322.8]], MONUMENT: P = [8889.4, 2308.9];
const WILD: P[] = [[8705, 2470], [8733, 2485], [8748, 2463], [8764, 2442], [8773, 2434], [8788, 2428], [8792, 2404], [8796, 2378], [8778, 2376], [8752, 2371], [8722, 2412], [8696, 2452]];
/** What lies on the ground, one over the other. */
const LAID: [number, P[]][] = [
  // the wild plot, the track across it, cars left in the dust
  [C.DUNE, WILD], ...Array.from({ length: 70 }, (_, k): [number, P[]] => [hash(k, 1932) < 0.72 ? C.GRASS : C.GROVE, disc(8708 + hash(k, 1933) * 54, 2388 + hash(k, 1934) * 78, 1.4 + hash(k, 1935) * 3.6, 9)]).filter(([, p]) => p.every(q => inside(WILD, ...q))),
  // the estate: drives, lawns between the blocks, bare terraces
  [C.PAVERS, ESTATE], [C.LAWN, [[8787, 2480.4], [8813.6, 2474.4], [8809.6, 2468.6], [8791, 2477.6]]], [C.LAWN, [[8779, 2466], [8801.6, 2453.8], [8798, 2448.6], [8778, 2459.6]]], [C.LAWN, [[8765.4, 2483.6], [8770, 2485], [8773, 2481], [8770, 2475]]], [C.SOIL, [[8757, 2501], [8771, 2488.6], [8763, 2486.6], [8755, 2495.6]]], [C.SOIL, [[8754.4, 2463], [8766.6, 2471.4], [8763, 2461], [8757.6, 2454]]], [C.LAWN, [[8791, 2513], [8826, 2492.6], [8823, 2492], [8811, 2501.4], [8799, 2505.4]]], [C.PARKING, [[8776, 2491], [8787, 2484], [8767, 2446], [8757.6, 2453.6]]],
  // sheds of black net behind it, and a garden with old houses
  [C.DUNE, [[8770, 2533], [8791, 2516], [8829, 2494.6], [8850, 2524], [8816, 2570], [8779, 2541]]], [C.LAWN, [[8755, 2600], [8784, 2604], [8815, 2572], [8784, 2546], [8770, 2540], [8748, 2566]]], [C.DUNE, [[8772, 2584], [8792, 2584], [8806, 2572], [8794, 2562], [8778, 2572]]], [C.PATH, [[8755, 2556], [8760, 2556], [8769, 2541], [8778, 2531], [8792, 2517], [8788, 2513], [8771, 2525], [8766, 2537]]],
  // the building site
  [C.DUNE, SITE], [C.SHOULDER, [[8845, 2492], [8860, 2486], [8868, 2476], [8858, 2474], [8844, 2482]]], [C.GRASS, [[8842, 2493], [8838, 2482], [8805, 2420], [8801.4, 2420.4], [8831, 2473]]],
  // Noxart's forecourt and the cars' yard behind; the garages next door
  [C.KORDON, [[8829.6, 2357], [8840.8, 2349.2], [8861, 2376], [8849.8, 2381]]], [C.KORDON, [[8799.6, 2417], [8851, 2383.4], [8848, 2379], [8831, 2392], [8815, 2374], [8829.4, 2357.4], [8826, 2356.4], [8809, 2374], [8790, 2397]]], [C.PARKING, [[8808.4, 2333.6], [8816, 2325.4], [8841, 2348.6], [8829, 2352]]],
  // across the avenue: a school's yard with its court, the park
  [C.LAWN, PARK], [C.MARBLE, PLAZA], [C.PLAZA, INNER], [C.BRICKS, [[8880, 2342], [8884, 2341], [8886.4, 2329], [8882, 2328]]], [C.KORDON, [[8825.6, 2288], [8839.6, 2293], [8841, 2287.6], [8827.4, 2283]]], [C.KORDON, [[8851, 2307.6], [8865, 2312.6], [8867, 2305], [8853, 2301.4]]], [C.KORDON, [[8909, 2321], [8919, 2325], [8921, 2318], [8911, 2315]]], [C.KORDON, [[8915, 2310], [8921, 2312.4], [8923, 2307], [8917, 2305]]],
  [C.CLAY, [[8942.6, 2371], [8946.3, 2380.6], [8955, 2376.4], [8950.6, 2366.6]]], [C.ACRYLIC, [[8949, 2379.4], [8963, 2372.5], [8957.6, 2362.4], [8944, 2369]]], [C.CLAY, disc(8942, 2366.4, 4.6, 18)],
  // gardens in the north-east, a hedge of reeds along the lane
  [C.WOODS, [[8859, 2521], [8872, 2525], [8898, 2508], [8916, 2477], [8909, 2471.6], [8886, 2496]]], [C.LAWN, [[8877, 2600], [8888, 2603], [8928, 2571], [8925, 2558], [8900, 2527], [8884, 2524.6], [8864, 2532], [8868, 2550]]], [C.PAVERS, [[8886, 2570], [8902, 2562], [8898, 2549], [8888, 2553]]],
  [C.WOODS, [[8925, 2453], [8934, 2456], [8962, 2441], [8986, 2438], [8984, 2429], [8958, 2431], [8932, 2442]]],
];
const PATHS: P[][] = [[[8819, 2290.6], [8845, 2297], [8871, 2304]], [[8846.6, 2316], [8849.6, 2303], [8855, 2281]], [[8908, 2314], [8922, 2316.6], [8935, 2320]], [[8921, 2328.6], [8923, 2314], [8927, 2300]], [[8712, 2465], [8730, 2448], [8748, 2430], [8766, 2413]]];
/** Pools: the villas', one that was traced as a house, two more west of the wild plot. */
const POOLS: P[][] = [[[8897.8, 2552], [8910.5, 2543.3], [8914, 2550], [8901, 2556]], [[8694.4, 2392.8], [8697.4, 2388], [8701.4, 2390.4], [8698.6, 2395.2]], [[8685.6, 2385.4], [8684.8, 2379.4], [8689.4, 2374.4], [8694, 2378.8]], [[8661.4, 2434], [8665, 2435], [8671.4, 2422], [8666.6, 2417.4]]];
const STREET = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.CYCLE]);

/** After the yards are laid out. */
export function noxartGround(paint: Kit["paint"]) {
  if (!HERE) return;
  const open = (o: number) => !STREET.has(o), kerb = (o: number) => o !== C.ASPHALT && o !== C.LINE, band = (l: P[], w: number, c: number, only: (o: number) => boolean) => { for (const q of thick(l, w, false)) paint(ccw(q), c, only); };
  paint(ZONE, C.CONCRETE, open);
  for (const [c, p] of LAID) paint(ccw(p), c, open);
  for (const l of PATHS) band(l, 1.8, l[0][0] < 8800 ? C.PATH : C.KORDON, open);
  for (const p of POOLS) { const m = p.reduce((a, q): P => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0] as P); paint(ccw(p.map(([x, y]): P => [m[0] + (x - m[0]) * 1.2, m[1] + (y - m[1]) * 1.2])), C.RIM); paint(ccw(p), C.WATER); }
  for (const [c, a, b] of STRIPS) for (let s = a > 10 ? 40 : 2; s < ROAD.long - 2; s += 4) { const e = Math.min(ROAD.long, s + 4.3); paint(ccw([ROAD.at(s, out(s, a)), ROAD.at(e, out(e, a)), ROAD.at(e, out(e, b)), ROAD.at(s, out(s, b))]), c, kerb); }
  for (const [a, b] of [[-3.8, 4], [8, 16]]) for (let d = a; d < b; d += 1.2) band([ROAD.at(295.4, d), ROAD.at(298.8, d)], 0.62, C.LINE, o => o === C.ASPHALT);
}

// ---- what stands on it --------------------------------------------------------------------------------------
const TREES: Row[] = HERE ? measured("noxart-trees.json", []) : [];
/** The mark over Noxart's door, as in their logo: the N with its cut foot, the bolt that strikes the O and the X. */
const MARK = [
  "............................+#.",
  "..................##....+###+..",
  "..#####.......######++#####....",
  ".#######...###########..####...",
  "##########.######.###...####...",
  "####..####.##......###..####...",
  "####..####....####.###..####...",
  "####..####.#######.###..####...",
  "####..####.###.###.###..####...",
  "####..####.###.###.###..####...",
  "####..####.###.###.###..####...",
  "####..####.###.###.###..####...",
  "####..####.###.###.#########...",
  "####..####.###.###..#######....",
  "####..####.###.###..#######....",
  ".###..####.#######.####.####...",
  "...#..####..#####..###...###...",
  "......####...###...###...###...",
  "......#######..................",
  ".......######..................",
  ".........####..................",
];

export function noxartShapes(kit: Hand) {
  if (!HERE) return;
  const { add, box, heightAt, classAt, clear, person, car } = kit, { turn, prism, foot } = builder(kit);
  const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ roof: Roof.PLAIN, wc, rc, ...o });
  const rod = (a: [number, number, number], b: [number, number, number], r: number, c: number) => add({ k: "limb", from: a, to: b, r0: r, r1: r, c, dark: true });
  const bush = (x: number, y: number, r: number, h: number) => add({ k: "tree", x, y, b: heightAt(x, y), r, h, kind: "bush", seed: Math.round(x * 7 + y * 3) });
  const wall = (l: P[], w: number, h: number, wc: number, rc = wc, step = 2.6) => walk(l, step, step / 2, (x, y, dx, dy) => { const b = heightAt(x, y); box(x, y, [dx, dy], step + 0.05, w, b - 0.6, b + h, plain(wc, rc)); });
  /** A house's own directions: along its front from the left corner, and inwards. */
  const frame = (o: P, u: P, g: number) => {
    const n: P = [-u[1], u[0]], at = (a: number, b: number): P => [o[0] + u[0] * a + n[0] * b, o[1] + u[1] * a + n[1] * b];
    return { u, n, at, part: (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, look: Partial<Prism>) => box(...at((a0 + a1) / 2, (b0 + b1) / 2), u, a1 - a0, b1 - b0, g + z0, g + z1, look) };
  };
  const words = (text: string, colours: number[], cell: number, rise: number, left: number, up: number) => ({ text, colours, cell, rise, left, up });

  // ---- the house with Noxart Games in it: glass and dark panels, white bands, the top floor hung out over the terrace
  {
    const g = heightAt(8838, 2370), { u, n, at, part } = frame([8830.7, 2358.6], [0.654, 0.757], g), DARK = 0x4a5057, ROOF = 0xe6d5b8, GLASS = 0x2a343e, BAR = 0x98a1a7;
    part(0, 27, 0.4, 21.6, -1.5, 9, plain(0x8a9298)); part(-0.3, 27.3, -0.4, 21.8, 9, 10.5, plain(WHITE, 0xcfc6b6, { bright: true })); part(-0.1, 27.1, -0.2, 0.4, 8.5, 9.1, plain(0x7d858b));
    // Noxart's half: dark panes over blinds, the panel with the mark over the door
    part(0.8, 13, 0.1, 0.4, 2.4, 8.5, plain(GLASS)); part(0.8, 13, 0.1, 0.4, 0, 2.4, plain(0xa3abae)); for (let a = 1.3; a < 13; a += 0.8) part(a, a + 0.26, 0, 0.4, 0, 2.3, plain(0x737c81));
    for (const z of [2.3, 4.3, 6.4]) part(0.8, 13, 0, 0.4, z, z + 0.24, plain(BAR)); for (const a of [0.7, 12.9]) part(a, a + 0.28, 0, 0.4, 0, 8.5, plain(BAR));
    part(2.6, 11.2, -0.9, 0.3, 2, 9, plain(0x142238, 0x24344e, { bright: true, sign: { ...words("", [0xffffff, 0x8f9db4], 0.255, 0.306, 0.36, 0.1), art: MARK } })); part(5.7, 8.1, -0.05, 0.4, 0, 2.3, plain(0x12161b)); part(2.5, 11.3, -1.1, 0.2, 1.8, 2.05, plain(0x1c2229));
    for (const a of [3.9, 9.9]) { const [x, y] = at(a, -1.6), b = heightAt(x, y); turn(x, y, [[b, 0.42], [b + 0.9, 0.5]], 0x2a2e33); add({ k: "tree", x, y, b: b + 0.8, r: 0.62, h: 0.9, kind: "bush", seed: Math.round(a) }); } part(5.4, 8.4, -3.2, -1.1, -0.1, 0.12, plain(0x33383e));
    part(13.1, 14.1, -1.1, 1, 0, 10.8, plain(WHITE, WHITE, { bright: true }));
    // the other half: a furniture shop below, a language school over it
    part(14.3, 26.6, 0.1, 0.4, 0.1, 8.5, plain(0x50606b)); for (let a = 14.3; a < 26.7; a += 3) part(a, a + 0.26, 0, 0.4, 0, 8.5, plain(BAR)); for (const z of [3, 6]) part(14.3, 26.6, 0, 0.4, z, z + 0.24, plain(BAR));
    part(17, 24.4, -0.3, 0.3, 3.6, 6.1, plain(0x2b3384, 0x2b3384, { bright: true, sign: words("MOTTO", [0xffffff], 0.27, 0.32, 0.9, 0.42) }));
    part(0.3, 10, -0.7, -0.3, 9.6, 11.3, plain(0xffffff, 0xffffff, { bright: true, sign: words("FREESUN", [0x3a4650, 0x3a4650, 0x3a4650, 0x3a4650, 0xe89010, 0xe89010, 0xe89010], 0.26, 0.306, 2.1, 0.08) })); part(0.6, 2, -0.9, -0.6, 9.8, 11.1, plain(0xf0a020)); part(14.6, 26, -0.6, -0.3, 9, 10.5, plain(0xffffff, 0xffffff, { bright: true, sign: words("AMERIKAN", [0x34466e], 0.26, 0.27, 2, 0.08) })); part(15, 16, -0.8, -0.5, 9.3, 10.2, plain(0x34466e));
    // the terrace, set back behind its rail, and the top floor in two boxes with a strip of wood between them
    part(1.6, 25.6, 2.6, 20.6, 10.4, 13.1, { wall: Wall.CURTAIN, floor: 0, wc: 0x4a5057, rc: DARK, roof: Roof.PLAIN }); part(0, 27, -0.3, -0.16, 11.2, 11.45, plain(0xb9c1c5, 0xb9c1c5, { airy: true })); for (let a = 0.2; a < 27; a += 3.3) part(a, a + 0.2, -0.3, -0.16, 10.5, 11.4, plain(0xb9c1c5, 0xb9c1c5, { airy: true }));
    part(-0.4, 13.7, -0.8, 21.6, 13, 17.4, { wc: DARK, rc: ROOF, roof: Roof.FLAT }); part(13.6, 15.7, 1.4, 21.4, 13, 17.6, plain(0x7f4a33, ROOF)); part(15.6, 27.4, 0, 21.6, 13, 17.4, { wc: DARK, rc: ROOF, roof: Roof.FLAT });
    for (const [a, z, b] of [[0.2, 13.2, -1], [16, 27, -0.2]]) { part(a, z, b, b + 0.3, 13.6, 15.8, plain(GLASS)); for (let k = a; k <= z; k += 2.1) part(k, k + 0.24, b - 0.1, b + 0.3, 13.6, 15.8, plain(0x6f787f)); }
    part(0.5, 9.7, -1.15, -0.95, 13.7, 15.6, plain(0x2a343e, 0x2a343e, { bright: true, sign: words("BALE DANS", [0xc8dc2c], 0.26, 0.306, 0.4, 0.2) })); part(10.6, 11.7, -1.15, -0.95, 14, 15.6, plain(0xc99a80));
    part(0.8, 13, -1.05, -0.75, 16, 18.2, plain(0x31373d, 0x31373d, { bright: true, sign: words("TAN SAGTURK", [0xffffff], 0.26, 0.306, 0.5, 0.36) })); part(18, 25, -0.3, 0, 15.9, 17.9, plain(0x2b333b)); for (const z of [16.3, 16.9, 17.4]) part(18.6, 24.4, -0.4, -0.2, z, z + 0.24, plain(0xe9ebea));
    for (const [z0, z1, c] of [[13.6, 15.7, 0x3a6462], [4, 7.8, 0x44525c]]) part(-0.55, -0.4, 2, 19.6, z0, z1, plain(c)); for (let b = 2; b < 20; b += 2.9) part(-0.65, -0.4, b, b + 0.24, 13.6, 15.7, plain(0x7d878c));
    // behind: the white stair tower, beams over the back door, machines and a mast on the roof
    part(11.6, 15.8, 13.8, 28.6, -1, 19.8, plain(WHITE, 0xf6f3ec, { roof: Roof.FLAT })); for (const b of [26.2, 28.6]) part(3.6, 12, b, b + 0.7, 7.4, 8.2, plain(WHITE)); for (const [a, b] of [[4, 26.5], [4, 28.9]]) part(a, a + 0.5, b, b + 0.5, -0.5, 7.6, plain(WHITE));
    for (const [a, b] of [[4, 15], [6.4, 15], [19, 14], [21.4, 14], [22, 17]]) part(a, a + 1.5, b, b + 1.1, 17.3, 18.5, plain(0xb9bec1, 0xdfe3e2)); { const [x, y] = at(14, 9); rod([x, y, g + 17.4], [x, y, g + 22.6], 0.13, 0xb9bec1); for (const z of [19.6, 20.6, 21.6]) rod([x - 0.6, y, g + z], [x + 0.6, y, g + z], 0.09, 0xb9bec1); }
    // the forecourt: clipped shrubs, a row of planters, the white stele with the tenants' names
    for (const [a, z] of [[3, 9.4], [16.4, 22.6]]) for (let k = a; k <= z; k += 0.95) for (const b of [-9.2, -10]) bush(...at(k, b), 0.85, 1.25); for (let b = -2; b > -8; b -= 1.35) { const [x, y] = at(13.6, b), h = heightAt(x, y); box(x, y, n, 1, 0.8, h, h + 0.6, plain(0xa9b6ba, 0x6e5a40)); add({ k: "tree", x, y, b: h + 0.4, r: 0.5, h: 1.1, kind: "bush", seed: Math.round(b * 9) }); }
    { const [x, y] = at(-2.4, -8.6), h = heightAt(x, y); box(x, y, u, 1.7, 0.6, h - 0.4, h + 6.6, plain(WHITE, WHITE, { bright: true })); for (const [z, c] of [[5.4, 0x142238], [4.4, 0xf0a020], [3.4, 0x31373d]]) { const [px, py] = at(-2.4, -9); box(px, py, u, 1.3, 0.2, h + z, h + z + 0.7, plain(c)); } }
    for (const [k, [a, b]] of [[1, -4], [8.6, -4.4], [19, -5], [24, -6]].entries()) person(...at(a, b), 9100 + k);
    for (let k = 0; k < 9; k++) if (hash(k, 1901) < 0.75) { const t = (k + 0.7) / 9; car(8802 + 25 * t, 2412.4 - 16.4 * t, [-0.55, -0.835], 9200 + k); } for (let k = 0; k < 4; k++) if (hash(k, 1902) < 0.7) car(8801 + k * 3.1, 2394 - k * 3.3, [0.7, 0.71], 9220 + k);
  }

  // ---- next door: garages behind a white front with the flats over them
  {
    const g = heightAt(8818, 2343), { u, at, part } = frame([8808.5, 2334.5], [0.735, 0.678], g);
    part(0, 26.5, 0, 24, -1.5, 7.6, plain(WHITE, 0xe9dfca, { roof: Roof.FLAT }));
    for (const [a, c, text, ink, left] of [[0.2, 0xc33a2e, "LARA", 0xffffff, 2.4], [9, 0x24272b, "KARHAN", 0xe0b050, 1.3], [17.8, 0x24272b, "AUTO", 0xffffff, 2.4]] as [number, number, string, number, number][]) {
      part(a, a + 8.5, -0.5, 0, 5.9, 8.4, plain(c, c, { bright: true, sign: words(text, [ink], 0.25, 0.32, left, 0.44) })); part(a + 0.3, a + 8.2, -0.12, 0.2, 3.2, 5.9, plain(0x3f4d58)); for (let k = a + 0.3; k < a + 8.4; k += 2.6) part(k, k + 0.24, -0.2, 0.2, 0, 5.9, plain(0xc3cacd)); part(a + 0.6, a + 7.9, -0.1, 0.2, 0, 3, plain(a > 17 ? 0x46545e : 0x22272d));
    }
    part(-1, 8.4, -4.4, 0, 3.2, 3.5, plain(0x8a3a30, 0xa04a3c)); for (const a of [-0.6, 8]) { const [x, y] = at(a, -4.1); turn(x, y, [[g - 0.4, 0.12], [g + 3.2, 0.12]], 0x5b6167); }
    for (let k = 0; k < 16; k++) if (hash(k, 1903) < 0.88) car(...at(4 + (k % 8) * 3, k < 8 ? -5.4 : -11), [u[1], -u[0]], 9240 + k); car(8803, 2324, [0.42, 0.9], 9260); car(8801, 2330, [0.42, 0.9], 9261);
    for (const [k, [x, y]] of ([[8800, 2388], [8797.4, 2391], [8802.4, 2380], [8760, 2392], [8762.6, 2395], [8765.4, 2397.6], [8768, 2393]] as P[]).entries()) car(x, y, [0.77, 0.64], 9270 + k);
  }

  // ---- the building site: five floors of bare concrete, the last just poured
  {
    const g = heightAt(8845, 2430) + 0.9, { u, at, part } = frame([8853.6, 2387.7], [0.48, 0.877], g), RAW = 0xbfb9ad, F = 3.6, L = 71, W = 19.6;
    prism(ccw([[8800.5, 2417.3], [8829.5, 2400.4], [8864, 2464.5], [8840.9, 2479.5], [8836.4, 2478.6]]), g - 2, g, plain(0xa9a398, 0xd3ccbe));
    // the frame: slabs, columns, dark rooms, blockwork going up between them
    for (let k = 0; k < 5; k++) {
      const z = k * F; part(1.4, L - 1.4, 1.8, W - 1, z - 0.4, z + F - 0.4, plain(k === 4 ? 0x6b665d : 0x57534c)); part(0, L, 0, W, z + F - 0.45, z + F, plain(RAW, 0xcbc4b7));
      for (let a = 0.4; a < L; a += 5.8) part(a, a + 0.8, 0.2, 1, z, z + F - 0.4, plain(0xcdc7bb)); for (let b = 0.2; b < W; b += 4.6) part(0.1, 0.9, b, b + 0.8, z, z + F - 0.4, plain(0xcdc7bb));
      for (let a = 1.2, i = 0; a < L - 5; a += 5.8, i++) { const v = hash(i, k, 1904); if (k < 3 && v < 0.62 - k * 0.2) part(a, a + 5, 1.1, 1.7, z, z + (v < 0.2 ? 1.5 : F - 0.45), plain(v < 0.3 ? 0xc98a66 : 0xd8d3c8)); else if (k > 2) for (let e = 0.8; e < 5; e += 1.4) part(a + e, a + e + 0.24, 1, 1.24, z, z + F - 0.45, plain(0xb4552e)); }
    }
    const top = F * 5; for (const b of [0, 3.2]) part(0, L, b, b + 0.5, top, top + 1, plain(RAW, 0xddd7cb));
    for (const a of [8, 13, 25, 30, 42, 47, 60, 65]) part(a, a + 3.2, 13.4, 16.6, top, top + 0.12, plain(0x3b2f38)); for (let a = 0.8; a < L; a += 5.8) for (const b of [5.6, 10.4, W - 0.8]) { const [x, y] = at(a, b); for (const e of [-0.24, 0.24]) rod([x + e, y, g + top], [x + e, y, g + top + 1.5], 0.09, 0x9a4a30); }
    for (let k = 0; k < 22; k++) { const a = 3 + hash(k, 1905) * 64, b = 5 + hash(k, 1906) * 8, [x, y] = at(a, b), t = hash(k, 1907) * 3; box(x, y, [Math.cos(t), Math.sin(t)], 1.6 + hash(k, 1908) * 3, 0.7, g + top, g + top + 0.5, plain(pick([0xc9a26a, 0x9a6a44, 0xb98a5c, 0x8f979b], hash(k, 1909)))); } for (const [k, [a, b]] of [[12, 9], [15, 7], [33, 10], [51, 8], [54, 11]].entries()) { const [x, y] = at(a, b), z = g + top; turn(x, y, [[z, 0.24], [z + 1.3, 0.26]], pick([0xf08a24, 0x2f6fae, 0xd8e02c], hash(k, 1910))); turn(x, y, [[z + 1.3, 0.2], [z + 1.7, 0.16]], 0xf2d021); }
    // the lower wing behind, and the lift shaft between them
    part(3, 69, W, W + 7.8, -0.4, 7.4, plain(0x8b857a, 0xb5afa3, { roof: Roof.FLAT })); part(33, 42, W, W + 9.6, -0.4, top + 1.6, plain(0xc9c3b7, 0xddd7cb, { roof: Roof.FLAT }));
    // on the yard: blocks on pallets, timber, a lorry, sheets of red
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if (hash(i, j, 1911) < 0.85) box(8836.6 + i * 1.6 + j * 0.9, 2475.6 - i * 0.9 - j * 1.7 + 0.8, [0.87, -0.5], 1.2, 1.2, g, g + 0.9 + hash(i, j, 1912) * 0.5, plain(0xc9c2b4, 0xf1eee6));
    for (const [x, y, l, w, h, c] of [[8825.6, 2444.4, 6.4, 4, 2.6, 0x9a3e36], [8815, 2436, 5, 1.8, 1.2, 0x9a3e36], [8832.6, 2464, 4.4, 1.6, 0.9, 0xb98a5c], [8829, 2458.6, 3.4, 2, 0.8, 0x8f979b], [8826, 2453.6, 3, 2, 1, 0xb98a5c], [8822, 2449.6, 3.4, 1.4, 0.7, 0x7a5a42], [8812.6, 2432, 3, 1.6, 0.8, 0xc9a26a], [8823, 2430, 3.6, 1.4, 0.6, 0x8a7a68]]) box(x, y, u, l, w, g - 0.1, g + h, plain(c)); part(14, 17.6, 43, 46.6, 0, 0.1, plain(0x5d574e));
    box(8838, 2466.4, u, 5, 2.4, g + 0.5, g + 2.6, plain(0xe9e7e2, 0xf6f4ef)); box(8836, 2462.8, u, 2, 2.3, g + 0.3, g + 2.4, plain(0x2f6fae, 0x3f86c6)); box(8837, 2464.6, u, 7.4, 1.8, g, g + 0.6, plain(0x2b2f33));
  }
  // round it: cabins, sand, stacks of moulds, a digger, sheet fencing with a gate towards the lane
  const site = (l: P[]) => wall(l, 0.25, 2.3, 0xd3d8da, 0xf0f2f2, 2.4);
  site([[8845, 2496.6], [8837.4, 2487], [8829.4, 2473.6], [8799.6, 2418.6]]); wall([[8799.8, 2418], FRONT[0]], 0.4, 2, 0xe9e2d4, WHITE); site(FRONT.slice(0, 5));
  for (const [x, y, dx, dy, l, w, h, c] of [[8884.5, 2467.7, 0.77, -0.64, 8, 3, 2.8, 0xf4f3ee], [8892.4, 2460, 0.77, -0.64, 6.4, 3, 2.8, 0xe9ebea], [8898, 2449.4, 0.5, 0.866, 6.4, 3.4, 2.8, 0xf4f3ee], [8894.4, 2443, 0.5, 0.866, 5.4, 3.4, 2.8, 0xefe6d2], [8901.4, 2456, 0.5, 0.866, 4, 3.2, 2.8, 0xe9ebea], [8895.6, 2463.6, 0.77, -0.64, 3, 2.8, 2.6, 0xd9dcdb]]) { const b = heightAt(x, y); box(x, y, [dx, dy], l, w, b - 0.2, b + h, plain(0xdfe2e2, c)); box(x + dy * (w / 2) * (dx > 0.6 ? -1 : 1) * -0.98, y - dx * (w / 2) * 0.98, [dx, dy], 1.2, 0.2, b + 1.1, b + 2, plain(0x46586a)); }
  for (const [x, y, r, h, c] of [[8862.4, 2491, 4.2, 2.2, 0xd0a65f], [8868, 2488.6, 3, 1.6, 0xd9b777], [8875, 2486.6, 3.2, 1.5, 0xb5aea3], [8858.6, 2483.6, 2, 0.9, 0xe9e6de], [8866, 2482, 2.2, 1, 0xe3dfd6]]) { const b = heightAt(x, y); turn(x, y, [[b - 0.3, r], [b + h * 0.6, r * 0.45], [b + h, 0.3]], c); }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if (hash(i, j, 1913) < 0.8) { const x = 8849.6 + i * 2 + j * 0.7, y = 2499.4 - i * 0.6 - j * 1.7, b = heightAt(x, y); box(x, y, [0.95, -0.3], 1.6, 1.2, b, b + 0.7 + hash(i, j, 1914) * 0.8, plain(0x6f4436, pick([0x8a5444, 0x7a4a3c, 0x9a6452], hash(i, j, 1915)))); }
  for (let k = 0; k < 16; k++) { const x = 8876 + hash(k, 1916) * 20, y = 2471 + hash(k, 1917) * 9, b = heightAt(x, y), t = hash(k, 1918) * 3; if (clear(x, y, 0.8)) box(x, y, [Math.cos(t), Math.sin(t)], 1.2 + hash(k, 1919) * 3.4, 0.6, b, b + 0.4 + hash(k, 1920) * 0.5, plain(pick([0x8a7a68, 0xb98a5c, 0x7a5a42, 0xa9b0b2], hash(k, 1921)))); }
  { const x = 8851, y = 2487.4, b = heightAt(x, y), d: P = [0.8, 0.6]; for (const e of [-1, 1]) box(x - d[1] * e, y + d[0] * e, d, 3.6, 0.7, b, b + 0.8, plain(0x2b2f33)); box(x, y, d, 3, 2.4, b + 0.8, b + 1.9, plain(0xe8a81c, 0xf2ba34)); box(x + 0.5, y + 0.9, d, 1.4, 1.1, b + 1.9, b + 2.9, plain(0x3a4a55, 0xf2ba34)); rod([x + 1.2, y + 0.6, b + 1.8], [x + 4, y + 2.6, b + 4.2], 0.28, 0xe8a81c); rod([x + 4, y + 2.6, b + 4.2], [x + 5.8, y + 4, b + 1.4], 0.22, 0xe8a81c); box(x + 5.9, y + 4, d, 1, 1.1, b + 0.4, b + 1.4, plain(0x4b4f54)); }

  // stones and rubble on the wild plot
  for (let k = 0; k < 34; k++) { const x = 8722 + hash(k, 1936) * 34, y = 2436 + hash(k, 1937) * 44, b = heightAt(x, y); if (inside(WILD, x, y) && classAt(x, y) === C.DUNE) box(x, y, [Math.cos(k), Math.sin(k)], 0.7 + hash(k, 1938) * 1.2, 0.8, b - 0.2, b + 0.3 + hash(k, 1939) * 0.4, plain(pick([0xe9e4da, 0xcfc8ba, 0xb9a58c], hash(k, 1940)))); }

  // ---- the estate: its walls, a gate to the street, shrubs
  wall([[8790.8, 2514.6], [8774.6, 2525], [8752, 2500]], 0.4, 1.4, 0xe9e4da, WHITE); wall([[8737, 2484], [8749, 2463], [8757.5, 2450], [8773.3, 2436.7], [8788, 2430.8]], 0.4, 1.8, 0xe9e4da, WHITE); wall([[8790.4, 2431.6], [8809, 2461.6]], 0.4, 1.4, 0xcdb39c, 0xe3cdb8); wall([[8812.6, 2467], [8827.6, 2492], [8790.8, 2514.6]], 0.4, 1.4, 0xcdb39c, 0xe3cdb8);
  { const [x, y] = [8767, 2449.4], b = heightAt(x, y); box(x, y, [0.5, 0.866], 3.4, 2.6, b, b + 3, plain(WHITE, 0xefe9df)); } for (const l of [[[8789, 2482.4], [8812, 2473]], [[8780, 2464.4], [8800, 2451.6]], [[8794, 2513], [8826, 2493.6]], [[8791, 2434.6], [8808, 2462]]] as P[][]) walk(l, 1.9, 0.6, (x, y, _dx, _dy, s) => { if (clear(x, y, 0.4)) bush(x, y, 0.7 + hash(Math.round(s), Math.round(x), 1922) * 0.5, 1.2); });

  // ---- sheds under black net, rows of ridges; clear glass across the avenue
  const sheds = (a: P, b: P, c: P, d: P, k: number, wc: number, rc: number, look: number = Roof.GLASSHOUSE) => {   // between the ends a–b and d–c, k bays side by side
    for (let i = 0; i < k; i++) { const t = (i + 0.03) / k, e = (i + 0.97) / k, on = (p: P, q: P, v: number): P => [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v], p = ccw([on(a, b, t), on(a, b, e), on(d, c, e), on(d, c, t)]), f = foot(p); prism(p, f.low - 0.5, f.mid + 3.3, { roof: look, wc, rc }); }
  };
  sheds([8780.6, 2534.4], [8788.9, 2527.8], [8823.3, 2557.8], [8816.7, 2566.7], 2, 0x6f6a66, 0xb9b4ae); sheds([8797, 2531], [8807.6, 2540.6], [8834, 2508], [8820.4, 2508.6], 3, 0x5d5854, 0x77716c, Roof.METAL); sheds([8811, 2543.6], [8822, 2554], [8849, 2524.6], [8838, 2513], 3, 0x5d5854, 0x7d7772, Roof.METAL); sheds([8792, 2529.6], [8797, 2534], [8807, 2520.6], [8801.4, 2519.6], 1, 0xbccdd0, 0xdfe6e6);
  sheds([8933.3, 2290], [8965, 2293.3], [8975, 2228.3], [8951.7, 2225], 5, 0xc3cfd2, 0xe3e8e8); sheds([8966, 2293.6], [9006.7, 2301.7], [9018.3, 2240], [8976, 2228.6], 6, 0x6f6a66, 0x8f8983, Roof.METAL); sheds([9011.7, 2285], [9023.3, 2285.7], [9031.7, 2231.7], [9020, 2230], 2, 0xc3cfd2, 0xe3e8e8);

  // ---- across the avenue: two halls under white barrel roofs, the school in the first
  for (const [k, [a, b]] of ([[[8901.9, 2380.4], [8911.6, 2399.4]], [[8915.8, 2408.4], [8926, 2426.6]]] as P[][]).entries()) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [u[1], -u[0]], at = (t: number, d: number): P => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d], q = [at(0, 0), at(l, 0), at(l, 17), at(0, 17)], f = foot(q);
    prism(ccw(q), f.low - 1, f.mid + 7.4, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.26, wc: k ? 0xdfe2e2 : 0xc3c9cc, rc: 0xf4f3ee, bright: true }); prism(ccw([at(1.4, 17), at(l - 1.4, 17), at(l - 1.4, 25), at(1.4, 25)]), f.low - 1, f.mid + 7, { wall: Wall.GLASS, roof: Roof.FLAT, wc: 0xd9d6d0, rc: 0xe6dcc8 });
    for (const z of [1, 4.4]) { const [x, y] = at(-0.05, 8.5); box(x, y, n, 13, 0.3, f.mid + z, f.mid + z + 2, plain(0x46586a)); for (let e = -5; e < 7; e += 3) { const [px, py] = at(-0.1, 8.5 + e); box(px, py, n, 0.3, 0.4, f.mid + z, f.mid + z + 2, plain(WHITE)); } } for (const d of [-0.4, 17]) { const [x, y] = at(-0.2, d); box(x, y, n, 1.2, 1.4, f.mid - 1, f.mid + 8.6, plain(k ? 0x2f3e52 : 0x4b5663)); }
  }
  for (const [x, y] of [[8943.4, 2379.6], [8960.6, 2366.6]]) { const b = heightAt(x, y); rod([x, y, b], [x, y, b + 3.2], 0.12, 0xdfe3e2); box(x, y, [0.44, 0.9], 1.6, 0.2, b + 2.8, b + 3.9, plain(0xf4f4f0)); }
  for (const [k, [x, y]] of ([[8964.6, 2404.6], [8967.4, 2403.4], [8970.2, 2402], [8973, 2400.6], [8950, 2396], [8927.4, 2357.6], [8930, 2358], [8921, 2354]] as P[]).entries()) car(x, y, [0.44, 0.9], 9280 + k); wall([[8906, 2344], [8928, 2337.4]], 0.4, 1.2, 0xdcd8d0, WHITE); wall([[8966, 2374], [8958, 2357]], 0.3, 1.6, 0x6e7a70, 0x8a968c);

  // ---- and in the north-east: a market under a dark arch, restaurants with panels on the roof
  {
    const p = ccw([[8907.2, 2521.8], [8916.6, 2539.4], [8936.6, 2527.6], [8927.6, 2510.4]]), f = foot(p), g = f.mid, u: P = [0.464, 0.886], n: P = [0.886, -0.464], at = (t: number, d: number): P => [8927.6 + u[0] * t + n[0] * d, 2510.4 + u[1] * t + n[1] * d];
    prism(p, f.low - 1, g + 5.6, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.3, wc: 0x2f3236, rc: 0x8b8f93 }); box(...at(9.7, 0.3), u, 18, 0.5, g, g + 3.4, plain(0x46545e)); for (let t = 1.4; t < 19; t += 2.9) box(...at(t, 0.5), u, 0.4, 0.4, g, g + 3.4, plain(0xb9bec1));
    box(...at(9.7, 0.7), u, 11, 0.4, g + 4, g + 6.6, plain(0x2b2d30, 0x2b2d30, { bright: true, sign: words("FIRSAT", [0xf08a24], 0.4, 0.34, 1, 0.42) })); box(...at(9.7, 2.6), u, 17, 4, g + 3.2, g + 3.5, plain(0x3a3d40, 0x4b4f54, { airy: true })); for (let k = 0; k < 5; k++) box(...at(2.4 + k * 3.6, 2.4), u, 2.2, 1.2, g, g + 1, plain(0xb98a5c, pick([0xd9482f, 0x4f9a3a, 0xf0b23c, 0xe58f3c], hash(k, 1923))));
    const q = ccw([[8928.9, 2563.9], [8951.7, 2552.8], [8941, 2533.9], [8920, 2547.2]]), h = foot(q); prism(q, h.low - 1, h.mid + 6.4, { wall: Wall.PLAIN, roof: Roof.SOLAR, wc: 0x33363a, rc: 0xb9c0c4 });
    const on = (t: number, d: number): P => [8941 + 0.493 * t + 0.87 * d, 2533.9 + 0.87 * t - 0.493 * d]; box(...on(10.8, 0.3), [0.493, 0.87], 19.6, 0.5, h.mid, h.mid + 3.8, plain(0x4a5862)); for (let t = 2; t < 21; t += 4.6) { box(...on(t, 2.6), [0.493, 0.87], 4.2, 4.4, h.mid + 3, h.mid + 3.3, plain(0x8a3a30, pick([0xf1e9d6, 0x33363a], hash(Math.round(t), 1924)))); person(...on(t, 5.6), 9300 + Math.round(t)); }
  }
  for (let k = 0; k < 7; k++) { const t = k / 7, x = 8902 + 22 * t, y = 2513.4 - 21 * t; if (hash(k, 1925) < 0.85) car(x + 4, y - 0.6, [0.62, 0.78], 9320 + k); } for (const [k, [x, y, w, d, c]] of [[8863, 2529.6, 5, 4, 0xc67a55], [8868.6, 2525, 6.4, 4, 0xcf8a62], [8866.4, 2537, 3.4, 3.4, 0xe9e4da], [8896, 2589, 13, 8.6, 0xe3d8c4]].entries()) { const b = heightAt(x, y); box(x, y, [0.85, -0.53], w, d, b - 0.4, b + (k > 2 ? 0.5 : 2.8), plain(0xe3d8c4, c)); }

  // ---- the park: hedges in two squares, a black gate at either end, the flags, the statue on its steps
  const ring = (p: P[], w: number, h: number, gap: number) => p.forEach((a, i) => { const b = p[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); walk([a, b], 1.2, 0.6, (x, y, dx, dy, s) => { const g = heightAt(x, y); box(x, y, [dx, dy], 1.25, w + 0.7, g - 0.3, g + 0.3, plain(0xdcd8d0, 0xf4f1ea)); if (Math.abs(s - l / 2) > gap) box(x, y, [dx, dy], 1.25, w, g, g + h, plain(0x3f6f2a, hash(Math.round(s * 3), i, 1926) < 0.5 ? 0x5b8f35 : 0x4f8230)); }); });
  ring(PLAZA, 1, 1, 4.6); ring(INNER, 0.8, 0.8, 2);
  { const [x, y] = MONUMENT, b = heightAt(x, y), u: P = [0.975, 0.21]; for (const [r, h] of [[6.4, 0.3], [5, 0.6], [3.6, 0.9]]) box(x, y, u, r, r, b - 0.4, b + h, plain(0x6b7076, h > 0.8 ? 0x565b61 : 0x8d9297)); box(x, y, u, 1.8, 1.8, b + 0.9, b + 3.2, plain(0xd9d6d0, 0xe9e7e2)); turn(x, y, [[b + 3.2, 0.5], [b + 4.8, 0.62], [b + 5.6, 0.5], [b + 5.8, 0.2]], 0x4a4038); turn(x, y, [[b + 5.8, 0.22], [b + 6.1, 0.3], [b + 6.4, 0.12]], 0x4a4038); }
  for (const [x, y] of [[8885, 2328.6], [8894.4, 2288.6]]) { const b = heightAt(x, y), u: P = [0.975, 0.223]; for (const e of [-4.2, 4.2]) box(x + u[0] * e, y + u[1] * e, u, 1.5, 1.5, b - 0.4, b + 5.4, plain(0x2b2f35, 0x3a3f46)); box(x, y, u, 10.4, 1.7, b + 4.4, b + 5.8, plain(0x2b2f35, 0x474d55)); }
  for (const [x, y] of [[8872.6, 2324], [8881.6, 2312.6]]) { const b = heightAt(x, y); turn(x, y, [[b, 0.16], [b + 10.6, 0.1]], 0xe9ebea); add({ k: "flag", x, y, t: b + 10.4, g: 1.9 }); }
  for (const [x, y] of [[8870.6, 2320.6], [8878.9, 2322.4], [8892.8, 2325.6], [8901.1, 2327.8], [8902.2, 2319.4], [8872.2, 2312.2], [8906.1, 2306.1], [8907.8, 2297.8], [8900, 2296.1], [8875.6, 2299.4], [8877.2, 2290.6], [8886.1, 2292.2]]) { const b = heightAt(x, y); box(x, y, [0.975, 0.21], 2, 2, b - 0.2, b + 0.5, plain(0xdcd8d0, 0x7a6a50)); add({ k: "tree", x, y, b: b + 0.3, r: 1.1, h: 2.9, kind: "leaf", seed: Math.round(x * 3) }); }
  for (let k = 0; k < 12; k++) { const x = 8868 + hash(k, 1927) * 40, y = 2290 + hash(k, 1928) * 34; if (classAt(x, y) === C.MARBLE && clear(x, y, 0.6)) person(x, y, 9340 + k); }

  // ---- every crown seen from above, but for a few under roofs that have gone up since
  const over = (x: number, y: number, r: number) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => classAt(x + Math.cos(k * 0.785) * (r + 0.3), y + Math.sin(k * 0.785) * (r + 0.3)) === C.ASPHALT);
  for (const [x, y, was] of TREES) {
    const c = classAt(x, y), k = Math.round(x * 10 + y * 3), z = hash(k, 1929); let r = Math.min(was, 4.4);
    if (c === C.ASPHALT || c === C.LINE || c === C.CYCLE || c === C.WATER || c === C.RIM || c === C.PARKING || inside(SITE, x, y) || inside(PLAZA, x, y) || !clear(x, y, 0.5)) continue;
    while (r > 1.6 && !clear(x, y, r * 0.55)) r *= 0.86;
    while (r > 1 && over(x, y, r)) r *= 0.86;   // streets are seen between the crowns
    if (over(x, y, r)) continue;
    if (r < 1.25) { bush(x, y, r, r * 1.4); continue; }
    const row = x > 8772 && x < 8800 && y > 2376 && y < 2425, kind = row || (y < 2330 && r < 2 && z < 0.5) ? "cypress" : z < 0.12 ? "pine" : z < 0.3 ? "citrus" : "leaf"; if (kind === "cypress") r = Math.min(r, 1.4);
    add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * (kind === "cypress" ? 5.4 : kind === "pine" ? 2.1 : 1.55) + (r > 2 ? 1.6 : 0.6), kind, seed: k });
  }
  // young silk oaks on the verge, the cypresses before the garages' yard, an old pine at the lane
  for (const s of [96, 114, 142, 156, 170, 182, 196, 208, 220, 244, 268, 317, 332, 417, 455]) { const [x, y] = ROAD.at(s, out(s, 17.2)), k = Math.round(s); let r = 1.7 + hash(k, 1930) * 0.9; while (r > 1.1 && over(x, y, r)) r *= 0.9; if (classAt(x, y) === C.LAWN && clear(x, y, 0.6)) add({ k: "tree", x, y, b: heightAt(x, y), r, h: 5.6 + hash(k, 1931) * 2, kind: "leaf", seed: k }); }
  for (const [x, y] of [[8799, 2411], [8797.8, 2406.8], [8796.6, 2402.6], [8795.4, 2398.4]]) if (clear(x, y, 0.5) && !over(x, y, 1.4)) add({ k: "tree", x, y, b: heightAt(x, y), r: 1.4, h: 9.4, kind: "cypress", seed: Math.round(x) });
}
