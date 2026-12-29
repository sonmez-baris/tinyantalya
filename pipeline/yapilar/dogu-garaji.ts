// Doğu Garajı in Muratpaşa: the white culture and trade centre with the city theatre, and beside it, on one paved square, the Nekropol Museum
// that roofs over the excavated Roman cemetery. Measured on the satellite picture of 2026, Street View (Sep 2024, Nov 2025) and drone photographs
// of both. The centre: banded white slabs over a glass base, rust-red fly towers, curved balconies and a broad stair towards the square, sawtooth
// strips of white roof over the atrium. The museum: a four-cornered grey roof on white steel, hexagonal skylights in rows, a long ladder-like
// girder across it that stands on a cluster of masts, two glass lanterns on the square, the tombs open to view under it.
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 45.9, DEEP = Z - 3.6;
const WHITE = 0xf3f3ef, JOINT = 0xd3d5d2, RUST = 0x9c5648, GRAVEL = 0x8d857c, DARK = 0x2b3138, RED = 0xb8333a, STEEL = 0xf2f3f0;

// ---- the culture and trade centre ---------------------------------------------------------------------------
/** The front on Cebesoy Caddesi, from its north-west corner: `s` metres along it, `d` metres back. */
const F0: P = [350.7, 747.4], FU: P = [0.854, -0.52];
const Q = (s: number, d: number): P => [F0[0] + FU[0] * s - FU[1] * d, F0[1] + FU[1] * s + FU[0] * d];

const SOUTH: P[] = [Q(0, 0), Q(94.5, 0), [437.3, 726.4], Q(42, 28), Q(30, 18), Q(8, 14)];
const NORTH: P[] = [[393.4, 755.6], [411, 771], [439, 786], [443.2, 814.5], [384.1, 784.2], [396.4, 762.8]];
const EAST: P[] = [[446, 752], [474.5, 751.8], [443.2, 814.5], [430, 808], [437, 786]];
/** The curved front of the balconies towards the square. */
const CURVE: P[] = [[429, 724.5], [433, 731], [440, 735], [451, 738.5], [461, 742.5], [470, 748.5]];
const atrium = (back: number): P[] => [Q(42, 28), ...CURVE.map(([x, y], i): P => (i && i < CURVE.length - 1 ? [x - back * 0.45, y + back * 0.9] : [x - back * 0.45, y + back * 0.6])), [446, 752], [437, 786], [411, 771], [393.4, 755.6]];

/** A box lying along a front that looks down the screen: from s0 to s1, `out` metres proud of the line `d` back, between two heights. */
function onFront(s: Stage, s0: number, s1: number, b: number, t: number, o: Parameters<Stage["prism"]>[3], out = 0.25, d = 0) {
  s.box(...Q((s0 + s1) / 2, d - out / 2), FU, s1 - s0, out, Z + b, Z + t, o);
}
/** A name on the front, `size` map pixels to a dot. */
function lettering(s: Stage, text: string, at: number, up: number, size: number, ink: number, ground: number, out = 0.5) {
  const cell = size / PPM, rise = size / PPM / CP, wide = [...text].reduce((n, c) => n + ("MNW".includes(c) ? 6 : c === "I" || c === " " ? 2 : 4), -1) * cell + 1.2;
  onFront(s, at, at + wide, up - 0.25, up + rise * 5 + 0.25, plain(ground, ground, { bright: true, sign: { text, colours: [ink], cell, rise, left: 0.6, up: 0.25 } }), out);
}

