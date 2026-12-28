// Corendon Grand Park Lara: eight cream towers of ten floors, a gold-brown pier and a square emblem on each, round pools with a red bridge, red pavilions
// and parasol lawns; beside it Orion Bazaar, a great white ribbed hall behind a make-believe castle wall. Read off satellite images of 2026; looks from
// hotel photographs of 2024 to 2026 and Google Street View of September 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf5f3ee, CREAM = 0xf3ecdc, TAN = 0xc9a372, BRICK = 0xa9563a, STONE = 0xa9a8a4, ROAD_SIDE: P = [0.55, -0.835];

/** Blocks A to H, from the south-west corner round to the east end; the first four carry solar panels. */
const BLOCKS = [541285829, 541285827, 541285826, 541285828, 541285830, 541285831, 541285832, 541285833];
const MAIN: P[] = [[14653, 4982], [14695, 5003], [14699, 4994], [14693, 4990], [14686, 4985], [14676, 4979], [14670, 4979], [14668, 4975], [14670, 4971], [14673, 4971], [14678, 4961], [14672, 4953], [14668, 4949]];
const SLIDE: P[] = [[14740, 5003], [14753, 5010], [14759, 4998], [14746, 4991]], KIDS: P[] = [[14729, 5000], [14729, 4983], [14740, 4989], [14733, 5002]];
const RELAX: P[] = [[14768, 5037], [14771, 5032], [14779, 5036], [14791, 5038], [14802, 5043], [14797, 5050], [14791, 5051]];
/** The bazaar's hall, and the low shop houses by the road. */
const HALL: P[] = [[14561, 4874], [14610, 4888], [14586, 4978], [14566, 5052], [14517, 5039]];
const VERGE: P[] = [[14556, 4869], [14644, 4885], [14680, 4905], [14705, 4924], [14791, 4988], [14878, 5052]];

