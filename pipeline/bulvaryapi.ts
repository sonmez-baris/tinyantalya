// The buildings along Dumlupınar Bulvarı other than its malls and the coach station: the waterworks, the unfinished halls north of
// them, the opera's workshops, the round emergency centre, warehouses; and the houses as satellites and the street show them.
import { builder } from "./build.ts";
import { type Hand, inKit, plain } from "./dumlupinar.ts";
import { look } from "./eskilara.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, disc, hash, inside, thick } from "./grid.ts";
import { C, type Known, Roof, Wall } from "./shapes.ts";
import { wide as breadth } from "./signs.ts";
import { measured } from "./measured.ts";

const HERE = GX < -3060 && GX + SPAN_X > -4800 && GY < 1980 && GY + SPAN_Y > -2300;
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
/** Drawn below, or footprints of what was pulled down. */
export const REPLACED_BULVAR = [432126257, 1396806385, 350784256, 431245390, 431245400, 431245406, 948018, 20000003486, 948020, 948021, 906888, 906868, 906870, 988430, 431245422, 900129, 988139, 906695];
/** Yards where only goods are stacked, and the banqueting house and the school drawn below, whatever was traced in them. */
const YARDS: P[][] = [[[-4230, 216], [-4200, 252], [-4186, 268], [-4156, 300], [-4060, 236], [-4050, 202], [-4103, 140], [-4138, 160], [-4168, 166]], [[-4306, 590], [-4240, 575], [-4186, 536], [-4224, 484], [-4274, 520], [-4308, 556]], [[-3302, -1366], [-3222, -1344], [-3208, -1388], [-3292, -1417]]];
export const bulvarClears = (x: number, y: number) => HERE && YARDS.some(p => inside(p, x, y));
/** Of the houses: storeys, and what covers them: ten more where the roof is a pitched one. */
const TOLD = measured<Record<string, [number, number]>>("dumlupinar-houses.json", {});
const SHEET: Known = { floors: 1, wall: Wall.PLAIN, wc: 0xd0cabd, rc: 0xaeb0b0, roof: Roof.METAL, floor: 4.6 };
/** A public building of the seventies under a roof of old tiles. */
const tiled = (floors: number): Known => ({ floors, wall: Wall.FLATS, wc: 0xf0e6d2, rc: 0xb8705a, roof: Roof.HIP, slope: 0.42, floor: 3.3 });
const KNOWN: Record<number, Known> = {
  1133916951: { floors: 2, wall: Wall.SLOTS, wc: 0x3c5f9a, rc: 0xc3cacd, roof: Roof.METAL, floor: 5 },     // the opera's stores and workshops
  432144687: { floors: 2, wall: Wall.RIBBON, wc: 0xeae0cc, rc: 0xd9cfbd, roof: Roof.FLAT, floor: 3.4 }, 432144693: { floors: 2, wall: Wall.RIBBON, wc: 0xeae0cc, rc: 0xd9cfbd, roof: Roof.FLAT, floor: 3.4 }, 432144671: { floors: 2, wall: Wall.RIBBON, wc: 0xeae0cc, rc: 0xdcd2c0, roof: Roof.FLAT, floor: 3.4 }, 432144698: { floors: 1, wall: Wall.RIBBON, wc: 0xeae0cc, rc: 0xd9cfbd, roof: Roof.FLAT, floor: 3.6 },   // the guards' barracks
  988171: { floors: 1, wall: Wall.PLAIN, wc: 0xeae0cc, rc: 0xdcd2c0, roof: Roof.FLAT, floor: 5 }, 906669: SHEET, 906696: SHEET, 906694: SHEET, 432144702: { floors: 1, wall: Wall.GLASS, wc: 0x8a979c, rc: 0x56668a, roof: Roof.METAL, floor: 5 }, 321800497: { floors: 1, wall: Wall.PLAIN, wc: 0xd9d2c6, rc: 0xa85a55, roof: Roof.METAL, floor: 5.4 }, 432144703: { floors: 1, wall: Wall.GLASS, wc: 0x8a979c, rc: 0xaaa99f, roof: Roof.FLAT, floor: 4.4 },   // the filling station and its workshops
  431536056: tiled(3), 431536072: tiled(2), 431536085: tiled(2), 431536140: tiled(2), 431536164: tiled(2), 431536167: tiled(2), 431536107: tiled(2), 431536142: { floors: 2, wall: Wall.RIBBON, wc: 0xd9cfc0, rc: 0x7b7478, roof: Roof.FLAT, floor: 3.6 }, 431536111: { ...SHEET, rc: 0xf1f0ec },   // the waterworks' grounds by the crossing with Gazi Bulvarı
  663495758: { floors: 5, wall: Wall.RIBBON, wc: 0xe6dccb, rc: 0xcfc6b8, roof: Roof.FLAT, floor: 3.4 },
  467510549: { floors: 8, wall: Wall.FLATS, wc: 0xe9c79a, rc: 0xdcd2c2, roof: Roof.FLAT, floor: 3.1 },     // Öğretmenevi
};
export const knownBulvar = (id: number): Known | undefined => KNOWN[id] ?? (TOLD[id] && look(id, ...TOLD[id]));

