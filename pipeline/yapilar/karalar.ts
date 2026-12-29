// Karalar Düğün Sarayı between 1115, 1116, 1101 and 1102 Sokak: the long white wedding hall under its shallow vault, the shops of 1115
// Sokak beneath its orange cornice, its green-sheeted west end, the entrance under a red canopy with the name on the car park; the
// eight-storey cream apartment house on its east end, grey clad below, with its balconies and the rows of solar heaters on the roof;
// the red pylon at the corner, the walled car park, its pergola, palms and trees. Plan off the satellite picture of 2026 and the walls
// of OpenStreetMap; looks from Street View of September 2024 and the hall's photographs.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 19.8 pixels to the metre. */
const { at, plot } = plan(712, 2308.67, 19.772);
const WHITE = 0xf1efe9, GREY = 0xc7c9cc, CREAM = 0xf2e2b4, ORANGE = 0xd9642f, RED = 0xb4302a, ROOF = 0xdcd6c8, GLASS = 0x4a5f72, FRAME = 0xf7f5ef;
const HALL = plot(165, 685, 722, 378, 885, 635, 325, 962);
const TOWER = plot(775, 285, 1050, 150, 1190, 430, 1180, 470, 1235, 480, 1330, 720, 1100, 815, 1000, 590, 940, 560);
const CANOPY = plot(500, 868, 705, 757, 765, 866, 540, 976);
/** The lot inside its walls, and on the north out to the pavement of 1115 Sokak. */
const zone = ccw([[715.1, 2272.8], [716.5, 2244.5], [725.1, 2230.9], [801.9, 2264.7], [778.4, 2312], [776.4, 2317.4], [726, 2287], [714.6, 2282.4]]);
/** The wall on the three sides the pictures show, open by the pylon. */
const WALL: P[] = [[715.1, 2272.8], [716.5, 2244.5], [725.1, 2230.9], [801.9, 2264.7], [781.5, 2305.6]];
const PARKED: [number, number, number][] = [[790.5, 2270, 2], [788, 2275.5, 2], [785.5, 2281, 2], [783, 2286.5, 2], [780.5, 2292, 2], [731, 2240, 0.4], [737.5, 2243, 0.4], [762, 2253.5, 0.4], [719.5, 2262, 1.57], [719.6, 2255, 1.57], [760.5, 2269, 2.1], [776, 2262, 0.4], [727, 2281, 2.11], [732, 2284, 2.11], [737, 2287, 2.11], [745, 2291.6, 2.11], [750, 2294.6, 2.11], [757, 2301, 2.11], [762, 2304, 2.11]];

