// Kepez Belediyesi's health centre on 2202 Sokak, north of Mısır Çarşısı: four storeys in white tile framed in turquoise, the western
// corner hollowed into a tall portal on one turquoise pier, a bowed bay of dark glass, a floor of louvres under the parapet, the
// turquoise blade with the emblem and the name down it, a brown flat roof full of plant; its car parks and the wall to the street.
// Measured on satellite pictures of 2026 and Street View of July 2020 and September 2024.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { walk } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

/** The western corner, along the north-western side (to the north-east) and along the south-western one (to the south-south-east). */
const O: P = [-761.4, 3495], A: P = [0.846, 0.533], B: P = [0.536, -0.844];
const at = (a: number, b: number): P => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
const R = (a0: number, a1: number, b0: number, b1: number): P[] => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);

const ZONE = ccw([[-772, 3496], [-770.2, 3488.8], [-748.6, 3460.2], [-732, 3466], [-729, 3468.5], [-715, 3480.2], [-743.8, 3527], [-742, 3538], [-752, 3527]]);
const WHITE = 0xecece6, TEAL = 0x3fa6b2, DEEP = 0x2d8f9c, GREY = 0x666c73, GLASS = 0x2a3644, ROOF = 0x8f6a5e, LOUVRE = 0x9ea4a8;

