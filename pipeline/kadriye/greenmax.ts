// Green Max Hotel, Kadriye: the white hotel of 1994 whose two wings open to the sea and step down in red-roofed terraces, each step with its
// pair of little red-capped chimneys; the round red porch behind it, the restaurant under its small pyramid roofs, the long red hall and the
// glass-roofed indoor pool; the court-shaped house with terracotta roofs; tennis courts; the free-form pool with the blue octopus, the white
// amphitheatre, the round pool with its flumes; lawns, palms, the beach with its blue shade roofs.
// Measured on the satellite pictures of autumn 2026 (tall things lean there by about 0.16 m east and 0.6 m north for each metre of height:
// everything stands on its foot); looks from the hotel's and tour operators' aerial, facade and night photographs.
// The white tent-roofed restaurant and the long pier that the photographs show beside it lie in the eastern neighbour's zone and are drawn
// there; the iron jetty on the western boundary is the western neighbour's and is drawn there.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f3ec, CREAM = 0xeee6d4, RED = 0xb9503e, TILE = 0xb4604c, BROWN = 0x80605c, GLASS = 0x48606f, RAIL = 0x4a5560, BLUE = 0x30566f, TERRACE = 0xc9c0b4;
const FLOOR = 3.1, WARM = [0xffd48a, 0xffcf7a, 0xe0ac62];
/** By night the white fronts are washed warm from below, the red roofs barely. */
const WASH = 0x7a5044, DUSK = 0x40140e;

/** A frame for a building set askew: `a` metres along `u` from `o`, `b` along `v`. */
const askew = (o: P, u: P, v: P) => (a: number, b: number): P => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
const box4 = (q: (a: number, b: number) => P, a0: number, a1: number, b0: number, b1: number): P[] => ccw([q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1)]);

/** The two wings, each from the middle of its sea end towards the heart of the house; `v` points out of the courtyard. */
const EAST = askew([23511.4, 10435], [-0.848, 0.53], [0.53, 0.848]), WEST = askew([23448.4, 10389.7], [-0.233, 0.972], [-0.972, -0.233]);
/** Half a wing's width, and how long one of its seven steps is. */
const HALF = 8.25, STEP = 8;
/** The middle of the house between the wings' inner ends, up to the back wall. */
const HEART = ccw([WEST(52, HALF), WEST(54, -HALF), [23459.5, 10457.7], EAST(54, HALF), [23463.6, 10477], [23428.6, 10453]]);
/** The back wall: its corner towers stand at its ends, the porch before its middle. */
const BACK = askew([23428.6, 10453], [0.826, 0.564], [0.564, -0.826]);
const PORCH: P = [23427.6, 10482.8];
/** The restaurant along the back of the east wing, and the roofs that lie on it. */
const RESTAURANT: P[] = [[23515.6, 10441.8], [23522, 10419], [23555, 10441], [23545, 10449], [23494, 10478], [23482, 10474], [23473.2, 10468.3]];
const PYRAMIDS: P[] = [[23491, 10473], [23499.5, 10480], [23544.6, 10449], [23532.5, 10431], [23520.4, 10439], [23512, 10448], [23500, 10455]];
/** The long red-roofed hall west of the west wing, and the indoor pool under glass at its sea end. */
const HALL: P[] = [[23411.5, 10398], [23431, 10396], [23429, 10443], [23411, 10443]];
const BATHS: P[] = [[23414, 10388], [23439.6, 10386], [23440.5, 10399], [23414.5, 10401]];
/** The court-shaped house in the north-west: `a` towards the south-east, `b` towards the north-east. */
const HOUSE = askew([23313.5, 10472.3], [0.52, -0.854], [0.854, 0.52]);
/** The two blocks of clay courts, two courts side by side in each, and their run. */
const RUN: P = [0.515, -0.857], BLOCKS: P[] = [[23365.7, 10407.9], [23383.4, 10378.3]];
const HARDCOURT: P[] = [[23383.6, 10353.5], [23404.6, 10367.7], [23426, 10347], [23411, 10331], [23398, 10336]];
/** The amphitheatre: the middle of its half circle, and the stage house across it. */
const ODEON: P = [23433, 10318], STAGEHOUSE: P[] = [[23420.2, 10328.2], [23440, 10300], [23445.4, 10302.1], [23425, 10331.2]];
/** The free-form pool, the children's round one with the octopus, the round lane pool under the flumes. */
const POOL: P[] = [[23485.7, 10370.3], [23491.3, 10374], [23496.7, 10376.7], [23500.7, 10379.2], [23504, 10379], [23506.7, 10376], [23509.3, 10372.7], [23513.3, 10370], [23518.7, 10368.5], [23524, 10368.3], [23528.7, 10370.3], [23532.7, 10374], [23536, 10378.7], [23538.7, 10382.3], [23543.3, 10386.7], [23548.7, 10391.3], [23555.5, 10395.9], [23556.8, 10390.7], [23552.7, 10386], [23548.7, 10381.3], [23545.3, 10376], [23543.3, 10370], [23541.3, 10361.3], [23539.3, 10354], [23536.7, 10349.3], [23533, 10347.3], [23528, 10347.7], [23523.3, 10349], [23518.7, 10352], [23513.3, 10354.7], [23508, 10355.7], [23500, 10356], [23495.3, 10357], [23492.7, 10358.7], [23489.3, 10363.3], [23486.7, 10368.3]];
const KIDS: P[] = [[23484, 10382.7], [23485.7, 10377.3], [23487.7, 10374.7], [23483, 10371.7], [23478, 10371.2], [23473, 10372.5], [23470.3, 10376], [23470, 10380], [23471.9, 10383.7], [23476.7, 10386], [23480.8, 10385.3]];
const LANES: P = [23454.2, 10286], LANEDIR: P = [0.857, 0.515];
const ROUNDPOOL: P[] = arc([0, 0], 1, 0, 345, 30).slice(0, -1).map(([x, y]): P => [LANES[0] + LANEDIR[0] * x * 13.4 - LANEDIR[1] * y * 10.6, LANES[1] + LANEDIR[1] * x * 13.4 + LANEDIR[0] * y * 10.6]);
/** The pale terrace round the free-form pool, and the paving round the lane pool. */
const DECK: P[] = [[23462, 10381], [23470, 10394], [23487, 10397], [23490, 10421], [23501, 10419], [23512, 10412], [23521, 10399], [23536, 10405], [23552, 10404], [23562, 10397], [23560.5, 10387], [23556, 10370], [23558, 10362], [23556.7, 10353], [23549, 10337], [23534, 10336], [23517, 10343], [23505, 10346], [23490, 10346], [23478, 10351], [23470, 10362], [23466, 10367], [23461.5, 10378.8]];
const APRON: P[] = [[23463, 10308.5], [23473, 10303], [23478, 10293], [23476, 10281], [23466, 10270], [23456, 10266], [23445.5, 10270], [23437, 10279], [23434, 10289], [23439, 10299], [23445, 10301], [23452, 10308]];
/** The garden square with the wooden play things, between the red-roofed house and the amphitheatre. */
const PLAY: P[] = [[23449.5, 10357], [23465.5, 10364], [23476, 10347], [23460, 10338]];
const COTTAGE: P[] = [[23446, 10370.6], [23460.8, 10376], [23465.8, 10364.8], [23452, 10357.8]];
/** The dense dark grove between the two pools' gardens. */
const GROVE: P[] = [[23474, 10322], [23481, 10332], [23492, 10326], [23505, 10330], [23520, 10324], [23529, 10315], [23539, 10309], [23535, 10299], [23519, 10298], [23505, 10300], [23494, 10297], [23482, 10301], [23470, 10312]];
/** The lawns' sea edge: west of it sand, under it the beach down to the water. */
const SHORE: P[] = [[23425.6, 10245], [23440, 10241], [23452, 10237], [23470, 10216], [23482, 10224], [23500, 10245], [23512, 10255], [23522, 10262], [23535, 10270], [23548, 10282], [23553, 10296], [23562, 10303], [23575, 10306], [23598, 10305], [23612, 10309], [23624.5, 10310.4]];
const WATER: P[] = [[23650, 10290], [23660, 10279], [23620, 10264], [23596, 10244], [23580, 10239], [23550, 10219], [23530, 10209], [23500, 10200], [23480, 10190.7], [23461, 10180]];
/** The blue shade roofs on the sand, each a line; what lies east of the zone's edge the neighbour draws. */
const SHADES: [P, P][] = [
  [[23542.8, 10255.6], [23574.8, 10273]], [[23545.8, 10251.2], [23577.2, 10268.6]], [[23578, 10277], [23584.8, 10279.8]], [[23580.8, 10271], [23588, 10274.2]],
  [[23594.8, 10292.8], [23608.4, 10299.2]], [[23595.2, 10286.4], [23611.2, 10294.2]], [[23596.8, 10280.4], [23613.6, 10289.2]],
  [[23614.8, 10297.6], [23634, 10307.6]], [[23617.2, 10292.4], [23636.4, 10302.8]],
];
/** Bare wooden frames on the sand before the roofs. */
const FRAMES: [P, P, number][] = [[[23524, 10247], [23541, 10256], 9], [[23530, 10237], [23546, 10246], 8], [[23547, 10245], [23579, 10262], 3.4], [[23494, 10216], [23508, 10224], 8], [[23597, 10276], [23614, 10285], 3.4], [[23618, 10288], [23636, 10298], 3.4]];
const CABANAS: P[] = [[23440.7, 10247.3], [23445.9, 10241.2], [23445.1, 10228.2], [23452.9, 10230], [23439.9, 10222.2], [23444.2, 10215.2], [23448.5, 10207.5], [23458.9, 10221.3], [23464.1, 10216.1], [23470.2, 10212.6]];

