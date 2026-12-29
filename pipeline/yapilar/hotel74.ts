// 74 Otel in DokumaPark: the mill's old guest house, now a museum hotel. Low white wings under terracotta hip roofs, small balconies and dark red
// awnings, a single-storey restaurant with a raised terrace of red-clothed tables, and a garden with lawns, curving pale paths, white lamps, palms, cypresses
// along the boulevard and a round pebble mosaic where a red sports car with white stripes stands. Measured from the satellite picture of 2026, Street View of
// Namık Kemal Bulvarı (September 2024) and photographs of the hotel.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { curve, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const WHITE = 0xf3f0e8, TILE = 0xbc6a4f, RED = 0x9c2f33, FRAME = 0x6a4632;
/** The long wing: its south-eastern front from A, along U; N points back across it. */
const A: P = [-3901.5, 1566.5], U: P = [0.598, 0.801], N: P = [-0.801, 0.598];
const wing = (u: number, n: number): P => [A[0] + U[0] * u + N[0] * n, A[1] + U[1] * u + N[1] * n];
const strip = (u0: number, u1: number, n0: number, n1: number) => ccw([wing(u0, n0), wing(u1, n0), wing(u1, n1), wing(u0, n1)]);
const MOSAIC: P = [-3860.6, 1578.3];

function house(s: Stage) {
  const z = s.heightAt(...wing(14, 5)), { box, plain, prism, turn } = s;
  // the long wing: two storeys of rooms, a tiled hip behind a white parapet, a flat white passage along the back
  prism(strip(0, 32, 0, 8.4), z - 1, z + 6.6, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xe4dfd4 });
  prism(strip(1.1, 30.9, 1.2, 7.4), z + 7.4, z + 7.6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.42, wc: WHITE, rc: TILE });
  prism(strip(-1, 30, 8.4, 11.4), z - 1, z + 6, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xe4dfd4 });
  prism(strip(-6, 0, 0, 10), z - 1, z + 6.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xdfd8cb });
  box(...wing(-3, 5), U, 3.4, 3.4, z + 6.4, z + 8, plain(WHITE, 0xe4dfd4));
  for (let k = 0; k < 4; k++) box(...wing(15 + k * 1.8, 9.9), U, 1.2, 1, z + 6, z + 7.2, plain(0xb9bfc2, 0xd6d9da));
  // its front: windows with balconies of white and red awnings above, storey over storey
  for (let u = -3.6; u < 31; u += 4.3) {
    for (const [k, h] of [0.9, 4.1].entries()) {
      box(...wing(u, -0.08), U, 1.5, 0.12, z + h, z + h + 1.85, plain(FRAME, FRAME, { airy: true }));
      box(...wing(u, -0.16), U, 1.1, 0.1, z + h + 0.15, z + h + 1.65, plain(0x42566a, 0x42566a, { airy: true, neon: (u * 5 + k * 3) % 7 < 3 ? 0xe0a860 : undefined }));
      box(...wing(u, -0.55), U, 2.2, 1, z + h + 2, z + h + 2.3, plain(RED, 0xb13a3c, { airy: true }));
      if (k) { box(...wing(u, -0.6), U, 2.7, 1.1, z + h - 0.25, z + h - 0.05, plain(WHITE, WHITE, { airy: true })); box(...wing(u, -1.12), U, 2.7, 0.14, z + h - 0.05, z + h + 0.85, plain(WHITE, WHITE, { airy: true })); }
    }
  }
  // the north-eastern house and its low dark-roofed link
  prism(ccw([[-3886.5, 1609], [-3879.3, 1603.3], [-3885.3, 1596], [-3892.5, 1601.6]]), z - 1, z + 6.4, { wall: Wall.SCHOOL, roof: Roof.FLAT, wc: WHITE, rc: 0xe4dfd4 });
  prism(ccw([[-3886.4, 1607.6], [-3880.7, 1603.1], [-3885.4, 1597.4], [-3891.1, 1601.8]]), z + 7.2, z + 7.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.46, wc: WHITE, rc: TILE });
  prism(ccw([[-3892.5, 1601.6], [-3887, 1597.4], [-3895, 1586.8], [-3900.6, 1591.2]]), z - 1, z + 4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0x8a6a5c });
  // the restaurant: one tall storey of wooden windows and dark curtains under its own hip
  {
    const p: P[] = ccw([[-3880.3, 1591.2], [-3872.6, 1586], [-3878.2, 1578.6], [-3885.8, 1584]]);
    prism(p, z - 1, z + 4.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xe4dfd4 });
    prism(ccw([[-3880.3, 1589.9], [-3873.9, 1585.6], [-3878.4, 1579.9], [-3884.6, 1584.2]]), z + 5.2, z + 5.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.46, wc: WHITE, rc: TILE });
    for (const [a, b] of [[[-3885.8, 1584], [-3878.2, 1578.6]], [[-3878.2, 1578.6], [-3872.6, 1586]]] as [P, P][]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let d = 1.3; d < l - 0.6; d += 1.9) box(a[0] + u[0] * d + u[1] * 0.08, a[1] + u[1] * d - u[0] * 0.08, u, 1.5, 0.12, z + 0.6, z + 3.4, plain(0x4a2e26, 0x4a2e26, { airy: true, neon: 0xd9994f }));
    }
  }
  // the terrace before it: a white wall a metre high, tables with red cloths, two cream parasols
  const terrace: P[] = ccw([[-3872.6, 1586], [-3866, 1592.5], [-3872.5, 1598], [-3878.5, 1592.5]]);
  prism(terrace, z - 0.6, z + 1, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xd9d2c6 });
  for (const [i, q] of ([[-3871, 1589], [-3874.5, 1591], [-3872, 1593.5], [-3869, 1592], [-3875, 1594.5], [-3872.5, 1596]] as P[]).entries()) {
    turn(...q, [[z + 1, 0.25], [z + 1.7, 0.2], [z + 1.75, 0.85], [z + 1.9, 0.8]], 0xc0353a);
    for (const e of [-1.2, 1.2]) box(q[0] + e, q[1] + (i % 2 ? 0.4 : -0.4), [1, 0], 0.55, 0.55, z + 1, z + 1.9, plain(0xf4f1ea, 0xc0353a));
  }
  for (const q of [[-3871.5, 1584], [-3876, 1578.5]] as P[]) { turn(...q, [[z, 0.1], [z + 3, 0.1]], 0x8a6a4a); box(q[0], q[1], [0.6, 0.8], 3.6, 3.6, z + 2.9, z + 3.1, { roof: Roof.TENT, slope: 0.35, wc: 0xe8d9b8, rc: 0xe8d9b8 }); }
  // the little tiled house to the west of the garden
  prism(ccw([[-3933, 1539.5], [-3916.6, 1560.4], [-3908.8, 1554.4], [-3925.2, 1533.5]]), z - 1.5, z + 4.2, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.42, wc: WHITE, rc: 0xb4634a });
}

