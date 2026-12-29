// The Land of Legends, the Shopping Avenue: the turquoise canal from the castle to the Chimera basin with its stepped stone banks, arched bridges and gondolas,
// the line of cream two-storey shops on its west bank (each block its own height, silver domes on drums), the big shop block above the basin with the glass
// vault, the Chimera fountain's dark disc, the long row of shops with three domes and its colonnaded front, and the lane south of it.
// Measured from the satellite pictures of 2026 (roofs there stand 0.45 m east and 0.85 m south of their feet for every metre of height; footprints agree
// with OpenStreetMap's ways 924775595, 924775637 and 924709082), looked at on photographs of the avenue by day and night and on drone pictures.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { arc, left, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { IVORY, parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const STONE = 0xe6d8bd, PALE = 0xede2cb, WHITE = 0xf5f0e4, ROOF = 0x968b86, GLASS = 0x3e4854, FRAME = 0xb9a98e, SILVER = 0xadb4bf, IRON = 0x26292e, RUST = 0x7a3a2e;
/** By night: the shop windows, the washed stone round them, and the avenue's coloured light. */
const WARM = 0xffd48a, WASH = 0x8a6636, PURPLE = 0x6a3aa8, BLUE = 0x3a5ad8;

/** The west row's own frame: `s` metres southwards along it, `t` metres from its canal face (negative: towards the park). */
const O: P = [23522.6, 12589.2], U: P = [0.486, -0.874], N = left(U);
const west = (s: number, t: number): P => [O[0] + U[0] * s + N[0] * t, O[1] + U[1] * s + N[1] * t];
/** The south row's: `s` metres eastwards along its front on the lane, `d` metres back from it towards the canal. */
const O2: P = [23637, 12301], U2: P = [0.885, -0.466], N2 = left(U2);
const south = (s: number, d: number): P => [O2[0] + U2[0] * s + N2[0] * d, O2[1] + U2[1] * s + N2[1] * d];
const rectW = (s0: number, s1: number, t0: number, t1: number) => ccw([west(s0, t0), west(s1, t0), west(s1, t1), west(s0, t1)]);
const rectS = (s0: number, s1: number, d0: number, d1: number) => ccw([south(s0, d0), south(s1, d0), south(s1, d1), south(s0, d1)]);

/** The canal: its middle line from the castle's end to the basin, and how wide the water is half-way across `a` metres along it: it steps in and out. */
const C0: P = [23515, 12624], V: P = [0.4934, -0.8698], NV = left(V), LONG = 229;
const half = (a: number) => { const q = (a + 7) % 26; return q < 10 ? 2.6 : q < 12 ? 2.6 + (q - 10) * 0.7 : q < 22 ? 4 : q < 24 ? 4 - (q - 22) * 0.7 : 2.6; };
const mid = (a: number, d: number): P => [C0[0] + V[0] * a + NV[0] * d, C0[1] + V[1] * a + NV[1] * d];
/** A line beside the water, `out` metres from its edge, on the hotel's side (1) or the shops' (-1). */
const bank = (side: 1 | -1, out: number, a0 = 0, a1 = LONG) => Array.from({ length: Math.ceil((a1 - a0) / 3) + 1 }, (_, i) => { const a = Math.min(a1, a0 + i * 3); return mid(a, side * (half(a) + out)); });
const CANAL = ccw([...bank(1, 0, 0, LONG), ...bank(-1, 0).reverse()]);
/** Where the bridges cross, in metres along the canal. */
const BRIDGES = [76, 148, 230];

// the pond round the Chimera fountain, and the canal that leaves it south-eastwards, of which the southern bank is the avenue's
const BASIN: P[] = [[23625, 12424], [23621, 12416], [23623.5, 12413], [23616.5, 12406], [23618.5, 12402], [23613, 12396], [23615.5, 12391], [23612.5, 12386], [23616, 12381], [23615, 12376], [23620, 12373], [23619.5, 12368], [23625, 12362], [23630, 12350], [23636, 12348], [23643, 12352], [23649, 12364], [23654, 12378], [23655, 12390], [23650, 12401], [23643, 12406], [23634, 12424], [23629, 12427]];
// (the water fills the avenue's side of the hall's walk, up to a narrow quay at the south row's foot)
const EDGE: P[] = [[23636, 12348], [23644, 12335], south(2, 25.4), south(133, 25.4)];
const REACH: P[] = [...EDGE, [23766, 12270], [23720, 12297], [23690, 12308], [23645, 12335], [23641, 12351]];
/** The disc of the fountain: its middle and half axes. */
const DISC: P = [23631.4, 12383], RX = 11.6, RY = 19.6;
const oval = (k: number, n = 36) => Array.from({ length: n }, (_, i): P => { const a = (i / n) * 6.2832; return [DISC[0] + Math.cos(a) * RX * k, DISC[1] + Math.sin(a) * RY * k]; });

// the big shop block north-west of the basin, the block with the dome south-west of it, and the glass vault between the two
const BIG: P[] = [[23554, 12377], [23568, 12375], [23578, 12369], [23589, 12359], [23608, 12369], [23597, 12389], [23616, 12422], [23601, 12446.5], [23579, 12433], [23548, 12414]];
const SW: P[] = [[23599, 12320], [23628, 12305.5], [23637, 12327], [23627, 12333], [23615, 12356], [23598, 12347]];
const VAULT: P[] = [[23589.5, 12359], [23598, 12347], [23615, 12356], [23608, 12369]];

