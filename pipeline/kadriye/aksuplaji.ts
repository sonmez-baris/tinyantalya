// Trendy Lara's beach on the east bank of the Aksu's mouth (the hotel stands across the river in Kundu and brings its guests over by boat): the promenade with its young
// palms from the boat landing, five blocks of white sunshades on a 3 m grid with two boardwalks between them, the two beach restaurants under their flat roofs, the white
// cabanas, the screen wall and the fence down to the water, the loungers left along the sea, the scrub behind the beach.
// Measured from the satellite (autumn 2026, the 4 px/m set and Google's closest view), OpenStreetMap (the promenade, the track), the hotel's and its guests'
// photographs of the beach (trendy.com.tr, dugun.com, Google Maps): wooden decks with rope railings, big cream parasols, white loungers, lifeguard chairs.
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { centroid, hash, inside, walk } from "../grid.ts";
import { type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof } from "../shapes.ts";
import { ZONES } from "./zones.ts";

/** A frame turned `deg` degrees: `a` along the shore, `b` inland. */
const frame = (deg: number) => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), u: P = [c, s], n: P = [-s, c], at = (a: number, b: number): P => [a * c - b * s, a * s + b * c];
  return { u, n, at, rect: (a0: number, a1: number, b0: number, b1: number): P[] => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)] };
};
/** The sunshades, the walks and the volleyball court lie at 39 degrees; the buildings, the walls and the road behind at 31. */
const L = frame(39), H = frame(31);

/** The five blocks of sunshades as the satellite shows them, west to east: the first pole's `a` and `b`, then row by row towards the sea; O: open, else closed. */
const BLOCKS: [number, number, string[]][] = [
  [18755.25, -6321.75, ["O--O-O", "-OO-OO", "OOO-OO", "--O---", "O-OO--", "-O-O-O", "OO-OOO", "-O-OOO", "-OOOOO"]],
  [18775.5, -6321.75, ["O-------O", "---OOO---", "OOO----OO", "OO-O--OO-", "OOO-O-OOO", "O-OO-OOOO", "----OO--O", "OOOOO-OO-", "O-OOO---O"]],
  [18805.5, -6330.75, ["--O------", "-------O-", "------OO-", "-OOO---O-", "-----OOO-", "-OOO-OOO-"]],
  [18835.5, -6333.75, ["---O-O-", "--OO---", "O-----O", "-------", "OOOOO-O", "-OO-OO-", "-O-O---"]],
  [18858.5, -6333.75, ["-O---O-", "O--O-O-", "--O-O--", "-OO---O", "OO--OOO", "-OO-O-O", "OOO-OOO"]],
];

/** The loose loungers along the sea and at the east end, x y as the satellite shows them. */
const BEDS = "18555.2 6831.1,18555.8 6811,18556 6831.7,18556.7 6811.7,18557.5 6812.3,18558.5 6813.6,18559.4 6814.5,18560.1 6815,18564.5 6828.5,18564.7 6831.1,18565.1 6829,18565.8 6832.4,18566.3 6832.9,18566.9 6821.4,18567 6827.7,18567.5 6821.9,18567.7 6833.7,18570.1 6832.9,18570.7 6833.4,18571.5 6828.9,18572.1 6829.4,18573.5 6830,18574 6830.4,18574.1 6839.2,18574.6 6839.6,18575.2 6834.8,18576 6835.5,18576.5 6840.8,18576.6 6827,18577.4 6845.4,18577.4 6827.6,18578 6845.8,18578.5 6842.8,18578.5 6831.5,18578.9 6828.6,18579 6846.3,18579 6831.9,18580.2 6833.2,18580.4 6847.5,18580.8 6833.7,18581.2 6843.9,18581.7 6834.5,18582.2 6849.8,18582.2 6835,18583.1 6850.8,18583.3 6835.5,18584 6836.1,18585.5 6839,18585.6 6832.4,18586.2 6848.8,18586.3 6839.6,18586.3 6833.9,18587 6840.2,18587.8 6840.8,18588.6 6847.5,18589 6841.4,18589.3 6850.3,18590.6 6851,18590.7 6835.9,18591.3 6838.3,18592 6836.6,18592.1 6838.9,18593.4 6840.1,18594.4 6854.3,18594.6 6848.5,18595.3 6840.6,18596 6856.2,18598.1 6843,18598.4 6857.4,18598.6 6852,18598.8 6856.2,18599.3 6841.8,18599.3 6852.4,18600.2 6853,18601.6 6853.6,18602.8 6854.6,18603.5 6860.3,18603.6 6848.2,18604 6846.8,18604.2 6860.7,18605.6 6861.2,18607.5 6862.1,18607.8 6851.8,18608.3 6862.7,18608.7 6857.7,18608.9 6851.2,18609.8 6863.3,18611 6864.3,18612.3 6851.1,18612.9 6851.7,18613.5 6857.2,18613.8 6852.2,18614.8 6857.5,18617.8 6861.7,18619.5 6865.8,18620.6 6857,18620.9 6866.2,18622.3 6869.9,18623.1 6861.6,18623.5 6870.4,18624 6861.7,18627.3 6867.1,18628 6867.5,18630.6 6871,18631.4 6871.6,18633.1 6860.1,18633.2 6867.8,18633.6 6871.8,18633.7 6860.2,18634.4 6872.1,18635.5 6872.8,18636.3 6873.4,18636.8 6861.9,18637.1 6876.7,18637.6 6869.9,18637.8 6861.9,18638.3 6870.7,18641.5 6871.9,18642.1 6872.4,18642.9 6886.6,18643.6 6887.1,18644.3 6874,18645.3 6874.5,18646.2 6875.3,18646.8 6875.7,18646.9 6888.6,18648.1 6876.9,18648.2 6878.3,18649 6878.9,18649.7 6879.4,18655.3 6878.7,18656.8 6879,18657 6875,18657.3 6890.3,18657.8 6875.7,18658 6880.4,18658.8 6891,18660.3 6881.6,18661.2 6882.3,18663.7 6884.2,18664.5 6884.8,18667.1 6890.3,18667.7 6909.6,18668.1 6887.6,18668.2 6891,18668.4 6910.2,18669.5 6911.6,18671.1 6889.9,18671.8 6890.3,18673.4 6891.9,18673.9 6899.7,18674 6892.5,18676.7 6900.6,18677.9 6894.6,18678.1 6906.1,18678.4 6895.3,18679 6906.8,18679.8 6907.5,18682.4 6908.7,18683.4 6905.2,18683.6 6909.5,18684.1 6905.7,18684.8 6906.3,18689.4 6909.8";

