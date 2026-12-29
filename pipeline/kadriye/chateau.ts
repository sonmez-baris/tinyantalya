// The castle of The Land of Legends and what lies in front of it: the ring of round towers about one very tall one, the back stage under its canopy, the arcade
// with its five towers along the water, the northern basin with its stepped banks, the white floating stage and the team of white-and-gold horses, the palms on
// the far bank. Positions from Google's satellite picture of 2026 (tall things lean north by about 0.8 m per metre of height there, so every foot was moved
// back), heights and shapes from photographs (web/chateau, web/kingdom, aerial/03, marinart/08): balcony of the great tower at 42 m, its tip 82 m and the flag
// pole 89 m, the ring towers 28 to 33 m, the inner ones 43 to 47 m, the arcade 11 m and its parapet, its towers 33 m.
import type { P } from "../geo.ts";
import { C, Roof, Tex, type Prism } from "../shapes.ts";
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import { hash, inside, lengthOf, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { wide, type Sign } from "../signs.ts";
import { curve, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WALL = 0xf2d6ae, PALE = 0xf7e6cb, TRIM = 0xfff8ea, PANE = 0x5c3f30, GLASS = 0x40505e, LATTICE = 0xddc19a, TILE = 0xbc5232, GOLD = 0xd29c3c, STONE = 0x9b9890, DECK = 0xbfa789, SLATE = 0x7d7f86;
/** What the floodlights add at night: warm gold below, pink on the towers, purple on the great spire, crimson on the small ones. */
const WARM = 0x80501c, PINK = 0xa0286c, PURPLE = 0x5a22a0, CRIMSON = 0x8a1022, BRIGHT = 0xd89c50, LIT = 0xffc468;

/** The middle of the castle, and the way its door looks: down the basin, 30 degrees south of east. */
const MID: P = [23407, 12710], FRONT = -30;
const rad = (a: number) => (a * Math.PI) / 180;
/** A point round the castle: `th` degrees from the door, counter-clockwise, `r` metres from the middle. */
const at = (th: number, r: number, c: P = MID): P => [c[0] + Math.cos(rad(th + FRONT)) * r, c[1] + Math.sin(rad(th + FRONT)) * r];
const tone = (c: number, k: number, g = k, b = k) => (Math.min(255, Math.round((c >> 16) * k)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * g)) << 8) | Math.min(255, Math.round((c & 255) * b));
/** A wall looking along (nx, ny) with the sun behind it would turn blue-grey: its stone is painted warmer beforehand. */
const sunned = (c: number, nx: number, ny: number) => (nx * 0.916 - ny * 0.401 < -0.1 ? tone(c, 1.3, 1.16, 0.98) : c);
/** How strongly a wall looking along (nx, ny) catches the floodlights: more from the front than from the side. */
const flood = (c: number | undefined, nx: number, ny: number) => (c === undefined ? undefined : tone(c, 0.55 + 0.6 * Math.max(0, nx * 0.45 - ny * 0.9)));
const outward = (a: P, b: P): P => { const [dx, dy] = unit(a, b); return [dy, -dx]; };
const add2 = ([x, y]: P, [u, v]: P, k: number): P => [x + u * k, y + v * k];

function draw(s: Stage) {
  const { add, box, prism, heightAt, on, person, lamp, palm, tree } = s;
  if (!on(MID) && !on([23470, 12650])) return;
  const G = heightAt(...MID);

  const lathe = (p: P, prof: P[], c: number, tex: number = Tex.PLAIN, neon?: number) => { if (on(p)) add({ k: "lathe", x: p[0], y: p[1], prof: prof.map(([h, r]): P => [G + h, r]), tex, c, seed: Math.round(p[0] * 3 + p[1]), neon }); };
  const bar = (a: P, za: number, b: P, zb: number, r: number, c: number, neon?: number, r1 = r) => { if (on(a)) add({ k: "limb", from: [a[0], a[1], G + za], to: [b[0], b[1], G + zb], r0: r, r1, c, airy: true, dark: true, neon }); };
  const flat = (p: P[], z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => { if (on(p[0])) prism(ccw(p), G + z0, G + z1, plain(wc, rc, { bright: true, ...o })); };
  /** A thin slab standing against a wall that looks along n: its middle at p, `l` long, proud of the wall by `d`. */
  const slab = (p: P, n: P, l: number, d: number, z0: number, z1: number, c: number, neon?: number, sign?: Sign) => { const q = add2(p, n, d / 2); if (on(q)) box(q[0], q[1], [-n[1], n[0]], l, d, G + z0, G + z1, plain(sunned(c, ...n), c, { airy: true, bright: true, neon, sign })); };
  /** A drum of many sides, each floodlit by the way it looks: slices from the middle to the corners `p` (counter-clockwise). */
  const drum = (mid: P, p: P[], z0: number, z1: number, wc: number, rc: number, neon?: number) => {
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = outward(a, b); flat([add2(mid, n, -0.4), a, b], z0, z1, sunned(wc, ...n), rc, { neon: flood(neon, ...n) }); });
    if (neon !== undefined) flat(p, z1, z1 + 0.06, rc);   // the roof itself stays dark
  };
  const ngon = (c: P, r: number, n: number, turned = 0): P[] => Array.from({ length: n }, (_, k): P => { const a = rad(-90 + 180 / n + turned + (k * 360) / n); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  /** An arched opening on a wall that looks along n: white surround, dark pane, a pointed top, lit or not at night. */
  const arch = (p: P, n: P, w: number, z0: number, z1: number, o: { pane?: number; neon?: number; frame?: number; d?: number; mullion?: boolean } = {}) => {
    if (n[1] > 0.3) return;
    const { pane = PANE, neon, frame = TRIM, d = 0.12, mullion } = o, spring = z1 - w * 0.6;
    slab(p, n, w + 0.5, d, z0, spring + 0.15, frame, neon === undefined ? undefined : tone(neon, 0.45)); slab(p, n, w * 0.86, d, spring, z1 + 0.05, frame, neon === undefined ? undefined : tone(neon, 0.45)); slab(p, n, w * 0.46, d, z1 - 0.1, z1 + 0.35, frame);
    slab(p, n, w, d + 0.08, z0, spring, pane, neon); slab(p, n, w * 0.68, d + 0.08, spring, spring + w * 0.34, pane, neon); slab(p, n, w * 0.34, d + 0.08, spring + w * 0.33, z1 - 0.1, pane, neon);
    if (mullion) slab(p, n, 0.18, d + 0.14, z0, spring + w * 0.3, frame);
  };
  /** A ring of white moulding: a cornice of radius r, `h` thick. */
  const cornice = (p: P, z: number, r: number, h = 0.45, neon?: number) => lathe(p, [[z, r - 0.25], [z + h * 0.45, r], [z + h, r]], TRIM, Tex.PLAIN, neon);
  /** A pointed tiled roof flaring at the eave, with a finial and a small flag. */
  const cone = (p: P, eave: number, tip: number, r: number, c: number, seed: number, neon = CRIMSON) => {
    lathe(p, [[eave - 0.35, r * 0.88], [eave, r], [eave + 0.6, r * 0.8], [eave + 2, r * 0.56], [tip, 0.12]], c, Tex.TILES, neon);
    lathe(p, [[tip - 0.2, 0.2], [tip + 0.3, 0.3], [tip + 0.5, 0.09], [tip + 2, 0.08]], 0xd9b060);
    const f = pick([0xd23b2e, 0xd23b2e, 0xf0c33c, 0x2f8f6b, 0x2f6fae], hash(seed, 41));
    if (on(p)) { box(p[0] + 0.55, p[1], [1, 0], 1, 0.12, G + tip + 1.2, G + tip + 1.95, plain(f, f, { airy: true })); box(p[0] + 1.3, p[1], [1, 0], 0.5, 0.12, G + tip + 1.35, G + tip + 1.75, plain(f, f, { airy: true })); }
  };
  /** A slender round tower: an eight-sided shaft with arched openings, a cornice, an open lantern on colonnettes, the roof. */
  const spire = (p: P, r: number, eave: number, tip: number, seed: number, o: { roof?: number; from?: number; wall?: number; glow?: number } = {}) => {
    const { roof = TILE, from = 0, wall = WALL, glow = seed % 3 === 1 ? WARM : PINK } = o, shaft = eave - 2.7, oct = ngon(p, r, 8);
    drum(p, oct, from, shaft, wall, wall, glow);
    if (!from) { drum(p, ngon(p, r + 0.25, 8), 0, 1.1, PALE, PALE); cornice(p, 8.6, r + 0.32, 0.5, tone(BRIGHT, 0.5)); }
    const lower = Math.max(from, shaft - 9);
    oct.forEach((a, i) => {
      const b = oct[(i + 1) % 8], n = outward(a, b); if (n[1] > -0.25) return; const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w = Math.min(0.95, r * 0.44);
      if (!from) arch(m, n, w, 1.3, 6.8, { neon: tone(glow, 1.7) });
      arch(m, n, w, Math.max(lower, from ? from + 0.8 : 10), shaft - 1.1, { pane: LATTICE, neon: tone(LIT, 0.8) });
    });
    cornice(p, shaft - 0.25, r + 0.45, 0.55, tone(BRIGHT, 0.7));
    lathe(p, [[shaft, r * 0.55], [eave, r * 0.55]], 0x8a7058, Tex.PLAIN, BRIGHT);
    for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 22), q: P = [p[0] + Math.cos(a) * r * 0.9, p[1] + Math.sin(a) * r * 0.9]; lathe(q, [[shaft + 0.3, 0.19], [eave - 0.3, 0.19]], TRIM, Tex.PLAIN, tone(BRIGHT, 0.75)); }
    cornice(p, eave - 0.6, r * 1.1, 0.45);
    cone(p, eave, tip, r * 1.25, roof, seed);
  };

  // ---- the ground storey: a many-sided wall from tower to tower, 10.4 m high, a terrace with a white parapet on it ----
  const RING = [-154, -124, -84, -45, -14, 14, 45, 84, 124, 152], base = RING.map(th => at(th, 19.4));
  drum(MID, base, 0, 10.4, WALL, DECK, WARM);
  base.forEach((a, i) => {
    const b = base[(i + 1) % base.length], n = outward(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    slab(m, n, l, 0.35, 9.2, 9.75, TRIM, tone(BRIGHT, 0.55)); slab(m, n, l, 0.25, 10.4, 11.15, PALE);
    if (RING[i] === -14) return;   // the door has a bay of its own
    arch(m, n, 3.1, 0.2, 7.4, { pane: GLASS, neon: tone(LIT, 0.55), mullion: true });
    for (const e of [-3.3, 3.3]) if (l > 8.5) arch(add2(m, u, e), n, 0.85, 1.2, 6.6, { neon: tone(LIT, 0.5) });
  });
  // the door: a bay standing forward with the great arch of the shop and the name above it
  {
    const n: P = [Math.cos(rad(FRONT)), Math.sin(rad(FRONT))], mid = at(0, 18.4), face = add2(mid, n, 4.8), u: P = [-n[1], n[0]];
    box(add2(mid, n, 2.4)[0], add2(mid, n, 2.4)[1], u, 6.8, 4.8, G, G + 12.2, plain(PALE, 0xcdbfa6, { bright: true, neon: flood(WARM, ...n) }));
    box(add2(mid, n, 2.4)[0], add2(mid, n, 2.4)[1], u, 6, 4, G + 12.2, G + 12.3, plain(0xcdbfa6));
    arch(face, n, 3.8, 0.1, 7.2, { pane: GLASS, neon: LIT, mullion: true }); slab(face, n, 3.2, 0.36, 4.3, 5.1, 0x2b2622, tone(LIT, 0.5));
    const name = (text: string, cell: number, rise: number, z: number) => slab(face, n, 6.6, 0.3, z, z + rise * 5 + 0.2, TRIM, tone(BRIGHT, 0.9), { text, colours: [0x2b2622], cell, rise, left: (6.6 - wide(text) * cell) / 2, up: 0.1 });
    name("LEGENDS", 0.22, 0.36, 8.1); name("THE LAND OF", 0.15, 0.2, 10.2);
    slab(face, n, 7.3, 0.55, 12.1, 12.7, TRIM, tone(BRIGHT, 0.7));
    for (const e of [-3.1, 3.1]) slab(add2(face, u, e), n, 0.6, 0.45, 0, 12.6, TRIM, tone(WARM, 0.8));
  }
  // ---- the second storey, set back: two rows of small arched windows with carved grilles ----
  const second = ngon(MID, 14.8, 16, FRONT);
  drum(MID, second, 10.4, 17.2, WALL, DECK, PINK);
  second.forEach((a, i) => {
    const b = second[(i + 1) % second.length], n = outward(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b); if (n[1] > 0.3) return;
    for (const e of [-1.4, 1.4]) { arch(add2(m, u, e), n, 1.55, 10.9, 13.2, { neon: tone(LIT, 0.7), mullion: true }); arch(add2(m, u, e), n, 1.55, 14.1, 16.3, { neon: tone(LIT, 0.55), mullion: true }); }
    slab(m, n, 5.85, 0.3, 13.55, 13.9, TRIM); slab(m, n, 5.9, 0.45, 16.8, 17.4, TRIM, tone(BRIGHT, 0.6)); slab(m, n, 5.9, 0.2, 17.4, 18.2, PALE);
  });
  // gables on every other side of its terrace
  second.forEach((a, i) => {
    const b = second[(i + 1) % second.length], n = outward(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (i % 2 && n[1] < 0.3) for (let k = 0; k < 4; k++) slab(add2(m, n, -0.5), n, 3.4 - k * 0.9, 0.35, 18.2 + k * 0.5, 18.75 + k * 0.5, k === 3 ? TRIM : PALE, tone(BRIGHT, 0.5));
  });
  // ---- the third storey: tall arched windows, balconies with white rails ----
  const third = ngon(MID, 9.2, 12, FRONT);
  drum(MID, third, 17.2, 30, WALL, DECK, 0x8c2c50);
  third.forEach((a, i) => {
    const b = third[(i + 1) % third.length], n = outward(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b); if (n[1] > 0.3) return;
    for (const z of [18.6, 24.4]) {
      for (const e of [-1.1, 1.1]) arch(add2(m, u, e), n, 1.15, z, z + 4, { neon: tone(LIT, z > 20 ? 0.6 : 0.8), pane: (i + (z > 20 ? 1 : 0)) % 2 ? PANE : LATTICE });
      if ((i + (z > 20 ? 1 : 0)) % 2) { slab(m, n, 3.4, 1, z - 0.4, z - 0.05, TRIM); slab(add2(m, n, 0.85), n, 3.4, 0.18, z + 0.65, z + 0.95, TRIM, tone(BRIGHT, 0.6)); for (let e = -1.6; e <= 1.6; e += 0.64) slab(add2(add2(m, u, e), n, 0.85), n, 0.2, 0.16, z - 0.1, z + 0.7, TRIM); }
    }
    slab(a, outward(third[(i + 11) % 12], b), 0.55, 0.3, 17.2, 30, TRIM, tone(WARM, 1.1));
  });
  cornice(MID, 29.4, 9.8, 0.8, tone(BRIGHT, 0.75));
  lathe(MID, [[30.2, 9.1], [30.3, 9.1]], DECK);
  // ---- the great tower: a drum of tall pointed lattices, the wide balcony at 42 m, a glazed gallery, a second lattice, windows, the spire ----
  const lattice = (r: number, sides: number, z0: number, z1: number, glow: number) => {
    const p = ngon(MID, r, sides, FRONT), w = 2 * r * Math.sin(Math.PI / sides) - 0.65;
    drum(MID, p, z0, z1, PALE, PALE, tone(glow, 0.55));
    p.forEach((a, i) => {
      const b = p[(i + 1) % sides], n = outward(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b); if (n[1] > 0.3) return;
      arch(m, n, w, z0 + 0.8, z1 - 2.1, { pane: LATTICE, neon: glow, mullion: true });
      for (let z = z0 + 1.8; z < z1 - 3; z += 1.3) slab(m, n, w * 0.8, 0.3, z, z + 0.18, TRIM, tone(glow, 0.6));
      for (let k = 0; k < 4; k++) { const e = -w * 0.6 + (k * w * 1.2) / 3; slab(add2(m, u, e), n, 0.3, 0.2, z1 - 2 + (k % 2) * 0.6, z1 - 0.9 + (k % 2) * 0.5, TRIM, tone(glow, 0.8)); }
      slab(a, outward(p[(i + sides - 1) % sides], b), 0.35, 0.3, z0, z1, TRIM, tone(glow, 0.7));
    });
  };
  lattice(5.3, 12, 30, 41, 0xc8862c);
  lathe(MID, [[40, 5.3], [40.8, 6], [41.6, 7], [42.5, 7.1]], TRIM, Tex.FLUTES, BRIGHT);
  lathe(MID, [[42.5, 6.5], [42.6, 6.5]], DECK);
  for (let k = 0; k < 36; k++) { const a = rad(k * 10), b = rad(k * 10 + 10), q: P = [MID[0] + Math.cos(a) * 6.85, MID[1] + Math.sin(a) * 6.85]; if (Math.sin(a) > 0.6) continue; bar(q, 42.5, q, 43.7, 0.13, TRIM); bar(q, 43.7, [MID[0] + Math.cos(b) * 6.85, MID[1] + Math.sin(b) * 6.85], 43.7, 0.14, TRIM, tone(BRIGHT, 0.7)); }
  const gallery = ngon(MID, 4.3, 10, FRONT + 18);
  drum(MID, gallery, 42.5, 47, PALE, PALE, 0x503898);
  gallery.forEach((a, i) => { const b = gallery[(i + 1) % 10], n = outward(a, b); arch([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n, 1.5, 43, 46.3, { pane: GLASS, neon: tone(LIT, 0.65) }); });
  cornice(MID, 46.7, 4.8, 0.7, tone(BRIGHT, 0.8));
  lattice(3.9, 10, 47.4, 54.6, 0x9a7a30);
  cornice(MID, 54.3, 4.7, 0.9, BRIGHT);
  const band = ngon(MID, 3.5, 10, FRONT);
  drum(MID, band, 55.2, 59, PALE, PALE, 0x7a2c80);
  band.forEach((a, i) => { const b = band[(i + 1) % 10], n = outward(a, b); arch([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n, 1.2, 55.6, 58.3, { neon: tone(LIT, 0.6) }); });
  lathe(MID, [[58.6, 3.7], [59.3, 4.3], [60, 4.3]], TRIM, Tex.FLUTES, BRIGHT);
  lathe(MID, [[59.9, 3.95], [61.4, 3.35], [65, 2.5], [82, 0.14]], TILE, Tex.TILES, PURPLE);
  lathe(MID, [[81.6, 0.25], [82.4, 0.45], [82.9, 0.1], [89, 0.09]], 0xd9b060);
  if (on(MID)) for (const [e, l, z] of [[0.9, 1.6, 87], [2.3, 1.2, 87.2]] as const) box(MID[0] + e, MID[1], [1, 0], l, 0.12, G + z, G + z + 1.5, plain(0xd8262c, 0xd8262c, { airy: true, neon: 0x50080c }));

  // ---- the ring of towers round it: the four about the door, the sides and the back, and five taller ones close to the great tower ----
  const ring: [th: number, r: number, R: number, eave: number, tip: number][] = [[124, 20, 1.7, 18, 30], [152, 19, 1.55, 17, 28.5], [-154, 20, 1.6, 17.5, 29], [84, 20, 1.75, 19, 31], [-124, 20, 1.7, 18, 30], [45, 20.6, 1.85, 19, 31], [-84, 20.4, 1.8, 18.5, 30.5], [14, 20.4, 2, 20, 33], [-45, 20.6, 1.85, 19, 31], [-14, 20.4, 2, 20, 33]];
  const tall: typeof ring = [[170, 9.6, 1.6, 31, 43], [112, 11, 1.7, 32, 44], [-130, 10.6, 1.7, 31, 43], [62, 11.4, 1.8, 32, 44.5], [-60, 11.4, 1.85, 33, 46], [20, 11.8, 1.9, 34, 47]];
  [...tall, ...ring].map(([th, r, R, eave, tip], i) => ({ p: at(th, r), R, eave, tip, i, high: i < tall.length })).sort((a, b) => b.p[1] - a.p[1]).forEach(({ p, R, eave, tip, i, high }) => spire(p, R, eave, tip, i, { from: high ? 17 : 0 }));

  // ---- behind: the open stage that looks to the amphitheatre, two golden spires beside it, the curved canopy with the name on its edge ----
  {
    const A: P = [23398.5, 12736.5], B: P = [23380.5, 12725], house: P[] = ccw([B, [23391, 12713.5], [23401, 12726], A]);
    flat(house, 0, 11.6, WALL, SLATE, { neon: tone(PINK, 0.7), roof: Roof.HIP, slope: 0.5 });
    house.forEach((a, i) => { const b = house[(i + 1) % house.length], n = outward(a, b), u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n[1] > 0) return; slab([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n, l, 0.3, 11.6, 12.4, TRIM); for (let e = 2.2; e < l - 1.5; e += 3.2) { arch(add2(a, u, e), n, 1.5, 0.8, 5.2, { neon: tone(LIT, 0.5) }); arch(add2(a, u, e), n, 1.3, 6.6, 9.8, { neon: tone(LIT, 0.45) }); } });
    const front = curve([A, [23393.5, 12740], [23386, 12738.5], [23380.5, 12733], B, [23386, 12727], [23392, 12731]], 4);
    flat([[23382, 12726], [23389, 12737], [23396, 12737], [23396, 12731]], 0, 1.3, 0x3a3440, 0x5a5268, { neon: 0x5a1c9a });
    flat(front, 12.6, 14.2, TRIM, 0xb9b4ac, { neon: 0x45205e });
    for (let k = 0; k < 6; k++) bar([23382.5 + k * 2.9, 12729 + Math.sin((k / 5) * 2.6) * 4], 14.3, [23388 + k * 1.9, 12727.5 + k * 0.8], 14.35, 0.12, 0x8c8880);
    for (const [x, y] of [[23385, 12736.5], [23393, 12739]] as P[]) bar([x, y], 0, [x, y], 12.6, 0.3, TRIM, 0x7a2ab0);
    walk([[23381, 12732.5], [23386.5, 12737.8], [23393, 12739.3], [23397.5, 12737]], 1.25, 0.8, (x, y, dx, dy, d) => { const k = Math.round(d / 1.25), c = k % 3 === 1 ? pick([0xd23b2e, 0x2f6fae, 0xf0a030, 0x8a4fa8, 0x3f9a4f], hash(k, 43)) : 0xffffff; if (on([x, y])) box(x, y, [dx, dy], 0.95, 0.3, G + 14.2, G + 15.6, plain(c, c, { airy: true, neon: tone(c, 0.8) })); });
    for (const [p, i] of [[A, 0], [B, 1]] as const) spire(p, 2.3, 23, 35.5, 90 + i, { roof: GOLD, glow: WARM });
  }

  // ---- the arcade along the water: a building of 12 m that narrows to its south-east end, raised bays with great arches between narrow ones, five towers, square with cut corners ----
  {
    const F0: P = [23431, 12650.6], F1: P = [23497, 12617], u = unit(F0, F1), n: P = [u[1], -u[0]];
    const plan: P[] = ccw([[23420, 12668], F0, F1, [23501, 12615], [23498.5, 12619], [23482.5, 12632], [23464.6, 12647], [23445, 12660], [23426.5, 12672], [23423, 12679.5], [23415.5, 12678.5]]);
    flat(plan, 0, 11, sunned(WALL, n[0], n[1]), 0xb9a992, { roof: Roof.FLAT, neon: tone(WARM, 0.8) });
    // the low link to the castle, an arch through it
    flat([[23415.5, 12678.5], [23423, 12679.5], [23421, 12691], [23413.5, 12689]], 0, 8, WALL, 0xb9a992, { roof: Roof.FLAT, neon: tone(WARM, 0.8) });
    arch([23422, 12685.3], outward([23423, 12679.5], [23421, 12691]), 3.4, 0.2, 6, { pane: GLASS, neon: tone(LIT, 0.5) });
    flat([[23432.5, 12652.8], [23492, 12622.5], [23493.5, 12624.5], [23481, 12633], [23463, 12647], [23444, 12659.5], [23434, 12662]], 11, 11.25, 0xb4a28a);
    // the two sides of its north-western end, towards the castle
    for (const [a, b] of [[[23415.5, 12678.5], [23420, 12668]], [[23420, 12668], F0]] as [P, P][]) { const m = outward(a, b), v = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let e = 3; e < l - 2; e += 5) { arch(add2(a, v, e), m, 2.4, 0.3, 7.6, { pane: GLASS, neon: tone(LIT, 0.45) }); slab(add2(a, v, e + 2.5), m, 0.6, 0.4, 0, 12.4, TRIM); } slab([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m, l, 0.35, 9.2, 9.8, TRIM, tone(BRIGHT, 0.5)); }
    for (const [k, d] of [3.5, 10.5, 17.5, 25, 32.5, 40, 47.5, 55.5, 63, 70].entries()) {
      const p = add2(F0, u, d), great = k % 2 === 0;
      if (great) { slab(p, n, 7.2, 0.5, 0, 12.9, PALE, tone(WARM, 0.75)); slab(p, n, 7.6, 0.75, 12.6, 13.2, TRIM, tone(BRIGHT, 0.55)); }
      arch(add2(p, n, great ? 0.5 : 0), n, great ? 3.7 : 2.2, 0.4, great ? 8.3 : 6.8, { pane: GLASS, neon: tone(LIT, great ? 0.6 : 0.4), mullion: great });
      if (!great) { slab(p, n, 3.8, 0.3, 9, 9.6, TRIM, tone(BRIGHT, 0.5)); slab(p, n, 3.8, 0.2, 11, 11.8, TRIM); }
      for (const e of great ? [-3.3, 3.3] : []) slab(add2(add2(p, u, e), n, 0.5), n, 0.6, 0.3, 0, 14, TRIM, tone(WARM, 0.8));
    }
    slab(add2(F0, u, 37), n, 74, 0.6, 0, 0.8, STONE);
    // parapet blocks along the far side of the roof
    walk([[23427, 12671.5], [23445, 12659.2], [23464.5, 12646], [23482, 12631.5], [23497, 12619]], 3.2, 1.6, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 1.1, 0.5, G + 11, G + 12.6, plain(TRIM, TRIM, { airy: true })); });
    for (const [i, p] of ([[23425.8, 12671], [23445, 12658.5], [23464.5, 12645], [23482.3, 12630], [23498.3, 12615]] as P[]).entries()) {
      const r = 2.35, oct = ([[1, 0.55], [0.55, 1], [-0.55, 1], [-1, 0.55], [-1, -0.55], [-0.55, -1], [0.55, -1], [1, -0.55]] as P[]).map(([a, b]): P => [p[0] + (a * u[0] - b * u[1]) * r, p[1] + (a * u[1] + b * u[0]) * r]);
      drum(p, oct, 0, 17.4, WALL, WALL, i % 2 ? WARM : PINK);
      cornice(p, 12, r + 0.45, 0.55, tone(BRIGHT, 0.55));
      oct.forEach((a, k) => { const b = oct[(k + 1) % 8], m = outward(a, b); if (m[1] > -0.25) return; const q: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wide = Math.hypot(b[0] - a[0], b[1] - a[1]) > 2; arch(q, m, wide ? 1.5 : 0.8, 12.8, 16.6, { pane: LATTICE, neon: LIT, mullion: wide }); if (i === 4) arch(q, m, wide ? 1.4 : 0.8, 1.2, 8, { neon: tone(LIT, 0.6) }); });
      cornice(p, 17.2, r + 0.55, 0.65, tone(BRIGHT, 0.75));
      lathe(p, [[17.7, 1.25], [20.4, 1.25]], 0x8a7058, Tex.PLAIN, BRIGHT);
      for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 22); lathe([p[0] + Math.cos(a) * 2.15, p[1] + Math.sin(a) * 2.15], [[17.8, 0.22], [20.2, 0.22]], TRIM, Tex.PLAIN, tone(BRIGHT, 0.75)); }
      cornice(p, 19.9, r + 0.25, 0.45);
      cone(p, 20.6, 33, 3.05, TILE, 60 + i);
    }
  }

  // ---- the basin: the terrace wall before the castle, steps down on both banks, the floating stage, the horses ----
  {
    // the dark boarded wall that ends the basin, a black rail on it
    const end: P[] = [[23428.5, 12697], [23432, 12702], [23433.6, 12710], [23434, 12719.5], [23436.5, 12724.5]];
    for (let i = 0; i + 1 < end.length; i++) { const a = end[i], b = end[i + 1], v = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (on(m)) box(m[0], m[1], v, l + 0.2, 0.8, G, G + 1.7, plain(0x6e3f2c, 0xd9d2c4)); }
    walk(end, 1.3, 0.3, (x, y) => bar([x, y], 1.7, [x, y], 2.8, 0.1, 0x22201f));
    for (let i = 0; i + 1 < end.length; i++) bar(end[i], 2.75, end[i + 1], 2.75, 0.09, 0x22201f);
    // steps of the far bank rise from the water in five tiers; a gap where a ramp goes down
    const NE0: P = [23437.5, 12724.6], NE1: P = [23497, 12672.6], v = unit(NE0, NE1), m: P = [-v[1], v[0]], len = Math.hypot(NE1[0] - NE0[0], NE1[1] - NE0[1]);
    for (let k = 0; k < 5; k++) for (const [from, to] of [[0, 40], [52, len]] as const) flat([add2(add2(NE0, v, from), m, k * 1.1), add2(add2(NE0, v, to), m, k * 1.1), add2(add2(NE0, v, to), m, (k + 1) * 1.1), add2(add2(NE0, v, from), m, (k + 1) * 1.1)], 0, 0.22 * (k + 1), k % 2 ? 0xb9b5ad : 0xcac6be, k % 2 ? 0xa9a59e : 0xc3bfb8);
    // and of the near bank, under the arcade's promenade
    const sw: P[] = [[23428.5, 12697], [23440, 12687], [23452, 12674], [23466, 12659.5], [23480, 12647.5], [23494, 12637]];
    for (let k = 0; k < 4; k++) for (let i = 0; i + 1 < sw.length; i++) { const a = sw[i], b = sw[i + 1], q = outward(a, b), up: P = [-q[0], -q[1]]; flat([add2(a, up, k), add2(b, up, k), add2(b, up, k + 1), add2(a, up, k + 1)], 0, 0.85 - 0.2 * k, k % 2 ? 0x9a978f : 0xaeaba3, k % 2 ? 0x8f8c85 : 0xb3b0a8); }
    // little flights of stairs across the steps
    for (const d of [8, 24, 62]) for (let k = 0; k < 10; k++) { const p = add2(add2(NE0, v, d), m, k * 0.55 + 0.27); if (on(p)) box(p[0], p[1], v, 1.6, 0.55, G, G + 0.11 * (k + 1) + 0.12, plain(0xd8d5cd)); }
    // the white floating stage on posts, rounded at its south-east end
    const deck: P[] = [[23459.6, 12675.2], [23462.5, 12679.5], [23465.5, 12686.3], [23475, 12680.7], [23485, 12672.3], [23490, 12665.5], [23489.2, 12659], [23484, 12655.4], [23477.5, 12656.8], [23473.5, 12662.5], [23465, 12671]];
    flat(deck, 0.4, 0.75, 0xe4ddd6, 0xe9dfdc, { neon: 0x241830 });
    for (let k = 1; k < 10; k++) { const a: P = add2([23462, 12678], [0.79, -0.61], k * 3.1), b = add2(a, [0.61, 0.79], 6.5 - (k > 7 ? (k - 7) * 1.4 : 0)); bar(add2(a, [0.61, 0.79], -1.2), 0.76, b, 0.76, 0.07, 0xcbc2bf); }
    walk([...deck, deck[0]], 1.9, 0.9, (x, y) => bar([x, y], 0, [x, y], 0.5, 0.17, 0xcfc9c2));
    // the string of lights round the stage's edge
    walk([...deck, deck[0]], 0.9, 0.4, (x, y, _dx, _dy, d) => bar([x, y], 0.78, [x, y], 0.8, 0.13, 0xf4f0f6, Math.round(d) % 2 ? 0x8a40d0 : 0x3a70d0));
    horses(s, G);
  }

  // ---- the promenade below the arcade: clipped round trees, black posts with chains, lamps ----
  walk([[23429, 12685.5], [23441, 12674.5], [23453, 12662.5], [23467, 12649.5], [23481, 12637], [23491, 12629.5]], 6.4, 1, (x, y, _dx, _dy, d) => { const k = Math.round(d); tree([x, y], 1.9, "citrus", 500 + k, 4.8); });
  for (const l of [[[23428, 12695.5], [23440, 12684.5], [23452, 12671.8], [23466, 12657.3], [23480, 12645.3], [23493, 12635.5]], [[23442, 12728.8], [23469, 12705.3]], [[23479, 12696.5], [23500, 12678]]] as P[][]) {
    walk(l, 2.2, 0.4, (x, y) => { bar([x, y], 0.8, [x, y], 1.85, 0.15, 0x1f1d1c); });
    walk(l, 2.2, 0.4, (x, y, dx, dy, d) => { if (d + 2.2 <= lengthOf(l)) bar([x, y], 1.6, [x + dx * 2.2, y + dy * 2.2], 1.6, 0.06, 0x2e2c2b); });
  }
  for (const q of [[23427, 12691], [23439.5, 12679.5], [23451, 12668.5], [23463, 12656.5], [23476, 12645], [23489, 12634.5], [23445, 12730], [23459, 12718], [23472, 12707], [23487, 12694.5], [23497, 12686], [23431, 12729], [23429, 12740]] as P[]) lamp(q, 4.6);
  // palms in two rows on the far bank
  for (let i = 0; i < 10; i++) for (const [j, off] of [[0, 7.6], [1, 10.8]] as const) { const d = 11 + i * 6.4 + j * 3.2, p: P = [23437.5 + d * 0.753 + off * 0.658, 12724.6 - d * 0.658 + off * 0.753]; if (p[1] < 12740 - (p[0] - 23436) * 0.875 - 0.8 && p[0] < 23499) palm(p, 6.5 + hash(i, j, 45) * 1.6, 700 + i * 2 + j, 2.1); }
  // benches, and great pots by the door
  for (const [x, y] of [[23434, 12686], [23447, 12672.5], [23461, 12659], [23474, 12647.8], [23486, 12637.8]] as P[]) if (on([x, y])) box(x, y, [0.74, -0.67], 2.2, 0.8, G, G + 0.6, plain(0x4a3a2c, 0x8a6a4a));
  for (let k = 0; k < 11; k++) { const th = -52 + k * 10.4; if (Math.abs(th) < 12) continue; const p = at(th, 25.2); lathe(p, [[0, 0.3], [0.7, 0.55], [0.8, 0.5]], 0x3b3230); lathe(p, [[0.8, 0.35], [1.2, 0.62], [2.1, 0.45], [2.5, 0.08]], 0x3f6a33); }

  // ---- the bridge over the basin's south-east end, where the canal goes on to the avenue ----
  {
    const a: P = [23492.5, 12634.5], b: P = [23504, 12643], v = unit(a, b), q: P = [-v[1], v[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < 10; k++) { const c = add2(a, v, ((k + 0.5) * l) / 10), h = 0.45 + Math.sin(((k + 0.5) / 10) * Math.PI) * 0.9; if (on(c)) box(c[0], c[1], v, l / 10 + 0.1, 4.2, G + h - 0.4, G + h, plain(0xd8d2c6, 0xd8d2c6)); for (const e of [-2.1, 2.1]) { const p = add2(c, q, e); bar(p, h, p, h + 1.05, 0.11, 0x262422); bar(add2(p, v, -l / 20), h + 1, add2(p, v, l / 20), h + 1, 0.08, 0x262422); } }
    walk([[23500, 12668], [23500.3, 12645]], 1.6, 0.4, (x, y) => bar([x, y], 0, [x, y], 1.15, 0.11, 0x262422));
    bar([23500, 12668], 1.1, [23500.3, 12645], 1.1, 0.09, 0x262422);
  }

  // ---- people ----
  for (let k = 0; k < 26; k++) { const t = hash(k, 46), p: P = [23429 + t * 62 + (hash(k, 47) - 0.5) * 3, 12690 - t * 56 + (hash(k, 47) - 0.5) * 4]; if (on(p)) person(p[0], p[1], 8100 + k); }
  for (let k = 0; k < 16; k++) { const p = at(-40 + hash(k, 48) * 90, 23.5 + hash(k, 49) * 4); if (on(p)) person(p[0], p[1], 8200 + k); }
  for (let k = 0; k < 14; k++) { const t = hash(k, 50), p: P = [23444 + t * 52 + hash(k, 51) * 4, 12729 - t * 46 + hash(k, 51) * 4]; if (on(p)) person(p[0], p[1], 8300 + k); }
}

/** The team that gallops from the castle down the basin: horsemen with lances, a white-and-gold coach, five pairs before it; horses a third over life size, as they stand. */
function horses(s: Stage, G: number) {
  const { add, box, turn, on } = s, u: P = unit([23440, 12697.5], [23482, 12664.5]), v: P = [-u[1], u[0]];
  // the little lamps and jets in the water, in a row along the team
  for (let d = 3; d < 52; d += 3.6) { const x = 23440 + u[0] * d + v[0] * 4.4, y = 12697.5 + u[1] * d + v[1] * 4.4; if (on([x, y])) { turn(x, y, [[G, 0.28], [G + 0.35, 0.24], [G + 0.45, 0.06]], 0x5a646a); add({ k: "limb", from: [x, y, G + 0.4], to: [x, y, G + 0.9], r0: 0.24, r1: 0.1, c: 0xd8f0f6, airy: true, neon: d % 7.2 < 3.6 ? 0x4aa0ff : 0xb050ff }); } }
  const where = (d: number, e: number): P => [23440 + u[0] * d + v[0] * e, 12697.5 + u[1] * d + v[1] * e];
  const floor = (p: P) => (p[0] > 23463 && p[1] < 12684 - (p[0] - 23463) * 0.35 ? 0.75 : 0.12);
  const horse = (p: P, seed: number, golden: boolean) => {
    if (!on(p)) return;
    const z = G + floor(p), body = golden ? 0xd6a640 : 0xf1ead8, gold = golden ? 0xf1ead8 : 0xd8a530;
    const limb = (a: number, za: number, ea: number, b: number, zb: number, eb: number, r0: number, c: number, r1 = r0) => { const q = (d: number, e: number): P => [p[0] + (u[0] * d + v[0] * e) * 1.3, p[1] + (u[1] * d + v[1] * e) * 1.3], [x0, y0] = q(a, ea), [x1, y1] = q(b, eb); add({ k: "limb", from: [x0, y0, z + za * 1.3], to: [x1, y1, z + zb * 1.3], r0: r0 * 1.2, r1: r1 * 1.2, c, neon: tone(c, 0.55) }); };
    const up = hash(seed, 52) * 0.3;
    for (const e of [-0.3, 0.3]) limb(-0.8, 1.35, e, -1, 0, e, 0.19, e < 0 ? body : gold, 0.11);
    limb(0.7, 1.4, -0.28, 1.45, 1.05 + up, -0.28, 0.18, body, 0.13); limb(1.45, 1.05 + up, -0.28, 1.3, 0.45 + up, -0.28, 0.12, gold);
    limb(0.7, 1.35, 0.28, 0.9 + up, 0, 0.28, 0.18, body, 0.11);
    limb(-0.75, 1.55, 0, 0.7, 1.7, 0, 0.5, body, 0.46);
    limb(0.7, 1.8, 0, 1.3, 2.7, 0, 0.34, body, 0.21); limb(1.3, 2.75, 0, 1.85, 2.35, 0, 0.24, body, 0.15);
    limb(0.55, 2.15, 0, 1.2, 2.95, 0, 0.15, gold); limb(-0.95, 1.75, 0, -1.6, 0.85, 0, 0.2, gold, 0.08);
    limb(0.6, 1.55, -0.4, 0.6, 1.95, -0.4, 0.09, gold);
  };
  const rider = (p: P, seed: number) => {
    horse(p, seed, seed % 4 === 0); if (!on(p)) return;
    const z = G + floor(p), bar = (za: number, zb: number, r: number, c: number, d = 0, e = 0) => { const x = p[0] + u[0] * d + v[0] * e, y = p[1] + u[1] * d + v[1] * e; add({ k: "limb", from: [x, y, z + za], to: [x, y, z + zb], r0: r, r1: r * 0.8, c, neon: tone(c, 0.55) }); };
    bar(2.7, 3.7, 0.36, 0xd8a530); bar(4.05, 4.15, 0.3, 0xf1ead8); bar(2.4, 6, 0.08, 0xd8a530, 0.2, 0.6);
  };
  for (const [i, d] of [2.5, 8.5, 14.5].entries()) for (const e of [-2.2, 2.2]) rider(where(d, e), 70 + i * 2 + (e > 0 ? 1 : 0));
  // the coach: a white body with gilded mouldings, a domed gilt roof, four wheels
  {
    const p = where(21.5, 0), z = G + floor(p);
    if (on(p)) {
      box(p[0], p[1], u, 3.4, 1.9, z + 0.9, z + 1.25, plain(0xd8a530)); box(p[0], p[1], u, 2.6, 1.8, z + 1.25, z + 2.55, plain(0xf1ead8, 0xf1ead8, { neon: 0x8a7a58 }));
      box(p[0], p[1], u, 1, 1.86, z + 1.45, z + 2.3, plain(0x2f4a78, 0x2f4a78, { airy: true }));
      box(p[0], p[1], u, 2.9, 2.05, z + 2.55, z + 2.8, plain(0xd8a530, 0xd8a530, { neon: 0x8a6420 })); turn(p[0], p[1], [[z + 2.8, 1], [z + 3.3, 0.7], [z + 3.55, 0.15], [z + 3.95, 0.1]], 0xd8a530);
      for (const d of [-1.3, 1.3]) for (const e of [-1.05, 1.05]) for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.2832, b = ((k + 1) / 10) * 6.2832, q = (t: number): [number, number, number] => [p[0] + u[0] * (d + Math.cos(t) * 0.8) + v[0] * e, p[1] + u[1] * (d + Math.cos(t) * 0.8) + v[1] * e, z + 0.8 + Math.sin(t) * 0.8]; add({ k: "limb", from: q(a), to: q(b), r0: 0.11, r1: 0.11, c: 0xe8d9b0, neon: 0x7a6838 }); }
    }
  }
  for (const [i, d] of [26.5, 31.5, 36.5, 41.5, 46.5].entries()) for (const e of [-1.7, 1.7]) horse(where(d + (e > 0 ? 0.9 : 0), e), 80 + i * 2 + (e > 0 ? 1 : 0), (i + (e > 0 ? 1 : 0)) % 4 === 1);
  // the traces from the coach to the leaders
  for (const e of [-0.6, 0.6]) { const a = where(23, e), b = where(47.5, e); if (on(a)) add({ k: "limb", from: [a[0], a[1], G + 1.8], to: [b[0], b[1], G + floor(b) + 1.6], r0: 0.07, r1: 0.07, c: 0xc9a040, airy: true }); }
}