function garden(s: Stage) {
  const { box, plain, turn, palm, tree, lamp, rod } = s, z = s.heightAt(...MOSAIC);
  // the mosaic's rings of pebbles and the red car with its two white stripes
  for (const [r, h, c] of [[4.7, 0.1, 0x8d8a86], [3.8, 0.14, 0xe6e0d2], [2.9, 0.18, 0x6f6a66], [2.2, 0.22, 0xddd5c4]] as const) turn(...MOSAIC, [[z - 0.2, r], [z + h, r], [z + h + 0.01, r - 0.2]], c);
  {
    const u: P = [0.87, -0.5], [x, y] = MOSAIC, red = plain(0xc4282c, 0xd23a36);
    box(x, y, u, 4.6, 1.9, z + 0.55, z + 1.15, red);
    box(x - u[0] * 0.5, y - u[1] * 0.5, u, 2, 1.7, z + 1.15, z + 1.75, plain(0x26323d, 0xc4282c));
    for (const e of [-0.35, 0.35]) { box(x - u[1] * e + u[0] * 1.4, y + u[0] * e + u[1] * 1.4, u, 1.8, 0.3, z + 1.15, z + 1.2, plain(0xf6f4ee)); box(x - u[1] * e - u[0] * 0.5, y + u[0] * e - u[1] * 0.5, u, 1.9, 0.3, z + 1.75, z + 1.8, plain(0xf6f4ee)); }
    for (const e of [-1.5, 1.5]) for (const f of [-0.95, 0.95]) turn(x + u[0] * e - u[1] * f, y + u[1] * e + u[0] * f, [[z + 0.2, 0.42], [z + 0.8, 0.42]], 0x1f2328);
  }
  for (const [i, [x, y]] of ([[-3882, 1570.5], [-3870, 1577], [-3856, 1571], [-3866, 1563], [-3871, 1552], [-3851, 1584], [-3866, 1598], [-3888, 1560]] as P[]).entries()) {
    const h = s.heightAt(x, y);
    turn(x, y, [[h, 0.14], [h + 3.2, 0.1]], 0xf4f2ec);
    s.add({ k: "lathe", x, y, prof: [[h + 3.2, 0.34], [h + 3.75, 0.24], [h + 3.9, 0.08]], tex: 0, c: 0xfff4d0, seed: i, neon: 0xffdc9a });
    if (i % 2 === 0) lamp([x + 0.8, y], 3.4);
  }
  for (const [i, [x, y]] of ([[-3854, 1568], [-3857, 1560], [-3862, 1551], [-3868, 1546], [-3848, 1573], [-3878, 1548], [-3864, 1584]] as P[]).entries()) palm([x, y], 9 + (i % 3) * 1.6, 500 + i, 2.2);
  const crowns: [number, number, number][] = [[-3881, 1562.5, 7.5], [-3888, 1569, 4.5], [-3872, 1568, 2.4], [-3892, 1546, 4], [-3906, 1557, 3.5], [-3917, 1571, 3], [-3919, 1577, 2.5], [-3848, 1566, 3.5], [-3888, 1606, 2.2], [-3900, 1545, 4.5], [-3920, 1530, 5]];
  for (const [i, [x, y, r]] of crowns.entries()) tree([x, y], r, i % 4 === 1 ? "pine" : "leaf", 7300 + i);
  // tall cypresses behind the railings on the boulevard, a drive's gap by the sign
  for (let k = 0; k < 19; k++) {
    if (k > 13 && k < 17) continue;
    const t = k / 19, q: P = [-3836 - 46 * t + (k % 2) * 1.2, 1592 + 31.5 * t - (k % 3)];
    tree(q, 1.7 + (k % 3) * 0.25, "cypress", 7400 + k);
  }
  s.rail([[-3834.5, 1592.5], [-3870, 1616.5]], 0x6a5a50, 0.06);
  // the white sign tower at the entrance, its maroon plate
  {
    const x = -3886, y = 1619, h = s.heightAt(x, y);
    box(x, y, [1, 0], 4.2, 1, h, h + 7.4, plain(WHITE, 0xdfd8cb));
    box(x, y, [1, 0], 4.8, 1.4, h + 7.4, h + 7.8, plain(WHITE));
    s.board(x, y - 0.75, h + 4.6, "74 OTEL", 1, 0xf7f4ec, 0x7a2230, true);
    rod([x + 4, y + 1], h, [x + 14, y - 5], h + 1.4, 0.1, 0xe9e4da);
  }
}

