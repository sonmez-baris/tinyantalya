// The middle of Aqua Land at The Land of Legends: the free-form activity pool with its dark glass pool box and pale beach, the red cast rocks with
// La Plancha bar at their foot, the ring of Reef's bar, the wild river all round, the blue pools with the three-leaf island, the white palace block on
// the long lawn-roofed house, the wave surfer, and in the south the Magicone funnel, the slide tower with its coils and the long racing lanes.
// Measured from the satellite pictures of 2026 (roofs corrected for their lean, about 0.3 m up the picture per metre of height), OpenStreetMap's
// outlines of the pools and the river, and the park's own and press photographs (web/og, web/aerial, web/infinity-magicone).
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { ccw } from "../craft.ts";
import { arc, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { parkKit, type P3, ROCK } from "./kit.ts";
import { ZONES } from "./zones.ts";

const at = (l: number[][]): P[] => l as P[];
/** The activity pool, round from its north end. */
const POOL = at([[23425, 12332.3], [23431, 12330.7], [23436.3, 12327], [23441.7, 12321.3], [23444, 12316], [23444.7, 12310.7], [23443.3, 12304], [23440.3, 12298], [23435, 12292.7], [23429.7, 12290.7], [23424.3, 12288.7], [23422.7, 12286.7], [23423, 12284.7], [23424.3, 12282], [23424, 12278.7], [23421, 12275.9], [23417, 12275.3], [23413.7, 12277], [23412, 12281.3], [23412.7, 12284], [23410, 12285.7], [23406.3, 12284], [23403.7, 12282], [23401, 12283], [23401.3, 12287.3], [23399.7, 12292], [23397, 12296.7], [23396.7, 12299.7], [23399, 12301], [23403.7, 12301.3], [23409.7, 12301.7], [23414.3, 12304], [23416.3, 12306.7], [23417, 12312], [23417.7, 12314], [23423, 12316.7], [23424.3, 12320], [23424.3, 12326.7]]);
/** The wild river (OpenStreetMap 924775616): a horseshoe all round the pool and the rocks. */
const RIVER = at([[23389, 12289], [23387, 12295], [23384, 12298], [23388, 12300], [23394, 12291], [23394, 12285], [23392, 12278], [23389, 12268], [23386, 12261], [23385, 12256], [23389, 12249], [23394, 12244], [23398, 12244], [23409, 12246], [23419, 12254], [23426, 12257], [23430, 12253], [23433, 12252], [23444, 12253], [23449, 12255], [23456, 12262], [23461, 12268], [23463, 12271], [23471, 12277], [23472, 12282], [23471, 12289], [23468, 12294], [23465, 12301], [23465, 12307], [23459, 12317], [23452, 12326], [23449, 12330], [23441, 12337], [23432, 12341], [23424, 12342], [23420, 12343], [23414, 12350], [23412, 12353], [23403, 12357], [23396, 12357], [23390, 12354], [23385, 12350], [23379, 12350], [23372, 12350], [23367, 12351], [23365, 12350], [23364, 12348], [23363, 12345], [23366, 12341], [23370, 12337], [23373, 12334], [23369, 12332], [23367, 12335], [23363, 12337], [23359, 12343], [23360, 12349], [23361, 12352], [23357, 12353], [23360, 12360], [23366, 12358], [23374, 12355], [23380, 12354], [23385, 12357], [23389, 12360], [23398, 12362], [23403, 12362], [23409, 12361], [23415, 12363], [23423, 12360], [23428, 12356], [23432, 12350], [23439, 12345], [23447, 12339], [23452, 12333], [23456, 12328], [23462, 12319], [23468, 12309], [23470, 12303], [23472, 12296], [23477, 12287], [23477, 12280], [23475, 12275], [23468, 12270], [23463, 12263], [23461, 12259], [23455, 12251], [23446, 12248], [23436, 12246], [23425, 12248], [23417, 12245], [23407, 12240], [23399, 12238], [23390, 12241], [23388, 12243], [23384, 12249], [23381, 12256], [23381, 12263], [23384, 12270], [23388, 12281]]);
/** Where the river runs, down its middle: for the rings that float on it. */
const STREAM = at([[23390, 12292], [23389, 12280], [23384, 12265], [23385, 12252], [23395, 12243], [23408, 12243], [23420, 12251], [23432, 12250], [23446, 12251], [23457, 12259], [23466, 12271], [23474, 12279], [23473, 12292], [23467, 12306], [23458, 12322], [23448, 12335], [23436, 12345], [23426, 12353], [23413, 12359], [23398, 12359], [23386, 12353], [23374, 12352], [23364, 12355], [23360, 12346], [23366, 12338]]);
const BRIDGES: [P, P][] = [[[23414, 12346], [23447, 12359]], [[23468, 12251], [23456, 12267]], [[23374, 12257], [23391, 12250]]];
/** Paving round the pool, the pale beach south-east of it, the terrace of the blue pools, the pink square by the road. */
const DECK = at([[23394, 12302], [23396, 12285], [23400, 12272], [23406, 12265], [23420, 12267], [23432, 12269], [23444, 12271], [23458, 12280], [23464, 12291], [23462, 12303], [23456, 12316], [23449, 12327], [23440, 12335], [23430, 12339], [23421, 12340], [23413, 12344], [23408, 12340], [23420, 12330], [23408, 12318], [23398, 12306]]);
const BEACH = at([[23440, 12272], [23457, 12280], [23462, 12290], [23461, 12301], [23452, 12305], [23444, 12294], [23435, 12285], [23434, 12276]]);
const TERRACE = at([[23376, 12414], [23386, 12429], [23386, 12436], [23412, 12425], [23420, 12421], [23429, 12418], [23440, 12399], [23442, 12388], [23432, 12385], [23415, 12386], [23405, 12393], [23395, 12399], [23383, 12406]]);
const SQUARE = at([[23345, 12207.5], [23411.5, 12206], [23411, 12218], [23405, 12228], [23398, 12231], [23388, 12227], [23376, 12235], [23369, 12242], [23365, 12256], [23356, 12254], [23357, 12241], [23349, 12233], [23345, 12231]]);
/** The blue pools: the middle one with its splash disc, the two narrow strips and arm, the one round the three-leaf island. */
const BLUE = [
  at([[23387, 12421.7], [23391.3, 12420.7], [23401, 12418.7], [23405, 12417], [23408.3, 12418], [23410.3, 12414], [23409.7, 12408.7], [23405.7, 12402], [23399.7, 12399.7], [23397.7, 12403.3], [23392.3, 12406], [23386.3, 12410.7], [23384.3, 12415.3]]),
  at([[23379, 12414], [23381.2, 12412.6], [23388.6, 12426], [23386.4, 12427.4]]), at([[23405, 12417], [23408.3, 12416], [23411.4, 12423.6], [23408.5, 12425]]), at([[23395, 12398], [23397, 12396.6], [23400, 12402], [23397.8, 12403.4]]),
  at([[23410.3, 12413.3], [23415, 12416.4], [23419.7, 12415.8], [23424.3, 12413], [23425.7, 12408.7], [23429.7, 12404], [23430.3, 12397.3], [23427, 12392.7], [23421.7, 12390], [23415, 12391.3], [23408.3, 12392.7], [23404.3, 12396.7], [23404, 12400.7], [23406.3, 12403.3], [23409, 12406.5], [23410.3, 12411]]),
];
const CLOVER = at([[23416.3, 12412], [23420.3, 12410.7], [23422.3, 12407.3], [23421.7, 12404.7], [23425.7, 12402.7], [23427.3, 12398.7], [23425.7, 12395.3], [23421, 12393.7], [23417.7, 12395.7], [23415, 12394], [23410.3, 12393.7], [23407.7, 12396.7], [23407.3, 12400], [23409.7, 12402.7], [23412.3, 12404], [23411.7, 12407.3], [23413, 12410.7]]);
/** The splash pool the funnel and the float slides end in. */
const PLUNGE = at([[23425, 12207], [23442, 12206.5], [23443, 12223], [23438, 12228.5], [23431, 12223], [23430, 12219], [23425, 12216.5]]);

// the long house: its south corner and its two directions (along it to the north-north-east, across it to the east-south-east)
const A: P = [23311.7, 12411.5], U: P = [0.466, 0.885], V: P = [0.885, -0.466];
const house = (s: number, t: number): P => [A[0] + U[0] * s + V[0] * t, A[1] + U[1] * s + V[1] * t];
const block = (s0: number, s1: number, t0: number, t1: number) => ccw([house(s0, t0), house(s0, t1), house(s1, t1), house(s1, t0)]);

const circle = ([x, y]: P, r: number, n = 24): P[] => Array.from({ length: n }, (_, k): P => [x + Math.cos((k / n) * 6.2832) * r, y + Math.sin((k / n) * 6.2832) * r]);
const toSegment = ([x, y]: P, [a, b]: [P, P]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
/** Where no crown from space is a tree: water, paving, roofs, rocks, the slides and what carries them. */
const BARE: P[][] = [POOL, RIVER, DECK, BEACH, SQUARE, PLUNGE, ...BLUE, TERRACE,
  block(-3, 85, -2, 46), block(20, 62, 44, 56),
  at([[23374, 12321], [23382, 12338], [23402, 12343], [23422, 12340], [23426, 12332], [23410, 12318], [23398, 12303], [23384, 12306]]),   // the rocks
  circle([23399.8, 12347], 14.5), at([[23352, 12371], [23371, 12371], [23373, 12408], [23350, 12408]]),   // the ring, the wave surfer
  at([[23432, 12197], [23466, 12197], [23470, 12243], [23456, 12251], [23436, 12232]]),   // the funnel
  at([[23462, 12194], [23524, 12194], [23524, 12240], [23478, 12252], [23462, 12232]]), at([[23493, 12236], [23524, 12236], [23524, 12300], [23493, 12300]]),   // the tower, the lanes
  at([[23340, 12195], [23524, 12192], [23524, 12209], [23340, 12213]]),
  at([[23383, 12455], [23401, 12455], [23401, 12482], [23383, 12482]])];   // the neighbour's small slides for children
const bare = (x: number, y: number) => BARE.some(p => inside(p, x, y));
/** Where the crowns close over one another, traced from the dark of the satellite picture. */
const WOODS = [
  at([[23355, 12262], [23370, 12276], [23383, 12290], [23384, 12306], [23372, 12322], [23358, 12322], [23358, 12298], [23362, 12282]]),
  at([[23394, 12250], [23420, 12256], [23445, 12257], [23458, 12268], [23448, 12270], [23432, 12266], [23418, 12264], [23405, 12262], [23397, 12270], [23390, 12262]]),
  at([[23372, 12242], [23386, 12233], [23400, 12229], [23420, 12234], [23440, 12240], [23456, 12247], [23440, 12246], [23422, 12243], [23406, 12236], [23388, 12238]]),
  at([[23400, 12229], [23412, 12214], [23424, 12212], [23425, 12228], [23436, 12234], [23420, 12236]]),
  at([[23470, 12255], [23484, 12262], [23494, 12266], [23494, 12298], [23486, 12310], [23478, 12318], [23472, 12306], [23480, 12290], [23478, 12272]]),
  at([[23450, 12335], [23466, 12318], [23478, 12324], [23462, 12342], [23446, 12350]]),
  at([[23356, 12362], [23380, 12366], [23400, 12368], [23428, 12362], [23442, 12370], [23436, 12382], [23420, 12386], [23398, 12390], [23392, 12400], [23384, 12408], [23374, 12414], [23370, 12400], [23374, 12370]]),
  at([[23336, 12340], [23350, 12334], [23360, 12348], [23350, 12356], [23350, 12396], [23340, 12402], [23332, 12398]]),
  at([[23372, 12430], [23386, 12438], [23390, 12458], [23402, 12482], [23392, 12496], [23374, 12522], [23358, 12516], [23366, 12500], [23374, 12486], [23379, 12470], [23372, 12452]]),
  at([[23352, 12500], [23366, 12488], [23374, 12500], [23362, 12516], [23355, 12516]]),
  at([[23334, 12398], [23356, 12392], [23368, 12408], [23382, 12428], [23376, 12436], [23362, 12424], [23350, 12402], [23338, 12406]]),
  at([[23426, 12420], [23440, 12402], [23446, 12388], [23456, 12398], [23440, 12418], [23424, 12426]]),
  at([[23468, 12236], [23486, 12248], [23494, 12256], [23488, 12262], [23470, 12252]]),
];
/** Beds of planting in the pink square and by the entrance: where, how wide. */
const BEDS: [P, number][] = [[[23378.7, 12225], 3.4], [[23362.5, 12226], 2.9], [[23360, 12218.5], 3.3], [[23402.3, 12219], 2.8], [[23361.5, 12236], 3.2], [[23347.5, 12215], 3]];
const PATHS: [number, P[]][] = [
  [3.2, at([[23340, 12313], [23354, 12289], [23356, 12278], [23356, 12264], [23352, 12253], [23346, 12257]])], [3, at([[23369, 12247], [23352, 12253]])],
  [3, at([[23369, 12296], [23361, 12292], [23354, 12289], [23347, 12286]])], [2.6, at([[23369, 12296], [23372, 12300], [23369, 12304], [23375, 12312], [23370, 12320], [23362, 12320]])],
  [3.4, at([[23379, 12239], [23389, 12231], [23405, 12226], [23414, 12231], [23432, 12236], [23442, 12239], [23452, 12246], [23466, 12252], [23478, 12259], [23485, 12264], [23486, 12284], [23485, 12309], [23472, 12344]])],
  [3, at([[23466, 12252], [23470, 12250], [23483, 12231]])], [4.5, at([[23370, 12240], [23355, 12234], [23345, 12235]])],
  [3, at([[23440, 12365], [23424, 12371], [23406, 12376], [23394, 12380], [23380, 12371], [23375, 12365], [23359, 12367], [23350, 12370], [23345, 12381], [23350, 12396]])],
  [3, at([[23352, 12326], [23342, 12336], [23332, 12339], [23326, 12348]])], [3, at([[23342, 12336], [23342, 12346], [23345, 12360], [23350, 12370]])],
  [2.6, at([[23352, 12326], [23342, 12316], [23336, 12308]])], [3, at([[23394, 12380], [23382, 12393], [23376, 12414]])],
  [3, at([[23460, 12396], [23450, 12410], [23437, 12422], [23426, 12430], [23410, 12436], [23393, 12444], [23383, 12460], [23385, 12471], [23395, 12480]])],
  [2.6, at([[23448, 12384], [23434, 12392], [23437, 12399], [23432, 12410], [23419, 12416]])], [3, at([[23395, 12480], [23388, 12487], [23375, 12496], [23362, 12517], [23355, 12533]])],
  [3, at([[23385, 12471], [23374, 12484], [23367, 12482]])], [3, at([[23345, 12400], [23330, 12406]])],
];

function draw(s: Stage) {
  const { prism, turn, box, rod, plain, palm, tree, lamp, person, heightAt, board, hedge, classAt, clear, add } = s, K = parkKit(s), { bar, sail } = K, z = heightAt(23420, 12310);
  const h3 = (x: number, y: number, h: number): P3 => [x, y, z + h];
  const flat = (p: P[], c: number, h = 0.05) => prism(p, z - 0.1, z + h, plain(c));
  /** A ring of wall or roof between two radii, `n` pieces of it between two angles. */
  const annulus = (q: P, r0: number, r1: number, b: number, t: number, c: number, o: { n?: number; from?: number; to?: number; neon?: number; rc?: number } = {}) => {
    const n = o.n ?? 24, from = o.from ?? 0, to = o.to ?? 360, a = arc(q, r0, from, to, n), b1 = arc(q, r1, from, to, n);
    for (let i = 0; i < n; i++) prism([b1[i], b1[i + 1], a[i + 1], a[i]], b, t, plain(c, o.rc ?? c, { neon: o.neon }));
  };

  // ---- ground that wants a colour of its own: the pink sand square with its specks, the beds with their stone rims ----
  flat(SQUARE, 0xe9ccbc, 0.03);
  for (let y = 12208, j = 0; y < 12255; y += 2.3, j++) for (let x = 23346 + (j % 2) * 1.2; x < 23411; x += 2.4) { const k = Math.round(x * 7 + y * 13), q: P = [x + hash(k, 1) * 1.4, y + hash(k, 2) * 1.2]; if (inside(SQUARE, ...q) && hash(k, 3) < 0.45) flat(circle(q, 0.45 + hash(k, 4) * 0.5, 6), hash(k, 5) < 0.5 ? 0xe2c2b2 : 0xf1d8c8, 0.05); }
  for (const [i, [q, r]] of BEDS.entries()) {
    annulus(q, r, r + 0.5, z - 0.1, z + 0.45, 0xcbb6a0, { n: 14 }); flat(circle(q, r, 14), 0x5b8a3a, 0.3);
    palm([q[0] + 0.4, q[1] + 0.3], 7 + (i % 3) * 1.3, 4100 + i, 2.6); for (let k = 0; k < 5; k++) tree([q[0] + Math.cos(k * 1.26) * r * 0.6, q[1] + Math.sin(k * 1.26) * r * 0.6], 0.7 + hash(i, k) * 0.4, "bush", 4110 + i * 7 + k);
  }

  // ---- the activity pool: the sunken round seat in it, its pale rim, the half-round basin with its broad rim on the west ----
  { const q: P = [23438, 12323.6];
    flat(circle(q, 2.1, 16), 0xa9713f, 0.35); annulus(q, 2.1, 2.8, z - 0.1, z + 0.75, 0xf4f1ea, { n: 16 }); annulus(q, 1.3, 2.1, z, z + 1.05, 0xe9e4da, { n: 12, from: -20, to: 200 });
    for (let k = 0; k < 14; k++) { const a = k * 0.449, p: P = [q[0] + Math.cos(a) * 2.75, q[1] + Math.sin(a) * 2.75], p1: P = [q[0] + Math.cos(a + 0.449) * 2.75, q[1] + Math.sin(a + 0.449) * 2.75]; rod(p, z + 0.7, p, z + 1.7, 0.07, 0x9aa2a6); rod(p, z + 1.7, p1, z + 1.7, 0.06, 0xc9ced0); } }
  flat(arc([23392.5, 12290], 5.6, -70, 80, 12), 0x5f9fb4, 0.18); annulus([23392.5, 12290], 5.6, 6.3, z - 0.2, z + 0.75, 0x8a96a0, { n: 12, from: -70, to: 80 }); annulus([23392.5, 12290], 6.3, 8.2, z - 0.3, z + 0.45, 0xf2ecdf, { n: 12, from: -60, to: 70 });

  // ---- the infinity pool: a long box of dark steel and glass standing in the water, the water brimming over ----
  { const p = at([[23419.8, 12300.6], [23426.2, 12288.6], [23432.4, 12291], [23425.9, 12303.2]]);
    prism(offset(p, 0.8), z - 0.1, z + 0.45, plain(0x20282e, 0x2b353c));
    prism(p, z + 0.4, z + 2.45, plain(0x1b93a0, 0x45c3d2));
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 0.35, 0.4, z + 2.3, z + 2.62, plain(0x151b20, 0x222a30)); box(a[0], a[1], u, 0.5, 0.5, z, z + 2.65, plain(0x151b20)); }
    for (const [x, y] of [[23424.6, 12297.4], [23427.8, 12293.6], [23429.4, 12291.8]]) { turn(x, y, [[z + 2.45, 0.34], [z + 2.9, 0.22]], 0xc88a62); turn(x, y, [[z + 2.9, 0.26], [z + 3.2, 0.16]], 0x4a3428); } }
  K.crag(at([[23424, 12283.5], [23430, 12281], [23436.5, 12285], [23435.5, 12291], [23431.5, 12291], [23428, 12287]]), 4.6, 811, { size: 1.6 });
  box(23431.5, 12287, [0.87, 0.5], 3, 2.6, z + 3, z + 4.4, { roof: Roof.HIP, slope: 0.6, wc: 0x4a3a34, rc: 0x4a3a34 });

  // ---- the red rocks: a craggy mass of spires, water coming down its face from basin to basin ----
  /** A rough spire of rock: tall faces that catch the sun or not, a narrower head, a tooth on top. */
  const pinnacle = (x: number, y: number, h: number, r: number, seed: number, tone: number) => {
    for (let k = 0; k < 3; k++) {
      const q = r * [1, 0.62, 0.3][k], n = 5 + (seed % 3), turnBy = hash(seed, 1) * 6, lean = k * 0.3 * (hash(seed, 3) - 0.5) * r;
      prism(Array.from({ length: n }, (_, i): P => { const a = turnBy + (i / n) * 6.2832, d = q * (0.6 + hash(seed, i, 2) * 0.8); return [x + lean + Math.cos(a) * d, y + lean + Math.sin(a) * d]; }), z + [-0.5, h * 0.7, h * 0.9][k], z + h * [0.72, 0.92, 1.05][k], { roof: Roof.PLAIN, wc: tone, rc: k < 2 ? ROCK[0] : ROCK[2] });
    }
  };
  const peaks: [number, number, number][] = [[23384, 12325, 17], [23391, 12319, 13], [23394, 12332, 11], [23380, 12314, 10], [23402, 12322, 9], [23411, 12337, 6], [23420, 12334, 5.5]];
  { const mass = at([[23375, 12322], [23383, 12336], [23395, 12339], [23403, 12341], [23414, 12341], [23421.5, 12337], [23424.5, 12332], [23420, 12328.5], [23412, 12327], [23409, 12320], [23408, 12316], [23402, 12309], [23396, 12305], [23388, 12306], [23380, 12313]]);
    K.crag(mass, 3.2, 812, { tones: [ROCK[1], ROCK[3], ROCK[4]] });
    for (let y = 12341, j = 0; y > 12305; y -= 3, j++) for (let x = 23376 + (j % 2) * 1.6; x < 23424; x += 3.2) {
      const k = Math.round(x * 13 + y * 7), px = x + (hash(k, 821) - 0.5) * 1.6, py = y + (hash(k, 822) - 0.5) * 1.6; if (!inside(mass, px, py)) continue;
      const tall = Math.max(3.5, ...peaks.map(([qx, qy, h]) => h - Math.hypot(px - qx, py - qy) * 0.85)) * (0.65 + hash(k, 823) * 0.5);
      pinnacle(px, py, py > 12330 && px > 23393 && px < 23412 ? Math.min(tall, 4.6) : tall, 1.8 + hash(k, 824), k, hash(k, 827) < 0.24 ? 0x8a5a40 : [0xc07e52, 0xb06c46, 0xcf9366, 0x9c5f40][Math.floor(hash(k, 825) * 4)]);
      if (hash(k, 826) < 0.07) add({ k: "tree", x: px + 1, y: py - 1, b: z + tall * 0.45, r: 0.9, h: 1.3, kind: "bush", seed: k });
    } }
  for (const [i, [x, y, h]] of ([[23383, 12326, 19], [23386.5, 12322, 16], [23381, 12319, 14], [23390, 12329, 15], [23394.5, 12320, 12]] as const).entries()) pinnacle(x, y, h, 2.2, 830 + i, ROCK[i % 3]);
  for (const [x, y, r, h] of [[23398.5, 12306.5, 3.2, 1.3], [23397, 12310.5, 2.6, 3], [23395, 12314, 2.2, 4.8]] as const) { annulus([x, y], r - 0.8, r, z - 0.2, z + h + 0.4, 0xb87d52, { n: 10, from: 180, to: 380 }); flat(circle([x, y], r - 0.7, 10), 0x5fc3c0, h); }
  for (const [i, [x, y, top, low]] of ([[23394, 12312.5, 8, 4.8], [23395.8, 12309.5, 4.8, 3], [23397.4, 12306.5, 3, 1.3], [23398.6, 12304, 1.3, 0.1]] as const).entries()) add({ k: "fall", x, y, dx: 0.3, dy: -0.95, w: 2.4, t: z + top, out: 1.1, seed: 830 + i, low: z + low, wash: 0.6 });
  // the machinery on top, and the painted bird that sits over the falls
  for (const [x, y, w] of [[23401, 12328, 2.4], [23405, 12327, 1.8], [23398.5, 12325.5, 1.4]] as const) box(x, y, [1, 0.2], w, 1.4, z + 6, z + 8, plain(0x9ea6a8, 0xd9dcda));
  bar(h3(23391.5, 12310, 8), h3(23393.5, 12309.4, 9), 0.7, 0xf4ead8); bar(h3(23391.5, 12310, 8), h3(23389.5, 12310.6, 8.4), 0.35, 0x2f8fd0); bar(h3(23393.5, 12309.4, 9), h3(23394.6, 12309.1, 9.6), 0.38, 0xf4ead8); bar(h3(23392.2, 12309.8, 8.8), h3(23390.8, 12308.5, 10), 0.18, 0xe8a0b0);

  // ---- the whirlpool seats in a rock bowl under the rocks: three white rings ----
  annulus([23403.5, 12314.5], 3.6, 8.9, z - 0.2, z + 0.55, 0x8fd6d2, { n: 12, from: -100, to: -5 });
  K.ledge(arc([23403.5, 12314.5], 9.4, -105, -12, 8), 0.9, 1.1, 840);
  for (const [x, y] of [[23408, 12307.4], [23410.8, 12309.6], [23411.8, 12313]]) { annulus([x, y], 0.95, 1.45, z, z + 0.85, 0xf6f4ee, { n: 10 }); flat(circle([x, y], 0.95, 10), 0xc8f0ec, 0.75); }
  turn(23406, 12317, [[z, 0.12], [z + 5.2, 0.12]], 0x8a6242); turn(23406, 12317, [[z + 4.6, 2], [z + 4.9, 1.9], [z + 5.9, 0.15]], 0xa8854e);

  // ---- La Plancha: an eight-sided bar at the water's edge, pale green ribbed roof, white dome painted round its foot ----
  { const q: P = [23418.2, 12321];
    flat(circle(q, 6.6, 8), 0xe2d8c6, 0.4);
    turn(...q, [[z + 0.4, 3.4], [z + 1.3, 3.4], [z + 1.45, 3.7], [z + 1.55, 3.5]], 0x8cbf42); turn(...q, [[z + 1.55, 2.2], [z + 3.9, 2.4]], 0x5f9e3a, Tex.FLUTES); turn(...q, [[z + 1.0, 3.45], [z + 1.2, 3.45]], 0xf0b23c);
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39, x = q[0] + Math.cos(a) * 6.1, y = q[1] + Math.sin(a) * 6.1; turn(x, y, [[z, 0.42], [z + 0.4, 0.42], [z + 0.45, 0.28], [z + 4.1, 0.26]], 0xd6cf6a, Tex.SWIRL); }
    add({ k: "lathe", x: q[0], y: q[1], prof: [[z + 4.0, 7], [z + 4.5, 7.25], [z + 5.5, 2.9], [z + 5.55, 0.2]], tex: Tex.PLAIN, c: 0xd3e2b4, gores: [0xd8e6ba, 0xc6d8a4], seed: 850 });
    annulus(q, 6.95, 7.3, z + 4.05, z + 4.45, 0xf4f4ea, { n: 16, neon: 0xffd28a });
    for (let k = 0; k < 16; k++) { const a = k * 0.3927; bar(h3(q[0] + Math.cos(a) * 2.9, q[1] + Math.sin(a) * 2.9, 5.55), h3(q[0] + Math.cos(a) * 7.1, q[1] + Math.sin(a) * 7.1, 4.55), 0.12, 0xa9c486); }
    turn(...q, [[z + 5.3, 2.75], [z + 5.85, 2.7]], 0xd8687a); turn(...q, [[z + 5.85, 2.68], [z + 6.15, 2.6]], 0xf0b23c);
    turn(...q, [[z + 6.15, 2.55], [z + 6.8, 2.2], [z + 7.3, 1.5], [z + 7.65, 0.7], [z + 7.75, 0.1]], 0xf7f3ea);
    board(q[0], q[1] - 7.3, z + 3.6, "LA PLANCHA", 1, 0x7a5a2a, 0xf4f4ea); }

  // ---- loungers and straw umbrellas: three curved rows east of the pool, the pale beach, the south side ----
  /** Two dark loungers with pale mattresses that look along `to`, a straw umbrella between them unless `open` is false. */
  const beds = (q: P, to: P, seed: number, open = true) => {
    const n: P = [-to[1], to[0]];
    for (const e of [-0.8, 0.8]) { const x = q[0] + n[0] * e, y = q[1] + n[1] * e; box(x, y, to, 2, 0.75, z, z + 0.4, plain(0x6a4c38, hash(seed, Math.round(e * 9)) < 0.7 ? 0xcdbfa8 : 0x8a7564)); box(x - to[0] * 0.75, y - to[1] * 0.75, to, 0.5, 0.75, z + 0.4, z + 0.75, plain(0x6a4c38, 0xcdbfa8)); }
    if (open) { turn(...q, [[z, 0.1], [z + 2.3, 0.1]], 0x7a5a3c); turn(...q, [[z + 1.95, 1.55], [z + 2.15, 1.5], [z + 2.95, 0.12]], hash(seed, 3) < 0.5 ? 0xbf9c62 : 0xb08c56); }
    if (hash(seed, 4) < 0.16) person(q[0] + to[0] * 1.8 + 0.4, q[1] + to[1] * 1.8, seed);
  };
  /** Beds every `step` metres along a line, looking at `eye`. */
  const row = (l: P[], step: number, eye: P, seed: number) => walk(l, step, step / 2, (x, y, _dx, _dy, d) => { if (DECK_OK(x, y)) beds([x, y], unit([x, y], eye), seed + Math.round(d * 3)); });
  const DECK_OK = (x: number, y: number) => inside(DECK, x, y) && !inside(RIVER, x, y) && !inside(POOL, x, y) && clear(x, y, 1);
  row(at([[23427.5, 12335.5], [23436, 12332], [23444.5, 12324.5], [23448, 12315], [23448, 12306], [23445.5, 12299], [23440, 12293], [23435, 12289]]), 3.5, [23428, 12308], 860);
  row(at([[23435, 12338], [23446, 12330], [23452, 12320], [23452.5, 12307], [23449.5, 12298], [23444, 12290], [23438, 12282]]), 3.6, [23425, 12308], 900);
  row(at([[23452, 12327], [23457, 12314], [23457.5, 12302], [23454, 12293], [23447, 12283], [23440, 12276]]), 3.6, [23425, 12308], 940);
  row(at([[23458.5, 12296], [23456.5, 12286], [23450, 12277]]), 3.6, [23430, 12300], 980);
  row(at([[23398.5, 12279], [23404, 12272.5], [23413, 12270.5], [23421, 12272], [23428, 12279], [23431, 12281]]), 3.5, [23413, 12295], 1000);
  row(at([[23399, 12270.5], [23411, 12266.5], [23421, 12268.5], [23431, 12272]]), 3.7, [23415, 12295], 1040);
  // the bar with a maroon roof and painted walls south of the pool, the lifeguards' chairs
  prism(at([[23423.5, 12270], [23436.5, 12266.5], [23438, 12272], [23425, 12275.5]]), z - 0.2, z + 3.2, { wall: Wall.PATCHWORK, wc: 0xf0e4d4, rc: 0x6e4448, roof: Roof.FLAT });
  box(23432.5, 12271.5, [0.97, -0.25], 6, 3.4, z + 3.2, z + 3.5, plain(0xe9e4da, 0x7e8890));
  for (const [x, y] of [[23398.5, 12303.5], [23442.8, 12300], [23416, 12340.5]]) { for (const e of [-0.6, 0.6]) rod([x + e, y], z, [x + e, y], z + 2, 0.1, 0xf4f4f0); box(x, y, [1, 0], 1.5, 1.3, z + 2, z + 2.2, plain(0xf4f4f0)); box(x, y + 0.55, [1, 0], 1.5, 0.2, z + 2.2, z + 3.1, plain(0xd9482f)); person(x, y - 0.1, Math.round(x)); }
  s.crowd(DECK, 60, 870); s.crowd(SQUARE, 26, 871); s.crowd(TERRACE, 18, 872);

  // ---- Reef's bar: a broad mosaic ring on painted columns, over tables; in its opening a sail of four colours ----
  { const c: P = [23399.8, 12347], tiles = [0xd86f86, 0x6f8fd0, 0xe8c066, 0xd98a4a, 0x8a6fae, 0xf0e6d4, 0x5fa8a0, 0xc95a4a];
    flat(circle(c, 8.2, 24), 0xd8c3a4, 0.12);
    for (let k = 0; k < 10; k++) { const a = k * 0.628 + 0.2; for (const r of [9.4, 12.6]) { const x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r; turn(x, y, [[z - 0.3, 0.55], [z + 0.6, 0.55], [z + 0.7, 0.4], [z + 5.9, 0.45]], (k + Math.round(r)) % 2 ? 0x4f7fc4 : 0xf4f1ea, (k + Math.round(r)) % 2 ? Tex.SWIRL : Tex.FLUTES); } }
    for (let k = 0; k < 9; k++) { const a = k * 0.7, x = c[0] + Math.cos(a) * 11, y = c[1] + Math.sin(a) * 11; if (!inside(RIVER, x, y)) s.table([x, y], 0xf4f1ea, a); }
    annulus(c, 8.8, 13.4, z + 5.9, z + 6.55, 0xf1ece0, { n: 36, rc: 0xd9c9b4 });
    for (let k = 0; k < 72; k++) for (let j = 0; j < 4; j++) { const a = (k / 72) * 360, r = 9.15 + j * 1.03, q = arc(c, r, a + 0.5, a + 4.5, 1), o = arc(c, r + 0.86, a + 0.5, a + 4.5, 1); prism([o[0], o[1], q[1], q[0]], z + 6.5, z + 6.64, plain(tiles[Math.floor(hash(k, j, 880) * tiles.length)])); }
    annulus(c, 13.3, 13.95, z + 5.85, z + 6.8, 0xf8f6f0, { n: 36, neon: 0xffc9a0 }); annulus(c, 8.25, 9, z + 5.85, z + 6.8, 0xf8f6f0, { n: 30, neon: 0xff8fc0 });
    board(c[0], c[1] - 13.6, z + 6.8, "REEF'S", 1, 0x3a5a8a, 0xf8f6f0);
    for (const [from, col] of [[45, 0xe8c49a], [135, 0x3f7f80], [225, 0xc47880], [315, 0x555a90]] as const) { const a = arc(c, 7.8, from, from + 90, 4); for (let i = 0; i < 4; i++) sail([h3(c[0], c[1], 5.6), h3(a[i][0], a[i][1], 4.2), h3(a[i + 1][0], a[i + 1][1], 4.2)], col, { thick: 0.1 }); }
    turn(...c, [[z, 0.25], [z + 6.6, 0.18]], 0xf4f1ea); }

  // ---- the wild river: walls of rock along both banks, wooden bridges, a white leaf of an island, rings with people on them ----
  { let run: P[] = [], k = 0; const rim = offset(ccw(RIVER), 0.75), close = () => { if (run.length > 1) K.ledge(run, 1.05, 1.5, 3000 + k++ * 97); run = []; };
    walk([...rim, rim[0]], 1, 0, (x, y) => { if (BRIDGES.some(b => toSegment([x, y], b) < 3.2) || inside(RIVER, x, y) || inside(POOL, x, y) || (x > 23383 && x < 23397 && y > 12283 && y < 12301) || Math.hypot(x - 23399.8, y - 12347) < 8) close(); else run.push([x, y]); }); close(); }
  // boulders heaped higher here and there, as at the corners
  for (const [i, [x, y, h]] of ([[23380, 12262, 3], [23391, 12236.5, 3.4], [23459, 12256, 3], [23479, 12283, 3.4], [23466, 12316, 3], [23356, 12362, 3.6], [23371, 12330, 4.2], [23381, 12297, 4.5], [23384, 12304, 5.5]] as const).entries()) K.crag(circle([x, y], 2.8, 8), h, 890 + i, { size: 1.6 });
  for (const [i, [a, b]] of BRIDGES.entries()) {
    const u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = i ? 3.6 : 4.2;
    s.footbridge(a, b, w, i ? 0.8 : 1.3, 0xc08a48, 0x9a6a38);
    for (let t = 2; t < l; t += i ? 5 : 6.5) { const q: P = [a[0] + u[0] * t, a[1] + u[1] * t], lift = 1.1 + Math.sin((t / l) * Math.PI) * (i ? 0.8 : 1.3); const ends = [-1, 1].map((e): P => [q[0] + n[0] * e * (w / 2 + 0.15), q[1] + n[1] * e * (w / 2 + 0.15)]); for (const p of ends) rod(p, z - 0.3, p, z + lift + (i ? 1 : 2.6), 0.17, 0x9a6a38); if (!i) rod(ends[0], z + lift + 2.3, ends[1], z + lift + 2.3, 0.13, 0x9a6a38); }
  }
  { const isle = at([[23417, 12354.5], [23422, 12351.5], [23429, 12350.5], [23426, 12354.5], [23421, 12357]]); prism(offset(isle, 0.6), z - 0.2, z + 0.5, { roof: Roof.PLAIN, wall: Wall.STONE, wc: 0xb87d52, rc: 0xc98f62 }); flat(isle, 0xf2eee4, 0.62); }
  walk(STREAM, 9, 4, (x, y, _dx, _dy, d) => { const k = Math.round(d), px = x + (hash(k, 881) - 0.5) * 2.4, py = y + (hash(k, 882) - 0.5) * 2.4; if (!inside(RIVER, px, py) || !clear(px, py, 1)) return; const c = hash(k, 883) < 0.6 ? 0x2f8fd0 : 0xf0c33c; turn(px, py, [[z, 0.85], [z + 0.34, 0.8]], c); turn(px, py, [[z + 0.34, 0.36], [z + 0.9, 0.24]], 0xc88a62); turn(px, py, [[z + 0.9, 0.24], [z + 1.2, 0.14]], 0x4a3428); });
  // the stacks of blue double rings waiting where one gets on, east of the rocks
  flat(at([[23425, 12335], [23436, 12334], [23440, 12337], [23431, 12340], [23425, 12340]]), 0xe4cfae, 0.1);
  for (let i = 0; i < 9; i++) { const x = 23427 + (i % 5) * 2.2 + (i > 4 ? 1.1 : 0), y = 12336 + (i > 4 ? 2 : 0), n = 2 + (i % 3); for (let k = 0; k < n; k++) turn(x, y, [[z + k * 0.45, 0.95], [z + k * 0.45 + 0.36, 0.95]], i === 3 ? 0xf0c33c : k % 2 ? 0x2a7fc4 : 0x3f9ede); }

  // ---- the blue pools: the splash disc in the middle one, the three-leaf island with its orange figure and jets ----
  { const c: P = [23395, 12413.5];
    flat(circle(c, 6.3, 24), 0x8b97b4, 0.12); annulus(c, 6.3, 6.9, z - 0.1, z + 0.22, 0xf4f1ea);
    for (let k = 0; k < 6; k++) { const a = k * 1.047; turn(c[0] + Math.cos(a) * 3.6, c[1] + Math.sin(a) * 3.6, [[z, 0.16], [z + 1.3, 0.2], [z + 1.55, 0.06]], 0xe2f7fb); }
    prism(CLOVER, z - 0.1, z + 0.3, plain(0xc99a74, 0xcfa586)); for (const e of thick([...CLOVER, CLOVER[0]], 0.6, true)) flat(e, 0xf4f1ea, 0.42);
    for (const [i, [x, y]] of ([[23415.5, 12398], [23422, 12398], [23417, 12406.5]] as const).entries()) { flat(circle([x, y], 2.6, 12), 0xb4724e, 0.36); turn(x, y, [[z, 0.22], [z + 1.6, 0.18]], 0xd9a05a); turn(x, y, [[z + 1.6, 0.5], [z + 2.1, 0.9], [z + 2.35, 0.1]], [0xe8742f, 0xf0c33c, 0x2f9fae][i]); }
    turn(23417, 12401, [[z + 0.3, 1.1], [z + 1.2, 0.8], [z + 2.4, 0.45], [z + 3.3, 0.7], [z + 3.7, 0.2]], 0xe8862f, Tex.SWIRL);
    for (const [x, y] of [[23384.5, 12410], [23410.5, 12421], [23432, 12389]]) palm([x, y], 7.5, Math.round(x), 2.5); }
  for (const [i, [x, y]] of ([[23428.6, 12414], [23430.6, 12410.5], [23432.6, 12407], [23434.6, 12403.5], [23436.4, 12400], [23437.5, 12396], [23436, 12391.5]] as const).entries()) beds([x, y], unit([x, y], [23418, 12402]), 1100 + i, i % 3 === 0);
  for (const [i, [x, y]] of ([[23383, 12420.5], [23381.5, 12408.5], [23390, 12428], [23396, 12425.5], [23402, 12422.8]] as const).entries()) beds([x, y], unit([x, y], [23396, 12412]), 1120 + i, false);
  walk(at([[23385, 12438.5], [23412, 12427], [23417, 12424]]), 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.06, 0.5, z - 0.3, z + 1.3, plain(0xf4f1ea, 0xe9e2d4)));

  // ---- the long house: two wings under green lawn roofs, between them the white palace front with its two gabled pavilions ----
  const white = { wall: Wall.PALACE, wc: 0xf1ece0, floor: 3.6 };
  for (const [s0, s1] of [[0, 28], [28, 58], [58, 84]]) prism(block(s0, s1, 0, 26.3), z - 0.5, z + 10.6, { ...white, roof: Roof.FLAT, rc: 0x45775a });
  for (const s0 of [20, 64]) box(...house(s0, 13), V, 26, 0.3, z + 10.6, z + 10.75, plain(0x8fb08a));
  prism(block(25, 59, 12, 27), z, z + 17.4, { ...white, roof: Roof.FLAT, rc: 0xe6e2da });
  for (const [s0, s1] of [[23.5, 31], [53, 60.5]]) {
    prism(block(s0, s1, 14, 28.5), z, z + 20, { ...white, roof: Roof.FLAT, rc: 0xe6e2da });
    prism(block(s0 - 0.5, s1 + 0.5, 13.5, 29), z + 19.4, z + 20.4, plain(0xf8f4ea, 0xece8de));
    prism(block(s0 + 0.6, s1 - 0.6, 15, 28.4), z + 20.4, z + 21, { roof: Roof.HIP, slope: 0.75, wc: 0xf4f0e6, rc: 0xece6da });
    for (const t of [28.9, 14]) for (const f of [s0 + 0.4, s1 - 0.4]) turn(...house(f, t), [[z + 20.4, 0.45], [z + 21.4, 0.3], [z + 22.4, 0.08]], 0xf4f0e6);
  }
  // five bays of columns before the upper floor, the cornice over them, three little roofed windows on the parapet
  for (let k = 0; k <= 5; k++) { const q = house(31.5 + k * 4.2, 27.7); turn(...q, [[z + 6.5, 0.6], [z + 7.4, 0.6], [z + 7.5, 0.42], [z + 15.5, 0.36], [z + 15.9, 0.62]], 0xf8f4ea, Tex.FLUTES); }
  box(...house(42, 27.5), U, 22.4, 1.6, z + 15.9, z + 16.8, plain(0xf8f4ea, 0xece8de, { neon: 0xffd8a0 }));
  for (const f of [35.5, 42, 48.5]) { const q = house(f, 25.5); box(...q, U, 3.4, 2.6, z + 17.4, z + 19.2, { wall: Wall.PALACE, wc: 0xf4f0e6, floor: 1.8, roof: Roof.HIP, slope: 0.8, rc: 0xece6da }); }
  for (const [f, t, w, d] of [[33, 17, 4, 3], [38, 19, 2.4, 2], [44, 16.5, 5, 3.4], [50, 18.5, 3, 2.4], [62, 20, 4, 6], [20, 18, 4, 5]] as const) box(...house(f, t), U, w, d, z + (f > 24 && f < 60 ? 17.4 : 10.6), z + (f > 24 && f < 60 ? 19 : 12.4), plain(0xc3c8ca, 0xdfe2e0));
  for (const f of [34, 46.5, 63]) turn(...house(f, f > 60 ? 23 : 22.5), [[z + (f > 60 ? 10.6 : 17.4), 0.9], [z + (f > 60 ? 11.8 : 18.6), 0.8], [z + (f > 60 ? 12.4 : 19.2), 0.2]], 0xf4f1ea);
  // the flat terrace house in front, an arcade all along it, and the two rows of white pergolas with plants before it
  for (const [s0, s1] of [[27, 40], [40, 53]]) prism(block(s0, s1, 27, 45), z - 0.5, z + 6.4, { wall: Wall.PALACE, wc: 0xf1ece0, floor: 6.4, roof: Roof.FLAT, rc: 0xd9d0c4 });
  for (const t of [48.2, 52.4]) {
    for (let f = 27; f < 55; f += 3.4) { const q = house(f, t); rod(q, z, q, z + 3.1, 0.16, 0xf8f4ea); }
    box(...house(40.5, t), U, 28, 1.7, z + 3, z + 3.2, { roof: Roof.VINE, wc: 0xf4f0e6, rc: 0x5b9f2b }); box(...house(40.5, t + 0.9), U, 28, 0.25, z + 3.1, z + 3.4, plain(0xf8f4ea)); box(...house(40.5, t - 0.9), U, 28, 0.25, z + 3.1, z + 3.4, plain(0xf8f4ea));
  }
  for (let f = 29; f < 55; f += 5.2) { const q = house(f, 50.3); box(...q, U, 1.2, 1.2, z, z + 0.7, plain(0xcbb6a0)); tree(q, 1, "bush", Math.round(f * 11)); }
  // the colonnade at the south end, the low brown-roofed annex and the white shed at the north end
  K.colonnade([house(-1.6, 1), house(-1.6, 25)], 5.6, { gap: 3.6, r: 0.4, deep: 1.8, c: 0xf6f1e6, roof: 0xece6da });
  s.rooms([house(-0.1, 1), house(-0.1, 26)], z + 3.6, 2, 3.6, 3.2, 0.4);
  prism(ccw(at([[23350.5, 12486], [23358, 12482.5], [23365.5, 12497.5], [23358, 12501.5]])), z - 0.3, z + 6, { wall: Wall.PALACE, wc: 0xede6d8, floor: 3, roof: Roof.FLAT, rc: 0x9a8272 });
  prism(ccw(at([[23339.5, 12479], [23343, 12477], [23350, 12489], [23346.5, 12491]])), z - 0.3, z + 4, plain(0xf1ece0, 0xf4f1ea));

  // ---- the wave surfer: two sloping sheets of water in blue padding, a curved stand with a canvas roof behind ----
  for (const x of [23357.7, 23365.3]) {
    const y0 = 12373.5, y1 = 12385, high = (y: number) => 0.7 + ((y1 - y) / (y1 - y0)) ** 2 * 1.9;
    prism(at([[x - 3.6, y0 - 0.8], [x + 3.6, y0 - 0.8], [x + 3.6, y0], [x - 3.6, y0]]), z - 0.2, z + 3.2, plain(0x1c3f7a, 0x2a56a0));
    for (let k = 0; k < 5; k++) { const a = y0 + ((y1 - y0) * k) / 5, b = y0 + ((y1 - y0) * (k + 1)) / 5; sail([h3(x - 2.9, a, high(a)), h3(x + 2.9, a, high(a)), h3(x + 2.9, b, high(b)), h3(x - 2.9, b, high(b))], k < 2 ? 0xbfe4ee : k < 4 ? 0x9fd6e8 : 0xe6f4f6, { thick: high(a) }); for (const e of [-3.25, 3.25]) box(x + e, (a + b) / 2, [0, 1], (y1 - y0) / 5 + 0.05, 0.75, z, z + high(a) + 0.35, plain(0x2456a8, 0x2f6ac0)); }
    box(x, y1 + 0.6, [1, 0], 6.4, 1.2, z, z + 0.9, plain(0x2456a8, 0x2f6ac0));
  }
  person(23357, 12379, 884); person(23366, 12381, 885);
  prism(at([[23353.5, 12386.5], [23369.5, 12386.5], [23369.5, 12392], [23353.5, 12392]]), z + 3.7, z + 4, plain(0x9a7a66, 0xa8887a));
  for (const x of [23354, 23359, 23364, 23369]) for (const y of [12387, 12391.6]) rod([x, y], z, [x, y], z + 3.8, 0.14, 0x8a6a52);
  for (let k = 0; k < 5; k++) annulus([23362, 12377], 15.5 + k * 2.1, 17.6 + k * 2.1, z - 0.2, z + 0.5 + k * 0.62, k % 2 ? 0xc8b9a2 : 0xd9ccb4, { n: 10, from: 64, to: 116 });
  annulus([23362, 12377], 21.6, 26.6, z + 6.1, z + 6.4, 0xdcc3a0, { n: 10, from: 66, to: 114 }); for (let a = 68; a <= 112; a += 11) for (const r of [22, 26]) { const q = arc([23362, 12377], r, a, a, 1)[0]; rod(q, z + 2, q, z + 6.2, 0.13, 0xf4f1ea); }

  // ---- the funnel of the Magicone: a great gold cone lying open at both ends on a pale steel lattice, the raft comes in from the side ----
  { const n: P = [23443.6, 12223.6], w: P = [23457.4, 12236.2], d = unit(n, w), side: P = [d[1], -d[0]];
    const at3 = (t: number, a: number, out = 0): P3 => { const r = 7.6 + t * 2.6 + out, c = 8.4 + t * 2.6, x = n[0] + (w[0] - n[0]) * t + side[0] * Math.cos(a) * r, y = n[1] + (w[1] - n[1]) * t + side[1] * Math.cos(a) * r; return [x, y, z + c + Math.sin(a) * r]; };
    const N = 84;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832, outer = 0.41 * Math.cos(a) + 0.84 * Math.sin(a) > 0, stripe = Math.sin(a) < -0.7 && Math.floor(i / 3) % 2 === 0;
      for (let k = 0; k < 6; k++) bar(at3(k / 6, a), at3((k + 1) / 6, a + (stripe ? 0.05 : 0)), 0.52, outer ? (k % 2 ? 0xc99355 : 0xd4a266) : stripe ? 0xf2dca4 : Math.cos(a) > 0.5 ? 0xb8801f : 0xd9a22e);
      const b = ((i + 1) / N) * 6.2832; for (const t of [0, 1]) bar(at3(t, a, 0.2), at3(t, b, 0.2), 0.62, 0xd9a628, i % 2 ? 0xffb830 : undefined);
    }
    const M = 24;
    for (let i = 0; i < M; i++) {
      const a = (i / M) * 6.2832, b = ((i + 1) / M) * 6.2832;
      for (const t of [0.04, 0.35, 0.66, 0.96]) { bar(at3(t, a, 1.3), at3(t, b, 1.3), 0.13, 0xc9d8e2); bar(at3(t, a, 1.3), at3(t, a, 0.3), 0.1, 0xb6c8d6); }
      bar(at3(0.04, a, 1.3), at3(0.96, a, 1.3), 0.11, 0xc9d8e2); if (i % 2) bar(at3(0.04, a, 1.3), at3(0.35, b, 1.3), 0.08, 0xb6c8d6); else bar(at3(0.66, a, 1.3), at3(0.96, b, 1.3), 0.08, 0xb6c8d6);
    }
    for (const t of [0.04, 0.35, 0.66, 0.96]) for (const a of [3.5, 4.1, 5.3, 5.9]) { const p = at3(t, a, 1.3); bar([p[0], p[1], z], p, 0.28, 0xa8bccb); }
    // the lip the raft slides off, into the splash pool
    const low = at3(0, 4.7124), tip: P = [n[0] - d[0] * 5.5, n[1] - d[1] * 5.5];
    sail([[low[0] + side[0] * 3, low[1] + side[1] * 3, low[2] + 0.3], [low[0] - side[0] * 3, low[1] - side[1] * 3, low[2] + 0.3], h3(tip[0] - side[0] * 2.4, tip[1] - side[1] * 2.4, 0.25), h3(tip[0] + side[0] * 2.4, tip[1] + side[1] * 2.4, 0.25)], 0xe0ac3a, { thick: 0.3 });
    for (const e of [-1, 1]) bar([low[0] + side[0] * 3 * e, low[1] + side[1] * 3 * e, low[2] + 0.8], h3(tip[0] + side[0] * 2.4 * e, tip[1] + side[1] * 2.4 * e, 0.7), 0.45, 0xd9a628);
    turn(n[0] - d[0] * 7.5, n[1] - d[1] * 7.5, [[z, 1.3], [z + 0.5, 1.25]], 0xf0c33c); }

  // ---- the slide tower: a forest of blue-grey steel, its decks and white roofs, the pale service sheds below by the road ----
  const STEEL = 0x8ba2b8, lattice = (x0: number, x1: number, y0: number, y1: number, nx: number, ny: number, h: (i: number, j: number) => number) => {
    const q = (i: number, j: number): P => [x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny];
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      const p = q(i, j), t = h(i, j); bar([p[0], p[1], z], h3(p[0], p[1], t), 0.34, STEEL);
      for (const [di, dj] of [[1, 0], [0, 1]]) { if (i + di > nx || j + dj > ny) continue; const r = q(i + di, j + dj), top = Math.min(t, h(i + di, j + dj)); for (let f = 4.5, k = 0; f <= top; f += 4.5, k++) { rod(p, z + f, r, z + f, 0.1, 0xaebfcc); rod(p, z + f - 4.5, r, z + f, 0.07, 0xaebfcc); } }
    }
  };
  lattice(23490, 23508, 12213, 12226, 3, 2, i => (i < 2 ? 19.5 : 17.5));
  lattice(23466, 23484, 12205, 12219, 3, 2, (i, j) => 10 + i * 1.6 + j);
  for (const [x0, x1, y0, y1, h] of [[23490, 23498.5, 12215, 12226, 19.5], [23500, 23508, 12217, 12227, 17.5], [23490, 23508, 12213, 12225, 12]]) {
    prism(at([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), z + h - 0.35, z + h, plain(0x9aa6ae, 0xc9bca4));
    s.rail(at([[x0, y0], [x1, y0]]), 0xf4f4f0, 0.05); for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) rod([x, y], z + h, [x, y], z + h + 1.3, 0.09, 0xf4f4f0); rod([x0, y0], z + h + 1.3, [x1, y0], z + h + 1.3, 0.07, 0xf4f4f0);
  }
  for (const [x, y, h] of [[23494.2, 12220, 23], [23504, 12223, 21]]) { for (const e of [-2.6, 2.6]) for (const f of [-2.8, 2.8]) rod([x + e, y + f], z + h - 3.5, [x + e, y + f], z + h, 0.14, 0xdfe3e4);     prism(at([[x - 3.2, y - 3.6], [x + 3.2, y - 3.6], [x + 3.2, y + 3.6], [x - 3.2, y + 3.6]]), z + h, z + h + 0.35, { roof: Roof.HIP, slope: 0.1, wc: 0xf4f2ec, rc: 0xd9d2c2 }); }
  person(23492, 12216, 886); person(23496, 12215.6, 887); person(23503, 12217.6, 888);
  // the stair up the tower's back
  for (let k = 0; k < 16; k++) box(23509.5, 12212 + (k % 8 < 8 ? (Math.floor(k / 8) % 2 ? 7 - (k % 8) : k % 8) * 1.5 : 0), [0, 1], 1.6, 2.2, z + k * 1.2, z + k * 1.2 + 0.4, plain(0x9aa6ae, 0xc3c8ca));
  lattice(23508.6, 23510.6, 12212, 12223, 1, 2, () => 19.5);
  // the white sheds with the pumps, between the tower and the road
  prism(at([[23486, 12206], [23497, 12206], [23497, 12213], [23486, 12213]]), z - 0.3, z + 3.2, plain(0xd9d6ce, 0xeef0ee));
  prism(at([[23492, 12199.5], [23511.5, 12199], [23511.5, 12210], [23492, 12210]]), z - 0.3, z + 4.2, plain(0xf0ede6, 0xfbfaf6));
  s.plant(at([[23492, 12199.5], [23511.5, 12199], [23511.5, 12210], [23492, 12210]]), z + 4.2, 3, 889);
  // east of the lanes a long low house, the row of little roofed bays on it
  prism(at([[23514, 12232], [23521.6, 12232], [23521.6, 12272], [23513, 12272]]), z - 0.3, z + 3.4, { wall: Wall.PALACE, wc: 0xeee7d8, floor: 3.4, roof: Roof.FLAT, rc: 0xb9ab9a });
  for (let y = 12235; y < 12270; y += 4.4) box(23517.4, y, [1, 0], 6.6, 2.8, z + 3.4, z + 4.3, { roof: Roof.HIP, slope: 0.3, wc: 0xf1ece0, rc: 0xeae3d4 });

  // ---- the coils and troughs of the tower: (x, y) as the satellite shows them, brought down for their height ----
  const down = (l: number[][]): P3[] => l.map(([x, y, h]) => [x + h * 0.06, y - h * 0.3, h] as P3), GOLD = [0xe4b84c, 0xf0dc9a], PALE = [0xf2e6c2, 0xe9d59a], AMBER = [0xc4872e, 0xf1e8d4];
  // the two broad float troughs: the high one winds in an S to the south-west, the low one loops out over the road
  K.flume(down([[23492, 12231, 19.5], [23494.5, 12220, 18.6], [23489, 12209.5, 17], [23482.6, 12209, 16], [23478, 12214, 15.4], [23474, 12222, 14.8], [23469, 12230, 13.8], [23463.5, 12230, 12.8], [23459.5, 12225, 11.8], [23457, 12215, 10.5], [23453, 12206, 9], [23447, 12204, 7.4], [23443.5, 12209, 6], [23445.5, 12214.5, 4.8], [23451, 12216.5, 3.6], [23455, 12212, 2.4], [23448, 12208, 1.4], [23438, 12209, 0.5]]), 3, GOLD, { each: 6, post: 9, legs: STEEL });
  K.flume(down([[23494, 12224, 17], [23490, 12214, 14.5], [23483, 12206, 13], [23481, 12200, 12], [23474, 12198, 11.2], [23467, 12200, 10.4], [23461, 12205, 9.4], [23459.5, 12209.5, 8.8], [23466, 12211, 8], [23475, 12212, 7], [23478, 12207, 6], [23470, 12203, 5], [23458, 12202, 3.6], [23448, 12204, 2], [23440, 12210, 0.5]]), 2.8, PALE, { each: 7, post: 9, legs: STEEL });
  // the closed tube in brown and white: a turn and a half beside the tower, then into the funnel's side
  { const coil = s.coil([23483.3, 12232], 6.2, 0, 1.45, 19.5, 15.5); K.flume([[23492.5, 12223, 19.6], [23490, 12227, 19.6], ...coil.map(([x, y, h]) => [x + h * 0.06, y - h * 0.3, h] as P3), [23474, 12225, 14.8], [23468, 12223.5, 13.8], [23461.5, 12227.5, 12.6]], 2.7, AMBER, { tube: true, each: 3, post: 7, legs: STEEL, smooth: 3 }); }
  // the three rings of yellow tube east of the tower, which drop into the single lanes
  for (const [i, [r, h0, h1]] of ([[7, 18, 14.5], [5.6, 16, 12.5], [4.3, 14, 11]] as const).entries()) { const c = s.coil([23514.3, 12227], r, 180, -1.1, h0, h1); K.flume([[23506, 12219 + i, h0 + 0.5], ...c], 1.5, i % 2 ? PALE : GOLD, { tube: true, each: 5, post: 9, legs: STEEL, smooth: 2 }); }
  // the thin yellow body slide: down from the deck into a ring over the garden
  K.flume([[23492, 12224, 12], [23489, 12235, 8], ...s.coil([23483.5, 12241], 6, 0, -1.25, 6, 2), [23491, 12244, 1], [23496, 12252, 0.6]], 1.2, [0xf0c33c], { tube: true, post: 7, legs: 0xd9dcdb, smooth: 2 });

  // ---- the long racing lanes: from the tower they drop to the north and run out flat, yellow and white in turn ----
  /** One trough along x, its height given at some y's; `wave`: humps on the way down. */
  const lane = (x: number, w: number, profile: [number, number][], tones: number[], seed: number, wave = 0) => {
    const h = (y: number) => { let i = 0; while (i < profile.length - 2 && profile[i + 1][0] < y) i++; const [a, ha] = profile[i], [b, hb] = profile[i + 1], t = Math.max(0, Math.min(1, (y - a) / (b - a))); return ha + (hb - ha) * t + (wave && ha - hb > 1 ? Math.sin(t * Math.PI * 4) * wave : 0); };
    const y0 = profile[0][0], y1 = profile.at(-1)![0], step = 1.5;
    for (let y = y0, k = 0; y < y1; y += step, k++) {
      const b = Math.min(y1, y + step), ha = h(y), hb = h(b), c = tones[Math.floor((k + seed) / 3) % tones.length];
      sail([h3(x - w / 2, y, ha), h3(x + w / 2, y, ha), h3(x + w / 2, b, hb), h3(x - w / 2, b, hb)], c, { thick: 0.3 });
      for (const e of [-w / 2, w / 2]) bar(h3(x + e, y, ha + 0.4), h3(x + e, b, hb + 0.4), 0.2, k % 6 < 3 ? 0xc98a30 : 0xe8d49a);
      if (k % 5 === 2 && ha > 1.6) { bar([x, y, z], h3(x, y, ha - 0.3), 0.3, STEEL); rod([x - w / 2, y], z + ha - 0.4, [x + w / 2, y], z + ha - 0.4, 0.12, STEEL); }
    }
    box(x, y1 + 1, [0, 1], 2, w + 0.4, z, z + 0.8, plain(0xc98a30, 0xd9a04a));
  };
  for (let i = 0; i < 4; i++) lane(23502.9 + i * 1.75, 1.6, [[12227, 12], [12236, 11], [12256, 1.6], [12262, 0.6], [12294, 0.45]], [0xe9b23c, 0xf0d888, 0xf4ead0], i, 0.55);
  lane(23500.2, 1.7, [[12226, 19.5], [12232, 18], [12252, 2], [12260, 0.55], [12295, 0.45]], [0xe4b04a, 0xf3e2a8], 1);
  lane(23497.6, 1.7, [[12225, 19.5], [12229, 17], [12244, 1.8], [12252, 0.55], [12278, 0.45]], [0xc98f3c, 0xe8c880], 0);
  box(23500, 12231, [1, 0], 8, 0.3, z + 19, z + 19.3, plain(0xf4f4f0));

  // ---- houses and huts along the west side ----
  prism(ccw(at([[23346.5, 12316], [23359, 12323.5], [23369, 12306.5], [23357, 12299]])), z - 0.3, z + 4, { wall: Wall.BALCONY, wc: 0xefe6d6, rc: 0x7e6258, floor: 3.4, roof: Roof.HIP, slope: 0.42 });
  box(23365, 12311.5, [0.5, -0.87], 16, 2.6, z + 3, z + 3.3, { roof: Roof.VINE, wc: 0xf4f1ea, rc: 0x5b9f2b }); for (const t of [-7, -2.4, 2.4, 7]) { const q: P = [23365 + 0.5 * t + 1, 12311.5 - 0.87 * t + 0.6]; rod(q, z, q, z + 3.1, 0.14, 0xf4f1ea); }
  for (const [i, [x, y, r]] of ([[23366.8, 12274, 0x9a4448], [23367, 12278, 0xa8884e], [23365.6, 12286, 0x6e5a50]] as const).entries()) box(x, y, [1, 0.1], 5, i === 2 ? 4.6 : 3.8, z, z + 2.8, { wall: Wall.PATCHWORK, wc: 0xe9dcc2, rc: r, roof: Roof.HIP, slope: 0.55 });
  prism(ccw(at([[23370, 12262], [23376, 12263.5], [23374.5, 12275], [23369, 12273.5]])), z, z + 3, { wall: Wall.PATCHWORK, wc: 0xf0e4d4, rc: 0x8a3f48, roof: Roof.HIP, slope: 0.3 });

  // ---- by the road: the gate kiosk and its steps, the hedge and the row of small trees, the lamps on the pavement ----
  box(23413.5, 12211, [1, 0], 7, 4.5, z, z + 3, { wall: Wall.PALACE, wc: 0xece6da, floor: 3, roof: Roof.HIP, slope: 0.35, rc: 0x4a5058 });
  for (let k = 0; k < 4; k++) box(23413.5, 12216 - k * 0.8, [1, 0], 6, 0.8, z, z + 0.15 + k * 0.15, plain(0xd9d0c0));
  const roadTop = (x: number) => 12204.8 - (x - 23345) * 0.034;
  hedge([[23345, roadTop(23345) + 1.4], [23408, roadTop(23408) + 1.4]], 1, 1.3, 891); hedge([[23417, roadTop(23417) + 1.4], [23442, roadTop(23442) + 1.4]], 1, 1.3, 892);
  for (let x = 23347; x < 23440; x += 4.4) if (Math.abs(x - 23413) > 6) tree([x, roadTop(x) + 2.6], 1.1, "cypress", Math.round(x), 4.2);
  for (let x = 23352; x < 23520; x += 17) lamp([x, roadTop(x) + 0.5], 7, false);

  // ---- by night: lights under the pools' rims, the gold funnel's lip, lamps round the decks ----
  for (const [i, p] of [POOL, BLUE[0], BLUE[4], PLUNGE].entries()) for (const e of thick([...p, p[0]], 0.35, true)) prism(e, z - 0.1, z + 0.09, plain(0xf3ead8, 0xf3ead8, { neon: i ? 0x4fb8ff : 0x45e0e8 }));
  for (const [i, l] of [DECK, SQUARE, TERRACE].entries()) walk([...l, l[0]], i ? 14 : 11, 3, (x, y) => lamp([x, y], 3.4));
  walk(at([[23495, 12232], [23495, 12298]]), 14, 4, (x, y) => lamp([x, y], 4));

  // ---- lamps along the walks, palms by the water, and the shrubs that fill the garden between ----
  for (const [, l] of PATHS) walk(l, 19, 6, (x, y, dx, dy) => lamp([x - dy * 2, y + dx * 2], 3.6));
  for (const [i, [x, y]] of ([[23397, 12262], [23408, 12258], [23425, 12262], [23440, 12263], [23452, 12270], [23394, 12271], [23391, 12258], [23378, 12243], [23398, 12234], [23420, 12240], [23448, 12243], [23466, 12262], [23480, 12272], [23479, 12298], [23471, 12318], [23456, 12337], [23443, 12352], [23377, 12359], [23352, 12355], [23357, 12335], [23372, 12320], [23376, 12305], [23461, 12297], [23455, 12322], [23420, 12366], [23397, 12368], [23375, 12377], [23346, 12392], [23373, 12399], [23418, 12382], [23438, 12382], [23380, 12399], [23376, 12436], [23362, 12231], [23396, 12243], [23444, 12275]] as const).entries()) palm([x, y], 6.5 + hash(i, 893) * 4.5, 4200 + i, 2.3 + hash(i, 894));
  /** Is a walk or one of the pools' rims under it? */
  const walked = (q: P) => PATHS.some(([w, l]) => l.some((p, i) => i > 0 && toSegment(q, [l[i - 1], p]) < w / 2 + 0.9));
  for (const [n, p] of WOODS.entries()) {
    const px = p.map(q => q[0]), py = p.map(q => q[1]);
    for (let y = Math.min(...py), j = 0; y < Math.max(...py); y += 2.6, j++) for (let x = Math.min(...px) + (j % 2) * 1.4; x < Math.max(...px); x += 2.8) {
      const k = Math.round(x * 19 + y * 23) + n, q: P = [x + (hash(k, 901) - 0.5) * 2, y + (hash(k, 902) - 0.5) * 2], v = hash(k, 903);
      if (!inside(p, ...q) || bare(...q) || walked(q) || !clear(q[0], q[1], 0.5)) continue;
      if (v < 0.17) palm(q, 6 + hash(k, 904) * 5, k, 2.2 + hash(k, 905) * 0.6); else tree(q, 1.5 + hash(k, 906) * 0.9, v < 0.34 ? "pine" : "leaf", k, v < 0.34 ? 4.2 + hash(k, 907) * 2 : 3.2 + hash(k, 907) * 1.6);
    }
  }
  const xs = ZONES.infinity.map(q => q[0]), ys = ZONES.infinity.map(q => q[1]);
  for (let y = Math.min(...ys), j = 0; y < Math.max(...ys); y += 3.3, j++) for (let x = Math.min(...xs) + (j % 2) * 1.7; x < Math.max(...xs); x += 3.4) {
    const k = Math.round(x * 17 + y * 31), q: P = [x + (hash(k, 895) - 0.5) * 2.2, y + (hash(k, 896) - 0.5) * 2.2], v = hash(k, 897);
    if (v > 0.66 || !inside(ZONES.infinity, ...q) || bare(...q) || classAt(...q) !== C.LAWN || !clear(q[0], q[1], 1.1)) continue;
    if (v < 0.05) palm(q, 4.5 + hash(k, 898) * 4, k, 2.1); else if (v < 0.09) turn(...q, [[z, 0.9 + hash(k, 899)], [z + 0.5, 0.9], [z + 0.9, 0.3]], ROCK[k % ROCK.length], Tex.STONE); else tree(q, 0.7 + hash(k, 900) * 0.9, "bush", k);
  }
}

