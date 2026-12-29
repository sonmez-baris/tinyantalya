// The block between 46. Sokak, the old Governor's office's lane, and Cumhuriyet's Cengiz Toytunç Caddesi. On the street a row of five floors over
// shops with awnings: an ochre corner building ribbed with piers, and beside it beige ones with long windows and white shutters. Behind a shaded
// gap, the low old part: a house under a red tile roof, sheds round a café's yard, and a cream block of flats at the northern end.
// Yandex panoramas 2015 (Street View has none here), a drone photograph of the Governor's office with the lane in it, satellite 2026.
import { CP, type P, PPM } from "../geo.ts";
import { hash } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 49.7, BEIGE = 0xd8ccb4, OCHRE = 0xdf9f3a, CREAM = 0xebe2cc, WHITE = 0xf2efe8, PANE = 0x3f5060, TILE = 0xb65a3c;
/** The row on the street: its western end, the two joints and the eastern corner, along the front; their back corners. */
const F: P[] = [[-437.6, 239.6], [-417.5, 246], [-397.6, 252.35], [-379.5, 258.1]];
const ROW: [P[], number][] = [
  [[F[0], F[1], [-424, 265], [-429.2, 263.4], [-429.7, 265.1], [-437.2, 262.8], [-438, 265.2], [-445, 263]], 18.2],
  [[F[1], F[2], [-401.4, 261.6], [-420.9, 255.3], [-424, 265]], 17.4],
  [[F[2], F[3], [-382.5, 267.5], [-401.4, 261.6]], 19.4],
];
const LOW: P[] = [[-429.8, 288.4], [-426.6, 278.3], [-413.7, 264.1], [-392.4, 269.2], [-393.5, 271.1], [-389, 273.8], [-415.9, 300.9], [-421.2, 292.8]];
// its southern edge takes the pavement before the shops, so that no tree stands there
const ZONE: P[] = [[-446.5, 263], [-438.3, 238.3], [-436.7, 233.3], [-377, 252.2], [-378.8, 257.3], [-382.6, 268.2], [-388, 274], [-415.6, 301.8], [-422.2, 293.4], [-430.6, 289], [-427.2, 278], [-414.5, 265.5], [-424, 265.7], [-429, 264], [-430.2, 265.8], [-438, 265.8]];

