// The corner opposite the park's north gate, between Atatürk Caddesi and Adnan Menderes Caddesi: the MM Migros under its long barrel roof of dark
// blue-grey sheet with its car park and palms, the white block with the arched roof behind it, the white hall with columns and a brown roof, its yard of
// cabins, the two blocks of flats with solar heaters, the lots of weeds between them. Measured off the satellite pictures of 2026 (roofs moved back to
// their feet); the fronts after Street View from both streets (the Migros and the block behind it still half built there, February 2024).
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf2efe8, CREAM = 0xe8e2d6, GLASS = 0x33454f, ORANGE = 0xf07a1e, SLATE = 0x3b4658, BROWN = 0x80574f;

/** A plan square to a building: `s` along its front, `t` to the back of it. */
interface Plan { u: P; w: P; at(s: number, t: number): P; rect(s0: number, s1: number, t0: number, t1: number): P[] }
function frame([ox, oy]: P, [ex, ey]: P): Plan {
  const l = Math.hypot(ex, ey), u: P = [ex / l, ey / l];
  const at = (s: number, t: number): P => [ox + u[0] * s - u[1] * t, oy + u[1] * s + u[0] * t];
  return { u, w: [-u[1], u[0]], at, rect: (s0, s1, t0, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)] };
}
const MIGROS = frame([23303, 13114], [53, 21]), HALL = frame([23250, 13171], [40, 11]);

/** Panes side by side on the wall from `a` to `b` (the open air on its right), between two heights; `lit`: the colour they shine in at night. */
function panes(s: Stage, a: P, b: P, z0: number, z1: number, n: number, share: number, colour = GLASS, lit?: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (let k = 0; k < n; k++) { const t = ((k + 0.5) * l) / n; s.box(a[0] + u[0] * t + u[1] * 0.09, a[1] + u[1] * t - u[0] * 0.09, u, (l / n) * share, 0.14, z0, z1, plain(colour, colour, { airy: true, neon: lit !== undefined && k % 3 !== 1 ? lit : undefined })); }
}

/** A roof of sheet that bends along a frame: heights above the ground at places along it, a sloping prism from each to the next. */
function arched(s: Stage, f: Plan, t0: number, t1: number, g: number, base: number, profile: P[], wc: number, rc: number) {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [s0, h0] = profile[i], [s1, h1] = profile[i + 1], m = (h1 - h0) / (s1 - s0), a = m * f.u[0], b = m * f.u[1], q = f.at(s0, 0);
    s.prism(f.rect(s0, s1, t0, t1), base, g + Math.max(h0, h1), { roof: Roof.SEAM, plane: [a, b, g + h0 - a * q[0] - b * q[1]], wc, rc });
  }
}

