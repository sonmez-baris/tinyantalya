// Memorial Antalya Hastanesi and Dünyagöz beside it: two white blocks with small square windows of teal glass and red and
// orange names on their roofs, over a low podium of dark glass under wide white eaves edged in brown, on tall thin columns.
// Forecourt of red paving to the east with flags, palms and the gate's two rust-coloured huts, the car park to the west.
// Plan off satellite images of 2026; looks from street views of July 2020 and September 2024 and photographs of both hospitals.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const WHITE = 0xf4f2ec, CREAM = 0xe9e5da, TEAL = 0x3c7376, BROWN = 0x9a5a3c, DARK = 0x2c3c44, RED = 0xc4202c, ORANGE = 0xe8641e, INK = 0x2b3138;
/** The buildings stand thirty degrees off the map's axes: U to the east-north-east, V towards south-south-east. */
const U: P = [0.866, 0.5], V: P = [0.5, -0.866];
/** A rectangle from a corner, `l` metres along U and `w` along V. */
const slab = ([x, y]: P, l: number, w: number): P[] => ccw([[x, y], [x + U[0] * l, y + U[1] * l], [x + U[0] * l + V[0] * w, y + U[1] * l + V[1] * w], [x + V[0] * w, y + V[1] * w]]);
const zone = ccw([[-2792, 2759], [-2776, 2710], [-2771, 2702], [-2697, 2660], [-2643, 2749], [-2698, 2799], [-2712, 2801], [-2727, 2796]]);
/** The podium round both blocks. */
const PODIUM: P[] = ccw([[-2714, 2694], [-2710, 2689], [-2686, 2702], [-2692, 2708], [-2679, 2716], [-2690, 2725], [-2673, 2731], [-2706, 2785], [-2712, 2782], [-2699, 2760], [-2719, 2746], [-2701, 2733], [-2728, 2719]]);
const SOUTH = slab([-2727, 2721], 26, 23), NORTH = slab([-2735, 2767], 31, 25), SHED = ccw([[-2761, 2714], [-2748, 2721], [-2739, 2706], [-2752, 2699]]);

