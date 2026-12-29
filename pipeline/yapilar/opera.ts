// The Haşim İşcan cultural centre on Evliya Çelebi Caddesi, house of Antalya's State Opera and Ballet and of its State Theatre: pale concrete,
// a deep portico over a glass front at the western end, an open frame of posts and beams standing on the roof all round the auditorium, the fly
// tower behind it, lower wings with slatted pergolas to the east, a plinth with stairs along 591. Sokak. Satellite 2026, Street View February
// 2024, photographs. The portico's name and the lettering on the northern wall look away from the viewer.
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 54, WALL = 0xdcd6c9, FRAME = 0xe4dfd3, TOP = 0x9e9b93, DARK = 0x34404a;

/** The auditorium's block, the fly tower, the wing along the avenue, the low rooms to the east; the raised roof over the hall. */
const MAIN: P[] = [[-1033.6, 1447.3], [-963.8, 1421], [-949.5, 1457.2], [-1022, 1481]];
const HALL: P[] = [[-1027, 1455], [-987, 1440], [-979.5, 1459], [-1019.5, 1472]];
const FLY: P[] = [[-984, 1437.5], [-967, 1431.9], [-960, 1453.3], [-976.5, 1458.5]];
const NORTH: P[] = [[-990, 1470.5], [-949.5, 1457.2], [-937.4, 1450.6], [-928, 1473], [-967.6, 1487], [-988, 1482]];
const EAST: P[] = [[-963.8, 1421], [-950.7, 1420.9], [-937, 1416.8], [-928, 1425], [-927, 1445], [-937.4, 1450.6], [-949.5, 1457.2]];
/** The portico: its front corners and the two on the glass wall. */
const PORCH: P[] = [[-1048.5, 1457.5], [-1033.6, 1447.3], [-1022, 1481], [-1038.6, 1482]];
const ZONE: P[] = [[-1066, 1445], [-1004, 1423.5], [-945, 1402.5], [-920.5, 1396], [-920.5, 1511], [-960, 1508], [-1000, 1504], [-1040, 1500], [-1066, 1496]];

/** A bar of concrete from one point to another in plan, between two heights. */
function beam(s: Stage, a: P, b: P, w: number, lo: number, hi: number, c = FRAME) {
  s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + w, w, Z + lo, Z + hi, plain(c, c, { bright: true }));
}