function market(s: Stage) {
  const { prism, box, rod, heightAt, car, person } = s, { at, u, w } = MIGROS, g = heightAt(...at(28, 10)), EAVE = 6.6, RISE = 0.25;
  // ---- the shed itself: a barrel over 29 m, its front 57 m long; at the back the block stands on its eastern half
  const plan = [at(0, 0), at(57, 0), at(57, 21), at(29, 21), at(29, 29), at(-8, 29)];
  prism(plan, g - 1, g + EAVE, { roof: Roof.VAULT, slope: RISE, wc: WHITE, rc: SLATE });
  const top = (t: number) => g + EAVE + RISE * 14.5 * Math.sqrt(Math.max(0, 1 - ((t - 14.5) / 14.5) ** 2));
  // eaves and the band under them, a dark gutter above
  box(...at(28.5, -0.2), u, 57.6, 0.7, g + EAVE - 0.35, g + EAVE + 0.05, plain(0xd9d6cf, 0x2f3846));
  // the two rows of roof lights' hoods, the long lights beside the crest, the white box of the air plant
  for (let k = 0; k < 6; k++) box(...at(9 + k * 7.6, 6.5), u, 0.9, 0.9, top(6.5) - 0.4, top(6.5) + 0.45, plain(0x6f7a88, 0xc3cbd2));
  for (let k = 0; k < 4; k++) box(...at(k * 5.6 - 1, 22.5), u, 0.9, 0.9, top(22.5) - 0.4, top(22.5) + 0.45, plain(0x6f7a88, 0xc3cbd2));
  for (const t of [12.4, 15.8]) for (let k = 0; k < 9; k++) box(...at(3 + k * 4.4, t), u, 4.1, 0.5, top(t) - 0.2, top(t) + 0.22, plain(0x56647a, 0x6c7d94));
  box(...at(24, 19), u, 3.6, 3, top(19) - 0.6, top(19) + 1.3, plain(0xcfd2d2, 0xf0f1ee));
  // the low flat annex along the back of the western half
  prism([at(-9, 29), at(26, 29), at(24, 34), at(-6, 34)], g - 1, g + 4.2, { wc: CREAM, rc: 0xe3dccd });
  // the front to the south: shop glass below, white columns before it, a row of windows above, the orange band with the name
  panes(s, at(1, 0), at(56, 0), g + 0.35, g + 3.3, 17, 0.9, GLASS, 0xffe2b0);
  panes(s, at(1, 0), at(56, 0), g + 4.6, g + 5.7, 14, 0.5);
  for (let k = 0; k <= 10; k++) box(...at(0.4 + k * 5.62, -1.3), u, 0.55, 0.55, g, g + 3.7, plain(WHITE));
  box(...at(28.5, -0.85), u, 57.4, 1.6, g + 3.6, g + 4.15, plain(WHITE, 0xe4e0d8));
  box(...at(28.5, -1.68), u, 57.4, 0.1, g + 3.5, g + 3.68, plain(WHITE, WHITE, { airy: true, neon: 0xffdfa6 }));
  box(...at(10.5, -1.68), u, 20, 0.16, g + 3.62, g + 4.14, plain(ORANGE, ORANGE, { neon: ORANGE }));
  box(...at(11, -1.85), u, 14.4, 0.24, g + 4.15, g + 6.45, plain(WHITE, WHITE, { sign: { text: "MM MIGROS", colours: [ORANGE], cell: 0.38, rise: 0.4, left: 0.3, up: 0.16 }, bright: true }));
  // the western end under the curve: its door, its windows, the name again, the glass in the gable
  const west = (k: number) => at(-8 * (1 - k), 29 * (1 - k)), wu: P = [(at(0, 0)[0] - at(-8, 29)[0]) / 30.08, (at(0, 0)[1] - at(-8, 29)[1]) / 30.08];
  panes(s, west(0.06), west(0.94), g + 0.35, g + 3.2, 9, 0.82, GLASS, 0xffe2b0);
  panes(s, west(0.14), west(0.86), g + 6.9, g + 8, 6, 0.55);
  const face = west(0.52), sign: P = [face[0] + wu[1] * 0.2, face[1] - wu[0] * 0.2];
  box(...sign, wu, 19, 0.3, g + 4, g + 6.7, plain(WHITE, WHITE, { sign: { text: "MM MIGROS", colours: [ORANGE], cell: 0.5, rise: 0.48, left: 0.3, up: 0.15 }, bright: true }));
  const door = west(0.7);
  box(door[0] + wu[1] * 1.1, door[1] - wu[0] * 1.1, wu, 5.5, 2.2, g + 3.3, g + 3.65, plain(ORANGE, 0xd96a16, { airy: true }));
  // baskets and trolleys under the columns, people going in and out
  for (let k = 0; k < 9; k++) { const q = at(4 + k * 1.1, -0.8); box(...q, w, 0.8, 0.55, g + 0.35, g + 1, plain(0x9aa3a8, 0xc9cfd2)); }
  for (let k = 0; k < 7; k++) box(...at(30 + k * 3.1, -0.75), u, 1.5, 0.8, g, g + 0.9, plain([0x3f8f4a, 0xd0442c, 0xe8c040][k % 3], [0x6fae4a, 0xe0662c, 0xf0d060][k % 3]));
  for (const [i, [a, b]] of [[6, -2.6], [15, -2.2], [22, -3], [39, -2.4], [-6.5, 12], [-7.5, 17]].entries()) person(...at(a, b), 4100 + i);
  // ---- the car park: rows before the two fronts, as the satellite saw them
  const out: P = [w[0], w[1]], side: P = [-wu[1], wu[0]];
  for (const [i, q] of ([[23312.7, 13109.7], [23316, 13110.8], [23318.8, 13111.6], [23323, 13112.3], [23325.8, 13113.9], [23328.4, 13115]] as P[]).entries()) if (i !== 3) car(...q, out, 4200 + i);
  car(23303.8, 13105.3, u, 4210);
  for (const [i, q] of ([[23292, 13123], [23294, 13120.5], [23296.8, 13117], [23298.6, 13114.8], [23300.6, 13112.6]] as P[]).entries()) car(...q, side, 4220 + i);
  car(23269.7, 13134.8, u, 4230, 0x2b2f36); car(23269.6, 13131.4, u, 4231, 0x3a3f46); car(23277.8, 13135.4, side, 4232, 0x5b5f66);
  // the white barrier by the way in, the lamp posts of the car park
  rod([23281.2, 13125.6], g, [23281.2, 13125.6], g + 1.4, 0.16, 0x3a4350); rod([23281.2, 13125.6], g + 1.1, [23276.6, 13121.4], g + 1.1, 0.14, WHITE);
  for (const q of [[23272, 13137], [23287, 13123], [23340, 13119]] as P[]) { rod(q, g, q, g + 6, 0.1, 0x6f767c); s.lamp(q, 6.2); }
}

