// Innvista Hotels Belek (until 2017 Vera Verde Resort; Beşgöz Caddesi 8), the hotel south of Tropic Lagoon: pale pink five-storey blocks in an X
// under light grey roofs with rows of white chimney caps, two square towers, the tall east block with its lookout; the single-storey restaurants with
// white columns; in the north the water park (bent pool, pirate playground, slide tower), the round children's pool and the amphitheatre with its red and
// white bar tower; three pools with islands and a white bridge in the south; the white gate with its dome, the forecourt with the two horses.
// Measured off the satellite pictures of 2026 (roofs lie about half their height north of their feet) and, for the water park, off the hotel's own drone
// photograph from straight above; looks from the hotel's gallery (innvistahotel.com, renovation of 2023 and later).
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import { CP, type P, PPM } from "../geo.ts";
import { area, centroid, disc, hash, inside, offset, walk } from "../grid.ts";
import { arc, curve, left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

const PINK = 0xf6d5c8, WHITE = 0xf6f3ee, SLATE = 0xcac7c4, THATCH = 0x93785c, TURQ = 0x3fb6c6, WARM = 0xffc36a;
/** What the facades shine back of the lamps below them by night, and what comes through the glass of the ground floors. */
const FLOOD = 0x60381c, HALL = 0x7a5426, FLOODLIT = 0x8a8078;
const RISE = 3.1;
/** Along the south-west arm. */
const SW: P = [0.545, 0.839];
/** Along the north-east wing. */
const NE: P = [0.511, 0.86];

/** The water park's bent pool, from the lobe with the curved steps in the west round to the landing lanes under the slides. */
const BENT: P[] = curve([[23618.5, 12149.5], [23616.3, 12153], [23617.8, 12157.5], [23621, 12161.5], [23626, 12164.6], [23632, 12166], [23640, 12165], [23646, 12162], [23651, 12158], [23654.5, 12152.5], [23657.5, 12146], [23661.8, 12137.5], [23656, 12135], [23653, 12139.5], [23651, 12144], [23649, 12149], [23646, 12153.5], [23641, 12157.5], [23635, 12159.6], [23630, 12159], [23628, 12155.5], [23627, 12149.5], [23624, 12147.3], [23620.5, 12147.4]], 3);
/** The shallow pool of the pirate playground: a square with rounded corners, stood on one of them. */
const SPLASH: P[] = curve([[23622.8, 12142.5], [23627, 12148.5], [23632.6, 12156], [23636, 12156.3], [23642, 12153.5], [23645.6, 12149.5], [23650.8, 12135.2], [23650, 12132], [23640.8, 12125], [23638, 12125], [23628, 12134], [23623, 12140]], 3);
const ROUND: P = [23610.7, 12136.4];
/** South: the kidney-shaped main pool; the long bent one with a bay for the round baby pool and one for the half-moon. */
const MAIN: P[] = curve([[23608, 12047.5], [23613.5, 12051], [23622, 12053.3], [23629, 12055.6], [23634, 12054.5], [23638, 12050.5], [23638.8, 12045], [23636.8, 12040], [23632, 12036.8], [23624.8, 12037], [23617.3, 12038.6], [23612, 12044.4]], 3);
const LAGOON: P[] = curve([[23600.2, 12026], [23605, 12028.4], [23610.4, 12028], [23609.6, 12023.5], [23612, 12019.8], [23617, 12017.2], [23626, 12016.4], [23634, 12017], [23640, 12020], [23642.5, 12023.5], [23645, 12026.2], [23649.6, 12025], [23649.2, 12019], [23645.8, 12013.6], [23638, 12011], [23625, 12011.2], [23613, 12012], [23606, 12014.6], [23601, 12020]], 3);
const HALF: P[] = curve([[23626, 12029], [23632, 12029.3], [23638.8, 12028.8], [23637.8, 12024.5], [23634.8, 12021.6], [23630.5, 12021.6], [23627, 12024.6]], 3);
const BABY: P = [23616.8, 12023.8];
/** The park of the slides' tower east of the bent pool: where the four slides start and end. */
const LANES: P[] = [[23655.5, 12134.8], [23662, 12137.8], [23658.5, 12145], [23652.5, 12141.6]];

/** A row of dark panes along a facade, `a` to `b` with the open air on its right, their sills at the floor heights `levels`; some are lit at night. */
function windows(s: Stage, a: P, b: P, levels: number[], bay = 3.4, w = 1.35, tall = 2.2) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / bay));
  if (u[0] <= 0.02) return;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * (l / n), x = a[0] + u[0] * t + u[1] * 0.08, y = a[1] + u[1] * t - u[0] * 0.08, z = s.heightAt(x, y);
    for (const h of levels) {
      s.box(x, y, u, w + 0.36, 0.1, z + h + 0.2, z + h + 0.3 + tall, plain(WHITE, WHITE, { airy: true }));
      s.box(x + u[1] * 0.08, y - u[0] * 0.08, u, w, 0.1, z + h + 0.3, z + h + 0.15 + tall, plain(0x5a7080, 0x5a7080, { airy: true, neon: hash(Math.round(x * 3 + y * 5), Math.round(h), 2341) < 0.34 ? 0xffd48a : undefined }));
    }
  }
}
/** White balconies with their rails before those doors. */
function balconies(s: Stage, a: P, b: P, levels: number[], bay = 3.4, deep = 0.6) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / bay)), w = (l / n) * 0.62, o: P = [u[1], -u[0]];
  if (u[0] <= 0.02) return;
  windows(s, a, b, levels, bay);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * (l / n), x = a[0] + u[0] * t, y = a[1] + u[1] * t, z = s.heightAt(x, y);
    for (const h of levels) {
      s.box(x + o[0] * deep * 0.5, y + o[1] * deep * 0.5, u, w, deep, z + h - 0.05, z + h + 0.3, plain(WHITE, WHITE, { airy: true, bright: true }));
      s.box(x + o[0] * deep, y + o[1] * deep, u, w, 0.12, z + h + 0.95, z + h + 1.15, plain(0xf4f6f6, 0xf4f6f6, { airy: true }));
      for (const e of [-0.5, 0, 0.5]) s.box(x + u[0] * e * (w - 0.16) + o[0] * deep, y + u[1] * e * (w - 0.16) + o[1] * deep, u, 0.16, 0.12, z + h + 0.3, z + h + 0.95, plain(0xf4f6f6, 0xf4f6f6, { airy: true }));
    }
  }
}
/** A band of warm light under an eave, by night only to be told from the white trim. */
function glow(s: Stage, a: P, b: P, h: number, out = 0.15) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u[0] <= 0.02) return;
  const x = (a[0] + b[0]) / 2 + u[1] * out, y = (a[1] + b[1]) / 2 - u[0] * out, z = s.heightAt(x, y);
  s.box(x, y, u, l, 0.25, z + h - 0.3, z + h, plain(WHITE, WHITE, { neon: WARM, airy: true }));
}
/** A square white chimney under its little pyramid, as they stand in pairs along every ridge. */
function cap(s: Stage, q: P, z: number, u: P = [1, 0]) {
  s.box(...q, u, 0.95, 0.95, z - 0.9, z + 0.9, plain(WHITE));
  s.box(...q, u, 1.45, 1.45, z + 0.9, z + 1.05, { roof: Roof.HIP, slope: 0.75, wc: WHITE, rc: 0xe4e2dc });
}
/** A roof with two slopes over a rectangle about `at`, its ridge along `u`; its ends are pink gables. */
function gable(s: Stage, at: P, u: P, l: number, w: number, eave: number, slope: number) {
  const n = left(u), half = w / 2 + 0.55, z = s.heightAt(...at), top = z + eave + half * slope, d = n[0] * at[0] + n[1] * at[1];
  for (const e of [-1, 1]) {
    const q = (a: number, b: number): P => [at[0] + u[0] * a + n[0] * b * e, at[1] + u[1] * a + n[1] * b * e];
    s.prism(ccw([q(-l / 2 - 0.4, 0), q(l / 2 + 0.4, 0), q(l / 2 + 0.4, half), q(-l / 2 - 0.4, half)]), z + eave - 0.25, top, { roof: Roof.SEAM, wall: Wall.PLAIN, wc: PINK, rc: SLATE, plane: [-e * slope * n[0], -e * slope * n[1], z + eave + half * slope + e * slope * d], bright: true, airy: true });
    const a = q(-l / 2 - 0.4, half), b = q(l / 2 + 0.4, half); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 0.8, 0.3, z + eave - 0.45, z + eave, plain(WHITE, WHITE, { airy: true }));
  }
  return top;
}
/** A hipped roof over a plan at `eave` above the ground, with a white board round it. Like all eaves here it casts no shadow of its own: a shadow is
 * taken from the ground up, and would darken the whole wall under an overhang. */
