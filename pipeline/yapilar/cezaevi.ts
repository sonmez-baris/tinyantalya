// Antalya's E-type prison (Kapalı ve Açık Ceza İnfaz Kurumu) off the Düden stream: five two-storey ward blocks side by
// side under gabled roofs of red tile, between them rows of small walled exercise yards crossed by one roofed corridor,
// all inside a high wall with watch cabins; the white administration house under hip roofs by the blue-fronted gate, the
// workshops under white sheet, the sun panels, the greenhouses and the vegetable beds of the open prison round it.
// Plan off satellite images of 2026; looks from photographs of the gate and of prisons of the same type.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { rect, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const CREAM = 0xece5d6, PLINTH = 0xc99a86, TILE = 0xc0684a, CONC = 0xbdb7aa, CAP = 0xe4e0d6, BAR = 0x36424c, SHEET = 0xdcddd8, BLUE = 0x23397a;
/** Across the ward blocks (east, a shade south) and along them (north). */
const U: P = [0.998, -0.062], V: P = [0.062, 0.998];
/** A point `x` metres east of the wards' south-western corner and `y` up the blocks from it. */
const at = (x: number, y: number): P => [-7737 + U[0] * x + V[0] * y, 1724.5 + U[1] * x + V[1] * y];
/** The ward blocks: how far east they begin and how wide they are; the first is the double roof of the administration wing. */
const WARDS = [[0, 19], [33, 19], [64, 18], [94, 18], [123, 19]], LONG = 66;
/** The yards between them, subdivided into cells. */
const YARDS = [[19, 33], [52, 64], [82, 94], [112, 123]];
const zone = ccw([[-7772, 1662], [-7508, 1636], [-7509, 1780], [-7576, 1880], [-7611, 1870], [-7636, 1847], [-7677, 1813], [-7702, 1808], [-7724, 1808], [-7740, 1809], [-7772, 1806]]);
/** The wall round the closed prison, from its north-western corner. */
const RING: P[] = [[-7718, 1801.5], [-7590, 1794], [-7591, 1709], [-7718, 1716]];
/** Sheds and houses round it: outline, height, roof colour, whether the roof is gabled. */
const SHEDS: [P[], number, number, boolean][] = [
  [ccw([[-7576.5, 1745.6], [-7560.5, 1745], [-7559.5, 1798], [-7577, 1797.5]]), 6, SHEET, false],
  [ccw([[-7577, 1797.5], [-7559.5, 1786], [-7541.6, 1797], [-7550.4, 1813]]), 6, SHEET, false],
  [ccw([[-7535, 1790], [-7519, 1800], [-7509, 1784], [-7510, 1756], [-7516, 1757]]), 6, SHEET, false],
  [ccw([[-7582, 1695], [-7549.6, 1694], [-7549, 1713], [-7581.5, 1714]]), 5, SHEET, true],
  [ccw([[-7648.5, 1675], [-7624, 1673], [-7623.5, 1684], [-7636, 1685], [-7635.5, 1693], [-7648, 1694]]), 4.2, 0xe9ebea, false],
  [ccw([[-7752, 1665], [-7720, 1660], [-7719, 1669], [-7751, 1674]]), 3.6, TILE, true],
  [ccw([[-7765, 1706], [-7749, 1703], [-7747, 1711], [-7763, 1714]]), 3.4, TILE, true],
  [ccw([[-7571, 1808], [-7562, 1802], [-7556, 1811], [-7565, 1817]]), 4, SHEET, true],
  [ccw([[-7709, 1665], [-7699, 1664], [-7698.5, 1668], [-7708.5, 1669]]), 3, TILE, true],
  [ccw([[-7526, 1727], [-7510, 1726], [-7509.5, 1702.5], [-7519, 1703.5], [-7519.5, 1715]]), 4, SHEET, false],
];
/** The long low barracks in the north-east, along the drive. */
const STRIPS: [P, P, number][] = [[[-7596, 1845], [-7575, 1818], 5.5], [[-7589, 1852], [-7569, 1826], 4.5], [[-7575, 1864], [-7553, 1838], 4.5], [[-7667, 1824], [-7643, 1844], 7]];
const HOUSE: P[] = ccw([[-7769, 1791], [-7743, 1790], [-7743, 1804], [-7756, 1804.5], [-7756, 1809], [-7769, 1809]]);
const HOTHOUSES: P[][] = [ccw([[-7584, 1661], [-7523.5, 1654], [-7522, 1669], [-7582.5, 1676]]), ccw([[-7585, 1645], [-7525, 1638.5], [-7523.5, 1653], [-7583.5, 1660]])];
const GLASS: P[] = ccw([[-7691, 1654], [-7665, 1651.5], [-7661, 1694], [-7687, 1696.5]]);
const PANELS: P[] = ccw([[-7640, 1835], [-7627, 1851], [-7596, 1812], [-7611, 1803]]);
const CROPS: P[][] = [ccw([[-7661, 1650], [-7592, 1643], [-7591, 1672], [-7660, 1678]]), ccw([[-7588, 1677], [-7540, 1672], [-7539, 1682], [-7587, 1687]]), ccw([[-7589, 1634], [-7525, 1628], [-7524, 1636], [-7588, 1643]])];
const ROOFED: P[][] = [ccw([at(-2, -2), at(144, -2), at(144, 68), at(-2, 68)]), ...SHEDS.map(q => q[0]), HOUSE, ...HOTHOUSES, GLASS, PANELS];

