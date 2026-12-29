// The Opet filling station on 2683. Sokak beside the congress centre: the blue canopy with its orange stripe over three
// islands of pumps, panels on its top; the Full Market shop, a dark grey box with a glazed front and solar panels; the
// second dark hall to the north-east, its roof one field of panels, with its steel gate and the planted wall beside it;
// the red-roofed kiosk, a long cabin, the bays and small white shelter where cars charge.
// Plan off satellite images of 2026; looks from street views of February 2024.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const BLUE = 0x1c5fb0, ORANGE = 0xf08a24, DARK = 0x4b5056, PANE = 0x35506a, WHITE = 0xf2f2ee, BROWN = 0x8a5236, CELL = 0x26344c, STEEL = 0xa9aeb2;
const zone = ccw([[-4071, 1793], [-4058, 1806], [-4011.5, 1851], [-3999.7, 1863], [-3984, 1865], [-3974.5, 1854], [-3977.5, 1846], [-4028, 1776], [-4040, 1771], [-4056, 1778]]);
const CANOPY = ccw([[-4055, 1792], [-4041, 1779.5], [-4023.2, 1802.8], [-4037.2, 1814.5]]);
const SHOP: P[] = [[-4022.3, 1805], [-4011.7, 1820.3], [-4023, 1829.7], [-4035.7, 1812]];
const HALL: P[] = [[-3992.3, 1839], [-3983.7, 1850.3], [-3999.7, 1862], [-4008.7, 1850.7]];

