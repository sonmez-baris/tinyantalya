// Metropol Çarşı on the corner of Metin Kasapoğlu and Çınarlı: a two-storey cream arcade of shops with a rounded bank corner, a
// glazed hall roof at the back, a paved court open to the avenue behind a long white tube of a canopy on timber struts, and on the
// arcade two towers of flats, eleven floors of balconies, cream with ochre and grey panels. Measured on the 2026 satellite picture,
// fronts from Street View September 2024.
import { CP, type P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The way the house runs, and into it from Çınarlı. */
const U: P = [0.755, 0.656], V: P = [-0.656, 0.755];
const WEST: P[] = [[2402, -643.5], [2404.5, -650.5], [2410, -656.5], [2418.5, -660.5], [2422.4, -653], [2437.7, -636.5], [2434, -619], [2426, -626], [2409.5, -640.4]];
const HALL: P[] = [[2437.7, -636.5], [2446.7, -636.5], [2448.5, -636.5], [2464, -622.6], [2455.8, -612.5], [2449.6, -605.3], [2434, -619]];
const EAST: P[] = [[2446.7, -636.5], [2453, -645.5], [2462, -655], [2466.5, -664.5], [2470, -659.4], [2481.4, -659.3], [2488.2, -649.6], [2464, -622.6], [2448.5, -636.5]];
const COURT: P[] = [[2418.5, -660.5], [2466.5, -664.5], [2462, -655], [2453, -645.5], [2446.7, -636.5], [2437.7, -636.5], [2422.4, -653]];
const CREAM = 0xf0e7d2, WHITE = 0xf8f5ec, OCHRE = 0xd9b56f, GREY = 0x9ea6b0, GLASS = 0x3b4a55, ROOF = 0xd8d2c4;

function shapes(s: Stage) {
  const { box, prism, heightAt, plain, rod, person, car, turn, palm, bush, parasol, lamp } = s;
  const g = heightAt(2440, -645), T = g + 8.6;
  /** What stands on a wall from a to b (the open air on its right): from `from` metres along it for `l`, `out` proud of it. */
  const wall = (a: P, b: P) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    return { d, u, on: (from: number, l: number, z0: number, z1: number, out: number, o: Parameters<typeof box>[7]) => box(a[0] + u[0] * (from + l / 2) + u[1] * out / 2, a[1] + u[1] * (from + l / 2) - u[0] * out / 2, u, l, out, z0, z1, o) };
  };
  const sign = (a: P, b: P, at: number, z: number, text: string, cell: number, ink: number, back: number, out = 0.4) => {
    const rise = cell / CP, l = (wide(text) + 3) * cell;
    wall(a, b).on(at - l / 2, l, z, z + rise * 6.4, out, plain(back, back, { sign: { text, colours: [ink], cell, rise, left: cell * 1.5, up: rise * 0.7 }, bright: true }));
  };

  // ---- the two storeys of shops
  for (const p of [WEST, HALL, EAST]) prism(p, g - 1.5, T, { wall: Wall.PLAIN, wc: CREAM, rc: ROOF, roof: Roof.PLAIN });
  const fronts: [P, P][] = [[[2402, -643.5], [2404.5, -650.5]], [[2404.5, -650.5], [2410, -656.5]], [[2410, -656.5], [2418.5, -660.5]], [[2418.5, -660.5], [2422.4, -653]], [[2422.4, -653], [2437.7, -636.5]], [[2437.7, -636.5], [2446.7, -636.5]], [[2446.7, -636.5], [2453, -645.5]], [[2453, -645.5], [2462, -655]], [[2462, -655], [2466.5, -664.5]], [[2466.5, -664.5], [2470, -659.4]], [[2470, -659.4], [2481.4, -659.3]], [[2481.4, -659.3], [2488.2, -649.6]], [[2409.5, -640.4], [2402, -643.5]]];
  for (const [i, [a, b]] of fronts.entries()) {
    const w = wall(a, b), n = Math.max(1, Math.round(w.d / 3.4)), bw = w.d / n;
    w.on(0, w.d, g + 3.9, g + 4.6, 0.3, plain(WHITE)); w.on(0, w.d, T - 0.35, T + 0.45, 0.35, plain(WHITE));
    for (let k = 0; k < n; k++) {
      w.on(k * bw + 0.35, bw - 0.7, g + 0.3, g + 3.5, 0.1, { wall: Wall.GLASS, wc: 0x3d5a6a, rc: WHITE, roof: Roof.PLAIN, floor: 4 });
      w.on(k * bw - 0.2, 0.4, g, T, 0.25, plain(WHITE));
      // upstairs: a long window or a round one
      if (hash(i, k, 3801) < 0.45) w.on(k * bw + bw / 2 - 0.45, 0.9, g + 5.9, g + 6.9, 0.1, plain(GLASS)); else w.on(k * bw + 0.6, bw - 1.2, g + 5.4, g + 7.1, 0.1, plain(0x56707e));
    }
  }
  // the bank on the round corner: its boards on both storeys, the pink hoarding
  sign([2410, -656.5], [2418.5, -660.5], 4.7, g + 3.4, "ALTERNATIF", 0.22, 0x8a1f3c, 0xf6f4f2, 0.7);
  { const w = wall([2404.5, -650.5], [2410, -656.5]); w.on(1.2, 5.6, g + 3.4, g + 5.4, 0.5, plain(0xf6f4f2, 0xf6f4f2, { bright: true })); w.on(1.9, 2.8, g + 4.1, g + 4.7, 0.6, plain(0x8a1f3c)); w.on(5.2, 1, g + 3.8, g + 5, 0.6, plain(0x8a1f3c)); }
  wall([2418.5, -660.5], [2422.4, -653]).on(0.6, 6.4, g + 5, T + 2.4, 0.5, plain(0x9a3a72, 0x9a3a72, { sign: { text: "", art: ["..........", ".++.......", ".++.####..", ".++.......", "++++.###..", "++++......", "++++.##..."], colours: [0xf4f0f4, 0xe8b5c8], cell: 0.64, rise: 0.82, left: 0, up: 0 }, bright: true }));
  // the brown flat roof of the corner
  prism([[2402.6, -643.8], [2405, -650.3], [2410.3, -656], [2418.4, -659.8], [2421, -654.5], [2411, -641.6]], T, T + 0.2, plain(0x7d5c4e, 0x876456));

  // ---- the hall at the back: a dark glazed roof with its lantern
  prism([[2435, -621], [2449.4, -607.5], [2461.5, -622.3], [2448, -635], [2438.5, -635]], T, T + 0.5, { wall: Wall.PLAIN, wc: 0x55606a, rc: 0x4a545e, roof: Roof.PLAIN });
  for (let k = -9; k <= 9; k++) { const c: P = [2448 + U[0] * k * 1.7, -621 + U[1] * k * 1.7]; for (const e of [-9, -3, 3]) { const q: P = [c[0] + V[0] * e, c[1] + V[1] * e]; if (inside(HALL, ...q)) box(...q, V, 5.6, 0.18, T + 0.5, T + 0.62, plain(0x78858f)); } }
  box(2446.5, -623, U, 11, 9, T + 0.5, T + 1.9, { wall: Wall.GLASS, wc: 0x6a7f8c, rc: 0x8d9aa2, roof: Roof.HIP, slope: 0.18 });

  // ---- the east roof: tiles in a grid, the little tents on posts over the parapet
  prism([[2458, -645], [2467, -636], [2485, -649.5], [2480.5, -657.5], [2470, -658], [2467, -662]], T, T + 0.15, plain(0xcfc6b2, 0xd9d0bc));
  for (let i = -6; i <= 6; i++) for (const [along, across] of [[U, V], [V, U]] as [P, P][]) { const q: P = [2472 + across[0] * i * 2.1, -649 + across[1] * i * 2.1]; for (let t = -12; t <= 12; t += 2) { const x = q[0] + along[0] * t, y = q[1] + along[1] * t; if (inside(EAST, x, y) && Math.hypot(x - 2464, y + 642.5) > 11) box(x, y, along, 2, 0.14, T + 0.15, T + 0.2, plain(0xa9a190)); } }
  for (const [x, y] of [[2458.5, -648.5], [2465, -657], [2483, -652]] as P[]) { for (const e of [-1, 1]) for (const f of [-1, 1]) rod([x + e, y + f], T, [x + e, y + f], T + 2.2, 0.09, 0xf1ece0); box(x, y, U, 2.6, 2.6, T + 2.2, T + 2.4, { roof: Roof.PYRAMID, slope: 1.1, wc: 0xe6cf9a, rc: 0xe6cf9a }); }
  sign([2470, -659.4], [2481.4, -659.3], 5.6, T - 2.4, "REKOR", 0.36, 0x6d5a40, CREAM, 0.45);

  // ---- the towers
  for (const [ti, [cx, cy, a, b]] of [[2423.6, -640.6, 11.3, 9], [2464, -642.6, 9, 9.5]].entries()) {
    const at = (u: number, v: number): P => [cx + U[0] * u + V[0] * v, cy + U[1] * u + V[1] * v];
    const plan = ([[-a + 2.6, -b], [a - 2.6, -b], [a - 2.6, -b + 2.2], [a, -b + 2.2], [a, b - 2.2], [a - 2.6, b - 2.2], [a - 2.6, b], [-a + 2.6, b], [-a + 2.6, b - 2.2], [-a, b - 2.2], [-a, -b + 2.2], [-a + 2.6, -b + 2.2]] as P[]).map(q => at(...q));
    const floors = 11, H = 3, top = T + floors * H;
    prism(plan, T, top, { wall: Wall.PLAIN, wc: CREAM, rc: ROOF, roof: Roof.PLAIN, bright: true });
    prism(plan, top, top + 0.2, { wall: Wall.PLAIN, wc: WHITE, rc: 0xcfc9ba, roof: Roof.FLAT });
    // the two faces one sees: the south-east (under the avenue's sun) and the south-west
    for (const [p, q] of [[at(-a + 2.6, -b), at(a - 2.6, -b)], [at(-a, b - 2.2), at(-a, -b + 2.2)]] as [P, P][]) {
      const w = wall(p, q), bay = w.d / 4;
      for (let f = 0; f < floors; f++) {
        const z = T + f * H;
        for (let k = 0; k < 4; k++) {
          const x = k * bay;
          if (k === 1 || k === 2) {
            // balconies: the doors, the slab, its parapet or iron rail
            w.on(x + 0.25, bay - 0.5, z + 0.1, z + 2.4, 0.08, plain(GLASS));
            const closed = hash(ti, f * 7 + k, 3811) < 0.18;
            w.on(x + 0.05, bay - 0.1, z - 0.12, z + 0.12, 1.15, plain(WHITE));
            if (closed) w.on(x + 0.15, bay - 0.3, z + 0.12, z + 2.5, 0.9, { wall: Wall.GLASS, wc: 0x7d94a2, rc: WHITE, roof: Roof.PLAIN, floor: 3 });
            else w.on(x + 0.05, bay - 0.1, z + 0.12, z + 1.05, 1.15, plain(f % 3 === 0 ? GREY : WHITE, WHITE, { airy: true }));
          } else {
            w.on(x + 0.2, bay - 0.4, z + 0.05, z + H - 0.1, 0.12, plain(ti ? (k ? 0xe6d2a4 : CREAM) : OCHRE));
            w.on(x + bay * 0.25, bay * 0.5, z + 1.1, z + 2.35, 0.2, plain(GLASS));
            w.on(x + bay * 0.25, bay * 0.5, z + 0.35, z + 1.0, 0.18, plain(GREY));
          }
        }
      }
      // night: lamps behind the doors
      for (let f = 0; f < floors; f++) for (const k of [1, 2]) if (hash(ti, f * 9 + k, 3812) < 0.3) w.on(k * bay + bay * 0.3, bay * 0.4, T + f * H + 1.15, T + f * H + 2.2, 1.2, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a }));
    }
    // the steps of the corners, with small windows
    for (const [p, q] of [[at(a - 2.6, -b + 2.2), at(a, -b + 2.2)], [at(-a, -b + 2.2), at(-a + 2.6, -b + 2.2)]] as [P, P][]) for (let f = 0; f < floors; f++) wall(p, q).on(0.6, 1.3, T + f * H + 1, T + f * H + 2.3, 0.12, plain(GLASS));
    // the crown: the salmon panel over the middle, the lift house, tanks and aerials
    wall(at(-a + 2.6, -b), at(a - 2.6, -b)).on((a - 2.6) * 0.5, a - 2.6, top - 0.4, top + 1.6, 0.5, plain(ti ? 0xdfaa8c : 0xe9c6a2, WHITE, { bright: true }));
    box(...at(1, 2), U, 6, 5, top, top + 2.8, plain(CREAM, ROOF)); box(...at(1, 2), U, 6.6, 5.6, top + 2.8, top + 3, plain(WHITE));
    for (let k = 0; k < 7; k++) { const q = at((hash(ti, k, 3813) - 0.5) * (a * 1.5), -b + 2 + hash(ti, k, 3814) * 5); box(...q, U, 1.6, 1, top + 0.2, top + 1 + hash(ti, k, 3815), plain(0xb9bec1, pick([0xd9dcdb, 0x9aa4aa, 0xf4f4f0], hash(ti, k, 3816)))); }
    rod(at(-3, 3), top, at(-3, 3), top + 5.5, 0.08, 0x8d979c);
  }

  // ---- the canopy along the avenue: a fat white tube, the roof behind it, timber struts in fans
  const A: P = [2414, -662.6], B: P = [2467, -666.6], w = wall(A, B);
  for (let t = 0; t < w.d - 1; t += 4) {
    const p = (l: number, back: number): P => [A[0] + w.u[0] * l - w.u[1] * back, A[1] + w.u[1] * l + w.u[0] * back];
    rod(p(t, 0), g + 5.4, p(t + 4.1, 0), g + 5.4, 0.42, 0xf6f5f0);
    box(...p(t + 2, 0.8), w.u, 4.05, 1.5, g + 5.3, g + 5.45, plain(0xcdb58c, 0xe9e2cf, { airy: true }));
    rod(p(t + 2, 0), g - 0.2, p(t + 2, 0.3), g + 5.2, 0.17, 0xd9b77a);
    for (const e of [-1.9, 1.9]) rod(p(t + 2, 0), g + 1.4, p(t + 2 + e, 0), g + 5.1, 0.15, 0xa87c46);
  }
  sign(A, B, 12, g + 5.7, "ARI KIRTASIYE", 0.17, 0x2d3238, 0xf4f1e8, 0.2);

  // the lorry that brings the market its goods, by the door on the Çınarlı side
  s.coach(2424, -614.5, U, 8, 0xf4f4f0);
  // ---- the court: planters, the purple sunshades of its café, a round bed in the middle
  for (const [x, y] of [[2427.5, -646.5], [2430.5, -644], [2426, -650.5]] as P[]) { parasol([x, y], 0x7a5ab0, 1.6); for (const e of [-1.4, 1.4]) box(x + e, y - 0.8, U, 0.7, 0.7, g, g + 0.6, plain(0x6d5a48, 0xa8865e)); }
  turn(2443, -650, [[g - 0.2, 2.6], [g + 0.55, 2.6]], 0xd9d2c4); turn(2443, -650, [[g + 0.55, 2.1], [g + 0.65, 2.0]], 0x5d8a48);
  for (let k = 0; k < 16; k++) { const x = 2425 + (k % 8) * 5 + hash(k, 3821) * 1.5, y = -657 - (k > 7 ? 0 : -7) + hash(k, 3822) * 1.5; if (inside(COURT, x, y)) { turn(x, y, [[g - 0.2, 0.8], [g + 0.5, 0.9]], 0xb9a892); bush(x, y, 0.7, 3830 + k, g + 0.3); } }
  for (let k = 0; k < 16; k++) person(2424 + hash(k, 3823) * 40, -663 + hash(k, 3824) * 14, 38000 + k);
  // the avenue's walk: palms before the canopy, the beds of agaves at the bank's corner
  for (const x of [2420, 2428.5, 2437, 2448, 2456.5, 2463]) palm([x, -667.3 - (x - 2420) * 0.075], 8.5 + hash(x, 3825) * 2, x);
  for (const [x, y] of [[2399.5, -653], [2405, -661.5], [2397.5, -646]] as P[]) { turn(x, y, [[g - 0.3, 2], [g + 0.3, 2]], 0xe9e4da); for (let k = 0; k < 5; k++) bush(x + Math.cos(k * 1.26) * 1.1, y + Math.sin(k * 1.26) * 1.1, 0.6, 3840 + k, g); }
  lamp([2398, -640], 5); lamp([2471, -668], 5);
  // cars parked in the lot to the east
  for (const [p, q, seed] of [[[2474, -612], [2496, -637], 1], [[2467, -617], [2489, -643], 2], [[2462, -603], [2484, -628], 3]] as [P, P, number][]) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; for (let t = 1.5, k = 0; t < d; t += 2.8, k++) if (hash(k, seed, 3826) < 0.7) car(p[0] + u[0] * t, p[1] + u[1] * t, [-u[1], u[0]], 3850 + k + seed * 40); }
}

export const metropol: Resort = {
  name: "Metropol Çarşı",
  zone: [[2396, -668], [2430, -671], [2470, -673], [2494, -664], [2499, -641], [2464, -598], [2450, -594], [2410, -630], [2396, -644]],
  ground(gr) {
    gr.paint(this.zone, C.BRICKS);
    gr.paint(COURT, C.MARBLE);
    gr.paint([[2455, -600], [2466, -599], [2498, -639], [2492, -652], [2466, -622]], C.PARKING);
  },
  shapes,
  tree: (x, y, r) => (inside(WEST, x, y) || inside(EAST, x, y) || inside(HALL, x, y) || inside(COURT, x, y) || y < -660 ? null : r > 1.2 ? "leaf" : "bush"),
};
