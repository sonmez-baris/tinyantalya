// Mevlana Kavşağı, three storeys of road: Evliya Çelebi and Mevlana Caddesi pass below the ground, a junction lies on it, and
// Adnan Menderes Bulvarı crosses over both on a curved viaduct with walled ramps. In local metres off satellite images, the
// buildings round it as they look from the street.
import { builder, type Kit } from "./build.ts";
import type { Bed } from "./cells.ts";
import { type Deck, hider } from "./flyover.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y, TH, TW } from "./geo.ts";
import { area, clamp, disc, hash, inside, lengthOf, smooth, thick, walk } from "./grid.ts";
import { C, type Known, Roof, Tex, Wall } from "./shapes.ts";
import type { Wide } from "./bulvar.ts";

const HERE = () => GX < 340 && GX + SPAN_X > -400 && GY < 1980 && GY + SPAN_Y > 1300;
const at = (l: P[], s: number): P => { let left = Math.max(0, s); for (let i = 1; ; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (left <= d || i === l.length - 1) return [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d]; left -= d; } };
const even = (l: P[], n: number) => { const long = lengthOf(l); return Array.from({ length: n + 1 }, (_, i) => at(l, (long * i) / n)); };
/** A line `o` metres to the left of another, both evenly divided. */
const beside = (l: P[], o: number) => l.map((q, i): P => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / d) * o, q[1] + ((b[0] - a[0]) / d) * o]; });
const soften = (l: P[], k = 3) => { for (; k; k--) l = [l[0], ...l.slice(0, -1).flatMap((a, i): P[] => { const b = l[i + 1]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), l.at(-1)!]; return l; };

// ---- the viaduct ------------------------------------------------------------------------------------------
/** The middle of it from the south-west to the north, ramps and all; where its ramps start, where the open spans begin and end, and how high it is. */
const OVER = even(beside(soften([[-214, 1388], [-202.9, 1400], [-192.9, 1410], [-179.4, 1425.4], [-164.3, 1441.4], [-145.7, 1465], [-125.7, 1487.9], [-106.4, 1510.7], [-86.5, 1532.8], [-64.3, 1557.6], [-47.7, 1579.2], [-31.1, 1604.7], [-17.5, 1630.3], [-7.8, 1659.6], [1.1, 1695.7], [6.4, 1720], [12.1, 1750], [17.1, 1778], [19.7, 1808], [18.9, 1832], [16.8, 1857], [12.6, 1881], [7.3, 1905]]), -0.9), 560);
const along = (x: number, y: number) => { let best = 1e9, s = 0; OVER.forEach((q, i) => { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) { best = d; s = i; } }); return { s: (s / (OVER.length - 1)) * LONG, d: Math.sqrt(best) }; };
const LONG = lengthOf(OVER), [FROM, TO] = [along(-168, 1437).s, along(19.6, 1812).s], OPEN = [along(-84, 1535).s, along(3.5, 1708).s], HIGH = 7.2, HALF = 8.7;
const up = (s: number) => HIGH * smooth(FROM, FROM + 150, s) * (1 - smooth(TO - 145, TO, s));
/** OpenStreetMap's ways on it, out along the right and back. */
const OUT = new Set([985617464, 651883831, 651883830]), BACK = new Set([1201888898, 651883832, 985617465]);
export const onViaduct = (id: number) => OUT.has(id) || BACK.has(id);

/** A road on the viaduct on its real line: the points the map has near it move over to it. */
export function viaductRoad(id: number, p: P[]): P[] {
  const near = p.map(q => { const v = along(...q); return v.d < 13 && v.s > 3 && v.s < LONG - 3 ? v.s : -1; }), a = near.findIndex(s => s >= 0), b = near.findLastIndex(s => s >= 0);
  if (a < 0) return p;
  const s0 = a > 0 ? (near[a] < LONG / 2 ? 3 : LONG - 3) : near[a], s1 = b < p.length - 1 ? (near[b] < LONG / 2 ? 3 : LONG - 3) : near[b], lane = beside(OVER, OUT.has(id) ? -4.35 : 4.35), n = Math.max(2, Math.ceil(Math.abs(s1 - s0) / 3)), k = lengthOf(lane) / LONG;
  return [...p.slice(0, a), ...Array.from({ length: n + 1 }, (_, i) => at(lane, (s0 + ((s1 - s0) * i) / n) * k)), ...p.slice(b + 1)];
}

/** The slip roads and turns of the junction on the ground, down the middle of the lanes they really have. */
export const LINKS: Record<number, P[]> = {
  738570709: [[215, 1494], [186, 1518.6], [150, 1540.6], [124, 1555], [100, 1569.4], [71, 1584.8], [46, 1597.2], [34, 1603.6], [22, 1609.6], [8, 1613.2], [-4, 1613.2], [-14, 1612.4], [-18, 1611.4]],
  739496499: [[31, 1574.5], [45, 1568.6], [70, 1555], [100, 1537.8], [130, 1523], [155, 1508], [204, 1481]],
  85426918: [[-93, 1502], [-66, 1526], [-44, 1544], [-30, 1554.5], [-19.5, 1562], [-7, 1570], [6, 1575], [20, 1577], [31, 1574.5]],
  985617463: [[-93, 1502], [-72, 1524], [-57, 1542], [-47.5, 1556.4], [-36.5, 1570], [-30, 1580], [-27.5, 1587]],
  85426557: [[-27.5, 1587], [-26, 1594], [-25.6, 1600], [-26.4, 1605], [-28, 1609]], 985617466: [[-27.5, 1587], [-30, 1593], [-36, 1596.6], [-44, 1598.4], [-50, 1597.5]],
  739496505: [[-28, 1609], [-36, 1607], [-43, 1603.6], [-50, 1597.5], [-58.5, 1588], [-67.5, 1577], [-79, 1562]],
  85426919: [[-79, 1562], [-97.5, 1543.5], [-107, 1532.7], [-117.8, 1520.3], [-137.5, 1497], [-157.4, 1473.4], [-175, 1450.4], [-191, 1430], [-210, 1407]],
  655243957: [[-142, 1606], [-140, 1591], [-136, 1582], [-128, 1573.5], [-120, 1562], [-112.5, 1549.5], [-107.5, 1539], [-107, 1532.7]],
  985617467: [[-96, 1608.8], [-86.5, 1603.7], [-80.4, 1598.2], [-77, 1592], [-75, 1585.5], [-74.4, 1578], [-76, 1570], [-79, 1562]],
  85424371: [[-299, 1591], [-277, 1591], [-222, 1597.8], [-195, 1599.8], [-170, 1603.3], [-147, 1606], [-130, 1607.8], [-113, 1608.8], [-96, 1608.8], [-73, 1605.8], [-62, 1607], [-50, 1610.2], [-39, 1612.4], [-28, 1614]],
  739496504: [[-28, 1614], [-34, 1619.4], [-40, 1623.4], [-47.5, 1627.4], [-58, 1630.8], [-70, 1632.6], [-85, 1634], [-104, 1635.6], [-130, 1635.4], [-153, 1632.8], [-176, 1629.4], [-200, 1625.2], [-224, 1621], [-280, 1613], [-301, 1606]],
  651883835: [[-16.3, 1681], [-24.4, 1665.4], [-34, 1655.6], [-46, 1649.4], [-58, 1645], [-79, 1641.6], [-104, 1638.6], [-130, 1635.4]],
  85426917: [[6, 1859], [6.2, 1834], [5.4, 1804], [3.8, 1780], [1, 1760], [-2.5, 1741], [-7, 1723], [-10.5, 1705], [-16.3, 1681], [-21.4, 1660], [-25.6, 1645], [-27, 1641], [-28.4, 1635], [-26.6, 1629], [-24, 1623], [-21, 1617]],
  1497151900: [[-27, 1641], [-24, 1636], [-20, 1632], [-13, 1631], [-5, 1634.5]], 739496508: [[-21, 1617], [-15.8, 1622], [-11, 1628], [-5, 1634.5]],
  739496506: [[-5, 1634.5], [3, 1646], [7.4, 1659], [10.5, 1672], [14.3, 1690], [18.7, 1710], [23.3, 1728], [28.7, 1751], [32.6, 1774], [34.6, 1796], [34, 1815], [31.6, 1838], [27.6, 1856], [22, 1870]],
  85426916: [[46, 1597.2], [33.4, 1607.6], [24, 1617.4], [17.8, 1627], [13.7, 1636], [12, 1645], [11, 1656], [10.5, 1672]],
  985617468: [[-18, 1611.4], [-14.5, 1605.6], [-10.4, 1601.4], [-4.4, 1595.6], [3, 1589.6], [12, 1583.6], [22, 1578.4], [31, 1574.5]],
};

