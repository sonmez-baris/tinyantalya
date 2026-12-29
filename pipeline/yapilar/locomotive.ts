// The corner of DokumaPark south-west of the mill hall: the old TCDD steam locomotive 57009 (Henschel, 1933) and a passenger car on their length of track,
// the children's library under its red roof, the paved square and the two white tensile awnings. Places from OpenStreetMap and the satellite picture of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

/** Along the track (east-north-east), from the middle of the locomotive. */
const M: P = [-3879.4, 1269.5], U: P = [0.907, 0.421], N: P = [-0.421, 0.907];
const at = (u: number, n = 0): P => [M[0] + U[0] * u + N[0] * n, M[1] + U[1] * u + N[1] * n];

function engine(s: Stage) {
  const { box, plain, rod, turn, add } = s, z = s.heightAt(...M) + 0.25, black = plain(0x24262b, 0x34373d), red = plain(0xa8332c, 0xb8433a);
  // the track on sleepers
  for (const e of [-0.75, 0.75]) box(...at(-11, e), U, 44, 0.16, z - 0.2, z, plain(0x8d8478, 0xa9a196));
  for (let u = -33; u <= 11; u += 1.1) box(...at(u), N, 2.6, 0.45, z - 0.35, z - 0.18, plain(0x6a5242));
  // wheels: big drivers in the middle, small ones in front, red spokes
  for (const [u, r] of [[-7.4, 0.5], [-5.9, 0.5], [-3.6, 0.5], [-1.8, 0.85], [0.3, 0.85], [2.4, 0.85], [4.5, 0.85], [7, 0.55]]) for (const e of [-0.95, 0.95]) {
    const q = at(u, e);
    add({ k: "limb", from: [q[0], q[1], z + r], to: [q[0] - N[0] * 0.22 * Math.sign(e), q[1] - N[1] * 0.22 * Math.sign(e), z + r], r0: r, r1: r, c: 0x1d1f23, airy: true, dark: true });
    add({ k: "limb", from: [q[0], q[1], z + r], to: [q[0] + N[0] * 0.04 * Math.sign(e), q[1] + N[1] * 0.04 * Math.sign(e), z + r], r0: r * 0.45, r1: r * 0.45, c: 0xb0382e, airy: true, dark: true });
  }
  // frame, boiler, smoke box, chimney and domes, the cab and the tender
  box(...at(1.2), U, 13.2, 2.3, z + 1.5, z + 1.8, red);
  add({ k: "limb", from: [...at(-0.8), z + 2.9], to: [...at(6.6), z + 2.9], r0: 1.15, r1: 1.15, c: 0x2d3036, dark: true });
  add({ k: "limb", from: [...at(6.6), z + 2.9], to: [...at(7.5), z + 2.9], r0: 1.2, r1: 1.2, c: 0x17181b, dark: true });
  for (const u of [0.6, 3, 5.4]) add({ k: "limb", from: [...at(u), z + 2.9], to: [...at(u + 0.05), z + 2.9], r0: 1.18, r1: 1.18, c: 0x8d7a48, airy: true, dark: true });
  turn(...at(6.6), [[z + 3.9, 0.34], [z + 4.8, 0.3], [z + 4.85, 0.48], [z + 5.05, 0.44]], 0x17181b);
  turn(...at(3.8), [[z + 3.9, 0.55], [z + 4.4, 0.5], [z + 4.65, 0.15]], 0x2d3036);
  turn(...at(1.4), [[z + 3.9, 0.45], [z + 4.25, 0.4], [z + 4.45, 0.1]], 0xc9a44a);
  box(...at(-2.6), U, 3.2, 2.7, z + 1.8, z + 4.2, black);
  box(...at(-2.6), U, 3.6, 2.9, z + 4.2, z + 4.45, black);
  for (const e of [-1.37, 1.37]) box(...at(-2.6, e), U, 2, 0.06, z + 2.9, z + 3.8, plain(0x8fa4b0, 0x8fa4b0, { airy: true }));
  box(...at(-6.6), U, 4.4, 2.7, z + 1.1, z + 3.1, black);
  box(...at(-6.6), U, 3.8, 2.2, z + 3.1, z + 3.35, plain(0x1b1c1f, 0x17181b));
  for (const e of [-0.9, 0.9]) rod(at(7.9, e), z + 1.5, at(8.5, e), z + 1.5, 0.22, 0xb0382e);
  box(...at(8.1), N, 2.4, 0.3, z + 0.5, z + 1.5, red);
  // the passenger car behind it
  box(...at(-20.6), U, 19.4, 2.8, z + 1, z + 3.6, { wall: Wall.PLAIN, wc: 0x7c2f2a, rc: 0x7c2f2a });
  for (let u = -29; u < -12; u += 1.7) for (const e of [-1.43, 1.43]) box(...at(u, e), U, 1, 0.06, z + 2.1, z + 3.1, plain(0xd9e2e6, 0xd9e2e6, { airy: true, neon: u % 3 < 1.5 ? 0xd9a860 : undefined }));
  box(...at(-20.6), U, 19.8, 3, z + 3.6, z + 3.95, plain(0x8d9096, 0x9ba0a6));
  for (const u of [-28, -25.6, -15.6, -13.2]) for (const e of [-0.95, 0.95]) { const q = at(u, e); add({ k: "limb", from: [q[0], q[1], z + 0.5], to: [q[0] - N[0] * 0.2 * Math.sign(e), q[1] - N[1] * 0.2 * Math.sign(e), z + 0.5], r0: 0.5, r1: 0.5, c: 0x1d1f23, airy: true, dark: true }); }
}

