// Antalya Koleji's Konyaaltı campus between Akdeniz Bulvarı and the sea: a flat-roofed school that steps and turns, its glazed
// northern wing on thin white piers, the stone box with the yellow-green top floor over the doors, the long white classroom wing
// running south with lower terraces stepping out to the east, a glass lantern and plant on the roofs; the paved forecourt with its
// drive, four red courts, lawns, palms along the avenue and the name on the wall by the southern street.
// Plan off satellite images of 2026; looks from the school's aerial photograph (published 2026) and Street View (Sep 2024).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { arc, type Court, rect, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** Corners read off the satellite picture, eight pixels to the metre: x, y, x, y. */
const read = (...q: number[]): P[] => ccw(Array.from({ length: q.length / 2 }, (_, i): P => [-4871.5 + q[i * 2] * 0.12467, -7493.5 - q[i * 2 + 1] * 0.12467]));

const NORTHEAST = read(718, 288, 920, 155, 1008, 280, 975, 312, 1000, 368, 990, 378, 1008, 398, 882, 478);
const STONE_BOX = read(470, 442, 712, 276, 882, 478, 905, 466, 970, 522, 788, 662, 740, 578, 590, 622);
const SPINE = read(590, 620, 742, 576, 770, 662, 718, 650, 692, 884, 648, 878, 648, 906, 700, 915, 668, 1092, 522, 1078);
const TERRACE_A = read(770, 662, 932, 690, 908, 826, 882, 822, 886, 814, 694, 780, 712, 660);
const TERRACE_B = read(694, 780, 886, 814, 868, 912, 692, 884);
const TERRACE_C = read(700, 915, 862, 942, 846, 1010, 682, 988);
const SOUTH = read(682, 1014, 880, 1046, 864, 1138, 662, 1102);
const SERVICE = read(458, 1094, 700, 1130, 694, 1172, 450, 1134);
const BUILT = [NORTHEAST, STONE_BOX, SPINE, TERRACE_A, TERRACE_B, TERRACE_C, SOUTH, SERVICE];

const WHITE = 0xeeebe2, TAN = 0xc7ad86, ROOF = 0xbfb6a6, RIM = 0xf6f4ee, GLASS = 0x486a7c;
const zone = ccw([[-4838, -7540], [-4815, -7522], [-4780, -7503], [-4745, -7492], [-4700, -7481], [-4642, -7501], [-4640, -7560], [-4667, -7668], [-4750, -7657], [-4830, -7645], [-4832, -7600]]);
/** The courts lie side by side along the sea road, each running across it. */
const EAST: P = [0.983, -0.181], ACROSS: P = [0.181, 0.983];
const COURTS: Court[] = [-24.6, -8.2, 8.2, 24.6].map((u): Court => ({ kind: "basket", at: [-4678 + EAST[0] * u, -7534.5 + EAST[1] * u], u: ACROSS, l: 31, w: 16.4, round: C.CLAY, inner: C.CLAY, fence: 3.4 }));