/** Where no crown seen from space is planted: buildings, courts, terraces, the amphitheatre. */
const CLEAR: P[][] = [
  box4(EAST, -3, 56, -10, 9), box4(WEST, -3, 56, -9, 9), HEART, RESTAURANT, HALL, BATHS, box4(HOUSE, 0, 50, 0, 49), arc(PORCH, 15, 0, 330, 11), HARDCOURT, arc(ODEON, 22.5, 0, 330, 11), STAGEHOUSE, APRON, COTTAGE, PLAY,
  ...BLOCKS.map(c => box4(askew(c, RUN, [0.857, 0.515]), -17, 17, -13, 13)), [[23463, 10381], [23485, 10397], [23497, 10397], [23497, 10346], [23478, 10351], [23466, 10367]], [[23485, 10388], [23560, 10396], [23556, 10353], [23537, 10340], [23490, 10350]],
  [[23508, 10395], [23540, 10400], [23558, 10428], [23540, 10424], [23512, 10420]], [[23390, 10494], [23446, 10501], [23440, 10514], [23398, 10518]],
  [...SHORE, ...WATER, [23450, 10200]], [[23471, 10480], [23490, 10468], [23497, 10478], [23477, 10491]],
];

/** Windows along a front that looks towards the viewer (from `a` to `b` with the open air on its right), `from` to `to` storeys over `z`; lit ones shine by night. */
function windows(s: Stage, a: P, b: P, z: number, from: number, to: number, bay: number, balcony = true) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / bay)), w = l / n;
  if (u[0] <= 0.05) return;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * w, at = (o: number): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o];
    for (let f = from; f < to; f++) {
      const y = z + f * FLOOR, lit = hash(Math.round(a[0] * 3 + i * 17), f, 5101);
      s.box(...at(0.08), u, w * 0.52, 0.16, y + 0.3, y + 2.45, plain(GLASS, GLASS, { airy: true, ...(lit < 0.45 ? { neon: WARM[Math.floor(lit * 6.6)] } : {}) }));
      if (!balcony || !f) continue;
      s.box(...at(0.5), u, w * 0.72, 1, y - 0.02, y + 0.16, plain(WHITE, WHITE, { airy: true }));
      s.box(...at(0.98), u, w * 0.72, 0.14, y + 0.16, y + 1.05, plain(RAIL, 0x8d979c, { airy: true }));
    }
  }
}

/** A red cone on a white shaft, as they stand in pairs on every step of the wings. */
function chimney(s: Stage, [x, y]: P, z: number, t: number) {
  s.box(x, y, [0.848, -0.53], 1.25, 1.25, z, t + 0.8, plain(WHITE, WHITE, { airy: true, neon: WASH }));
  s.add({ k: "lathe", x, y, prof: [[t + 0.8, 1.05], [t + 1.1, 1], [t + 3.1, 0.07]], tex: Tex.PLAIN, c: RED, seed: Math.round(x + y), neon: DUSK });
}

/** One wing: seven steps, one storey higher each towards the middle of the house. */
function wing(s: Stage, q: (a: number, b: number) => P, g: number, inner: number, seed: number) {
  const { prism, box } = s;
  for (let k = 0; k < 7; k++) {
    const t = k * STEP, h = g + (3 + k) * FLOOR, mid = t + 3.5;
    prism(box4(q, t, t + STEP + 0.05, -HALF, HALF), g - 1, h, { wc: WHITE, rc: TERRACE, neon: WASH });
    // the top storey under its red tiles, set back behind the step's terrace
    prism(box4(q, mid, t + STEP, -HALF + 0.7, HALF - 0.7), h, h + FLOOR, { roof: Roof.HIP, slope: 0.42, wc: WHITE, rc: RED, neon: DUSK });
    for (const e of [-1.45, 1.45]) chimney(s, q(mid - 0.4, e), h, h + FLOOR + 2.2);
    // a low wall between the two terraces, loungers on them
    box(...q(t + 1.7, 0), unit(q(0, 0), q(1, 0)), 3.6, 0.3, h, h + 1.2, plain(WHITE));
    for (const e of [-4.6, 4.6]) if (hash(seed + k, e, 5102) < 0.7) box(...q(t + 1.6, e), unit(q(0, 0), q(1, 0)), 1.8, 0.7, h, h + 0.45, plain(0xcfc8ba, WHITE));
    // the long front that looks towards us, and the step's end above the one below
    for (const e of [-HALF, HALF]) {
      let a = q(t, e), b = q(t + STEP, e);
      const u = unit(a, b), out = e < 0 ? -1 : 1, m = q(t, 0), nx = a[0] - m[0], ny = a[1] - m[1];
      if (u[1] * nx - u[0] * ny < 0) [a, b] = [b, a];
      if (e !== inner * HALF) continue;
      windows(s, a, b, g, 1, 3 + k, 4);
      windows(s, q(mid + 0.4, e - out * 0.7), q(t + STEP - 0.4, e - out * 0.7), h, 0, 1, 3.8, false);
      windows(s, q(t + STEP - 0.4, e - out * 0.7), q(mid + 0.4, e - out * 0.7), h, 0, 1, 3.8, false);
    }
    for (const [a, b] of [[q(t + 3.5, -HALF + 0.9), q(t + 3.5, HALF - 0.9)], [q(t + 3.5, HALF - 0.9), q(t + 3.5, -HALF + 0.9)]]) windows(s, a, b, h, 0, 1, 3.6, false);
  }
  // the sea end: bay windows under little red roofs, red half-round blinds over the ground floor
  const [a, b] = [q(0, -HALF), q(0, HALF)].sort((m, n) => m[0] - n[0]), u = unit(a, b);
  windows(s, a, b, g, 1, 3, 4);
  for (const e of [-4.4, 4.4]) {
    const c = q(-0.6, e);
    s.prism(box4(q, -1.4, 0.4, e - 2.2, e + 2.2), g + 2 * FLOOR, g + 3 * FLOOR + 0.2, { roof: Roof.HIP, slope: 0.7, wc: WHITE, rc: RED });
    box(c[0] + u[1] * 0.85, c[1] - u[0] * 0.85, u, 3, 0.14, g + 2 * FLOOR + 0.7, g + 3 * FLOOR - 0.4, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a }));
  }
  for (let k = -2; k <= 2; k++) { const c = q(-0.7, k * 3.2); s.turn(...c, [[g + 2.8, 1.35], [g + 3.3, 1.1], [g + 3.7, 0.2]], 0xc4352f); }
}