function hip(s: Stage, p: P[], eave: number, slope: number, rc = SLATE) {
  const q = ccw(p), z = s.heightAt(...centroid(q));
  s.prism(offset(q, 0.25), z + eave - 0.45, z + eave, { wc: WHITE, rc: WHITE, airy: true });
  s.prism(q, z + eave, z + eave + 0.25, { roof: Roof.HIP, slope, wc: WHITE, rc, airy: true });
}
/** The narrow strip of tiles over the fourth floor, along the facade from `a` to `b` (the open air on its right), its lower edge at `h`. */
function ledge(s: Stage, a: P, b: P, h: number) {
  const u = unit(a, b), o: P = [u[1], -u[0]], z = s.heightAt(...a), at = (q: P, d: number): P => [q[0] + o[0] * d, q[1] + o[1] * d], rise = 0.5;
  s.prism(ccw([at(a, 0.9), at(b, 0.9), at(b, -0.7), at(a, -0.7)]), z + h - 0.3, z + h + 1.6 * rise, { roof: Roof.SEAM, wc: WHITE, rc: SLATE, plane: [-o[0] * rise, -o[1] * rise, z + h + rise * (o[0] * a[0] + o[1] * a[1] + 0.9)], airy: true, bright: true });
}
/** A block of rooms: pink walls with rows of windows from the ground to `eave`. */
function rooms(s: Stage, p: P[], eave: number, from = 0) {
  const q = ccw(p), z = s.heightAt(...centroid(q));
  s.prism(q, z + from - 1, z + eave, { wc: PINK, rc: SLATE, neon: FLOOD });
}
/** The visible faces of a plan turned along the south-west arm: the one to the south-east and the one to the south-west. */
function faces(at: P, u: P, l: number, w: number): [P, P][] {
  const n = left(u), q = (a: number, b: number): P => [at[0] + u[0] * a + n[0] * b, at[1] + u[1] * a + n[1] * b];
  const c = ccw([q(-l / 2, -w / 2), q(l / 2, -w / 2), q(l / 2, w / 2), q(-l / 2, w / 2)]);
  return c.map((a, i): [P, P] => [a, c[(i + 1) % 4]]).filter(([a, b]) => b[0] - a[0] > 1);
}
/** One step of the X's lower arms: rooms, balconies on what faces south, a hipped roof. */
function step(s: Stage, at: P, u: P, l: number, w: number, eave: number) {
  const p = rect(at, u, l, w), floors = Math.floor((eave - 0.7) / RISE);
  rooms(s, p, eave);
  for (const [a, b] of faces(at, u, l, w)) { balconies(s, a, b, Array.from({ length: floors - 1 }, (_, k) => (k + 1) * RISE)); glow(s, a, b, eave - 0.5); }
  hip(s, offset(ccw(p), 0.5), eave, 0.42);
}
/** A single storey behind white columns: glass set back under a hipped roof that reaches out over it. */
function arcade(s: Stage, p: P[], h: number, roofRise = 0.3) {
  const q = ccw(p), z = s.heightAt(...centroid(q));
  s.prism(offset(q, -1.6), z - 1, z + h - 0.45, { wall: Wall.GLASS, wc: WHITE, rc: SLATE, neon: HALL });
  for (let i = 0; i < q.length; i++) walk([q[i], q[(i + 1) % q.length]], 3.6, 0.3, (x, y, dx, dy) => { if (dx > 0.02) { s.box(x, y, [dx, dy], 0.42, 0.42, z, z + h - 0.4, plain(WHITE)); s.box(x, y, [dx, dy], 0.8, 0.8, z + h - 0.9, z + h - 0.45, plain(WHITE)); } });
  for (let i = 0; i < q.length; i++) glow(s, q[i], q[(i + 1) % q.length], h - 0.45, 0.3);
  hip(s, q, h, roofRise);
}

/** The main house. */
function hotel(s: Stage) {
  const { prism, box, plain: flat, heightAt } = s, z = heightAt(23635, 12085);
  // north-west wing: five floors, its ridge north and south
  const nw: P = [23615.5, 12111.5], nwu: P = [0.017, 1];
  rooms(s, rect(nw, nwu, 31, 16.6), 16.2);
  gable(s, nw, nwu, 31, 16.6, 16.2, 0.34);
  for (let y = 12098.5; y < 12126; y += 6.7) for (const e of [-1.25, 1.25]) cap(s, [23615.5 + (y - 12111.5) * 0.017 + e, y], z + 19.4);
  // north-east wing, turned
  const ne: P = [23665.3, 12107], nea = faces(ne, NE, 34.5, 18);
  rooms(s, rect(ne, NE, 34.5, 18), 16.2);
  for (const [a, b] of nea) { balconies(s, a, b, [0, 1, 2, 3, 4].map(k => k * RISE)); glow(s, a, b, 15.6); }
  gable(s, ne, NE, 34.5, 18, 16.2, 0.34);
  for (let t = -13; t < 16; t += 6.7) for (const e of [-1.25, 1.25]) cap(s, [ne[0] + NE[0] * t + NE[1] * e, ne[1] + NE[1] * t - NE[0] * e], z + 19.6, NE);
  // the two metal flues at its far end
  for (const d of [0, 1.4]) s.turn(23678.5 - d * 0.8, 12122.5 + d, [[z + 16, 0.4], [z + 23.5, 0.4], [z + 23.6, 0.55], [z + 24, 0.55]], 0xb8c0c4, Tex.PLAIN);
  // the block between the towers: ground floor and two, a ledge, the top floor set back under two slopes
  const mid: P = [23635, 12090.3];
  rooms(s, rect(mid, [1, 0], 20, 13.6), 10.2);
  ledge(s, [23625.4, 12083.5], [23644.8, 12083.5], 9.7);
  rooms(s, rect([23635, 12091], [1, 0], 20, 12.6), 14.2, 10.2);
  gable(s, [23635, 12091], [1, 0], 20, 12.6, 14.2, 0.4);
  balconies(s, [23625.6, 12083.5], [23644.4, 12083.5], [RISE, 2 * RISE], 3.15);
  windows(s, [23625.6, 12084.7], [23644.4, 12084.7], [10.8], 2.4, 1.1, 1.7);
  glow(s, [23625, 12084.7], [23645, 12084.7], 14);
  for (const x of [23628.5, 23635, 23641.5]) cap(s, [x, 12091], z + 17);
  // the two square towers that hold it, their windows one above the other, a low pyramid with a wide eave on each
  for (const [cx, w] of [[23621.3, 8.6], [23649.1, 8.2]] as const) {
    const at: P = [cx, 12087.4];
    prism(rect(at, [1, 0], w, w), z - 1, z + 20.4, { wc: PINK, rc: SLATE, neon: FLOOD });
    for (const e of [-w / 2, w / 2]) box(cx + e, at[1] - w / 2, [1, 0], 0.5, 0.5, z, z + 20, flat(WHITE));
    for (let k = 1; k < 6; k++) { box(cx - 1.3, at[1] - w / 2 - 0.1, [1, 0], 1.3, 0.14, z + k * RISE + 0.6, z + k * RISE + 2.2, flat(WHITE)); box(cx - 1.3, at[1] - w / 2 - 0.2, [1, 0], 0.8, 0.14, z + k * RISE + 0.8, z + k * RISE + 2, flat(0x46586a, 0x46586a, { neon: hash(k, cx | 0, 31) < 0.3 ? 0xffd48a : undefined })); }
    box(...at, [1, 0], w + 0.4, w + 0.4, z + 19.2, z + 19.5, flat(WHITE, WHITE, { airy: true }));
    hip(s, rect(at, [1, 0], w + 1.6, w + 1.6), 20.6, 0.45);
    glow(s, [cx - w / 2 - 0.6, at[1] - w / 2 - 0.7], [cx + w / 2 + 0.6, at[1] - w / 2 - 0.7], 20.1);
  }
  // the low ring in front of it, to the courtyard, and the striped awning of its door
  arcade(s, [[23613, 12071.5], [23642, 12071.5], [23642, 12084], [23613, 12084]], 4.5);
  for (let k = 0; k < 8; k++) { const x = 23627.6 + k * 0.72; prism(ccw([[x, 12068], [x + 0.72, 12068], [x + 0.72, 12073], [x, 12073]]), z + 2.9, z + 4.3, { roof: Roof.SLAB, plane: [0, 0.24, z + 3 - 0.24 * 12068], wc: k & 1 ? 0xd9702c : 0x3f8f4f, rc: k & 1 ? 0xd9702c : 0x3f8f4f, airy: true }); }
  for (const x of [23627.8, 23630.5, 23633.2]) s.rod([x, 12068.2], z, [x, 12068.2], z + 3, 0.09, WHITE);
  // the steps of the south-west arm, rising to the west tower
  step(s, [23598.6, 12066], SW, 9, 11, 8.4);
  step(s, [23596, 12073.8], SW, 9, 9, 10.2);
  step(s, [23603.6, 12077.2], SW, 12, 12, 13.4);
  step(s, [23611.6, 12083.8], SW, 11, 12, 16.6);
  for (const [x, y, h] of [[23603, 12076, 16.4], [23605, 12078.6, 16.4], [23611, 12083, 19.6], [23613.3, 12085, 19.6], [23597, 12066, 10.8]]) cap(s, [x, y], z + h, SW);
  // and of the south-east one, between the east tower and the east block
  step(s, [23655.2, 12082], NE, 11, 11, 13.4);
  step(s, [23657, 12072], NE, 9, 10.5, 10.2);
  cap(s, [23654.2, 12081], z + 16.6, NE); cap(s, [23656.4, 12083.8], z + 16.6, NE);

  // the single storey in an L along the west arm: restaurants, the pool bar
  arcade(s, [[23567.5, 12073.5], [23585.5, 12101.5], [23596.5, 12096], [23578.5, 12068.5]], 4.6);
  arcade(s, [[23568, 12069], [23603.5, 12046.5], [23612.5, 12060], [23577, 12082]], 4.6);
  arcade(s, [[23604, 12046], [23622.5, 12074.5], [23612, 12081], [23593.5, 12052.5]], 4.6);
  s.board(23604.6, 12044.6, z + 2.4, "POOL BAR", 1, 0xf4f4ee, 0x2f5f45);
}

