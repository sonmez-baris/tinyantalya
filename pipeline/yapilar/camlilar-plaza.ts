// Çamlılar Plaza between Kızılırmak Caddesi, 1067 and 1054 Sokak: shops under a dark band of names, four office floors hung out over
// them in white slabs and ribbons of blue glass, round an inner court under a pinkish flat roof with a glass rail; on 1054 Sokak two
// bays either side of the stair behind its lattice screen, with the entrance and its name; motor-cycle shops on 1067, the gym's
// terrace and the red sign on Kızılırmak. Plan off the satellite picture of 2026; looks from Street View of September 2024.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 19.8 pixels to the metre. */
const { at, plot } = plan(-35.33, 2189.2, 19.835);
const WHITE = 0xf3f0e8, GLASS = 0x24467a, SHINE = 0x5b86b4, STONE = 0xa9a59c, BAND = 0x33363b, PANE = 0x3d5160, ROOF = 0xc6ada6, RED = 0xc8322c;
const MAIN = plot(258, 450, 430, 385, 505, 500, 575, 700, 965, 505, 900, 320, 1165, 215, 1310, 492, 440, 1045);
const NORTH = plot(432, 388, 760, 252, 808, 344, 505, 500), NE = plot(862, 182, 1112, 76, 1158, 188, 908, 300);
const COURT = plot(505, 500, 808, 344, 900, 322, 965, 505, 575, 700);
/** Out to the pavements of 1067 and 1054 Sokak and Kızılırmak Caddesi; its north edge is the bare plot's south. */
const zone = ccw([[-23.1, 2117.6], [40.2, 2153.9], [36.3, 2163], [25.8, 2187.5], [20.5, 2187], [3, 2178], [-14, 2171], [-36.6, 2170], [-33.1, 2159]]);

