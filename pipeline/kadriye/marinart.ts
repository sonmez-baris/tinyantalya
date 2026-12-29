// The Land of Legends, Marinart: the square at the south end of the Shopping Avenue. The turquoise harbour with its boats and the restaurant deck on piles
// (white pergolas, bougainvillea), the Ava restaurant under its egg-shaped shell roof (47 x 23 m), the round plaza with the tall Christmas tree and market stalls,
// the V-shaped southern block with its tall rust-red lattice bays and the name on its corner, the eastern block with its arches, the dark glass towers that stand at
// the entrances, and outside them the lanes, planted islands, roundabout, lawns, the black fence along Atatürk Caddesi and the gate with its tiled gatehouse.
// Measured from the satellite pictures of 2026 (roofs there stand 0.6 m north of their feet for every metre of height), from Google's photo sphere by the egg
// (2022), Street View on Atatürk Caddesi (2024), the park's drawn map of 2026 and photographs of the restaurants and the winter lights.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { arc, left, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { ZONES } from "./zones.ts";

const STONE = 0xe4d5bb, WHITE = 0xf4efe3, ROOF = 0x9f948d, GLASS = 0x34414d, IRON = 0x1f2125, RUST = 0x6f3a2f, LATTICE = 0x45342d, WOOD = 0xa9764e, WARM = 0xffd48a, PURPLE = 0xb98cff;

// the V-shaped southern block, its eastern block and the three glass towers: where their walls meet the ground
const VEE: P[] = [[23767.3, 12232.8], [23822.4, 12204.5], [23872, 12232.4], [23884, 12252.6], [23871, 12273.4], [23857, 12276.4], [23847.4, 12271.6], [23854.8, 12260], [23846.9, 12246.6], [23825, 12229.3], [23788, 12250.4], [23779.2, 12255]];
const EAST: P[] = [[23770.7, 12373.5], [23802.7, 12315.5], [23826.7, 12303.5], [23833.6, 12295.8], [23844, 12301], [23846, 12306], [23846, 12320.5], [23836, 12336], [23833, 12341.5], [23818, 12334.5], [23806, 12346], [23809, 12349.5], [23798.7, 12368.5], [23791, 12370.5], [23780, 12377], [23773, 12377]];
const TOWERS: [P[], number][] = [
  [[[23863, 12270], [23872, 12274.5], [23868, 12283], [23859, 12279]], 13.6],
  [[[23846, 12300], [23855, 12304], [23849, 12313], [23841, 12309]], 12.6],
  [[[23784.7, 12368.3], [23793, 12372.7], [23787.3, 12382], [23778.7, 12377.7]], 13.2],
];

/** The shell roof: its middle, the unit vector of its long axis, half its length and width. */
const EC: P = [23787.7, 12278], EU: P = [0.284, 0.959], EV = left(EU), EA = 23.3, EB = 11.7;
const egg = (t: number, ka = 1, kb = ka): P => { const a = Math.cos(t) * EA * ka, b = Math.sin(t) * EB * kb; return [EC[0] + EU[0] * a + EV[0] * b, EC[1] + EU[1] * a + EV[1] * b]; };
const oval = (ka: number, kb = ka, n = 36): P[] => Array.from({ length: n }, (_, i) => egg((i / n) * 6.2832, ka, kb));

/** The Christmas tree in the middle of the round plaza. */
const FIR: P = [23819.5, 12267.5];
/** The harbour: from the avenue's reach round the deck and under the restaurant's eaves. */
const HARBOUR: P[] = [[23720, 12297], [23766, 12270], [23773, 12262.5], [23774.5, 12271], [23776, 12280], [23779, 12290], [23783.5, 12299], [23789, 12308.5], [23787, 12316.5], [23783, 12322], [23777, 12324], [23770, 12321.5], [23731, 12301], [23727, 12300]];
/** The edge of the quay one walks on, from the deck's north end round to the restaurant. */
const QUAY: P[] = [[23770, 12321.8], [23777, 12324.4], [23783.3, 12322.4], [23787.4, 12316.7], [23789.4, 12308.5], [23783.8, 12299], [23779.3, 12290]];
/** The restaurant deck over the water: its front on piles, then its back against the buildings. */
const DECK: P[] = [[23734.4, 12290.7], [23773.3, 12313.7], [23769, 12321], [23731, 12300.9]];
/** The black fence along the lawn of Atatürk Caddesi, north to the gate. */
const FENCE: P[] = [[23834, 12385], [23857, 12346], [23875, 12316], [23890, 12290], [23903, 12267], [23912, 12251], [23916, 12240], [23913.5, 12237]];
const ASPHALT_SOUTH: P[] = [[23790, 12188], [23850, 12186], [23893, 12192], [23918, 12228], [23909, 12240], [23897, 12232], [23884, 12233], [23872, 12229.5], [23822.4, 12201.5], [23796, 12215], [23790, 12202]];
/** The drive between the buildings and the lawn: its edge towards the buildings, then the zone's. */
const DRIVE: P[] = [[23826, 12385], [23822, 12380], [23825, 12372], [23834, 12357], [23843, 12341], [23853, 12326], [23862, 12311], [23866, 12303], [23875, 12291], [23883, 12276], [23893, 12260], [23898, 12250], [23901, 12244], [23909, 12240], [23903, 12250], [23874, 12300]];