/** The scrub behind the beach, the sand with tufts behind the back fence, the dirt track along it. */
const SCRUB: P[] = [[18494, 6868], [18499, 6874], [18501, 6886], [18505, 6893], [18504, 6903], [18509, 6912], [18508, 6923], [18511, 6932], [18517, 6936], [18522, 6942], [18529, 6935], [18537, 6937], [18544, 6934], [18551, 6943], [18560, 6946], [18563, 6954], [18568, 6961], [18565, 6969], [18567, 6977], [18561, 6983], [18562, 6989], [18554, 6994], [18548, 6999], [18541, 7003], [18535, 7005], [18530, 7000], [18522, 6998], [18515, 6993], [18509, 6992], [18505, 6997], [18503, 7006], [18500, 7012], [18497, 7019], [18494, 7020]];
const DUNE: P[] = [[18596, 6924], [18673.4, 6980], [18678, 6986], [18710, 7005], [18712, 7012], [18670, 7003], [18575, 7018], [18567, 7013], [18569, 7006], [18562, 6998], [18566, 6990], [18564, 6984], [18570, 6977], [18568, 6969], [18573, 6962], [18571, 6955], [18577, 6951], [18576, 6946], [18582, 6948], [18586, 6943], [18592, 6947], [18594, 6938], [18590, 6933], [18594, 6929]];
const TRACK: P[] = [[18564, 7024], [18588, 7014], [18620, 6997], [18653, 6981], [18660, 6979], [18668, 6982], [18690, 6998], [18706, 7012]];
/** The promenade from the boat landing to the sunshades (OSM's path), and the two boardwalks down the beach. */
const PROM: P[] = [[18494, 6861.5], L.at(18698, -6317), L.at(18803, -6317)];
const WALKS: P[][] = [[L.at(18772.8, -6316), L.at(18772.8, -6367)], [L.at(18802.4, -6302), L.at(18802.4, -6363)]];
/** The clipped hedge between the beach and the car park, zigzagging up to the first restaurant. */
const HEDGE: P[] = [[18497.6, 6834], [18497, 6851], [18501, 6852.6], [18506, 6855.3], [18509, 6854.3], [18513, 6852.2], [18514.6, 6853.4], [18515, 6858], [18517, 6862]];

const WHITE = 0xf6f2ea, CREAM = 0xece3d0, TIMBER = 0xb78a5c, BOARD = 0xc6a075, ROOF = 0xc9b8ae, ROOF_EDGE = 0xa8948a;
/** The rocks of the mole's bank that reach into the zone at its south-west end. */
const BANK: P[] = [[18494.2, 6765], [18508.6, 6758.5], [18504.4, 6762], [18500.6, 6770], [18498.6, 6780], [18498.6, 6793], [18500.6, 6808], [18504, 6822], [18499.5, 6835], [18494.2, 6835]];

/** A sunshade of the blocks: two white loungers that look to the sea, a little table, and the canvas open or furled. */
function sunshade(s: Stage, q: P, open: boolean, seed: number) {
  const { box, turn, lounger, person, heightAt, on } = s, z = heightAt(...q); if (!on(q)) return;
  const at = (e: number, f: number): P => [q[0] + L.u[0] * e + L.n[0] * f, q[1] + L.u[1] * e + L.n[1] * f];
  for (const e of [-0.72, 0.72]) { const b = at(e, -0.8 + (hash(seed, e > 0 ? 1 : 2) - 0.5) * 0.3); lounger(b, L.n); if (hash(seed, e > 0 ? 3 : 4) < 0.16) box(...b, L.n, 1.2, 0.56, z + 0.4, z + 0.47, plain(pick([0x2f7fb0, 0xd9582f, 0x3f9a6a, 0xf0c33c, 0xc8506a], hash(seed, 5)))); }
  turn(...q, [[z, 0.07], [z + 2.3, 0.07]], 0xd9d3c4);
  turn(...at(0, -0.2), [[z + 0.45, 0.24], [z + 0.55, 0.24]], WHITE);
  if (open) turn(...q, [[z + 2.15, 1.08], [z + 2.28, 1.05], [z + 2.62, 0.07]], WHITE);
  else turn(...q, [[z + 1.1, 0.2], [z + 1.5, 0.34], [z + 2.7, 0.06]], CREAM);
  if (hash(seed, 7) < 0.05) person(...at(1.5, -0.8), seed);
}

