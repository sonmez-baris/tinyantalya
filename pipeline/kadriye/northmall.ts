// The northern half of The Land of Legends' shopping avenue, the covered and open lanes of the mall between the car-park gate and the castle:
// cream stone blocks under grey-brown flat roofs with white copings, tall arched shop windows, three silver ribbed domes on round corner towers,
// grey barrel vaults with sloping glass sides over the middle block, the dark glass vault of the north-east entrance with its two dark red
// pavilions, the fountain court with its round mosaic, the striped promenade above the amphitheatre, the palm lawns and the road in front.
// Plans are read off the satellite picture of 2026; the facades off photographs of the park (avenue, aerial, chateau topics) and two drone views
// of the north-east front.
import { ccw, plan } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, lengthOf, walk } from "../grid.ts";
import { arc, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { type P3, parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xf0dcb6, TRIM = 0xfbf5e8, ROOF = 0xb0a49d, DARK = 0x2c3643, RED = 0x8e3a32, SILVER = 0xc2c6c9;
/** The mall's grid: along it from north-west to south-east, and across it towards the north-east. */
const U: P = [0.766, -0.643], V: P = [0.643, 0.766];
// The satellite looks a little from the south: a roof `h` metres up is seen 0.25 h west and 0.68 h north of the foot of its walls.
const foot = (h: number) => ([x, y]: P): P => [x + 0.25 * h, y - 0.68 * h];
/** Roof corners read off the satellite picture, put down where their walls stand. */
const stands = (h: number, p: P[]) => p.map(foot(h));
// the cuts of the satellite picture the roofs were read from, 40/3 pixels to the metre
const S = 40 / 3, A = plan(23315, 12945, S), E = plan(23430, 12865, S), G = plan(23470, 12795, S);

// ---- the blocks ------------------------------------------------------------------------------------------------------------------------
const NWH = 11, WINGH = 10.5, MIDH = 11, SEH = 10.5;
/** The north-west block, its south front to the fountain court, its west side along the gate's curved wing. */
const NW = ccw(stands(NWH, A.line(345, 292, 722, 282, 738, 300, 795, 300, 975, 475, 1165, 635, 945, 885, 475, 920, 470, 960, 300, 1048, 215, 1030, 90, 825, 140, 790, 250, 700, 345, 540)));
/** The long wing on the north-east, from the north-west block to the entrance. */
const WING = ccw(stands(WINGH, [[23386, 12878.6], [23468, 12804.5], [23471, 12807], [23468, 12811], [23475, 12820.5], [23474, 12836], [23450, 12855], [23434.5, 12871], [23410.9, 12890], [23402.4, 12897.4], [23385.9, 12878.6]]));
/** The middle block: the promenade front from the western dome to the eastern, the inner lane on its other side. */
const MID = ccw(stands(MIDH, [[23365.5, 12806], [23384, 12790.5], [23391.75, 12786], [23427, 12757.5], [23440, 12746], [23457.5, 12729], [23468, 12730], [23478, 12730.5], [23488.6, 12740], [23485.6, 12779.6], [23476, 12787], [23460, 12802], [23428, 12829], [23424, 12835], [23418.5, 12836], [23403.5, 12848], [23394.5, 12848.7], [23385.5, 12852.5], [23366.7, 12830], [23362, 12822]]));
/** The south-east block: its arcade along the passage, a yard of its own behind, a low annex towards the road. */
const SE = ccw(stands(SEH, [...E.line(720, 940), [23495.9, 12784.5], [23496.2, 12772.5], [23499.6, 12740], [23502, 12701], [23523, 12702], [23536.8, 12709.9], [23518.4, 12741.4], [23535, 12760.9], [23556, 12743], ...G.line(1365, 585, 1005, 265, 810, 95), ...E.line(1085, 815, 860, 810)]));

/** A block: stone walls from the ground, a flat roof, a white coping round it and a cornice under it. */
function block(s: Stage, p: P[], h: number, wc = CREAM) {
  const g = s.heightAt(...p[0]);
  s.prism(p, g - 0.5, g + h, { wall: Wall.STONE, wc, rc: ROOF, roof: Roof.FLAT });
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    s.box(x, y, u, l + 0.3, 0.55, g + h + 0.75, g + h + 1.05, plain(TRIM, TRIM, u[0] > 0.05 ? { neon: 0x8a6c46 } : {}));
    if (u[0] > 0.05) { s.box(x + u[1] * 0.3, y - u[0] * 0.3, u, l, 0.45, g + h - 0.75, g + h - 0.35, plain(TRIM, TRIM, { neon: 0xd8b27a })); s.box(x + u[1] * 0.2, y - u[0] * 0.2, u, l, 0.3, g - 0.4, g + 0.45, plain(0xbdb09a)); }
  }
}

// ---- windows, doors and the fronts they make ------------------------------------------------------------------------------------------------
/** A wall seen from where we look: from `a` towards `b`, its open side on the right. */
function front(s: Stage, a: P, b: P) {
  const u = unit(a, b), n: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = s.heightAt(...a);
  const at = (d: number, off: number): P => [a[0] + u[0] * d + n[0] * off, a[1] + u[1] * d + n[1] * off];
  /** A slab on the wall from `z0` to `z1`, `d` metres along it, `off` in front of it. */
  const slab = (d: number, off: number, w: number, deep: number, z0: number, z1: number, c: number, neon?: number) => s.box(...at(d, off), u, w, deep, g + z0, g + z1, plain(c, c, neon === undefined ? {} : { neon }));
  /** A round-headed window `w` wide up to `h`, its frame white round it; lit from within at night. */
  const window = (d: number, w: number, h: number, z0 = 0, o: { lit?: number; lattice?: boolean; frame?: number } = {}) => {
    const r = w / 2, spring = h - r, k = Math.max(3, Math.round(w / 0.55)), f = o.frame ?? 0.5, lit = o.lit ?? 0.7, shine = hash(Math.round(a[0] * 7 + d * 13), Math.round(w * 10), 5) < lit ? 0xffd089 : 0x6d5230;
    for (let i = 0; i < k; i++) {
      const x = -r + ((i + 0.5) * w) / k, top = z0 + spring + Math.sqrt(Math.max(0, r * r - x * x)), X = -r - f + ((i + 0.5) * (w + 2 * f)) / k, up = z0 + spring + Math.sqrt(Math.max(0, (r + f) ** 2 - X * X));
      slab(d + X, 0.06, (w + 2 * f) / k + 0.04, 0.16, z0, up, TRIM);
      if (!o.lattice) { slab(d + x, 0.18, w / k + 0.04, 0.16, z0, top, DARK, shine); continue; }
      slab(d + x, 0.18, w / k + 0.04, 0.16, z0, z0 + 3.3, 0x34465a, shine); slab(d + x, 0.18, w / k + 0.04, 0.16, z0 + 3.3, top, i % 2 ? 0x2b3340 : 0x3a4250, 0xb07c38);
    }
    if (o.lattice) { slab(d, 0.3, w, 0.14, z0 + 3.2, z0 + 3.5, TRIM); slab(d, 0.3, 0.18, 0.14, z0, z0 + spring + r, 0x8d8578); }
  };
  /** The wall itself, floodlit from its foot at night. */
  const wash = (top: number) => s.box(...at(l / 2, 0.02), u, l - 0.1, 0.04, g - 0.4, g + top, plain(CREAM, CREAM, { wall: Wall.STONE, neon: 0x6b5030 }));
  return { u, n, l, g, at, slab, window, wash };
}
/** The tall shop arches of the avenue: every `bay` metres one, pilasters between, an arched window high as the house. */
function arcade(s: Stage, a: P, b: P, bay: number, h = 8, w = 3.9, skip: (k: number) => boolean = () => false) {
  const f = front(s, a, b), n = Math.max(1, Math.floor((f.l - 1) / bay)), step = f.l / n;
  f.wash(10.1);
  for (let k = 0; k <= n; k++) { const d = Math.min(f.l - 0.4, Math.max(0.4, k * step)); f.slab(d, 0.18, 0.85, 0.4, 0, 9.4, 0xf6e6c6, 0xe0ac62); f.slab(d, 0.22, 1.15, 0.5, 8.9, 9.4, TRIM); }
  for (let k = 0; k < n; k++) if (!skip(k)) f.window((k + 0.5) * step, w, h, 0, { lattice: true });
}
/** A loggia in place of an arch: a deep square opening upstairs with two columns and a wooden roof, a shop door below. */
function loggia(s: Stage, a: P, b: P, d: number) {
  const f = front(s, a, b);
  f.slab(d, 0.08, 5.4, 0.2, 0, 9.2, TRIM); f.slab(d, 0.2, 4.6, 0.2, 0, 3.6, DARK, 0xffd089); f.slab(d, 0.2, 4.6, 0.2, 4.8, 8.4, 0x6e5340, 0x8a5e30);
  f.slab(d, 0.9, 5.4, 1.4, 4.3, 4.7, TRIM); f.slab(d, 0.9, 5.4, 1.4, 8.4, 8.8, 0x8a5a3c);
  for (const e of [-1.3, 1.3]) f.slab(d + e, 1.4, 0.4, 0.4, 4.7, 8.4, TRIM);
  f.slab(d, 1.5, 5.2, 0.12, 4.7, 5.6, 0x4a4036);
}
/** The two-storey front along the promenade: shop windows below, small round-headed windows upstairs, here and there a red awning. */
function street(s: Stage, a: P, b: P, awning: (d: number) => boolean = () => false, names: [number, string][] = []) {
  const f = front(s, a, b), n = Math.max(1, Math.round(f.l / 4.3)), step = f.l / n;
  f.wash(10.1);
  f.slab(f.l / 2, 0.22, f.l, 0.4, 4.2, 4.8, TRIM, 0xd8b27a); f.slab(f.l / 2, 0.14, f.l, 0.25, 9.1, 9.5, TRIM, 0x9a7a50);
  for (let k = 0; k < n; k++) {
    const d = (k + 0.5) * step, seed = Math.round(a[0] * 3 + k);
    f.slab(d, 0.06, 3.3, 0.16, 0, 3.9, TRIM); f.slab(d, 0.18, 2.8, 0.16, 0, 3.5, pick([0x2f3b4a, 0x3a4b5c, 0x28323e], hash(seed, 9)), hash(seed, 11) < 0.82 ? 0xffd089 : 0x6d5230); f.slab(d, 0.3, 0.14, 0.14, 0, 3.5, 0xb9b0a0);
    for (const e of [-1.05, 1.05]) f.window(d + e, 1.15, 3.1, 5.3, { lit: 0.45, frame: 0.3 });
    f.slab(k * step + 0.3, 0.2, 0.45, 0.3, 0, 9.3, 0xf6e6c6, 0xc89a5c);
    if (awning(d)) f.slab(d, 0.95, 3.6, 1.7, 3.55, 3.9, RED);
  }
  for (const [d, text] of names) signboard(s, f.at(d, 0.55), f.u, 3.9, text, 0xf6f4ee);
}

/** A shop's name in white or red letters on a dark board `z0` above the ground, its middle at `q`. */
function signboard(s: Stage, q: P, u: P, z0: number, text: string, ink: number) {
  const cell = 1 / 6, inked = (text.length * 4 - 1) * cell, l = Math.max(3.4, inked + 0.7), g = s.heightAt(...q);
  s.box(...q, u, l, 0.2, g + z0, g + z0 + 1.15, plain(0x2a2c30, 0x2a2c30, { sign: { text, colours: [ink], cell, rise: 0.19, left: (l - inked) / 2, up: 0.1 }, bright: true }));
}
/** The tall white gate where a glass vault ends on the promenade: a great dark arch between two piers, half as high again as the house. */
function portal(s: Stage, a: P, b: P, d: number) {
  const f = front(s, a, b), x = d;
  f.slab(x, 0.2, 11, 1.4, 0, 15.6, 0xf2e2c2, 0x8a6a40); f.slab(x, 0.45, 12, 1.6, 15.6, 16.3, TRIM, 0xe8c48a); f.slab(x, 0.35, 11.4, 1.5, 16.3, 17, 0xf2e2c2, 0x8a6a40); f.slab(x, 0.45, 11.8, 1.7, 17, 17.5, TRIM, 0xc9a670);
  for (const e of [-4.7, 4.7]) f.slab(x + e, 1, 1.2, 0.4, 0, 15.6, TRIM, 0xffd99a);
  const w = front(s, f.at(x - 5, 0.95), f.at(x + 5, 0.95));
  w.window(5, 6.8, 13.6, 0, { lattice: true, frame: 0.7 });
  w.slab(5, 0.4, 7, 0.2, 8.4, 8.7, TRIM);
}

// ---- domes, vaults --------------------------------------------------------------------------------------------------------------------------
/** A round corner tower: tall arched windows, a heavy white cornice, a drum, the silver ribbed dome and its lantern. */
function rotunda(s: Stage, x: number, y: number, names?: string) {
  const g = s.heightAt(x, y), R = 6.1, { bar } = parkKit(s);
  const round = (prof: P[], c: number, neon: number, tex: number = Tex.PLAIN) => s.add({ k: "lathe", x, y, prof, tex, c, neon, seed: Math.round(x + y) });
  round([[g - 0.5, R], [g + 11.2, R]], CREAM, 0x7a5c38, Tex.STONE);
  round([[g + 11.2, R + 0.55], [g + 11.9, R + 0.55]], TRIM, 0xe8c48a);
  round([[g + 11.9, R - 0.35], [g + 13.3, R - 0.35]], 0xf1ece0, 0xa88a60);
  round([[g + 13.3, R + 0.05], [g + 14, R + 0.05]], TRIM, 0xf0cf96);
  const base = g + 14, r = 5.1, prof: P[] = [];
  for (let k = 0; k <= 10; k++) { const t = (k / 10) * 1.43; prof.push([base + Math.sin(t) * r * 1.06, Math.cos(t) * r]); }
  round(prof, SILVER, 0x323a4c, Tex.LEAD);
  for (let j = 0; j < 14; j++) { const a = (j / 14) * 6.2832, c = Math.cos(a), w = Math.sin(a); for (let k = 0; k < 8; k++) { const t = (k / 8) * 1.4, q = ((k + 1) / 8) * 1.4; bar([x + c * r * Math.cos(t), y + w * r * Math.cos(t), base + Math.sin(t) * r * 1.06 + 0.1], [x + c * r * Math.cos(q), y + w * r * Math.cos(q), base + Math.sin(q) * r * 1.06 + 0.1], 0.11, 0xe2e5e8, 0x76808f); } }
  const top = base + r * 1.04;
  s.turn(x, y, [[top, 1.15], [top + 0.4, 1.15], [top + 0.45, 0.8], [top + 1.7, 0.8]], TRIM);
  s.turn(x, y, [[top + 1.7, 1.05], [top + 2.1, 0.95], [top + 2.7, 0.15]], SILVER);
  bar([x, y, top + 2.6], [x, y, top + 4.6], 0.12, 0xe6e8ea);
  for (let j = 0; j < 10; j++) { const a = -3.05 + j * 0.33; s.box(x + Math.cos(a) * (R - 0.3), y + Math.sin(a) * (R - 0.3), [-Math.sin(a), Math.cos(a)], 0.75, 0.35, g + 12.2, g + 13, plain(0x6d7480, 0x6d7480, { neon: 0xffd089 })); }
  for (let j = -2; j <= 2; j++) {
    const a = -1.5708 + j * 0.62, c = Math.cos(a), w = Math.sin(a), f = front(s, [x + c * R + w * 1.6, y + w * R - c * 1.6], [x + c * R - w * 1.6, y + w * R + c * 1.6]);
    f.window(1.6, 2.1, 9.6, 0, { lattice: true, frame: 0.3 });
    if (names && Math.abs(j) === 1) signboard(s, f.at(1.6, 0.6), f.u, 4.4, names, 0xe5443a);
  }
}

/** A barrel vault from `a` to `b` (middles of its ends, on the ground plan), `w` wide: from `z0` glass sides slope up to the springing at `z1`. */
function barrel(s: Stage, a: P, b: P, w: number, z0: number, z1: number, rise: number, glass: (1 | -1)[]) {
  const u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = s.heightAt(...a), { sail } = parkKit(s);
  const at = (d: number, off: number): P => [a[0] + u[0] * d + n[0] * off, a[1] + u[1] * d + n[1] * off], h = w / 2;
  s.prism(ccw([at(0, -h), at(l, -h), at(l, h), at(0, h)]), g + z0, g + z1, { wall: Wall.PLAIN, wc: 0xc9c5bd, roof: Roof.VAULT, slope: rise / h, rc: 0xa9a8ac });
  for (const e of glass) {
    const q = (d: number, off: number, z: number): P3 => [...at(d, e * off), g + z];
    sail([q(0.6, h - 0.2, z1 + 0.35), q(l - 0.6, h - 0.2, z1 + 0.35), q(l - 0.6, h + 2.4, z0 + 0.35), q(0.6, h + 2.4, z0 + 0.35)], 0x33475f, { neon: 0x96794c });
    for (let d = 0.6; d < l; d += 3.2) { const p = q(d, h - 0.2, z1 + 0.45), o = q(d, h + 2.4, z0 + 0.45); parkKit(s).bar(p, o, 0.1, 0xb9c3cf); }
    s.box(...at(l / 2, e * (h + 2.5)), u, l - 0.6, 0.35, g + z0, g + z0 + 0.55, plain(TRIM));
  }
  // the white rim of each end, along the arch
  for (const d of [0, l]) { const { bar } = parkKit(s); for (let k = 0; k < 14; k++) { const p = (i: number): P3 => { const t = -1 + i / 7; return [...at(d, t * h), g + z1 + rise * Math.sqrt(Math.max(0, 1 - t * t))]; }; bar(p(k), p(k + 1), 0.38, TRIM); } }
}

/** The north-east entrance: a dark glass vault on white ribs from the lane to the drive, its hood flaring at the mouth, between two dark red pavilions. */
function entrance(s: Stage) {
  const a = foot(10)([23477.5, 12798]), b = foot(12)([23500, 12827.5]), u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = s.heightAt(...a), { bar } = parkKit(s);
  const at = (d: number, off: number): P => [a[0] + u[0] * d + n[0] * off, a[1] + u[1] * d + n[1] * off];
  const vault = (d0: number, d1: number, h: number, spring: number, rise: number) => {
    const side: P[] = []; for (let d = d0; d < d1 - 0.1; d += 4) side.push(at(d, -h)); side.push(at(d1, -h));
    const cross = (d: number, from: number, to: number) => Array.from({ length: 6 }, (_, i) => at(d, from + ((to - from) * i) / 6));
    const back: P[] = []; for (let d = d1; d > d0 + 0.1; d -= 4) back.push(at(d, h)); back.push(at(d0, h));
    s.prism(ccw([...side, ...cross(d1, -h, h).slice(1), ...back, ...cross(d0, h, -h).slice(1)]), g - 0.3, g + spring, { wall: Wall.PLAIN, wc: 0x2b3c54, roof: Roof.VAULT, slope: rise / h, rc: 0x34496a });
    const arch = (d: number, r: number, c: number, neon?: number) => { for (let k = 0; k < 16; k++) { const p = (i: number): P3 => { const t = -1 + i / 8; return [...at(d, t * h), g + spring + rise * Math.sqrt(Math.max(0, 1 - t * t)) + 0.15]; }; bar(p(k), p(k + 1), r, c, neon); } };
    for (let d = d0; d <= d1; d += 5.6) arch(d, 0.28, 0xaebac8, 0x8ea8ee);
    for (const t of [-0.6, 0, 0.6]) bar([...at(d0, t * h), g + spring + rise * Math.sqrt(1 - t * t) + 0.12], [...at(d1, t * h), g + spring + rise * Math.sqrt(1 - t * t) + 0.12], 0.14, 0x8191a6);
    return arch;
  };
  vault(0, l - 6, 6.6, 8, 5.4);
  const hood = vault(l - 6.5, l, 8.4, 8, 6.8);
  hood(l, 0.55, TRIM, 0xdfe6ff);
  for (const e of [-8.4, 8.4]) bar([...at(l, e), g], [...at(l, e), g + 8], 0.55, TRIM, 0xdfe6ff);
  // the glass canopy before the doors, lit from under at night
  for (const e of [-3.4, 0, 3.4]) s.box(...at(l + 2.2, e), u, 3.6, 0.5, g + 4.31, g + 4.4, plain(0xaac4da, 0xaac4da, { neon: 0xcfe0ff }));
  s.prism(ccw([at(l, -5), at(l + 4.5, -5), at(l + 4.5, 5), at(l, 5)]), g + 4, g + 4.3, { roof: Roof.PLAIN, wc: 0xd9dee4, rc: 0x7f97ad, airy: true });
  for (const e of [-4.6, 4.6]) bar([...at(l + 4.2, e), g], [...at(l + 4.2, e), g + 4], 0.14, 0xd9dee4);
}
/** A dark red box beside the entrance vault, its cladding in upright slats, white lettering on the side that shows. */
function pavilion(s: Stage, roof: P[]) {
  const p = ccw(stands(12, roof)), g = s.heightAt(...p[0]);
  s.prism(p, g - 0.4, g + 12, { wall: Wall.PLAIN, wc: 0x75402f, rc: 0x7d4f4c, roof: Roof.FLAT });
  for (let i = 0; i < 4; i++) {
    const a = p[i], b = p[(i + 1) % 4]; if (b[0] - a[0] < 0.5) continue; const f = front(s, a, b);
    for (let d = 0.6; d < f.l; d += 1.3) f.slab(d, 0.06, 0.55, 0.14, 0.4, 11.6, 0x8d5440);
    f.slab(f.l / 2, 0.14, f.l, 0.2, 0, 3.6, DARK, 0xffd089);
    for (let row = 0; row < 4; row++) for (let d = 1.4, k = 0; d < f.l - 1.4; k++) { const w = 0.5 + hash(row, k, Math.round(a[0])) * 1.1; f.slab(d + w / 2, 0.2, w, 0.12, 9.6 - row * 1.15, 10.2 - row * 1.15, 0xf1ece2, 0xbfb8aa); d += w + 0.35; }
  }
}

// ---- the roofs ------------------------------------------------------------------------------------------------------------------------------
/** White boxes of plant on a roof, given by where they are seen: x, y, long, wide, high. */
function units(s: Stage, h: number, list: [number, number, number, number, number?][]) {
  for (const [x, y, l, w, t = 1] of list) { const q = foot(h)([x, y]), g = s.heightAt(...q) + h; s.box(...q, U, l, w, g, g + t, plain(0xc9cccd, pick([0xf1f1ee, 0xe4e5e2, 0xd3d6d6], hash(Math.round(x * 3), Math.round(y), 3)))); }
}
/** Ducts over a roof, along points as seen. */
function ducts(s: Stage, h: number, lines: P[][]) {
  const { bar } = parkKit(s);
  for (const l of lines) { const p = stands(h, l); for (let i = 0; i + 1 < p.length; i++) bar([...p[i], s.heightAt(...p[i]) + h + 0.5], [...p[i + 1], s.heightAt(...p[i]) + h + 0.5], 0.45, 0x8d9396); }
}
/** A raised bay on the edge of a roof: the same stone higher, its own coping. */
function bay(s: Stage, h: number, [x, y]: P, l = 6, w = 4.2, up = 2) {
  const q = foot(h)([x, y]), g = s.heightAt(...q), p = ccw(rect(q, U, l, w));
  s.prism(p, g + h, g + h + up, { wall: Wall.STONE, wc: CREAM, rc: ROOF, roof: Roof.FLAT });
  for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 0.5, g + h + up + 0.75, g + h + up + 1.05, plain(TRIM)); }
}
/** The loggias seen from above: a white frame round a dark wooden roof. */
function frame(s: Stage, h: number, at: P) {
  const q = foot(h)(at), g = s.heightAt(...q) + h;
  s.box(...q, U, 6.4, 5.4, g, g + 1.7, plain(TRIM));
  s.box(...q, U, 4.8, 3.8, g + 1.7, g + 1.8, plain(0x574542));
}

