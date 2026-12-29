// SheMall and the Medical Park hospital on Tekelioğlu Caddesi: a long white shopping base with a round glazed west end and a curved
// front to the road (Migros, tall posters between strips of glass, the SheMall door, a louvred tower, the hospital's banner wall and
// canopy), and along its north side three white towers, each two faceted bays of green glass ribbons either side of a taller stem.
// Plan from the 2026 satellite picture, fronts from Street View September 2024, the towers from photographs and an aerial view.
import { CP, type P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

const BASE: P[] = [[4696.6, -723.4], [4699, -730.7], [4705.7, -741], [4713, -747.5], [4724.9, -753.5], [4747, -761], [4768.5, -768.2], [4775.4, -770.6], [4790, -775.5], [4799.1, -778.6], [4815.7, -784.2], [4828.7, -740.5], [4822.6, -739.9], [4815.1, -733.3], [4809.3, -730.2], [4729.5, -700.4], [4717.7, -706.5], [4705.5, -714.3], [4699, -719]];
/** The front along the road, from the west end to the east. */
const FRONT = BASE.slice(0, 11);
const DECK: P[] = [[4722, -705], [4729.5, -701], [4809, -730.5], [4815, -735], [4820, -741], [4806, -746], [4730, -716]];
const DRUMTOP: P[] = [[4697, -723.4], [4699.4, -730.4], [4706, -740.4], [4712, -745.6], [4713, -716], [4706, -714.8], [4699.4, -719]];
/** The towers' middles, and the way their row runs. */
const TOWERS: P[] = [[4728, -720], [4771, -734.5], [4813.5, -749]];
const U: P = [0.946, -0.323], V: P = [0.323, 0.946];

/** A spot on the front at x, `out` metres out from the wall, and the way the wall runs there. */
function front(x: number, out = 0): { q: P; u: P } {
  let i = 0; while (i < FRONT.length - 2 && x > FRONT[i + 1][0]) i++;
  const a = FRONT[i], b = FRONT[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], t = (x - a[0]) / (b[0] - a[0]);
  return { q: [x + u[1] * out, a[1] + (b[1] - a[1]) * t - u[0] * out], u };
}

function shapes(s: Stage) {
  const { box, prism, heightAt, plain, car, person, palm, lamp, board, rod, add } = s;
  const g = heightAt(4760, -762), T = g + 19;
  /** A slab on the front, from x0 to x1, standing `out` metres proud of the wall. */
  const slab = (x0: number, x1: number, z0: number, z1: number, out: number, o: Parameters<typeof box>[7]) => { const { q, u } = front((x0 + x1) / 2, out / 2); box(q[0], q[1], u, (x1 - x0) / u[0], out, z0, z1, o); };
  /** Letters on the front, their middle at x. */
  const letters = (x: number, z: number, text: string, cell: number, ink: number, back: number, out: number, airy = false) => {
    const { q, u } = front(x, out), rise = cell / CP, l = (wide(text) + 2) * cell;
    box(q[0], q[1], u, l, 0.3, z, z + rise * 6, plain(back, back, { sign: { text, colours: [ink], cell, rise, left: cell, up: rise * 0.5 }, bright: true, airy }));
  };
  /** A poster or banner: a drawing in two colours on a plain ground. */
  const poster = (x: number, w: number, z0: number, z1: number, out: number, back: number, art: string[], colours: number[]) => {
    const { q, u } = front(x, out), cell = w / art[0].length, rise = (z1 - z0) / art.length;
    box(q[0], q[1], u, w, 0.25, z0, z1, plain(back, back, { sign: { text: "", art, colours, cell, rise, left: 0, up: 0 }, bright: true }));
  };

  // ---- the base: white panels over lit shop fronts, a parapet, a cream roof
  prism(BASE, g - 2, T, { wall: Wall.MALL, wc: 0xeceeee, rc: 0xe4dfd3, roof: Roof.FLAT, seed: 7, bright: true });
  prism(DECK, T, T + 0.3, plain(0x9a9c9c, 0xa3a5a4));
  prism(DRUMTOP, T, T + 0.25, plain(0xd9c6a4, 0xcdb591));
  // dark louvres in the top band
  for (let x = 4716; x < 4792; x += 6.4) slab(x, x + 1.8, T - 1.9, T - 1.1, 0.12, plain(0x454d52));
  // the white cornice and, over the middle, the brown awnings of the roof terraces
  for (let i = 0; i + 1 < FRONT.length; i++) { const a = FRONT[i], b = FRONT[i + 1]; slab(a[0], b[0], T - 0.5, T + 0.1, 0.45, plain(0xfafaf6)); }
  for (let x = 4714; x < 4766; x += 3.4) slab(x, x + 3, T + 0.9, T + 1.25, 0.9, plain(0x9a5f40, x % 6.8 < 3.4 ? 0xb4754e : 0xa96b46));

  // ---- the round west end: green glass between white rings, the pink name on top
  for (const [x0, x1] of [[4696.8, 4699], [4699, 4705.7], [4705.7, 4712.6]]) {
    slab(x0, x1, g + 5, T - 3.4, 0.5, { wall: Wall.CURTAIN, wc: 0x35605e, rc: 0xf4f4f0, roof: Roof.PLAIN, floor: 0 });
    slab(x0, x1, g + 4.3, g + 5, 1, plain(0xfafaf6)); slab(x0, x1, g + 9.4, g + 9.9, 0.75, plain(0xfafaf6));
  }
  letters(4704.6, T - 3.3, "SHEMALL", 0.38, 0xd8468a, 0xf6f6f2, 0.8);

  // ---- Migros: its name, the shops' boards under it, black café awnings at the foot
  letters(4724, T - 6.4, "MIGROS", 0.55, 0xd8782a, 0xf2f3f1, 0.35);
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
    const x = 4713.5 + k * 3.7 + (row % 2) * 0.5, z = g + 5.4 + row * 2.1, c = pick([0xf8f8f6, 0xf8f8f6, 0x2d3238, 0xf8f8f6, 0xd9482f, 0xf0e6d2], hash(row, k, 701));
    slab(x, x + 3, z, z + 1.6, 0.3, plain(c)); slab(x + 0.5, x + 2.4, z + 0.55, z + 1.05, 0.4, plain(c === 0x2d3238 || c === 0xd9482f ? 0xf4f4f0 : pick([0x2d3238, 0xc8372d, 0x3f7f5a, 0xd8782a, 0x2f5f9e], hash(row, k, 702))));
  }
  for (let x = 4712.5; x < 4736; x += 4.6) slab(x, x + 4.3, g + 3.5, g + 4.1, 2, plain(0x2b3034, 0x363c41));

  // ---- the posters between strips of pale glass
  // a head and shoulders (hair #, skin +) under the lines of an offer; the teal one shows a shop instead
  const FACE = ["............", ".########...", "............", "............", "....####....", "...######...", "..##++++#...", "..#++++++#..", "..#++++++#..", "..##++++##..", "..##++++##..", ".###.++.###.", ".##++++++##.", "..++++++++..", ".++++++++++.", "++++++++++++"];
  const SHOP = ["..########..", "............", "...++++++...", "............", "..########..", "..########..", "............", "......++++..", "......++++..", "............", ".##########.", ".+#+#+#+#+#.", ".##########.", ".##..##..##.", ".##..##..##.", ".##########."];
  const posters: [number, number, number][] = [[0xf0a5b4, 0x6a3430, 0xf3cbb0], [0x55ab9c, 0xf4f4f0, 0xf0d65c], [0xf1ece4, 0x5a3d30, 0xe2b596], [0xa9cbe6, 0x2d3b57, 0xf0d0b4], [0xd9482f, 0xf8f6f0, 0xf6d9b8]];
  for (const [k, [back, hair, skin]] of posters.entries()) {
    const x = 4740.6 + k * 5.9;
    slab(x - 3.1, x - 1.9, g + 4.6, T - 2.8, 0.35, { wall: Wall.CURTAIN, wc: 0x6d8f8a, rc: 0xf4f4f0, roof: Roof.PLAIN, floor: 0 });
    poster(x + 0.4, 4.4, g + 5.2, T - 3, 0.3, back, k === 1 ? SHOP : FACE, [hair, skin]);
    slab(x - 1.6, x + 2.4, g + 3.5, g + 4.2, 1.5, plain(0x35a7b4, 0x4fc0c9));
  }

  // ---- the SheMall door: a bay of green glass standing proud, a glass canopy with the orange name, the upright sign beside it
  slab(4769.4, 4781.4, g + 4.4, T - 0.6, 1.4, { wall: Wall.CURTAIN, wc: 0x35605e, rc: 0xf4f4f0, roof: Roof.PLAIN, floor: 0 });
  slab(4768.6, 4769.6, g, T + 0.6, 1.8, plain(0xf2f3f1)); slab(4781.2, 4782.2, g, T + 0.6, 1.8, plain(0xf2f3f1));
  slab(4769.6, 4781.2, T - 1.6, T - 0.4, 1.9, plain(0xf4f4f0));
  slab(4769.6, 4781.2, g + 4, g + 4.5, 4.2, plain(0x6d7d82, 0x9db4b8));
  letters(4775.4, g + 4.6, "SHEMALL", 0.38, 0xf09a2c, 0x5a4a3c, 4.1, true);
  slab(4781.6, 4783, g + 5, T + 2.2, 2.3, plain(0xf6f6f2));
  for (const [k, ch] of [..."SHEMALL"].entries()) { const { q, u } = front(4782.3, 2.45); box(q[0], q[1], u, ch === "M" ? 1.45 : 1.1, 0.2, T - 0.3 - k * 1.95, T + 1.55 - k * 1.95, plain(0xf6f6f2, 0xf6f6f2, { sign: { text: ch, colours: [0xc8742c], cell: ch === "M" ? 0.29 : 0.36, rise: 0.36, left: 0, up: 0 }, bright: true })); }
  slab(4783, 4789, g + 4.6, T - 0.8, 0.45, { wall: Wall.CURTAIN, wc: 0x35605e, rc: 0xf4f4f0, roof: Roof.PLAIN, floor: 0 });

  // ---- the white tower of louvres
  slab(4789.2, 4795, g - 1, T + 3.4, 2.4, plain(0xf4f5f3, 0xfafaf6));
  for (let z = g + 6.4; z < T + 2.4; z += 1.05) slab(4789.8, 4794.4, z, z + 0.42, 2.55, plain(0x59636a));

  // ---- the hospital: a wall of white panels hung with the university's banner, the red name on the canopy over the doors
  slab(4795, 4815.3, g + 5.4, T - 0.7, 0.3, plain(0xf6f6f4, 0xf6f6f4, { bright: true }));
  for (let x = 4798.4; x < 4815; x += 3.4) slab(x, x + 0.18, g + 5.4, T - 0.7, 0.38, plain(0xd3d8da));
  for (const z of [g + 9, g + 12.6, g + 15.8]) slab(4795, 4815.3, z, z + 0.14, 0.38, plain(0xd3d8da));
  // the woman of the banner among robot arms
  poster(4800, 8.4, g + 6, T - 1.4, 0.5, 0xf6f6f4, [".#.............#.", "..#...#####...#..", "...#.#######.#...", "#...##+++++##...#", ".##.##+++++##.##.", "...###+++++###...", "....##.+++.##....", "......+++++......", ".##..+++++++..##.", "#..#+++++++++#..#", "....+++++++++....", "....+++++++++...."], [0x4a535c, 0xd9ab90]);
  letters(4809.8, T - 3.2, "ISTINYE", 0.3, 0xffffff, 0x8a2f34, 0.55);
  letters(4809.8, T - 7, "YAPAY ZEKA", 0.26, 0x2d3238, 0xf6f6f4, 0.55);
  letters(4809.8, T - 9.9, "CAGINDA", 0.3, 0x2d3238, 0xf6f6f4, 0.55);
  letters(4809.8, T - 12.6, "0850 283 60 00", 0.17, 0x2d3238, 0xf6f6f4, 0.55);
  slab(4794.6, 4813, g + 4, g + 4.7, 3.4, plain(0xf4f4f0, 0xfafaf6));
  letters(4803.2, g + 4.7, "MEDICALPARK", 0.36, 0xd8352c, 0xf4f4f0, 3.4, true);
  for (const x of [4796, 4803.5, 4811]) { const { q } = front(x, 3); rod(q, g - 0.3, q, g + 4, 0.14, 0xb9c1c5); }

  // ---- the three towers
  for (const [i, [cx, cy]] of TOWERS.entries()) {
    const at = (u: number, v: number): P => [cx + U[0] * u + V[0] * v, cy + U[1] * u + V[1] * v];
    for (const m of [-1, 1]) {
      const wing = ([[4, -7], [7, -11], [13, -11], [16, -7], [16, 7], [13, 10], [7, 10], [4, 7]] as P[]).map(([u, v]): P => at(m < 0 ? -u : u, v));
      if (m < 0) wing.reverse();
      prism(wing, T, T + 32.4, { wall: Wall.PLAIN, wc: 0xf2f4f2, rc: 0xe4e2da, roof: Roof.PLAIN, bright: true });
      // ribbons of green glass on the three faces to the front, one to a storey
      for (const [a, b] of [[[4, -7], [7, -11]], [[7, -11], [13, -11]], [[13, -11], [16, -7]]] as [P, P][]) {
        const p = at(m * a[0], a[1]), q = at(m * b[0], b[1]), [l, r] = m < 0 ? [q, p] : [p, q], d = Math.hypot(r[0] - l[0], r[1] - l[1]), u: P = [(r[0] - l[0]) / d, (r[1] - l[1]) / d];
        for (let f = 0; f < 10; f++) box((l[0] + r[0]) / 2 + u[1] * 0.08, (l[1] + r[1]) / 2 - u[0] * 0.08, u, d - 0.7, 0.3, T + 0.6 + f * 3.15, T + 3.1 + f * 3.15, { wall: Wall.CURTAIN, wc: 0x35605e, rc: 0xf4f4f0, roof: Roof.PLAIN, floor: 0, bright: true });
      }
      // small windows down the plain sides
      for (let f = 0; f < 10; f++) for (const v of [-3.6, 2.4]) box(...at(m * 16.06, v), V, 2, 0.16, T + 1.4 + f * 3.15, T + 2.6 + f * 3.15, plain(0x3d5a66));
      // the white crown
      const crown = ([[3.7, -7.2], [6.8, -11.4], [13.2, -11.4], [16.4, -7.2], [16.4, 7.2], [13.2, 10.4], [6.8, 10.4], [3.7, 7.2]] as P[]).map(([u, v]): P => at(m < 0 ? -u : u, v));
      if (m < 0) crown.reverse();
      prism(crown, T + 32.4, T + 33.2, { wall: Wall.PLAIN, wc: 0xfafaf6, rc: 0xd9d6cc, roof: Roof.FLAT });
      box(...at(m * 10.5, 2), U, 5, 5, T + 33.2, T + 34.6, plain(0xdfe1df, 0xc9ccc9));
    }
    // the stem between them: a tall strip of glass, a round window under the white head
    prism([at(-4.4, -6), at(4.4, -6), at(4.4, 8), at(-4.4, 8)], T, T + 34.6, { wall: Wall.PLAIN, wc: 0xf6f7f5, rc: 0xdedbd2, roof: Roof.FLAT, bright: true });
    box(...at(0, -6.15), U, 5.2, 0.35, T + 0.6, T + 29.6, { wall: Wall.CURTAIN, wc: 0x2f5b5a, rc: 0xf4f4f0, roof: Roof.PLAIN, floor: 0 });
    box(...at(0, -6.4), U, 3.2, 0.2, T + 30.4, T + 34.2, plain(0xf6f7f5, 0xf6f7f5, { sign: { text: "", art: [".###.", "#+++#", "#+++#", "#+++#", ".###."], colours: [0x8d979c, 0x35505c], cell: 0.64, rise: 0.76, left: 0, up: 0 } }));
    box(...at(0, 1), V, 8, 3, T + 34.6, T + 35.6, plain(0x8a4038, 0x7a342e));
    rod(at(1.6, 4), T + 35.6, at(1.6, 4), T + 40 + i, 0.09, 0xb9c1c5);
  }

  // ---- what stands on the base roof: two rows of raised lights along the front, plant, the long white house by the hospital
  for (const [inset, from, to] of [[5.5, 4712, 4792], [12.5, 4718, 4768]]) for (let x = from; x < to; x += 6) { const { q, u } = front(x, -inset); box(q[0], q[1], u, 5.2, 4, T, T + 0.55 + hash(x, inset, 711) * 0.3, plain(0xd8d4c8, pick([0xeeeae0, 0xe0dccf, 0xf4f1e8], hash(x, inset, 712)))); }
  for (let k = 0; k < 46; k++) { const x = 4704 + hash(k, 721) * 108, y = -776 + hash(k, 722) * 62; if (inside(BASE, x, y) && !TOWERS.some(t => Math.hypot(t[0] - x, t[1] - y) < 19)) { const w = 1.2 + hash(k, 723) * 2.2; box(x, y, U, w, w * 0.7, T, T + 0.7 + hash(k, 724), plain(0xb9bec1, pick([0xd9dcdb, 0xeef0ee, 0xc3cacd], hash(k, 725)))); } }
  for (let k = 0; k < 14; k++) box(4708 + (k % 4) * 1.6, -727 - Math.floor(k / 4) * 1.9, U, 1.3, 1.3, T, T + 0.9, plain(0xb9bec1, 0xd3d8da));
  box(4797.5, -764, [0.323, 0.946], 13, 4.4, T, T + 2, plain(0xf4f4f0, 0xfafaf6));

  // ---- the pavement: palms, lamps, cars at the kerb, people at the doors
  for (const x of [4718, 4734, 4750, 4766, 4785, 4813]) { const { q } = front(x, 4.6); palm(q, 9 + hash(x, 731) * 2.5, Math.round(x)); }
  for (const x of [4726, 4758, 4792]) lamp(front(x, 6).q, 6);
  for (let x = 4716, k = 0; x < 4814; x += 5.6, k++) { if (hash(k, 732) < 0.18 || (x > 4796 && x < 4802)) continue; const { q, u } = front(x, 7.4); car(q[0], q[1], u, 7100 + k, hash(k, 733) < 0.45 ? 0xf4f4f2 : undefined); }
  for (let k = 0; k < 26; k++) { const x = k < 9 ? 4770 + hash(k, 734) * 11 : k < 15 ? 4798 + hash(k, 734) * 10 : 4712 + hash(k, 734) * 100, { q } = front(x, 1.8 + hash(k, 735) * 3.4 + (k < 15 ? 2.6 : 0)); person(q[0], q[1], 7200 + k); }
  // the emergency door at the east end: a red sign on a post
  { const q: P = [4826, -757], z = heightAt(...q); rod(q, z - 0.3, q, z + 3, 0.16, 0xd9dcdb); box(q[0], q[1], [1, 0], 5.2, 0.5, z + 3, z + 6, plain(0xf8f8f6, 0xf8f8f6, { sign: { text: "ACIL", colours: [0xd8352c], cell: 0.34, rise: 0.4, left: 0.6, up: 0.5 }, bright: true })); }
  // cars parked behind, along 1936 Sokak
  for (let k = 0; k < 13; k++) if (hash(k, 741) < 0.8) car(4736 + k * 5.6, -699.5 - k * 2.02, [0.94, -0.34], 7300 + k);
  board(4822, -734, T * 0 + heightAt(4822, -734) + 3.4, "P", 2, 0xffffff, 0x2f5f9e);
  add({ k: "lamp", x: 4824, y: -766, b: heightAt(4824, -766), h: 4.2, warm: true });
}

export const shemall: Resort = {
  name: "SheMall and Medical Park",
  zone: [[4690, -722], [4703, -743], [4722, -760], [4772, -779], [4815, -793], [4831, -742], [4830, -727], [4810, -722], [4728, -692.5], [4710, -699], [4695, -710]],
  ground(gr) {
    gr.paint(this.zone, C.PAVE);
    gr.way(Array.from({ length: 23 }, (_, k) => front(4697 + k * 5.4, 3).q), 6, C.PAVERS);
    gr.way(Array.from({ length: 21 }, (_, k) => front(4712 + k * 5, 7.4).q), 3, C.PARKING);
    gr.paint([[4722, -697], [4828, -733], [4826, -739], [4724, -701]], C.PARKING);
  },
  shapes,
  tree: (x, y, r) => (inside(BASE, x, y) || y < front(Math.min(4815, Math.max(4697, x))).q[1] ? null : r > 1 ? "leaf" : "bush"),
};
