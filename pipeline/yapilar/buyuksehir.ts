// The Metropolitan Municipality's offices on Adnan Menderes Bulvarı, beside the Andızlı cemetery's pines. An L of white blocks, five floors over an
// open ground floor behind an egg-crate of sunshades; solar panels over both wings, the round council hall and a dark green square with white light
// scoops on the southern block's roof, a louvred screen on a thin pier running out from its western end; in the elbow the paved forecourt with
// Atatürk, planters and lamps, behind it the car park of the service buses. Satellite 2026, Street View 2024, drone photographs. The dark board
// with the name hangs on a face that looks north, so only the flagpoles before it show.
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { arc, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 53.7, H = 21.6;
const WHITE = 0xf2f2ed, ROOF = 0xc4c3bc, RECESS = 0x4b5a5c;

/** The wing along the back street, the block across its southern end. */
const WING: P[] = [[-143.3, 1316.6], [-109.6, 1313.6], [-162.7, 1390.7], [-182, 1370.1]];
const BLOCK: P[] = [[-188.8, 1285.3], [-173.2, 1266.1], [-154.6, 1253.6], [-96.1, 1293.9], [-109.6, 1313.6], [-143.3, 1316.6]];
const HALL: P = [-159.5, 1279];
const ZONE: P[] = [[-230.8, 1347.6], [-200.4, 1371.4], [-182, 1372.7], [-163.5, 1393.8], [-151.6, 1385.9], [-139.7, 1371.4], [-118.6, 1337], [-97.5, 1308], [-72.4, 1281.6], [-79, 1260], [-88, 1245], [-104, 1236], [-127.8, 1231.5], [-146.3, 1238], [-170, 1250], [-188.6, 1271], [-209.7, 1301.4], [-236, 1323.9]];
/** The low stores behind the buses. */
const SHEDS: P[][] = [[[-99.9, 1255.2], [-94.8, 1247], [-81.9, 1255.2], [-87.2, 1263.4]], [[-114.6, 1245.3], [-112, 1239.7], [-105.4, 1244], [-102.7, 1240.7], [-94.8, 1247], [-100.1, 1254.6]]];
const FORECOURT: P[] = [[-228, 1346], [-199, 1369], [-183, 1368], [-144, 1316], [-188, 1285], [-203, 1299], [-214, 1320]];
const LAWN: P[] = [[-233, 1325], [-217, 1328], [-196, 1303], [-206, 1298], [-224, 1314]];
const PARK: P[] = [[-171, 1250], [-154, 1251], [-96, 1291], [-84, 1281], [-74, 1281], [-81, 1270], [-128, 1232.5], [-146, 1239]];

/** A face from `a` to `b` as seen from outside, its open floors behind a white grid: slabs, fins `bay` apart, a panel closing a cell here and there. */
function crate(s: Stage, a: P, b: P, from: number, bay: number, closed: number, seed: number) {
  const u = unit(a, b), n: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), count = Math.round(l / bay), w = l / count;
  const at = (d: number, out: number, long: number, deep: number, lo: number, hi: number, c = WHITE) => s.box(a[0] + u[0] * d + n[0] * out, a[1] + u[1] * d + n[1] * out, u, long, deep, Z + lo, Z + hi, plain(c, c, { bright: true }));
  const floors = Math.round((H - from) / 3.5), h = (H - from) / floors;
  for (let f = 0; f <= floors; f++) at(l / 2, 0.55, l, 1.1, from + f * h - 0.25, from + f * h + 0.3);
  for (let k = 0; k <= count; k++) at(k * w, 0.6, 0.45, 1.1, from, H);
  for (let k = 0; k < count; k++) for (let f = 0; f < floors; f++) { const r = hash(k, f, seed); if (r < closed) at((k + 0.5) * w + (r < closed / 2 ? -w / 4 : w / 4), 0.5, w / 2, 0.8, from + f * h + 0.3, from + (f + 1) * h - 0.25); else if (r > 0.9) at((k + 0.5) * w, 0.2, w * 0.8, 0.2, from + f * h + 0.3, from + f * h + 1.2, 0xbfd0cd); }
  // the columns of the open ground floor, and what parapet runs round the top
  for (let d = 2; d < l; d += 6.6) at(d, 0.7, 0.7, 0.7, -0.3, from);
  at(l / 2, 0.55, l, 1.2, H, H + 0.9);
}