export const hotel74: Resort = {
  name: "74 Otel",
  zone: ccw([[-3936, 1540], [-3924, 1529.5], [-3912, 1529.5], [-3898, 1538.5], [-3877, 1539.5], [-3861.9, 1540.7], [-3833.9, 1591.3], [-3883, 1624.9], [-3897, 1617], [-3921, 1578]]),
  decks: [{ p: ccw([[-3912, 1558], [-3880, 1548], [-3852, 1585], [-3882, 1618]]), out: 6 }],
  ground(g) {
    g.paint(this.zone, C.LAWN);
    // the drive from the boulevard, the yard behind the wings and the street side
    g.paint(ccw([[-3897, 1617], [-3883, 1624.9], [-3861, 1610], [-3870, 1601], [-3880, 1610]]), C.PAVERS);
    g.paint(ccw([[-3921, 1578], [-3897, 1617], [-3892, 1608], [-3913, 1571]]), C.PAVERS);
    g.paint(ccw([[-3936, 1540], [-3924, 1529.5], [-3904, 1554], [-3913, 1563]]), C.PAVERS);
    g.paint(ccw([wing(-7, -2.5), wing(33, -2.5), wing(33, 12.5), wing(-7, 12.5)]), C.PLAZA);
    for (const [l, w] of [
      [[[-3878, 1597], [-3869, 1598], [-3861, 1590], [-3854, 1583], [-3851, 1578]], 2.2],
      [[[-3851, 1578], [-3857, 1572], [-3864, 1567], [-3864.5, 1556], [-3858, 1548]], 2.4],
      [[[-3899, 1556], [-3890, 1552], [-3878, 1553], [-3864.5, 1556]], 2.2],
      [[[-3876, 1575], [-3872, 1565], [-3864, 1567]], 1.6],
    ] as [P[], number][]) g.way(l, w, C.PLAZA);
    g.paint(curve([[-3899, 1556], [-3894, 1561], [-3889, 1557], [-3894, 1552]]), C.PLAZA);
    g.paint(curve([[-3866, 1578], [-3861, 1584], [-3855, 1578], [-3861, 1572]]), C.PLAZA);
  },
  shapes(s) {
    house(s);
    garden(s);
  },
  tree: () => null,
};
