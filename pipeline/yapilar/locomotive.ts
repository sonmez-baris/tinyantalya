// The corner of DokumaPark south-west of the mill hall: the old TCDD steam locomotive 57009 (Henschel, 1933) and a white passenger car on their length of
// track; before them Dr. Burhanettin Onat children's library, built as an old "Antalya Gar" station: a tall green-banded middle with arched windows and a
// turquoise frieze under wide red eaves, two lower white wings, a stone terrace with iron railings; north of the track one plain reddish-brown court
// with its white sails and a small yard with sheds, west of it the paved park road with the round kiosk of the fountain where the ways meet.
// Places from OpenStreetMap and the satellite picture of 2026, the library and the car from Kepez municipality's and news photographs (2022-2023).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

/** Along the track (east-north-east), from the middle of the locomotive. */
const M: P = [-3879.4, 1269.5], U: P = [0.907, 0.421], N: P = [-0.421, 0.907];
const at = (u: number, n = 0): P => [M[0] + U[0] * u + N[0] * n, M[1] + U[1] * u + N[1] * n];

function engine(s: Stage) {
  const { box, plain, rod, turn, add } = s, z = s.heightAt(...M) + 0.25, black = plain(0x24262b, 0x34373d), red = plain(0xa8332c, 0xb8433a);
  // the track on sleepers
  for (const e of [-0.75, 0.75]) box(...at(-11, e), U, 44, 0.16, z - 0.2, z, plain(0x8d8478, 0xa9a196));
  for (let u = -33; u <= 11; u += 1.1) box(...at(u), N, 2.6, 0.45, z - 0.35, z - 0.18, plain(0x6a5242));
  // wheels: big drivers in the middle, small ones in front, red spokes
  for (const [u, r] of [[-7.4, 0.5], [-5.9, 0.5], [-3.6, 0.5], [-1.8, 0.85], [0.3, 0.85], [2.4, 0.85], [4.5, 0.85], [7, 0.55]]) for (const e of [-0.95, 0.95]) {
    const q = at(u, e);
    add({ k: "limb", from: [q[0], q[1], z + r], to: [q[0] - N[0] * 0.22 * Math.sign(e), q[1] - N[1] * 0.22 * Math.sign(e), z + r], r0: r, r1: r, c: 0x1d1f23, airy: true, dark: true });
    add({ k: "limb", from: [q[0], q[1], z + r], to: [q[0] + N[0] * 0.04 * Math.sign(e), q[1] + N[1] * 0.04 * Math.sign(e), z + r], r0: r * 0.45, r1: r * 0.45, c: 0xb0382e, airy: true, dark: true });
  }
  // frame, boiler, smoke box, chimney and domes, the cab and the tender
  box(...at(1.2), U, 13.2, 2.3, z + 1.5, z + 1.8, red);
  add({ k: "limb", from: [...at(-0.8), z + 2.9], to: [...at(6.6), z + 2.9], r0: 1.15, r1: 1.15, c: 0x2d3036, dark: true });
  add({ k: "limb", from: [...at(6.6), z + 2.9], to: [...at(7.5), z + 2.9], r0: 1.2, r1: 1.2, c: 0x17181b, dark: true });
  for (const u of [0.6, 3, 5.4]) add({ k: "limb", from: [...at(u), z + 2.9], to: [...at(u + 0.05), z + 2.9], r0: 1.18, r1: 1.18, c: 0x8d7a48, airy: true, dark: true });
  turn(...at(6.6), [[z + 3.9, 0.34], [z + 4.8, 0.3], [z + 4.85, 0.48], [z + 5.05, 0.44]], 0x17181b);
  turn(...at(3.8), [[z + 3.9, 0.55], [z + 4.4, 0.5], [z + 4.65, 0.15]], 0x2d3036);
  turn(...at(1.4), [[z + 3.9, 0.45], [z + 4.25, 0.4], [z + 4.45, 0.1]], 0xc9a44a);
  box(...at(-2.6), U, 3.2, 2.7, z + 1.8, z + 4.2, black);
  box(...at(-2.6), U, 3.6, 2.9, z + 4.2, z + 4.45, black);
  for (const e of [-1.37, 1.37]) box(...at(-2.6, e), U, 2, 0.06, z + 2.9, z + 3.8, plain(0x8fa4b0, 0x8fa4b0, { airy: true }));
  box(...at(-6.6), U, 4.4, 2.7, z + 1.1, z + 3.1, black);
  box(...at(-6.6), U, 3.8, 2.2, z + 3.1, z + 3.35, plain(0x1b1c1f, 0x17181b));
  for (const e of [-0.9, 0.9]) rod(at(7.9, e), z + 1.5, at(8.5, e), z + 1.5, 0.22, 0xb0382e);
  box(...at(8.1), N, 2.4, 0.3, z + 0.5, z + 1.5, red);
  // the passenger car behind it
  box(...at(-20.6), U, 19.4, 2.8, z + 1, z + 3.6, { wall: Wall.PLAIN, wc: 0xeeece6, rc: 0xeeece6 });
  for (const [h0, h1, c] of [[1.55, 1.85, 0xc0392f], [1.85, 2.05, 0x2f5592]] as const) box(...at(-20.6), U, 19.5, 2.9, z + h0, z + h1, plain(c, c, { airy: true }));
  for (let u = -29; u < -12; u += 1.7) for (const e of [-1.48, 1.48]) box(...at(u, e), U, 1, 0.06, z + 2.2, z + 3.1, plain(0x3a4a5a, 0x3a4a5a, { airy: true, neon: u % 3 < 1.5 ? 0xd9a860 : undefined }));
  box(...at(-20.6), U, 19.8, 3, z + 3.6, z + 3.95, plain(0x50698f, 0x5d779c));
  for (const u of [-28, -25.6, -15.6, -13.2]) for (const e of [-0.95, 0.95]) { const q = at(u, e); add({ k: "limb", from: [q[0], q[1], z + 0.5], to: [q[0] - N[0] * 0.2 * Math.sign(e), q[1] - N[1] * 0.2 * Math.sign(e), z + 0.5], r0: 0.5, r1: 0.5, c: 0x1d1f23, airy: true, dark: true }); }
}

