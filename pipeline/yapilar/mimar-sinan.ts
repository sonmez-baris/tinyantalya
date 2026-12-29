// Kepez's Mimar Sinan congress centre: the long white wing along the northern street, the great hall with its steel space
// frame on the roof and the name over its southern front, the wedding hall under a dark roof in the east, the narrow covered
// walk that runs south-west to the white colonnade and the KEPEZ tower, the chequered square and the pine garden.
// Plan off satellite images of 2026; looks from street views of 2024 and drone photographs on the municipality's pages.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { arc, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const WHITE = 0xf6f5f1, STONE = 0xe6e2d8, PANE = 0x2e4553, DECK = 0xdcd9d1, DARK = 0x6f7275, BLUE = 0x1f4f9e;
const NORTH: P[] = ccw([[-4086, 1927], [-4022, 1930], [-3978, 1936], [-3954, 1938], [-3955, 1956], [-4088, 1950]]);
const WEST: P[] = ccw([[-4086, 1927], [-4077, 1928], [-4072, 1868], [-4081, 1867]]);
/** The great hall, its eastern flank running up to the north wing. */
const HALL: P[] = ccw([[-4077, 1928], [-4072, 1868], [-4034, 1870], [-4022, 1930]]);
const FRONT: P[] = ccw([[-4081, 1867], [-4078, 1857], [-4040, 1861], [-4034, 1870], [-4072, 1868]]);
const EAST: P[] = ccw([[-3978, 1937], [-3954, 1938], [-3951, 1904], [-3959, 1905], [-3977, 1911]]);
const LINK: P[] = ccw([[-4023, 1924], [-4000, 1924], [-3993, 1911], [-3987, 1905], [-3977, 1909], [-3978, 1937], [-4022, 1931]]);
/** The covered walk, from the link down to the colonnade. */
const A: P = [-3989, 1908], B: P = [-4069, 1820], U = unit(B, A), N: P = [U[1], -U[0]], LONG = Math.hypot(A[0] - B[0], A[1] - B[1]), of = (s: number, d: number): P => [B[0] + U[0] * s + N[0] * d, B[1] + U[1] * s + N[1] * d];
const WALK = ccw([of(0, -5), of(LONG, -5), of(LONG, 4.5), of(0, 4.5)]);
const PORCH: P[] = ccw([[-4088, 1813], [-4076, 1801], [-4062, 1814], [-4064, 1823], [-4078, 1832]]), APRON: P = [-4079, 1811];
const GARDEN: P[] = ccw([[-4058, 1806], [-4011.5, 1851], [-3999.7, 1863], [-3988, 1866], [-3950, 1903], [-3977, 1909], [-3987, 1904], [-4062, 1821]]);
const zone = ccw([[-4103, 1961], [-4094, 1900], [-4092, 1840], [-4101, 1822], [-4096, 1800], [-4078, 1794], [-4058, 1806], [-4011.5, 1851], [-3999.7, 1863], [-3988, 1866], [-3950, 1903], [-3918, 1934], [-3916, 1967]]);
const SOLID = [NORTH, WEST, HALL, FRONT, EAST, LINK, WALK, PORCH];

