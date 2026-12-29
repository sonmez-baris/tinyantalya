// Best Western Plus Khan Hotel and the white podium it stands on, with the Kışlahan bazaar's shops at the street. The tower: a slab of eleven
// floors over the podium, long ledges and pilasters on its long sides, a low white gable roof, the south-western end taller and plain; lit in
// orange from below every floor at night. On the podium's roof to the north-west the pool in a raised deck, pergolas and hedges round it.
// Drone photographs, Street View February 2024 and November 2025, satellite 2026. The hotel's name hangs on the north-eastern end, out of sight.
import { CP, type P, PPM } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 52.1, WHITE = 0xf3f0e9, SHADE = 0xdcd7cc, PANE = 0x44525e, LAMP = 0xffb04a, BEIGE = 0xd9cfbc;
const ZONE: P[] = [[-318, 447], [-298.5, 415.8], [-283.2, 406.8], [-279.2, 401], [-262.8, 393.2], [-256.8, 395], [-252.8, 410], [-244, 426.5], [-247.5, 432], [-262.5, 446.8], [-291.5, 463.6]];
const PODIUM: P[] = [[-316.2, 446.6], [-297.6, 417.4], [-282.4, 408.4], [-278.4, 402.4], [-262.6, 394.4], [-245.5, 426.4], [-248.2, 430.8], [-263, 445.2], [-291.3, 461.8]];
/** The tower: its end to the south-west and the one to the north-east, as OpenStreetMap has it. */
const SW: P = [-278.6, 406.7], SE: P = [-264.3, 399.3], NE: P = [-248.1, 430.3], NW: P = [-262.5, 437.7];
const AXIS = unit(SE, NE);

interface Face { u: P; l: number; at(d: number, out: number): P }
/** A face from `a` to `b` as seen from outside. */
function face(a: P, b: P): Face {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { u, l, at: (d: number, out: number): P => [a[0] + u[0] * d + u[1] * out, a[1] + u[1] * d - u[0] * out] };
}