function centreShapes(s: Stage) {
  const { prism, box, rod, turn, person, lamp, solar, plant } = s;
  const slab = (p: P[], h: number, t = 0.8, c = WHITE) => prism(p, Z + h, Z + h + t, plain(c, 0xdedcd5));
  const roof = (p: P[], h: number, rc = GRAVEL) => prism(p, Z + h - 1.2, Z + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc });
  const glass = (p: P[], b: number, t: number) => prism(p, Z + b - 1, Z + t, { wall: Wall.GLASS, wc: 0xdfe5e6, rc: GRAVEL });
  // the white panels keep their colour: in the pictures they glare even out of the sun
  const skin = (p: P[], b: number, t: number) => prism(p, Z + b, Z + t, plain(WHITE, GRAVEL, { bright: true }));

  // the wing on Cebesoy Caddesi: shops, a storey of glass, then the white slab with its joints and long windows
  prism(SOUTH, Z - 1, Z + 4.6, { wall: Wall.GLASS, wc: 0x8f9a9e, rc: GRAVEL });
  glass(SOUTH, 4.6, 8.6); skin(SOUTH, 8.6, 20.2); roof(SOUTH, 21);
  for (let h = 10.1; h < 20; h += 1.45) onFront(s, 0, 94.5, h, h + 0.17, plain(JOINT), 0.08);
  const ribbon = (s0: number, s1: number, h: number, t = 1.5) => { onFront(s, s0, s1, h, h + t, { wall: Wall.GLASS, wc: 0x6d7a82, rc: WHITE }, 0.3); onFront(s, s0, s1, h - 0.3, h, plain(WHITE, WHITE, { bright: true }), 0.7); };
  ribbon(1, 30, 10.4, 0.9); ribbon(5, 36, 13.4, 0.9); ribbon(0, 22, 16.4, 0.9); ribbon(63, 92, 12.6, 2.6); ribbon(70, 94.3, 9, 1.8);
  onFront(s, 58, 94.5, 8.2, 9, plain(WHITE, WHITE, { bright: true }), 1.6); onFront(s, 20, 44, 8.2, 8.9, plain(WHITE, WHITE, { bright: true }), 1.2);
  // the red boxes that carry the theatre's sign, the glass between them, the shops' boards
  onFront(s, 33, 45, 0, 8.2, plain(RED), 0.9); onFront(s, 67, 72.5, 4.4, 8.2, plain(RED), 0.6);
  lettering(s, "SEHIR", 35.5, 4.4, 1.5, 0xffffff, RED, 1.05);
  onFront(s, 13, 33, 3.4, 4.5, plain(0xeeeae2), 1); onFront(s, 45, 53, 3.3, 4.5, plain(0x44525e), 1.2); onFront(s, 45.5, 48, 3.5, 4.3, plain(0xe58a2c), 1.3);
  onFront(s, 54, 67, 3.3, 4.6, plain(RED, RED, { neon: 0x8a2420 }), 1.2); onFront(s, 1, 12, 3.4, 4.4, plain(0xc9433a), 0.8);
  lettering(s, "BUYUK SAHNE", 74, 3.2, 1, 0x3a3f46, 0xf4f4f0, 1.3);
  lettering(s, "SEHIR", 46, 15, 1.5, 0x22262c, WHITE); lettering(s, "TIYATROLARI", 46, 11.2, 1.5, 0x22262c, WHITE);
  // the drawn solid at the top of the corner, the theatre's mark
  const mark = (a: number, b: number, c: number, d: number) => rod(Q(a, -0.5), Z + b, Q(c, -0.5), Z + d, 0.13, 0x3a4048);
  for (const [a, b, c, d] of [[85, 19.6, 90, 18.6], [90, 18.6, 91.5, 15], [91.5, 15, 88, 12.8], [88, 12.8, 85.5, 16], [85.5, 16, 85, 19.6], [85, 19.6, 88, 16.6], [88, 16.6, 90, 18.6], [88, 16.6, 88, 12.8], [88, 16.6, 85.5, 16], [88, 16.6, 91.5, 15]]) mark(a, b, c, d);
  // the north-west end runs out to a point over the steps
  prism([Q(-6, 1.5), Q(1, -0.3), Q(1, 13), Q(-3, 9)], Z + 9, Z + 20.6, plain(WHITE, GRAVEL));
  for (const h of [11, 14.5, 17.6]) prism([Q(-6.2, 1.4), Q(1.1, -0.5), Q(1.1, 0.4), Q(-6, 1.9)], Z + h, Z + h + 0.8, plain(DARK, DARK));
  // the south-east corner: glass to the top floor on both faces
  for (const [h, t] of [[0, 4.4], [5, 8.2], [9.2, 11.8]] as const) prism([Q(84, -0.6), Q(95, -0.6), [438.2, 726], [434, 727]], Z + h - (h ? 0 : 1), Z + t, { wall: Wall.GLASS, wc: 0xdfe5e6, rc: WHITE });
  for (const h of [4.4, 8.2, 11.8]) slab([Q(83, -1.2), Q(96, -1.2), [439.4, 726.2], [433, 728]], h, 0.6);

  // the two wings behind, lower, their ends towards the square banded red and white
  prism(NORTH, Z - 1, Z + 4.6, { wall: Wall.GLASS, wc: 0x8f9a9e, rc: GRAVEL }); skin(NORTH, 4.6, 17.4); roof(NORTH, 18.2);
  prism(EAST, Z - 1, Z + 4.4, { wall: Wall.GLASS, wc: 0x8f9a9e, rc: GRAVEL });
  prism(EAST, Z + 4.4, Z + 5.6, plain(RED)); glass(EAST, 5.6, 9); slab(EAST, 9); glass(EAST, 9.8, 13); skin(EAST, 13, 16.2); roof(EAST, 17);
  for (const h of [13.9, 15.3]) box(460.2, 751.75, [1, 0], 27, 0.12, Z + h, Z + h + 0.17, plain(JOINT));

  // the atrium's front: three storeys of curved balconies, each set back, a red band under the second
  const lower = atrium(0), upper = atrium(5.5), top = atrium(11);
  glass(lower, 0, 4.6); slab(lower, 4.6, 0.9);
  glass(atrium(1.6), 5.5, 9.2); prism(atrium(0.6), Z + 9.2, Z + 9.8, plain(RED)); slab(lower, 9.8, 0.9);
  glass(upper, 10.7, 13.8); slab(upper, 13.8, 0.9); roof(upper, 14.8, 0xa8a29a);
  for (let k = 0; k < 4; k++) prism(atrium(7.5 + k * 1.2), Z + 14.6, Z + 15.2 + k * 0.45, plain(0xe4e2dc, k % 2 ? 0xd0cdc6 : 0xe9e7e2));
  roof(top, 16.8, 0x9a938a);
  for (const [i, q] of CURVE.entries()) if (i && i < CURVE.length - 1) turn(q[0] - 0.4, q[1] + 1.2, [[Z, 0.35], [Z + 9.4, 0.35]], 0xd7d9d6);
  bandName(s);

  // the broad stair down to the square
  for (let k = 0; k < 9; k++) { const out = (8 - k) * 1.15, p: P[] = [[431, 728], ...CURVE.slice(1, 5).map(([x, y]): P => [x + out * 0.5, y - out]), [462, 744.5], [446, 741], [436, 735]]; prism(p, Z - 0.5, Z + 0.5 * (k + 1), plain(0xd8d4ca, k % 2 ? 0xdedbd3 : 0xcbc7bd)); }

  // the sawtooth of white strips over the hall, and the glass roof beside it
  const strips: [P, P][] = [[[402.4, 759], [434.8, 774]], [[404.3, 754.7], [436.2, 770.6]], [[406.7, 750.9], [438.2, 766.7]], [[413.6, 749.4], [440.6, 762.8]], [[420.8, 748.4], [442.5, 759.4]], [[428.6, 747.4], [445.4, 755.6]]];
  for (const [a, b] of strips) { const u = unit(a, b), n: P = [-u[1], u[0]], w = 3.3, p: P[] = [[a[0] - n[0] * w / 2, a[1] - n[1] * w / 2], [b[0] - n[0] * w / 2, b[1] - n[1] * w / 2], [b[0] + n[0] * w / 2, b[1] + n[1] * w / 2], [a[0] + n[0] * w / 2, a[1] + n[1] * w / 2]], rise = 1.7 / w;
    prism(p, Z + 16.8, Z + 19.3, { roof: Roof.SEAM, wc: 0xc9cbc8, rc: 0xf6f6f1, plane: [n[0] * rise, n[1] * rise, Z + 18.4 - rise * (a[0] * n[0] + a[1] * n[1])] }); }
  const pane = (p: P[], h: number) => prism(p, Z + h - 1, Z + h + 0.5, { roof: Roof.SEAM, wc: 0x8fa3aa, rc: 0x8ea9b6, plane: [0.02, 0.1, Z + h - 0.1 * p[0][1] - 0.02 * p[0][0]] });
  pane([[415.5, 744], [430.5, 737.5], [434, 746], [419, 751]], 16.8); pane([[436, 743], [447, 741.5], [455, 747.5], [440, 752]], 15.6);

  // the rust-red fly towers, the plant on the roofs
  const tower = (p: P[], b: number, t: number) => { prism(p, Z + b, Z + t, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: RUST, rc: 0x8a7f75 }); };
  tower([[377.5, 730.5], [390.5, 721.8], [402.8, 738.4], [390, 747]], 20.6, 31); box(389.5, 733, unit([390.5, 721.8], [402.8, 738.4]), 6, 3, Z + 31, Z + 32, plain(0x9aa0a0, 0xb9c0bd));
  tower([[396, 766.7], [407.8, 771.5], [403.6, 784.4], [391.8, 779.6]], 17.8, 27.5);
  tower([[438, 788], [454.5, 766.5], [462, 771], [446, 794]], 16.6, 19.6);
  plant([[437, 788], [456, 757], [468, 752], [448, 796]], Z + 19.6, 8, 81); plant([[449, 757], [470, 753], [462, 768], [452, 766]], Z + 17, 4, 82);
  plant([[396, 760], [412, 770], [438, 785], [441, 806], [400, 787]], Z + 18.2, 7, 83); plant([Q(4, 3), Q(26, 3), Q(26, 12), Q(8, 12)], Z + 21, 6, 84);
  plant([Q(52, 12), Q(84, 8), Q(80, 22), Q(54, 24)], Z + 21, 7, 85); solar([[409, 776], [420, 781], [424, 773], [413, 768]], Z + 18.2, [0.9, 0.43], 2);
  box(...Q(63, 12), FU, 11, 3, Z + 21, Z + 21.35, plain(0x6f8f88, 0x55766f));

  // the stepped white walls at the north-west corner, the shelter and lamps on Cebesoy Caddesi
  for (let k = 0; k < 6; k++) prism([[338 + k * 1.6, 752 + k * 0.4], Q(-1, 1 + k * 0.9), Q(-2, 14), [352 + k, 771 - k * 0.6]], Z - 0.5, Z + 0.55 * (k + 1), plain(k % 2 ? 0xe6e3da : 0xd5d1c7, 0xc9c5bb));
  box(...Q(79, -7), FU, 7, 1.8, Z + 2.5, Z + 2.75, plain(0x4a525a)); for (const e of [76, 79, 82]) rod(Q(e, -7.6), Z, Q(e, -7.6), Z + 2.5, 0.09, 0x4a525a);
  for (let e = 4; e < 96; e += 11.5) { rod(Q(e, -8.6), Z, Q(e, -8.6), Z + 0.8, 0.13, 0xf4f4f0); }
  for (let e = 10; e < 92; e += 23) lamp(Q(e, -7.6), 6.5);
  for (let k = 0; k < 16; k++) person(...Q(3 + hash(k, 91) * 88, -2.5 - hash(k, 92) * 4), k * 17 + 5);
}
/** The name on the curved band towards the square, straight from end to end of its middle. */
function bandName(s: Stage) {
  const a: P = [439, 734], b: P = [465, 744.3], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), cell = 1 / PPM, rise = 1 / PPM / CP;
  s.box((a[0] + b[0]) / 2 + u[1] * 0.45, (a[1] + b[1]) / 2 - u[0] * 0.45, u, l, 0.3, Z + 9.3, Z + 11.6, plain(WHITE, WHITE, { bright: true, sign: { text: "DOGU GARAJI KULTUR MERKEZI", colours: [0x23272e], cell, rise, left: 2.3, up: 0.5 } }));
}