function roofs(s: Stage) {
  // a white lattice frame on the dome block's roof, above the promenade
  { const g = s.heightAt(23375, 12806) + MIDH; for (let k = 0; k < 6; k++) { const q = foot(MIDH)([23370.5 + k * 2.1, 12813 - k * 1.76]); s.box(...q, V, 6, 0.3, g + 0.5, g + 0.75, plain(0xf2f0ea)); } for (const e of [-2.8, 2.8]) { const q = foot(MIDH)([23375.7 + V[0] * e, 12808.6 + V[1] * e]); s.box(...q, U, 14, 0.3, g + 0.35, g + 0.55, plain(0xdedbd3)); } }
  // the north-west block: hatches, air handlers, a sunk well of plant by the curved wing
  units(s, NWH, [[23350.8, 12914, 4, 2.6], [23357.2, 12915.2, 3.4, 3, 1.3], [23372.4, 12914.6, 3.6, 3, 1.2], [23377.3, 12910.3, 3.4, 3], [23388.9, 12898.5, 3, 2.2], [23392.9, 12895.3, 3, 2.2], [23326.9, 12879.4, 2, 1.8], [23330.7, 12877.9, 2, 1.8], [23344, 12915.5, 2.4, 4]]);
  units(s, NWH, [[23370.1, 12904.8, 2.6, 1.6, 1.4], [23373.5, 12907.5, 2.4, 1.8, 1.8], [23375.4, 12905.2, 1.4, 1.4, 1], [23371.2, 12903, 3, 1, 0.8]]);
  { const q = foot(NWH)([23340.4, 12890.4]), g = s.heightAt(...q) + NWH; s.box(...q, U, 11, 7, g, g + 0.15, plain(0x494f57)); for (const [a, b] of [[-5.7, 0], [5.7, 0]]) s.box(q[0] + U[0] * a + V[0] * b, q[1] + U[1] * a + V[1] * b, V, 7.6, 0.4, g, g + 1.3, plain(TRIM)); units(s, NWH, [[23340.7, 12892.3, 3, 3, 1.2], [23342, 12888.6, 2.6, 2.4, 1.6]]); }
  { const q = foot(NWH)([23357.6, 12884.4]), g = s.heightAt(...q) + NWH; s.turn(...q, [[g, 1.7], [g + 0.8, 1.6], [g + 1.2, 0.3]], 0xd9d8d2); }
  for (const q of [[23385.75, 12905.3], [23408, 12886.7], [23435.4, 12863], [23452.3, 12848]] as P[]) bay(s, WINGH, q);
  for (const q of [[23403.7, 12868.4], [23435.2, 12844.6], [23453.3, 12829.4]] as P[]) frame(s, WINGH, q);
  // the dome block: the pale hatch and the scatter of small vents
  { const q = foot(MIDH)([23383, 12838]), g = s.heightAt(...q) + MIDH; s.box(...q, U, 10, 7.5, g, g + 0.35, plain(0xd9cfc4)); }
  units(s, MIDH, [[23392, 12839, 3, 2.4], [23393.6, 12836, 2, 1.6], [23384.8, 12830.3, 4, 3], [23381.4, 12827, 2.4, 2], [23382.5, 12823, 2.4, 2], [23384.8, 12820, 2.4, 2], [23387.8, 12824.5, 3, 2], [23390.1, 12822, 1.6, 1.6], [23391.6, 12824, 1.6, 1.6], [23386.3, 12826, 1.6, 1.4], [23396, 12828.5, 1.6, 1.6], [23399.8, 12832.5, 1.6, 1.6], [23406.1, 12839, 1.6, 1.6], [23368.6, 12812, 2.6, 2.6, 0.8], [23391.5, 12808.6, 1.4, 4, 0.7], [23393, 12807.6, 1.4, 4, 0.7], [23396, 12809.3, 3.6, 2]]);
  // the roofs between the vaults
  units(s, MIDH, [[23449.3, 12796.4, 3, 2.4], [23450.3, 12789.5, 3, 2.4], [23425, 12818, 1.4, 1.4]]);
  // the plant yard of the middle block's eastern roof
  units(s, MIDH, [[23470.5, 12771, 4.6, 3.6, 2], [23477.5, 12764.5, 4.8, 4, 2.2], [23461.5, 12758.3, 7, 4.2, 2], [23454.5, 12754.3, 3.6, 3.2, 1.6], [23458.3, 12749, 4, 3, 1.4], [23467, 12753, 5.4, 4, 2.2], [23472, 12762.3, 3.4, 2.6, 1.2], [23469.3, 12759.6, 3, 2.4, 1.5], [23457.5, 12763.2, 5, 1.8, 0.9], [23476.5, 12738.6, 3, 4.6, 0.6], [23472, 12746.5, 1.4, 1.4]]);
  units(s, MIDH, [[23474, 12768, 2.4, 2, 1.2]]);
  { const q = foot(MIDH)([23474.6, 12767]), g = s.heightAt(...q) + MIDH; s.box(...q, U, 2.6, 2.4, g + 1.2, g + 2, plain(0x6c3f5e)); }
  ducts(s, MIDH, [[[23455.5, 12757], [23458.5, 12761], [23464, 12765.5]], [[23466, 12772], [23463, 12767], [23466.5, 12763.5], [23472.5, 12768.5]], [[23460, 12746], [23465, 12750], [23472, 12756]]]);
  { const a = foot(MIDH)([23470.5, 12749]), b = foot(MIDH)([23483, 12750.5]); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), 12.6, 2.6, s.heightAt(...a) + MIDH, s.heightAt(...a) + MIDH + 0.25, plain(0xd8cdbd)); }
  // the joints between one roof and the next
  for (const [h, x0, y0, x1, y1] of [[WINGH, 23439.75, 12844.75, 23450.25, 12854.9], [SEH, 23500.5, 12741, 23518, 12741.4]]) { const a = foot(h)([x0, y0]), b = foot(h)([x1, y1]), g = s.heightAt(...a) + h; s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.45, g, g + 0.25, plain(TRIM)); }
  // the south-east block: the duct loop, a teal skylight, hatches, raised bays by the road
  ducts(s, SEH, [[[23517.5, 12792.5], [23515, 12788], [23515.5, 12784], [23520.5, 12779.5], [23523.5, 12777], [23527.5, 12781]], [[23516, 12791], [23519.5, 12793]]]);
  units(s, SEH, [[23517.2, 12792.6, 3, 2.4, 1.6], [23518.2, 12783, 4, 3, 1.8], [23526.5, 12781.5, 3, 2.4, 1.4], [23534.6, 12775.6, 3, 2.2], [23506.3, 12723.6, 3.4, 2.4], [23517.4, 12724.8, 2.6, 3], [23527.6, 12720.6, 2.4, 2], [23502.5, 12737, 1.8, 3], [23512.5, 12737.6, 1.8, 3.2], [23515, 12736.4, 1.4, 1.4]]);
  { const q = foot(SEH)([23529.5, 12762]), g = s.heightAt(...q) + SEH; s.box(...q, [0.64, 0.77], 7, 4.4, g, g + 1, plain(TRIM, 0x2f6f70)); }
  bay(s, SEH, [23539.5, 12771], 7, 3.4, 1.6); bay(s, SEH, [23561.5, 12755], 7, 3.4, 1.6); bay(s, SEH, [23523.5, 12715], 6, 3, 1.4);
}

