// Masha and the Bear, Land of Laughter. Measured from the satellite picture of 2026, from two drone photographs of the land and a night view from
// the south laid onto it (their cameras solved from the big hall, the log house, the channel and the carousel), from the park's own pictures of
// each ride and from its drawn map. North: the big and the small grey hall of A Joyful Journey, their front painted as a winter wood; the boats'
// turquoise channel with its lily pond, the snow cave and the stumps it dives into; the Bear's tree house; the yellow log house with its red tin
// roof; the green queue house, the Splash stand, the circus wagon and the rock with the land's name. South: the Zippy Zappy coaster, the Happy
// Chair, the Happy Carousel, the circus tent, a sail roof, game booths and the gardens between them.
import { CP, type P, PPM, SP, X0, Y0 } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { arc, left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { plain } from "../dumlupinar.ts";
import { wide } from "../signs.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { type P3, parkKit, STONE } from "./kit.ts";
import { ZONES } from "./zones.ts";

const BARK = [0xa0877a, 0x8f766a, 0xae968a, 0x80685e], BOUGH = [0x7a655a, 0x6b564c, 0x857064], SNOW = [0xf7f8fa, 0xe9eef3, 0xdfe7ee], PETALS = [0xf2d22e, 0xe86a9a, 0xd23b5a, 0xf4f1ea, 0xc04fa0];
const at = ([x, y]: P, u: P, a: number, b = 0): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b];
const ring = (c: P, r: number, n: number, from = 0): P[] => Array.from({ length: n }, (_, k): P => { const a = from + (k / n) * 6.2832; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
/** An irregular ring round a point, for rocks, mounds and beds. */
const lump = (c: P, r: number, n: number, seed: number, ry = 1): P[] => Array.from({ length: n }, (_, k): P => { const a = (k / n) * 6.2832, q = r * (0.82 + hash(seed, k, 4101) * 0.34); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * ry]; });

// ---- where things stand ---------------------------------------------------------------------------------
const HALL: P[] = [[23186, 12774], [23224.6, 12766.4], [23221, 12784.5], [23190, 12791]], SMALL: P[] = [[23182, 12798], [23199, 12794.4], [23201, 12804], [23183.6, 12808]];
/** The log house: its front corners and back corners (its front looks south-south-west). */
const HOUSE: P[] = [[23205, 12744], [23216.5, 12737.8], [23221.4, 12747.3], [23209.9, 12753.5]];
const QUEUE: P = [23199, 12747], QUEUE_U = unit([0, 0], [0.9, -0.43]);
/** The tree house: the middle of its wooden front, along the front, and out of it (east-south-east). */
const BEAR: P = [23182.8, 12733], FRONT: P = [0.64, 0.77], OUT: P = [0.77, -0.64];
/** The stump: flat behind its boarded front, swelling and rounding off to the back. */
const BODY: P[] = ([[0, -5.6], [0, 5.2], [-2.5, 6.3], [-5, 5.6], [-7.6, 6.2], [-10.4, 5.2], [-12.4, 5.5], [-14.4, 3.4], [-15.2, 0.6], [-14.4, -2.8], [-12, -5.2], [-10, -4.8], [-7, -6.2], [-4, -5.5], [-2, -6.4]] as P[]).map(([o, e]) => at(at(BEAR, OUT, o), FRONT, e));
const CAROUSEL: P = [23193.3, 12652.4], CHAIR: P = [23174.4, 12657.6], CIRCUS: P = [23153, 12646], ZIPPY: P = [23176, 12683], ZIPPY_U = unit([0, 0], [0.42, -0.91]);
const ZIPPY_FLOOR: P[] = [[23156, 12672], [23170, 12669], [23177.5, 12672], [23175, 12680], [23172, 12690], [23173.5, 12697], [23166, 12700], [23157, 12698], [23153.5, 12686]];
const SAIL: P[] = [[23149.5, 12661], [23158, 12659.5], [23166, 12664.5], [23160.5, 12669], [23151.5, 12669.8]];
/** The boats' channel: from behind the log house round the lily pond, under the fallen trunk and round the west of the tree house. */
const LANE: P[] = [[23199, 12750.5], [23196.5, 12754.8], [23193, 12758], [23188.5, 12758.8], [23184.5, 12757], [23181.5, 12753], [23177.5, 12750.3], [23172.5, 12748.8], [23166.5, 12746], [23161, 12742.5], [23156.5, 12738.5], [23153.4, 12733], [23152.6, 12727], [23155.5, 12722.3], [23161, 12720], [23167.5, 12719.6]];
const POND: P[] = [[23167, 12757.6], [23170, 12761], [23174.5, 12763], [23179, 12762.2], [23182.6, 12765], [23185.4, 12763.6], [23184.8, 12759.8], [23182, 12756.5], [23178, 12753.8], [23173, 12752.2], [23168.4, 12752.8]];
const SNOWPOOL: P[] = [[23195.4, 12764.8], [23196.6, 12761], [23199.8, 12758.6], [23203.8, 12759.4], [23206.8, 12762.6], [23207.4, 12764.8]];
const SNOWDECK: P[] = [[23192.4, 12758.5], [23198.5, 12754.8], [23204.5, 12755.6], [23209.5, 12761], [23209, 12769], [23200, 12771.6], [23193.5, 12768]];
/** The bark mounds the boats dive into, and where their mouths look. */
const MOUNDS: [P, number, number, P][] = [[[23187.2, 12768.2], 4.4, 5.6, [23184.6, 12764.8]], [[23211.5, 12765], 3.2, 4.2, [23208.4, 12763.4]], [[23219.6, 12760.4], 3.4, 4.6, [23218, 12757]]];
/** Round the island of flowers where the boats come out, at the east end. */
const EAST: P = [23218.4, 12752.6];
/** The rock with the land's name, in its fenced bed south of the yard. */
const CRAG: P[] = [[23200.8, 12717.6], [23204, 12714.8], [23208.6, 12715.4], [23211, 12719.5], [23208.6, 12723], [23203.6, 12722.2]];
const BED: P[] = [[23197, 12718], [23197.6, 12714.6], [23202, 12711.4], [23206.5, 12710.6], [23208.8, 12714], [23210.2, 12720], [23209, 12725.6], [23203, 12726.6], [23198.4, 12723]];
const CIRCLE: P = [23186.6, 12723.6];
/** Gardens: what of the zone is planted, with how thickly. */
const GARDENS: [P[], number][] = [
  [[[23141, 12733], [23143, 12700], [23150, 12698], [23156, 12701], [23152, 12716], [23149, 12730], [23147, 12740]], 0.95],   // beside the orchard
  [[[23161.5, 12764], [23166, 12769], [23178, 12771], [23185, 12773], [23182.5, 12766], [23174, 12764.6], [23167, 12762.5], [23161, 12758]], 0.95],
  [[[23145, 12741], [23156, 12750], [23166, 12762], [23161, 12764], [23149, 12749], [23142, 12738]], 0.8],
  [[[23155, 12706], [23166, 12714.5], [23178, 12715.5], [23182, 12721], [23174, 12727], [23167, 12723.5], [23158, 12716]], 0.9],   // south of the sheds
  [[[23141, 12674], [23150, 12672], [23152, 12685], [23154, 12697], [23143, 12698]], 0.7],
  [[[23178.5, 12670], [23186, 12668.5], [23193.5, 12670], [23195, 12684], [23195.5, 12697], [23193, 12706], [23183, 12709], [23174, 12707], [23175, 12694], [23181, 12690]], 0.9],   // between the path and the coaster
  [[[23166, 12701], [23174, 12700], [23173, 12707], [23165, 12706]], 0.8],
  [[[23141, 12652], [23145, 12655], [23149, 12658], [23148, 12671], [23141, 12670]], 0.9],
  [[[23161, 12636.8], [23182, 12640.5], [23182, 12646], [23174, 12645], [23168, 12646], [23163, 12646]], 0.95],
  [[[23158, 12662], [23167, 12666], [23176, 12669.5], [23172, 12671], [23166, 12671], [23160, 12669.5]], 0.8],
  [[[23182.5, 12662], [23186.5, 12663.5], [23180, 12669], [23178.8, 12666]], 0.9],
  [[[23214, 12741], [23217.5, 12737], [23221, 12740], [23222.5, 12750], [23219, 12746]], 0.55],
];

/** A board with a name, one map pixel to a dot of its letters, set exactly on the pixel grid so that no dot is lost. */
function nameboard(s: Stage, x: number, y: number, z: number, text: string, ink: number, back: number) {
  const w = (wide(text) + 4) / PPM, left = Math.round((x - w / 2 + X0) * PPM) / PPM - X0, face = (Y0 - (y - 0.2) * SP) * PPM;
  s.board(left + w / 2 + 0.002, y, (face - Math.round(face - z * CP * PPM)) / (CP * PPM) + 0.002, text, 1, ink, back);
}

/** Everything that stands where the satellite saw crowns that are not: the trees are planted by hand. */
const built = (x: number, y: number) => GARDENS.some(([p]) => inside(p, x, y)) || (y > 12714 && y < 12768 && x > 23150 && x < 23225) || (y > 12770 && x > 23175) || Math.hypot(x - CAROUSEL[0], y - CAROUSEL[1]) < 10 || Math.hypot(x - CHAIR[0], y - CHAIR[1]) < 8.5 || Math.hypot(x - CIRCUS[0], y - CIRCUS[1]) < 10 || Math.hypot(x - ZIPPY[0], y - ZIPPY[1]) < 9 || inside(ZIPPY_FLOOR, x, y) || inside(SAIL, x, y);

// ---- the ground ------------------------------------------------------------------------------------------
function ground(g: Parameters<NonNullable<Resort["ground"]>>[0]) {
  const { paint, way, ring: edge } = g;
  paint(ZONES.masha, C.LAWN);
  for (const [p, thick] of GARDENS) paint(p, thick > 0.85 ? C.GARDEN : C.LAWN);
  // bare ground behind the halls
  paint([[23161.5, 12766], [23169, 12789.5], [23180.5, 12809], [23202.4, 12807], [23224.4, 12789.6], [23224.4, 12766.6], [23200, 12771], [23186, 12774], [23178, 12772]], C.EARTH);
  // the terracotta yard before the tree house and the log house, and the paths out of it
  paint([[23196, 12708], [23204, 12706], [23205.6, 12712], [23206.6, 12718], [23210.6, 12730], [23214, 12738.5], [23209, 12743], [23196, 12747], [23190, 12750], [23184, 12746], [23186.5, 12737], [23183, 12730], [23180, 12723], [23182, 12716], [23190, 12711]], C.CLAY);
  way([[23211.5, 12733], [23214, 12741], [23217.4, 12747]], 3, C.CLAY); way([[23183, 12717], [23173, 12710.5], [23164, 12708], [23153, 12703], [23145, 12699]], 3.6, C.CLAY); way([[23181, 12722], [23177, 12727]], 3, C.CLAY);
  // the wide way south to the carousel, the plaza round it and the walks west
  paint([[23193, 12667], [23194, 12660], [23204, 12652], [23204.8, 12668], [23204.4, 12690], [23204.6, 12707], [23195.5, 12709], [23196.6, 12697], [23195.6, 12680]], C.TERRACE);
  paint([[23181.5, 12646], [23200, 12645.6], [23213.4, 12650.2], [23207.4, 12664], [23204, 12668], [23195, 12668.4], [23184.6, 12665.5], [23180.5, 12655]], C.TERRACE);
  way([[23188, 12665], [23182.5, 12668.5], [23179.5, 12672.5], [23178.6, 12677]], 3.4, C.TERRACE); way([[23183, 12649], [23173, 12648], [23165, 12649], [23160, 12652.5], [23157, 12658], [23158.5, 12663]], 4.2, C.TERRACE); way([[23158, 12653], [23146, 12656], [23143, 12662]], 2.6, C.TERRACE);
  paint(ring(CIRCUS, 9, 24).filter(q => q[1] > 12639), C.TERRACE); paint(SAIL, C.TERRACE);
  // floors of the rides
  paint(ring(CAROUSEL, 8.2, 28), C.CONCRETE); paint(ring(CHAIR, 6.6, 24), C.TERRACE); paint(ring(CHAIR, 4.9, 24), C.PAVERS);
  paint(ZIPPY_FLOOR, C.HARD); for (const q of [[23158, 12683], [23162.5, 12695], [23168, 12673.5], [23166, 12687]] as P[]) paint(ring(q, 0.8, 8), C.AMBER);
  // planted beds in the yard, ringed with stone
  for (const [p, c] of [[ring(CIRCLE, 5.6, 20), C.GARDEN], [BED, C.GARDEN], [lump([23199.6, 12737.4], 1.8, 9, 3), C.GARDEN], [lump([23193.6, 12731], 1.6, 9, 5), C.GARDEN], [[[23207.5, 12728.4], [23209.8, 12727.6], [23211.6, 12733], [23210, 12735]] as P[], C.GARDEN]] as [P[], number][]) { paint(p, c); edge(p, 0.6, C.SOIL); }
  // the water: a kerb of tan rock, the pale turquoise pond, the boats' darker lane with its own kerb inside the pond
  const lane = LANE, snow = SNOWPOOL;
  way(lane, 6, C.SOIL); way(snow, 5, C.SOIL); edge(POND, 1.5, C.SOIL);
  paint(SNOWDECK, C.RIM); paint(POND, C.WATER); way(lane, 4.6, C.RIM); way(lane, 3.8, C.COBALT); way([[23181, 12756], [23183.5, 12761], [23184.4, 12764.6]], 2.6, C.COBALT);
  way(snow, 5, C.RIM); way(snow, 3.6, C.COBALT);
  // the reed island in the pond
  paint(lump([23175.6, 12755.2], 3.6, 12, 9, 0.34), C.SOIL); paint(lump([23175.6, 12755.2], 3, 12, 9, 0.28), C.GARDEN);
  // the little pond by the rock
  paint(lump([23202.8, 12724.4], 2.1, 10, 11), C.SOIL); paint(lump([23202.8, 12724.4], 1.5, 10, 11), C.WATER);
  // the splash patch
  paint(ring([23192, 12739.6], 2.7, 16), C.HARD);
}

// ---- the things -------------------------------------------------------------------------------------------
function shapes(s: Stage) {
  const { prism, box, turn, tree, person, rod, bush, rail, lamp } = s, kit = parkKit(s), { bar, sail } = kit, g = s.heightAt(23185, 12720);
  const wood = (p: P[], b: number, t: number, wc: number, rc: number, o = {}) => prism(p, g + b, g + t, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
  const slab = (p: P[], b: number, t: number, c: number, neon?: number) => prism(p, g + b, g + t, { ...plain(c), neon });
  const post = (q: P, h: number, r: number, c: number, from = 0) => bar([q[0], q[1], g + from], [q[0], q[1], g + h], r, c);
  const beam = (a: P, za: number, b: P, zb: number, r: number, c: number, neon?: number) => bar([a[0], a[1], g + za], [b[0], b[1], g + zb], r, c, neon);
  const flowers = (p: P[], n: number, seed: number, z = 0, tones = PETALS) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let k = 0, put = 0; k < n * 6 && put < n; k++) { const x = Math.min(...xs) + hash(seed, k, 4111) * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + hash(seed, k, 4112) * (Math.max(...ys) - Math.min(...ys)); if (!inside(p, x, y)) continue; put++; box(x, y, [1, 0], 0.38, 0.38, g + z, g + z + 0.4 + hash(seed, k, 4113) * 0.25, plain(pick(tones, hash(seed, k, 4114)), undefined, { airy: true })); } };
  const fir = (q: P, h: number, r: number, k: number) => tree(q, r, "cypress", k, h);
  const leaf = (q: P, r: number, k: number, kind: "leaf" | "pine" = "leaf") => tree(q, r, kind, k);
  /** A telegraph pole of the Bear's wood: two cross arms with white insulators and lanterns under them. */
  const pole = (q: P, h = 7) => { post(q, h, 0.19, 0x7a5a40); for (const z of [h - 0.4, h - 1.6]) { beam([q[0] - 1.2, q[1]], z, [q[0] + 1.2, q[1]], z, 0.14, 0x6b4c34); for (const e of [-1, -0.45, 0.45, 1]) turn(q[0] + e, q[1], [[g + z, 0.13], [g + z + 0.55, 0.11]], 0xf6f4ee); for (const e of [-0.75, 0.75]) box(q[0] + e, q[1] - 0.1, [1, 0], 0.55, 0.4, g + z - 0.6, g + z - 0.15, plain(0x3b332c, 0x5a4a3a, { neon: 0xffd48a })); } };

  // ---- the halls of A Joyful Journey ----------------------------------------------------------------------
  const H = 11.6;
  wood(HALL, 0, H, 0xa9adb0, 0x77777a, { roof: Roof.FLAT });
  wood(SMALL, 0, 7, 0xb9b9b6, 0x86827e, { roof: Roof.FLAT });
  for (const [q, w] of [[[23195, 12786], 3], [[23206, 12780], 2], [[23188, 12801], 1.6]] as [P, number][]) box(...q, [1, -0.2], w, w * 0.6, g + (q[1] > 12795 ? 7 : H), g + (q[1] > 12795 ? 8 : H + 1), plain(0xbfc3c5, 0xd6d8d8));
  box(23180.6, 12799.6, [1, -0.2], 1.8, 3.6, g, g + 1.6, plain(0xd8dad8, 0xeef0ee)); box(23180.2, 12795.4, [1, 0], 1.2, 1.2, g, g + 1, plain(0x9aa0a4));
  // the south front painted as a winter wood going over into autumn: sky, snow banks, firs under snow, and red and orange crowns at the east end
  const dim = (c: number) => (((c >> 17) & 0x7f) << 16) | (((c >> 9) & 0x7f) << 8) | ((c >> 1) & 0x7f);
  const a = HALL[0], u = unit(a, HALL[1]), long = Math.hypot(HALL[1][0] - a[0], HALL[1][1] - a[1]), mural = (s0: number, w: number, z0: number, z1: number, c: number, layer: number, neon?: number) => { const q = at(a, u, s0 + w / 2, -0.12 * layer); box(...q, u, w, 0.1, g + z0, g + z1, plain(c, c, { bright: true, neon: neon ?? dim(c) })); };
  mural(0.1, long - 0.2, 0, H - 0.4, 0x5aa9de, 1); mural(0.1, long - 0.2, 7.6, H - 0.4, 0x3f8fd0, 2);
  for (let k = 0; k < 24; k++) { const s0 = k * 1.66 + 0.3; mural(s0, 1.7, 0, 1.6 + Math.sin(k * 0.9) * 0.8 + hash(k, 4120) * 0.8, s0 < long * 0.72 ? 0xeef3f8 : 0xb8863c, 3); }
  for (let k = 0; k < 26; k++) {
    const s0 = 0.8 + k * 1.52 + hash(k, 4121) * 0.6, high = 4 + hash(k, 4122) * 4.2, autumn = s0 > long * 0.68;
    if (s0 > long - 1.2) break;
    if (autumn) { const c = pick([0xc8482c, 0xe0782c, 0xd8a62c, 0x9a3a2a], hash(k, 4123)); mural(s0 - 0.2, 0.35, 0, high * 0.6, 0x6b4a32, 4); mural(s0 - 1, 2, high * 0.45, high * 0.85, c, 5); mural(s0 - 0.6, 1.2, high * 0.85, high, c, 5); }
    else { const c = k % 3 ? 0x3f6f5c : 0x6f93a8; for (let i = 0; i < 4; i++) { const w = 2 - i * 0.45; mural(s0 - w / 2, w, 0.8 + (i * high) / 4, 0.8 + ((i + 1) * high) / 4 - 0.35, c, 4); mural(s0 - w / 2, w, 0.8 + ((i + 1) * high) / 4 - 0.35, 0.8 + ((i + 1) * high) / 4, 0xf4f8fc, 5); } }
  }
  // ---- the snow cave over the boats' turn, its two black mouths, the fence before it --------------------------
  for (const [q, r, h, k] of [[[23201.2, 12767], 5.4, 3.2, 1], [[23196, 12768], 3.4, 4.2, 2], [[23206.8, 12767.6], 3.2, 4, 3], [[23201, 12768.4], 3, 5.2, 4], [[23198.4, 12764.6], 1.3, 2.4, 5], [[23204.4, 12765.4], 1.4, 2.6, 6]] as [P, number, number, number][]) {
    prism(lump(q, r, 9, 40 + k), g, g + h * 0.7, plain(SNOW[1], SNOW[0])); prism(lump(q, r * 0.64, 8, 60 + k), g + h * 0.6, g + h, plain(SNOW[2], SNOW[0]));
    for (let i = 0; i < 5; i++) post([q[0] + Math.cos(i * 1.3 + k) * r * 0.86, q[1] - Math.abs(Math.sin(i * 1.3 + k)) * r * 0.8], h * 0.72, 0.16, SNOW[0], h * 0.72 - 0.4 - hash(k, i) * 0.8);
  }
  for (const q of [[23195.6, 12764.8], [23207.2, 12764.6]] as P[]) { turn(...q, [[g, 1.9], [g + 1.6, 1.8], [g + 2.6, 1.1], [g + 2.9, 0.2]], 0x232c38); for (let i = 0; i <= 10; i++) { const t = (i / 10) * Math.PI, w: P = [q[0] + Math.cos(t) * 2.2, q[1] - 0.5]; post(w, Math.sin(t) * 3 + 0.3, 0.45, SNOW[i % 2], Math.sin(t) * 3 - 0.3); } }
  walk([[23192.6, 12766], [23193, 12759], [23197.5, 12755.4], [23203.6, 12755], [23206.6, 12757.6]], 0.65, 0, (x, y, _dx, _dy, run) => post([x, y], 1.25 + hash(Math.round(run * 7), 4130) * 0.35, 0.2, pick([0x8a6a48, 0x9a7a55, 0x7a5a3c], hash(Math.round(run * 7), 4131))));
  box(23206.6, 12756.6, [1, 0.3], 1.8, 1.2, g, g + 0.9, plain(0xc8322a)); turn(23206.2, 12756.6, [[g + 0.9, 0.55], [g + 1.6, 0.5], [g + 2, 0.15]], 0xf0b23c);
  for (const q of [[23194, 12770.4], [23208.6, 12768.8]] as P[]) fir(q, 5, 1.1, Math.round(q[0]));
  // ---- the bark mounds the channel runs into ------------------------------------------------------------------
  for (const [i, [q, r, h, m]] of MOUNDS.entries()) {
    for (const [f, z0, z1] of [[1, 0, 0.45], [0.86, 0.4, 0.75], [0.6, 0.7, 1]] as [number, number, number][]) prism(lump(q, r * f, 11, 70 + i), g + h * z0, g + h * z1, { wall: Wall.STONE, roof: Roof.PLAIN, wc: BARK[i], rc: BARK[2] });
    for (let k = 0; k < 4; k++) { const t = k * 1.7 + i; beam([q[0] + Math.cos(t) * r * 0.5, q[1] + Math.sin(t) * r * 0.5], h * 0.8, [q[0] + Math.cos(t) * r * 1.2, q[1] + Math.sin(t) * r * 1.2], h * (0.9 + hash(i, k) * 0.4), 0.45, BARK[k % 4]); }
    const out = unit(q, m), n = left(out); turn(m[0] + out[0] * 0.3, m[1] + out[1] * 0.3, [[g, 1.6], [g + 1.4, 1.5], [g + 2.2, 0.9], [g + 2.5, 0.2]], 0x221a16);
    for (let k = 0; k <= 10; k++) { const t = (k / 10) * Math.PI, w = at(at(m, out, 0.4), n, Math.cos(t) * 1.9); post(w, Math.sin(t) * 2.6 + 0.3, 0.42, 0xb29076, Math.sin(t) * 2.6 - 0.35); }
  }
  // ---- the fallen trunk over the channel: thick, its cut end showing the rings, stubs of roots at the other --------
  const t0: P = [23156.6, 12757.6], t1: P = [23167.6, 12746.4], tu = unit(t0, t1), len = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]);
  for (let k = 0; k <= 8; k++) { const q = at(t0, tu, (len * k) / 8), r = 2.7 - Math.sin((k / 8) * Math.PI) * 0.4; if (k < 8) { const w = at(t0, tu, (len * (k + 1)) / 8); beam(q, 3, w, 3, r, BARK[0]); } }
  for (let i = 0; i < 40; i++) { const e = (hash(i, 4142) - 0.5) * 4.6, s0 = hash(i, 4143) * (len - 2) + 0.5, z = 3 + Math.sqrt(Math.max(0, 7 - e * e)) * 0.96; beam(at(t0, tu, s0, e), z, at(t0, tu, s0 + 1 + hash(i, 4144) * 1.4, e + 0.2), z, 0.22, i % 3 ? BARK[3] : BARK[2]); }
  for (const [r, f, c] of [[2.55, 0.15, 0x8a6a52], [2.2, 0.35, 0xc8a47c], [1.5, 0.5, 0xb89068], [0.8, 0.65, 0xc8a47c], [0.3, 0.8, 0x8a6a52]]) beam(at(t1, tu, f - 0.1), 3, at(t1, tu, f), 3, r, c);
  for (const [e, z, h, l] of [[-3.6, 1, 1.2, 3], [3.4, 4.4, 6.4, 3], [-2, 5, 8, 2.4], [2.4, 1, 0.3, 3.4], [0, 5.4, 7.6, 3]]) beam(at(t0, tu, 1.4), z, at(t0, tu, 1.4 - l, e), h, 0.6, BARK[1]);
  // ---- the lily pond, its reeds, the pads and frogs ------------------------------------------------------------
  for (let k = 0; k < 34; k++) { const x = 23167.6 + hash(k, 4150) * 12, y = 12754 + hash(k, 4151) * 8.6; if (!inside(POND, x, y) || Math.hypot(x - 23175.6, (y - 12755.2) * 2.6) < 4.4) continue; turn(x, y, [[g, 0.48], [g + 0.14, 0.44]], k % 3 ? 0x9fd43c : 0x7fc03a); if (k % 7 === 0) turn(x, y, [[g + 0.14, 0.2], [g + 0.42, 0.14]], 0xf4f1ea); if (k % 5 === 1) { post([x + 0.6, y], 1.3, 0.06, 0x7a9a3a); post([x + 0.6, y], 1.5, 0.15, 0x8a4a2a, 0.9); } }
  for (let k = 0; k < 11; k++) bush(23173 + k * 0.52, 12755.2 + Math.sin(k * 2.1) * 0.5, 0.55, k + 4160);
  walk([[23166.4, 12756.5], [23169.2, 12762.2], [23174.5, 12764.4], [23179.4, 12763.6]], 1.6, 0.4, (x, y, _dx, _dy, run) => bush(x, y + 0.3, 0.7, Math.round(run) + 4170));
  walk([[23182.4, 12751], [23186, 12754.6], [23189.4, 12755.8]], 1.3, 0.3, (x, y, _dx, _dy, run) => bush(x, y - 0.6, 0.75, Math.round(run) + 4180));
  // ---- the boats: a yellow and pink barge with its roof on posts -----------------------------------------------
  for (const [q, v] of [[[23153.2, 12729.6], [0.1, 1]], [[23193.4, 12757.6], [-1, 0.35]], [[23219.6, 12755], [-1, -0.7]]] as [P, P][]) { const w = unit([0, 0], v), n = left(w); box(...q, w, 4.2, 2.3, g + 0.1, g + 0.8, plain(0x8a3fa0, 0xe65a9a)); box(...q, w, 3, 1.7, g + 0.8, g + 1.2, plain(0xf0b23c, 0xf6cf4a)); for (const e of [-1.3, 1.3]) for (const f of [-0.8, 0.8]) post(at(q, w, e, f), 2.5, 0.08, 0x8a5a34, 0.8); box(...q, n, 2.2, 3.4, g + 2.5, g + 2.8, { roof: Roof.HIP, slope: 0.3, wc: 0xf6cf4a, rc: 0xf0b23c }); person(...at(q, w, 0.6), Math.round(q[0])); person(...at(q, w, -0.7), Math.round(q[1])); }
  // ---- round the island of flowers at the east end (it stands over the hotel's edge of the land) --------------------
  const loop = arc(EAST, 3.6, 75, -150, 22);
  for (const [r0, r1, c, z] of [[5.8, 1.4, 0xb8946b, 0.05], [5.2, 2, 0x4e86d0, 0.09]] as [number, number, number, number][]) for (let k = 0; k + 1 < loop.length; k++) { const p = loop[k], q = loop[k + 1], d = (w: P, r: number): P => at(EAST, unit(EAST, w), r); slab([d(p, r1), d(p, r0), d(q, r0), d(q, r1)], -0.1, z, c); }
  slab(ring(EAST, 2.1, 14), 0, 0.5, 0xa08a66); flowers(ring(EAST, 1.9, 10), 24, 4190, 0.5);
  leaf([EAST[0] - 0.4, EAST[1] + 0.3], 1.1, 4191);
  for (const [q, r, c] of [[[23221.8, 12757.6], 1.7, 0xd8782c], [[23216.6, 12759], 1.3, 0xc8a02c], [[23214.8, 12763], 1.2, 0xb4503a]] as [P, number, number][]) { post(q, 2.2, 0.16, 0x6b4a32); turn(...q, [[g + 1.8, r * 0.6], [g + 2.6, r], [g + 3.6, r * 0.8], [g + 4.4, r * 0.2]], c, Tex.STONE); }
  // ---- the log house with its red tin roof -----------------------------------------------------------------------
  const [hA, hB, hC] = HOUSE, hu = unit(hA, hB), hn: P = [hu[1], -hu[0]], W = Math.hypot(hB[0] - hA[0], hB[1] - hA[1]), D = Math.hypot(hC[0] - hB[0], hC[1] - hB[1]), EAVE = 4.9, mid: P = [(hA[0] + hC[0]) / 2, (hA[1] + hC[1]) / 2];
  wood(HOUSE, 0, 0.6, 0x8a5644, 0x8a5644, { bright: true }); wood(HOUSE, 0.6, EAVE, 0xf0b838, 0xf0b838, { bright: true, neon: 0x6a4a18 });
  // the courses of logs, the corner posts, and the roof with its seams
  for (let z = 1.1; z < EAVE - 0.2; z += 0.66) for (const [p, q] of [[hA, hB], [hB, hC]] as [P, P][]) { const v = unit(p, q), n: P = [v[1], -v[0]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); box((p[0] + q[0]) / 2 + n[0] * 0.04, (p[1] + q[1]) / 2 + n[1] * 0.04, v, l, 0.1, g + z, g + z + 0.18, plain(0xbe821f, 0xbe821f, { airy: true })); }
  for (const q of [hA, hB, hC]) post(q, EAVE, 0.22, 0xc8892a, 0.6);
  prism(HOUSE, g + EAVE - 0.1, g + EAVE + 0.15, { roof: Roof.HIP, slope: 0.62, wc: 0x8a5a48, rc: 0xd96862 });
  const up = (s0: number, t: number, z = 0): P3 => { const q = at(at(mid, hu, s0), hn, D / 2 + 0.55 - t); return [q[0], q[1], g + EAVE + 0.15 + t * 0.62 + z]; };
  const half = W / 2 + 0.55, deep = D / 2 + 0.55;
  for (let s0 = -half + 1; s0 < half - 0.5; s0 += 1.25) bar(up(s0, 0, 0.05), up(s0, Math.min(deep, half - Math.abs(s0)), 0.05), 0.09, 0xee958a);
  for (const e of [-1, 1]) bar(up(e * half, 0, 0.08), up(e * (half - deep), deep, 0.08), 0.14, 0xf0a89c);
  bar(up(-(half - deep), deep, 0.1), up(half - deep, deep, 0.1), 0.16, 0xf0a89c);
  for (let t = 0.8; t < deep - 0.4; t += 1.25) { const q = at(mid, hu, half - t), v = hn; bar([q[0] + v[0] * (deep - t), q[1] + v[1] * (deep - t), g + EAVE + 0.2 + t * 0.62], [q[0] - v[0] * (deep - t), q[1] - v[1] * (deep - t), g + EAVE + 0.2 + t * 0.62], 0.08, 0xee958a); }
  for (const e of [-1, 1]) bar(up(-half, 0, e > 0 ? 0.02 : -0.15), up(half, 0, e > 0 ? 0.02 : -0.15), 0.07, 0xc8892a, e > 0 ? 0xffd48a : undefined);
  // two round-headed dormers and the chimney
  for (const [q, v] of [[up(0, 2.1), hu], [[...at(at(mid, hu, half - 2.2), hn, -0.6), g + EAVE + 1.5] as P3, hn]] as [P3, P][]) { const n: P = [v[1], -v[0]]; box(q[0], q[1], v, 1.5, 1.2, q[2] - 0.2, q[2] + 0.75, plain(0xc4544e, 0xd96862)); box(q[0] + n[0] * 0.64, q[1] + n[1] * 0.64, v, 0.9, 0.1, q[2], q[2] + 0.65, plain(0x35414c, 0x35414c, { neon: 0xffd48a })); bar([q[0] - n[0] * 0.5, q[1] - n[1] * 0.5, q[2] + 0.55], [q[0] + n[0] * 0.55, q[1] + n[1] * 0.55, q[2] + 0.55], 0.6, 0xc4544e); }
  box(...at(at(mid, hu, -2.4), hn, -2.2), hu, 0.9, 0.9, g + EAVE + 1, g + EAVE + 4.4, plain(0xd8d0c4, 0x6b6058));
  // windows with brown shutters on the two faces seen, lanterns beside the door
  const window = (q: P, v: P) => { const n: P = [v[1], -v[0]], w = at(q, n, 0.14); box(...w, v, 1.8, 0.12, g + 1.5, g + 3.1, plain(0xf4f1ea)); box(...at(w, n, 0.08), v, 1.5, 0.1, g + 1.65, g + 2.95, plain(0x46586a, 0x46586a, { neon: 0xffcf7a })); box(...at(w, n, 0.14), v, 0.14, 0.08, g + 1.65, g + 2.95, plain(0xf4f1ea)); box(...at(w, n, 0.14), v, 1.5, 0.08, g + 2.25, g + 2.38, plain(0xf4f1ea)); for (const e of [-1.35, 1.35]) box(...at(w, v, e), v, 0.75, 0.16, g + 1.4, g + 3.2, plain(0x7a4a2e, 0x8a5a38)); box(...w, v, 3.6, 0.2, g + 3.15, g + 3.4, plain(0x6b3f28)); };
  for (const e of [-3.9, 3.9]) window(at([(hA[0] + hB[0]) / 2, (hA[1] + hB[1]) / 2], hu, e), hu);
  window([(hB[0] + hC[0]) / 2, (hB[1] + hC[1]) / 2], unit(hB, hC));
  // the porch: door, posts, a little roof, steps with rails, the sun and the name over it
  const door: P = [(hA[0] + hB[0]) / 2, (hA[1] + hB[1]) / 2], porch = (s0: number, t: number) => at(at(door, hu, s0), hn, t);
  box(...porch(0, 0.14), hu, 2.3, 0.16, g + 0.6, g + 3.1, plain(0x6b3f26, 0x6b3f26)); box(...porch(0, 0.24), hu, 0.1, 0.1, g + 0.6, g + 3.1, plain(0x4a2a18));
  for (let k = 0; k < 4; k++) box(...porch(0, 0.5 + k * 0.45), hu, 3.4, 0.46, g, g + 0.6 - k * 0.15, plain(0x6d4a38, 0x84604a));
  for (const e of [-1.7, 1.7]) { post(porch(e, 1.5), 3.4, 0.14, 0xb8813c); beam(porch(e, 1.5), 1.4, porch(e, 2.6), 0.7, 0.09, 0xb8813c); post(porch(e, 2.6), 0.9, 0.1, 0xb8813c); box(...porch(e * 1.25, 0.2), hu, 0.3, 0.3, g + 2.1, g + 2.6, plain(0x2b2420, 0x2b2420, { neon: 0xffd48a })); turn(...porch(e * 1.6, 1.4), [[g, 0.28], [g + 0.6, 0.42]], 0xc86a3a); bush(...porch(e * 1.6, 1.4), 0.42, Math.round(e * 9) + 4200, g + 0.55); }
  prism([porch(-2, 0), porch(-2, 1.8), porch(2, 1.8), porch(2, 0)], g + 3.4, g + 3.65, { wc: 0xd9a04a, rc: 0xd96862 });
  const sun = porch(0, 2.6), rays: P = [sun[0], sun[1] + 0.5];
  nameboard(s, sun[0], sun[1], g + 4.6, "A JOYFUL", 0xf4f1ea, 0x3f7a4a); nameboard(s, sun[0], sun[1] - 0.3, g + 2.3, "JOURNEY", 0xf6c63c, 0x3f7a4a);
  for (let k = 0; k <= 8; k++) { const t = (k / 8) * Math.PI; beam([rays[0] + Math.cos(t) * 0.9, rays[1]], 7.1 + Math.sin(t) * 0.8, [rays[0] + Math.cos(t) * 2, rays[1]], 7.1 + Math.sin(t) * 1.8, 0.18, k % 2 ? 0xf0a82c : 0xf6c63c); }
  turn(...rays, [[g + 6.9, 0.9], [g + 7.6, 0.6], [g + 7.9, 0.1]], 0xf0b23c);
  // the dog's kennel, a bench, the yellow fence by the boats' landing
  const kennel: P = [23204.6, 12737.4];
  box(...kennel, hu, 1.5, 1.2, g, g + 0.9, plain(0xe6ac34)); box(...kennel, hu, 1.8, 1.5, g + 0.9, g + 1, { roof: Roof.HIP, slope: 0.8, wc: 0xc4544e, rc: 0xd96862 }); box(...at(kennel, hn, 0.64), hu, 0.55, 0.08, g, g + 0.6, plain(0x241a14));
  wood(rect([23221, 12741.4], unit(hB, hC), 5.4, 2.2), 0, 2.2, 0xd8a43c, 0x9a7a55);
  rail([hC, [23221, 12750], [23215, 12755.4]], 0xc8952f);
  // ---- the green queue house with its flat tan roof, the ramp before it -----------------------------------------------
  const qv = left(QUEUE_U), qp = (s0: number, t: number): P => at(at(QUEUE, QUEUE_U, s0), qv, -t);
  wood(rect(QUEUE, QUEUE_U, 10.4, 5.6), 0, 3.1, 0x6f7a50, 0x6f7a50);
  wood(rect(QUEUE, QUEUE_U, 11.4, 6.8), 3.1, 3.4, 0xa98a5c, 0xd6b27c);
  for (const e of [-3.8, -1.2, 3.8]) { box(...qp(e, 2.86), QUEUE_U, 1.4, 0.1, g + 1.2, g + 2.4, plain(0xf0e4c8)); box(...qp(e, 2.94), QUEUE_U, 1.1, 0.08, g + 1.35, g + 2.25, plain(0x3a4650, 0x3a4650, { neon: 0xffcf7a })); }
  box(...qp(1.4, 2.88), QUEUE_U, 1.6, 0.12, g, g + 2.5, plain(0x4a3020));
  rail([qp(-5, 3.4), qp(-1, 3.6), qp(0, 5.6)], 0x8a5a38, 0.08); rail([qp(5, 3.4), qp(3, 3.6), qp(2.4, 6)], 0x8a5a38, 0.08);
  for (const e of [-2, 4]) turn(...at(QUEUE, QUEUE_U, e, 0.6), [[g + 3.4, 0.35], [g + 3.9, 0.3]], 0xe9ebea);
  // ---- the Bear's Fun House: a giant stump with a boarded front, its boughs and two little houses on top ----------------
  const heart = at(BEAR, OUT, -8);
  for (const [f, z0, z1, c] of [[1, 0, 3.6, 0], [0.93, 3.4, 4.8, 1], [0.84, 4.6, 5.8, 0], [0.7, 5.6, 6.7, 2], [0.52, 6.5, 7.4, 0], [0.3, 7.2, 7.9, 2]] as [number, number, number, number][]) {
    const p = BODY.map((q, i): P => { const w = i < 2 ? f : f * (f < 1 ? 0.9 + hash(i, c, 4205) * 0.18 : 1); return [heart[0] + (q[0] - heart[0]) * w, heart[1] + (q[1] - heart[1]) * w]; });
    prism(p, g + z0, g + z1, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: BARK[c], rc: c ? 0xb29c90 : 0xa89084 });
  }
  // the cracks of its bark down the sides
  for (let i = 1; i < BODY.length; i++) for (let k = 0; k < 4; k++) { const a = BODY[i], b = BODY[(i + 1) % BODY.length], t = (k + 0.5) / 4, q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], w = at(heart, unit(heart, q), Math.hypot(q[0] - heart[0], q[1] - heart[1]) + 0.1); if (i < BODY.length - 1 || k < 3) beam(w, 0.2, [w[0] + hash(i, k) - 0.5, w[1]], 2 + hash(k, i, 4206) * 1.6, 0.14, BARK[3]); }
  for (let k = 0; k < 22; k++) { const s0 = -hash(k, 4210) * 13.5 - 0.5, e = (hash(k, 4211) - 0.5) * 10, z = Math.abs(e) > 3.6 || s0 < -13 ? 4.6 : Math.abs(e) > 2 ? 6 : 7.4, q = at(at(BEAR, OUT, s0), FRONT, e); beam(q, z, at(q, OUT, -0.9 - hash(k, 4212) * 1.4), z + 0.2 - hash(k, 4213) * 0.5, 0.3, BOUGH[k % 3]); }
  // boughs lying along the roof and lifting at their ends
  for (const [s0, e, s1, e1, z, z1] of [[-6, 3.6, -8, 6.6, 5.4, 9.4], [-9, -3, -11, -8, 6, 9], [-13, 1, -18.5, 2.4, 5.6, 8.2], [-4, -3.4, -3.4, -7, 6, 10], [-11, 3, -12.4, 6.6, 6, 8.6], [-7, 0, -8.6, -1.4, 7.4, 11]]) {
    const p = at(at(BEAR, OUT, s0), FRONT, e), q = at(at(BEAR, OUT, s1), FRONT, e1), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    beam(p, z, m, (z + z1) / 2 - 0.4, 0.75, BOUGH[0]); beam(m, (z + z1) / 2 - 0.4, q, z1, 0.45, BOUGH[2]); beam(m, (z + z1) / 2 - 0.4, at(m, FRONT, 1.8), z1 + 0.4, 0.28, BOUGH[1]);
  }
  // the little gabled houses on the back of the stump, their windows to the front
  for (const q of [[23171.8, 12737.6], [23178, 12735.4]] as P[]) {
    const v = FRONT, w = 1.5, d = 1.5, eave = 9, c = (e: number, o: number, z: number): P3 => { const p = at(at(q, v, e), OUT, o); return [p[0], p[1], g + z]; };
    box(...q, v, w * 2, d * 2, g + 5, g + eave, plain(0x9a6238, 0x9a6238));
    for (let k = 0; k < 4; k++) box(...at(q, OUT, d - 0.1), v, w * 2 * (1 - (k + 0.5) / 4), 0.2, g + eave + k * 0.35, g + eave + (k + 1) * 0.35, plain(0x8a5630, 0x8a5630));
    for (const e of [-1, 1]) sail([c(0, d + 0.4, eave + 1.6), c(e * (w + 0.4), d + 0.4, eave - 0.1), c(e * (w + 0.4), -d - 0.3, eave - 0.1), c(0, -d - 0.3, eave + 1.6)], e < 0 ? 0x9a6c4e : 0xb08062, { thick: 0.18 });
    box(...at(q, OUT, d + 0.06), v, 1, 0.1, g + 7.6, g + 8.8, plain(0x35414c, 0x35414c, { neon: 0xffcf7a }));
  }
  // the boarded front: planks under an arch, and the two trunks that carry it, spreading roots
  for (let k = -12; k <= 12; k++) { const e = k * 0.36, z = 7 * Math.sqrt(Math.max(0.1, 1 - (e / 5) ** 2)); box(...at(at(BEAR, OUT, 0.7), FRONT, e), FRONT, 0.37, 0.3, g, g + z, { ...plain(k % 3 === 0 ? 0x9a6030 : k % 2 ? 0xc08048 : 0xad703c, 0x8a5a34), bright: true }); }
  const trunk = (e: number, z: number): P3 => { const q = at(at(BEAR, OUT, 0.5), FRONT, e); return [q[0], q[1], g + z]; };
  const arch: P3[] = [trunk(-5.6, 0), trunk(-4.9, 2.8), trunk(-4.4, 5.4), trunk(-2.5, 7.4), trunk(0, 8), trunk(2.5, 7.4), trunk(4.4, 5.4), trunk(4.9, 2.8), trunk(5.6, 0)];
  for (let k = 0; k + 1 < arch.length; k++) { const thick = (i: number) => 0.5 + Math.abs(i - 4) * 0.1; bar(arch[k], arch[k + 1], thick(k), BOUGH[k % 2 ? 2 : 0], undefined, thick(k + 1)); }
  for (const e of [-5.6, 5.6]) for (const [ds, de] of [[2, 0.6], [1, 1.6], [-0.4, 2], [1.4, -0.6]]) { const q = trunk(e, 0.9); bar(q, [q[0] + OUT[0] * ds + FRONT[0] * de * Math.sign(e), q[1] + OUT[1] * ds + FRONT[1] * de * Math.sign(e), g + 0.1], 0.6, BOUGH[1], undefined, 0.3); }
  for (const [e, z, te, tz, ts] of [[-4.7, 5, -10, 8.4, 1.4], [-5.2, 6.4, -6.6, 11, 1], [4.7, 5, 8, 8.6, 1.6], [5, 6.4, 6, 11.4, 0.8], [0, 7.6, 0.4, 11.6, 0.6], [-1.6, 7.2, -3.2, 9.4, 1.2]]) { const q = trunk(e, z), w = trunk(te, tz); bar(q, [w[0] + OUT[0] * ts * 0.4, w[1] + OUT[1] * ts * 0.4, w[2]], 0.6, BOUGH[0], undefined, 0.24); }
  // door, steps, round window, the small window with its blue flower box, the post box and the name
  const face = (e: number, out: number) => at(at(BEAR, OUT, out), FRONT, e);
  box(...face(0, 0.95), FRONT, 2.4, 0.2, g, g + 2.9, plain(0x4a2c1a, 0x4a2c1a)); box(...face(0, 1.07), FRONT, 0.1, 0.1, g, g + 2.9, plain(0x2b190e));
  for (let k = 0; k < 2; k++) box(...face(0, 1.5 + k * 0.5), FRONT, 3.4, 0.5, g, g + 0.4 - k * 0.2, plain(0x4f3a2c, 0x6d5240));
  turn(...face(0, 0.95), [[g + 4.2, 0.55], [g + 5, 0.55]], 0xb98a5c); turn(...face(0, 1.35), [[g + 4.35, 0.3], [g + 4.85, 0.3]], 0x2a3440);
  box(...face(2.7, 0.95), FRONT, 1.2, 0.14, g + 1.2, g + 2.5, plain(0x2f3a44, 0x2f3a44, { neon: 0xffcf7a })); box(...face(2.7, 1.15), FRONT, 1.5, 0.45, g + 0.75, g + 1.15, plain(0x3b8fc8)); flowers(rect(face(2.7, 1.15), FRONT, 1.3, 0.3), 6, 4220, 1.15, [0x8fb8f0, 0xf4f1ea, 0x6a9ae0]);
  box(...face(-2.6, 0.95), FRONT, 0.6, 0.2, g + 1.3, g + 2.1, plain(0x58c2d0));
  const name = face(-0.6, 3.6);
  nameboard(s, name[0], name[1], g + 6.6, "BEAR'S", 0xd85a2c, 0xf4efe2); nameboard(s, name[0], name[1] - 0.2, g + 4.3, "FUNHOUSE", 0x3f7a4a, 0xf4efe2);
  // the Bear himself with his parcels, before the west window
  const bear = face(3.4, 3);
  turn(...bear, [[g, 0.55], [g + 0.9, 0.85], [g + 1.9, 0.7], [g + 2.4, 0.4]], 0x6b4228); turn(...bear, [[g + 2.3, 0.45], [g + 2.8, 0.55], [g + 3.3, 0.25]], 0x7a4c2e); turn(bear[0] + 0.1, bear[1] - 0.5, [[g + 0.8, 0.4], [g + 1.7, 0.35]], 0xc89a62);
  for (const e of [-1, 1]) { beam([bear[0] + e * 0.6, bear[1]], 1.8, [bear[0] + e * 1.3, bear[1] - 0.2], 2.9, 0.22, 0x6b4228); turn(bear[0] + e * 0.35, bear[1], [[g + 3.1, 0.18], [g + 3.45, 0.12]], 0x6b4228); box(bear[0] + e * 1.35, bear[1] - 0.2, [1, 0], 0.55, 0.45, g + 3, g + 3.5, plain(0xf4f1ea)); }
  flowers([face(1.6, 2.6), face(5, 2.6), face(5, 4.2), face(1.6, 4.2)], 20, 4230);
  // the boarded sheds behind, with their ribbed tin roofs, and the white water butt by the channel
  for (const [p, h] of [[[[23167.4, 12724.2], [23177.6, 12722.4], [23179.4, 12727.4], [23169.6, 12730]], 3], [[[23162.6, 12729], [23167.4, 12727.6], [23169, 12733.6], [23164.4, 12735]], 2.6]] as [P[], number][]) {
    wood(p, 0, h, 0x6e4a32, 0x6e4a32); prism(p, g + h - 0.1, g + h, { roof: Roof.HIP, slope: 0.32, wc: 0x8a6442, rc: 0xb08a5e });
    walk([p[0], p[1]], 1.1, 0.4, (x, y) => post([x, y - 0.1], h, 0.11, 0x5a3a26));
  }
  beam([23159.6, 12728], 2.4, [23161.8, 12723.6], 2.4, 1.1, 0xeeede8); for (const q of [[23159.9, 12727.4], [23161.4, 12724.3]] as P[]) { post(q, 1.6, 0.18, 0x6b4228); beam([q[0] - 1.1, q[1] - 0.5], 0, q, 1.4, 0.13, 0x6b4228); }
  // ---- Splash: a timber stand with the white tank on it, blue cloths, the patch with its jets ------------------------------
  const sp: P = [23188, 12742.8], su = unit([0, 0], [0.82, -0.57]);
  for (const e of [-1.9, 1.9]) for (const f of [-1.1, 1.1]) post(at(sp, su, e, f), 3.3, 0.17, 0x8a5a34);
  wood(rect(sp, su, 4.6, 2.8), 3.1, 3.4, 0x6b4228, 0x8a5a34);
  beam(at(sp, su, -1.7), 4.35, at(sp, su, 1.7), 4.35, 1.05, 0xf2efe6); for (const e of [-1, 1]) beam(at(sp, su, e), 3.4, at(sp, su, e), 4, 0.35, 0x6b4228);
  for (const e of [-0.95, 0.95]) { box(...at(sp, su, e, -1.15), su, 1.5, 0.1, g + 0.6, g + 2.6, plain(0x3b7fc8, 0x3b7fc8)); for (let k = 0; k < 4; k++) box(...at(at(sp, su, e, -1.24), su, ((k % 2) - 0.5) * 0.6), su, 0.2, 0.05, g + 0.9 + k * 0.4, g + 1.1 + k * 0.4, plain(0xf4f4f0, 0xf4f4f0, { airy: true })); }
  nameboard(s, 23190.6, 12742.6, g + 4.6, "SPLASH", 0x2a78c0, 0xf4efe2);
  for (let k = 0; k < 7; k++) { const q: P = k ? [23192 + Math.cos(k * 1.05) * 1.7, 12739.6 + Math.sin(k * 1.05) * 1.7] : [23192, 12739.6]; turn(...q, [[g, 0.12], [g + (k ? 1 : 1.8), 0.14], [g + (k ? 1.3 : 2.3), 0.04]], 0xdff6fa); }
  turn(23194.6, 12743, [[g, 0.75], [g + 0.9, 0.85]], 0x8a5a34); turn(23194.6, 12743, [[g + 0.9, 0.7], [g + 0.92, 0.7]], 0x8fe0ea); turn(23194.6, 12743, [[g + 0.9, 0.12], [g + 1.8, 0.05]], 0xdff6fa);
  for (const [q, k] of [[[23184.6, 12746.6], 0], [[23189.4, 12744.8], 1], [[23195.6, 12739.6], 2]] as [P, number][]) { box(...q, su, 0.9, 0.9, g, g + 0.9, plain(0xa8743e, 0xc89858)); turn(...q, [[g + 0.9, 0.35], [g + 1.4, 0.25]], pick([0xd23b2e, 0x2f8fc0, 0xf0c33c], k / 3)); }
  // ---- the circus wagon in the yard ----------------------------------------------------------------------------------------------
  const wg: P = [23197.6, 12732], wu = unit([0, 0], [1, -0.12]), wn = left(wu);
  for (const e of [-1.2, 1.2]) for (const f of [-1, 1]) { turn(...at(wg, wu, e, f), [[g, 0.4], [g + 0.75, 0.4]], 0x3a2a22); turn(...at(wg, wu, e, f * 1.05), [[g + 0.3, 0.2], [g + 0.5, 0.2]], 0xf0b23c); }
  wood(rect(wg, wu, 3.8, 2.1), 0.6, 2.6, 0xc4302a, 0xc4302a);
  box(...at(wg, wu, 0, -1.1), wu, 3, 0.08, g + 0.9, g + 1.1, plain(0xf0b23c)); for (let k = 0; k < 7; k++) { const t = (k / 6) * Math.PI, m = at(wg, wu, 0, -1.14); beam(at(m, wu, Math.cos(t) * 0.35), 1.1 + Math.sin(t) * 0.35, at(m, wu, Math.cos(t) * 1.3), 1.1 + Math.sin(t) * 1.2, 0.11, 0xf6c63c); }
  prism(rect(wg, wu, 4.2, 2.5), g + 2.6, g + 2.75, { roof: Roof.HIP, slope: 0.55, wc: 0xf0b23c, rc: 0xd04038 }); beam(at(wg, wu, 1.9), 0.9, at(wg, wu, 3, wn[1] * 0.2), 0.3, 0.09, 0x3a2a22);
  // ---- the rock with the land's name, the tall hollow stump, the little pond and its bridge ----------------------------------------------
  kit.crag(CRAG, 3.6, 4240, { tones: STONE, steep: 2.2, size: 2 });
  kit.ledge([[23199.4, 12719.4], [23201.6, 12713.8], [23205, 12712.6]], 1.1, 1.5, 4241, STONE);
  const stump: P = [23209.2, 12720.4];
  turn(...stump, [[g, 2.5], [g + 0.8, 1.8], [g + 2.6, 1.35], [g + 6.6, 1.1], [g + 7.2, 1.4]], 0x8a6650, Tex.STONE); turn(...stump, [[g + 7.2, 1], [g + 7.25, 1]], 0xc9a47c); turn(...stump, [[g + 7.25, 0.65], [g + 7.3, 0.65]], 0x3a281e);
  for (let k = 0; k < 6; k++) { const t = k * 1.05; beam([stump[0] + Math.cos(t), stump[1] + Math.sin(t)], 1.6, [stump[0] + Math.cos(t) * 3, stump[1] + Math.sin(t) * 2.6], 0, 0.45, 0x8a6650); }
  const sign: P = [23204.4, 12713.6];
  for (const e of [-3, -1, 1, 3]) post([sign[0] + e, sign[1] + 0.3], 4.6, 0.1, 0x8a9094);
  nameboard(s, sign[0], sign[1], g + 4, "MASHA", 0xd8245a, 0xf4ecdc);
  nameboard(s, sign[0], sign[1] - 0.2, g + 1.7, "AND THE BEAR", 0x8a2a8a, 0xf4ecdc);
  box(sign[0], sign[1] - 0.45, [1, 0], 6.4, 0.3, g + 0.6, g + 1.15, plain(0x2f8a70, 0x2f8a70)); for (let k = 0; k < 14; k++) if (k !== 4 && k !== 7) box(sign[0] - 2.9 + k * 0.45, sign[1] - 0.64, [1, 0], 0.3, 0.06, g + 0.72, g + 1.04, plain(0xf6f4ea, 0xf6f4ea, { airy: true }));
  for (const [x, y, z] of [[23200.6, 12714.8, 0.9], [23201.6, 12713.4, 0.6], [23208.4, 12713.6, 0.8]]) { turn(x, y, [[g, 0.08], [g + z, 0.08]], 0xf4f0e6); turn(x, y, [[g + z, 0.45], [g + z + 0.25, 0.35], [g + z + 0.4, 0.05]], 0xd8382c); }
  flowers([[23207, 12711.4], [23210.4, 12714], [23211.4, 12718], [23208.6, 12715.4]], 22, 4250, 0.3, [0xf6d428, 0xf6d428, 0xe8a018]);
  s.footbridge([23198.6, 12723.6], [23201.4, 12727], 1.6, 0.7, 0xb98a5c, 0x8a5a38);
  rail([...BED, BED[0]], 0x9a6a3e, 0.1);
  for (const [q, k] of [[[23199.4, 12721], 0], [[23206.4, 12724.4], 1], [[23199.6, 12716.4], 2], [[23206, 12712.6], 3]] as [P, number][]) bush(...q, 1 + (k % 2) * 0.3, 4260 + k);
  fir([23198.2, 12724.6], 6.4, 1.25, 4265); fir([23199.8, 12725.8], 5.4, 1.1, 4266); fir([23211.4, 12715.2], 6.2, 1.2, 4267); fir([23212, 12722.6], 5.2, 1.1, 4268); leaf([23207.6, 12726], 1.5, 4269);
  // ---- beds of the yard ------------------------------------------------------------------------------------------------
  for (const [k, [x, y, r]] of [[23183.6, 12724.4, 1.6], [23187.6, 12727, 1.3], [23189.4, 12722.6, 1.5], [23185, 12720.6, 1.1]].entries()) leaf([x, y], r, 4270 + k);
  fir([23188, 12725], 5.6, 1.1, 4275); fir([23182.6, 12721.6], 4.6, 1, 4276);
  flowers(arc(CIRCLE, 5, 180, 360, 10).concat(arc(CIRCLE, 3.4, 360, 180, 10)), 40, 4280, 0, [0xf6d428, 0xe8c020, 0xf2e060]);
  leaf([23199.6, 12737.4], 1.4, 4281); leaf([23193.6, 12731], 1.2, 4282); fir([23208.8, 12729.6], 5, 1, 4283); leaf([23210.4, 12733.2], 1.2, 4284);
  for (const [x, y] of [[23219.4, 12739.4], [23218, 12744.4], [23221, 12749]]) fir([x, y], 5.4, 1.1, Math.round(y));
  // benches, the board "FOREST FRIENDS" on its pink legs, the telegraph poles
  for (const [q, v] of [[[23206, 12730.6], [0.45, 0.9]], [[23181.6, 12714.6], [1, 0.1]], [[23204.2, 12696], [0, 1]], [[23195.4, 12690], [0, 1]], [[23186, 12665.6], [1, -0.1]]] as [P, P][]) { box(...q, unit([0, 0], v), 2.2, 0.6, g + 0.2, g + 0.55, plain(0x9a6a3e, 0xc08a52)); box(...at(q, unit([0, 0], v), 0, 0.3), unit([0, 0], v), 2.2, 0.16, g + 0.55, g + 1.1, plain(0x8a5a34, 0xa9743f)); }
  const forest: P = [23201.6, 12736];
  for (const e of [-1.4, 1.4]) post([forest[0] + e, forest[1]], 1.4, 0.13, 0xd8508a);
  nameboard(s, forest[0], forest[1], g + 3, "FOREST", 0xf6e6c0, 0x2f9a9a); nameboard(s, forest[0], forest[1] - 0.2, g + 0.8, "FRIENDS", 0xf6e6c0, 0x2f9a9a);
  for (const q of [[23195.4, 12729.4], [23189.6, 12719.6], [23214.6, 12729], [23202.4, 12744.6], [23184.6, 12750.6], [23174.4, 12765.4], [23205.6, 12704.6], [23182, 12708], [23204.6, 12667]] as P[]) pole(q);
  // the wooden rail along the channel's banks and along the gardens
  rail([[23166, 12716.8], [23176, 12715.6], [23181, 12719.6]], 0x9a6a3e, 0.08);
  rail([[23185.6, 12747.4], [23190.4, 12751.4], [23193.6, 12750]], 0x9a6a3e, 0.08);
  rail([[23149.4, 12738], [23148.6, 12727], [23152, 12719], [23160, 12716.6]], 0x9a6a3e, 0.08);
  rail([[23180, 12668.8], [23194, 12669.6], [23196, 12684], [23196.2, 12697], [23193.6, 12707.4], [23182, 12710]], 0x9a6a3e, 0.08);
  rail([[23205.2, 12669], [23204.9, 12690], [23205.1, 12702]], 0x9a6a3e, 0.08);

  zippy(s, g); chair(s, g); carousel(s, g); circus(s, g);

  // ---- the pale sail over the walk, on its masts --------------------------------------------------------------------------------
  prism(SAIL, g + 4.2, g + 4.4, { roof: Roof.TENT, slope: 0.3, wc: 0xe4dccb, rc: 0xf5efe0, airy: true });
  for (const q of SAIL) post(q, 4.9, 0.14, 0xb9b4a8);
  // ---- the games: red booths with painted gables, rows of plush hanging from the eaves ------------------------------------------------
  const booth = (q: P, w: number, c: number, roof: number, title: string, ink: number) => {
    const v: P = [1, 0];
    wood(rect([q[0], q[1] + 1.1], v, w, 0.3), 0, 3, c, c);
    for (const e of [-w / 2, w / 2]) wood(rect([q[0] + e, q[1]], v, 0.3, 2.4), 0, 3, c, c);
    wood(rect([q[0], q[1] - 1.2], v, w, 0.5), 0, 0.95, 0xd8782c, 0x3f7ad0);
    for (let k = 0; k < w * 2.4; k++) { const x = q[0] - w / 2 + 0.3 + k * 0.42; turn(x, q[1] - 1.3, [[g + 2.3, 0.14], [g + 2.55, 0.24], [g + 2.8, 0.14]], pick([0xf4f1ea, 0xf6d428, 0x8a5a38, 0xf29ab0], hash(k, Math.round(q[0]), 4290))); box(x, q[1] + 0.92, v, 0.3, 0.1, g + 1.1 + (k % 3) * 0.4, g + 1.45 + (k % 3) * 0.4, plain(pick([0xd23b2e, 0x2f8fc0, 0xf0c33c, 0x3f9a4f], hash(k, 4291)))); }
    wood(rect(q, v, w + 0.5, 2.9), 3, 3.25, 0xf0b23c, roof);
    nameboard(s, q[0], q[1] - 1.45, g + 3.1, title, ink, 0xc4302a);
    for (let k = 0; k < 4; k++) { const x = q[0] - w / 2 + 0.6 + (k * (w - 1.2)) / 3; turn(x, q[1] - 2, [[g, 0.09], [g + 0.75, 0.09]], 0xe9e9e6); turn(x, q[1] - 2, [[g + 0.75, 0.28], [g + 0.9, 0.26]], 0xf6c63c); }
  };
  booth([23161, 12654.8], 4.8, 0xc4302a, 0xd04038, "TOSS", 0xf6e6c0);
  booth([23167, 12653], 4.2, 0x2f7a5a, 0x3f8a68, "HOPPIN", 0xf4f1ea);
  booth([23166.6, 12642.4], 5, 0xc4302a, 0x3b6fc0, "BALLOON", 0xf6d428);
  // the blue kiosk with its yellow striped awning beside the swings
  const kiosk: P = [23165.8, 12661.4];
  wood(rect(kiosk, [1, 0], 3.8, 2.8), 0, 2.9, 0x2f62b4, 0x2f62b4); wood(rect(kiosk, [1, 0], 4.3, 3.3), 2.9, 3.2, 0xf4f1ea, 0x3f78c8);
  box(kiosk[0], kiosk[1] - 1.42, [1, 0], 3, 0.1, g + 1, g + 2.2, plain(0x2b3440, 0x2b3440, { neon: 0xffd48a }));
  for (let k = 0; k < 8; k++) box(kiosk[0] - 1.75 + k * 0.5, kiosk[1] - 1.85, [1, 0], 0.5, 0.9, g + 2.35, g + 2.5, plain(k % 2 ? 0xf6c63c : 0xf8f6f0));
  // a white booth west of the circus
  wood(rect([23143.6, 12647.8], unit([0, 0], [0.3, 1]), 6.4, 2.6), 0, 2.8, 0xf0ede4, 0xf8f6f0);
  // ---- the gardens --------------------------------------------------------------------------------------------------------------------
  for (const [i, [p, thick]] of GARDENS.entries()) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.min(...ys), j = 0; y <= Math.max(...ys); y += 2.3, j++) for (let x = Math.min(...xs) + (j % 2) * 1.3, c = 0; x <= Math.max(...xs); x += 2.7, c++) {
      const k = i * 1000 + j * 40 + c, q: P = [x + (hash(k, 4301) - 0.5) * 1.6, y + (hash(k, 4302) - 0.5) * 1.4], v = hash(k, 4303);
      if (hash(k, 4304) > thick || !inside(p, ...q) || (Math.abs(q[0] - 23166.6) < 3.6 && q[1] < 12645)) continue;
      if (v < 0.24) fir(q, 4.2 + hash(k, 4305) * 2.8, 0.9 + hash(k, 4306) * 0.45, k);
      else if (v < 0.56) leaf(q, 1 + hash(k, 4305) * 0.8, k);
      else if (v < 0.9) bush(...q, 0.7 + hash(k, 4305) * 0.6, k);
      else flowers(lump(q, 1.1, 8, k), 8, k);
    }
  }
  // shrubs and flowers hugging the banks of the channel and the hall's foot, trees among the north-west rocks
  walk([[23184, 12714], [23186, 12710]], 1.6, 0, (x, y) => bush(x, y, 0.8, 4310 + Math.round(x)));
  walk([[23150, 12741], [23154, 12745], [23158.6, 12747.6]], 1.7, 0.4, (x, y, _dx, _dy, run) => leaf([x, y], 1.3, 4320 + Math.round(run)));
  walk([[23184.4, 12771.6], [23193, 12771.4]], 1.5, 0.2, (x, y, _dx, _dy, run) => bush(x, y, 0.9, 4330 + Math.round(run)));
  walk([[23210, 12769], [23223.4, 12766]], 1.8, 0.4, (x, y, _dx, _dy, run) => fir([x, y - 0.6], 4.6, 1, 4340 + Math.round(run)));
  walk([[23185, 12747.4], [23191, 12744]], 1.7, 0.2, (x, y, _dx, _dy, run) => bush(x + 0.4, y + 2.4, 0.8, 4350 + Math.round(run)));
  for (const [x, y, r] of [[23183, 12745, 1.3], [23192.4, 12752.2, 1.2], [23191.6, 12754.2, 0.9], [23182.2, 12749, 1], [23146, 12712, 1.6], [23163.4, 12704, 1.4]]) leaf([x, y], r, Math.round(x * 3 + y));
  flowers([[23150, 12720], [23151.4, 12735], [23149.4, 12737], [23148, 12722]], 14, 4360); flowers([[23186.6, 12762], [23190.4, 12763], [23191, 12766], [23187, 12765.6]], 8, 4361);
  // ---- lamps and people -------------------------------------------------------------------------------------------------------------------
  for (const q of [[23182.6, 12665.6], [23195.6, 12668.6], [23204.4, 12680], [23196.2, 12692], [23196.2, 12705], [23212, 12652], [23198, 12647], [23183, 12646], [23165, 12646.4], [23159.6, 12658], [23178, 12672], [23212.4, 12736], [23183.4, 12713.6], [23194, 12709], [23204, 12710], [23186.4, 12732], [23197, 12741], [23208, 12736], [23190.6, 12745], [23182.6, 12752.4], [23193, 12755], [23211, 12755], [23169, 12762.8], [23154, 12720], [23150, 12736], [23169, 12709.6], [23155, 12703], [23158, 12670]] as P[]) lamp(q, 3.8);
  // the trees of the yard's beds are lit from below
  for (const q of [CIRCLE, [23206, 12722], [23199.6, 12737.4], [23187, 12688], [23188, 12700], [23182, 12678], [23175.5, 12755]] as P[]) lamp(q, 1.6);
  s.crowd([[23190, 12714], [23204, 12710], [23209, 12736], [23196, 12742], [23185, 12732]], 34, 4370);
  s.crowd([[23196, 12662], [23204, 12662], [23204, 12704], [23197, 12704]], 18, 4371);
  s.crowd([[23181, 12646], [23210, 12649], [23204, 12666], [23186, 12665]], 26, 4372);
  s.crowd([[23164, 12646], [23183, 12646], [23182, 12651], [23164, 12651]], 8, 4373);
  s.crowd([[23182, 12668], [23186, 12667], [23180, 12678], [23177, 12676]], 6, 4374);
  for (const [i, q] of ([[23213.8, 12741], [23214.6, 12743.6], [23160.6, 12652], [23166.4, 12650.4], [23162, 12640.4], [23202.8, 12733], [23185.6, 12736]] as P[]).entries()) person(...q, 4380 + i);
  rod([23215.6, 12736.4], g, [23215.6, 12736.4], g + 2.4, 0.08, 0x3a2a22); box(23215.6, 12736.4, [1, 0], 2, 1.2, g + 2.4, g + 2.5, { roof: Roof.HIP, slope: 0.7, wc: 0x6b4228, rc: 0x8a5a34 }); wood(rect([23215.6, 12736.4], hu, 1.6, 0.8), 0, 1, 0x8a5a34, 0xc89858);
}

