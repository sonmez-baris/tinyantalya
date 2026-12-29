// The provincial office of the Social Security Institution (SGK) at Vatan Boulevard and Sokullu Caddesi: a white five-storey square round
// a court with a terracotta floor, every corner cut into steps, two maroon stair towers with round heads at the ends of its entrance
// front (towards the junction), the gate there, solar rows on the north-western roof, the car park to the west. Plan off the satellite
// picture of 2026; walls from Street View of September 2024 and photographs.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { rect, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

/** Read off the satellite picture enlarged to 16.8 pixels to the metre. */
const { at, line, plot } = plan(-1748.67, 942.13, 16.78);
const WHITE = 0xf1eee7, ROOF = 0xd9d2c2, PARAPET = 0xeae5d9, MAROON = 0x9c5a4e, TILE = 0xb9745a;
/** Along the front with the entrance, towards the south-east; and out of it, towards the north-east. */
const U: P = [0.869, -0.496], N: P = [0.496, 0.869];
// the four wings, each from one corner's tip to the next, and round the court
const NE = [600, 188, 682, 238, 660, 266, 722, 203, 795, 250, 766, 292, 1078, 470, 1165, 522, 1135, 568, 1215, 630];
const SE = [1215, 630, 1165, 700, 1188, 735, 1148, 802, 1122, 796, 915, 1095, 930, 1112, 885, 1180, 838, 1152, 780, 1242];
const SW = [780, 1242, 724, 1210, 700, 1190, 666, 1216, 595, 1165, 603, 1138, 232, 905, 163, 800];
const NW = [163, 800, 218, 712, 192, 695, 245, 618, 288, 645, 455, 318, 510, 250, 548, 272, 600, 188];
const YARD = [650, 460, 940, 665, 735, 965, 440, 745];
const COURT = plot(...YARD), OUTLINE = plot(...NE, ...SE.slice(2), ...SW.slice(2), ...NW.slice(2, -2));
const WINGS = [plot(...NE, 940, 665, 650, 460), plot(...SE, 735, 965, 940, 665), plot(...SW, 440, 745, 735, 965), plot(...NW, 650, 460, 440, 745)];

const zone = ccw([[-1781, 863], [-1666, 863], [-1666, 944], [-1670, 951], [-1679, 952], [-1715, 934.5], [-1768, 908.5], [-1780, 901]]);

