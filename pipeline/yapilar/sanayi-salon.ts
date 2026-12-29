// South of the mosque of Akdeniz Sanayi Sitesi: the site's wedding hall, one tall storey of cream with a plinth the colour
// of brick under a low roof of grey sheet, a white awning over its doors towards 5016. Sokak and a terrace behind; the
// aluminium shop's caged showroom with its red board; the youth and apprentice centre's two white wings with the café
// under green awnings and the taller end that carries the name; palms, lawns, the parking and the hall's board on a pole.
// Plan off satellite images of 2026; looks from street views of September 2024.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const CREAM = 0xebe0c6, BRICK = 0x9c4c3c, SHEET = 0xc3c7c9, WHITE = 0xf3f1ea, PANE = 0x3a4e60, GREEN = 0x2f7a52, RED = 0xc4343a, TERRA = 0xd9c9aa;
const zone = ccw([[-7299.5, 800], [-7298, 793], [-7259, 739], [-7228, 757], [-7210, 772], [-7210, 812], [-7226, 838], [-7246, 846], [-7262, 833], [-7276, 826], [-7291, 819]]);
/** The hall: its north-western, northern, eastern and southern corners. */
const HW: P = [-7287.2, 811.8], HN: P = [-7265.4, 827.9], HE: P = [-7246.4, 802.3], HS: P = [-7268.2, 786.4];
const WING_A = ccw([[-7248.9, 820.3], [-7241, 825.4], [-7225.8, 805.4], [-7235.3, 800.7]]), WING_B = ccw([[-7254.3, 785.8], [-7231.5, 797.8], [-7227, 792], [-7248.3, 778.5]]);
const TALL = ccw([[-7235.3, 800.7], [-7225.8, 805.4], [-7221.5, 799.5], [-7229, 793], [-7234, 795.5]]);
const SHOP = ccw([[-7285.3, 785.5], [-7273.9, 792.8], [-7269.8, 788], [-7281.5, 780.8]]);

