// Girne Koleji's Antalya campus (opened 2025), south of Butterfly World: the five-storey bar of dark red brick under rows of solar panels with the name in
// white on a navy board on its roof, before it the round dark-grey house with a roof garden, the courtyard of pale squares in a red grid, the tan-vaulted
// swimming hall, the white vaulted tent over one pitch, the open and netted pitches by 3021. Sokak, gardens, playground and the white gate on Fikri Erten
// Caddesi. Measured from the satellite picture of 2026, OpenStreetMap's outlines and photographs of the campus (2025-2026); Street View there is older.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

/** The south-western corner of the long building, along it (south-east) and across it (north-east). */
const A: P = [-3899.6, 779.5], U: P = [0.833, -0.553], N: P = [0.553, 0.833];
const at = (u: number, n: number): P => [A[0] + U[0] * u + N[0] * n, A[1] + U[1] * u + N[1] * n];
const rect = (u0: number, u1: number, n0: number, n1: number) => ccw([at(u0, n0), at(u1, n0), at(u1, n1), at(u0, n1)]);
const BRICK = 0x9c4b41, GREY = 0x55595f, TRIM = 0x3f444a, H = 18;
/** The round house's outline (OpenStreetMap). */
const DRUM: P[] = ccw([[-3863.2, 788.2], [-3858.8, 795.3], [-3855.9, 793.6], [-3852.9, 797.1], [-3849.6, 799], [-3845.2, 799.8], [-3841.2, 799.5], [-3838.4, 798.7], [-3835.9, 797.2], [-3833.9, 795.1], [-3832.4, 792.7], [-3831.4, 789.9], [-3831.1, 787.3], [-3831.2, 784.6], [-3831.7, 782], [-3832.5, 780.1], [-3833.5, 778.8], [-3830.5, 776.8], [-3836, 769.8], [-3847.4, 777.6], [-3852.4, 781.2]]);
const POOL_HALL: P[] = ccw([[-3880.2, 819], [-3863.4, 842.4], [-3846.6, 830], [-3863.2, 807]]);
const TENT: P[] = ccw([[-3899, 814.4], [-3882.9, 839.6], [-3918.2, 862], [-3934.3, 836.8]]);
const COURT: P[] = ccw([[-3862, 802.5], [-3846, 826], [-3806, 804], [-3798, 793], [-3812, 783.5], [-3829, 797], [-3842, 803], [-3853, 801]]);

function school(s: Stage) {
  const { box, plain, prism, solar, plant } = s, z = s.heightAt(...at(40, 9)), top = z + H;
  prism(rect(0, 83, 0, 18.5), z - 1.5, top, { wall: Wall.SCHOOL, roof: Roof.FLAT, wc: BRICK, rc: 0xd9d8d2, floor: 3.6 });
  // the dark eaves, the white walks on the roof between the panels
  for (const [u, n, l, w, along] of [[41.5, -0.15, 83.4, 0.4, U], [41.5, 18.65, 83.4, 0.4, U], [-0.15, 9.25, 19, 0.4, N], [83.15, 9.25, 19, 0.4, N]] as const) box(...at(u, n), along, l, w, top - 0.4, top + 0.95, plain(TRIM));
  for (const [u0, u1] of [[2, 26], [28.5, 53], [55.5, 81]]) solar(rect(u0, u1, 9.6, 17.4), top, U, 2.3);
  for (const [u0, u1] of [[2, 26], [58, 81]]) solar(rect(u0, u1, 1.2, 8.4), top, U, 2.3);
  for (const [u, l] of [[35, 7], [46, 9]] as const) box(...at(u, 4.6), U, l, 5.6, top, top + 1.8, plain(0xbfc2c3, 0xe4e3dd));
  plant(rect(29, 56, 1, 9), top, 6, 51);
  // the glazed stair column at the south-eastern end, a band of dark glass low on the south-western front
  box(...at(83.1, 14), N, 5, 0.3, z, top - 0.6, plain(0x34495a, 0x34495a, { airy: true, neon: 0xbfa070 }));
  for (let h = 1.6; h < H - 1; h += 1.8) box(...at(83.2, 14), N, 5.2, 0.3, z + h, z + h + 0.16, plain(0xaab3b8, 0xaab3b8, { airy: true }));
  box(...at(40, -0.12), U, 9, 0.24, z, z + 3.6, plain(0x34495a, 0x34495a, { airy: true, neon: 0xd9a860 }));
  // the name, high on the roof on two posts
  for (const u of [30, 56]) box(...at(u, 8.6), U, 0.4, 0.4, top, top + 2, plain(0x2b3038));
  const [x, y] = at(44, 8.6);
  s.board(x, y, top + 1.6, "GIRNE KOLEJI", 3, 0xf7f7f4, 0x14224a, true);
  // the eagle beside the name: white, wings spread, on a navy field
  const eagle = ["#.........#", "##..###..##", "###..#..###", ".####.####.", "..#######..", "....###....", "...#.#.#...", "....###....", ".....#....."];
  box(x - 14.6, y, [1, 0], 4.6, 0.4, top + 1.6, top + 6.6, plain(0x14224a, 0x14224a, { airy: true, bright: true, sign: { text: "", colours: [0xf7f7f4], cell: 1 / 3, rise: 0.5, left: 0.45, up: 0.25, art: eagle } }));
}