/** The tall block in the east: a glazed ground floor, four floors of white balconies, a ledge of roof, the top floor, rows of chimneys, the lookout at its west end. */
function eastBlock(s: Stage) {
  const { prism, box, turn, plain: flat, heightAt } = s, x0 = 23662, x1 = 23702, y0 = 12039, y1 = 12061, z = heightAt(23682, 12050), ym = (y0 + y1) / 2;
  const plan: P[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  prism(offset(plan, -0.9), z - 1, z + 4.1, { wall: Wall.GLASS, wc: WHITE, rc: SLATE, neon: HALL });
  for (let x = x0 + 0.4; x < x1; x += 5.65) box(x, y0 + 0.3, [1, 0], 0.6, 0.6, z, z + 4.1, flat(WHITE));
  box((x0 + x1) / 2, y0 + 0.15, [1, 0], x1 - x0, 0.3, z + 3, z + 4.1, flat(0xe9e6de));
  for (let x = x0 + 0.8; x < x1; x += 0.8) box(x, y0 - 0.05, [1, 0], 0.18, 0.1, z + 3.05, z + 4, flat(0xfaf8f2));
  prism(plan, z + 4.1, z + 16.5, { wc: PINK, rc: SLATE, neon: FLOOD });
  balconies(s, [x0 + 0.5, y0], [x1 - 0.5, y0], [4.1, 7.2, 10.3, 13.4], 3.5, 0.75);
  ledge(s, [x0 - 0.6, y0], [x1 + 0.6, y0], 16.3);
  const top = offset(plan, -0.7);
  prism(top, z + 16.5, z + 20.4, { wc: PINK, rc: SLATE, neon: FLOOD });
  windows(s, [x0 + 1.4, y0 + 0.7], [x1 - 1.4, y0 + 0.7], [16.9], 3.45, 1.7, 1.9);
  for (let x = x0 + 3.1; x < x1 - 2; x += 3.45) box(x, y0 + 0.35, [1, 0], 2.4, 0.5, z + 17.2, z + 17.75, flat(WHITE, WHITE, { airy: true }));
  glow(s, [x0, y0], [x1, y0], 16.3, 0.95); glow(s, [x0 + 0.7, y0 + 0.7], [x1 - 0.7, y0 + 0.7], 20.4, 0.1);
  hip(s, offset(plan, -0.3), 20.6, 0.32);
  for (const x of [23676.5, 23683.2, 23690, 23696.5]) for (const e of [-1.3, 1.3]) cap(s, [x + e * 0.3, ym + e], z + 24.2);
  // the white stair tower on its west face
  box(23661, 12048, [1, 0], 2.6, 6, z - 1, z + 17, flat(WHITE));
  for (let k = 0; k < 5; k++) box(23661, 12044.9, [1, 0], 1.7, 0.14, z + 2 + k * RISE, z + 3.8 + k * RISE, flat(0x46586a, WHITE, { neon: k & 1 ? 0xffd48a : undefined }));
  // the lookout
  const t: P = [23669.8, 12056.4], w = 8.4;
  prism(rect(t, [1, 0], w, w), z + 17, z + 31, { wc: PINK, rc: SLATE, neon: FLOOD });
  for (let k = 0; k < 5; k++) { const x = t[0] - 3.2 + k * 1.6; box(x, t[1] - w / 2 - 0.1, [1, 0], 1.1, 0.14, z + 27.8, z + 30.4, flat(WHITE)); box(x, t[1] - w / 2 - 0.2, [1, 0], 0.7, 0.14, z + 28, z + 30.2, flat(0x3d4c5c, 0x3d4c5c, { neon: k % 2 ? undefined : 0xffd48a })); }
  box(...t, [1, 0], w + 0.6, w + 0.6, z + 26, z + 26.3, flat(WHITE, WHITE, { airy: true }));
  for (let x = -w / 2; x <= w / 2; x += 1.05) box(t[0] + x, t[1] - w / 2 - 0.3, [1, 0], 0.14, 0.14, z + 26.3, z + 27.3, flat(0xf4f6f6, 0xf4f6f6, { airy: true }));
  hip(s, rect(t, [1, 0], w + 1.6, w + 1.6), 31.2, 0.42);
  turn(...t, [[z + 33.4, 0.12], [z + 36.6, 0.08]], 0x8d9498);
}

/** North of the east block: the indoor pool's flat white roof with its six-sided skylight, the low roofs between. */
function indoorPool(s: Stage) {
  const { prism, box, plain: flat, heightAt } = s, z = heightAt(23675, 12090);
  prism(ccw([[23664.6, 12087], [23687, 12086.6], [23678.6, 12110]]), z - 1, z + 4.4, { wc: WHITE, rc: 0xf0eee8 });
  const hex: P = [23674.2, 12094.3];
  prism(disc(...hex, 5, 6), z + 4.4, z + 4.9, { wc: 0x6d747c, rc: 0x66707a, roof: Roof.PYRAMID, slope: 0.25 });
  prism(disc(...hex, 2.9, 6), z + 5.4, z + 5.9, { roof: Roof.PYRAMID, slope: 0.35, wc: WHITE, rc: 0xe9ebea });
  for (let k = 0; k < 6; k++) { const a = k * 1.047; box(hex[0] + Math.cos(a) * 3.8, hex[1] + Math.sin(a) * 3.8, [Math.cos(a), Math.sin(a)], 2.4, 0.3, z + 4.9, z + 5.9, flat(WHITE)); }
  prism([[23665, 12061], [23689, 12061], [23689, 12075], [23665, 12075]], z - 1, z + 3.2, { wc: WHITE, rc: 0xd9d6ce });
  prism([[23665, 12075], [23688.6, 12075], [23688, 12086.6], [23665, 12086.6]], z - 1, z + 5.6, { wc: PINK, rc: 0xc4c2bd });
  prism(ccw([[23689, 12061], [23696, 12061.5], [23691.5, 12080], [23688.6, 12086], [23688.2, 12075]]), z - 1, z + 4, { wc: WHITE, rc: 0xf2f0ea });
  s.plant([[23666, 12063], [23687, 12063], [23687, 12073], [23666, 12073]], z + 3.2, 6, 4101);
}

/** The restaurant from the east block's end to the entrance, the portico with the name, its lantern. */
function entrance(s: Stage) {
  const { prism, box, turn, dome, plain: flat, heightAt } = s, z = heightAt(23658, 12027);
  arcade(s, [[23640.5, 12071], [23640.3, 12057], [23644, 12046], [23650.6, 12036], [23652.4, 12028], [23664, 12028], [23663.6, 12036.6], [23656.5, 12044], [23652.4, 12052], [23650.8, 12071]], 4.4, 0.36);
  // the lantern where its roofs meet
  for (const [x, y, h] of [[23650.4, 12049, 5.4], [23658.4, 12031.5, 5]] as const) { prism(rect([x, y], [1, 0], 3, 3), z + h - 1.4, z + h + 2.2, { wc: WHITE, rc: SLATE }); box(x, y - 1.55, [1, 0], 1.8, 0.14, z + h + 0.5, z + h + 1.7, flat(0x46586a, WHITE, { neon: 0xffd48a })); hip(s, rect([x, y], [1, 0], 4, 4), h + 2.4, 0.55); }
  // the portico: pairs of white columns, a broad beam, an arched gable with the name in gold on the facade, a small dome at each end
  const at: P = [23658.2, 12025.4], w = 12.4;
  prism(rect([at[0], at[1] + 1.6], [1, 0], w - 3, 2.6), z - 1, z + 4, { wall: Wall.GLASS, wc: WHITE, rc: WHITE });
  for (const e of [-1, 1]) for (const f of [0, 1.3]) { const x = at[0] + e * (w / 2 - 0.5 - f); turn(x, at[1] - 1.6, [[z, 0.42], [z + 0.7, 0.42], [z + 0.75, 0.3], [z + 4, 0.26], [z + 4.4, 0.44]], WHITE, Tex.FLUTES); }
  prism(rect([at[0], at[1]], [1, 0], w + 0.4, 4.4), z + 4.4, z + 5.5, { wc: WHITE, rc: 0xeceae4, airy: true, neon: FLOODLIT });
  for (let k = 0; k < 5; k++) box(at[0], at[1] - 2.05, [1, 0], 8.4 - k * k * 0.3, 0.3, z + 5.5 + k * 0.42, z + 5.92 + k * 0.42, flat(WHITE));
  box(at[0], at[1] - 2.35, [1, 0], (wide("INNVISTA") + 4) / PPM, 0.2, z + 5.55, z + 5.55 + 7 / PPM / CP, flat(WHITE, WHITE, { sign: { text: "INNVISTA", colours: [0x9a7320], cell: 1 / PPM, rise: 1 / PPM / CP, left: 2 / PPM, up: 1 / PPM / CP }, neon: 0xffdf9a, bright: true }));
  glow(s, [at[0] - w / 2, at[1] - 2.2], [at[0] + w / 2, at[1] - 2.2], 5.45, 0.1);
  for (const e of [-1, 1]) dome(at[0] + e * (w / 2 - 1), at[1] - 1, z + 5.5, 0.9, WHITE, Tex.PLAIN);
}

/** The white gate on the road: two waving canopies on pairs of columns, the gate house with the name between them, a dome and pinnacles. */
function gate(s: Stage) {
  const { prism, box, turn, dome, plain: flat, heightAt, person } = s, z = heightAt(23683, 12009), m = 23683.5, y = 12009;
  for (const e of [-1, 1]) {
    // the wing bellies to the road in its middle and draws back at both ends
    const xs = Array.from({ length: 9 }, (_, k) => m + e * (2.8 + (k / 8) * 13.4)), bow = (k: number) => Math.sin((k / 8) * Math.PI) * 1.4;
    const wing = ccw([...xs.map((x, k): P => [x, y - 1.7 - bow(k)]), ...xs.map((x, k): P => [x, y + 1.7 - bow(k) * 0.6]).reverse()]);
    prism(wing, z + 4.9, z + 6.1, { wc: WHITE, rc: 0xf0f2f2, airy: true, neon: FLOODLIT });
    prism(offset(wing, -0.6), z + 6.1, z + 6.5, { roof: Roof.SEAM, plane: [0, 0.2, z + 6.5 - 0.2 * (y + 1)], wc: WHITE, rc: 0xdfe6ea, airy: true });
    for (let k = 0; k < 8; k++) box((xs[k] + xs[k + 1]) / 2, y - 1.7 - (bow(k) + bow(k + 1)) / 2, unit([Math.min(xs[k], xs[k + 1]), y - bow(e > 0 ? k : k + 1)], [Math.max(xs[k], xs[k + 1]), y - bow(e > 0 ? k + 1 : k)]), 1.75, 0.2, z + 4.7, z + 4.95, flat(WHITE, WHITE, { neon: 0xffc8d8, airy: true }));
    for (const k of [1, 2, 6, 8]) for (const f of [-1.5, 1.2]) { const x = xs[k], cy = y + f - bow(k) * 0.9; box(x, cy, [1, 0], 1.3, 1.1, z, z + 0.8, flat(WHITE)); s.add({ k: "lathe", x, y: cy, prof: [[z + 0.8, 0.46], [z + 4.5, 0.4], [z + 4.9, 0.64]], tex: Tex.FLUTES, c: WHITE, seed: k, neon: FLOODLIT }); }
    for (const k of [0, 8]) { const x = xs[k], cy = y - bow(k) * 0.7; turn(x, cy, [[z + 6.1, 0.55], [z + 6.8, 0.5], [z + 7.2, 0.22], [z + 7.6, 0.34], [z + 8.6, 0.06]], WHITE); }
  }
  prism(rect([m, y - 1.2], [1, 0], 5.8, 4), z - 1, z + 6.3, { wc: WHITE, rc: 0xeeece6, neon: FLOODLIT });
  for (let k = 0; k < 4; k++) box(m - 1.8 + k * 1.2, y - 3.25, [1, 0], 0.9, 0.14, z + 1.1, z + 2.4, flat(0x2e3b47, 0x2e3b47, { neon: 0xffd48a }));
  box(m, y - 3.3, [1, 0], (wide("INNVISTA") + 3) / PPM, 0.14, z + 3.1, z + 3.1 + 7 / PPM / CP, flat(WHITE, WHITE, { sign: { text: "INNVISTA", colours: [0x1d3b5a], cell: 1 / PPM, rise: 1 / PPM / CP, left: 1.5 / PPM, up: 1 / PPM / CP }, neon: 0xbfe2ff, bright: true }));
  dome(m, y - 0.8, z + 6.3, 1.9, WHITE, Tex.PLAIN);
  // the barriers, the bollards, a guard
  for (const e of [-1, 1]) { box(m + e * 7, y - 2.6, [1, 0], 5.6, 0.16, z + 0.9, z + 1.1, flat(0xd23b2e, 0xf4f4f0, { airy: true })); for (let k = 0; k < 4; k++) turn(m + e * (4.2 + k * 1.9), y - 3.6, [[z, 0.14], [z + 0.8, 0.14]], 0xc7302b); }
  person(m - 4, y - 3, 4111);
}

/** A rearing white horse on its hind legs, looking along `u`. */
function horse(s: Stage, q: P, u: P, z: number) {
  const k = 1.55, at = (a: number, h: number, side = 0): P3 => [q[0] + (u[0] * a - u[1] * side) * k, q[1] + (u[1] * a + u[0] * side) * k, z + 0.7 + h * k];
  const bar = (a: P3, b: P3, r0: number, r1 = r0) => s.add({ k: "limb", from: a, to: b, r0: r0 * k, r1: r1 * k, c: 0xfaf8f4 });
  s.box(...q, u, 2.6, 1.7, z, z + 0.7, plain(0xcfc9bd, 0xe4ded2));
  for (const e of [-0.25, 0.25]) { bar(at(-0.45, 0, e), at(-0.2, 0.75, e), 0.12); bar(at(-0.2, 0.75, e), at(-0.45, 1.35, e), 0.17, 0.28); }
  // the body stands steeply up from the haunches, the neck over it, the forelegs folding in the air
  bar(at(-0.45, 1.4), at(0.2, 2.6), 0.42, 0.44); bar(at(0.2, 2.6), at(0.35, 3.55), 0.3, 0.17); bar(at(0.35, 3.55), at(0.95, 3.25), 0.2, 0.11);
  for (const [e, h] of [[-0.25, 2.2], [0.25, 2.8]]) { bar(at(0.3, 2.4, e), at(1.1, h, e), 0.13, 0.09); bar(at(1.1, h, e), at(1, h - 0.7, e), 0.08); }
  bar(at(-0.7, 1.55), at(-1.15, 0.4), 0.2, 0.08); bar(at(0.05, 2.9), at(0.2, 3.7), 0.1, 0.14);
}

/** The bar tower of the amphitheatre: white and red, eight-sided, three floors, a railed gallery, a sharp white roof with flags round it. */
function barTower(s: Stage, q: P) {
  const { prism, box, turn, plain: flat, heightAt } = s, z = heightAt(...q), ring = (r: number) => disc(...q, r, 8), RED = 0xc9474a;
  prism(ring(3.6), z - 1, z + 3.4, { wc: WHITE, rc: WHITE });
  box(q[0], q[1] - 3.5, [1, 0], 2.2, 0.14, z, z + 2.6, flat(0x5a7482, WHITE, { neon: 0xffd48a }));
  prism(ring(3.9), z + 3.4, z + 3.7, { wc: WHITE, rc: 0xe9e4da, airy: true }); s.rail([...ring(3.8), ring(3.8)[0]], WHITE, 0.07);
  prism(ring(3), z + 3.7, z + 6.6, { wc: RED, rc: RED });
  prism(ring(3.25), z + 6.6, z + 9.4, { wall: Wall.GLASS, wc: WHITE, rc: WHITE });
  s.board(q[0], q[1] - 3.55, z + 5, "BAR", 1, 0x333a44, WHITE);
  prism(ring(3.7), z + 9.4, z + 9.7, { wc: WHITE, rc: 0xe9e4da, airy: true });
  for (const [x, y] of ring(3.6)) s.rod([x, y], z + 9.7, [x, y], z + 10.8, 0.08, WHITE);
  for (let k = 0; k < 8; k++) { const a = ring(3.6)[k], b = ring(3.6)[(k + 1) % 8]; s.rod(a, z + 10.7, b, z + 10.7, 0.07, WHITE); }
  prism(ring(1.9), z + 9.7, z + 12.4, { wc: RED, rc: RED });
  turn(...q, [[z + 12.4, 2.4], [z + 12.7, 2.3], [z + 16.8, 0.12], [z + 18, 0.08]], WHITE);
  turn(...q, [[z + 18, 0.3], [z + 18.4, 0.1]], RED);
  for (const [k, c] of [0xd23b2e, 0x2f5f9e, 0xf0c33c, 0x3a7a46, 0xd23b2e].entries()) { const a = -2.9 + k * 0.7, x = q[0] + Math.cos(a) * 3.6, y = q[1] + Math.sin(a) * 3.6; s.rod([x, y], z + 9.7, [x, y], z + 12.4, 0.06, 0xd9dcdb); box(x + 0.6, y, [1, 0], 1.1, 0.08, z + 11.6, z + 12.4, flat(c, c, { airy: true })); }
}

/** The amphitheatre: the stage house with its green roof and the hotel's name, the raised terrace of tables before it, thatch and striped awnings along its edge. */
function amphi(s: Stage) {
  const { prism, box, turn, plain: flat, heightAt, table, rod } = s, z = heightAt(23585, 12160);
  // the back of the house
  prism(ccw([[23562, 12170], [23565, 12175.5], [23572, 12175.5], [23567, 12165]]), z - 1, z + 6, { wc: WHITE, rc: 0x70757a });
  // the stage: open to the south-east, black inside, a white frame with the name over it
  const front: [P, P] = [[23576.8, 12158.2], [23584.6, 12170.6]], u = unit(...front), back = (d: number, t: number): P => [front[0][0] + (front[1][0] - front[0][0]) * t - u[1] * d, front[0][1] + (front[1][1] - front[0][1]) * t + u[0] * d];
  prism(ccw([back(0, 0), back(0, 1), back(8, 1), back(8, 0)]), z - 1, z + 4.4, { wc: 0xd9d6ce, rc: 0x3b3a3c });
  prism(ccw([back(6.6, 0), back(6.6, 1), back(8.2, 1), back(8.2, 0)]), z + 4.4, z + 9, { wc: 0x26242a, rc: 0x56705f });
  for (const t of [0, 1]) { const a = back(0.4, t), b = back(7, t); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [-u[1], u[0]], 6.8, 0.7, z + 4.4, z + 9, flat(0x2a282e, 0x56705f)); }
  prism(ccw([back(0, -0.04), back(0, 1.04), back(8.4, 1.04), back(8.4, -0.04)]), z + 9, z + 9.5, { roof: Roof.METAL, wc: WHITE, rc: 0x587866 });
  box(...back(0, 0.5), u, 14.6, 0.5, z + 8.1, z + 9.7, flat(WHITE, WHITE, { sign: { text: "INNVISTA HOTELS", colours: [0x1d3b5a], cell: 0.9 / PPM, rise: 1 / PPM / CP, left: (14.6 - (wide("INNVISTA HOTELS") * 0.9) / PPM) / 2, up: 0.2 }, bright: true, neon: 0xdfeaff }));
  box(...back(5.8, 0.5), u, 6, 0.2, z + 5.2, z + 8, flat(0x8a2430, 0x8a2430, { neon: 0x9a3cc0 }));
  // the terrace: a floor above the ground, rooms under it, a white rail round its top
  const deck: P[] = ccw([[23578.6, 12155.5], [23585, 12170], [23591, 12171.5], [23596.5, 12165], [23594.8, 12158], [23598, 12153], [23593, 12148], [23583, 12146], [23579.5, 12149]]);
  prism(deck, z - 1, z + 3.4, { wall: Wall.GLASS, wc: WHITE, rc: 0xd4d1ca });
  s.rail([...deck, deck[0]], WHITE, 0.08);
  for (let j = 0; j < 7; j++) for (let k = 0; k < 4; k++) { const q: P = [23581.5 + j * 1.5 + k * 2.6 - 1, 12150 + j * 3 - k * 1.6]; if (inside(offset(deck, -1.2), ...q)) { turn(...q, [[z + 3.4, 0.14], [z + 4.1, 0.14], [z + 4.15, 0.75], [z + 4.3, 0.75]], 0xf4f1ea); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) box(q[0] + dx, q[1] + dy, [1, 0], 0.55, 0.55, z + 3.4, z + 4.2, flat(0x5a3f32)); if (hash(j, k, 4121) < 0.2) turn(q[0] + 1.3, q[1] - 0.8, [[z + 3.4, 0.28], [z + 4.7, 0.22], [z + 5, 0.28], [z + 5.2, 0.1]], k & 1 ? 0x2f5f9e : 0xd9482f); } }
  // the two thatched bars on the terrace
  for (const p of [[[23595.6, 12158.4], [23599.8, 12156.6], [23605, 12165.5], [23603.6, 12171.4], [23598.6, 12170.6]], [[23579.6, 12145.2], [23584, 12141.6], [23593.6, 12148.6], [23590.4, 12153.6], [23587, 12152.4]]] as P[][]) {
    const q = ccw(p);
    for (const [x, y] of q) rod([x, y], z, [x, y], z + 6, 0.14, 0x7a5a3c);
    prism(offset(q, 0.4), z + 5.8, z + 6.1, { roof: Roof.HIP, slope: 0.6, wc: 0x7d654c, rc: THATCH });
  }
  // striped awnings below them, over the terracotta
  for (const [a, b] of [[[23599.6, 12155.4], [23606.4, 12166.6]], [[23586, 12139.6], [23595.6, 12146.6]]] as [P, P][]) {
    const d = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [d[1], -d[0]];
    for (let k = 0; k * 1.15 < l - 0.5; k++) { const c = [0xe0662c, 0x4f9a4f, 0xf0c33c, 0x2f8fc0][k % 4], x = a[0] + d[0] * (k + 0.5) * 1.15, y = a[1] + d[1] * (k + 0.5) * 1.15, slope = 0.3; prism(rect([x - n[0] * 0.2, y - n[1] * 0.2], d, 1.16, 2.8), z + 2.6, z + 3.6, { roof: Roof.SLAB, plane: [-n[0] * slope, -n[1] * slope, z + 3.1 + slope * (n[0] * x + n[1] * y)], wc: c, rc: c, airy: true, bright: true }); }
  }
  // red carpeted stairs up both sides of the tower
  for (const e of [-1, 1]) for (let k = 0; k < 7; k++) { const x = 23596 + e * (8.2 - k * 0.7); box(x, 12150.6 + e * 3.6, [1, 0], 0.75, 2.2, z - 0.5, z + 0.45 * (k + 1), flat(0xc0504a, 0xc8584e)); }
  barTower(s, [23597.2, 12151.4]);
  // square white sunshades on the paving, the cafe tables under them
  for (const q of [[23604.6, 12153.4], [23602.8, 12145.8], [23607.6, 12168]] as P[]) {
    prism(rect(q, [0.94, -0.34], 4.8, 4.8), z + 2.7, z + 2.9, { roof: Roof.TENT, slope: 0.45, wc: 0xf4f1ea, rc: 0xf6f4ee });
    rod(q, z, q, z + 2.8, 0.1, 0xd9d6ce);
    for (const e of [-1.4, 1.4]) table([q[0] + e, q[1] - e * 0.3], 0xf4f1ea, 0.3, 0xe9e9e6);
  }
}

