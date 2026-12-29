// Antalya's police headquarters on Anadolu Caddesi: a long travertine base along the avenue with sunken green courts, pale blue
// plant roofs and glass pyramids, three eight-storey slabs standing square to it, each ending in two stone pylons round a strip
// of blue glass under a white roof frame, a five-storey wing to the north-west with the name on stone, and car parks of white vans.
// Plan off satellite images of 2026; looks from the design drawings (2017), a Street View panorama (Sep 2022) and press photographs (2025).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** The base's own axes, from its northern corner: `a` metres along the avenue to the south-east, `b` metres from it into the grounds. */
const O: P = [-5619, -2266], A: P = [0.648, -0.762], B: P = [-0.762, -0.648];
const at = (a: number, b: number): P => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
const quad = (a0: number, a1: number, b0: number, b1: number): P[] => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);

const TRAVERTINE = 0xcdbc9f, PALE = 0xd9cbb0, CREAM = 0xe8dcc0, WHITE = 0xf4f1e8, ROOF = 0xd6cbb8, SHEET = 0xb3c4d6, GOLD = 0xf3d27c, BLUE = 0x1f3566;
/** The three slabs: along the avenue from, to; how far into the grounds they end. */
const SLABS: [number, number, number][] = [[34.5, 56.5, 95], [78.5, 101.5, 102], [119, 142, 94]];
/** The sunken courts in the base. */
const COURTS: [number, number][] = [[57, 78], [94, 105.5], [122.5, 133.5]];

const zone = ccw([at(-72, -27), at(60, -27), at(180, -25), at(189, -16), at(189, 90), at(176, 122), at(110, 136), at(0, 134), at(-52, 110), at(-96, 66), at(-92, 8)]);
const garden = quad(20, 190, 130, 150), westGarden = ccw([at(-96, 66), at(-42, 62), at(-6, 64), at(20, 118), at(20, 136), at(0, 134), at(-52, 110)]);

