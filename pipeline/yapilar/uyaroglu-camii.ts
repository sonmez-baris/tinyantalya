// Hacı Ali Uyaroğlu Camii on Barış Manço Caddesi: a tall square hall of white stone under a great lead dome carried on six
// sides, half domes and weight turrets round it and a little dome at each corner, two white minarets with two galleries, a
// forecourt walled in by porticoes under rows of small domes with the fountain in its middle, the whole on a terrace over
// a high retaining wall; beside it the five storeys of the boys' Koran school, the square towards the avenue and gardens.
// Plan off satellite images of 2026; looks from street views of March 2024 and photographs.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";

const WHITE = 0xf1ede2, TRIM = 0xfbf9f2, LEAD = 0xaab1b3, PANE = 0x3b4a58, GOLD = 0xe0b04a, IRON = 0x34393d;
/** From the court to the prayer hall (east-south-east), and across it (north-north-east). */
const U: P = [0.87, -0.493], N: P = [0.493, 0.87];
/** `a` metres along U and `b` along N from the middle of the great dome. */
const at = (a: number, b: number): P => [-5182.6 + U[0] * a + N[0] * b, 4553.2 + U[1] * a + N[1] * b];
const quad = (a0: number, a1: number, b0: number, b1: number) => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);
const HALL = quad(-15.5, 15.5, -15.5, 15.5), COURT = quad(-39, -15.5, -15.5, 15.5);
const SCHOOL: P[] = ccw([[-5227.4, 4517], [-5218.6, 4500.1], [-5251.6, 4482.9], [-5260.1, 4499.2], [-5253.3, 4502.7], [-5242.4, 4508.9], [-5235.7, 4510.6]]);
/** The terrace the mosque stands on, its edge the top of the retaining wall. */
const TERRACE: P[] = ccw([[-5234, 4627], [-5178, 4611], [-5143, 4542], [-5192, 4511], [-5213, 4522], [-5257, 4545], [-5255, 4570]]);
const zone = ccw([[-5235, 4629], [-5176, 4613], [-5140, 4542], [-5193, 4507], [-5214, 4497], [-5252, 4479], [-5263, 4499], [-5262, 4545], [-5257, 4571]]);
const PERGOLA: P[] = ccw([[-5206, 4608], [-5193, 4615], [-5185, 4601], [-5198, 4594]]);

