// Kadriye's town square: the Gençlik ve Kültür Parkı and, west of it across Süleyman Demirel Caddesi, the U-shaped red-roofed block that is the
// "Kadriye City Center" bazaar today: white upper floors, a colonnade of fluted columns on red brick feet round a ground floor of shops.
// The park: a pale paved plaza with pink flourishes and two leaf-shaped beds, a winding shallow pond with a pointed island, a crescent lawn,
// rows of dark wooden frames along the streets, big clipped figs, and in the south-east corner a small amphitheatre whose back carries the
// "❤ KADRİYE" letters, with the PTT and the municipal police's white hut at its end; a brick kiosk and a tube-slide playground beside it.
// The streets round it are all red brick paving. Measured from the satellite pictures of 2026 (Google, checked against Bing and Yandex);
// shapes and colours from Google Street View (Feb 2024, the south side Jul 2020) and photographs of the park.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { arc, curve, rect, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { letterAt, type Sign, wide } from "../signs.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const BRICK_RED = 0xa8624c, WHITE = 0xf3f1ea, FRAME = 0x5a3b2c, TILE = 0xbc6248, KIOSK_TILE = 0xa85c4c;

// The City Center's own frame: a along its south front (east-north-east), b into it (north-north-west).
const O: P = [23310.5, 13677.5], U: P = [0.987, 0.161], V: P = [-0.161, 0.987];
const cc = (a: number, b: number): P => [O[0] + U[0] * a + V[0] * b, O[1] + U[1] * a + V[1] * b];
const plot = (a0: number, a1: number, b0: number, b1: number): P[] => [cc(a0, b0), cc(a1, b0), cc(a1, b1), cc(a0, b1)];

// Süleyman Demirel Caddesi: its two kerbs, from north to south.
const KERB_W: P[] = [[23339.8, 13716], [23345.8, 13695], [23350.3, 13678], [23355.8, 13650]];
const KERB_E: P[] = [[23346.2, 13716], [23352.2, 13695], [23356.7, 13678], [23362, 13650]];
/** The east kerb's x at a height y. */
const kerb = (y: number) => { for (let i = 0; i + 1 < KERB_E.length; i++) { const [a, b] = [KERB_E[i], KERB_E[i + 1]]; if (y >= b[1]) return a[0] + ((b[0] - a[0]) * (a[1] - y)) / (a[1] - b[1]); } return KERB_E.at(-1)![0]; };

const PARK: P[] = [[23345.2, 13721], [23368, 13724.5], [23390, 13727], [23420, 13721.5], [23420.5, 13690], [23422.5, 13653], [23398, 13652], [23362, 13654], ...[13663, 13678, 13695, 13712].map((y): P => [kerb(y), y])];
const POND: P[] = curve([[23390, 13712], [23387.4, 13708], [23385.2, 13702], [23385.6, 13695.5], [23387.8, 13691], [23391.3, 13688.4], [23394.8, 13691.4], [23397, 13697], [23396.2, 13702.5], [23393.4, 13707.8]], 5);
const ISLAND: P[] = [[23391, 13690.8], [23393, 13693.8], [23393.8, 13698.6], [23391, 13699.4], [23388.6, 13698.4], [23389.3, 13693.8]];
// the two beds shaped like leaves, and the west crescent of lawn
const BED_NW = curve([[23370.6, 13699.6], [23375.4, 13697.8], [23379.4, 13695.4], [23382.4, 13691.6], [23377, 13691.8], [23373.4, 13694.8]], 4);
const BED_SE = curve([[23395.4, 13678], [23399.6, 13679.2], [23403, 13682], [23405.2, 13686], [23400.6, 13684.6], [23397.4, 13681.8]], 4);
const CRESCENT = curve([[23362.5, 13692.5], [23368.5, 13689], [23374, 13684], [23377.6, 13677], [23377, 13669], [23374.5, 13663], [23371.5, 13668], [23371.5, 13676], [23368, 13683.5], [23363, 13688]], 4);

// The amphitheatre: rings round a point in the square, from its south-west end to its north-east one (degrees from the x axis).
const A: P = [23396, 13678], A0 = -82, A1 = -8;
const onA = (r: number, deg: number): P => [A[0] + r * Math.cos((deg * Math.PI) / 180), A[1] + r * Math.sin((deg * Math.PI) / 180)];

