// The café house on the corner of DokumaPark where Namık Kemal Boulevard meets 3021 Sokak: a low cream house of joined hipped roofs in red tile, a glazed
// front to the south, a red parasol and a small white gazebo in the garden below. Roofs and place from the satellite picture of 2026 and OpenStreetMap;
// no street or news picture of it could be found, so the fronts are a plain guess.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const MAIN: P[] = ccw([[-3568.6, 1436.2], [-3555.8, 1436.2], [-3555.6, 1425.4], [-3568.6, 1425.2]]);
const WEST: P[] = ccw([[-3575.4, 1434], [-3567, 1434], [-3567, 1425], [-3575.2, 1424.9]]);
const PORCH: P[] = ccw([[-3574.8, 1426], [-3568, 1426], [-3568.2, 1420.6], [-3574.8, 1420.6]]);
const ZONE: P[] = ccw([[-3580, 1443], [-3556, 1444], [-3546.5, 1440], [-3551, 1428], [-3559, 1416], [-3576, 1402], [-3582, 1404], [-3582, 1425]]);
const CREAM = 0xefe4cc, TILE = 0xb45c44;

export const cornerCafe: Resort = {
  name: "DokumaPark köşe kafesi",
  zone: ZONE,
  decks: [{ p: ZONE, out: 4 }],
  ground(g) {
    g.paint(ZONE, C.LAWN);
    g.paint(offset(MAIN, 3), C.PAVE);
    g.paint(ccw([[-3576, 1421], [-3562, 1421], [-3562, 1416], [-3576, 1406]]), C.TERRACE);
  },
  shapes(s) {
    const z = s.heightAt(-3566, 1431);
    for (const [p, h] of [[MAIN, 5.6], [WEST, 4.4], [PORCH, 3.6]] as const) {
      s.prism(p, z - 1, z + h, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.45, wc: CREAM, rc: TILE });
      s.prism(offset(p, 0.55), z + h - 0.25, z + h, s.plain(0x6e4c38, TILE, { airy: true }));
    }
    // tall glazing along the southern fronts, smaller windows above in the middle house
    windows(s, MAIN, z, { sill: 0.3, h: 2.5, w: 2, step: 2.9, frame: 0x6e4c38 }, (x, y) => inside(WEST, x, y));
    windows(s, MAIN, z, { sill: 3.3, h: 1.2, w: 1, step: 2.9 });
    windows(s, PORCH, z, { sill: 0.3, h: 2.4, w: 1.8, step: 2.6, frame: 0x6e4c38 });
    s.box(-3560.5, 1433.5, [1, 0], 0.9, 0.9, z + 5.6, z + 8, s.plain(0xe4ddcc, 0x8d8a84));
    // the red parasol and the little white gazebo in the garden below
    s.parasol([-3575.6, 1414], 0xc8362c, 1.7);
    for (const e of [-1.2, 1.2]) for (const f of [-1.2, 1.2]) s.rod([-3576.5 + e, 1407.7 + f], z - 0.4, [-3576.5 + e, 1407.7 + f], z + 2.4, 0.09, 0xf4f2ea);
    s.box(-3576.5, 1407.7, [0.87, -0.49], 2.9, 2.9, z + 2.4, z + 2.55, { roof: Roof.HIP, slope: 0.7, wc: 0xf4f2ea, rc: 0xf8f6f0 });
    for (const q of [[-3549.5, 1439], [-3560, 1418], [-3580, 1430]] as P[]) s.lamp(q, 3.6);
    for (const [i, [x, y, r]] of ([[-3578.5, 1440, 2.2], [-3572, 1441, 2], [-3561, 1412, 2.6], [-3569, 1409, 2.2], [-3580, 1419, 2.4]] as const).entries()) s.tree([x, y], r, i % 2 ? "pine" : "leaf", 6310 + i);
  },
  tree: () => null,
};
