// Antalya Kültür Sanat, the chamber of commerce's art centre on Toytunç Caddesi, and the two small houses that close its corner with Kazım
// Özalp. The centre's street front is a screen of upright fins painted in a slanting run of colour, yellow through green and blue to rose at
// the top, cut by narrow window slots, with a grey portal and a navy blade sign; solar panels on the roof. At the corner the purple-tiled
// Finike exchange office, behind it Akbank's white floors over a red band. Street View September 2024 and November 2025, press photographs
// of the front, satellite 2026. The bank's own front faces north-east, out of sight.
import { CP, type P, PPM } from "../geo.ts";
import { hash } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C } from "../shapes.ts";

const Z = 51.1, WHITE = 0xe9e7e2, PANE = 0x2e3840, GREY = 0x9ea3a5, H = 21.5;
// (the zone takes in the pavement in front of the fins, which has no trees)
const ZONE: P[] = [[-202.9, 401.1], [-197.8, 397.6], [-178.6, 416.2], [-175.5, 428], [-178.5, 430.1], [-193.4, 440.1], [-200.2, 429.6], [-213.2, 407.5]];
const A: P = [-202.5, 402.5], B: P = [-183.9, 420.4];
const CENTRE: P[] = [[-210.2, 406.9], A, B, [-188.4, 424.9], [-193.8, 424.8]];
const CORNER: P[] = [[-188.4, 424.9], [-184.6, 421.2], [-179.8, 430], [-185.6, 434.2]];
const BANK: P[] = [[-193.8, 424.8], [-188.4, 424.9], [-185.6, 434.2], [-193.5, 439.6], [-199.7, 429.2]];

/** The colours of the fins along their slant, from the foot of the south-western corner upwards and on. */
const RUN = [0xe0bc34, 0xd8c63c, 0xb4c44c, 0x86bc68, 0x64b394, 0x66bac0, 0x86c4da, 0x68a2cc, 0x4a7cae, 0x46608c];

