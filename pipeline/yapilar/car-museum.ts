// Antalya Araba Müzesi in DokumaPark: two long former stores of the cotton mill under terracotta gable roofs, joined by a glazed link, white walls
// in dark steel frames with a wall painting, the museum's red shield; the paved yard to the north-west with a coach, cars and cabins, an old jeep by the
// southern front. Measured from the satellite picture of 2026 and photographs of the front.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import type { Ground, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

/** The western corner of the northern side, along the stores and across them (southwards). */
const W: P = [-3984.9, 1469.7], U: P = [0.898, 0.439], V: P = [0.439, -0.898];
const at = (u: number, t: number): P => [W[0] + U[0] * u + V[0] * t, W[1] + U[1] * u + V[1] * t];
const rect = (u0: number, u1: number, t0: number, t1: number) => ccw([at(u0, t0), at(u1, t0), at(u1, t1), at(u0, t1)]);
const WHITE = 0xece9e2, TILE = 0xb8705a, STEEL = 0x46566a;

export function museumGround(g: Ground) {
  // the yard behind, the narrow lane and its lawn before the front
  g.paint(ccw([[-3988, 1476], [-3963, 1509], [-3950, 1528], [-3913, 1528], [-3900, 1537], [-3877, 1538], [-3868, 1500], [-3879, 1519], [-3984, 1469]]), C.CONCRETE);
  g.paint(rect(-3, 119, 25.4, 33), C.PAVERS);
  g.paint(rect(66, 84, 25.6, 30), C.LAWN);
  g.paint(rect(4, 34, 25.6, 28.5), C.LAWN);
}

