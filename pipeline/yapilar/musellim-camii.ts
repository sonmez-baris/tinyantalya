// Müsellim Camii and its yard between 7. Sokak and Toytunç Caddesi. A square Ottoman prayer hall of tan cut stone, stepped back once, an
// eight-sided drum and a lead dome; a timber porch under tiles on the courtyard side; the white minaret with one balcony and a grey cone at
// the western corner; towards Toytunç the little whitewashed library under its own tiled dome. West of the porch the flagged courtyard with
// maroon awnings and a long shed, old trees round the north and east. Street View February 2024 and November 2025, photographs of the mosque
// (among them Koç University's AKMED), satellite 2026. The porch faces north-west, so only its roof and ends are seen.
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { rect, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";

const Z = 51.1, STONE = 0xd4bc8e, PALE = 0xe4d3ab, LEAD = 0x8b939a, TILE = 0xb4503a, WOOD = 0x5a3a28, WHITE = 0xf7f1e4, DARK = 0x3c3a38;
const ZONE: P[] = [[-274.5, 343], [-246.8, 364], [-244.8, 368], [-254, 376.5], [-267, 387], [-276.5, 390.5], [-292.5, 374], [-280, 360], [-281, 352], [-276, 345]];
/** The hall's middle, its axis from the porch towards the prayer niche, and the axis across. */
const MID: P = [-259.5, 367.5], U: P = [0.72, -0.694], V: P = [0.694, 0.72];
const q = (a: number, b: number): P => [MID[0] + U[0] * a + V[0] * b, MID[1] + U[1] * a + V[1] * b];
const eight = (at: P, r: number): P[] => Array.from({ length: 8 }, (_, k): P => [at[0] + Math.cos(k * Math.PI / 4 + 0.02) * r, at[1] + Math.sin(k * Math.PI / 4 + 0.02) * r]);
/** A half sphere of radius `r` standing on `z`, as a turned profile. */
const bulb = (z: number, r: number, rise: number): [number, number][] => Array.from({ length: 7 }, (_, k): [number, number] => [z + Math.sin(k / 6 * 1.5) * rise, Math.max(0.12, Math.cos(k / 6 * 1.5) * r)]);

function hall(s: Stage) {
  const { prism, box, turn, rod } = s, stone = (wc: number, rc: number) => ({ wall: Wall.STONE, wc, rc, floor: 4 });
  prism(rect(MID, U, 13.2, 13.2), Z - 1, Z + 6.4, stone(STONE, 0xbfae8c));
  prism(rect(MID, U, 13.7, 13.7), Z + 6.4, Z + 6.75, plain(PALE, 0xcdbd99, { bright: true }));
  prism(rect(MID, U, 11.6, 11.6), Z + 6.75, Z + 8.8, stone(STONE, 0xb5a584));
  prism(rect(MID, U, 12, 12), Z + 8.8, Z + 9.1, plain(PALE, 0xc9b894, { bright: true }));
  prism(eight(MID, 5.9), Z + 9.1, Z + 10.3, stone(0xdcc69a, 0xb4a47f));
  prism(eight(MID, 6.15), Z + 10.3, Z + 10.55, plain(PALE, LEAD, { bright: true }));
  turn(...MID, bulb(Z + 10.55, 5.4, 3.9), LEAD, Tex.LEAD);
  turn(...MID, [[Z + 14.4, 0.14], [Z + 14.9, 0.34], [Z + 15.3, 0.1], [Z + 15.9, 0.16], [Z + 16.1, 0.04]], 0xd9b45a);
  // the windows: pointed arches, a latticed light high in the middle of each face, the doors and grilles below
  const arch = (at: P, u: P, w: number, z: number, h: number, lit: boolean) => {
    const glow = lit ? { neon: 0xffc878 } : {};
    box(...at, u, w + 0.45, 0.1, Z + z - 0.15, Z + z + h, plain(PALE, PALE, { bright: true }));
    box(...at, u, w, 0.18, Z + z, Z + z + h - 0.15, plain(DARK, DARK, glow));
    box(...at, u, w * 0.55, 0.18, Z + z + h - 0.15, Z + z + h + 0.3, plain(DARK, DARK, glow));
  };
  // the south-eastern wall (that of the niche) and the south-western one
  for (const [face, along] of [[(t: number, out: number) => q(6.6 + out, t), V], [(t: number, out: number) => q(t, -6.6 - out), U]] as [(t: number, out: number) => P, P][]) {
    for (const t of [-3.6, 3.6]) arch(face(t, 0.04), along, 1.3, 1.2, 1.7, hash(t * 7 | 0, along[0] * 9 | 0, 851) < 0.6);
    arch(face(0, -0.74), along, 0.9, 7.1, 1.1, true);
    arch(face(0, 0.04), along, 0.8, 4.2, 1, false);
  }
  // the timber porch across the north-western front: posts, a glazed wooden screen, wide tiled eaves
  const porch = q(-9, 0);
  prism(rect(porch, U, 4.4, 12.6), Z - 0.5, Z + 0.3, plain(0xc9bda4, 0xcabd9e));
  prism(rect(q(-8.4, 0), U, 3.4, 11.8), Z + 0.3, Z + 3.4, { wall: Wall.GLASS, wc: 0x7a5238, rc: WOOD });
  for (let t = -6; t <= 6; t += 2) rod(q(-11, t), Z, q(-11, t), Z + 3.5, 0.14, WOOD);
  for (let t = -5.9; t <= 5.9; t += 1.18) box(...q(-10.13, t), V, 0.16, 0.12, Z + 0.3, Z + 3.4, plain(WOOD, WOOD));
  prism(rect(porch, U, 6, 14.4), Z + 3.5, Z + 3.75, plain(WOOD, WOOD));
  prism(rect(porch, U, 5.8, 14.2), Z + 3.75, Z + 4, { roof: Roof.HIP, slope: 0.42, wc: TILE, rc: TILE });
}

function minaret(s: Stage) {
  const { prism, turn, box } = s, at: P = q(-7, -7.6);
  prism(rect(at, U, 2.8, 2.8), Z - 1, Z + 6.6, { wall: Wall.STONE, wc: STONE, rc: PALE, floor: 4 });
  turn(...at, [[Z + 6.6, 1.55], [Z + 8.2, 1.05], [Z + 8.5, 1.15], [Z + 8.8, 0.98], [Z + 16.6, 0.9]], WHITE);
  // the stepped corbel, the balcony and its parapet
  turn(...at, [[Z + 16.6, 0.92], [Z + 16.9, 1.2], [Z + 17.1, 1.12], [Z + 17.4, 1.5], [Z + 17.6, 1.42], [Z + 17.9, 1.75]], 0xd8d3c6);
  turn(...at, [[Z + 17.9, 1.75], [Z + 18.9, 1.75]], WHITE);
  turn(...at, [[Z + 18.9, 1.82], [Z + 19.1, 1.82]], 0xc9c4b8);
  turn(...at, [[Z + 19.1, 0.78], [Z + 21.8, 0.74], [Z + 22, 0.98]], WHITE);
  turn(...at, [[Z + 22, 0.98], [Z + 26.2, 0.1]], 0x7d858c, Tex.LEAD);
  turn(...at, [[Z + 26.2, 0.05], [Z + 26.6, 0.2], [Z + 27.2, 0.04]], 0xd9b45a);
  for (let k = 0; k < 8; k++) { const a = k * 0.785; box(at[0] + Math.cos(a) * 1.8, at[1] + Math.sin(a) * 1.8, [-Math.sin(a), Math.cos(a)], 0.3, 0.12, Z + 17.9, Z + 18.2, plain(WHITE, WHITE, { neon: 0x8affa0 })); }
}

function library(s: Stage) {
  const { prism, turn, box } = s, at: P = [-262.8, 354.4];
  prism(rect(at, U, 5.4, 5.4), Z - 1, Z + 4.2, plain(WHITE, 0xd8d0bc, { bright: true }));
  prism(rect(at, U, 6, 6), Z + 4.2, Z + 4.5, plain(TILE, TILE));
  prism(eight(at, 2.75), Z + 4.5, Z + 5.2, plain(WHITE, TILE, { bright: true }));
  prism(eight(at, 3.05), Z + 5.2, Z + 5.4, plain(TILE, 0x9c4432));
  turn(...at, bulb(Z + 5.4, 2.7, 2), 0xb8543e, Tex.TILES);
  turn(...at, [[Z + 7.3, 0.2], [Z + 7.9, 0.06]], 0xd9b45a);
  for (const t of [-1.2, 1.2]) box(at[0] + U[0] * t - V[0] * 2.74, at[1] + U[1] * t - V[1] * 2.74, U, 0.9, 0.12, Z + 1.3, Z + 2.8, plain(DARK, DARK, { neon: 0xffc878 }));
}

function yard(s: Stage) {
  const { prism, box, rod, person, lamp, bush, palm } = s;
  // the long shed on the courtyard's south-western side
  const a: P = [-285.5, 369], b: P = [-271.5, 351.5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (let t = 0.3; t < l; t += 3.6) for (const side of [-1, 1]) { const p: P = [a[0] + d[0] * t - d[1] * side * 1.1, a[1] + d[1] * t + d[0] * side * 1.1]; rod(p, Z, p, Z + 3, 0.1, WOOD); }
  prism(rect([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d, l, 3), Z + 3, Z + 3.25, plain(0xcdbd9c, 0xd9caa8));
  box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d, l, 0.35, Z + 3.25, Z + 3.45, plain(0x9c7a52, 0x9c7a52));
  // two long maroon awnings out from the porch, their valances hanging
  for (const at of [[-276.8, 372.6], [-272.4, 379]] as P[]) {
    const on = (i: number, j: number): P => [at[0] + V[0] * i + U[0] * j, at[1] + V[1] * i + U[1] * j];
    for (const i of [-3.3, 0, 3.3]) for (const j of [-1.3, 1.3]) rod(on(i, j), Z, on(i, j), Z + 2.6, 0.08, 0xd9dcdb);
    prism(rect(at, V, 7.2, 3.2), Z + 2.6, Z + 2.75, plain(0x8c2a30, 0x9c3238, { bright: true }));
    box(...on(0, -1.65), V, 7.2, 0.12, Z + 2.25, Z + 2.65, plain(0x762026, 0x762026));
    for (const i of [-2, 2]) box(...on(i, 0), U, 2.8, 0.14, Z + 2.75, Z + 2.85, plain(0xb4565a, 0xb4565a));
  }
  // benches, the taxi stand's hut at the corner, the iron railing towards 17. Sokak
  for (const [x, y] of [[-281, 372], [-270, 357], [-274, 361]] as P[]) { box(x, y, U, 1.8, 0.55, Z + 0.3, Z + 0.55, plain(WOOD, 0x8a6a48)); box(x - V[0] * 0.3, y - V[1] * 0.3, U, 1.8, 0.14, Z + 0.55, Z + 1.05, plain(WOOD, 0x8a6a48)); }
  const hut: P = [-277.5, 383.5];
  prism(rect(hut, U, 2.6, 2.2), Z, Z + 2.5, plain(0xf2f0ea, 0xe9e6de, { bright: true }));
  prism(rect(hut, U, 3.2, 2.8), Z + 2.5, Z + 2.75, plain(0xe8b91e, 0xe8b91e));
  box(hut[0] - V[0] * 1.14, hut[1] - V[1] * 1.14, U, 1.8, 0.1, Z + 0.9, Z + 1.9, plain(0x3b4a56, 0x3b4a56, { neon: 0xffe0a8 }));
  walk([ZONE[5], ZONE[6], ZONE[7]], 1.1, 0.5, (x, y) => rod([x, y], Z, [x, y], Z + 1.3, 0.07, 0x2c3032));
  // bollards at the kerb of Toytunç, a lamp, people in the yard
  for (let k = 1; k < 15; k++) { const p: P = [-274 + (27 * k) / 15, 344 + (20.5 * k) / 15]; rod(p, Z, p, Z + 0.9, 0.13, 0x2c3032); }
  lamp([-250.5, 362.5], 7); lamp([-272, 383], 5);
  for (let k = 0; k < 12; k++) { const p: P = [-284 + hash(k, 852) * 22, 354 + hash(k, 853) * 26]; if (s.clear(...p, 0.5)) person(...p, k * 7 + 5); }
  // trees: the big ones that close the north side, a palm and smaller ones towards the streets
  for (const [x, y, r, k] of [[-284, 379, 3.4, 1], [-279, 387, 3, 2], [-272.5, 386.5, 3.6, 3], [-265.5, 383.5, 3.4, 4], [-256.5, 376, 3, 5], [-251, 372.5, 2.8, 6], [-246.8, 367.5, 2.2, 7], [-287, 372.5, 2.6, 8]]) s.tree([x, y], r, "leaf", 854 + k);
  s.tree([-253.5, 360.6], 2.1, "leaf", 870); s.tree([-268.5, 356], 1.6, "cypress", 871);
  palm([-248.6, 363.4], 8, 872, 2.8);
  for (let k = 0; k < 7; k++) bush(-254.5 + k * 1.05 + hash(k, 873) * 0.4, 364.6 + k * 0.8, 0.7, 874 + k);
}

export const musellimCamii: Resort = {
  name: "Müsellim Camii", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 1 }],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    // the courtyard's flags, the patterned pavement in front of the hall on Toytunç
    g.paint([[-291, 373.5], [-278, 388], [-262, 380], [-270, 352], [-274, 347], [-279, 352], [-279, 361]], C.PLAZA);
    g.paint([[-270, 350], [-259, 350.5], [-248, 363], [-252, 364], [-262, 355]], C.PAVERS);
  },
  shapes(s) { hall(s); minaret(s); library(s); yard(s); },
  tree: () => null,
};