/** The children's playground west of the round pool: a climbing house, a roundabout, the flower bed inside its ring, an arch of bougainvillea. */
function playground(s: Stage) {
  const { box, turn, plain: flat, heightAt, rod, tree, add } = s, z = heightAt(23586, 12128);
  const house = (q: P, h: number, roof: number) => { for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + h + 1.6, 0.11, 0xf0c33c); box(...q, [1, 0], 2.3, 2.3, z + h, z + h + 0.25, flat(0x2f6fae)); box(...q, [1, 0], 2.6, 2.6, z + h + 1.6, z + h + 1.8, { roof: Roof.HIP, slope: 0.7, wc: roof, rc: roof }); };
  house([23585.4, 12128.6], 1.6, 0x2f6fae); house([23588.6, 12126.2], 1.4, 0xf0c33c);
  box(23587, 12127.4, [0.8, -0.6], 3, 1, z + 1.3, z + 1.55, flat(0x2f6fae));
  s.slide([[23589.6, 12126.2, 1.5], [23592, 12126, 0.7], [23593.8, 12126, 0.25]], 0xf0c33c, 1);
  s.slide([[23585.4, 12129.8, 1.7], [23586.6, 12131.8, 0.8], [23588.4, 12133, 0.25]], 0x2f8fc0, 0.9);
  turn(23587.6, 12122.6, [[z, 0.9], [z + 0.3, 0.9]], 0xf0c33c);
  // roundabout and swings
  const r: P = [23599.6, 12136.2];
  turn(...r, [[z, 1.7], [z + 0.25, 1.7]], 0xd9d3c6); for (let k = 0; k < 6; k++) { const a = k * 1.047; rod(r, z + 1.3, [r[0] + Math.cos(a) * 1.6, r[1] + Math.sin(a) * 1.6], z + 0.5, 0.12, [0xd9482f, 0x2f8f9a, 0x4f9a4f][k % 3]); }
  for (const x of [23594, 23597.4]) { rod([x, 12122.6], z, [x, 12123.4], z + 2.4, 0.11, 0x2f6fae); rod([x, 12124.2], z, [x, 12123.4], z + 2.4, 0.11, 0x2f6fae); }
  rod([23594, 12123.4], z + 2.4, [23597.4, 12123.4], z + 2.4, 0.12, 0xf0c33c);
  // the flower bed in its ring of bright pickets
  const bed: P = [23577.6, 12125.6];
  disc(...bed, 3, 26).forEach(([x, y], k) => box(x, y, [1, 0], 0.22, 0.22, z, z + 0.9, flat([0xd9482f, 0xf0c33c, 0x2f8fc0, 0x4f9a4f][k % 4])));
  for (let k = 0; k < 7; k++) { const a = k * 0.9; s.bush(bed[0] + Math.cos(a) * (k ? 1.6 : 0), bed[1] + Math.sin(a) * (k ? 1.6 : 0), 0.8, 4131 + k); }
  // the arch over the path, hung with pink flowers
  for (const dy of [0, 1.6]) { let was: [number, number] | null = null; for (let k = 0; k <= 10; k++) { const a = (k / 10) * Math.PI, x = 23579 - Math.cos(a) * 2.4, h = Math.sin(a) * 2.2 + 1.6; if (was) rod([was[0], 12133 + dy], z + was[1], [x, 12133 + dy], z + h, 0.1, 0x45505a); else rod([x, 12133 + dy], z, [x, 12133 + dy], z + h, 0.1, 0x45505a); was = [x, h]; if (k % 2 === 1) add({ k: "limb", from: [x - 0.4, 12133 + dy, z + h], to: [x + 0.4, 12133 + dy, z + h + 0.2], r0: 0.45, r1: 0.45, c: 0xd0508a }); } rod([23581.4, 12133 + dy], z, [23581.4, 12133 + dy], z + 1.6, 0.1, 0x45505a); }
  for (const [x, y] of [[23580.4, 12136.6], [23582, 12135], [23583.4, 12137.4]] as P[]) tree([x, y], 1.3, "cypress", Math.round(x * 3), 9);
}

