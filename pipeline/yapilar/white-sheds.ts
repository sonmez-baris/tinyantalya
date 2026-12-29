// The sheds north of the banded hall behind the Mall of Antalya: a broad white-roofed shed and a long narrow one end to end with a
// lean-to along its north side, a small house under brown tiles at the eastern end, more white sheds and vans in the yard beyond.
// Drawn from Google's satellite picture of 2026; no street passes near enough to show their walls.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const WHITE = 0xe4e4df, WALL = 0xd3ccbd, GREY = 0xb4b2ab, TILE = 0xa55f45, DOOR = 0x6d7a84, U: P = [0.906, -0.4235];
// the southern edge is the northern edge of the banded hall's yard, point for point
const zone = ccw([[4190, 7462], [4220, 7456], [4230, 7450], [4326, 7404], [4333, 7420], [4336, 7466], [4300, 7473], [4270, 7484], [4245, 7490], [4222, 7503], [4204, 7503], [4188, 7474]]);

export const whiteSheds: Resort = {
  name: "Yunus Emre Sokak beyaz hangarlari", zone,
  edges: [{ l: [[4242, 7474.5], [4282, 7456], [4311, 7444]], kind: "hedge", h: 2.2, w: 2 }, { l: [[4190, 7462.5], [4202, 7458.5]], kind: "wall", h: 1.6, c: 0xb9b2a4 }],

  ground({ paint }) {
    paint(zone, C.CONCRETE);
  },

  shapes(s) {
    const { box, prism, turn, heightAt, car, coach } = s, g = heightAt(4245, 7465);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A shed under two sheets: corners a, b, c, d with a–b one gable end and d–c the other. */
    const gable = (a: P, b: P, c: P, d: P, eave: number, rise: number, roof = WHITE) => {
      const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m = mid(a, b), n = mid(d, c), half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
      for (const [pts, from, to] of [[[a, m, n, d], a, b], [[m, b, c, n], b, a]] as [P[], P, P][]) {
        const run = unit(from, to), k = rise / half;
        prism(ccw(pts), g - 1, g + eave + rise, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WALL, rc: roof, plane: [run[0] * k, run[1] * k, g + eave - k * (run[0] * from[0] + run[1] * from[1])] });
      }
    };
    // ---- the broad shed at the western end, and the long one that carries on from it, with its lean-to
    gable([4202.9, 7469.6], [4212.9, 7490.7], [4240.2, 7477.1], [4230, 7456], 5, 1.7);
    gable([4230.4, 7459.6], [4235.2, 7469.6], [4303.2, 7437.8], [4298.4, 7427.8], 4, 1.1);
    prism(ccw([[4235.2, 7469.6], [4236.8, 7472.9], [4304.8, 7441.1], [4303.2, 7437.8]]), g - 1, g + 3.3, plain(WALL, GREY, { roof: Roof.METAL }));
    // doors along the long shed's southern wall and in the broad shed's western gable
    for (let d = 6; d < 72; d += 8.5) box(4230.4 + U[0] * d - 0.08, 7459.6 + U[1] * d - 0.16, U, 3.4, 0.3, g - 0.3, g + 2.8, plain(DOOR, DOOR, { bright: true }));
    { const a: P = [4202.9, 7469.6], e = unit(a, [4212.9, 7490.7]); box(a[0] + e[0] * 11.5 - e[1] * 0.2, a[1] + e[1] * 11.5 + e[0] * 0.2, e, 6, 0.3, g - 0.3, g + 3.8, plain(DOOR, DOOR, { bright: true })); }
    // ---- the house under brown tiles: a hipped block and its small wing
    { const u: P = [0.92, -0.39];
      box(4310.4, 7427.6, u, 16, 11.6, g - 0.5, g + 3.4, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.5, wc: 0xe0d2ba, rc: TILE });
      box(4313.6, 7434.6, u, 8, 5, g - 0.5, g + 3.2, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.5, wc: 0xe0d2ba, rc: TILE }); }
    // ---- the other white sheds: one by the vans, a square one east of it, a small one north of the broad shed
    gable([4285.2, 7461], [4288.4, 7467.1], [4309.7, 7455.9], [4306.5, 7449.8], 3, 0.6, 0xe8e2d2);
    gable([4318, 7463.6], [4333.9, 7455.4], [4327.2, 7443.6], [4312.3, 7449.2], 4.2, 1.1);
    gable([4207.5, 7496], [4212, 7500.7], [4219, 7494.5], [4214.5, 7490.5], 2.8, 0.5);
    // ---- the yard: white vans side by side, a camper bus, cars, drums
    for (let k = 0; k < 4; k++) coach(4258.4 + k * 3, 7476.6 - k * 1.45, [-0.43, -0.9], 6.2, 0xf4f4f2);
    coach(4228, 7492, U, 9, 0xf4f4f2); car(4283, 7468.5, [-0.43, -0.9], 9566, 0xf4f4f2); car(4296, 7469, [0.43, 0.9], 9567);
    for (let k = 0; k < 6; k++) turn(4222 + (k % 3) * 1.4, 7487 - (k % 3) * 0.6 + (k > 2 ? 1.3 : 0), [[g, 0.5], [g + 1.1, 0.5]], k % 2 ? 0x2f6fae : 0xc8372d);
  },
};