/** The white block behind the Migros: six storeys under an arched roof of dark sheet, a cream lift house in the middle of it. */
function block(s: Stage) {
  const { box, heightAt, turn } = s, { at, u } = MIGROS, g = heightAt(...at(46, 27)), S0 = 30, T0 = 21, T1 = 34;
  const H = (x: number) => 16.6 + 4.2 * (1 - ((x - 46) / 16) ** 2), steps = [30, 34, 38, 42, 46, 50, 54, 58, 62];
  arched(s, MIGROS, T0, T1, g, g - 1, steps.map((x): P => [x, H(x)]), WHITE, 0x56555d);
  // six rows of windows, in threes between white piers; balconies before every second stack
  for (let f = 0; f < 6; f++) {
    const z = g + 0.9 + f * 2.85;
    for (let k = 0; k < 8; k++) {
      const s0 = S0 + 0.5 + k * 3.95, tall = H(s0 + 1.6) + g; if (z + 1.6 > tall - 0.4) continue;
      panes(s, at(s0, T0), at(s0 + 3.2, T0), z, z + 1.5, 2, 0.74, 0x34414f, (k + f) % 3 ? undefined : 0xffd48a);
      if (k % 2 === 0 && f > 0) { box(...at(s0 + 1.6, T0 - 0.55), u, 3.5, 1, z - 0.45, z - 0.2, plain(WHITE)); box(...at(s0 + 1.6, T0 - 1), u, 3.5, 0.14, z - 0.2, z + 0.55, plain(0xdfe3e4, WHITE, { airy: true })); }
    }
    panes(s, at(S0, T1 - 1), at(S0, T0 + 1), z, z + 1.5, 3, 0.5, 0x34414f);
  }
  // the white rim of the arch along the front, the lift house, its hatch and the pipes beside it
  for (let i = 0; i < steps.length - 1; i++) { const a = steps[i], b = steps[i + 1], za = g + H(a), zb = g + H(b); s.rod(at(a, T0 - 0.15), za, at(b, T0 - 0.15), zb, 0.28, WHITE); }
  box(...at(44.6, 25.8), u, 7, 6.4, g + 19, g + 22.2, plain(0xe6d9c2, 0xd9ccb4));
  box(...at(43, 26.5), u, 1.2, 1.2, g + 22.2, g + 22.7, plain(0x6d5a48));
  for (const k of [52, 54]) turn(...at(k, 29), [[g + 18, 0.3], [g + H(k) + 1, 0.3]], 0xc9ced1);
}