/** A white canvas roof on four posts with a bed or a sofa under it. */
function cabana(s: Stage, p: P[], seed: number, h = 2.6, bed = true) {
  const { prism, box, rod, heightAt } = s, z = heightAt(...p[0]), m: P = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2];
  for (const q of p) rod(q, z, q, z + h, 0.09, 0xf4f1ea);
  if (bed) { box(...m, H.u, 2.4, 1.6, z + 0.1, z + 0.55, plain(0xb99a74, WHITE)); box(m[0] + H.n[0] * 0.65, m[1] + H.n[1] * 0.65, H.u, 2.4, 0.3, z + 0.55, z + 0.95, plain(0xd9cdb8, pick([0xd9cdb8, 0xf6f2ea, 0x8fb6cc], hash(seed, 1)))); }
  prism(p, z + h, z + h + 0.25, { roof: Roof.TENT, slope: 0.22, wc: WHITE, rc: 0xfbf8f1, neon: 0x6e5636 });
}

/** A beach restaurant: a boarded deck with rope railings, the timber kitchen at its back, tables, a flat greyish-pink roof on posts with a raised pale panel in it. */
function restaurant(s: Stage, a0: number, a1: number, b0: number, b1: number, h: number, seed: number, o: { kitchen?: boolean; lantern?: [number, number, number, number] } = {}) {
  const { prism, box, rod, turn, person, lamp, heightAt } = s, deck = H.rect(a0, a1, b0, b1), z = Math.max(...deck.map(q => heightAt(...q))), f = z + 0.4;
  prism(deck, z - 0.4, f, { roof: Roof.PLAIN, wc: 0x9c7a56, rc: BOARD });
  for (let b = b0 + 0.7; b < b1 - 0.2; b += 0.7) box(...H.at((a0 + a1) / 2, b), H.u, a1 - a0 - 0.2, 0.09, f, f + 0.03, plain(0x9c7a56));
  if (o.kitchen !== false) {
    const k0 = b1 - 3.2, k = H.rect(a0 + 0.4, a1 - 0.4, k0, b1 - 0.3);
    prism(k, f, z + h - 0.1, { wc: TIMBER, rc: 0x9c7a56 });
    for (let a = a0 + 1.1; a < a1 - 1; a += 0.55) box(...H.at(a, k0 - 0.06), H.u, 0.12, 0.08, f, z + h - 0.3, plain(0x8a6540));
    for (let a = a0 + 3, i = 0; a < a1 - 2.5; a += 5.2, i++) { box(...H.at(a, k0 - 0.14), H.u, i % 2 ? 2.6 : 1.1, 0.12, f + (i % 2 ? 1.1 : 0), f + 2.1, plain(0x3b332c, 0x3b332c, { neon: i % 2 ? 0xffd48a : undefined })); }
    box(...H.at((a0 + a1) / 2, k0 - 0.9), H.u, (a1 - a0) * 0.45, 0.6, f, f + 1.05, plain(0x6d4f34, 0xe9e2d4));
  }
  // tables and chairs at the open front, seen under the roof's edge
  for (let a = a0 + 1.6, i = 0; a < a1 - 1.2; a += 2.7, i++) for (let j = 0, b = b0 + 1.1; j < 2 && b < b1 - 3.6; j++, b += 2.3) {
    const q = H.at(a, b), k = seed + i * 7 + j; box(...q, H.u, 0.95, 0.95, f + 0.62, f + 0.74, plain(0x8a6540, 0xa87c52)); turn(...q, [[f, 0.08], [f + 0.62, 0.08]], 0x4b4038);
    for (const e of [-0.85, 0.85]) { const c = H.at(a + e, b); box(...c, H.u, 0.5, 0.55, f, f + 0.5, plain(0x3f342c, 0x54463a)); box(...H.at(a + e * 1.28, b), H.u, 0.1, 0.55, f + 0.5, f + 0.95, plain(0x3f342c)); }
    if (hash(k, 9) < 0.3) person(...H.at(a + 0.5, b - 0.7), k + 700);
  }
  // wooden posts with two white ropes, a gap in the front for the way in
  for (const [p, q] of [[H.at(a0, b0), H.at(a1, b0)], [H.at(a0, b0), H.at(a0, b1 - 3.2)], [H.at(a1, b0), H.at(a1, b1 - 3.2)]] as [P, P][]) {
    const u = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 2);
    for (let i = 0; i <= n; i++) { const t = (l * i) / n, m: P = [p[0] + u[0] * t, p[1] + u[1] * t]; rod(m, f, m, f + 1.05, 0.09, 0x9c6e44); if (i < n && i !== Math.floor(n / 2)) for (const r of [0.55, 0.9]) rod(m, f + r, [m[0] + (u[0] * l) / n, m[1] + (u[1] * l) / n], f + r, 0.04, 0xf4f1ea); }
  }
  for (let a = a0 + 0.2, n = Math.round((a1 - a0) / 5); a <= a1; a += (a1 - a0 - 0.4) / n) for (const b of [b0 + 0.2, b1 - 0.2]) rod(H.at(a, b), f, H.at(a, b), z + h, 0.1, 0xd9d3c4);
  prism(deck, z + h, z + h + 0.3, { roof: Roof.PLAIN, wc: ROOF_EDGE, rc: ROOF });
  // a warm strip of light under the front eave, seams across the roof
  box(...H.at((a0 + a1) / 2, b0 - 0.02), H.u, a1 - a0 - 0.6, 0.1, z + h - 0.18, z + h, plain(0xd9ccbb, 0xd9ccbb, { neon: 0xffc978, airy: true }));
  for (let a = a0 + 4.2; a < a1 - 2; a += 4.2) box(...H.at(a, (b0 + b1) / 2), H.n, b1 - b0 - 0.2, 0.12, z + h + 0.3, z + h + 0.34, plain(0xbba99f));
  if (o.lantern) { const [c0, c1, d0, d1] = o.lantern; prism(H.rect(c0, c1, d0, d1), z + h + 0.3, z + h + 0.75, { roof: Roof.FLAT, wc: 0xb4a294, rc: 0xe4d8c6 }); }
  for (const a of [a0 - 0.5, a1 + 0.5]) lamp(H.at(a, b0 - 0.6), 3.4);
}

