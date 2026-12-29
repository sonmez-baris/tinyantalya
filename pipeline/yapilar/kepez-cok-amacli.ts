// Kepez's multi-purpose sports hall in Mehmet Akif Ersoy: three barrel vaults of blue sheet standing at different heights on cream
// walls with white pilasters, their ends in white arched frames with brown louvres; low blue-grey roofs between them, a cream
// stair block, the car park and the open court beside it, an iron fence on a low wall round the plot.
// Measured on OpenStreetMap, satellite pictures of 2026 and Street View of March and September 2024.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { vault } from "../grid.ts";

/** The northern hall's western corner, the direction to the north-east and to the south-east. Everything is (u, v) in these. */
const O: P = [-1163.9, 4412.9], U: P = [0.8, 0.6], V: P = [0.6, -0.8];
const at = (u: number, v: number): P => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const ZONE = ccw([[-1224, 4361], [-1190, 4338], [-1164, 4347], [-1158, 4357], [-1146, 4370.5], [-1122, 4399], [-1121, 4409], [-1141, 4444], [-1152, 4452], [-1162, 4442], [-1166, 4431], [-1186, 4429], [-1189, 4416], [-1190, 4405], [-1199, 4398], [-1214, 4382]]);
const BLUE = 0x3c72bd, FRAME = 0xf4f3ef, CREAM = 0xe9cf93, PALE = 0xefdcae, LOUVRE = 0x8a5640, SHEET = 0x93a0b4;

