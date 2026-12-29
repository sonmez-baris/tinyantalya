// The one-storey shops on Fikri Erten Caddesi across from ÖzdilekPark: Ocaklar (carpets, curtains, furniture) under its timber fascia and tall roof
// billboard, the İşbir bed shop beside it under a grey fascia, grey-roofed stores behind and the bare building lot to the south. Roofs from the
// satellite picture of 2026, the shop fronts, signs and awning from Street View (September 2024).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const OCAKLAR: P[] = ccw([[-3416, 1255.8], [-3410.3, 1266.5], [-3405.5, 1268], [-3395, 1255.8], [-3399, 1250.2], [-3407.9, 1250.2]]);
const ISBIR: P[] = ccw([[-3424.2, 1248], [-3416, 1255.8], [-3407.9, 1250.2], [-3416.8, 1243]]);
const STORES: P[][] = [ccw([[-3395.8, 1247], [-3384.5, 1260.7], [-3375.6, 1255], [-3385.3, 1239.8]]), ccw([[-3385, 1245.4], [-3372.4, 1244.5], [-3375.6, 1238.9], [-3383.7, 1241]]), ccw([[-3404, 1247], [-3395.8, 1247], [-3395.8, 1244], [-3404, 1244]])];
const ZONE: P[] = ccw([[-3429, 1246.5], [-3409.5, 1272.5], [-3404, 1273.5], [-3381, 1265.5], [-3370.5, 1245], [-3378, 1228], [-3400, 1227], [-3418, 1234]]);
/** Along the street (north-eastwards) and out towards it. */
const U: P = [0.636, 0.772], F: P = [-0.772, 0.636];

export const ocaklar: Resort = {
  name: "Ocaklar ve İşbir mağazaları",
  zone: ZONE,
  decks: [{ p: ZONE, out: 3 }],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    g.paint(ccw([[-3421, 1236], [-3406, 1248], [-3396, 1243], [-3378, 1237], [-3379, 1229], [-3400, 1228], [-3416, 1234]]), C.SOIL);
  },
  shapes(s) {
    const z = s.heightAt(-3405, 1255);
    for (const [p, h, rc, fascia] of [[OCAKLAR, 4.8, 0xd9ccb4, 0x8a5a34], [ISBIR, 4.4, 0xe4e0d6, 0x8f9296]] as const) {
      s.prism(p, z - 1, z + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xe9e2d2, rc });
      s.prism(offset(p, 0.25), z + h - 1.2, z + h - 0.2, s.plain(fascia, fascia, { airy: true }));
      windows(s, p, z, { sill: 0.2, h: 2.6, w: 2.4, step: 3.2, frame: 0x6a5a4a });
    }
    // the striped awning over Ocaklar's door, the roof light, plant, the billboard on its legs
    for (let k = -3; k <= 3; k++) s.box(-3408.5 + U[0] * k * 0.8 + F[0] * 0.9, 1261.8 + U[1] * k * 0.8 + F[1] * 0.9, U, 0.8, 1.8, z + 2.9, z + 3.05, s.plain(k % 2 ? 0xf4f0e4 : 0xd8c8a0));
    s.box(-3406, 1256.2, U, 4, 3.2, z + 4.8, z + 5.4, s.plain(0x8d9096, 0x5d6b74));
    for (const [x, y] of [[-3401, 1254], [-3403.5, 1263], [-3414, 1248], [-3419, 1249.5]]) s.box(x, y, U, 1.4, 0.9, z + 4.4, z + 5.6, s.plain(0xc3cacd, 0xd9dcdb));
    for (const e of [-3.4, 3.4]) s.rod([-3406 + e, 1259], z + 4.8, [-3406 + e, 1259], z + 7, 0.14, 0x5d6166);
    s.board(-3406, 1259, z + 8.1, "OCAKLAR", 2, 0xf4e8d0, 0x6a4632, true);
    s.board(-3406, 1259, z + 6.2, "HALI PERDE", 1, 0xf4e8d0, 0x6a4632, true);
    s.board(-3418.5, 1244.2, z + 4.5, "ISBIR", 2, 0xffffff, 0xc4272f, true);
    for (const [i, p] of STORES.entries()) {
      s.prism(p, z - 1, z + 3.6 - i * 0.2, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xd6d2c8, rc: i ? 0xd9dad6 : 0xaeb2b2 });
      windows(s, p, z, { sill: 0.3, h: 2, w: 1.6, step: 3.4 });
    }
    // cars parked nose to the shops, the lot's rubble and its hoarding
    for (let k = 0; k < 7; k++) s.car(-3424.6 + U[0] * k * 3.4, 1252.2 + U[1] * k * 3.4, [-F[0], -F[1]], 6600 + k);
    for (let i = 0; i < 26; i++) { const x = -3416 + hash(i, 1, 66) * 34, y = 1230 + hash(i, 2, 66) * 12; s.box(x, y, U, 0.8 + hash(i, 3, 66) * 1.8, 0.6, z - 0.4, z + 0.2 + hash(i, 4, 66) * 0.5, s.plain(0x9a8a74, hash(i, 5, 66) < 0.5 ? 0xb9ad98 : 0x8d8a84)); }
    for (let t = 0; t < 15; t++) s.box(-3420 + t * 2.2, 1240.2 + t * 0.14, [1, 0.064], 2.15, 0.14, z - 0.4, z + 1.7, s.plain(t % 2 ? 0x8d9498 : 0xa9b0b3));
    for (const q of [[-3428, 1247], [-3413, 1266]] as P[]) s.lamp(q, 6);
  },
  tree: () => null,
};
