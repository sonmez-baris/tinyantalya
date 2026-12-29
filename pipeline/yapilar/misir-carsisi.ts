// Kepez's Mısır Çarşısı beside the town hall: a long two-storey market of sand-coloured stone in the Seljuk manner under three long
// brown gables; at the ends tall framed portals with pointed arches and red hoods, round-headed windows above, shops under red-brown
// eaves below; the İş Bankası house before the western end, a kumru stand under red umbrellas, a seated bronze, car parks.
// Measured on OpenStreetMap, satellite pictures of 2026, Street View of September 2024 and the municipality's photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { inside } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The market's western corner, its long direction (to the north-east) and across it (to the south-east). */
const O: P = [-798.6, 3416.8], U: P = [0.825, 0.566], V: P = [0.566, -0.825];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const ZONE = ccw([[-834, 3401], [-796, 3457], [-783, 3478], [-772, 3496], [-770.2, 3488.8], [-748.6, 3460.2], [-732, 3466], [-728, 3452], [-712.5, 3433], [-704.5, 3422], [-716, 3410], [-769, 3373], [-792, 3348], [-797, 3345]]);
const STONE = 0xdcbf97, FRAME = 0xe8d4b0, DEEP = 0xb99a72, TILE = 0x825c55, HOOD = 0x9a4034, PANE = 0x2e3d4a, EAVE = 0x8c4a3a;

/** A wall that one sees: its direction, a point t metres along it and `o` out from it, panels and arched openings against it. */
interface Front {
  u: P; to(t: number, o?: number): P;
  panel(t: number, w: number, z0: number, z1: number, o: number, c: number, extra?: Partial<Prism>): void;
  /** An opening `w` wide in a pale moulding: straight up to `spring`, above it a round or a pointed arch of this rise. */
  arch(t: number, w: number, sill: number, spring: number, rise: number, pointed: boolean, lit: boolean, o?: number): void;
}