/** The library's middle point and the way its front looks (south-south-east). */
const LIB: P = [-3888.5, 1255.4], F: P = [0.421, -0.907];
/** A point u metres along the library's front and f metres out before its middle line. */
const front = (u: number, f: number): P => [LIB[0] + U[0] * u + F[0] * f, LIB[1] + U[1] * u + F[1] * f];

function library(s: Stage) {
  const { box, plain, rod } = s, z = s.heightAt(...LIB), floor = z + 1.1, SAGE = 0x8fae8c, SEA = 0x4db3c0, RED = 0xa8463a, WHITE = 0xf3f0e6, GREEN = 0x4f7a5e;
  /** A stretch of the house from u0 to u1, its front f out, h high above the terrace, under wide eaves. */
  const wing = (u0: number, u1: number, f: number, h: number) => {
    const p = ccw([front(u0, f), front(u1, f), front(u1, -3.6), front(u0, -3.6)]);
    s.prism(p, z - 1, floor + h, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.36, wc: WHITE, rc: RED });
    s.prism(offset(p, 0.55), floor + h - 0.22, floor + h, plain(0x8a5a4a, RED, { airy: true }));
    for (let k = 0.2; k < h - 1; k += 0.6) for (const u of [u0 + 0.45, u1 - 0.45]) box(...front(u, f + 0.06), U, 0.9, 0.1, floor + k, floor + k + 0.3, plain(SAGE, SAGE, { airy: true }));
  };
  /** A tall window, round-headed if `arch`. */
  const window = (u: number, f: number, w: number, h: number, arch: boolean) => {
    box(...front(u, f + 0.08), U, w + 0.35, 0.1, floor + 0.55, floor + h + 0.15, plain(GREEN, GREEN, { airy: true }));
    box(...front(u, f + 0.14), U, w, 0.1, floor + 0.7, floor + h, plain(0x33424d, 0x33424d, { airy: true, neon: u % 4 < 2 ? 0xd9a860 : undefined }));
    box(...front(u, f + 0.2), U, 0.14, 0.1, floor + 0.7, floor + h, plain(WHITE, WHITE, { airy: true }));
    box(...front(u, f + 0.2), U, w, 0.1, floor + h * 0.6, floor + h * 0.6 + 0.12, plain(WHITE, WHITE, { airy: true }));
    if (arch) for (const [k, e] of [[0, 0.92], [1, 0.68], [2, 0.34]]) box(...front(u, f + 0.16), U, w * e, 0.1, floor + h + k * 0.18, floor + h + (k + 1) * 0.18, plain(0xdfe8ea, 0xdfe8ea, { airy: true }));
  };
  // the stone terrace, its steps and railing
  box(...front(0, 1.6), U, 24, 8.6, z - 0.6, floor, plain(0xb89c80, 0xc9bca4));
  for (const u of [-9, 9]) for (let k = 0; k < 4; k++) box(...front(u, 6 + k * 0.4), U, 2.2, 0.4, z - 0.4, floor - 0.28 * (k + 1), plain(0xc4b49a, 0xd8ccb4));
  for (let u = -12; u <= 12; u += 1) if (Math.abs(Math.abs(u) - 9) > 1.4) rod(front(u, 5.8), floor, front(u, 5.8), floor + 1, 0.07, 0x2b2f33);
  for (const [a, b] of [[-12, -10.4], [-7.6, 7.6], [10.4, 12]]) rod(front(a, 5.8), floor + 1, front(b, 5.8), floor + 1, 0.06, 0x2b2f33);
  wing(-11.2, -4.4, 2.8, 4);
  wing(4.4, 11.2, 2.8, 4);
  wing(-4.6, 4.6, 3.6, 6.3);
  // the middle's frieze and sage piers, the name
  box(...front(0, 3.68), U, 9.2, 0.1, floor + 3.7, floor + 5.2, plain(SEA, SEA, { airy: true }));
  for (const u of [-4.3, -1.5, 1.5, 4.3]) box(...front(u, 3.74), U, 0.6, 0.12, floor, floor + 5.3, plain(SAGE, SAGE, { airy: true }));
  for (const u of [-3, 0, 3]) window(u, 3.72, u ? 1.7 : 2, u ? 3.3 : 3.5, true);
  for (const u of [-9.6, -7.8, -6, 6, 7.8, 9.6]) window(u, 2.8, 1.1, 2.7, false);
  for (const u of [-9, 9]) { box(...front(u, -0.5), U, 0.7, 0.7, floor + 4.4, floor + 6, plain(WHITE)); box(...front(u, -0.5), U, 1, 1, floor + 6, floor + 6.15, plain(0x6a5a52)); }
  const n = front(0, 5.2);
  s.board(n[0], n[1], floor + 4.6, "ANTALYA GAR", 1, 0xffffff, 0x2e8c9a, true);
}

