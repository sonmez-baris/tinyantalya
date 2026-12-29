// The built part of DokumaPark: the mill's great hall with the booksellers' street and the car museum behind it. The park round them (paths, pines,
// the orange grove to the west) is the generic map's; the zone keeps to the buildings and their yards, and the trees in it are planted from the satellite
// picture of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import type { Resort } from "../kundu/resort.ts";
import { C } from "../shapes.ts";
import { museum, museumGround } from "./car-museum.ts";
import { factory, factoryGround, hall } from "./dokuma-factory.ts";

/** Crowns round the hall and the museum: x, y, radius. */
const TREES: [number, number, number][] = [
  [-3953, 1462, 4.5], [-3899, 1474, 3.5], [-3878, 1500, 5], [-3873, 1489, 4], [-3947, 1527, 7], [-3940, 1516, 6], [-3955, 1533, 4], [-3906, 1544, 5],
  [-3961, 1486, 3], [-3967, 1482, 2.5], [-3852, 1457, 4], [-3840, 1452, 4.5], [-3834, 1440, 4], [-3820, 1420, 4], [-3799, 1383, 3.5], [-3790, 1360, 4], [-3778, 1340, 3.5], [-3772, 1324, 3.5],
  [-3888, 1383, 2], [-3862, 1330, 2], [-3878, 1315, 4],
];

export const dokumaPark: Resort = {
  name: "DokumaPark",
  zone: ccw([
    [-3988, 1466], [-3973, 1441], [-3941, 1450], [-3856, 1272], [-3840, 1259], [-3762, 1298], [-3759, 1303], hall(88, -2),
    [-3869, 1498], [-3877, 1538], [-3900, 1537], [-3913, 1528], [-3950, 1528], [-3963, 1509], [-3988, 1477],
  ] as P[]),
  decks: [{ p: ccw([hall(-8, -10), hall(88, -10), hall(88, 214), hall(-8, 214)]), out: 5 }],
  ground(g) {
    g.paint(this.zone, C.PLOT);
    g.paint(ccw([hall(83, -2), hall(88, -2), hall(88, 210), hall(83, 210)]), C.LAWN);
    g.paint(ccw([hall(-9, 0), hall(-4, 0), hall(-4, 196), hall(-9, 196)]), C.LAWN);
    factoryGround(g);
    museumGround(g);
  },
  shapes(s) {
    factory(s);
    museum(s);
    for (const [i, [x, y, r]] of TREES.entries()) s.tree([x, y], r, i % 3 ? "leaf" : "pine", 7100 + i);
  },
  tree: () => null,
};