export const cezaevi: Resort = {
  name: "Antalya E Tipi Cezaevi", zone,
  decks: [{ p: ccw([[-7738, 1706], [-7588, 1698], [-7588, 1800], [-7738, 1808]]), out: 5 }],
  lots: [{ l: [[-7753, 1727], [-7751, 1786]], full: 0.35 }],
  lamps: [[[-7716, 1798], [-7594, 1791]], [[-7715, 1712], [-7594, 1706]], [[-7752, 1722], [-7749, 1790]]],
  tree: (x, y, r, k) => (ROOFED.some(p => inside(p, x, y)) || inside(RING, x, y) || CROPS.some(p => inside(p, x, y)) ? null : k < 0.3 ? "pine" : k < 0.4 ? "cypress" : r < 1.3 ? "citrus" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.GARDEN);
    paint(RING, C.CONCRETE);
    // yards of the workshops, the parade ground with its pitch lines, the drives
    paint(ccw([[-7589, 1712], [-7577, 1714], [-7576, 1800], [-7589, 1800]]), C.CONCRETE);
    paint(ccw([[-7560, 1746], [-7512, 1750], [-7522, 1790], [-7560, 1797]]), C.CONCRETE);
    paint(ccw([[-7684, 1800], [-7638, 1798], [-7606, 1800], [-7641, 1846], [-7672, 1815]]), C.PAVE);
    for (const l of [[[-7666, 1800], [-7640, 1799], [-7641, 1812], [-7667, 1813], [-7666, 1800]], [[-7653.5, 1800], [-7654, 1812]]] as P[][]) way(l, 0.3, C.LINE);
    way([[-7590, 1802], [-7560, 1826], [-7536, 1822], [-7510, 1786]], 7, C.CONCRETE); way([[-7590, 1870], [-7553, 1826], [-7540, 1815]], 6, C.CONCRETE); way([[-7731, 1810], [-7731, 1798], [-7746, 1796], [-7747, 1716], [-7720, 1708], [-7596, 1700]], 6, C.ASPHALT);
    paint(ccw([[-7756, 1720], [-7738.5, 1719], [-7738.5, 1794], [-7755, 1795]]), C.ASPHALT);
    paint(ccw([[-7748, 1743], [-7740, 1743], [-7740, 1763], [-7748, 1763]]), C.HARD); ring([[-7748, 1743], [-7740, 1743], [-7740, 1763], [-7748, 1763]], 0.25, C.LINE);
    // the vegetable garden and the yards of bare earth between the glasshouses
    for (const p of CROPS) paint(p, C.BEDS);
    paint(ccw([[-7662, 1668], [-7600, 1662], [-7598, 1699], [-7660, 1703]]), C.SOIL, o => o !== C.BEDS && o !== C.ASPHALT);
    paint(PANELS, C.GRAVEL);
    for (const p of HOTHOUSES) ring(offset(p, 1), 1.2, C.SOIL);
    for (const [a, b] of YARDS) paint(ccw([at(a, 0), at(b, 0), at(b, LONG), at(a, LONG)]), C.SLATE);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, bush, crowd, car, flags, turn, add } = s, g = heightAt(...at(70, 30));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A gabled roof on white walls: its ridge from `a` to `b`, `w` wide, the eaves at `h`, rising by `rise`. */
    const gable = (a: P, b: P, w: number, h: number, rise: number, z = g, wc = CREAM, rc = TILE) => {
      const u = unit(a, b), n: P = [u[1], -u[0]], k = rise / (w / 2), c = n[0] * a[0] + n[1] * a[1];
      for (const e of [-1, 1]) {
        const p = ccw([a, b, [b[0] + n[0] * e * w / 2, b[1] + n[1] * e * w / 2], [a[0] + n[0] * e * w / 2, a[1] + n[1] * e * w / 2]]);
        prism(p, z - 2, z + h + rise, { wall: Wall.PLAIN, roof: Roof.SEAM, wc, rc, plane: [-e * k * n[0], -e * k * n[1], z + h + rise + e * k * c] });
      }
    };
    /** Barred windows on a wall from `a` to `b` that faces the reader, `floors` rows from `z` up. */
    const bars = (a: P, b: P, z: number, floors: number, step = 3.2) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((l - 1.2) / step); if (u[0] < 0.05) return;
      for (let k = 0; k < n; k++) { const t = l / 2 + (k - (n - 1) / 2) * step; for (let f = 0; f < floors; f++) { const lit = hash(k, f, Math.round(a[0])); box(a[0] + u[0] * t + u[1] * 0.12, a[1] + u[1] * t - u[0] * 0.12, u, 1.2, 0.16, z + f * 3, z + f * 3 + 1.2, flat(BAR, CAP, { airy: true, neon: lit > 0.7 ? 0xffd48a : undefined })); } }
    };

    // ---- the ward blocks, their southern gable ends with rows of barred windows, a pink plinth; vents along the ridges
    for (const [i, [x, w]] of WARDS.entries()) {
      if (i) gable(at(x + w / 2, 0), at(x + w / 2, LONG), w, 7, 2.6); else for (const e of [w / 4, (3 * w) / 4]) gable(at(e, 0), at(e, LONG), w / 2, 7.4, 1.8);
      bars(at(x, 0), at(x + w, 0), g + 1.4, 2); box(...at(x + w / 2, -0.15), U, w, 0.2, g - 1, g + 0.8, flat(PLINTH, PLINTH, { airy: true }));
      for (let y = 8; y < LONG - 4; y += 11) box(...at(x + w * (i ? 0.72 : 0.62), y), U, 2.4, 0.5, g + 8.4, g + 9.2, flat(0x6d5a52, 0x8a6a5a, { airy: true }));
    }
    // ---- the yards: high walls round little cells, two abreast
    for (const [a, b] of YARDS) {
      const wall = (p: P, q: P) => { const u = unit(p, q); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, u, Math.hypot(q[0] - p[0], q[1] - p[1]), 0.45, g - 0.5, g + 4.2, flat(CONC, CAP)); };
      wall(at((a + b) / 2, 0.3), at((a + b) / 2, LONG - 0.3)); wall(at(a, 0.3), at(b, 0.3)); wall(at(a, LONG - 0.3), at(b, LONG - 0.3));
      for (let y = 7.3; y < LONG - 4; y += 7.3) wall(at(a, y), at(b, y));
    }
    // ---- the corridor that crosses the yards, its roof of tile; the little pyramid and the flat white roof in the first yard
    for (let i = 0; i < 4; i++) { const [a, b] = YARDS[i]; gable(at(a - 0.5, 34.5 - i * 1.4), at(b + 0.5, 34.5 - i * 1.4), 6.4, 5.6, 1.5); bars(at(a, 31.3 - i * 1.4), at(b, 31.3 - i * 1.4), g + 1.6, 1, 3); }
    gable(at(19, 61), at(33, 61), 8, 6, 1.8); gable(at(19, 4), at(33, 4), 6, 5, 1.4); bars(at(19, 1), at(33, 1), g + 1.4, 1);
    prism(rect(at(24, 59), U, 7, 7), g + 6, g + 7.4, { roof: Roof.HIP, slope: 0.7, wc: CREAM, rc: TILE });
    box(...at(23, 27), U, 7.5, 8, g - 0.5, g + 4.6, flat(CREAM, 0xe9ebea));
    // ---- the wall round it all, rails of wire on top, watch cabins on their corners and midways
    walk([...RING, RING[0]], 4, 0, (x, y, dx, dy) => { box(x + dx * 2, y + dy * 2, [dx, dy], 4.05, 0.7, g - 1, g + 5.6, flat(0xc9c3b6, CAP)); rod([x, y], g + 5.6, [x, y], g + 6.5, 0.05, 0x6d757b); rod([x, y], g + 6.4, [x + dx * 4, y + dy * 4], g + 6.4, 0.05, 0x6d757b); });
    for (const q of [RING[0], RING[1], RING[2], RING[3], [-7676, 1799], [-7622, 1795.8], [-7650, 1712.3], [-7685, 1714]] as P[]) {
      for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e, q[1] + f], g, [q[0] + e, q[1] + f], g + 7.4, 0.14, 0x8a8f92);
      box(...q, U, 3, 3, g + 7.4, g + 9.4, { wall: Wall.GLASS, wc: 0x5a7482, rc: CAP, floor: 3 });
      box(...q, U, 3.8, 3.8, g + 9.4, g + 9.7, flat(0x6d6a66, 0x8a8682));
    }
    // ---- the administration house, red hip roofs on white walls, and the gate with its blue gable over the drive
    { const z = heightAt(-7756, 1797); prism(HOUSE, z - 1, z + 7, { roof: Roof.HIP, slope: 0.4, wc: CREAM, rc: TILE }); bars([-7769, 1791], [-7743, 1790], z + 1.3, 2, 2.9); box(-7756, 1790, [1, -0.04], 26, 0.2, z - 1, z + 0.8, flat(PLINTH, PLINTH, { airy: true })); }
    {
      const q: P = [-7731, 1803], u: P = [0.995, -0.1], z = heightAt(...q), n: P = [-u[1], u[0]], name = "E TIPI CEZAEVI", top = "ADALET BAKANLIGI", cell = 1 / 6;
      for (const e of [-5.4, 5.4]) for (const f of [-2, 2]) box(q[0] + u[0] * e + n[0] * f, q[1] + u[1] * e + n[1] * f, u, 1.1, 1.1, z - 0.5, z + 5.2, { wall: Wall.STONE, wc: 0xdccbaa, rc: CAP });
      box(...q, u, 13.4, 5.6, z + 5.2, z + 5.8, flat(0xe9dcc0, 0x3c5090));
      for (const [text, up, l] of [[name, 5.8, 13.4], [top, 7.4, 11]] as [string, number, number][]) box(q[0] - n[0] * 2.6, q[1] - n[1] * 2.6, u, l, 0.4, z + up, z + up + 1.6, flat(BLUE, 0x3c5090, { airy: true, bright: true, sign: { text, colours: [0xf8f8f4], cell, rise: 0.24, left: (l - breadth(text) * cell) / 2, up: 0.2 } }));
      flags([[-7741, 1800], [-7740, 1795]], 2, [0xd23a2a]);
    }
    // ---- workshops and houses round the walls; panels on the two roofs that carry them
    for (const [p, h, rc, pitched] of SHEDS) { const z = heightAt(...p[0]); if (pitched) prism(p, z - 1, z + h, { roof: Roof.HIP, slope: 0.28, wc: CREAM, rc }); else prism(p, z - 1, z + h, { roof: Roof.METAL, wc: 0xd7d4cc, rc }); bars(p[0], p[1], z + 1.2, 1, 4); }
    for (const [a, b, w] of STRIPS) gable(a, b, w, 3.2, 0.9, heightAt(...a), 0xe3ddd0, SHEET);
    for (const p of [ccw([[-7550, 1802], [-7538, 1819], [-7527, 1812], [-7539, 1795]]), ccw([[-7548, 1696], [-7539, 1695], [-7538.5, 1712], [-7547.5, 1713]])]) { const z = heightAt(...p[0]); prism(p, z - 1, z + 4, flat(0xd7d4cc, 0xb9bec1)); s.solar(p, z + 4, [1, 0], 3); }
    { const z = heightAt(-7620, 1828); s.solar(PANELS, z, [0.64, -0.77], 3.4); }
    // the vegetables in their rows
    for (const [i, p] of CROPS.entries()) { const [x0, x1] = [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0]))], [y0, y1] = [Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))]; for (let x = x0 + 1; x < x1; x += 2.6) for (let y = y0 + 1; y < y1; y += 1.5) if (inside(p, x, y)) add({ k: "tree", x, y, b: heightAt(x, y), r: 0.7, h: 0.9, kind: "bush", seed: i + Math.round(x * 7 + y) }); }
    // ---- greenhouses under dark netting, the glass one in rows of ridges, the water tank and the pylon by the wall
    for (const p of HOTHOUSES) { const z = heightAt(...p[0]); prism(p, z - 1, z + 2.4, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.3, wc: 0x6f7579, rc: 0x767d82 }); }
    { const z = heightAt(-7676, 1674); prism(GLASS, z - 1, z + 3, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: 0x9fb6bc, rc: 0xc9d8dc, floor: 3 }); }
    { const q: P = [-7731, 1682], z = heightAt(...q); turn(...q, [[z, 1.3], [z + 1, 1.3]], 0xb9bec1); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e * 1.6, q[1] + f * 1.6], z, [q[0] + e * 0.4, q[1] + f * 0.4], z + 14, 0.14, 0x8a8f92); for (let h = 2; h < 14; h += 2.4) rod([q[0] - 1.4 + h * 0.07, q[1] - 1.4 + h * 0.07], z + h, [q[0] + 1.4 - h * 0.07, q[1] - 1.4 + h * 0.07], z + h, 0.06, 0x8a8f92); }
    // ---- cars at the entrance, rubbish and pallets behind the wards, people in a few yards, the outer fence by the road
    for (const [x, y] of [[-7741, 1797], [-7741, 1735], [-7564, 1766], [-7549, 1757]]) car(x, y, [0.06, 1], Math.round(x + y));
    for (let k = 0; k < 24; k++) { const q: P = [-7590 + hash(k, 51) * 10, 1716 + hash(k, 52) * 70]; add({ k: "tree", x: q[0], y: q[1], b: heightAt(...q), r: 0.5, h: 0.6, kind: "bush", seed: k }); }
    for (const [a, b] of YARDS) crowd(ccw([at(a + 0.6, 1), at(b - 0.6, 1), at(b - 0.6, LONG - 1), at(a + 0.6, LONG - 1)]), 9, 3710 + a);
    walk([[-7771, 1663], [-7640, 1650], [-7509, 1637]], 3, 0, (x, y, dx, dy) => { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 2.4, 0.07, 0x6d757b); rod([x, y], z + 2.3, [x + dx * 3, y + dy * 3], z + 2.3, 0.05, 0x6d757b); rod([x, y], z + 1.2, [x + dx * 3, y + dy * 3], z + 1.2, 0.05, 0x6d757b); });
    for (let k = 0; k < 22; k++) bush(-7716 + k * 5.6, 1704.5 - k * 0.33, 1.3, 3800 + k);
  },
};
