// IC Santai (IC Hotels Santai Family Resort), Belek's shore: the cream main building with its red tiled roofs, clock tower and five turrets (cream as
// the hotel's 2026 fact sheet shows it; older photographs show it raspberry red), the white restaurant with a roof terrace in front of it, the solar-roofed hall, the two
// halves of the pool with the brown bridge, the children's village under white sails, the lagoon of coloured villas, the garden houses, the forest pool,
// the aquapark and the hall with the solar roof in the north, the amphitheatre, the tennis courts, the beach with its pavilions and the pier.
// Measured off the satellite pictures of autumn 2026; looks from the hotel's and tour operators' photographs and its summer 2026 fact sheet.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, near, nearestEdge, offset, thick, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xf6dfae, PALE = 0xf7ecd2, WHITE = 0xf6f3ec, TILE = 0xc25c42, SPIRE = 0xc96a50, GLASS = 0x41586b, IRON = 0xdfe0dc, DARKROOF = 0x57504c, FLATRED = 0x8a4a40, PANEL = 0x2b3552;
const VILLA_ROOF = 0xbb6649, RED = 0xb9433a, ORANGE = 0xd36c3c, IVORY = 0xf1ede3, BLUE = 0x8fa3cf, SAGE = 0xb7c2a6;
const TIMBER = 0xb4683c, REED = 0xab9472, CANVAS = 0xeee3cd, LINEN = 0xe9dcc3, PURPLE = 0x8d55b6;

/** The picture's lean on this shore: what stands `h` metres high was seen this far up the picture and a little to the left of its foot. */
const down = (p: P[], h: number): P[] => p.map(([x, y]): P => [x + 0.1 * h, y - 0.55 * h]);
const deg = (a: number): P => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];

// ---- the main building, outlines read at its roofs (eaves 22.5 m: ground floor and six storeys)
const EAVES = 22.5;
/** The south-western wing that runs down to the hall and ends in steps. */
const WEST_WING = down([[23156.5, 10277], [23174, 10249], [23193, 10255.5], [23177, 10283], [23168, 10286]], EAVES);
/** The wing from the clock tower back to the turrets, its dormers looking east. */
const LINK = down([[23159, 10295], [23181, 10297], [23186.5, 10320], [23168, 10327]], EAVES);
/** The block of the front, whose terraces step down towards the pool. */
const FRONT = down([[23178, 10320], [23202, 10313], [23206.5, 10332], [23174, 10340.5]], EAVES);
/** The northern wing and its southern head with the two turrets. */
const NORTH_WING = down([[23180, 10360], [23199.5, 10356], [23212.3, 10401.3], [23192.8, 10407.2]], EAVES);
const NORTH_HEAD = down([[23178.6, 10346], [23194, 10343], [23198.5, 10357.5], [23182.5, 10361]], EAVES);
/** The white restaurant east of the front, with its terrace on the roof. */
const TERRACE: P[] = down([[23210.5, 10296], [23237, 10291], [23244, 10323.5], [23216, 10331]], 8);
/** The low glazed wing under red tiles between the south-western wing and the pool. */
const CONSERVATORY: P[] = [[23184, 10266], [23194.5, 10244], [23196, 10233], [23203.5, 10231], [23210, 10242], [23207, 10256], [23200, 10268], [23190, 10272]];
/** The big hall with the solar panels and its lower roofs. */
const HALL = down([[23186, 10172], [23204, 10161], [23243, 10185], [23206, 10239], [23196, 10230], [23174, 10215]], 7);

// ---- water, traced at the ground
const LAGOON: P[] = ccw([
  [23223.2, 10419], [23235, 10417.5], [23239, 10420], [23246.5, 10435], [23248.5, 10437], [23254, 10436.8], [23262, 10430], [23263.5, 10422.5], [23270, 10416], [23272, 10411.5], [23280, 10402], [23285, 10394],
  [23290, 10390], [23295.5, 10383], [23294, 10376], [23299.5, 10367], [23306, 10366.5], [23309.5, 10364], [23310, 10359.5], [23316.5, 10350], [23318, 10350], [23324, 10342], [23325.5, 10340], [23313, 10330],
  [23300, 10324], [23289.5, 10319.5], [23284.5, 10318.5], [23280, 10319], [23276, 10321], [23270, 10329], [23264, 10339], [23260, 10343], [23252, 10358], [23250, 10363], [23247.5, 10367.5],
  [23246, 10373], [23242, 10380], [23238.5, 10385], [23233, 10396], [23228, 10403.5], [23224.5, 10411],
]);
/** The island in it with the three houses. */
const ISLAND: P[] = ccw([
  [23245, 10411], [23252, 10414], [23256, 10412], [23257, 10407], [23265, 10402], [23276, 10391], [23273, 10385], [23276, 10383], [23283, 10384], [23288, 10374], [23285, 10369], [23294, 10361], [23297.5, 10362],
  [23311, 10343.5], [23311.5, 10338], [23309.5, 10337], [23285.8, 10321.7], [23283, 10325], [23279, 10329], [23271, 10340.5], [23272, 10341.5], [23266, 10351], [23259, 10363], [23259, 10369], [23256, 10372],
  [23260, 10380], [23254, 10381], [23251, 10385], [23244, 10398], [23242, 10403], [23243, 10406],
]);
/** The animation pool: a turquoise round end, the channel under the bridge, the deep round end. */
const POOL: P[] = ccw([[590, 620], [500, 575], [400, 566], [290, 588], [210, 665], [170, 780], [178, 885], [215, 965], [265, 1020], [335, 945], [420, 975], [480, 975], [560, 945], [625, 885], [705, 755], [810, 590], [880, 500], [935, 440], [985, 425], [1028, 465], [1025, 520], [1220, 670], [1268, 590], [1278, 480], [1245, 395], [1180, 325], [1095, 270], [1005, 258], [920, 285], [840, 345], [760, 420], [695, 485], [630, 560]].map(([a, b]): P => [23210 + a / 15, 10295 - b / 15]));
/** Its turquoise round end, north-west of the lane that crosses it; the rest is tiled deep blue. */
const POOL_WEST: P[] = ccw([[590, 620], [500, 575], [400, 566], [290, 588], [210, 665], [170, 780], [178, 885], [215, 965], [265, 1020], [335, 945], [412, 802]].map(([a, b]): P => [23210 + a / 15, 10295 - b / 15]));
const SILENCE: P[] = curve([[23150, 10422.5], [23155, 10418], [23165, 10415.5], [23172, 10418], [23174, 10424], [23170, 10433], [23164, 10434.5], [23163, 10427], [23157, 10423.5]], 4);
const SLIDE_POOL: P[] = [[23231.2, 10473.5], [23243.8, 10473.5], [23243.8, 10482], [23241.5, 10485], [23231.2, 10485]];
const KIDS_POOL: P[] = curve([[23312, 10270], [23320, 10270.5], [23327, 10266.5], [23329, 10260.5], [23324, 10255], [23320, 10249.5], [23314, 10250], [23311, 10254], [23312.5, 10262]], 4);
const VILLA_POOL: P[] = rect([23389, 10276.5], deg(-27), 7, 3.6);

// ---- the children's village and the ground of its sails
const VILLAGE: P[] = [[23286, 10296], [23300, 10310], [23352, 10326], [23382, 10312], [23368, 10290], [23332, 10262], [23330, 10246], [23316, 10228], [23290, 10236], [23310, 10248], [23304, 10276]];
/** The satellite shows the garden houses' roofs (OpenStreetMap's outlines); they stand this far down. */
const BUNGALOWS: P[][] = [
  [[23324, 10226], [23318, 10237], [23331, 10244], [23337, 10234]], [[23337, 10240], [23332, 10251], [23345, 10258], [23351, 10248]], [[23352, 10254], [23346, 10265], [23359, 10272], [23365, 10261]],
  [[23366, 10267], [23360, 10277], [23374, 10286], [23380, 10276]], [[23384, 10285], [23378, 10300], [23392, 10307], [23399, 10292]],
].map(p => ccw(down(p as P[], 4)));

// ---- the villas round the lagoon: roof centre as seen, the angle of its ridge, length, depth, the walls' colour
const VILLAS: [number, number, number, number, number, number][] = [
  [23236, 10437.5, 29, 14, 8, SAGE], [23262, 10445.5, -35, 12, 9, RED], [23272, 10440, -35, 11, 9, IVORY], [23279.5, 10429, -38, 11, 8.5, IVORY], [23291, 10411, -50, 16.5, 9.5, BLUE], [23305, 10392, -48, 14.5, 10, RED],
  [23314.5, 10378.5, -48, 11, 9, IVORY], [23321, 10369.5, -48, 11.5, 9.5, ORANGE], [23332, 10354, -52, 14.5, 9.5, IVORY], [23328, 10323.5, 29, 11.5, 8, IVORY], [23336.5, 10329.5, 29, 8.5, 8.5, ORANGE],
  [23296.5, 10312.5, 13, 11, 9, BLUE], [23307.5, 10314, 13, 10.5, 8, IVORY], [23269.5, 10317, -45, 18, 9.5, RED], [23246.5, 10346.5, -55, 12, 8.5, BLUE], [23254, 10337, -55, 11.5, 8.5, IVORY], [23238, 10366, -63, 14, 8.5, IVORY],
  [23228.5, 10392, -68, 11.5, 8, ORANGE], [23231.5, 10382, -68, 10.5, 8, IVORY], [23213.5, 10416, -60, 13.5, 9, RED], [23218, 10404, -60, 9.5, 8, IVORY], [23256.5, 10397.5, -38, 17, 10, IVORY], [23276.5, 10369, -60, 12.5, 9.5, BLUE], [23289.5, 10347.5, 29, 11.5, 8.5, ORANGE],
];

/** The pier, from the sand out to its crooked head. */
const PIER: P[] = [[23457.8, 10176.8], [23479.5, 10139.5]], PIER_HEAD: P[] = ccw([[23482, 10140.6], [23479.4, 10135.6], [23472.6, 10136.2], [23473.6, 10139.6], [23477.4, 10140]]);

// ---- the beach: everything on the sea's side of the garden's edge
const SHORE_EDGE: P[] = [[23198, 10101], [23209, 10084], [23230, 10084], [23232, 10096], [23262, 10112], [23272, 10126], [23279, 10141], [23290, 10135], [23323, 10155], [23338, 10167], [23350, 10177], [23361, 10183], [23380, 10190], [23391, 10192], [23398, 10196], [23406, 10208], [23420, 10216], [23436, 10229]];
const BEACH: P[] = ccw([[23197, 10101], ...SHORE_EDGE.slice(1), [23450, 10200], [23478, 10138], [23239, 9998], [23224, 10060]]);
/** Seaward, square to the shore. */
const SEA: P = [0.515, -0.857], ALONG: P = [0.857, 0.515];

/** The height of a tiled roof over a point of an outline. */
const roofAt = (p: P[], [x, y]: P, eaves: number, slope: number) => { nearestEdge(offset(p, 0.55), x, y); return eaves + near.d * slope; };
const at = (c: P, u: P, a: number, b: number): P => [c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b];

/** Water lit from below after dark: tiles of the water's own colour over a pool, so that by day nothing shows. */
function glow(s: Stage, p: P[], tint: (q: P) => [day: number, night: number] | null) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), D = 1.5;
  for (let y = Math.min(...ys) + D / 2; y < Math.max(...ys); y += D) for (let x = Math.min(...xs) + D / 2; x < Math.max(...xs); x += D) {
    if (!s.on([x, y]) || ![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([e, f]) => inside(p, x + e * D * 0.5, y + f * D * 0.5))) continue;
    const z = s.heightAt(x, y), t = tint([x, y]);
    if (!t) continue;
    const sparkle = hash(Math.round(x * 7), Math.round(y * 7), 12) < 0.09 ? (t[0] === 0x5075c4 ? 0x6d8fd4 : 0x8fe0e8) : t[0];
    s.prism(rect([x, y], [1, 0], D, D), z - 0.05, z + 0.02, { roof: Roof.PLAIN, wc: sparkle, rc: sparkle, airy: true, neon: t[1] });
  }
}

/** Windows, balconies and the lit rooms along every wall of an outline that looks to the viewer. */
function face(s: Stage, p: P[], z: number, floors: number, rise: number, o: { bay?: number; balcony?: boolean; skirt?: boolean; share?: number } = {}) {
  const { box, rooms, on } = s;
  // the front of the house is all set-backs: left to cast shadows on one another its walls would stay blue all day
  const plain = (wc: number, rc = wc, more = {}) => s.plain(wc, rc, { bright: true, ...more });
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), n: P = [u[1], -u[0]];
    if (n[1] > -0.12 || l < 2.5 || !on(a)) return;
    const k = Math.max(1, Math.round(l / (o.bay ?? 3.1))), w = l / k, out = (q: P, d: number): P => [q[0] + n[0] * d, q[1] + n[1] * d];
    for (let j = 0; j < k; j++) {
      const q: P = [a[0] + u[0] * (j + 0.5) * w, a[1] + u[1] * (j + 0.5) * w];
      for (let f = 0; f < floors; f++) {
        const h = z + f * rise;
        box(...out(q, 0.08), u, w * 0.4, 0.12, h + 0.8, h + 2.45, plain(hash(j, f, 7711) < 0.3 ? 0x6d8494 : GLASS));
        if (o.balcony === false) continue;
        box(...out(q, 0.4), u, w * 0.66, 0.7, h - 0.08, h + 0.1, plain(PALE, WHITE, { neon: 0x8a6440 }));
        box(...out(q, 0.72), u, w * 0.66, 0.1, h + 0.8, h + 0.95, plain(WHITE, WHITE, { airy: true }));
        for (const e of [-0.31, 0.31]) box(...out([q[0] + u[0] * w * e, q[1] + u[1] * w * e], 0.72), u, 0.12, 0.1, h + 0.1, h + 0.8, plain(IRON, IRON, { airy: true }));
      }
    }
    if (o.skirt) for (let f = 1; f <= floors; f++) box((a[0] + b[0]) / 2 + n[0] * 0.55, (a[1] + b[1]) / 2 + n[1] * 0.55, u, l + 0.8, 1, z + f * rise - 0.35, z + f * rise - 0.05, plain(TILE, TILE, { airy: true }));
    rooms([out(a, 0.22), out(b, 0.22)], z + 0.95, floors, rise, w, o.share ?? 0.4);
  });
}

