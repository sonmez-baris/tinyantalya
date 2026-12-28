// Aktur Park, the fair across the boulevard from 5M Migros, with its car park: every ride where it stands on the satellite image,
// what it looks like taken from visitors' photographs, some of them out of the big wheel's cabins. The wheel itself turns, so the
// viewer draws it (src/wheel.ts); here are only its legs and the café it dips into.
import { builder, type Kit as Base } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, disc, hash, inside, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Prism, Roof, type Shape, Tex, Wall } from "./shapes.ts";

type P3 = [number, number, number];
type Kit = Base & { clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number, colour?: number): void };

/** The way most of the park is laid out: up along the halls, and across them towards the boulevard. */
const U: P = [0.755, 0.656], V: P = [0.656, -0.755];
/** Heart of Antalya: its foot, the way its rim runs, the hub's height, the rim's radius and that of the ring of cabins, all in metres. */
export const WHEEL = { x: -3579, y: -1819.5, u: [0.821, -0.571] as P, hub: 47, rim: 39.4, ring: 42, cabins: 42 };
const N: P = [-WHEEL.u[1], WHEEL.u[0]];   // along its axle, away from the viewer

const ZONE: P[] = [[-3798, -1848], [-3798, -1872], [-3786, -1888], [-3776, -1912], [-3750, -1916], [-3740, -1946], [-3728, -1972], [-3694, -2012], [-3664, -1992], [-3650, -1990], [-3634, -1980], [-3612, -1962], [-3609, -2004], [-3584, -2034], [-3570, -2033], [-3549, -2016], [-3517, -1992], [-3500, -1977], [-3491, -1969], [-3477, -1949], [-3448, -1917], [-3431, -1899], [-3427, -1888], [-3424, -1862], [-3435, -1824], [-3437, -1757], [-3500, -1757], [-3560, -1757], [-3630, -1758], [-3715, -1762], [-3762, -1766], [-3764, -1842]];
const xs = ZONE.map(p => p[0]), ys = ZONE.map(p => p[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
const HERE = GX < X1 && GX + TW > X0 && GY < Y1 && GY + TH > Y0;
/** Whatever grows or stands here is drawn below. */
export const aktur = (x: number, y: number) => HERE && x > X0 && x < X1 && y > Y0 && y < Y1 && inside(ZONE, x, y);
export const CLEARED_AKTUR: P[][] = [ZONE];
/** OpenStreetMap's outlines of halls and rides here, and the drive that now ends at the tents. */
export const REPLACED_AKTUR = [956237794, 956237795, 956237796, 956237797, 956237798, 956237799, 956237800, 956237801, 956237802, 956237803, 1220103886, 1220103887, 1302090909];
export const DRIVE = 337091994;

const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p);
const at = (x: number, y: number, a: number, b: number): P => [x + U[0] * a + V[0] * b, y + U[1] * a + V[1] * b];
/** A square-cornered outline round (x, y), `a` long up along the halls and `b` across. */
const quad = (x: number, y: number, a: number, b: number): P[] => ccw([at(x, y, -a / 2, -b / 2), at(x, y, -a / 2, b / 2), at(x, y, a / 2, b / 2), at(x, y, a / 2, -b / 2)]);

// ---- the ground --------------------------------------------------------------------------------------------
const KART: P[] = [[-3794, -1853], [-3790, -1848], [-3783, -1846], [-3760, -1846.6], [-3738, -1848], [-3728, -1851], [-3719, -1857], [-3716, -1863], [-3717, -1871], [-3724, -1880], [-3734, -1887], [-3744, -1894], [-3752, -1899], [-3762, -1901], [-3770, -1898], [-3774, -1890], [-3776, -1884], [-3786, -1876], [-3791, -1866]];
/** Rows of tyres that make the track wind. */
const TYRES: P[][] = [[[-3785, -1857.6], [-3777, -1856.6], [-3768, -1855.8], [-3755, -1856.2], [-3746, -1857.8], [-3737, -1857.6], [-3731, -1860.6], [-3729, -1865], [-3731, -1870], [-3737, -1875.6], [-3744, -1880.4], [-3751, -1885], [-3764, -1893.4]], [[-3790, -1865.8], [-3782, -1864], [-3770, -1863.2], [-3756, -1863.6], [-3746, -1864.8], [-3739, -1869.6]], [[-3777, -1874], [-3769, -1870.8], [-3757, -1869], [-3752, -1873.6], [-3747, -1881.4]], [[-3774.6, -1887], [-3774, -1884], [-3769, -1881.4], [-3761, -1877.6]], KART];
const JUNIOR: P[] = [[-3722, -1828], [-3718, -1829], [-3713, -1833], [-3711, -1840], [-3706, -1845], [-3699, -1847], [-3696, -1853], [-3698, -1860], [-3704, -1866], [-3710, -1868], [-3715, -1862], [-3724, -1852], [-3733, -1846], [-3744, -1844], [-3749, -1840], [-3750, -1833], [-3745, -1829], [-3734, -1829.6]];
const ISLES: P[][] = [[[-3744, -1834], [-3742, -1834.6], [-3736, -1836.4], [-3728, -1835.6], [-3722, -1832.4], [-3721.4, -1834], [-3725, -1840.4], [-3736, -1842], [-3743, -1840]], [[-3722, -1850.4], [-3718, -1849.6], [-3711.6, -1851], [-3705, -1856], [-3708, -1858.6], [-3714, -1855.6]]];
/** Where the fair is paved. */
const PAVED: P[] = [[-3750, -1898], [-3744, -1894], [-3724, -1880.4], [-3716, -1871], [-3709, -1868.6], [-3697, -1862], [-3684, -1854], [-3660, -1835], [-3636, -1819], [-3606, -1786], [-3600, -1789], [-3560, -1806], [-3537, -1822], [-3520, -1829], [-3534, -1850], [-3534, -1858], [-3553, -1879], [-3548, -1898], [-3521, -1922], [-3511, -1935], [-3498, -1950], [-3492, -1970], [-3503, -1978], [-3519, -1990], [-3550, -2015], [-3568, -2010], [-3582, -2004], [-3572, -1978], [-3581, -1967], [-3602, -1958], [-3620, -1956], [-3640, -1964], [-3652, -1976], [-3664, -1974], [-3682, -1956], [-3694, -1938], [-3712, -1938], [-3727, -1943], [-3740, -1922], [-3750, -1908]];
const GREEN: P[] = [[-3601, -1783], [-3594, -1780.4], [-3582, -1779.6], [-3566, -1784], [-3548, -1793], [-3533, -1804], [-3518, -1813], [-3517, -1816], [-3529, -1826], [-3534, -1824], [-3546, -1820], [-3560, -1810], [-3572, -1795], [-3590, -1791.6]];
/** Kerbs with trees on them, in the car park; the cars stand along both sides. */
const KERBS: P[][] = [[[-3512, -1818], [-3456, -1877]], [[-3508, -1853], [-3470, -1896]], [[-3492, -1807], [-3463, -1836]], [[-3476, -1791], [-3452, -1816]], [[-3462, -1845], [-3442, -1868]]];
const TENTS: { p: P[]; c: number }[] = ([
  [[[-3533.5, -1859.4], [-3551, -1878.4], [-3530, -1888.4], [-3519.6, -1876]], 0x2f6f6c], [[[-3541.6, -1876], [-3550.6, -1886], [-3540.4, -1899.4], [-3530, -1888.4]], 0x3f56b4], [[[-3530, -1888.4], [-3540.4, -1899.4], [-3529.4, -1911], [-3518, -1901]], 0xc9402f], [[[-3518, -1901], [-3529.4, -1911], [-3520.4, -1921.6], [-3507, -1910]], 0x2f7560],
  [[[-3504.6, -1887], [-3518, -1901], [-3507, -1910], [-3494.6, -1898]], 0xd9ccae], [[[-3507, -1910], [-3520.4, -1921.6], [-3510.4, -1932], [-3498, -1920]], 0x3d52ae], [[[-3494.6, -1898], [-3507, -1910], [-3498, -1920], [-3484.6, -1907]], 0xc9402f],
] as [P[], number][]).map(([p, c]) => ({ p: ccw(p), c }));

export function akturGround(paint: Kit["paint"]) {
  if (!HERE) return;
  const off = (o: number) => o !== C.LINE && o !== C.SIDEWALK && o !== C.KERB;
  const band = (l: P[], w: number, c: number, only: (o: number) => boolean = off, caps = true) => { for (const q of thick(l, w, caps)) paint(ccw(q), c, only); };
  const blot = (x: number, y: number, a: number, b: number, c: number) => paint(Array.from({ length: 20 }, (_, i): P => { const t = i * 0.31416, k = 0.8 + hash(i, Math.round(x), 1200) * 0.4; return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k]; }), c, o => o === C.EARTH);
  paint(ZONE, C.EARTH, off);
  for (const [x, y, a, b] of [[-3745, -1795, 14, 16], [-3725, -1806, 9, 10], [-3768, -1790, 9, 14], [-3735, -1822, 10, 7], [-3640, -1975, 14, 8], [-3625, -1970, 13, 8], [-3715, -1965, 16, 12], [-3695, -1985, 12, 14], [-3755, -1912, 14, 5], [-3470, -1773, 16, 8]]) blot(x, y, a, b, C.SOIL);
  for (const [x, y, a, b] of [[-3728, -1788, 5, 5], [-3752, -1782, 6, 5], [-3700, -1826, 6, 5], [-3690, -1848, 7, 5], [-3702, -1945, 7, 4], [-3720, -1950, 6, 5], [-3675, -1985, 7, 4], [-3655, -1801, 9, 5], [-3440, -1880, 5, 9], [-3441, -1800, 4, 14], [-3520, -1770, 9, 3]]) blot(x, y, a, b, C.WOODS);
  band([[-3496, -1800], [-3530, -1786], [-3570, -1776], [-3610, -1770], [-3650, -1772], [-3680, -1782], [-3704, -1800], [-3719, -1826]], 7, C.DUNE);
  // the car park: earth rolled hard, trodden pale along its lanes
  paint([[-3516, -1820], [-3533, -1850], [-3517, -1872], [-3506, -1884], [-3488, -1900], [-3480, -1912], [-3492, -1936], [-3500, -1948], [-3479, -1950], [-3449, -1917], [-3432, -1898], [-3427, -1862], [-3438, -1824], [-3440, -1780], [-3480, -1778], [-3500, -1800]], C.SHOULDER, off);
  for (const l of KERBS) { band(l, 1.5, C.RIM, off, false); band(l, 1, C.WOODS, () => true, false); }
  paint(PAVED, C.FAIR, off);
  // the karting: asphalt, and a small track of pale concrete for children
  paint(KART, C.TARMAC); paint(JUNIOR, C.KORDON); for (const p of ISLES) paint(p, C.SOIL); paint([[-3748, -1899], [-3741, -1896], [-3728, -1914], [-3736, -1919]], C.TARMAC);
  paint(GREEN, C.MOWN); band([[-3600, -1782], [-3582, -1778.8], [-3566, -1783], [-3548, -1792], [-3532, -1803], [-3517, -1812.6]], 1.1, C.KORDON, () => true, false);
  paint([[-3604, -1836], [-3585, -1849], [-3563, -1836], [-3553, -1826], [-3553, -1802], [-3572, -1790], [-3592, -1804]], C.PLAZA, o => o === C.FAIR); for (const [x, y] of FEET) paint(quad(x, y, 4.6, 4.6), C.PLAZA);
  paint(quad(-3630, -1796, 44, 21), C.HARD); paint(ccw([[-3716, -1871.4], [-3704.6, -1869.6], [-3694, -1881], [-3701, -1887], [-3709.4, -1877]]), C.HARD); paint(ccw([[-3498.6, -1882], [-3488, -1874.6], [-3480, -1883], [-3490, -1892]]), C.HARD);
  { const p = ccw([[-3708.6, -1876], [-3704, -1870.6], [-3694.4, -1880], [-3701, -1885.4]]); for (const e of thick([...p, p[0]], 0.24, false)) paint(e, C.LINE); }
  paint(ccw([[-3738, -1922], [-3722, -1911.6], [-3712, -1920.6], [-3727, -1941]]), C.ROSE); paint(ccw([[-3728.6, -1925], [-3722.6, -1920], [-3718.6, -1925], [-3724, -1931]]), C.TERRACE); paint(ccw([[-3677, -1957], [-3664, -1945.6], [-3656, -1955], [-3669, -1966]]), C.PLAZA);
  paint(disc(-3598, -1853, 6.7, 30), C.PLAZA); paint(disc(-3598, -1853, 3, 6), C.TARTAN); paint(disc(-3555, -1945, 10.6, 30), C.PLAZA); paint(disc(-3668.6, -1895.6, 7.6, 26), C.RIM); paint(disc(-3668.6, -1895.6, 7, 26), C.WATER);
  paint(quad(-3645, -1878, 15, 14), C.PLAZA); paint(quad(-3587, -1876, 7, 9), C.GRAVEL); paint(quad(-3539, -1995, 39, 15), C.DUNE); paint(quad(-3660, -1907.6, 27, 13), C.ROSE); paint(quad(-3628.6, -1910.4, 17, 16), C.TARTAN); paint(quad(-3574, -1951, 13, 9), C.BRICKS); paint(quad(-3571, -2019.4, 20.6, 16), C.RUBBER);
}