/** The pirate playground in its shallow pool: round towers under blue umbrellas, a tall yellow one with the tipping bucket, slides in every colour. */
function pirates(s: Stage) {
  const k = parkKit(s), { box, turn, plain: flat, heightAt, rod, person, add } = s, z = heightAt(23637, 12140);
  const tower = (q: P, r: number, h: number, top: number) => {
    for (let j = 0; j < 6; j++) { const a = j * 1.047, x = q[0] + Math.cos(a) * r, y = q[1] + Math.sin(a) * r; rod([x, y], z, [x, y], z + h + 2, 0.12, 0xf0c33c); rod([x, y], z + h + 0.9, [q[0] + Math.cos(a + 1.047) * r, q[1] + Math.sin(a + 1.047) * r], z + h + 0.9, 0.08, 0x2f6fae); }
    turn(...q, [[z + h - 0.3, r * 1.08], [z + h, r * 1.08]], 0x2f6fae);
    turn(...q, [[z + 0.3, r * 0.5], [z + h - 0.3, r * 0.5]], 0x3b59b0);
    add({ k: "lathe", x: q[0], y: q[1], prof: [[z + h + 2, r * 1.3], [z + h + 2.4, r * 1.2], [z + h + 3.2, r * 0.6], [z + h + 3.5, 0.12]], tex: Tex.PLAIN, c: top, gores: [top, 0xe9eef8, top, top], seed: 4141 });
  };
  tower([23632.4, 12143.6], 1.8, 2.4, 0x2a4fb0);
  tower([23643.3, 12144.2], 1.8, 2.6, 0x2a4fb0);
  tower([23641.3, 12137.8], 1.7, 2.2, 0x2a4fb0);
  tower([23634, 12149.4], 1.5, 1.8, 0xe98fb0);
  // the middle one: yellow lattice up to the bucket
  const m: P = [23638, 12144.6];
  for (const e of [-1.5, 1.5]) for (const f of [-1.5, 1.5]) rod([m[0] + e, m[1] + f], z, [m[0] + e, m[1] + f], z + 7.4, 0.15, 0xf0c33c);
  for (const h of [2.8, 5.2, 7.4]) for (const e of [-1.5, 1.5]) { rod([m[0] - 1.5, m[1] + e], z + h, [m[0] + 1.5, m[1] + e], z + h, 0.11, 0xf0c33c); rod([m[0] + e, m[1] - 1.5], z + h, [m[0] + e, m[1] + 1.5], z + h, 0.11, 0xf0c33c); }
  box(...m, [1, 0], 3, 3, z + 2.8, z + 3.1, flat(0xd9482f));
  box(...m, [1, 0], 3.4, 2.8, z + 5.2, z + 5.6, { roof: Roof.HIP, slope: 0.6, wc: 0x3fb6c6, rc: 0x3fb6c6 });
  turn(m[0] + 0.4, m[1], [[z + 7.4, 0.7], [z + 9, 1.2], [z + 9.1, 1.05]], 0x2a5fc0);
  turn(m[0] - 1.4, m[1] + 1.4, [[z + 7.4, 0.3], [z + 8.4, 0.5], [z + 9.8, 0.14]], 0xe0662c);
  // the decks and bridges between them
  for (const [a, b, h, c] of [[[23632.4, 12143.6], [23638, 12144.6], 2.4, 0xc08050], [[23638, 12144.6], [23643.3, 12144.2], 2.6, 0x2f8f9a], [[23638, 12144.6], [23641.3, 12137.8], 2.2, 0x4f9a4f], [[23634, 12149.4], [23638, 12144.6], 1.8, 0xd9482f]] as [P, P, number, number][]) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l - 2, 1.1, z + h - 0.25, z + h, flat(c)); for (const e of [-0.55, 0.55]) rod([a[0] - u[1] * e, a[1] + u[0] * e], z + h + 0.8, [b[0] - u[1] * e, b[1] + u[0] * e], z + h + 0.8, 0.07, 0xf0c33c); }
  // the red bend, the black tube and chute, the yellow and black coil, the pink pair, the teal and pink tube
  s.slide([[23632.4, 12142.4, 2.4], [23630.2, 12142.8, 2], [23628, 12141.4, 1.7], [23628.6, 12139.2, 1.4], [23632, 12139.8, 1.2], [23635, 12139.4, 0.9], [23635.6, 12136.6, 0.6], [23633.6, 12135.4, 0.3]], 0xd9302a, 1.2, true);
  s.slide([[23632, 12144.6, 2.4], [23628.6, 12146, 1.8], [23626.6, 12145.2, 1.1], [23628, 12141.6, 0.6], [23630.6, 12139.8, 0.25]], 0x34343c, 1.1, true);
  s.slide([[23640.4, 12137.4, 2.2], [23637.6, 12134.6, 1.2], [23635.8, 12130.8, 0.25]], 0x2a2a34, 1.1);
  k.flume(s.coil([23641.6, 12132.6], 2.6, 95, 1.05, 2.3, 0.35), 1.1, [0xf0c33c, 0x2a2a34], { tube: true, each: 1.6, legs: 0xf0c33c, smooth: 1, post: 99 });
  for (const [d, c] of [[0, 0xd63a98], [1.1, 0x8a3fa8]] as [number, number][]) s.slide([[23643.4 + d, 12142.6 + d * 0.3, 2.6], [23646 + d, 12138.4 + d * 0.3, 1.3], [23648.4 + d, 12134 + d * 0.3, 0.25]], c, 0.9);
  k.flume([[23633.6, 12150.6, 2.4], [23630.8, 12152.8, 1.9], [23628.6, 12150.4, 1], [23627.8, 12145.8, 0.3]], 1, [0x3fb6c6, 0xd9508a], { tube: true, each: 2.2, legs: 0xf0c33c, post: 99 });
  // fountains of the pool and children in it
  for (const [x, y] of [[23627, 12138], [23637, 12128.6], [23647, 12147], [23638.6, 12153]]) { turn(x, y, [[z, 0.12], [z + 1, 0.3], [z + 1.3, 0.06]], 0xe2f7fb); person(x + 1.6, y - 0.8, Math.round(x + y)); }
}