function shapes(s: Stage) {
  const { prism, box, rod, slats, person, lamp, flags, car } = s;
  const block = (p: P[], h: number, rc = TOP) => prism(p, Z - 1, Z + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WALL, rc });
  block(MAIN, 11); block(NORTH, 8.6, 0x999790); block(EAST, 6.4);
  block([[-957, 1427.5], [-939, 1422.5], [-933, 1442], [-950, 1449]], 8.8, 0xada99f);
  prism(HALL, Z + 11, Z + 14, { roof: Roof.METAL, wc: WALL, rc: 0xbab6ab });
  prism(FLY, Z + 11, Z + 17.6, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WALL, rc: 0xb3afa4 });
  for (const [x, y] of [[-977, 1450], [-970, 1448], [-975, 1442], [-968, 1440]] as P[]) box(x, y, [0.95, -0.31], 2, 1.2, Z + 17.6, Z + 18.3, plain(0x8a877f, 0x6f6c65));

  // the frame on the roof: posts round the edge of the block, a beam over them, a cross beam from each pair to the hall
  const [sw, se, ne, nw] = MAIN, inner: P[] = [[-1028, 1454], [-972, 1434], [-964, 1455], [-1020, 1474]];
  for (const [i, [a, b]] of ([[sw, se], [se, ne], [ne, nw], [nw, sw]] as [P, P][]).entries()) {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6.4), at = (t: number, p: P, q: P): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    beam(s, a, b, 0.9, 15.2, 16.1);
    for (let k = 0; k < n; k++) { const p = at(k / n, a, b); box(p[0], p[1], unit(a, b), 0.9, 0.9, Z + 11, Z + 15.2, plain(FRAME, FRAME, { bright: true })); if (k) beam(s, p, at(k / n, inner[i], inner[(i + 1) % 4]), 0.6, 15.3, 16); }
    beam(s, inner[i], inner[(i + 1) % 4], 0.7, 15.2, 16);
    for (let k = 0; k < n; k += 2) { const p = at((k + 0.5) / n, inner[i], inner[(i + 1) % 4]); rod(p, Z + 11, p, Z + 15.3, 0.25, FRAME); }
  }

  // the face on 591. Sokak: pilasters under the posts, the stage door's canopy up two flights, narrow windows towards the east
  const u = unit(sw, se), n: P = [u[1], -u[0]], q = (d: number, out = 0): P => [sw[0] + u[0] * d + n[0] * out, sw[1] + u[1] * d + n[1] * out];
  for (let d = 0.5; d < 74; d += 6.4) box(...q(d, 0.3), u, 0.9, 0.7, Z, Z + 11.6, plain(FRAME, FRAME, { bright: true }));
  box(...q(35, 0.1), u, 9, 0.3, Z + 2, Z + 5.6, { wall: Wall.GLASS, wc: 0xc4ccca, rc: TOP, neon: 0xe0b060 });
  box(...q(35, 1.4), u, 12, 2.8, Z + 6, Z + 7.2, plain(FRAME));
  box(...q(35, 1.4), u, 11, 2.8, Z + 1.4, Z + 2, plain(0xbdb8ac));
  for (const e of [-1, 1]) for (let k = 0; k < 6; k++) box(...q(35 + e * (6.2 + k * 0.9), 1.7), u, 0.95, 2, Z - 0.3, Z + 1.7 - k * 0.3, plain(0xc9c4b8));
  for (const d of [8, 14.5, 21]) box(...q(d, 0.1), u, 3.4, 0.2, Z + 7.4, Z + 8.6, plain(DARK));
  for (const d of [47, 49.5, 52, 58, 60.5]) box(...q(d, 0.1), u, 0.9, 0.2, Z + 2.6, Z + 9, plain(DARK, DARK, { neon: 0x9a7a40 }));
  // lamps set in the plinth wash the pilasters at night
  for (let d = 3.7; d < 74; d += 12.8) box(...q(d, 0.5), u, 0.8, 0.4, Z + 1.3, Z + 1.7, plain(0xd9d2c0, 0xd9d2c0, { neon: 0xffc978 }));
  for (const d of [3, 7, 11, 15, 19]) { const p: P = [-963.8 + d * 0.93, 1420.6 - d * 0.26]; box(...p, [0.96, -0.28], 0.8, 0.25, Z + 1.4, Z + 5.6, plain(DARK)); }
  walk([[-1047, 1444.5], [-1004, 1428], [-945, 1407], [-923, 1401]], 3, 1.5, (x, y, dx, dy) => box(x, y, [dx, dy], 3.05, 0.6, Z - 1, Z + 1.3, plain(0xc4bfb2, 0xaba69a)));

  // the portico: piers at the corners, the deep flat roof with its fascia, four columns before the wall of glass, steps
  const [f0, b0, b1, f1] = PORCH, face = unit(f0, f1), out: P = [-face[1], face[0]];
  prism([b0, [-1028.5, 1449.6], [-1017, 1483], b1], Z - 1, Z + 11, plain(WALL, TOP));
  box((b0[0] + b1[0]) / 2 + out[0] * 0.3, (b0[1] + b1[1]) / 2 + out[1] * 0.3, unit(b0, b1), Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) - 4, 0.4, Z + 1.2, Z + 11.6, { wall: Wall.GLASS, wc: 0xd9e0de, rc: TOP });
  for (const [a, b] of [[f0, b0], [f1, b1]] as [P, P][]) { const d = unit(a, b); box(a[0] + d[0] * 1.8, a[1] + d[1] * 1.8, d, 3.6, 2.4, Z - 0.5, Z + 12.4, plain(FRAME)); }
  prism(PORCH, Z + 12.4, Z + 15.6, plain(FRAME, 0xb9b5aa, { bright: true }));
  prism(PORCH.map(([x, y], i): P => [x + (i < 2 ? 1 : -1) * 0.6, y + (i === 1 || i === 2 ? 0 : 0.6)]), Z + 15.6, Z + 15.9, plain(0xada99f, 0x9d998f));
  for (let k = 1; k <= 4; k++) { const t = k / 5, p: P = [f0[0] + (f1[0] - f0[0]) * t - out[0] * 6, f0[1] + (f1[1] - f0[1]) * t - out[1] * 6]; rod(p, Z, p, Z + 12.4, 0.55, FRAME); }
  // the soffit's lights
  for (let k = 1; k <= 5; k++) { const t = k / 6, x = f0[0] + (f1[0] - f0[0]) * t - out[0] * 1.2, y = f0[1] + (f1[1] - f0[1]) * t - out[1] * 1.2; box(x, y, face, 1.2, 0.6, Z + 12.1, Z + 12.4, plain(0xfff0d0, 0xfff0d0, { neon: 0xffd48a, airy: true })); }
  // the season's banners down the southern pier
  for (const [d, c] of [[0.8, 0xb52c38], [2.6, 0x2d5c8f]] as [number, number][]) { const v = unit(f0, b0), m: P = [f0[0] + v[0] * d + v[1] * 1.35, f0[1] + v[1] * d - v[0] * 1.35]; box(...m, v, 1.4, 0.15, Z + 2.4, Z + 11.4, plain(c)); box(...m, v, 1, 0.3, Z + 7.4, Z + 9.6, plain(0xf1efe8)); }
  for (let k = 0; k < 4; k++) prism(PORCH.map(([x, y], i): P => (i === 0 || i === 3 ? [x + out[0] * (3 - k * 0.8), y + out[1] * (3 - k * 0.8)] : [x, y])), Z - 0.6, Z + 0.3 * (k + 1), plain(k % 2 ? 0xd4cfc4 : 0xc2bdb1));

  // the pergolas of white slats on the low roofs, the plant beside them and on the wing to the avenue
  slats([[-942, 1452], [-928.5, 1447.5], [-927, 1442], [-940.5, 1446]], 6.6, 0xf2f0ea, 1.3);
  slats([[-953, 1425], [-936.5, 1419.5], [-935, 1423.5], [-951.5, 1429]], 6.6, 0xf2f0ea, 1.3);
  s.plant([[-984, 1472], [-951, 1461], [-945, 1474], [-972, 1484]], Z + 8.6, 9, 161); s.plant([[-950, 1446], [-933, 1440], [-932, 1449], [-945, 1454]], Z + 6.4, 3, 162);
  prism([[-988, 1470], [-950, 1457.5], [-949, 1461], [-987, 1473.5]], Z + 8.6, Z + 9.6, plain(0x77746d, 0x85827a));
  // the machines in a row between the hall's frame and that wing
  for (let k = 0; k < 15; k++) box(-985 + k * 2.4, 1474.5 - k * 0.79, [0.95, -0.31], 1.8, 2 + hash(k, 165) * 1.6, Z + 8.6, Z + 9.4 + hash(k, 166), plain(0x8f9498, k % 3 ? 0xe6e8e6 : 0xaeb4b6));
  // the planes before the entrance court, along the avenue
  for (const [k, q] of ([[-1036, 1498], [-1028, 1497.5], [-1020, 1500], [-1012, 1501], [-1043, 1495], [-958, 1486]] as P[]).entries()) s.tree(q, 2.6 + hash(k, 167) * 1.4, "leaf", 610 + k);

  // the forecourt: flagpoles, the board with its posters, cars, lamps, people
  flags([[-1053, 1488], [-1057, 1480]], 3, [0xe30a17, 0xf4f4f0, 0x2f5f9e]);
  box(-990, 1497, [1, -0.1], 5, 0.5, Z + 0.9, Z + 3.4, plain(0x2b2f36, 0x41464e)); for (const e of [-1.6, 0, 1.6]) box(-990 + e, 1496.7, [1, -0.1], 1.2, 0.1, Z + 1.3, Z + 3, plain(0xd9482f, 0xd9482f, { neon: 0x9a5a3a }));
  box(-1000, 1500, [1, -0.3], 4.5, 3, Z - 0.3, Z + 2.8, plain(0xf1f1ec, 0xc4c8c6));
  for (const [x, y, a] of [[-926, 1496, 0.1], [-931, 1496.5, 0.1], [-945, 1491, 1.45], [-954, 1493, 1.45], [-924, 1470, 1.45], [-924, 1462, 1.5], [-923.5, 1453, 1.55], [-1056, 1470, 0.3], [-986, 1492, 1.4]] as [number, number, number][]) car(x, y, [Math.cos(a), Math.sin(a)], Math.round(x * 3));
  for (const p of [[-1052, 1455], [-1056, 1493], [-1030, 1495], [-995, 1495], [-958, 1500], [-926, 1484]] as P[]) lamp(p, 6.5);
  for (let k = 0; k < 16; k++) { const x = -1062 + hash(k, 163) * 26, y = 1452 + hash(k, 164) * 44; if (s.clear(x, y, 0.8)) person(x, y, k * 11 + 2); }
}