// ---- what stands on it -------------------------------------------------------------------------------------
/** Where the wheel's eight legs stand: four well out in front and behind, four under the rim. */
const FEET: P[] = ([[-8.3, -22.8], [8.3, -22.8], [-8.3, 22.8], [8.3, 22.8], [-16.6, -5.6], [16.6, -5.6], [-16.6, 5.6], [16.6, 5.6]] as P[]).map(([a, b]) => [WHEEL.x + WHEEL.u[0] * a + N[0] * b, WHEEL.y + WHEEL.u[1] * a + N[1] * b]);
const WHITE = 0xa6abae, SNOW = 0xf6f5f0, GOLD = 0xf2c230, ORANGE = 0xee7b24, RED = 0xd2352c, SKY = 0x3f9fd8, TEAL = 0x2f9a94, PURPLE = 0x8a3f9c, PINK = 0xe5669c, LIME = 0x7cbc3c, INK = 0x2f3338, SILVER = 0xc3c8ca;
const GAY = [RED, GOLD, SKY, LIME, PINK, ORANGE];

/** The wheel's legs and axle, in the order given: the viewer lights them up at night with the wheel. */
export function wheelLegs(base: number): Shape[] {
  const top = base + WHEEL.hub, on = (a: number, b: number, h: number): P3 => [WHEEL.x + WHEEL.u[0] * a + N[0] * b, WHEEL.y + WHEEL.u[1] * a + N[1] * b, h], out: Shape[] = [];
  const rod = (a: P3, b: P3, r: number, c = WHITE) => out.push({ k: "limb", from: a, to: b, r0: r, r1: r, c, dark: true });
  const part = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (const s of [-1, 1]) {
    const head = on(0, s * 6.4, top), outer = [-1, 1].map(e => on(e * 8.3, s * 22.8, base)), inner = [-1, 1].map(e => on(e * 16.6, s * 5.6, base));
    for (const f of [...outer, ...inner]) rod(head, f, 0.62);
    for (const t of [0.44, 0.66, 0.86]) {   // tubes that tie the four together
      const [a, b, c, d] = [...outer, ...inner].map(f => part(head, f, t));
      rod(a, b, 0.34); rod(a, c, 0.3); rod(b, d, 0.3); if (t > 0.5) { rod(c, d, 0.3); rod(part(a, b, 0.5), part(head, part(outer[0], outer[1], 0.5), t + 0.2), 0.26); }
    }
    for (const [a, b] of [[0, 2], [1, 3]]) { const f = [...outer, ...inner]; rod(part(head, f[a], 0.66), part(head, f[b], 0.86), 0.24); rod(part(head, f[a], 0.86), part(head, f[b], 0.66), 0.24); }
  }
  out.push({ k: "limb", from: on(0, -7.4, top), to: on(0, 7.4, top), r0: 1.5, r1: 1.5, c: 0xa82a22, dark: true });
  return out;
}