/** A block of the main building: a glazed ground floor, cream storeys with their balconies, a white cornice and a tiled roof. */
function wing(s: Stage, p: P[], g: number, eaves: number, o: { slope?: number; balcony?: boolean; skirt?: boolean; floors?: number } = {}) {
  const { prism, plain } = s, q = ccw(p);
  // the lobby floor shines through its glass at night, the walls above are washed with warm light
  prism(q, g - 3, g + 4, { wall: Wall.GLASS, wc: PALE, rc: PALE, neon: 0xa87a42 });
  prism(q, g + 4, g + eaves - 0.5, { wall: Wall.PLAIN, wc: CREAM, rc: PALE, bright: true, neon: 0x76543a });
  prism(offset(q, 0.4), g + eaves - 0.5, g + eaves, plain(WHITE, WHITE, { bright: true, neon: 0x8a6a44 }));
  prism(q, g + eaves, g + eaves + 0.05, { roof: Roof.HIP, slope: o.slope ?? 0.42, wc: TILE, rc: TILE });
  face(s, q, g + 4.1, o.floors ?? Math.round((eaves - 4) / 3.1), 3.08, { share: 0.5, ...o });
}

/** A white dormer under its little red gable, looking along `look`. */
function dormer(s: Stage, q: P, z: number, look: P) {
  const u: P = [-look[1], look[0]];
  s.box(...q, u, 1.3, 1.2, z - 0.5, z + 0.9, s.plain(WHITE));
  s.box(q[0] + look[0] * 0.65, q[1] + look[1] * 0.65, u, 0.7, 0.12, z, z + 0.75, s.plain(GLASS));
  s.prism(rect(q, u, 1.4, 1.3), z + 0.9, z + 0.95, { roof: Roof.HIP, slope: 0.9, wc: TILE, rc: TILE });
}
/** A white chimney with a tiled cap. */
function chimney(s: Stage, q: P, u: P, z: number) {
  s.box(...q, u, 0.9, 0.9, z - 0.8, z + 1.5, s.plain(WHITE));
  s.prism(rect(q, u, 1.2, 1.2), z + 1.5, z + 1.55, { roof: Roof.HIP, slope: 1, wc: TILE, rc: TILE });
}

/** A turret: a square cream shaft, small arched windows under a cornice, a tall pyramid of tiles with a spike. */
function turret(s: Stage, q: P, g: number, top: number) {
  const { prism, box, plain, rod } = s, u: P = [0.98, 0.2], n: P = [0.2, -0.98];
  if (!s.on(q)) return;
  prism(rect(q, u, 4.2, 4.2), g + 15, g + top, { wall: Wall.PLAIN, wc: PALE, rc: PALE, bright: true, neon: 0x80603e });
  for (const e of [-0.9, 0.9]) box(...at(at(q, u, e, 0), n, 2.14, 0), u, 0.9, 0.12, g + top - 2.6, g + top - 0.9, plain(GLASS, GLASS, { neon: 0xffc870 }));
  prism(rect(q, u, 4.9, 4.9), g + top, g + top + 0.45, plain(WHITE));
  prism(rect(q, u, 4.1, 4.1), g + top + 0.45, g + top + 0.5, { roof: Roof.HIP, slope: 1.85, wc: SPIRE, rc: SPIRE });
  rod(q, g + top + 4.6, q, g + top + 6.6, 0.1, 0x6a4a3a);
}

/** The clock tower at the inner corner: a tall strip of dark glass under a gable with the clock. */
function clockTower(s: Stage, q: P, g: number) {
  const { prism, box, rod } = s, u: P = [0.97, 0.243], n: P = [0.243, -0.97], w = 8, d = 6.6;
  const plain = (wc: number, rc = wc, more = {}) => s.plain(wc, rc, { bright: true, ...more });
  const front = (a: number, b = 0): P => at(at(q, n, d / 2 + b, 0), u, a, 0);
  prism(rect(q, u, w, d), g - 3, g + 28, { wall: Wall.PLAIN, wc: CREAM, rc: PALE, bright: true, neon: 0x6a4c2c });
  for (const e of [-1.25, 1.25]) {
    box(...front(e, 0.08), u, 1.9, 0.16, g + 4.4, g + 25.6, plain(0x2e4254));
    for (let z = 7.4; z < 25; z += 3.1) box(...front(e, 0.2), u, 1.9, 0.1, g + z, g + z + 0.18, plain(IRON, IRON, { neon: 0xffcf7a }));
    box(...front(e, 0.2), u, 0.16, 0.1, g + 4.4, g + 25.6, plain(IRON));
  }
  box(...front(0, 0.08), u, 0.5, 0.2, g + 4.4, g + 26.4, plain(PALE));
  prism(rect(q, u, w + 0.8, d + 0.8), g + 26.6, g + 27.2, plain(WHITE));
  // the gable in courses that narrow to the ridge, tiles along its two edges
  for (let k = 0; k < 14; k++) {
    const z = g + 27.2 + k * 0.4, half = (w / 2) * (1 - k / 15.5);
    box(...q, u, half * 2, d, z, z + 0.4, plain(CREAM, CREAM));
    for (const e of [-1, 1]) box(...at(q, u, e * (half + 0.15), 0.5), u, 0.4, d - 0.4, z + 0.1, z + 0.5, plain(0x9e3f30, TILE));
  }
  for (let z = -1.7; z <= 1.71; z += 0.34) { const half = Math.sqrt(Math.max(0, 1.9 * 1.9 - z * z)); box(...front(0, 0.16), u, half * 2, 0.14, g + 29.2 + z, g + 29.55 + z, plain(0xfbfaf4, 0xfbfaf4, { neon: 0xfff1cc })); }
  box(...front(0, 0.3), u, 0.2, 0.1, g + 29.25, g + 30.7, plain(0x2a2a2a));
  box(...front(0.55, 0.3), u, 1.1, 0.1, g + 29.2, g + 29.4, plain(0x2a2a2a));
  rod(q, g + 32.8, q, g + 34.8, 0.1, 0x6a4a3a);
}

/** A villa of the lagoon: two storeys under terracotta, white frames round the windows, chimneys on the ridge. */
function villa(s: Stage, c: P, u: P, l: number, w: number, wall: number, seed: number) {
  const { prism, box, plain, on, heightAt } = s;
  if (!on(c)) return;
  const g = heightAt(...c), p = rect(c, u, l, w);
  // the villas' fronts are lit from the gardens: a dim glow of their own colour
  prism(p, g - 1, g + 6, { wall: Wall.PLAIN, wc: wall, rc: wall, neon: ((wall >> 2) & 0x3f3f3f) + 0x0c0600 });
  prism(p, g + 6, g + 6.05, { roof: Roof.HIP, slope: 0.52, wc: VILLA_ROOF, rc: VILLA_ROOF });
  p.forEach((a, i) => {
    const b = p[(i + 1) % 4], v = unit(a, b), n: P = [v[1], -v[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.floor(len / 3.3));
    if (n[1] > -0.2) return;
    for (let j = 0; j < k; j++) {
      const q: P = [a[0] + v[0] * ((j + 0.5) * len) / k + n[0] * 0.08, a[1] + v[1] * ((j + 0.5) * len) / k + n[1] * 0.08];
      for (const [z0, z1, wide] of [[0.1, 2.3, 1.7], [3.4, 5.2, 1.5]]) {
        box(...q, v, wide + 0.4, 0.1, g + z0, g + z1 + 0.2, plain(WHITE));
        box(q[0] + n[0] * 0.08, q[1] + n[1] * 0.08, v, wide - 0.4, 0.1, g + z0 + 0.1, g + z1, plain(z0 > 1 ? GLASS : 0x6a5646, GLASS, hash(seed, j, z0 > 1 ? 1 : 2) < 0.55 ? { neon: 0xffc370 } : {}));
      }
      // the upper storey's balcony: white, or of teal wood
      if (hash(seed, j, 7721) < 0.6) {
        const c2 = hash(seed, 7722) < 0.25 ? 0x3f8a86 : WHITE;
        box(q[0] + n[0] * 0.6, q[1] + n[1] * 0.6, v, 2.6, 1.2, g + 2.95, g + 3.15, plain(WHITE));
        box(q[0] + n[0] * 1.1, q[1] + n[1] * 1.1, v, 2.6, 0.1, g + 3.9, g + 4.05, plain(c2, c2, { airy: true }));
        for (const e of [-1.2, -0.4, 0.4, 1.2]) box(q[0] + n[0] * 1.1 + v[0] * e, q[1] + n[1] * 1.1 + v[1] * e, v, 0.1, 0.1, g + 3.15, g + 3.9, plain(c2, c2, { airy: true }));
      }
    }
  });
  for (const e of [-0.22, 0.22]) chimney(s, at(c, u, e * l, -0.4), u, g + 6 + (w / 2) * 0.52);
  // a lower gable of its own on the side of the water
  if (l >= 12) {
    const m = at(c, u, l * 0.22, -(w / 2 + 0.8)), p2 = rect(m, u, l * 0.36, 2.6);
    prism(p2, g - 1, g + 4.6, { wall: Wall.PLAIN, wc: wall === IVORY ? BLUE : IVORY, rc: WHITE }); prism(p2, g + 4.6, g + 4.65, { roof: Roof.HIP, slope: 0.55, wc: VILLA_ROOF, rc: VILLA_ROOF });
  }
}

/** A closed sunshade of cream or red cloth on its pole. */
const furled = (s: Stage, q: P, c: number) => { const g = s.floor(q); s.turn(...q, [[g, 0.08], [g + 1.1, 0.08]], 0xd9d4ca); s.turn(...q, [[g + 1.1, 0.2], [g + 1.4, 0.42], [g + 2.7, 0.05]], c); };
/** Loungers along a line, every `step` metres, looking along `look`, a sunshade between every second pair. */
function sunbeds(s: Stage, l: P[], look: P, shade: number, open = false, step = 2.6) {
  let k = 0;
  walk(l, step, step / 2, (x, y) => {
    if (!s.on([x, y]) || !s.clear(x, y, 0.8)) return;
    s.lounger([x, y], look, 0xf4f1ea);
    if (k++ % 2 === 0) { const q: P = [x - look[1] * step * 0.5, y + look[0] * step * 0.5]; if (open) s.parasol(q, shade, 1.5); else furled(s, q, shade); }
  });
}

/** A long roof of canvas squares on white posts, loungers in its shade, from one end to the other. */
function pergola(s: Stage, a: P, b: P, w: number) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3.5));
  for (let k = 0; k < n; k++) {
    const q: P = [a[0] + u[0] * ((k + 0.5) * l) / n, a[1] + u[1] * ((k + 0.5) * l) / n];
    if (!s.on(q)) continue;
    const g = s.heightAt(...q);
    s.prism(rect(q, u, l / n - 0.15, w), g + 2.6, g + 2.66, { roof: Roof.HIP, slope: 0.14, wc: CANVAS, rc: CANVAS, airy: true });
    for (const e of [-w / 2, w / 2]) { const c = at(q, u, -l / n / 2, e); s.rod(c, g, c, g + 2.7, 0.08, IVORY); }
    for (const e of [-0.8, 0.8]) s.lounger(at(q, u, e, -w / 2 - 0.3), SEA, 0xf0e8da);
  }
}