/** The court's edge, the park road west of it (its two sides) and the yard north-west of the court. */
const COURT: P[] = ccw([[-3945.6, 1286.2], [-3922.3, 1298.5], [-3903, 1308.5], [-3896, 1310], [-3883, 1283], [-3878, 1277], [-3892, 1270], [-3911, 1258], [-3914, 1252], [-3922, 1248.5], [-3928.5, 1251.5]]);
const ROAD: P[] = ccw([[-3963, 1325.5], [-3945.6, 1286], [-3928, 1250], [-3920, 1236.5], [-3900, 1246.5], [-3897, 1242], [-3919, 1231], [-3943, 1211], [-3962, 1214], [-3945.6, 1263], [-3956, 1286.6], [-3968, 1312]]);
const YARD: P[] = ccw([[-3952, 1301.8], [-3930.8, 1311.2], [-3924, 1298], [-3944.3, 1287.6]]);
const KIOSK: P = [-3942, 1241];

/** White cloth over an outline, drawn up to its ridge, on posts at the corners and between them. */
function sail(s: Stage, p: P[], z: number) {
  s.prism(p, z + 3.3, z + 3.45, { roof: Roof.TENT, slope: 0.3, wc: 0xf4f1e8, rc: 0xf8f5ee, airy: true });
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11));
    for (let k = 0; k < n; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; s.rod(q, z - 0.2, q, z + 3.4, 0.12, 0xd9dcdb); }
  }
}

