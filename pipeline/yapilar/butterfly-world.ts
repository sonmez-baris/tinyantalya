// Butterfly World Antalya (opened 2026), the butterfly house north of Girne Koleji: a C of thirteen blue-steel roof sectors that run flat from a tall
// glass wall with white columns round the court and round down as a shell to the ground outside; narrow glazed slits between the sectors; the arms' ends framed
// in white; in the court rows of seats round a round pool with a glass dome; a grey forecourt with wavy white lines, round planters, tan benches and the tall
// white sign with butterflies by the corner of the two streets. Measured from the satellite picture of 2026 (centre, radii, the sectors' angles) and drone
// photographs of the finished house and of its steel (2025-2026).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { arc, curve, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const CX = -3831, CY = 896;
const at = (r: number, deg: number): P => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];
// each sector: from this angle to the next, its inner and outer radius, the height of its roof
const EDGES = [155, 178, 200, 222, 246, 274, 297, 325, 349, 369, 388, 408, 429, 447];
const RI = [19.5, 18, 16.5, 16, 16, 16, 16, 16.5, 17, 18, 20, 25, 28], RO = [44.5, 44.5, 44.5, 45, 45.5, 46, 46, 46, 45, 44.5, 44, 43.5, 44], HT = [10.6, 11, 11.5, 12, 12.4, 12.8, 13.2, 13.2, 12.8, 12.4, 11.8, 11.4, 11];
const WHITE = 0xf6f5f1, STEEL = 0x4f7aa6, ROOF = 0x6c8db2, DARK = 0x2c3d55;
/** The shell's section, from the outer foot inwards: how far inside the outer radius, and how high as a part of the sector's height. */
const SHELL: [number, number][] = [[0, 0.3], [0.5, 0.55], [1.6, 0.76], [3.4, 0.9], [6.5, 0.98], [9, 1]];

const POOL: P = [-3837.5, 912];
const SIGN: P = [-3848, 960];

/** A band of the shell between two angles: from radius r1 at height h1 to radius r2 at height h2; the angles may differ at the two radii. */
function band(s: Stage, a: [number, number], b: [number, number], r1: number, r2: number, h1: number, h2: number, z: number, wc: number, rc: number, wall: number) {
  const p = [at(r1, a[0]), at(r1, a[1]), at(r2, b[1]), at(r2, b[0])], m = ((a[0] + a[1] + b[0] + b[1]) / 4) * (Math.PI / 180), u: P = [Math.cos(m), Math.sin(m)];
  const d = (q: P) => (q[0] - CX) * u[0] + (q[1] - CY) * u[1], d1 = (d(p[0]) + d(p[1])) / 2, d2 = (d(p[2]) + d(p[3])) / 2, k = (h2 - h1) / (d2 - d1 || 1);
  s.prism(ccw(p), z - 1, z + Math.max(h1, h2), { wall, roof: Roof.SEAM, wc, rc, plane: [k * u[0], k * u[1], z + h1 - k * (d1 + u[0] * CX + u[1] * CY)] });
}

