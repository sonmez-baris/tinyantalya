// Antalya Anadolu Lisesi between Yunus Emre Caddesi and 1110 Sokak: the long four-storey school, pale blue-white with ribbons of
// white windows under hipped tile roofs, the garden with its ringed paths before it, rows of conifers, the sports hall with a sheet roof,
// the fenced football pitches, the yard with basketball courts, the ivied stone wall and the gate; to the south-west, by Yunus Emre
// Caddesi, the dark green hard pitch, the white sails over an open stage and the sandy yard beside them. Plan off the satellite picture
// of 2026; walls from photographs of the school and Street View of September 2024.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, left, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture: the school's half enlarged to 9.3 pixels to the metre, the hall's to 10.9. */
const west = plan(694, 2710, 9.273), east = plan(785.67, 2673.33, 10.909);
const PLASTER = 0xdde6ec, FRAME = 0xf8f9f8, PANE = 0x465a6b, TILE = 0xbd6f4e, SHEET = 0xb6b3a9, CREAM = 0xd9d3c4, NAVY = 0x22346c, STONE = 0xc2ad92;
/** The school's three parts under one run of roofs. */
const SCHOOL = [west.plot(256, 216, 338, 90, 466, 164, 440, 240, 470, 290, 440, 334), west.plot(440, 262, 510, 158, 772, 336, 690, 450, 452, 300), west.plot(690, 448, 772, 336, 1016, 486, 934, 610, 844, 546, 862, 504)];
const HALL = east.plot(80, 590, 335, 220, 530, 345, 270, 702), HALLSIDE = east.plot(45, 490, 226, 226, 318, 282, 130, 590), HALLEND = east.plot(348, 220, 396, 145, 592, 280, 540, 346);
const PAVILION = west.plot(900, 252, 942, 196, 1002, 244, 958, 300), KIOSK = east.plot(262, 162, 322, 112, 372, 150, 312, 200), GAZEBO = west.plot(600, 560, 650, 505, 700, 540, 650, 600);
const HOUSE: P[] = ccw([[844.6, 2680.4], [854.6, 2688], [867, 2673], [857, 2665]]);
const zone = ccw([[705, 2674.5], [722.5, 2727], [739, 2772], [909.6, 2640.2], [888.3, 2609.2], [863.6, 2566.1], [834.3, 2522.6], [823.3, 2545], [798.5, 2591.7], [774, 2591], [756, 2590], [740, 2601], [716, 2612], [705, 2627], [704, 2650]]);
/** The south-western corner, read off the same picture at 10.7 pixels to the metre. */
const south = plan(684.83, 2673.33, 10.695);
const HARDPITCH = south.plot(355, 365, 710, 555, 610, 725, 250, 510), SAILS = [south.plot(295, 135, 355, 130, 362, 190, 318, 196), south.plot(326, 196, 364, 192, 432, 204, 408, 244, 356, 232), south.plot(432, 204, 474, 202, 518, 278, 455, 284, 408, 244)];
const LODGE = south.plot(853, 632, 825, 676, 906, 728, 924, 702, 966, 728, 977, 708), LEANTO = south.plot(815, 615, 845, 575, 915, 618, 885, 662), ENDROOM = south.plot(1094, 522, 1126, 484, 1192, 530, 1160, 574);
const GARDEN = west.plot(440, 90, 560, -90, 960, 240, 1060, 420, 1000, 470, 780, 330);
const WALL: P[] = [[705.4, 2684], [722.8, 2727], [739, 2771], [909, 2640.6], [888.3, 2609.6], [863.6, 2566.5], [834.3, 2523]];