export const infinity: Resort = {
  name: "infinity", zone: ZONES.infinity,
  // (the last: the neighbour's little teal pool for children, whose western end lies on this side of the border)
  pools: [{ p: POOL, rim: 0.8 }, ...BLUE.map(p => ({ p, c: C.COBALT, rim: 0.55 })), { p: PLUNGE, rim: 0.6 }, { p: at([[23390, 12456], [23393, 12462], [23397, 12465], [23401, 12463], [23403, 12458], [23401, 12452], [23396, 12451], [23392, 12452]]), c: C.AZURE, bathers: false }],
  ground({ paint, way }) {
    paint(ZONES.infinity, C.LAWN);
    for (const [w, l] of PATHS) way(l, w, C.PATH);
    paint(DECK, C.KORDON);
    for (const r of [3, 8.5, 14]) way(offset(POOL, r).slice(1, 9), 1.3, C.PATH);
    paint(BEACH, C.GRAVEL);
    paint(TERRACE, C.PAVE);
    paint(RIVER, C.SPRING);
    paint(at([[23348, 12370], [23373, 12370], [23374, 12408], [23350, 12409]]), C.PAVE);   // the wave surfer's floor
    paint(at([[23409, 12205], [23427, 12205], [23427, 12218], [23432, 12225], [23440, 12231], [23432, 12236], [23414, 12231], [23405, 12227], [23411, 12217]]), C.PATH);
    paint(at([[23432, 12207], [23512, 12205], [23512, 12234], [23486, 12236], [23470, 12222], [23444, 12234]]), C.GRAVEL);   // under the funnel and the tower
    paint(at([[23494, 12230], [23513, 12230], [23513, 12300], [23494, 12298]]), C.PAVE);   // beside the lanes
    paint(at([[23345, 12197], [23522, 12194], [23522, 12199], [23345, 12205]]), C.ASPHALT, () => true);
    way([[23345, 12205.3], [23522, 12199.3]], 0.7, C.FENCE);
  },
  shapes: draw,
  tree(x, y, _r, k) { return bare(x, y) ? null : k < 0.3 ? "palm" : k < 0.45 ? "pine" : "leaf"; },
};