/** Zippy Zappy: a small coaster in yellow over a green floor, its boarded station under four peaked blue tents and a striped awning. */
function zippy(s: Stage, g: number) {
  const { prism, box, turn, person } = s, { bar, sail, coaster } = parkKit(s), u = ZIPPY_U, n = left(u), q = (a: number, b: number): P => at(ZIPPY, u, a, b);
  const post = (p: P, z0: number, z1: number, r: number, c: number) => bar([p[0], p[1], g + z0], [p[0], p[1], g + z1], r, c);
  // the platform (b: east of the axis is positive), its fence
  prism(rect(ZIPPY, u, 13.6, 4.4), g, g + 1.3, plain(0x8a5a34, 0xb98a5c));
  for (let a = -6.8; a <= 6.8; a += 0.85) for (const b of [-2.2, 2.2]) post(q(a, b), 1.3, 2.3, 0.07, 0xc8913c);
  for (const b of [-2.2, 2.2]) bar([...q(-6.8, b), g + 2.3], [...q(6.8, b), g + 2.3], 0.09, 0xc8913c);
  // four tents in a row along the east side, each a blue cone with a yellow tip, a ball and a red flag, a toothed valance round it
  for (let k = 0; k < 4; k++) {
    const c = q(-5.1 + k * 3.4, 1.4);
    for (const [e, f] of [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]]) post(at(c, u, e, f), 0, 3.9, 0.11, 0x7a4024);
    s.add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 3.8, 2.3], [g + 4.1, 2.1], [g + 4.7, 1.2], [g + 5.6, 0.62], [g + 6.6, 0.34]], tex: Tex.PLAIN, c: 0x2f6fd0, seed: k, lit: true }); turn(...c, [[g + 6.6, 0.34], [g + 7.9, 0.1]], 0xf6c63c);
    post(c, 7.8, 9.2, 0.07, 0x3a3f52); turn(...c, [[g + 8.2, 0.2], [g + 8.5, 0.2]], 0xf6c63c); box(c[0] + 0.4, c[1], [1, 0], 0.7, 0.08, g + 8.8, g + 9.2, plain(0xd23b2e, 0xd23b2e, { airy: true }));
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832, p: P = [c[0] + Math.cos(a) * 2.25, c[1] + Math.sin(a) * 2.25]; turn(...p, [[g + 3.1, 0.04], [g + 3.82, 0.32]], i % 2 ? 0xf6c63c : 0x2450a8); if (i % 2) bar([p[0], p[1], g + 3.85], [p[0] + 0.1, p[1], g + 3.85], 0.14, 0xf6c63c, 0xffd48a); }
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; bar([c[0] + Math.cos(a) * 2.1, c[1] + Math.sin(a) * 2.1, g + 4.15], [c[0], c[1], g + 6.7], 0.07, 0x8fb4f0, 0x9fc4ff); }
  }
  // the flat awning over the west side in blue and yellow stripes
  for (const e of [-4.6, 0, 4.6]) post(q(e, -2.4), 0, 3.6, 0.1, 0x7a4024);
  for (let k = 0; k < 16; k++) { const a = -5.2 + k * 0.69; prism(rect(q(a, -1.3), u, 0.69, 2.8), g + 3.55, g + 3.75, plain(k % 2 ? 0xf6c63c : 0x2f6fd0)); }
  // the front of the station: the lettered grille between gilded poles
  const front = q(7.6, 0.4);
  for (const e of [-3.2, 3.2]) { post([front[0] + e, front[1]], 0, 6, 0.12, 0x2b2b40); post([front[0] + e, front[1]], 6, 7, 0.08, 0xd8b04a); turn(front[0] + e, front[1], [[g + 6, 0.22], [g + 6.4, 0.22]], 0xf6c63c); }
  nameboard(s, front[0], front[1], g + 5.3, "ZIPPY ZAPPY", 0xf4f1ea, 0xb8342c); nameboard(s, front[0], front[1] - 0.2, g + 3, "COASTER", 0xf6c63c, 0x2b3a6a);
  // the track: up the lift at the south, a high ring at the north, a turn low over the floor
  const Y = 0xf4cc16, GREY = 0xaab0b4;
  coaster([[...q(-6.4, -1.3), 1.7], [...q(0, -1.3), 1.7], [...q(5.6, -1.3), 1.7], [23175.4, 12674.6, 1.9], [23171.4, 12671.8, 2.6], [23166.4, 12672.8, 3.6], [23163, 12677, 4.6], [23161.2, 12683, 5.6], [23159.8, 12689.4, 6.4], [23162, 12695.4, 6.6], [23167.4, 12697.4, 6.4], [23171.4, 12694.4, 6], [23170, 12690, 5.6], [23165, 12688.2, 5.2], [23161.8, 12691, 4.8], [23164, 12695, 4.4], [23168, 12694, 3.8], [23168.8, 12689, 3], [23165.8, 12683, 2.2], [23160.4, 12679.8, 3.4], [23156.2, 12682.6, 4], [23156.8, 12688.4, 3], [23162, 12686.4, 1.8], [23166.4, 12678.6, 1.4], [23169.8, 12680, 1.4], [23171, 12685.4, 1.6], [...q(-6.4, -1.3), 1.7]], { rail: Y, beam: "tube", gauge: 1.1, deep: 0.5, r: 0.13, bent: 3.6, leg: GREY });
  for (const [x, y, h] of [[23159.8, 12689.4, 6.4], [23167.4, 12697.4, 6.4], [23162, 12695.4, 6.6], [23156.2, 12682.6, 4]]) { post([x, y], 0, h - 0.5, 0.2, GREY); bar([x, y, g + 0.3], [x + 1.6, y - 1.2, g + h - 1], 0.07, GREY); }
  // the boarded side of the lift and the train: an engine in barrel staves and brass, three tubs with yellow seats
  sail([[23167.6, 12671, g + 3.4], [23163, 12675.6, g + 4.4], [23163.8, 12676.4, g + 4.4], [23168.4, 12671.8, g + 3.4]], 0x9a6a3a, { thick: 0.9 });
  for (let k = 0; k < 4; k++) { const c = q(-4.6 + k * 2.3, -1.3); box(...c, u, 1.8, 1.25, g + 1.8, g + 2.45, plain(0xa8712f, k === 3 ? 0x8a5a34 : 0xf4cc16)); if (k === 3) { bar([...at(c, u, -0.2), g + 2.6], [...at(c, u, 0.9), g + 2.6], 0.5, 0xb98a4a); turn(...at(c, u, 0.7), [[g + 3, 0.16], [g + 3.7, 0.3]], 0xc9ced2); } else person(c[0] + n[0] * 0.2, c[1] + n[1] * 0.2, 4400 + k); }
  for (let k = 0; k < 8; k++) person(...q(-5.6 + k * 1.5, 0.3 + (k % 2) * 0.8), 4410 + k);
  s.rail([[23154, 12684], [23155.4, 12672], [23170, 12668.6], [23178, 12671.6]], 0x9aa0a4, 0.06); s.rail([[23154, 12684], [23157, 12699], [23166, 12700.6], [23173.8, 12697.4]], 0x9aa0a4, 0.06);
}