/** The white hall: tall columns before its west end, a broad cornice all round, over it a set-back storey under a brown roof that bends down to the east. */
function hall(s: Stage) {
  const { prism, box, turn, heightAt } = s, { at, u, w, rect } = HALL, g = heightAt(...at(20, 10)), L = 41.5, D = 19.3;
  prism(rect(3, L, 0, D), g - 1, g + 7.2, { wc: 0xfdfbf6, rc: 0xe8e3da, bright: true });
  // the portico: six columns, glass set back behind them
  for (let k = 0; k < 6; k++) turn(...at(0.7, 1 + k * 3.46), [[g, 0.62], [g + 0.6, 0.62], [g + 0.7, 0.4], [g + 6.2, 0.34], [g + 6.6, 0.6], [g + 7.2, 0.6]], 0xf6f4ee);
  panes(s, at(3, D - 0.6), at(3, 0.6), g + 0.2, g + 3.4, 8, 0.92, GLASS, 0xffe2b0);
  panes(s, at(3, D - 0.6), at(3, 0.6), g + 4.2, g + 6, 5, 0.6);
  // the cornice: over hall and portico, and the thinner lip on top of it
  prism(offset(ccw(rect(0, L, 0, D)), 0.75), g + 7, g + 7.85, { wc: WHITE, rc: 0xeeeae1 });
  prism(offset(ccw(rect(0, L, 0, D)), 0.95), g + 7.7, g + 7.95, { wc: 0xdcd7cc, rc: 0xeeeae1 });
  // the long front: pilasters, two rows of windows
  for (let k = 0; k <= 9; k++) box(...at(3.4 + k * 4.2, -0.16), u, 0.45, 0.3, g, g + 7, plain(0xfbf9f4));
  for (let k = 0; k < 9; k++) { const a = 4.6 + k * 4.2; panes(s, at(a, 0), at(a + 1.9, 0), g + 1, g + 2.8, 2, 0.8, GLASS, k % 2 ? 0xffd48a : undefined); panes(s, at(a, 0), at(a + 1.9, 0), g + 4.4, g + 5.5, 2, 0.7); }
  // the set-back storey and its roof, highest towards the west
  const roof: P[] = [[9, 10.7], [16, 11], [23, 10.8], [29, 10.1], [35, 9], [L, 7.9]];
  arched(s, HALL, 0.5, D - 0.5, g, g + 7.6, roof, WHITE, BROWN);
  panes(s, at(10, 0.5), at(26, 0.5), g + 8.5, g + 9.6, 6, 0.55);
  panes(s, at(9, D - 0.6), at(9, 0.6), g + 8.4, g + 9.8, 5, 0.6);
  for (let i = 0; i + 1 < roof.length; i++) s.rod(at(roof[i][0], 0.4), g + roof[i][1], at(roof[i + 1][0], 0.4), g + roof[i + 1][1], 0.22, 0xf4f1ea);
  box(...at(22, D - 1.5), u, 1.4, 1.2, g + 10, g + 12, plain(WHITE));
  box(...at(27, 3), u, 1.2, 1, g + 9.8, g + 10.9, plain(0xcfd2d2));
  // the air conditioner on the upper wall, the steps at the side door
  box(...at(21, 0.05), w, 0.7, 1.4, g + 8.2, g + 9, plain(0xe9ebea, 0xc9ced1));
  for (let k = 0; k < 3; k++) box(...at(22, -0.6 - k * 0.5), u, 3.4, 0.5, g - 0.2, g + 0.45 - k * 0.15, plain(0xd9d3c6));
}

