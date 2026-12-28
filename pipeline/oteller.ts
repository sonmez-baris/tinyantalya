// The two hotels across the road from Konyaaltı's beach, with what lies between them: Megasaray Westbeach with its red awnings
// over two pools, the park, Le Méridien going up behind a hoarding, and Crowne Plaza with its pointed arches. Measured in local
// metres on satellite images; the fronts as photographs and the street show them.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, disc, hash, inside, offset, thick, walk } from "./grid.ts";
import { C, Roof, Tex, Wall, type Prism } from "./shapes.ts";

const HERE = () => GX < -4000 && GX + TW > -4300 && GY < -5400 && GY + TH > -5850;
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
/** A building's own metres: `a` along its front, `c` across it. */
const frame = (o: P, u: P, n: P) => {
  const at = (a: number, c: number): P => [o[0] + u[0] * a + n[0] * c, o[1] + u[1] * a + n[1] * c];
  return { u, n, at, quad: (a0: number, a1: number, c0: number, c1: number) => ccw([at(a0, c0), at(a1, c0), at(a1, c1), at(a0, c1)]) };
};
/** Megasaray: from the southern end of its front northwards, and towards the sea. */
const M = frame([-4121.5, -5534], [0.304, 0.953], [0.953, -0.304]), ML = 74, MW = 30;
/** Crowne Plaza: from its south-western corner towards the sea, and northwards. */
const K = frame([-4234.5, -5780], [0.958, -0.286], [0.286, 0.958]), KL = 39.4, KW = 40;

