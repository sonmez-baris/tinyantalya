// Antalya's coach station and what lies round it: an orange terrace over halls of cream and pink stone, two garden courts let into
// it, and a steel roof on tall concrete legs that bends round the forecourt, its edge a leaning band of orange. North and south of
// it the platforms, west the bays of the buses to the districts, east the car park round a dry pond; to the south the city's bus
// depot. In local metres off satellite images and photographs.
import { builder } from "./build.ts";
import { type Dum, type Hand, inKit, plain } from "./dumlupinar.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, hash, inside, offset, thick } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof, Wall } from "./shapes.ts";
import { wide as breadth } from "./signs.ts";
import { wheels } from "./ucak.ts";

const HERE = GX < -4820 && GX + SPAN_X > -5270 && GY < 2080 && GY + SPAN_Y > 1530;
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
/** Everything the map has in here is drawn below instead. */
const GROUNDS: P[] = [[-5250, 2036], [-5040, 2076], [-4992, 2040], [-4985, 1880], [-4902, 1800], [-4866, 1800], [-4866, 1738], [-4985, 1700], [-5186, 1690], [-5222, 1780], [-5236, 1900]];
const DEPOT: P[] = [[-5152, 1666], [-4985, 1706], [-4838, 1706], [-4816, 1620], [-4814, 1546], [-4868, 1524], [-4906, 1556], [-4998, 1550], [-5000, 1520], [-5152, 1514]];
export const REPLACED_OTOGAR = [845938320, 845938321, 738265390];
/** Car parks laid out below, and those by the sea in dumlupinar.ts. */
export const OTOGAR_LOTS = new Set([228050025, 228050478, 228051617, 228053894, 638316692, 228052667, 115858679, 993411815, 502753077]);
export const otogarClears = (x: number, y: number) => HERE && (inside(GROUNDS, x, y) || inside(DEPOT, x, y));