export const kepezSaglikMerkezi: Resort = {
  name: "Kepez Belediyesi Saglik Merkezi", zone: ZONE,

  ground({ paint, way }) {
    paint(ZONE, C.ASPHALT);
    paint(R(-2.5, 24.5, -2.5, 27.5), C.PLAZA);
    paint(ccw([[-732, 3466.2], [-729, 3468.7], [-715.5, 3480.3], [-726, 3498], [-736, 3482]]), C.PAVERS);
    for (let k = 0; k < 6; k++) way([at(25.5, 1 + k * 2.6), at(29.5, 1 + k * 2.6)], 0.18, C.LINE);
    for (let k = 0; k < 7; k++) way([at(2 + k * 2.6, -8), at(2 + k * 2.6, -3.5)], 0.18, C.LINE);
  },

  shapes(s) {
    const { add, box, prism, turn, rod, rail, car, heightAt, person, bush } = s, g = heightAt(...at(11, 12));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A plate on the south-western face (`side` 0, metres along b) or the south-eastern one (1, along a), `out` metres proud. */
    const plate = (side: number, t: number, w: number, z0: number, z1: number, c: number, out = 0.1, o: Partial<Prism> = {}) => { const q = side ? at(t, 25 + out) : at(-out, t); box(q[0], q[1], side ? A : B, w, 0.14, g + z0, g + z1, flat(c, c, { airy: true, ...o })); };
    /** Dark panes a storey high, a few lit. */
    const pane = (side: number, t: number, w: number, z0: number, z1: number, out: number, k: number) => plate(side, t, w, z0, z1, GLASS, out, { neon: k % 4 === 1 ? 0xffd48a : undefined });
    const FLOORS = [4.3, 7.7, 11.1];

    // ---- the body with the hollow at its western corner, the loggia's ceiling carried over it
    const body = ccw([at(7.5, 0), at(22.1, 0), at(22.1, 25), at(0, 25), at(0, 10), at(7.5, 10)]);
    prism(body, g - 1, g + 17, flat(WHITE, ROOF));
    prism(R(0, 7.5, 0, 10), g + 13.8, g + 17, flat(WHITE, ROOF));
    for (let i = 0; i < 4; i++) { const [a, b] = [R(0, 22.1, 0, 25)[i], R(0, 22.1, 0, 25)[(i + 1) % 4]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2 - u[1] * 0.2, (a[1] + b[1]) / 2 + u[0] * 0.2, u, l, 0.4, g + 17, g + 17.6, flat(WHITE, 0xf8f8f4)); }
    // the louvred top floor between its two turquoise bands, on both faces one sees
    for (const [side, l] of [[0, 25], [1, 22.1]]) {
      plate(side, l / 2, l, 13.6, 14.4, TEAL, 0.2); plate(side, l / 2, l, 16.4, 17.05, TEAL, 0.2);
      plate(side, l / 2, l - 1, 14.5, 16.3, LOUVRE, 0.12);
      for (let t = 1; t < l - 0.5; t += 0.9) plate(side, t, 0.18, 14.5, 16.3, WHITE, 0.2);
    }
    // the portal's pier, standing free at the corner, and the walls of the hollow with their windows
    box(...at(0.7, 0.7), A, 1.7, 1.7, g - 1, g + 17.6, flat(TEAL, DEEP));
    box(...at(7.4, 5), B, 9.6, 0.12, g + 3.2, g + 4, flat(DEEP, DEEP, { airy: true }));
    for (const [k, b] of [2.2, 5, 7.8].entries()) { for (const z of [0.4, ...FLOORS.slice(0, 3)]) box(...at(7.38, b), B, 2, 0.12, g + z + 0.5, g + z + 2.4, flat(GLASS, GLASS, { airy: true, neon: (k + z) % 3 < 1 ? 0xffd48a : undefined })); }
    for (let k = 0; k < 4; k++) box(...at(3.8, 0.8 + k * 0.6), A, 6, 0.6, g - 1, g + 0.6 - k * 0.14, flat(0xb8bcbe, 0xd5d7d6));

    // ---- the south-western face: a column of windows in grey, a turquoise pier, the bowed bay of glass over a glazed door
    plate(0, 11.8, 2.8, 0.4, 13.6, GREY);
    for (const [k, z] of [0.4, ...FLOORS].entries()) pane(0, 11.8, 2.1, z + 0.6, z + 2.7, 0.18, k);
    plate(0, 14.4, 1.3, -0.5, 14.4, TEAL, 0.3);
    { const q = at(0.9, 19.2); turn(...q, [[g + 4.2, 3.1], [g + 13.6, 3.1]], GLASS); for (const z of [4.2, ...FLOORS.slice(1), 13.4]) turn(...q, [[g + z, 3.2], [g + z + 0.3, 3.2]], GREY); }
    plate(0, 19.2, 6.4, 3.6, 4.4, GREY, 0.5); plate(0, 19.2, 5.6, 0.2, 3.6, GLASS, 0.12, { neon: 0xffe2a8 });
    for (const t of [16.4, 19.2, 22]) plate(0, t, 0.25, 0.2, 3.6, GREY, 0.2);
    for (const [k, z] of FLOORS.entries()) pane(0, 23.8, 1.4, z + 0.6, z + 2.6, 0.12, k + 2);

    // ---- the south-eastern face: bays of grey-framed windows, and the blade with the emblem and the name
    for (const [i, a] of [2.6, 12.2, 16.2, 20].entries()) { plate(1, a, 2.9, 0.4, 13.6, GREY); for (const [k, z] of [0.4, ...FLOORS].entries()) pane(1, a, 2.2, z + 0.6, z + 2.7, 0.18, i + k); }
    { const q = at(7.4, 25.35); box(q[0], q[1], A, 3, 0.8, g - 1, g + 18.4, flat(TEAL, DEEP)); }
    const cell = 0.82 / PPM / A[0], rise = 0.82 / PPM / CP;
    /** One letter on the blade, its foot at z. */
    const letter = (t: string, z: number) => { const q = at(7.4, 25.82); box(q[0], q[1], A, 3.05, 0.1, g + z, g + z + 6.2 * rise, flat(TEAL, TEAL, { bright: true, sign: { text: t, colours: [0xf6f8fa], cell, rise, left: (3.05 - wide(t) * cell) / 2, up: 0.5 * rise } })); };
    [..."SAGLIK MERKEZI"].forEach((t, k) => { if (t !== " ") letter(t, 14.2 - k * 1.04); });
    plate(1, 7.4, 2.2, 16.3, 17.7, 0xf4f4f0, 0.86); plate(1, 7.4, 1.5, 15.9, 18.1, 0xf4f4f0, 0.86); plate(1, 7.4, 1.2, 16.6, 17.4, 0xc8372d, 0.95); plate(1, 7.8, 0.8, 16.5, 16.9, 0x2f8f6b, 0.98);
    // the back blade by the northern corner rises above the roof
    box(...at(20.6, -0.2), A, 3, 0.8, g - 1, g + 19, flat(TEAL, DEEP));

    // ---- the roof: two hatches, the stair head, the white cabinet and the air plant in rows
    for (const [a, b] of [[10, 3.4], [6.5, 5.6]]) box(...at(a, b), A, 2.2, 2, g + 17, g + 17.6, flat(0xdad8d0));
    box(...at(5, 13.5), A, 3.6, 4.2, g + 17, g + 19, flat(0x8d7a72, 0x6b5750));
    box(...at(9.4, 17), B, 5.6, 2.4, g + 17, g + 18.2, flat(0xd9d8d2, 0xeeece6));
    box(...at(15, 5), A, 3, 2.4, g + 17, g + 18.4, flat(0xcfcdc6, 0xe6e4de));
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) box(...at(12.5 + k * 2.4, 15.6 + j * 2.6), B, 1.7, 1.1, g + 17, g + 17.9, flat(0xb9bcbc, 0x5d646a));

    // ---- the wall to the street with its turquoise posts, parked cars and vans, cones, the lamp mast, the little red-roofed booth
    const fence: P[] = [[-731.5, 3467.2], [-716.2, 3479.8], [-744.2, 3526.4]];
    for (let i = 0; i + 1 < fence.length; i++) walk([fence[i], fence[i + 1]], 2.8, 1.4, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.86, 0.3, z - 0.8, z + 0.8, flat(0x9a9da0, 0xc3c5c6)); box(x + dx * 1.4, y + dy * 1.4, [dx, dy], 0.45, 0.45, z - 0.8, z + 2.1, flat(0x5f9c94, 0xdfe7e4)); });
    rail(fence, 0x3a3f45, 0.04);
    for (const [i, [x, y, c]] of [[-747, 3520.5, 0xeef0f2], [-741, 3515.5, 0xf4f4f4], [-737.5, 3510, 0xe9eaec], [-733.5, 3503.5, 0x8c939b], [-735.5, 3512.5, 0x33363c]].entries()) car(x, y, B, 7600 + i, c);
    for (let k = 0; k < 5; k++) if (k !== 2) car(...at(3.3 + k * 2.6, -5.8), B, 7620 + k);
    for (let k = 0; k < 6; k++) { const q = at(-4.6, 1 + k * 3.6), z = heightAt(...q); turn(...q, [[z, 0.28], [z + 0.7, 0.05]], 0xe0582c); }
    { const q = at(-5, -3.5), z = heightAt(...q); rod(q, z, q, z + 15, 0.18, 0xc7cbcc); for (let k = 0; k < 6; k++) box(q[0] + (k % 2 ? 0.5 : -0.5), q[1], A, 0.5, 0.3, z + 12 + k * 0.55, z + 12.4 + k * 0.55, flat(0x50565c)); add({ k: "lamp", x: q[0] + 0.6, y: q[1], b: z, h: 9, warm: false }); }
    { const q: P = [-734, 3497], z = heightAt(...q); box(...q, A, 3, 2.8, z - 0.3, z + 2.5, flat(0xd9c7a8)); box(...q, A, 3.8, 3.6, z + 2.5, z + 2.7, { roof: Roof.HIP, slope: 0.7, wc: 0x9a4c38, rc: 0xab5a44 }); }
    for (const [a, b] of [[-2, 12], [3, -2], [-1.5, 17]]) person(...at(a, b), 7630 + a);
    for (let a = 10; a < 22; a += 3) bush(...at(a, 26.6), 0.45, 7640 + a);
  },
};