export const sgk: Resort = {
  name: "Antalya SGK Il Mudurlugu", zone,
  lots: [{ l: [[-1774, 896], [-1748, 909]], full: 0.8 }, { l: [[-1773, 883], [-1750, 870]], full: 0.7 }, { l: [[-1760, 888], [-1744, 899]], full: 0.6 }, { l: at(300, 1045).map((_, i) => (i ? at(560, 1190) : at(300, 1045))) as P[], full: 0.7 }],
  edges: [
    // the pink plinth with its black railing along the boulevard and Sokullu Caddesi
    { l: [[-1754, 915.8], [-1716, 933.8], [-1694, 944]], kind: "wall", h: 0.7, c: 0xc98272 }, { l: [[-1754, 915.8], [-1716, 933.8], [-1694, 944]], kind: "fence", h: 2.2, c: 0x30343a },
    { l: [[-1666.8, 866], [-1666.8, 941]], kind: "wall", h: 0.7, c: 0xc98272 }, { l: [[-1666.8, 866], [-1666.8, 941]], kind: "fence", h: 2.1, c: 0x30343a },
    { l: [[-1780, 864.5], [-1716, 864.5]], kind: "wall", h: 1.5, c: 0xcfc8ba },
  ],
  lamps: [[[-1672, 870], [-1672, 938]], [[-1772, 902], [-1738, 870]]],
  palms: [at(1000, 300), at(1095, 380), at(1190, 455), at(690, 110)],
  tree: (x, y, r, k) => (inside(OUTLINE, x, y) || Math.hypot(x + 1672, y - 899) < 6 || inside(plot(720, 120, 800, 80, 1190, 330, 1100, 420), x, y) ? null : x > -1682 || y > 930 ? (k < 0.45 ? "cypress" : "pine") : r < 2 ? "bush" : k < 0.3 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    // red brick: the path along the south-western wall, the forecourt before the entrance
    paint(plot(20, 690, 250, 900, 620, 1150, 560, 1230, 0, 800), C.BRICKS); paint(plot(720, 150, 830, 100, 980, 190, 1100, 330, 1230, 470, 1190, 520, 1040, 420, 770, 260), C.BRICKS);
    // gardens along Sokullu Caddesi with a path through them
    paint(plot(1200, 470, 1340, 520, 1370, 900, 1330, 1280, 800, 1270, 1000, 1130, 1230, 790, 1260, 630), C.LAWN); way(line(1330, 760, 1240, 900, 1100, 1060, 960, 1190), 1.8, C.BRICKS);
    paint(plot(600, 40, 720, 20, 800, 90, 700, 140), C.LAWN); paint(plot(20, 420, 440, 200, 500, 240, 250, 610, 180, 640), C.GARDEN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, canopy, flags, table, crowd } = s, g = (heightAt(-1708, 930) + heightAt(-1704, 870) + heightAt(-1740, 896) + heightAt(-1678, 905)) / 4, T = g + 17.4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A strip along an edge of an outline. */
    const strip = (a: P, b: P, w: number, z0: number, z1: number, wc: number, rc = wc) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l + w * 0.5, w, z0, z1, plain(wc, rc)); };
    const round = (p: P[], f: (a: P, b: P, i: number) => void) => p.forEach((a, i) => f(a, p[(i + 1) % p.length], i));
    for (const p of WINGS) prism(p, g - 1, T, { wall: Wall.SCHOOL, wc: WHITE, rc: ROOF, floor: 3.45, roof: Roof.PLAIN });
    round(OUTLINE, (a, b) => { strip(a, b, 0.45, T, T + 0.8, PARAPET, 0xf4f1e8); }); round(COURT, (a, b) => strip(a, b, 0.4, T, T + 0.6, PARAPET, 0xf4f1e8));
    // the chamfered upstand in the middle of the roof
    round(plot(565, 425, 975, 600, 993, 735, 805, 995, 668, 1015, 400, 825, 385, 692), (a, b) => strip(a, b, 0.35, T, T + 0.45, 0xcfc7b5, 0xe2dccd));
    // air conditioners under the windows of the two fronts that are seen
    for (const [a, b] of [[at(1122, 796), at(915, 1095)], [at(232, 905), at(603, 1138)]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = a[0] < b[0] ? [a, b] : [b, a], u: P = [(l2[1][0] - l2[0][0]) / l, (l2[1][1] - l2[0][1]) / l]; for (let t = 2; t < l - 2; t += 3.1) for (let f = 1; f < 5; f++) if (hash(Math.round(t * 7), f, 2101) < 0.3) box(l2[0][0] + u[0] * t + u[1] * 0.3, l2[0][1] + u[1] * t - u[0] * 0.3, u, 0.9, 0.35, g + f * 3.45 + 0.3, g + f * 3.45 + 0.9, plain(0xdfe2e2, 0xf4f6f6)); }
    // ---- the two maroon towers at the ends of the entrance front, their round heads high above the roof
    for (const q of [at(1196, 604), at(668, 222)]) {
      box(...q, U, 5.4, 5.6, g - 1, T + 4, plain(MAROON, 0xb0776a));
      for (const [w, z0, z1] of [[4.8, 4, 4.8], [3.8, 4.8, 5.4], [2.2, 5.4, 5.8]]) box(...q, U, w, 5.6, T + z0, T + z1, plain(MAROON, 0xb0776a));
      const face: P = [q[0] + U[0] * 2.8, q[1] + U[1] * 2.8];
      box(...face, N, 1.8, 0.2, g + 3.5, T + 0.6, { wall: Wall.GLASS, wc: 0x3f6f9a, rc: MAROON, floor: 3.45 });
      box(...face, N, 5.4, 0.3, T + 1, T + 4, plain(MAROON, MAROON, { bright: true, sign: { text: "SGK", colours: [0xffffff], cell: 0.48, rise: 0.46, left: 0.4, up: 0.35 } }));
    }
    // the doors on the south-western front, towards the car park
    { const a = at(232, 905), b = at(603, 1138), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2 + u[1] * 0.3, (a[1] + b[1]) / 2 - u[0] * 0.3]; box(...m, u, 7, 0.4, g, g + 3, { wall: Wall.GLASS, wc: 0x3f6f9a, rc: PARAPET, floor: 3, shop: true }); canopy(rect([m[0] + u[1] * 1.4, m[1] - u[0] * 1.4], u, 8, 2.6), 3.2, 0xf4f2ec); }
    // ---- the roof: solar rows on the north-western wing, stair heads, hatches
    for (let k = 0; k < 2; k++) { const a = at(345 + k * 52, 615 + k * 30), b = at(455 + k * 52, 408 + k * 30), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; box(...m, u, l, 2.3, T + 0.2, T + 0.7, plain(0x9aa3a8, 0xdfe4e6)); for (let t = -l / 2 + 0.8; t < l / 2; t += 1.3) box(m[0] + u[0] * t, m[1] + u[1] * t, u, 0.9, 1.9, T + 0.7, T + 0.85, plain(0x394a63, k ? 0x46597a : 0xc9d3d8)); }
    box(...at(1045, 600), U, 3.2, 3, T, T + 2.2, plain(WHITE, ROOF)); box(...at(305, 835), U, 3.2, 3, T, T + 2.2, plain(WHITE, ROOF));
    for (const [x, y, w] of [[300, 690, 2.4], [330, 705, 1.4], [985, 520, 1.6], [1000, 555, 1.2]]) box(...at(x, y), U, w, 1.1, T, T + 0.8, plain(0x6d625c, 0x857a72));
    for (let k = 0; k < 22; k++) { const q = at(360 + hash(k, 2102) * 760, 270 + hash(k, 2103) * 860); if (inside(OUTLINE, ...q) && !inside(COURT, ...q) && !inside(plot(330, 380, 540, 380, 540, 640, 330, 640), ...q)) box(...q, U, 0.9, 0.7, T, T + 0.5, plain(0xb9bec1, 0xdfe2e2)); }
    // ---- the court: a tiled floor over the ground storey with a low kerb round its middle
    prism(COURT, g - 1, g + 3.6, { wall: Wall.PLAIN, wc: WHITE, rc: TILE, roof: Roof.PLAIN });
    round(plot(668, 570, 815, 672, 712, 830, 560, 724), (a, b) => strip(a, b, 0.3, g + 3.6, g + 4, 0xa9624a, 0xc98a70));
    // ---- the entrance on the north-eastern front: blue glass, a white porch, the gate at the corner of the forecourt
    { const a = at(830, 328), b = at(1040, 448), m: P = [(a[0] + b[0]) / 2 + N[0] * 0.3, (a[1] + b[1]) / 2 + N[1] * 0.3]; box(...m, U, 13, 0.6, g, g + 10.4, { wall: Wall.GLASS, wc: 0x3f6f9a, rc: PARAPET, floor: 3.45, shop: true }); canopy(rect([m[0] + N[0] * 2.2, m[1] + N[1] * 2.2], U, 7, 4), 3.8, 0xf4f2ec); }
    { const q: P = [-1690.5, 938.5]; for (const e of [-3.8, 3.8]) box(q[0] + U[0] * e, q[1] + U[1] * e, U, 1.1, 1.2, g - 0.6, g + 4.6, plain(0xf4f2ec)); box(...q, U, 9.4, 1, g + 4.1, g + 5.8, plain(0xf4f2ec, 0xffffff, { bright: true, sign: { text: "SGK", colours: [0x24489e], cell: 0.34, rise: 0.26, left: 2.8, up: 0.2 } })); }
    box(...at(1010, 170), U, 2.6, 0.5, g, g + 3, plain(0x8a5a4a, 0xa87a6a)); box(...at(1062, 205), U, 1.6, 1.4, g, g + 2.4, plain(0xc8342b, 0xe0564a)); box(...at(1090, 232), U, 1.6, 1.4, g, g + 2.4, plain(0x2f8f5a, 0x4aaa74));
    // the flagpole by the junction and the small flags at the gate
    { const q: P = [-1673, 930], z = heightAt(...q); turn(...q, [[z, 0.22], [z + 24, 0.1]], 0xd9dcdb); s.add({ k: "flag", x: q[0], y: q[1], t: z + 23.6, g: 3.6 }); }
    flags([at(900, 250), at(960, 285)], 2);
    { const q = at(1140, 1000), z = heightAt(...q); for (const e of [-1.4, 1.4]) for (const f of [-1.4, 1.4]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 2.6, 0.1, 0x7a5236); box(...q, U, 3.6, 3.6, z + 2.6, z + 2.8, { roof: Roof.HIP, slope: 0.55, wc: 0x8a5a3a, rc: 0x9a6a46 }); }
    // the clothes sellers' rails along the fence on Sokullu Caddesi
    for (let k = 0; k < 46; k++) { const y = 876 + k * 1.15, x = -1666.3, z = heightAt(x, y); if (hash(k, 2104) < 0.8) box(x, y, [0, 1], 0.8, 0.18, z + 0.5, z + 1.7, plain([0xc8342b, 0x2f5f9e, 0xf4f4f0, 0x2d3238, 0x4f8a5a, 0xd9b45a, 0x8a4f7a][Math.floor(hash(k, 2105) * 7)])); }
    for (let k = 0; k < 5; k++) table([-1668.4, 884 + k * 9], 0xd9d3c6, k);
    crowd(ccw([[-1672, 878], [-1667.5, 878], [-1667.5, 935], [-1672, 935]]), 14, 2106); crowd(plot(800, 180, 1000, 260, 1120, 380, 960, 340), 9, 2107);
  },
};
