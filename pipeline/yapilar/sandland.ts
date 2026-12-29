// Sandland, the sand sculpture museum behind Lara beach: a walled yard of sand full of figures three to eight metres high, among them
// the pyramid, the domed tomb with its minarets, the lion over the name, a temple front, longships, a dragon, giants and castles, with
// rows of small spires along the western wall; the brick castle gate under a sail, sheds and tents in the north corner, coloured
// lamps at night. Plan from the 2026 satellite picture, figures from photographs and visitors' panoramas (2017 to 2024).
import { CP, type P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

const YARD: P[] = [[10394.4, 1476.5], [10449.6, 1378.4], [10503, 1413.5], [10452.6, 1507.4]];
/** Damp sand, dry sand and the shade in its cuts. */
const DAMP = 0xb4895a, DRY = 0xc69e6e, DARK = 0x8a6642, PALE = 0xd5b285;
const HUES = [0xff5a9a, 0x5aa8ff, 0x6ee07a, 0xffa23c, 0xb27aff];
/** A lamp's colour as it lies on the sand: fuller on the pale parts, faint in the cuts, so that a figure keeps its shape at night. */
const wash = (hue: number, c: number) => { const f = c === PALE ? 0.66 : c === DRY ? 0.46 : c === DAMP ? 0.32 : 0.14; return (Math.round((hue >> 16) * f) << 16) | (Math.round(((hue >> 8) & 255) * f) << 8) | Math.round((hue & 255) * f); };

function shapes(s: Stage) {
  const { add, box, prism, heightAt, plain, rod, person, lamp, car } = s;
  const g = heightAt(10450, 1440);
  let glow: number | undefined;   // the colour of the lamp on the piece being made
  const lit = (c: number) => (glow === undefined ? undefined : wash(glow, c));
  const limb = (a: [number, number, number], b: [number, number, number], r0: number, r1: number, c: number) => add({ k: "limb", from: [a[0], a[1], g + a[2]], to: [b[0], b[1], g + b[2]], r0, r1, c, dark: true, neon: lit(c) });
  /** A turned heap of sand: [height, radius] from the ground up. */
  const heap = (x: number, y: number, prof: P[], c = DAMP) => add({ k: "lathe", x, y, prof: prof.map(([h, r]): P => [g + h, r]), tex: Tex.PLAIN, c, seed: Math.round(x + y), neon: lit(c) });
  const ball = (x: number, y: number, z: number, r: number, c = DAMP) => heap(x, y, [[z - r, r * 0.25], [z - r * 0.6, r * 0.8], [z, r], [z + r * 0.6, r * 0.8], [z + r, r * 0.15]], c);
  /** A head with its brow, nose and eyes turned to whoever looks. */
  const face = (x: number, y: number, z: number, r: number) => { ball(x, y, z, r, DRY); limb([x, y - r * 0.9, z + r * 0.25], [x, y - r * 1.3, z - r * 0.25], r * 0.14, r * 0.2, PALE); for (const e of [-0.4, 0.4]) limb([x + r * e, y - r * 0.9, z + r * 0.2], [x + r * e, y - r, z + r * 0.2], r * 0.14, r * 0.14, DARK); limb([x - r * 0.6, y - r * 0.85, z + r * 0.45], [x + r * 0.6, y - r * 0.85, z + r * 0.45], r * 0.12, r * 0.12, DAMP); };
  const block = (x: number, y: number, u: P, l: number, w: number, z0: number, z1: number, c = DAMP) => box(x, y, u, l, w, g + z0, g + z1, plain(c, c === DAMP ? DRY : c, { neon: lit(c) }));
  /** The mound a figure grows out of. */
  const mound = (x: number, y: number, r: number, h: number) => heap(x, y, [[-0.3, r * 1.15], [h * 0.45, r], [h * 0.8, r * 0.72], [h, r * 0.45]], DRY);
  /** A seated colossus; `hat`: a wizard's cone, a warrior's crest, a crown of points, a long beard. */
  const giant = (x: number, y: number, h: number, hat: "cone" | "crest" | "crown" | "beard" = "beard") => {
    mound(x, y, h * 0.4, h * 0.24); heap(x, y, [[h * 0.2, h * 0.22], [h * 0.42, h * 0.16], [h * 0.6, h * 0.24], [h * 0.68, h * 0.08]]); face(x, y - h * 0.05, h * 0.81, h * 0.14);
    for (const e of [-1, 1]) { limb([x + e * h * 0.23, y, h * 0.6], [x + e * h * 0.38, y - h * 0.14, h * 0.38], h * 0.07, h * 0.055, PALE); limb([x + e * h * 0.38, y - h * 0.14, h * 0.38], [x + e * h * 0.1, y - h * 0.32, h * 0.34], h * 0.055, h * 0.045, DRY); limb([x + e * h * 0.12, y - h * 0.1, h * 0.26], [x + e * h * 0.3, y - h * 0.42, h * 0.12], h * 0.085, h * 0.06, DAMP); }
    if (hat === "cone") { heap(x, y, [[h * 0.91, h * 0.2], [h * 0.95, h * 0.12], [h * 1.28, 0.05]], PALE); }
    if (hat === "crest") for (let k = 0; k < 7; k++) { const a = -1.3 + k * 0.43; limb([x, y, h * 0.9], [x + Math.sin(a) * h * 0.24, y, h * 0.9 + Math.cos(a) * h * 0.26], h * 0.045, h * 0.012, k % 2 ? PALE : DARK); }
    if (hat === "crown") { heap(x, y, [[h * 0.92, h * 0.13], [h * 0.99, h * 0.13]], PALE); for (let k = 0; k < 6; k++) { const a = k * 1.047; limb([x + Math.cos(a) * h * 0.12, y + Math.sin(a) * h * 0.12, h * 0.98], [x + Math.cos(a) * h * 0.15, y + Math.sin(a) * h * 0.15, h * 1.13], h * 0.032, 0.03, PALE); } }
    if (hat === "beard") for (const e of [-0.07, 0, 0.07]) limb([x + h * e, y - h * 0.17, h * 0.75], [x + h * e * 2, y - h * 0.27, h * (0.5 + Math.abs(e))], h * 0.05, h * 0.012, PALE);
  };
  /** A winged one: the two fans of feathers behind a figure. */
  const angel = (x: number, y: number, h: number) => { giant(x, y, h * 0.85, "crown"); for (const e of [-1, 1]) for (let k = 0; k < 6; k++) { const a = 0.25 + k * 0.22; limb([x + e * h * 0.12, y + h * 0.1, h * 0.55], [x + e * (h * 0.12 + Math.cos(a) * h * 0.6), y + h * 0.12, h * 0.4 + Math.sin(a) * h * 0.6], h * 0.08, h * 0.02, k % 2 ? PALE : DRY); } };
  /** Walls with battlements on a rock, slim towers with pointed caps, a keep. */
  const castle = (x: number, y: number, h: number) => {
    mound(x, y, h * 0.55, h * 0.3); block(x, y, [1, 0], h * 0.8, h * 0.6, h * 0.2, h * 0.45); block(x, y + h * 0.08, [1, 0], h * 0.36, h * 0.3, h * 0.45, h * 0.68, PALE);
    for (let e = -0.36; e <= 0.37; e += 0.12) block(x + e * h, y - h * 0.3, [1, 0], h * 0.06, h * 0.06, h * 0.45, h * 0.52, DRY);
    for (const [dx, dy, t, r] of [[0, 0.12, 1, 0.09], [-0.42, -0.26, 0.66, 0.08], [0.42, -0.26, 0.72, 0.08], [-0.4, 0.3, 0.82, 0.075], [0.4, 0.3, 0.76, 0.075]]) { const q: P = [x + dx * h, y + dy * h]; heap(...q, [[h * 0.2, h * r], [h * t * 0.76, h * r * 0.85]]); heap(...q, [[h * t * 0.76, h * r * 1.35], [h * t * 0.79, h * r * 1.35], [h * t * 0.79, h * r], [h * t * 1.12, 0.04]], PALE); block(q[0], q[1] - h * r * 0.92, [1, 0], 0.25, 0.2, h * t * 0.5, h * t * 0.64, DARK); }
    block(x, y - h * 0.31, [1, 0], h * 0.14, h * 0.06, h * 0.2, h * 0.38, DARK);
  };
  const spire = (x: number, y: number, h: number) => { heap(x, y, [[-0.2, h * 0.24], [h * 0.25, h * 0.17], [h * 0.45, h * 0.19], [h * 0.55, h * 0.1], [h * 0.75, h * 0.13], [h, 0.06]], DAMP); ball(x, y, h * 0.62, h * 0.1, DRY); };
  /** Laid in courses, with a pharaoh looking out of its front. */
  const pyramid = (x: number, y: number, a: number) => { const u: P = [0.966, 0.259]; for (let k = 0; k < 14; k++) { const w = a * (1 - k / 14.5); block(x, y, u, w, w, k * 0.45, (k + 1) * 0.45, k % 2 ? DRY : DAMP); } face(x - 0.3, y - a * 0.48, 2.5, 1.05); for (const e of [-1, 1]) limb([x - 0.3 + e * 0.9, y - a * 0.47, 3.1], [x - 0.3 + e * 1.8, y - a * 0.56, 0.5], 0.4, 0.55, PALE); };
  const tomb = (x: number, y: number) => { block(x, y, [1, 0], 9, 7, 0, 0.9, DRY); block(x, y, [1, 0], 4.6, 4, 0.9, 4.2); for (let k = -1.5; k <= 1.5; k += 1) { block(x + k, y - 2.05, [1, 0], 0.55, 0.1, 1.3, 2.7, DARK); ball(x + k, y - 2.05, 2.7, 0.28, DARK); } block(x, y - 2.1, [1, 0], 1.3, 0.14, 0.9, 3.3, DARK); heap(x, y, [[4.2, 1.5], [4.7, 1.5], [5.4, 1.95], [6.3, 1.6], [6.9, 0.7], [7.8, 0.06]]); for (const e of [-1.7, 1.7]) heap(x + e, y - 1.5, [[4.2, 0.6], [4.7, 0.65], [5.4, 0.06]], DRY); for (const e of [-4, 4]) for (const f of [-2.9, 2.9]) { heap(x + e, y + f, [[0.8, 0.45], [5.4, 0.3], [5.6, 0.55], [5.9, 0.3], [6.6, 0.45], [7.2, 0.05]]); } };
  /** A lion lying on a block that carries the name. */
  const lion = (x: number, y: number) => {
    const cell = 0.24, rise = cell / CP, text = "SANDLAND", l = (wide(text) + 3) * cell;
    box(x, y, [1, 0], 11, 4.6, g - 0.2, g + 2.5, plain(DARK, DRY, { sign: { text, colours: [0xf2dfb4], cell, rise, left: (11 - l) / 2 + cell * 1.5, up: 0.15 } }));
    limb([x - 3.2, y, 3.5], [x + 1.4, y - 0.2, 3.8], 1.3, 1.55, DRY); ball(x - 3.4, y, 3.5, 1.5, DRY);
    for (const e of [-1.3, 1.1]) limb([x + 2, y + e, 3], [x + 4.8, y + e - 0.6, 2.9], 0.55, 0.45, PALE);
    // the mane in ragged locks round the face, the broad muzzle before it
    ball(x + 2.1, y + 0.3, 5.4, 1.9); for (let k = 0; k < 11; k++) { const t = -0.7 + k * 0.45; limb([x + 2.3 + Math.cos(t) * 1.2, y - 0.7, 5.5 + Math.sin(t) * 1.2], [x + 2.3 + Math.cos(t) * 2.4, y - 0.4, 5.5 + Math.sin(t) * 2.4], 0.6, 0.12, k % 2 ? DAMP : DRY); }
    face(x + 2.3, y - 1.4, 5.5, 1.3); ball(x + 2.3, y - 2.6, 5, 0.55, PALE); ball(x + 2.3, y - 3.05, 5.2, 0.2, DARK); for (const e of [-0.9, 0.9]) ball(x + 2.3 + e, y - 1.2, 6.8, 0.4, PALE); limb([x - 4.2, y - 1, 2.8], [x - 1.6, y - 2.2, 2.7], 0.3, 0.3, DRY);
  };
  const temple = (x: number, y: number) => { block(x, y, [1, 0], 9.5, 5.5, 0, 0.8, DRY); block(x, y + 1, [1, 0], 7.4, 2.6, 0.8, 4.4, DARK); for (let k = -3.6; k <= 3.6; k += 1.44) heap(x + k, y - 1.3, [[0.8, 0.42], [1.1, 0.3], [4.1, 0.27], [4.4, 0.45]], PALE); block(x, y - 0.2, [1, 0], 9, 4, 4.4, 5.3); prism([[x - 4.6, y - 2.2], [x + 4.6, y - 2.2], [x + 4.6, y + 1.8], [x - 4.6, y + 1.8]], g + 5.3, g + 5.5, { roof: Roof.HIP, slope: 0.6, wc: DAMP, rc: DRY }); };
  const ship = (x: number, y: number, a: number, l: number) => {
    const u: P = [Math.cos(a), Math.sin(a)], n: P = [-u[1], u[0]], q = (t: number, e = 0): P => [x + u[0] * t + n[0] * e, y + u[1] * t + n[1] * e];
    mound(x, y, l * 0.3, 1);
    prism([q(-l * 0.42, -1.3), q(l * 0.2, -1.5), q(l * 0.5, 0), q(l * 0.2, 1.5), q(-l * 0.42, 1.3)], g + 0.4, g + 2.2, plain(DAMP, DARK, { wall: Wall.PLAIN }));
    for (const e of [-1, 1]) { limb([...q(e * l * 0.4), 2], [...q(e * l * 0.56), 4.6], 0.6, 0.3, DRY); ball(...q(e * l * 0.57), 4.9, 0.55, DRY); }
    for (let t = -l * 0.3; t <= l * 0.25; t += 1.5) ball(...q(t, -1.5), 1.8, 0.55, PALE);
    limb([...q(0), 2], [...q(0), 6.4], 0.25, 0.18, DARK); for (const [t, z] of [[0, 5.4], [0.5, 4.4], [-0.5, 3.6]]) limb([...q(-2 + t), z], [...q(2 + t), z + 0.3], 0.3, 0.3, PALE);
    face(...q(0.6, -0.4), 3, 0.75);
  };
  /** A dragon's back going in and out of the sand, its head reared at the end. */
  const dragon = (a: P, b: P) => { const u: P = [b[0] - a[0], b[1] - a[1]], d = Math.hypot(...u), n: P = [-u[1] / d, u[0] / d]; let last: [number, number, number] | null = null; for (let k = 0; k <= 26; k++) { const t = k / 26, w = Math.sin(t * 12) * 1.6, x = a[0] + u[0] * t + n[0] * w, y = a[1] + u[1] * t + n[1] * w, z = 0.7 + Math.max(0, Math.sin(t * 16)) * 1.3, r = 0.35 + Math.sin(Math.min(1, t * 1.2) * 2.6) * 0.75; if (last) limb(last, [x, y, z], r, r, k % 2 ? DAMP : DRY); if (k % 2) limb([x, y, z + r * 0.6], [x, y, z + r + 0.7], 0.22, 0.04, PALE); last = [x, y, z]; } const [x, y] = b; limb(last!, [x, y, 3.8], 0.7, 0.55, DAMP); ball(x, y, 4.2, 1, DRY); limb([x, y, 4.1], [x + (u[0] / d) * 2, y + (u[1] / d) * 2, 3.6], 0.6, 0.25, DRY); for (const e of [-0.6, 0.6]) { limb([x + n[0] * e, y + n[1] * e, 4.8], [x + n[0] * e * 2.2, y + n[1] * e * 2.2, 6], 0.24, 0.04, PALE); ball(x + n[0] * e, y + n[1] * e - 0.6, 4.5, 0.22, DARK); } };
  const ram = (x: number, y: number) => { mound(x, y, 2.6, 2.2); face(x, y - 0.4, 3.9, 1.6); for (const e of [-1, 1]) { let last: [number, number, number] = [x + e * 1, y, 5]; for (let k = 1; k <= 9; k++) { const a = k * 0.62, r = 1.7 - k * 0.13, p: [number, number, number] = [x + e * (1.3 + Math.sin(a) * r * 0.7), y - 0.1 * k, 4.2 + Math.cos(a) * r]; limb(last, p, 0.55 - k * 0.045, 0.5 - k * 0.045, k % 2 ? PALE : DRY); last = p; } } };
  /** A carved slab standing on edge: a relief seen from the front. */
  const slab = (x: number, y: number, w: number, h: number, seed: number) => { mound(x, y, w * 0.4, 0.8); block(x, y, [0.97, 0.25], w, 1, 0, h * 0.75, DRY); ball(x, y, h * 0.75, w * 0.3, DRY); face(x, y - 0.5, h * 0.62, w * 0.16); for (let k = 0; k < 7; k++) ball(x + (hash(seed, k, 4601) - 0.5) * w * 0.8, y - 0.55, 0.6 + hash(seed, k, 4602) * h * 0.4, 0.35 + hash(seed, k, 4603) * 0.4, k % 2 ? DAMP : PALE); };

  // ---- the great pieces, where the picture from above has their shadows
  const pieces = [
    () => lion(10481, 1411), () => pyramid(10449, 1448, 9), () => tomb(10434.5, 1454), () => temple(10423, 1475.5),
    () => angel(10437.5, 1473, 6.5), () => castle(10429.5, 1466, 7), () => ship(10419, 1454.5, -1.05, 10), () => ship(10440, 1411, -0.98, 11),
    () => giant(10442, 1463.5, 6.8, "cone"), () => ram(10461, 1455.5), () => slab(10468, 1443.5, 5, 5.6, 1), () => castle(10458.5, 1439, 6),
    () => giant(10438.5, 1442.5, 5, "crest"), () => angel(10425.5, 1439.5, 5.5), () => castle(10445.5, 1434, 7.6), () => slab(10458.5, 1428.5, 4.4, 5, 2),
    () => giant(10467.5, 1426.5, 5.6, "cone"), () => tomb(10478, 1431.5), () => giant(10434.5, 1426, 7.6, "crown"), () => ram(10441, 1423),
    () => angel(10452.5, 1422, 7.6), () => slab(10479.5, 1420.5, 4.6, 5.4, 3), () => giant(10471, 1413, 6, "crest"), () => castle(10460.5, 1411.5, 6.4),
    () => spire(10492, 1415.5, 7), () => slab(10456.5, 1401.5, 4, 4.6, 4), () => ram(10451.5, 1394), () => giant(10450.5, 1387.5, 4, "cone"),
    () => dragon([10480, 1406], [10462, 1394]), () => dragon([10430, 1446], [10437, 1434]),
  ];
  for (const [i, make] of pieces.entries()) { glow = HUES[i % HUES.length]; make(); }
  glow = undefined;
  // the long frieze under the eastern wall, the low walls of a sunken city
  for (let k = 0; k <= 30; k++) { const t = k / 30, x = 10473 + t * 21, y = 1458.5 - t * 40, h = 1 + hash(k, 4610) * 1.6; block(x, y, [0.46, -0.89], 1.5, 1.6, -0.2, h, DRY); if (k % 2) ball(x - 0.8, y - 0.3, h, 0.55, DAMP); }
  for (let k = 0; k < 12; k++) { const x = 10437 + (k % 4) * 2.6 + Math.floor(k / 4) * 3, y = 1420 - (k % 4) * 3.6 + Math.floor(k / 4) * 1.2; block(x, y, [0.89, 0.46], 2.2, 1.1, -0.2, 0.8 + hash(k, 4611) * 2.2); if (k % 3 === 0) spire(x, y, 3.6); }
  // the row of small spires along the western wall
  for (let t = 0.04, k = 0; t < 0.98; t += 0.058, k++) spire(10401 + t * 49, 1468.5 - t * 85, 2.6 + hash(k, 4612) * 2);

  // ---- ropes on stakes round the pieces, the flags of cloth
  for (const [x, y, r] of [[10449, 1448, 7], [10481, 1411, 7.4], [10434.5, 1454, 6.5], [10452.5, 1422, 5], [10445.5, 1434, 5], [10434.5, 1426, 5], [10423, 1475.5, 6.5]]) for (let k = 0; k < 12; k++) { const a = k * 0.5236, b = a + 0.5236, p: P = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85]; rod(p, g, p, g + 0.9, 0.09, 0x8a6a48); rod(p, g + 0.8, [x + Math.cos(b) * r, y + Math.sin(b) * r * 0.85], g + 0.8, 0.035, 0xf4f1ea); }
  for (const [x, y] of [[10427, 1462], [10455, 1446], [10446, 1418], [10474, 1438]] as P[]) { rod([x, y], g, [x, y], g + 6, 0.08, 0xd9dcdb); box(x + 0.7, y, [1, 0], 1.3, 0.08, g + 2.4, g + 6, plain(0xf1ebdd, 0xf1ebdd, { airy: true })); }

  // ---- the wall of the yard, dark, with white boards above; the festival's name to the beach
  for (let i = 0; i < YARD.length; i++) {
    const a = YARD[i], b = YARD[(i + 1) % YARD.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    // a gap for the gate in the northern side
    walk([a, b], 2, 1, (x, y, dx, dy) => { if (i === 3 && Math.hypot(x - 10430.5, y - 1495.5) < 4) return; box(x, y, [dx, dy], 2.05, 0.35, g - 0.4, g + 2.7, plain(0x4a4340, 0x5a524d)); });
    for (let t = 2; t + 3 < d; t += 4.4) box(a[0] + u[0] * (t + 1.5) + u[1] * 0.2, a[1] + u[1] * (t + 1.5) - u[0] * 0.2, u, 3.4, 0.12, g + 2.75, g + 3.7, plain(0xf4f1ea, 0xf4f1ea, { airy: true }));
  }
  { const a = YARD[1], b = YARD[2], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], cell = 0.33, rise = cell / CP, text = "SAND SCULPTURE FESTIVAL", l = (wide(text) + 4) * cell;
    box(a[0] + u[0] * d / 2 + u[1] * 0.3, a[1] + u[1] * d / 2 - u[0] * 0.3, u, l, 0.15, g + 0.1, g + 0.1 + rise * 6.4, plain(0x4a4340, 0x5a524d, { sign: { text, colours: [0xe8d8b8], cell, rise, left: cell * 2, up: rise * 0.7 }, bright: true })); }

  // ---- the gate: a castle of pale brick with a round arch, the sail over the way in
  { const c: P = [10430.5, 1495.5], u: P = [0.884, 0.467];
    for (const e of [-3.8, 3.8]) { const q: P = [c[0] + u[0] * e, c[1] + u[1] * e]; box(...q, u, 2.4, 2.4, g - 0.3, g + 6, { wall: Wall.STONE, wc: 0xcdb08a, rc: 0xbfa27e, roof: Roof.FLAT }); for (const i of [-0.9, 0.9]) for (const j of [-0.9, 0.9]) box(q[0] + u[0] * i - u[1] * j, q[1] + u[1] * i + u[0] * j, u, 0.6, 0.6, g + 6, g + 6.7, plain(0xcdb08a)); }
    for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI, e = -Math.cos(a) * 2.7; box(c[0] + u[0] * e, c[1] + u[1] * e, u, 0.9, 1.2, g + 2.8 + Math.sin(a) * 2.2, g + 3.7 + Math.sin(a) * 2.2, plain(0xbd9c74, 0xcdb08a)); }
  }
  prism([[10430, 1484], [10447, 1491], [10444, 1500], [10433, 1493]], g + 4.2, g + 4.35, { roof: Roof.PLAIN, wc: 0xd9b476, rc: 0xe3c286, airy: true });
  for (const q of [[10430, 1484], [10447, 1491], [10444, 1500], [10433, 1493]] as P[]) rod(q, g, q, g + 4.3, 0.11, 0x8a8a86);

  // ---- the north corner: the workshop under red sheet, white cabins, the café tent, the walled court of the shop
  prism([[10452.3, 1496.4], [10456.3, 1497.9], [10466, 1479], [10462, 1477.4]], g - 0.3, g + 3.2, { wall: Wall.PLAIN, wc: 0xd9d3c6, rc: 0xa8524a, roof: Roof.METAL });
  for (const [x, y] of [[10443, 1498], [10447.6, 1500]] as P[]) box(x, y, [0.47, -0.88], 4.4, 3, g - 0.2, g + 2.8, { wall: Wall.RIBBON, wc: 0xf6f4ee, rc: 0xfbfaf6, roof: Roof.FLAT, floor: 2.8 });
  { const p: P[] = [[10441.5, 1482], [10450.8, 1486.5], [10454, 1480], [10445, 1475.4]]; for (const q of p) rod(q, g, q, g + 3, 0.12, 0xd9d3c6); prism(p, g + 3, g + 3.2, { roof: Roof.HIP, slope: 0.25, wc: 0xf1ece0, rc: 0xf6f2e8, airy: true }); for (let k = 0; k < 6; k++) s.table([10444 + (k % 3) * 3, 1481 - Math.floor(k / 3) * 3], 0xf4f4f0, k, 0x5b4636); s.parasol([10452, 1485], 0xc8463a, 1.6); }
  { const p: P[] = [[10447, 1472], [10451.5, 1462], [10460.5, 1466], [10456, 1476]]; walk([...p, p[0]], 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.05, 0.5, g - 0.3, g + 2.6, plain(0xd9c6a4, 0xf4f1ea))); box(10454, 1468.5, [0.41, -0.91], 6, 4.6, g, g + 3, { wall: Wall.RIBBON, wc: 0xf6f4ee, rc: 0xc8ccd0, roof: Roof.METAL, floor: 3 }); }

  // ---- visitors, floodlight poles, the coloured lamps sunk in the sand before the pieces
  for (let k = 0; k < 70; k++) { const x = 10400 + hash(k, 4620) * 98, y = 1384 + hash(k, 4621) * 115; if (inside(YARD, x, y) && s.clear(x, y, 0.8)) person(x, y, 46000 + k); }
  for (const [x, y] of [[10405, 1474], [10447, 1503], [10497, 1414], [10450, 1383], [10468, 1466], [10421, 1438]] as P[]) lamp([x, y], 6.5);
  for (const [i, [x, y]] of [[10449, 1442], [10484, 1408], [10434.5, 1449.5], [10423, 1471], [10437.5, 1469], [10429.5, 1462], [10419, 1450], [10442, 1459], [10461, 1451], [10468, 1440], [10458.5, 1435], [10438.5, 1438], [10425.5, 1435], [10445.5, 1430], [10467.5, 1422], [10478, 1427], [10434.5, 1421], [10452.5, 1417], [10471, 1408], [10460.5, 1407], [10440, 1406], [10471, 1397], [10451.5, 1390], [10456.5, 1398]].entries()) { const hue = pick(HUES, hash(i, 4630)); for (const e of [-1.6, 1.6]) box(x + e, y - 0.6, [1, 0], 0.7, 0.5, g, g + 0.35, plain(0x5b5248, 0x6d6258, { neon: hue })); }
  // cars at the kerb by the road
  for (let k = 0; k < 8; k++) if (hash(k, 4640) < 0.75) car(10394 + k * 5.4, 1503.5 + k * 3.2, [0.86, 0.51], 46500 + k);
}

export const sandland: Resort = {
  name: "Sandland",
  zone: [[10388, 1477], [10420, 1501], [10440, 1514], [10456, 1512], [10508, 1413], [10449, 1372], [10437, 1387]],
  ground(gr) {
    gr.paint(this.zone, C.DUNE);
    gr.paint(YARD, C.SAND);
    // the walks trodden between the pieces
    gr.way([[10430.5, 1495], [10440, 1482], [10446, 1464], [10455, 1448], [10462, 1434], [10474, 1423], [10488, 1420]], 3.2, C.SHINGLE);
    gr.way([[10446, 1464], [10430, 1459], [10418, 1466], [10405, 1470]], 2.6, C.SHINGLE);
    gr.way([[10462, 1434], [10450, 1428], [10440, 1416], [10446, 1400], [10458, 1390], [10468, 1403], [10474, 1423]], 2.6, C.SHINGLE);
    gr.way([[10430.5, 1496], [10427, 1508], [10420, 1516]], 3, C.PAVE);
  },
  shapes,
  tree: () => null,
};