/** The terrace: the halls to the north, and those by the southern platforms. */
const NORTH = ccw([[-5181, 1950], [-5174, 1908], [-5165.7, 1858.5], [-5158.7, 1859.6], [-5143, 1866], [-5145.7, 1889], [-5139.8, 1900], [-5143, 1908.3], [-5123, 1936], [-5084.6, 1943], [-5060, 1925], [-5054.6, 1911], [-5027, 1888], [-5020.5, 1887], [-5026.3, 1914.8], [-5036, 1973.7], [-5095, 1963.3], [-5120, 1959.3]]);
const SOUTH = ccw([[-5155, 1800], [-5144.8, 1746.7], [-5094.4, 1755], [-5095.6, 1763], [-5110, 1772], [-5140, 1794]]);
const COURTS = [[[-5156.9, 1926.9], [-5144.4, 1928.7], [-5145.7, 1920], [-5154, 1904.6], [-5164.3, 1905.6], [-5164.8, 1913.3]], [[-5060, 1944.4], [-5050.7, 1945.7], [-5037.4, 1935.7], [-5036.9, 1926.3], [-5047.6, 1925], [-5059.6, 1935.2]], [[-5141, 1774.4], [-5136.5, 1777], [-5131.3, 1770.4], [-5132.4, 1768], [-5139.6, 1770.6]]].map(p => ccw(p as P[]));
/** The steel roof, saw-toothed where it stands over the bays. */
const ROOF = ccw([[-5027, 1888.1], [-5054.6, 1911.1], [-5060, 1925], [-5084.6, 1943], [-5123, 1936], [-5143, 1908.3], [-5139.8, 1900], [-5145.7, 1888.9], [-5143, 1880], [-5138, 1845], [-5158.7, 1859.6], [-5165.7, 1858], [-5168.9, 1852.2], [-5161.9, 1847.6], [-5167, 1840.2], [-5159.6, 1835.6], [-5164.4, 1828.1], [-5157.4, 1823.9], [-5162.2, 1817], [-5155.4, 1812.4], [-5159.8, 1805], [-5099.4, 1763], [-5093.3, 1762.4], [-5088, 1770.7], [-5092, 1793.9], [-5104, 1802.2], [-5099.8, 1810], [-5106.3, 1814.8], [-5101.7, 1821.1], [-5108.3, 1826.3], [-5103.1, 1832.8], [-5110.6, 1838.3], [-5105.6, 1845.7], [-5114.4, 1851.3], [-5118, 1871.7], [-5112.4, 1881.5], [-5113.7, 1900], [-5106.9, 1911], [-5092, 1913.9], [-5050.4, 1883.7]]);
/** Glass over the hall by the northern platforms, and over the long one that leads south. */
const GLASS = [[[-5120, 1959], [-5117.6, 1939.8], [-5094, 1943.5], [-5095, 1963]], [[-5161, 1870], [-5153, 1863], [-5147.5, 1868], [-5148.5, 1887], [-5152, 1899.4], [-5158.9, 1903.5], [-5162.6, 1894]]].map(p => ccw(p as P[]));
/** White boxes on the terrace: shafts, coolers, chimneys of light. */
const BOXES: P[] = [[-5173.5, 1944.4], [-5163, 1945.9], [-5157.6, 1946.9], [-5151.5, 1948], [-5140, 1950.4], [-5127.2, 1952.2], [-5122.8, 1953.3], [-5121.5, 1941.7], [-5145.7, 1938.3], [-5161.9, 1934.1], [-5171.5, 1923.9], [-5167.4, 1919.1], [-5164.3, 1901.3], [-5147.6, 1900], [-5087.8, 1958.5], [-5074.4, 1961.1], [-5067, 1961.9], [-5057.2, 1963.5], [-5049.8, 1965], [-5042.4, 1965.9], [-5065.4, 1952.8], [-5046.9, 1954.1], [-5042, 1945], [-5036.5, 1945.2], [-5086.3, 1946.7], [-5067, 1938.1], [-5055, 1918.5], [-5041.7, 1918.5], [-5036.7, 1920.7], [-5030, 1918], [-5040.7, 1910.6], [-5036.1, 1905.6], [-5033.1, 1903.3], [-5027.8, 1904.6], [-5028.1, 1900.6], [-5031.9, 1897.2], [-5144.8, 1790.2], [-5139.8, 1785.2], [-5150, 1785], [-5145.6, 1777.2], [-5144.8, 1766.7], [-5139.8, 1755.6], [-5133.7, 1760], [-5122.6, 1757.4], [-5126.3, 1769.3], [-5113.3, 1765.6], [-5106, 1759.6]];
/** Thirteen little red roofs over the northern platforms, five over the southern: the ends of each row along the terrace. */
const PLATFORMS: { a: P; b: P; n: number; out: P }[] = [{ a: [-5180.6, 1950.6], b: [-5036.6, 1975.4], n: 13, out: [-0.17, 0.985] }, { a: [-5144, 1744.6], b: [-5092.6, 1753], n: 5, out: [0.162, -0.987] }];
const curved = (p: P[], n = 2): P[] => { for (; n; n--) p = p.flatMap((a, i): P[] => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }); return p; };
/** The winding pond, dry now, and the islands in it. */
const POND = curved(ccw([[-5107.1, 1899.3], [-5100, 1904], [-5091.4, 1904.3], [-5085.7, 1900], [-5078.6, 1897.1], [-5072.9, 1892.1], [-5068.6, 1884.3], [-5061.4, 1879.3], [-5051.4, 1879.3], [-5042.9, 1875.7], [-5035.7, 1869.3], [-5028.6, 1865], [-5021.4, 1864.3], [-5015.7, 1860], [-5014.3, 1852.9], [-5018.3, 1842.9], [-5019.3, 1837.1], [-5012.1, 1832.1], [-5009.3, 1824.3], [-5010, 1817.1], [-5014.3, 1812.9], [-5020, 1817.1], [-5021.4, 1821.4], [-5031.4, 1825.7], [-5037.1, 1830], [-5040, 1834.3], [-5048.6, 1837.1], [-5055.7, 1842.9], [-5064.3, 1851.4], [-5071.4, 1857.1], [-5081.4, 1862.9], [-5090.7, 1866.4], [-5092.9, 1872.9], [-5096.4, 1877.9], [-5104.3, 1882.1], [-5107.9, 1891.4]]));
const ISLES = [[[-5052.9, 1868.6], [-5048.6, 1874.3], [-5042.1, 1873.6], [-5038.6, 1867.1], [-5040.7, 1860.7], [-5046.4, 1860], [-5051.4, 1862.9]], [[-5045.4, 1849.3], [-5042.9, 1850.7], [-5040, 1848.6], [-5040.7, 1844.3], [-5044.3, 1843.6]], [[-5032.6, 1855.7], [-5028.6, 1857.1], [-5025, 1855.7], [-5025, 1848.6], [-5026.4, 1836.4], [-5029.3, 1837.1], [-5031.4, 1842.9]]].map(p => curved(ccw(p as P[])));
const YARDS: [number, P[]][] = [
  [C.PARKING, [[-5250, 2020], [-5244, 2034], [-5065, 2068], [-5038, 2069], [-5012, 2052], [-5001, 2022], [-5010, 1999], [-5030, 1988], [-5038, 1985.6], [-5181, 1961], [-5200, 1974], [-5236, 1978]]],
  [C.LAWN, [[-5243, 2010], [-5192, 2019], [-5060, 2044], [-5060, 2048], [-5190, 2027], [-5242, 2026]]],
  [C.PARKING, [[-5226, 1868], [-5206, 1882], [-5182, 1878], [-5168, 1856], [-5156, 1800], [-5146, 1746], [-5160, 1738], [-5194, 1742], [-5210, 1790]]],
  [C.PARKING, [[-5150, 1746], [-5090, 1756], [-5086, 1734], [-5072, 1712], [-5160, 1700], [-5176, 1716]]],
  [C.TARMAC, [[-5112, 1884], [-5118, 1870], [-5106, 1846], [-5103, 1806], [-5090, 1794], [-5086, 1770], [-5093, 1755], [-5078, 1738], [-4996, 1704], [-4986, 1716], [-4998, 1820], [-5006, 1866], [-5020, 1872], [-5030, 1888], [-5050, 1884], [-5066, 1892], [-5092, 1914], [-5107, 1911]]],
  [C.PLAZA, [[-5118, 1932], [-5100, 1936], [-5086, 1938], [-5062, 1920], [-5056, 1908], [-5030, 1888], [-5050, 1884], [-5092, 1914], [-5107, 1911], [-5114, 1900], [-5112, 1881], [-5118, 1870], [-5140, 1850], [-5145, 1889], [-5139, 1900], [-5142, 1908]]],
  [C.PAVERS, [[-5138, 1845], [-5118, 1852], [-5106, 1846], [-5103, 1806], [-5092, 1794], [-5088, 1771], [-5099, 1763], [-5158, 1804], [-5166, 1856]]],
];
/** Drives: how wide, and their middle. */
const DRIVES: [number, P[]][] = [
  [9, [[-5012, 1868], [-4985, 1853], [-4940, 1820], [-4905, 1795], [-4885, 1784], [-4868, 1782]]], [8, [[-4992, 1712], [-4960, 1718], [-4905, 1732], [-4880, 1744], [-4866, 1750]]], [7, [[-4995, 1712], [-4990, 1760], [-4998, 1820], [-5010, 1868]]],
  [7, [[-4966, 1838], [-4944, 1866], [-4938, 1904], [-4958, 1940]]], [8, [[-5226, 1870], [-5240, 1880]]], [7, [[-5010, 2000], [-4990, 1960], [-4992, 1900], [-5006, 1866]]],
];
/** Rows of parked cars beside the pond, fullest near the doors: from, to, on one side or on both; the hedges between them. */
const ROWS: [P, P, boolean][] = [[[-5084, 1845], [-5007, 1784], true], [[-5085.7, 1824.3], [-5005.7, 1764.3], true], [[-5079.3, 1800], [-4999.3, 1737], true], [[-5075.7, 1772], [-5005.7, 1721.4], false]];
/** Clipped hedges: along the drive from the hall, between the bays in the west, by the way in. */
const HEDGES: [P, P][] = [[[-5111, 1872], [-5040, 1821]], [[-5214, 1874], [-5190, 1786]], [[-5207, 1872], [-5184, 1788]], [[-5020, 1912], [-5014, 1884]], [[-5007, 1908], [-5003, 1872]]];
/** Cars left along the drives. */
const KERB: [P, P, number][] = [[[-5011, 1857], [-5002.6, 1811], 0.7], [[-4998.6, 1845], [-4990.6, 1792], 0.65], [[-5026, 1908], [-5012, 1896], 0.4]];
/** Coaches at the platforms: where each row starts and ends, which way they point, how many fit, how full; how long. */
const COACHES: { a: P; b: P; u: P; n: number; full: number; l: number }[] = [
  { a: [-5181, 1969], b: [-5040, 1993], u: [0.17, -0.985], n: 30, full: 0.7, l: 12.6 }, { a: [-5140, 1732], b: [-5091, 1740.4], u: [-0.42, 0.907], n: 11, full: 0.75, l: 12.6 },
  { a: [-5178, 1858], b: [-5165, 1802], u: [0.84, -0.54], n: 15, full: 0.6, l: 8 }, { a: [-5230, 2028], b: [-5080, 2057], u: [0.982, 0.19], n: 9, full: 0.4, l: 12 },
];
/** The depot's buses, white: rows of them as they stand, and a few alone. */
const FLEET: { a: P; b: P; u: P; n: number }[] = [
  { a: [-5070, 1646.4], b: [-5027.6, 1656.4], u: [0.2, -0.98], n: 12 }, { a: [-5081.2, 1625.7], b: [-5079.6, 1615.4], u: [0.98, 0.17], n: 4 }, { a: [-5027, 1636.4], b: [-5022.3, 1617.6], u: [0.98, 0.19], n: 6 }, { a: [-5011.8, 1575.5], b: [-5008.8, 1542.7], u: [0.98, 0.17], n: 9 },
  { a: [-5073, 1571], b: [-5057, 1575], u: [0.25, -0.97], n: 4 }, { a: [-5085, 1552], b: [-5070, 1555], u: [0.25, -0.97], n: 5 }, { a: [-5049, 1560], b: [-5043, 1561], u: [0.25, -0.97], n: 2 }, { a: [-5067, 1522], b: [-5023.4, 1530], u: [0.22, -0.975], n: 8 }, { a: [-5110, 1590], b: [-5097, 1593], u: [0.2, -0.98], n: 3 },
  { a: [-4930.8, 1562], b: [-4899.4, 1567.8], u: [0.2, -0.98], n: 7 }, { a: [-4996, 1549.6], b: [-4989, 1551], u: [0.2, -0.98], n: 3 }, { a: [-4992, 1620], b: [-4992, 1620], u: [0.45, -0.89], n: 1 }, { a: [-4928, 1656], b: [-4920.4, 1613], u: [0.16, -0.987], n: 2 }, { a: [-4964, 1554], b: [-4964, 1554], u: [0.98, 0.2], n: 1 },
  { a: [-4884, 1592], b: [-4878, 1593.4], u: [0.25, -0.97], n: 2 }, { a: [-4870.5, 1594.5], b: [-4859.8, 1597.9], u: [0.3, -0.954], n: 4 }, { a: [-4854.5, 1598.9], b: [-4843.9, 1602.2], u: [0.3, -0.954], n: 4 }, { a: [-4833.5, 1596.2], b: [-4823.6, 1556], u: [0.97, 0.24], n: 12 }, { a: [-4860.7, 1577.8], b: [-4855, 1557], u: [0.97, 0.24], n: 5 }, { a: [-4858, 1535], b: [-4847, 1538.4], u: [0.25, -0.97], n: 3 }, { a: [-4840.5, 1540], b: [-4829.3, 1543], u: [0.25, -0.97], n: 5 },
];
/** Cars for sale beside the petrol station. */
const LOT: [P, P][] = [[[-4904, 1691], [-4845, 1702]], [[-4868, 1686.6], [-4842, 1691]], [[-4868, 1680.6], [-4846, 1684.4]]];
const SHEDS: [P[], number, number, number][] = [   // outline, metres high, colour of the walls, of the roof
  [[[-5141, 1639], [-5135, 1600.6], [-5118.6, 1602.8], [-5122, 1641]], 7, 0xd9d2c6, 0xc2847a], [[[-5091.4, 1648.6], [-5088.6, 1629], [-5077.5, 1630.6], [-5079.4, 1650]], 5.4, 0xe3e6e6, 0xf1f3f2], [[[-5123, 1662], [-5121, 1646.4], [-5097, 1648], [-5099, 1664]], 4.6, 0xc9c4ba, 0xb0aaa0],
  [[[-5150.5, 1556], [-5148, 1541], [-5126.4, 1544], [-5128.7, 1560]], 6, 0xd3cdc0, 0x9a9da0], [[[-5148, 1540.6], [-5143.5, 1516], [-5123, 1519], [-5126.4, 1543.6]], 5.4, 0xd3cdc0, 0xb0aaa0],
  [[[-4879.2, 1659.8], [-4875, 1636.4], [-4859.3, 1641.4], [-4863, 1664.8]], 5.6, 0xe9e4da, 0x35506e], [[[-4861.5, 1659.8], [-4854.5, 1645.4], [-4832, 1649.7], [-4836.3, 1664.8]], 5.2, 0xc8372d, 0x35506e], [[[-4871.4, 1630.4], [-4870, 1622], [-4856, 1624], [-4856.6, 1632.4]], 3.6, 0xe9e4da, 0xf1f0ec], [[[-4853, 1622.6], [-4852, 1617], [-4838, 1620], [-4839, 1626]], 3.6, 0xe9e4da, 0xf1f0ec],
];
/** The way in and the way out over toll islands, each with its booth. */
const GATES: P[] = [[-4861, 1786], [-4860, 1780], [-4852, 1757], [-4850.6, 1751], [-4849.4, 1745]];
/** Entrances to the tram's stop below: glass stair-heads and white vents. */
const HEADS: [number, number, number, number][] = [[-5017.6, 1974, 9, 5], [-4882, 1969, 16, 7], [-4884, 1851, 12, 5], [-4892, 1849, 17, 5], [-4876, 1931, 7, 5], [-4887, 1909, 6, 4]];

