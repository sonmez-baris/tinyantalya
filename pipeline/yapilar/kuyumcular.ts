// The Goldsmiths' Bazaar (Antalya Kuyumcular Çarşısı) between Kazım Özalp Caddesi and Cengiz Toytunç Caddesi: a crooked block of shops a few
// floors high with rounded ends, pale flat roofs, and along its spine the raised brown roof of the arcade, hipped, with a cross piece in the
// middle. The south-western end is a drum of glass in red frames on columns wrapped in coloured boards, under a cream fascia with the name in
// red; the south-eastern front has shops under black boards, steps to the pavement, and above them white and ochre panels with the name again.
// Outline of OpenStreetMap, satellite 2026, Street View September 2024 and November 2025, a photograph of the entrance.
import { CP, type P, PPM } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 51.1, CREAM = 0xe9dfc8, RED = 0xb4202c, FLAT = 0xc4bcad, BROWN = 0x93685c;
const ZONE: P[] = [[-256, 395], [-252, 383], [-241, 375.5], [-229, 373], [-222.5, 379], [-207, 393.5], [-214.5, 408], [-194, 439.5], [-202, 452], [-212, 455], [-218, 464], [-243, 426], [-252, 410]];
/** The rounded south-western end, from the lane on the north-west round to the south-eastern front. */
const ROUND: P[] = [[-245, 404.9], [-249.8, 401.2], [-252, 398], [-252, 393.4], [-251.5, 389.6], [-249.5, 385.7], [-246.2, 382.9], [-240.8, 380.5], [-236.4, 379.2], [-231, 380.7], [-228.6, 377]];
const BODY: P[] = [...ROUND, [-207.3, 395.8], [-214.3, 408.3], [-195.6, 439.1], [-197.1, 441.6], [-200.1, 445.2], [-202.8, 447.9], [-206, 448.7], [-210.5, 448.3], [-217.6, 459.7], [-237.8, 424.6], [-236.5, 422.7], [-240.1, 420.6], [-247, 409.2]];
/** The front to the south-east. */
const SA: P = [-228.6, 377], SB: P = [-207.3, 395.8];

/** A name on a board along `u`, its middle at `q`. */
function name(s: Stage, q: P, u: P, up: number, text: string, size: number) {
  const cell = size / PPM, rise = size / PPM / CP, w = [...text].reduce((n, c) => n + ("MNW".includes(c) ? 6 : c === "I" || c === " " ? 2 : 4), -1) * cell + 0.8;
  s.box(...q, u, w, 0.35, Z + up, Z + up + rise * 5 + 0.7, plain(CREAM, CREAM, { bright: true, sign: { text, colours: [RED], cell, rise, left: 0.4, up: 0.35 } }));
}

