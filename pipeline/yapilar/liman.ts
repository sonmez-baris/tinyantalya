// The shops east of Okyanus Koleji on Akdeniz Bulvarı at Liman: the Bellona furniture house (a tall glazed showroom with the name in
// white on teal, three floors of green glass behind white louvres, a brown arched roof), the five-storey house with the pharmacy and
// the vet on the brick forecourt, the low white café building with red window frames on the northern street, and the forecourt's cars.
// Plan off satellite images of 2026; looks from Street View (Sep 2024).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

/** A building's own axes from a southern corner: `u` along its southern side, `v` back from it. */
const frame = (o: P, u: P) => {
  const at = (a: number, b: number): P => [o[0] + u[0] * a - u[1] * b, o[1] + u[1] * a + u[0] * b];
  return { u, at, quad: (a0: number, a1: number, b0: number, b1: number) => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]) };
};
const SHOP = frame([-5419, -7884], [0.807, 0.591]), HOUSE = frame([-5456.2, -7834.2], [0.832, 0.555]);
const CAFE: P[] = ccw([[-5444.3, -7783.4], [-5432.9, -7800.2], [-5393.8, -7773.9], [-5397.6, -7768.1], [-5393.7, -7765.5], [-5402.5, -7752.5], [-5429.9, -7771], [-5427.1, -7775.1], [-5437.8, -7782.3], [-5439.3, -7780]]);

const WHITE = 0xf1f0ea, TEAL = 0x1f8f86, BEIGE = 0xd9ccb6, SALMON = 0xc57f6e, RED = 0xb8322c, ROOF = 0xc9c4b8, BROWN = 0x8c5f50;
/** Its western side runs beside the school's wall, its northern along the pavement of 47. Sokak, its eastern beside the petrol station. */
const zone = ccw([[-5493.6, -7811.3], [-5470, -7794], [-5448, -7778], [-5428, -7764], [-5407, -7749.5], [-5391, -7765], [-5390, -7771], [-5397, -7792], [-5386, -7806], [-5388, -7826], [-5372.5, -7848], [-5373, -7854], [-5416, -7888], [-5421, -7895], [-5432, -7895.5], [-5436, -7895.3]]);