// ---- the courts and fronts out of doors ----------------------------------------------------------------------------------------------------
/** A lamp of the avenue: a black post with two lanterns. */
function lantern(s: Stage, q: P, u: P = U) {
  if (!inside(ZONES.northmall, ...q)) return;
  const g = s.heightAt(...q);
  s.rod(q, g, q, g + 4.4, 0.12, 0x23262b);
  for (const e of [-0.6, 0.6]) { const w: P = [q[0] + u[0] * e, q[1] + u[1] * e]; s.rod(q, g + 3.9, w, g + 4.1, 0.07, 0x23262b); s.box(...w, u, 0.42, 0.42, g + 3.5, g + 4.1, plain(0xf6e7c4, 0x23262b, { neon: 0xffe0a0 })); }
}

/** The fountain court west of the dome block: white basins stepping down, a brown-roofed kiosk at their head, café tables and trees. */
function court(s: Stage) {
  const g = s.heightAt(23352, 12847), water = 0xaadbe0;
  const outline: P[] = [[23340, 12842.5], [23343.5, 12852], [23346.5, 12852.8], [23349, 12851.2], [23355, 12851.6], [23361, 12853.6], [23367.5, 12850.2], [23362, 12845], [23356, 12842], [23349, 12841]];
  s.prism(ccw(outline), g - 0.3, g + 0.55, plain(0xe9e5da, 0xf3f0e8));
  // the two long basins and the curved one before them
  for (const [x, y, l, w, z] of [[23356, 12848.6, 15, 1.5, 1.1], [23354.5, 12845.2, 13, 1.7, 0.8], [23357.5, 12851.8, 7, 1.1, 1]]) { s.box(x, y, [1, 0.04], l + 0.8, w + 0.8, g + 0.5, g + z, plain(0xf6f4ee)); s.box(x, y, [1, 0.04], l, w, g + z, g + z + 0.06, plain(water)); }
  for (let k = 0; k < 11; k++) { const x = 23348.5 + k * 1.5, y = 12848.3 + k * 0.05; s.turn(x, y, [[g + 1.1, 0.12], [g + 2.2, 0.16], [g + 2.4, 0.08]], 0xe6f8fb); }
  // the kiosk
  s.box(23342.2, 12846.8, [1, 0.04], 4.2, 3.8, g, g + 3, plain(0xefe6d3)); s.box(23342.2, 12846.8, [1, 0.04], 5, 4.6, g + 3, g + 3.3, { roof: Roof.HIP, slope: 0.4, wc: 0x8a4f3e, rc: 0x8f5443 });
  // café terrace with dark chairs under the north-west block's arches, tables along it
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [23350.2 + i * 3.1 + j * 0.8, 12862.5 - j * 3.1 - i * 0.2]; s.table(q, 0x6f6a68, i + j * 2, 0x3a3436); if (hash(i, j, 41) < 0.4) s.person(q[0] + 1.2, q[1] - 0.4, i * 7 + j); }
  for (let k = 0; k < 9; k++) s.table([23354 + k * 2.4, 12868.6 + (k % 2) * 0.3], 0x7b4a44, k, 0x3a3436);
  // the trees either side of the basins
  // two broad trees against the south end of the south-east block
  for (const [x, y] of [[23509, 12690], [23516.5, 12691.5]]) s.tree([x, y], 3.6, "leaf", Math.round(x));
  for (const [x, y, r] of [[23342.6, 12837.6, 2.6], [23347, 12836.2, 2.9], [23351.2, 12835.2, 2.4], [23355.6, 12836.8, 3], [23358.6, 12834.6, 2.2], [23367.2, 12857.4, 2.6], [23370.4, 12860.4, 2.8], [23371, 12854.6, 2.2]]) s.tree([x, y], r, "leaf", Math.round(x * 7 + y));
}