/** Happy Chair: swings hung round three blue balls of a column, under a parasol of eight blue shells with a white globe on top; a fence of coloured slats and petunias. */
function chair(s: Stage, g: number) {
  const { box, turn, person } = s, { bar, sail } = parkKit(s), c = CHAIR, p = (a: number, r: number): P => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
  turn(...c, [[g, 4.4], [g + 0.18, 4.4]], 0xb9bcbc);
  for (const [z, r, k] of [[0.2, 1.25, 0x2a6ac0], [1.75, 1.1, 0x4f9ad6], [3.15, 0.95, 0x93c8ea]] as [number, number, number][]) turn(...c, [[g + z, r * 0.45], [g + z + 0.25, r * 0.85], [g + z + 0.75, r], [g + z + 1.25, r * 0.85], [g + z + 1.5, r * 0.45]], k);
  turn(...c, [[g + 4.6, 0.35], [g + 6.2, 0.35]], 0x2a5ab0);
  for (let k = 0; k < 8; k++) {
    const a = k * 0.785 + 0.2, a1 = a + 0.785, m = a + 0.39, top: P3 = [c[0], c[1], g + 6], l: P3 = [...p(a, 3.6), g + 4.9], r: P3 = [...p(a1, 3.6), g + 4.9], tip: P3 = [...p(m, 4.7), g + 5.5];
    sail([top, l, tip], k % 2 ? 0x9fd4f0 : 0x3f8ad0, { thick: 0.12 }); sail([top, tip, r], k % 2 ? 0x9fd4f0 : 0x3f8ad0, { thick: 0.12 });
    bar(l, tip, 0.13, 0xf6c63c, 0xffd48a); bar(tip, r, 0.13, 0xf6c63c, 0xffd48a);
    for (let i = 1; i < 4; i++) turn(c[0] + (tip[0] - c[0]) * (i / 4) * 1.02, c[1] + (tip[1] - c[1]) * (i / 4) * 1.02, [[g + 6.1 - i * 0.12, 0.13], [g + 6.35 - i * 0.12, 0.1]], k % 2 ? 0xd23b2e : 0x2f62b4);
  }
  s.add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 6.1, 0.3], [g + 6.35, 0.62], [g + 6.8, 0.62], [g + 7.1, 0.25]], tex: Tex.PLAIN, c: 0xf8f8f4, seed: 1, neon: 0xfff0d0 });
  for (let k = 0; k < 24; k++) bar([...p(k * 0.2618, 4.1), g + 4.4], [...p((k + 1) * 0.2618, 4.1), g + 4.4], 0.12, 0xd8dcde, k % 2 ? 0xbfd8ff : undefined);
  for (let k = 0; k < 16; k++) {
    const a = k * 0.3927, hang = p(a, 4.1), seat = p(a, 4.3), ink = [0xf29ab4, 0x2f7ac8, 0xf6c63c, 0x2f7ac8][k % 4];
    for (const e of [-0.25, 0.25]) bar([hang[0] + e, hang[1], g + 4.3], [seat[0] + e, seat[1], g + 1.2], 0.05, k % 2 ? 0xc4483a : 0x8a8f94);
    box(...seat, [-Math.sin(a), Math.cos(a)], 0.75, 0.6, g + 0.8, g + 1.25, plain(ink)); box(...p(a, 4.6), [-Math.sin(a), Math.cos(a)], 0.75, 0.12, g + 1.2, g + 1.7, plain(ink));
    if (k % 3 === 0) person(...seat, 4420 + k);
  }
  for (let k = 0; k < 64; k++) {
    const a = k * 0.0982, q = p(a, 6.1);
    if (k < 6 || k > 8) box(...q, [-Math.sin(a), Math.cos(a)], 0.62, 0.16, g, g + 1.1, plain([0x2f62b4, 0xf0a02c, 0x23386a, 0xf6c63c][k % 4]));
    if (k % 2 === 0) box(...p(a, 6.5), [1, 0], 0.55, 0.55, g + 0.6, g + 1.05 + hash(k, 4430) * 0.3, plain(k % 6 ? 0xd85a9a : 0xf4a0c4, undefined, { airy: true }));
  }
}