export function akturShapes(kit: Kit) {
  if (!HERE) return;
  const { add, box, heightAt, clear, person, car } = kit, { prism, turn } = builder(kit), base = (x: number, y: number) => heightAt(x, y);
  const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ roof: Roof.PLAIN, wc, rc, bright: true, ...o });
  const rod = (a: P3, b: P3, r: number, c: number, neon?: number, r1 = r) => add({ k: "limb", from: a, to: b, r0: r, r1, c, dark: true, neon });
  const bulb = (x: number, y: number, h: number, neon: number, r = 0.2) => add({ k: "lathe", x, y, prof: [[h, r], [h + r * 1.6, r * 0.8]], tex: Tex.PLAIN, c: SNOW, seed: 1, neon });
  const cone = (x: number, y: number, b: number, r: number, rise: number, gores: number[], neon = 0xffd9a0) => {   // a striped canopy with lights round its edge
    add({ k: "lathe", x, y, prof: [[b, r], [b + 0.5, r], [b + 0.5 + rise * 0.55, r * 0.45], [b + 0.5 + rise, 0.2]], tex: Tex.PLAIN, c: gores[0], seed: 1, gores });
    for (let k = 0; k < r * 4; k++) { const a = (k / (r * 4)) * 6.2832; bulb(x + Math.cos(a) * r, y + Math.sin(a) * r, b + 0.1, neon); }
  };
  const fence = (l: P[], c = SILVER, h = 1) => walk(l, 1.6, 0, (x, y, dx, dy) => { const g = base(x, y); box(x + dx * 0.8, y + dy * 0.8, [dx, dy], 1.6, 0.14, g + h - 0.22, g + h, { ...plain(c), airy: true }); box(x, y, [dx, dy], 0.16, 0.16, g, g + h, { ...plain(c), airy: true }); });
  const ring = (x: number, y: number, r: number, c = SILVER) => fence([...disc(x, y, r, 18), disc(x, y, r, 18)[0]], c);
  /** Seats, animals, cars: something small and round of every colour, going round. */
  const pods = (x: number, y: number, h: number, r: number, n: number, colours: number[], size = 0.8, neon?: number[]) => { for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832 + 0.2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, c = colours[k % colours.length]; add({ k: "lathe", x: px, y: py, prof: [[h, size * 0.7], [h + size * 0.6, size], [h + size * 1.3, size * 0.45]], tex: Tex.PLAIN, c, seed: k, neon: neon && neon[k % neon.length] }); } };
  const merry = (x: number, y: number, r: number, gores: number[], animals: number[], neon: number) => { const g = base(x, y); turn(x, y, [[g, r + 0.6], [g + 0.5, r + 0.6]], 0xb59a7c); pods(x, y, g + 0.5, r * 0.78, Math.round(r * 2.4), animals, 0.6); turn(x, y, [[g + 0.5, 1.1], [g + 4, 1.1]], GOLD); for (let k = 0; k < 10; k++) { const a = k * 0.628; rod([x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, g + 0.5], [x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, g + 4], 0.08, 0xc9a227); } cone(x, y, g + 3.8, r, r * 0.42, gores, neon); };
  /** A ride without a roof: a floor, a mast in the middle and arms that carry the seats. */
  const spinner = (x: number, y: number, r: number, n: number, colours: number[], hub: number, lift: number, neon: number[], floor = 0xcfc9bf) => {
    const g = base(x, y); turn(x, y, [[g, r * 0.95], [g + 0.35, r * 0.95]], floor); ring(x, y, r + 0.7); turn(x, y, [[g + 0.3, r * 0.26], [g + lift * 0.7, r * 0.16], [g + lift, r * 0.24], [g + lift + 0.9, 0.2]], hub);
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832 + 0.2; rod([x, y, g + lift * 0.7], [x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, g + 1.6], 0.14, colours[k % colours.length], neon[k % neon.length]); }
    pods(x, y, g + 0.9, r * 0.74, n, colours, Math.min(0.95, r * 0.19));
  };
  /** A shed: walls, and a roof in strips up to its ridge, which runs from a to b. */
  const shed = (a: P, b: P, w: number, eave: number, ridge: number, rc: number, wc: number, o: Partial<Prism> = {}) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [-u[1], u[0]], g = base((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), k = Math.max(3, Math.ceil((ridge - eave) / 0.22)), step = w / 2 / k;
    for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const d = (i + 0.5) * step * s, t = g + ridge - ((ridge - eave) * (i + 0.5)) / k, tone = (n[0] * s * 0.916 - n[1] * s * 0.401 > 0 ? 1 : 0.86); box((a[0] + b[0]) / 2 + n[0] * d, (a[1] + b[1]) / 2 + n[1] * d, u, l, step + 0.02, g - 0.5, t, { wc, rc: shade(rc, tone), roof: Roof.METAL, bright: true, ...o }); }
  };
  const flat = (p: P[], h: number, rc: number, wc: number, o: Partial<Prism> = {}) => { const [x, y] = p[0], g = base(x, y); prism(ccw(p), g - 0.5, g + h, { wc, rc, roof: Roof.METAL, bright: true, ...o }); };
  /** Rails on a spine that is held up by posts: x, y and height over the ground. */
  const track = (l: P3[], rail: number, spine: number, post: number, neon?: number) => {
    const g = base(l[0][0], l[0][1]); let run = 0;
    l.slice(1).forEach((q, i) => {
      const p = l[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n: P = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
      for (const s of [-0.5, 0.5]) rod([p[0] + n[0] * s, p[1] + n[1] * s, g + p[2]], [q[0] + n[0] * s, q[1] + n[1] * s, g + q[2]], 0.13, rail, neon); rod([p[0], p[1], g + p[2] - 0.5], [q[0], q[1], g + q[2] - 0.5], 0.17, spine);
      for (; run < d; run += 3.2) { const t = run / d, h = p[2] + (q[2] - p[2]) * t; if (h > 1) rod([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, g], [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, g + h - 0.5], 0.13, post); } run -= d;
    });
  };
  /** A post painted in rings like a stick of candy. */
  const candy = (a: P3, b: P3, r: number, one: number, two: number, long: number, neon?: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(l / long), p = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) rod(p(k / n), p((k + 1) / n), r, k & 1 ? two : one, k & 1 ? undefined : neon); };
  /** A square mast of lattice, its colours from the ground up: [height, colour]. */
  const mast = (x: number, y: number, w: number, bands: P[], neon: number) => {
    const g = base(x, y), c = (h: number) => bands.find(b => h < b[0])?.[1] ?? bands.at(-1)![1], top = bands.at(-1)![0], q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P[]).map(([i, j]): P => [x + i * w / 2, y + j * w / 2]);
    for (let h = 0; h < top; h += w * 1.1) { const t = Math.min(top, h + w * 1.1); q.forEach((p, i) => { const o = q[(i + 1) % 4]; rod([p[0], p[1], g + h], [p[0], p[1], g + t], 0.19, c(h), i & 1 ? undefined : neon); rod([p[0], p[1], g + h], [o[0], o[1], g + t], 0.1, c(h)); }); }
    for (let k = 0; k < 8; k++) { const a = k * 0.785, r = w * 0.8; for (let j = 0; j < 6; j++) { const f = (v: number): P3 => [x + Math.cos(a) * r * Math.sin(v), y + Math.sin(a) * r * Math.sin(v), g + top + r - r * Math.cos(v)]; rod(f((j * Math.PI) / 6), f(((j + 1) * Math.PI) / 6), 0.07, WHITE, neon); } }
  };

  // ---- Heart of Antalya: the legs, and under it the black café with the deck where one gets on
  {
    const g = base(WHEEL.x, WHEEL.y), on = (a: number, b: number): P => [WHEEL.x + WHEEL.u[0] * a + N[0] * b, WHEEL.y + WHEEL.u[1] * a + N[1] * b];
    for (const s of wheelLegs(g)) add(s);
    const deck = (a: number, b: number, l: number, w: number, lo: number, hi: number, o: Partial<Prism>) => box(...on(a, b), WHEEL.u, l, w, g + lo, g + hi, o);
    deck(0, 0, 30, 9, 0, 1.9, plain(0x3a3e43, 0xc6a03c)); deck(0, -6, 26, 5, 0, 3.4, { wall: Wall.GLASS, wc: INK, rc: 0x474c52, roof: Roof.METAL }); deck(0, 6, 26, 4, 0, 3.4, { wall: Wall.GLASS, wc: INK, rc: 0x474c52, roof: Roof.METAL });
    for (const e of [-1, 1]) { deck(e * 17.6, -3, 8, 11, 0, 3, { wall: Wall.GLASS, wc: INK, rc: 0x50565c, roof: Roof.METAL }); deck(e * 14, 0, 0.3, 8, 1.9, 3, plain(SNOW, SNOW, { airy: true })); }
    deck(0, -8.7, 13, 0.3, 3.2, 4.4, plain(0x2a2c30, 0x2a2c30, { neon: 0xe8a02c })); deck(0, -8.9, 9, 0.2, 3.5, 4.1, plain(GOLD, GOLD, { neon: 0xffc23c }));
    for (const [a, b] of [[-8, -12.6], [-3.6, -13], [3.6, -13], [8, -12.6], [13, -11.6]]) { const [x, y] = on(a, b), h = base(x, y); turn(x, y, [[h, 0.1], [h + 2.3, 0.1]], WHITE); turn(x, y, [[h + 2.2, 1.7], [h + 2.9, 0.1]], RED); }
    for (const [a, b] of [[-24, 9], [-21, 14], [22, 10], [24, 3], [27, -4], [18, -14], [-20, -13]]) { const [x, y] = on(a, b); add({ k: "palm", x, y, b: base(x, y), h: 5 + hash(Math.round(a), 1201) * 3, r: 2.4, seed: Math.round(x * 3) }); }
  }

  // ---- halls, sheds and stalls
  shed([-3677.4, -1863], [-3654, -1842.4], 17.4, 5.2, 7.6, 0xb8503f, 0xd8cdbb); flat([[-3683, -1865.4], [-3677.4, -1870.6], [-3672, -1870.6], [-3681, -1861]], 4.6, 0xa9483a, 0xd8cdbb);
  walk([[-3671, -1870.4], [-3648.4, -1850.4]], 2.1, 1, (x, y, dx, dy, d) => { const g = base(x, y); box(x, y, [dx, dy], 2, 0.3, g + 3.4, g + 5, plain(GAY[Math.floor(d / 2.1) % 6], SNOW, { neon: shade([0xff4a3c, 0xffc23c, 0x3c9cff, 0x5cff6a, 0xff5cc0, 0xff8a2c][Math.floor(d / 2.1) % 6], 0.8) })); });   // the painted front of the dodgems
  shed([-3664.6, -1814.4], [-3654, -1824.6], 14.6, 5, 5.6, 0x5a5f67, 0x74787e); box(-3659.4, -1819.4, V, 13, 1.7, base(-3659, -1819), base(-3659, -1819) + 6, plain(SNOW));
  shed([-3679, -1823.4], [-3667.6, -1836.6], 14, 4.4, 5.4, 0xb9c0c2, 0xd9dcda); box(-3678.4, -1824.4, V, 6, 13.6, base(-3678, -1824), base(-3678, -1824) + 5, plain(0xe6e3d8)); box(-3673.4, -1841.4, U, 6.4, 5, base(-3673, -1841), base(-3673, -1841) + 3.4, plain(SNOW));
  flat([[-3693, -1865], [-3685, -1861], [-3682.4, -1866.4], [-3690, -1872]], 3.6, 0xe9e6dc, 0xd6cfc2); flat(quad(-3696, -1865, 4, 4), 3, 0xeceae2, 0xd6d2c8);
  prism(quad(-3687, -1873.8, 15, 9.4), base(-3687, -1874), base(-3687, -1874) + 2.6, { roof: Roof.VAULT, slope: 2.4, rc: 0xe0d6c2, wc: 0xd3c8b2 });
  shed([-3683, -1933.6], [-3672.4, -1943], 21, 4.4, 6.4, 0x9c4238, 0xe2b24a); flat([[-3690, -1939], [-3677, -1929.6], [-3674.4, -1933.4], [-3687.4, -1943]], 5, 0x4f6d70, 0xc9b48a);
  walk([[-3680, -1954], [-3667.6, -1943]], 1.7, 0.8, (x, y, dx, dy, d) => { const g = base(x, y); box(x + 0.4, y - 0.5, [dx, dy], 1.66, 0.4, g + 2.9, g + 4.6, plain(GAY[Math.floor(d / 1.7) % 6], GOLD, { neon: Math.floor(d / 1.7) & 1 ? 0xffb03c : 0xff5a3c })); });
  shed([-3623.4, -1949.6], [-3611, -1940.2], 10.6, 5, 6.6, 0xf0ede4, 0xe6d6b0); flat([[-3638.4, -1956.4], [-3626.6, -1947], [-3623.4, -1951.4], [-3635, -1960]], 3.6, 0x565c63, 0xd6cfc2); box(-3632.2, -1951, [0.79, 0.61], 14.6, 1.8, base(-3632, -1951), base(-3632, -1951) + 3.9, plain(SNOW, 0xf4f1e8, { neon: 0xc9a868 }));
  shed([-3603, -1950.4], [-3580.6, -1934.6], 14.4, 4.6, 8.6, 0x92403a, 0xe9e2d4); flat([[-3611.4, -1946.6], [-3601.6, -1939.4], [-3596, -1948], [-3604.4, -1956]], 4.8, 0x9c4840, 0xe3dccf); prism(ccw([[-3604.4, -1938], [-3587, -1926], [-3583.4, -1931.6], [-3600.6, -1943.6]]), base(-3594, -1935) + 3.4, base(-3594, -1935) + 4.2, { roof: Roof.PANEL, rc: 0x4c6a64, wc: 0x6d5a4c }); for (let k = 0; k < 7; k++) { const x = -3604 + k * 2.8, y = -1937.6 + k * 1.94, g = base(x, y); turn(x, y, [[g, 0.13], [g + 3.6, 0.13]], 0x6d5a4c); bulb(x + 0.6, y - 1, g + 3, 0xffc98a, 0.3); }
  flat([[-3598.4, -1993.6], [-3586, -2001], [-3593, -2012], [-3606, -2002.6]], 4.2, 0xa3a7a4, 0xcfc9bd); flat([[-3588, -2005], [-3581, -2010.6], [-3587, -2022], [-3593, -2013]], 4.4, 0x9a4038, 0xd8cdbb);
  shed([-3536.6, -1920], [-3528, -1927.6], 8.4, 4, 5.4, 0xf0eee6, 0xe3ded2); shed([-3593, -1862.4], [-3584.4, -1871], 13, 4.6, 5.4, 0xb9b7ad, 0x9fb59a); box(-3582.4, -1859.6, V, 6, 5, base(-3582, -1860), base(-3582, -1860) + 3, plain(0xd9d4c8, 0x9c4840)); box(-3595.4, -1857.6, U, 3, 7, base(-3595, -1858), base(-3595, -1858) + 3, plain(0xeceae4, 0xf4f3ee));
  box(-3527.6, -1839, [0.69, 0.72], 21, 4, base(-3528, -1839), base(-3528, -1839) + 3.6, { wall: Wall.MALL, wc: 0xd2352c, rc: 0xf0ede6, roof: Roof.PLAIN, bright: true }); box(-3531.4, -1836, [0.69, 0.72], 19, 3, base(-3531, -1836), base(-3531, -1836) + 2.8, plain(0x5a5550, 0x4c4a48));
  for (const [x, y, a, b, h, rc] of [[-3779, -1890, 3, 11, 3, 0xf0eee8], [-3773, -1901, 6, 5, 3.2, 0xa9483a], [-3766.6, -1904.6, 6, 6, 3.4, 0xe3e6e4], [-3746.4, -1909, 7, 5, 3, 0x7a8a78], [-3743, -1915, 4, 3.6, 2.8, 0xeceae2], [-3740, -1920, 3.4, 3, 2.8, 0xe3dccf], [-3690.4, -1927, 7, 7.6, 3.2, 0xeceae2], [-3693.4, -1932.6, 3.6, 6, 3, 0xf4f1e8], [-3667.6, -1985, 4, 7.4, 3, 0xe9e0c8], [-3663.4, -1982.4, 3.4, 6.4, 2.8, 0xa3a9a6], [-3656.6, -1982, 5.4, 6.4, 3, 0x8fae7c], [-3679, -1998.4, 6.4, 3.4, 2.8, 0xeceadf], [-3673, -1994.6, 3, 2.4, 2.4, 0xc9c4ba], [-3642, -1960.6, 10, 4, 3, 0xbab4a8], [-3632, -1964, 5, 5, 2.8, 0xe6e2d8], [-3636.4, -1974, 4, 5.4, 2.8, 0xa84c42], [-3735.6, -1816, 4, 2.4, 2.4, 0xeceae2], [-3729, -1820, 4, 4, 2.6, 0xb04a42], [-3522.4, -1975.4, 5, 8, 3.2, 0xeceae2], [-3690, -1770, 13, 11, 4, 0x8f9694], [-3680, -1770, 9, 9, 3.6, 0x9ba2a0], [-3498, -1890.4, 5, 11, 3.2, 0xa3aaa8], [-3488, -1901, 4, 15, 3, 0xeceae4], [-3514, -1896, 7, 3, 3, 0xf0efe9], [-3509, -1888, 5, 3, 2.8, 0xf0efe9], [-3513, -1873.4, 5, 4, 2.8, 0xeceae2], [-3516, -1877.4, 4.6, 5, 2.6, 0x7a6a62], [-3552, -1881.6, 5, 3, 2.8, 0xf0efe9], [-3544.6, -1896, 3.4, 8, 3, 0xf0efe9], [-3549, -1891, 6, 4, 3, 0xcfc0a4]]) box(x, y, U, a, b, base(x, y) - 0.4, base(x, y) + h, { wc: 0xd9d3c7, rc, roof: Roof.METAL, bright: true });
  shed([-3553, -1768], [-3533, -1767.6], 10, 3.6, 5.4, 0xa9463a, 0xe3d9c8);   // the house by the northern gate
  // the red kiosk by the drive, and the ticket office in its bend
  flat([[-3487, -1939], [-3477, -1929.6], [-3473, -1933], [-3481, -1945]], 3.4, 0xeceae4, 0xc9382f); box(-3485.6, -1936, U, 12, 2, base(-3486, -1936), base(-3486, -1936) + 2.6, plain(0x4a4f55)); for (const [a, b, c, d] of [[-3495, -1950, -3491.4, -1956], [-3491.4, -1956, -3492, -1960.6]]) { const l = Math.hypot(c - a, d - b); box((a + c) / 2, (b + d) / 2, [(c - a) / l, (d - b) / l], l + 0.6, 2.8, base(a, b), base(a, b) + 3, plain(0xd9d3c7, 0xf4f3ee, { neon: 0x6a5a3c })); }

  // ---- the tents over the children's corner
  for (const { p, c } of TENTS) { const g = Math.max(...p.map(q => base(...q))); prism(p, g + 4, g + 4.2, { roof: Roof.TENT, slope: 0.42, rc: c, wc: shade(c, 0.8), airy: false }); for (const q of p) turn(...q, [[base(...q), 0.16], [g + 4.2, 0.16]], WHITE); }
  for (const [a, b, w] of [[[-3552.6, -1877.6], [-3535.4, -1859.4], 3], [[-3531.6, -1859], [-3517.4, -1874], 2.6]] as [P, P, number][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l, w, base(...a), base(...a) + 3.4, { wc: 0xd9d6cc, rc: 0xf0eee8, roof: Roof.METAL }); }
  walk([[-3510.6, -1933], [-3484, -1908]], 2.2, 0, (x, y, dx, dy) => { const g = base(x, y); box(x, y, [dx, dy], 2.1, 0.2, g, g + 1.6, plain(hash(Math.round(x), 1202) < 0.5 ? 0xd9d2c4 : 0xb9b2a6)); });

  // ---- the castle gate on the boulevard
  {
    const stone = 0xcdb9a6, look = { wall: Wall.STONE, wc: stone, rc: 0xd9c8b6, floor: 4, bright: true, roof: Roof.PLAIN } as const, night = 0x8a1f96, spike = (x: number, y: number, b: number, r: number, t: number) => { turn(x, y, [[b, r], [b + t * 0.35, r]], stone, Tex.STONE); add({ k: "lathe", x, y, prof: [[b + t * 0.35, r * 1.25], [b + t, 0.1]], tex: Tex.STONE, c: 0xb7a491, seed: 3, neon: night }); };
    for (const [x, y, t] of [[-3504.4, -1973, 15], [-3504, -1956, 18]]) {
      const g = base(x, y); box(x, y, [1, 0], 6.4, 6.4, g - 1, g + t * 0.62, look); box(x, y, [1, 0], 7, 7, g + t * 0.6, g + t * 0.65, { ...look, wall: Wall.PLAIN, neon: night }); box(x, y, [1, 0], 4.6, 4.6, g + t * 0.62, g + t, { ...look, neon: 0x5c1266 }); box(x, y, [1, 0], 5.4, 5.4, g + t, g + t + 0.8, { ...look, wall: Wall.PLAIN, neon: night });
      for (const i of [-1, 1]) for (const j of [-1, 1]) { spike(x + i * 3.2, y + j * 3.2, g + t * 0.58, 0.6, 4.4); spike(x + i * 2.5, y + j * 2.5, g + t, 0.5, 3.6); } spike(x, y, g + t + 0.6, 1.5, 8.4);
    }
    const g = base(-3504, -1964); box(-3504, -1964.5, [0, 1], 11, 3.4, g - 1, g + 7.6, look); box(-3501.8, -1964.5, [0, 1], 9, 0.5, g + 7, g + 9.4, plain(0xf0e9e0, 0xf6f1ea, { neon: 0x2cc86a })); for (const y of [-1969, -1964.5, -1960]) spike(-3504.4, y, g + 7.6, 1, 5.6);
    flat([[-3521, -1947], [-3511, -1938.6], [-3502, -1948], [-3513, -1954.4]], 3, 0x4c5a50, 0xc9b79f); prism(ccw([[-3520, -1946.6], [-3511, -1939.4], [-3503, -1948], [-3512.6, -1953.4]]), base(-3511, -1947) + 3.2, base(-3511, -1947) + 3.4, { roof: Roof.TENT, slope: 0.5, rc: 0xf0ede4, wc: 0xd9d6cc });
    box(-3516.4, -1951.8, [0.72, -0.69], 9, 1.8, base(-3516, -1952), base(-3516, -1952) + 3.4, plain(0xb0604a, 0xc9785c, { neon: 0x7a4a2c })); walk([[-3492, -1972], [-3499, -1966]], 0.8, 0, (x, y, dx, dy, d) => { const h = base(x, y); box(x, y, [dx, dy], 0.8, 6, h - 0.5, h + 0.2 + d * 0.06, plain(0xb7a08a, Math.floor(d / 0.8) & 1 ? 0xd9c4ae : 0xc4ae98)); });
  }

  // ---- Korku Tüneli: the ghost train's castle, its front towards the coaster
  {
    const p = ccw([[-3581, -1970], [-3570, -1979], [-3586, -2000], [-3597, -1991]]), g = base(-3584, -1985), front: P = [0.606, 0.795]; prism(p, g - 1, g + 6.4, { wall: Wall.PLAIN, wc: 0xd99a3c, rc: 0xeceae2, roof: Roof.METAL, bright: true });
    p.forEach((a, i) => walk([a, p[(i + 1) % 4]], 1.9, 0.8, (x, y, dx, dy) => box(x, y, [dx, dy], 1.1, 0.7, g + 6.2, g + 7.5, plain(0xd99a3c, 0xeab55c))));
    walk([[-3585, -2001.4], [-3569, -1980.4]], 2.4, 1.2, (x, y, dx, dy, d) => { const k = Math.floor(d / 2.4); box(x, y, [dx, dy], 2.4, 2.4, g, g + 3.6, plain(pick([0x4f7f8c, 0xb9542e, 0x7a4a6c, 0xd9a43c], hash(k, 1203)), 0x8a4f36, { neon: pick([0x2c8a96, 0xc8481c, 0x8a2c96, 0xd98a1c], hash(k, 1203)) })); });
    const tower = (x: number, y: number, r: number, t: number) => { turn(x, y, [[g - 1, r], [g + t, r]], 0xe0a545, Tex.STONE); turn(x, y, [[g + t, r * 1.2], [g + t + 0.7, r * 1.2]], 0xedbb62); add({ k: "lathe", x, y, prof: [[g + t + 0.7, r * 1.15], [g + t + 0.8 + r * 3.2, 0.1]], tex: Tex.PLAIN, c: 0x2f8f86, seed: 5, neon: 0x1c7a6a }); };
    for (const [x, y] of [[-3581, -1970], [-3570.4, -1979.4], [-3586, -1999.6], [-3596.6, -1991]]) tower(x, y, 1.5, 8.6); for (const e of [-1.9, 1.9]) tower(-3578.4 + front[0] * e, -1989.6 + front[1] * e, 1.3, 11);
    turn(-3576.6, -1991, [[g + 3.6, 1.9], [g + 5.4, 1.7], [g + 6.4, 0.9]], RED); turn(-3576.4, -1991.2, [[g + 6.2, 0.9], [g + 7.4, 1.1], [g + 8.4, 0.5]], 0xe9e2cf); for (const e of [-1, 1]) rod([-3576.6 + front[0] * e * 1.2, -1991 + front[1] * e * 1.2, g + 5.6], [-3576.6 + front[0] * e * 6, -1991 + front[1] * e * 6, g + 4.2], 0.7, 0xa82a22, 0xb81c1c);   // the skull in its red cloak
    fence([[-3583, -2003.6], [-3567, -1982.6]]);
  }

  // ---- Twister Coaster: a wild mouse on a yellow scaffold
  {
    const [ox, oy] = [-3560, -2001.4], on = (a: number, b: number, h: number): P3 => [ox + 0.785 * a + 0.673 * b, oy + 0.62 * a - 0.738 * b, h], y = 0xc4a214, g = base(-3539, -1995);
    track(([[3, 2, 2], [8, 2, 2], [31, 2, 12], [36, 2.6, 12], [38, 5, 11.7], [36, 7.4, 11.3], [26, 7.6, 10.7], [24, 9.6, 10.4], [26, 11.6, 10], [35, 11.8, 9.4], [37.6, 13.4, 9], [35, 15, 8.4], [21, 15, 3.4], [8, 15, 7.2], [3, 13.4, 7], [2, 10.6, 6.6], [5, 8.6, 6], [18, 8.6, 2.8], [23, 6.4, 5], [20, 4.4, 5], [7, 5, 3], [3, 4, 2.4], [3, 2, 2]] as P3[]).map(([a, b, h]) => on(a, b, h)), 0x5a3a2e, y, y, 0xb88a14);
    for (const a of [13, 19, 25, 31, 37]) { const h = 2 + (a - 8) * 0.43; for (const [b, c] of [[0, 4.4], [6, 9]]) { rod(on(a, b, g), on(a, b, g + Math.min(12, h)), 0.2, y); rod(on(a, b, g), on(a + 6 > 38 ? a - 6 : a + 6, b, g + Math.min(12, h)), 0.14, y); rod(on(a, b, g + Math.min(12, h) - 1), on(a, c, g + Math.min(12, h) - 1), 0.16, y); } }
    for (let a = 1; a < 39; a += 6.2) { rod(on(a, 15.6, g), on(a, 15.6, g + 3.4), 0.13, y); rod(on(a, 0, g), on(a, 0, g + 2.2), 0.13, y); }
    for (const [a, b, c, d] of [[0, 0, 39.4, 0], [39.4, 0, 39.4, 15.6], [39.4, 15.6, 0, 15.6], [0, 15.6, 0, 0]]) fence([on(a, b, 0), on(c, d, 0)].map(q => [q[0], q[1]]), 0xd9bc3c, 1.2);
    { const [x, yy] = on(36, 1, 0); box(x, yy, [0.785, 0.62], 9, 0.4, g + 14, g + 16.6, plain(GOLD, 0xffe07a, { neon: 0xff3a24 })); for (const e of [-3, 3]) rod([x + 0.785 * e, yy + 0.62 * e, g + 11.6], [x + 0.785 * e, yy + 0.62 * e, g + 14.2], 0.2, y); }
    { const [x, yy] = on(7, 3.4, 0); box(x, yy, [0.785, 0.62], 13, 4.6, g, g + 1.4, plain(0xb59a6c, 0xcbb385)); box(x, yy, [0.785, 0.62], 13, 4, g + 4.6, g + 5, plain(GOLD, 0xf4d264, { neon: 0x7a5a14 })); } for (const [a, b, h, c] of [[33, 2.2, 12.4, RED], [12, 5, 3.6, SKY], [24, 13, 5, LIME]]) { const q = on(a, b, 0); box(q[0], q[1], [0.785, 0.62], 2, 1.6, g + h, g + h + 1, plain(c)); }
  }

  // ---- Rio Rapidos: a green flume up on its trestles
  {
    const g = base(-3630, -1796), run: P3[] = [[-3612, -1791, 1.4], [-3622, -1801, 1.4], [-3634, -1812.6, 1.8], [-3646.4, -1809.6, 2.4], [-3641, -1803, 5], [-3625, -1786, 10], [-3620, -1782.4, 10], [-3616, -1786, 9.8], [-3617, -1791.6, 9.4], [-3622, -1793.6, 9], [-3628, -1797, 8.4], [-3634.6, -1804.6, 7.6], [-3639.6, -1808.6, 6.8], [-3641, -1814, 6], [-3637, -1818, 5.4], [-3632, -1815, 4.8], [-3631.6, -1810, 4.2], [-3627, -1804, 3], [-3618, -1796, 1.6], [-3612, -1791, 1.4]];
    run.slice(1).forEach((q, i) => { const p = run[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.ceil(l / 0.8); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, h = g + p[2] + (q[2] - p[2]) * t; box(x, y, u, l / n + 0.3, 3.3, h - 0.8, h, plain(0x2f8a4c, 0x58b878, { neon: k % 4 ? undefined : 0x1c8a3c })); box(x, y, u, l / n + 0.3, 2.3, h - 0.1, h + 0.06, plain(0x9fdcc4, i > 4 ? 0xb4ead6 : 0x7fcfb8)); if (k % 5 === 2 && h - g > 2) for (const e of [-1, 1]) rod([x - u[1] * e * 1.4, y + u[0] * e * 1.4, g], [x - u[1] * e * 1.4, y + u[0] * e * 1.4, h - 0.6], 0.16, 0x256b3c); } });
    for (const [i, t, c] of [[1, 0.4, GOLD], [5, 0.7, RED], [10, 0.4, SKY], [16, 0.5, ORANGE]]) { const p = run[i], q = run[i + 1], x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; turn(x, y, [[g + p[2] + (q[2] - p[2]) * t, 1], [g + p[2] + (q[2] - p[2]) * t + 0.7, 0.9]], c); }
    box(-3618.6, -1803, U, 14, 5, g, g + 1.2, plain(0xb59a6c, 0xd6c49a)); box(-3618.6, -1803, U, 13, 5.4, g + 4.4, g + 4.8, plain(0x3f9a5c, 0x5cb478, { neon: 0x14602c })); for (const [a, c, n] of [[-4, LIME, 0x4cff6a], [3, ORANGE, 0xff7a2c]]) box(...at(-3616.6, -1805.4, a, 0), U, 6.4, 0.5, g + 6, g + 8.6, plain(c, SNOW, { neon: n })); for (const a of [-5, 5]) rod([...at(-3617, -1805, a, 0), g + 4.6], [...at(-3617, -1805, a, 0), g + 6.4], 0.2, 0x256b3c);
    for (const [x, y] of [[-3609, -1788], [-3628, -1813], [-3641, -1799], [-3650, -1811], [-3622, -1777]]) { turn(x, y, [[g, 0.2], [g + 5, 0.2]], 0x7a5236); for (let k = 0; k < 7; k++) { const a = k * 0.9; rod([x, y, g + 5], [x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, g + 4.4], 0.22, 0x3f8f3c, 0x1c8a2c, 0.08); } }   // palms of tin
    fence([[-3612, -1786.6], [-3638, -1820], [-3652, -1810]], 0x3f9a5c, 1.3);
  }

  // ---- the tall ones
  {   // Star Flyer: chairs on chains, lifted up a lattice mast of fifty metres
    const x = -3598, y = -1853, g = base(x, y); mast(x, y, 1.9, [[22, 0xa82a22], [38, 0xc98a1c], [50, WHITE]], 0xff2c6a); ring(x, y, 6.5, 0xd9dcda); turn(x, y, [[g + 33, 1.8], [g + 34.6, 2.1], [g + 35, 1.2]], 0xc9a227);
    for (let k = 0; k < 12; k++) { const a = k * 0.5236, c = Math.cos(a), s = Math.sin(a); rod([x + c * 1.6, y + s * 1.6, g + 34.4], [x + c * 5.4, y + s * 5.4, g + 35.6], 0.14, WHITE, k & 1 ? 0xb43cff : 0x3cc8ff); for (const e of [-0.3, 0.3]) rod([x + c * 5.4, y + s * 5.4, g + 35.6], [x + c * 8.4 - s * e, y + s * 8.4 + c * e, g + 30], 0.05, 0x6a6f74); box(x + c * 8.5, y + s * 8.5, [-s, c], 1.6, 0.7, g + 29.2, g + 30.2, plain([RED, ORANGE, 0x4fae4a][k % 3])); }
    box(...at(x, y, -1, 8.4), U, 4, 2.4, g, g + 2.6, plain(0x4f86b4, 0x6a9fc9, { neon: 0x24507a }));
  }
  {   // the drop tower of 2026, half as high
    const x = -3616, y = -1870, g = base(x, y); prism(quad(x, y, 7.4, 8), g, g + 0.8, plain(0xb9b4aa, 0xd3cec4)); mast(x, y, 1.4, [[17, 0xc94a2a], [24, 0xc98a1c]], 0xff8a1c); turn(x, y, [[g + 24, 1.2], [g + 24.8, 1.2]], LIME); turn(x, y, [[g + 0.9, 2], [g + 2, 2.2], [g + 2.6, 1.4]], PINK); pods(x, y, g + 1, 2.1, 12, [PINK, 0x9c3f8a], 0.5, [0xff3c9c]); for (const e of [-1, 1]) box(...at(x, y, 0, e * 4.4), U, 2.4, 1.6, g, g + 2.8, plain(GOLD, 0xf6dc8a, { neon: 0x8a6a1c }));
  }
  {   // Roket: an arm as long as its mast is high, a gondola at each end
    const x = -3547, y = -1916.6, g = base(x, y), p = (s: number): P3 => [x + V[0] * 1.7 + U[0] * s * 0.6, y + V[1] * 1.7 + U[1] * s * 0.6, g + 25.4 + s * 0.8];
    prism(quad(x, y, 7, 7), g, g + 1.6, plain(0x7f868a, 0xaab0b2)); turn(x, y, [[g, 1.6], [g + 9, 1.4]], GOLD); turn(x, y, [[g + 9, 1.4], [g + 15, 1.25]], ORANGE); turn(x, y, [[g + 15, 1.25], [g + 24, 1.1]], RED); turn(x, y, [[g + 24, 1.5], [g + 26.8, 1.5]], 0x5a6066);
    for (const [a, b, c, n] of [[-21, -14, 0xc9a01c, 0xffc21c], [-14, -7, 0xc9651c, 0xff7a1c], [-7, -2, 0xa82a22, 0xff2c1c], [-2, 2, WHITE, 0xffffff], [2, 7, 0xa82a22, 0xff2c1c], [7, 14, 0xc9651c, 0xff7a1c], [14, 21, 0xc9a01c, 0xffc21c]]) for (const e of [-0.45, 0.45]) { const q = p(a), r = p(b); rod([q[0] + V[0] * e, q[1] + V[1] * e, q[2]], [r[0] + V[0] * e, r[1] + V[1] * e, r[2]], 0.34, c, e > 0 ? undefined : n); }
    for (const s of [-21.6, 21.6]) { const q = p(s); turn(q[0], q[1], [[q[2] - 1.2, 0.8], [q[2] - 0.2, 1.7], [q[2] + 0.8, 0.9]], INK); pods(q[0], q[1], q[2] - 0.8, 1.5, 8, [RED, INK], 0.45); } { const q = p(0); rod([q[0] - 3, q[1] + 1, q[2] + 1.8], [q[0] + 3.4, q[1] - 1, q[2] + 2.2], 0.6, WHITE, undefined, 0.15); }
    walk([at(x, y, -4, -4), at(x, y, -4, -9)], 0.7, 0, (px, py, dx, dy, d) => box(px, py, [dx, dy], 0.7, 4.4, g, g + 1.6 - d * 0.28, plain(0x8a9094, 0xb4babc)));
  }
  {   // Tornado: a claw on four striped legs
    const x = -3645.6, y = -1877.4, g = base(x, y), top: P3 = [x, y, g + 23]; prism(quad(x, y, 13, 12), g, g + 1.2, plain(0x9aa0a4, 0xc9ced0));
    for (const [a, b] of [[-3642, -1864], [-3658.4, -1878], [-3648, -1891], [-3631, -1876]]) { candy([a, b, base(a, b) + 0.4], top, 0.55, 0xa82a22, 0xb4b8ba, 1.7, 0xff2c24); prism(quad(a, b, 2.4, 2.4), base(a, b), base(a, b) + 0.6, plain(0xc9c6be, 0xe3e0d8)); }
    prism(quad(x, y, 3, 3.6), g + 22, g + 24.4, plain(0xb0302a, RED, { neon: 0xff3a2c })); candy([x, y, g + 22], [x + 2, y - 3, g + 5], 0.42, 0xa82a22, 0xb4b8ba, 1.5, 0xff6a5c); add({ k: "lathe", x: x + 2.1, y: y - 3.2, prof: [[g + 3.2, 2.4], [g + 4, 4], [g + 4.8, 3.6], [g + 5.4, 0.8]], tex: Tex.PLAIN, c: RED, seed: 1, gores: Array.from({ length: 16 }, (_, k) => (k & 1 ? SNOW : RED)) }); pods(x + 2.1, y - 3.2, g + 3.4, 4, 16, [INK, RED], 0.45);
    walk([at(x, y, -6.6, 6.4), at(x, y, 6.6, 6.4)], 1.9, 0.9, (px, py, dx, dy, d) => box(px, py, [dx, dy], 1.9, 0.4, g, g + 2.6, plain(GAY[Math.floor(d / 1.9) % 6], SNOW, { neon: [0xc83c2c, 0xc89a1c, 0x2c7ac8, 0x4cb43c, 0xc84c8a, 0xc86a1c][Math.floor(d / 1.9) % 6] }))); prism(quad(-3637.6, -1868.6, 4, 4.4), g, g + 3, plain(0xd9dcda, 0xf4f4f0, { neon: 0x4a4a42 }));
  }
  {   // Loop Zone: four rows of seats on a yellow arm between purple legs
    const x = -3579.6, y = -1876.4, g = base(x, y), yel = 0xc4a214, pur = 0x7a3a8a; prism(quad(x, y, 9.4, 9), g, g + 1.6, plain(ORANGE, 0xd3d8da));
    for (const e of [-1, 1]) { const head: P3 = [...at(x, y, 0, e * 1.5), g + 13.4]; for (const f of [-1, 1]) { const foot: P3 = [...at(x, y, f * 6, e * 5.8), g], m: P3 = [(head[0] + foot[0]) / 2, (head[1] + foot[1]) / 2, g + 6.9]; rod(foot, m, 0.5, yel, 0xffc21c); rod(m, head, 0.46, pur, 0xc83cff); } } rod([...at(x, y, 0, -2.4), g + 13.4], [...at(x, y, 0, 2.4), g + 13.4], 0.8, pur);
    rod([x, y, g + 4], [x, y, g + 13], 0.5, pur, 0xff3cc8); rod([x, y, g + 13], [x, y, g + 22.6], 0.5, yel, 0xffd23c); turn(x, y, [[g + 22, 0.9], [g + 23.4, 0.9]], GOLD); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = at(x, y, a * 2.4, b * 2.4); rod([x, y, g + 4], [q[0], q[1], g + 3.4], 0.32, yel, 0xffd23c); box(q[0], q[1], [(U[0] * a - V[0] * b) * 0.707, (U[1] * a - V[1] * b) * 0.707], 3.6, 1.3, g + 2.4, g + 3.9, plain(0x3a3e43, 0x4c5258)); }
  }
  {   // Uçan Halı: the flying carpet before its grey back wall
    const x = -3566.4, y = -1890.6, g = base(x, y), t: P = [0.63, -0.777], s: P = [-0.777, -0.63], on = (a: number, b: number): P => [x + t[0] * a + s[0] * b, y + t[1] * a + s[1] * b];
    box(...on(0, 0), t, 17, 11, g, g + 1.1, plain(0xc4452f, 0xc3c8c6)); for (const [a, b, l] of [[-6, -5, 6], [0, -6, 8], [6, -5, 6]]) box(...on(a, b), t, l, 0.5, g, g + 5.4, { wc: 0x6f8794, rc: 0x8fa3ac, roof: Roof.PLAIN, wall: Wall.PLAIN }); box(...on(0, -8.6), t, 13, 3, g, g + 3.4, { wc: 0xd9d6cc, rc: 0xe3e0d6, roof: Roof.METAL });
    for (const [a, b, h] of [[-3.4, -2, 9], [3.4, -2, 9], [-4.6, 3, 5.4], [3, 3, 5.4]]) { const q = on(a, b); box(...q, t, 1.2, 1.1, g + 1, g + h, plain(0xa8402c, RED, { neon: 0xc83c1c })); box(...q, t, 1.8, 1.4, g + h, g + h + 1.8, plain(RED, GOLD, { neon: 0xffb02c })); } box(...on(0, 0.4), t, 9.4, 2.6, g + 3.4, g + 4.2, plain(0xb0302a, 0xe9e2d4)); for (let k = -4; k <= 4; k++) box(...on(k, 0.4), t, 0.45, 2.5, g + 4.2, g + 5, plain(k & 1 ? RED : 0x7a2a3a)); rod([...on(-3.4, -2), g + 9.6], [...on(3.4, -2), g + 9.6], 0.36, 0xc4a214, 0xffd23c);
    for (const e of [-1, 1]) { const q = on(e * 7.4, 3.4); box(...q, t, 2.6, 2.6, g + 1, g + 4, plain(0xd98a3c, 0xc4452f, { neon: 0x6a3a14 })); cone(...q, g + 4, 1.8, 2.2, [RED, SKY], 0xff9c3c); } for (let k = 0; k < 9; k++) { const q = on(-8 + k * 2, 5.4); rod([...q, g + 1], [...q, g + 3.6], 0.07, WHITE); bulb(...q, g + 3.6, 0xfff0d0, 0.32); }
  }
  {   // Crazy Dance under its cream roof
    const p = ccw([[-3561.6, -1900.4], [-3555, -1893.4], [-3547, -1904], [-3552.4, -1910]]), g = base(-3554, -1902); prism(p, g, g + 0.9, plain(0x8a4a2c, 0x6a5a52)); prism(p, g + 4, g + 4.7, { roof: Roof.VAULT, slope: 1.4, rc: 0xe6d6b4, wc: ORANGE, airy: true });
    walk([[-3561.8, -1901], [-3552.6, -1910.6]], 1.1, 0.4, (x, y) => bulb(x, y, g + 4.2, 0xffa02c, 0.28)); walk([[-3552.4, -1910.4], [-3547, -1904.4]], 1.1, 0.4, (x, y) => bulb(x, y, g + 4.2, 0xff3c8a, 0.28)); for (const q of p) turn(...q, [[g, 0.2], [g + 4.4, 0.2]], GOLD); box(-3557.6, -1906.4, [0.69, -0.72], 9, 0.3, g + 0.9, g + 2, plain(0xd9a02c, GOLD, { neon: 0x6a3a96 }));
  }
  {   // Captain Barbossa: the pirate ship in a black lattice frame
    const x = -3524.6, y = -1937.6, g = base(x, y), a: P = [0.61, -0.79], n: P = [0.79, 0.61], top: P3 = [x, y, g + 15]; for (const e of [-1, 1]) { const h: P3 = [x + n[0] * e * 2.6, y + n[1] * e * 2.6, g + 15]; for (const f of [-1, 1]) { const q: P3 = [x + a[0] * f * 8 + n[0] * e * 4, y + a[1] * f * 8 + n[1] * e * 4, g]; for (const w of [-0.4, 0.4]) rod([q[0] + a[0] * w, q[1] + a[1] * w, q[2]], [h[0] + a[0] * w * 0.4, h[1] + a[1] * w * 0.4, h[2]], 0.17, 0x3a3e42, w > 0 ? 0x9a8a4a : undefined); for (let k = 1; k < 10; k++) { const t = k / 10, m = (o: number): P3 => [q[0] + (h[0] - q[0]) * (t + o), q[1] + (h[1] - q[1]) * (t + o), q[2] + (h[2] - q[2]) * (t + o)], u = m(-0.04), v = m(0.04); rod([u[0] - a[0] * 0.4, u[1] - a[1] * 0.4, u[2]], [v[0] + a[0] * 0.4, v[1] + a[1] * 0.4, v[2]], 0.1, 0x3a3e42); } } } rod([x - n[0] * 3, y - n[1] * 3, top[2]], [x + n[0] * 3, y + n[1] * 3, top[2]], 0.34, 0x4a4e52);
    for (let k = -6; k <= 6; k++) { const s = k * 1.05, h = g + 2.2 + (s * s) / 17, w = 3 - Math.abs(k) * 0.2; box(x + a[0] * s, y + a[1] * s, a, 1.12, w, h, h + 1.5, plain(0x6a3f28, k & 1 ? 0xb4402f : 0x8a5638)); } for (const s of [-6, 6]) rod([x + a[0] * s, y + a[1] * s, g + 5], top, 0.13, 0x3a3e42); rod([x + a[0] * 7, y + a[1] * 7, g + 6], [x + a[0] * 8.4, y + a[1] * 8.4, g + 8], 0.5, 0xa8781c, undefined, 0.2);
    box(x - n[0] * 5.6, y - n[1] * 5.6, a, 9, 0.4, g + 3, g + 4.4, plain(0x24507a, SNOW, { neon: 0x3c8aff })); box(x - n[0] * 5.4, y - n[1] * 5.4, a, 12, 1.6, g, g + 1.2, plain(0x7a6a5a, 0x9a8a78)); fence([[-3533, -1930], [-3519, -1948.4]], 0x4a4e52);
  }
  {   // Ahtapot: the octopus, a wheel of cars on each arm
    const x = -3555, y = -1945, g = base(x, y); walk(disc(x, y, 10.4, 26), 1.3, 0, (px, py, dx, dy) => box(px, py, [dx, dy], 1.36, 0.4, g, g + 0.9, plain(0xd9d3c7, 0xf0ece2))); turn(x, y, [[g, 2.4], [g + 1.4, 2.2]], 0x2f6f9a); turn(x, y, [[g + 1.4, 1], [g + 3.4, 1.3], [g + 5, 1.7], [g + 6.6, 1.2], [g + 7.2, 0.3]], PURPLE);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + 0.5, c = Math.cos(a), s = Math.sin(a), q = ([[1, 3.4], [2.6, 5.2], [4.4, 5.4], [5.9, 4], [6.6, 1.8]] as P[]).map(([r, h]): P3 => [x + c * r, y + s * r, g + h]); q.slice(1).forEach((b, i) => rod(q[i], b, 0.5 - i * 0.07, TEAL, k & 1 ? 0x3cc8ff : 0x7a4cff, 0.44 - i * 0.07)); turn(x + c * 6.6, y + s * 6.6, [[g + 0.8, 0.5], [g + 1.8, 0.5]], 0x3f56b4); pods(x + c * 6.6, y + s * 6.6, g + 0.7, 2, 4, [PURPLE, PINK, TEAL, 0x4f5fb4], 0.78, [0x8a2cc8, 0xc82c8a, 0x1c9a8a, 0x2c4cc8]); }
    for (let i = 0; i < 7; i++) { const q = -2.4 + i * 0.36, px = x + Math.cos(q) * 10.4, py = y + Math.sin(q) * 10.4; rod([px, py, g + 0.8], [px, py, g + 4.4], 0.06, WHITE); box(px, py, [1, 0], 1.1, 0.2, g + 4.2, g + 5.8, plain([GOLD, LIME, SKY][i % 3], SNOW, { neon: [0xffc23c, 0x5cff6a, 0x3c9cff][i % 3] })); }
  }

  // ---- roundabouts
  merry(-3556.4, -1971, 5.4, [0xd98a2c, 0xe2574a], [SNOW, GOLD, 0x8a5638], 0xff6a3c); merry(-3527.6, -1955, 4.6, [0xe9e6de, 0x8f979c], [SNOW, RED, SKY], 0xffe0b0); merry(-3594, -1920.6, 5.2, [0xe6dcc8, 0x4c5258], [RED, GOLD, SKY, SNOW, LIME], 0x5c9cff);
  {   // Büyük Sekolin: chairs on chains round a painted column
    const x = -3653.4, y = -1936, g = base(x, y); ring(x, y, 10); turn(x, y, [[g, 1.9], [g + 0.7, 1.9]], RED); turn(x, y, [[g + 0.7, 1.3], [g + 4, 1.1], [g + 6.6, 2]], 0xd99a3c); cone(x, y, g + 6.4, 6, 2.4, [RED, GOLD, 0xe9a08a, SKY, 0x9c7ab4, LIME, ORANGE, TEAL], 0x4cffb4); for (let k = 0; k < 20; k++) { const a = k * 0.314, r = k & 1 ? 5.6 : 4.4, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; rod([px, py, g + 6.4], [px, py, g + 1.6], 0.05, WHITE); box(px, py, [-Math.sin(a), Math.cos(a)], 0.7, 0.6, g + 1, g + 1.8, plain(GAY[k % 6])); }
  }
  spinner(-3540.4, -1963, 4.5, 12, [PINK, RED, LIME, SNOW, SKY], 0xc8325a, 4.4, [0xff3c6a, 0xff8ad0], 0xd9a9b0);   // Alaaddin
  spinner(-3568.4, -1963, 4, 8, [SNOW, 0x5a5f64], GOLD, 3.2, [0xffe6c0], 0xbfc4c6);   // Air Dog's spotted dogs
  spinner(-3627, -1934, 5, 8, [ORANGE, GOLD], ORANGE, 3.6, [0xff8a1c, 0xffc83c], 0xd3c4ae);   // Kanguru
  spinner(-3602, -1892.6, 4.4, 8, [RED, SKY, LIME, GOLD, SNOW, 0x9c7ab4], SNOW, 3, [0x3c9cff, 0xff4c3c, 0x5cff6a, 0xffc23c], 0xd9d4ca); pods(-3602, -1892.6, base(-3602, -1893) + 3.2, 3.2, 8, [RED, SKY, LIME, GOLD, SNOW, 0x9c7ab4], 1.05);   // Samba Balon
  spinner(-3613.6, -1885.4, 4.8, 9, [GOLD, LIME, ORANGE, SKY, PINK], 0xe58fb4, 3.2, [0xff5cc0, 0xffc23c], 0xd9a49a); prism(quad(-3608, -1880.6, 3, 4), base(-3608, -1880), base(-3608, -1880) + 2.8, plain(RED, 0xf0b9b0, { neon: 0x7a2c2c }));   // Bugy Bugy
  spinner(-3725.4, -1908, 3, 7, [GOLD, 0xc99a2c], GOLD, 3.6, [0xffd23c], 0xb59a4a);   // Mini Balerin
  {   // Airborn: seats that swing out from a painted mast, on an eight-sided stand
    const x = -3606, y = -1911, g = base(x, y); prism(disc(x, y, 6.4, 8), g, g + 0.5, plain(0xb7b2a8, 0xcdc8be)); prism(disc(x, y, 4.8, 8), g + 0.4, g + 1, plain(0xd9a02c, 0xc4bfb5, { neon: 0xc88a1c })); turn(x, y, [[g + 1, 0.9], [g + 5, 0.7], [g + 6.4, 2.6], [g + 7, 2.4], [g + 7.8, 0.2]], 0xd9643c); for (let k = 0; k < 8; k++) { const a = k * 0.785, c = Math.cos(a), s = Math.sin(a); rod([x + c * 2.4, y + s * 2.4, g + 6.4], [x + c * 3.3, y + s * 3.3, g + 2.4], 0.13, 0x2f6fb4, k & 1 ? 0x3c9cff : 0xc83cff); box(x + c * 3.4, y + s * 3.4, [-s, c], 1.8, 1, g + 1.5, g + 2.6, plain(SKY, 0x5cb4e6)); }
  }
  {   // Kule: a slim drop tower for children, turquoise, pink and orange
    const x = -3579, y = -1914, g = base(x, y); prism(quad(x, y, 6, 6), g, g + 0.7, plain(0xd9d3c7, 0xeceae2)); turn(x, y, [[g + 0.7, 0.6], [g + 5, 0.55]], ORANGE); turn(x, y, [[g + 5, 0.55], [g + 9, 0.5]], PINK); turn(x, y, [[g + 9, 0.5], [g + 14, 0.42]], SKY); for (let h = 14; h < 20; h += 1.4) add({ k: "lathe", x, y, prof: [[g + h, 0.62], [g + h + 0.3, 0.62]], tex: Tex.PLAIN, c: SNOW, seed: 1, neon: 0xc85cff }); rod([x, y, g + 14], [x, y, g + 20.4], 0.16, WHITE, 0x3cc8ff); turn(x, y, [[g + 0.9, 1.7], [g + 2, 1.9], [g + 2.6, 1]], TEAL); pods(x, y, g + 1.1, 1.8, 12, [TEAL, 0x2f6fb4], 0.45, [0x1cc8b4]); add({ k: "limb", from: [x + 0.7, y - 0.4, g + 3], to: [x + 0.6, y - 0.4, g + 14], r0: 0.1, r1: 0.1, c: SKY, dark: true, neon: 0x3c8aff });
  }
  {   // Mini Maxx: a blue swing between white legs
    const x = -3604, y = -1932, g = base(x, y), t: P = [0.8, 0.6]; box(x, y, t, 6.6, 6, g, g + 0.8, plain(0xb9bfc2, 0xe3e6e6)); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([x + t[0] * e * 3.4 - t[1] * f * 2.6, y + t[1] * e * 3.4 + t[0] * f * 2.6, g + 0.6], [x + t[0] * e * 1.4, y + t[1] * e * 1.4, g + 8], 0.32, 0x4f8fc0, 0x3cd2ff); box(x, y, t, 4.8, 2, g + 7.4, g + 9.4, plain(SKY, 0x7cc4ea, { neon: 0x2cb4e6 })); rod([x, y, g + 8], [x, y, g + 2.4], 0.34, 0x4f8fc0, 0x3cd2ff); add({ k: "lathe", x, y, prof: [[g + 1.6, 1.4], [g + 2.4, 1.9], [g + 3, 1]], tex: Tex.PLAIN, c: 0x2a3a5a, seed: 1 }); pods(x, y, g + 1.7, 1.8, 10, [INK, SKY], 0.42);
  }
  {   // Köpek Balığı: a small coaster in a dark cage, King Kong next to it, and a parasol that turns
    const g = base(-3628, -1910), on = (a: number, b: number, h: number): P3 => [...at(-3628.6, -1910.4, a, b), h]; track(([[-7, 0, 1.4], [-6, 5, 2], [0, 7, 3.4], [6, 5, 4.2], [7, 0, 3.6], [5, -5, 2.4], [0, -6.6, 1.8], [-4, -4, 2.6], [-1, 0, 3.6], [3, 2.4, 3], [0, 4.4, 2.2], [-4, 3, 1.8], [-6, -3, 1.4], [-7, 0, 1.4]] as P3[]).map(q => on(...q)), 0xb0405a, 0x3f4f8a, 0x3f4f8a, 0x4c5cff); fence([[-8, -7.6], [8, -7.6], [8, 7.6], [-8, 7.6], [-8, -7.6]].map(([a, b]) => at(-3628.6, -1910.4, a, b)), 0x35508a, 1.4); box(-3622, -1912, U, 9, 3.4, g + 2.8, g + 3.2, plain(0x2f6fc0, 0x3f86dc, { neon: 0x1c4ca0 })); rod(on(2, -5.6, g + 1.8), on(5.6, -4.8, g + 2.8), 0.8, 0x2f6f9a, undefined, 0.4);
    const x = -3636, y = -1898.4, k = base(x, y); prism(quad(x, y, 8, 7.4), k, k + 0.6, plain(0xc97a68, 0xd98f7c)); turn(x, y + 1, [[k + 0.6, 3.1], [k + 2, 3.2], [k + 4.6, 2.5], [k + 5.6, 1.3]], 0x3f4448); turn(x, y + 0.6, [[k + 5.2, 1.2], [k + 6.4, 1.4], [k + 7.4, 0.7]], 0x363a3e); turn(x, y - 0.7, [[k + 5.4, 0.6], [k + 6.3, 0.6]], 0x9a8a80); for (const e of [-1, 1]) rod([x + e * 2.5, y + 0.6, k + 4.6], [x + e * 2.8, y - 2.4, k + 1.2], 0.8, 0x3a3e42, undefined, 0.6); box(x, y - 1.6, [1, 0], 3, 1.2, k + 1.2, k + 2, plain(ORANGE, GOLD, { neon: 0xc8481c })); prism(quad(-3631.6, -1895, 2, 2.4), k, k + 2.6, plain(GOLD, RED, { neon: 0x7a5a1c }));
    const u = base(-3618, -1901.4); turn(-3618, -1901.4, [[u, 1.9], [u + 0.4, 1.9]], TEAL); turn(-3618, -1901.4, [[u + 0.4, 0.2], [u + 2, 0.2], [u + 2.6, 1.7], [u + 2.9, 1.7]], 0xe9f0ee); pods(-3618, -1901.4, u + 0.6, 1.3, 5, GAY, 0.4);
  }
  {   // Elma Kurdu: the caterpillar goes round its apple
    const on = (a: number, b: number, h: number): P3 => [...at(-3660, -1907.6, a, b), h], l: P3[] = []; for (let k = 0; k <= 22; k++) { const t = (k / 22) * 6.2832; l.push(on(Math.cos(t) * 11.6, Math.sin(t) * 5, 1.7 + Math.sin(t * 2 + 1) * 1)); } for (let k = 1; k <= 22; k++) { const t = (k / 22) * 6.2832; l.push(on(Math.cos(t) * 9, Math.sin(t) * 3, 2.6 + Math.sin(t * 2 + 2) * 1.1)); }
    const g = base(-3660, -1908); track(l, 0xb0402f, 0xb0402f, 0x9a5040, 0xff3c24); turn(-3655.4, -1902, [[g, 1.2], [g + 1, 1.9], [g + 2.4, 1.9], [g + 3.2, 1]], RED); rod([-3655.4, -1902, g + 3], [-3655, -1902, g + 4], 0.14, 0x6a4a2c); rod([-3655, -1902, g + 3.7], [-3654, -1901.6, g + 4], 0.36, 0x4a8f3c, undefined, 0.1); for (let k = 0; k < 6; k++) { const q = l[k + 14]; turn(q[0], q[1], [[g + q[2], 0.8], [g + q[2] + 0.8, 1], [g + q[2] + 1.4, 0.4]], k ? LIME : RED); }
    fence([[-13, -6.4], [13, -6.4], [13, 6.4], [-13, 6.4], [-13, -6.4]].map(([a, b]) => at(-3660, -1907.6, a, b)), 0xc4684a, 1.2); box(-3657, -1913, U, 11, 3, g, g + 0.9, plain(0x8a9a90, 0xb9c4bc)); box(-3657, -1913, U, 10, 3, g + 3, g + 3.3, plain(0x6a4a3c, 0x7a5a48));
  }
  {   // Tren: a little train round an oval, with orange earth inside
    const x = -3574, y = -1951, g = base(x, y), l = Array.from({ length: 29 }, (_, k): P => at(x, y, Math.cos(k * 0.2244) * 5, Math.sin(k * 0.2244) * 2.7)); for (const q of thick(l, 0.7)) prism(ccw(q), g, g + 0.18, plain(0x8a5a40, 0xe07a4a, { airy: true })); for (let k = 0; k < 6; k++) { const q = l[k * 2 + 17]; box(q[0], q[1], U, 1.5, 1.1, g + 0.2, g + 1.5, plain([RED, SKY, GOLD, LIME, ORANGE, PINK][k], SNOW, { neon: k ? undefined : 0xffb04c })); } box(...at(x, y, 0, 0), U, 4, 1.2, g, g + 1.8, plain(LIME, SNOW)); fence([[-6.6, -4.4], [6.6, -4.4], [6.6, 4.4], [-6.6, 4.4], [-6.6, -4.4]].map(([a, b]) => at(x, y, a, b)), 0xc9ccca); prism(quad(-3575, -1958.6, 2.6, 2.4), g, g + 2.6, plain(GOLD, RED, { neon: 0x7a5a1c }));
  }
  {   // Çocuk Dolap: the children's wheel, two rows of cabins
    const x = -3628, y = -1828.4, g = base(x, y), t: P = [0.86, -0.5], n: P = [0.5, 0.86]; box(x, y, t, 11, 6, g, g + 0.8, plain(0x3f8f5c, 0xc4c9c6)); for (const e of [-1, 1]) { const f = (a: number, r: number): P3 => [x + t[0] * Math.cos(a) * r + n[0] * e * 1.3, y + t[1] * Math.cos(a) * r + n[1] * e * 1.3, g + 7.4 + Math.sin(a) * r]; for (let k = 0; k < 16; k++) { rod(f(k * 0.3927, 5.8), f((k + 1) * 0.3927, 5.8), 0.13, 0xc4a214, k & 1 ? 0xffd23c : 0x5cff4c); if (k & 1) rod(f(k * 0.3927, 0.4), f(k * 0.3927, 5.8), 0.08, 0x4f9a4c, 0x9cff5c); } for (const s of [-1, 1]) rod([x + t[0] * s * 4.4 + n[0] * e * 2.4, y + t[1] * s * 4.4 + n[1] * e * 2.4, g + 0.6], [x + n[0] * e * 1.7, y + n[1] * e * 1.7, g + 7.4], 0.22, 0x4f8fc0, 0x3c9cff); } for (let k = 0; k < 10; k++) { const a = k * 0.6283, px = x + t[0] * Math.cos(a) * 5.8, py = y + t[1] * Math.cos(a) * 5.8, h = g + 6.4 + Math.sin(a) * 5.8; turn(px, py, [[h - 0.6, 0.6], [h, 0.9], [h + 0.5, 0.9]], GAY[k % 6]); turn(px, py, [[h + 1, 1], [h + 1.6, 0.1]], GAY[(k + 2) % 6]); }
  }
  // ---- trampolines, inflatables, pools and stands
  for (const [x, y] of [[-3717.4, -1896.4], [-3710.8, -1896.6], [-3717.4, -1902.3], [-3711, -1902.2]]) { const g = base(x, y); turn(x, y, [[g, 1.7], [g + 1, 2.4], [g + 1.15, 2.4]], 0xb93a34); turn(x, y, [[g + 1.1, 1.6], [g + 1.2, 1.6]], 0x4a2f36); for (const [i, j] of [[-1, -1], [1, 1]]) rod([x + i * 3, y + j * 2.6, g], [x + i * 3.2, y + j * 2.8, g + 8], 0.13, 0xc4a214, 0xffc23c); rod([-3714.2, -1899.4, g + 5], [x, y, g + 7], 0.1, 0xc4a214); }   // Salto: jumping on elastic ropes
  { const g = base(-3660, -1966), n = 9; prism(ccw([[-3669, -1965.6], [-3658, -1958], [-3651.6, -1966.6], [-3661.6, -1975]]), g, g + 0.8, plain(0x3558a8, 0x4a6ab4)); for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const t = (k + 0.5) / n, x = -3664.6 + 10.2 * t + s * 1.95, y = -1969.4 + 7.4 * t - s * 2.4; box(x, y, [0.81, 0.59], 1.05, 4.6, g + 0.7, g + 1.05, plain([0x4f9a5c, 0xe3ded2, 0xc4483c, 0xe9b45c][(k + (s > 0 ? 1 : 0)) % 4])); } fence([[-3669.6, -1965.6], [-3661.6, -1975.8], [-3651, -1966.8]], 0x4a6ab4, 2); }
  { const x = -3682, y = -1931.6, g = base(x, y); prism(quad(x, y, 6, 6.6), g, g + 1.4, plain(0x3f8f4c, 0x5cae5c)); box(...at(x, y, 1.6, 0), V, 6, 2.6, g + 1, g + 6.4, plain(GOLD, RED, { neon: 0x6a4a14 })); for (const e of [-1.7, 0, 1.7]) box(...at(x, y, -1.2, e), U, 3.4, 1.4, g + 1.2, g + 3 + Math.abs(e) * 0.3, plain(RED, e ? RED : GOLD)); for (const e of [-3, 3]) turn(...at(x, y, 1.6, e), [[g + 1, 0.8], [g + 7, 0.8], [g + 7.8, 0.2]], GOLD); }
  { const x = -3682.4, y = -1914.6, g = base(x, y); for (const [a, b, c] of [[-1.6, 0, RED], [1.6, 0, 0x8a2a30]]) box(...at(x, y, a, b), V, 7.4, 2.6, g, g + 2.6, plain(c, shade(c, 1.15))); box(-3687.6, -1904, U, 8.6, 9, base(-3688, -1904) + 2.6, base(-3688, -1904) + 3, plain(0x5a86b0, 0x9fc4e0, { airy: true })); prism(quad(-3687.6, -1904, 8.6, 9), base(-3688, -1904), base(-3688, -1904) + 0.7, plain(0x2f5fb0, 0x3f7cd0)); }
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, r = 2 + (k % 3) * 1.9; turn(-3668.6 + Math.cos(a) * r, -1895.6 + Math.sin(a) * r, [[base(-3668, -1896), 0.9], [base(-3668, -1896) + 0.5, 0.95]], GAY[k % 6]); } ring(-3668.6, -1895.6, 8);   // boats that bump on a pool
  {   // the soft-play fort, half round, and what is stored behind
    const g = base(-3706, -1928); for (let k = 0; k < 13; k++) { const a = 2.5 + k * 0.262, x = -3705 + Math.cos(a) * 7.6, y = -1927 + Math.sin(a) * 7.6; box(x, y, [-Math.sin(a), Math.cos(a)], 2.1, 1, g, g + (k % 3 === 0 ? 4.4 : 3.2), { wall: Wall.STONE, wc: 0xd3b893, rc: 0xe3ceae, roof: Roof.PLAIN, bright: true }); } box(-3703, -1926, U, 7, 6, g, g + 0.5, plain(0x8a9094, 0x9aa0a2));
    turn(-3688, -1951.6, [[g, 5.2], [g + 0.2, 5.2]], 0x9a9388); for (let k = 0; k < 10; k++) { const a = k * 0.628; rod([-3688, -1951.6, g + 2.4], [-3688 + Math.cos(a) * 5, -1951.6 + Math.sin(a) * 5, g + 1.2], 0.1, 0x6a6f72); } walk([...disc(-3688, -1951.6, 5, 16), disc(-3688, -1951.6, 5, 16)[0]], 1.9, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.9, 0.2, g + 1, g + 1.3, plain(0x6a6f72)));
    walk([[-3738, -1922], [-3722, -1911.6]], 1.4, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.4, 0.4, g, g + 0.8, plain(0xc98a78, 0xe0a894))); walk([[-3738, -1922.6], [-3727, -1941], [-3712, -1921]], 1.4, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.4, 0.4, g, g + 0.8, plain(0xb9b2a6, 0xd3ccc0))); for (const [x, y, c] of [[-3732, -1926, RED], [-3726, -1935, SKY], [-3717, -1921, GOLD], [-3722, -1916, LIME]]) box(x, y, U, 1.6, 1, g, g + 0.8, plain(c));
  }
  {   // the maze of orange beams south of the ghost train
    const g = base(-3571, -2019), p = ccw([[-3584, -2023.4], [-3567, -2009], [-3558, -2016.4], [-3572, -2031]]), on = (a: number, b: number): P => [-3584 + 17 * a + 12 * b, -2023.4 + 14.4 * a - 7.6 * b]; for (let k = 0; k <= 8; k++) { const [a, b] = [on(k / 8, 0), on(k / 8, 1)]; rod([...a, g + 3], [...b, g + 3], 0.24, k > 5 ? 0x4a4f8a : 0xc4583a, k & 1 ? 0xff6a2c : undefined); } for (let k = 0; k <= 5; k++) { const [a, b] = [on(0, k / 5), on(1, k / 5)]; rod([...a, g + 3.1], [...b, g + 3.1], 0.24, 0xc46a4a); } for (const q of p) turn(...q, [[g, 0.2], [g + 3, 0.2]], 0x3f4f8a); fence([...p, p[0]], 0x4a5f9a, 1.4); box(-3575.6, -2015, [0.763, 0.647], 11, 1.8, g, g + 3.4, plain(0xe0b46a, 0xeec98a, { neon: 0x7a4a1c }));
  }
  // small things: diggers to play with by the tents, a boat that swings, a train under the figs, machines on a red mat
  for (const [x, y, a] of [[-3523, -1891, 0.4], [-3519.4, -1887, 1.9], [-3516, -1891.6, 2.8]]) { const g = base(x, y), c = Math.cos(a), s = Math.sin(a); box(x, y, [c, s], 1.8, 1.2, g, g + 1, plain(GOLD, 0xf6d45a)); rod([x + c * 0.6, y + s * 0.6, g + 0.9], [x + c * 1.8, y + s * 1.8, g + 2.2], 0.16, 0xc4a214); rod([x + c * 1.8, y + s * 1.8, g + 2.2], [x + c * 2.7, y + s * 2.7, g + 0.4], 0.16, 0x4a4e52); }
  { const x = -3639.6, y = -1947, g = base(x, y); box(x, y, U, 6, 3.4, g, g + 0.5, plain(0x9aa6ac, 0xc3cbce)); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([...at(x, y, f * 2.4, e * 1.5), g + 0.4], [...at(x, y, 0, e * 1.2), g + 4.6], 0.18, f > 0 ? 0xb0302a : 0x3f78b0, f > 0 ? 0xff4c3c : 0x3c9cff); for (let k = -2; k <= 2; k++) box(...at(x, y, k * 0.8, 0), U, 0.84, 1.4, g + 1 + k * k * 0.14, g + 1.9 + k * k * 0.14, plain(SKY, k & 1 ? RED : GOLD)); }
  for (const [i, [x, y]] of ([[-3599, -1908], [-3598, -1906], [-3596, -1904.8], [-3593.8, -1904.6]] as P[]).entries()) box(x, y, i ? [0.94, 0.34] : [0.5, 0.86], 1.9, 1.2, base(x, y), base(x, y) + 1.5, plain([RED, ORANGE, LIME, GOLD][i], [GOLD, SNOW, ORANGE, RED][i]));
  { const x = -3629.4, y = -1868.6, g = base(x, y); box(x, y, V, 6.4, 3.4, g, g + 0.12, plain(0xa8322c, 0xb93a34, { airy: true })); for (const e of [-2, 0, 2]) box(...at(x, y, 0.8, e), U, 1.4, 1.3, g, g + 2.4, plain([SKY, LIME, PINK][e / 2 + 1], SNOW, { neon: [0x2c7ac8, 0x4cb43c, 0xc84c8a][e / 2 + 1] })); }
  for (const [x, y, a, b, rc] of [[-3730.4, -1958.6, 5, 3, 0xb9c0bd], [-3726, -1964.4, 5, 3.4, 0xe3e0d6], [-3721, -1970.4, 5.4, 3.4, 0x9ba6a2], [-3702, -1958, 3, 3, 0xe9e6dc], [-3738, -1786, 3, 2, 0xeceae2], [-3746, -1799, 3, 2, 0xd9d6cc], [-3669, -1801, 4, 3, 0xe9e6dc], [-3662, -1790, 5, 2.4, 0xb9b2a6], [-3478, -1764, 5, 3, 0xe3e0d8], [-3492, -1778, 6, 4, 0xbfb7aa]]) box(x, y, V, a, b, base(x, y) - 0.3, base(x, y) + 2.6, { wc: 0xcfc9bd, rc, roof: Roof.METAL, bright: true });
  walk([[-3740, -1946], [-3728, -1972], [-3694, -2011]], 2.4, 0, (x, y, dx, dy) => { const g = base(x, y); box(x, y, [dx, dy], 2.4, 0.25, g, g + 1.7, plain(0xb9b2a6, 0xcfc9bd)); });
  // the long stall of sweets and drinks, trailers, statues
  for (const [i, [x, y]] of ([[-3592.6, -1895], [-3589.4, -1899.4]] as P[]).entries()) { const g = base(x, y); box(x, y, V, 5, 2.6, g + 0.3, g + 3, plain(0xe9e2d4, i ? 0xf0ece2 : 0xe3ddd0, { neon: 0xc89a5c })); box(x - U[0] * 1.8, y - U[1] * 1.8, V, 5, 1.2, g + 2.5, g + 2.7, plain(RED, i ? RED : ORANGE, { airy: true })); } box(-3595.6, -1891, V, 2.4, 2.4, base(-3596, -1891), base(-3596, -1891) + 2.8, plain(0xb0302a, RED));
  box(-3589, -1855.4, V, 6.4, 2.6, base(-3589, -1855), base(-3589, -1855) + 3, plain(SNOW, 0xf4f4f0)); turn(-3598.6, -1862.4, [[base(-3598, -1862), 1.1], [base(-3598, -1862) + 1.6, 1.3], [base(-3598, -1862) + 2.4, 0.4]], 0x3f9a3c); box(-3619, -1841, V, 5.6, 2.2, base(-3619, -1841), base(-3619, -1841) + 2.2, plain(GOLD, 0xe0b43c)); box(-3571.6, -1922.6, U, 5, 4, base(-3572, -1922), base(-3572, -1922) + 0.6, plain(0xd9d3c7, 0xeceae2)); box(-3547.6, -1949.6, U, 3, 3, base(-3548, -1950), base(-3548, -1950) + 2.8, plain(0x2f5f9a, 0x5a4038, { neon: 0x2c4c7a })); box(-3572, -1934, U, 9, 3.6, base(-3572, -1934), base(-3572, -1934) + 3, plain(0xa84c42, 0x7a5a4c, { neon: 0x7a5030 }));
  const figure = (x: number, y: number, h: number, legs: number, coat: number, head: number, up: boolean) => { const g = base(x, y) + 1; prism(quad(x, y, 3, 3), g - 1, g, plain(0x6a625a, 0x8a8278)); for (const e of [-1, 1]) { rod([x + e * h * 0.1, y, g], [x + e * h * 0.05, y, g + h * 0.45], h * 0.06, legs); rod([x + e * h * 0.12, y, g + h * 0.76], up ? [x + e * h * 0.3, y, g + h * 1.02] : [x + e * h * 0.26, y - 0.2, g + h * 0.45], h * 0.045, coat); } rod([x, y, g + h * 0.42], [x, y, g + h * 0.78], h * 0.11, coat); rod([x, y, g + h * 0.88], [x, y, g + h * 0.95], h * 0.075, head); };
  figure(-3638, -1840.6, 7, 0x33507a, 0x4a4038, 0x7a5a44, true); figure(-3615.4, -1813.6, 6.4, 0xb9ada0, 0xb48a6a, 0xc4bcb0, true); figure(-3604.6, -1846.4, 3.4, 0x3a3a6a, 0x3f8a3c, 0x3f8a3c, false); figure(-3566, -1930, 4.4, 0x35508a, 0x3f8a4c, 0xb48a6a, false);   // the pirate, Zeus, a green giant and a lad in dungarees

  // ---- tyres, trees, palms, light
  for (const [i, l] of TYRES.entries()) walk(i < 4 ? l : [...l, l[0]], i < 4 ? 1.15 : 1.5, 0, (x, y, _dx, _dy, d) => { const g = base(x, y), c = hash(Math.round(d), i, 1204) < 0.22 ? 0xe9e4da : hash(Math.round(d), i, 1205) < 0.12 ? 0xb93a34 : 0x33363a; turn(x, y, [[g, 0.52], [g + 0.7, 0.5]], c); });
  for (const [x, y, u] of [[-3760, -1851, [-1, 0]], [-3740, -1853, [-0.98, -0.2]], [-3765, -1888, [0.5, -0.86]], [-3739, -1889.6, [0.84, 0.54]]] as [number, number, P][]) { const g = base(x, y); box(x, y, u, 1.9, 1.2, g + 0.1, g + 0.5, plain(GAY[Math.abs(Math.round(x)) % 6])); turn(x, y, [[g + 0.4, 0.3], [g + 1.1, 0.25]], INK); }
  for (const [x, y, r, light] of LEAVES) add({ k: "tree", x, y, b: base(x, y), r, h: r * 1.6 + 1.4, kind: light ? "leaf" : "citrus", seed: Math.round(x * 7 + y * 3) });
  for (const [x, y] of PALMS) add({ k: "palm", x, y, b: base(x, y), h: 6 + hash(Math.round(x), 1206) * 4, r: 2.6, seed: Math.round(x * 5 + y) });
  for (const [x, y, h] of MASTS) add({ k: "lamp", x, y, b: base(x, y), h, warm: true });
  walk([[-3514, -1818], [-3500, -1804]], 1.4, 0, (x, y, dx, dy) => { const g = base(x, y); box(x, y, [dx, dy], 1.4, 0.3, g, g + 2, plain(0xd9d3c7, 0xeceae2)); }); fence([[-3553, -1849], [-3572, -1872]], 0x9aa0a2, 1.6);

  // ---- cars along the kerbs and by the drive, people in the lanes
  for (const [i, [a, b]] of KERBS.entries()) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [-u[1], u[0]]; for (const s of [-1, 1]) for (let d = 1.6; d < l - 1; d += 2.8) { const k = i * 400 + Math.round(d * 5) + (s > 0 ? 200 : 0); if (hash(k, 1207) < 0.7) car(a[0] + u[0] * d + n[0] * s * 3.7, a[1] + u[1] * d + n[1] * s * 3.7, hash(k, 1208) < 0.5 ? n : [-n[0], -n[1]], k); } }
  for (const [a, b, share] of [[[-3512, -1890], [-3488, -1916], 0], [[-3436, -1872], [-3446, -1906], 0.7], [[-3444, -1786], [-3444, -1822], 0.55], [[-3484, -1922], [-3462, -1903], 0.6]] as [P, P, number][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let d = 1; d < l; d += 2.9) { const k = Math.round(a[0] * 3 + d * 7); if (hash(k, 1209) < share) car(a[0] + u[0] * d, a[1] + u[1] * d, [-u[1], u[0]], k); } }
  for (const [x, y, u] of [[-3559.6, -1851, [0.55, 0.83]], [-3569, -1844, [0.6, 0.8]], [-3565, -1858, [0.55, 0.83]], [-3542, -1816, [0.9, -0.42]], [-3692, -1826, [0.3, -0.95]], [-3530, -1878, [0.8, 0.6]]] as [number, number, P][]) car(x, y, u, Math.round(x), x === -3692 ? 0xb93a34 : 0xf4f4f2);
  for (let k = 0; k < 760; k++) { const x = X0 + hash(k, 1210) * (X1 - X0), y = Y0 + hash(k, 1211) * (Y1 - Y0); if (inside(PAVED, x, y) && clear(x, y, 0.8)) { person(x, y, k); if (hash(k, 1212) < 0.5 && clear(x + 0.8, y + 0.3, 0.4)) person(x + 0.8, y + 0.3, k + 900); } }
}