/** Lifts the ground under the viaduct and its ramps, straight up at the edges. */
export function liftViaduct(ter: Float32Array) {
  if (!HERE()) return;
  const was = ter.slice(), covered = new Uint8Array(TW * TH), line = even(OVER, Math.ceil(LONG * 2)), cell = (x: number, y: number) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix < 0 || iy < 0 || ix >= TW || iy >= TH ? -1 : iy * TW + ix; };
  const base = line.map(([x, y]) => was[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)]), level = (s: number) => { const i = clamp(Math.round(s * 2), 0, base.length - 1), a = Math.max(0, i - 50), b = Math.min(base.length, i + 51); let sum = 0; for (let k = a; k < b; k++) sum += base[k]; return sum / (b - a) + up(s); };
  walk(OVER, 0.5, 0, (x, y, dx, dy, s) => {
    if (up(s) < 0.05) return;
    const h = level(s);
    for (let o = -HALF + 0.4; o <= HALF - 0.3; o += 0.5) { const j = cell(x - dy * o, y + dx * o); if (j < 0) continue; ter[j] = h; if (s > OPEN[0] && s < OPEN[1]) covered[j] = 1; }
  });
  const open: P[] = []; walk(OVER, 1, OPEN[0], (x, y, _dx, _dy, s) => { if (s <= OPEN[1]) open.push([x, y]); });
  const deck: Deck = { p: open, half: HALF, high: s => level(OPEN[0] + s) };
  const hidden = hider(covered, ter);
  return { deck, /** Under the deck or its girders. */ below: (x: number, y: number) => { if (hidden(x, y)) return true; const j = cell(x, y), v = along(x, y); return j >= 0 && v.d < HALF + 1.8 && v.s > OPEN[0] && v.s < OPEN[1] && ter[j] < level(v.s) - 2; }, decked: (x: number, y: number) => { const j = cell(x, y); return j >= 0 && covered[j] === 1; }, /** Is this spot of a road up on it? */ up: (x: number, y: number) => { const v = along(x, y); return v.d < HALF && up(v.s) > 0.05; } };
}

// ---- the roads below --------------------------------------------------------------------------------------
/** Each way down from its tunnel's mouth: its northern wall, the middle, and the southern wall. */
const WEST = [[[-70, 1627.7], [-79, 1628.4], [-104.5, 1629.9], [-132, 1629.4], [-160, 1627], [-187, 1623.4], [-219, 1618.4]], [[-70.6, 1619.6], [-99.4, 1621.6], [-130, 1620.4], [-161.4, 1615.9], [-190, 1611.2], [-219, 1607]], [[-71.3, 1611], [-99.4, 1613], [-130, 1612], [-147, 1610.6], [-173, 1607.6], [-193, 1604], [-219, 1599.2]]] as P[][];
const EAST = [[[18.6, 1602.6], [42.9, 1591.4], [71.4, 1577], [100, 1562], [128.6, 1546.4], [161, 1527]], [[17, 1595.9], [47, 1581.4], [85.7, 1559.3], [121.4, 1540], [155, 1522]], [[14.3, 1589.3], [35.7, 1579.3], [71.4, 1559.3], [100, 1543.6], [128.6, 1529.3], [150, 1517.6]]] as P[][];
const DOWN = [WEST, EAST].map(w => w.map(l => even(soften(l, 2), 60))), DEEP = 5.6, RAMP = [150, 158];
const mix = (a: P[], b: P[], t: number) => a.map((q, i): P => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t]);
const sunk = (k: number, s: number) => DEEP * (1 - smooth(0, RAMP[k], s));
/** The tunnels, and the ways down to them: [which, its northern half, towards the tunnel]. */
const TUNNELS = new Set([85424372, 85426562, 1127984950, 1127984951]), WAYS: Record<number, [number, boolean, boolean]> = { 1320402250: [0, true, false], 1320402251: [0, false, true], 985617461: [1, false, false], 985617462: [1, true, true] };
export const isBelow = (id: number) => TUNNELS.has(id) || id in WAYS;
export function belowRoad(id: number, p: P[]): Wide {
  const [k, north, into] = WAYS[id], [t, m, b] = DOWN[k], [o, i] = north ? [t, m] : [b, m], turn = (l: P[]) => into ? [...l].reverse() : l;
  const lane = (f: number) => { const l = turn(mix(o, i, f)); return into ? [p[0], ...l] : [...l, p.at(-1)!]; };
  return { p: lane(0.5), width: 6.6, tracks: [lane(0.3), lane(0.72)] };
}
export const belowBeds = (): Bed[] => HERE() ? DOWN.flatMap(([t, , b], k) => {   // in short pieces, each as wide as it is there
  const line = mix(t, b, 0.5), out: Bed[] = [];
  for (let i = 0, from = 0; i + 4 < line.length; i += 4) { const piece = line.slice(i, i + 6), at0 = from; out.push({ line: piece, half: Math.max(...piece.map((_, j) => Math.hypot(t[i + j][0] - b[i + j][0], t[i + j][1] - b[i + j][1]))) / 2 + 0.8, long: lengthOf(piece), depth: s => sunk(k, at0 + s) }); from += lengthOf(line.slice(i, i + 5)); }
  return out;
}) : [];
export const belowMouths = () => HERE() ? DOWN.map(([t, , b]) => { const [x, y] = [(t[0][0] + b[0][0]) / 2, (t[0][1] + b[0][1]) / 2], l = Math.hypot(t[0][0] - b[0][0], t[0][1] - b[0][1]), k = t[1][0] < t[0][0] ? -1 : 1; return { x, y, dx: (k * (t[0][1] - b[0][1])) / l, dy: (-k * (t[0][0] - b[0][0])) / l, width: l }; }) : [];

