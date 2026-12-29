// The entrance of DokumaPark from Namık Kemal Boulevard and what it leads to: the gate under its flat canopy with the old mill company's name, a gatehouse
// under red tiles on either side; the drive between two lawns, with a garden bed, the monument and a round bed on its axis; at its end the long two-storey
// white administration house of the mill, today the museum "Bir Zamanlar Antalya", under weathered tiles with a row of thin chimneys, its yard behind.
// Outlines from the satellite picture of 2026 and OpenStreetMap, the house's front and the gate from a drone picture (2022) and Street View (July 2020).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset } from "../grid.ts";
import { curve, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const WHITE = 0xf1eee6, TILE = 0xb47a66, BLUE = 0x24509a;
const HOUSE: P[] = ccw([[-3798.7, 1461.6], [-3783.5, 1453.4], [-3785.5, 1449.7], [-3767.9, 1440.3], [-3765.9, 1443.9], [-3750.6, 1435.7], [-3745.9, 1444.5], [-3764.4, 1454.5], [-3775, 1461.3], [-3775.5, 1460.4], [-3794, 1470.4]]);
/** Along the gate, parallel to the boulevard. */
const U: P = [0.874, -0.486];
const WEST_LODGE: P = [-3743, 1537.5], GATE: P = [-3733.3, 1532], EAST_LODGE: P = [-3724.6, 1527];
const ZONE: P[] = ccw([[-3803, 1463], [-3794, 1456], [-3788, 1451.5], [-3780, 1447], [-3768, 1440.6], [-3751, 1434], [-3744, 1442], [-3736, 1464], [-3753, 1474], [-3726, 1519], [-3716, 1523], [-3721, 1532], [-3747, 1546], [-3752, 1537], [-3779, 1489], [-3788, 1488], [-3796, 1475]]);

/** The mill's house: two rows of windows, pale piers between them, a hipped roof with its chimneys. */
function house(s: Stage) {
  const z = s.heightAt(-3772, 1452), u: P = [0.874, -0.486];
  s.prism(HOUSE, z - 1, z + 7, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.42, wc: WHITE, rc: TILE });
  s.prism(offset(HOUSE, 0.55), z + 6.72, z + 7, s.plain(0xd9d2c4, TILE, { airy: true }));
  s.prism(offset(HOUSE, 0.08), z - 1, z + 0.6, s.plain(0xbdb6a8));
  s.prism(offset(HOUSE, 0.1), z + 3.3, z + 3.45, s.plain(0xd8d2c4, 0xd8d2c4, { airy: true }));
  windows(s, HOUSE, z, { sill: 1, h: 1.6, w: 1.1, step: 3 });
  windows(s, HOUSE, z, { sill: 4.1, h: 1.6, w: 1.1, step: 3 });
  // white chimneys along the ridge, small dormer vents
  for (const [x, y] of [[-3793, 1464.6], [-3788.5, 1462.4], [-3781, 1458], [-3773.5, 1453.4], [-3767, 1449.6], [-3761, 1446.8], [-3754, 1442.6]] as P[]) {
    s.rod([x, y], z + 7.6, [x, y], z + 10.4, 0.22, 0xe4e0d6);
    s.box(x, y, u, 0.8, 0.8, z + 10.4, z + 10.6, s.plain(0x8d8a84));
    s.box(x + 2, y - 2.6, u, 0.9, 0.7, z + 7.3, z + 8.4, s.plain(0x7a5a4c, 0x9a6a58));
  }
}

/** The gate and its two lodges. */
function gate(s: Stage) {
  const z = s.heightAt(...GATE);
  for (const [q, l] of [[WEST_LODGE, 10], [EAST_LODGE, 9]] as const) {
    s.box(...q, U, l, 7.2, z - 0.6, z + 3.6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.38, wc: WHITE, rc: 0xb56a52 });
    s.box(...q, U, l + 0.1, 7.3, z - 0.6, z + 0.7, s.plain(0x3f66a8, 0x3f66a8));
    for (let k = -1; k <= 1; k++) s.box(q[0] + U[0] * k * 2.7 - 1.77, q[1] + U[1] * k * 2.7 - 3.2, U, 1.4, 0.12, z + 1.2, z + 2.5, s.plain(0x34434f, 0x34434f, { airy: true, neon: k ? undefined : 0xd9a35c }));
  }
  for (const e of [-4.6, -1.6, 1.6, 4.6]) for (const f of [-2, 2]) {
    const x = GATE[0] + U[0] * e - U[1] * f, y = GATE[1] + U[1] * e + U[0] * f;
    s.box(x, y, U, 0.55, 0.55, z, z + 4.6, s.plain(0xf4f2ec));
    s.box(x, y, U, 0.65, 0.65, z, z + 0.8, s.plain(BLUE));
  }
  s.box(...GATE, U, 11.6, 6, z + 4.6, z + 5.2, s.plain(0xf4f2ec, 0xe9e4da));
  s.board(GATE[0] - 0.4, GATE[1] - 3.4, z + 5, "DOKUMA SANAYII", 1, 0xffffff, BLUE);
}