function court(s: Stage) {
  const z = s.heightAt(-3912, 1280), { box, plain, rod, turn } = s;
  // the long eastern sail with its dark ridge, the two square ones side by side on the north
  sail(s, ccw([[-3885, 1323.1], [-3898.2, 1317.3], [-3883.1, 1282.8], [-3869.9, 1288.7]]), z);
  for (let t = 0.08; t < 0.93; t += 0.035) box(-3891.6 + 15.1 * t, 1320.2 - 34.5 * t, [0.4, -0.917], 1.45, 0.7, z + 5.6, z + 5.8, plain(0x8d8474, 0x8d8474, { airy: true }));
  sail(s, ccw([[-3928.7, 1310.7], [-3919.8, 1315], [-3913.8, 1301.8], [-3923, 1297.6]]), z);
  sail(s, ccw([[-3919.8, 1315], [-3911.7, 1318.8], [-3905.4, 1306], [-3913.8, 1301.8]]), z);
  // the sheds and stores of the yard under their tan and dark roofs
  for (const [x, y, l, w, h, rc] of [[-3933, 1303.5, 6, 4.4, 3, 0xb9805c], [-3929.5, 1299.5, 4, 3, 2.6, 0xc99a78], [-3941.5, 1297, 7, 3, 2.4, 0x55504c], [-3936, 1292.5, 5, 3, 2.2, 0x6e625a], [-3947, 1299, 4, 2.6, 2.2, 0x4f4a48]]) box(x, y, U, l, w, z - 0.4, z + h, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0x9a7a60, rc });
  // the fountain's eight-sided kiosk: white ring, slender columns, a stone-grey cap, four little piers about it
  turn(...KIOSK, [[z - 0.4, 3], [z + 0.6, 2.9]], 0xeae6da);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.2832 + 0.39, q: P = [KIOSK[0] + Math.cos(a) * 2.3, KIOSK[1] + Math.sin(a) * 2.3]; rod(q, z + 0.6, q, z + 3.2, 0.16, 0xf4f1ea); }
  turn(...KIOSK, [[z + 3.2, 2.9], [z + 3.5, 2.8]], 0xf1ede2);
  turn(...KIOSK, [[z + 3.5, 2.6], [z + 4.3, 1.9], [z + 4.9, 0.8], [z + 5.3, 0.1]], 0xb3aa9c);
  for (const e of [-3.3, 3.3]) for (const f of [-3.3, 3.3]) box(KIOSK[0] + e * 0.87 - f * 0.49, KIOSK[1] + e * 0.49 + f * 0.87, U, 1, 1, z - 0.4, z + 1, plain(0xeae6da));
  // the palms of the triangle bed, the trees about the court
  for (const [i, q] of ([[-3953, 1219], [-3948.5, 1216], [-3950, 1222]] as P[]).entries()) s.palm(q, 7 + i, 8420 + i);
  for (const [i, q] of ([[-3921, 1245], [-3917, 1243.5], [-3900, 1320], [-3869, 1284], [-3866, 1272], [-3906, 1244], [-3873, 1296], [-3949, 1307]] as P[]).entries()) s.tree(q, 2 + (i % 3) * 0.7, i % 3 ? "leaf" : "pine", 8400 + i);
}

export const locomotive: Resort = {
  name: "Tarihi Lokomotif 57009",
  zone: ccw([[-3968, 1312], [-3963, 1325.5], [-3930, 1323], [-3886, 1328], [-3873, 1303], [-3861, 1278], [-3863, 1267], [-3871, 1253], [-3876, 1246], [-3900, 1235], [-3919, 1228], [-3943, 1208], [-3963, 1211], [-3958, 1238], [-3948, 1262], [-3958, 1286]]),
  edges: [{ l: [[-3901, 1240], [-3877, 1251]], kind: "fence", h: 0.9, c: 0x8a5a3c }, { l: [...YARD, YARD[0]], kind: "fence", h: 1.6, c: 0x6e625a }],
  decks: [{ p: ccw([[-3960, 1318], [-3886, 1328], [-3861, 1278], [-3897, 1245], [-3955, 1215]]), out: 4 }],
  ground(g) {
    g.paint(this.zone, C.LAWN);
    g.paint(ROAD, C.PAVE);
    g.paint(COURT, C.RUSSET);
    g.paint(YARD, C.SOIL);
    g.way([at(-34), at(12)], 4.4, C.BALLAST);
    g.way([[-3871, 1290], [-3884, 1320]], 2.4, C.PAVERS);
    g.paint(ccw([[-3956, 1214], [-3944.5, 1212], [-3950, 1226]]), C.SOIL);
  },
  shapes(s) {
    engine(s);
    library(s);
    court(s);
    for (let i = 0; i < 6; i++) s.person(...at(-2 - i * 4.3, 6), 8500 + i);
    for (const q of [[-3955, 1290], [-3940, 1262], [-3927, 1236], [-3948, 1232]] as P[]) s.lamp(q, 4.2);
  },
  tree: () => null,
};
