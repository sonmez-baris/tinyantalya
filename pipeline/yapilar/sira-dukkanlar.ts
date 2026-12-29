// The street front of the new housing north of the Kepez hospital: one long low row of shops, sixteen units under a grey roof with a
// flue and a vent to each, and behind it the residents' garden with its long stepped pool, a paddling pool beside it, cobbled car parks
// at both ends. Built after Street View's last pass (September 2024 still shows the site behind a fence), so it is drawn from the
// satellite pictures of 2025–26; the height is taken from the length of its shadow. The two blocks of flats behind it are counted from
// Street View, where they still stand unplastered.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { glaze } from "./kuzey-glaze.ts";

/** The row's south-western corner, along it (east-north-east) and back from the street. */
const O: P = [-1037.3, 5687.8], U: P = [0.899, 0.437], N: P = [-0.437, 0.899];
const at = (u: number, v: number): P => [O[0] + U[0] * u + N[0] * v, O[1] + U[1] * u + N[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
const LONG = 78.6, DEEP = 10.2;

const ZONE = ccw([[-1043, 5693.5], [-1035.2, 5683.8], [-964.2, 5718.4], [-962, 5722.5], [-971.5, 5739], [-986, 5764.5], [-988, 5772.5], [-997.9, 5785.5], [-1007, 5785.5], [-1019.8, 5776.5], [-1028, 5766], [-1027.5, 5757], [-1040, 5758], [-1060, 5740], [-1051, 5730], [-1050, 5712]]);
/** The two blocks of flats behind the garden, six storeys under grey tiles: a shell of concrete and block in 2024, roofed since. */
const FLATS: P[][] = [
  ccw([[-1050.9, 5734.6], [-1040.4, 5723.1], [-1017.8, 5743.6], [-1028, 5754.8], [-1031, 5752], [-1034.5, 5755.8], [-1036.8, 5753.7], [-1039.5, 5756.6], [-1057.9, 5739.8], [-1052.1, 5733.5]]),
  ccw([[-992.2, 5769.7], [-988.9, 5772.1], [-997.9, 5784], [-1003.4, 5779.9], [-1006.7, 5784.2], [-1018.8, 5775.1], [-1017.1, 5772.8], [-1026.7, 5765.5], [-1014.9, 5749.9], [-990.9, 5768]]),
];
const POOL: P[] = ccw([[-1026.2, 5727.6], [-1019.7, 5734.4], [-1020.5, 5735.5], [-1012.1, 5742.8], [-1012.6, 5743.6], [-1006.7, 5747.4], [-1007.2, 5748.2], [-1003.1, 5750.9], [-999.9, 5746.9], [-1005.6, 5742.2], [-1003.4, 5739], [-1012.6, 5731.4], [-1014, 5732.2], [-1018.6, 5727.1], [-1019.7, 5727.6], [-1022.9, 5723.6]]);
const PADDLE: P[] = ccw([[-1003.7, 5741.2], [-998.5, 5745.2], [-996.4, 5742.6], [-1001.4, 5738.8]]);
const GARDEN: P[] = ccw([[-1029.4, 5727.6], [-1003.1, 5754.4], [-994.2, 5742.5], [-986, 5733.2], [-1021.3, 5716.5]]);

export const siraDukkanlar: Resort = {
  name: "Hastane karsisi sira dukkanlar", zone: ZONE,
  decks: [{ p: R(-10, 88, -8, 80), out: 3 }],

  ground({ paint, way, ring }) {
    paint(ZONE, C.COBBLE);
    paint(ccw([at(-3, -3.8), at(LONG + 3, -3.8), at(LONG + 3, DEEP + 1.4), at(-3, DEEP + 1.4)]), C.PAVE);
    paint(GARDEN, C.SOIL);
    // the pool stands empty: a slate floor in a pale coping, planting along its lower steps
    for (const p of [POOL, PADDLE]) { paint(offset(p, 1.1), C.MARBLE); paint(p, C.SLATE); ring(p, 0.3, C.LINE); }
    for (const l of [[[-1022.6, 5724.3], [-1018.9, 5727.5]], [[-1018.2, 5727.3], [-1014.2, 5731.8]], [[-1012.4, 5731.9], [-1004, 5739.2]], [[-1005.4, 5742.6], [-1000.2, 5747]]] as P[][]) way(l, 0.8, C.GARDEN);
    paint(ccw([[-1019, 5722.5], [-1004, 5736], [-999, 5733.5], [-1015.5, 5720]]), C.TERRACE);
    way([[-1024.5, 5722], [-1018, 5729], [-1003, 5740.5]], 2.2, C.TERRACE);
    way([[-1015, 5716.8], [-993.7, 5734.7]], 2, C.WOOD);
    for (let k = 0; k < 17; k++) { const q: P = [-1014 + k * 1.2, 5717.6 + k * 1.01]; way([[q[0] - 0.7, q[1] + 0.8], [q[0] + 0.7, q[1] - 0.8]], 0.35, C.LINE); }
  },

  shapes(s) {
    const { box, prism, turn, heightAt, bush, tree, lamp, car } = s, g = heightAt(...at(40, 5));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the flats: a floor of piers at the foot, five of homes with their balconies, a grey hip roof
    for (const [i, p] of FLATS.entries()) {
      const z = heightAt(p[0][0], p[0][1]);
      prism(p, z - 1, z + 3.6, flat(0xcfc6b8, 0xb9b1a4));
      glaze(s, z, p, 0.3, 1, 0, 2.6, [0x2f3d4a, 0x42525f, 0x56687a], 3);
      prism(p, z + 3.6, z + 19.2, { wall: Wall.CITY, roof: Roof.PLAIN, wc: 0xf6e9d0, accent: i ? 0xb4806a : 0xa89a8c, rc: 0xb9b1a4, floor: 3.1, seed: 7480 + i });
      prism(offset(p, 0.5), z + 19.2, z + 19.45, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: 0xd9d2c4, rc: 0x848b93 });
    }

    // ---- the row: shop windows in sixteen bays, a sign fascia, a parapet; the roof's flues and vents in two files
    const body = R(0, LONG, 0, DEEP);
    prism(body, g - 1, g + 6.3, flat(0xe4ddd0, 0xbab6ab));
    glaze(s, g, body, 0.3, 1, 0, 2.9, [0x2a3947, 0x3a4f61, 0x516b7c], 2.45);
    glaze(s, g, body, 4.9, 1, 0, 0.8, [0x3b4a58, 0x4c6070, 0x596f80], 2.45);
    box(...at(LONG / 2, -0.25), U, LONG, 0.5, g + 3.45, g + 4.5, flat(0x585c60, 0x70747a));
    for (let k = 0; k < 16; k++) {
      const u = (k + 0.5) * (LONG / 16);
      box(...at(u, -0.55), U, 3.6, 0.14, g + 3.6, g + 4.35, flat([0xf2f0ea, 0xc9433a, 0x2f6fae, 0xf2f0ea, 0x2f8f6b, 0xe7b84a][k % 6], 0xf2f0ea, { bright: true, neon: k % 3 ? undefined : 0xffe2a8 }));
      box(...at(k * (LONG / 16) + 0.2, -0.25), U, 0.4, 0.7, g - 1, g + 6.3, flat(0xd9d0c0));
    }
    box(...at(LONG - 0.2, -0.25), U, 0.4, 0.7, g - 1, g + 6.3, flat(0xd9d0c0));
    for (const [v, w] of [[-0.02, 0.5], [DEEP + 0.02, 0.5]] as P[]) box(...at(LONG / 2, v), U, LONG + 0.4, w, g + 6.3, g + 6.9, flat(0xe9e3d6, 0xf4f0e6));
    for (const u of [0, LONG / 2, LONG]) box(...at(u, DEEP / 2), N, DEEP, 0.45, g + 6.3, g + 6.85, flat(0xdcd6c9, 0xeeeae0));
    for (const v of [2.4, 4.9, 7.6]) box(...at(LONG / 2, v), U, LONG - 1, 0.14, g + 6.3, g + 6.38, flat(0x9e9a90));
    for (let k = 0; k < 16; k++) {
      const u = (k + 0.5) * (LONG / 16);
      box(...at(u - 0.8, 7.8), N, 1.7, 0.7, g + 6.3, g + 7, flat(0x7d766c, 0x5f584f));
      box(...at(u + 0.7, 4), U, 0.8, 0.8, g + 6.3, g + 6.85, flat(0x6e6a63, 0x4f4b46));
    }

    // ---- the garden: hedges along its edges, young trees, the white-and-green drum by the south-eastern corner, lamps
    for (let i = 0; i < GARDEN.length; i++) { const a = GARDEN[i], b = GARDEN[(i + 1) % GARDEN.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 1.2; t < l - 1; t += 2.3) bush(a[0] + ((b[0] - a[0]) / l) * t, a[1] + ((b[1] - a[1]) / l) * t, 0.55, 7400 + i * 30 + Math.round(t)); }
    for (const [x, y] of [[-1010, 5751], [-1017, 5744.5], [-996, 5737], [-1008, 5728], [-1022, 5718.5]] as P[]) tree([x, y], 1.3, "leaf", 7450 + x);
    { const q: P = [-990.6, 5731.4], z = heightAt(...q); turn(...q, [[z - 0.3, 1.1], [z + 2.4, 1.1]], 0xe9eee8); turn(...q, [[z + 2.4, 1.25], [z + 2.9, 0.4]], 0x8fc2a8); }
    for (const [x, y] of [[-1036, 5717], [-1027, 5731], [-1013, 5722], [-992, 5756], [-979, 5742], [-995, 5737]] as P[]) lamp([x, y], 3.6);
    for (const [x, y, c] of [[-998.5, 5757, 0xf2f2f4], [-1033.8, 5722.2, 0x2c2f35], [-1036, 5706, 0xc0392f], [-979.5, 5746, 0x9aa0a6], [-976, 5740.5, 0x33567f]]) car(x, y, N, 7460 + Math.round(x), c);
  },
};
