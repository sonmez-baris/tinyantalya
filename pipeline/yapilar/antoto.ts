// The motor yard south of the Skoda dealer: AntOto's showroom for Opel under a red-brown roof on Serik Caddesi, the pale sheet-roofed
// workshop behind it, a water depot with a broad white hipped roof and the halls round about, nearly every roof covered in solar
// panels; rows of cars on the forecourt. Plan off Google's satellite picture of 2026, fronts off Street View of March 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, offset } from "../grid.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const PALE = 0xd9d7d0, TAN = 0xd8ceb6, RED = 0x9a6252, GREY = 0x8e9296, WHITE = 0xecebe6, GLASS = 0x4a6674, YELLOW = 0xf2d21c;
const WORKSHOP = ccw([[3605, 5098], [3629.5, 5097.4], [3629.5, 5110.2], [3605, 5110.4]]);
const SHOWROOM = ccw([[3599, 5087], [3605, 5096.6], [3611, 5098], [3629.5, 5097.4], [3628, 5068], [3618, 5068], [3611, 5061], [3605.6, 5054], [3598, 5081]]);
const FRAMED = ccw([[3592, 5080.7], [3611, 5071.2], [3598, 5052.9], [3580.8, 5063.5]]);
/** The depot's white roof and the halls with panels about it: outline, height, and the direction its rows run. */
const HIPPED = ccw([[3561, 5025.5], [3595.5, 5004], [3608, 5022.8], [3573, 5042.2]]);
const HALLS: [P[], number, P][] = [
  [[[3573, 5042.2], [3608, 5022.8], [3618.6, 5037], [3586, 5056.4]], 7.6, [0.87, -0.49]],
  [[[3606, 5047], [3628, 5035], [3633, 5052], [3627, 5068], [3618, 5068]], 8.2, [0.87, -0.49]],
  [[[3606, 5021.4], [3613, 5008], [3628, 5031.4], [3622.4, 5035]], 6.2, [0.87, -0.49]],
  [[[3552.4, 5067], [3567, 5061], [3586.7, 5097.8], [3574, 5103.8]], 7, [0.48, 0.88]],
  [[[3543.5, 5051.6], [3559.5, 5040], [3567.8, 5054], [3552, 5064]], 6, [0.83, -0.55]],
];
/** Low sheds: outline, height, roof. */
const SHEDS: [P[], number, number][] = [
  [[[3554, 5096], [3560, 5089.6], [3571, 5101.4], [3565.4, 5105]], 4.6, 0xaeb2b4], [[[3553, 5084], [3556.5, 5079], [3563.6, 5089.5], [3560, 5091]], 3.6, WHITE],
  [[[3558, 5037], [3562, 5034], [3574, 5050], [3570, 5053]], 4, GREY], [[[3648.5, 5104.8], [3660.4, 5104.8], [3660.4, 5111.3], [3648.5, 5111.4]], 3.2, WHITE], [[[3579.3, 5111.6], [3584.8, 5111.6], [3584.8, 5115.8], [3579.3, 5115.8]], 3, PALE], [[[3585.7, 5111.4], [3595.4, 5111.4], [3595.4, 5117], [3585.7, 5117]], 3.2, PALE],
];
const zone = ccw([[3546, 5120.5], [3546, 5106], [3532, 5081], [3541.6, 5076], [3541.6, 5038], [3552, 5023], [3556, 5013], [3576, 4996], [3612, 4996], [3640, 5010], [3658, 5044], [3665, 5118.7]]);