export const liman: Resort = {
  name: "Liman: Bellona, eczane", zone,
  decks: [{ p: SHOP.quad(-2, 57, -3, 23), out: 4 }],
  lamps: [[SHOP.at(-8, -7), SHOP.at(52, -7)], [[-5478, -7808], [-5448, -7840], [-5418, -7866]], [[-5440, -7798], [-5398, -7826]]],
  tree: (x, y, r) => (x < -5440 && y < -7840 ? null : r < 1.6 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.BRICKS);
    // Bellona's front: the pale forecourt along the boulevard, strips of grass at the doors
    paint(SHOP.quad(-7, 56, -9, 0), C.PLAZA); paint(SHOP.quad(4, 24, -3.4, -0.4), C.LAWN); paint(SHOP.quad(31, 54, -3.4, -0.4), C.LAWN);
    // the worn sandy strip by the school wall, the pharmacy's raised beds
    paint(HOUSE.quad(-24, -3, -6, 17), C.GRAVEL); paint(HOUSE.quad(28, 34, 0, 15), C.SOIL);
    way([[-5490, -7806], [-5446, -7775], [-5408, -7750]], 2.4, C.SIDEWALK);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, coach, bush, palm, plant, rooms, person, parasol, table, clear } = s;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const name = (p: P, dir: P, text: string, size: number, z0: number, z1: number, ink: number, back: number) => { const cell = size / PPM / dir[0]; box(p[0], p[1], dir, (breadth(text) + 4) * cell, 0.3, z0, z1, flat(back, back, { bright: true, sign: { text, colours: [ink], cell, rise: size / PPM / CP, left: cell * 2, up: (z1 - z0 - (size / PPM / CP) * 5) / 2 } })); };
    { // ---- Bellona
      const { u, at, quad } = SHOP, g = heightAt(...at(27, 10)), slab = (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(a0, a1, b0, b1), g + z0, g + z1, flat(wc, rc, o));
      slab(6, 54.6, 0.6, 19.6, -1, 5.6, 0x2c3a42, ROOF, { wall: Wall.GLASS });
      for (let a = 7; a < 54; a += 3.6) slab(a, a + 0.14, 0.45, 0.6, 0, 3.6, 0xc9ced0);
      // the white slatted band over the showroom and the name on teal
      slab(5.6, 55, 0, 1, 3.7, 6.3, WHITE, WHITE, { bright: true }); for (let z = 4.2; z < 6.2; z += 0.55) slab(5.6, 55, -0.05, 0, z, z + 0.1, 0xd3d2cc, WHITE);
      name(at(22, -0.45), u, "BELLONA", 2.4, g + 3.5, g + 6.6, 0xffffff, TEAL);
      // three floors of green glass behind white louvres
      slab(6, 54.6, 0.4, 19.8, 6.3, 17.2, 0x5f9f8b, ROOF, { roof: Roof.FLAT });
      for (let a = 7.5; a < 54; a += 1.5) slab(a, a + 0.12, 0.3, 0.4, 6.6, 17.2, 0x3d7466);
      for (let b = 2; b < 19; b += 1.5) slab(5.9, 6, b, b + 0.12, 6.6, 17.2, 0x3d7466);
      for (let z = 8.4; z < 17; z += 3.55) { slab(6, 54.6, 0.28, 0.4, z, z + 1.15, 0x8cc3b0, 0x8cc3b0); slab(5.9, 6, 0.4, 19.8, z, z + 1.15, 0x8cc3b0); }
      for (const z of [9.9, 13.7]) { slab(6, 55, -0.25, 0.4, z, z + 0.14, 0xdfe6e4, 0xf4f8f6, { airy: true, bright: true }); slab(5.6, 6, 0.4, 19.8, z, z + 0.14, 0xdfe6e4, 0xf4f8f6, { airy: true }); }
      for (let a = 6; a <= 55; a += 8.1) slab(a - 0.1, a + 0.1, -0.5, 0.4, 6.3, 17.4, 0xc9d2d2, 0xe9eeee, { airy: true });
      slab(5.6, 55, 0, 20.2, 6.1, 6.6, WHITE, WHITE, { bright: true });
      // the parapet of glass, the terrace, the arched roof in the middle and the plant behind
      slab(5.6, 55, 0, 0.25, 17.2, 18.4, 0xa9cfd0, 0xdfeeee, { airy: true }); slab(54.7, 55, 0, 20, 17.2, 18.4, 0xa9cfd0, 0xdfeeee, { airy: true }); slab(5.6, 5.9, 0, 20, 17.2, 18.4, 0xbfa988, 0xe0d4bc);
      for (let k = 0; k < 14; k++) { const b0 = 4.5 + k * 0.85, t = (k + 0.5) / 14, rise = 1.4 + 2.2 * Math.sin(Math.PI * t); slab(15, 43, b0, b0 + 0.9, 17.2, 17.2 + rise, 0xd6c7a8, k % 3 ? BROWN : 0x7d5446); }
      for (const a of [14.4, 43]) for (let k = 0; k < 14; k++) { const t = (k + 0.5) / 14; slab(a, a + 0.6, 4.5 + k * 0.85, 5.4 + k * 0.85, 17.2, 19 + 2.3 * Math.sin(Math.PI * t), 0xd9c9a6, 0xe6d9ba, { bright: true }); }
      plant(quad(44, 54, 6, 19), g + 17.2, 4, 9701); plant(quad(7, 14, 4, 18), g + 17.2, 3, 9702);
      // the lower western end and the western wall of stone
      slab(0, 6, 2, 19, -1, 4.6, 0xd8d0c0, 0xaeb4b6); slab(5.2, 6, 0, 3, -1, 17.4, 0xb49a7c, 0xc8b394, { wall: Wall.STONE });
      rooms([at(7, -0.2), at(54, -0.2)], g + 0.6, 1, 3, 3.6, 0.9); rooms([at(7, -0.55), at(54, -0.55)], g + 7.2, 3, 3.6, 3.4, 0.25);
      // steps, palms, the pylon with the name by the boulevard
      for (let k = 0; k < 3; k++) slab(25, 30.5, -1.2 - k * 0.6, -0.6 - k * 0.6, -0.5, 0.6 - k * 0.2, 0xd9d3c6, 0xe9e4da);
      for (const a of [8, 14, 34, 42, 50]) palm(at(a, -2), 3.4, 9710 + a, 1.5);
      { const q = at(-1, -6.5), z = heightAt(...q); box(...q, u, 0.9, 0.9, z - 0.5, z + 10, flat(WHITE)); name(at(2.5, -6.9), u, "BELLONA", 1.4, z + 8.4, z + 10.8, 0xffffff, TEAL); }
    }
    { // ---- the house with the pharmacy: a red-fronted ground floor, four floors with balconies, a grey roof
      const { u, at, quad } = HOUSE, g = heightAt(...at(13, 10)), slab = (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(quad(a0, a1, b0, b1), g + z0, g + z1, flat(wc, rc, o));
      slab(0.6, 26.4, 0.6, 19.4, -1, 4.2, 0x2e3a44, ROOF, { wall: Wall.GLASS });
      slab(0, 27, 0, 20, 3.1, 4.3, RED, 0xc9493e, { bright: true }); for (const a of [0, 6.5, 13, 19.5, 26.2]) slab(a, a + 0.8, 0, 0.7, -0.5, 3.1, 0xe9e2d4);
      slab(0, 27, 0, 20, 4.3, 16.8, BEIGE, 0xa9aeb2, { wall: Wall.SCHOOL, roof: Roof.FLAT, floor: 3.1 });
      for (let f = 0; f < 4; f++) {
        const z = 4.3 + f * 3.1;
        for (const [a0, a1] of [[2, 9], [17.5, 25]]) { slab(a0, a1, -1.3, 0, z, z + 0.25, WHITE, 0xf8f6f0, { bright: true }); slab(a0, a1, -1.3, -1.18, z + 0.25, z + 1.15, 0x8c969c, 0xb9c1c5, { airy: true }); }
        slab(-1.1, 0, 7, 14, z, z + 0.25, WHITE, 0xf8f6f0); slab(-1.1, -1, 7, 14, z + 0.25, z + 1.15, 0x8c969c, 0xb9c1c5, { airy: true });
      }
      slab(10.5, 15.5, -0.15, 0, 4.3, 16.8, SALMON, SALMON, { bright: true }); slab(-0.15, 0, 0.3, 6, 4.3, 16.8, SALMON); slab(-0.15, 0, 15, 19.7, 4.3, 16.8, SALMON);
      for (let f = 0; f < 4; f++) slab(12, 14, -0.25, -0.15, 5.2 + f * 3.1, 6.6 + f * 3.1, 0x3c5566);
      rooms([at(1, -0.3), at(26, -0.3)], g + 4.9, 4, 3.1, 3.4, 0.35);
      slab(-0.2, 27.2, -0.2, 20.2, 16.8, 17.6, BEIGE, 0xa9aeb2); slab(0.5, 26.5, 0.5, 19.5, 17.6, 17.75, 0x9aa0a6);
      slab(4, 9, 7, 13, 17.6, 20, BEIGE, 0x8d949a, { roof: Roof.FLAT }); for (let k = 0; k < 5; k++) slab(12 + k * 2.7, 14 + k * 2.7, 9, 15, 17.75, 18.2, 0x6f7a82, 0x87929a); plant(quad(10, 26, 2, 8), g + 17.6, 3, 9720);
      // signs: the pharmacy, the vet, the white board down the western corner
      name(at(6, -1.6), u, "ECZANE", 1.6, g + 2.6, g + 4.8, 0xffffff, RED); name(at(20, -1.6), u, "VETERINER", 1.1, g + 2.8, g + 4.4, 0xffffff, TEAL);
      slab(-0.4, -0.2, 0.2, 2, 0.5, 9, WHITE, WHITE, { bright: true }); for (let z = 1.2; z < 8.6; z += 1.05) slab(-0.5, -0.4, 0.6, 1.6, z, z + 0.6, 0x2a5f9e);
      // the outside stair and the walled bed on the eastern side
      for (let k = 0; k < 9; k++) slab(-2.4, -0.2, 15 + k * 0.55, 15.55 + k * 0.55, -0.3, 0.45 * (k + 1), 0x8f8a82, 0xa9a39a);
      slab(27.8, 28.2, 0, 15, -0.5, 0.9, 0xb0685a); slab(33.8, 34.2, 0, 15, -0.5, 0.9, 0xb0685a); slab(27.8, 34.2, -0.2, 0.2, -0.5, 0.9, 0xb0685a);
      for (let k = 0; k < 14; k++) bush(...at(29 + hash(k, 9721) * 4, 1 + hash(k, 9722) * 13), 0.55 + hash(k, 9723) * 0.4, 9730 + k);
    }
    { // ---- the low café building on the northern street: two floors of glass in red frames, a terrace on the roof, a white canopy
      const g = heightAt(-5416, -7777);
      prism(CAFE, g - 1, g + 3.4, flat(WHITE, ROOF));
      prism(CAFE, g + 3.4, g + 6.6, { wall: Wall.GLASS, wc: 0x46545e, rc: ROOF, roof: Roof.FLAT, floor: 3 });
      for (let i = 0; i < CAFE.length; i++) { const a = CAFE[i], b = CAFE[(i + 1) % CAFE.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = unit(a, b), mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const z of [3.4, 6.1]) box(...mid, d, l + 0.3, 0.35, g + z, g + z + 0.5, flat(RED, 0xc9493e, { bright: true })); for (let t = 0.2; t < l; t += 2.8) box(a[0] + d[0] * t, a[1] + d[1] * t, d, 0.25, 0.3, g + 3.4, g + 6.6, flat(RED)); box(...mid, d, l + 0.2, 0.2, g + 6.6, g + 7.6, flat(WHITE, WHITE, { airy: true })); }
      prism(ccw([[-5420, -7768], [-5408, -7760.4], [-5403, -7768], [-5415, -7776]]), g + 6.6, g + 8.8, { wall: Wall.PLAIN, wc: 0xd9cfc0, rc: 0xa9685a, roof: Roof.FLAT });
      prism(ccw([[-5414, -7763], [-5402.5, -7755.5], [-5398, -7762], [-5409.5, -7769.5]]), g + 6.6, g + 6.75, flat(0x6f9a48, 0x5d8a3f));
      prism(ccw([[-5432.5, -7794.5], [-5420, -7786], [-5417, -7790.5], [-5429.5, -7799]]), g + 3, g + 3.3, flat(0xf4f3ee, 0xf8f7f2, { airy: true }));
      prism(ccw([[-5446.5, -7782], [-5440.5, -7791], [-5443, -7792.6], [-5449, -7783.6]]), g + 2.8, g + 3.1, flat(0x2f5f9e, 0x3f74b8, { airy: true }));
      for (const [x, y] of [[-5446, -7783], [-5443, -7789], [-5430, -7797], [-5423, -7792]]) rod([x, y], g, [x, y], g + 3, 0.09, 0x5b6167);
      plant(CAFE, g + 6.6, 7, 9740); rooms([[-5432.9, -7800.4], [-5394, -7774.2]], g + 0.5, 2, 3.2, 3.6, 0.45);
    }
    // ---- the forecourt: parked cars and vans, a long white container, a small red-roofed booth, young trees by the boulevard
    for (const [x, y, k] of [[-5481, -7803, 1], [-5477.5, -7800.5, 2], [-5471, -7796, 3], [-5451.5, -7838, 4], [-5448.5, -7839.5, 5], [-5445, -7832, 6], [-5402, -7801, 7], [-5400.5, -7805, 8], [-5404.5, -7797, 9], [-5388.5, -7834, 10], [-5391.5, -7830, 11], [-5466, -7793, 12], [-5416, -7803, 13]]) if (clear(x, y, 1.3)) car(x, y, [0.55, -0.83], 9750 + k);
    coach(-5437.5, -7786, [0.55, -0.83], 6, 0xf4f5f3);
    { const g = heightAt(-5408, -7815); box(-5408, -7815.5, [0.83, 0.55], 11, 2.8, g, g + 2.6, flat(0xe9e8e2, 0xf4f3ee)); for (let k = -4; k <= 4; k += 2) box(-5408 + k * 0.83 + 0.8, -7815.5 + k * 0.55 - 1.2, [0.83, 0.55], 1.1, 0.12, g + 0.9, g + 1.9, flat(0x3c5566)); box(-5396, -7817, [0.83, 0.55], 4, 4, g, g + 2.4, flat(BEIGE)); box(-5396, -7817, [0.83, 0.55], 4.8, 4.8, g + 2.4, g + 2.6, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.55, wc: BROWN, rc: BROWN }); }
    turn(-5425, -7826, [[heightAt(-5425, -7826), 0.12], [heightAt(-5425, -7826) + 6, 0.1]], 0x8d979c);
    for (let k = 0; k < 5; k++) s.tree(HOUSE.at(-18 + k * 3.4, 1 + hash(k, 9760) * 9), 1.2 + hash(k, 9761), "leaf", 9770 + k);
    for (let k = 0; k < 8; k++) person(-5452 + hash(k, 9762) * 50, -7840 + hash(k, 9763) * 34, 9780 + k);
    table([-5448, -7788], 0xf4efe6, 1); table([-5445, -7793], 0x8a5a3c, 2); parasol([-5436, -7800], 0xc23a2a, 1.4);
  },
};