export const emniyet: Resort = {
  name: "Antalya Il Emniyet Mudurlugu", zone,
  decks: [{ p: quad(-44, 150, -6, 108), out: 8 }],
  lamps: [[at(-60, -24), at(176, -22)], [at(-50, -12), at(52, -11)], [at(76, -11), at(176, -10)], [at(20, 117), at(180, 108)], [at(-46, 68), at(-10, 66), at(16, 108)], [at(68, 62), at(68, 100)], [at(110, 62), at(110, 100)], [at(184, -8), at(184, 80)], [at(153, 6), at(153, 76)]],
  // the finder takes the slabs' long shadows for crowns: nothing grows among them but what is planted by hand
  tree: (x, y, r, k) => (inside(quad(-42, 150, -12, 108), x, y) || inside(arc(at(-78, 30), 24, 0, 340, 18), x, y) ? null : r < 1.6 ? "bush" : k < 0.3 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.GRAVEL);
    // the avenue side: planted strips under the base, the inner road, the bays along the fence
    paint(quad(-6, 176, -23, -10), C.PAVERS);
    for (let a = 4; a < 140; a += 26) paint(quad(a, a + 18, -8.5, -6), C.LAWN);
    paint(quad(-70, -54, -26, -2), C.LAWN); paint(quad(-36, -22, 12, 30), C.LAWN);
    // the car parks: between the slabs, behind their ends, and at the south-eastern corner
    for (const p of [quad(0, 33, 58, 104), quad(58, 77, 58, 98), quad(103, 117, 58, 100), quad(150, 184, -14, 62), quad(46, 120, 104, 128)]) paint(p, C.PARKING);
    paint(quad(-52, -6, -23, 10), C.PARKING);   // the yard of vans at the northern corner
    paint(quad(143, 150, -4, 60), C.LAWN); paint(quad(158, 170, 70, 100), C.LAWN); paint(quad(185.5, 188, -10, 86), C.LAWN);
    way([at(-50, 68), at(-10, 66), at(20, 112), at(70, 112), at(178, 106)], 7, C.PAVERS);
    way([at(147, 44), at(172, 52), at(188, 52)], 6, C.PAVERS);
    paint(quad(150, 156, 62, 82), C.ASPHALT);   // the ramp down to the garage
    paint(garden, C.LAWN); paint(westGarden, C.LAWN); way([at(-36, 72), at(-26, 80), at(-24, 92), at(-10, 96), at(2, 106)], 1.6, C.GRAVEL);
    for (const [a0, a1] of COURTS) { paint(quad(a0, a1, 4, 22), C.LAWN); paint(quad(a0 + 2, a1 - 2, 11, 14), C.PLAZA); }
    // the north-western forecourt: the flag laid in the paving, the round drive, its garden
    const f = at(-74, 33), flag = ccw([[f[0] - 9, f[1]], [f[0] - 0.5, f[1] - 9], [f[0] + 9, f[1] - 0.5], [f[0] + 0.5, f[1] + 9]]);
    way(arc(f, 17, 0, 360, 28), 6, C.PAVERS); paint(ccw(flag.map(([x, y]): P => [f[0] + (x - f[0]) * 1.22, f[1] + (y - f[1]) * 1.22])), C.PLAZA); paint(flag, C.CLAY);
    paint(arc([f[0] - 1.6, f[1]], 4.6, 0, 345, 24), C.LINE); paint(arc([f[0] - 0.4, f[1]], 3.7, 0, 345, 24), C.CLAY);
    paint(Array.from({ length: 10 }, (_, k): P => { const t = (k * Math.PI) / 5, r = k % 2 ? 0.9 : 2.3; return [f[0] + 4 + Math.cos(t) * r, f[1] + Math.sin(t) * r]; }), C.LINE);
    paint(quad(-70, -54, -20, 4), C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, canopy, plant, solar, flags, lamp, tree, bush, clear } = s, g = heightAt(...at(70, 40));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(a0, a1, b0, b1), g + z0, g + z1, flat(wc, rc, o));
    // ---- the base: two tall storeys of travertine with long windows, built in pieces round its courts
    const stone: Partial<Prism> = { wall: Wall.SLOTS, wc: TRAVERTINE, rc: ROOF, roof: Roof.FLAT, floor: 4.7 };
    const H = 9.6, piece = (a0: number, a1: number, b0: number, b1: number) => prism(quad(a0, a1, b0, b1), g - 1, g + H, stone);
    piece(0, 147, 0, 4); piece(0, 57, 4, 22); piece(78, 94, 4, 22); piece(105.5, 122.5, 4, 22); piece(133.5, 147, 4, 22); piece(0, 147, 22, 42); piece(-6, 138, 42, 56);
    // its parapet, and the court edges
    slab(0, 147, 0, 0.7, H, H + 0.6, 0xbfae92, WHITE); slab(146.3, 147, 0, 42, H, H + 0.6, 0xbfae92, WHITE); slab(-6, 138, 55.3, 56, H, H + 0.6, 0xbfae92, WHITE); slab(137.3, 138, 42, 56, H, H + 0.6, 0xbfae92, WHITE);
    for (const [a0, a1] of COURTS) { slab(a0 - 0.5, a1 + 0.5, 3.5, 4, H, H + 0.5, WHITE); slab(a0 - 0.5, a0, 4, 22, H, H + 0.5, WHITE); slab(a1, a1 + 0.5, 4, 22, H, H + 0.5, WHITE); slab(a0 - 0.5, a1 + 0.5, 22, 22.5, H, H + 0.5, WHITE); for (let k = 0; k < 3; k++) { const q = at(a0 + 3 + k * ((a1 - a0 - 6) / 2), 16 + (k % 2) * 3); tree(q, 2, "leaf", 7100 + a0 + k); } bush(...at(a0 + 4, 8), 1, 7110 + a0); bush(...at(a1 - 4, 8), 1, 7120 + a0); }
    // the portals along the avenue: deep piers of stone under one lintel
    for (let a = 2; a < 146; a += 12) prism(quad(a, a + 2.4, -3.6, 0), g - 1, g + H - 1.6, flat(TRAVERTINE, TRAVERTINE, { wall: Wall.STONE }));
    prism(quad(2, 146, -3.6, 0), g + H - 1.8, g + H + 0.2, flat(TRAVERTINE, ROOF, { wall: Wall.STONE }));
    // the south-eastern front: a band of green glass between stone piers
    for (let b = 3; b < 40; b += 6.2) slab(147, 147.3, b, b + 3.6, 1.2, 7.4, 0x3f6d66, 0x3f6d66, { wall: Wall.GLASS });
    // ---- on the base: pale blue sheet roofs over the plant, glass pyramids, ducts
    for (const [a0, a1, b0, b1] of [[43, 55, 13, 36], [66, 78, 23, 34], [94, 105, 23, 35], [120, 132, 23, 35]]) { prism(quad(a0, a1, b0, b1), g + H, g + H + 2.6, flat(WHITE, SHEET, { roof: Roof.FLAT })); slab(a0 + 0.4, a1 - 0.4, b0 + 0.4, b1 - 0.4, H + 2.6, H + 2.75, SHEET); for (let b = b0 + 3; b < b1 - 1; b += 4) slab(a0 + 0.4, a1 - 0.4, b, b + 0.22, H + 2.75, H + 2.95, 0x97abc0); }
    const pyramid = (x: number, y: number, size: number) => { box(x, y, A, size + 0.6, size + 0.6, g + H, g + H + 0.7, flat(0xe9e6dc, WHITE)); box(x, y, A, size, size, g + H + 0.7, g + H + 0.9, { roof: Roof.PYRAMID, slope: 0.75, wc: 0x8fb4c4, rc: 0x8fbccb, wall: Wall.PLAIN }); for (const e of [-0.5, 0.5]) rod([x + A[0] * size * e, y + A[1] * size * e], g + H + 0.95, [x, y], g + H + 0.9 + size * 0.37, 0.09, WHITE); };
    for (const [x, y] of [[-5616.9, -2292], [-5623, -2297.6], [-5611.8, -2298], [-5617.8, -2303.6], [-5606, -2304], [-5612, -2309.6]]) pyramid(x, y, 4.4);
    for (const [x, y] of [[-5631.5, -2326], [-5604.5, -2357.5], [-5577.2, -2389.6]]) pyramid(x, y, 7.4);
    for (let b = 8; b < 36; b += 1.6) slab(2, 3.4 + (b % 3), b, b + 0.8, H, H + 0.8, 0xa9a294, 0xc3beb0);
    for (let a = 8; a < 40; a += 2.4) slab(a, a + 1.4, 49, 51, H, H + 0.9, 0xa9a294, 0xd9d5ca);
    plant(quad(108, 145, 37, 54), g + H, 5, 7201); plant(quad(60, 76, 36, 52), g + H, 3, 7202); plant(quad(10, 34, 6, 20), g + H, 4, 7203);
    // ---- the three slabs
    for (const [i, [a0, a1, end]] of SLABS.entries()) {
      const top = 31, mid = (a0 + a1) / 2;
      prism(quad(a0 + 0.6, a1 - 0.6, 56, end), g - 1, g + top, { wall: Wall.RIBBON, wc: PALE, rc: ROOF, roof: Roof.FLAT, floor: 3.75, seed: 7300 + i });
      // the long sides: a ledge of pale sunshades over every storey, three broad piers of stone
      for (let f = 1; f < 8; f++) prism(quad(a1 - 0.6, a1 + 0.35, 60, end - 4), g - 1 + f * 3.75 + 0.95, g - 1 + f * 3.75 + 1.25, flat(0xece4d0, 0xf1ead8, { airy: true }));
      for (const b of [56, (56 + end) / 2 - 1.2, end - 4]) prism(quad(a1 - 0.8, a1 + 0.5, b, b + 2.6), g - 1, g + top, flat(PALE, ROOF, { wall: Wall.STONE }));
      // both ends: two stone pylons and the glass between them
      for (const [b0, b1] of [[end - 1.4, end + 0.9], [54.8, 57.6]]) for (const [p, q] of [[a0, a0 + 6.6], [a1 - 6.6, a1]]) prism(quad(p, q, b0, b1), g - 1, g + top + 2.6, flat(PALE, 0xe4d9c2, { wall: Wall.STONE }));
      prism(quad(a0 + 6.6, a1 - 6.6, end - 0.8, end + 0.3), g - 1, g + top + 0.6, { wall: Wall.GLASS, wc: 0x4f7690, rc: ROOF, roof: Roof.PLAIN, floor: 3.05 });
      for (let f = 1; f <= 8; f++) slab(a0 + 6.6, a1 - 6.6, end + 0.3, end + 0.5, f * 3.75 - 1, f * 3.75 - 0.75, 0xaac0cc);
      for (const p of [a0 + 1.6, a1 - 4.4]) for (let f = 1; f < 8; f++) slab(p, p + 1.1, end + 0.9, end + 1.05, f * 3.75 - 0.2, f * 3.75 + 1.7, 0x4a5c68);
      // the roof: a strip of blue sheet, plant beside it, and the white frame above everything
      slab(a0 + 0.8, a0 + 5.8, 59, end - 3, top, top + 0.15, 0x9c988c);
      prism(quad(a0 + 6.4, mid + 3.4, 61, end - 4), g + top, g + top + 1.5, flat(WHITE, SHEET, { roof: Roof.FLAT }));
      for (let k = 0; k < 4; k++) slab(a0 + 8, mid + 1.6, end - 20 + k * 3, end - 18.4 + k * 3, top + 1.5, top + 1.9, 0x9fb1c2, 0xd4dde6);
      plant(quad(mid + 4, a1 - 1, 62, end - 4), g + top, 4, 7310 + i);
      for (const p of [a0 + 1, a1 - 1.6]) { prism(quad(p, p + 0.6, 57, end - 1), g + top + 2.6, g + top + 3.2, flat(WHITE, 0xfbf9f2, { airy: true })); for (let b = 66; b < end - 4; b += 9) slab(p, p + 0.6, b, b + 0.6, top, top + 2.6, WHITE); }
      for (let b = 58; b < end - 1; b += 9) prism(quad(a0 + 1, a1 - 1, b, b + 0.5), g + top + 3.2, g + top + 3.55, flat(WHITE, 0xfbf9f2, { airy: true }));
      s.rooms([at(a1 + 0.5, 62), at(a1 + 0.5, end - 3)].reverse(), g + 3, 7, 3.75, 3.6, 0.22);
      // the glazed link into the base
      slab(a0 + 4, a1 - 4, 50, 56, H, H + 0.4, 0xcfc8b8, 0xc2bdae); for (let a = a0 + 4.5; a < a1 - 4; a += 2) slab(a, a + 0.3, 49.6, 56, H + 0.4, H + 0.65, WHITE);
    }
    // ---- the north-western wing: five storeys, cream with ribbon windows, solar panels round its skylight
    prism(quad(-38, -6, 34, 58.4), g - 1, g + 19, { wall: Wall.RIBBON, wc: CREAM, rc: ROOF, roof: Roof.FLAT, floor: 4 });
    slab(-38, -6, 34, 34.6, 19, 19.7, CREAM, WHITE); slab(-38, -37.4, 34, 58, 19, 19.7, CREAM, WHITE); slab(-6.6, -6, 34, 58, 19, 19.7, CREAM, WHITE);
    solar(ccw([[-5677, -2276.8], [-5669.4, -2271.6], [-5661, -2281.9], [-5669.8, -2286.5]]), g + 19, A, 1.7);
    prism(quad(-16, -8, 38, 46), g + 19, g + 21.6, flat(CREAM, WHITE, { roof: Roof.FLAT })); plant(quad(-18, -6, 46, 58), g + 19, 3, 7401);
    // its stone front with the badge and the name, green glass under it, a banner to either side
    prism(quad(-34, -8, 55.5, 60.4), g - 1, g + 22.4, flat(0xbba787, 0xe2d8c2, { wall: Wall.STONE }));
    slab(-33.6, -8.4, 60.4, 60.45, 10.8, 18, 0x715e43, 0x715e43);
    slab(-27, -15, 60.4, 60.8, 1, 9.2, 0x3f6d66, 0x3f6d66, { wall: Wall.GLASS }); for (let a = -27; a <= -15; a += 3) slab(a - 0.12, a + 0.12, 60.8, 60.95, 1, 9.2, WHITE);
    slab(-29, -13, 60.4, 62.4, 9.2, 10, 0xbba787, WHITE);
    for (const [text, z] of [["ANTALYA", 14.6], ["EMNIYET MUDURLUGU", 11]] as [string, number][]) { const cell = 1.45 / PPM / A[0]; box(...at(-21, 60.6), A, 25.2, 0.3, g + z, g + z + 3.2, flat(0x715e43, 0x715e43, { bright: true, sign: { text, colours: [GOLD], cell, rise: 1.45 / PPM / CP, left: (25.2 - breadth(text) * cell) / 2, up: 0.3 } })); }
    box(...at(-21, 60.9), A, 6, 0.3, g + 18.4, g + 25, flat(BLUE, BLUE, { airy: true, bright: true, sign: { text: "", colours: [GOLD, 0xffffff], cell: 0.54, rise: 0.66, left: 0.2, up: 0, art: ["..#######..", ".##+++++##.", "##++###++##", "#++#+++#++#", "#++#+#+#++#", "#++#+++#++#", "##++###++##", ".##+++++##.", "...#####...", "....###...."] } }));
    for (const a of [-33, -11.6]) box(...at(a + 1.2, 60.6), A, 3, 0.25, g + 4, g + 14, flat(0xcc2a26, 0xcc2a26, { airy: true, sign: { text: "", colours: [0xffffff], cell: 0.34, rise: 0.5, left: 0.2, up: 4.6, art: ["..####..", ".##.....", "##...#..", "##..###.", "##...#..", ".##.....", "..####.."] } }));
    flags([at(-32, 70), at(-12, 70)], 4, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]); flags([at(-66, 24), at(-62, 40)], 3, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]);
    // ---- the gatehouse on the avenue, the sheds at the southern gate, the ramp's walls
    prism(quad(57, 71, -22.5, -17), g - 1, g + 4, flat(WHITE, ROOF, { wall: Wall.GLASS, floor: 3.4 })); slab(56.4, 71.6, -23.2, -16.3, 4, 4.4, WHITE, ROOF);
    for (const [x, y, l, w] of [[-5539, -2442, 17, 5.6], [-5490, -2391, 3, 3]] as [number, number, number, number][]) { const z = heightAt(x, y); box(x, y, [0.82, -0.57], l, w, z - 1, z + 3.4, flat(CREAM, WHITE)); }
    for (const a of [149.6, 156.4]) slab(a, a + 0.5, 62, 82, -1, 1.1, WHITE);
    // ---- the fence: stone posts and iron bars on a low pinkish wall
    const fence: P[] = [at(-70, -26), at(4, -27), at(128, -24), at(179, -24.5), at(188, -16), at(188.4, 84)];
    for (let i = 0; i + 1 < fence.length; i++) {
      const p = fence[i], q = fence[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.round(l / 3.4);
      for (let k = 0; k < n; k++) { const x = p[0] + u[0] * (l * (k + 0.5) / n), y = p[1] + u[1] * (l * (k + 0.5) / n), z = heightAt(x, y); box(x, y, u, l / n + 0.05, 0.35, z - 0.5, z + 0.9, flat(0xc7b3ab, 0xe4d8cc)); box(x - u[0] * (l / n / 2), y - u[1] * (l / n / 2), u, 0.6, 0.6, z - 0.5, z + 2.5, flat(0xcdbfae, 0xe9e0d0)); for (const h of [1.5, 2]) rod([x - (u[0] * l) / n / 2, y - (u[1] * l) / n / 2], z + h, [x + (u[0] * l) / n / 2, y + (u[1] * l) / n / 2], z + h, 0.05, 0x4b5156); }
    }
    // ---- cars: the avenue bays, the courts between the slabs, rows of white vans, the corner lot
    const WHITEVAN = 0xf7f7f4;
    const row = (a0: number, a1: number, b: number, full: number, white: number, seed: number) => { for (let a = a0, k = 0; a <= a1; a += 2.8, k++) if (hash(seed, k, 7501) < full) { const q = at(a, b); if (clear(...q, 1.2)) car(...q, B, seed + k, hash(seed, k, 7502) < white ? WHITEVAN : undefined); } };
    const file = (a: number, b0: number, b1: number, full: number, white: number, seed: number) => { for (let b = b0, k = 0; b <= b1; b += 2.8, k++) if (hash(seed, k, 7511) < full) { const q = at(a, b); if (clear(...q, 1.2)) car(...q, A, seed + k, hash(seed, k, 7512) < white ? WHITEVAN : undefined); } };
    row(2, 52, -23, 0.55, 0.6, 7600); row(76, 128, -23, 0.5, 0.6, 7700); row(142, 174, -20, 0.95, 1, 7800);
    file(3, 62, 100, 0.55, 0.3, 7900); file(16, 62, 100, 0.5, 0.3, 7950); file(61, 62, 94, 0.75, 0.6, 8000); file(73, 62, 94, 0.6, 0.5, 8050); file(106, 62, 96, 0.9, 1, 8100); file(114, 62, 96, 0.7, 0.8, 8150);
    row(48, 118, 108, 0.6, 0.85, 8200); row(48, 118, 123, 0.85, 0.95, 8300); row(153, 182, -2, 0.7, 0.4, 8400); row(153, 182, 14, 0.6, 0.4, 8500); row(153, 182, 34, 0.55, 0.4, 8600);
    row(-48, -12, -18, 0.95, 0.9, 8650); row(-48, -12, -3, 0.6, 0.4, 8670);
    for (let k = 0; k < 12; k++) { const q = at(-36 + hash(k, 7551) * 14, 13 + hash(k, 7552) * 15); tree(q, 2.4 + hash(k, 7553) * 1.4, "leaf", 9100 + k); }
    // ---- trees along the fence and in the gardens, clipped shrubs under the base
    for (let a = -64; a < 176; a += 8.5) { if (a > 54 && a < 74) continue; tree(at(a, -29.5 + hash(a, 7521) * 1.4), 2.2 + hash(a, 7522) * 0.8, "leaf", 8700 + Math.round(a)); }
    for (let a = 6; a < 140; a += 4.6) bush(...at(a, -5.2), 0.9, 8800 + Math.round(a));
    for (let k = 0; k < 90; k++) { const a = 26 + hash(k, 7531) * 160, b = 130 + hash(k, 7532) * 16, q = at(a, b); if (inside(zone, ...q)) tree(q, 2 + hash(k, 7533) * 1.6, k % 3 ? "leaf" : "pine", 8900 + k); }
    for (let k = 0; k < 40; k++) { const q = at(-70 + hash(k, 7541) * 76, 66 + hash(k, 7542) * 54); if (inside(westGarden, ...q) && clear(...q, 2.4)) tree(q, 1.8 + hash(k, 7543) * 1.6, k % 4 ? "leaf" : "pine", 9000 + k); }
    canopy(quad(174, 180, -14, -8), 3, SHEET, { roof: Roof.METAL });
    for (const q of [at(-8, 66), at(30, 112), at(100, 115), at(160, 58)]) lamp(q, 6);
    turn(...at(-74, 56), [[g, 0.5], [g + 0.8, 0.45], [g + 1.4, 0.2], [g + 15, 0.12]], 0xd9dcdb);
  },
};