/** A young fan palm of the promenade: a short shaggy trunk and a head of stiff fans. */
function fanPalm(s: Stage, q: P, seed: number) {
  if (!s.on(q)) return;
  const z = s.heightAt(...q), h = 1.5 + hash(seed, 1) * 0.8;
  s.turn(...q, [[z, 0.24], [z + h * 0.7, 0.2], [z + h, 0.34]], 0x7a654c);
  for (let k = 0; k < 9; k++) {
    const a = k * 0.698 + hash(seed, 2) * 6, r = 0.9 + hash(seed, k, 3) * 0.55, up = k % 3 === 0 ? 0.8 : k % 3 === 1 ? 0.25 : -0.25, tip: P = [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r];
    s.rod(q, z + h + 0.15, tip, z + h + 0.15 + up, 0.17, k % 2 ? 0x5f7f35 : 0x76963c);
    s.rod(tip, z + h + 0.15 + up, [q[0] + Math.cos(a) * r * 1.45, q[1] + Math.sin(a) * r * 1.45], z + h + up - 0.25, 0.09, 0x8aa648);
  }
}

function shapes(s: Stage) {
  const { prism, box, turn, rod, tree, lamp, hedge, rail, bush, boulder, table, lounger, parasol, person, car, flags, heightAt, clear, on } = s;
  const g = (q: P) => heightAt(...q);

  BLOCKS.forEach(([a0, b0, rows], k) => rows.forEach((row, j) => [...row].forEach((v, i) => sunshade(s, L.at(a0 + i * 3, b0 - j * 3), v === "O", k * 1000 + j * 40 + i + 11000))));
  // loungers left along the water, heads inland; some with a towel or somebody on them
  BEDS.split(",").forEach((v, i) => {
    const q = v.split(" ").map(Number) as P; if (!on(q)) return;
    const u: P = hash(i, 21) < 0.85 ? L.n : unit([0, 0], [L.n[0] + L.u[0] * 0.5, L.n[1] + L.u[1] * 0.5]); lounger(q, u);
    if (hash(i, 22) < 0.14) box(...q, u, 1.3, 0.55, g(q) + 0.4, g(q) + 0.47, plain(pick([0x2f7fb0, 0xd9582f, 0x3f9a6a, 0xf0c33c, 0xc8506a], hash(i, 23))));
    else if (hash(i, 24) < 0.07) person(q[0], q[1], i + 12000);
  });
  // the two lifeguard chairs of dark wood, a red umbrella over each
  for (const q of [[18610.8, 6870.2], [18661, 6902.2]] as P[]) {
    const z = g(q), at = (e: number, f: number): P => [q[0] + L.u[0] * e + L.n[0] * f, q[1] + L.u[1] * e + L.n[1] * f];
    for (const e of [-1, 1]) for (const f of [-1, 1]) rod(at(e * 0.95, f * 0.95), z, at(e * 0.55, f * 0.55), z + 2.7, 0.11, 0x5a3b28);
    for (const h of [0.9, 1.8]) rod(at(-0.8, -0.8), z + h, at(0.8, -0.8), z + h, 0.06, 0x5a3b28);
    box(...q, L.u, 1.4, 1.4, z + 2.6, z + 2.8, plain(0x6a4630, 0x9c6e44)); box(...at(0, 0.6), L.u, 1.4, 0.14, z + 2.8, z + 3.8, plain(0x6a4630, 0x8a5c3c));
    for (const e of [-0.65, 0.65]) rod(at(e, 0.6), z + 2.8, at(e, 0.6), z + 4.4, 0.06, 0xf4f1ea);
    turn(...q, [[z + 4.3, 1.2], [z + 4.45, 1.15], [z + 4.95, 0.08]], 0xd8482c);
    person(q[0], q[1] - 0.2, Math.round(q[0])); box(...at(0.3, -1.3), L.u, 0.9, 0.7, z, z + 0.35, plain(0xf6f2ea));
  }
  // the ring somebody dug in the wet sand
  for (let k = 0; k < 16; k++) { const a = k * 0.3927, q: P = [18670.6 + Math.cos(a) * 1.7 * L.u[0] - Math.sin(a) * L.u[1], 6878.3 + Math.cos(a) * 1.7 * L.u[1] + Math.sin(a) * L.u[0]]; turn(...q, [[g(q), 0.34], [g(q) + 0.3, 0.14]], 0xb29c78); }

  // ---- the first restaurant, by the landing ----
  restaurant(s, 19406, 19431.3, -3667.8, -3657.6, 3.1, 13000, { lantern: [19415.2, 19420.8, -3662, -3658.4] });
  restaurant(s, 19434, 19443.3, -3660, -3652.6, 3.1, 13500, { kitchen: false });
  // the white awnings behind it: two vaulted ones over the west half, a flat one by the east end
  for (const [a0, a1] of [[19413, 19416.4], [19416.6, 19420]]) prism(H.rect(a0, a1, -3657.5, -3654.9), g(H.at(a0, -3656)) + 2.9, g(H.at(a0, -3656)) + 3.15, { roof: Roof.TENT, slope: 0.5, wc: WHITE, rc: 0xfbf8f1 });
  prism(H.rect(19425, 19431.2, -3657.5, -3654.7), g(H.at(19428, -3656)) + 2.9, g(H.at(19428, -3656)) + 3.15, { roof: Roof.SEAM, wc: WHITE, rc: 0xfbf8f1 });
  for (const a of [19413.2, 19419.8, 19425.2, 19431]) rod(H.at(a, -3655), g(H.at(a, -3655)), H.at(a, -3655), g(H.at(a, -3655)) + 3, 0.09, 0xd9d3c4);
  cabana(s, H.rect(19435, 19438.7, -3663.8, -3661.3), 13600); cabana(s, H.rect(19439.4, 19443.5, -3665.5, -3661.3), 13601);
  // bins, a stand with towels and a lamp by the way through
  for (const [a, b] of [[19432, -3661], [19432.6, -3664.5], [19404.8, -3668.4]]) { const q = H.at(a, b); turn(...q, [[g(q), 0.32], [g(q) + 0.95, 0.32], [g(q) + 1.1, 0.14]], 0xb9bfc2); }

  // ---- the second restaurant, at the east end ----
  restaurant(s, 19579.1, 19604.8, -3662.4, -3652.3, 3.6, 14000, { lantern: [19588.2, 19594.1, -3656.6, -3652.6] });
  restaurant(s, 19608.6, 19618.6, -3652.1, -3644.8, 3.4, 14500, { kitchen: false });
  cabana(s, H.rect(19589.7, 19593.6, -3650.2, -3647.4), 14600, 3.6, false);
  // the two white sheds of the bar and the showers behind the deck
  for (const [b0, b1, h] of [[-3648.3, -3645.6, 3.1], [-3651.7, -3648.6, 2.8]]) { const p = H.rect(19601.4, 19608, b0, b1), z = g(p[0]); prism(p, z - 0.4, z + h, { wc: 0xe9e4da, rc: WHITE, roof: Roof.FLAT }); box(...H.at(19603, b0 - 0.05), H.u, 1, 0.1, z, z + 2.1, plain(0x6a6660)); }
  cabana(s, H.rect(19610, 19613.6, -3656.1, -3653.5), 14601); cabana(s, H.rect(19614.6, 19618.8, -3657.8, -3653.3), 14602);
  // the upper terrace towards the road: tables under furled parasols
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const q = H.at(19610.6 + i * 2.7, -3643 + j * 2.6); table(q, 0xf4f1ea, 0.54 + i + j, 0xd9d3c6); if ((i + j) % 2) { turn(...q, [[g(q), 0.06], [g(q) + 2.2, 0.06]], 0xd9d3c4); turn(...q, [[g(q) + 1.2, 0.18], [g(q) + 1.55, 0.32], [g(q) + 2.7, 0.05]], CREAM); } }
  // closed parasols round the second restaurant's way in, flags
  for (const [a, b] of [[19596, -3644.6], [19599, -3644], [19580.5, -3664], [19586, -3664.2]]) { const q = H.at(a, b); turn(...q, [[g(q), 0.08], [g(q) + 2.6, 0.08]], 0xd9d3c4); turn(...q, [[g(q) + 1.4, 0.3], [g(q) + 2, 0.5], [g(q) + 3.8, 0.07]], CREAM); }
  flags([H.at(19620.8, -3643), H.at(19622.4, -3643)], 2, [0xf4f4f0, 0x2f5f9e]);

  // ---- the screen wall along the road side and the fence down to the water ----
  const wall = (p: P, q: P, h: number) => {
    const u = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 3.1);
    for (let i = 0; i < n; i++) { const m: P = [p[0] + u[0] * (l / n) * (i + 0.5), p[1] + u[1] * (l / n) * (i + 0.5)]; box(...m, u, l / n - 0.08, 0.16, g(m) - 0.3, g(m) + h, plain(i % 3 ? 0x6d5c50 : 0x66534a, 0x4f4640)); }
    for (let i = 0; i <= n; i++) { const m: P = [p[0] + u[0] * (l / n) * i, p[1] + u[1] * (l / n) * i]; rod(m, g(m) - 0.3, m, g(m) + h + 0.2, 0.11, 0x4a3c32); }
  };
  for (const [a0, a1] of [[19610.7, 19619.7], [19620.3, 19628.9], [19629.5, 19638.3], [19638.9, 19648.8]]) wall(H.at(a0, -3633.6), H.at(a1, -3633.6), 2.7);
  wall(H.at(19592.6, -3634.7), H.at(19602, -3634.7), 2.7);
  walk([H.at(19648.9, -3633.8), [18747.8, 6954]], 2.4, 0, (x, y, dx, dy, at) => { const q: P = [x, y], z = g(q); rod(q, z - 0.3, q, z + 2.1, 0.09, 0x4a3c32); const m = Math.min(2.4, 61 - at); if (m > 0.5) { const e: P = [x + dx * m, y + dy * m]; for (const h of [0.5, 1.1, 1.7]) rod(q, z + h, e, g(e) + h, 0.05, 0x5a4a3c); } });
  // the white hut inside the wall and what lies beside it
  { const p = H.rect(19622.4, 19625.6, -3638.9, -3636.6), z = g(p[0]); prism(p, z - 0.3, z + 2.5, { wc: 0xb4604a, rc: WHITE }); }
  for (const [a, b, c] of [[19626.6, -3635.4, 0xe9e4da], [19629.6, -3635.6, 0xf6f2ea], [19595, -3636.4, 0xd9cdb8]]) box(...H.at(a, b), H.u, 1.4, 0.9, g(H.at(a, b)), g(H.at(a, b)) + 0.7, plain(c));

  // low rope fences: behind the sunshades, round the sand before the second restaurant
  for (const [p, q] of [[[18595, 6923], [18673.4, 6980]], [H.at(19578, -3639.2), H.at(19578.2, -3652)], [H.at(19586.6, -3638.2), H.at(19586.6, -3646)]] as [P, P][]) walk([p, q], 3, 0, (x, y, dx, dy, at) => { const a: P = [x, y], z = g(a), l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.min(3, l - at), e: P = [x + dx * m, y + dy * m]; rod(a, z, a, z + 0.75, 0.07, 0x8a6a48); if (m > 0.5) rod(a, z + 0.65, e, g(e) + 0.65, 0.035, 0xb9ad98); });

  // ---- the landward end of the beach ----
  // the promenade's young fan palms in two rows, black railings by the first restaurant, lamps with white globes
  for (let a = 18706.5, i = 0; a < 18800; a += 4, i++) for (const b of [-6312.6, -6318.7]) {
    if (WALKS.some((_, k) => Math.abs(a - [18772.8, 18802.4][k]) < 1.4)) continue;
    if (b > -6315 || a < 18750 || a > 18773) fanPalm(s, L.at(a + (b < -6315 ? 1 : 0), b), i * 7 + (b < -6315 ? 3 : 0) + 500);
  }
  rail([L.at(18707, -6315.5), L.at(18750, -6315.5)], 0x34343a, 0.045); rail([L.at(18707, -6318.1), L.at(18750, -6318.1)], 0x34343a, 0.045);
  for (let a = 18710; a < 18800; a += 14) lamp(L.at(a, -6315.4), 3.6);
  // flag and banner at the landing end
  flags([L.at(18701, -6314), L.at(18702.6, -6314)], 2);
  // the clipped hedge along the car park
  hedge(HEDGE, 0.6, 1.3, 15000);
  // the landing's little booths: a white one with red-brown walls, a dark-roofed one, a white awning
  { const z = g([18500, 6857]);
    prism(H.rect(...boxAt(18500.3, 6857.3, 3.2, 2.8)), z - 0.3, z + 2.7, { wc: 0x8a4a3c, rc: WHITE });
    prism(H.rect(...boxAt(18503.9, 6858.4, 2.9, 2.4)), z - 0.3, z + 2.4, { wc: 0x5a5058, rc: 0x5f5a72 });
    box(18501.6, 6855.4, H.u, 2.2, 0.1, z, z + 2.1, plain(0x3b332c));
    cabana(s, H.rect(...boxAt(18506, 6855.9, 3.2, 2)), 15100, 2.3, false); }
  // the things stored in the shrubs north of the path, and the cars parked on the road's edge
  box(18504.6, 6864.6, H.u, 2.4, 1.3, g([18504.6, 6864.6]), g([18504.6, 6864.6]) + 1.1, plain(0x4a5058, 0x3a4048)); box(18504, 6864.3, H.u, 0.9, 0.8, g([18504, 6864.3]) + 1.1, g([18504, 6864.3]) + 1.3, plain(0xe9ebea));
  car(18496.6, 6874.3, unit([18494.5, 6876], [18498.5, 6872]), 15201, 0x3a3f4a);

  // the small stalls with white tops on the paving by the second boardwalk
  for (const [x, y, w, d] of [[18573.6, 6917.4, 5.4, 2.6], [18580, 6919.6, 4, 2.8]]) { const p = H.rect(...boxAt(x, y, w, d)), z = g([x, y]); for (const q of p) rod(q, z, q, z + 2.3, 0.08, 0xf4f1ea); prism(p, z + 2.3, z + 2.45, { roof: Roof.SLAB, wc: WHITE, rc: 0xf4efe4 }); box(x, y - 0.3, H.u, w - 1, 0.8, z, z + 1, plain(TIMBER, 0xd9cdb8)); }
  for (const [x, y] of [[18577, 6914.6], [18571, 6912.6], [18583.6, 6916], [18569.5, 6920.4]]) { table([x, y], 0xf4f1ea, x, 0xf4f1ea); }
  person(18575, 6915.8, 15301); person(18581.4, 6916.8, 15302); person(18570.6, 6911.4, 15303);

  // the five tall trees by the promenade and the shrub by the slab
  for (const [i, [x, y, r, h]] of [[18561, 6902.8, 2.7, 8.8], [18568, 6910.4, 2.7, 8.8], [18572.4, 6929.4, 3.1, 9.4], [18580.2, 6923.8, 2.4, 7.6]].entries()) tree([x, y], r, "pine", 15400 + i, h);
  bush(18577.4, 6942.6, 1.3, 15410); bush(18578.2, 6940, 1, 15411); bush(18564, 7012.6, 2.4, 15412); bush(18563.5, 6984, 1.6, 15413); bush(18636.4, 6973.4, 1.5, 15414);

  // beach volleyball: white lines in the sand, the net on two posts, two teams
  { const q = (a: number, b: number) => L.at(a, b), z = g(q(18766.2, -6303));
    for (const b of [-6298.6, -6307.4]) rod(q(18766.2, b), z, q(18766.2, b), z + 2.6, 0.09, 0x6a5240);
    for (const h of [1.6, 2, 2.4]) rod(q(18766.2, -6298.6), z + h, q(18766.2, -6307.4), z + h, h > 2.2 ? 0.07 : 0.03, h > 2.2 ? 0xf4f4f0 : 0x5a5e62);
    [[18762, -6301], [18763, -6305], [18770, -6302], [18769, -6305.5], [18772.5, -6300.5]].forEach(([a, b], i) => person(...q(a, b), 15500 + i));
    turn(...q(18764, -6303), [[z + 2.6, 0.14], [z + 2.85, 0.2], [z + 3.05, 0.1]], 0xf6f2ea); }

  // the scrub: low grey-green bushes, taller ones here and there
  for (let y = 6868, j = 0; y < 7012; y += 2.3, j++) for (let x = 18494 + (j % 2) * 1.2; x < 18568; x += 2.4) {
    let k = Math.round(x * 3) * 131 + j; const q: P = [x + (hash(k, 41) - 0.5) * 2, y + (hash(k, 42) - 0.5) * 2];
    if (hash(k, 43) >= 0.5 || !inside(SCRUB, ...q) || !on(q) || !clear(...q, 0.8)) continue;
    // the olive-grey bushes of the two greens, mostly: a bush's seed picks its green
    const r = 0.5 + hash(k, 44) * hash(k, 46) * 1.2; if (hash(k, 47) < 0.85) while (hash(k, 60) < 0.5) k++;
    bush(q[0], q[1], r, k);
  }
  // pale blocks of the river mouth's bank
  { const [mx, my] = centroid(BANK); for (let i = 0, put = 0; put < 110 && i < 900; i++) { const x = mx + (hash(i, 71) - 0.5) * 22, y = my + (hash(i, 72) - 0.5) * 82; if (!inside(BANK, x, y) || !on([x, y])) continue; put++; boulder(x, y, 0.55 + hash(i, 73) * 0.7, i + 17000, [0xd9d0bf, 0xcbbfa9, 0xe6ddcc, 0xbcb09a]); } }
  // the hut at the track's corner, its dark annexe, rubble and boards dumped beside it, a row of stones along the track
  { const z = g([18507, 7020]);
    prism(H.rect(...boxAt(18507.2, 7020.6, 4.4, 3.8)), z - 0.3, z + 2.8, { wc: 0xd9d3c6, rc: 0xeeeae0 }); box(18507, 7020.8, H.u, 0.9, 0.7, z + 2.8, z + 3.1, plain(0x6a6660));
    prism(H.rect(...boxAt(18503.2, 7022.6, 4.4, 2.8)), z - 0.3, z + 2.3, { wc: 0x54585f, rc: 0x4a5262 }); }
  for (let k = 0; k < 46; k++) { const x = 18508 + hash(k, 51) * 12, y = 7006 + hash(k, 52) * 11; box(x, y, unit([0, 0], [hash(k, 53) - 0.5, hash(k, 54) - 0.5]), 0.5 + hash(k, 55) * 1.3, 0.35 + hash(k, 56) * 0.5, g([x, y]) - 0.1, g([x, y]) + 0.15 + hash(k, 57) * 0.35, plain(pick([0xe9e4da, 0xf6f2ea, 0xd0c8ba, 0xb9b0a0], hash(k, 58)))); }
  box(18507.4, 7010, [0, 1], 2.6, 1, g([18507.4, 7010]), g([18507.4, 7010]) + 0.35, plain(0xc9604a));
  walk([[18516, 7016.5], [18526, 7020.4], [18536, 7022.6], [18548, 7022.4], [18556, 7019.6], [18562, 7015]], 1.3, 0, (x, y, _dx, _dy, at) => { if (on([x, y])) turn(x, y, [[g([x, y]) - 0.1, 0.34 + hash(Math.round(at * 5), 59) * 0.25], [g([x, y]) + 0.35, 0.12]], 0xa89c88); });

  // ---- people by the water ----
  // the few who spread a towel south-west of the loungers, one with a parasol
  for (const [i, [x, y, c]] of [[18547.6, 6797.6, 0xf6f2ea], [18540.4, 6785.6, 0xe8a0a8], [18534.6, 6778.4, 0x8fb6cc], [18528.6, 6771.6, 0xf6f2ea], [18515.6, 6763.4, 0xd9cdb8]].entries()) { const q: P = [x, y]; box(x, y, L.n, 1.8, 0.9, g(q), g(q) + 0.08, plain(c)); person(x + 0.9, y + 0.4, 16000 + i); if (i === 0) parasol([x - 0.9, y + 0.9], 0xf6f2ea, 1.1); }
  // swimmers and their rings, where the satellite shows them
  for (const [i, [x, y]] of ([[18520, 6757], [18541, 6766], [18557, 6778], [18581, 6799], [18583.4, 6821], [18596, 6806], [18606, 6832.6], [18612, 6825], [18627, 6836], [18635, 6835], [18641, 6846.8], [18643.6, 6839], [18648, 6840.6], [18655, 6852], [18669, 6862], [18673, 6869.6], [18679, 6871], [18681, 6865.4], [18683.6, 6873.8], [18689, 6875.6], [18692, 6881], [18702, 6884], [18712, 6891], [18660, 6842], [18599, 6793], [18637, 6818]] as P[]).entries()) {
    const q: P = [x, y]; if (!on(q) || s.classAt(...q) === C.SAND) continue;
    turn(x, y, [[0, 0.34], [0.42, 0.2]], i % 3 ? 0x8a5a40 : 0xd9a07a); if (i % 4 === 1) turn(x + 0.9, y + 0.3, [[0, 0.62], [0.22, 0.58]], pick([0xf0c33c, 0xe58fa8, 0xd9482f, 0xf6f2ea], hash(i, 61)));
  }
}