export const sanayiSalon: Resort = {
  name: "Akdeniz Sanayi Dugun Salonu", zone,
  decks: [{ p: zone, out: 3 }],
  lots: [{ l: [[-7270, 781], [-7252, 757]], full: 0.85 }, { l: [[-7263, 781], [-7247, 759.5]], full: 0.75 }, { l: [[-7287, 780], [-7263, 747]], full: 0.6 }],
  lamps: [[[-7292, 800], [-7262, 757]], [[-7236, 760], [-7214, 776]], [[-7270, 783], [-7250, 762]], [[-7248, 776], [-7229, 790]], [[-7260, 822], [-7246, 806]]],
  tree: (x, y, r) => ((x > -7290 && x < -7222 && y > 776 && y < 836) || (x < -7250 && y < 786 && x > -7272) ? null : r < 1.2 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVE);
    paint(ccw([[-7297, 795], [-7262, 745], [-7246, 757], [-7262, 778], [-7270, 784], [-7288, 794]]), C.ASPHALT);
    way([[-7291, 808], [-7276, 788], [-7262, 781]], 4, C.BRICKS);
    // lawns along the south-eastern street and by the north-eastern one, the walk up to the centre, the paving at its gate
    paint(ccw([[-7250, 776], [-7226, 790], [-7213, 773], [-7232, 760], [-7248, 752]]), C.LAWN);
    paint(ccw([[-7222, 808], [-7212, 798], [-7212, 812], [-7226, 834], [-7236, 830]]), C.LAWN);
    way([[-7232, 758], [-7240, 780]], 2.6, C.BRICKS); way([[-7213, 786], [-7224, 799]], 3, C.PAVERS);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, car, bush, palm, parasol, turn, crowd } = s, g = heightAt(-7262, 805);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const facade = (a: P, b: P) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u, l, q: (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] }; };
    const window = (q: P, u: P, z: number, w: number, h: number, seed: number) => { box(...q, u, w + 0.3, 0.14, g + z - 0.15, g + z + h + 0.15, flat(WHITE, WHITE, { airy: true })); box(q[0] + u[1] * 0.06, q[1] - u[0] * 0.06, u, w, 0.14, g + z, g + z + h, flat(PANE, PANE, { airy: true, neon: hash(seed, Math.round(z), 971) > 0.65 ? 0xffd48a : undefined })); };

    // ---- the wedding hall: two halves of its low roof falling from a ridge that runs to the south-east
    {
      const ridgeA: P = [(HW[0] + HN[0]) / 2, (HW[1] + HN[1]) / 2], ridgeB: P = [(HS[0] + HE[0]) / 2, (HS[1] + HE[1]) / 2], u = unit(ridgeA, ridgeB), n: P = [u[1], -u[0]], half = Math.hypot(HN[0] - HW[0], HN[1] - HW[1]) / 2, rise = 1.3, c = n[0] * ridgeA[0] + n[1] * ridgeA[1];
      for (const [a, b] of [[HW, HS], [HN, HE]] as [P, P][]) {
        const e = Math.sign((a[0] - ridgeA[0]) * n[0] + (a[1] - ridgeA[1]) * n[1]), k = (rise / half) * e;
        prism(ccw([ridgeA, ridgeB, b, a]), g - 1, g + 6 + rise, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: CREAM, rc: SHEET, plane: [-k * n[0], -k * n[1], g + 6 + rise + k * c] });
      }
    }
    {
      const sw = facade(HW, HS), se = facade(HS, HE);
      for (const f of [sw, se]) box(...f.q(f.l / 2, 0.1), f.u, f.l, 0.2, g - 0.5, g + 1.2, flat(BRICK, BRICK, { airy: true }));
      // towards the street: the doors under their white awning on thin posts, the steps
      for (let t = 4; t < sw.l - 2; t += 5.4) box(...sw.q(t, 0.16), sw.u, 2.2, 0.16, g, g + 3, flat(0x5a4438, 0x5a4438, { airy: true, neon: hash(t, 972) > 0.5 ? 0xd9a060 : undefined }));
      box(...sw.q(sw.l / 2, 1.7), sw.u, sw.l - 1, 3.4, g + 3.5, g + 3.75, flat(0xd5d8da, 0xf1f2f0, { airy: true }));
      for (let t = 0.8; t < sw.l; t += 4.2) rod(sw.q(t, 3.2), g, sw.q(t, 3.2), g + 3.5, 0.09, 0xd9dcdb);
      for (let k = 0; k < 3; k++) box(...sw.q(sw.l - 4, 3.6 + k * 0.45), sw.u, 6, 0.5, g - 0.3, g + 0.6 - k * 0.2, flat(0xd9d6ce));
      for (let t = 5; t < se.l - 3; t += 6) window(se.q(t, 0.12), se.u, 2.4, 2.4, 1.8, Math.round(t));
    }
    // ---- the terrace behind it with its tables, the porch and the stair head towards the mosque
    prism(ccw([[-7263.4, 826.6], [-7256, 830.4], [-7244, 810.8], [-7248, 807]]), g - 1, g + 4, flat(CREAM, TERRA, { roof: Roof.FLAT }));
    for (const [x, y] of [[-7258, 823], [-7254.5, 818], [-7251, 813]]) { rod([x, y], g + 4, [x, y], g + 6.1, 0.07, 0x8d9294); turn(x, y, [[g + 5.9, 1.4], [g + 6.1, 1.3], [g + 6.6, 0.1]], 0xf1e9d8); }
    prism(ccw([[-7265.2, 829], [-7257, 835.6], [-7252.5, 830.4], [-7260.8, 824.6]]), g + 4.2, g + 4.6, flat(WHITE, 0xece7da, { airy: true }));
    for (const [x, y] of [[-7264.6, 829.2], [-7257.2, 834.8], [-7253.2, 830.4]]) rod([x, y], g - 0.5, [x, y], g + 4.2, 0.18, WHITE);
    box(-7251.5, 828, [0.8, 0.6], 4.2, 4.2, g - 1, g + 7.6, flat(CREAM, 0x8a8682));
    box(-7251.5, 828, [0.8, 0.6], 4.8, 4.8, g + 7.6, g + 8, { roof: Roof.HIP, slope: 0.3, wc: WHITE, rc: 0x9a8a80 });

    // ---- the aluminium shop: a low roof of sheet over a cage of white bars, frames leaning in the yard, the red board on stilts
    {
      prism(SHOP, g - 1, g + 3.4, { wall: Wall.GLASS, wc: 0x8fa4ae, rc: 0xaeb4b6, roof: Roof.METAL, floor: 3.4 });
      const f = facade([-7285.3, 785.5], [-7281.5, 780.8]), f2 = facade([-7281.5, 780.8], [-7269.8, 788]);
      for (const w of [f, f2]) { for (let t = 0; t <= w.l; t += 0.8) rod(w.q(t, 0.2), g, w.q(t, 0.2), g + 3.3, 0.05, 0xf4f4f0); rod(w.q(0, 0.2), g + 3.3, w.q(w.l, 0.2), g + 3.3, 0.09, 0xf4f4f0); }
      const cell = 1.5 / 6, b = f2.q(3.6, 0.6);
      for (const t of [-1.8, 1.8]) rod([b[0] + f2.u[0] * t, b[1] + f2.u[1] * t], g, [b[0] + f2.u[0] * t, b[1] + f2.u[1] * t], g + 4.6, 0.12, 0x6d757b);
      box(...b, f2.u, breadth("ERPEN") * cell + 1.4, 0.3, g + 4.6, g + 7, flat(0xfbfaf6, 0xfbfaf6, { airy: true, bright: true, sign: { text: "ERPEN", colours: [RED], cell, rise: 0.34, left: 0.7, up: 0.35 } }));
      for (let k = 0; k < 6; k++) box(-7286 + k * 1.5, 790 + k * 0.6, unit(HW, HS), 1.6, 0.2, g, g + 1.8, flat(k % 2 ? 0xd9dcdb : 0x8a6a54));
    }

    // ---- the centre's two wings, four storeys and three, white with rows of windows under grey sheet
    for (const [p, storeys, seed] of [[WING_A, 4, 973], [WING_B, 3, 974]] as [P[], number, number][]) {
      prism(p, g - 1, g + storeys * 3.2 + 0.8, { wall: Wall.PLAIN, roof: Roof.METAL, wc: WHITE, rc: SHEET });
      for (let i = 0; i < p.length; i++) { const f = facade(p[i], p[(i + 1) % p.length]); if (f.u[0] < 0.05 || f.l < 4) continue; for (let t = 1.8; t < f.l - 1; t += 3) for (let k = 0; k < storeys; k++) window(f.q(t, 0.12), f.u, 1 + k * 3.2, 2, 1.6, seed + Math.round(t) + k * 7); }
    }
    {
      // the café along the southern wing: a railed terrace under green awnings
      const f = facade([-7248.3, 778.5], [-7227, 792]);
      box(...f.q(f.l / 2, 1.9), f.u, f.l - 1, 3.4, g - 0.5, g + 0.6, flat(0xd9d3c6, 0xc9bfae));
      box(...f.q(f.l / 2, 1.6), f.u, f.l - 2, 3.2, g + 3.2, g + 3.55, flat(GREEN, GREEN, { airy: true }));
      for (let t = 1.2; t < f.l - 1; t += 3.8) rod(f.q(t, 3), g + 0.6, f.q(t, 3), g + 3.2, 0.08, 0xe9ebea);
      for (let t = 0.8; t < f.l - 0.5; t += 1) rod(f.q(t, 3.5), g + 0.6, f.q(t, 3.5), g + 1.5, 0.04, 0xf4f4f0);
      rod(f.q(0.8, 3.5), g + 1.5, f.q(f.l - 0.8, 3.5), g + 1.5, 0.06, 0xf4f4f0);
      const cell = 1 / 6; box(...f.q(f.l - 6, 3.3), f.u, breadth("COSKUN") * cell + 0.8, 0.2, g + 3.55, g + 4.8, flat(0xfbfaf6, 0xfbfaf6, { airy: true, bright: true, sign: { text: "COSKUN", colours: [GREEN], cell, rise: 0.19, left: 0.4, up: 0.15 } }));
    }
    // ---- the taller end: five storeys, the grey-blue board with the name down its front, masts on the roof
    {
      prism(TALL, g - 1, g + 16.5, flat(WHITE, 0xb9bdbf, { roof: Roof.FLAT }));
      const f = facade([-7229, 793], [-7221.5, 799.5]), cell = 1 / 6;
      box(...f.q(f.l / 2, 0.2), f.u, f.l - 0.6, 0.2, g + 5, g + 15.6, flat(0x6f8894, 0x6f8894, { airy: true, bright: true }));
      for (const [text, z] of [["CIRAKLIK", 12.6], ["GENCLIK", 10.6], ["MERKEZI", 8.6]] as [string, number][]) box(...f.q(f.l / 2, 0.34), f.u, f.l - 0.8, 0.1, g + z, g + z + 1.8, flat(0x6f8894, 0x6f8894, { airy: true, bright: true, sign: { text, colours: [0xfbfaf6], cell: cell * 1.2, rise: 0.28, left: (f.l - 0.8 - breadth(text) * cell * 1.2) / 2, up: 0.2 } }));
      const w = facade([-7234, 795.5], [-7229, 793]); for (let k = 1; k < 5; k++) window(w.q(w.l / 2, 0.12), w.u, k * 3.1 + 0.6, 1.4, 1.5, 975 + k);
      for (const [x, y, h] of [[-7229, 801, 4.6], [-7226, 799, 3.4], [-7231, 798, 2.8]]) { rod([x, y], g + 16.5, [x, y], g + 16.5 + h, 0.09, 0x8d9294); box(x, y, [1, 0], 0.5, 0.3, g + 16.5 + h - 1, g + 16.5 + h, flat(0xe9ebea)); }
    }
    // ---- the hall's board on its pole by the avenue
    {
      const q: P = [-7217, 815], u: P = unit([-7224, 810], [-7214, 817]), cell = 1 / 6;
      rod(q, g, q, g + 5.6, 0.18, 0x3f5f86);
      for (const [text, z, ink] of [["AKDENIZ SANAYI", 7.1, 0x2b3138], ["DUGUN SALONU", 5.6, 0x1f7a58]] as [string, number, number][]) box(...q, u, breadth("AKDENIZ SANAYI") * cell + 0.8, 0.3, g + z, g + z + 1.5, flat(0xfbfaf6, 0xfbfaf6, { airy: true, bright: true, sign: { text, colours: [ink], cell, rise: 0.22, left: 0.4, up: 0.2 } }));
    }
    // ---- palms before the doors and along the garden, clipped shrubs, trees by the streets, cars, people on the terrace
    for (const [x, y, h] of [[-7289, 806, 10], [-7284.5, 799, 11], [-7280, 793.5, 8], [-7233, 766, 11], [-7221, 778, 10], [-7215, 806, 9.5], [-7243, 769, 7]]) palm([x, y], h, Math.round(x), 2.5);
    for (const [x, y, r] of [[-7294, 803, 2.6], [-7245, 757, 2.6], [-7239, 762, 3], [-7229, 772, 3.2], [-7222, 786, 2.4], [-7236, 776, 2.2], [-7214, 797, 2.4], [-7218, 826, 3], [-7226, 832, 2.8], [-7232, 836, 2.6], [-7214, 788, 2.2], [-7251, 750, 2.4]]) s.tree([x, y], r, hash(x, 976) < 0.25 ? "pine" : "leaf", Math.round(x * 7));
    for (let k = 0; k < 12; k++) bush(-7246 + k * 2.6, 753.5 + k * 1.6, 0.8, 977 + k);
    car(-7280, 788.5, unit(HW, HS), 981); s.coach(-7272.5, 778.5, unit(HW, HS), 5.5, 0xf8f8f6);
    for (const [x, y] of [[-7220, 823], [-7225, 822]]) car(x, y, [0.8, 0.6], Math.round(x));
    parasol([-7240, 778.5], GREEN, 1.4); crowd(ccw([[-7262, 823], [-7256, 827], [-7246, 810], [-7250, 807]]), 8, 982);
  },
};