export const antalyakoleji: Resort = {
  name: "Antalya Koleji", zone, courts: COURTS,
  decks: [{ p: read(450, 150, 1020, 150, 1020, 1180, 450, 1180), out: 5 }],
  lamps: [[[-4826, -7545], [-4826, -7640]], [[-4744, -7505], [-4750, -7650]], [[-4815, -7648], [-4755, -7658]]],
  // the finder takes the building's shadow and the plant on its roofs for crowns
  tree: (x, y, r, k) => (BUILT.some(p => inside(p, x, y)) || (y < -7640 && x > -4812 && x < -4766) || inside(read(330, 420, 380, 160, 730, 140, 730, 290, 480, 450, 560, 610, 500, 700, 440, 500), x, y) ? null : r < 1.6 ? "bush" : k < 0.3 ? "palm" : k < 0.5 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.LAWN);
    // the forecourt and the drive in from the avenue with its two round beds, the yard round the building
    paint(read(300, 340, 660, 130, 920, 140, 1030, 280, 1030, 620, 940, 900, 940, 1100, 900, 1200, 450, 1200, 420, 1150, 300, 1180), C.PLAZA);
    paint(read(330, 420, 480, 440, 580, 640, 520, 1000, 450, 1150, 320, 1170, 370, 700), C.PAVERS);
    for (const [x, y] of [[-4820, -7565], [-4825, -7623]]) { paint(arc([x, y], 4.4, 0, 345, 24), C.LAWN); ring(arc([x, y], 5.4, 0, 345, 24), 1, C.GRANITE); }
    for (const p of [read(800, 600, 868, 556, 862, 668, 800, 660), read(600, 1096, 900, 1150, 890, 1196, 600, 1150), read(930, 690, 990, 700, 965, 900, 912, 890), read(470, 560, 520, 600, 470, 880, 430, 860)]) paint(p, C.LAWN);
    paint(read(716, 662, 760, 662, 776, 690, 752, 712, 712, 708), C.LAWN);
    // the walk down the eastern side and its cross bands
    paint(read(1012, 120, 1090, 80, 1190, 210, 1060, 700, 1010, 1270, 955, 1262, 1000, 700, 1070, 300), C.PAVERS);
    for (let k = 0; k < 20; k++) { const y = -7520 - k * 6.4, x = -4738.5 - (k < 8 ? k * 1.5 : 12 + (k - 8) * 0.55); way([[x - 4, y], [x + 4, y - 0.8]], 0.7, C.GRANITE); }
    // the playing field, the playground's sand
    for (const l of [[[-4729, -7558], [-4688, -7566], [-4696, -7600], [-4735, -7593], [-4729, -7558]], [[-4708.5, -7562], [-4716, -7596.5]]] as P[][]) way(l, 0.2, C.LINE);
    paint(rect([-4716, -7612], EAST, 16, 13), C.SAND);
    way([[-4735, -7628], [-4700, -7640], [-4680, -7628], [-4690, -7570]], 1.6, C.PAVE);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, solar, rooms, flags, bush, tree, palm, playground, person } = s, g = heightAt(-4787, -7585);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A wing: white walls with rows of windows, a flat roof behind a pale rim. */
    const wing = (p: P[], h: number, o: Partial<Prism> = {}) => {
      prism(p, g - 1, g + h, { wall: Wall.SCHOOL, wc: WHITE, rc: ROOF, roof: Roof.FLAT, floor: 3.8, seed: Math.round(h * 7 + p[0][0]), bright: true, ...o });
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l + 0.3, 0.6, g + h - 0.1, g + h + 0.6, flat(RIM, RIM)); }
    };
    /** Air handlers standing on a roof at height `z`, where the picture shows them (pixels of it). */
    const units = (z: number, spots: [number, number][]) => { for (const [i, [px, py]] of spots.entries()) { const [q] = read(px, py); box(q[0], q[1], EAST, 2, 1.5, g + z, g + z + 1 + (i % 3) * 0.3, flat(0xaab0b3, i % 2 ? 0xd9dcdb : 0x9aa2a6)); } };
    // ---- the northern wing: glass between floor slabs, thin white piers right round it
    prism(NORTHEAST, g - 1, g + 14, { wall: Wall.GLASS, wc: GLASS, rc: ROOF, roof: Roof.FLAT, floor: 4.6 });
    for (let i = 0; i < NORTHEAST.length; i++) { const a = NORTHEAST[i], b = NORTHEAST[(i + 1) % NORTHEAST.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), n: P = [u[1], -u[0]]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 0.9, 1.1, g + 13.2, g + 15, flat(RIM, RIM)); box((a[0] + b[0]) / 2 + n[0] * 0.2, (a[1] + b[1]) / 2 + n[1] * 0.2, u, l, 0.3, g + 4.3, g + 5, flat(RIM, RIM)); for (let t = 0.5; t < l; t += 3.2) box(a[0] + u[0] * t + n[0] * 0.45, a[1] + u[1] * t + n[1] * 0.45, u, 0.45, 0.45, g - 1, g + 13.4, flat(RIM, RIM)); }
    prism(read(818, 310, 908, 246, 965, 325, 874, 392), g + 14, g + 14.9, flat(0x8d8272, 0x968a76));
    units(14, [[935, 262], [955, 284]]);
    // ---- the stone box over the doors, its glazed upper floor yellow-green; the lantern on the roof
    prism(STONE_BOX, g - 1, g + 9, { wall: Wall.GLASS, wc: GLASS, rc: ROOF, roof: Roof.FLAT, floor: 4.4 });
    wing(STONE_BOX, 14.6, { wall: Wall.STONE, wc: TAN });
    for (const [a, b] of [[read(486, 452, 486, 452)[0], read(590, 620, 590, 620)[0]], [read(788, 662, 788, 662)[0], read(970, 522, 970, 522)[0]]] as [P, P][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), n: P = u[0] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]]; box((a[0] + b[0]) / 2 + n[0] * 0.3, (a[1] + b[1]) / 2 + n[1] * 0.3, u, l * 0.8, 0.3, g + 9.2, g + 13.2, flat(0xa9b56a, 0xc3cc80, { wall: Wall.PLAIN })); for (let t = -l * 0.4; t <= l * 0.4; t += 2.1) box((a[0] + b[0]) / 2 + n[0] * 0.5 + u[0] * t, (a[1] + b[1]) / 2 + n[1] * 0.5 + u[1] * t, u, 0.22, 0.2, g + 9.2, g + 13.2, flat(RIM)); }
    prism(read(564, 462, 642, 418, 696, 510, 622, 556), g + 14.6, g + 15.6, flat(RIM, 0xe2ded4));
    prism(read(588, 462, 628, 440, 668, 512, 630, 534), g + 15.6, g + 16.2, { roof: Roof.GLASSHOUSE, wc: 0xd9dcdb, rc: 0x9fc0c8 });
    units(14.6, [[606, 590], [624, 586], [642, 580], [614, 604], [636, 598], [806, 462], [818, 476]]);
    wing(read(716, 500, 800, 448, 844, 500, 760, 556), 17.4);
    solar(read(742, 562, 838, 514, 868, 552, 776, 612), g + 14.6, EAST, 1.8);
    // ---- the classroom wing running south, four floors; its plant
    wing(SPINE, 15.6);
    wing(read(534, 988, 670, 1008, 656, 1092, 522, 1078), 16.8);
    units(16.8, [[592, 1004], [612, 1008], [604, 1040], [618, 1056]]); units(15.6, [[596, 938], [614, 940], [600, 956], [620, 960]]);
    // ---- the terraces stepping out to the east, the rounded bay, the low southern block and the service roofs
    wing(TERRACE_A, 8.4); wing(TERRACE_B, 12); wing(TERRACE_C, 12); wing(SOUTH, 8.4); wing(SERVICE, 4.2);
    wing(arc([-4779.5, -7579.5], 4.2, -90, 90, 10).concat([[-4785, -7575.3], [-4785, -7583.7]]), 12);
    for (const [p, z] of [[TERRACE_A, 8.4], [SOUTH, 8.4], [TERRACE_C, 12]] as [P[], number][]) { const x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length; for (let k = 0; k < 4; k++) box(x - 6 + k * 4, y + (k % 2) * 1.4 - 1, EAST, 1.8, 0.6, g + z, g + z + 0.6, flat(0x8a6242, 0x5f9a3f)); }
    for (let k = 0; k < 2; k++) box(-4776 + k * 5, -7628 + k * -0.9, EAST, 3, 1.2, g + 8.4, g + 9, flat(0x6d5a48, 0x8a7a62));
    // night lights along the eastern terraces and the southern front
    rooms([read(690, 1108, 690, 1108)[0], read(862, 1138, 862, 1138)[0]], g + 1.2, 2, 3.8, 3.2, 0.3);
    rooms([read(522, 1080, 522, 1080)[0], read(668, 1092, 668, 1092)[0]], g + 1.2, 4, 3.8, 3.2, 0.3);
    // ---- the wall on the southern street with the school's name, flags and a sign by the drive
    { const a: P = [-4812, -7646], b: P = [-4752, -7655.5], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), size = 1.2, cell = size / PPM / u[0], z = heightAt(-4782, -7651), text = "OZEL ANTALYA KOLEJI";
      box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 0.5, z - 0.5, z + 1.2, flat(0xd8cdb6, 0xe9e2d0));
      box((a[0] + b[0]) / 2 - u[0] * 8, (a[1] + b[1]) / 2 - u[1] * 8 - 0.3, u, (breadth(text) + 4) * cell, 0.4, z - 0.5, z + 3.2, flat(0xe5d9bd, 0xf1eadb, { bright: true, sign: { text, colours: [0x6b4a1e], cell, rise: size / PPM / CP, left: cell * 2, up: 1.1 } })); }
    flags([[-4816, -7533], [-4806, -7527]], 5, [0xf4f4f0, 0x2f5f9e, 0xf4f4f0]);
    { const z = heightAt(-4834, -7546); turn(-4834, -7546, [[z, 0.35], [z + 9, 0.3]], 0xc9ced1); box(-4834, -7546, [0.8, 0.6], 6, 0.5, z + 9, z + 12.4, flat(0x1f4f9e, 0x1f4f9e, { airy: true, bright: true, sign: { text: "", colours: [0xffffff, 0xd9402f], cell: 0.52, rise: 0.36, left: 1.4, up: 0.4, art: ["...##...", "..####..", ".##++##.", "##++++##", ".##++##.", "..####..", "...##..."] } })); }
    // ---- palms along the avenue and the drive, trees in rows, the playground, goals, children
    for (let k = 0; k < 24; k++) { const t = k / 23, x = -4836 + t * 96, y = -7540 + (t < 0.6 ? t * 78 : 46.8 + (t - 0.6) * 24); palm([x, y], 9 + hash(k, 4305) * 2.5, 4310 + k); if (k % 2) bush(x + 2.5, y + 0.5, 1, 4340 + k); }
    for (let k = 0; k < 14; k++) if (k < 1 || k > 8) palm([-4812 + k * 4.4, -7651 - k * 0.7], 8 + hash(k, 4306) * 2, 4360 + k);   // none before the name
    for (const [x, y] of [[-4832, -7566], [-4829, -7576], [-4830, -7587], [-4832, -7598], [-4829, -7610], [-4832, -7634]] as P[]) palm([x, y], 8.5, Math.round(y));
    for (let k = 0; k < 15; k++) { tree([-4731 - (k < 6 ? (6 - k) * 1.4 : -(k - 6) * 0.2), -7535 - k * 8.2], 2.2 + hash(k, 4307), "leaf", 4380 + k); }
    for (let k = 0; k < 16; k++) tree([-4686 - k * 1.45 + hash(k, 4308) * 3, -7558 - k * 6.6], 2 + hash(k, 4309) * 1.2, k % 3 ? "leaf" : "pine", 4400 + k);
    playground([-4716, -7612], 6, 4311);
    for (const [x, y] of [[-4732, -7575.5], [-4692, -7583]] as P[]) { const z = heightAt(x, y); for (const e of [-3, 3]) rod([x + ACROSS[0] * e, y + ACROSS[1] * e], z, [x + ACROSS[0] * e, y + ACROSS[1] * e], z + 2.2, 0.1, 0xf8f8f6); rod([x - ACROSS[0] * 3, y - ACROSS[1] * 3], z + 2.2, [x + ACROSS[0] * 3, y + ACROSS[1] * 3], z + 2.2, 0.1, 0xf8f8f6); }
    for (let k = 0; k < 22; k++) person(-4730 + hash(k, 4312) * 36, -7562 - hash(k, 4313) * 30, 4420 + k);
    for (let k = 0; k < 8; k++) person(-4790 + hash(k, 4314) * 30, -7518 - hash(k, 4315) * 8, 4450 + k);
  },
};