export const avenue: Resort = {
  name: "avenue", zone: ZONES.avenue,
  // the reach is painted as the harbour it runs into (the marina's part), and the change of water lies under the southern bridge
  pools: [{ p: CANAL, rim: 0.45, bathers: false }, { p: BASIN, rim: 0.6, bathers: false }, { p: REACH, c: C.WEED, rim: 0, bathers: false }],
  tree: () => null,
  ground(g) {
    g.paint(ZONES.avenue, C.PLAZA);
    // the service path on the park's side of the west row, its planting by the fence
    g.paint([west(-12, -14.5), west(146, -14.5), west(146, -34), west(-12, -34)], C.LAWN);
    g.paint([west(-12, -14.5), west(146, -14.5), west(146, -20), west(-12, -20)], C.PAVERS);
    g.way([[23502, 12603], [23515, 12564], [23533, 12523], [23555, 12487], [23559, 12466], [23545, 12430], [23549, 12383]], 2.6, C.LAWN);
    // the banks: a pale lip at the water, two dark risers of the steps, the promenade's edge
    for (const side of [1, -1] as const) {
      g.way(bank(side, 1.45), 2.9, C.PAVERS);
      for (const out of [0.3, 1.25, 2.2]) g.way(bank(side, out), 0.36, C.RIM);
      g.way(bank(side, 3.05), 0.35, C.SLATE);
    }
    // round the basin: stepped stone on its western and north-eastern shores
    for (const [r, c] of [[1.3, C.RIM], [2.2, C.PAVERS], [3.6, C.PAVERS], [4.6, C.SLATE]] as const) { g.way(offset(ccw(BASIN), r).filter(q => q[0] < 23627), 0.45, c); g.way([[23628 + r, 12425], [23636 + r, 12419], [23644 + r * 0.8, 12407 + r * 0.5]], 0.45, c); }
    // the narrow quay under the south row, where the reach runs: a step down to the water
    for (const [r, c, w] of [[0.8, C.PAVERS, 1.4], [0.35, C.RIM, 0.6], [1.6, C.SLATE, 0.3]] as const) g.way(EDGE.map(([x, y]): P => [x - N2[0] * r, y - N2[1] * r]), w, c);
    // the lane: a pavement along the shop fronts, a planted strip, pale kerbs, grey asphalt
    const strip = (d0: number, d1: number, c: number) => g.paint([south(-24, d0), south(175, d0), south(175, d1), south(-24, d1)], c);
    strip(0, -3, C.PAVE); strip(-3, -5.4, C.LAWN); strip(-5.4, -6.2, C.RIM); strip(-6.2, -16.4, C.PARKING); strip(-16.4, -17.2, C.RIM); strip(-17.2, -24, C.PAVE);
    g.way([south(-2, -6.2), [23601, 12322], [23595, 12334], [23593, 12346]], 6, C.PARKING);
    // the way through between the south row and the hall east of it, striped
    for (let k = 0; k < 7; k++) g.way([south(137 + k * 1.7, -6), south(137 + k * 1.7, 2)], 0.8, k % 2 ? C.PAVERS : C.PLAZA);
  },
  shapes(s: Stage) {
    const { add, box, prism, turn, rod, heightAt, person, tree, lamp, on } = s, kit = parkKit(s), G = heightAt(23570, 12500);

    /** A thin slab on a wall: `q` on the wall, `u` along it, `o` out of it, from height b to t above the ground. */
    const slab = (q: P, u: P, o: P, d: number, l: number, b: number, t: number, c: number, neon?: number) => box(q[0] + o[0] * d, q[1] + o[1] * d, u, l, 0.16, G + b, G + t, plain(c, c, { airy: true, neon }));
    /** A tall window with a round head in a stone frame, the dark lattice of the avenue's shops in it; `wash`: the colour the frame is lit in. */
    const arch = (q: P, u: P, o: P, w: number, sill: number, spring: number, wash = WASH) => {
      const r = w / 2, R = r + 0.42;
      slab(q, u, o, 0.04, 2 * R, sill - 0.15, spring, WHITE, wash);
      slab(q, u, o, 0.13, w, sill, spring, GLASS, WARM);
      for (let k = 0; k < 4; k++) {
        const f = (k + 0.4) / 4;
        slab(q, u, o, 0.04, 2 * R * Math.sqrt(1 - f * f), spring + (R * k) / 4, spring + (R * (k + 1)) / 4, WHITE, wash);
        slab(q, u, o, 0.13, w * Math.sqrt(1 - f * f), spring + (r * k) / 4, spring + (r * (k + 1)) / 4, GLASS, WARM);
      }
      slab(q, u, o, 0.2, 0.2, sill, spring + r * 0.9, FRAME); slab(q, u, o, 0.2, w, spring - 0.25, spring, FRAME);
    };
    /** Arched windows over shop fronts along a wall, if the camera sees it (it runs to the right). */
    const front = (a: P, b: P, h: number, o: { bay?: number; awning?: number; upper?: boolean } = {}) => {
      const u = unit(a, b), out: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (out[1] > -0.05 || l < 4) return;
      const n = Math.max(1, Math.round(l / (o.bay ?? 6.4))), w = Math.min(4.2, (l / n) * 0.66);
      for (let k = 0; k < n; k++) {
        const q: P = [a[0] + u[0] * (l * (k + 0.5)) / n, a[1] + u[1] * (l * (k + 0.5)) / n], seed = Math.round(q[0] * 3 + q[1]);
        if (o.upper !== false) arch(q, u, out, w * 0.9, 4.7, Math.min(h - 3.6, 7.8), hash(seed, 8) < 0.25 ? PURPLE : WASH);
        slab(q, u, out, 0.1, w, 0.1, 3.3, hash(seed, 5) < 0.5 ? 0x5a6d78 : 0x74665a, WARM);
        slab(q, u, out, 0.18, 0.2, 0.1, 3.3, FRAME);
        if (hash(seed, 6) < (o.awning ?? 0.4)) box(q[0] + out[0] * 0.7, q[1] + out[1] * 0.7, u, w + 0.5, 1.4, G + 3.45, G + 3.75, plain(0xe9e2d2, 0xf7f2e8, { airy: true }));
      }
    };
    /** The white moulding along every side of a block: at the foot of the upper floor, under the roof and round its parapet. */
    const cornice = (p: P[], h: number, night?: number) => p.forEach((a, i) => {
      const b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      box(x, y, u, l + 0.5, 0.75, G + h + 0.45, G + h + 1.05, plain(WHITE, WHITE, { airy: true }));
      box(x, y, u, l + 0.3, 0.45, G + h - 0.9, G + h - 0.35, plain(IVORY, IVORY, { airy: true, neon: night }));
      if (h > 9) box(x, y, u, l + 0.2, 0.35, G + 4, G + 4.35, plain(WHITE, WHITE, { airy: true, neon: WASH }));
    });
    /** A block of shops: limestone walls, a flat roof with its mouldings, windows on the walls that are seen, a little plant on the roof. */
    const block = (p: P[], h: number, o: { wc?: number; fronts?: number[]; bay?: number; night?: number } = {}) => {
      prism(p, G - 0.5, G + h, { wc: o.wc ?? STONE, rc: ROOF, floor: 4.4 });
      cornice(p, h, o.night ?? WASH);
      p.forEach((a, i) => { if (!o.fronts || o.fronts.includes(i)) front(a, p[(i + 1) % p.length], h, { bay: o.bay }); });
    };
    /** A silver ribbed dome on a white eight-sided drum, a lantern on top of it: the avenue's mark. */
    const cupola = (x: number, y: number, h: number, r = 4.2) => {
      const b = G + h, ring = Array.from({ length: 8 }, (_, i): P => { const a = (i + 0.5) * 0.7854; return [x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16]; });
      prism(ring, b - 0.4, b + 2.2, { wc: WHITE, rc: WHITE, roof: Roof.PLAIN });
      ring.forEach((a, i) => { const c = ring[(i + 1) % 8], u = unit(a, c), out: P = [u[1], -u[0]]; if (out[1] < -0.2) slab([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], u, out, 0.08, 1.1, h + 0.5, h + 1.8, GLASS, WARM); });
      add({ k: "lathe", x, y, prof: [[b + 2.2, r * 1.2], [b + 2.75, r * 1.2], [b + 2.75, r * 1.02]], tex: Tex.PLAIN, c: WHITE, seed: 1, neon: 0xd8b070 });
      const d = b + 2.75;
      add({ k: "lathe", x, y, prof: [[d, r * 1.05], [d + r * 0.3, r * 1.05], ...Array.from({ length: 10 }, (_, k): P => [d + r * 0.32 + Math.sin(k / 6) * r * 0.9, Math.cos(k / 6) * r])], tex: Tex.LEAD, c: SILVER, seed: Math.round(x + y), neon: 0x4a5a80 });
      const t = d + r * 1.18;
      add({ k: "lathe", x, y, prof: [[t, 0.95], [t + 1.2, 0.95]], tex: Tex.PLAIN, c: WHITE, seed: 2, neon: WARM });
      add({ k: "lathe", x, y, prof: [[t + 1.2, 1.25], [t + 1.5, 1.1], [t + 2.2, 0.35], [t + 3.4, 0.08]], tex: Tex.PLAIN, c: WHITE, seed: 3, neon: 0x9a8a70 });
    };
    /** A roof terrace in a gap between blocks: a lower floor, a glass railing, plants, a wooden pergola. */
    const terrace = (p: P[], h: number, pergola: boolean) => {
      prism(p, G - 0.5, G + h, { wc: PALE, rc: 0xb0a090, roof: Roof.PLAIN }); cornice(p, h - 0.8);
      p.forEach((a, i) => { front(a, p[(i + 1) % p.length], h, { upper: h > 7, bay: 5 }); });
      const q = offset(p, -1.2);
      walk([...q, q[0]], 3.2, 1, (x, y) => { if (on([x, y])) turn(x, y, [[G + h, 0.45], [G + h + 0.7, 0.75], [G + h + 1.3, 0.25]], hash(Math.round(x), Math.round(y), 7) < 0.25 ? 0xb4477e : 0x5d8a3c); });
      if (pergola) { const [a, b, , d] = p; for (let t = 0.08; t < 0.95; t += 0.14) rod([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], G + h + 2.4, [d[0] + (b[0] - a[0]) * t, d[1] + (b[1] - a[1]) * t], G + h + 2.4, 0.22, 0x6e5340); for (const c of p) rod(c, G + h, c, G + h + 2.4, 0.16, 0x6e5340); }
    };

    // ---- the west bank's row, north to south: [from, to, height, depth towards the park]
    const WEST: [number, number, number, number][] = [[0, 11, 11, 14.4], [11, 30, 12.6, 14.6], [30, 42.5, 10.8, 14.6], [50, 62, 12.4, 14.2], [62, 77, 12.8, 14.4], [82, 101, 11.4, 14], [105, 141, 10.6, 13.8], [145, 162, 11.8, 23]];
    for (const [i, [s0, s1, h, deep]] of WEST.entries()) {
      block(rectW(s0, s1, -deep, 0), h, { wc: i % 2 ? STONE : PALE, night: i % 3 === 1 ? PURPLE : WASH });
      // awnings over the shops on the canal side, the only thing of that wall that shows from above
      for (let a = s0 + 3; a < s1 - 2; a += 6) if (hash(a, 31) < 0.65) box(...west(a, 0.8), U, 4.6, 1.6, G + 3.4, G + 3.75, plain(0xded6c6, hash(a, 32) < 0.8 ? 0xf5f0e6 : 0xd9c29a, { airy: true }));
    }
    for (const [s0, s1, pergola] of [[42.5, 50, true], [77, 82, false], [101, 105, true], [141, 145, false]] as const) terrace(rectW(s0, s1, -13, -0.6), 7.6, pergola);
    // glazed roof of the first gap, dark from above
    prism(rectW(43, 49.5, -12, -4), G + 7.6, G + 9.4, { wall: Wall.GLASS, wc: 0x6c7f8c, rc: 0x66707e, roof: Roof.VAULT, slope: 1.2, floor: 2 });
    cupola(...west(19.5, -5), 12.6); cupola(...west(69.5, -5), 12.8);
    // roof houses and air handlers as the satellite shows them
    for (const [a, t, l, w, h] of [[5, -9, 3, 2.2, 11], [7.5, -8, 2.2, 2, 11], [28, -9, 2, 2.6, 12.6], [56, -9, 2.4, 2, 12.4], [58.5, -10, 2, 1.6, 12.4], [89, -9.5, 2.2, 1.8, 11.4], [91.5, -10.5, 1.8, 1.8, 11.4], [108, -10.5, 1.8, 1.6, 10.6], [112, -10.8, 1.8, 1.6, 10.6], [115, -10.8, 1.8, 1.6, 10.6], [155, -15, 2.6, 3.2, 11.8]] as const) box(...west(a, t), U, l, w, G + h + 0.8, G + h + 1.8, plain(0xbfbcb6, 0xe4e2dc));
    // the great gilded frame with its blue sea beasts over one shop door, standing out of the canal wall above the eaves (photographs)
    { const q = west(56, 1.5), mz = 8.4; for (let k = 0; k <= 22; k++) { const a = -0.55 + (k / 22) * 4.24, b = a + 4.24 / 22, p = (w: number, r: number): [number, number, number] => [q[0] + U[0] * Math.cos(w) * r, q[1] + U[1] * Math.cos(w) * r, G + mz + Math.sin(w) * r * 1.1]; kit.bar(p(a, 5.3), p(b, 5.3), 0.6, k % 3 ? 0xc99b3f : 0xe0bc62, k % 2 ? 0xffc860 : undefined); if (k % 2) kit.bar(p(a, 3.8), p(b + 0.19, 3.8), 0.34, 0x3f86b8, 0x3aa0ff); } turn(q[0], q[1], [[G + 9, 0.4], [G + 10.4, 1.7], [G + 11.8, 0.4]], 0xd8ae4c); }

    // ---- the big block, its arcades to the amphitheatre and to the basin, and its dome at the southern corner
    block(BIG, 12.4, { wc: PALE, fronts: [0, 1, 2, 3, 5, 9], bay: 5.6 });
    cupola(23597.6, 12382.6, 12.4);
    for (const [x, y, l, w] of [[23581, 12427, 2.6, 2], [23584, 12424.5, 3.6, 1.8], [23582, 12421, 2.8, 1.8], [23586, 12421.5, 3, 1.6], [23556, 12411, 3.2, 2.4], [23560, 12408, 2.4, 3], [23563, 12403, 3.4, 2], [23566, 12399, 2, 2.4], [23564, 12394, 2.6, 2], [23569, 12391, 3, 1.6], [23573, 12396, 1.6, 1.6], [23591.5, 12405, 2.2, 2], [23583, 12431, 1.4, 1.4], [23577, 12382, 3.6, 1.8], [23570, 12383, 2, 2.6], [23582, 12377, 2.6, 2]] as const) box(x, y, U, l, w, G + 13.2, G + 14.3, plain(0xbcb8b2, 0xe2dfd8));
    for (const a of [0.2, 0.42, 0.66]) rod([23572 + a * 12, 12424 - a * 40], G + 13.3, [23576 + a * 12, 12416 - a * 40], G + 13.3, 0.2, 0x6c6560);

    // ---- the glass vault between the two blocks, ribbed, over the way through to the amphitheatre
    prism(VAULT, G - 0.5, G + 6.8, { wall: Wall.GLASS, wc: 0x55687a, rc: 0x485766, roof: Roof.VAULT, slope: 2.6, floor: 2.8, neon: 0x34506e });
    for (let k = 0; k <= 4; k++) { const t = k / 4, a: P = [23589.5 + 18.5 * t, 12359 + 10 * t], b: P = [23598 + 17 * t, 12347 + 9 * t]; let from: [number, number, number] = [a[0], a[1], G + 7]; for (let i = 1; i <= 8; i++) { const f = i / 8, to: [number, number, number] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, G + 7 + Math.sin(f * 3.1416) * 2.75]; kit.bar(from, to, 0.34, 0xaab4bc); from = to; } }

    // ---- the block south-west of the basin with its dome, and the gate through to the lane beside it
    block(SW, 11.8, { wc: PALE, fronts: [1, 2] });
    cupola(23620, 12342, 11.8);
    for (const [x, y, l, w, h] of [[23604, 12341, 2.6, 6.5, 1], [23608, 12338, 1.6, 9, 0.8], [23612.5, 12332, 3.2, 2.6, 1.6], [23605, 12328, 3, 3, 1.4]] as const) box(x, y, [0.45, 0.89], l, w, G + 12.6, G + 12.6 + h, plain(0xbcb8b2, 0xdedbd4));
    terrace(ccw([[23628, 12306], [23638, 12301], [23647, 12319], [23637, 12327]]), 7, false);
    arch(south(-4.6, 1.2), U2, [-N2[0], -N2[1]], 4.6, 0.1, 3.6);

    // ---- the south row: bays standing out to the canal with deep terraces between them; three domes near its canal face
    for (const [s0, s1, h] of [[0, 16, 11.6], [21.4, 40.6, 12.2], [63, 81, 12.2], [85, 105.6, 11.4], [109.6, 135.5, 12]] as const) block(rectS(s0, s1, 0, 23.4), h, { wc: STONE, fronts: [] });
    for (const [s0, s1, pergola] of [[16, 21.4, false], [40.6, 63, false], [81, 85, false], [105.6, 109.6, false]] as const) {
      block(rectS(s0, s1, 0, 15.6), 10.8, { wc: PALE, fronts: [] });
      terrace(rectS(s0, s1, 15.6, 22.4), 5.2, pergola);
      if (s1 - s0 > 10) for (let a = s0 + 2; a < s1 - 1; a += 2.2) box(...south(a, 19), N2, 6.6, 0.7, G + 8, G + 8.25, plain(0x5a4a40, 0x6e5a4c, { airy: true }));
    }
    for (const [a, d, h] of [[35.4, 19, 12.2], [68.5, 19.4, 12.2], [130, 18.6, 12]] as const) cupola(...south(a, d), h);
    for (const [a, d, l, w, h] of [[30, 11, 3.4, 4, 12.2], [41.8, 7, 1.4, 1.4, 10.8], [77, 6, 2.6, 5, 12.2], [102, 8, 3, 4, 11.4], [114, 9, 1.8, 1.8, 12], [118, 6.5, 1.6, 1.8, 12], [7, 12, 2.4, 3, 11.6]] as const) box(...south(a, d), U2, l, w, G + h + 0.8, G + h + 2, plain(0xc4c0b8, 0xe4e2dc));
    for (const a of [52, 96]) box(...south(a, 7.8), N2, 15.4, 0.5, G + 11.6, G + 12, plain(WHITE, WHITE, { airy: true }));

    // ---- the colonnaded front on the lane: a pale pavilion to every window, columns in pairs, a beam over them
    const porch = (a: P, b: P, n: number) => {
      const u = unit(a, b), out: P = [u[1], -u[0]], step = Math.hypot(b[0] - a[0], b[1] - a[1]) / n;
      for (let k = 0; k < n; k++) {
        const q: P = [a[0] + u[0] * step * (k + 0.5), a[1] + u[1] * step * (k + 0.5)], w = step - 2.2;
        arch(q, u, out, Math.min(4, w), 4.6, 7.4, k % 3 === 1 ? PURPLE : WASH);
        // here and there a brick-red awning over a shop's window, as the satellite shows them
        if (hash(Math.round(q[0]), 41) < 0.22) box(q[0] + out[0] * 0.6, q[1] + out[1] * 0.6, u, w, 1.1, G + 3.5, G + 3.9, plain(0x9a5248, 0xab5f52, { airy: true }));
        slab(q, u, out, 0.1, w, 0.1, 3.4, 0x4f5d66, WARM); slab(q, u, out, 0.18, 0.22, 0.1, 3.4, FRAME);
        for (const e of [-step / 2 + 0.6, step / 2 - 0.6]) add({ k: "lathe", x: q[0] + u[0] * e + out[0] * 1.5, y: q[1] + u[1] * e + out[1] * 1.5, prof: [[G, 0.5], [G + 0.6, 0.5], [G + 0.7, 0.34], [G + 9.4, 0.3], [G + 9.8, 0.55]], tex: Tex.PLAIN, c: WHITE, seed: k, neon: WASH });
        box(q[0] + out[0] * 0.95, q[1] + out[1] * 0.95, u, step - 0.5, 1.7, G + 9.8, G + 10.9, plain(WHITE, IVORY, { airy: true, neon: WASH }));
        box(q[0] + out[0] * 0.95, q[1] + out[1] * 0.95, u, step - 2.4, 1.3, G + 10.9, G + 11.6, plain(IVORY, 0xd9d2c4, { airy: true }));
      }
    };
    porch(south(1, 0), south(134.8, 0), 19);
    porch(SW[0], SW[1], 4);
    front(south(135.5, 0), south(135.5, 23.4), 12, {});
    // lamps on the piers of the front, the planted strip with small trees and shrubs, a kerb of bollards
    for (let k = 0; k <= 19; k++) { const a = 1 + k * 7.04, q = south(a, -4.2); if (k % 2) tree(q, 1.5, "leaf", 5100 + k); else { tree(q, 1.1, "bush", 5200 + k, 1.6); lamp(south(a, -2.6), 4, true); } for (const e of [2.2, 3.6, 5]) if (hash(k, Math.round(e), 61) < 0.75) tree(south(a + e, -4.3), 0.75, "bush", 5300 + k * 7 + Math.round(e), 1); }
    for (let a = -4; a < 136; a += 3) { const q = south(a, -5.9); turn(...q, [[G, 0.16], [G + 0.9, 0.14], [G + 1.05, 0.2]], IRON); }

    // ---- the gateway between the south row and the hall east of it: an arch of stone, a dark striped canopy behind it
    const GATE = rectS(135.6, 143.6, 1, 17);
    for (const a of [135.8, 143.4]) for (const d of [2, 9, 16]) turn(...south(a, d), [[G, 0.5], [G + 6.4, 0.45]], WHITE);
    prism(GATE, G + 6.4, G + 7.2, { wc: IVORY, rc: 0x4f5258, roof: Roof.VAULT, slope: 1.8 });
    for (let d = 2; d < 17; d += 2.4) box(...south(139.6, d), U2, 8, 0.5, G + 8.9, G + 9.15, plain(0xbfc3c6, 0xd9dcde, { airy: true }));
    box(...south(139.6, 1), U2, 8.6, 0.9, G + 7.2, G + 8.8, plain(WHITE, WHITE, { airy: true, neon: WARM }));

    // ---- the Chimera fountain: a long oval stage of dark grating in a pale rim, rings of nozzles, the jets
    prism(oval(1), G - 0.3, G + 1, { wc: 0xd9d2c2, rc: 0xf3eee2, roof: Roof.PLAIN, neon: 0x7a5ac8 });
    prism(oval(0.94), G + 0.9, G + 1.08, { wc: 0x2b444e, rc: 0x35555f, roof: Roof.PLAIN, neon: 0x1c1440 });
    for (const [k, n, r] of [[0.74, 40, 0.22], [0.5, 28, 0.22], [0.27, 18, 0.32]] as const) for (const [i, q] of oval(k, n).entries()) turn(...q, [[G + 1.08, r], [G + 1.3, r * 0.8]], i % 2 ? 0x9fc0c8 : 0x22343c);
    for (const q of oval(0.27, 12)) turn(...q, [[G + 1.1, 0.2], [G + 2.7, 0.1]], 0xd6f0f6);
    for (const [i, q] of oval(0.82, 30).entries()) kit.bar([q[0], q[1], G + 1.1], [q[0] + (DISC[0] - q[0]) * 0.18, q[1] + (DISC[1] - q[1]) * 0.18, G + 3.2], 0.16, 0xd6f0f6, i % 2 ? 0x5a8cff : 0xc86cff, 0.05);
    add({ k: "lathe", x: DISC[0], y: DISC[1], prof: [[G + 1.1, 0.8], [G + 2.4, 0.55], [G + 7.5, 0.14]], tex: Tex.PLAIN, c: 0xe4f6fa, seed: 3, neon: 0xe070ff });
    for (const [i, q] of oval(0.5, 14).entries()) kit.bar([q[0], q[1], G + 1.2], [q[0], q[1], G + 4.2 + (i % 2) * 1.4], 0.18, 0xdcf2f8, i % 2 ? 0xb56cff : 0x6cc8ff, 0.04);

    // ---- beside the basin: the café's striped sunshades, a kiosk, the trees at the canal's mouth, the kiosk by the southern bridge
    for (const [x, y] of [[23603, 12392], [23605.6, 12387.4], [23608.2, 12382.8], [23610.6, 12378.2]] as const) {
      for (const e of [-1.6, 1.6]) rod([x + e, y - 1.5], G, [x + e, y - 1.5], G + 2.6, 0.1, 0xd9d2c4);
      for (let k = 0; k < 4; k++) box(x + U[0] * (k - 1.5) * 1.05, y + U[1] * (k - 1.5) * 1.05, U, 1.05, 3.8, G + 2.6, G + 2.9 + (k === 1 || k === 2 ? 0.35 : 0), plain(0xe6c4bc, k % 2 ? 0xd9968a : 0xf6ece4, { airy: true }));
      s.table([x + 2.6, y - 1.6], 0xf4f1ea, 1);
    }
    prism(arc([23610, 12413], 1.9, 0, 330, 10), G, G + 3, { wc: IVORY, rc: WHITE, roof: Roof.PLAIN }); turn(23610, 12413, [[G + 3, 2.4], [G + 3.4, 2.2], [G + 4.6, 0.2]], 0x8a5a44);
    prism(ccw([[23636.5, 12352], [23640, 12355.5], [23643.5, 12352.5], [23640, 12349]]), G, G + 1.4, { wc: WHITE, rc: 0xd9d2c4, roof: Roof.PLAIN });
    for (const [x, y] of [[23613.5, 12431], [23616.5, 12424.5], [23618, 12434], [23629.5, 12433.5], [23631, 12428], [23646, 12346], [23650.5, 12339.5]] as const) { turn(x, y, [[G, 0.2], [G + 1.8, 0.16]], 0x8a7058); tree([x, y], 2, "leaf", Math.round(x + y), 3); }

    // ---- the canal: clipped ball trees on bare stems, black bollards with chains, lamps, planters of rust and of stone on the steps
    const bridged = (a: number, gap = 4.5) => BRIDGES.some(b => Math.abs(a - b) < gap);
    const ball = (q: P, seed: number) => { if (!on(q)) return; box(...q, V, 1.7, 1.7, G, G + 0.5, plain(0xa8a8a2, 0x7a6250)); turn(...q, [[G + 0.5, 0.18], [G + 2.2, 0.15]], 0x9a8a72); turn(...q, [[G + 1.9, 0.5], [G + 2.4, 1.3], [G + 3.1, 1.5], [G + 3.8, 1.2], [G + 4.3, 0.35]], hash(seed, 71) < 0.5 ? 0x4d7a30 : 0x578636); tree(q, 0.9, "bush", seed, 1); };
    const planter = (q: P, seed: number) => {
      if (!on(q)) return; box(...q, V, 1.7, 1.7, G, G + 1.5, plain(RUST, 0x5a2c24));
      const pink = hash(seed, 72) < 0.55; tree(q, 0.95, "bush", seed, 1.3);
      // bougainvillea tumbling out of it, or a clipped green head
      for (let k = 0; k < 5; k++) { const a = k * 1.26 + hash(seed, 73) * 6, x = q[0] + Math.cos(a) * 0.55 * (k ? 1 : 0), y = q[1] + Math.sin(a) * 0.55 * (k ? 1 : 0), z = G + 1.7 + hash(seed, k, 74) * 0.7; turn(x, y, [[z - 0.25, 0.3], [z + 0.15, 0.5], [z + 0.55, 0.12]], pink ? (k % 2 ? 0xc4448c : 0x9c2e6c) : k % 2 ? 0x6a9a40 : 0x4f7c32); }
    };
    for (const side of [1, -1] as const) {
      for (let a = 6 + (side > 0 ? 2 : 0), k = 0; a < 222; a += 6.4, k++) if (!bridged(a, 4)) ball(mid(a, side * (half(a) + 3.7)), 6000 + k * 2 + (side > 0 ? 1 : 0));
      let from: P | null = null;
      for (let a = 2; a < 226; a += 2.4) {
        const q = mid(a, side * (half(a) + 2.95)), open = !bridged(a, 3) && on(q);
        if (open) { turn(...q, [[G, 0.17], [G + 0.95, 0.15], [G + 1.1, 0.22]], IRON); if (from) rod(from, G + 0.8, q, G + 0.8, 0.05, IRON); }
        from = open ? q : null;
      }
      for (let a = 9, k = 0; a < 224; a += 12.8, k++) if (!bridged(a)) lamp(mid(a, side * (half(a) + 3.2)), 3.6, true);
      // grey stone boxes of greenery on the steps, square rust planters beside them
      for (let a = 15 + (side > 0 ? 8 : 0), k = 0; a < 218; a += 17, k++) if (!bridged(a, 6)) {
        const q = mid(a, side * (half(a) + 1.3)); box(...q, V, 4.2, 1.2, G, G + 0.6, plain(0xb4b4ae, 0xc6c6be));
        for (const e of [-1.2, 0, 1.2]) tree([q[0] + V[0] * e, q[1] + V[1] * e], 0.75, "bush", 6400 + k * 5 + Math.round(e * 2) + side, 1.3);
        planter(mid(a + 4, side * (half(a + 4) + 2.2)), 6600 + k * 2 + side);
      }
      // the black rubber fenders along the water's edge, the small lamps between them that colour the water by night, those let into the steps
      for (let a = 4; a < 224; a += 7) if (!bridged(a)) {
        box(...mid(a, side * (half(a) + 0.15)), V, 3, 0.35, G, G + 0.25, plain(IRON));
        box(...mid(a + 3.5, side * (half(a + 3.5) + 0.2)), V, 1.4, 0.25, G, G + 0.2, plain(0x8a8e94, 0x8a8e94, { neon: hash(a, side, 75) < 0.4 ? PURPLE : BLUE }));
        box(...mid(a + 1.5, side * (half(a + 1.5) + 2.2)), V, 0.4, 0.3, G, G + 0.14, plain(0xd9d3c4, 0xd9d3c4, { neon: WARM }));
      }
    }

    // ---- bridges: little arches of white stone, black railings, planters at their ends
    const bridge = (a: P, b: P, w: number) => {
      const u = unit(a, b), n = left(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]), K = 9;
      for (let k = 0; k < K; k++) {
        const t = (k + 0.5) / K, h = 0.25 + Math.sin(t * Math.PI) * 1.1, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        box(x, y, u, l / K + 0.08, w, G + Math.max(0, h - 0.55), G + h, plain(0xe9e3d6, k % 2 ? 0xd6d0c4 : 0xdfd9ce, { airy: true }));
        for (const e of [-w / 2, w / 2]) { const q: P = [x + n[0] * e, y + n[1] * e]; box(q[0], q[1], u, 0.2, 0.2, G + h, G + h + 0.9, plain(IRON)); box(q[0], q[1], u, l / K + 0.08, 0.2, G + h + 0.9, G + h + 1.12, plain(IRON, IRON, { airy: true })); box(q[0], q[1], u, l / K + 0.08, 0.3, G + h - 0.35, G + h + 0.14, plain(WHITE, WHITE, { airy: true, neon: 0x4a8cff })); }
      }
      for (const [p, d] of [[a, -1], [b, 1]] as const) for (const e of [-1, 1]) planter([p[0] + u[0] * d * 0.6 + n[0] * e * (w / 2 + 1), p[1] + u[1] * d * 0.6 + n[1] * e * (w / 2 + 1)], Math.round(p[0] + e));
    };
    for (const a of BRIDGES.slice(0, 2)) bridge(mid(a, -half(a) - 1.6), mid(a, half(a) + 1.6), 4);
    bridge([23618, 12421], [23633, 12430], 4.4);
    bridge([23632.5, 12338.5], [23642.5, 12352.5], 4.4);
    // strings of little lights hung across the water between poles
    for (const a of [103, 205]) {
      const p = mid(a, -half(a) - 3), q = mid(a, half(a) + 3); for (const e of [p, q]) rod(e, G, e, G + 7, 0.14, IRON); rod(p, G + 7, q, G + 7, 0.04, IRON);
      for (let k = 1; k < 12; k++) { const x = p[0] + (q[0] - p[0]) * k / 12, y = p[1] + (q[1] - p[1]) * k / 12, z = G + 7 - Math.sin((k / 12) * 3.1416) * 0.8; kit.bar([x, y, z - 0.7], [x, y, z], 0.09, 0xf4ecd0, WARM); }
    }

    // ---- gondolas and boats, their passengers and the gondolier
    const boat = (q: P, u: P, hull: number, seats: number, seed: number) => {
      const n = left(u), p = (a: number, b: number): P => [q[0] + u[0] * a + n[0] * b, q[1] + u[1] * a + n[1] * b];
      prism(ccw([p(4.2, 0), p(2.4, 0.85), p(-2.6, 0.85), p(-4.2, 0), p(-2.6, -0.85), p(2.4, -0.85)]), G - 0.1, G + 0.65, { wc: hull, rc: hull, roof: Roof.PLAIN });
      box(q[0], q[1], u, 4.6, 1.1, G + 0.65, G + 0.72, plain(seats, seats));
      // the lights strung along her sides for the evening show
      for (const e of [-0.86, 0.86]) box(...p(-0.1, e), u, 5, 0.14, G + 0.55, G + 0.68, plain(hull, 0xc9a85a, { airy: true, neon: hash(seed, 76) < 0.5 ? 0xff7a50 : 0x6ad8ff }));
      for (const e of [1, -1]) { rod(p(e * 3.9, 0), G + 0.5, p(e * 4.8, 0), G + 1.6, 0.14, hull); box(...p(e * 1.6, 0), u, 0.6, 1.2, G + 0.7, G + 1.3, plain(0x9a2c30, 0xb23a3a)); }
      // two or three passengers on the seats, the gondolier standing astern in his striped shirt
      for (const [a, z, c] of [[0.9, 1.3, 0xf2efe8], [-0.6, 1.3, 0x4f86b8], [-1.7, 1.3, 0xd88a9a], [-3, 2.1, 0x2c4a7a]] as const) { const w = p(a, (hash(seed, Math.round(a * 10)) - 0.5) * 0.5); turn(...w, [[G + 0.7, 0.3], [G + z + 0.35, 0.24]], c); turn(...w, [[G + z + 0.35, 0.18], [G + z + 0.75, 0.2], [G + z + 0.9, 0.08]], 0xc99470); }
    };
    boat(mid(52, 0.8), V, 0x1c1e26, 0x6d2a2e, 7100); boat(mid(121, -0.7), V, 0x1c1e26, 0x6d2a2e, 7200); boat(mid(190, 0.6), V, 0x8a5a3a, 0xe9e2d2, 7300);
    boat([23682, 12310.5], [0.885, -0.466], 0x1c1e26, 0x6d2a2e, 7400);

    // ---- the quay under the south row: black posts, boxes of greenery, lights on the water
    walk(EDGE.map(([x, y]): P => [x - N2[0] * 0.9, y - N2[1] * 0.9]), 2.4, 1, (x, y) => { if (on([x, y])) turn(x, y, [[G, 0.17], [G + 0.95, 0.15], [G + 1.1, 0.22]], IRON); });
    walk(EDGE.map(([x, y]): P => [x - N2[0] * 1.6, y - N2[1] * 1.6]), 16, 9, (x, y, dx, dy) => { if (!on([x, y])) return; box(x, y, [dx, dy], 4.4, 1, G, G + 0.6, plain(0xb4b4ae, 0xc6c6be)); for (const e of [-1.3, 0, 1.3]) tree([x + dx * e, y + dy * e], 0.7, "bush", Math.round(x * 3 + e), 1.2); });
    walk(EDGE.map(([x, y]): P => [x + N2[0] * 0.2, y + N2[1] * 0.2]), 7, 4, (x, y, dx, dy, at) => { if (on([x, y])) box(x, y, [dx, dy], 1.4, 0.25, G, G + 0.2, plain(0x8a8e94, 0x8a8e94, { neon: hash(Math.round(at), 77) < 0.4 ? PURPLE : BLUE })); });

    // ---- the park's side of the row: the garden wall with its hedge at the zone's edge, trees and lamps along the service path
    const WALL: P[] = [[23503.5, 12600], [23517, 12562.5], [23535, 12521], [23556.5, 12488], [23560, 12466]];
    walk(WALL, 3, 1.5, (x, y, dx, dy) => { box(x, y, [dx, dy], 3.1, 0.45, G - 0.3, G + 2.8, plain(PALE, WHITE)); if (on([x, y])) tree([x + 1.1, y + 0.5], 1.1, "bush", Math.round(x * 5 + y), 1.7); });
    for (let a = 4, k = 0; a < 142; a += 6, k++) { if (k % 4 === 0) lamp(west(a, -18), 4, true); const q = west(a + 2, -21.5 - hash(k, 81) * 1.5); if (on(q)) tree(q, 1.5 + hash(k, 82) * 1.2, "leaf", 7700 + k); }
    // the old trees between the castle's arcade and the head of the canal
    for (const [x, y, r] of [[23508.5, 12616, 3.4], [23506, 12606, 2.8], [23511, 12603, 2.4], [23515.5, 12597.5, 2]] as const) if (on([x, y])) tree([x, y], r, "leaf", Math.round(x + y));

    // ---- people: strolling on both banks, round the basin and on the lane
    for (let k = 0; k < 150; k++) { const side = hash(k, 91) < 0.5 ? 1 : -1, a = 4 + hash(k, 92) * 220, q = mid(a, side * (half(a) + (side > 0 ? 2.6 + hash(k, 93) * 1.2 : 4.4 + hash(k, 93) * 3.2))); if (on(q) && !bridged(a)) person(...q, 8000 + k); }
    s.crowd([[23599, 12394], [23609, 12402], [23620, 12419], [23611, 12421], [23598, 12399]], 26, 8300);
    s.crowd([[23590, 12352], [23598, 12351], [23622, 12366], [23616, 12377], [23609, 12372]], 14, 8400);
    s.crowd([south(0, -1), south(134, -1), south(134, -15), south(0, -15)], 34, 8500);
  },
};
