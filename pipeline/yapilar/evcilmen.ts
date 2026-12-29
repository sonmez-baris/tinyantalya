// Muratpaşa's Süleyman Evcilmen sports and exhibition hall: one wide barrel vault of bright orange sheet with a paler ridge over white
// walls, red fascias along its curved gables; a two-storey white annex across the south-western end with the name on blue, the entrance
// wing under its own curved gable to the south-east; lawns, cypresses, the car park to the north and a stone wall with piers round it.
// Plan off the satellite picture of 2026; looks from Street View of January and September 2024 and photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, vault, walk } from "../grid.ts";
import { arc, rect, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

const WHITE = 0xf2f1ec, ORANGE = 0xe86f3c, PALE = 0xf2b262, RED = 0xcc4a34, BLUE = 0x2b4c84, PANE = 0x44586a, STONE = 0xcdbb9f;
/** The hall under its vault: the western, southern, eastern and northern corners. */
const HALL: P[] = ccw([[1164.5, 1824.3], [1204.6, 1805.5], [1232.8, 1865.7], [1192, 1884.4]]);
/** The annex before the south-western end. */
const ANNEX: P[] = ccw([[1169.6, 1816.6], [1202, 1801.4], [1204.4, 1806.5], [1172, 1821.8]]);
/** Along the hall towards the north-east, and out of its long side to the south-east. */
const U: P = [0.425, 0.905], V: P = [0.905, -0.425];
/** The entrance wing: longer across the hall than along it, so that its vault shows its end to the south-east. */
const DOORS: P = [1220.6, 1830.8], WING = rect(DOORS, V, 13, 10.5);
const zone = ccw([[1157.5, 1827], [1191.7, 1789], [1197, 1783], [1206, 1781], [1213.5, 1800], [1242, 1863], [1253.5, 1890], [1254, 1912], [1200, 1917], [1196, 1910], [1182, 1884], [1156, 1831]]);
/** The wall round the plot, broken where one walks or drives in. */
const WALLS: P[][] = [[[1184.5, 1885], [1157.3, 1830.4], [1158.8, 1826.6], [1192.4, 1789]], [[1200.5, 1783], [1205.6, 1782], [1213, 1800], [1224, 1824.6]], [[1229, 1835], [1241.6, 1863], [1253, 1890], [1253.4, 1899]], [[1253.6, 1909], [1253.6, 1911.5], [1200, 1916.4], [1189, 1895]]];

export const evcilmen: Resort = {
  name: "Suleyman Evcilmen Spor Salonu", zone,
  lots: [{ l: [[1204, 1914.5], [1250, 1908.6]], full: 0.85 }, { l: [[1207, 1906], [1246, 1897]], full: 0.8 }],
  palms: [[1175.5, 1813], [1201.5, 1793], [1227, 1840], [1233, 1852]],
  lamps: [[[1196, 1893], [1244, 1884]]],
  tree: (x, y, r, k) => (inside(offset(HALL, 1.5), x, y) || inside(offset(WING, 1), x, y) || inside(offset(ANNEX, 3), x, y) || y > 1896 ? null : r < 1.6 ? "bush" : k < 0.3 ? "cypress" : k < 0.45 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    // the park to the north with its brick paths, the car park beyond it, lawns by the walls
    paint(ccw([[1192, 1887], [1234, 1868], [1246, 1888], [1200, 1897]]), C.LAWN); paint(ccw([[1160, 1824], [1170, 1812], [1190, 1793], [1196, 1797], [1170, 1819], [1166, 1825]]), C.LAWN);
    paint(ccw([[1226, 1838], [1232, 1841], [1244, 1867], [1238, 1868]]), C.LAWN); way([[1196, 1888], [1214, 1884], [1236, 1872], [1242, 1880]], 2.4, C.BRICKS); way([[1210, 1895], [1216, 1876]], 1.8, C.BRICKS);
    paint(ccw([[1198, 1900], [1252, 1892], [1253, 1912], [1201, 1917]]), C.PARKING); way([[1202, 1910], [1251, 1902]], 5, C.TARMAC);
    paint(ccw([[1224, 1825], [1232, 1822], [1240, 1842], [1232, 1846]]), C.BRICKS); way([[1203, 1785], [1199, 1797], [1188, 1808]], 3, C.BRICKS);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn } = s, g = (heightAt(1166, 1824) + heightAt(1204, 1806) + heightAt(1232, 1866) + heightAt(1192, 1884)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the hall: white walls up to the eaves, the orange vault, its paler ridge
    const T = g + 9.4, RISE = 0.2, crest = vault(HALL, T, RISE);
    prism(HALL, g - 1, T, { wall: Wall.PLAIN, roof: Roof.VAULT, wc: WHITE, rc: ORANGE, slope: RISE, bright: true });
    { const a: P = [1184, 1815.5], b: P = [1212.2, 1875.7], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = crest(...m); box(...m, U, Math.hypot(b[0] - a[0], b[1] - a[1]), 6.5, h - 0.4, h + 0.12, plain(PALE)); }
    box(...[1201.5, 1876.5] as P, U, 3, 2.6, crest(1201.5, 1876.5) - 0.5, crest(1201.5, 1876.5) + 0.5, plain(0xe4e8e8, 0xf4f8f8));
    // the red fascia that follows the curve of the gable, and runs along the eaves
    { const e = face(HALL.find(p => p[0] === 1164.5)!, HALL.find(p => p[0] === 1204.6)!); for (let t = 0.6; t < e.l; t += 1.2) { const z = crest(...e.q(t, 0)); box(...e.q(t, 0.3), e.d, 1.3, 0.6, z - 0.5, z + 0.45, plain(RED, 0xe0654a, { bright: true })); }
      // the club's badge high on the gable
      box(...e.q(e.l / 2, 0.2), e.d, 13, 0.2, g + 8.6, g + 12.4, plain(WHITE, WHITE, { bright: true, sign: { text: "MURATPASA", colours: [BLUE], cell: 0.34, rise: 0.5, left: 0.6, up: 0.35 } })); box(...e.q(e.l / 2, 0.35), e.d, 1.6, 0.1, g + 12.5, g + 13.2, plain(ORANGE)); }
    { const e = face(HALL.find(p => p[0] === 1204.6)!, HALL.find(p => p[0] === 1232.8)!);
      box(...e.q(e.l / 2, 0.35), e.d, e.l + 0.6, 0.7, T - 0.55, T + 0.25, plain(RED, 0xe0654a, { bright: true })); box(...e.q(e.l / 2, 0.12), e.d, e.l, 0.24, g + 3.7, g + 4.1, plain(STONE));
      for (let t = 2.6; t < e.l - 1.5; t += 3.6) for (const [z, h] of [[g + 1.2, 1.7], [g + 5.2, 2.2]]) { box(...e.q(t, 0.08), e.d, 2.6, 0.12, z - 0.14, z + h + 0.14, plain(0xffffff)); box(...e.q(t, 0.18), e.d, 2.3, 0.1, z, z + h, plain(PANE, PANE, { neon: hash(Math.round(t), Math.round(z), 4601) < 0.35 ? 0xffd48a : undefined })); box(...e.q(t, 0.26), e.d, 0.12, 0.1, z, z + h, plain(0xffffff)); }
      for (let t = 4.4; t < e.l; t += 7.2) box(...e.q(t, 0.22), e.d, 0.5, 0.44, g - 1, T - 0.5, plain(WHITE, WHITE, { bright: true })); }

    // ---- the annex: two white storeys, a blue board with the name, doors behind a blue railing
    prism(ANNEX, g - 1, g + 7.2, plain(WHITE, 0xc9c8c2, { bright: true })); prism(offset(ANNEX, 0.3), g + 7.2, g + 7.6, plain(0xd9a066, 0xc9c8c2));
    { const e = seen(ANNEX, 20)[0];
      box(...e.q(e.l * 0.63, 0.2), e.d, 24, 0.16, g + 3, g + 6.9, plain(BLUE, BLUE, { bright: true, sign: { text: "SULEYMAN EVCILMEN", colours: [0xffffff], cell: 0.34, rise: 0.56, left: 0.6, up: 0.55 } }));
      for (let t = 2.4; t < e.l * 0.25; t += 3.4) box(...e.q(t, 0.1), e.d, 1.9, 0.12, g + 4.6, g + 6.1, plain(PANE));
      box(...e.q(e.l * 0.58, 0.1), e.d, 1.8, 0.12, g, g + 2.6, plain(0x59636a)); box(...e.q(e.l * 0.2, 0.1), e.d, 3.6, 0.12, g, g + 2.9, plain(0xd9dbd8));
      for (let t = e.l * 0.5; t < e.l * 0.66; t += 0.6) rod(e.q(t, 1.4), g, e.q(t, 1.4), g + 1.3, 0.05, 0x2f5f9e); rod(e.q(e.l * 0.5, 1.4), g + 1.3, e.q(e.l * 0.66, 1.4), g + 1.3, 0.07, 0x2f5f9e); }

    // ---- the entrance wing with its curved gable, the lettering under it, the porch
    { const h = g + 7, k = vault(WING, h, 0.3);
      prism(WING, g - 1, h, { wall: Wall.PLAIN, roof: Roof.VAULT, wc: WHITE, rc: ORANGE, slope: 0.3, bright: true });
      const e = seen(WING, 8).find(f => f.d[1] > 0.5)!;
      for (let t = 0.3; t < e.l; t += 0.8) { const z = k(...e.q(t, 0)); box(...e.q(t, 0.45), e.d, 0.95, 0.9, z - 0.55, z + 0.35, plain(RED, 0xe0654a, { bright: true })); }
      box(...e.q(e.l / 2, 0.3), e.d, e.l - 0.6, 0.2, g + 6.4, g + 8.1, plain(WHITE, WHITE, { bright: true, sign: { text: "SPOR SALONU", colours: [BLUE], cell: 0.22, rise: 0.28, left: 0.9, up: 0.15 } }));
      for (let t = 1.6; t < e.l - 1; t += 2.6) box(...e.q(t, 0.1), e.d, 1.9, 0.12, g, g + 3, plain(PANE, PANE, { neon: 0xffd9a0 }));
      prism(ccw([e.q(1.4, 0), e.q(1.4, 1.8), e.q(e.l - 1.4, 1.8), e.q(e.l - 1.4, 0)]), g + 3.6, g + 4.2, plain(RED, WHITE, { airy: true })); for (const t of [1.8, e.l - 1.8]) rod(e.q(t, 1.6), g, e.q(t, 1.6), g + 3.7, 0.18, WHITE); }

    // ---- the wall with its piers, the sign at the car park, the doorkeeper's cabin, red banners along the north-western walk
    for (const l of WALLS) { walk(l, 1.9, 0.95, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2, 0.3, z - 0.6, z + 1.1, plain(STONE, 0xdfd2bb)); }); walk(l, 4.2, 0, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 0.65, 0.65, z - 0.6, z + 1.65, plain(0xbfa888, 0xe6dcc8)); }); }
    { const q: P = [1249.5, 1903.5], z = heightAt(...q); for (const o of [-2.6, 2.6]) rod([q[0] + o, q[1]], z, [q[0] + o, q[1]], z + 4, 0.12, 0x8d979c); box(...q, [1, 0], 8.4, 0.3, z + 3.4, z + 5.8, plain(0xf6f6f2, 0xf6f6f2, { bright: true, sign: { text: "EVCILMEN", colours: [BLUE], cell: 0.22, rise: 0.26, left: 0.7, up: 0.45 } })); }
    { const q: P = [1249, 1889], z = heightAt(...q); box(...q, U, 3.4, 2.8, z - 0.4, z + 2.8, { wall: Wall.GLASS, wc: 0x9fb0b8, rc: WHITE, floor: 3 }); box(...q, U, 4.2, 3.6, z + 2.8, z + 3.15, plain(WHITE)); }
    for (let k = 0; k < 6; k++) { const q: P = [1170 + k * 2.7, 1857.5 + k * 5.6], z = heightAt(...q); rod(q, z, q, z + 4.4, 0.07, 0xd9dcdb); box(q[0] + 0.3, q[1] + 0.6, U, 0.9, 0.12, z + 1.6, z + 4.3, plain(RED, RED, { airy: true })); }
    for (const q of arc([1221, 1884], 5, 20, 320, 5)) turn(...q, [[heightAt(...q), 0.5], [heightAt(...q) + 0.6, 0.9], [heightAt(...q) + 1.1, 0.2]], 0x4a8a2c);
  },
};
