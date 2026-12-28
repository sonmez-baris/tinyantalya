// The northern car park behind the halls, for 1,500 vehicles: bays across the long strip, three blue-roofed shelters, the banner fence along the
// fields, and at its eastern end the builders' yard with its white halls. Satellite of summer 2026, aerial photograph and satellite of November 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import type { Resort } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const U: P = [0.925, 0.38], N: P = [-0.38, 0.925], S: P = [0.38, -0.925], BLUE = 0x2c56a6, ROOF = 0x2c6ab8, WHITE = 0xf4f3ee;
/** Metres along the strip from its south-western corner, and across it towards the fields. */
const at = (s: number, t: number): P => [9560 + U[0] * s + N[0] * t, 14128 + U[1] * s + N[1] * t];
const quad = (s0: number, t0: number, s1: number, t1: number): P[] => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
const PARK: P[] = [[9560, 14129], [10256, 14401], [10219, 14481], [9996, 14393], [9760, 14297], [9564, 14218], [9546, 14205], [9546, 14190]];
/** Where each double row of bays begins. */
const ROWS = Array.from({ length: 30 }, (_, k) => 26 + k * 16.4);
/** How full a row is that begins at `s`: the cars of November stood in the eastern half. */
const full = (s: number) => (s > 390 ? 0.62 : s > 260 ? 0.24 : s > 180 ? 0.07 : 0.02);
const MASTS: P[] = [[9634, 14214], [9706, 14244], [9771, 14268], [9838, 14295], [9897, 14318], [9961, 14344]];
/** The white halls of the yard: outline, height to the eaves. */
const HALLS: [P[], number][] = [
  [[[10035, 14398], [10043, 14378], [10076, 14390], [10067, 14410]], 4.6], [[[10057, 14366], [10064, 14348], [10093, 14359], [10085, 14378]], 4.6],
  [[[10077, 14420], [10097, 14370], [10122, 14378], [10102, 14429]], 6.4], [[[10196.4, 14472.4], [10204.6, 14452], [10216.4, 14456], [10208, 14477]], 4],
];
/** Stacks in the yard: x, y, how long, how wide, how many side by side, how high, colour. */
const STACKS: [number, number, number, number, number, number, number][] = [
  [10113, 14428, 24, 1.5, 8, 0.9, 0xb9bec1], [10146, 14441, 15, 7.4, 3, 1.3, 0xe9ebe8], [10173, 14450, 16, 2.6, 3, 1.2, 0x8f4038], [10121, 14404, 3.4, 2.4, 6, 1.4, 0xc9b48e],
  [10176, 14399, 6, 2.6, 3, 1.1, 0x9a4a3a], [10220, 14440, 9, 1.4, 5, 0.6, 0xa9aeb2], [10222, 14416, 11, 3, 2, 1.5, 0xe3e1da], [10150, 14391, 2.6, 2, 5, 0.9, 0xb98a5c],
];
/** Containers: x, y, how long, colour. */
const CONTAINERS: [number, number, number, number][] = [[10147, 14419, 12, 0x5a8a5c], [10154, 14407, 12, 0xd8a43c], [10163, 14412, 12, 0xe9ebe8], [10183, 14406, 6, 0x9a4a3a], [10112, 14390, 6, 0x35689a], [10168, 14390, 9, 0xe9ebe8]];