function shapes(s: Stage) {
  const { prism, box, plant, solar, person, rod } = s;
  const u = unit(A, B), l = Math.hypot(B[0] - A[0], B[1] - A[1]), at = (d: number, out: number): P => [A[0] + u[0] * d + u[1] * out, A[1] + u[1] * d - u[0] * out];
  // the centre: a plain white box, its roof with panels and plant
  prism(CENTRE, Z - 1, Z + H, plain(WHITE, 0xcfcac0, { bright: true }));
  prism(CENTRE, Z + H, Z + H + 0.25, plain(0xbdb9af, 0xc9c4b9));
  solar(rect([-202.4, 409.6], u, 10, 6), Z + H + 0.25, u, 2);
  plant(rect([-191, 419], u, 7, 6), Z + H + 0.25, 7, 841);
  for (let d = 0; d <= l; d += 0.9) box(...at(d, 0.02), u, 0.12, 0.5, Z + H, Z + H + 0.9, plain(WHITE, WHITE, { bright: true }));
  // the fins: each one cut into pieces that step through the run of colour, waves running across them
  const fins = 40, step = l / fins;
  for (let i = 0; i < fins; i++) {
    const t = (i + 0.5) / fins, d = t * l, door = d > 8.4 && d < 15.2;
    for (let z = door ? 5.4 : 0.2; z < H - 0.3; z += 1.2) {
      const v = z / H, wave = 0.07 * Math.sin(t * 11 + v * 7);
      const rose = v + wave + 0.12 * Math.abs(t - 0.45) > 0.86;
      const colour = rose ? (t < 0.55 ? 0xcc8496 : 0x8c7ea6) : RUN[Math.max(0, Math.min(RUN.length - 1, Math.floor((v * 0.55 + t * 0.68 + wave) * RUN.length)))];
      box(...at(d, 0.22), u, step * 0.56, 0.4, Z + z, Z + Math.min(z + 1.2, H - 0.3), plain(colour, colour, { bright: true, ...(i % 6 === 0 ? { neon: colour } : {}) }));
    }
  }
  // the slots cut through the fins: [how far along, foot, height]
  const slots: [number, number, number][] = [
    ...[0.04, 0.12, 0.2, 0.28, 0.65, 0.72, 0.8, 0.88].map((t): [number, number, number] => [t, 1, 3.6]),
    ...[0.08, 0.15, 0.22, 0.29, 0.39, 0.46, 0.53, 0.68, 0.75, 0.82].map((t): [number, number, number] => [t, 7.2, 2.2]),
    ...[0.12, 0.63, 0.7, 0.77].map((t): [number, number, number] => [t, 11, 1.9]),
    ...[0.6, 0.66, 0.72].map((t): [number, number, number] => [t, 14.6, 1.6]),
    ...[0.17, 0.6, 0.66, 0.72].map((t): [number, number, number] => [t, 17.8, 1.3]),
  ];
  for (const [t, z, h] of slots) box(...at(t * l, 0.5), u, 0.95, 0.14, Z + z, Z + z + h, plain(PANE, PANE, hash(t * 100 | 0, z | 0, 842) < 0.25 ? { neon: 0xffd48a } : {}));
  // the portal: a deep grey frame, glass doors, the name on the dark board over them
  const cell = 1 / PPM, rise = 1 / PPM / CP;
  for (const d of [8.6, 15]) box(...at(d, 0.55), u, 0.8, 0.9, Z, Z + 5.8, plain(GREY, 0xb6babb, { bright: true }));
  box(...at(11.8, 0.55), u, 7.2, 0.9, Z + 5.4, Z + 5.8, plain(GREY, 0xb6babb, { bright: true }));
  box(...at(11.8, 0.12), u, 5.6, 0.14, Z, Z + 3, plain(0x35424c, 0x35424c, { neon: 0xffe0a8 }));
  box(...at(11.8, 0.8), u, 5.6, 0.2, Z + 3.1, Z + 5.4, plain(0x2b3138, 0x2b3138, { bright: true, sign: { text: "KULTUR", colours: [0xf2f4f6], cell, rise, left: 0.5, up: 0.45 } }));
  box(...at(16.2, 0.55), u, 0.9, 0.12, Z + 1.4, Z + 5.2, plain(0xe8dccc, 0xe8dccc, { bright: true }));
  // the blade sign standing out from the north-eastern end
  const blade: P = [u[1], -u[0]];
  box(...at(l - 0.6, 1.1), blade, 1.5, 0.3, Z + 5, Z + 17, plain(0x25344e, 0x25344e, { bright: true }));
  for (let k = 0; k < 11; k++) box(...at(l - 0.8, 1.1), blade, 0.8, 0.14, Z + 15.6 - k * 0.95, Z + 16.2 - k * 0.95, plain(0xf0f0ee, 0xf0f0ee, { neon: 0xb8c8e8 }));

  // the corner house in purple mosaic, four floors, the exchange office's name and boards
  prism(CORNER, Z - 1, Z + 14, plain(0x5a4a9c, 0xb8b2aa, { bright: true }));
  prism(CORNER, Z + 14, Z + 14.4, plain(0x6c5cae, 0x6c5cae));
  prism(rect([-184.6, 428], u, 3, 3), Z + 14.4, Z + 15.4, plain(WHITE, 0xaeb3b5));
  const c0 = CORNER[1], c1 = CORNER[2], v = unit(c0, c1), m = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), on = (d: number, out: number): P => [c0[0] + v[0] * d + v[1] * out, c0[1] + v[1] * d - v[0] * out];
  for (const z of [4.6, 7.8, 11]) box(...on(m - 2, 0.1), v, 1.5, 0.16, Z + z, Z + z + 2, plain(0x39434e, 0x39434e, hash(z | 0, 1, 843) < 0.4 ? { neon: 0xffd48a } : {}));
  box(...on(2.6, 0.2), v, 4.4, 0.2, Z + 3.6, Z + 13, plain(0xc01f28, 0xc01f28, { bright: true, sign: { text: "AKBANK", colours: [0xfaf6f2], cell, rise, left: 0.5, up: 3.4 } }));
  box(...on(m / 2, 0.35), v, m, 0.5, Z + 2.6, Z + 3.6, plain(0xf2f0ee, 0xf2f0ee, { neon: 0x9a96b0, sign: { text: "FINIKE DOVIZ", colours: [0x3a2f7c], cell, rise, left: 0.3, up: 0.1 } }));
  box(...on(m / 2, 0.08), v, m - 0.8, 0.14, Z, Z + 2.5, plain(0x44385e, 0x44385e, { neon: 0x9a8ae0 }));

  // the bank: white floors with window bands, the red band round them, a brown flat roof
  prism(BANK, Z - 1, Z + 11, plain(0xdfddd8, 0x9a7564, { bright: true }));
  prism(BANK, Z + 3.4, Z + 4.4, plain(0xc4222c, 0xc4222c, { bright: true }));
  prism(BANK, Z + 11, Z + 11.3, plain(0xd8d5ce, 0x93705f));
  plant(rect([-193, 432], u, 6, 6), Z + 11.3, 5, 844);

  // the pavement: bollards along the kerb, people at the door
  for (let d = 1; d < l; d += 2.4) rod(at(d, 1.9), Z, at(d, 1.9), Z + 0.9, 0.12, 0x30343a);
  for (let k = 0; k < 6; k++) { const p = at(hash(k, 845) * l, 1.2 + hash(k, 846) * 0.5); if (s.clear(...p, 0.4)) person(...p, k * 11 + 3); }
}

export const kulturSanat: Resort = {
  name: "Antalya Kültür Sanat", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 1 }],
  ground(g) { g.paint(ZONE, C.PAVE); },
  shapes,
  tree: () => null,
};