export const opera: Resort = {
  name: "Antalya Devlet Opera ve Balesi", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 3 }],
  lamps: [[[-1052, 1443], [-1004, 1425.5], [-945, 1405], [-923, 1399]]],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    const court: P[] = [[-1064, 1446], [-1046, 1447], [-1030, 1486], [-990, 1490], [-946, 1479], [-922, 1484], [-922, 1506], [-962, 1502], [-1002, 1498], [-1064, 1490]];
    g.paint(court, C.PLAZA);
    const inCourt = (o: number) => o === C.PLAZA;
    // the pale bands that divide the forecourt into big squares
    for (let k = 0; k < 16; k++) g.paint([[-1064 + k * 10, 1440], [-1063 + k * 10, 1440], [-1041 + k * 10, 1508], [-1042 + k * 10, 1508]], C.LINE, inCourt);
    for (let k = 0; k < 6; k++) g.paint([[-1066, 1452 + k * 12], [-920, 1452 + k * 12 + 12], [-920, 1453 + k * 12 + 12], [-1066, 1453 + k * 12]], C.LINE, inCourt);
    g.paint([[-1046, 1488], [-1024, 1491], [-1008, 1499], [-1030, 1499], [-1048, 1495]], C.LAWN);
    g.paint([[-1012, 1492], [-992, 1493], [-994, 1496], [-1014, 1495]], C.BARK);
    g.way([[-924, 1398], [-920.8, 1434], [-926, 1500]], 4, C.ASPHALT);
    g.way([[-1064, 1438], [-1040, 1486]], 3, C.PAVERS);
  },
  shapes,
  // planes along both streets, bare in winter but leafy here; none before the glass front or on the roofs
  tree: (x, y, _r, k) => (inside(MAIN, x, y) || inside(NORTH, x, y) || inside(EAST, x, y) || inside(PORCH, x, y) || (x < -1030 && y < 1485) || x > -935 ? null : k < 0.15 ? "cypress" : "leaf"),
};
