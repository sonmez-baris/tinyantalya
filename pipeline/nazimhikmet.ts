// Nazım Hikmet Fuar ve Kongre Merkezi at Pınarbaşı: a white box lifted over a dark ground floor, tall fins and orange slots down
// both sides, a deep porch that a broad stone ramp climbs to; the culvert beside it, the school, and the flats round about.
// Read off satellite images; looks from the architects' photographs, others up to 2025, and street views of 2024.
import { builder, type Kit } from "./build.ts";
import { ccw, craft, plan } from "./craft.ts";
import { type Hand, inKit, plain } from "./dumlupinar.ts";
import { level } from "./falezotel.ts";
import { CP, GX, GY, type P, PPM, SPAN_X, SPAN_Y } from "./geo.ts";
import { hash, inside, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Known, type Prism, Roof, Wall } from "./shapes.ts";
import { wide as breadth } from "./signs.ts";
import { seen, seenSoil } from "./soil.ts";
import { measured } from "./measured.ts";

const HERE = GX < -4062 && GX + SPAN_X > -4362 && GY < -2100 && GY + SPAN_Y > -2504;
const ZONE: P[] = [[-4362, -2340], [-4332, -2262], [-4352, -2215], [-4354, -2140], [-4306, -2128], [-4200, -2118], [-4128, -2100], [-4078, -2140], [-4072, -2230], [-4062, -2330], [-4076, -2404], [-4128, -2446], [-4150, -2500], [-4216, -2504], [-4290, -2470], [-4340, -2430]];
/** Everything in here was measured: ground, trees, what stands on it. */
export const nazimHikmet = (x: number, y: number) => HERE && inside(ZONE, x, y);
const A = plan(-4285, -2170, 6.821);

/** The hall lies askew: `s` metres from its north end towards the ramp, `t` across it from the west side. */
const O = A.at(243, 497), U: P = [0.344, -0.939], V: P = [0.939, 0.344], L = 88, W = 39.5, at = (s: number, t: number): P => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t], slab = (s0: number, s1: number, t0: number, t1: number) => ccw([at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]);
const PLOT = A.plot(130, 350, 355, 278, 480, 215, 548, 205, 700, 700, 840, 1245, 545, 1418, 470, 1290, 400, 1060, 205, 480), RAMP = A.line(570, 1075, 700, 1040, 765, 1275, 680, 1302), TERRACE = [at(80, 0.6), at(80, W - 0.6), at(L + 0.6, W - 0.6), A.at(700, 1040), A.at(570, 1075), A.at(515, 1042), at(L + 0.6, 0.6)];
const LAWNS: P[][] = [A.plot(150, 375, 240, 335, 270, 395, 165, 425), A.plot(280, 325, 355, 290, 380, 345, 290, 380), A.plot(480, 1142, 545, 1120, 606, 1310, 530, 1352, 500, 1290), A.plot(562, 1085, 585, 1112, 674, 1290, 640, 1303), A.plot(722, 1095, 742, 1080, 826, 1250, 768, 1266)], VERGE = [A.line(205, 500, 285, 740, 375, 1000, 480, 1270), A.line(560, 215, 610, 340, 665, 500, 715, 690, 770, 920, 822, 1100, 862, 1240)];
const POOL = A.plot(449, 1064, 512, 1044, 532, 1098, 470, 1135), PLAZA = A.plot(486, 1360, 530, 1356, 640, 1314, 770, 1270, 872, 1238, 880, 1252, 846, 1300, 545, 1424), GARAGE = A.plot(445, 290, 490, 255, 530, 395, 485, 408), PASSAGE = A.line(527, 1050, 620, 1312), DITCH = A.line(520, 262, 585, 400, 640, 520, 672, 690, 725, 900, 772, 1080, 822, 1248), BANK = A.line(540, 218, 585, 340, 640, 500, 690, 690, 745, 920, 795, 1100, 836, 1250);
const YARD: P[] = ccw([[-4211, -2446], [-4205, -2392], [-4161, -2374], [-4153, -2434], [-4171, -2493], [-4193, -2501], [-4215, -2477]]);

