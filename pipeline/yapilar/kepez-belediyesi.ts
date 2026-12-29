// Kepez's town hall on Yeşilırmak Caddesi: a front of cream panels and dark ribbon glass, a bowed entrance bay on white columns
// with the name over the door and again in gold on the roof, two round glass drums beside it, a long four-storey wing to the east;
// behind, white blocks with turquoise bands, a turquoise stair tower, and a square pyramid of glass over the atrium. Before it the
// square with its semicircle of steps, two stepped octagons, rows of tall palms, and the Haci Adil Bey fountain house in a garden.
// Measured on satellite pictures of 2026 and Street View of September 2024 (back from July 2020), looks from the municipality's photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { inside } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { glaze } from "./kuzey-glaze.ts";

/** The entrance's middle, the direction along the front (west to east) and back from it. Everything below is (u, v) in these. */
const O: P = [-831.4, 3518.8], U: P = [0.894, -0.447], V: P = [0.447, 0.894];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
/** Part of a ring round (u, v), angles from U counter-clockwise. */
const fan = (u: number, v: number, r: number, from: number, to: number, n = 12): P[] => arc(at(u, v), r, from - 26.6, to - 26.6, n);
const sector = (u: number, v: number, r: number, from: number, to: number, n = 12): P[] => ccw([at(u, v), ...fan(u, v, r, from, to, n)]);

const WHITE = 0xeeede8, PANEL = 0xe4e2dc, JOINT = 0xc9c7bf, DARK = 0x33465a, CREAM = 0xd9cfb6, TRIM = 0xebe3cd, SHADE = 0xbcb096, TEAL = 0x2f8792, GOLD = 0xc79a2e;

const BUILT = [R(-37.2, 16.6, -4, 57), R(16, 41, -4.5, 17.5), R(-30, 8, 34, 37), sector(0, 0, 11, 180, 360)];
/** The plot: the square and gardens along Yeşilırmak Caddesi, the car parks behind, up to the street on the east. */
const ZONE = ccw([[-836.8, 3408.8], [-834, 3401], [-796, 3457], [-783, 3478], [-772, 3496], [-752, 3527], [-742, 3538], [-746, 3541], [-803, 3625], [-820, 3628], [-850, 3612], [-861, 3600], [-865, 3580], [-884, 3576], [-906, 3570], [-928, 3555], [-897.4, 3503.5]]);
const SQUARE: P[] = ccw([[-879, 3503], [-866, 3511], [-857, 3524], at(-30, -4), at(-9, -4), at(9, -4), at(19, -7), [-808, 3501], [-825, 3479], [-832, 3466], [-840, 3466], [-848, 3452], [-851, 3451], [-872, 3485]]);