// ---- halls and blocks -----------------------------------------------------------------------------------------------
interface Block { p: P[]; h: number; wall: number; wc: number; roof: number; rc: number; floor?: number; slope?: number; up?: number }
const RAW = { wall: Wall.PLAIN, wc: 0xc9bfae, roof: Roof.PLAIN, rc: 0xd9cdb8 }, OFFICE = { wall: Wall.CURTAIN, wc: 0x5f8299, roof: Roof.SOLAR, rc: 0xe3e0d8, floor: 3.7 }, SHED = { wall: Wall.PLAIN, wc: 0xd0cabd, roof: Roof.METAL };
/** A hall in bays side by side from its first corner to its second, each with its own slope of sheet, dark and light by turns. */
const bays = ([a, b, c, d]: P[], n: number, dark: number, light: number): Block[] => Array.from({ length: 2 * n }, (_, i) => { const at = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], f = i / (2 * n), g = (i + 1) / (2 * n); return { p: [at(a, b, f), at(a, b, g), at(d, c, g), at(d, c, f)], h: i % 2 ? 8 : 7.4, ...SHED, roof: Roof.PLAIN, rc: i % 2 ? light : dark }; });
/** The terrace of the unfinished halls, and what stands on it: bare concrete. */
const DECK: P[] = ccw([[-4684.3, 1957], [-4635.6, 1935], [-4642, 1914.6], [-4665, 1921.6], [-4703.5, 1849], [-4695.8, 1840.4], [-4652, 1815], [-4594.4, 1781], [-4666, 1770.4], [-4669, 1787.8], [-4749.4, 1787.8], [-4748, 1802], [-4754, 1882.5], [-4714, 1889], [-4703.5, 1917], [-4695.8, 1931]]);
const BLOCKS: Block[] = [
  { p: [[-4750.2, 1846], [-4715.2, 1851.4], [-4712.6, 1832.4], [-4738, 1829], [-4734, 1803], [-4744, 1801]], h: 13.4, ...RAW, up: 5 }, { p: [[-4737.4, 1827.8], [-4713, 1831.4], [-4712.6, 1809.6], [-4731.4, 1807]], h: 11, ...RAW, up: 5 },
  { p: [[-4744.4, 1777], [-4680, 1788], [-4666.8, 1787], [-4667, 1771], [-4678, 1768], [-4743, 1757]], h: 9, ...RAW }, { p: [[-4744, 1785.6], [-4680, 1794.6], [-4679.6, 1788.6], [-4743.6, 1778]], h: 11.4, ...RAW },
  { p: [[-4696, 1864.6], [-4664, 1853.6], [-4673, 1833.6], [-4704, 1847]], h: 9.4, ...RAW },
  { p: [[-4684.9, 1736.4], [-4653.3, 1740.8], [-4648, 1705.5], [-4680.7, 1704]], h: 22.4, ...OFFICE }, { p: [[-4679.2, 1702.6], [-4648, 1705.5], [-4647, 1696.8], [-4677.6, 1692.4]], h: 9, ...OFFICE, roof: Roof.PLAIN }, { p: [[-4653, 1745.4], [-4638, 1746.6], [-4637.6, 1706.4], [-4647.8, 1705.6]], h: 18, ...OFFICE, roof: Roof.PLAIN, rc: 0xe9e6de },
  { p: [[-4642.3, 1735.7], [-4620.8, 1738.9], [-4615, 1710.2], [-4637.5, 1706.4]], h: 26, ...OFFICE }, { p: [[-4722, 1677], [-4675.7, 1684.8], [-4672, 1655], [-4718, 1650]], h: 14.8, ...OFFICE }, { p: [[-4675.7, 1684.8], [-4627, 1692], [-4626, 1664], [-4648, 1664], [-4672.6, 1662]], h: 14.8, ...OFFICE }, { p: [[-4634.6, 1705], [-4622.7, 1702.6], [-4624, 1692.4], [-4635.2, 1692.6]], h: 11, ...OFFICE, roof: Roof.PLAIN, wc: 0xe3e6e6 },
  ...bays([[-4202, 248.2], [-4142.4, 201.5], [-4169.7, 169.1], [-4228.5, 215.9]], 9, 0x8f514f, 0xa5655f), ...bays([[-4155.9, 297.6], [-4113.8, 262.3], [-4141.8, 231.5], [-4183.8, 266.8]], 7, 0x8f514f, 0xa5655f), ...bays([[-4113.8, 262.3], [-4090.3, 243.8], [-4120.6, 212.3], [-4141.8, 231.5]], 4, 0x83857f, 0x9a9b93),
  // the guards' vehicle sheds and gate; canopies of the filling station
  { p: [[-4580.5, 993.6], [-4569.5, 999.3], [-4564, 939.5], [-4571.2, 939]], h: 4, ...SHED, wall: Wall.GLASS, rc: 0xa9abaa }, { p: [[-4564, 1001.4], [-4559.6, 1002], [-4548.6, 942], [-4556, 940.4]], h: 4, ...SHED, wall: Wall.GLASS, rc: 0xb3b5b3 }, { p: [[-4593.2, 1024], [-4584.3, 1024], [-4584.3, 1000.2], [-4590, 999.3], [-4599.8, 984], [-4603.4, 984], [-4603.4, 990.4], [-4594.4, 1003]], h: 6, ...SHED, roof: Roof.PLAIN, wc: 0xe9e0ce, rc: 0xe3d9c6 },
  { p: [[-4580, 897.5], [-4557.9, 885], [-4561, 880], [-4581, 892]], h: 5.4, ...SHED, rc: 0xe9ebea }, { p: [[-4581, 892], [-4561, 880], [-4566, 872], [-4583, 884]], h: 5, ...SHED, wall: Wall.GLASS, rc: 0x9a9da0 }, { p: [[-4583.8, 838.6], [-4579.3, 838.6], [-4574.8, 807.3], [-4580.2, 807.3]], h: 5.6, ...SHED, rc: 0xf1f0ec }, { p: [[-4524.8, 813.6], [-4520, 810], [-4540, 781.4], [-4545.7, 784]], h: 5, ...SHED, rc: 0xaeb0b0 },
  { p: [[-4240.6, 569.4], [-4190, 536.3], [-4223.8, 488.8], [-4273, 523.8]], h: 7.4, wall: Wall.RIBBON, wc: 0xe3d3ba, roof: Roof.PLAIN, rc: 0xdccfb8, floor: 3.7 },
  { p: [[-4087.4, 228.5], [-4053.5, 202], [-4094, 153.4], [-4128, 181]], h: 10.4, ...SHED, rc: 0xaaa394 }, { p: [[-4128, 181], [-4094, 153.4], [-4103.5, 141.8], [-4137.4, 169.7]], h: 10.4, ...SHED, rc: 0xe6e6e2 },
];
/** Behind Erasta a banqueting house: red pyramids at the corners of its roof, and a fan-shaped tent on an oval terrace. */
const PYRAMIDS: P[] = [[-4240, 558.6], [-4262, 527.6], [-4203.8, 532.6], [-4226.3, 501.9]], TENT: P[] = [[-4298, 578.6], [-4285, 581.4], [-4268.6, 578.8], [-4259.6, 572.4], [-4280.6, 542.6], [-4290, 550], [-4297.6, 561.4]], OVAL: P[] = [[-4301, 581.4], [-4293.6, 587.6], [-4280, 589.4], [-4267.4, 586.4], [-4254, 578.2], [-4242, 569.6], [-4272.6, 525], [-4285, 535], [-4299, 550], [-4305, 562.6], [-4305.6, 573.8]];
/** The school past the towers of Meltem: four wings under tiles round two courts, and what joins them across the middle. */
const SCHOOL: P[][] = [[[-3299.4, -1370.6], [-3223.8, -1347.5], [-3227.6, -1362], [-3286, -1381.4]], [[-3223.8, -1347.5], [-3212.5, -1386.3], [-3226, -1382], [-3227.6, -1362]], [[-3212.5, -1386.3], [-3291.9, -1413.1], [-3283, -1399.6], [-3226, -1382]], [[-3291.9, -1413.1], [-3299.4, -1370.6], [-3286, -1381.4], [-3283, -1399.6]], [[-3266.6, -1375], [-3243, -1367.6], [-3240.4, -1382.6], [-3262.4, -1390.4]]];
/** Steps of timber going down to the museum under the way to the beach. */
const STAND: P[] = [[-3175.6, -2243.6], [-3153, -2219], [-3120, -2233.8], [-3107.9, -2253.4], [-3169.4, -2263]];
/** The emergency call centre: a tall round of blue glass, a lower one in front, a ring of terrace. */
const ROUND: P = [-4249.4, 50];
/** In front of the waterworks. */
const PLAZA: P = [-4696, 1711.4];

