// Sur Yapı's holiday quarter in Santral (Tatil Evleri Antalya), its first stage: two long blocks of ten and eleven storeys
// with balconies, the southern one with beige towers along its front and green edges to its lower eastern end, a pool and
// sun panels on its roofs; behind them the water park: the lagoon with its beach, the round timber dome, slides, pools for
// children, the ribbed white hall of the covered pools, palms and lawns, a wall round it all and the new street in front.
// Blocks and grounds off satellite images of 2026, the storeys and fronts off street views of May 2025 and the maker's pictures.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { arc, curve, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const BEIGE = 0xd6b068, CREAM = 0xeee8da, GREY = 0x9a9893, DARK = 0x33404a, GREEN = 0x8cb432, ROOF = 0xcdc8bd, TIMBER = 0xc4702f, WHITE = 0xf5f4ef;
const zone = ccw([[-8619, 2626], [-8595, 2677], [-8567, 2679], [-8531, 2661], [-8508, 2697], [-8482, 2687], [-8385, 2630], [-8362, 2606], [-8541, 2447], [-8592, 2560], [-8606, 2584]]);
/** The southern block, from its south-western end; the north-eastern end bends and stands lower. */
const LONG: P[] = ccw([[-8564.7, 2498.2], [-8552.9, 2470.3], [-8455.3, 2556.1], [-8468.5, 2575.2], [-8513.5, 2536.9], [-8536.4, 2530.1]]);
const TAIL: P[] = ccw([[-8468.5, 2575.2], [-8455.3, 2556.1], [-8431.7, 2592.4], [-8449.8, 2604]]);
/** The northern block and the low hall along its pool side. */
const NORTH: P[] = ccw([[-8488, 2666], [-8406, 2614.5], [-8398.3, 2626.3], [-8480.4, 2678]]);
const PODIUM: P[] = ccw([[-8498.4, 2649.7], [-8450, 2619], [-8449.8, 2604], [-8431.7, 2592.4], [-8416.2, 2598], [-8406, 2614.5], [-8488, 2666]]);
const LAGOON = curve([[-8551, 2597], [-8535, 2599], [-8519, 2606], [-8511, 2620], [-8494, 2628], [-8483, 2617], [-8482, 2609], [-8490, 2599], [-8507, 2591], [-8519, 2585], [-8522, 2573], [-8527, 2561], [-8524, 2550], [-8542, 2548], [-8552, 2556], [-8545, 2570], [-8556, 2577], [-8572, 2579], [-8566, 2587]]);
const BEACH = curve([[-8517, 2611], [-8510, 2621], [-8496, 2628], [-8484, 2617], [-8486, 2608], [-8503, 2606]]);
const KIDNEY = curve([[-8593, 2587], [-8585, 2589], [-8582, 2580], [-8586, 2573], [-8583, 2565], [-8589, 2562], [-8594, 2570], [-8591, 2578]]);
const WADING = curve([[-8564, 2646], [-8558, 2655], [-8552, 2654], [-8543, 2648], [-8543, 2642], [-8553, 2641], [-8558, 2644]]);
const HALL: P[] = curve([[-8613, 2625], [-8598, 2643], [-8580, 2640], [-8567, 2625], [-8554, 2614], [-8561, 2599], [-8578, 2596], [-8594, 2603], [-8611, 2613]], 3);
const DOME: P = [-8528, 2609];
const BUILT = [LONG, TAIL, NORTH, PODIUM, HALL];