/** A block of flats: white, balconies with orange slabs and green glass on the sides one sees, a dark red roof full of solar heaters. */
function flats(s: Stage, plan: P[], floors: number) {
  const { prism, box, rod, heightAt } = s, p = ccw(plan), g = heightAt(...p[0]), H = 3.05 * floors + 0.3;
  prism(p, g - 1, g + H, { wc: WHITE, rc: 0x87504a });
  prism(offset(p, 0.35), g + H, g + H + 0.35, { wc: 0xb4483a, rc: 0x87504a });
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (u[0] < -0.05 || l < 4) return;
    const mid = (t: number, o: number): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o];
    box(...mid(l / 2, 0.08), u, l * 0.18, 0.16, g, g + H, plain(0xc8793a, 0xc8793a, { airy: true }));
    for (let f = 0; f < floors; f++) {
      const z = g + 0.3 + f * 3.05;
      panes(s, mid(0.6, 0), mid(l - 0.6, 0), z + 0.9, z + 2.4, Math.max(2, Math.round(l / 2.6)), 0.55, 0x3a4a58, f % 2 ? 0xffcf7a : undefined);
      if (f) for (const c of [0.22, 0.78]) { box(...mid(l * c, 0.6), u, l * 0.34, 1.2, z - 0.25, z + 0.3, plain(0xd9863f, 0xe6e0d2)); box(...mid(l * c, 1.18), u, l * 0.34, 0.12, z + 0.3, z + 0.85, plain(0x93c4ac, 0xd9e6dc, { airy: true })); }
    }
  });
  // heaters: a dark panel and a white drum on legs, in two rows
  const c: P = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], ax: P = [p[1][0] - p[0][0], p[1][1] - p[0][1]], al = Math.hypot(...ax), u: P = [ax[0] / al, ax[1] / al];
  for (let i = 0; i < Math.floor(al / 2.6); i++) for (const j of [-1.6, 1.8]) {
    const t = (i + 0.5) * 2.6 - al / 2, q: P = [c[0] + u[0] * t - u[1] * j, c[1] + u[1] * t + u[0] * j];
    box(q[0] + u[1] * 0.8, q[1] - u[0] * 0.8, u, 1.9, 1.2, g + H + 0.5, g + H + 0.7, plain(0x9aa3aa, 0x2b3a55));
    rod([q[0] - 0.7 * u[0], q[1] - 0.7 * u[1]], g + H + 1.5, [q[0] + 0.7 * u[0], q[1] + 0.7 * u[1]], g + H + 1.5, 0.42, 0xf4f4f2);
    for (const e of [-0.6, 0.6]) rod([q[0] + e * u[0], q[1] + e * u[1]], g + H, [q[0] + e * u[0], q[1] + e * u[1]], g + H + 1.3, 0.09, 0x8d9498);
  }
}

/** The yard behind the hall: cabins and boxes of sheet, a lorry, a shuttle bus. */
function yard(s: Stage) {
  const { box, heightAt, coach, car, turn } = s, { u } = HALL, g = heightAt(23270, 13165);
  const cabin = (x: number, y: number, l: number, d: number, h: number, wc: number, rc: number) => { box(x, y, u, l, d, g, g + h, plain(wc, rc)); box(x, y, u, l + 0.3, d + 0.3, g + h, g + h + 0.15, plain(wc, rc)); box(x - l * 0.2 * u[0] + (d / 2 + 0.06) * u[1], y - l * 0.2 * u[1] - (d / 2 + 0.06) * u[0], u, 1, 0.12, g, g + Math.min(2.1, h - 0.3), plain(0x5b6167)); };
  cabin(23260, 13165.6, 6, 4.6, 2.9, 0xe9e2d2, 0xd8cfbc); cabin(23265.6, 13168.2, 5.6, 4.2, 2.7, WHITE, 0xeae6dc);
  cabin(23276.6, 13170.8, 11, 3, 2.6, 0x8d929a, 0xa6abb2); cabin(23281.4, 13162.6, 8, 3.8, 2.7, 0x9a9690, 0xb9b5ae);
  cabin(23270.8, 13158.8, 5.6, 3.6, 2.8, WHITE, 0xe9e4da); cabin(23253.8, 13155.4, 3, 3, 2.6, WHITE, 0xf0ece4); cabin(23296.6, 13169, 4.6, 4.2, 3, WHITE, 0xe4ded2);
  box(23271.8, 13158.2, u, 1.6, 0.14, g + 2.95, g + 3.05, plain(0xc23a34));
  coach(23249.2, 13163, [-0.25, 0.97], 7.4, 0xf4f4f2);
  car(23288.5, 13175.5, u, 4300, 0xc9ced1);
  for (const [x, y] of [[23258, 13159], [23286, 13171], [23292.6, 13163]] as P[]) turn(x, y, [[g, 0.5], [g + 1, 0.5]], 0x2f5f9e);
}