/** Rows of lamps, thirty metres apart: along the platforms, over the apron, between the parked cars, in the depot. */
const LIGHTS: [P, P][] = [[[-5172, 1980], [-5048, 2002]], [[-5190, 2021], [-5066, 2046]], [[-5140, 1722], [-5080, 1732]], [[-5190, 1862], [-5174, 1790]], [[-5108, 1906], [-5046, 1880]], [[-5146, 1896], [-5116, 1940]], ...ROWS.map(([a, b]): [P, P] => [a, b]), [[-4984, 1859], [-4886, 1791]], [[-4988, 1705], [-4886, 1737]], [[-5108, 1628], [-5020, 1640]], [[-5106, 1578], [-5014, 1590]], [[-5106, 1530], [-5004, 1538]], [[-4990, 1652], [-4920, 1664]], [[-4988, 1572], [-4912, 1584]], [[-4884, 1604], [-4822, 1616]], [[-4872, 1546], [-4826, 1552]], [[-4906, 1676], [-4846, 1688]]];

export function otogarGround(paint: (p: P[], c: number, only?: (o: number) => boolean) => void) {
  if (!HERE) return;
  const road = new Set<number>([C.ASPHALT, C.LINE]), off = (o: number) => !road.has(o);
  for (const [c, p] of YARDS) paint(p, c, c === C.LAWN ? undefined : off);
  for (const [w, l] of DRIVES) for (const q of thick(l, w)) paint(q, C.ASPHALT);
  for (const [w, l] of DRIVES) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (w > 7) for (let t = 2; t < n - 3; t += 8) for (const q of thick([[a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n], [a[0] + ((b[0] - a[0]) * (t + 3)) / n, a[1] + ((b[1] - a[1]) * (t + 3)) / n]], 0.2, false)) paint(q, C.LINE); }
  paint(offset(POND, 4.6), C.SOIL, off); paint(offset(POND, 1.4), C.RIM); paint(POND, C.LOOSE); for (const p of ISLES) { paint(offset(p, 1), C.RIM); paint(p, C.SOIL); }
  for (const [a, b] of HEDGES) for (const q of thick([a, b], 2.6, false)) paint(q, C.LAWN);
  for (const [a, b, both] of ROWS) {   // white bays square to the hedge between them
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [-u[1], u[0]];
    for (const q of thick([a, b], 2.2, false)) paint(q, C.LAWN);
    for (let t = 0; t <= l; t += 2.7) for (const e of both ? [1, -1] : [1]) for (const q of thick([[a[0] + u[0] * t + n[0] * e * 1.2, a[1] + u[1] * t + n[1] * e * 1.2], [a[0] + u[0] * t + n[0] * e * 6, a[1] + u[1] * t + n[1] * e * 6]], 0.18, false)) paint(q, C.LINE);
  }
  for (const { a, b, u, n, l } of COACHES) for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n; for (const q of thick([[x - u[0] * l * 0.55, y - u[1] * l * 0.55], [x + u[0] * l * 0.55, y + u[1] * l * 0.55]], 0.2, false)) paint(q, C.LINE, o => o === C.PARKING); }
  paint(DEPOT, C.TARMAC, off); paint([[-5005.5, 1648], [-4994.8, 1580], [-4913.4, 1592], [-4926, 1660.4]], C.KORDON, off); paint([[-4998, 1664], [-4990, 1668], [-4918, 1682], [-4916, 1663], [-5000, 1650]], C.SOIL, off); paint([[-4908, 1696], [-4900, 1670], [-4839, 1684], [-4842, 1705]], C.PARKING, off);
  for (const [a, b] of LOT) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = 0; t <= l; t += 2.7) for (const q of thick([[a[0] + u[0] * t + u[1] * 2.4, a[1] + u[1] * t - u[0] * 2.4], [a[0] + u[0] * t - u[1] * 2.4, a[1] + u[1] * t + u[0] * 2.4]], 0.18, false)) paint(q, C.LINE); }
}