export const kepezCokAmacli: Resort = {
  name: "Kepez Cok Amacli Spor Salonu", zone: ZONE,
  decks: [{ p: R(-36, 26, -18, 50), out: 4 }],
  courts: [{ kind: "tennis", at: [-1205.5, 4372.5], u: [0.48, 0.877], l: 36, w: 17 }],
  lots: [
    { l: [[-1190, 4374], [-1176, 4346]], full: 0.45 }, { l: [[-1181, 4381], [-1167, 4352]], full: 0.55 }, { l: [[-1146.5, 4437], [-1127, 4407]], full: 0.9 },
    { l: [[-1163, 4440], [-1153, 4448]], full: 0.8 },
  ],
  lamps: [[[-1191, 4340], [-1220, 4362], [-1201, 4395]], [[-1150, 4446], [-1124, 4406]], [[-1183, 4384], [-1166, 4350]], [[-1158, 4356], [-1128, 4398]], [[-1186, 4394], [-1196, 4400]]],
  tree: (x, y, _r, k) => ((x + 1163.9) * 0.6 - (y - 4412.9) * 0.8 > -18 && (x + 1163.9) * 0.8 + (y - 4412.9) * 0.6 > -36 && x < -1128 ? null : k < 0.3 ? "cypress" : "leaf"),

  ground({ paint, way }) {
    paint(ZONE, C.PARKING);
    paint(R(-36, 25, -17, 51), C.PAVERS);
    paint(ccw([[-1193, 4383], [-1186, 4386], [-1194, 4398], [-1199, 4396]]), C.LAWN);
    way([[-1189, 4340], [-1175, 4370], [-1185, 4388]], 4, C.ASPHALT); way([[-1122.5, 4400], [-1150, 4446]], 3, C.ASPHALT);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, bush, car } = s, g = heightAt(...at(5, 15));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** White pilasters standing against a wall from p to q. */
    const piers = (p: P, q: P, h: number, step = 4.4) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.round(l / step); for (let k = 0; k <= n; k++) { const t = (k / n) * l; box(p[0] + u[0] * t + u[1] * 0.3, p[1] + u[1] * t - u[0] * 0.3, u, 0.7, 0.6, g - 1, g + h, flat(FRAME)); } };
    /** A hall under a barrel of blue sheet: `eaves` high on its long sides, `rise` above that at the crown; the barrel runs along v if `alongV`. */
    const barrel = (u0: number, u1: number, v0: number, v1: number, eaves: number, rise: number, alongV: boolean) => {
      const half = (alongV ? u1 - u0 : v1 - v0) / 2, plan = R(u0, u1, v0, v1);
      prism(plan, g - 1.5, g + eaves, { wall: Wall.PLAIN, wc: CREAM, rc: BLUE, roof: Roof.VAULT, slope: rise / half });
      const top = vault(plan, g + eaves, rise / half);
      for (const e of alongV ? [v0, v1] : [u0, u1]) {
        const p = (t: number): P => (alongV ? at(u0 + t * half * 2, e) : at(e, v0 + t * half * 2)), z = (t: number) => top(...(alongV ? at(u0 + 0.01 + t * (half * 2 - 0.02), e) : at(e, v0 + 0.01 + t * (half * 2 - 0.02))));
        // the arched white frame at this end
        for (let k = 0; k < 14; k++) rod(p(k / 14), z(k / 14) + 0.15, p((k + 1) / 14), z((k + 1) / 14) + 0.15, 0.5, FRAME);
        for (const t of [0, 1]) rod(p(t), g - 1, p(t), g + eaves + 0.2, 0.5, FRAME);
      }
    };
    /** Brown louvres over the upper part of a barrel's end that one sees, from p to q under an arch of this height. */
    const louvres = (p: P, q: P, eaves: number, rise: number, out: number) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], m: P = [(p[0] + q[0]) / 2 + u[1] * out, (p[1] + q[1]) / 2 - u[0] * out];
      for (let z = eaves - 3; z < eaves + rise - 0.9; z += 0.75) { const w = l * (z < eaves ? 0.86 : 0.86 * Math.sqrt(Math.max(0, 1 - ((z - eaves + 0.6) / rise) ** 2))); box(...m, u, w, 0.14, g + z, g + z + 0.45, flat(LOUVRE, LOUVRE, { airy: true })); }
      for (const t of [-0.25, 0.25]) box(m[0] + u[0] * l * t + u[1] * 0.1, m[1] + u[1] * l * t - u[0] * 0.1, u, 0.22, 0.16, g + eaves - 3, g + eaves + rise * 0.6, flat(FRAME, FRAME, { airy: true }));
    };

    // ---- the great hall at the north-east, the western hall across it, the southern hall
    barrel(0, 23, 0, 36, 9, 4, true); piers(at(0, 36), at(23, 36), 9, 5.6); louvres(at(0, 36), at(23, 36), 9, 4, 0.25);
    piers(at(0, 14), at(0, 36), 8.8);
    barrel(-33, -10, -4.6, 12.5, 7.6, 3.6, false); piers(at(-33, 12.5), at(-10, 12.5), 7.6, 4.6); louvres(at(-10, 12.5), at(-10, -4.6), 7.6, 3.6, -0.25);
    piers(at(-33, -4.6), at(-33, 12.5), 7.6);
    barrel(-28, -9, 24, 48.5, 8, 3.6, true); piers(at(-28, 24), at(-28, 48.5), 8); piers(at(-28, 48.5), at(-9, 48.5), 8); louvres(at(-28, 48.5), at(-9, 48.5), 8, 3.6, 0.25);
    // ---- between them: the cream block of three floors, the low blue-grey roofs, skylights in a row
    const block = (p: P[], h: number, wc = PALE) => { prism(p, g - 1.5, g + h, { wall: Wall.SCHOOL, wc, rc: SHEET, floor: h / 3, roof: Roof.FLAT }); };
    block(R(-10.5, 0, -15.5, -3), 11.2); prism(R(-10, -0.5, -15, -4), g + 11.2, g + 11.6, flat(SHEET, SHEET, { roof: Roof.METAL }));
    prism(R(-10, 0, -4, 12.5), g - 1.5, g + 9.4, { wall: Wall.PLAIN, wc: CREAM, rc: SHEET, roof: Roof.METAL });
    prism(R(-22, 0, 12.5, 23), g - 1.5, g + 7.4, { wall: Wall.PLAIN, wc: CREAM, rc: SHEET, roof: Roof.METAL });
    prism(R(-9, 0, 23, 45), g - 1.5, g + 8.6, { wall: Wall.SCHOOL, wc: PALE, rc: SHEET, floor: 2.9, roof: Roof.METAL });
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) box(...at(-7.4 + k * 2.3, 24.4 + j * 2.2), U, 1.8, 1.7, g + 8.6, g + 9.2, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.5, wc: 0xf6f7f5, rc: 0xf0f3f2 });
    // the doors towards the car park under a flat hood, a glazed link by the western hall
    prism(R(-22, -10.5, 16, 21), g - 1.5, g + 4, { wall: Wall.GLASS, wc: 0x4b6270, rc: 0xd9d6cc, floor: 3.4, roof: Roof.FLAT }); box(...at(-23.5, 18.5), U, 3, 6, g + 3.2, g + 3.6, flat(FRAME, FRAME)); box(...at(-22.2, 18.5), U, 0.3, 5, g + 3, g + 3.2, flat(0xfff1c4, 0xfff1c4, { airy: true, neon: 0xffdf9e }));
    // the silver air ducts climbing the great hall's far end, and on the roofs
    for (const u of [6, 8.4]) { rod(at(u, -0.6), g + 2, at(u, -0.6), g + 13.4, 0.55, 0xc9ced3); rod(at(u, -0.6), g + 13.4, at(u, 2), g + 13.8, 0.55, 0xc9ced3); }
    for (const [u, v] of [[-4, 4], [-14, 16], [-5, 40]]) turn(...at(u, v), [[g + 7, 0.45], [g + 10.4, 0.45], [g + 10.8, 0.7], [g + 11, 0.1]], 0xc9ced3);

    // ---- the iron fence on its low wall along the streets, a signboard, bushes at the doors
    const line: P[] = [[-1190.5, 4339], [-1223, 4361], [-1213.5, 4381], [-1199, 4397]], east: P[] = [[-1141, 4443], [-1122, 4409], [-1123, 4400], [-1146, 4371]];
    for (const l of [line, east]) for (let i = 0; i + 1 < l.length; i++) {
      const p = l[i], q = l[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
      for (let t = 0; t < d; t += 3) { const n = Math.min(3, d - t), x = p[0] + u[0] * (t + n / 2), y = p[1] + u[1] * (t + n / 2), z = heightAt(x, y); box(x, y, u, n + 0.05, 0.4, z - 0.8, z + 0.9, flat(0xd8cbb0)); rod([p[0] + u[0] * t, p[1] + u[1] * t], z + 0.9, [p[0] + u[0] * t, p[1] + u[1] * t], z + 2.4, 0.08, 0x33383d); rod([p[0] + u[0] * t, p[1] + u[1] * t], z + 2.2, [p[0] + u[0] * (t + n), p[1] + u[1] * (t + n)], z + 2.2, 0.07, 0x33383d); }
    }
    for (let k = 0; k < 6; k++) bush(...at(-24.5, 14 + k * 1.7), 0.7, 4900 + k);
    car(-1131, 4398, [0.6, -0.8], 4901); car(-1136.5, 4392, [0.6, -0.8], 4902);
  },
};