const PICTURE = await seen("nazimhikmet-ground.png", -4370, -2095, 320, HERE);
/** Lawns, bare earth and scrub as satellites see them. */
export function nazimHikmetSoil(cls: Uint8Array, coastAt: (x: number, y: number) => number) { if (HERE) seenSoil(cls, [...ZONE, ZONE[0]], PICTURE, coastAt); }

const ROADS = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK]), off = (o: number) => !ROADS.has(o), dry = (o: number) => o !== C.ASPHALT && o !== C.LINE;
export function nazimHikmetGround(paint: Kit["paint"], ter: Float32Array, heightAt: Kit["heightAt"]) {
  if (!HERE) return;
  const way = (l: P[], w: number, c: number, only: (o: number) => boolean = off) => { for (const q of thick(l, w)) paint(q, c, only); }, ring = (p: P[], w: number, c: number) => { for (const q of thick([...p, p[0]], w)) paint(q, c, off); };
  level(ter, PLOT, heightAt(...at(44, W / 2)), 5);
  // bays for cars under the trees on both streets, stones with grass between them
  for (const [i, l] of VERGE.entries()) { way(l, i ? 7 : 9, C.LAWN, dry); way(l.map(([x, y]): P => [x - V[0] * (i ? -0.6 : 0.8), y - V[1] * (i ? -0.6 : 0.8)]), 5, C.SETTS, dry); }
  paint(PLOT, C.PAVE, dry); paint(PLAZA, C.PAVERS, dry); way(A.line(515, 1392, 560, 1376, 870, 1262), 0.7, C.AMBER, dry); way(A.line(640, 1318, 652, 1352), 0.7, C.AMBER, dry);
  for (const p of LAWNS) { paint(p, C.LAWN); ring(p, 0.45, C.RIM); } way(PASSAGE, 3.6, C.FLAGS, dry); way(PASSAGE.map(([x, y]): P => [x - 2, y - 0.7]), 0.4, C.RIM, dry); way(PASSAGE.map(([x, y]): P => [x + 2, y + 0.7]), 0.4, C.RIM, dry);
  ring(POOL, 0.8, C.RIM); paint(POOL, C.AZURE); paint(GARAGE, C.CONCRETE, dry); for (let k = 0; k < 7; k++) { const a = A.at(449 + k * 6, 300 + k * 16), b = A.at(490 + k * 5.4, 268 + k * 18); way([a, b], 0.3, C.RIM, o => o === C.CONCRETE); }
  way(DITCH, 7, C.LAWN, dry); way(DITCH, 4.4, C.CONCRETE, dry); way(DITCH, 2.6, C.RIVER, dry); way(DITCH, 2.4, C.POND, dry);
  paint(YARD, C.TARMAC, dry); paint(ccw([[-4173, -2398], [-4159, -2394], [-4161, -2436], [-4171, -2438]]), C.CLAY); paint(ccw([[-4207, -2452], [-4172, -2456], [-4176, -2482], [-4194, -2492], [-4209, -2476]]), C.CLAY); way([[-4190, -2454], [-4192, -2488]], 0.2, C.LINE, o => o === C.CLAY); paint(ccw([[-4193, -2384], [-4166, -2377], [-4163, -2386], [-4170, -2394], [-4192, -2397]]), C.LAWN);
}

