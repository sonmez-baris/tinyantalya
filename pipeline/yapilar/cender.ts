// Cender Hotel on the cliff road at Işıklar: a tall crescent of rooms round a turquoise pool, its hollow side to the sea and hung with
// rows of rounded white balconies, a yellow line along the top, the name on the roof; at the north end round turrets stepping down;
// in front two low drums with arched windows, a white steel stair, the flags at the door and a tiled round kiosk by the road.
// Plan from the 2026 satellite picture, fronts from Street View September 2024 and hotel photographs.
import { CP, type P } from "../geo.ts";
import { hash } from "../grid.ts";
import { arc, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The middle of the crescent and of its pool; its two faces, and the angles it spans. */
const O: P = [1064.5, -545], R1 = 23.6, R2 = 33, A0 = 86, A1 = 197;
const POOL: P = [1064, -544], SMALL: P = [1084.4, -551], SOUTH: P = [1059.8, -566], NORTH: P = [1079, -531.5], KIOSK: P = [1098.5, -534.5];
const WHITE = 0xf6f3ea, CREAM = 0xeee6d2, YELLOW = 0xe6bc45, ROOF = 0xd6c3ac, GLASS = 0x34434f;

/** A piece of a ring, from radius r0 to r1. */
const sector = (r0: number, r1: number, a0: number, a1: number, n: number): P[] => [...arc(O, r1, a0, a1, n), ...arc(O, r0, a1, a0, n)];
const polar = (c: P, r: number, a: number): P => [c[0] + Math.cos((a * Math.PI) / 180) * r, c[1] + Math.sin((a * Math.PI) / 180) * r];

function shapes(s: Stage) {
  const { box, prism, heightAt, plain, rod, person, car, turn, palm, parasol, table, lounger, lamp, add } = s;
  const g = heightAt(...O), H = 3.05, floors = 11, base = g + 4.4, T = base + floors * H;
  /** Boxes round a drum where one can see them: `n` to the whole way, standing on the face. */
  const round = (c: P, r: number, n: number, z0: number, z1: number, w: number, o: Parameters<typeof box>[7], shift = 0) => { for (let k = 0; k < n; k++) { const a = ((k + shift) * 360) / n, q = polar(c, r, a); if (Math.sin((a * Math.PI) / 180) < 0.45) box(q[0], q[1], [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], w, 0.24, z0, z1, o); } };

  // ---- the crescent: rows of dark glass behind white, a beige roof
  prism(sector(R1, R2, A0, A1, 30), g - 1.5, T, { wall: Wall.RIBBON, wc: WHITE, rc: ROOF, roof: Roof.PLAIN, floor: H, bright: true });
  // a rounded balcony to every room on the hollow face, a fin between each two
  const bays = 19, step = (A1 - A0 - 4) / bays;
  for (let k = 0; k < bays; k++) {
    const a = A0 + 2 + step * (k + 0.5), half = step * 0.42, p = [polar(O, R1 + 0.1, a - half), polar(O, R1 + 0.1, a + half), polar(O, R1 - 0.9, a + half * 0.62), polar(O, R1 - 1.35, a), polar(O, R1 - 0.9, a - half * 0.62)];
    for (let f = 0; f < floors; f++) {
      const z = base + f * H;
      prism(p, z - 0.15, z + 1.1, { wall: Wall.PLAIN, wc: f % 2 ? WHITE : CREAM, rc: 0xc9b9a0, roof: Roof.PLAIN, bright: true });
      if (hash(k, f, 3901) < 0.24) { const q = polar(O, R1 - 0.05, a); box(q[0], q[1], [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 1.3, 0.2, z + 1.2, z + 2.4, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a })); }
    }
    const e = polar(O, R1 - 0.3, a - step / 2); box(e[0], e[1], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], 0.7, 0.35, g, T, plain(CREAM));
  }
  // the yellow line along the top, and down both horns
  prism(sector(R1 - 1.1, R1 + 0.7, A0, A1, 30), T, T + 1.15, plain(YELLOW, 0xefcb5e, { neon: 0xffc24a }));
  prism(sector(R2 - 0.5, R2, A0, A1, 30), T, T + 0.7, plain(WHITE));
  for (const a of [A0 + 0.8, A1 - 0.8]) { const q = polar(O, R1 - 0.9, a); box(q[0], q[1], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], 1, 1.2, g, T + 1.2, plain(YELLOW, 0xefcb5e)); }
  // the round stair tower at the south horn, with its little crown
  { const c = polar(O, (R1 + R2) / 2, A1 + 3.5); turn(...c, [[g - 1, 4.3], [T + 1.6, 4.3]], 0xe9e4d8); for (let f = 0; f < floors; f++) round(c, 4.32, 14, base + f * H + 0.9, base + f * H + 2.3, 0.9, plain(GLASS)); turn(...c, [[T + 1.6, 4.6], [T + 2.2, 4.6]], YELLOW); turn(...c, [[T + 2.2, 3], [T + 4.2, 3], [T + 4.5, 0.4]], WHITE); }
  // the grey shaft behind, over the roof
  { const c: P = [1046, -515]; turn(...c, [[g - 1, 3.6], [T + 5, 3.6]], 0xb9b7b0); turn(...c, [[T + 5, 3.9], [T + 5.6, 3.9]], 0x8f9194); }
  // solar panels in three fields on the roof, the lift houses
  for (const [a0, a1] of [[97, 122], [131, 160], [170, 192]]) for (const r of [26.4, 28.6, 30.8]) for (let a = a0; a <= a1; a += (2.4 / r) * 57.3) { const q = polar(O, r, a); box(q[0], q[1], [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 2.2, 1.4, T + 0.25, T + 0.65, plain(0x8d979c, 0x2b3a55)); }
  for (const a of [126, 165]) { const q = polar(O, 29, a); box(q[0], q[1], [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 4.4, 3.6, T, T + 2.2, plain(WHITE, ROOF)); }
  // the name on the roof, over the middle
  { const q = polar(O, R1 + 2.6, 128), cell = 0.55, rise = cell / CP, text = "CENDER", l = (wide(text) + 3) * cell; box(q[0], q[1], [1, 0], l, 0.5, T + 1.2, T + 1.2 + rise * 6.6, plain(WHITE, WHITE, { sign: { text, colours: [0x1f6fb0], cell, rise, left: cell * 1.5, up: rise * 0.8 }, bright: true })); }

  // ---- the low wing inside the crescent, glazed to the pool, with a pink-beige roof
  prism(sector(19.2, R1, 92, 188, 24), g - 1, g + 3.9, { wall: Wall.GLASS, wc: 0x3d5566, rc: 0xd8b8a0, roof: Roof.PLAIN, floor: 3.9 });
  prism(sector(18.8, 19.8, 92, 188, 24), g + 3.9, g + 4.4, plain(WHITE));
  for (let a = 94; a < 188; a += 7.5) { const q = polar(O, 19.15, a); box(q[0], q[1], [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 0.4, 0.3, g, g + 3.9, plain(WHITE)); }

  // ---- the turrets that step down from the north horn
  for (const [c, r, n] of [[[1069.6, -515.4], 4.4, 11], [[1074.6, -517.8], 4, 9], [[1079, -521.8], 3.8, 7], [[1081, -526], 3.4, 5]] as [P, number, number][]) {
    const top = base + n * H - 1;
    prism(arc(c, r, 0, 345, 16), g - 1.5, top, { wall: Wall.RIBBON, wc: WHITE, rc: ROOF, roof: Roof.PLAIN, floor: H, bright: true });
    for (let f = 1; f < n; f++) turn(...c, [[base + f * H - 1.15, r + 0.35], [base + f * H - 0.55, r + 0.35]], WHITE);
    turn(...c, [[top, r + 0.45], [top + 0.8, r + 0.45]], WHITE); turn(...c, [[top + 0.8, r - 0.4], [top + 0.9, r - 0.4]], 0xc99c86);
  }

  // ---- the two drums in front, a row of arched windows round each
  for (const [c, r, h] of [[NORTH, 9.6, 12.4], [SOUTH, 11.6, 9.4]] as [P, number, number][]) {
    const t = g + h, arches = t - 4.2;
    prism(arc(c, r - 0.7, 0, 351, 40), g - 1.5, g + 3.6, { wall: Wall.GLASS, wc: 0x34495a, rc: ROOF, roof: Roof.PLAIN, floor: 3.6 });
    round(c, r - 0.3, 20, g - 0.3, g + 3.6, 0.45, plain(WHITE));
    prism(arc(c, r, 0, 351, 40), g + 3.6, t, { wall: Wall.PLAIN, wc: CREAM, rc: 0xd9c3a8, roof: Roof.PLAIN, bright: true });
    turn(...c, [[g + 3.6, r + 0.4], [g + 4.3, r + 0.4]], WHITE);
    if (h > 10) round(c, r + 0.04, 44, g + 5, g + 6.6, 1.05, plain(GLASS));
    const n = Math.round(r * 2.6);
    round(c, r + 0.05, n, arches, arches + 1.5, 1.5, plain(0x3f5567)); round(c, r + 0.05, n, arches + 1.5, arches + 2, 1.15, plain(0x3f5567)); round(c, r + 0.05, n, arches + 2, arches + 2.35, 0.6, plain(0x3f5567));
    turn(...c, [[t, r + 0.35], [t + 0.9, r + 0.35]], WHITE); turn(...c, [[t + 0.9, r - 0.3], [t + 0.95, r - 0.3]], 0xd9c7ae);
  }
  // the northern drum's roof is cut in petals, a smaller round one upon it
  { const t = g + 13.35, c: P = [NORTH[0] - 2.2, NORTH[1] + 0.8]; turn(...c, [[t - 0.1, 3.4], [t + 0.9, 3.4]], 0xd9c3a8); turn(...c, [[t + 0.9, 3.7], [t + 1.2, 3.7]], WHITE);
    for (const a of [200, 250, 300, 350, 40]) { const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; box(NORTH[0] + u[0] * 5.4, NORTH[1] + u[1] * 5.4, u, 7.6, 0.3, t - 0.1, t + 0.25, plain(WHITE)); }
    for (const a of [275, 325, 15]) turn(...polar(NORTH, 8.2, a), [[t - 0.2, 2], [t + 0.55, 2]], 0xc9ab92); }
  prism(arc([1045, -574], 3, 0, 330, 12), g - 1.5, g + 4, { wall: Wall.PLAIN, wc: CREAM, rc: 0xd9c3a8, roof: Roof.PLAIN });

  // ---- the white steel stair outside the north end
  { const x = 1076.5, y = -508.5; for (const e of [-2.4, 0, 2.4]) for (const f of [-1.8, 1.8]) rod([x + e, y + f], g - 0.3, [x + e, y + f], T + 1, 0.11, 0xf4f4f0); for (let z = g + 3; z < T + 1; z += H) { box(x, y, [1, 0], 5, 3.8, z, z + 0.18, plain(0xe9ebea, 0xd3d8da, { airy: true })); rod([x - 2.4, y - 1.8], z - H, [x + 2.4, y - 1.8], z, 0.09, 0xf4f4f0); rod([x + 2.4, y - 1.8], z - H, [x - 2.4, y - 1.8], z, 0.09, 0xf4f4f0); } }

  // ---- the pool: the rock with its figure in the middle, the little round one, chairs, tables and sunshades
  turn(...POOL, [[g - 0.4, 1.5], [g + 0.5, 1.3], [g + 1.1, 0.8]], 0x8a7e6c); turn(...POOL, [[g + 1.1, 0.35], [g + 2.4, 0.25], [g + 2.7, 0.45], [g + 3, 0.1]], 0x6d5f4c);
  for (let k = 0; k < 5; k++) rod(polar(POOL, 1.6, k * 72), g + 0.1, polar(POOL, 3, k * 72), g + 1.3, 0.09, 0xe2f7fb);
  turn(...SMALL, [[g, 0.5], [g + 1.3, 0.12]], 0xe2f7fb);
  for (const [k, a] of [95, 112, 150, 166].entries()) { const q = polar(POOL, 12.4, a); table(q, 0xf4f4f0, k * 1.7, 0x4b4038); }
  for (let k = 0; k < 8; k++) { const q: P = [1075.5 + (k % 4) * 2.5, -538.6 - Math.floor(k / 4) * 3.4 - (k % 4)]; lounger(q, [0.3, -0.95]); if (k % 2) parasol([q[0] + 1.1, q[1] + 0.6], 0xf4f1ea, 1.3); }
  for (let k = 0; k < 7; k++) lounger(polar(POOL, 11.2, 296 + k * 8), [-0.5, 0.86]);
  for (let k = 0; k < 24; k++) { const q = polar(POOL, 9.6 + hash(k, 3902) * 4.5, 20 - hash(k, 3903) * 210); person(q[0], q[1], 39000 + k); }

  // ---- the round kiosk by the road, its tiled cap and lantern
  { const z = heightAt(...KIOSK); for (let k = 0; k < 8; k++) { const q = polar(KIOSK, 4.6, k * 45 + 22); rod(q, z - 0.3, q, z + 3.2, 0.2, 0xf4f1ea); } turn(...KIOSK, [[z - 0.3, 3], [z + 1, 3]], 0xd9c7ae); prism(arc(KIOSK, 5.9, 22.5, 337.5, 7), z + 3, z + 3.5, { roof: Roof.PYRAMID, slope: 0.55, wc: 0xa8503a, rc: 0xb4593c }); turn(...KIOSK, [[z + 6.4, 0.9], [z + 7.3, 0.9], [z + 7.9, 0.1]], 0x5a4438); }

  // ---- the door to the north: the black upright with the name, the flags, the little fountain, cars
  { const q: P = [1062.5, -497], z = heightAt(...q); box(q[0], q[1], [1, 0], 1.6, 0.6, z - 0.3, z + 9, plain(0x23282c, 0x2d3238)); for (const [k, ch] of [..."CENDER"].entries()) box(q[0], q[1] - 0.34, [1, 0], 0.9, 0.08, z + 7.6 - k * 1.3, z + 8.7 - k * 1.3, plain(0x23282c, 0x23282c, { sign: { text: ch, colours: [0xf4f4f0], cell: 0.3, rise: 0.22, left: 0, up: 0 }, bright: true })); }
  s.flags([[1048, -502.5], [1058, -493]], 8, [0xf4f4f0, 0xd8352c, 0x2f5f9e, 0xf0c33c, 0x3f8a52, 0xf4f4f0]);
  s.fountain([1061.5, -492.5], 1.8);
  for (const [x, y, ux, uy, seed] of [[1032.6, -522, 0.7, 0.71, 1], [1029.5, -527, 0.7, 0.71, 2], [1027, -538, 0.1, 1, 3], [1027.6, -545, 0.1, 1, 4], [1038, -511, 0.7, 0.71, 5]] as number[][]) car(x, y, [ux, uy], 3910 + seed);
  car(1068, -498, [0.8, -0.6], 3920, 0xf0c33c);

  // ---- palms round the garden and along the road, lamps by the pool
  for (const [i, [x, y]] of [[1094, -522], [1096.5, -527], [1104, -531], [1104.5, -543], [1097, -549], [1092, -556], [1088, -561], [1083, -566], [1078.5, -572], [1074, -578], [1066, -584], [1058, -586], [1091, -546], [1050, -495], [1044, -500], [1086, -509], [1092, -514]].entries()) palm([x, y], 7.5 + hash(i, 3904) * 4.5, 3950 + i);
  for (const a of [292, 330, 8, 122, 176]) lamp(polar(POOL, 14.5, a), 3.4);
  add({ k: "lamp", x: 1052, y: -497, b: heightAt(1052, -497), h: 4.2, warm: true });
}

export const cender: Resort = {
  name: "Cender Hotel",
  zone: [[1056, -485], [1090, -503], [1114, -524], [1111, -546], [1092, -572], [1070, -590], [1050, -588], [1037, -578], [1023, -549], [1020, -524], [1040, -504]],
  pools: [{ p: arc(POOL, 8.4, 0, 350, 36), rim: 0.8 }, { p: arc(SMALL, 2.5, 0, 340, 18), c: C.AZURE, rim: 0.6, bathers: false }],
  edges: [{ l: [[1110, -541], [1092, -569], [1071, -588], [1052, -587]], kind: "hedge", h: 1.4, w: 1.6 }, { l: [[1038, -578], [1024, -549], [1021, -524], [1039, -507]], kind: "fence", h: 2 }],
  ground(gr) {
    gr.paint(this.zone, C.PAVE);
    gr.paint([[1038, -578], [1024, -549], [1021, -524], [1040, -506], [1036, -540], [1040, -568]], C.PARKING);
    gr.paint([[1108, -541], [1090, -569], [1070, -587], [1052, -586], [1066, -578], [1084, -563], [1092, -551], [1096, -543]], C.LAWN);
    gr.paint([[1083, -505], [1090, -508], [1108, -522], [1096, -527], [1087, -519]], C.LAWN);
    gr.paint(arc(POOL, 22, 0, 350, 40), C.MARBLE);
    gr.ring(arc(POOL, 9.8, 0, 350, 36), 1.4, C.FLAGS);
  },
  shapes,
  tree: () => null,
};
