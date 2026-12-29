// Anadolu Oyuncak Müzesi, the toy museum of DokumaPark: one long low white house with a blue plinth and blue window frames under a terracotta hipped roof,
// two small wings behind; before it the fairy-tale garden, red and teal rubber paths, beds of white gravel, the old olive on its mound with a little
// round door, three clipped green rings, stakes like coloured pencils and white picket fences. The roof and the garden's plan from the satellite picture
// of 2026, the front and the garden from Kepez municipality's photographs and news pictures (2026).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { arc, curve, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const WHITE = 0xf3f0e8, TILE = 0xc0664c, BLUE = 0x35619c;
/** The front runs from the south-western corner north-eastwards; A: along it, N: out into the garden. */
const A: P = [0.473, 0.881], N: P = [0.881, -0.473];
const HOUSE: P[] = ccw([[-3711.2, 1455], [-3693.5, 1488.1], [-3705.2, 1495.7], [-3722.9, 1462.6]]);
const WINGS: P[][] = [ccw([[-3713, 1481], [-3708.6, 1489.3], [-3716.5, 1493.4], [-3720.9, 1485.1]]), ccw([[-3719.3, 1469.4], [-3716.2, 1475.2], [-3721.8, 1478.2], [-3724.9, 1472.4]])];
const MOUND: P = [-3690, 1466.5], RINGS: P[] = [[-3700.6, 1470.2], [-3701.6, 1464.6], [-3697.2, 1461.2]];
const ZONE: P[] = ccw([[-3727.5, 1463], [-3724, 1494], [-3708, 1503], [-3690, 1497], [-3668, 1490], [-3652, 1478], [-3660, 1456], [-3683, 1442], [-3700, 1446], [-3718, 1453.5]]);

function house(s: Stage) {
  const z = s.heightAt(-3708, 1474), u: P = A;
  for (const p of [...WINGS, HOUSE]) {
    const h = p === HOUSE ? 4.3 : 3.6;
    s.prism(p, z - 1, z + h, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.36, wc: WHITE, rc: TILE });
    s.prism(offset(p, 0.55), z + h - 0.3, z + h, s.plain(0xf4f1ea, TILE, { airy: true }));
    s.prism(offset(p, 0.07), z - 1, z + 0.9, s.plain(BLUE));
  }
  windows(s, HOUSE, z, { sill: 1.15, h: 2, w: 2.2, step: 3.1, frame: BLUE, pane: 0x2b3a48 });
  // the blue pillars between the windows of the front, the dentils under its eaves, the door up its steps
  for (let t = 0.3; t < 37.5; t += 3.1) {
    const x = -3711.2 + A[0] * t + N[0] * 0.3, y = 1455 + A[1] * t + N[1] * 0.3;
    s.box(x, y, u, 0.3, 0.3, z, z + 4, s.plain(0x5b86bd));
    for (let k = 0; k < 4; k++) s.box(x + A[0] * k * 0.75 + N[0] * 0.2, y + A[1] * k * 0.75 + N[1] * 0.2, u, 0.3, 0.2, z + 3.75, z + 4.02, s.plain(0x3d352e, 0x3d352e, { airy: true }));
  }
  const d: P = [-3711.2 + A[0] * 20, 1455 + A[1] * 20];
  s.box(d[0] + N[0] * 0.25, d[1] + N[1] * 0.25, u, 2.4, 0.3, z, z + 3.1, s.plain(0x4a3426, 0x4a3426, { airy: true, neon: 0xc99a5a }));
  for (let k = 0; k < 3; k++) s.box(d[0] + N[0] * (0.7 + k * 0.45), d[1] + N[1] * (0.7 + k * 0.45), u, 4 - k * 0.3, 0.45, z - 0.4, z + 0.45 - k * 0.15, s.plain(0xd8d2c4, 0xe4ded0));
}

