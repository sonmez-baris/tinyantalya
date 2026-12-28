// The rest of Konyaaltı's sights: the university, the marina and the island south of the port, Tünektepe's cable car, the
// dams, Saklıkent's lifts and the observatory above it. Read off satellite images square by square (local metres).
import { builder, type Kit, long } from "./build.ts";
import { elevation } from "./dem.ts";
import { inPlain } from "./expo.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, centroid, clamp, disc, hash, inside, lengthOf, offset, smooth, thick, walk } from "./grid.ts";
import { rural } from "./kirsal.ts";
import { pick } from "./props.ts";
import { C, type Known, Roof, Tex, Wall } from "./shapes.ts";

type Metres = (x: number, y: number) => number;

/** The upside-down house. */
const TERSEV: P[] = [[-3353, -2843], [-3340, -2839], [-3336, -2851], [-3348, -2856]];
/** Footprints of things drawn below, or of courts and boats seen as roofs. */
const CLEARED: P[][] = [TERSEV, [[-7375, -2420], [-7350, -2340], [-7290, -2225], [-7200, -2100], [-7110, -1985], [-7060, -2000], [-7100, -2110], [-7190, -2330], [-7215, -2600], [-7330, -2600]], disc(-5872, -11395, 85, 16), [[-5120, -13170], [-5050, -13130], [-4790, -13240], [-4806, -13268], [-4936, -13242], [-4980, -13300], [-5075, -13300]], [[-5080, -13690], [-4964, -13670], [-4843, -13730], [-4870, -13790], [-5080, -13745]]];
export const clearedInland = (x: number, y: number) => CLEARED.some(p => inside(p, x, y));
/** Ways of OpenStreetMap drawn here instead: minarets, the open-air stage, telescopes, a mosque's yard, a paved ground. */
export const REPLACED_INLAND = [1301830953, 1301830954, 1301830955, 1301830956, 350787423, 459980475, 1229900553, 1230057139, 1309882790, 1331094093, 1331094094, 1581304389];
export const KNOWN_INLAND: Record<number, Known> = {
  ...Object.fromEntries([431199326, 431199327, 431199328, 431199335, 431199337, 431199338, 431199339, 431199340, 431199341, 431199342, 431199343, 431199344, 431199345, 431199346, 431199347, 431199348, 431199349, 431199350, 431199351, 431199352, 431199353, 431199354, 431199355, 431199356].map((id): [number, Known] => [id, { floors: 1, wall: Wall.PLAIN, wc: 0xe3e0d8, rc: id === 431199327 ? 0x9a5b52 : 0xb4babc, roof: Roof.METAL, floor: 5.5 }])),   // halls of the treatment plant
  990980681: { floors: 5, wall: Wall.STONE, wc: 0xe3dccf, rc: 0xcfc8bc, roof: Roof.FLAT },                // the Central Bank
  169731852: { floors: 2, wall: Wall.FLATS, wc: 0xefece4, rc: 0x7d868c, roof: Roof.METAL },               // the observatory's house
  169731850: { floors: 4, wall: Wall.FLATS, wc: 0xe3d6c0, rc: 0x4b4f55, roof: Roof.HIP, slope: 0.5 },     // the hotel at Saklıkent
};

// ---- the marina south of Topçam: a mole of tipped stone with a road on its back, four pontoons behind it ----------
const MOLE: P[] = [[-5152, -13703], [-5040, -13748], [-4923, -13788], [-4866, -13785], [-4807, -13750], [-4770, -13692], [-4716, -13462], [-4664, -13235]], MOLE_WIDE = 25;
const QUAY: P[][] = [[[-5109, -13169], [-5054, -13137], [-4794, -13239], [-4806, -13268], [-4936, -13242], [-4975, -13301], [-4985, -13408], [-5046, -13602], [-5080, -13690], [-5135, -13670], [-5051, -13518], [-5077, -13374], [-5075, -13301]], [[-5046, -13602], [-4964, -13670], [-4843, -13730], [-4860, -13762], [-4925, -13768], [-5100, -13720], [-5110, -13650]]];
const PONTOONS = [385073053, 385073054, 385073055, 385073056];
/** Land the coastline leaves out: the mole, to go with the islands. */
export const mole = () => [...thick(MOLE, MOLE_WIDE), disc(-4664, -13235, 20, 16)];

// ---- lakes behind dams: they are younger than the elevation data, which still has the valleys they fill --------------
const DAMS: { crest: P[]; spill: P[]; face: number }[] = [
  { crest: [[-14738, -6545], [-14766, -6640], [-14792, -6745], [-14790, -6778], [-14769, -6797]], spill: [[-14724, -6534], [-14690, -6566], [-14644, -6616]], face: C.DUNE },
  { crest: [[-27906, -15305], [-27880, -15385], [-27850, -15455], [-27813, -15525]], spill: [[-27881, -15276], [-27800, -15280], [-27718, -15283]], face: C.RUBBLE },
];
const [BANK, SLOPE, DROP] = [4, 0.46, 110];   // metres from the water to the crest, the fall of the far side, how far down it goes