export const memorial: Resort = {
  name: "Memorial Antalya", zone,
  decks: [{ p: zone, out: 4 }],
  lots: [
    ...[[-2783, 2756], [-2771, 2761], [-2766, 2759], [-2754, 2764]].map(([x, y], i) => ({ l: [[x, y], [x + 17 - (i % 2), y - 37 + i]] as P[], full: 0.85 })),
    { l: [[-2691, 2779], [-2667, 2741]], full: 0.6 }, { l: [[-2660, 2752], [-2678, 2772]], full: 0.5 }, { l: [[-2673, 2717], [-2663, 2731]], full: 0.7 }, { l: [[-2728, 2701], [-2714, 2690]], full: 0.8 },
  ],
  lamps: [[[-2668, 2715], [-2650, 2748]], [[-2700, 2778], [-2682, 2744]], [[-2775, 2752], [-2752, 2712]], [[-2708, 2686], [-2686, 2697]], [[-2774, 2711], [-2700, 2668]], [[-2787, 2766], [-2733, 2793]]],
  palms: [[-2664, 2716], [-2657, 2727], [-2651, 2737], [-2650, 2751], [-2661, 2761], [-2670, 2771], [-2680, 2781], [-2691, 2789], [-2683, 2695], [-2690, 2685], [-2697, 2679]],
  tree: (x, y, r, k) => (inside(PODIUM, x, y) || inside(SOUTH, x, y) || inside(NORTH, x, y) || inside(SHED, x, y) || (x > -2782 && x < -2745 && y > 2724 && y < 2762) || (x > -2698 && x < -2665 && y > 2726 && y < 2775) ? null : r < 1.2 ? "bush" : k < 0.14 ? "cypress" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVE);
    // the forecourt's red paving, its round planter; the car park and the yards behind
    paint(ccw([[-2708, 2794], [-2652, 2750], [-2668, 2714], [-2700, 2686], [-2690, 2725], [-2673, 2731], [-2706, 2786]]), C.BRICKS);
    ring(arc([-2680, 2759], 4, 0, 350, 20), 1, C.KORDON); paint(arc([-2680, 2759], 3.2, 0, 350, 18), C.LAWN);
    paint(ccw([[-2787, 2757], [-2754, 2769], [-2736, 2723], [-2770, 2708]]), C.TARMAC);
    way([[-2740, 2790], [-2738, 2740], [-2722, 2706], [-2700, 2680]], 6, C.ASPHALT);
    // gardens: the lawns behind the southern tip, along the streets, at the gate
    for (const p of [[[-2768, 2700], [-2697, 2663], [-2690, 2676], [-2720, 2690], [-2734, 2697], [-2758, 2707]], [[-2696, 2663], [-2668, 2710], [-2674, 2712], [-2697, 2688]], [[-2665, 2718], [-2645, 2748], [-2653, 2752], [-2670, 2724]], [[-2744, 2784], [-2722, 2795], [-2716, 2786], [-2736, 2776]], [[-2752, 2770], [-2738, 2765], [-2733, 2757], [-2746, 2752]]] as P[][]) paint(ccw(p), C.LAWN);
    ring(offset(PODIUM, 3.2), 0.5, C.GRANITE);
  },

  shapes(s) {
    const { prism, box, turn, rod, heightAt, bush, palm, crowd, car, flags, board } = s, g = heightAt(-2705, 2735);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** White cladding in courses with a grid of small square windows, on every wall of a block that faces the reader. */
    const windows = (p: P[], from: number, floors: number, seed: number) => {
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u[0] < 0.05 || l < 4) continue;
        const out: P = [u[1], -u[0]], q = (t: number, d: number): P => [a[0] + u[0] * t + out[0] * d, a[1] + u[1] * t + out[1] * d], n = Math.round((l - 3) / 3.3);
        for (let f = 0; f < floors; f++) {
          const z = g + from + f * 3.4;
          box(...q(l / 2, 0.06), u, l, 0.08, z - 0.35, z - 0.15, flat(0xd8d5cd, WHITE, { airy: true }));
          for (let k = 0; k < n; k++) { const t = l / 2 + (k - (n - 1) / 2) * 3.3, lit = hash(k, f, seed + i); box(...q(t, 0.14), u, 1.45, 0.16, z + 0.8, z + 2.3, flat(lit < 0.5 ? TEAL : 0x2f5a62, WHITE, { airy: true, neon: lit > 0.66 ? 0xffd48a : undefined })); box(...q(t, 0.2), u, 1.7, 0.2, z + 0.6, z + 0.8, flat(0xfdfcf8, WHITE, { airy: true })); }
        }
      }
    };
    /** Red or dark letters on a white screen standing on a roof, facing south-south-east. */
    const roofSign = (at: P, z: number, text: string, ink: number, ball = false) => {
      const cell = 2 / 6, w = breadth(text) * cell + (ball ? 4 : 1.6);
      for (let t = -w / 2 + 0.4; t <= w / 2; t += 2.2) rod([at[0] + U[0] * t, at[1] + U[1] * t], z, [at[0] + U[0] * t, at[1] + U[1] * t], z + 1.2, 0.12, 0x8d979c);
      box(...at, U, w, 0.35, z + 1.1, z + 4.6, flat(0xfbfaf6, 0xd9dcdb, { bright: true, sign: { text, colours: [ink], cell, rise: 0.52, left: ball ? 3.2 : 0.8, up: 0.45 } }));
      if (ball) turn(at[0] - U[0] * (w / 2 - 1.6) + V[0] * 0.6, at[1] - U[1] * (w / 2 - 1.6) + V[1] * 0.6, [[z + 1.4, 0.3], [z + 1.9, 1.15], [z + 2.8, 1.3], [z + 3.7, 1.1], [z + 4.2, 0.3]], ORANGE);
    };

    // ---- the podium: two floors of dark glass set back under a broad white roof edged with brown, thin white columns
    const inner = offset(PODIUM, -2.6);
    prism(inner, g - 2, g + 8, { wall: Wall.GLASS, wc: DARK, rc: CREAM, floor: 4 });
    for (const d of [0, 1]) prism(offset(PODIUM, d ? 0 : 0.35), g + (d ? 8.45 : 8), g + (d ? 8.9 : 8.45), flat(d ? WHITE : BROWN, d ? 0xe8e2d4 : BROWN, { airy: d === 0 }));
    walk([...PODIUM, PODIUM[0]], 3.6, 1, (x, y) => { const c: P = [-2704, 2730], l = Math.hypot(c[0] - x, c[1] - y), q: P = [x + ((c[0] - x) / l) * 0.6, y + ((c[1] - y) / l) * 0.6]; rod(q, g - 0.5, q, g + 8, 0.17, 0xfbfaf6); });
    // the emergency door's red board and the entrance's canopy to the forecourt
    box(-2697, 2697.6, unit([-2710, 2689], [-2686, 2702]), 9, 0.3, g + 3.4, g + 4.8, flat(RED, RED, { bright: true, sign: { text: "ACIL", colours: [0xffffff], cell: 0.34, rise: 0.22, left: 2.2, up: 0.2 } }));
    // ---- Memorial's block in the south: five floors of windows, a jutting cornice, the steel frame and the name on the roof
    prism(SOUTH, g + 8, g + 26.6, flat(WHITE, CREAM));
    windows(SOUTH, 9, 5, 2501);
    prism(offset(SOUTH, 1), g + 26.6, g + 27.3, flat(WHITE, 0xd9d6cc, { airy: true }));
    prism(offset(SOUTH, -0.3), g + 27.3, g + 27.9, flat(WHITE, 0xa9a7a0));
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const q: P = [-2723 + U[0] * (4 + i * 2.6) + V[0] * (3 + j * 2.8), 2720 + U[1] * (4 + i * 2.6) + V[1] * (3 + j * 2.8)]; rod(q, g + 27.9, q, g + 29.6, 0.08, 0xe9ebea); if (i < 6) rod(q, g + 29.6, [q[0] + U[0] * 2.6, q[1] + U[1] * 2.6], g + 29.6, 0.07, 0xe9ebea); if (j < 4) rod(q, g + 29.6, [q[0] + V[0] * 2.8, q[1] + V[1] * 2.8], g + 29.6, 0.07, 0xe9ebea); }
    roofSign([-2704.4, 2714], g + 27.9, "MEMORIAL", RED);
    // the name again on the white wall under the cornice
    { const a = SOUTH.findIndex((p, i) => unit(p, SOUTH[(i + 1) % 4])[0] > 0.3 && unit(p, SOUTH[(i + 1) % 4])[1] > 0), p = SOUTH[a], q = SOUTH[(a + 1) % 4], u = unit(p, q), cell = 1.6 / 6; box((p[0] + q[0]) / 2 + u[1] * 1.15, (p[1] + q[1]) / 2 - u[0] * 1.15, u, breadth("MEMORIAL") * cell + 1, 0.3, g + 24.6, g + 26.6, flat(WHITE, WHITE, { airy: true, bright: true, sign: { text: "MEMORIAL", colours: [RED], cell, rise: 0.34, left: 0.5, up: 0.15 } })); }
    // the plant behind, on the western half of the roof
    for (const [a, b, l, w, h] of [[2.5, 5, 3, 5, 2], [3, 13, 4, 3, 1.4], [7, 19, 5, 3, 1.1]]) box(-2727 + U[0] * a + V[0] * b, 2721 + U[1] * a + V[1] * b, U, l, w, g + 27.9, g + 27.9 + h, flat(0xc3cacd, 0xd9dcdb));
    // ---- Dünyagöz in the north: four floors, a top floor of glass set back under its own roof, the orange ball and name
    prism(NORTH, g + 8, g + 23, flat(WHITE, 0x8a8880));
    windows(NORTH, 9, 4, 2502);
    prism(offset(NORTH, 0.7), g + 23, g + 23.6, flat(WHITE, 0x77756f, { airy: true }));
    const top = offset(NORTH, -3.4);
    prism(top, g + 23.6, g + 27, { wall: Wall.GLASS, wc: 0x4a7a80, rc: WHITE, floor: 3.4 });
    prism(offset(top, 1.6), g + 27, g + 27.5, flat(WHITE, 0x9a9890, { airy: true }));
    roofSign([-2710, 2757], g + 27.5, "DUNYAGOZ", INK, true);
    for (let k = 0; k < 10; k++) box(-2720 + U[0] * (k % 5) * 2 + V[0] * Math.floor(k / 5) * 2.6, 2768 + U[1] * (k % 5) * 2 + V[1] * Math.floor(k / 5) * 2.6, V, 2, 1.3, g + 27.5, g + 28.3, flat(0x8d979c, 0x2b3a55));
    // the stair and lift shaft at its western end
    const shaft = slab([-2739, 2762.5], 4.5, 8); prism(shaft, g - 2, g + 27.6, flat(WHITE, 0xc3cacd, { roof: Roof.FLAT })); windows(shaft, 9, 5, 2504);
    // between the blocks: the lower link of white walls
    { const link = slab([-2723, 2743], 17, 9); prism(link, g + 8, g + 12, flat(CREAM, 0x8d8a84)); windows(link, 9, 1, 2503); }

    // ---- the gate on the forecourt: two huts of rust-coloured stone, the name on a low wall, flags, clipped shrubs
    for (const [x, y] of [[-2660, 2742], [-2668, 2763]]) { const z = heightAt(x, y); box(x, y, U, 4.2, 3.2, z - 0.5, z + 3, flat(0xb08468, 0x8a5a44)); box(x, y, U, 5, 4, z + 3, z + 3.4, flat(BROWN, 0x9a6a50)); box(x + V[0] * 1.65, y + V[1] * 1.65, U, 2.4, 0.15, z + 1, z + 2.4, flat(DARK, DARK, { airy: true, neon: 0x8a6a3a })); }
    { const z = heightAt(-2652, 2741); box(-2654, 2737, unit([-2662, 2726], [-2647, 2750]), 10, 0.8, z, z + 2, flat(0x8a5a3c, 0x6d4a34, { sign: { text: "MEMORIAL", colours: [0xf4ead8], cell: 0.25, rise: 0.3, left: 0.9, up: 0.3 } })); }
    flags([[-2668, 2748], [-2661, 2757]], 4, [0xf4f4f0, RED, 0xf4f4f0]); flags([[-2663, 2733], [-2659, 2739]], 2, [0xf4f4f0, ORANGE]);
    // the trees of the southern garden, of the boulevard corner and beside the car park
    for (let k = 0, put = 0; k < 500 && put < 44; k++) { const x = -2768 + hash(k, 44) * 100, y = 2664 + hash(k, 45) * 36; if (inside(zone, x, y) && !inside(PODIUM, x, y) && !inside(SHED, x, y) && y < 2664 + Math.abs(x + 2696) * 0.55 + 6 && s.classAt(x, y) === C.LAWN) { put++; s.tree([x, y], 1.6 + hash(k, 46) * 1.4, hash(k, 47) < 0.2 ? "pine" : "leaf", 2560 + k); } }
    for (const [x, y] of [[-2752, 2773], [-2745, 2768], [-2740, 2759], [-2744, 2752], [-2741, 2788], [-2731, 2793], [-2719, 2796], [-2748, 2745], [-2749, 2735], [-2744, 2727], [-2699, 2793], [-2690, 2783], [-2654, 2754], [-2646, 2747]]) s.tree([x, y], 2.1 + hash(x, 48), "leaf", Math.round(x + y));
    for (let k = 0; k < 22; k++) { const q: P = [-2697 + (k % 11) * 4 + 1, 2668 + (k % 11) * 4.6 + (k > 10 ? 3.5 : 0)]; if (!inside(PODIUM, ...q)) bush(...q, 0.8 + hash(k, 41) * 0.6, 2510 + k); }
    for (const q of [[-2686, 2735], [-2690, 2742], [-2694, 2749], [-2675, 2734], [-2683, 2766], [-2696, 2779], [-2706, 2791]] as P[]) palm(q, 6, q[0], 2);
    for (const [x, y] of [[-2697, 2771], [-2689, 2757], [-2682, 2745]]) car(x, y, V, Math.round(x));
    car(-2684, 2726, V, 2531); s.coach(-2664, 2769, V, 7, 0xf4d23a);
    crowd(ccw([[-2694, 2728], [-2676, 2734], [-2700, 2774], [-2708, 2768]]), 14, 2540);
    // ---- the low building by the car park, the booths by the boulevard, the corrugated fence along the side street
    prism(SHED, g - 2, g + 3.4, { wall: Wall.SCHOOL, wc: 0xe9dfcb, rc: 0x9a5f48, roof: Roof.HIP, slope: 0.25, floor: 3.2 });
    for (const [x, y] of [[-2755, 2778], [-2746, 2778]]) { const z = heightAt(x, y); box(x, y, U, 6, 4, z - 0.5, z + 2.8, flat(CREAM, 0x8a5a44)); }
    walk([[-2791, 2757], [-2776, 2711], [-2771, 2703], [-2735, 2682]], 3, 0, (x, y, dx, dy) => { const z = heightAt(x, y); box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3, 0.25, z - 0.3, z + 2.1, flat(hash(Math.round(x), 43) < 0.5 ? 0xa86a3c : 0x9aa2a6)); });
    board(-2783, 2766, heightAt(-2783, 2766) + 1.6, "MEMORIAL", 1, RED, 0xfbfaf6, true);
  },
};
