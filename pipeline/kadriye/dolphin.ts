// Dolphin Land: the round dolphin stadium with its crescent roof of white fabric petals on a white steel frame, the show basin and its screen
// on a steel truss, the white star sails over the holding pools, the pale lagoon with three joined dark blue pools, its board walk, rocks and
// two lattice domes, the dark green tanks north of it, and the long building with black solar panels behind a wall of red rock.
// Measured off the satellite pictures of 2026 (roofs taken back to their feet, about 0.3 m for every metre of height); looks and heights from
// photographs of the park (dolphin, aerial, waterfly and the builder's pictures).
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { curve, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

/** The middle the stadium's roof is struck from, and the lagoon's. */
const O: P = [23424, 12542], L: P = [23457, 12567];
const polar = ([x, y]: P, r: number, a: number): P => [x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r];
/** A piece of a ring between two radii and two angles. */
const sector = (o: P, r0: number, r1: number, a0: number, a1: number, n = 2): P[] => [...Array.from({ length: n + 1 }, (_, k) => polar(o, r1, a0 + ((a1 - a0) * k) / n)), ...Array.from({ length: n + 1 }, (_, k) => polar(o, r0, a1 - ((a1 - a0) * k) / n))];
const disc = (o: P, r: number, n = 20): P[] => Array.from({ length: n }, (_, k) => polar(o, r, (k * 360) / n));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// The roof runs from 180 degrees (the north-west end) to 297 (the south-east end), thirteen petals of 9 degrees each.
const A0 = 180, PETAL = 9, PETALS = 13, A1 = A0 + PETAL * PETALS, RI = 25, RO = 46.5;
/** How high the roof is above the ground at radius `r` and angle `a`: the front edge arches from the ends, the back stays low. */
const roofAt = (r: number, a: number) => { const s = Math.sin(Math.PI * clamp01((a - A0) / (A1 - A0))), inner = 9.6 + 4.6 * s, outer = 8.4 + 1.2 * s, w = clamp01((RO - r) / (RO - RI)); return outer + (inner - outer) * Math.sin(w * 1.5708) + 1.1 * Math.sin(w * Math.PI); };

const LAGOON = curve([[23440.6, 12576], [23445, 12581.5], [23451, 12586], [23460, 12588], [23467.5, 12586], [23473, 12582], [23475.6, 12575.5], [23475, 12570], [23477.5, 12565], [23476, 12560], [23471, 12555], [23465, 12550.5], [23460, 12546.5], [23453, 12547], [23445, 12552], [23440, 12560], [23437.5, 12570]], 4);
const DEEP: P[] = [[23444.8, 12568.8], [23458.8, 12566.6], [23450, 12555.8]];
const TANKS: P[][] = [
  [[23434.8, 12597.5], [23444.5, 12615.5], [23457.8, 12609.6], [23457.8, 12597.2], [23449, 12595.8], [23442, 12593.5]],
  disc([23465.8, 12605.4], 7.4, 24),
  [[23466, 12598.4], [23473, 12600.2], [23481, 12596], [23490.5, 12590], [23496, 12579.5], [23489.5, 12575.5], [23483.2, 12579], [23480.5, 12583], [23474.5, 12590.5], [23468, 12595.5]],
];
const NARROW: P[] = [[23429.4, 12572.6], [23432, 12570.8], [23436, 12579], [23432.8, 12580.8]];
/** The long building: its grey roof, the low yard cut into it, the white hall and the grey end by the castle. */
const LONG: P[] = [[23399.2, 12579], [23415.5, 12576], [23443.5, 12619.5], [23431, 12627.5], [23424, 12631]];
const YARD: P[] = [[23424, 12631], [23431, 12627.5], [23439, 12642.5], [23432, 12646.5]];
const HALL: P[] = [[23431, 12627.5], [23444, 12620], [23452, 12634.5], [23439, 12642.5]];
const NORTH: P[] = [[23421, 12637.5], [23424, 12631], [23432, 12646.5], [23439, 12642.5], [23434.5, 12655], [23427, 12652]];
const HOUSE: P[] = [[23449.5, 12625.6], [23461.5, 12619], [23465, 12624], [23453, 12630.6]];
/** The red rock: the line of its crest, how high it stands and how broad it is. */
const CRAGS: [P[], number, number][] = [
  [[[23417, 12576], [23422.5, 12580.5], [23434, 12596.5], [23444, 12612], [23445.5, 12619.5]], 9.6, 5],   // the wall in front of the long building
  [[[23399, 12573.5], [23406, 12568], [23415, 12569.5], [23421.5, 12576], [23425, 12584]], 8.4, 7],   // round its south end
  [[[23393, 12547.5], [23398.5, 12551], [23400.5, 12558]], 9, 6.5],   // at the north-west end of the roof
  [[[23436.5, 12491.5], [23442.5, 12496], [23445, 12503], [23442.5, 12509]], 10.8, 7.5],   // at its south-east end
];
const POOLS: [P, number][] = [[[23414, 12551.5], 7.4], [[23431, 12541.5], 7.2], [[23447, 12536], 6]];
/** The sails: middle, radius, how high the peak stands, how it is turned. */
const SAILS: [P, number, number, number][] = [[[23427.8, 12558], 10.2, 11.5, 8], [[23414.6, 12553], 7.2, 10.5, 35], [[23417.5, 12545], 6.2, 9.6, 5], [[23429.5, 12542.8], 7.2, 10.2, 42], [[23442.5, 12543.6], 8.8, 11, 18], [[23453, 12531], 9, 10.4, 0], [[23437.5, 12532.5], 5, 9, 30]];
// the screen's steel wall, from its north-west end to its south-east end
const S0: P = [23403.6, 12543.4], S1: P = [23435.8, 12526.6];

function shapes(s: Stage) {
  const { prism, box, turn, add, heightAt, person, crowd, palm, tree, lamp, on, car } = s, kit = parkKit(s), { bar } = kit, g = heightAt(...O);
  const flat = (p: P[], h: number, c: number, neon?: number) => prism(ccw(p), g - 0.4, g + h, plain(c, c, { neon }));
  const rod = (a: P, ha: number, b: P, hb: number, r: number, c: number, neon?: number) => bar([...a, g + ha], [...b, g + hb], r, c, neon);
  /** A smooth skin given by `f(u, v)`, drawn as small level pieces, each shaded by the way the skin leans there. */
  const skin = (f: (u: number, v: number) => P3, nu: number, nv: number, dark: number, pale: number, neon?: number) => {
    const rgb = (c: number, k: number) => (c >> k) & 255;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => f(a / nu, b / nv)), m = f((i + 0.5) / nu, (j + 0.5) / nv);
      const du = [q[1][0] + q[2][0] - q[0][0] - q[3][0], q[1][1] + q[2][1] - q[0][1] - q[3][1], q[1][2] + q[2][2] - q[0][2] - q[3][2]], dv = [q[3][0] + q[2][0] - q[0][0] - q[1][0], q[3][1] + q[2][1] - q[0][1] - q[1][1], q[3][2] + q[2][2] - q[0][2] - q[1][2]];
      let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]; if (n[2] < 0) n = n.map(v => -v);
      const t = clamp01(((n[0] * 0.6 - n[1] * 0.26 + n[2] * 0.75) / (Math.hypot(...n) || 1) - 0.45) / 0.5), c = [16, 8, 0].reduce((sum, k) => sum | (Math.round(rgb(dark, k) + (rgb(pale, k) - rgb(dark, k)) * t) << k), 0);
      // no sides (the bottom lies above the top), which would stripe the skin; the pieces overlap a little instead, so that no crack shows between their steps
      const p = q.map((v): P => [m[0] + (v[0] - m[0]) * 1.2, m[1] + (v[1] - m[1]) * 1.2]).filter((v, k, all) => Math.hypot(v[0] - all[(k + 1) % all.length][0], v[1] - all[(k + 1) % all.length][1]) > 0.05); if (p.length > 2) prism(ccw(p), g + m[2] + 0.3, g + m[2], plain(c, c, { airy: true, neon }));
    }
  };

  // ---- the stadium: seats in nine tiers, the white wall with its two walks round the back ----
  for (let k = 0; k < 9; k++) for (let a = 181; a < 296; a += 9.6) { const r = 27 + k * 2, h = 1.2 + k * 0.7; prism(ccw(sector(O, r, r + 2.05, a, a + 9.6)), g - 0.4, g + h, plain(0xbfc4c6, k % 2 ? 0xd9dbda : 0xc9cdcd)); prism(ccw(sector(O, r, r + 1.4, a + 8.7, a + 9.6, 1)), g, g + h + 0.12, plain(0x8f989c)); }
  for (let a = 184; a < 295; a += 9.25) {
    const b = a + 9.25, m = (a + b) / 2;
    prism(ccw(sector(O, 45, 49.3, a, b)), g - 0.4, g + 5, { wc: 0xf2efe7, rc: 0xd8d5cc });
    prism(ccw(sector(O, 49.3, 51.4, a, b)), g - 0.4, g + 2.3, plain(0xf6f3ec, 0xe4e0d6));
    for (const h of [3.3, 5.9]) rod(polar(O, h < 4 ? 51.3 : 49.2, a), h, polar(O, h < 4 ? 51.3 : 49.2, b), h, 0.12, 0xf8f8f6);
    for (let i = 0; i < 3; i++) { const c = a + 1.5 + i * 3.1, u = unit(polar(O, 50, c - 1), polar(O, 50, c + 1)); box(...polar(O, 49.34, c), u, 1.5, 0.14, g + 2.7, g + 4.3, plain(0x4a5560, 0x4a5560, { neon: hash(Math.round(c * 7), 3) < 0.5 ? 0xffd48a : undefined })); box(...polar(O, 51.44, c), u, 1.4, 0.14, g, g + 1.7, plain(0x6d757c, 0x6d757c)); }
    if (m > 200) crowd(sector(O, 50, 51, a, b), 1, Math.round(a));
  }
  // ---- the roof: thirteen petals of white cloth, a steel rib between each, the arched truss along the front and at both ends ----
  for (let k = 0; k < PETALS; k++) {
    const a = A0 + k * PETAL;
    skin((u, v) => { const t = a + u * PETAL, ro = RO + 1.5 * Math.sin(u * Math.PI), r = RI + v * (ro - RI), [x, y] = polar(O, r, t); return [x, y, roofAt(RI + v * (RO - RI), t) + 1.35 * Math.sin(u * Math.PI) ** 0.7 * ( 0.45 + 0.55 * Math.sin(Math.PI * clamp01(v * 0.85 + 0.12)))]; }, 7, 16, 0xc6bbb4, 0xfffaf1, k % 2 ? 0x3c4154 : 0x454b60);
  }
  const steel = 0xaab1b8, white = 0xe8ebee;
  for (let k = 0; k <= PETALS; k++) {
    const a = A0 + k * PETAL;
    for (let i = 0; i < 6; i++) { const r = RI + (i * (RO - RI)) / 6, q = r + (RO - RI) / 6; rod(polar(O, r, a), roofAt(r, a) + 0.2, polar(O, q, a), roofAt(q, a) + 0.2, 0.2, steel); }
    if (k % 2 === 0 || k === PETALS) { const q = polar(O, 45.6, a); rod(q, 4.8, q, roofAt(45.6, a), 0.22, white); }
  }
  for (let a = A0; a < A1; a += 4.5) {   // the front truss: two chords and the lacing between them
    const b = a + 4.5, m = a + 2.25, p = polar(O, RI - 0.2, a), q = polar(O, RI - 0.2, b), w = polar(O, RI - 0.2, m), lo = (t: number) => roofAt(RI, t) - 2;
    rod(p, roofAt(RI, a), q, roofAt(RI, b), 0.3, white); rod(p, lo(a), q, lo(b), 0.3, white); rod(p, lo(a), w, roofAt(RI, m), 0.17, steel); rod(w, roofAt(RI, m), q, lo(b), 0.17, steel);
  }
  for (const a of [A0, A1]) {   // the end trusses and the columns they rest on
    for (let i = 0; i < 6; i++) { const r = RI + (i * (RO - RI)) / 6, q = r + (RO - RI) / 6, lo = (t: number) => roofAt(t, a) - 1.8; rod(polar(O, r, a), lo(r), polar(O, q, a), lo(q), 0.28, white); rod(polar(O, r, a), lo(r), polar(O, q, a), roofAt(q, a), 0.17, steel); rod(polar(O, r, a), roofAt(r, a), polar(O, r, a), lo(r), 0.17, steel); }
    for (const r of [RI - 0.2, 36, 45.5]) rod(polar(O, r, a), 0, polar(O, r, a), roofAt(r, a) - 0.3, 0.34, white);
  }
  for (let k = 0; k < PETALS * 3; k++) {   // the white hem along the front of the cloth
    const a = A0 + (k * PETAL) / 3, b = a + PETAL / 3, h = (t: number) => roofAt(RI, t) + 1.35 * Math.sin(((t - A0) / PETAL % 1) * Math.PI) ** 0.7 * 0.66 + 0.15;
    rod(polar(O, RI, a), h(a), polar(O, RI, b), h(b), 0.24, 0xfbfbf8);
  }
  for (const a of [198, 218, 238, 258, 278]) {   // the masts that stand out of the roof, their stays fanning down to it
    const top: P = polar(O, 34, a), h = roofAt(34, a) + 6.5;
    for (const [r, t] of [[30, a - 5], [30, a + 5], [40, a]]) rod(top, h, polar(O, r, t), roofAt(r, t) + 0.6, 0.24, steel);
    for (const [r, t] of [[RI + 0.3, a - 7], [RI + 0.3, a + 7], [RO, a - 4.5], [RO, a + 4.5]]) rod(top, h, polar(O, r, t), roofAt(r, t) + 0.3, 0.09, 0xc6ccd2);
    turn(...top, [[g + h, 0.35], [g + h + 0.8, 0.12]], white);
  }
  // ---- the screen on its steel wall, the blue wave wall, the stage and the show basin ----
  const u = unit(S0, S1), n: P = [u[1], -u[0]], long = Math.hypot(S1[0] - S0[0], S1[1] - S0[1]), at = (d: number, o: number): P => [S0[0] + u[0] * d + n[0] * o, S0[1] + u[1] * d + n[1] * o];
  for (const o of [0, -2.6]) {
    for (let d = 0; d <= long + 0.1; d += long / 9) { rod(at(d, o), 0, at(d, o), 12.6, 0.28, steel); rod(at(d, o), 12.6, at(d, o), 13.4, 0.1, white); }
    for (const h of [3.6, 8, 12.4]) rod(at(0, o), h, at(long, o), h, 0.2, steel);
    for (let k = 0; k < 9; k++) for (const [h0, h1] of [[8, 12.4], [3.6, 8]]) if (k < 2 || k > 6 || h0 === 8) rod(at((k * long) / 9, o), k % 2 ? h1 : h0, at(((k + 1) * long) / 9, o), k % 2 ? h0 : h1, 0.11, steel);
  }
  for (let d = 0; d <= long + 0.1; d += long / 9) for (const h of [8, 12.4]) rod(at(d, 0), h, at(d, -2.6), h, 0.14, steel);
  box(...at(long / 2, -1.3), u, long, 2.2, g + 12.4, g + 12.55, plain(0x8f969c, 0xa4aaaf, { airy: true }));
  box(...at(long / 2, 0.45), u, 17.6, 0.5, g + 4.2, g + 11.6, plain(0x1d2833));
  box(...at(long / 2, 0.75), u, 16.8, 0.12, g + 4.6, g + 11.2, plain(0x58b8ea, 0x58b8ea, { neon: 0x4fa8ff }));
  for (const [d, h, w] of [[-4.5, 4.6, 7.8], [3, 4.6, 8]]) box(...at(long / 2 + d, 0.84), u, w, 0.08, g + h, g + h + 2.4, plain(0x1f62b8, 0x1f62b8, { neon: 0x2a63d0 }));   // the sea and two dolphins on the screen
  for (const d of [-3.5, 2.6]) { rod(at(long / 2 + d, 1), 6.6, at(long / 2 + d + 1.6, 1), 8.8, 0.55, 0x7e8d99, 0x7e8d99); rod(at(long / 2 + d + 1.6, 1), 8.8, at(long / 2 + d + 3.4, 1), 7.8, 0.34, 0x8d9aa5, 0x8d9aa5); }
  box(...at(long / 2, 1.1), u, long - 3, 0.8, g, g + 3.4, plain(0x17418f, 0x2a58a8, { neon: 0x1d3f90 }));
  for (let d = 2.5, k = 0; d < long - 2; d += 1.25, k++) { const h = 1.6 + Math.sin(k * 1.3) * 0.7; rod(at(d, 1.56), h, at(d + 1, 1.56), h + 0.7, 0.2, 0xf4f8fc); rod(at(d + 1, 1.56), h + 0.7, at(d + 1.35, 1.56), h + 0.15, 0.16, 0xdcecf8); }
  prism(ccw([at(3, 1.4), at(long - 3, 1.4), at(long - 5, 5.6), at(5, 5.6)]), g, g + 1.9, plain(0xcfc0a4, 0xe9dec4));
  const mid = at(long / 2, 4.6), bow = (rx: number, ry: number): P[] => Array.from({ length: 19 }, (_, k): P => { const t = (k / 18) * Math.PI; return [mid[0] + u[0] * Math.cos(t) * rx + n[0] * Math.sin(t) * ry, mid[1] + u[1] * Math.cos(t) * rx + n[1] * Math.sin(t) * ry]; });
  prism(ccw(bow(15.4, 12)), g - 0.4, g + 1.5, plain(0x2a70c8, 0x1c5cbc, { neon: 0x1c58c0 }));
  for (const [i, [x, y]] of bow(15.5, 12.1).entries()) { if (i === 18) break; const q = bow(15.5, 12.1)[i + 1]; box((x + q[0]) / 2, (y + q[1]) / 2, unit([x, y], q), Math.hypot(q[0] - x, q[1] - y), 0.2, g + 1.5, g + 2, plain(0x9fd4ee, 0xe4f4fb, { airy: true })); rod([x, y], 0, [x, y], 2.1, 0.14, 0xc9d2d8); }
  for (const [d, o, k] of [[-6, 4.5, 1], [0.5, 6.5, -1], [6.5, 4, 1]]) {   // dolphins leaping
    const q = (e: number): P => at(long / 2 + d + e * k, 4.6 + o);
    rod(q(0), 2, q(0.9), 4.1, 0.34, 0x6f7f8d); rod(q(0.9), 4.1, q(2.2), 4.5, 0.55, 0x7c8b98); rod(q(2.2), 4.5, q(3.2), 3.8, 0.3, 0x8b99a5); rod(q(1.3), 4.3, q(1), 5.3, 0.14, 0x667684);
    turn(...q(0), [[g + 1.5, 0.9], [g + 1.75, 0.5]], 0xe8f8fc);
  }
  prism(ccw([at(long / 2 - 4.5, 15), at(long / 2 + 4.5, 15), at(long / 2 + 5.4, 19.4), at(long / 2 - 5.4, 19.4)]), g - 0.4, g + 1.9, { wc: 0xc98a58, rc: 0xe6dcc4, wall: Wall.STONE, roof: Roof.PLAIN });   // the platform before the seats
  for (const d of [-4.2, 4.2]) { box(...at(long / 2 + d, 17.6), u, 0.7, 0.7, g + 1.9, g + 3.6, plain(0xd9ad5c)); box(...at(long / 2 + d + 0.3, 17.6), u, 1.4, 0.7, g + 3.6, g + 4.1, plain(0xd9ad5c)); }
  for (const [d, o] of [[-7, 3.6], [-2, 3.2], [3, 3.8], [8, 3.2], [-1, 17], [2, 16.4]]) { const q = at(long / 2 + d, o); turn(...q, [[g + 1.9, 0.3], [g + 3, 0.34], [g + 3.2, 0.14]], 0x22303c); turn(...q, [[g + 3.2, 0.24], [g + 3.6, 0.2]], 0xc98f68); }
  for (let k = 0; k < 70; k++) { const a = k % 2 ? 182 + hash(k, 41) * 13 : 283 + hash(k, 41) * 13, i = Math.floor(hash(k, 42) * 9), [x, y] = polar(O, 27.8 + i * 2, a); if (on([x, y])) turn(x, y, [[g + 1.2 + i * 0.7, 0.34], [g + 1.9 + i * 0.7, 0.24], [g + 2.3 + i * 0.7, 0.2]], [0xd9482f, 0x2f6fae, 0xf4f1ea, 0x3a4048, 0xe8b84a, 0x4f9a6a][k % 6]); }

  // ---- the holding pools behind the screen and the star sails over them ----
  for (const [q, r] of POOLS) { flat(disc(q, r + 0.8, 24), 0.35, 0xd9c9a8); flat(disc(q, r, 24), 0.45, 0x1b6e82, 0x0e4a58); flat(disc([q[0] - 0.8, q[1] + 0.8], r * 0.6), 0.47, 0x22798c, 0x11566a); for (let a = 0; a < 360; a += 24) rod(polar(q, r + 0.6, a), 0.3, polar(q, r + 0.6, a), 1.4, 0.07, 0x4c545c); }
  for (const [q, r, peak, turned] of SAILS) {
    const rim = (k: number): [P, number] => { const out = k % 2 === 0; return [polar(q, out ? r : r * 0.66, turned + k * 30), out ? 7.2 + hash(Math.round(q[0]), k, 43) * 1.4 : 6.9]; };
    for (let k = 0; k < 12; k++) {
      const [a, ha] = rim(k), [b, hb] = rim((k + 1) % 12);
      skin((s, t) => { const x = a[0] + (b[0] - a[0]) * s, y = a[1] + (b[1] - a[1]) * s, he = ha + (hb - ha) * s, up = (1 - t) ** 1.7; return [q[0] + (x - q[0]) * t, q[1] + (y - q[1]) * t, he + (peak - he) * up]; }, 2, 10, 0xcbc0b8, 0xfffbf3, 0x66789a);
      if (k % 2 === 0) { rod(a, 0, a, ha + 1, 0.2, 0x8c969e); rod(polar(q, r * 0.55, turned + k * 30), 0, a, ha - 0.4, 0.13, 0x8c969e); rod(q, peak + 0.1, a, ha + 0.15, 0.1, 0xb9bfc4); rod(a, ha + 1, q, peak + 1.6, 0.06, 0xaab1b8); }
    }
    rod(q, 0, q, peak + 1.8, 0.24, 0x8c969e);
  }

  // ---- the lagoon: pale water, the three deep pools, rocks round it, the board walk and its sunshades ----
  flat(LAGOON, 0.08, 0xaee0de, 0x2b6c74);
  flat(curve([[23439.5, 12573], [23446, 12582], [23440.5, 12566], [23443, 12556], [23452, 12549], [23445, 12561]], 3), 0.09, 0xbfe9d8, 0x367468);
  flat(sector(L, 20.8, 23.4, -38, 34, 9), 0.1, 0xf2ede0);   // the white sand on the east shore
  for (const q of DEEP) flat(disc(q, 6.9, 30), 0.14, 0x3f8fd0, 0x1d5590);
  flat(DEEP, 0.16, 0x1c62b6, 0x0e3a78);
  for (const q of DEEP) { flat(disc(q, 6.4, 30), 0.19, 0x1c62b6, 0x0e3a78); flat(disc([q[0] - 0.5, q[1] + 0.5], 4.6, 24), 0.2, 0x1a5aa8, 0x0d346c); box(...q, [0.9, -0.42], 1.7, 0.9, g, g + 0.26, plain(0x123f78)); }
  const shore = (p: P[], h: number, w: number, seed: number) => kit.ledge(p, h, w, seed, [0xc39a78, 0xb08262, 0xd4ad8a, 0xa87e66, 0xdcc0a0]);
  shore([...LAGOON, LAGOON[0]], 0.7, 1.7, 11);
  shore([[23460, 12545], [23453, 12545.5], [23444.5, 12551], [23439, 12559.5], [23436, 12569.5], [23439, 12577.5]], 1.2, 2.6, 29);
  shore([[23437, 12579], [23433.5, 12584], [23434, 12592]], 2.4, 3.4, 47);
  { const q: P = [23466, 12585.5]; rod(q, 0, q, 2.2, 0.28, 0x3a86a8); for (const e of [-1, 1]) rod(q, 2.1, [q[0] + e * 1.2, q[1]], 3, 0.24, 0x3a86a8); }   // the whale's tail on the rim
  // dolphins at the surface of the lagoon and the tanks: a back, a fin
  for (const [x, y, a] of [[23461, 12578, 20], [23468, 12561, 250], [23456.5, 12572, 140], [23447, 12603, 60], [23463, 12603, 200], [23478, 12590, 320]]) { const q: P = [x, y], e = polar(q, 2.2, a), m = polar(q, 1.1, a); rod(q, 0.2, m, 0.5, 0.3, 0x667885); rod(m, 0.5, e, 0.15, 0.38, 0x74848f); rod(m, 0.6, polar(q, 0.8, a), 1.25, 0.11, 0x596a77); }
  // the board walk, raised over the tanks, dark railings on both sides
  for (let a = 13; a < 136; a += 6.15) {
    const b = a + 6.15;
    prism(ccw(sector(L, 23.6, 28.6, a, b)), g - 0.4, g + 0.75, plain(0x84604a, hash(Math.round(a), 5) < 0.5 ? 0xa57c5c : 0x9c7456));
    for (const r of [23.8, 28.4]) { rod(polar(L, r, a), 1.75, polar(L, r, b), 1.75, 0.1, 0x4a3a32); for (const t of [a, a + 3.07]) rod(polar(L, r, t), 0.7, polar(L, r, t), 1.8, 0.09, 0x4a3a32); }
  }
  for (let a = 38, k = 0; a < 120; a += 9, k++) {
    const q = polar(L, 26.4, a);
    rod(q, 0.75, q, 3.1, 0.09, 0xd9d3c6); turn(...q, [[g + 2.85, 1.5], [g + 3.05, 1.45], [g + 3.65, 0.1]], 0xf7f5ee);
    box(...polar(L, 27.3, a + 3.4), unit(q, L), 0.8, 1.5, g + 0.75, g + 1.45, plain(k % 3 ? 0x3f9fc0 : 0xd98a4a, 0xf4f1ea));
    person(...polar(L, 25, a + 2), 700 + k);
  }
  // ---- the tanks: dark green water in pale walls, a walk across, floats ----
  for (const p of TANKS) { const q = ccw(p); flat(q, 0.16, 0x1a5862, 0x0a3238); flat(curve(q.map((v, i): P => { const m = q[(i + Math.floor(q.length / 2)) % q.length]; return [v[0] * 0.75 + m[0] * 0.25, v[1] * 0.75 + m[1] * 0.25]; }), 1), 0.18, 0x1f6169, 0x0c3a42); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 0.6, g, g + 0.55, plain(0xcdbfa8, 0xe4dbc8)); } }
  for (const [a, b] of [[[23458, 12597], [23458, 12610]], [[23477, 12587.5], [23485.5, 12593.2]]] as [P, P][]) { box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 1.1, g, g + 0.7, plain(0x9a8a78, 0xc9bca4)); rod(a, 1.5, b, 1.5, 0.08, 0x4a3a32); }
  for (const q of [[23445.5, 12604], [23464, 12606.5], [23473, 12594.5]] as P[]) { turn(...q, [[g, 0.9], [g + 0.55, 0.9]], 0xe9e4d8); turn(...q, [[g + 0.55, 0.4], [g + 0.9, 0.35]], 0xd9a860); }
  box(23493, 12587, [0.64, -0.77], 3, 2.4, g, g + 0.5, plain(0x7a8288, 0xb9c0c4));
  flat(NARROW, 0.2, 0x216a74); walk([...NARROW, NARROW[0]], 2.2, 0, (x, y) => rod([x, y], 0, [x, y], 1.1, 0.08, 0x4a3a32));

  // ---- the two white domes of glass panes on their columns, a dolphin on each ----
  for (const q of [[23438.8, 12588.6], [23451, 12619.2]] as P[]) {
    turn(...q, [[g - 0.4, 4.7], [g + 0.8, 4.7]], 0xd9cdb6);
    for (let a = 15; a < 360; a += 45) { const c = polar(q, 3.9, a); turn(...c, [[g + 0.8, 0.42], [g + 1.1, 0.3], [g + 3.9, 0.26], [g + 4.2, 0.4]], 0xf6f3ea); }
    for (let a = 15; a < 360; a += 45) rod(polar(q, 3.9, a), 4.35, polar(q, 3.9, a + 45), 4.35, 0.4, 0xf6f3ea);
    add({ k: "lathe", x: q[0], y: q[1], prof: [[g + 4.4, 4.5], [g + 4.75, 4.45], [g + 5.9, 3.9], [g + 6.8, 2.8], [g + 7.3, 1.5], [g + 7.5, 0.2]], tex: Tex.PLAIN, c: 0xf4f6f4, gores: [0xf7f5ec, 0xf7f5ec, 0xbcd5d6, 0xf7f5ec, 0xf7f5ec, 0xaecbd0], seed: Math.round(q[0]), neon: 0xb9d8ec });
    for (const [h, r] of [[4.8, 4.5], [5.95, 3.95], [6.85, 2.85]]) for (let a = 0; a < 360; a += 20) rod(polar(q, r, a), h, polar(q, r, a + 20), h, 0.09, 0xfbfbf8);
    rod(q, 7.5, [q[0] - 0.3, q[1]], 8.6, 0.24, 0x4f98ae); rod([q[0] - 0.3, q[1]], 8.6, [q[0] + 0.6, q[1]], 9.3, 0.3, 0x4f98ae); rod([q[0] + 0.6, q[1]], 9.3, [q[0] + 1.4, q[1]], 8.8, 0.16, 0x4f98ae);
  }
  crowd(disc([23439, 12588], 6.5), 4, 91); crowd([[23448, 12611], [23464, 12613], [23458, 12622], [23449, 12625]], 5, 92);

  // ---- the red rock: tall rounded ribs side by side, lower ones at their feet, and the water that falls down them ----
  const stone = [0xc98a5c, 0xb8764c, 0xd69e6e, 0xa96a46, 0xc07f55], pinnacle = (x: number, y: number, r: number, h: number, k: number) => {
    if (!on([x, y])) return;
    const c = stone[Math.floor(hash(k, 1) * stone.length)], n = 6 + Math.floor(hash(k, 2) * 3), lean = (hash(k, 3) - 0.5) * r * 0.5;
    for (const [j, [lo, hi, f]] of [[0, 0.5, 1], [0.48, 0.74, 0.86], [0.72, 0.9, 0.66], [0.88, 1, 0.38]].entries()) prism(Array.from({ length: n }, (_, i): P => { const a = hash(k, 4) * 6 + (i / n) * 6.2832, q = r * f * (0.74 + hash(k, i, 5 + j) * 0.5); return [x + lean * j * 0.35 + Math.cos(a) * q, y + Math.sin(a) * q]; }), g - 0.4 + h * lo, g + h * hi, plain(c, stone[(Math.floor(hash(k, 1) * 5) + (j === 3 ? 2 : j % 2)) % 5]));
  };
  for (const [i, [line, h, w]] of CRAGS.entries()) {
    walk(line, 1.9, 0.6, (x, y, dx, dy, d) => { const k = i * 1000 + Math.round(d * 5); for (const [e, part] of [[0, 1], [-0.34, 0.66], [0.34, 0.58], [-0.55, 0.3], [0.55, 0.26]]) { const o = e * w + (hash(k, Math.round(e * 10), 9) - 0.5) * 0.9, jog = (hash(k, Math.round(e * 10), 10) - 0.5) * 1.4; pinnacle(x - dy * o + dx * jog, y + dx * o + dy * jog, 1.05 + hash(k, Math.round(e * 10), 11) * 0.7, h * part * (0.62 + hash(k, Math.round(e * 10), 12) * 0.55), k + Math.round(e * 100)); } });
    walk(line, 4.6, 1.5, (x, y, dx, dy, d) => { const o = (hash(i, Math.round(d), 13) - 0.5) * w * 0.9; turn(x - dy * o, y + dx * o, [[g + h * 0.3, 0.8], [g + h * 0.3 + 1, 1.1], [g + h * 0.3 + 1.7, 0.3]], hash(i, Math.round(d), 14) < 0.5 ? 0x4f8a34 : 0x67a040); });
  }
  for (const [x, y, dx, dy, t, out] of [[23426.4, 12579.4, 0.9, -0.43, 6.5, 4.5], [23411.5, 12565, -0.1, -0.99, 6, 3.4], [23448.8, 12500, 0.8, -0.6, 7, 3.4]]) {   // a stream that widens as it falls from ledge to ledge into a small pool
    const to = (e: number): P => [x + dx * out * e, y + dy * out * e], foot = to(1);
    flat(disc(foot, 2.1, 12), 0.5, 0x58bcc8);
    add({ k: "fall", x, y, dx, dy, w: 0.9, t: g + t, low: g + 0.5, out, seed: Math.round(x), path: [[x, y, g + t, 0.9], [...to(0.3), g + t * 0.62, 1.2], [...to(0.42), g + t * 0.55, 1.6], [...to(0.75), g + t * 0.24, 1.8], [...foot, g + 0.5, 2.6]] });
  }
  box(23438.4, 12487.8, [0.82, 0.57], 2.4, 0.5, g, g + 2.8, plain(0x3a2a22));   // the door in the rock
  // the low cream house between the rocks and the service road, with its flat roofs
  prism(ccw([[23385.5, 12553.5], [23393.5, 12550], [23398, 12561], [23390, 12564.5]]), g - 0.4, g + 4, { wc: 0xe4d8c2, rc: 0xd9ccb4, wall: Wall.OLD });
  prism(ccw([[23391.5, 12564.5], [23397, 12562], [23400.5, 12570.5], [23395, 12573]]), g - 0.4, g + 3, { wc: 0xece4d4, rc: 0xe6ddca });
  for (const [x, y] of [[23389, 12557], [23393.5, 12555.5]]) box(x, y, [0.92, -0.4], 2, 1.4, g + 4, g + 5, plain(0xb9bec1, 0xd2d5d4));

  // ---- the long building: grey roof with black panels in two fields, the white hall, the yard with its machines ----
  const wall = { wc: 0xece7da, wall: Wall.FLATS, floor: 4 };
  prism(ccw(LONG), g - 0.4, g + 8, { ...wall, rc: 0x9d9c9a });
  prism(ccw(NORTH), g - 0.4, g + 7, { ...wall, rc: 0xaaa8a3 });
  prism(ccw(HALL), g - 0.4, g + 8.6, { wc: 0xf6f2e8, rc: 0xf7f5ef });
  prism(ccw(YARD), g - 0.4, g + 2.4, plain(0xbab5aa, 0x6f7a7c));
  for (let k = 0; k < 5; k++) box(23429 + k * 1.5 + (k % 2) * 1.4, 12632 + k * 2.6, [0.46, -0.89], 2.4, 1.6, g + 2.4, g + 3.3 + (k % 3) * 0.5, plain(0x9aa3a6, k % 2 ? 0xc9d0d2 : 0x5f8a86));
  for (const d of [3, 6, 9]) box(23431 + 0.87 * d, 12627.5 - 0.49 * d, [0.87, -0.49], 1.2, 0.14, g + 1.2, g + 6.6, plain(0x64707a));
  const a: P = [0.44, 0.9], b: P = [0.9, -0.44];
  for (const [o, rows, wide] of [[[23403.6, 12584.2], 10, 10.4], [[23414.8, 12605.2], 8, 9]] as [P, number, number][]) for (let j = 0; j < rows; j++) {
    const q = (d: number, e = 0): P => [o[0] + a[0] * (j * 2.05 + e) + b[0] * d, o[1] + a[1] * (j * 2.05 + e) + b[1] * d];
    box(...q(wide / 2), b, wide, 1.2, g + 8.02, g + 8.45, plain(0x20262f, 0x1b2130));
    box(...q(wide / 2, 0.68), b, wide, 0.2, g + 8.02, g + 8.7, plain(0xc2c6c9, 0xd4d7d9));   // the raised back of the rack
    for (let d = 2.4; d < wide - 1; d += 2.5) box(...q(d), b, 0.16, 1.2, g + 8.02, g + 8.5, plain(0x6d757d));
  }
  s.plant([[23420, 12612], [23428, 12606], [23441, 12620], [23431, 12626]], g + 8, 4, 17);
  walk([...LONG, LONG[0]], 2.6, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 2.7, 0.35, g + 8, g + 8.9, plain(0xd9d5ca)));

  // ---- the little red-roofed house, the stair beside it, the two long white canopies and the walls by the castle's lane ----
  prism(ccw(HOUSE), g - 0.4, g + 3.8, { wc: 0xd8c3ae, rc: 0x9d5f55, roof: Roof.HIP, slope: 0.22 });
  for (let i = 0; i < 6; i++) box(23459.6 + i * 0.25, 12613.4 + i * 0.75, [0.9, -0.44], 3, 0.8, g, g + 0.3 + i * 0.4, plain(0x6d5a52, 0x8a766c));
  for (const p of [[[23474.4, 12611.6], [23478.2, 12597.6], [23481, 12598.4], [23477, 12612.4]], [[23481.4, 12612.6], [23486.2, 12594.4], [23489, 12595.2], [23484, 12613.4]]] as P[][]) {
    prism(ccw(p), g + 2.7, g + 3.1, plain(0xe8e4da, 0xfaf8f2));
    for (const [i, q] of p.entries()) rod(q, 0, p[(i + 1) % 4], 2.8, 0.08, 0xc9c3b6), rod(q, 0, q, 2.8, 0.14, 0xe9e4da);
  }

  // ---- the road side: two white cars, a shed under the trees by the stadium's west ----
  for (const [i, q] of ([[23381.8, 12569.4], [23383.4, 12565.2]] as P[]).entries()) car(...q, [0.9, 0.44], 8100 + i);
  prism(ccw([[23357, 12526.5], [23360, 12528], [23366.5, 12516.5], [23363.5, 12515]]), g - 0.3, g + 3.2, { wc: 0xd8cbb4, rc: 0xc4a488, roof: Roof.HIP, slope: 0.35 });

  // ---- planting, lamps, people ----
  for (const [x, y, h] of [[23433, 12487, 8], [23446, 12490.5, 7], [23450, 12496, 8.5], [23450, 12508.5, 7.5], [23452, 12516, 8], [23428, 12486.5, 6.5], [23461, 12522.5, 7], [23379, 12539, 7], [23383, 12546, 8]]) palm([x, y], h);
  for (const [i, [x, y, r, kind]] of ([[23355.5, 12517, 2.6, "leaf"], [23360, 12522.5, 2.2, "pine"], [23362, 12530, 2.8, "leaf"], [23368, 12532, 2.5, "leaf"], [23369.5, 12539, 2.4, "pine"], [23374, 12536, 1.6, "bush"], [23452, 12504.5, 2.6, "leaf"], [23456, 12511, 3, "pine"], [23452.5, 12510, 2, "leaf"], [23460, 12517, 2.4, "leaf"], [23465, 12527, 2.3, "leaf"], [23467.5, 12534, 1.8, "bush"], [23467, 12614.5, 2.4, "leaf"], [23470.5, 12617.5, 2.2, "pine"], [23472.5, 12612.5, 2.6, "leaf"], [23470, 12621, 1.6, "bush"], [23490, 12606, 2.6, "leaf"], [23493.5, 12603, 2.4, "pine"], [23491.5, 12611, 2, "leaf"], [23486, 12616, 1.5, "bush"], [23479, 12616.5, 1.4, "bush"], [23394, 12541, 1.3, "bush"], [23412, 12563.5, 1.2, "bush"], [23439, 12526, 2.1, "leaf"], [23446, 12522, 2.5, "pine"], [23456, 12531, 2.2, "leaf"]] as [number, number, number, "leaf" | "pine" | "bush"][]).entries()) tree([x, y], r, kind, 6100 + i);
  for (let a = 196; a <= 292; a += 16) lamp(polar(O, 52.3, a), 4.2);
  // lamps along the board walk and the sand, floodlights at the foot of the rock
  for (let a = 20; a <= 130; a += 22) { lamp(polar(L, 28.2, a), 2.6); }
  for (const a of [215, 250, 300, 335]) lamp(polar(L, 26.5, a), 3.4);
  for (const q of [[23421, 12571], [23437, 12590], [23447, 12612], [23404, 12543], [23447, 12488]] as P[]) lamp(q, 1.6);
  for (const q of [[23396, 12580], [23411, 12611], [23424, 12640], [23468, 12622.5], [23461, 12535], [23471, 12546]] as P[]) lamp(q, 5);
  crowd([[23462, 12524], [23470, 12534], [23471, 12545], [23461, 12544], [23456, 12536]], 7, 93); crowd(sector(O, 28, 34, 186, 200), 5, 94);
}

