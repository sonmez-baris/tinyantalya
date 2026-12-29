// Konyaaltı State Hospital at Sarısu (150 beds, shell and facades finished, opening at the turn of 2026/27): a cross of four arms
// round an eight-storey core, the southern and western arms seven storeys high with taupe fins and strips of glass at their ends,
// the northern and eastern ones stepping down from off-white to taupe three-storey blocks, pale grey roofs edged blue-grey with
// their plant; the entrance in the notch to the north-east, the forecourt with its long gate canopy, the emergency canopy, the wall.
// Plan off satellite images of 2026; looks from the contractor's drone photographs of late 2026, the design drawing and Street View (Sep 2024).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** The building's own axes from the middle of its core: `u` towards the east-north-east, `w` towards the north-north-west. */
const at = (u: number, w: number): P => [-6185 + 0.927 * u - 0.375 * w, -8443 + 0.375 * u + 0.927 * w];
const shape = (...p: [number, number][]) => ccw(p.map(([u, w]) => at(u, w)));
const quad = (u0: number, u1: number, w0: number, w1: number) => shape([u0, w0], [u1, w0], [u1, w1], [u0, w1]);

const PALE = 0xe6e0d2, TAUPE = 0x8b7765, ROOF = 0xc2bcb0, EDGE = 0x8d9db2, GLASS = 0x44707a;
const zone = ccw([[-6257, -8411], [-6222, -8495], [-6192, -8512], [-6106, -8455], [-6110, -8420], [-6119, -8388], [-6133, -8352], [-6180, -8350], [-6208, -8370]]);
const whole = quad(-50, 70, -52, 58);

