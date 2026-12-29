// Kepez İlçe Milli Eğitim Müdürlüğü beside the government house on Sakarya Bulvarı: a long white building of one storey
// under one pitch of white sheet, its door in the middle of the southern front, two curved drives that sweep up from the avenue
// round a wedge of planting, the yard behind, and to the west a white shed among trees. Plan off satellite images of 2026;
// there is no street view of it, so the windows, the door and the board are those usual for such offices.
import { ccw } from "../craft.ts";
import { hash } from "../grid.ts";
import { type P } from "../geo.ts";
import { curve, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const WHITE = 0xf2f0ea, ROOF = 0xd9dbd8, PANE = 0x3d5266, RED = 0xb8323a;
const zone = ccw([[-3945, 2340], [-3887, 2344], [-3888, 2354], [-3898, 2362], [-3900, 2372], [-3906, 2376], [-3921, 2375], [-3945, 2368]]);
const OFFICE = ccw([[-3919.6, 2356.6], [-3899.8, 2359.2], [-3901, 2366.4], [-3920.6, 2363.6]]), SHED = ccw([[-3937, 2351.5], [-3924.5, 2353], [-3926, 2362.5], [-3938, 2361]]);

export const kepezMem: Resort = {
  name: "Kepez Ilce Milli Egitim Mudurlugu", zone,
  decks: [{ p: zone, out: 3 }],
  lamps: [[[-3918, 2343], [-3894, 2346]]],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.PAVE);
    // the two drives from the avenue, the planted wedge between them, the parking strip behind, the red walk by the gate
    for (const l of [[[-3922, 2342], [-3917, 2350], [-3916, 2355.5]], [[-3898, 2343], [-3904, 2350], [-3905, 2356.5]]] as [number, number][][]) way(l, 4.4, C.PLOT);
    paint(curve([[-3918, 2343.5], [-3903, 2344.5], [-3907.5, 2349], [-3909, 2354.5], [-3913, 2354.5], [-3914.5, 2349]]), C.SOIL);
    paint(ccw([[-3920.5, 2364], [-3901, 2366.8], [-3901.5, 2371.5], [-3921, 2369]]), C.ASPHALT);
    way([[-3896.5, 2361], [-3891, 2352], [-3889, 2345]], 3, C.BRICKS);
    way([[-3913.5, 2380], [-3914.5, 2371], [-3922, 2368]], 5, C.ASPHALT);
    paint(ccw([[-3944, 2343], [-3922, 2343], [-3920, 2367], [-3943, 2366]]), C.GARDEN);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, bush, car, flags, turn } = s, g = heightAt(-3910, 2360);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A block under one pitch of sheet, highest along its front (its first edge), with a thin light edge. */
    const pitched = (p: P[], top: number, fall: number, look: Partial<Prism>) => {
      const u = unit(p[0], p[1]), n: P = [-u[1], u[0]], at = (q: P) => top - fall * (n[0] * (q[0] - p[0][0]) + n[1] * (q[1] - p[0][1]));
      prism(p, g - 1, top, { ...look, roof: Roof.SEAM, plane: [-fall * n[0], -fall * n[1], top + fall * (n[0] * p[0][0] + n[1] * p[0][1])] });
      p.forEach((a, i) => { const b = p[(i + 1) % p.length]; rod(a, at(a), b, at(b), 0.14, 0xf8f8f4); });
    };
    // ---- the office: white walls, the sheet falling gently to the back, a row of windows either side of the door
    pitched(OFFICE, g + 4.5, 0.06, { wall: Wall.PLAIN, wc: WHITE, rc: ROOF });
    const u: [number, number] = [0.991, 0.132], q = (t: number, d: number): [number, number] => [-3919.6 + u[0] * t + u[1] * d, 2356.6 + u[1] * t - u[0] * d];
    for (const t of [1.6, 4.2, 6.8, 13.2, 15.8, 18.4]) { box(...q(t, 0.12), u, 1.8, 0.16, g + 1.1, g + 2.8, flat(PANE, PANE, { airy: true, neon: hash(t, 961) > 0.6 ? 0xffd48a : undefined })); box(...q(t, 0.16), u, 2.1, 0.2, g + 0.9, g + 1.1, flat(0xc9c6bc, WHITE, { airy: true })); }
    box(...q(10, 0.14), u, 2.2, 0.16, g, g + 2.9, flat(0x2f3f4c, 0x2f3f4c, { airy: true, neon: 0x8a6a3a }));
    box(...q(10, 1.1), u, 4.6, 2, g + 3, g + 3.3, flat(RED, 0xe9e7e0, { airy: true }));
    for (const t of [8, 12]) rod(q(t, 2), g, q(t, 2), g + 3, 0.1, 0xb9bec1);
    { const cell = 1 / 6, text = "KEPEZ ILCE MEM", w = breadth(text) * cell + 0.8; box(...q(10, 2.05), u, w, 0.2, g + 3.3, g + 4.6, flat(RED, RED, { airy: true, bright: true, sign: { text, colours: [0xfdf6ea], cell, rise: 0.2, left: 0.4, up: 0.15 } })); }
    for (const t of [2.5, 17.5]) { box(...q(t, 1.4), u, 3, 1, g, g + 0.5, flat(0xd9d3c6, 0x6a8a4a)); bush(...q(t, 1.4), 0.55, 962 + t, g + 0.4); }
    flags([q(-1, 2.6), q(-0.6, 5.4)], 2, [0xf4f4f0, 0xf4f4f0]);
    // the bust on its plinth by the door
    { const b = q(14, 3.6); box(...b, u, 1, 0.8, g, g + 1.3, flat(0xd9d3c6, 0xc9c2b4)); turn(...b, [[g + 1.3, 0.34], [g + 1.7, 0.3], [g + 1.9, 0.14], [g + 2.2, 0.24], [g + 2.5, 0.1]], 0x6d5a44); }
    // ---- the shed with its white roof to the west, the small hut by the avenue
    pitched(SHED, g + 3.7, 0.05, { wall: Wall.SCHOOL, wc: 0xe6e2d6, rc: 0xe2e4e2, floor: 3 });
    { const z = heightAt(-3937, 2347); box(-3937, 2347, [0.99, 0.13], 4.6, 2.8, z - 0.5, z + 2.4, flat(0xe9e5da, 0xd9dcdb)); }
    // the gate's hut with its pointed white roof, the barrier
    box(-3893.6, 2362, [0.9, -0.43], 2.4, 2.4, g - 0.5, g + 2.7, { wall: Wall.GLASS, wc: 0x6f8f9a, rc: WHITE, floor: 3 });
    box(-3893.6, 2362, [0.9, -0.43], 3, 3, g + 2.7, g + 3, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: WHITE });
    // ---- the trees round the shed and by the gate, cars in the yard behind and on the drive
    for (const [x, y, r] of [[-3923, 2364, 2.6], [-3922, 2359, 2.2], [-3940, 2356, 2.4], [-3942, 2350, 2.8], [-3934, 2365, 2.6], [-3928, 2367, 2.2], [-3930, 2347, 2], [-3925, 2345, 2.2], [-3943, 2344, 2.4], [-3898.5, 2367, 2.4], [-3896.5, 2371, 2], [-3903, 2373, 2.2]]) s.tree([x, y], r, hash(x, 963) < 0.3 ? "pine" : "leaf", Math.round(x * 3));
    for (const [x, y] of [[-3916, 2366.5], [-3911, 2367.2], [-3903.5, 2369]]) car(x, y, [-0.132, 0.991], Math.round(x));
    car(-3917.5, 2351, [0.45, 0.89], 964);
  },
};