export const dolphin: Resort = {
  name: "dolphin", zone: ZONES.dolphin,
  ground({ paint, way, ring }) {
    paint(ZONES.dolphin, C.PLAZA);
    paint([[23352, 12512], [23372, 12528], [23375, 12545], [23369, 12546]], C.LAWN);
    paint([[23368, 12545], [23377, 12546], [23397, 12598], [23425, 12652], [23432, 12668], [23400, 12612]], C.LAWN);   // the verge along the service road
    way([[23376, 12541], [23385, 12560], [23395, 12588], [23411, 12622], [23428, 12657]], 7.5, C.PAVERS);
    paint(sector(O, 0, 28, 178, 362, 24), C.AZURE);   // the painted floor round the show basin
    paint(sector(O, 51.4, 55, 182, 300, 24), C.SIDEWALK);
    paint([[23402, 12545], [23410, 12562], [23436, 12566], [23446, 12552], [23462, 12545], [23466, 12526], [23448, 12519], [23436, 12526]], C.PATH);   // the deck under the sails
    paint(disc(L, 29, 40), C.SAND);
    paint(LAGOON, C.WATER);
    for (const p of TANKS) ring(p, 1.8, C.RIM);
    paint([[23445, 12611], [23458, 12610], [23469, 12615], [23464, 12622], [23452, 12630], [23444, 12621]], C.CLAY);
    paint([[23465, 12611], [23473, 12603], [23486, 12595], [23496, 12600], [23498, 12605], [23468, 12622]], C.LAWN);
    way([[23462.5, 12624], [23499, 12606]], 1.6, C.SIDEWALK);
    paint([[23448, 12506], [23463, 12522], [23470, 12538], [23462, 12532], [23452, 12522], [23443, 12515]], C.LAWN);
  },
  shapes,
  // what the satellite takes for crowns on roofs, rock, water and sails is left out; the planting is set out by hand
  tree: (x, y) => (inside(ZONES.dolphin, x, y) && (y < 12528 && x > 23444 && x < 23466) ? "leaf" : null),
};