export const camlilarPlaza: Resort = {
  name: "Camlilar Plaza", zone,
  edges: [{ l: [[-33, 2170], [-14, 2171], [3, 2178], [20.5, 2187]], kind: "wall", h: 1.2, c: 0xd8d2c4, w: 0.3 }],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.CONCRETE);
    way([[-23.8, 2118.8], [39.3, 2155.2]], 2.6, C.BRICKS); way([[-34.6, 2168], [-22, 2121]], 3, C.BRICKS);
    paint(COURT, C.SLATE);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, crowd, car, board, bush, tree } = s, g = (heightAt(-13, 2136) + heightAt(30, 2163) + heightAt(20, 2185) + heightAt(-22, 2166)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const GF = g + 4.4, TOP = GF + 4 * 3.35;

    // ---- the shops set back under the floors above, piers between the shop windows
    const shops = offset(MAIN, -0.9);
    prism(shops, g - 1, GF, plain(STONE, STONE, { bright: true })); prism(offset(MAIN, -0.55), g + 3.05, GF, plain(BAND));
    for (const e of seen(shops)) for (let k = 0, n = Math.floor(e.l / 4.3); k < n; k++) { const t = (k + 0.5) * (e.l / n), lit = hash(k, Math.round(e.l), 9101) < 0.55 ? 0xffd48a : undefined; box(...e.q(t, 0.12), e.d, (e.l / n) * 0.82, 0.1, g + 0.15, g + 2.85, plain(PANE, PANE, { neon: lit })); for (const o of [-0.9, 0.9]) box(...e.q(t + o, 0.18), e.d, 0.1, 0.08, g + 0.15, g + 2.85, plain(0x8d949a)); }

    // ---- four floors: a white slab and a ribbon of glass each, mullions every two metres, the thick cornice and the glass rail
    for (const [p, i] of [[MAIN, 0], [NORTH, 1], [NE, 2]] as [P[], number][]) {
      prism(p, GF, TOP, plain(GLASS, GLASS, { bright: true }));
      for (let f = 0; f < 4; f++) { const z = GF + f * 3.35; prism(offset(p, 0.24), z - 0.05, z + 0.9, plain(WHITE, WHITE, { bright: true })); }
      prism(offset(p, 0.24), TOP - 0.15, TOP + 0.55, plain(WHITE, ROOF, { bright: true }));
      for (const e of seen(p, 3)) for (let f = 0; f < 4; f++) for (let t = 1.1, k = 0; t < e.l - 0.8; t += 2.1, k++) {
        const z = GF + f * 3.35 + 0.9, lit = hash(i * 50 + k, f + Math.round(e.l) * 7, 9102) < 0.2 ? 0xffd48a : undefined;
        box(...e.q(t, 0.08), e.d, 0.1, 0.1, z, z + 2.4, plain(0x23282f));
        if (hash(k, f + Math.round(e.l) * 7, 9103) < 0.3) box(...e.q(t + 1.05, 0.09), e.d, 1.9, 0.08, z + 0.1, z + 2.3, plain(SHINE, SHINE, { neon: lit }));
        else if (lit) box(...e.q(t + 1.05, 0.09), e.d, 1.9, 0.08, z + 0.1, z + 2.3, plain(GLASS, GLASS, { neon: lit }));
      }
    }
    walk([...MAIN, MAIN[0]], 1.5, 0.7, (x, y) => rod([x, y], TOP + 0.55, [x, y], TOP + 1.45, 0.05, 0x9aa6ae));
    walk([...MAIN, MAIN[0]], 0.5, 0.25, (x, y, dx, dy) => box(x, y, [dx, dy], 0.55, 0.06, TOP + 1.4, TOP + 1.52, plain(0xcfe0ea, undefined, { airy: true })));
    // plant on the roof
    for (const [x, y] of [[440, 620], [760, 730], [1080, 480], [1140, 555], [560, 420]]) { const q = at(x, y), u: P = [0.844, 0.537]; box(...q, u, 2.2, 1.6, TOP + 0.55, TOP + 1.5, plain(0xc9ccce, 0xe2e4e5)); box(...at(x + 25, y - 40), u, 0.9, 0.9, TOP + 0.55, TOP + 1.2, plain(0x8d949a)); }

    // ---- 1054 Sokak: the stair core standing up between the bays, the lattice screen on it, the entrance, its canopy and the name
    {
      const e = face(at(1310, 492), at(1165, 215)), east = face(at(1165, 215), at(1112, 76)), c = at(1140, 196), u = unit(at(1310, 492), at(1112, 76)), n: P = [u[1], -u[0]];
      box(c[0] - n[0] * 0.8, c[1] - n[1] * 0.8, u, 4.4, 2.6, g - 1, TOP + 2.8, plain(0xcfc9bd, 0x6c6f72, { bright: true }));
      box(c[0] + n[0] * 0.65, c[1] + n[1] * 0.65, u, 3, 0.14, GF + 0.2, TOP + 2.4, plain(0xb9bcbb));
      for (let z = GF + 0.5; z < TOP + 2; z += 0.75) for (let t = -1.2 + ((z * 4) % 3 > 1 ? 0.3 : 0); t <= 1.3; t += 0.6) box(c[0] + u[0] * t + n[0] * 0.76, c[1] + u[1] * t + n[1] * 0.76, u, 0.28, 0.1, z, z + 0.4, plain(0x565c62));
      const q = (t: number, out: number) => east.q(t, out);
      box(...q(0.6, 0.7), east.d, 4.6, 2, g + 3.1, g + 3.45, plain(WHITE)); box(...q(0.6, -0.55), east.d, 2.6, 0.2, g, g + 2.9, plain(0x26313a, 0x26313a, { neon: 0xffd48a }));
      box(...q(0.6, 1.75), east.d, 8.2, 0.14, g + 3.45, g + 4.55, plain(0xece9e2, 0xece9e2, { sign: { text: "CAMLILAR PLAZA", colours: [0x3a3a3a], cell: 0.14, rise: 0.22, left: 0.3, up: 0.12 } }));
      box(...e.q(e.l * 0.45, 0.42), e.d, 8.6, 0.16, g + 3.1, g + 4.3, plain(0xf6f5f1, 0xf6f5f1, { bright: true, sign: { text: "ANTALYA AVM", colours: [0x1d3c66], cell: 0.18, rise: 0.24, left: 0.45, up: 0.15 } }));
      box(...e.q(e.l * 0.82, 0.42), e.d, 3.6, 0.16, g + 3.15, g + 4.25, plain(RED, RED, { bright: true }));
    }

    // ---- 1067 Sokak: the motor-cycle dealers' names along the band, their machines on the paving, cars nose in
    {
      const e = face(at(440, 1045), at(1310, 492));
      for (const [at0, text, c] of [[0.09, "MONDIAL", 0xffffff], [0.27, "TVS", 0xffffff], [0.49, "AZMIOGLU MOTOR", 0xffffff], [0.71, "EMON", 0x6fd08a], [0.89, "CFMOTO", 0xffffff]] as [number, string, number][]) {
        const w = text.length * 0.72 + 0.6; box(...e.q(e.l * at0, 0.42), e.d, w, 0.2, g + 3.1, g + 4.3, plain(BAND, BAND, { sign: { text, colours: [c], cell: 0.18, rise: 0.25, left: 0.3, up: 0.14 } }));
      }
      for (let k = 0; k < 15; k++) { const t = 3 + k * 1.25 + (k > 7 ? 9 : 0), q = e.q(t, 0.8 + hash(k, 9104) * 0.5), z = heightAt(...q), c = [RED, 0x1f2226, 0x2a5ea8, 0xf0f0ee][Math.floor(hash(k, 9105) * 4)]; box(...q, [e.d[1], -e.d[0]], 1.7, 0.4, z + 0.3, z + 0.95, plain(c)); for (const o of [-0.65, 0.65]) box(q[0] + e.d[1] * o, q[1] - e.d[0] * o, [e.d[1], -e.d[0]], 0.5, 0.2, z, z + 0.55, plain(0x17181a)); }
      for (const [i, t] of [4, 7, 12.5, 21, 26.5, 32, 35, 41, 46.5].entries()) car(...e.q(t, 5.6), [-e.d[1], e.d[0]], 9110 + i, i % 3 === 0 ? 0xf2f2f0 : undefined);
    }
    for (const [i, t] of [3, 9].entries()) { const e = face(at(1310, 492), at(1112, 76)); car(...e.q(t * 1.4, 3.6), [-e.d[1], e.d[0]], 9130 + i); }

    // ---- Kızılırmak: the gym's terrace with its boxed plants and parasols, the red sign at the pavement, young trees
    {
      const e = face(at(258, 450), at(440, 1045));
      box(...e.q(e.l * 0.28, 2.8), e.d, e.l * 0.5, 4.4, g - 0.4, g + 0.45, plain(0x8a8176, 0xa79c8c));
      for (let t = 1; t < e.l * 0.55; t += 1.7) { const q = e.q(t, 4.8); box(...q, e.d, 1.4, 0.6, g + 0.4, g + 1.05, plain(0xf1efe8)); bush(q[0], q[1], 0.5, 9140 + Math.round(t * 3), g + 1); }
      for (const [i, t] of [3, 7.5, 12].entries()) { const q = e.q(t, 2.6); rod(q, g + 0.45, q, g + 2.7, 0.06, 0xd9dcdb); turn(...q, [[g + 2.5, 1.5], [g + 3, 0.1]], i % 2 ? 0x2b2f34 : 0xe8e2d4); }
      const p = e.q(e.l * 0.72, 7), z = heightAt(...p); box(...p, e.d, 0.6, 0.6, z, z + 6.4, plain(RED)); box(...p, e.d, 3.6, 0.45, z + 4, z + 6.6, plain(RED, RED, { airy: true, bright: true })); board(p[0] - 0.5, p[1], z + 5.3, "ARABAM", 1, 0xffffff, RED);
      for (const t of [2, 10, 19, 27]) tree(e.q(t, 7.4), 1.9, "leaf", 9150 + t);
    }
    crowd(plot(700, 940, 1300, 560, 1360, 640, 760, 1020), 10, 9160);
  },
};