function drum(s: Stage) {
  const { box, plain, prism, turn, bush, rod } = s, z = s.heightAt(-3843, 788), top = z + 11.4;
  prism(DRUM, z - 1.2, top, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: GREY, rc: 0xcbb0a2 });
  // three storeys of wide windows in grey frames all round, a ledge to each
  for (let i = 0; i < DRUM.length; i++) {
    const a = DRUM[i], b = DRUM[(i + 1) % DRUM.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2 + u[1] * 0.08, (a[1] + b[1]) / 2 - u[0] * 0.08];
    if (u[0] <= 0.02) continue;
    for (let f = 0; f < 3; f++) {
      box(m[0], m[1], u, Math.max(0.9, l - 0.8), 0.1, z + 0.8 + f * 3.6, z + 3.2 + f * 3.6, plain(0x8fa7ba, 0x8fa7ba, { airy: true, neon: (i + f) % 3 === 0 ? 0xd9a860 : undefined }));
      box(m[0], m[1], u, l + 0.2, 0.5, z + 3.4 + f * 3.6, z + 3.65 + f * 3.6, plain(TRIM, TRIM, { airy: true }));
      for (let d = -l / 2 + 1.4; d < l / 2 - 0.8; d += 1.5) box(m[0] + u[0] * d + u[1] * 0.05, m[1] + u[1] * d - u[0] * 0.05, u, 0.18, 0.1, z + 0.8 + f * 3.6, z + 3.2 + f * 3.6, plain(GREY, GREY, { airy: true }));
    }
  }
  // the roof garden: red rafters round the edge, planting, two square skylights
  const inner = offset(DRUM, -1.3);
  for (const [i, q] of DRUM.entries()) { const w = inner[i % inner.length]; rod(q, top + 1.5, w, top + 1.5, 0.14, 0x9a3f36); rod(w, top, w, top + 1.5, 0.1, TRIM); }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832; bush(-3843 + Math.cos(a) * 9.4, 787.5 + Math.sin(a) * 9.4, 0.75, 610 + i, top); }
  for (const q of [[-3847.5, 789], [-3840, 785]] as P[]) box(...q, U, 2.8, 2.8, top, top + 0.9, plain(0xd9dcdb, 0x5f7688));
  for (let i = 0; i < 6; i++) turn(-3843 + Math.cos(i) * 6, 790 + Math.sin(i * 1.7) * 4, [[top, 0.9], [top + 0.5, 0.85]], 0x8a6a4a);
  // the great flags on its front
  for (const q of [[-3834.5, 776.7], [-3849.5, 778.8]] as P[]) { box(...q, U, 3.6, 0.14, z + 4, z + 9.4, plain(0xd21f2f, 0xd21f2f, { airy: true })); turn(q[0] - 0.35, q[1] - 0.3, [[z + 6.1, 0.3], [z + 7.3, 0.9], [z + 8.5, 0.3]], 0xf7f4ee); }
  s.flags([[-3830.5, 773.5], [-3827, 778]], 3, [0xf4f4f0, 0x14224a, 0x14224a]);
}