function shapes(s: Stage) {
  const { prism, box, rod, turn, lamp, person, solar, rooms, flags, coach, car } = s;
  const shell = (p: P[]) => {
    prism(p, Z - 1, Z + 4, { wall: Wall.GLASS, wc: 0x8a9698, rc: ROOF });
    prism(p, Z + 4, Z + H, plain(RECESS, ROOF));
    prism(p, Z + H, Z + H + 0.8, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: ROOF });
  };
  shell(WING); shell(BLOCK);
  crate(s, [-182, 1370.1], [-143.3, 1316.6], 4, 2.6, 0.38, 3);
  crate(s, [-154.6, 1253.6], [-96.1, 1293.9], 7.6, 3.4, 0.2, 5);
  crate(s, [-188.8, 1285.3], [-173.2, 1266.1], 4, 4.1, 0.6, 7);
  crate(s, [-173.2, 1266.1], [-154.6, 1253.6], 4, 3.2, 0.3, 9);
  // two storeys of glass at the foot of the south-east face, a canopy over its door, the stair tower with its open landings at the eastern corner
  const u = unit([-154.6, 1253.6], [-96.1, 1293.9]), n: P = [u[1], -u[0]], q = (d: number, out = 0): P => [-154.6 + u[0] * d + n[0] * out, 1253.6 + u[1] * d + n[1] * out];
  box(...q(33, 0.2), u, 64, 0.5, Z - 1, Z + 7.6, { wall: Wall.GLASS, wc: 0xb9c6c4, rc: WHITE });
  for (let d = 3; d < 62; d += 5.2) rod(q(d, 0.9), Z - 0.2, q(d, 0.9), Z + 7.6, 0.22, WHITE);
  box(...q(40, 2.4), u, 12, 4.6, Z + 3.6, Z + 4, plain(WHITE));
  box(...q(65.5, 1.2), u, 9, 2.8, Z - 1, Z + H + 1.6, plain(WHITE, ROOF, { bright: true }));
  for (let f = 1; f < 6; f++) box(...q(64.5, 2.66), u, 5, 0.12, Z + f * 3.5 + 0.9, Z + f * 3.5 + 2.9, plain(0x33404a));
  rooms([q(2, 1), q(60, 1)], Z + 7.9, 4, 3.5, 3.4, 0.3);

  // the screen that runs out from the western end: louvres high up between two beams, a tapering pier at its tip
  const A: P = [-185, 1281.5], B: P = [-202.5, 1298], v = unit(A, B), long = Math.hypot(B[0] - A[0], B[1] - A[1]), mid: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  for (let h = 9.6; h < H; h += 1.25) box(...mid, v, long, 0.5, Z + h, Z + h + 0.55, plain(WHITE, WHITE, { bright: true }));
  box(...mid, v, long, 1, Z + 8.4, Z + 9.6, plain(WHITE)); box(...mid, v, long + 1.4, 1.2, Z + H, Z + H + 1.4, plain(WHITE));
  for (const [t, w] of [[0, 3], [7, 2.6], [15, 2.1]] as const) box(B[0], B[1], v, w, 1.3, Z + t - 0.3, Z + (t ? (t > 10 ? H + 2.6 : 15) : 7), plain(WHITE, WHITE, { bright: true }));

  // roofs: panels in rows, the council hall, the green square and its scoops, the plant
  const along = unit([-182, 1370], [-143.3, 1316.6]), across = unit([-154.6, 1253.6], [-96.1, 1293.9]), top = Z + H;
  const field = (p: P[], way: P) => { prism(p, top + 0.75, top + 0.9, plain(0x9a9c99, 0x8f918e)); solar(p, top + 0.85, way, 1.9); };
  field([[-171, 1356], [-163, 1361.5], [-137, 1323], [-146, 1317.5]], along);
  field([[-161, 1363.5], [-153, 1368.5], [-126.5, 1329.5], [-134.5, 1324.5]], along);
  field([[-179.5, 1370.5], [-172.5, 1374.5], [-164.5, 1362], [-172, 1357]], along);
  field([[-128.5, 1311], [-118, 1317.5], [-106.5, 1299.5], [-117.5, 1293]], along);
  field([[-182.5, 1290], [-178.5, 1283.5], [-160.5, 1295.5], [-164.5, 1302]], across);
  field([[-159.5, 1262.5], [-154, 1255.5], [-138.5, 1266], [-143.5, 1273.5]], across);
  field([[-135.5, 1277], [-130.5, 1269.5], [-109.5, 1284], [-114.5, 1291.5]], across);
  const ring = arc(HALL, 12.6, 0, 360, 24).slice(0, -1);
  prism(ring, top + 0.8, top + 3.6, { wall: Wall.RIBBON, wc: WHITE, rc: 0x8ea183, floor: 2.9 });
  prism(arc(HALL, 13.2, 0, 360, 24).slice(0, -1), top + 3.6, top + 4, plain(WHITE, WHITE, { bright: true }));
  prism(arc(HALL, 11.6, 0, 360, 24).slice(0, -1), top + 3.9, top + 4.2, plain(0x7d9172, 0x8ea183));
  // the slats that shade its skylights, in ranks
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = HALL[0] + across[0] * i * 2.9 - across[1] * j * 2.9, y = HALL[1] + across[1] * i * 2.9 + across[0] * j * 2.9; if (Math.hypot(i, j) < 3.6) box(x, y, (i + j) & 1 ? across : [-across[1], across[0]], 2.3, 0.7, top + 4.2, top + 4.55, plain(0xd9dcd8, 0xeef0ec)); }
  prism([[-149.5, 1298.6], [-138, 1277.8], [-117.8, 1288.4], [-130.3, 1309.2]], top + 0.7, top + 1.1, plain(0x5f735b, 0x6d8466));
  for (const [k, [x, y]] of ([[-139.5, 1297], [-134, 1300], [-133.5, 1292], [-128.5, 1295.5], [-137, 1287.5], [-130, 1288]] as P[]).entries()) {
    const w = k % 2 ? across : along, m: P = [-w[1], w[0]], p: P[] = [[x - w[0] * 2 - m[0] * 1.4, y - w[1] * 2 - m[1] * 1.4], [x + w[0] * 2 - m[0] * 1.4, y + w[1] * 2 - m[1] * 1.4], [x + w[0] * 2 + m[0] * 1.4, y + w[1] * 2 + m[1] * 1.4], [x - w[0] * 2 + m[0] * 1.4, y - w[1] * 2 + m[1] * 1.4]];
    prism(p, top + 1, top + 4, { roof: Roof.SEAM, wc: 0xb9bdbb, rc: 0xf4f5f1, plane: [w[0] * 0.6, w[1] * 0.6, top + 2.4 - (x * w[0] + y * w[1]) * 0.6] });
  }
  s.plant([[-132, 1315], [-116, 1304], [-104, 1297], [-112, 1312], [-125, 1322]], top + 0.8, 5, 11);
  box(-170, 1346, along, 6, 4, top + 0.8, top + 2.8, plain(WHITE, 0xb6bbb8)); box(-170.5, 1348, along, 2, 2, top + 2.8, top + 3.6, plain(WHITE));
  s.plant([[-166, 1388], [-163, 1372], [-148, 1364], [-156, 1382]], top + 0.8, 3, 12);

  for (const [i, p] of SHEDS.entries()) prism(p, Z - 1, Z + 3.4 - i * 0.4, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xdcd9d0, rc: 0xc9cbc6 });

  // the forecourt: Atatürk on a black plinth, three flags before the door, lamps, people; planters are on the ground
  box(-192, 1335, along, 3.4, 3.4, Z - 0.2, Z + 1, plain(0x33363a, 0x47494d)); box(-192, 1335, along, 1.6, 1.6, Z + 1, Z + 2.6, plain(0x26282c));
  turn(-192, 1335, [[Z + 2.6, 0.6], [Z + 4.4, 0.45], [Z + 4.7, 0.2], [Z + 5.2, 0.38], [Z + 5.6, 0.12]], 0x4a4438);
  flags([[-172, 1311], [-164, 1316]], 3, [0xe30a17, 0xf4f4f0, 0x2f7fb8]);
  for (const q of [[-211, 1337], [-201, 1353], [-199, 1319], [-189, 1346], [-181, 1326], [-171, 1334], [-188, 1304], [-165, 1346], [-206, 1361]] as P[]) lamp(q, 7);
  // the plane by the wing, the pines and palms at the lawn's edge, clipped balls in the beds
  s.tree([-173.5, 1352], 3.4, "leaf", 71);
  for (const [k, q] of ([[-224, 1322], [-217, 1315], [-211, 1308], [-204, 1302], [-214, 1323], [-206, 1311]] as P[]).entries()) if (k % 3 === 2) s.palm(q, 8.5); else s.tree(q, 2.2 + hash(k, 72) * 1.2, k % 2 ? "pine" : "leaf", 72 + k);
  for (const [k, q] of ([[-204.5, 1348], [-212, 1330], [-196.5, 1355], [-196, 1360], [-219, 1339], [-182.5, 1339.5], [-197, 1327]] as P[]).entries()) s.bush(q[0], q[1], 0.9 + hash(k, 73) * 0.5, 80 + k);
  for (let k = 0; k < 22; k++) { const x = -222 + hash(k, 13) * 66, y = 1296 + hash(k, 14) * 64; if (inside(FORECOURT, x, y) && s.clear(x, y, 0.6)) person(x, y, k * 7 + 1); }
  // the service buses and vans behind
  const t = unit([-125, 1267.8], [-101.4, 1283.6]), across2: P = [-t[1], t[0]];
  for (let k = 0; k < 9; k++) if (hash(k, 15) < 0.85) car(-122 + t[0] * k * 3.3, 1267 + t[1] * k * 3.3, across2, 300 + k);
  for (let k = 0; k < 7; k++) if (hash(k, 16) < 0.8) coach(-113 + t[0] * k * 4.1, 1254 + t[1] * k * 4.1, across2, 9.5, k % 3 ? 0xf4f4f0 : 0xd9dcdb);
}