export const anadoluLisesi: Resort = {
  name: "Antalya Anadolu Lisesi", zone,
  courts: [
    // the two pitches: their long sides run down towards the south-east
    { kind: "football", at: east.at(1028, 358), u: [0.8, -0.6], l: 48, w: 29, fence: 4.2 }, { kind: "football", at: east.at(872, 578), u: [0.8, -0.6], l: 36, w: 13, fence: 3.6 },
    // the hard pitch by Yunus Emre Caddesi, dark green
    { kind: "football", at: [729.8, 2623], u: [0.87, -0.494], l: 38, w: 17.5, round: C.HARD, fence: 4 },
  ],
  lots: [{ l: [east.at(575, 520), east.at(740, 640)], full: 0.9 }, { l: [east.at(790, 665), east.at(900, 750)], full: 0.6 }],
  edges: [
    { l: WALL, kind: "wall", h: 1.9, c: STONE, w: 0.5 }, { l: WALL, kind: "fence", h: 3.4, c: 0x8d979c },
    { l: [[705, 2674.5], [704.3, 2650], [705.3, 2627], [716, 2612.4]], kind: "wall", h: 1.6, c: STONE, w: 0.4 },
    { l: [[741, 2767.5], [800, 2722], [858, 2676.6], [906, 2640]], kind: "hedge", h: 2.2, w: 1.4 },
    { l: [[705, 2674.5], [705.2, 2676]], kind: "wall", h: 1.6, c: STONE }, { l: [[705, 2674.5], [787.5, 2616.1], [781.1, 2604.6], [798.5, 2591.7], [823.3, 2545], [834.3, 2523]], kind: "fence", h: 2, c: 0x5b6167 },
  ],
  palms: [[708, 2690], [712, 2698], [716, 2667], [752, 2700]],
  tree: (x, y, r, k) => ([...SCHOOL, HALL, HALLSIDE, HALLEND, HOUSE, LODGE, LEANTO, ENDROOM, ...SAILS].some(p => inside(offset(p, 1), x, y)) || inside(offset(HARDPITCH, 1.8), x, y) || [[800, 165], [875, 212]].some(([a, b]) => { const q = west.at(a, b); return Math.hypot(x - q[0], y - q[1]) < 8; }) ? null : x > 785 && y < 2650 && y > 2560 && x + y < 3460 ? null : r < 1.4 ? "bush" : y + 0.78 * x > 3318 ? (k < 0.6 ? "cypress" : "pine") : k < 0.3 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.CONCRETE);
    // the south-western corner: earth under the trees, the sandy yard, the dark half round of the stage
    paint(south.plot(200, 200, 700, 540, 1010, 730, 950, 870, 640, 880, 250, 560, 190, 430), C.GARDEN); paint(south.plot(610, 705, 706, 562, 830, 645, 975, 735, 872, 868, 700, 832), C.EARTH); paint(arc(south.at(392, 182), 4.2, 150, 330, 14), C.SLATE);
    // the drive along the northern wall between the two rows of conifers
    way([[733, 2759], [770, 2728], [820, 2689], [838, 2676]], 5, C.PAVERS); way([[728, 2748], [760, 2722], [812, 2680], [836, 2660]], 4, C.EARTH); way([[737, 2766], [800, 2717], [860, 2670]], 3.4, C.GARDEN);
    // the garden: lawns, red brick paths, the two rings and their beds
    paint(GARDEN, C.LAWN); way([west.at(470, 60), west.at(800, 300), west.at(1010, 440)], 3, C.BRICKS); way([west.at(560, -40), west.at(720, 90), west.at(900, 210), west.at(1020, 330)], 1.8, C.BRICKS); for (const x of [620, 760, 900]) way([west.at(x, x * 0.55 - 250), west.at(x - 90, x * 0.55 - 120)], 1.6, C.BRICKS);
    for (const [x, y, r] of [[800, 165, 3.6], [875, 212, 3.4]]) { ring(arc(west.at(x, y), r, 0, 345, 24), 1.3, C.BRICKS); paint(arc(west.at(x, y), r - 1.4, 0, 345, 18), C.BEDS); }
    // the school yard on the south-western side with its yellow kerb; trees' earth round it
    paint(west.plot(200, 290, 440, 345, 720, 470, 800, 620, 660, 760, 300, 700, 180, 450), C.TARMAC); paint(west.plot(255, 340, 320, 270, 450, 350, 400, 430), C.PAVERS); way([west.at(222, 345), west.at(496, 510)], 0.8, C.AMBER);
    paint(west.plot(560, 640, 900, 620, 960, 700, 820, 960, 700, 900, 560, 760), C.EARTH); paint(west.plot(180, 560, 420, 720, 640, 900, 520, 870, 190, 640), C.EARTH);
    // the yard with its basketball courts, pale concrete
    paint(east.plot(220, 760, 560, 320, 1040, 740, 1150, 860, 760, 1500, 330, 1150), C.YARD);
    for (const [a, b] of [[east.at(330, 770), east.at(520, 915)], [east.at(530, 600), east.at(725, 735)]]) {
      const d = unit(a, b), n = left(d), q = (t: number, o: number): P => [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (const o of [-7, 7]) way([q(0, o), q(l, o)], 0.22, C.LINE); for (const t of [0, l / 2, l]) way([q(t, -7), q(t, 7)], 0.22, C.LINE);
      paint(ccw([q(0, -2.4), q(5.4, -2.4), q(5.4, 2.4), q(0, 2.4)]), C.ACRYLIC); paint(ccw([q(l, -2.4), q(l - 5.4, -2.4), q(l - 5.4, 2.4), q(l, 2.4)]), C.ACRYLIC); ring(arc(q(l / 2, 0), 1.8, 0, 345, 18), 0.22, C.LINE);
    }
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, bush, person, crowd } = s, g = (heightAt(720, 2690) + heightAt(760, 2680) + heightAt(785, 2650) + heightAt(755, 2700)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the school: four storeys, a ribbon of windows in every bay, air conditioners, hipped tiles
    const H = g + 13.6;
    for (const [i, p] of SCHOOL.entries()) {
      const h = H - (i === 0 ? 0.6 : 0);
      prism(p, g - 1, h, plain(PLASTER, PLASTER, { bright: true })); prism(offset(p, 0.35), h, h + 0.4, { roof: Roof.HIP, slope: 0.34, wc: FRAME, rc: TILE });
      for (const e of seen(p)) {
        const n = Math.max(1, Math.round(e.l / 3.4)), bw = e.l / n;
        for (let f = 0; f < 4; f++) box(...e.q(e.l / 2, 0.08), e.d, e.l, 0.12, g + f * 3.35 + 0.45, g + f * 3.35 + 0.75, plain(0xc3d0da));
        for (let k = 0; k < n; k++) for (let f = 0; f < 4; f++) {
          const t = (k + 0.5) * bw, z = g + f * 3.35 + 1.05, seed = i * 977 + k * 13 + f;
          box(...e.q(t, 0.12), e.d, bw - 0.45, 0.12, z - 0.12, z + 1.85, plain(FRAME, FRAME, { bright: true }));
          for (const o of [-1, 0, 1]) box(...e.q(t + o * (bw - 0.8) / 3, 0.2), e.d, (bw - 0.8) / 3 - 0.14, 0.1, z, z + 1.68, plain(hash(seed, o, 3101) < 0.2 ? 0x8ea4b2 : PANE, PANE, { neon: hash(seed, 3102) < 0.14 ? 0xffd48a : undefined }));
          if (f && hash(seed, 3103) < 0.2) box(...e.q(t + bw * 0.3, 0.34), e.d, 0.85, 0.45, z - 0.7, z - 0.18, plain(0xe4e7e6, 0xf4f6f5));
        }
      }
    }
    // the porch and door on the yard (the name stands over the garden front, which faces away)
    { const e = face(west.at(472, 312), west.at(690, 450)); box(...e.q(e.l * 0.2, 1.5), e.d, 6, 3, g + 3.3, g + 3.75, plain(FRAME, 0xd9d6cc)); for (const t of [-2.6, 2.6]) box(...e.q(e.l * 0.2 + t, 2.7), e.d, 0.35, 0.35, g - 0.4, g + 3.3, plain(FRAME)); box(...e.q(e.l * 0.2, 0.3), e.d, 3.6, 0.2, g, g + 2.8, plain(0x4a3a34)); }
    for (const [x, y] of [[470, 222], [760, 372]]) box(...west.at(x, y), [0.84, -0.55], 0.9, 0.9, H + 1.4, H + 2.8, plain(0xd9d3c6, 0x8a5a48));

    // ---- the sports hall: cream walls with a high strip of windows, a long sheet roof with a white ridge, lower rooms beside and at its end
    { const h = g + 8, a = east.at(120, 620), b = east.at(382, 250), u = unit(a, b), n = left(u), ridge = 0.19, mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const run = (p: P) => (p[0] - mid[0]) * n[0] + (p[1] - mid[1]) * n[1], wide = Math.max(...HALL.map(p => Math.abs(run(p))));
      for (const side of [1, -1]) { const half = HALL.map((p): P => { const d = run(p); return d * side >= 0 ? p : [p[0] - n[0] * d, p[1] - n[1] * d]; }); prism(half, g - 1, h + ridge * wide, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: CREAM, rc: SHEET, plane: [-side * ridge * n[0], -side * ridge * n[1], h + ridge * wide + side * ridge * (mid[0] * n[0] + mid[1] * n[1])] }); }
      box(...mid, u, Math.hypot(b[0] - a[0], b[1] - a[1]) - 1, 1.1, h + ridge * wide, h + ridge * wide + 0.4, plain(FRAME));
      for (const e of seen(HALL)) for (let t = 2; t < e.l - 1.5; t += 3.4) box(...e.q(t, 0.12), e.d, 2.4, 0.12, g + 5.2, g + 6.7, plain(PANE, PANE, { neon: hash(Math.round(t), 3104) < 0.3 ? 0xffd48a : undefined }));
      for (const p of [HALLSIDE, HALLEND]) { prism(p, g - 1, g + 4.6, plain(CREAM, p === HALLSIDE ? 0xaaa79e : 0xc9c3b4)); for (const e of seen(p)) for (let t = 1.6; t < e.l - 1; t += 2.8) box(...e.q(t, 0.12), e.d, 1.4, 0.12, g + 1.3, g + 2.9, plain(PANE)); }
      { const e = seen(HALLEND)[0]; if (e) box(...e.q(e.l / 2, 0.3), e.d, 2.6, 0.2, g, g + 2.7, plain(0x5a3f34)); } }
    // the conifers in two close rows between the drive and the garden
    for (const [a, b] of [[[742, 2748], [818, 2687]], [[733, 2738], [806, 2680]]] as [P, P][]) walk([a, b], 3.1, 1, (x, y, _dx, _dy, at) => s.tree([x + hash(Math.round(at), 3113) - 0.5, y + hash(Math.round(at), 3114) - 0.5], 1.4 + hash(Math.round(at), 3115) * 0.5, "cypress", Math.round(at * 7 + x), 6 + hash(Math.round(at), 3116) * 2.5));
    // ---- the south-western corner: white sails on their masts over the stage, the low house and lean-to by the sandy yard, a red
    // roof over the swings, the dark room at the hall's end; goals and lines of the pitch come with it
    for (const [i, p] of SAILS.entries()) { for (const q of p) rod(q, g - 0.4, q, g + 3.3 + (i % 2) * 0.8, 0.11, 0xd9dcdb); prism(p, g + 3.3 + (i % 2) * 0.8, g + 3.5 + (i % 2) * 0.8, { roof: Roof.HIP, slope: 0.3, wc: 0xe9e8e2, rc: 0xf4f3ee, airy: true }); }
    prism(LODGE, g - 1, g + 3.4, plain(0xe6e1d6, 0x8b8a86)); prism(LEANTO, g - 1, g + 2.8, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xd9d4c6, rc: 0xcfd1cc }); prism(ENDROOM, g - 1, g + 4.2, plain(CREAM, 0x55575a));
    for (const p of [LODGE, ENDROOM]) for (const e of seen(p)) for (let t = 1.2; t < e.l - 0.8; t += 2.4) box(...e.q(t, 0.12), e.d, 1.2, 0.12, g + 1.1, g + 2.4, plain(PANE));
    { const q = south.at(828, 820), z = heightAt(...q); for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 2.4, 0.1, 0x6a4c40); box(...q, [0.86, -0.51], 4.2, 4.2, z + 2.4, z + 2.6, { roof: Roof.HIP, slope: 0.45, wc: 0xa83c34, rc: 0xb8483e }); }
    for (let k = 0; k < 6; k++) person(...south.at(370 + hash(k, 3121) * 240, 480 + hash(k, 3122) * 140), 3130 + k);

    // the brown summerhouses of the garden and the yard, the gatekeeper's house
    for (const [p, c] of [[PAVILION, 0x7a564a], [KIOSK, 0x93545a], [GAZEBO, 0x6a4c40]] as [P[], number][]) { for (const q of p) rod(q, g - 0.4, q, g + 3, 0.14, 0x6a4c40); prism(offset(p, 0.3), g + 3, g + 3.25, { roof: Roof.HIP, slope: 0.55, wc: c, rc: c }); }
    prism(HOUSE, g - 1, g + 4, plain(0xe9e6de, 0xcfc9bc, { roof: Roof.FLAT })); for (const e of seen(HOUSE)) for (let t = 1.4; t < e.l - 1; t += 2.6) box(...e.q(t, 0.12), e.d, 1.3, 0.12, g + 1.1, g + 2.6, plain(PANE));

    // ---- the gate on Yunus Emre Caddesi: two piers and a beam of brown stone with the name, iron leaves; flagpole and bust
    { const a: P = [705.3, 2676.4], b: P = [707, 2683.4], d = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (const q of [a, b]) box(...q, d, 1.2, 1.2, g - 0.8, g + 5.2, { wall: Wall.STONE, wc: 0xb4785c, rc: 0xc99478 });
      box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d, l + 1.4, 0.9, g + 4.4, g + 5.4, plain(0xa46a50, 0xc99478));
      walk([a, b], 0.6, 0.8, (x, y) => rod([x, y], g - 0.3, [x, y], g + 2.3, 0.06, 0x33383d)); rod([a[0], a[1]], g + 1.9, [b[0], b[1]], g + 1.9, 0.07, 0x33383d); }
      s.board(706.5, 2673, g + 2.4, "ANADOLU LISESI", 1.5, NAVY, 0xf6f4ee);
    { const q = west.at(770, 40), z = heightAt(...q); turn(...q, [[z, 0.16], [z + 14, 0.09]], 0xd9dcdb); s.add({ k: "flag", x: q[0], y: q[1], t: z + 13.7, g: 2.4 }); const b = west.at(700, 110); box(...b, [0.84, -0.55], 2, 1.4, z, z + 1.6, plain(0x8a4a3c, 0xa4604e)); turn(...b, [[z + 1.6, 0.35], [z + 2.1, 0.45], [z + 2.5, 0.2], [z + 2.8, 0.3], [z + 3.1, 0.1]], 0x3f4246); }
    for (let k = 0; k < 26; k++) { const q = west.at(480 + hash(k, 3105) * 520, 40 + hash(k, 3106) * 380); if (inside(GARDEN, ...q) && !SCHOOL.some(p => inside(offset(p, 2), ...q))) bush(...q, 0.6 + hash(k, 3107) * 0.6, 3110 + k); }
    // goals and hoops, pupils in the yard and on the pitch
    for (const [x, y] of [[345, 782], [505, 903], [545, 612], [712, 724]]) { const q = east.at(x, y), z = heightAt(...q); rod(q, z, q, z + 3, 0.12, 0x3a4350); box(...q, [0.6, 0.8], 1.6, 0.14, z + 2.8, z + 4, plain(0xf4f4f0)); }
    crowd(west.plot(300, 380, 640, 520, 640, 660, 300, 600), 22, 3108); crowd(east.plot(420, 700, 760, 900, 640, 1060, 340, 880), 16, 3109);
    for (let k = 0; k < 12; k++) person(...east.at(900 + hash(k, 3111) * 260, 250 + hash(k, 3112) * 220), 3120 + k);
  },
};