/** Happy Carousel: horses round a gilded drum under a red and white striped top, painted boards round its edge, a red and blue paling round all. */
function carousel(s: Stage, g: number) {
  const { add, box, turn, person } = s, { bar } = parkKit(s), c = CAROUSEL, p = (a: number, r: number): P => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
  turn(...c, [[g, 5.9], [g + 0.55, 5.9]], 0xb8342c); turn(...c, [[g + 0.55, 5.6], [g + 0.62, 5.6]], 0xd8b98a);
  add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 0.6, 1.5], [g + 4.6, 1.5]], tex: Tex.FLUTES, c: 0xd8a83c, seed: 5, lit: true });
  for (const [r, n, o] of [[4.9, 16, 0], [3.4, 10, 0.3]]) for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.2832 + o, q = p(a, r), t: P = [-Math.sin(a), Math.cos(a)], z = 1.2 + (k % 2) * 0.45, hide = [0xf4f1ea, 0xe0c8a0, 0x7a4a30, 0xf4f1ea, 0x3a3238][k % 5];
    bar([q[0], q[1], g + 0.6], [q[0], q[1], g + 4.6], 0.07, 0xe8d498);
    box(...q, t, 1.25, 0.4, g + z, g + z + 0.55, plain(hide, pick([0xd23b2e, 0x2f62b4, 0xf0b23c], hash(k, n)))); box(...at(q, t, 0.65), t, 0.4, 0.3, g + z + 0.4, g + z + 1.15, plain(hide));
    for (const e of [-0.45, 0.45]) box(...at(q, t, e), t, 0.16, 0.16, g + z - 0.45, g + z, plain(hide));
    if (k % 3 === 0) person(...q, 4440 + k + n);
  }
  add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 4.35, 5.6], [g + 4.75, 6]], tex: Tex.PLAIN, c: 0xc4302e, seed: 7, neon: 0xffc46a });
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * 6.2832, t: P = [-Math.sin(a), Math.cos(a)], q = p(a, 5.95);
    box(...q, t, 1.8, 0.24, g + 4.75, g + 5.75, plain(0xe0b04a, 0xf0c862)); box(...p(a, 6.1), t, 1.15, 0.08, g + 4.95, g + 5.55, plain(pick([0xdce8ec, 0x9fc8d8, 0xf0e0c0], hash(k, 4450)), undefined, { bright: true, neon: 0xd8a868 })); box(...p(a, 6.16), t, 0.4, 0.06, g + 5.05, g + 5.35, plain(pick([0xc4302e, 0x3a5a8a, 0x6b4228], hash(k, 4451)), undefined, { airy: true }));
    turn(...q, [[g + 5.75, 0.55], [g + 6.05, 0.3], [g + 6.2, 0.08]], 0xe8bc54); turn(...p(a + 0.157, 6.05), [[g + 4.75, 0.14], [g + 5.9, 0.14], [g + 6.25, 0.22]], k % 2 ? 0xc4302e : 0xe0b04a);
    bar([...p(a, 6.05), g + 4.4], [...p(a + 0.08, 6.05), g + 4.4], 0.14, 0xfff0c0, 0xffd48a); bar([...p(a, 5.8), g + 5.95], [...p(a, 0.9), g + 8.25], 0.05, 0xf6e2a8, 0xffc46a);
  }
  add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 5.55, 5.75], [g + 6.1, 5.3], [g + 7, 3.2], [g + 7.9, 1.2], [g + 8.3, 0.55]], tex: Tex.PLAIN, c: 0xc4302e, gores: Array.from({ length: 24 }, (_, k) => (k % 2 ? 0xf4efe8 : 0xc93440)), seed: 3, lit: true });
  turn(...c, [[g + 8.2, 0.7], [g + 8.6, 0.5], [g + 8.9, 0.6], [g + 9.6, 0.22], [g + 10.2, 0.1]], 0xf0c04a); turn(...c, [[g + 10.2, 0.28], [g + 10.55, 0.24]], 0xc4302e);
  // the paling: red boards with a blue toothed head and gold curls, a gap for the way in; flowers along its inner side
  for (let k = 0; k < 92; k++) {
    const a = k * 0.0683, q = p(a, 7.7), t: P = [-Math.sin(a), Math.cos(a)];
    if (k > 5 && k < 10) continue;
    box(...q, t, 0.54, 0.16, g, g + 1, plain(0xc4282c)); box(...q, t, 0.54, 0.18, g + 1, g + 1.3 + (k % 3) * 0.1, plain(0x2f5ab4));
    if (k % 4 === 0) box(...p(a, 7.82), t, 0.42, 0.05, g + 0.3, g + 0.75, plain(0xe8b83c, 0xe8b83c, { airy: true }));
    box(...p(a, 7.35), [1, 0], 0.42, 0.42, g + 0.8, g + 1.15, plain(k % 3 ? 0xf29ab4 : 0x6a9a3a, undefined, { airy: true }));
  }
  // the red hut of its driver with a blue pointed roof
  const hut: P = [23202, 12655.2];
  box(...hut, [1, 0], 2.2, 2.2, g, g + 2.7, plain(0xc4302a, 0xc4302a)); box(...hut, [1, 0], 2.6, 2.6, g + 2.7, g + 2.95, plain(0xf0b23c, 0xf0b23c)); box(...hut, [1, 0], 2.4, 2.4, g + 2.95, g + 3.05, { roof: Roof.HIP, slope: 1.1, wc: 0x2f7ac8, rc: 0x2f7ac8 });
  turn(...hut, [[g + 4.3, 0.14], [g + 4.8, 0.1]], 0xf0c04a); box(hut[0], hut[1] - 1.14, [1, 0], 0.9, 0.1, g, g + 1.9, plain(0x4a2a1a));
}