/** The slide tower between the east wing and the bent pool: a platform on the north-east of it, an orange chute, two yellow ones with a loop, striped lanes. */
function slides(s: Stage) {
  const k = parkKit(s), { prism, box, plain: flat, heightAt, rod } = s, z = heightAt(23665, 12128);
  const stage_: P[] = ccw([[23663.4, 12122.6], [23671.2, 12127.4], [23667.6, 12133], [23659.8, 12128.2]]);
  for (const [x, y] of stage_) rod([x, y], z, [x, y], z + 7.6, 0.22, 0xd9dcdb);
  prism(stage_, z + 6.2, z + 6.6, { wc: WHITE, rc: 0x4f6a58 });
  prism(offset(stage_, -1.4), z - 1, z + 3.2, { wc: WHITE, rc: 0xe4e2dc });
  s.rail([...stage_, stage_[0]], WHITE);
  for (let i = 0; i < 9; i++) box(23671.4 + i * 0.05, 12125.6 - i * 0.6, [0.85, 0.52], 2, 0.7, z - 0.5, z + 6.4 - i * 0.7, flat(0xd9dcdb));
  s.slide([[23661.8, 12127.8, 6.6], [23659.6, 12131.6, 4.2], [23657.4, 12135.2, 1.6], [23655.8, 12137.6, 0.4]], 0xee8a1e, 1.5);
  s.slide([[23663.6, 12129.2, 6.6], [23661.6, 12132.6, 4.4], [23659.6, 12135.6, 2], [23658, 12138.6, 0.4]], 0xf4c21c, 1.3);
  k.flume([[23665.4, 12130.4, 6.6], [23666.6, 12134.6, 5.6], [23666.4, 12138, 4.6], [23664, 12139.6, 3.8], [23661.4, 12138.2, 3], [23661.8, 12135.6, 2.2], [23663.4, 12135.4, 1.7], [23662, 12138, 1], [23659.6, 12141, 0.4]], 1.5, [0xf4c21c], { tube: true, post: 6, legs: 0xd9dcdb });
  for (const [e, c] of [[-0.85, 0xd9302a], [0, 0xf4f4f0], [0.85, 0x2f6fc0]] as [number, number][]) s.slide([[23667.6 + e * 0.8, 12131.6 + e * 0.55, 5.8], [23665.2 + e * 0.8, 12135.4 + e * 0.55, 3.4], [23662.6 + e * 0.8, 12139.4 + e * 0.55, 1.4], [23660.6 + e * 0.8, 12142.6 + e * 0.55, 0.4]], c, 0.85);
  // the plant of the pools beside it
  for (let i = 0; i < 8; i++) box(23671.6 - i * 0.75, 12132.4 - i * 1.5, [0.45, 0.9], 1.1, 0.9, z, z + 1.1, flat(0xb9bec1, 0xd9dcdb));
}

/** A lounger in turquoise with its head along `u`. */
const bed = (s: Stage, q: P, u: P) => { const z = s.heightAt(...q); s.box(...q, u, 1.9, 0.72, z, z + 0.4, plain(0xf4f4f0, TURQ)); s.box(q[0] + u[0] * 0.75, q[1] + u[1] * 0.75, u, 0.45, 0.72, z + 0.3, z + 0.75, plain(0xf4f4f0, TURQ)); };
/** A closed sunshade: a slim cream spindle on a pole. */
const shut = (s: Stage, q: P) => { const z = s.heightAt(...q); s.turn(...q, [[z, 0.07], [z + 1.1, 0.07], [z + 1.2, 0.36], [z + 1.7, 0.34], [z + 3, 0.08]], 0xeee8da); };
/** A row of loungers along a line, their heads away from the water (to the line's left if `side` is 1), a closed sunshade after every second one. */
function sunRow(s: Stage, l: P[], side: 1 | -1, step = 1.3) {
  let n = 0;
  walk(l, step, step / 2, (x, y, dx, dy) => { if (n % 4 === 3) shut(s, [x, y]); else bed(s, [x, y], [-dy * side, dx * side]); n++; });
}

/** A square gazebo on white posts under a pointed thatch: a bed inside, curtains at the corners. */
function gazebo(s: Stage, q: P, u: P, thatch = 0x7d6650, size = 3.6) {
  const { prism, box, turn, plain: flat, heightAt } = s, z = heightAt(...q), n = left(u);
  box(...q, u, size, size, z, z + 0.25, flat(WHITE, 0xd9d3c6));
  for (const e of [-1, 1]) for (const f of [-1, 1]) box(q[0] + ((u[0] * e + n[0] * f) * size) / 2.3, q[1] + ((u[1] * e + n[1] * f) * size) / 2.3, u, 0.36, 0.36, z, z + 2.7, flat(WHITE));
  box(...q, u, 2, 1.7, z + 0.25, z + 0.7, flat(0xd9d3c6, WHITE));
  prism(rect(q, u, size + 0.5, size + 0.5), z + 2.7, z + 2.95, { roof: Roof.HIP, slope: 0.6, wc: 0x6d5844, rc: thatch });
  turn(...q, [[z + 3.8, 0.3], [z + 4.5, 0.08]], 0x6d5844);
}

/** The west: the white roof of the big restaurant's terrace, the little houses and the slatted bar by the south pools. */
function westSide(s: Stage) {
  const { prism, box, plain: flat, heightAt } = s, z = heightAt(23575, 12100);
  const p: P[] = ccw([[23552.4, 12107], [23563.4, 12125], [23589, 12109.4], [23573.2, 12083], [23556.2, 12095]]);
  prism(offset(p, -1.2), z - 1, z + 4.2, { wall: Wall.GLASS, wc: WHITE, rc: WHITE });
  for (let i = 0; i < p.length; i++) walk([p[i], p[(i + 1) % p.length]], 4.2, 0.2, (x, y, dx, dy) => box(x, y, [dx, dy], 0.4, 0.4, z, z + 4.4, flat(WHITE)));
  hip(s, p, 4.8, 0.3, 0xf6f4ef);
  prism(ccw([[23558, 12078], [23561, 12076.4], [23567, 12087.4], [23564, 12089]]), z - 1, z + 3.4, { wc: WHITE, rc: 0xf4f2ec });
  hip(s, [[23562, 12081], [23570.6, 12082.4], [23566, 12089.6]], 3.4, 0.4, 0xb8745c);
  // two white houses with tan roofs, a slatted bar with tables
  for (const [q, u, l, w] of [[[23586.4, 12047.6], [0.34, -0.94], 13, 6.6], [[23590, 12035.4], [0.34, -0.94], 7, 6]] as [P, P, number, number][]) { prism(rect(q, u, l, w), z - 1, z + 3, { wall: Wall.ARCHES, wc: WHITE, rc: WHITE }); hip(s, rect(q, u, l + 1, w + 1), 3.2, 0.34, 0xd6bd92); }
  const bar: P[] = [[23584, 12020.5], [23595.6, 12024.5], [23592.6, 12033.5], [23581, 12029.5]];
  for (const q of bar) s.rod(q, z, q, z + 3, 0.14, 0x6d5844);
  prism(ccw(bar), z + 3, z + 3.3, { roof: Roof.SEAM, plane: [0.02, 0.05, z + 3.2 - 0.02 * 23588 - 0.05 * 12027], wc: 0x6d5844, rc: 0x93785c });
  box(23589, 12030.8, [0.94, 0.33], 6, 1.1, z, z + 1.1, flat(0x7a5a3c, 0xd9c29a));
}