// ---- the junction between them ----------------------------------------------------------------------------
/** Everything that is road, kerb to kerb. */
const ROADWAY: P[] = [[-238, 1623.6], [-207, 1628.6], [-175.7, 1632.9], [-152.9, 1637], [-130, 1641.6], [-104.5, 1643.6], [-79, 1647.5], [-58.6, 1651], [-42, 1657], [-29.2, 1666.6], [-21.4, 1680], [-15.7, 1705.7], [-11.4, 1722.9], [-6.4, 1741.4], [-2.9, 1760], [-0.7, 1780], [0.7, 1803], [1, 1836], [-0.5, 1866], [-2.9, 1912], [20.9, 1910], [27, 1875], [31.6, 1861], [37, 1836], [41.4, 1796], [40, 1774], [36.4, 1751], [30, 1728.6], [24.3, 1710], [20, 1690], [16.7, 1672], [16, 1655], [16, 1640], [20.5, 1626.4], [34.5, 1612.4], [48.6, 1602], [71, 1591.5], [100, 1575.7], [124, 1560], [150, 1547], [178.6, 1531], [200, 1518.6], [207, 1470], [193, 1480], [164, 1498.6], [135.7, 1517], [100, 1534], [68.6, 1553], [47, 1564], [28.6, 1571], [21, 1573], [1, 1568], [-16, 1560], [-41, 1539.5], [-62.9, 1523], [-73, 1515], [-88, 1500], [-108, 1476], [-146, 1434], [-163, 1417], [-176, 1406], [-197, 1388], [-206, 1379], [-222, 1398], [-203, 1417], [-184, 1437], [-174, 1459], [-161, 1473], [-141, 1498.6], [-125.7, 1517], [-115.7, 1527], [-105.7, 1541], [-97, 1551], [-88, 1561], [-80.5, 1573], [-77.7, 1580], [-79, 1588], [-82.8, 1596], [-89.2, 1601.6], [-98, 1605.4], [-113.4, 1606.7], [-130, 1605.4], [-170, 1603], [-218.6, 1595.7], [-238, 1593.4]];
/** Islands of lawn with a yellow kerb; the last one is the little park with its walks. */
const ISLANDS: P[][] = [
  [[-71.3, 1636], [-58.6, 1637.9], [-42, 1648.1], [-25.4, 1657.7], [-28, 1646.6], [-33.7, 1636], [-40.3, 1627.1], [-47.1, 1630.9], [-58.6, 1634.7]],
  [[-57.9, 1626.4], [-53.5, 1625.8], [-47.1, 1623.2], [-44.5, 1620.1], [-48.4, 1615.6], [-58.6, 1612.7]],
  [[-80.3, 1602.4], [-68.8, 1601.9], [-58.6, 1603.2], [-51.2, 1604.7], [-61.1, 1592], [-71.1, 1579.9], [-72, 1585], [-73.9, 1592], [-77.1, 1598.4]],
  [[-12.9, 1616.5], [-5.6, 1630.9], [7.4, 1645.6], [11.6, 1635.4], [19, 1617.8], [10.3, 1617.8], [-2.4, 1617.8]],
  [[-9.1, 1606], [-2.4, 1608.2], [9, 1607], [5.5, 1599.6], [3.7, 1593.3], [-4.4, 1600.3]],
  [[-25.2, 1590.7], [-19.3, 1601.9], [-12, 1598.4], [-4.4, 1590.7], [8.4, 1580.5], [-10.1, 1574.1], [-24.1, 1565.2], [-45.6, 1550.9], [-29.2, 1571.6], [-26, 1581.8]],
  [[18, 1650.4], [28.2, 1648.1], [34.5, 1639.8], [41.6, 1632.8], [51.1, 1625.2], [61.3, 1611.8], [61.6, 1599.4], [41.6, 1605.8], [25, 1623.9], [16, 1637.9]],
];
/** Brick over the tunnels' mouths, the garden round the pool, and the pavements along the outer kerbs. */
const APRONS: P[][] = [[[-70, 1628.6], [-66.4, 1628.4], [-67.6, 1611], [-71.4, 1610]], [[13.4, 1605.2], [19.4, 1605.4], [15, 1588.6], [11, 1589.4], [12.4, 1598]]];
const GARDEN: P[] = [[-133, 1604], [-113.4, 1603.6], [-99, 1602.4], [-90.6, 1598.6], [-84.8, 1592.8], [-81.6, 1585], [-81, 1578.4], [-84.4, 1571], [-91.6, 1561], [-101, 1549.6], [-108, 1551], [-118, 1570], [-127, 1588]];
const WALKS: [P[], number][] = [[ROADWAY.slice(0, 20), 2.3], [ROADWAY.slice(24, 31), 2], [ROADWAY.slice(34, 41), 1.8], [ROADWAY.slice(43, 57), 1.7], [ROADWAY.slice(63, 81), 2.2]];
const DASHES: P[][] = [[[-215, 1622.8], [-160, 1631.6], [-130, 1635.4], [-100, 1636.8], [-80, 1638.4]], [[-200, 1599.6], [-150, 1606.6], [-110, 1609.4]], [[24, 1607.4], [48, 1596.4], [76, 1582.2], [104, 1567.6], [150, 1541]], [[45, 1570.4], [72, 1555.4], [104, 1537.8], [145, 1515.4]], [[-150, 1476.4], [-119, 1514.6], [-99, 1537.6], [-83.4, 1556]], [[-6.6, 1690], [-0.6, 1716], [4, 1742], [7.4, 1770]], [[21.6, 1700], [27.4, 1726], [31.6, 1752], [34.6, 1778]]];
/** Zebra crossings: [x, y, the way cars go (radians), how wide the road is]. */
const ZEBRAS = [[-43.4, 1624.2, -0.9, 8], [-46.6, 1613.4, 0.35, 6.4], [-74.4, 1581.6, 1.6, 5.4], [-7, 1612.6, 0.05, 8.6], [15.8, 1631.4, 2.2, 6.4], [-12.4, 1571.8, 0.75, 6.6]];
const CONIFERS: number[][] = [[-47.1, 1647.9], [-44.8, 1645.3], [-42.0, 1643.0], [-38.8, 1640.2], [-36.0, 1638.5], [-48.4, 1636.4], [-45.8, 1633.8], [-43.0, 1631.8], [-54.1, 1621.3], [-52.2, 1618.5], [0.1, 1634.1], [2.9, 1635.4], [5.2, 1631.3], [8.4, 1627.7], [3.9, 1623.2], [-20.1, 1596.8], [-17.5, 1591.7], [-22.2, 1590.5], [-14.3, 1586.6], [-25.2, 1585.4], [-8.8, 1587.9], [-11.4, 1579.0], [-17.5, 1577.7], [-68.8, 1600.7], [-63.7, 1598.1], [-60.5, 1596.2], [-73.9, 1591.7], [-122.3, 1598.4], [-118.5, 1585.0], [-112.1, 1571.6]];
const LEAFY: number[][] = [[-5.3, 1623.6, 3.2], [-57.0, 1602.8, 1.8], [-69.8, 1592.0, 3], [-25.4, 1573.1, 2.6], [32.0, 1637.9, 3.6], [39.4, 1634.1, 4.2], [47.3, 1631.3, 4.6], [31.7, 1617.2, 3.4], [17.7, 1637.7, 1.8], [39.4, 1611.1, 2.6], [57.5, 1608.6, 3.2], [23.1, 1628.3, 1.7], [15.4, 1647.9, 2.2], [-124.3, 1595.8, 3.4], [-127.4, 1590.1, 2.6], [-113.4, 1568.8, 3.8], [-108.1, 1564.6, 3.2], [-103.5, 1556.5, 3], [-98.1, 1557.3, 3.2], [-105.0, 1549.6, 2.6], [7.8, 1564.9, 3.8], [14.1, 1571.6, 3.4], [-2.4, 1568.8, 3.6], [2.7, 1562.4, 3.4], [10.3, 1557.3, 4], [18.0, 1542.0, 4.4], [24.6, 1535.6, 3.8], [30.1, 1531.4, 3.6], [5.5, 1545.8, 3.2], [-4.7, 1550.9, 3.4], [-8.2, 1557.6, 2.6], [37.1, 1528.2, 3]];
const PARK = ISLANDS.length - 1, SOFT = (o: number) => o !== C.ASPHALT && o !== C.LINE && o !== C.PORTAL;
/** The school's yard with its courts, the garden behind it, and lots where a building came down. */
const YARD: P[] = [[-6, 1545], [24, 1541], [67, 1513], [56, 1483], [44, 1470], [20, 1456], [4, 1446], [-10, 1461], [-29, 1485], [-42, 1497], [-2, 1529]], COURTS: P[] = [[-20.7, 1481.4], [-12.7, 1488.6], [-4.6, 1496], [-8.2, 1468.4], [-1, 1475.4], [7.9, 1482]];
const GROVE: P[] = [[-70.7, 1460], [-58, 1471], [-40, 1494], [-30, 1484], [-20.7, 1463], [-49, 1444]], RUBBLE: P[][] = [[[171, 1584], [211, 1565.7], [191, 1521], [151, 1545.7]], [[74, 1474], [87.7, 1488], [105.5, 1473], [95, 1462]]], PIT: P[] = [[-275, 1587], [-215.7, 1591.4], [-217, 1562], [-267, 1553.6]];
/** Whether everything that grows or stands here is drawn below. */
export const mevlana = (x: number, y: number) => HERE() && x > -245 && x < 212 && y > 1376 && y < 1914 && (inside(ROADWAY, x, y) || inside(GARDEN, x, y) || inside(ISLANDS[PARK], x, y) || inside(YARD, x, y) || inside(PIT, x, y) || RUBBLE.some(p => inside(p, x, y)) || WALKS.some(([l, w]) => l.some((a, i) => { const b = l[i + 1]; if (!b) return false; const ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1); return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t) < w * 2; })));

