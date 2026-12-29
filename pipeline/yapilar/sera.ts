// Club Hotel Sera's low houses on the headland where Lara's cliffs end (its red tower to the west is drawn with Kundu's landmarks):
// the long wing along Yasemin Caddesi with solar panels, red and grey panels to the street, the white house with arched windows and
// tiled copings, the stepped bistro, the pool between them, lawns, terraces of tables, tiled pavilions, pools and sunshades down to
// the cliff, the pier and the beach. From the satellite picture (2026), Street View September 2024 and hotel photographs.
import { CP, type P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";

const WHITE = 0xf4f0e6, RED = 0xb8352d, BRICK = 0xb9573e, TILE = 0xb4603f, GREY = 0x8b9096, GLASS = 0x34434f, PALE = 0xded8cc;

/** The long wing: its street side first. */
const WING: P[] = [[9840.8, 1087.9], [9894.2, 1052.1], [9901.8, 1062.7], [9852.5, 1097.9]];
const BISTRO: P[] = [[9835, 1112.5], [9840.8, 1104], [9846.6, 1108], [9857, 1104], [9863, 1097], [9872.5, 1106.7], [9869, 1115], [9862, 1119.6], [9863.7, 1125], [9851, 1131]];
const HOUSE: P[] = [[9893.6, 1090], [9903, 1083], [9913.5, 1079.7], [9929.4, 1064.4], [9952.3, 1099], [9914.7, 1124.3], [9899.5, 1118.4], [9899.5, 1099.6], [9892, 1097]];
/** Houses with tiled hip roofs: outline, storeys. */
const TILED: [P[], number][] = [
  [[[9944, 1078.5], [9951, 1070], [9961.7, 1081], [9954.6, 1088.5]], 1],
  [[[9955.8, 1064.4], [9968.7, 1051.5], [9979.9, 1062], [9968.7, 1074.4]], 1],
  [[[9857.5, 1041.5], [9862, 1019], [9874, 1022], [9869.5, 1045]], 2],
  [[[9877.5, 1001], [9882, 996], [9889.5, 1002.5], [9885, 1008]], 1],
  [[[9877.5, 990], [9886, 975], [9897, 981], [9889, 996]], 1],
  [[[9893, 995], [9907, 992], [9909, 1000], [9895, 1003]], 1],
  [[[9956, 1013], [9972, 1026], [9966, 1033], [9950, 1021]], 1],
  [[[9966, 1003], [9976, 995], [9981, 1002], [9971, 1010]], 1],
  [[[9953, 955], [9960, 949], [9968, 960], [9961, 965]], 1],
  [[[9968, 940], [9976, 933], [9983, 942], [9975, 949]], 1],
  [[[9897, 936], [9908, 941], [9904, 950], [9893, 944]], 1],
];
const FLATS: [P[], number, number][] = [
  [[[9974.6, 1072.6], [9990, 1060], [9999, 1070], [9986, 1082]], 4.2, PALE],
  [[[9963, 1070], [9974, 1057], [9982, 1064], [9971, 1077]], 3.6, 0xe9e4d8],
  [[[9914, 972], [9921, 969], [9925, 986], [9918, 988]], 3.4, 0x6d6660],
  [[[9890, 938], [9902, 932], [9907, 942], [9895, 948]], 3.8, PALE],
  [[[9963, 936], [9968, 929], [9975, 934], [9970, 941]], 3.4, 0xf2efe6],
  [[[9896, 975], [9899.5, 977], [9907, 964], [9903.5, 962]], 3, 0xf2efe6],
  [[[9947, 985], [9953, 978], [9962, 985], [9956, 992]], 3.4, 0xe3d9c6],
  [[[9944, 1035], [9950, 1030], [9955, 1037], [9949, 1042]], 3.2, PALE],
];
const COURT: P = [9892.7, 965];
const POOLS: P[][] = [
  rect([9885, 1093.5], [0.83, -0.56], 20, 9.6),
  [[9975.7, 1049.7], [9988, 1038], [9995, 1044.5], [9982.8, 1056]],
  [[9983, 1058], [9986, 1055.4], [9989, 1058.8], [9986, 1061.4]],
  [[9926.3, 940], [9931.6, 933.3], [9948.8, 945], [9943.5, 953]],
  [[9917, 932], [9922, 924], [9930, 929], [9925, 938]],
];
/** The terraces on the rock, down to where the sea begins. */
const ROCK: P[] = [[9891.8, 947], [9895, 930], [9905, 905], [9918, 888], [9940, 901], [9959, 914], [9984, 924.5], [10002, 939], [10016, 955], [10021, 965], [10012, 975], [9990, 970], [9968, 968], [9950, 970], [9925, 980], [9900, 978]];
const HOUSES = [WING, BISTRO, HOUSE, ...TILED.map(t => t[0]), ...FLATS.map(f => f[0])];

function shapes(s: Stage) {
  const { box, prism, heightAt, plain, rod, turn, person, table, parasol, lounger, palm, bush, hedge, slats, solar, rail, plant } = s;
  const wall = (a: P, b: P) => { const u = unit(a, b), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u, d, on: (from: number, l: number, z0: number, z1: number, out: number, c: number, o: Parameters<typeof box>[7] = {}) => box(a[0] + u[0] * (from + l / 2) + u[1] * out / 2, a[1] + u[1] * (from + l / 2) - u[0] * out / 2, u, l, out, z0, z1, plain(c, c, o)) }; };
  const low = (p: P[]) => Math.min(...p.map(q => heightAt(...q)));
  /** A square sunshade of red or white cloth over a table. */
  const awning = (q: P, c: number) => { const z = heightAt(...q); table(q, 0xf4f4f0, q[0]); rod(q, z, q, z + 2.3, 0.08, 0xe9e2d4); box(...q, [0.83, -0.56], 2.8, 2.8, z + 2.3, z + 2.5, { roof: Roof.PYRAMID, slope: 0.35, wc: c, rc: c }); };
  /** Tables, sunshades or loungers spread over an outline. */
  const spread = (p: P[], step: number, make: (q: P, k: number) => void) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); let k = 0; for (let y = Math.min(...ys) + 1; y < Math.max(...ys); y += step) for (let x = Math.min(...xs) + 1 + (Math.round(y / step) % 2) * step * 0.5; x < Math.max(...xs); x += step) if (inside(p, x, y) && !HOUSES.some(h => inside(h, x, y)) && !POOLS.some(h => inside(h, x, y))) make([x, y], k++); };

  // ---- the long wing: brick below, four floors of red panels and grey strips with white window shafts to the street
  { const g = low(WING), T = g + 14.2;
    prism(WING, g - 1, T, { wall: Wall.RIBBON, wc: WHITE, rc: 0xd9d4c8, roof: Roof.FLAT, floor: 3.2 });
    const w = wall(WING[0], WING[1]), e = wall(WING[1], WING[2]);
    for (let x = 0; x < w.d - 4; x += 6.4) {
      w.on(x, 4.2, g + 3.4, T + 0.5, 0.35, RED, { bright: true });
      w.on(x + 4.2, 2.2, g + 3.4, T + 0.5, 0.2, PALE);
      w.on(x + 4.9, 0.3, g + 3.4, T + 0.5, 0.45, GREY);
      for (let f = 0; f < 3; f++) w.on(x + 1.2, 1.8, g + 4.4 + f * 3.2, g + 6 + f * 3.2, 0.45, GLASS, hash(x, f, 4010) < 0.45 ? { neon: 0xffd48a } : {});
    }
    w.on(0, w.d, g - 1, g + 3.4, 0.5, BRICK); w.on(0, w.d, g + 3.4, g + 3.8, 0.9, TILE);
    e.on(0, e.d, g - 1, T + 0.5, 0.3, RED);
    for (let f = 0; f < 4; f++) e.on(2, e.d - 4, g + 1.2 + f * 3.2, g + 2.8 + f * 3.2, 0.4, GLASS);
    // the hotel's mark on a white square
    const art = [".######.", "#......#", "#.++++.#", "#.+....#", "#..++..#", "#....+.#", "#.++++.#", ".######."];
    box(WING[0][0] + w.u[0] * 26 + w.u[1] * 0.6, WING[0][1] + w.u[1] * 26 - w.u[0] * 0.6, w.u, 4.4, 0.3, g + 7.4, g + 13.2, plain(WHITE, WHITE, { sign: { text: "", art, colours: [RED, 0x2f8a5a], cell: 0.55, rise: 0.72, left: 0, up: 0 }, bright: true }));
    solar([[9853.5, 1086], [9893, 1056], [9899, 1063], [9860, 1094]], T + 0.8, [0.81, -0.59], 2.3);
    box(9846, 1090.5, [0.83, -0.56], 8, 8, T, T + 2.6, plain(WHITE, PALE));
  }
  // ---- the bistro at its head: white floors that step round, terraces on top
  { const g = low(BISTRO), T = g + 13;
    prism(BISTRO, g - 1, T, { wall: Wall.RIBBON, wc: WHITE, rc: 0xe4ded0, roof: Roof.FLAT, floor: 3.2 });
    prism([[9846, 1116], [9855, 1110], [9863, 1118.5], [9852.5, 1127]], T, T + 3, { wall: Wall.RIBBON, wc: WHITE, rc: 0xe4ded0, roof: Roof.FLAT, floor: 3 });
    for (const [x, y, r] of [[9866.5, 1108.5, 4.2], [9871, 1102, 3.4]]) { turn(x, y, [[g - 1, r], [g + 9.6, r]], WHITE); for (const z of [3.2, 6.4, 9.6]) turn(x, y, [[g + z - 0.3, r + 0.5], [g + z + 0.5, r + 0.5]], 0xfaf8f2); }
    for (let k = 0; k < 8; k++) { const q: P = [9848 + (k % 4) * 4.4, 1105 + Math.floor(k / 4) * 6 + (k % 4) * 3]; if (inside(BISTRO, ...q) && k % 3) { rod(q, T, q, T + 2.2, 0.08, 0xe9e2d4); turn(...q, [[T + 2.2, 1.3], [T + 2.4, 1.25], [T + 3, 0.1]], 0xf8f6f0); } }
  }
  // ---- the white house: three floors, arched windows, red pilasters at its corners, a tiled coping round the roof
  { const g = low(HOUSE), T = g + 11.4;
    prism(HOUSE, g - 1, T, { wall: Wall.PLAIN, wc: WHITE, rc: 0xdcd6c9, roof: Roof.FLAT, bright: true });
    const faces: [P, P][] = [[HOUSE[0], HOUSE[1]], [HOUSE[1], HOUSE[2]], [HOUSE[2], HOUSE[3]], [HOUSE[3], HOUSE[4]], [HOUSE[8], HOUSE[0]]];
    for (const [a, b] of faces) {
      const w = wall(a, b), n = Math.max(1, Math.round(w.d / 3.6)), bw = w.d / n;
      w.on(0, w.d, T + 0.4, T + 1.1, 0.8, TILE); w.on(0, w.d, g + 3.5, g + 4, 0.5, RED); w.on(0, w.d, g + 7.4, g + 7.7, 0.25, 0xd9cdb8);
      for (let k = 0; k <= n; k++) w.on(Math.min(w.d - 0.5, k * bw), 0.5, g - 0.5, T + 0.4, 0.3, k % 3 === 0 ? RED : WHITE);
      for (let k = 0; k < n; k++) {
        const x = k * bw + bw / 2;
        w.on(x - 1.1, 2.2, g + 0.2, g + 3, 0.12, GLASS, { neon: 0xffcf8a });
        w.on(x - 0.8, 1.6, g + 4.6, g + 6.6, 0.12, GLASS, hash(x, k, 4011) < 0.5 ? { neon: 0xffd48a } : {});
        // the arched ones above
        w.on(x - 0.85, 1.7, g + 8.2, g + 9.6, 0.14, GLASS); w.on(x - 0.65, 1.3, g + 9.6, g + 10, 0.14, GLASS); w.on(x - 0.35, 0.7, g + 10, g + 10.3, 0.14, GLASS);
        w.on(x - 1.05, 2.1, g + 7.95, g + 8.2, 0.35, RED);
      }
    }
    prism([[9906, 1097], [9921, 1086], [9933, 1101], [9916, 1113]], T, T + 1.6, plain(0xd8d2c4, 0xe2ddd0, { wall: Wall.PLAIN }));
    plant(HOUSE, T + 0.8, 16, 4001);
    box(9912, 1091, [0.83, -0.56], 4, 3, T, T + 1.2, plain(0xb98a68, 0xc49a78));
    // the name on the face to the garden
    const w = wall(HOUSE[3], HOUSE[4]), cell = 0.3, rise = cell / CP, text = "CLUB HOTEL SERA", l = (wide(text) + 3) * cell;
    box(HOUSE[3][0] + w.u[0] * w.d / 2 + w.u[1] * 0.7, HOUSE[3][1] + w.u[1] * w.d / 2 - w.u[0] * 0.7, w.u, l, 0.2, T - 0.9, T - 0.9 + rise * 6.4, plain(WHITE, WHITE, { sign: { text, colours: [RED], cell, rise, left: cell * 1.5, up: rise * 0.7 }, bright: true }));
  }
  // ---- houses under tiles, and the flat-roofed ones
  for (const [p, floors] of TILED) { const g = low(p), h = floors * 3.2; prism(p, g - 1, g + h, { wall: Wall.RIBBON, wc: WHITE, rc: TILE, roof: Roof.HIP, slope: 0.42, floor: 3.2 }); }
  for (const [i, [p, h, rc]] of FLATS.entries()) { const g = low(p); prism(p, g - 1, g + h, { wall: Wall.ARCHES, wc: WHITE, rc, roof: Roof.FLAT, seed: 4100 + i }); plant(p, g + h + 0.8, 3, 4110 + i); }

  // ---- the pool between the wing and the house: green borders, white sunshades, loungers
  for (let t = -9; t <= 9; t += 3) for (const e of [-7.2, 7.2]) { const q: P = [9885 + 0.83 * t + 0.56 * e, 1093.5 - 0.56 * t + 0.83 * e]; lounger(q, [e > 0 ? -0.56 : 0.56, e > 0 ? -0.83 : 0.83]); if (t % 2) parasol([q[0] + 1.4, q[1] - 0.6], 0xf8f6f0, 1.5); }
  // white columns by the water, as at the front of the house
  for (const t of [-10.5, -3.5, 3.5, 10.5]) { const q: P = [9885 + 0.83 * t + 0.56 * 6.2, 1093.5 - 0.56 * t + 0.83 * 6.2], z = heightAt(...q); turn(...q, [[z, 0.35], [z + 4.2, 0.3], [z + 4.4, 0.55], [z + 4.7, 0.55]], 0xf6f3ea); }

  // ---- terraces of tables: white pergolas by the lawn, the gazebo and its court
  slats([[9896, 1031], [9916, 1044], [9909, 1052], [9890, 1040]], 3.2, 0xf4f1ea, 1.2);
  spread([[9880, 1028], [9896, 1012], [9918, 1043], [9905, 1055]], 4.4, (q, k) => { if (k % 4 === 3) parasol(q, 0xf8f6f0); else table(q, 0xf8f6f0, k, 0x5b4636); });
  spread([[9871, 1000], [9889, 1001], [9893, 1022], [9878, 1028]], 4, (q, k) => { table(q, 0xf8f6f0, k, 0x4b4038); });
  { const q: P = [9873.5, 1038], z = heightAt(...q); for (let k = 0; k < 8; k++) rod([q[0] + Math.cos(k * 0.785) * 2.6, q[1] + Math.sin(k * 0.785) * 2.6], z, [q[0] + Math.cos(k * 0.785) * 2.6, q[1] + Math.sin(k * 0.785) * 2.6], z + 2.8, 0.14, 0xf6f3ea); turn(...q, [[z + 2.8, 3.1], [z + 3.2, 3], [z + 4.3, 1.6], [z + 4.7, 0.2]], TILE); }
  s.fountain([9882, 1043], 2);
  // ---- the lawn's paths and its little red sunshades
  for (const q of [[9930, 1046], [9936, 1042], [9958, 1038], [9963, 1042], [9968, 1035], [9958, 1046], [9972, 1031]] as P[]) awning(q, 0xc8463a);
  // ---- round the big pool: rows of white and red sunshades with loungers
  spread([[9962, 1036], [9978, 1022], [9998, 1042], [9992, 1048], [9981, 1038], [9970, 1050]], 3.6, (q, k) => { if (k % 2) lounger(q, [0.7, -0.7]); else parasol(q, k % 6 === 0 ? 0xc8463a : 0xf8f6f0, 1.6); });
  spread([[9981, 1057], [9996, 1045], [10006, 1053], [9995, 1066]], 3.8, (q, k) => { if (k % 2) lounger(q, [0.7, -0.7]); else parasol(q, 0xc8463a, 1.5); });

  // ---- the headland: the white tent hall, the tennis court's fence is the court's own, red sunshades, the round-ended bar
  { const p: P[] = [[9913, 956], [9924, 970], [9939, 965.5], [9926, 948]], g = low(p); prism(p, g - 0.5, g + 3.4, { wall: Wall.ARCHES, wc: WHITE, rc: 0xf6f4ee, roof: Roof.PLAIN }); prism([[9916, 956.5], [9925, 967], [9935.5, 964], [9925.5, 951.5]], g + 3.4, g + 4.4, { roof: Roof.HIP, slope: 0.25, wc: 0xf8f6f0, rc: 0xfbfaf5 }); }
  { const p: P[] = [[9929, 917], [9929, 908], [9937, 904.5], [9945, 912], [9938.5, 924], [9931.5, 923]], g = low(p); prism(p, g - 0.5, g + 3.6, { wall: Wall.ARCHES, wc: WHITE, rc: 0x8a4a3e, roof: Roof.HIP, slope: 0.22 }); }
  for (const q of [[9906, 926], [9910.5, 929], [9908, 921.5], [9913, 924], [9917.5, 918], [9911, 917], [9915.5, 913], [9904, 932]] as P[]) awning(q, 0xc8463a);
  // the big deck with its pale boards, the square of tiles at the corner
  { const z = low([[9945, 915], [9970, 928], [9962, 940], [9938, 926]]); prism([[9939, 925], [9950, 909.5], [9975, 924], [9963, 940]], z - 0.5, z + 0.4, plain(0xd8d2c6, 0xe9e5da)); }
  spread([[9950, 930], [9972, 929], [9975, 936], [9955, 945]], 3.4, (q, k) => lounger(q, [0.5, -0.86], k % 5 ? 0xf8f6f0 : 0xc8463a));
  // the straw sunshades on the shingle in their rows
  spread([[9970, 972], [9995, 968], [10004, 992], [9978, 1000]], 4, q => { const z = heightAt(...q); rod(q, z, q, z + 2, 0.08, 0x7a5a3c); turn(...q, [[z + 1.8, 1.5], [z + 2.05, 1.45], [z + 2.7, 0.1]], 0x8a6a48); lounger([q[0] + 1.1, q[1] - 0.4], [0.6, -0.8]); });
  // the restaurant at the east tip and the decks along the sea
  spread([[9984, 994], [10004, 977], [10022, 992], [10005, 1011]], 4.2, (q, k) => { if (k % 3 === 0) awning(q, 0xc8463a); else table(q, 0xf8f6f0, k, 0x5b4636); });
  spread([[9984, 926], [10000, 938], [9992, 948], [9979, 938]], 3.6, (q, k) => { if (k % 2) lounger(q, [0.6, -0.8]); else awning(q, 0xc8463a); });
  // along the long pool: rows of loungers, red sunshades behind them
  for (let t = 0; t < 26; t += 2.6) { const x = 9926 + t * 0.83, y = 929 + t * 0.56; if (POOLS.some(p => inside(p, x, y))) continue; lounger([x, y], [-0.56, 0.83], 0xf8f6f0); if (t % 5.2 < 2) awning([x + 2, y - 3], 0xc8463a); }
  for (let t = 0; t < 20; t += 2.6) lounger([9921 + t * 0.83, 941 + t * 0.56], [0.56, -0.83]);
  // the white arcade that holds the terraces up over the water
  { const l: P[] = [[9906, 904], [9918.5, 889], [9940, 902], [9959, 915], [9984, 925.5], [10001, 939.5], [10014, 954]];
    for (let i = 0; i + 1 < l.length; i++) walk([l[i], l[i + 1]], 3.2, 0.4, (x, y, dx, dy) => { const z = heightAt(x, y) + 1.2; box(x, y, [dx, dy], 0.7, 0.7, -0.5, z, plain(WHITE)); box(x + dx * 1.6, y + dy * 1.6, [dx, dy], 3.3, 0.7, z - 0.55, z, plain(WHITE)); box(x + dx * 1.6, y + dy * 1.6, [dx, dy], 3.3, 0.45, z + 0.7, z + 0.9, plain(TILE)); }); }
  // the red roofed gallery out at the tip, the pier on its posts
  for (let t = 0; t < 1; t += 0.14) { const x = 10010 + t * 9, y = 955 + t * 22, z = heightAt(x, y); box(x, y, [0.38, 0.92], 3.4, 3, z + 2.4, z + 2.7, plain(0xa8332c, 0xb84038, { airy: true })); rod([x - 1.2, y], z - 0.5, [x - 1.2, y], z + 2.4, 0.11, WHITE); rod([x + 1.2, y], z - 0.5, [x + 1.2, y], z + 2.4, 0.11, WHITE); }
  { const a: P = [9986, 925], u: P = [0.55, -0.83]; for (let t = 0; t < 20; t += 2) { const x = a[0] + u[0] * t, y = a[1] + u[1] * t; box(x, y, u, 2.05, 2.6, 0.7, 0.95, plain(0x9a7452, 0xb08a62)); if (t % 4 === 0) for (const e of [-1.1, 1.1]) turn(x + 0.83 * e, y + 0.55 * e, [[-0.6, 0.2], [1.7, 0.2]], 0x6d5138); } prism(rect([a[0] + u[0] * 22, a[1] + u[1] * 22], u, 5, 7), 0.7, 0.95, plain(0x9a7452, 0xb08a62)); }
  // ---- the beach east of the gardens: red sunshades in rows, two long white awnings
  for (const [x, y] of [[10026, 1046], [10033, 1052]] as P[]) { const z = heightAt(x, y); for (const e of [-9, -3, 3, 9]) for (const f of [-2.4, 2.4]) rod([x + 0.86 * e - 0.5 * f, y + 0.5 * e + 0.86 * f], z - 0.3, [x + 0.86 * e - 0.5 * f, y + 0.5 * e + 0.86 * f], z + 2.6, 0.08, 0xd9d3c6); box(x, y, [0.86, 0.5], 20, 5.4, z + 2.6, z + 2.9, { roof: Roof.TENT, slope: 0.25, wc: 0xf8f6f0, rc: 0xf8f6f0 }); }
  spread([[10008, 1040], [10036, 1018], [10062, 1046], [10040, 1074], [10028, 1066], [10040, 1052], [10024, 1036]], 4.2, (q, k) => { const z = heightAt(...q); if (z < 0.2) return; rod(q, z, q, z + 2, 0.07, 0xe9e2d4); turn(...q, [[z + 1.9, 1.35], [z + 2.1, 1.3], [z + 2.6, 0.1]], pick([0xc8463a, 0xc8463a, 0x2f7a78], hash(k, 4201))); if (hash(k, 4202) < 0.7) lounger([q[0] + 0.9, q[1] - 0.9], [0.5, -0.86]); });

  // lamps about the pools, the paths and the decks
  for (const [x, y] of [[9874, 1093], [9896, 1085], [9908, 1055], [9930, 1050], [9933, 1020], [9944, 1008], [9958, 1026], [9972, 1045], [9992, 1052], [9975, 1032], [9890, 1025], [9884, 1005], [9918, 940], [9945, 945], [9958, 928], [9915, 915], [9933, 912], [9972, 930], [9994, 943], [10008, 960], [9998, 990], [9972, 985], [9946, 970], [9906, 958]]) s.lamp([x, y], 3.4);
  // ---- people by the water and at the tables
  for (let k = 0; k < 150; k++) { const x = 9900 + hash(k, 4203) * 130, y = 910 + hash(k, 4204) * 150; if (s.floor([x, y]) > 0.6 && !HOUSES.some(h => inside(h, x, y))) person(x, y, 40000 + k); }
  // ---- the gardens: palms along the paths and pools, clipped hedges round the lawn
  for (const [i, [x, y]] of [[9918, 1050], [9923, 1054], [9946, 1050], [9949, 1030], [9947, 1014], [9916, 1012], [9914, 1024], [9928, 1003], [9937, 958], [9941, 972], [9949, 985], [9920, 944], [9957, 1056], [9964, 1052], [9990, 1032], [9996, 1027], [10005, 1042], [9874, 1070], [9868, 1076], [9879, 1066], [9896, 1108], [9896, 1120], [9874, 1090], [9870, 1096], [9984, 1088], [9970, 1098], [9958, 1105], [9955, 994], [9962, 988], [9906, 1008]].entries()) palm([x, y], 6.5 + hash(i, 4205) * 4, 4300 + i);
  hedge([[9919, 1008], [9918, 1038], [9926, 1048]], 0.6, 1, 4210); hedge([[9944, 1046], [9945, 1010]], 0.6, 1, 4211);
  // the thick green of the garden between the houses
  for (const [c, x0, y0, w, h] of [[34, 9932, 968, 30, 36], [26, 9905, 975, 22, 26], [22, 9946, 1005, 14, 34], [18, 9860, 996, 14, 30], [20, 9908, 1052, 40, 8], [26, 9868, 1118, 60, 12]]) for (let k = 0; k < c; k++) { const q: P = [x0 + hash(k, x0, 4212) * w, y0 + hash(k, y0, 4213) * h], r = 1.3 + hash(k, c, 4214) * 1.9; if (!HOUSES.some(p => inside(p, q[0], q[1])) && !POOLS.some(p => inside(p, q[0], q[1])) && s.clear(q[0], q[1], r * 0.6)) s.tree(q, r, hash(k, 4215) < 0.25 ? "pine" : "leaf", 4500 + k + x0); }
  // the trees between the wing and the wall
  for (let k = 0; k < 70; k++) { const x = 9842 + hash(k, 4206) * 55, y = 1035 + hash(k, 4207) * 55, r = 1.2 + hash(k, 4208) * 1.8; if (y < 1083 - (x - 9840) * 0.67 && x > 9856 - (y - 1035) * 0.3 && s.clear(x, y, r * 0.6)) { if (k % 4) s.tree([x, y], r, "leaf", 4400 + k); else bush(x, y, 1, 4400 + k); } }
  rail([[9891.8, 947], [9895, 931], [9905, 906]], 0xf4f1ea, 0.07);
}