export function bulvarGround(paint: (p: P[], c: number, only?: (o: number) => boolean) => void) {
  if (!HERE) return;
  const off = (o: number) => o !== C.ASPHALT && o !== C.LINE;
  paint([[-4660, 1922], [-4640, 1914], [-4606, 1916], [-4600, 1894], [-4614, 1866], [-4640, 1880], [-4662, 1828], [-4626, 1802], [-4652, 1814], [-4696, 1840], [-4703, 1850]], C.CONCRETE, off);
  paint([[-4776, 1951], [-4704, 1916], [-4712, 1902], [-4776, 1932]], C.KORDON, off);
  paint([[-4738, 1711], [-4712, 1717], [-4708, 1728], [-4686, 1734], [-4680, 1692], [-4700, 1690], [-4716, 1701], [-4737, 1700]], C.PLAZA, off); paint(disc(...PLAZA, 5.5, 26), C.SLATE);
  for (const [r, a, b] of [[25, 2.3, 4], [30, 2.4, 3.9]]) { const l: P[] = []; for (let t = a; t < b; t += 0.1) l.push([PLAZA[0] + 6 + Math.cos(t) * r, PLAZA[1] + Math.sin(t) * r]); for (const q of thick(l, 1.4)) paint(q, C.PLAZA, off); }
  paint(disc(...ROUND, 25, 40), C.PAVERS, off); paint([[-3959, -257], [-3912, -262], [-3900, -306], [-3922, -334], [-3950, -340], [-3977, -324]], C.SOIL, off);
  paint([[-4597, 934], [-4599, 974], [-4581, 1003], [-4547, 999], [-4543, 956], [-4546, 942]], C.CONCRETE, off); paint([[-4592, 838], [-4588, 886], [-4560, 880], [-4520, 846], [-4497, 828], [-4540, 780], [-4577, 782]], C.CONCRETE, off); paint([[-4538, 912], [-4522, 935], [-4506, 921], [-4515, 908]], C.PAVERS, off); paint(disc(-4612, 1007, 6.4, 24), C.PLAZA, off); paint(disc(-4612, 1007, 4.4, 24), C.WATER);
  paint([[-3327, -1384], [-3306, -1384], [-3292, -1414], [-3284, -1424], [-3212, -1392], [-3210, -1400], [-3280, -1432], [-3322, -1428]], C.KORDON, off); paint(STAND, C.KORDON, off);
  // the park below the towers: a hard court, a playground, two half rounds of seats, paths of pale stone
  paint([[-4846, 1316], [-4778, 1322], [-4764, 1312], [-4757, 1240], [-4790, 1224], [-4858, 1236], [-4860, 1290]], C.LAWN, off); paint([[-4799.8, 1302.5], [-4780, 1304.7], [-4775, 1278.3], [-4800, 1274.7]], C.KORDON, off); paint([[-4814, 1271.7], [-4800, 1272.5], [-4800.8, 1255], [-4813.3, 1255]], C.ROSE, off); paint([[-4852.5, 1239.2], [-4838.4, 1242.4], [-4835, 1225], [-4850, 1228.4]], C.KORDON, off);
  for (const l of [[[-4860, 1304], [-4826, 1308]], [[-4818, 1276], [-4814, 1246], [-4818, 1230], [-4836, 1228]], [[-4814, 1246], [-4804, 1252], [-4776, 1262], [-4768, 1270]], [[-4850, 1280], [-4846, 1262], [-4844, 1242]], [[-4818, 1286], [-4800, 1288]]] as P[][]) for (const q of thick(l, 1.9)) paint(q, C.PLAZA, off);
  for (const [x, y, r] of [[-4850, 1280, 5.4], [-4816.6, 1259, 6]]) { paint(disc(x, y, r, 24), C.PLAZA, off); paint(disc(x, y, r - 1.8, 20), C.BRICKS, off); paint(disc(x, y, r - 3.4, 16), C.PLAZA, off); }
  paint([[-4186, 262], [-4142, 226], [-4118, 206], [-4140, 168], [-4160, 170], [-4142, 200], [-4200, 248]], C.CONCRETE, off);
  paint([[-4222, 30], [-4209, 38], [-4194, 26], [-4200, 16], [-4218, 15]], C.PLAZA, off); paint([[-4219, 28], [-4210, 33.6], [-4197.6, 25], [-4201, 19], [-4215, 19]], C.RIM); paint([[-4218.2, 27.6], [-4210, 32.6], [-4198.6, 24.8], [-4201.6, 19.8], [-4214.6, 19.8]], C.WATER);
}