export const kepezBelediyesi: Resort = {
  name: "Kepez Belediyesi", zone: ZONE,
  decks: [{ p: ccw([[-880, 3500], [-848, 3448], [-800, 3482], [-785, 3510], [-800, 3575], [-850, 3575], [-880, 3530]]), out: 5 }],
  lots: [
    { l: [[-872, 3566], [-852, 3589]], full: 0.75 }, { l: [[-879, 3560], [-889, 3548]], full: 0.6 }, { l: [[-863, 3560], [-848, 3578]], full: 0.8 }, { l: [[-853, 3600], [-826, 3620]], full: 0.55 },
    { l: [[-806, 3563], [-797, 3577]], full: 0.8 }, { l: [[-790, 3565], [-757, 3530]], full: 0.35 }, { l: [[-801, 3600], [-771, 3557]], full: 0.45 }, { l: [[-793, 3530], [-781, 3508]], full: 0.25 }, { l: [[-786, 3534], [-772, 3540]], full: 0.6 },
  ],
  edges: [
    { l: [[-877, 3505], [-866, 3513], [-857, 3526], [-848, 3538]], kind: "hedge", h: 1, w: 1.1 }, { l: [[-884, 3520], [-870, 3529], [-862, 3538]], kind: "hedge", h: 1, w: 1.1 },
    { l: [[-803, 3624], [-747, 3541], [-743, 3537]], kind: "fence", h: 1.7, c: 0x3f7f86 },
  ],
  lamps: [
    [[-881, 3499], [-852, 3453], [-838, 3421]], [[-893, 3521], [-873, 3548], [-851, 3586]], [[-800, 3618], [-748, 3541]], [at(-32, -16), at(20, -16)], [at(-30, -33), at(18, -33)],
    [[-867, 3512], [-852, 3536]], [[-831, 3466], [-831, 3428]], [[-826, 3468], [-800, 3458]], [[-808, 3495], [-795, 3474]], [[-835, 3593], [-815, 3588]], [[-784, 3548], [-766, 3522]],
  ],
  tree(x, y, _r, k) {
    if (BUILT.some(p => inside(p, x, y)) || inside(SQUARE, x, y)) return null;
    if (Math.hypot(x + 835.8, y - 3453.5) < 9) return null;
    return k < 0.2 ? "pine" : k < 0.3 ? "cypress" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ZONE, C.PARKING);
    // the west garden between the avenue and the drive, the lawn behind the hall, the park round the fountain house
    paint(ccw([[-897.4, 3503.5], [-836.8, 3408.8], [-834, 3401], [-796, 3457], [-785, 3475], [-800, 3488], [-815, 3500], at(19, -6), at(-30, -5), [-857, 3526], [-866, 3514], [-891, 3511]]), C.LAWN);
    paint(ccw([[-924, 3552], [-903, 3567], [-884, 3573], [-866, 3576], [-854, 3556], [-862, 3538], [-892, 3521]]), C.LAWN);
    paint(ccw([[-846, 3578], [-836, 3597], [-821, 3600], [-808, 3586], [-813, 3573], [-825, 3566]]), C.LAWN);
    // the sidewalk along the avenue, the drive in from it, round the back to the car parks
    way([[-837.5, 3411], [-896, 3503], [-924, 3551]], 5, C.PAVERS);
    way([[-899, 3513], [-878, 3538], [-862, 3560], [-848, 3589], [-830, 3612], [-806, 3628]], 6, C.ASPHALT);
    way([[-878, 3538], [-866, 3530], [at(-31, 2)[0], at(-31, 2)[1]]], 4, C.PAVERS);
    way([[-836, 3399], [-797, 3457], [-774, 3495], [-752, 3529], [-741, 3540]], 5, C.ASPHALT);
    // the east forecourt's bays, marked aslant
    for (let k = 0; k < 17; k++) { const a: P = [-757 - k * 2.9, 3527 + k * 4.4]; way([a, [a[0] - 5, a[1] - 1.4]], 0.18, C.LINE); }
    paint(R(-30, 8, 57, 62), C.PAVERS); paint(R(19, 40, 17, 24), C.PAVERS);
    // the square: cream stone, darker bands, paths through the gardens
    paint(SQUARE, C.PLAZA);
    for (let k = 1; k < 6; k++) way([at(-34 + k * 9, -34), at(-34 + k * 9, -8)], 0.5, C.TERRACE);
    for (const v of [-24, -34]) way([at(-30, v), at(17, v)], 0.5, C.TERRACE);
    way([[-835, 3466], [-835, 3447], [-836.5, 3420]], 3, C.PAVERS); way([[-831, 3471], [-812, 3458], [-797, 3459]], 3.4, C.PAVERS); way([[-808, 3501], [-795, 3474], [-806, 3465]], 2.6, C.PAVERS);
    paint(ccw([[-842.4, 3460], [-842.4, 3447], [-829, 3447], [-829, 3460]]), C.PAVERS);
    ring([[-872, 3488], [-863, 3494], [-857, 3486], [-866, 3480]], 0.6, C.TERRACE);
  },

  shapes(s) {
    const { box, prism, turn, rod, spire, heightAt, person, crowd, car, palm, hedge, bush, canopy, flags } = s, g = heightAt(...O);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(R(u0, u1, v0, v1), g + z0, g + z1, flat(wc, rc, o));
    /** A block of four storeys behind cream panels: glass nearly to the ground, then a ribbon to each floor. */
    const ribbons = (p: P[], h: number) => { prism(p, g - 1, g + h, { wall: Wall.PLAIN, wc: PANEL, rc: CREAM, roof: Roof.FLAT }); glaze(s, g, p, 0.5, 1, 3.9, 2.8); glaze(s, g, p, 5, 3, 3.9, 2); };
    /** The raised frames on the cream roofs. */
    const frame = (u0: number, u1: number, v0: number, v1: number, z: number) => {
      for (const [i, c] of [[1.2, TRIM], [2.6, SHADE], [3.4, TRIM]] as [number, number][]) {
        if (u1 - u0 < i * 2 + 1 || v1 - v0 < i * 2 + 1) return;
        for (const v of [v0 + i, v1 - i]) slab(u0 + i, u1 - i, v - 0.25, v + 0.25, z, z + 0.14, c);
        for (const u of [u0 + i, u1 - i]) slab(u - 0.25, u + 0.25, v0 + i, v1 - i, z, z + 0.14, c);
      }
    };
    const units = (u: number, v: number, n: number, du: number, z: number) => { for (let k = 0; k < n; k++) slab(u + k * du, u + k * du + 1.5, v, v + 2.2, z, z + 1.3 + (k % 2) * 0.5, 0xc3c8c9, 0xe2e4e2); };

    // ---- the front blocks: west of the entrance, the block behind the eastern drum, the long wing
    ribbons(R(-30, -8, -1, 19), 15.6); frame(-30, -15.5, -1, 19, 15.6); slab(-15.5, -8.5, 4, 17, 15.6, 17.4, WHITE, CREAM); units(-14.5, 6, 3, 2.3, 17.4);
    ribbons(R(8, 19.2, 0.5, 17.5), 17.6); frame(8, 19.2, 3, 17.5, 17.6);
    ribbons(R(19, 35.4, -4, 17.2), 15.6); frame(19, 35.4, -4, 17.2, 15.6); slab(31, 34, 9, 13, 15.6, 17.4, 0xc3c8c9, 0xd9dcdb); for (let u = 20; u < 35; u += 2.6) rod(at(u, -3.7), g + 16.4, at(u, -3.7), g + 17.4, 0.08, 0xcfd3d6); rod(at(19.5, -3.7), g + 17.4, at(35, -3.7), g + 17.4, 0.07, 0xcfd3d6);
    for (const u of [19.4, 27.2, 35]) slab(u - 0.35, u + 0.35, -4.35, -3.9, -1, 16.4, WHITE);

    // ---- the two drums: cream panels, a tall band of dark glass down the front, a round lip on top
    for (const [u, r] of [[-23, 5.8], [14, 5.4]]) {
      prism(fan(u, 0.6, r, 0, 345, 23), g - 1, g + 21.2, { wall: Wall.PLAIN, wc: PANEL, rc: CREAM, roof: Roof.FLAT });
      prism(sector(u, 0.6, r + 0.16, 228, 312, 8), g + 4.6, g + 19.8, { wall: Wall.RIBBON, wc: DARK, rc: DARK, floor: 3.9, roof: Roof.PLAIN, bright: true });
      prism(sector(u, 0.6, r + 0.16, 214, 326, 10), g - 1, g + 3.6, { wall: Wall.RIBBON, wc: DARK, rc: DARK, floor: 3.9, roof: Roof.PLAIN });
      for (const z of [4, 8, 12, 16]) prism(sector(u, 0.6, r + 0.22, 228, 312, 8), g + z + 0.5, g + z + 0.75, flat(0x8fa0ab, DARK, { airy: true }));
      for (const a of [228, 270, 312]) { const q = fan(u, 0.6, r + 0.25, a, a + 1, 1)[0]; box(...q, U, 0.35, 0.35, g + 4, g + 19.8, flat(a === 270 ? 0x8fa0ab : WHITE)); }
      for (const z of [3.8, 8, 12, 16, 19.8]) for (const [a, b] of [[168, 228], [312, 372]]) prism(ccw([...fan(u, 0.6, r + 0.1, a, b, 6), ...fan(u, 0.6, r - 0.3, a, b, 6).reverse()]), g + z, g + z + 0.16, flat(JOINT, JOINT, { airy: true }));
      prism(fan(u, 0.6, r + 0.35, 0, 345, 23), g + 21.2, g + 21.9, flat(WHITE, WHITE)); prism(fan(u, 0.6, r - 0.7, 0, 345, 23), g + 21.9, g + 22.05, flat(CREAM, CREAM));
      for (let a = 190; a <= 350; a += 20) { const q = fan(u, 0.6, r + 0.05, a, a + 1, 1)[0]; rod(q, g + 21.9, q, g + 22.9, 0.07, 0xcfd3d6); }
    }
    // the dark glass slots between the bay and the eastern drum
    prism(R(7.8, 9.4, -1.6, 2), g - 1, g + 16.6, { wall: Wall.RIBBON, wc: DARK, rc: CREAM, floor: 3.9, roof: Roof.FLAT });

    // ---- the bowed entrance bay: glass doors behind columns, the canopy with the name, a balcony, a bow of glass, cream panels
    const P0 = 1.5, BAY = (r: number) => sector(0, 0, r, 180, 360, 20);
    prism(R(-8.2, 8, -0.2, 10), g - 1, g + 17, { wall: Wall.PLAIN, wc: PANEL, rc: CREAM, roof: Roof.FLAT });
    prism(BAY(7), g - 1, g + P0 + 3.8, { wall: Wall.GLASS, wc: 0x3d4c58, rc: DARK, floor: 3.8, shop: true });
    prism(BAY(7.6), g + P0 + 3.6, g + P0 + 7.6, { wall: Wall.RIBBON, wc: DARK, rc: CREAM, floor: 3.7 });
    for (const a of [190, 217, 244, 296, 323, 350]) turn(...fan(0, 0, 8.9, a, a + 1, 1)[0], [[g + P0, 0.42], [g + P0 + 3.8, 0.42]], 0xf4f3ee);
    prism(BAY(9.7), g + P0 + 3.7, g + P0 + 5.1, flat(WHITE, CREAM, { bright: true })); prism(BAY(9.4), g + P0 + 3.45, g + P0 + 3.7, flat(0xf2e2b8, CREAM, { airy: true, neon: 0xffdf9e }));
    for (let a = 184; a <= 356; a += 9) { const q = fan(0, 0, 9.5, a, a + 1, 1)[0]; rod(q, g + P0 + 5.1, q, g + P0 + 6.1, 0.06, 0xdfe2e4); }
    for (let a = 184; a < 356; a += 9) rod(fan(0, 0, 9.5, a, a + 1, 1)[0], g + P0 + 6.1, fan(0, 0, 9.5, a + 9, a + 10, 1)[0], g + P0 + 6.1, 0.07, 0xdfe2e4);
    prism(BAY(9), g + P0 + 7.5, g + P0 + 9, flat(WHITE, CREAM, { bright: true }));
    prism(BAY(8.8), g + P0 + 9, g + P0 + 12.8, { wall: Wall.RIBBON, wc: DARK, rc: DARK, floor: 3.8, bright: true });
    for (let a = 195; a <= 345; a += 15) box(...fan(0, 0, 8.86, a, a + 1, 1)[0], U, 0.18, 0.18, g + P0 + 9, g + P0 + 12.8, flat(0x7f909c));
    prism(BAY(9.15), g + P0 + 12.8, g + 17.4, flat(PANEL, CREAM, { roof: Roof.FLAT, bright: true }));
    prism(BAY(9.3), g + P0 + 12.7, g + P0 + 13, flat(WHITE, WHITE, { airy: true })); prism(BAY(9.25), g + 16.2, g + 16.35, flat(JOINT, JOINT, { airy: true }));
    frame(-8, 8, -5, 10, 17.4);
    /** A line of letters on a board that runs along the front, `size` map pixels to a dot. */
    const name = (v: number, z: number, l: number, h: number, text: string, size: number, ink: number, back: number) => {
      const cell = size / PPM / U[0], rise = size / PPM / CP;
      box(...at(0, v), U, l, 0.5, g + z, g + z + h, flat(back, back, { bright: true, sign: { text, colours: [ink], cell, rise, left: (l - wide(text) * cell) / 2, up: (h - 5 * rise) / 2 } }));
    };
    name(-9.75, P0 + 3.75, 13.4, 1.45, "KEPEZ BELEDIYESI", 1, 0x8a6a14, 0xf4f1e6);
    // the name on the roof, gold on white, a round badge at each end
    name(1.4, 19.4, 18.4, 2.1, "KEPEZ BELEDIYESI", 1.5, 0x9a7214, 0xfdfdfb); name(1.6, 21.5, 7, 1.9, "T C", 1.5, 0x9a7214, 0xfdfdfb);
    for (const u of [-7.5, -2.5, 2.5, 7.5]) slab(u - 0.15, u + 0.15, 1.8, 2.1, 17.4, 19.6, 0x9aa0a4);
    for (const e of [-1, 1]) { const q = at(e * 10, 1.2); turn(...q, [[g + 19.6, 0.5], [g + 20.4, 0.95], [g + 21.2, 0.5]], 0xc23b32); turn(...q, [[g + 19.6, 0.52], [g + 20.1, 0.8]], 0x3f8a4c); }

    // ---- behind: white blocks with turquoise bands round the atrium, the stair towers, the steel escape stair
    const back = (p: P[], h: number, floors: number) => {
      prism(p, g - 1, g + h, { wall: Wall.SCHOOL, wc: 0xeceae4, rc: CREAM, floor: h / floors, roof: Roof.FLAT });
      for (let f = 1; f <= floors; f++) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (u[0] > 0.05) box((a[0] + b[0]) / 2 + u[1] * 0.08, (a[1] + b[1]) / 2 - u[0] * 0.08, u, l, 0.16, g + (f * h) / floors - 0.45, g + (f * h) / floors + (f === floors ? 0.75 : 0), flat(TEAL)); }
    };
    back(R(-37, -22.5, 18.8, 36), 18.6, 5); frame(-37, -22.5, 18.8, 36, 18.6);
    back(R(-22.6, -0.3, 23, 34.5), 16.4, 4);
    back(R(-0.5, 16.4, 23, 46), 19, 5); frame(-0.5, 16.4, 27, 46, 19);
    back(R(-0.4, 16.4, 45.8, 56.5), 17.2, 5); frame(-0.4, 16.4, 45.8, 56.5, 17.2);
    // the dark louvred plant room and ducts between the north-western block and the atrium
    slab(-31, -26, 22, 33, 18.6, 20.4, 0x6f5a58, 0x8a6f6c); slab(-21, -9.5, 24, 33, 16.4, 17.3, 0x8d979c, 0xaab0b2);
    for (let k = 0; k < 6; k++) slab(-20.4 + k * 1.8, -19.3 + k * 1.8, 24.5, 32.5, 17.3, 18.1, 0x4b5258, 0x656c72);
    for (const u of [-13.6, -11.4]) { rod(at(u, 14), g + 17.6, at(u, 33), g + 17.6, 0.45, 0xb9bfc2); for (let v = 16; v < 32; v += 5) slab(u - 0.3, u + 0.3, v, v + 0.6, 15.6, 17.4, 0x8d979c); }
    units(-35, 20.5, 4, 2.4, 18.6); units(2, 49, 4, 2.6, 17.2); units(10, 21, 2, 2.6, 19); slab(-6, -1, 26, 31, 16.4, 19.2, WHITE, CREAM);
    // the turquoise stair tower on the western flank, a strip of windows up it
    prism(fan(-30, 11, 3.9, 0, 340, 17), g - 1, g + 21.4, flat(TEAL, CREAM, { roof: Roof.FLAT })); prism(fan(-30, 11, 4.15, 0, 340, 17), g + 21.4, g + 22.1, flat(0xf2f1ec, 0xf2f1ec)); prism(fan(-30, 11, 3.3, 0, 340, 17), g + 22.1, g + 22.2, flat(CREAM, CREAM));
    for (let z = 2; z < 20; z += 3.6) prism(sector(-30, 11, 4.02, 232, 272, 4), g + z, g + z + 2.3, { wall: Wall.RIBBON, wc: DARK, rc: DARK, floor: 3.6, roof: Roof.PLAIN });
    // a second turquoise shaft on the eastern flank, and the grey steel stair beside it
    slab(16.2, 18, 41, 44.6, -1, 20.6, TEAL, CREAM);
    for (const [u, v] of [[16.7, 47.2], [19.6, 47.2], [19.6, 51.4], [16.7, 51.4]]) rod(at(u, v), g - 0.5, at(u, v), g + 21, 0.11, 0xaeb4b8);
    for (let f = 0; f < 11; f++) { const z = g + 1.9 * f + 1, a = at(19.6, f % 2 ? 51.4 : 47.2), b = at(19.6, f % 2 ? 47.2 : 51.4); rod(a, z, b, z + 1.9, 0.16, 0x9aa0a4); slab(16.7, 19.6, f % 2 ? 46.8 : 50.4, f % 2 ? 48.2 : 51.8, 1.9 * f + 2.8, 1.9 * f + 3, 0xc3c8c9); rod(a, z + 1.1, b, z + 3, 0.06, 0xc3c8c9); }

    // ---- the atrium's roof: a square pyramid of tinted panes, a web of white ribs over it
    const A0 = -6.8, A1 = 7.2, B0 = 9.8, B1 = 23.4, base = 17.1, rise = 4.6, mu = (A0 + A1) / 2, mv = (B0 + B1) / 2, hu = (A1 - A0) / 2, hv = (B1 - B0) / 2;
    slab(A0 - 1.4, A1 + 1.4, B0 - 0.4, B1 + 0.4, -1, 16.4, PANEL, CREAM, { roof: Roof.FLAT }); slab(A0, A1, B0, B1, 16.4, base, WHITE, CREAM);
    prism(R(A0, A1, B0, B1), g + base - 0.2, g + base, { wall: Wall.PLAIN, roof: Roof.PYRAMID, wc: WHITE, rc: 0x47657c, slope: rise / hv });
    const corner = (t: number, k: number): P => at(mu + (k === 1 || k === 2 ? 1 : -1) * hu * (1 - t), mv + (k > 1 ? 1 : -1) * hv * (1 - t));
    for (const t of [0, 0.24, 0.48, 0.72]) for (let k = 0; k < 4; k++) rod(corner(t, k), g + base + rise * t + 0.15, corner(t, (k + 1) % 4), g + base + rise * t + 0.15, 0.09, 0xf2f5f5);
    for (let k = 0; k < 4; k++) { rod(corner(0, k), g + base + 0.2, at(mu, mv), g + base + rise + 0.2, 0.13, 0xfafafa); const a = corner(0, k), b = corner(0, (k + 1) % 4); rod([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g + base + 0.2, at(mu, mv), g + base + rise + 0.2, 0.08, 0xf2f5f5); }
    turn(...at(mu, mv), [[g + base + rise, 0.35], [g + base + rise + 0.7, 0.1]], 0xfafafa);

    // ---- the eastern entrance: a low pavilion, turquoise tiles over its glass doors, a grey portal
    prism(R(35.3, 40.4, 0, 13), g - 1, g + 4.6, { wall: Wall.GLASS, wc: 0x3d4c58, rc: CREAM, floor: 3.4, shop: true });
    slab(35.2, 40.7, -0.3, 13.3, 4.6, 7.4, 0x3f919c, CREAM); slab(35.2, 40.9, -0.45, 13.45, 7.4, 7.9, WHITE, CREAM); slab(38.4, 41.3, 3.8, 9.2, -1, 8.8, 0x5d5f66, 0xd9dcdb); slab(41.3, 41.4, 4.8, 8.2, -0.6, 3.2, 0x2b3742);
    for (const v of [0.3, 12.7]) slab(40.2, 40.9, v - 0.35, v + 0.35, -1, 4.6, TEAL);

    // ---- the steps: rings of granite round the bay, a red-brown landing, rails on the flights
    for (let k = 0; k < 6; k++) prism(sector(0, 0, 20.6 - k * 1.7, 214 + k * 1.5, 308 - k, 22), g - 0.5, g + 0.25 * (k + 1), flat(k % 2 ? 0xd2c6b0 : 0xbfb29c, k % 2 ? 0xd8cdb8 : 0xc4b7a2));
    for (const a of [234, 262, 289]) { const p = fan(0, 0, 20.6, a, a + 1, 1)[0], q = fan(0, 0, 11.6, a, a + 1, 1)[0]; rod(p, g + 1.1, q, g + 2.6, 0.08, 0x4b5258); rod(p, g, p, g + 1.1, 0.09, 0x4b5258); rod(q, g + 1.4, q, g + 2.6, 0.09, 0x4b5258); }
    for (let k = 0; k < 7; k++) person(...at(-5 + k * 1.7, -12 - (k % 3) * 1.9), 1300 + k);

    // ---- the square: stepped octagons, planters and benches, masts, the flags, Ataturk in bronze
    for (const q of [[-860.2, 3504.6], [-832.4, 3489.8]] as P[]) { const z = heightAt(...q); for (let k = 0; k < 6; k++) turn(...q, [[z + k * 0.34, 2.9 - k * 0.45], [z + k * 0.34 + 0.34, 2.9 - k * 0.45]], k % 2 ? 0xe9e1c9 : 0xd8cfb4); turn(...q, [[z + 2, 0.4], [z + 2.7, 0.08]], 0xf4efdc); }
    for (const [a, b] of [[[-866, 3482], [-858, 3470]], [[-856, 3474], [-848, 3462]]] as [P, P][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m); box(...m, u, l * 0.75, 1.8, z, z + 0.55, flat(0xbfb6a4, 0xd9d2c2)); hedge([[m[0] - u[0] * l * 0.34, m[1] - u[1] * l * 0.34], [m[0] + u[0] * l * 0.34, m[1] + u[1] * l * 0.34]], 0.7, 1.5, 1310 + Math.round(a[0])); for (let k = 0; k < 4; k++) box(m[0] + u[0] * (k * 2.4 - 3.6) + 1.6, m[1] + u[1] * (k * 2.4 - 3.6) + 1.1, u, 1.6, 0.6, z, z + 0.5, flat(0x8a6242, 0xa87a52)); }
    // the palms: rows along the avenue, a grove at the square's southern end
    for (const [x, y] of [[-864.8, 3487.3], [-860, 3482.9], [-855.6, 3486.2], [-851, 3482.6], [-861.9, 3477.4], [-857.4, 3476.3], [-852.7, 3478.9], [-846.8, 3477.3], [-864.1, 3473.4], [-869.6, 3471.1], [-869.6, 3478.1], [-866.7, 3481.9], [-872.2, 3474], [-870, 3465.1], [-865.5, 3461.4], [-862.6, 3460.6], [-859, 3465], [-854.2, 3464], [-852.9, 3469.1], [-849.6, 3473.6], [-867, 3457.7], [-858.2, 3455.3], [-854.5, 3459.3], [-850.1, 3455], [-840.9, 3472.6]]) palm([x, y], 10.5 + ((x * 7 + y * 3) % 5 + 5) % 5 * 0.55);
    for (let k = 0; k < 9; k++) palm([-879.5 - k * 4.9, 3506 + k * 7.6], 10 + (k % 3));
    for (const u of [20.5, 28.5]) palm(at(u, -9), 9);
    for (let u = 21; u < 36; u += 3.1) bush(...at(u, -5.6), 0.9, 1320 + u);
    { const q: P = [-813, 3492], z = heightAt(...q); for (let k = 0; k < 3; k++) rod(q, z + k * 5.4, q, z + (k + 1) * 5.4, 0.24 - k * 0.05, 0xc9ced0); for (let k = 0; k < 8; k++) box(q[0] + (k % 2 ? 0.5 : -0.5), q[1], [1, 0], 0.7, 0.4, z + 7 + k * 1.25, z + 7.4 + k * 1.25, flat(0x8d979c, 0xc3c8c9, { neon: 0xf4f8ff })); }
    flags([at(-27, -11), at(-19, -13)], 4, [0xf4f4f0, 0xf4f4f0, 0xf4f4f0]);
    { const q: P = [-866, 3497], z = heightAt(...q); box(...q, U, 3, 3, z, z + 0.6, flat(0xb9b2a4, 0xd9d2c2)); box(...q, U, 1.5, 1.5, z + 0.6, z + 2.8, flat(0xd9d2c2)); turn(...q, [[z + 2.8, 0.45], [z + 3.6, 0.36], [z + 4.3, 0.5], [z + 4.7, 0.22], [z + 4.9, 0.3], [z + 5.3, 0.08]], 0x9a7a3a); }
    crowd(ccw([[-866, 3500], [-844, 3512], [-822, 3494], [-840, 3472], [-860, 3485]]), 34, 1330);

    // ---- the Haci Adil Bey fountain house: white marble with pointed niches under a broad grey roof on green struts
    { const q: P = [-835.6, 3453.6], z = heightAt(...q), u: P = [0.99, -0.14], n: P = [0.14, 0.99], p = (a: number, b: number): P => [q[0] + u[0] * a + n[0] * b, q[1] + u[1] * a + n[1] * b];
      for (let k = 0; k < 3; k++) box(...q, u, 8.4 - k * 1.1, 8.4 - k * 1.1, z - 0.4, z + 0.3 * (k + 1), flat(k % 2 ? 0xd9d8d4 : 0xecebe6));
      box(...q, u, 4.4, 4.4, z + 0.9, z + 7.4, flat(0xfaf8f2, 0xfaf8f2, { bright: true })); box(...q, u, 4.8, 4.8, z + 6.9, z + 7.4, flat(0xfdfcf8, 0xfdfcf8, { bright: true })); box(...q, u, 4.8, 4.8, z + 0.9, z + 1.6, flat(0xdedcd6));
      for (const [a, b, w] of [[0, -2.22, u], [2.22, 0, n]] as [number, number, P][]) { const c = p(a, b); for (const [l, z0, z1, k] of [[2.2, 1.6, 4, 0xaeb6c0], [2.2, 4, 4.7, GOLD], [1.5, 4.7, 5.2, GOLD], [0.7, 5.2, 5.6, GOLD], [3, 5.9, 6.6, 0x3f6a52]]) box(...c, w, l, 0.14, z + z0, z + z1, flat(k, k, { bright: true })); }
      prism(ccw([p(-3.3, -3.3), p(3.3, -3.3), p(3.3, 3.3), p(-3.3, 3.3)]), z + 7.4, z + 7.7, { roof: Roof.HIP, slope: 0.36, wc: 0x4f7a5c, rc: 0x9aa3a8, airy: true });
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod(p(a * 2.25, b * 2.25), z + 5.4, p(a * 3, b * 3), z + 7.4, 0.11, 0x3f8a5c);
      spire(...q, z + 8.9, z + 9.3, 0.2, GOLD, GOLD, 5);
      for (const [a, b] of [[-7.5, -1], [7.5, -1], [-6, -9], [6.5, 8]]) for (let k = 0; k < 7; k++) bush(...p(a + Math.cos(k * 0.9) * 1.7, b + Math.sin(k * 0.9) * 1.7), 0.5, 1340 + k + a);
    }

    // ---- the low office by the eastern lawn, the glass shelter in the car park, the recycling stand and the barrier at the western gate
    prism(ccw([[-795.5, 3492], [-789, 3488], [-782, 3500.5], [-788.5, 3504.5]]), g - 1, g + 3.6, { wall: Wall.GLASS, wc: 0x5d6b73, rc: CREAM, floor: 3.2 }); prism(ccw([[-796.3, 3491.7], [-789, 3487.3], [-781.2, 3500.8], [-788.7, 3505.3]]), g + 3.6, g + 4.3, flat(0x3f919c, CREAM, { roof: Roof.FLAT }));
    canopy(ccw([[-777.5, 3515], [-771, 3511.5], [-764.5, 3524], [-771, 3527.5]]), 3.2, 0x5fa9ac, { roof: Roof.GLASSHOUSE });
    { const q: P = [-895, 3522], z = heightAt(...q); box(...q, [0.6, 0.8], 7, 2.2, z, z + 2.4, flat(0x3f9ac0, 0x5fb4d4)); box(...q, [0.6, 0.8], 7.1, 2.3, z + 0.2, z + 1.2, flat(0xe9ebea, 0x5fb4d4, { airy: true })); }
    for (let k = 0; k < 6; k++) box(-890 + k * 1.3, 3512 + k * 1.7, [0.6, 0.8], 1.6, 0.18, g + 1, g + 1.2, flat(k % 2 ? 0xd8382c : 0xf4f4f0, undefined, { airy: true }));
    for (const [x, y, k] of [[-806, 3571, 1], [-803, 3575.5, 2], [-800, 3580, 3], [-785, 3533, 4], [-821, 3614, 5]]) car(x, y, [0.55, -0.83], 1350 + k);
  },
};