// ---- the museum ---------------------------------------------------------------------------------------------
/** The roof's corners: west, south, east, north. */
const RW: P = [460.4, 671.6], RS: P = [534.8, 623.7], RE: P = [584.5, 655.3], RN: P = [470.4, 728.6];
const ROOF: P[] = [RW, RS, RE, RN];
const PIT: P[] = [[465, 660], [533, 615.5], [589, 654], [586, 659], [541, 690.5], [492, 719], [479, 709], [470.5, 668]];
const HALL: P[] = [[462.2, 671], [470, 666.3], [481, 712], [471.4, 719]];
/** The girder from its masts to the far corner, and its height at either end. */
const LA: P = [466.3, 721.8], LB: P = [541, 629.3], HA = 15.6, HB = 11.6;
const hexagon = ([x, y]: P, r: number): P[] => Array.from({ length: 6 }, (_, k): P => { const a = (k * 60 + 82) * Math.PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const SKY: [number, number, number][] = [[473.2, 704.2, 2.6], [488.2, 702.2, 2.9], [468.6, 695.6, 2.6], [474.4, 692.3, 2.8], [481.8, 690.4, 3.3], [501.9, 687.3, 4.1], [469, 682.8, 2.7], [475.8, 679.1, 3.2], [483.5, 675.4, 3.6], [493.2, 672.2, 4.1], [504.8, 667.6, 3.6], [464.3, 673.6, 2.3], [476.6, 664.9, 2.7], [495.8, 654.3, 3.7], [490.5, 688.3, 2.6]];

function museumShapes(s: Stage) {
  const { prism, box, rod, turn, person, lamp, heightAt } = s;

  // the tombs: cut in the rock, stone chests, stumps of walls, warm lamps among them; glass walks above
  for (let gy = 618; gy < 718; gy += 3.1) for (let gx = 466; gx < 588; gx += 3.4) {
    const k = hash(Math.round(gx * 10), Math.round(gy * 10), 3), x = gx + hash(Math.round(gx), Math.round(gy), 4) * 2, y = gy + hash(Math.round(gx), Math.round(gy), 5) * 2;
    if (!inside(PIT, x, y) || !inside(PIT, x + 1.4, y + 1) || !inside(PIT, x - 1.4, y - 1)) continue;
    const a = hash(Math.round(gx), Math.round(gy), 6) * 0.6 - 0.9, u: P = [Math.cos(a), Math.sin(a)], b = DEEP;
    if (k < 0.3) { box(x, y, u, 2.3, 1.2, b, b + 0.14, plain(0x7d5a44, 0x4a3328)); box(x - u[1] * 0.8, y + u[0] * 0.8, u, 2.4, 0.35, b, b + 0.45, plain(0xbc9a78, 0xd2b394)); }
    else if (k < 0.45) { box(x, y, u, 2, 1, b, b + 0.7, plain(0xc9ae8e, 0xd8c0a0)); box(x, y, u, 2.2, 1.2, b + 0.7, b + 0.85, { roof: Roof.HIP, slope: 0.6, wc: 0xc9ae8e, rc: 0xd9c4a6 }); }
    else if (k < 0.62) box(x, y, u, 3, 0.6, b, b + 0.6 + hash(Math.round(x * 7), 7) * 0.8, plain(0xad8a68, 0xc7a684));
    else if (k < 0.66) box(x, y, u, 0.7, 0.7, b, b + 0.5, plain(0xd9762c, 0xe89438, { neon: 0xff9a38 }));
  }
  const walk3 = (l: P[]) => walk(l, 2.4, 1.2, (x, y, dx, dy) => { box(x, y, [dx, dy], 2.45, 1.5, DEEP + 2, DEEP + 2.2, plain(0xd9dedc, 0xc3dcda)); for (const e of [-0.75, 0.75]) box(x - dy * e, y + dx * e, [dx, dy], 2.45, 0.1, DEEP + 2.2, DEEP + 3, plain(0xeef4f2, 0xeef4f2, { airy: true })); });
  walk3([[472, 664], [533, 624], [577, 652]]); walk3([[500, 645], [523, 679]]);

  // the white steel that holds the roof: columns out of the pit, struts in a V along the open sides
  const col = (q: P, b = DEEP) => turn(q[0], q[1], [[b, 0.34], [Z + 8.6, 0.34]], STEEL);
  const along = (a: P, b: P, step: number, inset: number, f: (q: P, u: P, k: number) => void) => { const u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = step / 2, k = 0; d < l; d += step, k++) f([a[0] + u[0] * d + n[0] * inset, a[1] + u[1] * d + n[1] * inset], u, k); };
  along(RW, RS, 8.5, 1.6, (q, u, k) => { if (k % 3 !== 2) col(q, DEEP); else for (const e of [-3, 3]) rod(q, DEEP, [q[0] + u[0] * e, q[1] + u[1] * e], Z + 8.5, 0.24, STEEL); });
  along(RS, RE, 7.5, 1.4, (q, u) => { for (const e of [-2.8, 2.8]) rod(q, DEEP, [q[0] + u[0] * e, q[1] + u[1] * e], Z + 8.5, 0.24, STEEL); });
  along(RW, RS, 12, 9, q => { if (inside(PIT, q[0], q[1])) col(q); });
  along(RE, RN, 11, 3, q => col(q, inside(PIT, q[0], q[1]) ? DEEP : Z));
  // the lattice hung under the eaves
  for (const [a, b] of [[RW, RS], [RS, RE]] as const) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.7), at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.1];
    rod(at(0), Z + 6.4, at(1), Z + 6.4, 0.13, STEEL);
    for (let k = 0; k < n; k++) { const p = at(k / n), q = at((k + 0.5) / n), r = at((k + 1) / n); rod(p, Z + 6.4, q, Z + 8.5, 0.09, STEEL); rod(q, Z + 8.5, r, Z + 6.4, 0.09, STEEL); rod(p, Z + 6.4, p, Z + 8.5, 0.09, STEEL); }
  }

  // by night the excavation glows orange along its open sides
  for (const [a, b] of [[RW, RS], [RS, RE]] as const) walk([a, b], 4.2, 2, (x, y, dx, dy) => {
    box(x + dy * 2.6, y - dx * 2.6, [dx, dy], 1.1, 0.4, DEEP, DEEP + 0.4, plain(0x9a6a48, 0xc08a5a, { neon: 0xff9a3c }));
    box(x - dy * 4, y + dx * 4, [dx, dy], 2.6, 0.3, DEEP, DEEP + 1, plain(0x8a5a40, 0xa8704a, { neon: 0xe8823a }));
  });

  // the museum hall under the western end, glazed to the square
  prism(HALL, Z - 1, Z + 6.4, { wall: Wall.GLASS, wc: 0xe9ebea, rc: 0x9aa09d });
  // the folds of the hoods carry on between them as darker and lighter lozenges
  for (const [i, [x, y]] of [[475, 697.5], [484, 696], [470, 688.5], [479, 685], [488.5, 681], [497, 678], [486, 668], [496.5, 662], [507, 677], [481, 659], [489, 660], [501, 660], [513, 673.5], [468.5, 699], [497, 695]].entries()) prism([[x - 4, y], [x, y - 2.4], [x + 4, y], [x, y + 2.4]], Z + 9.8, Z + 10, plain(0xa9aeab, i % 2 ? 0xa7acaa : 0xcdd0cc));
  // the roof: a deep white edge, grey standing seam inside it, folds towards the far end
  prism(ROOF, Z + 8.4, Z + 9.7, plain(WHITE, 0xf6f6f2, { bright: true }));
  const inner: P[] = [[462.8, 671.6], [534.6, 625.7], [581.8, 655.2], [471.2, 725.8]];
  prism(inner, Z + 9.5, Z + 9.9, { roof: Roof.METAL, wc: 0xbfc2be, rc: 0xbabeba });
  const sheet = (p: P[], c: number, h = 9.95) => prism(p, Z + 9.8, Z + h, { roof: Roof.METAL, wc: c, rc: c });
  sheet([[524.9, 692.3], [515.4, 638.1], [531.5, 650.4], [537.3, 684]], 0xa3a8a6); sheet([[546, 640.5], [580.5, 654.8], [566, 664], [540, 647]], 0xa7aba8); sheet([[501.5, 704], [515.5, 697.5], [524, 691.5], [512, 660], [505, 690]], 0xc9ccc8, 10);
  sheet([[515.8, 638.6], [534.4, 626.6], [546, 634.4], [531.6, 650]], 0xc6c9c5, 10);
  prism(hexagon([561.5, 664.8], 7), Z + 9.8, Z + 10.5, { roof: Roof.METAL, wc: 0xd8dad6, rc: 0xaeb2af });
  // the skylights: a folded metal hood on six sides, a white collar, dark glass in it
  for (const [i, [x, y, r]] of SKY.entries()) {
    const q: P = [x, y];
    prism(hexagon(q, r * 1.6), Z + 9.8, Z + 10.4, plain(0x787e7d, 0x969b99)); prism(hexagon(q, r * 1.3), Z + 10.3, Z + 11.1, plain(0x8a908e, 0xb3b7b5));
    prism(hexagon(q, r * 1.05), Z + 11.1, Z + 12, plain(0xe4e7e4, 0xfbfbf8));
    prism(hexagon(q, r * 1.05 - 0.65), Z + 12, Z + 12.05, plain(0x66737a, i % 4 === 1 ? 0x7b8a92 : 0x64727b, i % 3 === 0 ? { neon: 0xc9a46a } : {}));
  }
  // the long girder: two white chords with rungs between, on posts, high over its masts at the west and sinking eastwards
  const u = unit(LA, LB), n: P = [-u[1], u[0]], len = Math.hypot(LB[0] - LA[0], LB[1] - LA[1]);
  const at = (d: number, e: number): P => [LA[0] + u[0] * d + n[0] * e, LA[1] + u[1] * d + n[1] * e], hgt = (d: number) => Z + HA + (HB - HA) * (d / len);
  for (const e of [-1.9, 1.9]) { rod(at(-0.5, e), hgt(0), at(len, e), hgt(len), 0.3, STEEL); rod(at(0, e), hgt(0) - 1.2, at(len, e), hgt(len) - 1, 0.16, STEEL); }
  for (let d = 0; d <= len; d += 3.2) { rod(at(d, -1.9), hgt(d), at(d, 1.9), hgt(d), 0.2, STEEL); for (const e of [-1.9, 1.9]) { rod(at(d, e), Z + 9.8, at(d, e), hgt(d), 0.12, STEEL); if (d + 3.2 <= len) rod(at(d, e), hgt(d) - 1.2, at(d + 1.6, e), hgt(d + 1.6), 0.08, STEEL); } }
  for (const [d, e] of [[0, -1.9], [0, 1.9], [2.2, -2.3], [2.2, 2.3], [4.6, -1.9], [4.6, 1.9], [7, -2.1], [7, 2.1]]) rod(at(d, e), Z - 0.4, at(d, e), hgt(d) + 0.4, 0.3, STEEL);
  for (let d = 9; d < 22; d += 2.6) for (const e of [-1.9, 1.9]) rod(at(d, e), Z + 9.8, at(d, e), hgt(d), 0.2, STEEL);

  // the name on the eaves over the square
  const d = unit(RW, RS), text = "NEKROPOL MUZESI", cell = 1.5 / PPM, rise = 1.5 / PPM / CP, w = text.length * 4 * cell + 0.6, from = 1.5 + w / 2;
  box(RW[0] + d[0] * from + d[1] * 0.5, RW[1] + d[1] * from - d[0] * 0.5, d, w, 0.3, Z + 6.9, Z + 9.9, plain(0xfbfbf8, 0xfbfbf8, { bright: true, sign: { text, colours: [0x222a35], cell, rise, left: 0.6, up: 0.35 } }));

  // the two lanterns of glass on the square, which light what lies under it
  const low: P[] = [[451.5, 687.5], [461.5, 681.5], [466.3, 689.3], [456.3, 695.3]];
  prism(low, Z - 0.3, Z + 0.8, plain(0x5b6167, 0x6d757b)); prism(low, Z + 0.8, Z + 1.6, { roof: Roof.PYRAMID, slope: 0.75, wc: 0xc9d6da, rc: 0xa9c4d0, neon: 0x7f98a8 });
  turn(451.8, 676, [[Z - 0.3, 3.7], [Z + 0.6, 3.7]], 0x5b6167);
  turn(451.8, 676, [[Z + 0.6, 3.4], [Z + 7, 2.1], [Z + 7.2, 2.35], [Z + 7.6, 0.2]], 0x93b4b2);
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39; rod([451.8 + Math.cos(a) * 3.45, 676 + Math.sin(a) * 3.45], Z + 0.6, [451.8 + Math.cos(a) * 2.15, 676 + Math.sin(a) * 2.15], Z + 7.1, 0.13, STEEL); }
  for (const h of [2.6, 4.8]) for (let k = 0; k < 8; k++) { const r = 3.45 - ((h - 0.6) / 4.9), a = k * 0.785 + 0.39, b = a + 0.785; rod([451.8 + Math.cos(a) * r, 676 + Math.sin(a) * r], Z + h, [451.8 + Math.cos(b) * r, 676 + Math.sin(b) * r], Z + h, 0.09, STEEL); }

  // glass rails round the excavation, lamps and people on the square
  const rails: P[] = [[465, 660.6], [533, 615.3], [589.4, 653.6], [585.8, 659.6], [541.5, 691.2], [492.5, 719.8]];
  walk(rails, 2, 1, (x, y, dx, dy) => { const g = Math.max(heightAt(x, y), Z); box(x, y, [dx, dy], 2.05, 0.14, g - 0.4, g + 1.05, plain(0xaed0d2, 0xf4f4f0, { airy: true })); rod([x, y], g, [x, y], g + 1.15, 0.07, 0xd9dcdb); });
  for (const q of [[446, 683], [455, 699], [458, 721], [446, 667]] as P[]) lamp(q, 6.5);
  for (let k = 0; k < 26; k++) { const x = 440 + hash(k, 95) * 26, y = 668 + hash(k, 96) * 62; if (s.clear(x, y, 0.6) && !inside(PIT, x, y)) person(x, y, k * 13 + 3); }
}