export const santral: Resort = {
  name: "Sur Yapi Tatil Evleri", zone,
  decks: [{ p: zone, out: 6 }],
  pools: [
    { p: LAGOON }, { p: BEACH, c: C.AZURE, rim: 0 }, { p: KIDNEY }, { p: arc([-8553, 2538], 8.6, 0, 345, 20) }, { p: WADING, c: C.AZURE },
    { p: [[-8515.5, 2660.5], [-8504.5, 2654], [-8510.5, 2643.5], [-8521.5, 2650]] },
  ],
  lots: [{ l: [[-8500, 2497], [-8462, 2530]], full: 0.55 }, { l: [[-8452, 2538.5], [-8420, 2566]], full: 0.6 }, { l: [[-8410, 2589], [-8395, 2614]], full: 0.45 }],
  edges: [{ l: [[-8541, 2448], [-8590, 2558], [-8605, 2584], [-8618, 2626], [-8595, 2675], [-8567, 2678], [-8531, 2660], [-8508, 2695], [-8482, 2685], [-8385, 2629], [-8363, 2606]], kind: "wall", h: 2.6, c: 0xcfc4ae }],
  lamps: [[[-8534, 2455], [-8366, 2598]], [[-8548, 2556], [-8520, 2541]], [[-8540, 2628], [-8495, 2636]], [[-8575, 2590], [-8560, 2612]]],
  tree: (x, y, r) => (BUILT.some(p => inside(p, x, y)) || inside(LAGOON, x, y) || r < 1 ? null : r < 2 ? "palm" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVE);
    // the street with its parking and pavements, the drive up to the blocks
    way([[-8537, 2454], [-8362, 2603]], 0.3, C.LINE); way([[-8537, 2454], [-8362, 2603]], 7.5, C.ASPHALT); way([[-8540, 2457], [-8365, 2606]], 13, C.SIDEWALK);
    paint(ccw([[-8505, 2496], [-8455, 2539], [-8392, 2593], [-8389, 2620], [-8403, 2624], [-8422, 2592], [-8455, 2553], [-8508, 2508]]), C.PAVERS);
    way([[-8548, 2474], [-8505, 2512], [-8458, 2551]], 4, C.LAWN);
    // the pale paving of the water park, the green crescents and beds between its walks
    paint(ccw([[-8586, 2560], [-8556, 2525], [-8535, 2534], [-8468, 2580], [-8452, 2606], [-8500, 2646], [-8507, 2690], [-8530, 2657], [-8566, 2674], [-8592, 2672], [-8614, 2626], [-8601, 2586]]), C.FLAGS);
    for (const [r0, r1] of [[21, 28]]) paint(ccw([...arc([-8558, 2660], r1, 195, 345, 20), ...arc([-8558, 2660], r0, 345, 195, 20)]), C.LAWN);
    for (const p of [[[-8531, 2628], [-8500, 2637], [-8496, 2634], [-8510, 2626], [-8528, 2623]], [[-8549, 2630], [-8537, 2628], [-8540, 2615], [-8550, 2618]], [[-8598, 2562], [-8590, 2560], [-8580, 2590], [-8590, 2594], [-8602, 2586]], [[-8578, 2538], [-8562, 2527], [-8556, 2532], [-8570, 2556]], [[-8494, 2640], [-8468, 2624], [-8466, 2627], [-8492, 2644]], [[-8604, 2650], [-8585, 2668], [-8575, 2664], [-8590, 2650]]] as P[][]) paint(ccw(p), C.LAWN);
    way([[-8556, 2596], [-8549, 2625], [-8546, 2660], [-8530, 2668]], 2.6, C.PAVE); way([[-8556, 2596], [-8520, 2622], [-8494, 2634], [-8470, 2618]], 2.2, C.PAVE);
    // the sand of the beach, islands of planting in the lagoon, the apron of the dome, the splash pad
    paint(curve([[-8514, 2619], [-8505, 2630], [-8492, 2632], [-8482, 2622], [-8486, 2616], [-8497, 2625], [-8506, 2622]]), C.SAND);
    for (const p of [[[-8531, 2579], [-8526, 2584], [-8524, 2575], [-8526, 2564], [-8531, 2568]], [[-8540, 2561], [-8535, 2566], [-8528, 2558], [-8533, 2554], [-8539, 2555]]] as P[][]) { const q = curve(p); ring(q, 1.4, C.RIM); paint(q, C.LAWN); }
    paint(arc(DOME, 13, 0, 350, 28), C.PAVE);
    for (const c of [[-8570, 2668, 6], [-8566, 2659, 4.5]]) { paint(arc([c[0], c[1]], c[2], 0, 345, 18), C.KORDON); ring(arc([c[0], c[1]], c[2], 0, 345, 18), 0.6, C.GRANITE); }
    ring(HALL, 3, C.PAVERS); paint(HALL, C.AZURE);
  },

  shapes(s) {
    const { prism, box, turn, rod, heightAt, bush, palm, crowd, car, shade, footbridge, slide, coil, solar, add } = s, g = heightAt(-8500, 2560), FLOOR = 3.2;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A front of balconies along a wall that faces the reader: two floors of bare frame at the foot, then storey upon storey of slabs with pale rails and dark
     * glass behind, broken every so often by a tower of wall from the ground to the eaves. */
    const front = (a: P, b: P, floors: number, edge: number, tower: number, every: number, first: number) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d];
      const towers: number[] = []; for (let t = first; t < l - 2; t += every) towers.push(t);
      for (let t = 0.3; t < l; t += 4.3) box(...q(t, 0.5), u, 0.55, 1.1, g - 1, g + 6.4, flat(GREY, CREAM));
      for (let t = 2.4; t < l - 1; t += 4.3) box(...q(t, 0.1), u, 3.4, 0.16, g + 0.2, g + 5.8, flat(DARK, DARK, { airy: true, neon: hash(Math.round(t * 3), 1, 61) > 0.6 ? 0xd9a86a : undefined }));
      box(...q(l / 2, 0.6), u, l, 1.3, g + 6.1, g + 6.5, flat(CREAM, ROOF, { airy: true }));
      for (let f = 2; f < floors; f++) {
        const z = g + f * FLOOR;
        for (let t = 2.2, k = 0; t < l - 1.4; t += 3.5, k++) { const lit = hash(k, f, Math.round(a[0])); box(...q(t, 0.1), u, 2.3, 0.16, z + 0.15, z + 2.55, flat(lit < 0.5 ? DARK : 0x4a5a66, CREAM, { airy: true, neon: lit > 0.62 ? 0xffd48a : undefined })); }
        if (f < floors - 1) box(...q(l / 2, 0.35), u, l, 0.6, z + 2.75, z + 3.2, flat(edge, edge, { airy: true, bright: true }));
        for (let t = 0.2; t < l; t += 7) box(...q(t, 0.4), u, 0.35, 0.7, z, z + FLOOR, flat(CREAM, CREAM, { airy: true }));
      }
      for (const t of towers) { box(...q(t, 1), u, 4.6, 1.9, g + 6.4, g + floors * FLOOR + 0.9, flat(tower, ROOF)); for (let f = 2; f < floors; f++) box(...q(t + 1.1, 2), u, 0.9, 0.14, g + f * FLOOR + 0.9, g + f * FLOOR + 2.3, flat(DARK, DARK, { airy: true })); }
    };

    // ---- the southern block: eleven storeys, beige towers along the street; its lower end with the green edges
    prism(LONG, g - 2, g + 11 * FLOOR, flat(GREY, ROOF, { roof: Roof.FLAT }));
    front([-8552.9, 2470.3], [-8477.5, 2536.6], 11, BEIGE, BEIGE, 25, 11);
    front([-8477.5, 2536.6], [-8455.3, 2556.1], 10, GREEN, BEIGE, 40, 1.5);
    front([-8564.7, 2498.2], [-8552.9, 2470.3], 11, BEIGE, CREAM, 24, 25);
    prism(TAIL, g - 2, g + 9 * FLOOR, flat(GREY, ROOF, { roof: Roof.FLAT }));
    front([-8455.3, 2556.1], [-8431.7, 2592.4], 9, GREEN, GREEN, 30, 27);
    // ---- its roofs: stair heads, the pool high up towards the western end with loungers, sun panels in the middle and east, plant
    const U = unit([-8552.9, 2470.3], [-8455.3, 2556.1]), N: P = [-U[1], U[0]], at = (t: number, d: number): P => [-8552.9 + U[0] * t + N[0] * d, 2470.3 + U[1] * t + N[1] * d], top = g + 11 * FLOOR;
    box(...at(56, 14), U, 27, 11, top, top + 0.5, flat(CREAM, 0x49b7c4));
    box(...at(56, 14), U, 29, 13, top, top + 0.3, flat(CREAM, 0xf2efe6));
    for (let t = 44; t < 70; t += 3) box(...at(t, 5), N, 2, 0.8, top + 0.3, top + 0.7, flat(CREAM, WHITE));
    for (const [t, d, w, h] of [[8, 14, 7, 3], [21, 20, 9, 2.4], [36, 12, 6, 3.2], [78, 18, 7, 3], [116, 10, 8, 3], [126, 18, 9, 2.6]]) box(...at(t, d), U, w, 6, top, top + h, flat(GREY, 0xb9b6ae));
    for (let k = 0; k < 40; k++) box(...at(3 + hash(k, 62) * 36, 5 + hash(k, 63) * 20), U, 1.2 + hash(k, 64) * 1.6, 1, top, top + 0.6 + hash(k, 65), flat(0xaeb3b5, 0xd9dcdb));
    solar(ccw([at(80, 3), at(114, 3), at(114, 14), at(80, 14)]), top, U, 2.4); solar(ccw([at(82, 20), at(112, 20), at(112, 27), at(82, 27)]), top, U, 2.4);
    solar(ccw([[-8452, 2587], [-8441, 2576], [-8434, 2590], [-8446, 2598]]), g + 9 * FLOOR, [0.55, 0.84], 2.4);
    // ---- the northern block: ten storeys banded green, beige towers; the low white hall before it
    prism(NORTH, g - 2, g + 10 * FLOOR, flat(GREY, 0xd9d5cb, { roof: Roof.FLAT }));
    front([-8488, 2666], [-8406, 2614.5], 10, GREEN, BEIGE, 27, 13);
    front([-8406, 2614.5], [-8398.3, 2626.3], 10, GREEN, BEIGE, 20, 7);
    for (const [t, w] of [[10, 9], [34, 7], [62, 11], [86, 6]]) { const u = unit([-8488, 2666], [-8406, 2614.5]), q: P = [-8484 + u[0] * t, 2672 + u[1] * t]; box(...q, u, w, 7, g + 10 * FLOOR, g + 10 * FLOOR + 2.6, flat(GREY, 0xb9b6ae)); }
    for (let k = 0; k < 36; k++) { const u = unit([-8488, 2666], [-8406, 2614.5]), t = hash(k, 66) * 90, d = hash(k, 67) * 9; box(-8485 + u[0] * t - u[1] * d, 2670 + u[1] * t + u[0] * d, u, 1.2 + hash(k, 68) * 1.4, 1, g + 10 * FLOOR, g + 10 * FLOOR + 0.6 + hash(k, 69), flat(0xaeb3b5, 0xd9dcdb)); }
    prism(PODIUM, g - 2, g + 6.6, { wall: Wall.GLASS, wc: 0x46606c, rc: ROOF, roof: Roof.FLAT, floor: 3.3 });

    // ---- the timber dome by the lagoon: ribs from the ground to the crown, shingles between them, a bar under it; the plank bridge
    { const [x, y] = DOME; turn(x, y, [[g + 3.6, 10.6], [g + 5.2, 8.6], [g + 6.6, 5.6], [g + 7.5, 2.8], [g + 7.8, 2.4]], TIMBER); turn(x, y, [[g + 7.8, 2.4], [g + 9, 1.6], [g + 9.6, 0.2]], 0xd99a50); for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832, c = Math.cos(a), n = Math.sin(a); rod([x + c * 12, y + n * 12], g, [x + c * 10.6, y + n * 10.6], g + 3.8, 0.3, 0x8a4a22); rod([x + c * 10.7, y + n * 10.7], g + 3.8, [x + c * 5.7, y + n * 5.7], g + 6.8, 0.22, 0xf0b868); rod([x + c * 5.7, y + n * 5.7], g + 6.8, [x + c * 2.4, y + n * 2.4], g + 7.9, 0.22, 0xf0b868); } turn(x, y, [[g, 3], [g + 1.2, 3]], 0xd9cdb8); }
    footbridge([-8522, 2599], [-8512, 2586], 3, 0.5);
    // ---- the covered pools' hall: white ribs over pale glass, rising to a ridge
    {
      prism(HALL, g - 1, g + 5, { wall: Wall.GLASS, wc: 0x9fbcc4, rc: 0xdfeaec, floor: 5, roof: Roof.FLAT });
      const a: P = [-8607, 2621], b: P = [-8562, 2606], u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, c: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], half = 15 + Math.sin(t * 3.14) * 6, high = 8.5 + Math.sin(t * 7) * 1.8;
        const rib = (e: number): [P, number] => [[c[0] + n[0] * half * e, c[1] + n[1] * half * e], g + 5 + (1 - e * e) * (high - 5) + 0.4];
        for (let i = -4; i < 4; i++) { const [p, z] = rib(i / 4), [q, w] = rib((i + 1) / 4); rod(p, z, q, w, 0.3, WHITE); }
        if (k < 8) { const c2: P = [c[0] + u[0] * l / 8, c[1] + u[1] * l / 8], h2 = 8.5 + Math.sin((t + 0.125) * 7) * 1.8; rod(c, g + high + 0.4, c2, g + h2 + 0.4, 0.3, WHITE); for (const e of [-0.6, 0.6]) rod([c[0] + n[0] * half * e, c[1] + n[1] * half * e], g + 5 + 0.64 * (high - 5) + 0.4, [c2[0] + n[0] * half * e, c2[1] + n[1] * half * e], g + 5 + 0.64 * (h2 - 5) + 0.4, 0.16, 0xdfe5e6); }
      }
    }
    // ---- the slides from their tower into the splash pool, the toy ship in the children's pool
    s.tower([-8502, 2672], [0.85, -0.53], 5, 10, 0xd23b2e);
    slide(coil([-8511, 2668], 6, 20, -1.6, 10, 1.4, 4), 0xe8682c, 1.6, true);
    slide([[-8502, 2670, 10], [-8496, 2660, 7.5], [-8503, 2663, 5], [-8507, 2657, 2.5], [-8512, 2653, 0.8]], 0xe0d23a, 1.5);
    slide([[-8503, 2674, 9], [-8517, 2676, 6.5], [-8522, 2668, 4.5], [-8516, 2660, 2], [-8514, 2656, 0.8]], 0xc4302a, 1.5, true);
    { const z = heightAt(-8554, 2648); turn(-8554, 2648, [[z, 0.5], [z + 3.2, 0.3]], 0x6d9a3a); turn(-8554, 2648, [[z + 3, 2.2], [z + 3.6, 2], [z + 4.2, 0.3]], 0x4f9a4f); slide([[-8554, 2648, 2.8], [-8557, 2646, 1.6], [-8559, 2643.5, 0.4]], 0xf0b23c, 1.2); }
    // ---- sunshades and loungers round the water, the round tents by the west pool, people in and about
    for (const p of [LAGOON, KIDNEY]) walk([...p, p[0]], 4.4, 2, (x, y, dx, dy, k) => { const out: P = [dy, -dx], q: P = [x + out[0] * 3.4, y + out[1] * 3.4]; if (!inside(p, ...q) && !BUILT.some(b => inside(b, ...q)) && !inside(LAGOON, ...q) && Math.hypot(q[0] - DOME[0], q[1] - DOME[1]) > 13 && hash(Math.round(k), 70) < 0.75) shade(q, [-out[0], -out[1]], hash(Math.round(k), 71) < 0.6 ? "square" : "bare", 0xf6f2e8, Math.round(k * 7)); });
    for (const [x, y] of [[-8567, 2563], [-8562, 2566], [-8561, 2560], [-8566, 2557], [-8570, 2560]]) { const z = heightAt(x, y); turn(x, y, [[z, 0.1], [z + 2.4, 0.1]], WHITE); turn(x, y, [[z + 2.2, 2.3], [z + 2.5, 2.2], [z + 3.4, 0.2]], 0xbcaac6); }
    crowd(ccw([[-8566, 2585], [-8500, 2585], [-8500, 2640], [-8566, 2640]]), 40, 72); crowd(ccw([[-8575, 2528], [-8530, 2540], [-8540, 2580], [-8575, 2570]]), 18, 73);
    // ---- palms and shrubs along the walks and the foot of the blocks, the street's trees
    for (const l of [[[-8583, 2557], [-8558, 2530], [-8536, 2537], [-8520, 2547]], [[-8560, 2594], [-8570, 2596], [-8575, 2591]], [[-8550, 2629], [-8535, 2632], [-8505, 2642], [-8502, 2646]], [[-8547, 2662], [-8566, 2671], [-8590, 2667], [-8604, 2650]], [[-8515, 2550], [-8496, 2580], [-8480, 2596], [-8474, 2610], [-8490, 2634]], [[-8600, 2590], [-8597, 2560], [-8580, 2550]]] as P[][]) walk(l, 6.5, 1, (x, y, _a, _b, k) => palm([x, y], 6 + hash(Math.round(k), 74) * 3, Math.round(x + y), 2.2));
    for (const p of [BEACH, LAGOON]) for (let k = 0; k < p.length; k += 7) { const [x, y] = p[k]; palm([x + 2, y + 2.5], 6.5, k, 2); }
    walk([[-8546, 2467], [-8459, 2544], [-8434, 2581], [-8400, 2610]], 5, 1, (x, y, dx, dy, k) => { bush(x + dy * 4, y - dx * 4, 0.8, Math.round(k)); if (Math.round(k / 5) % 2) palm([x + dy * 7, y - dx * 7], 5, Math.round(k), 1.8); });
    for (const [x, y] of [[-8500, 2491.5], [-8477, 2510], [-8432, 2549], [-8399, 2576]]) car(x, y, [0.76, 0.65], Math.round(x));
    s.coach(-8383, 2596, [0.76, 0.65], 9, 0xf4f4f0);
    // at night: lamps all round the water, coloured light in it, the bar under the dome aglow, the rooftop pool lit
    for (const p of [LAGOON, KIDNEY, WADING]) walk([...p, p[0]], 13, 4, (x, y, dx, dy) => { const q: P = [x + dy * 2.2, y - dx * 2.2]; if (!inside(LAGOON, ...q)) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h: 3.2, warm: true }); });
    for (const [x, y] of [[-8542, 2588], [-8526, 2596], [-8506, 2610], [-8492, 2618], [-8552, 2570], [-8535, 2555], [-8558, 2585], [-8589, 2575], [-8513, 2652], [-8553, 2538]]) box(x, y, [1, 0], 1, 1, heightAt(x, y) - 0.3, heightAt(x, y) + 0.06, flat(0x7fd4e0, 0x8fdbe4, { airy: true, neon: 0x3fc8e8 }));
    for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832 + 0.26; box(DOME[0] + Math.cos(a) * 6, DOME[1] + Math.sin(a) * 6, [1, 0], 0.7, 0.7, g + 2.4, g + 3, flat(0xfff0c8, 0xfff0c8, { airy: true, neon: 0xffc870 })); }
    for (let t = 44; t <= 69; t += 5) box(...at(t, 8), U, 0.6, 0.6, top + 0.3, top + 0.7, flat(0xcfeef2, 0xcfeef2, { airy: true, neon: 0x4fd0e8 }));
  },
};