export const karalar: Resort = {
  name: "Karalar Dugun Sarayi", zone,
  edges: [{ l: WALL, kind: "wall", h: 1.4, c: 0xdccfae, w: 0.4 }, { l: WALL, kind: "fence", h: 2.6, c: 0x46655a }],
  tree: (x, y, r) => (inside(HALL, x, y) || inside(TOWER, x, y) || r < 1.5 ? null : "leaf"),

  ground({ paint }) {
    paint(zone, C.CONCRETE);
    paint(ccw([[718, 2271], [719, 2246], [726, 2235], [798.5, 2266], [777, 2309], [770, 2303], [784, 2272], [762, 2268], [728, 2252]]), C.GRAVEL);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, crowd, car, palm } = s, g = (heightAt(728, 2268) + heightAt(755, 2282) + heightAt(770, 2285)) / 3;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the hall: two tall storeys, a shallow vault laid on in strips, the orange cornice over the shops' side
    const H = g + 8.6, A = HALL, between = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const nw: [P, P] = [at(165, 685), at(722, 378)], se: [P, P] = [at(325, 962), at(885, 635)];
    prism(A, g - 1, H, plain(WHITE, ROOF, { bright: true }));
    for (let k = 1; k <= 4; k++) { const t = k * 0.1; prism(ccw([between(nw[0], se[0], t), between(nw[1], se[1], t), between(nw[1], se[1], 1 - t), between(nw[0], se[0], 1 - t)]), H + (k - 1) * 0.3, H + k * 0.3 - (k === 4 ? 0.12 : 0), plain(ROOF, k % 2 ? 0xe2ddd0 : ROOF)); }
    { const e = face(...nw); box(...e.q(e.l / 2, 0), e.d, e.l + 0.3, 0.5, H - 0.1, H + 0.45, plain(ORANGE)); }
    { const e = face(se[1], se[0]); box(...e.q(e.l / 2, 0), e.d, e.l, 0.4, H, H + 0.35, plain(0x8b8a86)); }
    for (const e of seen(HALL)) {
      const west = e.q(0, 0)[0] < 726 && e.q(e.l, 0)[0] < 735;
      if (west) { box(...e.q(e.l / 2, 0.1), e.d, e.l, 0.14, g - 0.6, H - 0.3, plain(0x2f6e66, 0x2f6e66, { bright: true })); for (let t = 1; t < e.l; t += 1.3) box(...e.q(t, 0.2), e.d, 0.12, 0.08, g, H - 0.4, plain(0x24564f)); continue; }
      for (let t = 2; t < e.l - 1; t += 4.4) { box(...e.q(t, 0.12), e.d, 1.1, 0.1, g, g + 2.3, plain(0x7d858a)); box(...e.q(t + 1.6, 0.25), e.d, 0.9, 0.35, g + 3.4, g + 4.1, plain(0xe9ebe9)); }
      for (let t = 2.5; t < e.l - 1; t += 5) box(...e.q(t, 0.12), e.d, 1.6, 0.1, g + 5.8, g + 7, plain(GLASS));
      rod(e.q(e.l * 0.82, 0.2), g, e.q(e.l * 0.82, 0.2), H, 0.14, 0xb9a77a);
    }

    // ---- the entrance: red canopy on two grey piers, glass doors behind, the name along its edge
    {
      const [a, b, c, d] = CANOPY, e = face(d, c), t = e.l / 2;
      for (const k of [0.09, 0.91]) box(...between(d, c, k), e.d, 0.9, 0.9, g - 0.6, g + 3.7, plain(0xaeb3b8));
      prism(CANOPY, g + 3.7, g + 4.25, plain(RED, 0xb8483c));
      box(...e.q(t, 0.12), e.d, e.l + 0.2, 0.22, g + 3.4, g + 5.8, plain(RED, RED, { bright: true, sign: { text: "KARALAR DUGUN", colours: [0xffffff], cell: 0.23, rise: 0.4, left: 0.35, up: 0.35 } }));
      const back = face(a, b); box(...back.q(back.l / 2, 0.3), back.d, 8, 0.12, g, g + 3.1, plain(0x2c3b46, 0x2c3b46, { neon: 0xffd48a }));
      for (let k = -3; k <= 3; k += 1.5) box(...back.q(back.l / 2 + k, 0.42), back.d, 0.09, 0.08, g, g + 3.1, plain(0xd8d2c0));
      box(...between(between(a, b, 0.5), between(d, c, 0.5), 1.25), e.d, 3, 2.6, g - 0.4, g + 0.06, plain(RED));
    }

    // ---- the apartment house on the hall's east end: grey clad ground floor, seven cream storeys, balconies and narrow windows
    const top = g + 4.4 + 7 * 3;
    prism(TOWER, g - 1, g + 4.1, plain(GREY, GREY, { bright: true }));
    prism(TOWER, g + 4.1, g + 4.45, plain(ORANGE));
    prism(TOWER, g + 4.45, top, plain(CREAM, CREAM, { bright: true }));
    prism(TOWER, top, top + 0.25, plain(FRAME, 0xaeaca4));
    for (const e of seen(TOWER, 3)) {
      const n = Math.max(1, Math.round(e.l / 3.6)), bw = e.l / n;
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) * bw, balcony = e.l > 9 ? k % 3 !== 1 : k % 2 === 0;
        for (let f = 0; f < 7; f++) {
          const z = g + 4.45 + f * 3, lit = hash(k * 31 + f * 7 + Math.round(e.l), 8901) < 0.22 ? 0xffd48a : undefined;
          if (balcony) { box(...e.q(t, 0.1), e.d, bw * 0.55, 0.12, z + 0.2, z + 2.5, plain(GLASS, GLASS, { neon: lit })); box(...e.q(t, 0.6), e.d, bw * 0.92, 1.2, z + 0.02, z + 0.22, plain(FRAME)); box(...e.q(t, 1.15), e.d, bw * 0.92, 0.1, z + 0.22, z + 1.15, plain(f % 2 ? 0x8fb0c4 : 0x9dbacb, FRAME)); }
          else for (const o of [-bw / 5, bw / 5]) { box(...e.q(t + o, 0.1), e.d, 0.8, 0.12, z + 0.7, z + 2.35, plain(FRAME)); box(...e.q(t + o, 0.17), e.d, 0.55, 0.12, z + 0.82, z + 2.22, plain(GLASS, GLASS, { neon: lit })); }
        }
      }
      for (let t = 1; t < e.l - 0.6; t += 3.3) box(...e.q(t, 0.14), e.d, 1.8, 0.1, g + 0.2, g + 2.9, plain(0x3f4c55, 0x3f4c55, { neon: hash(Math.round(t * 9 + e.l), 8902) < 0.4 ? 0xffd48a : undefined }));
    }
    // the parapet, the solar heaters in their rows on the north block, chimneys on the south one, the stair heads
    walk([...TOWER, TOWER[0]], 0.5, 0.25, (x, y, dx, dy) => box(x, y, [dx, dy], 0.55, 0.25, top + 0.25, top + 0.75, plain(FRAME)));
    const u: P = [0.885, 0.466], v: P = [-u[1], u[0]];
    for (const [x0, y0, x1, y1] of [[842, 325, 1035, 225], [870, 392, 1085, 280], [915, 455, 1115, 350]]) {
      const a = at(x0, y0), b = at(x1, y1), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = 0.6; t < l; t += 1.7) { const q: P = [a[0] + u[0] * t, a[1] + u[1] * t]; box(q[0] - v[0] * 0.5, q[1] - v[1] * 0.5, u, 1.3, 1.1, top + 0.45, top + 0.75, plain(0x2b4a70, 0x335886)); box(q[0] + v[0] * 0.35, q[1] + v[1] * 0.35, u, 1.3, 0.55, top + 0.6, top + 1.25, plain(0xeceeee, 0xffffff)); }
    }
    for (const [x, y] of [[1165, 665], [1120, 600], [1230, 690]]) { const q = at(x, y); box(...q, u, 0.9, 0.9, top, top + 1.5, plain(0xd9d4c6, 0x7a766c)); }
    for (const [x, y] of [[1000, 540], [1085, 640]]) box(...at(x, y), u, 3, 2.6, top, top + 2.6, plain(CREAM, 0x9c9a92));
    box(...at(1275, 780), u, 4, 2.4, g + 2.9, g + 3.15, plain(FRAME, 0xffffff));   // the white porch of the flats on the south

    // ---- the red pylon by the corner with the name and the number on it
    { const q: P = [773.5, 2303.6], z = heightAt(...q), d: P = [0.96, -0.28];
      box(...q, d, 0.9, 0.7, z - 0.6, z + 7.6, plain(RED, RED, { bright: true }));
      for (const [i, text] of ["KARALAR", "DUGUN", "SARAYI"].entries()) box(...q, d, 5.4, 0.5, z + 10.2 - i * 1.3, z + 11.5 - i * 1.3, plain(0x7a2420, 0x7a2420, { airy: true, sign: { text, colours: [0xffffff], cell: 0.19, rise: 0.22, left: (5.4 - (text.length * 4 - 1) * 0.19) / 2, up: 0.1 } })); }

    // ---- the car park: cars, the pergola by the south-east gate, a picnic table, palms at 1116, trees along the walls
    for (const [i, [x, y, a]] of PARKED.entries()) car(x, y, [Math.cos(a), Math.sin(a)], 8910 + i);
    { const q: P = [787, 2266.5], z = heightAt(...q), d: P = [0.92, 0.39];
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p: P = [q[0] + d[0] * i * 1.7 - d[1] * j * 1.7, q[1] + d[1] * i * 1.7 + d[0] * j * 1.7]; rod(p, z, p, z + 2.7, 0.09, 0xeeeae0); }
      box(...q, d, 3.6, 3.6, z + 2.6, z + 2.8, plain(FRAME)); turn(...q, [[z + 2.8, 2.6], [z + 3.3, 1.7], [z + 3.9, 0.15]], 0x9c4034); }
    { const q: P = [742, 2240.5], z = heightAt(...q); box(...q, u, 1.8, 0.8, z + 0.65, z + 0.8, plain(0x8a5f3c)); for (const k of [-0.7, 0.7]) box(q[0] + v[0] * k, q[1] + v[1] * k, u, 1.8, 0.35, z + 0.35, z + 0.48, plain(0x8a5f3c)); }
    for (const [i, [x, y]] of ([[784.5, 2297], [792, 2283.5], [796.5, 2274.5]] as P[]).entries()) palm([x, y], 8, 40 + i, 2.4);
    for (const [i, [x, y, r]] of [[787.5, 2292, 2.4], [794, 2279, 2.6], [798.5, 2266.5, 3], [776, 2254.5, 3.4], [766, 2250.5, 2.6], [752, 2244, 3], [735, 2236.5, 3.2], [727, 2233.5, 2.2], [718.5, 2248, 2.6]].entries()) s.tree([x, y], r, "leaf", 60 + i);
    crowd(CANOPY, 6, 8903); crowd(plot(470, 1000, 800, 850, 880, 940, 560, 1100), 7, 8904);
  },
};
