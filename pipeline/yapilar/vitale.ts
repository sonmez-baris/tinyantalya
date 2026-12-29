// The row on the western side of Halide Edip Caddesi, opposite the congress centre. From the south: a white house of four
// storeys with balconies and a café behind fan palms; Özel Vitale Kadın ve Doğum Hastanesi, its IVF wing with green glass
// behind a screen of grey louvres, the white middle part under a red metal roof, the dark fin that carries the name and
// the blue glass end; the flats over Nehir Eczanesi; the doctors' house of green glass in a brown frame; Balık İnşaat low
// and white at the northern end. Plan off satellite images of 2026; looks from street views of February and September 2024.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const WHITE = 0xf0eee8, CREAM = 0xe9e0c8, GREY = 0x8b9094, DARK = 0x4a4f55, BROWN = 0x9a6442, GREEN = 0x3f8c7c, BLUE = 0x34639a, TAN = 0xc9a57a, RED = 0xc4303c, PANE = 0x35475a;
/** The row runs north-north-west beside the street: `x` of its street front at a height `y` up the map. */
const front = (y: number) => -4114.6 - (y - 1904) * 0.129;
/** A slice of the row from `y0` to `y1`, `deep` metres back from the street front, `out` metres before it. */
const slice = (y0: number, y1: number, deep: number, out = 0): P[] => ccw([[front(y0) - deep, y0], [front(y0) + out, y0], [front(y1) + out, y1], [front(y1) - deep, y1]]);
const HOUSE: P[] = ccw([[-4129.6, 1870.5], [-4115, 1873], [-4119, 1896], [-4126.6, 1894.6], [-4133, 1889.8]]);
const zone = ccw([[-4137, 1867], [-4104, 1866], [-4111, 1920], [-4119, 1965], [-4124, 1988], [-4153, 1988], [-4149, 1961], [-4147, 1945], [-4149, 1906], [-4149, 1897], [-4137, 1893]]);

