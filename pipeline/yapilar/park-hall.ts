// The low hall of DokumaPark west of the main drive: cream walls, a flat beige roof with its parapet, a long tiled roof raised along the north-western
// side, a little outbuilding and a walled yard behind. Outline from OpenStreetMap, the roofs from the satellite picture of 2026 (there is no street
// picture of it).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const HALL: P[] = ccw([[-3967, 1289.2], [-3959.3, 1273.4], [-3983.9, 1261.3], [-3991.7, 1277.1]]);
/** Along the north-western side, and into the house from it. */
const U: P = [0.898, 0.44], N: P = [0.44, -0.898];
const WALL = 0xe9dfc8;

export const parkHall: Resort = {
  name: "DokumaPark salonu",
  zone: ccw([[-3999, 1280], [-3988, 1257], [-3957, 1271], [-3968, 1296]]),
  decks: [{ p: offset(HALL, 6), out: 4 }],
  ground(g) {
    g.paint(this.zone, C.LAWN);
    g.paint(offset(HALL, 2), C.PAVE);
  },
  edges: [{ l: [[-3996, 1279], [-3972, 1294]], kind: "wall", h: 1.6, c: 0xf1ede2 }],
  shapes(s) {
    const z = s.heightAt(-3975, 1275);
    s.prism(HALL, z - 1, z + 5, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WALL, rc: 0xc9b9a2 });
    s.prism(offset(HALL, 0.05), z - 1, z + 0.7, s.plain(0xa8957e));
    windows(s, HALL, z, { sill: 1.3, h: 2.2, w: 1.4, step: 3.6, frame: 0x8a5a48 });
    const q: P = [-3991.7 + U[0] * 9.5 + N[0] * 2.6, 1277.1 + U[1] * 9.5 + N[1] * 2.6];
    s.box(...q, U, 19, 4.4, z + 5, z + 6.2, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: WALL, rc: 0x8e5a50 });
    // the step in the flat roof, hatches and vents, the outbuilding behind
    s.box(-3970.5, 1276.6, [0.44, -0.898], 14, 0.4, z + 5, z + 5.35, s.plain(0xe4ded0));
    for (const [x, y] of [[-3980, 1268], [-3977, 1267], [-3966, 1280], [-3964.5, 1276.5]]) s.box(x, y, U, 1.2, 0.8, z + 5, z + 5.7, s.plain(0xb9bec1, 0xd9dcdb));
    s.box(-3983, 1288.5, U, 5.4, 3.4, z - 0.4, z + 2.8, s.plain(WALL, 0xbfb09a));
    for (const [x, y] of [[-3965.5, 1262], [-3992, 1263], [-3960, 1286]]) s.lamp([x, y], 3.6);
    for (const [i, [x, y, r]] of ([[-3989, 1284.5, 2], [-3993, 1269, 2.4], [-3970, 1262, 1.6], [-3963, 1268, 2.6]] as const).entries()) s.tree([x, y], r, i % 2 ? "pine" : "leaf", 6100 + i);
  },
  tree: (x, y) => (inside(HALL, x, y) || inside(HALL, x, y + 6) ? null : "pine"),
};