export function museum(s: Stage) {
  const z = s.heightAt(...at(60, 12)), { box, plain, prism, rod, turn, car, coach, bush } = s;
  for (const [u0, u1] of [[0, 53], [63, 117]]) {
    for (const [t0, t1, h0, h1, rc] of [[0, 12.7, 5.2, 8.5, TILE], [12.7, 25.4, 8.5, 5.2, TILE]] as const) {
      const k = (h1 - h0) / (t1 - t0);
      prism(rect(u0, u1, t0, t1), z - 1, z + Math.max(h0, h1), { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WHITE, rc, plane: [k * V[0], k * V[1], z + h0 - k * (t0 + W[0] * V[0] + W[1] * V[1])] });
    }
    rod(at(u0, 12.7), z + 8.6, at(u1, 12.7), z + 8.6, 0.22, 0xd39178);
    // the eaves and the verges of the gables
    rod(at(u0, 25.6), z + 5.2, at(u1, 25.6), z + 5.2, 0.2, 0x8c4f3f);
    for (const u of [u0, u1]) { rod(at(u, 0), z + 5.2, at(u, 12.7), z + 8.5, 0.18, 0xf7f4ec); rod(at(u, 12.7), z + 8.5, at(u, 25.4), z + 5.2, 0.18, 0xf7f4ec); }
  }
  // the southern front: tall windows between dark steel posts, the wall painting, the shield and the name
  for (const [u0, u1] of [[0, 53], [63, 117]]) for (let u = u0 + 3; u < u1 - 2; u += 5.6) {
    box(...at(u - 2.4, 25.5), U, 0.4, 0.24, z, z + 5, plain(STEEL, STEEL, { airy: true }));
    if (!(u0 === 63 && u < 85)) box(...at(u, 25.5), U, 3, 0.14, z + 1.3, z + 3.9, plain(0x2f4558, 0x2f4558, { airy: true, neon: (u * 3) % 4 < 1.5 ? 0xd9a35c : undefined }));
  }
  // the painting of a round pink old-timer on a blue ground, east of the glass link
  {
    box(...at(77, 25.55), U, 13, 0.12, z + 0.5, z + 4.9, plain(0x7ea6c6, 0x7ea6c6, { airy: true }));
    const art = ["....#########....", "..##++++#++++##..", ".##+++++#+++++##.", "#################", "#################", ".###############."];
    box(...at(77, 25.7), U, 12, 0.1, z + 0.9, z + 4.5, plain(0x7ea6c6, 0x7ea6c6, { airy: true, sign: { text: "", colours: [0xd9607a, 0xcfe2ec], cell: 0.66, rise: 0.56, left: 0.4, up: 0.3, art } }));
    for (const du of [-3.2, 3.2]) box(...at(77 + du, 25.85), U, 1.9, 0.1, z + 0.7, z + 1.8, plain(0x24262b, 0x24262b, { airy: true }));
  }
  // the entrance before the glass link: a flat grey canopy on square posts, the red and white shield on its edge
  prism(rect(50, 67, 23, 30), z + 4.1, z + 4.7, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xaeb4ba, rc: 0x8b939b, airy: true });
  for (const u of [51, 55.6, 60.4, 66]) box(...at(u, 29.4), U, 0.6, 0.6, z, z + 4.1, plain(0x7d858e));
  box(...at(58, 23.2), U, 9, 0.2, z, z + 3.4, plain(0x1f2b36, 0x1f2b36, { airy: true, neon: 0xd9a35c }));
  box(...at(58, 30.3), U, 4.4, 0.2, z + 3.6, z + 6.4, plain(0xc4362f, 0xc4362f, { airy: true }));
  box(...at(58, 30.5), U, 3.4, 0.16, z + 4, z + 5, plain(0xf7f4ec, 0xf7f4ec, { airy: true }));
  box(...at(58, 30.5), U, 2, 0.16, z + 5.4, z + 5.9, plain(0xf7f4ec, 0xf7f4ec, { airy: true }));
  s.board(...at(31, 30.5), z + 1.4, "ARABA MUZESI", 1, 0xf7f4ec, 0x2b3544, true);
  // the glass link: a dark frame, panes, a grid on its flat roof
  prism(rect(53, 63, 1.5, 23), z - 0.6, z + 5.4, { wall: Wall.GLASS, roof: Roof.FLAT, wc: 0x56666f, rc: 0x66757e });
  for (let u = 53.8; u < 63; u += 2.1) box(...at(u, 12.2), V, 21.5, 0.22, z + 6.2, z + 6.42, plain(0xc9d1d5, 0xd5dcdf));
  for (let t = 2.5; t < 23; t += 4) box(...at(58, t), U, 10, 0.22, z + 6.2, z + 6.44, plain(0xc9d1d5, 0xd5dcdf));
  // cabins against the back wall, the yard's vehicles
  for (const [u, t, l, w] of [[44, -3.6, 7, 4], [36, -2, 5, 2.8], [66, -2.4, 6.5, 3]] as const) box(...at(u, t), U, l, w, z, z + 2.8, plain(0xdcdcd6, 0xf1f0ea));
  coach(-3921, 1522.5, U, 11.5, 0xc8392f);
  coach(-3936, 1525, U, 8, 0xf4f1e8);
  for (const [i, [x, y]] of ([[-3962, 1498], [-3936, 1508], [-3932.5, 1510], [-3897, 1523], [-3894, 1524.5], [-3888, 1526.5], [-3883, 1528], [-3880, 1533], [-3906, 1530], [-3902, 1532]] as P[]).entries()) car(x, y, i === 0 ? U : V, 40 + i * 7);
  // the old green jeep on its stand before the front
  {
    const [x, y] = at(46, 31), green = plain(0x5f7a66, 0x6f8b76);
    box(x, y, U, 4, 1.8, z + 0.5, z + 1.3, green); box(x - U[0] * 0.5, y - U[1] * 0.5, U, 1.6, 1.8, z + 1.3, z + 2.4, plain(0x55705c, 0x5f7a66)); box(x + U[0] * 1.5, y + U[1] * 1.5, U, 1.2, 1.3, z + 1.3, z + 1.65, green);
    for (const e of [-1.4, 1.4]) for (const f of [-0.95, 0.95]) turn(x + U[0] * e + V[0] * f, y + U[1] * e + V[1] * f, [[z, 0.45], [z + 0.75, 0.45]], 0x23282e);
  }
  for (const u of [8, 14, 21, 68, 75, 101, 108]) bush(...at(u, 27.2), 1.1, 700 + u);
  for (const u of [2, 40, 84, 115]) s.lamp(at(u, 30), 3.8);
}