/** A tall palm in a lawn or the paving, given where its crown is seen. */
const palms = (s: Stage, h: number, list: P[]) => list.forEach((q, i) => { const p = foot(h)(q); if (inside(ZONES.northmall, ...p)) s.palm(p, h + hash(Math.round(q[0] * 3), i, 8) * 1.4 - 0.7, Math.round(q[0] * 7 + q[1]), 2.6); });

function outside(s: Stage) {
  court(s);
  // palms of the lawn between the long wing and the road, in their rows
  palms(s, 7, [[23441.4, 12866.4], [23452, 12869], [23441, 12888.6], [23447, 12884], [23454, 12879], [23462, 12871], [23470, 12864.6], [23450.7, 12859], [23460.7, 12861], [23468.6, 12855], [23459, 12852.5], [23469, 12844.6]]);
  // the lawn further up the wing, and before the north-west block
  palms(s, 6.5, [[23395.5, 12928], [23402.5, 12922.5], [23408, 12918], [23413.5, 12914], [23418, 12909], [23423, 12905], [23428, 12900], [23433, 12896], [23437.5, 12891.5]]);
  // before the south-east block
  palms(s, 7, [[23532, 12800], [23533.6, 12789], [23543, 12800], [23543, 12792], [23551.6, 12794], [23551.6, 12783], [23542, 12782], [23566, 12771], [23577.5, 12770.5], [23568.5, 12760], [23579, 12760]]);
  // round the drive of the entrance
  palms(s, 6.5, [[23495.6, 12847], [23497.5, 12840], [23503, 12840], [23507, 12836], [23512.5, 12831], [23515.5, 12825], [23520.5, 12824], [23519, 12800.5]]);
  // the palm grove east of the eastern dome, and the line of palms up the passage
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q: P = [23471 + i * 3.6 + j * 2.6, 12716.5 - i * 3.9 + j * 3.2]; if (inside(ZONES.northmall, ...q) && Math.hypot(q[0] - 23476, q[1] - 12721) > 8 && q[0] < 23495 - Math.max(0, q[1] - 12710) * 0.2) s.palm(q, 5.6 + hash(i, j, 77) * 1.2, i * 9 + j, 1.9); }
  for (const y of [12719, 12724.5, 12730]) s.palm([23490.5, y], 6.5, Math.round(y), 2);
  // the low garden lights that edge the lawns
  for (const p of LAWNS) walk([...p, p[0]], 7, 1, (x, y) => { if (inside(ZONES.northmall, x, y)) { const g = s.heightAt(x, y); s.box(x, y, U, 0.35, 0.35, g, g + 0.5, plain(0x4a4c50, 0x4a4c50, { neon: 0xffd594 })); } });
  // lamps: before the promenade front and along the basin's side, up the inner lane, along the road
  walk([[23362.5, 12791], [23396, 12763], [23430, 12735], [23466, 12705]], 13, 2, (x, y) => lantern(s, [x, y]));
  walk([[23352, 12797.5], [23373, 12771], [23398, 12751], [23432, 12745], [23466, 12713]], 15, 8, (x, y) => lantern(s, [x, y]));
  walk([[23390, 12867], [23462, 12807]], 14, 6, (x, y) => lantern(s, [x, y]));
  walk([[23403, 12925], [23450, 12888.5], [23480, 12862], [23505, 12841]], 17, 4, (x, y) => s.lamp([x, y], 6.5));
  walk([[23527, 12823.5], [23550, 12805], [23570, 12785.5], [23592, 12760], [23606, 12744]], 17, 6, (x, y) => s.lamp([x, y], 6.5));
  // planters and clipped shrubs: along the promenade front, round the drive's island
  for (let d = 6; d < 112; d += 8.6) { const q: P = [23368.25 + U[0] * d - V[0] * 3.2, 12798.5 - U[1] * -d - V[1] * 3.2]; if (inside(ZONES.northmall, ...q)) { s.box(...q, U, 1.3, 1.3, s.heightAt(...q), s.heightAt(...q) + 0.8, plain(0x6d5446, 0x4f7d3a)); s.bush(...q, 0.8, Math.round(d), s.heightAt(...q) + 0.7); } }
  s.hedge([[23511.5, 12822], [23518, 12816.5], [23524.5, 12813], [23529, 12813.5]], 0.8, 1, 31);
  s.hedge([[23478.5, 12853], [23479.5, 12842], [23479.5, 12836]], 0.6, 0.9, 47);
  // a red awning stall and a blue kiosk in the lane by the north-west block
  { const g = s.heightAt(23391, 12865); s.box(23391, 12865, U, 6, 3, g + 2.4, g + 2.8, { roof: Roof.HIP, slope: 0.35, wc: 0xa8322f, rc: 0xb23a36 }); for (const e of [-2.7, 2.7]) s.rod([23391 + U[0] * e, 12865 + U[1] * e], g, [23391 + U[0] * e, 12865 + U[1] * e], g + 2.5, 0.1, 0x3a3436); s.box(23396, 12861.5, U, 3.2, 2.2, g, g + 2.6, plain(0x2f5f8f, 0x3a6f9f)); }
  // the ramp down behind the lawn, between white walls
  for (const l of [[[23406, 12902], [23419, 12890], [23438.5, 12874.5]], [[23410.5, 12906.5], [23424, 12894.5], [23443, 12878.5]], [[23438.5, 12874.5], [23443, 12878.5]]] as P[][]) walk(l, 2, 1, (x, y, dx, dy) => { const g = s.heightAt(x, y); s.box(x, y, [dx, dy], 2.05, 0.45, g - 0.3, g + 0.9, plain(TRIM)); });
  // the fence between the road's verge and the highway
  { const l: P[] = [[23401, 12950], [23440, 12915.7], [23520, 12843], [23560, 12807], [23600, 12771], [23620, 12749]]; walk(l, 3, 0, (x, y, dx, dy, at) => { const g = s.heightAt(x, y); s.rod([x, y], g, [x, y], g + 1.6, 0.08, 0x3a4046); if (at + 3 < lengthOf(l)) for (const f of [0.8, 1.45]) s.rod([x, y], g + f, [x + dx * 3, y + dy * 3], g + f, 0.05, 0x3a4046); }); }
  // cars setting down at the kerb, and on their way
  const road: P = [0.766, -0.643];
  for (const [i, [x, y]] of ([[23553.5, 12797.5], [23560.6, 12790.7], [23572, 12779.5], [23437, 12905]] as P[]).entries()) s.car(x, y, road, 510 + i * 7);
  // shoppers
  for (const [p, n, seed] of [
    [[[23358, 12797], [23366, 12803], [23462, 12724], [23455, 12716]], 46, 1], [[[23386, 12868], [23392, 12873], [23466, 12810], [23461, 12804]], 24, 2], [[[23489, 12772], [23497, 12773], [23503, 12728], [23495, 12727]], 8, 3],
    [[[23470, 12708], [23481, 12716], [23500, 12694], [23492, 12688]], 9, 4], [[[23334, 12856], [23344, 12862], [23352, 12848], [23338, 12838]], 7, 5], [[[23498, 12822], [23515, 12840], [23522, 12832], [23510, 12820]], 8, 6],
  ] as [P[], number, number][]) s.crowd(p, n, seed * 37);
}

