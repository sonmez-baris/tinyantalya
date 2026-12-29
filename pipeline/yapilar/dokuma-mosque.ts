// Dokuma Fabrikası Camii, the mill's small mosque in DokumaPark: a square white body of two storeys with a green cornice, a tiled pent roof between the
// storeys, a round wooden hood over the carved door and barred windows, one dark dome and a white minaret at its northern corner; beside it a house with
// blue timbering under a red hipped roof. Plan from OpenStreetMap and the satellite picture of 2026, the fronts from Kepez municipality's and news
// photographs of the restored mosque (2019).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const MOSQUE: P[] = ccw([[-4001.5, 1451.3], [-3990.1, 1439.4], [-3983.1, 1446.1], [-3994.5, 1458]]);
const HOUSE: P[] = ccw([[-4012.6, 1447.2], [-4017, 1442.2], [-4007.9, 1435.8], [-4002.6, 1440.8]]);
const ZONE: P[] = ccw([[-4020, 1442], [-4010, 1431], [-3993, 1433], [-3978, 1445], [-3991, 1464], [-4006, 1457]]);
const WHITE = 0xf2f0e8, WOOD = 0x6e4630, TILE = 0x9a5440, GREEN = 0x3f6a52;
/** Along the south-western front, south-eastwards, and out of it. */
const U: P = [0.692, -0.722], F: P = [-0.722, -0.692], DOOR: P = [-3995.8, 1445.35];

function mosque(s: Stage) {
  const z = s.heightAt(-3993, 1448), { box, plain, turn } = s, mid: P = [-3992.3, 1448.7];
  s.prism(MOSQUE, z - 1, z + 7.4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: WHITE, rc: 0x9a948c });
  s.prism(offset(MOSQUE, 0.1), z + 3.5, z + 3.62, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: WOOD, rc: TILE, airy: true });
  s.prism(offset(MOSQUE, 0.2), z + 7, z + 7.45, plain(GREEN, 0x9a948c, { airy: true }));
  windows(s, MOSQUE, z, { sill: 0.9, h: 1.7, w: 1.5, step: 4.2, frame: WOOD }, (x, y) => Math.hypot(x - DOOR[0], y - DOOR[1]) < 2.4);
  windows(s, MOSQUE, z, { sill: 4.9, h: 1.4, w: 1, step: 4.2, frame: WOOD });
  // the carved door under its rounded wooden hood
  box(DOOR[0] + F[0] * 0.2, DOOR[1] + F[1] * 0.2, U, 2.4, 0.2, z, z + 3.4, plain(WOOD, WOOD, { airy: true }));
  box(DOOR[0] + F[0] * 0.35, DOOR[1] + F[1] * 0.35, U, 1.7, 0.1, z, z + 2.8, plain(0x3d2a1e, 0x3d2a1e, { airy: true, neon: 0xb8864a }));
  for (const [k, w] of [[0, 3.6], [1, 3], [2, 2]]) box(DOOR[0] + F[0] * 0.8, DOOR[1] + F[1] * 0.8, U, w, 1.4, z + 3.5 + k * 0.35, z + 3.85 + k * 0.35, plain(WOOD, 0x8a5a3c));
  // the dome on its eight-sided drum, its finial
  turn(...mid, [[z + 7.4, 5.3], [z + 8.4, 5.2]], 0xe4e0d6);
  turn(...mid, [[z + 8.4, 5.1], [z + 9.8, 4.6], [z + 11, 3.5], [z + 11.8, 2], [z + 12.2, 0.2]], 0x6a626c);
  turn(...mid, [[z + 12.1, 0.18], [z + 13.4, 0.1]], 0xd9b44a);
  // the minaret: square foot, shaft, balcony on corbels, slender top and grey-blue cone
  const m: P = [-3990.6, 1456.3];
  box(...m, U, 2.3, 2.3, z - 0.5, z + 6, plain(WHITE, 0xd9d4c8));
  turn(...m, [[z + 6, 1.15], [z + 7, 0.85], [z + 15, 0.8], [z + 15.5, 1.05], [z + 16, 1.45], [z + 16.2, 1.45]], WHITE);
  turn(...m, [[z + 16.2, 1.4], [z + 17.1, 1.38]], 0xcfccc2);
  box(...m, U, 2.5, 2.5, z + 16, z + 16.2, plain(WHITE, WHITE, { airy: true, neon: 0x9fd890 }));
  turn(...m, [[z + 16.2, 0.66], [z + 20.5, 0.62], [z + 20.7, 0.8]], WHITE);
  turn(...m, [[z + 20.7, 0.78], [z + 23.6, 0.08]], 0x5d6f8a);
  turn(...m, [[z + 23.5, 0.08], [z + 24.4, 0.06]], 0xd9b44a);
}

export const dokumaMosque: Resort = {
  name: "Dokuma Fabrikası Camii",
  zone: ZONE,
  decks: [{ p: ZONE, out: 4 }],
  ground(g) {
    g.paint(ZONE, C.LAWN);
    g.paint(offset(MOSQUE, 2.2), C.PAVE);
    g.way([[-3998, 1443.5], [-4003, 1434], [-3992, 1431]], 2.4, C.PAVERS);
  },
  shapes(s) {
    mosque(s);
    const z = s.heightAt(-4010, 1442);
    s.prism(HOUSE, z - 1, z + 5.6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: 0xb0563f });
    for (const h of [0.2, 2.8, 5]) s.prism(offset(HOUSE, 0.08), z + h, z + h + 0.25, s.plain(0x3a5f9a, 0xb0563f, { airy: true }));
    windows(s, HOUSE, z, { sill: 0.9, h: 1.5, w: 1.2, step: 2.8, frame: 0x3a5f9a });
    windows(s, HOUSE, z, { sill: 3.4, h: 1.2, w: 1.1, step: 2.8, frame: 0x3a5f9a });
    for (const q of [[-3999, 1439.5], [-4006, 1455], [-3983, 1452]] as P[]) s.lamp(q, 3.4);
    for (const [i, [x, y, r]] of ([[-4008, 1452.5, 2.4], [-3981.5, 1447, 1.8], [-3987, 1462, 2], [-4017.5, 1437, 2]] as const).entries()) s.tree([x, y], r, i % 2 ? "cypress" : "leaf", 6200 + i);
  },
  tree: (x, y) => (inside(offset(MOSQUE, 3), x, y) || inside(HOUSE, x, y) || inside(MOSQUE, x + 3, y + 7) || inside(HOUSE, x, y + 6) ? null : "pine"),
};
