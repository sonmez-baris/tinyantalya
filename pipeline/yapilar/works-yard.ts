// The building site between the Deepo's service road and the car wash: bare reddish earth walled off from the park, a two-storey block
// under a grey flat roof with its end pieces, a lower one under a mauve roof with lean-tos, a white-roofed cabin, containers, a digger,
// a trench along the east and heaps of spoil. Drawn from Google's satellite picture of 2026; no street passes near enough to show walls.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const WALL = 0xd9d5ca, GREY = 0x9fa09c, MAUVE = 0xa89397, PALE = 0xcfd0cc, DARK = 0x55585c, YELLOW = 0xe0a62c;
// shares its western edge with the car wash and its northern one with the Mall's ground, point for point
const zone = ccw([[4014.6, 7115.6], [4015.6, 7132.4], [4009.26, 7134.7], [4021.3, 7159.2], [4085, 7129.8], [4080, 7092], [4064, 7083.6]]);

export const worksYard: Resort = {
  name: "Deepo yani santiye", zone,
  edges: [{ l: [[4027.6, 7157.8], [4015.8, 7134], [4008, 7118], [4064, 7083.8]], kind: "wall", h: 1.8, c: 0x9a8f7c }, { l: [[4030, 7156.4], [4082, 7132.4]], kind: "fence", h: 1.8 }],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.EARTH);
    paint(ccw([[4024, 7156], [4036, 7153], [4056, 7141], [4060, 7131], [4042, 7132], [4030, 7146]]), C.SOIL);
    paint(ccw([[4030, 7104], [4052, 7092], [4060, 7096], [4040, 7110]]), C.SOIL);
    way([[4068.6, 7134], [4073.4, 7119], [4070, 7108], [4065.7, 7095.7]], 2.2, C.RUBBLE);
  },

  shapes(s) {
    const { box, prism, rod, turn, heightAt } = s, g = heightAt(4040, 7122);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** Windows in a row along a wall from a to b, standing just proud of it. */
    const row = (a: P, b: P, z: number) => { const e = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 1.4; d < l - 1.4; d += 3.4) box(a[0] + e[0] * (d + 0.6), a[1] + e[1] * (d + 0.6), e, 1.6, 0.3, g + z, g + z + 1.4, plain(0x4f5d66, 0x4f5d66, { bright: true })); };
    // ---- the grey block: the flat roof between its parapets, a lower piece at either end
    const e: P = [-0.41, -0.91];
    { const a: P = [4027, 7140.6], b: P = [4032.6, 7136], c: P = [4026.4, 7123.4], d: P = [4019.4, 7125.6];
      prism(ccw([a, b, c, d]), g - 0.5, g + 6.4, plain(WALL, GREY));
      for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) rod(p, g + 6.65, q, g + 6.65, 0.26, 0xd5d2c8);
      for (const z of [1, 4]) { row(c, d, z); row(d, a, z); } }
    box(4030.4, 7141.6, e, 3.6, 6, g - 0.5, g + 5.4, plain(WALL, 0xb4b4ae));
    box(4020.8, 7123.6, e, 3.6, 6, g - 0.5, g + 5.4, plain(WALL, 0xb4b4ae));
    for (const [x, y] of [[4026.4, 7136], [4022.6, 7127.6]]) box(x, y, e, 1.4, 1.4, g + 6.4, g + 7.3, plain(DARK, 0x74767a));
    // ---- the block under the mauve roof with its dots of fixings, pale lean-tos on three sides
    { const a: P = [4047.5, 7126.4], u = unit(a, [4068.6, 7115.4]);
      prism(ccw([a, [4068.6, 7115.4], [4063.6, 7105.4], [4042.5, 7115.7]]), g - 0.5, g + 4.2, plain(WALL, MAUVE));
      for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) box(a[0] + u[0] * (2 + i * 2.7) - 0.45 * (1.5 + k * 2.6), a[1] + u[1] * (2 + i * 2.7) - 0.89 * (1.5 + k * 2.6), u, 0.4, 0.4, g + 4.2, g + 4.45, plain(0xd8cdd0));
      row([4042.5, 7115.7], [4063.6, 7105.4], 1); }
    prism(ccw([[4044.4, 7128.6], [4047.6, 7126.8], [4043, 7115.4], [4040.2, 7116.8]]), g - 0.5, g + 3.3, plain(WALL, PALE, { roof: Roof.METAL }));
    prism(ccw([[4046.4, 7113.6], [4056.4, 7108.8], [4054.8, 7105.6], [4044.8, 7110.4]]), g - 0.5, g + 3, plain(WALL, PALE, { roof: Roof.METAL }));
    prism(ccw([[4055, 7126], [4064.6, 7121], [4063.2, 7118.2], [4053.6, 7123.2]]), g - 0.5, g + 3, plain(WALL, GREY, { roof: Roof.METAL }));
    // ---- the white-roofed cabin by the car park's fence, pipes stacked behind it
    prism(ccw([[4013.1, 7137.3], [4017.2, 7135.5], [4020.4, 7142.5], [4016.3, 7144.3]]), g - 0.5, g + 3.1, plain(WALL, 0xe6e6e1, { roof: Roof.METAL }));
    for (let k = 0; k < 5; k++) rod([4021.6 + k * 0.8, 7146 - k * 0.35], g + 0.3, [4025 + k * 0.8, 7153.4 - k * 0.35], g + 0.3, 0.22, 0xb9bec1);
    // ---- the digger, two skips, a container at the eastern end, spoil and rubble
    box(4040.4, 7147, [0.35, -0.94], 4.6, 2.6, g + 0.4, g + 1.7, plain(YELLOW));
    box(4040.2, 7148, [0.35, -0.94], 1.8, 1.8, g + 1.7, g + 3.1, plain(0xf0f0ea, 0xf4f4f0));
    for (const d of [-1.2, 1.2]) box(4040.4 + d * 0.94, 7147 + d * 0.35, [0.35, -0.94], 5, 0.6, g, g + 0.6, plain(DARK));
    rod([4040.9, 7145.4], g + 2, [4042, 7141], g + 3.6, 0.25, YELLOW); rod([4042, 7141], g + 3.6, [4042.8, 7138.4], g + 0.3, 0.2, YELLOW);
    for (const [x, y] of [[4042.4, 7132], [4035.6, 7117.6]]) box(x, y, [0.42, 0.91], 5, 1.9, g, g + 1.3, plain(0x6b5a4a, 0x8a7560));
    box(4080.4, 7107, [0.82, -0.57], 6, 2.6, g, g + 2.6, plain(PALE, 0xdcdedb));
    for (const [x, y, r] of [[4080, 7099.5, 3], [4057, 7136, 2], [4067, 7099, 1.8]]) turn(x, y, [[g, r], [g + r * 0.35, r * 0.7], [g + r * 0.62, r * 0.15]], 0x8d6f52);
    for (let k = 0; k < 70; k++) { const onTrench = k < 45, x = onTrench ? 4066 + hash(k, 9700) * 8 : 4028 + hash(k, 9701) * 40, y = onTrench ? 7096 + hash(k, 9702) * 36 : 7092 + hash(k, 9703) * 14; box(x, y, [1, 0], 0.5 + hash(k, 9704), 0.4 + hash(k, 9705) * 0.6, g - 0.2, g + 0.2 + hash(k, 9706) * 0.4, plain([0xd2c8b4, 0xb9ad99, 0x9c8c74][k % 3])); }
  },
};