/** The three pools in the south and what stands on their terraces. */
function southPools(s: Stage) {
  const { prism, box, turn, heightAt, rod, person, crowd, plain: flat } = s, z = heightAt(23624, 12024);
  // the white bridge over the long pool
  for (let k = 0; k < 7; k++) { const y = 12018.6 - k * 1.25, h = 0.35 + Math.sin(((k + 0.5) / 7) * Math.PI) * 0.8; box(23621.8, y, [0, 1], 1.3, 2.2, z + h - 0.2, z + h, flat(WHITE, 0xe9e6de)); for (const e of [-1.1, 1.1]) { box(23621.8 + e, y, [0, 1], 1.3, 0.14, z + h + 0.9, z + h + 1.1, flat(WHITE)); rod([23621.8 + e, y], z, [23621.8 + e, y], z + h + 1, 0.09, WHITE); } }
  // the rainbow in the baby pool
  const rainbow = [0xd9302a, 0xee8a1e, 0xf4c21c, 0x4f9a4f];
  rainbow.forEach((c, i) => { let was: P3 | null = null; for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI, r = 1.5 - i * 0.2, q: P3 = [BABY[0] - Math.cos(a) * r, BABY[1] + i * 0.1, z + Math.sin(a) * r * 1.1]; if (was) s.add({ k: "limb", from: was, to: q, r0: 0.16, r1: 0.16, c }); was = q; } });
  // loungers round the main pool, round the two bays, along the west and the east
  sunRow(s, [[23610.4, 12043], [23615.6, 12035.8], [23624, 12034.8], [23632, 12034.6], [23637.6, 12037.8], [23640.6, 12044], [23640.4, 12050], [23637, 12054.6]], -1);
  sunRow(s, [[23610, 12031], [23618, 12031.4]], 1); sunRow(s, [[23619.4, 12033], [23624.4, 12033.2]], -1);
  sunRow(s, arc(BABY, 6, 185, 355, 14), -1, 1.45);
  sunRow(s, [[23624, 12028], [23626.4, 12022], [23630.6, 12019.2], [23636, 12019.6], [23640.6, 12023.6], [23641.2, 12028.6]], -1);
  sunRow(s, [[23598.2, 12027], [23598.6, 12019], [23603, 12012.6], [23610, 12009.8]], -1, 1.4);
  sunRow(s, [[23601, 12031], [23608, 12031.4]], 1);
  sunRow(s, [[23646, 12032], [23647.4, 12028.6]], -1);
  // the lamps in the pools' walls, seen through the water
  for (const p of [MAIN, LAGOON, HALF, BENT]) walk([...p, p[0]], 5, 2, (x, y, dx, dy) => s.add({ k: "lathe", x: x - dy * 0.9, y: y + dx * 0.9, prof: [[z + 0.02, 0.45], [z + 0.08, 0.4]], tex: Tex.PLAIN, c: 0x8fe4ee, seed: 1, neon: 0x3f9fc8 }));
  // thatched gazebos by the east end
  for (const [x, y] of [[23645.6, 12035.2], [23652.4, 12020.4], [23650.4, 12010.4], [23645, 12009]]) gazebo(s, [x, y], [0.94, -0.34]);
  // the little glass porch of the restaurant on the main pool
  prism(rect([23641.8, 12038.6], [0.6, -0.8], 2.6, 2.6), z + 2.4, z + 2.6, { roof: Roof.VAULT, slope: 0.4, wc: WHITE, rc: 0xbfdbe0 });
  for (const e of [-1.2, 1.2]) rod([23641.8 + e, 12037.6], z, [23641.8 + e, 12037.6], z + 2.4, 0.1, WHITE);
  // olive trees in tubs on the terrace
  for (const [x, y] of [[23612, 12035], [23643.4, 12052]]) { turn(x, y, [[z, 0.8], [z + 0.8, 1]], 0x8a6a52); s.tree([x, y], 1.6, "leaf", x | 0, 3.4); }
  for (const [x, y] of [[23602, 12040], [23606, 12034], [23643, 12032], [23622, 12031]]) person(x, y, x + y);
  crowd([[23600, 12008], [23646, 12008], [23646, 12056], [23600, 12040]], 16, 4151);
  // the dining terrace before the central block
  for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) { const x = 23615.6 + j * 2.7 + (k & 1) * 1.2, y = 12060.6 + k * 2.3; s.table([x, y], 0xf4f1ea, 0, 0xf4f4f0); if (hash(j, k, 4153) < 0.12) person(x + 1, y - 1, 4153 + j * 9 + k); }
  for (const [x, y] of [[23618.4, 12064.8], [23626, 12064.8]]) shut(s, [x, y]);
}