function tower(s: Stage) {
  const { prism, box, turn, rod } = s;
  const along = (d: number): P => [SE[0] + AXIS[0] * d, SE[1] + AXIS[1] * d], across = (d: number): P => [SW[0] + AXIS[0] * d, SW[1] + AXIS[1] * d];
  const body = (p: P[], h: number) => prism(p, Z + 10, Z + h, plain(WHITE, 0xe9e6de, { bright: true }));
  body([SW, SE, NE, NW], 45);
  // the long side: a window to a bay on every floor, its sill a ledge, pilasters between, a lamp under each ledge
  const long = face(SE, NE), bays = 10, w = (long.l - 9) / bays;
  for (let f = 0; f < 11; f++) {
    const z = 11.8 + f * 3;
    for (let k = 0; k < bays; k++) {
      const d = 9 + (k + 0.5) * w;
      box(...long.at(d, 0.08), long.u, w - 1.05, 0.16, Z + z + 0.5, Z + z + 2.2, plain(PANE, PANE, hash(k, f, 501) < 0.3 ? { neon: 0xffd48a } : {}));
      box(...long.at(d, 0.45), long.u, w - 0.5, 0.8, Z + z + 0.15, Z + z + 0.45, plain(WHITE, SHADE, { bright: true }));
      if (k % 2 === 0) box(...long.at(d, 0.55), long.u, 0.5, 0.2, Z + z + 2.45, Z + z + 2.7, plain(0xd9c59a, 0xd9c59a, { neon: LAMP }));
    }
  }
  for (let k = 0; k <= bays; k++) {
    box(...long.at(9 + k * w, 0.3), long.u, 0.45, 0.6, Z + 11, Z + 45, plain(WHITE, WHITE, { bright: true }));
    // the lamps that run up every other pilaster after dark
    if (k % 2 === 0) box(...long.at(9 + k * w, 0.68), long.u, 0.22, 0.12, Z + 12, Z + 41, plain(0xf4ead2, 0xf4ead2, { neon: LAMP }));
  }
  // the south-western end: plain, two columns of windows, the carved panels at its corners
  const end = face(SW, SE);
  for (let f = 0; f < 12; f++) for (const d of [end.l * 0.36, end.l * 0.64]) box(...end.at(d, 0.08), end.u, 1.3, 0.16, Z + 12.2 + f * 3, Z + 13.9 + f * 3, plain(PANE, PANE, hash(d | 0, f, 502) < 0.3 ? { neon: 0xffd48a } : {}));
  for (const d of [1.2, end.l - 1.2]) for (let h = 12; h < 44; h += 8.2) box(...end.at(d, 0.12), end.u, 1.5, 0.24, Z + h, Z + h + 7.4, plain(0xe2d6bb, 0xe2d6bb, { bright: true, neon: 0x9a6a28 }));
  for (const d of [0.25, end.l - 0.25]) box(...end.at(d, 0.3), end.u, 0.3, 0.3, Z + 12, Z + 44, plain(0xf0d9a4, 0xf0d9a4, { neon: LAMP }));
  // cornices: one at the foot of the top floor, one at the eaves
  for (const h of [41.4, 45]) for (const f of [long, end]) { box(...f.at(f.l / 2, 0.45), f.u, f.l + 0.9, 0.9, Z + h, Z + h + 0.55, plain(WHITE, WHITE, { bright: true })); box(...f.at(f.l / 2, 0.95), f.u, f.l + 0.9, 0.12, Z + h + 0.05, Z + h + 0.35, plain(0xf0d9a4, 0xf0d9a4, { neon: LAMP })); }
  // the taller south-western end with its own cap, the low gable of white sheet over the rest
  const cap = [across(0), SE, along(9), across(9)];
  prism(cap, Z + 45, Z + 48, plain(WHITE, 0xe4e1d9, { bright: true }));
  prism(cap, Z + 48, Z + 48.5, plain(SHADE, 0xc9c6be));
  prism([across(9.3), along(9.3), [NE[0] - AXIS[0] * 0.3, NE[1] - AXIS[1] * 0.3], NW], Z + 45.5, Z + 45.8, { roof: Roof.HIP, slope: 0.3, wc: 0xc9ccd0, rc: 0xe3e5e8 });
  // lift machines, masts
  box(...across(4), AXIS, 3.5, 3, Z + 48.5, Z + 50.6, plain(WHITE, 0xb9bec1)); turn(...along(6), [[Z + 48.5, 0.9], [Z + 49.8, 0.9], [Z + 50.2, 0.2]], 0x6d7f9c);
  for (const d of [1.5, 7]) rod(along(d), Z + 48.5, along(d), Z + 53, 0.08, 0x8d9296);
}