/** Levels the lakes and heaps up their dams. `lakes` are the outlines of every natural pond in the country. */
export async function lakesAndDams(ter: Float32Array, paint: Kit["paint"], classAt: Metres, lakes: P[][]) {
  for (const p of lakes) {
    const h = await elevation(p), shore = p.map(q => h(...q)).sort((a, b) => a - b), level = shore[shore.length >> 1], [xs, ys] = [p.map(q => q[0]), p.map(q => q[1])];
    const dam = DAMS.find(d => Math.hypot(centroid(p)[0] - d.crest[1][0], centroid(p)[1] - d.crest[1][1]) < 700);
    const x0 = Math.max(0, Math.floor(Math.min(...xs) - DROP - GX)), x1 = Math.min(TW - 1, Math.ceil(Math.max(...xs) + DROP - GX)), y0 = Math.max(0, Math.floor(Math.min(...ys) - DROP - GY)), y1 = Math.min(TH - 1, Math.ceil(Math.max(...ys) + DROP - GY));
    const crest: P[] = []; if (dam) walk(dam.crest, 2, 0, (x, y) => crest.push([x, y]));
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      const x = GX + ix, y = GY + iy, i = iy * TW + ix;
      if (inside(p, x, y)) { ter[i] = level; continue; }
      if (!dam) continue;
      const d = Math.min(...crest.map(q => Math.hypot(q[0] - x, q[1] - y))), up = level + BANK - Math.max(0, d - 4.5) * SLOPE;
      if (d > DROP || up <= ter[i]) continue;
      ter[i] = up;
      if (classAt(x, y) !== C.POND) paint([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]], d < 4.5 ? C.PATH : dam.face);
    }
    if (dam) for (const q of thick(dam.spill, 13, false)) paint(q, C.PLAZA, o => o !== C.POND);
  }
}

const MOSQUE = { at: [-5077, -2326] as P, u: [0.863, -0.505] as P, n: [0.512, 0.859] as P };
/** A point of the university's mosque: `a` metres from the northern pair of minarets towards the qibla wall, `c` across from the western one. */
const spot = (a: number, c: number): P => [MOSQUE.at[0] + MOSQUE.u[0] * a + MOSQUE.n[0] * c, MOSQUE.at[1] + MOSQUE.u[1] * a + MOSQUE.n[1] * c];
const patch = (a0: number, a1: number, c0: number, c1: number): P[] => [spot(a0, c0), spot(a1, c0), spot(a1, c1), spot(a0, c1)];
const TOP: P[] = [[-5943, -11448], [-5905, -11364], [-5883, -11327], [-5860, -11345], [-5803, -11396], [-5837, -11437], [-5901, -11452]];   // Tünektepe's terrace
const ROWS: P = [-4856, -2185];   // the open-air theatre being built beside the mosque

/** What it all stands on. Runs when the roads and the sea are down. */
export function inlandGround({ paint, ter, coastD, isles, basins, outline }: { paint: Kit["paint"]; ter: Float32Array; coastD: Float32Array; isles: P[][]; basins: P[][]; outline(id: number): P[] }): void {
  const kept = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.SEA]), on = (o: number) => !kept.has(o);
  const cells = (p: P[], f: (i: number, x: number, y: number) => void) => {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.max(GY, Math.floor(Math.min(...ys))); y <= Math.min(GY + TH - 1, Math.max(...ys)); y++) for (let x = Math.max(GX, Math.floor(Math.min(...xs))); x <= Math.min(GX + TW - 1, Math.max(...xs)); x++) if (inside(p, x, y)) f((y - GY) * TW + x - GX, x, y);
  };
  for (const p of isles) { paint(p, C.ROCK); if (area(p) > 9000) paint(offset(p, -9), C.WOODS); }
  for (const q of mole()) { paint(q, C.RUBBLE); cells(q, i => { ter[i] = Math.max(0.4, Math.min(4.4, coastD[i] * 0.42)); }); }
  for (const p of QUAY) { paint(p, C.YARD, on); cells(p, i => { ter[i] = Math.min(ter[i], 1.9); }); }
  for (const q of thick(MOLE.slice(1), 5, false)) paint(q, C.CONCRETE);
  for (const q of thick(MOLE.slice(0, 5), 11, false)) paint(q, C.YARD);

  for (const p of basins) { paint(offset(p, 2), C.CONCRETE, on); paint(p, area(p) < 1000 ? C.POND : C.TARTAN, on); }   // Hurma's treatment plant: sludge, and algae in the small ones
  // the mosque's paved ways between its lawns, the square before it, the car park
  paint(patch(-34, 122, -36, 92), C.LAWN, on);
  for (const [a0, a1, c0, c1] of [[-6, 100, -11, 66], [92, 128, 8, 47], [-34, 0, 20, 34]]) paint(patch(a0, a1, c0, c1), C.PAVE, on);
  for (const e of [6, 28, 50, 72]) for (const [c0, c1] of [[-36, -11], [66, 92]]) paint(patch(e - 1.6, e + 1.6, c0, c1), C.PAVE, on);
  paint([[-5011, -2249], [-4987, -2228], [-4917, -2286], [-4938, -2312]], C.PARKING, on);
  paint(disc(...ROWS, 66, 30), C.SOIL, on);
  // the university: the track round the pitch, the stage's square, the pool before the rectorate
  { const a: P = [-4949, -1600], b: P = [-5008, -1703]; for (const q of thick([a, b], 94)) paint(q, C.CLAY, o => on(o) && o !== C.PITCH); }
  paint(offset(outline(350787423), 3), C.PAVE, on);
  paint(disc(-4240, -1013, 24, 28), C.PAVE, on); paint(disc(-4240, -1013, 14.6, 28), C.RIM); paint(disc(-4240, -1013, 13.6, 28), C.WATER);

  { let sum = 0, n = 0; cells(TOP, i => { sum += ter[i]; n++; }); if (n) { const level = sum / n + 1.5; cells(offset(TOP, 14), (i, x, y) => { const near = Math.min(...TOP.map((a, k) => { const b = TOP[(k + 1) % TOP.length], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1); return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t); })); ter[i] += (level - ter[i]) * (inside(TOP, x, y) ? 1 : 1 - smooth(0, 14, near)); }); } }
  paint(TOP, C.PAVE); paint([[-5943, -11448], [-5915, -11388], [-5880, -11410], [-5898, -11446]], C.ASPHALT);
}