export function otogarShapes(kit: Hand, dum: Dum) {
  if (!HERE) return;
  const { add, box, heightAt, person, car, clear } = kit, { prism, turn } = builder(kit), v = wheels(kit, heightAt), on = (p: P) => inKit(...p) && dum.zone(...p);
  const g = Math.max(...[...NORTH, ...SOUTH].map(q => heightAt(...q))), low = Math.min(...[...NORTH, ...SOUTH].map(q => heightAt(...q))) - 1, TOP = g + 6.4, EAVES = g + 11.4;
  // the halls: stone in stripes of cream and pink, a green band of glass, the terrace behind a parapet
  for (const p of [NORTH, SOUTH]) { prism(p, low, g + 3.4, { wall: Wall.RIBBON, wc: 0xe3cbb8, rc: 0xd98d5c, roof: Roof.PLAIN, floor: 3.4 }); prism(p, g + 3.4, TOP, { wall: Wall.BANDS, wc: 0xeadbc6, rc: 0xd98d5c, roof: Roof.PLAIN, floor: 3 }); edging(p, TOP, 0.8, 0.5, 0xead3bd, 0xf3e4d2); }
  for (const c of COURTS) {   // a garden down in the building, its trees level with the terrace
    prism(c, TOP - 0.1, TOP + 0.04, plain(0x3f5a3a, 0x44603c)); edging(c, TOP, 0.9, 0.55, 0xe9d9c4, 0xf6ecdf);
    for (let k = 0; k < 26; k++) { const [x, y] = c[k % c.length], [cx, cy] = [c.reduce((s, q) => s + q[0], 0) / c.length, c.reduce((s, q) => s + q[1], 0) / c.length], t = 0.12 + hash(k, 1431) * 0.72; add({ k: "tree", x: x + (cx - x) * t, y: y + (cy - y) * t, b: TOP - 0.4, r: 1.1 + hash(k, 1432) * 1.1, h: 2.2 + hash(k, 1433) * 1.8, kind: k % 4 ? "leaf" : "citrus", seed: k }); }
  }
  prism(GLASS[0], TOP, TOP + 1.2, { wall: Wall.GLASS, wc: 0x9fc4b8, rc: 0xb9d6cb, roof: Roof.GLASSHOUSE, slope: 0.5 }); prism(offset(GLASS[0], -7), TOP + 1.2, TOP + 3.6, { wall: Wall.GLASS, wc: 0x9fc4b8, rc: 0xc9e2d8, roof: Roof.PYRAMID, slope: 0.6 });
  prism(GLASS[1], TOP, TOP + 1.6, { wall: Wall.GLASS, wc: 0x9fc4b8, rc: 0xbcd8ce, roof: Roof.GLASSHOUSE, slope: 0.4 });
  for (const [k, [x, y]] of BOXES.entries()) { const w = 2 + hash(k, 1434) * 1.4; box(x, y, [0.985, 0.17], w, w, TOP, TOP + 1.2 + hash(k, 1435) * 0.9, plain(0xd9d4ca, k % 3 ? 0xf4f2ec : 0xb9bec1)); }
  for (const { a, b, n, out } of PLATFORMS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], step = l / n;
    for (let k = 0; k < n; k++) { const x = a[0] + u[0] * step * (k + 0.5) + out[0] * 5, y = a[1] + u[1] * step * (k + 0.5) + out[1] * 5; box(x, y, u, step * 0.97, 10.4, TOP - 1.6, TOP - 0.7, { wc: 0xa8503e, rc: 0x9a4c40, roof: Roof.HIP, slope: 0.52 }); for (const e of [-1, 1]) box(x + u[0] * e * step * 0.45 + out[0] * 4, y + u[1] * e * step * 0.45 + out[1] * 4, u, 0.7, 0.7, g - 0.4, TOP - 1.5, plain(0xd6cfc2)); if (k % 2) person(x + out[0] * 6.4, y + out[1] * 6.4, k + 50000); }
  }
  // the great roof: a dark lattice underneath, a band of orange that leans out, steel sheet on top
  prism(ROOF, EAVES, EAVES + 0.7, plain(0x4a4640, 0x4a4640)); prism(offset(ROOF, 0.5), EAVES + 0.7, EAVES + 1.8, plain(0xd9702a, 0xe9853a)); prism(offset(ROOF, 1.1), EAVES + 1.8, EAVES + 3, plain(0xe8792f, 0xf0924c)); prism(ROOF, EAVES + 3, EAVES + 3.15, { wall: Wall.PLAIN, wc: 0xe9e2d3, rc: 0xe6dfd0, roof: Roof.METAL });
  for (const [i, p] of ROOF.entries()) { const q = ROOF[(i + 1) % ROOF.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; for (let t = l > 14 ? 5 : l / 2; t < l; t += 13) { const x = p[0] + ((q[0] - p[0]) * t) / l + n[0] * 3.2, y = p[1] + ((q[1] - p[1]) * t) / l + n[1] * 3.2, f = heightAt(x, y); if (inside(NORTH, x, y) || inside(SOUTH, x, y)) { turn(x, y, [[TOP, 0.55], [EAVES, 0.55]], 0xc4beb2); continue; } turn(x, y, [[f - 0.4, 0.8], [EAVES - 2.4, 0.75], [EAVES, 1.5]], 0xc4beb2); if (i % 2) person(x + 1.8, y - 1.4, i * 9 + 50200); } }
  { const text = "ANTALYA OTOGARI", cell = 0.62, u: P = [0.803, -0.596], l = breadth(text) * cell + 1.4, x = -5071.6, y = 1897.5; box(x + 0.6, y - 0.9, u, l, 0.4, EAVES + 3, EAVES + 6.6, plain(0xc8372d, 0xd9483c, { sign: { text, colours: [0xffffff], cell, rise: 0.56, left: 0.7, up: 0.4 }, bright: true })); }
  // coaches, buses, cars, taxis
  for (const [i, { a, b, u, n, full, l }] of COACHES.entries()) for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (hash(k, i, 1436) < full && inKit(x, y)) v.coach(x, y, u, l, l < 9 ? 0xf6f6f3 : pick([0xf6f6f3, 0xf6f6f3, 0xf4f4f0, 0xc8372d, 0x2f5f9e, 0xe9d9a0, 0x7d2a5a, 0xf6f6f3], hash(k, i, 1437))); }
  for (const [i, { a, b, u, n }] of FLEET.entries()) for (let k = 0; k < n; k++) { const t = n > 1 ? k / (n - 1) : 0, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (hash(k, i, 1438) < 0.86 && inKit(x, y)) v.coach(x, y, u, 12, hash(k, i, 1439) < 0.8 ? 0xf6f6f3 : 0x2a9aa6); }
  for (const [i, [a, b, both]] of ROWS.entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [-u[1], u[0]]; for (let t = 1.35, k = 0; t < l - 1; t += 2.7, k++) { for (const e of both ? [1, -1] : [1]) { const x = a[0] + u[0] * t + n[0] * e * 3.7, y = a[1] + u[1] * t + n[1] * e * 3.7; if (hash(k, i * 2 + (e > 0 ? 1 : 0), 1440) < (t < l * 0.52 ? 0.88 : 0.16) && inKit(x, y)) car(x, y, [n[0] * e, n[1] * e], k + i * 100, hash(k, i, 1441) < 0.45 ? 0xf4f4f2 : undefined); } const x = a[0] + u[0] * t, y = a[1] + u[1] * t; if (k % 4 === 2) add({ k: "tree", x, y, b: heightAt(x, y), r: 1.5 + hash(k, i, 1442) * 0.9, h: 4 + hash(k, i, 1443) * 2, kind: "leaf", seed: k + i * 40 }); else add({ k: "tree", x, y, b: heightAt(x, y), r: 0.95, h: 1.1, kind: "bush", seed: k + i * 40 }); } }
  for (let k = 0; k < 44; k++) { const x = -4968 + (k % 11) * 3 + Math.floor(k / 11) * 6, y = 1862 + (k % 11) * 1.2 + Math.floor(k / 11) * 16; if (hash(k, 1444) < 0.7 && on([x, y]) && clear(x, y, 1.5)) car(x, y, [0.36, -0.93], k + 700, k < 22 ? 0xf0c33c : undefined); }
  for (const [i, [a, b, full]] of [...KERB, ...LOT.map(([a, b]): [P, P, number] => [a, b, 0.85])].entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], lot = i >= KERB.length; for (let t = 1.4, k = 0; t < l - 1; t += lot ? 2.7 : 5.6, k++) { const x = a[0] + u[0] * t, y = a[1] + u[1] * t; if (hash(k, i, 1450) < full && inKit(x, y)) car(x, y, lot ? [-u[1], u[0]] : u, k + i * 60 + 900, k % 3 ? 0xf4f4f2 : undefined); } }
  for (const [i, [a, b]] of HEDGES.entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < l; t += 1.3) { const x = a[0] + ((b[0] - a[0]) * t) / l, y = a[1] + ((b[1] - a[1]) * t) / l; add({ k: "tree", x, y, b: heightAt(x, y), r: 1.05, h: i ? 2 : 1.2, kind: "bush", seed: Math.round(t) + i * 200 }); } }
  for (const [i, p] of ISLES.entries()) { const [x, y] = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; add({ k: "tree", x, y, b: heightAt(x, y), r: 2.6 - i * 0.5, h: 5 - i, kind: "leaf", seed: i }); }
  for (const [i, [a, b]] of LIGHTS.entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 30)); for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n; if (inKit(x, y) && clear(x, y, 0.6)) add({ k: "lamp", x, y, b: heightAt(x, y), h: 9, warm: i % 3 > 0 }); } }
  // toll islands, stair-heads of the tram, sheds, and round the dry pond shrubs and a few palms
  for (const [x, y] of GATES) { if (!inKit(x, y)) continue; const b = heightAt(x, y); box(x, y, [0.97, -0.22], 8, 1.3, b, b + 0.3, plain(0xf0b92c, 0xe9e4da)); box(x, y, [0.97, -0.22], 2.2, 1.5, b, b + 2.6, { wall: Wall.GLASS, wc: 0x7d99a4, rc: 0x2461a8, roof: Roof.PLAIN, floor: 2.6 }); box(x + 1.4, y - 2.4, [0.22, 0.97], 4.4, 0.14, b + 0.95, b + 1.1, plain(0xc8372d, 0xf4f4f0, { airy: true })); }
  for (const [x, y] of [[-4852, 1757], [-4850.6, 1751], [-4849.4, 1745]]) if (inKit(x, y)) { const b = heightAt(x, y); box(x, y, [0.98, 0.17], 11, 3.4, b + 3.8, b + 4.3, plain(0xd9dcdb, 0xf6f6f3)); for (const e of [-4, 4]) turn(x + e, y + e * 0.17, [[b, 0.16], [b + 3.8, 0.16]], 0x8d979c); }
  for (const [x, y, l, w] of HEADS) { if (!inKit(x, y)) continue; const b = heightAt(x, y), u: P = [0.2, -0.98]; box(x, y, u, l, w, b - 0.4, b + 3.6, { wall: Wall.GLASS, wc: 0x5a7886, rc: 0x4b5760, roof: Roof.PLAIN, floor: 3.6 }); box(x, y, u, l + 1.4, w + 1.4, b + 3.6, b + 4, plain(0xd9dcdb, 0x59646c)); box(x + 1, y - l * 0.5 - 4, u, 2.4, 2.4, b, b + 1.9, plain(0xe6e2d8, 0xf4f4f0)); }
  for (const [p, h, wc, rc] of SHEDS) { const q = ccw(p), b = Math.min(...q.map(o => heightAt(...o))); prism(q, b - 0.6, b + h, { wall: Wall.PLAIN, wc, rc, roof: rc === 0x35506e ? Roof.SOLAR : Roof.METAL }); }
  for (let k = 0; k < 120; k++) { const i = k % POND.length, p = POND[i], q = POND[(i + 1) % POND.length], t = hash(k, 1445), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, o = 2.4 + hash(k, 1446) * 1.8, x = p[0] + (q[0] - p[0]) * t + ((q[1] - p[1]) / l) * o, y = p[1] + (q[1] - p[1]) * t - ((q[0] - p[0]) / l) * o; if (!clear(x, y, 0.8)) continue; if (k % 9 === 0) add({ k: "palm", x, y, b: heightAt(x, y), h: 6 + hash(k, 1447) * 2, r: 2.4, seed: k }); else add({ k: "tree", x, y, b: heightAt(x, y), r: 0.7 + hash(k, 1448) * 0.6, h: 1 + hash(k, 1449), kind: "bush", seed: k }); }
  { const x = -4858, y = 1768, b = heightAt(x, y); if (inKit(x, y)) { box(x, y, [0.2, -0.98], 1.2, 0.8, b, b + 13, plain(0x2461a8, 0x2f7fc4)); for (const [k, h] of [9.4, 10.9, 12.4].entries()) box(x, y, [0.98, 0.2], 6.4 - k * 1.2, 0.7, b + h, b + h + 0.7, plain(0xf4f4f0, 0xffffff)); for (const [k, o] of [-3.4, 3.4].entries()) { turn(x + o, y - 5, [[b, 0.12], [b + 10.6, 0.08]], 0xe9ebea); if (k) add({ k: "flag", x: x + o, y: y - 5, t: b + 10.4, g: 1.9 }); } } }

  /** A low wall round the edge of a roof. */
  function edging(p: P[], z: number, h: number, w: number, wc: number, rc: number) { p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2 - (u[1] * w) / 2, (a[1] + b[1]) / 2 + (u[0] * w) / 2, u, l + w * 0.4, w, z, z + h, plain(wc, rc)); }); }
}