// ---- the grounds ----------------------------------------------------------------------------------------------
const CENTRE_ZONE: P[] = [[321, 757], [322, 740], [447, 662], [465, 745], [482, 757], [455, 822], [440, 828], [326, 775]];
const MUSEUM_ZONE: P[] = [[447, 662], [535, 613], [590, 652], [597, 664], [545, 706], [515, 724], [494, 737], [474, 747], [465, 745]];
/** The square's pale slabs, laid out in six-cornered fields. */
function square(paint: (p: P[], c: number, only?: (o: number) => boolean) => void, plaza: P[]) {
  const R = 5.6, only = (o: number) => o === C.PLAZA;
  paint(plaza, C.PLAZA);
  for (let j = -2; j < 16; j++) for (let i = -2; i < 9; i++) {
    const x = 420 + i * R * 1.732 + (j & 1) * R * 0.866, y = 650 + j * R * 1.5, h = hexagon([x, y], R);
    for (const k of [0, 1, 2]) if (inside(plaza, h[k][0], h[k][1])) for (const q of thick([h[k], h[k + 1]], 0.45)) paint(q, C.PARKING, only);
  }
}

export const doguGaraji: Resort = {
  name: "Doğu Garajı Kültür ve Ticaret Merkezi", zone: CENTRE_ZONE,
  // the ground climbs to the tram street behind: only the building and the square are levelled, the rest ramps down to them
  decks: [{ p: [[336, 746], [447, 662], [465, 745], [476, 751], [445, 817], [380, 787], [345, 764]], z: Z, out: 10 }],
  ground(g) {
    g.paint(CENTRE_ZONE, C.PAVE);
    square(g.paint, [[429, 675], [447, 663], [465, 745], [482, 757], [472, 775], [462, 752], [430, 722]]);
    g.way([Q(-4, -8.4), Q(96, -8.4)], 1.6, C.SIDEWALK);
    g.way([[456, 820], [480, 772]], 7, C.PAVERS);
  },
  shapes: centreShapes,
  tree: (x, y) => (y > 778 && x < 440 && !inside(NORTH, x, y) ? "leaf" : null),
};