export function mevlanaGround(paint: Kit["paint"]) {
  if (!HERE()) return;
  const stroke = (l: P[], w: number, c: number, only?: (o: number) => boolean) => { for (const q of thick(l, w, false)) paint(q, c, only); };
  const dash = (l: P[], on: number, gap: number, w = 0.32) => walk(l, on + gap, 2, (x, y, dx, dy) => stroke([[x, y], [x + dx * on, y + dy * on]], w, C.LINE, o => o === C.ASPHALT));
  const kerb = (l: P[], only = SOFT) => { let k = 0; walk(l, 1, 0, (x, y, dx, dy) => { k++; stroke([[x - dx * 0.5, y - dy * 0.5], [x + dx * 0.5, y + dy * 0.5]], 0.4, k & 1 ? C.AMBER : C.RIM, only); }); };
  paint(YARD, C.PAVERS); for (const [x, y] of COURTS) { const sq = (r: number): P[] => [0, 1, 2, 3].map(k => [x + Math.cos(0.68 + (k * Math.PI) / 2) * r, y + Math.sin(0.68 + (k * Math.PI) / 2) * r]); paint(sq(4.2), C.CLAY); for (const r of [disc(x, y, 1.9, 20)]) stroke([...r, r[0]], 0.3, C.LINE); }
  paint(GROVE, C.LAWN); for (const p of RUBBLE) paint(p, C.LOOSE); paint(PIT, C.LOOSE);
  for (const [l, w] of WALKS) stroke(l, w * 2, C.BRICKS, o => o !== C.PATH && o !== C.ASPHALT);
  paint(ROADWAY, C.ASPHALT);
  kerb(ROADWAY.slice(0, 20)); kerb(ROADWAY.slice(20, 41)); kerb(ROADWAY.slice(43, 59)); kerb(ROADWAY.slice(63));
  // the pool stays as the map has it, in a garden with a brick circle
  const wet = (o: number) => o !== C.WATER && o !== C.RIM;
  paint(GARDEN, C.LAWN, wet); paint(disc(-113.2, 1578, 4, 24), C.BRICKS, wet); stroke([[-113, 1581], [-119, 1590], [-125, 1600]], 1.6, C.BRICKS, wet); stroke([[-111, 1574.6], [-105, 1562], [-103, 1553]], 1.6, C.BRICKS, wet);
  ISLANDS.forEach((p, i) => { paint(p, C.LAWN, i === PARK ? o => o !== C.PATH : undefined); kerb([...p, p[0]], () => true); });
  for (const l of [[[17.4, 1644], [27, 1629.6], [36.6, 1619.4], [44, 1611]], [[24, 1649], [27, 1629.6]], [[36.6, 1619.4], [50, 1617.4], [60, 1606]], [[36.6, 1619.4], [32, 1636]]] as P[][]) stroke(l, 1.5, C.BRICKS, o => o === C.LAWN);
  for (const p of APRONS) { paint(p, C.BRICKS); kerb([...p, p[0]], () => true); }
  // the two ways down
  for (const [t, m, b] of DOWN) {
    for (let i = 0; i + 1 < t.length; i++) paint([t[i], t[i + 1], b[i + 1], b[i]], C.ASPHALT);
    stroke(m, 0.9, C.PAVERS); for (const o of [-0.75, 0.75]) stroke(beside(m, o), 0.26, C.LINE);
    dash(mix(t, m, 0.5), 4.6, 7.4); dash(mix(b, m, 0.5), 4.6, 7.4);
    const k = t[1][0] < t[0][0] ? 1 : -1; stroke([[t[0][0] + k * 0.6, t[0][1]], [b[0][0] + k * 0.6, b[0][1]]], 2, C.PORTAL);
  }
  for (const l of DASHES) dash(l, 3.4, 4.6);
  for (const [x, y, a, w] of ZEBRAS) { const u: P = [Math.cos(a), Math.sin(a)]; for (let o = -w / 2 + 0.5; o < w / 2; o += 1.1) stroke([[x - u[1] * o - u[0] * 1.7, y + u[0] * o - u[1] * 1.7], [x - u[1] * o + u[0] * 1.7, y + u[0] * o + u[1] * 1.7]], 0.58, C.LINE, o => o === C.ASPHALT); }
  for (let k = 0; k < 7; k++) { const x = -48.4 + k * 1.5, y = 1541.4 + k * 1.9; stroke([[x, y], [x + 1.4 + k * 0.12, y - 0.4 + k * 0.1]], 0.36, C.LINE, o => o === C.ASPHALT); }
  // the viaduct over it all
  const part = (a: number, b: number) => OVER.filter((_, i) => { const s = (i / (OVER.length - 1)) * LONG; return s >= a && s <= b; });
  for (const q of thick(part(FROM + 2, TO - 2), HALF * 2, false)) paint(q, C.PAVERS); for (const o of [-4.35, 4.35]) stroke(beside(OVER, o), 7.4, C.ASPHALT);
  stroke(part(12, FROM - 6), 1.6, C.LAWN); stroke(part(FROM - 8, TO + 14), 1.1, C.PAVERS); OVER.forEach((q, i) => { const s = (i / (OVER.length - 1)) * LONG; if (s > TO + 12 && s < LONG - 1) paint(disc(...q, 0.7 + 1.5 * smooth(TO + 12, TO + 40, s), 14), C.LAWN); });
  for (const e of [-1, 1]) { stroke(beside(part(FROM - 4, TO + 4), e * 7.7), 0.28, C.LINE); stroke(beside(part(0, TO + 8), e * 1.05), 0.28, C.LINE); }
  for (const o of [-4.35, 4.35]) dash(beside(OVER, o), 4.6, 7.4); for (const o of [-8.1, 8.1]) { dash(beside(part(0, FROM - 6), o), 4.6, 7.4); dash(beside(part(0, FROM - 6), o * 1.42), 4.6, 7.4); dash(beside(part(TO + 8, LONG), o), 4.6, 7.4); }
}

