// Greenwood Suites Resort (until lately Sherwood Suites): seven tiled house blocks in two rows, the long block of four barrel roofs along the
// road, the snake-shaped pool between, and over the lane its own water park. Satellite of 2026, the hotel's photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f3ec, CREAM = 0xefe4d0, TAN = 0xb98a63, TILE = 0xc76a4a, MAROON = 0x8d5550;
/** The house blocks lie turned a little: `U` along their front, `V` towards their back. */
const U: P = [0.958, -0.286], V: P = [0.286, 0.958];
const HOUSES: P[] = [[15539.5, 6049.6], [15569.1, 6039.7], [15601.3, 6031.8], [15634.7, 6022.2], [15576.4, 6007.2], [15604.8, 5998.9], [15631.7, 5989.6]];
/** The long block: its middle line from the western end, the direction of it and the one across. */
const START: P = [15523.2, 5958.7], A: P = [0.922, -0.388], N: P = [0.388, 0.922];
const at = (t: number, d: number): P => [START[0] + A[0] * t + N[0] * d, START[1] + A[1] * t + N[1] * d];
const POOL: P[] = ccw([[15539, 5992.5], [15555.8, 5987], [15556.8, 5984.4], [15558.6, 5981.3], [15561.2, 5979.8], [15564, 5981], [15566.4, 5983.2], [15569.4, 5982.6], [15572.6, 5979.3], [15573.5, 5975.9], [15578.3, 5975], [15575.6, 5968.6], [15535.4, 5981.8]]);
const SPLASH: P[] = ccw([[15585.6, 6095.9], [15595.8, 6098.3], [15598, 6091.7], [15598, 6083.3], [15600.2, 6082.2], [15600.2, 6081], [15598, 6078.3], [15595.6, 6076], [15593.3, 6069.4], [15589.8, 6064.4], [15580.9, 6070.3], [15582.8, 6075], [15583.9, 6077.8], [15591.1, 6078.3], [15591.7, 6080], [15587.8, 6080.8], [15580, 6080.6], [15578.3, 6082.2], [15578.6, 6085.6], [15580.6, 6086.7], [15584.4, 6085], [15592.2, 6083.7], [15592.8, 6085.6], [15586.7, 6086.7], [15585.6, 6091.7]]);
const MIDDLE: P[] = ccw([[15605, 6087.8], [15618.3, 6083.9], [15611.7, 6058.9], [15598.3, 6062.8], [15601.2, 6078], [15600.2, 6081.2], [15603, 6082.4]]);
const WEDGE: P[] = ccw([[15625.6, 6082.2], [15641.7, 6078.3], [15644, 6075.5], [15641.8, 6071.6], [15632.3, 6067.8], [15622.2, 6056], [15618.4, 6057], [15619, 6060]]);
const KIDS = curve([[15640, 6061], [15650, 6066.5], [15657.5, 6065], [15658.5, 6052], [15653, 6048], [15642, 6048.5], [15638.5, 6054]], 4);
const RIM = offset(POOL, 1.6);