export const antoto: Resort = {
  name: "AntOto Opel", zone,
  lots: [
    { l: [[3634.6, 5054], [3634.6, 5108]], full: 0.85 }, { l: [[3645, 5058], [3645, 5116]], full: 0.8 }, { l: [[3654.5, 5062], [3654.5, 5102]], full: 0.6 },
    { l: [[3548, 5117.4], [3590, 5115.6]], full: 0.95 }, { l: [[3582, 5072], [3596, 5096]], full: 0.6 }, { l: [[3620, 5014], [3634, 5036]], full: 0.6 },
  ],
  edges: [{ l: [[3541.6, 5040], [3541.6, 5075]], kind: "wall", h: 1.4, c: 0xb9b2a4 }],
  lamps: [[[3660, 5050], [3664, 5114]], [[3640, 5052], [3640, 5114]], [[3650, 5058], [3650, 5116]], [[3626, 5012], [3640, 5036]]],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.CONCRETE);
    paint(ccw([[3630, 5040], [3662, 5050], [3665, 5118], [3630, 5118]]), C.PAVERS);
    way([[3598, 5116], [3590, 5096], [3576, 5066], [3566, 5052]], 6, C.ASPHALT);
    for (const [a, b] of [[[3640.5, 5046], [3643, 5054]], [[3652, 5024], [3656, 5036]]] as [P, P][]) way([a, b], 4, C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, board, plant, palm, flags } = s, g = heightAt(3600, 5060);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const rim = (p: P[], z: number, c: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5, g + z, g + z + 0.6, plain(c)); });

    // ---- the workshop: pale sheet with seams across it
    prism(WORKSHOP, g - 1, g + 7, { wall: Wall.PLAIN, wc: PALE, rc: TAN, roof: Roof.METAL }); rim(WORKSHOP, 7, 0xe9e2cf);

    // ---- the showroom: glass under a grey band, the red-brown roof, panels on its eastern half, a sun screen on the west
    prism(SHOWROOM, g - 1, g + 6.6, { wall: Wall.GLASS, wc: GLASS, rc: RED, roof: Roof.FLAT }); prism(SHOWROOM, g + 6.6, g + 9, { wall: Wall.PLAIN, wc: 0x9a9da2, rc: RED, roof: Roof.FLAT, bright: true }); rim(SHOWROOM, 9, 0x6d4438);
    for (const x of [3612.4, 3620]) panels(s, ccw([[x, 5077], [x + 6.8, 5077], [x + 6.8, 5095], [x, 5095]]), g + 9, [1, 0]);
    for (let k = 0; k < 9; k++) box(3605, 5079.6 + k * 0.95, [0.9, -0.43], 14, 0.35, g + 9.6, g + 9.9, plain(0x8a6a58, 0x9a7a66, { airy: true }));
    board(3622, 5070, g + 9.6, "ANTOTO", 1, WHITE, 0x3a3e45); board(3624.5, 5096, g + 9.6, "OPEL", 2, 0x23282e, YELLOW);

    // ---- the hall in a white frame: fields of panels and a few lights
    prism(FRAMED, g - 1, g + 8, { wall: Wall.PLAIN, wc: PALE, rc: WHITE, roof: Roof.FLAT, bright: true }); rim(FRAMED, 8, 0xf4f3ee);
    { const [a, b] = [[3592, 5080.7], [3611, 5071.2]] as P[], u = unit(a, b), n: P = [u[1], -u[0]];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const at = (d: number, e: number): P => [a[0] + u[0] * d + n[0] * e, a[1] + u[1] * d + n[1] * e]; const p = ccw([at(1.4 + i * 10, 1.4 + j * 5.2), at(9.4 + i * 10, 1.4 + j * 5.2), at(9.4 + i * 10, 5.6 + j * 5.2), at(1.4 + i * 10, 5.6 + j * 5.2)]); panels(s, p, g + 8, u); } }

    // ---- the depot's white hipped roof, its yellow-grey walls; the halls about it with panels edge to edge
    prism(HIPPED, g - 1, g + 6.4, { wall: Wall.PLAIN, wc: 0xd8d4c8, rc: WHITE, roof: Roof.HIP, slope: 0.16 });
    for (const [p, h, u] of HALLS) { const q = ccw(p); prism(q, g - 1, g + h, { wall: Wall.PLAIN, wc: 0xd3d1ca, rc: 0xd6d5cf, roof: Roof.FLAT, bright: true }); rim(q, h, 0xe9e8e2); panels(s, offset(q, -1), g + h, u); }
    panels(s, ccw([[3556, 5022.4], [3593, 4999.4], [3596.4, 5004.4], [3559.4, 5027.4]]), g + 3.6, [0.85, -0.53]);
    for (const [p, h, rc] of SHEDS) prism(ccw(p), g - 1, g + h, { wall: Wall.PLAIN, wc: 0xc9c7c0, rc, roof: Roof.METAL });
    plant(WORKSHOP, g + 7, 3, 9320);

    // ---- the make's yellow mast and flags by the road, palms along the forecourt
    { const q: P = [3659.5, 5096]; rod(q, g, q, g + 5, 0.3, 0x8d979c); box(...q, [1, 0], 3.6, 0.7, g + 4.6, g + 12.6, plain(YELLOW, YELLOW, { bright: true, neon: 0xb89a10 })); for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832; box(q[0] + Math.cos(a) * 1.2, q[1] - 0.45, [1, 0], 0.4, 0.12, g + 9.6 + Math.sin(a) * 1.2, g + 10 + Math.sin(a) * 1.2, plain(0x23282e)); } board(q[0], q[1] - 0.5, g + 5.8, "OPEL", 1, 0x23282e, YELLOW); }
    flags([[3660, 5062], [3661.5, 5084]], 6, [0xf4f4f0, YELLOW, 0xf4f4f0]);
    for (const [x, y] of [[3642, 5050], [3657, 5040], [3661, 5112], [3650, 5030]]) palm([x, y], 9, x + y, 2.6);
    for (const [x, y] of [[3597, 5049], [3601, 5044]]) turn(x, y, [[g, 0.5], [g + 2, 0.5]], 0xb9bec1);
    s.tree([3598, 5117], 4.2, "leaf", 9330);
  },
};

/** Rows of solar panels filling an outline on a roof at height z, the rows along u. */
function panels({ box, prism, solar }: Stage, p: P[], z: number, u: P) {
  prism(p, z, z + 0.12, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x3c434e, rc: 0x3c434e });
  solar(p, z, u, 1.8);
  // a pale seam between the two halves of the field
  const q = p.reduce((m, a) => [m[0] + a[0] / p.length, m[1] + a[1] / p.length] as P, [0, 0] as P);
  if (inside(p, ...q)) box(...q, [-u[1], u[0]], 3, 0.35, z + 0.55, z + 0.6, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xb9c1c5, rc: 0xb9c1c5 });
}