export const sera: Resort = {
  name: "Club Hotel Sera",
  zone: [[9826, 1147], [9822, 1112], [9836, 1074], [9848, 1050], [9860, 1010], [9877, 975], [9892, 947], [9896, 928], [9906, 902], [9919, 886], [9945, 902], [9962, 914], [9988, 925], [10005, 939], [10019, 954], [10027, 974], [10040, 992], [10040, 1016], [10064, 1048], [10042, 1080], [10014, 1064], [9972, 1096], [9946, 1119], [9933, 1127], [9907, 1129], [9888, 1132], [9866, 1138], [9840, 1152]],
  pools: [{ p: POOLS[0], rim: 1.1 }, ...POOLS.slice(1).map(p => ({ p }))],
  courts: [{ kind: "tennis", at: COURT, u: [0.42, -0.91], l: 29, w: 14, inner: C.CLAY, fence: 3.2 }],
  edges: [{ l: [[9824, 1110], [9838, 1074], [9850, 1049], [9862, 1010], [9879, 974], [9894, 946]], kind: "wall", h: 2.8, c: BRICK, cap: TILE, w: 0.6 }],
  ground(gr) {
    gr.paint(this.zone, C.GARDEN);
    // the drive under the trees behind the wing, the yards
    gr.paint([[9828, 1100], [9842, 1086], [9894, 1050], [9884, 1038], [9850, 1055], [9836, 1076]], C.PAVE);
    gr.paint([[9840, 1134], [9866, 1136], [9892, 1131], [9933, 1126], [9972, 1095], [9996, 1076], [9984, 1062], [9960, 1090], [9948, 1096], [9930, 1062], [9902, 1050], [9874, 1070], [9872, 1110]], C.PAVE);
    gr.paint([[9868, 1086], [9890, 1071], [9901, 1087], [9879, 1102]], C.PITCH);
    gr.paint([[9857, 1040], [9874, 1052], [9916, 1056], [9926, 1048], [9916, 1010], [9908, 988], [9890, 990], [9872, 998], [9862, 1020]], C.TERRACE);
    gr.paint([[9958, 1042], [9974, 1028], [10000, 1042], [10014, 1058], [10000, 1070], [9984, 1084], [9952, 1062]], C.TERRACE);
    gr.paint([[9920, 1008], [9944, 1008], [9946, 1046], [9932, 1050], [9918, 1040]], C.LAWN);
    gr.paint(ROCK, C.TERRACE);
    gr.paint([[9918, 888.5], [9940, 901], [9959, 914], [9978, 922], [9967, 940], [9938, 930], [9912, 920], [9903, 912]], C.MARBLE);
    gr.paint([[9968, 972], [9996, 966], [10006, 994], [9978, 1002]], C.SHINGLE);
    gr.paint([[10006, 1036], [10036, 1014], [10048, 1028], [10064, 1048], [10042, 1080], [10028, 1070]], C.SAND);
    gr.way([[9933, 1048], [9932.5, 1028], [9930, 1006], [9932, 995], [9945, 970]], 2, C.WOOD);
    gr.way([[9906, 1000], [9920, 1002], [9944, 1008], [9958, 1024], [9968, 1036]], 2.4, C.PAVE);
  },
  shapes,
  tree: (x, y, r) => (HOUSES.some(p => inside(p, x, y)) || POOLS.some(p => inside(p, x, y)) || inside(ROCK, x, y) || (x > 10004 && y > 1012 && y < 1078) || Math.hypot(x - COURT[0], y - COURT[1]) < 17 ? null : r > 2.6 && hash(Math.round(x), Math.round(y), 4209) < 0.3 ? "pine" : r > 1.1 ? "leaf" : "bush"),
};