export const opet: Resort = {
  name: "Opet Full Market 2683. Sokak", zone,
  decks: [{ p: zone, out: 3 }],
  lamps: [[[-4010, 1826], [-3994, 1838]], [[-4045, 1815], [-4022, 1836]], [[-4056, 1781], [-4044, 1773]]],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.PAVE);
    // the forecourt's concrete and the green bays for charging
    paint(ccw([[-4060, 1794], [-4040, 1773], [-4029, 1777], [-4008, 1806], [-4030, 1820], [-4042, 1822]]), C.PAVERS);
    for (let k = 0; k < 3; k++) paint(ccw([[-4052 + k * 3.4, 1809.5 + k * 3.2], [-4049.4 + k * 3.4, 1812 + k * 3.2], [-4045.6 + k * 3.4, 1807.5 + k * 3.2], [-4048.2 + k * 3.4, 1805 + k * 3.2]]), C.LAWN);
    way([[-4061, 1795], [-4050, 1806], [-4030, 1830], [-4013, 1848]], 2.2, C.ASPHALT);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, car, palm, person, coach, turn } = s, g = heightAt(-4022, 1815);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const facade = (a: P, b: P) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u, l, q: (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] }; };
    const panels = (a: P, b: P, c: P, z: number, rows: number, cols: number) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = unit(b, c), d = Math.hypot(c[0] - b[0], c[1] - b[1]);
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const t = ((j + 0.5) / cols) * l, w = ((i + 0.5) / rows) * d; box(a[0] + u[0] * t + v[0] * w, a[1] + u[1] * t + v[1] * w, u, l / cols - 0.35, d / rows - 0.5, z, z + 0.28, flat(0x6b7684, CELL)); }
    };

    // ---- the canopy: the faceted blue band over an orange line on white posts, a strip of panels along its top
    {
      prism(CANOPY, g + 5.2, g + 5.45, flat(ORANGE, ORANGE, { airy: true }));
      prism(CANOPY, g + 5.45, g + 7.4, flat(BLUE, 0xc9cdd0, { airy: true }));
      const f = facade([-4041, 1779.5], [-4023.2, 1802.8]), w = facade([-4055, 1792], [-4041, 1779.5]);
      // the fascia's lit edge at night
      for (const e of [f, w]) box(...e.q(e.l / 2, 0.08), e.u, e.l, 0.12, g + 5.45, g + 5.8, flat(BLUE, BLUE, { airy: true, neon: 0x5fa0f0 }));
      for (let k = 0; k < 5; k++) for (const [d, w] of [[-3.2, 5.2], [-9.2, 5.2], [-15, 4.6]]) box(...f.q(3 + k * 5.6, d), f.u, 2.2, w, g + 7.4, g + 7.6, flat(0x6b7684, CELL));
      const cell = 2 / 6;
      for (const e of [f, w]) box(...e.q(e.l / 2, 0.2), e.u, breadth("OPET") * cell + 1, 0.2, g + 5.5, g + 7.8, flat(BLUE, BLUE, { airy: true, bright: true, sign: { text: "OPET", colours: [0xfbfaf6], cell, rise: 0.33, left: 0.5, up: 0.25 } }));
      // three islands, a post through each between two pumps, the boards of the fuels on the posts
      for (let k = 0; k < 3; k++) {
        const c: P = f.q(5 + k * 9.5, -8.6);
        box(...c, f.u, 6.4, 1.3, g, g + 0.25, flat(0xd9d6ce));
        for (const d of [-2.2, 2.2]) { const q: P = [c[0] + f.u[0] * d, c[1] + f.u[1] * d]; box(...q, f.u, 0.9, 0.7, g + 0.25, g + 1.9, flat(WHITE, BLUE)); box(q[0] + f.u[1] * 0.4, q[1] - f.u[0] * 0.4, f.u, 0.7, 0.1, g + 1, g + 1.6, flat(0x1d2730, 0x1d2730, { airy: true, neon: 0x9fd4ff })); }
        box(...c, f.u, 0.55, 0.55, g, g + 5.3, flat(WHITE));
        box(c[0] - f.u[0] * 3, c[1] - f.u[1] * 3, f.u, 0.3, 0.3, g, g + 1, flat(ORANGE));
        box(c[0] + f.u[1] * 0.34, c[1] - f.u[0] * 0.34, f.u, 0.9, 0.14, g + 2.2, g + 4.9, flat(k === 1 ? BLUE : ORANGE, k === 1 ? BLUE : ORANGE, { airy: true }));
      }
      for (const [t, d] of [[0.8, -0.8], [f.l - 0.8, -0.8], [0.8, -16.6], [f.l - 0.8, -16.6]]) rod(f.q(t, d), g, f.q(t, d), g + 5.3, 0.2, WHITE);
      const night = 0xfff2cf;
      for (let k = 0; k < 4; k++) for (const d of [-3, -12]) box(...f.q(3 + k * 7.5, d), f.u, 1.4, 0.7, g + 5.05, g + 5.2, flat(WHITE, WHITE, { airy: true, neon: night }));
      // cars at the pumps, the flags of the firm by the street, the price totem
      for (const [t, d, k] of [[4, -5.4, 1], [15, -11.8, 2], [23, -5.4, 3]]) car(...f.q(t, d), f.u, k * 997);
      for (let k = 0; k < 3; k++) { const q = f.q(f.l + 1 + k * 1.3, -0.6); rod(q, g, q, g + 6.2, 0.07, STEEL); box(q[0] + f.u[0] * 0.45, q[1] + f.u[1] * 0.45, f.u, 0.8, 0.1, g + 2.6, g + 6, flat(k === 1 ? ORANGE : 0xf7f7f3, k === 1 ? ORANGE : BLUE, { airy: true })); }
      const t: P = [-4034, 1774.5], cell2 = 1.1 / 6;
      box(...t, [1, 0], 1.6, 0.5, g, g + 8, flat(BLUE));
      box(t[0], t[1], [1, 0], breadth("OPET") * cell2 + 0.6, 0.6, g + 8, g + 9.5, flat(BLUE, ORANGE, { airy: true, bright: true, sign: { text: "OPET", colours: [0xfbfaf6], cell: cell2, rise: 0.22, left: 0.3, up: 0.2 } }));
      for (const [z, c] of [[5.6, ORANGE], [4, 0xf7f7f3], [2.4, ORANGE]]) box(t[0], t[1] - 0.3, [1, 0], 1.3, 0.1, g + z, g + z + 1.1, flat(c, c, { airy: true, neon: 0xffd48a }));
    }
    // ---- the shop: dark grey panels, the glazed upper front behind the brown band with its name, panels on the roof
    {
      prism(ccw(SHOP), g - 1, g + 7.4, flat(DARK, 0x8c9094, { roof: Roof.FLAT }));
      const se = facade(SHOP[0], SHOP[1]), sw = facade(SHOP[3], SHOP[0]);
      box(...se.q(se.l / 2, 0.14), se.u, se.l - 1.2, 0.2, g + 4.3, g + 6.9, flat(PANE, PANE, { airy: true, neon: 0xffe2a8 }));
      for (let t = 1.2; t < se.l - 0.8; t += 1.5) box(...se.q(t, 0.27), se.u, 0.1, 0.1, g + 4.3, g + 6.9, flat(0x9aa4ab, 0x9aa4ab, { airy: true }));
      box(...se.q(se.l / 2, 0.14), se.u, se.l - 1.2, 0.2, g, g + 3, flat(PANE, PANE, { airy: true, neon: 0xffd48a }));
      box(...se.q(se.l / 2, 0.8), se.u, se.l - 0.6, 1.5, g + 3.1, g + 4.3, flat(BROWN, BROWN, { airy: true }));
      const cell = 1.6 / 6; box(...se.q(se.l / 2, 1.62), se.u, breadth("FULLMARKET") * cell + 0.6, 0.12, g + 3.1, g + 4.8, flat(BROWN, BROWN, { airy: true, bright: true, sign: { text: "FULLMARKET", colours: [0xfbfaf6], cell, rise: 0.27, left: 0.3, up: 0.1 } }));
      box(...sw.q(sw.l - 3.5, 0.14), sw.u, 5.6, 0.2, g + 4.3, g + 7, flat(PANE, PANE, { airy: true, neon: 0xffe2a8 }));
      for (let t = 2; t < sw.l - 7; t += 2.6) box(...sw.q(t, 0.12), sw.u, 0.7, 0.16, g + 5, g + 6, flat(PANE, PANE, { airy: true }));
      box(...se.q(se.l - 1.4, 1), se.u, 1.4, 0.12, g + 0.6, g + 2.8, flat(0xd8363a, 0xd8363a, { airy: true }));
      panels([-4019.6, 1815.6], [-4013, 1821], [-4022, 1828.5], g + 7.6, 5, 4);
      box(-4029, 1814.5, se.u, 1.6, 2.2, g + 7.4, g + 8.2, flat(0xd5d8da, 0xc4c8ca));
    }
    // ---- the north-eastern hall with its field of panels, the slit windows, the low dark annex, the gate and the wall
    {
      prism(ccw(HALL), g - 1, g + 7.6, flat(DARK, 0x8f9397, { roof: Roof.FLAT }));
      panels([-3992.9, 1841], [-3985.6, 1850.5], [-3998.6, 1860], g + 7.7, 6, 5);
      for (let i = 0; i < 2; i++) { const f = facade(i ? HALL[3] : HALL[0], i ? HALL[0] : HALL[1]); for (let t = 2; t < f.l - 1; t += 3) { box(...f.q(t, 0.1), f.u, 0.6, 0.12, g + 4.6, g + 6, flat(PANE, PANE, { airy: true, neon: hash(t, i, 998) > 0.6 ? 0xffd48a : undefined })); if (i === 0) box(...f.q(t, 0.1), f.u, 0.6, 0.12, g + 1.4, g + 2.6, flat(PANE, PANE, { airy: true })); } }
      prism(ccw([[-4012.5, 1854.5], [-4008.7, 1850.7], [-4000.5, 1861], [-4003.5, 1862.5]]), g - 1, g + 3.6, flat(0x5a5f65, 0x3f444a, { roof: Roof.FLAT }));
      const gate = facade([-3983.7, 1850.3], [-3979, 1854.5]);
      for (let t = 0; t <= gate.l; t += 0.5) rod(gate.q(t, 0), g, gate.q(t, 0), g + 3.6, 0.05, STEEL);
      rod(gate.q(0, 0), g + 3.6, gate.q(gate.l, 0), g + 3.6, 0.08, STEEL); rod(gate.q(0, 0), g + 1.8, gate.q(gate.l, 0), g + 1.8, 0.08, STEEL);
      const w = facade([-3979, 1854.5], [-3976.5, 1855.5]); box(...w.q(w.l / 2, 0), w.u, w.l, 0.5, g - 0.3, g + 1.8, flat(0x9a6450, 0x6f8a4a));
      for (const [x, y] of [[-3981, 1858.5], [-3984.5, 1861.5], [-3979, 1855.8], [-3988, 1862]]) s.tree([x, y], 2, "cypress", Math.round(x * 3));
    }
    // ---- the kiosk under its red roof, the long cabin, the planters by the street, the shelter for charging
    {
      prism(ccw([[-4025.4, 1835.6], [-4021.6, 1839.6], [-4016.4, 1835], [-4020.2, 1831]]), g - 1, g + 3, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.35, wc: 0xd9d2c2, rc: 0xa3404a });
      prism(ccw([[-4037.6, 1825], [-4030.4, 1835], [-4027.8, 1833], [-4035, 1823]]), g - 1, g + 2.8, flat(0xd8d9d5, 0xe8e9e5, { roof: Roof.FLAT }));
      prism(ccw([[-4069, 1796.5], [-4059.5, 1806], [-4056.5, 1803], [-4066, 1793.5]]), g + 3, g + 3.3, flat(WHITE, 0xf4f4f0, { airy: true }));
      for (const [x, y] of [[-4066.5, 1795.5], [-4059, 1803]]) rod([x, y], g, [x, y], g + 3, 0.1, STEEL);
      for (const [x, y] of [[-4050.5, 1813], [-4047, 1816.2], [-4043.6, 1819.4]]) { box(x - 1.2, y + 1.2, [0.7, 0.7], 0.5, 0.35, g, g + 1.4, flat(WHITE, 0x2f8a52, { neon: 0x67d989 })); }
      car(-4048.6, 1809, [-0.68, 0.73], 999); car(-4041.8, 1815.4, [-0.68, 0.73], 1002);
      for (let k = 0; k < 4; k++) { const t = 2 + k * 3.4, q: P = [-4009.6 + 0.59 * t, 1819 + 0.81 * t]; box(...q, [0.59, 0.81], 1.6, 0.6, g, g + 0.55, flat(WHITE)); turn(...q, [[g + 0.55, 0.5], [g + 0.95, 0.55], [g + 1.2, 0.1]], 0x4f8a3e); }
      palm([-4032, 1823.5], 9, 1003, 2.6); palm([-4006, 1853.5], 8, 1004, 2.4);
      coach(-4003, 1833, [0.77, 0.64], 7, 0xf8f8f6); car(-4008, 1840, [0.77, 0.64], 1005);
      for (const [x, y] of [[-4015.5, 1810], [-4013, 1816], [-4038, 1797]]) person(x, y, Math.round(x + y));
    }
  },
};
