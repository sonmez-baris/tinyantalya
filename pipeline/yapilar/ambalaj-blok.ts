// The block of flats on 591. Sokak with the packaging traders under it: four floors of flats over shops, cream walls, salmon balcony fronts
// with black railings, the long sides stepping in and out; a flat beige roof with stair heads and water heaters. The traders' goods stand on
// the pavement, their boards over the shop fronts. Street View February and September 2024, satellite 2026. The long front on 591. Sokak
// faces north, out of sight; the eastern end on 583. Sokak, with Turgut Ambalaj's board, and the back are seen.
import { CP, type P, PPM } from "../geo.ts";
import { hash } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C } from "../shapes.ts";

const Z = 54, CREAM = 0xede5d4, SALMON = 0xd5946a, RAIL = 0x3a3c3e, PANE = 0x3a4650, ROOF = 0xd6cab0, TOP = Z + 16.2;
const ZONE: P[] = [[-951, 1368.6], [-902.6, 1354.4], [-894.6, 1374.4], [-945.4, 1393.6]];
/** A point `a` metres east along the block from its south-western corner and `b` metres north across it. */
const at = (a: number, b: number): P => [-950 + 0.96 * a + 0.281 * b, 1369.5 - 0.281 * a + 0.96 * b];
const U: P = [0.96, -0.281], N: P = [0.281, 0.96], LONG = 49.5, DEEP = 19.5;
const block = (a: number, b: number, l: number, w: number): P[] => [at(a, b), at(a + l, b), at(a + l, b + w), at(a, b + w)];

/** A balcony on every floor from `t` to `t + l` along a face; `q` gives the point `d` along it and `out` in front of it. */
function balconies(s: Stage, q: (d: number, out: number) => P, u: P, t: number, l: number) {
  for (let f = 0; f < 4; f++) {
    const z = Z + 4.2 + f * 3;
    s.box(...q(t + l / 2, 0.02), u, l - 1.4, 0.12, z + 0.1, z + 2.4, plain(PANE, PANE));
    // the lamp of a flat whose balcony is in use, seen over the rail after dark
    if (hash(Math.round(t), f, 861) < 0.55) s.box(...q(t + l * (0.25 + 0.5 * hash(Math.round(t), f, 875)), 1.52), u, 1.6, 0.08, z + 0.75, z + 1.05, plain(0x6a5a48, 0x6a5a48, { neon: 0xffd48a }));
    s.box(...q(t + l / 2, 0.75), u, l, 1.5, z - 0.3, z + 0.65, plain(SALMON, 0xe8d8c4, { bright: true }));
    s.box(...q(t + l / 2, 1.45), u, l, 0.1, z + 1.05, z + 1.18, plain(RAIL, RAIL));
    for (let d = 0.2; d < l; d += 0.9) s.box(...q(t + d, 1.45), u, 0.1, 0.1, z + 0.65, z + 1.05, plain(RAIL, RAIL));
  }
}

/** A column of windows, each under its little salmon hood. */
function windows(s: Stage, q: (d: number, out: number) => P, u: P, t: number, w: number) {
  for (let f = 0; f < 4; f++) {
    const z = Z + 4.2 + f * 3;
    s.box(...q(t, 0.06), u, w, 0.14, z + 0.7, z + 2.2, plain(hash(Math.round(t * 2), f, 862) < 0.4 ? 0xd9d6cc : PANE, PANE, hash(Math.round(t * 3), f, 863) < 0.5 ? { neon: 0xffd48a } : {}));
    s.box(...q(t, 0.35), u, w + 0.5, 0.7, z + 2.2, z + 2.55, plain(SALMON, SALMON, { bright: true }));
  }
}