/** A beach pavilion of 2024: a red-brown floor, white slatted walls and curtains, a reed roof, a sofa inside and two loungers before it. */
function pavilion(s: Stage, q: P, u: P, look: P) {
  const { box, prism, plain, rod, on, heightAt } = s;
  if (!on(q)) return;
  const g = heightAt(...q), c = (a: number, b: number): P => [q[0] + u[0] * a + look[0] * b, q[1] + u[1] * a + look[1] * b];
  prism(ccw([c(-2, -2), c(2, -2), c(2, 4.2), c(-2, 4.2)]), g - 0.3, g + 0.22, plain(0x8a4a2c, TIMBER));
  for (const a of [-1.75, 1.75]) for (const b of [-1.7, 1.5]) rod(c(a, b), g, c(a, b), g + 2.8, 0.13, WHITE);
  prism(rect(c(0, -0.1), u, 4, 3.6), g + 2.8, g + 3.0, { roof: Roof.FLAT, wc: WHITE, rc: REED, airy: true });
  for (const a of [-1.2, 0, 1.2]) box(...c(a, -0.1), u, 0.14, 3.7, g + 3.0, g + 3.08, plain(WHITE, WHITE, { airy: true }));
  box(...c(0, -1.75), u, 3.6, 0.15, g + 0.2, g + 2.8, plain(0xf2efe8));
  for (const a of [-1.75, 1.75]) box(...c(a, -1.1), u, 0.15, 1.3, g + 0.2, g + 2.8, plain(0xf2efe8));
  box(...c(0, -1.1), u, 2.6, 0.9, g + 0.2, g + 0.8, plain(0x6b7180, 0x8a90a0));
  for (const a of [-0.8, 0.8]) s.lounger(c(a, 2.8), look, 0xf8f6f0);
}