// the big figs and pines of the park, and the umbrella pine north of the pond: x, y, radius, kind
const TREES: [number, number, number, ("leaf" | "pine")?][] = [
  [23359.6, 13713, 3.4], [23355.8, 13707.5, 3.2], [23362.5, 13718, 3.6], [23367, 13716, 4], [23374.5, 13718, 4.4], [23381.5, 13716.5, 4.2], [23387, 13720, 3.6], [23371.5, 13710, 3.6, "pine"],
  [23402.5, 13719, 4.4], [23409.5, 13716.5, 4.8], [23404.5, 13710, 3.8], [23415.5, 13712, 4], [23399.5, 13723, 3.2], [23399, 13706.5, 3], [23416, 13720, 3.4],
  [23409.5, 13697.5, 4.2], [23412, 13689, 4.4], [23417.5, 13686, 3], [23408.5, 13687.5, 3], [23415, 13702, 3.6],
  [23364.6, 13688.5, 3.8], [23367.6, 13683, 4.2], [23364, 13678.5, 3.8], [23368, 13672.5, 4.4], [23363.5, 13667, 4], [23370.6, 13663, 3.6], [23364, 13659.5, 3.4], [23371, 13657.5, 3], [23376.8, 13661, 2.6],
];

/** A frame of dark wood on two posts, `u` across it: the rows of them stand along the park's edges. */
function frame(s: Stage, q: P, u: P) {
  const z = s.heightAt(...q);
  for (const e of [-0.62, 0.62]) s.box(q[0] + u[0] * e, q[1] + u[1] * e, u, 0.3, 0.3, z, z + 2.9, plain(FRAME));
  for (const h of [0.55, 2.55]) s.box(q[0], q[1], u, 1.5, 0.28, z + h, z + h + 0.35, plain(FRAME, 0x6e4a36, { airy: true }));
}
/** A lamp of the plaza: a thin steel mast with a flat ring of light on top. */
function mast(s: Stage, q: P, h = 7.5) {
  const z = s.heightAt(...q);
  s.rod(q, z, q, z + h, 0.1, 0x8d9599);
  s.add({ k: "lamp", x: q[0], y: q[1], b: z, h: h - 0.4, warm: false });
  s.add({ k: "lathe", x: q[0], y: q[1], prof: [[z + h - 0.15, 0.2], [z + h, 0.62], [z + h + 0.2, 0.55]], tex: Tex.PLAIN, c: 0x4b5258, seed: 1, neon: 0xfff0cc });
}
/** A street lamp with a red disc of the flag halfway up its curved arm. */
function flagLamp(s: Stage, q: P, u: P) {
  const z = s.heightAt(...q), at = (d: number): P => [q[0] + u[0] * d, q[1] + u[1] * d];
  for (const [a, za, b, zb] of [[0, 0, 0, 4.6], [0, 4.6, 0.6, 6.8], [0.6, 6.8, 1.6, 8.2], [1.6, 8.2, 2.6, 8.8]]) s.rod(at(a), z + za, at(b), z + zb, 0.12, 0xaeb5b8);
  s.box(...at(2.7), u, 0.8, 0.4, z + 8.7, z + 8.95, plain(0x6d767a, 0x6d767a, { neon: 0xfff0cc }));
  s.add({ k: "lamp", x: at(2.7)[0], y: at(2.7)[1], b: z, h: 8.6, warm: true });
  s.box(q[0] + 0.5, q[1] - 0.15, [1, 0], 0.95, 0.12, z + 5.2, z + 6.15, plain(0xd62a2e, 0xd62a2e, { bright: true }));
  s.box(q[0] + 0.4, q[1] - 0.24, [1, 0], 0.35, 0.06, z + 5.45, z + 5.95, plain(0xf8f8f4, 0xf8f8f4, { airy: true, bright: true }));
}
/** A black street lamp with its bell and the red strawberries hung under it, as along the shops. */
function bellLamp(s: Stage, q: P) {
  const z = s.heightAt(...q);
  s.add({ k: "lamp", x: q[0], y: q[1], b: z, h: 4.4, warm: true });
  s.rod(q, z, q, z + 4.6, 0.11, 0x2c3034); s.rod(q, z + 4.6, [q[0] + 0.8, q[1]], z + 4.8, 0.08, 0x2c3034);
  s.add({ k: "lathe", x: q[0] + 0.85, y: q[1], prof: [[z + 4.4, 0.42], [z + 4.62, 0.36], [z + 4.9, 0.1]], tex: Tex.PLAIN, c: 0x3a4046, seed: 2, neon: 0xffd48a });
  for (const [dx, h] of [[0.35, 3.7], [-0.3, 3.2]]) s.add({ k: "lathe", x: q[0] + dx, y: q[1] - 0.1, prof: [[z + h, 0.06], [z + h + 0.3, 0.25], [z + h + 0.45, 0.14]], tex: Tex.PLAIN, c: 0xd23a34, seed: 3, neon: 0xff6a5a });
}
/** A broken or whole Roman column set up as an ornament. */
function column(s: Stage, q: P, h: number) {
  const z = s.heightAt(...q);
  s.box(q[0], q[1], [1, 0], 1.3, 1.3, z, z + 0.5, plain(0xd9d2c4));
  s.add({ k: "lathe", x: q[0], y: q[1], prof: [[z + 0.5, 0.56], [z + 0.7, 0.44], [z + h, 0.38], [z + h + 0.15, 0.56], [z + h + 0.4, 0.6]], tex: Tex.FLUTES, c: 0xe4ddcd, seed: 4 });
}
/** The camel that stands on the lawn by the west entry. */
function camel(s: Stage, [x, y]: P) {
  const z = s.heightAt(x, y), c = 0xc69a62, at = (a: number, b: number, h: number): [number, number, number] => [x + a, y + b, z + h];
  const limb = (p: [number, number, number], q: [number, number, number], r0: number, r1 = r0) => s.add({ k: "limb", from: p, to: q, r0, r1, c, dark: true });
  for (const a of [-0.65, 0.7]) for (const b of [-0.22, 0.22]) limb(at(a, b, 0), at(a, b, 1.15), 0.1, 0.14);
  limb(at(-0.75, 0, 1.4), at(0.75, 0, 1.45), 0.45); limb(at(-0.1, 0, 1.75), at(0.1, 0, 2.15), 0.34, 0.16);
  limb(at(0.8, 0, 1.45), at(1.35, 0, 1.75), 0.2, 0.15); limb(at(1.35, 0, 1.75), at(1.5, 0, 2.45), 0.15, 0.12); limb(at(1.45, 0, 2.5), at(1.95, 0, 2.38), 0.17, 0.1); limb(at(-0.75, 0, 1.5), at(-1.05, 0, 0.9), 0.07);
}
/** Free-standing white letters with a red heart, `u` along them, `q` their left end, `z` their foot. */
function kadriye(s: Stage, q: P, u: P, z: number) {
  // rows taller than their cells are wide: seen from above, upright things are squeezed
  const cell = 0.34, heart: Sign = { text: "", colours: [0xd8262e, 0xf6e9e9], cell, rise: cell * 1.3, left: 0, up: 0, art: [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."] };
  const name: Sign = { text: "KADRIYE", colours: [0xf8f8f6], cell, rise: cell * 1.55, left: 0, up: 0 };
  const put = (sign: Sign, from: number, cols: number, rows: number) => {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const c = letterAt(sign, (i + 0.5) * sign.cell, (j + 0.5) * sign.rise); if (c === undefined) continue;
      const a = from + i * cell;
      s.box(q[0] + u[0] * a, q[1] + u[1] * a, u, cell + 0.02, 0.06, z + j * sign.rise, z + (j + 1) * sign.rise + 0.02, plain(c, c, { airy: true, bright: true, neon: c === 0xf8f8f6 ? 0xfff4dc : 0xff3a44 }));
    }
    for (let k = 0.3; k < cols * cell; k += 1.6) s.rod([q[0] + u[0] * (from + k), q[1] + u[1] * (from + k)], z - 0.8, [q[0] + u[0] * (from + k), q[1] + u[1] * (from + k)], z, 0.07, 0x2c3034);
  };
  put(heart, 0, 7, 6); put(name, 7 * cell + 0.7, wide("KADRIYE"), 5);
  // the dot of the İ, the fifth of the letters
  const dot = 7 * cell + 0.7 + (wide("KADR") + 1) * cell, top = z + 5.6 * name.rise;
  s.box(q[0] + u[0] * dot, q[1] + u[1] * dot, u, cell + 0.02, 0.06, top, top + name.rise, plain(0xf8f8f6, 0xf8f8f6, { airy: true, bright: true, neon: 0xfff4dc }));
}

function amphitheatre(s: Stage) {
  const z = s.heightAt(...A), mauve = 0xbcacaa;
  s.seats(A, 14.5, 24, A0, A1, 9, 0xd8cecb, 0.44);
  // the stairs that part the rows in the middle
  for (let k = 0; k < 18; k++) { const r = 14.75 + k * 0.53, q = onA(r, -45), h = 0.44 * Math.floor((r - 14.5) / (9.5 / 9) + 1); s.box(q[0], q[1], [0.707, -0.707], 0.55, 1.8, z + h - 0.3, z + h + 0.02 - (k % 2) * 0.2, plain(0xbdb1ae)); }
  // the back wall, its little windows and the door of the lavatories, the black railing on top
  s.prism(ccw([...arc(A, 24, A0, A1, 20).reverse(), ...arc(A, 24.6, A0, A1, 20)]), z - 0.5, z + 4.1, plain(mauve, 0xd8cecb));
  for (const [d, w, h0, h1, c] of [[-66, 0.8, 1.6, 2.4, 0x4f5560], [-60, 1.8, 0, 2.6, 0xf4f4f0], [-52, 0.8, 1.6, 2.4, 0x4f5560], [-46, 0.8, 1.6, 2.4, 0x4f5560]] as const) {
    const q = onA(24.66, d), t = (d * Math.PI) / 180; s.box(q[0], q[1], [-Math.sin(t), Math.cos(t)], w, 0.14, z + h0, z + h1, plain(c, c, { airy: true }));
    if (d === -60) s.box(...onA(24.72, d), [-Math.sin(t), Math.cos(t)], 0.7, 0.1, z + 2.75, z + 3.35, plain(0xf8f8f4, 0xf8f8f4, { airy: true, bright: true }));
  }
  const top = arc(A, 24.45, A0, A1, 30);
  walk(top, 1.5, 0, (x, y) => s.rod([x, y], z + 4.1, [x, y], z + 5.15, 0.06, 0x2c3034));
  for (let i = 0; i + 1 < top.length; i++) for (const h of [4.65, 5.15]) s.rod(top[i], z + h, top[i + 1], z + h, 0.05, 0x2c3034);
  // ❤ KADRİYE before the railing on the rim, facing the way the map is read
  kadriye(s, onA(25.6, -80), [0.92, 0.39], z + 4.4);
  // the red flank of the north-east end with the flag's crescent and star
  for (let k = 0; k < 8; k++) { const q = onA(15.2 + k * 1.15, A1 + 1.6); s.box(q[0], q[1], [Math.cos((A1 * Math.PI) / 180), Math.sin((A1 * Math.PI) / 180)], 1.17, 0.7, z, z + 0.4 + k * 0.45, plain(0xc4282c)); if (k === 4) s.box(q[0], q[1] - 0.42, [1, 0], 0.7, 0.1, z + 0.8, z + 1.5, plain(0xf8f6f0, 0xf8f6f0, { airy: true })); }
  // the post office at the back of the north-east end, under a flat roof with a railing
  const ptt = rect(onA(26.6, -24), [0.91, 0.41], 4.6, 5.6);
  s.prism(ccw(ptt), z - 0.5, z + 3.6, plain(0xc3b2ae, 0xb3aca4));
  walk([...ccw(ptt), ccw(ptt)[0]], 1.2, 0, (x, y) => s.rod([x, y], z + 3.6, [x, y], z + 4.5, 0.05, 0x2c3034));
  const [px, py] = onA(26.6, -24);
  // (spaces round the name: letters are only painted on walls over three metres long)
  s.board(px + 0.1, py - 4.1, z + 2.3, " PTT ", 1, 0x1d3f8a, 0xf2c230);
  s.box(px + 0.1, py - 3.5, [1, 0], 3.2, 0.1, z, z + 2.2, plain(0x4b5c69, 0x4b5c69, { airy: true, neon: 0xd8b070 }));
}

/** The municipal police's hut: white boards, blue window frames, a dark green roof. */
function zabita(s: Stage) {
  const q: P = [23415.6, 13679.6], u: P = [0.985, 0.17], z = s.heightAt(...q);
  s.box(q[0], q[1], u, 5.6, 3.8, z - 0.5, z + 2.7, plain(0xf2f2ee));
  s.box(q[0], q[1], u, 6.3, 4.5, z + 2.7, z + 2.85, { roof: Roof.HIP, slope: 0.5, wc: 0x3f5148, rc: 0x40544a });
  for (const [a, w, h0] of [[-1.8, 1.1, 0.9], [-0.3, 1.1, 0.9], [1.6, 1, 0]]) { const x = q[0] + u[0] * a + u[1] * 1.95, y = q[1] + u[1] * a - u[0] * 1.95; s.box(x, y, u, w + 0.3, 0.1, z + h0, z + 2.3, plain(0x2f6fc0, 0x2f6fc0, { airy: true })); s.box(x + u[1] * 0.07, y - u[0] * 0.07, u, w - 0.15, 0.08, z + h0 + 0.15, z + 2.1, plain(0xbcd4e2, 0xbcd4e2, { airy: true, neon: 0xffd48a })); }
  s.board(q[0], q[1] - 2.3, z + 2.55, "ZABITA", 1, 0x1d4f9a, 0xf8f8f4);
}

/** The kiosk of red brick by the south street, and the children's slides beside it. */
function kiosk(s: Stage) {
  const q: P = [23388.2, 13656.4], u: P = [0.975, 0.22], z = s.heightAt(...q);
  s.box(q[0], q[1], u, 7.6, 7.4, z - 0.5, z + 3, { wall: Wall.PLAIN, wc: BRICK_RED, rc: BRICK_RED });
  s.box(q[0], q[1], u, 9, 8.8, z + 2.95, z + 3.2, { roof: Roof.HIP, slope: 0.42, wc: 0x7c4236, rc: KIOSK_TILE });
  for (const a of [-2.3, 0, 2.3]) { const x = q[0] + u[0] * a + u[1] * 3.75, y = q[1] + u[1] * a - u[0] * 3.75; s.box(x, y, u, 1.6, 0.1, z + (a ? 1 : 0), z + 2.3, plain(0xf4f4f0, 0xf4f4f0, { airy: true })); s.box(x + u[1] * 0.08, y - u[0] * 0.08, u, 1.3, 0.08, z + (a ? 1.15 : 0.15), z + 2.15, plain(0x50606c, 0x50606c, { airy: true, neon: 0xffcf7a })); }
  // the playground: a tower of bright colours, two tube slides coiling off it, and balls on posts
  const p: P = [23396.2, 13657.2], g = s.heightAt(...p);
  for (const [dx, dy] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) s.rod([p[0] + dx, p[1] + dy], g, [p[0] + dx, p[1] + dy], g + 3.4, 0.12, 0xe8b52c);
  s.box(p[0], p[1], [1, 0], 2, 2, g + 2.2, g + 2.45, plain(0x8a3f98, 0xc9478a));
  s.add({ k: "lathe", x: p[0], y: p[1], prof: [[g + 3.3, 1.5], [g + 3.9, 1.1], [g + 4.5, 0.15]], tex: Tex.PLAIN, c: 0xc9478a, gores: [0xc9478a, 0xf0a52c], seed: 5 });
  const { flume } = parkKit(s);
  flume([[p[0] + 0.9, p[1], 2.4], [p[0] + 2.2, p[1] - 0.6, 1.8], [p[0] + 1.9, p[1] - 2.2, 1.1], [p[0] + 0.4, p[1] - 2.8, 0.3]], 0.85, [0x49b04a, 0xf0a52c, 0xd8463a, 0xc9478a]);
  flume([[p[0], p[1] + 0.9, 2.4], [p[0] - 1, p[1] + 2.4, 1.6], [p[0] - 2.6, p[1] + 2.8, 0.3]], 0.85, [0x2f8fd0, 0xe8d02c]);
  for (const [dx, dy, r, c] of [[2.4, 1.6, 0.9, 0x8a3f98], [-2.4, -1.4, 0.55, 0x49b04a], [1.4, 3, 0.5, 0xd8463a]]) { s.rod([p[0] + dx, p[1] + dy], g, [p[0] + dx, p[1] + dy], g + 0.9, 0.14, 0xe8b52c); s.add({ k: "lathe", x: p[0] + dx, y: p[1] + dy, prof: [[g + 0.7, r * 0.4], [g + 0.7 + r * 0.6, r], [g + 0.7 + r * 1.4, r * 0.7], [g + 0.7 + r * 1.7, 0.1]], tex: Tex.PLAIN, c, seed: 6 }); }
}

/** A flurry of goods hung and stacked in front of a shop. */
function goods(s: Stage, q: P, u: P, seed: number) {
  const z = s.heightAt(...q), tones = [0xc8362c, 0x2f6fae, 0xf0b92c, 0x2f8f6b, 0xf4f1ea, 0x39434f, 0xd9689a];
  s.box(q[0], q[1], u, 1.9, 0.5, z, z + 0.7, plain(0x8a6a4c, tones[Math.floor(hash(seed, 1) * 7)]));
  for (let k = -2; k <= 2; k++) s.box(q[0] + u[0] * k * 0.38, q[1] + u[1] * k * 0.38, u, 0.34, 0.2, z + 0.8, z + 1.6 + hash(seed, k + 3) * 0.6, plain(tones[Math.floor(hash(seed, k + 9) * 7)], 0x5b6167, { airy: true, neon: k === 0 ? 0xffd48a : undefined }));
}

/** The City Center: white walls with windows over a colonnade, three wings under red tiles round a court open to the north. */
function cityCenter(s: Stage) {
  const z = s.heightAt(...cc(15, 14));
  const wall = plain(WHITE, 0xcfcac0);
  // the shops' floor and the white floors above: the south wing and the two arms
  for (const p of [plot(0, 30.5, 0, 11), plot(0, 10.5, 10.6, 30), plot(20.5, 30.5, 10.6, 28)]) s.prism(ccw(p), z - 0.5, z + 9.9, wall);
  const roof = { roof: Roof.HIP, slope: 0.36, wc: 0xf4f1ea, rc: TILE };
  for (const p of [plot(-0.2, 30.7, -0.2, 11.2), plot(-0.2, 10.7, 0, 30.2), plot(20.3, 30.7, 0, 28.2)]) s.prism(ccw(p), z + 9.85, z + 10.05, roof);
  // windows on the fronts that look south: two floors of them over the arcade, the top one a glazed room across the middle
  const win = (a: number, b: number, w: number, h0: number, h1: number, seed: number) => {
    const q = cc(a, b - 0.08); s.box(q[0], q[1], U, w + 0.24, 0.1, z + h0 - 0.12, z + h1 + 0.12, plain(0xd9d4ca, 0xd9d4ca, { airy: true }));
    s.box(q[0] + V[0] * -0.06, q[1] + V[1] * -0.06, U, w, 0.08, z + h0, z + h1, plain(0x4f6274, 0x4f6274, { airy: true, neon: hash(seed, 7) < 0.45 ? 0xffd48a : undefined }));
  };
  for (let k = 0; k < 9; k++) { const a = 2 + k * 3.3; win(a, 0, 1.4, 5.1, 6.6, k); if (a < 8 || a > 22.5) win(a, 0, 1.3, 7.8, 9.2, k + 20); }
  for (let k = 0; k < 11; k++) win(9.4 + k * 1.22, 0, 0.95, 7.7, 9.3, k + 40);
  for (const h of [4.9, 7.3]) { const q = cc(15.2, -0.35); s.box(q[0], q[1], U, 14.4, 0.6, z + h - 0.15, z + h + 0.05, plain(WHITE, 0xdad5cb)); }
  // solar collectors on the south roof's inner slope, and the low roof along the court
  for (let k = 0; k < 9; k++) { const q = cc(10 + k * 1.25, 9); s.box(q[0], q[1], U, 1.05, 1.7, z + 10.4, z + 11.1, plain(0x6d767a, 0x2f3d58, { airy: true })); }
  s.prism(ccw(plot(10.6, 13.4, 11, 30)), z + 3.9, z + 4.25, plain(0xb8b1a8, 0xaaa49c));
  for (let k = 0; k < 4; k++) { const q = cc(12, 13 + k * 4.6); s.box(q[0], q[1], U, 1.6, 1.2, z + 4.25, z + 4.9, plain(0xb9bec1, 0xd9dcdb)); }
  // the colonnade round the block: a flat roof with a white cornice on fluted columns that stand on red brick
  for (const p of [plot(-0.5, 34.5, -3.5, 0), plot(30.5, 34.5, 0, 34), plot(-0.5, 30.5, 30, 34)]) s.prism(ccw(p), z + 3.6, z + 4.2, plain(WHITE, 0xb9b0a4));
  const posts: P[] = [];
  for (let k = 0; k <= 8; k++) posts.push(cc(0.2 + k * 4.25, -3.1));
  for (let k = 1; k <= 8; k++) posts.push(cc(34.1, -3.1 + k * 4.55));
  for (let k = 0; k <= 7; k++) posts.push(cc(0.1 + k * 4.4, 33.6));
  for (const q of posts) {
    s.box(q[0], q[1], U, 0.85, 0.85, z, z + 0.55, plain(BRICK_RED, 0xb8705a));
    s.turn(q[0], q[1], [[z + 0.55, 0.4], [z + 0.75, 0.28], [z + 3.3, 0.24], [z + 3.6, 0.42]], 0xf2efe8, Tex.FLUTES);
  }
  // light under the arcade
  for (let k = 0; k < 7; k++) { const [x, y] = cc(2.3 + k * 5, -2); s.add({ k: "lamp", x, y, b: z, h: 3.3, warm: true }); }
  // shop goods under the cornice of the south and east fronts
  for (let k = 0; k < 8; k++) goods(s, cc(2.3 + k * 4.25, -2.5), U, k + 11);
  for (let k = 0; k < 7; k++) goods(s, cc(33.4, -0.8 + k * 4.55), V, k + 31);
}

export const square: Resort = {
  name: "square", zone: ZONES.square,
  pools: [{ p: POND, c: C.AZURE, rim: 0.7, bathers: false }],
  ground(g) {
    const all = () => true, paint = (p: P[], c: number) => g.paint(ccw(p), c, all);
    // red brick paving on every street
    paint(ZONES.square, C.BRICKS);
    // the City Center's own floor: pale concrete under the arcade and in the court
    paint(plot(-0.5, 34.5, -3.5, 34), C.CONCRETE);
    // the garden south of it
    paint([[23305, 13675], [23311, 13674.6], [23340, 13678], [23350, 13678], [23355, 13655], [23350, 13650], [23345, 13665]], C.CONCRETE);
    // the park: pale stone, a strip of earth and grass along the streets where the frames stand
    paint(PARK, C.PLAZA);
    paint([...[13717, 13695, 13678, 13657].map((y): P => [kerb(y) + 3.6, y]), ...[13657, 13678, 13695, 13717].map((y): P => [kerb(y) + 7.6, y])], C.MOWN);
    paint([[kerb(13719) + 3.6, 13718], [23381, 13720.5], [23381, 13713], [23369, 13709.5], [kerb(13708) + 6, 13708]], C.MOWN);
    paint([[23398, 13712], [23419, 13706], [23419, 13720], [23398, 13724]], C.MOWN);
    paint([[23406, 13698], [23419.5, 13690], [23419.5, 13666], [23411, 13680], [23405, 13688]], C.MOWN);
    paint([[23413.5, 13696.5], [23421, 13697.5], [23421, 13691], [23416, 13690]], C.PLAZA);
    // the pink flourishes of the paving
    for (const l of [[[23357, 13710], [23367, 13707.5], [23377, 13703], [23383, 13694], [23381, 13688.5], [23373, 13690], [23368, 13695], [23362, 13703]],
      [[23394, 13675.5], [23403, 13677.5], [23410, 13683], [23411.5, 13689.5], [23405, 13689], [23398, 13683.5]],
      [[23353, 13699], [23359, 13696], [23365, 13699], [23372, 13707], [23369, 13711], [23362, 13705]]] as P[][]) paint(curve(l, 5), C.TERRACE);
    // the leaf beds in their pale kerbs, the crescent lawn
    for (const p of [BED_NW, BED_SE, CRESCENT]) { g.ring(p, 0.7, C.RIM); paint(p, C.LAWN); }
    // pale lines sweeping across the stone, and the grey-green arcs before the amphitheatre
    g.way([[23379, 13690], [23383.5, 13683], [23385, 13675], [23382, 13668], [23377, 13663]], 0.55, C.RIM);
    g.way([[23388.5, 13688], [23389, 13680], [23386.5, 13672], [23381.5, 13665]], 0.55, C.RIM);
    for (const r of [8.2, 11.2]) g.way(arc(A, r + 1.2, -128, -20, 24), 1.5, C.SQUARE);
    g.way(arc(A, 14, A0, A1, 20), 0.6, C.SLATE);
    // the white walk that hugs the pond's east side, and the paving round it
    g.way([[23391.5, 13713], [23395.6, 13708.5], [23398.8, 13703], [23399.8, 13697], [23397.6, 13691], [23393, 13686.5]], 1.5, C.RIM);
    g.way([[23385, 13710.5], [23381.8, 13703], [23382, 13695], [23386, 13689.5]], 0.6, C.RIM);
    // kerbs along the streets
    for (const l of [KERB_W, KERB_E, [[23345.2, 13721.4], [23368, 13725], [23390, 13727.4], [23420, 13722]] as P[], [[23420.6, 13720], [23421, 13690], [23423, 13653]] as P[], [[23422.5, 13652.4], [23398, 13651.4], [23362, 13653.4]] as P[]]) g.way(l, 0.45, C.FENCE);
    // the trees' square pits in the pavement of the west side
    for (let y = 13656; y < 13714; y += 6.4) paint(rect([kerb(y) + 1.3, y], [0.26, -0.97], 1.7, 1.7), C.SOIL);
  },
  shapes(s) {
    cityCenter(s); amphitheatre(s); zabita(s); kiosk(s);
    const z = s.heightAt(...A);
    // the pond: its island with the lamp, white water at the jets
    s.prism(ccw(ISLAND), z - 0.3, z + 0.34, plain(0xe6dcc6, 0xbc8f84));
    mast(s, [23391, 13695.6], 6.5);
    for (const q of [[23390, 13708], [23386, 13699], [23395, 13699.5], [23391.5, 13690]] as P[]) { s.turn(q[0], q[1] - 0.2, [[z, 0.7], [z + 0.14, 0.45], [z + 0.45, 0.12]], 0xeafafc); s.turn(q[0] + 0.7, q[1], [[z, 0.4], [z + 0.2, 0.1]], 0xeafafc); }
    // black benches round the pond, at the leaf beds and before the amphitheatre
    const bench = (q: P, u: P) => { if (!s.on(q)) return; const h = s.heightAt(...q); s.box(q[0], q[1], u, 2, 0.6, h + 0.34, h + 0.52, plain(0x33363a, 0x45494e)); for (const e of [-0.8, 0.8]) s.box(q[0] + u[0] * e, q[1] + u[1] * e, u, 0.16, 0.55, h, h + 0.35, plain(0x25282c)); };
    for (const [x, y, ux, uy] of [[23381.2, 13707, 0.45, 0.9], [23380.4, 13700, 0, 1], [23382, 13692.5, 0.55, -0.83], [23401.4, 13702, 0.1, 1], [23401.2, 13695, -0.3, 0.95], [23401, 13690, -0.7, 0.7], [23381, 13685, 0.6, -0.8], [23383, 13676.5, 0.15, -1], [23381, 13669, -0.45, -0.9], [23408, 13681, 0.8, 0.6]]) bench([x, y], [ux, uy]);
    // the plaza's lamps
    for (const q of [[23357, 13699], [23379.5, 13712], [23402, 13707.5], [23406.5, 13692], [23393, 13676], [23379, 13679], [23377.5, 13660], [23418, 13708]] as P[]) mast(s, q);
    // the rows of wooden frames along the west, the north and the south
    for (let y = 13658; y < 13711; y += 2.5) if (Math.abs(y - 13697) > 4) frame(s, [kerb(y) + 6.6, y], [0.26, -0.97]);
    for (let x = 23356; x < 23380; x += 2.5) frame(s, [x, 13720.4 + (x - 23356) * 0.12], [0.99, 0.12]);
    for (let x = 23365; x < 23382; x += 2.5) frame(s, [x, 13655.4], [1, 0]);
    // the small palms on the north lawn, and clipped hedges
    for (const [x, y] of [[23363, 13722], [23370, 13722.5], [23377, 13723], [23401, 13722]]) s.add({ k: "palm", x, y, b: z, h: 1.3, r: 1.2, seed: x });
    s.hedge([[23381, 13711.5], [23386, 13710.5]], 0.6, 1, 71); s.hedge([[23398.5, 13710.5], [23405, 13705], [23406, 13700]], 0.6, 1, 72); s.hedge([[23377.8, 13676], [23377.2, 13668.5], [23375, 13663.5]], 0.45, 0.8, 73);
    s.hedge([[23396.6, 13678.6], [23402, 13681.8]], 0.55, 0.9, 74); s.hedge([[23373.5, 13696], [23379.5, 13693.6]], 0.55, 0.9, 75);
    // a long white bench-wall and a pergola in the north
    s.box(23377, 13712.3, [0.9, -0.43], 8.6, 0.9, z, z + 0.7, plain(0xe9e5dc, 0xf6f3ec));
    for (let k = 0; k < 3; k++) s.box(23394, 13714.8 + k * 2.7, [0.97, 0.24], 5.2, 0.55, z + 2.7, z + 2.9, plain(0xe9e5dc, 0xf6f3ec, { airy: true }));
    for (const [x, y] of [[23391.8, 13714.2], [23396.2, 13715.4], [23391.8, 13719.6], [23396.2, 13720.8]]) s.rod([x, y], z, [x, y], z + 2.8, 0.14, 0xd9d3c6);
    camel(s, [23359.8, 13702.2]);
    column(s, [23420.4, 13655.2], 2.6); column(s, [23373.5, 13656], 2.2);
    // the trees of the park, clipped round; young feathery ones in the pits along the west street
    for (const [i, [x, y, r, kind = "leaf"]] of TREES.entries()) s.tree([x, y], r, kind, 500 + i, kind === "pine" ? 10.5 : r * 1.55 + 1.6);
    for (let y = 13656; y < 13714; y += 6.4) s.tree([kerb(y) + 1.3, y], 1.7, "leaf", Math.round(y), 4.6);
    // Süleyman Demirel Caddesi: tall date palms in beds of red brick on the shops' side, the two kinds of lamps
    for (const [i, [x, y]] of ([[23338.4, 13713], [23341, 13704], [23343.4, 13696], [23345.4, 13688.5], [23348.4, 13678.5], [23350, 13669], [23352, 13660]] as P[]).entries()) {
      const h = s.heightAt(x, y); s.box(x, y, [0.26, -0.97], 2.2, 1.6, h, h + 0.45, plain(BRICK_RED, 0x6a7a3a));
      s.bush(x + 0.3, y - 0.8, 0.55, 600 + i, h + 0.3); s.add({ k: "palm", x, y, b: h, h: 10 + hash(i, 81) * 1.6, r: 3, seed: 620 + i });
    }
    for (const [x, y] of [[23339.4, 13708], [23344.6, 13691.5], [23349, 13673.5], [23352.6, 13655]]) bellLamp(s, [x, y]);
    for (const y of [13712, 13690, 13668]) flagLamp(s, [kerb(y) + 0.6, y], [-0.96, -0.27]);
    for (const [x, y] of [[23356, 13725], [23396, 13727.6], [23421.4, 13702], [23421.8, 13668]]) flagLamp(s, [x, y], [0.2, 0.98]);
    // cars parked along the park's edge of the streets
    for (const [i, [x, y]] of ([[kerb(13704) - 1.5, 13704], [kerb(13683) - 1.5, 13683], [kerb(13677) - 1.5, 13677]] as P[]).entries()) s.car(x, y, [0.26, -0.97], 7100 + i * 7);
    for (const [i, y] of [13709, 13689, 13682, 13668].entries()) s.car(23425.6, y, [0.04, -1], 7200 + i * 5);
    for (const [i, x] of [23382.8, 23396, 23401.4, 23404.6].entries()) s.car(x, 13649 + (i > 1 ? 0.4 : 0), [0.05, 1], 7310 + i * 3);
    // people strolling, sitting at the shops
    s.crowd([[23380, 13664], [23404, 13672], [23402, 13690], [23382, 13688]], 9, 41);
    s.crowd([[23354, 13694], [23381, 13700], [23380, 13712], [23358, 13712]], 6, 42);
    s.crowd([[23398, 13692], [23408, 13692], [23407, 13710], [23399, 13710]], 4, 43);
    s.crowd([cc(2, -5.5), cc(30, -5.5), cc(30, -4), cc(2, -4)], 6, 44);
    // tables of the tea garden under the east trees
    for (const [i, [x, y]] of ([[23407, 13694], [23408.5, 13699], [23412, 13697], [23411, 13705], [23415, 13707], [23406, 13703.5]] as P[]).entries()) { s.table([x, y], i % 2 ? 0xc8362c : 0xf4f1ea, i); if (i % 2 === 0) s.parasol([x + 1.4, y + 0.6], 0xd23b32, 1.5); }
  },
  tree: () => null,
};