function sports(s: Stage) {
  const { box, plain, prism, rod, canopy } = s;
  // the swimming hall: a tan barrel roof with a dark strip along its crown
  {
    const z = s.heightAt(-3863, 824);
    prism(POOL_HALL, z - 1, z + 4.6, { wall: Wall.ARCHES, roof: Roof.VAULT, slope: 0.3, wc: 0xd8cdb8, rc: 0xbda98c });
    box(-3863.3, 824.6, [0.58, 0.815], 27.5, 3.2, z + 7.4, z + 7.75, plain(0x55565c, 0x5d5f66));
  }
  // the white tent over a pitch
  {
    const z = s.heightAt(-3908, 838);
    prism(TENT, z - 1, z + 4.2, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.3, wc: 0xe4e2dc, rc: 0xf0eee8 });
  }
  // the netted pitch: poles round it and wires over the top
  {
    const c: P = [-3926.3, 812.8], u: P = [0.54, 0.842], n: P = [-0.842, 0.54], z = s.heightAt(...c);
    const p = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b];
    for (let a = -15; a <= 15; a += 2.5) { if (a % 5 === 0) { rod(p(a, -20.5), z, p(a, -20.5), z + 6, 0.1, 0x5d666c); rod(p(a, 20.5), z, p(a, 20.5), z + 6, 0.1, 0x5d666c); } rod(p(a, -20.5), z + 6, p(a, 20.5), z + 6, 0.05, 0x39414a); }
    for (let b = -20.5; b <= 20.5; b += 2.56) rod(p(-15, b), z + 6, p(15, b), z + 6, 0.05, 0x39414a);
  }
  // the round training cage between the pitch and the school
  {
    const c: P = [-3893.5, 802], z = s.heightAt(...c);
    s.turn(...c, [[z, 7.6], [z + 0.25, 7.6]], 0x6f7378);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, q: P = [c[0] + Math.cos(a) * 7.6, c[1] + Math.sin(a) * 7.6], w: P = [c[0] + Math.cos(a + 0.524) * 7.6, c[1] + Math.sin(a + 0.524) * 7.6]; rod(q, z, q, z + 4, 0.1, 0x3a4248); rod(q, z + 4, w, z + 4, 0.06, 0x3a4248); rod(q, z + 4, c, z + 5, 0.04, 0x3a4248); }
  }
  // little pergolas along the courtyard's far side
  for (const [x, y] of [[-3838, 821], [-3828, 815], [-3818, 809]] as P[]) canopy([[x - 1.6, y - 1.4], [x + 1.6, y - 1.4], [x + 1.6, y + 1.4], [x - 1.6, y + 1.4]], 2.7, 0x7a5a40, { roof: Roof.HIP, slope: 0.4 }, 0x5a4636);
}

function gardens(s: Stage) {
  const { box, plain, tree, palm, playground, hedge, rod, board, person } = s;
  playground([-3814, 772], 5.5, 3);
  for (const [i, q] of ([[-3824, 781], [-3818, 790], [-3809, 790], [-3806, 798], [-3822, 764], [-3808, 772], [-3830, 764], [-3815, 797]] as P[]).entries()) tree(q, 1.3 + (i % 3) * 0.4, i % 3 === 0 ? "cypress" : "leaf", 8100 + i);
  for (const [i, q] of ([[-3828.5, 771], [-3826, 789], [-3856, 803], [-3811, 800]] as P[]).entries()) palm(q, 7, 4500 + i, 2);
  // the strip of garden to the north-east, by the neighbours' fence
  for (let i = 0; i < 11; i++) tree([-3836 + i * 5.6, 838.5 - i * 3.7], 1.7 + (i % 3) * 0.5, i % 4 === 3 ? "pine" : "leaf", 8200 + i);
  for (let i = 0; i < 3; i++) tree([-3793 + i * 4.5, 803 + (i % 2) * 5], 2.2, "leaf", 8250 + i);
  hedge([[-3887, 797], [-3866, 811], [-3848, 836]], 0.8, 1, 67);
  for (let i = 0; i < 14; i++) person(-3842 + i * 2.6 - (i % 3), 813 - i * 1.2 + (i % 5) * 2, 8300 + i);
  // the white gate on Fikri Erten Caddesi with the name over it
  {
    const u: P = [0.585, 0.811], c: P = [-3794, 783.5], z = s.heightAt(...c), p = (d: number): P => [c[0] + u[0] * d, c[1] + u[1] * d];
    for (const d of [-6, 6]) box(...p(d), u, 1.6, 1.6, z - 0.5, z + 5.6, plain(0xf1efe9, 0xdcd9d0));
    box(...p(0), u, 14.4, 1.2, z + 4.4, z + 5.8, plain(0xf1efe9, 0xdcd9d0, { airy: true }));
    for (let d = -5; d <= 5; d += 0.8) rod(p(d), z, p(d), z + 2.6, 0.07, 0x23282e);
    board(c[0] + 0.8, c[1] - 0.9, z + 5, "GIRNE KOLEJI", 1, 0x14224a, 0xf7f6f2, true);
    box(...p(0), u, 2.4, 0.2, z + 2.2, z + 4.3, plain(0xd21f2f, 0xd21f2f, { airy: true }));
  }
}