/** Outlines of OpenStreetMap drawn here instead. */
export const REPLACED_OTELLER = [368649252, 465171651, 368649251];
const MEGA: P[] = [[-4138, -5431.5], [-4092, -5447.5], [-4054, -5459.5], [-4080.5, -5551], [-4120, -5543.6], [-4150, -5534.4], [-4172.4, -5529], [-4173, -5511], [-4159, -5452], [-4152, -5429]];
const CROWNE: P[] = [[-4236, -5724], [-4180, -5736.6], [-4145.6, -5747.6], [-4161, -5811.6], [-4186, -5804.6], [-4256, -5783.6], [-4262, -5770], [-4260, -5755], [-4252, -5740]];
const PARK: P[] = [[-4182, -5538.6], [-4150, -5546.6], [-4084.6, -5562.6], [-4103.4, -5624.4], [-4196, -5600.4], [-4199, -5597], [-4191, -5570]], BARE: P[] = [[-4182.1, -5537.9], [-4152.3, -5546], [-4157.7, -5571.7], [-4168.5, -5579.8], [-4173.9, -5579.2], [-4188.8, -5574.9], [-4192.2, -5566.3]];
const YARD: P[] = [[-4203.4, -5610.6], [-4110.4, -5638.4], [-4127.7, -5698.7], [-4134.5, -5707.1], [-4146.9, -5746.3], [-4179.6, -5736.3], [-4170.2, -5697.6], [-4225.3, -5679.1]];
const POOLS: P[][] = [M.quad(8, 28.2, 23.9, 33), M.quad(46.2, 66.2, 24.5, 33.7), M.quad(3.6, 6.8, 29, 33), M.quad(67.8, 71, 29.6, 33.7)], LAGOON: P[] = [[-4165.7, -5764.7], [-4163.5, -5761.4], [-4160.3, -5760.2], [-4156.8, -5760.7], [-4153, -5763.4], [-4155.4, -5772.5], [-4160.9, -5795.6], [-4163.7, -5796.2], [-4167.4, -5795.3], [-4170.9, -5793.6], [-4172.8, -5790.3], [-4172.4, -5786], [-4169.1, -5781.9], [-4167, -5776.9], [-4166.5, -5770.8]];
const POND: P[] = [[-4103, -5570.6], [-4097.2, -5568.4], [-4095.3, -5577.4], [-4100.7, -5585.5], [-4104.2, -5579.1]];
/** Capitals of the hotels' names, three or more dots wide and five high, row by row from the top. */
const GLYPHS: Record<string, string[]> = { M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"], E: ["###", "#..", "##.", "#..", "###"], G: ["###", "#..", "#.#", "#.#", "###"], A: ["###", "#.#", "###", "#.#", "#.#"], S: ["###", "#..", "###", "..#", "###"], R: ["###", "#.#", "##.", "#.#", "#.#"], Y: ["#.#", "#.#", "###", ".#.", ".#."], C: ["###", "#..", "#..", "#..", "###"], O: ["###", "#.#", "#.#", "#.#", "###"], W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"], N: ["#..#", "##.#", "#.##", "#..#", "#..#"], P: ["###", "#.#", "###", "#..", "#.."], L: ["#..", "#..", "#..", "#..", "###"], Z: ["###", "..#", ".#.", "#..", "###"], " ": [".", ".", ".", ".", "."] };
/** Calls back for every run of dots of a word: its first column, its row from the top, how many columns. */
const lettering = (word: string, dot: (column: number, row: number, wide: number) => void) => { let from = 0; for (const ch of word) { for (const [r, line] of GLYPHS[ch].entries()) for (const run of line.matchAll(/#+/g)) dot(from + run.index, r, run[0].length); from += GLYPHS[ch][0].length + 1; } };
/** Whatever grows or stands here is drawn below. */
export const oteller = (x: number, y: number) => HERE() && x > -4264 && x < -4052 && y > -5814 && y < -5428 && (inside(MEGA, x, y) || inside(CROWNE, x, y) || inside(PARK, x, y) || inside(YARD, x, y));
export const CLEARED_OTELLER: P[][] = [MEGA, CROWNE, PARK, YARD];

export function otellerGround(paint: Kit["paint"]) {
  if (!HERE()) return;
  const road = (o: number) => o === C.ASPHALT || o === C.LINE || o === C.SETTS || o === C.CYCLE, off = (o: number) => !road(o), stroke = (l: P[], w: number, c: number, only: (o: number) => boolean = off) => { for (const q of thick(l, w, false)) paint(q, c, only); };
  const basin = (p: P[]) => { const q = ccw(p); paint(offset(q, 0.8), C.RIM); paint(q, C.WATER); };
  // Megasaray: garden and drive behind, travertine with brown bands in front
  paint(MEGA, C.LAWN, off); paint(M.quad(-6, 92, -14, 41), C.KORDON, o => o === C.LAWN || o === C.RIM || o === C.WATER);
  for (let a = 0; a <= ML; a += ML / 9) for (const d of [-0.6, 0.6]) stroke([M.at(a + d, 5), M.at(a + d, 22.6)], 0.36, C.TERRACE);
  for (let c = 24; c < 40; c += 1.8) stroke([M.at(33, c), M.at(41.6, c)], 0.8, C.PAVERS); paint(M.quad(74, 86, 22, 40), C.PLAZA);
  for (const [a0, a1] of [[-3, 31.4], [42.6, 73]]) for (const c of [17.9, 21.8]) paint(M.quad(a0, a1, c - 1.5, c + 1.5), C.UMBER);
  stroke([M.at(14, -54), M.at(24, -53), M.at(37, -52), M.at(50, -53), M.at(62, -54)], 5, C.PAVERS); paint(M.quad(74, 92, -46, -14), C.PAVERS); for (const p of POOLS) basin(p);
  // the park: walks, a playground on rubber, the pond
  paint(PARK, C.LAWN, off); paint(BARE, C.LOOSE, off); paint(YARD, C.SOIL, off);
  for (const l of [[[-4168.5, -5568.3], [-4157.7, -5571], [-4146.9, -5579.8], [-4140.2, -5589.2], [-4133.4, -5598], [-4127.3, -5605.5], [-4115.8, -5609.5]], [[-4133.4, -5598], [-4127.3, -5593.3], [-4115.8, -5589.9], [-4103, -5589.5]], [[-4123.9, -5589.2], [-4128, -5581.8], [-4121.2, -5577.8]], [[-4132.7, -5598], [-4141.5, -5609.5], [-4152.3, -5616.3]]] as P[][]) stroke(l, 2.2, C.PLAZA);
  paint([[-4122.6, -5576.5], [-4109.1, -5580.5], [-4104.8, -5576], [-4101.6, -5589.5], [-4121, -5588.2]], C.PLAZA); paint(disc(-4153, -5588, 6, 20), C.LOOSE); paint([[-4151, -5589.5], [-4140.2, -5589.9], [-4141.2, -5607.5], [-4155, -5606.8]], C.RUBBER); paint(offset(ccw(POND), 1), C.PAVERS); paint(POND, C.POND);
  paint([[-4099, -5632], [-4084, -5632], [-4084, -5646], [-4099, -5646]], C.SETTS, o => o === C.CLAY); paint(disc(-4091.5, -5639, 4.4, 24), C.RIM, o => o === C.SETTS); paint(disc(-4091.5, -5639, 4, 24), C.PAVERS, o => o === C.RIM);   // where cars turn at the end of the side street: grey stone, not a red bed
  // Crowne Plaza: a cobbled drive to the gate, a brick deck round the pool
  paint(CROWNE, C.LAWN, off); for (const l of [[[-4247, -5735], [-4246.4, -5748], [-4246.8, -5764], [-4246.6, -5776], [-4252, -5785.4]], [[-4246.4, -5740], [-4254.4, -5748], [-4255, -5768], [-4248, -5778]]] as P[][]) stroke(l, 6, C.PAVERS); paint(disc(-4257.4, -5761.6, 4.6, 12), C.PLAZA); paint(disc(-4257.4, -5761.6, 2, 16), C.RIM); paint(disc(-4257.4, -5761.6, 1.5, 16), C.WATER);
  paint([[-4184.3, -5749.9], [-4167.8, -5747.7], [-4144.3, -5753], [-4160.6, -5803.8], [-4177.8, -5799.7], [-4199.1, -5793.8], [-4196.1, -5790.8]], C.BRICKS); paint([[-4177.1, -5754.7], [-4174.8, -5755.3], [-4178.7, -5769.9], [-4170.4, -5773], [-4171.9, -5778.6], [-4180.4, -5777.3], [-4184.3, -5791.7], [-4186.5, -5791.5], [-4183, -5776], [-4189.6, -5772.5], [-4189, -5768.2], [-4181.3, -5769.5]], C.KORDON); paint([[-4194.3, -5790.3], [-4177, -5794.7], [-4177.8, -5799.7], [-4199.1, -5793.8]], C.KORDON);
  basin(LAGOON);
}

interface Hand extends Kit { clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number): void }
export function otellerShapes(kit: Hand) {
  if (!HERE()) return;
  const { add, box, heightAt, clear, person, car } = kit, { prism, turn } = builder(kit);
  const rod = (a: P, h0: number, b: P, h1: number, r: number, c: number) => add({ k: "limb", from: [...a, h0], to: [...b, h1], r0: r, r1: r, c, airy: true, dark: true });
  const tree = (x: number, y: number, r: number, h: number, kind: "leaf" | "pine" | "cypress" | "bush", b = heightAt(x, y)) => add({ k: "tree", x, y, b, r, h, kind, seed: Math.round(x * 7 + y * 3) });
  const palm = (x: number, y: number, h: number) => add({ k: "palm", x, y, b: heightAt(x, y), h, r: 2.7, seed: Math.round(x * 5 + y) });
  const flat = (o: Partial<Prism>): Partial<Prism> => ({ roof: Roof.PLAIN, ...o }), WHITE = 0xf4f1ea, BEIGE = 0xe9dfce, RED = 0xd8332c, GREEN = 0x3f7a55;
  /** A parasol with four sides, square to `u`. */
  const shade = (x: number, y: number, u: P, s: number, c: number, h = 2.5) => { const g = heightAt(x, y), o = s / 2, q = ([[-o, -o], [o, -o], [o, o], [-o, o]] as P[]).map(([a, d]): P => [x + u[0] * a - u[1] * d, y + u[1] * a + u[0] * d]); prism(ccw(q), g + h, g + h + 0.1, { wc: c, rc: c, roof: Roof.HIP, slope: 0.36 }); rod([x, y], g, [x, y], g + h, 0.07, 0xd9d2c4); };
  const bed = (x: number, y: number, u: P, c: number) => { const g = heightAt(x, y); box(x, y, u, 1.9, 0.7, g + 0.15, g + 0.45, { wc: 0x6b5a4c, rc: c }); };
  /** A round or many-sided roof on posts. */
  const kiosk = (x: number, y: number, r: number, sides: number, roof: number, post: number, h = 3) => { const g = heightAt(x, y), p = disc(x, y, r, sides); prism(p, g + h, g + h + 0.35, { wc: roof, rc: roof, roof: Roof.HIP, slope: 0.36 }); prism(disc(x, y, r * 0.5, sides), g, g + 1.2, flat({ wc: 0x4b5a52, rc: 0xcfc6b4 })); for (const q of disc(x, y, r * 0.88, sides)) turn(...q, [[g, 0.14], [g + h, 0.14]], post); };
  /** A balcony that swells out of a wall at `q`, its rail and floor; e runs along the wall, o out of it. */
  const swell = (q: P, e: P, o: P, half: number, out: number, z: number, wc: number, rc: number) => prism(ccw(Array.from({ length: 9 }, (_, k): P => { const s = -1 + k / 4, d = Math.sqrt(Math.max(0, 1 - s * s)) * out; return [q[0] + e[0] * s * half + o[0] * d, q[1] + e[1] * s * half + o[1] * d]; })), z - 0.3, z + 0.95, flat({ wc, rc, airy: true, bright: true }));
  const minus = (v: P): P => [-v[0], -v[1]];

  // ---- Megasaray Westbeach -----------------------------------------------------------------------------------
  {
    const B = 4.7, F = 3.3, FIRST = 8, EAVE = FIRST + 8 * F, { at, quad, u, n } = M;   // the arcade, a floor of round arches, then eight alike
    prism(quad(0, ML, -MW, 0), B - 1, B + EAVE, { bright: true, wall: Wall.AWNINGS, wc: BEIGE, rc: 0xd6cfc2, floor: F });
    // the cornice, the terrace behind it, and the last floor under a curved roof
    prism(quad(-1.4, ML + 1.4, -MW - 1.4, 1.4), B + EAVE, B + EAVE + 1.1, flat({ wc: WHITE, rc: 0xd9d1c4, airy: true, bright: true }));
    prism(quad(0.6, ML - 0.6, -MW + 3.4, -3.4), B + EAVE + 1, B + EAVE + 4.1, { bright: true, wall: Wall.RIBBON, wc: 0xe6e2d8, rc: 0xc3cacc, floor: 3.1, roof: Roof.VAULT, slope: 0.16 });
    for (const c of [-MW + 1, -1]) for (let a = 0; a < ML; a += ML / 18) { if (Math.abs(a - ML / 2) > 4) prism(quad(a - 0.15, a + 0.15, Math.min(c, c < -9 ? -MW + 3.4 : -3.4), Math.max(c, c < -9 ? -MW + 3.4 : -3.4)), B + EAVE + 1, B + EAVE + 3, flat({ wc: WHITE, rc: 0xf8f6f0 })); }
    for (const c of [-MW - 1.1, 1.1]) { rod(at(-1.2, c), B + EAVE + 2, at(ML + 1.2, c), B + EAVE + 2, 0.08, 0x59636a); for (let a = 0; a <= ML; a += 2) rod(at(a, c), B + EAVE + 1, at(a, c), B + EAVE + 2, 0.06, 0x59636a); }
    const R = B + EAVE + 5.5;
    for (const [a0, a1] of [[2, 17], [57, 72]]) for (let a = a0; a < a1; a += 3) prism(quad(a, a + 2.3, -20, -8), R, R + 1.1, flat({ wc: 0x7f888d, rc: 0xa9b3b8 }));   // tanks and coolers in rows
    for (const [a0, a1] of [[19, 30], [44, 55]]) prism(quad(a0, a1, -19, -10), R, R + 0.7, { roof: Roof.SOLAR, wc: 0x6f7a82, rc: 0xb9c1c4 });
    for (const [a, c] of [[30.6, -15], [32, -12]]) box(...at(a, c), u, 2.4, 2, R, R + 1.8, { wc: 0xb9bec1, rc: 0xdfe3e4 });
    // the middle: a white cross-house with slats on its roof and a dome at either end
    prism(quad(32.4, 41.6, -MW + 0.6, -0.4), B + EAVE + 1, B + EAVE + 6.6, { bright: true, wall: Wall.CUBES, wc: WHITE, rc: 0xe6e0d4, floor: 5 });
    for (let a = 33.6; a < 41; a += 1.3) prism(quad(a, a + 0.5, -MW + 1.4, -1.2), B + EAVE + 7.4, B + EAVE + 7.7, flat({ wc: 0xcfc6b8, rc: 0xf4f1ea, airy: true }));
    for (const c of [-23.9, -5.8]) { const [x, y] = at(37, c); turn(x, y, [[B + EAVE + 6.4, 3.1], [B + EAVE + 7.7, 3.1], [B + EAVE + 7.8, 2.9], [B + EAVE + 9, 2.6], [B + EAVE + 10, 1.8], [B + EAVE + 10.6, 0.7], [B + EAVE + 11.4, 0.08]], 0xd9d2b8, Tex.LEAD); }
    // balconies in the middle of the front, and on the southern end beside windows with awnings
    for (let f = 0; f < 8; f++) for (const a of [35, 39]) swell(at(a, -0.3), u, n, 2, 1.5, B + FIRST + f * F, 0xd9cfbe, 0xc9bfae);
    const s = minus(u); for (let f = 0; f < 8; f++) { const z = B + FIRST + f * F; swell(at(0, -19.4), n, s, 2.1, 1.6, z, 0xe3d8c6, 0xc9bfae); for (const c of [-14.2]) { prism(quad(-0.3, 0, c - 1, c + 1), z, z + 2.3, flat({ wc: 0x5a93b0, rc: 0x3a4854, bright: true, airy: true })); prism(quad(-0.5, 0, c - 1, c + 1), z, z + 0.9, flat({ wc: 0x2f3a42, rc: 0x59636a, bright: true, airy: true })); prism(quad(-1, 0, c - 1.2, c + 1.2), z + 2.3, z + 2.8, flat({ wc: 0xb3262e, rc: 0xc8372f, bright: true, airy: true })); } }
    prism(quad(-1.2, 0, -10.6, 0), B - 1, B + EAVE, flat({ wc: 0xefe6d6, rc: WHITE, bright: true })); prism(quad(-1, 0.4, -MW, 0), B + EAVE + 1, B + EAVE + 3.4, { bright: true, wc: WHITE, rc: 0xc3cacc, roof: Roof.VAULT, slope: 0.18 });
    // the name: down the southern end, and in green on the cornice above the middle
    lettering("MEGASARAY", (k, r, w) => prism(quad(-1.3, -1.2, -7.8 + r * 0.86, -6.94 + r * 0.86), B + 7.2 + k * 0.7, B + 7.2 + (k + w) * 0.7, flat({ wc: 0x1f8a5a, rc: 0x1f8a5a, airy: true, bright: true })));
    for (let k = 0; k < 9; k++) prism(quad(32.4 + k * 1.05, 33.15 + k * 1.05, 1.4, 1.8), B + EAVE - 0.4, B + EAVE + (k === 0 ? 1.6 : 1), flat({ wc: 0x2f9a68, rc: 0x2f9a68, airy: true, bright: true }));
    // the awning along the arcade on thin white posts
    for (let k = 0; k < 18; k++) prism(quad((k * ML) / 18 + 0.08, ((k + 1) * ML) / 18 - 0.08, 0.1, 5.4), B + 3.7, B + 4, flat({ wc: 0xd9c9a4, rc: k & 1 ? 0xe9dcbc : 0xe0d1ae, airy: true })); for (let k = 0; k <= 18; k++) { const q = at((k * ML) / 18, 5.2); turn(...q, [[heightAt(...q), 0.13], [B + 3.8, 0.13]], WHITE); }
    // the lower house towards the town, with the porch, and what serves the kitchen
    const W = 6.2; prism(quad(2, ML, -44.4, -MW), B - 1, W + 7, { bright: true, wall: Wall.CUBES, wc: 0xe3dac9, rc: 0xbdb19c, floor: 3.6 }); prism(quad(1.4, ML + 0.6, -45, -43.6), W + 6, W + 7.4, flat({ wc: 0x9a6350, rc: 0xb47a64 })); prism(quad(1.4, 2.4, -45, -MW), W + 6, W + 7.4, flat({ wc: 0x9a6350, rc: 0xb47a64 }));
    prism(quad(31.6, 43.4, -57, -44.4), W + 3.8, W + 5.2, flat({ wc: WHITE, rc: 0xcfc4ae })); for (const a of [32.6, 42.4]) for (const c of [-56, -50.4]) turn(...at(a, c), [[heightAt(...at(a, c)) - 0.2, 0.55], [W + 3.8, 0.45]], WHITE);
    prism(ccw([[-4174.6, -5520.4], [-4153.4, -5525.6], [-4154.6, -5530], [-4175.6, -5524.6]]), 6, 8.6, { wc: 0xd9d2bf, rc: 0xd6cdb6, roof: Roof.VAULT, slope: 0.5 }); prism(quad(-3, 1.6, -29, -13), B - 1, B + 3.4, { wc: 0xcfc4b0, rc: 0x9aa19a }); turn(...at(-1.4, -17), [[B + 3, 0.9], [B + 5, 0.9], [B + 6.4, 0.6], [B + 8, 1.4]], 0xb9c1c5);
    prism(ccw([[-4144, -5435.6], [-4140, -5437], [-4143, -5450.6], [-4148, -5450]]), 4.6, 8.2, { wc: 0xe3dccc, rc: 0x8f979b }); prism(quad(ML, 81, -13, 1), B - 1, B + 3.4, { wc: 0xcfd0c4, rc: GREEN, roof: Roof.METAL });
    // two terraces of loungers between beds of green, all under red parasols; more of them round the pools
    const row = (c: number, l: number[], size = 2.5) => { for (const a of l) { shade(...at(a, c), u, size, RED, 2.3); bed(...at(a - 0.6, c + 0.3), n, 0x8a7a68); bed(...at(a + 0.6, c + 0.3), n, 0x8a7a68); } }, run = (a: number, k: number, step = 2.45) => Array.from({ length: k }, (_, i) => a + i * step);
    row(17.8, run(5.5, 11)); row(17.8, [...run(41.6, 8), 64.8]); row(21.8, [...run(6, 5), ...run(22, 4)]); row(21.8, [...run(44.6, 4), ...run(56.4, 6)]); for (const c of [25.6, 27.6, 29.6, 31.6, 33.6]) row(c, [30.4]); for (const c of [25.8, 27.8, 29.8, 31.8]) row(c, [42.8]); for (const c of [24.6, 26.8]) row(c, [3.6, 71.6]);
    row(36, run(3.6, 10)); row(38.4, run(3.4, 11)); row(36, run(53.8, 8)); row(38.4, run(53.8, 8));
    for (const [a, c] of [[9, 9.9], [10.6, 14.9], [22.8, 9.6], [27.4, 9.7], [22.6, 14.9], [27.4, 14.8], [47.2, 9.4], [47.2, 14.8], [53, 14.8], [64, 10]]) { const [x, y] = at(a, c), g = heightAt(x, y); shade(x, y, u, 3.2, RED, 2.8); for (const e of [-1, 1]) box(x + e * 0.8, y, u, 0.7, 0.7, g, g + 0.8, { wc: 0x4a4038, rc: 0x6b5a4c }); box(x, y, u, 0.9, 0.9, g + 0.6, g + 0.75, { wc: 0x4a4038, rc: 0xd9c9a4 }); }
    for (const c of [16, 19.8, 23.2]) for (const [a0, a1] of [[-2, 31], [43, 72]]) walk([at(a0, c), at(a1, c)], 2, 1, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2, 0.6, g, g + 0.8, { wc: 0x7a5a3c, rc: 0x4f8a35 }); });
    for (let k = 0; k < 6; k++) { const [x, y] = at(-4.4 + (k % 2) * 1.2, 25 + k * 2.1), g = heightAt(x, y); turn(x, y, [[g + 1.9, 1.5], [g + 2.7, 0.1]], k & 1 ? 0xf08aa0 : 0xf4a9b8, Tex.SWIRL); }
    // octagons of green over the bars, orange tents, the red gate and the figure behind it, two old Volkswagens
    kiosk(...at(1.4, 11.4), 6, 8, GREEN, RED); kiosk(...at(82.6, 25.4), 5.8, 8, GREEN, 0xe0a030); kiosk(-4102, -5542.6, 3, 6, GREEN, RED, 2.6); prism(quad(83, 90, 4, 10), 3.4, 6.6, { wc: 0xd8432f, rc: GREEN, roof: Roof.HIP, slope: 0.4 });
    for (const [x, y] of [[-4076, -5470.7], [-4072.8, -5471.5], [-4069.6, -5472.3], [-4066.4, -5473.2], [-4063, -5475.2], [-4060.2, -5461.5], [-4057.5, -5463.2], [-4060.2, -5471.5], [-4095.2, -5485.7], [-4086.5, -5464]] as P[]) shade(x, y, u, 3.1, 0xf08a35, 2.7);
    { const g = 3.3; for (const a of [34.6, 39.4]) box(...at(a, 39.6), u, 0.8, 2.6, g, g + 4.2, { wc: RED, rc: RED }); box(...at(37, 39.6), u, 5.6, 2.8, g + 4, g + 5, { wc: RED, rc: 0xe8564c }); const q = (a: number) => at(a, 28.4); for (const [a, z0, b, z1] of [[34.8, 0, 35.6, 3.4], [35.6, 3.4, 36.8, 0.8], [36.8, 0.8, 38, 3.4], [38, 3.4, 39, 0]]) add({ k: "limb", from: [...q(a), g + z0], to: [...q(b), g + z1], r0: 0.42, r1: 0.42, c: 0xd3202c }); }
    for (const [a, c, tone] of [[80, 14.9, 0xe9a0a4], [30.8, 13.2, 0x4aa3c4]]) { const [x, y] = at(a, c), g = heightAt(x, y); box(x, y, [0.8, 0.6], 4, 1.8, g + 0.3, g + 1.2, { wc: tone, rc: tone }); box(x, y, [0.8, 0.6], a > 40 ? 3.8 : 2, 1.6, g + 1.2, g + 2, { wc: 0x33424f, rc: WHITE }); }
    for (let k = 0; k < 12; k++) { const [x, y] = at(77 + (k % 4) * 2.6, -11 + Math.floor(k / 4) * 3.4); bed(x, y, hash(k, 901) < 0.5 ? u : n, [0xf0c33c, 0xd8432f, 0xf08a35][k % 3]); } for (let k = 0; k < 16; k++) prism(quad(92 - 0.3, 92, -13 + k * 0.9, -12.4 + k * 0.9), 4, 7, flat({ wc: [0xd8432f, 0xf08a35, 0xf0c33c, 0x3f9a5a][k % 4], rc: WHITE }));
    // the wall towards the road with palms and hedges behind it
    walk([at(-7, 41.4), at(92, 41.4)], 2, 1, (x, y, dx, dy, a) => { if (Math.abs(a - 44) < 3) return; const g = Math.min(heightAt(x + 2, y), heightAt(x - 2, y)); box(x, y, [dx, dy], 2.1, 0.5, g - 0.4, g + 1.6, { wc: 0xcdb497, rc: 0xe3d3ba }); tree(...at(a - 7, 40), 0.9, 1.4, "bush", g + 0.6); });
    for (let k = 0; k < 11; k++) if (k !== 5) palm(...at(-3 + k * 8.6, 40.2), 8 + hash(k, 902) * 3); for (const [a, c] of [[33, 24], [41, 24], [33, 36], [41, 36], [73, 21], [-1, 22]]) palm(...at(a, c), 5.5);
    for (const l of [[[-4172, -5528.4], [-4150, -5533.6], [-4120, -5542.8], [-4083, -5550.4]], [[-4138, -5432.4], [-4092, -5448.4], [-4056, -5460.4]]] as P[][]) walk(l, 2, 1, (x, y, dx, dy, a) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.1, 0.5, g - 0.4, g + 1.3, { wc: 0xb99a78, rc: 0xe3d3ba }); if (Math.round(a) % 4 === 1 && clear(x - dy * 2, y + dx * 2, 0.6)) tree(x - dy * (l[0][1] < -5500 ? 2 : -2), y + dx * (l[0][1] < -5500 ? 2 : -2), 1.7 + hash(Math.round(x), 903), 3.6 + hash(Math.round(y), 904) * 2, "leaf"); });
    for (const [a, c, r, k] of [[14, -52, 2.2, 1], [24, -49, 2.6, 0], [28, -53, 1.8, 0], [50, -50, 2.4, 1], [58, -49.6, 2.6, 0], [66, -51, 2.2, 0], [72, -49, 2.4, 0]]) { const [x, y] = at(a, c); if (clear(x, y, 0.6)) tree(x, y, r, k ? 11 : r + 2.6, k ? "cypress" : "leaf"); } for (const [a, c] of [[29, -53.6], [46, -53.6]]) { const q = at(a, c), g = heightAt(...q); turn(...q, [[g, 0.14], [g + 11, 0.08]], 0xe9ebea); if (a > 40) add({ k: "flag", x: q[0], y: q[1], t: g + 10.8, g: 2 }); }
    for (let k = 0; k < 44; k++) { const [x, y] = at(-2 + hash(k, 905) * 88, 6 + hash(k, 906) * 33); if (!POOLS.some(p => inside(offset(p, 0.8), x, y)) && clear(x, y, 0.5)) person(x, y, k); }
  }

  // ---- the park and the house at its corner ---------------------------------------------------------------------
  {
    const H: P[] = [[-4187.8, -5573], [-4172.5, -5577.5], [-4179.7, -5603.4], [-4195.6, -5598.4]]; prism(ccw(H), 4, 19, { bright: true, wall: Wall.FLATS, wc: 0xf0eeea, rc: 0xcfc9be, floor: 3.4, seed: 5 }); prism(ccw(H.map(([x, y]): P => [-4183.6 + (x + 4183.6) * 0.42, -5586 + (y + 5586) * 0.42])), 19, 21.6, { wc: 0xe9e4da, rc: 0xd9d2c6 }); for (const [x, y] of [[-4185.6, -5577], [-4181, -5579], [-4185, -5596]] as P[]) box(x, y, [0.96, -0.28], 2.6, 1.8, 19, 20.4, { roof: Roof.PANEL, rc: 0x33475f, wc: 0x9aa3a8 });
    prism([[-4158.8, -5557.1], [-4148.3, -5560.2], [-4150.4, -5569.2], [-4160.4, -5566.3]].reverse() as P[], 4.6, 8, { wc: 0xe3dccc, rc: 0xc9b896 }); prism(ccw([[-4115.2, -5611.4], [-4104.8, -5614.9], [-4106.4, -5622.5], [-4117.2, -5620.3]]), 3.2, 6.6, { wall: Wall.MALL, wc: 0xe9dfd0, rc: 0xb0604c, roof: Roof.HIP, slope: 0.3, floor: 3.2 });
    for (let k = 0; k < 90; k++) { const x = -4194 + hash(k, 911) * 108, y = -5622 + hash(k, 912) * 80; if (!inside(PARK, x, y) || inside(BARE, x, y) || kit.heightAt(x, y) < 0 || !clear(x, y, 1.4) || Math.hypot(x + 4153, y + 5588) < 8 || (x > -4156 && x < -4138 && y < -5588 && y > -5609) || inside(offset(ccw(POND), 1.6), x, y) || (x > -4124 && x < -4100 && y < -5575 && y > -5590)) continue; const r = 2 + hash(k, 913) * 2; if (k % 9 === 0) palm(x, y, 8); else tree(x, y, r, r + 3, k % 4 ? "leaf" : "pine"); }
    const g = heightAt(-4147, -5597); turn(-4147, -5597, [[g, 0.5], [g + 2.6, 0.5]], 0xf0c33c); turn(-4147, -5597, [[g + 2.6, 1.8], [g + 4, 0.1]], 0xd8432f); rod([-4147, -5597], g + 2.4, [-4143, -5600], g + 0.4, 0.4, 0xd8432f); for (const [x, y] of [[-4151, -5594], [-4143.6, -5592]] as P[]) { rod([x - 1.6, y], g, [x - 1.6, y], g + 2.4, 0.1, 0x2f7fb0); rod([x + 1.6, y], g, [x + 1.6, y], g + 2.4, 0.1, 0x2f7fb0); rod([x - 1.6, y], g + 2.4, [x + 1.6, y], g + 2.4, 0.1, 0x2f7fb0); }
    for (let k = 0; k < 22; k++) { const x = -4186 + (k % 6) * 6.2 + Math.floor(k / 6) * 1.4, y = -5545 - Math.floor(k / 6) * 7 - (k % 6) * 1.6; if (inside(offset(ccw(BARE), -1.6), x, y) && hash(k, 914) < 0.85) car(x, y, [0.29, 0.957], k + 20); } for (let k = 0; k < 14; k++) { const x = -4170 + hash(k, 915) * 64, y = -5612 + hash(k, 916) * 50; if (inside(PARK, x, y) && clear(x, y, 0.6)) person(x, y, k + 60); }
  }

  // ---- Le Méridien: white hoardings round the site, a steel frame by the road -------------------------------------
  walk([...YARD, YARD[0]], 3, 1.5, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 3.05, 0.25, g - 0.5, g + 2.8, { wc: 0xe9ebea, rc: 0xf8f8f5 }); });
  {
    const S = frame([-4163.6, -5737], [0.96, -0.28], [0.28, 0.96]), g = 3.4, steel = { wc: 0x8d979c, rc: 0xc3c9cc }, beam = (a: P, z: P, h: number, r = 0.2) => rod(a, h, z, h, r, 0x9aa3a8);
    prism(S.quad(0, 21, 0, 36), g - 1, g + 0.4, flat({ wc: 0xb3aea5, rc: 0xc9c4ba })); for (let a = 0; a <= 21; a += 5.25) for (let c = 0; c <= 36; c += 6) box(...S.at(a, c), S.u, 0.5, 0.5, g, g + 6, steel);
    for (const h of [g + 3.2, g + 6]) { for (let a = 0; a <= 21; a += 5.25) beam(S.at(a, 0), S.at(a, 36), h); for (let c = 0; c <= 36; c += 6) beam(S.at(0, c), S.at(21, c), h); } prism(S.quad(5.3, 15.7, 6, 30), g + 5.9, g + 6.2, flat({ wc: 0x8d979c, rc: 0xaeb4b2 }));
  }

  // ---- Crowne Plaza ------------------------------------------------------------------------------------------------
  {
    const B = 3.1, TOP = 34.6, { at, quad, u } = K, CREAM = 0xf3ede1, BROWN = 0x5f463c;
    prism([at(0, 0), at(KL, 0), at(KL, KW), at(0, KW)], B - 1, B + TOP, { bright: true, wall: Wall.OGIVE, wc: CREAM, rc: 0x9aa07c, floor: 3.3 });
    // brown crown on the north and south sides, set in from the corners, the name on it
    for (const [c0, c1] of [[-0.1, 2.2], [KW - 2.2, KW - 0.2]]) prism(quad(6.4, KL - 6.4, c0, c1), B + TOP - 0.2, B + TOP + 4.6, { wc: BROWN, rc: 0x7a5f52, bright: true, roof: Roof.PLAIN });
    lettering("CROWNE PLAZA", (k, r, w) => prism(quad(9.8 + k * 0.44, 9.8 + (k + w) * 0.44, -0.22, -0.1), B + TOP + 3.1 - r * 0.52, B + TOP + 3.62 - r * 0.52, flat({ wc: 0xf8f6f0, rc: 0xf8f6f0, airy: true, bright: true }))); prism(quad(7, 8.9, -0.5, -0.1), B + TOP + 1.4, B + TOP + 3, flat({ wc: 0xd23b4a, rc: 0xd23b4a, airy: true, bright: true }));
    // the great portal towards the town, higher than the rest under a brown roof
    prism(quad(-3.2, 3, 7, 33), B - 1, B + TOP + 1, { bright: true, wall: Wall.STONE, wc: BROWN, rc: 0x7a5f52, floor: 0 }); prism(quad(-3.6, -3.2, 9.4, 30.6), B - 1, B + TOP - 3, flat({ wc: WHITE, rc: WHITE })); prism(quad(-4.2, 7, 6.4, 33.6), B + TOP + 3.4, B + TOP + 4.2, { wc: BROWN, rc: 0x7a6258 }); for (const c of [7.4, 27.6]) prism(quad(-3, 6, c, c + 5), B + TOP + 1, B + TOP + 3.4, flat({ wc: 0x4a362e, rc: BROWN })); prism(quad(0, 6, 12.4, 27.6), B + TOP + 1, B + TOP + 3.4, { wall: Wall.CURTAIN, wc: 0xcfc6b8, rc: BROWN, floor: 0 });
    // moulded cornices, and corner balconies on the sea side
    prism(quad(7.6, KL - 7.6, -0.7, 0), B + 4.5, B + 5, flat({ wc: WHITE, rc: 0xf8f6f0, airy: true, bright: true })); prism(quad(7.6, KL - 7.6, -0.8, 0), B + 28, B + 28.7, flat({ wc: WHITE, rc: 0xf8f6f0, airy: true, bright: true }));
    for (let f = 1; f < 10; f++) for (const c of [0.4, KW - 3.4]) prism(quad(KL, KL + 1.9, c, c + 3), B + 1.2 + f * 3.3 - 0.3, B + 1.2 + f * 3.3 + 0.9, flat({ wc: WHITE, rc: 0xd9cfbe, airy: true, bright: true }));
    prism(quad(KL - 0.2, KL + 0.9, -0.4, 6.6), B + TOP - 0.2, B + TOP + 1.6, flat({ wc: WHITE, rc: 0xf0e2c0 })); prism(quad(KL - 0.2, KL + 0.9, 6.6, KW + 0.4), B + TOP - 0.2, B + TOP + 1.1, flat({ wc: WHITE, rc: 0xf0e2c0 }));
    // its roof: panels, glass over the hall, a dark strip along the sea side, machines in the corners
    const r = B + TOP; prism(quad(5, 18, 9, 28), r, r + 2, { roof: Roof.METAL, wc: 0x6f7a72, rc: 0x8f9793 }); prism(quad(18.6, 32, 11.6, 25.6), r, r + 1.6, { wc: 0xb9c1c4, rc: 0x4f7f9a, roof: Roof.GLASSHOUSE }); prism(quad(KL - 6, KL - 1.2, 10, 30), r, r + 1.4, { wc: 0x8d979c, rc: 0x7d868b });
    for (const [a, c] of [[1.4, 1], [1.4, 34.6], [33.6, 1.4], [33.6, 31.6]]) for (let k = 0; k < 6; k++) box(...at(a + 0.8 + (k % 2) * 2, c + 0.8 + Math.floor(k / 2) * 2), u, 1.3, 1, r, r + 1.3, { wc: 0xb9bec1, rc: 0xe3e6e6 }); turn(...at(KL - 7.4, 32.4), [[r, 0.12], [r + 3, 0.12], [r + 3.1, 0.9], [r + 3.5, 0.2]], 0xe9ebea);
    // the porch on pointed arches with its glass dome, joined on by a low wing with two more
    const porch = ccw([[-4249.6, -5749.2], [-4238.5, -5752.1], [-4241.3, -5763], [-4252, -5760.2]]), wing = ccw([[-4238.4, -5752], [-4232, -5748.6], [-4237.6, -5771], [-4242, -5769], [-4241.2, -5763]]), dome = (x: number, y: number, b: number, q: number) => turn(x, y, [[b, q], [b + 0.4, q], [b + q * 0.5, q * 0.86], [b + q * 0.85, q * 0.45], [b + q, 0.12], [b + q + 0.7, 0.06]], 0x5f9a92, Tex.LEAD);
    prism(porch, B + 5.6, B + 7.2, { wc: CREAM, rc: 0x35564e }); for (const [k, q] of porch.entries()) { const z = porch[(k + 1) % 4]; for (const t of [0.06, 0.94]) box(q[0] + (z[0] - q[0]) * t, q[1] + (z[1] - q[1]) * t, u, 1.5, 1.5, B - 0.8, B + 5.7, { wc: CREAM, rc: CREAM }); } prism(wing, B - 1, B + 5, { wall: Wall.PALACE, wc: CREAM, rc: 0x35564e, floor: 5.4 }); dome(-4245.3, -5756, B + 7.2, 3.6); dome(-4239.8, -5766.4, B + 5, 1.9); dome(-4236, -5751.6, B + 5, 1.7);
    { const g = heightAt(-4257.4, -5761.6); for (let k = 0; k < 6; k++) turn(-4260.6 + Math.cos(k * 1.047) * 1.8, -5766.8 + Math.sin(k * 1.047) * 1.8, [[g, 0.24], [g + 3, 0.24]], CREAM); prism(disc(-4260.6, -5766.8, 2.3, 12), g + 3, g + 3.6, flat({ wc: CREAM, rc: CREAM })); dome(-4260.6, -5766.8, g + 3.6, 1.9); turn(-4257.4, -5761.6, [[g, 0.7], [g + 0.8, 0.3], [g + 2.4, 0.14], [g + 2.7, 0.03]], 0xf4fbfc); const h = heightAt(-4242, -5733.6); prism(ccw([[-4243.6, -5732], [-4240.6, -5732.8], [-4241.4, -5735.8], [-4244.4, -5735]]), h - 0.3, h + 3, { wall: Wall.CUBES, wc: CREAM, rc: 0x9a7a68, floor: 3 }); dome(-4242.5, -5733.9, h + 3.4, 1.3); }
    // dark pergolas over the restaurant's terrace, white parasols and loungers round the pool
    for (const p of [[[-4181.7, -5743.7], [-4167.8, -5747.3], [-4169.6, -5754.3], [-4183.9, -5750.8]], [[-4184.3, -5752.1], [-4177.4, -5753.8], [-4181.3, -5769.5], [-4188.3, -5767.7]], [[-4189.6, -5772.5], [-4183, -5776], [-4186.1, -5790.8], [-4194.3, -5789]]] as P[][]) { const q = ccw(p); prism(q, B + 3.6, B + 3.9, { wc: 0x4a4f54, rc: 0x747a7e, roof: Roof.HIP, slope: 0.26 }); for (const v of q) turn(...v, [[B - 0.3, 0.18], [B + 3.6, 0.18]], 0x5a4034); prism(offset(q, -1.4), B - 0.4, B + 0.9, flat({ wc: 0x7a6250, rc: 0xcdb99a })); }
    for (const [x, y] of [[-4163.5, -5753.8], [-4160.6, -5754.5], [-4157.8, -5755.1], [-4155.4, -5755.8], [-4153, -5756.7], [-4150.5, -5757.3], [-4171.7, -5768.9], [-4177.1, -5785.6], [-4179.4, -5788.9], [-4151, -5770.8]] as P[]) shade(x, y, u, 2.6, 0xf6f4ee, 2.4);
    for (const l of [[[-4170, -5757.7], [-4174.3, -5770.8]], [[-4176.1, -5778.2], [-4180.4, -5791.7]], [[-4177, -5797.7], [-4163, -5801.7]], [[-4162.6, -5755.3], [-4149.1, -5758.8]]] as P[][]) walk(l, 1.5, 0.4, (x, y, dx, dy) => { bed(x, y, [-dy, dx], 0xf8f8f5); });
    // a cream wall towards the road with dark piers, palms before it, hedges and trees round the rest
    walk([[-4145, -5747.6], [-4160.6, -5811.4]], 2, 1, (x, y, dx, dy, a) => { const g = Math.min(heightAt(x + 2, y), heightAt(x - 2, y)), pier = Math.round(a) % 10 === 1; box(x, y, [dx, dy], 2.1, pier ? 0.9 : 0.5, g - 0.4, g + (pier ? 3 : 2), { wc: pier ? 0x5f463c : 0xd9c6a4, rc: pier ? 0x7a5f52 : 0x6b5044 }); box(x - 0.4, y, [dx, dy], 2.1, 0.17, g + 2, g + 2.9, { wc: 0xbfe0e2, rc: 0xe6f3f3, airy: true }); });
    for (let k = 0; k < 8; k++) palm(-4142.6 - k * 2.05, -5751 - k * 8.2, 8.5 + hash(k, 921) * 2.5); { const g = heightAt(-4148.4, -5749), d: P = [0.24, 0.97]; box(-4148.4, -5749, d, 2.8, 0.7, g, g + 8.6, { wc: 0x9a3a34, rc: 0xb35048 }); for (let k = 0; k < 4; k++) box(-4148, -5749.1, d, 1.9, 0.3, g + 4 + k, g + 4.5 + k, { wc: 0xf4f1ea, rc: 0xf4f1ea, airy: true }); }
    walk([[-4252, -5783.4], [-4186, -5803.4], [-4162, -5810.4]], 2.6, 1, (x, y, dx, dy, a) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.7, 0.5, g - 0.4, g + 1.5, { wc: 0xd9c6a4, rc: 0x6b5044 }); const q: P = [x - dy * 2.4, y + dx * 2.4]; if (clear(...q, 0.6)) tree(...q, 1.7 + hash(Math.round(a), 922) * 0.9, 3.8 + hash(Math.round(a), 923) * 1.6, "leaf"); });
    walk([[-4234, -5726.4], [-4180, -5738.6], [-4148, -5748.4]], 3, 1, (x, y, dx, dy, a) => { const g = heightAt(x, y); box(x, y, [dx, dy], 3.1, 0.5, g - 0.4, g + 1.5, { wc: 0xd9c6a4, rc: 0x6b5044 }); const q: P = [x + dy * 3, y - dx * 3]; if (clear(...q, 0.6)) tree(...q, 1.9 + hash(Math.round(a), 924) * 1.1, 4.4 + hash(Math.round(a), 925) * 2, "leaf"); });
    for (const [x, y] of [[-4232, -5736], [-4224, -5735.4], [-4238, -5743], [-4214, -5738.6], [-4205, -5741.6], [-4250.6, -5774.6], [-4238, -5781.6], [-4241, -5779], [-4258, -5777], [-4196, -5744]] as P[]) if (clear(x, y, 0.7)) tree(x, y, 2.4, 5.4, "leaf");
    for (let k = 0; k < 20; k++) { const x = -4186 + hash(k, 926) * 34, y = -5800 + hash(k, 927) * 48; if (inside(CROWNE, x, y) && !inside(offset(ccw(LAGOON), 0.9), x, y) && clear(x, y, 0.6)) person(x, y, k + 90); }
  }
}