/** The circus: a round top in red and white, its wall striped too, a dark way in towards the carousel. */
function circus(s: Stage, g: number) {
  const { add, box, turn } = s, { bar } = parkKit(s), c = CIRCUS, stripes = Array.from({ length: 24 }, (_, k) => (k % 2 ? 0xf4efe6 : 0xc8382e));
  const lathe = (prof: P[], cl: number, gores?: number[], neon?: number) => add({ k: "lathe", x: c[0], y: c[1], prof, tex: Tex.PLAIN, c: cl, gores, seed: 11, neon, lit: true });
  lathe([[g, 7.2], [g + 3.6, 7.2]], 0xc8382e, stripes);
  lathe([[g + 3.3, 7.8], [g + 3.75, 7.8]], 0xf0b23c, undefined, 0xffc46a);
  lathe([[g + 3.75, 7.7], [g + 5, 5.4], [g + 6.4, 3], [g + 8.6, 1.2], [g + 9.8, 0.3]], 0xc8382e, stripes);
  for (let k = 0; k < 36; k++) { const a = (k / 36) * 6.2832; turn(c[0] + Math.cos(a) * 7.75, c[1] + Math.sin(a) * 7.75, [[g + 2.8, 0.04], [g + 3.35, 0.36]], k % 2 ? 0xc8382e : 0xf6c63c); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832, q = (r: number, z: number): P3 => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, g + z]; bar(q(7.75, 3.85), q(5.4, 5.1), 0.06, 0xf6c63c, 0xffd48a); bar(q(5.4, 5.1), q(3, 6.5), 0.06, 0xf6c63c, 0xffd48a); bar(q(3, 6.5), q(1.2, 8.7), 0.06, 0xf6c63c, 0xffd48a); }
  bar([c[0], c[1], g + 9.6], [c[0], c[1], g + 11.8], 0.1, 0x6b4228); box(c[0] + 0.6, c[1], [1, 0], 1.1, 0.08, g + 11.1, g + 11.8, plain(0xd23b2e, 0xd23b2e, { airy: true }));
  const door: P = [c[0] + 6.6, c[1] - 3.4], u = unit([0, 0], [0.45, 0.9]);
  box(...door, u, 2.6, 0.7, g, g + 3, plain(0x3a1a18, 0x3a1a18)); for (const e of [-1.6, 1.6]) { const q = at(door, u, e, -0.4); bar([q[0], q[1], g], [q[0], q[1], g + 3.6], 0.22, 0xf6c63c); turn(...q, [[g + 3.6, 0.35], [g + 4.2, 0.1]], 0xc8382e); }
  nameboard(s, c[0] + 2, c[1] - 9.2, g + 1.6, "CIRCUS", 0xf6d428, 0xa82820);
}

export const masha: Resort = {
  name: "masha", zone: ZONES.masha,
  ground, shapes,
  tree: (x, y, r, k) => (built(x, y) ? null : k < 0.3 || r < 1.2 ? "cypress" : k < 0.5 ? "pine" : "leaf"),
};