function shapes(s: Stage) {
  const { prism, box, turn, table, person, lamp, rod } = s;
  const u = unit(F[0], F[3]), n: P = [u[1], -u[0]];
  /** `d` metres along the front, `out` in front of it. */
  const q = (d: number, out: number): P => [F[0][0] + u[0] * d + n[0] * out, F[0][1] + u[1] * d + n[1] * out];
  const on = (d: number, out: number, w: number, deep: number, lo: number, hi: number, c: number, o: Parameters<typeof prism>[3] = {}) => box(...q(d, out), u, w, deep, Z + lo, Z + hi, plain(c, c, { bright: true, ...o }));
  for (const [i, [p, h]] of ROW.entries()) {
    const wc = i === 2 ? OCHRE : BEIGE;
    prism(p, Z - 1, Z + h, plain(wc, 0xc9c3b6));
    prism(p, Z + h, Z + h + 0.3, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: i === 2 ? 0x8a6a48 : WHITE, rc: i === 1 ? 0xd6d2c8 : 0xc4beb0 });
  }
  const [a, b, c, end] = [0, Math.hypot(F[1][0] - F[0][0], F[1][1] - F[0][1]), Math.hypot(F[2][0] - F[0][0], F[2][1] - F[0][1]), Math.hypot(F[3][0] - F[0][0], F[3][1] - F[0][1])];
  // the beige pair: five floors of wide windows under white hoods, shutters drawn here and there, a stack of balconies in each
  for (const [from, to, h, seed] of [[a, b, 18.2, 401], [b, c, 17.4, 402]]) {
    const bays = 4, w = (to - from) / bays;
    for (let f = 0; f < 5; f++) {
      const z = 4.3 + f * ((h - 4.6) / 5);
      for (let k = 0; k < bays; k++) {
        const d = from + (k + 0.5) * w, r = hash(k, f, seed);
        if (k === 2) { on(d, 0.45, w - 0.5, 0.9, z - 0.15, z, WHITE); on(d, 0.85, w - 0.5, 0.1, z + 0.65, z + 0.8, WHITE); on(d, 0.08, w - 1.2, 0.12, z + 0.1, z + 2.1, PANE); continue; }
        on(d, 0.08, w - 1, 0.14, z + 0.65, z + 2.15, r < 0.25 ? 0xe9e6de : PANE, r > 0.75 ? { neon: 0xffd48a } : {});
        for (const e of [-0.6, 0.6]) on(d + e, 0.17, 0.1, 0.08, z + 0.65, z + 2.15, WHITE);
        on(d, 0.25, w - 0.8, 0.45, z + 2.2, z + 2.38, WHITE);
      }
    }
    for (let d = from + 0.2; d <= to; d += w) on(d, 0.2, 0.35, 0.4, 4, h, 0xc9bca2);
  }
  // the ochre corner: piers from the shops to the eaves, a window to a floor between them
  const bays = 7, w = (end - c) / bays;
  for (let k = 0; k <= bays; k++) on(c + k * w, 0.35, 0.8, 0.7, 4.2, 19.4, 0xeab04a);
  for (let k = 0; k < bays; k++) for (let f = 0; f < 5; f++) { const z = 4.6 + f * 2.95; on(c + (k + 0.5) * w, 0.1, 1.15, 0.2, z + 0.5, z + 2.3, hash(k, f, 403) < 0.2 ? 0xe9e6de : PANE, hash(k, f, 404) < 0.3 ? { neon: 0xffd48a } : {}); on(c + (k + 0.5) * w, 0.2, 1.35, 0.3, z + 0.3, z + 0.5, 0xc4862c); }

  // shops: dark glass, boards, awnings of red, white and orange; striped pink ones at the corner under its black boards
  on(end / 2, 0.08, end - 0.4, 0.2, 0, 3.1, 0x46525c, { wall: Wall.GLASS, neon: 0xd8b070 });
  for (let d = 2.2, k = 0; d < end - 14; d += 4.3, k++) {
    on(d, 0.25, 4, 0.25, 3.1, 3.9, [0xb8333a, 0xf2efe8, 0x2b2d33, 0xe0a030, 0xf2efe8][k % 5]);
    const c = [0xd83a30, 0xf4f0e6, 0xf4f0e6, 0xe85a30, 0xe9e0cc][k % 5];
    on(d, 1.15, 3.9, 1.9, 2.85, 3.05, c, { airy: true }); on(d, 2.05, 3.9, 0.1, 2.55, 2.85, c, { airy: true });
  }
  for (let d = end - 12.6, k = 0; d < end - 0.4; d += 0.75, k++) on(d, 1.1, 0.75, 1.9, 2.7, 2.9, k % 2 ? 0xf6eee8 : 0xe0607c, { airy: true });
  const cell = 1 / PPM, rise = 1 / PPM / CP;
  on(end - 6.3, 1, 12.4, 0.3, 4, 6.2, 0x1f2023, { sign: { text: "HARIKA KOZMETIK", colours: [0xf4f4f0], cell, rise, left: 1.4, up: 0.4 } });
  // the roofs: stair houses, tanks with their sun heaters, coolers
  for (const [x, y, z] of [[-432, 255, 18.5], [-409, 256, 17.7], [-389, 262, 19.7]]) box(x, y, u, 4, 3, Z + z, Z + z + 2.3, plain(CREAM, 0xc9c6be));
  for (const [k, [x, y]] of ([[-440, 259], [-434, 247], [-428, 250], [-423, 258], [-413, 250], [-405, 254], [-399, 258], [-393, 257], [-385, 261]] as P[]).entries()) {
    const z = Z + (x < -418 ? 18.5 : x < -399 ? 17.7 : 19.7);
    turn(x, y, [[z, 0.5], [z + 1.2, 0.5], [z + 1.4, 0.1]], k % 2 ? 0xe0e2e0 : 0xb9bfc2);
    if (k % 3 < 2) box(x + 1.5, y + 0.5, u, 1.8, 1.1, z, z + 0.45, plain(0x8d979c, 0x2b3a55));
  }

  // the low part behind: the old house under tiles, windows round it
  const HOUSE: P[] = [[-420, 268.6], [-400, 271.2], [-405.6, 280], [-417.4, 275.6]];
  prism(HOUSE, Z - 1, Z + 6.4, { wall: Wall.SCHOOL, wc: 0xe6d8bc, rc: TILE, floor: 3.2 });
  prism(HOUSE, Z + 6.4, Z + 6.7, { roof: Roof.HIP, slope: 0.55, wc: 0x6b4a33, rc: TILE });
  box(-412, 274, [0.9, 0.3], 0.8, 0.7, Z + 7.5, Z + 9.4, plain(CREAM, 0x8a4a34));
  // the white wing to 46. Sokak, the café's sheds of sheet metal, its little red roof, the yard with tables
  prism([[-405, 280.2], [-399.6, 271.6], [-393, 269.8], [-393.8, 271.6], [-389.8, 274.2], [-398, 282.6]], Z - 1, Z + 4.2, { wall: Wall.SCHOOL, wc: 0xf0ebe0, rc: 0xd9d6cc, floor: 3.6 });
  const shed = (p: P[], h: number, rc: number) => prism(p, Z - 1, Z + h, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xd9d2c2, rc });
  shed([[-420, 276.5], [-411, 280], [-416.5, 287.5], [-424.5, 281]], 3.4, 0x9a9c9c);
  shed([[-411, 280.5], [-401, 281], [-407, 288.5], [-414, 284.5]], 3.1, 0xb5b6b2);
  prism([[-407, 281.5], [-402.6, 281.6], [-404.6, 285], [-408.4, 283.6]], Z + 3.1, Z + 3.4, { roof: Roof.HIP, slope: 0.5, wc: TILE, rc: 0xa84c3a });
  shed([[-426.8, 279.2], [-421, 273], [-417.6, 275.8], [-424, 282]], 3, 0xc9cac6);
  for (const [x, y] of [[-417, 291], [-413, 289], [-409, 291], [-414, 293.5]]) table([x, y], 0xd8382c, x);
  s.tree([-424.5, 270], 2.4, "leaf", 405); s.tree([-427, 274.5], 1.8, "pine", 406);
  // the cream block of flats at the northern end, balconies on the face that shows
  const TALL: P[] = [[-429.8, 288.4], [-421.2, 282.6], [-408.6, 294], [-415.9, 300.9], [-421.2, 292.8]];
  prism(TALL, Z - 1, Z + 13, { wall: Wall.SCHOOL, wc: CREAM, rc: 0xd6d2c8, floor: 3.2 });
  prism(TALL, Z + 13, Z + 13.3, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xd6d2c8 });
  const v = unit(TALL[1], TALL[2]);
  for (let f = 1; f < 4; f++) { const m: P = [(TALL[1][0] + TALL[2][0]) / 2 + v[1] * 0.6, (TALL[1][1] + TALL[2][1]) / 2 - v[0] * 0.6]; box(...m, v, 7, 1.2, Z + f * 3.2 - 0.15, Z + f * 3.2, plain(WHITE)); box(m[0] + v[1] * 0.55, m[1] - v[0] * 0.55, v, 7, 0.1, Z + f * 3.2, Z + f * 3.2 + 1, plain(0xdde6e9)); }
  for (const [x, y] of [[-424, 290], [-412, 295]]) turn(x, y, [[Z + 13.3, 0.5], [Z + 14.5, 0.5]], 0xd9dcdb);

  // the pavement before the shops: goods, people, lamps
  for (let k = 0; k < 22; k++) { const p = q(2 + hash(k, 407) * (end - 4), 2.4 + hash(k, 408) * 1.6); if (s.clear(...p, 0.4)) person(...p, k * 11 + 3); }
  for (const d of [9, 27, 45]) { lamp(q(d, 4), 5.5); rod(q(d + 6, 3.6), Z, q(d + 6, 3.6), Z + 0.9, 0.12, 0x2f3436); }
}

export const kirkAltiSokak: Resort = {
  name: "46. Sokak dükkânları", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 2 }],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    g.paint(LOW, C.CONCRETE);
    g.way([[-440, 236], [-379, 255.6]], 3, C.SIDEWALK);
  },
  shapes,
  tree: () => null,
};