export const vitale: Resort = {
  name: "Ozel Vitale Hastanesi", zone,
  decks: [{ p: zone, out: 3 }],
  lots: [{ l: [[-4146.5, 1899], [-4146.5, 1944]], full: 0.6 }],
  lamps: [[[-4108, 1872], [-4118, 1950]]],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.PAVE);
    way([[-4143, 1896], [-4141, 1958], [-4146, 1975]], 6, C.ASPHALT);
    // the chequered pavement along the street
    way([[front(1866) + 6, 1866], [front(1986) + 4.4, 1986]], 6, C.SIDEWALK);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, car, bush, palm, parasol, turn, crowd } = s, g = heightAt(-4130, 1925);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A wall that looks south: `q(t, d)` is the point `t` metres from its western end and `d` out from it. */
    const facade = (a: P, b: P) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u, l, q: (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] }; };
    /** A block of the row with a rim round its flat roof. */
    const block = (p: P[], h: number, wc: number, rc: number, rim = DARK) => {
      prism(p, g - 2, g + h, flat(wc, rc));
      for (let i = 0; i < p.length; i++) { const f = facade(p[i], p[(i + 1) % p.length]); box(...f.q(f.l / 2, -0.2), f.u, f.l, 0.45, g + h, g + h + 0.6, flat(rim)); }
    };
    /** Ledges that stick out of the street front, storey by storey: all one sees of that front from the south. */
    const ledges = (y0: number, y1: number, out: number, heights: number[], c: number, thick = 0.45) => { for (const z of heights) prism(slice(y0, y1, -out + 0.1, out + 0.9), g + z, g + z + thick, flat(c, c, { airy: true })); };
    const pane = (q: P, u: P, z: number, w: number, h: number, seed: number) => box(...q, u, w, 0.16, z, z + h, flat(PANE, PANE, { airy: true, neon: hash(seed, Math.round(z * 3), 911) > 0.7 ? 0xffd48a : undefined }));

    // ---- the white house at the southern end: three floors of balconies over the café, a railed roof
    block(HOUSE, 13, WHITE, 0xd9d5cb, WHITE);
    {
      const f = facade([-4129.6, 1870.5], [-4115, 1873]);
      box(...f.q(f.l / 2, 0.2), f.u, f.l - 1, 0.2, g, g + 3, flat(PANE, PANE, { airy: true, neon: 0xc9a06a }));
      box(...f.q(f.l / 2, 0.9), f.u, f.l, 1.8, g + 3.2, g + 3.6, flat(0xb4553c, 0xe9e2d0, { airy: true, sign: { text: "KAFETERYA", colours: [0xfff2dc], cell: 0.24, rise: 0.12, left: 3, up: -0.02 } }));
      for (let k = 1; k < 4; k++) {
        const z = g + k * 3.2;
        for (const [t, w] of [[3, 3.6], [8, 2.4], [12, 3]]) pane(f.q(t, 0.1), f.u, z + 0.8, w, 1.8, 920 + t);
        box(...f.q(f.l / 2, 0.7), f.u, f.l + 0.6, 1.5, z + 0.1, z + 0.4, flat(CREAM, WHITE, { airy: true }));
        for (let t = 0.3; t < f.l; t += 0.7) rod(f.q(t, 1.4), z + 0.4, f.q(t, 1.4), z + 1.3, 0.04, 0xf6f4ee);
        rod(f.q(0, 1.4), z + 1.3, f.q(f.l, 1.4), z + 1.3, 0.06, 0xf6f4ee);
      }
      ledges(1873, 1896, 0, [3.3, 6.5, 9.7], CREAM, 0.35);
    }
    for (const [x, y] of [[-4124, 1884], [-4122, 1879]]) { box(x, y, [1, 0.17], 2.6, 1.6, g + 13, g + 14.4, flat(CREAM, GREY)); turn(x + 3, y + 2, [[g + 13, 0.7], [g + 14.6, 0.7]], 0xd9dcdb); }
    for (const y of [1872, 1877, 1882, 1887, 1892]) palm([front(y) + 3.4, y], 8.5 + hash(y, 912) * 2, y, 2.4);
    for (const [x, y] of [[-4111.5, 1875], [-4113, 1884]]) parasol([x, y], 0xe9e2d0, 1.5);

    // ---- the IVF wing: green glass floors under grey fins; its southern end a screen of louvres with brown bands
    const IVF = slice(1904, 1920, 15);
    block(IVF, 17, GREY, 0x8a4c46);
    {
      const f = facade(IVF[0], IVF[1]);
      for (let z = 4.6; z < 16; z += 0.75) box(...f.q(f.l / 2 + 1, 0.2), f.u, f.l - 4, 0.3, g + z, g + z + 0.4, flat((z - 4.6) % 3.75 < 0.7 ? BROWN : 0xb9bdbf, GREY, { airy: true }));
      for (const t of [0.6, f.l - 0.8]) box(...f.q(t, 0.45), f.u, 1.2, 0.7, g - 1, g + 17.6, flat(0x6f757a, DARK));
      for (let t = 2; t < f.l - 1; t += 2.6) box(...f.q(t, 0.15), f.u, 2, 0.2, g, g + 3.4, flat(PANE, PANE, { airy: true, neon: hash(t, 914) > 0.6 ? 0x8fb4c8 : undefined }));
    }
    ledges(1904, 1920, 0, [7.4, 10.5, 13.6, 16.7], DARK);
    ledges(1905, 1919, -0.4, [5.6, 8.7, 11.8, 14.9], GREEN, 1.6);
    for (const [x, y] of [[front(1912) - 3, 1912], [front(1915) - 3, 1915], [front(1917) - 3.4, 1917.5]]) { rod([x, y], g + 17, [x, y], g + 18.4, 0.08, GREY); turn(x, y, [[g + 18.2, 0.2], [g + 18.5, 0.75], [g + 18.7, 0.1]], 0xf4f4f0); }
    // ---- its lower back part over the yard, the plant on it
    { const back = ccw([[front(1904) - 27, 1907], [front(1904) - 15, 1906], [front(1920) - 15, 1920], [front(1920) - 27, 1921]]); block(back, 10.5, 0xd9d6ce, GREY); s.plant(back, g + 10.5, 5, 913); }
    // some of the wards behind the screen lit at night
    for (let k = 0; k < 4; k++) for (let t = 0; t < 4; t++) if (hash(k, t, 915) > 0.55) box(...facade(IVF[0], IVF[1]).q(3 + t * 3, 0.42), [1, 0], 1.6, 0.1, g + 5.1 + k * 3, g + 6 + k * 3, flat(PANE, PANE, { airy: true, neon: 0xffd48a }));
    // ---- the middle: white panels, louvred windows, a top floor of blue glass, the red roof
    const MID = slice(1920, 1934, 24);
    block(MID, 20.5, WHITE, 0x9a5a48, WHITE);
    {
      const f = facade(MID[0], MID[1]), top = f.l;
      for (let k = 0; k < 4; k++) { const z = g + 4.8 + k * 3; box(...f.q(top - 7, 0.15), f.u, 4.6, 0.2, z, z + 2, flat(0xb9bdbf, GREY, { airy: true })); box(...f.q(top - 7, 0.55), f.u, 5.4, 0.9, z + 2.1, z + 2.45, flat(DARK, DARK, { airy: true })); pane(f.q(top - 14, 0.1), f.u, z + 0.3, 2.2, 1.6, 931 + k); }
      box(...f.q(top - 2.6, 0.25), f.u, 3.2, 0.3, g + 4.6, g + 16.6, flat(BROWN, BROWN, { airy: true }));
      box(...f.q(top / 2, 0.2), f.u, top - 0.4, 0.2, g + 17.4, g + 19.8, flat(BLUE, BLUE, { airy: true }));
      for (let t = 1; t < top; t += 1.6) box(...f.q(t, 0.32), f.u, 0.16, 0.1, g + 17.4, g + 19.8, flat(DARK, DARK, { airy: true }));
    }
    ledges(1920, 1934, 0, [7.4, 10.5, 13.6], GREY);
    ledges(1928, 1933.5, 0.1, [5.4, 8.5, 11.6, 14.7], BROWN, 1.9);
    for (const [y, x] of [[1924, 8], [1930, 14]]) box(front(y) - x, y, [1, 0.13], 3, 2.4, g + 20.5, g + 21.8, flat(GREY, 0xd9dcdb));
    // ---- the blue glass end over the emergency door
    const NORTH = slice(1937.5, 1949, 23);
    block(NORTH, 20, BLUE, 0x9da2a5);
    ledges(1937.5, 1949, 0, [4.6, 7.8, 11, 14.2, 17.4], TAN, 0.5);
    ledges(1937.5, 1949, -0.5, [5.4, 8.6, 11.8, 15, 18.2], 0x4c84c4, 1.8);
    for (const [y, x, w] of [[1941, 6, 5], [1945, 13, 4], [1942, 18, 3]]) box(front(y) - x, y, [1, 0.13], w, 3, g + 20, g + 21.6, flat(GREY, 0xc3cacd));
    // ---- the dark fin with the name down it, the red sign over its head, the canopy along the street with the white gate hut
    {
      const FIN = slice(1933.5, 1936, -0.2, 4.6), f = facade(FIN[0], FIN[1]);   // it stands further out than in life, to show its face
      block(FIN, 24.5, DARK, DARK);
      [..."VITALE"].forEach((ch, i) => box(...f.q(f.l / 2, 0.12), f.u, f.l - 0.2, 0.14, g + 19.2 - i * 2.6, g + 21.8 - i * 2.6, flat(DARK, DARK, { airy: true, bright: true, sign: { text: ch, colours: [0xf06878], cell: ch === "I" ? 0.7 : 0.56, rise: 0.44, left: ch === "I" ? 1.9 : 1.35, up: 0.2 } })));
      for (const [t, z] of [[1.6, 23.1], [3, 23.5], [2.5, 22.4]]) box(...f.q(t, 0.2), f.u, 1, 0.14, g + z - 0.5, g + z + 0.5, flat(0xe0485a, 0xe0485a, { airy: true, bright: true, neon: 0xe0485a }));
    }
    prism(slice(1904, 1949, -0.1, 3), g + 3.8, g + 4.3, flat(DARK, 0xc9ccce, { airy: true }));
    for (let y = 1907; y < 1949; y += 7) rod([front(y) + 2.8, y], g, [front(y) + 2.8, y], g + 3.8, 0.12, 0xb9bec1);
    { const y = 1940, x = front(y) + 2; box(x, y, [-0.128, 0.992], 3.2, 1.8, g, g + 2.8, flat(WHITE, 0xd9dcdb)); }
    // the signboard on its pole over the back yard
    { const q: P = [-4141.5, 1898], cell = 1.2 / 6; rod(q, g, q, g + 5, 0.16, GREY); box(...q, [0.99, -0.12], breadth("VITALE") * cell + 1.2, 0.3, g + 5, g + 7.4, flat(0xfbfaf6, 0xfbfaf6, { airy: true, bright: true, sign: { text: "VITALE", colours: [RED], cell, rise: 0.3, left: 0.6, up: 0.45 } })); }

    // ---- the flats over Nehir Eczanesi: cream and white, awnings, the pharmacy's red band
    const FLATS = slice(1949.4, 1960, 19);
    block(FLATS, 16, CREAM, 0x8a5448, CREAM);
    {
      const f = facade(FLATS[0], FLATS[1]);
      for (let k = 1; k < 5; k++) for (let t = 2; t < f.l - 1; t += 3.6) pane(f.q(t, 0.1), f.u, g + k * 3 + 0.8, 1.5, 1.4, 941 + t);
    }
    ledges(1949.4, 1960, -0.2, [3.4, 3.9], RED, 0.5);
    ledges(1950, 1959, -0.4, [7.6, 10.6, 13.6], 0xd9cdb0, 0.3);
    for (const [y, x, h] of [[1953, 4, 1.8], [1956, 11, 2.4]]) box(front(y) - x, y, [1, 0.13], 1.2, 1.2, g + 16, g + 16 + h, flat(CREAM, DARK));
    // ---- the doctors' house: green glass floors in a frame of brown, a dark top floor
    const DOCTORS = slice(1961.2, 1972, 18);
    block(DOCTORS, 19, WHITE, 0xb9bdbf);
    ledges(1961.2, 1972, -0.3, [4.2, 7.2, 10.2, 13.2], 0x2f7c5c, 2.6);
    ledges(1961.2, 1972, 0, [3.6, 16], DARK, 0.7);
    for (const y of [1961.6, 1971.6]) box(front(y) + 0.45, y, [-0.128, 0.992], 1, 1.1, g, g + 20, flat(BROWN, BROWN));
    prism(slice(1961.6, 1971.6, -0.1, 0.9), g + 19, g + 20, flat(BROWN, DARK));
    box(front(1966.5) - 8, 1966.5, [1, 0.13], 5, 4, g + 19, g + 21.2, flat(WHITE, GREY));
    // ---- Balık İnşaat at the north end: low white roofs, the black canopy with its name, cars before it
    const BALIK = ccw([[-4146, 1973], [front(1973) - 4, 1973], [front(1985) - 4, 1985], [-4146, 1981]]);
    prism(BALIK, g - 2, g + 5, { wall: Wall.SCHOOL, wc: WHITE, rc: 0xe9ebea, roof: Roof.METAL, floor: 4 });
    prism(ccw([[-4153, 1975], [-4146, 1974], [-4146, 1987], [-4153, 1987]]), g - 2, g + 4.2, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xd9d6ce, rc: 0xd5d8da });
    {
      const f = facade([front(1973) - 9, 1973], [front(1973) + 2, 1973]);
      box(...f.q(f.l / 2, 0.2), f.u, f.l, 0.5, g + 3.6, g + 5.4, flat(0x22262c, 0x22262c, { sign: { text: "BALIK INSAAT", colours: [0xf0d28a], cell: 0.23, rise: 0.26, left: (f.l - breadth("BALIK INSAAT") * 0.23) / 2, up: 0.2 } }));
      for (const t of [0.4, f.l - 0.4]) rod(f.q(t, 0.2), g, f.q(t, 0.2), g + 3.6, 0.14, 0x22262c);
      prism(ccw([[front(1973) - 4, 1973], [front(1973) + 2, 1973], [front(1984) + 1, 1984], [front(1984) - 4, 1984]]), g + 4.6, g + 5, flat(0x22262c, 0x3a3f45, { airy: true }));
    }
    // ---- cars on the pavement and behind, clipped shrubs at the doors, people
    for (const y of [1900, 1953.5, 1958, 1977, 1981]) car(front(y) + 3.6, y, [0.992, 0.128], Math.round(y));
    s.coach(-4138, 1929, [-0.128, 0.992], 5, 0xf8f8f6);
    for (const y of [1906, 1910, 1922, 1931]) bush(front(y) + 1.4, y, 0.6, y);
    crowd(ccw([[front(1904) + 3.4, 1904], [front(1904) + 6, 1904], [front(1960) + 5, 1960], [front(1960) + 3.4, 1960]]), 8, 950);
  },
};
