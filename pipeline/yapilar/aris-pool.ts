// Aris Olimpik Yüzme Havuzu across the street from Butterfly World: the fifty-metre pool and a children's one on a tiled deck, shaded cabins and loungers
// down both long sides, a tower of water slides at the north-western end; south-east of it the white hall and the block with solar panels on its roof
// (Atabilge Doku), low white-roofed rooms along the back wall, a garden with brick paths and the concrete skate park beyond it. Plan from the satellite
// picture of 2026 and OpenStreetMap, the deck, slides and fence from visitors' photographs (2026).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { walk } from "../grid.ts";
import { type Resort, type Stage, rect } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

/** Down the length of the pool (south-eastwards) and across it to the north-east. */
const U: P = [0.839, -0.545], N: P = [0.545, 0.839];
const POOL: P[] = ccw([[-3815, 979.2], [-3774.1, 952.5], [-3761.2, 972.2], [-3802.1, 998.9]]);
const KIDS: P[] = ccw([[-3762.3, 976.2], [-3759.3, 974.3], [-3757.2, 977.5], [-3760.2, 979.4]]);
const HALL: P[] = ccw([[-3767.9, 950.1], [-3756.5, 941.1], [-3739, 967.6], [-3750.3, 976.5]]);
const SOLAR: P[] = ccw([[-3756.5, 941.1], [-3747.9, 935.5], [-3730.4, 962], [-3739, 967.6]]);
const BACK: P[][] = [ccw([[-3764, 987.5], [-3759, 995.8], [-3741.5, 984.3], [-3747, 976.5]]), ccw([[-3746.4, 976], [-3742.5, 981.5], [-3731, 974.3], [-3735.4, 968.3]])];
const SKATE: P[] = ccw([[-3711.1, 965.3], [-3728, 940.4], [-3703.3, 923.8], [-3686.4, 948.7]]);
const PLOT: P[] = ccw([[-3826, 981], [-3821, 1003], [-3801, 1024], [-3786, 1015], [-3719, 968], [-3711, 966.5], [-3685, 949], [-3703, 922], [-3728, 938], [-3744, 929], [-3757, 935]]);

function deck(s: Stage, z: number) {
  // the shaded cabins: a brown roof on white posts, white changing boxes under it
  for (const [at, l] of [[[-3794.5, 961.2], 44], [[-3782, 996.5], 26]] as [P, number][]) {
    const p = ccw(rect(at, U, l, 3.6));
    s.prism(p, z + 2.7, z + 2.95, s.plain(0x6e5a4a, 0x8a7058));
    for (let t = -l / 2 + 0.3; t <= l / 2; t += 4.3) {
      const x = at[0] + U[0] * t, y = at[1] + U[1] * t;
      for (const f of [-1.5, 1.5]) s.rod([x + N[0] * f, y + N[1] * f], z - 0.2, [x + N[0] * f, y + N[1] * f], z + 2.7, 0.12, 0xf4f4f0);
      s.box(x + U[0] * 1.6 + N[0] * (at[1] < 975 ? -0.8 : 0.8), y + U[1] * 1.6 + N[1] * (at[1] < 975 ? -0.8 : 0.8), U, 2, 1.4, z, z + 2.1, s.plain(0xf4f4f0, 0xd9dcdb));
    }
  }
  // lane ropes down the pool and the starting blocks
  for (let k = 1; k < 8; k++) {
    const f = (k / 8) * 23.4 - 11.7, a: P = [-3808.6 + N[0] * f, 989.1 + N[1] * f];
    for (let t = 0.6; t < 47.5; t += 1.6) s.box(a[0] + U[0] * t, a[1] + U[1] * t, U, 0.8, 0.14, z - 0.1, z + 0.05, s.plain(0xf4f4f0, k % 2 ? 0xd9453a : 0x2f6fae, { airy: true }));
    s.box(a[0] - U[0] * 0.8, a[1] - U[1] * 0.8, U, 0.8, 0.8, z, z + 0.55, s.plain(0xf4f4f0, 0x2f6fae));
  }
  // the slide tower at the north-western end: a teal coil and three lanes of red, yellow and blue into the water
  const t: P = [-3812, 999];
  s.tower(t, U, 3.6, 5.2, 0, 0xc3cacd);
  for (const [f, colour] of [[-1.3, 0xd9453a], [0, 0xf2c53d], [1.3, 0x2f7fc4]]) s.slide([[t[0] + N[0] * f + 1.5, t[1] + N[1] * f - 1, 5], [t[0] + U[0] * 5 + N[0] * f, t[1] + U[1] * 5 + N[1] * f, 2.2], [t[0] + U[0] * 9.5 + N[0] * f, t[1] + U[1] * 9.5 + N[1] * f, 0.3]], colour, 1.2);
  s.slide(s.coil([-3808, 1006], 3.2, 200, 1.4, 5.2, 0.8), 0x2a9a94, 1.4, true);
}