export const grandpark: Resort = {
  name: "Corendon Grand Park Lara", zone: ZONES.grandpark,
  pools: [{ p: MAIN }, { p: SLIDE }, { p: KIDS, c: C.AZURE }, { p: RELAX }, { p: arc([14688, 4996], 3, 0, 340, 14), c: C.AZURE }],
  lots: [
    { l: [[14541, 4894], [14521, 4970]], full: 0.95 }, { l: [[14519, 4978], [14509, 5030]], full: 0.9 }, { l: [[14589, 4898], [14583, 4922]], full: 0.5 },
    { l: [[14600, 5066], [14640, 5071]], full: 0.8 }, { l: [[14652, 5073], [14686, 5078]], full: 0.6 },
  ],
  edges: [
    // the hotel's white wall under a clipped hedge along the road, ivy on the north side
    { l: [[14645, 4893], [14682, 4916], [14764, 4977], [14868, 5054]], kind: "wall", h: 1.3, c: 0xf0ece2 }, { l: [[14684, 4920], [14764, 4980], [14866, 5056]], kind: "hedge", h: 2.6 },
    { l: [[14624, 4891], [14584, 5057], [14709, 5077], [14823, 5139], [14870, 5057]], kind: "wall", h: 1.6, c: 0xf0ece2 }, { l: [[14640, 5064], [14709, 5075], [14821, 5136]], kind: "hedge", h: 2.6 },
    { l: [[14621, 4893], [14582, 5052]], kind: "hedge", h: 2.4 },
    // the bazaar's green screen with wire on it
    { l: [[14548, 4884], [14509, 5042]], kind: "wall", h: 1.9, c: 0x4a6a54 }, { l: [[14548, 4884], [14509, 5042]], kind: "fence", h: 2.6, c: 0x6d757b },
  ],
  rows: [
    // round the main pool
    { l: [[14655, 4984], [14694, 5004]], side: 1, step: 3, rows: 2 }, { l: [[14651, 4982], [14668, 4948]], side: -1, step: 3 }, { l: [[14670, 4947], [14680, 4962]], side: -1, step: 3 },
    { l: [[14680, 4972], [14700, 4990]], side: -1, step: 3, rows: 2 },
    // the slide pool, the children's, the quiet pool by block F
    { l: [[14742, 4989], [14760, 4998]], side: -1, step: 3 }, { l: [[14738, 5008], [14752, 5014]], side: 1, step: 3 }, { l: [[14728, 4983], [14728, 5000]], side: 1, step: 3 },
    { l: [[14766, 5033], [14790, 5031], [14808, 5040]], side: -1, step: 2.8, rows: 3 }, { l: [[14766, 5041], [14792, 5054]], side: 1, step: 3 },
  ],
  fields: [
    // the parasol lawn in two halves either side of its brick walk
    { p: [[14700, 5004], [14714, 4996], [14726, 5009], [14714, 5022]], u: [0.85, 0.53], dx: 3, dy: 3.4 },
    { p: [[14719, 5024], [14730, 5010], [14766, 5028], [14756, 5043]], u: [0.85, 0.53], dx: 3, dy: 3.4 },
    { p: [[14746, 4977], [14776, 4996], [14770, 5002], [14742, 4986]], u: [0.85, 0.53], dx: 3, dy: 3.2, c: 0xf1ead8 },
  ],
  lamps: [[[14650, 4912], [14700, 4942], [14770, 4994], [14780, 5004]], [[14600, 4900], [14592, 4950], [14586, 5000], [14592, 5050]], [[14700, 5004], [14690, 5030], [14712, 5060]]],
  palmRows: [
    [[14648, 4899], [14682, 4922], [14730, 4956]], [[14770, 4986], [14826, 5027], [14862, 5054]], [[14690, 5006], [14704, 5020], [14720, 5028]], [[14756, 5046], [14766, 5052], [14790, 5058]],
  ],
  palms: [[14670, 4975], [14674, 4968], [14672, 4980], [14666, 4970], [14700, 4978], [14708, 4990], [14722, 5004], [14764, 5024], [14736, 4978], [14640, 4975], [14643, 4962], [14655, 4910], [14668, 4918], [14812, 5034], [14806, 5050], [14600, 4884], [14612, 4886]],
  tree(x, y, r, k) {
    if (x > 14646 && x < 14806 && y > 4944 && y < 5052) return k < 0.2 && r < 3 ? "palm" : null;   // parasols seen as crowns
    if (x < 14560) return k < 0.6 ? "pine" : "leaf";
    return k < 0.25 ? "palm" : k < 0.55 ? "cypress" : "leaf";
  },

  ground({ paint, way, outline }) {
    // ---- the hotel's ground: pale paving, lawns, the brick walk through the parasol lawn
    paint(ccw([[14642, 4888], [14624, 4890], [14584, 5057], [14709, 5076], [14823, 5139], [14872, 5056], [14690, 4916]]), C.KORDON);
    paint(ccw([[14698, 5002], [14716, 4993], [14768, 5030], [14758, 5047], [14736, 5040], [14712, 5026]]), C.LAWN);
    paint(ccw([[14780, 5104], [14800, 5064], [14812, 5052], [14824, 5060], [14794, 5112]]), C.LAWN); paint(ccw([[14694, 5032], [14699, 5022], [14718, 5032], [14712, 5043]]), C.LAWN);
    paint(ccw([[14744, 4964], [14764, 4972], [14850, 5038], [14862, 5050], [14846, 5048], [14826, 5030], [14808, 5018], [14790, 5008], [14766, 4994], [14740, 4976]]), C.LAWN);
    paint(ccw([[14840, 5062], [14866, 5056], [14832, 5118], [14822, 5112]]), C.LAWN);
    way([[14718, 5027], [14722, 5010], [14730, 4994], [14728, 4978]], 2.6, C.BRICKS); way([[14712, 5045], [14732, 5047], [14766, 5030], [14790, 5024]], 3, C.PAVE);
    paint(ccw([[14646, 4950], [14668, 4945], [14684, 4958], [14704, 4974], [14726, 4978], [14744, 4992], [14730, 5004], [14714, 4996], [14698, 5008], [14650, 4996], [14642, 4986]]), C.PLAZA);
    paint(ccw([[14758, 5026], [14774, 5026], [14808, 5038], [14806, 5054], [14790, 5062], [14760, 5044]]), C.PLAZA);
    paint(ccw([[14664, 4966], [14672, 4969], [14677, 4978], [14668, 4981]]), C.BEDS);
    // the service yard behind, the drive in at the west corner, the gravel strip beside the bazaar
    paint(ccw([[14625, 4891], [14614, 4888], [14578, 5050], [14586, 5056]]), C.CONCRETE); paint(ccw([[14546, 4886], [14560, 4880], [14522, 5036], [14510, 5042]]), C.DUNE);
    way([[14600, 4872], [14628, 4894], [14618, 4930], [14600, 4990], [14592, 5048]], 6, C.TARMAC);
    way([[14640, 4880], [14656, 4901], [14668, 4912], [14682, 4905]], 6, C.TARMAC);
    paint(ccw([[14638, 4890], [14652, 4896], [14674, 4918], [14660, 4928], [14640, 4914]]), C.PAVERS);
    // ---- the road side: grass, the brick footway, the bazaar's forecourt, its parking by the lane
    way(VERGE.map(([x, y]): P => [x + 1, y - 3]), 6, C.LAWN); way(VERGE.map(([x, y]): P => [x - 1, y + 2]), 3.4, C.BRICKS);
    paint(ccw([[14540, 4866], [14612, 4880], [14610, 4889], [14561, 4875], [14544, 4884], [14536, 4878]]), C.PAVE);
    paint(ccw([[14534, 4886], [14547, 4886], [14508, 5042], [14497, 5042]]), C.CONCRETE);
    paint(offset(outline(862480925), 1.6), C.CONCRETE);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, heightAt, on, slide, coil, tower, plant, solar, flags, playground, crowd, plain, coach, palm, shade, footbridge, parasol, clear, person, car, outline } = s;
    // ====================== the eight towers ======================
    BLOCKS.forEach((id, i) => {
      const p = outline(id), g = block(p, 32.2, i % 2 ? 0xf2ecdd : 0xf5efe1, 0xddd3bf, { wall: Wall.CUBES, floor: 3.1 }), z = g + 32.2, m = p.reduce((a, q): P => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0] as P);
      for (let k = 0; k < p.length; k++) {
        const a = p[k], b = p[(k + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1.5) continue;
        const u = unit(a, b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
        box(x, y, u, l + 0.3, 0.6, z, z + 0.9, plain(CREAM));
        // the red flower boxes under the balconies on the faces one sees
        if (u[0] > 0.3 && l > 3) for (let f = 1; f < 10; f++) if (hash(i * 40 + k, f, 4101) < 0.5) box(x + u[1] * 0.35, y - u[0] * 0.35, u, l * 0.5, 0.45, g + f * 3.1 + 0.55, g + f * 3.1 + 0.95, plain(0xc23a46, hash(k, f, 4102) < 0.6 ? 0xd2485a : 0x6f8f4a));
      }
      if (i < 4) solar(p, z, [0.852, 0.523], 2.5); else plant(p, z, 9, 4110 + i);
      box(m[0], m[1] + 1, [0.852, 0.523], 7, 7.5, z, z + 2.8, plain(0xe9e1cd, 0xc9bfa8)); box(m[0] + 1, m[1] - 5.5, [0.852, 0.523], 8, 3.6, z, z + 1, plain(0x9aa0a2, 0x55606c));
      // the gold-brown pier up the southern end, pierced stone behind the logo: a square of brick-red with a key pattern
      let a = p[0], b = p[1], best = -1e9;
      p.forEach((q, k) => { const w = p[(k + 1) % p.length], dx = w[0] - q[0], v = -(q[1] + w[1]) / 2 - Math.abs(w[1] - q[1]) * 0.6; if (dx > 2 && v > best) { best = v; a = q; b = w; } });
      const u = unit(a, b), x = (a[0] + b[0]) / 2 + u[1] * 0.6, y = (a[1] + b[1]) / 2 - u[0] * 0.6;
      box(x, y, u, 5.6, 1.1, g - 0.5, z + 2.2, plain(TAN, 0xd9bc8c));
      for (const e of [-3.3, 3.3]) box(x + u[0] * e, y + u[1] * e, u, 0.9, 1.4, g - 0.5, z + 1.2, plain(0xf8f3e4));
      for (let f = 0; f < 8; f++) box(x + u[1] * 0.6, y - u[0] * 0.6, u, 3, 0.15, g + 2 + f * 3.1, g + 4 + f * 3.1, plain(f % 2 ? 0xd9b985 : 0xbd9664));
      box(x + u[1] * 0.75, y - u[0] * 0.75, u, 4.4, 0.3, z - 6, z - 0.8, plain(BRICK));
      for (const [e, w, h0, h1] of [[0, 2.8, 4.7, 5.3], [0, 2.8, 1.5, 2.1], [-1.1, 0.6, 1.5, 4], [1.1, 0.6, 2.8, 5.3], [0.2, 1.6, 2.8, 3.4]]) box(x + u[0] * e + u[1] * 0.95, y + u[1] * e - u[0] * 0.95, u, w, 0.15, z - 6.6 + h0, z - 6.6 + h1, plain(0xf2d8a8));
    });
    // ====================== between the towers: the restaurant's flat roof, red pavilions, the buffet under its red roof and white tents ======================
    { const p = ccw([[14629, 4993], [14668, 5008], [14664, 5019], [14625, 5004]]), g = block(p, 5, 0xe9e0cd, 0xb9a68e, { wall: Wall.GLASS, floor: 5 }); plant(p, g + 5, 4, 4120); }
    { const p = ccw([[14621, 5004], [14633, 5031], [14646, 5040], [14655, 5024], [14668, 5014], [14657, 5008]]); block(p, 4.2, 0xe9e0cd, 0xc9b9a0, { wall: Wall.GLASS }); }
    /* two files of red pointed tents on the terrace, one more file by the main pool, a single one by block D */
    for (const [x0, y0, dx, dy, n] of [[14634, 5012, 5.6, 2.9, 4], [14632, 5018, 5.6, 2.9, 4], [14660, 4946, -3, 5.8, 4], [14678.5, 5017.5, 5, 2.6, 2]]) for (let k = 0; k < n; k++) { const q: P = [x0 + dx * k, y0 + dy * k], g = heightAt(...q), h = y0 > 5000 && x0 < 14650 ? 5.2 : 3; prism(rect(q, [0.89, 0.46], 5.6, 5.6), g + h, g + h + 0.3, { roof: Roof.TENT, slope: 0.62, wc: 0xc9403a, rc: 0xd0483e }); for (const e of [-2.4, 2.4]) rod([q[0] + e, q[1]], g, [q[0] + e, q[1]], g + h, 0.12, 0xe9e4da); }
    { const p = outline(543160526), g = block(p, 4.6, 0xf0e9da, 0xb9483c, { wall: Wall.GLASS }); prism(offset(p, 1), g + 4.6, g + 5, { roof: Roof.HIP, slope: 0.4, wc: 0xa93c32, rc: 0xbc4a3c }); }
    for (const [x, y] of [[14691, 5039], [14697, 5042], [14703, 5037], [14697, 5034]]) canopy(rect([x, y], [0.87, 0.5], 5.4, 5.4), 3.2, WHITE, { roof: Roof.TENT, slope: 0.6 });
    for (let k = 0; k < 14; k++) { const q: P = [14686 + (k % 5) * 4.4 + Math.floor(k / 5) * 1.6, 5028 - Math.floor(k / 5) * 4.4 + (k % 5) * 2.2]; if (on(q) && clear(...q, 1.2)) table(q, WHITE, 0.5 + k, 0x8a4a34); }
    // the children's corner on the little lawn, sunbeds of the quiet yard by block D
    for (let k = 0; k < 10; k++) { const q: P = [14682 + (k % 2) * 4.4 - Math.floor(k / 2) * 0.4 + 5, 5057 - Math.floor(k / 2) * 3.6]; s.lounger(q, [-0.95, -0.3]); }
    playground([14707, 5031], 5.4, 4130);
    // the north side's low service house with its row of cooling units, the white awnings behind blocks E and F
    { const p = ccw([[14610, 5061], [14642, 5066], [14644, 5058], [14612, 5053]]), g = block(p, 4.4, 0x6f7a5e, 0xd9d4ca, { wall: Wall.PLAIN }); for (let k = 0; k < 8; k++) box(14615 + k * 3.6, 5058.6 + k * 0.56, [0.99, 0.15], 2.2, 1.4, g + 4.4, g + 5.6, plain(0xe9ebea, 0xc3cacd)); }
    { const p = ccw([[14728, 5069], [14744, 5076], [14740, 5085], [14724, 5078]]); block(p, 4, 0xe3ded2, 0x55606c, { wall: Wall.GLASS }); plant(p, heightAt(14734, 5076) + 4, 5, 4131); }
    for (const [x, y] of [[14748, 5058], [14789, 5064]] as P[]) { const u: P = [0.85, 0.53], g = heightAt(x, y); for (let k = 0; k < 8; k++) box(x + u[0] * (k - 3.5) * 2.6, y + u[1] * (k - 3.5) * 2.6, [-u[1], u[0]], 11, 2.4, g + 3.4, g + 3.7, plain(0xf0ebdd, k % 2 ? 0xf6f2e6 : 0xe6ddc8, { airy: true })); for (const e of [-10, 10]) rod([x + u[0] * e, y + u[1] * e], g, [x + u[0] * e, y + u[1] * e], g + 3.4, 0.14, 0xb9a488); }
    // ====================== the pools: the red bridge across the great one, the slides, the white-roofed bar between ======================
    footbridge([14653, 4974], [14679, 4969], 2.6, 1.1, 0xa8322e, 0x8a2a28);
    for (let k = 0; k < 2; k++) turn(14674 - k * 6, 4973 + k, [[heightAt(14668, 4974), 0.14], [heightAt(14668, 4974) + 3, 0.14], [heightAt(14668, 4974) + 3.2, 1.5], [heightAt(14668, 4974) + 4, 0.1]], k ? 0xd9c08a : WHITE);
    // the slide tower at the pool's east end: yellow loop, green and cream chutes, the blue corkscrew
    { const q: P = [14764, 5008]; tower(q, unit([14746, 4996], q), 5, 7.4, 0, 0xd9dcdb);
      slide([[14763, 5010, 7.6], ...coil([14760, 5016], 4.4, 300, 1.25, 7, 2.6), [14753, 5012, 1.6], [14749, 5004, 0.4]], 0xf2c62c, 1.7, true);
      slide([[14762, 5008, 7.6], [14756, 5005, 4], [14750, 5001.5, 0.4]], 0x3aa04a, 1.6); slide([[14763, 5006, 7.6], [14757, 5002.5, 4], [14752, 4998.5, 0.4]], 0xf0e6c8, 1.5);
      slide([[14765, 5005, 7.6], ...coil([14766, 4999], 4.6, 90, -1.5, 6.6, 1.6), [14758, 4998, 0.8], [14754, 4996, 0.4]], 0x2f6fd0, 1.8, true);
      canopy(rect([14768, 5012], unit([14746, 4996], q), 5, 6), 9.6, 0xd9cdb4); }
    { const t = ccw([[14730, 5000], [14743, 4992], [14733, 4981]]); for (const w of t) rod(w, heightAt(...w), w, heightAt(...w) + 4, 0.14, WHITE); prism(t, heightAt(14735, 4991) + 4, heightAt(14735, 4991) + 4.3, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: 0xf6f2e8, airy: true }); }
    { const p = outline(527525026), g = block(p, 3.8, 0x8a5a3c, 0xd9cdb4, { wall: Wall.GLASS }); prism(offset(p, 1.2), g + 3.8, g + 4.1, { roof: Roof.TENT, slope: 0.35, wc: 0xe9dfc8, rc: 0xf0e8d4 }); }
    { const q: P = [14704, 4966], g = heightAt(...q); prism(rect(q, [0.82, 0.57], 11, 8), g, g + 0.9, plain(0x55524e, 0x8a6a50)); canopy(rect(q, [0.82, 0.57], 12, 9), 5.4, 0xe9dfc8, { roof: Roof.TENT, slope: 0.45 }); box(...q, [0.82, 0.57], 11, 0.6, g + 0.9, g + 4.6, plain(0x3a3e48)); }
    for (const q of [[14653, 4996], [14697, 4984], [14777, 5048], [14722, 4990]] as P[]) parasol(q, 0xc9b48a, 1.8);
    crowd(ccw([[14652, 4984], [14690, 5002], [14698, 4994], [14670, 4974]]), 26, 4140); crowd(ccw([[14666, 4952], [14678, 4962], [14690, 4972], [14680, 4974]]), 10, 4141);
    crowd(ccw([[14700, 4996], [14760, 5028], [14756, 5040], [14704, 5016]]), 18, 4142); crowd(SLIDE, 8, 4143);
    // ====================== the shop houses by the road, brown metal roofs over arcades ======================
    { const p = outline(527525023), g = block(p, 4.8, 0xe9dcc2, 0xa9785a, { wall: Wall.MALL });
      prism(offset(p, 0.6), g + 4.8, g + 5.5, plain(0x8a4a34, 0xb08262)); prism(offset(p, -3), g + 5.5, g + 6.4, plain(0x9a5a3c, 0xb98c6a, { roof: Roof.METAL }));
      for (let k = 0; k < 16; k++) { const t = (k + 0.5) / 16, x = 14680 + 56 * t + 1.1, y = 4920 + 41 * t - 1.5; box(x, y, [0.807, 0.591], 4.1, 2.8, g + 3, g + 3.3, plain(k % 2 ? 0x9a4634 : 0xb3583e)); rod([x + 0.6, y - 0.8], g, [x + 0.6, y - 0.8], g + 3, 0.09, 0x8d8880); box(x, y + 0.2, [0.807, 0.591], 3, 0.8, g, g + 1.2, plain([0xc23a34, 0x2f6fae, 0xf0b23c, 0xe9e4da, 0x4f9a5a][(k * 7) % 5])); }
      board(14697, 4929, g + 3.4, "MARKET", 1.3, WHITE, 0x8a4a34); board(14719, 4945, g + 3.4, "KUAFOR", 1.2, WHITE, 0x6a4a3a); }
    { const p = outline(527525028), g = block(p, 4.8, 0xf4efe4, 0xa9785a, { wall: Wall.GLASS, floor: 4.8 });
      prism(offset(p, 0.7), g + 4.8, g + 5.5, plain(WHITE, 0xb08262)); prism(offset(p, -3.4), g + 5.5, g + 6.3, plain(0x8a4a34, 0xbf9270, { roof: Roof.METAL })); }
    // ---- the gate and porch at the west corner: a timber-brown roof with the name, flags before it
    { const q: P = [14657, 4909], g = heightAt(...q), u: P = [0.83, 0.56]; for (const e of [-6, 6]) for (const f of [-3.4, 3.4]) box(q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f, u, 1.1, 1.1, g - 0.4, g + 5, plain(0xd9ccb0, 0xc9bc9e)); box(...q, u, 15, 8.4, g + 5, g + 6.2, plain(0x8a6a4a, 0xa98a66, { airy: true })); board(q[0], q[1] - 6.6, g + 5.6, "GRAND PARK", 1.4, 0xf4e8c8, 0x8a6a4a); }
    flags([[14630, 4890], [14643, 4893]], 7, [0xf4f4f0, 0xc23038, 0x2f5f9e, 0xf0c33c]);
    block(rect([14671, 4914], [0.83, 0.56], 4, 3), 3, WHITE, 0x55524e, { wall: Wall.GLASS });
    // the red billboard on its pole by the road
    { const q: P = [14752, 4970], g = heightAt(...q); turn(...q, [[g - 0.5, 0.7], [g + 9, 0.6]], 0xd9dcdb); box(...q, [1, 0], 15, 0.8, g + 9, g + 15, plain(0xc23038, 0xd9dcdb)); board(q[0], q[1] - 0.6, g + 10.4, "GRAND PARK", 1.6, WHITE, 0xc23038); }
    // ====================== Orion Bazaar: the long white roof in ribs, the stone castle wall with its turrets ======================
    { const p = ccw(HALL), g = heightAt(14565, 4960), u: P = unit([14561, 4874], [14517, 5039]), v: P = [u[1], -u[0]];
      prism(p, g - 1.5, g + 6.4, { wall: Wall.PLAIN, wc: 0xd9d6ce, rc: 0xe9e9e4, roof: Roof.METAL });
      // five ridges along the hall with darker valleys and skylights between, cross ribs over them
      const at = (a: number, b: number): P => [14561 + u[0] * a + v[0] * b, 4874 + u[1] * a + v[1] * b], wide = (a: number) => 49 - 0.02 * a;
      for (let k = 0; k < 5; k++) { const l = k < 3 ? 168 : 120; for (let a = 3; a < l; a += 24) { const len = Math.min(24, l - a); box(...at(a + len / 2, wide(a) * (0.1 + k * 0.2)), u, len, 5.4, g + 6.4, g + 7.5, plain(0xf2f2ee, 0xf6f5f1, { roof: Roof.VAULT, slope: 0.25 })); } }
      for (let k = 1; k < 5; k++) for (let a = 6; a < (k < 3 ? 166 : 120); a += 7) box(...at(a, wide(a) * k * 0.2), u, 3.4, 1.4, g + 6.4, g + 6.7, plain(0xaeb6ba, 0xbcc4c8));
      // the parapet all round in grey crazy paving, turrets with pointed caps; taller and fuller along the road
      p.forEach((a, i) => { const b = p[(i + 1) % p.length], w = unit(a, b); if (w[0] > 0.8) return; walk([a, b], 3, 1.5, (x, y, _dx, _dy, t) => box(x, y, w, 3.05, 0.8, g + 6.4, g + (Math.round(t / 3) % 2 ? 7.4 : 8), { wall: Wall.STONE, wc: 0x8d8a84, rc: 0xa9a8a4 })); });
      const front: [P, P] = [[14560, 4873], [14611, 4888]], w = unit(...front), l = Math.hypot(51, 15);
      walk(front, 2.6, 1.3, (x, y, _dx, _dy, t) => box(x, y, w, 2.65, 1.4, g - 0.5, g + 8 + Math.sin(t * 0.45) * 0.8 + (Math.round(t / 2.6) % 2) * 0.7, { wall: Wall.STONE, wc: STONE, rc: 0xbfbeba }));
      for (const [t, h] of [[0.02, 13.6], [0.3, 12.4], [0.46, 14.4], [0.62, 14.4], [0.76, 12.4], [0.98, 13.6]]) { const q: P = [front[0][0] + 51 * t + w[1] * 0.6, front[0][1] + 15 * t - w[0] * 0.6]; box(...q, w, 2.8, 2.8, g - 0.5, g + h - 2.4, { wall: Wall.STONE, wc: STONE, rc: 0xbfbeba }); box(...q, w, 3.2, 3.2, g + h - 2.4, g + h - 2.1, { wall: Wall.STONE, wc: 0x8d8a84, rc: 0x9a9994, roof: Roof.HIP, slope: 1.3 }); turn(...q, [[g + h - 0.2, 0.3], [g + h + 1.4, 0.08]], 0x55524e); }
      // the arched doors, the shop stalls under red awnings, the name over the middle door
      for (const t of [0.14, 0.54, 0.88]) { const q: P = [front[0][0] + 51 * t + w[1] * 0.85, front[0][1] + 15 * t - w[0] * 0.85]; box(...q, w, 4.6, 0.3, g, g + 3.6, plain(0x3a3228)); box(q[0], q[1] - 0.05, w, 5.2, 0.4, g + 3.6, g + 4.2, plain(0xe9e4da)); }
      for (let k = 0; k < 17; k++) { const t = (k + 0.5) / 17; if (Math.abs(t - 0.54) < 0.06 || Math.abs(t - 0.14) < 0.04) continue; const x = front[0][0] + 51 * t + w[1] * 2.4, y = front[0][1] + 15 * t - w[0] * 2.4; box(x, y, w, l / 17 - 0.15, 3, g + 2.8, g + 3.05, plain(k % 3 ? 0xb8373a : 0xc9493c)); box(x + w[1] * 0.2, y - w[0] * 0.2, w, l / 17 - 0.9, 1.1, g - 0.3, g + 1.1 + hash(k, 4150) * 0.7, plain([0xf0b23c, 0x2f8f9a, 0xe9e4da, 0xc23a5a, 0x55705a, 0x7a5a8a][k % 6])); rod([x + w[1] * 1.3, y - w[0] * 1.3], g, [x + w[1] * 1.3, y - w[0] * 1.3], g + 2.8, 0.08, 0x8d8880); }
      board(14589, 4876.5, g + 7.6, "ORION", 1.8, 0xf2c85a, 0x2b2a30); board(14572, 4872, g + 4, "TURKISH DELIGHT", 1, WHITE, 0x2f8f9a);
    }
    { const q: P = [14547, 4869], g = heightAt(...q); turn(...q, [[g - 0.5, 0.6], [g + 15, 0.55]], 0x4b4f54); box(...q, [1, 0], 9, 1, g + 15, g + 22, plain(0x2b2a30, 0x55524e)); board(q[0], q[1] - 0.7, g + 18.4, "ORION", 1.6, 0xf2c85a, 0x2b2a30); board(q[0], q[1] - 0.7, g + 15.6, "BAZAAR", 1.6, 0xf2c85a, 0x2b2a30); }
    // the row of little flag stands on the verge, the taxi men's striped hut at the corner, sunshades of the stalls
    for (let k = 0; k < 11; k++) { const x = 14558 + k * 4.6, y = 4866.6 + k * 1.2, g = heightAt(x, y); box(x, y, [0.97, 0.26], 2.6, 1.3, g, g + 0.5, plain([0xf4f4f0, 0x2f5f9e, 0xc23038, 0x2f8f5a, 0x4f9ad0][k % 5])); box(x, y, [0.97, 0.26], 2.4, 0.5, g + 0.5, g + 1.3, plain([0xc23038, 0xf4f4f0, 0x2f5f9e, 0xc23038, 0xf4f4f0][k % 5])); }
    { const q: P = [14541, 4880], g = heightAt(...q); prism(rect(q, [0.97, 0.25], 5, 3.4), g - 0.3, g + 3, { wall: Wall.LOUVRES, wc: 0xf0b23c, rc: 0xc9483c, floor: 1.2 }); prism(rect(q, [0.97, 0.25], 5.6, 4), g + 3, g + 3.3, plain(0xc9483c, 0xc9483c)); board(q[0], q[1] - 2, g + 3.3, "TAKSI", 1.1, 0x1f2f5a, 0xf6d24a); }
    for (const [x, y, c] of [[14550, 4877, 0x2f9a8a], [14601, 4885, 0x2f9a8a], [14556, 4874, WHITE]]) parasol([x, y], c, 1.7);
    for (let k = 0; k < 6; k++) car(14526 + k * 1.1, 4871 - k * 0.2, [0.25, -0.97], 4160 + k, 0xf2c230);   // the yellow cabs
    for (let k = 0; k < 14; k++) { const x = 14553 - k * 2.5 + hash(k, 4170), y = 4890 + k * 10.6; if (k % 4 !== 1) s.tree([x + 3, y], 1.7, "cypress", 4171 + k); }
    for (let k = 0; k < 22; k++) person(14556 + hash(k, 4180) * 52 + 1, 4868 + hash(k, 4181) * 4 + hash(k, 4180) * 14, 4180 + k);
    coach(14530, 4978, [-0.25, 0.97], 11, 0xf4f5f3); coach(14530, 4900, [-0.25, 0.97], 7, 0xf4f5f3); coach(14662, 5081, [0.99, 0.15], 11, 0xf4f5f3); coach(14628, 4883, ROAD_SIDE, 7, 0x2b3238);
    for (const q of [[14621, 4884], [14636, 4888]] as P[]) palm(q, 8.5);
    shade([14816, 5046], ROAD_SIDE, "round", WHITE, 4190);
  },
};