/** The garden's oddities. */
function garden(s: Stage) {
  const z = s.heightAt(...MOUND), { turn, rod } = s;
  // the mound under the olive, its little house front with a round red door and two windows
  turn(...MOUND, [[z - 0.3, 4], [z + 0.6, 3.5], [z + 1.3, 2.4], [z + 1.7, 0.8]], 0x8a8a52);
  const door: P = [MOUND[0], MOUND[1] - 3.9];
  s.box(...door, [1, 0], 4.2, 0.4, z, z + 1.15, s.plain(0xf4f1ea, 0xc9603f));
  s.box(...door, [1, 0], 4.6, 0.7, z + 1.15, z + 1.35, s.plain(0x8a5a3c, 0xa4704a));
  s.box(door[0], door[1] - 0.25, [1, 0], 1, 0.12, z, z + 0.95, s.plain(0xc9332b, 0xc9332b, { airy: true }));
  for (const e of [-1.4, 1.4]) s.box(door[0] + e, door[1] - 0.25, [1, 0], 0.6, 0.12, z + 0.3, z + 0.8, s.plain(0x3a4a58, 0x3a4a58, { airy: true, neon: 0xd9a35c }));
  turn(...MOUND, [[z + 1.5, 0.45], [z + 2.8, 0.3], [z + 3.3, 0.55]], 0x6e5a46);
  s.tree(MOUND, 2, "leaf", 5901, 6);
  // the three rings of clipped green
  for (const [i, q] of RINGS.entries()) for (const [j, p] of arc(q, 2, 0, 340, 17).entries()) s.bush(...p, 0.55, 5910 + i * 20 + j);
  // pencils stuck in the ground in arches of colour along the western side of the garden
  const COLOURS = [0xd9382e, 0xf08a2c, 0xf2c53d, 0x4f9a4f, 0x2f7fc4, 0x7a4fa8];
  for (let i = 0; i < 16; i++) {
    const q: P = [-3698.5 + i * 0.05, 1449 + i * 0.75], x = q[0] - i * 0.55, h = 1.5 + (i % 2) * 0.4, g = s.heightAt(x, q[1]);
    rod([x, q[1]], g, [x, q[1]], g + h, 0.17, COLOURS[i % 6]);
    turn(x, q[1], [[g + h, 0.18], [g + h + 0.4, 0.03]], 0xd9b98a);
  }
  // a green horse's head of clipped shrub in the bed, a purple bicycle of planters
  const t: P = [-3695.5, 1477];
  for (const [e, f, h, r] of [[0, 0, 0, 0.8], [0.1, 0, 1, 0.55], [0.5, 0, 1.7, 0.55], [1.1, 0, 1.6, 0.4]] as const) turn(t[0] + e, t[1] + f, [[z + h, r * 0.8], [z + h + r, r], [z + h + r * 1.8, r * 0.3]], 0x4f7a38);
  const b: P = [-3684, 1459];
  for (const e of [-0.9, 0.9]) for (const [j, p] of arc([b[0] + e, b[1]], 0.6, 0, 330, 11).entries()) rod(p, s.heightAt(...b) + 0.55 + Math.sin((j / 12) * 6.2832) * 0.45, p, s.heightAt(...b) + 0.65 + Math.sin((j / 12) * 6.2832) * 0.45, 0.14, 0x8a3f86);
  rod([b[0] - 0.9, b[1]], z + 0.9, [b[0] + 0.9, b[1]], z + 1.2, 0.12, 0x8a3f86);
  // the white kiosk by the front and two little red play houses
  s.box(-3688, 1485.5, A, 2.2, 2.2, z, z + 2.3, s.plain(0xf4f2ea));
  s.box(-3688, 1485.5, A, 2.7, 2.7, z + 2.3, z + 2.5, { roof: Roof.HIP, slope: 0.6, wc: 0xf4f2ea, rc: 0xe4ded0 });
  for (const [x, y] of [[-3664, 1479], [-3658.5, 1474]]) {
    s.box(x, y, [0.9, -0.44], 3.6, 3, z, z + 2.4, s.plain(0xd9b98a));
    s.box(x, y, [0.9, -0.44], 4.2, 3.6, z + 2.4, z + 2.6, { roof: Roof.HIP, slope: 0.8, wc: 0x8a5a3c, rc: 0xb5533e });
  }
}

export const toyMuseum: Resort = {
  name: "Anadolu Oyuncak Müzesi",
  zone: ZONE,
  decks: [{ p: ZONE, out: 5 }],
  ground(g) {
    g.paint(ZONE, C.LAWN);
    // the paved strip along the front, the red paths looping through the garden, a teal one, the white gravel beds
    g.paint(ccw([[-3711, 1453.5], [-3692, 1488.8], [-3689.4, 1487.4], [-3708.4, 1452]]), C.PAVE);
    g.ring(curve([[-3703, 1453], [-3696, 1478], [-3687, 1482], [-3678, 1470], [-3686, 1455], [-3696, 1447]]), 2.6, C.SIGNAL);
    g.way([[-3700, 1457], [-3692, 1459], [-3683, 1463], [-3682, 1473], [-3690, 1478], [-3699, 1475]], 2, C.HARD);
    g.paint(curve([[-3697, 1453], [-3688, 1455], [-3682, 1459], [-3688, 1461], [-3697, 1458]]), C.GRAVEL);
    g.paint(curve([[-3685, 1469], [-3679, 1470], [-3683, 1479], [-3690, 1477]]), C.GRAVEL);
    // the brown streams drawn through the gravel
    g.way([[-3695, 1455], [-3691, 1458], [-3687, 1455.5], [-3684, 1459]], 0.4, C.BARK);
    g.way([[-3691, 1457.5], [-3692, 1460]], 0.4, C.BARK);
    g.way([[-3686, 1470], [-3683, 1473], [-3685, 1476], [-3688, 1477]], 0.4, C.BARK);
    g.way([[-3668, 1487], [-3690, 1491], [-3704, 1499]], 2.2, C.PAVERS);
  },
  edges: [{ l: [[-3706, 1450], [-3698, 1445.5], [-3684, 1444.5], [-3668, 1455]], kind: "fence", h: 0.9, c: 0xf6f4ee }],
  shapes(s) {
    house(s);
    garden(s);
    for (let i = 0; i < 9; i++) s.person(-3700 + hash(i, 1, 59) * 24, 1452 + hash(i, 2, 59) * 30, 5930 + i);
    for (const q of [[-3704, 1449], [-3690, 1491], [-3676, 1462], [-3723, 1459]] as P[]) s.lamp(q, 3.6);
    for (const [i, [x, y, r]] of ([[-3668, 1467, 3], [-3672, 1452, 2.6], [-3674, 1484, 2.6], [-3660, 1468, 2.8]] as const).entries()) s.tree([x, y], r, i % 2 ? "pine" : "leaf", 5940 + i);
  },
  // the pines round about stay; the garden and the views of the front and of the south-western end are open
  tree: (x, y) => (inside(HOUSE, x, y) || WINGS.some(p => inside(p, x, y)) || (x > -3712 && x < -3672 && y > 1440 && y < 1494) || [3, 7].some(d => inside(HOUSE, x, y + d)) ? null : "pine"),
};