/** Its footprint, drawn here instead. */
export const REPLACED_NAZIM = 1187262309;
const WHITE = 0xf0ece3, GREY = 0xb9b7b2, BROWN = 0x93685a, TOLD: Record<number, Known> = {
  // four storeys nearly everywhere: pale flats with roofs in white, grey or worn brown
  ...Object.fromEntries(([[663809737, BROWN], [1433521071, BROWN], [1433521072, GREY], [663809739, 0xa3483f], [1433521074, GREY], [1433521073, GREY], [1433521075, WHITE], [634355541, WHITE], [1433521291, BROWN], [651018220, GREY], [663809742, WHITE], [1433521289, GREY], [663809741, BROWN], [1433521089, BROWN], [1433521088, WHITE], [663809740, GREY], [1433521076, WHITE], [1433521077, GREY], [1433521078, WHITE], [1433521064, BROWN], [1433521066, WHITE], [1433521065, BROWN], [1433521067, BROWN],
    [634184972, BROWN], [467610797, WHITE], [467610796, GREY], [663809738, WHITE], [1433521081, WHITE], [1433521082, WHITE], [1433521083, BROWN], [1433521084, WHITE], [634184971, WHITE], [1433521080, BROWN], [1433521079, BROWN], [956239520, WHITE], [956239521, BROWN], [467610798, BROWN], [1433521326, BROWN], [651018225, GREY], [651018227, GREY], [651018226, BROWN], [651018228, GREY], [1433521327, WHITE], [467602145, 0xa85a48], [1433521070, BROWN], [1433521069, GREY]] as [number, number][])
    .map(([id, rc], i): [number, Known] => [id, { floors: 4, wall: Wall.FLATS, wc: [0xf4f1ea, 0xf0e4ce, 0xe6e3dc, 0xf2ddc4, 0xe3d3c0][i % 5], rc, roof: Roof.FLAT, floor: 3.1 }])),
  1433521086: { floors: 2, wall: Wall.PLAIN, wc: 0xe9dcc6, rc: BROWN, roof: Roof.HIP, slope: 0.3, floor: 3 },
  651018221: { floors: 3, wall: Wall.SCHOOL, wc: 0xe9dfcc, rc: 0xa9604c, roof: Roof.HIP, slope: 0.16, floor: 3.7 }, 1559880196: { floors: 1, wall: Wall.SCHOOL, wc: 0xe9dfcc, rc: 0x8a5348, roof: Roof.HIP, slope: 0.2, floor: 3.6 },
};
export const knownNazim = (id: number): Known | undefined => TOLD[id];

/** Every crown satellites see: [x, y, radius]. */
const TREES = HERE ? measured<number[][]>("nazimhikmet-trees.json", []) : [];
const NOT = new Set<number>([C.ASPHALT, C.LINE, C.POND, C.RIVER, C.AZURE, C.PAVERS, C.FLAGS, C.CLAY, C.CONCRETE]), OPEN = new Set<number>([C.ASPHALT, C.PAVERS, C.FLAGS]);

