// The public way down to the sea between Venezia Palace and Voyage Belek: the bus and taxi park at the road, the long lane with its rows of parked
// cars, stalls and heaps on the sandy end, and the beach with a boat drawn up, the stone groyne and the little iron pier. Satellite images of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f5f3, TAXI = 0xf2c230, DOWN: P = [0.49, -0.87], ACROSS: P = [0.87, 0.49];
/** The two rows of cars in the zone; the third, against Venezia's fence, is Venezia's. */
const ROWS: [P, P][] = [[[17320.5, 6595], [17405, 6446]], [[17332.5, 6593], [17421, 6437]]];

export const lane: Resort = {
  name: "lane", zone: ZONES.lane,
  edges: [{ l: [[17263, 6653], [17281, 6638], [17303, 6623]], kind: "wall", h: 1.4, c: 0xb9b2a6 }],
  piers: [{ p: ccw(rect([17539.5, 6227.5], unit([17533, 6238], [17546, 6217]), 24, 4)), rail: true }],
  // the lane itself is bare between the rows
  tree: (_x, y, _r, k) => (y < 6600 ? null : k < 0.55 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(ccw([[17186, 6647], [17300, 6672], [17335, 6688], [17333, 6640], [17317, 6628], [17299, 6620], [17256, 6598]]), C.CONCRETE);
    paint(ccw([[17186, 6647], [17300, 6672], [17335, 6688], [17334, 6676], [17300, 6664], [17230, 6651], [17194, 6644]]), C.LOOSE);
    paint(ccw([[17299, 6620], [17317, 6628], [17431, 6427], [17408, 6425]]), C.CONCRETE);
    paint(ccw([[17408, 6425], [17431, 6427], [17516, 6277], [17492, 6275]]), C.LOOSE);
    paint(ccw([[17492, 6275], [17516, 6277], [17523, 6265], [17620, 6130], [17600, 6080], [17510, 6243]]), C.SAND);
    way([[17373.5, 6507.5], [17381, 6503.5]], 0.9, C.SOIL);
  },

  shapes(s) {
    const { box, prism, turn, car, coach, block, boulder, canopy, rod, plain, person, palm, tree, heightAt, on, clear } = s;
    const park = (l: [number, number, number, number, number?][], seed: number) => { for (const [i, [x, y, a, b, c]] of l.entries()) car(x, y, unit([0, 0], [a, b]), seed + i, c); };
    // ---- the lane's rows, nose to the lane, one space in ten empty
    for (const [i, [a, b]] of ROWS.entries()) walk([a, b], 2.65, 1.3, (x, y, _dx, _dy, at) => { const k = Math.round(at) * 7 + i; if (hash(k, 6400) < 0.9) car(x, y, hash(k, 6401) < 0.6 ? ACROSS : [-ACROSS[0], -ACROSS[1]], 6410 + k); });
    park([[17303.5, 6616, 0.3, 1, WHITE], [17306.5, 6617.3, 0.3, 1], [17309.5, 6618.6, 0.3, 1, WHITE], [17312.5, 6619.9, 0.3, 1], [17315.5, 6621.2, 0.3, 1], [17321, 6611, 0.49, -0.87], [17325, 6604, 0.49, -0.87]], 6700);
    // and those left on the sand below the paving
    park([[17427.5, 6427.5, 0.9, 0.5, 0x3a4350], [17430.5, 6422.5, 0.9, 0.5, WHITE], [17432.3, 6418.8, 0.9, 0.5], [17437, 6409, 1, 0.3, WHITE], [17413.5, 6421.5, 0.9, 0.5], [17416.4, 6417, 0.9, 0.5, 0x3a4350], [17418, 6413.8, 0.9, 0.5, 0x8a2f2c], [17419.6, 6410.6, 0.9, 0.5], [17421.6, 6407, 0.9, 0.5, 0x3a4350], [17424, 6403.8, 0.9, 0.5, WHITE], [17487, 6290.5, 0.5, -0.87, 0x3a4350]], 6720);
    for (const [x, y] of [[17351, 6545.5], [17408.5, 6437], [17303, 6606]] as P[]) if (on([x, y])) tree([x, y], 2.2, "leaf", Math.round(x + y));
    // ---- the bus park: white minibuses in their rows, two coaches, a few cars
    for (const [x, y] of [[17271, 6642], [17274.7, 6639.5], [17278.4, 6637], [17282, 6634.4], [17285.6, 6631.8], [17289.2, 6629.2]]) coach(x, y, ACROSS, 6.6, WHITE);
    for (const [x, y] of [[17237.5, 6633.5], [17246, 6630.5], [17249.5, 6627.5], [17252.5, 6624], [17262.5, 6618.5], [17267.5, 6617.5]]) coach(x, y, ACROSS, 6.4, WHITE);
    coach(17268.5, 6633, [0.55, -0.83], 11, WHITE); coach(17277.5, 6622.5, [0.55, -0.83], 9.6, WHITE); coach(17234.5, 6648, [0.6, -0.8], 6.4, WHITE);
    park([[17269, 6644.6, 0.87, 0.49, WHITE], [17266.6, 6647.8, 0.87, 0.49], [17245, 6647, 1, 0.1], [17250.5, 6646, 1, 0.1, WHITE], [17251.5, 6642.6, 1, 0.1], [17238.5, 6641, 0.4, -0.9, 0xb23a34], [17242.5, 6627.5, 0.87, 0.49, 0xb23a34], [17254, 6653, 0.3, 1, WHITE]], 6740);
    // ---- the taxi rank
    park([[17301.5, 6660, 0.35, -0.94], [17304.3, 6660.6, 0.35, -0.94], [17307.1, 6661.2, 0.35, -0.94], [17293.5, 6655, 0.35, -0.94], [17296.4, 6655.8, 0.35, -0.94], [17299.2, 6656.8, 0.35, -0.94], [17291.5, 6650.5, 0.35, -0.94], [17294.4, 6651.4, 0.35, -0.94], [17304.8, 6651.3, 0.35, -0.94], [17307.6, 6650.4, 0.35, -0.94], [17310.4, 6649.5, 0.35, -0.94], [17313.2, 6648.6, 0.35, -0.94],
      [17294, 6643.8, 0.35, -0.94], [17297, 6645, 0.35, -0.94], [17299.8, 6646, 0.35, -0.94], [17302.7, 6646.7, 0.35, -0.94], [17305.7, 6643, 0.35, -0.94], [17283.6, 6649, 0.35, -0.94], [17292.5, 6667.5, 0.9, 0.4]].map(([x, y, a, b]): [number, number, number, number, number] => [x, y, a, b, TAXI]), 6760);
    // ---- the low service houses, the drivers' shed and the rank's hut
    for (const [q, h, roof] of [[[[17204, 6632], [17222.5, 6617.5], [17231, 6627.5], [17212.5, 6642.8]], 4.2, 0xf1eee6], [[[17228, 6621], [17239, 6612], [17245, 6619], [17232.5, 6628]], 3.6, 0xe9e4da], [[[17322.5, 6643], [17333, 6643.5], [17330.5, 6654], [17320, 6653.5]], 3.4, 0xf4f1ea]] as [P[], number, number][]) block(ccw(q), h, 0xe9e2d4, roof, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.18 });
    canopy(ccw([[17270.6, 6615], [17275.6, 6608], [17291, 6616], [17286, 6623]]), 3.4, 0x6d7378); block(rect([17305, 6626], [1, 0], 3, 3), 2.6, 0xf4f4f0, 0xd9dcdb, { wall: Wall.GLASS });
    // ---- the stalls along the east side of the sandy end, their brown pointed roofs in a row
    for (let k = 0; k < 10; k++) { const q: P = [17449 + k * 2.65, 6391 - k * 4.75]; if (!on(q)) continue; const z = heightAt(...q); box(...q, DOWN, 4.2, 3.4, z, z + 2.2, plain(k % 3 ? 0xb99a74 : 0xd9cdb8)); prism(ccw(rect(q, DOWN, 4.8, 4.2)), z + 2.2, z + 2.5, { roof: Roof.HIP, slope: 0.6, wc: 0x7d6a58, rc: k % 4 === 1 ? 0x8d8478 : 0x7d6a58 }); }
    // heaps of sand and spoil, rubble dumped by the last stall
    for (const [x, y, r] of [[17429, 6388, 2.6], [17436.5, 6383.5, 2.2], [17434, 6374, 3], [17438, 6369.5, 1.8], [17424, 6398, 1.4]]) if (on([x, y])) { const z = heightAt(x, y); turn(x, y, [[z, r], [z + r * 0.3, r * 0.6], [z + r * 0.55, 0.15]], 0x9a8466, Tex.PLAIN); }
    for (let k = 0; k < 40; k++) { const x = 17492 + hash(k, 6500) * 14, y = 6306 - (x - 17492) * 1.3 + hash(k, 6501) * 10; if (on([x, y])) boulder(x, y, 0.3 + hash(k, 6502) * 0.7, 6510 + k, [0xd9d4ca, 0xb9b2a6, 0xc9b9a0]); }
    // ---- the beach: a tour boat drawn up, a jet ski, the groyne of rocks, buoys marking the swimming water
    { const x = 17516, y = 6240, u = unit([17511, 6248], [17520, 6232]), z = Math.max(0.3, heightAt(x, y)); box(x, y, u, 10, 3.2, z, z + 1.2, plain(WHITE, 0xe9e2d4)); box(x + u[0] * 5.6, y + u[1] * 5.6, u, 1.6, 1.8, z, z + 1.1, plain(WHITE)); box(x, y, u, 6, 2.2, z + 1.2, z + 1.5, plain(0xd9713a, 0xe98a44)); box(x - u[0] * 3, y - u[1] * 3, u, 2.4, 2.4, z + 1.5, z + 2.4, plain(0x39434f, WHITE)); }
    { const z = heightAt(17516.5, 6251); box(17516.5, 6251, DOWN, 3, 1.2, z, z + 0.6, plain(0xc8473c, WHITE)); }
    for (let k = 0; k < 90; k++) { const t = hash(k, 6520), x = 17524 + t * 17 + (hash(k, 6521) - 0.5) * 3.6, y = 6265 - t * 29 + (hash(k, 6522) - 0.5) * 2.4; if (on([x, y])) boulder(x, y, 0.5 + hash(k, 6523) * 0.8, 6600 + k, [0xd9d4ca, 0xbcb3a2, 0xc9c4b8]); }
    walk([[17556, 6200], [17592, 6150]], 5, 1, (x, y) => { if (on([x, y])) turn(x, y, [[0, 0.3], [0.4, 0.22]], 0xf4f4f0); });
    rod([17512, 6262], heightAt(17512, 6262), [17512, 6262], heightAt(17512, 6262) + 5, 0.08, 0xd9dcdb);
    for (const [i, q] of ([[17505, 6252], [17508, 6249], [17520, 6247], [17500, 6263], [17525, 6228], [17498, 6318], [17470, 6345], [17409, 6470], [17362, 6540]] as P[]).entries()) if (on(q) && clear(...q, 0.5)) person(...q, 6800 + i);
    for (const q of [[17496, 6282], [17500, 6276]] as P[]) if (on(q) && clear(...q, 1)) palm(q, 6);
  },
};