function shapes(s: Stage) {
  const { prism, box, rod, turn, person, lamp, table, parasol, heightAt } = s;
  // shops, two floors of offices, a cream parapet
  prism(BODY, Z - 1, Z + 4.2, { wall: Wall.GLASS, wc: 0x6c747a, rc: FLAT });
  prism(BODY, Z + 4.2, Z + 11.6, { wall: Wall.SCHOOL, wc: 0xded6c6, rc: FLAT, floor: 3.6 });
  prism(BODY, Z + 11.6, Z + 12.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: CREAM, rc: FLAT });

  // the rounded end: red-framed glass, a fascia above it, columns in coloured boards before the doors
  const out = ROUND.map(([x, y]): P => [-240 + (x + 240) * 1.06, 394 + (y - 394) * 1.06]);
  const drum: P[] = [...out.slice(2, 10), [-231, 387], [-245, 398]];
  prism(drum, Z + 4.2, Z + 4.9, plain(0xf2ede0));
  prism(drum, Z + 4.9, Z + 11.4, { wall: Wall.GLASS, wc: 0xaebfc8, rc: FLAT });
  walk(out.slice(2, 10), 1.7, 0.4, (x, y, dx, dy) => rod([x + dy * 0.15, y - dx * 0.15], Z + 4.9, [x + dy * 0.15, y - dx * 0.15], Z + 11.4, 0.13, 0x8c2f3c));
  for (const h of [4.9, 8.1]) walk(out.slice(2, 10), 2, 1, (x, y, dx, dy) => box(x + dy * 0.12, y - dx * 0.12, [dx, dy], 2.05, 0.2, Z + h, Z + h + 0.25, plain(0x8c2f3c)));
  walk(out.slice(2, 10), 1.6, 0.8, (x, y, dx, dy) => box(x, y, [dx, dy], 1.75, 1, Z + 11.4, Z + 13.6, plain(CREAM, 0xf4eedd, { bright: true })));
  for (const [i, q] of ([[-253.3, 392.3], [-250.5, 384.3], [-243, 379.6], [-235.6, 377.6]] as P[]).entries()) for (let k = 0; k < 5; k++) turn(...q, [[Z + k * 0.85, 0.34], [Z + (k + 1) * 0.85 + (k === 4 ? 0.2 : 0), 0.34]], [0xf0ece0, [0xd8382c, 0x2d6fb5, 0xf0b92c][(i + k) % 3], 0xf0ece0, [0x2d6fb5, 0xf0b92c, 0xd8382c][(i + k) % 3], 0xf0ece0][k]);
  // the names on the part of the drum that looks straight down the screen
  name(s, [-237.2, 377.4], [1, 0], 11.5, "KUYUMCULAR CARSISI", 1);
  name(s, [-237.2, 376.8], [1, 0], 3.4, "ANTALYA", 1.2);

  // the south-eastern front: panels white and ochre with louvred windows, the name high up, shop boards, steps
  const u = unit(SA, SB), n: P = [u[1], -u[0]], l = Math.hypot(SB[0] - SA[0], SB[1] - SA[1]), q = (d: number, o: number): P => [SA[0] + u[0] * d + n[0] * o, SA[1] + u[1] * d + n[1] * o];
  box(...q(l / 2, 0.15), u, l, 0.3, Z + 4.2, Z + 15, plain(0xf1efe9, FLAT, { bright: true }));
  for (let k = 0; k < 7; k++) {
    const d = 1.6 + k * 4.1;
    box(...q(d, 0.34), u, 1.3, 0.12, Z + 4.4, Z + 15, plain(0xd99858, 0xd99858, { bright: true }));
    for (const h of [5.4, 8.2]) box(...q(d + 2, 0.36), u, 1.6, 0.14, Z + h, Z + h + 1.9, plain(0x4a4c50, 0x4a4c50, hash(k, Math.round(h), 252) < 0.35 ? { neon: 0xffd48a } : {}));
  }
  name(s, q(l / 2, 0.55), u, 11.2, "KUYUMCULAR CARSISI", 1.5);
  box(...q(l / 2, 0.9), u, l, 1.8, Z + 4, Z + 4.4, plain(0xe4dccb));
  for (let k = 0; k < 6; k++) { const d = 2.4 + k * 4.5; box(...q(d, 0.75), u, 3.8, 0.2, Z + 2.9, Z + 4, plain([0x1f2023, 0x26272b, 0x1f2023, 0x7a2028][k % 4])); box(...q(d, 0.9), u, 2.4, 0.1, Z + 3.25, Z + 3.65, plain(0xe9e2cc, 0xe9e2cc, { neon: 0xb89a60 })); box(...q(d, 0.2), u, 3.4, 0.2, Z + 0.7, Z + 2.8, { wall: Wall.GLASS, wc: 0xc9b98a, rc: FLAT, neon: 0xffd890 }); }
  for (let k = 0; k < 4; k++) box(...q(l / 2, 1 + k * 0.45), u, l - k * 0.3, 0.45, Z - 0.5, Z + 0.7 - k * 0.17, plain(0xc9bda8, k % 2 ? 0xd6ccb8 : 0xb9ad98));
  // the other south-eastern flank has windows only; the north-eastern door under its own glass
  const e: P[] = [[-214.3, 408.3], [-195.6, 439.1]], v = unit(e[0], e[1]);
  box((e[0][0] + e[1][0]) / 2 + v[1] * 0.1, (e[0][1] + e[1][1]) / 2 - v[0] * 0.1, v, 34, 0.3, Z + 11.6, Z + 12.6, plain(CREAM));

  // the arcade's roof along the spine: two long hips and the cross piece between them, on a low band of lights
  const ridge = (p: P[], h: number, slope = 0.42) => { prism(p, Z + 12.4, Z + h, { wall: Wall.RIBBON, wc: 0xd9d2c4, rc: BROWN, floor: 1.6 }); prism(p, Z + h, Z + h + 0.3, { roof: Roof.HIP, slope, wc: 0x7a564c, rc: BROWN }); };
  ridge([[-243.6, 390.5], [-240.3, 388.6], [-236.5, 390], [-218, 403.6], [-222.6, 409.6], [-242, 395.6], [-244.3, 393]], 13.6);
  ridge([[-228.6, 406], [-220.5, 403], [-217.4, 413], [-226, 418.4]], 14, 0.55);
  ridge([[-232.5, 417], [-227, 412.8], [-207.6, 439.4], [-207.4, 443], [-210.5, 444.6], [-213.6, 443]], 13.6);
  // hatches, coolers and two shed lights on the flat roofs
  for (const [k, [x, y]] of ([[-240, 401], [-234, 428], [-222.5, 448], [-215, 390], [-231.5, 385.5], [-246, 397], [-238, 409], [-231, 400], [-212, 398], [-236, 421], [-227, 435], [-219, 449], [-213, 447], [-204, 443], [-219, 417], [-245, 387.5]] as P[]).entries()) box(x, y, [0.75, 0.66], 1 + hash(k, 255) * 2, 0.9 + hash(k, 253), Z + 12.4, Z + 13 + hash(k, 256) * 0.6, plain(0x9da2a4, k % 3 ? 0xd9dcda : 0xb6b2a8));
  prism([[-222.5, 387], [-218.5, 390.5], [-222, 394.5], [-226, 391]], Z + 12.4, Z + 13.4, plain(0xd9d4c6, 0xece9e0));

  // the lane to the north-west: its awnings; the street: tables, sellers, people, lamps
  for (let k = 0; k < 4; k++) parasol([-246.5 + k * 3.2, 419 + k * 5.5], [0xd8382c, 0xf0ebe0][k % 2], 1.2);
  table([-238, 376.4], 0xf2efe6, 1.1); table([-250.8, 402.8], 0xd8382c, 0.4);
  for (const p of [[-254.5, 388], [-224.5, 376.5]] as P[]) lamp(p, 5);
  for (let k = 0; k < 20; k++) { const p = k % 2 ? q(hash(k, 257) * l, 3 + hash(k, 258) * 2) : ([-255 + hash(k, 259) * 8, 378 + hash(k, 260) * 22] as P); if (s.clear(...p, 0.4) && heightAt(...p) < Z + 2) person(...p, k * 13 + 6); }
}

export const kuyumcular: Resort = {
  name: "Antalya Kuyumcular Çarşısı", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 2 }],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    g.paint(BODY, C.CONCRETE);
  },
  shapes,
  tree: (x, y) => (x < -245 && y < 384 ? "leaf" : null),
};