function halls(s: Stage, z: number) {
  s.prism(HALL, z - 1, z + 7.2, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xf1efe8, rc: 0xf4f3ee });
  windows(s, HALL, z, { sill: 1, h: 2.2, w: 2.4, step: 4.2 });
  windows(s, HALL, z, { sill: 4.4, h: 1.4, w: 2.4, step: 4.2 });
  s.prism(SOLAR, z - 1, z + 5.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xdfe0de, rc: 0xc9c6bd });
  windows(s, SOLAR, z, { sill: 1, h: 2, w: 2, step: 3.4 });
  windows(s, SOLAR, z, { sill: 3.6, h: 1.1, w: 2, step: 3.4 });
  s.solar(ccw([[-3753.6, 942], [-3747.5, 938], [-3736, 955.4], [-3742, 959.4]]), z + 5.4, [0.839, -0.545], 2.1);
  for (const p of BACK) { s.prism(p, z - 1, z + 3.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xeae7de, rc: 0xf1f0ea }); windows(s, p, z, { sill: 1, h: 1.4, w: 1.4, step: 3.2 }); }
  // the small sheds behind the slides
  for (const [x, y, l, w] of [[-3806, 1012, 7, 4], [-3798.5, 1018, 6, 4], [-3790.5, 1013, 5.6, 4]]) s.box(x, y, U, l, w, z - 0.4, z + 2.6, s.plain(0xe4e2da, 0xa9aeb0));
}

export const arisPool: Resort = {
  name: "Aris Olimpik Yüzme Havuzu",
  zone: PLOT,
  decks: [{ p: PLOT, out: 5 }],
  pools: [{ p: POOL, rim: 0.7 }, { p: KIDS, c: C.AZURE, rim: 0.4 }],
  rows: [{ l: [[-3816, 978], [-3776, 952]], side: -1, step: 3.4, kind: "bare" }, { l: [[-3801, 1001], [-3766, 978.5]], side: 1, step: 4, kind: "round", c: 0xf6efe0 }],
  edges: [{ l: [[-3826, 981], [-3757, 935]], kind: "wall", h: 1.8, c: 0xf1f1ec, cap: 0x3f7a4a }, { l: [[-3826, 981], [-3821, 1003], [-3801, 1024], [-3786, 1015], [-3719, 968]], kind: "wall", h: 1.8, c: 0xf1f1ec, cap: 0x3f7a4a }],
  ground(g) {
    g.paint(PLOT, C.PAVE);
    // the garden south-east of the halls: lawns between paths of red brick, the gravel play corner
    g.paint(ccw([[-3746, 934], [-3731, 938], [-3716, 961], [-3727, 968], [-3744, 944]]), C.LAWN);
    g.paint(SKATE, C.CONCRETE);
    g.ring(SKATE, 1, C.TERRACE);
    for (const l of [[[-3744, 933], [-3716, 960]], [[-3738, 936], [-3731, 947], [-3739, 952]], [[-3731, 947], [-3718, 955]], [[-3726, 955], [-3734, 964]]] as P[][]) g.way(l, 1.6, C.TERRACE);
  },
  shapes(s) {
    const z = s.heightAt(-3785, 975);
    deck(s, z);
    halls(s, z);
    for (const [i, q] of ([[-3726, 952], [-3733, 939], [-3721, 961], [-3736, 956], [-3729, 966]] as P[]).entries()) s.tree(q, 1.4 + (i % 2) * 0.5, "leaf", 6400 + i);
    s.playground([-3722, 954], 3, 6410);
    // the one ramp the satellite picture shows on the skate park
    for (let k = 0; k < 4; k++) s.box(-3704 + k * 0.45, 946.5 - k * 0.66, [0.83, 0.56], 4.5, 0.75, z - 0.4, z + 1.4 - k * 0.35, s.plain(0x9a9c9e, 0xb9bbb8));
    for (let i = 0; i < 5; i++) s.person(-3713 + i * 5, 935 + ((i * 7) % 11), 6430 + i);
    walk([[-3822, 985], [-3803, 1017]], 9, 3, (x, y) => s.lamp([x, y], 6));
    walk([[-3818.5, 976], [-3773, 946.5]], 11, 4, (x, y) => s.lamp([x, y], 4.5));
    walk([[-3798.5, 1003], [-3760, 978]], 11, 4, (x, y) => s.lamp([x, y], 4.5));
    walk([[-3780, 1006], [-3724, 968]], 16, 3, (x, y) => s.lamp([x, y], 6));
    s.crowd(ccw([[-3800, 955], [-3770, 938], [-3765, 946], [-3795, 965]]), 10, 6420);
  },
  tree: () => null,
};