export const misirCarsisi: Resort = {
  name: "Misir Carsisi", zone: ZONE,
  decks: [{ p: R(-20, 82, -16, 52), out: 4 }],
  lots: [
    { l: [[-793, 3447], [-776, 3473]], full: 0.55 }, { l: [[-782, 3441], [-766, 3466]], full: 0.45 }, { l: [[-772, 3434], [-758, 3456]], full: 0.6 },
    { l: [at(10, 52), at(46, 52)], full: 0.9 }, { l: [at(54, 52), at(78, 52)], full: 0.8 }, { l: [[-823, 3391], [-801, 3357]], full: 0.95 },
  ],
  lamps: [[[-828, 3401], [-796, 3450]], [at(0, 56), at(76, 56)], [at(2, 49.5), at(34, 49.5)], [at(46, 49.5), at(78, 49.5)], [at(-18, -2), at(-18, 30)], [at(-3, 3), at(-3, 17)], [at(-3, 29), at(-3, 41)]],
  tree(x, y, _r, k) { return inside(R(-2, 81, -2, 48), x, y) || inside(R(-17, -2, 33, 49), x, y) || inside(R(-13, 4, -15, -2), x, y) ? null : k < 0.2 ? "cypress" : "leaf"; },

  ground({ paint, way }) {
    paint(ZONE, C.PARKING);
    paint(R(-19, 80, -3, 49), C.PAVERS); paint(R(-21, 0, -16, 40), C.PLAZA);
    // the sidewalk along the avenue, the drive between the two car parks
    way([[-829, 3398], [-797, 3349]], 4, C.PAVERS); way([at(-18, 57), at(80, 57)], 5, C.ASPHALT); way([[-816, 3420], [-788, 3462], [-778, 3479]], 5, C.ASPHALT);
    paint(ccw([at(-19, -3), at(-14, -3), at(-14, 8), at(-19, 8)]), C.LAWN); paint(ccw([at(-19, 27), at(-15, 27), at(-15, 33), at(-19, 33)]), C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, car, crowd, bush, parasol, palm, flags } = s, g = heightAt(...at(30, 20));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** The wall running right from p to q. */
    const wall = (p: P, q: P): Front => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], to = (t: number, o = 0): P => [p[0] + u[0] * t + u[1] * o, p[1] + u[1] * t - u[0] * o];
      const panel: Front["panel"] = (t, w, z0, z1, o, c, extra = {}) => box(...to(t, o), u, w, 0.14, g + z0, g + z1, flat(c, c, { airy: true, ...extra }));
      const arch: Front["arch"] = (t, w, sill, spring, rise, pointed, lit, o = 0.14) => {
        const glow = lit ? { neon: 0xffcf8a } : {};
        panel(t, w + 0.5, sill - 0.25, spring, o, FRAME); panel(t, w, sill, spring, o + 0.1, PANE, glow);
        for (let k = 0; k < 6; k++) { const f = (k + 0.5) / 6, half = pointed ? (1 - f) ** 0.62 : Math.sqrt(1 - f * f), z = spring + (rise * k) / 6; panel(t, w * half + 0.5, z, z + rise / 6 + 0.25, o, FRAME); if (w * half > 0.3) panel(t, w * half, z, z + rise / 6 + 0.01, o + 0.1, PANE, glow); }
        panel(t, 0.12, sill, spring + rise * 0.85, o + 0.2, FRAME); panel(t, w, spring - 0.06, spring + 0.08, o + 0.2, FRAME);
      };
      return { u, to, panel, arch };
    };

    // ---- the walls under three gables, the middle one broadest, the eastern one lower
    const body = R(0, 79, 0, 46);
    prism(body, g - 1.5, g + 8, flat(STONE, TILE, { roof: Roof.FLAT }));
    const gable = (v0: number, v1: number, eaves: number, rise: number) => {
      const mid = (v0 + v1) / 2, k = rise / ((v1 - v0) / 2);
      for (const [a, b, sign, edge] of [[v0, mid, 1, v0], [mid, v1, -1, v1]] as [number, number, number, number][]) { const q = at(0, edge); prism(R(0.3, 78.7, a, b), g + eaves - 0.3, g + eaves + rise + 0.2, { wall: Wall.PLAIN, wc: STONE, rc: TILE, roof: Roof.SEAM, plane: [V[0] * k * sign, V[1] * k * sign, g + eaves - (V[0] * q[0] + V[1] * q[1]) * k * sign] }); }
      rod(at(0.3, mid), g + eaves + rise + 0.15, at(78.7, mid), g + eaves + rise + 0.15, 0.18, 0x66453e);
    };
    gable(0.4, 15, 8.4, 2.4); gable(15, 34, 8.4, 3); gable(34, 45.6, 8.2, 2);
    for (let k = 0; k < 12; k++) for (const [v, z] of [[15, 9], [34, 8.8]]) box(...at(4 + k * 6.4, v), U, 1, 1, g + z - 0.4, g + z + 0.5, flat(0xd9d6cf));
    for (const [u, v] of [[50, 19], [46, 30], [56, 24]]) box(...at(u, v), U, 3.6, 2.8, g + 9.4, g + 11.8, flat(0xb9bcbc, 0xd4d6d4));
    // parapets round the ends and the sides one sees
    for (const [v0, v1] of [[0, 46]]) for (const u of [0, 79]) box(...at(u, (v0 + v1) / 2), V, v1 - v0, 0.6, g + 7.6, g + 9, flat(FRAME, FRAME));
    box(...at(39.5, 46), U, 79, 0.5, g + 7.6, g + 8.7, flat(FRAME, FRAME));

    // ---- the western end: the tall framed portal with its pointed arch and red hood, round windows, shops under awnings
    const end = wall(at(0, 0), at(0, 46));
    const portal = (t: number) => {
      box(...end.to(t, 0.45), end.u, 9.6, 1.1, g - 1, g + 14.6, flat(FRAME, FRAME)); end.panel(t, 8, 0.2, 13.6, 1.02, DEEP); end.panel(t, 7.2, 0.2, 13, 1.06, STONE); end.panel(t, 1.2, 11.6, 12.4, 1.12, PANE);
      end.arch(t, 5.2, 4.4, 6.2, 3.4, true, true, 1.12); end.panel(t, 5.4, -0.5, 4.2, 1.14, 0x5a2e2a); end.panel(t, 3, -0.5, 3, 1.24, PANE, { neon: 0xffcf8a });
      prism(ccw([end.to(t - 3.2, 0.9), end.to(t + 3.2, 0.9), end.to(t + 3.2, 3.6), end.to(t - 3.2, 3.6)]), g + 4.1, g + 4.3, { wall: Wall.PLAIN, wc: HOOD, rc: HOOD, roof: Roof.VAULT, slope: 0.55 });
    };
    portal(23);
    for (const t of [5.5, 12.5, 33.5, 40.5]) end.arch(t, 3.2, 5, 6.2, 1.5, false, t === 12.5);
    for (const t of [2.2, 43.8]) { box(...end.to(t, 0.3), end.u, 4, 0.6, g - 1, g + 10, flat(FRAME, FRAME)); end.panel(t, 2.2, 4.8, 8.4, 0.66, DEEP); }
    /** Shop fronts side by side under a tiled eave, a signboard over each. */
    const shops = (w: Front, from: number, to: number) => {
      const n = Math.max(1, Math.round((to - from) / 4.4)), bay = (to - from) / n;
      for (let k = 0; k < n; k++) { const t = from + bay * (k + 0.5); w.panel(t, bay - 0.7, -0.5, 2.8, 0.12, PANE, k % 3 !== 1 ? { neon: 0xffd48a } : {}); w.panel(t, bay - 0.6, 2.8, 3.5, 0.2, [0x2b4f8a, 0xf2f0e8, 0x8a2f2a, 0x2f2f33][(k * 3 + 1) % 4]); w.panel(t, 0.12, -0.5, 2.8, 0.2, FRAME); }
      prism(ccw([w.to(from, 0), w.to(to, 0), w.to(to, 2.2), w.to(from, 2.2)]), g + 3.6, g + 3.9, { wall: Wall.PLAIN, wc: EAVE, rc: EAVE, roof: Roof.HIP, slope: 0.4, airy: true });
      for (let t = from + 0.2; t <= to; t += bay) rod(w.to(t, 2), g - 0.3, w.to(t, 2), g + 3.6, 0.08, 0xd9d6cf);
    };
    shops(end, 4.5, 17.6); shops(end, 28.4, 42);

    // ---- the long side to the south-east: a smaller portal in the middle, round windows along, shops all the way
    const long = wall(at(0, 46), at(79, 46));
    for (let t = 4.5; t < 77; t += 6.4) if (Math.abs(t - 39.5) > 5) long.arch(t, 2.6, 4.9, 6, 1.3, false, Math.round(t) % 4 === 0);
    box(...long.to(39.5, 0.4), long.u, 7.6, 1, g - 1, g + 11.6, flat(FRAME, FRAME)); long.panel(39.5, 6.2, 0.2, 10.8, 0.95, STONE); long.arch(39.5, 4, 4.4, 5.8, 2.8, true, true, 1);
    long.panel(39.5, 3.6, -0.5, 3.6, 1.05, PANE, { neon: 0xffcf8a }); prism(ccw([long.to(37, 0.8), long.to(42, 0.8), long.to(42, 3), long.to(37, 3)]), g + 3.9, g + 4.1, { wall: Wall.PLAIN, wc: HOOD, rc: HOOD, roof: Roof.VAULT, slope: 0.55 });
    shops(long, 1, 35); shops(long, 44, 78);

    // ---- the İş Bankası house before the western end: two floors of round windows, its name in bronze letters
    const bank = R(-16, -3, 36, 50);
    prism(bank, g - 1.5, g + 9.6, flat(0xe2cfae, 0xc9b79a, { roof: Roof.FLAT })); prism(R(-16.3, -2.7, 35.7, 50.3), g + 8.2, g + 8.6, flat(FRAME, FRAME, { airy: true }));
    const front = wall(at(-16, 36), at(-16, 50)), flank = wall(at(-16, 50), at(-3, 50));
    for (const w of [front, flank]) for (const t of [2, 5.3, 8.6, 11.9]) { w.arch(t, 1.9, 4.7, 6, 0.95, false, t === 5.3); w.arch(t, 2, 0.6, 2.2, 1, false, true); }
    { const size = 0.85, cell = size / PPM / front.u[0], rise = size / PPM / CP, text = "IS BANKASI", l = 13; box(...front.to(7, 0.35), front.u, l, 0.3, g + 7.7, g + 7.7 + 6 * rise, flat(0xe2cfae, 0xc9b79a, { bright: true, sign: { text, colours: [0x6b4a22], cell, rise, left: (l - wide(text) * cell) / 2, up: 0.5 * rise } })); }
    flags([at(-9, 40), at(-9, 46)], 2, [0xf4f4f0, 0x2f5f9e]);

    // ---- the kumru stand under its red umbrellas, the seated bronze, palms, planters and people in the little square
    { const q = at(-4, -9), z = heightAt(...q); box(...q, U, 15, 8, z - 0.5, z + 3.2, { wall: Wall.GLASS, wc: 0x4a2f28, rc: 0x5a3a30, floor: 3.2 }); box(...q, U, 16, 9, z + 3.2, z + 3.7, flat(0x4f342c, 0xc9c4b8)); const b = at(-12, -9); box(...b, V, 8, 0.3, z + 3.7, z + 5.4, flat(0x3f251e, 0x3f251e, { bright: true, sign: { text: "KUMRU", colours: [0xf7eed8], cell: 0.3, rise: 0.27, left: 0.7, up: 0.18 } })); }
    for (const [u, v] of [[-13, -4], [-10, -2.5], [-7, -3.2], [-13.5, 1]]) parasol(at(u, v), 0xb0302a, 1.7);
    { const q = at(-15, 17), z = heightAt(...q); box(...q, U, 2.6, 2.6, z, z + 0.7, flat(0xbfb3a0, 0xd9cfbd)); turn(...q, [[z + 0.7, 0.9], [z + 1.3, 0.75], [z + 2, 0.4], [z + 2.3, 0.5], [z + 2.7, 0.3], [z + 2.9, 0.08]], 0x4f4a3e); }
    for (const [u, v] of [[-8, 6], [-17, 12], [-17, 30], [-9, 31]]) palm(at(u, v), 7);
    for (let k = 0; k < 6; k++) bush(...at(-17.5, 3 + k * 1.6 + (k > 2 ? 16 : 0)), 0.8, 5100 + k);
    crowd(R(-14, -2, 10, 32), 18, 5110); crowd(R(4, 40, 48.5, 50.5), 9, 5111);
    car(-808, 3424, [0.55, 0.83], 5120);
  },
};
