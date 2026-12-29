// East of Mısır Çarşısı on 2202 Sokak: Kepez Belediyesi's training centre, two white storeys with windows in round-headed teal frames,
// a tiled canopy over its glazed front and a brown flat roof; and beside it the little mosque without a minaret, white and sage green,
// a gable to each side of its square hall, an eight-sided tier, a windowed drum and a ribbed dome, a timber ablution kiosk before it,
// a low grey wall with teal posts and iron railings to the street. Measured on satellite pictures of 2026 and Street View of September 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { walk } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";

const ZONE = ccw([[-704.5, 3422], [-712.5, 3433], [-728, 3452], [-732, 3466], [-729, 3468.5], [-715, 3480.2], [-684.4, 3426.5], [-686, 3421.5]]);
/** The training centre: its north-western corner, along it (south-south-east) and across to the street. */
const E: P = [-727.2, 3465.3], L: P = [0.572, -0.82], W: P = [0.822, 0.57];
const et = (u: number, v: number): P => [E[0] + L[0] * u + W[0] * v, E[1] + L[1] * u + W[1] * v];
/** The mosque's middle, towards its south-eastern face and towards its north-eastern one. */
const M: P = [-698.6, 3434.4], U: P = [0.861, -0.51], V: P = [0.51, 0.861];
const mt = (u: number, v: number): P => [M[0] + U[0] * u + V[0] * v, M[1] + U[1] * u + V[1] * v];
const HU = 6.2, HV = 5.5;
const WHITE = 0xf3f1ea, SAGE = 0xa9c4b4, PANE = 0x37434f, TEAL = 0x4e9e98, TILE = 0xb5644a;