export const northpark: Resort = {
  name: "northpark", zone: ZONES.northpark,
  tree: () => null,

  ground({ paint, way }) {
    paint(ZONES.northpark, C.LOOSE);
    paint(ccw(PARK), C.TARTAN);
    way([[9546, 14207], [9564, 14219], [9760, 14298], [9996, 14394], [10218, 14482]], 0.6, C.CONCRETE);
    // the lane along the halls' side, the kerb that shuts the bays off from it
    way([at(22, 22.4), at(517, 22.4)], 0.6, C.CONCRETE);
    for (let s = 16; s < 515; s += 9) paint(quad(s, 6, s + 4, 6.3), C.LINE);
    // the bays: a spine, a stroke between car and car on both sides of it
    for (const s of ROWS) {
      paint(quad(s + 5, 25, s + 5.2, 74.4), C.LINE);
      for (let t = 25; t <= 74.5; t += 2.7) paint(quad(s, t, s + 10.2, t + 0.16), C.LINE);
    }
    // the yard's ground, paler where lorries have turned
    paint(ccw([[10092, 14362], [10196, 14403], [10180, 14442], [10124, 14421], [10116, 14398]]), C.GRAVEL, o => o === C.TARTAN);
  },

  shapes(s) {
    const { box, rod, canopy, block, coach, car, lorry, lamp, board, crowd, heightAt, on, plain, boulder } = s;
    const along = (q: P, l: number, w: number, z0: number, z1: number, wc: number, rc = wc, o = {}, u = U) => { if (on(q)) box(...q, u, l, w, z0, z1, plain(wc, rc, o)); };
    const g0 = (q: P) => heightAt(...q);

    // ---- cars and a few white buses in the eastern half, police and service vans at the western end
    for (const [r, a] of ROWS.entries()) for (const [j, d] of [2.5, 7.7].entries()) for (let k = 0, t = 26.35; t < 73; t += 2.7, k++) if (hash(r * 2 + j, k, 5601) < full(a)) car(...at(a + d, t), j ? [-U[0], -U[1]] : U, 5600 + r * 50 + j * 25 + k);
    for (let k = 0; k < 9; k++) coach(...at(252 + k * 3.8, 13), S, k % 3 ? 7 : 11, 0xf4f5f3);
    for (let k = 0; k < 7; k++) coach(...at(32 + k * 3.6, 36), N, 5.8, k % 3 ? 0xf4f5f3 : 0x2c3a52);
    for (let k = 0; k < 3; k++) along(at(28 + k * 8, 62), 6, 2.5, g0(at(28 + k * 8, 62)) - 0.2, g0(at(28 + k * 8, 62)) + 2.6, WHITE, 0xd9dcdb, { wall: Wall.GLASS }, N);

    // ---- the three shelters where one waited for the shuttle: blue roofs on white posts, white ends, benches, people
    for (const a of [332, 378, 424]) {
      canopy(quad(a - 16, 12.5, a + 16, 20), 3.4, ROOF, { roof: Roof.METAL }, 0xe9ebea);
      for (const e of [-15.6, 15.6]) { const q = at(a + e, 16.2); along(q, 0.5, 7.4, g0(q) - 0.2, g0(q) + 3.4, WHITE); }
      for (let d = -10; d <= 10; d += 6.6) { const q = at(a + d, 18.6); along(q, 4, 0.6, g0(q) + 0.45, g0(q) + 0.6, 0x9a6a3e, 0xb98a52); }
      crowd(quad(a - 14, 9, a + 14, 13), 8, 5700 + a);
    }
    for (const a of [291, 298]) { const q = at(a, 16); if (on(q)) canopy(quad(a - 2.8, 13, a + 2.8, 18.6), 2.6, WHITE, { roof: Roof.TENT, slope: 0.6 }); }
    for (let a = 40; a < 515; a += 22) lamp(at(a, 21), 6);

    // ---- masts with their heads of floodlights
    for (const q of MASTS) { if (!on(q)) continue; const z = g0(q); lamp(q, 18.2); lamp([q[0] + 0.2, q[1] - 0.2], 14); rod(q, z, q, z + 17.6, 0.2, 0xd9dcdb); along(q, 2.6, 0.7, z + 17, z + 17.7, 0x5b6167, 0xe9ebea); }

    // ---- the banner fence along the fields: blue lengths and white ones, on posts; a dark screen between the bays and the yard
    for (let a = 24, k = 0; a < 521; k++) {
      const len = Math.min(k % 2 ? 17 : 26, 521 - a), x = a + len / 2, z = g0(at(x, 82));
      along(at(x, 82.2), len - 0.4, 0.3, z + 0.3, z + 2.5, k % 2 ? 0xeceef0 : BLUE, k % 2 ? 0xf6f6f4 : 0x3f6fc0);
      if (!(k % 2)) along(at(x, 82), len * 0.5, 0.34, z + 1.2, z + 1.6, WHITE);
      for (let e = 0; e <= len; e += len / 6) { const q = at(a + e, 82.2); rod(q, z - 0.2, q, z + 2.6, 0.08, 0x8d979c); }
      a += len;
    }
    { const a: P = [10026, 14332], b: P = [9999, 14397], n = 14, u: P = [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])];
      for (let k = 0; k < n; k++) { const q: P = [a[0] + (b[0] - a[0]) * (k + 0.5) / n, a[1] + (b[1] - a[1]) * (k + 0.5) / n]; along(q, 4.8, 0.3, g0(q) - 0.2, g0(q) + 2.4, k % 5 === 2 ? BLUE : 0x3f4a44, 0x59655e, {}, u); } }
    // ---- the way in from the west: a barrier, a booth, the sign
    { const q = at(16, 30), z = g0(q); along(at(14, 40), 3, 3, z - 0.2, z + 2.8, WHITE, BLUE, { wall: Wall.GLASS }); rod(at(14, 24), z + 1.1, at(14, 34), z + 1.1, 0.12, 0xd9482f); for (const e of [-3.5, 3.5]) rod(at(16 + e, 30), z - 0.2, at(16 + e, 30), z + 4.2, 0.12, 0xd9dcdb); board(...q, z + 4.2, "OTOPARK", 1.6, WHITE, BLUE); lamp(at(14, 45), 7); }

    // ---- the builders' yard: white halls of steel and canvas, stacked roof sheets and scaffold, red girders, containers, a lorry
    for (const [p, h] of HALLS) {
      if (!on(p[0])) continue;
      block(ccw(p), h, 0xeeede8, 0xf6f5f1, { roof: Roof.HIP, slope: 0.3 });
    }
    { const p: P[] = [[10049, 14364], [10056, 14346.5], [10063.5, 14349], [10056.5, 14367]]; if (on(p[0])) block(ccw(p), 3.4, 0xc9ced1, 0xa9b0b4, { roof: Roof.METAL }); }
    for (const [x, y, l, w, n, h, c] of STACKS) for (let k = 0; k < n; k++) { const q: P = [x + U[0] * (k - (n - 1) / 2) * (w + 0.7), y + U[1] * (k - (n - 1) / 2) * (w + 0.7)], z = g0(q); along(q, l * (0.82 + hash(k, x, 5801) * 0.18), w, z - 0.2, z + h * (0.6 + hash(k, y, 5802) * 0.6), c, c, {}, N); }
    for (const [x, y, l, c] of CONTAINERS) { const z = g0([x, y]); along([x, y], l, 2.5, z - 0.2, z + 2.6, c, c, { wall: Wall.PLAIN }, x % 2 ? N : U); }
    // the site hut under a dark roof, the sheds with blue and black sheeting by the north-eastern hall
    { const q: P = [10172, 14425]; along(q, 12, 8, g0(q) - 0.2, g0(q) + 3, 0xc9ced1, 0x3d444c, {}, U); }
    { const q: P = [10196, 14432]; along(q, 9, 9, g0(q) - 0.2, g0(q) + 2.8, 0xe3e1da, 0x2f7fd0); along([10206, 14436], 4, 12, g0(q) - 0.2, g0(q) + 3.3, 0xc9ced1, 0x2b3038); along([10222, 14447], 15, 3, g0(q) - 0.2, g0(q) + 1.2, 0x8d979c, 0x2f8fd0, {}, N); }
    for (let k = 0; k < 90; k++) { const q: P = [10108 + hash(k, 5811) * 112 + U[0] * 2, 14384 + hash(k, 5812) * 30 + hash(k, 5811) * 44], z = g0(q), a = hash(k, 5813) * 6.28; if (k % 9 === 0) boulder(...q, 0.8 + hash(k, 5814), 5820 + k, [0xcfc4ae, 0xb9ab90]); else along(q, 1 + hash(k, 5815) * 4, 0.5 + hash(k, 5816), z, z + 0.3 + hash(k, 5817) * 0.6, [0xb98a5c, 0xc9ced1, 0x8d979c, 0xe9ebe8, 0x6f5a4a][k % 5], undefined, {}, [Math.cos(a), Math.sin(a)]); }
    lorry(10036, 14343, [0.925, 0.38], 9, 0xc8372d); lorry(10136, 14384, [-0.925, -0.38], 6, 0x2f5f9e);
    // the temporary mesh panels round the yard's south side
    for (let k = 0; k < 46; k++) { const q = at(536 + k * 4.4, 14); if (on(q)) { const z = g0(q); along(q, 4, 0.12, z + 0.2, z + 1.9, 0xc9ced1, 0xe9ebea, { airy: true }); } }
    for (let a = 540; a < 740; a += 24) lamp(at(a, 10), 7);
    for (const q of [[10040, 14372], [10090, 14392], [10140, 14416], [10190, 14448]] as P[]) lamp(q, 9);
    crowd(ccw([[10095, 14368], [10190, 14405], [10180, 14420], [10100, 14390]]), 10, 5900);
  },
};