function shapes(s: Stage) {
  block(s, NW, NWH); block(s, WING, WINGH); block(s, MID, MIDH); block(s, SE, SEH);
  // the north-west block to the fountain court: three great arches, one on the cut corner, shop doors towards the gate
  const [p0, p1] = stands(NWH, A.line(475, 920, 945, 885));
  arcade(s, p0, p1, 11, 8.4, 4.6);
  { const [a, b] = stands(NWH, A.line(300, 1048, 470, 960)); arcade(s, a, b, 9, 8, 3.8); const [c, d] = stands(NWH, A.line(215, 1030, 300, 1048)); arcade(s, c, d, 5, 7, 3); const [e, f] = stands(NWH, A.line(90, 825, 215, 1030)); arcade(s, e, f, 8, 7.4, 3.4); }
  // the long wing's arcade along the inner lane, three loggias among the arches
  const [w0, w1] = stands(WINGH, [[23386, 12878.6], [23468, 12804.5]]), wl = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]), wn = Math.floor((wl - 1) / 7.3), loggias = [3, 8, 11];
  arcade(s, w0, w1, 7.3, 8.1, 3.9, k => loggias.includes(k));
  for (const k of loggias) loggia(s, w0, w1, ((k + 0.5) * wl) / wn);
  arcade(s, ...(stands(WINGH, [[23468, 12811], [23475, 12820.5]]) as [P, P]), 6, 7.6, 3.4);
  // the promenade front of the middle block, its two gates, the shops' names
  const [m0, m1] = stands(MIDH, [[23365.5, 12806], [23457.5, 12729]]), ml = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]), um = unit(m0, m1), along = (x: number) => (x - m0[0]) / um[0], PB = along(23391.3), PC = along(23436.8);
  street(s, m0, m1, d => (d < PB - 6 && d > 8) || (d > PC - 12 && d < PC - 5), [[PB + 11, "ADL"], [PB + 26, "MAVI"], [PC + 14, "VAKKO"]]);
  portal(s, m0, m1, PB); portal(s, m0, [m0[0] + um[0] * ml, m0[1] + um[1] * ml], PC);
  arcade(s, ...(stands(MIDH, [[23457.5, 12729], [23468, 12730]]) as [P, P]), 9, 8.6, 4.4);
  arcade(s, ...(stands(MIDH, [[23478, 12730.5], [23488.6, 12740]]) as [P, P]), 7, 8.6, 4.4);
  // the south-east block: arches on the south and south-east, the white yard wall with its green doors, the annex to the road
  arcade(s, ...(stands(SEH, [[23502, 12701], [23523, 12702]]) as [P, P]), 7, 7.6, 3.6);
  arcade(s, ...(stands(SEH, [[23523, 12702], [23536.8, 12709.9]]) as [P, P]), 7.5, 7.6, 3.6);
  for (const [a, b] of [[[23518.4, 12741.4], [23535, 12760.9]], [[23535, 12760.9], [23556, 12743]]] as P[][]) { const [c, d] = stands(SEH, [a, b]), f = front(s, c, d); f.slab(f.l / 2, 0.1, f.l - 0.4, 0.2, 0, 9.6, 0xf4f2ec); for (let x = 3; x < f.l - 2; x += 6) { f.slab(x, 0.22, 2.6, 0.2, 0, 2.6, 0x3f6f60); f.slab(x + 2.6, 0.22, 1.4, 0.2, 5.4, 6.8, 0x46586a, 0xc99a55); } }
  arcade(s, ...(stands(SEH, [[23556, 12743], [23572.4, 12751]]) as [P, P]), 7.6, 7.8, 3.6);
  // the yard behind: a white tent, a blue-grey container, a green shed, chairs and crates
  { const g = s.heightAt(23543, 12738); s.box(23544.6, 12737.5, U, 11, 5.4, g + 2.6, g + 3.1, { roof: Roof.HIP, slope: 0.25, wc: 0xf6f3ea, rc: 0xf6f3ea }); for (const e of [-5, 5]) s.rod([23544.6 + U[0] * e, 12737.5 + U[1] * e], g, [23544.6 + U[0] * e, 12737.5 + U[1] * e], g + 2.7, 0.14, 0xd9d6ce);
    s.box(23541, 12736.5, U, 5.4, 2.4, g, g + 2.4, plain(0x7f93a8, 0x9fb0c2)); s.box(23547.5, 12731.5, U, 4, 2.6, g, g + 2.5, plain(0x3f6f62, 0x4f7f70)); s.box(23536.5, 12744.5, U, 3.4, 2.4, g, g + 2.3, plain(0x56635c, 0x66756c));
    for (let k = 0; k < 16; k++) { const q: P = [23527 + hash(k, 1, 91) * 17, 12722 + hash(k, 2, 91) * 17]; s.box(...q, U, 0.7, 0.7, g, g + 0.6 + hash(k, 3, 91) * 0.5, plain(pick([0x3a3436, 0x6d5a48, 0xd9d6ce, 0x2f5f9e], hash(k, 4, 91)))); }
    for (let k = 0; k < 5; k++) s.person(23529 + hash(k, 1, 92) * 13, 12724 + hash(k, 2, 92) * 13, 900 + k); }
  // the three domes
  const d1 = foot(13.5)([23389, 12851.3]), d2 = foot(13.5)([23363.5, 12820.8]), d3: P = [23476, 12721.5];
  rotunda(s, ...d1); rotunda(s, ...d2); rotunda(s, ...d3, "FLO");
  s.board(d3[0], d3[1] - 6.6, s.heightAt(...d3) + 11.7, "LCW", 2, 0x23262b, 0xf6f1e4, true);
  // the grey barrel vaults over the middle block: the long one, the two across its ends, their glass sides
  const z = MIDH + 0.6;
  barrel(s, foot(13)([23404.3, 12813.6]), foot(13)([23448.5, 12774.5]), 12.6, z, z + 2, 3.6, [-1, 1]);
  barrel(s, foot(13)([23389.5, 12791]), foot(13)([23426, 12831]), 7.6, z, z + 1.9, 2.6, [1]);
  barrel(s, foot(13)([23434.8, 12752.6]), foot(13)([23473.6, 12790.4]), 11.4, z, z + 2, 3.4, [1]);
  // the dark glass pane over the lane's end by the entrance, and the little roof over the lane
  { const { sail } = parkKit(s), q = (x: number, y: number, h: number): P3 => { const p = foot(h)([x, y]); return [...p, s.heightAt(...p) + h]; }; sail([q(23427.5, 12831, 8), q(23432, 12835.5, 8), q(23438.5, 12829.5, 9.4), q(23434, 12825, 9.4)], 0x364a63, { airy: true }); }
  entrance(s);
  pavilion(s, E.line(565, 495, 655, 400, 755, 490, 665, 585));
  pavilion(s, E.line(870, 765, 965, 665, 1060, 745, 975, 850));
  roofs(s);
  outside(s);
}