export const uyarogluCamii: Resort = {
  name: "Haci Ali Uyaroglu Camii", zone,
  courts: [{ kind: "football", at: [-5213, 4513.5], u: [0.87, -0.49], l: 19, w: 9, fence: 3 }],
  lamps: [[[-5240, 4615], [-5252, 4574]], [[-5200, 4520], [-5150, 4543]], [[-5232, 4542], [-5205, 4527]]],
  tree: (x, y, r) => (inside(HALL, x, y) || inside(COURT, x, y) || inside(SCHOOL, x, y) || r < 0.9 ? null : r < 1.6 ? "bush" : "leaf"),

  ground({ paint, way, level, heightAt }) {
    paint(zone, C.PAVE);
    level(TERRACE, heightAt(-5195, 4565) + 3.6, 1);
    // the square towards the avenue, the walks, the olive garden behind, the beds along the south
    paint(ccw([[-5232, 4623], [-5198, 4614], [-5205, 4590], [-5214, 4583], [-5227, 4562], [-5250, 4568]]), C.FLAGS);
    paint(ccw([[-5189, 4597], [-5176, 4606], [-5157, 4566], [-5166, 4560], [-5180, 4578]]), C.SOIL);
    paint(ccw([[-5252, 4545], [-5224, 4533], [-5220, 4541], [-5246, 4556]]), C.GARDEN); paint(ccw([[-5212, 4532], [-5198, 4525], [-5196, 4532], [-5208, 4538]]), C.LAWN);
    way([[-5255, 4547], [-5214, 4524]], 3.4, C.ASPHALT);
    paint(COURT, C.MARBLE);
    paint(ccw([[-5228, 4520], [-5213, 4521], [-5200, 4506], [-5222, 4500]]), C.TERRACE);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, crowd, car, hedge, palm, canopy, add } = s, g = heightAt(...at(0, 0)), WALL = 14, FOOT = heightAt(-5142, 4533);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A round thing of the mosque's, floodlit after dark. */
    const turn = (x: number, y: number, prof: P[], c: number, tex: number = Tex.PLAIN) => add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y), lit: true });
    /** A window with a round head on a wall whose own direction is `u`, the open air on its right. */
    const arched = (q: P, u: P, z: number, w: number, h: number, lit: boolean) => { const o = { airy: true, neon: lit ? 0xffd48a : undefined }; box(...q, u, w + 0.4, 0.16, z - 0.2, z + h, flat(0xd9d3c4, TRIM, { airy: true })); box(q[0] + u[1] * 0.06, q[1] - u[0] * 0.06, u, w, 0.16, z, z + h, flat(PANE, PANE, o)); box(q[0] + u[1] * 0.06, q[1] - u[0] * 0.06, u, w * 0.62, 0.16, z + h, z + h + w * 0.32, flat(PANE, PANE, o)); };
    /** Rows of windows along each side of a block that faces the reader. */
    const windows = (p: P[], z: number, rows: [number, number, number][], step: number, seed: number) => {
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((l - 1.5) / step); if (u[0] < 0.05 || n < 1) continue;
        for (let k = 0; k < n; k++) { const t = l / 2 + (k - (n - 1) / 2) * step; for (const [j, [h0, w, h]] of rows.entries()) arched([a[0] + u[0] * t + u[1] * 0.12, a[1] + u[1] * t - u[0] * 0.12], u, z + h0, w, h, hash(k, j, seed + i) > 0.72); }
      }
    };
    /** A lead dome on a low drum, fuller or flatter by `high`, with its gilt finial. */
    const dome = (q: P, b: number, r: number, high = 0.86, drum = 1) => {
      turn(...q, [[b, r * 1.04], [b + drum, r * 1.04], [b + drum + 0.25, r * 1.08]], WHITE);
      const prof: P[] = []; for (let k = 0; k <= 9; k++) { const a = (k / 9) * 1.5; prof.push([b + drum + 0.25 + Math.sin(a) * r * high, Math.cos(a) * r]); }
      turn(...q, [...prof, [b + drum + 0.3 + r * high, 0.14]], LEAD, Tex.LEAD); rod(q, b + drum + r * high, q, b + drum + r * high + Math.max(1, r * 0.3), 0.07 + r * 0.008, GOLD);
    };

    // ---- the hall: white stone from the terrace to a cornice, three rows of windows, the raised arch in the middle of each front
    prism(HALL, g - 2, g + WALL, flat(WHITE, LEAD));
    windows(HALL, g, [[1.6, 1.4, 2.2], [5.6, 1.4, 2.2], [9.8, 1.2, 1.9]], 4.4, 301);
    for (let i = 0; i < 4; i++) {
      const a = HALL[i], b = HALL[(i + 1) % 4], u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      box(...m, u, l + 1, 1, g + WALL - 0.2, g + WALL + 0.5, flat(TRIM, TRIM, { airy: true }));
      const q: P = [m[0] - u[1] * 0.6, m[1] + u[0] * 0.6];
      for (const [w, z0, z1] of [[15, 0.5, 1.6], [13, 1.6, 2.5], [10, 2.5, 3.3], [6, 3.3, 3.9]]) box(...q, u, w, 1.2, g + WALL + z0, g + WALL + z1, flat(WHITE, LEAD));
      if (u[0] > 0.05) for (const t of [-3.4, 0, 3.4]) arched([m[0] + u[0] * t + u[1] * 0.1, m[1] + u[1] * t - u[0] * 0.1], u, g + WALL + (t ? 0.5 : 0.9), 1.3, t ? 1.3 : 1.8, false);
    }
    // ---- the doorway on the side that faces south: a tall stone frame, the name over the door
    { const a = at(-6, -15.5), b = at(6, -15.5), u = unit(a, b), m = at(0, -16.1); if (u[0] > 0) { box(...m, u, 7, 1.2, g - 0.5, g + 9, flat(0xe4ddcb, TRIM)); arched(at(0, -16.85), u, g + 0.2, 2.6, 4.4, true); box(...at(0, -16.9), u, 5, 0.12, g + 6.4, g + 7.6, flat(0x2f4636, 0x2f4636, { airy: true })); } }
    // ---- the six-sided crown: its base, the half domes leaning on it, the turrets at its corners, the drum of windows, the great dome
    const C0 = at(0, 0), hex = (r: number, turnBy = 0): P[] => Array.from({ length: 6 }, (_, k): P => { const a = (k / 6) * 6.2832 + turnBy - 0.513; return [C0[0] + Math.cos(a) * r, C0[1] + Math.sin(a) * r]; });
    prism(hex(13), g + WALL, g + WALL + 3.6, flat(WHITE, LEAD));
    windows(hex(13), g + WALL, [[0.9, 1.1, 1.3]], 3.4, 302);
    for (const q of hex(12.4, 0.5236).sort((a, b) => b[1] - a[1])) dome(q, g + WALL + 0.4, 5.6, 0.78, 1.6);
    for (const q of hex(12.8)) { turn(...q, [[g + WALL, 1.25], [g + WALL + 7, 1.15], [g + WALL + 7.4, 1.5]], WHITE, Tex.STONE); dome(q, g + WALL + 7.4, 1.25, 1.1, 0.4); }
    turn(...C0, [[g + WALL + 3.6, 10.8], [g + WALL + 9.4, 10.6], [g + WALL + 9.9, 11.2]], WHITE);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832; if (Math.sin(a) < 0.35) arched([C0[0] + Math.cos(a) * 10.85, C0[1] + Math.sin(a) * 10.85], [-Math.sin(a), Math.cos(a)], g + WALL + 6.6, 1.1, 1.8, k % 3 === 0); }
    dome(C0, g + WALL + 9.9, 10.8, 0.76, 0.2);
    turn(...C0, [[g + WALL + 18.2, 1.2], [g + WALL + 19.1, 0.9], [g + WALL + 19.9, 0.2]], 0x9a6a4a); rod(C0, g + WALL + 19.5, C0, g + WALL + 22.5, 0.14, GOLD);
    for (const [a, b] of [[-11.6, 11.6], [11.8, 11.8], [-11.6, -11.6], [11.8, -11.8]]) dome(at(a, b), g + WALL, 3.4, 0.86, 1.4);

    // ---- the court: outer walls with windows, porticoes on columns inside, a row of small domes on every side, the fountain
    const H = 6.2, strips: [number, number, number, number][] = [[-39, -34, -15.5, 15.5], [-34, -20.5, 10.5, 15.5], [-34, -20.5, -15.5, -10.5], [-20.5, -15.5, -15.5, 15.5]];
    for (const [i, [a0, a1, b0, b1]] of strips.entries()) prism(quad(a0, a1, b0, b1), g + H - 0.5, g + H + 0.3, flat(WHITE, LEAD, { airy: i === 3 }));
    for (const [a, b] of [[at(-39, 15.5), at(-39, -15.5)], [at(-39, -15.5), at(-15.5, -15.5)], [at(-15.5, 15.5), at(-39, 15.5)]] as [P, P][]) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q: P = [m[0] - u[1] * 0.3, m[1] + u[0] * 0.3];
      if (l > 25) { box(...q, u, l / 2 - 3, 0.6, g - 1, g + H, flat(WHITE, TRIM)); for (const e of [-1, 1]) box(q[0] + u[0] * e * (l / 4 + 1.5), q[1] + u[1] * e * (l / 4 + 1.5), u, l / 2 - 3, 0.6, g - 1, g + H, flat(WHITE, TRIM)); }
      else box(...q, u, l, 0.6, g - 1, g + H, flat(WHITE, TRIM));
      if (u[0] > 0.05) for (let t = 2.5; t < l - 1.5; t += 4) arched([a[0] + u[0] * t + u[1] * 0.04, a[1] + u[1] * t - u[0] * 0.04], u, g + 1.4, 1.4, 2.4, hash(Math.round(t), 303) > 0.7);
      box(...q, u, l + 0.6, 1, g + H - 0.1, g + H + 0.5, flat(TRIM, TRIM, { airy: true }));
    }
    for (const [a, b] of [...[-13, -7.8, -2.6, 2.6, 7.8, 13].map(b => [-36.5, b]), ...[-31, -25.6].flatMap(a => [[a, 13], [a, -13]]), ...[-13, -7.8, -2.6, 2.6, 7.8, 13].map(b => [-18, b])] as [number, number][]) dome(at(a, b), g + H + 0.3, 2.45, 0.8, 0.5);
    for (let b = -10.5; b <= 10.6; b += 5.25) for (const a of [-34, -20.5]) box(...at(a, b), U, 0.6, 0.6, g, g + H - 0.5, flat(TRIM));
    for (let a = -34; a <= -20; a += 4.5) for (const b of [-10.5, 10.5]) box(...at(a, b), U, 0.6, 0.6, g, g + H - 0.5, flat(TRIM));
    // the court's awnings of ridged sheet either side of the fountain, the fountain under its pointed roof
    for (const b of [-7, 7]) prism(quad(-31.5, -23, b - 2.6, b + 2.6), g + 4.6, g + 4.9, flat(WHITE, 0xc9cfd0, { roof: Roof.METAL, airy: true }));
    { const q = at(-27.2, 0); turn(...q, [[g, 2.4], [g + 0.9, 2.4]], 0xd9d3c4); for (let k = 0; k < 8; k++) { const a = k * 0.785; rod([q[0] + Math.cos(a) * 2.8, q[1] + Math.sin(a) * 2.8], g, [q[0] + Math.cos(a) * 2.8, q[1] + Math.sin(a) * 2.8], g + 3.6, 0.14, TRIM); } turn(...q, [[g + 3.5, 3.5], [g + 3.8, 3.4], [g + 5.8, 0.9], [g + 6.6, 0.1]], LEAD, Tex.LEAD); rod(q, g + 6.4, q, g + 7.6, 0.08, GOLD); }
    // ---- the two minarets where court and hall meet, two galleries each, dark pointed caps; the stair turrets beside them
    for (const q of [at(-16, 18), at(-16, -18)]) {
      box(...q, U, 3.6, 3.6, g - 2, g + 10, flat(WHITE, TRIM));
      turn(...q, [[g + 10, 1.8], [g + 13, 1.25], [g + 26, 1.2]], WHITE, Tex.FLUTES);
      for (const [z, r] of [[26, 1.2], [36.5, 1.1]]) { turn(...q, [[g + z - 1.2, r], [g + z, r + 0.95], [g + z + 0.3, r + 0.95]], 0xd6cfbd); turn(...q, [[g + z + 0.3, r + 0.85], [g + z + 1.4, r + 0.85]], TRIM); for (let k = 0; k < 8; k++) { const a = k * 0.785; if (Math.sin(a) < 0.4) box(q[0] + Math.cos(a) * (r + 0.9), q[1] + Math.sin(a) * (r + 0.9), [1, 0], 0.24, 0.24, g + z + 0.6, g + z + 0.85, flat(0xf6efd8, 0xf6efd8, { airy: true, neon: 0xffe0a0 })); } }
      turn(...q, [[g + 26.3, 1.05], [g + 36.5, 1]], WHITE, Tex.FLUTES); turn(...q, [[g + 36.8, 0.95], [g + 43, 0.9], [g + 43.4, 1.15]], WHITE, Tex.FLUTES);
      turn(...q, [[g + 43.4, 1.15], [g + 45, 0.85], [g + 52, 0.1]], 0x59636a, Tex.LEAD); rod(q, g + 51.6, q, g + 53.4, 0.07, GOLD);
    }
    for (const q of [at(-12, 18.2), at(-12, -18.2)]) { box(...q, U, 3, 3, g - 1, g + 8, flat(WHITE, TRIM)); dome(q, g + 8, 1.4, 0.9, 0.3); }

    // ---- the retaining wall under the terrace with its iron railing, towards the streets
    walk([...TERRACE.slice(0), TERRACE[0]], 3, 0, (x, y, dx, dy) => {
      const top = heightAt(x - dy * 2, y + dx * 2), low = Math.min(FOOT, heightAt(x + dy * 2, y - dx * 2)), south = y + x * 0.3 < 3010;
      if (south) box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.05, 0.8, low - 1, top + 0.3, flat(0xbcb6a8, 0xd6d0c0));
      rod([x, y], top, [x, y], top + 1.3, 0.07, IRON); for (let t = 0.75; t < 3; t += 0.75) rod([x + dx * t, y + dy * t], top + 0.2, [x + dx * t, y + dy * t], top + 1.1, 0.035, IRON); rod([x, y], top + 1.15, [x + dx * 3, y + dy * 3], top + 1.15, 0.05, IRON);
    });
    // ---- the Koran school: five storeys of white with arched windows at the top, a red roof, the red banner
    { const z = heightAt(-5240, 4500), H2 = 17; prism(SCHOOL, z - 2, z + H2, { roof: Roof.HIP, slope: 0.28, wc: WHITE, rc: 0x9a5a4a });
      windows(SCHOOL, z, [[1.2, 1.3, 1.8], [4.5, 1.3, 1.8], [7.8, 1.3, 1.8], [11.1, 1.3, 1.8], [14.2, 1.3, 1.5]], 3.3, 304);
      const u = unit([-5251.6, 4482.9], [-5218.6, 4500.1]); box(-5235 + u[1] * 0.35, 4491.5 - u[0] * 0.35, u, 9, 0.2, z + 9.9, z + 11, flat(0xc8323a, 0xc8323a, { airy: true, bright: true })); }
    // ---- the green pergola in the square, palms and hedges, olives in the garden behind, cars by the school, people
    canopy(PERGOLA, 3.2, 0x4f6a4a, { roof: Roof.METAL });
    for (let k = 0; k < 40; k++) { const q: P = [-5190 + hash(k, 305) * 32, 4560 + hash(k, 306) * 44]; if (s.classAt(...q) === C.SOIL) s.tree(q, 1 + hash(k, 307) * 1, hash(k, 308) < 0.2 ? "cypress" : "leaf", 3050 + k); }
    for (const q of [[-5243, 4598], [-5238, 4607], [-5234, 4588], [-5229, 4578], [-5189, 4520], [-5176, 4526], [-5163, 4533], [-5203, 4527]] as P[]) s.tree(q, 2, "leaf", Math.round(q[0]));
    for (const q of [[-5220, 4537], [-5232, 4544], [-5245, 4551]] as P[]) palm(q, 6, Math.round(q[1]), 2);
    hedge([[-5231, 4586], [-5221, 4571]], 0.7, 0.9, 309);
    for (let k = 0; k < 6; k++) car(-5250 + k * 5.4, 4538.5 - k * 2.9, [0.47, 0.88], 3100 + k);
    crowd(ccw([at(-33, -9), at(-22, -9), at(-22, 9), at(-33, 9)]), 12, 310); crowd(ccw([[-5230, 4590], [-5205, 4596], [-5212, 4616], [-5236, 4612]]), 10, 311);
  },
};