export const buyuksehir: Resort = {
  name: "Antalya Büyükşehir Belediyesi", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 3 }],
  lamps: [[[-229, 1345], [-202, 1367]]],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    g.paint(FORECOURT, C.PLAZA);
    g.paint(PARK, C.PARKING);
    g.way([[-232, 1323], [-210, 1300], [-188, 1270], [-168, 1251], [-146, 1240], [-127, 1234]], 5.5, C.ASPHALT);
    g.paint(LAWN, C.LAWN);
    g.ring(LAWN, 0.6, C.KERB);
    // the drive before the door, striped, and the planters: slim beds, pointed ones, rounded ones with red earth
    for (let k = 0; k < 4; k++) g.way([[-176.5 - k * 2.2, 1319.5 + k * 3.2], [-190 - k * 2.2, 1310 + k * 3.2]], 0.35, C.LINE);
    const bed = (x: number, y: number, a: number, l: number, w: number, c: number) => { const u: P = [Math.cos(a), Math.sin(a)], p: P[] = arc([0, 0], 1, 0, 360, 12).slice(0, -1).map(([p, q]): P => [x + u[0] * p * l - u[1] * q * w, y + u[1] * p * l + u[0] * q * w]); g.paint(p, c); g.ring(p, 0.5, C.RIM); };
    for (const [x, y, a] of [[-182.5, 1339.5, -0.95], [-188.5, 1347.5, -0.95], [-197, 1327, 0.62], [-205, 1338, 0.62]]) bed(x, y, a, 4.6, 1.4, C.BEDS);
    for (const [x, y] of [[-204.5, 1348], [-212, 1330], [-196.5, 1355]]) bed(x, y, 0.62, 3.6, 2.4, C.BEDS);
    bed(-196, 1360, 0.62, 4, 2, C.LAWN); bed(-219, 1339, -0.95, 6, 2.2, C.BEDS);
  },
  shapes,
  // trees stand on the lawns and along the streets, none on the paving of the forecourt or on the roofs
  tree: (x, y, _r, k) => (inside(WING, x, y) || inside(BLOCK, x, y) || (inside(FORECOURT, x, y) && !(x < -205 && y < 1330)) || inside(PARK, x, y) ? null : k < 0.5 ? "pine" : "leaf"),
};