export function nazimHikmetShapes(kit: Hand) {
  if (!HERE) return;
  const { add, box, heightAt, classAt, clear, person, car } = kit, { prism, turn } = builder(kit), { rod, bush, block, hedge, parasol } = craft(kit), on = (q: P) => inKit(...q);
  const g = heightAt(...at(44, W / 2)), lid = (s0: number, s1: number, t0: number, t1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(slab(s0, s1, t0, t1), g + z0, g + z1, plain(wc, rc, o));
  const panel = (s: number, t: number, w: number, z: number, lines: string[], ink: number, back: number) => { const c = at(s, t + w / 2), cell = 1.35 / PPM, rise = cell / CP; lines.forEach((text, i) => box(...c, V, w, 0.3, g + z - (i + 1) * rise * 7, g + z - i * rise * 7, plain(back, back, { sign: { text, colours: [ink], cell, rise, left: (w - breadth(text) * cell) / 2, up: rise }, bright: true, airy: true }))); };
  const SKIN = 0xf2f1ec, DARK = 0x3d4145, ORANGE = 0xd9542c, TOP = 15.2;

  { // ---- the hall: glass and dark columns below, the white box over them
    prism(slab(9, 79, 6, W - 6), g - 1, g + 5.6, { wall: Wall.GLASS, wc: 0x5b6065, rc: DARK, floor: 5 }); for (const s of [4, 82]) lid(s, s + 4, 9, 20, -1, 5.6, DARK); for (let s = 3; s < L; s += 6.8) for (const t of [2, W - 2]) box(...at(s, t), U, 1.5, 1.5, g - 1, g + 5.7, plain(DARK, DARK));
    lid(0, L, 0, W, 5.6, 6.5, 0xe3e2dd, 0xcfc9bd); lid(7, 81, 1, W - 1, 6.5, 14.2, ORANGE, 0x8a4630);
    // down each side broad panels and narrow fins by turns; behind them the roof reaches inward in strips, with dark slots between
    for (let k = 0, s = 7.2; k < 16; k++, s += 4.62) for (const e of [0, 1]) { const inner = (a: number) => (e ? W - a : a), strip = (s0: number, s1: number, z0: number, z1: number, a: number, b: number, rc = SKIN) => lid(s0, s1, Math.min(inner(a), inner(b)), Math.max(inner(a), inner(b)), z0, z1, SKIN, rc); strip(s, s + 2, 5.7, TOP, 0, 0.9); strip(s + 3, s + 3.6, 5.7, TOP, 0, 0.9); strip(s + 2, s + 4.62, 5.7, 10.2, 0.25, 0.9); strip(s, s + 2, 14, TOP - 0.3, 0.9, 10.4, k % 3 ? 0xecebe6 : 0xe0dfda); strip(s + 3, s + 3.6, 14, TOP - 0.4, 0.9, 7.4, 0xd6d5d0); strip(s + 2, s + 4.62, 14, 14.5, 8.6, 10.4, 0xc9c8c3); }
    lid(5, 82, 10.2, W / 2, 13.3, TOP + 0.5, 0xe9e8e3, 0xf4f3ee); lid(5, 82, W / 2, W - 10.2, 13.3, TOP + 0.2, 0xe0dfda, 0xeae9e4); lid(38, 38.7, 10.2, W - 10.2, TOP, TOP + 0.9, 0xd9d8d3, 0xf8f7f3); lid(5, 82, 10, 10.7, TOP, TOP + 1, 0xd9d8d3, 0xf8f7f3); lid(5, 82, W - 10.7, W - 10, TOP, TOP + 0.8, 0xd9d8d3, 0xf8f7f3); for (const [s, t] of [[14, 15], [24, 26], [52, 14], [66, 25], [73, 16]]) box(...at(s, t), U, 1.6, 1.2, g + TOP, g + TOP + 1.5, plain(0xc9ccca, 0xdfe0da));
    // the porches: at both ends the shell runs on as a deep white frame
    for (const [a, b, back] of [[81, L, 81.4], [0, 7, 6.4]]) { lid(a, b, 0, W, TOP - 1.3, TOP + 0.1, SKIN, 0xf6f5f1); for (const t of [0, W - 0.9]) lid(a, b, t, t + 0.9, 5.7, TOP - 1.3, SKIN); prism(slab(back - 0.4, back, 1, W - 1), g + 6.5, g + TOP - 1.3, { wall: Wall.GLASS, wc: 0xf0eee8, rc: DARK, roof: Roof.PLAIN }); }
    panel(L - 1, W - 14, 12, 12.2, ["NAZIM HIKMET", "KONGRE"], 0x2f4fa8, 0xf4f1ea); lid(L - 1.4, L - 1.1, 2.2, 8.4, 6.5, 11.3, 0xf4f1ea); { const [x, y] = at(L - 1, 5.2); box(x, y, V, 1.7, 0.2, g + 9, g + 10.8, plain(0x2b2f3a, 0x2b2f3a, { airy: true })); for (let k = 0; k < 3; k++) box(x, y, V, 4.6 - k * 0.7, 0.2, g + 8.3 - k * 0.6, g + 8.55 - k * 0.6, plain(0x6d7486, 0x6d7486, { airy: true })); }
  }
  { // ---- the terrace and the ramp: courses of stone falling to the street, planks to sit on down one side
    prism(ccw(TERRACE), g + 5.6, g + 6.5, plain(0x55585b, 0xc9b69f)); for (let k = 0; k < 6; k++) { const a = A.at(530 + k * 9, 1048 + k * 5), b = A.at(686 + k * 2.4, 988 + k * 8.6); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, V, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.94, 0.35, g + 6.5, g + 6.56, plain(0xa98a6c, 0xb0926f)); }
    const [a, b, c, d] = RAMP, m = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], top = m(a, b, 0.5), foot = m(d, c, 0.5), run = Math.hypot(foot[0] - top[0], foot[1] - top[1]), w: P = [(foot[0] - top[0]) / run, (foot[1] - top[1]) / run], fall = 6.3 / run, up = (q: P) => g + 6.5 - fall * ((q[0] - top[0]) * w[0] + (q[1] - top[1]) * w[1]), on2 = (s: number, t: number) => m(m(a, d, s), m(b, c, s), t), side: P = [-w[1], w[0]];
    prism(ccw(RAMP), g - 1, g + 7.2, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: 0x6a6764, rc: 0xc0ad98, plane: [-fall * w[0], -fall * w[1], up([0, 0])] });
    for (let k = 0; k < 24; k++) { const s = 0.03 + k * 0.039, t0 = 0.06 + (k % 5) * 0.025 + s * 0.12, t1 = 0.4 + ((k * 3) % 5) * 0.03, p = on2(s, t0), q = on2(s, t1), z = up(m(p, q, 0.5)); if (hash(k, 1980) < 0.14) continue; box(...m(p, q, 0.5), side, Math.hypot(q[0] - p[0], q[1] - p[1]), 0.62, z - 0.3, z + 0.42, plain(0x5b4a3c, k % 3 ? 0x8a6a4c : 0x745840)); }
    for (let k = 0; k < 34; k += 1) { const p = on2(k / 34, 0.5), q = on2((k + 1) / 34, 0.5), z = up(p); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, side, 0.1, run / 34, z - 0.2, z + 0.06, plain(0xd9cbb8, 0xe0d3c0)); }
    for (const t of [0.005, 0.995]) for (let k = 0; k < 12; k++) { const p = on2(k / 12, t), q = on2((k + 1) / 12, t), z = up(m(p, q, 0.5)), l = Math.hypot(q[0] - p[0], q[1] - p[1]); box(...m(p, q, 0.5), [(q[0] - p[0]) / l, (q[1] - p[1]) / l], l, 0.12, z + 0.1, z + 1.25, plain(0xa9cdd3, 0xdff0f0, { airy: true })); }
    for (const [p, q] of [[at(L + 0.4, 1), A.at(515, 1042)], [A.at(515, 1042), A.at(570, 1075)], [A.at(700, 1040), at(L + 0.4, W - 1)]] as [P, P][]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); box(...m(p, q, 0.5), [(q[0] - p[0]) / l, (q[1] - p[1]) / l], l, 0.12, g + 6.6, g + 7.7, plain(0xa9cdd3, 0xdff0f0, { airy: true })); }
    for (let k = 0; k < 11; k++) { const p = m(m(a, d, 0.02), m(a, d, 0.62), k / 11), z = up(p) - 1.2; if (z > g + 0.8) box(p[0] - side[0] * 0.2, p[1] - side[1] * 0.2, w, 1, 0.2, g, z, plain(k % 2 ? 0x4f7078 : 0x3f5a63)); }
    for (let k = 0; k < 11; k++) { const p = on2(0.05 + hash(k, 1981) * 0.9, 0.12 + hash(k, 1982) * 0.8), z = up(p), tone = pick([0xc8372d, 0x2f6fae, 0xf4f1ea, 0x3a3f49, 0x3f9a4f, 0xf0b92c], hash(k, 1983)); turn(...p, [[z, 0.26], [z + 0.75, 0.24], [z + 1.35, 0.3], [z + 1.5, 0.12]], tone); turn(...p, [[z + 1.48, 0.1], [z + 1.6, 0.2], [z + 1.85, 0.18], [z + 1.95, 0.04]], 0xd9a27c); }
    for (const [s, t] of [[84, 5], [84, 12], [84, 20], [84, 28], [90, 22]]) { const q = at(s, t); add({ k: "lamp", x: q[0], y: q[1], b: g + 6.5, h: 3.4, warm: true }); } for (const [s, t] of [[0.25, 0.94], [0.55, 0.94], [0.85, 0.94], [0.4, 0.04], [0.75, 0.04]]) { const q = on2(s, t); add({ k: "lamp", x: q[0], y: q[1], b: up(q), h: 3.4, warm: true }); }
    for (const [s, t] of [[84.5, 14], [84.5, 18], [85, 22]]) { const p = at(s, t); box(...p, V, 1.7, 0.8, g + 6.5, g + 7.3, plain(0x5b4a3c, 0x9a7352)); }
  }
  { // ---- round it: flags, the pool's planter, a kiosk by the garage, the culvert between its walls, cars under the trees
    for (let k = 0; k < 4; k++) { const q = A.at(612 + k * 7, 1262 + k * 17), z = heightAt(...q); if (k < 1) box(...A.at(622, 1290), U, 11, 1.2, z - 0.2, z + 0.7, plain(0x8d8a84, 0xa9a69e)); rod(q, z, q, z + 11, 0.12, 0xe3e6e6); add(k === 3 ? { k: "flag", x: q[0], y: q[1], t: z + 10.8, g: 1.9 } : { k: "prism", pts: ccw([[q[0], q[1] - 0.06], [q[0] + 2.6, q[1] - 0.06], [q[0] + 2.6, q[1] + 0.06], [q[0], q[1] + 0.06]]), b: z + 9, t: z + 10.7, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: k === 1 ? 0xc8372d : 0xf4f4f0, rc: 0xf4f4f0, seed: k, slope: 0, floor: 3, shop: false, airy: true }); }
    { const q = A.at(486, 1112), z = heightAt(...q); turn(...q, [[z - 0.3, 1.7], [z + 0.7, 1.7], [z + 0.75, 1.4]], 0xb9b4aa); bush(...q, 1.2, 9001, z + 0.6); } block(A.plot(166, 410, 206, 392, 212, 412, 174, 428), 2.8, 0xf0eee8, 0xf4f1ea, { wall: Wall.GLASS }); block(A.plot(515, 440, 532, 432, 548, 480, 532, 486), 3, 0xe0dfda, 0xd3d6d4); box(...A.at(522, 452), U, 2.4, 1.8, g + 3, g + 4, plain(0xb9bec1, 0xdfe0da)); block(A.plot(500, 400, 545, 380, 552, 395, 508, 418), 2.8, 0xf0eee8, 0xe3e1da);
    for (const [l, h] of [[BANK, 1.5], [DITCH.map(([x, y]): P => [x - V[0] * 2.6, y - V[1] * 2.6]), 0.5]] as [P[], number][]) walk(l, 2, 0, (x, y, dx, dy) => { const m: P = [x + dx, y + dy], z = heightAt(...m); box(...m, [dx, dy], 2.05, 0.35, z - 0.4, z + h, plain(0xcfccc4, 0xe6e3dc)); if (h > 1) { box(...m, [dx, dy], 2.05, 0.06, z + 2.3, z + 2.4, plain(0xe9ebea, 0xf4f4f0, { airy: true })); rod([x, y], z + 1.4, [x, y], z + 2.4, 0.06, 0xe9ebea); } }); walk(DITCH, 10.4, 6, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [-dy, dx], 5.4, 0.4, z + 0.3, z + 0.8, plain(0xb9b6ae, 0xdad7cf)); });
    const bays = (l: P[], u: P, k0: number, shift: number, full = 0.8) => walk(l, 2.7, 1, (x, y, _dx, _dy, d) => { const k = k0 + Math.round(d / 2.7), q: P = [x + V[0] * shift, y + V[1] * shift]; if (Math.round(d / 2.7) % 8 === 7 || hash(k, 1984) > full || !on(q)) return; car(...q, hash(k, 1985) < 0.6 ? u : [-u[0], -u[1]], k, hash(k, 1986) < 0.45 ? 0xf4f4f0 : undefined); }); bays(VERGE[0], V, 15000, -0.8); bays(VERGE[1], V, 15100, 0.6, 0.86);
    for (const [i, [x, y]] of [[545, 1240], [518, 1180], [592, 1282], [578, 1160], [742, 1140], [760, 1200], [326, 318], [222, 372], [520, 1300]].entries()) { const q = A.at(x, y); if (i % 3 === 2) bush(...q, 1, 9010 + i); else add({ k: "palm", x: q[0], y: q[1], b: heightAt(...q), h: 1.6, r: 1.5, seed: 9010 + i }); } hedge(A.line(520, 1335, 600, 1300), 0.55, 0.8, 9030); hedge(A.line(728, 1110, 768, 1255), 0.55, 0.8, 9040);
    for (const q of A.line(500, 1345, 560, 1400, 720, 1330, 850, 1275, 470, 1225, 400, 1085, 280, 760, 400, 330, 330, 395, 650, 1330, 545, 1090)) if (clear(...q, 0.3)) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h: 5, warm: true }); for (let s = 8; s < 84; s += 10) for (const t of [3.4, W - 3.4]) { const q = at(s, t); add({ k: "lamp", x: q[0], y: q[1], b: g, h: 4.6, warm: true }); }
    for (let k = 0; k < 46; k++) { const q = k < 26 ? A.at(500 + hash(k, 1987) * 360, 1400 - hash(k, 1987) * 150 + (hash(k, 1988) - 0.5) * 50) : at(hash(k, 1987) * L, hash(k, 1988) < 0.5 ? 1 : W - 1); if (clear(...q, 0.4) && classAt(...q) !== C.ASPHALT) person(...q, 78000 + k); }
  }
  { // ---- the school's white wall, awnings over the pavement café across the way
    walk([...YARD, YARD[0]], 4, 0, (x, y, dx, dy) => { const m: P = [x + dx * 2, y + dy * 2], z = heightAt(...m); if (!on(m) || classAt(...m) === C.ASPHALT || Math.hypot(m[0] + 4186, m[1] + 2385) < 3.5) return; box(x, y, [dx, dy], 0.6, 0.6, z - 0.4, z + 2, plain(0xe9e6de, 0xfaf9f5)); box(...m, [dx, dy], 3.6, 0.3, z - 0.4, z + 1, plain(0xe9e6de, 0xf6f4ee)); box(...m, [dx, dy], 3.6, 0.08, z + 1.7, z + 1.8, plain(0x59636a, 0x8d979c, { airy: true })); });
    { const z = heightAt(-4166, -2412); for (const [x, y] of [[-4166, -2400], [-4167, -2432]] as P[]) { rod([x, y], z, [x, y], z + 3.4, 0.12, 0xc8372d); box(x, y + (y > -2415 ? -0.7 : 0.7), [1, 0], 1.8, 0.12, z + 2.8, z + 3.9, plain(0xf4f4f0)); } const q: P = [-4205, -2396]; if (clear(...q, 0.5)) { rod(q, z, q, z + 9, 0.12, 0xe3e6e6); add({ k: "flag", x: q[0], y: q[1], t: z + 8.8, g: 1.7 }); } } for (let k = 0; k < 24; k++) { const q: P = [-4205 + hash(k, 1989) * 44, -2388 - hash(k, 1990) * 96]; if (inside(YARD, ...q) && clear(...q, 0.5)) person(...q, 78100 + k); }
    for (const [i, [x, y]] of ([[-4231, -2362], [-4229, -2367], [-4227, -2372]] as P[]).entries()) if (clear(x, y, 0.8)) parasol([x, y], i % 2 ? 0xf4f1ea : 0xd9542c, 1.4);
  }

  // ---- every tree
  for (const [i, [x, y, was]] of TREES.entries()) {
    if (!inKit(x, y) || !nazimHikmet(x, y) || NOT.has(classAt(x, y))) continue; const z = hash(i, 1991), street = VERGE.some(l => l.some((q, k) => k && Math.hypot(x - (q[0] + l[k - 1][0]) / 2, y - (q[1] + l[k - 1][1]) / 2) < 22)); let r = Math.min(was, street ? 2.6 : 4), kind: "leaf" | "pine" | "cypress" | "citrus" = street ? (z < 0.25 ? "citrus" : "leaf") : z < 0.12 ? "pine" : z < 0.2 && was < 2.2 ? "cypress" : z < 0.44 ? "citrus" : "leaf";
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => OPEN.has(classAt(x + a * r * 0.85, y + b * r * 0.85)))) r = Math.min(r, 1.9); while (r > 0.8 && !clear(x, y, r * 0.55)) r *= 0.8; if (r <= 0.8) continue;
    if (kind === "cypress") r = Math.min(r, 1.1); if (kind === "pine" && r < 1.4) kind = "leaf"; add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * (kind === "pine" ? 2.4 : kind === "cypress" ? 5 : 1.7) + (r > 2 || street ? 1.8 : 0.7), kind, seed: i + 40000 });
  }
}