function ring(s: Stage) {
  const z = s.heightAt(CX, CY), { rod, box, plain } = s;
  for (let i = 0; i < 13; i++) {
    const [t0, t1] = [EDGES[i], EDGES[i + 1]], ri = RI[i], R = RO[i], H = HT[i], mid = (t0 + t1) / 2;
    /** The sector's angle from its own edge, leaving half the slit free. */
    const edge = (r: number, side: number) => (side < 0 ? t0 : t1) - side * (0.45 / r) * (180 / Math.PI);
    const sec = [...SHELL.map(([d, f]): [number, number] => [R - d, f * H]), [ri, H - 0.4] as [number, number]];
    for (let j = 0; j + 1 < sec.length; j++) {
      const [r1, h1] = sec[j], [r2, h2] = sec[j + 1], inner = j + 2 === sec.length;
      for (const half of [0, 1]) {
        const ends = (r: number): [number, number] => (half ? [mid, edge(r, 1)] : [edge(r, -1), mid]);
        band(s, ends(r1), ends(r2), r1, r2, h1, h2, z, inner ? 0x3d5a78 : STEEL, j >= 3 ? (i % 2 ? ROOF : 0x6588ae) : STEEL, inner ? Wall.GLASS : Wall.PLAIN);
      }
    }
    // the white edge of the roof round the court, and the white columns before the glass
    for (const [a, b] of [[edge(ri, -1), mid], [mid, edge(ri, 1)]]) {
      const p = at(ri, a), q = at(ri, b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, u, l + 0.2, 0.7, z + H - 0.7, z + H - 0.1, plain(WHITE));
    }
    for (let a = t0 + 1.5; a < t1 - 1; a += (1.75 / ri) * (180 / Math.PI)) {
      if (Math.sin((a * Math.PI) / 180) < -0.15) continue;
      const q = at(ri - 0.35, a);
      box(q[0], q[1], [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 0.34, 0.4, z, z + H - 0.6, plain(WHITE, WHITE, { neon: 0x8d7c5a }));
    }
    // the slit between this sector and the next: glass, a little lower than the roof
    if (i < 12) for (let j = 0; j + 1 < sec.length; j++) {
      const [r1, h1] = sec[j], [r2, h2] = sec[j + 1], w = (r: number): [number, number] => [t1 - (0.55 / r) * (180 / Math.PI), t1 + (0.55 / r) * (180 / Math.PI)], low = Math.min(H, HT[i + 1]) / H;
      band(s, w(r1), w(r2), r1, r2, h1 * low - 0.55, h2 * low - 0.55, z, DARK, DARK, Wall.PLAIN);
    }
    // the dark glazed foot under the shell, white posts in it
    for (let a = t0 + 1; a < t1; a += (2.6 / R) * (180 / Math.PI)) {
      if (Math.sin((a * Math.PI) / 180) > 0.25) continue;
      const q = at(R + 0.06, a), u: P = [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
      box(q[0], q[1], u, 2.3, 0.2, z, z + 2.3, plain(0x2f4256, 0x2f4256, { airy: true, neon: a % 3 < 1 ? 0xd9a860 : undefined }));
      box(q[0] + u[0] * 1.3, q[1] + u[1] * 1.3, u, 0.3, 0.34, z, z + 2.6, plain(WHITE));
    }
    box(...at(R + 0.1, mid), [-Math.sin((mid * Math.PI) / 180), Math.cos((mid * Math.PI) / 180)], 2 * R * Math.sin(((t1 - t0) * Math.PI) / 360) - 1, 0.25, z + 2.4, z + 2.8, plain(WHITE, WHITE, { airy: true }));
  }
  // the ends of the arms: white frames that follow the shell, columns and glass under them
  for (const [t, i, side] of [[155, 0, -1], [447, 12, 1]] as const) {
    const ri = RI[i], R = RO[i], H = HT[i], sec = [[R, 0], ...SHELL.map(([d, f]) => [R - d, f * H]), [ri, H - 0.3]];
    const o = (r: number): P => at(r, t + side * (0.15 / r) * (180 / Math.PI));
    for (let j = 0; j + 1 < sec.length; j++) rod(o(sec[j][0]), z + sec[j][1], o(sec[j + 1][0]), z + sec[j + 1][1], 0.45, WHITE);
    rod(o(ri), z, o(ri), z + H, 0.45, WHITE);
    for (let r = ri + 2.2; r < R - 1; r += 2.2) rod(o(r), z, o(r), z + (R - r > 9 ? H - 0.3 : H * (R - r < 3.4 ? 0.72 : 0.93)), 0.2, WHITE);
  }
}

function court(s: Stage) {
  const z = s.heightAt(...POOL), { box, plain, turn, rod } = s;
  // the seats of the sunken court rise from the pool to the foot of the house
  s.seats(POOL, 9.4, 17.6, 196, 352, 7, 0xd9d8d4, 0.34);
  for (let k = 0; k < 7; k++) { const r = 9.4 + (17.6 - 9.4) / 7 * (k + 0.55); for (const [from, to] of [[212, 258], [284, 336]]) { const l = arc(POOL, r, from, to, 8); for (let i = 0; i < 8; i++) { const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); box((l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2, [(l[i + 1][0] - l[i][0]) / d, (l[i + 1][1] - l[i][1]) / d], d + 0.1, 0.55, z + 0.34 * (k + 1), z + 0.34 * (k + 1) + 0.16, plain(0x3b4658, 0x46536a)); } } }
  turn(...POOL, [[z - 0.3, 9.2], [z + 0.7, 9.2], [z + 0.72, 8.6]], 0xf1efe9);
  s.add({ k: "lathe", x: POOL[0], y: POOL[1], prof: [[z + 0.75, 8.2], [z + 0.77, 7.9]], tex: 0, c: 0x54c4d2, seed: 1, neon: 0x1f7f96 });
  turn(...POOL, [[z, 4.9], [z + 1.1, 4.9]], 0xf1efe9);
  // the glass dome in the middle of the water: facets and white ribs
  const ball: P[] = [[z + 1.1, 4.4], [z + 2.2, 4.1], [z + 3.2, 3.3], [z + 3.9, 2.1], [z + 4.3, 0.9], [z + 4.45, 0.15]];
  s.add({ k: "lathe", x: POOL[0], y: POOL[1], prof: ball, tex: 0, c: 0x8fc6dc, seed: 3, gores: [0x8fc6dc, 0x6aa9cc, 0xb4dcea, 0x79b4d0], neon: 0x4f9fbc });
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832; for (let j = 0; j + 1 < ball.length; j++) { const [h0, r0] = ball[j], [h1, r1] = ball[j + 1]; rod([POOL[0] + Math.cos(a) * (r0 + 0.06), POOL[1] + Math.sin(a) * (r0 + 0.06)], h0, [POOL[0] + Math.cos(a) * (r1 + 0.06), POOL[1] + Math.sin(a) * (r1 + 0.06)], h1, 0.08, WHITE); } }
  for (let k = 0; k < 14; k++) { const q = at(3 + (k % 5) * 2.2, 100 + k * 9); s.person(q[0], q[1] + 6, 800 + k); }
}

/** The café in the court under a row of salmon-pink pointed awnings along the foot of the north-eastern arm. */
function cafe(s: Stage) {
  const u: P = [0.82, -0.57];
  for (let i = 0; i < 6; i++) {
    const q: P = [-3833 + i * 2.75, 927.5 - i * 1.92], z = s.heightAt(...q);
    s.box(q[0], q[1], u, 3.2, 3.2, z + 2.7, z + 2.9, { roof: Roof.TENT, slope: 0.6, wc: 0xe9a096, rc: 0xf0aaa0 });
    s.table([q[0] - 1.2, q[1] - 1.6], 0xf2f0ea, i * 1.3, 0x4c5660);
    s.table([q[0] - 3, q[1] - 3], 0xf2f0ea, i * 0.7, 0x4c5660);
  }
}

/** The white sign by the street: three tall blades, butterflies on them, the name on a lattice and a great butterfly on top. */
function sign(s: Stage) {
  const [x, y] = SIGN, z = s.heightAt(x, y), { rod, box, plain, board, turn } = s;
  turn(x, y, [[z, 3.4], [z + 0.6, 3.4], [z + 0.65, 3]], 0xeceae4);
  for (const [dx, h, lean] of [[-1.8, 9, -0.7], [0, 17, 0], [1.9, 8, 0.8]] as const) { rod([x + dx, y], z, [x + dx + lean, y], z + h * 0.6, 0.45, WHITE); rod([x + dx + lean, y], z + h * 0.6, [x + dx + lean * 1.3, y], z + h, 0.22, WHITE); }
  const wings = (q: P, h: number, w: number, c: number, c2: number) => { for (const e of [-1, 1]) { box(q[0] + e * w * 0.55, q[1], [1, 0], w, 0.25, h, h + w * 0.85, plain(c, c, { airy: true })); box(q[0] + e * w * 0.42, q[1], [1, 0], w * 0.65, 0.25, h - w * 0.6, h, plain(c2, c2, { airy: true })); } rod(q, h - w * 0.6, q, h + w, 0.14, 0x33241c); };
  wings([x - 2.6, y - 0.5], z + 3, 1, 0xe8812c, 0x33261f);
  wings([x + 2.6, y - 0.5], z + 4.6, 1.1, 0x2f7fd0, 0x1f3050);
  wings([x - 1.4, y - 0.5], z + 7, 0.8, 0x3f9a62, 0x1d3b2c);
  wings([x + 0.9, y - 0.6], z + 1.6, 0.8, 0xf0c33c, 0x6b4a1c);
  board(x, y - 0.75, z + 13.4, "BUTTERFLY", 2, 0x22306e, 0xf4f4f1, true);
  board(x, y - 0.75, z + 9.4, "WORLD", 2, 0x22306e, 0xf4f4f1, true);
  // the sign's own butterfly on top: white wings edged in blue, red and yellow
  for (const e of [-1, 1]) {
    for (const [dx, w, lo, hi, c] of [[1.45, 2.7, 20.4, 23.2, e < 0 ? 0x3a63c4 : 0xe0603a], [1.05, 1.9, 18.2, 20.4, e < 0 ? 0xf0b93c : 0x3a63c4]] as const) {
      box(x + e * dx, y - 0.4, [1, 0], w, 0.3, z + lo, z + hi, plain(WHITE, WHITE, { airy: true }));
      box(x + e * dx, y - 0.65, [1, 0], w * 0.55, 0.2, z + lo + 0.5, z + hi - 0.6, plain(c, c, { airy: true }));
    }
  }
  rod([x, y - 0.6], z + 17.6, [x, y - 0.6], z + 23.4, 0.18, 0x33241c);
}

/** Round planters with palms and shrubs, and the tan benches shaped like a Y. */
function forecourt(s: Stage) {
  const { turn, box, plain } = s;
  for (const [i, q] of ([[-3853, 950], [-3859, 940], [-3847, 941], [-3866, 930], [-3854, 927], [-3871, 917], [-3861, 913]] as P[]).entries()) {
    const z = s.heightAt(...q);
    turn(...q, [[z, 1.9], [z + 0.55, 1.95], [z + 0.6, 1.6]], 0xdedbd3);
    s.bush(q[0] - 0.4, q[1], 1.1, 900 + i, z + 0.5);
    s.bush(q[0] + 0.7, q[1] - 0.3, 0.8, 930 + i, z + 0.5);
    if (i % 2 === 0) s.palm([q[0] + 0.2, q[1] + 0.3], 3.6, 940 + i, 1.4);
  }
  for (const [x, y, a] of [[-3848, 932, 0.4], [-3861, 934, 2], [-3863, 922, 4], [-3851, 952, 1]]) for (let k = 0; k < 3; k++) { const t = a + k * 2.094, u: P = [Math.cos(t), Math.sin(t)], z = s.heightAt(x, y); box(x + u[0] * 1.1, y + u[1] * 1.1, u, 2.2, 0.8, z, z + 0.5, plain(0xc69a5c, 0xddb576)); }
  s.flags([[-3882, 921], [-3880, 924]], 1);
  s.crowd([[-3868, 915], [-3850, 915], [-3842, 950], [-3855, 955]], 26, 71);
  // a long stair with white rails up from the street by the western arm
  for (let k = 0; k < 5; k++) { const d = k * 0.9, z = s.heightAt(-3874, 912); box(-3884 + d * 0.82, 910 - d * 0.57, [0.57, 0.82], 14, 0.9, z - 0.4, z + 0.18 * (k + 1), plain(0xd8d5cd, 0xe4e1d9)); }
  for (const o of [0, 4.4]) s.rail([[-3888 + o * 0.82, 906 - o * 0.57], [-3880 + o * 0.82, 917.5 - o * 0.57]], WHITE, 0.07);
}

export const butterflyWorld: Resort = {
  name: "Butterfly World Antalya",
  // the plot: the two streets to the north-west and north-east, Fikri Erten Caddesi to the east, Girne Koleji and its pitches to the south
  zone: ccw([[-3899, 894], [-3868, 877], [-3866, 866], [-3852, 852], [-3838, 847], [-3826, 846], [-3771, 808], [-3713, 876], [-3850, 973]]),
  decks: [{ p: ccw(arc([CX, CY], 49, 0, 342, 19)), out: 5 }],
  ground(g) {
    g.paint(this.zone, C.PAVERS);
    // bare ground still unbuilt to the east
    g.paint(ccw([[-3781, 884], [-3765, 896], [-3728, 881], [-3770, 822], [-3796, 840], [-3787, 862]]), C.LOOSE);
    g.paint(ccw([[-3790, 836], [-3774, 822], [-3760, 838], [-3774, 848]]), C.RUBBLE);
    // parking by the eastern wall
    g.paint(ccw([[-3790, 938], [-3776, 929], [-3760, 901], [-3772, 894], [-3784, 912]]), C.PARKING);
    // the wavy white lines of the forecourt
    for (let k = 0; k < 6; k++) { const l: P[] = Array.from({ length: 24 }, (_, i): P => { const t = i / 23, x = -3884 + k * 6.6 + t * 30 + Math.sin(t * 9 + k * 1.3) * 1.8, y = 905 + k * 1.2 + t * 50 - k * 2; return [x, y]; }); g.way(l, 0.4, C.LINE); }
    g.paint(ccw(arc(POOL, 17.8, 150, 390, 30)), C.PLAZA);
  },
  lots: [{ l: [[-3786.5, 933], [-3766, 899]], full: 0.55 }, { l: [[-3778, 928], [-3773, 920]], full: 0.6 }],
  shapes(s) {
    ring(s);
    court(s);
    cafe(s);
    sign(s);
    forecourt(s);
    // the machines and cabins behind the house
    for (const [x, y, w] of [[-3826, 846.5, 7], [-3815.5, 846, 5.5], [-3807, 842, 4]] as const) { const z = s.heightAt(x, y); s.box(x, y, [0.82, -0.57], w, 3.4, z, z + 2.2, s.plain(0xc4c9cb, 0xd9dcdb)); for (let i = -1; i <= 1; i++) s.turn(x + i * w * 0.28, y - i * w * 0.19, [[z + 2.2, 0.8], [z + 2.7, 0.8]], 0x8d979c); }
    const z = s.heightAt(-3857, 851); s.box(-3857, 851, [0.7, -0.71], 11, 6, z, z + 3, s.plain(0xe4e1da, 0x9aa0a4));
    s.box(-3771.5, 893, [0.57, 0.82], 8, 3, s.heightAt(-3771.5, 893), s.heightAt(-3771.5, 893) + 2.6, s.plain(0xf1f0ea, 0xd9dcdb));
    // cars left along the kerb of 3018. Sokak, and a low rail between them and the forecourt
    for (let k = 0; k < 18; k++) { const x = -3822 + k * 6.1, y = 978.4 - (x + 3847.5) * 0.7143 - 8.6; if (k % 7 !== 3) s.car(x, y, [0.814, -0.581], 500 + k); }
    s.rail([[-3846, 965], [-3818, 945]], 0x9aa0a4, 0.06);
    for (const [x, y] of [[-3839, 966], [-3818, 950], [-3796, 934.5], [-3774, 919], [-3752, 903], [-3887, 910], [-3873, 931], [-3857, 953], [-3857, 920], [-3846, 938], [-3866, 942], [-3822, 902], [-3840, 896]]) s.lamp([x, y], 5, x > -3870);
  },
  tree: (x, y) => (Math.hypot(x - CX, y - CY) < 52 || y > 900 ? null : "leaf"),
  pools: [{ p: curve([[-3859, 962], [-3855, 965], [-3852, 962], [-3855, 959]]), c: C.WATER, rim: 0.6, bathers: false }],
};