export const egitimCamii: Resort = {
  name: "Kepez Egitim Merkezi ve camii", zone: ZONE,

  ground({ paint }) {
    paint(ZONE, C.PAVERS);
    paint(ccw([mt(-9.5, -8.5), mt(9.5, -8.5), mt(9.5, 8.5), mt(-9.5, 8.5)]), C.PLAZA);
    paint(ccw([et(-1, 15), et(26, 15), et(26, 19.5), et(-1, 19.5)]), C.PLAZA);
  },

  shapes(s) {
    const { add, box, prism, rod, heightAt, rail, car, person, bush } = s, g = heightAt(...M);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const turn = (x: number, y: number, prof: P[], c: number, tex: number = Tex.PLAIN) => add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y), lit: true });
    /** A round-headed window `w` wide, `h` to the springing, at the point (x, y) of a side running along u: its frame, then the glass. */
    const arched = (x: number, y: number, u: P, z: number, w: number, h: number, frame: number, lit = false) => {
      const slab = (o: number, wide: number, z0: number, z1: number, c: number, neon?: number) => box(x + u[1] * o, y - u[0] * o, u, wide, 0.1, g + z0, g + z1, flat(c, c, { airy: true, neon }));
      slab(0.08, w + 0.4, z - 0.2, z + h, frame); slab(0.08, w + 0.15, z + h, z + h + w * 0.28, frame); slab(0.08, w * 0.62, z + h + w * 0.28, z + h + w * 0.55, frame);
      const neon = lit ? 0xffd48a : undefined; slab(0.14, w, z, z + h, PANE, neon); slab(0.14, w * 0.66, z + h, z + h + w * 0.3, PANE, neon);
    };

    // ---- the mosque: the square hall and its cornice
    const hall = ccw([mt(-HU, -HV), mt(HU, -HV), mt(HU, HV), mt(-HU, HV)]);
    prism(hall, g - 1, g + 7.6, flat(WHITE, 0xc9c6bd));
    prism(ccw([mt(-HU - 0.4, -HV - 0.4), mt(HU + 0.4, -HV - 0.4), mt(HU + 0.4, HV + 0.4), mt(-HU - 0.4, HV + 0.4)]), g + 7.6, g + 8.1, flat(0xfbfaf5, 0xbdbab2));
    // on the two sides one sees: a sage bay under a round gable, two windows below, three above, a window to each flank
    for (const [c, u, half] of [[mt(0, -HV), U, HU], [mt(HU, 0), V, HV]] as [P, P, number][]) {
      const out: P = [u[1], -u[0]], p = (t: number, o = 0): P => [c[0] + u[0] * t + out[0] * o, c[1] + u[1] * t + out[1] * o], w = half * 1.05;
      box(...p(0, 0.2), u, w, 0.4, g - 1, g + 8.1, flat(SAGE, SAGE));
      for (const [k, z0, z1] of [[1, 8.1, 8.8], [0.82, 8.8, 9.4], [0.55, 9.4, 9.85]]) { box(...p(0, 0.22), u, w * k, 0.45, g + z0, g + z1, flat(SAGE, 0xfbfaf5)); }
      arched(...p(0, 0.45), u, 8.15, 0.8, 0.35, WHITE);
      for (const t of [-1, 0, 1]) arched(...p(t * w * 0.28, 0.4), u, 4.7, 0.75, 1.55, WHITE, t === 0);
      for (const t of [-1, 1]) arched(...p(t * w * 0.24, 0.4), u, 0.9, 1.15, 1.9, WHITE, t > 0);
      for (const t of [-1, 1]) { const x = t * (half - (half - w / 2) / 2); arched(...p(x), u, 4.8, 0.85, 1.3, SAGE); arched(...p(x), u, 1.1, 0.9, 1.6, SAGE); box(...p(t * (half - 0.2), 0.1), u, 0.4, 0.2, g - 1, g + 7.6, flat(SAGE)); }
    }
    // the eight-sided tier with its little windows, the drum, the ribbed dome and its finial
    const ring = (r: number, n = 8): P[] => Array.from({ length: n }, (_, k): P => { const a = (k + 0.5) * (6.2832 / n) + Math.atan2(U[1], U[0]); return [M[0] + Math.cos(a) * r, M[1] + Math.sin(a) * r]; });
    const oct = ring(5.3);
    prism(oct, g + 8.1, g + 10.4, flat(WHITE, 0xbdbab2)); prism(ring(5.65), g + 10.4, g + 10.75, flat(0xfbfaf5, 0xb5b2aa));
    for (let i = 0; i < 8; i++) { const a = oct[i], b = oct[(i + 1) % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (u[0] > 0.05) for (const t of [0.33, 0.67]) arched(a[0] + u[0] * l * t, a[1] + u[1] * l * t, u, 8.8, 0.55, 0.85, SAGE); }
    turn(...M, [[g + 10.7, 4.35], [g + 12.3, 4.35]], WHITE); turn(...M, [[g + 12.3, 4.6], [g + 12.6, 4.6]], 0xfbfaf5);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832, d: P = [Math.cos(a), Math.sin(a)]; if (d[1] < 0.3) box(M[0] + d[0] * 4.36, M[1] + d[1] * 4.36, [-d[1], d[0]], 0.55, 0.1, g + 11.1, g + 12, flat(PANE, PANE, { airy: true, neon: k % 3 ? undefined : 0xffd48a })); }
    { const r = 4.25, prof: P[] = []; for (let k = 0; k <= 9; k++) { const a = (k / 9) * 1.5; prof.push([g + 12.5 + Math.sin(a) * r * 0.82, Math.cos(a) * r]); } turn(...M, [...prof, [g + 12.5 + r * 0.86, 0.15], [g + 12.5 + r * 0.86 + 1.3, 0.1]], 0xb4b0a6, Tex.LEAD); turn(...M, [[g + 16.6, 0.3], [g + 16.95, 0.1]], 0xd9a93a); }
    // the low porch towards the market
    box(...mt(-HU - 1.4, 1), V, 7, 2.8, g - 1, g + 3.3, flat(WHITE, 0x8d8780)); box(...mt(-HU - 1.5, 1), V, 7.6, 3.4, g + 3.3, g + 3.55, flat(0x7b746c, 0x8a8279, { airy: true }));
    // the timber ablution kiosk
    { const q: P = [-689.6, 3428.2]; turn(...q, [[g, 1.3], [g + 0.8, 1.3]], 0xd8d2c4); for (let k = 0; k < 6; k++) { const a = k * 1.047, f: P = [q[0] + Math.cos(a) * 2, q[1] + Math.sin(a) * 2]; rod(f, g - 0.2, f, g + 2.7, 0.1, 0x8a5f3c); } turn(...q, [[g + 2.7, 2.6], [g + 3, 2.5], [g + 4.1, 0.25], [g + 4.5, 0.08]], 0x777d85); }

    // ---- the training centre: two white storeys under a brown roof with a white parapet
    const main = ccw([et(0, 0), et(25, 0), et(25, 11.4), et(0, 11.4)]);
    prism(main, g - 1, g + 7.6, flat(WHITE, 0x8f6f62));
    for (let i = 0; i < 4; i++) { const a = main[i], b = main[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      box((a[0] + b[0]) / 2 - u[1] * 0.18, (a[1] + b[1]) / 2 + u[0] * 0.18, u, l, 0.36, g + 7.6, g + 8.25, flat(WHITE, 0xfaf8f2));
      if (u[0] <= 0.05) continue;
      for (let k = 0, n = Math.round(l / 3.1); k < n; k++) { const t = ((k + 0.5) / n) * l, x = a[0] + u[0] * t, y = a[1] + u[1] * t; arched(x, y, u, 4.6, 1.5, 1.2, TEAL, k % 3 === 1); box(x + u[1] * 0.1, y - u[0] * 0.1, u, 1.7, 0.12, g + 1, g + 2.7, flat(PANE, PANE, { airy: true, neon: k % 4 === 2 ? 0xffd48a : undefined })); if (k % 2) box(x + u[1] * 0.3 + u[0] * 1.3, y - u[0] * 0.3 + u[1] * 1.3, u, 0.9, 0.35, g + 3.6, g + 4.2, flat(0xd9dcdc)); }
    }
    // the tiled canopy along the street front, its posts and the glazed ground floor beneath
    const porch = ccw([et(0, 11.4), et(25, 11.4), et(25, 15.3), et(0, 15.3)]);
    prism(ccw([et(0, 11.4), et(25, 11.4), et(25, 14), et(0, 14)]), g - 1, g + 3.3, flat(0xe9e6de, 0x8f6f62));
    prism(porch, g + 3.3, g + 4.6, { wall: Wall.PLAIN, roof: Roof.SEAM, plane: [-W[0] * 0.3, -W[1] * 0.3, g + 4.6 + 0.3 * (W[0] * et(0, 11.4)[0] + W[1] * et(0, 11.4)[1])], wc: 0xeeeae0, rc: TILE });
    for (let u = 1; u <= 25; u += 4) rod(et(u, 15), g - 0.2, et(u, 15), g + 3.3, 0.09, 0x6b7074);
    // on the roof: the air plant by the southern end, a hatch
    for (const [u, v, w, d] of [[17, 5, 3.6, 2.4], [20.4, 6.2, 2.2, 2.8], [19, 9, 1.8, 1.2]]) box(...et(u, v), L, w, d, g + 7.6, g + 8.6, flat(0x4d5258, 0x3b4046));
    box(...et(5, 4), L, 1.4, 1.4, g + 7.6, g + 8.1, flat(0xd9d7d0));
    { const q = et(22, 17.5); rod(q, g - 0.2, q, g + 8.5, 0.1, 0xd9dcdb); add({ k: "flag", x: q[0], y: q[1], t: g + 8.3, g: 1.4 }); }

    // ---- the wall to the street with its teal posts and railings, cars by the mosque, a few people and shrubs
    const fence: P[] = [[-714.8, 3479.4], [-684.8, 3426.8], [-686.3, 3422], [-691, 3421.8]];
    for (let i = 0; i + 1 < fence.length; i++) walk([fence[i], fence[i + 1]], 2.6, 1.3, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.66, 0.3, z - 0.8, z + 0.8, flat(0x9a9da0, 0xc3c5c6)); box(x + dx * 1.3, y + dy * 1.3, [dx, dy], 0.45, 0.45, z - 0.8, z + 2, flat(0x5f9c94, 0xdfe7e4)); });
    rail(fence, 0x3a3f45, 0.04);
    for (const [u, v, c] of [[-703.3, 3423.4, 0xf2f2f4], [-700.3, 3424, 0xb9bec4]]) car(u, v, [-0.5, 0.87], 7500 + Math.round(u), c);
    for (const [u, v] of [[13, 17.6], [14.2, 16.8], [7, 18]]) person(...et(u, v), 7510 + u);
    for (let u = 2; u < 24; u += 3.4) bush(...et(u, 16), 0.4, 7520 + u);
  },
};
