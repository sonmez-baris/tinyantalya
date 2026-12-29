// DokumaPark's "Nostaljik Yeşilçam Sokağı": a cobbled street of little white shops with blue doors and windows under red tiles, a drain down its middle,
// strings of flags over it and rows of chairs for the evening shows; a flat-roofed store on its eastern side and the white café with its green name board
// at the southern end, a low picket fence and old olives before it. Footprints from the satellite picture of 2026 and OpenStreetMap/Overture, the shops,
// flags and café from photographs of the street (2023, 2025) and of the café (Kepez municipality).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { rect, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

/** Up the street (north-eastwards) and across it to the south-east. */
const U: P = [0.502, 0.865], N: P = [0.865, -0.502];
const STREET: P[] = ccw([[-3622.4, 1432.2], [-3636.8, 1410.6], [-3654.2, 1390], [-3673.7, 1365.5], [-3678.9, 1355], [-3660.4, 1340.8], [-3650, 1354], [-3629.6, 1381.9], [-3619.3, 1408.6], [-3609, 1426]]);
const WHITE = 0xf4f1ea, BLUE = 0x2f62a8, TILE = 0xb4533e, GREY = 0x8f9296;
/** The shops: middle, length along the street, depth, and the roof if it is not red. */
const SHOPS: [number, number, number, number, number?][] = [
  [-3670.5, 1367.5, 7, 4], [-3662.8, 1378.3, 8, 4], [-3652.5, 1393, 7.5, 4.2], [-3639.8, 1408.3, 7.4, 4], [-3630.2, 1421.6, 7, 3.8], [-3614, 1431.5, 8.5, 4],
  [-3649.9, 1354.3, 14, 4.2], [-3641.6, 1366, 5.6, 4.4, GREY], [-3635.6, 1374.5, 5.5, 3.8], [-3628.3, 1384.5, 6.6, 4.6], [-3607.8, 1414.8, 4.6, 3.6],
];
/** The store with the flat roof. */
const STORE: P[] = ccw([[-3615.5, 1414.5], [-3623, 1405.5], [-3616, 1400.5], [-3608.5, 1410]]);
const CAFE: P[] = ccw([[-3682.3, 1352.3], [-3667.5, 1338.8], [-3661.2, 1347], [-3676.4, 1360]]);
const ZONE: P[] = ccw([[-3687, 1350], [-3677, 1372], [-3662, 1393], [-3649, 1411], [-3634, 1430], [-3620, 1444], [-3604, 1436], [-3602, 1416], [-3607, 1400], [-3622, 1374], [-3641, 1350], [-3659, 1334], [-3674, 1330]]);

function shop(s: Stage, z: number, [x, y, l, w, roof = TILE]: (typeof SHOPS)[number]) {
  const p = ccw(rect([x, y], U, l, w));
  s.prism(p, z - 1, z + 3.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.45, wc: WHITE, rc: roof });
  s.prism(offset(p, 0.08), z - 1, z + 0.5, s.plain(BLUE));
  windows(s, p, z, { sill: 0.5, h: 1.9, w: 1.3, step: 2.2, frame: BLUE, pane: 0x3a5566 });
}

/** The white café under its flat roofs, little gables along its edges, and its name on top. */
function cafe(s: Stage, z: number) {
  s.prism(CAFE, z - 1, z + 3.4, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: 0x55646c, rc: 0x8f949a });
  s.prism(ccw([[-3667.6, 1352.4], [-3661.2, 1347], [-3667.5, 1338.8], [-3673.8, 1343.6]]), z + 3.4, z + 3.65, s.plain(0xf1f1ee));
  s.prism(offset(CAFE, 0.5), z + 2.9, z + 3.2, s.plain(0xfbfaf6, 0xfbfaf6, { airy: true }));
  for (let i = 0; i < CAFE.length; i++) {
    const a = CAFE[i], b = CAFE[(i + 1) % CAFE.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let t = 0.2; t <= l; t += 3.2) s.box(a[0] + u[0] * t + u[1] * 0.3, a[1] + u[1] * t - u[0] * 0.3, u, 0.28, 0.28, z - 0.3, z + 3.4, s.plain(WHITE));
  }
  for (const [x, y] of [[-3673, 1341], [-3678.5, 1346]]) for (let k = 0; k < 4; k++) s.box(x, y, [0.738, -0.675], 4.4 - k * 1.1, 0.4, z + 3.4 + k * 0.35, z + 3.75 + k * 0.35, s.plain(0xfbfaf6, TILE));
  for (const e of [-3.4, 3.4]) s.rod([-3676 + e, 1343], z + 3.3, [-3676 + e, 1343], z + 4.6, 0.14, 0x3a4a40);
  s.board(-3676, 1343, z + 4.4, "YESILCAM", 2, 0xfff6e0, 0x1f6a4a, true);
}

const HOUSE: P[] = ccw([[-3691.5, 1308.6], [-3689.5, 1311.1], [-3685.8, 1308.2], [-3680.8, 1314.3], [-3687.7, 1319.9], [-3694.8, 1311.3]]);

