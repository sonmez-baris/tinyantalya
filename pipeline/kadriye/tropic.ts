// Tropic Lagoon of The Land of Legends: the wave-ball pool (a round deep basin and a fan-shaped beach), Aqua Play's kidney pool with its play tower,
// the red spray island, the lazy river round them all with its rocks and four plank bridges, the fan of chequered shades over a bar, loungers, and in the
// east the slides (boomerang wall, bowl, striped and yellow tubes, four-lane racer, straight lanes) from two white towers, between two walls of red rock.
// The classical halls with brown roofs close the west end. Measured from the satellite pictures of 2026, from two of the park's own pictures taken straight
// down (fitted to the satellite through bridges, bars and basins), and from its ride photographs.
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { arc, type Resort, type Stage } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { type P3, parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const PINK = [0xc99c82, 0xb88a72, 0xd8b196, 0xa97d68, 0xc18f74];   // the warmer, smoother rock round the water
const SALMON = [0xcf9874, 0xc28a68, 0xdaaa86, 0xb27a58, 0xd4a07c], TAN = [0xc8ac90, 0xb9997c, 0xd8c0a4, 0xa8896c];   // the wall to the south road, the one along the avenue
const WHITE = 0xf4f1ea, IVORY = 0xefe7d6, STEEL = 0xaeb6bb, YELLOW = 0xf0b423, GOLD = 0xe0961f, BROWN = 0x9a5a26, ORANGE = 0xd9682a, CREAM = 0xf3dc9a;

// ——— the water ———
/** The middle of the lazy river, all round; 4.6 m wide. */
const RIVER: P[] = [[23620.5, 12216], [23628, 12216.3], [23634, 12218.2], [23639, 12221.6], [23643.6, 12225], [23646.8, 12229], [23648.3, 12234.5], [23648.4, 12240.5], [23647, 12246.5], [23645.4, 12251.5], [23644.3, 12257], [23642, 12262.5], [23638.3, 12267], [23633.5, 12270.3], [23628, 12272], [23621.5, 12272.6], [23616.5, 12273], [23612.5, 12276], [23609, 12280], [23604.5, 12284], [23598.5, 12286], [23592, 12284.5], [23586, 12280.5], [23580.5, 12275.5], [23573.5, 12273.2], [23566, 12271.3], [23559, 12268.3], [23553.8, 12263.5], [23551, 12257], [23551.8, 12250], [23556, 12243.5], [23561, 12237], [23564.2, 12229.5], [23567.5, 12223], [23573.5, 12217], [23580, 12214.2], [23586.5, 12215], [23593, 12218.5], [23601, 12221], [23608, 12221], [23615, 12218.5], [23620.5, 12216]];
/** The wave pool: the round deep end in the east, the fan of the beach westwards. */
const DEEP: P = [23635.6, 12241.8];
const WAVE: P[] = [...arc(DEEP, 7.4, 212, 488, 24), [23628.6, 12250.5], [23624, 12253], [23619.9, 12254.8], [23614.8, 12257], [23611.4, 12258.8], [23609, 12260.2], [23606.6, 12258.2], [23604.6, 12254.2], [23602.6, 12249.6], [23601.3, 12244.6], [23601.6, 12239.4], [23603.6, 12236.8], [23609, 12236.1], [23616, 12236], [23624.6, 12235.6]];
/** Aqua Play's pool, the white kidney. */
const PLAY: P[] = [[23569.6, 12250], [23571.2, 12252.8], [23574, 12254.8], [23578, 12255.8], [23582, 12255.4], [23585.2, 12254], [23588, 12251.6], [23590, 12248.4], [23591.2, 12245.2], [23591.8, 12241], [23594.8, 12238.4], [23595.6, 12235.6], [23594, 12233.2], [23590.8, 12230.4], [23586.8, 12227.2], [23583.2, 12224.8], [23579.2, 12223.6], [23576, 12224.4], [23573.2, 12226.4], [23571.2, 12229.2], [23569.9, 12232.6], [23569.5, 12236.2], [23569, 12240.4], [23568.2, 12244.2], [23568.5, 12247.4]];
/** The pool where the big slides land, joined to the river under the east bridge. */
const SPLASH: P[] = [[23668.2, 12229], [23667.6, 12233.6], [23659.4, 12237.4], [23655.1, 12239.8], [23650, 12234], [23644.9, 12230.4], [23640.5, 12225.5], [23637, 12221.6], [23642.1, 12219.3], [23648, 12219.1], [23655.1, 12222], [23663.8, 12223.7]];
/** The red spray island. */
const SPRAY: P = [23598.6, 12274.2];
/** The plank bridges over the river. */
const BRIDGES: [P, P][] = [[[23636.4, 12213], [23631.6, 12224.6]], [[23653.8, 12255], [23641.8, 12250.8]], [[23586.2, 12270.5], [23577.6, 12280.4]], [[23551, 12238.4], [23561, 12247.4]]];

// ——— the ground ———
const EDGE_NE: P[] = [[23600, 12300], [23655, 12270], [23760, 12215], [23790, 12202]];
/** Planting: along the road behind the river, the beds by the wave pool, the west garden, under and between the slides. */
const GREEN: P[][] = [
  [[23587, 12292], [23600, 12290], [23612, 12284], [23618, 12278], [23630, 12276.5], [23642, 12271], [23650, 12262], [23654, 12252], [23657, 12268], [23636, 12281], [23600, 12299], [23588, 12292]],
  [[23614.8, 12231.4], [23622, 12230.4], [23628.8, 12231], [23627.6, 12234.2], [23622, 12235.4], [23616, 12235.4]],
  [[23618.6, 12256.6], [23626, 12253.4], [23633.4, 12252.4], [23633, 12255], [23628, 12257.4], [23620, 12258.8]],
  [[23522.3, 12262], [23530, 12268], [23545, 12276], [23560, 12277.5], [23574, 12279], [23570, 12277.6], [23545, 12279.5], [23530, 12289.6], [23520.4, 12299.6], [23522.3, 12270]],
  [[23556, 12213], [23567, 12212], [23572, 12212], [23566, 12219], [23561.5, 12228], [23558, 12236], [23552, 12241], [23556, 12232], [23559, 12222]],
  [[23612, 12208], [23622, 12209], [23634, 12210.5], [23630, 12214], [23618, 12213.5]],
  [[23655, 12240.5], [23660.5, 12237], [23668, 12233.6], [23675.6, 12232.8], [23673, 12237.8], [23663, 12241], [23659, 12247], [23656, 12251]],
  [[23667, 12203], [23700, 12203], [23707, 12210], [23697, 12219], [23686, 12216], [23672, 12219], [23668, 12214]],
  [[23708, 12204], [23740, 12200], [23752, 12199], [23738, 12212], [23722, 12218], [23714, 12215]],
  [[23676, 12243], [23687, 12238], [23699, 12232.4], [23697, 12227.6], [23684, 12229.6], [23675, 12234]],
  [[23764, 12196], [23777, 12192], [23786, 12196], [23786, 12202], [23770, 12210], [23764, 12206]],
  [[23523, 12227], [23526, 12227], [23529, 12248], [23527, 12262], [23523, 12262]],
];
const WOODED = (x: number, y: number) => GREEN.some(p => inside(p, x, y));

const near = ([x, y]: P, [a, b]: [P, P], d: number) => { const u: P = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((x - a[0]) * u[0] + (y - a[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]))); return Math.hypot(x - a[0] - u[0] * t, y - a[1] - u[1] * t) < d; };

/** Boulders along a line, about `h` high and `w` wide, none where `skip` says. */
function boulders(s: Stage, l: P[], h: number, w: number, seed: number, tones: number[], skip: (q: P) => boolean = () => false) {
  walk(l, w * 0.6, 0, (x, y, _dx, _dy, at) => {
    const k = Math.round(at * 7) + seed; if (!s.on([x, y]) || skip([x, y])) return;
    const z = s.heightAt(x, y), r = w * (0.42 + hash(k, 1) * 0.22), t = h * (0.65 + hash(k, 2) * 0.6), c = pick(tones, hash(k, 3)), turnBy = hash(k, 4) * 6;
    s.prism(Array.from({ length: 6 }, (_, i): P => { const a = turnBy + (i / 6) * 6.2832, q = r * (0.75 + hash(k, i, 5) * 0.5); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), z - 0.4, z + t, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: pick(tones, hash(k, 6)) });
  });
}