export const maya: Resort = {
  name: "maya", zone: ZONES.maya,
  pools: [
    { p: BENT, bathers: true }, { p: SPLASH, c: C.WATER, rim: 0.55, bathers: false }, { p: disc(...ROUND, 3.7, 28), bathers: false },
    { p: MAIN }, { p: LAGOON }, { p: HALF }, { p: disc(...BABY, 3.4, 24), c: C.AZURE, rim: 0.4, bathers: false },
    { p: ccw(LANES), c: C.AZURE, rim: 0, bathers: false },
  ],
  courts: [{ kind: "tennis", at: [23545.6, 12167.4], u: [1, 0.03], l: 25, w: 15, round: C.HARD, inner: C.CLAY }],
  edges: [
    // the wall along the road, the fences on the west and north, the white one round the water park
    { l: [[23585, 12007.6], [23600, 12007.2], [23643, 12006.8]], kind: "wall", h: 1.7, c: WHITE },
    { l: [[23583.6, 12010], [23572.6, 12070], [23548.6, 12116], [23520.6, 12150], [23515.8, 12182]], kind: "fence", h: 2.2 },
    { l: [[23515.8, 12182.4], [23600, 12181.6], [23683, 12177.6]], kind: "fence", h: 2.4 },
    { l: [[23652.6, 12172.4], [23659, 12164], [23663.4, 12155], [23670, 12139.6], [23673.6, 12132]], kind: "wall", h: 1.4, c: WHITE, w: 0.3 },
    { l: [[23651.6, 12171], [23657.8, 12163], [23662.2, 12154.4], [23668.8, 12139]], kind: "hedge", h: 1.2, w: 1 },
  ],
  lamps: [
    [[23590, 12006], [23662, 12006]], [[23702, 12040], [23697, 12070], [23693, 12118]], [[23530, 12180], [23538, 12150]],
    // round the three pools, the dining terrace, the forecourt, the water park and the amphitheatre
    [[23600, 12032], [23600, 12012], [23642, 12011], [23644, 12032], [23640, 12054], [23614, 12058], [23632, 12070]],
    [[23612, 12032], [23636, 12032]], [[23662, 12015], [23700, 12015], [23700, 12034], [23664, 12034]],
    [[23608, 12140], [23612, 12166], [23650, 12168], [23668, 12132], [23650, 12122], [23622, 12124], [23608, 12140]], [[23600, 12146], [23584, 12152], [23590, 12168]],
  ],
  ground(g) {
    const { paint, way, ring } = g;
    paint(ZONES.maya, C.LAWN);
    // the back road down the west with its parking, the yard between tennis court and solar roof
    paint([[23516.4, 12182], [23531, 12182], [23534, 12166], [23540, 12150], [23533, 12143], [23521, 12150]], C.ASPHALT);
    paint([[23531, 12182], [23561, 12182], [23561, 12150], [23540, 12150], [23534, 12166]], C.PAVERS);
    paint([[23556, 12182], [23600, 12182], [23600, 12140], [23576, 12132], [23556, 12146]], C.PAVERS);
    // the water park's pale paving, the terracotta round the amphitheatre, the gravel of the adventure park
    paint([[23601.6, 12141], [23607, 12128], [23622, 12121], [23640, 12117], [23655, 12117], [23671, 12128], [23673.4, 12133], [23663, 12157], [23652, 12172.6], [23622, 12174], [23606, 12164], [23607, 12148]], C.PLAZA);
    paint([[23591, 12135.6], [23603, 12143], [23609, 12148], [23611, 12164], [23606, 12176], [23590, 12175], [23580, 12150], [23579, 12140]], C.TERRACE);
    way(arc(ROUND, 8.3, -20, 150, 20), 2.6, C.TERRACE);
    paint(disc(...ROUND, 7.1, 36), C.PLAZA);
    // between the wings: lawn, shrubs and a winding walk of white stones
    way(curve([[23628, 12102], [23634, 12108], [23632, 12113], [23640, 12117], [23650, 12110], [23645, 12103]], 4), 1.5, C.GRAVEL);
    way([[23628, 12098], [23628, 12120]], 1.6, C.PLAZA);
    // the playground's ring walk
    paint(disc(23577.6, 12125.6, 4.5, 28), C.PAVE); paint(disc(23577.6, 12125.6, 2.9, 24), C.BEDS);
    way([[23579, 12130], [23579, 12140], [23590, 12144]], 1.8, C.PAVE);
    // the south terrace
    paint([[23595.4, 12009], [23650, 12008], [23656, 12014], [23655, 12030], [23650, 12040], [23644, 12050], [23642, 12072], [23616, 12073], [23605, 12047], [23598, 12039], [23594.6, 12024]], C.PLAZA);
    // the gate's forecourt: dark setts with waving white lines and rings; the drive behind the east block
    paint([[23653, 12006], [23699.6, 12005.6], [23703.8, 12038], [23704.6, 12062], [23697, 12092], [23696, 12063], [23702, 12040], [23663, 12038.6], [23653, 12028]], C.SETTS);
    for (const [a, b, c, d] of [[23664, 12019, 2.2, 0], [23663, 12027, 1.8, 2], [23668, 12034, 1.4, 4]]) way(Array.from({ length: 25 }, (_, k): P => [a + k * 1.45, b + Math.sin(k * 0.55 + d) * c]), 0.42, C.RIM);
    for (let x = 23668; x <= 23699; x += 4.4) for (const y of [12007.6, 12013.4]) ring(disc(x, y, 1.7, 16), 0.36, C.RIM);
    way([[23652, 12005.6], [23664, 12005.4]], 1.6, C.SIDEWALK);
    // the car park in the east, the bare ground north of it
    paint([[23686, 12064], [23704.6, 12062], [23694.6, 12118], [23688, 12136], [23674, 12137], [23680, 12122], [23684, 12102], [23690, 12086]], C.PARKING);
    paint([[23662, 12160], [23671, 12137], [23689, 12134], [23684, 12177], [23655, 12177], [23654, 12172]], C.GRAVEL);
    for (const [x, y] of [[23691, 12076], [23690, 12088], [23687, 12102]]) way([[x, y - 5], [x + 9, y - 3]], 0.18, C.LINE);
    // planting along the south and round the forecourt's island
    paint([[23596, 12007.6], [23644, 12007.4], [23644, 12009.4], [23610, 12009.6], [23600, 12012]], C.BEDS);
    paint(disc(23681.5, 12024.5, 6.4, 30), C.LAWN);
    paint([[23663.5, 12034], [23700, 12034.4], [23700, 12038.4], [23663.5, 12038.4]], C.LAWN);
  },
  shapes(s) {
    const { box, heightAt, tree, bush, hedge, car, person, crowd, solar, prism, rod, turn, palm, flags, plain: flat } = s;
    hotel(s); eastBlock(s); indoorPool(s); entrance(s); gate(s); amphi(s); playground(s); pirates(s); slides(s); westSide(s); southPools(s);

    // the mushroom shower in the round pool, its ring of loungers
    const zr = heightAt(...ROUND);
    turn(...ROUND, [[zr, 0.3], [zr + 2.8, 0.28]], 0xd9302a);
    turn(...ROUND, [[zr + 2.8, 1.9], [zr + 3.1, 1.7], [zr + 3.7, 0.9], [zr + 3.9, 0.1]], 0xf6f4ee);
    for (let i = 0; i < 6; i++) turn(ROUND[0] + Math.cos(i * 1.05) * 1.2, ROUND[1] + Math.sin(i * 1.05) * 1.2, [[zr + 3.35, 0.22], [zr + 3.6, 0.1]], 0xd9302a);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832 + 0.1; if (i % 5 !== 4) bed(s, [ROUND[0] + Math.cos(a) * 5.6, ROUND[1] + Math.sin(a) * 5.6], [Math.cos(a), Math.sin(a)]); }
    // loungers round the bent pool and the splash pool
    sunRow(s, [[23609.6, 12153.4], [23616, 12163.4], [23620.4, 12168]], 1);
    sunRow(s, [[23612.8, 12150.6], [23616.6, 12158.6], [23622, 12165]], 1);
    sunRow(s, [[23628.8, 12148], [23631, 12155.4], [23634.6, 12157.8], [23640, 12155.8], [23646, 12150.8], [23649, 12145]], 1);
    sunRow(s, [[23619.6, 12137], [23628, 12129], [23634.6, 12123.6]], -1);
    sunRow(s, [[23643, 12123.4], [23649, 12128], [23653.6, 12133.6]], -1);
    sunRow(s, [[23654, 12120.6], [23657.6, 12125.6]], -1);
    sunRow(s, [[23647.6, 12167.4], [23653.4, 12161.6]], 1);
    sunRow(s, [[23658.2, 12157], [23660, 12153.4]], 1);
    for (const [x, y] of [[23631.3, 12170.3], [23635.4, 12170.3], [23639.4, 12170.2], [23643.5, 12170], [23647.6, 12169.8]]) gazebo(s, [x, y], [1, 0], 0x625c55);
    gazebo(s, [23653.4, 12166.4], [0.7, -0.71], 0x625c55); gazebo(s, [23656, 12162.2], [0.55, -0.83], 0x625c55);
    // the blue channel beside the slides
    for (const [a, b] of [[[23649.4, 12147.4], [23652, 12148.2]], [[23652, 12148.2], [23662.4, 12122.8]]] as [P, P][]) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 0.9, heightAt(...a), heightAt(...a) + 0.3, flat(0x2a4fa8)); }
    // the lanes' ropes
    for (const d of [0, 2.4]) rod([23652.6 + d, 12145 - d * 0.6], zr + 0.15, [23656.8 + d, 12135.6 - d * 0.2], zr + 0.15, 0.09, 0xf4f4f0);
    crowd([[23600, 12122], [23662, 12122], [23662, 12168], [23600, 12168]], 22, 4161);

    // the solar field: modules on the flat roof of the long service house, a red tiled edge round it
    const sol: P[] = ccw([[23533.6, 12147.6], [23567, 12155.8], [23576, 12133.6], [23544, 12125.4]]), zs = heightAt(23555, 12140);
    prism(offset(sol, 0.6), zs - 1, zs + 3.6, { wc: WHITE, rc: 0xb8705a });
    prism(sol, zs + 3.6, zs + 3.9, { wc: WHITE, rc: 0xdcd8ce });
    solar(offset(sol, -0.3), zs + 3.9, unit([23534, 12150], [23567, 12158]), 2.45);
    box(23529, 12141, unit([23533, 12150], [23545, 12122]), 22, 3, zs - 1, zs + 3, flat(0xe9e4da, 0xc4c2bd));
    // tennis and basket: hoops at the ends, a light at each corner
    for (const e of [-1, 1]) { const x = 23545.6 + e * 11.4, zt = heightAt(x, 12167.6); rod([x, 12172], zt, [x, 12172], zt + 3.1, 0.13, 0x3a4350); box(x, 12172, [0, 1], 1.8, 0.14, zt + 2.8, zt + 3.9, flat(WHITE)); for (const y of [12160.4, 12175]) { rod([x * 1 + e * 1, y], zt, [x + e, y], zt + 7, 0.11, 0x8d9498); box(x + e, y, [1, 0], 0.9, 0.3, zt + 7, zt + 7.3, flat(WHITE, WHITE, { neon: 0xfff0c8 })); } }
    for (const [x, y] of [[23529.6, 12170], [23530.4, 12163], [23532.4, 12156]]) car(x, y, [0.2, -0.98], x * 3 + y);

    // the adventure park in the strip on the north: posts, ropes, plank bridges
    for (const [x0, x1] of [[23595, 23607], [23634, 23650]]) { for (let x = x0; x <= x1; x += 4) for (const y of [12175.4, 12180]) { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 4.6, 0.18, 0x8a6a4c); } for (const y of [12175.4, 12180]) { const z = heightAt(x0, y); rod([x0, y], z + 4.2, [x1, y], z + 4.2, 0.08, 0x6d5844); rod([x0, y], z + 2.2, [x1, y], z + 2.2, 0.1, 0x6d5844); } for (let x = x0 + 1.5; x < x1; x += 3.1) box(x, 12177.7, [0, 1], 4.4, 0.6, heightAt(x, 12177) + 2, heightAt(x, 12177) + 2.15, flat(0xb08a62)); }

    // the forecourt: the old olive in its hedged bed with the two horses, cones, flags, the hotel's name on its mast
    const z = heightAt(23681.5, 12024.5);
    hedge([...arc([23681.5, 12024.5], 6, 0, 360, 24)], 0.6, 1, 4171);
    tree([23681.5, 12027.4], 3.4, "leaf", 4173, 8);
    rod([23681.5, 12027.4], z, [23681.5, 12027.4], z + 4, 0.6, 0x6d5844);
    horse(s, [23678.4, 12021.8], unit([0, 0], [1, -0.25]), z); horse(s, [23684.8, 12021.4], unit([0, 0], [-1, -0.2]), z);
    for (const x of [23668, 23673, 23678, 23684, 23690]) turn(x, 12033.4, [[z, 0.24], [z + 0.7, 0.05]], 0xe0562c);
    flags([[23700.4, 12011], [23701.6, 12021]], 7, [0xf4f4f0, 0x2f5f9e, 0xf0c33c, 0xd23b2e, 0x3a7a46]);
    rod([23701.4, 12065], z, [23701.4, 12065], z + 11, 0.25, 0xd9dcdb);
    s.board(23698.6, 12065, z + 11, "INNVISTA", 1, 0x1d3b5a, WHITE);
    hedge([[23663, 12036.4], [23700, 12036.8]], 0.7, 1, 4181);
    for (const [x, y] of [[23667, 12035.8], [23686, 12036], [23698.4, 12036]]) palm([x, y], 6.5, x | 0, 2.2);
    for (const [x, y] of [[23654, 12040], [23656.8, 12035.6]]) bush(x, y, 1.1, x | 0);
    // cars and two coaches' worth of vans in the car park
    for (let i = 0; i < 17; i++) { const y = 12068 + i * 3.1, x = 23694.5 - Math.max(0, i - 6) * 0.55; if (hash(i, 4191) < 0.75) car(x, y, [-0.98, -0.2], 4191 + i); }
    for (let i = 0; i < 10; i++) { const y = 12098 + i * 3.4; if (hash(i, 4193) < 0.6) car(23686 - i * 0.9, y, [0.98, 0.2], 4193 + i); }
    car(23675, 12128.6, [0.9, 0.44], 4195); car(23679, 12150, [0.2, 1], 4196); car(23683, 12163, [0.3, 0.95], 4197);
    for (const [x, y] of [[23676, 12010], [23690, 12016], [23660, 12019], [23697, 12090], [23670, 12031]]) person(x, y, x + y);

    // pines and oleanders along the road, the big trees of the garden
    for (let x = 23586; x < 23645; x += 2.6) { const y = 12008.8 + hash(x | 0, 4201) * 0.8; s.add({ k: "tree", x, y, b: heightAt(x, y), r: 1.3, h: 2, kind: "bush", seed: x | 0 }); if (hash(x | 0, 4203) < 0.62) { const zf = heightAt(x, y); turn(x + 0.3, y - 0.6, [[zf + 1.3, 0.55], [zf + 1.9, 0.3]], 0xd0608c); } }
    for (const [x, y, r] of [[23576, 12040, 3.4], [23579, 12031, 3], [23574, 12052, 3.6], [23578, 12061, 3.2], [23584, 12014, 3.2], [23593, 12012, 2.4], [23582, 12064, 2.6], [23598, 12044, 2.6]]) tree([x, y], r, "pine", x * 7 + y);
    for (const [x, y, r] of [[23615, 12174, 4.6], [23622, 12172, 5.2], [23627, 12176, 3.8], [23592.6, 12139.6, 5], [23588, 12135, 4.4], [23624.6, 12110, 2.6], [23627, 12116.4, 2.8], [23624.8, 12122, 2.2]]) tree([x, y], r, "leaf", x * 5 + y);
    for (const [x, y, r] of [[23595, 12106], [23598, 12114], [23593, 12099], [23600, 12122], [23591.6, 12115]].map(([x, y], i) => [x, y, 2.2 + (i % 3) * 0.6])) tree([x, y], r, "leaf", x * 3 + y);
    for (const [x, y] of [[23587, 12012], [23592, 12018], [23579, 12018], [23583, 12025], [23577, 12010]]) tree([x, y], 2.8, "pine", x + y * 7);
    for (const [x, y, r] of [[23658, 12171], [23664, 12161], [23668, 12153], [23671, 12146], [23674, 12139], [23662, 12178], [23670, 12164], [23676, 12150], [23666, 12170]].map(([x, y], i) => [x, y, 2.6 + (i % 3) * 0.7])) tree([x, y], r, r > 3 ? "pine" : "leaf", x * 9 + y);
    tree([23571, 12150], 2.6, "pine", 4211); tree([23600.6, 12172], 1.8, "cypress", 4212, 11);
    for (const [x, y] of [[23690.6, 12098], [23692, 12090], [23689, 12108], [23698, 12084], [23686, 12118]]) tree([x, y], 3, "leaf", x + y * 3);
    for (const [x, y] of [[23662, 12166], [23666, 12157], [23669, 12150], [23672, 12143], [23659, 12174], [23675, 12170], [23681, 12174]]) tree([x, y], 3.6, "pine", x + y);
    for (let x = 23530; x < 23600; x += 8) if (x < 23552 || x > 23562) bush(x, 12180, 1.2, x);
    for (const [x, y] of [[23608, 12146.6], [23606.4, 12143.4]]) bush(x, y, 1.1, x | 0);
    palm([23608.6, 12148], 4.6, 4221, 1.8);
  },
  // crowns the satellite saw count only where the garden is: everywhere else it took roofs, slides and shadows for trees
  tree: (x, y) => {
    const q: P = [x, y], green: P[][] = [
      [[23536, 12096], [23554, 12096], [23558, 12122], [23546, 12124], [23536, 12118]],
      [[23570, 12068], [23582, 12040], [23590, 12062], [23578, 12072]],
      [[23584, 12166], [23563, 12182], [23556, 12180], [23556, 12158]],
      [[23658, 12166], [23672, 12134], [23684, 12136], [23682, 12176], [23660, 12176]],
    ];
    return green.some(p => Math.abs(area(p)) > 0 && inside(p, ...q)) ? "pine" : null;
  },
};