/** The small house by the park's south path (Overture's outline, its brown roof from the satellite picture). */
export const gardenHouse: Resort = {
  name: "DokumaPark bahçe evi",
  zone: offset(HOUSE, 2),
  ground(g) { g.paint(this.zone, C.PAVERS); },
  shapes(s) {
    const z = s.heightAt(-3688, 1314);
    s.prism(HOUSE, z - 1, z + 3.6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.45, wc: 0xe9e2d0, rc: 0x8a5e52 });
    windows(s, HOUSE, z, { sill: 0.7, h: 1.8, w: 1.1, step: 2.6 });
  },
  tree: () => null,
};

export const yesilcam: Resort = {
  name: "Nostaljik Yeşilçam Sokağı",
  zone: ZONE,
  decks: [{ p: ZONE, out: 5 }],
  ground(g) {
    g.paint(ZONE, C.LAWN);
    g.paint(STREET, C.PAVE);
    g.way([[-3665, 1345], [-3643, 1383], [-3618, 1427]], 0.5, C.SLATE);
    g.paint(ccw([[-3687, 1350], [-3675, 1331], [-3665, 1336], [-3682, 1356]]), C.SOIL);
  },
  edges: [{ l: [[-3683.5, 1350], [-3672, 1335], [-3663, 1340]], kind: "fence", h: 0.8, c: 0xfbfaf6 }],
  shapes(s) {
    const z = s.heightAt(-3645, 1385);
    for (const q of SHOPS) shop(s, z, q);
    cafe(s, z);
    // the store: a grey flat roof with its yellow hatch and white units
    s.prism(STORE, z - 1, z + 4.2, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xd9d6cc, rc: 0x9a9c9e });
    windows(s, STORE, z, { sill: 0.6, h: 2, w: 1.8, step: 3.2 });
    s.box(-3618.6, 1405.5, U, 2.6, 2.4, z + 4.2, z + 4.45, s.plain(0xd9a82e, 0xf0c33c));
    for (const [x, y] of [[-3614.5, 1409], [-3612.6, 1411], [-3616.5, 1411]]) s.box(x, y, U, 1.3, 0.9, z + 4.2, z + 5, s.plain(0xc9ced1, 0xf4f4f0));
    for (const [x, y] of [[-3615.5, 1418], [-3614, 1420]]) s.box(x, y, U, 1.8, 0.9, z, z + 1.8, s.plain(0xf4f4f0, 0xf4f4f0));
    // strings of little flags across the street
    for (let t = 8; t < 90; t += 11) {
      const c: P = [-3665 + U[0] * t, 1345 + U[1] * t], a: P = [c[0] - N[0] * 8, c[1] - N[1] * 8], b: P = [c[0] + N[0] * 8, c[1] + N[1] * 8];
      for (const q of [a, b]) s.rod(q, z - 0.2, q, z + 4.6, 0.09, 0x8d9096);
      s.rod(a, z + 4.5, b, z + 4.5, 0.03, 0x55585c);
      for (let k = 1; k < 16; k += 2) s.box(a[0] + (N[0] * 16 * k) / 16, a[1] + (N[1] * 16 * k) / 16, N, 0.6, 0.08, z + 3.9, z + 4.45, s.plain(k % 4 === 1 ? 0xd2262e : WHITE, 0xd2262e, { airy: true }));
    }
    // the four long rows of white chairs before the café, the big plane tree half way up
    for (let j = 0; j < 4; j++) for (let t = 0; t < 12.5; t += 0.75) s.box(-3671 + N[0] * j * 1.2 + U[0] * t, 1357.5 + N[1] * j * 1.2 + U[1] * t, U, 0.5, 0.55, z, z + 0.6, s.plain(WHITE));
    s.tree([-3638.5, 1390], 4.2, "leaf", 6001);
    for (const q of [[-3679, 1338], [-3668.5, 1334]] as P[]) { s.turn(...q, [[z, 0.5], [z + 1, 0.3], [z + 2.2, 0.45]], 0x6e5c48); s.tree(q, 1.6, "leaf", 6002 + Math.round(q[0]), 4); }
    for (let i = 0; i < 24; i++) s.person(-3665 + U[0] * (14 + i * 3.1) + N[0] * (hash(i, 1, 60) - 0.5) * 9, 1345 + U[1] * (14 + i * 3.1) + N[1] * (hash(i, 1, 60) - 0.5) * 9, 6010 + i);
    walk([[-3662, 1346], [-3619, 1420]], 14, 4, (x, y, dx, dy) => { for (const e of [-6.2, 6.2]) s.lamp([x + dy * e, y - dx * e], 3.4); });
  },
  // the park's trees stay round the street, not on it nor in front of the shops
  tree: (x, y, r) => (inside(STREET, x, y) || inside(CAFE, x, y + 4) || inside(STORE, x, y) || inside(STORE, x, y + 5) || SHOPS.some(([a, b, l]) => Math.hypot(x - a, y - b + 3) < l / 2 + r) || inside(STREET, x, y + 4) ? null : "pine"),
};