/** A wall of cast rock along a line, `w` thick: a face broken into bays that step in and out, teeth of different heights along its top. `h`: how high at a point. */
function rockWall(s: Stage, l: P[], w: number, h: (x: number) => number, seed: number, tones: number[]) {
  walk(l, 2.6, 0, (x, y, dx, dy, at) => {
    if (!s.on([x, y])) return;
    const k = Math.round(at * 5) + seed, z = s.heightAt(x, y), t = h(x), c = pick(tones, hash(k, 1)), q = (a: number, b: number): P => [x + dx * a - dy * b, y + dy * a + dx * b];
    const f = w / 2 * (0.75 + hash(k, 2) * 0.45), lip = t * (0.66 + hash(k, 3) * 0.14);
    s.prism([q(-0.1, -f), q(1.1 + hash(k, 4), -f - 0.5), q(2.7, -f + 0.1), q(2.7, w / 2), q(-0.1, w / 2)], z - 0.4, z + lip, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: pick(tones, hash(k, 5)) });
    for (let i = 0; i < 2; i++) { const a = 0.3 + i * 1.35 + hash(k, i, 6) * 0.4, r = 0.55 + hash(k, i, 7) * 0.45, top = t * (0.78 + hash(k, i, 8) * 0.38), b = (hash(k, i, 9) - 0.6) * w * 0.5;
      s.prism([q(a - r, b - r), q(a + r * 0.3, b - r * 1.2), q(a + r, b - r * 0.2), q(a + r * 0.6, b + r), q(a - r * 0.7, b + r * 0.8)], z + lip - 0.2, z + top, { roof: Roof.PLAIN, wall: Wall.STONE, wc: pick(tones, hash(k, i, 10)), rc: pick(tones, hash(k, i, 11)) });
      s.prism([q(a - r * 0.45, b - r * 0.4), q(a + r * 0.45, b - r * 0.3), q(a, b + r * 0.5)], z + top - 0.1, z + top + 0.7 + hash(k, i, 12) * 0.9, { roof: Roof.PLAIN, wall: Wall.STONE, wc: pick(tones, hash(k, i, 13)), rc: pick(tones, hash(k, i, 14)) }); }
  });
}

/** The bank of the river, `side` metres left (+) or right (-) of its middle. */
function bank(side: number): P[] {
  return RIVER.map((q, i): P => { const a = RIVER[i ? i - 1 : RIVER.length - 2], b = RIVER[(i + 1) % (RIVER.length - 1) || 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / d) * side, q[1] + ((b[0] - a[0]) / d) * side]; });
}