export function bulvarShapes(kit: Hand) {
  if (!HERE) return;
  const { add, box, heightAt, person } = kit, { prism, turn } = builder(kit), foot = (p: P[]) => Math.min(...p.map(q => heightAt(...q)));
  if (DECK.some(q => inKit(...q))) {
    const g = foot(DECK); prism(DECK, g - 2, g + 5, plain(0xc3b8a6, 0xdccfb9));
    // joints cast in the terrace, and stumps of columns where the next storey never came
    for (let k = 0; k < 90; k++) { const x = -4690 + (k % 10) * 8.6 + Math.floor(k / 10) * 4.2, y = 1912 - Math.floor(k / 10) * 8.4 - (k % 10) * 3.6; if (inside(DECK, x, y) || x > -4604) continue; const b = heightAt(x, y); box(x, y, [0.87, -0.49], 0.9, 0.9, b - 0.3, b + 1.6 + hash(k, 1471) * 3, plain(0xbfb5a4, 0xd6cab6)); if (hash(k, 1472) < 0.3) turn(x, y, [[b + 1.6, 0.14], [b + 5.2, 0.1]], 0x9a5a40); }
    for (const [i, a] of DECK.entries()) { const b = DECK[(i + 1) % DECK.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2 - u[1] * 0.3, (a[1] + b[1]) / 2 + u[0] * 0.3, u, l, 0.4, g + 5, g + 5.7, plain(0xc3b8a6, 0xe3d8c4)); }
  }
  for (const { p, h, floor, up, ...o } of BLOCKS) { const q = ccw(p); if (!q.some(c => inKit(...c))) continue; const g = foot(q); prism(q, g - 1, g + h + (up ?? 0) * 0.4, { ...o, floor: floor ?? h }); if (o.wall === Wall.CURTAIN) q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 0.7, 0.7, g + h, g + h + 0.9, plain(0xe9e6de, 0xf4f2ec)); }); }
  if (inKit(-4631, 1708)) { const g = heightAt(-4628, 1703), text = "ASAT", cell = 1; box(-4626.4, 1707.6, [0.986, 0.166], breadth(text) * cell + 2, 0.5, g + 19, g + 24.4, plain(0x2461a8, 0x2461a8, { sign: { text, colours: [0xffffff], cell, rise: 0.8, left: 1, up: 0.7 }, bright: true })); }
  if (inKit(...PYRAMIDS[0])) {
    const u: P = [0.837, -0.547], g = foot(OVAL), T = foot(ccw([[-4240.6, 569.4], [-4190, 536.3], [-4223.8, 488.8], [-4273, 523.8]])) + 7.4; prism(ccw(OVAL), g - 1, g + 4, { wall: Wall.ARCHES, wc: 0xe3d3ba, rc: 0xe0d3bd, roof: Roof.PLAIN, floor: 4 });
    for (const [x, y] of PYRAMIDS) box(x, y, u, 14.6, 14.6, T - 0.4, T + 0.5, { wc: 0xb4685a, rc: 0xa85c52, roof: Roof.HIP, slope: 0.55 });
    for (const [x, y, l] of [[-4226, 551, 30], [-4236, 541.6, 40], [-4246, 533, 36], [-4238, 514.6, 32], [-4215, 520, 26]]) for (let t = -l / 2; t < l / 2; t += 4.4) box(x + u[0] * t, y + u[1] * t, u, 4.1, 5, T, T + 1 + (Math.round(t) & 1) * 0.3, plain(0xd3c4ac, Math.round(t) & 1 ? 0xe6dac6 : 0xcbbda6));
    const hub: P = [-4270, 560]; TENT.slice(0, -1).flatMap((a, i): [P, P][] => { const b = TENT[i + 1], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [[a, m], [m, b]]; }).forEach(([a, b], i) => prism(ccw([a, b, hub]), g + 4, g + 6.6 + (i % 2) * 0.5, plain(i % 2 ? 0xe9e4da : 0x8fa3ae, i % 2 ? 0xf4efe4 : 0xa9bac4)));
    box(-4278, 566.6, [0.79, -0.61], 32, 3, g + 6.6, g + 8, plain(0xe9e4da, 0xf4efe4)); for (let k = 0; k < 5; k++) turn(-4279 + k * 5.4, 541.6 + k * 7.6, [[g + 3.6, 4], [g + 6.2, 2.6], [g + 9.4, 0.2]], 0xf8f4ea);
  }
  if (inKit(...ROUND)) {
    const [x, y] = ROUND, g = heightAt(x, y); turn(x, y, [[g - 0.4, 22.6], [g + 3.4, 22.6], [g + 3.5, 22]], 0xd6cfc2); for (let k = 0; k < 30; k++) { const a = k * 0.2094; box(x + Math.cos(a) * 22.7, y + Math.sin(a) * 22.7, [-Math.sin(a), Math.cos(a)], 3.4, 0.2, g + 0.8, g + 2.6, plain(0x2c3a46)); }
    prism(disc(x + 1.4, y + 0.6, 16.4, 40), g + 3.4, g + 13.6, { wall: Wall.CURTAIN, wc: 0x4f86b8, rc: 0x9fb4cc, roof: Roof.PLAIN, floor: 3.4 }); prism(disc(x + 1.4, y + 0.6, 16.9, 40), g + 13.4, g + 14.4, plain(0xe3e6e6, 0xa9bdd3)); prism(disc(x - 9, y - 5, 11, 32), g + 3.4, g + 16, { wall: Wall.CURTAIN, wc: 0x5f93c0, rc: 0xb4c6d8, roof: Roof.PLAIN, floor: 3.2 }); prism(disc(x - 9, y - 5, 11.5, 32), g + 15.8, g + 16.8, plain(0xe3e6e6, 0xb9cadb));
    { const text = "112", cell = 0.8; box(x + 2, y - 23.2, [1, 0], breadth(text) * cell + 1.6, 0.4, g + 3.4, g + 7.8, plain(0xc8372d, 0xc8372d, { sign: { text, colours: [0xffffff], cell, rise: 0.7, left: 0.8, up: 0.45 }, bright: true })); }
    for (let k = 0; k < 6; k++) person(x - 10 + k * 5, y - 25 - (k % 2) * 2, k + 52000);
  }
  if (inKit(-4807, 1264)) { const [x, y] = [-4807, 1264], b = heightAt(x, y); box(x, y, [1, 0], 2, 2, b, b + 1.8, plain(0x3f9a4f, 0xe0b880)); box(x, y, [1, 0], 2.6, 2.6, b + 3.4, b + 3.6, { roof: Roof.HIP, slope: 0.8, wc: 0x3f9a4f, rc: 0x8fc93a }); for (const e of [-1, 1]) for (const f of [-1, 1]) turn(x + e, y + f, [[b, 0.1], [b + 3.4, 0.1]], 0xf0b23c); for (let k = 0; k < 6; k++) box(x + 1.4 + k * 0.6, y - k * 0.3, [0.9, -0.44], 0.75, 0.9, b, b + 1.7 - k * 0.28, plain(0xe5502f)); }
  for (const w of SCHOOL) if (inKit(...w[0])) { const q = ccw(w), g = foot(SCHOOL.flat()); prism(q, g - 1, g + 13.6, { wall: Wall.SCHOOL, wc: 0xeed8bc, rc: 0xb9735c, roof: Roof.HIP, slope: 0.42, floor: 3.4 }); }
  if (inKit(...STAND[0])) { const g = foot(STAND), u: P = [0.916, -0.4], n: P = [0.4, 0.916]; for (let k = 0; k < 8; k++) { const x = -3141 - n[0] * (k * 4.2 - 14), y = -2242 - n[1] * (k * 4.2 - 14), l = 40 + Math.min(k, 3) * 5; box(x, y, u, l, 3.9, g - 0.6, g + 3.6 - k * 0.42, plain(0xb9a88e, k & 1 ? 0xd3c3a8 : 0xc4b395)); for (let i = -2; i < 3; i++) box(x + u[0] * i * 8, y + u[1] * i * 8, n, 2.8, 0.5, g + 3.6 - k * 0.42, g + 4 - k * 0.42, plain(0x7a5a42, 0x8f6d50)); } }
  for (const [i, a] of [[-4712, 1722], [-4706, 1727], [-4726, 1713], [-4726, 1705], [-4716, 1698], [-4704, 1692]].entries()) if (inKit(a[0], a[1])) add({ k: "palm", x: a[0], y: a[1], b: heightAt(a[0], a[1]), h: 7 + hash(i, 1473) * 2, r: 2.5, seed: i });
}