export const locomotive: Resort = {
  name: "Tarihi Lokomotif 57009",
  zone: ccw([[-3946, 1291], [-3930, 1323], [-3886, 1328], [-3873, 1303], [-3861, 1278], [-3863, 1267], [-3877, 1254], [-3897, 1245], [-3915, 1247], [-3936, 1256]]),
  decks: [{ p: ccw([[-3946, 1291], [-3886, 1328], [-3861, 1278], [-3897, 1245], [-3936, 1256]]), out: 4 }],
  ground(g) {
    g.paint(this.zone, C.PAVE);
    g.paint(ccw([[-3936, 1291], [-3897, 1311], [-3876, 1282], [-3918, 1262]]), C.TERRACE);
    g.way([at(-34), at(12)], 4.4, C.BALLAST);
    g.ring([[-3930, 1283], [-3906, 1297], [-3892, 1283], [-3916, 1270]], 1.2, C.LAWN);
  },
  shapes(s) {
    engine(s);
    const z = s.heightAt(-3888, 1255);
    s.prism(ccw([[-3900.1, 1254.1], [-3880.1, 1263.5], [-3876.8, 1256.6], [-3896.9, 1247.2]]), z - 1, z + 3.6, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.45, wc: 0xf1ead8, rc: 0xb4503a, floor: 3.6 });
    // the two awnings: white cloth drawn up to two peaks each
    for (const [x, y, u, l, w] of [[-3885, 1304, [0.42, -0.907], 34, 10], [-3916, 1309, [0.907, 0.421], 18, 14]] as [number, number, P, number, number][]) {
      const g = s.heightAt(x, y);
      for (const e of [-0.25, 0.25]) s.box(x + u[0] * l * e, y + u[1] * l * e, u, l / 2 - 0.2, w, g + 3.4, g + 3.6, { roof: Roof.TENT, slope: 0.45, wc: 0xf4f1e8, rc: 0xf8f5ee, airy: true });
      for (const e of [-0.48, 0, 0.48]) for (const f of [-0.46, 0.46]) s.rod([x + u[0] * l * e - u[1] * w * f, y + u[1] * l * e + u[0] * w * f], g, [x + u[0] * l * e - u[1] * w * f, y + u[1] * l * e + u[0] * w * f], g + 3.5, 0.12, 0xd9dcdb);
    }
    for (const [i, q] of ([[-3940, 1294], [-3934, 1310], [-3926, 1280], [-3900, 1320], [-3869, 1284], [-3866, 1272], [-3906, 1252], [-3872, 1294]] as P[]).entries()) s.tree(q, 2 + (i % 3) * 0.6, i % 3 ? "leaf" : "pine", 8400 + i);
    for (let i = 0; i < 6; i++) s.person(...at(-2 - i * 4.3, -3.5), 8500 + i);
  },
  tree: () => null,
};