export const santai: Resort = {
  name: "IC Santai", zone: ZONES.santai,
  decks: [
    { p: [[23144, 10238], [23198, 10226], [23213, 10262], [23214, 10292], [23246, 10292], [23245, 10328], [23216, 10336], [23217, 10392], [23186, 10400], [23160, 10330], [23140, 10292]], z: 7.4, out: 5 },
    { p: [[23212, 10212], [23300, 10208], [23332, 10240], [23385, 10315], [23355, 10330], [23300, 10312], [23290, 10288], [23212, 10286]], z: 5.9, out: 6 },
    { p: [[23212, 10416], [23235, 10450], [23275, 10452], [23348, 10352], [23338, 10316], [23285, 10300], [23250, 10322], [23224, 10372]], z: 7, out: 5 },
    { p: [[23190, 10110], [23222, 10090], [23260, 10108], [23245, 10132], [23222, 10162], [23204, 10154]], z: 4.6, out: 4 },
    { p: [[23192, 10466], [23252, 10466], [23252, 10494], [23192, 10494]], z: 9.3, out: 4 },
  ],
  pools: [
    { p: POOL, c: C.COBALT, rim: 0.9 }, { p: POOL_WEST, rim: 0 }, { p: SILENCE, rim: 0.8 }, { p: SLIDE_POOL, rim: 0.7 }, { p: KIDS_POOL, c: C.AZURE, rim: 0.7, bathers: false },
    { p: arc([23156, 10436], 2, 0, 340, 12), c: C.AZURE, rim: 0.6, bathers: false }, { p: VILLA_POOL, rim: 0.6, bathers: false },
  ],
  courts: [
    { kind: "tennis", at: [23209, 10129], u: [0.495, -0.869], l: 34, w: 15, round: C.CLAY, inner: C.CLAY, fence: 3.4 },
    { kind: "tennis", at: [23224, 10137.5], u: [0.495, -0.869], l: 34, w: 15, round: C.SLATE, inner: C.SLATE, fence: 3.4 },
  ],
  piers: [{ p: ccw(thick(PIER, 3.2, false)[0]) }, { p: PIER_HEAD }],
  lamps: [
    [[23272, 10455], [23303, 10421], [23333, 10383], [23362, 10342]], [[23181, 10250], [23210, 10262], [23237, 10276], [23258, 10288]], [[23233, 10167], [23267, 10170], [23300, 10176], [23312, 10193], [23291, 10233]],
    [[23283, 10297], [23303, 10304], [23340, 10322]], [[23318, 10184], [23342, 10198], [23365, 10218], [23395, 10226], [23432, 10232]], [[23340, 10146], [23372, 10163], [23415, 10189], [23438, 10201]],
    [[23112, 10340], [23136, 10320]], [[23230, 10505], [23255, 10478], [23264, 10462]],
  ],
  palms: [
    // round the pool
    [23216, 10256], [23219, 10266], [23227, 10271], [23245, 10271], [23249, 10286], [23258, 10290], [23294, 10272], [23299, 10262], [23299.5, 10247], [23295, 10234], [23290, 10226], [23247, 10218], [23255, 10213], [23216, 10232], [23214, 10241], [23302, 10278],
    // between the front of the house and the pool
    [23204, 10268], [23209, 10277], [23216, 10283], [23199, 10280], [23224, 10285], [23212, 10271], [23230, 10279],
    // the two rows from the hall to the sea, the grove behind the beach restaurant
    [23233, 10168], [23240, 10171], [23247, 10170], [23254, 10168], [23261, 10171], [23268, 10169], [23275, 10172], [23282, 10174], [23289, 10176], [23296, 10179], [23238, 10163], [23252, 10161], [23270, 10163],
    [23243, 10196], [23262, 10187], [23279, 10190], [23295, 10193], [23304, 10186], [23316, 10168], [23266, 10207], [23240, 10184],
    [23304, 10217], [23230, 10155], [23236, 10143], [23241, 10134],
  ],
  tree: (x, y, r, k) => {
    const built = [WEST_WING, LINK, FRONT, NORTH_WING, NORTH_HEAD, TERRACE, CONSERVATORY, HALL, LAGOON, VILLAGE, BEACH, SILENCE, ...BUNGALOWS].some(p => inside(p, x, y));
    if (built || (x > 23181 && x < 23232 && y > 10460 && y < 10520) || (x > 23228 && x < 23252 && y > 10468 && y < 10494) || (x > 23196 && x < 23244 && y > 10088 && y < 10158) || (x > 23138 && x < 23170 && y > 10205 && y < 10262)) return null;
    if (Math.hypot(x - 23162, y - 10426) < 14) return null;
    // the pine wood in the west and north, the belt along the eastern road
    if ((x < 23181 && y > 10262) || y > 10442 || (x > 23372 && y > 10250)) return k < 0.85 ? "pine" : "leaf";
    if (x < 23181) return k < 0.6 ? "leaf" : "pine";
    // the gardens are open lawn with palms and young trees here and there; the lagoon's banks have few
    if (y < 10300) return k < 0.36 ? (r < 3 ? "palm" : "leaf") : k < 0.44 ? "bush" : null;
    return k < 0.45 ? "leaf" : k < 0.55 ? "bush" : null;
  },

  ground({ paint, way, ring }) {
    // lawns everywhere, the pine wood in the west and north on its own darker floor
    paint(ZONES.santai, C.LAWN);
    paint([[23105, 10285], [23140, 10288], [23158, 10300], [23176, 10392], [23186, 10440], [23182, 10532], [23168, 10532], [23150, 10440], [23105, 10380]], C.GARDEN);
    paint([[23186, 10522], [23235, 10532], [23290, 10470], [23270, 10462], [23256, 10485], [23230, 10520]], C.GARDEN);
    // the service road from the gate, its parking, the yard behind the house
    way([[23108, 10376], [23110, 10356], [23115, 10333], [23124, 10303], [23141, 10289]], 6, C.TARMAC);
    way([[23141, 10318], [23121, 10325], [23112, 10331]], 5.5, C.TARMAC);
    paint([[23108, 10326], [23128, 10324], [23140, 10318], [23142, 10290], [23133, 10280], [23108, 10299]], C.TARMAC);
    paint([[23114, 10338], [23130, 10338], [23132, 10327], [23116, 10327]], C.PARKING);
    way(arc([23131, 10324], 5.2, 0, 340, 14), 1.6, C.BEDS);
    paint([[23140, 10280], [23152, 10262], [23166, 10240], [23174, 10216], [23182, 10193], [23170, 10188], [23158, 10208], [23145, 10232], [23128, 10262], [23112, 10284]], C.PAVERS);
    // the drive before the western door
    paint([[23138, 10292], [23162, 10284], [23163, 10318], [23140, 10320]], C.PAVERS);
    // ---- the lagoon: white kerb, water, the island's lawn, the paved walk on it between the two bridges
    ring(LAGOON, 1.4, C.RIM); paint(LAGOON, C.WATER);
    ring(ISLAND, 1.2, C.RIM); paint(ISLAND, C.LAWN);
    way([[23259, 10367], [23260, 10377], [23269, 10383], [23281, 10388]], 3, C.KORDON);
    paint(curve([[23245, 10406], [23254, 10412], [23262, 10402], [23270, 10392], [23262, 10386], [23254, 10390], [23246, 10400]], 3), C.KORDON);
    // the wall that closes its northern end, the walk along it
    way([[23212, 10423], [23224, 10421], [23235, 10418], [23239, 10420]], 1.6, C.KORDON);
    // the walks of the lagoon: west, and the road along the east
    way([[23205, 10336], [23217, 10339], [23227, 10342], [23237, 10350], [23245, 10357], [23250, 10361]], 2.6, C.KORDON);
    way([[23239, 10333], [23244, 10318], [23253, 10304], [23262, 10290]], 3, C.KORDON);
    way([[23260, 10466], [23272.5, 10456], [23291, 10438], [23303, 10421], [23312, 10412], [23322, 10395], [23333, 10382.5], [23342, 10370], [23350, 10349], [23362, 10340]], 4, C.CONCRETE);
    way([[23293.5, 10396], [23303, 10401], [23312, 10409]], 2.4, C.PAVERS);
    paint(curve([[23301, 10424], [23306, 10430], [23314, 10426], [23318, 10417], [23311, 10414], [23304, 10417]], 3), C.GRAVEL);
    // ---- the pool's deck, its dark wooden sun decks, the paths to it
    paint(curve([[23219, 10250], [23221, 10262], [23232, 10266], [23243, 10264], [23250, 10272], [23259, 10283], [23272, 10286], [23286, 10288], [23297, 10281], [23302, 10268], [23301, 10250], [23297, 10240], [23292, 10228], [23283, 10226], [23270, 10226], [23258, 10219], [23248, 10222], [23238, 10226], [23226, 10226], [23219, 10236]], 3), C.KORDON);
    for (const p of [[[23250, 10281], [23259, 10286], [23267, 10278], [23258, 10271]], [[23287, 10286], [23297, 10282], [23301, 10274], [23294, 10272]], [[23295, 10247], [23302, 10245], [23300, 10236], [23293, 10237]]] as P[][]) paint(p, C.DECK);
    way([[23237, 10276], [23232, 10272], [23231, 10263]], 3, C.KORDON); way([[23181, 10291], [23197, 10287], [23213, 10281], [23237, 10276], [23248, 10273], [23258, 10268]], 3, C.KORDON);
    way([[23248, 10273], [23256, 10282], [23267, 10293], [23282, 10296], [23296, 10286], [23306, 10277], [23308, 10262], [23304, 10250], [23294, 10242]], 2.4, C.KORDON);
    // ---- the children's village: coloured rubber under the sails, the blue ring of the play floor, white stripes on the small pool's floor
    paint(VILLAGE, C.KORDON);
    paint([[23318, 10288], [23330, 10303], [23352, 10318], [23368, 10316], [23362, 10304], [23346, 10290], [23334, 10284]], C.ROSE);
    paint(arc([23344, 10301], 7.5, 0, 340, 18), C.COBALT); paint(arc([23344, 10301], 4.5, 0, 340, 14), C.ROSE);
    for (let k = 0; k < 8; k++) way([[23309, 10250.5 + k * 2.7], [23330, 10256 + k * 2.7]], 0.7, C.RIM);
    // ---- gardens: the paths of OpenStreetMap, the red wooden walks to the sea
    for (const l of [
      [[23312, 10192], [23317, 10184], [23327, 10167]], [[23317, 10184], [23339, 10189], [23338, 10195], [23342, 10199], [23335, 10206], [23329, 10216], [23327, 10227]], [[23342, 10199], [23346, 10201], [23355, 10202], [23358, 10203], [23354, 10218], [23353, 10231], [23350, 10244]],
      [[23358, 10203], [23363, 10207], [23365, 10217], [23367, 10222], [23364, 10229], [23364, 10242], [23364, 10257]], [[23367, 10222], [23373, 10221], [23380, 10218], [23385, 10217], [23388, 10219], [23384, 10239], [23377, 10268]],
      [[23388, 10219], [23394, 10223], [23397, 10229], [23400, 10236], [23404, 10236], [23410, 10235], [23414, 10238], [23425, 10250]], [[23385, 10217], [23388, 10211], [23394, 10204]], [[23280, 10296], [23301, 10303], [23321, 10308], [23340, 10320], [23361, 10335], [23373, 10346], [23381, 10338], [23395, 10311], [23410, 10279], [23425, 10250], [23432, 10232]],
    ] as P[][]) way(l, 1.9, C.KORDON);
    way(arc([23418, 10238], 6, -30, 250, 14), 2.4, C.KORDON);
    way([[23193, 10144], [23232, 10165], [23253, 10169], [23267, 10168], [23279, 10166], [23298, 10172], [23306, 10180], [23312, 10192], [23300, 10214], [23291, 10233]], 3.2, C.BRICKS);
    way([[23279, 10166], [23274, 10157], [23271, 10146], [23268, 10140], [23260, 10136], [23250, 10134]], 2.6, C.BRICKS); way([[23270, 10141], [23276, 10137], [23283, 10132]], 2.4, C.BRICKS);
    // the ground of the amphitheatre, the beach restaurant's terrace
    paint([[23229.5, 10101], [23241, 10096], [23259, 10112], [23256, 10126], [23245, 10133], [23233, 10116]], C.SIDEWALK);
    // ---- the beach: sand, the promenade behind it, boards between the sunshades, the volleyball court
    paint(BEACH, C.SAND);
    way([[23323, 10157], [23338, 10168.5], [23350, 10178], [23361, 10184], [23380, 10191], [23391, 10193], [23398, 10198]], 3.4, C.CLAY);
    for (const l of [[[23326, 10158], [23352, 10124]], [[23362, 10180], [23379, 10154]], [[23394, 10196], [23408, 10166]], [[23425, 10220], [23449, 10182]], [[23268, 10125], [23290, 10095]], [[23298, 10141], [23308, 10127]], [[23450, 10190], [23457.5, 10177]]] as P[][]) way(l, 1.8, C.WOOD);
    way([[23336, 10158], [23372, 10180]], 1.4, C.WOOD); way([[23372, 10180], [23397, 10194]], 1.4, C.WOOD); way([[23408, 10207], [23441, 10222]], 1.4, C.WOOD);
    ring(rect([23314.5, 10131], ALONG, 16, 8), 0.3, C.LINE);
    ring(rect([23244, 10073], ALONG, 6, 6), 0.6, C.WOOD);
    // the aquapark's floor, the forest pool's deck, the walks round them
    paint([[23194, 10468], [23204, 10466], [23228, 10467], [23246, 10468], [23250, 10480], [23246, 10493], [23228, 10495], [23196, 10494]], C.KORDON);
    paint([[23139, 10426], [23148, 10421], [23158, 10423.5], [23163, 10429], [23160, 10435], [23150, 10434], [23142, 10435]], C.WOOD);
    way([[23158, 10435], [23170, 10437], [23178, 10430], [23194, 10428]], 2.4, C.KORDON);
    way([[23228, 10500], [23240, 10500], [23250, 10490], [23254, 10476], [23262, 10462], [23270, 10458]], 3.6, C.PAVERS);
    way([[23215, 10456], [23232, 10458], [23246, 10464], [23254, 10474]], 2.6, C.KORDON);
    paint([[23222, 10494], [23244, 10493], [23246, 10506], [23230, 10510]], C.PAVERS);
  },

  shapes(s) {
    const { prism, turn, box, rod, plain, heightAt, on, person, crowd, palm, lamp, hedge, table, parasol, lounger, playground, slide, coil, footbridge, car, flags, solar, plant, clear } = s;
    const kit = parkKit(s), seed = 8800;   // the park's flumes, for the striped slides
    const g = heightAt(23190, 10300), roof = g + EAVES;

    // ---- the main building
    wing(s, WEST_WING, g, EAVES);
    wing(s, LINK, g, EAVES);
    wing(s, FRONT, g, EAVES, { slope: 0.48 });
    wing(s, NORTH_WING, g, EAVES);
    wing(s, NORTH_HEAD, g, EAVES, { slope: 0.5 });
    // the south-western wing steps down to the hall, a tiled brim on every step
    { const c: P = [23186.2, 10240], d: P = [0.48, -0.877], v: P = [0.877, 0.48];
      for (let k = 0; k < 4; k++) {
        const wide = 19 - k * 1.4, p = ccw(rect([c[0] + d[0] * (k * 5.4 + 2.7), c[1] + d[1] * (k * 5.4 + 2.7)], v, wide, 5.6)), e = EAVES - (k + 1) * 3.1;
        wing(s, p, g, e, { slope: 0.34, skirt: true, floors: Math.round((e - 4) / 3.1) });
      } }
    // the front steps down towards the pool in three terraces
    { const a: P = [23180.3, 10307.6], u = unit(a, [23203.8, 10300.6]), n: P = [u[1], -u[0]];
      for (let k = 0; k < 3; k++) {
        const c: P = [a[0] + u[0] * (13.6 + k * 1.4) + n[0] * (k * 4.2 + 2.1), a[1] + u[1] * (13.6 + k * 1.4) + n[1] * (k * 4.2 + 2.1)], e = EAVES - (k + 1) * 3.1;
        wing(s, ccw(rect(c, u, 20 - k * 4, 4.3)), g, e, { slope: 0.4, skirt: true, floors: Math.round((e - 4) / 3.1) });
      } }
    // the tall glazed foot of the front and the round red-roofed porch before the middle
    { const c: P = [23187.5, 10293.5];
      prism(ccw(arc(c, 7.4, 180, 345, 14)), g - 2, g + 5.6, { wall: Wall.GLASS, wc: PALE, rc: PALE });
      prism(ccw(arc(c, 8.2, 176, 350, 14)), g + 5.6, g + 5.65, { roof: Roof.HIP, slope: 0.3, wc: FLATRED, rc: 0xa34a3c }); }
    // dormers: the row that looks east beside the clock tower, the ones on the western wing's roof
    for (let k = 0; k < 6; k++) { const q: P = [23184.3 + k * 0.98, 10288 + k * 3.6]; dormer(s, q, roofAt(LINK, q, roof, 0.42), [0.96, -0.27]); }
    for (let k = 0; k < 5; k++) { const q: P = [23165.5 + k * 1.02, 10286 + k * 4.4]; dormer(s, q, roofAt(LINK, q, roof, 0.42), [-0.96, 0.27]); }
    for (let k = 0; k < 6; k++) { const q: P = [23182 + k * 4.1, 10311.5 - k * 1.2]; dormer(s, q, roofAt(FRONT, q, roof, 0.48), [-0.28, -0.96]); }
    // the western wing: a row of white roof lights in its slope, chimneys along every ridge
    for (let k = 0; k < 8; k++) { const q: P = [23182 - k * 2.05 + 3.1, 10242.5 + k * 3.6]; box(...q, [0.877, 0.48], 3.6, 1.7, roofAt(WEST_WING, q, roof, 0.42) - 0.4, roofAt(WEST_WING, q, roof, 0.42) + 0.35, plain(0xd9d9d4, 0xf1f2ef)); }
    for (let k = 0; k < 7; k++) { const q: P = [23178 - k * 2.3, 10240.5 + k * 4.2]; chimney(s, q, [0.877, 0.48], roofAt(WEST_WING, q, roof, 0.42)); }
    for (let k = 0; k < 6; k++) { const q: P = [23189.5 + k * 2.13, 10350 + k * 7.4]; chimney(s, q, [0.96, -0.28], roofAt(NORTH_WING, q, roof, 0.42)); }
    for (const q of [[23184, 10322], [23192, 10320], [23200, 10316], [23172, 10309]] as P[]) chimney(s, q, [0.96, -0.28], roofAt(q[0] < 23178 ? LINK : FRONT, q, roof, 0.45));
    // the five turrets and the clock tower
    turret(s, [23165.5, 10276], g, 29.5); turret(s, [23178, 10315], g, 30.5); turret(s, [23185.8, 10308], g, 29.5);
    turret(s, [23184.5, 10342.5], g, 29); turret(s, [23195.5, 10342], g, 29);
    clockTower(s, [23177, 10283], g);
    // the western door: the tan-roofed porch house and the grey canopy over the drive
    { const p = ccw(down([[23142.5, 10299.5], [23154.5, 10299.5], [23156.5, 10317], [23144.5, 10317]], 14)), z = heightAt(23150, 10300);
      prism(p, z - 2, z + 13.6, { wall: Wall.PLAIN, wc: CREAM, rc: PALE }); face(s, p, z + 3.6, 3, 3.2, { balcony: false, bay: 3 });
      prism(offset(p, 0.5), z + 13.6, z + 14, plain(WHITE)); prism(p, z + 14, z + 14.05, { roof: Roof.HIP, slope: 0.5, wc: 0xd9925e, rc: 0xdb9a66 });
      const c = down([[23146, 10290], [23160, 10290], [23160, 10298], [23146, 10298]], 4.4); for (const q of c) rod(q, z, q, z + 4.4, 0.35, PALE); prism(ccw(c), z + 4.4, z + 4.9, plain(WHITE, 0x8d9490)); }
    // the two small houses in the pines north of the car park
    { const q = down([[23139.5, 10359], [23151.5, 10359], [23151.5, 10368.5], [23139.5, 10368.5]], 4), z = heightAt(23145, 10362); prism(q, z - 1, z + 3.4, { wall: Wall.PLAIN, wc: CREAM, rc: PALE }); prism(q, z + 3.4, z + 3.45, { roof: Roof.HIP, slope: 0.45, wc: TILE, rc: 0xa9503c }); const w = down([[23130, 10360.5], [23137.5, 10360.5], [23137.5, 10366.5], [23130, 10366.5]], 3); prism(w, z - 1, z + 3, { wall: Wall.PLAIN, wc: WHITE, rc: 0xd9d7d0 }); }
    // the long tiled roof along the drive
    { const p = ccw(down([[23111.5, 10297], [23115, 10301], [23137, 10284], [23133, 10279]], 4.5)), z = heightAt(23122, 10290); prism(p, z - 1.5, z + 4, { wall: Wall.PLAIN, wc: CREAM, rc: PALE }); prism(p, z + 4, z + 4.05, { roof: Roof.HIP, slope: 0.45, wc: TILE, rc: 0xa9503c }); face(s, p, z, 1, 3, { balcony: false, share: 0.3 }); }
    // the service yard: a grey shed, low roofs, the white tanks
    { const z = heightAt(23155, 10235);
      prism(ccw(down([[23142.5, 10254], [23147.5, 10258], [23163, 10238.5], [23157.5, 10232]], 4)), z - 2, z + 4, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xb9bab5, rc: 0x7d858a });
      prism(ccw(down([[23158, 10234], [23165, 10238], [23171, 10224], [23164, 10220]], 5)), z - 2, z + 4.8, { wall: Wall.PLAIN, wc: 0xcfc8ba, rc: 0x555a60 });
      prism(ccw(down([[23156, 10224.5], [23162, 10227.5], [23165.5, 10220], [23159.5, 10217]], 3)), z - 2, z + 3, { wall: Wall.PLAIN, wc: 0xd9ccb4, rc: 0xb0503c });
      for (let k = 0; k < 5; k++) turn(23152.5 + (k % 3) * 2.6, 10229 - Math.floor(k / 3) * 2.6 - (k % 3) * 0.9, [[z, 1.1], [z + 3, 1.1], [z + 3.4, 0.3]], 0xf1f1ee);
      prism(ccw(down([[23164, 10222], [23171, 10225], [23180.5, 10205], [23174, 10202]], 4)), z - 2.5, z + 3.6, { wall: Wall.PLAIN, wc: 0xcfc8ba, rc: 0x7a524a });
      plant(down([[23166, 10218], [23172, 10220], [23179, 10206], [23174, 10204]], 4), z + 3.6, 5, seed + 1); }
    car(23139, 10264.5, [0.45, -0.89], seed + 3); car(23140.5, 10259, [0.45, -0.89], seed + 4);
    for (const [k, q] of ([[23118, 10332.5], [23121, 10332.5], [23127, 10332.5]] as P[]).entries()) car(...q, [0, 1], seed + 10 + k);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [23117 + i * 3.4 + j * 1.4, 10311 - j * 3.2 - i * 1.1]; turn(...q, [[heightAt(...q), 1], [heightAt(...q) + 1.2, 1], [heightAt(...q) + 3, 0.1]], 0x2f5a36); }

    // ---- the white restaurant: two storeys of glass, its roof terrace with black squares, yellow sunshades
    { const z = heightAt(23227, 10308), t = z + 7.6;
      prism(TERRACE, z - 2, z + 6.8, { wall: Wall.GLASS, wc: WHITE, rc: WHITE, floor: 3.4, neon: 0x9a7444 });
      prism(offset(TERRACE, 0.7), z + 6.8, t, plain(WHITE, 0xe9dfc9));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [23218.4 + j * 8.2 + i * 1.6, 10295.5 + i * 7.6 - j * 1.9]; if (i + j === 1 || !inside(TERRACE, ...q)) continue; const u = deg(-13);
        for (const [a, b, w, h] of [[0, -2, 4.4, 0.45], [0, 2, 4.4, 0.45], [-2, 0, 0.45, 4.4], [2, 0, 0.45, 4.4], [0, 0, 1.4, 1.4]]) box(...at(q, u, a, b), u, w, h, t, t + 0.06, plain(0x5f5650)); }
      for (const [x, y] of [[23224.5, 10297], [23228, 10299.5], [23231.5, 10296], [23227, 10294.5]]) { rod([x, y], t, [x, y], t + 2.4, 0.09, IRON); turn(x, y, [[t + 2, 1.7], [t + 2.2, 1.65], [t + 2.8, 0.1]], 0xf1c531); }
      for (let k = 0; k < 14; k++) { const q: P = [23220 + hash(k, 41) * 13, 10293 + hash(k, 42) * 10]; box(...q, deg(hash(k, 43) * 90), 1, 1, t, t + 0.7, plain(0x34343a, 0x4a4a52)); }
      for (let k = 0; k < TERRACE.length; k++) { const a = TERRACE[k], b = TERRACE[(k + 1) % TERRACE.length]; walk([a, b], 3.2, 1, (x, y) => rod([x, y], t, [x, y], t + 1, 0.06, IRON)); rod(a, t + 1, b, t + 1, 0.07, WHITE); } }

    // ---- the low glazed wing under its red roof, a white lantern on it
    { const z = heightAt(23198, 10250), p = ccw(CONSERVATORY);
      prism(p, z - 2, z + 4.2, { wall: Wall.GLASS, wc: WHITE, rc: WHITE, neon: 0x8a6838 }); prism(p, z + 4.2, z + 4.25, { roof: Roof.HIP, slope: 0.16, wc: FLATRED, rc: 0x93483c });
      prism(rect([23199, 10250], deg(64), 9, 4), z + 4.2, z + 5.6, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: WHITE, rc: 0xbfd6da });
      walk([[23194.5, 10244], [23196, 10233], [23203.5, 10231], [23210, 10242], [23207, 10256]], 3, 1.5, (x, y) => rod([x, y], z, [x, y], z + 4.2, 0.14, WHITE)); }

    // ---- the big hall: brown flat roofs, rows of solar panels, white posts and glass on the garden side
    { const z = heightAt(23210, 10195), t = z + 6.2;
      prism(ccw(HALL), z - 3, t, { wall: Wall.GLASS, wc: WHITE, rc: 0x76504a });
      prism(offset(ccw(HALL), 0.6), t, t + 0.4, plain(0x6b4a44, 0x7c5850));
      const u = deg(-58);
      for (let k = -2; k <= 3; k++) { const c: P = at([23208, 10195], u, 0, k * 5.6); for (let j = -5; j <= 5; j++) { const q = at(c, u, j * 3.5, 0); if (inside(offset(ccw(HALL), -2.5), ...q)) box(...q, u, 3.3, 4.4, t + 0.4, t + 0.8 + 0.25, plain(0x8d97a5, hash(k, j, 51) < 0.25 ? 0x3a4668 : PANEL)); } }
      for (let k = -3; k <= 3; k++) box(...at([23208, 10195], u, -1, k * 5.6 + 2.8), u, 36, 0.7, t + 0.4, t + 1, plain(0x8a7a74, 0x9a8a82));
      walk([[23186, 10168.5], [23205, 10157], [23244, 10180.5]], 3.2, 1.6, (x, y) => { rod([x, y - 0.5], z - 1, [x, y - 0.5], t, 0.22, WHITE); box(x, y - 0.9, deg(x < 23205 ? -31 : 31), 2, 0.4, z + 3.2, z + 3.45, plain(WHITE)); });
      for (let k = 0; k < 9; k++) { const q: P = [23210 + k * 3.7, 10157.4 + k * 2.3]; table(q, 0xf4f1ea, k); }
      plant(down([[23177, 10212], [23186, 10218], [23192, 10208], [23183, 10202]], 7), t, 6, seed + 5); }

    // ---- the animation pool: the light lane lines, the round stage in the turquoise end, the bridge, the little square pool
    { const z = heightAt(23250, 10255), lane = (a: P, b: P) => prism(ccw(thick([a, b], 1.4, false)[0]), z - 0.3, z + 0.1, plain(0x9bd6ea, 0x9bd6ea, { airy: true }));
      lane([23249, 10253.5], [23237.5, 10241.5]); lane([23237.5, 10241.5], [23242.5, 10236.5]); lane([23264.5, 10271.5], [23272, 10265.5]); lane([23279.2, 10261.5], [23284.5, 10266.8]); lane([23284.5, 10266.8], [23291.5, 10267.8]);
      turn(23237, 10243, [[z - 0.2, 2.9], [z + 0.45, 2.9], [z + 0.5, 2.6], [z + 0.52, 0.1]], 0xe8e2d6);
      prism(rect([23286.4, 10248.7], deg(30), 6.6, 6.6), z - 0.3, z + 0.02, plain(0xb9e4f2, 0x8fd0ea, { airy: true }));
      for (const u of [deg(30), deg(120)]) box(23286.4, 10248.7, u, 6.6, 0.6, z, z + 0.08, plain(0x3a62a8));
      footbridge([23255, 10266.2], [23268.4, 10255.4], 3, 1.1, 0x7a4636, 0x4a3430);
      // the water lit from below: the round end north-west of its lane turquoise, the channel and the far end deep blue, the lagoon green
      glow(s, POOL, q => (inside(POOL_WEST, ...q) ? [0x4fc9dc, 0x1c98b4] : [0x5075c4, 0x1d3f9c]));
      for (const p of [SILENCE, SLIDE_POOL]) glow(s, p, () => [0x4fc9dc, 0x1c8ea8]);
      { const shore = offset(ISLAND, 1.6); glow(s, LAGOON, q => (inside(shore, ...q) ? null : [0x4fc9dc, 0x0f6a5c])); }
      // white railing between the two basins' walk and lamp standards round the water
      for (const q of [[23241, 10260], [23224, 10252], [23228, 10231], [23247, 10236], [23257, 10252], [23269, 10266], [23278, 10262], [23291, 10253], [23289, 10280], [23270, 10283]] as P[]) lamp(q, 3.6); }
    sunbeds(s, [[23249.5, 10260.5], [23243, 10263], [23232, 10262.5], [23224.5, 10258], [23219.6, 10249], [23219.3, 10239], [23223.5, 10230.5]], [0.6, -0.5], LINEN);
    sunbeds(s, [[23250.5, 10232.5], [23256, 10240], [23262.5, 10249], [23270, 10257], [23275.5, 10259.5]], [-0.8, 0.6], LINEN);
    sunbeds(s, [[23262, 10277.5], [23270, 10283.5], [23282, 10283.5], [23292, 10279], [23297, 10270], [23298, 10258], [23295.5, 10248]], [-0.6, -0.8], LINEN);
    sunbeds(s, [[23230, 10226.5], [23243, 10229.5], [23249, 10233]], [0, 1], LINEN);
    sunbeds(s, [[23276.5, 10255.5], [23284, 10249.5], [23291, 10243]], [-0.5, -0.86], LINEN);
    for (const [x, y] of [[23251, 10279], [23255, 10282], [23259, 10279], [23255, 10276], [23291, 10279], [23296, 10278], [23297, 10241]]) { lounger([x, y], [-0.7, -0.7]); furled(s, [x + 1.4, y + 0.6], LINEN); }
    // the café chairs in rows on the big deck
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const q: P = [23267.6 + j * 3 + i * 0.75, 10247.5 - i * 2.2 + j * 0.5]; table(q, 0xf6f4ee, i * 0.4 + j, 0x6a4a3a); }
    // the pool stage: a green floor on its wooden deck under a truss, the white bar beside it, a kiosk
    { const c: P = [23278.8, 10218], u = deg(4), z = heightAt(...c);
      prism(rect(c, u, 20, 16), z - 1, z + 0.6, plain(0x8a6a50, 0xc09a74)); prism(rect([c[0], c[1] + 0.6], u, 13, 9.4), z + 0.6, z + 0.68, plain(0x2f6a40, 0x3c7d48));
      const t = rect([c[0], c[1] + 0.4], u, 14.5, 11);
      for (let k = 0; k < 4; k++) { const a = t[k], b = t[(k + 1) % 4]; rod(a, z, a, z + 5.6, 0.2, 0xc9ced0); for (const h of [5, 5.6]) rod(a, z + h, b, z + h, 0.09, 0xc9ced0); walk([a, b], 1.4, 0.7, (x, y) => rod([x, y], z + 5, [x, y], z + 5.6, 0.05, 0xb9bec1)); }
      for (let k = 0; k < 8; k++) box(c[0] - 6 + k * 1.7, c[1] - 5.2, u, 0.6, 0.5, z + 4.6, z + 5, plain(0x202024, 0x202024, { neon: pick([0xff4fa0, 0x4fb0ff, 0xffd040, 0x70ff90], hash(k, 61)) }));
      const bar: P = [23263, 10223.5], h = heightAt(...bar); prism(rect(bar, deg(-27), 8.4, 6.2), h - 0.5, h + 3, { wall: Wall.GLASS, wc: WHITE, rc: WHITE }); prism(rect(bar, deg(-27), 10.4, 8), h + 3, h + 3.1, { roof: Roof.HIP, slope: 0.18, wc: WHITE, rc: 0xf2efe6 });
      const k2: P = [23242, 10221.5]; prism(rect(k2, deg(-10), 5.4, 4.4), heightAt(...k2) - 0.5, heightAt(...k2) + 2.9, { wall: Wall.PLAIN, wc: WHITE, rc: WHITE }); prism(rect(k2, deg(-10), 6, 5), heightAt(...k2) + 2.9, heightAt(...k2) + 2.95, { roof: Roof.HIP, slope: 0.35, wc: 0x6a4038, rc: 0x7a4a40 });
      box(23241, 10219.5, deg(-10), 2.4, 0.4, heightAt(...k2), heightAt(...k2) + 2, plain(GLASS));
      hedge([[23269, 10210], [23290, 10211.5]], 0.6, 1, seed + 7); }
    crowd(ccw([[23225, 10257], [23245, 10260], [23254, 10250], [23238, 10232], [23224, 10240]]), 10, seed + 11); crowd(ccw([[23262, 10250], [23292, 10244], [23290, 10228], [23268, 10230]]), 18, seed + 12);

    // ---- the children's village
    { const z = heightAt(23300, 10288);
      // the house under the striped barrel: white and pink walls, bands of pink, yellow, orange and black over its arch
      { const c: P = [23296.3, 10289], u = deg(14), p = rect(c, u, 19, 12);
        prism(p, z - 1, z + 3.4, { wall: Wall.PLAIN, wc: 0xf4e9ee, rc: 0xf4e9ee });
        for (let k = -4; k <= 4; k++) { const q = at(c, u, k * 2.2, -6.06); box(...q, u, 1.1, 0.14, z + 0.2, z + 2.3, plain(k % 2 ? 0xd9569a : GLASS, GLASS, k % 3 === 0 ? { neon: 0xff9ad0 } : {})); box(...q, u, 1.5, 0.12, z + 2.3, z + 2.7, plain(0xd9569a)); }
        for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { const q = at(c, u, (i - 4) * 2.15, (j - 3.5) * 1.56), h = 3.4 + Math.sin(((j + 0.5) / 8) * Math.PI) * 3.1; box(...q, u, 2.18, 1.6, z + 3.4, z + h, plain(pick([0x3a3238, 0xe9a0b4, 0x40343a, 0xf0d070, 0x3a3238, 0xe8a058, 0x4a3a40, 0xeee8e0, 0xd97898], i / 9), pick([0x453c42, 0xe59aae, 0x3c3438, 0xf2d878, 0x453c42, 0xe6a662, 0x4a3e44, 0xf2ece4, 0xd87c9a], i / 9))); } }
      // the green-roofed sweet house with its red front and candy posts
      { const c: P = [23311.5, 10278], u = deg(12), p = rect(c, u, 11, 9.4);
        prism(p, z - 1, z + 4.4, { wall: Wall.PLAIN, wc: 0x48a858, rc: 0x48a858 }); prism(p, z + 4.4, z + 4.45, { roof: Roof.HIP, slope: 0.72, wc: 0x5cb850, rc: 0x66bc4c });
        const f = at(c, u, 0, -4.76); box(...f, u, 5.6, 0.14, z, z + 4.4, plain(0xc8403a)); box(...at(c, u, 0, -4.9), u, 2.2, 0.14, z, z + 2.9, plain(0x5a2a22, 0x5a2a22, { neon: 0xffc060 }));
        for (const e of [-3.2, 3.2]) { const q = at(c, u, e, -5.2); for (let k = 0; k < 7; k++) turn(...q, [[z + k * 0.6, 0.32], [z + (k + 1) * 0.6, 0.32]], k % 2 ? 0xf4f0ea : 0xd23c3a); turn(...q, [[z + 4.2, 0.2], [z + 4.7, 0.75], [z + 5.3, 0.2]], 0xe85a9a); } }
      // the pointed pink tent and its neighbours behind the sails
      turn(23322.5, 10281.5, [[z - 0.5, 6], [z + 3, 6]], 0xd8c8cf); turn(23322.5, 10281.5, [[z + 3, 7.2], [z + 3.3, 7], [z + 6.6, 0.3]], 0xa9788e);
      // houses under dark roofs, their walls in puzzle colours
      for (const [i, [x, y, a, l, w]] of ([[23304, 10303.5, 23, 13, 7], [23317, 10310, 23, 14, 7.5], [23331, 10315.5, 20, 14, 7.5], [23346, 10319.5, 30, 13, 7], [23359, 10307, -52, 11, 7], [23370, 10301, 40, 12, 9], [23354.5, 10287.5, 43, 19, 11], [23344, 10271.5, 43, 15, 8], [23329.5, 10242, 43, 7, 5]] as [number, number, number, number, number][]).entries()) {
        const p = rect([x, y], deg(a), l, w), h = heightAt(x, y), c = [0xd9628a, 0x3f86c0, 0xe8b23a, 0x54a060, 0x8a5aa8, 0xd8583c, 0xe9e2d4, 0x5aa8b0, 0xe07a9a][i];
        prism(p, h - 1, h + 3.4, { wall: Wall.PLAIN, wc: c, rc: c }); prism(p, h + 3.4, h + 3.45, { roof: Roof.HIP, slope: 0.4, wc: DARKROOF, rc: i === 0 || i === 3 ? 0x7a6e6a : DARKROOF });
        p.forEach((q, k) => { const r = p[(k + 1) % 4], v = unit(q, r); if (v[0] < 0.2) return;
          walk([q, r], 0.9, 0.3, (px, py) => box(px + v[1] * 0.68, py - v[0] * 0.68, v, 0.24, 0.14, h + 3.3, h + 3.55, plain(0xf4f1ea, 0xf4f1ea, { airy: true, neon: pick([0xffd040, 0xff5fa0, 0x50c8ff, 0x70ff80], hash(i, Math.round(px * 3), 73)) }))); walk([q, r], 2.4, 1.2, (px, py, _dx, _dy, d) => box(px + v[1] * 0.08, py - v[0] * 0.08, v, 1.3, 0.1, h + 0.3 + (d % 4 < 2 ? 0 : 0.9), h + 2 + (d % 4 < 2 ? 0 : 0.6), plain(pick([0xf6e05a, 0xf4f1ea, 0x5ac0d0, 0xf08aa8, 0x7ac060], hash(i, Math.round(d), 71)), WHITE, hash(i, Math.round(d), 72) < 0.35 ? { neon: 0xffd48a } : {}))); });
      }
      solar(ccw([[23345, 10283], [23353, 10291], [23358, 10286], [23350, 10278]]), z + 4.8, deg(43), 2.2); }
    // the white sails over the play yard: each a cloth between three or four masts
    { const z = heightAt(23330, 10292), hues = [0xf0e6d0, 0xeadfc6, 0xf6eeda];
      const SAILS: P[][] = [
        [[23316.5, 10296.5], [23316.5, 10283.5], [23327, 10281.5], [23330.5, 10294.5]], [[23331.5, 10294.5], [23327.8, 10282], [23340.5, 10276.8], [23348.8, 10292.6]],
        [[23332, 10295.5], [23348.6, 10293.6], [23338, 10308]], [[23338, 10308], [23348.6, 10293.6], [23353, 10307.6]], [[23354, 10306.5], [23363.5, 10303.2], [23368.5, 10314], [23356, 10317]],
      ];
      for (const [i, p] of SAILS.entries()) { const h = z + 4.6 + (i % 3) * 0.5; prism(ccw(p), h, h + 0.1, { roof: Roof.TENT, slope: 0.22, wc: hues[i % 3], rc: hues[i % 3], airy: true }); for (const q of p) rod(q, z, q, h + 0.5, 0.13, 0xd9dcdb); } }
    // the small pool's climbing house: coloured decks on blue and yellow posts, roofs, curling slides, lollipops and the tipping bucket
    { const c: P = [23319, 10260.5], z = heightAt(...c), u = deg(60);
      for (const [a, b, h, deck] of [[-3, 0, 2.4, 0xf0c33c], [1.6, 0.4, 3.4, 0x3fa0d8], [4.4, -2.4, 2, 0xe85a6a]]) {
        const q = at(c, u, a, b);
        for (const e of [-1.2, 1.2]) for (const f of [-1.2, 1.2]) rod(at(q, u, e, f), z, at(q, u, e, f), z + h + 2.2, 0.13, a < 0 ? 0x2f6fc0 : 0xf08a24);
        box(...q, u, 2.8, 2.8, z + h, z + h + 0.25, plain(deck));
        for (const f of [-1.35, 1.35]) box(...at(q, u, 0, f), u, 2.8, 0.12, z + h + 0.25, z + h + 1.1, plain(0x4fae5a, 0x4fae5a, { airy: true }));
        prism(rect(q, u, 3, 3), z + h + 2.2, z + h + 2.3, { roof: Roof.HIP, slope: 0.7, wc: a > 0 ? 0xe85a9a : 0x3fb0d8, rc: a > 0 ? 0xe85a9a : 0x3fb0d8, neon: a > 0 ? 0x8a2a60 : 0x1c6a90 });
      }
      slide([[23318, 10263, 3.6], [23321.5, 10264.5, 2.4], [23323.5, 10261, 1.2], [23326, 10261.5, 0.3]], 0x3fa04a, 1.3); slide([[23317.5, 10259, 2.6], [23314.5, 10261, 1.4], [23314, 10265, 0.3]], 0xf08a24, 1.2);
      slide([[23320, 10258, 2.2], [23322.5, 10255, 1.2], [23326, 10255.5, 0.3]], 0xf4f4f0, 1.2);
      for (const [x, y, h, col] of [[23321, 10265.5, 5.6, 0xd8403a], [23316, 10257, 4.4, 0x6ab840], [23314.5, 10255.5, 3.6, 0xe85a9a]]) { rod([x, y], z, [x, y], z + h - 0.6, 0.12, WHITE); turn(x, y, [[z + h - 1, 0.25], [z + h - 0.3, 0.95], [z + h + 0.4, 0.25]], col); }
      turn(23316.8, 10262, [[z + 5.4, 0.55], [z + 6.8, 0.95]], 0x58b8e8); turn(23325, 10266, [[z, 0.14], [z + 2.4, 0.14]], WHITE); turn(23325, 10266, [[z + 2.1, 1.3], [z + 2.8, 0.2]], 0xf4ead0);
      for (const q of [[23312.5, 10263], [23326.5, 10262], [23319.5, 10252]] as P[]) lamp(q, 3.2, false);
      crowd(KIDS_POOL, 7, seed + 21); }
    sunbeds(s, [[23310.5, 10272.5], [23320, 10273.5], [23328.5, 10269], [23332, 10262]], [0, -1], LINEN, false, 2.4); sunbeds(s, [[23308.5, 10268], [23307.5, 10256], [23310, 10249]], [1, 0], LINEN, false, 2.4);
    // the purple splash park with its white water toys, the blue and white fence round it
    { const p: P[] = ccw([[23292, 10239.5], [23303, 10228.5], [23317.5, 10242], [23307, 10252.5]]), z = heightAt(23304, 10240);
      prism(p, z - 0.5, z + 0.08, plain(PURPLE, PURPLE, { neon: 0x341850 }));
      for (const [x, y] of [[23298, 10239], [23304, 10234], [23308, 10243], [23302, 10245], [23311, 10240]]) { rod([x, y], z, [x, y], z + 1.6, 0.14, WHITE); turn(x, y, [[z + 1.6, 0.5], [z + 2, 0.15]], pick([0xf0c33c, 0xd8403a, 0x3fb0d8], hash(x, y, 81))); }
      for (let k = 0; k < 5; k++) { const a = (k / 4) * Math.PI, b = ((k + 1) / 4) * Math.PI; if (k < 4) rod([23301 - Math.cos(a) * 1.8, 10237], z + Math.sin(a) * 2.6, [23301 - Math.cos(b) * 1.8, 10237], z + Math.sin(b) * 2.6, 0.18, 0xe85a9a); }
      crowd(p, 6, seed + 22);
      for (let k = 0; k < p.length; k++) walk([p[k], p[(k + 1) % p.length]], 1.1, 0.5, (x, y, dx, dy, d) => box(x, y, [dx, dy], 1.1, 0.25, z, z + 1.1, plain(Math.floor(d / 1.1) % 2 ? 0xf4f1ea : 0x3f62b8))); }
    walk([[23286.5, 10281], [23295, 10276], [23302, 10274], [23307, 10272]], 1.2, 0.6, (x, y, dx, dy, d) => { const h = heightAt(x, y); box(x, y, [dx, dy], 1.2, 0.3, h, h + 1.3, plain(Math.floor(d / 1.2) % 2 ? 0xf4f1ea : 0x3f62b8)); });
    walk([[23332, 10262], [23324, 10249], [23317.5, 10242]], 1.2, 0.6, (x, y, dx, dy, d) => { const h = heightAt(x, y); box(x, y, [dx, dy], 1.2, 0.3, h, h + 1.3, plain(Math.floor(d / 1.2) % 2 ? 0xf4f1ea : 0x3f62b8)); });
    playground([23306, 10305], 4, seed + 23); playground([23372, 10313], 3, seed + 24);
    // the adventure park's poles, ropes and platforms north-east of the village
    { const POLES: P[] = [[23364, 10336], [23369, 10340], [23374, 10341], [23372, 10333], [23379, 10333], [23376, 10326], [23383, 10327], [23378, 10318], [23385, 10317], [23367, 10327], [23381, 10311]];
      for (const [i, q] of POLES.entries()) { if (!on(q)) continue; const z = heightAt(...q); rod(q, z, q, z + 7.4, 0.2, 0x8a6242); box(...q, deg(30), 1.4, 1.4, z + 4, z + 4.3, plain(0x8a6242, 0xc09a74)); turn(...q, [[z + 7.4, 0.45], [z + 7.9, 0.1]], 0xf4f1ea);
        const n = POLES[(i + 1) % POLES.length]; for (const h of [4.4, 5.6, 7]) rod(q, z + h, n, heightAt(...n) + h, 0.05, h > 5 ? 0x3a3a3a : 0xc89a4a); } }

    // ---- the garden houses under dark hipped roofs, a porch and loungers before each; the last has a pool in a hedged garden
    for (const [i, p] of BUNGALOWS.entries()) {
      const c: P = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], z = heightAt(...c);
      prism(p, z - 1, z + 3.6, { wall: Wall.PLAIN, wc: 0xe0c291, rc: 0xe0c291 }); prism(p, z + 3.6, z + 3.65, { roof: Roof.HIP, slope: 0.46, wc: DARKROOF, rc: DARKROOF });
      face(s, p, z, 1, 3.2, { balcony: false, bay: 3, share: 0.6 });
      const u: P = i === 4 ? deg(-63) : deg(29), n: P = [u[1], -u[0]], w = i === 4 ? 6.8 : 6.4;
      prism(ccw(rect(at(c, u, 0, -w - 1.6), u, 9, 3.2)), z - 0.5, z + 0.25, plain(0xa9603c, i === 4 ? 0xc98a62 : 0xb08a68));
      for (const e of [-2.6, 2.6]) { const q: P = [c[0] + n[0] * (w + 1.8) + u[0] * e, c[1] + n[1] * (w + 1.8) + u[1] * e]; lounger(q, n); }
      parasol([c[0] + n[0] * (w + 2), c[1] + n[1] * (w + 2)], 0xf4f1ea, 1.3);
    }
    // the little white play house with its red round roof on the lawn, the stepped hedge above the pavilions
    { const c: P = [23312.5, 10203], z = heightAt(...c); prism(rect(c, deg(-20), 5, 3.4), z - 0.5, z + 2.6, { wall: Wall.PLAIN, wc: WHITE, rc: WHITE }); turn(23309, 10205.5, [[z, 1.4], [z + 2.4, 1.4]], 0xf1ede3); turn(23309, 10205.5, [[z + 2.4, 2], [z + 3.8, 0.2]], 0xd9584a); }
    hedge([[23356.7, 10240], [23354, 10234], [23348, 10230], [23340, 10224], [23333, 10215], [23338, 10209]], 0.55, 1.1, seed + 32);
    for (const l of [[[23347, 10241.5], [23353.5, 10245], [23351.5, 10249], [23365, 10257], [23363, 10261.5], [23370, 10265], [23375.5, 10267.5], [23380.5, 10271], [23370, 10289]], [[23380.5, 10271], [23391, 10276], [23400, 10289], [23393, 10299]], [[23318, 10223], [23333.5, 10232], [23331.5, 10236], [23347, 10241.5]], [[23318, 10223], [23304, 10214], [23296, 10220]]] as P[][]) hedge(l, 0.7, 1.3, seed + 31);

    // ---- the lagoon: villas, the two bridges, the railed walk at its northern end, loungers on the grass, lamps in the water's edge
    for (const [i, [x, y, a, l, w, c]] of VILLAS.entries()) villa(s, down([[x, y]], 6)[0], deg(a), l, w, c, seed + 40 + i);
    { const c = down([[23256.5, 10397.5]], 6)[0], q: P = [c[0] + 9, c[1] - 8], z = heightAt(...q);
      // the restaurant's brown awning and white sunshades on the island
      prism(rect(q, deg(-38), 6, 4), z + 2.8, z + 3, { roof: Roof.PLAIN, wc: 0x7a4a34, rc: 0x8a5a44, airy: true }); for (const e of [-2.8, 2.8]) rod(at(q, deg(-38), e, -1.8), z, at(q, deg(-38), e, -1.8), z + 2.9, 0.1, 0x6a4a34);
      for (const [dx, dy] of [[-12, 4], [-9, 8], [12, -2], [6, -9], [15, -8]]) { parasol([c[0] + dx, c[1] + dy], 0xf4f1ea, 1.4); table([c[0] + dx, c[1] + dy - 0.3], 0xf4f1ea, dx); } }
    for (const [a, d] of [[[23280.6, 10387.6], [23293.6, 10396.2]], [[23249.6, 10361], [23259.4, 10367.6]]] as [P, P][]) footbridge(a, d, 3, 0.55, 0xcfc4b0, 0xf4f1ea);
    { const z = heightAt(23225, 10420); walk([[23212, 10423], [23224, 10421], [23235, 10418], [23239, 10420], [23246, 10434]], 1.6, 0.8, (x, y) => { rod([x, y], z, [x, y], z + 1.1, 0.08, WHITE); box(x, y, [1, 0], 0.35, 0.35, z + 1.1, z + 1.35, plain(WHITE)); }); }
    sunbeds(s, [[23249, 10439], [23256, 10438], [23263, 10433], [23266, 10424], [23274, 10416], [23283, 10402], [23290, 10394]], [-0.76, -0.65], 0xf4f1ea);
    sunbeds(s, [[23298, 10379], [23299.5, 10370], [23310, 10368], [23313, 10360], [23320, 10351], [23327.5, 10341.5]], [-0.76, -0.65], 0xf4f1ea);
    sunbeds(s, [[23224, 10423.5], [23233, 10422], [23240, 10426], [23243, 10433]], [0.2, -1], 0xf4f1ea, true);
    sunbeds(s, [[23220.5, 10414], [23225, 10401], [23231, 10391]], [0.87, 0.5], 0xf4f1ea);
    sunbeds(s, [[23243, 10371], [23248, 10356], [23258, 10339], [23270, 10323]], [0.87, 0.5], 0xf4f1ea);
    sunbeds(s, [[23284, 10316], [23296, 10320], [23310, 10328]], [0.2, 1], 0xf4f1ea);
    sunbeds(s, [[23264, 10351], [23271, 10340], [23282, 10327]], [-0.87, -0.5], 0xf4f1ea);
    sunbeds(s, [[23287, 10326], [23298, 10334], [23308, 10340]], [0.5, -0.87], 0xf4f1ea);
    sunbeds(s, [[23296, 10357], [23285, 10366.5], [23283, 10379]], [0.87, 0.5], 0xf4f1ea);
    sunbeds(s, [[23246, 10404], [23253, 10410], [23262, 10403]], [-0.4, 0.9], 0xf4f1ea, true);
    for (const [k, q] of LAGOON.entries()) { const n = LAGOON[(k + 1) % LAGOON.length]; walk([q, n], 5.4, 2, (x, y) => { if (on([x, y])) { const z = heightAt(x, y); box(x, y, [1, 0], 0.5, 0.5, z, z + 0.14, plain(0xd9f4ee, 0x9fe8da, { neon: 0x4fffd0 })); } }); }
    for (const [x, y] of [[23270, 10412], [23296, 10372], [23246, 10365], [23274, 10328], [23300, 10340], [23236, 10405]]) if (on([x, y])) turn(x, y, [[heightAt(x, y), 0.34], [heightAt(x, y) + 0.4, 0.2]], 0xc98a64);
    // the young trees of the islands and the banks
    for (const q of [[23250, 10409], [23268, 10393], [23264, 10389], [23276, 10376], [23262, 10362], [23283, 10357], [23296, 10338], [23282, 10335], [23224, 10372], [23212, 10395], [23318, 10395], [23296, 10432], [23246, 10451], [23343, 10343]] as P[]) if (clear(...q, 1)) s.tree(q, 2.1, "leaf", Math.round(q[0] * 3 + q[1]));
    for (const [x, y] of [[23305, 10420], [23310, 10423], [23314, 10418], [23308, 10416], [23303, 10427]]) { turn(x, y, [[heightAt(x, y), 1.1], [heightAt(x, y) + 0.7, 0.8]], 0xbfb3a0); turn(x + 1.6, y - 0.6, [[heightAt(x, y), 0.6], [heightAt(x, y) + 0.9, 0.3]], 0x4f8a3c); }
    { const c: P = [23332, 10391], z = heightAt(...c); prism(rect(c, deg(-48), 7, 7), z, z + 0.3, plain(0x8a8478, 0x9a9488)); for (const q of rect(c, deg(-48), 6, 6)) rod(q, z, q, z + 2.8, 0.18, 0x5a5048); prism(rect(c, deg(-48), 6.6, 6.6), z + 2.8, z + 2.85, { roof: Roof.PYRAMID, slope: 0.45, wc: 0x5a5048, rc: 0x7a94a8 }); }

    // ---- the beach restaurant: its brown roof of little pyramids and one great one, the cream roof by the sand, the white terrace above
    { const p = ccw(down([[23279, 10157], [23297, 10169], [23310, 10174.5], [23322.8, 10155], [23290.5, 10135], [23283.5, 10147]], 5)), z = heightAt(23300, 10153), u = deg(31);
      prism(p, z - 2, z + 4, { wall: Wall.GLASS, wc: WHITE, rc: 0x4f4540, neon: 0xa87c48 });
      prism(offset(p, 0.4), z + 4, z + 4.3, plain(WHITE, 0x4f4540));
      for (const [a, b] of [[23280.5, 10156.5], [23285, 10159.5], [23283, 10152], [23288, 10155], [23304.5, 10152.5], [23309.3, 10155.5], [23314.1, 10158.5], [23318.6, 10156], [23306.6, 10148], [23311.4, 10151], [23301.8, 10149.5], [23299, 10144.5]]) { const c = down([[a, b]], 5)[0]; if (inside(p, ...c)) prism(rect(c, u, 4.7, 4.7), z + 4.3, z + 4.35, { roof: Roof.HIP, slope: 0.66, wc: 0x4a3c36, rc: 0x51423b }); }
      prism(rect(down([[23307.5, 10166.5]], 5)[0], u, 13, 10), z + 4.3, z + 4.35, { roof: Roof.HIP, slope: 0.42, wc: 0x453c3a, rc: 0x4c4240 });
      { const c = down([[23296.5, 10163]], 5)[0]; prism(rect(c, u, 11.5, 11), z + 4.3, z + 5.6, plain(WHITE, 0xcfc6b6)); for (let k = 0; k < 9; k++) box(...at(c, u, (k % 3) * 3 - 3, Math.floor(k / 3) * 3 - 3), u, 1.2, 1.2, z + 5.6, z + 6.3, plain(0x5a4438, 0x6a5448)); }
      prism(ccw(down([[23284, 10148], [23293, 10154], [23300.5, 10141], [23291, 10135.5]], 4)), z + 3.6, z + 4.6, { wall: Wall.PLAIN, roof: Roof.SEAM, plane: [-0.03, 0.05, z + 4.5 + 0.03 * 23292 - 0.05 * 10145], wc: WHITE, rc: 0xf1e6d4 });
      walk([down([[23290, 10134]], 1)[0], down([[23323, 10154.5]], 1)[0]], 3.3, 1, (x, y) => { rod([x, y], z - 1, [x, y], z + 4, 0.16, WHITE); });
      for (let k = 0; k < 9; k++) { const q: P = [23294 + k * 3.3, 10135 + k * 2.05]; table(q, 0xf4f1ea, k * 0.7); } }

    // ---- the amphitheatre behind the courts: a stage under a white arch on lattice towers, round tables and dark chairs before it
    { const c: P = [23229, 10103.5], u = deg(29), z = heightAt(...c);
      prism(rect(c, u, 10, 14), z - 1, z + 1, plain(0x3a3a44, 0x4a4652));
      for (const q of rect(c, u, 11, 15)) { for (const d of [-0.35, 0.35]) rod([q[0] + d, q[1]], z, [q[0] + d, q[1]], z + 8, 0.09, 0xc9ced0); for (let h = 0.5; h < 7.5; h += 1) rod([q[0] - 0.35, q[1]], z + h, [q[0] + 0.35, q[1]], z + h + 1, 0.05, 0xb9bec1); }
      prism(rect(c, u, 12, 16), z + 7.9, z + 8.2, { roof: Roof.VAULT, slope: 0.3, wc: 0x8d979c, rc: 0xf1efe9, airy: true });
      for (let k = -2; k <= 2; k++) box(...at(c, u, 5.4, k * 3), u, 0.4, 0.5, z + 7.3, z + 7.8, plain(0x202028, 0x202028, { neon: k % 2 ? 0x5a70ff : 0xa050ff }));
      box(...at(c, u, -4.6, 0), u, 0.3, 11, z + 1, z + 5, plain(0x2f48a8, 0x2f48a8, { neon: 0x3a5cff }));
      for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { const q = at(c, u, 10 + i * 4.4, (j - 2.5) * 4); if (!on(q)) continue; const h = heightAt(...q); turn(...q, [[h, 0.08], [h + 0.8, 0.08]], 0x6a6a70); turn(...q, [[h + 0.8, 0.6], [h + 0.9, 0.6]], 0xbfb3a0); for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.5; box(q[0] + Math.cos(a) * 1.15, q[1] + Math.sin(a) * 1.15, [Math.cos(a), Math.sin(a)], 0.6, 0.65, h, h + 0.7, plain(0x2a2a30, 0x34343c)); } }
      // the backstage house, the red kiosk and the wooden frame by the sand
      prism(ccw(down([[23212.5, 10103], [23219.5, 10113], [23227.5, 10101], [23220, 10093]], 4)), z - 3, z + 4, { wall: Wall.PLAIN, wc: 0xd9d4ca, rc: 0x4c4a50 });
      const k: P = [23226.5, 10091]; prism(rect(k, deg(-30), 5.4, 4.6), heightAt(...k) - 1, heightAt(...k) + 2.6, { wall: Wall.PLAIN, wc: WHITE, rc: WHITE }); prism(rect(k, deg(-30), 6, 5.2), heightAt(...k) + 2.6, heightAt(...k) + 2.65, { roof: Roof.HIP, slope: 0.3, wc: 0xa8383c, rc: 0xb44448 });
      s.slats(rect([23232.5, 10081.5], deg(-30), 8, 7), 2.6, 0xa9907a, 1.1); }

    // ---- the beach: rows of canvas roofs west and east, the pavilions of 2024 on their lawn
    for (const [a, b] of [[[23256.7, 10106], [23278.7, 10115.4]], [[23259, 10102.5], [23280, 10111.7]], [[23260, 10096.7], [23283.7, 10107.5]], [[23262, 10093], [23284, 10102]], [[23240, 10098.5], [23256, 10106]], [[23241, 10095], [23257, 10102.5]], [[23241, 10088], [23259, 10096.5]], [[23243, 10084.5], [23260, 10092.5]]] as [P, P][]) pergola(s, a, b, 3.1);
    for (const [a, b] of [[[23399.5, 10191], [23413.5, 10197]], [[23401, 10186], [23415.5, 10192.5]], [[23404, 10182], [23418, 10188.5]], [[23406, 10177.5], [23420, 10184]], [[23415.5, 10199], [23436.5, 10208.5]], [[23417.5, 10194.5], [23438.5, 10204.5]], [[23420, 10190], [23441, 10200.5]], [[23422.5, 10186], [23443, 10196.5]]] as [P, P][]) pergola(s, a, b, 3.1);
    for (const [x, y] of [[23338.75, 10186.7], [23345, 10193.75], [23352.5, 10200.4], [23360.4, 10204.5], [23368.75, 10208.3], [23378.3, 10210.5], [23344, 10178], [23348.75, 10183.3], [23355, 10189], [23361.7, 10193.5], [23368.75, 10197], [23376.3, 10199.5], [23384, 10201]]) pavilion(s, down([[x, y]], 3)[0], deg(28), deg(-62));
    // the two blocks of loungers in rows, their sunshades furled in this season but for two
    for (const [c0, nx, ny] of [[[23343, 10160.5], 6, 4], [[23369.5, 10175], 7, 4]] as [P, number, number][]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const q = at(c0, ALONG, i * 3.9, -j * 4.2);
      if (!on(q) || hash(i, j, ny + nx) < 0.05) continue;
      for (const e of [-0.9, 0.9]) lounger(at(q, ALONG, e, -0.4), SEA, 0xf6f3ea);
      furled(s, at(q, ALONG, 0, 0.5), 0xf2ede0);
    }
    for (const q of [[23357, 10148], [23368.5, 10155]] as P[]) { const z = heightAt(...q); rod(q, z, q, z + 2.4, 0.09, IVORY); box(...q, ALONG, 3, 3, z + 2.4, z + 2.6, { roof: Roof.HIP, slope: 0.25, wc: 0xf6f3ea, rc: 0xf6f3ea }); }
    // the white booth with its steps at the back of the amphitheatre's floor
    { const c: P = [23254, 10126], z = heightAt(...c); prism(rect(c, deg(29), 6, 4), z - 0.5, z + 2.8, { wall: Wall.PLAIN, wc: WHITE, rc: 0xf1efe9 }); for (let k = 0; k < 4; k++) box(23251.5 + k * 0.5, 10122.6 - k * 0.5, deg(29), 2.4, 0.6, z, z + 1.4 - k * 0.3, plain(0xd9d4ca)); }
    // the white vaulted shade at the eastern end, the dark hut beside it
    { const p = ccw(down([[23398, 10217], [23411, 10222], [23415.5, 10211], [23402.5, 10206]], 3.5)), z = heightAt(23406, 10212);
      for (const q of p) rod(q, z, q, z + 3, 0.14, WHITE); prism(p, z + 3, z + 3.2, { roof: Roof.VAULT, slope: 0.34, wc: WHITE, rc: 0xf2e9d8, airy: true }); for (let k = 0; k < 4; k++) lounger([23402 + k * 2.6, 10210.5 + k], SEA);
      prism(rect([23402.5, 10205], deg(28), 4, 3.6), z - 0.5, z + 2.6, { wall: Wall.PLAIN, wc: 0x7a5a48, rc: 0x5a4a44 }); }
    // lifeguards' high seats, the volleyball net
    for (const q of [[23311.5, 10108], [23398.5, 10162]] as P[]) { if (!on(q)) continue; const z = heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 3, 0.1, 0xa9623c); box(...q, ALONG, 1.8, 1.8, z + 2.8, z + 3, plain(0xa9623c, 0xc98a5c)); box(...q, ALONG, 2.1, 2.1, z + 4.6, z + 4.75, plain(0xc8352c, 0xd8453c)); for (const e of [-0.8, 0.8]) rod([q[0] + e, q[1]], z + 3, [q[0] + e, q[1]], z + 4.6, 0.08, 0xc8352c); }
    { const c: P = [23314.5, 10131], v: P = [-0.515, 0.857], z = heightAt(...c), a = at(c, v, -4.4, 0), b = at(c, v, 4.4, 0); for (const q of [a, b]) rod(q, z, q, z + 2.7, 0.14, 0xc8352c); for (const h of [1.8, 2.15, 2.5]) rod(a, z + h, b, z + h, 0.05, 0xf4f4f0); }
    crowd(ccw([[23300, 10125], [23330, 10145], [23345, 10120], [23318, 10104]]), 9, seed + 51); crowd(ccw([[23390, 10165], [23440, 10190], [23455, 10172], [23405, 10145]]), 10, seed + 52); crowd(ccw([[23240, 10070], [23300, 10100], [23310, 10085], [23255, 10062]]), 5, seed + 53);
    // ---- the pier: brown posts and white ropes, lamps on white poles, the flags at its head
    { const z = 0.9, rope = (a: P, b: P) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)); for (let k = 0; k <= n; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (!on(q)) continue; rod(q, -0.5, q, z + 1.1, 0.13, 0x8a5236); if (k < n) rod(q, z + 0.95, [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n], z + 0.95, 0.06, 0xf4f1ea); } };
      const u = unit(PIER[0], PIER[1]), n: P = [-u[1], u[0]];
      for (const e of [-1.55, 1.55]) { rope([PIER[0][0] + n[0] * e, PIER[0][1] + n[1] * e], [PIER[1][0] + n[0] * e, PIER[1][1] + n[1] * e]); walk(PIER.map(([x, y]): P => [x + n[0] * e, y + n[1] * e]), 8.4, 5, (x, y) => { if (on([x, y])) { rod([x, y], z, [x, y], z + 3, 0.09, WHITE); box(x, y, [1, 0], 0.4, 0.4, z + 3, z + 3.35, plain(0xfdf6da, 0xfdf6da, { neon: 0xffd890 })); } }); }
      rope(PIER_HEAD[0], PIER_HEAD[1]); rope(PIER_HEAD[1], PIER_HEAD[2]); rope(PIER_HEAD[2], PIER_HEAD[3]);
      flags([[23478.8, 10137.2], [23474, 10137.6]], 2, [0xf4f4f0, 0xf4f4f0]); }

    // ---- the aquapark: the start tower under its long white roof, six slides down to the pool, loungers with red sunshades
    { const z = heightAt(23218, 10478), h = 10;
      for (const x of [23194, 23198, 23201.5]) for (let y = 10470.5; y <= 10486; y += 3.8) rod([x, y], z, [x, y], z + h, 0.2, 0xb9c0c4);
      for (const lv of [3.3, 6.6]) { for (const x of [23194, 23201.5]) rod([x, 10470.5], z + lv, [x, 10485.7], z + lv, 0.1, 0xaab2b6); for (let y = 10470.5; y <= 10482; y += 3.8) rod([23194, y], z + lv - 3.3, [23194, y + 3.8], z + lv, 0.09, 0xaab2b6); }
      prism(rect([23197.8, 10478.2], [1, 0], 8.4, 16.4), z + h, z + h + 0.35, plain(0xd9dcdb, 0xc9cbc8));
      prism(rect([23197, 10478.2], [1, 0], 5.6, 15.6), z + h + 2.8, z + h + 3, { roof: Roof.VAULT, slope: 0.2, wc: WHITE, rc: 0xf2f1ec, airy: true });
      for (let y = 10471; y <= 10486; y += 3.7) for (const x of [23195, 23199.5]) rod([x, y], z + h, [x, y], z + h + 2.9, 0.09, WHITE);
      for (let k = 0; k < 14; k++) box(23192.3, 10471 + k * 0.9, [1, 0], 2.4, 0.95, z + k * 0.7, z + k * 0.7 + 0.3, plain(0xaab2b6, 0xc9ced0));
      const E = 23231.2;
      // the red and white boomerang along the southern side, climbing again at its far end
      kit.flume([[23201.5, 10471.5, 10], [23209, 10469.2, 7.4], [23215, 10468.2, 5.6], [23221, 10468.6, 3.4], [23228, 10470.2, 2], [23235, 10469.2, 2.6], [23240.5, 10468.4, 5], [23243.5, 10468.2, 8]], 2.9, [0xc8402e, 0xf4f2ee], { each: 2.6, water: false, legs: 0xc9ced0, post: 6 });
      // the orange and white chutes, one straight and one in a loop
      kit.flume([[23201.5, 10474.2, 7], [23212, 10474.4, 5], [23222, 10474.8, 2.6], [E, 10475.2, 0.5]], 1.3, [0xf0a03a, 0xf4f2ee], { each: 2.4, water: false, legs: 0xc9ced0 });
      kit.flume([[23201.5, 10484.6, 10], [23209, 10485.4, 8.6], [23213, 10481, 7.6], [23209, 10477.5, 6.6], [23206, 10480.6, 5.8], [23210, 10483.4, 5], [23219, 10482, 3.6], [23226, 10479, 2], [E, 10478.6, 0.5]], 1.25, [0xf0a03a, 0xf4f2ee], { each: 2.4, water: false, legs: 0xc9ced0 });
      // the white tubes: straight, the great loops, the one that winds round its own mast
      slide([[23201.5, 10476.8, 7], [23214, 10477, 4.2], [23224, 10477.2, 2], [E, 10477.3, 0.3]], 0xf2f2ef, 1.2, true);
      slide([[23201.5, 10483, 10], [23212, 10486.6, 8.8], ...coil([23218.5, 10486.5], 3.6, 110, -1.1, 8, 5), [23215, 10480, 3.8], [23222, 10473, 2.2], [E, 10472.8, 0.3]], 0xeef0ee, 1.3, true);
      slide([[23201.5, 10488, 7], [23210, 10489, 5.8], ...coil([23217, 10486.8], 4.4, 100, -1.25, 5.2, 2), [23224, 10487.5, 1.4], [23228, 10484.4, 0.8], [E, 10484, 0.3]], 0xf2f2ef, 1.2, true);
      // the red double racer
      for (const e of [0, 1.55]) slide([[23201.5, 10479.3 + e, 7], [23213, 10479.9 + e, 4.4], [23222, 10480.6 + e, 2], [E, 10481 + e, 0.4]], 0xc8402e, 1.25);
      for (const [x, y] of [[23217, 10469], [23211, 10477], [23218.5, 10486.5], [23217, 10486.8]]) rod([x, y], z, [x, y], z + 7.5, 0.25, 0xc9ced0);
      sunbeds(s, [[23246.5, 10472], [23248, 10480], [23246, 10490]], [-1, 0], 0xc23a34, true, 2.4); sunbeds(s, [[23233, 10489.5], [23243, 10490]], [0, -1], 0xc23a34, true, 2.6);
      walk([[23196, 10466.5], [23228, 10466], [23246, 10467.5], [23251, 10480], [23247, 10493.5]], 2, 1, (x, y, dx, dy) => { if (on([x, y])) { rod([x, y], z, [x, y], z + 1.2, 0.07, 0x7a5a3c); box(x, y, [dx, dy], 2, 0.1, z + 0.9, z + 1, plain(0x7a5a3c, 0x7a5a3c, { airy: true })); } });
      crowd(SLIDE_POOL, 4, seed + 61); }

    // ---- the hall north of it: cream walls, four rows of panels stepped like a saw, the small red annex
    { const z = heightAt(23208, 10505), p = ccw([[23186.5, 10491], [23228.5, 10491.5], [23228.3, 10518.5], [23184, 10518.5]]);
      prism(p, z - 3, z + 6, { wall: Wall.PLAIN, wc: 0xece2d0, rc: 0x59606c });
      face(s, p, z, 1, 3, { balcony: false, bay: 4, share: 0.5 });
      for (const [x0, x1, y0] of [[23185.8, 23219, 10513.4], [23190, 23227.4, 10506.8], [23190.4, 23226.6, 10500], [23187, 23227.6, 10492.8]]) {
        prism([[x0, y0], [x1, y0], [x1, y0 + 6], [x0, y0 + 6]], z + 6, z + 8.2, { wall: Wall.PLAIN, roof: Roof.SEAM, plane: [0, 0.3, z + 6.2 - 0.3 * y0], wc: 0xece2d0, rc: PANEL });
        for (let x = x0 + 2.4; x < x1; x += 2.4) box(x, y0 + 3, [0, 1], 6, 0.12, z + 6, z + 6.2 + 1.8 * 0.55, plain(0x44506e, 0x55627e, { airy: true })); }
      box(23204.5, 10519.6, [1, 0], 41, 1.2, z + 6, z + 8.4, plain(WHITE));
      prism(ccw([[23182.5, 10503], [23190, 10503], [23190, 10510.5], [23182.5, 10510.5]]), z - 3, z + 4.4, { wall: Wall.PLAIN, wc: 0xece2d0, rc: 0x9a5a4a });
      box(23229.5, 10496, [1, 0], 2.4, 4, z, z + 3, plain(0xd8825c, 0xc96a50)); }
    // the grey-roofed house round its little court of pines, west of the slides
    for (const [p, h] of [[[[23156, 10481], [23170, 10481], [23170, 10490.5], [23156, 10490.5]], 3.6], [[[23170, 10464], [23181, 10464], [23181, 10490.5], [23170, 10490.5]], 4.4], [[[23155.8, 10455], [23174, 10455], [23174, 10464], [23155.8, 10464]], 4]] as [P[], number][]) {
      const q = down(p, h), z = heightAt(23170, 10475); prism(q, z - 2, z + h, { wall: Wall.PLAIN, wc: 0xe6e0d4, rc: 0x8a8884 }); face(s, q, z, 1, 3, { balcony: false, share: 0.3 }); plant(q, z + h, 2, seed + 71); }
    // the small white house in the pines north of the lagoon
    { const c: P = [23235, 10466], z = heightAt(...c); prism(rect(c, deg(20), 6, 4.6), z - 1, z + 3, { wall: Wall.PLAIN, wc: WHITE, rc: 0x9a9a94 }); }

    // ---- the forest pool: white kerbed deck under the pines, red sunshades and loungers, the white bar
    { const z = heightAt(23156, 10430);
      prism(rect([23155.5, 10436], deg(5), 7, 3.6), z - 0.5, z + 2.9, { wall: Wall.PLAIN, wc: WHITE, rc: 0xf1efe9 });
      sunbeds(s, [[23141, 10428], [23148, 10423], [23156, 10424], [23161, 10429]], [0.5, -0.86], 0xc23a34, false, 2.3); sunbeds(s, [[23144, 10433], [23150, 10431]], [0.3, -1], 0xc23a34, true, 2.6);
      walk([...SILENCE.slice(2, 22)], 2, 1, (x, y) => rod([x, y], z, [x, y], z + 0.5, 0.12, WHITE));
      crowd(SILENCE, 3, seed + 81); }

    // the pine wood west of the house and round the forest pool is closed canopy: pines between the crowns the satellite tells apart
    { const WOOD: P[] = [[23107, 10378], [23116, 10343], [23142, 10342], [23156, 10346], [23170, 10352], [23180, 10420], [23180, 10452], [23150, 10452], [23148, 10438]], clearing = offset(ccw(SILENCE), 4);
      for (let y = 10345; y < 10450; y += 5.4) for (let x = 23108; x < 23182; x += 5.6) {
        const q: P = [x + (hash(x, y, 96) - 0.5) * 4, y + (hash(x, y, 97) - 0.5) * 4];
        if (inside(WOOD, ...q) && !inside(clearing, ...q) && !(q[0] < 23165 && q[1] > 10418 && q[1] < 10440) && s.classAt(...q) === C.GARDEN && clear(...q, 1.4)) s.tree(q, 2.2 + hash(x, y, 98) * 1.3, hash(x, y, 99) < 0.85 ? "pine" : "leaf", Math.round(x * 7 + y));
      } }
    // ---- the flags before the house, a few guests about the paths
    flags([[23139, 10283], [23147, 10279]], 3, [0xf4f4f0, 0x2f5f9e, 0x2f5f9e]);
    for (const [i, [x, y]] of [[23215, 10282], [23246, 10290], [23262, 10293], [23230, 10166], [23256, 10169], [23300, 10178], [23344, 10197], [23388, 10222], [23316, 10415], [23295, 10439], [23244, 10318], [23230, 10346], [23252, 10482], [23176, 10288]].entries()) if (clear(x, y, 0.5)) person(x, y, seed + 90 + i);
    for (const q of [[23333, 10259], [23340, 10232], [23372, 10241], [23392, 10248], [23406, 10262], [23410, 10226], [23330, 10193], [23322, 10172], [23204, 10250], [23167, 10196], [23343, 10392], [23263, 10463]] as P[]) if (clear(...q, 1)) palm(q, 9 + hash(q[0], q[1], 95) * 4);
  },
};