// ---- what stands round it ---------------------------------------------------------------------------------
/** Outlines on the map of what isn't there any more, or stands differently. */
export const REPLACED_MEVLANA = [469035842, 908440, 908441, 432156890, 659864417, 659864418, 908439, 908429, 723802301];
const look = (floors: number, wall: number, wc: number, rc: number, more: Partial<Known> = {}): Known => ({ floors, wall, wc, rc, roof: Roof.FLAT, ...more });
/** Buildings the map leaves out, traced round their roofs. */
const TRACED: [P[], Known][] = [
  // along the boulevard to the south-west, wall to wall
  [[[-160, 1481.4], [-147, 1500], [-165.7, 1510], [-178.6, 1494]], look(6, Wall.RIBBON, 0xd3d9dc, 0xe4e2dc)], [[[-146.8, 1500.2], [-134.2, 1514.8], [-152.6, 1524.8], [-165.4, 1510.2]], look(6, Wall.BALCONY, 0xe9d9bd, 0x9a6a58)],
  [[[-134, 1515], [-122.2, 1528.8], [-137.2, 1540.8], [-152.4, 1525]], look(7, Wall.FLATS, 0xe2b678, 0xd9d2c6)], [[[-122, 1529], [-113, 1539], [-125.7, 1554], [-137, 1541]], look(7, Wall.BALCONY, 0xf2ebe0, 0xcfc8be)],
  [[[-207, 1545.7], [-199, 1555.7], [-165, 1536], [-178.6, 1520.7]], look(5, Wall.RIBBON, 0xece8e0, 0xe0d6c4)],
  // Kızılırmak Caddesi, its western side
  [[[-44, 1703], [-23.6, 1697], [-27.9, 1684], [-45.7, 1691.4]], look(7, Wall.FLATS, 0xecc9a8, 0xd9d2c6)], [[[-38.6, 1732.9], [-12.9, 1731], [-22.9, 1704.4], [-41, 1710]], look(7, Wall.BALCONY, 0xf2f2f0, 0xe6e2da)],
  [[[-22.9, 1756.6], [-10.4, 1755.7], [-13, 1739.6], [-26, 1743]], look(7, Wall.BALCONY, 0xe6dcc6, 0xdcd6ca)], [[[-5, 1781.6], [-10.4, 1760], [-26, 1771]], look(6, Wall.BALCONY, 0xe9dfc8, 0xdcd6ca)],
  [[[-9.5, 1810], [-2.9, 1795], [-19, 1780.7], [-32.7, 1795]], look(7, Wall.FLATS, 0xe3dac4, 0xe6e0d4)], [[[-23.8, 1853], [-11.3, 1854.8], [-6.8, 1836], [-21, 1835]], look(7, Wall.BALCONY, 0xf0e4d4, 0xe6e0d4)],
  [[[-47, 1753], [-35.5, 1761], [-31, 1745], [-38, 1744]], look(4, Wall.FLATS, 0xcfc6ba, 0x9a7a6a)], [[[-81, 1822.7], [-65.7, 1822.7], [-64, 1806], [-70, 1801.5], [-80, 1812]], look(6, Wall.FLATS, 0xe6d6c4, 0x93665a)],
  [[[-126.8, 1726.6], [-109, 1740], [-98, 1727.5], [-116, 1714]], look(5, Wall.FLATS, 0xe9e2d4, 0xe8e8e4)],
  // its eastern side, and behind it
  [[[34.4, 1732.6], [50, 1730.6], [50, 1717], [34, 1718.6]], look(5, Wall.RIBBON, 0xf2f2ee, 0xe8e0cc)], [[[50.2, 1730.6], [64.5, 1729], [64.5, 1717], [50.2, 1717]], look(1, Wall.PLAIN, 0xe3dccc, 0xe0d6c2)],
  [[[49.5, 1862.9], [60, 1870], [72.7, 1868], [70, 1856.6], [55.7, 1849.5]], look(7, Wall.BALCONY, 0xefe9dc, 0xe4ddcf)], [[[63.8, 1837.9], [75, 1848.6], [87.5, 1846], [82.5, 1832.5], [68, 1827]], look(7, Wall.BALCONY, 0xefe9dc, 0xe4ddcf)],
  [[[114.6, 1779], [125, 1785], [137, 1775], [121.8, 1765.5]], look(4, Wall.FLATS, 0xe6dccb, 0xd9d2c6)], [[[123.6, 1763], [138, 1771], [144, 1759], [125, 1747.7]], look(4, Wall.FLATS, 0xded6ca, 0xcfc8be)],
  [[[127.9, 1697], [144.8, 1705], [152, 1692.7], [135.9, 1681]], look(4, Wall.FLATS, 0xe9e2d4, 0xe0d8ca)], [[[125, 1652.5], [143, 1661.4], [151, 1650], [133, 1636.4]], look(2, Wall.PLAIN, 0xf0eee8, 0xf6f6f4)],
  [[[154.6, 1643.6], [186.8, 1659.6], [195.7, 1636.4], [170.7, 1616.8]], look(3, Wall.RIBBON, 0xe3e3df, 0x8d9195)], [[[145.7, 1636], [153, 1638.4], [168, 1615.4], [158, 1611.6]], look(3, Wall.FLATS, 0xe3dccf, 0xd9d2c6)],
  [[[116, 1628], [130, 1635.6], [144.6, 1613], [130, 1607]], look(1, Wall.PLAIN, 0xc9bfb0, 0xc9b7a6, { roof: Roof.METAL })], [[[147.5, 1584.6], [161.8, 1595], [172.5, 1588], [160.9, 1570.6]], look(2, Wall.PLAIN, 0xd9d9d5, 0xa3a9ad, { roof: Roof.METAL })],
];
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
export const tracedMevlana = () => HERE() ? TRACED.map(([p], i) => ({ p: ccw(p), t: { building: "yes" } as Record<string, string>, id: 995000 + i })) : [];
const BLUE = 0x9ccbe9, CORAL = 0xe0917c;
/** How those on the map look, and how many storeys they really have. */
export const KNOWN_MEVLANA: Record<number, Known> = {
  ...Object.fromEntries(TRACED.map(([, k], i) => [995000 + i, k])),
  469035844: look(7, Wall.BALCONY, 0xeadbc4, 0xd9d2c6), 469035846: look(7, Wall.FLATS, CORAL, 0xd6cec2), 658465407: look(7, Wall.FLATS, 0xe39c84, 0x9b6a5c), 658465409: look(7, Wall.RIBBON, 0xeec0ae, 0xe6dfd2),
  658465402: look(6, Wall.RIBBON, BLUE, 0xe6dfd0), 658465403: look(6, Wall.RIBBON, 0xc2dcec, 0xe6dfd0), 658465404: look(6, Wall.RIBBON, BLUE, 0xa87a6a), 908427: look(6, Wall.RIBBON, 0xc2dcec, 0xe3dccd), 908424: look(6, Wall.RIBBON, BLUE, 0xe3dccd), 908426: look(6, Wall.RIBBON, 0xdbe6ec, 0xe3dccd),
  908438: look(2, Wall.PLAIN, 0xdcd3c6, 0x8f6c60), 908437: look(7, Wall.BALCONY, 0xd9d0c2, 0x8f959a), 908436: look(6, Wall.BALCONY, 0xe0d4c4, 0x93665a), 658465405: look(5, Wall.GLASS, 0xf2f2ee, 0x9aa0a4), 655243960: look(6, Wall.RIBBON, 0xdcdcf0, 0xdcd4c6), 658465411: look(6, Wall.FLATS, 0xefe6d8, 0xb07a68),
  658465412: look(7, Wall.FLATS, 0xefe2ce, 0x9b5a50), 658465410: look(5, Wall.RIBBON, 0xf0f2f4, 0xe6dfd2), 655243965: look(7, Wall.BALCONY, 0xcfd2d4, 0xdcd6ca), 658465413: look(6, Wall.BALCONY, 0xe6dfd0, 0xdcd6ca),
  655243956: look(5, Wall.GLASS, 0xe6e2d8, 0x8f969b), 432156861: look(4, Wall.SCHOOL, 0xdd8270, 0xa8664c, { roof: Roof.HIP, slope: 0.22, floor: 3.4 }), 432156883: look(4, Wall.SCHOOL, 0xdd8270, 0xb26d50, { roof: Roof.HIP, slope: 0.22, floor: 3.4 }), 432156871: look(2, Wall.PLAIN, 0xe9e2d2, 0xe6dcc4, { floor: 4 }), 908434: look(2, Wall.PLAIN, 0xe6e3dc, 0xe9e9e5, { roof: Roof.METAL, floor: 4 }),
};