export const tropic: Resort = {
  name: "tropic", zone: ZONES.tropic,
  pools: [
    { p: SPLASH, rim: 0.5 },
    { p: WAVE, rim: 0.55 },
    { p: PLAY, c: C.AZURE, rim: 0.7 },   // shallow: painted over paler in shapes()
  ],
  ground(g) {
    const Z = ZONES.tropic;
    g.paint(Z, C.SHOULDER);
    // the pale waves in the deck, running up the picture
    for (let x = 23542, k = 0; x < 23656; x += 5.2, k++) { const l = Array.from({ length: 45 }, (_, i): P => { const y = 12203 + i * 2.2; return [x + (y - 12245) * 0.2 + Math.sin(y * 0.85 + k * 0.7) * 0.9, y]; }); for (const q of thick(l, 1.7, false)) g.paint(q, C.APRON, o => o === C.SHOULDER); }
    // the east: beige paving round the slides, grey strips along the straight lanes, gravel under the steel
    g.paint([[23655, 12196], [23766, 12194], [23766, 12214], [23750, 12220], [23668, 12263], [23656, 12262], [23654, 12240], [23668, 12231], [23668, 12222], [23655, 12214]], C.KORDON);
    g.paint([[23636, 12199], [23700, 12198], [23700, 12216], [23690, 12222], [23668, 12223], [23650, 12219], [23636, 12214]], C.GRAVEL);
    g.way([[23752, 12207], [23722, 12224], [23700, 12234], [23676, 12246]], 3, C.TARMAC);
    g.way([[23752, 12211], [23722, 12231], [23676, 12254.5]], 2.2, C.PAVERS);
    // wavy path between the lanes and the planting
    g.way([[23696, 12222], [23690, 12226], [23682, 12227], [23676, 12232], [23674, 12240], [23667, 12243], [23660, 12248], [23654, 12253]], 3.4, C.SIDEWALK);
    // west end: forecourts of the halls, the path up to the turtle
    g.paint([[23522, 12196], [23566, 12196], [23566, 12212], [23556, 12214], [23560, 12225], [23556, 12238], [23549, 12246], [23547, 12262], [23552, 12272], [23570, 12277], [23545, 12279], [23530, 12289], [23523, 12285]], C.PLAZA);
    g.way([[23541, 12202.6], [23559, 12203], [23566, 12210], [23560, 12225], [23551, 12239], [23546, 12249], [23542, 12260], [23547, 12274], [23569, 12278], [23578, 12280]], 3, C.KORDON);
    // beyond the south rock wall: the verge to the road
    g.paint([[23522, 12190], [23768, 12187], [23768, 12195], [23522, 12197]], C.MOWN);
    for (const p of GREEN) g.paint(p, C.GARDEN);
    // the strip of soil and shrubs under the north-eastern rocks, its pavement
    g.way(EDGE_NE.map(([x, y]): P => [x - 0.6, y - 1.2]), 2.4, C.BARK);
    g.way([[23572, 12281.5], [23588, 12292], [23597, 12293.5], [23606, 12290], [23614, 12284.6], [23622, 12280.5], [23634, 12277.5], [23646, 12271], [23656, 12262], [23668, 12255]], 2.2, C.KORDON);
    // the lazy river
    g.way(RIVER, 4.6, C.SPRING);
    // the timber deck of the bar under the shades
    g.paint(arc([23603.8, 12207], 19, 52, 128, 14).concat([[23597, 12210], [23611, 12210]]), C.WOOD, o => o !== C.SPRING);
    // the spray island: red rubber in a pale ring
    g.paint(arc(SPRAY, 8, 0, 360, 36), C.RIM);
    g.paint(arc(SPRAY, 7.3, 0, 360, 36), C.BARK);
    // beds and pots by the spray island and the bridges
    g.paint(arc([23547, 12270], 3.4, 0, 360, 10), C.GARDEN);
    g.paint(arc([23536.3, 12256.3], 5, 0, 360, 16), C.RIM);
    g.paint(arc([23536.3, 12256.3], 4.2, 0, 360, 16), C.GARDEN);
  },
  shapes(s) {
    const park = parkKit(s), Z = s.heightAt(23620, 12240), { prism, turn, box, rod, palm, on } = s, { bar, sail, flume, crag, colonnade } = park;
    const flat = (p: P[], h: number, c: number) => prism(p, Z - 0.2, Z + h, { roof: Roof.PLAIN, wc: c, rc: c, airy: true, bright: true });
    /** A white fluted column from `b` to `t` above the ground, floodlit at night. */
    const column = ([x, y]: P, b: number, t: number, r: number) => s.add({ k: "lathe", x, y, prof: [[Z + b, r], [Z + t, r * 0.85]], tex: Tex.FLUTES, c: WHITE, seed: Math.round(x + y), neon: 0xffdca8 });

    // ——— the wave pool: deep blue in the round end, paler and paler to the beach; the two white breakers' lips ———
    flat(arc(DEEP, 6.9, 0, 360, 28), 0.02, 0x3cb4da);
    flat([[23628, 12236.4], [23624.6, 12236.2], [23616, 12236.8], [23610, 12237], [23608, 12243], [23608.6, 12250], [23610.6, 12255.6], [23614.8, 12256.2], [23620, 12254], [23628, 12250]], 0.03, 0x74d0dd);
    flat([[23610, 12237], [23604, 12237.6], [23602.4, 12240], [23602.2, 12245], [23603.4, 12249.6], [23605.4, 12254], [23607.2, 12257.6], [23609.2, 12259.2], [23611, 12256], [23608.8, 12250], [23608.2, 12243]], 0.04, 0xa9e2df);
    flat([[23604.8, 12238], [23603.2, 12239.6], [23602.6, 12245], [23604, 12250], [23606, 12254.4], [23608.6, 12258], [23606.2, 12250], [23604.8, 12244]], 0.05, 0xd3ece4);
    for (const l of [[[23627.9, 12237.9], [23627.1, 12240.4], [23627.2, 12242.8]], [[23627.6, 12244.4], [23628.6, 12246.8], [23630.1, 12248.4]]] as P[][]) for (const q of thick(l, 0.8, false)) prism(q, Z - 0.1, Z + 0.55, plain(WHITE));
    // the pale shallow water of Aqua Play
    flat(PLAY, 0.02, 0xaedfe0); flat([[23572, 12247], [23574, 12252], [23580, 12253], [23586, 12250], [23588, 12243], [23592, 12237], [23591, 12232], [23583, 12227], [23576, 12227], [23572, 12233], [23571, 12241]], 0.03, 0xbfe6e2);

    // ——— rocks round the water ———
    const clear = (q: P) => BRIDGES.some(b => near(q, b, 2.3)) || (q[0] > 23589 && q[0] < 23617 && q[1] < 12231);
    boulders(s, bank(2.75), 1.05, 1.5, 11, PINK, q => clear(q) || inside(SPLASH, q[0], q[1]) || inside(arc(SPRAY, 7.8, 0, 360, 24), q[0], q[1]));
    boulders(s, bank(-2.75), 1.0, 1.4, 12, PINK, q => clear(q) || inside(SPLASH, q[0], q[1]) || inside(arc(SPRAY, 7.8, 0, 360, 24), q[0], q[1]));
    boulders(s, arc(DEEP, 9, 222, 486, 40), 2.1, 2.5, 13, PINK, q => BRIDGES.some(b => near(q, b, 2.3)));
    boulders(s, [[23628.6, 12233.6], [23622, 12231], [23615, 12233.2], [23614.4, 12236], [23624.5, 12236], [23628.8, 12234]], 0.9, 1.5, 14, PINK);
    boulders(s, [[23628.6, 12250.6], [23633.6, 12252.4], [23632, 12255.4], [23627, 12258], [23620, 12259], [23617.6, 12257], [23624, 12253.6], [23628.6, 12251]], 0.9, 1.5, 15, PINK);
    boulders(s, [[23612, 12227.6], [23619, 12224.2], [23627, 12222.4], [23636, 12227]], 1.2, 1.6, 16, PINK, clear);
    boulders(s, [[23618, 12266.6], [23628, 12266], [23637, 12262], [23642.4, 12255]], 1.1, 1.6, 17, PINK, clear);
    boulders(s, arc(SPRAY, 8.6, -55, 40, 10), 1.2, 1.7, 18, PINK, clear);
    boulders(s, [[23567, 12251.5], [23564.4, 12244], [23565.6, 12236], [23568.6, 12226], [23575, 12220.6], [23584, 12219.4], [23590, 12222.6], [23598, 12229]], 1.1, 1.6, 19, PINK, q => clear(q) || q[0] > 23590);
    // the high red rocks: the mass between the deep end and the river, the tongue in the slide pool, the peak at the end of the lanes
    crag([[23649.6, 12230], [23653.2, 12233], [23654.6, 12238.4], [23651.6, 12243.6], [23650.4, 12238]], 3.6, 41, { tones: PINK, size: 1.7, steep: 3 });
    crag([[23645.8, 12226.8], [23652, 12229.6], [23655.6, 12234.6], [23653, 12235.6], [23648, 12232]], 3.2, 42, { tones: PINK, size: 1.6, steep: 3 });
    crag([[23660, 12256], [23665, 12254.5], [23669.6, 12257.5], [23668.4, 12262.5], [23662.5, 12263.6], [23659.6, 12260]], 6.4, 43, { size: 2.1, steep: 3, at: (x, y) => 7 - Math.hypot(x - 23664.4, y - 12259.2) * 0.9 });
    crag([[23633.5, 12206], [23641.5, 12207], [23642, 12213.4], [23636, 12212.4]], 4, 44, { size: 2, steep: 3 });
    // the north-eastern wall of rock along the road
    rockWall(s, [[23668, 12260], [23696, 12245.6], [23737, 12224.2]], 3.6, x => 3.4 + 1.6 * Math.abs(Math.sin(x * 0.23)), 45, TAN);
    // the long southern wall: jagged, some five metres of it, higher peaks here and there, pale columns at its west end
    rockWall(s, [[23534, 12199.6], [23576, 12199.2]], 5.6, x => 5.6 + 1.8 * Math.abs(Math.sin(x * 0.41)), 46, TAN);
    rockWall(s, [[23576, 12199.2], [23700, 12195.8], [23764, 12194.4]], 5, x => 4.4 + 1.6 * Math.max(0, Math.sin(x * 0.29) * Math.sin(x * 0.11 + 1)), 47, SALMON);
    crag([[23763, 12191.6], [23771.4, 12192], [23772.6, 12199], [23768, 12205.6], [23764.6, 12199]], 7, 48, { size: 2.1, steep: 3.5, tones: SALMON });

    // the pools' copings, lit blue from under the water at night
    for (const p of [WAVE, PLAY, SPLASH]) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; bar([a[0], a[1], Z + 0.08], [b[0], b[1], Z + 0.08], 0.13, 0xf3ead8, 0x4fc8f0); }

    // ——— plank bridges ———
    for (const [a, b] of BRIDGES) s.footbridge(a, b, 2.8, 0.75, 0x6a4a36, 0x533828);
    // the little boardwalk on posts into the north bed
    box(23624, 12257.6, [0, 1], 4.6, 1.5, Z + 0.3, Z + 0.55, plain(0x6a4a36));

    // ——— the chequered shades fanned out over the bar ———
    const fan: P = [23603.8, 12207], tile = [0xe9e2d2, 0xbfae92];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
      const a0 = 40 + i * 11.15, a1 = a0 + 10.6, r0 = 10 + j * 3.2 + (j > 1 ? 0.5 : 0), r1 = 10 + (j + 1) * 3.2 + (j > 0 ? 0.3 : 0), q = (r: number, a: number): P => [fan[0] + Math.cos(a * Math.PI / 180) * r * 1.02, fan[1] + Math.sin(a * Math.PI / 180) * r];
      const h = 4.3 - j * 0.18, c = tile[(i + j) % 2], p = [q(r0, a0), q(r1, a0), q(r1, a1), q(r0, a1)]; prism(p, Z + h, Z + h + 0.28, { roof: Roof.PLAIN, wc: 0x9a8670, rc: c, airy: true });
      for (const f of [0.33, 0.66]) bar([...q(r0 + (r1 - r0) * f, a0 + 0.3), Z + h + 0.34], [...q(r0 + (r1 - r0) * f, a1 - 0.3), Z + h + 0.34], 0.12, tile[(i + j + 1) % 2]);
    }
    for (let i = 0; i <= 9; i += 1) for (const r of [14, 22.8]) { const a = (40.2 + i * 11.1) * Math.PI / 180, q: P = [fan[0] + Math.cos(a) * r, fan[1] + Math.sin(a) * r]; if (!(q[1] > 12217.5 && q[1] < 12224.5)) rod(q, Z, q, Z + 4.3, 0.16, 0x6a4a36); }
    // the bar: a white front with columns facing the deck, a grey roof with a parapet; lower wings
    prism([[23598.2, 12208], [23611, 12208], [23611, 12214], [23598.2, 12214]], Z, Z + 5.4, { roof: Roof.PLAIN, wall: Wall.PLAIN, wc: IVORY, rc: 0x8d8a86 });
    for (const q of thick([[23598.2, 12208.2], [23611, 12208.2], [23611, 12214], [23598.2, 12214], [23598.2, 12208.2]], 0.45, false)) prism(q, Z + 5.4, Z + 6, plain(WHITE));
    for (let x = 23599.2; x < 23610.6; x += 2.2) { column([x, 12215], 0, 4.6, 0.36); box(x + 1.1, 12214.05, [1, 0], 1.1, 0.14, Z + 0.3, Z + 3.2, plain(0x4a3a30, 0x4a3a30, { neon: 0xffc070 })); }
    box(23604.6, 12215, [1, 0], 12.6, 1.2, Z + 4.6, Z + 5.2, plain(WHITE));
    for (const [x, l] of [[23594, 8], [23614.2, 6]] as P[]) { box(x, 12210.5, [1, 0], l, 5.2, Z, Z + 3.4, plain(IVORY, WHITE, { wall: Wall.PLAIN })); for (let k = -l / 2 + 1; k < l / 2; k += 2) box(x + k, 12207.84, [1, 0], 1, 0.12, Z + 0.9, Z + 2.4, plain(0x55697a)); }
    for (const x of [23575.6, 23582.6]) box(x, 12209.8, [1, 0], 5, 3.6, Z, Z + 2.8, plain(0xded7c8, WHITE));

    // ——— loungers, their little tables, parasols ———
    const lounger = (q: P, d: P) => { if (!on(q)) return; box(...q, d, 1.85, 0.68, Z + 0.15, Z + 0.45, plain(0x6d6257, 0x8f8170)); box(q[0] - d[0] * 0.78, q[1] - d[1] * 0.78, d, 0.42, 0.7, Z + 0.45, Z + 0.85, plain(0x7a6c5e, 0x9c8d7a)); };
    /** Loungers two by two along a line, their feet turned to `to`; `shade`: a white parasol over every other pair. */
    const row = (l: P[], to: P, shade = false) => { let k = 0; walk(l, 2.55, 0.8, (x, y, dx, dy) => { const d: P = dy * to[0] - dx * to[1] > 0 ? [dy, -dx] : [-dy, dx]; lounger([x - dx * 0.48, y - dy * 0.48], d); lounger([x + dx * 0.48, y + dy * 0.48], d); if (shade && k % 2 === 0) s.parasol([x - d[0] * 0.7, y - d[1] * 0.7], 0xf3f0e8, 1.25); else turn(x + dx * 1.27, y + dy * 1.27, [[Z + 0.2, 0.28], [Z + 0.55, 0.32]], WHITE); k++; }); };
    // round Aqua Play, two curving rows
    row([[23597, 12236.4], [23594.4, 12239.6], [23592.8, 12243.6], [23591.6, 12248], [23589.6, 12252], [23586.4, 12255.2], [23582.6, 12257.4], [23578, 12258.2], [23573.6, 12257], [23570, 12254.2], [23567.4, 12250.4]], [23580 - 23590, -5], true);
    row([[23592, 12257], [23588, 12259.8], [23583.6, 12261.6], [23578.4, 12262], [23573, 12260.8], [23569, 12258.4], [23564.6, 12254]], [0.2, -1], true);
    row([[23566.2, 12247], [23565.6, 12240], [23567.4, 12232], [23570.6, 12225.6], [23576, 12221.4], [23582, 12221.6], [23587.4, 12224.6], [23592, 12228.4]], [1, 0.3], true);
    // fanned out above the beach
    row([[23600.6, 12236.4], [23599.4, 12243.5], [23599.9, 12249.8], [23601.6, 12255.2], [23605, 12260.8]], [1, 0]);
    row([[23597.4, 12238.4], [23596.2, 12244], [23596.8, 12250], [23598.6, 12255.8], [23602.4, 12263]], [1, 0]);
    row([[23594.3, 12249.8], [23594.8, 12254.4], [23597.8, 12262]], [1, 0]);
    // the terraces either side of the wave pool
    row([[23611.3, 12227.4], [23617.3, 12225], [23625.6, 12223.6], [23630, 12224]], [0, 1]);
    row([[23612.5, 12232.6], [23618.4, 12229.6], [23623, 12228.6]], [0, 1]);
    row([[23628.4, 12228.9], [23636.2, 12229.6]], [0, 1]);
    row([[23619.8, 12263.8], [23624.4, 12264], [23628.8, 12263.1], [23633, 12261], [23636.6, 12258.4], [23641, 12256.4]], [0, -1]);
    row([[23608.8, 12267.4], [23613, 12265.4], [23617.4, 12264]], [0.1, -1]);
    // white parasols by the slide pool, the bathers' tables there
    for (const x of [23665, 23668.5, 23671.8, 23675]) { s.parasol([x, 12241.4], 0xf3f0e8, 1.4); lounger([x - 0.7, 12243.6], [0, -1]); lounger([x + 0.7, 12243.6], [0, -1]); }
    // stacked rings by the white tower, blue floats and the red racks of vests
    const ring = (x: number, y: number, z: number, c: number) => turn(x, y, [[z, 0.45], [z + 0.14, 0.66], [z + 0.3, 0.45]], c);
    for (const [x, y] of [[23644.6, 12210.6], [23643.6, 12213.4], [23646, 12214.6], [23661.4, 12221], [23663, 12219.4], [23660.4, 12218.4]] as P[]) if (on([x, y])) for (let k = 0; k < 4; k++) ring(x, y, Z + k * 0.3, k % 2 ? 0x2f6fc4 : YELLOW);
    for (let k = 0; k < 9; k++) ring(23574.4 + (k % 3) * 1.25, 12260.6 + Math.floor(k / 3) * 1.2 + 4.2, Z + (k % 2) * 0.3, 0x3a8fd4);
    for (const [x, y] of [[23587.6, 12262.4], [23613, 12258.8]] as P[]) { box(x, y, [1, 0], 3, 0.5, Z, Z + 1.3, plain(0x8a6a4c)); for (let k = -1; k <= 1; k += 0.5) box(x + k * 1.2, y, [1, 0], 0.34, 0.62, Z + 0.5, Z + 1.25, plain(0xd23b2e)); }
    // the lifeguard's high chairs
    for (const q of [[23598.6, 12247.4], [23630.6, 12256], [23595, 12223.6]] as P[]) { for (const e of [-0.5, 0.5]) rod([q[0] + e, q[1]], Z, [q[0] + e * 0.5, q[1]], Z + 2.2, 0.09, WHITE); box(...q, [1, 0], 1.1, 0.9, Z + 2.1, Z + 2.3, plain(0xd23b2e, WHITE)); box(q[0], q[1] + 0.4, [1, 0], 1.1, 0.14, Z + 2.3, Z + 3.1, plain(0xd23b2e)); }
    // floats on the river, people in them
    for (let k = 3; k < RIVER.length - 1; k += 2) { const [x, y] = RIVER[k], q: P = [x + (hash(k, 71) - 0.5) * 2, y + (hash(k, 72) - 0.5) * 2]; if (!on(q) || (y < 12223 && x > 23588 && x < 23618)) continue; ring(...q, Z, k % 4 === 1 ? 0x2f6fc4 : YELLOW); turn(...q, [[Z + 0.2, 0.26], [Z + 0.75, 0.16]], 0xc9895f); }

    // ——— Aqua Play's tower: decks on posts, umbrella roofs, the tipping bucket, its own little slides ———
    const deck = (x: number, y: number, l: number, w: number, h: number) => { for (const e of [-1, 1]) for (const f of [-1, 1]) rod([x + e * l * 0.45, y + f * w * 0.45], Z, [x + e * l * 0.45, y + f * w * 0.45], Z + h + 1.3, 0.13, ORANGE); box(x, y, [1, 0], l, w, Z + h, Z + h + 0.25, plain(0xd9a520, 0xe8b830)); for (const f of [-1, 1]) box(x, y + f * w * 0.5, [1, 0], l, 0.14, Z + h + 0.25, Z + h + 1.1, plain(YELLOW)); box(x, y - w * 0.3, [1, 0], l * 0.5, w * 0.3, Z, Z + h, plain(0xf2f0ea, 0xf2f0ea)); };
    const brolly = (x: number, y: number, h: number, r: number, c: number) => { rod([x, y], Z, [x, y], Z + h, 0.14, 0x2f6fae); park.marquee([x, y], r, h, h + 1.3, [c, c, WHITE, c]); };
    deck(23578.6, 12236, 4.4, 4, 2.2); deck(23576.4, 12241, 3.4, 3.4, 2.6); deck(23582.2, 12233.6, 3.2, 3, 1.8); deck(23580.4, 12246, 3, 3, 3.1); deck(23577.2, 12231.8, 3, 2.6, 1.6);
    brolly(23585.6, 12232.4, 4.4, 2.1, 0xf4f4f0); brolly(23579.2, 12235.2, 6.2, 2.3, 0x2f86d6); brolly(23574.8, 12238.4, 4.6, 2.3, 0xe8932a); brolly(23578.8, 12242.4, 5.2, 2.4, 0x5ec8c4); brolly(23581.4, 12228.2, 4, 2, 0xc8432c); brolly(23577.6, 12248.6, 4.4, 1.9, 0x3fa65a);
    // the sloping blue roof, the green frame and the great yellow bucket above it all
    sail([[23575.2, 12233.8, Z + 5.2], [23579, 12233.8, Z + 6], [23579, 12240.4, Z + 6], [23575.2, 12240.4, Z + 5.2]], 0x1f6fd0);
    for (const [x, y] of [[23576, 12233], [23580, 12233], [23576, 12236.4], [23580, 12236.4]] as P[]) rod([x, y], Z + 2, [x, y], Z + 9.4, 0.16, 0x2f8a4a);
    for (const h of [7.2, 9.4]) for (const [a, b] of [[[23576, 12233], [23580, 12233]], [[23576, 12236.4], [23580, 12236.4]], [[23576, 12233], [23576, 12236.4]], [[23580, 12233], [23580, 12236.4]]] as [P, P][]) rod(a, Z + h, b, Z + h, 0.12, 0x2f8a4a);
    turn(23578, 12233.8, [[Z + 7.4, 0.65], [Z + 9, 1.25], [Z + 9.15, 1.25]], YELLOW);
    // blue-and-orange tube winding down on the east, the red-and-white curl, the three-coloured lanes on the west
    flume([[23582, 12233, 3.4], [23586, 12229.8, 3], [23589.6, 12231.4, 2.6], [23590.2, 12235, 2.3], [23587.4, 12236.4, 2.1], [23584.6, 12236.6, 1.8], [23584.2, 12239.4, 1.5], [23586.8, 12241.8, 1.2], [23589, 12240.4, 0.9], [23589.4, 12237.6, 0.4]], 1.15, [ORANGE, 0x1f5fbf], { tube: true, each: 1.7, post: 5 });
    flume([[23579.6, 12245, 3.4], ...s.coil([23583.4, 12247.6], 2.6, 200, 1.05, 3.2, 0.9), [23582.6, 12244, 0.4]], 1.05, [0xd23b2e, WHITE], { tube: true, each: 1.5, post: 4 });
    for (const [i, c] of [0x3fae4a, 0xf08a24, WHITE].entries()) flume([[23576 - i * 0.95, 12241.6, 2.7], [23574.2 - i * 0.8, 12245.6, 1.2], [23573 - i * 0.7, 12249.2, 0.35]], 0.9, [c], { water: false });
    flume([[23579.4, 12232, 1.8], [23582.6, 12228.2, 1], [23586.4, 12227.8, 0.35]], 1.2, [YELLOW]);
    flume([[23577.6, 12231, 1.7], [23576.4, 12227.8, 0.9], [23576.2, 12225.6, 0.3]], 1.1, [0xd23b2e, WHITE], { each: 1.2 });

    // ——— the spray island's toys ———
    const hoop = (x: number, y: number, r: number, c: number) => { const p = Array.from({ length: 7 }, (_, i): P3 => [x + Math.cos(i * 0.5236) * r, y, Z + Math.sin(i * 0.5236) * r * 1.2]); for (let i = 0; i < 6; i++) bar(p[i], p[i + 1], 0.2, c, undefined); };
    for (let k = 0; k < 4; k++) { hoop(23602.4 + k * 0.2, 12275 + k * 0.9, 1.3, 0x2a62c8); hoop(23593.6 + k * 0.5, 12270.4 - k * 0.3, 1.25, 0x2a62c8); }
    for (let k = 0; k < 3; k++) { hoop(23602.2, 12270.6 + k * 0.8, 0.9, YELLOW); hoop(23594, 12276.6 + k * 1.1, 0.8, YELLOW); }
    for (const [x, y, c] of [[23598, 12273, 0xd23b2e], [23596.8, 12275.8, 0xd23b2e], [23599.6, 12276.4, 0xd23b2e]] as [number, number, number][]) { bar([x, y, Z], [x, y, Z + 1.8], 0.16, c); bar([x, y, Z + 1.8], [x + 0.9, y + 0.4, Z + 2.2], 0.13, c); turn(x + 0.9, y + 0.4, [[Z + 2.05, 0.35], [Z + 2.35, 0.3]], YELLOW); }
    for (let k = 0; k < 16; k++) { const a = k * 2.39, r = 2 + (k % 5) * 1.05, x = SPRAY[0] + Math.cos(a) * r, y = SPRAY[1] + Math.sin(a) * r, c = pick([YELLOW, 0x3fae4a, ORANGE, 0x2f86d6], hash(k, 73)); rod([x, y], Z, [x, y], Z + 0.7, 0.1, c); turn(x, y, [[Z + 0.6, 0.3], [Z + 0.85, 0.28]], c); }

    // ——— the two white towers the slides start from ———
    /** A square of side `w` round `q`, turned along `u`. */
    const sq = (q: P, u: P, w: number, d = w): P[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): P => [q[0] + (u[0] * a * w - u[1] * b * d) / 2, q[1] + (u[1] * a * w + u[0] * b * d) / 2]);
    const block = (q: P, u: P, w: number, d: number, b: number, t: number, o = plain(IVORY, WHITE, { wall: Wall.PLAIN })) => prism(sq(q, u, w, d), Z + b, Z + t, o);
    /** An open storey: piers at the corners and between, dark inside, a cornice on top. */
    const loggia = (q: P, u: P, w: number, d: number, b: number, t: number) => {
      block(q, u, w - 2.4, d - 2.4, b, t, plain(0x6a5c50, 0x6a5c50));
      for (const a of [-0.5, -0.17, 0.17, 0.5]) for (const e of [-0.5, 0.5]) for (const [x, y] of [[a * (w - 0.7), e * (d - 0.7)], [e * (w - 0.7), a * (d - 0.7)]]) column([q[0] + u[0] * x - u[1] * y, q[1] + u[1] * x + u[0] * y], b, t, 0.34);
      block(q, u, w + 0.3, d + 0.3, t, t + 0.6); block(q, u, w + 0.9, d + 0.9, t + 0.6, t + 1.1);
    };
    /** Dark tall windows in pairs of pilasters on the faces one sees. */
    const front = (q: P, u: P, w: number, d: number, b: number, t: number, bays: number) => {
      const n: P = [u[1], -u[0]];
      for (let k = 0; k <= bays; k++) { const a = (k / bays - 0.5) * (w - 0.7); box(q[0] + u[0] * a + n[0] * d / 2, q[1] + u[1] * a + n[1] * d / 2, u, 0.6, 0.45, Z, Z + t, plain(WHITE)); }
      for (let k = 0; k < bays; k++) { const a = ((k + 0.5) / bays - 0.5) * (w - 0.7), x = q[0] + u[0] * a + n[0] * (d / 2 + 0.06), y = q[1] + u[1] * a + n[1] * (d / 2 + 0.06); box(x, y, u, 1.3, 0.16, Z + 0.2, Z + 3.4, plain(0x3d332c)); for (const h of [b, b + 5.2]) box(x, y, u, 1.15, 0.16, Z + h, Z + h + 2.8, plain(0x5a6772, 0x5a6772, { neon: 0xffd48a })); }
    };
    if (on([23651.4, 12204.6])) {   // the tower with the dome
      const q: P = [23651.6, 12204.8], u: P = [0.97, -0.25];
      block(q, u, 10, 10, -0.2, 16.6); front(q, u, 10, 10, 5.4, 16.6, 3); block(q, u, 10.7, 10.7, 4.2, 4.7); block(q, u, 10.8, 10.8, 16.6, 17.4);
      loggia(q, u, 10, 10, 17.4, 21.8);
      turn(...q, [[Z + 22.9, 4.4], [Z + 24, 4.4], [Z + 24.1, 4.9], [Z + 24.4, 4.9]], IVORY);
      turn(...q, [[Z + 24.4, 4.5], [Z + 25.8, 4.3], [Z + 27.2, 3.6], [Z + 28.3, 2.5], [Z + 29.1, 1.1], [Z + 29.4, 0.45], [Z + 30, 0.55], [Z + 30.4, 0.12], [Z + 32, 0.08]], 0xf7f6f2);
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, rib = ([[24.4, 4.56], [25.8, 4.36], [27.2, 3.66], [28.3, 2.56], [29.1, 1.16]] as P[]).map(([h, r]): P3 => [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, Z + h]); for (let k = 0; k < 4; k++) bar(rib[k], rib[k + 1], 0.13, 0xd9d6cc, i % 2 ? 0xc89cff : 0xffe2b8); }
      for (const e of [-1, 1]) for (const f of [-1, 1]) turn(q[0] + (u[0] * e - u[1] * f) * 4.9, q[1] + (u[1] * e + u[0] * f) * 4.9, [[Z + 22.9, 0.45], [Z + 23.6, 0.5], [Z + 24.3, 0.1]], WHITE);
    }
    if (on([23756.6, 12202.6])) {   // the tower with the pediment
      const q: P = [23756.6, 12202.8], u: P = [0.88, -0.475], n: P = [u[1], -u[0]];
      block(q, u, 11.6, 12, -0.2, 15.6); front(q, u, 11.6, 12, 5.4, 15.6, 3); block(q, u, 12.2, 12.6, 4.2, 4.7); block(q, u, 12.4, 12.8, 15.6, 16.4);
      loggia(q, u, 11.4, 11.8, 16.4, 20.6);
      for (const e of [-5.6, 5.6]) for (let a = -5.4; a <= 5.4; a += 1.35) rod([q[0] + u[0] * a + n[0] * e, q[1] + u[1] * a + n[1] * e], Z + 16.4, [q[0] + u[0] * a + n[0] * e, q[1] + u[1] * a + n[1] * e], Z + 17.5, 0.07, WHITE);
      // the little temple on the roof: two pairs of columns round a dark doorway, a gable to the front
      block(q, u, 4, 2.6, 21.7, 24.6, plain(0x6a5c50, 0x6a5c50));
      for (const a of [-3, -2, 2, 3]) for (const e of [-1.6, 1.6]) column([q[0] + u[0] * a + n[0] * e, q[1] + u[1] * a + n[1] * e], 21.7, 24.6, 0.32);
      block(q, u, 7.4, 4.4, 24.6, 25.4);
      for (const e of [-1, 1]) sail([[q[0] + u[0] * 4 * e + n[0] * 2.5, q[1] + u[1] * 4 * e + n[1] * 2.5, Z + 25.4], [q[0] + n[0] * 2.5, q[1] + n[1] * 2.5, Z + 27.6], [q[0] - n[0] * 2.5, q[1] - n[1] * 2.5, Z + 27.6], [q[0] + u[0] * 4 * e - n[0] * 2.5, q[1] + u[1] * 4 * e - n[1] * 2.5, Z + 25.4]], 0xf7f3ea);
      for (let k = 0; k < 7; k++) { const w = 7.6 * (1 - k / 7); box(q[0] + n[0] * 2.2, q[1] + n[1] * 2.2, u, w, 0.3, Z + 25.4 + k * 0.3, Z + 25.7 + k * 0.3, plain(IVORY)); }
      turn(q[0] + n[0] * 2.45, q[1] + n[1] * 2.45, [[Z + 26, 0.45], [Z + 26.6, 0.45]], 0xc9b98f);
    }

    // ——— the slides of the west tower ———
    const tube = (l: P3[], colours: number[], w = 2, each = 2.6) => flume(l, w, colours, { tube: true, each, post: 7.5, legs: STEEL, neon: undefined });
    const open = (l: P3[], colours: number[], w = 2, each = 3) => flume(l, w, colours, { each, post: 7, legs: STEEL });
    // the orange-and-white tube that swings out to the bowl
    tube([[23653.6, 12207.6, 17.8], [23655.4, 12201.8, 17.6], [23662, 12200.2, 17], [23667.4, 12201.4, 16.4], [23668.3, 12206.4, 15.6], [23664.6, 12211.2, 14.8], [23659.6, 12214.4, 14], [23660.4, 12219.8, 13], [23664.8, 12220.4, 12.2], [23670, 12218.6, 11.6], [23679.6, 12216, 10.8], [23685.8, 12215.8, 10], [23690.6, 12220.8, 9.4], [23691, 12226.4, 8.8], [23689, 12231.4, 8], [23685.6, 12233.6, 7.4]], [ORANGE, WHITE], 2.3, 2.2);
    // the bowl: a flared rim of orange and white slices on a ring of legs, open to the sky, its drain in the middle
    if (on([23681, 12231])) {
      const [bx, by] = [23681.2, 12231.4], R = 6.2, slice = (i: number) => (i % 2 ? WHITE : ORANGE);
      s.add({ k: "lathe", x: bx, y: by, prof: [[Z + 4.2, 1.2], [Z + 4.6, 3.4], [Z + 5.6, 5.3], [Z + 6.7, R], [Z + 7.4, R - 0.15]], tex: Tex.PLAIN, c: ORANGE, gores: [ORANGE, WHITE, ORANGE, WHITE, ORANGE, WHITE, ORANGE, WHITE], seed: 9 });
      for (let i = 0; i < 12; i++) { const a = i * 0.5236, b = a + 0.5236, p = (r: number, t: number, h: number): P3 => [bx + Math.cos(t) * r, by + Math.sin(t) * r, Z + h];
        sail([p(1.3, a, 6.3), p(R - 0.5, a, 7.45), p(R - 0.5, b, 7.45), p(1.3, b, 6.3)], slice(i));
        bar(p(R, a, 7.6), p(R, b, 7.6), 0.34, slice(i)); }
      turn(bx, by, [[Z + 6.2, 1.35], [Z + 6.9, 1.2], [Z + 7.1, 0.9]], ORANGE); turn(bx, by, [[Z + 7.1, 0.7], [Z + 7.15, 0.6]], 0x6a3418);
      for (let i = 0; i < 8; i++) { const a = i * 0.785; rod([bx + Math.cos(a) * 4.4, by + Math.sin(a) * 4.4], Z, [bx + Math.cos(a) * 4.4, by + Math.sin(a) * 4.4], Z + 5.6, 0.2, STEEL); }
      tube([[23679.4, 12230, 4.2], [23676.4, 12228.4, 3.2], [23672, 12228.4, 1.9], [23667.2, 12230.8, 0.5]], [ORANGE, WHITE], 1.9, 1.8);
    }
    // the great striped loop in yellow and white
    tube([[23656, 12208.6, 16.4], [23660.4, 12205.4, 15.4], [23665, 12205.6, 14.2], [23668.8, 12208, 13.4], [23672.6, 12208.8, 12.6], [23676.6, 12207.4, 12], [23679.8, 12203.2, 11.4], [23685.6, 12198.4, 11], [23691.2, 12200.8, 10.2], [23692.4, 12207.6, 9.2], [23688.6, 12212, 8.2], [23683.2, 12213.8, 7.2], [23679.8, 12216.6, 6], [23675.2, 12218.2, 4.2], [23669.6, 12219.6, 2.2], [23665.4, 12223.6, 0.5]], [YELLOW, CREAM, GOLD], 1.9, 2.4);
    // the open yellow snake inside it
    open([[23656.4, 12207, 15], [23667.8, 12207.4, 13.6], [23672.6, 12202.4, 13], [23675.2, 12205.6, 12.5], [23674.4, 12209, 12], [23679.6, 12208, 11], [23683, 12210.8, 10], [23681.6, 12214.2, 9], [23676.4, 12214.4, 8], [23670.4, 12212.4, 7], [23666.2, 12213.4, 6], [23663.4, 12217.2, 4], [23663.6, 12221, 2], [23662.6, 12224.6, 0.4]], [YELLOW, GOLD], 1.9);
    // the boomerang: a broad yellow chute that runs up a standing wall at its far end
    ramp(s, [[23664.6, 12227, 0.35], [23670, 12224.6, 0.7], [23676.8, 12222, 1.4], [23684, 12219.2, 2.6], [23690.7, 12217, 4.4], [23696.6, 12215, 6.8], [23701.4, 12213.6, 9.6], [23704, 12212.8, 12.4], [23705, 12212.4, 14]], 6, [0xfccb3c, 0xfccb3c, YELLOW], 3.2, 0, GOLD, 1);
    // the white curve and the brown-striped tube beside it, into the pool
    open([[23657, 12212, 6], [23662.4, 12218.2, 3], [23662.6, 12222.4, 1.4], [23660.6, 12226.6, 0.35]], [WHITE], 2);
    tube([[23657.4, 12209.6, 12], [23667, 12216.6, 7], [23668, 12221, 3.4], [23665.6, 12226, 0.6]], [BROWN, YELLOW, CREAM], 1.7, 2);
    // the curls before the tower's face, and the brown spiral on its west side
    tube([[23655, 12209.6, 17], [23652.8, 12213.4, 15], [23650.6, 12219.4, 11], [23650.8, 12223.6, 8], [23653.6, 12225.6, 6], [23656.2, 12223, 5], [23656.4, 12218.4, 4], [23654.8, 12214.6, 3], [23652, 12213, 2], [23649.6, 12216, 1], [23650.4, 12221.6, 0.4]], [YELLOW, CREAM, GOLD], 1.8, 2.2);
    open([[23647.6, 12208.6, 18], [23648.6, 12213.8, 15.6], ...s.coil([23645.2, 12215.6], 3.6, 0, 1.9, 14.4, 3), [23646.6, 12220, 1.2], [23648.2, 12222.4, 0.35]], [BROWN, 0xc9782a], 1.9, 4);

    // ——— the slides of the east tower: the striped four-lane racer, the yellow and white straight lanes, the coils between ———
    ramp(s, [[23674.2, 12251.2, 0.45], [23683.9, 12246.2, 0.8], [23694.5, 12241, 2], [23704.3, 12236.6, 5], [23712.5, 12233, 8.4], [23720, 12230, 11], [23728, 12226, 12.6], [23737, 12220, 14.6], [23747, 12212, 16.4], [23752.6, 12207.6, 17]], 5.6, [0x9b4a34, 0x9b4a34, GOLD, CREAM, ORANGE, 0xf6ead2], 2.4, 4, 0xc9803a, 0.55);
    for (const [c, l] of [
      [YELLOW, [[23699.4, 12234.2, 0.5], [23709.2, 12229.6, 0.8], [23716.4, 12226, 3], [23723.4, 12221.6, 8.6], [23735, 12216, 13.4], [23750.6, 12207, 16.8]]],
      [GOLD, [[23697.8, 12232, 0.5], [23707, 12227.6, 0.8], [23714, 12224, 3], [23721, 12219.4, 8], [23733, 12213, 13], [23751, 12204, 16.8]]],
      [0xfaf4e4, [[23697, 12228.4, 0.5], [23705.6, 12224.6, 0.8], [23712, 12222, 2.6], [23716.4, 12220.4, 5.6], [23719.6, 12216, 8.4], [23728, 12210, 12], [23740, 12207.4, 14.6], [23752, 12201, 16.8]]],
    ] as [number, P3[]][]) {
      open(l, [c], 1.75);
      const [x, y] = l[0], [x1, y1] = l[1], d = Math.hypot(x - x1, y - y1); if (on([x, y])) box(x + ((x - x1) / d) * 1.1, y + ((y - y1) / d) * 1.1, [(x - x1) / d, (y - y1) / d], 2.2, 2.1, Z, Z + 1, plain(c, c));
    }
    // the white lane's little coil and the yellow one that drops into it
    open([[23750, 12204.6, 16.6], [23743.6, 12204, 12.6], ...s.coil([23744.6, 12207.6], 3.2, 270, -1.1, 11.4, 6.4), [23737, 12204.6, 5.2], ...s.coil([23728.6, 12210], 3.6, -20, 1.15, 4.6, 1.8), [23720.4, 12216.6, 1], [23711, 12222.6, 0.5], [23703, 12226.6, 0.4]], [YELLOW, CREAM], 1.7, 4);
    // tubes out of the tower's arches, curling over the head of the racer
    tube([[23752, 12207.6, 18], [23746, 12215.4, 17], [23739.6, 12215.8, 16], [23737.4, 12220.6, 15]], [BROWN, GOLD], 1.7, 3);
    tube([[23754, 12209, 18.4], [23752.4, 12217, 17.4], [23746.8, 12221.4, 16.4], [23741.6, 12219, 15.4], [23740.4, 12214.6, 15]], [ORANGE, CREAM], 1.7, 3);
    open([[23759.6, 12207, 18], [23762.4, 12212.4, 14.4], ...s.coil([23757.6, 12214.6], 4.4, 0, 1.8, 13.4, 4), [23755, 12218, 2.4], [23745, 12216.4, 1], [23736, 12217.6, 0.4]], [ORANGE, GOLD], 1.9, 3.4);
    // steel trestles under the high run of the racer
    for (let k = 0; k <= 7; k++) { const x = 23708 + k * 6.2, y = 12235 - k * 3.6 - (k > 4 ? (k - 4) * 0.9 : 0), h = 6 + k * 1.5; for (const e of [-2.4, 2.4]) rod([x + e * 0.46, y + e * 0.88], Z, [x + e * 0.46, y + e * 0.88], Z + h, 0.2, STEEL); rod([x - 1.1, y - 2.1], Z + h * 0.55, [x + 1.1, y + 2.1], Z + h * 0.55, 0.12, STEEL); }

    // ——— huts of thatch behind the slides ———
    for (const q of [[23636.2, 12206.4], [23629.4, 12206.2], [23622.8, 12206.4], [23705.4, 12206.8], [23711.4, 12207.6]] as P[]) s.cabin(q, [1, 0], 4.4, 0x8a6a4a, false);

    // ——— the classical halls at the west end ———
    /** A hall with white walls, tall windows, a cornice and a hipped roof of brown tiles. */
    const hall = (q: P, u: P, l: number, w: number, h: number) => {
      prism(sq(q, u, l, w), Z, Z + h, { roof: Roof.FLAT, wall: Wall.PLAIN, wc: IVORY, rc: IVORY });
      prism(sq(q, u, l + 0.7, w + 0.7), Z + h, Z + h + 0.35, plain(WHITE));
      prism(sq(q, u, l + 0.4, w + 0.4), Z + h + 0.35, Z + h + 0.45, { roof: Roof.HIP, slope: 0.46, wc: 0x876052, rc: 0x92695a });
      const down: P = u[0] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]];
      for (let a = -l / 2 + 1.6; a < l / 2 - 0.8; a += 2.7) box(q[0] + u[0] * a + down[0] * (w / 2 + 0.05), q[1] + u[1] * a + down[1] * (w / 2 + 0.05), u, 1.1, 0.14, Z + 0.7, Z + 2.9, plain(0x4a5a66, 0x4a5a66, { neon: 0xffd48a }));
    };
    hall([23541.2, 12217.6], [0.999, -0.045], 37, 9.2, 5);
    hall([23532.2, 12241.6], [0.17, 0.985], 24, 9.8, 4.6);
    hall([23546, 12230.6], [0.977, -0.21], 17, 8.2, 4.4);
    // the white flat-roofed arcade before the long hall, its columns to the road
    prism([[23523, 12205.4], [23556, 12204.6], [23556, 12213], [23523, 12213.6]], Z + 3.2, Z + 3.8, plain(WHITE, 0xf7f5f0));
    prism([[23523.4, 12208], [23555.6, 12207.4], [23555.6, 12213], [23523.4, 12213.4]], Z, Z + 3.2, plain(IVORY, IVORY, { wall: Wall.PLAIN }));
    colonnade([[23524, 12205.9], [23555.4, 12205.2]], 3.3, { gap: 3.2, r: 0.3, deep: 0.8, beam: 0.6 });
    // the gable front of the middle hall with its row of columns, white posts in the yard
    for (let x = 23533; x <= 23552; x += 3.4) { turn(x, 12223.6, [[Z, 0.38], [Z + 0.3, 0.3], [Z + 3.8, 0.26], [Z + 4, 0.38]], WHITE, Tex.FLUTES); }
    // the white tent roof on its mast beside them
    prism([[23538.8, 12252], [23554.6, 12243.6], [23555, 12234.8], [23536.8, 12237.6]], Z + 3, Z + 3.3, { roof: Roof.TENT, slope: 0.5, wc: 0xeae7e0, rc: 0xf7f5f0 });
    for (const q of [[23539.4, 12251], [23554, 12243.4], [23554.4, 12235.4]] as P[]) rod(q, Z, q, Z + 3.2, 0.14, STEEL);
    rod([23543.6, 12245.6], Z + 3, [23543.6, 12245.6], Z + 9, 0.2, 0x59606a);
    // the red-roofed stall by the path, the ring of palms
    box(23553.6, 12263.6, [0.94, -0.34], 4.4, 3.6, Z, Z + 2.6, plain(0xf0ebe0, 0xf0ebe0, { wall: Wall.PLAIN }));
    prism(sq([23553.6, 12263.6], [0.94, -0.34], 5.2, 4.4), Z + 2.6, Z + 2.8, { roof: Roof.HIP, slope: 0.65, wc: 0xa8352c, rc: 0xbc3f32 });

    // ——— palms and clear single trees ———
    for (const [i, q] of ([
      // west garden and path
      [23534, 12257.6], [23538.6, 12254.4], [23536, 12260], [23529, 12266], [23533, 12271], [23544, 12268.6], [23547.6, 12271.2], [23525, 12252], [23526.6, 12260], [23556, 12216], [23558.4, 12231], [23561, 12223], [23552, 12256], [23546, 12262],
      // by the river and the road
      [23591, 12290], [23605.4, 12289.4], [23616, 12281], [23623, 12279], [23630.6, 12278.6], [23637, 12276], [23644, 12272.6], [23650.6, 12267], [23653.6, 12261.4], [23612, 12286.6], [23599.6, 12292.6], [23624.4, 12282.4],
      // round the slides
      [23654.4, 12245], [23659.6, 12243.4], [23677, 12235], [23681.6, 12236.4], [23670, 12216.6], [23673, 12205], [23694, 12210], [23698, 12204], [23713, 12209], [23718, 12205], [23697, 12223], [23737, 12199], [23769, 12201], [23776, 12198], [23781, 12199.6], [23614, 12210.8], [23620, 12209.6], [23556, 12209], [23569, 12214.6],
    ] as P[]).entries()) palm(q, 6.5 + hash(i, 81) * 3.5, 900 + i, 2.3 + hash(i, 82) * 0.6);
    // shrubs and young trees in the beds
    for (const [j, p] of GREEN.entries()) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let y = Math.min(...ys), r = 0; y < Math.max(...ys); y += 2.3, r++) for (let x = Math.min(...xs) + (r % 2) * 1.3; x < Math.max(...xs); x += 2.6) { const k = Math.round(x * 7 + y * 131) + j, q: P = [x + hash(k, 83) - 0.5, y + hash(k, 84) - 0.5]; if (!inside(p, ...q) || !on(q) || hash(k, 85) > 0.62 || !s.clear(...q, 0.6)) continue; if (hash(k, 86) < 0.14) s.tree(q, 1.5 + hash(k, 87), "leaf", k); else s.bush(...q, 0.55 + hash(k, 87) * 0.6, k); } }
    // trees between the river and the road, shrubs tucked into the rocks of the banks
    for (const [i, [x, y, r]] of ([[23590, 12288.6, 1.8], [23608, 12288.4, 2.2], [23612.6, 12283.4, 1.9], [23620, 12281.4, 2.3], [23627, 12277.6, 1.9], [23633.6, 12275.8, 2.4], [23641, 12273.4, 1.9], [23647.6, 12270.6, 2.3], [23652, 12264.6, 2.1], [23655.6, 12262.6, 1.7], [23556, 12262.6, 1.6], [23560.6, 12258, 1.4], [23558.4, 12216.6, 2.2], [23562.4, 12213.6, 1.8], [23619, 12210.8, 1.7], [23627, 12211.6, 1.9]] as [number, number, number][]).entries()) if (on([x, y])) s.tree([x, y], r, "leaf", 700 + i);
    for (const side of [3.6, -3.7]) walk(bank(side), 3.1, 1, (x, y, _dx, _dy, at) => { const k = Math.round(at * 5 + side * 11); if (on([x, y]) && hash(k, 91) < 0.34 && !clear([x, y]) && !inside(SPLASH, x, y) && !inside(PLAY, x, y) && !inside(arc(SPRAY, 8, 0, 360, 20), x, y)) s.bush(x, y, 0.55 + hash(k, 92) * 0.55, k); });
    // the wooden palisade behind the river, hung with flowers
    walk([[23576, 12285.4], [23588, 12294.6], [23600, 12297.8], [23630, 12281.6], [23655, 12268.4]], 0.7, 0, (x, y, _dx, _dy, at) => { if (!on([x, y]) || y > 12298) return; rod([x, y], Z, [x, y], Z + 2.5 + hash(Math.round(at * 3), 88) * 0.4, 0.28, pick([0x7a573a, 0x8a6442, 0x6b4a32], hash(Math.round(at * 3), 89))); if (hash(Math.round(at * 3), 90) < 0.06) s.bush(x, y - 0.6, 0.8, Math.round(at), Z + 1.6); });
    // lamps along the paths
    for (const q of [[23600, 12259.6], [23611, 12264.6], [23596.4, 12226.4], [23654, 12256], [23673, 12231], [23689, 12223.6], [23546, 12255], [23557, 12236], [23570, 12276.5], [23640, 12274], [23566, 12256.6], [23593, 12267], [23616, 12227], [23631, 12260], [23645, 12216], [23662, 12243], [23698, 12227], [23721, 12213], [23742, 12199.6], [23531, 12204], [23550, 12204], [23610, 12281], [23576, 12215]] as P[]) s.lamp(q, 4.2);
    // coloured lamps on the rocks after dark
    for (const [i, [x, y, h]] of ([[23650.6, 12236.6, 3.6], [23652, 12231.4, 3], [23664.6, 12258.6, 6.6], [23631, 12209.6, 3.8], [23644, 12243, 1.6]] as [number, number, number][]).entries()) bar([x, y, Z + h], [x, y, Z + h + 0.25], 0.22, 0x8a6a58, i % 2 ? 0xc070ff : 0xff6fae);

    // ——— people ———
    // bathers in the waves and children in Aqua Play's shallows
    for (const [p, n, seed] of [[WAVE, 46, 601], [PLAY, 30, 602]] as [P[], number, number][]) for (let k = 0, put = 0; k < n * 6 && put < n; k++) {
      const x = Math.min(...p.map(q => q[0])) + hash(seed, k, 93) * 42, y = Math.min(...p.map(q => q[1])) + hash(seed, k, 94) * 33; if (!inside(p, x, y) || !on([x, y])) continue; put++;
      turn(x, y, [[Z + 0.06, 0.32], [Z + (p === PLAY ? 0.95 : 0.6), 0.22]], pick([0xc9895f, 0x8a5a40, 0xd9a07a], hash(seed, k, 95))); if (put % 7 === 0) ring(x + 1.1, y, Z + 0.05, pick([YELLOW, 0xe58fa8, 0x2f86d6], hash(seed, k, 96)));
    }
    s.crowd([[23594, 12262], [23604, 12263], [23608, 12270], [23592, 12266]], 5, 501);
    s.crowd([[23593, 12228], [23600, 12232], [23598, 12262], [23592, 12256]], 7, 502);
    s.crowd([[23660, 12248], [23674, 12233], [23696, 12224], [23700, 12229], [23670, 12252], [23662, 12258]], 14, 503);
    s.crowd([[23524, 12248], [23550, 12250], [23550, 12275], [23524, 12270]], 10, 504);
    s.crowd([[23636, 12209], [23648, 12214], [23646, 12219], [23636, 12216]], 4, 505);
  },
  tree(x, y, r, k) { return WOODED(x, y) && !inside(SPLASH, x, y) ? (k < 0.4 && r < 3 ? "palm" : k < 0.55 ? "bush" : "leaf") : null; },
};