/** A rectangle of the buildings' frame by its middle on the map: what `H.rect` takes. */
function boxAt(x: number, y: number, w: number, d: number): [number, number, number, number] {
  const a = x * H.u[0] + y * H.u[1], b = x * H.n[0] + y * H.n[1];
  return [a - w / 2, a + w / 2, b - d / 2, b + d / 2];
}

export const aksuplaji: Resort = {
  name: "aksuplaji", zone: ZONES.aksuplaji,
  ground(gr) {
    gr.paint(ZONES.aksuplaji, C.SAND);
    gr.paint(SCRUB, C.MAQUIS); gr.paint(DUNE, C.DUNE); gr.paint(BANK, C.RUBBLE);
    gr.way(TRACK, 5.2, C.PATH);
    // the planted strips beside the promenade by the landing, then the paving on top
    gr.way([L.at(18700, -6313.4), L.at(18752, -6313.4)], 2.4, C.GARDEN);
    gr.way([L.at(18700, -6320), L.at(18744, -6320)], 2.2, C.GARDEN);
    gr.way(PROM, 2.8, C.PLAZA);
    for (const l of WALKS) gr.way(l, 1.6, C.WOOD);
    // the pale slab at the head of the second boardwalk, the paving round the stalls
    gr.paint(L.rect(18804, 18815.8, -6306, -6301.2), C.CONCRETE);
    gr.paint(H.rect(...boxAt(18576.6, 6918, 15, 5.6)), C.PLAZA);
    // the way in from the road between the walls, the paving and boardwalks round the two restaurants
    gr.paint(H.rect(19602.6, 19609, -3645.6, -3631), C.CONCRETE);
    gr.paint(H.rect(19593.6, 19603, -3647.4, -3643.4), C.CONCRETE);
    gr.paint(H.rect(19608.6, 19619, -3645, -3638.4), C.CONCRETE);
    for (const [a0, a1, b0, b1] of [[19605, 19608.4, -3663, -3645], [19619.2, 19620.4, -3663, -3635], [19431.3, 19434.2, -3668, -3650], [19443.4, 19444.8, -3669, -3646], [19405, 19444, -3669.6, -3668]]) gr.paint(H.rect(a0, a1, b0, b1), C.WOOD);
    // volleyball's lines
    const [a0, a1, b0, b1] = [18758.4, 18774, -6307, -6299];
    gr.ring(L.rect(a0, a1, b0, b1), 0.22, C.LINE);
  },
  shapes,
  // the satellite's crowns: bushes in the scrub and on the sand behind, nothing on the beach itself
  tree: (x, y) => (inside(SCRUB, x, y) || inside(DUNE, x, y) ? "bush" : null),
};