interface Hand extends Kit { classAt(x: number, y: number): number; clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void }
export function mevlanaShapes(kit: Hand) {
  if (!HERE()) return;
  const { add, box, heightAt, clear, person } = kit, { prism, foundations, crane, foot } = builder(kit), rod = (a: P, h0: number, b: P, h1: number, r: number, c: number) => add({ k: "limb", from: [...a, h0], to: [...b, h1], r0: r, r1: r, c, airy: true, dark: true });
  // the ramps: walls of fluted concrete, climbing plants on them, rails on top all the way over
  const RAIL = 0x7f878c;
  walk(OVER, 2.5, FROM + 2, (x, y, dx, dy, s) => {
    if (s > TO - 2 || up(s) < 0.3) return;
    const h = heightAt(x, y), open = s > OPEN[0] - 1 && s < OPEN[1] + 1, u: P = [dx, dy];
    for (const e of [-1, 1]) {
      const spot = (o: number, a = 0): P => [x - dy * e * o + dx * a, y + dx * e * o + dy * a], low = heightAt(...spot(HALF + 2.4));
      if (!open && h - low > 0.25) {
        box(...spot(HALF + 0.35), u, 2.8, 1.3, low - 0.6, h + 0.8, { wc: Math.round(s / 2.5) % 3 ? 0xdccfb6 : 0xcdbfa4, rc: 0xf0e6d2 });
        const v = hash(Math.round(s * 3), e + 5);
        if (v < 0.72) add({ k: "tree", x: spot(HALF + 1.5)[0], y: spot(HALF + 1.5)[1], b: low, r: 0.8 + v * 0.7, h: Math.min(3.4, 0.8 + (h - low) * (0.25 + v * 0.5)), kind: "bush", seed: Math.round(s * 5) + e });
      }
      if (open) {   // the girder, what is dark under it, and the piers
        box(...spot(HALF + 0.55), u, 2.9, 1.5, h - 1.7, h + 0.8, { wc: 0xdcd6ca, rc: 0xf0ece2 });
        box(...spot(HALF + 0.35), u, 2.9, 1.1, low + 1.5, h - 1.6, { wc: 0x343b41, rc: 0x343b41 }); box(...spot(HALF + 0.35), u, 2.9, 1.1, low - 0.4, low + 1.5, { wc: 0x565e65, rc: 0x565e65 });
        if (Math.abs(((s - OPEN[0]) % 34) - 17) < 1.25) box(...spot(HALF + 0.75), u, 2.3, 1, low - 0.4, h - 1.6, { wc: 0xcfc8ba, rc: 0xcfc8ba });
      }
      const top = h + 0.8, o = HALF + 0.5;
      rod(spot(o), top, spot(o), top + 0.75, 0.08, RAIL); for (const t of [0.4, 0.75]) rod(spot(o, -1.25), top + t, spot(o, 1.25), top + t, 0.08, RAIL);
    }
    for (const o of [-0.4, 0.4]) { const a: P = [x - dy * o, y + dx * o]; box(...a, u, 2.6, 0.18, h, h + 0.75, { wc: 0x9aa1a5, rc: 0xc3c9cc, airy: true }); }
  });
  for (let s = 13; s < FROM - 8; s += 2.2) { const [x, y] = at(OVER, s); add({ k: "tree", x, y, b: heightAt(x, y), r: 0.75 + hash(Math.round(s), 841) * 0.4, h: 1.3 + hash(Math.round(s), 842), kind: "bush", seed: Math.round(s) }); }
  for (let s = TO + 24; s < LONG - 3; s += 9.5) { const [x, y] = at(OVER, s); add({ k: "tree", x, y, b: heightAt(x, y), r: 1.6 + hash(Math.round(s), 843) * 0.5, h: 4.4 + hash(Math.round(s), 844), kind: "leaf", seed: Math.round(s) }); }
  for (let s = 14; s < LONG; s += 31.5) {   // lamps with two arms along the middle
    const q = at(OVER, s), n = at(OVER, s + 1), u: P = [n[0] - q[0], n[1] - q[1]], b = heightAt(...q);
    add({ k: "lamp", x: q[0], y: q[1], b, h: 9.4, warm: false }); for (const e of [-2.4, 2.4]) rod(q, b + 8.9, [q[0] - u[1] * e, q[1] + u[0] * e], b + 9.5, 0.09, 0xb9bfc2);
  }
  // the ways down: walls with a rail, tubs of flowers along the northern ones
  DOWN.forEach(([t, m, b], k) => {
    for (const [l, e] of [[t, k ? 1 : -1], [b, k ? -1 : 1]] as [P[], number][]) walk(l, 2.5, 1.2, (x, y, dx, dy, s) => {
      const spot = (o: number, a = 0): P => [x - dy * e * o + dx * a, y + dx * e * o + dy * a], street = Math.max(heightAt(...spot(2.6)), heightAt(...spot(3.6))), base = heightAt(...spot(-1.4));
      if (street - base < 0.35) return;
      box(...spot(0.9), [dx, dy], 2.8, 2, base - 1, street + 0.7, { wc: 0xdcd6cb, rc: 0xefe9dc });
      if (l === t) { box(...spot(0.8), [dx, dy], 1.5, 0.6, street + 0.7, street + 1.2, { wc: 0x3f4447, rc: 0x4d5356 }); add({ k: "tree", x: spot(0.8)[0], y: spot(0.8)[1], b: street + 1, r: 0.42, h: 0.5, kind: "bush", seed: Math.round(s * 7) + k }); }
      else { rod(spot(0.8), street + 0.7, spot(0.8), street + 1.7, 0.08, 0x4d565c); for (const h of [1.2, 1.65]) rod(spot(0.8, -1.25), street + h, spot(0.8, 1.25), street + h, 0.07, 0x4d565c); }
    });
    walk(m, 2.2, 1, (x, y, dx, dy) => { const h = heightAt(x, y); box(x, y, [dx, dy], 0.22, 0.22, h, h + 0.8, { wc: 0xd9cfae, rc: 0xf0e6c4 }); });
    const [a, z] = [t[0], b[0]], h = heightAt(a[0] + (k ? -4 : 4), (a[1] + z[1]) / 2) + 1; for (const v of [0.5, 1]) rod(a, h + v, z, h + v, 0.08, 0x4d565c);
  });
  for (const l of [[[-200, 1633.6], [-170, 1638], [-140, 1643.4], [-110, 1647.4], [-80, 1651.6], [-50, 1658]], [[-16, 1688], [-11, 1716], [-4.6, 1746], [-1.6, 1776]], [[36, 1738], [42.6, 1770], [43.6, 1800]], [[56, 1602], [86, 1586], [116, 1568.6], [150, 1550]], [[60, 1553.4], [92, 1535.6], [124, 1520], [160, 1498]], [[-168, 1470], [-146, 1497], [-120, 1526]], [[-52, 1624], [-60, 1592], [-4, 1588], [6, 1624], [4, 1600]]] as P[][]) for (const [x, y] of l.length > 4 && l[0][0] === -52 ? l : even(l, Math.round(lengthOf(l) / 30))) if (clear(x, y, 0.4)) add({ k: "lamp", x, y, b: heightAt(x, y), h: 8.6, warm: false });
  // green on the islands
  CONIFERS.forEach(([x, y], i) => add({ k: "tree", x, y, b: heightAt(x, y), r: 1.05 + hash(i, 831) * 0.4, h: 5.5 + hash(i, 832) * 3, kind: "cypress", seed: i }));
  LEAFY.forEach(([x, y, r], i) => { if (clear(x, y, 0.6)) add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * 1.4 + 2, kind: "leaf", seed: i + 50 }); });
  for (let k = 0; k < 26; k++) { const x = -70 + hash(k, 833) * 50, y = 1444 + hash(k, 834) * 50; if (inside(GROVE, x, y) && clear(x, y, 1)) add({ k: "tree", x, y, b: heightAt(x, y), r: 1.8 + hash(k, 835) * 1.6, h: 4.5 + hash(k, 836) * 2, kind: "leaf", seed: k + 90 }); }
  // the pool's jets, billboards, people
  for (const [x, y] of [[-111, 1597], [-93, 1593.4], [-85, 1578], [-92, 1563.6]] as P[]) { const b = heightAt(x, y); add({ k: "lathe", x, y, prof: [[b, 0.5], [b + 0.5, 0.3], [b + 1.7, 0.18], [b + 1.9, 0.36], [b + 2.1, 0.05]], tex: Tex.PLAIN, c: 0xf4fbfc, seed: Math.round(-x) }); }
  for (const [x, y, a, c] of [[7, 1620.6, 0.9, 0x5aa7c8], [-23.6, 1586.4, 0.6, 0x3f7fae], [-0.6, 1585.4, -0.6, 0xe9e6dc], [-52.6, 1604.8, 0.9, 0x7a5fa0]]) { const b = heightAt(x, y), u: P = [Math.cos(a), Math.sin(a)]; box(x, y, u, 0.4, 0.4, b, b + 2.6, { wc: 0x6f777c, rc: 0x6f777c }); box(x, y, u, 4.4, 0.5, b + 2.6, b + 5.4, { wc: c, rc: 0x4d565c }); }
  for (let k = 0; k < 26; k++) { const [l, w] = WALKS[k % WALKS.length], q = at(l, hash(k, 837) * lengthOf(l)), x = q[0] + (hash(k, 838) - 0.5) * w, y = q[1] + (hash(k, 839) - 0.5) * w; if (kit.classAt(x, y) === C.BRICKS && clear(x, y, 0.6)) person(x, y, k); }

  // the glass block on the corner: a white floor of shops, five storeys of blue glass, a red fin
  const CORNER: P[] = [[-195.7, 1571.4], [-158.6, 1543.6], [-136.4, 1565.7], [-148.6, 1577], [-165.7, 1587], [-182, 1592], [-192.9, 1591.4]], inner: P[] = [[-191, 1572.6], [-160, 1548.4], [-141.4, 1566.2], [-151, 1574.6], [-167, 1583.6], [-181.6, 1588], [-189.4, 1587.6]], g = foot(CORNER).mid;
  prism(CORNER, g - 2, g + 5, { wall: Wall.MALL, wc: 0xf4f4f0, rc: 0xe4e0d8 }); prism(inner, g + 4.8, g + 22.4, { wall: Wall.GLASS, wc: 0xf0f0ec, rc: 0xe9e5dc }); prism([[-191.4, 1571.8], [-187, 1568.4], [-184.8, 1587.8], [-190, 1588]], g + 4.8, g + 23.6, { wall: Wall.PLAIN, wc: 0xb23a3f, rc: 0xd9d4ca });
  prism([[-166, 1560], [-157, 1553], [-151, 1559], [-160, 1566]], g + 22.4, g + 25, { wall: Wall.PLAIN, wc: 0xece8e0, rc: 0xcfcac2 }); for (let i = 0; i < 5; i++) box(-176 + i * 4, 1577 - i * 2.6, [0.8, -0.6], 2.6, 1.8, g + 22.4, g + 23.8, { wc: 0xd3d6d6, rc: 0xe9ebea });
  // DoubleTree by Hilton: white ribbons of glass below, the rooms in a slab above
  const BASE: P[] = [[-241.4, 1441], [-223.6, 1425], [-176.4, 1474], [-225, 1508.6], [-233, 1497.4], [-211, 1477]], d = foot(BASE).mid;
  prism(BASE, d - 2, d + 12.6, { wall: Wall.RIBBON, wc: 0xf6f6f2, rc: 0xdcd6ca, floor: 4.2 }); prism([[-240, 1440.4], [-226, 1430.6], [-189.4, 1473.6], [-203.6, 1484]], d + 12.6, d + 29, { wall: Wall.CUBES, wc: 0xcdc5b6, rc: 0xd9d4ca, floor: 3.2 }); prism([[-209, 1478.4], [-201.6, 1485.6], [-224.4, 1504.6], [-231, 1497.4]], d + 12.6, d + 19, { wall: Wall.CUBES, wc: 0xcdc5b6, rc: 0xd9d4ca, floor: 3.2 });
  for (let i = 0; i < 7; i++) box(-230 + i * 5, 1441.4 + i * 5.7, [0.65, 0.76], 4, 5, d + 29, d + 30.8, { wc: 0xd9dcdb, rc: i % 3 ? 0xe9ebea : 0x3f6f9a });
  // Halı City: a black front with its name beside a blue one, in a white frame
  const HALI: P[] = [[27.9, 1668.6], [43.9, 1645.4], [63.6, 1661.4], [49.3, 1681]], v = foot(HALI).mid, u: P = [16 / 28.2, -23.2 / 28.2], n: P = [u[1], -u[0]], face = (s: number, o: number): P => [27.9 + u[0] * s + n[0] * o, 1668.6 + u[1] * s + n[1] * o];
  prism(HALI, v - 2, v + 19, { wall: Wall.GLASS, wc: 0xe9ebea, rc: 0xdcd6ca }); prism([[43, 1667], [50, 1657.6], [57, 1663.4], [50, 1672.6]], v + 19, v + 20.2, { wall: Wall.PLAIN, wc: 0xe9ebea, rc: 0x33414c });
  box(...face(9.4, 0.3), u, 13.4, 0.7, v + 5.4, v + 17, { wc: 0x2b2e31, rc: 0x2b2e31 }); box(...face(21.4, 0.3), u, 9, 0.7, v + 5.4, v + 17, { wc: 0x2f6f96, rc: 0x2f6f96 });
  for (const [s, h, w] of [[5, 13.4, 1.4], [7.2, 13.4, 1.6], [9.6, 13.4, 1.4], [11.8, 13.4, 0.7], [5.6, 9.6, 1.6], [8, 9.6, 0.7], [10, 9.6, 1.4], [12.2, 9.6, 1.2]]) box(...face(s, 0.75), u, w, 0.2, v + h - 1.1, v + h + 1.1, { wc: 0xf6f6f2, rc: 0xf6f6f2, airy: true });   // the letters
  box(...face(14.1, 0.45), u, 28.4, 1.1, v + 17, v + 19.8, { wc: 0xf2f2ee, rc: 0xf6f6f4 }); box(...face(14.1, 0.45), u, 28.4, 1.1, v + 4, v + 5.4, { wc: 0xf2f2ee, rc: 0xf6f6f4 });
  // a concrete frame going up behind a hoarding, and a pit with a crane
  const FRAME: P[] = [[60.9, 1601.6], [74, 1590], [93.6, 1611.8], [81, 1623]], f = foot(FRAME).mid, [ax, ay] = FRAME[0], long = Math.hypot(93.6 - 74, 1611.8 - 1590), w: P = [(93.6 - 74) / long, (1611.8 - 1590) / long], c: P = [w[1], -w[0]];
  for (let i = 0; i < 4; i++) { prism(FRAME, f + i * 3.4 - 0.4, f + i * 3.4, { wall: Wall.PLAIN, wc: 0xb3aea5, rc: 0xc4c0b8 }); for (let a = 2; a < long; a += 6) for (const o of [1.2, 8.6, 16]) { const x = ax + w[0] * a + c[0] * o, y = ay + w[1] * a + c[1] * o; box(x, y, w, 0.6, 0.6, f + i * 3.4, f + i * 3.4 + (i < 3 ? 3 : 1.4), { wc: 0xb9b4aa, rc: 0xcac5bb }); } }
  FRAME.forEach((a, i) => { const z = FRAME[(i + 1) % 4], l = Math.hypot(z[0] - a[0], z[1] - a[1]), e: P = [(z[0] - a[0]) / l, (z[1] - a[1]) / l]; box((a[0] + z[0]) / 2 + e[1] * 1.6, (a[1] + z[1]) / 2 - e[0] * 1.6, e, l + 3, 0.2, f - 0.5, f + 2.4, { wc: 0x3b4146, rc: 0x5b6167 }); });
  foundations(PIT, -245, 1574, [0.997, 0.08]); crane(-263, 1560, -0.04, 34);
}