export const marinart: Resort = {
  name: "marinart", zone: ZONES.marinart,
  pools: [{ p: HARBOUR, c: C.WEED, rim: 0, bathers: false }],
  tree: () => null,
  ground(g) {
    g.paint(ZONES.marinart, C.PLAZA);
    // a service way of OpenStreetMap's runs across the plaza's north-eastern side; on the ground it is paving
    g.paint([[23830, 12268], [23846, 12274], [23862, 12284], [23870, 12292], [23860, 12298], [23843, 12290], [23828, 12280]], C.PLAZA, o => o === C.ASPHALT);
    g.way(QUAY, 0.9, C.RIM);
    // ---- the lanes south of the blocks: asphalt, pale kerbs, the planted islands, the roundabout, zebra crossings
    g.paint(ASPHALT_SOUTH, C.PARKING);
    // OpenStreetMap's service ways lie on the lanes and the drive as darker stripes: all one paving
    for (const p of [ASPHALT_SOUTH, DRIVE]) g.paint(p, C.PARKING, o => o === C.ASPHALT);
    g.paint([[23872, 12290], [23885, 12296.5], [23882.5, 12302], [23874, 12300]], C.LAWN, o => o === C.ASPHALT);
    // under the western wing the avenue's lane runs on: a pavement, a planted strip, a kerb
    const u = unit(VEE[0], VEE[1]), n: P = [u[1], -u[0]], along = (a: number, d: number): P => [VEE[0][0] + u[0] * a + n[0] * d, VEE[0][1] + u[1] * a + n[1] * d];
    for (const [d0, d1, c] of [[0, 3, C.PAVE], [3, 5.4, C.LAWN], [5.4, 6.2, C.RIM]] as const) g.paint([along(30, d0), along(62, d0), along(62, d1), along(30, d1)], c);
    // under the eastern wing: beds with clipped trees, a pale walk, a kerb
    const w = unit(VEE[1], VEE[2]), m: P = [w[1], -w[0]], beside = (a: number, d: number): P => [VEE[1][0] + w[0] * a + m[0] * d, VEE[1][1] + w[1] * a + m[1] * d];
    for (const [d0, d1, c] of [[0, 2.2, C.LAWN], [2.2, 4.6, C.PAVE], [4.6, 5.4, C.RIM]] as const) g.paint([beside(0, d0), beside(57, d0), beside(57, d1), beside(0, d1)], c);
    // the paved apron before the corner, its kerb and bed
    g.paint([[23872, 12232.4], [23884, 12230], [23892, 12240], [23885, 12253], [23884, 12252.6]], C.PAVE);
    g.way([[23873, 12231], [23884, 12229], [23892.5, 12240], [23886, 12253]], 0.7, C.RIM);
    const island = (p: P[], c: number = C.LAWN) => { g.paint(p, c); g.ring(p, 0.7, C.RIM); };
    island(arc([23849, 12193], 8.6, 0, 340, 18));
    island([[23864.5, 12202], [23867, 12198.5], [23885, 12204.5], [23898.5, 12210.5], [23897.5, 12215.5], [23892, 12216], [23875, 12208]]);
    island([[23886, 12187.5], [23893, 12193], [23896.5, 12198], [23889, 12197]]);
    g.paint([[23796, 12187], [23810, 12187.5], [23800, 12195]], C.TARTAN); g.ring([[23796, 12187], [23810, 12187.5], [23800, 12195]], 0.5, C.RIM);
    for (let y = 12187.6; y < 12199; y += 1.25) g.way([[23825.3, y], [23831.6, y]], 0.55, C.LINE);
    for (let y = 12187; y < 12192; y += 1.25) g.way([[23876, y], [23884, y + 1.6]], 0.55, C.LINE);
    for (let t = 0; t < 1; t += 0.09) g.way([[23903 + t * 9, 12199 + t * 9], [23900.5 + t * 9, 12201 + t * 9]], 0.55, C.LINE);
    // ---- the drive by the fence, its kerb; lawns and planted islands between it and the blocks
    g.paint(DRIVE, C.PARKING);
    g.paint([[23884, 12233], [23897, 12232], [23909, 12240], [23901, 12244], [23893, 12260], [23885, 12254], [23892, 12240]], C.PARKING);
    g.way(DRIVE.slice(1, 13), 0.7, C.RIM);
    // the drive's two zebra crossings
    for (let a = 0.6; a < 7; a += 1.2) g.way([[23829.6 + a * 0.87, 12366.8 + a * 0.5], [23831.1 + a * 0.87, 12364.2 + a * 0.5]], 0.55, C.LINE);
    for (let a = 0.6; a < 7; a += 1.2) g.way([[23892.8 + a * 0.87, 12251.6 + a * 0.5], [23894.3 + a * 0.87, 12249 + a * 0.5]], 0.55, C.LINE);
    g.paint([[23884.5, 12254], [23892, 12259], [23884, 12274], [23875, 12290], [23868, 12297], [23866, 12292], [23872, 12278]], C.LAWN);
    island([[23858, 12299], [23862, 12304.5], [23866, 12303.5], [23875, 12291], [23872.5, 12287], [23867, 12290]], C.TARTAN);
    island([[23803.5, 12370], [23808, 12356], [23822, 12349.5], [23834, 12352], [23828, 12364], [23820, 12374], [23808, 12377]]);
    island([[23837, 12339], [23846, 12325], [23853, 12322], [23851, 12327], [23843, 12340]]);
    // ---- the round plaza: the dark band that rings the tree and curls away north-east, the strips off the north quay, fine rays in the paving
    g.way([[23831, 12253], [23825, 12251], [23817.4, 12250.4], [23812, 12251.6], [23807.5, 12254.5], [23804, 12259.7], [23800.8, 12266], [23799.4, 12273.7], [23800.5, 12277.8], [23804.6, 12284.8], [23810.4, 12289.5], [23816.8, 12291.2], [23822.7, 12291.2], [23828.5, 12289.2], [23832.5, 12287], [23836, 12286.5], [23840, 12288], [23844, 12291], [23849, 12294.5], [23855, 12297.5]], 1.5, C.TARTAN);
    g.way([[23821.5, 12303], [23820.8, 12292]], 2, C.TARTAN);
    g.way([[23826.5, 12301], [23835.5, 12288]], 2, C.TARTAN);
    for (let k = 0; k < 14; k++) { const a = k * 0.4488 + 0.2; g.way([[FIR[0] + Math.cos(a) * 7, FIR[1] + Math.sin(a) * 7], [FIR[0] + Math.cos(a) * 18, FIR[1] + Math.sin(a) * 18]], 0.2, C.PAVERS); }
    g.paint(arc(FIR, 7.4, 0, 340, 18), C.PAVE);
    // under the shell roof the restaurant's own dark floor
    g.paint(oval(0.96, 0.9), C.PAVERS);
  },
  shapes(s: Stage) {
    const { add, box, prism, turn, rod, heightAt, person, tree, palm, lamp, table, parasol, on } = s, G = heightAt(23815, 12270);

    /** A thin slab on a wall: `q` on the wall, `u` along it, `o` out of it, from height b to t above the ground. */
    const slab = (q: P, u: P, o: P, d: number, l: number, b: number, t: number, c: number, neon?: number) => box(q[0] + o[0] * d, q[1] + o[1] * d, u, l, 0.16, G + b, G + t, plain(c, c, { airy: true, neon }));
    /** A side of an outline: its start, direction, outward normal and length. */
    const side = (p: P[], i: number) => { const a = p[i], b = p[(i + 1) % p.length], u = unit(a, b), o: P = [u[1], -u[0]]; return { a, u, o, l: Math.hypot(b[0] - a[0], b[1] - a[1]), at: (d: number): P => [a[0] + u[0] * d, a[1] + u[1] * d] }; };
    /** A moulding round a whole outline. */
    const band = (p: P[], b: number, t: number, deep: number, c: number, neon?: number) => p.forEach((_, i) => { const e = side(p, i); box(...e.at(e.l / 2), e.u, e.l + deep * 0.6, deep, G + b, G + t, plain(c, c, { airy: true, neon })); });
    /** A round table with its top at `z` + 0.8: on the deck, above the ground. */
    const stand = (q: P, c: number, z: number) => turn(...q, [[z, 0.12], [z + 0.7, 0.1], [z + 0.72, 0.62], [z + 0.84, 0.6]], c);
    /** A black street lantern with three lamps. */
    const lantern = (q: P, h = 4.6) => { if (!on(q)) return; lamp(q, h - 0.3, true); rod(q, G, q, G + h, 0.13, IRON); turn(...q, [[G, 0.32], [G + 0.7, 0.18]], IRON); for (const [e, z] of [[-0.75, h - 0.6], [0.75, h - 0.6], [0, h + 0.15]] as const) { const w: P = [q[0] + e, q[1]]; rod(q, G + h - 0.9, w, G + z, 0.06, IRON); add({ k: "lathe", x: w[0], y: w[1], prof: [[G + z, 0.16], [G + z + 0.45, 0.3], [G + z + 0.65, 0.04]], tex: Tex.PLAIN, c: 0x6d5a3c, seed: 3, neon: 0xffdc9a }); } };
    /** Black posts with chains along the water. */
    const bollards = (l: P[], step = 2.4) => { let from: P | null = null; walk(l, step, step / 2, (x, y) => { const q: P = [x, y]; if (!on(q)) return; turn(x, y, [[G, 0.18], [G + 0.95, 0.15], [G + 1.12, 0.23]], IRON); if (from && Math.hypot(x - from[0], y - from[1]) < step * 1.6) rod(from, G + 0.82, q, G + 0.82, 0.05, IRON); from = q; }); };
    /** A plant in a box. */
    const planter = (q: P, u: P, l: number, c: number, leaf = 0x3f7a30, h = 0.7) => { if (!on(q)) return; box(...q, u, l, 0.9, G, G + h, plain(c, c)); for (let k = 0; k < Math.max(1, Math.round(l / 0.9)); k++) { const e = (k + 0.5) * (l / Math.max(1, Math.round(l / 0.9))) - l / 2, x = q[0] + u[0] * e, y = q[1] + u[1] * e; turn(x, y, [[G + h, 0.34], [G + h + 0.5, 0.62], [G + h + 1.15 + hash(Math.round(x * 5), k, 3) * 0.5, 0.12]], pick([leaf, 0x4d8a34, 0x356b2c], hash(Math.round(x * 3), Math.round(y * 3), 11))); } };
    /** A round clipped tree on a bare stem. */
    const ball = (q: P, r: number, seed: number) => { if (!on(q)) return; turn(...q, [[G, 0.2], [G + 1.4, 0.16]], 0x8d7b63); tree(q, r, "leaf", seed, r * 1.7 + 0.6); };

    // ================= the V-shaped southern block: cream limestone, pairs of tall rust-red lattice bays between white piers, a white cornice
    prism(VEE, G - 0.5, G + 10.4, { wall: Wall.PLAIN, wc: STONE, rc: ROOF });
    band(VEE, 9.1, 9.75, 0.75, WHITE, 0x8a6c42);
    band(VEE, 10.75, 11.25, 0.55, WHITE);
    band(VEE, 0, 0.55, 0.3, 0xb9ab95);
    /** One tall bay: a white frame, a glazed foot, the lattice above. */
    const bay = (q: P, u: P, o: P, night: number) => {
      slab(q, u, o, 0.04, 2.6, 0.55, 8.75, WHITE);
      slab(q, u, o, 0.12, 1.9, 0.55, 3.1, GLASS, night);
      slab(q, u, o, 0.12, 1.9, 3.1, 8.4, RUST);
      for (const e of [-0.45, 0.45]) slab([q[0] + u[0] * e, q[1] + u[1] * e], u, o, 0.2, 0.16, 3.1, 8.4, 0x4c2a24);
      for (const z of [3.1, 5.8]) slab(q, u, o, 0.21, 2, z, z + 0.22, 0x4c2a24);
    };
    for (const [i, from, to] of [[0, 1.5, 61], [1, 1, 56]] as const) {
      const e = side(VEE, i);
      for (let a = from + 2.2, k = 0; a < to - 1.5; a += 7.9, k++) {
        for (const d of [-1.65, 1.65]) bay(e.at(a + d), e.u, e.o, k % 2 ? WARM : 0xffe6b8);
        // white piers between the pairs, a black lantern on each
        const q = e.at(a + 3.95); slab(q, e.u, e.o, 0.14, 1, 0, 9.1, WHITE, 0xf3d9a8); slab(q, e.u, e.o, 0.3, 0.35, 3.3, 4.1, IRON, WARM);
      }
    }
    // the corner by the gate: a plain face of stone with the name
    {
      const e = side(VEE, 2);
      const name = (text: string, cell: number, rise: number, z: number) => { const l = wide(text) * cell + 0.6, q = e.at(e.l / 2); box(q[0] + e.o[0] * 0.12, q[1] + e.o[1] * 0.12, e.u, l, 0.16, G + z, G + z + 5 * rise + 0.2, plain(STONE, STONE, { airy: true, bright: true, sign: { text, colours: [0x2f2620], cell, rise, left: 0.3, up: 0.1 } })); };
      name("THE LAND OF", 0.42, 0.3, 5.8); name("LEGENDS", 0.75, 0.68, 1.6);
    }
    // the short face that looks onto the plaza (the other inner walls turn away from the eye)
    for (const d of [3.4, 7, 10.6]) bay(side(VEE, 6).at(d), side(VEE, 6).u, side(VEE, 6).o, WARM);
    // roof: the gutters, the air handlers where the satellite shows them
    for (const [a, b] of [[[23790, 12249.6], [23779.6, 12230.4]], [[23839.8, 12236.6], [23848.8, 12221]]] as [P, P][]) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 0.7, G + 10.4, G + 10.62, plain(0x6f6660, 0x7b726c, { airy: true })); }
    // a paler strip of repairs on the north-eastern wing
    { const a: P = [23856, 12266.5], b: P = [23871.5, 12243]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 2.4, G + 10.4, G + 10.46, plain(0xada39b, 0xada39b, { airy: true })); }
    for (const [x, y, l, w, h] of [[23850.5, 12241, 4.6, 3.4, 1.4], [23853.5, 12236.8, 4, 2.6, 1], [23856, 12232.5, 3.2, 3.4, 1.7], [23858.5, 12229, 3.6, 2.4, 0.9], [23853, 12228, 2.6, 3, 1.2], [23849.5, 12233, 2.2, 2.2, 0.8], [23863.5, 12235.5, 2.4, 3.6, 1.6], [23866.5, 12232.8, 2, 2, 1], [23779, 12245, 1.6, 1.6, 0.5], [23784, 12248.6, 2.6, 1.6, 0.9]] as const) box(x, y, [0.87, 0.49], l, w, G + 11.2, G + 11.2 + h, plain(0xb9b6b0, pick([0xe3e1dc, 0xd2cfc9, 0xbdbab4], hash(Math.round(x), Math.round(y), 5))));

    // ================= the eastern block: tall round-headed windows with dark lattice to the harbour, big glazed bays and the arched portal to the plaza
    prism(EAST, G - 0.5, G + 10, { wall: Wall.PLAIN, wc: STONE, rc: 0xa89c93 });
    band(EAST, 8.7, 9.25, 0.7, WHITE, 0x7a5a78); band(EAST, 10.45, 10.9, 0.55, WHITE); band(EAST, 0, 0.5, 0.3, 0xb9ab95);
    // the fluted frieze under the roof
    for (let i = 0; i < 5; i++) { const e = side(EAST, i); for (let a = 0.6; a < e.l - 0.4; a += 1.15) slab(e.at(a), e.u, e.o, 0.1, 0.4, 9.3, 10.4, WHITE); }
    /** A tall window with a round head in a white frame: glass below, carved lattice in the arch. */
    const arch = (q: P, u: P, o: P, w: number, spring: number, night = WARM) => {
      const r = w / 2, R = r + 0.5;
      slab(q, u, o, 0.04, 2 * R, 0, spring, WHITE);
      slab(q, u, o, 0.13, w, 0.2, spring - 1.5, GLASS, night);
      slab(q, u, o, 0.13, w, spring - 1.5, spring, LATTICE);
      for (let k = 0; k < 4; k++) {
        const f = (k + 0.4) / 4;
        slab(q, u, o, 0.04, 2 * R * Math.sqrt(1 - f * f), spring + (R * k) / 4, spring + (R * (k + 1)) / 4, WHITE);
        slab(q, u, o, 0.13, w * Math.sqrt(1 - f * f), spring + (r * k) / 4, spring + (r * (k + 1)) / 4, LATTICE);
      }
      for (const e of [-w / 4, 0, w / 4]) slab([q[0] + u[0] * e, q[1] + u[1] * e], u, o, 0.2, 0.14, 0.2, spring - 1.5, 0x20242a);
      slab(q, u, o, 0.21, w, 3.1, 3.4, 0x20242a);
    };
    {
      const e = side(EAST, 0), n = 8, step = e.l / n;
      for (let k = 0; k < n; k++) {
        arch(e.at(step * (k + 0.5)), e.u, e.o, 4.7, 5.9, k % 3 === 1 ? PURPLE : WARM);
        slab(e.at(step * k + 0.3), e.u, e.o, 0.3, 0.35, 3.2, 4, IRON, WARM);
        if (k) planter([e.a[0] + e.u[0] * step * k + e.o[0] * 0.8, e.a[1] + e.u[1] * step * k + e.o[1] * 0.8], e.u, 0.9, 0x262a30, 0x3a6a2c, 0.8);
      }
      // a red awning, as over one of the doors
      const q = e.at(step * 5.5); box(q[0] + e.o[0] * 0.8, q[1] + e.o[1] * 0.8, e.u, 5, 1.5, G + 3.4, G + 3.75, plain(0x8e2a2a, 0xa83232, { airy: true }));
    }
    // the glazed bays of the sports shop between white pilasters, its red name over the doors
    {
      const e = side(EAST, 1), step = e.l / 3;
      for (let k = 0; k < 3; k++) {
        const q = e.at(step * (k + 0.5)), w = step - 1.3;
        slab(q, e.u, e.o, 0.04, w + 0.7, 0, 8.5, WHITE);
        slab(q, e.u, e.o, 0.12, w, 0.15, 8.1, 0x2b3947, k === 1 ? 0xffe0a8 : 0xd9b477);
        for (let a = -w / 2; a <= w / 2 + 0.01; a += w / 4) slab([q[0] + e.u[0] * a, q[1] + e.u[1] * a], e.u, e.o, 0.2, 0.14, 0.15, 8.1, 0x1b2129);
        for (const z of [2.9, 5.5]) slab(q, e.u, e.o, 0.21, w, z, z + 0.18, 0x1b2129);
      }
      const text = "SUPERSTEP", cell = 0.24, q = e.at(e.l / 2);
      box(q[0] + e.o[0] * 0.3, q[1] + e.o[1] * 0.3, e.u, wide(text) * cell + 0.6, 0.12, G + 3.2, G + 4.9, plain(0x20252c, 0x20252c, { airy: true, bright: true, neon: 0xc8402f, sign: { text, colours: [0xf0564a], cell, rise: 0.3, left: 0.3, up: 0.1 } }));
    }
    // a brown louvred front with a jeweller's board
    {
      const e = side(EAST, 2), q = e.at(e.l / 2);
      slab(q, e.u, e.o, 0.04, e.l - 1.6, 0, 8.4, WHITE);
      slab(q, e.u, e.o, 0.12, e.l - 2.4, 0.2, 3.2, GLASS, WARM);
      for (let a = -(e.l - 2.6) / 2; a <= (e.l - 2.6) / 2; a += 0.6) slab([q[0] + e.u[0] * a, q[1] + e.u[1] * a], e.u, e.o, 0.14, 0.3, 4.6, 8.1, 0x5a4334);
      slab(q, e.u, e.o, 0.24, e.l - 2.4, 3.3, 4.4, 0x3a2e28);
    }
    // the great portal of stone with its pointed lattice, the perfumer's door
    {
      const e = side(EAST, 3), q = e.at(e.l / 2);
      arch(q, e.u, e.o, Math.min(6.4, e.l - 3), 6, 0xffe6b8);
      box(q[0] + e.o[0] * 0.6, q[1] + e.o[1] * 0.6, e.u, 5.4, 1.2, G + 3.3, G + 3.7, plain(0xcfc6b4, 0xe2dbcb, { airy: true }));
      const text = "FIOLAS", cell = 0.2;
      box(q[0] + e.o[0] * 0.35, q[1] + e.o[1] * 0.35, e.u, wide(text) * cell + 0.5, 0.12, G + 3.9, G + 5.6, plain(0x2a2724, 0x2a2724, { airy: true, bright: true, sign: { text, colours: [0xf4efe3], cell, rise: 0.3, left: 0.25, up: 0.1 } }));
    }
    // roof houses, plant, the parapet step across the roof
    { const a: P = [23804, 12316], b: P = [23831, 12334.5]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.6, G + 10, G + 10.85, plain(WHITE, WHITE, { airy: true })); }
    for (const [x, y, l, w, h] of [[23787, 12358, 4.6, 5, 2.2], [23808.8, 12343.5, 2.4, 2.6, 1.1], [23810.5, 12340, 2.2, 2.4, 1], [23809.5, 12334.5, 3, 2.6, 1.3], [23813.5, 12330, 3.4, 2.8, 1.5], [23817.5, 12337.5, 2, 2, 0.8], [23816.8, 12333.6, 2.2, 1.6, 0.9], [23785, 12366, 1.6, 1.4, 0.9], [23821, 12311, 1.4, 1.4, 0.7], [23828.5, 12313.5, 1.4, 1.4, 0.7]] as const) box(x, y, [0.87, 0.49], l, w, G + 10.8, G + 10.8 + h, plain(0xbcb8b0, pick([0xe6e3dd, 0xd5d2cb], hash(Math.round(x), Math.round(y), 6))));

    // ================= the dark glass towers at the entrances, their flat red-brown caps
    for (const [p, h] of TOWERS) {
      prism(p, G - 0.5, G + h, { wall: Wall.PLAIN, wc: 0x222c38, rc: 0x71484a, roof: Roof.PLAIN });
      band(p, h - 0.45, h + 0.15, 0.5, 0x3a2e33);
      p.forEach((_, i) => { const e = side(p, i); if (e.o[1] > -0.05) return; for (let z = 2.4; z < h - 1; z += 2.4) slab(e.at(e.l / 2), e.u, e.o, 0.03, e.l, z, z + 0.14, 0x63788a); for (let a = 0.2; a <= e.l; a += (e.l - 0.4) / 5) slab(e.at(a), e.u, e.o, 0.05, 0.12, 0, h - 0.4, 0x4d5f70); slab(e.at(e.l * 0.7), e.u, e.o, 0.02, e.l * 0.28, 0.2, h - 0.5, 0x3a4b5e, 0x35507a); });
      const c: P = [p.reduce((t, q) => t + q[0], 0) / 4, p.reduce((t, q) => t + q[1], 0) / 4]; { const u = unit(p[0], p[1]); box(...c, u, 0.25, 8.2, G + h + 0.15, G + h + 0.35, plain(0x3a2e33, 0x4a393d, { airy: true })); }
    }

    // ================= Ava under the shell: a glazed restaurant, walls of ivy, the great smooth roof with its rounded metal rim
    prism(oval(0.82, 0.72), G - 0.3, G + 7.2, { wall: Wall.PLAIN, wc: 0x2c3236, rc: 0x3a3836, roof: Roof.PLAIN });
    for (let k = 0; k < 44; k++) {
      const t = (k / 44) * 6.2832, q = egg(t, 0.825, 0.728), next = egg(t + 0.14, 0.825, 0.728), u = unit(q, next), o: P = [u[1], -u[0]], l = Math.hypot(next[0] - q[0], next[1] - q[1]);
      if (o[1] > 0.3) continue;
      if (k % 6 === 2) { slab(q, u, o, 0.12, l, 0, 6.9, 0x3f6b30); for (let j = 0; j < 7; j++) box(q[0] + o[0] * 0.3 + u[0] * (hash(k, j, 21) - 0.5) * l, q[1] + o[1] * 0.3 + u[1] * (hash(k, j, 21) - 0.5) * l, u, 0.9, 0.3, G + j * 0.95, G + j * 0.95 + 0.8, plain(pick([0x4f8a36, 0x356128, 0x5c9a40], hash(k, j, 22)), 0x4f8a36, { airy: true })); }
      else { slab(q, u, o, 0.08, l + 0.1, 0.5, 4.6, k % 5 === 0 ? 0x8a3b2c : 0x4a5a62, k % 2 ? 0xffb86a : 0xffd9a0); slab(q, u, o, 0.14, 0.18, 0, 6.8, 0x17191c); slab(q, u, o, 0.14, l, 4.7, 5, 0x17191c); }
    }
    // planters of red-brown along its foot, leaves as big as in the photographs; lit downlights under the eaves
    for (let k = 0; k < 40; k++) { const t = (k / 40) * 6.2832, q = egg(t, 0.93, 0.9), next = egg(t + 0.1, 0.93, 0.9); if (k % 8 !== 5) planter(q, unit(q, next), 1.8, 0x7e3b2e, 0x2f6a30, 0.65); }
    for (let k = 0; k < 40; k++) { const q = egg((k / 40) * 6.2832, 0.95); if (q[0] > EC[0] - 4) box(...q, [1, 0], 0.3, 0.3, G + 7.05, G + 7.2, plain(0x55504a, 0x55504a, { airy: true, neon: 0xffdfae })); }
    // the rim: a band of champagne-grey metal in two rounded steps, joints in it
    prism(oval(0.985, 0.975, 48), G + 7.2, G + 7.7, { wall: Wall.PLAIN, wc: 0x9d9085, rc: 0xb4a89d, roof: Roof.PLAIN });
    prism(oval(1, 1, 48), G + 7.65, G + 8.75, { wall: Wall.PLAIN, wc: 0xc4b7aa, rc: 0xd8cdc2, roof: Roof.PLAIN, neon: 0x8a7458 });
    prism(oval(0.975, 0.955, 48), G + 8.7, G + 9.1, { wall: Wall.PLAIN, wc: 0xdbd0c6, rc: 0xe0d6cc, roof: Roof.PLAIN });
    for (let k = 0; k < 34; k++) { const t = (k / 34) * 6.2832, q = egg(t, 1.003), next = egg(t + 0.05, 1.003), u = unit(q, next), o: P = [u[1], -u[0]]; if (o[1] < 0.2) slab(q, u, o, 0.02, 0.18, 7.7, 8.72, 0x93867a); }
    // the smooth crown: rings of an ellipsoid, each piece in the shade the sun from the right would give it
    {
      const R = [0.958, 0.93, 0.9, 0.86, 0.81, 0.75, 0.68, 0.6, 0.51, 0.41, 0.3, 0.18, 0.02], N = 48, H = 2.1;
      const tone = (f: number) => { const k = Math.max(0, Math.min(1, f)), c = (lo: number, hi: number) => Math.round(lo + (hi - lo) * k); return (c(0xd2, 0xf7) << 16) | (c(0xc5, 0xee) << 8) | c(0xbd, 0xe8); };
      for (let i = 0; i + 1 < R.length; i++) {
        const r = (R[i] + R[i + 1]) / 2, z = G + 9.05 + H * (1 - r * r) ** 0.8;
        for (let j = 0; j < N; j++) {
          const t0 = (j / N) * 6.2832, t1 = ((j + 1) / N) * 6.2832, t = (t0 + t1) / 2;
          // the slope of the ellipsoid there, turned into the map's axes
          const a = (Math.cos(t) * r) / EA, b = (Math.sin(t) * r) / EB, gx = 2 * H * (EU[0] * a + EV[0] * b), gy = 2 * H * (EU[1] * a + EV[1] * b), light = (gx * 0.66 - gy * 0.2 + 0.72) / Math.hypot(1, gx, gy);
          const c = tone(0.62 + (light - 0.72) * 2.1);
          prism([egg(t0, R[i]), egg(t1, R[i]), egg(t1, R[i + 1] * 0.95), egg(t0, R[i + 1] * 0.95)], z + 0.3, z, { rc: c, roof: Roof.PLAIN, airy: true, neon: 0x3a3244 });   // no walls (their foot above the roof): a wall turned from the sun would draw a dark seam
        }
      }
      // the little vents near the crown
      for (const [x, y] of [[23785, 12274.6], [23786.8, 12275], [23788.3, 12275.8], [23787.6, 12277.4]] as const) box(x, y, EU, 0.9, 0.9, G + 11, G + 11.7, plain(0x8c8780, 0xd9d5ce, { airy: true, neon: 0x3a3244 }));
    }
    // the terrace beside it: tables, dark chairs, parasols folded and open, guests
    for (let k = 0; k < 34; k++) {
      const q: P = [23787.5 + (k % 6) * 2.45 + hash(k, 31) * 0.9, 12253.5 + Math.floor(k / 6) * 1.95 + (k % 6) * 0.45 + hash(k, 32) * 0.7];
      if (!on(q) || !s.clear(...q, 0.5)) continue;
      table(q, pick([0xf4f1ea, 0xc9a06a, 0x6a5142], hash(k, 33)), 0, 0x2e3438);
      if (hash(k, 35) < 0.4) person(q[0] + 0.95, q[1] + 0.2, 9100 + k);
    }
    for (const q of [[23792, 12256], [23797.5, 12261], [23789, 12262]] as P[]) parasol(q, 0x7e3b2e, 1.6);
    // a low black rail round the terrace
    s.rail([[23783, 12252.5], [23794, 12249], [23803, 12254], [23801.5, 12263]], IRON, 0.05);

    // ================= the Christmas tree: a golden eight-sided stand with parcels, a tall dark cone hung with strings of gold light, a star
    {
      const ring = (r: number, n = 8): P[] => Array.from({ length: n }, (_, i): P => { const a = (i + 0.5) * (6.2832 / n); return [FIR[0] + Math.cos(a) * r, FIR[1] + Math.sin(a) * r]; });
      prism(ring(5.6), G - 0.2, G + 0.55, { wall: Wall.PLAIN, wc: 0xb8913f, rc: 0x8f7436, roof: Roof.PLAIN, neon: 0xffc860 });
      walk([...ring(5.3), ring(5.3)[0]], 1.5, 0.5, (x, y) => turn(x, y, [[G + 0.55, 0.14], [G + 1.7, 0.1], [G + 1.95, 0.22]], 0xe0b84e));
      { const p = ring(5.3); p.forEach((a, i) => rod(a, G + 1.45, p[(i + 1) % 8], G + 1.45, 0.07, 0xe0b84e)); }
      for (let k = 0; k < 16; k++) { const a = k * 0.3927 + 0.2, d = 3.6 + hash(k, 41) * 1.2, w = 0.6 + hash(k, 42) * 0.8, c = pick([0xc0392f, 0xf4f1ea, 0x2f7a46, 0xe0b84e, 0x2f5f9e], hash(k, 43)); box(FIR[0] + Math.cos(a) * d, FIR[1] + Math.sin(a) * d, [Math.cos(k), Math.sin(k)], w, w, G + 0.55, G + 0.55 + w, plain(c, pick([0xf0d070, 0xf4f1ea, c], hash(k, 44)))); }
      const GREEN = [0x23503a, 0x2b5f42, 0x23503a, 0x5d7f4c];
      add({ k: "lathe", x: FIR[0], y: FIR[1], prof: [[G + 0.55, 2.4], [G + 1.6, 4.7], [G + 2.2, 4.6], [G + 19.6, 0.22]], tex: Tex.PLAIN, c: GREEN[0], gores: Array.from({ length: 28 }, (_, i) => GREEN[i % 4]), seed: 5 });
      // the strings of light wound round it, baubles between them
      for (let k = 0; k < 190; k++) {
        const t = k / 190, z = 2.3 + t * 16.6, r = 4.62 * (1 - (z - 2.2) / 17.4) + 0.06, a = k * 0.62, x = FIR[0] + Math.cos(a) * r, y = FIR[1] + Math.sin(a) * r;
        if (Math.sin(a) > 0.45) continue;
        const bauble = k % 7 === 3; box(x, y, [1, 0], bauble ? 0.5 : 0.32, 0.3, G + z, G + z + (bauble ? 0.5 : 0.3), plain(bauble ? pick([0xd23b2e, 0xe8e4da, 0x3f86b8], hash(k, 45)) : 0xf0cf74, 0xf6dc8a, { airy: true, neon: bauble ? 0xff8a60 : 0xffd768 }));
      }
      turn(...FIR, [[G + 19.5, 0.2], [G + 20.1, 0.75], [G + 20.7, 0.1]], 0xf2cf5a); rod([FIR[0] - 1, FIR[1]], G + 20.15, [FIR[0] + 1, FIR[1]], G + 20.15, 0.16, 0xf2cf5a); rod(FIR, G + 20.1, FIR, G + 21.3, 0.14, 0xf2cf5a);
    }
    // the market stalls on the ring's south-western side, white canvas roofs on wooden huts
    for (const [x, y, u] of [[23803.6, 12263.6, [0.25, -0.97]], [23809.6, 12255.2, [0.8, -0.6]], [23816, 12252.6, [0.97, -0.24]]] as [number, number, P][]) {
      box(x, y, u, 4.2, 2.6, G, G + 2.3, plain(WOOD, 0xc9a57a));
      { const n = left(u), o: P = n[1] < 0 ? n : [-n[0], -n[1]]; slab([x, y], u, o, 1.32, 3.2, 1, 2.1, 0x3c2f26, 0xffc870); }
      box(x, y, u, 5, 3.6, G + 2.3, G + 2.55, { roof: Roof.HIP, slope: 0.55, wc: 0xe9dcdc, rc: 0xf2e8e8 });
    }
    // café chairs and tables along the southern rim of the ring, under the block
    for (let k = 0; k < 12; k++) { const q: P = [23819.5 + k * 1.3 + hash(k, 36) * 0.4, 12246.8 + k * 0.62 + (k % 2) * 1.1]; if (!on(q) || !s.clear(...q, 0.5)) continue; stand(q, k % 3 ? 0x4a3b33 : 0xf4f1ea, G); box(q[0] + 0.85, q[1] + 0.2, [1, 0], 0.55, 0.6, G, G + 0.85, plain(0x2e3438, 0x3a4046)); if (hash(k, 37) < 0.3) person(q[0] - 0.8, q[1], 9200 + k); }
    // benches and lamp posts round the plaza
    for (let k = 0; k < 9; k++) { const a = -0.35 + k * 0.42, q: P = [FIR[0] + Math.cos(a) * 17.6, FIR[1] + Math.sin(a) * 17.6]; if (k % 3 === 1) lantern(q); else if (on(q) && s.clear(...q, 1)) box(...q, [-Math.sin(a), Math.cos(a)], 2.4, 0.7, G, G + 0.75, plain(0x6e4a32, WOOD)); }
    for (const q of [[23803.5, 12287.5], [23833.5, 12290.5], [23845, 12296], [23800.5, 12301], [23812, 12306], [23836, 12282]] as P[]) lantern(q);
    for (const [q, seed] of [[[23830.5, 12298.5], 1], [[23839, 12296], 2], [[23856, 12292], 3], [[23842.5, 12282.5], 4]] as [P, number][]) planter(q, [0.89, -0.45], 1.6, 0x2a2d33, 0x3a6a2c, 0.9 + seed * 0.02);

    // ================= the harbour: deck on white piles, lattice rail, white pergolas hung with bougainvillea, tables and blue chairs
    prism(DECK, G + 0.45, G + 0.9, { wall: Wall.PLAIN, wc: 0x8a6a50, rc: 0xb0835a, roof: Roof.PLAIN, airy: true });
    {
      const e = side(DECK, 0), n: P = left(e.u), at = (a: number, d: number): P => [e.a[0] + e.u[0] * a + n[0] * d, e.a[1] + e.u[1] * a + n[1] * d];
      for (let a = 0.8; a < e.l; a += 3.1) for (const d of [0.3, 4]) turn(...at(a, d), [[G - 0.1, 0.34], [G + 0.5, 0.3]], WHITE);
      for (let a = 0.4; a < e.l - 1.5; a += 0.75) slab(at(a, 0), e.u, e.o, 0.02, 0.45, 0.55, 0.85, 0x6c4f3c);
      // the rail: posts, top and foot, crosses between
      for (const [p, q] of [[at(0, 0), at(e.l, 0)], [at(e.l, 0), DECK[2]], [DECK[3], at(0, 0)]] as [P, P][]) {
        const u = unit(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 1.8), pt = (k: number): P => [p[0] + u[0] * (l * k) / n, p[1] + u[1] * (l * k) / n];
        for (let k = 0; k <= n; k++) { rod(pt(k), G + 0.8, pt(k), G + 2.05, 0.1, WHITE); if (k === n) break; rod(pt(k), G + 1.95, pt(k + 1), G + 1.95, 0.08, WHITE); rod(pt(k), G + 1.05, pt(k + 1), G + 1.95, 0.05, WHITE); rod(pt(k), G + 1.95, pt(k + 1), G + 1.05, 0.05, WHITE); }
      }
      // three pergolas over the southern half: white posts, slats, pink flowers along their eaves
      for (let k = 0; k < 3; k++) {
        const a0 = 0.6 + k * 8, a1 = a0 + 7.4;
        for (const a of [a0, (a0 + a1) / 2, a1]) for (const d of [0.9, 6.6]) rod(at(a, d), G + 0.9, at(a, d), G + 4, 0.16, WHITE);
        for (const d of [0.9, 6.6]) rod(at(a0 - 0.3, d), G + 4, at(a1 + 0.3, d), G + 4, 0.17, WHITE);
        for (let a = a0; a <= a1; a += 1.6) box(...at(a, 0.7), e.u, 0.2, 0.2, G + 3.7, G + 3.9, plain(0xf4ecd0, 0xf4ecd0, { airy: true, neon: WARM }));
        for (let a = a0; a <= a1 + 0.01; a += 1.05) rod(at(a, 0.4), G + 4.25, at(a, 7.1), G + 4.25, 0.17, 0xfaf8f2);
        for (let j = 0; j < 7; j++) { const q = j < 5 ? at(a0 + (j < 3 ? j * 0.8 : 4.4 + j * 0.7), 0.6 + hash(k, j, 51) * 0.4) : at(a0, 1.4 + (j - 5) * 1.1); turn(...q, [[G + 3.8 + hash(k, j, 52) * 0.3, 0.2], [G + 4.3, 0.4 + hash(k, j, 53) * 0.25], [G + 4.65, 0.12]], pick([0xc8357e, 0xd9437a, 0xb02d6c, 0x4d8a34], hash(k, j, 54))); }
        for (const [a, d] of [[1.8, 2.4], [5.4, 2.4], [3.6, 5]] as const) { stand(at(a0 + a, d), 0xf4f6f8, G + 0.9); for (const f of [-1, 1]) box(...at(a0 + a + f, d), e.u, 0.65, 0.75, G + 0.9, G + 1.75, plain(0x1f4f9e, 0x2f66c0)); if (hash(k, Math.round(a * d), 55) < 0.6) person(...at(a0 + a + 1, d), 9300 + k * 10 + Math.round(a)); }
      }
      // the open northern half: a darker floor, rows of tables, two parasols furled
      prism(ccw([at(24.6, 0.5), at(e.l - 0.5, 0.5), at(e.l - 0.8, 7), at(24.6, 7.4)]), G + 0.85, G + 0.95, { wall: Wall.PLAIN, wc: 0x6a4d40, rc: 0x7a5a4a, roof: Roof.PLAIN, airy: true });
      for (let a = 26, k = 0; a < e.l - 1.5; a += 2.9) for (const d of [1.8, 4.2, 6.2]) { k++; stand(at(a, d), hash(k, 56) < 0.6 ? 0xe9e4da : 0x55392c, G + 0.95); for (const f of [-0.95, 0.95]) box(...at(a + f, d), e.u, 0.6, 0.7, G + 0.95, G + 1.75, plain(0x44302a, 0x5a3f34)); if (hash(k, 57) < 0.45) person(...at(a + 0.95, d), 9400 + k); }
      for (const a of [29.5, 37]) { const q = at(a, 3.6); rod(q, G + 0.9, q, G + 3.6, 0.1, WHITE); turn(...q, [[G + 1.9, 0.4], [G + 2.3, 0.45], [G + 3.8, 0.08]], 0xf1ece0); }
      // planters of flowers at the deck's ends and by the posts
      for (let a = 1; a < e.l; a += 4.4) planter(at(a, 7.6), e.u, 1.6, 0xf1ece0, 0xb4477e, 0.5);
    }
    // the little round domed pavilion at the avenue's mouth
    {
      const c: P = [23727.3, 12295.6];
      turn(...c, [[G - 0.2, 2.9], [G + 1, 2.9], [G + 1.1, 2.6]], 0xe2d8c4);
      for (let k = 0; k < 8; k++) turn(c[0] + Math.cos(k * 0.785) * 2.2, c[1] + Math.sin(k * 0.785) * 2.2, [[G + 1, 0.28], [G + 4.2, 0.24]], WHITE);
      turn(...c, [[G + 4.1, 2.7], [G + 4.7, 2.7], [G + 4.7, 2.4]], WHITE); s.dome(...c, G + 4.7, 2.2, 0xc3c9d2);
    }
    // boats: the red dragon boat, blue gondolas, white swans; the gilded pipes standing in the water; chains along the quays
    const boat = (q: P, u: P, l: number, hull: number, inside: number, neon?: number) => {
      const n = left(u), p = (a: number, b: number): P => [q[0] + u[0] * a + n[0] * b, q[1] + u[1] * a + n[1] * b];
      prism(ccw([p(l / 2, 0), p(l * 0.28, 1), p(-l * 0.3, 1), p(-l / 2, 0), p(-l * 0.3, -1), p(l * 0.28, -1)]), G - 0.1, G + 0.7, { wc: hull, rc: hull, roof: Roof.PLAIN, neon });
      box(...q, u, l * 0.56, 1.3, G + 0.7, G + 0.78, plain(inside, inside));
      rod(p(l / 2 - 0.3, 0), G + 0.5, p(l / 2 + 0.6, 0), G + 2.1, 0.22, hull); rod(p(-l / 2 + 0.3, 0), G + 0.5, p(-l / 2 - 0.4, 0), G + 1.6, 0.18, hull);
      turn(...p(l / 2 + 0.6, 0), [[G + 1.9, 0.2], [G + 2.3, 0.42], [G + 2.7, 0.08]], 0xd8ae4c);
    };
    boat([23779.5, 12304.5], unit([0, 0], [-0.4, -0.92]), 7.4, 0xa32b30, 0xd9a05a, 0x8a2a3a);
    boat([23776, 12296], unit([0, 0], [-0.3, -0.95]), 6.4, 0x25478f, 0x8a5a3a, 0x3a5ac8);
    boat([23781.5, 12311], unit([0, 0], [-0.75, -0.66]), 5, 0xf1efe8, 0x55606a);
    boat([23764, 12278.8], unit([0, 0], [-0.55, 0.83]), 4.6, 0xf4f2ec, 0xd8c9a8, 0x6a7ad8);
    for (let k = 0; k < 9; k++) { const q: P = [23785.6 - k * 0.36, 12313.5 - k * 0.72]; turn(...q, [[G - 0.1, 0.24], [G + 1 + k * 0.28, 0.24], [G + 1.2 + k * 0.28, 0.08]], 0xd9ae45); }
    bollards(QUAY);
    bollards([[23731, 12301.4], [23734, 12303.3]]);
    for (const q of [[23785.6, 12322.8], [23790.5, 12307], [23785.6, 12297.6], [23774, 12325]] as P[]) lantern(q);
    // benches on the quay, the MarinArt signpost with its arrows, the black canopy on its mast
    for (const q of [[23788.8, 12303.5], [23786, 12320.5]] as P[]) box(...q, [0.45, 0.89], 2.6, 0.8, G, G + 0.8, plain(0x6e4a32, WOOD));
    {
      const q: P = [23791, 12312.5];
      rod(q, G, q, G + 5, 0.14, IRON);
      for (let k = 0; k < 4; k++) box(q[0] + (k % 2 ? 0.9 : -0.9), q[1], [1, 0], 1.6, 0.14, G + 2.9 + k * 0.45, G + 3.25 + k * 0.45, plain(IRON, IRON, { airy: true }));
      box(q[0], q[1] - 0.2, [1, 0], 1.7, 0.2, G + 0.9, G + 2.3, plain(IRON, IRON, { airy: true, neon: 0x6a5a30 })); box(q[0], q[1] - 0.34, [1, 0], 1.3, 0.1, G + 1.4, G + 1.75, plain(0xd8ae4c, 0xd8ae4c, { airy: true }));
      const m: P = [23788.5, 12317.5];
      rod(m, G, m, G + 6.2, 0.22, IRON);
      for (const e of [-1, 1]) for (const f of [-1, 1]) rod(m, G + 6.2, [m[0] + e * 2.8, m[1] + f * 1.7], G + 4.4, 0.07, IRON);
      box(...m, [0.9, -0.44], 5.6, 3.4, G + 4.2, G + 4.45, plain(0x25272c, 0x34363c, { airy: true }));
    }

    // ================= outside the walls: clipped trees and benches by the blocks, palms by the corner, the islands' trees
    {
      const u = unit(VEE[0], VEE[1]), n: P = [u[1], -u[0]], at = (a: number, d: number): P => [VEE[0][0] + u[0] * a + n[0] * d, VEE[0][1] + u[1] * a + n[1] * d];
      for (let a = 10, k = 0; a < 62; a += 7.9, k++) { ball(at(a, 1.7), 1.5, 9500 + k); for (const e of [2.4, 3.8, 5.2]) planter(at(a + e, 1.3), u, 1, e === 3.8 ? 0x2a2d33 : 0x6c5a4c, 0x3a6a2c, 0.55); if (a + 4 < 62) box(...at(a + 4, 3.3), u, 2.2, 0.6, G, G + 0.7, plain(0x33302c, 0x55483c)); }
      for (let a = 14; a < 62; a += 15.8) lantern(at(a, 4.2), 4.2);
    }
    for (const [i, q] of ([[23825, 12201.6], [23829.5, 12204.2], [23836, 12207.8], [23842.5, 12211.6], [23849, 12215.3], [23856, 12219.4], [23863, 12223.4], [23870, 12227.4]] as P[]).entries()) ball(q, i % 2 ? 1.9 : 1.35, 9600 + i);
    for (let a = 9; a < 56; a += 14) { const e = side(VEE, 1), q = e.at(a); lamp([q[0] + e.o[0] * 4, q[1] + e.o[1] * 4], 4.2, true); }
    for (const [i, q] of ([[23875, 12282], [23876.5, 12274], [23882.5, 12269.5], [23884, 12260.5], [23888.5, 12256], [23879, 12266], [23887, 12236.5]] as P[]).entries()) palm(q, 6.5 + hash(i, 61) * 2, 9700 + i, 2.2);
    // the roundabout's big tree and shrubs, the row on the long island, the last island's clump
    tree([23846.5, 12193.5], 5.4, "leaf", 9801, 8.4); tree([23853.8, 12191.5], 1.3, "bush", 9802, 1.8); tree([23854.5, 12188.5], 1.2, "bush", 9803, 1.6);
    for (let k = 0; k < 11; k++) tree([23868 + k * 2.8 + hash(k, 62) * 0.8, 12202.8 + k * 1.02 + hash(k, 63)], 2 + hash(k, 64) * 0.7, "leaf", 9810 + k, 3.6 + hash(k, 65) * 1.2);
    for (const [x, y, r] of [[23889, 12193.5, 2.6], [23893, 12197, 2.2], [23856, 12189, 0.9]] as const) tree([x, y], r, "leaf", Math.round(x + y), r * 1.9);
    // the north-eastern island: a stand of palms in the grass; small ones along the drive
    for (const [i, q] of ([[23807, 12367], [23813, 12366.6], [23819, 12368], [23813.5, 12360.5], [23820, 12362.8], [23826.5, 12365], [23830.5, 12358.5], [23819.5, 12356], [23825, 12354.5], [23809, 12358]] as P[]).entries()) palm(q, 6 + hash(i, 66) * 3.5, 9900 + i, 2.4);
    for (const [i, q] of ([[23841, 12335], [23846.5, 12329], [23850.5, 12323.5]] as P[]).entries()) palm(q, 5.5 + hash(i, 67), 9950 + i, 1.9);
    for (const [i, q] of ([[23866, 12298.5], [23868, 12295.5], [23870, 12292.5], [23872, 12289.8]] as P[]).entries()) tree(q, 1.3, "bush", 9960 + i, 1.7);
    for (let k = 0; k < 7; k++) lamp([23806 + k * 13.6, 12188.6], 7, false);
    for (const q of [[23789, 12251], [23800.5, 12253], [23834, 12249], [23886.5, 12235], [23886, 12253.5], [23917, 12232], [23874, 12294], [23860, 12318], [23840, 12350], [23823, 12381]] as P[]) lamp(q, 4.6, true);

    // ---- the black iron fence along the lawn of Atatürk Caddesi, tall posts with winged lamps and banners inside it, clipped cones outside
    const fence = (l: P[]) => {
      let from: P | null = null;
      walk(l, 1.5, 0, (x, y) => { const q: P = [x, y]; if (!on(q)) return; const z = heightAt(x, y); rod(q, z - 0.2, q, z + 2.3, 0.07, IRON); if (from) { const h = heightAt(...from); for (const t of [0.35, 1.95]) rod(from, h + t, q, z + t, 0.055, IRON); rod([(from[0] + x) / 2, (from[1] + y) / 2], z, [(from[0] + x) / 2, (from[1] + y) / 2], z + 2.15, 0.04, IRON); } from = q; });
      walk(l, 7.5, 0, (x, y) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [1, 0], 0.5, 0.5, z - 0.3, z + 2.6, plain(IRON)); });
    };
    fence(FENCE);
    fence([[23922.5, 12217], [23931, 12204]]);
    walk(FENCE, 19, 8, (x, y, dx, dy) => {
      const q: P = [x - dy * -1.3, y + dx * -1.3]; if (!on(q)) return; const z = heightAt(...q), c = pick([0xd8437a, 0x7a4fb8, 0xe0862c], hash(Math.round(y), 71));
      rod(q, z, q, z + 8, 0.12, IRON); for (const e of [-1, 1]) rod(q, z + 7.6, [q[0] + e * 1.1, q[1]], z + 8.3, 0.1, 0x3a3d42);
      box(q[0] + 0.55, q[1], [1, 0], 0.95, 0.1, z + 4.2, z + 7, plain(c, c, { airy: true })); box(q[0] + 0.55, q[1] - 0.08, [1, 0], 0.7, 0.05, z + 5.2, z + 6, plain(0xf6e7b0, 0xf6e7b0, { airy: true }));
    });
    walk(FENCE, 13, 4, (x, y, dx, dy) => { const q: P = [x - dy * 3.6, y + dx * 3.6]; if (on(q)) tree(q, 1.25, "cypress", Math.round(x + y), 4); });

    // ================= the gate: the white gatehouse with its band of little arches and red tiled roof, black gate posts, open leaves, barrier
    {
      const c: P = [23919.5, 12220.6], u: P = [0.94, 0.34], n = left(u), at = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], z = heightAt(...c), L = z - G;
      box(...c, u, 4.6, 4.6, z - 0.3, z + 3.9, plain(0x23282e, 0xd9d4ca));
      for (const a of [-2.8, 2.8]) for (const b of [-2.8, 2.8]) turn(...at(a, b), [[z, 0.55], [z + 0.6, 0.55], [z + 0.65, 0.38], [z + 3.5, 0.34], [z + 3.9, 0.55]], WHITE, Tex.FLUTES);
      for (const a of [-1.2, 1.2]) slab(at(a, -2.3), u, [n[1] < 0 ? n[0] : -n[0], -Math.abs(n[1])], 0.02, 0.45, L, L + 3.9, WHITE);
      box(...c, u, 6.3, 6.3, z + 3.9, z + 4.3, plain(WHITE, WHITE)); box(...c, u, 5.9, 5.9, z + 4.3, z + 5.9, plain(WHITE, WHITE));
      for (const [o, t] of [[[-n[0], -n[1]], u], [u, n], [[-u[0], -u[1]], n]] as [P, P][]) for (let a = -2.25; a <= 2.26; a += 0.9) slab([c[0] + o[0] * 2.95 + t[0] * a, c[1] + o[1] * 2.95 + t[1] * a], t[0] < 0 ? [-t[0], -t[1]] : t, o, 0.04, 0.45, L + 4.45, L + 5.75, 0x252b31, 0xffd9a0);
      box(...c, u, 6.2, 6.2, z + 5.9, z + 6.15, plain(WHITE, WHITE));
      box(...c, u, 5.9, 5.9, z + 6.15, z + 6.3, { roof: Roof.HIP, slope: 0.55, wc: 0x8f4a38, rc: 0x9d5541 });
      // the posts of the gate either side of the lane, their open leaves swung inwards, the raised barrier
      for (const q of [[23915.2, 12227.2], [23912.3, 12236.4], [23909, 12225.5]] as P[]) { const h = heightAt(...q); box(...q, u, 1.1, 1.1, h - 0.2, h + 4.6, plain(IRON, 0x34363c)); turn(...q, [[h + 4.6, 0.4], [h + 5, 0.45], [h + 5.4, 0.05]], 0x2c2e33); }
      for (const [a, b] of [[[23915.2, 12227.2], [23909.4, 12225.6]], [[23912.3, 12236.4], [23906.5, 12234]]] as [P, P][]) fence([a, b]);
      for (let k = 0; k < 8; k++) rod([23914.4 - k * 0.3, 12228 + k * 0.05], G + 1.1 + k * 0.62, [23914.1 - k * 0.3, 12228.05 + k * 0.05], G + 1.72 + k * 0.62, 0.12, k % 2 ? 0xd23b2e : 0xf4f1ea);
      box(23914.6, 12228.2, u, 0.7, 0.7, z, z + 1.3, plain(0xe58a2c, 0xf0a040));
      // the black board that points the way in, a cloud-clipped pine beside the gatehouse
      { const text = "GIRIS", cell = 0.2; box(23925.5, 12225.5, [1, 0], wide(text) * cell + 0.8, 0.2, G + 0.6, G + 2.2, plain(IRON, IRON, { airy: true, bright: true, sign: { text, colours: [0xf4f4f0], cell, rise: 0.3, left: 0.4, up: 0.1 } })); }
      turn(23924.5, 12221.5, [[z, 0.22], [z + 3.4, 0.14]], 0x6a5142); for (const [e, f, h, r] of [[-0.9, 0, 1.6, 0.9], [0.9, 0.3, 2.3, 0.85], [-0.6, -0.2, 3, 0.75], [0.3, 0, 3.8, 0.8]] as const) turn(23924.5 + e, 12221.5 + f, [[z + h, r * 0.5], [z + h + 0.3, r], [z + h + 0.75, r * 0.3]], 0x2f5a34);
    }
    // the two tall Norfolk pines that stand by the gate
    for (const [x, y, h] of [[23910.5, 12243, 14], [23916.5, 12247, 11]] as const) { const z = heightAt(x, y); turn(x, y, [[z, 0.3], [z + h, 0.08]], 0x5a4634); for (let k = 0; k < 8; k++) { const t = z + 2 + (k / 8) * (h - 2.6), r = 3 * (1 - k / 9); turn(x, y, [[t, r * 0.35], [t + 0.25, r], [t + 0.95, r * 0.22]], k % 2 ? 0x2b5436 : 0x356240); } }

    // the brown direction sign that hangs over Atatürk Caddesi from a curved grey pole at the kerb
    {
      const q: P = [23903.5, 12261], z = heightAt(...q), o: P = [23912.5, 12264.5], u = unit(q, o);
      rod(q, z - 0.2, q, z + 6.4, 0.26, 0x8f9598);
      let from: P = q, high = z + 6.4;
      for (let k = 1; k <= 6; k++) { const a = (k / 6) * 1.5708, to: P = [q[0] + (o[0] - q[0]) * (1 - Math.cos(a)), q[1] + (o[1] - q[1]) * (1 - Math.cos(a))], h = z + 6.4 + Math.sin(a) * 1.8; rod(from, high, to, h, 0.22, 0x8f9598); from = to; high = h; }
      rod(o, z + 8.2, [o[0] + u[0] * 6, o[1] + u[1] * 6], z + 8.2, 0.2, 0x8f9598);
      const c: P = [o[0] + u[0] * 3, o[1] + u[1] * 3];
      box(...c, u, 6.4, 0.2, z + 5.9, z + 8.6, plain(0x6b3a2e, 0x6b3a2e, { airy: true }));
      for (const [h, l] of [[7.7, 4.6], [6.8, 3.6]] as const) slab(c, u, [u[1], -u[0]], 0.12, l, z - G + h, z - G + h + 0.35, 0xf4f1ea);
    }

    // ================= people: on the plaza, round the tree, on the quays, on the drive's walks
    for (let k = 0; k < 110; k++) { const a = hash(k, 81) * 6.2832, d = 7 + hash(k, 82) * 16, q: P = [FIR[0] + Math.cos(a) * d, FIR[1] + Math.sin(a) * d * 1.1 + (hash(k, 83) < 0.3 ? 14 : 0)]; if (on(q) && s.clear(...q, 0.7) && s.classAt(...q) !== C.WEED) person(...q, 8800 + k); }
    walk(offset(ccw(HARBOUR), 2.4).filter(q => q[0] > 23778), 2.6, 0, (x, y, _dx, _dy, at) => { if (hash(Math.round(at), 84) < 0.45 && s.clear(x, y, 0.6) && s.classAt(x, y) !== C.WEED) person(x, y, 8950 + Math.round(at)); });
    for (let k = 0; k < 14; k++) { const t = hash(k, 85), q: P = [23772 + t * 52 + hash(k, 86) * 2, 12229 - t * 27 - hash(k, 87) * 2.5]; if (on(q) && s.clear(...q, 0.6)) person(...q, 8900 + k); }
    // cars waiting along the drive
    for (const [x, y, seed] of [[23894, 12253, 1], [23889, 12270, 2]] as const) s.car(x, y, [0.5, -0.87], seed + 7);
  },
};
