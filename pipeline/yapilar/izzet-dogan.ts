// Izzet Dogan Is Merkezi on the side road of Gazi Bulvari: shops along the ground floor, above them offices in frames of red-brown
// cladding round a court that opens to the front; over the court a flat white roof on thin posts with a great round hole in it, and
// under the hole a glazed drum with a low dome. Plan off Google's satellite picture of 2026, fronts off Street View of September 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { pick } from "../props.ts";
import { arc, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const CREAM = 0xe9e2d0, ROOF = 0xdccfb8, BRICK = 0x9a4a38, GREEN = 0x3f7a74, DARK = 0x333a42, WHITE = 0xf6f5f0, ORANGE = 0xec6a24, GREY = 0xb9bab4;
/** The block's corners, counter-clockwise from the south-west. */
const SW: P = [2719.6, 4204.6], SE: P = [2788, 4201.6], NE: P = [2791.4, 4260], NW: P = [2722, 4263.4];
const BASE = ccw([SW, SE, NE, [2789, 4267], [2751, 4269], [2731, 4270.5], [2731, 4263.4], NW]);
const WEST = ccw([SW, [2734.6, 4204], [2735.4, 4270.3], [2731, 4270.5], [2731, 4263.4], NW]);
const EAST = ccw([[2774.6, 4202.2], SE, NE, [2789, 4267], [2775.8, 4267.7]]);
const NORTH = ccw([[2735, 4256], [2776, 4256], [2776, 4267.7], [2751, 4269], [2735.4, 4270.3]]);
const HOLE: P = [2755, 4227], R = 10.6;
const zone = ccw([[2713, 4179], [2827, 4175], [2830, 4262], [2827, 4292], [2762, 4297], [2716, 4295], [2711, 4278], [2712.5, 4236]]);

export const izzetDogan: Resort = {
  name: "Izzet Dogan Is Merkezi", zone,
  lots: [{ l: [[2724, 4194.5], [2784, 4192]], full: 0.55 }, { l: [[2730, 4183.5], [2762, 4182]], full: 0.45 }, { l: [[2733, 4279], [2768, 4278]], full: 0.8 }, { l: [[2795.6, 4212], [2796.8, 4252]], full: 0.25 }],
  edges: [{ l: [[2714, 4200], [2713, 4235], [2712, 4278], [2718, 4292]], kind: "wall", h: 1.1, c: 0xc9b8a4 }, { l: [[2775.5, 4272], [2778, 4284], [2790, 4288], [2798, 4282], [2798.5, 4272]], kind: "wall", h: 0.9, c: 0xd9d2c4 }],
  lamps: [[[2718, 4186], [2716, 4210]], [[2790, 4186], [2794, 4256]]],
  tree: (x, y, r) => (inside(BASE, x, y) || (x < 2798 && y > 4180 && y < 4290) || (x > 2798 && x < 2826) ? null : r < 1.4 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    paint(ccw([[2801, 4178], [2826, 4178], [2829, 4260], [2826, 4290], [2801, 4292]]), C.GRASS);
    paint(ccw([[2716, 4180], [2798, 4177], [2797, 4200], [2716, 4203]]), C.PARKING);
    way([[2722, 4188.5], [2790, 4187]], 5.5, C.ASPHALT);
    way([[2797, 4196], [2799, 4264], [2792, 4282], [2780, 4284], [2777, 4272]], 6, C.ASPHALT); way([[2715, 4266], [2730, 4276], [2775, 4275]], 6, C.ASPHALT);
    for (const [a, b] of [[[2716, 4180.5], [2744, 4179.6]], [[2766, 4178.8], [2798, 4178]]] as [P, P][]) way([a, b], 2.4, C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, board, plant, hedge, palm, crowd, coach, car } = s, g = heightAt(2755, 4232);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const block = (p: P[], z0: number, z1: number, wc: number, rc = ROOF) => prism(p, g + z0, g + z1, { wall: Wall.PLAIN, roof: Roof.FLAT, wc, rc });
    const long = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    /** A box on the wall from a to b (the open air on its right), from d0 to d1 along it, standing `proud` of it. */
    const on = (a: P, b: P, d0: number, d1: number, proud: number, z0: number, z1: number, wc: number, o: Partial<Prism> = {}) => { const e = unit(a, b), d = (d0 + d1) / 2; box(a[0] + e[0] * d + (e[1] * proud) / 2, a[1] + e[1] * d - (e[0] * proud) / 2, e, d1 - d0, proud, g + z0, g + z1, plain(wc, wc, { bright: true, ...o })); };

    // ---- the ground floor under everything, the wings and the back above it; the court's floor is its roof
    block(BASE, -1, 6.4, CREAM, 0xc4bdb0);
    block(WEST, 6, 16.6, CREAM); block(EAST, 6, 16.6, CREAM); block(NORTH, 6, 15.4, CREAM);
    // the dark well of a terrace behind the court's roof
    prism(ccw([[2735.2, 4248], [2775, 4248], [2775.4, 4256], [2735.3, 4256]]), g + 6.4, g + 6.6, plain(0x55565a));
    for (const p of [WEST, EAST]) p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = long(a, b); if (l > 1) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l, 0.8, g + 16.6, g + 17.6, plain(BRICK, 0xb05a46)); });

    // ---- the fronts: offices in red-brown frames, two storeys of green glass crossed by white transoms
    /** A framed stretch of glass from d0 to d1 of the face a–b, `bays` wide. */
    const framed = (a: P, b: P, d0: number, d1: number, bays: number, from: number) => {
      const w = (d1 - d0) / bays;
      on(a, b, d0, d1, 0.5, from, 16.4, GREEN);
      for (let d = d0 + w / 3; d < d1; d += w / 3) on(a, b, d, d + 0.14, 0.62, from, 16.4, 0x9ec4c0);
      for (const z of [from + 2.4, from + 5.6, from + 8.2]) if (z < 15) on(a, b, d0, d1, 0.66, z, z + 0.35, 0xe4ecea);
      for (let k = 0; k <= bays; k++) on(a, b, d0 + k * w - 0.6, d0 + k * w + 0.6, 1.1, from - 0.6, 17.6, BRICK);
      for (const z of [from - 0.6, from + 4.2, 16.4]) on(a, b, d0 - 0.6, d1 + 0.6, 1, z, z + 0.9, BRICK);
      for (let k = 0; k < bays; k++) if (hash(k, Math.round(a[0]), 4001) < 0.5) on(a, b, d0 + k * w + 1.2, d0 + (k + 1) * w - 1.2, 0.72, from + 0.6, from + 2.2, 0x6f8c8a, { neon: 0xffd48a });
    };
    framed(SE, NE, 1.6, long(SE, NE) - 1.6, 8, 7.4);
    framed(SW, SE, 55.6, long(SW, SE) - 1.2, 1, 7.4);
    // the western front: a cream end wall with windows, then the frame
    framed(SW, SE, 1, 8.6, 1, 8.8);
    for (const z of [8.4, 11.6, 14.6]) for (const d of [10.2, 12.6]) on(SW, SE, d, d + 1.6, 0.2, z, z + 1.7, DARK, z > 10 && d > 11 ? { neon: 0xffd48a } : {});
    on(SW, SE, 9.4, 14.8, 0.6, 16.6, 17.6, BRICK);

    // ---- the shops along the front: tall panes, red-brown piers, a white band of names over them
    for (const [a, b] of [[SW, SE], [SE, NE]] as [P, P][]) {
      const l = long(a, b), n = Math.round(l / 6.6), w = l / n;
      for (let k = 0; k < n; k++) on(a, b, k * w + 0.5, (k + 1) * w - 0.5, 0.3, -0.5, 4.8, a === SE ? 0x4a5058 : DARK, a === SW ? { neon: 0x6a5838 } : {});
      for (let k = 0; k <= n; k++) on(a, b, Math.max(0, k * w - 0.45), Math.min(l, k * w + 0.45), 0.8, -0.5, 5.2, a === SE ? 0x6f7075 : k % 3 ? BRICK : GREY);
      on(a, b, 0, l, 1.5, 5, 6.8, a === SE ? BRICK : WHITE);
    }
    for (const [d0, d1, c] of [[2, 15, 0xc23a30], [17, 24, 0x6a3f8a], [27, 34, ORANGE], [36, 48, WHITE], [50, 62, ORANGE]]) {
      if (c !== WHITE) on(SW, SE, d0, d1, 1.65, 5.3, 6.6, c, { neon: c });
      else on(SW, SE, d0, d1, 1.65, 5.2, 6.7, WHITE, { neon: 0xc8d0e0, sign: { text: "HSC ARITIM", colours: [0x1f4f9a], cell: 0.27, rise: 0.25, left: 1, up: 0.12 } });
    }

    // ---- the names on the roof's edge, each on a board of its own
    board(2726.5, 4203.4, g + 17.6, "GENC", 2, 0xffffff, 0x2b3036);
    board(2781.6, 4201.4, g + 16.8, "NRJ DMC", 2, 0xffffff, BRICK); board(2783, 4210, g + 17.6, "ADILBEY", 1, 0x1f4f9a, WHITE);
    board(2727, 4252, g + 17.6, "LINA", 2, 0xffffff, 0x2b3036);

    // ---- the white roof over the court on its posts, the round hole in the middle of it
    { const x0 = 2734.4, x1 = 2775.2, y0 = 2 * HOLE[1] - 4247.6, y1 = 4247.6, [hx, hy] = HOLE;
      // four quarters, each a corner of the square less its share of the hole
      for (const [cx, cy, a] of [[x1, y1, 0], [x0, y1, 90], [x0, y0, 180], [x1, y0, 270]]) {
        const east = a % 180 === 0, first: P = east ? [cx, hy] : [hx, cy], last: P = east ? [hx, cy] : [cx, hy];
        prism(ccw([first, [cx, cy], last, ...arc(HOLE, R, a + 90, a, 12)]), g + 16.8, g + 17.8, plain(WHITE, 0xc9cbc4, { bright: true }));
      }
      for (let k = 0; k < 32; k++) { const a = (k / 32) * 6.2832; box(HOLE[0] + Math.cos(a) * (R + 0.3), HOLE[1] + Math.sin(a) * (R + 0.3), [-Math.sin(a), Math.cos(a)], (R * 6.2832) / 32 + 0.1, 0.6, g + 17.8, g + 18.2, plain(WHITE)); }
      for (const [x, y] of [[2737, 4209], [2744, 4208.6], [2766, 4207.8], [2772.6, 4207.5], [2737, 4226], [2772.6, 4226], [2737, 4245], [2755, 4245.4], [2772.6, 4245]]) rod([x, y], g + 6.4, [x, y], g + 16.8, 0.24, WHITE);
      box(2755, y0 - 0.15, [1, 0], 34, 0.3, g + 16.6, g + 18, plain(WHITE, WHITE, { bright: true, sign: { text: "IZZET DOGAN IS MERKEZI", colours: [0x3a4048], cell: 0.34, rise: 0.25, left: 2.6, up: 0.1 } })); }

    // ---- the drum in the court: glass on a white foot, a low dome, lit at night
    { const [x, y] = HOLE;
      turn(x, y, [[g + 6.4, 8.4], [g + 7, 8.4]], WHITE); turn(x, y, [[g + 7, 7.4], [g + 11.2, 7.4]], 0x4f7f8a);
      for (let k = 0; k < 20; k++) { const a = k * 0.31416; rod([x + Math.cos(a) * 7.5, y + Math.sin(a) * 7.5], g + 7, [x + Math.cos(a) * 7.5, y + Math.sin(a) * 7.5], g + 11.2, 0.1, WHITE); }
      turn(x, y, [[g + 11.2, 8], [g + 11.9, 8]], WHITE); s.add({ k: "lathe", x, y, prof: [[g + 11.9, 6.8], [g + 13.4, 5.8], [g + 14.5, 3.8], [g + 15.1, 1.4], [g + 15.3, 0.2]], tex: 0, c: 0xbcd2d6, seed: 9, neon: 0x8a7a52 });
      for (let k = 0; k < 8; k++) { const a = k * 0.7854; rod([x + Math.cos(a) * 6.8, y + Math.sin(a) * 6.8], g + 11.9, [x + Math.cos(a) * 3.8, y + Math.sin(a) * 3.8], g + 14.55, 0.12, WHITE); rod([x + Math.cos(a) * 3.8, y + Math.sin(a) * 3.8], g + 14.55, [x, y], g + 15.35, 0.12, WHITE); } }
    for (const [x, y] of [[2742, 4214], [2768, 4214], [2742, 4240], [2768, 4240]]) box(x, y, [1, 0], 5, 2.4, g + 6.4, g + 7, plain(0x9a8a6a, 0x5a8a4a));

    // ---- machines, lift head
    box(2756.5, 4263, [1, 0], 9.6, 11, g + 15.4, g + 19.6, plain(0xd9d3c6, 0xbfb9ac)); box(2756, 4262, [1, 0], 3, 6, g + 19.6, g + 20.4, plain(0x8d979c, 0xc9ced0));
    plant(WEST, g + 16.6, 9, 4002); plant(EAST, g + 16.6, 9, 4003); plant(NORTH, g + 15.4, 5, 4004);

    // ---- before the building: the tall totem of name plates, the orange sign on its mast, shrubs, cars at the wash bays
    { const x = 2763.5, y = 4180.4; box(x, y, [1, 0], 0.9, 0.7, g, g + 17, plain(ORANGE, ORANGE, { bright: true }));
      for (let k = 0; k < 10; k++) box(x + 1.5, y, [1, 0], 2.2, 0.35, g + 4.6 + k * 1.25, g + 5.6 + k * 1.25, plain(pick([WHITE, 0x2b3036, WHITE, 0x1f4f9a, 0xc23a30], hash(k, 4005)), WHITE, { bright: true, neon: 0x9aa0b0 })); }
    { const x = 2721, y = 4181; rod([x, y], g, [x, y], g + 14, 0.5, 0xb9c1c5); box(x, y + 0.25, [1, 0], 12, 0.4, g + 13.4, g + 17.4, plain(ORANGE, ORANGE, { bright: true, neon: ORANGE })); board(x, y, g + 13.6, "OTOPRATIK", 2, 0xffffff, ORANGE); }
    hedge([[2734, 4178.6], [2743, 4178.4]], 1, 1.5, 4006); hedge([[2768, 4177.9], [2796, 4177.3]], 1, 1.5, 4007);
    palm([2716, 4262], 9, 4008, 2.6); palm([2716, 4200], 8, 4009, 2.4); palm([2794, 4267], 8, 4010, 2.4);
    for (const [x, y] of [[2800, 4228], [2799, 4244]]) car(x, y, [0.06, 1], x + y); coach(2716.5, 4245, [0.02, 1], 7.5, 0xf4f4f2);
    crowd(ccw([[2724, 4198.5], [2784, 4196], [2784, 4199.5], [2724, 4202.5]]), 16, 4011);
  },
};