export const nekropol: Resort = {
  name: "Antalya Nekropol Müzesi", zone: MUSEUM_ZONE,
  decks: [{ p: MUSEUM_ZONE, z: Z, out: 2 }],
  // cars aslant along the street behind
  lots: [{ l: [[505, 719.5], [582, 670.5]], full: 0.85 }],
  ground(g) {
    square(g.paint, MUSEUM_ZONE);
    g.way([[476, 737.5], [590, 664]], 6, C.PAVE);
    g.level(PIT, DEEP, 0.6);
    g.paint(PIT, C.SOIL);
    const soil = (o: number) => o === C.SOIL || o === C.CLAY || o === C.EARTH;
    for (let k = 0; k < 220; k++) { const x = 468 + hash(k, 11) * 118, y = 618 + hash(k, 12) * 98, r = 0.8 + hash(k, 13) * 2.2; if (inside(PIT, x, y)) g.paint(hexagon([x, y], r), k % 3 === 0 ? C.EARTH : k % 7 === 1 ? C.SOIL : C.CLAY, soil); }
  },
  shapes(s) {
    museumShapes(s);
    for (let k = 0; k < 24; k++) s.tree([479 + k * 4.5, 732.2 - k * 2.9], 1.6 + hash(k, 41) * 0.7, "leaf", 500 + k);
    s.tree([588, 668], 4.2, "leaf", 540);
  },
  // the trees behind are set out above
  tree: () => null,
};