// ---- the ground -------------------------------------------------------------------------------------------------------------------------------
const Z = ZONES.northmall;
/** The front road: its edge to the verge and its edge to the mall, from the gate's zone to the kingdom's. */
const ROAD_NE: P[] = [[23400, 12937.5], [23420, 12925.5], [23450, 12902], [23480, 12877], [23505, 12858], [23535, 12835], [23575, 12798], [23600, 12773], [23618, 12748]];
const ROAD_SW: P[] = [[23400, 12927], [23420, 12915], [23450, 12890], [23480, 12864], [23505, 12843], [23525, 12828], [23550, 12806.5], [23570, 12787], [23592.5, 12761.5], [23606, 12745]];
const LAWNS: P[][] = [
  [[23396, 12926], [23421, 12910.5], [23444, 12891], [23437, 12884], [23425, 12887], [23406, 12905], [23398, 12914]],
  [[23424, 12875.5], [23434, 12885], [23444, 12887.5], [23479, 12857.5], [23478.5, 12838], [23473.5, 12832.5]],
  [[23529, 12800], [23546, 12801.5], [23561, 12786], [23552, 12773], [23535, 12784]],
  [[23554, 12770.5], [23564, 12779.5], [23571, 12771.5], [23563, 12762.5]],
  [[23565, 12760], [23574, 12768.5], [23589, 12753.5], [23588, 12749], [23581, 12742], [23572, 12749]],
  [[23509.5, 12823], [23520, 12815.5], [23525, 12811.5], [23530, 12812.5], [23529.5, 12817], [23524, 12820.5], [23518, 12823.5], [23514, 12825.5]],
  [[23557, 12729], [23558, 12734.5], [23575, 12742], [23578, 12737], [23567, 12729.5]],
];
/** Where the paving is striped: the promenade up to the gate plaza, the inner lane, the passage with the palm grove. */
const PROMENADE: P[] = [[23334, 12837], [23343, 12812], [23350, 12796], [23372, 12768], [23396, 12752], [23430, 12748], [23436, 12740], [23500, 12684], [23506, 12694], [23482, 12716], [23461, 12724], [23369, 12801], [23362, 12813], [23348, 12832], [23340, 12842]];
const LANE: P[] = [[23372, 12856], [23383, 12871], [23468, 12801], [23477, 12789], [23468, 12784], [23420, 12824], [23396, 12843], [23380, 12852]];
const PASSAGE: P[] = [[23487, 12793], [23500, 12781], [23506, 12694], [23482, 12716], [23489, 12730], [23486, 12775]];