export const greenmax: Resort = {
  name: "Green Max Hotel", zone: ZONES.greenmax,
  // the pools' terraces and the ground under the house lie level
  decks: [{ p: ccw(DECK) }, { p: ccw(APRON) }, { p: [[23408, 10388], [23470, 10392], [23520, 10397], [23558, 10443], [23498, 10492], [23425, 10500], [23408, 10450]] }],
  pools: [{ p: POOL }, { p: KIDS, c: C.AZURE }, { p: ROUNDPOOL }],
  // the clay courts, and beach volleyball before the western shade roofs
  courts: [
    ...BLOCKS.flatMap(([x, y]) => [-6.6, 6.6].map(e => ({ kind: "tennis" as const, at: [x + 0.857 * e, y + 0.515 * e] as P, u: RUN, l: 33.5, w: 13.2, round: C.HARD, inner: C.CLAY, fence: 0 }))),
    { kind: "volley", at: [23557.7, 10276.3], u: [0.89, 0.45], l: 15, w: 10 },
  ],
  edges: [
    ...BLOCKS.map(c => { const q = askew(c, RUN, [0.857, 0.515]); return { l: [q(-17, -13), q(17, -13), q(17, 13), q(-17, 13), q(-17, -13)], kind: "fence" as const, h: 3, c: 0x41554a }; }),
    { l: [[23368.5, 10436], [23397.5, 10395.5], [23411, 10377]], kind: "wall", h: 1.3, c: 0xe3dac8 },
    { l: [[23428, 10512], [23446, 10498.5]], kind: "wall", h: 1.6, c: 0xe9e2d4 },
    { l: [...PLAY, PLAY[0]], kind: "fence", h: 1.2, c: 0xf0ece0 },
    { l: [[23427, 10229], [23440, 10240], [23452, 10236], [23470, 10215], [23482, 10223], [23500, 10244], [23512, 10254]], kind: "wall", h: 0.8, c: 0xd9d3c4 },
    // along the courtyard walks low clipped hedges
    { l: [[23470, 10398], [23473, 10414], [23470, 10428], [23461, 10446]], kind: "hedge", h: 0.9, w: 1.2 },
    { l: [[23491, 10408], [23488, 10421], [23481, 10430]], kind: "hedge", h: 0.9, w: 1.2 },
  ],
  lamps: [[[23466, 10384], [23490, 10396], [23502, 10417], [23522, 10398], [23552, 10403], [23560, 10390]], [[23437, 10296], [23435, 10283], [23447, 10269], [23468, 10272], [23477, 10290], [23466, 10305]], [[23432, 10346], [23447, 10357]], [[23575, 10303], [23610, 10306]], [[23547, 10339], [23556, 10360], [23562, 10384], [23556, 10400]], [[23486, 10300], [23514, 10262]], [[23553, 10322], [23566, 10298]], [[23574, 10332], [23622, 10316]], [[23466, 10390], [23478, 10399], [23492, 10416]], [[23478, 10350], [23512, 10345], [23540, 10336]], [[23402, 10501], [23440, 10508]], [[23372, 10432], [23408, 10382], [23428, 10352]], [[23421, 10276], [23421, 10256]], [[23441, 10303], [23468, 10340]]],

  ground({ paint, way, ring }) {
    // lawns down to the sand, the beach down to the water
    paint(ccw([...SHORE, [23650, 10290], [23600, 10330], [23560, 10370], [23580, 10440], [23560, 10470], [23522, 10512], [23430, 10512], [23370, 10520], [23320, 10540], [23290, 10470], [23340, 10390], [23385, 10330], [23412, 10270]]), C.MOWN);
    paint(ccw([...SHORE, ...WATER, [23450, 10200]]), C.SAND);
    // the forecourt before the porch: dark setts, a ring of pale stone round its planter
    paint([[23392, 10494], [23412, 10499], [23444, 10501], [23448, 10511.5], [23431, 10511.5], [23402, 10515.6], [23392, 10506]], C.SETTS);
    way([[23440, 10503], [23449, 10505], [23452, 10512]], 6, C.ASPHALT);
    paint(arc([23422.5, 10506.5], 4.4, 0, 340, 17), C.PLAZA); paint(arc([23422.5, 10506.5], 2.3, 0, 330, 11), C.BEDS);
    paint(box4(BACK, 6, 34, -34, -8), C.PAVERS);
    way([[23436, 10478], [23448, 10498], [23455, 10505]], 4, C.PAVERS);
    // round the court-shaped house: its drive, the terrace before its sea front, the yard inside
    way([[23330, 10500], [23316, 10480], [23312, 10468], [23326, 10442], [23336, 10431], [23352, 10428], [23368, 10437], [23386, 10455], [23390, 10480], [23398, 10496]], 4, C.PAVERS);
    paint(box4(HOUSE, 46, 53, 9, 40), C.PAVE);
    paint(box4(HOUSE, 11, 35, 11, 38), C.MOWN); way([HOUSE(12, 24.5), HOUSE(34, 24.5)], 2.4, C.PATH); way([HOUSE(23, 12), HOUSE(23, 37)], 2.4, C.PATH);
    // the gardens west of the hall and between the courts
    way([[23379, 10446], [23386, 10436], [23400, 10433], [23406, 10420], [23407, 10400], [23414, 10386], [23428, 10380]], 3, C.PATH);
    paint(box4(askew([23374.5, 10393], [0.857, 0.515], [-0.515, 0.857]), -14, 14, -1.6, 1.6), C.CONCRETE);
    paint(HARDCOURT, C.CONCRETE);
    way([[23391, 10352], [23407, 10363]], 0.25, C.LINE); way([[23400, 10340], [23418, 10353]], 0.25, C.LINE); way([[23399, 10357], [23411, 10340]], 0.25, C.LINE);
    paint([[23409.5, 10446], [23418, 10446], [23418, 10455], [23409.5, 10455]], C.TERRACE);
    // the courtyard between the wings: paved walks, lawns, the angled ponds with their stone rims, the plaza with its squares
    paint([[23447, 10391], [23461, 10391], [23470, 10394], [23487, 10397], [23490, 10421], [23501, 10419], [23508, 10428], [23464, 10455], [23458, 10460], [23446, 10449]], C.PLAZA);
    paint([[23458, 10394], [23471, 10396], [23472, 10416], [23461, 10421], [23455, 10408]], C.MOWN);
    paint([[23492, 10423], [23500, 10421], [23505, 10427], [23496, 10432]], C.MOWN);
    paint(curve([[23449, 10397], [23455, 10401], [23453, 10418], [23458, 10429], [23452, 10438], [23448, 10428]], 4), C.MOWN);
    paint(curve([[23479, 10428], [23487, 10426], [23489, 10434], [23478, 10442], [23472, 10440]], 4), C.MOWN);
    for (const p of [[[23476, 10421], [23481, 10424], [23486.5, 10418], [23482, 10412.5]], [[23477.5, 10411], [23483, 10412], [23488.5, 10403.5], [23484, 10399]], [[23463, 10437], [23468, 10443], [23474, 10437], [23470, 10432]], [[23454, 10446], [23459, 10451], [23465, 10447], [23461, 10442]]] as P[][]) { ring(p, 1.4, C.RIM); paint(p, C.POND); }
    way([[23474, 10434], [23478, 10424]], 2, C.RIM); way([[23466, 10446], [23466, 10441]], 2, C.RIM);
    for (const [q, r] of [[[23492, 10397], 4.2], [[23486, 10392], 1.4], [[23496, 10404], 2]] as [P, number][]) paint(box4(askew(q, [0.82, -0.57], [0.57, 0.82]), -r, r, -r, r), C.SLATE);
    paint(box4(askew([23458, 10460], [0.86, 0.51], [-0.51, 0.86]), -7, 7, -2, 1.4), C.PLAZA);
    // the white terrace round the free-form pool, its grey bands, the planting beds along its sea side
    paint(DECK, C.PLAZA);
    way([[23464, 10391], [23490, 10383], [23520, 10385], [23556, 10404]], 0.35, C.CONCRETE); way([[23490, 10383], [23520, 10370]], 0.35, C.CONCRETE);
    way([[23466, 10376], [23476, 10356], [23484, 10351], [23506, 10350], [23520, 10342], [23540, 10338], [23552, 10350], [23558, 10388]], 0.35, C.CONCRETE);
    paint(curve([[23498, 10412], [23504, 10406], [23503, 10396], [23510, 10391], [23524, 10391], [23532, 10400], [23528, 10405], [23520, 10399], [23510, 10399], [23508, 10405], [23503, 10414]], 4), C.BEDS);
    // the lawns round the lane pool, its paving
    paint(APRON, C.PLAZA); ring(ROUNDPOOL, 4.4, C.PAVE); for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.4; way([[LANES[0] + Math.cos(a) * 13, LANES[1] + Math.sin(a) * 11], [LANES[0] + Math.cos(a) * 19, LANES[1] + Math.sin(a) * 16.5]], 1, C.PAVE); }
    paint([[23443, 10340], [23452, 10354], [23462, 10336], [23452, 10306], [23447, 10306], [23448, 10326]], C.PATH);
    paint(PLAY, C.GARDEN);
    way([[23441, 10303], [23458, 10330], [23468, 10342]], 3, C.PATH);
    way([[23411, 10322], [23424, 10330]], 2, C.PATH);
    // the walks through the gardens down to the sand
    way([[23478, 10304], [23486, 10298], [23514, 10260], [23519, 10254]], 3.2, C.PATH);
    way([[23528, 10295], [23517, 10262], [23514, 10257]], 2.4, C.PATH);
    paint(arc([23515, 10256], 5.5, 0, 330, 11), C.PATH);
    way([[23545, 10336], [23556, 10331], [23570.4, 10333.6], [23600, 10325], [23622, 10316]], 2.8, C.PATH);
    way([[23551, 10323], [23558, 10312], [23566, 10298], [23576, 10290], [23582, 10281], [23590, 10268]], 2, C.PATH);
    way([[23607, 10319], [23610, 10311], [23613, 10303]], 1.6, C.PATH);
    // and on over the sand between the shade roofs
    for (const l of [[[23570, 10299], [23576, 10288], [23581, 10280], [23590, 10266]], [[23587.5, 10288], [23592, 10279]], [[23609.5, 10308], [23614, 10297], [23619, 10288]], [[23641, 10316], [23646, 10308]]] as P[][]) way(l, 1.4, C.CONCRETE);
    way([[23527, 10318], [23537, 10327], [23545, 10336], [23550, 10343], [23562, 10374], [23563, 10383]], 2.6, C.PATH);
    way([[23557, 10399], [23561, 10410], [23556, 10420], [23551, 10434], [23545, 10455], [23530, 10490], [23522, 10500]], 2.4, C.PATH);
    way([[23561, 10410], [23569, 10437], [23562, 10452]], 2.4, C.PATH);
    way([[23498.5, 10503.5], [23505.5, 10511], [23522, 10498]], 2, C.PATH);
    paint([[23498, 10484], [23510, 10490], [23506, 10500], [23494, 10494]], C.MOWN);
    paint(arc([23608.8, 10310.8], 3.5, 0, 330, 11), C.PLAZA); for (const c of [[23558.6, 10296.2], [23569.2, 10301.8]] as P[]) paint(arc(c, 3.4, 0, 330, 11), C.PLAZA);
    // planted rockery between the walks above the beach, the loop of the path by the cabins, boards between them
    paint([[23570, 10316], [23600, 10308], [23604, 10318], [23590, 10323], [23576, 10327]], C.BEDS); paint([[23613, 10312], [23626, 10311.5], [23616, 10316]], C.BEDS);
    paint(curve([[23470, 10316], [23478, 10324], [23476, 10334], [23468, 10330], [23466, 10321]], 4), C.RUBBLE);
    ring(curve([[23421, 10252], [23428, 10251], [23436, 10245], [23438, 10238], [23431, 10233], [23424, 10240]], 4), 2.6, C.PATH);
    way([[23404.7, 10280], [23418.6, 10254], [23426, 10240]], 2.6, C.PATH);
    for (const l of [[[23432, 10232], [23446, 10208]], [[23444, 10236], [23462, 10209]], [[23436, 10218], [23458, 10232]]] as P[][]) way(l, 1, C.WOOD);
  },

  shapes(s) {
    const { prism, box, turn, rod, bush, palm, crowd, canopy, parasol, lounger, footbridge, seats, cabin, rail, boulder, heightAt, coach, car, on } = s;
    const G = (q: P) => heightAt(...q), own = (q: P) => inside(ZONES.greenmax, ...q);

    // ---- the hotel: two stepped wings, the heart between them with its atrium front, towers at the back corners, the porch behind
    const g = G([23452, 10446]);
    wing(s, EAST, g, -1, 5110); wing(s, WEST, g, 1, 5120);
    const top = g + 10 * FLOOR;
    prism(HEART, g - 1, top, { wc: WHITE, rc: 0xe6e0d6, neon: WASH });
    s.plant(HEART, top, 9, 5103);
    // on its roof the curved parapet of the top suite and two low rooms
    for (let k = 0; k < 9; k++) { const t = k / 8, q: P = [23439 + 18.5 * t, 10462.5 + 8 * t + Math.sin(t * Math.PI * 2) * 1.6]; box(...q, unit([23439, 10462.5], [23457.5, 10470.5]), 2.5, 0.7, top, top + 1.5, plain(WHITE, WHITE, { neon: WASH })); }
    for (const [x, y, len] of [[23434.5, 10446.5, 5], [23460.5, 10464.5, 4]]) box(x, y, [0.826, 0.564], len, 3.6, top, top + 2.6, plain(WHITE, 0xd9d4cc, { neon: WASH }));
    for (const [a, b] of [[WEST(56, -HALF + 0.4), [23446.6, 10450]], [[23459.5, 10457.7], EAST(56, -HALF + 0.4)]] as [P, P][]) windows(s, a, b, g, 1, 10, 3.4);
    { // the atrium's front: a white column with three strips of glass from the ground to its rounded cap, the name's red shield on it
      const q = askew([23453, 10453.9], [0.861, 0.509], [0.509, -0.861]), u: P = [0.861, 0.509];
      prism(box4(q, -6, 6, -2, 2.2), g - 1, top + 3, { wc: WHITE, rc: WHITE, neon: 0x8a5048 });
      for (const a of [-3.4, 0, 3.4]) {
        box(...q(a, 2.28), u, 1.9, 0.16, g + 1, top - 0.6, plain(0x55748a, 0x55748a, { airy: true, neon: 0xc8885a }));
        for (const e of [-1.25, 1.25]) box(...q(a + e, 2.45), u, 0.3, 0.3, g + 1, top + 0.4, plain(WHITE, WHITE, { airy: true, neon: 0xfff2e0 }));
        for (let f = 1; f < 10; f++) box(...q(a, 2.42), u, 1.9, 0.12, g + f * FLOOR, g + f * FLOOR + 0.18, plain(0xd9dcdb, 0xd9dcdb, { airy: true }));
      }
      for (const [w, z0, z1] of [[10.4, 3, 4.2], [8.4, 4.2, 5.2], [5.4, 5.2, 5.9]]) prism(box4(q, -w / 2, w / 2, -1.4, 2.4), top + z0, top + z1, { wc: WHITE, rc: WHITE, neon: 0xffc9a8 });
      box(...q(0, 2.55), u, 3.4, 0.14, top + 1.1, top + 2.7, plain(0xb02a2e, 0xb02a2e, { airy: true, neon: 0xff5048 }));
    }
    for (const c of [BACK(3.3, 3.3), BACK(39, 3.3)]) {
      const q = askew(c, [0.826, 0.564], [0.564, -0.826]);
      prism(box4(q, -3.3, 3.3, -3.3, 3.3), g - 1, g + 34, { wc: WHITE, rc: WHITE, neon: WASH });
      for (const e of [-1.5, 1.5]) box(...q(e, 3.4), [0.826, 0.564], 1.1, 0.14, g + 31.4, g + 33, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a }));
      prism(box4(q, -3.4, 3.4, -3.4, 3.4), g + 34, g + 34.5, { roof: Roof.HIP, slope: 1.75, wc: RED, rc: RED, neon: DUSK });
      turn(...c, [[g + 40.8, 0.22], [g + 43, 0.06]], 0x8a3428);
    }
    // the back wall's parapet with its pointed merlons
    for (let k = 1; k < 9; k++) if (k !== 4) chimney(s, BACK(6 + k * 3.4, 1.2), top, top + 1.6);
    // red tiled eaves over the ground floor's fronts
    for (const [q, e] of [[EAST, -1], [WEST, 1]] as const) prism(box4(q, 0.6, 52, e * HALF, e * (HALF + 2.4)), g + 3.6, g + 3.75, { roof: Roof.HIP, slope: 0.35, wc: RED, rc: RED });
    for (const [q, e] of [[EAST, -1], [WEST, 1]] as const) for (let k = 0; k < 13; k++) { const c = q(1.5 + k * 4, e * (HALF + 2.2)); rod(c, g, c, g + 3.6, 0.09, WHITE); box(...q(3.5 + k * 4, e * (HALF + 0.1)), unit(q(0, 0), q(1, 0)), 2.8, 0.14, g + 0.4, g + 2.9, plain(GLASS, GLASS, { airy: true, neon: 0xffcf7a })); }
    { // the porch: an eight-sided house of two floors under a wide red roof with a lantern, tied to the back wall
      const oct = arc(PORCH, 13.6, 56.5, 371.5, 7), z = G(PORCH);
      prism(box4(BACK, 9, 33, -18, 0.5), g - 1, g + 6.4, { wall: Wall.PALACE, wc: WHITE, rc: 0xd9d4cc, floor: 3.2 });
      prism(oct, z - 1, z + 8, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.34, wc: WHITE, rc: TILE, floor: 4, neon: DUSK });
      turn(...PORCH, [[z + 12, 2.1], [z + 14.4, 2.1]], WHITE); turn(...PORCH, [[z + 14.4, 2.7], [z + 14.8, 2.6], [z + 18.4, 0.1]], RED);
      for (let k = -2; k <= 2; k++) { const c: P = [PORCH[0] + k * 3.4 - 2, PORCH[1] + 14.6 + k * 2.3]; rod(c, z, c, z + 3.4, 0.2, WHITE); }
      prism(box4(askew([PORCH[0] - 5.5, PORCH[1] + 11.5], [0.826, 0.564], [-0.564, 0.826]), -6, 6, -1, 4.5), z + 3.4, z + 3.8, { roof: Roof.HIP, slope: 0.3, wc: TILE, rc: TILE, airy: true });
    }

    // ---- the restaurant behind the east wing: brown flat roofs and a field of small pyramids, a slatted awning, the pergola, the pavilion
    const r = G([23530, 10440]);
    prism(ccw(RESTAURANT), r - 1, r + 5.6, { wall: Wall.SCHOOL, wc: WHITE, rc: BROWN, floor: 2.9 });
    { const q = askew([23491, 10473], [0.848, -0.53], [0.53, 0.848]);
      for (let a = 0; a < 66; a += 5.9) for (let b = -30; b < 12; b += 5.9) { const c = q(a, b); if (!inside(PYRAMIDS, ...c) || inside(box4(EAST, -2, 58, -9, 9.6), ...c)) continue; prism(box4(q, a - 2.4, a + 2.4, b - 2.4, b + 2.4), r + 5.6, r + 6.2, { roof: Roof.HIP, slope: 0.62, wc: TILE, rc: TILE }); }
      for (const [a, b] of [[[23492, 10468], [23537, 10440]], [[23500, 10476], [23512, 10448]], [[23522, 10462], [23515, 10447]]] as [P, P][]) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 1.1, r + 5.6, r + 7.4, plain(0x9a5446, TILE));
    }
    windows(s, [23522, 10419], [23555, 10441], r, 0, 2, 3.3, false);
    // the older, darker pyramid roofs at its head, behind the back tower
    { const q = askew([23471, 10480], [0.848, -0.53], [0.53, 0.848]);
      prism(box4(q, 0, 22.5, 0, 11.6), r - 1, r + 4.6, { wc: WHITE, rc: 0x6f5654 });
      for (let a = 2.9; a < 22; a += 5.6) for (let b = 2.9; b < 10; b += 5.8) prism(box4(q, a - 2.3, a + 2.3, b - 2.3, b + 2.3), r + 4.6, r + 5.1, { roof: Roof.HIP, slope: 0.6, wc: 0x7a5c58, rc: 0x7a5c58 }); }
    canopy([[23494.7, 10422.7], [23515.2, 10413.9], [23522.5, 10419], [23494.7, 10432.9]], 4, 0x76645f, { roof: Roof.METAL });
    for (let k = 0; k < 9; k++) { const t = k / 8, c: P = [23495.5 + 20 * t, 10421 - 8 * t]; rod(c, G(c), c, G(c) + 4, 0.12, WHITE); }
    canopy([[23511.7, 10410.2], [23518.3, 10398.5], [23539.4, 10407.6], [23533.4, 10418.9]], 3.2, 0x7d7774, { roof: Roof.METAL }, 0x8a6a4a);
    for (let k = 0; k < 14; k++) s.table([23516 + (k % 5) * 4.4 + (k % 2), 10403 + Math.floor(k / 5) * 4.4 + (k % 5) * 1.6], 0xe9e2d4, 0.4);
    { const p: P[] = [[23533, 10414], [23541.5, 10402], [23557, 10413], [23549, 10425]], z = G([23545, 10414]);
      prism(ccw(p), z - 1, z + 4.4, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.4, wc: WHITE, rc: 0x9e5c4c, floor: 3.4 }); }
    // behind the restaurant: its service huts and tanks
    for (const [x, y, w, d, c] of [[23517.5, 10479, 6, 3.4, WHITE], [23533.5, 10464, 5, 4, 0x80605c], [23497, 10486, 3, 2.4, 0xd9dcdb], [23509, 10480, 4, 2, 0xb9bec1], [23542, 10457, 3, 2.2, 0xd9dcdb]]) if (own([x, y])) box(x, y, [0.848, -0.53], w, d, G([x, y]) - 0.5, G([x, y]) + 2.6, plain(c, c));

    // ---- the long red hall, the white terrace at its head, the indoor pool under its glass roof
    const w = G([23421, 10420]);
    prism(HALL, w - 1, w + 5.4, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.2, wc: WHITE, rc: 0xb0574a, floor: 2.8 });
    prism(box4(askew([23421, 10420], [0.043, 0.999], [-0.999, 0.043]), -18, 20, -2.6, 2.2), w + 5.4, w + 6.6, { roof: Roof.HIP, slope: 0.34, wc: 0xb0574a, rc: 0xb75f50 });
    windows(s, [23411.3, 10443], [23411.8, 10398], w, 0, 2, 4.2, false);
    box(23416.5, 10409.5, [0.999, -0.043], 3.4, 4.6, w + 6, w + 7.4, plain(0xd9dcdb, WHITE));
    prism([[23411, 10443], [23418, 10443], [23418, 10450], [23411, 10450]], w - 1, w + 3.6, { wc: WHITE, rc: 0xeeeae2 });
    prism(BATHS, G([23427, 10394]) - 1, G([23427, 10394]) + 4, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: 0x9fb4b8, rc: 0x55758e, neon: 0x173a46 });
    // two star-roofed summer houses on the lawn west of it
    for (const c of [[23402.5, 10405], [23403, 10395.5]] as P[]) {
      const z = G(c);
      for (const a of [0, 0.785]) { const q = askew(c, [Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]); prism(box4(q, -2.6, 2.6, -2.6, 2.6), z + 2.6, z + 2.9, { roof: Roof.HIP, slope: 0.55, wc: TILE, rc: TILE }); }
      for (let k = 0; k < 4; k++) { const p: P = [c[0] + Math.cos(k * 1.57 + 0.4) * 2.1, c[1] + Math.sin(k * 1.57 + 0.4) * 2.1]; rod(p, z, p, z + 2.8, 0.12, WHITE); }
    }

    // ---- the court-shaped house: cream walls, arched windows, terracotta roofs, pyramid-capped towers, balconies on its sea front
    const h = G([23346, 10465]), H = h + 12.4, bar = (a0: number, a1: number, b0: number, b1: number, t: number, rc = 0xb0624e, slope = 0.34) => prism(box4(HOUSE, a0, a1, b0, b1), h - 1.2, t, { wall: Wall.PALACE, roof: Roof.HIP, slope, wc: CREAM, rc, floor: 3.1 });
    bar(0, 46, 0, 11.5, H); bar(0, 46, 37.5, 49, H); bar(34, 46, 11.5, 37.5, H); bar(9, 16.5, 11.5, 37.5, H);
    bar(0, 9, 11.5, 37.5, h + 6.4, 0x8a5a54, 0.12); bar(46, 49.5, 2, 9, h + 9.4); bar(46, 49, 12, 37, h + 11.4); bar(46, 49.5, 40, 47, h + 9.4);
    for (const [a, b] of [[1, 9.5], [1, 40], [13, 19], [37, 32]]) { bar(a - 4, a + 4, b - 4, b + 4, H + 1.6, TILE, 0.62); }
    for (const b of [9.5, 39.5]) for (let a = 9; a < 40; a += 7.4) { const c = HOUSE(a, b); box(...c, [0.52, -0.854], 1.3, 1, H + 0.5, H + 3.2, plain(WHITE, 0xd9d4cc)); }
    for (const [a, b] of [[20, 4], [30, 45], [41, 20], [41, 30]]) box(...HOUSE(a, b), [0.52, -0.854], 0.9, 0.9, H + 1, H + 2.6, plain(0x8d979c));
    windows(s, HOUSE(49, 12), HOUSE(49, 37), h, 0, 3, 3.6);
    for (let k = 0; k < 8; k++) { const c = HOUSE(52, 8 + k * 4.6); if (k % 2) bush(c[0], c[1], 1, 5200 + k); else parasol(c, WHITE, 1.3); }

    // ---- the courts: nets come by themselves; here the benches, the red scoreboard and the players
    for (const [x, y] of [[23364.5, 10384], [23369.5, 10376], [23373, 10370.5]]) box(x, y, RUN, 2.4, 0.6, G([x, y]), G([x, y]) + 0.6, plain(0x3f6a52, 0x56856a));
    box(23371.5, 10382.5, [0.857, 0.515], 3, 0.3, G([23372, 10383]) + 1, G([23372, 10383]) + 2.6, plain(0xc23a30, 0xd9482f));
    for (const [i, q] of ([[23362, 10414], [23370, 10400], [23384, 10383], [23392, 10370]] as P[]).entries()) s.person(...q, 5210 + i);
    for (const c of [[23394, 10359], [23418, 10342]] as P[]) { const z = G(c); rod(c, z, c, z + 3.1, 0.13, 0x3a4350); box(...c, [0.62, 0.78], 1.6, 0.14, z + 2.9, z + 4, plain(WHITE)); }

    // ---- the amphitheatre: the white stage house with its arches, seven rows of seats in a half circle, the walk and wall behind them, the canopy over the stage
    const o = G(ODEON);
    prism(ccw(STAGEHOUSE), o - 1, o + 6, { wall: Wall.PALACE, wc: WHITE, rc: 0xbfb9ae, floor: 3 });
    for (let k = 0; k < 7; k++) box(23421.6 + k * 2.86, 10325.7 - k * 4.07, [0.575, -0.818], 1.4, 0.14, o + 3.6, o + 5, plain(GLASS, GLASS, { airy: true, neon: 0xc890ff }));
    for (let k = 0; k < 8; k++) box(23421 + k * 2.4, 10325.6 - k * 3.42, [0.575, -0.818], 1.6, 0.5, o + 6.6, o + 7.4, plain(0x6d757b, 0x9aa0a2));
    seats(ODEON, 8.5, 18.5, -55, 125, 7, WHITE, 0.45);
    for (let k = 1; k < 7; k++) for (const q of arc(ODEON, 8.5 + k * 1.43 + 0.7, -45, 115, 10 + k * 2)) box(...q, unit(ODEON, q), 0.55, 0.9, o + 0.45 * (k + 1), o + 0.45 * (k + 1) + 0.16, plain(0x3f8f86, 0x58a89c));
    { const out = arc(ODEON, 22, -55, 125, 18), inn = arc(ODEON, 18.5, -55, 125, 18);
      for (let i = 0; i < 18; i++) prism(ccw([inn[i], out[i], out[i + 1], inn[i + 1]]), o - 1, o + 3.6, { wall: Wall.PALACE, wc: WHITE, rc: 0xe8d0bc, floor: 3.6 });
      rail(out, WHITE, 0.07); }
    { const q = askew([23437.4, 10318.6], [0.575, -0.818], [0.818, 0.575]);
      prism(box4(q, -9, 9, -6, 5), o - 0.6, o + 0.7, { wc: 0x5b5560, rc: 0x6d6670 });
      for (const a of [-6.4, -2, 2.4]) prism(box4(q, a, a + 4.2, -4.5, 4.5), o + 6.2, o + 6.5, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: WHITE, airy: true });
      for (const a of [-6.4, 6.6]) for (const b of [-4.5, 4.5]) rod(q(a, b), o, q(a, b), o + 6.2, 0.13, 0x8d979c); }
    // the lighting tower behind the seats, the ticket kiosk north of them
    { const c: P = [23453, 10333], z = G(c); for (const [dx, dy] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) rod([c[0] + dx, c[1] + dy], z, [c[0] + dx * 0.6, c[1] + dy * 0.6], z + 7, 0.09, 0xd9dcdb); box(...c, [1, 0], 2.4, 2.4, z + 7, z + 7.5, plain(0x5b6167, 0x8d979c)); }
    box(23444, 10346, [0.575, -0.818], 3.2, 3.2, G([23444, 10346]), G([23444, 10346]) + 3, { roof: Roof.HIP, slope: 0.5, wc: CREAM, rc: TILE });
    for (const c of [[23439, 10343.5], [23449, 10341]] as P[]) bush(c[0], c[1], 1.2, 5220);

    // ---- the red-roofed house by the children's pool, the play garden, the long white wall under it
    const p = G([23456, 10367]);
    prism(ccw(COTTAGE), p - 1, p + 3.6, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.5, wc: 0xf0c890, rc: TILE, floor: 3.2 });
    turn(23456, 10367, [[p + 6, 1.4], [p + 7.4, 1.4]], CREAM); turn(23456, 10367, [[p + 7.4, 1.9], [p + 8.8, 0.1]], TILE);
    s.playground([23461, 10351], 6, 5230);
    { const z = G([23466, 10354]), c: P = [23466, 10354]; box(...c, [0.52, -0.85], 3.2, 2.8, z + 1.4, z + 1.7, plain(0xa8744a)); box(...c, [0.52, -0.85], 3.6, 3.2, z + 3.6, z + 3.8, { roof: Roof.HIP, slope: 0.6, wc: 0x8a5a3c, rc: 0x8a5a3c }); for (const e of [-1.4, 1.4]) for (const f of [-1.2, 1.2]) rod([c[0] + e, c[1] + f], z, [c[0] + e, c[1] + f], z + 3.6, 0.14, 0x8a5a3c); }
    box(23470, 10342.5, [0.884, 0.467], 20, 1.2, G([23470, 10342]) - 0.5, G([23470, 10342]) + 1.1, plain(WHITE, 0x6d665e));
    box(23470.6, 10341.3, [0.884, 0.467], 20, 1.2, G([23470, 10342]) - 0.5, G([23470, 10342]) + 0.5, plain(WHITE, WHITE));

    // ---- the free-form pool: the blue octopus in the children's pool, the little bridge, loungers and furled umbrellas, the white beds of planting
    const z = G([23505, 10375]);
    { const c: P = [23476, 10379.3];
      turn(...c, [[z, 1.1], [z + 1.2, 1.35], [z + 2.1, 1.15], [z + 2.7, 0.6], [z + 2.9, 0.1]], 0x2f5fae);
      for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3, m: P = [c[0] + Math.cos(a) * 2.2, c[1] + Math.sin(a) * 2.2], e: P = [c[0] + Math.cos(a + 0.35) * 3.6, c[1] + Math.sin(a + 0.35) * 3.6]; rod(c, z + 1.3, m, z + 0.8, 0.34, 0x3b6fbe); rod(m, z + 0.8, e, z + 0.2, 0.22, 0x5a8fd0); }
      for (const e of [-0.6, 0.6]) turn(c[0] + e, c[1] - 1.25, [[z + 1.5, 0.3], [z + 1.95, 0.26]], 0xf4f4f0); }
    footbridge([23483.6, 10370.6], [23490.8, 10375.4], 1.8, 0.35, 0xd9d4c8, 0x2f6fae);
    /** Loungers side by side from `a` to `b`, feet to the water, a furled umbrella between every other pair. */
    const beds = (a: P, b: P, n: number, seed: number) => {
      const u = unit(a, b), v: P = [-u[1], u[0]];
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        lounger(q, v, hash(seed, k, 5104) < 0.85 ? 0xfbfaf6 : 0x8fc0dc);
        if (k % 3 === 1) { const m: P = [q[0] + u[0] * 0.9, q[1] + u[1] * 0.9], y = G(m); rod(m, y, m, y + 2.4, 0.08, 0xd9d4c8); turn(...m, [[y + 1.3, 0.12], [y + 1.6, 0.36], [y + 2.7, 0.08]], 0xfbfaf4); }
      }
    };
    for (const [i, [a, b, n]] of ([[[23485, 10387], [23489.5, 10381], 5], [[23521, 10375], [23530, 10379], 6], [[23524, 10380.5], [23536, 10387], 8], [[23530, 10388], [23540, 10392.5], 7], [[23541, 10393.5], [23551, 10399.5], 7], [[23558.5, 10385], [23554.5, 10374], 6], [[23553, 10371], [23549, 10357], 8], [[23548, 10354], [23545.5, 10345], 5], [[23542, 10340], [23531, 10340], 6], [[23527, 10342.5], [23513, 10348], 7], [[23478, 10353.5], [23488, 10351], 5], [[23467.5, 10370], [23473, 10366], 4], [[23469, 10375], [23466.5, 10383], 4], [[23493, 10385], [23506, 10385], 7], [[23514, 10383], [23522, 10385.5], 4]] as [P, P, number][]).entries()) beds(a, b, n, 5300 + i);
    for (const q of [[23479, 10350], [23487, 10347], [23497, 10346.5], [23507, 10345.5], [23517, 10343], [23527, 10338], [23536, 10336]] as P[]) { const y = G(q); box(...q, [0.82, -0.57], 3, 3, y - 0.4, y + 0.6, plain(WHITE, 0x8a6a48)); bush(q[0], q[1], 1.2, Math.round(q[0]), y + 0.6); }
    // the three pools are lit from under the water
    for (const [p, y] of [[POOL, z], [KIDS, z], [ROUNDPOOL, G(LANES)]] as [P[], number][]) prism(offset(ccw(p), -0.4), y - 0.2, y + 0.02, { wc: 0x55cbdc, rc: 0x55cbdc, airy: true, neon: 0x14829e });
    // the small lit kiosks on the terrace: a bar under a dark tent, a blue post box
    { const c: P = [23495.5, 10404], y = G(c); for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.78; rod([c[0] + Math.cos(a) * 2, c[1] + Math.sin(a) * 2], y, [c[0] + Math.cos(a) * 2, c[1] + Math.sin(a) * 2], y + 2.6, 0.1, 0x5b6167); } turn(...c, [[y + 2.6, 2.9], [y + 4, 0.1]], 0x4b5258); box(...c, [1, 0], 2, 1.4, y, y + 1.1, plain(0x8a5a3c, 0xb98a5c)); }
    { const c: P = [23486, 10414], y = G(c); box(...c, [0.82, -0.57], 3, 3, y, y + 2.6, { roof: Roof.HIP, slope: 0.6, wall: Wall.PLAIN, wc: 0x9a5a44, rc: 0x8a3428 }); }
    footbridge([23478.4, 10417], [23486.4, 10414], 2.2, 0.8, 0x8a5a3c, 0x5a3a28);
    for (const [c, rr] of [[[23482, 10419], 1.5], [[23483, 10406.5], 1.4]] as [P, number][]) { const y = G(c); turn(...c, [[y, rr], [y + 0.45, rr]], 0xe9e2d4); bush(c[0], c[1], rr * 0.8, 5240, y + 0.4); }
    s.fountain([23464.5, 10420], 1.6); s.fountain([23457, 10436], 1.2);
    for (const [x, y, rr] of [[23451, 10401, 1.2], [23455, 10428, 1.4], [23462, 10400, 1], [23468, 10408, 1.6], [23466, 10414, 1], [23473, 10427, 1.5], [23484, 10434, 1.8], [23478, 10438, 1.2], [23497, 10426, 1.3], [23459, 10418, 0.9]]) bush(x, y, rr, Math.round(x + y));
    // the big broad tree before the east wing, and the clipped cone before the west one
    s.tree([23481, 10437.5], 5.6, "leaf", 5250);
    turn(23450.5, 10410, [[G([23450, 10410]), 0.3], [G([23450, 10410]) + 0.8, 2.1], [G([23450, 10410]) + 5.6, 0.1]], 0x3f7a3a);
    for (const [x, y, hh] of [[23455, 10435, 11], [23458, 10443, 9], [23465, 10452, 8], [23478, 10446, 7], [23462, 10405, 6], [23496, 10429, 7], [23449, 10392, 7], [23492, 10394, 6]]) palm([x, y], hh);

    // ---- the lane pool: dark lane lines, the flume tower with its racing lanes, the yellow and the striped flumes, loungers to the west
    const l = G(LANES), lane = askew(LANES, LANEDIR, [-LANEDIR[1], LANEDIR[0]]);
    box(...LANES, LANEDIR, 25, 0.35, l - 0.05, l + 0.04, plain(0x1d3f6a, 0x1d3f6a, { airy: true }));
    for (const a of [-6.6, 0, 6.6]) box(...lane(a, 0), [-LANEDIR[1], LANEDIR[0]], 2 * 10.6 * Math.sqrt(1 - (a / 13.4) ** 2) - 2, 0.35, l - 0.05, l + 0.04, plain(0x1d3f6a, 0x1d3f6a, { airy: true }));
    { const c: P = [23454, 10257], y = G(c), steel = 0xb9c1c5;
      for (const dx of [-3, 0, 3]) for (const dy of [-2.4, 2.4]) rod([c[0] + dx, c[1] + dy], y, [c[0] + dx, c[1] + dy], y + 7.4, 0.14, steel);
      box(...c, [1, 0], 6.6, 5.4, y + 6.4, y + 6.7, plain(steel, 0xd9d4cc));
      rail([[c[0] - 3.3, c[1] - 2.7], [c[0] + 3.3, c[1] - 2.7]], 0xf4f4f0, 0.07);
      for (let k = 0; k < 10; k++) box(c[0] + 4 + k * 0.55, c[1] - 2, [1, 0], 0.6, 1.6, y + 6 - k * 0.6, y + 6.3 - k * 0.6, plain(steel));
      // three racing lanes side by side: orange, white, blue
      for (const [e, col] of [[-1.3, 0xe2702c], [0, 0xf4f4f0], [1.3, 0x2f6fc0]]) s.slide([[c[0] + 2 + e, c[1] + 2, 6.4], [c[0] + 2.8 + e, c[1] + 8, 4], [c[0] + 3.6 + e, c[1] + 13, 1.6], [c[0] + 4.2 + e, c[1] + 18.6, 0.3]], col, 1.2);
      s.slide([[c[0] - 1, c[1] + 2, 6.4], ...s.coil([c[0] - 3, c[1] + 6], 3, 10, 0.9, 5.4, 2.2), [c[0] - 3, c[1] + 13, 1], [c[0] - 2.2, c[1] + 18.5, 0.3]], 0xe8cc3a, 1.3);
      const striped: [number, number, number][] = s.bend([[c[0] - 2.5, c[1], 6.2], [c[0] - 7, c[1] + 2, 5], [c[0] - 8.6, c[1] + 8, 3.4], [c[0] - 7, c[1] + 14, 1.6], [c[0] - 6.4, c[1] + 19, 0.3]], 5);
      for (let k = 0; k + 1 < striped.length; k++) { const [a, b] = [striped[k], striped[k + 1]]; s.add({ k: "limb", from: [a[0], a[1], y + a[2] + 0.6], to: [b[0], b[1], y + b[2] + 0.6], r0: 0.65, r1: 0.65, c: k % 2 ? 0xf4f4f0 : 0x2b4a86, dark: true }); if (k % 5 === 2) turn(a[0], a[1], [[y, 0.14], [y + a[2], 0.14]], steel); }
      const spiral = [[c[0] - 3, c[1] - 1, 6.4] as [number, number, number], ...s.coil([c[0] - 7.5, c[1] + 3], 4.4, -20, -1.35, 6, 2), [c[0] - 11, c[1] + 10, 1.2] as [number, number, number], [c[0] - 9.6, c[1] + 17, 0.3] as [number, number, number]];
      for (let k = 0; k + 1 < spiral.length; k += 2) s.slide(spiral.slice(k, k + 3), [0xe2702c, 0xf4f4f0, 0x2f6fc0][(k / 2) % 3], 1.3);
      rail([[23436, 10268], [23441, 10251], [23450, 10249], [23464, 10253], [23468, 10267]], 0xf4f4f0, 0.07); }
    for (const [i, [a, b, n]] of ([[[23437, 10283], [23439, 10274], 4], [[23436.5, 10287], [23439, 10295], 4], [[23463, 10304.5], [23469, 10303], 4], [[23473, 10297], [23475, 10288], 5], [[23473.5, 10282], [23468, 10273.5], 4]] as [P, P, number][]).entries()) beds(a, b, n, 5400 + i);

    // ---- the lawns: the grove's crowns set close, thatched sunshades, rockery shrubs
    for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const x = 23470 + i * 4.6 + (hash(i, j, 5110) - 0.5) * 3, y = 10298 + j * 4.6 + (hash(i, j, 5114) - 0.5) * 3; if (inside(GROVE, x, y)) s.tree([x, y], 2.7 + hash(i, j, 5115) * 1.2, hash(i, j, 5116) < 0.6 ? "pine" : "leaf", 5700 + i * 8 + j); }
    for (const q of [[23507.5, 10297], [23512.5, 10299], [23507.5, 10289], [23512, 10290]] as P[]) { const y = G(q); turn(...q, [[y, 0.12], [y + 2, 0.12]], 0x8a6242); turn(...q, [[y + 1.8, 1.4], [y + 2.1, 1.3], [y + 2.8, 0.1]], 0xb59468); }
    for (let k = 0; k < 150; k++) { const x = 23548 + hash(k, 5105) * 82, y = 10296 + hash(k, 5106) * 34, c = s.classAt(x, y); if (!own([x, y]) || (c !== C.BEDS && c !== C.MOWN) || y < 10307 || (x < 23570 && y > 10314)) continue; if (c === C.BEDS) bush(x, y, 0.5 + hash(k, 5107) * 0.7, 5500 + k); else if (k % 5 === 0) boulder(x, y, 0.5, k, [0xd9d3c4, 0xc3bcae]); }
    for (let k = 0; k < 40; k++) { const x = 23468 + hash(k, 5108) * 12, y = 10316 + hash(k, 5109) * 17; if (k % 2) boulder(x, y, 0.7, k, [0xd9d3c4, 0xc3bcae, 0xb0a894]); }
    { const c: P = [23425.5, 10265.5]; const y = G(c); prism(box4(askew(c, [0.45, -0.89], [0.89, 0.45]), -7, 7, -4.4, 4.4), y - 0.5, y + 3, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.25, wc: 0x8a6a4a, rc: 0x97806a }); }
    // tall fan palms along the sea edge of the eastern lawn, shorter ones along the walks and round the terrace
    for (const [x, y, hh] of [[23473, 10225, 16], [23478, 10228.5, 18], [23482.5, 10231, 17], [23487, 10235, 15], [23490, 10238, 18], [23494, 10241, 17], [23498, 10240, 19], [23501.5, 10247, 17], [23505.5, 10251, 18]]) palm([x, y], hh);
    for (const [x, y] of [[23488, 10288], [23495, 10281], [23485, 10279], [23482, 10272], [23476, 10268], [23470, 10262], [23508, 10261], [23515, 10271], [23500, 10268], [23492, 10260], [23484, 10252], [23474, 10248], [23466, 10240]]) palm([x, y], 6 + hash(x, y, 5111) * 2);
    for (const [x, y] of [[23471, 10322.5], [23478, 10323], [23484, 10323], [23489.5, 10320.5], [23496, 10322], [23503, 10323], [23510, 10321], [23517, 10322], [23523, 10320], [23529, 10316]]) palm([x, y], 10.5);
    for (const [x, y] of [[23480.5, 10345], [23491, 10344], [23501, 10343], [23511, 10340], [23522, 10335], [23531, 10331], [23542, 10331], [23547, 10342], [23552, 10350], [23554, 10359], [23556, 10367], [23559, 10376], [23561, 10392], [23559, 10402], [23553, 10342], [23556, 10336], [23562, 10327], [23556, 10383]]) if (own([x, y])) palm([x, y], 6.5 + hash(x, y, 5112) * 3);
    for (const [x, y] of [[23394, 10501], [23397, 10491], [23408, 10491]]) palm([x, y], 8);

    // ---- the forecourt: the coaches, a van, cars, the planter's flag poles
    for (const [x, y, c] of [[23401, 10508.5, WHITE], [23404.6, 10507.4, WHITE]]) coach(x, y, [0.26, -0.966], 11.5, c);
    coach(23433.5, 10508.4, [0.9, -0.43], 6.5, WHITE);
    for (const [i, q] of ([[23404.5, 10497], [23451, 10499.5]] as P[]).entries()) car(...q, [0.42, -0.9], 5250 + i);
    prism([[23445, 10493], [23458, 10500], [23454, 10506], [23442, 10499]], G([23450, 10500]) - 1, G([23450, 10500]) + 2.4, { wc: CREAM, rc: 0x8d8a84 });
    s.flags([[23419, 10505], [23426, 10508]], 3);

    // ---- the beach: the blue shade roofs with loungers under them, bare frames, the board-roofed bar, huts, showers, the cabins at the west end
    for (const [i, [a, b]] of SHADES.entries()) {
      const u = unit(a, b), v: P = [-u[1], u[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len / 2.4), d = len / n;
      for (let k = 0; k < n; k++) {
        const q: P = [a[0] + u[0] * d * (k + 0.5), a[1] + u[1] * d * (k + 0.5)]; if (!own(q)) continue;
        const y = G(q);
        box(...q, u, d + 0.05, 2.7, y + 2.5, y + 2.75, plain(BLUE, k % 4 ? 0x2f5270 : 0x3b617e, { airy: true }));
        box(q[0], q[1], u, d + 0.05, 0.3, y + 2.75, y + 2.86, plain(0x7f97a8, 0x8fa6b6, { airy: true }));
        for (const e of [-1.2, 1.2]) rod([q[0] + v[0] * e, q[1] + v[1] * e], y, [q[0] + v[0] * e, q[1] + v[1] * e], y + 2.5, 0.07, 0x8a7a62);
        for (const e of [-0.6, 0.6]) if (hash(i * 97 + k, e, 5113) < 0.8) lounger([q[0] + u[0] * e - v[0] * 1.3, q[1] + u[1] * e - v[1] * 1.3], v, hash(i, k, 5114) < 0.6 ? WHITE : 0xd9e2e8);
      }
    }
    for (const [a, b, deep] of FRAMES) {
      const u = unit(a, b), v: P = [-u[1], u[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), rows = Math.max(1, Math.round(deep / 3.4));
      const at = (t: number, e: number): P => [a[0] + u[0] * t + v[0] * e, a[1] + u[1] * t + v[1] * e];
      for (let j = 0; j <= rows; j++) for (let t = 0; t <= len; t += 3) { const q = at(t, (j / rows - 0.5) * deep); if (!own(q)) continue; const y = G(q); rod(q, y, q, y + 2.2, 0.07, 0x6d5a48); if (t + 3 <= len) rod(q, y + 2.2, at(t + 3, (j / rows - 0.5) * deep), y + 2.2, 0.05, 0x7a6a56); if (j < rows) rod(q, y + 2.2, at(t, ((j + 1) / rows - 0.5) * deep), y + 2.2, 0.05, 0x7a6a56); }
    }
    { const y = G([23583, 10293]);
      prism([[23580.2, 10283.6], [23593, 10290.4], [23587.4, 10302], [23574.6, 10294.4]], y - 0.5, y + 3.4, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.24, wc: CREAM, rc: 0xbfa17c, floor: 3.2 });
      prism([[23573.6, 10301], [23579, 10298.2], [23582, 10304], [23576.6, 10306.8]], y - 0.5, y + 2.8, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: RED }); }
    canopy([[23561.6, 10313.4], [23575.6, 10317.4], [23571.8, 10328], [23558, 10324.2]], 3.2, WHITE, { roof: Roof.TENT, slope: 0.3 });
    for (let k = 0; k < 8; k++) s.table([23561 + (k % 4) * 3.4, 10317.5 + Math.floor(k / 4) * 4.4 + (k % 4)], 0xd9d4c8, 0.27);
    { const y = G([23553, 10309]); prism([[23553.9, 10303], [23558.1, 10304.6], [23553.1, 10314.8], [23549.1, 10313.4]], y - 0.5, y + 2.8, { roof: Roof.HIP, slope: 0.5, wc: CREAM, rc: TILE }); }
    { const y = G([23550, 10288]); prism([[23547.6, 10283.6], [23555, 10289.4], [23552.8, 10292], [23545.2, 10286]], y - 0.5, y + 2.4, { wc: WHITE, rc: 0xe9e2d0 }); }
    for (const c of [[23558.6, 10296.2], [23569.2, 10301.8], [23608.8, 10310.8]] as P[]) { const y = G(c); rod(c, y, c, y + 2.6, 0.12, 0x9aa0a2); box(...c, [1, 0], 1, 0.3, y + 2.4, y + 2.7, plain(0x5b6167)); }
    for (const [i, q] of CABANAS.entries()) cabin(q, [0.52, -0.854], 3.4, i % 4 === 3 ? 0x6d5a4c : 0x55463c, true);
    // the red-roofed water-sports house on the sand, rocks and steps at the lawn's edge, boats, the beach tractor
    { const y = G([23486, 10231]); prism([[23485.4, 10225.2], [23492.4, 10232.6], [23486.7, 10237.9], [23480.4, 10230.6]], y - 0.5, y + 3.2, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.45, wc: WHITE, rc: 0xa4433a, floor: 3 }); }
    for (let k = 0; k < 16; k++) boulder(23470 + hash(k, 5115) * 12 + k * 0.1, 10212 + hash(k, 5116) * 8 + (k % 8), 0.8, 5600 + k, [0xe3ded0, 0xc9c2b2]);
    for (const [x, y, c, len] of [[23491.5, 10213, 0xf0c33c, 4.6], [23490, 10208, 0x39424c, 2.6], [23495, 10216, 0xf4f4f0, 2.8], [23505, 10213, 0xc8372d, 2.4]]) box(x, y, [0.62, -0.78], len, 1, G([x, y]), G([x, y]) + 0.55, plain(c, c));
    { const y = G([23516, 10229]); box(23514, 10230, [0.9, -0.43], 2.4, 1.8, y, y + 1.6, plain(0x2f7a52, 0xd9dcdb)); box(23518, 10228.2, [0.9, -0.43], 3.6, 2, y + 0.3, y + 1, plain(0xe9ebea, 0xc9ced1)); }
    for (let k = 0; k < 6; k++) { const x = 23500 + k * 3.3, y = 10217 + k * 1.9; lounger([x, y], [0.5, -0.86], k % 2 ? WHITE : 0xc8552f); }
    for (const [x, y] of [[23553, 10218], [23559, 10217.3], [23570, 10217], [23577, 10217], [23590, 10206], [23606, 10194], [23622, 10188], [23640, 10190], [23658, 10196], [23676, 10204]]) if (own([x, y])) turn(x, y, [[0, 0.42], [0.4, 0.4], [0.62, 0.12]], 0xf4f4f0);

    // ---- people
    crowd(DECK, 46, 5260); crowd(APRON, 16, 5261); crowd([[23430, 10200], [23478, 10192], [23600, 10262], [23590, 10290], [23520, 10250]], 34, 5262); crowd([[23452, 10392], [23500, 10400], [23470, 10450]], 12, 5263);
    crowd([[23395, 10496], [23440, 10503], [23430, 10511], [23400, 10512]], 6, 5264);
    for (const c of [[23516, 10392], [23528, 10394], [23562, 10370]] as P[]) if (on(c) && own(c)) parasol(c, 0xfbfaf4, 1.5);
  },

  tree(x, y, r, k) {
    const q: P = [x, y];
    if (CLEAR.some(p => inside(p, x, y))) return null;
    // the eastern lawn's palms are placed by hand: what the finder took for crowns there are their shadows
    if (x > 23440 && x < 23530 && y < 10292 && y > 10200 && (x > 23466 || y < 10262)) return null;
    // the palm rows east of the pool and south of it are planted by hand
    if ((x > 23540 && y > 10320 && y < 10400 && r < 2.6) || (inside([[23478, 10338], [23540, 10326], [23548, 10342], [23480, 10352]], ...q) && r < 3)) return null;
    return y > 10460 || (x < 23400 && y > 10330) ? (k < 0.66 ? "pine" : "leaf") : r < 1.4 && k < 0.3 ? "palm" : k < 0.3 ? "pine" : "leaf";
  },
};