export const migros: Resort = {
  name: "migros", zone: ZONES.migros,
  edges: [
    // white walls round the hall's yard and along the lots
    { l: [[23247.6, 13169], [23250.8, 13152.6], [23262, 13154], [23266, 13157]], kind: "wall", h: 1.7, c: 0xeeebe3 },
    { l: [[23270, 13156.5], [23300, 13166], [23300.5, 13180], [23292, 13182.6]], kind: "wall", h: 1.5, c: 0xe3ded3 },
    { l: [[23355.6, 13136.4], [23351, 13148], [23350, 13152]], kind: "wall", h: 1.6, c: 0xeeebe3 },
    { l: [[23346, 13167], [23363, 13172.5]], kind: "wall", h: 1.8, c: 0xf0ede6 },
    { l: [[23334, 13191], [23357, 13198]], kind: "wall", h: 1.8, c: 0xf0ede6 },
    { l: [[23324.5, 13213], [23332, 13191]], kind: "fence", h: 1.9, c: 0x2f3a34 },
    // the dark fence of the lawn behind the hall, its white wall on the lane
    { l: [[23290, 13185.5], [23307, 13183.5], [23311.5, 13205]], kind: "fence", h: 2, c: 0x26332c },
    { l: [[23289, 13206], [23299, 13209], [23311.5, 13205]], kind: "wall", h: 1.6, c: 0xeeebe3 },
  ],
  tree: () => null,

  ground({ paint, way }) {
    // weeds and bare earth, then what is paved
    paint(ccw(ZONES.migros), C.GARDEN);
    paint(ccw([[23247, 13146], [23263, 13141], [23284, 13143], [23296, 13149.5], [23302.5, 13153], [23298, 13158], [23302, 13163.5], [23296, 13166], [23281, 13160], [23267, 13156], [23249, 13151]]), C.GROVE);
    paint(ccw([[23342, 13168], [23350, 13152], [23357, 13137], [23370, 13143], [23370, 13150], [23358, 13168]]), C.FIELD);
    paint(ccw([[23357, 13167], [23374, 13146], [23368, 13192], [23356, 13199], [23351, 13188], [23359, 13176]]), C.LOOSE);
    // the walk along Atatürk Caddesi, the car park's paving, its three beds of grass
    paint(ccw([[23240, 13160], [23262, 13140], [23300, 13108], [23309, 13111], [23283, 13140], [23260, 13148], [23247, 13168]]), C.PAVE);
    paint(ccw([[23262, 13141], [23300, 13108.5], [23340, 13118], [23358, 13131], [23355.6, 13136], [23303, 13114], [23285, 13137], [23283, 13142], [23270, 13144]]), C.KORDON);
    for (const p of [[[23255.5, 13133], [23262, 13135.5], [23268, 13128], [23277, 13122], [23275, 13118]], [[23276, 13117], [23281, 13119], [23295, 13107.5], [23291, 13106.5]], [[23240, 13157], [23252, 13143], [23256, 13148], [23245, 13161]]] as P[][]) paint(ccw(p), C.LAWN);
    // the walk along Adnan Menderes Caddesi
    paint(ccw([[23300, 13108], [23340, 13118], [23372, 13142], [23369, 13145], [23338, 13122], [23300, 13112]]), C.PAVERS);
    // round the hall: the lane west of it with its little red-paved court, the dark yard of the cabins
    paint(ccw([[23240, 13160], [23248, 13156], [23249, 13170], [23244, 13189], [23243, 13198], [23238, 13196]]), C.TARMAC);
    paint(ccw([[23239.5, 13174], [23248, 13171], [23246, 13186], [23238.5, 13187]]), C.LAWN);
    paint(ccw([[23240, 13179], [23245.5, 13177], [23245, 13182], [23240, 13184]]), C.ROSE);
    paint(ccw([[23248, 13153], [23266, 13157], [23300, 13166], [23300, 13180], [23290, 13182], [23250, 13171], [23247.5, 13168]]), C.TARMAC);
    // behind it: the paved passage, the lawn with its path, the grove of olives
    paint(ccw([[23285, 13185], [23293, 13184.5], [23297, 13206], [23286, 13203]]), C.PAVE);
    paint(ccw([[23292, 13186], [23307, 13184], [23311.5, 13204.5], [23297, 13208]]), C.PITCH);
    paint(ccw([[23307, 13183], [23330, 13190], [23324, 13215], [23312, 13213], [23312, 13204]]), C.SOIL);
    // bays marked before the west front
    for (let k = 0; k < 6; k++) way([[23290.6 + k * 2.1, 13124.6 - k * 2.6], [23294.8 + k * 2.1, 13128 - k * 2.6]], 0.2, C.LINE);
  },

  shapes(s) {
    const { heightAt, tree, palm, bush, hedge, rod, box, car } = s, g = heightAt(23300, 13130);
    market(s); block(s); hall(s); yard(s);
    flats(s, [[23338, 13168.8], [23360, 13175.5], [23357.5, 13183.8], [23335.5, 13177.1]], 5);
    flats(s, [[23339, 13200], [23351, 13204], [23346, 13220], [23334, 13216]], 5);
    // the white awning of ribbed sheet east of the flats, on posts
    s.canopy(ccw([[23363, 13170], [23370, 13167.5], [23372, 13183], [23366.5, 13185.5]]), 3, 0xe9e8e0);
    // what lies about on the bare plot: cars, pallets, heaps
    for (const [i, [x, y]] of ([[23369, 13174], [23368, 13190], [23362, 13193], [23359, 13187]] as P[]).entries()) car(x, y, i % 2 ? [0.9, -0.43] : [0.43, 0.9], 4320 + i);
    for (let k = 0; k < 14; k++) { const x = 23355 + ((k * 7.3) % 14), y = 13186 + ((k * 4.7) % 13); box(x, y, [Math.cos(k), Math.sin(k)], 1.4 + (k % 3) * 0.6, 0.9, g, g + 0.5 + (k % 4) * 0.25, plain([0x8d8f91, 0xb99a74, 0x5b6a84, 0xd9d5cb, 0x7a5a3c][k % 5])); }
    // palms before the Migros, casuarinas along Adnan Menderes Caddesi, pines and shrubs in the beds by the road
    for (const [i, q] of ([[23307, 13108], [23320.6, 13113.4], [23327.5, 13116.4], [23334, 13118.6], [23340.5, 13121.6], [23347.5, 13123.4]] as P[]).entries()) palm(q, 6.5 + (i % 3), 4400 + i);
    for (const [i, [x, y]] of ([[23333, 13116], [23340, 13119], [23346, 13122], [23352, 13125.5], [23358, 13129.5], [23364, 13134], [23369, 13139]] as P[]).entries()) tree([x, y], i % 2 ? 1.5 : 1.8, i % 3 === 1 ? "pine" : "cypress", 4420 + i, 9.5 + (i % 3));
    for (const [i, [x, y, r]] of ([[23246, 13151, 2.2], [23263, 13129, 2], [23267, 13127, 2.4], [23272, 13124, 1.8], [23356, 13122, 3], [23362, 13129, 2.6], [23367, 13146, 2.8], [23370, 13156, 2.4], [23364, 13161, 2], [23303, 13158, 2.2]] as [number, number, number][]).entries()) tree([x, y], r, i < 4 ? "pine" : "leaf", 4440 + i);
    for (const [i, [x, y, r]] of ([[23256, 13149, 1.1], [23273, 13149, 1.3], [23279, 13152, 0.9], [23285, 13148, 1.2], [23292, 13155, 1], [23294, 13160, 1.4], [23354, 13143, 1], [23360, 13155, 1.3], [23344, 13164, 1.1], [23367, 13165, 1], [23353, 13193, 1.2]] as [number, number, number][]).entries()) bush(x, y, r, 4460 + i);
    hedge([[23257.5, 13132.5], [23262.5, 13134], [23267, 13128.5]], 0.6, 0.8, 4480);
    // the olives behind the hall, along the lane
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = 23310 + j * 4.3 + (i % 2) * 1.6, y = 13187 + i * 4.6 + j; if (x < 23326 && y < 13212) tree([x, y], 1.9 + ((i + j) % 3) * 0.35, (i * 3 + j) % 4 === 0 ? "leaf" : "bush", 4500 + i * 4 + j, 3 + ((i + 2 * j) % 3) * 0.4); }
    // the dark spruces by the lane west of the hall and behind it
    for (const [i, [x, y]] of ([[23240, 13192], [23241, 13196], [23262, 13209], [23266, 13211], [23270, 13212]] as P[]).entries()) tree([x, y], 1.8, "cypress", 4540 + i, 8);
    // the red sign of the hotel down the street, on two legs in the verge
    for (const e of [0, 2.6]) rod([23247 + e * 0.6, 13147 - e * 0.8], g, [23247 + e * 0.6, 13147 - e * 0.8], g + 3.6, 0.1, 0x6f767c);
    s.board(23247.8, 13146, g + 2.6, "GUNES OTEL", 1, 0xffffff, 0xc23a34);
  },
};