export const konyaaltihastanesi: Resort = {
  name: "Konyaalti Devlet Hastanesi", zone,
  decks: [{ p: quad(-52, 72, -56, 62), out: 5 }],
  lamps: [[at(17, 27), at(62, 27)], [at(18, -38), at(64, -28)], [at(-44, -24), at(-24, -52)]],
  // bare new ground: the only trees are the young ones planted by hand; what the finder saw are shadows and plant on the roofs
  tree: (x, y, r) => (inside(whole, x, y) ? null : r < 2 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PLAZA);
    // the drive round the building and the forecourt
    way([at(-51, 14), at(-50, -28), at(-32, -56), at(20, -48), at(66, -37), at(68, -20)], 5, C.PAVERS);
    way([at(73, -18), at(72, 24), at(62, 46), at(40, 58), at(18, 62), at(-22, 60)], 6, C.PAVERS);
    way([at(20, 23), at(70, 23)], 5, C.PAVERS); way([at(33, 25), at(33, 60)], 5, C.PAVERS);
    // the yard of the ambulances to the south-east, parking bays
    paint(quad(12, 55, -36, -19), C.PARKING);
    for (let u = 16; u < 54; u += 3) way([at(u, -35), at(u, -30)], 0.2, C.LINE);
    // planters: strips of earth and new shrubs in the forecourt, the oval bed behind the western arm
    for (const p of [quad(19, 27, 28, 44), quad(38, 55, 41, 46), quad(56, 63, 26, 40), quad(10, 14, -47, -36)]) paint(p, C.SOIL);
    const oval: P[] = arc(at(-31, -33), 1, 0, 345, 24).map(([x, y]): P => [at(-31, -33)[0] + (x - at(-31, -33)[0]) * 7, at(-31, -33)[1] + (y - at(-31, -33)[1]) * 10]);
    paint(ccw(oval), C.SOIL);
    paint(quad(-52, -38, -34, -22), C.EARTH);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, coach, canopy, bush, plant, solar, person, clear, lamp } = s, g = heightAt(...at(0, 0));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (u0: number, u1: number, w0: number, w1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(u0, u1, w0, w1), g + z0, g + z1, flat(wc, rc, o));
    /** A block of the hospital: punched windows, a flat roof, its blue-grey edge. */
    const wing = (p: P[], h: number, wc: number, floor = 3.9) => {
      prism(p, g - 0.6, g + h, { wall: Wall.SCHOOL, wc, rc: ROOF, roof: Roof.FLAT, floor, seed: Math.round(p[0][0] + h) });
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l + 0.3, 0.45, g + h - 0.1, g + h + 0.45, flat(EDGE, 0xaab7c6)); }
    };
    // ---- the core, taller than everything, mostly blank above the arms, its roof full of plant
    wing(shape([-14, -14.5], [12.8, -15.2], [13, 11.5], [7, 17], [-8, 17], [-14.8, 11.5]), 32.5, PALE, 4);
    slab(-11, 9, -12, 8, 32.5, 32.7, 0x9c988e);
    for (const u of [-7, -1, 5]) { slab(u, u + 3, -1, 13, 33.1, 34.6, 0xc9ced1, 0xdfe2e3); for (let w = 0; w < 12; w += 1.7) turn(...at(u + 1.5, w), [[g + 34.6, 0.75], [g + 34.9, 0.7]], 0x3c444c); }
    solar(quad(-11, 10, -13, -3), g + 32.7, [0.927, 0.375], 2.2);
    for (const w of [-14, -10, -6]) rod(at(-12, w), g + 34, at(11, w), g + 34, 0.12, 0xaab2ba);
    // the glass of the stairs in the notch, and on the core's eastern face
    slab(12.9, 13.6, -4, 2, 17.5, 30.5, GLASS, ROOF, { wall: Wall.GLASS });
    prism(shape([13.6, 24], [19.6, 18.6], [20.3, 19.3], [14.3, 24.8]), g - 0.6, g + 18.6, { wall: Wall.GLASS, wc: GLASS, rc: ROOF, roof: Roof.PLAIN, floor: 3.9 });
    // ---- the northern arm: five floors off-white, then three in taupe
    wing(shape([-15.3, 11.5], [13, 11.5], [13.8, 24], [13.9, 38], [-15.5, 38]), 18.5, PALE);
    wing(shape([-21, 38], [13.9, 38], [13.9, 56], [-21.5, 53]), 12.6, TAUPE, 4);
    wing(quad(-12, -1, 25, 34), 22, PALE); plant(quad(-10, 8, 14, 22), g + 18.5, 3, 2301);
    // ---- the eastern arm: the same steps, the emergency end lowest
    wing(shape([13, -16.5], [34, -16.5], [34, 18.2], [19.5, 18.6], [13.7, 24], [13, 12]), 18.5, PALE);
    wing(quad(34, 54, -16.4, 18.2), 12.6, TAUPE, 4);
    wing(quad(54, 62.5, -16.3, 17.6), 9, TAUPE, 4.5);
    wing(quad(35, 43, 3, 13), 16.4, PALE); plant(quad(18, 32, -12, 12), g + 18.5, 4, 2302); plant(quad(40, 53, -13, 2), g + 12.6, 3, 2303);
    // the dark strips of the eastern arm's long windows
    for (const u of [23.5, 27.5]) slab(u, u + 1.1, -16.65, -16.5, 1, 17, GLASS, GLASS, { wall: Wall.GLASS });
    // the emergency canopy round the eastern end: a broad white roof on posts, the red name on its southern side
    canopy(quad(55, 70, -18, -9), 4.4, 0xf1f0ec);
    slab(62.5, 70, -9, 14, 4.4, 4.9, 0xf1f0ec);
    for (const w of [-4, 3, 10]) rod(at(69.5, w), g, at(69.5, w), g + 4.4, 0.16, 0x8b7765);
    { const size = 2, cell = size / PPM / 0.927; box(...at(61, -18.4), [0.927, 0.375], (breadth("ACIL") + 4) * cell, 0.35, g + 4.4, g + 7.8, flat(0xf8f8f6, 0xf8f8f6, { bright: true, sign: { text: "ACIL", colours: [0xd02a24], cell, rise: size / PPM / CP, left: cell * 2, up: 0.3 } })); }
    // ---- the southern and western arms, seven floors, taupe fins and glass at their ends
    wing(shape([-14, -14.5], [6.2, -14.5], [6.9, -29.6], [-14.5, -29.4]), 28, PALE, 4);
    wing(shape([-16.1, -29.4], [8.4, -29.4], [7.6, -44.3], [-13.4, -48.6]), 28, PALE, 4);
    slab(-12, 5, -28, -16, 28, 29.6, PALE, ROOF); plant(quad(-13, 6, -43, -31), g + 28, 4, 2304);
    // the southern end: a tall strip of green glass
    prism(shape([-5, -46.75], [-2, -46.25], [-2.1, -46.85], [-5.1, -47.35]), g - 0.6, g + 26, { wall: Wall.GLASS, wc: 0x5d8c7a, rc: ROOF, roof: Roof.PLAIN, floor: 4 });
    slab(7.4, 10.4, -35.5, -29.4, -0.6, 31, TAUPE, 0xa58f7b);   // the fin where the arm steps out
    slab(10.4, 10.55, -33.8, -31, 2, 29, GLASS, GLASS, { wall: Wall.GLASS }); slab(7.4, 10.4, -35.7, -35.5, 2, 29, GLASS, GLASS, { wall: Wall.GLASS });
    wing(quad(-34, -14, -9, 11.5), 28, PALE, 4);
    wing(quad(-40.5, -34, -12, 13), 30.5, TAUPE, 4);
    wing(quad(-47, -40.5, -10, 11), 26, PALE, 4);
    slab(-38.6, -36, -12.2, -12, 1, 29, GLASS, GLASS, { wall: Wall.GLASS });
    plant(quad(-32, -16, -7, 10), g + 28, 4, 2305); slab(-30, -20, -5, 6, 28, 29.5, PALE, ROOF);
    // the glazed ways in on the southern side and the yard door's canopy
    slab(14, 30, -18.6, -16.5, 3.6, 4.2, 0xdcd8cc); slab(17, 27, -16.8, -16.5, 0, 3.4, 0x23343c, 0x23343c);
    for (let u = 36; u < 52; u += 3.2) slab(u, u + 1.8, -17.6, -16.4, 3, 3.3, 0x6d757b);
    // the ramp's rail along the eastern end
    for (let w = -14; w < 16; w += 2) rod(at(65, w), g + 4.9, at(65, w + 1.6), g + 5.9, 0.06, 0x9aa2a8);
    // ---- the forecourt: the long white canopy at the gate, two technical boxes, young trees and planting
    const gate: P[] = ccw([[-6176.7, -8371.2], [-6153, -8360.6], [-6149.9, -8368], [-6173.4, -8378.4]]);
    prism(gate, g + 5.2, g + 6.1, flat(0xe9e7e0, 0xf4f3ee, { airy: true }));
    for (const t of [0.04, 0.34, 0.66, 0.96]) for (const [a, b] of [[gate[0], gate[1]], [gate[3], gate[2]]] as [P, P][]) { const q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; box(...q, [0.91, 0.41], 0.8, 0.8, g - 0.5, g + 5.2, flat(TAUPE)); }
    for (const p of [[[-6160, -8391], [-6150, -8388], [-6148.6, -8395], [-6158.6, -8397.8]], [[-6143.7, -8384], [-6136, -8381.6], [-6133.8, -8388], [-6141.4, -8390.6]]] as P[][]) { prism(ccw(p), g - 0.5, g + 4.2, flat(TAUPE, 0xd9d5ca)); prism(ccw(p), g + 4.2, g + 4.6, flat(PALE, 0xd9d5ca)); }
    for (let k = 0; k < 36; k++) { const [u0, u1, w0, w1] = [[19, 27, 28, 44], [38, 55, 41, 46], [56, 63, 26, 40]][k % 3], q = at(u0 + 1 + hash(k, 2311) * (u1 - u0 - 2), w0 + 1 + hash(k, 2312) * (w1 - w0 - 2)); if (clear(...q, 0.8)) bush(...q, 0.55 + hash(k, 2313) * 0.45, 2320 + k); }
    for (let k = 0; k < 9; k++) s.tree(at(22 + k * 5.2, 49 + (k % 2)), 1.3, "leaf", 2360 + k);
    for (let k = 0; k < 6; k++) { const q = at(-33 + hash(k, 2314) * 5, -38 + k * 2); bush(...q, 0.7, 2370 + k); }
    for (const [u, w] of [[-33, -30], [-28, -36]] as [number, number][]) { const q = at(u, w), z = heightAt(...q); box(...q, [0.927, 0.375], 4.4, 3, z, z + 2.4, flat(0xf1f0ec, 0xd9d9d4)); }
    // ---- cars in the yard and on the forecourt, two ambulances under the emergency canopy, the last of the builders
    for (let u = 17.5, k = 0; u < 52; u += 3, k++) if (hash(k, 2331) < 0.55) car(...at(u, -32.5), [-0.375, 0.927], 2380 + k);
    for (let u = 40, k = 0; u < 58; u += 2.8, k++) if (hash(k, 2332) < 0.6) car(...at(u, 34), [-0.375, 0.927], 2400 + k);
    for (const w of [-2, 5]) coach(...at(66.5, w), [-0.375, 0.927], 6, 0xf4f5f3);
    for (const [u, w] of [[-45, -28], [-42, -34]] as [number, number][]) { const q = at(u, w), z = heightAt(...q); box(...q, [-0.375, 0.927], 6, 2.5, z, z + 2.6, flat(0xe9ebea, 0xc9d4dc)); }
    for (let k = 0; k < 7; k++) person(...at(16 + hash(k, 2341) * 34, 27 + hash(k, 2342) * 20), 2420 + k);
    // ---- the wall round the grounds: pale concrete with a railing, open at the gate
    for (let i = 0; i < zone.length; i++) {
      const p = zone[i], q = zone[(i + 1) % zone.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.round(l / 3);
      for (let k = 0; k < n; k++) { const x = p[0] + d[0] * (l * (k + 0.5) / n), y = p[1] + d[1] * (l * (k + 0.5) / n), z = heightAt(x, y); if (x > -6176 && x < -6150 && y > -8362) continue; box(x, y, d, l / n + 0.05, 0.3, z - 0.5, z + 1.5, flat(0xc9c4ba, 0xdfdad0)); rod([x, y], z + 1.5, [x, y], z + 2.3, 0.05, 0x5b6167); rod([x - d[0] * 1.5, y - d[1] * 1.5], z + 2.2, [x + d[0] * 1.5, y + d[1] * 1.5], z + 2.2, 0.04, 0x5b6167); }
    }
    lamp(at(30, 30), 6); lamp(at(50, 30), 6); lamp(at(20, -20), 5); lamp(at(46, -20), 5);
  },
};