/** Dark stripes `gap` apart along `u` across a piece of paving, waving by `wave` metres. */
function stripes(paint: (a: P, b: P, w: number, c: number) => void, p: P[], u: P, gap: number, w: number, wave: number, c: number) {
  const n: P = [-u[1], u[0]], t = p.map(q => q[0] * u[0] + q[1] * u[1]), v = p.map(q => q[0] * n[0] + q[1] * n[1]);
  for (let off = Math.min(...v) + gap / 2; off < Math.max(...v); off += gap) for (let d = Math.min(...t); d < Math.max(...t); d += 1) {
    const at = (e: number): P => { const o = off + wave * Math.sin(e / 1.7); return [u[0] * e + n[0] * o, u[1] * e + n[1] * o]; }, a = at(d), b = at(d + 1);
    if (inside(p, ...a) && inside(p, ...b)) paint(a, b, w, c);
  }
}

const resortGround: Resort["ground"] = g => {
  g.paint(Z, C.PAVERS);
  const over = (only: number) => (a: P, b: P, w: number, c: number) => { const u = unit(a, b), n: P = [(-u[1] * w) / 2, (u[0] * w) / 2]; if (inside(Z, ...a) && inside(Z, ...b)) g.paint([[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], c, o => o === only); }, on = over(C.PAVERS);
  const trace = (l: P[], w: number, c: number, only: number = C.PAVERS) => { walk(l, 1, 0, (x, y, dx, dy) => over(only)([x, y], [x + dx * 1.05, y + dy * 1.05], w, c)); };
  // the verge beyond the road (the highway itself is the map's), the pavement and the road
  g.paint(ccw([...ROAD_NE, [23627, 12744], [23590, 12800], [23495, 12900], [23400, 12958]]), C.LAWN);
  g.paint(ccw([...ROAD_NE, ...[...ROAD_SW].reverse()]), C.ASPHALT);
  for (const l of [ROAD_NE, ROAD_SW]) g.way(l, 0.5, C.PLAZA);
  g.paint(ccw([...ROAD_SW, ...[...ROAD_SW].reverse().map(([x, y]): P => [x - 2.3, y - 2.6])]), C.PLAZA, o => o === C.PAVERS);
  // the zebra by the gate end
  for (let k = 0; k < 5; k++) { const x = 23402 + k * 1.5 * 0.766, y = 12933 - k * 1.5 * 0.643; g.way([[x - 3.5, y - 4.2], [x + 2, y + 2.4]], 0.6, C.LINE); }
  for (const p of LAWNS) { g.paint(p, C.MOWN); g.ring(p, 0.45, C.PLAZA); }
  // paths between the lawns before the south-east block
  for (const l of [[[23550, 12771], [23566, 12786]], [[23562, 12760], [23574, 12772]]] as P[][]) g.way(l, 2, C.PLAZA);
  // the loop of the drive before the entrance, and the ramp
  g.way([[23478, 12865], [23479, 12850], [23484, 12838], [23494, 12826], [23503, 12818], [23514, 12809], [23527, 12806]], 0.7, C.PLAZA);
  g.paint([[23406, 12902], [23438.5, 12874.5], [23443, 12878.5], [23410.5, 12906.5]], C.TARTAN);
  // stripes: waving along the walk by the house, rungs across along the outer edge
  stripes(on, PROMENADE, U, 2.3, 0.85, 0.55, C.SETTS);
  trace([[23350.5, 12800], [23374, 12772], [23397, 12755.5], [23431, 12751.5], [23497, 12694]], 0.5, C.TARTAN, C.PAVERS);
  trace([[23350.5, 12800], [23374, 12772], [23397, 12755.5], [23431, 12751.5], [23497, 12694]], 0.5, C.TARTAN, C.SETTS);
  stripes(on, LANE, U, 2.2, 0.8, 0.6, C.SETTS);
  stripes(on, PASSAGE, [0.09, -0.996], 2.2, 0.8, 0.6, C.SETTS);
  walk([[23352, 12796], [23374, 12769], [23397, 12753], [23431, 12749], [23490, 12697]], 1.7, 0.5, (x, y, dx, dy) => over(C.PAVERS)([x - dy * 0.6, y + dx * 0.6], [x - dy * 4.2, y + dx * 4.2], 0.7, C.SETTS));
  // the round mosaic of the gate plaza: rings, six rosettes and a centre
  const ring = (c: P, r: number, w: number, col: number, only: number = C.PAVERS) => trace(arc(c, r, 0, 360, 40), w, col, only);
  const M: P = [23329.5, 12847.5];
  const disc = (c: P, r: number, col: number) => { g.paint(arc(c, r, 0, 360, 32), col, o => o === C.PAVERS || o === C.SETTS || o === C.PLAZA || o === C.TARTAN); };
  disc(M, 7, C.SETTS); disc(M, 6.4, C.PLAZA); disc(M, 6, C.PAVERS);
  for (let k = 0; k < 6; k++) { const c: P = [M[0] + Math.cos(k * 1.047 + 0.52) * 3.9, M[1] + Math.sin(k * 1.047 + 0.52) * 3.9]; disc(c, 1.85, C.TARTAN); disc(c, 1.35, C.PLAZA); disc(c, 0.6, C.SETTS); }
  disc(M, 1.7, C.TARTAN); disc(M, 1.2, C.PLAZA); disc(M, 0.6, C.TARTAN);
  // the compass rose half in the shade of the castle: rings and an eight-pointed star
  const K: P = [23376.6, 12769];
  g.paint(arc(K, 11.6, 0, 360, 40), C.PLAZA, o => (o === C.PAVERS || o === C.SETTS || o === C.TARTAN));
  for (const r of [11.3, 9.6]) ring(K, r, 0.5, C.SETTS, C.PLAZA);
  for (let k = 0; k < 8; k++) { const q = (a: number, r: number): P => [K[0] + Math.cos(a) * r, K[1] + Math.sin(a) * r], a = k * 0.785 + 0.15; trace([q(a, 9.4), q(a + 2.356, 9.4)], 0.35, C.SETTS, C.PLAZA); }
  ring(K, 3.4, 0.5, C.TARTAN, C.PLAZA);
  // the yard behind the south-east block
  g.paint([[23520, 12735], [23538, 12756], [23556, 12740], [23546, 12704], [23538, 12703]], C.CONCRETE);
};

export const northmall: Resort = {
  name: "northmall", zone: Z,
  ground: resortGround,
  shapes,
  // only the trees of the verge and the highway's side; lawns, court and grove are planted by hand
  tree: (x, y) => (0.624 * (x - 23381) + 0.781 * (y - 12948) > 3 ? (hash(Math.round(x), Math.round(y), 17) < 0.5 ? "pine" : "leaf") : null),
};