function shapes(s: Stage) {
  const { prism, box, turn, rod, person, solar } = s;
  const south = (d: number, out: number): P => at(d, -out), east = (d: number, out: number): P => at(LONG + out, d);
  // the shops' floor, the four floors of flats, the roof's edge
  prism(block(0, 0, LONG, DEEP), Z - 1, Z + 3.9, plain(0xcfc6b4, ROOF, { bright: true }));
  prism(block(0, 0, LONG, DEEP), Z + 3.9, TOP, plain(CREAM, ROOF, { bright: true }));
  prism(block(-0.2, -0.2, LONG + 0.4, DEEP + 0.4), Z + 3.6, Z + 3.95, plain(SALMON, SALMON, { bright: true }));
  for (const p of [block(0, 0, LONG, 0.4), block(0, DEEP - 0.4, LONG, 0.4), block(0, 0.4, 0.4, DEEP - 0.8), block(LONG - 0.4, 0.4, 0.4, DEEP - 0.8)]) prism(p, TOP, TOP + 0.9, plain(SALMON, 0xe6d8c0, { bright: true }));
  // the back: balcony bays stepping out, windows between them
  for (const [t, l] of [[0, 6.5], [13, 6.5], [29, 6.5], [43, 6.5]]) balconies(s, south, U, t, l);
  for (const t of [8.4, 11, 21.6, 24.4, 27, 37.6, 40.6]) windows(s, south, U, t, 1.3);
  for (const t of [10, 24.5, 39]) box(...south(t, 0.1), U, 0.18, 0.2, Z + 4, TOP, plain(0xb9b2a4, 0xb9b2a4));
  // the eastern end: balconies at both corners, two columns of windows between them
  balconies(s, east, N, 0, 6); balconies(s, east, N, DEEP - 6, 6);
  for (const t of [8.2, 11.4]) windows(s, east, N, t, 1.4);
  // air conditioners
  for (let k = 0; k < 9; k++) { const z = Z + 5 + Math.floor(hash(k, 864) * 4) * 3; box(...south(7.4 + hash(k, 865) * 34, 0.3), U, 0.9, 0.5, z, z + 0.6, plain(0xe4e6e6, 0xf2f2f0)); }
  for (const [t, f] of [[7, 1], [9.8, 1], [12.6, 3]]) box(...east(t - 0.2, 0.3), N, 0.8, 0.5, Z + 4.3 + f * 3, Z + 4.9 + f * 3, plain(0xe4e6e6, 0xf2f2f0));
  // the shop fronts, shutters down at the back, the trader's board on the eastern end
  for (let d = 2; d < LONG - 2; d += 4.2) box(...south(d, 0.06), U, 3.2, 0.12, Z, Z + 3, plain(hash(Math.round(d), 866) < 0.5 ? 0x8d9092 : 0x46545e, 0x70767a));
  box(...east(3, 0.08), N, 3.4, 0.14, Z, Z + 3, plain(0x6c6052, 0x6c6052, { neon: 0xd8b878 }));
  box(...east(13.4, 0.08), N, 10, 0.14, Z, Z + 2.6, plain(0x46545e, 0x46545e, { neon: 0xe8d8b0 }));
  box(...east(13.4, 0.45), N, 11.6, 0.4, Z + 2.7, Z + 5.3, plain(0xf6f4ee, 0xf6f4ee, { bright: true, sign: { text: "TURGUT AMBALAJ", colours: [0x22242a], cell: 1 / PPM, rise: 1 / PPM / CP, left: 0.4, up: 0.6 } }));
  box(...east(13.4, 0.7), N, 11.6, 0.12, Z + 2.7, Z + 3.2, plain(0x24262c, 0x24262c));
  // the goods on the pavement: rolls of film and paper, cartons, tubs
  for (let k = 0; k < 26; k++) {
    const a = k < 10 ? LONG + 0.8 + hash(k, 867) * 1.4 : 3 + hash(k, 867) * (LONG - 6), b = k < 10 ? 10 + hash(k, 868) * 9 : DEEP + 0.5 + hash(k, 868) * 1.6, p = at(a, b), r = hash(k, 869);
    if (r < 0.35) turn(...p, [[Z, 0.42], [Z + 1.5, 0.42], [Z + 1.55, 0.12]], r < 0.18 ? 0xc9a574 : 0xe9e6de);
    else if (r < 0.75) box(...p, U, 0.9, 0.7, Z, Z + 0.5 + r, plain(0xb98a54, 0xcfa56e));
    else turn(...p, [[Z, 0.35], [Z + 0.7, 0.5]], [0x2f6fae, 0xc0392b, 0x3f8a4f][k % 3]);
  }
  // the roof: two stair heads, water heaters with their panels, dishes
  for (const a of [12, 31]) { prism(block(a, 7.5, 5, 5), TOP, TOP + 2.6, plain(CREAM, 0xbcb29c, { bright: true })); prism(block(a - 0.3, 7.2, 5.6, 5.6), TOP + 2.6, TOP + 2.85, plain(ROOF, 0xc9bea4)); }
  for (const [a, b] of [[3, 3], [3, 12], [19, 3], [21, 13], [25, 4], [38, 12], [41, 3]]) {
    solar(block(a, b, 4, 3.4), TOP, U, 0.3);
    const [x, y] = at(a + 5, b + 1.6); box(x, y, U, 1.9, 0.9, TOP + 0.6, TOP + 1.5, plain(0xf2f2ee, 0xfafaf6)); rod(at(a + 4.3, b + 1.6), TOP, at(a + 4.3, b + 1.6), TOP + 0.6, 0.12, 0x6a6e70); rod(at(a + 5.7, b + 1.6), TOP, at(a + 5.7, b + 1.6), TOP + 0.6, 0.12, 0x6a6e70);
  }
  for (const [a, b] of [[9, 15], [28, 16], [45, 8], [8, 8]]) box(...at(a, b), N, 2.6, 1.8, TOP, TOP + 0.35, plain(0xb6ab94, 0xc4b99f));
  // the pipes running across the roof to the heaters, low vents and the dividing kerbs between the stairs' halves
  for (let k = 0; k < 9; k++) { const a = 4 + k * 5 + hash(k, 870) * 2, b = 2 + hash(k, 871) * 9; rod(at(a, b), TOP + 0.25, at(a + 0.8, b + 6), TOP + 0.25, 0.08, 0x8a857a); }
  for (const a of [17.5, 35.5]) box(...at(a, DEEP / 2), N, DEEP - 0.8, 0.3, TOP, TOP + 0.55, plain(SALMON, 0xe6d8c0));
  for (let k = 0; k < 22; k++) { const [x, y] = at(2 + hash(k, 872) * 45, 1.5 + hash(k, 873) * 16); box(x, y, U, 0.6, 0.6, TOP, TOP + 0.5, plain(0x9a958a, hash(k, 874) < 0.5 ? 0xf0efe9 : 0xa9a498)); }
  for (const [a, b] of [[47, 16], [17, 17]]) { const p = at(a, b); rod(p, TOP, p, TOP + 1.1, 0.07, 0x6a6e70); turn(...p, [[TOP + 1.1, 0.1], [TOP + 1.3, 0.6], [TOP + 1.4, 0.62]], 0xd9dcdb); }
  // people at the shop
  for (let k = 0; k < 7; k++) { const p = k < 3 ? at(LONG + 2.2, 9 + k * 3) : at(6 + k * 6, DEEP + 2.6); if (s.clear(...p, 0.4)) person(...p, k * 9 + 2); }
}

export const ambalajBlok: Resort = {
  name: "Ambalajcılar bloğu, 591. Sokak", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 1 }],
  ground(g) { g.paint(ZONE, C.PAVE); },
  shapes,
  tree: () => null,
};