export async function inlandShapes({ add, box, heightAt, paint, outline, clear, inView, classAt, boat, basins, line, lifts, wires, masts, ruins, camps, pads }: Kit & {
  outline(id: number): P[]; clear(x: number, y: number, r: number): boolean; inView(p: P[], m?: number): boolean; classAt: Metres;
  boat(x: number, y: number, u: P, l: number, seed: number, wooden?: boolean): boolean; basins: P[][]; line(id: number): P[];
  lifts: { l: P[]; kind: string; pylons: P[] }[]; wires: P[][]; masts: { at: P; h: number }[]; ruins: { at: P; r: number }[]; camps: P[]; pads: P[][];
}) {
  const kit = { add, box, heightAt, paint }, { prism, turn, foot, dome } = builder(kit);
  const rod = (from: [number, number, number], to: [number, number, number], r: number, c: number, airy = true) => add({ k: "limb", from, to, r0: r, r1: r, c, airy });

  // Akdeniz Üniversitesi Camisi: a court of domed arcades, one wide dome over the hall, four minarets
  if (inView([MOSQUE.at], 160)) {
    const stone = 0xe6dac4, lead = 0x86706a, b = heightAt(...spot(50, 27));
    for (const [a0, a1, c0, c1] of [[-2, 6, 4, 51], [6, 44, 4, 11], [6, 44, 44, 51]]) prism(patch(a0, a1, c0, c1), b - 3, b + 7.5, { wall: Wall.ARCHES, wc: stone, rc: 0xcfc4b0, floor: 7.5 });
    paint(patch(6, 44, 11, 44), C.MARBLE);
    { const [x, y] = spot(25, 27.5); turn(x, y, [[b, 4.2], [b + 1, 4.2]], 0xe9e4da); turn(x, y, [[b + 4.2, 4.6], [b + 4.8, 4.4], [b + 7, 0.3]], lead); for (let k = 0; k < 8; k++) turn(x + Math.cos(k * 0.785) * 3.8, y + Math.sin(k * 0.785) * 3.8, [[b + 1, 0.2], [b + 4.4, 0.2]], stone); }
    for (let a = 2; a < 44; a += 8.2) for (const c of [7.5, 47.5]) dome(...spot(a, c), b + 7.5, 3, lead);
    for (let c = 15.5; c < 44; c += 8) dome(...spot(2, c), b + 7.5, 3, lead);
    prism(patch(44, 95, 1, 54), b - 3, b + 12, { wall: Wall.ARCHES, wc: stone, rc: 0xbdb2a4, floor: 12 });
    prism(patch(49, 90, 7, 48), b + 12, b + 17, { wall: Wall.RIBBON, wc: stone, rc: 0xbdb2a4, floor: 5 });
    for (let k = 0; k < 7; k++) { const e = 47.2 + k * 7.5; dome(...spot(e, 4), b + 12, 2.7, lead); dome(...spot(e, 51), b + 12, 2.7, lead); if (k && k < 6) { dome(...spot(47.2, 4 + k * 7.8), b + 12, 2.7, lead); dome(...spot(92, 4 + k * 7.8), b + 12, 2.7, lead); } }
    const [x, y] = spot(69.5, 27.5);
    turn(x, y, [[b + 17, 19.6], [b + 21, 19.6]], stone, Tex.STONE); dome(x, y, b + 20, 18.4, lead);
    for (let k = 0; k < 24; k++) { const a = k * 0.2618; box(x + Math.cos(a) * 19.4, y + Math.sin(a) * 19.4, [-Math.sin(a), Math.cos(a)], 1.8, 0.8, b + 18, b + 20.6, { wc: 0x5a6a74, rc: stone }); }
    for (const [a, c] of [[0, 0], [0, 54.7], [53.3, 0], [53.3, 54.7]]) {
      const [mx, my] = spot(a, c), m = heightAt(mx, my) - 0.5, t = b + 58;
      box(mx, my, MOSQUE.u, 5, 5, m, b + 9, { wall: Wall.STONE, wc: stone, rc: stone });
      add({ k: "lathe", x: mx, y: my, prof: [[b + 9, 2.2], [b + 12, 1.55], [b + 26, 1.5], [b + 27, 2.5], [b + 28.4, 2.5], [b + 28.5, 1.4], [b + 38, 1.35], [b + 39, 2.3], [b + 40.4, 2.3], [b + 40.5, 1.2], [b + 47, 1.15]], tex: Tex.STONE, c: stone, seed: Math.round(-mx), lit: true });
      add({ k: "lathe", x: mx, y: my, prof: [[b + 47, 1.6], [t, 0.12]], tex: Tex.LEAD, c: lead, seed: Math.round(-my), lit: true });
    }
    for (const [i, j] of [[-28, -20], [-28, 74], [110, -20], [110, 74], [40, -26], [40, 82]]) { const [px, py] = spot(i, j); add({ k: "lamp", x: px, y: py, b: heightAt(px, py), h: 7, warm: true }); }
    // beside it, rows of raw concrete steps for an open-air theatre
    for (let r = 0; r < 5; r++) for (let a = -2.86; a < -0.3; a += 5.4 / (38 + r * 4)) {
      const e = 38 + r * 4, ang = a + 0.5236, px = ROWS[0] + Math.cos(ang) * e, py = ROWS[1] + Math.sin(ang) * e, g = heightAt(px, py);
      if (hash(Math.round(a * 90), r, 801) < 0.78) box(px, py, [-Math.sin(ang), Math.cos(ang)], 4, 2, g - 0.5, g + 0.6 + r * 0.5, { wc: 0xb9b4aa, rc: 0xd3cec4 });
    }
  }
  // the stage of the university's concert ground, a white sail over it
  if (inView([[-4642, -877]])) { const b = heightAt(-4642, -877), u: P = [0.866, 0.5]; box(-4642, -877, u, 30, 12, b - 1, b + 1.4, { wc: 0x6e4a30, rc: 0x9c7a56 }); box(-4642, -877, u, 31, 13, b + 8, b + 9, { wc: 0xe9e4da, rc: 0xf6f4ee, roof: Roof.METAL }); for (const e of [-14, 14]) for (const f of [-5, 5]) turn(-4642 + u[0] * e - u[1] * f, -877 + u[1] * e + u[0] * f, [[b, 0.35], [b + 8, 0.35]], 0xc9ced0); }
  // Ters Ev: a house for visitors that stands on its roof
  if (inView([[-3344, -2847]])) {
    const b = heightAt(-3344, -2847), u: P = [0.96, 0.28], n: P = [-0.28, 0.96];
    for (let k = 0; k < 5; k++) box(-3344, -2847, u, 2.6 + k * 1.9, 9.4, b + k * 0.62 - (k ? 0 : 0.4), b + (k + 1) * 0.62, { wc: k & 1 ? 0xc95a3c : 0xd8653f, rc: 0xc95a3c });
    box(-3344, -2847, u, 9.4, 8.4, b + 3.1, b + 8.4, { wall: Wall.OLD, wc: 0x8fc0dc, rc: 0xb9b2a6, floor: 2.7 });
    box(-3344 - n[0] * 4.4, -2847 - n[1] * 4.4, u, 1.3, 0.3, b + 5.9, b + 8.4, { wc: 0xf4f4f0, rc: 0xf4f4f0 }); for (const e of [-3, 3]) box(-3344 - n[0] * 4.4 + u[0] * e, -2847 - n[1] * 4.4 + u[1] * e, u, 2, 0.7, b + 7.9, b + 8.8, { wc: 0x5b8a3c, rc: 0x7a5236 });
  }

  // Tünektepe: the round glass house on the summit, the cable car's upper station beside it
  if (inView([[-5843, -11387]], 80)) {
    const [x, y] = [-5843, -11387], b = heightAt(x, y);
    turn(x, y, [[b - 3, 15], [b + 0.6, 15]], 0xcfc4b0, Tex.STONE); turn(x, y, [[b + 0.6, 9.5], [b + 4, 9.5]], 0xe3dccf); turn(x, y, [[b + 4, 14], [b + 4.8, 14]], 0xf0ece2);
    turn(x, y, [[b + 4.8, 12.6], [b + 8.4, 13]], 0x4f6f80); for (let k = 0; k < 28; k++) { const a = k * 0.2244; turn(x + Math.cos(a) * 13, y + Math.sin(a) * 13, [[b + 4.8, 0.22], [b + 8.4, 0.22]], 0xe9ebea); }
    turn(x, y, [[b + 8.4, 14.2], [b + 9.4, 14], [b + 11.2, 8], [b + 12, 3], [b + 12.1, 0.4]], 0x7f97a2); turn(x, y, [[b + 12, 0.25], [b + 21, 0.12]], 0xd9dcdb);
    const u: P = [0.475, 0.88], g = heightAt(-5912, -11383);
    box(-5912, -11383, u, 34, 15, g - 4, g + 5, { wall: Wall.RIBBON, wc: 0xf0ece2, rc: 0xe3ded2, floor: 4.6 }); box(-5905, -11372, u, 14, 16, g + 5, g + 9.4, { wc: 0xe9e4da, rc: 0xb9c6cc, roof: Roof.METAL });
    for (let k = 0; k < 9; k++) { const a = -2.6 + k * 0.42, px = x + Math.cos(a) * 21, py = y + Math.sin(a) * 21, h = heightAt(px, py); if (inside(TOP, px, py)) { turn(px, py, [[h, 0.1], [h + 2.1, 0.1]], 0xe9e2d4); turn(px, py, [[h + 2.1, 1.5], [h + 2.4, 1.45], [h + 2.9, 0.1]], k & 1 ? 0xf4f0e6 : 0xd9482f); } }
    TOP.forEach((a, i) => { const z = TOP[(i + 1) % TOP.length], l = Math.hypot(z[0] - a[0], z[1] - a[1]), d: P = [(z[0] - a[0]) / l, (z[1] - a[1]) / l]; for (let e = 2; e < l; e += 4) { const px = a[0] + d[0] * e, py = a[1] + d[1] * e, h = heightAt(px, py); box(px, py, d, 4.1, 0.6, h - 4, h + 0.9, { wall: Wall.STONE, wc: 0xcdbfa6, rc: 0xe3d9c6 }); } });
  }
  // ropes on pylons: the cable car down to Sarısu (its cabins are gone since the accident of 2024), and Saklıkent's lifts
  for (const { l, kind, pylons } of lifts) {
    const ends = [l[0], l.at(-1)!], long = lengthOf(l), at = (q: P) => { let best = 1e9, s = 0; walk(l, 2, 0, (x, y, _dx, _dy, a) => { const d = Math.hypot(x - q[0], y - q[1]); if (d < best) { best = d; s = a; } }); return s; };
    const every = kind === "drag_lift" ? 70 : 0, extra: P[] = []; if (every) walk(l, every, every, (x, y, _dx, _dy, a) => { if (a < long - 20) extra.push([x, y]); });
    const stops = [ends[0], ...[...pylons, ...extra].sort((a, b) => at(a) - at(b)), ends[1]], high = await elevation(stops), tall = kind === "gondola" ? 27 : kind === "chair_lift" ? 10 : 6.5, wide = kind === "gondola" ? 3.4 : 2.1;
    const lifted = stops.map((q, i) => high(...q) + (i === 0 || i === stops.length - 1 ? 5.5 : tall));
    for (let i = 1; i < stops.length; i++) {
      const [a, z] = [stops[i - 1], stops[i]], span = Math.hypot(z[0] - a[0], z[1] - a[1]), d: P = [(z[0] - a[0]) / span, (z[1] - a[1]) / span], parts = Math.max(1, Math.round(span / 14)), sag = span * 0.014;
      const on = (t: number, s: number): [number, number, number] => { const x = a[0] + d[0] * span * t - d[1] * wide * s, y = a[1] + d[1] * span * t + d[0] * wide * s; return [x, y, Math.max(heightAt(x, y) + (kind === "gondola" ? 14 : 5), lifted[i - 1] + (lifted[i] - lifted[i - 1]) * t - sag * 4 * t * (1 - t))]; };
      for (let k = 0; k < parts; k++) for (const s of [-1, 1]) { const from = on(k / parts, s); if (inView([[from[0], from[1]]])) rod(from, on((k + 1) / parts, s), kind === "gondola" ? 0.17 : 0.13, kind === "gondola" ? 0xaab3b8 : 0x3f474c); }
      if (kind !== "gondola") for (let e = 9; e < span; e += kind === "chair_lift" ? 19 : 13) for (const s of kind === "chair_lift" ? [-1, 1] : [1]) {
        const [x, y, h] = on(e / span, s);
        if (!inView([[x, y]])) continue;
        rod([x, y, h], [x, y, h - (kind === "chair_lift" ? 2.4 : 3.6)], 0.1, 0x596066);
        if (kind === "chair_lift") { box(x, y, [-d[1], d[0]], 1.7, 0.7, h - 3.1, h - 2.7, { wc: 0xd23b2e, rc: 0xe0553f, airy: true }); box(x - d[0] * 0.35 * s, y - d[1] * 0.35 * s, [-d[1], d[0]], 1.7, 0.2, h - 2.8, h - 1.9, { wc: 0xd23b2e, rc: 0xe0553f, airy: true }); }
      }
      if (i < stops.length - 1 && inView([z])) {
        const g = heightAt(...z), t = lifted[i];
        if (kind === "gondola") { for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod([z[0] + e * 3, z[1] + f * 3, g - 1], [z[0] + e * 0.8, z[1] + f * 0.8, t], 0.3, 0xc9ced0, false); for (let h = 0.2; h < 1; h += 0.2) box(z[0], z[1], d, 6.4 - h * 4.6, 6.4 - h * 4.6, g + (t - g) * h, g + (t - g) * h + 0.35, { wc: 0xaab3b8, rc: 0xc9ced0, airy: true }); }
        else turn(z[0], z[1], [[g - 0.5, 0.42], [t, 0.32]], 0x8d979c);
        box(z[0], z[1], [-d[1], d[0]], wide * 2 + 1.6, 0.9, t - 0.2, t + 0.6, { wc: 0x8d979c, rc: 0xc9ced0, airy: true });
      }
    }
    if (kind !== "gondola") for (const q of ends) if (inView([q])) { const g = heightAt(...q), d = heading(l); box(q[0], q[1], d, 9, 5, g + 3.6, g + 6.6, { wc: 0xe3e6e6, rc: 0x2f6fae, roof: Roof.METAL }); for (const e of [-3, 3]) turn(q[0] + d[0] * e, q[1] + d[1] * e, [[g - 1, 0.4], [g + 3.6, 0.4]], 0x8d979c); box(q[0] + d[1] * 6, q[1] - d[0] * 6, d, 4, 3, g - 1, g + 2.8, { wc: 0xe9e4da, rc: 0xb5402f, roof: Roof.HIP, slope: 0.5 }); }
  }

  // TÜBİTAK Ulusal Gözlemevi, at 2500 m: the tower of the 1.5 m telescope and the smaller domes round it
  const scope = (x: number, y: number, r: number, h: number, slit: number) => {
    const b = heightAt(x, y);
    turn(x, y, [[b - 2, r * 1.04], [b + h, r * 1.04]], 0xf2f0ea); turn(x, y, [[b + h, r * 1.12], [b + h + 0.5, r * 1.12]], 0xc9ced0); dome(x, y, b + h, r, 0xe3e8ea, Tex.PLAIN);
    for (let k = 1; k < 8; k++) { const a = k * 0.2, d: P = [Math.cos(slit), Math.sin(slit)]; box(x + d[0] * Math.cos(a) * r, y + d[1] * Math.cos(a) * r, d, 1, r * 0.34, b + h + r * 0.3 + Math.sin(a) * r * 0.9 - 0.5, b + h + r * 0.34 + Math.sin(a) * r * 0.9 + 0.25, { wc: 0x4b5258, rc: 0x5a6268, airy: true }); }
  };
  if (inView([[-25212, -22078]], 60)) { scope(-25212, -22078, 5.4, 11, -1.1); box(-25206, -22087, [0.866, 0.5], 11, 8, heightAt(-25206, -22087) - 2, heightAt(-25206, -22087) + 5, { wall: Wall.FLATS, wc: 0xf2f0ea, rc: 0xd9d6d0 }); }
  for (const [id, r, h] of [[1229900553, 3.4, 4.5], [1230057139, 2.1, 2.2], [1309882790, 2.1, 2.2], [1331094093, 3.6, 4.5], [1331094094, 3.6, 4.5]]) { const [x, y] = centroid(outline(id)); if (inView([[x, y]])) scope(x, y, r, h, -0.8 - r * 0.3); }

  // the marina: yachts on both sides of its pontoons, tour boats along the mole, small craft ashore
  if (inView([[-4950, -13480]], 420)) {
    const row = (a: P, z: P, step: number, sides: number[], from: number, big: number) => walk([a, z], step, from, (x, y, dx, dy, at) => {
      for (const s of sides) { const k = Math.round(at * 13 + x + s * 7), l = big * (0.72 + hash(k, 811) * 0.42), n: P = [-dy * s, dx * s]; if (hash(k, 812) < 0.93) boat(x + n[0] * (1.8 + l / 2), y + n[1] * (1.8 + l / 2), n, l, k); }
    });
    for (const id of PONTOONS) { const l = line(id); row(l[0], l.at(-1)!, 4.3, [-1, 1], 14, 12); }
    row([-4964, -13662], [-4846, -13722], 6, [1], 6, 19); row([-5048, -13596], [-5000, -13440], 6, [-1], 4, 9);
    boat(-4893, -13676, [-0.45, -0.89], 40, 17);   // the restaurant ship
    for (let gy = -13780; gy < -13130; gy += 9) for (let gx = -5120; gx < -4780; gx += 9) { const s = gx * 7 + gy * 3; if (QUAY.some(p => inside(offset(p, -5), gx, gy)) && classAt(gx, gy) === C.YARD && hash(s, 813) < 0.24 && clear(gx, gy, 3)) hullAshore(gx, gy, s); }
  }
  function hullAshore(x: number, y: number, s: number) { const b = heightAt(x, y), u: P = [Math.cos(hash(s, 814) * 2.6 - 1.3), Math.sin(hash(s, 814) * 2.6 - 1.3)], c = pick([0xf4f4f0, 0xe9ecec, 0x2f5f8a, 0xf4f4f0, 0xb5402f], hash(s, 815)); box(x, y, u, 7, 2.4, b + 0.8, b + 2, { wc: c, rc: 0xe9e4da }); box(x + u[0] * 0.6, y + u[1] * 0.6, u, 2.8, 1.8, b + 2, b + 3.1, { wc: 0xf4f4f0, rc: 0xd9e3e6 }); for (const e of [-2.2, 2.2]) box(x + u[0] * e, y + u[1] * e, u, 0.4, 2.6, b, b + 0.8, { wc: 0x6e4a30, rc: 0x6e4a30 }); }

  // the treatment plant: a low wall round every basin, a turning arm over the round ones, partitions along the long ones
  for (const p of basins) if (inView(p)) {
    const [x, y] = centroid(p), b = foot(p).mid, a = area(p), r = Math.sqrt(a / Math.PI), wall = { wc: 0xb9b4aa, rc: 0xd9d4ca };
    p.forEach((q, i) => { const z = p[(i + 1) % p.length], l = Math.hypot(z[0] - q[0], z[1] - q[1]); if (l > 0.3) box((q[0] + z[0]) / 2, (q[1] + z[1]) / 2, [(z[0] - q[0]) / l, (z[1] - q[1]) / l], l + 0.4, 0.7, b - 1.5, b + 1.3, wall); });
    if ((4 * Math.PI * a) / lengthOf([...p, p[0]]) ** 2 > 0.95) { const t = hash(Math.round(a), Math.round(-x), 840) * 3, d: P = [Math.cos(t), Math.sin(t)]; box(x + d[0] * r / 2, y + d[1] * r / 2, d, r, 1.5, b + 1.3, b + 1.8, { wc: 0xc9ced0, rc: 0xe3e6e6, airy: true }); turn(x, y, [[b - 0.5, 1.7], [b + 2, 1.7]], 0xd9dcdb); }
    else { const u = long(p), n: P = [-u[1], u[0]], wide = a > 5000 ? 13 : 7; for (let c = -3; c <= 3; c++) for (let e = -r * 1.6; e < r * 1.6; e += 3) { const px = x + u[0] * e + n[0] * c * wide, py = y + u[1] * e + n[1] * c * wide; if (inside(offset(p, -5), px, py)) box(px, py, u, 3.1, 0.6, b - 1, b + 1.1, wall); } }
  }
  // high-voltage lines on lattice towers
  for (const l of wires) {
    const near = l.map((_, i) => i && inView([l[i - 1], l[i], [(l[i - 1][0] + l[i][0]) / 2, (l[i - 1][1] + l[i][1]) / 2]], 60));
    if (!near.some(Boolean)) continue;
    const strung = (p: P) => p[0] < -3500 || inPlain(...p), need = l.filter((_, i) => near[i] || near[i + 1]), high = await elevation(need), H = 33;
    const arms = [[18, 5.6], [24, 4.6]];
    l.forEach((q, i) => {
      const a = l[Math.max(0, i - 1)], z = l[Math.min(l.length - 1, i + 1)], m = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, n: P = [-(z[1] - a[1]) / m, (z[0] - a[0]) / m];
      if (inView([q]) && strung(q)) {
        const g = heightAt(...q), c = 0x9aa4a9;
        for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { rod([q[0] + e * 2.7, q[1] + f * 2.7, g - 1], [q[0] + e * 0.75, q[1] + f * 0.75, g + 16], 0.17, c, false); rod([q[0] + e * 0.75, q[1] + f * 0.75, g + 16], [q[0], q[1], g + H], 0.14, c, false); }
        for (let k = 0; k < 4; k++) { const w = 2.7 - k * 0.5, h = g + k * 4; for (const [e, f, o, r] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) rod([q[0] + e * w, q[1] + f * w, h], [q[0] + o * (w - 0.5), q[1] + r * (w - 0.5), h + 4], 0.1, 0xb4bdc1); }
        for (const [h, w] of [...arms, [29.5, 3.6]]) rod([q[0] - n[0] * w, q[1] - n[1] * w, g + h], [q[0] + n[0] * w, q[1] + n[1] * w, g + h], 0.15, c);
      }
      if (!near[i] || !strung(q) && !strung(a)) return;
      const p = l[i - 1], span = Math.hypot(q[0] - p[0], q[1] - p[1]), d: P = [(q[0] - p[0]) / span, (q[1] - p[1]) / span], parts = Math.max(1, Math.round(span / 16)), [from, to] = [high(...p), high(...q)], sag = Math.min(9, span * 0.03);
      for (const [h, w] of arms) for (const s of [-1, 1]) { const at = (t: number): [number, number, number] => [p[0] + d[0] * span * t - d[1] * w * s, p[1] + d[1] * span * t + d[0] * w * s, from + (to - from) * t + h - 0.8 - sag * 4 * t * (1 - t)]; for (let k = 0; k < parts; k++) { const o = at(k / parts); if (inView([[o[0], o[1]]])) rod(o, at((k + 1) / parts), 0.1, 0x59636a); } }
    });
  }
  // transmitter masts, red and white
  for (const { at: [x, y], h } of masts) if (inView([[x, y]])) {
    const b = heightAt(x, y), w = h > 40 ? 2.2 : 0.9, n = Math.round(h / 4);
    for (let k = 0; k < n; k++) { const r = (j: number) => w * (1 - (j / n) * 0.75); for (const a of [0.5, 2.6, 4.7]) rod([x + Math.cos(a) * r(k), y + Math.sin(a) * r(k), b + (h * k) / n], [x + Math.cos(a) * r(k + 1), y + Math.sin(a) * r(k + 1), b + (h * (k + 1)) / n], 0.16, k & 1 ? 0xf2f0ea : 0xc8372d, false); box(x, y, [1, 0], r(k) * 1.5, r(k) * 1.5, b + (h * k) / n, b + (h * k) / n + 0.25, { wc: 0xb9bec1, rc: 0xd9dcdb, airy: true }); }
    for (let k = 0; k < 3; k++) turn(x + Math.cos(k * 2.1) * 1.1, y + Math.sin(k * 2.1) * 1.1, [[b + h * (0.62 + k * 0.1), 0.7], [b + h * (0.62 + k * 0.1) + 0.6, 0.7]], 0xf4f4f0);
    box(x + 5, y - 3, [1, 0], 5, 3.4, b - 0.8, b + 2.8, { wc: 0xe9e4da, rc: 0xd9d6d0 });
  }
  // ruins: the lower courses of rooms, fallen blocks between them
  for (const { at: [cx, cy], r } of ruins) if (inView([[cx, cy]])) for (let k = 0; k < Math.min(26, 3 + r / 5); k++) {
    const s = Math.round(cx + cy) + k * 13, a = k * 2.4, q = Math.sqrt(hash(s, 820)) * r, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, t = hash(s, 821) * 1.57, u: P = [Math.cos(t), Math.sin(t)], n: P = [-u[1], u[0]], l = 5 + hash(s, 822) * 6, w = 4 + hash(s, 823) * 4, stone = pick([0xc9bda6, 0xb9ae9a, 0xd6cab2], hash(s, 824));
    if (!clear(x, y, 3)) continue;
    for (const [e, f, d, m] of [[0, -w / 2, u, l], [0, w / 2, u, l * 0.6], [-l / 2, 0, n, w], [l / 2, 0, n, w * 0.45]] as [number, number, P, number][]) { const px = x + u[0] * e + n[0] * f, py = y + u[1] * e + n[1] * f, b = heightAt(px, py); box(px, py, d, m, 0.9, b - 1, b + 0.5 + hash(s, Math.round(e + f * 3), 825) * 2.6, { wall: Wall.STONE, wc: stone, rc: 0xdfd4bf }); }
    for (let j = 0; j < 5; j++) { const px = x + (hash(s, j, 826) - 0.5) * 14, py = y + (hash(s, j, 827) - 0.5) * 14, b = heightAt(px, py); box(px, py, u, 1.4, 0.9, b - 0.3, b + 0.6, { wc: stone, rc: 0xdfd4bf }); }
  }
  // tents pitched where people camp
  for (const [cx, cy] of camps) if (inView([[cx, cy]])) for (let k = 0; k < 9; k++) {
    const s = Math.round(cx * 3 + cy) + k * 7, a = k * 2.4, q = 3 + Math.sqrt(k) * 5.5, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, c = pick([0xe0762c, 0x2f7f8f, 0xd9b23c, 0x5b8a3c, 0xc8483c, 0x4e6fa8], hash(s, 830)), b = heightAt(x, y), g = classAt(x, y);
    if (hash(s, 831) < 0.35 || !clear(x, y, 1.6) || g === C.ASPHALT || g === C.SEA || g === C.SAND) continue;
    box(x, y, [Math.cos(a * 1.3), Math.sin(a * 1.3)], 3, 2.4, b - 0.3, b + 0.35, { wc: c, rc: c, roof: Roof.HIP, slope: 1.1 });
  }
  for (const p of pads) if (inView(p) && rural(...p[0])) { const [x, y] = centroid(p), r = Math.min(9, Math.sqrt(area(p) / Math.PI)); paint(disc(x, y, r, 24), C.CONCRETE); const rim = disc(x, y, r * 0.8, 24); for (const q of thick([...rim, rim[0]], 0.5)) paint(q, C.LINE); for (const l of [[[-1.5, -2], [-1.5, 2]], [[1.5, -2], [1.5, 2]], [[-1.5, 0], [1.5, 0]]]) for (const q of thick(l.map(([a, b]): P => [x + a, y + b]), 0.6, false)) paint(q, C.LINE); }
}
/** Which way a line runs from its first point to its last. */
const heading = (l: P[]): P => { const [a, z] = [l[0], l.at(-1)!], m = Math.hypot(z[0] - a[0], z[1] - a[1]); return [(z[0] - a[0]) / m, (z[1] - a[1]) / m]; };