export const girne: Resort = {
  name: "Girne Koleji",
  zone: ccw([[-3830.2, 730.1], [-3785.5, 793.2], [-3771.5, 807.5], [-3826, 845.5], [-3838, 846.5], [-3852, 851.5], [-3866, 865.5], [-3868, 876.5], [-3898.8, 893.5], [-3956.2, 809.5]]),
  decks: [{ p: ccw([[-3906, 776], [-3822, 722], [-3784, 786], [-3870, 858]]), out: 5 }],
  courts: [
    { kind: "football", at: [-3888.9, 868.8], u: [-0.842, 0.54], l: 46, w: 36, fence: 4 },
    { kind: "football", at: [-3926.3, 812.8], u: [0.54, 0.842], l: 29, w: 40, round: C.HARD, fence: 0 },
  ],
  edges: [
    { l: [[-3830.2, 730.3], [-3792, 776]], kind: "fence", h: 2.2 }, { l: [[-3787.5, 790], [-3772, 807]], kind: "fence", h: 2.2 },
    { l: [[-3834, 731.5], [-3953, 809.5]], kind: "wall", h: 2, c: 0xd9d4c8 },
  ],
  ground(g) {
    g.paint(this.zone, C.PAVE);
    // the gardens
    g.paint(ccw([[-3829, 766], [-3806, 752], [-3788, 788], [-3798, 793], [-3812, 783.5], [-3829, 797]]), C.LAWN);
    g.paint(ccw([[-3846, 828], [-3838, 845], [-3826, 844], [-3774, 809], [-3790, 792], [-3806, 804]]), C.LAWN);
    g.paint(rect(-2, 34, 19.5, 30), C.LAWN);
    g.paint(rect(4, 30, -16, -1), C.LAWN);
    // the red path behind the school
    g.paint(rect(32, 84, -9, -1), C.TERRACE);
    for (const l of [[[-3790.5, 782.5], [-3804, 791], [-3818, 783], [-3825, 771]], [[-3798, 793], [-3806, 781], [-3803, 768]]] as P[][]) g.way(l, 2.4, C.PLAZA);
    // the courtyard: pale squares in a grid of red brick
    g.paint(COURT, C.PLAZA);
    const inCourt = (o: number) => o === C.PLAZA || o === C.PAVE;
    for (let k = -2; k < 16; k++) g.paint(ccw([[-3862 + k * 4.6, 802.5 - k * 3.05], [-3861 + k * 4.6, 801.8 - k * 3.05], [-3839 + k * 4.6, 835 - k * 3.05], [-3840 + k * 4.6, 835.7 - k * 3.05]]), C.TERRACE, inCourt);
    for (let k = 0; k < 8; k++) g.paint(ccw([[-3866 + k * 2.9, 800 + k * 4.4], [-3865.2 + k * 2.9, 801.2 + k * 4.4], [-3790 + k * 2.9, 751 + k * 4.4], [-3790.8 + k * 2.9, 749.8 + k * 4.4]]), C.TERRACE, inCourt);
    g.paint(TENT, C.PITCH);
    g.paint(POOL_HALL, C.PAVE);
  },
  shapes(s) {
    school(s);
    drum(s);
    sports(s);
    gardens(s);
  },
  tree: () => null,
};