export const chateau: Resort = {
  name: "chateau", zone: ZONES.chateau,
  tree: () => null,
  ground(g) {
    const zone = ZONES.chateau;
    g.paint(zone, C.PLAZA);
    // the forecourt before the door: pale stone laid in rings round the castle
    for (const r of [23.5, 27.5]) for (let k = 0; k < 32; k++) { const a = at(-100 + k * 6.25, r), b = at(-93.75 + k * 6.25, r); if (inside(zone, ...a) && inside(zone, ...b)) g.way([a, b], 0.7, C.SLABS); }
    // behind, towards the amphitheatre
    g.paint([[23382, 12730], [23396, 12752], [23430, 12748], [23419, 12735], [23400, 12736], [23388, 12722]], C.PAVERS);
    // the promenade below the arcade, and its pattern
    g.paint([[23425, 12672], [23428.5, 12697], [23440, 12687], [23466, 12659.5], [23494, 12637], [23497, 12622], [23482, 12632], [23464, 12647], [23445, 12660]], C.FLAGS);
    // the far bank: a walk striped across, the steps below it
    for (let d = 6; d < 76; d += 3.4) { const a: P = [23437.5 + d * 0.753, 12724.6 - d * 0.658]; g.way([add2(a, [0.658, 0.753], 5.5), add2(a, [0.658, 0.753], 11.4)], 1.1, C.SLABS); }
    // the basin, the canal that leaves it under the bridge, and the wet stone floor along the near bank where the horses stand
    g.paint([[23428.5, 12697], [23432.5, 12702], [23434, 12712], [23434.4, 12720.5], [23437.5, 12724.6], [23497, 12672.6], [23499.4, 12668], [23499.8, 12643], [23504.5, 12628], [23503, 12620], [23497.5, 12626], [23494, 12637], [23480, 12647.5], [23466, 12659.5], [23452, 12674], [23440, 12687]], C.WATER);
    g.paint([[23431.5, 12699], [23434.3, 12710.8], [23437.6, 12703.8], [23443.5, 12697], [23451.5, 12691.8], [23462, 12689.6], [23468, 12685], [23465, 12671], [23459.5, 12668], [23452, 12675.5], [23440, 12688.5]], C.CONCRETE);
  },
  shapes: draw,
};