const shade = (c: number, k: number) => [16, 8, 0].reduce((o, s) => o | (Math.min(255, Math.round(((c >> s) & 255) * k)) << s), 0);

/** Clipped fig trees and wild ones [x, y, radius, 1 for a paler, looser crown]. */
const LEAVES: [number, number, number, number?][] = [
  [-3648, -1862.6, 3.6], [-3653.6, -1867, 3.4], [-3656.6, -1873.4, 3.6], [-3663.6, -1883.6, 3.4], [-3659, -1888, 3.6], [-3654.6, -1893.6, 3.6], [-3627.6, -1873.4, 2.8], [-3611, -1876.4, 3.4], [-3607, -1880.4, 3.4], [-3603.4, -1884, 3], [-3598, -1890.6, 3], [-3593, -1897.6, 3], [-3588.4, -1901.4, 3], [-3593.6, -1909.4, 3.4], [-3588, -1911, 3.4], [-3580.4, -1906.4, 3.6], [-3692.6, -1898, 2.7], [-3687, -1898.6, 2.7], [-3680, -1895.6, 2.6], [-3678.6, -1907.6, 3.4], [-3673, -1904, 3], [-3667.6, -1901.6, 2.6], [-3698, -1901, 2.7], [-3695.6, -1914.6, 3.6], [-3690, -1916, 3.4], [-3643, -1907, 3.6, 1], [-3617, -1912.4, 3.6], [-3625.4, -1920.4, 3.2], [-3641, -1926, 3.8], [-3635, -1935.6, 3.6], [-3663, -1919, 2.6, 1], [-3656, -1918, 2.4, 1],
  [-3562, -1878, 4.4], [-3556.4, -1884, 3.6], [-3545, -1905.4, 4.2, 1], [-3539.6, -1911.4, 3.2], [-3533.6, -1914, 3], [-3526.6, -1921, 3.4], [-3521, -1928, 3.4], [-3515.4, -1933.6, 3], [-3508.6, -1940, 2.6], [-3577, -1928.6, 4.4], [-3504.4, -1884.4, 3],
  [-3524, -1966, 5.4], [-3515, -1970, 5.2], [-3511, -1980, 5.4], [-3500, -1979, 4.4], [-3508.6, -1988, 4.6], [-3514, -1996, 4.4], [-3503, -1947, 3], [-3497, -1968, 2.6], [-3556, -1981.4, 4.4], [-3560, -1981, 3],
  [-3557, -1821, 3.6], [-3552, -1829, 4.4], [-3546, -1835, 4.2], [-3558, -1839, 3], [-3541, -1845, 5], [-3565, -1838, 2.4], [-3521, -1817.6, 1.6], [-3525, -1821, 1.6], [-3518, -1815, 1.6],
  [-3503, -1826, 3.6], [-3484, -1847.6, 3.4], [-3506, -1855, 3, 1], [-3500, -1862, 2.8, 1], [-3491.6, -1870.6, 3], [-3470.6, -1862, 3], [-3456.6, -1876, 3.2], [-3484.6, -1880.6, 2.8], [-3479, -1889, 2.8], [-3461, -1870.6, 2.8], [-3473, -1893, 2.4], [-3432, -1858, 3.2], [-3433.6, -1884, 3], [-3447, -1906, 2.8], [-3455, -1912, 2.8], [-3462, -1921, 3], [-3440, -1893, 2.8], [-3487, -1810, 2.2, 1], [-3466, -1834, 2, 1],
  [-3752, -1792, 3.6], [-3726, -1785, 4], [-3764, -1790, 4], [-3724.6, -1815, 3.2], [-3733, -1826, 3.6], [-3742, -1824, 3], [-3692, -1850, 3.8], [-3697, -1852, 3], [-3707, -1853, 1.8, 1], [-3736, -1839, 2, 1], [-3754, -1903, 4], [-3763, -1906.6, 3.6], [-3729, -1912, 3], [-3718, -1938, 4, 1], [-3702, -1773, 3], [-3713, -1945, 2.4, 1], [-3743, -1938, 3.4], [-3734, -1960, 3],
  [-3647.4, -1980, 5], [-3640, -1977.6, 4], [-3694, -2000, 3], [-3686, -2003, 3.4], [-3668, -1991, 3], [-3645, -1970, 2.6],
];
const PALMS: P[] = [[-3612.4, -1932.6], [-3618, -1931.4], [-3617.6, -1924], [-3610, -1922.6], [-3615, -1919], [-3657, -1919.6], [-3639.4, -1843], [-3628, -1840], [-3636.6, -1850.6], [-3601.6, -1846.6], [-3574.6, -1893.6], [-3568.6, -1910.6], [-3565, -1915.6], [-3560.6, -1920.4], [-3557.6, -1924.4], [-3569.6, -1917.6], [-3562.6, -1956], [-3548.6, -1954.6], [-3560.4, -1963.6], [-3543, -1973.6], [-3536, -1976], [-3547.4, -1977.6], [-3568, -1995], [-3562, -1986.4], [-3541, -1936.6], [-3533.6, -1940.6], [-3527, -1946], [-3508, -1936], [-3505.6, -1941.4], [-3513, -1937.6], [-3533.6, -1833.6], [-3545, -1823.6], [-3555.6, -1814], [-3594.4, -1798.6]];
/** Lights on poles over the fair, the karting and the car park [x, y, height]. */
const MASTS: P3[] = [[-3622, -1850, 10], [-3589.6, -1884, 10], [-3563, -1905.6, 9], [-3638, -1889, 10], [-3676, -1884, 10], [-3618.6, -1939, 9], [-3587, -1960, 9], [-3551, -1987, 10], [-3645.6, -1953, 9], [-3703, -1893, 10], [-3537.6, -1948, 9], [-3594, -1842, 10], [-3700, -1909, 9], [-3633, -1866, 9], [-3572, -1939, 9], [-3512.6, -1960, 9], [-3493, -1962, 9], [-3488, -1836, 10], [-3464, -1868, 10], [-3496, -1874, 10], [-3452, -1836, 10], [-3480, -1918, 9], [-3448, -1892, 9], [-3786, -1850, 12], [-3729, -1853, 12], [-3780, -1884, 12], [-3740, -1893, 12], [-3524, -1828, 9]];
