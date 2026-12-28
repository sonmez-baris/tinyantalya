// 266. Sokak in Muratpaşa, between 267. and 268. Sokak: five blocks of flats on its eastern side that neither OpenStreetMap nor Overture has,
// and how those round them really look. Outlines in local metres from the roofs, storeys and colours as the street shows them (Street View, 2024).
import type { P } from "./geo.ts";
import { type Known, Roof, Wall } from "./shapes.ts";

/** Flats with balconies, most of them glazed: walls, the bands and parapets, the roof. */
const flats = (floors: number, wc: number, accent: number, rc: number): Known => ({ floors, wall: Wall.CITY, wc, accent, rc, roof: Roof.FLAT });
const FIRST = 999000, HOUSES: [P[], Known][] = [
  [[[-2657, 811.4], [-2651.8, 802.4], [-2639.4, 809.1], [-2644.1, 817]], flats(5, 0xf1efea, 0x9a4a44, 0xb98a7c)],         // Cihan Apartmanı, white with bands of dark red
  [[[-2651.3, 802.2], [-2646.5, 794.9], [-2634.5, 799.8], [-2639.4, 808.9]], flats(5, 0xf6f4ef, 0xb09a88, 0xa9aaa8)],     // no. 12, round balconies of dark glass
  [[[-2643.7, 790.4], [-2638, 780.8], [-2625.5, 788.1], [-2631.1, 797.4]], flats(7, 0xf4ecdc, 0xbd8f74, 0xe6dcc8)],       // no. 10
  [[[-2635, 777.5], [-2622.3, 758.6], [-2613.6, 766], [-2626.5, 782.5]], flats(6, 0xf3ead2, 0x9c6468, 0xd8c8b0)],         // no. 8, the long one
  [[[-2619.5, 754.3], [-2613.5, 745.6], [-2601, 752.8], [-2607, 761.7]], flats(6, 0xecdca4, 0xb0664f, 0xddd3c2)],         // no. 6, yellow boards between brown pillars
];
export const houses266 = HOUSES.map(([p], i) => ({ p, t: { building: "yes" } as Record<string, string>, id: FIRST + i }));
export const KNOWN_266: Record<number, Known> = {
  ...Object.fromEntries(HOUSES.map(([, k], i) => [FIRST + i, k])),
  907643: flats(4, 0xf3e9da, 0xd99a78, 0xe2d6c2), 664098974: flats(4, 0xf3efe6, 0xe0a45c, 0xd9cdb8), 907638: flats(5, 0xeef0f1, 0x5a5f6b, 0xe4dfd4), 907636: flats(6, 0xe9e0cb, 0x7f858c, 0xd2c6b4),
  907641: flats(6, 0xe9e2d3, 0x9a9896, 0xd3bfa4), 907635: flats(6, 0xf2e8d6, 0xcbb193, 0xe6decf), 664098975: flats(6, 0xb9584e, 0xe6d3a8, 0xe8e0d0),   // the western side: taken for halls until now
};
/** A garden wall with a gate, which Overture has as a house. */
export const REPLACED_266 = [907656];
/** Where the street meets 268. Sokak: OpenStreetMap has it five metres too far east, up against the houses. */
export const MOVED_266: [number, P][] = [[1066375985, [-2604, 719.5]]];