export const oldAntalya: Resort = {
  name: "Bir Zamanlar Antalya Müzesi ve DokumaPark girişi",
  zone: ZONE,
  decks: [{ p: ZONE, out: 5 }],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    // the two long lawns beside the drive, the beds on its axis, the round kerb of the monument
    g.paint(ccw([[-3750.5, 1532], [-3776, 1486], [-3770.5, 1483], [-3756, 1509], [-3767, 1518], [-3748, 1534]]), C.LAWN);
    g.paint(ccw([[-3733, 1521], [-3759.5, 1475], [-3753.5, 1473], [-3727.5, 1518]]), C.LAWN);
    g.paint(ccw([[-3764, 1525.5], [-3756, 1521], [-3760.5, 1513.5], [-3768.5, 1518]]), C.LAWN);
    // the planted strip between the two ways of the drive, running from the monument to the house's yard
    g.paint(curve([[-3767.5, 1505], [-3770.5, 1494], [-3775.5, 1482], [-3769, 1478], [-3763, 1490], [-3763.5, 1504]]), C.LAWN);
    for (const [x, y, r] of [[-3766.3, 1510.3, 3.6], [-3773.2, 1499.5, 2.8]]) {
      const ring = curve([[x - r, y], [x, y - r], [x + r, y], [x, y + r]]);
      g.ring(offset(ring, 0.6), 0.6, C.PAVERS);
      g.paint(ring, C.BEDS);
    }
  },
  shapes(s) {
    house(s);
    gate(s);
    const z = s.heightAt(-3766, 1511);
    // the monument: a white stepped plinth and the figure, the flag pole behind it
    for (const [w, h0, h1] of [[2.6, 0, 0.5], [1.7, 0.5, 1.1], [1, 1.1, 2.6]] as const) s.box(-3766.3, 1510.3, U, w, w, z + h0, z + h1, s.plain(0xf1ede2));
    s.turn(-3766.3, 1510.3, [[z + 2.6, 0.32], [z + 3.6, 0.38], [z + 4.2, 0.2], [z + 4.5, 0.25], [z + 4.8, 0.1]], 0xd9d5cc);
    s.flags([[-3763.8, 1514], [-3763, 1515.4]], 1);
    for (const [i, q] of ([[-3760.3, 1519.8], [-3773.2, 1499.5], [-3765.5, 1503], [-3768.5, 1493], [-3770, 1484], [-3766, 1488]] as P[]).entries()) s.tree(q, i % 2 ? 1.8 : 2.6, i % 2 ? "cypress" : "pine", 5800 + i);
    for (let i = 0; i < 10; i++) { const t = i / 9; s.bush(-3753 - 20 * t, 1528 - 37 * t, 0.55, 5810 + i); }
    // cars beside the house, the white van in the yard behind it, a few people on the drive
    for (const [i, q] of ([[-3793, 1475.5], [-3788.5, 1478], [-3750, 1456], [-3747.5, 1460.5]] as P[]).entries()) s.car(...q, [0.486, 0.874], 5820 + i);
    s.box(-3794, 1455.7, U, 4.8, 2, z + 0.3, z + 2.4, s.plain(0xf4f4f2));
    s.box(-3794 + U[0] * 2.8, 1455.7 + U[1] * 2.8, U, 1.2, 1.9, z + 0.3, z + 1.7, s.plain(0x56636c, 0xe9ebea));
    for (let i = 0; i < 6; i++) s.person(-3738 - i * 6.1 - (i % 2) * 3, 1519 - i * 9.4, 5830 + i);
    for (const q of [[-3748, 1532], [-3733, 1519], [-3761, 1490], [-3781, 1481], [-3758, 1455], [-3776, 1440.9]] as P[]) s.lamp(q, 3.8);
    for (const [i, q] of ([[-3790, 1483.5], [-3742, 1452], [-3741, 1462], [-3797, 1470]] as P[]).entries()) s.tree(q, 2.6, "pine", 5840 + i);
  },
  // the pines at the house's ends stay, the ones in front of its yard side or on the drive do not
  tree: (x, y, r) => (inside(HOUSE, x, y) || inside(HOUSE, x, y + 6) || inside(HOUSE, x, y - r) || y > 1474 ? null : "pine"),
};