export const mimarSinan: Resort = {
  name: "Mimar Sinan Kongre Merkezi", zone,
  decks: [{ p: zone, out: 4 }],
  edges: [{ l: [[-4056, 1808], [-4013, 1853], [-3996, 1857], [-3951, 1902], [-3938, 1910]], kind: "wall", h: 1.1, c: 0xb9a590, cap: STONE }, { l: [[-4057, 1810], [-4014, 1854], [-3997, 1858], [-3953, 1903]], kind: "hedge", h: 2, w: 1.6 }],
  lamps: [[[-4088, 1868], [-4089, 1950]], [[-3940, 1914], [-3922, 1934]], [[-4090, 1822], [-4087, 1854], [-4072, 1853]], [[-4058, 1845], [-4030, 1866], [-4004, 1895]], [[-4024, 1918], [-4006, 1920]], [[-4086, 1798], [-4068, 1798]], [[-4050, 1818], [-4006, 1864], [-3968, 1892]]],
  tree: (x, y, r, k) => (SOLID.some(p => inside(p, x, y)) || Math.hypot(x - APRON[0], y - APRON[1]) < 17 ? null : inside(GARDEN, x, y) ? (k < 0.6 ? "pine" : k < 0.82 ? "cypress" : "leaf") : y > 1958 || r < 1 ? null : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVE);
    // the chequered square before the hall and in the court
    const square = ccw([[-4090, 1866], [-4089, 1832], [-4097, 1815], [-4094, 1801], [-4078, 1797], [-4060, 1813], [-4062, 1825], [-4022, 1868], [-3994, 1902], [-4001, 1924], [-4022, 1924], [-4034, 1870], [-4078, 1857]]);
    paint(square, C.PLAZA);
    for (let i = 0; i < 75; i++) for (let j = 0; j < 90; j++) { const x = -4098 + i * 1.5, y = 1796 + j * 1.5; if ((i + j) & 1 && inside(square, x + 0.7, y + 0.7)) paint(ccw([[x, y], [x + 1.5, y], [x + 1.5, y + 1.5], [x, y + 1.5]]), C.SLATE, o => o === C.PLAZA); }
    // the round stepped apron of the colonnade
    paint(arc(APRON, 15, 0, 350, 36), C.FLAGS); for (const r of [15, 13.4, 11.8]) ring(arc(APRON, r, 0, 350, 36), 0.45, C.KORDON);
    paint(ccw([[-4069, 1856], [-4052, 1858], [-4052, 1855], [-4058, 1851], [-4064, 1846], [-4069, 1844]]), C.LAWN);
    // the pine garden behind the walk, the strip of green along the western pavement
    paint(GARDEN, C.LAWN); way([[-4050, 1818], [-4010, 1860], [-3975, 1890]], 1.4, C.PATH);
    way([of(2, 7), of(LONG - 10, 7)], 2.4, C.TERRACE);
    // the yard behind the north wing, and the drive of red brick before the wedding hall
    paint(ccw([[-4098, 1953], [-3956, 1960], [-3956, 1966], [-4100, 1959]]), C.ASPHALT);
    paint(ccw([[-3952, 1902], [-3920, 1933], [-3918, 1965], [-3953, 1962]]), C.PAVE);
    way([[-3919, 1946], [-3938, 1951], [-3944, 1943], [-3938, 1934], [-3930, 1929]], 6, C.BRICKS);
    ring(arc([-3930, 1942], 6, 0, 350, 24), 0.5, C.GRANITE);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, bush, palm, crowd, car } = s, g = heightAt(-4040, 1900);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** Panes side by side along a wall that faces the reader, white mullions between them. */
    const glazing = (a: P, b: P, z0: number, z1: number, step: number, pane = PANE) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), out: P = [u[1], -u[0]], q = (t: number, d: number): P => [a[0] + u[0] * t + out[0] * d, a[1] + u[1] * t + out[1] * d];
      for (let t = 0, k = 0; t < l - 0.5; t += step, k++) { const w = Math.min(step, l - t), lit = hash(k, Math.round(a[0]), 77); box(...q(t + w / 2, 0.12), u, w - 0.35, 0.16, g + z0, g + z1, flat(lit < 0.3 ? 0x426276 : pane, WHITE, { airy: true, neon: lit > 0.55 ? 0xe8c27a : undefined })); box(...q(t, 0.22), u, 0.32, 0.3, g + z0, g + z1, flat(WHITE, WHITE, { airy: true })); }
      box(...q(l / 2, 0.2), u, l, 0.3, g + (z0 + z1) / 2 - 0.15, g + (z0 + z1) / 2 + 0.15, flat(0x9fb0b8, WHITE, { airy: true }));
    };

    // ---- the north wing: three storeys of white with ribbon windows, joints across its roof
    prism(NORTH, g - 2, g + 11, { wall: Wall.RIBBON, wc: WHITE, rc: DECK, floor: 3.6, roof: Roof.FLAT });
    for (const x of [-4044, -4024, -3981]) box(x, 1942.5, [0.05, 1], 24, 0.5, g + 11, g + 11.2, flat(0x8d8a84));
    for (const x of [-4066, -4034, -4006, -3992]) box(x, 1942, [1, 0.05], 3.2, 2.4, g + 11, g + 12, flat(0xd9dcdb, 0xc3cacd));
    // its eastern end rises a little, with open galleries
    prism(ccw([[-3978, 1937], [-3954, 1938], [-3955, 1956], [-3977, 1955]]), g + 10, g + 13.4, { wall: Wall.PLAIN, wc: WHITE, rc: DECK, roof: Roof.FLAT });
    for (const x of [-3973, -3966, -3959]) box(x, 1937, [1, 0.04], 5, 0.2, g + 10.4, g + 12.4, flat(0x3a4a55, WHITE, { airy: true }));
    // ---- the roof terrace between the wing and the walk
    prism(LINK, g - 2, g + 6.6, { wall: Wall.GLASS, wc: PANE, rc: 0xd5d1c8, roof: Roof.FLAT, floor: 4 });
    for (const [x, y] of [[-4014, 1924], [-4008, 1924], [-4002, 1923.6]]) box(x, y, [1, 0], 3.4, 2.6, g + 6.6, g + 7.8, { roof: Roof.PYRAMID, slope: 0.5, wc: 0xd9dcdb, rc: 0x8fa6b0 });
    // ---- the wedding hall: white walls with tall slits, a dark flat roof behind a white rim
    prism(EAST, g - 2, g + 9.4, flat(WHITE, DARK, { roof: Roof.FLAT }));
    for (let x = -3975; x < -3962; x += 2.4) box(x, 1910.6 - (x + 3977) * 0.33 - 0.15, unit([-3977, 1911], [-3959, 1905]), 0.9, 0.2, g + 1, g + 7.6, flat(PANE, WHITE, { airy: true }));
    glazing([-3959, 1905], [-3951, 1904], 0.2, 7.4, 2.6);
    for (let y = 1908; y <= 1936; y += 4.6) box(-3949.6, y, [1, 0], 0.7, 0.7, g - 1, g + 7.6, flat(WHITE));
    box(-3950.5, 1922, [0, 1], 32, 4, g + 7.6, g + 8.3, flat(WHITE, DECK, { airy: true }));
    // ---- the great hall: white, a dark roof round the frame of steel
    prism(HALL, g - 2, g + 10.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0x8d8e8c });
    glazing([-4034, 1870], [-4022, 1930], 0.4, 8.6, 3.6);
    // the space frame: two nets of tubes, one above the other, pyramids of struts between them
    {
      const q = (i: number, j: number): P => { const a = i / 8, b = j / 10, lo: P = [-4073 + 33 * a, 1877 + 2 * a], hi: P = [-4076 + 34 * a, 1926 + 3 * a]; return [lo[0] + (hi[0] - lo[0]) * b, lo[1] + (hi[1] - lo[1]) * b]; };
      prism(ccw([q(0, 0), q(8, 0), q(8, 10), q(0, 10)]), g + 10.4, g + 10.7, flat(0xc9bda4, 0xcfc3a8));   // the sand-coloured membrane under it
      const lo = g + 11, up = g + 13.6, mid = (i: number, j: number): P => { const a = q(i, j), b = q(i + 1, j + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      for (let j = 0; j <= 10; j++) for (let i = 0; i <= 8; i++) {
        if (i < 8) rod(q(i, j), lo, q(i + 1, j), lo, 0.13, 0xc9ced0);
        if (j < 10) rod(q(i, j), lo, q(i, j + 1), lo, 0.13, 0xc9ced0);
        if (i === 8 || j === 10) continue;
        const t = mid(i, j); for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) rod(q(a, b), lo, t, up, 0.08, 0xe9ebea);
        if (i < 7) rod(t, up, mid(i + 1, j), up, 0.11, 0xf4f4f0);
        if (j < 9) rod(t, up, mid(i, j + 1), up, 0.11, 0xf4f4f0);
      }
    }
    // ---- the western wing: glass from the pavement to a white roof that climbs northwards
    const slope = (y: number) => 10.6 + Math.max(0, y - 1867) * 0.05;
    prism(WEST, g - 2, g + slope(1930), { wall: Wall.GLASS, wc: PANE, rc: WHITE, roof: Roof.SEAM, plane: [0, 0.05, g + 10.6 - 1867 * 0.05], floor: 7 });
    for (let k = 0; k <= 10; k++) { const t = k / 10, y = 1867 + 60 * t, x = -4081 - 5 * t; box(x + 0.1, y, [1, 0], 0.7, 0.7, g - 1, g + slope(y) - 0.2, flat(WHITE)); }
    // ---- the southern front: louvred glass under the white band with the name, the roof of the hall's foyer
    prism(FRONT, g - 2, g + 7.2, flat(0x394b55, DECK));
    glazing([-4078, 1857], [-4040, 1861], 0.3, 7.2, 1.7, 0x3a525f);
    glazing([-4040, 1861], [-4034, 1870], 0.3, 7.2, 1.8);
    {
      const u = unit([-4078, 1857], [-4040, 1861]), l = 38.4, m: P = [-4059 + u[1] * 0.4, 1859 - u[0] * 0.4], name = "MSKM MIMAR SINAN KONGRE MERKEZI", cell = 1.8 / 6;
      prism(FRONT, g + 7.2, g + 10.8, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: DECK });
      box(...m, u, l, 0.5, g + 7.2, g + 10.8, flat(WHITE, WHITE, { bright: true, sign: { text: name, colours: [...Array(4).fill(0x1e8fd0), ...Array(name.length).fill(BLUE)], cell, rise: 0.52, left: (l - breadth(name) * cell) / 2, up: 0.45 } }));
    }
    // the sunken way in below the front: a low white wall and steps
    for (let k = 0; k < 4; k++) box(-4059.4, 1855.6 - k * 0.8, [1, 0.105], 30 - k * 1.2, 0.8, g - 1, g + 1 - k * 0.24, flat(STONE, k % 2 ? 0xd9c9b8 : 0xcfc0ae));

    // ---- the covered walk: a white roof on a wall with small windows to the south-east, columns towards the court
    const back = ccw([of(6, -0.5), of(LONG, -0.5), of(LONG, 4), of(6, 4)]);
    prism(back, g - 2, g + 6.6, { wall: Wall.SCHOOL, wc: WHITE, rc: DECK, floor: 3.4, roof: Roof.FLAT });
    prism(WALK, g + 6.6, g + 7.5, flat(WHITE, DECK, { roof: Roof.FLAT, airy: true }));
    for (let t = 3; t < LONG - 2; t += 5.4) { box(...of(t, -4.4), U, 0.55, 0.55, g - 1, g + 6.6, flat(WHITE)); box(...of(t, -2.6), U, 3.4, 0.2, g + 0.2, g + 4.4, flat(PANE, WHITE, { airy: true })); }
    for (let t = 6; t <= LONG; t += 5.4) box(...of(t, 4.2), U, 0.6, 0.6, g - 1, g + 6.6, flat(WHITE));
    box(...of(8, -4.9), U, 13, 0.2, g + 4.6, g + 6.6, flat(BLUE, BLUE, { airy: true }));
    for (const t of [28, 56, 84]) box(...of(t, -0.25), N, 9.4, 0.35, g + 7.5, g + 7.65, flat(0x8d8a84));

    // ---- the colonnade on its round apron, and the tower of pale stone with the name down its face
    for (const p of [[-4087, 1813], [-4081.5, 1807.5], [-4076, 1802.3], [-4070.5, 1807.4], [-4065, 1812.6], [-4083, 1821.5], [-4079, 1830], [-4072, 1819], [-4066, 1821], [-4075.5, 1825]] as P[]) s.turn(...p, [[g - 0.5, 0.36], [g + 6.2, 0.32]], WHITE);
    prism(PORCH, g + 6.2, g + 7, flat(WHITE, 0xe9e7e0, { airy: true }));
    {
      const q: P = [-4066.5, 1819.5], u = N;   // its broad face looks south-west
      box(...q, u, 4, 2.4, g - 1, g + 22, flat(0xdcd8ce, 0xe9e6de, { bright: true }));
      box(...q, u, 4.4, 2.8, g + 22, g + 22.6, flat(WHITE, DECK, { airy: true }));
      const face: P = [q[0] - U[0] * 1.3, q[1] - U[1] * 1.3];
      [..."KEPEZ"].forEach((ch, i) => box(...face, u, 3.4, 0.2, g + 19 - i * 2.4, g + 21.4 - i * 2.4, flat(0xdcd8ce, 0xdcd8ce, { airy: true, bright: true, sign: { text: ch, colours: [0x54595e], cell: 0.34, rise: 0.36, left: 1.2, up: 0.3 } })));
      box(q[0] + N[0] * 2.05, q[1] + N[1] * 2.05, U, 2.3, 0.2, g + 16, g + 20.4, flat(WHITE, WHITE, { airy: true, bright: true, sign: { text: "MSM", colours: [BLUE], cell: 0.17, rise: 0.45, left: 0.15, up: 1 } }));
    }
    // the pines that crowd the garden along the side street
    for (let k = 0, put = 0; k < 400 && put < 34; k++) { const q: P = [-4040 + hash(k, 92) * 95, 1826 + hash(k, 93) * 80]; if (inside(GARDEN, q[0], q[1]) && (q[0] - q[1]) > -5898 + 30) { put++; s.tree(q, 1.6 + hash(k, 94) * 1.5, hash(k, 95) < 0.7 ? "pine" : "cypress", 700 + k); } }
    // ---- olive trees in planters, palms on the brick drive, cars in the yard and by the pavement
    for (let k = 0; k < 9; k++) { const y = 1873 + k * 8.4, x = -4088 - k * 0.72, z = heightAt(x, y); box(x, y, [1, 0], 1.6, 1.6, z, z + 0.9, flat(0xb9bec1, 0x6d5a48)); bush(x, y, 1.3, 400 + k, z + 0.9); }
    for (const q of [[-3943, 1958], [-3933, 1956], [-3926, 1950], [-3924, 1940], [-3934, 1924], [-3942, 1915]] as P[]) palm(q, 7.5);
    for (let k = 0; k < 12; k++) { const q: P = [-3944 + (k % 3) * 6, 1922 + Math.floor(k / 3) * 9], z = heightAt(...q); if (Math.hypot(q[0] + 3930, q[1] - 1942) < 5) continue; box(...q, [0.7, 0.71], 2.2, 1.2, z, z + 0.7, flat(0x8a5a3c, 0x5b7f3a)); bush(...q, 0.6, 500 + k, z + 0.6); }
    for (let k = 0; k < 9; k++) if (hash(k, 91) < 0.75) car(-4081 + k * 14, 1962.5 + k * 0.72, [1, 0.05], 600 + k);
    crowd(ccw([[-4092, 1812], [-4070, 1832], [-4056, 1852], [-4090, 1850]]), 14, 610);
    for (let k = 0; k < 5; k++) { const q = of(10 + k * 5, -10), z = heightAt(...q); box(...q, U, 2.2, 0.6, z, z + 0.5, flat(0xc9c2b4, 0xb98a5c)); }
    s.flags([[-4068, 1849], [-4060, 1850]], 3, [0xf4f4f0, 0x2f5f9e, 0x1e8fd0]);
    // the yellow kiosk at the corner of the wedding hall's forecourt
    { const z = heightAt(-3935, 1963); box(-3935, 1963, [1, 0.07], 8, 4, z - 0.5, z + 2.8, { wall: Wall.GLASS, wc: 0x6f8f9a, rc: STONE, floor: 3 }); box(-3935, 1963, [1, 0.07], 9, 5, z + 2.8, z + 3.2, flat(STONE, 0xd9b648)); }
  },
};