/** A broad chute through [x, y, height]: banded in `colours`, every `each` metres the next; `lanes` parted by ridges (0: only its two sides, raised `side` metres), posts under it. */
function ramp(s: Stage, path: P3[], w: number, colours: number[], each: number, lanes: number, ridge: number, side: number) {
  const park = parkKit(s), l = s.bend(path, 6), g = s.heightAt(path[0][0], path[0][1]); let at = 0, stood = 0;
  for (let i = 0; i + 1 < l.length; i++) {
    const [x0, y0, z0] = l[i], [x1, y1, z1] = l[i + 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.02 || !s.on([x0, y0])) continue;
    const n: P = [-(y1 - y0) / d, (x1 - x0) / d], c = colours[Math.floor(at / each) % colours.length], q = (x: number, y: number, z: number, e: number): P3 => [x + n[0] * e, y + n[1] * e, g + z];
    park.sail([q(x0, y0, z0 + 0.25, -w / 2), q(x1, y1, z1 + 0.25, -w / 2), q(x1, y1, z1 + 0.25, w / 2), q(x0, y0, z0 + 0.25, w / 2)], c, { thick: 0.45 });
    const m = lanes || 1; for (let k = 0; k <= m; k++) { const e = -w / 2 + (k * w) / m, edge = k === 0 || k === m, h = edge ? side : side * 0.6; park.bar(q(x0, y0, z0 + h, e), q(x1, y1, z1 + h, e), edge ? 0.26 : 0.17, edge ? ridge : pick([ridge, CREAM], (Math.floor(at / each) % 2) * 0.9)); }
    at += d; stood += d; if (stood > 4.5 && z0 > 1.2) { stood = 0; for (const e of [-w * 0.42, w * 0.42]) park.bar([x0 + n[0] * e, y0 + n[1] * e, g - 0.2], q(x0, y0, z0, e), 0.2, STEEL); }
  }
}