function shapes(s: Stage) {
  const { prism, box, turn, rod, person, lamp, shade, table } = s;
  // the podium: shops under black and white boards, two white floors, a deep cornice
  prism(PODIUM, Z - 1, Z + 4.4, { wall: Wall.GLASS, wc: 0x8a9498, rc: BEIGE });
  prism(PODIUM, Z + 4.4, Z + 9.4, plain(WHITE, BEIGE, { bright: true }));
  const out = PODIUM.map(([x, y]): P => [-280.5 + (x + 280.5) * 1.035, 428 + (y - 428) * 1.035]);
  prism(out, Z + 9.4, Z + 10.5, plain(WHITE, BEIGE, { bright: true }));
  const cell = 1 / PPM, rise = 1 / PPM / CP;
  for (let i = 0; i < 5; i++) {
    const f = face(PODIUM[i], PODIUM[i + 1]), n = Math.max(1, Math.round(f.l / 5.5)), w = f.l / n;
    if (f.u[0] <= 0) continue;
    for (let k = 0; k < n; k++) {
      const d = (k + 0.5) * w, r = hash(i, k, 511);
      box(...f.at(d, 0.2), f.u, w - 0.4, 0.3, Z + 3, Z + 4.4, plain([0x23252a, 0xf4f2ec, 0x23252a, 0xf4f2ec, 0x23252a][Math.floor(r * 5)], SHADE, r < 0.3 ? { neon: 0x8a7a5a } : {}));
      box(...f.at(d, 0.05), f.u, w - 0.8, 0.12, Z + 0.4, Z + 2.8, plain(0x56626c, 0x56626c, { neon: 0xd8b878 }));
      box(...f.at(d, 0.06), f.u, w - 2.4, 0.12, Z + 6, Z + 8, plain(r < 0.6 ? PANE : 0xe2ded4, PANE, r < 0.25 ? { neon: 0xffd48a } : {}));
    }
    box(...f.at(f.l / 2, 0.35), f.u, f.l, 0.5, Z + 4.4, Z + 5, plain(SHADE, SHADE, { bright: true }));
  }
  // the long poster of the shop on the south side, the blue board of the Kışlahan bazaar, flags along the cornice
  const south = face(PODIUM[3], PODIUM[4]);
  box(...south.at(south.l / 2 + 2, 0.45), south.u, 29 * cell * 2 + 2, 0.3, Z + 4.9, Z + 7.6, plain(0xf2eee8, 0xf2eee8, { bright: true, sign: { text: "ILKEM XXL", colours: [0xc22a30], cell: cell * 1.6, rise: rise * 1.6, left: 1, up: 0.6 } }));
  const west = face(PODIUM[1], PODIUM[2]);
  box(...west.at(west.l / 2, 0.45), west.u, 13, 0.3, Z + 4.6, Z + 7.4, plain(0x2452b8, 0x2452b8, { sign: { text: "KISLAHAN", colours: [0xf8f8f8], cell: cell * 1.4, rise: rise * 1.4, left: 1.6, up: 0.6 } }));
  const flag = face(out[3], out[4]), east = face(out[4], out[5]);
  for (const [f, n, k0] of [[flag, 4, 0], [east, 6, 4]] as [Face, number, number][]) for (let k = 0; k < n; k++) { const q = f.at(1.5 + ((f.l - 3) * k) / (n - 1), 0.5), c = [0xd8121c, 0xf4f4f0, 0x2f5f9e, 0xf0c33c, 0x2f8a4a][(k + k0) % 5]; rod(q, Z + 10.5, q, Z + 13.6, 0.08, 0xd9dcdb); box(q[0] + 0.75, q[1], [1, 0], 1.4, 0.08, Z + 12.4, Z + 13.5, plain(c, c, { airy: true })); }
  // the entrance on 7. Sokak: a porch on two fluted columns
  const door = south.at(3.2, 0);
  prism(rect(south.at(3.2, 2.2), south.u, 6.6, 4.6), Z + 4.6, Z + 5.6, plain(WHITE, 0xe9e6de, { bright: true }));
  for (const d of [0.7, 5.7]) { const q = south.at(d, 3.9); turn(...q, [[Z, 0.55], [Z + 0.9, 0.55], [Z + 0.95, 0.34], [Z + 4.3, 0.3], [Z + 4.6, 0.55]], 0xf1eee6); }
  box(...door, south.u, 4.4, 0.3, Z, Z + 4, plain(0x3b4a56, 0x3b4a56, { neon: 0xffe0a8 }));

  tower(s);

  // the pool deck on the podium: a raised platform, the water, pergolas with cloth, hedges, beds and sunshades
  const AT: P = [-291, 442], u = AXIS, n: P = [u[1], -u[0]], q = (a: number, b: number): P => [AT[0] + u[0] * a + n[0] * b, AT[1] + u[1] * a + n[1] * b];
  prism(rect(AT, u, 27, 17), Z + 10.5, Z + 12, plain(WHITE, 0xe2d9c6, { bright: true }));
  prism(rect(AT, u, 17.6, 8.6), Z + 12, Z + 12.2, plain(0xf6f3ec, 0xf6f3ec));
  prism(rect(AT, u, 16.4, 7.4), Z + 12.2, Z + 12.3, plain(0x3fb6d2, 0x4fc9dc, { neon: 0x2f7f9a }));
  for (const side of [-6.3, 6.3]) for (let a = -8; a <= 8; a += 4) {
    const p = q(a, side);
    for (const [e, f] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]]) rod(q(a + e, side + f), Z + 12, q(a + e, side + f), Z + 14.6, 0.09, 0x6d4f38);
    for (let e = -1.5; e <= 1.5; e += 0.75) box(p[0] + u[0] * e, p[1] + u[1] * e, n, 3, 0.3, Z + 14.6, Z + 14.8, plain(e % 1.5 ? 0xf0ebe0 : 0x8a6a4c, e % 1.5 ? 0xf0ebe0 : 0x8a6a4c, { airy: true }));
    box(...p, n, 1.8, 0.8, Z + 12, Z + 12.4, plain(0xc9b79a, 0xf6f2ea));
  }
  for (const [k, [a, b]] of ([[[-13, -8], [13, -8]], [[-13, -8], [-13, 8]], [[-13, 8], [13, 8]]] as [P, P][]).entries()) walk([q(...a), q(...b)], 1.3, 0.6, (x, y, _dx, _dy, d) => s.bush(x, y, 0.8, 512 + k * 40 + Math.round(d), Z + 12));
  // the café terrace in the shade of the tower: tables under white umbrellas
  for (const [a, b] of [[-6, 12.5], [0, 13], [6, 12.5], [-10, 14], [3, 17], [-3, 17.5]]) { const p = q(a, b); turn(...p, [[Z + 10.5, 0.08], [Z + 13, 0.08]], 0xd9dcdb); turn(...p, [[Z + 12.7, 1.3], [Z + 12.9, 1.25], [Z + 13.5, 0.08]], 0xf8f6f0); box(...p, u, 1.1, 1.1, Z + 10.5, Z + 11.3, plain(0x8a6a4c, 0xf2efe6)); }
  for (const [a, b] of [[10.5, -3], [10.5, 3], [-10.5, -3], [-10.5, 3]]) shade(q(a, b), [n[0], n[1]], "round", 0xf6f3ec, 514 + a * 3 + b);
  // little glass pyramids between the pool and the tower, plant on the rest of the roof
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) prism(rect([-283.5 + i * 2.6 + j * 1.3, 424 + i * 0.2 + j * 2.7], u, 2.1, 2.1), Z + 10.5, Z + 10.8, { roof: Roof.PYRAMID, slope: 0.9, wc: 0xf4f4f0, rc: 0xbcd4da });
  for (const [x, y] of [[-305, 446], [-301, 452], [-295, 456.5], [-309, 444], [-297, 422], [-270, 443]]) box(x, y, u, 2.2, 1.5, Z + 10.5, Z + 11.6, plain(0x9da2a4, 0xd9dcda));

  // the street: people, lamps, the café's tables towards the square
  for (let k = 0; k < 14; k++) { const p = south.at(hash(k, 515) * south.l, 5 + hash(k, 516) * 1.5); if (s.clear(...p, 0.4)) person(...p, k * 13 + 1); }
  for (const p of [south.at(10, 4.5), south.at(17, 4.5)]) lamp(p, 5);
  walk([PODIUM[6], PODIUM[7]], 3.2, 1.5, (x, y) => table([x + 1, y + 1], 0xf2efe6, x));
}

export const khanHotel: Resort = {
  name: "Best Western Plus Khan Hotel", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 2 }],
  ground(g) { g.paint(ZONE, C.PAVE); },
  shapes,
  tree: () => null,
};