export const suites: Resort = {
  name: "Greenwood Suites", zone: ZONES.suites,
  decks: [{ p: ccw([[15528, 6056], [15540, 6114], [15662, 6108], [15662, 6046]]) }],
  pools: [
    { p: POOL, rim: 0.8 }, { p: arc([15584.5, 5973.6], 5.2, 0, 345, 20), c: C.AZURE, rim: 0.8 }, { p: arc([15596.6, 5970.3], 2.6, 0, 340, 14), c: C.AZURE, rim: 0.6 },
    { p: SPLASH, rim: 0 }, { p: MIDDLE, rim: 0 }, { p: WEDGE, rim: 0 }, { p: KIDS, c: C.AZURE, rim: 0 },
  ],
  courts: [{ kind: "tennis", at: [15623.5, 5951.3], u: [0.944, -0.329], l: 33, w: 17.5, round: C.CLAY, inner: C.PITCH }],
  lots: [{ l: [[15554, 6032.5], [15565, 6029]], full: 0.6 }, { l: [[15636, 6009], [15647, 6006]], full: 0.4 }],
  edges: [
    { l: [[15474.5, 5958], [15497, 5946], [15632, 5888.5], [15637, 5890], [15656.5, 6026], [15652, 6032.5], [15530, 6071.5], [15520.5, 6068.5], [15474.5, 5962]], kind: "wall", h: 1.5, c: 0xede9df },
    { l: [[15525, 6074], [15533, 6115], [15560, 6123], [15666, 6111], [15666.5, 6042], [15525, 6074]], kind: "fence", h: 2.2 }, { l: [[15529, 6076], [15536, 6112]], kind: "hedge", h: 1.8 },
  ],
  rows: [
    { l: [...RIM, RIM[0]], side: -1, step: 3.4, c: WHITE }, { l: [[15580, 5967], [15592, 5964.5], [15601, 5968]], side: -1, step: 3.2, c: WHITE },
  ],
  fields: [
    { p: ccw([[15593, 6103], [15622, 6099], [15623, 6108], [15594, 6112]]), u: [0.98, -0.2], dx: 3.2, dy: 3.6, c: WHITE, full: 0.85 },
    { p: ccw([[15600, 6089], [15624, 6084], [15626, 6097], [15601, 6101]]), u: [0.97, -0.24], dx: 3.2, dy: 3.8, c: WHITE }, { p: ccw([[15626, 6083], [15652, 6077], [15654, 6087], [15628, 6093]]), u: [0.97, -0.24], dx: 3.2, dy: 3.8, c: WHITE },
    { p: ccw([[15613, 6080], [15621, 6078], [15617, 6060], [15610, 6062]]), u: [0.25, 0.97], dx: 3.2, dy: 3.6, c: WHITE }, { p: ccw([[15627, 6057], [15637, 6052], [15657, 6069], [15652, 6076], [15644, 6068]]), u: [0.75, 0.66], dx: 3.2, dy: 3.6, c: WHITE },
    { p: ccw([[15596, 6059], [15615, 6053.5], [15617, 6057], [15598, 6062]]), u: [0.97, -0.26], dx: 3.2, dy: 4, c: WHITE },
  ],
  lamps: [[[15516, 6026], [15560, 6022], [15600, 6014], [15645, 6000]], [[15528, 6000], [15560, 5996], [15590, 5990], [15620, 5978]], [[15548, 6104], [15585, 6112], [15620, 6110]]],
  palmRows: [[[15540, 5998], [15556, 5993], [15578, 5987], [15600, 5978]], [[15536, 5976], [15556, 5969], [15572, 5963.5]], [[15478, 5953], [15497, 5944], [15506, 5940]], [[15530, 6062], [15600, 6043], [15650, 6029]]],
  tree: (x, y, r, k) => (y > 6044 && x > 15538 ? (y > 6108 || (x < 15575 && y > 6100) ? "leaf" : null) : y < 5990 && x > 15530 && x < 15600 ? (r < 2.4 ? "palm" : "leaf") : k < 0.25 ? "palm" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ccw([[15476, 5958], [15522, 6069], [15652, 6030], [15654, 6026], [15635, 5891], [15632, 5889]]), C.LAWN);
    // ---- the entrance court at the western corner, its round compass, and the terrace round the reception block
    paint(ccw([[15477, 5960], [15484, 5978], [15495, 5987], [15510, 5980], [15520, 5964], [15519, 5948], [15505, 5944], [15478, 5955]]), C.PLAZA);
    paint(arc([15491.5, 5958.8], 4, 0, 345, 24), C.SLATE); paint(arc([15491.5, 5958.8], 2.6, 0, 345, 20), C.RIM); paint(rect([15491.5, 5958.8], [1, 0], 5, 0.7), C.SLATE); paint(rect([15491.5, 5958.8], [0, 1], 5, 0.7), C.SLATE);
    paint(ccw([[15480, 5972], [15496, 5966], [15528, 6022], [15516, 6032], [15505, 6030]]), C.KORDON);
    // ---- the paved street between the two rows of houses, the ramp at its western end, the walks round the courtyard
    paint(ccw([[15516, 6035], [15528, 6039], [15560, 6029], [15594, 6020], [15628, 6010], [15650, 6002], [15647, 5994], [15622, 6003], [15590, 6012], [15560, 6021], [15552, 6009], [15522, 6018], [15512, 6026]]), C.PAVERS);
    way([[15548, 6008], [15551, 6000], [15592, 5988], [15618, 5981], [15646, 5973]], 2.6, C.KORDON); way([[15518, 6008], [15530, 5992], [15531, 5978]], 2.6, C.KORDON); way([[15602, 5966], [15606, 5978], [15618, 5981]], 2.4, C.KORDON);
    way([[15532, 6060], [15570, 6050], [15610, 6037], [15650, 6027], [15652, 5990], [15646, 5945], [15640, 5905]], 2.2, C.KORDON);
    for (const [x, y] of HOUSES) paint(rect([x, y - 1.5], U, 19, 21), C.KORDON);
    // ---- the courtyard: pale paving round the pools, the playground by the tennis court
    paint(ccw([[15532, 5998], [15560, 5992], [15576, 5986], [15590, 5981], [15602, 5974], [15601, 5965], [15590, 5962], [15577, 5964], [15558, 5971], [15531, 5978.5]]), C.PLAZA);
    paint(rect([15616, 5971], [0.95, -0.31], 16, 9), C.OCHRE);
    // ---- the verge and drive along the road side of the long block, its terrace to the court
    paint(ccw([[15500, 5945], [15630, 5890], [15635, 5893], [15637, 5906], [15632, 5903], [15522, 5949]]), C.KORDON);
    paint(ccw([at(4, 10), at(110, 10), at(110, 16), at(4, 16)]), C.KORDON);
    // ---- the lane between hotel and water park, and the park's pale deck with its darker corners
    way([[15516, 6079], [15560, 6065], [15620, 6046], [15668, 6032]], 7, C.CONCRETE);
    paint(ccw([[15532, 6076], [15538, 6113], [15558, 6121], [15592, 6115], [15664, 6108], [15664, 6046], [15620, 6050], [15590, 6060], [15550, 6070]]), C.PLAZA);
    paint(ccw([[15566, 6112], [15590, 6112], [15586, 6104], [15578, 6102], [15568, 6105]]), C.LAWN); paint(ccw([[15525, 6076], [15533, 6112], [15545, 6112], [15540, 6076]]), C.LAWN);
    paint(ccw([[15540, 6100], [15566, 6105], [15578, 6100], [15576, 6094], [15542, 6096]]), C.BRICKS);
    paint(ccw([[15636, 6062], [15648, 6069], [15662, 6068], [15662, 6046], [15640, 6045]]), C.BRICKS);
    for (const p of [SPLASH, MIDDLE, WEDGE, KIDS]) { ring(p, 2.6, C.RIM); ring(p, 1.5, C.COBALT); }
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, dome, heightAt, slide, coil, fountain, footbridge, flags, playground, crowd, plain, add, on, person } = s;
    // ---- the house blocks: six floors, two tiled wings either side of a grey stair core, balconies on tan strips
    for (const [i, [x, y]] of HOUSES.entries()) {
      const g = heightAt(x, y), z = g + 19, p = (a: number, b: number): P => [x + U[0] * a + V[0] * b, y + U[1] * a + V[1] * b];
      for (const e of [-1, 1]) {
        const wing = ccw([p(e * 1.6, -8.6), p(e * 8.4, -8.6), p(e * 8.4, 8.2), p(e * 1.6, 8.2)]);
        prism(wing, g - 1.5, z, { wall: Wall.FLATS, wc: WHITE, rc: TILE, floor: 3.15, bright: true });
        prism(offset(wing, 0.7), z, z + 0.4, plain(WHITE, TILE, { airy: true }));
        prism(ccw([p(e * 1.3, -9.2), p(e * 8.9, -9.2), p(e * 8.9, 2), p(e * 1.3, 2)]), z + 0.4, z + 0.6, { roof: Roof.HIP, slope: 0.42, wc: TILE, rc: i % 3 === 1 ? 0xb96048 : TILE });
        prism(ccw([p(e * 1.6, 2), p(e * 7.4, 2), p(e * 7.4, 9), p(e * 1.6, 9)]), z - 0.6, z + 1.4, { roof: Roof.HIP, slope: 0.4, wc: CREAM, rc: TILE });
        box(...p(e * 5, -8.75), U, 2, 0.4, g, z - 0.4, plain(TAN));
        for (let f = 1; f < 6; f++) box(...p(e * 5, -9.2), U, 5.6, 1.1, g + f * 3.15 - 0.12, g + f * 3.15 + 0.12, plain(WHITE, WHITE, { airy: true }));
      }
      box(...p(0, 0.5), U, 3.4, 13, g - 1.5, z + 1.2, { wall: Wall.RIBBON, wc: 0x9b9d9c, rc: 0xd9d6ce, floor: 3.15 });
      box(...p(0, 2), U, 2.6, 4, z + 1.2, z + 2.6, plain(0xc9ced0, 0xe3e6e6));
    }
    // the western house by the street: one long roof with two bumps
    { const q = ccw([[15523, 6019], [15526.5, 6030.4], [15534, 6028], [15535.3, 6025], [15548.8, 6021], [15550, 6023.4], [15557.2, 6021.2], [15553.6, 6009.4], [15547, 6011.4], [15545.6, 6008.8], [15537, 6011.4], [15535.6, 6016]]), g = heightAt(15540, 6019), z = g + 19;
      prism(q, g - 1.5, z, { wall: Wall.FLATS, wc: WHITE, rc: TILE, floor: 3.15, bright: true }); prism(offset(q, 0.7), z, z + 0.4, { roof: Roof.HIP, slope: 0.34, wc: WHITE, rc: MAROON });
      for (const [a, b] of [[15533, 6022], [15549, 6016]]) box(a, b, U, 4.6, 8, z + 1, z + 3.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: CREAM, rc: TILE }); }
    // ---- the reception block at the western end: seven floors under a red roof, white pergola frames round its foot
    { const p = ccw([[15508.1, 6011.3], [15498.2, 5989.9], [15509.6, 5984.6], [15519.6, 6006.1]]), g = heightAt(15509, 5998), z = g + 22;
      prism(p, g - 1.5, z, { wall: Wall.FLATS, wc: WHITE, rc: MAROON, floor: 3.15, bright: true }); prism(offset(p, 0.8), z, z + 0.4, plain(WHITE, 0xd9d4ca)); prism(offset(p, -1), z + 0.4, z + 2.6, { roof: Roof.VAULT, slope: 0.34, wc: CREAM, rc: MAROON });
      box(15508, 6007.5, [0.42, 0.91], 4, 7, z, z + 3.6, plain(0xd9d6ce, 0xbfc3c4));
      const u: P = [0.42, 0.908], n: P = [0.908, -0.42];
      for (const [t, d, l, w] of [[0, -11, 34, 7], [6, 10.6, 30, 6.4], [-17, 0, 6, 15]]) { const c: P = [15509 + u[0] * t + n[0] * d, 5998 + u[1] * t + n[1] * d], q = rect(c, u, l, w), y = heightAt(...c) + 4.2;
        for (let a = -l / 2; a <= l / 2 + 0.1; a += 3.4) box(c[0] + u[0] * a, c[1] + u[1] * a, n, w, 0.34, y, y + 0.34, plain(WHITE, WHITE, { airy: true }));
        for (const b of [-w / 2, 0, w / 2]) box(c[0] + n[0] * b, c[1] + n[1] * b, u, l, 0.34, y + 0.3, y + 0.62, plain(WHITE, WHITE, { airy: true }));
        for (const q_ of q) rod(q_, y - 4.4, q_, y, 0.18, WHITE); } }
    // ---- the long block: four wings under maroon barrel roofs, flat white plant decks on top, lower links between them
    { const g = heightAt(...at(60, 0)), z = g + 20.5;
      for (const [t0, t1] of [[0, 27], [30.5, 57.5], [61, 88], [91.5, 119]]) {
        const p = ccw([at(t0, -9.6), at(t1, -9.6), at(t1, 9.6), at(t0, 9.6)]);
        prism(p, g - 1.5, z, { wall: Wall.FLATS, wc: WHITE, rc: MAROON, floor: 3.15, bright: true });
        prism(ccw([at(t0 - 0.6, -10.4), at(t1 + 0.6, -10.4), at(t1 + 0.6, 10.4), at(t0 - 0.6, 10.4)]), z, z + 0.45, plain(WHITE, 0xd9d4ca));
        prism(ccw([at(t0 + 0.6, -8.4), at(t1 - 0.6, -8.4), at(t1 - 0.6, 8.4), at(t0 + 0.6, 8.4)]), z + 0.45, z + 1.4, { roof: Roof.VAULT, slope: 0.36, wc: CREAM, rc: MAROON });
        const c = at((t0 + t1) / 2, 0);
        box(...c, A, 17, 7, z + 1, z + 4.6, plain(0xeceae4, 0xf4f2ec)); s.plant(rect(c, A, 17, 7), z + 4.6, 7, Math.round(t0) + 5101);
        for (const t of [t0 + 7, t1 - 7]) { box(...at(t, -9.8), A, 3.4, 0.8, g, z, plain(CREAM)); box(...at(t, -10.3), A, 0.9, 0.3, g + 3.5, z - 0.5, plain(TAN)); }
        for (let f = 1; f < 7; f++) box(...at((t0 + t1) / 2, -10.2), A, 12, 1.3, g + f * 3.15 - 0.12, g + f * 3.15 + 0.12, plain(WHITE, WHITE, { airy: true }));
      }
      for (const t of [28.7, 59.2, 89.7]) { const c = at(t, 1); box(...c, A, 4.2, 15, g - 1.5, z - 1.5, { wall: Wall.RIBBON, wc: 0x9b9d9c, rc: 0xe3e1da, floor: 3.15 }); box(...at(t, -3), A, 5, 6, z - 1.5, z + 2.2, plain(0xd9d6ce, 0xf4f2ec)); }
      // the glazed ground floor along the road with its red brim, the porch, the long restaurant pergola on the court side
      block(ccw([at(2, -13.4), at(116, -13.4), at(116, -9.6), at(2, -9.6)]), 3.8, 0xd9d2c2, MAROON, { wall: Wall.GLASS });
      block(ccw([at(-3, -16.5), at(9, -16.5), at(9, -12), at(-3, -12)]), 4.2, WHITE, MAROON, { wall: Wall.GLASS });
      block(ccw([at(3, 9.6), at(100, 9.6), at(100, 12.6), at(3, 12.6)]), 4, CREAM, MAROON, { wall: Wall.GLASS });
      for (let t = 6; t < 106; t += 2.6) box(...at(t, 15), N, 5, 1.2, g + 3.6, g + 3.9, plain(0x9a7050, t % 5.2 < 2.6 ? 0xd9c3a4 : 0x8a6242, { airy: true }));
      for (let t = 6; t < 108; t += 7.8) rod(at(t, 17.4), g, at(t, 17.4), g + 3.7, 0.16, WHITE);
      board(...at(3.5, -16.8), heightAt(...at(3.5, -16.8)) + 4.4, "GREENWOOD SUITES", 1, 0x2f6b4a, WHITE); }
    flags([[15484, 5950], [15494, 5946]], 4);
    // ---- the courtyard: the raised playground, the little wooden pavilion, the net posts and hoops of the court, a kiosk by the pool
    playground([15620, 5970], 5, 5110);
    block(rect([15614.5, 5973.5], [0.95, -0.31], 5.4, 4.4), 2.8, 0x8a5f42, 0x6a5a4a, { roof: Roof.HIP, slope: 0.45 });
    for (const e of [-1, 1]) { const q: P = [15623.5 + 0.944 * e * 14, 5951.3 - 0.329 * e * 14], z = heightAt(...q); rod(q, z, q, z + 3.6, 0.14, 0x3a4350); box(q[0] - 0.944 * e * 0.5, q[1] + 0.329 * e * 0.5, [0.329, 0.944], 1.8, 0.14, z + 2.8, z + 4, plain(0xf4f4f0)); }
    block(rect([15534, 5972], [0.95, -0.31], 4, 3), 2.8, 0x8a5f42, MAROON, { roof: Roof.HIP, slope: 0.4 });
    footbridge([15565.6, 5974], [15566.6, 5983.5], 1.4, 0.3, 0xe9e4da);
    // ---- the water park: the barrel-roofed show hall, the machine house and stair tower of the slides
    { const p = ccw([[15550.5, 6120], [15565.5, 6116.2], [15563, 6105.6], [15557.8, 6105], [15552, 6106.8], [15548.4, 6110.4]]), z = block(p, 6, 0xe9e2d4, MAROON, { wall: Wall.PLAIN }); prism(offset(p, -0.4), z + 6, z + 6.4, { roof: Roof.VAULT, slope: 0.4, wc: 0xe9e2d4, rc: 0xb4544a }); }
    block(ccw([[15545, 6098], [15558, 6095.5], [15553.5, 6072.5], [15539.6, 6076]]), 4.6, WHITE, 0xd9d4ca, { wall: Wall.GLASS });
    s.plant([[15543, 6094], [15553, 6092], [15551, 6078], [15542, 6080]], heightAt(15548, 6086) + 4.6, 6, 5111);
    { const z = heightAt(15563, 6083), STEEL = 0xc3c8cc;
      for (const y of [6075, 6083, 6091]) for (const x of [15560.5, 15566]) rod([x + (y - 6083) * 0.2, y], z, [x + (y - 6083) * 0.2, y], z + 11, 0.24, STEEL);
      for (const h of [5, 10]) box(15563.3, 6083, [0.22, 0.975], 19, 6, z + h, z + h + 0.3, plain(0x9aa0a4, 0xe3ddd0, { airy: true }));
      for (const y of [6077, 6084, 6091]) canopy(rect([15563.3 + (y - 6083) * 0.22, y], [0.22, 0.975], 6, 5.4), 12.6, 0xf1e8d8, { roof: Roof.TENT, slope: 0.4 }, STEEL);
      const bands = (p: [number, number, number][], colours: number[], w: number, tube = false) => { const l = s.bend(p, 8); for (let k = 0; k * 4 < l.length - 1; k++) slide(l.slice(k * 4, k * 4 + 5), colours[k % colours.length], w, tube); };
      // the straight racers into the fan-shaped pool
      slide([[15566, 6093, 6], [15574, 6093, 3.4], [15582, 6093.6, 1.2], [15587, 6094, 0.4]], 0xf2c230, 1.4);
      slide([[15566, 6090.5, 5.4], [15574, 6090.6, 3], [15582, 6091, 1], [15587, 6091.4, 0.4]], 0x1f4f8f, 1.4);
      bands([[15567, 6079, 7.4], [15574, 6077.6, 4], [15580, 6077.4, 1.4], [15584.5, 6077.2, 0.4]], [0xd23b2e, 0xf2c230], 2);
      bands([[15567, 6075.5, 6], [15573, 6074, 3], [15579, 6073.4, 1.2], [15583.5, 6073.4, 0.4]], [0x2f6fc0, 0xf4f4f0], 1.4, true);
      // the coiled tubes: green and white, blue and white, the wide cream spiral
      bands([[15565, 6087, 10], ...coil([15571.5, 6091], 3.6, 180, -1.5, 8.6, 1.6), [15584, 6088.5, 0.5]], [0x2f9a5a, 0xf4f4f0], 1.5, true);
      bands([[15565, 6081, 9], ...coil([15573, 6084], 3.4, 200, 1.6, 8, 1.4), [15585, 6083, 0.4]], [0x2458b0, 0xf4f4f0], 1.4, true);
      bands([[15565, 6073, 8], ...coil([15576.8, 6074.6], 3.6, 180, 1.4, 6.6, 1), [15585, 6072, 0.4]], [0xf4ead0], 1.8);
      bands([[15565, 6080, 6], ...coil([15570, 6075], 3.2, 90, -1.5, 5.4, 0.8), [15581, 6070, 0.4]], [0x3f9a4f, 0xf4f4f0], 1.5, true);
      // the great boomerang: blue, yellow, orange and a red wall
      bands([[15564, 6073, 9], [15568, 6068, 4], [15574, 6065.6, 1.4], [15580, 6064, 2], [15586, 6062.4, 7], [15588, 6061.8, 10.5]], [0x2f6fc0, 0x2f6fc0, 0xf2c230, 0xf2c230, 0xee8a22, 0xee8a22, 0xd2342a, 0xd2342a], 3.6);
      for (const [x, y] of [[15584, 6062.8], [15587.5, 6062]] as P[]) rod([x, y], heightAt(x, y), [x, y], heightAt(x, y) + 7, 0.22, STEEL);
      // the space bowl, striped blue and white, fed from the tower
      bands([[15564, 6092, 10], [15570, 6099, 8.6], [15578, 6104, 7], [15584, 6103, 6]], [0x2458b0, 0xf4f4f0], 1.5, true);
      if (on([15587, 6100])) { add({ k: "lathe", x: 15587, y: 6100, prof: [[z + 2.6, 0.8], [z + 3.2, 3], [z + 5.4, 4.6], [z + 5.8, 4.6], [z + 5.9, 0.6]], tex: Tex.PLAIN, c: 0x2f6fd0, gores: [0x2458b0, 0xf4f4f0], seed: 9 }); turn(15587, 6100, [[z, 0.5], [z + 2.6, 0.5]], STEEL); } }
    footbridge([15597, 6080], [15603, 6081.4], 2.2, 0.7, 0xf4f1ea);
    // the fingers of white in the fan pool
    for (const [x, y] of [[15586, 6085.5], [15586, 6079.5]]) box(x, y, [0.98, -0.2], 11, 1.3, heightAt(x, y) - 0.1, heightAt(x, y) + 0.3, plain(0xf4f1ea));
    // ---- the little ones' pool: a fort of red mushrooms and coloured roofs, an orange and a pink flume
    { const z = heightAt(15649, 6057);
      for (const [x, y, h, c, r] of [[15649, 6058, 3, 0xd9482f, 0xf08a2c], [15652.5, 6054, 2.4, 0x2f7fc4, 0xd23b6e], [15646, 6054, 2, 0x3f9a4f, 0xf2c230]]) { box(x, y, [0.9, 0.4], 3, 3, z + h - 0.3, z + h, plain(c, 0x8fc0dc)); for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) rod([x + a, y + b], z, [x + a, y + b], z + h + 2, 0.14, c); turn(x, y, [[z + h + 2, 2], [z + h + 2.3, 1.8], [z + h + 3, 0.2]], r); }
      slide([[15649, 6058, 3], ...coil([15645.5, 6060], 2.4, 20, 1, 2.4, 0.5)], 0xee7a22, 1.2, true); slide([[15652.5, 6054, 2.4], [15650, 6051, 1], [15646, 6050, 0.3]], 0xd23b6e, 1.3);
      for (const [x, y, q] of [[15654, 6061, 1.4], [15642.5, 6055, 1.2]]) { turn(x, y, [[z, 0.18], [z + 2, 0.18]], WHITE); turn(x, y, [[z + 2, q], [z + 2.4, q * 0.8], [z + 2.8, 0.2]], 0xd2342a); }
      fountain([15655, 6056], 1.4); }
    // ---- the children's house with a frame of another colour round every door, the white sunshade roof beside it
    { const a: P = [15631, 6095], b: P = [15664, 6089], c: P = [15665.5, 6096.5], d: P = [15632.6, 6103], z = block(ccw([a, b, c, d]), 3.8, WHITE, 0xf8f6f0, { wall: Wall.PLAIN });
      for (const [k, colour] of [0x1aa3b8, 0xee8a22, 0xf2c230, 0x5fae45, 0xd2342a, 0x7a4fa8, 0xe2609a, 0x2f8fd0, 0xf2c230, 0x2458b0, 0xee8a22, 0x5fae45].entries()) {
        const t = (k + 0.5) / 12, q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], h = z + (k === 4 ? 5.6 : 4.6);
        for (const e of [-1.15, 1.15]) box(q[0] + e * 0.98, q[1] - e * 0.18 - 0.5, [0.98, -0.18], 0.34, 0.6, z, h, plain(colour));
        box(q[0], q[1] - 0.5, [0.98, -0.18], 2.7, 0.6, h - 0.4, h, plain(colour)); box(q[0], q[1] - 0.2, [0.98, -0.18], 0.9, 0.2, z, z + 2.4, plain(0x46586a)); } }
    canopy(rect([15628, 6101], [0.98, -0.2], 7, 7), 3.2, 0xeceff0, { roof: Roof.PANEL });
    // ---- the snack bar under the grey shade roof, the changing huts and the sheds at the western end
    { const c: P = [15571, 6108]; canopy(rect(c, [0.97, -0.24], 8, 6), 3, 0xd9dcdb, { roof: Roof.PANEL }); for (let k = 0; k < 4; k++) table([c[0] - 3 + k * 2, c[1] - 0.6], 0xf8f6f0, k); }
    block(rect([15527.5, 6086], [0.2, 0.98], 5, 3.4), 2.6, 0xf2c230, 0xf2d27a); for (const [x, y] of [[15538, 6108], [15535, 6102]]) block(rect([x, y], [0.97, -0.24], 4, 4), 2.6, 0xf4f1ea, 0xb4544a, { roof: Roof.HIP, slope: 0.4 });
    for (const [x, y] of [[15546, 6101], [15551, 6100], [15556, 6099], [15561, 6098]]) table([x, y], 0xf8f6f0, x);
    dome(15569.5, 6097, heightAt(15569, 6097) + 2.4, 1.8, WHITE, Tex.PLAIN);
    // ---- the people
    crowd(ccw([[15600, 6064], [15614, 6060], [15616, 6084], [15604, 6086]]), 14, 5121); crowd(ccw([[15582, 6068], [15596, 6072], [15597, 6094], [15586, 6094]]), 16, 5122); crowd(ccw([[15538, 5978], [15576, 5970], [15578, 5966], [15540, 5975]]), 8, 5123); crowd(ccw([[15590, 6086], [15650, 6074], [15652, 6080], [15592, 6092]]), 14, 5124);
    for (let k = 0; k < 6; k++) person(15486 + k * 4.2, 5968 + (k % 3) * 2.4, 5130 + k);
  },
};
